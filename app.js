'use strict';

/* =========================================================
   OSRS Life
   Everything lives in one object (D) saved on the phone.
   XP is never stored per skill; it is added up from the event log,
   so a server can be added later by syncing that log.
   ========================================================= */

const KEY = 'osrslife.v1';
const SCHEMA = 7;
const MAX_LEVEL = 99;

const INTENSITY = {
  light: { name: 'Light', mult: 0.6 },
  moderate: { name: 'Moderate', mult: 1 },
  hard: { name: 'Hard', mult: 1.4 },
};

// OSRS-shaped XP curve. Activity XP values are tuned so steady effort in one
// skill reaches ~50 in 2 weeks, ~70 in 3.5 months, ~92 in 2.5 years, 99 in ~5 years.
const XP_TABLE = (() => {
  const t = [0, 0];
  let pts = 0;
  for (let l = 1; l < 126; l++) {
    pts += Math.floor(l + 300 * Math.pow(2, l / 7));
    t[l + 1] = Math.floor(pts / 4);
  }
  return t;
})();
const levelFor = (xp) => { let l = 1; while (l < MAX_LEVEL && xp >= XP_TABLE[l + 1]) l++; return l; };

/* ---------------- Default setup ---------------- */
// Fellowship (added in schema 3). Kept separate so older saves can be topped up with it.
// Floors are deliberately low: with a newborn, ten honest minutes counts.
const FELLOWSHIP = {
  skills: [{ id: 'fellowship', name: 'Fellowship', icon: 'pair' }],
  actions: [
    { id: 'wife_time', skill: 'fellowship', name: 'Phone-down time with wife', icon: 'ring', base: 0, per: 80, unit: 'min', presets: [10, 20, 30, 60], intensity: false, maxPerDay: 3, maxUnits: 180 },
    { id: 'wife_kind', skill: 'fellowship', name: 'Did something kind for her', icon: 'rose', base: 700, per: 0, unit: '', presets: [], intensity: false, maxPerDay: 2, maxUnits: 0 },
    { id: 'date_night', skill: 'fellowship', name: 'Date night (home counts)', icon: 'candle', base: 4000, per: 0, unit: '', presets: [], intensity: false, maxPerDay: 1, maxUnits: 0 },
    { id: 'friend_reach', skill: 'fellowship', name: 'Text or call a friend', icon: 'speech', base: 0, per: 1200, unit: 'friends', presets: [1, 2, 3], intensity: false, maxPerDay: 0, maxUnits: 10 },
    { id: 'friend_see', skill: 'fellowship', name: 'Saw a friend in person', icon: 'pair', base: 3000, per: 0, unit: '', presets: [], intensity: false, maxPerDay: 2, maxUnits: 0 },
  ],
  diaries: [
    { id: 'd_friends', name: 'Connect with 2 friends', skill: 'fellowship', actions: ['friend_reach', 'friend_see'], target: 2, countBy: 'logs', period: 'week', xp: 5000, gp: 1000 },
    { id: 'd_date', name: 'One date night', skill: 'fellowship', actions: ['date_night'], target: 1, countBy: 'logs', period: 'month', xp: 8000, gp: 2000 },
  ],
  streaks: [
    { id: 's_wife', name: 'Show up for her every day', actions: ['wife_time', 'wife_kind', 'date_night'] },
  ],
};
// Schema 4: Prayer skill, Health nutrition habits, Discipline screen time, BJJ, desk workouts, stretching.
const V4 = {
  skills: [{ id: 'prayer', name: 'Prayer', icon: 'cross' }],
  actions: [
    { id: 'bjj', skill: 'strength', name: 'BJJ class', icon: 'belt', base: 0, per: 120, unit: 'min', presets: [60, 90, 120], intensity: true, maxPerDay: 2, maxUnits: 240 },
    { id: 'desk', skill: 'strength', name: 'Desk workout', icon: 'kettlebell', base: 0, per: 100, unit: 'min', presets: [10, 15, 20], intensity: false, maxPerDay: 2, maxUnits: 40 },
    { id: 'stretch', skill: 'strength', name: 'Stretch', icon: 'mat', base: 0, per: 50, unit: 'min', presets: [5, 10, 15, 20], intensity: false, maxPerDay: 3, maxUnits: 30 },
    { id: 'screen', skill: 'tempering', name: 'Screen time under 2 hours', icon: 'phone', base: 1200, per: 0, unit: '', presets: [], intensity: false, maxPerDay: 1, maxUnits: 0 },
    { id: 'greens', skill: 'health', name: 'Greens powder', icon: 'greens', base: 500, per: 0, unit: '', presets: [], intensity: false, maxPerDay: 1, maxUnits: 0 },
    { id: 'protein', skill: 'health', name: 'Protein', icon: 'drumstick', base: 0, per: 2, unit: 'g', presets: [20, 30, 40, 50], intensity: false, maxPerDay: 0, maxUnits: 300 },
    { id: 'no_dessert', skill: 'health', name: 'Dessert-free day', icon: 'cake', base: 1000, per: 0, unit: '', presets: [], intensity: false, maxPerDay: 1, maxUnits: 0 },
    { id: 'meal_prep', skill: 'health', name: 'Meal prep for the week', icon: 'mealbox', base: 2500, per: 0, unit: '', presets: [], intensity: false, maxPerDay: 1, maxUnits: 0 },
    { id: 'pray', skill: 'prayer', name: 'Pray', icon: 'hands', base: 800, per: 0, unit: '', presets: [], intensity: false, maxPerDay: 1, maxUnits: 0 },
    { id: 'gratitude', skill: 'prayer', name: "Named 3 things I'm grateful for", icon: 'sun', base: 600, per: 0, unit: '', presets: [], intensity: false, maxPerDay: 1, maxUnits: 0 },
    { id: 'bible', skill: 'prayer', name: 'Bible study', icon: 'bible', base: 0, per: 100, unit: 'min', presets: [10, 15, 20, 30], intensity: false, maxPerDay: 2, maxUnits: 60 },
  ],
  diaries: [
    { id: 'd_mealprep', name: 'Meal prep once', skill: 'health', actions: ['meal_prep'], target: 1, countBy: 'logs', period: 'week', xp: 4000, gp: 1000 },
    { id: 'd_nodessert', name: '5 dessert-free days', skill: 'health', actions: ['no_dessert'], target: 5, countBy: 'days', period: 'week', xp: 5000, gp: 1000 },
    { id: 'd_bible', name: 'Bible study 4 days', skill: 'prayer', actions: ['bible'], target: 4, countBy: 'days', period: 'week', xp: 5000, gp: 1000 },
  ],
  streaks: [
    { id: 's_pray', name: 'Pray every day', actions: ['pray'] },
  ],
  quests: [
    { id: 'q_john', name: 'The Good Word', icon: 'bible', desc: 'Read the Gospel of John, one chapter at a time.', skill: 'prayer', xp: 20000, gp: 4000,
      steps: Array.from({ length: 21 }, (_, i) => `John ${i + 1}`) },
  ],
};
// Schema 5: standing desk habit and its weekly chest.
const V5 = {
  actions: [
    { id: 'standing', skill: 'health', name: 'Standing desk (4+ hrs)', icon: 'standing_desk', base: 800, per: 0, unit: '', presets: [], intensity: false, maxPerDay: 1, maxUnits: 0 },
  ],
  diaries: [
    { id: 'd_standing', name: 'Stand 4 workdays', skill: 'health', actions: ['standing'], target: 4, countBy: 'days', period: 'week', xp: 5000, gp: 1000 },
  ],
};
// Schema 6: XP rebalance (cheaper quick Health habits, richer reading) and a reading chest.
const V6 = {
  diaries: [
    { id: 'd_read', name: 'Read 5 days', skill: 'lore', actions: ['read'], target: 5, countBy: 'days', period: 'week', xp: 6000, gp: 1000 },
  ],
  // [action id, field, old default, new value]. Only changed if still at the old default, so in-app edits stick.
  retune: [['brush_am', 'base', 600, 300], ['brush_pm', 'base', 600, 300], ['floss', 'base', 800, 300], ['greens', 'base', 600, 500], ['read', 'per', 200, 250]],
};
// Schema 7: protein becomes a gram logger with a daily chest.
const PROTEIN_V7 = { name: 'Protein', base: 0, per: 2, unit: 'g', presets: [20, 30, 40, 50], maxPerDay: 0, maxUnits: 300 };
const V7 = {
  diaries: [
    { id: 'd_protein', name: 'Hit 200g protein', skill: 'health', actions: ['protein'], target: 200, countBy: 'units', period: 'day', xp: 800, gp: 50 },
  ],
};
function defaultData() {
  return {
    schema: SCHEMA,
    settings: { gpPer100Xp: 5, dayStartHour: 3, sound: true },
    skills: [
      { id: 'strength', name: 'Strength', icon: 'arm' },
      { id: 'tempering', name: 'Discipline', icon: 'shield' },
      { id: 'health', name: 'Health', icon: 'heart' },
      { id: 'lore', name: 'Lore', icon: 'scroll' },
      { id: 'merchanting', name: 'Merchanting', icon: 'bag' },
      ...FELLOWSHIP.skills,
      ...V4.skills,
    ],
    actions: [
      { id: 'workout', skill: 'strength', name: 'Workout', icon: 'dumbbell', base: 0, per: 120, unit: 'min', presets: [30, 45, 60, 90], intensity: true, maxPerDay: 3, maxUnits: 240 },
      { id: 'walk', skill: 'strength', name: 'Walk or light activity', icon: 'boot', base: 0, per: 50, unit: 'min', presets: [15, 30, 45, 60], intensity: false, maxPerDay: 3, maxUnits: 180 },
      { id: 'icebath', skill: 'tempering', name: 'Ice bath', icon: 'tub', base: 4000, per: 1000, unit: 'min', presets: [2, 3, 5, 8], intensity: false, maxPerDay: 1, maxUnits: 10 },
      { id: 'brush_am', skill: 'health', name: 'Brush teeth (AM)', icon: 'brush', base: 300, per: 0, unit: '', presets: [], intensity: false, maxPerDay: 1, maxUnits: 0 },
      { id: 'brush_pm', skill: 'health', name: 'Brush teeth (PM)', icon: 'brush', base: 300, per: 0, unit: '', presets: [], intensity: false, maxPerDay: 1, maxUnits: 0 },
      { id: 'floss', skill: 'health', name: 'Floss', icon: 'tooth', base: 300, per: 0, unit: '', presets: [], intensity: false, maxPerDay: 1, maxUnits: 0 },
      { id: 'water', skill: 'health', name: 'Drink 1 gallon of water', icon: 'bottle', base: 1200, per: 0, unit: '', presets: [], intensity: false, maxPerDay: 1, maxUnits: 0 },
      { id: 'read', skill: 'lore', name: 'Read', icon: 'book_open', base: 0, per: 250, unit: 'pages', presets: [10, 20, 30, 50], intensity: false, maxPerDay: 5, maxUnits: 150 },
      { id: 'prospect', skill: 'merchanting', name: 'Reach out to prospects', icon: 'letter', base: 0, per: 2500, unit: 'prospects', presets: [1, 2, 3, 5], intensity: false, maxPerDay: 0, maxUnits: 20 },
      { id: 'website', skill: 'merchanting', name: 'Work on website', icon: 'monitor', base: 0, per: 80, unit: 'min', presets: [15, 30, 60, 120], intensity: false, maxPerDay: 0, maxUnits: 600 },
      { id: 'marketing', skill: 'merchanting', name: 'Marketing work', icon: 'horn', base: 0, per: 80, unit: 'min', presets: [15, 30, 60, 120], intensity: false, maxPerDay: 0, maxUnits: 600 },
      ...FELLOWSHIP.actions,
      ...V4.actions,
      ...V5.actions,
    ],
    diaries: [
      { id: 'd_workout', name: 'Work out 5 days', skill: 'strength', actions: ['workout', 'bjj'], target: 5, countBy: 'days', period: 'week', xp: 8000, gp: 1000 },
      { id: 'd_icebath', name: 'Ice bath 6 days', skill: 'tempering', actions: ['icebath'], target: 6, countBy: 'days', period: 'week', xp: 8000, gp: 1000 },
      { id: 'd_prospect', name: 'Reach out to 3 prospects', skill: 'merchanting', actions: ['prospect'], target: 3, countBy: 'units', period: 'week', xp: 6000, gp: 1500 },
      ...FELLOWSHIP.diaries,
      ...V4.diaries,
      ...V5.diaries,
      ...V6.diaries,
      ...V7.diaries,
    ],
    streaks: [
      { id: 's_move', name: 'Move every day', actions: ['workout', 'bjj', 'desk', 'walk'] },
      ...FELLOWSHIP.streaks,
      ...V4.streaks,
    ],
    quests: [
      { id: 'q_whiten', name: 'Pearly Whites', icon: 'sparkle_tooth', desc: 'Finish a full teeth whitening course. Edit the steps to match your product.', skill: 'health', xp: 15000, gp: 3000,
        steps: Array.from({ length: 14 }, (_, i) => `Day ${i + 1}`) },
      { id: 'q_client', name: 'Open for Business', icon: 'contract', desc: 'Land your first paying client.', skill: 'merchanting', xp: 50000, gp: 20000,
        steps: ['Decide what you offer and who it is for', 'Get the website live', 'Reach out to your first 10 prospects', 'Get a reply or book a call', 'Land your first client'] },
      ...V4.quests,
    ],
    shop: [
      { id: 'r_movie', name: 'Movie or show night', icon: 'popcorn', price: 2500 },
      { id: 'r_takeout', name: 'Takeout meal', icon: 'burger', price: 4000 },
      { id: 'r_book', name: 'New book', icon: 'book', price: 6000 },
      { id: 'r_lazy', name: 'Lazy day, no guilt', icon: 'bed', price: 12000 },
      { id: 'r_gear', name: 'New gear or gadget', icon: 'gift', price: 40000 },
    ],
    questState: {},
    events: [],
    meta: { created: Date.now(), lastBackup: null, lastIntensity: {} },
  };
}

