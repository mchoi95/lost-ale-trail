/* The Lost Ale Trail — drawing kit.
   Icons are lists of ops on a 24×24 grid: ['f', d] fill, ['h', d] cut a hole, ['l', d, width] stroke.
   The same ops drive SVG (via <mask>) and Canvas (via destination-out), so the stamps on the
   postcard match the stamps on screen. */
'use strict';

const INK = '#2b2118', PAPER = '#f3e7cf', AMBER = '#c27a2c', GREEN = '#2f5d46', OXBLOOD = '#8f2f25';

/* ---------- tiny geometry helpers ---------- */
const G = {
  circle: (cx, cy, r) => `M${cx - r} ${cy}A${r} ${r} 0 1 1 ${cx + r} ${cy}A${r} ${r} 0 1 1 ${cx - r} ${cy}Z`,
  rect: (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`,
  rrect(x, y, w, h, r) {
    return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
  },
  poly: pts => 'M' + pts.map(p => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('L') + 'Z',
  star(cx, cy, ro, ri, n = 5, rot = -Math.PI / 2) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? ri : ro, a = rot + i * Math.PI / n;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    return G.poly(pts);
  },
  // rectangle of width w from point a to point b (for spokes, needles…)
  bar(ax, ay, bx, by, w) {
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2;
    return G.poly([[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]]);
  },
  scallop(cx, cy, r, n, depth) {
    const pts = [];
    for (let i = 0; i < n * 6; i++) {
      const a = i / (n * 6) * Math.PI * 2;
      const rr = r - depth * (1 - Math.abs(Math.sin(a * n / 2 * 1)) );
      pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
    }
    return G.poly(pts);
  },
};

/* ---------- icons ---------- */
const ICONS = (() => {
  const I = {};
  I.trophy = [
    ['f', 'M6 3H18V8A6 6 0 0 1 6 8Z'],
    ['l', 'M6.3 4.8C2.2 4.8 2.4 11 7.2 11.2', 1.7], ['l', 'M17.7 4.8C21.8 4.8 21.6 11 16.8 11.2', 1.7],
    ['f', G.rect(11, 13.4, 2, 4.4)], ['f', G.rect(7.5, 17.6, 9, 2.4)], ['f', G.rect(6.3, 20, 11.4, 1.8)],
    ['h', G.star(12, 7.6, 2.6, 1.1)],
  ];
  I.horseshoe = [
    ['f', 'M5 3H9V12A3 3 0 0 0 15 12V3H19V12A7 7 0 0 1 5 12Z'],
    ['h', G.circle(7, 5.5, .8)], ['h', G.circle(7, 9.5, .8)], ['h', G.circle(17, 5.5, .8)], ['h', G.circle(17, 9.5, .8)],
  ];
  I.shoe = [ // upside down — the Rusty Horseshoe lets its luck spill out
    ['f', 'M5 21H9V12A3 3 0 0 1 15 12V21H19V12A7 7 0 0 0 5 12Z'],
    ['h', G.circle(7, 18.5, .8)], ['h', G.circle(7, 14.5, .8)], ['h', G.circle(17, 18.5, .8)], ['h', G.circle(17, 14.5, .8)],
    ['f', G.circle(6.2, 23, .7)], ['f', G.circle(12, 22.6, .6)], ['f', G.circle(17.6, 23.2, .55)],
  ];
  I.lantern = [
    ['l', G.circle(12, 2.4, 1.3), 1],
    ['f', G.poly([[8, 6], [16, 6], [14.6, 3.8], [9.4, 3.8]])],
    ['f', G.rrect(7.4, 6, 9.2, 11, 1.2)],
    ['h', G.rect(9, 7.6, 6, 7.8)],
    ['f', 'M12 8.6C13.6 10.6 14.2 11.8 14.2 13.1A2.2 2.2 0 0 1 9.8 13.1C9.8 11.8 10.4 10.6 12 8.6Z'],
    ['f', G.rect(6.4, 17, 11.2, 2.2)], ['f', G.rect(8, 19.2, 8, 1.4)],
  ];
  I.wheel = (() => {
    const o = [['f', G.circle(12, 12, 7.6)], ['h', G.circle(12, 12, 5.9)], ['f', G.circle(12, 12, 2.3)]];
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
      o.push(['f', G.bar(12, 12, 12 + 10 * c, 12 + 10 * s, 1.3)]);
      o.push(['f', G.circle(12 + 10.4 * c, 12 + 10.4 * s, 1.35)]);
    }
    o.push(['h', G.circle(12, 12, .9)]);
    return o;
  })();
  I.fiddle = [
    ['f', G.circle(12, 16.6, 5.2)], ['f', G.circle(12, 10, 3.9)],
    ['h', G.circle(6.3, 13.1, 1.7)], ['h', G.circle(17.7, 13.1, 1.7)],
    ['f', G.rect(11.2, 1.8, 1.6, 7)], ['f', G.circle(12, 1.9, 1.3)],
    ['h', 'M9.6 14.2Q8.9 16.2 9.7 18.4L10.3 18.3Q9.6 16.2 10.3 14.2Z'], ['h', 'M14.4 14.2Q15.1 16.2 14.3 18.4L13.7 18.3Q14.4 16.2 13.7 14.2Z'],
    ['h', G.rect(10.6, 19.4, 2.8, .8)],
  ];
  I.barrel = [
    ['f', 'M6.5 2.5H17.5Q20.2 12 17.5 21.5H6.5Q3.8 12 6.5 2.5Z'],
    ['h', G.rect(6.1, 6.6, 11.8, 1.3)], ['h', G.rect(6.1, 16.1, 11.8, 1.3)],
    ['h', G.circle(12, 12, 1.3)],
  ];
  I.jar = [
    ['f', G.rrect(7, 2.8, 10, 3.2, .8)], ['f', G.rect(8.2, 6, 7.6, 1.6)],
    ['f', G.rrect(5.6, 7.6, 12.8, 14, 3)],
    ['h', G.circle(9.5, 4.4, .5)], ['h', G.circle(12, 4.4, .5)], ['h', G.circle(14.5, 4.4, .5)],
    ['h', G.circle(10, 13, 1.3)], ['h', G.circle(14.6, 11.6, .9)], ['h', G.circle(13.4, 17.2, 1.4)], ['h', G.circle(9, 18, .8)],
  ];
  I.firefly = I.jar;
  I.book = [
    ['f', 'M11.4 20C9.2 18.3 5.8 18 2.5 19V5.5C5.8 4.5 9.2 4.8 11.4 6.5Z'],
    ['f', 'M12.6 6.5C14.8 4.8 18.2 4.5 21.5 5.5V19C18.2 18 14.8 18.3 12.6 20Z'],
    ['h', G.rect(4.5, 8.6, 5.2, .7)], ['h', G.rect(4.5, 11, 5.2, .7)], ['h', G.rect(4.5, 13.4, 4, .7)],
    ['h', G.rect(14.3, 8.6, 5.2, .7)], ['h', G.rect(14.3, 11, 5.2, .7)], ['h', G.rect(14.3, 13.4, 3.4, .7)],
  ];
  I.keyhole = [
    ['f', G.circle(12, 12, 10)],
    ['h', 'M10.3 11.9L9 18.4H15L13.7 11.9A3.2 3.2 0 1 0 10.3 11.9Z'],
  ];
  I.fish = [
    ['f', 'M2.5 12C6 5.6 14 5.6 18.2 12C14 18.4 6 18.4 2.5 12Z'],
    ['f', G.poly([[17, 12], [22.4, 7.2], [21, 12], [22.4, 16.8]])],
    ['f', G.poly([[8, 7.6], [11, 4.6], [13.4, 7.5]])],
    ['h', G.circle(6.4, 10.8, 1)],
    ['h', 'M9.4 8.8Q10.9 12 9.4 15.2L9 15Q10.3 12 9 9Z'],
    ['l', 'M4 12.8Q2.2 14.4 0.8 14.2', .8], ['l', 'M4.6 13.6Q3.6 16.4 1.8 17', .8],
  ];
  // bartender badges
  I.ribbon = (() => {
    const o = [];
    const pts = [];
    for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, r = i % 2 ? 6.4 : 7.8; pts.push([12 + r * Math.cos(a), 9 + r * Math.sin(a)]); }
    o.push(['f', G.poly([[8.6, 14], [6, 23], [8.3, 21.8], [9.6, 23.6], [11.4, 15]])]);
    o.push(['f', G.poly([[15.4, 14], [18, 23], [15.7, 21.8], [14.4, 23.6], [12.6, 15]])]);
    o.push(['f', G.poly(pts)]); o.push(['h', G.circle(12, 9, 4.4)]); o.push(['f', G.circle(12, 9, 3)]);
    return o;
  })();
  I.flame = [['f', 'M12 1.5C15.2 6.5 18.4 9 18.4 14.2A6.4 6.4 0 0 1 5.6 14.2C5.6 10.4 8.2 8.2 8.8 5C10 7.4 11 8.4 12.2 8.6C12.4 6.4 12.2 4 12 1.5Z'],
    ['h', 'M12 12C13.4 13.6 14 14.8 14 16.2A2 2 0 0 1 10 16.2C10 14.8 10.6 13.6 12 12Z']];
  I.anchor = [
    ['l', G.circle(12, 3.6, 1.8), 1.3], ['f', G.rect(11.1, 5.2, 1.8, 15)], ['f', G.rect(7.6, 8, 8.8, 1.7)],
    ['f', 'M3.5 13H6C6 16.5 8.8 19.2 12 19.2C15.2 19.2 18 16.5 18 13H20.5C20.5 18.2 16.6 21.6 12 21.6C7.4 21.6 3.5 18.2 3.5 13Z'],
    ['f', G.poly([[2.4, 14.2], [4.75, 10.6], [7.1, 14.2]])], ['f', G.poly([[16.9, 14.2], [19.25, 10.6], [21.6, 14.2]])],
  ];
  I.note = [
    ['f', 'M5.4 18.4a3.4 2.6 -20 1 0 6.8 0a3.4 2.6 -20 1 0 -6.8 0Z'], ['f', G.rect(10.6, 3.2, 1.7, 15.4)],
    ['f', 'M12.3 3.2C13.2 6.6 18.6 7.2 17.6 13C17.2 10.2 14.6 8.8 12.3 8.8Z'],
  ];
  I.key = [
    ['f', G.circle(7, 12, 4.6)], ['h', G.circle(7, 12, 1.9)],
    ['f', G.rect(11, 11, 11, 2.1)], ['f', G.rect(17.4, 13, 1.8, 3)], ['f', G.rect(20.2, 13, 1.8, 4)],
  ];
  I.star = [['f', G.star(12, 12.6, 10.5, 4.3)], ['h', G.star(12, 12.6, 4.4, 1.8)]];
  I.yarn = [
    ['f', G.bar(3, 21, 21, 3, 1.1)], ['f', G.bar(3, 3, 21, 21, 1.1)],
    ['f', G.circle(12, 13, 7.2)],
    ['h', 'M5.6 11.2Q12 8 18.2 14.4L17.6 15.4Q12 9.8 6 12.4Z'],
    ['h', 'M6.4 15.8Q12 12.6 16.6 18.2L15.6 18.9Q12 14.6 7 16.9Z'],
    ['h', 'M9.2 6.6Q15.6 9 13.6 19.8L12.5 19.6Q14.2 10 8.6 7.6Z'],
  ];
  I.glasses = [
    ['l', G.circle(6.5, 13, 4), 1.8], ['l', G.circle(17.5, 13, 4), 1.8],
    ['l', 'M10.5 12.4Q12 10.8 13.5 12.4', 1.6], ['l', 'M2.6 12L1 8.5', 1.4], ['l', 'M21.4 12L23 8.5', 1.4],
  ];
  I.bowtie = [
    ['f', 'M12 12L2.5 6.2V17.8Z'], ['f', 'M12 12L21.5 6.2V17.8Z'], ['f', G.rrect(9.4, 9.2, 5.2, 5.6, 1.4)],
    ['h', 'M4.6 9.4L8.2 11.4V12.6L4.6 14.6Z'], ['h', 'M19.4 9.4L15.8 11.4V12.6L19.4 14.6Z'],
  ];
  I.mic = [
    ['f', G.rrect(8.4, 1.8, 7.2, 11.6, 3.6)], ['h', G.rect(8.4, 6, 7.2, .7)], ['h', G.rect(8.4, 8.2, 7.2, .7)],
    ['l', 'M5.6 10.2Q5.6 16.6 12 16.6Q18.4 16.6 18.4 10.2', 1.5], ['f', G.rect(11.2, 16.4, 1.6, 4.2)], ['f', G.rrect(7.6, 20.2, 8.8, 1.8, .9)],
  ];
  I.mug = [
    ['f', G.rrect(4.5, 6, 11.5, 15, 1.6)], ['l', 'M16 9.2H18.4Q20.6 9.2 20.6 11.4V14.6Q20.6 16.8 18.4 16.8H16', 1.8],
    ['f', 'M3.8 7.2Q3.4 3.4 7 3.6Q8.6 1.4 11 2.8Q13.8 1.6 15.2 4Q17.6 4.2 16.6 7.2Z'],
    ['h', G.rect(7, 10, 1.3, 8.4)], ['h', G.rect(10.5, 10, 1.3, 8.4)],
  ];
  I.compass = [['f', G.star(12, 12, 11, 2.4, 4)], ['h', G.circle(12, 12, 1.2)]];
  return I;
})();

/* An icon as inline SVG markup. A <mask> per icon lives once in the shared defs (see ensureIconDefs). */
function iconSVG(name, color, size = 24, extra = '') {
  ensureIconDefs();
  return `<svg class="ico" ${extra} width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="${color}" mask="url(#ico-${name})"/></svg>`;
}
/* Same icon placed inside another SVG at (x, y) with size s (centered). */
function iconUse(name, color, cx, cy, s) {
  ensureIconDefs();
  const k = s / 24;
  return `<g transform="translate(${cx - s / 2} ${cy - s / 2}) scale(${k})"><rect width="24" height="24" fill="${color}" mask="url(#ico-${name})"/></g>`;
}
let _iconDefsDone = false;
function ensureIconDefs() {
  if (_iconDefsDone) return;
  _iconDefsDone = true;
  let s = '';
  for (const [name, ops] of Object.entries(ICONS)) {
    s += `<mask id="ico-${name}" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28">`;
    for (const op of ops) {
      if (op[0] === 'f') s += `<path d="${op[1]}" fill="#fff"/>`;
      else if (op[0] === 'h') s += `<path d="${op[1]}" fill="#000"/>`;
      else s += `<path d="${op[1]}" fill="none" stroke="#fff" stroke-width="${op[2]}" stroke-linecap="round"/>`;
    }
    s += '</mask>';
  }
  const holder = document.getElementById('icon-defs');
  holder.innerHTML = s;
}
/* Draw an icon on a canvas context, centered at (cx, cy), size s. Holes are cut on a scratch canvas. */
function drawIconCanvas(ctx, name, color, cx, cy, s) {
  const ops = ICONS[name]; if (!ops) return;
  const px = Math.ceil(s * 1.2);
  const c = document.createElement('canvas'); c.width = c.height = px;
  const x = c.getContext('2d');
  const k = s / 24, off = (px - s) / 2;
  x.translate(off, off); x.scale(k, k);
  x.fillStyle = color; x.strokeStyle = color; x.lineCap = 'round';
  for (const op of ops) {
    const p = new Path2D(op[1]);
    if (op[0] === 'f') { x.globalCompositeOperation = 'source-over'; x.fill(p); }
    else if (op[0] === 'h') { x.globalCompositeOperation = 'destination-out'; x.fill(p); }
    else { x.globalCompositeOperation = 'source-over'; x.lineWidth = op[2]; x.stroke(p); }
  }
  ctx.drawImage(c, cx - px / 2, cy - px / 2);
}

