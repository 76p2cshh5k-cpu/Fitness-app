import test from 'node:test';
import assert from 'node:assert/strict';
import { seed, discoveryCap, mealCategory, mealPickFilters } from '../web/model.js';
import { discovery } from '../web/meals.js';

test('linked caps follow spending and undo, custom caps respect category limits', () => {
  const state = seed();
  state.limits.Dinner = 98;
  state.entries.push({food:'adobo', qty:1, cat:'Dinner'});
  assert.equal(discoveryCap(state), 5);
  assert.equal(discoveryCap(state, '', 99), 99);
  assert.equal(discoveryCap(state, '', 0), 0);
  assert.equal(discoveryCap(state, 'Dinner', 97), 3);
  state.entries.pop();
  assert.equal(discoveryCap(state, 'Dinner', 97), 97);
  assert.equal(discoveryCap(state), 100);
});

test('diary defaults follow selected hours or the local clock for all hours', () => {
  assert.equal(mealCategory('17:00', 0), 'Dinner');
  assert.equal(mealCategory('11:00', 17), 'Lunch');
  assert.equal(mealCategory('15:00', 17), 'Snack');
  assert.equal(mealCategory('All sample hours', 8), 'Breakfast');
});

test('Discover exposes time and nutrition with secondary controls collapsed', () => {
  const state = seed();
  const ui = {filters:mealPickFilters(state, 'adobo'), map:'list'};
  const html = discovery(state, ui);
  assert.match(html, /data-filter="hours".*All sample hours/);
  assert.match(html, /21–27 g protein.*460 kcal/);
  assert.match(html, /55 g carbs · 16 g fat/);
  assert.doesNotMatch(html, /min walk|data-filter="cap"|data-filter="goal"/);
  const expanded = discovery(state, {...ui, editCap:true, more:true});
  assert.match(expanded, /data-filter="cap"/);
  assert.match(expanded, /data-filter="goal"/);
});
