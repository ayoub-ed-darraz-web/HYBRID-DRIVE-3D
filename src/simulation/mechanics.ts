/**
 * Core Automotive Mechanical Simulation & Kinematics Engine
 * Pure, deterministic calculations for Engine, Clutch, Manual Gearbox,
 * Braking, Drivetrain, Steering (Ackermann), and Suspension.
 */

export type GearPosition = 'N' | '1' | '2' | '3' | '4' | '5' | '6' | 'R';

export type LabSectionId =
  | 'home'
  | 'garage'
  | 'engine'
  | 'transmission'
  | 'braking'
  | 'suspension'
  | 'exploded'
  | 'learning';

export interface GearSpec {
  gear: GearPosition;
  labelFr: string;
  ratio: number; // Input revolutions per 1 output shaft revolution
  synchronizerOffset: number; // Axial visual displacement in 3D gearbox
  activePairIndex: number; // Which gear pair is engaged (-1 for Neutral)
}

export const GEAR_SPECS: Record<GearPosition, GearSpec> = {
  N: { gear: 'N', labelFr: 'Point Mort (Neutre)', ratio: 0, synchronizerOffset: 0, activePairIndex: -1 },
  '1': { gear: '1', labelFr: '1ère Vitesse', ratio: 3.77, synchronizerOffset: -0.22, activePairIndex: 0 },
  '2': { gear: '2', labelFr: '2ème Vitesse', ratio: 2.09, synchronizerOffset: 0.22, activePairIndex: 1 },
  '3': { gear: '3', labelFr: '3ème Vitesse', ratio: 1.32, synchronizerOffset: -0.22, activePairIndex: 2 },
  '4': { gear: '4', labelFr: '4ème Vitesse', ratio: 0.97, synchronizerOffset: 0.22, activePairIndex: 3 },
  '5': { gear: '5', labelFr: '5ème Vitesse', ratio: 0.76, synchronizerOffset: -0.22, activePairIndex: 4 },
  '6': { gear: '6', labelFr: '6ème Vitesse', ratio: 0.62, synchronizerOffset: 0.22, activePairIndex: 5 },
  R: { gear: 'R', labelFr: 'Marche Arrière', ratio: -3.54, synchronizerOffset: 0.25, activePairIndex: 6 },
};

export const FINAL_DRIVE_RATIO = 3.94;
export const WHEEL_RADIUS_M = 0.33; // 225/45 R17 tire radius in meters

export interface SimulationControlsState {
  engineRunning: boolean;
  targetRpm: number; // 800 - 7000 RPM when running
  clutchPedal: number; // 0 (released/engaged) to 100 (fully pressed/disengaged)
  brakePedal: number; // 0 (released) to 100 (max braking)
  gear: GearPosition;
  steeringAngleDeg: number; // -35 to +35 degrees road wheel angle
  suspensionBumpIntensity: number; // 0 to 100% road excitation
  suspensionCompressionManual: number; // -100 to +100 mm manual test compression
  explodedViewFactor: number; // 0 (assembled) to 100 (fully exploded)
  xrayMode: boolean;
  hideExteriorBody: boolean;
  isolatedComponentId: string | null;
  selectedComponentId: string;
  activeSection: LabSectionId;
  powerFlowVisible: boolean;
  soundEnabled: boolean;
}

export interface CylinderKinematics {
  cylinderIndex: number; // 0..3 (Cylinders 1, 2, 3, 4)
  crankPinAngleRad: number;
  pistonY: number; // Vertical height relative to crank axis
  rodAngleRad: number; // Connecting rod tilt angle
  intakeValveLift: number; // 0..1 normalized lift
  exhaustValveLift: number; // 0..1 normalized lift
  strokePhaseFr: 'Admission' | 'Compression' | 'Combustion' | 'Échappement';
  combustionIntensity: number; // 0..1 for spark/flame visual indicator
}

export interface MechanicalTelemetry {
  effectiveEngineRpm: number;
  engineTempC: number;
  oilPressureBar: number;
  clutchCouplingFactor: number; // 0 = disconnected, 1 = fully locked
  clutchStateFr: 'Embrayé (Couplé)' | 'Point de Patinage' | 'Débrayé (Séparé)';
  clutchSeparationMm: number; // 0 to 12 mm physical plate separation
  releaseBearingTravelMm: number; // 0 to 24 mm release bearing travel
  gearboxInputRpm: number;
  gearboxOutputRpm: number;
  driveshaftRpm: number;
  wheelRpm: number;
  vehicleSpeedKmh: number;
  engineTorqueNm: number;
  wheelTorqueNm: number;
  brakeHydraulicPressureBar: number;
  brakePadClearanceMm: number; // 2.5 mm at 0% brake -> 0.0 mm at contact
  brakeDiscTempC: number;
  brakingDecelerationFactor: number; // 0..1 reduction in rotation speed
  powerTransferActive: boolean;
  ackermannLeftWheelRad: number;
  ackermannRightWheelRad: number;
  suspensionDisplacementM: [number, number, number, number]; // FL, FR, RL, RR vertical offsets
}

