// Chapter 1: the mailbox. Envelopes go into a 3D mailbox; opening it spills them onto the table.
import { tableLayout } from './units.js';
import { buildMailbox } from './mailbox.js';

// Envelopes pulled forward in the "examples" step (the four questions in the outline).
const EXAMPLES = [
  'Hughes Civic Assembly',
  'Snohomish Civic Assembly on AI',
  "Connecticut Citizens' Assembly on Property Taxes",
  'Culver City Assembly on Public Budget Participation'
];

let opened = false;
let live = null; // { ctx, wrap } for the mailbox step on screen

export function feature(units, W, H, keys) {
  const spec = tableLayout(units, W, H);
  const picked = keys.map(k => units.find(u => u.d.key === k)).filter(Boolean);
  const w = Math.min(W * 0.44, H * 0.4 * 1.6, 300);
  const h = w / 1.6, gap = Math.min(18, W * 0.03);
  for (const s of spec.values()) s.dim = true;
  picked.forEach((u, i) => {
    const c = i % 2, r = Math.floor(i / 2);
    const cols = Math.min(2, picked.length);
    spec.set(u.d.slug, {
      x: W / 2 + (c - (cols - 1) / 2) * (w + gap),
      y: H / 2 + (r - (Math.ceil(picked.length / 2) - 1) / 2) * (h + gap),
      w, rot: u.rot / 3, raised: true
    });
  });
  return spec;
}

// Where the mailbox sits: big in the middle when closed, small under the table when open.
function spot(W, H, open) {
  const k = Math.min(W, H) / 430;
  return open
    ? { x: W / 2, y: H - Math.min(H * 0.22, 150) * 0.68, k: k * 0.3 }
    : { x: W / 2, y: H * 0.42, k };
}

function place(wrap, s) {
  wrap.style.left = `${s.x}px`;
  wrap.style.top = `${s.y}px`;
  wrap.style.setProperty('--k', s.k);
}

const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Centre of the mailbox's door opening, in stage coordinates.
function mouth(wrap) {
  const r = wrap.querySelector('.mb-mouth').getBoundingClientRect();
  const st = wrap.parentElement.getBoundingClientRect();
  return { x: r.left + r.width / 2 - st.left, y: r.top + r.height / 2 - st.top };
}

function tableSpec(ctx) {
  return tableLayout(ctx.units, ctx.W, ctx.H - Math.min(ctx.H * 0.22, 150));
}

function parkedSpec(ctx, m) {
  const spec = new Map();
  ctx.units.forEach(u => spec.set(u.d.slug, { x: m.x, y: m.y, w: 14, form: 'hidden' }));
  return spec;
}

const tf = (x, y, w, h, k, rot) => `translate(${x - w / 2}px, ${y - h / 2}px) rotate(${rot}deg) scale(${k})`;

// Each envelope slides out of the door, arcs up, then drops onto its spot on the table.
function burstOut(ctx, m) {
  const spec = tableSpec(ctx);
  const els = ctx.units.map(u => u.el);
  els.forEach(el => { el.style.transition = 'none'; });
  ctx.apply(spec, { picks: false });
  const order = [...ctx.units].sort(() => 0.5 - Math.random());
  let last = 0;
  order.forEach((u, i) => {
    const s = spec.get(u.d.slug);
    const w = s.w, h = s.h;
    const side = s.x < m.x ? -1 : 1;
    const peakY = Math.min(m.y, s.y) - ctx.H * (0.12 + Math.random() * 0.12);
    const midX = m.x + (s.x - m.x) * 0.45;
    const delay = i * 32;
    last = delay + 1100;
    u.el.animate([
      { transform: tf(m.x, m.y, w, h, 0.06, 0), opacity: 0, offset: 0 },
      { transform: tf(m.x - 18, m.y + 4, w, h, 0.16, -8), opacity: 1, offset: 0.12 },
      { transform: tf(midX, peakY, w, h, 0.62, side * (20 + Math.random() * 25)), opacity: 1, offset: 0.55, easing: 'cubic-bezier(.3,0,.6,1)' },
      { transform: tf(s.x, s.y - 10, w, h, 1.02, (s.rot || 0) - side * 4), opacity: 1, offset: 0.88 },
      { transform: tf(s.x, s.y, w, h, 1, s.rot || 0), opacity: 1, offset: 1 }
    ], { duration: 1100, delay, easing: 'cubic-bezier(.25,.6,.3,1)', fill: 'backwards' });
  });
  setTimeout(() => els.forEach(el => { el.style.transition = ''; }), last + 50);
  return last;
}

