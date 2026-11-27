import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCrankSlider,
  computeFourCylinderBank,
  computeClutchCoupling,
  validateGearTransition,
  computeAckermannSteering,
  computeMechanicalTelemetry,
  SimulationControlsState,
} from './mechanics';

const baseState: SimulationControlsState = {
  engineRunning: true,
  targetRpm: 3000,
  clutchPedal: 0,
  brakePedal: 0,
  gear: '1',
  steeringAngleDeg: 0,
  suspensionBumpIntensity: 0,
  suspensionCompressionManual: 0,
  explodedViewFactor: 0,
  xrayMode: false,
  hideExteriorBody: false,
  isolatedComponentId: null,
  selectedComponentId: 'engine_block',
  activeSection: 'garage',
  powerFlowVisible: true,
  soundEnabled: false,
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

test('Ackermann steering turns inner front wheel sharper than outer front wheel', () => {
  const leftTurn = computeAckermannSteering(25);
  assert.ok(leftTurn.leftWheelRad > leftTurn.rightWheelRad);
  assert.ok(leftTurn.rightWheelRad > 0);
});
