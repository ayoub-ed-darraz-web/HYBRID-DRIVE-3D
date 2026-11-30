/**
 * Core Automotive Mechanical & Hybrid Powertrain Simulation Engine
 * Pure, deterministic calculations for Gasoline Engine (Moteur thermique),
 * Electric Motor (Moteur électrique), High-Voltage Battery (Batterie HV),
 * 4 Interactive Driving Modes (THERMIQUE, ÉLECTRIQUE, HYBRIDE, RÉGÉNÉRATION),
 * Clutch, Manual Gearbox, Drivetrain, Steering (Ackermann), and Suspension.
 */

export type GearPosition = 'N' | '1' | '2' | '3' | '4' | '5' | '6' | 'R';

export type HybridDriveMode = 'thermique' | 'electrique' | 'hybride' | 'regeneration';

export type LabSectionId =
  | 'home'
  | 'garage'
  | 'hybrid'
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
export const WHEEL_RADIUS_M = 0.33;

export interface SimulationControlsState {
  engineRunning: boolean;
  hybridMode: HybridDriveMode;
  accelerationPercent: number; // 0 to 100% accelerator pedal position (Accélération — التسارع)
  batteryChargePercent: number; // 15 to 95% conceptual HV battery state of charge (Batterie HV)
  targetRpm: number; // 800 to 7000 RPM control demand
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
  headlightsOn: boolean;
  autoRotate360: boolean;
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
  electricMotorRpm: number;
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
  brakePadClearanceMm: number;
  brakeDiscTempC: number;
  brakingDecelerationFactor: number;
  powerTransferActive: boolean;
  // Hybrid system telemetry
  thermalFlowActive: boolean;
  electricFlowActive: boolean;
  regenerativeFlowActive: boolean;
  thermalContributionPercent: number;
  electricContributionPercent: number;
  hybridOperatingStatusFr: string;
  hybridOperatingStatusAr: string;
  batteryStateStatusFr: string;
  batteryDeltaRatePerSec: number; // +%/sec when charging in regeneration, -%/sec when discharging
  ackermannLeftWheelRad: number;
  ackermannRightWheelRad: number;
  suspensionDisplacementM: [number, number, number, number];
}

/**
 * Converts acceleration pedal percentage (0..100%) to target RPM (800..7000 RPM).
 */
export function accelerationToRpm(accelerationPercent: number): number {
  const clamped = Math.max(0, Math.min(100, accelerationPercent));
  return Math.round(800 + (clamped / 100) * 6200);
}

/**
 * Converts target RPM (800..7000 RPM) to acceleration pedal percentage (0..100%).
 */
export function rpmToAcceleration(rpm: number): number {
  const clamped = Math.max(800, Math.min(7000, rpm));
  return Math.round(((clamped - 800) / 6200) * 100);
}

