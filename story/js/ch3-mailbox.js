// Chapter 3: the mailbox. Who gets invited?
import { tray } from './units.js';
import { scaleChart } from './charts.js';
import { tag } from './overlay.js';
import { state, lead, focus, leadNote, picks, stampOf, shortName, fmt, fill, median } from './state.js';
import { esc } from './util.js';

const perSeat = d => (d.invitesSent && d.finalCount ? d.invitesSent / d.finalCount : null);
const replyRate = d => (d.invitesSent && d.responded != null ? d.responded / d.invitesSent : null);
const LETTER_UNIT = 100;
const hasPerSeat = d => perSeat(d) != null;
const hasPool = d => d.responded != null && d.finalCount != null;
// Steps that zoom into one assembly, and what an assembly needs to be shown there.
export const focusSteps = { 'mail-guess': hasPerSeat, 'mail-lottery': hasPool };

const METRICS = {
  perSeat: { value: perSeat, log: true, label: 'Letters mailed per seat filled (log scale)', fmt: fmt.n, pile: 'missing letters or seats' },
  sent: { value: d => d.invitesSent, log: true, label: 'Invitations mailed (log scale)', fmt: fmt.n, pile: 'not recorded' },
  reply: { value: replyRate, log: false, label: 'Share of letters that got a yes', fmt: fmt.pct, pile: 'missing letters or replies' }
};
let metric = 'perSeat';
let revealed = false;

const accent = l => (l.own ? stampOf(l.d) : '#0cb8ae');

function guessFromSlider(v) { return Math.round(10 ** (Number(v) / 25)); } // 0..100 -> 1..10,000

export function init(ctx) {
  const slider = document.getElementById('perSeatGuess');
  const out = document.getElementById('perSeatGuessOut');
  const show = () => { out.textContent = fmt.n(guessFromSlider(slider.value)); };
  slider.addEventListener('input', show);
  show();
  document.getElementById('perSeatReveal').addEventListener('click', () => {
    state.guesses.perSeat = guessFromSlider(slider.value);
    revealed = true;
    document.getElementById('perSeatAnswer').hidden = false;
    ctx.rerender('mail-guess');
  });
  document.getElementById('mailMetric').addEventListener('click', e => {
    const b = e.target.closest('[data-metric]');
    if (!b) return;
    metric = b.dataset.metric;
    document.querySelectorAll('#mailMetric [data-metric]').forEach(x => x.setAttribute('aria-pressed', x === b));
    ctx.rerender('mail-scale');
  });
  document.getElementById('lotteryAgain').addEventListener('click', () => ctx.rerender('mail-lottery'));
}

export function update() {
  const all = state.data;
  const l1 = lead(d => d.invitesSent != null);
  fill('mailLeadName', l1.d ? shortName(l1.d) : '');
  fill('mailLeadSent', l1.d ? fmt.n(l1.d.invitesSent) : '');
  fill('mailLeadNote', leadNote(l1));
  const sent = all.map(d => d.invitesSent).filter(v => v != null);
  fill('sentN', sent.length);
  fill('sentMin', fmt.n(Math.min(...sent)));
  fill('sentMax', fmt.n(Math.max(...sent)));

  const l2 = focus('mail-guess', hasPerSeat);
  fill('perSeatName', l2.d ? shortName(l2.d) : '');
  fill('perSeatValue', l2.d ? fmt.n(perSeat(l2.d)) : '');
  fill('perSeatNote', leadNote(l2));

  const ps = all.map(perSeat).filter(v => v != null);
  fill('perSeatMin', fmt.n(Math.min(...ps)));
  fill('perSeatMax', fmt.n(Math.max(...ps)));
  fill('perSeatN', ps.length);

  const rr = all.map(replyRate).filter(v => v != null);
  fill('replyMedian', fmt.pct(median(rr)));
  fill('replyN', rr.length);

  const l3 = focus('mail-lottery', hasPool);
  fill('lotteryName', l3.d ? shortName(l3.d) : '');
  fill('lotteryPool', l3.d ? fmt.n(l3.d.responded) : '');
  fill('lotterySeats', l3.d ? fmt.n(l3.d.finalCount) : '');
  fill('lotteryNote', leadNote(l3));
}

// One assembly's envelope, large, with everything else in the tray.
function spotlight(ctx, d, x, y, w) {
  const spec = new Map();
  if (d) spec.set(d.slug, { x, y, w, rot: -2, raised: true });
  tray(ctx.units, ctx.W, ctx.H, spec);
  return spec;
}

