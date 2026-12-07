// Shared story state: the reader's picks, their guesses, and helpers that every chapter uses.
import { isMissing } from './load.js';

export const STAMPS = ['#fd6b54', '#0e8ac2', '#fab930'];
export const NEUTRAL = '#c9d4d8';
export const TODAY = new Date().toISOString().slice(0, 10);

export const state = {
  data: [],
  selected: [],          // keys, in pick order (max 3)
  guesses: {},           // { perSeat, pay }
  focus: {},             // step id -> key the reader chose to look at instead of the default
  listeners: new Set()
};

export function onSelection(fn) { state.listeners.add(fn); }
export function setSelection(keys) {
  state.selected = keys.slice(0, 3);
  state.listeners.forEach(fn => fn());
}
export function toggle(key) {
  const s = state.selected;
  if (s.includes(key)) setSelection(s.filter(k => k !== key));
  else if (s.length < 3) setSelection([...s, key]);
  else setSelection([...s.slice(1), key]); // drop the oldest pick
}
export function stampOf(d) {
  const i = state.selected.indexOf(d.key);
  return i === -1 ? null : STAMPS[i];
}
export function picks() {
  return state.selected.map(k => state.data.find(d => d.key === k)).filter(Boolean);
}

// The case a chapter opens with: the reader's first pick that records the field,
// otherwise the assembly with the most complete record that does.
export function lead(has) {
  const own = picks().find(has);
  if (own) return { d: own, own: true };
  const pool = state.data.filter(has);
  if (!pool.length) return { d: null, own: false };
  const score = d => Object.values(d.raw).filter(v => !isMissing(v)).length;
  return { d: pool.sort((a, b) => score(b) - score(a))[0], own: false };
}
// Steps that zoom into one assembly: the reader's choice for that step, else the default lead.
export function focus(step, has, { ignoreChoice = false } = {}) {
  const k = ignoreChoice ? null : state.focus[step];
  const d = k ? state.data.find(x => x.key === k && has(x)) : null;
  return d ? { d, own: state.selected.includes(d.key), chosen: true } : lead(has);
}
export function leadNote(l) {
  return l.d && !l.own && !l.chosen ? `None of your picks records this, so here is ${shortName(l.d)}.` : '';
}

export function shortName(d) {
  let p = d.city && d.city.length <= 16 && !/[(,/]/.test(d.city) ? d.city : d.state;
  if (p === 'USA') p = 'US';
  if (!p) p = 'Unnamed';
  return `${p} ’${String(d.year ?? '').slice(2)}`;
}

export const fmt = {
  n: v => (v == null ? '—' : Math.round(v).toLocaleString('en-US')),
  usd: v => (v == null ? '—' : '$' + Math.round(v).toLocaleString('en-US')),
  pct: v => (v == null ? '—' : `${Math.round(v * 100)}%`)
};

export function fill(key, value) {
  document.querySelectorAll(`[data-fill="${key}"]`).forEach(el => { el.textContent = value; });
}

export function median(xs) {
  const s = xs.filter(x => x != null).sort((a, b) => a - b);
  if (!s.length) return null;
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// Seats an assembly filled; falls back to its target only where noted by the caller.
export const seats = d => d.finalCount;

// The endings a missing government reply can have (chapter 9 and the ending).
export function replyEnding(d) {
  if (d.responseLink || d.accepted != null) return 'Reply on record';
  if (d.status === 'Paused') return 'Paused';
  const future = v => v && /^\d{4}-\d{2}-\d{2}$/.test(v) && v > TODAY;
  if (['Planned', 'Recruiting', 'Ongoing'].includes(d.status) || future(d.reportDate) || future(d.endISO)) return 'Not yet due';
  if (d.verified) return 'Not found in reviewed sources';
  return 'Not researched';
}

// The trail each invitation leaves (ending chapter).
export const TRAIL = [
  { key: 'participation', label: 'Participation',
    promised: d => d.target != null, documented: d => d.finalCount != null },
  { key: 'deliberation', label: 'Deliberation',
    promised: d => !!d.start, documented: d => d.days != null || d.hours != null },
  { key: 'recommendations', label: 'Recommendations',
    promised: d => !!d.mandate, documented: d => d.recommendations != null || !!d.reportUrl || d.reportUrlMalformed },
  { key: 'response', label: 'Response',
    promised: d => !!d.sponsor, documented: d => !!d.responseLink || d.accepted != null },
  { key: 'action', label: 'Documented action',
    promised: () => false, documented: d => (d.implemented ?? 0) > 0 || !!d.implEvidence }
];
