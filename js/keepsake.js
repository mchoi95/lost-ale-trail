/* The Lost Ale Trail — the keepsake: superlatives, recap, passport book, postcard PNG. */
'use strict';

const Keepsake = (() => {

  /* ---------- superlatives: one per player, never repeated ---------- */
  function superlatives(players) {
    const cand = [];
    players.forEach((p, i) => Object.entries(p.tags || {}).forEach(([t, v]) => { if (TAGS[t]) cand.push({ i, t, v: v + Math.random() * .5 }); }));
    cand.sort((a, b) => b.v - a.v);
    const out = Array(players.length).fill(null), used = {};
    for (const c of cand) {
      if (out[c.i]) continue;
      const k = used[c.t] || 0;
      if (k >= TAGS[c.t].sup.length) continue;
      out[c.i] = TAGS[c.t].sup[k]; used[c.t] = k + 1;
    }
    const fb = shuffle(FALLBACK_SUPERLATIVES);
    return out.map(s => s || fb.pop());
  }

  /* ---------- the closing walk + written recap ---------- */
  function finalize(g) {
    if (g.final) return g.final;
    const P = g.players, n = P.length, names = P.map(p => p.name);
    const sups = superlatives(P);
    const top = Math.max(...P.map(p => p.score));
    const marshals = P.map((p, i) => i).filter(i => P[i].score === top);
    const byTag = t => P.map((p, i) => [i, p.tags[t] || 0]).sort((a, b) => b[1] - a[1])[0][0];
    const a = byTag('rhythm'); let b = Math.floor(Math.random() * n); if (b === a) b = (b + 1) % n;
    const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
    const walk = FINALE.walkLines.map(l => fill(l, { a: names[a], b: names[b], n: words[n] || n }));

    const bars = g.visits.map(v => barById(v.barId).name);
    const date = fmtDate(g.date);
    const recap = [];
    recap.push(pick([
      `On ${date}, ${listJoin(names)} set out from Courthouse Square in Cordial Falls, Kentucky, with one phone, one passport, and no real plan.`,
      `It was ${date} when ${listJoin(names)} turned up in Cordial Falls, Kentucky (${TOWN.population.replace('Pop.', 'population')}), looking for the Lost Ale Trail.`,
      `The night of ${date} found ${listJoin(names)} on the courthouse steps of Cordial Falls, Kentucky, passport in hand and the ${TOWN.river} glinting below.`,
    ]));
    if (g.local !== null && g.local !== undefined && names[g.local]) recap[0] = recap[0].replace(/\.$/, `, with ${names[g.local]}, the group\u2019s resident Kentuckian, swearing they knew every shortcut.`);
    recap.push(`The trail ran ${bars.length} stops. It started at ${bars[0]}, wandered through ${listJoin(bars.slice(1, -1))}, and ended at ${bars[bars.length - 1]}.`);
    const hls = g.visits.map(v => v.hl).filter(Boolean);
    const chosen = hls.length <= 3 ? hls : [hls[0], hls[Math.floor(hls.length / 2)], hls[hls.length - 1]];
    const extra = [];
    const enc = (g.encounters || []).map(e => ENCOUNTERS.find(x => x.id === e.id)).filter(Boolean);
    if (enc.length) extra.push(`Somewhere between bars, ${pick(enc).recap}`);
    const ballots = g.visits.map(v => v.ballotHl).filter(Boolean);
    if (ballots.length) extra.push(cap(pick(ballots)));
    recap.push([...chosen.map(cap), ...extra].map(s => s.replace(/[.!]?$/, '.')).join(' '));
    const mNames = listJoin(marshals.map(i => names[i]));
    recap.push(`${mNames} finished as ${marshals.length > 1 ? 'co-Grand Marshals' : 'Grand Marshal'} of the Trail with ${top} points. ${pick([
      'By sunrise everyone was accounted for, and so were the mules.',
      'Miss Opal wrote every name in her ledger. She will remember.',
      'Somewhere, Sir Reginald the possum is telling this story better.',
      'The Miss Cordial still has not left the dock. Neither, in spirit, have they.',
      'The cave, when asked, said it was a wonderful night.',
    ])}`);
    g.final = { sups, walk, recap, marshals, top };
    return g.final;
  }
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;

  function toTrail(g) {
    finalize(g);
    return { id: g.id, v: 1, date: g.date, created: g.created, finishedAt: Date.now(), stops: g.stops,
      players: g.players.map(p => ({ name: p.name, score: p.score, tags: p.tags, memory: p.memory || '' })),
      visits: g.visits, encounters: g.encounters || [], final: g.final, local: g.local ?? null };
  }

  /* ---------- the passport book ---------- */
  function book(trail, { onBack, onChange }) {
    const F = trail.final, P = trail.players;
    const order = P.map((p, i) => i).sort((a, b) => P[b].score - P[a].score);
    const stampPages = [];
    for (let i = 0; i < Math.max(1, trail.visits.length); i += 4) stampPages.push(trail.visits.slice(i, i + 4));
    let pageNo = 0;
    const pg = (inner, cls = '') => `<div class="page"><div class="page-inner ${cls}">${inner}<span class="page-no">${++pageNo}</span></div></div>`;
    const mrz = ('P<CORDIALBEND<<' + P.map(p => p.name.toUpperCase().replace(/[^A-Z]/g, '')).join('<') + '<'.repeat(44)).slice(0, 44) + '\n' + ('LAT' + trail.date.replace(/-/g, '') + 'KY' + trail.visits.length + 'STAMPS' + '<'.repeat(44)).slice(0, 44);

    const pages = [];
    pages.push(`<div class="page"><div class="passport-cover">
        <div class="foil pc-title">PASSPORT</div>
        <div><svg width="116" height="116" viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#e3c27a"><circle cx="60" cy="60" r="56" stroke-width="3"/><circle cx="60" cy="60" r="47" stroke-width="1.2"/></g>
          ${Array.from({ length: 15 }, (_, i) => { const a = -Math.PI / 2 + (i - 7) * .2; return `<path d="${G.star(60 + Math.cos(a + Math.PI) * 51.5, 60 + Math.sin(a + Math.PI) * 51.5, 2.6, 1.1)}" fill="#e3c27a" transform="rotate(180 60 60)"/>`; }).join('')}
          ${KY.horseSVG('stand', 18, 84, .82, '#e3c27a')}<path d="M24 86H100" stroke="#e3c27a" stroke-width="2"/>
          <text x="60" y="100" text-anchor="middle" font-family="Special Elite" font-size="8" fill="#e3c27a" letter-spacing="1.5">COMMONWEALTH</text></svg></div>
        <div><div class="foil pc-sub">The Lost<br>Ale Trail</div><div class="foil pc-meta" style="margin-top:10px">CORDIAL FALLS \u00b7 KENTUCKY</div></div>
        <div class="foil pc-meta">${esc(fmtDate(trail.date))}</div>
        <div class="foil type" style="font-size:12px;opacity:.75">swipe to turn the page \u2192</div>
      </div></div>`);
    pages.push(pg(`<span class="kicker">Bearers of this passport</span><h3 style="margin-top:4px">The Travelers</h3>
      <div class="ident">${order.map((i, k) => `<div class="ident-row"><span class="seal">${k + 1}</span>
        <div><div class="nm">${esc(P[i].name)}</div>${F.marshals.includes(i) ? '<span class="marshal">Grand Marshal</span> ' : ''}${trail.local === i ? '<span class="marshal" style="background:var(--green)">Local Guide</span>' : ''}</div>
        <span class="pt">${P[i].score}<span class="type" style="font-size:11px"> pts</span></span></div>`).join('')}</div>
      <p class="type muted" style="font-size:13px;margin-top:14px">Issued at Courthouse Square, ${esc(fmtDate(trail.date))}. Valid for one night and every retelling after.</p>
      <div class="mrz">${esc(mrz).replace('\n', '<br>')}</div>`, 'guilloche'));
    stampPages.forEach((vs, k) => {
      const slots = vs.concat(Array(Math.max(0, (k === stampPages.length - 1 ? Math.min(4, vs.length + (vs.length % 2)) : 4) - vs.length)).fill(null));
      pages.push(pg(`<span class="kicker">Visas & Entries${stampPages.length > 1 ? ` \u00b7 ${k + 1} of ${stampPages.length}` : ''}</span>
        <div class="stamp-grid">${slots.map(v => {
          if (!v) return `<div class="stamp-cell empty"><div class="ph">room for<br>next time</div></div>`;
          const b = barById(v.barId);
          return `<div class="stamp-cell" style="transform:translate(${(v.seed % 11) - 5}px, ${(v.seed % 7) - 3}px)">
            <img src="${stampURL(b, { date: fmtDate(trail.date, 'stamp'), no: v.no, seed: v.seed })}" alt="Stamp: ${esc(b.name)}" style="transform:rotate(${v.rot}deg)">
            <div class="sticker" style="--t:${(v.seed % 17) - 8}deg">${mascotSVG(b.id, 'still-mc')}</div>
            <div class="cap">No. ${v.no} \u00b7 ${esc(P[v.nav]?.name || '')}\u2019s pick</div></div>`;
        }).join('')}</div>`));
    });
    pages.push(pg(`<span class="kicker">Honors & Distinctions</span><h3 style="margin-top:4px">Superlatives</h3>
      <div style="margin-top:8px">${P.map((p, i) => `<div class="sup-card"><span class="ribbon">${iconSVG('ribbon', F.marshals.includes(i) ? OXBLOOD : AMBER, 40)}</span>
        <div><div class="nm">${esc(p.name)}</div><div class="tt">${esc(F.sups[i])}</div></div></div>`).join('')}</div>`));
    pages.push(pg(`<span class="kicker">A dispatch from Cordial Falls</span><h3 style="margin-top:4px">The Night, Recapped</h3>
      <div class="recap" style="margin-top:14px">${F.recap.map(p => `<p>${esc(p)}</p>`).join('')}</div>`));
    pages.push(pg(`<span class="kicker">In your own words</span><h3 style="margin-top:4px">Write a Memory</h3>
      <p class="muted center" style="font-style:italic;font-size:16px;margin-top:6px">One line or ten. It stays on this phone, tucked in the passport.</p>
      ${P.map((p, i) => `<div class="memory"><label for="mem-${i}">${esc(p.name)} remembers\u2026 <span class="saved-tick" id="tick-${i}">saved \u2713</span></label>
        <textarea id="mem-${i}" data-i="${i}" maxlength="600" placeholder="the part where\u2026">${esc(p.memory)}</textarea></div>`).join('')}`));
    pages.push(pg(`<span class="kicker">Wish you were here</span><h3 style="margin-top:4px">The Postcard</h3>
      <p class="muted center" style="font-style:italic;font-size:16px;margin-top:6px">A picture postcard of the night, made from your stamps and names. Share it with the group.</p>
      <img class="postcard-preview" id="pc-img" alt="Postcard preview" hidden>
      <div class="menu-list" style="margin-top:12px">
        <button class="btn amber" id="pc-make">Print the Postcard</button>
        <button class="btn" id="pc-share" hidden>Share Postcard</button>
        <a class="btn ghost" id="pc-dl" hidden download="lost-ale-trail-${esc(trail.date)}.png">Download PNG</a>
      </div>`));

    app.innerHTML = `<section class="screen book-screen">
      <div class="book-top"><button class="iconbtn" data-act="back" aria-label="Back to the cover">\u2190</button><span class="kicker">Your Passport</span><span style="width:42px"></span></div>
      <div class="pages" id="pages">${pages.join('')}</div>
      <div class="book-dots" id="dots">${pages.map((_, i) => `<button aria-label="Page ${i + 1}" data-p="${i}" class="${i ? '' : 'on'}"></button>`).join('')}</div>
    </section>`;
    const pagesEl = $('#pages'), dots = $$('#dots button');
    pagesEl.addEventListener('scroll', () => {
      const i = Math.round(pagesEl.scrollLeft / pagesEl.clientWidth);
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
    }, { passive: true });
    let memTimer = null;
    app.oninput = e => {
      const t = e.target.closest('textarea[data-i]'); if (!t) return;
      const i = +t.dataset.i; trail.players[i].memory = t.value;
      clearTimeout(memTimer);
      memTimer = setTimeout(() => { if (onChange(trail)) { const k = $('#tick-' + i); k.classList.add('on'); setTimeout(() => k.classList.remove('on'), 1200); } }, 400);
    };
    app.onkeydown = null;
    let blobURL = null, blob = null;
    app.onclick = async e => {
      if (e.target.closest('[data-act="back"]')) { clearTimeout(memTimer); onChange(trail); return onBack(); }
      const d = e.target.closest('[data-p]');
      if (d) pagesEl.scrollTo({ left: +d.dataset.p * pagesEl.clientWidth, behavior: 'smooth' });
      if (e.target.closest('#pc-make')) {
        const btn = $('#pc-make'); btn.textContent = 'Inking\u2026'; btn.disabled = true;
        try {
          const cv = await postcard(trail);
          blob = await new Promise(r => cv.toBlob(r, 'image/png'));
          if (blobURL) URL.revokeObjectURL(blobURL);
          blobURL = URL.createObjectURL(blob);
          const img = $('#pc-img'); img.src = blobURL; img.hidden = false;
          const dl = $('#pc-dl'); dl.href = blobURL; dl.hidden = false;
          const file = new File([blob], `lost-ale-trail-${trail.date}.png`, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) $('#pc-share').hidden = false;
          btn.textContent = 'Print It Again'; btn.disabled = false; btn.classList.remove('amber'); btn.classList.add('ghost');
        } catch (err) { btn.textContent = 'Print the Postcard'; btn.disabled = false; toast('The press jammed. Try again?'); console.error(err); }
      }
      if (e.target.closest('#pc-share') && blob) {
        const file = new File([blob], `lost-ale-trail-${trail.date}.png`, { type: 'image/png' });
        try { await navigator.share({ files: [file], title: 'The Lost Ale Trail', text: `Greetings from Cordial Falls \u00b7 ${fmtDate(trail.date)}` }); }
        catch (err) { /* user closed the share sheet */ }
      }
    };
  }

  /* ---------- postcard (1800×1200 PNG) ---------- */
  async function postcard(trail) {
    if (document.fonts) await Promise.all(['40px Rye', '40px "Alfa Slab One"', '40px "Special Elite"', '40px "IM Fell English"', 'italic 40px "IM Fell English"'].map(f => document.fonts.load(f)));
    const W = 1800, H = 1200, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    const R = rng(trail.visits.reduce((a, v) => a + v.seed, 7));
    // paper
    c.fillStyle = '#f3e7cf'; c.fillRect(0, 0, W, H);
    const vg = c.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, W * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(120,80,30,.28)');
    c.fillStyle = vg; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${90 + R() * 40},${60 + R() * 30},${20 + R() * 20},${R() * .12})`; c.fillRect(R() * W, R() * H, 1 + R() * 2, 1 + R() * 2); }
    for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(120,90,40,${.05 + R() * .07})`; c.lineWidth = 1; c.beginPath(); const x = R() * W, y = R() * H; c.moveTo(x, y); c.quadraticCurveTo(x + R() * 40, y + R() * 10, x + 30 + R() * 60, y + (R() - .5) * 14); c.stroke(); }
    // borders
    c.strokeStyle = INK; c.lineWidth = 8; c.strokeRect(34, 34, W - 68, H - 68);
    c.lineWidth = 2; c.strokeRect(54, 54, W - 108, H - 108);
    // headline
    c.fillStyle = '#9a5a1c'; c.font = 'italic 76px "IM Fell English"'; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    c.fillText('Greetings from', 110, 190);
    let fs = 200; c.font = `${fs}px Rye`; while (c.measureText('CORDIAL FALLS').width > 1150 && fs > 80) { fs -= 4; c.font = `${fs}px Rye`; }
    c.fillStyle = INK; c.fillText('CORDIAL FALLS', 110 + 9, 372 + 9);
    c.fillStyle = '#e3a95a'; c.fillText('CORDIAL FALLS', 110 + 4, 372 + 4);
    c.fillStyle = OXBLOOD; c.fillText('CORDIAL FALLS', 110, 372);
    c.fillStyle = GREEN; c.font = '46px "Alfa Slab One"';
    spaced(c, 'KENTUCKY', 116, 448, 22);
    c.fillStyle = INK; c.font = '30px "Special Elite"';
    c.fillText(`The Lost Ale Trail \u00b7 ${fmtDate(trail.date)}`, 118, 506);
    // postage stamp + postmark
    postage(c, 1490, 80, 220, 260);
    postmark(c, 1410, 230, 104, fmtDate(trail.date, 'stamp'));
    // stamps collage
    const vs = trail.visits, cols = vs.length > 6 ? 3 : vs.length > 4 ? 3 : 2;
    const rows = Math.ceil(vs.length / cols), areaX = 990, areaY = 400, areaW = 750, areaH = 670;
    const cell = Math.min(areaW / cols, areaH / rows), sz = Math.min(340, cell * 1.18);
    c.save(); c.globalCompositeOperation = 'multiply';
    vs.forEach((v, k) => {
      const col = k % cols, row = Math.floor(k / cols), inRow = Math.min(cols, vs.length - row * cols);
      const cx = areaX + (areaW - inRow * cell) / 2 + cell * (col + .5) + (R() - .5) * 26, cy = areaY + (areaH - rows * cell) / 2 + cell * (row + .5) + (R() - .5) * 22;
      const st = renderStamp(barById(v.barId), { date: fmtDate(trail.date, 'stamp'), no: v.no, seed: v.seed }, 340);
      c.save(); c.translate(cx, cy); c.rotate(v.rot * Math.PI / 180); c.globalAlpha = .9; c.drawImage(st, -sz / 2, -sz / 2, sz, sz); c.restore();
    });
    c.restore();
    // a parade of mascots from the night: first stop, a middle one, and the last
    const pick2 = [...new Set([0, vs.length - 1])].map(k => vs[k].barId);
    const imgs = await Promise.all(pick2.map(mascotImage));
    const mw = 220, gap = 10, totalW = imgs.length * mw + (imgs.length - 1) * gap, mx0 = 790 - totalW / 2;
    imgs.forEach((im, k) => { if (!im) return; c.save(); c.translate(mx0 + k * (mw + gap) + mw / 2, 1100); c.rotate((k ? 5 : -5) * Math.PI / 180); c.drawImage(im, -mw / 2, -mw * 1.11, mw, mw * 1.11); c.restore(); });
    // travelers
    const P = trail.players, F = trail.final;
    c.fillStyle = INK; c.font = '26px "Special Elite"'; spaced(c, 'THE TRAVELERS', 116, 588, 6);
    c.fillRect(116, 602, 300, 3);
    const lineH = Math.min(104, 470 / P.length), nameF = Math.min(40, lineH * .44), supF = Math.min(30, lineH * .34);
    P.forEach((p, i) => {
      const y = 660 + i * lineH;
      c.fillStyle = INK; c.font = `${nameF}px "Alfa Slab One"`;
      fitLeft(c, p.name + (F.marshals.includes(i) ? '  \u2605' : ''), 116, y, 560);
      c.fillStyle = OXBLOOD; c.font = `italic ${supF}px "IM Fell English"`;
      fitLeft(c, F.sups[i], 116, y + supF * 1.15, 560);
    });
    // footer
    c.fillStyle = INK; c.font = '22px "Special Elite"'; c.textAlign = 'right';
    c.fillText(`${trail.visits.length} stops \u00b7 ${P.length} travelers \u00b7 ${TOWN.population} \u00b7 \u201c${TOWN.motto}\u201d`, W - 80, H - 76);
    c.textAlign = 'left';
    return cv;
  }
  function mascotImage(id) {
    const svg = mascotSVG(id, '', 'idle', 'xmlns="http://www.w3.org/2000/svg" width="400" height="444"')
      .replace('<ellipse class="mc-shadow"', '<style>.mc-ko,.mc-m-o,.mc-m-open,.mc-spark{opacity:0}</style><ellipse class="mc-shadow"');
    return new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  }
  function spaced(c, text, x, y, sp) { for (const ch of text) { c.fillText(ch, x, y); x += c.measureText(ch).width + sp; } }
  function fitLeft(c, text, x, y, maxW) {
    let t = text; while (c.measureText(t).width > maxW && t.length > 4) t = t.slice(0, -2) + '\u2026';
    c.fillText(t, x, y);
  }
  function postage(c, x, y, w, h) {
    c.save();
    c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 10; c.shadowOffsetX = 4; c.shadowOffsetY = 5;
    c.fillStyle = '#fbf4e4'; c.beginPath();
    const r = 9;
    c.rect(x, y, w, h); c.fill(); c.restore();
    c.save(); c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i <= w; i += 22) { c.beginPath(); c.arc(x + i, y, r, 0, Math.PI * 2); c.arc(x + i, y + h, r, 0, Math.PI * 2); c.fill(); }
    for (let i = 0; i <= h; i += 22) { c.beginPath(); c.arc(x, y + i, r, 0, Math.PI * 2); c.arc(x + w, y + i, r, 0, Math.PI * 2); c.fill(); }
    c.restore();
    // redraw paper behind punched holes
    c.save(); c.globalCompositeOperation = 'destination-over'; c.fillStyle = '#f3e7cf'; c.fillRect(x - 20, y - 20, w + 40, h + 40); c.restore();
    const ix = x + 18, iy = y + 18, iw = w - 36, ih = h - 36;
    const g = c.createLinearGradient(0, iy, 0, iy + ih); g.addColorStop(0, '#e9b872'); g.addColorStop(1, '#f3dcae');
    c.fillStyle = g; c.fillRect(ix, iy, iw, ih);
    c.fillStyle = '#f6dfa8'; c.beginPath(); c.arc(ix + iw / 2, iy + ih * .58, 40, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#4f7a5a'; c.beginPath(); c.moveTo(ix, iy + ih * .62); c.quadraticCurveTo(ix + iw * .5, iy + ih * .45, ix + iw, iy + ih * .64); c.lineTo(ix + iw, iy + ih); c.lineTo(ix, iy + ih); c.fill();
    c.fillStyle = '#9fbcae'; c.beginPath(); c.moveTo(ix + iw * .42, iy + ih); c.quadraticCurveTo(ix + iw * .5, iy + ih * .8, ix + iw * .55, iy + ih * .64); c.lineTo(ix + iw * .6, iy + ih * .64); c.quadraticCurveTo(ix + iw * .62, iy + ih * .82, ix + iw * .7, iy + ih); c.fill();
    c.save(); c.translate(ix + iw * .18, iy + ih * .5); c.scale(1.3, 1.3); c.fillStyle = INK; c.fill(new Path2D(KY.horse.run)); c.restore();
    c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(ix, iy, iw, ih);
    c.fillStyle = INK; c.font = '30px "Alfa Slab One"'; c.textAlign = 'left'; c.fillText('5\u00a2', ix + 10, iy + 36);
    c.font = '15px "Special Elite"'; c.textAlign = 'center'; c.fillText('CORDIAL FALLS KY', ix + iw / 2, iy + ih - 10); c.textAlign = 'left';
  }
  function postmark(c, cx, cy, r, date) {
    c.save(); c.strokeStyle = 'rgba(43,33,24,.78)'; c.fillStyle = 'rgba(43,33,24,.78)'; c.lineWidth = 4;
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, r - 14, 0, Math.PI * 2); c.stroke();
    arcText(c, 'CORDIAL FALLS \u00b7 KY', cx, cy, r - 30, -Math.PI / 2, true, Math.PI * .9, 22, TYPE);
    arcText(c, 'LOST ALE TRAIL', cx, cy, r - 30, Math.PI / 2, false, Math.PI * .8, 20, TYPE);
    c.font = '24px "Special Elite"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(date, cx, cy);
    c.lineWidth = 4;
    for (let k = 0; k < 5; k++) { c.beginPath(); const y = cy - 52 + k * 26, x0 = cx + r * .55; c.moveTo(x0, y); for (let x = 0; x <= 250; x += 10) c.lineTo(x0 + x, y + Math.sin(x / 22) * 9); c.stroke(); }
    c.restore();
    c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  }

  return { finalize, toTrail, book, postcard, superlatives };
})();
