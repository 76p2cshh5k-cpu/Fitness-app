import { exercises } from './exercises.js';
export const meals = [{
  id: 'adobo',
  name: 'Chicken adobo + rice',
  price: 95,
  p: 24,
  c: 55,
  f: 16,
  low: 21,
  high: 27,
  gate: 'Dapitan',
  stall: 'Sample stall A',
  min: 6,
  from: '10:00',
  until: '5:30 PM',
  cat: 'Rice plate',
  goals: ['Build muscle', 'Maintain weight'],
  portion: '1 cup rice, one bone-in chicken piece and sauce',
  allergenFlags: ['Soy', 'Gluten-containing cereals (including wheat)'],
  diets: ['Dairy-free', 'High-protein'],
  ingredients: 'Chicken, white rice, soy sauce, vinegar, garlic, bay leaf and oil.',
  method: 'Standard portion estimate',
  source: 'The concept brief matches a comparable cooked portion and subtracts the bone. Edible meat and sauce vary.',
  confidence: 'Moderate',
  checked: 'Sample check, 4:30 PM',
  img: 'adobo',
  x: 26,
  y: 20
}, {
  id: 'tuna',
  name: 'Tuna & egg rice bowl',
  price: 100,
  p: 23,
  c: 52,
  f: 16,
  low: 20,
  high: 25,
  gate: 'Dapitan',
  stall: 'Sample stall B',
  min: 8,
  from: '09:00',
  until: '6:00 PM',
  cat: 'Rice bowl',
  goals: ['Build muscle', 'Maintain weight', 'Fat loss'],
  portion: '1 cup rice, a scoop of sautéed tuna and one egg',
  allergenFlags: ['Fish', 'Eggs'],
  diets: ['Pescatarian', 'Flexitarian', 'Dairy-free', 'Mediterranean-style', 'High-protein'],
  ingredients: 'Tuna, egg, rice, onion and cooking oil.',
  method: 'Calculated from recipe',
  source: 'The concept brief divides a sample recipe and cooked yield by plated weight. Scoop sizes vary.',
  confidence: 'Moderate',
  checked: 'Sample check, 4:15 PM',
  sodium: [450, 650],
  img: 'tuna',
  x: 54,
  y: 14
}, {
  id: 'inasal',
  name: 'Chicken inasal plate',
  price: 110,
  p: 34,
  c: 56,
  f: 14,
  low: 30,
  high: 38,
  gate: 'P. Noval',
  stall: 'Sample grill C',
  min: 9,
  from: '11:00',
  until: '7:00 PM',
  cat: 'Rice plate',
  goals: ['Build muscle', 'Fat loss'],
  portion: 'One grilled chicken portion, rice and calamansi',
  allergenFlags: [],
  diets: ['Flexitarian', 'Dairy-free', 'High-protein'],
  ingredients: 'Chicken, rice, calamansi, annatto, garlic and oil.',
  method: 'Standard portion estimate',
  source: 'Illustrative recipe model for a grilled chicken plate. Edible yield varies by cut.',
  confidence: 'Illustrative',
  checked: 'Sample check',
  img: 'inasal',
  x: 19,
  y: 64
}, {
  id: 'tofu',
  name: 'Tokwa & gulay bowl',
  price: 75,
  p: 15,
  c: 49,
  f: 12,
  low: 12,
  high: 18,
  gate: 'Lacson',
  stall: 'Sample kitchen D',
  min: 9,
  from: '10:00',
  until: '6:30 PM',
  cat: 'Rice bowl',
  goals: ['Fat loss', 'Maintain weight'],
  portion: 'One bowl of tofu, mixed vegetables and rice',
  allergenFlags: ['Soy'],
  diets: ['Plant-based', 'Vegan', 'Vegetarian', 'Pescatarian', 'Flexitarian', 'Dairy-free', 'Mediterranean-style'],
  ingredients: 'Tofu, cabbage, carrots, rice, garlic and vegetable oil.',
  method: 'Standard portion estimate',
  source: 'Illustrative recipe model for one plant-based rice bowl. Tofu and oil portions can vary.',
  confidence: 'Illustrative',
  checked: 'Sample check',
  img: 'tofu',
  x: 85,
  y: 42
}, {
  id: 'breakfast',
  name: 'Silog breakfast plate',
  price: 75,
  p: 21,
  c: 57,
  f: 19,
  low: 17,
  high: 24,
  gate: 'España',
  stall: 'Sample silogan E',
  min: 12,
  from: '06:00',
  until: '11:00 AM',
  cat: 'Breakfast',
  goals: ['Maintain weight', 'Build muscle'],
  portion: 'One egg, a small meat serving and garlic rice',
  allergenFlags: ['Eggs'],
  diets: [],
  ingredients: 'Egg, marinated meat, garlic rice and cooking oil.',
  method: 'Standard portion estimate',
  source: 'Illustrative recipe model. Breakfast serving sizes and meat preparation vary.',
  confidence: 'Illustrative',
  checked: 'Sample check',
  img: 'breakfast',
  x: 60,
  y: 80
}].map(meal => ({ ...meal, campus: 'ust' }));
// Positive matches describe the sample recipe. Keep unverified categories untagged.
export const diets = ['Any diet', 'Plant-based', 'Vegan', 'Vegetarian', 'Pescatarian',
  'Flexitarian', 'Mediterranean-style', 'High-protein', 'Low-carb', 'Keto', 'Paleo',
  'Dairy-free', 'Gluten-free', 'Halal', 'Kosher'];
