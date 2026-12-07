import { exerciseLibrary } from './exercises.js';
import { icon } from './icons.js';
import { sections, money, esc, mealBalance, goalLabel } from './model.js';
import { btn, options } from './ui.js';

export const goalOptions = (values, current) => values.map(g =>
  `<option value="${g}"${current===g?' selected':''}>${goalLabel(g)}</option>`
).join('');

export function hydrationForm(s) {
  const r = s.reminder;
  return `<form id="hydration-form" class="sheet-content form-stack">
    <label class="field">Daily water target (mL)<input type="number" name="target" min="250" max="6000" required value="${s.profile.water}"></label>
    <label class="reminder-toggle"><span>Remind me to drink water</span><input type="checkbox" name="enabled" ${r.enabled?'checked':''}></label>
    <label class="field" id="interval-field" ${r.enabled?'':'hidden'}>Reminder interval<select name="minutes">${[[30,'Every 30 minutes'],[60,'Every hour'],[120,'Every 2 hours']].map(([n,label])=>`<option value="${n}" ${n===r.minutes?'selected':''}>${label}</option>`).join('')}</select></label>
    <small>Reminders appear in Tracked until you reach your daily target.</small><button class="btn primary">Save hydration settings</button></form>`;
}

export function budgetForm(s) {
  return `<form id="budget-form" class="sheet-content form-stack">
    <label class="field">Daily food budget (₱)<input name="budget" type="number" min="25" max="2000" required value="${s.profile.budget}"></label>
    <h3>Meal limits</h3><small>Leave a limit blank to use your daily budget.</small>
    ${sections.map(cat => {
      const b=mealBalance(s,cat);
      return `<label class="allocation-row"><span><b>${cat==='Snack'?'Snacks':cat}</b><small>${money(b.spent)} spent · <span data-balance="${cat}">${balanceText(b.left)}</span></small></span><input aria-label="${cat} limit in pesos" name="${cat}" type="number" min="0" max="2000" placeholder="No limit" value="${b.allocated??''}"></label>`;
    }).join('')}<output id="allocation-summary"></output><button class="btn primary">Save budget</button></form>`;
}
export function balanceText(left) {
  return left == null ? 'Daily budget' : money(Math.abs(left)) + (left < 0 ? ' over' : ' left');
}
export function updateAllocation(form,s) {
  let total=0;
  for (const cat of sections) {
    const input=form.elements[cat], limit=input.value===''?null:Number(input.value);
    total+=limit??0;
    const balance=form.querySelector(`[data-balance="${cat}"]`);
    const left=limit==null?null:limit-mealBalance(s,cat).spent;
    balance.textContent=balanceText(left);
    balance.classList.toggle('over-limit',left!=null && left<0);
  }
  const left=Number(form.elements.budget.value)-total;
  form.querySelector('output').textContent=money(total)+' allocated · '+money(Math.abs(left))+(left<0?' above daily budget':' unallocated');
}
export function exerciseResults(s, term='') {
  const words = term.toLowerCase().trim().split(/\s+/);
  const matches = exerciseLibrary(s).filter(exercise => {
    const keywords = `${exercise.name} ${exercise.muscles}`.toLowerCase();
    return words.every(word => keywords.includes(word));
  });
  return matches.map(e => `<button type="button" class="settings-row" data-act="guide" data-id="${esc(e.name)}"><span><b>${esc(e.name)}</b>${e.muscles ? `<small>${esc(e.muscles)}</small>` : ''}</span>${icon('next', 15)}</button>`).join('') || '<p role="status">No matching exercises.</p>';
}
export function library(s, term) {
  return `<div class="sheet-content form-stack"><label class="field">Search exercises<input id="exercise-search" type="search" placeholder="Name or muscle" value="${esc(term)}" aria-controls="exercise-results"></label><div id="exercise-results">${exerciseResults(s,term)}</div>${btn('Create custom exercise','custom-exercise','plus','btn quiet')}</div>`;
}
export function customExerciseForm() {
  return `<form class="sheet-content form-stack" id="custom-exercise">${[['name','Exercise name'],['muscles','Muscles worked'],['setup','Setup cue'],['motion','Form cue'],['alternative','Alternative']].map(([key,label])=>`<label class="field">${label}<input name="${key}" ${key==='name'?'required maxlength="60"':'maxlength="160"'}></label>`).join('')}<button class="btn primary">Save exercise</button></form>`;
}
export function guide(e, s) {
  const {name,file,setup,motion,muscles,alternative}=e;
  const related = alternative && exerciseLibrary(s).find(item => item.name.toLowerCase() === alternative.toLowerCase() && item.name !== name);
  return `<div class="sheet-content form-stack">${file?`<figure class="exercise-frames"><div>${[0,1].map(i=>`<img src="assets/exercises/${file}-${i}.jpg" alt="${esc(name)}, position ${i+1}">`).join('')}</div><figcaption>Two-position demonstration ${btn('Show stills','guide-motion','','textbtn','aria-pressed="false"')}</figcaption></figure>`:''}
    ${[['Muscles',muscles],['Set up',setup],['Form cue',motion]].filter(([,v])=>v).map(([label,v])=>`<div><h3>${label}</h3><p>${esc(v)}</p></div>`).join('')}
    ${alternative ? `<div><h3>Alternative</h3>${related ? btn(esc(related.name), 'guide', 'next', 'textbtn', `data-id="${esc(related.name)}"`) : `<p>${esc(alternative)}</p>`}</div>` : ''}
    ${s.active ? btn('Add 2 sets to workout', 'add-exercise', 'plus', 'btn primary', `data-id="${esc(name)}"`) : ''}
    ${btn('Exercise library','library','','textbtn')}</div>`;
}
