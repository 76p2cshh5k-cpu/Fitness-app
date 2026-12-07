import {localGreeting} from './model.js';
import {dateLabel,todayWorkouts} from './model.js';
import {campusFor} from './campuses.js';
import { icon } from './icons.js';
import { money, num, percent, esc, totals, energy, timeText, routines, matches, mealPickFilters } from './model.js';
const navItems = [['today', 'Today'], ['discover', 'Discover'], ['nutrition', 'Nutrition'], ['train', 'Train'], ['plan', 'Plan'], ['calculate', 'Calculate']];
const mark = `<img class="mark" src="assets/mark.svg" width="34" height="34" alt="">`;
const brand = `${mark}<span class="wordmark">Tracked</span>`;
const nav = (page, mobile = false) => navItems.map(([id, name]) => `<a href="#${id}" class="nav-item ${id === page ? 'selected' : ''}" ${id === page ? 'aria-current="page"' : ''}>${icon(id, mobile ? 21 : 17)}<span>${name}</span></a>`).join('');
function header(page, s) {
  return `<div class="header-inner"><a class="brand" href="#today" aria-label="Tracked home">${brand}</a><nav class="desktop-nav" aria-label="Main navigation">${nav(page)}</nav><div class="header-end"><button class="where" data-act="location" aria-label="Change search area">${icon('pin', 16)} ${campusFor(s.campus).label}</button><button class="avatar" data-act="settings" aria-label="Open profile and settings">${esc((s.profile.name.trim()[0] || 'J').toUpperCase())}</button></div></div>`;
}
const btn = (label, act, ic = '', style = 'btn', attrs = '') => `<button type="button" class="${style}" data-act="${act}" ${attrs}>${ic ? icon(ic, 17) : ''}${label}</button>`;
const ib = (label, act, ic, attrs = '') => `<button type="button" class="iconbtn" data-act="${act}" aria-label="${esc(label)}" title="${esc(label)}" ${attrs}>${icon(ic, 18)}</button>`;
const link = (label, to, cls = 'link', ic = 'right') => `<a class="${cls}" href="#${to}">${label}${icon(ic, 16)}</a>`;
const title = (name, sub = '', action = '') => `<div class="page-head"><div><h1>${name}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${action}</div>`;
const heading = (name, action = '', sub = '') => `<div class="section-head"><div><h2>${name}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${action}</div>`;
const options = (items, current) => items.map(i => `<option${String(i) === String(current) ? ' selected' : ''}>${esc(i)}</option>`).join('');
const bar = (value, goal, cls = '') => `<span class="bar ${cls}" aria-hidden="true"><i style="--fill:${percent(value, goal)}%"></i></span>`;
const photo = (m, cls = '', loading = 'lazy') => `<img class="${cls}" src="assets/food/${m.img}.webp" loading="${loading}" alt="Illustrative ${esc(m.name.toLowerCase())}">`;
export const logButton = m => btn('Log 1 serving','quick-log','plus','btn quiet quick-log',`data-id="${m.id}" aria-label="Log 1 serving of ${esc(m.name)}"`);
function card(m, s, {quickLog = false, compact = false} = {}) {
  const saved = s.saved.includes(m.id);
  const hours = `${timeText(m.from)}–${m.until}`;
  return `<article class="meal-card">
    <button data-act="meal" data-id="${m.id}" aria-label="View ${esc(m.name)}" aria-description="${money(m.price)} per serving${compact ? '' : `, estimated ${m.low} to ${m.high} grams protein, ${m.min} minute walk, sample hours ${hours}`}." class="card-click">
      <div class="card-image">${photo(m)}</div>
      <div class="card-body"><div class="pick-title"><h3>${esc(m.name)}</h3><span class="price">${money(m.price)}</span></div>
        ${compact ? '' : `<div class="food-stats"><span>Est. ${m.low}–${m.high} g protein</span><span>${m.min} min walk</span></div>
        <p class="card-source">${esc(m.stall)} · ${m.gate} · ~${energy(m)} kcal</p>`}
      </div>
    </button>
    <button class="save-btn ${saved ? 'is-saved' : ''}" data-act="save" data-id="${m.id}" aria-pressed="${saved}" aria-label="${saved ? 'Unsave' : 'Save'} ${esc(m.name)}">${icon('bookmark', 18)}</button>
    ${quickLog ? logButton(m) : ''}
  </article>`;
}
const macroList = (t, p, showProteinBalance = false) => ['p', 'c', 'f'].map((k, i) => `<div class="macro-line"><div><span>${['Protein', 'Carbs', 'Fat'][i]}</span><b>${num(t[k])}<small> / ${p[k]} g</small></b></div>${bar(t[k], p[k], ['protein', 'carb', 'fat'][i])}${showProteinBalance && k === 'p' ? `<small class="nutrition-balance">${remainder(p.p - t.p, ' g')}</small>` : ''}</div>`).join('');
function ring(t, p, unit = 'kcal eaten') {
  const fill = percent(t.kcal, p.kcal);
  return `<div class="ring" style="--progress:${fill}%"><span>${icon('fire', 20)}<b>${num(t.kcal)}</b><small>${unit}</small></span></div>`;
}
const remainder = (value, unit = '') => value >= 0 ? `${num(value)}${unit} left` : `${num(-value)}${unit} over`;
function nutritionCard(t, p) {
  return `<section class="nutrition-card">
    <div class="panel-label"><h2>Daily Nutrition</h2>${link('Diary', 'nutrition', 'link')}</div>
    <div class="nutrition-flex">
      <div class="nutrition-energy">${ring(t,p,'kcal')}<small class="nutrition-balance">${remainder(p.kcal - t.kcal, ' kcal')}<br>${num(p.kcal)} kcal goal</small></div>
      <div class="macro-list">${macroList(t,p,true)}</div>
    </div>
  </section>`;
}
export function mealPickResults(s, search) {
  const filters = mealPickFilters(s, search);
  const picks = matches(s, filters).slice(0, 3);
  const discover = 'discover?' + new URLSearchParams({from:'today', q:filters.term});
  if (!picks.length) {
    return `<div class="empty"><h3>${filters.term ? 'No meals match your search' : `No meals within ${money(filters.cap)}`}</h3>
      ${filters.term ? `<p>Try another meal or stall name, or adjust your ${money(filters.cap)} budget in Discover.</p>` : ''}
      ${link('Browse meals', discover)}</div>`;
  }
  return `<div class="meal-grid">${picks.map(meal => card(meal,s,{compact:true})).join('')}</div>
    <div class="picks-actions">${link('See all matches', discover)}</div>`;
}
function mealPicks(s, search, left) {
  const campus = campusFor(s.campus);
  const area = campus.id === 'other' ? 'your selected area' : campus.label;
  const budget = `<button type="button" class="picks-budget ${left<0?'over-limit':''}" data-act="budgets">
    ${icon('wallet',19)}<span><small>Daily food budget</small><strong>${money(Math.abs(left))} ${left<0?'over':'left'}</strong></span>${icon('next',14)}</button>`;
  return `<section class="meal-section">
    ${heading(`Meals near ${esc(area)}`, budget, campus.listed || campus.id === 'other' ? '' : campus.name)}
    ${campus.listed ? `<label class="field today-search">Search food<input id="today-meal-search" type="search" value="${esc(search)}" placeholder="Meal, ingredient or stall" aria-controls="today-meal-results"></label>
    <div id="today-meal-results" aria-live="polite">${mealPickResults(s,search)}</div>` :
    `<div class="empty"><h3>No meal listings in this area</h3><p>Sample meals are available near UST.</p>${btn('Change area','location','pin','btn quiet')}</div>`}
  </section>`;
}
function home(s, search) {
  const t = totals(s.entries), p = s.profile;
  const done = s.habits.filter(h => h.done).length;
  return title(`<span id="local-greeting">${localGreeting()}</span>, ${esc(p.name)}.`, dateLabel(0,{weekday:'long',day:'numeric',month:'long',year:'numeric'}), link('View progress', 'progress', 'btn quiet', 'progress'))
    + nutritionCard(t,p) + mealPicks(s,search,p.budget-t.price)
    + `${s.setupStatus?'':`<section class="profile-invite"><h2>Set up your profile</h2>${btn('Set up','profile','','btn quiet')}${btn('Skip for now','skip-setup','','textbtn')}</section>`}<section>${heading('The rest of your day', link('Open plan', 'plan'))}<div class="support-grid"><article class="support"><div class="panel-label"><h3>${icon('drop')} Hydration</h3>${btn('+250 mL', 'water', '', 'smallbtn')}</div><strong>${num(s.water)} <small>/ ${num(p.water)} mL</small></strong>${bar(s.water, p.water)}${btn('Water settings','hydration','clock','textbtn water-settings')}</article><article class="support"><div class="panel-label"><h3>${icon('steps')} Campus steps</h3>${link('Activity', 'activity', 'link', 'upRight')}</div><strong>${num(s.steps)} <small>/ ${num(p.steps)} steps</small></strong>${bar(s.steps, p.steps)}<small>Simulated activity</small></article><article class="support"><div class="panel-label"><h3>${icon('train')} Training</h3>${btn(s.active ? 'Resume' : 'Start', 'home-workout', 'play', 'textbtn')}</div><b>${routines[s.routine].name}</b><small>${todayWorkouts(s) ? todayWorkouts(s) + ' session(s) recorded today' : timeText(s.trainTime) + ' scheduled'} · ${done}/${s.habits.length} habits done</small></article></div></section>`;
}
export { nav, header, brand, btn, ib, link, title, heading, options, bar, photo, card, ring, macroList, remainder, home };
