import {campusFor} from './campuses.js';
import {mealBalance} from './model.js';
import { icon } from './icons.js';
import { money, num, percent, esc, totals, energy, food, timeText, routines, matches, defaultFilters } from './model.js';
const navItems = [['today', 'Today'], ['discover', 'Discover'], ['nutrition', 'Nutrition'], ['train', 'Train'], ['plan', 'Plan'], ['calculate', 'Calculate']];
const mark = `<img class="mark" src="assets/mark.svg" width="34" height="34" alt="">`;
const brand = `${mark}<span class="wordmark">Repast</span>`;
const nav = (page, mobile = false) => navItems.map(([id, name]) => `<a href="#${id}" class="nav-item ${id === page ? 'selected' : ''}" ${id === page ? 'aria-current="page"' : ''}>${icon(id, mobile ? 21 : 17)}<span>${name}</span></a>`).join('');
function header(page, s) {
  return `<div class="header-inner"><a class="brand" href="#today" aria-label="Repast home">${brand}</a><nav class="desktop-nav" aria-label="Main navigation">${nav(page)}</nav><div class="header-end"><button class="where" data-act="location" aria-label="Change search area">${icon('pin', 16)} ${campusFor(s.campus).label}</button><button class="avatar" data-act="settings" aria-label="Open profile and settings">${esc((s.profile.name.trim()[0] || 'J').toUpperCase())}</button></div></div>`;
}
const btn = (label, act, ic = '', style = 'btn', attrs = '') => `<button type="button" class="${style}" data-act="${act}" ${attrs}>${ic ? icon(ic, 17) : ''}${label}</button>`;
const ib = (label, act, ic, attrs = '') => `<button type="button" class="iconbtn" data-act="${act}" aria-label="${esc(label)}" title="${esc(label)}" ${attrs}>${icon(ic, 18)}</button>`;
const link = (label, to, cls = 'link', ic = 'right') => `<a class="${cls}" href="#${to}">${label}${icon(ic, 16)}</a>`;
const title = (name, sub = '', action = '') => `<div class="page-head"><div><h1>${name}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${action}</div>`;
const heading = (name, action = '', sub = '') => `<div class="section-head"><div><h2>${name}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${action}</div>`;
const options = (items, current) => items.map(i => `<option${String(i) === String(current) ? ' selected' : ''}>${esc(i)}</option>`).join('');
const bar = (value, goal, cls = '') => `<span class="bar ${cls}" aria-hidden="true"><i style="--fill:${percent(value, goal)}%"></i></span>`;
const photo = (m, cls = '', loading = 'lazy') => `<img class="${cls}" src="assets/food/${m.img}.webp" loading="${loading}" alt="Illustrative ${esc(m.name.toLowerCase())}">`;
function card(m, s, qty = 1) {
  const saved = s.saved.includes(m.id);
  return `<article class="meal-card"><button data-act="meal" data-id="${m.id}" aria-label="View ${m.name}" aria-description="${money(m.price * qty)} for ${qty} serving(s), ${m.low * qty} to ${m.high * qty} grams protein, ${m.min} minute walk, serving until ${m.until}." class="card-click"><div class="card-image">${photo(m, '', 'eager')}<span class="price">${money(m.price * qty)}</span></div><div class="card-body"><span class="card-location">${icon('pin', 13)} ${m.gate} <i>·</i> ${m.min} min walk</span><h3>${m.name}</h3><div class="food-stats"><span>${icon('protein', 15)} Est. ${m.low * qty}–${m.high * qty} g protein</span><span>${icon('fire', 15)} ~${energy(m) * qty} kcal</span></div><p class="card-source">${qty} ${m.cat === 'Rice bowl' ? 'bowl' : 'plate'}${qty > 1 ? 's' : ''} · ${m.stall} · Until ${m.until}</p></div></button><button class="save-btn ${saved ? 'is-saved' : ''}" data-act="save" data-id="${m.id}" aria-pressed="${saved}" aria-label="${saved ? 'Unsave' : 'Save'} ${m.name}">${icon('bookmark', 18)}</button></article>`;
}
const macroList = (t, p) => ['p', 'c', 'f'].map((k, i) => `<div class="macro-line"><div><span>${['Protein', 'Carbs', 'Fat'][i]}</span><b>${num(t[k])}<small> / ${p[k]} g</small></b></div>${bar(t[k], p[k], ['protein', 'carb', 'fat'][i])}</div>`).join('');
function ring(t, p) {
  const fill = percent(t.kcal, p.kcal);
  return `<div class="ring" style="--progress:${fill}%"><span>${icon('fire', 20)}<b>${num(t.kcal)}</b><small>kcal eaten</small></span></div>`;
}
const remainder = (value, unit = '') => value >= 0 ? `${num(value)}${unit} left` : `${num(-value)}${unit} over`;
function allocationSummary(s) {
  const cats=Object.keys(s.limits);
  if (!cats.length) return '';
  return `<div class="meal-balances">${cats.map(cat=>{
    const b=mealBalance(s,cat);
    return `<button data-act="budgets" class="${b.left<0?'over-limit':''}"><span>${cat} · ${money(b.allocated)}</span><b>${money(Math.abs(b.left))} ${b.left<0?'over':'left'}</b></button>`;
  }).join('')}</div>`;
}
function nutritionCard(s) {
  const t = totals(s.entries),
    p = s.profile;
  return `<section class="nutrition-card"><div class="panel-label"><h2>Daily nutrition</h2>${link('Diary', 'nutrition', 'link')}</div><div class="nutrition-flex">${ring(t, p)}<div class="macro-list">${macroList(t, p)}</div></div><p class="cal-note">${remainder(p.kcal - t.kcal, ' kcal')} of ${num(p.kcal)} kcal <span>·</span> ${remainder(p.p - t.p, ' g')} protein</p><button class="budget-row ${t.price>p.budget?'over-limit':''}" data-act="budgets"><span class="wallet-icon">${icon('wallet', 20)}</span><div><span>Food budget ${icon('next',12)}</span><small>${money(t.price)} of ${money(p.budget)} spent</small>${bar(t.price,p.budget,'fat')}</div><strong>${money(Math.abs(p.budget - t.price))}<small>${p.budget >= t.price ? 'left' : 'over'}</small></strong></button>${allocationSummary(s)}</section>`;
}
function hero(s) {
  return `<section class="hero"><img class="hero-photo" src="assets/food/inasal.webp" alt="Illustrative grilled chicken inasal with garlic rice and calamansi" fetchpriority="high"><div class="hero-shade"></div><div class="hero-copy"><div class="hero-feature">${icon('discover', 18)} Fuel Optimizer</div><h2>Good food.<br><em>Within budget.</em></h2><p>Find nearby Filipino meals that fit your baon and protein goal.</p>${link('Discover meals', 'discover', 'btn hero-btn')}</div><span class="hero-caption">Chicken inasal</span></section>`;
}
function home(s, quick) {
  const t = totals(s.entries),
    p = s.profile;
  const done = s.habits.filter(h => h.done).length;
  const all = matches(s, {
    ...defaultFilters(),
    cap: Math.max(0, p.budget - t.price),
    protein: quick === 'protein' ? 20 : 0,
    diet: quick === 'plants' ? 'Plant-based' : 'Any diet'
  }).slice(0, 3);
  return title(`Good afternoon, ${esc(p.name)}.`, `Monday, 30 November 2026`, link('View progress', 'progress', 'btn quiet', 'progress')) + `<div class="home-overview">${hero(s)}${nutritionCard(s)}</div>${campusFor(s.campus).listed ? `<section class="meal-section">${heading('Meals near Dapitan', link('View all', 'discover'), 'Whole-plate picks within your remaining food budget.')}<div class="chips" aria-label="Recommendation filters">${[['all', 'For you'], ['protein', 'High protein'], ['plants', 'Plant-based']].map(([v, l]) => btn(l, 'quick-filter', v === 'all' ? 'discover' : v === 'protein' ? 'protein' : 'leaf', 'chip ' + (quick === v ? 'on' : ''), `data-val="${v}" aria-pressed="${quick === v}"`)).join('')}</div><div class="meal-grid">${all.length ? all.map(m => card(m, s)).join('') : `<div class="empty"><h3>No picks within this budget</h3>${link('Adjust your search', 'discover')}</div>`}</div><p class="fine">Illustrative photos, stalls and prices. Nutrition values are estimates. Walks start at UST Dapitan gate.</p></section>` : `<section class="meal-section">${heading('Campus meals',link('Change area','discover'))}<p>Meal listings are currently available around UST. Selected area: ${campusFor(s.campus).label}.</p></section>`}` + `<section>${heading('The rest of your day', link('Open plan', 'plan'))}<div class="support-grid"><article class="support"><div class="panel-label"><h3>${icon('drop')} Hydration</h3>${btn('+250 mL', 'water', '', 'smallbtn')}</div><strong>${num(s.water)} <small>/ ${num(p.water)} mL</small></strong>${bar(s.water, p.water)}${btn('Water settings','hydration','clock','textbtn water-settings')}</article><article class="support"><div class="panel-label"><h3>${icon('steps')} Campus steps</h3>${link('Activity', 'activity', 'link', 'upRight')}</div><strong>6,420 <small>/ ${num(p.steps)} steps</small></strong>${bar(6420, p.steps)}<small>Simulated activity</small></article><article class="support"><div class="panel-label"><h3>${icon('train')} Training</h3>${btn(s.active ? 'Resume' : 'Start', 'home-workout', 'play', 'textbtn')}</div><b>${routines[s.routine].name}</b><small>${s.workouts.length ? s.workouts.length + ' session(s) recorded today' : timeText(s.trainTime) + ' scheduled'} · ${done}/${s.habits.length} habits done</small></article></div></section>`;
}
export { nav, header, brand, btn, ib, link, title, heading, options, bar, photo, card, ring, macroList, remainder, home };
