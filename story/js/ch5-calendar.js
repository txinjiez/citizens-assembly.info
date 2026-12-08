// Chapter 5: the calendar. What does participation ask of people?
import { tray, gridIn } from './units.js';
import { groupPiles } from './charts.js';
import { tag } from './overlay.js';
import { state, lead, focus, leadNote, stampOf, shortName, fmt, fill } from './state.js';
import { esc } from './util.js';

const DAY = 86400000;
const weeks = d => (d.startISO && d.endISO ? Math.max(1, Math.round((Date.parse(d.endISO) - Date.parse(d.startISO)) / DAY / 7) + 1) : null);
// Isotype icons: a calendar page per day or week, a clock per hour.
const METRICS = {
  days: { value: d => d.days, icon: 'page', one: 'meeting day', many: 'meeting days' },
  hours: { value: d => d.hours, icon: 'clock', one: 'hour of meetings', many: 'hours of meetings' },
  weeks: { value: weeks, icon: 'page', one: 'calendar week, first meeting to last', many: 'calendar weeks, first meeting to last' }
};
const MIN_ICON = 9; // px: below this, one icon stands for several units
let metric = 'days';

function formatKey(f) {
  if (!f) return null;
  if (/hybrid/i.test(f)) return 'hybrid';
  if (/online/i.test(f)) return 'online';
  return 'inperson';
}

const hasDates = d => d.days != null && d.startISO && d.endISO;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Official meeting dates (data/sessions.json), where we found them.
let SESSIONS = {};
function meetings(d) {
  const s = SESSIONS[d.key];
  if (s && s.dates && s.dates.length) {
    const dates = [...s.dates].sort();
    return { dates, complete: !!s.complete, first: dates[0], last: dates[dates.length - 1], sources: s.sources || [] };
  }
  // Only the tracker's first and last dates are known.
  return { dates: [d.startISO, d.endISO], complete: d.startISO === d.endISO, first: d.startISO, last: d.endISO, sources: ['tracker'], trackerOnly: true };
}

