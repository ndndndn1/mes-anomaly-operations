const assert = require('node:assert/strict');
const triage = require('./model');
const model = triage.train(triage.TRAINING);
const cases = [
  ['measurement', 'Sensor calibration offset caused inconsistent gauge readings'],
  ['measurement', 'Thermocouple probe readings became noisy'],
  ['process', 'Recipe gas flow shift changed etch rate'],
  ['process', 'Wafer thickness drift followed a temperature setpoint change'],
  ['equipment', 'Robot gripper motor jam blocked transfer'],
  ['equipment', 'Vacuum pump bearing vibration alarm stopped the cycle']
];
let correct = 0;
for (const [expected, note] of cases) {
  const actual = triage.predict(model, note);
  correct += Number(actual.label === expected);
  console.log(`${expected.padEnd(11)} → ${String(actual.label).padEnd(11)} ${note}`);
}
assert.equal(correct, cases.length, `Holdout correct ${correct}/${cases.length}`);
assert.equal(triage.predict(model, 'unseenqwerty obscureunknown').abstain, true);
assert.equal(triage.predict(model, '').abstain, true);
console.log(`Synthetic holdout: ${correct}/${cases.length}; abstention tests: 2 passed`);
