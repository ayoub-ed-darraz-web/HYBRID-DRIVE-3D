import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { createAutoLabMaterials } from '../three/materials';
import {
  buildCompleteVehicleRig,
  updateVehicleMechanicalAnimation,
  AnimatedVehicleRig,
} from '../three/vehicleBuilder';
import {
  SimulationControlsState,
  computeMechanicalTelemetry,
  computeFourCylinderBank,
} from '../simulation/mechanics';
import { VEHICLE_COMPONENTS } from '../data/componentsData';

export interface CameraTargetPreset {
  position: [number, number, number];
  target: [number, number, number];
  timestamp: number;
}

interface AutoLabViewportProps {
  simState: SimulationControlsState;
  cameraPreset: CameraTargetPreset | null;
  onSelectComponent: (componentId: string) => void;
  onHoverComponent: (componentId: string | null) => void;
}

export const AutoLabViewport: React.FC<AutoLabViewportProps> = ({
  simState,
  cameraPreset,
  onSelectComponent,
  onHoverComponent,
}) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const simStateRef = useRef<SimulationControlsState>(simState);
  simStateRef.current = simState;

  const onSelectRef = useRef(onSelectComponent);
  onSelectRef.current = onSelectComponent;
  const onHoverRef = useRef(onHoverComponent);
  onHoverRef.current = onHoverComponent;

  const activeCameraTransitionRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
    active: boolean;
  }>({
    pos: new THREE.Vector3(3.4, 1.85, 3.3),
    target: new THREE.Vector3(0.15, 0.45, 0),
    active: true,
  });

  useEffect(() => {
    if (cameraPreset) {
      activeCameraTransitionRef.current.pos.set(...cameraPreset.position);
      activeCameraTransitionRef.current.target.set(...cameraPreset.target);
      activeCameraTransitionRef.current.active = true;
    }
  }, [cameraPreset]);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Software WebGL detection
    const isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090b0e);
    scene.fog = new THREE.FogExp2(0x090b0e, 0.035);

    // 2. Mandatory Studio Environment Reflection (RoomEnvironment + PMREMGenerator)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // 3. Camera & OrbitControls (with smooth cinematic entrance from slightly wider angle)
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    if (prefersReducedMotion || isSoftwareGl) {
      camera.position.set(3.4, 1.85, 3.3);
    } else {
      camera.position.set(4.15, 2.25, 4.05);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0.15, 0.45, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 0.75;
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 1.4;
    controls.update();

    // Cancel scripted camera transition if user manually grabs OrbitControls
    const handleControlsStart = () => {
      activeCameraTransitionRef.current.active = false;
    };
    controls.addEventListener('start', handleControlsStart);

    // 4. Balanced 3-Point Studio Lighting Rig + Softboxes
    const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x1e293b, 1.3);
    hemiLight.position.set(0, 12, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.85);
    keyLight.position.set(4.5, 6.5, 4.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      const d = 3.2;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.75);
    rimLight.position.set(-5.0, 3.5, -4.2);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xe2e8f0, 1.4);
    fillLight.position.set(-2.5, 2.0, 4.5);
    scene.add(fillLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const topSoftbox = new THREE.RectAreaLight(0xffffff, 2.5, 4.4, 1.9);
      topSoftbox.position.set(0, 3.4, 0);
      topSoftbox.lookAt(0, 0.4, 0);
      scene.add(topSoftbox);
    }

    // 5. Studio Engineering Laboratory Floor & Contact Shadow Grounding
    const floorGroup = new THREE.Group();
    const floorGeo = new THREE.CircleGeometry(14, 48);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0d1117,
      roughness: 0.76,
      metalness: 0.24,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.005;
    floorMesh.receiveShadow = true;
    floorGroup.add(floorMesh);

    // Subtle radial contact shadow under vehicle (offset +0.012 on Y to prevent Z-fighting)
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 18, 128, 128, 124);
      grad.addColorStop(0, 'rgba(0,0,0,0.82)');
      grad.addColorStop(0.65, 'rgba(0,0,0,0.40)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const contactShadowGeo = new THREE.PlaneGeometry(5.1, 2.6);
    contactShadowGeo.rotateX(-Math.PI / 2);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.78,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const contactShadowMesh = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadowMesh.position.set(0, 0.012, 0);
    floorGroup.add(contactShadowMesh);

    // Engineering turntable outer metric ring + inner hybrid accent ring
    const ringGeo = new THREE.RingGeometry(2.58, 2.61, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x1e293b,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.y = 0.018;
    floorGroup.add(ringMesh);

    const innerRingGeo = new THREE.RingGeometry(2.42, 2.435, 64);
    innerRingGeo.rotateX(-Math.PI / 2);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const innerRingMesh = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRingMesh.position.y = 0.018;
    floorGroup.add(innerRingMesh);

    scene.add(floorGroup);

    // 6. Build Complete Hybrid Vehicle & Mechanical Assembly Rig
    const mats = createAutoLabMaterials(renderer, isSoftwareGl);
    const rig: AnimatedVehicleRig = buildCompleteVehicleRig(mats);
    scene.add(rig.rootGroup);

    // 7. Non-Destructive Precision Selection Bounding Highlight Box
    const selectionBoxHelper = new THREE.BoxHelper(rig.rootGroup, 0x38bdf8);
    (selectionBoxHelper.material as THREE.LineBasicMaterial).transparent = true;
    (selectionBoxHelper.material as THREE.LineBasicMaterial).opacity = 0.85;
    selectionBoxHelper.visible = false;
    scene.add(selectionBoxHelper);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 8. Raycasting for Interactive Component Selection & Hover
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverTime = 0;

    const getIntersectedComponentId = (clientX: number, clientY: number): string | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const visibleTargets = rig.selectableMeshes.filter((m) => {
        let curr: THREE.Object3D | null = m;
        while (curr) {
          if (!curr.visible) return false;
          curr = curr.parent;
        }
        // When X-Ray mode is active, skip exterior shell meshes so user can click internal hybrid/engine/gearbox components directly through the body
        if (simStateRef.current.xrayMode) {
          const cid = m.userData.componentId as string;
          if (
            cid === 'front_hood' ||
            cid === 'doors' ||
            cid === 'windows' ||
            cid === 'bumpers' ||
            cid === 'trunk'
          ) {
            return false;
          }
        }
        return true;
      });

      const hits = raycaster.intersectObjects(visibleTargets, false);
      if (hits.length > 0) {
        return (hits[0].object.userData.componentId as string) || null;
      }
      return null;
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist < 6) {
        const hitId = getIntersectedComponentId(e.clientX, e.clientY);
        if (hitId) {
          onSelectRef.current(hitId);
        }
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTime < 60) return;
      lastHoverTime = now;
      const hitId = getIntersectedComponentId(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      onHoverRef.current(hitId);
    };

    const domElem = renderer.domElement;
    domElem.addEventListener('pointerdown', handlePointerDown);
    domElem.addEventListener('pointerup', handlePointerUp);
    domElem.addEventListener('pointermove', handlePointerMove);

    // 9. Resize handling
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };
    window.addEventListener('resize', handleResize);

    // 10. Animation Loop with Software-WebGL Pacing Guard (afterDraw)
    let frameId = 0;
    let lastTime = performance.now();
    let elapsedSec = 0;
    let crankAngleRad = 0;
    let inputAngleRad = 0;
    let outputAngleRad = 0;
    let wheelAngleRad = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function tick() {
      const now = performance.now();
      const dt = Math.min(0.1, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsedSec += dt;

      const s = simStateRef.current;
      const telemetry = computeMechanicalTelemetry(s, elapsedSec);

      // Advance mechanical angles from exact RPM values
      const visualTimeScale = prefersReducedMotion ? 0.03 : 0.085;
      const crankOmega = ((telemetry.effectiveEngineRpm * Math.PI * 2) / 60) * visualTimeScale;
      const inputOmega = ((telemetry.gearboxInputRpm * Math.PI * 2) / 60) * visualTimeScale;
      const outputOmega = ((telemetry.gearboxOutputRpm * Math.PI * 2) / 60) * visualTimeScale;
      const wheelOmega = ((telemetry.wheelRpm * Math.PI * 2) / 60) * visualTimeScale;

      crankAngleRad += crankOmega * dt;
      inputAngleRad += inputOmega * dt;
      outputAngleRad += outputOmega * dt;
      wheelAngleRad += wheelOmega * dt;

      const cylinders = computeFourCylinderBank(crankAngleRad);

      updateVehicleMechanicalAnimation(
        rig,
        mats,
        s,
        telemetry,
        cylinders,
        crankAngleRad,
        inputAngleRad,
        outputAngleRad,
        wheelAngleRad,
        elapsedSec,
        dt
      );

      // Update precision highlight bounding box on currently selected component
      const selectedGroup = rig.componentGroups.get(s.selectedComponentId);
      if (selectedGroup && selectedGroup.visible) {
        selectionBoxHelper.setFromObject(selectedGroup);
        selectionBoxHelper.visible = true;
      } else {
        selectionBoxHelper.visible = false;
      }

      // 360-degree interactive turntable rotation when enabled
      controls.autoRotate = Boolean(s.autoRotate360 && !prefersReducedMotion);

      // Smooth damped camera preset transition
      if (activeCameraTransitionRef.current.active) {
        const tp = activeCameraTransitionRef.current.pos;
        const tt = activeCameraTransitionRef.current.target;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, tp.x, 6.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, tp.y, 6.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, tp.z, 6.5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, tt.x, 6.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, tt.y, 6.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, tt.z, 6.5, dt);

        if (
          camera.position.distanceTo(tp) < 0.02 &&
          controls.target.distanceTo(tt) < 0.02
        ) {
          activeCameraTransitionRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', handleControlsStart);
      domElem.removeEventListener('pointerdown', handlePointerDown);
      domElem.removeEventListener('pointerup', handlePointerUp);
      domElem.removeEventListener('pointermove', handlePointerMove);
      controls.dispose();
      mats.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      shadowTex.dispose();
      contactShadowGeo.dispose();
      contactShadowMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      renderer.dispose();
    };
  }, []);

  const selectedInfo =
    VEHICLE_COMPONENTS.find((c) => c.id === simState.selectedComponentId) ||
    VEHICLE_COMPONENTS[0];

  return (
    <div
      className="relative w-full h-full select-none"
      data-testid="autolab-3d-viewport"
      data-active-section={simState.activeSection}
      data-selected-component={selectedInfo.id}
      data-engine-running={String(simState.engineRunning)}
      data-hybrid-mode={simState.hybridMode}
      data-headlights-on={String(simState.headlightsOn)}
      data-auto-rotate={String(simState.autoRotate360)}
    >
      {/* Dedicated WebGL Mount Container outside React overlays */}
      <div ref={canvasMountRef} className="w-full h-full" />
    </div>
  );
};
