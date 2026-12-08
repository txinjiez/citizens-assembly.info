// Reusable unit graphics: a shared scale with a "?" pile, grouped piles, and honeycomb seating.
import { gridIn } from './units.js';
import { tag } from './overlay.js';
import { stampOf, shortName } from './state.js';
import { esc } from './util.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function niceLogTicks(lo, hi) {
  const out = [];
  for (let p = Math.floor(Math.log10(lo)); p <= Math.ceil(Math.log10(hi)); p++) {
    for (const m of [1, 3]) {
      const v = m * 10 ** p;
      if (v >= lo * 0.999 && v <= hi * 1.001) out.push(v);
    }
  }
  return out;
}

// Each assembly is one chip on a shared scale; assemblies without a value go
// to a labelled "?" pile beside it.
export function scaleChart(o, units, W, H, opts) {
  const d3 = window.d3;
  const { value, log = false, tickFmt = String, axisLabel = '', guess = null,
    pileLabel = 'not recorded', domain = null, labelFmt = tickFmt, top = 0, mark = 'chip' } = opts;
  const mail = mark === 'mail'; // small envelopes instead of hexagons
  const dollar = mark === 'dollar'; // dollar signs instead of hexagons
  const spec = new Map();
  const mobile = W < 520;
  const pileW = clamp(W * 0.2, 70, 130);
  const m = { l: 18, r: pileW + 30, t: top + 34, b: 52 };
  const has = units.filter(u => value(u.d) != null);
  const miss = units.filter(u => value(u.d) == null);
  const vals = has.map(u => value(u.d));
  let dom = domain || d3.extent(vals);
  if (guess != null) dom = [Math.min(dom[0], guess), Math.max(dom[1], guess)];
  if (log) dom = [Math.max(dom[0], 1e-6), dom[1]];
  if (dom[0] === dom[1]) dom = [dom[0] * 0.5, dom[1] * 1.5 || 1];
  const x = (log ? d3.scaleLog() : d3.scaleLinear()).domain(dom).range([m.l + 10, W - m.r - 10]);
  if (!log) x.nice();
  const r = clamp(W / 64, 6, 12);
  const dd = r * 2.05;
  const ddx = mail ? r * 2.6 : dd, ddy = mail ? r * 1.85 : dd;
  const axisY = H - m.b;
  const base = (m.t + axisY) / 2 + r;
  const placed = [];
  has.slice().sort((a, b) => value(a.d) - value(b.d)).forEach(u => {
    const px = x(value(u.d));
    let py = base;
    for (let k = 0; k < 80; k++) {
      py = base + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * ddy;
      if (!placed.some(p => Math.abs(p.x - px) < ddx && Math.abs(p.y - py) < ddy * 0.98)) break;
    }
    placed.push({ x: px, y: py });
    spec.set(u.d.slug, mail ? { x: px, y: py, w: r * 2.4, h: r * 1.6, form: 'mail' }
      : dollar ? { x: px, y: py, w: r * 1.7, h: r * 2.05, form: 'icon', icon: 'dollar' }
      : { x: px, y: py, w: r * 1.75, h: r * 2, form: 'chip' });
  });

  // Axis
  const g = o.g.append('g').attr('class', 'axis');
  g.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', axisY).attr('y2', axisY);
  const ticks = log ? niceLogTicks(dom[0], dom[1]) : x.ticks(mobile ? 4 : 6);
  ticks.forEach(t => {
    g.append('line').attr('x1', x(t)).attr('x2', x(t)).attr('y1', axisY).attr('y2', axisY + 5);
    g.append('text').attr('x', x(t)).attr('y', axisY + 18).attr('text-anchor', 'middle').text(tickFmt(t));
  });
  g.append('text').attr('class', 'axis-label').attr('x', (m.l + W - m.r) / 2).attr('y', axisY + 38)
    .attr('text-anchor', 'middle').text(axisLabel);

  // "?" pile
  const box = { x: W - pileW - 10, y: m.t + 22, w: pileW, h: axisY - m.t - 30 };
  o.g.append('rect').attr('class', 'pile-box').attr('x', box.x - 6).attr('y', box.y - 6)
    .attr('width', box.w + 12).attr('height', box.h + 12).attr('rx', 12);
  tag(o, box.x + box.w / 2, box.y - 10, `<b>? ${miss.length}</b> ${esc(pileLabel)}`, { cls: 'pile-tag' });
  gridIn(miss, box, spec, mail ? { form: 'mail', maxSize: r * 2.7, aspect: 1.5 }
    : dollar ? { form: 'icon', icon: 'dollar', maxSize: r * 2.4, aspect: 0.83 } : { maxSize: r * 2.2 });

  // Guess
  if (guess != null) {
    const gx = x(guess);
    o.g.append('line').attr('class', 'guess-line').attr('x1', gx).attr('x2', gx).attr('y1', m.t - 4).attr('y2', axisY);
    tag(o, gx, m.t - 6, `Your guess: <b>${esc(labelFmt(guess))}</b>`, { cls: 'guess-tag' });
  }

  // Labels for the reader's picks, nudged upward when they would overlap.
  const placedTags = [];
  units.filter(u => stampOf(u.d) && spec.get(u.d.slug))
    .sort((a, b) => spec.get(a.d.slug).x - spec.get(b.d.slug).x)
    .forEach(u => {
      const s = spec.get(u.d.slug);
      const v = value(u.d);
      let y = s.y - s.h / 2 - 3;
      const el = tag(o, s.x, y, `${esc(shortName(u.d))}${v != null ? `: <b>${esc(labelFmt(v))}</b>` : ''}`, { stamp: stampOf(u.d) });
      const box = () => ({ l: el.offsetLeft - el.offsetWidth / 2, r: el.offsetLeft + el.offsetWidth / 2, t: y - el.offsetHeight, b: y });
      for (let k = 0; k < 6 && placedTags.some(p => { const q = box(); return q.l < p.r && q.r > p.l && q.t < p.b && q.b > p.t; }); k++) {
        y -= el.offsetHeight + 3;
        el.style.top = `${y}px`;
      }
      placedTags.push(box());
    });
  return { spec, x, miss: miss.length, has: has.length };
}

