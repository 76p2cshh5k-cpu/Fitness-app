import { esc, num } from './model.js';
import { title } from './ui.js';

export const activities = [
  ['sedentary', 'Sedentary · little exercise', 1.2],
  ['light', 'Light · exercise 1–3 days a week', 1.375],
  ['moderate', 'Moderate · exercise 3–5 days a week', 1.55],
  ['very', 'Very active · hard exercise most days', 1.725],
  ['extra', 'Extra active · intense training and physical work', 1.9]
];
const scenarios = [
  ['maintain', 'Maintain weight', 0],
  ['mild-loss', 'Mild weight loss', -250],
  ['loss', 'Weight loss', -500],
  ['mild-gain', 'Mild weight gain', 250],
  ['gain', 'Weight gain', 500],
  ['fast-gain', 'Fast weight gain', 750]
];

export const newCalculator = () => ({
  unit: 'metric', age: '', sex: '', activity: '', cm: '', kg: '', ft: '', inches: '', lb: '',
  goal: 'maintain', estimate: null
});

const rounded = value => String(Math.round(value * 100) / 100);

// Keep the alternative units in sync only when the measurement itself changes.
export function editMeasurement(d, name, value) {
  d[name] = value;
  d.estimate = null;
  if (name === 'kg') d.lb = value === '' ? '' : rounded(Number(value) / 0.45359237);
  if (name === 'lb') d.kg = value === '' ? '' : rounded(Number(value) * 0.45359237);
  if (name === 'cm') {
    const total = Number(rounded(Number(value) / 2.54));
    d.ft = value === '' ? '' : String(Math.floor(total / 12));
    d.inches = value === '' ? '' : rounded(total % 12);
  }
  if (name === 'ft' || name === 'inches') {
    d.cm = d.ft === '' ? '' : rounded((Number(d.ft) * 12 + Number(d.inches)) * 2.54);
  }
}

export function calculateMaintenance(d) {
  const factor = activities.find(([id]) => id === d.activity)?.[2];
  const age = Number(d.age), cm = Number(d.cm), kg = Number(d.kg);
  if (!factor || !['female', 'male'].includes(d.sex) || !Number.isInteger(age) || age < 18 || age > 100 ||
      !(cm >= 100 && cm <= 250 && kg >= 30 && kg <= 350)) return null;
  const resting = 10 * kg + 6.25 * cm - 5 * age + (d.sex === 'male' ? 5 : -161);
  return Math.round(resting * factor);
}

export function dailyEstimate(maintenance, goal) {
  const scenario = scenarios.find(([id]) => id === goal);
  if (!Number.isFinite(maintenance) || !scenario) return null;
  const kcal = maintenance + scenario[2];
  if (kcal < 1000) return null;
  return { kcal, p: Math.round(kcal * 0.25 / 4), c: Math.round(kcal * 0.5 / 4), f: Math.round(kcal * 0.25 / 9) };
}

const opt = (value, label, current) =>
  `<option value="${value}"${value === current ? ' selected' : ''}>${esc(label)}</option>`;
