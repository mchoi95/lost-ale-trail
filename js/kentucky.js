/* The Lost Ale Trail — Kentucky scenery kit: thoroughbreds, four-board fences, tobacco barns,
   cardinals, goldenrod, limestone palisades, bluegrass hills. All silhouettes face right and sit
   on a ground line at y = 0 in their own units, so they can be placed with translate/scale. */
'use strict';

const KY = {
  /* Horse silhouettes, roughly 100 units long, hooves at y=0. */
  horse: {
    stand: 'M22 -52C34 -56 52 -54 64 -55C70 -58 74 -64 78 -70C80 -74 83 -77 86 -78L86.5 -83L89.5 -78.5C93 -77 96 -73 99 -66C100.5 -63 100 -61 97.5 -61C95 -61 92 -63 89 -64C86 -63 82 -57 79 -50C78 -46 77.5 -42 76.5 -39L75.5 -26L77 -8L77.5 0H73.5L72.5 -8L71 -25L69 -31L68 -24L68.5 -8L69 0H65L64.5 -8L63 -26C62 -30 61 -32 59 -33C52 -32 44 -32 38 -33C37 -30 36 -26 35 -23L33 -14L36 -6L37 0H33L31.5 -6L28.5 -14L29 -23C28 -27 27 -28 26.5 -26L25 -17L27 -6L27.5 0H23.5L22 -6L20 -17L20.5 -28C18 -32 17 -38 17.5 -44C15 -38 12 -30 13 -22C10 -30 11 -42 17 -49C18.5 -51 20 -52 22 -52Z',
    graze: 'M22 -52C34 -56 50 -55 62 -54C68 -54 72 -52 76 -48C80 -42 84 -32 88 -22C90 -16 92 -10 94 -6C95.5 -4 94.5 -2 92 -2.5C89 -3 87 -6 85.5 -9C83 -15 79 -24 75 -31L75.5 -26L77 -8L77.5 0H73.5L72.5 -8L71 -25L69 -31L68 -24L68.5 -8L69 0H65L64.5 -8L63 -26C62 -30 61 -32 59 -33C52 -32 44 -32 38 -33C37 -30 36 -26 35 -23L33 -14L36 -6L37 0H33L31.5 -6L28.5 -14L29 -23C28 -27 27 -28 26.5 -26L25 -17L27 -6L27.5 0H23.5L22 -6L20 -17L20.5 -28C18 -32 17 -38 17.5 -44C15 -38 12 -30 13 -22C10 -30 11 -42 17 -49C18.5 -51 20 -52 22 -52Z',
    run: 'M20 -50C32 -55 50 -53 62 -53C68 -55 73 -60 79 -66C83 -70 87 -73 91 -74L92 -79L95 -74C99 -72 103 -68 106 -62C107 -59 106 -57 103.5 -57.5L96 -60C92 -58 87 -52 83 -46C81 -42 80 -39 79 -36C84 -34 90 -32 96 -28L104 -22L107 -19L104 -17L95 -24L86 -28L80 -30L82 -24L86 -16L89 -11L86 -9L82 -15L76 -24L70 -30C62 -30 52 -30 44 -31C40 -28 36 -24 31 -20L22 -15L12 -12L6 -12L6.5 -15L12 -16L22 -20L28 -26L26 -31C22 -28 18 -24 14 -21L8 -16L5 -18L11 -24L18 -32C16 -36 15.5 -41 16.5 -45C12 -42 6 -40 0 -40C6 -44 12 -49 20 -50Z',
  },
  horseSVG(kind, x, y, s, color = INK, flip = false) {
    return `<path d="${KY.horse[kind]}" fill="${color}" transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"/>`;
  },

  /* Four-board fence from (x1,y1) to (x2,y2): posts every `gap`, rails of `h` total height. */
  fence(x1, y1, x2, y2, h = 14, gap = 22, color = INK, w = 1.4) {
    const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(L / gap));
    let s = '';
    for (let k = 0; k < 4; k++) {
      const o = h * (.18 + k * .25);
      s += `<path d="M${x1} ${y1 - o}L${x2} ${y2 - o}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
    }
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
      s += `<path d="M${x} ${y + h * .08}V${y - h}" stroke="${color}" stroke-width="${w * 1.5}" stroke-linecap="round"/>`;
    }
    return s;
  },
  /* A fence that follows a list of ground points. */
  fencePath(pts, h, gap, color, w) { let s = ''; for (let i = 0; i < pts.length - 1; i++) s += KY.fence(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], h, gap, color, w); return s; },

  /* Black tobacco barn with slats; (x, y) is bottom-left. */
  tobaccoBarn(x, y, w, h, color = '#2b2118', open = true) {
    const roof = h * .38;
    let s = `<path d="M${x} ${y}V${y - h}L${x + w / 2} ${y - h - roof}L${x + w} ${y - h}V${y}Z" fill="${color}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
    const n = Math.max(4, Math.round(w / 4));
    for (let i = 1; i < n; i++) {
      const sx = x + i * w / n;
      if (open && i % 3 === 1) s += `<path d="M${sx} ${y - 1}V${y - h + 2}" stroke="#d9a94a" stroke-width="${Math.max(.6, w / n * .35)}" opacity=".75"/>`;
    }
    s += `<path d="M${x + w * .38} ${y}V${y - h * .5}H${x + w * .62}V${y}" fill="none" stroke="#5a4a3a" stroke-width="1"/>`;
    return s;
  },
  /* Red horse barn with gambrel roof and cupola. */
  horseBarn(x, y, w, h, color = '#a3362a') {
    const r = h * .55;
    return `<path d="M${x} ${y}V${y - h}L${x + w * .14} ${y - h - r * .6}L${x + w / 2} ${y - h - r}L${x + w * .86} ${y - h - r * .6}L${x + w} ${y - h}V${y}Z" fill="${color}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
      <rect x="${x + w * .43}" y="${y - h - r - h * .3}" width="${w * .14}" height="${h * .3}" fill="#f3e7cf" stroke="${INK}" stroke-width="1"/>
      <path d="M${x + w * .4} ${y - h - r - h * .3}L${x + w / 2} ${y - h - r - h * .5}L${x + w * .6} ${y - h - r - h * .3}Z" fill="${INK}"/>
      <path d="M${x + w * .34} ${y}V${y - h * .62}H${x + w * .66}V${y}M${x + w * .34} ${y - h * .62}L${x + w * .66} ${y}M${x + w * .66} ${y - h * .62}L${x + w * .34} ${y}" fill="#f3e7cf" stroke="${INK}" stroke-width="1"/>`;
  },
  /* Northern cardinal, Kentucky's state bird, ~24 units wide, feet at y=0. */
  cardinal(x, y, s = 1, flip = false) {
    const t = `translate(${x} ${y}) scale(${flip ? -s : s} ${s})`;
    return `<g transform="${t}">
      <path d="M-11 -8C-15 -6 -19 -3 -22 -1L-20 -4C-17 -7 -14 -10 -10 -12Z" fill="#7a1f18"/>
      <path d="M-11 -10C-10 -16 -5 -19 0 -19C1 -21 1 -24 0 -27C3 -25 5 -22 6 -19C8 -18 9 -16 9.5 -14L13 -13L9.5 -11.5C9 -7 6 -3 1 -2C-4 -1 -9 -4 -11 -10Z" fill="#c0281e" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/>
      <path d="M5.5 -16.5C7 -16.5 9 -15 9.5 -14L9.5 -11.5C8 -11 6 -11.5 5 -13Z" fill="${INK}"/>
      <path d="M9.5 -14L13 -13L9.5 -11.5Z" fill="#e8962e"/>
      <path d="M-7 -11C-3 -13 1 -12 3 -9" fill="none" stroke="#7a1f18" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M-1 -2V1M2 -2V1" stroke="${INK}" stroke-width=".9"/>
    </g>`;
  },
  /* Goldenrod, the state flower: a stem with a plume of yellow dots. */
  goldenrod(x, y, s = 1, R = Math.random) {
    let p = `<path d="M${x} ${y}Q${x + 2 * s} ${y - 12 * s} ${x + 1 * s} ${y - 24 * s}" stroke="#4f6b34" stroke-width="${1.2 * s}" fill="none"/>`;
    p += `<path d="M${x + .5 * s} ${y - 8 * s}l${-4 * s} ${-3 * s}M${x + 1.4 * s} ${y - 14 * s}l${4 * s} ${-3 * s}" stroke="#4f6b34" stroke-width="${s}"/>`;
    for (let i = 0; i < 26; i++) {
      const t = i / 25, px = x + s * (1 + Math.sin(t * 3) * 1.5 + (R() - .5) * 7 * (1 - t * .7)), py = y - s * (14 + t * 16 + (R() - .5) * 2);
      p += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(s * (1.7 - t * .7)).toFixed(2)}" fill="${i % 3 ? '#e0b23a' : '#c9921f'}"/>`;
    }
    return p;
  },
  /* Limestone palisade cliff face between x1..x2, top at yTop, base at yBase. */
  palisade(x1, x2, yTop, yBase, R, fill = '#d9ccb0') {
    const pts = [];
    for (let x = x1; x <= x2; x += 8) pts.push([x, yTop + (R() - .5) * 8 + Math.sin(x / 23) * 4]);
    let s = `<path d="M${x1} ${yBase}L${pts.map(p => p.join(' ')).join('L')}L${x2} ${yBase}Z" fill="${fill}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
    for (const [x, y] of pts) if (R() < .8) s += `<path d="M${x + R() * 4} ${y + 3}L${x + R() * 3 - 1} ${yBase - 2}" stroke="${INK}" stroke-width=".7" opacity=".4"/>`;
    for (let k = 0; k < 3; k++) { const yy = yTop + (yBase - yTop) * (.3 + k * .22); s += `<path d="M${x1} ${yy}Q${(x1 + x2) / 2} ${yy + 3} ${x2} ${yy - 1}" stroke="${INK}" stroke-width=".6" opacity=".3" fill="none"/>`; }
    for (const [x, y] of pts) if (R() < .5) s += `<circle cx="${x + 2}" cy="${y - 2}" r="${2 + R() * 3}" fill="#5f7d4e" stroke="${INK}" stroke-width=".6"/>`;
    return s;
  },
  /* Rolling bluegrass hills behind a scene. */
  hills(y, color, amp = 12, seed = 3, w = 360) {
    const R = rng(seed);
    let d = `M0 ${y}`;
    for (let x = 0; x <= w; x += 60) d += `Q${x + 30} ${y - amp * (.4 + R() * .8)} ${x + 60} ${y + (R() - .5) * amp * .5}`;
    return `<path d="${d}V${y + 80}H0Z" fill="${color}"/>`;
  },
};

/* The cover: a vintage Kentucky travel poster. 360×300. */
KY.poster = function () {
  /* Cover: Cordial Falls on the Ohio, done up like a 1950s roadside ad. A big sunburst, the skyline,
     the Old Hoop Bridge in lights, the Belle Clementine, a row of shotgun houses, and three mascots. */
  const R = rng(1781), K = '#2b1b14';
  const O = (w = 2.5) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  let rays = '';
  for (let i = 0; i < 24; i++) { const a0 = i / 24 * Math.PI * 2, a1 = a0 + Math.PI / 24; rays += `M180 150L${(180 + Math.cos(a0) * 420).toFixed(0)} ${(150 + Math.sin(a0) * 420).toFixed(0)}L${(180 + Math.cos(a1) * 420).toFixed(0)} ${(150 + Math.sin(a1) * 420).toFixed(0)}Z`; }
  let sky = '', x = -4;
  while (x < 364) {
    const w = 16 + R() * 20, tall = Math.abs(x - 180) < 70 ? 40 : 10, h = 22 + R() * 30 + tall * R(), y = 172 - h;
    sky += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${['#3c9aa3', '#2f7f87', '#4fa9a6'][Math.floor(R() * 3)]}" ${O(2)}/>`;
    for (let wy = y + 6; wy < 166; wy += 8) for (let wx = x + 4; wx < x + w - 5; wx += 7) if (R() < .5) sky += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="3" height="4" fill="#ffe39c"/>`;
    x += w + 1 + R() * 4;
  }
  const lights = ['#d63a2f', '#f3b229', '#fff3dc', '#f08ca0'];
  let bridge = `<path d="M-4 170H364" ${O(3)}/>`;
  for (let k = 0; k < 6; k++) {
    const x0 = -4 + k * 62;
    bridge += `<path d="M${x0} 170Q${x0 + 31} 140 ${x0 + 62} 170" fill="none" ${O(3)}/>`;
    for (let j = 1; j < 6; j++) { const t = j / 6; bridge += `<circle class="bulb" style="animation-delay:${((k * 5 + j) % 7) * .18}s" cx="${(x0 + 62 * t).toFixed(1)}" cy="${(170 - 60 * t * (1 - t) + 1).toFixed(1)}" r="2.6" fill="${lights[(k + j) % 4]}" ${O(1)}/>`; }
  }
  const shotgun = ['#d63a2f', '#f3b229', '#fff3dc', '#3c9aa3', '#f08ca0', '#7fb069', '#d63a2f', '#f3b229', '#fff3dc'];
  let houses = '';
  shotgun.forEach((c, i) => { const hx = -6 + i * 42; houses += `<path d="M${hx} 262V222L${hx + 19} 204L${hx + 38} 222V262Z" fill="${c}" ${O(2.5)}/><rect x="${hx + 13}" y="236" width="12" height="26" fill="${K}"/><rect x="${hx + 15}" y="214" width="8" height="8" fill="#fff3dc" ${O(1.5)}/>`; });
  const badge = (bx, by, word, fill, rot) => { const pts = []; for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, r = i % 2 ? 24 : 31; pts.push(`${(bx + Math.cos(a) * r).toFixed(1)},${(by + Math.sin(a) * r).toFixed(1)}`); } return `<g class="pop-badge" style="transform-origin:${bx}px ${by}px"><polygon points="${pts.join(' ')}" fill="${fill}" ${O(2.5)}/><text x="${bx}" y="${by + 4}" text-anchor="middle" font-family="Alfa Slab One, Georgia, serif" font-size="${word.length > 5 ? 10 : 12}" fill="#fff3dc" transform="rotate(${rot} ${bx} ${by})">${word}</text></g>`; };
  const mc = (id, mx, my, w, cls) => `<g transform="translate(${mx} ${my})">${mascotSVG(id, cls, 'idle', `x="0" y="0" width="${w}" height="${w * 1.11}"`)}</g>`;
  return `<svg viewBox="0 0 360 300" role="img" aria-label="Cordial Falls on the Ohio River: a skyline, a lit-up bridge, a riverboat, shotgun houses and three cartoon mascots">
    <rect width="360" height="300" fill="#f3b229"/>
    <path class="rays" d="${rays}" fill="#fff3dc" opacity=".55"/>
    <circle cx="180" cy="150" r="40" fill="#fff3dc" ${O(3)}/>
    <path d="M0 162Q60 150 120 158T240 152T360 156V180H0Z" fill="#7fb069" ${O(2.5)}/>
    ${sky}
    <g transform="translate(176 92)"><path d="${G.star(0, 0, 13, 5.5)}" fill="#d63a2f" ${O(2.5)}/></g><path d="M176 104V118" ${O(2)}/>
    <rect x="0" y="170" width="360" height="40" fill="#7fc0c6" ${O(0)}/>
    <path d="M-4 172H364M-4 208H364" ${O(3)}/>
    ${[[30, 190], [120, 198], [210, 186], [300, 200], [250, 196]].map(([wx, wy]) => `<path d="M${wx} ${wy}q5 -4 10 0t10 0" fill="none" stroke="#fff3dc" stroke-width="2.2" stroke-linecap="round"/>`).join('')}
    ${bridge}
    ${[58, 120, 182, 244, 306].map(px => `<path d="M${px - 4} 170L${px - 2} 208H${px + 2}L${px + 4} 170Z" fill="${K}"/>`).join('')}
    <g class="boat"><g transform="translate(66 194) scale(.9)"><path d="M-34 0H34L27 11H-27Z" fill="#d63a2f" ${O(2.5)}/><path d="M-26 0V-12H24V0" fill="#fff3dc" ${O(2.5)}/><path d="M-18 -12V-22H16V-12" fill="#fff3dc" ${O(2.2)}/>
      <path d="M-8 -22V-38M6 -22V-38" ${O(5)}/><path d="M-12 -38l4 -5 4 5M2 -38l4 -5 4 5" ${O(2)}/><circle cx="-36" cy="3" r="10" fill="#f3b229" ${O(2.5)}/><path d="M-46 3H-26M-36 -7V13" ${O(1.5)}/>
      ${[-20, -10, 0, 10].map(wx => `<rect x="${wx}" y="-8" width="5" height="5" fill="${K}"/>`).join('')}<circle class="puff" cx="-8" cy="-46" r="5" fill="#fff3dc" ${O(1.6)}/><circle class="puff p2" cx="6" cy="-50" r="4" fill="#fff3dc" ${O(1.6)}/></g></g>
    ${houses}
    <rect x="0" y="262" width="360" height="38" fill="#d63a2f" ${O(0)}/><path d="M-4 262H364" ${O(3)}/>
    ${Array.from({ length: 13 }, (_, i) => `<rect x="${i * 30 - 4}" y="262" width="15" height="38" fill="#fff3dc" opacity=".22"/>`).join('')}
    ${mc('still', 2, 184, 102, 'pm1')}${mc('mule', 246, 170, 116, 'pm3')}${mc('filly', 108, 140, 140, 'pm2')}
    ${badge(42, 44, "Y'ALL", '#d63a2f', -12)}${badge(318, 52, 'COME!', '#d63a2f', 10)}
    <path d="M0 0H360V300H0Z" fill="none" ${O(5)}/>
  </svg>`;
};
