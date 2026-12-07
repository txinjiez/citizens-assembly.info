(function () {
  const DATA = JSON.parse(document.getElementById('data-block').textContent);

  const STATUS_COLORS = {
    'Ongoing': '#0cb8ae',
    'Completed': '#0e8ac2',
    'Recruiting': '#fd6b54',
    'Paused': '#fab930',
    'Unconfirmed': '#b9c4c9'
  };
  const STATUS_TEXT = {
    'Ongoing': '#ffffff',
    'Completed': '#ffffff',
    'Recruiting': '#ffffff',
    'Paused': '#03547b',
    'Unconfirmed': '#03547b'
  };
  const STATUS_ORDER = ['Ongoing', 'Recruiting', 'Completed', 'Paused', 'Unconfirmed'];

  function colorFor(status) {
    return STATUS_COLORS[status] || STATUS_COLORS['Unconfirmed'];
  }
  function textColorFor(status) {
    return STATUS_TEXT[status] || STATUS_TEXT['Unconfirmed'];
  }

  // ---------- Hero stat strip ----------
  const statusCounts = {};
  DATA.forEach(d => { statusCounts[d.status] = (statusCounts[d.status] || 0) + 1; });
  const stateCount = new Set(DATA.map(d => d.state)).size;

  const statStripEl = document.getElementById('statStrip');
  const statBlocks = [
    { num: DATA.length, label: 'Assemblies', cls: 'c1' },
    { num: stateCount, label: 'States', cls: 'c2' },
    { num: statusCounts['Ongoing'] || 0, label: 'Ongoing now', cls: 'c3' },
    { num: statusCounts['Completed'] || 0, label: 'Completed', cls: 'c4' }
  ];
  statStripEl.innerHTML = statBlocks.map(s =>
    `<div class="stat-hex ${s.cls}"><span class="num">${s.num}</span><span class="label">${s.label}</span></div>`
  ).join('');

  // ---------- Legend ----------
  const legendEl = document.getElementById('legend');
  legendEl.innerHTML = '<div class="legend-title">Status</div>' +
    STATUS_ORDER.map(s => `
      <div class="legend-row">
        <span class="legend-hex" style="background:${colorFor(s)}"></span>
        <span>${s}</span>
      </div>
    `).join('');

  // ---------- Map ----------
  const map = L.map('map', {
    scrollWheelZoom: false,
    zoomControl: true,
    minZoom: 3,
    maxZoom: 12
  }).setView([39.5, -98.5], 4);

  // CARTO basemaps now require an API key (tiles render as "API KEY REQUIRED"),
  // so use Esri's keyless Light Gray Canvas base layer instead.
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors',
    maxZoom: 16
  }).addTo(map);

  map.on('focus', () => map.scrollWheelZoom.enable());
  map.on('blur', () => map.scrollWheelZoom.disable());

  const markers = {};

  function makeIcon(status, selected) {
    return L.divIcon({
      className: '',
      html: `<div class="assembly-pin${selected ? ' selected-pin' : ''}" style="background:${colorFor(status)}"></div>`,
      iconSize: selected ? [30, 30] : [22, 22],
      iconAnchor: selected ? [15, 15] : [11, 11],
      popupAnchor: [0, -14]
    });
  }

  DATA.forEach(item => {
    const marker = L.marker([item.lat, item.lng], { icon: makeIcon(item.status, false) });
    marker.bindPopup(`
      <div class="popup-name">${escapeHtml(item.name)}</div>
      <div class="popup-loc">${locationLabel(item)}</div>
      <div class="popup-btn" data-openid="${item.id}">Open file &rarr;</div>
    `);
    marker.on('popupopen', () => {
      const btn = document.querySelector(`.popup-btn[data-openid="${item.id}"]`);
      if (btn) btn.addEventListener('click', () => selectAssembly(item.id, false));
    });
    marker.on('click', () => selectAssembly(item.id, false));
    marker.addTo(map);
    markers[item.id] = marker;
  });

  // ---------- Helpers ----------
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function locationLabel(item) {
    if (item.city) return `${item.city}, ${item.state}`;
    return `${item.state} (statewide)`;
  }

  function fmtVal(v) {
    if (v === null || v === undefined || v === '') return null;
    return v;
  }

  function fact(label, value) {
    const v = fmtVal(value);
    return `<div class="fact"><div class="k">${label}</div><div class="v${v ? '' : ' empty'}">${v ? escapeHtml(v) : 'Not recorded'}</div></div>`;
  }

  function dateRange(item) {
    if (item.startDate && item.endDate) return `${item.startDate} \u2192 ${item.endDate}`;
    if (item.startDate) return `Began ${item.startDate}`;
    if (item.yearStarted) return String(item.yearStarted);
    return null;
  }

  // ---------- Card rendering ----------
  const cardEl = document.getElementById('card');
  const panelEmptyEl = document.getElementById('panelEmpty');
  let selectedId = null;

  function selectAssembly(id, fromRoster) {
    selectedId = id;
    const item = DATA.find(d => d.id === id);
    if (!item) return;

    Object.keys(markers).forEach(k => {
      const isSel = Number(k) === id;
      const d = DATA.find(x => x.id === Number(k));
      markers[k].setIcon(makeIcon(d.status, isSel));
    });

    document.querySelectorAll('.roster-item').forEach(el => {
      el.classList.toggle('selected', Number(el.dataset.id) === id);
    });

    if (fromRoster) {
      openModal(item);
      return;
    }

    renderCard(item);
    map.panTo([item.lat, item.lng]);
    document.getElementById('panel').scrollTop = 0;
    if (window.innerWidth <= 940) {
      document.getElementById('panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function cardHTML(item) {
    const links = [];
    if (item.website) links.push(`<a href="${item.website}" target="_blank" rel="noopener">Assembly website &nearr;</a>`);
    if (item.finalReportUrl) links.push(`<a href="${item.finalReportUrl}" target="_blank" rel="noopener">Final report &nearr;</a>`);

    return `
      <div class="card-eyebrow">
        <span class="status-chip" style="background:${colorFor(item.status)}; color:${textColorFor(item.status)}"><span class="hexdot"></span>${escapeHtml(item.status)}</span>
        <span class="scope-pill">${escapeHtml(item.scope || 'Scope unrecorded')}</span>
      </div>
      <h2>${escapeHtml(item.name)}</h2>
      <div class="loc">${escapeHtml(locationLabel(item))}${item.yearStarted ? ' &middot; ' + item.yearStarted : ''}</div>

      ${item.description ? `<p class="description-block">${escapeHtml(item.description)}</p>` : ''}
      ${item.mandate ? `<div class="mandate-block">${escapeHtml(item.mandate)}</div>`
        : (!item.description && item.mainTopic ? `<div class="mandate-block">Topic: ${escapeHtml(item.mainTopic)}</div>` : '')}

      <div class="facts">
        ${fact('Main topic', item.mainTopic)}
        ${fact('Authority level', item.authorityLevel)}
        ${fact('Timeline', dateRange(item))}
        ${fact('Format', item.meetingFormat)}
        ${fact('Meeting days', item.meetingDays)}
        ${fact('Recurring?', item.recurring)}
        ${fact('Selection method', item.selectionMethod)}
        ${fact('Compensation', item.compensation)}
        ${fact('Target participants', item.targetParticipants)}
        ${fact('Final participants', item.finalParticipants)}
        ${fact('Budget', item.budget)}
        ${fact('Funding type', item.fundingType)}
      </div>

      <div class="divider-row"><span class="hexdiv"></span><span class="lbl">Who convened it</span></div>
      <div class="org-block">
        ${item.conveningOrg ? `<p><span class="role">Convening organization</span>${escapeHtml(item.conveningOrg)}</p>` : ''}
        ${item.govSponsor ? `<p><span class="role">Government sponsor</span>${escapeHtml(item.govSponsor)}</p>` : ''}
        ${item.facilitationOrg ? `<p><span class="role">Facilitation</span>${escapeHtml(item.facilitationOrg)}</p>` : ''}
        ${item.fundingSource ? `<p><span class="role">Funding source</span>${escapeHtml(item.fundingSource)}</p>` : ''}
        ${(!item.conveningOrg && !item.govSponsor && !item.facilitationOrg && !item.fundingSource) ? '<p style="font-style:italic;color:var(--ink-soft);">No convening details on record.</p>' : ''}
      </div>

      ${links.length ? `<div class="card-links">${links.join('')}</div>` : ''}
    `;
  }

  function renderCard(item) {
    panelEmptyEl.style.display = 'none';
    cardEl.classList.add('active');
    cardEl.innerHTML = cardHTML(item);
  }

  // ---------- Modal (directory clicks) ----------
  const modalOverlayEl = document.getElementById('modalOverlay');
  const modalCardEl = document.getElementById('modalCard');

  function openModal(item) {
    modalCardEl.innerHTML = cardHTML(item);
    modalOverlayEl.classList.add('open');
    document.body.style.overflow = 'hidden';
    modalCardEl.scrollTop = 0;
  }

  function closeModal() {
    modalOverlayEl.classList.remove('open');
    document.body.style.overflow = '';
  }

  modalOverlayEl.addEventListener('click', e => {
    if (e.target === modalOverlayEl) closeModal();
  });
  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modalOverlayEl.classList.contains('open')) closeModal();
  });

  // ---------- Filters ----------
  const filtersEl = document.getElementById('filters');
  let activeFilter = 'All';

  const FILTER_GROUPS = {
    'All': null,
    'Ongoing / Recruiting': ['Ongoing', 'Recruiting'],
    'Completed': ['Completed'],
    'Paused': ['Paused'],
    'Unconfirmed': ['Unconfirmed']
  };

  function groupCount(statuses) {
    return statuses.reduce((sum, s) => sum + (statusCounts[s] || 0), 0);
  }

  const filterOptions = Object.keys(FILTER_GROUPS).filter(f =>
    f === 'All' || groupCount(FILTER_GROUPS[f]) > 0
  );
  filtersEl.innerHTML = filterOptions.map(f =>
    `<button class="filter-btn${f === 'All' ? ' active' : ''}" data-filter="${f}">${f}${f !== 'All' ? ` (${groupCount(FILTER_GROUPS[f])})` : ''}</button>`
  ).join('');

  function matchesFilter(status) {
    return activeFilter === 'All' || FILTER_GROUPS[activeFilter].includes(status);
  }

  filtersEl.addEventListener('click', e => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    activeFilter = btn.dataset.filter;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b === btn));
    renderRoster();
    Object.keys(markers).forEach(k => {
      const d = DATA.find(x => x.id === Number(k));
      const visible = matchesFilter(d.status);
      const el = markers[k].getElement();
      if (el) el.style.display = visible ? '' : 'none';
    });
  });

  // ---------- Roster ----------
  const rosterGridEl = document.getElementById('rosterGrid');

  function renderRoster() {
    const list = DATA.filter(d => matchesFilter(d.status))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
    rosterGridEl.innerHTML = list.map((item, i) => `
      <div class="roster-item${item.id === selectedId ? ' selected' : ''}" data-id="${item.id}">
        <div class="ri-top">
          <span class="ri-num">No. ${String(i + 1).padStart(2, '0')}</span>
          <span class="status-tag" style="background:${colorFor(item.status)}; color:${textColorFor(item.status)}"><span class="hexdot"></span>${escapeHtml(item.status)}</span>
        </div>
        <h4>${escapeHtml(item.name)}</h4>
        <div class="ri-loc">${escapeHtml(locationLabel(item))}${item.yearStarted ? ' &middot; ' + item.yearStarted : ''}</div>
        <div class="ri-topic">${escapeHtml(item.mainTopic || item.scope || 'Details on file')}</div>
      </div>
    `).join('');

    rosterGridEl.querySelectorAll('.roster-item').forEach(el => {
      el.addEventListener('click', () => {
        const id = Number(el.dataset.id);
        selectAssembly(id, true);
        map.setView([DATA.find(d => d.id === id).lat, DATA.find(d => d.id === id).lng], 6, { animate: true });
      });
    });
  }

  renderRoster();
})();
