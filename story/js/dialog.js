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
  document.getElementById('envDialogClose').addEventListener('click', () => closeAnimated());
  // Close when the backdrop (outside the box) is tapped.
  dialog.addEventListener('click', e => { if (e.target === dialog) closeAnimated(); });
  dialog.addEventListener('cancel', e => { e.preventDefault(); closeAnimated(); });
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
    <div class="loc">${esc(place(d))}${d.year ? ', ' + d.year : ''}</div>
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
`;

  if (!d.letter) {
    body.innerHTML = front;
  } else {
    // Two tabs: the directory entry, then the real invitation in its own frame.
    body.innerHTML = `
      <div class="dlg-tabs" role="tablist" aria-label="View">
        <button type="button" role="tab" id="tabInfo" aria-controls="panelInfo" aria-selected="true">Directory info</button>
        <button type="button" role="tab" id="tabLetter" aria-controls="panelLetter" aria-selected="false" tabindex="-1">The official invitation</button>
      </div>
      <div class="dlg-panel" role="tabpanel" id="panelInfo" aria-labelledby="tabInfo">${front}</div>
      <div class="dlg-panel" role="tabpanel" id="panelLetter" aria-labelledby="tabLetter" hidden>
        <div class="letter-frame">
          <a class="letter-img" href="${esc(d.letter.pdf || d.letter.file)}" target="_blank" rel="noopener">
            <img src="${esc(d.letter.file)}" alt="Invitation letter for ${esc(d.name || d.key)}">
          </a>
        </div>
        ${d.letter.source ? `<p class="q-note">${esc(d.letter.source)}${d.letter.pdf ? ' Tap the letter to open the full file.' : ''}</p>` : ''}
      </div>`;
    const tabs = [...body.querySelectorAll('[role="tab"]')];
    const panels = tabs.map(t => body.querySelector('#' + t.getAttribute('aria-controls')));
    const img = panels[1].querySelector('img');
    img.onerror = () => { img.closest('.letter-img').outerHTML = '<div class="placeholder"><span class="ph-hex"></span><span>Letter image not found</span></div>'; };
    const select = (i, focus = true) => {
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; panels[j].hidden = i !== j; });
      if (focus) tabs[i].focus({ preventScroll: true });
      if (i === 1 && !reduce()) panels[1].querySelector('.letter-frame')?.animate(
        [{ transform: 'translateY(60px) rotate(-2deg)', opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' });
      dialog.scrollTop = 0;
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); select((i + 1) % 2); }
      });
    });
  }
  dialog.showModal();
  dialog.scrollTop = 0;
  animateOpen(trigger);
}

const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Transform that maps the dialog box onto the envelope it came from.
function fromEnvelope(trigger) {
  if (!trigger || !trigger.isConnected) return null;
  const a = trigger.getBoundingClientRect(), b = dialog.getBoundingClientRect();
  if (!a.width || !b.width) return null;
  const dx = a.left + a.width / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2);
  return `translate(${dx}px, ${dy}px) scale(${a.width / b.width}, ${a.height / b.height})`;
}

// The envelope grows into the dialog, its flap opens, and the contents slide up out of it.
function animateOpen(trigger) {
  if (reduce()) return;
  const from = fromEnvelope(trigger);
  const flap = document.createElement('span');
  flap.className = 'dlg-flap';
  dialog.appendChild(flap);
  if (from) dialog.animate([
    { transform: from, backgroundColor: '#f8efdf', borderRadius: '8px' },
    { transform: 'none', backgroundColor: '#f8efdf', offset: 0.55 },
    { transform: 'none' }
  ], { duration: 820, easing: 'cubic-bezier(.2,.8,.2,1)' });
  flap.animate([
    { transform: 'perspective(700px) rotateX(0deg)', opacity: 1 },
    { transform: 'perspective(700px) rotateX(0deg)', opacity: 1, offset: 0.4 },
    { transform: 'perspective(700px) rotateX(-180deg)', opacity: 1, offset: 0.8 },
    { transform: 'perspective(700px) rotateX(-180deg)', opacity: 0 }
  ], { duration: 900, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => flap.remove();
  body.animate([
    { transform: 'translateY(70px)', opacity: 0 },
    { transform: 'translateY(70px)', opacity: 0, offset: 0.55 },
    { transform: 'none', opacity: 1 }
  ], { duration: 1000, easing: 'cubic-bezier(.2,.8,.2,1)' });
  document.getElementById('envDialogClose').animate([{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], { duration: 1000 });
}

// Closing folds the dialog back into its envelope.
let closing = false;
function closeAnimated() {
  if (!dialog.open || closing) return;
  const to = fromEnvelope(returnFocus);
  if (reduce() || !to) { dialog.close(); return; }
  closing = true;
  body.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
  const a = dialog.animate([
    { transform: 'none' },
    { transform: to, backgroundColor: '#f8efdf', borderRadius: '8px', opacity: 1, offset: 0.85 },
    { transform: to, opacity: 0 }
  ], { duration: 420, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
  a.onfinish = () => {
    dialog.close();
    a.cancel();
    body.getAnimations().forEach(x => x.cancel());
    closing = false;
  };
}
