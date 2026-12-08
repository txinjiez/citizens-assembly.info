// Chapter 0: scattered hexagons fly together into the logo's US honeycomb,
// which then turns into a tile map with one hexagon per state.
import { rng } from './util.js';
import { US_HONEYCOMB } from './us-honeycomb.js';

// [row, col] tile grid; odd rows are shifted half a hex right when drawn.
// "US" holds national and multi-state assemblies.
const GRID = {
  AK: [0, 0], ME: [0, 11],
  WI: [1, 6], VT: [1, 10], NH: [1, 11],
  WA: [2, 1], ID: [2, 2], MT: [2, 3], ND: [2, 4], MN: [2, 5], IL: [2, 6], MI: [2, 7], NY: [2, 9], MA: [2, 10],
  OR: [3, 1], NV: [3, 2], WY: [3, 3], SD: [3, 4], IA: [3, 5], IN: [3, 6], OH: [3, 7], PA: [3, 8], NJ: [3, 9], CT: [3, 10], RI: [3, 11],
  CA: [4, 1], UT: [4, 2], CO: [4, 3], NE: [4, 4], MO: [4, 5], KY: [4, 6], WV: [4, 7], VA: [4, 8], MD: [4, 9], DE: [4, 10],
  AZ: [5, 2], NM: [5, 3], KS: [5, 4], AR: [5, 5], TN: [5, 6], NC: [5, 7], SC: [5, 8], DC: [5, 9],
  OK: [6, 4], LA: [6, 5], MS: [6, 6], AL: [6, 7], GA: [6, 8], US: [6, 11],
  HI: [7, 0], TX: [7, 4], FL: [7, 9]
};
const LOGO_COLORS = { t: '#0cb8ae', b: '#0e8ac2', c: '#fd6b54', g: '#fab930' };
const BINS = [
  { min: 0, max: 0, color: '#ece4d4', label: 'None tracked' },
  { min: 1, max: 1, color: '#a8e6df', label: '1' },
  { min: 2, max: 2, color: '#4fcfc4', label: '2' },
  { min: 3, max: 5, color: '#0cb8ae', label: '3–5', dark: true },
  { min: 6, max: Infinity, color: '#03547b', label: '6+', dark: true }
];

// Spread the four logo colours evenly over the honeycomb: equal counts overall,
// and each cell avoids the colours its neighbours already have.
function evenColors(cells, rand) {
  const keys = Object.keys(LOGO_COLORS);
  const used = Object.fromEntries(keys.map(k => [k, 0]));
  const r2 = (US_HONEYCOMB.cell * 1.25) ** 2;
  const out = [];
  cells.forEach(([x, y], i) => {
    const near = {};
    for (let j = 0; j < i; j++) {
      const dx = cells[j][0] - x, dy = cells[j][1] - y;
      if (dx * dx + dy * dy < r2) near[out[j]] = (near[out[j]] || 0) + 1;
    }
    const pick = keys
      .map(k => ({ k, score: (near[k] || 0) * 1000 + used[k] * 10 + rand() }))
      .sort((a, b) => a.score - b.score)[0].k;
    used[pick]++;
    out.push(pick);
  });
  return out;
}

function binFor(n) { return BINS.find(b => n >= b.min && n <= b.max); }

