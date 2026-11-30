import * as THREE from 'three';
import { AutoLabMaterialLibrary } from './materials';
import { VEHICLE_COMPONENTS } from '../data/componentsData';
import {
  CylinderKinematics,
  MechanicalTelemetry,
  SimulationControlsState,
  GEAR_SPECS,
} from '../simulation/mechanics';

export interface AnimatedVehicleRig {
  rootGroup: THREE.Group;
  componentGroups: Map<string, THREE.Group>;
  basePositions: Map<string, THREE.Vector3>;
  selectableMeshes: THREE.Mesh[];

  // Engine animated nodes
  crankshaftGroup: THREE.Group;
  pistonNodes: THREE.Group[];
  rodNodes: THREE.Group[];
  combustionGlows: THREE.Mesh[];
  intakeCamGroup: THREE.Group;
  exhaustCamGroup: THREE.Group;
  intakeValves: THREE.Group[];
  exhaustValves: THREE.Group[];
  timingPulleys: THREE.Mesh[];

  // Hybrid Electric Motor & Battery animated nodes
  electricRotorNode: THREE.Group;
  batteryChargeBars: THREE.Mesh[];

  // Clutch animated nodes
  flywheelNode: THREE.Group;
  clutchDiscNode: THREE.Group;
  pressurePlateNode: THREE.Group;
  diaphragmSpringNode: THREE.Group;
  releaseBearingNode: THREE.Group;
  clutchPedalArm: THREE.Group;

  // Gearbox animated nodes
  inputShaftNode: THREE.Group;
  layshaftNode: THREE.Group;
  outputShaftNode: THREE.Group;
  synchronizerSleeves: THREE.Mesh[];
  gearLeverNode: THREE.Group;

  // Drivetrain animated nodes
  driveshaftNode: THREE.Group;
  diffCrownNode: THREE.Group;
  axleNodes: THREE.Group[];

  // Braking animated nodes
  brakePedalArm: THREE.Group;
  brakeDiscNodes: THREE.Group[];
  brakePadInnerNodes: THREE.Mesh[];
  brakePadOuterNodes: THREE.Mesh[];

  // Suspension & Steering animated nodes
  wheelCarrierGroups: THREE.Group[];
  frontSteeringPivots: THREE.Group[];
  wheelSpinGroups: THREE.Group[];
  springMeshes: THREE.Mesh[];
  damperLowerCylinders: THREE.Mesh[];
  wishboneArms: THREE.Group[];
  steeringWheelNode: THREE.Group;
  steeringRackBar: THREE.Mesh;

  // Dual-source Hybrid Energy-Flow Visualization & Component Activation Indicators
  powerFlowGroup: THREE.Group;
  thermalFlowConduit: THREE.Mesh;
  electricFlowConduit: THREE.Mesh;
  thermalPulseNodes: THREE.Group[];
  electricPulseNodes: THREE.Group[];
  thermalActivationRing: THREE.Mesh;
  electricActivationRing: THREE.Mesh;
  batteryActivationRing: THREE.Mesh;
}

/**
 * Helper to create a beveled spur/helical gear geometry via ExtrudeGeometry.
 */
function createGearGeometry(
  outerRadius: number,
  innerRadius: number,
  teeth: number,
  thickness: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / (teeth * 2);
  const rootR = outerRadius * 0.84;

  for (let i = 0; i < teeth * 2; i++) {
    const a1 = i * step;
    const a2 = a1 + step * 0.5;
    const r = i % 2 === 0 ? outerRadius : rootR;
    if (i === 0) {
      shape.moveTo(Math.cos(a1) * r, Math.sin(a1) * r);
    } else {
      shape.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
    }
    shape.lineTo(Math.cos(a2) * r, Math.sin(a2) * r);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: Math.min(0.008, thickness * 0.18),
    bevelSize: Math.min(0.006, outerRadius * 0.06),
    bevelSegments: 2,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

/**
 * Helper to create a true 3D helical spring geometry using TubeGeometry.
 */
function createHelicalSpringGeometry(
  coilRadius: number,
  wireRadius: number,
  height: number,
  turns: number
): THREE.TubeGeometry {
  const points: THREE.Vector3[] = [];
  const samples = turns * 18;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const angle = t * turns * Math.PI * 2;
    points.push(
      new THREE.Vector3(
        Math.cos(angle) * coilRadius,
        (t - 0.5) * height,
        Math.sin(angle) * coilRadius
      )
    );
  }
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, samples, wireRadius, 8, false);
}

/**
 * Tags all child meshes of a component group with componentId and adds them to selectableMeshes.
 */
function registerComponentGroup(
  id: string,
  group: THREE.Group,
  componentGroups: Map<string, THREE.Group>,
  basePositions: Map<string, THREE.Vector3>,
  selectableMeshes: THREE.Mesh[],
  rootGroup: THREE.Group
): void {
  group.name = id;
  group.userData.componentId = id;
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      m.userData.componentId = id;
      m.castShadow = true;
      m.receiveShadow = true;
      selectableMeshes.push(m);
    }
  });
  componentGroups.set(id, group);
  basePositions.set(id, group.position.clone());
  rootGroup.add(group);
}

/**
 * Builds the complete, multi-part procedural 3D Hybrid Concept Automobile and all
 * interactive exterior, hybrid electric, and internal combustion mechanical assemblies.
 */
