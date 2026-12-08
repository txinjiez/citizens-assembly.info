// Chapter 8, continued: the newsstand (every reviewed story), the case files (what happened next)
// and the "Why this assessment?" panel in chapter 9. Everything comes from data/research.json,
// a local snapshot exported from the research tracker.
import { tray } from './units.js';
import { state, shortName, fill, replyEnding, TRAIL } from './state.js';
import { esc } from './util.js';

let R = null;            // research.json
let items = [];          // newsstand sources, newest first
let view = 'gallery', shown = 12;
const PAGE = 12;
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function niceDate(v) {
  if (!v) return null;
  const m = String(v).match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/);
  if (!m) return v;
  if (!m[2]) return m[1];
  const mon = MONTHS[+m[2] - 1];
  return m[3] ? `${mon} ${+m[3]}, ${m[1]}` : `${mon} ${m[1]}`;
}

// Action statuses, grouped for colour. Kept as words everywhere; colour is never the only cue.
const TONE = {
  'Formally adopted': 'go', 'Funding appropriated': 'go', 'Implementation started': 'go', 'Implementation completed': 'go',
  'Promised': 'wait', 'Acknowledged': 'wait', 'Mixed': 'mixed',
  'Rejected': 'stop', 'Stalled': 'stop', 'Reversed': 'stop', 'Unknown': 'unknown'
};
const chip = s => s ? `<span class="chip tone-${TONE[s] || 'unknown'}">${esc(s)}</span>` : '';

const asmOf = id => R.assemblies[id];
const dataOf = id => {
  const k = asmOf(id)?.key;
  return k ? state.data.find(d => d.key.trim() === k.trim()) : null;
};
const label = id => { const d = dataOf(id); return d ? shortName(d) : asmOf(id).name; };
const caseOf = id => R.cases.find(c => c.asm === id);

export async function init() {
  R = await window.d3.json('data/research.json').catch(() => null);
  if (!R) {
    document.querySelectorAll('.step[data-step="newsstand"], .step[data-step="cases"], #why').forEach(el => { el.hidden = true; });
    return;
  }
  items = Object.entries(R.sources).filter(([, s]) => s.newsstand).map(([id, s]) => ({ id, ...s }))
    .sort((a, b) => (b.pubDate || '').localeCompare(a.pubDate || ''));
  setupNewsstand();
  setupCases();
  setupWhy();
  setupDialog();
}

export function update() {
  if (!R) return;
  fill('researchAsOf', niceDate(R.asOf));
  fill('nsItems', items.length);
  fill('nsOutlets', new Set(items.map(s => s.publisher)).size);
  fill('nsAsm', new Set(items.map(s => s.asm)).size);
  fill('nsTracked', Object.keys(R.assemblies).length);
  fill('caseN', R.cases.length);
}

/* ---------------- Scene 1: the newsstand ---------------- */
function options(sel, list, all) {
  sel.innerHTML = `<option value="">${all}</option>` + list.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('');
}

function setupNewsstand() {
  const count = id => items.filter(s => s.asm === id).length;
  const ids = Object.keys(R.assemblies).sort((a, b) => R.assemblies[a].name.localeCompare(R.assemblies[b].name));
  options($('nsAsm'), ids.map(id => [id, `${R.assemblies[id].name.trim().slice(0, 60)} (${count(id) || 'none found'})`]), 'All assemblies');
  const years = [...new Set(items.map(s => (s.pubDate || '').slice(0, 4)).filter(Boolean))].sort().reverse();
  options($('nsYear'), [...years.map(y => [y, y]), ...(items.some(s => !s.pubDate) ? [['undated', 'Undated']] : [])], 'All years');
  const topics = [...new Set(items.map(s => asmOf(s.asm).topic || 'Not recorded'))].sort();
  options($('nsTopic'), topics.map(t => [t, t]), 'All topics');
  const types = [...new Set(items.map(s => s.type))].sort();
  options($('nsType'), types.map(t => [t, t]), 'All source types');

  ['nsSearch', 'nsAsm', 'nsYear', 'nsTopic', 'nsType'].forEach(id => $(id).addEventListener('input', () => { shown = PAGE; renderNews(); }));
  document.querySelectorAll('#newsstand [data-view]').forEach(b => b.addEventListener('click', () => {
    view = b.dataset.view;
    document.querySelectorAll('#newsstand [data-view]').forEach(x => x.setAttribute('aria-pressed', x === b));
    renderNews();
  }));
  $('nsReset').addEventListener('click', () => {
    ['nsSearch', 'nsAsm', 'nsYear', 'nsTopic', 'nsType'].forEach(id => { $(id).value = ''; });
    shown = PAGE; renderNews();
  });
  $('nsMore').addEventListener('click', () => {
    const first = shown;
    shown += PAGE; renderNews();
    $('nsResults').querySelectorAll('button[data-sid]')[first]?.focus();
  });
  $('nsResults').addEventListener('click', e => {
    const b = e.target.closest('button[data-sid]');
    if (b) openStory(b.dataset.sid, b);
  });
  $('nsResults').addEventListener('click', e => {
    const b = e.target.closest('button[data-why]');
    if (b) showWhy(b.dataset.why, true);
  });
  renderNews();
}

