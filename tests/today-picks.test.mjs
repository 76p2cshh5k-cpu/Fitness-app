import test from 'node:test';
import assert from 'node:assert/strict';
import { matches, mealPickFilters, seed } from '../web/model.js';
import { home, mealPickResults } from '../web/ui.js';
import { mealSheet } from '../web/meals.js';

test('Today ranks affordable matches across all serving windows and shows up to three', () => {
  const state = seed();
  const filters = mealPickFilters(state);
  assert.equal(filters.cap, 100);
  assert.equal(filters.hours, 'All sample hours');
  assert.deepEqual(matches(state, filters).map(meal=>meal.id), ['tofu','breakfast','adobo','tuna']);
  const html = home(state, '');
  assert.match(html, /Daily Nutrition[\s\S]*<small>kcal<\/small>[\s\S]*52 g left[\s\S]*Meals near UST[\s\S]*₱100 left[\s\S]*Search food/);
  assert.doesNotMatch(html, /min walk|Sample hours|kcal eaten/);
  const details = mealSheet(state, {meal:'breakfast', qty:1, cat:'Breakfast'});
  assert.match(details, /walk from UST Dapitan gate/);
  assert.match(details, /Sample hours · 6:00 AM–11:00 AM/);
  assert.doesNotMatch(html, /Fuel Optimizer|Add food manually|View Tuna/);
});

test('Today uses the exact daily balance and carries the search through the Discover link', () => {
  const state = seed();
  state.profile.budget = 245.01;
  state.limits.Lunch = 20;
  const filters = mealPickFilters(state, '  chicken  ');
  assert.equal(filters.cap, 95.01);
  assert.deepEqual(matches(state, filters).map(meal=>meal.id), ['adobo']);
  const html = mealPickResults(state, '  chicken  ');
  assert.match(html, /#discover\?from=today&q=chicken/);
  assert.match(html, /See all matches/);

  state.profile.budget = 200;
  assert.match(mealPickResults(state, ''), /No meals within ₱50[\s\S]*Browse meals/);
  assert.match(mealPickResults(state, 'chicken'), /No meals match your search[\s\S]*₱50 budget/);
});

test('Today’s meal heading follows the selected campus', () => {
  const state = seed();
  for (const [campus, label] of [['feu', 'FEU'], ['ue', 'UE'], ['other', 'your selected area']]) {
    state.campus = campus;
    const html = home(state, '');
    assert.ok(html.includes(`<h2>Meals near ${label}</h2>`));
    assert.match(html, /No meal listings in this area/);
  }
});