export function buildCompleteVehicleRig(mats: AutoLabMaterialLibrary): AnimatedVehicleRig {
  const rootGroup = new THREE.Group();
  const componentGroups = new Map<string, THREE.Group>();
  const basePositions = new Map<string, THREE.Vector3>();
  const selectableMeshes: THREE.Mesh[] = [];

  const wheelCoords: [number, number, number][] = [
    [1.35, 0.34, 0.82], // Front Left
    [1.35, 0.34, -0.82], // Front Right
    [-1.35, 0.34, 0.82], // Rear Left
    [-1.35, 0.34, -0.82], // Rear Right
  ];

  // ============================================================================
  // 1. CHASSIS MONOCOQUE (Hybrid Platform Frame, Subframes & Rocker Sills)
  // ============================================================================
  const chassisGroup = new THREE.Group();
  const railGeo = new THREE.BoxGeometry(3.6, 0.075, 0.085);
  const leftRail = new THREE.Mesh(railGeo, mats.chassisSteel);
  leftRail.position.set(0, 0.21, 0.54);
  const rightRail = new THREE.Mesh(railGeo, mats.chassisSteel);
  rightRail.position.set(0, 0.21, -0.54);
  chassisGroup.add(leftRail, rightRail);

  const crossGeo = new THREE.BoxGeometry(0.09, 0.065, 1.16);
  [-1.45, -0.85, 0.15, 0.8, 1.45].forEach((xPos) => {
    const cross = new THREE.Mesh(crossGeo, mats.chassisSteel);
    cross.position.set(xPos, 0.21, 0);
    chassisGroup.add(cross);
  });

  const subframeGeo = new THREE.CylinderGeometry(0.44, 0.5, 0.055, 8);
  const frontSubframe = new THREE.Mesh(subframeGeo, mats.castAluminum);
  frontSubframe.position.set(1.32, 0.19, 0);
  const rearSubframe = new THREE.Mesh(subframeGeo, mats.castAluminum);
  rearSubframe.position.set(-1.35, 0.19, 0);
  chassisGroup.add(frontSubframe, rearSubframe);

  const sillGeo = new THREE.BoxGeometry(2.15, 0.095, 0.09);
  const leftSill = new THREE.Mesh(sillGeo, mats.chassisSteel);
  leftSill.position.set(-0.04, 0.23, 0.86);
  const rightSill = new THREE.Mesh(sillGeo, mats.chassisSteel);
  rightSill.position.set(-0.04, 0.23, -0.86);
  chassisGroup.add(leftSill, rightSill);

  registerComponentGroup('chassis', chassisGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // ============================================================================
  // 2. HYBRID POWERTRAIN ASSEMBLIES (Electric Motor, Hybrid Battery Pack, Power Control Unit)
  // ============================================================================
  const crankAxisY = 0.42;

  // 2A. Electric Traction Motor-Generator Unit (MGU) integrated behind Gearbox (X = -0.18)
  const electricMotorGroup = new THREE.Group();
  const emStatorHousing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.165, 0.165, 0.26, 28),
    mats.hybridCyanAnodized
  );
  emStatorHousing.rotation.z = Math.PI / 2;
  emStatorHousing.position.set(-0.18, crankAxisY, 0);

  // Cooling fins around electric motor housing
  for (let f = -4; f <= 4; f++) {
    const fin = new THREE.Mesh(
      new THREE.TorusGeometry(0.168, 0.007, 8, 28),
      mats.machinedSteel
    );
    fin.rotation.y = Math.PI / 2;
    fin.position.set(-0.18 + f * 0.024, crankAxisY, 0);
    electricMotorGroup.add(fin);
  }

  // Visible internal copper stator coils & rotating rotor
  const electricRotorNode = new THREE.Group();
  electricRotorNode.position.set(-0.18, crankAxisY, 0);
  const rotorCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.29, 16),
    mats.copperBrass
  );
  rotorCore.rotation.z = Math.PI / 2;
  electricRotorNode.add(rotorCore);

  // Three-phase High-Voltage Orange terminal box on top of Electric Motor
  const emTerminal = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.05, 0.11),
    mats.hvCableOrange
  );
  emTerminal.position.set(-0.18, crankAxisY + 0.17, 0);

  electricMotorGroup.add(emStatorHousing, electricRotorNode, emTerminal);
  registerComponentGroup('electric_motor', electricMotorGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 2B. Rechargeable Hybrid Traction Battery Pack (Low floor chassis center X = -0.45, Y = 0.24)
  const hybridBatteryGroup = new THREE.Group();
  const batteryTray = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 0.11, 0.96),
    mats.castAluminum
  );
  batteryTray.position.set(-0.45, 0.22, 0);
  hybridBatteryGroup.add(batteryTray);

  // 6 Distinct Illuminated Hybrid Battery Cell Modules + High-Voltage Busbar
  const batteryChargeBars: THREE.Mesh[] = [];
  for (let m = 0; m < 6; m++) {
    const mx = -0.78 + m * 0.132;
    const cellMod = new THREE.Mesh(
      new THREE.BoxGeometry(0.105, 0.08, 0.84),
      mats.hybridBatteryCell
    );
    cellMod.position.set(mx, 0.26, 0);
    batteryChargeBars.push(cellMod);
    hybridBatteryGroup.add(cellMod);
  }

  const hvCenterBusbar = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.025, 0.08),
    mats.hvCableOrange
  );
  hvCenterBusbar.position.set(-0.45, 0.31, 0);

  // High-Voltage Orange Power Conduits connecting Battery -> Electric Motor -> Front PCU
  const hvCableLeftCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.45, 0.3, -0.35),
    new THREE.Vector3(-0.18, 0.48, -0.25),
    new THREE.Vector3(0.45, 0.45, -0.38),
    new THREE.Vector3(1.08, 0.64, -0.46),
  ]);
  const hvCableMesh1 = new THREE.Mesh(
    new THREE.TubeGeometry(hvCableLeftCurve, 28, 0.015, 8, false),
    mats.hvCableOrange
  );

  const hvCableMotorCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.08, 0.64, -0.4),
    new THREE.Vector3(0.4, 0.56, -0.2),
    new THREE.Vector3(-0.18, crankAxisY + 0.17, 0),
  ]);
  const hvCableMesh2 = new THREE.Mesh(
    new THREE.TubeGeometry(hvCableMotorCurve, 24, 0.014, 8, false),
    mats.hvCableOrange
  );

  hybridBatteryGroup.add(hvCenterBusbar, hvCableMesh1, hvCableMesh2);
  registerComponentGroup('hybrid_battery', hybridBatteryGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 2C. Intelligent Hybrid Power Control Unit (PCU / Inverter at X = +1.08, Y = 0.66, Z = -0.46)
  const pcuGroup = new THREE.Group();
  const pcuChassis = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.16, 0.24),
    mats.castAluminum
  );
  pcuChassis.position.set(1.08, 0.66, -0.46);

  const pcuTopCover = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.03, 0.22),
    mats.hybridCyanAnodized
  );
  pcuTopCover.position.set(1.08, 0.75, -0.46);

  const pcuConnector = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.06, 0.08),
    mats.hvCableOrange
  );
  pcuConnector.position.set(0.92, 0.68, -0.46);

  pcuGroup.add(pcuChassis, pcuTopCover, pcuConnector);
  registerComponentGroup('power_control_unit', pcuGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // ============================================================================
  // 3. GASOLINE ENGINE ASSEMBLY (4-Cylinder DOHC 16-Valve Engine at X = +1.25)
  // ============================================================================
  const engineCenterX = 1.25;
  const cylSpacing = 0.145;
  const cylXPositions = [
    engineCenterX + 1.5 * cylSpacing,
    engineCenterX + 0.5 * cylSpacing,
    engineCenterX - 0.5 * cylSpacing,
    engineCenterX - 1.5 * cylSpacing,
  ];

  // 3A. Engine Block
  const engineBlockGroup = new THREE.Group();
  const lowerCrankcase = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.16, 0.34),
    mats.castAluminum
  );
  lowerCrankcase.position.set(engineCenterX, crankAxisY - 0.02, 0);
  const oilPan = new THREE.Mesh(
    new THREE.BoxGeometry(0.64, 0.1, 0.28),
    mats.carBodyTrim
  );
  oilPan.position.set(engineCenterX, crankAxisY - 0.13, 0);

  cylXPositions.forEach((cx) => {
    const sleeveGeo = new THREE.CylinderGeometry(
      0.062,
      0.062,
      0.20,
      24,
      1,
      true,
      Math.PI * 0.25,
      Math.PI * 1.5
    );
    const sleeve = new THREE.Mesh(sleeveGeo, mats.castAluminum);
    sleeve.position.set(cx, crankAxisY + 0.145, 0);
    engineBlockGroup.add(sleeve);
  });

  const headDeck = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.065, 0.32),
    mats.castAluminum
  );
  headDeck.position.set(engineCenterX, crankAxisY + 0.25, 0);
  engineBlockGroup.add(lowerCrankcase, oilPan, headDeck);
  registerComponentGroup('engine_block', engineBlockGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 3B. Crankshaft
  const crankshaftGroup = new THREE.Group();
  crankshaftGroup.position.set(engineCenterX, crankAxisY, 0);
  const crankOuterWrapper = new THREE.Group();
  crankOuterWrapper.add(crankshaftGroup);

  const mainShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.72, 16),
    mats.machinedSteel
  );
  mainShaft.rotation.z = Math.PI / 2;
  crankshaftGroup.add(mainShaft);

  const crankRadius = 0.045;
  const rodLength = 0.145;
  const pinAngles = [0, Math.PI, Math.PI, 0];

  const webShape = new THREE.Shape();
  webShape.absarc(0, -0.015, 0.052, Math.PI * 0.85, Math.PI * 2.15, false);
  webShape.lineTo(0.024, 0.055);
  webShape.lineTo(-0.024, 0.055);
  webShape.closePath();
  const webGeo = new THREE.ExtrudeGeometry(webShape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
  });
  webGeo.center();
  webGeo.rotateY(Math.PI / 2);

  cylXPositions.forEach((cx, idx) => {
    const localX = cx - engineCenterX;
    const angle = pinAngles[idx];
    const pinY = Math.cos(angle) * crankRadius;
    const pinZ = Math.sin(angle) * crankRadius;

    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.055, 16),
      mats.polishedChrome
    );
    pin.rotation.z = Math.PI / 2;
    pin.position.set(localX, pinY, pinZ);
    crankshaftGroup.add(pin);

    [-0.036, 0.036].forEach((dx) => {
      const web = new THREE.Mesh(webGeo, mats.forgedSteelDark);
      web.position.set(localX + dx, 0, 0);
      web.rotation.x = -angle;
      crankshaftGroup.add(web);
    });
  });

  registerComponentGroup('crankshaft', crankOuterWrapper, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 3C. Pistons & Combustion Spark Glows
  const pistonsGroup = new THREE.Group();
  const pistonNodes: THREE.Group[] = [];
  const combustionGlows: THREE.Mesh[] = [];

  const pistonPoints = [
    new THREE.Vector2(0, 0.042),
    new THREE.Vector2(0.054, 0.042),
    new THREE.Vector2(0.054, 0.032),
    new THREE.Vector2(0.05, 0.032),
    new THREE.Vector2(0.05, 0.027),
    new THREE.Vector2(0.054, 0.027),
    new THREE.Vector2(0.054, 0.018),
    new THREE.Vector2(0.05, 0.018),
    new THREE.Vector2(0.05, 0.013),
    new THREE.Vector2(0.054, 0.013),
    new THREE.Vector2(0.054, -0.038),
    new THREE.Vector2(0.047, -0.038),
    new THREE.Vector2(0.047, 0.03),
    new THREE.Vector2(0, 0.03),
  ];
  const pistonLatheGeo = new THREE.LatheGeometry(pistonPoints, 24);
  const wristPinGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.095, 12);
  wristPinGeo.rotateX(Math.PI / 2);

  cylXPositions.forEach((cx) => {
    const pNode = new THREE.Group();
    pNode.position.set(cx, crankAxisY + rodLength + crankRadius, 0);

    const crown = new THREE.Mesh(pistonLatheGeo, mats.polishedChrome);
    const wristPin = new THREE.Mesh(wristPinGeo, mats.forgedSteelDark);
    pNode.add(crown, wristPin);

    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0,
    });
    const glowMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.052, 0.035, 16),
      glowMat
    );
    glowMesh.position.set(0, 0.056, 0);
    pNode.add(glowMesh);
    combustionGlows.push(glowMesh);

    pistonNodes.push(pNode);
    pistonsGroup.add(pNode);
  });

  registerComponentGroup('pistons', pistonsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 3D. Connecting Rods
  const rodsGroup = new THREE.Group();
  const rodNodes: THREE.Group[] = [];
  const rodShaftGeo = new THREE.BoxGeometry(0.022, rodLength, 0.016);
  rodShaftGeo.translate(0, -rodLength / 2, 0);
  const bigEndGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.032, 16);
  bigEndGeo.rotateZ(Math.PI / 2);

  cylXPositions.forEach((cx) => {
    const rNode = new THREE.Group();
    rNode.position.set(cx, crankAxisY + rodLength, 0);

    const beam = new THREE.Mesh(rodShaftGeo, mats.forgedSteelDark);
    const bigEnd = new THREE.Mesh(bigEndGeo, mats.copperBrass);
    bigEnd.position.set(0, -rodLength, 0);
    rNode.add(beam, bigEnd);

    rodNodes.push(rNode);
    rodsGroup.add(rNode);
  });

  registerComponentGroup('connecting_rods', rodsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 3E. Dual Overhead Camshafts (DOHC)
  const camshaftsWrapper = new THREE.Group();
  const intakeCamGroup = new THREE.Group();
  const exhaustCamGroup = new THREE.Group();
  const camY = crankAxisY + 0.30;
  intakeCamGroup.position.set(engineCenterX, camY, 0.085);
  exhaustCamGroup.position.set(engineCenterX, camY, -0.085);

  const camRodGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.7, 14);
  camRodGeo.rotateZ(Math.PI / 2);
  intakeCamGroup.add(new THREE.Mesh(camRodGeo, mats.machinedSteel));
  exhaustCamGroup.add(new THREE.Mesh(camRodGeo, mats.machinedSteel));

  const lobeShape = new THREE.Shape();
  lobeShape.absarc(0, 0, 0.02, 0, Math.PI, false);
  lobeShape.quadraticCurveTo(0, -0.042, 0.02, 0);
  const lobeGeo = new THREE.ExtrudeGeometry(lobeShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelSize: 0.002,
    bevelThickness: 0.002,
  });
  lobeGeo.center();
  lobeGeo.rotateY(Math.PI / 2);

  const camLobeAngles = [0, 1.5 * Math.PI, 0.5 * Math.PI, Math.PI];
  cylXPositions.forEach((cx, idx) => {
    const lx = cx - engineCenterX;
    [-0.026, 0.026].forEach((offset) => {
      const iLobe = new THREE.Mesh(lobeGeo, mats.polishedChrome);
      iLobe.position.set(lx + offset, 0, 0);
      iLobe.rotation.x = camLobeAngles[idx];
      intakeCamGroup.add(iLobe);

      const eLobe = new THREE.Mesh(lobeGeo, mats.polishedChrome);
      eLobe.position.set(lx + offset, 0, 0);
      eLobe.rotation.x = camLobeAngles[idx] + Math.PI * 0.75;
      exhaustCamGroup.add(eLobe);
    });
  });

  camshaftsWrapper.add(intakeCamGroup, exhaustCamGroup);
  registerComponentGroup('camshaft', camshaftsWrapper, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 3F. 16 Poppet Valves + Springs
  const valvesWrapper = new THREE.Group();
  const intakeValves: THREE.Group[] = [];
  const exhaustValves: THREE.Group[] = [];

  const valveStemGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.075, 10);
  const valveHeadGeo = new THREE.ConeGeometry(0.018, 0.012, 14);
  valveHeadGeo.rotateX(Math.PI);
  const valveSpringGeo = createHelicalSpringGeometry(0.011, 0.0022, 0.045, 4);

  cylXPositions.forEach((cx) => {
    const iValve = new THREE.Group();
    iValve.position.set(cx, crankAxisY + 0.27, 0.075);
    iValve.rotation.x = -0.18;
    const iStem = new THREE.Mesh(valveStemGeo, mats.polishedChrome);
    const iHead = new THREE.Mesh(valveHeadGeo, mats.polishedChrome);
    iHead.position.y = -0.038;
    const iSpring = new THREE.Mesh(valveSpringGeo, mats.springBlue);
    iSpring.position.y = 0.005;
    iValve.add(iStem, iHead, iSpring);
    intakeValves.push(iValve);
    valvesWrapper.add(iValve);

    const eValve = new THREE.Group();
    eValve.position.set(cx, crankAxisY + 0.27, -0.075);
    eValve.rotation.x = 0.18;
    const eStem = new THREE.Mesh(valveStemGeo, mats.copperBrass);
    const eHead = new THREE.Mesh(valveHeadGeo, mats.copperBrass);
    eHead.position.y = -0.038;
    const eSpring = new THREE.Mesh(valveSpringGeo, mats.springBlue);
    eSpring.position.y = 0.005;
    eValve.add(eStem, eHead, eSpring);
    exhaustValves.push(eValve);
    valvesWrapper.add(eValve);
  });

  registerComponentGroup('valves', valvesWrapper, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 3G. Timing Belt / Chain & Sprockets
  const timingGroup = new THREE.Group();
  const timingX = engineCenterX + 0.38;
  const timingPulleys: THREE.Mesh[] = [];

  const crankSprocketGeo = createGearGeometry(0.052, 0.018, 16, 0.022);
  crankSprocketGeo.rotateY(Math.PI / 2);
  const crankSprocket = new THREE.Mesh(crankSprocketGeo, mats.machinedSteel);
  crankSprocket.position.set(timingX, crankAxisY, 0);

  const camSprocketGeo = createGearGeometry(0.056, 0.018, 22, 0.022);
  camSprocketGeo.rotateY(Math.PI / 2);
  const intakeSprocket = new THREE.Mesh(camSprocketGeo, mats.machinedSteel);
  intakeSprocket.position.set(timingX, camY, 0.085);
  const exhaustSprocket = new THREE.Mesh(camSprocketGeo, mats.machinedSteel);
  exhaustSprocket.position.set(timingX, camY, -0.085);

  timingPulleys.push(crankSprocket, intakeSprocket, exhaustSprocket);
  timingGroup.add(crankSprocket, intakeSprocket, exhaustSprocket);

  const beltCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(timingX, crankAxisY - 0.052, 0),
      new THREE.Vector3(timingX, crankAxisY + 0.14, 0.105),
      new THREE.Vector3(timingX, camY + 0.056, 0.085),
      new THREE.Vector3(timingX, camY + 0.056, -0.085),
      new THREE.Vector3(timingX, crankAxisY + 0.14, -0.105),
    ],
    true
  );
  const beltMesh = new THREE.Mesh(
    new THREE.TubeGeometry(beltCurve, 48, 0.012, 8, true),
    mats.carBodyTrim
  );
  timingGroup.add(beltMesh);

  registerComponentGroup('timing_belt', timingGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // ============================================================================
  // 4. CLUTCH SYSTEM — EMBRAYAGE
  // ============================================================================
  const flywheelWrapper = new THREE.Group();
  const flywheelNode = new THREE.Group();
  flywheelNode.position.set(0.84, crankAxisY, 0);
  const fwRingGeo = createGearGeometry(0.185, 0.035, 36, 0.032);
  fwRingGeo.rotateY(Math.PI / 2);
  const fwDisc = new THREE.Mesh(fwRingGeo, mats.forgedSteelDark);
  const fwFrictionTrack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.155, 0.155, 0.036, 28),
    mats.polishedChrome
  );
  fwFrictionTrack.rotation.z = Math.PI / 2;
  flywheelNode.add(fwDisc, fwFrictionTrack);
  flywheelWrapper.add(flywheelNode);
  registerComponentGroup('flywheel', flywheelWrapper, componentGroups, basePositions, selectableMeshes, rootGroup);

  const clutchDiscWrapper = new THREE.Group();
  const clutchDiscNode = new THREE.Group();
  clutchDiscNode.position.set(0.77, crankAxisY, 0);
  const cdLining = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.145, 0.016, 28),
    mats.clutchFriction
  );
  cdLining.rotation.z = Math.PI / 2;
  const cdHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.035, 20),
    mats.copperBrass
  );
  cdHub.rotation.z = Math.PI / 2;
  clutchDiscNode.add(cdLining, cdHub);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const damper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.026, 10),
      mats.springBlue
    );
    damper.position.set(0, Math.cos(a) * 0.085, Math.sin(a) * 0.085);
    damper.rotation.x = a;
    clutchDiscNode.add(damper);
  }
  clutchDiscWrapper.add(clutchDiscNode);
  registerComponentGroup('clutch_disc', clutchDiscWrapper, componentGroups, basePositions, selectableMeshes, rootGroup);

  const pressurePlateWrapper = new THREE.Group();
  const pressurePlateNode = new THREE.Group();
  pressurePlateNode.position.set(0.71, crankAxisY, 0);
  const ppRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.125, 0.028, 14, 28),
    mats.machinedSteel
  );
  ppRing.rotation.y = Math.PI / 2;
  const ppCover = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.135, 0.038, 24, 1, true),
    mats.caliperRed
  );
  ppCover.rotation.z = Math.PI / 2;
  pressurePlateNode.add(ppRing, ppCover);
  pressurePlateWrapper.add(pressurePlateNode);
  registerComponentGroup('pressure_plate', pressurePlateWrapper, componentGroups, basePositions, selectableMeshes, rootGroup);

  const diaphragmWrapper = new THREE.Group();
  const diaphragmSpringNode = new THREE.Group();
  diaphragmSpringNode.position.set(0.66, crankAxisY, 0);
  const dsOuterRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.12, 0.01, 10, 24),
    mats.forgedSteelDark
  );
  dsOuterRing.rotation.y = Math.PI / 2;
  diaphragmSpringNode.add(dsOuterRing);
  const fingerGeo = new THREE.BoxGeometry(0.025, 0.012, 0.075);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const finger = new THREE.Mesh(fingerGeo, mats.machinedSteel);
    finger.position.set(-0.008, Math.cos(a) * 0.078, Math.sin(a) * 0.078);
    finger.rotation.x = a;
    finger.rotation.z = 0.25;
    diaphragmSpringNode.add(finger);
  }
  diaphragmWrapper.add(diaphragmSpringNode);
  registerComponentGroup('diaphragm_spring', diaphragmWrapper, componentGroups, basePositions, selectableMeshes, rootGroup);

  const releaseBearingWrapper = new THREE.Group();
  const releaseBearingNode = new THREE.Group();
  releaseBearingNode.position.set(0.6, crankAxisY, 0);
  const rbCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.052, 0.035, 20),
    mats.polishedChrome
  );
  rbCollar.rotation.z = Math.PI / 2;
  const rbFork = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, 0.16, 0.035),
    mats.copperBrass
  );
  rbFork.position.set(-0.01, 0.06, 0.05);
  releaseBearingNode.add(rbCollar, rbFork);
  releaseBearingWrapper.add(releaseBearingNode);
  registerComponentGroup('release_bearing', releaseBearingWrapper, componentGroups, basePositions, selectableMeshes, rootGroup);

  const clutchPedalWrapper = new THREE.Group();
  const clutchPedalArm = new THREE.Group();
  clutchPedalArm.position.set(0.72, 0.68, 0.42);
  const cpArmMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, 0.22, 0.02),
    mats.forgedSteelDark
  );
  cpArmMesh.position.set(0, -0.1, 0);
  const cpPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.04, 0.065),
    mats.machinedSteel
  );
  cpPad.position.set(-0.02, -0.2, 0);
  clutchPedalArm.add(cpArmMesh, cpPad);
  clutchPedalWrapper.add(clutchPedalArm);
  registerComponentGroup('clutch_pedal', clutchPedalWrapper, componentGroups, basePositions, selectableMeshes, rootGroup);

  // ============================================================================
  // 5. MANUAL TRANSMISSION — BOÎTE DE VITESSES (6 Speeds + Reverse)
  // ============================================================================
  const gearboxGroup = new THREE.Group();
  const gbShellBottom = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.15, 0.56, 16, 1, false, Math.PI * 0.2, Math.PI * 1.6),
    mats.castAluminum
  );
  gbShellBottom.rotation.z = Math.PI / 2;
  gbShellBottom.position.set(0.24, crankAxisY - 0.05, 0);

  const gearLeverNode = new THREE.Group();
  gearLeverNode.position.set(0.08, crankAxisY + 0.22, 0);
  const leverStick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.009, 0.012, 0.24, 12),
    mats.polishedChrome
  );
  leverStick.position.y = 0.12;
  const leverKnob = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 16, 16),
    mats.caliperRed
  );
  leverKnob.position.y = 0.24;
  gearLeverNode.add(leverStick, leverKnob);
  gearboxGroup.add(gbShellBottom, gearLeverNode);
  registerComponentGroup('manual_gearbox', gearboxGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  const gearShaftsWrapper = new THREE.Group();
  const inputShaftNode = new THREE.Group();
  const outputShaftNode = new THREE.Group();
  const layshaftNode = new THREE.Group();
  const synchronizerSleeves: THREE.Mesh[] = [];

  inputShaftNode.position.set(0.46, crankAxisY, 0);
  outputShaftNode.position.set(0.18, crankAxisY, 0);
  layshaftNode.position.set(0.24, crankAxisY - 0.11, 0);

  const inBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 14), mats.polishedChrome);
  inBar.rotation.z = Math.PI / 2;
  inputShaftNode.add(inBar);

  const outBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.46, 14), mats.machinedSteel);
  outBar.rotation.z = Math.PI / 2;
  outputShaftNode.add(outBar);

  const layBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.52, 14), mats.forgedSteelDark);
  layBar.rotation.z = Math.PI / 2;
  layshaftNode.add(layBar);

  const inDriveGearGeo = createGearGeometry(0.055, 0.018, 16, 0.022);
  inDriveGearGeo.rotateY(Math.PI / 2);
  const inDriveGear = new THREE.Mesh(inDriveGearGeo, mats.polishedChrome);
  inDriveGear.position.set(-0.04, 0, 0);
  inputShaftNode.add(inDriveGear);

  const gearRadiiOutput = [0.072, 0.064, 0.056, 0.048, 0.042, 0.036, 0.068];
  const gearRadiiLay = [0.036, 0.044, 0.052, 0.06, 0.066, 0.072, 0.034];
  const gearXOffsets = [0.16, 0.1, 0.03, -0.04, -0.11, -0.17, -0.22];

  gearXOffsets.forEach((gx, idx) => {
    const outGearGeo = createGearGeometry(gearRadiiOutput[idx], 0.02, 14 + idx * 2, 0.018);
    outGearGeo.rotateY(Math.PI / 2);
    const outGear = new THREE.Mesh(
      outGearGeo,
      idx === 6 ? mats.caliperRed : mats.machinedSteel
    );
    outGear.position.set(gx, 0, 0);
    outputShaftNode.add(outGear);

    const layGearGeo = createGearGeometry(gearRadiiLay[idx], 0.018, 14 + (6 - idx) * 2, 0.018);
    layGearGeo.rotateY(Math.PI / 2);
    const layGear = new THREE.Mesh(layGearGeo, mats.forgedSteelDark);
    layGear.position.set(gx, 0, 0);
    layshaftNode.add(layGear);
  });

  [0.13, -0.005, -0.14].forEach((sx) => {
    const syncMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.034, 0.026, 18),
      mats.copperBrass
    );
    syncMesh.rotation.z = Math.PI / 2;
    syncMesh.position.set(sx, 0, 0);
    syncMesh.userData.baseX = sx;
    synchronizerSleeves.push(syncMesh);
    outputShaftNode.add(syncMesh);
  });

  gearShaftsWrapper.add(inputShaftNode, outputShaftNode, layshaftNode);
  registerComponentGroup('gear_shafts', gearShaftsWrapper, componentGroups, basePositions, selectableMeshes, rootGroup);

  // ============================================================================
  // 6. VEHICLE DRIVETRAIN (Driveshaft + Differential + Axles)
  // ============================================================================
  const driveshaftWrapper = new THREE.Group();
  const driveshaftNode = new THREE.Group();
  driveshaftNode.position.set(-0.78, 0.36, 0);
  const dsTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 0.96, 16),
    mats.machinedSteel
  );
  dsTube.rotation.z = Math.PI / 2;
  const uJointGeo = new THREE.TorusGeometry(0.036, 0.009, 10, 16);
  const uFront = new THREE.Mesh(uJointGeo, mats.copperBrass);
  uFront.position.set(0.46, 0, 0);
  const uRear = new THREE.Mesh(uJointGeo, mats.copperBrass);
  uRear.position.set(-0.46, 0, 0);
  uRear.rotation.x = Math.PI / 2;
  driveshaftNode.add(dsTube, uFront, uRear);
  driveshaftWrapper.add(driveshaftNode);
  registerComponentGroup('driveshaft', driveshaftWrapper, componentGroups, basePositions, selectableMeshes, rootGroup);

  const diffWrapper = new THREE.Group();
  const diffHousing = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 20, 16),
    mats.castAluminum
  );
  diffHousing.position.set(-1.35, 0.35, 0);

  const diffCrownNode = new THREE.Group();
  diffCrownNode.position.set(-1.35, 0.35, 0);
  const crownGearGeo = createGearGeometry(0.11, 0.035, 24, 0.025);
  const crownGear = new THREE.Mesh(crownGearGeo, mats.copperBrass);
  diffCrownNode.add(crownGear);

  const axleNodes: THREE.Group[] = [];
  [-0.41, 0.41].forEach((zMid) => {
    const axle = new THREE.Group();
    axle.position.set(-1.35, 0.34, zMid);
    const axleRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.72, 12),
      mats.forgedSteelDark
    );
    axleRod.rotation.x = Math.PI / 2;
    axle.add(axleRod);
    axleNodes.push(axle);
    diffWrapper.add(axle);
  });

  diffWrapper.add(diffHousing, diffCrownNode);
  registerComponentGroup('differential', diffWrapper, componentGroups, basePositions, selectableMeshes, rootGroup);

  // ============================================================================
  // 7. BRAKING SYSTEM — FREINAGE HYDRAULIQUE & RÉGÉNÉRATIF
  // ============================================================================
  const brakeMasterGroup = new THREE.Group();
  const brakePedalArm = new THREE.Group();
  brakePedalArm.position.set(0.72, 0.68, 0.26);
  const bpArm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.22, 0.02), mats.forgedSteelDark);
  bpArm.position.set(0, -0.1, 0);
  const bpPad = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, 0.075), mats.caliperRed);
  bpPad.position.set(-0.02, -0.2, 0);
  brakePedalArm.add(bpArm, bpPad);

  const booster = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.095, 0.06, 20),
    mats.carBodyTrim
  );
  booster.rotation.z = Math.PI / 2;
  booster.position.set(0.84, 0.66, 0.32);

  const masterCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.14, 16),
    mats.castAluminum
  );
  masterCyl.rotation.z = Math.PI / 2;
  masterCyl.position.set(0.94, 0.66, 0.32);

  const reservoir = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.065, 0.055),
    mats.automotiveGlass
  );
  reservoir.position.set(0.94, 0.72, 0.32);

  wheelCoords.forEach(([wx, wy, wz]) => {
    const pipeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.94, 0.64, 0.32),
      new THREE.Vector3(0.94, 0.26, wz * 0.45),
      new THREE.Vector3(wx, 0.26, wz * 0.65),
      new THREE.Vector3(wx, wy + 0.05, wz * 0.88),
    ]);
    const pipeMesh = new THREE.Mesh(
      new THREE.TubeGeometry(pipeCurve, 24, 0.007, 6, false),
      mats.hydraulicLine
    );
    brakeMasterGroup.add(pipeMesh);
  });

  brakeMasterGroup.add(brakePedalArm, booster, masterCyl, reservoir);
  registerComponentGroup(
    'brake_master_cylinder',
    brakeMasterGroup,
    componentGroups,
    basePositions,
    selectableMeshes,
    rootGroup
  );

  const brakeDiscsGroup = new THREE.Group();
  const brakePadsGroup = new THREE.Group();
  const brakeCalipersGroup = new THREE.Group();

  const brakeDiscNodes: THREE.Group[] = [];
  const brakePadInnerNodes: THREE.Mesh[] = [];
  const brakePadOuterNodes: THREE.Mesh[] = [];

  const discRotorGeo = new THREE.CylinderGeometry(0.165, 0.165, 0.022, 28);
  discRotorGeo.rotateX(Math.PI / 2);
  const discHatGeo = new THREE.CylinderGeometry(0.075, 0.085, 0.036, 20);
  discHatGeo.rotateX(Math.PI / 2);

  const padShape = new THREE.Shape();
  padShape.absarc(0, 0, 0.158, 0.35, 1.35, false);
  padShape.absarc(0, 0, 0.095, 1.35, 0.35, true);
  padShape.closePath();
  const padGeo = new THREE.ExtrudeGeometry(padShape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelSize: 0.002,
    bevelThickness: 0.002,
  });
  padGeo.center();

  const calShape = new THREE.Shape();
  calShape.absarc(0, 0, 0.178, 0.25, 1.45, false);
  calShape.absarc(0, 0, 0.105, 1.45, 0.25, true);
  calShape.closePath();
  const calGeo = new THREE.ExtrudeGeometry(calShape, {
    depth: 0.072,
    bevelEnabled: true,
    bevelSize: 0.005,
    bevelThickness: 0.005,
  });
  calGeo.center();

  wheelCoords.forEach(([wx, wy, wz]) => {
    const signZ = wz > 0 ? 1 : -1;
    const brakeZ = wz - signZ * 0.06;

    const dNode = new THREE.Group();
    dNode.position.set(wx, wy, brakeZ);
    const rotorMesh = new THREE.Mesh(discRotorGeo, mats.brakeDiscIron);
    const hatMesh = new THREE.Mesh(discHatGeo, mats.forgedSteelDark);
    dNode.add(rotorMesh, hatMesh);
    brakeDiscNodes.push(dNode);
    brakeDiscsGroup.add(dNode);

    const innerPad = new THREE.Mesh(padGeo, mats.copperBrass);
    innerPad.position.set(wx, wy, brakeZ - 0.025);
    innerPad.userData.baseZ = brakeZ - 0.025;
    innerPad.userData.targetZ = brakeZ - 0.014;

    const outerPad = new THREE.Mesh(padGeo, mats.copperBrass);
    outerPad.position.set(wx, wy, brakeZ + 0.025);
    outerPad.userData.baseZ = brakeZ + 0.025;
    outerPad.userData.targetZ = brakeZ + 0.014;

    brakePadInnerNodes.push(innerPad);
    brakePadOuterNodes.push(outerPad);
    brakePadsGroup.add(innerPad, outerPad);

    const calMesh = new THREE.Mesh(calGeo, mats.caliperRed);
    calMesh.position.set(wx, wy, brakeZ);
    brakeCalipersGroup.add(calMesh);
  });

  registerComponentGroup('brake_discs', brakeDiscsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);
  registerComponentGroup('brake_pads', brakePadsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);
  registerComponentGroup('brake_calipers', brakeCalipersGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // ============================================================================
  // 8. SUSPENSION & STEERING
  // ============================================================================
  const springsGroup = new THREE.Group();
  const shocksGroup = new THREE.Group();
  const armsGroup = new THREE.Group();

  const springMeshes: THREE.Mesh[] = [];
  const damperLowerCylinders: THREE.Mesh[] = [];
  const wishboneArms: THREE.Group[] = [];

  const coilGeo = createHelicalSpringGeometry(0.052, 0.0085, 0.28, 6);
  const damperTubeGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.18, 14);
  const pistonRodGeo = new THREE.CylinderGeometry(0.013, 0.013, 0.2, 12);

  wheelCoords.forEach(([wx, wy, wz]) => {
    const signZ = wz > 0 ? 1 : -1;
    const strutZ = wz - signZ * 0.18;
    const strutY = wy + 0.22;

    const spMesh = new THREE.Mesh(coilGeo, mats.springBlue);
    spMesh.position.set(wx, strutY, strutZ);
    springMeshes.push(spMesh);
    springsGroup.add(spMesh);

    const upperRod = new THREE.Mesh(pistonRodGeo, mats.polishedChrome);
    upperRod.position.set(wx, strutY + 0.06, strutZ);
    const lowerCyl = new THREE.Mesh(damperTubeGeo, mats.forgedSteelDark);
    lowerCyl.position.set(wx, strutY - 0.06, strutZ);
    lowerCyl.userData.baseY = strutY - 0.06;
    damperLowerCylinders.push(lowerCyl);
    shocksGroup.add(upperRod, lowerCyl);

    const armPivot = new THREE.Group();
    const innerZ = signZ * 0.42;
    armPivot.position.set(wx, wy - 0.05, innerZ);
    const armBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.022, 0.36),
      mats.castAluminum
    );
    armBar.position.set(0, 0, signZ * 0.17);
    armPivot.add(armBar);
    armPivot.userData.signZ = signZ;
    wishboneArms.push(armPivot);
    armsGroup.add(armPivot);
  });

  registerComponentGroup('springs', springsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);
  registerComponentGroup('shock_absorbers', shocksGroup, componentGroups, basePositions, selectableMeshes, rootGroup);
  registerComponentGroup('suspension_arms', armsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  const steeringGroup = new THREE.Group();
  const steeringWheelNode = new THREE.Group();
  steeringWheelNode.position.set(0.45, 0.94, 0.38);
  steeringWheelNode.rotation.z = -0.38;

  const swRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.155, 0.018, 12, 28),
    mats.carBodyTrim
  );
  swRim.rotation.y = Math.PI / 2;
  const swHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.03, 16),
    mats.castAluminum
  );
  swHub.rotation.z = Math.PI / 2;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
    const spoke = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, 0.135, 0.022),
      mats.machinedSteel
    );
    spoke.position.set(0, Math.cos(a) * 0.072, Math.sin(a) * 0.072);
    spoke.rotation.x = -a;
    steeringWheelNode.add(spoke);
  }
  const topMarker = new THREE.Mesh(
    new THREE.TorusGeometry(0.155, 0.021, 10, 12, 0.25),
    mats.hybridCyanAnodized
  );
  topMarker.rotation.y = Math.PI / 2;
  topMarker.rotation.z = Math.PI * 0.46;
  steeringWheelNode.add(swRim, swHub, topMarker);

  const columnCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.45, 0.94, 0.38),
    new THREE.Vector3(0.88, 0.62, 0.35),
    new THREE.Vector3(1.18, 0.34, 0.18),
  ]);
  const columnMesh = new THREE.Mesh(
    new THREE.TubeGeometry(columnCurve, 18, 0.014, 8, false),
    mats.machinedSteel
  );

  const steeringRackBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 1.44, 14),
    mats.polishedChrome
  );
  steeringRackBar.rotation.x = Math.PI / 2;
  steeringRackBar.position.set(1.18, 0.34, 0);

  const rackHousing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.82, 14),
    mats.castAluminum
  );
  rackHousing.rotation.x = Math.PI / 2;
  rackHousing.position.set(1.18, 0.34, 0);

  steeringGroup.add(steeringWheelNode, columnMesh, steeringRackBar, rackHousing);
  registerComponentGroup('steering_system', steeringGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // ============================================================================
  // 9. UPGRADED WHEELS, TWIN-5-SPOKE CONCAVE RIMS & RADIAL TIRES
  // ============================================================================
  const wheelsGroup = new THREE.Group();
  const wheelCarrierGroups: THREE.Group[] = [];
  const frontSteeringPivots: THREE.Group[] = [];
  const wheelSpinGroups: THREE.Group[] = [];

  const tireGeo = new THREE.TorusGeometry(0.245, 0.095, 22, 42);
  const rimOuterLipGeo = new THREE.TorusGeometry(0.212, 0.012, 12, 32);
  const rimBarrelGeo = new THREE.CylinderGeometry(0.208, 0.208, 0.19, 28, 1, true);
  rimBarrelGeo.rotateX(Math.PI / 2);
  const centerHubGeo = new THREE.CylinderGeometry(0.052, 0.058, 0.195, 20);
  centerHubGeo.rotateX(Math.PI / 2);
  const hybridCenterRingGeo = new THREE.TorusGeometry(0.038, 0.006, 10, 20);

  wheelCoords.forEach(([wx, wy, wz], idx) => {
    const carrier = new THREE.Group();
    carrier.position.set(wx, wy, wz);
    carrier.userData.baseY = wy;

    const steerPivot = new THREE.Group();
    const spinNode = new THREE.Group();
    const outerFaceZ = wz > 0 ? 0.072 : -0.072;

    const tireMesh = new THREE.Mesh(tireGeo, mats.tireRubber);
    const rimBarrel = new THREE.Mesh(rimBarrelGeo, mats.forgedSteelDark);
    const outerLip = new THREE.Mesh(rimOuterLipGeo, mats.polishedChrome);
    outerLip.position.z = outerFaceZ;
    const centerCap = new THREE.Mesh(centerHubGeo, mats.machinedSteel);
    const hybridRing = new THREE.Mesh(hybridCenterRingGeo, mats.hybridCyanAnodized);
    hybridRing.position.z = wz > 0 ? 0.098 : -0.098;

    spinNode.add(tireMesh, rimBarrel, outerLip, centerCap, hybridRing);

    // 5 Twin-Spoke Sculpted Alloy Wheel Design (10 angled blades)
    for (let s = 0; s < 5; s++) {
      const baseAngle = (s / 5) * Math.PI * 2;
      [-0.13, 0.13].forEach((offsetAngle) => {
        const a = baseAngle + offsetAngle;
        const spoke = new THREE.Mesh(
          new THREE.BoxGeometry(0.018, 0.165, 0.024),
          mats.polishedChrome
        );
        spoke.position.set(
          Math.cos(a) * 0.118,
          Math.sin(a) * 0.118,
          outerFaceZ * 0.88
        );
        spoke.rotation.z = baseAngle + Math.PI / 2;
        spinNode.add(spoke);
      });
    }

    steerPivot.add(spinNode);
    carrier.add(steerPivot);
    wheelCarrierGroups.push(carrier);
    if (idx < 2) {
      frontSteeringPivots.push(steerPivot);
    }
    wheelSpinGroups.push(spinNode);
    wheelsGroup.add(carrier);
  });

  registerComponentGroup('wheels_tires', wheelsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // ============================================================================
  // 10. AUXILIARY SYSTEMS (Radiator, Auxiliary Battery, Gasoline Fuel Tank, Exhaust)
  // ============================================================================
  const radiatorGroup = new THREE.Group();
  const radCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.075, 0.42, 0.82),
    mats.radiatorCore
  );
  radCore.position.set(1.84, 0.48, 0);
  const radTopTank = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.045, 0.86),
    mats.carBodyTrim
  );
  radTopTank.position.set(1.84, 0.7, 0);
  const fanRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.165, 0.015, 10, 24),
    mats.carBodyTrim
  );
  fanRing.rotation.y = Math.PI / 2;
  fanRing.position.set(1.78, 0.48, 0);
  radiatorGroup.add(radCore, radTopTank, fanRing);
  registerComponentGroup('cooling_radiator', radiatorGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  const batteryGroup = new THREE.Group();
  const batBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.17, 0.16), mats.batteryCase);
  batBox.position.set(1.42, 0.61, 0.52);
  const batTop = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.025, 0.17), mats.caliperRed);
  batTop.position.set(1.42, 0.7, 0.52);
  const posTerm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 12), mats.copperBrass);
  posTerm.position.set(1.36, 0.72, 0.56);
  const negTerm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 12), mats.polishedChrome);
  negTerm.position.set(1.48, 0.72, 0.56);
  batteryGroup.add(batBox, batTop, posTerm, negTerm);
  registerComponentGroup('battery', batteryGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  const fuelTankGroup = new THREE.Group();
  const tankLeft = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.4), mats.fuelTankPolymer);
  tankLeft.position.set(-1.02, 0.3, 0.34);
  const tankRight = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.4), mats.fuelTankPolymer);
  tankRight.position.set(-1.02, 0.3, -0.34);
  const pumpUnit = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 16), mats.copperBrass);
  pumpUnit.position.set(-1.02, 0.41, 0.34);
  fuelTankGroup.add(tankLeft, tankRight, pumpUnit);
  registerComponentGroup('fuel_tank', fuelTankGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  const exhaustGroup = new THREE.Group();
  cylXPositions.forEach((cx) => {
    const headerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cx, crankAxisY + 0.26, -0.15),
      new THREE.Vector3(cx, crankAxisY + 0.12, -0.34),
      new THREE.Vector3(0.82, 0.2, -0.26),
    ]);
    const headerTube = new THREE.Mesh(
      new THREE.TubeGeometry(headerCurve, 18, 0.017, 8, false),
      mats.exhaustInox
    );
    exhaustGroup.add(headerTube);
  });

  const mainExhaustCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.82, 0.2, -0.26),
    new THREE.Vector3(0.15, 0.17, -0.24),
    new THREE.Vector3(-0.95, 0.17, -0.24),
    new THREE.Vector3(-1.82, 0.24, -0.32),
  ]);
  const mainPipe = new THREE.Mesh(
    new THREE.TubeGeometry(mainExhaustCurve, 32, 0.026, 10, false),
    mats.exhaustInox
  );
  const catalyticConverter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.052, 0.32, 16),
    mats.copperBrass
  );
  catalyticConverter.rotation.z = Math.PI / 2;
  catalyticConverter.position.set(0.28, 0.17, -0.24);

  const rearMuffler = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.42, 16),
    mats.machinedSteel
  );
  rearMuffler.rotation.x = Math.PI / 2;
  rearMuffler.position.set(-1.76, 0.26, 0);

  [-0.48, 0.48].forEach((tz) => {
    const tip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.16, 16),
      mats.polishedChrome
    );
    tip.rotation.z = Math.PI / 2;
    tip.position.set(-2.0, 0.26, tz);
    exhaustGroup.add(tip);
  });

  exhaustGroup.add(mainPipe, catalyticConverter, rearMuffler);
  registerComponentGroup('exhaust_system', exhaustGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // ============================================================================
  // 11. UPGRADED GRAND TOURER HYBRID FASTBACK EXTERIOR BODYWORK & COCKPIT
  // ============================================================================
  // 11A. Sculpted Aerodynamic Front Hood with Power Dome & Hybrid Ribbing
  const hoodGroup = new THREE.Group();
  const hoodShape = new THREE.Shape();
  hoodShape.moveTo(0.68, 0.94);
  hoodShape.bezierCurveTo(1.12, 0.93, 1.58, 0.85, 1.98, 0.67);
  hoodShape.lineTo(1.96, 0.63);
  hoodShape.bezierCurveTo(1.56, 0.81, 1.1, 0.89, 0.68, 0.9);
  hoodShape.closePath();

  const hoodCenterGeo = new THREE.ExtrudeGeometry(hoodShape, {
    depth: 1.24,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.035,
    bevelSegments: 4,
    curveSegments: 24,
  });
  hoodCenterGeo.translate(0, 0, -0.62);
  const hoodMesh = new THREE.Mesh(hoodCenterGeo, mats.carBodyPaint);

  // Sculpted Center Power Dome on Hood
  const domeShape = new THREE.Shape();
  domeShape.moveTo(0.76, 0.945);
  domeShape.quadraticCurveTo(1.3, 0.93, 1.78, 0.75);
  domeShape.lineTo(1.76, 0.72);
  domeShape.quadraticCurveTo(1.28, 0.89, 0.76, 0.91);
  domeShape.closePath();
  const domeGeo = new THREE.ExtrudeGeometry(domeShape, {
    depth: 0.52,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.025,
    bevelSegments: 3,
  });
  domeGeo.translate(0, 0, -0.26);
  const domeMesh = new THREE.Mesh(domeGeo, mats.carBodyAccent);

  hoodGroup.add(hoodMesh, domeMesh);
  registerComponentGroup('front_hood', hoodGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 11B. Aerodynamic Front Fascia, Flared Fenders, Side Skirts & Rear Diffuser (Bumpers & Body Fenders)
  const bumpersGroup = new THREE.Group();

  // Front aero nose cone & lower carbon splitter
  const noseShape = new THREE.Shape();
  noseShape.moveTo(1.82, 0.24);
  noseShape.lineTo(2.12, 0.24);
  noseShape.quadraticCurveTo(2.18, 0.44, 2.0, 0.66);
  noseShape.lineTo(1.82, 0.66);
  noseShape.closePath();
  const noseGeo = new THREE.ExtrudeGeometry(noseShape, {
    depth: 1.54,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.04,
    bevelSegments: 4,
  });
  noseGeo.translate(0, 0, -0.77);
  const frontNose = new THREE.Mesh(noseGeo, mats.carBodyPaint);

  const frontSplitter = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.035, 1.72),
    mats.carBodyTrim
  );
  frontSplitter.position.set(2.04, 0.21, 0);

  const frontIntakeGrille = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.22, 1.16),
    mats.carBodyTrim
  );
  frontIntakeGrille.position.set(2.08, 0.38, 0);

  // Hybrid Cyan Aero Trim Strip on Front Splitter
  const frontHybridStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.33, 0.014, 1.68),
    mats.hybridCyanAnodized
  );
  frontHybridStrip.position.set(2.05, 0.195, 0);

  // Sculpted Left & Right Front and Rear Fender Haunches
  const frontFenderShape = new THREE.Shape();
  frontFenderShape.moveTo(0.68, 0.26);
  frontFenderShape.lineTo(0.95, 0.26);
  frontFenderShape.absarc(1.35, 0.34, 0.4, Math.PI, 0, true);
  frontFenderShape.lineTo(1.98, 0.26);
  frontFenderShape.lineTo(1.98, 0.67);
  frontFenderShape.quadraticCurveTo(1.42, 0.89, 0.68, 0.93);
  frontFenderShape.closePath();

  const rearFenderShape = new THREE.Shape();
  rearFenderShape.moveTo(-2.02, 0.28);
  rearFenderShape.lineTo(-1.75, 0.28);
  rearFenderShape.absarc(-1.35, 0.34, 0.4, Math.PI, 0, true);
  rearFenderShape.lineTo(-0.72, 0.26);
  rearFenderShape.lineTo(-0.72, 0.92);
  rearFenderShape.quadraticCurveTo(-1.38, 0.96, -2.02, 0.78);
  rearFenderShape.closePath();

  const fenderExtrudeOpts = {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 3,
  };
  const fFenderGeo = new THREE.ExtrudeGeometry(frontFenderShape, fenderExtrudeOpts);
  const rFenderGeo = new THREE.ExtrudeGeometry(rearFenderShape, fenderExtrudeOpts);

  [-0.86, 0.68].forEach((zOff) => {
    const ff = new THREE.Mesh(fFenderGeo, mats.carBodyPaint);
    ff.position.set(0, 0, zOff);
    const rf = new THREE.Mesh(rFenderGeo, mats.carBodyPaint);
    rf.position.set(0, 0, zOff);
    bumpersGroup.add(ff, rf);
  });

  // Sculpted Aerodynamic Side Skirts with Hybrid Cyan Fin
  [-0.88, 0.88].forEach((sz) => {
    const skirt = new THREE.Mesh(
      new THREE.BoxGeometry(1.68, 0.08, 0.08),
      mats.carBodyTrim
    );
    skirt.position.set(0, 0.22, sz);
    const skirtAccent = new THREE.Mesh(
      new THREE.BoxGeometry(1.66, 0.015, 0.09),
      mats.hybridCyanAnodized
    );
    skirtAccent.position.set(0, 0.19, sz);
    bumpersGroup.add(skirt, skirtAccent);
  });

  // Rear Bumper & Multi-Fin Diffuser
  const rearBumperBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.42, 1.62),
    mats.carBodyPaint
  );
  rearBumperBody.position.set(-1.98, 0.54, 0);

  const rearDiffuserBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.16, 1.44),
    mats.carBodyTrim
  );
  rearDiffuserBase.position.set(-2.0, 0.28, 0);

  [-0.55, -0.28, 0, 0.28, 0.55].forEach((dfz) => {
    const fin = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.14, 0.018),
      mats.carBodyTrim
    );
    fin.position.set(-2.02, 0.26, dfz);
    bumpersGroup.add(fin);
  });

  bumpersGroup.add(
    frontNose,
    frontSplitter,
    frontIntakeGrille,
    frontHybridStrip,
    rearBumperBody,
    rearDiffuserBase
  );
  registerComponentGroup('bumpers', bumpersGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 11C. Sculpted Side Doors & Visible Interior Cockpit (Bucket Seats, Dashboard & Console)
  const doorsGroup = new THREE.Group();
  const doorShape = new THREE.Shape();
  doorShape.moveTo(-0.74, 0.25);
  doorShape.lineTo(0.7, 0.25);
  doorShape.lineTo(0.7, 0.93);
  doorShape.quadraticCurveTo(0.0, 0.9, -0.74, 0.92);
  doorShape.closePath();

  const doorGeo = new THREE.ExtrudeGeometry(doorShape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 3,
  });

  const leftDoor = new THREE.Mesh(doorGeo, mats.carBodyPaint);
  leftDoor.position.set(0, 0, 0.77);
  const rightDoor = new THREE.Mesh(doorGeo, mats.carBodyPaint);
  rightDoor.position.set(0, 0, -0.86);

  const handleGeo = new THREE.BoxGeometry(0.18, 0.024, 0.035);
  const leftHandle = new THREE.Mesh(handleGeo, mats.polishedChrome);
  leftHandle.position.set(-0.22, 0.78, 0.88);
  const rightHandle = new THREE.Mesh(handleGeo, mats.polishedChrome);
  rightHandle.position.set(-0.22, 0.78, -0.88);

  // Interior Cockpit visible through glass canopy (2 Sport Bucket Seats + Dashboard + Center Tunnel)
  [-0.36, 0.36].forEach((seatZ) => {
    const seatCushion = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.09, 0.42),
      mats.interiorCockpit
    );
    seatCushion.position.set(-0.12, 0.4, seatZ);

    const seatBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.56, 0.4),
      mats.interiorCockpit
    );
    seatBack.position.set(-0.34, 0.68, seatZ);
    seatBack.rotation.z = 0.22;

    const headrest = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.16, 0.22),
      mats.carBodyAccent
    );
    headrest.position.set(-0.41, 1.0, seatZ);
    headrest.rotation.z = 0.18;

    doorsGroup.add(seatCushion, seatBack, headrest);
  });

  const dashboardConsole = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.24, 1.38),
    mats.interiorCockpit
  );
  dashboardConsole.position.set(0.58, 0.82, 0);

  const centerDisplay = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.14, 0.26),
    mats.hybridCyanAnodized
  );
  centerDisplay.position.set(0.42, 0.9, 0);
  centerDisplay.rotation.z = -0.2;

  doorsGroup.add(leftDoor, rightDoor, leftHandle, rightHandle, dashboardConsole, centerDisplay);
  registerComponentGroup('doors', doorsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 11D. Panoramic Glass Canopy & Fastback Roofline Arches
  const windowsGroup = new THREE.Group();
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-1.42, 0.88);
  cabinShape.bezierCurveTo(-0.95, 1.32, -0.35, 1.4, 0.15, 1.36);
  cabinShape.bezierCurveTo(0.45, 1.32, 0.62, 1.12, 0.78, 0.92);
  cabinShape.lineTo(-1.42, 0.88);
  cabinShape.closePath();

  const cabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
    depth: 1.24,
    bevelEnabled: true,
    bevelSize: 0.04,
    bevelThickness: 0.04,
    bevelSegments: 3,
    curveSegments: 24,
  });
  cabinGeo.translate(0, 0, -0.62);
  const glassCanopy = new THREE.Mesh(cabinGeo, mats.automotiveGlass);
  glassCanopy.renderOrder = 5;

  // Sculpted Fastback Roof Rails (A-Pillar to C-Pillar Arch)
  const archShape = new THREE.Shape();
  archShape.moveTo(-1.45, 0.87);
  archShape.bezierCurveTo(-0.95, 1.34, -0.35, 1.42, 0.16, 1.38);
  archShape.bezierCurveTo(0.46, 1.34, 0.64, 1.13, 0.8, 0.92);
  archShape.lineTo(0.73, 0.92);
  archShape.bezierCurveTo(0.58, 1.1, 0.42, 1.29, 0.14, 1.33);
  archShape.bezierCurveTo(-0.35, 1.37, -0.92, 1.29, -1.38, 0.87);
  archShape.closePath();

  const archGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelSize: 0.01,
    bevelThickness: 0.01,
  });
  [-0.66, 0.6].forEach((az) => {
    const pillarArch = new THREE.Mesh(archGeo, mats.carBodyAccent);
    pillarArch.position.set(0, 0, az);
    windowsGroup.add(pillarArch);
  });

  windowsGroup.add(glassCanopy);
  registerComponentGroup('windows', windowsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 11E. Matrix LED Headlights & Full-Width Rear LED Lightbar
  const lightsGroup = new THREE.Group();
  [-0.58, 0.58].forEach((lz) => {
    const hlHousing = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.1, 0.34),
      mats.carBodyTrim
    );
    hlHousing.position.set(1.98, 0.61, lz);

    const hlBlade = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.045, 0.32),
      mats.headlightLens
    );
    hlBlade.position.set(2.01, 0.63, lz);

    const tlCluster = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.09, 0.38),
      mats.taillightLens
    );
    tlCluster.position.set(-2.02, 0.72, lz);

    lightsGroup.add(hlHousing, hlBlade, tlCluster);
  });

  // Full-width horizontal rear LED lightbar connecting left and right taillights
  const rearLightbar = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.036, 1.48),
    mats.taillightLens
  );
  rearLightbar.position.set(-2.03, 0.73, 0);
  lightsGroup.add(rearLightbar);

  registerComponentGroup('lights', lightsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 11F. Sculpted Aerodynamic Side Mirrors
  const mirrorsGroup = new THREE.Group();
  [-0.92, 0.92].forEach((mz) => {
    const sign = mz > 0 ? 1 : -1;
    const stalk = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.08, 0.08),
      mats.carBodyTrim
    );
    stalk.position.set(0.58, 0.91, mz - sign * 0.04);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.085, 0.18),
      mats.carBodyPaint
    );
    cap.position.set(0.56, 0.96, mz);

    const ledStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.145, 0.015, 0.16),
      mats.hybridCyanAnodized
    );
    ledStrip.position.set(0.57, 0.96, mz + sign * 0.01);

    mirrorsGroup.add(stalk, cap, ledStrip);
  });
  registerComponentGroup('side_mirrors', mirrorsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 11G. Fastback Rear Trunk & Ducktail Aero Spoiler
  const trunkGroup = new THREE.Group();
  const trunkShape = new THREE.Shape();
  trunkShape.moveTo(-2.0, 0.78);
  trunkShape.quadraticCurveTo(-1.55, 0.9, -1.08, 0.94);
  trunkShape.lineTo(-1.08, 0.9);
  trunkShape.quadraticCurveTo(-1.55, 0.86, -2.0, 0.74);
  trunkShape.closePath();

  const trunkGeo = new THREE.ExtrudeGeometry(trunkShape, {
    depth: 1.32,
    bevelEnabled: true,
    bevelSize: 0.025,
    bevelThickness: 0.025,
  });
  trunkGeo.translate(0, 0, -0.66);
  const trunkMesh = new THREE.Mesh(trunkGeo, mats.carBodyPaint);

  const aeroSpoiler = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.045, 1.46),
    mats.carBodyAccent
  );
  aeroSpoiler.position.set(-1.96, 0.82, 0);
  aeroSpoiler.rotation.z = -0.22;

  trunkGroup.add(trunkMesh, aeroSpoiler);
  registerComponentGroup('trunk', trunkGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // ============================================================================
  // 12. DUAL-SOURCE HYBRID ENERGY-FLOW VISUALIZATION & COMPONENT ACTIVATION INDICATORS
  // ============================================================================
  const powerFlowGroup = new THREE.Group();

  // Path A: Gasoline / Thermal Fuel Energy Line (Fuel Tank -> Engine -> Clutch/Gearbox -> Driveshaft -> Rear Wheels)
  const thermalCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.02, 0.36, 0.34),
    new THREE.Vector3(0.4, 0.38, 0.28),
    new THREE.Vector3(1.35, 0.56, 0),
    new THREE.Vector3(0.75, 0.42, 0),
    new THREE.Vector3(0.2, 0.42, 0),
    new THREE.Vector3(-1.35, 0.36, 0),
  ]);
  const thermalFlowConduit = new THREE.Mesh(
    new THREE.TubeGeometry(thermalCurve, 48, 0.018, 8, false),
    mats.thermalLineMat
  );

  // Path B: Electric Hybrid Energy Line (Hybrid Battery -> PCU -> Electric Motor -> Driveshaft -> Rear Wheels)
  const electricCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.45, 0.32, -0.22),
    new THREE.Vector3(1.08, 0.68, -0.46),
    new THREE.Vector3(-0.18, 0.48, 0),
    new THREE.Vector3(-1.35, 0.36, 0),
  ]);
  const electricFlowConduit = new THREE.Mesh(
    new THREE.TubeGeometry(electricCurve, 44, 0.019, 8, false),
    mats.electricLineMat
  );

  // 3D Component Activation Indicator Rings (Moteur thermique, Moteur électrique, Batterie HV)
  const thermalRingGeo = new THREE.RingGeometry(0.36, 0.41, 36);
  thermalRingGeo.rotateX(-Math.PI / 2);
  const thermalActivationRing = new THREE.Mesh(thermalRingGeo, mats.thermalFlowPulse);
  thermalActivationRing.position.set(1.25, 0.16, 0);

  const electricRingGeo = new THREE.RingGeometry(0.22, 0.265, 32);
  electricRingGeo.rotateX(-Math.PI / 2);
  const electricActivationRing = new THREE.Mesh(electricRingGeo, mats.electricFlowPulse);
  electricActivationRing.position.set(-0.18, 0.17, 0);

  const batteryRingGeo = new THREE.RingGeometry(0.54, 0.59, 36);
  batteryRingGeo.rotateX(-Math.PI / 2);
  const batteryActivationRing = new THREE.Mesh(batteryRingGeo, mats.electricFlowPulse);
  batteryActivationRing.position.set(-0.45, 0.15, 0);

  powerFlowGroup.add(
    thermalFlowConduit,
    electricFlowConduit,
    thermalActivationRing,
    electricActivationRing,
    batteryActivationRing
  );

  // Directional 3D Arrow Cones + Glowing Particle Cores along both energy paths
  const thermalPulseNodes: THREE.Group[] = [];
  const electricPulseNodes: THREE.Group[] = [];
  const pulseSphereGeo = new THREE.SphereGeometry(0.036, 12, 12);
  const arrowConeGeo = new THREE.ConeGeometry(0.046, 0.11, 12);
  // Rotate cone so its tip points along +Z for Object3D.lookAt()
  arrowConeGeo.rotateX(Math.PI / 2);

  for (let i = 0; i < 12; i++) {
    const tGroup = new THREE.Group();
    const tSphere = new THREE.Mesh(pulseSphereGeo, mats.thermalFlowPulse);
    const tArrow = new THREE.Mesh(arrowConeGeo, mats.thermalFlowPulse);
    tArrow.position.z = 0.02;
    tGroup.add(tSphere, tArrow);
    thermalPulseNodes.push(tGroup);
    powerFlowGroup.add(tGroup);

    const eGroup = new THREE.Group();
    const eSphere = new THREE.Mesh(pulseSphereGeo, mats.electricFlowPulse);
    const eArrow = new THREE.Mesh(arrowConeGeo, mats.electricFlowPulse);
    eArrow.position.z = 0.02;
    eGroup.add(eSphere, eArrow);
    electricPulseNodes.push(eGroup);
    powerFlowGroup.add(eGroup);
  }

  rootGroup.add(powerFlowGroup);

  return {
    rootGroup,
    componentGroups,
    basePositions,
    selectableMeshes,
    crankshaftGroup,
    pistonNodes,
    rodNodes,
    combustionGlows,
    intakeCamGroup,
    exhaustCamGroup,
    intakeValves,
    exhaustValves,
    timingPulleys,
    electricRotorNode,
    batteryChargeBars,
    flywheelNode,
    clutchDiscNode,
    pressurePlateNode,
    diaphragmSpringNode,
    releaseBearingNode,
    clutchPedalArm,
    inputShaftNode,
    layshaftNode,
    outputShaftNode,
    synchronizerSleeves,
    gearLeverNode,
    driveshaftNode,
    diffCrownNode,
    axleNodes,
    brakePedalArm,
    brakeDiscNodes,
    brakePadInnerNodes,
    brakePadOuterNodes,
    wheelCarrierGroups,
    frontSteeringPivots,
    wheelSpinGroups,
    springMeshes,
    damperLowerCylinders,
    wishboneArms,
    steeringWheelNode,
    steeringRackBar,
    powerFlowGroup,
    thermalFlowConduit,
    electricFlowConduit,
    thermalPulseNodes,
    electricPulseNodes,
    thermalActivationRing,
    electricActivationRing,
    batteryActivationRing,
  };
}

