import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCrankSlider,
  computeFourCylinderBank,
  computeClutchCoupling,
  validateGearTransition,
  computeAckermannSteering,
  computeMechanicalTelemetry,
  accelerationToRpm,
  rpmToAcceleration,
  SimulationControlsState,
} from './mechanics';

const baseState: SimulationControlsState = {
  engineRunning: true,
  hybridMode: 'hybride',
  accelerationPercent: 35,
  batteryChargePercent: 78,
  targetRpm: 3000,
  clutchPedal: 0,
  brakePedal: 0,
  gear: '1',
  steeringAngleDeg: 0,
  suspensionBumpIntensity: 0,
  suspensionCompressionManual: 0,
  explodedViewFactor: 0,
  xrayMode: true,
  hideExteriorBody: false,
  isolatedComponentId: null,
  selectedComponentId: 'engine_block',
  activeSection: 'garage',
  powerFlowVisible: true,
  soundEnabled: false,
  headlightsOn: true,
  autoRotate360: false,
};

test('crank-slider kinematics produces maximum height at TDC (0 rad) and minimum at BDC (PI rad)', () => {
  const r = 0.045;
  const l = 0.145;
  const tdc = computeCrankSlider(0, r, l);
  const bdc = computeCrankSlider(Math.PI, r, l);
  assert.ok(Math.abs(tdc.pistonY - (r + l)) < 1e-6);
  assert.ok(Math.abs(bdc.pistonY - (l - r)) < 1e-6);
  assert.equal(tdc.rodAngleRad, 0);
});

test('four-cylinder bank synchronizes 4 distinct stroke phases across cylinders 1-4', () => {
  const bank = computeFourCylinderBank(0.5);
  assert.equal(bank.length, 4);
  const phases = new Set(bank.map((c) => c.strokePhaseFr));
  assert.equal(phases.size, 4, 'All 4 strokes should be active simultaneously across the 4 cylinders');
});

test('clutch coupling interrupts power transmission when pedal is pressed >= 75%', () => {
  const engaged = computeClutchCoupling(0);
  assert.equal(engaged.couplingFactor, 1);
  assert.equal(engaged.stateFr, 'Embrayé (Couplé)');

  const slipping = computeClutchCoupling(50);
  assert.ok(slipping.couplingFactor > 0 && slipping.couplingFactor < 1);
  assert.equal(slipping.stateFr, 'Point de Patinage');

  const disengaged = computeClutchCoupling(85);
  assert.equal(disengaged.couplingFactor, 0);
  assert.equal(disengaged.stateFr, 'Débrayé (Séparé)');
  assert.ok(disengaged.separationMm > 9);
});

test('gear shift interlock prevents shifting without pressing clutch when engine is running', () => {
  const blocked = validateGearTransition('1', '2', true, 10, 25);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.reasonFr);

  const allowedWithClutch = validateGearTransition('1', '2', true, 80, 25);
  assert.equal(allowedWithClutch.allowed, true);

  const reverseWhileMovingBlocked = validateGearTransition('2', 'R', true, 90, 20);
  assert.equal(reverseWhileMovingBlocked.allowed, false);
});

test('gear ratios and braking accurately modify output shaft and wheel speed', () => {
  const firstGear = computeMechanicalTelemetry({ ...baseState, gear: '1', brakePedal: 0 });
  const fourthGear = computeMechanicalTelemetry({ ...baseState, gear: '4', brakePedal: 0 });

  assert.ok(fourthGear.wheelRpm > firstGear.wheelRpm, '4th gear must yield higher wheel RPM than 1st gear at same engine RPM');
  assert.ok(firstGear.wheelTorqueNm > fourthGear.wheelTorqueNm, '1st gear must yield higher wheel torque multiplication than 4th gear');

  const braked = computeMechanicalTelemetry({ ...baseState, gear: '2', brakePedal: 100 });
  assert.equal(braked.brakeHydraulicPressureBar, 120);
  assert.equal(braked.brakePadClearanceMm, 0);
  assert.ok(braked.wheelRpm < firstGear.wheelRpm, 'Full braking must slow wheel rotation');
});

