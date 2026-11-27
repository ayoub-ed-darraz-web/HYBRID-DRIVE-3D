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
  wheelCarrierGroups: THREE.Group[]; // 4 wheel hubs (vertical suspension travel)
  frontSteeringPivots: THREE.Group[]; // FL, FR steering knuckles
  wheelSpinGroups: THREE.Group[]; // 4 rotating wheels
  springMeshes: THREE.Mesh[];
  damperLowerCylinders: THREE.Mesh[];
  wishboneArms: THREE.Group[];
  steeringWheelNode: THREE.Group;
  steeringRackBar: THREE.Mesh;

  // Power flow visualization nodes
  powerFlowGroup: THREE.Group;
  powerFlowNodes: THREE.Mesh[];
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
 * Builds the complete, multi-part procedural 3D Automobile and all 34 interactive
 * exterior + internal mechanical assemblies.
 * Vehicle orientation:
 * +X = Front of vehicle (Engine / Front Bumper / Headlights)
 * -X = Rear of vehicle (Differential / Trunk / Exhaust Tailpipes)
 * +Y = Up (Roof / Camshafts)
 * +Z = Left side (Driver side) | -Z = Right side (Passenger side)
 */
export function buildCompleteVehicleRig(mats: AutoLabMaterialLibrary): AnimatedVehicleRig {
  const rootGroup = new THREE.Group();
  const componentGroups = new Map<string, THREE.Group>();
  const basePositions = new Map<string, THREE.Vector3>();
  const selectableMeshes: THREE.Mesh[] = [];

  // Wheel coordinates [FL, FR, RL, RR]
  const wheelCoords: [number, number, number][] = [
    [1.35, 0.34, 0.78], // Front Left
    [1.35, 0.34, -0.78], // Front Right
    [-1.35, 0.34, 0.78], // Rear Left
    [-1.35, 0.34, -0.78], // Rear Right
  ];

  // ============================================================================
  // 1. CHASSIS MONOCOQUE (Multi-part frame rails, subframes, crossmembers, floorpan)
  // ============================================================================
  const chassisGroup = new THREE.Group();
  const railGeo = new THREE.BoxGeometry(3.5, 0.08, 0.09);
  const leftRail = new THREE.Mesh(railGeo, mats.chassisSteel);
  leftRail.position.set(0, 0.22, 0.52);
  const rightRail = new THREE.Mesh(railGeo, mats.chassisSteel);
  rightRail.position.set(0, 0.22, -0.52);
  chassisGroup.add(leftRail, rightRail);

  const crossGeo = new THREE.BoxGeometry(0.1, 0.07, 1.12);
  [-1.4, -0.7, 0.0, 0.7, 1.4].forEach((xPos) => {
    const cross = new THREE.Mesh(crossGeo, mats.chassisSteel);
    cross.position.set(xPos, 0.22, 0);
    chassisGroup.add(cross);
  });

  // Front & Rear subframes + A/B/C structural pillars
  const subframeGeo = new THREE.CylinderGeometry(0.42, 0.48, 0.06, 8);
  const frontSubframe = new THREE.Mesh(subframeGeo, mats.castAluminum);
  frontSubframe.position.set(1.32, 0.2, 0);
  const rearSubframe = new THREE.Mesh(subframeGeo, mats.castAluminum);
  rearSubframe.position.set(-1.35, 0.2, 0);
  chassisGroup.add(frontSubframe, rearSubframe);

  // Structural rocker sills
  const sillGeo = new THREE.BoxGeometry(2.1, 0.11, 0.1);
  const leftSill = new THREE.Mesh(sillGeo, mats.chassisSteel);
  leftSill.position.set(-0.05, 0.24, 0.84);
  const rightSill = new THREE.Mesh(sillGeo, mats.chassisSteel);
  rightSill.position.set(-0.05, 0.24, -0.84);
  chassisGroup.add(leftSill, rightSill);

  registerComponentGroup('chassis', chassisGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // ============================================================================
  // 2. ENGINE ASSEMBLY (4-Cylinder DOHC 16-Valve Engine at X = +1.05 .. +1.55)
  // ============================================================================
  const engineCenterX = 1.25;
  const crankAxisY = 0.42;
  const cylSpacing = 0.145;
  const cylXPositions = [
    engineCenterX + 1.5 * cylSpacing, // Cyl 1 (Front)
    engineCenterX + 0.5 * cylSpacing, // Cyl 2
    engineCenterX - 0.5 * cylSpacing, // Cyl 3
    engineCenterX - 1.5 * cylSpacing, // Cyl 4 (Rear)
  ];

  // 2A. Engine Block (Semi-transparent cut-away cylinder walls + crankcase + oil pan + cylinder head)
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

  // Cylinder walls (open front-facing cutaway windows so pistons are clearly visible in action!)
  cylXPositions.forEach((cx) => {
    const sleeveGeo = new THREE.CylinderGeometry(0.062, 0.062, 0.24, 24, 1, true, Math.PI * 0.25, Math.PI * 1.5);
    const sleeve = new THREE.Mesh(sleeveGeo, mats.castAluminum);
    sleeve.position.set(cx, crankAxisY + 0.17, 0);
    engineBlockGroup.add(sleeve);
  });

  // Cylinder head deck & cooling fins
  const headDeck = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.07, 0.32),
    mats.castAluminum
  );
  headDeck.position.set(engineCenterX, crankAxisY + 0.32, 0);
  engineBlockGroup.add(lowerCrankcase, oilPan, headDeck);
  registerComponentGroup('engine_block', engineBlockGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 2B. Crankshaft (5 main journals + 8 sculpted counterweights + 4 offset crankpins)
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
  // Flat-plane 4-cylinder crankpin angles: Cyl 1 (0), Cyl 2 (PI), Cyl 3 (PI), Cyl 4 (0)
  const pinAngles = [0, Math.PI, Math.PI, 0];

  // Counterweight web shape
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

    // Crankpin journal
    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.055, 16),
      mats.polishedChrome
    );
    pin.rotation.z = Math.PI / 2;
    pin.position.set(localX, pinY, pinZ);
    crankshaftGroup.add(pin);

    // Pair of counterweight webs flanking each crankpin
    [-0.036, 0.036].forEach((dx) => {
      const web = new THREE.Mesh(webGeo, mats.forgedSteelDark);
      web.position.set(localX + dx, 0, 0);
      web.rotation.x = -angle;
      crankshaftGroup.add(web);
    });
  });

  registerComponentGroup('crankshaft', crankOuterWrapper, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 2C. Pistons & Combustion Spark Glows
  const pistonsGroup = new THREE.Group();
  const pistonNodes: THREE.Group[] = [];
  const combustionGlows: THREE.Mesh[] = [];

  // Lathe profile for piston crown + ring grooves + skirt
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

    // Combustion flame indicator above piston crown
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0,
    });
    const glowMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.052, 0.035, 16), glowMat);
    glowMesh.position.set(0, 0.056, 0);
    pNode.add(glowMesh);
    combustionGlows.push(glowMesh);

    pistonNodes.push(pNode);
    pistonsGroup.add(pNode);
  });

  registerComponentGroup('pistons', pistonsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 2D. Connecting Rods (Bielles)
  const rodsGroup = new THREE.Group();
  const rodNodes: THREE.Group[] = [];
  const rodShaftGeo = new THREE.BoxGeometry(0.022, rodLength, 0.016);
  // Shift rod geometry so origin (0,0,0) is at the wrist-pin (piston) top end, extending downward -rodLength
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

  // 2E. Dual Overhead Camshafts (DOHC)
  const camshaftsWrapper = new THREE.Group();
  const intakeCamGroup = new THREE.Group();
  const exhaustCamGroup = new THREE.Group();
  const camY = crankAxisY + 0.42;
  intakeCamGroup.position.set(engineCenterX, camY, 0.085);
  exhaustCamGroup.position.set(engineCenterX, camY, -0.085);

  const camRodGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.7, 14);
  camRodGeo.rotateZ(Math.PI / 2);
  intakeCamGroup.add(new THREE.Mesh(camRodGeo, mats.machinedSteel));
  exhaustCamGroup.add(new THREE.Mesh(camRodGeo, mats.machinedSteel));

  // Cam lobe egg profile
  const lobeShape = new THREE.Shape();
  lobeShape.absarc(0, 0, 0.02, 0, Math.PI, false);
  lobeShape.quadraticCurveTo(0, -0.042, 0.02, 0);
  const lobeGeo = new THREE.ExtrudeGeometry(lobeShape, { depth: 0.014, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002 });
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

  // 2F. 16 Poppet Valves + Valve Return Springs (8 Intake + 8 Exhaust)
  const valvesWrapper = new THREE.Group();
  const intakeValves: THREE.Group[] = [];
  const exhaustValves: THREE.Group[] = [];

  const valveStemGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.075, 10);
  const valveHeadGeo = new THREE.ConeGeometry(0.018, 0.012, 14);
  valveHeadGeo.rotateX(Math.PI);
  const valveSpringGeo = createHelicalSpringGeometry(0.011, 0.0022, 0.045, 4);

  cylXPositions.forEach((cx) => {
    // Intake valve assembly
    const iValve = new THREE.Group();
    iValve.position.set(cx, crankAxisY + 0.34, 0.075);
    iValve.rotation.x = -0.18;
    const iStem = new THREE.Mesh(valveStemGeo, mats.polishedChrome);
    const iHead = new THREE.Mesh(valveHeadGeo, mats.polishedChrome);
    iHead.position.y = -0.038;
    const iSpring = new THREE.Mesh(valveSpringGeo, mats.springBlue);
    iSpring.position.y = 0.005;
    iValve.add(iStem, iHead, iSpring);
    intakeValves.push(iValve);
    valvesWrapper.add(iValve);

    // Exhaust valve assembly
    const eValve = new THREE.Group();
    eValve.position.set(cx, crankAxisY + 0.34, -0.075);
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

  // 2G. Timing Belt / Chain & Sprockets at Front of Engine (X = engineCenterX + 0.38)
  const timingGroup = new THREE.Group();
  const timingX = engineCenterX + 0.38;
  const timingPulleys: THREE.Mesh[] = [];

  const crankSprocketGeo = createGearGeometry(0.055, 0.018, 16, 0.022);
  crankSprocketGeo.rotateY(Math.PI / 2);
  const crankSprocket = new THREE.Mesh(crankSprocketGeo, mats.machinedSteel);
  crankSprocket.position.set(timingX, crankAxisY, 0);

  const camSprocketGeo = createGearGeometry(0.075, 0.02, 24, 0.022);
  camSprocketGeo.rotateY(Math.PI / 2);
  const intakeSprocket = new THREE.Mesh(camSprocketGeo, mats.machinedSteel);
  intakeSprocket.position.set(timingX, camY, 0.085);
  const exhaustSprocket = new THREE.Mesh(camSprocketGeo, mats.machinedSteel);
  exhaustSprocket.position.set(timingX, camY, -0.085);

  timingPulleys.push(crankSprocket, intakeSprocket, exhaustSprocket);
  timingGroup.add(crankSprocket, intakeSprocket, exhaustSprocket);

  // Belt loop path connecting crank sprocket and dual cam sprockets
  const beltCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(timingX, crankAxisY - 0.055, 0),
      new THREE.Vector3(timingX, crankAxisY + 0.18, 0.11),
      new THREE.Vector3(timingX, camY + 0.075, 0.085),
      new THREE.Vector3(timingX, camY + 0.075, -0.085),
      new THREE.Vector3(timingX, crankAxisY + 0.18, -0.11),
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
  // 3. CLUTCH SYSTEM — EMBRAYAGE (X = +0.86 down to +0.58)
  // ============================================================================
  // 3A. Flywheel (Volant moteur)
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

  // 3B. Clutch Disc (Disque d'embrayage avec ressorts amortisseurs)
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
  // 6 damper torsion springs around hub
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

  // 3C. Pressure Plate (Plateau de pression)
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

  // 3D. Diaphragm Spring (Ressort à diaphragme à 16 doigts radiaux)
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

  // 3E. Release Bearing (Butée d'embrayage)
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

  // 3F. Clutch Pedal (Pédale d'embrayage au poste de conduite)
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
  // 4. MANUAL TRANSMISSION — BOÎTE DE VITESSES (6 Speeds + Reverse, X = +0.52 .. -0.08)
  // ============================================================================
  const gearboxGroup = new THREE.Group();
  // Cut-away semi-transparent aluminum housing + gear selector tower
  const gbShellBottom = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.15, 0.62, 16, 1, false, Math.PI * 0.2, Math.PI * 1.6),
    mats.castAluminum
  );
  gbShellBottom.rotation.z = Math.PI / 2;
  gbShellBottom.position.set(0.22, crankAxisY - 0.05, 0);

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

  // 4B. Gear Shafts (Input Shaft, Countershaft / Layshaft, Output Shaft, 7 Helical Gear Pairs & Synchronizers)
  const gearShaftsWrapper = new THREE.Group();
  const inputShaftNode = new THREE.Group();
  const outputShaftNode = new THREE.Group();
  const layshaftNode = new THREE.Group();
  const synchronizerSleeves: THREE.Mesh[] = [];

  inputShaftNode.position.set(0.46, crankAxisY, 0);
  outputShaftNode.position.set(0.16, crankAxisY, 0);
  layshaftNode.position.set(0.22, crankAxisY - 0.11, 0);

  // Shaft bars
  const inBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 14), mats.polishedChrome);
  inBar.rotation.z = Math.PI / 2;
  inputShaftNode.add(inBar);

  const outBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.48, 14), mats.machinedSteel);
  outBar.rotation.z = Math.PI / 2;
  outputShaftNode.add(outBar);

  const layBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.56, 14), mats.forgedSteelDark);
  layBar.rotation.z = Math.PI / 2;
  layshaftNode.add(layBar);

  // Input constant-mesh gear pair
  const inDriveGearGeo = createGearGeometry(0.055, 0.018, 16, 0.022);
  inDriveGearGeo.rotateY(Math.PI / 2);
  const inDriveGear = new THREE.Mesh(inDriveGearGeo, mats.polishedChrome);
  inDriveGear.position.set(-0.04, 0, 0);
  inputShaftNode.add(inDriveGear);

  // 6 Forward speeds + 1 Reverse gear pairs along output shaft & layshaft
  const gearRadiiOutput = [0.072, 0.064, 0.056, 0.048, 0.042, 0.036, 0.068];
  const gearRadiiLay = [0.036, 0.044, 0.052, 0.06, 0.066, 0.072, 0.034];
  const gearXOffsets = [0.18, 0.11, 0.03, -0.04, -0.12, -0.19, -0.24];

  gearXOffsets.forEach((gx, idx) => {
    const outGearGeo = createGearGeometry(gearRadiiOutput[idx], 0.02, 14 + idx * 2, 0.02);
    outGearGeo.rotateY(Math.PI / 2);
    const outGear = new THREE.Mesh(
      outGearGeo,
      idx === 6 ? mats.caliperRed : mats.machinedSteel
    );
    outGear.position.set(gx, 0, 0);
    outputShaftNode.add(outGear);

    const layGearGeo = createGearGeometry(gearRadiiLay[idx], 0.018, 14 + (6 - idx) * 2, 0.02);
    layGearGeo.rotateY(Math.PI / 2);
    const layGear = new THREE.Mesh(layGearGeo, mats.forgedSteelDark);
    layGear.position.set(gx, 0, 0);
    layshaftNode.add(layGear);
  });

  // 3 Brass Synchronizer Sliding Sleeves on Output Shaft
  [0.145, -0.005, -0.155].forEach((sx) => {
    const syncMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.034, 0.028, 18),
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
  // 5. VEHICLE DRIVETRAIN (Driveshaft + Differential + Axles)
  // ============================================================================
  // 5A. Longitudinal Driveshaft (Arbre de transmission X = -0.1 .. -1.25)
  const driveshaftWrapper = new THREE.Group();
  const driveshaftNode = new THREE.Group();
  driveshaftNode.position.set(-0.68, 0.36, 0);
  const dsTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 1.18, 16),
    mats.machinedSteel
  );
  dsTube.rotation.z = Math.PI / 2;
  // Universal joints (Cardans) at both ends
  const uJointGeo = new THREE.TorusGeometry(0.036, 0.009, 10, 16);
  const uFront = new THREE.Mesh(uJointGeo, mats.copperBrass);
  uFront.position.set(0.56, 0, 0);
  const uRear = new THREE.Mesh(uJointGeo, mats.copperBrass);
  uRear.position.set(-0.56, 0, 0);
  uRear.rotation.x = Math.PI / 2;
  driveshaftNode.add(dsTube, uFront, uRear);
  driveshaftWrapper.add(driveshaftNode);
  registerComponentGroup('driveshaft', driveshaftWrapper, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 5B. Differential & Rear Half-Axles (Différentiel & Pont à X = -1.35)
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
  [-0.39, 0.39].forEach((zMid) => {
    const axle = new THREE.Group();
    axle.position.set(-1.35, 0.34, zMid);
    const axleRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.68, 12),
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
  // 6. BRAKING SYSTEM — FREINAGE (Pedal, Master Cylinder, Hydraulic Circuit, 4 Discs, Pads, Calipers)
  // ============================================================================
  // 6A. Brake Pedal, Master Cylinder & Hydraulic Circuit
  const brakeMasterGroup = new THREE.Group();
  const brakePedalArm = new THREE.Group();
  brakePedalArm.position.set(0.72, 0.68, 0.26);
  const bpArm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.22, 0.02), mats.forgedSteelDark);
  bpArm.position.set(0, -0.1, 0);
  const bpPad = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, 0.075), mats.caliperRed);
  bpPad.position.set(-0.02, -0.2, 0);
  brakePedalArm.add(bpArm, bpPad);

  // Vacuum Booster + Tandem Master Cylinder + Fluid Reservoir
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

  // Hydraulic fluid pipes branching to all 4 wheels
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

  // 6B, 6C, 6D. Brake Discs, Brake Pads, Brake Calipers across all 4 corners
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

  // Curved arc brake pad geometry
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

  // Monobloc 4-piston caliper shape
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

    // Ventilated Brake Disc
    const dNode = new THREE.Group();
    dNode.position.set(wx, wy, brakeZ);
    const rotorMesh = new THREE.Mesh(discRotorGeo, mats.brakeDiscIron);
    const hatMesh = new THREE.Mesh(discHatGeo, mats.forgedSteelDark);
    dNode.add(rotorMesh, hatMesh);
    brakeDiscNodes.push(dNode);
    brakeDiscsGroup.add(dNode);

    // Inner & Outer Brake Pads (clamp along Z axis toward brakeZ when brake pedal pressed)
    const innerPad = new THREE.Mesh(padGeo, mats. copperBrass);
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

    // Red 4-Piston Fixed Brake Caliper
    const calMesh = new THREE.Mesh(calGeo, mats.caliperRed);
    calMesh.position.set(wx, wy, brakeZ);
    brakeCalipersGroup.add(calMesh);
  });

  registerComponentGroup('brake_discs', brakeDiscsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);
  registerComponentGroup('brake_pads', brakePadsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);
  registerComponentGroup('brake_calipers', brakeCalipersGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // ============================================================================
  // 7. SUSPENSION & STEERING (Springs, Shock Absorbers, Control Arms, Steering Wheel/Column/Rack/Tie Rods)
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

    // Helical Coil Spring
    const spMesh = new THREE.Mesh(coilGeo, mats.springBlue);
    spMesh.position.set(wx, strutY, strutZ);
    springMeshes.push(spMesh);
    springsGroup.add(spMesh);

    // Telescopic Shock Absorber (Chrome top rod + dark body lower cylinder)
    const upperRod = new THREE.Mesh(pistonRodGeo, mats.polishedChrome);
    upperRod.position.set(wx, strutY + 0.06, strutZ);
    const lowerCyl = new THREE.Mesh(damperTubeGeo, mats.forgedSteelDark);
    lowerCyl.position.set(wx, strutY - 0.06, strutZ);
    lowerCyl.userData.baseY = strutY - 0.06;
    damperLowerCylinders.push(lowerCyl);
    shocksGroup.add(upperRod, lowerCyl);

    // Double-Wishbone Lower & Upper Control Arms
    const armPivot = new THREE.Group();
    const innerZ = signZ * 0.42;
    armPivot.position.set(wx, wy - 0.05, innerZ);
    const armBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.022, 0.34),
      mats.castAluminum
    );
    armBar.position.set(0, 0, signZ * 0.16);
    armPivot.add(armBar);
    armPivot.userData.signZ = signZ;
    wishboneArms.push(armPivot);
    armsGroup.add(armPivot);
  });

  registerComponentGroup('springs', springsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);
  registerComponentGroup('shock_absorbers', shocksGroup, componentGroups, basePositions, selectableMeshes, rootGroup);
  registerComponentGroup('suspension_arms', armsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 7D. Steering System (Volant, Colonne, Crémaillère & Biellettes)
  const steeringGroup = new THREE.Group();
  const steeringWheelNode = new THREE.Group();
  steeringWheelNode.position.set(0.45, 0.96, 0.38);
  steeringWheelNode.rotation.z = -0.42;

  const swRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.018, 12, 28),
    mats.carBodyTrim
  );
  swRim.rotation.y = Math.PI / 2;
  const swHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.03, 16),
    mats.castAluminum
  );
  swHub.rotation.z = Math.PI / 2;
  // 3 Steering wheel spokes + top center blue marker
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
    const spoke = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, 0.14, 0.022),
      mats.machinedSteel
    );
    spoke.position.set(0, Math.cos(a) * 0.075, Math.sin(a) * 0.075);
    spoke.rotation.x = -a;
    steeringWheelNode.add(spoke);
  }
  const topMarker = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.021, 10, 12, 0.25),
    mats.springBlue
  );
  topMarker.rotation.y = Math.PI / 2;
  topMarker.rotation.z = Math.PI * 0.46;
  steeringWheelNode.add(swRim, swHub, topMarker);

  // Steering Column shaft down to Rack
  const columnCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.45, 0.96, 0.38),
    new THREE.Vector3(0.88, 0.62, 0.35),
    new THREE.Vector3(1.18, 0.34, 0.18),
  ]);
  const columnMesh = new THREE.Mesh(
    new THREE.TubeGeometry(columnCurve, 18, 0.014, 8, false),
    mats.machinedSteel
  );

  // Rack & Tie Rods (Crémaillère & Biellettes)
  const steeringRackBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 1.38, 14),
    mats.polishedChrome
  );
  steeringRackBar.rotation.x = Math.PI / 2;
  steeringRackBar.position.set(1.18, 0.34, 0);

  const rackHousing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.78, 14),
    mats.castAluminum
  );
  rackHousing.rotation.x = Math.PI / 2;
  rackHousing.position.set(1.18, 0.34, 0);

  steeringGroup.add(steeringWheelNode, columnMesh, steeringRackBar, rackHousing);
  registerComponentGroup('steering_system', steeringGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // ============================================================================
  // 8. WHEELS & TIRES (4 Multi-spoke 18" Alloy Wheels + Radial Treaded Tires)
  // ============================================================================
  const wheelsGroup = new THREE.Group();
  const wheelCarrierGroups: THREE.Group[] = [];
  const frontSteeringPivots: THREE.Group[] = [];
  const wheelSpinGroups: THREE.Group[] = [];

  const tireGeo = new THREE.TorusGeometry(0.245, 0.095, 18, 36);
  const rimBarrelGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.18, 24, 1, true);
  rimBarrelGeo.rotateX(Math.PI / 2);
  const centerCapGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.19, 16);
  centerCapGeo.rotateX(Math.PI / 2);

  wheelCoords.forEach(([wx, wy, wz], idx) => {
    const carrier = new THREE.Group();
    carrier.position.set(wx, wy, wz);
    carrier.userData.baseY = wy;

    const steerPivot = new THREE.Group();
    const spinNode = new THREE.Group();

    const tireMesh = new THREE.Mesh(tireGeo, mats.tireRubber);
    const rimBarrel = new THREE.Mesh(rimBarrelGeo, mats.machinedSteel);
    const centerCap = new THREE.Mesh(centerCapGeo, mats.caliperRed);
    spinNode.add(tireMesh, rimBarrel, centerCap);

    // 10 twin-spokes
    for (let s = 0; s < 10; s++) {
      const a = (s / 10) * Math.PI * 2;
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(0.022, 0.17, 0.022),
        mats.polishedChrome
      );
      spoke.position.set(
        Math.cos(a) * 0.11,
        Math.sin(a) * 0.11,
        wz > 0 ? 0.06 : -0.06
      );
      spoke.rotation.z = a + Math.PI / 2;
      spinNode.add(spoke);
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
  // 9. AUXILIARY SYSTEMS (Cooling Radiator, 12V Battery, Fuel Tank, 4-into-1 Exhaust System)
  // ============================================================================
  // 9A. Cooling Radiator & Shroud Fan (X = +1.82)
  const radiatorGroup = new THREE.Group();
  const radCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.075, 0.44, 0.78),
    mats.radiatorCore
  );
  radCore.position.set(1.82, 0.5, 0);
  const radTopTank = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.045, 0.82),
    mats.carBodyTrim
  );
  radTopTank.position.set(1.82, 0.73, 0);
  const fanRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.17, 0.015, 10, 24),
    mats.carBodyTrim
  );
  fanRing.rotation.y = Math.PI / 2;
  fanRing.position.set(1.76, 0.5, 0);
  radiatorGroup.add(radCore, radTopTank, fanRing);
  registerComponentGroup('cooling_radiator', radiatorGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 9B. 12V AGM Battery
  const batteryGroup = new THREE.Group();
  const batBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.19, 0.17), mats.batteryCase);
  batBox.position.set(1.42, 0.62, 0.52);
  const batTop = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.025, 0.18), mats.caliperRed);
  batTop.position.set(1.42, 0.72, 0.52);
  const posTerm = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 12), mats.copperBrass);
  posTerm.position.set(1.35, 0.74, 0.57);
  const negTerm = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 12), mats.polishedChrome);
  negTerm.position.set(1.49, 0.74, 0.57);
  batteryGroup.add(batBox, batTop, posTerm, negTerm);
  registerComponentGroup('battery', batteryGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 9C. Saddle Fuel Tank & Fuel Line
  const fuelTankGroup = new THREE.Group();
  const tankLeft = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.42), mats.fuelTankPolymer);
  tankLeft.position.set(-0.92, 0.3, 0.34);
  const tankRight = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.42), mats.fuelTankPolymer);
  tankRight.position.set(-0.92, 0.3, -0.34);
  const pumpUnit = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 16), mats.springBlue);
  pumpUnit.position.set(-0.92, 0.42, 0.34);
  fuelTankGroup.add(tankLeft, tankRight, pumpUnit);
  registerComponentGroup('fuel_tank', fuelTankGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 9D. 4-into-1 Exhaust System, Catalytic Converter & Twin Rear Muffler
  const exhaustGroup = new THREE.Group();
  cylXPositions.forEach((cx) => {
    const headerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cx, crankAxisY + 0.26, -0.15),
      new THREE.Vector3(cx, crankAxisY + 0.12, -0.34),
      new THREE.Vector3(0.82, 0.22, -0.26),
    ]);
    const headerTube = new THREE.Mesh(
      new THREE.TubeGeometry(headerCurve, 18, 0.018, 8, false),
      mats.exhaustInox
    );
    exhaustGroup.add(headerTube);
  });

  const mainExhaustCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.82, 0.22, -0.26),
    new THREE.Vector3(0.15, 0.19, -0.22),
    new THREE.Vector3(-0.95, 0.19, -0.22),
    new THREE.Vector3(-1.82, 0.24, -0.32),
  ]);
  const mainPipe = new THREE.Mesh(
    new THREE.TubeGeometry(mainExhaustCurve, 32, 0.028, 10, false),
    mats.exhaustInox
  );
  const catalyticConverter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.058, 0.058, 0.36, 16),
    mats.copperBrass
  );
  catalyticConverter.rotation.z = Math.PI / 2;
  catalyticConverter.position.set(0.28, 0.19, -0.22);

  const rearMuffler = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.085, 0.42, 16),
    mats.machinedSteel
  );
  rearMuffler.rotation.x = Math.PI / 2;
  rearMuffler.position.set(-1.74, 0.26, 0);

  [-0.45, 0.45].forEach((tz) => {
    const tip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.16, 16),
      mats.polishedChrome
    );
    tip.rotation.z = Math.PI / 2;
    tip.position.set(-1.98, 0.26, tz);
    exhaustGroup.add(tip);
  });

  exhaustGroup.add(mainPipe, catalyticConverter, rearMuffler);
  registerComponentGroup('exhaust_system', exhaustGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // ============================================================================
  // 10. EXTERIOR CAR BODY PANELS (Independently Selectable & Hideable / X-Ray Capable)
  // ============================================================================
  // 10A. Front Hood (Capot Avant: X = +0.8 .. +1.95)
  const hoodGroup = new THREE.Group();
  const hoodShape = new THREE.Shape();
  hoodShape.moveTo(0.75, 0.94);
  hoodShape.quadraticCurveTo(1.38, 0.91, 1.92, 0.72);
  hoodShape.lineTo(1.9, 0.68);
  hoodShape.quadraticCurveTo(1.35, 0.87, 0.75, 0.9);
  hoodShape.closePath();
  const hoodGeo = new THREE.ExtrudeGeometry(hoodShape, {
    depth: 1.44,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
  });
  hoodGeo.translate(0, 0, -0.72);
  const hoodMesh = new THREE.Mesh(hoodGeo, mats.carBodyPaint);
  hoodGroup.add(hoodMesh);
  registerComponentGroup('front_hood', hoodGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 10B. Front & Rear Bumpers + Fenders (Pare-chocs Avant & Arrière)
  const bumpersGroup = new THREE.Group();
  const frontBumper = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.36, 1.66),
    mats.carBodyPaint
  );
  frontBumper.position.set(1.98, 0.44, 0);
  const frontGrille = new THREE.Mesh(
    new THREE.BoxGeometry(0.31, 0.2, 1.05),
    mats.carBodyTrim
  );
  frontGrille.position.set(2.0, 0.42, 0);

  const rearBumper = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.38, 1.66),
    mats.carBodyPaint
  );
  rearBumper.position.set(-1.98, 0.48, 0);
  const rearDiffuser = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.14, 1.24),
    mats.carBodyTrim
  );
  rearDiffuser.position.set(-2.0, 0.32, 0);

  // Front and rear wheel arch fenders
  [1.35, -1.35].forEach((fx) => {
    [-0.82, 0.82].forEach((fz) => {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(0.39, 0.055, 10, 20, Math.PI),
        mats.carBodyPaint
      );
      arch.position.set(fx, 0.38, fz);
      bumpersGroup.add(arch);
    });
  });

  bumpersGroup.add(frontBumper, frontGrille, rearBumper, rearDiffuser);
  registerComponentGroup('bumpers', bumpersGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 10C. Side Doors (Portières Latérales)
  const doorsGroup = new THREE.Group();
  const doorShape = new THREE.Shape();
  doorShape.moveTo(-0.85, 0.28);
  doorShape.lineTo(0.75, 0.28);
  doorShape.lineTo(0.75, 0.92);
  doorShape.lineTo(-0.85, 0.88);
  doorShape.closePath();
  const doorGeo = new THREE.ExtrudeGeometry(doorShape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelSize: 0.015,
    bevelThickness: 0.015,
  });

  const leftDoor = new THREE.Mesh(doorGeo, mats.carBodyPaint);
  leftDoor.position.set(0, 0, 0.78);
  const rightDoor = new THREE.Mesh(doorGeo, mats.carBodyPaint);
  rightDoor.position.set(0, 0, -0.85);

  const handleGeo = new THREE.BoxGeometry(0.16, 0.03, 0.04);
  const leftHandle = new THREE.Mesh(handleGeo, mats.polishedChrome);
  leftHandle.position.set(-0.25, 0.78, 0.87);
  const rightHandle = new THREE.Mesh(handleGeo, mats.polishedChrome);
  rightHandle.position.set(-0.25, 0.78, -0.87);

  doorsGroup.add(leftDoor, rightDoor, leftHandle, rightHandle);
  registerComponentGroup('doors', doorsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 10D. Windows, Windshield & Roof Canopy (Vitrages & Pare-brise)
  const windowsGroup = new THREE.Group();
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-1.35, 0.88);
  cabinShape.quadraticCurveTo(-0.75, 1.38, -0.1, 1.38);
  cabinShape.lineTo(0.25, 1.36);
  cabinShape.quadraticCurveTo(0.65, 1.15, 0.8, 0.92);
  cabinShape.lineTo(-1.35, 0.88);
  const cabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
    depth: 1.32,
    bevelEnabled: true,
    bevelSize: 0.03,
    bevelThickness: 0.03,
  });
  cabinGeo.translate(0, 0, -0.66);
  const glassCanopy = new THREE.Mesh(cabinGeo, mats.automotiveGlass);
  glassCanopy.renderOrder = 5;
  windowsGroup.add(glassCanopy);
  registerComponentGroup('windows', windowsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 10E. Headlights & Taillights (Phares Avant & Feux Arrière)
  const lightsGroup = new THREE.Group();
  [-0.58, 0.58].forEach((lz) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.34), mats.headlightLens);
    hl.position.set(1.94, 0.64, lz);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.38), mats.taillightLens);
    tl.position.set(-1.96, 0.72, lz);
    lightsGroup.add(hl, tl);
  });
  registerComponentGroup('lights', lightsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 10F. Side Mirrors (Rétroviseurs Extérieurs)
  const mirrorsGroup = new THREE.Group();
  [-0.92, 0.92].forEach((mz) => {
    const mirrorHousing = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.1, 0.18),
      mats.carBodyPaint
    );
    mirrorHousing.position.set(0.62, 0.96, mz);
    mirrorsGroup.add(mirrorHousing);
  });
  registerComponentGroup('side_mirrors', mirrorsGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // 10G. Rear Trunk (Coffre Arrière)
  const trunkGroup = new THREE.Group();
  const trunkShape = new THREE.Shape();
  trunkShape.moveTo(-1.95, 0.76);
  trunkShape.quadraticCurveTo(-1.55, 0.88, -1.15, 0.92);
  trunkShape.lineTo(-1.15, 0.88);
  trunkShape.quadraticCurveTo(-1.55, 0.84, -1.95, 0.72);
  trunkShape.closePath();
  const trunkGeo = new THREE.ExtrudeGeometry(trunkShape, {
    depth: 1.4,
    bevelEnabled: true,
    bevelSize: 0.02,
    bevelThickness: 0.02,
  });
  trunkGeo.translate(0, 0, -0.7);
  const trunkMesh = new THREE.Mesh(trunkGeo, mats.carBodyPaint);
  trunkGroup.add(trunkMesh);
  registerComponentGroup('trunk', trunkGroup, componentGroups, basePositions, selectableMeshes, rootGroup);

  // ============================================================================
  // 11. DRIVETRAIN ENERGY FLOW PULSES (Engine → Flywheel → Clutch → Gearbox → Driveshaft → Diff → Wheels)
  // ============================================================================
  const powerFlowGroup = new THREE.Group();
  const powerFlowNodes: THREE.Mesh[] = [];
  const pulseGeo = new THREE.SphereGeometry(0.032, 12, 12);

  for (let i = 0; i < 18; i++) {
    const pulse = new THREE.Mesh(pulseGeo, mats.powerFlowPulse);
    powerFlowNodes.push(pulse);
    powerFlowGroup.add(pulse);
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
    powerFlowNodes,
  };
}

