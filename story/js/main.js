// The Invitation: wires data, the sticky graphic and the scroll steps together.
import { loadData } from './load.js';
import { createHexes } from './ch0-opening.js';
import { createUnits } from './units.js';
import { createOverlay } from './overlay.js';
import { initDialog, openDialog } from './dialog.js';
import { state, onSelection, toggle, focus, shortName } from './state.js';
import * as what from './ch0-what.js';
import * as ch1 from './ch1-table.js';
import * as ch2 from './ch2-choose.js';
import * as ch3 from './ch3-mailbox.js';
import * as ch4 from './ch4-seat.js';
import * as ch5 from './ch5-calendar.js';
import * as ch6 from './ch6-decision.js';
import * as ch7 from './ch7-report.js';
import * as ch8 from './ch8-media.js';
import * as research from './research.js';
import * as ch9 from './ch9-impact.js';

const CHAPTERS = [what, ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8, research, ch9];
const WIDE = Object.assign({}, ...CHAPTERS.map(c => c.wideSteps || {}));
const STEPS = Object.assign({}, ...CHAPTERS.map(c => c.steps));
const HEX_STEPS = { open: 'field', honeycomb: 'map', end: 'end' };

const stage = document.getElementById('stage');
let hexes, units, overlay, currentStep = null, lastWasHex = true, endTimers = [];

function fillStats(data) {
  const years = data.map(d => d.year).filter(Boolean);
  const local = data.filter(d => d.stateAbbr);
  const stats = {
    n: data.length,
    yearMin: Math.min(...years),
    yearMax: Math.max(...years),
    nLocal: local.length,
    nStates: new Set(local.map(d => d.stateAbbr)).size,
    nNational: data.length - local.length
  };
  document.querySelectorAll('[data-stat]').forEach(el => { el.textContent = stats[el.dataset.stat]; });
}

function render(step, instant = false) {
  const { width: W, height: H } = stage.getBoundingClientRect();
  if (instant) stage.classList.add('no-anim');
  const o = overlay.begin(W, H);
  units.setTrail(null);

  endTimers.forEach(clearTimeout);
  endTimers = [];
  const envLayer = document.getElementById('envLayer');
  if (HEX_STEPS[step] === 'end') {
    // The ending: every letter flies to a spot in the US honeycomb, turns into that
    // hexagon, and the rest of the honeycomb grows out from the letters.
    const { slots, grow } = hexes.ending(W, H, units.units);
    const quick = instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    envLayer.inert = true;
    const asHex = new Map();
    slots.forEach((s, slug) => asHex.set(slug, { ...s, form: 'hexcell', morph: true }));
    if (quick) {
      units.apply(asHex, { picks: false });
      grow(0);
      envLayer.classList.add('hidden');
    } else {
      envLayer.classList.remove('hidden');
      const asLetter = new Map();
      slots.forEach((s, slug) => asLetter.set(slug, { x: s.x, y: s.y, w: s.w * 2.2, form: 'envelope', morph: true }));
      units.apply(asLetter, { stagger: true, picks: false });
      endTimers.push(setTimeout(() => units.apply(asHex, { picks: false }), 1500));
      endTimers.push(setTimeout(() => grow(150), 2100));
      endTimers.push(setTimeout(() => envLayer.classList.add('hidden'), 4600));
    }
    lastWasHex = true;
  } else if (HEX_STEPS[step]) {
    HEX_STEPS[step] === 'field' ? hexes.field(W, H) : hexes.map(W, H);
    const centers = hexes.centers(W, H);
    const spec = new Map();
    units.units.forEach(u => {
      const p = centers[u.d.stateAbbr || 'US'];
      spec.set(u.d.slug, { x: p.x, y: p.y, w: 12, form: 'envelope' });
    });
    units.apply(spec);
    document.getElementById('envLayer').classList.add('hidden');
    document.getElementById('envLayer').inert = true;
    lastWasHex = true;
  } else {
    // Coming from the map, envelopes are parked inside their state's hex,
    // so they fly out from there.
    const fromHexes = lastWasHex;
    hexes.gone();
    document.getElementById('envLayer').classList.remove('hidden');
    document.getElementById('envLayer').inert = false;
    STEPS[step]({
      W, H, o, units: units.units, fromHexes: fromHexes && !instant,
      apply: (spec, opts) => units.apply(spec, opts),
      setTrail: fn => units.setTrail(fn),
      rerender: id => { if (id === currentStep) render(id); }
    });
    lastWasHex = false;
  }
  stage.dataset.step = step;
  document.body.classList.toggle('wide-step', !!WIDE[step]);

  if (instant) {
    stage.offsetHeight;
    requestAnimationFrame(() => stage.classList.remove('no-anim'));
  }
}

