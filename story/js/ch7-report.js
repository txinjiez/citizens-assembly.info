// Chapter 7: the report. What leaves the room?
import { tableLayout, gridIn } from './units.js';
import { groupPiles } from './charts.js';
import { tag } from './overlay.js';
import { state, stampOf, shortName, fmt, fill, replyEnding } from './state.js';
import { esc } from './util.js';

const BOOK = 0.72; // booklet width / height
const hasReport = d => !!d.reportUrl || d.reportUrlMalformed;
const notYet = d => !hasReport(d) && ['Not yet due', 'Paused'].includes(replyEnding(d));

let MINORITY = {};
export async function init() {
  MINORITY = await window.d3.json('data/minority.json').catch(() => ({}));
}

// Isotype: a rolled bill standing upright (top and bottom rolls, a few lines of text).
let clipN = 0;
// A legislative bill, drawn like a scroll: S-shaped sides, a curl at the top right and a roll along
// the bottom. Path coordinates live in a 76 x 84 box (x 12..88, y 6..90) and are scaled to w x h.
const BILL_SHEET = 'M27 9 L78 15 C74 18 72 22 73 26 C75 40 82 52 76 70 C73 78 68 84 62 88 L57 74 L29 69 C35 62 33 52 27 42 C20 30 17 14 27 9 Z';
const BILL_CURL = 'M78 15 C84 16 87 22 86 29 L73 26 C72 21 74 17 78 15 Z';
const BILL_ROLL = 'M16 66 L57 73 C58 78 59 84 62 88 C45 88 25 84 20 78 C17 74 16 70 16 66 Z';
const BILL_SHADE = 'M18 74 C30 80 46 83 60 85 L62 88 C45 88 25 84 20 78 Z';
function bill(g, x, y, w, h, color, frac = 1) {
  let el = g.append('g');
  if (frac < 1) {
    const id = `billclip${clipN++}`;
    g.append('clipPath').attr('id', id).append('rect').attr('x', x - 1).attr('y', y - 1).attr('width', w * frac + 1).attr('height', h + 2);
    el.attr('clip-path', `url(#${id})`);
  }
  const t = el.append('g').attr('transform', `translate(${x} ${y}) scale(${w / 76} ${h / 84}) translate(-12 -6)`);
  const sw = Math.max(0.6, Math.min(w, h) * 0.055);
  const line = { stroke: color, 'stroke-width': sw, 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' };
  const draw = (d, fill) => { const p = t.append('path').attr('d', d).attr('fill', fill); Object.entries(line).forEach(([k, v]) => p.attr(k, v)); return p; };
  draw(BILL_SHEET, '#fffdf8');
  draw(BILL_CURL, '#d9d4cc');
  draw(BILL_ROLL, '#fffdf8');
  t.append('path').attr('d', BILL_SHADE).attr('fill', '#d9d4cc');
  draw(BILL_ROLL, 'none');
  if (w >= 7) {
    // Title bar, then text lines that follow the sheet's S-curve.
    t.append('line').attr('x1', 31).attr('x2', 58).attr('y1', 22).attr('y2', 24).attr('stroke', color)
      .attr('stroke-width', Math.max(1.2, sw * 1.8)).attr('vector-effect', 'non-scaling-stroke').attr('stroke-linecap', 'round');
    if (w >= 16) [[30, 35, 66], [33, 43, 68], [35, 51, 69], [36, 59, 69]].forEach(([x1, yy, x2]) => t.append('line')
      .attr('x1', x1).attr('x2', x2).attr('y1', yy).attr('y2', yy + 2).attr('stroke', color).attr('opacity', 0.55)
      .attr('stroke-width', Math.max(0.6, sw * 0.8)).attr('vector-effect', 'non-scaling-stroke').attr('stroke-linecap', 'round'));
  }
}

export function update() {
  const all = state.data;
  fill('repN', all.filter(hasReport).length);
  fill('repNotYet', all.filter(notYet).length);
  fill('repMissing', all.filter(d => !hasReport(d) && !notYet(d)).length);
  const recs = all.map(d => d.recommendations).filter(v => v != null);
  fill('recMin', fmt.n(Math.min(...recs)));
  fill('recMax', fmt.n(Math.max(...recs)));
  fill('recN', recs.length);
  fill('minorityYes', all.filter(d => /^yes/i.test(d.minorityReport || '')).length);
  fill('votesN', all.filter(d => d.voteResults).length);
}

export const steps = {
  'rep-sprawl': ctx => {
    const { o, W, H } = ctx;
    const pileW = Math.min(130, W * 0.24);
    const books = ctx.units.filter(u => hasReport(u.d));
    const spec = tableLayout(books, W - pileW - 20, H, { form: 'booklet', aspect: BOOK });
    const half = (H - 60) / 2;
    const piles = [
      { label: 'no report yet', items: ctx.units.filter(u => notYet(u.d)), y: 34 },
      { label: 'no report found', items: ctx.units.filter(u => !hasReport(u.d) && !notYet(u.d)), y: 34 + half + 26 }
    ];
    piles.forEach(p => {
      const box = { x: W - pileW - 8, y: p.y + 16, w: pileW, h: half - 30 };
      o.g.append('rect').attr('class', 'pile-box').attr('x', box.x - 6).attr('y', box.y - 6).attr('width', box.w + 12).attr('height', box.h + 12).attr('rx', 12);
      tag(o, box.x + box.w / 2, box.y - 10, `<b>? ${p.items.length}</b> ${p.label}`, { cls: 'pile-tag' });
      gridIn(p.items, box, spec, { maxSize: 20 });
    });
    ctx.apply(spec);
  },

  'rep-recs': ctx => {
    const { o, W, H } = ctx;
    const has = ctx.units.filter(u => u.d.recommendations != null).sort((a, b) => b.d.recommendations - a.d.recommendations);
    const miss = ctx.units.filter(u => u.d.recommendations == null);
    const pileW = Math.min(120, W * 0.22);
    const labelW = W < 520 ? 92 : 130;
    const top = 26, bottom = H - 34;
    const rowH = Math.min(34, (bottom - top) / Math.max(1, has.length));
    const maxV = Math.max(...has.map(u => u.d.recommendations));
    const per = Math.min(16, (W - labelW - pileW - 100) / maxV);
    const unit = [1, 2, 5].find(n => per * n >= 8) || 5;   // below 8px, one bill stands for several
    const pitch = per * unit;
    const spec = new Map();
    has.forEach((u, i) => {
      const y = top + (i + 0.5) * rowH;
      const bw = Math.min(rowH * 0.8 * BOOK, 20);
      spec.set(u.d.slug, { x: labelW + 12, y, w: bw, h: bw / BOOK, form: 'booklet' });
      tag(o, labelW, y, `${esc(shortName(u.d))}`, { anchor: 'right', cls: 'row-tag', stamp: stampOf(u.d) });
      const color = stampOf(u.d) || '#0d3a52';
      const n = u.d.recommendations / unit;
      const ih = Math.min(rowH * 0.86, pitch * 1.05), iw = Math.min(pitch * 0.98, ih * 0.92);
      for (let k = 0; k < Math.ceil(n); k++) {
        bill(o.g, labelW + 28 + k * pitch, y - ih / 2, iw, ih, color, Math.min(1, n - k));
      }
      tag(o, labelW + 32 + Math.ceil(n) * pitch, y, `<b>${u.d.recommendations}</b>`, { anchor: 'left', cls: 'row-tag' });
    });
    const box = { x: W - pileW - 8, y: top + 26, w: pileW, h: bottom - top - 40 };
    o.g.append('rect').attr('class', 'pile-box').attr('x', box.x - 6).attr('y', box.y - 6).attr('width', box.w + 12).attr('height', box.h + 12).attr('rx', 12);
    tag(o, box.x + box.w / 2, box.y - 10, `<b>? ${miss.length}</b> count not recorded`, { cls: 'pile-tag' });
    gridIn(miss, box, spec, { maxSize: 20 });
    tag(o, (labelW + W - pileW) / 2, bottom + 8, unit === 1 ? 'One bill = one recommendation' : `One bill = ${unit} recommendations`, { cls: 'legend-tag', anchor: 'top' });
    ctx.apply(spec);
  },

  'rep-minority': ctx => {
    const { o, W, H } = ctx;
    const by = f => ctx.units.filter(u => f(u.d.minorityReport));
    const short = W < 520;
    const groups = [
      { label: short ? 'minority report' : 'record a minority report', items: by(v => /^yes/i.test(v || '')) },
      { label: short ? 'none' : 'record none', items: by(v => /^no/i.test(v || '')) },
      { label: 'not recorded', items: by(v => !v), unknown: true }
    ];
    // Booklets squeezed into the top; the minority report pages themselves below.
    const topH = H * 0.36;
    ctx.apply(groupPiles(o, groups, W, topH, { form: 'booklet', aspect: BOOK, maxSize: 26, bottom: 4 }));
    const cases = groups[0].items.map(u => ({ d: u.d, m: MINORITY[u.d.key] || {} }));
    const mobile = W < 520;
    const cols = mobile ? 2 : 3, rows = Math.ceil(cases.length / cols);
    const y0 = topH + 14, gap = mobile ? 8 : 14;
    const fw = (W - gap * (cols + 1)) / cols, fh = (H - y0 - gap * rows) / rows;
    cases.forEach(({ d, m }, i) => {
      const c = i % cols, r = Math.floor(i / cols);
      const inRow = Math.min(cols, cases.length - r * cols);
      const x = gap + c * (fw + gap) + ((cols - inRow) * (fw + gap)) / 2, y = y0 + r * (fh + gap);
      const href = d.reportUrl ? d.reportUrl + (/\.pdf($|\?)/i.test(d.reportUrl) && m.page ? `#page=${m.page}` : '') : m.image;
      const el = document.createElement(href ? 'a' : 'div');
      el.className = 'minority-frame';
      if (href) Object.assign(el, { href, target: '_blank', rel: 'noopener' });
      el.style.cssText = `left:${x}px;top:${y}px;width:${fw}px;height:${fh}px;--stamp:${stampOf(d) || 'var(--navy)'}`;
      const cap = `<b>${esc(shortName(d))}</b>${m.page ? `, final report p. ${m.page}` : ''}`;
      el.innerHTML = (m.image
        ? `<span class="mf-img"><img src="${esc(m.image)}" alt="Minority report section of the ${esc(d.name || d.key)} final report"></span>`
        : `<span class="mf-img mf-none"><span class="ph-hex"></span>${esc(m.note || 'Minority report not found')}</span>`) +
        `<span class="mf-cap">${cap}${m.image && m.note ? ` <em>${esc(m.note)}</em>` : ''}</span>`;
      o.html.appendChild(el);
    });
  }
};
