// Gap matrix: one column per assembly (its chip on top), one row per field.
// A filled dot means the tracker records something; a hollow ring means it doesn't.
import { tag } from './overlay.js';
import { stampOf } from './state.js';
import { esc } from './util.js';

export function matrix(o, units, rows, W, H) {
  const spec = new Map();
  const mobile = W < 520;
  const labelW = mobile ? 0 : Math.min(210, W * 0.28);
  const score = u => rows.filter(r => r.has(u.d)).length;
  const cols = units.slice().sort((a, b) => score(b) - score(a) || (stampOf(b.d) ? 1 : 0) - (stampOf(a.d) ? 1 : 0));
  const colW = (W - labelW - 12) / cols.length;
  const headY = 24;
  const rowGap = mobile ? 26 : 0;
  const rowH = Math.min(46, (H - headY - 30) / rows.length);
  const r = Math.max(1.6, Math.min(colW * 0.32, 5));

  cols.forEach((u, i) => {
    spec.set(u.d.slug, { x: labelW + 6 + (i + 0.5) * colW, y: headY, w: colW * 0.82, h: colW * 0.92, form: 'chip' });
  });
  rows.forEach((row, j) => {
    const y = headY + 30 + j * rowH + (mobile ? rowGap / 2 : rowH / 2);
    const n = units.filter(u => row.has(u.d)).length;
    const text = `${esc(row.label)} <b>${n} of ${units.length}</b>`;
    if (mobile) tag(o, 6, y - 12, text, { cls: 'row-tag', anchor: 'left' });
    else tag(o, labelW - 6, y, text, { cls: 'row-tag', anchor: 'right' });
    cols.forEach((u, i) => {
      const has = row.has(u.d);
      o.g.append('circle').attr('cx', labelW + 6 + (i + 0.5) * colW).attr('cy', y + (mobile ? 2 : 0)).attr('r', r)
        .attr('class', has ? 'mx-dot' : 'mx-dot empty')
        .attr('fill', has ? (stampOf(u.d) || '#0d3a52') : 'none');
    });
  });
  return spec;
}