// The reverse: every envelope arcs back into the door.
function flyBack(ctx, m) {
  let last = 0;
  ctx.units.forEach((u, i) => {
    const el = u.el;
    const r = el.getBoundingClientRect();
    if (el.dataset.form === 'hidden' || !r.width) return;
    const w = parseFloat(el.style.width), h = parseFloat(el.style.height);
    const st = el.parentElement.getBoundingClientRect();
    const x = r.left - st.left + r.width / 2, y = r.top - st.top + r.height / 2;
    const delay = i * 18;
    last = Math.max(last, delay + 700);
    el.animate([
      { transform: el.style.transform, opacity: 1 },
      { transform: tf((x + m.x) / 2, Math.min(y, m.y) - ctx.H * 0.12, w, h, 0.55, 30), opacity: 1, offset: 0.5 },
      { transform: tf(m.x, m.y, w, h, 0.06, 0), opacity: 0 }
    ], { duration: 700, delay, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'forwards' });
  });
  return last;
}

function setOpen(open) {
  opened = open;
  const btn = document.getElementById('mailboxToggle');
  btn.textContent = open ? 'Put them back' : 'Open the mailbox';
  btn.setAttribute('aria-pressed', open);
  if (!live) return;
  const { ctx, wrap } = live;
  wrap.setAttribute('aria-label', open ? 'Close the mailbox' : 'Open the mailbox');
  wrap.querySelector('.mb-hint')?.remove();
  const big = spot(ctx.W, ctx.H, false), small = spot(ctx.W, ctx.H, true);
  if (reduce()) {
    // Reduced motion: the door and flag still move (short, and only on click); envelopes fade instead of flying.
    wrap.classList.toggle('open', open);
    if (open) {
      setTimeout(() => {
        place(wrap, small);
        ctx.apply(tableSpec(ctx), { picks: false });
        ctx.units.forEach((u, i) => u.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 200 + i * 12, fill: 'backwards' }));
      }, 450);
    } else {
      place(wrap, big);
      ctx.apply(parkedSpec(ctx, mouth(wrap)), { picks: false });
    }
    return;
  }
  if (open) {
    // Wiggle, drop the door, then the letters pop out; the mailbox steps aside once most are out.
    wrap.classList.add('wiggle');
    setTimeout(() => { wrap.classList.remove('wiggle'); wrap.classList.add('open'); }, 380);
    setTimeout(() => {
      const total = burstOut(ctx, mouth(wrap));
      setTimeout(() => place(wrap, small), Math.min(total * 0.7, 1500));
    }, 820);
  } else {
    const t = flyBack(ctx, mouth(wrap));
    setTimeout(() => {
      const els = ctx.units.map(u => u.el);
      els.forEach(el => { el.style.transition = 'none'; });
      ctx.apply(parkedSpec(ctx, mouth(wrap)), { picks: false });
      els.forEach(el => { el.offsetWidth; el.getAnimations().forEach(x => x.cancel()); });
      wrap.classList.remove('open');
      place(wrap, big);
      setTimeout(() => {
        ctx.apply(parkedSpec(ctx, mouth(wrap)), { picks: false });
        els.forEach(el => { el.style.transition = ''; });
      }, 850);
    }, t + 50);
  }
}

export function init() {
  document.getElementById('mailboxToggle').addEventListener('click', () => setOpen(!opened));
}

export const steps = {
  mailbox: ctx => {
    const wrap = buildMailbox();
    wrap.classList.toggle('open', opened);
    wrap.setAttribute('aria-label', opened ? 'Close the mailbox' : 'Open the mailbox');
    if (!opened) wrap.insertAdjacentHTML('beforeend', '<span class="mb-hint">Click the mailbox to open it</span>');
    place(wrap, spot(ctx.W, ctx.H, opened));
    ctx.o.html.appendChild(wrap);
    wrap.addEventListener('click', () => setOpen(!opened));
    live = { ctx, wrap };
    ctx.apply(opened ? tableSpec(ctx) : parkedSpec(ctx, mouth(wrap)), { stagger: opened && ctx.fromHexes, picks: false });
  },
  examples: ctx => { live = null; ctx.apply(feature(ctx.units, ctx.W, ctx.H, EXAMPLES), { picks: false }); }
};