test('four driving modes (THERMIQUE, ÉLECTRIQUE, HYBRIDE, RÉGÉNÉRATION) activate correct motors and energy flows', () => {
  // MODE A: THERMIQUE
  const thermique = computeMechanicalTelemetry({
    ...baseState,
    hybridMode: 'thermique',
    targetRpm: 2500,
  });
  assert.ok(thermique.effectiveEngineRpm > 0, 'Gasoline engine is active in THERMIQUE mode');
  assert.equal(thermique.electricMotorRpm, 0, 'Electric motor is inactive in THERMIQUE mode');
  assert.equal(thermique.thermalFlowActive, true);
  assert.equal(thermique.electricFlowActive, false);
  assert.equal(thermique.thermalContributionPercent, 100);
  assert.equal(thermique.electricContributionPercent, 0);

  // MODE B: ÉLECTRIQUE
  const electrique = computeMechanicalTelemetry({
    ...baseState,
    hybridMode: 'electrique',
    targetRpm: 2200,
  });
  assert.equal(electrique.effectiveEngineRpm, 0, 'Gasoline engine is inactive in ÉLECTRIQUE mode');
  assert.ok(electrique.electricMotorRpm > 0, 'Electric motor is active in ÉLECTRIQUE mode');
  assert.equal(electrique.thermalFlowActive, false);
  assert.equal(electrique.electricFlowActive, true);
  assert.equal(electrique.thermalContributionPercent, 0);
  assert.equal(electrique.electricContributionPercent, 100);
  assert.ok(electrique.batteryDeltaRatePerSec < 0, 'Battery discharges during pure electric drive');

  // MODE C: HYBRIDE
  const hybride = computeMechanicalTelemetry({
    ...baseState,
    hybridMode: 'hybride',
    targetRpm: 3000,
  });
  assert.ok(hybride.effectiveEngineRpm > 0, 'Gasoline engine is active in HYBRIDE mode');
  assert.ok(hybride.electricMotorRpm > 0, 'Electric motor is active in HYBRIDE mode');
  assert.equal(hybride.thermalFlowActive, true, 'Thermal power flow is active in HYBRIDE mode');
  assert.equal(hybride.electricFlowActive, true, 'Electrical energy flow is active in HYBRIDE mode');
  assert.ok(
    hybride.thermalContributionPercent > 0 && hybride.electricContributionPercent > 0,
    'Both power sources contribute simultaneously in HYBRIDE mode'
  );
  assert.equal(
    hybride.thermalContributionPercent + hybride.electricContributionPercent,
    100
  );

  // MODE D: RÉGÉNÉRATION
  const regeneration = computeMechanicalTelemetry({
    ...baseState,
    hybridMode: 'regeneration',
    targetRpm: 2600,
    batteryChargePercent: 72,
  });
  assert.equal(regeneration.regenerativeFlowActive, true, 'Regenerative flow is active in RÉGÉNÉRATION mode');
  assert.equal(regeneration.thermalFlowActive, false);
  assert.equal(regeneration.electricFlowActive, false);
  assert.ok(regeneration.electricMotorRpm > 0, 'Electric motor operates as generator in RÉGÉNÉRATION mode');
  assert.ok(regeneration.batteryDeltaRatePerSec > 0, 'Battery recharges during regenerative braking');

  // Bounded regeneration at >= 95%
  const cappedRegen = computeMechanicalTelemetry({
    ...baseState,
    hybridMode: 'regeneration',
    batteryChargePercent: 95,
  });
  assert.equal(cappedRegen.batteryDeltaRatePerSec, 0, 'Regenerative charging is capped at 95% and not unlimited');
});

test('acceleration and RPM conversion helpers are consistent', () => {
  assert.equal(accelerationToRpm(0), 800);
  assert.equal(accelerationToRpm(100), 7000);
  assert.equal(rpmToAcceleration(800), 0);
  assert.equal(rpmToAcceleration(7000), 100);
});

test('Ackermann steering turns inner front wheel sharper than outer front wheel', () => {
  const leftTurn = computeAckermannSteering(25);
  assert.ok(leftTurn.leftWheelRad > leftTurn.rightWheelRad);
  assert.ok(leftTurn.rightWheelRad > 0);
});
