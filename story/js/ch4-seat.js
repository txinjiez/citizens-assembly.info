// Chapter 4: the seat. Who participates, how they're chosen, what a seat pays.
import { tray } from './units.js';
import { scaleChart, groupPiles, hexSpiral, hexPath, spiralExtent } from './charts.js';
import { tag } from './overlay.js';
import { state, lead, focus, leadNote, picks, stampOf, shortName, fmt, fill } from './state.js';
import { isMissing } from './load.js';
import { matrix } from './matrix.js';

const payTotal = d => (d.pay.kind === 'total' ? d.pay.amount : null);
const accent = l => (l.own ? stampOf(l.d) : '#0cb8ae');
let payRevealed = false;

function methodGroup(d) {
  if (!d.selection) return null;
  if (/^stratified/i.test(d.selection)) return 'Stratified random selection';
  return d.selection;
}

export const ACCESS = [
  { label: 'Travel reimbursement', col: 'Travel Reimbursement' },
  { label: 'Childcare', col: 'Childcare Provided' },
  { label: 'Accessibility accommodations', col: 'Accessibility Accommodations' },
  { label: 'Languages supported', col: 'Languages Supported' }
];

export function init(ctx) {
  const slider = document.getElementById('payGuess');
  const out = document.getElementById('payGuessOut');
  const show = () => { out.textContent = fmt.usd(+slider.value); };
  slider.addEventListener('input', show);
  show();
  document.getElementById('payReveal').addEventListener('click', () => {
    state.guesses.pay = +slider.value;
    payRevealed = true;
    document.getElementById('payAnswer').hidden = false;
    ctx.rerender('pay-guess');
  });
}

export function update() {
  const all = state.data;
  const l1 = focus('seat-open', hasSeats);
  fill('seatLeadName', l1.d ? shortName(l1.d) : '');
  fill('seatLeadCount', l1.d ? fmt.n(l1.d.finalCount) : '');
  fill('seatLeadNote', leadNote(l1));

  const counts = all.map(d => d.finalCount).filter(v => v != null);
  fill('seatMin', fmt.n(Math.min(...counts)));
  fill('seatMax', fmt.n(Math.max(...counts)));
  fill('seatMissing', all.length - counts.length);

  const l2 = focus('pay-guess', hasPay);
  fill('payLeadName', l2.d ? shortName(l2.d) : '');
  fill('payLeadValue', l2.d ? fmt.usd(payTotal(l2.d)) : '');
  fill('payLeadNote', leadNote(l2));

  const pays = all.map(payTotal).filter(v => v != null);
  fill('payMin', fmt.usd(Math.min(...pays)));
  fill('payMax', fmt.usd(Math.max(...pays)));
  fill('payDerived', all.filter(d => d.pay.derived).length);
  fill('payHourlyOnly', all.filter(d => d.pay.kind === 'hourly').length);

  const lottery = all.filter(d => /lottery|random/i.test(d.selection || '')).length;
  fill('methodLottery', lottery);
  fill('methodStrat', all.filter(d => methodGroup(d) === 'Stratified random selection').length);
  fill('methodMissing', all.filter(d => !d.selection).length);

  const anyAccess = all.filter(d => ACCESS.some(a => !isMissing(d.raw[a.col]))).length;
  fill('accessAny', anyAccess);
  fill('accessN', all.length);
}

// A honeycomb of seats: filled seats in colour, planned-but-empty seats outlined.
function room(o, cx, cy, filled, planned, s, color) {
  const total = Math.max(filled ?? 0, planned ?? 0);
  const cells = hexSpiral(total);
  const g = o.g.append('g');
  cells.forEach((p, i) => {
    const isFilled = filled != null && i < filled;
    g.append('path').attr('d', hexPath(cx + p.x * s, cy + p.y * s, s * 0.92))
      .attr('class', isFilled ? 'seat' : 'seat empty')
      .attr('fill', isFilled ? color : 'none').attr('stroke', isFilled ? 'none' : color);
  });
}

function seatSize(n, w, h) {
  const e = spiralExtent(n);
  return Math.min(w / (e.w * 1.8), h / (e.h * 1.05), 16);
}

const hasSeats = d => d.finalCount != null;
const hasPay = d => payTotal(d) != null;
export const focusSteps = { 'seat-open': hasSeats, 'pay-guess': hasPay };

