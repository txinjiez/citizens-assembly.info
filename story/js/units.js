// One element per assembly that keeps its identity while changing form:
// envelope -> chip (seat/marker) -> strip (calendar) -> booklet (report) -> letter (reply).
import { rng, esc, place, postal } from './util.js';
import { stampOf, shortName } from './state.js';

export const ASPECT = 1.6;

function sizeClass(w) {
  if (w >= 150) return 'l';
  if (w >= 96) return 'm';
  return 's';
}

export function createUnits(layer, data, onTap) {
  const rand = rng('table-order');
  const order = data.map(d => ({ d, k: rand() })).sort((a, b) => a.k - b.k).map(o => o.d);

  const units = order.map(d => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'env';
    el.dataset.slug = d.slug;
    el.dataset.form = 'envelope';
    const q = d.question || d.topic;
    el.setAttribute('aria-label', `${d.name || d.key}, ${place(d)}${d.year ? ', ' + d.year : ''}.${d.letter ? ' Includes the official invitation letter.' : ''} Open details.`);
    if (d.letter) el.classList.add('has-letter');
    el.innerHTML = `
      <span class="env-place${postal(d).length > 40 ? ' xlong' : postal(d).length > 24 ? ' long' : ''}" title="${esc(place(d))}">${esc(postal(d))}</span>
      <span class="env-post">${d.year ?? '?'}</span>
      <span class="env-stamp${d.stamp ? ' has-art' : ''}">${d.stamp
        ? `<img src="${esc(d.stamp)}" alt="" onerror="this.parentNode.classList.remove('has-art');this.outerHTML='<i class=&quot;st-hex&quot;></i>'">`
        : `<i class="st-hex"></i><span class="st-text">★ ★ ★<br>${esc(shortName(d).replace(/ ’\d*$/, '').toUpperCase())} ${d.year ?? ''}</span>`}</span>
      <span class="env-q${q ? '' : ' missing'}">${q ? esc(q) : 'Question not recorded'}</span>
      <span class="env-name">${esc(d.name || d.key)}</span>
      <span class="env-book"><span class="bk-band"></span><span class="bk-title">${esc(shortName(d))}</span><span class="bk-sub">Final report</span></span>
      <span class="env-trail" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>`;
    el.addEventListener('click', () => onTap(d, el));
    layer.appendChild(el);
    const r = rng(d.slug);
    return { d, el, jx: r() - 0.5, jy: r() - 0.5, rot: (r() - 0.5) * 8, coverTried: false };
  });

  function loadCover(u) {
    if (u.coverTried) return;
    u.coverTried = true;
    const img = new Image();
    img.alt = '';
    img.className = 'bk-cover';
    img.onload = () => u.el.querySelector('.env-book').appendChild(img);
    img.src = `assets/reports/${u.d.slug}.png`;
  }

  // spec: Map(slug -> { x, y, w, h?, rot?, form?, dim?, raised?, cell?, color?, morph? })
  function apply(spec, { stagger = false, picks = true } = {}) {
    let i = 0;
    for (const u of units) {
      const s = spec.get(u.d.slug);
      const el = u.el;
      const stamp = picks ? stampOf(u.d) : null;
      el.style.setProperty('--stamp', stamp || NEUTRAL_VAR);
      el.classList.toggle('sel', !!stamp);
      if (!s) {
        el.dataset.form = 'hidden';
        el.tabIndex = -1;
        el.setAttribute('aria-hidden', 'true');
        continue;
      }
      const form = s.form || 'envelope';
      el.tabIndex = form === 'hidden' ? -1 : 0;
      if (form === 'hidden') el.setAttribute('aria-hidden', 'true'); else el.removeAttribute('aria-hidden');
      const w = s.w, h = s.h ?? (form === 'envelope' ? w / ASPECT : w);
      el.dataset.form = form;
      el.dataset.size = form === 'envelope' ? sizeClass(w) : '';
      el.classList.toggle('dim', !!s.dim);
      el.classList.toggle('raised', !!s.raised || (!!stamp && form !== 'envelope'));
      if (s.cell) el.style.setProperty('--cell', `${s.cell}px`);
      if (s.format) el.dataset.format = s.format; else delete el.dataset.format;
      if (s.icon) el.dataset.icon = s.icon; else delete el.dataset.icon;
      el.classList.toggle('morph', !!s.morph);
      if (s.color) el.style.setProperty('--cell-c', s.color); else el.style.removeProperty('--cell-c');
      if (form === 'booklet') loadCover(u);
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      el.style.transform = `translate(${s.x - w / 2}px, ${s.y - h / 2}px) rotate(${s.rot || 0}deg)`;
      el.style.transitionDelay = stagger ? `${(i++) * 14}ms` : '';
    }
    if (stagger) setTimeout(() => units.forEach(u => { u.el.style.transitionDelay = ''; }), 1600);
  }

  function setTrail(fn) {
    units.forEach(u => {
      const dots = u.el.querySelectorAll('.env-trail i');
      const vals = fn ? fn(u.d) : null;
      u.el.classList.toggle('has-trail', !!vals);
      dots.forEach((dot, i) => { dot.className = vals ? vals[i] : ''; });
    });
  }

  return { units, apply, setTrail };
}

