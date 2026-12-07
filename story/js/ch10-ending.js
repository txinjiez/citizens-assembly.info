// Chapter 10: back to the table. Every envelope carries its trail.
import { tableLayout } from './units.js';
import { state, fill, TRAIL } from './state.js';
import { esc } from './util.js';

let mode = 'documented';
const LABEL = {
  promised: 'have a recorded plan for',
  documented: 'have documented',
  unknown: 'leave unknown'
};

function dotClass(d, stage) {
  if (mode === 'promised') return stage.promised(d) ? 'on' : '';
  if (mode === 'documented') return stage.documented(d) ? 'on' : '';
  return stage.documented(d) ? '' : 'q';
}

export function init(ctx) {
  document.getElementById('trailMode').addEventListener('click', e => {
    const b = e.target.closest('[data-mode]');
    if (!b) return;
    mode = b.dataset.mode;
    document.querySelectorAll('#trailMode [data-mode]').forEach(x => x.setAttribute('aria-pressed', x === b));
    update();
    ctx.rerender('end');
  });
}

export function update() {
  const all = state.data;
  fill('trailVerb', LABEL[mode]);
  document.getElementById('trailCounts').innerHTML = TRAIL.map(s => {
    const n = all.filter(d => dotClass(d, s) !== '').length;
    return `<li><span class="trail-dot ${mode === 'unknown' ? 'q' : 'on'}"></span>${esc(s.label)} <b>${n}</b></li>`;
  }).join('');
}

export const steps = {
  end: ctx => {
    ctx.setTrail(d => TRAIL.map(s => dotClass(d, s)));
    ctx.apply(tableLayout(ctx.units, ctx.W, ctx.H, { rotate: false }));
  }
};