function filtered() {
  const q = $('nsSearch').value.trim().toLowerCase();
  const a = $('nsAsm').value, y = $('nsYear').value, t = $('nsTopic').value, ty = $('nsType').value;
  return items.filter(s =>
    (!a || s.asm === a) &&
    (!y || (y === 'undated' ? !s.pubDate : (s.pubDate || '').startsWith(y))) &&
    (!t || (asmOf(s.asm).topic || 'Not recorded') === t) &&
    (!ty || s.type === ty) &&
    (!q || [s.headline, s.publisher, s.summary, asmOf(s.asm).name].join(' ').toLowerCase().includes(q)));
}

function shot(s, big = false) {
  if (s.image) return `<img src="${esc(s.image)}" alt="${big ? esc(s.alt || '') : ''}" ${big ? '' : 'loading="lazy"'} width="960" height="667">`;
  return `<span class="ns-textcard"><span class="ns-tc-pub">${esc(s.publisher || '')}</span><span class="ns-tc-hl">${esc(s.headline)}</span><span class="ns-tc-why">No screenshot: ${esc(shortBarrier(s.barrier))}</span></span>`;
}
const shortBarrier = b => !b ? 'not captured' : /paywall|membership/i.test(b) ? 'paywall' : /captcha/i.test(b) ? 'bot check' : /modal|pop/i.test(b) ? 'pop-up blocked the page' : /homepage|redirect/i.test(b) ? 'page redirected' : 'page blocked';

function renderNews() {
  const list = filtered();
  const out = $('nsResults');
  const a = $('nsAsm').value;
  $('nsCount').textContent = list.length === items.length
    ? `Showing all ${items.length} items.`
    : `${list.length} of ${items.length} items match.`;
  if (!list.length) {
    const asm = a ? asmOf(a) : null;
    out.innerHTML = asm
      ? `<div class="ns-empty"><p><b>No coverage found in the reviewed sources for ${esc(asm.name.trim())}.</b></p>
           ${asm.coverage ? `<p>${esc(asm.coverage)}</p>` : ''}
           ${asm.queries ? `<p class="note">Searched: ${esc(asm.queries)}</p>` : ''}
           <p class="note">No coverage found does not mean no impact.</p>
           <button type="button" class="pill-btn" data-why="${a}">Why this assessment?</button></div>`
      : `<div class="ns-empty"><p><b>Nothing matches these filters.</b> Try clearing one.</p></div>`;
    $('nsMore').hidden = true;
    return;
  }
  const page = list.slice(0, shown);
  if (view === 'gallery') {
    out.innerHTML = `<ul class="ns-grid">${page.map(s => `
      <li><button type="button" class="ns-card" data-sid="${s.id}">
        <span class="ns-shot">${shot(s)}</span>
        <span class="ns-meta"><span class="ns-type">${esc(s.type)}</span> ${esc(s.publisher || '')}</span>
        <span class="ns-hl">${esc(s.headline)}</span>
        <span class="ns-foot">${esc(niceDate(s.pubDate) || 'Undated')}, ${esc(label(s.asm))}</span>
      </button></li>`).join('')}</ul>`;
  } else {
    const groups = new Map();
    page.forEach(s => {
      const k = s.pubDate ? s.pubDate.slice(0, 7) : 'Undated';
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(s);
    });
    out.innerHTML = `<ol class="ns-time">${[...groups].map(([k, g]) => `
      <li><h3 class="ns-month">${k === 'Undated' ? 'Undated' : esc(niceDate(k))}</h3>
        <ul>${g.map(s => `<li><button type="button" class="ns-row" data-sid="${s.id}">
          <span class="ns-row-date">${esc(s.pubDate ? niceDate(s.pubDate) : 'Undated')}</span>
          <span class="ns-row-pub">${esc(s.publisher || '')} <span class="ns-type">${esc(s.type)}</span></span>
          <span class="ns-row-hl">${esc(s.headline)}</span>
          <span class="ns-row-asm">${esc(label(s.asm))}</span></button></li>`).join('')}</ul></li>`).join('')}</ol>`;
  }
  $('nsMore').hidden = list.length <= shown;
  $('nsMore').textContent = `Show more (${list.length - shown} left)`;
}