// Units sorted into labelled columns, one chip per assembly.
export function groupPiles(o, groups, W, H, { form = 'chip', top = 0, maxSize = 30, aspect = 1, bottom = 10 } = {}) {
  const spec = new Map();
  const n = groups.length;
  const mobile = W < 520;
  const rowsOfCols = mobile && n > 3 ? 2 : 1;
  const perRow = Math.ceil(n / rowsOfCols);
  const colW = W / perRow;
  const rowH = (H - top - bottom) / rowsOfCols;
  groups.forEach((gr, i) => {
    const r = Math.floor(i / perRow), c = i % perRow;
    const head = mobile ? 62 : 46;
    const box = { x: c * colW + 8, y: top + r * rowH + head, w: colW - 16, h: rowH - head - 10 };
    tag(o, box.x + box.w / 2, box.y - 8, `<b>${gr.items.length}</b> ${esc(gr.label)}`, { cls: 'group-tag' + (gr.unknown ? ' pile-tag' : '') });
    if (gr.unknown) {
      o.g.append('rect').attr('class', 'pile-box').attr('x', box.x - 2).attr('y', box.y - 2)
        .attr('width', box.w + 4).attr('height', box.h + 4).attr('rx', 12);
    }
    gridIn(gr.items, box, spec, { form, maxSize, aspect: aspect === 1 ? null : aspect });
  });
  return spec;
}

// Honeycomb seating: n hex cells spiralling out from the centre.
export function hexSpiral(n) {
  const dirs = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  const cells = [[0, 0]];
  for (let k = 1; cells.length < n; k++) {
    let q = -k, r = k; // start at direction 4 * k
    for (let side = 0; side < 6 && cells.length < n; side++) {
      for (let step = 0; step < k && cells.length < n; step++) {
        cells.push([q, r]);
        q += dirs[side][0]; r += dirs[side][1];
      }
    }
  }
  return cells.map(([q, r]) => ({ x: Math.sqrt(3) * (q + r / 2), y: 1.5 * r }));
}

export function hexPath(cx, cy, s) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 180) * (60 * i - 30);
    pts.push([cx + s * Math.cos(a), cy + s * Math.sin(a)]);
  }
  return 'M' + pts.map(p => p.join(',')).join('L') + 'Z';
}

// Radius (in cell units) of a spiral of n cells, for sizing.
export function spiralExtent(n) {
  const c = hexSpiral(Math.max(1, n));
  const xs = c.map(p => p.x), ys = c.map(p => p.y);
  return { w: Math.max(...xs) - Math.min(...xs) + 2, h: Math.max(...ys) - Math.min(...ys) + 2 };
}