/* ---------------- Storage ---------------- */
function migrate(d) {
  const def = defaultData();
  for (const k of Object.keys(def)) if (d[k] === undefined) d[k] = def[k];
  d.settings = Object.assign({}, def.settings, d.settings);
  d.meta = Object.assign({}, def.meta, d.meta);
  // Swap any old emoji icons for pixel sprites.
  for (const k of ['skills', 'actions', 'quests', 'shop']) {
    for (const it of d[k] || []) {
      if (SPRITES[it.icon]) continue;
      const match = def[k].find((x) => x.id === it.id);
      it.icon = match ? match.icon : 'star';
    }
  }
  // Schema 3: add Fellowship to existing saves (once, so deleting it in-app sticks).
  if ((d.schema || 0) < 3) {
    for (const k of Object.keys(FELLOWSHIP)) {
      for (const it of FELLOWSHIP[k]) if (!d[k].some((x) => x.id === it.id)) d[k].push(structuredClone(it));
    }
  }
  // Schema 4: rename Tempering to Discipline, add new content, hook BJJ and desk work into Strength goals.
  if ((d.schema || 0) < 4) {
    const t = d.skills.find((x) => x.id === 'tempering');
    if (t && t.name === 'Tempering') { t.name = 'Discipline'; if (t.icon === 'ice') t.icon = 'shield'; }
    for (const k of Object.keys(V4)) {
      for (const it of V4[k]) if (!d[k].some((x) => x.id === it.id)) d[k].push(structuredClone(it));
    }
    const wk = d.diaries.find((x) => x.id === 'd_workout');
    if (wk && !wk.actions.includes('bjj')) wk.actions.push('bjj');
    const mv = d.streaks.find((x) => x.id === 's_move');
    if (mv) for (const id of ['bjj', 'desk']) if (!mv.actions.includes(id)) mv.actions.push(id);
  }
  // Schema 5: standing desk habit and chest.
  if ((d.schema || 0) < 5) {
    for (const k of Object.keys(V5)) {
      for (const it of V5[k]) if (!d[k].some((x) => x.id === it.id)) d[k].push(structuredClone(it));
    }
  }
  // Schema 6: rebalance XP and add the reading chest.
  if ((d.schema || 0) < 6) {
    for (const it of V6.diaries) if (!d.diaries.some((x) => x.id === it.id)) d.diaries.push(structuredClone(it));
    for (const [id, f, was, now] of V6.retune) {
      const a = d.actions.find((x) => x.id === id);
      if (a && Number(a[f]) === was) a[f] = now;
    }
  }
  // Schema 7: turn the one-tap protein habit into a gram logger (only if not edited in-app) and add the daily chest.
  if ((d.schema || 0) < 7) {
    const pr = d.actions.find((x) => x.id === 'protein');
    if (pr && Number(pr.base) === 1200 && Number(pr.per) === 0) Object.assign(pr, structuredClone(PROTEIN_V7));
    if (pr && Number(pr.per) > 0) {
      for (const it of V7.diaries) if (!d.diaries.some((x) => x.id === it.id)) d.diaries.push(structuredClone(it));
    }
  }
  d.schema = SCHEMA;
  return d;
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const d = JSON.parse(raw); if (d && d.schema) return migrate(d); }
  } catch (e) { console.error(e); }
  return defaultData();
}
let D = load();
function save() { localStorage.setItem(KEY, JSON.stringify(D)); }
save();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

