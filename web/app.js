import { exerciseLibrary } from './exercises.js';
import { activities, calculator, calculatorResult, newCalculator, editMeasurement, calculateMaintenance, dailyEstimate } from './calculator.js';
import {localGreeting,localDay,dateLabel,historyDepth} from './model.js';
import {campuses,campusFor,nearbyCampus} from './campuses.js';
import { hydrationForm, budgetForm, updateAllocation, guide, library, customExerciseForm, exerciseResults, goalOptions, balanceText } from './preferences.js';
import { entryFood, mealBalance, budgetWarning } from './model.js';
import { icon } from './icons.js';
import { esc, meals, food, totals, energy, money, num, timeText, routines, uid, read, save, seed, goals, defaultFilters, mealPickFilters, sections } from './model.js';
import { nav, brand, header, btn, ib, link, options, home, mealPickResults, photo } from './ui.js';
import { searchTimeLabel, goalHint, discovery, results, mealSheet, diary } from './meals.js';
import { train, activity, progress, plan, duration, workoutDetails } from './fitness.js';
let s = read();
const systemScheme = matchMedia('(prefers-color-scheme: dark)');
function applyAppearance() {
  const dark = s.theme === 'dark' || (s.theme === 'system' && systemScheme.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#16231c' : '#174a36';
}
systemScheme.addEventListener('change',applyAppearance);
let locationRequest = 0;
function selectCampus(id, method = 'manual') {
  syncDay();
  s.campusMethod=method;
  s.campus=campusFor(id).id;
  closeSheet(); changed('Search area updated.');
}
function detectCampus(button) {
  const status = document.querySelector('#location-status');
  if (!window.isSecureContext || !navigator.geolocation) {
    status.textContent='Location access is unavailable here. Choose a campus below.';return;
  }
  const request=++locationRequest;
  button.disabled=true;status.textContent='Finding your campus…';
  const current=()=>request===locationRequest && u.dialog==='location';
  function fail(message) {
    if (!current()) return;
    button.disabled=false;status.textContent=message;
  }
  navigator.geolocation.getCurrentPosition(({coords})=>{
    if (!current()) return;
    if(coords.accuracy>250) { fail('The location is too approximate. Choose a campus below.');return; }
    selectCampus(nearbyCampus(coords),'device');
  },error=>fail(error.code===1?'Location permission is off. Choose a campus below.':'Location could not be determined. Retry or choose a campus below.'),{timeout:9000,maximumAge:0,enableHighAccuracy:true});
}
const initialUI = () => ({
  exerciseQuery: '',
  page: 'today',
  calculator: newCalculator(),
  filters: defaultFilters(),
  map: 'list',
  more: false,
  todaySearch: '',
  meal: null,
  qty: 1,
  cat: 'Dinner',
  dialog: '',
  id: null,
  day: 0,
  period: 7,
  chartDay: 0,
  metric: 'spent',
  activityPeriod: 7,
  activityDay: 0,
  sourceOpen: false
});
let checkedPermission = false;
async function useGrantedLocation() {
  if (checkedPermission || s.campusMethod==='manual' || !navigator.permissions || !navigator.geolocation) return;
  checkedPermission=true;
  const request=locationRequest;
  try {
    const permission=await navigator.permissions.query({name:'geolocation'});
    const eligible=()=>request===locationRequest && s.campusMethod!=='manual' && !sheet.open && current()==='discover';
    if (permission.state!=='granted' || !eligible()) return;
    navigator.geolocation.getCurrentPosition(({coords})=>{
      if (!eligible() || coords.accuracy>250) return;
      syncDay();
      s.campus=nearbyCampus(coords);s.campusMethod='device';commit();render();
    },()=>{}, {timeout:9000,maximumAge:60000});
  } catch { /* Manual selection remains available on browsers without permission queries. */ }
}
let u = initialUI(),
  undo = null,
  noticeTimeout,
  restExpired = false;
const $ = q => document.querySelector(q),
  main = $('#main'),
  sheet = $('#sheet'),
  notice = $('#notice');
function commit() {
  if (!save(s)) message('Local storage is unavailable. Changes will last until this page closes.');
}
function message(text, rollback = null) {
  undo = rollback;
  clearTimeout(noticeTimeout);
  notice.innerHTML = `${icon('check', 17)}<span>${esc(text)}</span>${undo ? btn('Undo', 'undo', '', 'toast-action') : ''}${ib('Dismiss message', 'dismiss', 'close')}`;
  notice.classList.add('show');
  noticeTimeout = setTimeout(clearNotice, 8000);
}
function clearNotice() {
  notice.classList.remove('show');
  undo = null;
  notice.replaceChildren();
}
function current() {
  let page = location.hash.slice(1).split('?')[0] || 'today';
  if (page === 'consistency') {
    u.metric = 'habits';
    page = 'progress';
    history.replaceState(null, '', '#progress');
  }
  return ['today', 'discover', 'nutrition', 'train', 'activity', 'plan', 'calculate', 'progress', 'welcome'].includes(page) ? page : 'today';
}
function applyMealPicksLink() {
  if (!location.hash.startsWith('#discover?')) return;
  const params = new URLSearchParams(location.hash.slice('#discover?'.length));
  if (params.get('from') !== 'today') return;
  u.filters = mealPickFilters(s, params.get('q') || '');
  u.budgetCat = '';
  u.choseCap = true;
}
function go(page) {
  if (current() === page) {
    render();
    return;
  }
  location.hash = page;
}
function budgetCap() {
  if (u.budgetCat && s.limits[u.budgetCat] != null) {
    return Math.max(0,Math.floor(Math.min(mealBalance(s,u.budgetCat).left,mealBalance(s).left)));
  }
  return Math.max(0, Math.min(200, Math.floor((s.profile.budget - totals(s.entries).price) / 5) * 5));
}
function render() {
  const focused = document.activeElement?.closest('[data-act]');
  const restore = focused && !sheet.open && u.page === current() ? {
    ...focused.dataset
  } : null;
  u.page = current();
  if (u.page==='calculate' && !u.calculator.initialized) {
    const d=u.calculator;
    editMeasurement(d,'kg',s.profile.weightKg || '');
    editMeasurement(d,'cm',s.profile.heightCm || '');
    d.activity=s.profile.activityLevel || '';
    d.initialized=true;
  }
  if (u.page==='discover' && !location.hash.startsWith('#discover?')) void useGrantedLocation();
  if (u.budgetCat && s.limits[u.budgetCat]==null) {u.budgetCat='';u.choseCap=false;}
  if (!u.choseCap) u.filters.cap = budgetCap();
  else if(u.budgetCat) u.filters.cap=Math.min(u.filters.cap,budgetCap());
  applyAppearance();
  document.title = `Tracked · ${{
    today: 'Today',
    discover: 'Discover',
    nutrition: 'Nutrition diary',
    train: 'Train',
    activity: 'Activity',
    plan: 'Plan',
    calculate: 'Calculate',
    progress: 'Progress',
    welcome: 'Welcome'
  }[u.page]}`;
  $('#header').innerHTML = header(u.page === 'activity' ? 'train' : u.page, s);
  $('#mobile-nav').innerHTML = nav(u.page === 'activity' ? 'train' : u.page, true);
  main.innerHTML = {
    today: () => home(s, u.todaySearch),
    discover: () => discovery(s, u),
    nutrition: () => diary(s, u),
    train: () => train(s),
    activity: () => activity(s, u),
    plan: () => plan(s),
    calculate: () => calculator(u.calculator, s.profile),
    progress: () => progress(s, u),
    welcome
  }[u.page]();
  document.body.dataset.page = u.page;
  if (restore) {
    const next = [...document.querySelectorAll('[data-act]')].find(el => Object.keys(restore).every(k => el.dataset[k] === restore[k]) && el.getClientRects().length);
    next?.focus({
      preventScroll: true
    });
  }
}
function welcome() {
  return `<section class="welcome"><div class="welcome-img">${photo(food('inasal'), '', 'eager')}<span class="welcome-brand">${brand}</span></div><div class="welcome-copy"><h1>Eat well.<br>Train strong.<br><em>Spend wisely.</em></h1><p>Find a meal near UST that fits your baon and your protein goal. Log it alongside your training day.</p>${link('Enter Tracked', 'today', 'btn primary')}${btn('Set my targets', 'profile', '', 'textbtn')}<small>Interactive concept · Illustrative UST-area listings</small></div></section>`;
}
function closeSheet() {
  locationRequest++;
  if (sheet.open) sheet.close();
  document.body.classList.remove('locked');
  u.dialog = '';
  u.exerciseQuery = '';
}
function show(kind, id = null) {
  if (!sheet.open) {
    sheet.showModal();
    document.body.classList.add('locked');
  }
  u.dialog = kind;
  u.id = id;
  drawSheet();
  sheet.scrollTop = 0;
  const focus = sheet.querySelector('[data-act="close"], input, button');
  focus?.focus({
    preventScroll: true
  });
}
const sheetHead = title => `<div class="sheet-head"><h2 id="sheet-title">${title}</h2>${ib('Close dialog', 'close', 'close')}</div>`;
function drawSheet() {
  const profile = s.profile,
    kind = u.dialog;
  sheet.className = kind === 'meal' ? 'meal-sheet' : 'form-sheet';
  if (kind === 'location') {
    sheet.innerHTML=sheetHead('Search area')+`<div class="sheet-content"><button class="settings-row" data-act="detect-campus">${icon('pin',18)}<b>Use my location</b></button><p class="fine" id="location-status" role="status">Find the closest campus using your device.</p>${campuses.map(c=>`<button class="settings-row campus-option" data-act="select-campus" data-id="${c.id}" aria-pressed="${campusFor(s.campus).id===c.id}"><span><b>${c.name}</b><small>${c.listed?'Sample meals available':'No listings yet'}</small></span>${campusFor(s.campus).id===c.id?icon('check',18):''}</button>`).join('')}</div>`;
    return;
  }
  if (kind === 'manual-food') {
    sheet.innerHTML = sheetHead('Add food manually') + `<form id="manual-food" class="sheet-content fields">
      <label class="field wide">Food and portion<input name="name" required maxlength="80" placeholder="e.g. Rice, 1 cup"></label>
      <label class="field">Meal<select name="category">${options(sections,mealCategory())}</select></label>
      <label class="field">Amount paid (₱)<input type="number" name="price" min="0" max="100000" step="0.01" required><small>Enter 0 for food from home.</small></label>
      <p class="fine wide">Enter grams for the portion you ate. Use the label or your best estimate.</p>
      ${[['p','Protein'],['c','Carbs'],['f','Fat']].map(([k,label])=>`<label class="field">${label} (g)<input name="${k}" type="number" required min="0" max="1000" step="0.1"></label>`).join('')}
      <label class="field">Calories (optional)<input type="number" name="kcal" min="0" max="10000"><small>Leave blank to estimate from grams.</small></label><button class="btn primary wide">Log to Today</button></form>`;
    return;
  }
  if (kind === 'hydration') { sheet.innerHTML=sheetHead('Water settings')+hydrationForm(s); return; }
  if (kind === 'drink') {
    sheet.innerHTML=sheetHead('Time for water')+`<div class="sheet-content"><p>${num(s.water)} of ${num(profile.water)} mL logged today.</p></div><div class="sheet-actions">${btn('Later','close','','btn quiet')}${btn('Log 250 mL','water','drop','btn primary')}</div>`;
    return;
  }
  if (kind === 'budgets') { sheet.innerHTML=sheetHead('Meal budgets')+budgetForm(s); updateAllocation(sheet.querySelector('form'),s); return; }
  if (kind === 'library') {sheet.innerHTML=sheetHead('Exercise library')+library(s,u.exerciseQuery);return;}
  if (kind === 'custom-exercise') {sheet.innerHTML=sheetHead('Custom exercise')+customExerciseForm();return;}
  if (kind === 'guide') {
    const exercise=exerciseLibrary(s).find(e=>e.name===u.id);
    if (exercise) sheet.innerHTML=sheetHead(esc(exercise.name))+guide(exercise,s);
    return;
  }
  if (kind === 'training-history') {
    const workout = s.workouts[Number(u.id)];
    if (workout) sheet.innerHTML = sheetHead(esc(workout.name)) + workoutDetails(s,workout);
    return;
  }
  if (kind === 'meal') {
    sheet.innerHTML = mealSheet(s, u);
    return;
  }
  if (kind === 'settings') {
    sheet.innerHTML = sheetHead('Profile & settings') + `<div class="sheet-content"><div class="profile-id"><span class="avatar">${esc(profile.name[0])}</span><div><b>${esc(profile.name)}</b><small>${esc(profile.goal)} · ${campusFor(s.campus).label}</small></div></div><fieldset class="appearance-picker"><legend>Appearance</legend><div class="seg">${['light','dark','system'].map(mode=>`<label><input type="radio" name="appearance" value="${mode}" ${s.theme===mode?'checked':''}><span>${mode[0].toUpperCase()+mode.slice(1)}</span></label>`).join('')}</div></fieldset>${[['profile', 'target', 'Daily targets'], ['progress', 'progress', 'Your progress'], ['welcome', 'discover', 'Welcome to Tracked'], ['reset', 'reset', 'Reset interview demo']].map(([a, ic, l]) => `<button class="settings-row" data-act="${a}">${icon(ic, 19)}<b>${l}</b>${icon('next', 17)}</button>`).join('')}<p class="fine">${dateLabel(0,{weekday:'long',month:'long',day:'numeric',year:'numeric'})}. Changes are saved in this browser.</p></div>`;
    return;
  }
  if (kind === 'reset') {
    sheet.innerHTML = sheetHead('Reset this demo?') + `<div class="sheet-content"><p>Restore the sample profile, allowance, diary, water, saved meals, workouts and habits for the next interview.</p></div><div class="sheet-actions">${btn('Keep my changes', 'close', '', 'btn quiet')}${btn('Reset demo', 'reset-confirm', 'reset', 'btn primary')}</div>`;
    return;
  }
  if (kind === 'profile') {
    sheet.innerHTML = sheetHead('Your daily targets') + `<form id="profile-form" class="sheet-content fields"><label class="field wide">First name<input name="name" required maxlength="24" value="${esc(profile.name)}"></label>${[['weightKg','Weight (kg)',20,400,'0.1'],['heightCm','Height (cm)',90,250,'0.1'],['frequency','Workouts per week',0,21,1]].map(([key,label,min,max,step])=>`<label class="field">${label}<input type="number" name="${key}" min="${min}" max="${max}" step="${step}" value="${esc(profile[key]??'')}"></label>`).join('')}<label class="field">Fitness goal<select name="goal">${goalOptions(goals, profile.goal)}</select></label><label class="field wide">Usual activity level<select name="activityLevel"><option value="">Choose if known</option>${activities.map(([id,label])=>`<option value="${id}" ${profile.activityLevel===id?'selected':''}>${label}</option>`).join('')}</select></label><label class="field">Preferred activity<select name="activity">${options(['Strength training', 'Campus walking', 'Mixed activity'], profile.activity)}</select></label><p class="fine wide">Starting demo targets are 2,100 kcal and 100 g protein. Edit your targets below or use Calculate for a personal estimate.</p>${[['budget', 'Food budget (₱)', 25, 2000], ['kcal', 'Energy (kcal)', 500, 6000], ['p', 'Protein (g)', 10, 400], ['c', 'Carbs (g)', 10, 800], ['f', 'Fat (g)', 10, 250], ['water', 'Water (mL)', 250, 6000], ['steps', 'Step goal', 500, 40000]].map(([k, l, min, max]) => `<label class="field">${l}<input type="number" required min="${min}" max="${max}" name="${k}" value="${profile[k]}"></label>`).join('')}<button class="btn primary wide">Save targets</button>${btn('Skip for now','skip-setup','','textbtn wide')}</form>`;
    return;
  }
  if (kind === 'edit-entry') {
    const entry = s.entries.find(e => e.id === u.id);
    if (!entry) {
      closeSheet();
      return;
    }
    const m = entryFood(entry);
    sheet.innerHTML = sheetHead('Edit logged meal') + `<div class="sheet-content"><h3>${esc(m.name)}</h3><p>~${num(energy(m) * u.qty)} kcal · ${num(m.p * u.qty)} g protein · ${money(m.price * u.qty)}</p><div class="quantity-row"><b>Servings</b><div class="stepper">${btn('', 'qty-minus', 'minus', '', `aria-label="Decrease servings" ${u.qty <= .5 ? 'disabled' : ''}`)}<output>${u.qty}</output>${btn('', 'qty-plus', 'plus', '', `aria-label="Increase servings" ${u.qty >= 8 ? 'disabled' : ''}`)}</div></div><label class="field">Category<select id="meal-cat">${options(sections, u.cat)}</select></label></div><div class="sheet-actions">${btn('Remove meal', 'remove-entry', 'trash', 'btn quiet')}${btn('Save changes', 'update-entry', 'check', 'btn primary')}</div>`;
    return;
  }
  if (kind === 'schedule') {
    sheet.innerHTML = sheetHead('Edit schedule') + `<form id="schedule-form" class="sheet-content form-stack"><label class="field">Meal stop<input name="mealTime" type="time" required value="${s.mealTime}"></label><label class="field">Workout time<input name="trainTime" type="time" required value="${s.trainTime}"></label><label class="field">Workout template<select name="routine">${routines.map((routine,index) => `<option value="${index}"${s.routine===index?' selected':''}>${routine.name}</option>`).join('')}</select></label><button class="btn primary">Save schedule</button></form>`;
    return;
  }
  if (kind === 'habit-edit' || kind === 'habit-add') {
    const h = s.habits.find(h => h.id === u.id);
    sheet.innerHTML = sheetHead(h ? 'Edit habit' : 'Add a habit') + `<form id="habit-form" class="sheet-content form-stack"><label class="field">Habit name<input name="name" maxlength="54" required value="${esc(h?.name || '')}"></label><label class="field">Time<input type="time" name="time" required value="${h?.time || '18:00'}"></label><button class="btn primary">Save habit</button></form>`;
    return;
  }
  if (kind === 'stop') {
    const m = food(s.planned.food);
    sheet.innerHTML = sheetHead('Planned meal stop') + `<div class="sheet-content"><h3>${m.name}</h3><p>${timeText(s.mealTime)} · ${s.planned.qty} serving(s) · ${money(m.price * s.planned.qty)}</p><p>Ready to eat? Review the portion and log it to update your diary.</p></div><div class="sheet-actions">${btn('Swap meal', 'swap', '', 'btn quiet')}${btn('Review meal', 'review-planned', '', 'btn primary')}</div>`;
  }
}
function mealCategory() {
  const h = new Date().getHours();
  return h < 11 ? 'Breakfast' : h < 15 ? 'Lunch' : h < 17 ? 'Snack' : 'Dinner';
}
function recordFood(entry) {
  s.entries.push(entry);
  u.day = 0;
  closeSheet();
  commit();
  render();
  message(`${entryFood(entry).name} logged to ${entry.cat.toLowerCase()}. ${budgetWarning(s,entry.cat)}`.trim(), () => {
    s.entries = s.entries.filter(item => item.id !== entry.id);
  });
}
function openMeal(id, q = 1) {
  if (!meals.some(m => m.id === id)) return;
  u.meal = id;
  u.qty = q;
  u.cat = u.page === 'discover' ? u.budgetCat || mealCategory() : 'Dinner';
  u.sourceOpen = false;
  show('meal', id);
}
function refreshSheet() {
  const scroll = sheet.scrollTop,
    focused = document.activeElement?.dataset.act;
  u.sourceOpen = sheet.querySelector('.source-details')?.open || false;
  drawSheet();
  sheet.scrollTop = scroll;
  if (focused) sheet.querySelector(`[data-act="${focused}"]:not(:disabled)`)?.focus({
    preventScroll: true
  });
}
function startWorkout() {
  if (s.active) return;
  const r = routines[s.routine];
  s.active = {
    name: r.name,
    start: Date.now(),
    scheduledTime:s.trainTime,
    rest: null,
    sets: r.ex.flatMap((name, i) => [0, 1].map(() => ({
      name,
      reps: 10,
      kg: r.load[i],
      done: false
    })))
  };
  restExpired = false;
  commit();
  render();
  message('Workout started.');
}
function changed(msg) {
  commit();
  render();
  if (msg) message(msg);
}
function applyFilter(el) {
  const key = el.dataset.filter;
  if (key === 'cap') u.choseCap = true;
  u.filters[key] = ['cap', 'protein', 'calMin', 'calMax', 'distance'].includes(key) ? Number(el.value) : el.value;
  if (key === 'hours') $('#search-time').textContent=searchTimeLabel(el.value);
  if (key === 'goal') $('#goal-hint').outerHTML=goalHint(el.value);
  if (key === 'cap') $('#cap-value').textContent = money(u.filters.cap);
  const restoreSort = key === 'sort';
  $('#results').innerHTML = results(s, u);
  if (restoreSort) $('#results select').focus({
    preventScroll: true
  });
}
document.addEventListener('input', e => {
  if (e.target.id === 'today-meal-search') {
    u.todaySearch = e.target.value;
    $('#today-meal-results').innerHTML = mealPickResults(s, u.todaySearch);
  }
  if (e.target.id === 'exercise-search') {
    u.exerciseQuery = e.target.value;
    $('#exercise-results').innerHTML = exerciseResults(s,u.exerciseQuery);
  }
  if (e.target.form?.id === 'calc-form') {
    const hadEstimate = u.calculator.estimate !== null;
    editMeasurement(u.calculator, e.target.name, e.target.value);
    if (hadEstimate) $('#calc-result').innerHTML = calculatorResult(u.calculator, s.profile);
    $('#calc-error').textContent = '';
  }
  if(e.target.form?.id==='budget-form') updateAllocation(e.target.form,s);
  if (e.target.matches('input[data-filter]')) applyFilter(e.target);
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.id === 'calc-goal') {
    u.calculator.goal = el.value;
    $('#calc-result').innerHTML = calculatorResult(u.calculator, s.profile);
    $('#calc-goal').focus({preventScroll:true});
    return;
  }
  if (el.matches('select[data-filter]')) {
    applyFilter(el);
    return;
  }
  if(el.name==='appearance'){s.theme=el.value;commit();applyAppearance();return;}
  if (el.name==='enabled' && el.form?.id==='hydration-form') { $('#interval-field').hidden=!el.checked; return; }
  if (el.id==='budget-category') { u.budgetCat=el.value;u.choseCap=false;render();$('#budget-category')?.focus();return; }
  if (el.id === 'meal-cat') {
    u.cat = el.value;
    const note=$('#meal-limit-note');
    if(note) note.textContent=s.limits[u.cat]!=null?u.cat+' after logging · '+balanceText(mealBalance(s,u.cat).left-food(u.meal).price*u.qty):'';
    return;
  }
  if (el.id === 'chart-metric') {
    u.metric = el.value;
    render();
    $('#chart-metric').focus({
      preventScroll: true
    });
    return;
  }
  if (el.id === 'routine') {
    s.routine = Number(el.value);
    changed('Routine updated.');
    return;
  }
  if (el.hasAttribute('data-set')) {
    if (!s.active) return;
    const set = s.active.sets[Number(el.dataset.set)];
    if (!set || set.done) return;
    if (el.value === '' || !el.checkValidity()) {
      el.value = set[el.dataset.key];
      message('Use a valid set value.');
      return;
    }
    set[el.dataset.key] = Number(el.value);
    commit();
  }
});
document.addEventListener('submit', e => {
  const form = e.target;
  if (!form.id) return;
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if ('name' in data && !String(data.name).trim()) {
    form.elements.name.setCustomValidity('Enter a name.');
    form.elements.name.reportValidity();
    form.elements.name.oninput = () => form.elements.name.setCustomValidity('');
    return;
  }
  if (form.id === 'custom-exercise') {
    const exercise=Object.fromEntries(Object.entries(data).map(([k,v])=>[k,v.trim()]));
    if (exerciseLibrary(s).some(e=>e.name.toLowerCase()===exercise.name.toLowerCase())) {
      const input=form.elements.name;
      input.setCustomValidity('This exercise is already in your library.');
      input.reportValidity(); input.oninput=()=>input.setCustomValidity(''); return;
    }
    (s.customExercises ??= []).push(exercise);
    commit(); render(); show('guide',exercise.name); return;
  }
  if (form.id === 'manual-food') {
    const manual={name:data.name.trim(),p:Number(data.p),c:Number(data.c),f:Number(data.f),price:Number(data.price)};
    if(data.kcal!=='') manual.kcal=Number(data.kcal);
    recordFood({id:uid(),manual,qty:1,cat:data.category});
    return;
  }
  if (form.id === 'calc-form') {
    const d = u.calculator;
    d.estimate = calculateMaintenance(d);
    if (d.estimate === null) {
      $('#calc-error').textContent = 'Enter a height from 100 to 250 cm (about 3 ft 3.4 in to 8 ft 2.4 in) and a weight from 30 to 350 kg.';
      return;
    }
    $('#calc-result').innerHTML = calculatorResult(d, s.profile);
    $('#calc-output-title').focus();
    return;
  }
  if (form.id === 'budget-form') {
    s.profile.budget=Number(data.budget);
    s.limits=Object.fromEntries(sections.filter(cat=>data[cat]!=='').map(cat=>[cat,Number(data[cat])]));
    if (s.limits[u.budgetCat]==null) u.budgetCat='';
    u.choseCap=false;closeSheet();changed('Meal budgets saved.');return;
  }
  if (form.id === 'hydration-form') {
    s.profile.water=Number(data.target);s.reminder.enabled=Boolean(data.enabled);
    s.reminder.minutes=Number(data.minutes);restartReminder();closeSheet();changed('Water settings saved.');return;
  }
  if (form.id === 'profile-form') {
    s.setupStatus='saved';
    for (const [k, v] of Object.entries(data)) s.profile[k] = typeof s.profile[k] === 'number' ? Number(v) : String(v).trim();
    closeSheet();
    changed('Daily targets saved.');
    return;
  }
  if (form.id === 'schedule-form') {
    s.mealTime = data.mealTime;
    s.trainTime = data.trainTime;
    s.routine = Number(data.routine);
    closeSheet();
    changed('Schedule saved.');
    return;
  }
  if (form.id === 'habit-form') {
    const h = s.habits.find(h => h.id === u.id);
    if (h) Object.assign(h, {
      name: data.name.trim(),
      time: data.time
    });else s.habits.push({
      id: uid(),
      name: data.name.trim(),
      time: data.time,
      done: false
    });
    closeSheet();
    changed('Habit saved.');
  }
});
document.addEventListener('click', e => {
  if (e.target.closest('.skip')) {
    e.preventDefault();
    main.focus();
    main.scrollIntoView({
      block: 'start'
    });
    return;
  }
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const a = el.dataset.act,
    v = el.dataset.val,
    id = el.dataset.id;
  switch (a) {
    case 'calc-unit':
      if (u.calculator.unit !== v) {
        u.calculator.unit = v;
        render();
        main.querySelector('[data-act="calc-unit"][aria-pressed="true"]').focus({preventScroll:true});
      }
      break;
    case 'apply-calculation': {
      const target = dailyEstimate(u.calculator.estimate, u.calculator.goal);
      if (target && target.kcal <= 6000) {
        Object.assign(s.profile, target);
        changed('Daily nutrition targets updated.');
        $('#calc-output-title').focus({preventScroll:true});
      }
      break;
    }
    case 'dismiss':
      clearNotice();
      break;
    case 'undo':
      {
        const cb = undo;
        clearNotice();
        if (cb) {
          cb();
          commit();
          render();
          message('Change undone.');
        }
        break;
      }
    case 'guide-motion': {
      const still=el.closest('figure').classList.toggle('stills');
      el.textContent=still?'Play loop':'Show stills';el.setAttribute('aria-pressed',String(still));break;
    }
    case 'skip-setup':
      s.setupStatus='skipped'; closeSheet(); changed(); break;
    case 'quick-log':
      if (meals.some(m=>m.id===id)) recordFood({id:uid(),food:id,qty:1,cat:u.budgetCat || mealCategory()});
      break;
    case 'manual-food': show(a); break;
    case 'custom-exercise': case 'library': show(a);break;
    case 'guide': if(exerciseLibrary(s).some(e=>e.name===id))show('guide',id);break;
    case 'hydration':
    case 'budgets':
    case 'settings':
    case 'profile':
    case 'reset':
    case 'schedule':
    case 'habit-add':
    case 'habit-edit':
      show(a, id);
      break;
    case 'close':
      closeSheet();
      break;
    case 'location': show('location');break;
    case 'detect-campus': detectCampus(el);break;
    case 'select-campus': selectCampus(id);break;
    case 'welcome':
    case 'progress':
      closeSheet();
      go(a);
      break;
    case 'reset-confirm':
      closeSheet();
      s = seed();
      u = initialUI();
      commit();
      go('today');
      render();
      window.scrollTo(0, 0);
      message('Interview demo reset.');
      break;
    case 'water': {
      const previousDue=s.reminder.due;
      if(u.dialog==='drink')closeSheet();
      restartReminder();
      s.water += 250;
      commit();
      render();
      message('250 mL of water added.', () => {
        s.water = Math.max(0, s.water - 250);
        s.reminder.due=previousDue;
      });
      break;
    }
    case 'meal':
      openMeal(id);
      break;
    case 'save':
      {
        const adding = !s.saved.includes(id);
        s.saved = adding ? [...s.saved, id] : s.saved.filter(x => x !== id);
        commit();
        render();
        if (sheet.open) refreshSheet();
        message(adding ? 'Meal saved.' : 'Meal removed from saved.');
        break;
      }
    case 'more':
      u.more = !u.more;
      render();
      break;
    case 'reset-filters':
      u.budgetCat='';
      u.choseCap = false;
      u.filters = defaultFilters();
      render();
      break;
    case 'cap100':
      u.choseCap = true;
      u.budgetCat='';u.filters.cap = 100;
      render();
      break;
    case 'view':
      u.map = v;
      render();
      break;
    case 'saved-filter':
      u.filters.saved = !u.filters.saved;
      render();
      break;
    case 'qty-plus':
    case 'qty-minus':
      u.qty = Math.min(8, Math.max(.5, u.qty + (a === 'qty-plus' ? .5 : -.5)));
      refreshSheet();
      break;
    case 'log':
      {
        if (u.dialog !== 'meal') return;
        const entry = {
          id: uid(),
          food: u.meal,
          qty: u.qty,
          cat: u.cat
        };
        s.entries.push(entry);
        closeSheet();
        commit();
        u.day = 0;
        go('nutrition');
        render();
        message(`${food(entry.food).name} logged · ${money(food(entry.food).price * entry.qty)}. ${budgetWarning(s,entry.cat)}`.trim(), () => {
          s.entries = s.entries.filter(x => x.id !== entry.id);
        });
        break;
      }
    case 'plan-meal':
      s.planned = {
        food: u.meal,
        qty: u.qty
      };
      closeSheet();
      commit();
      go('plan');
      message('Meal stop planned.');
      break;
    case 'edit-entry':
      {
        const ent = s.entries.find(x => x.id === id);
        if (ent) {
          u.qty = ent.qty;
          u.cat = ent.cat;
          show(a, id);
        }
        break;
      }
    case 'update-entry':
    case 'remove-entry':
      {
        const i = s.entries.findIndex(x => x.id === u.id);
        if (i < 0) return;
        const old = {
          ...s.entries[i]
        };
        if (a === 'remove-entry') s.entries.splice(i, 1);else Object.assign(s.entries[i], {
          qty: u.qty,
          cat: u.cat
        });
        closeSheet();
        commit();
        render();
        message(a === 'remove-entry' ? 'Meal removed.' : ('Diary updated. '+budgetWarning(s,u.cat)).trim(), () => {
          const pos = s.entries.findIndex(x => x.id === old.id);
          if (pos === -1) s.entries.splice(i, 0, old);else s.entries[pos] = old;
        });
        break;
      }
    case 'day-prev':
    case 'day-next':
      u.day = Math.max(0, Math.min(historyDepth(s), u.day + (a === 'day-prev' ? 1 : -1)));
      render();
      break;
    case 'choose-stop':
      if (s.planned) show('stop');else go('discover');
      break;
    case 'swap':
      closeSheet();
      go('discover');
      break;
    case 'review-planned':
      openMeal(s.planned.food, s.planned.qty);
      break;
    case 'habit':
      {
        const h = s.habits.find(h => h.id === id);
        if (h) {
          h.done = !h.done;
          changed(h.done ? 'Habit completed.' : 'Habit reopened.');
        }
        break;
      }
    case 'training-history':
      if (id !== undefined && s.workouts[Number(id)]) show(a,id);
      break;
    case 'home-workout':
      go('train');
      if (!s.active) startWorkout();
      break;
    case 'start':
      startWorkout();
      break;
    case 'set':
      {
        const set = s.active?.sets[Number(el.dataset.i)];
        if (!set) return;
        set.done = !set.done;
        if (set.done) {
          s.active.rest = Date.now() + 60000;
          restExpired = false;
        }
        changed(set.done ? 'Set recorded. Rest timer started.' : 'Set reopened.');
        break;
      }
    case 'add-exercise':
      {
        if (!s.active || !exerciseLibrary(s).some(exercise => exercise.name === id)) return;
        const firstNewSet = s.active.sets.length;
        s.active.sets.push(...[0, 1].map(() => ({
          name: id,
          reps: 10,
          kg: 0,
          done: false
        })));
        closeSheet();
        changed(`Two sets added for ${id}.`);
        main.querySelector(`[data-set="${firstNewSet}"][data-key="reps"]`)?.focus();
        break;
      }
    case 'rest':
      s.active.rest = s.active.rest ? null : Date.now() + 60000;
      restExpired = false;
      changed();
      break;
    case 'finish':
      {
        const active = s.active,
          sets = active?.sets.filter(x => x.done);
        if (!sets?.length) return;
        s.workouts.unshift({
          day:s.day,
          name: active.name,
          scheduledTime:active.scheduledTime,
          ms: Date.now() - active.start,
          count: sets.length,
          sets
        });
        s.active = null;
        changed('Workout recorded in your progress.');
        break;
      }
    case 'period':
      if (u.page === 'activity') {
        u.activityPeriod = +v;
        u.activityDay = Math.min(u.activityDay, +v - 1);
      } else {
        u.period = +v;
        u.chartDay = Math.min(u.chartDay, +v - 1);
      }
      render();
      break;
    case 'chart-day':
      if (u.page === 'activity') u.activityDay = +v;else u.chartDay = +v;
      render();
      break;
  }
});
sheet.addEventListener('cancel', e => {
  e.preventDefault();
  closeSheet();
});
sheet.addEventListener('click', e => {
  if (e.target !== sheet) return;
  const b = sheet.getBoundingClientRect();
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) closeSheet();
});
window.addEventListener('hashchange', () => {
  closeSheet();
  applyMealPicksLink();
  render();
  window.scrollTo(0, 0);
  main.focus({
    preventScroll: true
  });
});
window.addEventListener('storage', e => {
  if (e.key === 'baonfit.interview.v1') {
    const oldDay=s.day;
    s = read(s);
    if(oldDay!==s.day){clearNotice();u.day=u.chartDay=u.activityDay=0;u.choseCap=false;}
    closeSheet();
    render();
  }
});
function restartReminder() {
  s.reminder.due=s.reminder.enabled?Date.now()+s.reminder.minutes*60000:0;
}
function checkReminder() {
  const r=s.reminder;
  if (!r.enabled || !r.due || Date.now()<r.due || s.water>=s.profile.water || sheet.open || document.hidden) return;
  restartReminder();commit();show('drink');
}
document.addEventListener('visibilitychange',checkReminder);
function syncDay() {
  if (s.day===localDay()) return;
  s=read(s);
  clearNotice();
  closeSheet();
  u.day=u.chartDay=u.activityDay=0;
  u.choseCap=false;
  render();
}
function scheduleMidnight() {
  const midnight=new Date();
  midnight.setHours(24,0,0,0);
  setTimeout(()=>{syncDay();scheduleMidnight()},Math.max(1,midnight.getTime()-Date.now()));
}
scheduleMidnight();
window.addEventListener('pageshow',syncDay);
window.addEventListener('focus',syncDay);
document.addEventListener('visibilitychange',syncDay,true);
for(const type of ['click','input','change','submit']) document.addEventListener(type,syncDay,true);
setInterval(() => {
  syncDay();
  const greeting = document.getElementById('local-greeting');
  if (greeting && greeting.textContent !== localGreeting()) greeting.textContent = localGreeting();
  checkReminder();
  if (!s.active) return;
  const a = s.active;
  const elapsed = $('#elapsed'),
    rest = $('#rest');
  if (elapsed) elapsed.textContent = duration(Date.now() - a.start);
  if (rest) rest.textContent = a.rest ? duration(a.rest - Date.now()) : '0:00';
  if (a.rest && a.rest <= Date.now()) {
    a.rest = null;
    commit();
    if (u.page === 'train') render();
    if (!restExpired) {
      message('Rest complete. Your next set is ready.');
      restExpired = true;
    }
  }
}, 500);
applyMealPicksLink();
render();
