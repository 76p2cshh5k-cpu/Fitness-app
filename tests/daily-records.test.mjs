import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceDay, daysAgo, historyDay, localDay, seed, totals } from '../web/model.js';

test('archive once per calendar date, retain settings and restore a revisited day', () => {
  const s = seed();
  s.day = s.firstDay = '2026-12-31';
  s.limits = { Lunch: 175 };
  const previousTotals = totals(s.entries), profile = {...s.profile};
  assert.ok(advanceDay(s, '2027-01-01'));
  assert.deepEqual(totals(historyDay(s, 1).entries), previousTotals);
  assert.equal(historyDay(s, 1).water, 1000);
  assert.equal(historyDay(s, 1).steps, 6420);
  assert.deepEqual([s.entries.length, s.water, s.steps], [0, 0, 0]);
  assert.deepEqual(s.profile, profile);
  assert.deepEqual(s.limits, {Lunch:175});
  assert.equal(advanceDay(s, '2027-01-01'), false);
  assert.equal(Object.keys(s.history).length, 1);
  s.water = 250;
  advanceDay(s,'2027-01-05');
  assert.ok(historyDay(s,1).empty);
  assert.equal(historyDay(s,4).water,250);
  advanceDay(s,'2026-12-31');
  assert.deepEqual(totals(s.entries),previousTotals);
  assert.equal(s.history['2027-01-01'].water,250);
});
test('calendar offsets cross short days, long days and leap day', () => {
  for (const [day, previous] of [['2026-03-09','2026-03-08'],['2026-11-02','2026-11-01'],['2028-03-01','2028-02-29']]) {
    assert.equal(localDay(daysAgo(1,day)), previous);
  }
});

test('the historical diary retains portions, micronutrient coverage and the targets in effect', async () => {
  const { diary } = await import('../web/meals.js');
  const s = seed();
  s.firstDay = s.day = localDay(daysAgo(1));
  s.entries = [{food:'tuna', qty:1.5, cat:'Dinner', id:'d'}];
  s.profile.budget = 325;
  s.profile.water = 2750;
  advanceDay(s);
  s.profile.budget = 400;
  const previous = diary(s,{day:1});
  assert.match(previous,/675–975 mg/);
  assert.match(previous,/₱325/);
  assert.match(previous,/1.5 servings/);
  const current = diary(s,{day:0});
  assert.match(current,/₱400/);
  assert.doesNotMatch(current,/675–975 mg|1.5 servings/);
});

test('manual portions retain their price, macros and labelled calories in daily history', () => {
  const s=seed();
  s.entries=[{id:'manual',cat:'Lunch',qty:1.5,manual:{name:'Packed lunch',price:35,p:12,c:45,f:8,kcal:315}}];
  const expected={price:52.5,p:18,c:67.5,f:12,kcal:472.5};
  assert.deepEqual(totals(s.entries),expected);
  advanceDay(s,localDay(daysAgo(-1,s.day)));
  assert.deepEqual(totals(historyDay(s,1).entries),expected);
  assert.equal(totals(s.entries).price,0);
});