/* ---------- seeded randomness + hand-drawn lines ---------- */
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
/* Catmull-Rom through points → smooth cubic path. */
function smoothPath(pts, closed = false) {
  if (pts.length < 2) return '';
  const P = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M${P[1][0].toFixed(1)} ${P[1][1].toFixed(1)}`;
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + (closed ? 'Z' : '');
}
/* Subdivide + jitter a polyline so it looks inked by hand. */
function wobble(pts, R, amp = 1.2, step = 9) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
    const L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(L / step));
    const nx = -(by - ay) / (L || 1), ny = (bx - ax) / (L || 1);
    for (let j = 0; j < n; j++) {
      const t = j / n, j2 = (i === 0 && j === 0) ? 0 : (R() - .5) * 2 * amp;
      out.push([ax + (bx - ax) * t + nx * j2, ay + (by - ay) * t + ny * j2]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
function roughPath(pts, R, amp, step) { return smoothPath(wobble(pts, R, amp, step)); }
function roughRect(x, y, w, h, R, amp = .8) {
  return roughPath([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y + .5]], R, amp, 8);
}
/* Sample a smooth curve through pts into a dense polyline (for offsets and banks). */
function densify(pts, per = 8) {
  const out = [];
  const P = [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => .5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
function offsetLine(pts, d) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    return [p[0] - dy / L * d, p[1] + dx / L * d];
  });
}

/* ---------- the map of Cordial Falls (on the Ohio) ---------- */
const MAP = {
  w: 360, h: 540,
  start: { x: 182, y: 262, name: 'Courthouse Square' },
  end: { x: 262, y: 116, name: 'The Old Hoop Bridge' },
  river: [[-20, 58], [50, 54], [120, 66], [190, 76], [262, 70], [380, 52]],
};
const RIVER_W = 24;

function mapStatic() {
  const R = rng(1781);
  const W = MAP.w, H = MAP.h, K = '#2b1b14';
  const O = (w = 2) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  let s = `<clipPath id="mapclip"><rect x="6" y="6" width="${W - 12}" height="${H - 12}"/></clipPath><g clip-path="url(#mapclip)">`;
  // the Indiana bank across the water
  s += `<path d="M0 0H${W}V44Q300 30 240 40T120 34T0 30Z" fill="#c4cf9a" opacity=".75"/>`;
  s += `<text x="150" y="22" text-anchor="middle" class="m-hood" style="font-size:9px">INDIANA <tspan font-style="italic">(allegedly)</tspan></text>`;
  // neighbourhood tints, drawn first so streets sit on top
  const blob = (cx, cy, rx, ry, fill) => { const pts = []; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; pts.push([cx + Math.cos(a) * rx * (.86 + R() * .24), cy + Math.sin(a) * ry * (.86 + R() * .24)]); } return `<path d="${smoothPath(pts, true)}" fill="${fill}" opacity=".5"/>`; };
  s += blob(70, 312, 66, 50, '#f6c9b0') + blob(300, 312, 62, 56, '#d9e2b5') + blob(180, 392, 84, 44, '#f3d98f') + blob(70, 452, 64, 40, '#e9c4a2');
  // the Ohio: a fat river with a chunky outline
  const c = densify(MAP.river, 10);
  const L = offsetLine(c, -RIVER_W), Rb = offsetLine(c, RIVER_W);
  s += `<path d="${smoothPath([...L, ...Rb.slice().reverse()], true)}" fill="#7fc0c6" ${O(0)}/>`;
  s += `<path d="${smoothPath(wobble(L, R, .5, 10))}" fill="none" ${O(2.6)}/><path d="${smoothPath(wobble(Rb, R, .5, 10))}" fill="none" ${O(2.6)}/>`;
  for (let i = 6; i < c.length - 3; i += 5) { const [x, y] = c[i], o = (R() - .5) * 22; s += `<path d="M${x - 7 + o} ${y + o * .4}q3.5 -3 7 0t7 0" fill="none" stroke="#fff3dc" stroke-width="1.6" stroke-linecap="round"/>`; }
  // the Falls: white water over the rocks
  for (let k = 0; k < 5; k++) s += `<path d="M${18 + k * 7} ${44 + k * 6}l5 -4 4 5 5 -5 4 4" fill="none" stroke="#fffaf0" stroke-width="2" stroke-linecap="round"/>`;
  s += `<text x="26" y="94" class="m-place" style="font-size:8.5px">the Falls</text>`;
  s += `<text x="190" y="66" text-anchor="middle" class="m-river-label">THE  OHIO  RIVER</text>`;
  // Clementine Street Bridge: a plain iron truss
  s += `<g><path d="M102 24L106 110M118 24L122 110" fill="none" ${O(2.4)}/>`;
  for (let k = 0; k < 8; k++) { const y = 30 + k * 10; s += `<path d="M${103 + k * .5} ${y}L${119 + k * .5} ${y + 10}M${119 + k * .5} ${y}L${103 + k * .5} ${y + 10}" ${O(1)} opacity=".8"/>`; }
  s += `</g><text x="128" y="38" class="m-place" style="font-size:7.5px">Clementine St. Bridge</text>`;
  // the Old Hoop Bridge: a walking bridge of arches strung with coloured lights
  s += `<g><path d="M256 26L260 116M272 26L276 116" fill="none" ${O(2.4)}/>`;
  const lights = ['#d63a2f', '#f3b229', '#3c9aa3', '#f08ca0'];
  for (let k = 0; k < 4; k++) { const y0 = 28 + k * 22; s += `<path d="M${276 + k} ${y0}Q${290 + k} ${y0 + 11} ${276 + k} ${y0 + 22}" fill="none" ${O(2)}/>`; for (let j = 0; j < 3; j++) s += `<circle cx="${(281 + k + (j === 1 ? 5 : 1)).toFixed(1)}" cy="${y0 + 4 + j * 7}" r="1.9" fill="${lights[(k + j) % 4]}" ${O(.8)}/>`; }
  s += `</g><text x="292" y="30" class="m-place" style="font-size:7.5px">Old Hoop Bridge</text>`;
  // riverboats: the Belle Clementine out on the water, and the Paddlewheel Parlor moored at the wharf
  const boat = (x, y, sc, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -sc : sc} ${sc})"><path d="M-20 0H20L15 8H-15Z" fill="#d63a2f" ${O(1.6)}/><path d="M-14 0V-8H12V0" fill="#fff3dc" ${O(1.6)}/><path d="M-10 -8V-14H8V-8" fill="#fff3dc" ${O(1.4)}/><path d="M-5 -14V-22M3 -14V-22" ${O(2.4)}/><circle cx="20" cy="2" r="6" fill="none" ${O(1.6)}/></g>`;
  s += boat(322, 62, .9, true) + `<text x="322" y="80" text-anchor="middle" class="m-place" style="font-size:7px">Belle Clementine</text>`;
  s += boat(206, 98, .75, false);
  // streets: [points, name, labelAt, angle]
  const streets = [
    [[[0, 114], [90, 116], [180, 112], [262, 116], [360, 106]], 'FERRY ST.', [318, 108], -3],
    [[[0, 168], [90, 172], [180, 164], [270, 170], [360, 166]], 'BARREL ST.', [38, 166], 0],
    [[[112, 112], [126, 160], [150, 214], [182, 262]], 'CLEMENTINE ST.', [160, 230], 57],
    [[[262, 116], [256, 168], [228, 222], [182, 262]], 'SPIRE AVE.', [262, 200], -62],
    [[[182, 262], [240, 276], [298, 318], [334, 360], [362, 382]], 'BRAMBLE RD.', [238, 270], 16],
    [[[182, 262], [120, 252], [60, 254], [0, 250]], 'LANTERN ST.', [130, 248], -3],
    [[[182, 262], [188, 330], [196, 400], [214, 452], [222, 540]], '', null, 0],
    [[[0, 424], [80, 428], [160, 420], [196, 412]], '', null, 0],
    [[[30, 168], [40, 230], [40, 254]], '', null, 0],
  ];
  for (const [pts, name, at, ang] of streets) {
    const d = roughPath(pts, R, .4, 10);
    s += `<path d="${d}" class="m-street"/><path d="${d}" class="m-street-in"/>`;
    if (name) s += `<text x="${at[0]}" y="${at[1]}" class="m-street-label" transform="rotate(${ang} ${at[0]} ${at[1]})" text-anchor="middle">${name}</text>`;
  }
  // Barrel Row warehouses (long brick rickhouses)
  for (const [x, y, w] of [[118, 176, 40], [212, 174, 50], [322, 174, 30]]) {
    s += `<rect x="${x}" y="${y}" width="${w}" height="16" fill="#c96a4a" ${O(1.4)}/><path d="M${x - 2} ${y}L${x + 4} ${y - 5}H${x + w - 4}L${x + w + 2} ${y}Z" fill="#7c3a2a" ${O(1.2)}/>`;
    for (let i = 5; i < w - 3; i += 7) s += `<rect x="${x + i}" y="${y + 5}" width="3" height="4" fill="#ffe39c"/>`;
  }
  s += `<text x="236" y="206" text-anchor="middle" class="m-hood">Barrel Row</text>`;
  s += `<text x="150" y="134" text-anchor="middle" class="m-hood" style="font-size:9px">Wharfside</text>`;
  // Shotgun Hollow: rows of skinny, brightly painted shotgun houses
  const sh = ['#d63a2f', '#f3b229', '#3c9aa3', '#f08ca0', '#fff3dc', '#7fb069'];
  for (const [y, n] of [[266, 9], [342, 6]]) for (let i = 0; i < n; i++) {
    const x = 16 + i * 12 + (y > 300 ? 6 : 0);
    s += `<path d="M${x} ${y + 18}V${y + 5}L${x + 4.5} ${y}L${x + 9} ${y + 5}V${y + 18}Z" fill="${sh[(i * 5 + y) % 6]}" ${O(1.2)}/><rect x="${x + 3}" y="${y + 11}" width="3" height="7" fill="${K}"/>`;
  }
  s += `<text x="64" y="378" text-anchor="middle" class="m-hood">Shotgun Hollow</text>`;
  // the Uplands: little shops and trees along Bramble Road
  for (const [x, y, c2] of [[322, 336, '#f3b229'], [338, 350, '#3c9aa3'], [256, 296, '#f08ca0'], [244, 290, '#fff3dc']]) s += `<rect x="${x}" y="${y}" width="11" height="9" fill="${c2}" ${O(1.2)}/><path d="M${x - 1} ${y}h13l-2 -3h-9z" fill="${K}"/>`;
  s += `<text x="318" y="262" text-anchor="middle" class="m-hood">The Uplands</text>`;
  // Old Cordial: Victorian mansions with turrets, and gas lamps
  for (const [x, y] of [[204, 414], [272, 398]]) {
    s += `<rect x="${x}" y="${y}" width="16" height="13" fill="#fff3dc" ${O(1.3)}/><path d="M${x - 1} ${y}L${x + 8} ${y - 7}L${x + 17} ${y}Z" fill="#3c9aa3" ${O(1.2)}/>`;
    s += `<rect x="${x + 13}" y="${y - 4}" width="6" height="17" fill="#fff3dc" ${O(1.2)}/><path d="M${x + 12} ${y - 4}L${x + 16} ${y - 12}L${x + 20} ${y - 4}Z" fill="#d63a2f" ${O(1.2)}/>`;
  }
  for (const x of [128, 262, 290]) s += `<path d="M${x} 362v-10" ${O(1.4)}/><circle cx="${x}" cy="351" r="2.4" fill="#f3b229" ${O(1)}/>`;
  s += `<text x="182" y="346" text-anchor="middle" class="m-hood">Old Cordial</text>`;
  // Hambone Flats: stockyard pens and a brewery smokestack
  for (let i = 0; i < 4; i++) s += `<rect x="${92 + i * 12}" y="440" width="12" height="12" fill="none" ${O(1.2)}/>`;
  s += `<rect x="148" y="444" width="22" height="22" fill="#c96a4a" ${O(1.3)}/><rect x="162" y="428" width="6" height="16" fill="#7c3a2a" ${O(1.2)}/><circle cx="166" cy="422" r="4" fill="#fff3dc" ${O(1)}/><circle cx="172" cy="416" r="3" fill="#fff3dc" ${O(1)}/>`;
  s += `<text x="118" y="474" text-anchor="middle" class="m-hood">Hambone Flats</text>`;
  // Gilded Furlong Downs: the racetrack, a striped grandstand, horses at full tilt
  s += `<ellipse cx="282" cy="480" rx="64" ry="32" fill="#e3b878" ${O(2.4)}/><ellipse cx="282" cy="480" rx="46" ry="18" fill="#9cc27a" ${O(2)}/>`;
  s += `<ellipse cx="282" cy="480" rx="55" ry="25" fill="none" stroke="#fffaf0" stroke-width="1.2" stroke-dasharray="3 3"/>`;
  s += `<rect x="244" y="436" width="58" height="12" fill="#fff3dc" ${O(1.5)}/>`;
  for (let i = 0; i < 6; i++) s += `<path d="M${244 + i * 9.7} 436h9.7l-2 -6h-6z" fill="${i % 2 ? '#fff3dc' : '#d63a2f'}" ${O(1)}/>`;
  for (const x of [250, 273, 296]) s += `<path d="M${x} 430v-10" ${O(1.2)}/><path d="M${x} 420l8 3 -8 3z" fill="#f3b229" ${O(.8)}/>`;
  s += KY.horseSVG('run', 300, 507, .11, '#8a4b1f') + KY.horseSVG('run', 318, 503, .1, K) + KY.horseSVG('run', 238, 494, .1, K, true);
  s += `<text x="286" y="484" text-anchor="middle" class="m-hood" style="font-size:6.3px">Gilded Furlong Downs</text>`;
  // courthouse with clock tower (start point)
  const sx = MAP.start.x, sy = MAP.start.y;
  s += `<g><rect x="${sx - 15}" y="${sy - 32}" width="30" height="18" fill="#fff3dc" ${O(1.6)}/><path d="M${sx - 18} ${sy - 32}L${sx} ${sy - 42}L${sx + 18} ${sy - 32}Z" fill="#d63a2f" ${O(1.6)}/><rect x="${sx - 4}" y="${sy - 54}" width="8" height="13" fill="#f3b229" ${O(1.4)}/><circle cx="${sx}" cy="${sy - 49}" r="2.4" fill="#fff3dc" ${O(1)}/>`;
  for (let k = -2; k <= 2; k++) s += `<path d="M${sx + k * 5} ${sy - 30}v14" ${O(1.2)}/>`;
  s += `</g><text x="${sx}" y="${sy + 15}" text-anchor="middle" class="m-place">Courthouse Sq.</text>`;
  // trees
  const trees = [[20, 216], [104, 212], [116, 296], [148, 300], [210, 314], [346, 296], [352, 236], [14, 196], [330, 410], [350, 432], [20, 404], [228, 236]];
  for (const [x, y] of trees) {
    const r = 5 + R() * 2.5;
    const pts = []; for (let k = 0; k < 9; k++) { const a = k / 8 * Math.PI * 2; pts.push([x + Math.cos(a) * r * (.8 + R() * .35), y + Math.sin(a) * r * (.8 + R() * .35)]); }
    s += `<path d="M${x} ${y + r * .8}v4" ${O(1.6)}/><path d="${smoothPath(pts, true)}" fill="#7fb069" ${O(1.5)}/>`;
  }
  // title cartouche
  s += `<g transform="translate(14 488)"><rect width="134" height="38" rx="4" fill="#d63a2f" ${O(2.4)}/><rect x="3" y="3" width="128" height="32" rx="3" fill="none" stroke="#fff3dc" stroke-width="1"/>
    <text x="67" y="20" text-anchor="middle" class="m-title">Cordial Falls</text><text x="67" y="31" text-anchor="middle" class="m-title-sub">KENTUCKY \u00b7 EST. 1781</text></g>`;
  // compass rose
  s += `<g transform="translate(30 24)" class="m-compass">${iconUse('compass', INK, 0, 0, 24)}</g>`;
  s += '</g>';
  // border
  s += `<path d="${roughRect(4, 4, W - 8, H - 8, R, .6)}" class="m-border"/>`;
  s += `<path d="${roughRect(8, 8, W - 16, H - 16, R, .5)}" class="m-border2"/>`;
  return s;
}

