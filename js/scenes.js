/* The Lost Ale Trail — storefront scenes, one per bar. viewBox 360×200, ground at y=170.
   `night` runs 0 (dusk) → 1 (deep night) so the sky darkens as the trail goes on. */
'use strict';

function skyColors(night) {
  const stops = [
    [0, ['#e9b872', '#f3dcae']],
    [.45, ['#6d6a5a', '#c99a62']],
    [1, ['#1d2b2a', '#3e4a3c']],
  ];
  let a = stops[0], b = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i++) if (night >= stops[i][0] && night <= stops[i + 1][0]) { a = stops[i]; b = stops[i + 1]; }
  const t = (night - a[0]) / ((b[0] - a[0]) || 1);
  const mix = (x, y) => {
    const p = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16));
    const A = p(x), B = p(y);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  };
  return [mix(a[1][0], b[1][0]), mix(a[1][1], b[1][1])];
}

/* River-city skyline behind every bar: towers, a neon star, and the Hoop Bridge over the water. */
function cityBackdrop(R, night, water) {
  let s = KY.hills(150, '#a9bdb0', 10, Math.floor(R() * 1e4));
  const lit = night > .3;
  let x = -6;
  while (x < 366) {
    const w = 14 + R() * 18, h = 18 + R() * 34, y = 158 - h;
    const fill = ['#8fa8a4', '#9fb3a2', '#b4a58c', '#8f9fa8'][Math.floor(R() * 4)];
    s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${fill}" stroke="${INK}" stroke-width="1" opacity=".9"/>`;
    for (let wy = y + 5; wy < 152; wy += 7) for (let wx = x + 3; wx < x + w - 4; wx += 6) if (R() < (lit ? .55 : .3)) s += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="2.6" height="3" fill="${lit ? '#ffd96a' : '#5f716c'}" opacity="${lit ? .95 : .5}"/>`;
    if (R() < .18) s += `<path d="M${(x + w / 2).toFixed(1)} ${y.toFixed(1)}v-9" stroke="${INK}" stroke-width="1"/>`;
    x += w - 1 + R() * 6;
  }
  if (water) {
    const cols = ['#d63a2f', '#f3b229', '#3c9aa3', '#f08ca0'];
    s += `<path d="M-4 136H364" stroke="${INK}" stroke-width="2.2"/>`;
    for (let k = 0; k < 6; k++) { const x0 = -4 + k * 62; s += `<path d="M${x0} 136Q${x0 + 31} 112 ${x0 + 62} 136" fill="none" stroke="${INK}" stroke-width="1.8"/>`; for (let j = 1; j < 6; j++) { const t = j / 6, px = x0 + 62 * t, py = 136 - 24 * 4 * t * (1 - t) * .5 * 2; s += `<circle cx="${px.toFixed(1)}" cy="${(py + 1).toFixed(1)}" r="1.8" fill="${cols[(k + j) % 4]}" ${lit ? 'filter="url(#sc-glow)"' : ''}/>`; } }
  }
  if (night > .05) s += `<rect y="96" width="360" height="76" fill="#1d2b2a" opacity="${(night * .35).toFixed(2)}"/>`;
  return s;
}
/* Retro ad sunburst behind the building. */
function sceneRays(night) {
  let s = '';
  for (let i = 0; i < 18; i++) { const a0 = i / 18 * Math.PI * 2, a1 = a0 + Math.PI / 18; s += `M180 150L${(180 + Math.cos(a0) * 420).toFixed(0)} ${(150 + Math.sin(a0) * 420).toFixed(0)}L${(180 + Math.cos(a1) * 420).toFixed(0)} ${(150 + Math.sin(a1) * 420).toFixed(0)}Z`; }
  return `<path class="sc-rays" d="${s}" fill="${night > .5 ? '#f3dcae' : '#fff3dc'}" opacity="${night > .5 ? .07 : .3}"/>`;
}

function sceneFrame(inner, night, seed, opts = {}) {
  const R = rng(seed);
  const [top, bot] = skyColors(night);
  let stars = '';
  if (night > .35) for (let i = 0; i < 26; i++) {
    const x = R() * 360, y = R() * 110, r = R() * 1.1 + .3;
    stars += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#f3e7cf" opacity="${(Math.min(1, (night - .35) * 2) * (.4 + R() * .6)).toFixed(2)}"/>`;
  }
  const moonX = 34 + night * 40, moonY = 44 - night * 14;
  const moon = night > .2 ? `<circle cx="${moonX}" cy="${moonY}" r="11" fill="#f6ead0" opacity="${Math.min(1, night * 1.6)}"/><circle cx="${moonX + 5}" cy="${moonY - 3}" r="10" fill="${top}" opacity="${Math.min(1, night * 1.6)}"/>`
    : `<circle cx="300" cy="${118 + night * 60}" r="22" fill="#f6d79a" opacity=".85"/>`;
  const ground = opts.water ? '' : `<path d="M0 170 ${Array.from({ length: 19 }, (_, i) => `L${i * 20} ${170 + (R() - .5) * 2}`).join(' ')} L360 170 V200 H0Z" fill="#c9b48a"/><path d="M0 171 H360" stroke="${INK}" stroke-width="1.4" opacity=".7"/>`;
  return `<svg class="scene" viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sc-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient>
      <pattern id="sc-dots" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="${INK}" opacity=".18"/></pattern>
      <pattern id="sc-brick" width="12" height="8" patternUnits="userSpaceOnUse"><path d="M0 0H12M0 4H12M6 0V4M0 4V8M12 4V8" stroke="${INK}" stroke-width=".5" opacity=".35"/></pattern>
      <pattern id="sc-plank" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0V8" stroke="${INK}" stroke-width=".6" opacity=".35"/></pattern>
      <pattern id="sc-strata" width="40" height="9" patternUnits="userSpaceOnUse"><path d="M0 6Q10 3 20 6T40 6" stroke="${INK}" stroke-width=".6" fill="none" opacity=".35"/></pattern>
      <filter id="sc-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <rect width="360" height="200" fill="url(#sc-sky)"/>${sceneRays(night)}${stars}${moon}
    ${cityBackdrop(R, night, opts.water)}
    ${ground}${inner}
    <rect width="360" height="200" fill="url(#sc-dots)"/>
  </svg>`;
}

