import { icon } from './icons.js';
import { esc, money, num, percent, food, timeText, totals, routines, movements, historyDay, todayWorkouts, dateLabel } from './model.js';
import { btn, ib, link, title, heading, options, bar } from './ui.js';
const duration = ms => {
  const sec = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
};
const trainNav = active => `<div class="tabs">${['train', 'activity'].map((v, i) => `<a class="${active === v ? 'active' : ''}" href="#${v}">${icon(i ? 'steps' : 'train', 17)} ${i ? 'Activity' : 'Workouts'}</a>`).join('')}</div>`;
const stamp = (ic, text) => `<span class="stamp">${icon(ic, 15)}${text}</span>`;
function train(s) {
  const r = routines[s.routine],
    a = s.active;
  return title('Train', 'Plan your session and record each working set.') + trainNav('train') + (a ? activeWorkout(a) : `<section class="routine-banner"><div>${stamp('plan', timeText(s.trainTime) + ' today')}<h2>${r.name}</h2><p>${r.ex.length} exercises · 2 sets each · About 25 min</p>${btn('Start workout', 'start', 'play', 'btn hero-btn')}</div><span class="large-icon">${icon('train', 94)}</span></section>
 <div class="training-grid"><section class="surface"><div class="panel-label"><h2>Workout planner</h2>${btn('Schedule', 'schedule', 'clock', 'textbtn')}</div><label class="field">Routine<select id="routine">${routines.map((v, i) => `<option value="${i}"${i === s.routine ? ' selected' : ''}>${v.name}</option>`).join('')}</select></label><div class="exercise-list">${r.ex.map((e, i) => `<div><span>${String(i + 1).padStart(2, '0')}</span><button class="exercise-name" data-act="guide" data-id="${esc(e)}">${esc(e)} ${icon('play',13)}</button><small>2 × 10 · ${r.load[i]} kg</small></div>`).join('')}</div>${btn('Exercise library','library','list','textbtn')}</section><section class="surface"><h2>Personal records</h2><p class="muted">Illustrative baseline · best logged working load</p>${[['Dumbbell press', 14], ['Goblet squat', 18], ['Seated row', 22]].map(([e, w]) => `<div class="simple-row"><b>${e}</b><span>${num(Math.max(w, ...s.workouts.flatMap(h => (h.sets || []).filter(set => set.name === e).map(set => set.kg))))} kg</span></div>`).join('')}</section></div>`) + `<section>${heading('Workout history')}<div class="surface">${s.workouts.map(w => `<div class="simple-row"><div><b>${esc(w.name)}</b><small>${w.day===s.day?'Today':dateLabel(0,{month:'short',day:'numeric',year:'numeric'},w.day)} · Interview session · ${w.count} sets</small></div><b>${duration(w.ms)}</b></div>`).join('')}${[[dateLabel(2,{weekday:'short',day:'numeric',month:'short'},s.firstDay), 'Lower body strength', '26 min'], [dateLabel(4,{weekday:'short',day:'numeric',month:'short'},s.firstDay), 'Upper body strength', '31 min']].map(([d, n, t]) => `<div class="simple-row"><div><b>${n}</b><small>${d} · Sample history</small></div><span>${t}</span></div>`).join('')}</div></section>`;
}
function activeWorkout(a) {
  const count = a.sets.filter(x => x.done).length;
  return `<section class="session-banner"><div><span class="stamp">${icon('clock', 15)} Workout in progress</span><h2>${esc(a.name)}</h2></div><strong id="elapsed">${duration(Date.now() - a.start)}</strong></section><div class="surface"><div class="panel-label"><h2>Working sets</h2><b>${count}/${a.sets.length} done</b></div>${bar(count, a.sets.length)}${a.sets.map((set, i) => `<div class="set-row ${set.done ? 'is-done' : ''}"><div><small>Set ${i % 2 + 1}</small><button class="exercise-name" data-act="guide" data-id="${esc(set.name)}">${esc(set.name)} ${icon('play',13)}</button></div><label>Reps<input type="number" min="1" max="100" value="${set.reps}" data-set="${i}" data-key="reps" ${set.done ? 'disabled' : ''}></label><label>kg<input type="number" min="0" max="500" step="0.5" value="${set.kg}" data-set="${i}" data-key="kg" ${set.done ? 'disabled' : ''}></label>${btn('', 'set', set.done ? 'check' : 'plus', 'check-btn ' + (set.done ? 'checked' : ''), `data-i="${i}" aria-label="${set.done ? 'Reopen' : 'Complete'} ${esc(set.name)} set ${i % 2 + 1}" aria-pressed="${set.done}"`)}</div>`).join('')}<div class="add-exercise"><label class="field">Exercise<select id="exercise-choice">${options(movements, movements[0])}</select></label>${btn('Preview','preview-choice','','textbtn')}${btn('Add 2 sets', 'add-exercise', 'plus', 'btn quiet')}</div></div><div class="session-tools"><div>${icon('clock', 17)} Rest <b id="rest">${a.rest ? duration(a.rest - Date.now()) : '0:00'}</b> ${btn(a.rest ? 'Clear' : 'Start 60s', 'rest', '', 'textbtn')}</div>${btn('Finish workout', 'finish', 'check', 'btn primary', !count ? 'disabled' : '')}</div>`;
}
function trainingDay(s, off) {
  if (off) return historyDay(s,off);
  return {
    entries: s.entries,
    water: s.water,
    steps: s.steps,
    workouts: todayWorkouts(s),
    habits: s.habits.filter(h => h.done).length,
    habitTotal: s.habits.length,
    budget: s.profile.budget
  };
}
const metrics = {
  kcal: ['Energy', 'kcal', d => totals(d.entries).kcal],
  protein: ['Protein', 'g', d => totals(d.entries).p],
  carbs: ['Carbs', 'g', d => totals(d.entries).c],
  fat: ['Fat', 'g', d => totals(d.entries).f],
  water: ['Water', 'mL', d => d.water],
  steps: ['Steps', 'steps', d => d.steps],
  workouts: ['Workouts', 'sessions', d => d.workouts],
  habits: ['Habits', '%', d => percent(d.habits, d.habitTotal)],
  spent: ['Food spending', '₱', d => totals(d.entries).price],
  budget: ['Budget used', '%', d => Math.round(100 * totals(d.entries).price / d.budget)]
};
function chart(s, u, mode) {
  const activity = mode === 'activity',
    sel = activity ? 'steps' : u.metric,
    period = activity ? u.activityPeriod : u.period,
    chosen = Math.min(period - 1, activity ? u.activityDay : u.chartDay);
  const [name, unit, get] = metrics[sel];
  const vals = Array.from({
    length: period
  }, (_, i) => get(trainingDay(s, period - 1 - i)));
  const max = Math.max(1, ...vals);
  const fmt = v => unit === '₱' ? money(v) : num(v) + (unit === '%' ? '%' : ' ' + (unit === 'sessions' && v === 1 ? 'session' : unit));
  return `<section class="surface chart"><div class="panel-label"><h2>${activity ? 'Step history' : 'Daily trends'}</h2><div class="seg">${[7, 14].map(v => btn(v + ' days', 'period', '', 'segment ' + (v === period ? 'active' : ''), `data-val="${v}" aria-pressed="${v === period}"`)).join('')}</div></div>${activity ? '' : `<label class="field chart-select">Measure<select id="chart-metric">${Object.entries(metrics).map(([v, [l]]) => `<option value="${v}"${v === sel ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`}<div class="chart-highlight"><div><small>${chosen === 0 ? 'Today' : dateLabel(chosen, {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  })}</small><strong>${fmt(vals[period - 1 - chosen])}</strong></div><span>${chosen ? (historyDay(s,chosen).sample?'Sample history':historyDay(s,chosen).empty?'No record':'Saved record') : activity ? 'Simulated activity' : 'Current demo day'}</span></div>
 <div class="plot" style="--days:${period}">${vals.map((v, i) => {
    const off = period - 1 - i;
    return `<button data-act="chart-day" data-val="${off}" aria-label="${dateLabel(off, {
      month: 'short',
      day: 'numeric'
    })}, ${fmt(v)}" class="${off === chosen ? 'picked' : ''}" aria-pressed="${off === chosen}"><span class="plot-column"><i style="height:${Math.max(2, v / max * 100)}%"></i></span><small>${period === 14 ? dateLabel(off, {
      day: 'numeric'
    }) : dateLabel(off, {
      weekday: 'narrow'
    })}</small></button>`;
  }).join('')}</div><p class="fine">${name} · ${dateLabel(period - 1, {
    month: 'short',
    day: 'numeric'
  })} – ${dateLabel(0,{month:'short',day:'numeric'})}. Select a day for its value.</p></section>`;
}
function activity(s, u) {
  const off = u.activityDay,
    rec = trainingDay(s, off),
    steps = rec.steps;
  return title('Activity', 'Simulated campus movement for the interview.') + trainNav('activity') + `<div class="routine-banner"><div>${stamp('steps', off ? dateLabel(off, {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  }) : 'Today · sample steps')}<h2>${num(steps)} <small>steps</small></h2><p>${percent(steps, s.profile.steps)}% of your ${num(s.profile.steps)}-step goal</p>${bar(steps, s.profile.steps)}</div><span class="large-icon">${icon('steps', 84)}</span></div><div class="mini-grid">${[['Distance', (steps * .00072).toFixed(1) + ' km'], ['Active time', Math.round(steps / 160) + ' min'], ['Activity energy', '~' + num(steps * .035) + ' kcal']].map(([l, v]) => `<div class="surface"><small>${l}</small><b>${v}</b></div>`).join('')}</div>${chart(s, u, 'activity')}<p class="fine">Distances, energy and active minutes are illustrative calculations from simulated step counts.</p>`;
}
function progress(s, u) {
  const last = Array.from({
      length: u.period
    }, (_, i) => trainingDay(s, i)),
    spent = last.reduce((sum, d) => sum + totals(d.entries).price, 0),
    onBudget = last.filter(d => !d.empty && totals(d.entries).price <= d.budget).length;
  const t = totals(s.entries);
  return title('Your progress', `${esc(s.profile.goal)} · Current demo day and illustrative history.`, link('Back to Today', 'today', 'btn quiet', 'today')) + `<div class="progress-intro"><div>${icon('target', 24)}<h2>${esc(s.profile.goal)}</h2><p>${num(t.p)} of ${num(s.profile.p)} g protein today</p></div><strong>${percent(t.p, s.profile.p)}<small>%</small></strong>${bar(t.p, s.profile.p)}</div>${chart(s, u, 'progress')}<div class="mini-grid">${[['Spending', money(spent)], ['Within budget', onBudget + '/' + u.period + ' days'], ['Training', last.reduce((n, d) => n + d.workouts, 0) + ' sessions']].map(([l, v]) => `<div class="surface"><small>${l} · ${u.period} days</small><b>${v}</b></div>`).join('')}</div><p class="fine">Recorded days are saved on this device. Earlier illustrative days are marked as sample history.</p>`;
}
function plan(s) {
  const done = s.habits.filter(x => x.done).length;
  const blocks = [{
    t: s.mealTime,
    n: s.planned ? food(s.planned.food).name : 'Choose a meal stop',
    sub: s.planned ? `${s.planned.qty} serving(s) · ${money(food(s.planned.food).price * s.planned.qty)} planned` : 'Plan a plate before training',
    act: 'choose-stop',
    ic: 'nutrition'
  }, {
    t: s.trainTime,
    n: routines[s.routine].name,
    sub: 'Scheduled workout',
    act: 'schedule',
    ic: 'train'
  }, ...s.habits.map(h => ({
    t: h.time,
    n: h.name,
    sub: h.done ? 'Habit completed' : 'Daily habit',
    ic: h.done ? 'check' : 'flag',
    act: 'habit-edit',
    id: h.id
  }))].sort((a, b) => a.t.localeCompare(b.t));
  return title('Today’s plan', dateLabel(0,{weekday:'long',day:'numeric',month:'long'})+' · Meal stops, training and habits.', btn('Edit schedule', 'schedule', 'clock', 'btn quiet')) + `<div class="plan-grid"><section class="surface"><h2>Daily timeline</h2><div class="timeline">${blocks.map(b => `<button data-act="${b.act}" ${b.id ? `data-id="${b.id}"` : ''}><time>${timeText(b.t)}</time><i>${icon(b.ic, 17)}</i><span><b>${esc(b.n)}</b><small>${esc(b.sub)}</small></span>${icon('next', 15)}</button>`).join('')}</div><p class="fine">Planning a stop saves a time and portion. Log the meal in your diary after eating.</p></section><section class="surface"><div class="panel-label"><h2>Daily habits</h2>${ib('Add habit', 'habit-add', 'plus')}</div><div class="habit-count">${done}<small> / ${s.habits.length} complete</small></div>${bar(done, s.habits.length)}${s.habits.map(h => `<div class="habit"><button class="toggle-habit ${h.done ? 'done' : ''}" data-act="habit" data-id="${h.id}" aria-pressed="${h.done}"><i>${h.done ? icon('check', 16) : ''}</i><span>${esc(h.name)}</span></button>${ib('Edit ' + h.name, 'habit-edit', 'edit', `data-id="${h.id}"`)}</div>`).join('')}${link('Weekly consistency', 'consistency', 'link')}</section></div>`;
}
export { duration, train, activity, progress, plan };
