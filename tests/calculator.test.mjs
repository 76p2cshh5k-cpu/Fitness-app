import test from 'node:test';
import assert from 'node:assert/strict';
import {newCalculator, editMeasurement, calculateMaintenance, dailyEstimate} from '../web/calculator.js';

const example = () => ({...newCalculator(), age:'30', sex:'male', cm:'175', kg:'70', activity:'moderate'});

test('activity-adjusted Mifflin–St Jeor estimates use the selected sex and activity', () => {
  assert.equal(calculateMaintenance(example()), 2556);
  assert.equal(calculateMaintenance({...example(), sex:'female'}), 2298);
  assert.equal(calculateMaintenance({...example(), activity:'sedentary'}), 1979);
});

test('each scenario adjusts daily energy and distributes calories to whole grams', () => {
  for (const [goal, offset] of Object.entries({maintain:0,'mild-loss':-250,loss:-500,'mild-gain':250,gain:500,'fast-gain':750})) {
    const kcal = 2400 + offset;
    assert.deepEqual(dailyEstimate(2400, goal), {kcal, p:Math.round(kcal / 16), c:Math.round(kcal / 8), f:Math.round(kcal / 36)});
  }
});

test('US and metric measurements yield equivalent estimates and edits clear previews', () => {
  const d = {...example(), estimate:2556};
  editMeasurement(d,'ft','5');
  editMeasurement(d,'inches','10');
  editMeasurement(d,'lb','160');
  assert.equal(d.cm,'177.8');
  assert.equal(d.kg,'72.57');
  assert.equal(d.estimate,null);
  const metric = {...example(), cm:'177.8', kg:'72.57'};
  assert.equal(calculateMaintenance(d), calculateMaintenance(metric));
  editMeasurement(metric, 'cm', '177.8');
  editMeasurement(metric, 'kg', '72.57');
  assert.equal(metric.ft, '5');
  assert.equal(metric.inches, '10');
  assert.equal(metric.lb, '159.99');
});

test('incomplete measurements, invalid inputs and very low targets are excluded', () => {
  for (const fields of [{age:17},{age:30.5},{sex:''},{activity:'unknown'},{cm:''},{kg:'Infinity'}]) {
    assert.equal(calculateMaintenance({...example(), ...fields}),null);
  }
  assert.equal(dailyEstimate(null,'gain'),null);
  assert.equal(dailyEstimate(1300,'loss'),null);
});
