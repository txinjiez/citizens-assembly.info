// The opened envelope: mandate and basic details.
import { esc, place } from './util.js';

const STATUS = {
  Ongoing: ['#0cb8ae', '#fff'],
  Completed: ['#0e8ac2', '#fff'],
  Recruiting: ['#fd6b54', '#fff'],
  Paused: ['#fab930', '#03547b'],
  Planned: ['#fef3dc', '#03547b']
};

let dialog, body, returnFocus;

export function initDialog() {
  dialog = document.getElementById('envDialog');
  body = document.getElementById('envDialogBody');
  document.getElementById('envDialogClose').addEventListener('click', () => dialog.close());
  // Close when the backdrop (outside the box) is tapped.
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { if (returnFocus) returnFocus.focus(); });
}

function fact(label, value) {
  return `<div><dt class="k">${label}</dt><dd${value ? '' : ' class="none"'}>${value ? esc(value) : 'Not recorded'}</dd></div>`;
}

function dates(d) {
  if (d.start && d.end && d.start !== d.end) return `${d.start} → ${d.end}`;
  return d.start || d.end || null;
}

export function openDialog(d, trigger) {
  returnFocus = trigger;
  const [bg, fg] = STATUS[d.status] || ['#b9c4c9', '#03547b'];
  const links = [];
  if (d.website) links.push(`<a href="${esc(d.website)}" target="_blank" rel="noopener">Website ↗</a>`);
  if (d.reportUrl) links.push(`<a href="${esc(d.reportUrl)}" target="_blank" rel="noopener">Final report ↗</a>`);

  const front = `
    <div class="chips">
      <span class="chip" style="background:${bg};color:${fg}">${esc(d.status || 'Status not recorded')}</span>
      ${d.scope ? `<span class="chip">${esc(d.scope)}</span>` : ''}
    </div>
    <h2 id="envDialogTitle">${esc(d.name || d.key)}</h2>
    <div class="loc">${esc(place(d))}${d.year ? ' · ' + d.year : ''}</div>
    ${d.question ? `<p class="q">${esc(d.question)}</p>` : ''}
    <div class="k">Mandate</div>
    <p class="mandate">${d.mandate ? esc(d.mandate) : '<em>No mandate recorded in the tracker.</em>'}</p>
    <dl>
      ${fact('Convened by', d.convening)}
      ${fact('Government sponsor', d.sponsor)}
      ${fact('Dates', dates(d))}
      ${fact('Authority', d.authority)}
    </dl>
    ${links.length ? `<div class="links">${links.join('')}</div>` : ''}
    ${d.reportUrlMalformed ? '<p class="q-note">The tracker\'s report link is incomplete, so it is not linked here.</p>' : ''}
    ${d.stampLogo === 'convener' ? '<p class="q-note">The stamp shows the convener\'s logo; we did not find one for the assembly itself.</p>' : ''}
    ${d.letter ? '<button type="button" class="flip-btn" data-flip>See the real letter ↻</button>' : ''}`;

  if (!d.letter) {
    body.innerHTML = front;
  } else {
    body.innerHTML = `
      <div class="flip">
        <div class="face face-front">${front}</div>
        <div class="face face-back" inert>
          <div class="k">The real invitation</div>
          <a class="letter-img" href="${esc(d.letter.pdf || d.letter.file)}" target="_blank" rel="noopener">
            <img src="${esc(d.letter.file)}" alt="Invitation letter for ${esc(d.name || d.key)}">
          </a>
          ${d.letter.source ? `<p class="q-note">${esc(d.letter.source)}${d.letter.pdf ? ' Tap the letter to open the full file.' : ''}</p>` : ''}
          <button type="button" class="flip-btn" data-flip>Back to the summary ↻</button>
        </div>
      </div>`;
    const flip = body.querySelector('.flip');
    const [frontEl, backEl] = flip.querySelectorAll('.face');
    const img = backEl.querySelector('img');
    img.onerror = () => { img.closest('.letter-img').outerHTML = '<div class="placeholder"><span class="ph-hex"></span><span>Letter image not found</span></div>'; };
    flip.querySelectorAll('[data-flip]').forEach(b => b.addEventListener('click', () => {
      const on = flip.classList.toggle('flipped');
      frontEl.inert = on; backEl.inert = !on;
      (on ? backEl : frontEl).querySelector('[data-flip]').focus({ preventScroll: true });
      dialog.scrollTop = 0;
    }));
  }
  dialog.showModal();
  dialog.scrollTop = 0;
}
