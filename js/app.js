/* The Lost Ale Trail — state, storage, and the flow of the night. */
'use strict';

const LS_KEY = 'lostAleTrail.v1';
const FAST = /[?&]fast\b/.test(location.search);       // test hook: shortens animations + mini-games
const T = ms => FAST ? Math.min(ms, 40) : ms;
const app = document.getElementById('app');
const sheetRoot = document.getElementById('sheet-root');

/* ---------- utilities ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const barById = id => BARS.find(b => b.id === id);
const fill = (s, map) => s.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? '');
const sleep = ms => new Promise(r => setTimeout(r, T(ms)));
const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { /* not supported */ } };
function fmtDate(iso, style = 'long') {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (style === 'stamp') return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase().replace(',', '');
  return dt.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}
function todayISO() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function listJoin(a) { return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + (a.length > 2 ? ',' : '') + ' and ' + a[a.length - 1]; }
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2700); }

/* ---------- storage ---------- */
const Store = {
  load() {
    try {
      const d = JSON.parse(localStorage.getItem(LS_KEY));
      if (d && typeof d === 'object') return { current: d.current || null, trails: Array.isArray(d.trails) ? d.trails : [] };
    } catch (e) { /* corrupt or blocked */ }
    return { current: null, trails: [] };
  },
  save(d) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(d)); return true; }
    catch (e) { toast('Couldn\u2019t save to this device. Private browsing, maybe?'); return false; }
  },
};
let db = Store.load();
let game = db.current;
let viewing = null; // a finished trail open in the passport book
function save() { db.current = game; Store.save(db); }

/* ---------- game model ---------- */
function newGame(names, date, lengthId, local = null) {
  const L = BALANCE.trailLengths.find(l => l.id === lengthId) || BALANCE.trailLengths[1];
  return {
    v: 1, id: 'T' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), created: Date.now(),
    date, stops: L.stops, lengthId: L.id,
    players: names.map(n => ({ name: n, score: 0, tags: {}, memory: '' })),
    navStart: local !== null && local >= 0 ? local : Math.floor(Math.random() * names.length),
    local: local !== null && local >= 0 ? local : null,
    visits: [], encSeen: [], ballotSeen: [], encounters: [],
    phase: 'welcome', cur: null, finished: false,
  };
}
const navIdx = (g = game) => {
  const n = g.players.length, away = g.away || [];
  let i = (g.navStart + g.visits.length) % n;
  for (let k = 0; k < n && away.includes(i); k++) i = (i + 1) % n;
  return i;
};
const isAway = i => !!(game && game.away && game.away.includes(i));
const pname = i => game.players[i].name;
function award(pi, pts, tags = []) {
  const p = game.players[pi];
  p.score += pts;
  for (const t of tags) p.tags[t] = (p.tags[t] || 0) + 1;
  if (game.cur) { game.cur.pts = game.cur.pts || {}; game.cur.pts[pi] = (game.cur.pts[pi] || 0) + pts; }
}
function awardAll(pts, tags = []) { game.players.forEach((_, i) => award(i, pts, tags)); }
function turnOrder() { const n = game.players.length, s = navIdx(); return Array.from({ length: n }, (_, k) => (s + k) % n).filter(i => !isAway(i)); }
const night = () => Math.min(1, game ? game.visits.length / Math.max(1, game.stops - 1) : 0);

/* ---------- router ---------- */
function go(phase) { if (game) { game.phase = phase; save(); } render(); }
function render() {
  closeSheet();
  window.scrollTo(0, 0);
  if (game || viewing) guardHistory();
  keepAwake(!!game && !game._draft);
  if (viewing) return Keepsake.book(viewing, { onBack: () => { viewing = null; render(); }, onChange: persistViewing });
  if (!game) return screenCover();
  const screens = { setup: screenSetup, welcome: screenWelcome, map: screenMap, walk: screenMap, encounter: screenEncounter,
    arrive: screenArrive, event: screenEvent, ballot: screenBallot, stamp: screenStamp, lastcall: screenLastCall, finale: screenFinale, tally: screenTally };
  (screens[game.phase] || screenMap)();
}
function persistViewing(trail) {
  const i = db.trails.findIndex(t => t.id === trail.id);
  if (i >= 0) db.trails[i] = trail; else db.trails.unshift(trail);
  return Store.save(db);
}
const IN_VISIT = ['encounter', 'arrive', 'event', 'ballot'];
function screen(html, cls = '') {
  const inVisit = game && game.players && IN_VISIT.includes(game.phase) && !(game.phase === 'event' && game.cur && game.cur.ev && game.cur.ev.stage === 'play');
  app.innerHTML = `<section class="screen ${cls} ${inVisit ? 'has-float' : ''}">${html}</section>${inVisit ? '<button class="iconbtn float-menu" data-float="menu" aria-label="Menu">\u2026</button>' : ''}`;
  return app.firstElementChild;
}
document.addEventListener('click', e => { if (e.target.closest('[data-float="menu"]') && game && game.players) { e.stopPropagation(); openMenu(); } }, true);