const NEUTRAL_VAR = 'var(--unconf)';

// ---------- Layouts ----------

// The scattered table of envelopes.
export function tableLayout(units, W, H, { form = 'envelope', aspect = ASPECT, top = 0, rotate = true } = {}) {
  const pad = 8;
  const n = units.length;
  const spec = new Map();
  if (!n) return spec;
  const AH = H - top;
  let best = null;
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    const cw = (W - pad * 2) / cols, ch = (AH - pad * 2) / rows;
    const w = Math.min(cw * 0.88, ch * 0.86 * aspect);
    if (!best || w > best.w) best = { cols, rows, cw, ch, w };
  }
  const { cols, rows, cw, ch, w } = best;
  const lastRow = n - (rows - 1) * cols;
  units.forEach((u, i) => {
    const r = Math.floor(i / cols), c = i % cols;
    const offset = r === rows - 1 ? ((cols - lastRow) * cw) / 2 : 0;
    spec.set(u.d.slug, {
      x: pad + offset + (c + 0.5) * cw + u.jx * cw * 0.08,
      y: top + pad + (r + 0.5) * ch + u.jy * ch * 0.08,
      w, h: w / aspect, rot: rotate ? u.rot : 0, form
    });
  });
  return spec;
}

// A neat grid of small chips inside a box; returns the chip size used.
export function gridIn(units, box, spec, { form = 'chip', icon = null, maxSize = 22, gap = 0.18, aspect = null } = {}) {
  const n = units.length;
  if (!n) return 0;
  let best = 0, bestCols = 1;
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    const s = Math.min(box.w / cols, (box.h * (aspect || 1)) / rows);
    if (s > best) { best = s; bestCols = cols; }
  }
  const size = Math.min(best, maxSize);
  const cols = bestCols;
  const rows = Math.ceil(n / cols);
  const cellH = aspect ? size / aspect : size;
  const gw = cols * size, gh = rows * cellH;
  const ox = box.x + (box.w - gw) / 2, oy = box.y + (box.h - gh) / 2;
  units.forEach((u, i) => {
    const c = i % cols, r = Math.floor(i / cols);
    const w = aspect ? size * (1 - gap) : size * (1 - gap) * 0.9;
    const h = aspect ? w / aspect : size * (1 - gap);
    spec.set(u.d.slug, { x: ox + (c + 0.5) * size, y: oy + (r + 0.5) * cellH, w, h, form, ...(icon ? { icon } : {}) });
  });
  return size;
}

// Everything not in focus sits as small chips in a strip along the bottom.
export function tray(units, W, H, spec, label = 'Other assemblies') {
  const rest = units.filter(u => !spec.has(u.d.slug));
  const h = Math.min(44, H * 0.09);
  gridIn(rest, { x: W * 0.18, y: H - h - 4, w: W * 0.8, h }, spec, { maxSize: 16 });
  return { y: H - h - 4, h, label, n: rest.length };
}
