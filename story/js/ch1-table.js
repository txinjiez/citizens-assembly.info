// Chapter 1: one envelope per assembly, scattered on a table.
import { tableLayout } from './units.js';

// Envelopes pulled forward in the "examples" step (the four questions in the outline).
const EXAMPLES = [
  'Hughes Civic Assembly',
  'Snohomish Civic Assembly on AI',
  "Connecticut Citizens' Assembly on Property Taxes",
  'Culver City Assembly on Public Budget Participation'
];

export function feature(units, W, H, keys) {
  const spec = tableLayout(units, W, H);
  const picked = keys.map(k => units.find(u => u.d.key === k)).filter(Boolean);
  const w = Math.min(W * 0.44, H * 0.4 * 1.6, 300);
  const h = w / 1.6, gap = Math.min(18, W * 0.03);
  for (const s of spec.values()) s.dim = true;
  picked.forEach((u, i) => {
    const c = i % 2, r = Math.floor(i / 2);
    const cols = Math.min(2, picked.length);
    spec.set(u.d.slug, {
      x: W / 2 + (c - (cols - 1) / 2) * (w + gap),
      y: H / 2 + (r - (Math.ceil(picked.length / 2) - 1) / 2) * (h + gap),
      w, rot: u.rot / 3, raised: true
    });
  });
  return spec;
}

export const steps = {
  scatter: ctx => ctx.apply(tableLayout(ctx.units, ctx.W, ctx.H), { stagger: ctx.fromHexes, picks: false }),
  mailbox: ctx => ctx.apply(tableLayout(ctx.units, ctx.W, ctx.H), { stagger: ctx.fromHexes, picks: false }),
  examples: ctx => ctx.apply(feature(ctx.units, ctx.W, ctx.H, EXAMPLES), { picks: false }),
  tap: ctx => ctx.apply(tableLayout(ctx.units, ctx.W, ctx.H), { picks: false })
};