function numberField(d, key, label, min, max, step = 'any', required = true) {
  return `<label class="field">${label}<input name="${key}" type="number" inputmode="${step === 1 ? 'numeric' : 'decimal'}" min="${min}" max="${max}" step="${step}" value="${esc(d[key])}" ${required ? 'required' : ''}></label>`;
}
function macros(target) {
  return `<dl class="calc-macros">${[['p','Protein'],['c','Carbs'],['f','Fat']].map(([key,label]) =>
    `<div><dt>${label}</dt><dd>${num(target[key])} <span>g</span></dd></div>`).join('')}</dl>`;
}
export function calculatorResult(d, profile) {
  const preview = d.estimate !== null;
  const target = preview ? dailyEstimate(d.estimate, d.goal) : profile;
  const applied = target && ['kcal','p','c','f'].every(key => profile[key] === target[key]);
  let apply = '';
  if (preview && target) {
    apply = target.kcal <= 6000
      ? `<button type="button" class="btn quiet" data-act="apply-calculation" ${applied ? 'disabled' : ''}>${applied ? 'Already in daily targets' : 'Use these daily targets'}</button>`
      : '<p>This estimate exceeds the diary’s 6,000 kcal target limit.</p>';
  }
  return `<h2 id="calc-output-title" tabindex="-1">${preview ? 'Your estimate' : 'Current daily targets'}</h2>
    ${preview ? `<label class="field">Weight goal<select id="calc-goal">${scenarios.map(([id,label]) => {
      const option = dailyEstimate(d.estimate, id);
      return opt(id, label + (option ? ' · ' + num(option.kcal) + ' kcal' : ' · unavailable'), d.goal);
    }).join('')}</select></label>` : ''}
    ${target ? `<div class="big-number">${num(target.kcal)} <small>kcal / day</small></div>${macros(target)}` : '<p>This scenario falls below 1,000 kcal per day. Choose another goal.</p>'}
    ${preview ? `<p>Estimated maintenance · ${num(d.estimate)} kcal/day</p>${apply}` : '<a class="link" href="#nutrition">View nutrition diary</a>'}`;
}
export function calculator(d, profile) {
  const metric = d.unit === 'metric';
  return title('Nutrition calculator', 'Estimate your daily calories, protein, carbs and fat.') +
    `<div class="calc-layout"><section class="surface calc-input"><div class="panel-label"><h2>Your details</h2>
    <div class="seg" role="group" aria-label="Measurement units">${[['metric','Metric'],['us','US units']].map(([id,label]) =>
      `<button type="button" class="segment ${id === d.unit ? 'active' : ''}" data-act="calc-unit" data-val="${id}" aria-pressed="${id === d.unit}">${label}</button>`).join('')}</div></div>
    <form id="calc-form" class="fields">
    ${numberField(d,'age','Age (years)',18,100,1)}
    <label class="field">Sex used in equation<select name="sex" required>${opt('','Select sex',d.sex)}${opt('female','Female',d.sex)}${opt('male','Male',d.sex)}</select></label>
    ${metric ? numberField(d,'cm','Height (cm)',100,250) + numberField(d,'kg','Weight (kg)',30,350) :
      `<div class="calc-height">${numberField(d,'ft','Height (ft)',3,8,1)}${numberField(d,'inches','Inches',0,11.99,'any',false)}</div>${numberField(d,'lb','Weight (lb)',66.13,771.62)}`}
    <label class="field wide">Activity level<select name="activity" required>${opt('','Select usual activity',d.activity)}${activities.map(([id,label]) => opt(id,label,d.activity)).join('')}</select></label>
    <p class="calc-error wide" id="calc-error" role="alert"></p>
    <button class="btn primary wide">Calculate</button></form></section>
    <section class="surface calc-result" id="calc-result" aria-labelledby="calc-output-title">${calculatorResult(d,profile)}</section></div>
    <details class="calc-method"><summary>How estimates are calculated</summary>
    <p>For adults ages 18–100, outside pregnancy and breastfeeding. The Mifflin–St Jeor equation estimates resting energy from age, sex, height and weight. An activity multiplier of 1.2–1.9 estimates daily maintenance. <a href="https://pubmed.ncbi.nlm.nih.gov/2305711/">Original study</a></p>
    <p>Weight-loss scenarios subtract 250 or 500 kcal per day. Weight-gain scenarios add 250, 500 or 750 kcal. These are comparison estimates. Actual weight change varies.</p>
    <p>The calculator uses a starting split of 25% protein, 50% carbs and 25% fat, within adult reference ranges. Protein and carbs provide about 4 kcal per gram and fat provides 9. Targets round to whole grams. <a href="https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/reference-values-macronutrients.html">Macronutrient reference ranges</a></p></details>`;
}