export const steps = {
  'seat-open': ctx => {
    const { o, W, H } = ctx;
    const l = focus('seat-open', hasSeats);
    const spec = new Map();
    const envW = Math.min(W * 0.28, 110);
    if (l.d) spec.set(l.d.slug, { x: W / 2, y: 16 + envW / 3.2, w: envW, rot: 0, raised: true });
    tray(ctx.units, W, H, spec);
    ctx.apply(spec);
    if (!l.d) return;
    const top = 40 + envW / 1.6, bottom = H - Math.min(44, H * 0.09) - 20;
    const n = Math.max(l.d.finalCount, l.d.target ?? 0);
    const s = seatSize(n, W * 0.9, bottom - top);
    room(o, W / 2, (top + bottom) / 2, l.d.finalCount, l.d.target, s, accent(l));
  },

  'seat-compare': ctx => {
    const { o, W, H } = ctx;
    const cases = (picks().length ? picks() : [lead(d => d.finalCount != null).d]).filter(Boolean);
    const spec = new Map();
    const colW = W / cases.length;
    const envW = Math.min(colW * 0.5, 96);
    const top = 50 + envW / 1.6, bottom = H - Math.min(44, H * 0.09) - 24;
    const maxN = Math.max(1, ...cases.map(d => Math.max(d.finalCount ?? 0, d.target ?? 0)));
    const s = seatSize(maxN, colW * 0.92, bottom - top - 30);
    cases.forEach((d, i) => {
      const cx = i * colW + colW / 2;
      spec.set(d.slug, { x: cx, y: 16 + envW / 3.2, w: envW, rot: 0, raised: true });
      const color = stampOf(d) || '#0cb8ae';
      room(o, cx, (top + bottom) / 2, d.finalCount, d.target, s, color);
      const line = d.finalCount != null
        ? `<b>${fmt.n(d.finalCount)}</b>${d.target ? ` of ${fmt.n(d.target)}` : ''} seats`
        : `<b>?</b>${d.target ? ` of ${fmt.n(d.target)}` : ''} seats`;
      const roomH = s * spiralExtent(maxN).h * 0.9;
      tag(o, cx, (top + bottom) / 2 + roomH / 2 + 8, line, { stamp: color, anchor: 'top' });
    });
    tray(ctx.units, W, H, spec);
    ctx.apply(spec);
  },

  'seat-all': ctx => {
    const res = scaleChart(ctx.o, ctx.units, ctx.W, ctx.H, {
      value: d => d.finalCount, tickFmt: fmt.n, axisLabel: 'Residents seated', pileLabel: 'final count not recorded'
    });
    ctx.apply(res.spec);
  },

  'pay-guess': ctx => {
    const { o, W, H } = ctx;
    const l = focus('pay-guess', hasPay);
    const spec = new Map();
    const envW = Math.min(W * 0.3, 140);
    if (l.d) spec.set(l.d.slug, { x: W / 2, y: 16 + envW / 3.2, w: envW, rot: -2, raised: true });
    tray(ctx.units, W, H, spec);
    ctx.apply(spec);
    if (!l.d) return;
    const top = 50 + envW / 1.6, bottom = H - Math.min(44, H * 0.09) - 30;
    const guess = state.guesses.pay;
    if (!payRevealed || guess == null) {
      tag(o, W / 2, (top + bottom) / 2, '<span class="huge-q">$?</span><br>for one seat', { cls: 'big-tag' });
      return;
    }
    // Isotype: one note = $100. Two stacks side by side: actual and the reader's guess.
    const answer = payTotal(l.d);
    const unit = 100;
    const maxNotes = Math.ceil(Math.max(answer, guess) / unit);
    const noteH = Math.min(14, (bottom - top - 30) / Math.max(1, maxNotes));
    const noteW = Math.min(W * 0.28, 120);
    const stack = (cx, value, filled, label) => {
      const n = value / unit;
      for (let i = 0; i < Math.ceil(n); i++) {
        const frac = Math.min(1, n - i);
        o.g.append('rect').attr('class', filled ? 'note-bill' : 'note-bill guess')
          .attr('x', cx - noteW / 2).attr('y', bottom - (i + 1) * noteH)
          .attr('width', noteW * frac).attr('height', noteH * 0.8).attr('rx', 2)
          .attr('fill', filled ? accent(l) : 'none');
      }
      tag(o, cx, bottom + 4, label, { anchor: 'top', cls: filled ? '' : 'guess-tag' });
    };
    stack(W * 0.33, answer, true, `Actual: <b>${fmt.usd(answer)}</b>`);
    stack(W * 0.67, guess, false, `Your guess: <b>${fmt.usd(guess)}</b>`);
    tag(o, W / 2, top, 'One bill = $100', { cls: 'legend-tag' });
  },

  'pay-scale': ctx => {
    const res = scaleChart(ctx.o, ctx.units, ctx.W, ctx.H, {
      value: payTotal, tickFmt: fmt.usd, axisLabel: 'Total paid per participant',
      pileLabel: 'pay not recorded', guess: state.guesses.pay ?? null, mark: 'dollar'
    });
    ctx.apply(res.spec);
  },

  'seat-method': ctx => {
    const groups = {};
    ctx.units.forEach(u => { const g = methodGroup(u.d) || '?'; (groups[g] = groups[g] || []).push(u); });
    const list = Object.entries(groups).filter(([k]) => k !== '?')
      .sort((a, b) => b[1].length - a[1].length)
      .map(([label, items]) => ({ label, items }));
    list.push({ label: 'method not recorded', items: groups['?'] || [], unknown: true });
    ctx.apply(groupPiles(ctx.o, list, ctx.W, ctx.H));
  },

  'seat-access': ctx => {
    ctx.apply(matrix(ctx.o, ctx.units, ACCESS.map(a => ({ label: a.label, has: d => !isMissing(d.raw[a.col]) })), ctx.W, ctx.H));
  }
};