/* Curve between two points used for the travelled trail. */
function trailCurve(a, b, seed) {
  const R = rng(seed * 7919 + 13);
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
  const bend = (R() - .5) * .5 * L;
  const c = [mx - dy / L * bend, my + dx / L * bend];
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14, u = 1 - t;
    pts.push([u * u * a.x + 2 * u * t * c[0] + t * t * b.x, u * u * a.y + 2 * u * t * c[1] + t * t * b.y]);
  }
  return smoothPath(wobble(pts, R, .9, 12));
}

/* ---------- the canvas rubber stamp ---------- */
function arcText(ctx, text, cx, cy, r, center, top, maxAngle, fontPx, family) {
  let px = fontPx;
  let widths, total;
  for (;;) {
    ctx.font = `${px}px ${family}`;
    const sp = px * .12;
    widths = [...text].map(ch => ctx.measureText(ch).width + sp);
    total = widths.reduce((a, b) => a + b, 0) - sp;
    if (total / r <= maxAngle || px < 8) break;
    px -= 1;
  }
  let a = center + (top ? -1 : 1) * (total / r) / 2;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  [...text].forEach((ch, i) => {
    const half = widths[i] / 2 / r;
    a += top ? half : -half;
    ctx.save();
    ctx.translate(cx + r * Math.cos(a), cy + r * Math.sin(a));
    ctx.rotate(top ? a + Math.PI / 2 : a - Math.PI / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    a += top ? half : -half;
  });
}
function fitText(ctx, text, x, y, maxW, px, family) {
  do { ctx.font = `${px}px ${family}`; px--; } while (ctx.measureText(text).width > maxW && px > 7);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}
const SLAB = '"Alfa Slab One", Georgia, serif', TYPE = '"Special Elite", "Courier New", monospace';

function stampShapePath(shape, S) {
  const c = S / 2, p = new Path2D();
  switch (shape) {
    case 'circle': case 'scallop': p.arc(c, c, S * .46, 0, Math.PI * 2); break;
    case 'oval': p.ellipse(c, c, S * .47, S * .36, 0, 0, Math.PI * 2); break;
    case 'arch': { const w = S * .7, x = c - w / 2, y = S * .08, h = S * .84; p.moveTo(x, y + w / 2); p.arc(c, y + w / 2, w / 2, Math.PI, 0); p.lineTo(x + w, y + h); p.lineTo(x, y + h); p.closePath(); break; }
    case 'ticket': { const w = S * .9, h = S * .62, x = c - w / 2, y = c - h / 2, n = S * .07; p.moveTo(x + n, y); p.lineTo(x + w - n, y); p.arc(x + w, y, n, Math.PI, Math.PI / 2, true); p.lineTo(x + w, y + h - n); p.arc(x + w, y + h, n, -Math.PI / 2, Math.PI, true); p.lineTo(x + n, y + h); p.arc(x, y + h, n, 0, -Math.PI / 2, true); p.lineTo(x, y + n); p.arc(x, y, n, Math.PI / 2, 0, true); p.closePath(); break; }
    case 'octagon': { for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; const fn = i ? 'lineTo' : 'moveTo'; p[fn](c + S * .47 * Math.cos(a), c + S * .47 * Math.sin(a)); } p.closePath(); break; }
    case 'rect': { const w = S * .84, h = S * .66; p.rect(c - w / 2, c - h / 2, w, h); break; }
    case 'shield': { const w = S * .74, x = c - w / 2, y = S * .08; p.moveTo(x, y); p.lineTo(x + w, y); p.lineTo(x + w, y + S * .42); p.quadraticCurveTo(x + w, y + S * .74, c, y + S * .86); p.quadraticCurveTo(x, y + S * .74, x, y + S * .42); p.closePath(); break; }
    case 'diamond': { p.moveTo(c, S * .03); p.lineTo(S * .97, c); p.lineTo(c, S * .97); p.lineTo(S * .03, c); p.closePath(); break; }
    case 'banner': { const w = S * .96, h = S * .56, x = c - w / 2, y = c - h / 2, f = S * .09; p.moveTo(x, y); p.lineTo(x + w, y); p.lineTo(x + w - f, c); p.lineTo(x + w, y + h); p.lineTo(x, y + h); p.lineTo(x + f, c); p.closePath(); break; }
  }
  return p;
}