/**
 * Computes exact crank-slider kinematics for a single cylinder.
 * y(theta) = r * cos(theta) + sqrt(l^2 - r^2 * sin^2(theta))
 * phi(theta) = -arcsin((r / l) * sin(theta))
 */
export function computeCrankSlider(
  crankAngleRad: number,
  crankRadius: number = 0.045,
  rodLength: number = 0.145
): { pistonY: number; rodAngleRad: number } {
  const sinTheta = Math.sin(crankAngleRad);
  const cosTheta = Math.cos(crankAngleRad);
  const rSin = crankRadius * sinTheta;
  const underSqrt = Math.max(0.0001, rodLength * rodLength - rSin * rSin);
  const pistonY = crankRadius * cosTheta + Math.sqrt(underSqrt);
  const rodAngleRad = -Math.asin(Math.max(-0.99, Math.min(0.99, rSin / rodLength))) + 0;
  return { pistonY, rodAngleRad };
}

/**
 * Computes all 4 inline cylinders in firing order 1-3-4-2 over a 720-degree (4*PI) 4-stroke cycle.
 */
export function computeFourCylinderBank(
  totalCrankAngleRad: number,
  crankRadius: number = 0.045,
  rodLength: number = 0.145
): CylinderKinematics[] {
  // Firing order 1-3-4-2:
  // Cylinder 1 (index 0): phase offset 0
  // Cylinder 2 (index 1): phase offset 3 * PI (540 deg)
  // Cylinder 3 (index 2): phase offset 1 * PI (180 deg)
  // Cylinder 4 (index 3): phase offset 2 * PI (360 deg)
  const cycleOffsets = [0, 3 * Math.PI, Math.PI, 2 * Math.PI];
  const twoPi = Math.PI * 2;
  const fourPi = Math.PI * 4;

  return cycleOffsets.map((offset, idx) => {
    const cycleAngle = (((totalCrankAngleRad + offset) % fourPi) + fourPi) % fourPi;
    const crankPinAngleRad = cycleAngle % twoPi;
    const { pistonY, rodAngleRad } = computeCrankSlider(crankPinAngleRad, crankRadius, rodLength);

    // 4-stroke cycle phases over [0, 4*PI):
    // [0, PI): Admission (Intake valve open, piston moves TDC -> BDC)
    // [PI, 2*PI): Compression (Both valves closed, piston moves BDC -> TDC)
    // [2*PI, 3*PI): Combustion / Détente (Both valves closed, power stroke TDC -> BDC)
    // [3*PI, 4*PI): Échappement (Exhaust valve open, piston moves BDC -> TDC)
    let strokePhaseFr: CylinderKinematics['strokePhaseFr'] = 'Admission';
    let intakeValveLift = 0;
    let exhaustValveLift = 0;
    let combustionIntensity = 0;

    if (cycleAngle < Math.PI) {
      strokePhaseFr = 'Admission';
      intakeValveLift = Math.sin(cycleAngle);
    } else if (cycleAngle < 2 * Math.PI) {
      strokePhaseFr = 'Compression';
    } else if (cycleAngle < 3 * Math.PI) {
      strokePhaseFr = 'Combustion';
      const powerProgress = (cycleAngle - 2 * Math.PI) / Math.PI;
      combustionIntensity = Math.max(0, 1 - powerProgress * 2.2);
    } else {
      strokePhaseFr = 'Échappement';
      exhaustValveLift = Math.sin(cycleAngle - 3 * Math.PI);
    }

    return {
      cylinderIndex: idx,
      crankPinAngleRad,
      pistonY,
      rodAngleRad,
      intakeValveLift,
      exhaustValveLift,
      strokePhaseFr,
      combustionIntensity,
    };
  });
}

/**
 * Computes clutch coupling factor from clutch pedal percentage (0% = engaged, 100% = disengaged).
 */
export function computeClutchCoupling(clutchPedalPercent: number): {
  couplingFactor: number;
  stateFr: MechanicalTelemetry['clutchStateFr'];
  separationMm: number;
  releaseBearingTravelMm: number;
} {
  const clamped = Math.max(0, Math.min(100, clutchPedalPercent));
  const releaseBearingTravelMm = (clamped / 100) * 24;
  const separationMm = (clamped / 100) * 12;

  // Bite zone between 20% and 75% pedal depression
  let couplingFactor = 1;
  let stateFr: MechanicalTelemetry['clutchStateFr'] = 'Embrayé (Couplé)';

  if (clamped >= 75) {
    couplingFactor = 0;
    stateFr = 'Débrayé (Séparé)';
  } else if (clamped > 20) {
    couplingFactor = 1 - (clamped - 20) / 55;
    stateFr = 'Point de Patinage';
  }

  return {
    couplingFactor: Number(couplingFactor.toFixed(3)),
    stateFr,
    separationMm: Number(separationMm.toFixed(2)),
    releaseBearingTravelMm: Number(releaseBearingTravelMm.toFixed(2)),
  };
}