function activate(step, opts = {}) {
  if (!HEX_STEPS[step] && !STEPS[step]) return;
  if (step === currentStep && !opts.instant && !opts.force) return;
  currentStep = step;
  render(step, opts.instant);
}

function onTap(d, el) {
  if (currentStep === 'choose') toggle(d.key);
  else openDialog(d, el);
}

function setupMedia() {
  document.querySelectorAll('.media-slot[data-video]').forEach(slot => {
    const src = slot.dataset.video;
    fetch(src, { method: 'HEAD' }).then(r => {
      if (r.ok) slot.innerHTML = `<video src="${src}" controls playsinline preload="metadata"></video>`;
    }).catch(() => { /* keep the placeholder */ });
  });
}

// Steps that zoom into one assembly get a menu to look at any other assembly with the data.
const FOCUS = Object.assign({}, ...CHAPTERS.map(c => c.focusSteps || {}));
function setupFocusPickers(data) {
  for (const [step, has] of Object.entries(FOCUS)) {
    const card = document.querySelector(`.step[data-step="${step}"] .step-card`);
    if (!card) continue;
    const label = document.createElement('label');
    label.className = 'focus-pick';
    label.innerHTML = '<span>See another assembly</span><select></select>';
    const sel = label.querySelector('select');
    const pool = data.filter(has).sort((a, b) => shortName(a).localeCompare(shortName(b)));
    const fillOptions = () => {
      const lead = focus(step, has, { ignoreChoice: true }).d;
      sel.innerHTML = `<option value="">${lead ? 'Default: ' + shortName(lead) : 'Default'}</option>` +
        pool.map(d => `<option value="${d.key.replace(/"/g, '&quot;')}">${shortName(d)}: ${(d.name || d.key).slice(0, 48)}</option>`).join('');
      sel.value = state.focus[step] || '';
    };
    fillOptions();
    onSelection(fillOptions);
    sel.addEventListener('change', () => {
      if (sel.value) state.focus[step] = sel.value; else delete state.focus[step];
      updateAll();
      if (currentStep === step) render(step);
    });
    card.appendChild(label);
  }
}

function updateAll() {
  CHAPTERS.forEach(c => c.update && c.update());
}

async function init() {
  let data;
  try {
    data = await loadData();
  } catch (err) {
    console.error(err);
    document.getElementById('loadError').hidden = false;
    return;
  }
  state.data = data;

  fillStats(data);
  initDialog();
  setupFocusPickers(data);
  setupMedia();
  hexes = createHexes(document.getElementById('hexLayer'), document.getElementById('mapKey'), data);
  units = createUnits(document.getElementById('envLayer'), data, onTap);
  overlay = createOverlay(document.getElementById('overlaySvg'), document.getElementById('overlayHtml'));

  const ctx = { rerender: id => { if (id === currentStep) render(id); } };
  for (const c of CHAPTERS) if (c.init) await c.init(ctx);
  updateAll();
  onSelection(() => {
    updateAll();
    if (currentStep && !HEX_STEPS[currentStep]) render(currentStep);
  });

  activate('open', { instant: true });

  const mobile = window.matchMedia('(max-width: 760px)').matches;
  scrollama()
    .setup({ step: '.step', offset: mobile ? 0.85 : 0.6 })
    .onStepEnter(({ element }) => activate(element.dataset.step));

  // Re-layout only when the stage really changes size (some browsers fire resize on load).
  let t, lastSize = `${stage.clientWidth}x${stage.clientHeight}`;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      const size = `${stage.clientWidth}x${stage.clientHeight}`;
      if (size === lastSize || !currentStep) return;
      lastSize = size;
      activate(currentStep, { instant: true });
    }, 150);
  });

  // Dev helpers for screenshots: ?step=<id> jumps to a step, &open=<slug> opens an envelope.
  const params = new URLSearchParams(location.search);
  const jump = params.get('step');
  if (jump) {
    document.querySelector(`.step[data-step="${jump}"]`)?.scrollIntoView({ block: 'center' });
    activate(jump, { instant: true });
  }
  const open = params.get('open');
  if (open) {
    const d = data.find(x => x.slug === open);
    if (d) openDialog(d, document.querySelector(`.env[data-slug="${open}"]`));
  }
}

init();