// Ingredient-based discovery only; these tags do not contribute measured amounts to the diary.
export const mineralSources = {
  Zinc: ['Chicken', 'Egg'],
  Iron: ['Tofu', 'Chicken'],
  Selenium: ['Tuna', 'Egg'],
  Magnesium: ['Tofu']
};
export function mineralIngredient(meal, mineral) {
  const ingredients=meal.ingredients.toLowerCase().split(',').map(i=>i.trim());
  return (mineralSources[mineral] || []).find(source=>ingredients.includes(source.toLowerCase()));
}
export function localGreeting(date = new Date()) {
  const hour = date.getHours();
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
}
export const commonAllergens = [
  'Milk', 'Eggs', 'Fish', 'Crustaceans', 'Molluscs', 'Peanuts', 'Tree nuts',
  'Soy', 'Gluten-containing cereals (including wheat)', 'Sesame', 'Celery',
  'Mustard', 'Lupin', 'Sulphites'
];
export const snack = {
  id: 'packed',
  name: 'Packed merienda',
  price: 0,
  p: 12,
  c: 36,
  f: 8
};
export const food = id => meals.find(m => m.id === id) || snack;
export const entryFood = entry => entry.manual || food(entry.food);
export const energy = m => m.kcal ?? (4 * (m.p + m.c) + 9 * m.f);
export const walkingMetres = meal => meal.min * 75; // Sample distance at 75 metres per minute.
export const sections = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
export const goals = ['Maintain weight', 'Fat loss', 'Bulking', 'Body recomposition'];
export const goalLabel = goal => ({'Build muscle':'Muscle building','Maintain weight':'Maintain weight','Bulking':'Gain weight'}[goal] || goal);
export function goalFit(m, goal) {
  const kcal = energy(m);
  switch (goal) {
    case 'Cutting': return m.low >= 20 && kcal <= 465;
    case 'Bulking': return kcal >= 450;
    case 'Lean bulking': return m.low >= 21 && kcal >= 450;
    case 'Dirty bulking': return kcal >= 480;
    case 'Body recomposition': return m.low >= 20 && m.low / kcal >= 0.045;
    default: return m.goals.includes(goal);
  }
}
export function mealBalance(s, cat) {
  const limit = s.limits?.[cat];
  const spent = totals(cat ? s.entries.filter(e => e.cat === cat) : s.entries).price;
  const allocated = cat ? limit : s.profile.budget;
  return { allocated, spent, left: allocated == null ? null : allocated - spent };
}
export function budgetWarning(s, cat, extra = 0) {
  return [[cat, mealBalance(s,cat)], ['Daily', mealBalance(s)]]
    .filter(([,b]) => b.left != null && b.left < extra)
    .map(([name,b]) => name + ' budget exceeded by ' + money(extra - b.left) + '.').join(' ');
}
export const reminderDefaults = () => ({enabled:false, minutes:60, due:0});
export const routines = [{
  name: 'Upper body strength',
  ex: ['Dumbbell press', 'Seated row', 'Shoulder press'],
  load: [12, 20, 8]
}, {
  name: 'Lower body strength',
  ex: ['Goblet squat', 'Romanian deadlift', 'Standing calf raise'],
  load: [14, 16, 10]
}, {
  name: 'Full body circuit',
  ex: ['Goblet squat', 'Dumbbell press', 'Seated row'],
  load: [12, 10, 16]
}];
export const movements = Object.keys(exercises);
export const defaultFilters = () => ({
  term: '',
  distance: 0,
  cap: 120,
  protein: 0,
  goal: 'Any goal',
  calMin: 0,
  calMax: 900,
  macro: 'Any nutrient',
  cat: 'All meals',
  allergen: '',
  gate: 'All gates',
  hours: 'All sample hours',

  diet: 'Any diet',
  sort: 'Best overall fit',
  saved: false
});
export function discoveryCap(state, category, customCap) {
  if (!category && customCap != null) return customCap;
  const daily = mealBalance(state).left;
  const available = category ? Math.min(daily, mealBalance(state, category).left, customCap ?? Infinity) : daily;
  return Math.max(0, Math.round(available * 100) / 100);
}
export function mealCategory(hours, localHour = new Date().getHours()) {
  const h = !hours || hours === 'All sample hours' ? localHour : Number(hours.split(':')[0]);
  return h < 11 ? 'Breakfast' : h < 15 ? 'Lunch' : h < 17 ? 'Snack' : 'Dinner';
}
export function mealPickFilters(state, term = '') {
  return {
    ...defaultFilters(),
    term: term.trim(),
    cap: discoveryCap(state),
    sort: 'Lowest price'
  };
}
export const seed = () => ({
  day: localDay(),
  firstDay: localDay(),
  history: {},
  steps: 6420,
  profile: {
    name: 'Jerald',
    budget: 250,
    kcal: 2100,
    p: 100,
    c: 260,
    f: 70,
    water: 2000,
    goal: 'Bulking',
    activity: 'Strength training',
    steps: 8000
  },
  limits: {},
  reminder: reminderDefaults(),
  theme: 'light',
  campus: 'ust',
  entries: [{
    id: 'b',
    food: 'breakfast',
    qty: 1,
    cat: 'Breakfast'
  }, {
    id: 'l',
    food: 'tofu',
    qty: 1,
    cat: 'Lunch'
  }, {
    id: 's',
    food: 'packed',
    qty: 1,
    cat: 'Snack'
  }],
  water: 1000,
  saved: [],
  habits: [{
    id: 'h1',
    name: 'Pack my water bottle',
    time: '08:00',
    done: true
  }, {
    id: 'h2',
    name: 'Take a campus walk',
    time: '12:30',
    done: true
  }, {
    id: 'h3',
    name: 'Refill my water bottle',
    time: '16:30',
    done: false
  }],
  planned: null,
  mealTime: '17:00',
  routine: 0,
  trainTime: '17:45',
  active: null,
  workouts: []
});
const key = 'baonfit.interview.v1';
export function read(fallback) {
  let stored;
  try { stored = JSON.parse(localStorage.getItem(key)); } catch { /* Storage is optional. */ }
  const valid = stored && Array.isArray(stored.entries) && stored.profile && Array.isArray(stored.habits);
  const state = valid ? stored : fallback || seed();
  const migration = !state.day;
  if (migration) {
    state.day = state.firstDay = localDay();
    state.history = {};
    state.steps = 6420;
    for (const workout of state.workouts) workout.day = state.day;
  }
  if (['Build muscle','Lean bulking','Dirty bulking'].includes(state.profile.goal)) state.profile.goal='Bulking';
  if (state.profile.goal==='Cutting') state.profile.goal='Fat loss';
  state.theme ??= 'light';
  state.customExercises ??= [];
  state.limits ??= {};
  state.reminder ??= reminderDefaults();
  const rolled = advanceDay(state);
  if (!valid || migration || rolled) save(state);
  return state;
}
export function save(state) {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
export function totals(entries) {
  return entries.reduce((a, e) => {
    const m = entryFood(e);
    for (const k of ['price', 'p', 'c', 'f']) a[k] += m[k] * e.qty;
    a.kcal += energy(m) * e.qty;
    return a;
  }, {
    price: 0,
    p: 0,
    c: 0,
    f: 0,
    kcal: 0
  });
}
export function localDay(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}
export function daysAgo(offset, base = localDay()) {
  const date = new Date(base + 'T12:00:00');
  date.setDate(date.getDate() - offset);
  return date;
}
export function dateLabel(offset, options, base) {
  return daysAgo(offset,base).toLocaleDateString('en-PH',options);
}
const ordinal = key => Date.parse(key+'T00:00:00Z') / 86400000;
export const historyDepth = s => Math.max(13, ordinal(s.day)-ordinal(s.firstDay)+13);
export const todayWorkouts = s => s.workouts.filter(w=>w.day===s.day).length;

export function advanceDay(s, today=localDay()) {
  if (s.day===today) return false;
  s.history[s.day]={
    entries:s.entries, water:s.water, steps:s.steps, budget:s.profile.budget,
    profile:{...s.profile}, workouts:todayWorkouts(s),
    habits:s.habits.filter(h=>h.done).length, habitTotal:s.habits.length,
    completedHabits:s.habits.filter(h=>h.done).map(h=>h.id)
  };
  const previous=s.history[today];
  s.day=today;
  s.entries=previous?.entries || [];
  s.water=previous?.water || 0;
  s.steps=previous?.steps || 0;
  for (const habit of s.habits) habit.done=previous?.completedHabits?.includes(habit.id) || false;
  delete s.history[today];
  if (s.reminder.enabled) s.reminder.due=Date.now()+s.reminder.minutes*60000;
  return true;
}
export function historyDay(s, offset) {
  const key=localDay(daysAgo(offset,s.day));
  if (s.history[key]) return s.history[key];
  const sampleOffset=ordinal(s.firstDay)-ordinal(key);
  if (sampleOffset>0 && sampleOffset<=13) return {...sampleDay(sampleOffset), sample:true};
  return {entries:[],water:0,steps:0,workouts:0,habits:0,habitTotal:0,budget:s.profile.budget,empty:true};
}
function sampleDay(offset) {
  const entries = [{
    id: 'hb',
    food: 'breakfast',
    cat: 'Breakfast',
    qty: 1
  }, {
    id: 'hl',
    food: offset % 2 ? 'adobo' : 'tuna',
    cat: 'Lunch',
    qty: 1
  }, {
    id: 'hd',
    food: offset % 3 ? 'tofu' : 'inasal',
    cat: 'Dinner',
    qty: offset % 3 ? 1 : 1.5
  }, {
    id: 'hs',
    food: 'packed',
    cat: 'Snack',
    qty: offset % 2 ? 1 : 2
  }];
  return {
    entries,
    water: [1500, 2000, 1750, 2000, 1250, 1750, 2000][(offset - 1) % 7],
    steps: [6210, 8730, 7800, 9430, 6940, 8100, 7230][(offset - 1) % 7],
    workouts: offset % 2 ? 0 : 1,
    habits: offset % 3 ? 3 : 2,
    habitTotal: 3,
    budget: 250
  };
}
export const money = n => '₱' + Number(n.toFixed(2)).toLocaleString('en-PH', {
  maximumFractionDigits: 2
});
export const num = n => Math.round(n).toLocaleString('en-PH');
export const timeText = t => {
  const [h, m] = t.split(':').map(Number);
  return (h % 12 || 12) + ':' + String(m).padStart(2, '0') + ' ' + (h < 12 ? 'AM' : 'PM');
};
export const percent = (a, b) => Math.max(0, Math.min(100, Math.round(100 * a / b) || 0));
export const uid = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[c]);
export const servingTimes = ['All sample hours', ...Array.from({length: 14}, (_,i) =>
  String(i+6).padStart(2,'0') + ':00')];