/* ---------------- Helpers ---------------- */
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const pad = (n) => String(n).padStart(2, '0');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayKey = (ts) => keyOf(new Date(ts - (Number(D.settings.dayStartHour) || 0) * 3600e3));
const parseDay = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parseDay(k); d.setDate(d.getDate() + n); return keyOf(d); };
const today = () => dayKey(Date.now());
function periodKey(k, period) {
  if (period === 'day') return k;
  if (period === 'month') return k.slice(0, 7);
  const dow = (parseDay(k).getDay() + 6) % 7; // Monday = 0
  return addDays(k, -dow);
}
const skillById = (id) => D.skills.find((s) => s.id === id);
const actionById = (id) => D.actions.find((a) => a.id === id);
function ic(name, cls = '') {
  const rows = SPRITES[name];
  if (!rows) return `<span class="ic ${cls}">${esc(name)}</span>`;
  if (!ic.cache[name]) {
    const paths = {};
    rows.forEach((r, y) => {
      let x = 0;
      while (x < 16) {
        const ch = r[x];
        if (ch === '.') { x++; continue; }
        let w = 1; while (x + w < 16 && r[x + w] === ch) w++;
        (paths[ch] = paths[ch] || []).push(`M${x} ${y}h${w}v1h-${w}z`);
        x += w;
      }
    });
    ic.cache[name] = Object.entries(paths).map(([ch, d]) => `<path fill="${SPRITE_PAL[ch]}" d="${d.join('')}"/>`).join('');
  }
  return `<svg class="spr ${cls}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${ic.cache[name]}</svg>`;
}
ic.cache = {};
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

function skillXp(id) { let x = 0; for (const e of D.events) if (e.skill === id) x += e.xp || 0; return x; }
function totalLevel() { return D.skills.reduce((t, s) => t + levelFor(skillXp(s.id)), 0); }
function gpBalance() {
  let g = 0;
  for (const e of D.events) { g += e.gp || 0; if (e.type === 'buy') g -= e.price || 0; }
  return g;
}
const logsFor = (actionId, day) => D.events.filter((e) => e.type === 'log' && e.actionId === actionId && e.day === day);
const gpFor = (xp) => Math.round(xp * (Number(D.settings.gpPer100Xp) || 0) / 100);
const needsSheet = (a) => (a.per > 0) || a.intensity;
function calcXp(a, units, intensity) {
  const mult = a.intensity ? (INTENSITY[intensity] || INTENSITY.moderate).mult : 1;
  return Math.round((Number(a.base) || 0) + (Number(a.per) || 0) * units * mult);
}

function streak(actionIds) {
  const days = new Set(D.events.filter((e) => e.type === 'log' && actionIds.includes(e.actionId)).map((e) => e.day));
  const t = today();
  let k = days.has(t) ? t : addDays(t, -1);
  let n = 0;
  while (days.has(k)) { n++; k = addDays(k, -1); }
  return { n, todayDone: days.has(t) };
}

function diaryProgress(dy, day = today()) {
  const pk = periodKey(day, dy.period);
  const logs = D.events.filter((e) => e.type === 'log' && dy.actions.includes(e.actionId) && periodKey(e.day, dy.period) === pk);
  let v;
  if (dy.countBy === 'units') v = logs.reduce((t, e) => t + (e.units || 0), 0);
  else if (dy.countBy === 'logs') v = logs.length;
  else v = new Set(logs.map((e) => e.day)).size;
  const claimed = D.events.some((e) => e.type === 'diary' && e.diaryId === dy.id && e.period === pk);
  return { v, pk, claimed };
}

