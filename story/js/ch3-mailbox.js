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

// The reader's guess climbs a ladder of round numbers: one step per click, tap or dropped envelope.
const LADDER = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000];
let guessIdx = 4;
let bag = null; // the mailbag drawn on stage for the current render
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const letters = n => `${fmt.n(n)} letter${n === 1 ? '' : 's'}`;

function setGuess(i, from) {
  const next = Math.max(0, Math.min(LADDER.length - 1, i));
  const grew = next > guessIdx;
  guessIdx = next;
  document.getElementById('perSeatGuessOut').textContent = letters(LADDER[guessIdx]);
  document.getElementById('perSeatLess').disabled = guessIdx === 0;
  document.getElementById('perSeatMore').disabled = guessIdx === LADDER.length - 1;
  if (revealed) { // changing the guess closes the bag again
    revealed = false;
    document.getElementById('perSeatAnswer').hidden = true;
    bag?.rerender();
    return;
  }
  if (bag) bag.set(guessIdx, grew ? from : null);
}

export function init(ctx) {
  document.getElementById('perSeatLess').addEventListener('click', () => setGuess(guessIdx - 1));
  document.getElementById('perSeatMore').addEventListener('click', () => setGuess(guessIdx + 1));
  setGuess(guessIdx);
  document.getElementById('perSeatReveal').addEventListener('click', () => {
    state.guesses.perSeat = LADDER[guessIdx];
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

function drawLetters(o, x0, y0, wBox, count, unit, pitch, color, { outline = false, grow = false } = {}) {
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
      .attr('fill', outline ? 'none' : color).attr('stroke', outline ? color : 'none')
      .attr('class', grow ? 'mark-in' : null).style('animation-delay', grow ? `${Math.min(1400, i * (1400 / total))}ms` : null);
  }
  return Math.ceil(total / perRow) * pitch;
}

const ENV_SVG = `<svg viewBox="0 0 30 20" aria-hidden="true"><rect x="0.75" y="0.75" width="28.5" height="18.5" rx="2" fill="#fffaf0" stroke="#0d3a52" stroke-width="1.5"/><path d="M1.5 2 L15 11.5 L28.5 2" fill="none" stroke="#0d3a52" stroke-width="1.5"/></svg>`;

// A canvas mailbag that fills up as the guess grows, and a pile of envelopes to drag into it.
function mailbag(ctx, cx, cy, size, pileAt) {
  const { o } = ctx;
  const el = document.createElement('div');
  el.className = 'mailbag';
  el.style.cssText = `left:${cx - size / 2}px;top:${cy - size * 0.55}px;width:${size}px;height:${size * 1.1}px`;
  el.innerHTML = `<svg viewBox="0 0 120 132" aria-hidden="true">
      <g class="bag-peek"></g>
      <path d="M22 44 C8 92 14 124 34 128 L86 128 C106 124 112 92 98 44 Z" fill="#e8d6ae" stroke="#0d3a52" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M30 60 C26 88 28 110 36 120" fill="none" stroke="#0d3a52" stroke-opacity=".25" stroke-width="2"/>
      <ellipse cx="60" cy="44" rx="39" ry="7" fill="#0d3a52" opacity=".85"/>
      <path d="M22 50 Q60 58 98 50" fill="none" stroke="#fd6b54" stroke-width="3" stroke-linecap="round"/>
    </svg>
    <div class="bag-label"><b></b><span>per seat</span></div>`;
  o.html.appendChild(el);
  const peek = el.querySelector('.bag-peek');
  const label = el.querySelector('.bag-label b');

  const pile = document.createElement('button');
  pile.type = 'button';
  pile.className = 'env-pile';
  pile.setAttribute('aria-label', 'Drop more letters in the bag');
  const pw = Math.max(44, size * 0.34);
  pile.style.cssText = `left:${pileAt.x - pw / 2}px;top:${pileAt.y - pw * 0.45}px;width:${pw}px;height:${pw * 0.9}px`;
  pile.innerHTML = [0, 1, 2].map(k => `<span style="--k:${k}">${ENV_SVG}</span>`).join('') + '<em>Drag me</em>';
  o.html.appendChild(pile);

  const draw = i => {
    label.textContent = fmt.n(LADDER[i]);
    // Envelopes poke out of the bag's mouth: more of them, higher, as the guess climbs.
    const n = i + 1;
    peek.innerHTML = Array.from({ length: n }, (_, k) => {
      const t = n === 1 ? 0.5 : k / (n - 1);
      const x = 30 + t * 60, rise = 4 + (i / (LADDER.length - 1)) * 30 * (1 - Math.abs(t - 0.5));
      const rot = (t - 0.5) * 50 + ((k * 37) % 11) - 5;
      return `<g transform="translate(${x} ${44 - rise}) rotate(${rot})"><rect x="-9" y="-6" width="18" height="12" rx="1.5" fill="#fffaf0" stroke="#0d3a52" stroke-width="1.2"/><path d="M-8 -5 L0 1 L8 -5" fill="none" stroke="#0d3a52" stroke-width="1"/></g>`;
    }).join('');
  };
  draw(guessIdx);

  const box = () => el.getBoundingClientRect();
  const local = (x, y) => { const r = o.html.getBoundingClientRect(); return { x: x - r.left, y: y - r.top }; };
  const flyer = (x, y) => {
    const f = document.createElement('div');
    f.className = 'env-flyer';
    f.innerHTML = ENV_SVG;
    f.style.cssText = `left:${x}px;top:${y}px;width:${pw * 0.8}px`;
    o.html.appendChild(f);
    return f;
  };
  // An envelope travels from `from` (stage coordinates) into the bag's mouth, then the bag bounces.
  const drop = from => {
    const b = box(), mouth = local(b.left + b.width / 2, b.top + b.height * 0.36);
    const f = flyer(from.x, from.y);
    const dx = mouth.x - from.x, dy = mouth.y - from.y;
    const lift = Math.min(-40, dy - 60);
    f.animate([
      { transform: 'translate(-50%,-50%) rotate(-8deg)' },
      { transform: `translate(calc(-50% + ${dx * 0.55}px), calc(-50% + ${lift}px)) rotate(10deg)`, offset: 0.55 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(0deg) scale(.5)`, opacity: 0.2 }
    ], { duration: 520, easing: 'cubic-bezier(.3,.6,.4,1)' }).finished.then(() => f.remove(), () => f.remove());
    el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.05,.95)', offset: 0.85 }, { transform: 'scale(1)' }],
      { duration: 620, easing: 'ease-out' });
  };
  const pileCentre = () => { const r = pile.getBoundingClientRect(); return local(r.left + r.width / 2, r.top + r.height / 2); };

  // Drag an envelope off the pile; letting go over the bag adds one step. A plain click also adds one.
  let drag = null;
  pile.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    pile.setPointerCapture(e.pointerId);
    drag = { x0: e.clientX, y0: e.clientY, f: null };
  });
  pile.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.f && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 6) {
      drag.f = flyer(0, 0);
      drag.f.style.transform = 'translate(-50%,-50%) rotate(-6deg)';
      drag.f.classList.add('dragging');
    }
    if (drag.f) {
      const p = local(e.clientX, e.clientY);
      drag.f.style.left = `${p.x}px`; drag.f.style.top = `${p.y}px`;
      const b = box();
      el.classList.toggle('ready', e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom);
    }
  });
  const end = e => {
    if (!drag) return;
    const d = drag; drag = null;
    el.classList.remove('ready');
    if (!d.f) { if (e.type === 'pointerup') setGuess(guessIdx + 1, pileCentre()); return; }
    const p = local(e.clientX, e.clientY), b = box();
    d.f.remove();
    const inside = e.type === 'pointerup' && e.clientX > b.left - 20 && e.clientX < b.right + 20 && e.clientY > b.top - 30 && e.clientY < b.bottom;
    if (inside) setGuess(guessIdx + 1, p);
    else if (!reduce()) {
      const back = pileCentre(), f = flyer(p.x, p.y);
      f.animate([{ transform: 'translate(-50%,-50%)' }, { transform: `translate(calc(-50% + ${back.x - p.x}px), calc(-50% + ${back.y - p.y}px))`, opacity: 0.3 }],
        { duration: 300, easing: 'ease-in' }).finished.then(() => f.remove(), () => f.remove());
    }
  };
  pile.addEventListener('pointerup', end);
  pile.addEventListener('pointercancel', end);
  pile.addEventListener('click', e => { if (e.detail === 0) setGuess(guessIdx + 1, pileCentre()); }); // keyboard

  return {
    set: (i, from) => { draw(i); if (from && !reduce()) drop(from); },
    rerender: () => ctx.rerender('mail-guess')
  };
}

export const steps = {
  'mail-open': ctx => {
    // Every assembly on one scale of invitations mailed; the reader's picks are labelled.
    const m = METRICS.sent;
    const res = scaleChart(ctx.o, ctx.units, ctx.W, ctx.H - 50, {
      value: m.value, log: m.log, tickFmt: m.fmt, axisLabel: m.label, pileLabel: m.pile, guess: null, mark: 'mail'
    });
    ctx.apply(res.spec);
  },

  'mail-guess': ctx => {
    const l = focus('mail-guess', hasPerSeat);
    const { o, W, H } = ctx;
    bag = null;
    const guess = state.guesses.perSeat;
    if (!revealed || guess == null) {
      // Before the reveal: the assembly's envelope, the mailbag, and a pile of envelopes to drop in.
      const env = Math.min(W * 0.3, 150);
      ctx.apply(spotlight(ctx, l.d, W * 0.5, H * 0.14, env));
      if (!l.d) return;
      const trayH = Math.min(44, H * 0.09) + 12;
      const top = H * 0.14 + env / 3.2 + 24, bottom = H - trayH - 16;
      const mobile = W < 520;
      const size = Math.min(mobile ? W * 0.5 : W * 0.28, (bottom - top) * 0.7, 280);
      const cy = top + (bottom - top) * 0.5;
      const cx = mobile ? W * 0.62 : W * 0.56;
      const pileAt = { x: cx - size * (mobile ? 0.85 : 1.05), y: cy + size * 0.32 };
      bag = mailbag(ctx, cx, cy, size, pileAt);
      tag(o, W / 2, cy - size * 0.55 - 10, 'Drag envelopes into the bag, or use the counter', { cls: 'legend-tag' });
      return;
    }
    // After the reveal: the real number of letters, one mark per unit, fills the stage; the guess is outlined on top.
    const env = Math.min(W * 0.18, 90);
    ctx.apply(spotlight(ctx, l.d, W * 0.5, H * 0.08, env));
    if (!l.d) return;
    const answer = perSeat(l.d);
    const maxV = Math.max(answer, guess);
    const units = [1, 2, 5, 10, 20, 50, 100, 200, 500];
    const unit = units.find(u => maxV / u <= 500) || 1000;
    const trayH = Math.min(44, H * 0.09) + 12;
    const top = H * 0.08 + env / 3.2 + 44;
    const box = { x: W * 0.05, w: W * 0.9, y: top, h: H - top - trayH - 16 };
    let pitch = 40;
    while (pitch > 3 && Math.ceil(maxV / unit / Math.floor(box.w / pitch)) * pitch > box.h) pitch -= 0.5;
    const perRow = Math.floor(box.w / pitch);
    const x0 = box.x + (box.w - Math.min(perRow, Math.ceil(maxV / unit)) * pitch) / 2;
    drawLetters(o, x0, box.y, box.w, answer, unit, pitch, accent(l), { grow: !reduce() });
    drawLetters(o, x0, box.y, box.w, guess, unit, pitch, '#0d3a52', { outline: true });
    tag(o, W / 2, box.y - 10, `One mark = ${letters(unit)}. Filled: <b>${fmt.n(answer)}</b> actual; Outlined: <b>${fmt.n(guess)}</b> your guess`, { cls: 'legend-tag' });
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