// Month grids from the first meeting to the last. Known meeting days are filled; when the list is
// incomplete, the days between the first and last known meeting are shaded as the span.
function drawCalendar(o, d, box, color) {
  const mt = meetings(d);
  const [y0, m0] = mt.first.split('-').map(Number);
  const [y1, m1] = mt.last.split('-').map(Number);
  const start = mt.first, end = mt.last, on = new Set(mt.dates);
  let months = [];
  for (let y = y0, m = m0; y < y1 || (y === y1 && m <= m1); m === 12 ? (y++, m = 1) : m++) months.push([y, m]);
  const skipped = months.length > 6;
  if (skipped) months = [...months.slice(0, 3), null, ...months.slice(-2)];
  const n = months.length;
  const cols = box.w < 520 ? Math.min(n, 2) : Math.min(n, n === 4 ? 2 : 3);
  const rows = Math.ceil(n / cols);
  const gap = 18;
  const cell = Math.min(30, (box.w - gap * (cols - 1)) / cols / 7, (box.h - rows * 38 - gap * (rows - 1)) / rows / 7);
  const mw = cell * 7, mh = cell * 7 + 38;
  const ox = box.x + (box.w - (cols * mw + (cols - 1) * gap)) / 2;
  const oy = box.y + (box.h - (rows * mh + (rows - 1) * gap)) / 2;
  const iso = (y, m, day) => `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  months.forEach((ym, i) => {
    const x = ox + (i % cols) * (mw + gap), y = oy + Math.floor(i / cols) * (mh + gap);
    const g = o.g.append('g').attr('class', 'cal-month');
    if (!ym) {
      g.append('text').attr('x', x + mw / 2).attr('y', y + mh / 2).attr('text-anchor', 'middle').attr('class', 'cal-title').text('…');
      return;
    }
    const [yy, mm] = ym;
    g.append('text').attr('x', x).attr('y', y + 14).attr('class', 'cal-title').text(`${MONTHS[mm - 1]} ${yy}`);
    'SMTWTFS'.split('').forEach((c, k) => g.append('text').attr('x', x + (k + 0.5) * cell).attr('y', y + 32).attr('text-anchor', 'middle').attr('class', 'cal-dow').text(c));
    const first = new Date(Date.UTC(yy, mm - 1, 1)).getUTCDay();
    const len = new Date(Date.UTC(yy, mm, 0)).getUTCDate();
    for (let day = 1; day <= len; day++) {
      const k = first + day - 1;
      const cx = x + (k % 7) * cell, cy = y + 38 + Math.floor(k / 7) * cell;
      const t = iso(yy, mm, day);
      const edge = on.has(t);
      const inSpan = !mt.complete && t > start && t < end;
      g.append('rect').attr('x', cx + 1).attr('y', cy + 1).attr('width', cell - 2).attr('height', cell - 2).attr('rx', 3)
        .attr('class', edge ? 'cal-edge' : inSpan ? 'cal-span' : 'cal-day')
        .style('fill', edge ? color : null);
      g.append('text').attr('x', cx + cell / 2).attr('y', cy + cell / 2 + 3.5).attr('text-anchor', 'middle')
        .attr('class', 'cal-num' + (edge ? ' on' : '')).style('font-size', `${Math.max(7, Math.min(11, cell * 0.38))}px`).text(day);
    }
  });
  return oy + rows * mh + (rows - 1) * gap;
}

export async function init(ctx) {
  SESSIONS = await window.d3.json('data/sessions.json').catch(() => ({}));
  document.getElementById('calMetric').addEventListener('click', e => {
    const b = e.target.closest('[data-metric]');
    if (!b) return;
    metric = b.dataset.metric;
    document.querySelectorAll('#calMetric [data-metric]').forEach(x => x.setAttribute('aria-pressed', x === b));
    ctx.rerender('cal-all');
  });
}

export function update() {
  const all = state.data;
  const l = focus('cal-open', hasDates);
  fill('calLeadName', l.d ? shortName(l.d) : '');
  fill('calLeadDays', l.d ? fmt.n(l.d.days) : '');
  fill('calLeadHours', l.d?.hours != null ? `${fmt.n(l.d.hours)} hours in all` : 'total hours not recorded');
  fill('calLeadNote', leadNote(l));
  const days = all.map(d => d.days).filter(v => v != null);
  fill('daysMin', fmt.n(Math.min(...days)));
  fill('daysMax', fmt.n(Math.max(...days)));
  const hours = all.map(d => d.hours).filter(v => v != null);
  fill('hoursMin', fmt.n(Math.min(...hours)));
  fill('hoursMax', fmt.n(Math.max(...hours)));
  const fk = all.map(d => formatKey(d.format));
  fill('fmtIn', fk.filter(k => k === 'inperson').length);
  fill('fmtHybrid', fk.filter(k => k === 'hybrid').length);
  fill('fmtOnline', fk.filter(k => k === 'online').length);
  fill('fmtMissing', fk.filter(k => !k).length);
}

export const focusSteps = { 'cal-open': d => hasDates(d) };

export const steps = {
  'cal-open': ctx => {
    const { o, W, H } = ctx;
    const l = focus('cal-open', hasDates);
    const spec = new Map();
    const t = tray(ctx.units, W, H, spec);
    if (l.d) {
      const color = stampOf(l.d) || '#0cb8ae';
      const bottom = drawCalendar(o, l.d, { x: W * 0.05, y: 16, w: W * 0.9, h: t.y - 96 }, color);
      const mt = meetings(l.d);
      const missing = Math.max(0, l.d.days - mt.dates.length);
      const src = mt.sources.map(u => u === 'tracker' ? 'the tracker' : /^https?:/.test(u) ? new URL(u).hostname.replace(/^www\./, '') : 'the final report');
      const key = mt.trackerOnly
        ? `<span class="key-sq" style="background:${color}"></span> first and last meeting` +
          (missing ? `; <span class="key-sq span"></span> ${missing === 1 ? 'the other meeting day falls' : `the other ${missing} meeting days fall`} in this span; its date${missing === 1 ? ' wasn\'t' : 's weren\'t'} found` : '')
        : `<span class="key-sq" style="background:${color}"></span> ${mt.complete ? 'meeting day' : 'confirmed meeting day'}` +
          (!mt.complete ? `; <span class="key-sq span"></span> ${missing ? `${missing} more meeting day${missing === 1 ? ' falls' : 's fall'} in this span; ` : ''}dates not found` : '');
      tag(o, W / 2, bottom + 10, `${key}<br><span class="cal-src">Dates from ${[...new Set(src)].join(' and ')}</span>`,
        { cls: 'legend-tag wrap-tag', anchor: 'top' });
    }
    ctx.apply(spec);
  },

  'cal-all': ctx => {
    const { o, W, H } = ctx;
    const m = METRICS[metric];
    const has = ctx.units.filter(u => m.value(u.d) != null).sort((a, b) => m.value(b.d) - m.value(a.d));
    const miss = ctx.units.filter(u => m.value(u.d) == null);
    const mobile = W < 520;
    const pileW = Math.min(120, W * 0.22);
    const labelW = mobile ? 104 : 130;
    const top = 30, bottom = H - 30;
    const rowH = Math.min(26, (bottom - top) / Math.max(1, has.length));
    const maxV = Math.max(1, ...has.map(u => m.value(u.d)));
    const per = (W - labelW - pileW - 40) / maxV;
    const unit = [1, 2, 5, 10].find(u => per * u >= MIN_ICON) || 10;
    const cell = per * unit;
    const spec = new Map();
    has.forEach((u, i) => {
      const v = m.value(u.d);
      const y = top + (i + 0.5) * rowH;
      const w = Math.max(per * v, 2);
      spec.set(u.d.slug, { x: labelW + 8 + w / 2, y, w, h: Math.min(rowH * 0.8, cell), cell, form: 'strip', icon: m.icon, format: formatKey(u.d.format) });
      tag(o, labelW, y, `${esc(shortName(u.d))} <b>${fmt.n(v)}</b>`, { anchor: 'right', cls: 'row-tag' + (stampOf(u.d) ? ' sel' : ''), stamp: stampOf(u.d) });
    });
    const box = { x: W - pileW - 8, y: top + 26, w: pileW, h: bottom - top - 40 };
    o.g.append('rect').attr('class', 'pile-box').attr('x', box.x - 6).attr('y', box.y - 6).attr('width', box.w + 12).attr('height', box.h + 12).attr('rx', 12);
    tag(o, box.x + box.w / 2, box.y - 10, `<b>? ${miss.length}</b> not recorded`, { cls: 'pile-tag' });
    gridIn(miss, box, spec, { maxSize: 20 });
    const what = m.icon === 'clock' ? 'One clock' : 'One page';
    tag(o, (labelW + W - pileW) / 2, bottom + 6, `${what} = ${unit === 1 ? 'one ' + m.one : unit + ' ' + m.many}`, { cls: 'legend-tag', anchor: 'top' });
    ctx.apply(spec);
  },

  'cal-format': ctx => {
    const by = k => ctx.units.filter(u => formatKey(u.d.format) === k);
    // Isotype: a person for in person, a person on a screen for online, and half person, half computer for hybrid.
    const groups = [
      { label: 'in person', items: by('inperson'), icon: 'person' },
      { label: 'hybrid', items: by('hybrid'), icon: 'hybrid' },
      { label: 'online', items: by('online'), icon: 'screen' },
      { label: 'format not recorded', items: by(null), unknown: true }
    ];
    const spec = groupPiles(ctx.o, groups, ctx.W, ctx.H, { form: 'icon', aspect: 40 / 24, maxSize: 96 });
    groups.forEach(g => g.items.forEach(u => {
      const s = spec.get(u.d.slug);
      if (g.icon) { s.icon = g.icon; return; }
      // Not recorded: the usual "?" pile chip.
      s.form = 'chip'; s.h *= 1.1; s.w = s.h * 0.875;
    }));
    ctx.apply(spec);
  }
};
