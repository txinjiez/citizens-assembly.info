// Chapter 9: the reply (placeholder). Government responses as return letters,
// sorted by how each missing reply ends.
import { groupPiles } from './charts.js';
import { state, shortName, fmt, fill, replyEnding } from './state.js';
import { esc } from './util.js';

const ORDER = ['Reply on record', 'Not yet due', 'Paused', 'Not found in reviewed sources', 'Not researched'];

export function update() {
  const all = state.data;
  fill('replyOnRecord', all.filter(d => replyEnding(d) === 'Reply on record').length);
  const tallies = all.filter(d => d.accepted != null);
  document.getElementById('replyTallies').innerHTML = tallies.map(d =>
    `<li><b>${esc(shortName(d))}</b>: ${fmt.n(d.accepted)} accepted${d.recommendations ? ` of ${fmt.n(d.recommendations)}` : ''}</li>`).join('');
}

export const steps = {
  impact: ctx => {
    const groups = ORDER.map(label => ({
      label: label.toLowerCase(),
      items: ctx.units.filter(u => replyEnding(u.d) === label),
      unknown: label !== 'Reply on record'
    }));
    ctx.apply(groupPiles(ctx.o, groups, ctx.W, ctx.H, { form: 'letter', aspect: 0.8, maxSize: 34 }));
  }
};
