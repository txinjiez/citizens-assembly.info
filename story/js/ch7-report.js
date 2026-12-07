// Chapter 7: the report. What leaves the room?
import { tableLayout, gridIn } from './units.js';
import { groupPiles } from './charts.js';
import { tag } from './overlay.js';
import { state, stampOf, shortName, fmt, fill, replyEnding } from './state.js';
import { esc } from './util.js';

const BOOK = 0.72; // booklet width / height
const hasReport = d => !!d.reportUrl || d.reportUrlMalformed;
const notYet = d => !hasReport(d) && ['Not yet due', 'Paused'].includes(replyEnding(d));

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
    const pitch = Math.min(14, (W - labelW - pileW - 100) / maxV);
    const spec = new Map();
    has.forEach((u, i) => {
      const y = top + (i + 0.5) * rowH;
      const bw = Math.min(rowH * 0.8 * BOOK, 20);
      spec.set(u.d.slug, { x: labelW + 12, y, w: bw, h: bw / BOOK, form: 'booklet' });
      tag(o, labelW, y, `${esc(shortName(u.d))}`, { anchor: 'right', cls: 'row-tag', stamp: stampOf(u.d) });
      const color = stampOf(u.d) || '#0d3a52';
      for (let k = 0; k < u.d.recommendations; k++) {
        o.g.append('rect').attr('x', labelW + 28 + k * pitch).attr('y', y - rowH * 0.3)
          .attr('width', Math.max(1.5, pitch * 0.55)).attr('height', rowH * 0.6).attr('rx', 1).attr('fill', color);
      }
      tag(o, labelW + 32 + u.d.recommendations * pitch, y, `<b>${u.d.recommendations}</b>`, { anchor: 'left', cls: 'row-tag' });
    });
    const box = { x: W - pileW - 8, y: top + 26, w: pileW, h: bottom - top - 40 };
    o.g.append('rect').attr('class', 'pile-box').attr('x', box.x - 6).attr('y', box.y - 6).attr('width', box.w + 12).attr('height', box.h + 12).attr('rx', 12);
    tag(o, box.x + box.w / 2, box.y - 10, `<b>? ${miss.length}</b> count not recorded`, { cls: 'pile-tag' });
    gridIn(miss, box, spec, { maxSize: 20 });
    tag(o, (labelW + W - pileW) / 2, bottom + 8, 'One mark = one recommendation', { cls: 'legend-tag', anchor: 'top' });
    ctx.apply(spec);
  },

  'rep-minority': ctx => {
    const by = f => ctx.units.filter(u => f(u.d.minorityReport));
    const groups = [
      { label: 'record a minority report', items: by(v => /^yes/i.test(v || '')) },
      { label: 'record none', items: by(v => /^no/i.test(v || '')) },
      { label: 'not recorded', items: by(v => !v), unknown: true }
    ];
    ctx.apply(groupPiles(ctx.o, groups, ctx.W, ctx.H, { form: 'booklet', aspect: BOOK, maxSize: 40 }));
  }
};