export function servingAt(m, time, walk = 0) {
  const [clock, period] = m.until.split(' '),
    [h, min] = clock.split(':').map(Number);
  const cutoff = (h % 12 + (period === 'PM' ? 12 : 0)) * 60 + min;
  const [hour, minute] = time.split(':').map(Number);
  const [openHour, openMinute] = m.from.split(':').map(Number);
  const arrival = hour * 60 + minute + walk;
  return arrival >= openHour * 60 + openMinute && arrival <= cutoff;
}
export function matches(state, filters) {
  const q = filters;
  const remaining = state.profile.budget - totals(state.entries).price;
  function eligible(m) {
    if (m.campus !== (state.campus || 'ust')) return false;
    const term = (q.term || '').trim().toLowerCase();
    if (term && ![m.name,m.ingredients,m.stall,m.gate].some(value => value.toLowerCase().includes(term))) return false;
    if (q.distance && walkingMetres(m) > q.distance) return false;
    const cost = m.price;
    const protein = m.low;
    const calories = energy(m);
    if (cost > q.cap || protein < q.protein || calories < q.calMin || calories > q.calMax) return false;
    if (q.hours !== 'All sample hours' && !servingAt(m, q.hours, m.min)) return false;
    if (q.goal !== 'Any goal' && !goalFit(m, q.goal)) return false;
    if (q.gate !== 'All gates' && m.gate !== q.gate) return false;
    if (q.cat !== 'All meals' && m.cat !== q.cat) return false;
    if (Object.hasOwn(mineralSources,q.macro) && !mineralIngredient(m,q.macro)) return false;
    if (q.macro === 'Fewer carbs' && m.c > 50) return false;
    if (q.macro === 'Lower fat' && m.f > 14) return false;
    if (q.macro === 'More protein' && protein < 20) return false;
    if (q.diet !== 'Any diet' && !m.diets.includes(q.diet)) return false;
    if (q.allergen && (!m.allergenFlags || m.allergenFlags.includes(q.allergen))) return false;
    return !q.saved || state.saved.includes(m.id);
  }
  function fit(m) {
    const withinBudget = m.price <= remaining ? 5 : 0;
    const goalMatch = goalFit(m, state.profile.goal) ? 2 : 0;
    const walkMatch = m.min <= 10 ? 1 : 0;
    return withinBudget + goalMatch + walkMatch + m.low / m.price;
  }
  const sorters = {
    'Lowest price': (a, b) => a.price - b.price || a.min - b.min,
    'Highest protein': (a, b) => b.low - a.low,
    'Best protein value': (a, b) => a.price / a.low - b.price / b.low,
    'Nearest location': (a, b) => a.min - b.min,
    'Best overall fit': (a, b) => fit(b) - fit(a)
  };
  return meals.filter(eligible).sort(sorters[q.sort]);
}