export function createHexes(layer, keyEl, data) {
  const counts = {};
  data.forEach(d => {
    const k = d.stateAbbr || 'US';
    counts[k] = (counts[k] || 0) + 1;
  });

  const rand = rng('hex-field');
  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The logo's honeycomb: one cell per sampled hexagon.
  const colors = evenColors(US_HONEYCOMB.cells, rng('hex-colors'));
  const cells = US_HONEYCOMB.cells.map(([x, y], i) => {
    const el = document.createElement('div');
    el.className = 'hex logo-cell';
    el.style.backgroundColor = LOGO_COLORS[colors[i]];
    layer.appendChild(el);
    return { x, y, el, sx: rand() * 1.2 - 0.1, sy: rand() * 1.2 - 0.1, ss: 0.4 + rand() * 1.4, jit: rand() };
  });

  // One hexagon per state, for the tile map with counts.
  const items = Object.keys(GRID).map(abbr => {
    const el = document.createElement('div');
    el.className = 'hex state-hex';
    const n = counts[abbr] || 0;
    // Only the state's letters sit on the hex; counts live in the key, so labels never collide.
    el.innerHTML = `<span class="abbr">${abbr}</span>`;
    layer.appendChild(el);
    return { abbr, n, el };
  });
  let phase = 'none';

  // Key: each colour, then the states in it with their counts. "US" holds national and multi-state assemblies.
  const inBin = b => items.filter(it => it.n >= b.min && it.n <= b.max && it.n > 0)
    .sort((x, y) => y.n - x.n || x.abbr.localeCompare(y.abbr));
  keyEl.innerHTML = '<span class="key-h">Assemblies per state</span>' +
    BINS.slice().reverse().map(b => {
      const list = b.min === 0 ? '' : inBin(b).map(it => `${it.abbr}&nbsp;${it.n}`).join(', ');
      return `<span class="row"><span class="sw" style="background:${b.color}"></span><span class="lbl">${b.label}</span>` +
        (list ? `<span class="sts">${list}</span>` : '') + '</span>';
    }).join('') +
    (counts.US ? '<span class="key-note">US = national or multi-state</span>' : '');

  let mapLayout = null;

  function computeMap(W, H) {
    // Keep the map clear of its key, which sits in the bottom corner.
    const usableH = H - (keyEl.offsetHeight || 40) - 16;
    const w = Math.min((W * 0.96) / 12.5, (usableH * 0.94) / (1.1547 * 6.25));
    const h = w * 1.1547;
    const totalW = 12.5 * w, totalH = h * 6.25;
    const ox = (W - totalW) / 2, oy = (usableH - totalH) / 2;
    const pos = {};
    for (const [abbr, [r, c]] of Object.entries(GRID)) {
      pos[abbr] = {
        x: ox + (c + (r % 2 ? 0.5 : 0)) * w + w / 2,
        y: oy + r * h * 0.75 + h / 2
      };
    }
    return { w, h, pos };
  }

  function place(it, x, y, w, h) {
    it.el.style.width = `${w}px`;
    it.el.style.height = `${h}px`;
    it.el.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px)`;
  }

  function logoLayout(W, H) {
    const { aspect, cell } = US_HONEYCOMB;
    const bw = Math.min(W * 0.92, H * 0.86 * aspect);
    const ox = (W - bw) / 2, oy = (H - bw / aspect) / 2;
    const cw = cell * bw;
    return { cw, at: c => ({ x: ox + c.x * bw + cw / 2, y: oy + c.y * bw + cw / 2 }) };
  }

  // Each state hexagon grows out of the logo cell nearest its tile position.
  function anchors(W, H, L) {
    const m = computeMap(W, H);
    const out = {};
    for (const [abbr, p] of Object.entries(m.pos)) {
      let best = null, bd = Infinity;
      for (const c of cells) {
        const q = L.at(c);
        const d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
        if (d < bd) { bd = d; best = q; }
      }
      out[abbr] = best;
    }
    return out;
  }

  function hideStates(W, H, L) {
    const a = anchors(W, H, L);
    items.forEach(it => {
      place(it, a[it.abbr].x, a[it.abbr].y, L.cw * 0.94, L.cw * 1.1547 * 0.94);
      it.el.style.opacity = 0;
      it.el.style.backgroundColor = LOGO_COLORS.t;
      it.el.classList.remove('dark');
    });
  }

  function assemble(L, wait = 0) {
    const quick = reduceMotion();
    cells.forEach(c => {
      const p = L.at(c);
      // Sweep west to east, with a little jitter.
      c.el.style.transitionDelay = quick ? '' : `${Math.round(wait + c.x * 900 + c.jit * 500)}ms`;
      place(c, p.x, p.y, L.cw * 0.94, L.cw * 1.1547 * 0.94);
      c.el.style.opacity = 1;
    });
    if (!quick) setTimeout(() => cells.forEach(c => { c.el.style.transitionDelay = ''; }), 2600 + wait);
  }

  function scatter(W, H, L) {
    layer.classList.add('no-anim');
    cells.forEach(c => {
      const s = L.cw * c.ss;
      place(c, c.sx * W, c.sy * H, s * 0.94, s * 1.1547 * 0.94);
      c.el.style.opacity = 0.75;
    });
    layer.offsetHeight;
  }

  return {
    // The opening: scatter, then fly together into the logo map.
    field(W, H) {
      layer.className = 'hex-layer is-field';
      keyEl.classList.remove('show');
      const L = logoLayout(W, H);
      hideStates(W, H, L);
      if (phase === 'none' && !reduceMotion()) {
        scatter(W, H, L);
        setTimeout(() => { layer.classList.remove('no-anim'); if (phase === 'logo') assemble(L); }, 450);
      } else {
        assemble(L);
      }
      phase = 'logo';
    },
    map(W, H) {
      layer.className = 'hex-layer is-map';
      keyEl.classList.add('show');
      const L = logoLayout(W, H);
      if (phase !== 'map') {
        // Start each state hex inside the logo, fade the logo, then move to the tile map.
        layer.classList.add('no-anim');
        hideStates(W, H, L);
        items.forEach(it => { it.el.style.opacity = 1; });
        layer.offsetHeight;
        layer.classList.remove('no-anim');
      }
      cells.forEach(c => { c.el.style.transitionDelay = ''; c.el.style.opacity = 0; });
      mapLayout = computeMap(W, H);
      const { w, h, pos } = mapLayout;
      layer.style.setProperty('--fs', `${Math.max(8, Math.min(14, w * 0.3))}px`);
      items.forEach(it => {
        const p = pos[it.abbr];
        const bin = binFor(it.n);
        place(it, p.x, p.y, w * 0.94, h * 0.94);
        it.el.style.backgroundColor = bin.color;
        it.el.style.opacity = 1;
        it.el.classList.toggle('dark', !!bin.dark);
      });
      phase = 'map';
    },
    // The ending: each envelope takes the free logo cell nearest its state's tile and
    // becomes that hexagon; the rest of the honeycomb then grows outward from the letters.
    // Returns slug -> { x, y, w, h, color }. Call grow(wait) to start the honeycomb.
    ending(W, H, units) {
      layer.className = 'hex-layer is-field';
      keyEl.classList.remove('show');
      const L = logoLayout(W, H);
      layer.classList.add('no-anim');
      hideStates(W, H, L);
      cells.forEach(c => {
        const p = L.at(c);
        place(c, p.x, p.y, L.cw * 0.94, L.cw * 1.1547 * 0.94);
        c.el.style.transitionDelay = '';
        c.el.style.opacity = 0;
      });
      layer.offsetHeight;
      layer.classList.remove('no-anim');
      phase = 'end';
      const m = computeMap(W, H);
      const taken = new Map();
      const out = new Map();
      units.forEach(u => {
        const p = m.pos[u.d.stateAbbr || 'US'];
        let best = null, bd = Infinity;
        cells.forEach((c, i) => {
          if (taken.has(i)) return;
          const q = L.at(c);
          const d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
          if (d < bd) { bd = d; best = i; }
        });
        const q = L.at(cells[best]);
        taken.set(best, q);
        out.set(u.d.slug, { x: q.x, y: q.y, w: L.cw * 0.94, h: L.cw * 1.1547 * 0.94, color: LOGO_COLORS[colors[best]] });
      });
      const seeds = [...taken.values()];
      const grow = (wait = 0) => {
        const quick = reduceMotion() || !wait;
        cells.forEach(c => {
          const p = L.at(c);
          // Ripple: a cell appears later the farther it is from the nearest letter.
          const dist = Math.min(...seeds.map(q => Math.hypot(q.x - p.x, q.y - p.y))) / L.cw;
          c.el.style.transitionDelay = quick ? '' : `${Math.round(wait + dist * 70 + c.jit * 120)}ms`;
          c.el.style.opacity = 1;
        });
      };
      return { slots: out, grow };
    },
    gone() {
      layer.className = 'hex-layer is-gone';
      keyEl.classList.remove('show');
      items.forEach(it => { it.el.style.opacity = 0; });
      cells.forEach(c => { c.el.style.opacity = 0; });
      phase = 'gone';
    },
    // Centre of each state's hex, used as the envelopes' starting point.
    centers(W, H) {
      if (!mapLayout) mapLayout = computeMap(W, H);
      return mapLayout.pos;
    }
  };
}
