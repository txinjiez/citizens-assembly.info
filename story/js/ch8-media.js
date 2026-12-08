// Chapter 8: media coverage. A collage of press screenshots from data/media.json, each linking to its article.
import { tray } from './units.js';
import { state, stampOf, shortName, fill } from './state.js';
import { rng, esc } from './util.js';

let listed = [];
const niceDate = iso => (iso ? new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '');

export async function init() {
  const m = await window.d3.json('data/media.json').catch(() => ({ clippings: [] }));
  listed = (m.clippings || []).map(c => ({ ...c, d: state.data.find(d => d.key === c.assembly) })).filter(c => c.d);
}

const clippings = () => listed.filter(c => c.image);

export function update() {
  const c = clippings();
  fill('mediaLinks', c.length);
  fill('mediaAssemblies', new Set(c.map(x => x.d.key)).size);
}

export const steps = {
  media: ctx => {
    const { o, W, H } = ctx;
    const spec = new Map();
    const clips = clippings();
    const trayH = Math.min(44, H * 0.09) + 12;
    const avail = H - trayH - 20;
    const cols = W < 520 ? 2 : 3;
    const rows = Math.ceil(clips.length / cols);
    const cw = W / cols, ch = avail / Math.max(1, rows);
    const tw = Math.min(cw * 0.92, 340), th = Math.min(ch * 0.9, tw * 0.78);
    clips.forEach((c, k) => {
      const r = rng(c.headline || c.image);
      const x = (k % cols + 0.5) * cw + (r() - 0.5) * cw * 0.05;
      const y = 10 + (Math.floor(k / cols) + 0.5) * ch + (r() - 0.5) * ch * 0.05;
      const el = document.createElement(c.url ? 'a' : 'div');
      el.className = 'press has-img';
      if (c.url) Object.assign(el, { href: c.url, target: '_blank', rel: 'noopener' });
      el.style.cssText = `left:${x - tw / 2}px;top:${y - th / 2}px;width:${tw}px;height:${th}px;transform:rotate(${(r() - 0.5) * 4}deg);--stamp:${stampOf(c.d) || 'var(--unconf)'}`;
      const src = [c.outlet, shortName(c.d), niceDate(c.date)].filter(Boolean).join(', ');
      el.innerHTML = `<img src="${esc(c.image)}" alt="${esc(c.headline || '')}"><span class="press-cap">${esc(src)}</span>`;
      el.title = c.headline ? `${c.headline} (opens the article)` : '';
      o.html.appendChild(el);
    });
    tray(ctx.units, W, H, spec);
    ctx.apply(spec);
  }
};