const _targetOffset = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

function evaluateThermalPathPoint(t: number, idx: number, out: THREE.Vector3): void {
  if (t < 0.35) {
    const seg = t / 0.35;
    out.set(
      THREE.MathUtils.lerp(-1.02, 1.35, seg),
      0.38 + Math.sin(seg * Math.PI) * 0.16,
      THREE.MathUtils.lerp(0.34, 0, seg)
    );
  } else if (t < 0.78) {
    const seg = (t - 0.35) / 0.43;
    out.set(THREE.MathUtils.lerp(1.35, -1.35, seg), 0.41, 0);
  } else {
    const seg = (t - 0.78) / 0.22;
    const side = idx % 2 === 0 ? 1 : -1;
    out.set(-1.35, 0.35, side * seg * 0.8);
  }
}

function evaluateElectricPathPoint(t: number, idx: number, out: THREE.Vector3): void {
  if (t < 0.3) {
    const seg = t / 0.3;
    out.set(
      THREE.MathUtils.lerp(-0.45, 1.08, seg),
      THREE.MathUtils.lerp(0.32, 0.68, seg),
      THREE.MathUtils.lerp(-0.22, -0.46, seg)
    );
  } else if (t < 0.58) {
    const seg = (t - 0.3) / 0.28;
    out.set(
      THREE.MathUtils.lerp(1.08, -0.18, seg),
      THREE.MathUtils.lerp(0.68, 0.48, seg),
      THREE.MathUtils.lerp(-0.46, 0, seg)
    );
  } else if (t < 0.82) {
    const seg = (t - 0.58) / 0.24;
    out.set(THREE.MathUtils.lerp(-0.18, -1.35, seg), 0.38, 0);
  } else {
    const seg = (t - 0.82) / 0.18;
    const side = idx % 2 === 0 ? 1 : -1;
    out.set(-1.35, 0.35, side * seg * 0.8);
  }
}