/* ---------------- Sound (original jingles) ---------------- */
let AC = null;
function audio() {
  if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (C) AC = new C(); }
  if (AC && AC.state === 'suspended') AC.resume();
  return AC;
}
function tone(f, start, dur, type = 'square', vol = 0.05) {
  const c = audio(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = f;
  const t0 = c.currentTime + start;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(c.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
function play(kind) {
  if (!D.settings.sound) return;
  if (kind === 'xp') { tone(988, 0, 0.07, 'square', 0.025); tone(1319, 0.06, 0.12, 'square', 0.025); }
  if (kind === 'level') {
    const mel = [[392, 0.14], [523, 0.14], [659, 0.14], [784, 0.3], [659, 0.14], [784, 0.14], [1047, 0.6]];
    let t = 0;
    for (const [f, d] of mel) { tone(f, t, d * 0.95, 'square', 0.05); t += d; }
    tone(131, 0, 0.7, 'triangle', 0.08); tone(196, 0.72, 0.8, 'triangle', 0.08);
  }
  if (kind === 'chest') { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.07, 0.25, 'triangle', 0.06)); }
  if (kind === 'buy') { tone(1568, 0, 0.08, 'square', 0.03); tone(2093, 0.08, 0.18, 'square', 0.03); }
}

/* ---------------- UI feedback ---------------- */
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), 2200);
}

let dropOffset = 0;
function xpDrop(icon, xp, gp) {
  const box = $('#drops');
  const el = document.createElement('div');
  el.className = 'drop';
  el.style.bottom = `${dropOffset}px`;
  el.innerHTML = `${ic(icon)}+${fmt(xp)}`;
  box.appendChild(el);
  if (gp) {
    const g = document.createElement('div');
    g.className = 'drop gp';
    g.style.bottom = `${dropOffset - 26}px`;
    g.innerHTML = `${ic('coins')}+${fmt(gp)} gp`;
    box.appendChild(g);
    setTimeout(() => g.remove(), 2000);
  }
  dropOffset = (dropOffset + 30) % 90;
  setTimeout(() => el.remove(), 2000);
}

/* Modal queue: level-ups, chests and quest rewards show one after another. */
const modalQ = [];
let modalOpen = false;
function showModal(html, buttons = [{ label: 'Continue' }], opts = {}) {
  modalQ.push({ html, buttons, opts });
  if (!modalOpen) nextModal();
}
function nextModal() {
  const m = $('#modal');
  const p = modalQ.shift();
  if (!p) { m.hidden = true; m.innerHTML = ''; modalOpen = false; return; }
  modalOpen = true;
  m._buttons = p.buttons;
  m.innerHTML = `<div class="panel modal-box ${p.opts.cls || ''}">${p.opts.sparks ? sparks() : ''}${p.html}
    <div class="btn-row" style="margin-top:12px">${p.buttons.map((b, i) => `<button class="btn ${b.cls || 'gold'}" data-a="modal-btn" data-i="${i}">${esc(b.label)}</button>`).join('')}</div></div>`;
  m.hidden = false;
  if (p.opts.sound) play(p.opts.sound);
}
function confirmBox(html, yesLabel, fn, cls = 'gold') {
  showModal(html, [{ label: 'Cancel', cls: '' }, { label: yesLabel, cls, fn }]);
}
function sparks() {
  let s = '';
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2, r = 70 + Math.random() * 60;
    const colors = ['#ffff00', '#ff981f', '#ffffff', '#0dc10d'];
    s += `<i style="--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r}px;background:${colors[i % 4]}"></i>`;
  }
  return `<div class="sparks">${s}</div>`;
}

function award(skillId, xp, gp, event) {
  const before = levelFor(skillXp(skillId));
  D.events.push(Object.assign({ id: uid(), ts: Date.now(), day: today(), skill: skillId, xp, gp }, event));
  const after = levelFor(skillXp(skillId));
  return { before, after };
}
function levelUpCheck(skillId, before, after) {
  if (after <= before) return;
  const s = skillById(skillId);
  const gained = after - before;
  showModal(`<div class="big">${ic(s.icon)}</div><h3>Congratulations!</h3>
    <p>You've advanced ${gained > 1 ? plural(gained, 'level') : 'a level'} in ${esc(s.name)}.</p>
    <p class="yellow">Your ${esc(s.name)} level is now ${after}.</p>`, [{ label: 'Continue' }], { cls: 'level', sound: 'level', sparks: true });
}

/* ---------------- Core actions ---------------- */
function logAction(a, units = 0, intensity) {
  const day = today();
  const todays = logsFor(a.id, day);
  if (a.maxPerDay > 0 && todays.length >= a.maxPerDay) { toast(`${a.name}: already done today`); return; }
  let u = Number(units) || 0;
  let capped = false;
  if (a.per > 0 && a.maxUnits > 0) {
    const used = todays.reduce((t, e) => t + (e.units || 0), 0);
    const room = Math.max(0, a.maxUnits - used);
    if (u > room) { u = room; capped = true; }
  }
  const xp = calcXp(a, u, intensity);
  if (xp <= 0) { toast(`Daily cap reached for ${a.name}`); return; }
  const gp = gpFor(xp);
  if (a.intensity) D.meta.lastIntensity[a.id] = intensity;
  const lv = award(a.skill, xp, gp, { type: 'log', actionId: a.id, units: u, intensity: a.intensity ? intensity : undefined, label: a.name });
  play('xp');
  xpDrop(skillById(a.skill)?.icon || a.icon, xp, gp);
  if (capped) toast(`Hit the daily cap for ${a.name}`);
  levelUpCheck(a.skill, lv.before, lv.after);
  checkDiaries(a.id);
  save();
  render();
}

function checkDiaries(actionId) {
  for (const dy of D.diaries) {
    if (!dy.actions.includes(actionId)) continue;
    const p = diaryProgress(dy);
    if (p.claimed || p.v < dy.target) continue;
    const lv = award(dy.skill, Number(dy.xp) || 0, Number(dy.gp) || 0, { type: 'diary', diaryId: dy.id, period: p.pk, label: `Diary: ${dy.name}` });
    const s = skillById(dy.skill);
    showModal(`<div class="big">${ic('chest')}</div><h3>Diary complete!</h3><p>${esc(dy.name)}</p>
      <p class="yellow">+${fmt(dy.xp)} ${esc(s?.name || '')} XP<br>+${fmt(dy.gp)} GP</p>`, [{ label: 'Open chest' }], { sound: 'chest', sparks: true });
    levelUpCheck(dy.skill, lv.before, lv.after);
  }
}

function toggleStep(qid, i) {
  const q = D.quests.find((x) => x.id === qid);
  const st = D.questState[qid] || (D.questState[qid] = { done: [], completedAt: null });
  if (st.completedAt) return;
  st.done[i] = !st.done[i];
  if (q.steps.every((_, j) => st.done[j])) {
    st.completedAt = Date.now();
    const lv = award(q.skill, Number(q.xp) || 0, Number(q.gp) || 0, { type: 'quest', questId: q.id, label: `Quest: ${q.name}` });
    const s = skillById(q.skill);
    showModal(`<div class="big">${ic(q.icon || 'scroll')}</div><h3>Quest complete!</h3>
      <p>You have completed ${esc(q.name)}!</p>
      <p class="yellow">+${fmt(q.xp)} ${esc(s?.name || '')} XP<br>+${fmt(q.gp)} GP</p>`, [{ label: 'Continue' }], { cls: 'level', sound: 'level', sparks: true });
    levelUpCheck(q.skill, lv.before, lv.after);
  }
  save();
  render();
}