/**
 * Validates whether a manual transmission gear change is physically permissible.
 * Prevents gear transitions when engine is running and clutch is not depressed (>= 65%),
 * and prevents shifting into Reverse while forward vehicle speed exceeds 5 km/h.
 */
export function validateGearTransition(
  currentGear: GearPosition,
  targetGear: GearPosition,
  engineRunning: boolean,
  clutchPedalPercent: number,
  currentVehicleSpeedKmh: number
): { allowed: boolean; reasonFr?: string } {
  if (currentGear === targetGear) {
    return { allowed: true };
  }

  // When engine is running, shifting into any gear (other than Neutral) requires pressing the clutch pedal
  if (engineRunning && targetGear !== 'N' && clutchPedalPercent < 65) {
    return {
      allowed: false,
      reasonFr:
        'Impossible de changer de rapport sans débrayer : enfoncez la pédale d’embrayage (≥ 65 %) pour désaccoupler le moteur de la boîte.',
    };
  }

  // Prevent engaging Reverse while moving forward > 5 km/h
  if (targetGear === 'R' && currentVehicleSpeedKmh > 5) {
    return {
      allowed: false,
      reasonFr:
        'Sécurité mécanique : impossible d’engager la Marche Arrière lorsque le véhicule avance (> 5 km/h). Freinez ou débrayez.',
    };
  }

  // Prevent jumping directly from 6th gear to 1st gear at high speed (> 70 km/h) to prevent mechanical over-rev
  if (targetGear === '1' && currentVehicleSpeedKmh > 70) {
    return {
      allowed: false,
      reasonFr:
        'Protection surrégime : rétrogradage en 1ère verrouillé à haute vitesse (> 70 km/h). Ralentissez avec le frein.',
    };
  }

  return { allowed: true };
}

/**
 * Computes Ackermann steering angles for front-left and front-right wheels.
 * Inner wheel steers slightly sharper than outer wheel to trace concentric turning circles.
 */
export function computeAckermannSteering(
  steeringAngleDeg: number,
  wheelbaseM: number = 2.7,
  trackWidthM: number = 1.56
): { leftWheelRad: number; rightWheelRad: number } {
  const clampedDeg = Math.max(-35, Math.min(35, steeringAngleDeg));
  if (Math.abs(clampedDeg) < 0.05) {
    return { leftWheelRad: 0, rightWheelRad: 0 };
  }

  const deltaRad = (clampedDeg * Math.PI) / 180;
  const turnRadius = wheelbaseM / Math.tan(Math.abs(deltaRad));
  const innerRad = Math.atan(wheelbaseM / Math.max(0.5, turnRadius - trackWidthM / 2));
  const outerRad = Math.atan(wheelbaseM / (turnRadius + trackWidthM / 2));

  if (clampedDeg > 0) {
    // Turning left (+ angle)
    return { leftWheelRad: innerRad, rightWheelRad: outerRad };
  } else {
    // Turning right (- angle)
    return { leftWheelRad: -outerRad, rightWheelRad: -innerRad };
  }
}

/**
 * Computes complete instant mechanical telemetry across Engine, Clutch, Gearbox,
 * Drivetrain, Brakes, Steering, and Suspension.
 */