/* ---------- sheets ---------- */
function openSheet(html, onMount) {
  sheetRoot.innerHTML = `<div class="sheet-backdrop"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  $('.sheet-backdrop', sheetRoot).addEventListener('click', closeSheet);
  onMount && onMount($('.sheet', sheetRoot));
}
function closeSheet() { sheetRoot.innerHTML = ''; }

/* ================= COVER ================= */
function posterSVG() {
  const R = rng(1962);
  let rays = '';
  for (let i = 0; i < 18; i++) {
    const a = Math.PI + (i + .5) / 18 * Math.PI, a2 = a + Math.PI / 36;
    rays += `<path d="M180 190L${180 + Math.cos(a) * 420} ${190 + Math.sin(a) * 420}L${180 + Math.cos(a2) * 420} ${190 + Math.sin(a2) * 420}Z" fill="${i % 2 ? '#e7b56a' : '#f0c98a'}"/>`;
  }
  let birds = '';
  for (let i = 0; i < 4; i++) { const x = 60 + i * 28 + R() * 10, y = 46 + R() * 26; birds += `<path d="M${x} ${y}q4 -4 8 0q4 -4 8 0" fill="none" stroke="${INK}" stroke-width="1.4"/>`; }
  let trees = '';
  for (let i = 0; i < 11; i++) { const x = 8 + i * 13 + R() * 6, y = 214 + R() * 8, r = 6 + R() * 4; trees += `<circle cx="${x}" cy="${y}" r="${r}" fill="#2f5d46" stroke="${INK}" stroke-width="1.2"/>`; }
  for (let i = 0; i < 8; i++) { const x = 250 + i * 14 + R() * 6, y = 216 + R() * 8, r = 6 + R() * 4; trees += `<circle cx="${x}" cy="${y}" r="${r}" fill="#2f5d46" stroke="${INK}" stroke-width="1.2"/>`; }
  return `<svg viewBox="0 0 360 300" role="img" aria-label="A vintage poster of a river town at sunset">
    <rect width="360" height="300" fill="#f0c98a"/><g class="rays">${rays}</g>
    <circle cx="180" cy="190" r="46" fill="#f6dfa8" stroke="${INK}" stroke-width="2"/>
    <circle cx="180" cy="190" r="36" fill="none" stroke="#e7b56a" stroke-width="3"/>
    ${birds}
    <path d="M0 176Q60 140 120 168T240 160T360 170V300H0Z" fill="#7d9a76" stroke="${INK}" stroke-width="2"/>
    <path d="M0 196Q80 170 170 194T360 186V300H0Z" fill="#4f7a5a" stroke="${INK}" stroke-width="2"/>
    <g stroke="${INK}" stroke-width="1.6" stroke-linejoin="round">
      <path d="M128 196V170H140V158L146 150L152 158V170H164V196Z" fill="#c9a77a"/>
      <path d="M146 150V140" /><circle cx="146" cy="164" r="3" fill="#f3e7cf"/>
      <rect x="168" y="178" width="22" height="18" fill="#a3362a"/><path d="M166 178L179 168L192 178Z" fill="#7a2a20"/>
      <rect x="194" y="182" width="18" height="14" fill="#e3b84a"/><path d="M192 182L203 174L214 182Z" fill="#9a5a1c"/>
      <path d="M220 196V176L226 172L232 176V196Z" fill="#d7c39c"/>
      <path d="M236 162l-4 34M252 162l4 34M234 180h20" fill="none"/><rect x="232" y="150" width="24" height="14" fill="#d7c39c"/><path d="M230 150L244 140L258 150Z" fill="#9aa0a0"/>
      <rect x="100" y="184" width="22" height="12" fill="#3d3a6b"/><path d="M98 184L111 176L124 184Z" fill="#2b2118"/>
    </g>
    ${trees}
    <path d="M150 300C150 270 196 252 192 236C188 222 150 222 166 210C176 202 196 200 204 200" fill="none" stroke="#f3e7cf" stroke-width="36" stroke-linecap="round" opacity=".0"/>
    <path d="M118 300C126 266 178 254 176 238C174 224 146 220 160 210C168 204 186 200 198 200L210 200C196 202 186 206 182 212C176 222 210 226 206 240C202 258 176 270 182 300Z" fill="#9fbcae" stroke="${INK}" stroke-width="2"/>
    <path d="M140 284q6-3 12 0M160 262q5-3 10 0M170 246q4-2 8 0M174 226q4-2 8 0" fill="none" stroke="#f3e7cf" stroke-width="1.4"/>
    <g class="boat"><g transform="translate(210 262)" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round">
      <path d="M-30 0H34L28 10H-26Z" fill="#f3e7cf"/><rect x="-22" y="-12" width="44" height="12" fill="#f7efdc"/><rect x="-12" y="-20" width="26" height="8" fill="#f7efdc"/>
      <rect x="-6" y="-34" width="5" height="14" fill="${INK}"/><rect x="6" y="-34" width="5" height="14" fill="${INK}"/>
      <circle cx="38" cy="-2" r="10" fill="#a3362a"/><path d="M38 -12V8M28 -2H48M31 -9L45 5M45 -9L31 5" />
    </g></g>
    <rect x="0" y="0" width="360" height="300" fill="url(#poster-dots)"/>
    <defs><pattern id="poster-dots" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".75" fill="${INK}" opacity=".16"/></pattern></defs>
  </svg>`;
}

function screenCover() {
  const cur = db.current, n = db.trails.length;
  screen(`
    <div class="poster">${KY.poster()}</div>
    <div class="cover-title">
      <span class="kicker">A Fond & Fictional Passport</span>
      <h1>The Lost<br>Ale Trail</h1>
      <div class="sub">CORDIAL FALLS \u00b7 ON THE OHIO</div>
    </div>
    <div class="grow"></div>
    <div class="actions">
      ${cur ? `<button class="btn amber" data-act="resume">Continue the Trail <span class="arrow">\u2192</span></button>
        <div class="resume-note">${esc(listJoin(cur.players.map(p => p.name)))} \u00b7 stop ${Math.min(cur.visits.length + 1, cur.stops)} of ${cur.stops}</div>` : ''}
      <button class="btn ${cur ? 'ghost' : ''}" data-act="new">${cur ? 'Start a fresh trail' : 'Begin a New Trail <span class="arrow">\u2192</span>'}</button>
      ${n ? `<button class="btn ghost" data-act="drawer">Old passports in the drawer (${n})</button>` : ''}
      <div class="cover-foot">${TOWN.population} \u00b7 Est. ${TOWN.founded} \u00b7 \u201c${TOWN.motto}\u201d</div>
    </div>`, 'cover');
  app.onclick = e => {
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'resume') { game = db.current; render(); }
    if (a === 'new') {
      if (db.current && !confirm('Start a fresh trail? The one in progress will be set aside for good.')) return;
      game = { phase: 'setup', _draft: true }; render();
    }
    if (a === 'drawer') screenDrawer();
  };
}

/* ================= SETUP ================= */
let setupState = null;
function screenSetup() {
  setupState = setupState || { names: DEFAULT_CREW.slice(), date: todayISO(), len: BALANCE.defaultLength, local: DEFAULT_LOCAL };
  const S = setupState;
  screen(`
    <div class="topbar"><button class="iconbtn" data-act="back" aria-label="Back">\u2190</button><span class="kicker">Passport Office</span><span style="width:42px"></span></div>
    <div class="office-head"><h2>Who\u2019s Traveling?</h2><p class="muted" style="font-style:italic;margin-top:4px">Two to eight names. Nicknames encouraged.</p></div>
    <div class="card torn" style="margin-top:8px">
      <span class="label">Travelers</span>
      <div class="names">${S.names.map((n, i) => `
        <div class="name-row"><span class="num">${i + 1}</span>
          <input class="field" data-i="${i}" value="${esc(n)}" maxlength="18" autocomplete="off" autocapitalize="words" enterkeyhint="${i < S.names.length - 1 ? 'next' : 'done'}" placeholder="${['Traveler one', 'Traveler two', 'Another one', 'And another', 'Keep going', 'Getting crowded', 'Room for one more', 'Last seat'][i]}" aria-label="Traveler ${i + 1} name">
          ${S.names.length > 2 ? `<button class="x" data-rm="${i}" aria-label="Remove traveler ${i + 1}">\u00d7</button>` : ''}
        </div>`).join('')}
      </div>
      <div style="display:flex;gap:8px;margin-top:12px">${S.names.length < 8 ? `<button class="btn ghost small" data-act="add" style="flex:1">+ Add a traveler</button>` : ''}<button class="btn ghost small" data-act="clear" style="flex:none">Clear</button></div>
      <hr class="rule" style="margin:18px 0 14px">
      <span class="label">Who\u2019s the Kentucky local? <span style="text-transform:none;letter-spacing:0">(optional)</span></span>
      <div class="local-chips" id="local-chips">${localChips(S)}</div>
      <hr class="rule" style="margin:18px 0 14px">
      <label class="label" for="trip-date">Date of the trip</label>
      <input id="trip-date" class="field" type="date" value="${esc(S.date)}" style="width:100%">
      <hr class="rule" style="margin:18px 0 14px">
      <span class="label">How long a night?</span>
      <div class="lengths">${BALANCE.trailLengths.map(l => `<button class="len" data-len="${l.id}" aria-pressed="${S.len === l.id}"><b>${l.stops}</b><span>stops</span><span>${l.est}</span></button>`).join('')}</div>
    </div>
    <div class="grow"></div>
    <div class="actions">
      <div class="hint" id="hint"></div>
      <button class="btn amber" data-act="go">Issue the Passports <span class="arrow">\u2192</span></button>
    </div>`);
  const sync = () => { $$('.field[data-i]').forEach(f => { S.names[+f.dataset.i] = f.value; }); S.date = $('#trip-date').value || S.date; };
  app.oninput = () => { sync(); $('#local-chips').innerHTML = localChips(S); };
  app.onkeydown = e => {
    if (e.key !== 'Enter' || !e.target.dataset.i) return;
    e.preventDefault(); sync();
    const i = +e.target.dataset.i, next = $(`.field[data-i="${i + 1}"]`);
    if (next) next.focus();
    else if (S.names.length < 8 && e.target.value.trim()) { S.names.push(''); screenSetup(); $(`.field[data-i="${i + 1}"]`).focus(); }
    else e.target.blur();
  };
  app.onclick = e => {
    const t = e.target.closest('[data-act],[data-rm],[data-len],[data-local]'); if (!t) return;
    sync();
    if (t.dataset.local !== undefined) { S.local = t.dataset.local; $('#local-chips').innerHTML = localChips(S); return; }
    if (t.dataset.rm) { S.names.splice(+t.dataset.rm, 1); screenSetup(); return; }
    if (t.dataset.len) { S.len = t.dataset.len; $$('.len').forEach(b => b.setAttribute('aria-pressed', b.dataset.len === S.len)); return; }
    const a = t.dataset.act;
    if (a === 'back') { game = null; setupState = null; render(); }
    if (a === 'clear') { S.names = ['', '']; S.local = ''; screenSetup(); $('.field[data-i="0"]').focus(); return; }
    if (a === 'add') { S.names.push(''); screenSetup(); $(`.field[data-i="${S.names.length - 1}"]`).focus(); }
    if (a === 'go') {
      const names = S.names.map(n => n.trim().replace(/\s+/g, ' ')).filter(Boolean);
      if (names.length < 2) { $('#hint').textContent = 'The trail needs at least two travelers.'; return; }
      // keep names unique so votes and scores aren't ambiguous
      const seen = {};
      const uniq = names.map(n => { const k = n.toLowerCase(); seen[k] = (seen[k] || 0) + 1; return seen[k] > 1 ? `${n} ${seen[k]}` : n; });
      const li = S.local ? names.findIndex(n => n.toLowerCase() === S.local.trim().toLowerCase()) : -1;
      game = newGame(uniq, S.date || todayISO(), S.len, li);
      setupState = null;
      save(); render();
    }
  };
}

function localChips(S) {
  const names = S.names.map(n => n.trim()).filter(Boolean);
  if (S.local && !names.some(n => n.toLowerCase() === S.local.toLowerCase())) S.local = '';
  return `<button class="local-chip" data-local="" aria-pressed="${!S.local}">Nobody</button>` +
    names.map(n => `<button class="local-chip" data-local="${esc(n)}" aria-pressed="${S.local.toLowerCase() === n.toLowerCase()}">${esc(n)}</button>`).join('');
}

/* ================= WELCOME ================= */
function screenWelcome() {
  const n = game.stops;
  screen(`
    <div class="office-head" style="margin-top:6px"><span class="kicker">Passports issued \u00b7 ${esc(fmtDate(game.date))}</span>
      <h2 style="margin-top:6px">Welcome to<br>Cordial Falls</h2>
      <p class="muted" style="font-style:italic;margin-top:6px">${TOWN.population}. Founded ${TOWN.founded} at the Falls of the ${TOWN.river}.</p></div>
    <hr class="rule star" style="margin:18px 0 20px">
    <ul class="welcome-list">
      <li>${iconSVG('compass', 'var(--oxblood)', 34)}<div><b class="slab" style="font-weight:normal">One phone, passed around.</b> When you\u2019re the navigator, you pick the next bar on the map. We start at Courthouse Square.</div></li>
      <li>${iconSVG('book', 'var(--green)', 34)}<div><b class="slab" style="font-weight:normal">Every bar has a story.</b> A bartender, a beer on tap, a bit of town legend. Read it out loud. There may be a quiz.</div></li>
      <li>${iconSVG('ribbon', 'var(--amber-deep)', 34)}<div><b class="slab" style="font-weight:normal">Each stop: one event, one stamp.</b> Quick tap games, choices, and group votes earn points. After ${n} stops, it\u2019s last call.</div></li>
      ${game.local !== null ? `<li>${iconSVG('star', 'var(--oxblood)', 34)}<div><b class="slab" style="font-weight:normal">Your local guide: ${esc(pname(game.local))}.</b> Kentucky born and raised, so ${esc(pname(game.local))} navigates first. Complaints about the route go to ${esc(pname(game.local))}.</div></li>` : ''}
      <li>${iconSVG('trophy', 'var(--ink-soft)', 34)}<div class="muted" style="font-size:16px">Everything is played right here on the phone: tap games, group votes, tough choices and one pop quiz. Bring your sharpest thumbs.</div></li>
    </ul>
    <div class="grow"></div>
    <div class="actions"><button class="btn" data-act="go">Unfold the Map <span class="arrow">\u2192</span></button></div>`);
  app.onclick = e => { if (e.target.closest('[data-act="go"]')) go('map'); };
}

/* ================= MAP ================= */
let _mapStatic = null;
function mapSVG() {
  _mapStatic = _mapStatic || mapStatic();
  const visited = game.visits.map(v => v.barId);
  const walking = game.phase === 'walk' && game.cur;
  const stopsPts = [MAP.start, ...game.visits.map(v => barById(v.barId).map)];
  let trail = '';
  for (let i = 1; i < stopsPts.length; i++) trail += `<path class="trail-path" d="${trailCurve(stopsPts[i - 1], stopsPts[i], i)}"/>`;
  let anim = '';
  if (walking) {
    const a = stopsPts[stopsPts.length - 1], b = barById(game.cur.barId).map, d = trailCurve(a, b, stopsPts.length);
    anim = `<mask id="walk-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${MAP.w}" height="${MAP.h}"><path id="walk-solid" class="trail-mask" d="${d}"/></mask>
      <path class="trail-path" d="${d}" mask="url(#walk-mask)"/>`;
  }
  const here = walking ? null : (game.visits.length ? game.visits[game.visits.length - 1].barId : null);
  const pins = BARS.map(b => {
    const { x, y } = b.map, isV = visited.includes(b.id);
    const label = b.name.replace(/^The /, '');
    const lw = label.length * 5.2 + 10;
    return `<g class="pin ${isV ? 'visited' : ''} ${here === b.id ? 'here' : ''} ${here === b.id && game.justStamped ? 'just' : ''}" data-bar="${b.id}" role="button" tabindex="0" aria-label="${esc(b.name)}${isV ? ' (visited)' : ''}">
      <circle class="hit" cx="${x}" cy="${y + 6}" r="26"/>
      <circle class="pulse" cx="${x}" cy="${y}" r="17"/>
      <circle cx="${x + 2}" cy="${y + 2.5}" r="15" fill="#2b1b14"/><circle class="badge" cx="${x}" cy="${y}" r="15"/>
      <circle class="ring" cx="${x}" cy="${y}" r="12" stroke="${b.color}"/>
      ${iconUse(b.icon, isV ? '#7a6a5a' : b.color, x, y, 16)}
      <rect x="${x - lw / 2 + 1.5}" y="${y + 18.5}" width="${lw}" height="12" rx="2" fill="#2b1b14"/><rect class="lbl-bg" x="${x - lw / 2}" y="${y + 17}" width="${lw}" height="12" rx="1.5"/>
      <text class="lbl" x="${x}" y="${y + 26}" text-anchor="middle">${esc(label)}</text>
      <g class="check" transform="translate(${x + 10} ${y - 12}) rotate(-12)"><g class="check-in"><circle r="7.5" fill="${PAPER}" stroke="${OXBLOOD}" stroke-width="1.6"/><path d="M-3.5 0l2.5 2.6 4.5-5" fill="none" stroke="${OXBLOOD}" stroke-width="2"/></g></g>
    </g>`;
  }).join('');
  const startP = stopsPts[stopsPts.length - 1];
  const walker = `<g id="walker" transform="translate(${startP.x} ${startP.y})"><circle class="walker-glow" r="9"/><circle class="walker" r="5"/></g>`;
  return `<svg viewBox="0 0 ${MAP.w} ${MAP.h}" id="map" role="img" aria-label="Map of Cordial Falls on the Ohio River with ten bars">
    <defs></defs>${_mapStatic}
    ${trail}${anim}${pins}${walker}
  </svg>`;
}
function topbar() {
  const at = game.phase === 'stamp' ? game.visits.length : Math.min(game.visits.length + 1, game.stops);
  const dots = Array.from({ length: game.stops }, (_, i) => `<i class="${i < game.visits.length ? 'done' : i === game.visits.length && game.phase !== 'stamp' ? 'now' : ''}"></i>`).join('');
  return `<div class="topbar"><div class="where">Stop ${at} of ${game.stops}<div class="progress-dots" style="margin-top:4px">${dots}</div></div>
    <button class="iconbtn" data-act="menu" aria-label="Menu">\u2026</button></div>`;
}
function scoreChips(highlight = -1) {
  return `<div class="scores-strip">${game.players.map((p, i) => `<span class="chip ${i === highlight ? 'nav' : ''} ${isAway(i) ? 'away' : ''}">${esc(p.name)} <span class="pts">${p.score}</span></span>`).join('')}</div>`;
}
function screenMap() {
  const walking = game.phase === 'walk';
  const nav = navIdx();
  const last = game.visits.length === game.stops - 1;
  screen(`
    ${topbar()}
    <div class="nav-banner">
      ${walking ? `<div class="who">On the way\u2026</div><div class="what">to ${esc(barById(game.cur.barId).name)}</div>`
        : `<div class="what">${last ? 'Last stop of the night. Choose wisely,' : 'Pass the phone to'}</div><div class="who">${esc(pname(nav))}</div><div class="what">${last ? 'navigator.' : 'Tap a bar to pick the next stop.'}</div>`}
    </div>
    <div class="map-wrap">${mapSVG()}</div>
    <div class="grow"></div>
    <div class="actions" style="padding-top:4px">${scoreChips(nav)}</div>`);
  app.onclick = e => {
    if (e.target.closest('[data-act="menu"]')) return openMenu();
    const pin = e.target.closest('.pin');
    if (pin && !walking) openBarSheet(pin.dataset.bar);
  };
  app.onkeydown = e => { const pin = e.target.closest?.('.pin'); if (pin && (e.key === 'Enter' || e.key === ' ') && !walking) { e.preventDefault(); openBarSheet(pin.dataset.bar); } };
  if (walking) animateWalk();
  if (game.justStamped) { game.justStamped = false; save(); }
}
function openBarSheet(id) {
  const b = barById(id), visited = game.visits.find(v => v.barId === id);
  $$('.pin').forEach(p => p.classList.toggle('selected', p.dataset.bar === id));
  openSheet(`
    <div class="sheet-sign" style="color:${b.color}"><div class="sheet-mc">${mascotSVG(b.id, '', 'hello')}</div>
      <div><h3 style="color:${b.color}">${esc(b.name)}</h3><div class="est muted">${esc(b.est)}</div>
      <div class="mc-name">${esc(mascotOf(b).name)} \u00b7 the ${esc(MASCOTS[b.id].kind)}</div></div></div>
    <p style="font-style:italic">${esc(b.personality)}</p>
    <p class="type" style="font-size:14px">Behind the bar: <b>${esc(b.bartender.name)}</b><br>On tap: <b>${esc(b.beer.name)}</b></p>
    ${visited ? `<p class="type" style="color:var(--oxblood)">Already stamped, stop no. ${game.visits.indexOf(visited) + 1}. Pick somewhere new.</p>
      <button class="btn ghost" data-act="close">Back to the map</button>`
      : `<div class="menu-list"><button class="btn amber" data-act="goto">Head There <span class="arrow">\u2192</span></button>
      <button class="link" data-act="close">Not yet, keep looking</button></div>`}`, sh => {
    sh.onclick = e => {
      const a = e.target.closest('[data-act]')?.dataset.act;
      if (a === 'close') { closeSheet(); $$('.pin').forEach(p => p.classList.remove('selected')); }
      if (a === 'goto') startWalk(id);
    };
  });
}
function startWalk(id) {
  const unseen = ENCOUNTERS.filter(e => !game.encSeen.includes(e.id));
  const enc = unseen.length && Math.random() < BALANCE.encounterOdds ? pick(unseen).id : null;
  const ballotPool = BALLOTS.map((_, i) => i).filter(i => !game.ballotSeen.includes(i));
  const ballot = ballotPool.length && Math.random() < BALANCE.ballotOdds ? pick(ballotPool) : null;
  game.cur = { barId: id, nav: navIdx(), enc, ballot, pts: {}, ev: null, hl: '' };
  if (enc) game.encSeen.push(enc);
  if (ballot !== null) game.ballotSeen.push(ballot);
  go('walk');
}
function animateWalk() {
  const solid = $('#walk-solid'), walker = $('#walker');
  if (!solid) return go('arrive');
  const L = solid.getTotalLength(), dur = T(BALANCE.walkMs);
  solid.style.strokeDasharray = `${L} ${L}`; solid.style.strokeDashoffset = L;
  const t0 = performance.now();
  const id = game.id, visitsAtStart = game.visits.length;
  const step = now => {
    if (!game || game.id !== id || game.phase !== 'walk' || game.visits.length !== visitsAtStart) return;
    const t = Math.min(1, (now - t0) / dur), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    solid.style.strokeDashoffset = L * (1 - e);
    const p = solid.getPointAtLength(L * e);
    walker.setAttribute('transform', `translate(${p.x} ${p.y})`);
    if (t < 1) requestAnimationFrame(step);
    else setTimeout(() => { if (game && game.phase === 'walk') go(game.cur.enc ? 'encounter' : 'arrive'); }, T(350));
  };
  requestAnimationFrame(step);
}
function openMenu() {
  const rows = game.players.map((p, i) => ({ p, i })).sort((a, b) => b.p.score - a.p.score);
  const midVisit = !!game.cur && !game.cur.recorded && ['walk', ...IN_VISIT].includes(game.phase);
  const curBar = game.cur ? barById(game.cur.barId) : null;
  const stamped = game.visits.length + (midVisit ? 1 : 0);
  const canEnd = stamped > 0 && ['map', 'stamp', 'walk', ...IN_VISIT].includes(game.phase);
  const lastStop = game.phase === 'stamp' ? game.visits.length >= game.stops : game.visits.length + 1 >= game.stops;
  openSheet(`
    <h3 style="color:var(--oxblood)">The Scoreboard</h3>
    <table class="score-table" style="margin:10px 0 16px">${rows.map(r => `<tr><td>${esc(r.p.name)}${isAway(r.i) ? ' <span class="muted" style="font-size:13px">\u263e sitting out</span>' : ''}</td><td class="n">${r.p.score}</td></tr>`).join('')}</table>
    <div class="menu-list">
      ${midVisit ? `<button class="btn amber small-wide" data-act="skip">Skip to the next stop <span class="arrow">\u2192</span></button>
        <p class="type muted menu-note">Stamps ${esc(curBar.name)} with the points so far, then on to ${lastStop ? 'last call' : 'the map'}.</p>` : ''}
      ${canEnd && !(game.phase === 'stamp' && lastStop) ? `<button class="btn small-wide" data-act="end">Call it a night \u263e</button>
        <p class="type muted menu-note">Ends the trail after ${stamped} stop${stamped === 1 ? '' : 's'} and heads to last call. The keepsake works the same.</p>` : ''}
      ${game.phase === 'map' && !game.cur ? `<button class="btn ghost" data-act="pass">Let the next person navigate</button>` : ''}
      <div class="whos-here"><span class="label">Who\u2019s playing? Tap to sit someone out</span>
        <div class="here-chips">${game.players.map((p, i) => `<button class="here-chip ${isAway(i) ? 'away' : ''}" data-away="${i}" aria-pressed="${!isAway(i)}">${isAway(i) ? '\u263e ' : '\u2713 '}${esc(p.name)}</button>`).join('')}</div>
        <p class="type muted menu-note">Sitting out skips their turns and their pick of bars until they\u2019re back. Their points stay put.</p></div>
      <button class="btn ghost" data-act="leave">Step away (progress is saved)</button>
      <button class="link" data-act="abandon" style="color:var(--oxblood)">Abandon this trail</button>
    </div>`, sh => {
    sh.onclick = e => {
      const a = e.target.closest('[data-act]')?.dataset.act;
      if (a === 'skip') { closeSheet(); skipToStamp(); }
      if (a === 'end' && confirm(`Call it a night after ${stamped} stop${stamped === 1 ? '' : 's'}?`)) { closeSheet(); callItANight(midVisit); }
      const aw = e.target.closest('[data-away]');
      if (aw) {
        const i = +aw.dataset.away, away = game.away = game.away || [];
        if (away.includes(i)) away.splice(away.indexOf(i), 1);
        else if (game.players.length - away.length > 1) away.push(i);
        else { alert('Somebody has to keep playing!'); return; }
        save(); closeSheet(); if (game.phase === 'map') render(); openMenu(); return;
      }
      if (a === 'pass') { game.navStart = (game.navStart + 1) % game.players.length; save(); closeSheet(); render(); }
      if (a === 'leave') { game = null; render(); }
      if (a === 'abandon' && confirm('Abandon this trail? Stamps and scores so far will be lost.')) { game = null; db.current = null; Store.save(db); render(); }
    };
  });
}
/* Mid-visit: stamp this bar now with whatever was earned, skipping the rest of the visit. */
function skipToStamp() {
  const c = game.cur, b = barById(c.barId);
  if (!c.hl) c.hl = `A quick in-and-out at ${b.name}, stamp first and stories later`;
  c.ev = c.ev || {}; c.ev.stage = 'done';
  c.ballot = null;
  go('stamp');
}
function callItANight(midVisit) {
  if (midVisit) { game.stops = game.visits.length + 1; skipToStamp(); return; }
  game.stops = Math.max(1, game.visits.length);
  if (game.phase === 'stamp') { render(); return; }
  game.cur = null; go('lastcall');
}

/* ================= ENCOUNTER (on the walk) ================= */
function screenEncounter() {
  const enc = ENCOUNTERS.find(e => e.id === game.cur.enc), bar = barById(game.cur.barId), nav = game.cur.nav;
  const done = game.cur.encOut;
  screen(`
    <div class="ev-head" style="margin-top:10px"><span class="kicker">On the way to ${esc(bar.name)}</span><h2>A Little Detour</h2></div>
    <div class="card torn" style="margin-top:14px"><p class="ev-intro" style="margin:0">${esc(enc.text)}</p></div>
    ${done ? `<div class="outcome" style="margin-top:18px"><p>${esc(done.out)}</p>${done.pts ? `<span class="points-pop">+${done.pts} ${done.group ? 'everyone' : esc(pname(nav))}</span>` : ''}</div>`
      : `<p class="type center" style="margin:16px 0 10px;font-size:14px">${esc(pname(nav))}, you\u2019re navigating. What do you do?</p>
      <div class="choice-list">${enc.options.map((o, i) => `<button class="choice" data-i="${i}"><span class="letter">${'AB'[i]}</span>${esc(o.label)}</button>`).join('')}</div>`}
    <div class="grow"></div>
    <div class="actions">${done ? `<button class="btn" data-act="on">Onward <span class="arrow">\u2192</span></button>` : ''}</div>`);
  app.onclick = e => {
    const c = e.target.closest('.choice');
    if (c && !done) {
      const o = enc.options[+c.dataset.i];
      if (o.group) { awardAll(o.group, o.tags); if (o.pts) award(nav, o.pts); }
      else award(nav, o.pts || 0, o.tags);
      game.cur.encOut = { out: o.out, pts: o.group || o.pts, group: !!o.group };
      game.encounters.push({ id: enc.id, nav, label: o.label, hl: o.hl || '' });
      save(); screenEncounter();
    }
    if (e.target.closest('[data-act="on"]')) go('arrive');
  };
}

/* ================= ARRIVE ================= */
function screenArrive() {
  const b = barById(game.cur.barId);
  const quizAhead = game.visits.every(v => v.barId !== 'dusty') && b.id !== 'dusty';
  screen(`
    <div class="scene-wrap">${barScene(b, night())}<div class="arrive-mc">${mascotSVG(b.id, '', 'take')}</div><div class="bubble">${esc(mascotOf(b).hello)}</div></div>
    <div class="bar-sign" style="color:${b.color}"><div class="plate"><h2>${esc(b.name)}</h2><div class="est">${esc(b.est)}</div></div></div>
    <div class="pad">
      <p class="personality">${esc(b.personality)}</p>
      <div class="facts">
        <div class="fact" style="color:${b.color}"><div class="medal">${iconSVG(b.bartender.badge, b.color, 30)}</div>
          <div style="color:var(--ink)"><span class="role">Behind the bar</span><h4>${esc(b.bartender.name)}</h4><span class="title">${esc(b.bartender.title)}</span><p>${esc(b.bartender.quirk)}</p></div></div>
        <div class="fact" style="color:${b.accent}"><div class="medal bottle">${tapHandle(b)}</div>
          <div style="color:var(--ink)"><span class="role">On tap \u00b7 ${esc(b.beer.style)}</span><h4>${esc(b.beer.name)}</h4><p style="font-style:italic">\u201c${esc(b.beer.note)}\u201d</p></div></div>
      </div>
      <hr class="rule star" style="margin:22px 0 16px">
      <span class="label center">The Story</span>
      <p class="story">${esc(b.story)}</p>
      ${quizAhead ? `<p class="type muted center" style="font-size:13px;margin-top:10px">(Read it out loud. Somebody in town is fond of pop quizzes.)</p>` : ''}
    </div>
    <div class="grow"></div>
    <div class="actions" style="padding-left:18px;padding-right:18px;margin:0"><button class="btn amber" data-act="go">Step Up to the Bar <span class="arrow">\u2192</span></button></div>`, 'arrive');
  const mc = $('.arrive-mc');
  setTimeout(() => mascotReact(mc, 'hello', 2600), T(1300));
  app.onclick = e => {
    if (e.target.closest('.arrive-mc')) return mascotReact(mc, 'wink', 1100);
    if (e.target.closest('[data-act="go"]')) { game.cur.ev = { stage: 'intro' }; go('event'); }
  };
}
function mascotOf(b) { return b.mascot || { name: MASCOTS[b.id].name, hello: 'Howdy!' }; }
/* Header mascot reacts to whatever just happened; tap it for a wink. */
function moodKick(mood) {
  const el = $('.ev-mc'); if (!el) return;
  el.onclick = () => mascotReact(el, 'wink', 1100);
  if (mood === 'cheer') mascotReact(el, 'cheer', 2400);
  else if (mood === 'faint') mascotReact(el, 'faint', 2300);
  else if (mood !== 'idle') mascotReact(el, mood, 1400);
}
function tapHandle(b) {
  return `<svg class="tap-handle" viewBox="0 0 30 46" aria-hidden="true"><path d="M8 2H22L20 30H10Z" fill="${b.color}" stroke="${INK}" stroke-width="1.6"/><rect x="7" y="8" width="16" height="10" rx="1" fill="${PAPER}" stroke="${INK}" stroke-width="1"/><path d="M12 30H18V36H12Z" fill="#9aa0a0" stroke="${INK}" stroke-width="1.4"/><path d="M10 36H20V40H10Z" fill="${INK}"/><circle cx="15" cy="13" r="2.6" fill="${b.accent}"/></svg>`;
}

/* ================= EVENTS ================= */
function evHead(b, kicker, mood = 'idle') {
  setTimeout(() => moodKick(mood), 30);
  return `<div class="ev-head with-mc"><div class="ev-txt"><span class="kicker">${esc(kicker || b.name)}</span><h2 style="color:${b.color}">${esc(b.event.title)}</h2></div><div class="ev-mc" role="button" aria-label="${esc(mascotOf(b).name)}">${mascotSVG(b.id)}</div></div>`;
}
function screenEvent() {
  const b = barById(game.cur.barId), ev = b.event;
  ({ mini: eventMini, choice: eventChoice, vote: eventVote, quiz: eventQuiz })[ev.type](b, ev, game.cur.ev);
}
function finishEvent() {
  game.cur.ev.stage = 'done';
  go(game.cur.ballot !== null && game.cur.ballot !== undefined ? 'ballot' : 'stamp');
}

/* ---- mini-games: everyone takes a turn, ranked ---- */
function eventMini(b, ev, st) {
  const M = MiniGames[ev.game];
  const order = st.order || (st.order = turnOrder());
  st.scores = st.scores || [];
  if (st.stage === 'intro') {
    screen(`${evHead(b, '', 'hello')}<p class="ev-intro">${esc(ev.intro)}</p>
      <div class="card"><span class="label">How to play</span><p style="margin:0">${esc(M.how)}</p>
      <p class="type muted" style="margin:8px 0 0;font-size:13px">Everyone takes one turn, starting with ${esc(pname(order[0]))}.</p></div>
      <div class="grow"></div><div class="actions"><button class="btn amber" data-act="go">Let\u2019s Play</button></div>`);
    app.onclick = e => { if (e.target.closest('[data-act="go"]')) { st.stage = 'pass'; st.turn = 0; save(); eventMini(b, ev, st); } };
  } else if (st.stage === 'pass') {
    const pi = order[st.turn];
    screen(`${evHead(b, `Turn ${st.turn + 1} of ${order.length}`)}
      <div class="pass"><div class="hand">Pass the phone to</div><div class="name">${esc(pname(pi))}</div>
      <div class="sub">${esc(M.how)}</div></div>
      <div class="actions"><button class="btn" data-act="go">I\u2019m Ready</button><button class="link skip-link" data-act="skip-turn">Skip ${esc(pname(pi))} this round</button></div>`);
    app.onclick = e => {
      if (e.target.closest('[data-act="skip-turn"]')) {
        (st.skip = st.skip || [])[st.turn] = true; st.scores[st.turn] = null;
        if (st.turn < order.length - 1) st.turn++; else { st.stage = 'results'; settleMini(b, ev, st, order); }
        save(); eventMini(b, ev, st); return;
      }
      if (e.target.closest('[data-act="go"]')) { st.stage = 'play'; save(); eventMini(b, ev, st); }
    };
  } else if (st.stage === 'play') {
    const pi = order[st.turn];
    const el = screen(`<div class="stage-hud"><span>${esc(pname(pi))}</span><span id="hud-score"></span></div><div class="stage" id="stage"></div><div style="height:calc(14px + var(--safe-b))"></div>`);
    app.onclick = null;
    M.play($('#stage', el), { name: pname(pi), fast: FAST, hud: v => { const h = $('#hud-score'); if (h) h.innerHTML = v; } }).then(score => {
      if (!game || game.phase !== 'event' || game.cur.ev !== st) return;
      st.scores[st.turn] = score;
      st.stage = 'turnres'; save(); eventMini(b, ev, st);
    });
  } else if (st.stage === 'turnres') {
    const pi = order[st.turn], sc = st.scores[st.turn], more = st.turn < order.length - 1;
    screen(`${evHead(b, `Turn ${st.turn + 1} of ${order.length}`, 'wink')}
      <div class="pass"><div class="hand">${esc(pname(pi))}</div><div class="name" style="font-size:64px">${sc}</div><div class="sub">${esc(M.unit(sc))}. ${esc(M.quip(sc))}</div></div>
      <div class="actions"><button class="btn ${more ? '' : 'amber'}" data-act="go">${more ? `Next: ${esc(pname(order[st.turn + 1]))} <span class="arrow">\u2192</span>` : 'See the Results'}</button></div>`);
    app.onclick = e => {
      if (!e.target.closest('[data-act="go"]')) return;
      if (more) { st.turn++; st.stage = 'pass'; } else { st.stage = 'results'; settleMini(b, ev, st, order); }
      save(); eventMini(b, ev, st);
    };
  } else if (st.stage === 'results') {
    const rows = st.ranked, sat = order.filter((_, k) => st.skip && st.skip[k]);
    screen(`${evHead(b, 'Results', rows.length ? 'cheer' : 'take')}
      <div class="results-list" style="margin-top:14px">${rows.map((r, k) => `<div class="result-row ${r.place === 1 ? 'first' : ''}" style="animation-delay:${k * 90}ms"><span class="place">${r.place}</span><span class="who">${esc(pname(r.pi))}<br><span class="score">${esc(M.unit(r.score))}</span></span><span class="plus">+${r.pts}</span></div>`).join('')}
      ${sat.map(pi => `<div class="result-row skipped"><span class="place">\u2013</span><span class="who">${esc(pname(pi))}<br><span class="score">sat this one out</span></span></div>`).join('')}</div>
      <p class="center" style="margin-top:16px;font-style:italic">${esc(st.hlShort)}</p>
      <div class="grow"></div><div class="actions"><button class="btn amber" data-act="go">Collect Your Stamp</button></div>`);
    app.onclick = e => { if (e.target.closest('[data-act="go"]')) finishEvent(); };
  }
}
function settleMini(b, ev, st, order) {
  const M = MiniGames[ev.game];
  const rows = order.map((pi, k) => ({ pi, score: st.scores[k] || 0, sk: st.skip && st.skip[k] })).filter(r => !r.sk).sort((a, c) => c.score - a.score);
  if (!rows.length) { st.ranked = []; st.hlShort = `Everybody sat out ${ev.title} at ${b.name}`; game.cur.hl = st.hlShort; return; }
  let place = 0, prev = null;
  rows.forEach((r, k) => {
    if (r.score !== prev) place = k + 1; prev = r.score;
    r.place = place;
    r.pts = BALANCE.miniRankPoints[place - 1] ?? BALANCE.miniParticipation;
    award(r.pi, r.pts, place === 1 ? [M.tag] : []);
  });
  st.ranked = rows;
  const winners = rows.filter(r => r.place === 1).map(r => pname(r.pi));
  st.hlShort = rows[0].score === 0 ? `${ev.title} at ${b.name} ended in a scoreless tie, which everyone agreed was the fun way`
    : winners.length === rows.length && rows.length > 2 ? `Everybody tied at ${ev.title} at ${b.name}. Nobody has ever been so evenly matched`
    : fill(M.hl, { w: listJoin(winners), n: rows[0].score, bar: b.name });
  game.cur.hl = st.hlShort;
}

/* ---- choice: the navigator decides ---- */
function eventChoice(b, ev, st) {
  const nav = game.cur.nav;
  if (st.stage === 'intro') {
    screen(`${evHead(b)}<p class="ev-intro">${esc(ev.intro)}</p>
      <p class="type center" style="font-size:14px;margin-bottom:10px">${esc(pname(nav))}, it\u2019s your call.</p>
      <div class="choice-list">${ev.options.map((o, i) => `<button class="choice" data-i="${i}"><span class="letter">${'ABC'[i]}</span>${esc(o.label)}</button>`).join('')}</div>
      <div class="grow"></div><div class="actions"></div>`);
    app.onclick = e => {
      const c = e.target.closest('.choice'); if (!c) return;
      const o = ev.options[+c.dataset.i];
      let res = o, lucky = null;
      if (o.risky) { lucky = Math.random() < BALANCE.luckOdds; res = lucky ? o.win : o.lose; }
      const tags = [...(o.tags || []), ...(res.tags && res !== o ? res.tags : [])];
      if (o.group) awardAll(o.group, tags);
      award(nav, res.pts || 0, o.group ? [] : (lucky ? [...tags, 'luck'] : tags));
      st.out = { text: res.out, pts: res.pts || 0, group: o.group || 0, label: o.label, lucky };
      game.cur.hl = res.hl || o.hl || `At ${b.name}, ${pname(nav)} went with \u201c${o.label.replace(/[\u201c\u201d]/g, '')}\u201d`;
      game.cur.hl = fill(game.cur.hl, { n: pname(nav) });
      st.stage = 'out'; save(); eventChoice(b, ev, st);
    };
  } else {
    const o = st.out;
    screen(`${evHead(b, '', o.lucky === false ? 'faint' : (o.pts || o.group) ? 'cheer' : 'wink')}<div class="card torn" style="margin-top:14px"><span class="label">${esc(pname(nav))} chose</span><p style="margin:0;font-family:var(--type)">${esc(o.label)}</p></div>
      <div class="outcome" style="margin-top:18px">${o.lucky === true ? '<div class="big">Lucky!</div>' : o.lucky === false ? '<div class="big">Well\u2026</div>' : ''}
      <p class="prose" style="margin-top:8px">${esc(o.text)}</p>
      ${o.pts ? `<span class="points-pop">+${o.pts} ${esc(pname(nav))}</span> ` : ''}${o.group ? `<span class="points-pop" style="background:var(--amber);color:var(--ink)">+${o.group} everyone</span>` : ''}</div>
      <div class="grow"></div><div class="actions"><button class="btn amber" data-act="go">Collect Your Stamp</button></div>`);
    app.onclick = e => { if (e.target.closest('[data-act="go"]')) finishEvent(); };
  }
}

/* ---- group vote: point on three ---- */
function voteGrid(extra = '') {
  return `<div class="vote-grid">${game.players.map((p, i) => `<button class="choice ${isAway(i) ? 'away' : ''}" data-p="${i}">${esc(p.name)}</button>`).join('')}${extra}</div>`;
}
function eventVote(b, ev, st) {
  if (st.stage === 'intro') {
    screen(`${evHead(b)}<p class="ev-intro">${esc(ev.intro)}</p>
      <div class="card" style="text-align:center"><span class="label">On three, everybody point</span><p class="slab" style="font-size:19px;margin:0">${esc(ev.prompt)}</p></div>
      <p class="type center muted" style="font-size:13px;margin:12px 0 8px">One\u2026 two\u2026 three! Tap whoever got the most fingers.</p>
      ${voteGrid(`<button class="choice wide" data-p="tie">Split decision (everyone gets a point)</button>`)}
      <div class="grow"></div><div class="actions"></div>`);
    app.onclick = e => {
      const c = e.target.closest('[data-p]'); if (!c) return;
      const snap = JSON.stringify(game);
      st.undo = snap;
      if (c.dataset.p === 'tie') {
        awardAll(BALANCE.splitVotePoints, ev.tags);
        st.w = null; game.cur.hl = `At ${b.name}, the vote for \u201c${ev.prompt.replace(/\?$/, '')}\u201d ended in a glorious tie`;
      } else {
        const w = +c.dataset.p; st.w = w;
        award(w, BALANCE.voteWinPoints, ev.tags);
        game.cur.hl = fill(ev.hl || '{w} won the vote at {bar}', { w: pname(w), bar: b.name });
      }
      st.stage = (ev.followup && st.w !== null) ? 'follow' : 'out'; save(); eventVote(b, ev, st);
    };
  } else if (st.stage === 'follow') {
    const f = ev.followup, w = pname(st.w);
    screen(`${evHead(b, '', 'cheer')}<div class="outcome" style="margin-top:12px"><div class="big">${esc(w)}!</div><span class="points-pop">+${BALANCE.voteWinPoints} ${esc(w)}</span></div>
      <p class="type center" style="font-size:15px;margin:10px 0">${esc(fill(f.q, { w }))}</p>
      <div class="choice-list">${f.options.map((o, i) => `<button class="choice" data-i="${i}"><span class="letter">${'ABC'[i]}</span>${esc(o.label)}</button>`).join('')}</div>
      <div class="grow"></div><div class="actions">${undoLink(st.undo)}</div>`);
    app.onclick = e => {
      if (undoClick(e, st.undo)) return;
      const c = e.target.closest('.choice'); if (!c) return;
      const o = f.options[+c.dataset.i];
      if (o.group) awardAll(o.group, o.tags); else award(st.w, o.pts, o.tags);
      st.fo = { text: fill(o.out, { w }), pts: o.pts, group: o.group || 0 };
      game.cur.hl = fill(o.hl || ev.hl, { w, bar: b.name });
      st.stage = 'out'; save(); eventVote(b, ev, st);
    };
  } else {
    const w = st.w === null ? null : pname(st.w);
    screen(`${evHead(b, '', w ? 'cheer' : 'take')}<div class="outcome" style="margin-top:16px">
      ${w ? `<div class="big">${esc(w)}${st.fo ? '' : '!'}</div>` : '<div class="big">A tie!</div>'}
      <p class="prose" style="margin-top:10px">${esc(st.fo ? st.fo.text : w ? fill(ev.after || '', { w }) : 'Democracy is messy. Everybody gets a point for showing up.')}</p>
      ${st.fo ? (st.fo.group ? `<span class="points-pop" style="background:var(--amber);color:var(--ink)">+${st.fo.group} everyone</span>` : `<span class="points-pop">+${st.fo.pts} ${esc(w)}</span>`)
        : w ? `<span class="points-pop">+${BALANCE.voteWinPoints} ${esc(w)}</span>` : `<span class="points-pop" style="background:var(--amber);color:var(--ink)">+${BALANCE.splitVotePoints} everyone</span>`}
      </div><div class="grow"></div><div class="actions">${undoLink(st.undo)}<button class="btn amber" data-act="go">Collect Your Stamp</button></div>`);
    app.onclick = e => { if (undoClick(e, st.undo)) return; if (e.target.closest('[data-act="go"]')) finishEvent(); };
  }
}
function undoLink(snap) { return snap ? `<button class="link" data-act="undo">Oops, tapped the wrong name</button>` : ''; }
function undoClick(e, snap) {
  if (!snap || !e.target.closest('[data-act="undo"]')) return false;
  game = JSON.parse(snap); save(); render(); return true;
}

/* ---- quiz: questions about tonight's stories ---- */
function quizWrap(b, st, order) {
  st.stage = 'results';
  const took = order.filter((_, k) => !(st.skip && st.skip[k]));
  const right = order.filter((_, k) => st.ans[k] != null && st.qs[k].opts[st.ans[k]] === st.qs[k].a).map(pi => pname(pi));
  game.cur.hl = !took.length ? `Everybody sat out Marigold\u2019s pop quiz at ${b.name}, and she let it slide`
    : right.length === took.length ? `At ${b.name}, every single person aced Marigold\u2019s pop quiz`
    : right.length ? `${listJoin(right)} aced Marigold\u2019s pop quiz at ${b.name}` : `Nobody passed Marigold\u2019s pop quiz at ${b.name}, but she gave out gold stars anyway`;
}
function buildQuiz(n) {
  const fromBars = shuffle([...game.visits.map(v => v.barId), game.cur.barId].flatMap(id => barById(id).trivia.map(t => ({ ...t, src: barById(id).name }))));
  const lore = shuffle(TOWN.lore.map(t => ({ ...t, src: 'Cordial Falls' })));
  const pool = [...fromBars, ...lore];
  while (pool.length < n) pool.push(...shuffle(pool));
  return pool.slice(0, n).map(q => ({ q: q.q, src: q.src, a: q.a, opts: shuffle([q.a, ...q.wrong]) }));
}
function eventQuiz(b, ev, st) {
  const order = st.order || (st.order = turnOrder());
  if (!st.qs) { st.qs = buildQuiz(order.length); st.ans = []; }
  if (st.stage === 'intro') {
    screen(`${evHead(b)}<p class="ev-intro">${esc(ev.intro)}</p>
      <div class="card"><span class="label">How it works</span><p style="margin:0">Pass the phone around. Each traveler answers one question about the stories from tonight. Right answers are worth ${BALANCE.quizCorrect} points.</p></div>
      <div class="grow"></div><div class="actions"><button class="btn amber" data-act="go">Open the Notebook</button></div>`);
    app.onclick = e => { if (e.target.closest('[data-act="go"]')) { st.stage = 'pass'; st.turn = 0; save(); eventQuiz(b, ev, st); } };
  } else if (st.stage === 'pass') {
    const pi = order[st.turn];
    screen(`${evHead(b, `Question ${st.turn + 1} of ${order.length}`)}
      <div class="pass"><div class="hand">Pass the phone to</div><div class="name">${esc(pname(pi))}</div><div class="sub">No help from the peanut gallery.</div></div>
      <div class="actions"><button class="btn" data-act="go">Show My Question</button><button class="link skip-link" data-act="skip-turn">Skip ${esc(pname(pi))} this round</button></div>`);
    app.onclick = e => {
      if (e.target.closest('[data-act="skip-turn"]')) {
        (st.skip = st.skip || [])[st.turn] = true; st.ans[st.turn] = null;
        if (st.turn < order.length - 1) { st.turn++; st.stage = 'pass'; } else quizWrap(b, st, order);
        save(); eventQuiz(b, ev, st); return;
      }
      if (e.target.closest('[data-act="go"]')) { st.stage = 'q'; save(); eventQuiz(b, ev, st); }
    };
  } else if (st.stage === 'q' || st.stage === 'a') {
    const pi = order[st.turn], q = st.qs[st.turn], ans = st.ans[st.turn], answered = st.stage === 'a';
    const more = st.turn < order.length - 1;
    screen(`${evHead(b, `${pname(pi)} \u00b7 Question ${st.turn + 1} of ${order.length}`, answered ? (q.opts[ans] === q.a ? 'cheer' : 'faint') : 'idle')}
      <div class="card torn" style="margin:14px 0"><span class="label">From the margins \u00b7 ${esc(q.src)}</span><p class="slab" style="font-size:19px;margin:0;line-height:1.25">${esc(q.q)}</p></div>
      <div class="choice-list">${q.opts.map((o, i) => `<button class="choice ${answered ? (o === q.a ? 'right' : (i === ans ? 'wrong' : '')) : ''}" data-i="${i}" ${answered ? 'disabled' : ''}><span class="letter">${'ABC'[i]}</span>${esc(o)}</button>`).join('')}</div>
      ${answered ? `<div class="outcome" style="margin-top:14px">${q.opts[ans] === q.a ? `<span class="points-pop">Correct! +${BALANCE.quizCorrect}</span>` : `<p class="type">Not quite. Marigold marks it in pencil, kindly.</p>`}</div>` : ''}
      <div class="grow"></div><div class="actions">${answered ? `<button class="btn ${more ? '' : 'amber'}" data-act="go">${more ? `Next: ${esc(pname(order[st.turn + 1]))} <span class="arrow">\u2192</span>` : 'See How You Did'}</button>` : ''}</div>`);
    app.onclick = e => {
      const c = e.target.closest('.choice');
      if (c && !answered) {
        const i = +c.dataset.i; st.ans[st.turn] = i;
        const right = q.opts[i] === q.a;
        award(pi, right ? BALANCE.quizCorrect : BALANCE.quizWrong, right ? ['brains'] : []);
        st.stage = 'a'; save(); eventQuiz(b, ev, st); return;
      }
      if (e.target.closest('[data-act="go"]')) {
        if (more) { st.turn++; st.stage = 'pass'; } else quizWrap(b, st, order);
        save(); eventQuiz(b, ev, st);
      }
    };
  } else {
    const all = order.map((pi, k) => ({ pi, sk: !!(st.skip && st.skip[k]), ok: st.ans[k] != null && st.qs[k].opts[st.ans[k]] === st.qs[k].a }));
    const rows = all.filter(r => !r.sk), sat = all.filter(r => r.sk);
    const n = rows.filter(r => r.ok).length;
    screen(`${evHead(b, 'Graded in pencil', n ? 'cheer' : 'faint')}
      <div class="outcome" style="margin-top:12px"><div class="big">${n} of ${rows.length}</div><p class="type">${n === rows.length ? 'A perfect notebook. Marigold is visibly moved.' : n ? 'Not bad at all. Marigold awards gold stars.' : 'Marigold says the real knowledge was the friends you made.'}</p></div>
      <div class="results-list" style="margin-top:10px">${rows.map(r => `<div class="result-row ${r.ok ? 'first' : ''}"><span class="place">${r.ok ? '\u2605' : '\u2013'}</span><span class="who">${esc(pname(r.pi))}</span>${r.ok ? `<span class="plus">+${BALANCE.quizCorrect}</span>` : ''}</div>`).join('')}
      ${sat.map(r => `<div class="result-row skipped"><span class="place">\u2013</span><span class="who">${esc(pname(r.pi))} <span class="score">sat this one out</span></span></div>`).join('')}</div>
      <div class="grow"></div><div class="actions"><button class="btn amber" data-act="go">Collect Your Stamp</button></div>`);
    app.onclick = e => { if (e.target.closest('[data-act="go"]')) finishEvent(); };
  }
}

/* ================= BARSTOOL BALLOT ================= */
function screenBallot() {
  const B = BALLOTS[game.cur.ballot], b = barById(game.cur.barId);
  const res = game.cur.ballotRes;
  screen(`
    <div class="ev-head with-mc" style="margin-top:8px"><div class="ev-txt"><span class="kicker">While we\u2019re here\u2026</span><h2 style="color:var(--oxblood)">Barstool Ballot</h2></div><div class="ev-mc">${mascotSVG(b.id)}</div></div>
    <div class="card" style="text-align:center;margin:14px 0 10px"><span class="label">${esc(b.bartender.name)} wants to know</span><p class="slab" style="font-size:20px;margin:0;line-height:1.2">${esc(B.q)}</p></div>
    ${res === undefined ? `<p class="type center muted" style="font-size:13px;margin-bottom:8px">Point on three, then tap the winner.</p>${voteGrid(`<button class="choice wide" data-p="skip">Skip this one</button>`)}`
      : `<div class="outcome" style="margin-top:14px">${res === null ? '<p class="type">Skipped. Some questions are better left at the bar.</p>' : `<div class="big">${esc(pname(res))}</div><span class="points-pop">+${BALANCE.ballotPoints} ${esc(pname(res))}</span><p class="muted" style="font-style:italic">Noted for the record.</p>`}</div>`}
    <div class="grow"></div><div class="actions">${res !== undefined ? `${res !== null ? undoLink(game.cur.ballotUndo) : ''}<button class="btn amber" data-act="go">Collect Your Stamp</button>` : ''}</div>`);
  app.onclick = e => {
    const c = e.target.closest('[data-p]');
    if (undoClick(e, game.cur.ballotUndo)) return;
    if (c && res === undefined) {
      game.cur.ballotUndo = JSON.stringify(game);
      if (c.dataset.p === 'skip') game.cur.ballotRes = null;
      else { const w = +c.dataset.p; game.cur.ballotRes = w; award(w, BALANCE.ballotPoints, [B.tag]); game.cur.ballotHl = `asked \u201c${B.q}\u201d, everyone pointed at ${pname(w)}`; }
      save(); screenBallot(); moodKick(c.dataset.p === 'skip' ? 'take' : 'cheer');
    }
    if (e.target.closest('[data-act="go"]')) go('stamp');
  };
}

/* ================= STAMP ================= */
function recordVisit() {
  const c = game.cur;
  if (c.recorded) return;
  const no = game.visits.length + 1;
  award(c.nav, BALANCE.navigatorBonus);
  game.visits.push({
    barId: c.barId, nav: c.nav, no, seed: Math.floor(Math.random() * 1e6), rot: Math.round((Math.random() - .5) * 22),
    pts: c.pts, hl: c.hl, ballotHl: c.ballotHl || '', at: Date.now(),
  });
  c.recorded = true;
  save();
}
function screenStamp() {
  recordVisit();
  const v = game.visits[game.visits.length - 1], b = barById(v.barId);
  const first = !game.cur.stamped;
  const url = stampURL(b, { date: fmtDate(game.date, 'stamp'), no: v.no, seed: v.seed });
  const done = game.visits.length >= game.stops;
  const pts = Object.entries(v.pts || {}).filter(([, p]) => p > 0).sort((a, c) => c[1] - a[1]);
  screen(`
    ${topbar()}
    <div class="ev-head"><span class="kicker">Stop ${v.no} of ${game.stops} \u00b7 navigated by ${esc(pname(v.nav))}</span></div>
    <div class="stamp-page ${first ? 'shake' : ''}" id="spage"><div class="lines"></div><div class="pp-head">VISAS \u00b7 ENTRIES \u00b7 ${esc(TOWN.name.toUpperCase())}</div>
      ${first ? '<div class="ghost-stamp"></div>' : ''}
      <img class="stamp-img ${first ? 'thunk' : ''}" src="${url}" alt="Passport stamp from ${esc(b.name)}" style="--r:${v.rot}deg">
      ${first ? `<div class="splat" style="--c:${b.color}"></div><div class="pow">${burstSVG(['POW!', 'BAM!', 'WHAM!', 'THUNK!'][v.seed % 4])}</div>` : ''}
      <div class="stamp-mc">${mascotSVG(b.id, '', first ? 'take' : 'idle')}</div>
    </div>
    <div class="stamp-meta">
      ${v.hl ? `<p style="font-family:var(--body);font-style:italic;font-size:17px;margin:0 0 4px">${esc(v.hl)}.</p>` : ''}
      <div class="pts-line">${pts.map(([pi, p]) => `<span class="chip">${esc(pname(+pi))} <span class="pts">+${p}</span></span>`).join('')}</div>
    </div>
    <div class="grow"></div>
    <div class="actions">${done ? `<button class="btn oxblood" data-act="go">Is That a Bell? <span class="arrow">\u2192</span></button>` : `<button class="btn" data-act="go">Back to the Map <span class="arrow">\u2192</span></button>`}</div>`);
  if (first) { game.cur.stamped = true; save(); setTimeout(() => buzz(35), T(280)); setTimeout(() => mascotReact($('.stamp-mc'), 'cheer', 2600), T(700)); }
  $('.stamp-mc').onclick = () => mascotReact($('.stamp-mc'), 'wink', 1100);
  app.onclick = e => {
    if (e.target.closest('[data-act="menu"]')) return openMenu();
    if (e.target.closest('[data-act="go"]')) { game.cur = null; game.justStamped = !done; go(done ? 'lastcall' : 'map'); }
  };
}

/* ================= LAST CALL ================= */
function bellSVG() {
  return `<svg class="bell" viewBox="0 0 140 150" aria-hidden="true">
    <path d="M30 10H110" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M70 10V24" stroke="${INK}" stroke-width="5"/>
    <path d="M70 22C46 22 40 44 40 70C40 96 30 108 18 116H122C110 108 100 96 100 70C100 44 94 22 70 22Z" fill="#c9a24a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M52 40C48 52 48 66 48 80" stroke="#f3dc9a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M14 116H126V124H14Z" fill="#9a7a2a" stroke="${INK}" stroke-width="3"/>
    <circle cx="70" cy="134" r="9" fill="${INK}"/>
    <path d="M128 60q8 -6 0 -14M134 72q14 -12 0 -30M12 60q-8 -6 0 -14M6 72q-14 -12 0 -30" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  </svg>`;
}
function screenLastCall() {
  const lastBar = barById(game.visits[game.visits.length - 1].barId);
  screen(`
    ${bellSVG()}
    <h1 class="lc-title">Last Call</h1>
    <div class="prose center" style="margin-top:18px">${FINALE.lastCallLines.map((l, i) => `<p style="animation-delay:${600 + i * 900}ms">${esc(fill(l, { bar: lastBar.name }))}</p>`).join('')}</div>
    <div class="grow"></div>
    <div class="actions"><button class="btn" data-act="go">To the Hoop Bridge <span class="arrow">\u2192</span></button></div>`, 'lastcall');
  setTimeout(() => buzz([20, 120, 20, 120, 20]), T(200));
  app.onclick = e => { if (e.target.closest('[data-act="go"]')) { Keepsake.finalize(game); go('finale'); } };
}
function screenFinale() {
  if (!game.final) Keepsake.finalize(game);
  const f = game.final;
  screen(`
    <div class="scene-wrap" style="margin:-14px -18px 0">${dawnScene()}</div>
    <div class="ev-head" style="margin-top:16px"><span class="kicker">${esc(fmtDate(game.date))} \u00b7 Sunrise</span><h2 style="color:var(--amber-deep)">The Old Hoop Bridge</h2></div>
    <div class="prose" style="margin-top:12px">${f.walk.map((l, i) => `<p style="animation-delay:${400 + i * 1100}ms">${esc(l)}</p>`).join('')}</div>
    <div class="grow"></div>
    <div class="actions"><button class="btn amber" data-act="go">Tally Up the Night <span class="arrow">\u2192</span></button></div>`);
  app.onclick = e => { if (e.target.closest('[data-act="go"]')) go('tally'); };
}
function screenTally() {
  const f = game.final;
  const rows = game.players.map((p, i) => ({ p, i })).sort((a, b) => b.p.score - a.p.score);
  const top = rows[0].p.score;
  screen(`
    <div class="ev-head" style="margin-top:8px"><span class="kicker">The official count</span><h2 style="color:var(--green)">Final Tally</h2></div>
    <div class="tally" style="margin-top:14px">${rows.map((r, k) => `
      <div class="result-row ${r.p.score === top ? 'first' : ''}" style="animation-delay:${k * 160}ms">
        <span class="place">${r.p.score === top ? '\u2605' : k + 1}</span>
        <span class="who">${esc(r.p.name)}${r.p.score === top ? `<br><span class="marshal">Grand Marshal of the Trail</span>` : ''}<br><span style="font-family:var(--body);font-style:italic;font-size:15px;color:var(--ink-soft)">${esc(f.sups[r.i])}</span></span>
        <span class="score" data-count="${r.p.score}">0</span></div>`).join('')}</div>
    <div class="grow"></div>
    <div class="actions"><button class="btn amber" data-act="go">Open Your Passport <span class="arrow">\u2192</span></button></div>`);
  $$('[data-count]').forEach((el, k) => {
    const target = +el.dataset.count, t0 = performance.now() + T(300 + k * 160), dur = T(900);
    const step = now => { const t = Math.max(0, Math.min(1, (now - t0) / dur)); el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))); if (t < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
  app.onclick = e => {
    if (!e.target.closest('[data-act="go"]')) return;
    const trail = Keepsake.toTrail(game);
    db.trails = [trail, ...db.trails.filter(t => t.id !== trail.id)];
    db.current = null; game = null; Store.save(db);
    viewing = trail; render();
  };
}

/* ================= DRAWER OF OLD PASSPORTS ================= */
function screenDrawer() {
  screen(`
    <div class="topbar"><button class="iconbtn" data-act="back" aria-label="Back">\u2190</button><span class="kicker">The Drawer</span><span style="width:42px"></span></div>
    <div class="office-head"><h2>Old Passports</h2><p class="muted" style="font-style:italic">Saved on this device. Tap one to open it.</p></div>
    <div class="menu-list" style="margin-top:14px">${db.trails.map(t => `
      <button class="drawer-item" data-open="${esc(t.id)}"><span class="mini-pp">L.A.T.</span>
        <span style="flex:1;min-width:0"><span class="t">${esc(fmtDate(t.date))}</span><br><span class="d">${esc(listJoin(t.players.map(p => p.name)))}</span><br><span class="d">${t.visits.length} stamps</span></span></button>`).join('')}
    </div>
    ${db.trails.length ? '' : '<p class="center muted" style="margin-top:30px">Nothing in the drawer yet.</p>'}
    <div class="grow"></div><div class="actions"><button class="btn ghost" data-act="back">Close the Drawer</button></div>`);
  app.onclick = e => {
    if (e.target.closest('[data-act="back"]')) return render();
    const o = e.target.closest('[data-open]');
    if (o) { viewing = db.trails.find(t => t.id === o.dataset.open); render(); }
  };
}

/* ---------- back button + screen wake lock ---------- */
function guardHistory() { if (!(history.state && history.state.lat)) history.pushState({ lat: 1 }, ''); }
window.addEventListener('popstate', () => {
  if (viewing) { viewing = null; render(); }
  else if (game && game._draft) { game = null; setupState = null; render(); }
  else if (game) { guardHistory(); if (!sheetRoot.innerHTML) openMenu(); else closeSheet(); }
});
let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && !wakeLock && 'wakeLock' in navigator && document.visibilityState === 'visible') {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (e) { /* not supported or denied; the game works fine without it */ }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && game && !game._draft) keepAwake(true); });

/* ---------- boot ---------- */
window.addEventListener('pagehide', () => { if (game && !game._draft) save(); });
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => render());
window.LAT = { get game() { return game; }, get db() { return db; }, render, Store };