function buy(item) {
  if (gpBalance() < item.price) { toast('Not enough GP'); return; }
  confirmBox(`<div class="big">${ic(item.icon)}</div><h3>Buy ${esc(item.name)}?</h3><p>Costs ${fmt(item.price)} GP. You have ${fmt(gpBalance())} GP.</p>`, 'Buy', () => {
    D.events.push({ id: uid(), ts: Date.now(), day: today(), type: 'buy', itemId: item.id, label: item.name, price: Number(item.price) || 0, xp: 0, gp: 0 });
    save();
    play('buy');
    toast(`Bought: ${item.name}. Enjoy it!`);
    render();
  });
}

/* ---------------- Activity sheet (tap 1 opens, tap 2 logs) ---------------- */
let sheetAction = null, sheetIntensity = 'moderate';
function openSheet(a) {
  sheetAction = a;
  sheetIntensity = D.meta.lastIntensity[a.id] || 'moderate';
  renderSheet();
  $('#sheet-wrap').hidden = false;
}
function closeSheet() { $('#sheet-wrap').hidden = true; sheetAction = null; }
function renderSheet() {
  const a = sheetAction;
  const unit = a.unit || 'units';
  const seg = a.intensity ? `<div class="seg">${Object.entries(INTENSITY).map(([k, v]) =>
    `<button class="btn ${k === sheetIntensity ? 'on' : ''}" data-a="intensity" data-k="${k}">${v.name}</button>`).join('')}</div>` : '';
  const presets = (a.presets || []).map((p) =>
    `<button class="btn" data-a="preset" data-v="${p}">${fmt(p)} ${esc(unit)}<small>+${fmt(calcXp(a, p, sheetIntensity))} xp</small></button>`).join('');
  $('#sheet').innerHTML = `<h2>${ic(a.icon)}${esc(a.name)}</h2>
    ${seg}
    ${presets ? `<div class="presets">${presets}</div>` : ''}
    <div class="custom"><input type="number" inputmode="decimal" id="custom-units" placeholder="Other amount (${esc(unit)})">
    <button class="btn gold" data-a="custom-log">Log</button></div>
    <button class="btn wide" data-a="close-sheet">Cancel</button>`;
}

/* ---------------- Views ---------------- */
let tab = 'log', selSkill = null, openQuest = null;

function renderHeader() {
  $('#hdr').innerHTML = `<span>Total level: <b>${totalLevel()}</b></span><span class="gp">${ic('coins')} ${fmt(gpBalance())}</span>`;
}

function actionRow(a) {
  const n = logsFor(a.id, today()).length;
  const done = a.maxPerDay > 0 && n >= a.maxPerDay;
  const st = streak([a.id]);
  let sub;
  if (a.per > 0) sub = `${a.base > 0 ? `${fmt(a.base)} + ` : ''}${fmt(a.per)} xp per ${esc((a.unit || 'unit').replace(/s$/, ''))}`;
  else sub = `+${fmt(a.base)} xp`;
  if (n > 0 && !done) sub += ` · ${n} today`;
  // Daily amount goal (like protein): show today's running total instead.
  const goal = D.diaries.find((dy) => dy.period === 'day' && dy.countBy === 'units' && dy.actions.includes(a.id));
  const gp = goal && diaryProgress(goal);
  if (goal) sub = `${fmt(gp.v)} / ${fmt(goal.target)}${esc(a.unit || '')} today · ${fmt(a.per)} xp per ${esc((a.unit || 'unit').replace(/s$/, ''))}`;
  const right = done || gp?.claimed ? ic('check') : (st.n >= 2 ? `${ic('fire')}${st.n}` : '');
  return `<button class="act ${done ? 'done' : ''}" data-a="act" data-id="${esc(a.id)}">
    ${ic(a.icon)}<span class="nm">${esc(a.name)}<small>${sub}</small></span><span class="rt">${right}</span></button>`;
}

function viewLog() {
  let h = '';
  if (D.streaks.length) {
    h += `<section class="panel"><h2>Streaks</h2>`;
    for (const s of D.streaks) {
      const st = streak(s.actions);
      h += `<div class="row"><span class="yellow">${esc(s.name)}</span><span class="${st.todayDone ? 'green' : 'white'}">${ic('fire')} ${plural(st.n, 'day')}${st.n && !st.todayDone ? ' (keep it alive today)' : ''}</span></div>`;
    }
    h += `</section>`;
  }
  for (const s of D.skills) {
    const acts = D.actions.filter((a) => a.skill === s.id);
    if (!acts.length) continue;
    h += `<section class="panel"><h2>${ic(s.icon)}${esc(s.name)}<span class="right">Lv ${levelFor(skillXp(s.id))}</span></h2>${acts.map(actionRow).join('')}</section>`;
  }
  const t = today();
  const evs = D.events.filter((e) => e.day === t).slice().reverse();
  h += `<section class="panel"><h2>Today</h2>`;
  if (!evs.length) h += `<div class="muted">Nothing logged yet. Tap an activity above.</div>`;
  for (const e of evs) {
    const icon = e.type === 'buy' ? 'coins' : e.type === 'diary' ? 'chest' : e.type === 'quest' ? 'scroll' : (actionById(e.actionId)?.icon || 'star');
    let detail = '';
    if (e.type === 'log' && e.units) detail = ` (${fmt(e.units)} ${esc(actionById(e.actionId)?.unit || '')}${e.intensity ? `, ${INTENSITY[e.intensity]?.name.toLowerCase()}` : ''})`;
    const amt = e.type === 'buy' ? `<span class="red">-${fmt(e.price)} gp</span>` : `<span class="white">+${fmt(e.xp)} xp</span>`;
    h += `<div class="list-item">${ic(icon)}<span class="grow yellow small">${esc(e.label)}${detail}</span>${amt}
      ${e.type === 'log' || e.type === 'buy' ? `<button class="x" data-a="undo" data-id="${esc(e.id)}" aria-label="Undo">✕</button>` : ''}</div>`;
  }
  h += `</section>`;
  if (D.diaries.length) {
    h += `<section class="panel"><h2>This week</h2>`;
    for (const dy of D.diaries) {
      const p = diaryProgress(dy);
      const pct = Math.min(100, (p.v / (dy.target || 1)) * 100);
      h += `<div class="diary"><div class="row"><span class="yellow">${esc(dy.name)}</span>
        <span class="${p.claimed ? 'green' : 'white'}">${p.claimed ? ic('chest') + ic('check') : `${fmt(p.v)}/${fmt(dy.target)}`}</span></div>
        <div class="bar ${p.claimed ? '' : 'gold'}"><i style="width:${pct}%"></i></div>
        ${dy.period === 'month' ? '<div class="muted">This month</div>' : dy.period === 'day' ? '<div class="muted">Today</div>' : ''}</div>`;
    }
    h += `</section>`;
  }
  return h;
}

