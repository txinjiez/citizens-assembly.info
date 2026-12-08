// Small shared helpers.

// Deterministic random numbers, so layouts look the same on every visit.
export function rng(seed) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Envelope address line: city plus postal abbreviation ("Manchester, NH"); state-only rows keep the full name.
export function postal(d) {
  if (d.city && d.stateAbbr) return `${d.city}, ${d.stateAbbr}`;
  return place(d);
}

export function place(d) {
  const parts = [d.city, d.state === 'USA' ? null : d.state].filter(Boolean);
  if (parts.length) return parts.join(', ');
  return d.state === 'USA' ? 'United States' : 'Place not recorded';
}
