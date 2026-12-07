// Loads and cleans the tracker export. Re-export the sheet to
// data/us_citizens_assemblies.csv and reload: nothing else needs to change.
// Cleaning only normalises formats (numbers, missing markers, state codes).
// It never corrects facts; known problems are listed in DATA_ISSUES.md.

const MISSING = new Set(['', 'unknown', 'tbd', 'n/a', 'unclear', 'not applicable']);

export function isMissing(v) {
  return v === null || v === undefined || MISSING.has(String(v).trim().toLowerCase());
}

function txt(v) {
  if (isMissing(v)) return null;
  // Strip trailing separators left over from the sheet ("Civic Genius, ").
  return String(v).trim().replace(/[,\s]+$/, '');
}

// "222,060" -> 222060, "200+" -> 200 (approx), "$1,200" -> 1200
function count(v) {
  const t = txt(v);
  if (!t) return { n: null, approx: false };
  const m = t.replace(/[$,]/g, '').match(/^(\d+(?:\.\d+)?)(\+)?$/);
  if (!m) return { n: null, approx: false, raw: t };
  return { n: Number(m[1]), approx: !!m[2] };
}

// Compensation can be a total ("$1,000", "1350") or a rate ("$15/hr").
// Hourly rates become a total only when total hours are known.
function pay(v, hours) {
  const t = txt(v);
  if (!t) return { kind: null, raw: null };
  const hourly = t.match(/^\$?([\d,.]+)\s*\/\s*(hr|hour)$/i);
  if (hourly) {
    const rate = Number(hourly[1].replace(/,/g, ''));
    return hours
      ? { kind: 'total', amount: rate * hours, rate, derived: true, raw: t }
      : { kind: 'hourly', rate, raw: t };
  }
  const c = count(t);
  return c.n !== null ? { kind: 'total', amount: c.n, raw: t } : { kind: 'other', raw: t };
}

function isoDate(v) {
  const t = txt(v);
  return t && /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : null;
}

const STATES = {
  Alabama: 'AL', Alaska: 'AK', Arizona: 'AZ', Arkansas: 'AR', California: 'CA', Colorado: 'CO',
  Connecticut: 'CT', Delaware: 'DE', 'District of Columbia': 'DC', Florida: 'FL', Georgia: 'GA',
  Hawaii: 'HI', Idaho: 'ID', Illinois: 'IL', Indiana: 'IN', Iowa: 'IA', Kansas: 'KS', Kentucky: 'KY',
  Louisiana: 'LA', Maine: 'ME', Maryland: 'MD', Massachusetts: 'MA', Michigan: 'MI', Minnesota: 'MN',
  Mississippi: 'MS', Missouri: 'MO', Montana: 'MT', Nebraska: 'NE', Nevada: 'NV', 'New Hampshire': 'NH',
  'New Jersey': 'NJ', 'New Mexico': 'NM', 'New York': 'NY', 'North Carolina': 'NC', 'North Dakota': 'ND',
  Ohio: 'OH', Oklahoma: 'OK', Oregon: 'OR', Pennsylvania: 'PA', 'Rhode Island': 'RI',
  'South Carolina': 'SC', 'South Dakota': 'SD', Tennessee: 'TN', Texas: 'TX', Utah: 'UT', Vermont: 'VT',
  Virginia: 'VA', Washington: 'WA', 'West Virginia': 'WV', Wisconsin: 'WI', Wyoming: 'WY',
  // Spelling in the sheet; listed in DATA_ISSUES.md.
  Washingston: 'WA'
};

