// Chapter 6: the table. How do people reach a decision? The data is thin, so this
// chapter shows the gaps as plainly as the values.
import { scaleChart } from './charts.js';
import { matrix } from './matrix.js';
import { state, fmt, fill } from './state.js';
import { isMissing } from './load.js';
import { esc } from './util.js';

export const PROCESS = [
  { label: 'Approval threshold', col: 'Approval Threshold' },
  { label: 'Experts heard', col: 'Experts' },
  { label: 'How experts were chosen', col: 'Expert Selection Process' },
  { label: 'Facilitators', col: 'Number of Facilitators' },
  { label: 'Briefing materials public', col: 'Briefing Materials Public' },
  { label: 'Digital tools', col: 'Digital Tools Used' },
  { label: 'Public input', col: 'Public Engagement Component' },
  { label: 'Participant survey', col: 'Participant Survey Conducted' },
  { label: 'Final vote results', col: 'Final Vote Results' }
];

const threshold = d => {
  const m = (d.threshold || '').match(/(\d+(?:\.\d+)?)\s*%/);
  return m ? Number(m[1]) / 100 : null;
};
const recorded = (d, col) => !isMissing(d.raw[col]);

export function update() {
  const all = state.data;
  const t = all.map(threshold).filter(v => v != null);
  fill('thrMin', fmt.pct(Math.min(...t)));
  fill('thrMax', fmt.pct(Math.max(...t)));
  fill('thrN', t.length);
  const cells = PROCESS.length * all.length;
  const filled = PROCESS.reduce((s, p) => s + all.filter(d => recorded(d, p.col)).length, 0);
  fill('procPct', fmt.pct(filled / cells));
  const ranked = PROCESS.map(p => ({ ...p, n: all.filter(d => recorded(d, p.col)).length }))
    .sort((a, b) => a.n - b.n).slice(0, 4);
  document.getElementById('collectList').innerHTML = ranked
    .map(p => `<li>${esc(p.label)} <span class="note">(${p.n} of ${all.length} so far)</span></li>`).join('');
}

export const steps = {
  'dec-threshold': ctx => {
    const res = scaleChart(ctx.o, ctx.units, ctx.W, ctx.H, {
      value: threshold, tickFmt: fmt.pct, axisLabel: 'Support needed to adopt a recommendation',
      pileLabel: 'threshold not recorded', domain: [0.5, 1]
    });
    ctx.apply(res.spec);
  },
  'dec-gaps': ctx => {
    ctx.apply(matrix(ctx.o, ctx.units, PROCESS.map(p => ({ label: p.label, has: d => recorded(d, p.col) })), ctx.W, ctx.H));
  }
};