/**
 * Computes exact crank-slider kinematics for a single cylinder.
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
  const cycleOffsets = [0, 3 * Math.PI, Math.PI, 2 * Math.PI];
  const twoPi = Math.PI * 2;
  const fourPi = Math.PI * 4;

  return cycleOffsets.map((offset, idx) => {
    const cycleAngle = (((totalCrankAngleRad + offset) % fourPi) + fourPi) % fourPi;
    const crankPinAngleRad = cycleAngle % twoPi;
    const { pistonY, rodAngleRad } = computeCrankSlider(crankPinAngleRad, crankRadius, rodLength);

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

  if (engineRunning && targetGear !== 'N' && clutchPedalPercent < 65) {
    return {
      allowed: false,
      reasonFr:
        'Impossible de changer de rapport sans débrayer : enfoncez la pédale d’embrayage (≥ 65 %) pour désaccoupler le moteur de la boîte.',
    };
  }

  if (targetGear === 'R' && currentVehicleSpeedKmh > 5) {
    return {
      allowed: false,
      reasonFr:
        'Sécurité mécanique : impossible d’engager la Marche Arrière lorsque le véhicule avance (> 5 km/h). Freinez ou débrayez.',
    };
  }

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
    return { leftWheelRad: innerRad, rightWheelRad: outerRad };
  } else {
    return { leftWheelRad: -outerRad, rightWheelRad: -innerRad };
  }
}

/**
 * Computes complete instant mechanical and hybrid telemetry across the 4 driving modes:
 * - MODE A: THERMIQUE (Gasoline engine only, electric motor inactive)
 * - MODE B: ÉLECTRIQUE (Electric motor & HV battery only, gasoline engine inactive)
 * - MODE C: HYBRIDE (Both gasoline engine and electric motor active simultaneously)
 * - MODE D: RÉGÉNÉRATION (Regenerative braking: kinetic energy from wheels & electric generator recharges HV battery)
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

  const baseDemandRpm = Math.max(800, Math.min(7000, state.targetRpm));
  const accelNorm = Math.max(0, Math.min(1, (baseDemandRpm - 800) / 6200));
  const gearSpec = GEAR_SPECS[state.gear];

  let useThermal = false;
  let useElectric = false;
  let isRegenerating = false;
  let thermalShare = 0;
  let electricShare = 0;
  let hybridOperatingStatusFr = 'Système Hybride à l’Arrêt';
  let hybridOperatingStatusAr = 'النظام الهجين متوقف';
  let batteryStateStatusFr = 'Batterie HV en Veille';
  let batteryDeltaRatePerSec = 0;

  if (state.engineRunning) {
    if (state.hybridMode === 'regeneration' || (brakeClamped >= 15 && gearSpec.ratio !== 0)) {
      // MODE D — RÉGÉNÉRATION (or active braking recovery)
      isRegenerating = true;
      useThermal = false;
      useElectric = false;
      thermalShare = 0;
      electricShare = 0;
      hybridOperatingStatusFr = 'MODE RÉGÉNÉRATION — Freinage Régénératif (Roues → Générateur → Batterie HV)';
      hybridOperatingStatusAr = 'وضع استرجاع الطاقة — شحن البطارية عالية الجهد عبر الكبح';
      if (state.batteryChargePercent >= 95) {
        batteryStateStatusFr = 'Limite de Récupération Régénérative Atteinte (95 % max)';
        batteryDeltaRatePerSec = 0;
      } else {
        batteryStateStatusFr = 'Récupération Cinétique Active → Recharge Batterie HV';
        batteryDeltaRatePerSec = Number((0.18 + accelNorm * 0.25).toFixed(2));
      }
    } else if (state.hybridMode === 'thermique') {
      // MODE A — THERMIQUE (Gasoline combustion engine only; electric motor inactive)
      useThermal = true;
      useElectric = false;
      isRegenerating = false;
      thermalShare = 100;
      electricShare = 0;
      hybridOperatingStatusFr = 'MODE THERMIQUE — Propulsion Essence Seule (Moteur Électrique Inactif)';
      hybridOperatingStatusAr = 'الوضع الحراري — دفع بمحرك الاحتراق الداخلي فقط';
      batteryStateStatusFr = 'Batterie HV Maintenue (Moteur Électrique Inactif)';
      batteryDeltaRatePerSec = 0;
    } else if (state.hybridMode === 'electrique') {
      // MODE B — ÉLECTRIQUE (Electric motor & HV battery only; gasoline engine inactive)
      useThermal = false;
      useElectric = true;
      isRegenerating = false;
      thermalShare = 0;
      electricShare = 100;
      hybridOperatingStatusFr = 'MODE ÉLECTRIQUE — Propulsion 100 % Électrique (Moteur Thermique Coupé)';
      hybridOperatingStatusAr = 'الوضع الكهربائي — دفع كهربائي بالكامل من البطارية عالية الجهد';
      batteryStateStatusFr = 'Décharge Batterie HV → Alimentation Moteur Électrique';
      batteryDeltaRatePerSec =
        state.batteryChargePercent > 15 ? Number((-(0.12 + accelNorm * 0.28)).toFixed(2)) : 0;
    } else {
      // MODE C — HYBRIDE (Both Gasoline Engine AND Electric Motor active simultaneously!)
      useThermal = true;
      useElectric = true;
      isRegenerating = false;
      // Dynamic power split based on acceleration demand
      const dynamicElecShare = Math.round(42 - accelNorm * 12); // 42% at low speed, 30% at high speed
      electricShare = dynamicElecShare;
      thermalShare = 100 - dynamicElecShare;
      hybridOperatingStatusFr =
        'MODE HYBRIDE — Synergie Simultanée Moteur Thermique + Moteur Électrique';
      hybridOperatingStatusAr = 'الوضع الهجين — عمل متزامن للمحرك الحراري والمحرك الكهربائي';
      batteryStateStatusFr = 'Assistance Hybride Active (Batterie HV + Moteur Thermique)';
      batteryDeltaRatePerSec =
        state.batteryChargePercent > 18 ? Number((-(0.05 + accelNorm * 0.12)).toFixed(2)) : 0;
    }
  }

  let effectiveEngineRpm = 0;
  if (state.engineRunning && useThermal) {
    const loadDrag =
      gearSpec.ratio !== 0 ? clutch.couplingFactor * brakingDecelerationFactor * 0.45 : 0;
    effectiveEngineRpm = Math.round(Math.max(650, baseDemandRpm * (1 - loadDrag)));
  }

  let engineTorqueNm = 0;
  if (state.engineRunning && effectiveEngineRpm > 0) {
    const norm = (effectiveEngineRpm - 800) / 6200;
    engineTorqueNm = Math.round(
      185 + 145 * Math.sin(Math.min(1, Math.max(0, norm)) * Math.PI * 0.85)
    );
  }

  const brakeSlowdown = Math.max(0, 1 - brakingDecelerationFactor * 0.95);
  const thermalInputRpm = effectiveEngineRpm * clutch.couplingFactor;
  const electricBaseRpm =
    state.engineRunning && (useElectric || isRegenerating) ? baseDemandRpm : 0;

  // In ÉLECTRIQUE or RÉGÉNÉRATION mode, the driveline/wheels and electric motor rotate even with gasoline engine at 0 RPM
  const rawActiveInputRpm = useThermal
    ? thermalInputRpm
    : useElectric || isRegenerating
    ? electricBaseRpm * (gearSpec.ratio !== 0 ? 1 : 0.5)
    : 0;

  // In regeneration mode with brakePedal == 0, simulate coasting deceleration rotation so wheels & generator visibly spin
  const effectiveSlowdown =
    state.hybridMode === 'regeneration' && brakeClamped === 0
      ? 0.65
      : 0.25 + 0.75 * brakeSlowdown;

  let gearboxInputRpm = Math.round(rawActiveInputRpm * effectiveSlowdown);
  let gearboxOutputRpm = 0;
  let driveshaftRpm = 0;
  let wheelRpm = 0;
  let wheelTorqueNm = 0;

  const canTransmitToWheels =
    state.engineRunning &&
    gearSpec.ratio !== 0 &&
    ((useThermal && clutch.couplingFactor > 0.01) ||
      (!useThermal && (useElectric || isRegenerating)));

  if (canTransmitToWheels) {
    gearboxOutputRpm = Number((gearboxInputRpm / gearSpec.ratio).toFixed(1));
    driveshaftRpm = gearboxOutputRpm;
    wheelRpm = Number((driveshaftRpm / FINAL_DRIVE_RATIO).toFixed(1));
    const electricAssistTorque = useElectric ? 140 : isRegenerating ? -95 : 0;
    const combinedInputTorque =
      engineTorqueNm * clutch.couplingFactor + electricAssistTorque;
    const rawWheelTorque =
      combinedInputTorque * Math.abs(gearSpec.ratio) * FINAL_DRIVE_RATIO * 0.92;
    wheelTorqueNm = Math.round(rawWheelTorque * brakeSlowdown);
  }

  // Electric motor RPM: 0 in THERMIQUE mode; active in ÉLECTRIQUE, HYBRIDE, and RÉGÉNÉRATION modes
  const electricMotorRpm =
    state.engineRunning && (useElectric || isRegenerating)
      ? Math.round(Math.abs(driveshaftRpm) * 1.4 || electricBaseRpm * 0.6)
      : 0;

  const wheelCircumferenceM = 2 * Math.PI * WHEEL_RADIUS_M;
  const vehicleSpeedKmh = Number(
    ((Math.abs(wheelRpm) * wheelCircumferenceM * 60) / 1000).toFixed(1)
  );

  const regenerativeFlowActive =
    state.engineRunning &&
    (isRegenerating || (brakeClamped >= 10 && Math.abs(wheelRpm) > 1));

  const thermalFlowActive =
    state.engineRunning && useThermal && effectiveEngineRpm > 0 && !regenerativeFlowActive;

  const electricFlowActive =
    state.engineRunning && useElectric && electricMotorRpm > 0 && !regenerativeFlowActive;

  const powerTransferActive =
    canTransmitToWheels && Math.abs(wheelRpm) > 0.5;

  const engineTempC =
    state.engineRunning && useThermal
      ? Number((84 + (effectiveEngineRpm / 7000) * 18).toFixed(1))
      : state.engineRunning
      ? 46.0
      : 24.0;

  const oilPressureBar =
    state.engineRunning && useThermal
      ? Number((1.8 + (effectiveEngineRpm / 7000) * 3.4).toFixed(1))
      : 0.0;

  const brakeDiscTempC = Number(
    (35 + brakingDecelerationFactor * (45 + Math.abs(wheelRpm) * 0.45)).toFixed(0)
  );

  const { leftWheelRad, rightWheelRad } = computeAckermannSteering(state.steeringAngleDeg);

  const manualOffsetM = (state.suspensionCompressionManual / 1000) * 0.65;
  const bumpAmpM = (state.suspensionBumpIntensity / 100) * 0.045;
  const waveFreq = 3.5 + Math.min(8, vehicleSpeedKmh * 0.06);
  const fl = manualOffsetM + Math.sin(elapsedTimeSec * waveFreq) * bumpAmpM;
  const fr = manualOffsetM + Math.sin(elapsedTimeSec * waveFreq + 0.8) * bumpAmpM;
  const rl = manualOffsetM + Math.sin(elapsedTimeSec * waveFreq - 1.4) * bumpAmpM;
  const rr = manualOffsetM + Math.sin(elapsedTimeSec * waveFreq - 0.6) * bumpAmpM;

  return {
    effectiveEngineRpm,
    electricMotorRpm,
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
    thermalFlowActive,
    electricFlowActive,
    regenerativeFlowActive,
    thermalContributionPercent: thermalShare,
    electricContributionPercent: electricShare,
    hybridOperatingStatusFr,
    hybridOperatingStatusAr,
    batteryStateStatusFr,
    batteryDeltaRatePerSec,
    ackermannLeftWheelRad: leftWheelRad,
    ackermannRightWheelRad: rightWheelRad,
    suspensionDisplacementM: [fl, fr, rl, rr],
  };
}