/* The story dialog */
let dlg, dlgBody, dlgReturn, dlgAsm;
function setupDialog() {
  dlg = $('newsDialog'); dlgBody = $('newsDialogBody');
  $('newsDialogClose').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { if (dlgReturn && document.contains(dlgReturn)) dlgReturn.focus(); });
  dlgBody.addEventListener('click', e => {
    if (e.target.closest('#nsNext')) { dlgReturn = null; dlg.close(); whatNext(dlgAsm); }
  });
}

function openStory(id, trigger) {
  const s = R.sources[id];
  dlgReturn = trigger; dlgAsm = s.asm;
  dlgBody.innerHTML = `
    <p class="kicker">${esc(s.type)}</p>
    <h2 id="newsDialogTitle" class="ns-d-title">${esc(s.headline)}</h2>
    <p class="ns-d-by">${esc(s.publisher || '')}${s.author ? `, by ${esc(s.author)}` : ''}</p>
    <dl class="ns-d-facts">
      <div><dt>Published</dt><dd>${esc(niceDate(s.pubDate) || 'Undated')}</dd></div>
      <div><dt>Event date</dt><dd${s.eventDate ? '' : ' class="none"'}>${esc(niceDate(s.eventDate) || 'Not stated')}</dd></div>
      <div><dt>Assembly</dt><dd>${esc(asmOf(s.asm).name.trim())}</dd></div>
    </dl>
    <figure class="ns-d-shot">${shot(s, true)}${s.image ? `<figcaption>Screenshot of the page taken ${esc(niceDate(s.captured) || '')} in a 1440 &times; 1000 browser window.${s.barrier ? ' ' + esc(s.barrier) : ''}</figcaption>` : `<figcaption>${esc(s.barrier || 'No screenshot.')}</figcaption>`}</figure>
    <p>${esc(s.summary || '')}</p>
    <p class="note">Summary written for this essay, not a quote. Source ${esc(id)}.</p>
    <div class="pill-row">
      <a class="pill-btn" href="${esc(s.url)}" target="_blank" rel="noopener">Read the original &#8599;</a>
      <button type="button" class="pill-btn solid" id="nsNext">What happened next?</button>
    </div>`;
  dlg.showModal();
  dlgBody.scrollTop = 0;
}

function scrollToStep(step, focusEl) {
  const el = document.querySelector(`.step[data-step="${step}"]`);
  el?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
  if (focusEl) setTimeout(() => focusEl.focus({ preventScroll: true }), reduced() ? 0 : 500);
}

function whatNext(asm) {
  if (caseOf(asm)) { pickCase(asm); scrollToStep('cases', $('caseTitle')); }
  else showWhy(asm, true);
}

/* ---------------- Scene 2: case files ---------------- */
let currentCase = null;
function setupCases() {
  $('casePick').innerHTML = R.cases.map(c => `
    <button type="button" class="case-btn" data-asm="${c.asm}" aria-pressed="false">
      <span class="case-btn-name">${esc(label(c.asm))}</span>${chip(c.status)}<span class="case-btn-label">${esc(c.label)}</span>
    </button>`).join('');
  $('casePick').addEventListener('click', e => {
    const b = e.target.closest('.case-btn');
    if (b) pickCase(b.dataset.asm);
  });
  $('caseBody').addEventListener('click', e => {
    const b = e.target.closest('[data-why]');
    if (b) showWhy(b.dataset.why, true);
  });
  pickCase(R.cases[0].asm);
}