function drawLetters(o, x0, y0, wBox, count, unit, pitch, color, { outline = false } = {}) {
  // One mark = `unit` letters; the last mark is scaled by area for a remainder.
  const marks = count / unit;
  const perRow = Math.max(1, Math.floor(wBox / pitch));
  const full = Math.floor(marks);
  const frac = marks - full;
  const g = o.g.append('g');
  const total = full + (frac > 0.01 ? 1 : 0);
  for (let i = 0; i < total; i++) {
    const c = i % perRow, r = Math.floor(i / perRow);
    const k = i === full ? Math.sqrt(frac) : 1;
    const s = pitch * 0.78 * k;
    g.append('rect')
      .attr('x', x0 + c * pitch + (pitch * 0.78 - s) / 2).attr('y', y0 + r * pitch + (pitch * 0.78 - s) / 2)
      .attr('width', s).attr('height', s * 0.72).attr('rx', Math.min(1.5, s / 4))
      .attr('fill', outline ? 'none' : color).attr('stroke', outline ? color : 'none');
  }
  return Math.ceil(total / perRow) * pitch;
}

export const steps = {
  'mail-open': ctx => {
    // Every assembly on one scale of invitations mailed; the reader's picks are labelled.
    const m = METRICS.sent;
    const res = scaleChart(ctx.o, ctx.units, ctx.W, ctx.H - 50, {
      value: m.value, log: m.log, tickFmt: m.fmt, axisLabel: m.label, pileLabel: m.pile, guess: null
    });
    ctx.apply(res.spec);
  },

  'mail-guess': ctx => {
    const l = focus('mail-guess', hasPerSeat);
    const { o, W, H } = ctx;
    const env = Math.min(W * 0.3, 150);
    const spec = spotlight(ctx, l.d, W * 0.5, H * 0.16, env);
    ctx.apply(spec);
    if (!l.d) return;
    const top = H * 0.16 + env / 3.2 + 20;
    const guess = state.guesses.perSeat;
    if (!revealed || guess == null) {
      tag(o, W / 2, top + (H * 0.5) / 2, '<span class="huge-q">?</span><br>letters for one seat', { cls: 'big-tag' });
      return;
    }
    const answer = perSeat(l.d);
    const maxV = Math.max(answer, guess);
    const units = [1, 2, 5, 10, 20, 50, 100, 200, 500];
    const unit = units.find(u => maxV / u <= 500) || 1000;
    const box = { x: W * 0.08, w: W * 0.84, y: top + 40, h: H - top - 120 };
    let pitch = 14;
    while (pitch > 3 && Math.ceil(maxV / unit / Math.floor(box.w / pitch)) * pitch > box.h) pitch -= 0.5;
    drawLetters(o, box.x, box.y, box.w, answer, unit, pitch, accent(l));
    drawLetters(o, box.x, box.y, box.w, guess, unit, pitch, '#0d3a52', { outline: true });
    tag(o, W / 2, box.y - 8, `One mark = ${fmt.n(unit)} letters. Filled: <b>${fmt.n(answer)}</b> actual · Outlined: <b>${fmt.n(guess)}</b> your guess`, { cls: 'legend-tag' });
  },

  'mail-scale': ctx => {
    const m = METRICS[metric];
    const res = scaleChart(ctx.o, ctx.units, ctx.W, ctx.H - 50, {
      value: m.value, log: m.log, tickFmt: m.fmt, axisLabel: m.label, pileLabel: m.pile,
      guess: metric === 'perSeat' ? state.guesses.perSeat ?? null : null,
      domain: metric === 'reply' ? [0, Math.max(0.1, ...ctx.units.map(u => replyRate(u.d) ?? 0))] : null
    });
    ctx.apply(res.spec);
  },

  'mail-funnel': ctx => {
    const { o, W, H } = ctx;
    const cases = (picks().length ? picks() : [lead(d => d.invitesSent != null).d]).filter(Boolean);
    const spec = new Map();
    const colW = W / cases.length;
    const envW = Math.min(colW * 0.5, 96);
    const top = envW / 1.6 + 46;
    const availH = H - top - 70;
    const stagesOf = d => [
      ['Mailed', d.invitesSent], ['Said yes', d.responded], ['Seated', d.finalCount]
    ];
    // One pitch for all columns, so every case is drawn to the same scale.
    let pitch = 9;
    const fits = p => cases.every(d => {
      const perRow = Math.floor((colW - 28) / p);
      return stagesOf(d).reduce((hsum, [, v]) => hsum + 34 + (v == null ? 26 : Math.ceil(Math.ceil(v / LETTER_UNIT) / perRow) * p), 0) <= availH;
    });
    while (pitch > 2 && !fits(pitch)) pitch -= 0.25;
    cases.forEach((d, i) => {
      const x0 = i * colW + 14;
      const color = stampOf(d) || '#0cb8ae';
      spec.set(d.slug, { x: i * colW + colW / 2, y: 14 + envW / 3.2, w: envW, rot: 0, raised: true });
      let y = top;
      stagesOf(d).forEach(([label, v]) => {
        tag(o, x0, y, `${label}: <b>${v == null ? '?' : fmt.n(v)}</b>${label === 'Said yes' && d.respondedApprox ? ' (at least)' : ''}`, { cls: 'stage-tag', anchor: 'left' });
        y += 22;
        if (v == null) {
          o.g.append('rect').attr('class', 'pile-box').attr('x', x0).attr('y', y).attr('width', colW - 28).attr('height', 18).attr('rx', 6);
          y += 30;
        } else {
          y += drawLetters(o, x0, y, colW - 28, v, LETTER_UNIT, pitch, color) + 12;
        }
      });
    });
    const rest = new Map(spec);
    tray(ctx.units, W, H, rest);
    tag(o, W / 2, H - Math.min(44, H * 0.09) - 14, `One mark = ${LETTER_UNIT} people or letters`, { cls: 'legend-tag' });
    ctx.apply(rest);
  },

  'mail-lottery': ctx => {
    const d3 = window.d3;
    const { o, W, H } = ctx;
    const l = focus('mail-lottery', hasPool);
    const spec = new Map();
    if (l.d) spec.set(l.d.slug, { x: W / 2, y: 30, w: Math.min(W * 0.26, 96), rot: 0, raised: true });
    tray(ctx.units, W, H, spec);
    ctx.apply(spec);
    if (!l.d) return;
    const d = l.d;
    const unit = [1, 2, 5, 10, 20, 50].find(u => d.responded / u <= 320) || 100;
    const poolN = Math.round(d.responded / unit), seatN = Math.max(1, Math.round(d.finalCount / unit));
    const color = accent(l);
    const top = 80, bottom = H - Math.min(44, H * 0.09) - 30;
    const poolBox = { x: 14, y: top + 20, w: W * 0.58, h: bottom - top - 20 };
    const seatBox = { x: W * 0.66, y: top + 20, w: W * 0.32, h: bottom - top - 20 };
    const perRow = Math.ceil(Math.sqrt(poolN * poolBox.w / poolBox.h));
    const pitch = Math.min(poolBox.w / perRow, 16);
    const seatPerRow = Math.max(1, Math.floor(seatBox.w / pitch));
    tag(o, poolBox.x + poolBox.w / 2, top + 10, `Said yes: <b>${fmt.n(d.responded)}</b>`, { cls: 'stage-tag' });
    tag(o, seatBox.x + seatBox.w / 2, top + 10, `Seats: <b>${fmt.n(d.finalCount)}</b>`, { cls: 'stage-tag' });
    tag(o, W / 2, bottom + 14, `One dot = ${unit} ${unit === 1 ? 'person' : 'people'}`, { cls: 'legend-tag' });
    const dots = d3.range(poolN).map(i => ({
      i, x: poolBox.x + (i % perRow + 0.5) * pitch, y: poolBox.y + (Math.floor(i / perRow) + 0.5) * pitch
    }));
    const sel = o.g.append('g').selectAll('circle').data(dots).join('circle')
      .attr('cx', p => p.x).attr('cy', p => p.y).attr('r', pitch * 0.36).attr('fill', '#c9d4d8');
    const order = d3.shuffle(dots.slice()).slice(0, seatN);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    order.forEach((p, k) => {
      const tx = seatBox.x + (k % seatPerRow + 0.5) * pitch;
      const ty = seatBox.y + (Math.floor(k / seatPerRow) + 0.5) * pitch;
      const node = sel.filter(q => q === p).raise();
      if (reduce) node.attr('fill', color).attr('cx', tx).attr('cy', ty);
      else node.transition().delay(300 + k * Math.min(120, 2400 / seatN)).duration(220).attr('fill', color).attr('r', pitch * 0.45)
        .transition().duration(700).attr('cx', tx).attr('cy', ty).attr('r', pitch * 0.36);
    });
  }
};
