// Chapter 0, continued: "So, what are citizens' assemblies?"
// A honeycomb flower: one hexagon for each of the six parts of how an assembly works
// (quoted from the Democracy Institute at The Ohio State University), around a centre
// hexagon that shows the current part as a small animated pictogram.

const PARTS = [
  { id: 'how-1', title: ['Random', 'Selection'], icon: 'lottery' },
  { id: 'how-2', title: ['Clear', 'Mandate'], icon: 'mandate' },
  { id: 'how-3', title: ['Time to', 'Learn'], icon: 'learn' },
  { id: 'how-4', title: ['Facilitated', 'Deliberation'], icon: 'talk' },
  { id: 'how-5', title: ['Independent', 'Recommendations'], icon: 'report' },
  { id: 'how-6', title: ['Public', 'Accountability'], icon: 'reply' }
];
const COLORS = ['#0cb8ae', '#0e8ac2', '#fd6b54', '#fab930', '#0cb8ae', '#0e8ac2'];

// Simple pictograms, drawn in a 48 x 48 box with currentColor.
const ICONS = {
  lottery: `<g fill="currentColor">${Array.from({ length: 16 }, (_, i) => {
    const x = 9 + (i % 4) * 10, y = 9 + Math.floor(i / 4) * 10, pick = [1, 6, 8, 15].includes(i);
    return `<circle class="${pick ? 'pg-pick' : 'pg-dim'}" style="--i:${i}" cx="${x}" cy="${y}" r="3.6"/>`;
  }).join('')}</g>`,
  mandate: `<g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 6h18l8 8v28H12z"/><path d="M30 6v8h8"/>
    <path class="pg-draw" d="M20 22c0-3 2.4-5 5-5s5 2 5 4.6c0 3.4-5 3.6-5 7.4"/><circle class="pg-pop" cx="25" cy="35" r="1.2" fill="currentColor"/></g>`,
  learn: `<g fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round">
    <path d="M6 12c6-2 12-2 18 2v26c-6-4-12-4-18-2z"/><path d="M42 12c-6-2-12-2-18 2v26c6-4 12-4 18-2z"/>
    <path class="pg-draw" d="M10 19c3-1 7-1 10 1M10 25c3-1 7-1 10 1M28 20c3-2 7-2 10-1M28 26c3-2 7-2 10-1" stroke-width="2.2" stroke-linecap="round"/></g>`,
  talk: `<g fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round">
    <path class="pg-left" d="M5 9h22v14H14l-6 5v-5H5z"/><path class="pg-right" d="M43 21H21v14h13l6 5v-5h3z"/></g>`,
  report: `<g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M11 5h26v38H11z"/><path class="pg-draw" d="M17 15h14M17 22h14M17 29h9"/><path class="pg-draw2" d="M27 35l3 3 6-7"/></g>`,
  reply: `<g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M7 14h24v16H7z"/><path d="M7 14l12 9 12-9"/><g class="pg-spin"><path d="M38 24a8 8 0 1 1-2.4-5.7"/><path d="M36 13v6h-6"/></g></g>`
};

function pointyHex(o, x, y, w, cls, html, style = '') {
  const el = document.createElement('div');
  el.className = `what-hex ${cls}`;
  el.style.cssText = `left:${x - w / 2}px;top:${y - (w * 1.1547) / 2}px;width:${w}px;height:${w * 1.1547}px;${style}`;
  el.innerHTML = html;
  o.html.appendChild(el);
  return el;
}

function flower(ctx, active) {
  const { W, H, o } = ctx;
  ctx.apply(new Map()); // no envelopes in this scene
  const w = Math.min(W / 3.4, (H * 0.9) / (1.1547 * 2.6), 190);
  const h = w * 1.1547, gap = 1.07;
  const cx = W / 2, cy = H / 2;
  // Clockwise from the top left.
  const at = [[-0.5, -0.75], [0.5, -0.75], [1, 0], [0.5, 0.75], [-0.5, 0.75], [-1, 0]];
  o.html.style.setProperty('--wfs', `${Math.max(9, Math.min(15, w * 0.095))}px`);
  PARTS.forEach((p, i) => {
    const [dx, dy] = at[i];
    const on = active === 'all' || active === p.id;
    const done = active !== 'intro' && (active === 'all' || PARTS.findIndex(q => q.id === active) > i);
    pointyHex(o, cx + dx * w * gap, cy + dy * h * gap, w,
      `petal${on ? ' on' : ''}${done ? ' done' : ''}${active === 'intro' ? ' intro' : ''}`,
      `<span class="wh-n">${i + 1}</span><span class="wh-t">${p.title.join('<br>')}</span>`,
      `--c:${COLORS[i]};--i:${i}`);
  });
  const part = PARTS.find(p => p.id === active);
  pointyHex(o, cx, cy, w, `core${part ? ' has-icon' : ''}`,
    part ? `<svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[part.icon]}</svg>` : `<span class="wh-t">Citizens&rsquo;<br>Assembly</span>`,
    `--c:${part ? COLORS[PARTS.indexOf(part)] : 'var(--navy)'}`);
}

export const steps = {
  what: ctx => flower(ctx, 'intro'),
  ...Object.fromEntries(PARTS.map(p => [p.id, ctx => flower(ctx, p.id)])),
  taxonomy: ctx => flower(ctx, 'all')
};