// Pre-allocated scratch Vector3 to avoid GC in render loop
const _targetOffset = new THREE.Vector3();

/**
 * Per-frame zero-allocation mechanical animation updater.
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

  // 2. Pistons, Connecting Rods, Combustion Spark & Valves
  for (let i = 0; i < 4; i++) {
    const cyl = cylinders[i];
    const pNode = rig.pistonNodes[i];
    const rNode = rig.rodNodes[i];

    pNode.position.y = crankAxisY + cyl.pistonY;
    rNode.position.y = crankAxisY + cyl.pistonY;
    rNode.rotation.x = cyl.rodAngleRad;

    const glowMat = rig.combustionGlows[i].material as THREE.MeshBasicMaterial;
    glowMat.opacity = state.engineRunning ? cyl.combustionIntensity * 0.85 : 0;

    // Valve lift downward along stem axis
    rig.intakeValves[i].position.y = crankAxisY + 0.34 - cyl.intakeValveLift * 0.024;
    rig.exhaustValves[i].position.y = crankAxisY + 0.34 - cyl.exhaustValveLift * 0.024;
  }

  // 3. Clutch System (Flywheel, Clutch Disc, Pressure Plate, Diaphragm, Release Bearing, Pedal)
  rig.flywheelNode.rotation.x = crankAngleRad;
  rig.clutchDiscNode.rotation.x = inputAngleRad;
  rig.pressurePlateNode.rotation.x = crankAngleRad;
  rig.diaphragmSpringNode.rotation.x = crankAngleRad;

  // Axial separation when clutch pedal is depressed
  const clutchNorm = state.clutchPedal / 100;
  rig.releaseBearingNode.position.x = 0.6 + clutchNorm * 0.045;
  rig.pressurePlateNode.position.x = 0.71 - clutchNorm * 0.032;
  rig.clutchDiscNode.position.x = 0.77 - clutchNorm * 0.016;
  rig.clutchPedalArm.rotation.z = -clutchNorm * 0.48;

  // 4. Manual Gearbox Shafts & Synchronizers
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

  // Gear lever tilt visual feedback
  const leverTiltX =
    state.gear === '1' || state.gear === '3' || state.gear === '5'
      ? 0.24
      : state.gear === '2' || state.gear === '4' || state.gear === '6' || state.gear === 'R'
      ? -0.24
      : 0;
  rig.gearLeverNode.rotation.z = THREE.MathUtils.damp(rig.gearLeverNode.rotation.z, leverTiltX, 12, dt);

  // 5. Drivetrain (Driveshaft, Differential Crown & Axles)
  rig.driveshaftNode.rotation.x = outputAngleRad;
  rig.diffCrownNode.rotation.z = wheelAngleRad;
  rig.axleNodes.forEach((axle) => {
    axle.rotation.z = -wheelAngleRad;
  });

  // 6. Braking System (Brake Pedal, Hydraulic Pressure Glow, Brake Pads Clamping, Disc Rotation & Thermal Glow)
  const brakeNorm = state.brakePedal / 100;
  rig.brakePedalArm.rotation.z = -brakeNorm * 0.45;
  mats.hydraulicLine.emissiveIntensity = 0.25 + brakeNorm * 2.2;

  // Thermal glow on brake discs under heavy braking while moving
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

  // 7. Suspension & Ackermann Steering
  rig.steeringWheelNode.rotation.x = (state.steeringAngleDeg * Math.PI) / 180 * 4.5;
  rig.steeringRackBar.position.z = (state.steeringAngleDeg / 35) * 0.085;
  rig.frontSteeringPivots[0].rotation.y = telemetry.ackermannLeftWheelRad;
  rig.frontSteeringPivots[1].rotation.y = telemetry.ackermannRightWheelRad;

  for (let i = 0; i < 4; i++) {
    const dispY = telemetry.suspensionDisplacementM[i];
    const carrier = rig.wheelCarrierGroups[i];
    carrier.position.y = (carrier.userData.baseY as number) + dispY;
    rig.wheelSpinGroups[i].rotation.z = -wheelAngleRad;

    // Compress/stretch helical spring & telescopic shock absorber
    const springScaleY = Math.max(0.65, Math.min(1.35, 1 - dispY * 4.2));
    rig.springMeshes[i].scale.y = springScaleY;
    rig.damperLowerCylinders[i].position.y =
      (rig.damperLowerCylinders[i].userData.baseY as number) + dispY * 0.85;

    const arm = rig.wishboneArms[i];
    const signZ = arm.userData.signZ as number;
    arm.rotation.x = signZ * dispY * 2.8;
  }

  // 8. Animated Drivetrain Power-Flow Visualization
  rig.powerFlowGroup.visible = state.powerFlowVisible && telemetry.powerTransferActive;
  if (rig.powerFlowGroup.visible) {
    const flowSpeed = Math.sign(GEAR_SPECS[state.gear].ratio || 1) * (1.2 + Math.abs(telemetry.wheelRpm) * 0.015);
    rig.powerFlowNodes.forEach((node, idx) => {
      const t = (((idx / rig.powerFlowNodes.length) + elapsedSec * flowSpeed * 0.25) % 1 + 1) % 1;
      // Path from Engine (+1.45) -> Clutch (+0.75) -> Gearbox (+0.2) -> Driveshaft (-0.6) -> Diff (-1.35) -> Rear Wheels (-1.35, ±0.75)
      if (t < 0.72) {
        const seg = t / 0.72;
        const x = THREE.MathUtils.lerp(1.45, -1.35, seg);
        node.position.set(x, 0.38, 0);
      } else {
        const seg = (t - 0.72) / 0.28;
        const side = idx % 2 === 0 ? 1 : -1;
        node.position.set(-1.35, 0.35, side * seg * 0.78);
      }
    });
  }

  // 9. Smooth Exploded View & Component Visibility / Isolation / X-Ray Damping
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

  // Apply X-ray opacity to exterior paint
  const wantTransparent = state.xrayMode;
  if (mats.carBodyPaint.transparent !== wantTransparent) {
    mats.carBodyPaint.transparent = wantTransparent;
    mats.carBodyPaint.opacity = wantTransparent ? 0.22 : 1.0;
    mats.carBodyPaint.depthWrite = !wantTransparent;
    mats.carBodyPaint.needsUpdate = true;

    mats.chassisSteel.transparent = wantTransparent;
    mats.chassisSteel.opacity = wantTransparent ? 0.42 : 1.0;
    mats.chassisSteel.needsUpdate = true;
  }

  VEHICLE_COMPONENTS.forEach((info) => {
    const grp = rig.componentGroups.get(info.id);
    const basePos = rig.basePositions.get(info.id);
    if (!grp || !basePos) return;

    // Visibility rules:
    // 1. If isolatedComponentId is set, only show that component
    // 2. Otherwise if hideExteriorBody is true (or in dedicated internal labs), hide exterior shell panels
    let shouldShow = true;
    if (state.isolatedComponentId) {
      shouldShow = state.isolatedComponentId === info.id;
    } else if (state.hideExteriorBody && exteriorCategories.has(info.id)) {
      shouldShow = false;
    }
    grp.visible = shouldShow;

    // Smooth exponential damping for Exploded View offset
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
