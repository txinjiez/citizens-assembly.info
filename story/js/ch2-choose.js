// Chapter 2: the reader picks two or three invitations to follow.
import { tableLayout } from './units.js';
import { state, setSelection, toggle, picks, stampOf, shortName } from './state.js';
import { esc } from './util.js';

let presets = { default: [], presets: [] };

export async function init() {
  presets = await window.d3.json('data/presets.json');
  const known = new Set(state.data.map(d => d.key));
  const valid = keys => keys.filter(k => known.has(k));
  setSelection(valid(presets.default));

  const box = document.getElementById('presetButtons');
  box.innerHTML = presets.presets.map((p, i) =>
    `<button type="button" class="pill-btn" data-preset="${i}">${esc(p.label)}</button>`).join('');
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-preset]');
    if (b) setSelection(valid(presets.presets[+b.dataset.preset].keys));
  });
  document.getElementById('picked').addEventListener('click', e => {
    const b = e.target.closest('[data-remove]');
    if (b) toggle(b.dataset.remove);
  });
}

export function update() {
  const list = picks();
  document.getElementById('picked').innerHTML = list.length
    ? list.map(d => `<span class="pick" style="--stamp:${stampOf(d)}"><span class="pick-stamp"></span>${esc(shortName(d))}
        <button type="button" data-remove="${esc(d.key)}" aria-label="Stop following ${esc(d.name || d.key)}">×</button></span>`).join('')
    : '<span class="note">No picks yet: the story will choose examples for you.</span>';
  document.querySelectorAll('[data-preset]').forEach(b => {
    const keys = presets.presets[+b.dataset.preset].keys;
    b.classList.toggle('active', keys.length === state.selected.length && keys.every(k => state.selected.includes(k)));
  });
}

export const steps = {
  choose: ctx => {
    const spec = tableLayout(ctx.units, ctx.W, ctx.H);
    for (const u of ctx.units) if (stampOf(u.d)) spec.get(u.d.slug).raised = true;
    ctx.apply(spec);
  }
};
