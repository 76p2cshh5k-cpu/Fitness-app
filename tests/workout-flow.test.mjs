import test from 'node:test';
import assert from 'node:assert/strict';
import { seed } from '../web/model.js';
import { exerciseResults, guide } from '../web/preferences.js';
import { plan, train, workoutDetails } from '../web/fitness.js';
import { exerciseLibrary } from '../web/exercises.js';

test('exercise search combines name and muscle words and preserves saved custom guides', () => {
  const s = {customExercises:[{name:'Glute bridge',muscles:'Glutes',motion:'My cue'}]};
  const matches = exerciseResults(s, 'QUADS squat');
  assert.match(matches, /Goblet squat/);
  assert.match(matches, /Bodyweight squat/);
  assert.doesNotMatch(matches, /Calves/);
  const bridges = exerciseLibrary(s).filter(e=>e.name==='Glute bridge');
  assert.equal(bridges.length,1);
  assert.match(guide(bridges[0],s), /My cue/);
});

test('completed Plan entries and personal records open the associated session', () => {
  const s = seed();
  const set = {name:'Dumbbell press',reps:8,kg:25};
  const completed = {name:'Upper body strength',day:s.day,scheduledTime:s.trainTime,sets:[set],count:1,ms:60_000};
  s.workouts = [{...completed,scheduledTime:'12:00',sets:[{...set,kg:20}]},completed];
  assert.match(plan(s), /data-act="training-history" data-id="1"/);
  assert.match(train(s), /data-id="1" aria-label="View Dumbbell press personal record"/);
  assert.match(workoutDetails(s,completed), /Personal best[\s\S]*8 reps × 25 kg/);
  s.trainTime = '18:00';
  assert.match(plan(s), /Start scheduled workout/);
});