export function computeMechanicalTelemetry(
  state: SimulationControlsState,
  elapsedTimeSec: number = 0
): MechanicalTelemetry {
  const clutch = computeClutchCoupling(state.clutchPedal);
  const brakeClamped = Math.max(0, Math.min(100, state.brakePedal));
  const brakeHydraulicPressureBar = Number(((brakeClamped / 100) * 120).toFixed(1));
  const brakePadClearanceMm = Number((2.5 * (1 - brakeClamped / 100)).toFixed(2));
  const brakingDecelerationFactor = brakeClamped / 100;

  // Effective engine RPM: 0 if engine OFF, otherwise targetRpm reduced slightly if braking against an engaged clutch
  let effectiveEngineRpm = 0;
  if (state.engineRunning) {
    const baseRpm = Math.max(800, Math.min(7000, state.targetRpm));
    const gearRatio = GEAR_SPECS[state.gear].ratio;
    const loadDrag =
      gearRatio !== 0 ? clutch.couplingFactor * brakingDecelerationFactor * 0.45 : 0;
    effectiveEngineRpm = Math.round(Math.max(650, baseRpm * (1 - loadDrag)));
  }

  // Engine torque curve approximation (peak 320 Nm around 3800 RPM)
  let engineTorqueNm = 0;
  if (state.engineRunning && effectiveEngineRpm > 0) {
    const norm = (effectiveEngineRpm - 800) / 6200;
    engineTorqueNm = Math.round(185 + 145 * Math.sin(Math.min(1, Math.max(0, norm)) * Math.PI * 0.85));
  }

  // Gearbox input shaft RPM = Engine RPM * clutch coupling (reduced by braking resistance when coupled)
  const rawInputRpm = effectiveEngineRpm * clutch.couplingFactor;
  const gearSpec = GEAR_SPECS[state.gear];

  let gearboxInputRpm = Math.round(rawInputRpm);
  let gearboxOutputRpm = 0;
  let driveshaftRpm = 0;
  let wheelRpm = 0;
  let wheelTorqueNm = 0;

  if (gearSpec.ratio !== 0 && clutch.couplingFactor > 0.01 && state.engineRunning) {
    // Braking slows down the drivetrain output proportionally
    const brakeSlowdown = Math.max(0, 1 - brakingDecelerationFactor * 0.95);
    gearboxInputRpm = Math.round(rawInputRpm * (0.25 + 0.75 * brakeSlowdown));
    gearboxOutputRpm = Number((gearboxInputRpm / gearSpec.ratio).toFixed(1));
    driveshaftRpm = gearboxOutputRpm;
    wheelRpm = Number((driveshaftRpm / FINAL_DRIVE_RATIO).toFixed(1));
    const rawWheelTorque =
      engineTorqueNm *
      clutch.couplingFactor *
      Math.abs(gearSpec.ratio) *
      FINAL_DRIVE_RATIO *
      0.92; // 92% mechanical efficiency
    wheelTorqueNm = Math.round(rawWheelTorque * brakeSlowdown);
  }

  // Vehicle speed in km/h from wheel RPM and radius: v = (|wheelRpm| * 2 * PI * R / 60) * 3.6
  const wheelCircumferenceM = 2 * Math.PI * WHEEL_RADIUS_M;
  const vehicleSpeedKmh = Number(
    ((Math.abs(wheelRpm) * wheelCircumferenceM * 60) / 1000).toFixed(1)
  );

  // Engine temperature & oil pressure
  const engineTempC = state.engineRunning
    ? Number((84 + (effectiveEngineRpm / 7000) * 18).toFixed(1))
    : 24.0;
  const oilPressureBar = state.engineRunning
    ? Number((1.8 + (effectiveEngineRpm / 7000) * 3.4).toFixed(1))
    : 0.0;

  // Brake disc temperature rises when braking while wheels are turning
  const brakeDiscTempC = Number(
    (35 + brakingDecelerationFactor * (45 + Math.abs(wheelRpm) * 0.45)).toFixed(0)
  );

  const powerTransferActive =
    state.engineRunning &&
    clutch.couplingFactor > 0.05 &&
    gearSpec.ratio !== 0 &&
    Math.abs(wheelRpm) > 0.5;

  const { leftWheelRad, rightWheelRad } = computeAckermannSteering(state.steeringAngleDeg);

  // Suspension displacement (meters) for 4 corners [FL, FR, RL, RR]
  const manualOffsetM = (state.suspensionCompressionManual / 1000) * 0.65;
  const bumpAmpM = (state.suspensionBumpIntensity / 100) * 0.045;
  const waveFreq = 3.5 + Math.min(8, vehicleSpeedKmh * 0.06);
  const fl = manualOffsetM + Math.sin(elapsedTimeSec * waveFreq) * bumpAmpM;
  const fr = manualOffsetM + Math.sin(elapsedTimeSec * waveFreq + 0.8) * bumpAmpM;
  const rl = manualOffsetM + Math.sin(elapsedTimeSec * waveFreq - 1.4) * bumpAmpM;
  const rr = manualOffsetM + Math.sin(elapsedTimeSec * waveFreq - 0.6) * bumpAmpM;

  return {
    effectiveEngineRpm,
    engineTempC,
    oilPressureBar,
    clutchCouplingFactor: clutch.couplingFactor,
    clutchStateFr: clutch.stateFr,
    clutchSeparationMm: clutch.separationMm,
    releaseBearingTravelMm: clutch.releaseBearingTravelMm,
    gearboxInputRpm,
    gearboxOutputRpm,
    driveshaftRpm,
    wheelRpm,
    vehicleSpeedKmh,
    engineTorqueNm,
    wheelTorqueNm,
    brakeHydraulicPressureBar,
    brakePadClearanceMm,
    brakeDiscTempC,
    brakingDecelerationFactor,
    powerTransferActive,
    ackermannLeftWheelRad: leftWheelRad,
    ackermannRightWheelRad: rightWheelRad,
    suspensionDisplacementM: [fl, fr, rl, rr],
  };
}