/* Render a bar's stamp. Returns a canvas (S×S). meta: { date: 'DEC 21 2026', no: 3, seed } */
function renderStamp(bar, meta = {}, S = 320) {
  const cv = document.createElement('canvas'); cv.width = cv.height = S;
  const ctx = cv.getContext('2d');
  const col = bar.color, c = S / 2, st = bar.stamp, shape = st.shape;
  ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineJoin = 'round';
  const outline = stampShapePath(shape, S);
  // outer + inner border
  ctx.lineWidth = S * .028; ctx.stroke(outline);
  ctx.save(); ctx.translate(c, c); ctx.scale(.88, .88); ctx.translate(-c, -c); ctx.lineWidth = S * .012; ctx.stroke(outline); ctx.restore();
  if (shape === 'scallop') { // scalloped edge ring
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; ctx.beginPath(); ctx.arc(c + Math.cos(a) * S * .47, c + Math.sin(a) * S * .47, S * .03, 0, Math.PI * 2); ctx.fill(); }
  }
  const date = meta.date || '', no = meta.no ? `No. ${meta.no}` : '';
  if (shape === 'circle' || shape === 'scallop') {
    arcText(ctx, st.top, c, c, S * .34, -Math.PI / 2, true, Math.PI * .95, S * .085, SLAB);
    arcText(ctx, st.bottom, c, c, S * .345, Math.PI / 2, false, Math.PI * .7, S * .06, TYPE);
    ctx.beginPath(); ctx.arc(c, c, S * .25, 0, Math.PI * 2); ctx.lineWidth = S * .01; ctx.stroke();
    drawIconCanvas(ctx, bar.icon, col, c, c - S * .05, S * .27);
    fitText(ctx, date, c, c + S * .135, S * .36, S * .05, TYPE);
    for (const sgn of [-1, 1]) { ctx.save(); ctx.translate(c + sgn * S * .34, c); ctx.fill(new Path2D(G.star(0, 0, S * .025, S * .011))); ctx.restore(); }
  } else if (shape === 'arch') {
    arcText(ctx, st.top, c, S * .08 + S * .35, S * .27, -Math.PI / 2, true, Math.PI * .92, S * .07, SLAB);
    drawIconCanvas(ctx, bar.icon, col, c, S * .47, S * .28);
    ctx.fillRect(c - S * .24, S * .64, S * .48, S * .008);
    fitText(ctx, st.bottom, c, S * .7, S * .5, S * .06, TYPE);
    fitText(ctx, date, c, S * .79, S * .5, S * .05, TYPE);
  } else if (shape === 'ticket' || shape === 'rect' || shape === 'oval') {
    const w = shape === 'oval' ? S * .6 : S * .7;
    fitText(ctx, st.top, c, c - S * .17, w, S * .075, SLAB);
    drawIconCanvas(ctx, bar.icon, col, c - S * .17, c + S * .02, S * .19);
    fitText(ctx, no || '\u2605', c + S * .1, c - S * .02, S * .3, S * .07, SLAB);
    fitText(ctx, date, c + S * .1, c + S * .06, S * .32, S * .045, TYPE);
    fitText(ctx, st.bottom, c, c + S * .17, w * .9, S * .05, TYPE);
    if (shape === 'ticket') { ctx.setLineDash([S * .015, S * .015]); ctx.lineWidth = S * .008; ctx.beginPath(); ctx.moveTo(c - S * .36, c + S * .11); ctx.lineTo(c + S * .36, c + S * .11); ctx.stroke(); ctx.setLineDash([]); }
  } else if (shape === 'octagon') {
    arcText(ctx, st.top, c, c, S * .34, -Math.PI / 2, true, Math.PI * .8, S * .075, SLAB);
    drawIconCanvas(ctx, bar.icon, col, c, c - S * .03, S * .28);
    fitText(ctx, st.bottom, c, c + S * .18, S * .44, S * .055, TYPE);
    fitText(ctx, date, c, c + S * .27, S * .4, S * .045, TYPE);
  } else if (shape === 'shield') {
    fitText(ctx, st.top, c, S * .2, S * .58, S * .07, SLAB);
    ctx.fillRect(c - S * .26, S * .26, S * .52, S * .008);
    drawIconCanvas(ctx, bar.icon, col, c, S * .42, S * .24);
    fitText(ctx, st.bottom, c, S * .6, S * .48, S * .05, TYPE);
    fitText(ctx, date, c, S * .69, S * .36, S * .045, TYPE);
  } else if (shape === 'diamond') {
    drawIconCanvas(ctx, bar.icon, col, c, c - S * .2, S * .17);
    fitText(ctx, st.top, c, c - S * .04, S * .62, S * .07, SLAB);
    fitText(ctx, st.bottom, c, c + S * .07, S * .5, S * .045, TYPE);
    fitText(ctx, date, c, c + S * .17, S * .34, S * .042, TYPE);
  } else if (shape === 'banner') {
    drawIconCanvas(ctx, bar.icon, col, c - S * .28, c, S * .2);
    fitText(ctx, st.top, c + S * .07, c - S * .08, S * .56, S * .085, SLAB);
    fitText(ctx, st.bottom, c + S * .07, c + S * .03, S * .5, S * .05, TYPE);
    fitText(ctx, date, c + S * .07, c + S * .11, S * .4, S * .045, TYPE);
  }
  inkify(ctx, S, meta.seed || 7);
  return cv;
}
/* Rubber-stamp wear: pinholes, dry patches, a lighter edge. */
function inkify(ctx, S, seed) {
  const R = rng(seed * 31 + 5);
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < S * 3.2; i++) {
    const x = R() * S, y = R() * S, r = R() * S * .006 + .3;
    ctx.globalAlpha = .35 + R() * .6;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 7; i++) { // dry blotches
    const x = R() * S, y = R() * S, r = S * (.04 + R() * .07);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // one side pressed lighter
  const a = R() * Math.PI * 2;
  const g2 = ctx.createLinearGradient(S / 2 + Math.cos(a) * S / 2, S / 2 + Math.sin(a) * S / 2, S / 2, S / 2);
  g2.addColorStop(0, 'rgba(0,0,0,.45)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g2; ctx.fillRect(0, 0, S, S);
  ctx.restore();
}
const _stampCache = new Map();
function stampURL(bar, meta, S = 320) {
  const key = `${bar.id}|${meta.date}|${meta.no}|${meta.seed}|${S}`;
  if (!_stampCache.has(key)) _stampCache.set(key, renderStamp(bar, meta, S).toDataURL('image/png'));
  return _stampCache.get(key);
}