function weekXp() {
  const wk = periodKey(today(), 'week'), last = addDays(wk, -7);
  const cur = {}, prev = {};
  for (const e of D.events) {
    if (!e.skill || !e.xp) continue;
    const pk = periodKey(e.day, 'week');
    if (pk === wk) cur[e.skill] = (cur[e.skill] || 0) + e.xp;
    else if (pk === last) prev[e.skill] = (prev[e.skill] || 0) + e.xp;
  }
  return { cur, prev };
}
function viewWeek() {
  const { cur, prev } = weekXp();
  const sum = (o) => Object.values(o).reduce((t, x) => t + x, 0);
  let h = `<section class="panel"><h2>${ic('stats')}XP this week<span class="right">Last week</span></h2>`;
  for (const s of D.skills) {
    const c = cur[s.id] || 0, p = prev[s.id] || 0;
    const cls = c === 0 ? 'dim' : c >= p ? 'green' : 'white';
    h += `<div class="stat-line">${ic(s.icon)}<span class="grow yellow">${esc(s.name)}</span><span class="${cls}">${c ? '+' + fmt(c) : '0'}</span><span class="wk-prev">${fmt(p)}</span></div>`;
  }
  h += `<div class="stat-line"><span class="grow yellow">Total</span><span class="white">+${fmt(sum(cur))}</span><span class="wk-prev">${fmt(sum(prev))}</span></div>`;
  h += `<div class="muted center">Resets every Monday. Green means you're at or ahead of last week.</div></section>`;
  return h;
}

function viewSkills() {
  let h = viewWeek() + `<section class="panel"><h2>Skills</h2><div class="skills-row"><img class="avatar" src="icons/avatar.svg" alt="Your character"><div class="grid">`;
  for (const s of D.skills) {
    const lv = levelFor(skillXp(s.id));
    h += `<button class="tile ${selSkill === s.id ? 'sel' : ''}" data-a="skill" data-id="${esc(s.id)}">${ic(s.icon)}<span class="lv">${lv}<i>/</i>${lv}</span></button>`;
  }
  h += `<div class="tile total">Total level: <span class="white">${totalLevel()}</span></div></div></div></section>`;
  const s = skillById(selSkill);
  if (s) {
    const xp = skillXp(s.id), lv = levelFor(xp);
    const cur = XP_TABLE[lv], next = XP_TABLE[lv + 1];
    const pct = lv >= MAX_LEVEL ? 100 : ((xp - cur) / (next - cur)) * 100;
    h += `<section class="panel"><h2>${ic(s.icon)}${esc(s.name)}<span class="right">Lv ${lv}</span></h2>
      <div class="stat-line"><span>${esc(s.name)} XP:</span><span>${fmt(xp)}</span></div>
      ${lv < MAX_LEVEL ? `<div class="stat-line"><span>Next level at:</span><span>${fmt(next)}</span></div>
      <div class="stat-line"><span>Remaining XP:</span><span>${fmt(next - xp)}</span></div>` : `<div class="stat-line"><span>Maxed!</span><span>${ic('star')}</span></div>`}
      <div class="bar"><i style="width:${pct}%"></i></div>
      <div class="muted center">${Math.floor(pct)}% to level ${Math.min(lv + 1, MAX_LEVEL)}</div>
    </section>`;
    const acts = D.actions.filter((a) => a.skill === s.id);
    if (acts.length) h += `<section class="panel"><h2>Ways to train</h2>${acts.map(actionRow).join('')}</section>`;
  } else {
    h += `<div class="muted center">Tap a skill to see its details.</div>`;
  }
  return h;
}

function viewQuests() {
  const done = D.quests.filter((q) => D.questState[q.id]?.completedAt).length;
  let h = `<section class="panel"><h2>Quests<span class="right">${done}/${D.quests.length} done</span></h2>`;
  if (!D.quests.length) h += `<div class="muted">No quests yet. Add one under More.</div>`;
  for (const q of D.quests) {
    const st = D.questState[q.id] || { done: [] };
    const n = q.steps.filter((_, i) => st.done[i]).length;
    const cls = st.completedAt ? 'done' : n ? 'going' : 'todo';
    h += `<button class="list-item" data-a="quest" data-id="${esc(q.id)}">${ic(q.icon || 'scroll')}
      <span class="grow quest-name ${cls}">${esc(q.name)}</span><span class="muted">${n}/${q.steps.length}</span></button>`;
    if (openQuest === q.id) {
      const s = skillById(q.skill);
      h += `<div style="padding:6px 4px 12px">
        <p class="white small" style="margin:4px 0 8px">${esc(q.desc)}</p>
        <div class="muted">Reward: ${fmt(q.xp)} ${esc(s?.name || '')} XP, ${fmt(q.gp)} GP</div>
        ${q.steps.map((t, i) => `<button class="step ${st.done[i] ? 'on' : ''}" data-a="qstep" data-id="${esc(q.id)}" data-i="${i}" ${st.completedAt ? 'disabled' : ''}>
          <span class="box">${st.done[i] ? ic('check') : ''}</span><span>${esc(t)}</span></button>`).join('')}
      </div>`;
    }
  }
  h += `</section>`;
  return h;
}

function viewShop() {
  const g = gpBalance();
  let h = `<section class="panel center"><div class="muted">Coins in your pouch</div><div style="font-size:34px" class="yellow">${ic('coins', 'xl')} ${fmt(g)} gp</div></section>`;
  h += `<section class="panel"><h2>Rewards</h2>`;
  if (!D.shop.length) h += `<div class="muted">No rewards yet. Add some under More.</div>`;
  for (const it of D.shop) {
    h += `<div class="list-item">${ic(it.icon, 'lg')}<span class="grow yellow">${esc(it.name)}<br><span class="muted">${fmt(it.price)} gp</span></span>
      <button class="btn gold" data-a="buy" data-id="${esc(it.id)}" ${g < it.price ? 'disabled' : ''}>Buy</button></div>`;
  }
  h += `</section>`;
  const buys = D.events.filter((e) => e.type === 'buy').slice(-10).reverse();
  if (buys.length) {
    h += `<section class="panel"><h2>Recent purchases</h2>${buys.map((e) =>
      `<div class="list-item"><span class="grow yellow small">${esc(e.label)}</span><span class="muted">${esc(e.day)}</span><span class="red">-${fmt(e.price)}</span></div>`).join('')}</section>`;
  }
  return h;
}

const SECTIONS = [
  ['skills', 'Skills'], ['actions', 'Activities'], ['diaries', 'Diaries (weekly or monthly goals)'],
  ['streaks', 'Streaks'], ['quests', 'Quests'], ['shop', 'Shop rewards'],
];

function viewMore() {
  const lb = D.meta.lastBackup;
  const days = lb ? Math.floor((Date.now() - lb) / 864e5) : null;
  let h = `<section class="panel"><h2>Backup</h2>
    <div class="${days === null || days > 7 ? 'red' : 'muted'}">${days === null ? 'Never backed up.' : `Last backup: ${days === 0 ? 'today' : plural(days, 'day') + ' ago'}.`}</div>
    <div class="muted">Your progress lives on this phone. Back up weekly and save the file to iCloud Drive or Files.</div>
    <div class="btn-row" style="margin-top:10px"><button class="btn gold" data-a="backup">Backup to file</button><button class="btn" data-a="restore">Restore</button></div></section>`;
  for (const [k, label] of SECTIONS) {
    h += `<section class="panel"><h2>${label}</h2>`;
    for (const it of D[k]) {
      const extra = k === 'actions' ? skillById(it.skill)?.name || '' : k === 'shop' ? `${fmt(it.price)} gp` : '';
      h += `<button class="list-item" data-a="edit" data-k="${k}" data-id="${esc(it.id)}">${it.icon ? ic(it.icon) : ''}<span class="grow yellow">${esc(it.name)}</span><span class="muted">${esc(extra)} ✎</span></button>`;
    }
    h += `<button class="btn wide" data-a="add" data-k="${k}">+ Add</button></section>`;
  }
  h += `<section class="panel"><h2>Settings</h2>
    <label class="check"><input type="checkbox" data-a="setting" data-k="sound" ${D.settings.sound ? 'checked' : ''}> Sound effects</label>
    <div class="muted small">Sounds won't play if your phone is on silent.</div>
    <div class="field" style="margin-top:12px"><label>GP earned per 100 XP</label><input type="number" inputmode="decimal" data-a="setting" data-k="gpPer100Xp" value="${esc(D.settings.gpPer100Xp)}"></div>
    <div class="field"><label>New day starts at (hour, 0 to 6)</label><input type="number" inputmode="numeric" data-a="setting" data-k="dayStartHour" value="${esc(D.settings.dayStartHour)}"></div>
    <div class="muted small">With 3, anything logged before 3 AM counts for the day before.</div>
  </section>
  <section class="panel"><h2>Danger zone</h2><button class="btn danger wide" data-a="reset">Erase everything</button></section>
  <div class="muted center small" style="margin-bottom:10px">OSRS Life v1</div>`;
  return h;
}

