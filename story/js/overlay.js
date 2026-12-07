// Per-step drawing layer (axes, labels, extra marks). Each step gets a fresh
// layer; the previous one fades out.
export function createOverlay(svgEl, htmlEl) {
  const d3 = window.d3;
  const svg = d3.select(svgEl);
  let current = null;

  return {
    begin(W, H) {
      svg.attr('viewBox', `0 0 ${W} ${H}`).attr('width', W).attr('height', H);
      if (current) {
        const old = current;
        old.g.classed('leaving', true);
        old.html.classList.add('leaving');
        setTimeout(() => { old.g.remove(); old.html.remove(); }, 450);
      }
      const g = svg.append('g').attr('class', 'ov');
      const html = document.createElement('div');
      html.className = 'ov-html';
      htmlEl.appendChild(html);
      current = { g, html };
      return current;
    }
  };
}

export function tag(o, x, y, text, { stamp = null, cls = '', anchor = 'bottom' } = {}) {
  const el = document.createElement('div');
  el.className = `tag tag-${anchor} ${cls}`;
  if (stamp) el.style.setProperty('--stamp', stamp);
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.innerHTML = text;
  o.html.appendChild(el);
  // Keep labels inside the stage.
  const w = el.offsetWidth, W = o.html.clientWidth, m = 4;
  if (W) {
    let left = x;
    if (anchor === 'left') left = Math.min(x, W - w - m);
    else if (anchor === 'right') left = Math.max(x, w + m);
    else left = Math.max(w / 2 + m, Math.min(W - w / 2 - m, x));
    el.style.left = `${Math.max(m, left)}px`;
  }
  return el;
}