/**
 * Per-frame zero-allocation mechanical & hybrid energy-flow animation updater.
 */
export function updateVehicleMechanicalAnimation(
  rig: AnimatedVehicleRig,
  mats: AutoLabMaterialLibrary,
  state: SimulationControlsState,
  telemetry: MechanicalTelemetry,
  cylinders: CylinderKinematics[],
  crankAngleRad: number,
  inputAngleRad: number,
  outputAngleRad: number,
  wheelAngleRad: number,
  elapsedSec: number,
  dt: number
): void {
  const crankAxisY = 0.42;

  // 1. Crankshaft & Timing Sprockets rotation
  rig.crankshaftGroup.rotation.x = crankAngleRad;
  rig.intakeCamGroup.rotation.x = crankAngleRad * 0.5;
  rig.exhaustCamGroup.rotation.x = crankAngleRad * 0.5;
  rig.timingPulleys[0].rotation.x = crankAngleRad;
  rig.timingPulleys[1].rotation.x = crankAngleRad * 0.5;
  rig.timingPulleys[2].rotation.x = crankAngleRad * 0.5;

  // 2. Electric Traction Motor Rotor rotation & Hybrid Battery 6-cell charge state visualization
  if (telemetry.electricFlowActive || telemetry.regenerativeFlowActive) {
    rig.electricRotorNode.rotation.x = outputAngleRad * 1.4;
  }
  mats.hybridCyanAnodized.emissiveIntensity =
    telemetry.electricFlowActive || telemetry.regenerativeFlowActive ? 0.78 : 0.16;

  const activeCellsCount = Math.max(
    1,
    Math.min(6, Math.ceil((state.batteryChargePercent / 100) * 6))
  );
  rig.batteryChargeBars.forEach((cellMesh, cellIdx) => {
    const isChargedCell = cellIdx < activeCellsCount;
    cellMesh.scale.y = isChargedCell ? 1.0 : 0.45;
  });
  mats.hybridBatteryCell.emissiveIntensity = telemetry.regenerativeFlowActive
    ? 0.45 + Math.sin(elapsedSec * 7) * 0.25
    : telemetry.electricFlowActive
    ? 0.45
    : 0.18;

  // 3. Pistons, Connecting Rods, Combustion Spark & Valves
  for (let i = 0; i < 4; i++) {
    const cyl = cylinders[i];
    const pNode = rig.pistonNodes[i];
    const rNode = rig.rodNodes[i];

    pNode.position.y = crankAxisY + cyl.pistonY;
    rNode.position.y = crankAxisY + cyl.pistonY;
    rNode.rotation.x = cyl.rodAngleRad;

    const glowMat = rig.combustionGlows[i].material as THREE.MeshBasicMaterial;
    glowMat.opacity =
      state.engineRunning && telemetry.effectiveEngineRpm > 0
        ? cyl.combustionIntensity * 0.85
        : 0;

    rig.intakeValves[i].position.y = crankAxisY + 0.27 - cyl.intakeValveLift * 0.022;
    rig.exhaustValves[i].position.y = crankAxisY + 0.27 - cyl.exhaustValveLift * 0.022;
  }

  // 4. Clutch System
  rig.flywheelNode.rotation.x = crankAngleRad;
  rig.clutchDiscNode.rotation.x = inputAngleRad;
  rig.pressurePlateNode.rotation.x = crankAngleRad;
  rig.diaphragmSpringNode.rotation.x = crankAngleRad;

  const clutchNorm = state.clutchPedal / 100;
  rig.releaseBearingNode.position.x = 0.6 + clutchNorm * 0.045;
  rig.pressurePlateNode.position.x = 0.71 - clutchNorm * 0.032;
  rig.clutchDiscNode.position.x = 0.77 - clutchNorm * 0.016;
  rig.clutchPedalArm.rotation.z = -clutchNorm * 0.48;

  // 5. Manual Gearbox Shafts & Synchronizers
  rig.inputShaftNode.rotation.x = inputAngleRad;
  rig.layshaftNode.rotation.x = -inputAngleRad * 0.78;
  rig.outputShaftNode.rotation.x = outputAngleRad;

  const gearSpec = GEAR_SPECS[state.gear];
  rig.synchronizerSleeves.forEach((sleeve, idx) => {
    const baseX = sleeve.userData.baseX as number;
    let offset = 0;
    if (gearSpec.activePairIndex === idx * 2) offset = 0.028;
    else if (gearSpec.activePairIndex === idx * 2 + 1) offset = -0.028;
    sleeve.position.x = THREE.MathUtils.damp(sleeve.position.x, baseX + offset, 12, dt);
  });

  const leverTiltX =
    state.gear === '1' || state.gear === '3' || state.gear === '5'
      ? 0.24
      : state.gear === '2' || state.gear === '4' || state.gear === '6' || state.gear === 'R'
      ? -0.24
      : 0;
  rig.gearLeverNode.rotation.z = THREE.MathUtils.damp(
    rig.gearLeverNode.rotation.z,
    leverTiltX,
    12,
    dt
  );

  // 6. Drivetrain
  rig.driveshaftNode.rotation.x = outputAngleRad;
  rig.diffCrownNode.rotation.z = wheelAngleRad;
  rig.axleNodes.forEach((axle) => {
    axle.rotation.z = -wheelAngleRad;
  });

  // 7. Braking & Headlights / Brake Taillights
  const brakeNorm = state.brakePedal / 100;
  rig.brakePedalArm.rotation.z = -brakeNorm * 0.45;
  mats.hydraulicLine.emissiveIntensity = 0.25 + brakeNorm * 2.2;

  mats.headlightLens.emissiveIntensity = state.headlightsOn ? 2.2 : 0.15;
  mats.taillightLens.emissiveIntensity =
    (state.headlightsOn ? 1.2 : 0.25) + (brakeNorm > 0.05 ? 2.4 : 0);

  const thermalFactor = Math.min(1, Math.max(0, (telemetry.brakeDiscTempC - 60) / 300));
  mats.brakeDiscIron.emissive.setRGB(thermalFactor * 0.85, thermalFactor * 0.22, 0);
  mats.brakeDiscIron.emissiveIntensity = thermalFactor * 1.4;

  for (let i = 0; i < 4; i++) {
    rig.brakeDiscNodes[i].rotation.z = -wheelAngleRad;
    const innerPad = rig.brakePadInnerNodes[i];
    const outerPad = rig.brakePadOuterNodes[i];
    innerPad.position.z = THREE.MathUtils.lerp(
      innerPad.userData.baseZ,
      innerPad.userData.targetZ,
      brakeNorm
    );
    outerPad.position.z = THREE.MathUtils.lerp(
      outerPad.userData.baseZ,
      outerPad.userData.targetZ,
      brakeNorm
    );
  }

  // 8. Suspension & Ackermann Steering
  rig.steeringWheelNode.rotation.x = ((state.steeringAngleDeg * Math.PI) / 180) * 4.5;
  rig.steeringRackBar.position.z = (state.steeringAngleDeg / 35) * 0.085;
  rig.frontSteeringPivots[0].rotation.y = telemetry.ackermannLeftWheelRad;
  rig.frontSteeringPivots[1].rotation.y = telemetry.ackermannRightWheelRad;

  for (let i = 0; i < 4; i++) {
    const dispY = telemetry.suspensionDisplacementM[i];
    const carrier = rig.wheelCarrierGroups[i];
    carrier.position.y = (carrier.userData.baseY as number) + dispY;
    rig.wheelSpinGroups[i].rotation.z = -wheelAngleRad;

    const springScaleY = Math.max(0.65, Math.min(1.35, 1 - dispY * 4.2));
    rig.springMeshes[i].scale.y = springScaleY;
    rig.damperLowerCylinders[i].position.y =
      (rig.damperLowerCylinders[i].userData.baseY as number) + dispY * 0.85;

    const arm = rig.wishboneArms[i];
    const signZ = arm.userData.signZ as number;
    arm.rotation.x = signZ * dispY * 2.8;
  }

  // 9. Dual-Source Hybrid Energy-Flow Visualization & Component Activation Rings
  rig.powerFlowGroup.visible = state.powerFlowVisible && state.engineRunning;
  if (rig.powerFlowGroup.visible) {
    const showThermal = telemetry.thermalFlowActive;
    const showElectric = telemetry.electricFlowActive || telemetry.regenerativeFlowActive;
    const isRegen = telemetry.regenerativeFlowActive;

    rig.thermalFlowConduit.visible = showThermal;
    rig.electricFlowConduit.visible = showElectric;

    // Component Activation Indicator Rings
    rig.thermalActivationRing.visible = showThermal;
    rig.electricActivationRing.visible = showElectric;
    rig.batteryActivationRing.visible = showElectric;
    rig.electricActivationRing.material = isRegen ? mats.regenFlowPulse : mats.electricFlowPulse;
    rig.batteryActivationRing.material = isRegen ? mats.regenFlowPulse : mats.electricFlowPulse;

    const pulseScale = 1 + Math.sin(elapsedSec * 5.5) * 0.05;
    rig.thermalActivationRing.scale.set(pulseScale, 1, pulseScale);
    rig.electricActivationRing.scale.set(pulseScale, 1, pulseScale);
    rig.batteryActivationRing.scale.set(pulseScale, 1, pulseScale);

    // Update electric pulse & directional arrow color (Blue/Cyan for traction, Emerald Green for Regenerative Braking)
    const activeElecMat = isRegen ? mats.regenFlowPulse : mats.electricFlowPulse;
    rig.electricPulseNodes.forEach((nodeGroup) => {
      nodeGroup.children.forEach((child) => {
        (child as THREE.Mesh).material = activeElecMat;
      });
    });

    const speedFactor = 0.32 + Math.min(1.35, Math.abs(telemetry.wheelRpm) * 0.0028);

    // Animate Thermal Orange/Amber Directional Arrows: Fuel Tank -> Engine -> Gearbox -> Diff -> Wheels
    rig.thermalPulseNodes.forEach((nodeGroup, idx) => {
      nodeGroup.visible = showThermal;
      if (!showThermal) return;
      const t = (((idx / rig.thermalPulseNodes.length) + elapsedSec * speedFactor) % 1 + 1) % 1;
      const tNext = (t + 0.025) % 1;
      evaluateThermalPathPoint(t, idx, nodeGroup.position);
      evaluateThermalPathPoint(tNext, idx, _lookTarget);
      nodeGroup.lookAt(_lookTarget);
    });

    // Animate Electric Blue / Regen Green Directional Arrows: Battery <-> PCU <-> Electric Motor <-> Diff <-> Wheels
    rig.electricPulseNodes.forEach((nodeGroup, idx) => {
      nodeGroup.visible = showElectric;
      if (!showElectric) return;
      const dir = isRegen ? -1 : 1;
      const t =
        (((idx / rig.electricPulseNodes.length) + elapsedSec * speedFactor * dir) % 1 + 1) % 1;
      const tNext = (((t + 0.025 * dir) % 1) + 1) % 1;
      evaluateElectricPathPoint(t, idx, nodeGroup.position);
      evaluateElectricPathPoint(tNext, idx, _lookTarget);
      nodeGroup.lookAt(_lookTarget);
    });
  }

  // 10. Smooth Exploded View & Component Visibility / Isolation / X-Ray Damping
  const explodeNorm = state.explodedViewFactor / 100;
  const exteriorCategories = new Set([
    'front_hood',
    'bumpers',
    'doors',
    'windows',
    'lights',
    'side_mirrors',
    'trunk',
  ]);

  const wantTransparent = state.xrayMode;
  if (mats.carBodyPaint.transparent !== wantTransparent) {
    mats.carBodyPaint.transparent = wantTransparent;
    mats.carBodyPaint.opacity = wantTransparent ? 0.22 : 1.0;
    mats.carBodyPaint.depthWrite = !wantTransparent;
    mats.carBodyPaint.needsUpdate = true;

    mats.carBodyAccent.transparent = wantTransparent;
    mats.carBodyAccent.opacity = wantTransparent ? 0.25 : 1.0;
    mats.carBodyAccent.depthWrite = !wantTransparent;
    mats.carBodyAccent.needsUpdate = true;

    mats.chassisSteel.transparent = wantTransparent;
    mats.chassisSteel.opacity = wantTransparent ? 0.42 : 1.0;
    mats.chassisSteel.needsUpdate = true;
  }

  VEHICLE_COMPONENTS.forEach((info) => {
    const grp = rig.componentGroups.get(info.id);
    const basePos = rig.basePositions.get(info.id);
    if (!grp || !basePos) return;

    let shouldShow = true;
    if (state.isolatedComponentId) {
      shouldShow = state.isolatedComponentId === info.id;
    } else if (state.hideExteriorBody && exteriorCategories.has(info.id)) {
      shouldShow = false;
    }
    grp.visible = shouldShow;

    _targetOffset.set(
      basePos.x + info.explodeVector[0] * explodeNorm,
      basePos.y + info.explodeVector[1] * explodeNorm,
      basePos.z + info.explodeVector[2] * explodeNorm
    );
    grp.position.x = THREE.MathUtils.damp(grp.position.x, _targetOffset.x, 8, dt);
    grp.position.y = THREE.MathUtils.damp(grp.position.y, _targetOffset.y, 8, dt);
    grp.position.z = THREE.MathUtils.damp(grp.position.z, _targetOffset.z, 8, dt);
  });
}