function renderNav() {
  document.querySelectorAll('#nav [data-icon]').forEach((el) => { el.innerHTML = ic(el.dataset.icon); });
}

function render() {
  renderHeader();
  const views = { log: viewLog, skills: viewSkills, quests: viewQuests, shop: viewShop, more: viewMore };
  $('#view').innerHTML = views[tab]();
  document.querySelectorAll('#nav button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
}

/* ---------------- Editor (generic form) ---------------- */
const SCHEMAS = {
  skills: { title: 'Skill', fields: [['name', 'text', 'Name'], ['icon', 'icon', 'Icon']],
    blank: () => ({ name: '', icon: 'star' }) },
  actions: { title: 'Activity', fields: [
    ['name', 'text', 'Name'], ['icon', 'icon', 'Icon'], ['skill', 'skill', 'Skill it trains'],
    ['base', 'num', 'XP per log (flat)'], ['per', 'num', 'XP per unit (0 = one-tap, no amount)'],
    ['unit', 'text', 'Unit name (min, pages, prospects)'], ['presets', 'nums', 'Quick buttons (comma separated, like 15, 30, 60)'],
    ['intensity', 'bool', 'Ask for intensity (light, moderate, hard)'],
    ['maxPerDay', 'num', 'Max logs per day (0 = no limit)'], ['maxUnits', 'num', 'Max units per day (0 = no limit)']],
    blank: () => ({ name: '', icon: 'star', skill: D.skills[0]?.id, base: 500, per: 0, unit: '', presets: [], intensity: false, maxPerDay: 1, maxUnits: 0 }) },
  diaries: { title: 'Diary', fields: [
    ['name', 'text', 'Name'], ['skill', 'skill', 'Skill that gets the chest XP'], ['actions', 'actions', 'Counts these activities'],
    ['target', 'num', 'Target'], ['countBy', 'select', 'Count', [['days', 'Days with a log'], ['units', 'Total amount (minutes, pages, etc.)'], ['logs', 'Number of logs']]],
    ['period', 'select', 'Resets every', [['day', 'Day'], ['week', 'Week (Monday)'], ['month', 'Month']]], ['xp', 'num', 'Chest XP'], ['gp', 'num', 'Chest GP']],
    blank: () => ({ name: '', skill: D.skills[0]?.id, actions: [], target: 3, countBy: 'days', period: 'week', xp: 5000, gp: 1000 }) },
  streaks: { title: 'Streak', fields: [['name', 'text', 'Name'], ['actions', 'actions', 'Any of these keeps it alive']],
    blank: () => ({ name: '', actions: [] }) },
  quests: { title: 'Quest', fields: [
    ['name', 'text', 'Name'], ['icon', 'icon', 'Icon'], ['desc', 'text', 'Description'], ['skill', 'skill', 'Skill that gets the XP'],
    ['xp', 'num', 'Reward XP'], ['gp', 'num', 'Reward GP'], ['steps', 'lines', 'Steps (one per line)']],
    blank: () => ({ name: '', icon: 'scroll', desc: '', skill: D.skills[0]?.id, xp: 20000, gp: 5000, steps: [] }) },
  shop: { title: 'Reward', fields: [['name', 'text', 'Name'], ['icon', 'icon', 'Icon'], ['price', 'num', 'Price (GP)']],
    blank: () => ({ name: '', icon: 'gift', price: 5000 }) },
};

let editing = null; // { k, id|null }
function openEditor(k, id) {
  editing = { k, id };
  const sc = SCHEMAS[k];
  const it = id ? D[k].find((x) => x.id === id) : sc.blank();
  let h = `<section class="panel"><h2>${id ? 'Edit' : 'New'} ${sc.title.toLowerCase()}</h2>`;
  for (const [f, type, label, opts] of sc.fields) {
    const v = it[f];
    h += `<div class="field">`;
    if (type === 'bool') h += `<label class="check"><input type="checkbox" name="${f}" ${v ? 'checked' : ''}> ${esc(label)}</label>`;
    else {
      h += `<label>${esc(label)}</label>`;
      if (type === 'text') h += `<input type="text" name="${f}" value="${esc(v)}">`;
      if (type === 'icon') h += `<input type="hidden" name="${f}" value="${esc(v)}"><div class="icon-pick">${Object.keys(SPRITES).map((n) =>
        `<button type="button" class="${n === v ? 'on' : ''}" data-a="pick-icon" data-n="${n}">${ic(n)}</button>`).join('')}</div>`;
      if (type === 'num') h += `<input type="number" inputmode="decimal" name="${f}" value="${esc(v ?? 0)}">`;
      if (type === 'nums') h += `<input type="text" inputmode="decimal" name="${f}" value="${esc((v || []).join(', '))}">`;
      if (type === 'lines') h += `<textarea name="${f}">${esc((v || []).join('\n'))}</textarea>`;
      if (type === 'skill') h += `<select name="${f}">${D.skills.map((s) => `<option value="${esc(s.id)}" ${s.id === v ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select>`;
      if (type === 'select') h += `<select name="${f}">${opts.map(([val, l]) => `<option value="${val}" ${val === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
      if (type === 'actions') h += D.actions.map((a) => `<label class="check"><input type="checkbox" name="${f}" value="${esc(a.id)}" ${(v || []).includes(a.id) ? 'checked' : ''}> ${ic(a.icon)} ${esc(a.name)}</label>`).join('');
    }
    h += `</div>`;
  }
  h += `<div class="btn-row"><button class="btn" data-a="ed-cancel">Cancel</button><button class="btn gold" data-a="ed-save">Save</button></div>
    ${id ? `<button class="btn danger wide" data-a="ed-delete">Delete</button>` : ''}</section>`;
  const ed = $('#editor');
  ed.innerHTML = h;
  ed.hidden = false;
  ed.scrollTop = 0;
}
function closeEditor() { $('#editor').hidden = true; editing = null; }

function saveEditor() {
  const { k, id } = editing;
  const sc = SCHEMAS[k];
  const ed = $('#editor');
  const out = {};
  for (const [f, type] of sc.fields) {
    if (type === 'bool') out[f] = ed.querySelector(`[name="${f}"]`).checked;
    else if (type === 'actions') out[f] = [...ed.querySelectorAll(`[name="${f}"]:checked`)].map((x) => x.value);
    else {
      const raw = ed.querySelector(`[name="${f}"]`).value;
      if (type === 'num') out[f] = Math.max(0, Number(raw) || 0);
      else if (type === 'nums') out[f] = raw.split(/[,\s]+/).map(Number).filter((n) => n > 0);
      else if (type === 'lines') out[f] = raw.split('\n').map((s) => s.trim()).filter(Boolean);
      else out[f] = raw.trim();
    }
  }
  if (!out.name) { toast('Give it a name first'); return; }
  if (k === 'quests' && !out.steps.length) { toast('A quest needs at least one step'); return; }
  if ((k === 'diaries' || k === 'streaks') && !out.actions.length) { toast('Pick at least one activity'); return; }
  if (id) {
    const it = D[k].find((x) => x.id === id);
    Object.assign(it, out);
  } else {
    D[k].push(Object.assign({ id: uid() }, out));
  }
  save();
  closeEditor();
  render();
  toast('Saved');
}

function deleteItem() {
  const { k, id } = editing;
  const it = D[k].find((x) => x.id === id);
  if (k === 'skills') {
    const used = D.actions.some((a) => a.skill === id) || D.diaries.some((d) => d.skill === id) || D.quests.some((q) => q.skill === id);
    if (used) { toast('Move or delete the activities, diaries and quests using this skill first'); return; }
  }
  confirmBox(`<h3>Delete ${esc(it.name)}?</h3><p>${k === 'skills' ? 'Its XP history stays saved, but the skill disappears.' : 'XP you already earned is kept.'}</p>`, 'Delete', () => {
    D[k] = D[k].filter((x) => x.id !== id);
    if (k === 'actions') { for (const d of D.diaries) d.actions = d.actions.filter((a) => a !== id); for (const s of D.streaks) s.actions = s.actions.filter((a) => a !== id); }
    if (k === 'quests') delete D.questState[id];
    save();
    closeEditor();
    render();
  }, 'danger');
}

/* ---------------- Backup & restore ---------------- */
async function backup() {
  const json = JSON.stringify({ app: 'osrs-life', version: 1, exportedAt: new Date().toISOString(), data: D });
  const name = `osrs-life-backup-${today()}.json`;
  const file = new File([json], name, { type: 'application/json' });
  const done = () => { D.meta.lastBackup = Date.now(); save(); render(); };
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: 'OSRS Life backup' });
      done(); toast('Backup saved'); return;
    }
  } catch (e) { if (e.name === 'AbortError') return; }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  done(); toast('Backup downloaded');
}
function restoreFile(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const parsed = JSON.parse(r.result);
      const data = parsed.data || parsed;
      if (!data || !Array.isArray(data.events) || !Array.isArray(data.skills)) throw new Error('bad file');
      confirmBox(`<h3>Restore backup?</h3><p>This replaces everything on this phone with the backup (${plural(data.events.length, 'entry')}).</p>`, 'Restore', () => {
        D = migrate(data); save(); render(); toast('Backup restored');
      }, 'danger');
    } catch (e) { toast("That file isn't an OSRS Life backup"); }
  };
  r.readAsText(file);
}

/* ---------------- Event wiring ---------------- */
document.addEventListener('click', (ev) => {
  const t = ev.target.closest('[data-a], [data-tab]');
  if (!t) {
    if (ev.target.id === 'sheet-wrap') closeSheet();
    return;
  }
  audio(); // unlock sound on first tap (iPhone requirement)
  if (t.dataset.tab) { tab = t.dataset.tab; render(); window.scrollTo(0, 0); return; }
  const id = t.dataset.id;
  switch (t.dataset.a) {
    case 'act': {
      const a = actionById(id);
      if (!a) return;
      if (needsSheet(a)) {
        const n = logsFor(a.id, today()).length;
        if (a.maxPerDay > 0 && n >= a.maxPerDay) { toast(`${a.name}: already done today`); return; }
        openSheet(a);
      } else logAction(a);
      break;
    }
    case 'intensity': sheetIntensity = t.dataset.k; renderSheet(); break;
    case 'preset': { const a = sheetAction; closeSheet(); logAction(a, Number(t.dataset.v), sheetIntensity); break; }
    case 'custom-log': {
      const v = Number($('#custom-units').value);
      if (!(v > 0)) { toast('Enter an amount'); return; }
      const a = sheetAction; closeSheet(); logAction(a, v, sheetIntensity); break;
    }
    case 'close-sheet': closeSheet(); break;
    case 'undo': {
      const e = D.events.find((x) => x.id === id);
      if (!e) return;
      confirmBox(`<h3>Undo this?</h3><p>${esc(e.label)}${e.type === 'buy' ? ` (${fmt(e.price)} gp refunded)` : ` (-${fmt(e.xp)} xp)`}</p>`, 'Undo', () => {
        D.events = D.events.filter((x) => x.id !== id); save(); render();
      }, 'danger');
      break;
    }
    case 'modal-btn': {
      const b = $('#modal')._buttons?.[Number(t.dataset.i)];
      nextModal();
      if (b && b.fn) b.fn();
      break;
    }
    case 'skill': selSkill = selSkill === id ? null : id; render(); break;
    case 'quest': openQuest = openQuest === id ? null : id; render(); break;
    case 'qstep': toggleStep(id, Number(t.dataset.i)); break;
    case 'buy': { const it = D.shop.find((x) => x.id === id); if (it) buy(it); break; }
    case 'backup': backup(); break;
    case 'restore': $('#restore-file').click(); break;
    case 'edit': openEditor(t.dataset.k, id); break;
    case 'add': openEditor(t.dataset.k, null); break;
    case 'pick-icon':
      $('#editor [name="icon"]').value = t.dataset.n;
      document.querySelectorAll('.icon-pick button').forEach((b) => b.classList.toggle('on', b === t));
      break;
    case 'ed-cancel': closeEditor(); break;
    case 'ed-save': saveEditor(); break;
    case 'ed-delete': deleteItem(); break;
    case 'reset':
      confirmBox('<h3>Erase everything?</h3><p>All XP, GP, quests and your custom setup will be gone. Make a backup first.</p>', 'Erase', () => {
        confirmBox('<h3>Really erase?</h3><p>This cannot be undone.</p>', 'Yes, erase it all', () => {
          D = defaultData(); save(); tab = 'log'; render(); toast('Fresh start');
        }, 'danger');
      }, 'danger');
      break;
  }
});

document.addEventListener('change', (ev) => {
  const t = ev.target;
  if (t.id === 'restore-file' && t.files[0]) { restoreFile(t.files[0]); t.value = ''; return; }
  if (t.dataset.a === 'setting') {
    const k = t.dataset.k;
    if (t.type === 'checkbox') D.settings[k] = t.checked;
    else {
      let v = Math.max(0, Number(t.value) || 0);
      if (k === 'dayStartHour') v = Math.min(6, Math.floor(v));
      D.settings[k] = v;
    }
    save(); render(); toast('Saved');
  }
});

// Refresh when the app comes back to the front (new day, etc.)
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

renderNav();
render();
