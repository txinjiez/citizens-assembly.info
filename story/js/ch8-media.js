// Chapter 8: media coverage. A collage of press clippings: screenshots from data/media.json,
// plus plain tiles for tracker links (Media Coverage Links) that have no screenshot yet.
import { tray } from './units.js';
import { state, stampOf, shortName, fill } from './state.js';
import { rng, esc } from './util.js';
import { tag } from './overlay.js';

let listed = [];
const outlet = url => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return 'link'; } };
const niceDate = iso => (iso ? new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '');

export async function init() {
  const m = await window.d3.json('data/media.json').catch(() => ({ clippings: [] }));
  listed = (m.clippings || []).map(c => ({ ...c, d: state.data.find(d => d.key === c.assembly) })).filter(c => c.d);
}

function clippings() {
  const urls = new Set(listed.map(c => c.url).filter(Boolean));
  const fromTracker = [];
  state.data.forEach(d => d.mediaLinks.forEach(url => { if (!urls.has(url)) fromTracker.push({ d, url }); }));
  return [...listed, ...fromTracker];
}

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
    const shots = clips.filter(c => c.image), plain = clips.filter(c => !c.image);
    const trayH = Math.min(44, H * 0.09) + 12;
    const avail = H - trayH - 20;
    const mobile = W < 520;
    const plainH = plain.length ? Math.min(avail * 0.28, mobile ? 120 : 150) : 0;
    // Screenshots: large tiles. Tracker links without a screenshot: a compact strip below.
    const place = (list, top, height, cols, maxW, ratio, small) => {
      const rows = Math.ceil(list.length / cols);
      const cw = W / cols, ch = height / Math.max(1, rows);
      const tw = Math.min(cw * 0.92, maxW), th = Math.min(ch * 0.9, tw * ratio);
      list.forEach((c, k) => {
        const r = rng(c.headline || c.url);
        const x = (k % cols + 0.5) * cw + (r() - 0.5) * cw * 0.05;
        const y = top + (Math.floor(k / cols) + 0.5) * ch + (r() - 0.5) * ch * 0.05;
        const el = document.createElement(c.url ? 'a' : 'div');
        el.className = 'press' + (c.image ? ' has-img' : '') + (small ? ' small' : '');
        if (c.url) Object.assign(el, { href: c.url, target: '_blank', rel: 'noopener' });
        el.style.cssText = `left:${x - tw / 2}px;top:${y - th / 2}px;width:${tw}px;height:${th}px;transform:rotate(${(r() - 0.5) * 4}deg);--stamp:${stampOf(c.d) || 'var(--unconf)'}`;
        if (c.image) {
          const src = [c.outlet, shortName(c.d), niceDate(c.date)].filter(Boolean).join(' · ');
          el.innerHTML = `<img src="${esc(c.image)}" alt="${esc(c.headline || '')}"><span class="press-cap">${esc(src)}</span>`;
          el.title = c.headline || '';
        } else {
          el.innerHTML = `<span class="press-ph"><b>${esc(outlet(c.url))}</b><span>${esc(shortName(c.d))}</span></span>`;
        }
        o.html.appendChild(el);
      });
    };
    place(shots, 10, avail - plainH, mobile ? 2 : 3, 340, 0.78, false);
    if (plain.length) {
      tag(o, W / 2, 10 + avail - plainH + 4, `Linked in the tracker, screenshot to come`, { cls: 'legend-tag', anchor: 'top' });
      place(plain, 10 + avail - plainH + 22, plainH - 22, mobile ? 3 : 6, 170, 0.5, true);
    }
    tray(ctx.units, W, H, spec);
    ctx.apply(spec);
  }
};