const ST = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const st = w => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const signBoard = (x, y, w, h, text, fill = PAPER, color = INK, size = 13, font = 'Rye') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}" ${ST}/><text x="${x + w / 2}" y="${y + h / 2 + size * .36}" text-anchor="middle" font-family="${font}" font-size="${size}" fill="${color}" textLength="${Math.min(w - 10, text.length * size * .62)}" lengthAdjust="spacingAndGlyphs">${text}</text>`;
const lit = (night) => night > .3 ? '#f2c66b' : '#e8d3a0';

const SCENES = {
  filly(n) {
    const w = lit(n);
    return `
      ${KY.horseSVG('graze', 22, 171, .34, '#8a4b1f')}${KY.fence(6, 172, 100, 172, 26, 24, INK, 1.6)}
      <path d="M108 170V96L122 64L180 44L238 64L252 96V170Z" fill="#a3362a" ${ST}/>
      <path d="M108 170V96L122 64L180 44L238 64L252 96V170Z" fill="url(#sc-plank)"/>
      <path d="M98 98L122 62L180 40L238 62L262 98" fill="none" ${st(3)}/>
      <rect x="160" y="62" width="40" height="30" fill="${w}" ${ST}/>${iconUse('trophy', '#a3362a', 180, 77, 22)}
      <rect x="146" y="120" width="68" height="50" fill="#7a2a20" ${ST}/><path d="M146 120L214 170M214 120L146 170M180 120V170" ${st(2)}/>
      <rect x="120" y="128" width="16" height="18" fill="${w}" ${ST}/><rect x="224" y="128" width="16" height="18" fill="${w}" ${ST}/>
      ${signBoard(124, 98, 112, 18, 'THE WOBBLY FILLY', PAPER, '#a3362a', 12)}
      <g transform="translate(276 128) rotate(4)"><rect width="44" height="34" fill="#25302a" ${ST}/><text x="22" y="14" text-anchor="middle" font-family="Special Elite" font-size="8" fill="#f3e7cf">TONIGHT</text><text x="22" y="26" text-anchor="middle" font-family="Special Elite" font-size="9" fill="#f3e7cf">ODDS 3-1</text><path d="M8 34L4 44M36 34L40 44" ${st(2)}/></g>`;
  },
  lantern(n) {
    let lanterns = '';
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + i / 6 * Math.PI, x = 180 + Math.cos(a) * 64, y = 150 + Math.sin(a) * 74;
      lanterns += `<path d="M${x} ${y - 9}V${y - 4}" ${st(1)}/><circle cx="${x}" cy="${y}" r="4.2" fill="#f2b84b" filter="url(#sc-glow)"/><rect x="${x - 3}" y="${y - 5}" width="6" height="2" fill="${INK}"/>`;
    }
    return `
      <path d="M0 60 Q40 40 90 52 Q140 30 190 42 Q250 26 300 46 Q340 40 360 56 V172 H0Z" fill="#d9ccb0" ${ST}/>
      <path d="M0 60 Q40 40 90 52 Q140 30 190 42 Q250 26 300 46 Q340 40 360 56 V172 H0Z" fill="url(#sc-strata)"/>
      <path d="M20 40 Q30 30 40 40M300 36 Q312 26 322 38" fill="none" ${st(1.2)} stroke="${GREEN}"/>
      <path d="M110 172V120A70 70 0 0 1 250 120V172Z" fill="#2b2118"/>
      <path d="M126 172V124A54 54 0 0 1 234 124V172Z" fill="#4a3624"/>
      <rect x="160" y="118" width="40" height="54" fill="#8a5a2b" ${ST}/><rect x="166" y="124" width="28" height="20" fill="#f2c66b"/><circle cx="194" cy="150" r="2" fill="${INK}"/>
      ${lanterns}
      <path d="M140 62V74M220 62V74" ${st(1.2)}/>${signBoard(124, 72, 112, 20, 'LIMESTONE & LANTERN', '#8a5a2b', PAPER, 11)}
      <path d="M40 172L46 150L52 172M300 172L308 144L316 172" fill="#b9ab8c" ${ST}/>`;
  },
  paddle(n) {
    let spokes = '';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; spokes += `<path d="M300 132L${300 + Math.cos(a) * 28} ${132 + Math.sin(a) * 28}" ${st(1.6)}/>`; }
    return `
      <rect y="160" width="360" height="40" fill="#5b7f78"/><path d="M0 164Q20 160 40 164T80 164T120 164T160 164T200 164T240 164T280 164T320 164T360 164" fill="none" stroke="${PAPER}" stroke-width="1" opacity=".6"/>
      <path d="M10 186Q30 182 50 186T90 186M200 192Q220 188 240 192T280 192" fill="none" stroke="${PAPER}" stroke-width="1" opacity=".5"/>
      <rect x="18" y="140" width="8" height="40" fill="#8a5a2b" ${ST}/><rect x="40" y="144" width="8" height="36" fill="#8a5a2b" ${ST}/><path d="M22 150Q60 160 70 150" fill="none" ${st(1.4)}/>
      <path d="M60 140H290L280 164Q170 172 70 164Z" fill="#f3e7cf" ${ST}/><text x="160" y="157" text-anchor="middle" font-family="Alfa Slab One" font-size="11" fill="#1f4a5a">MISS CORDIAL</text>
      <rect x="80" y="112" width="190" height="28" fill="#f7efdc" ${ST}/>${Array.from({ length: 9 }, (_, i) => `<rect x="${90 + i * 20}" y="118" width="10" height="14" fill="${lit(n)}" ${st(1)}/>`).join('')}
      <path d="M74 112H276" ${st(2.4)}/><path d="M74 104H276M74 104V112M276 104V112${Array.from({ length: 12 }, (_, i) => `M${84 + i * 17} 104V112`).join('')}" ${st(1)} fill="none"/>
      <rect x="110" y="88" width="130" height="16" fill="#f7efdc" ${ST}/>
      ${signBoard(118, 64, 114, 20, 'PADDLEWHEEL PARLOR', '#1f4a5a', '#f3e7cf', 11)}
      <rect x="128" y="30" width="10" height="34" fill="#2b2118"/><path d="M124 30H142L138 24H128Z" fill="#c9a24a" ${ST}/>
      <rect x="212" y="30" width="10" height="34" fill="#2b2118"/><path d="M208 30H226L222 24H212Z" fill="#c9a24a" ${ST}/>
      <circle cx="300" cy="132" r="28" fill="#a3362a" ${ST}/><circle cx="300" cy="132" r="21" fill="none" ${st(1.2)}/>${spokes}<circle cx="300" cy="132" r="4" fill="${INK}"/>`;
  },
  fox(n) {
    let bulbs = '';
    for (let i = 0; i < 13; i++) bulbs += `<circle cx="${122 + i * 9.6}" cy="108" r="2.4" fill="${n > .3 ? '#ffd27a' : '#f3e7cf'}" ${n > .3 ? 'filter="url(#sc-glow)"' : ''} ${st(.6)}/>`;
    return `
      <rect x="96" y="56" width="168" height="114" fill="#b8651b" ${ST}/><rect x="96" y="56" width="168" height="114" fill="url(#sc-brick)"/>
      <path d="M90 56H270V48H90Z" fill="#7a3b22" ${ST}/>
      <path d="M110 70h24v28h-24zM226 70h24v28h-24z" fill="${lit(n)}" ${ST}/><path d="M122 70v28M238 70v28" ${st(1)}/>
      <path d="M116 104L180 92L244 104V114H116Z" fill="#2f5d46" ${ST}/>${bulbs}
      <text x="180" y="105" text-anchor="middle" font-family="Rye" font-size="9.5" fill="#f3e7cf">THE FIDDLEHEAD FOX</text>
      <rect x="160" y="124" width="40" height="46" fill="#5a2a18" ${ST}/><circle cx="192" cy="148" r="2" fill="#c9a24a"/>
      <rect x="116" y="124" width="34" height="30" fill="#f3e7cf" ${ST}/><text x="133" y="134" text-anchor="middle" font-family="Special Elite" font-size="6" fill="${INK}">TONIGHT</text><text x="133" y="143" text-anchor="middle" font-family="Special Elite" font-size="5.2" fill="${INK}">WHOEVER</text><text x="133" y="150" text-anchor="middle" font-family="Special Elite" font-size="5.2" fill="${INK}">SHOWS UP</text>
      ${iconUse('fiddle', '#7a3b22', 228, 140, 26)}
      ${iconUse('note', INK, 60, 70, 18)}${iconUse('note', INK, 300, 52, 14)}${iconUse('note', INK, 316, 92, 20)}`;
  },
  still(n) {
    let win = '';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) win += `<rect x="${124 + c * 20}" y="${44 + r * 22}" width="8" height="10" fill="${(r + c) % 3 ? lit(n) : '#3e4a3c'}" ${st(1)}/>`;
    return `
      <path d="M112 170V30L180 14L248 30V170Z" fill="#7d8a78" ${ST}/><path d="M112 30L180 14L248 30" fill="none" ${st(3)}/>
      ${Array.from({ length: 13 }, (_, i) => `<path d="M${118 + i * 10} 30V170" stroke="${INK}" stroke-width=".5" opacity=".35"/>`).join('')}
      ${win}
      <rect x="120" y="134" width="120" height="16" fill="#f3e7cf" ${ST}/><text x="180" y="146" text-anchor="middle" font-family="Rye" font-size="12" fill="#8a4b1f">THE COPPER STILL</text>
      <rect x="166" y="152" width="28" height="18" fill="#4a3624" ${ST}/>
      ${[[44, 158], [70, 158], [57, 136]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="12" fill="#8a4b1f" ${ST}/><path d="M${x - 13} ${y - 4}H${x + 13}M${x - 13} ${y + 4}H${x + 13}" ${st(1.2)}/>`).join('')}
      <path d="M282 170V138Q282 112 302 112Q322 112 322 138V170Z" fill="#c27a2c" ${ST}/><path d="M302 112V96Q302 90 310 90H336V110" fill="none" ${st(3)} stroke="#8a4b1f"/><path d="M302 112V96Q302 90 310 90H336V110" fill="none" ${st(1)}/>
      <path d="M288 148H316" ${st(1)}/>`;
  },
  porch(n) {
    let bulbs = '', ff = '';
    for (let i = 0; i <= 12; i++) { const x = 70 + i * 18.3, y = 92 + Math.sin(i / 12 * Math.PI) * 10 + (i % 2) * 2; bulbs += `<circle cx="${x}" cy="${y + 4}" r="2.6" fill="${n > .3 ? '#ffd98a' : '#f6eccf'}" ${n > .3 ? 'filter="url(#sc-glow)"' : ''} ${st(.6)}/>`; }
    const R = rng(915); for (let i = 0; i < (n > .3 ? 14 : 5); i++) ff += `<circle cx="${(R() * 360).toFixed(0)}" cy="${(60 + R() * 100).toFixed(0)}" r="1.8" fill="#ffe27a" filter="url(#sc-glow)"/>`;
    return `
      <path d="M96 128V64L180 24L264 64V128Z" fill="#e3b84a" ${ST}/><path d="M96 128V64L180 24L264 64V128Z" fill="url(#sc-plank)" opacity=".6"/>
      <path d="M86 66L180 18L274 66" fill="none" ${st(3)}/>
      <rect x="128" y="64" width="22" height="26" fill="${lit(n)}" ${ST}/><rect x="210" y="64" width="22" height="26" fill="${lit(n)}" ${ST}/><path d="M139 64V90M128 77H150M221 64V90M210 77H232" ${st(1)}/>
      <circle cx="180" cy="48" r="7" fill="${lit(n)}" ${ST}/>
      <path d="M60 112H300V120H60Z" fill="#f3e7cf" ${ST}/>
      ${[66, 120, 174, 228, 294].map(x => `<rect x="${x - 3}" y="120" width="6" height="42" fill="#f3e7cf" ${ST}/>`).join('')}
      <path d="M60 148H300" ${st(2)}/>${Array.from({ length: 24 }, (_, i) => `<path d="M${64 + i * 10} 148V162" ${st(1)}/>`).join('')}
      <path d="M54 162H306V170H54Z" fill="#c9a77a" ${ST}/>
      <g fill="#5a6b2a" ${st(1.2)}><path d="M94 160V136Q94 130 100 130H110V146H116L118 160Z"/><path d="M90 164Q104 168 122 164" fill="none"/><path d="M244 160V136Q244 130 250 130H260V146H266L268 160Z"/><path d="M240 164Q254 168 272 164" fill="none"/></g>
      <path d="M60 96Q180 120 300 96" fill="none" ${st(1)}/>${bulbs}
      <path d="M150 120V128M210 120V128" ${st(1)}/>${signBoard(146, 126, 68, 16, 'THE POSSUM\u2019S PORCH', '#5a6b2a', '#f3e7cf', 8)}
      ${ff}`;
  },
  shoe(n) {
    return `
      <rect x="20" y="164" width="320" height="8" fill="#b19a72"/>
      <path d="M70 170V96H290V170Z" fill="#9a6a48" ${ST}/><path d="M70 170V96H290V170Z" fill="url(#sc-plank)"/>
      <path d="M60 96H300V86H60Z" fill="#5a3a24" ${ST}/>
      <rect x="96" y="110" width="40" height="26" fill="${lit(n)}" ${ST}/><rect x="224" y="110" width="40" height="26" fill="${lit(n)}" ${ST}/>
      <rect x="160" y="116" width="40" height="54" fill="#5a2a18" ${ST}/><circle cx="192" cy="144" r="2" fill="#c9a24a"/>
      ${iconUse('shoe', '#7a3b22', 180, 104, 18)}
      <path d="M128 86V60M232 86V60" ${st(2.4)}/>
      <rect x="104" y="28" width="152" height="34" fill="#c27a2c" ${ST}/><rect x="104" y="28" width="152" height="34" fill="url(#sc-dots)"/>
      <text x="180" y="51" text-anchor="middle" font-family="Rye" font-size="14" fill="#2b2118">RUSTY HORSESHOE</text>
      <circle cx="114" cy="34" r="1.6" fill="${INK}"/><circle cx="246" cy="34" r="1.6" fill="${INK}"/><path d="M220 62L232 70L226 58Z" fill="#7a3b22"/>
      <g transform="translate(232 120)"><rect width="28" height="12" rx="6" fill="#2b2118"/><text x="14" y="9" text-anchor="middle" font-family="Alfa Slab One" font-size="7" fill="${n > .3 ? '#ff8a5c' : '#c9a24a'}" ${n > .3 ? 'filter="url(#sc-glow)"' : ''}>OPEN</text></g>
      <path d="M300 170L306 140L314 170Z" fill="#7a3b22" ${ST}/><path d="M308 140V126" ${st(1.4)}/>`;
  },
  dusty(n) {
    let books = '';
    const cols = ['#3d3a6b', '#a3362a', '#2f5d46', '#c27a2c', '#6b1f2e', '#c9a24a', '#1f4a5a'];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) {
      const h = 12 + ((i * 7 + r * 3) % 5);
      books += `<rect x="${136 + i * 10}" y="${90 + r * 18 + (16 - h)}" width="8" height="${h}" fill="${cols[(i + r * 2) % 7]}" ${st(.6)}/>`;
    }
    return `
      <path d="M118 170V30H242V170Z" fill="#d7c39c" ${ST}/><path d="M112 30H248V22H112Z" fill="#3d3a6b" ${ST}/>
      <rect x="136" y="38" width="22" height="26" fill="${lit(n)}" ${ST}/><rect x="202" y="38" width="22" height="26" fill="${lit(n)}" ${ST}/>
      <path d="M126 86H234V146H126Z" fill="${lit(n)}" ${ST}/>${books}<path d="M126 104H234M126 122H234" ${st(1.4)}/>
      <path d="M120 66H240L248 80H112Z" fill="#3d3a6b" ${ST}/>${Array.from({ length: 8 }, (_, i) => `<path d="M${122 + i * 16} 66L${116 + i * 17} 80" stroke="#f3e7cf" stroke-width="4" opacity=".8"/>`).join('')}
      <path d="M112 80Q118 86 124 80Q130 86 136 80Q142 86 148 80Q154 86 160 80Q166 86 172 80Q178 86 184 80Q190 86 196 80Q202 86 208 80Q214 86 220 80Q226 86 232 80Q238 86 244 80Q246 82 248 80" fill="#3d3a6b" ${st(1)}/>
      ${signBoard(126, 148, 108, 16, 'DOG-EARED & DUSTY', PAPER, '#3d3a6b', 10)}
      <g>${[0, 1, 2, 3].map(i => `<rect x="${262 + (i % 2) * 2}" y="${162 - i * 6}" width="34" height="6" fill="${cols[i + 1]}" ${st(1)}/>`).join('')}</g>
      ${iconUse('glasses', INK, 279, 132, 22)}`;
  },
  mule(n) {
    return `
      <path d="M80 170V40H280V170Z" fill="#c9a77a" ${ST}/><path d="M80 170V40H280V170Z" fill="url(#sc-plank)"/>
      <path d="M70 40H290V30H70Z" fill="#6b4a2a" ${ST}/>
      <text x="180" y="66" text-anchor="middle" font-family="Alfa Slab One" font-size="17" fill="#6b1f2e" opacity=".9">PRUITT\u2019S</text>
      <text x="180" y="86" text-anchor="middle" font-family="Rye" font-size="13" fill="#2b2118" opacity=".85">FEED & SEED</text>
      <rect x="100" y="100" width="44" height="40" fill="${lit(n)}" ${ST}/><path d="M122 100V140M100 120H144" ${st(1)}/>
      <rect x="216" y="100" width="44" height="70" fill="#6b4a2a" ${ST}/><rect x="216" y="100" width="44" height="70" fill="url(#sc-plank)"/>
      <rect x="230" y="118" width="16" height="4" fill="#2b2118"/><circle cx="238" cy="94" r="4.6" fill="#5fae7a" filter="url(#sc-glow)"/><path d="M238 86V90" ${st(1)}/>
      <text x="238" y="150" text-anchor="middle" font-family="Special Elite" font-size="6" fill="#f3e7cf" opacity=".7">STAFF ONLY</text>
      ${[[96, 156], [120, 156], [108, 140]].map(([x, y]) => `<path d="M${x - 11} ${y + 14}Q${x - 13} ${y} ${x - 8} ${y - 2}H${x + 8}Q${x + 13} ${y} ${x + 11} ${y + 14}Z" fill="#efe1c0" ${ST}/><text x="${x}" y="${y + 9}" text-anchor="middle" font-family="Special Elite" font-size="5" fill="${INK}">FEED</text>`).join('')}
      <text x="180" y="160" text-anchor="middle" font-family="Special Elite" font-size="7" fill="#6b1f2e" opacity=".55">(the velvet mule)</text>`;
  },
  catfish(n) {
    const on = n > .3;
    const neon = on ? 'filter="url(#sc-glow)"' : '';
    return `
      <rect y="158" width="360" height="42" fill="#5b7f78"/><path d="M0 162Q20 158 40 162T80 162T120 162T160 162T200 162T240 162T280 162T320 162T360 162" fill="none" stroke="${PAPER}" stroke-width="1" opacity=".6"/>
      ${[100, 140, 220, 260].map(x => `<rect x="${x}" y="140" width="6" height="44" fill="#6b4a2a" ${ST}/>`).join('')}
      <path d="M86 140V92H274V140Z" fill="#8fa89a" ${ST}/><path d="M86 140V92H274V140Z" fill="url(#sc-plank)"/>
      <path d="M76 94L180 70L284 94Z" fill="#9aa0a0" ${ST}/>${Array.from({ length: 10 }, (_, i) => `<path d="M${90 + i * 19} 92L${180 + (i - 4.5) * 6} 72" stroke="${INK}" stroke-width=".5" opacity=".4"/>`).join('')}
      <rect x="104" y="104" width="34" height="22" fill="${lit(n)}" ${ST}/><rect x="222" y="104" width="34" height="22" fill="${lit(n)}" ${ST}/>
      <rect x="164" y="104" width="32" height="36" fill="#4a3624" ${ST}/>
      <path d="M60 140H300" ${st(3)}/>
      <path d="M150 70V58M210 70V58" ${st(1.6)}/>
      <g ${neon}>
        <path d="M112 38C128 18 176 18 196 38C176 58 128 58 112 38Z" fill="none" stroke="${on ? '#5fe3d0' : '#1f6b6b'}" stroke-width="2.4"/>
        <path d="M196 38L214 26L210 38L214 50Z" fill="none" stroke="${on ? '#5fe3d0' : '#1f6b6b'}" stroke-width="2.4"/>
        <path d="M118 42Q108 50 100 48M120 44Q114 56 106 58" fill="none" stroke="${on ? '#ffb070' : '#e07a3a'}" stroke-width="1.6"/>
        <circle cx="126" cy="34" r="2" fill="${on ? '#ffb070' : '#e07a3a'}"/>
      </g>
      <text x="252" y="44" text-anchor="middle" font-family="Alfa Slab One" font-size="10" fill="${on ? '#ffb070' : '#e07a3a'}" ${neon}><tspan>THE </tspan><tspan fill="#3a3a3a" opacity=".55">N</tspan><tspan>EON</tspan></text>
      <text x="252" y="58" text-anchor="middle" font-family="Alfa Slab One" font-size="10" fill="${on ? '#ffb070' : '#e07a3a'}" ${neon}><tspan>CAT</tspan><tspan fill="#3a3a3a" opacity=".55">F</tspan><tspan>ISH</tspan></text>
      ${iconUse('mic', INK, 300, 118, 20)}`;
  },
};

function barScene(bar, night) {
  return sceneFrame(SCENES[bar.id](night), night, bar.id.length * 97 + 3, { water: bar.id === 'paddle' || bar.id === 'catfish' });
}

/* Dawn at the Old Hoop Bridge, for the closing scene. */
function dawnScene() {
  const R = rng(4242);
  let rays = '';
  for (let i = 0; i < 14; i++) { const a = Math.PI + i / 13 * Math.PI; rays += `<path d="M180 134L${180 + Math.cos(a - .05) * 400} ${150 + Math.sin(a - .05) * 400}L${180 + Math.cos(a + .05) * 400} ${150 + Math.sin(a + .05) * 400}Z" fill="#f6d79a" opacity=".35"/>`; }
  let ripples = '';
  for (let i = 0; i < 10; i++) { const y = 160 + i * 4, w = 30 + i * 9; ripples += `<path d="M${180 - w} ${y}H${180 + w}" stroke="#f6d79a" stroke-width="${1.6 - i * .1}" opacity="${.8 - i * .06}"/>`; }
  return `<svg class="scene dawn" viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="dw-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6b6a"/><stop offset=".55" stop-color="#e3a46a"/><stop offset="1" stop-color="#f6d79a"/></linearGradient>
    <pattern id="dw-dots" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="${INK}" opacity=".16"/></pattern></defs>
    <rect width="360" height="200" fill="url(#dw-sky)"/>
    <g class="dawn-rays">${rays}</g>
    <circle class="dawn-sun" cx="180" cy="134" r="28" fill="#f8d27e"/>
    <path d="M0 152Q50 140 100 148T200 144T300 146T360 142V158H0Z" fill="#3e4a3c" opacity=".85"/>
    <path d="M-4 134H364" stroke="${INK}" stroke-width="3"/>
    ${[0, 1, 2, 3, 4, 5].map(k => { const x0 = -4 + k * 62; const cols = ['#d63a2f', '#f3b229', '#3c9aa3', '#f08ca0']; return `<path d="M${x0} 134Q${x0 + 31} 104 ${x0 + 62} 134" fill="none" stroke="${INK}" stroke-width="2.4"/><path d="M${x0 + 16} 122V134M${x0 + 31} 119V134M${x0 + 46} 122V134" stroke="${INK}" stroke-width="1.2"/>` + [1, 2, 3, 4, 5].map(j => { const t = j / 6; return `<circle cx="${(x0 + 62 * t).toFixed(1)}" cy="${(134 - 30 * 4 * t * (1 - t) * .5 * 2 + 1).toFixed(1)}" r="2" fill="${cols[(k + j) % 4]}" class="dawn-light"/>`; }).join(''); }).join('')}
    ${[40, 102, 164, 226, 288, 350].map(x => `<path d="M${x - 4} 134L${x - 2} 160H${x + 2}L${x + 4} 134Z" fill="${INK}"/>`).join('')}
    <g transform="translate(70 166) scale(1.1)"><path d="M-20 0H20L15 7H-15Z" fill="#d63a2f" stroke="${INK}" stroke-width="1.4"/><path d="M-14 0V-7H12V0" fill="#fff3dc" stroke="${INK}" stroke-width="1.4"/><path d="M-5 -7V-16M3 -7V-16" stroke="${INK}" stroke-width="2.4"/><circle cx="-20" cy="2" r="6" fill="none" stroke="${INK}" stroke-width="1.4"/></g>
    <rect y="158" width="360" height="42" fill="#7d8f86"/>${ripples}
    <path d="M206 200L222 164H262L254 200Z" fill="#8a5a2b" stroke="${INK}" stroke-width="1.6"/>
    ${[0, 1, 2, 3].map(i => `<path d="M${214 + i * 2} ${182 - i * 6}H${258 - i * 1.6}" stroke="${INK}" stroke-width="1"/>`).join('')}
    <rect x="252" y="146" width="5" height="22" fill="${INK}"/><circle cx="254.5" cy="144" r="3.4" fill="#f2c66b"/>
    <path d="M40 120q6-5 12 0q6-5 12 0M300 100q4-3 8 0q4-3 8 0M70 98q3-3 6 0q3-3 6 0" fill="none" stroke="${INK}" stroke-width="1.2"/>
    <rect width="360" height="200" fill="url(#dw-dots)"/>
  </svg>`;
}