// Events are listed in date order; the latest evidence is the last one that has already happened.
const latest = c => c.events.filter(e => e.kind !== 'scheduled' && e.kind !== 'unknown' && e.date <= R.asOf).map(e => e.date).pop();

function sourceLine(id) {
  const s = R.sources[id];
  return `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.publisher || 'Source')}: ${esc(s.headline)} &#8599;</a>
    <span class="note">${esc(s.type)}, ${s.pubDate ? 'published ' + esc(niceDate(s.pubDate)) : 'undated'}</span>
    ${s.summary ? `<p>${esc(s.summary)}</p>` : ''}</li>`;
}

function pickCase(asm) {
  const c = caseOf(asm);
  if (!c) return;
  currentCase = asm;
  document.querySelectorAll('#casePick .case-btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.asm === asm));
  const h = R.sources[c.headline];
  const KIND = { assembly: 'The assembly', response: 'Response', action: 'Action', context: 'Context', scheduled: 'Scheduled', unknown: 'Still unknown' };
  $('caseBody').innerHTML = `
    <header class="case-head">
      <h3 id="caseTitle" tabindex="-1">${esc(asmOf(asm).name.trim())}</h3>${chip(c.status)}
    </header>
    <p>${esc(c.summary)}</p>
    <p class="note">Latest dated evidence: ${esc(niceDate(latest(c)) || 'none')}. Sources checked ${esc(niceDate(R.asOf))}.</p>
    <div class="hve">
      <div class="hve-col"><p class="hve-k">The headline said</p>
        <blockquote>&ldquo;${esc(h.headline)}&rdquo;</blockquote>
        <p class="note">${esc(h.publisher || '')}, ${esc(niceDate(h.pubDate) || 'undated')}</p></div>
      <div class="hve-col"><p class="hve-k">The evidence shows</p><p>${esc(c.evidence)}</p></div>
    </div>
    <ol class="tl">${c.events.map(e => {
      const cl = e.claim ? R.claims[e.claim] : null;
      return `<li class="tl-ev k-${e.kind}">
        <span class="tl-date">${esc(niceDate(e.date))}</span>
        <div class="tl-body">
          <p><span class="tl-kind">${KIND[e.kind] || ''}</span> ${esc(e.text)} ${chip(e.status)}</p>
          <details><summary>Evidence (${e.sources.length} source${e.sources.length > 1 ? 's' : ''})</summary>
            <ul class="tl-src">${e.sources.map(sourceLine).join('')}</ul>
            ${cl ? `<p class="note"><b>What this does not show:</b> ${esc(cl.limitation)}</p>` : ''}
            ${cl && cl.counts ? `<p class="note"><b>Counts:</b> ${esc(cl.counts)}</p>` : ''}
          </details>
        </div></li>`;
    }).join('')}</ol>
    ${asmOf(asm).discrepancy ? `<p class="note"><b>Unresolved:</b> ${esc(asmOf(asm).discrepancy)}</p>` : ''}
    <button type="button" class="pill-btn" data-why="${asm}">Why this assessment?</button>`;
}

/* ---------------- Scene 3: "Why this assessment?" (chapter 9) ---------------- */
const STAGE_RULE = {
  participation: ['a target size', 'a final participant count'],
  deliberation: ['a start date', 'days or hours of deliberation'],
  recommendations: ['a mandate', 'a recommendation count or a report link'],
  response: ['a government sponsor', 'a response link or an accepted count'],
  action: [null, 'an implemented count or implementation evidence']
};

function rubricReason(d) {
  const r = replyEnding(d);
  if (r === 'Reply on record') return d.responseLink ? 'the dataset links a government response' : `the dataset records ${d.accepted} recommendations accepted`;
  if (r === 'Paused') return 'the dataset marks the assembly as paused';
  if (r === 'Not yet due') return ['Planned', 'Recruiting', 'Ongoing'].includes(d.status) ? `its status is “${d.status}”` : 'its report or end date is still in the future';
  if (r === 'Not found in reviewed sources') return 'the dataset marks it as checked, but no response is recorded';
  return 'no one has checked for a response in the dataset yet';
}

function setupWhy() {
  const ids = Object.keys(R.assemblies).sort((a, b) => R.assemblies[a].name.localeCompare(R.assemblies[b].name));
  $('whyPick').innerHTML = ids.map(id => `<option value="${id}">${esc(R.assemblies[id].name.trim().slice(0, 64))}</option>`).join('');
  $('whyPick').addEventListener('input', () => renderWhy($('whyPick').value));
  $('whyPick').value = R.cases[0].asm;
  renderWhy(R.cases[0].asm);
}

export function showWhy(asm, go) {
  if (!R || !asmOf(asm)) return;
  $('whyPick').value = asm;
  renderWhy(asm);
  $('why').open = true;
  if (go) scrollToStep('impact', $('why').querySelector('summary'));
}

function renderWhy(asm) {
  const a = asmOf(asm), d = dataOf(asm);
  const claims = Object.entries(R.claims).filter(([, c]) => c.asm === asm);
  const blocked = Object.values(R.sources).filter(s => s.asm === asm && s.barrier).length;
  const research = claims.some(([, c]) => c.mapping === 'Reply on record') ? 'Reply on record'
    : claims.some(([, c]) => c.mapping === 'Not yet due') ? 'Not yet due' : null;
  const rubric = d ? replyEnding(d) : null;
  let html = '';
  if (d) {
    html += `<p><b>Pile: ${esc(rubric)}.</b> This assembly is in that pile because ${esc(rubricReason(d))}.</p>
      <table class="why-trail"><caption class="note">What the dataset records at each stage</caption>
        <thead><tr><th scope="col">Stage</th><th scope="col">Promised</th><th scope="col">Documented</th></tr></thead>
        <tbody>${TRAIL.map(t => {
          const [pr, dr] = STAGE_RULE[t.key];
          const p = t.promised(d), q = t.documented(d);
          const rule = pr ? `Promised if the dataset has ${pr}; documented if it has ${dr}.` : `Documented if the dataset has ${dr}.`;
          return `<tr><th scope="row">${esc(t.label)}<span class="note">${esc(rule)}</span></th>
            <td>${pr ? (p ? 'Yes' : 'No') : '<span class="note">Not tracked</span>'}</td>
            <td>${q ? 'Yes' : 'No'}</td></tr>`;
        }).join('')}</tbody></table>`;
  } else {
    html += `<p><b>Not in this essay’s dataset.</b> The research tracker lists this assembly, but the dataset behind the piles above does not, so there is no pile to explain.</p>`;
  }
  html += `<h4 class="why-h">What the research found</h4>`;
  html += claims.length
    ? `<ul class="why-claims">${claims.map(([id, c]) => `<li>${chip(c.status)} <b>${esc(c.action)}</b>
        <span class="note">${esc(c.authority || '')}${c.eventDate ? ', ' + esc(niceDate(c.eventDate)) : ''}.</span>
        <p class="note"><b>Limits:</b> ${esc(c.limitation)}</p>
        <p class="note">Sources: ${c.sources.map(sid => `<a href="${esc(R.sources[sid]?.url || '#')}" target="_blank" rel="noopener">${esc(R.sources[sid]?.publisher || sid)}</a>`).join(', ')}</p></li>`).join('')}</ul>`
    : `<p>No outcome claims recorded. ${esc(a.coverage || '')}</p>`;
  const unc = [];
  if (research && rubric && research !== rubric) unc.push(`The research would put this assembly in the “${research}” pile, but the dataset has not been updated, so the piles above still use the dataset.`);
  if (a.discrepancy) unc.push(`Sources disagree: ${a.discrepancy}`);
  if (blocked) unc.push(`${blocked} source${blocked > 1 ? 's were' : ' was'} blocked or paywalled.`);
  if (!claims.length) unc.push('No coverage found does not mean no impact.');
  if (a.next) unc.push(`Next lead: ${a.next}`);
  html += `<h4 class="why-h">What remains uncertain</h4><ul class="why-unc">${unc.map(u => `<li>${esc(u)}</li>`).join('')}</ul>
    <p class="note">There is no score. Each stage is shown separately. Checked ${esc(niceDate(a.lastChecked || R.asOf))}.</p>`;
  $('whyBody').innerHTML = html;
}

/* ---------------- Graphic for the two wide steps ---------------- */
export const wideSteps = { newsstand: true, cases: true };
const calm = ctx => {
  const spec = new Map();
  tray(ctx.units, ctx.W, ctx.H, spec);
  ctx.apply(spec);
};
export const steps = { newsstand: calm, cases: calm };