export function slugify(s) {
  return s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function clean(r, i) {
  const name = txt(r['Assembly Name']);
  const city = txt(r['City']);
  const state = txt(r['State']);
  const year = count(r['Year Started']).n;
  // Rows with no name are kept (missing data stays visible) under a descriptive key.
  const key = name || `Unnamed assembly (${[city, state].filter(Boolean).join(', ')}, ${year})`;
  const hours = count(r['Total Hours']).n;
  const sent = count(r['Invites Sent']);
  const responded = count(r['Invite Responded']);
  const reportRaw = txt(r['Final Report URL']);

  return {
    index: i,
    key,
    slug: slugify(key),
    name,
    city: city && /^n\/?a$/i.test(city) ? null : city,
    state,
    stateAbbr: state ? STATES[state] || null : null,
    scope: txt(r['Geographic Scope']),
    year,
    start: txt(r['Assembly Start Date']),
    startISO: isoDate(r['Assembly Start Date']),
    end: txt(r['Assembly End Date']),
    endISO: isoDate(r['Assembly End Date']),
    status: txt(r['Status']),
    recurring: txt(r['Recurring or One-time']),
    website: txt(r['Website']),
    reportUrl: reportRaw && /^https?:\/\//.test(reportRaw) ? reportRaw : null,
    reportUrlMalformed: !!reportRaw && !/^https?:\/\//.test(reportRaw),
    topic: txt(r['Main Topic']),
    description: txt(r['Description']),
    mandate: txt(r['Specific Question / Mandate']),
    authority: txt(r['Authority Level']),
    convening: txt(r['Convening Organization']),
    sponsor: txt(r['Government Sponsor']),
    facilitation: txt(r['Facilitation Organization']),
    fundingSource: txt(r['Funding Source']),
    fundingType: txt(r['Funding Source Type']),
    budget: count(r['Reported Budget ($)']).n,
    invitesSent: sent.n,
    responded: responded.n,
    respondedApprox: responded.approx,
    target: count(r['Target Participant Count']).n,
    finalCount: count(r['Final Participant Count']).n,
    recruitment: txt(r['Recruitment Method']),
    selection: txt(r['Selection Method']),
    pay: pay(r['Participant Compensation'], hours),
    days: count(r['Total Meeting Days']).n,
    hours,
    format: txt(r['Meeting Format']),
    threshold: txt(r['Approval Threshold']),
    experts: txt(r['Experts']),
    recommendations: count(r['Number of Recommendations']).n,
    voteResults: txt(r['Final Vote Results']),
    minorityReport: txt(r['Minority Report']),
    reportDate: txt(r['Final Report Publication Date']),
    responseLink: txt(r['Government Response Link']),
    responseDate: txt(r['Government Response Date']),
    accepted: count(r['Recommendations Accepted']).n,
    partial: count(r['Recommendations Partially Accepted']).n,
    rejected: count(r['Recommendations Rejected']).n,
    outside: count(r['Recommendations Outside of Purview']).n,
    implemented: count(r['Recommendations Implemented']).n,
    implementationStatus: txt(r['Implementation Status']),
    implEvidence: txt(r['Implementation Evidence URL']),
    verified: txt(r['Verification Date']),
    mediaLinks: (txt(r['Media Coverage Links']) || '').split(/\s+/).filter(u => /^https?:\/\//.test(u)),
    raw: r
  };
}

export async function loadData() {
  const d3 = window.d3;
  const [rows, questions, letters, stamps] = await Promise.all([
    d3.csv('data/us_citizens_assemblies.csv'),
    d3.json('data/questions.json'),
    d3.json('data/letters.json').catch(() => ({})),
    d3.json('data/stamps.json').catch(() => ({}))
  ]);
  const data = rows
    .filter(r => Object.values(r).some(v => v && v.trim()))
    .map(clean);
  data.forEach(d => {
    const q = questions[d.key];
    d.question = q && q.trim() ? q.trim() : null;
    // A real invitation letter, if one has been added (keys starting with "_" are notes).
    const l = letters[d.key];
    d.stamp = stamps[d.key] && stamps[d.key].file ? stamps[d.key].file : null;
    d.stampLogo = d.stamp ? stamps[d.key].logo || null : null;
    d.letter = l && l.file ? { file: l.file, pdf: l.pdf || null, source: l.source || '' } : null;
  });
  return data;
}
