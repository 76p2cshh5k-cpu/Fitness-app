import {discoveryCap,mineralSources,entryFood,walkingMetres} from './model.js';
import {campusFor} from './campuses.js';
import {goalOptions,balanceText} from './preferences.js';
import {commonAllergens,diets,mealBalance} from './model.js';
import { icon } from './icons.js';
import { meals, money, num, percent, esc, totals, energy, food, goals, sections, matches, servingAt, servingTimes, timeText, historyDepth, historyDay, dateLabel } from './model.js';
import { logButton, btn, ib, link, title, heading, options, bar, photo, card, ring, macroList, remainder } from './ui.js';
const field = (label, key, values, selected) => `<label class="field">${label}<select data-filter="${key}">${options(values, selected)}</select></label>`;
function goalHint(goal) {
  const hints={'Cutting':'At least 20 g estimated protein and up to 465 kcal per serving.','Bulking':'At least 450 kcal per serving.','Lean bulking':'At least 450 kcal and 21 g estimated protein per serving.','Dirty bulking':'Higher-energy plates with at least 480 kcal per serving.','Body recomposition':'At least 20 g protein per serving and 4.5 g per 100 kcal.'};
  return `<div id="goal-hint">${hints[goal]?`<p class="fine">Sample meal match · ${hints[goal]}</p>`:''}</div>`;
}
function timeField(current) {
  return `<select class="time-picker" aria-label="Serving time including walk from gate" data-filter="hours">${servingTimes.map((v,i)=>
    `<option value="${v}"${v===current?' selected':''}>${i?'Sample '+timeText(v):v}</option>`).join('')}</select>`;
}
function discovery(s, u) {
  const q = u.filters,
    left = s.profile.budget - totals(s.entries).price;
  const campus=campusFor(s.campus);
  const areaButton=btn((campus.listed?'UST · Dapitan gate':campus.label)+icon('down',14),'location','pin','area-picker','aria-label="Change search area, '+campus.name+'"') ;
  const context=`<div class="search-context">${areaButton}${campus.listed?timeField(q.hours):'<span>Search area</span>'}</div>`;
  if (!campus.listed) return title('Find a meal', '')+
    `<section class="search-panel">${context}<div class="coverage-empty"><h2>No listings in this area yet</h2><p>UST is the only campus with sample meals.</p>${btn('Browse UST meals','select-campus','discover','btn primary','data-id="ust"')}</div></section>`;
  return title('Meals near Dapitan', '', btn('Saved', 'saved-filter', 'bookmark', 'btn quiet ' + (q.saved ? 'active' : ''), `aria-pressed="${q.saved}"`)) + `<section class="search-panel">${context}
  <div class="discovery-controls">
    <input class="discover-search" aria-label="Search food" type="search" data-filter="term" value="${esc(q.term)}" placeholder="Meal, ingredient or stall">
    <div class="discovery-primary">
      <button data-act="edit-cap" aria-expanded="${!!u.editCap}"><span>${u.budgetCat || 'Budget'}</span><strong id="cap-value">${money(q.cap)}</strong>${icon('down',14)}</button>
      <label>Min protein<select aria-label="Minimum protein" data-filter="protein">${[0,10,15,20,25,30,35].map(v=>`<option value="${v}"${q.protein===v?' selected':''}>${v?v+' g+':'Any'}</option>`).join('')}</select></label>
      <label>Max walk<select aria-label="Walk from Dapitan" data-filter="distance">${[0,5,10,15].map(minutes=>{
        const distance=walkingMetres({min:minutes});
        return `<option value="${distance}"${q.distance===distance?' selected':''}>${minutes?minutes+' min':'Any'}</option>`;
      }).join('')}</select></label>
    </div>
  </div>
  ${u.editCap?`<div class="budget-tools"><label class="field range-field">Meal budget
    <input type="range" min="0" max="${u.budgetCat?discoveryCap(s,u.budgetCat):Math.max(200,q.cap,left)}" step="${Number.isInteger(q.cap)?1:0.01}" value="${q.cap}" data-filter="cap">
    <small class="cap-balance ${left<0?'over-limit':''}">${money(s.profile.budget-left)} spent · ${money(Math.abs(left))} ${left>=0?'left in your daily budget':'over your daily budget'}</small></label>
    ${Object.keys(s.limits).length?`<label class="field">Use budget<select id="budget-category"><option value="">Daily food budget</option>${sections.filter(cat=>s.limits[cat]!=null).map(cat=>`<option value="${cat}" ${u.budgetCat===cat?'selected':''}>${cat} · ${balanceText(mealBalance(s,cat).left)}</option>`).join('')}</select></label>`:''}${btn('Meal budgets','budgets','wallet','textbtn')}</div>`:''}
  ${goalHint(q.goal)}<div class="filter-foot">${btn(u.more ? 'Fewer filters' : 'More filters', 'more', 'sliders', 'textbtn', `aria-expanded="${u.more}"`)}${btn('Reset filters', 'reset-filters', '', 'textbtn')}</div>${u.more ? `<div class="extra-filters">
 <label class="field">Fitness goal<select data-filter="goal">${goalOptions(['Any goal', ...goals],q.goal)}</select></label><label class="field">Minimum kcal<input type="number" min="0" max="2000" data-filter="calMin" value="${q.calMin}"></label><label class="field">Maximum kcal<input type="number" min="0" max="2500" data-filter="calMax" value="${q.calMax}"></label>
 <label class="field">Nutrients<select data-filter="macro"><option>Any nutrient</option><optgroup label="Macronutrients">${options(['Lower fat','More protein','Fewer carbs'],q.macro)}</optgroup><optgroup label="Minerals · ingredient sources">${options(Object.keys(mineralSources),q.macro)}</optgroup></select></label>${field('Meal category', 'cat', ['All meals', 'Rice bowl', 'Rice plate', 'Breakfast'], q.cat)}<label class="field">Allergens<select data-filter="allergen"><option value="">No exclusion</option>${commonAllergens.map(a=>`<option value="${esc(a)}"${q.allergen===a?' selected':''}>Exclude ${esc(a)}</option>`).join('')}</select></label>${field('Stall area', 'gate', ['All gates', 'Dapitan', 'P. Noval', 'Lacson', 'España'], q.gate)}${field('Diet', 'diet', diets, q.diet)}</div>` : ''}</section><div id="results">${results(s, u)}</div>`;
}
function mapView(ms, qty) {
  return `<div class="sim-map"><svg viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="blocks" width="51" height="43" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><rect width="51" height="43" fill="#f7f4e7"/><rect x="3" y="3" width="44" height="36" rx="3" fill="#dedfd0"/></pattern></defs><rect width="600" height="300" fill="url(#blocks)"/><path d="m115 103 305-57 51 153-311 69z" fill="#cbdfbb" stroke="#faf8ea" stroke-width="14"/><path d="m63 0 87 300M402 0l98 300M0 105 600 5M0 282 600 170" stroke="#fff9df" stroke-width="11" fill="none"/></svg><span class="map-campus">UST campus</span>${ms.map(m => `<button style="left:${m.x}%;top:${m.y}%" data-act="meal" data-id="${m.id}" aria-label="View ${m.name}, ${money(m.price * qty)}">${money(m.price * qty)}</button>`).join('')}</div><p class="fine">Illustrative map and walking times from Dapitan gate.</p><div class="map-list">${ms.map(m => `<div class="map-result"><button class="list-row" data-act="meal" data-id="${m.id}"><span>${esc(m.name)}<small>Est. ${m.low * qty}–${m.high * qty} g protein · ${m.min} min walk · ${m.gate}</small></span><b>${money(m.price * qty)}</b>${icon('next', 16)}</button>${logButton(m)}</div>`).join('')}</div>`;
}
function results(s, u) {
  const ms = matches(s, u.filters);
  return `${Object.hasOwn(mineralSources,u.filters.macro)?`<p class="fine">Matches sample recipes containing ${mineralSources[u.filters.macro].join(' or ').toLowerCase()}, sources of ${u.filters.macro.toLowerCase()}. Amount per serving is unavailable.</p>` : ''}${u.filters.allergen?`<p class="fine" role="status">Excluding ${esc(u.filters.allergen.toLowerCase())} flagged in sample recipes. Confirm ingredients and cross-contact with the vendor.</p>`:''}<div class="results-tools"><h2 aria-live="polite">${ms.length} ${u.filters.saved ? 'saved ' : ''}${ms.length === 1 ? 'meal' : 'meals'}</h2><div class="sort-tools"><label class="sort-label"><span>Sort by</span><select aria-label="Sort meals" data-filter="sort">${options(['Best overall fit', 'Lowest price', 'Highest protein', 'Best protein value', 'Nearest location'], u.filters.sort)}</select></label><div class="seg">${[['list', 'List'], ['map', 'Map']].map(([v, l]) => btn(l, 'view', v, 'segment ' + (u.map === v ? 'active' : ''), `data-val="${v}" aria-pressed="${u.map === v}"`)).join('')}</div></div></div>${ms.length ? u.map === 'map' ? mapView(ms, 1) : `<div class="meal-grid">${ms.map(m => card(m, s, {quickLog:true})).join('')}</div>` : `<div class="empty">${icon('discover', 34)}<h3>${u.filters.saved ? 'No saved meals match' : 'No meals match yet'}</h3><p>${u.filters.diet==='Any diet'?`No sample meals fit your filters and ${money(u.filters.cap)} cap. Try widening your walk or changing a filter.`:`No sample recipe is tagged ${esc(u.filters.diet)} within these filters.`}</p>${!u.budgetCat && u.filters.cap < 100 ? btn('Try a ₱100 cap', 'cap100') : ' '}${btn('Clear filters', 'reset-filters', '', 'btn quiet')}</div>`}<p class="fine">Illustrative listings and walk-in prices. Protein filters use the lower estimate. Check the sample serving cutoff before planning a stop.</p>`;
}
function mealSheet(s, u) {
  const m = food(u.meal),
    q = u.qty,
    p = s.profile,
    t = totals(s.entries),
    left = p.budget - t.price - m.price * q,
    remain = p.p - t.p - m.p * q;
  return `<div class="sheet-photo">${photo(m, '', 'eager')}${ib('Close meal details', 'close', 'close')}${btn(s.saved.includes(m.id) ? 'Saved' : 'Save', 'save', 'bookmark', 'photo-save', `data-id="${m.id}" aria-pressed="${s.saved.includes(m.id)}"`)}</div>
 <div class="sheet-content"><div class="detail-location">${icon('pin', 15)} ${m.gate} · ${m.min} min walk from UST Dapitan gate</div><h2 id="sheet-title">${m.name}</h2><div class="detail-cost"><strong>${money(m.price * q)}</strong><span>whole ${q === 1 ? 'serving' : 'order'} · ${money(m.price)} per serving</span></div>
 <div class="metric-strip"><div><small>Energy</small><b>~${num(energy(m) * q)} <small>kcal</small></b></div><div><small>Protein</small><b>${+(m.low * q).toFixed(1)}–${+(m.high * q).toFixed(1)} <small>g</small></b></div><div><small>Carbs</small><b>~${num(m.c * q)} <small>g</small></b></div><div><small>Fat</small><b>~${num(m.f * q)} <small>g</small></b></div></div>
 <p class="fine">Sample hours · ${timeText(m.from)}–${m.until}</p>
 <h3>What’s on the plate</h3><p>${m.portion}. ${m.ingredients}</p><div class="quantity-row"><div><b>Servings</b><small>Adjust in half portions</small></div><div class="stepper">${btn('', 'qty-minus', 'minus', '', `aria-label="Decrease servings" ${q <= .5 ? 'disabled' : ''}`)}<output>${q}</output>${btn('', 'qty-plus', 'plus', '', `aria-label="Increase servings" ${q >= 8 ? 'disabled' : ''}`)}</div></div>
 <p class="fit-note">${icon(left >= 0 ? 'wallet' : 'info', 17)} ${money(Math.abs(left))} ${left >= 0 ? 'would remain' : 'over budget'} · ${remain >= 0 ? num(remain) + ' g protein still to go' : 'Protein target reached'} after logging ${num(m.p * q)} g estimated protein.</p>
 ${!servingAt(m, s.mealTime) ? '<p class="fine">Your planned stop falls outside the sample serving hours. Adjust the stop time in Plan.</p>' : ''}<label class="field">Diary category<select id="meal-cat">${options(sections, u.cat)}</select></label><p id="meal-limit-note" class="fine">${s.limits[u.cat]!=null?u.cat+' after logging · '+balanceText(mealBalance(s,u.cat).left-m.price*q):''}</p>
 <details class="source-details"${u.sourceOpen ? ' open' : ''}><summary>Portion, source &amp; stall details</summary><p><b>${m.method} · ${m.confidence} confidence.</b> ${m.source} The diary uses one rounded representative macro estimate per serving.</p><p>Sodium ${m.sodium ? m.sodium.map(n => num(n * q)).join('–') + ' mg estimated' : 'unavailable'}. Other micronutrients unavailable.</p><p>${m.stall}, ${m.gate}. Simulated walk of ${m.min} min (about ${num(walkingMetres(m))} m). Sample check: ${m.checked}.</p><p>${money(Math.round(m.price / m.low * 10) / 10)} per gram of protein using the low estimate. Prices, portions and photos are illustrative.</p></details></div>
 <div class="sheet-actions">${btn('Plan a stop', 'plan-meal', 'plan', 'btn quiet', !servingAt(m, s.mealTime) ? 'disabled title="Change the stop time in Plan to fit the serving window."' : '')}${btn('Log meal', 'log', 'plus', 'btn primary')}</div>`;
}
function diary(s, u) {
  const off = u.day,
    rec = off ? historyDay(s,off) : s,
    t = totals(rec.entries),
    p = rec.profile || s.profile;
  const sodiumEntries = rec.entries.filter(e => entryFood(e).sodium);
  const knownSodium = sodiumEntries.reduce((a, e) => a.map((v, i) => v + entryFood(e).sodium[i] * e.qty), [0, 0]);
  return title('Nutrition diary', off ? (rec.sample?'Illustrative historical record.':rec.empty?'No entries recorded.':'Saved daily record.') : 'Every logged serving counts toward your nutrition and baon.', link('Log a meal', 'discover', 'btn primary', 'plus')) + `<div class="day-control">${ib('Previous day', 'day-prev', 'back', off >= historyDepth(s) ? 'disabled' : '')}<b>${off ? dateLabel(off, {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  }) : 'Today · '+dateLabel(0,{weekday:'long',day:'numeric',month:'short'})}</b>${ib('Next day', 'day-next', 'next', off === 0 ? 'disabled' : '')}</div>
 <div class="diary-overview"><section class="surface"><h2>Daily intake</h2><div class="nutrition-flex">${ring(t, p)}<div class="macro-list">${macroList(t, p)}</div></div><small>${remainder(p.kcal - t.kcal, ' kcal')} of ${num(p.kcal)} kcal</small></section><section class="surface spend-summary"><h2>Food spending</h2><div class="big-number">${money(t.price)} <small>/ ${money(off ? rec.budget : p.budget)}</small></div>${bar(t.price, off ? rec.budget : p.budget, 'fat')}<p>${money(Math.abs((off ? rec.budget : p.budget) - t.price))} ${(off ? rec.budget : p.budget) >= t.price ? 'remaining' : 'over budget'}</p>${off?'':btn('Meal budgets','budgets','wallet','textbtn water-settings')}</section></div>
 <section>${heading('Meal log',off?'':btn('Add food manually','manual-food','plus','textbtn'))}<div class="surface log">${sections.map(cat => `<div class="log-group"><h3>${cat}</h3>${rec.entries.filter(e => e.cat === cat).map(e => `<${off ? 'div' : 'button'} class="log-row"${off ? '' : ` data-act="edit-entry" data-id="${e.id}" aria-label="Edit ${esc(entryFood(e).name)}"`}><span class="log-pic">${entryFood(e).img ? photo(entryFood(e)) : icon('rice')}</span><span class="grow"><b>${esc(entryFood(e).name)}</b><small>${e.qty} serving${e.qty === 1 ? '' : 's'} · ~${num(energy(entryFood(e)) * e.qty)} kcal · ${num(entryFood(e).p * e.qty)} g protein</small></span><b>${money(entryFood(e).price * e.qty)}</b>${off ? '' : icon('edit', 16)}</${off ? 'div' : 'button'}>`).join('') || '<p class="empty-line">No meal logged.</p>'}</div>`).join('')}</div></section>
 <div class="diary-overview"><section class="surface"><div class="panel-label"><h2>Hydration</h2>${off ? '' : btn('+250 mL', 'water', '', 'smallbtn')}</div><div class="big-number">${num(rec.water)} <small>/ ${num(p.water)} mL</small></div>${bar(rec.water, p.water)}${off?'':btn('Water settings','hydration','clock','textbtn water-settings')}</section><section class="surface"><h2>Micronutrients</h2><p>${sodiumEntries.length ? `Estimated sodium from ${sodiumEntries.length} logged item(s): ${knownSodium.map(num).join('–')} mg. Other items have unknown sodium.` : 'Sodium unavailable for these portions.'} Other micronutrients are unavailable.</p></section></div>`;
}
export { goalHint, discovery, results, mealSheet, diary };
