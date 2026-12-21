/* The Lost Ale Trail: bar mascots.
   Rubber-hose cartoon characters drawn in SVG: chunky ink outlines, flat red/cream/mustard color,
   big pie-eyes and white gloves. Every mascot shares the same rig so CSS can make them bounce,
   wave, do a double-take, cheer, faint or wink:
     .mc-all  whole figure (bob / jump / faint)     .mc-face  eyes, brows, mouth (double-take)
     .mc-arm-l / .mc-arm-r  rotate at the shoulder   .mc-eye-l / .mc-eye-r  blink / wink
     .mc-m-def / .mc-m-o / .mc-m-open  mouths swapped per mood     .mc-ko  knocked-out eyes      */
const MC = {
  INK: '#2b1b14', RED: '#d63a2f', CREAM: '#fff3dc', MUST: '#f3b229', WHITE: '#fffaf0',
  PINK: '#f08ca0', ORANGE: '#e7782f', TEAL: '#3c9aa3', OAK: '#c27637', CHEST: '#b9622a',
  GREY: '#a29c92', AMBER: '#f2a93b', RUST: '#c8642f', TONGUE: '#e8604f', MOUTH: '#6e1a14'
};
const MO = (w = 5) => `stroke="${MC.INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

const MK = {
  eyes(cx, cy, o = {}) {
    const rx = o.rx || 12, ry = o.ry || 16, gap = o.gap || 28, lx = cx - gap / 2, rxp = cx + gap / 2;
    const one = (x, side) => `<g class="mc-eye mc-eye-${side}">
      <ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${MC.WHITE}" ${MO(4)}/>
      <g class="mc-pupil"><ellipse cx="${x + rx * .22}" cy="${cy + ry * .18}" rx="${rx * .5}" ry="${ry * .56}" fill="${MC.INK}"/>
      <circle cx="${x + rx * .36}" cy="${cy - ry * .06}" r="${rx * .18}" fill="${MC.WHITE}"/></g>
      ${o.lash ? `<path d="M${x - rx * .7} ${cy - ry * .8}l-6 -7M${x} ${cy - ry * 1.02}l0 -8M${x + rx * .7} ${cy - ry * .8}l6 -7" ${MO(3)}/>` : ''}</g>`;
    const ko = x => `<path d="M${x - rx * .7} ${cy - ry * .55}L${x + rx * .7} ${cy + ry * .55}M${x + rx * .7} ${cy - ry * .55}L${x - rx * .7} ${cy + ry * .55}" ${MO(4.5)}/>`;
    const brows = o.brows === 'grump'
      ? `<path d="M${lx - rx} ${cy - ry - 9}L${lx + rx} ${cy - ry + 1}M${rxp + rx} ${cy - ry - 9}L${rxp - rx} ${cy - ry + 1}" ${MO(6)}/>`
      : `<path d="M${lx - rx * .9} ${cy - ry - 5}Q${lx} ${cy - ry - 13} ${lx + rx * .9} ${cy - ry - 6}M${rxp - rx * .9} ${cy - ry - 6}Q${rxp} ${cy - ry - 13} ${rxp + rx * .9} ${cy - ry - 5}" ${MO(4)} fill="none"/>`;
    return `<g class="mc-brows">${o.noBrows ? '' : brows}</g>${one(lx, 'l')}${one(rxp, 'r')}<g class="mc-ko">${ko(lx)}${ko(rxp)}</g>
      <path class="mc-spark" d="${G.star(rxp + rx + 12, cy - ry - 4, 8, 3)}" fill="${MC.MUST}" ${MO(2.5)}/>`;
  },
  // three mouths; per-mascot default, plus a shared surprised "o" and an open cheer grin
  mouths(cx, cy, def, w = 26) {
    return `<g class="mc-m-def">${def}</g>
      <g class="mc-m-o"><ellipse cx="${cx}" cy="${cy + 2}" rx="7" ry="9" fill="${MC.MOUTH}" ${MO(4)}/></g>
      <g class="mc-m-open"><path d="M${cx - w / 2} ${cy - 4}Q${cx} ${cy - 1} ${cx + w / 2} ${cy - 4}Q${cx + w / 2 - 2} ${cy + 20} ${cx} ${cy + 20}Q${cx - w / 2 + 2} ${cy + 20} ${cx - w / 2} ${cy - 4}Z" fill="${MC.MOUTH}" ${MO(4)}/>
        <path d="M${cx - 8} ${cy + 15}Q${cx} ${cy + 7} ${cx + 8} ${cy + 15}Q${cx} ${cy + 20} ${cx - 8} ${cy + 15}Z" fill="${MC.TONGUE}"/></g>`;
  },
  smile(cx, cy, w = 26) {
    return `<path d="M${cx - w / 2} ${cy - 3}Q${cx} ${cy + 18} ${cx + w / 2} ${cy - 3}Q${cx} ${cy + 5} ${cx - w / 2} ${cy - 3}Z" fill="${MC.MOUTH}" ${MO(4)}/>`;
  },
  arm(side, s, c, h, glove = MC.WHITE) {
    return `<g class="mc-arm mc-arm-${side}" style="transform-origin:${s[0]}px ${s[1]}px">
      <path d="M${s[0]} ${s[1]}Q${c[0]} ${c[1]} ${h[0]} ${h[1]}" fill="none" ${MO(7)}/>
      ${MK.glove(c, h, glove, side)}</g>`;
  },
  glove(c, h, fill, side) {
    const dx = h[0] - c[0], dy = h[1] - c[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const ang = Math.atan2(uy, ux) * 180 / Math.PI, s = side === 'l' ? -1 : 1;
    const tx = h[0] - uy * 9 * s + ux * 1, ty = h[1] + ux * 9 * s + uy * 1;
    return `<ellipse cx="${(h[0] - ux * 9).toFixed(1)}" cy="${(h[1] - uy * 9).toFixed(1)}" rx="4.5" ry="9" fill="${fill}" ${MO(3.5)} transform="rotate(${ang.toFixed(0)} ${(h[0] - ux * 9).toFixed(1)} ${(h[1] - uy * 9).toFixed(1)})"/>
      <ellipse cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" rx="5.5" ry="4" fill="${fill}" ${MO(3.5)} transform="rotate(${ang.toFixed(0)} ${tx.toFixed(1)} ${ty.toFixed(1)})"/>
      <circle cx="${(h[0] + ux * 2).toFixed(1)}" cy="${(h[1] + uy * 2).toFixed(1)}" r="10.5" fill="${fill}" ${MO(4)}/>
      <path d="M${(h[0] + ux * 6 - uy * 4).toFixed(1)} ${(h[1] + uy * 6 + ux * 4).toFixed(1)}l${(-ux * 5).toFixed(1)} ${(-uy * 5).toFixed(1)}" ${MO(2.5)}/>`;
  },
  legs(xl, xr, hip, foot = 199, shoe = MC.INK) {
    const sh = (x, d) => `<path d="M${x} ${hip}Q${x + d * 3} ${(hip + foot) / 2} ${x + d * 4} ${foot - 4}" fill="none" ${MO(7.5)}/>
      <ellipse cx="${x + d * 11}" cy="${foot}" rx="15" ry="8" fill="${shoe}" ${MO(4)}/><ellipse cx="${x + d * 15}" cy="${foot - 3}" rx="4" ry="2" fill="${MC.WHITE}" opacity=".7"/>`;
    return `<g class="mc-legs">${sh(xl, -1)}${sh(xr, 1)}</g>`;
  },
  gloss(d) { return `<path d="${d}" fill="none" stroke="${MC.WHITE}" stroke-width="6" stroke-linecap="round" opacity=".55"/>`; }
};

/* Each mascot: back (behind body), body, face {eyes, mouth}, arms, legs, front (accessories). */
const MASCOTS = {
  still: { // Uncle Oakley: a mustachioed bourbon barrel in a straw boater
    name: 'Uncle Oakley', kind: 'bourbon barrel',
    draw() {
      return {
        legs: MK.legs(80, 120, 164),
        body: `<path d="M60 54Q46 111 60 168H140Q154 111 140 54Z" fill="${MC.OAK}" ${MO()}/>
          <path d="M82 60Q77 111 82 166M118 60Q123 111 118 166" fill="none" ${MO(2.5)} opacity=".45"/>
          <path d="M53 80Q100 90 147 80M53 146Q100 156 147 146" fill="none" ${MO(8)}/>
          <path d="M53 80Q100 90 147 80M53 146Q100 156 147 146" fill="none" stroke="#7d7466" stroke-width="3"/>
          ${MK.gloss('M66 96Q62 114 66 134')}<ellipse cx="100" cy="54" rx="40" ry="9" fill="#e09a55" ${MO()}/>`,
        face: MK.eyes(100, 102, { gap: 30 }) + `<ellipse cx="100" cy="118" rx="9" ry="7" fill="#e2664f" ${MO(3.5)}/>` +
          MK.mouths(100, 136, MK.smile(100, 136, 24)) +
          `<path d="M100 122C92 116 80 118 74 126C70 132 62 131 60 124C59 137 76 140 86 134C92 131 97 130 100 130C103 130 108 131 114 134C124 140 141 137 140 124C138 131 130 132 126 126C120 118 108 116 100 122Z" fill="${MC.INK}"/>`,
        arms: MK.arm('l', [57, 112], [36, 118], [34, 140]) + MK.arm('r', [143, 112], [164, 118], [166, 138]),
        front: `<g transform="rotate(-9 100 46)"><ellipse cx="100" cy="48" rx="46" ry="8" fill="${MC.MUST}" ${MO(4)}/>
          <path d="M77 47V30Q100 25 123 30V47Q100 51 77 47Z" fill="${MC.MUST}" ${MO(4)}/><path d="M77 39Q100 43 123 39V46Q100 50 77 46Z" fill="${MC.RED}" ${MO(3)}/></g>`
      };
    }
  },
  filly: { // Sir Trotsworth: a thoroughbred in a polka-dot bow tie
    name: 'Sir Trotsworth', kind: 'thoroughbred',
    draw() {
      return {
        legs: MK.legs(84, 116, 170, 199, MC.INK),
        back: `<path d="M70 50L58 14L90 38Z" fill="${MC.CHEST}" ${MO()}/><path d="M70 42L64 24L80 37Z" fill="${MC.PINK}"/>
          <path d="M130 50L142 14L110 38Z" fill="${MC.CHEST}" ${MO()}/><path d="M130 42L136 24L120 37Z" fill="${MC.PINK}"/>`,
        body: `<path d="M68 60C64 30 136 30 132 60C136 88 152 118 148 142C144 172 56 172 52 142C48 118 64 88 68 60Z" fill="${MC.CHEST}" ${MO()}/>
          <path d="M95 52Q100 48 105 52L108 118Q100 122 92 118Z" fill="${MC.CREAM}"/>
          <ellipse cx="100" cy="146" rx="40" ry="23" fill="#ecbb8f" ${MO()}/>
          <ellipse cx="85" cy="140" rx="4.5" ry="6.5" fill="${MC.INK}"/><ellipse cx="115" cy="140" rx="4.5" ry="6.5" fill="${MC.INK}"/>
          <path d="M80 40Q86 16 100 32Q108 12 118 36Q112 28 104 44Q96 30 90 46Z" fill="#3b2216" ${MO(3.5)}/>
          ${MK.gloss('M62 110Q60 124 64 136')}`,
        face: MK.eyes(100, 82, { gap: 36, rx: 13, ry: 17 }) +
          MK.mouths(100, 154, `<path d="M80 152Q100 168 120 152" fill="none" ${MO(4.5)}/><path d="M94 159h12v6h-12z" fill="${MC.WHITE}" ${MO(2.5)}/>`, 24),
        arms: MK.arm('l', [56, 128], [34, 132], [32, 154]) + MK.arm('r', [144, 128], [166, 132], [168, 152]),
        front: `<g transform="translate(100 176)"><path d="M0 0L-24 -11V11Z" fill="${MC.RED}" ${MO(4)}/><path d="M0 0L24 -11V11Z" fill="${MC.RED}" ${MO(4)}/>
          <circle cx="-15" cy="-3" r="2.6" fill="${MC.CREAM}"/><circle cx="-12" cy="5" r="2.2" fill="${MC.CREAM}"/><circle cx="15" cy="-3" r="2.6" fill="${MC.CREAM}"/><circle cx="12" cy="5" r="2.2" fill="${MC.CREAM}"/>
          <rect x="-6" y="-7" width="12" height="14" rx="3" fill="${MC.RED}" ${MO(4)}/></g>`
      };
    }
  },
  paddle: { // Ol' Grumbles: a grumpy riverboat, arms akimbo, stacks puffing
    name: "Ol' Grumbles", kind: 'riverboat',
    draw() {
      const spokes = Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `M0 0L${(Math.cos(a) * 22).toFixed(1)} ${(Math.sin(a) * 22).toFixed(1)}`; }).join('');
      return {
        back: `<g transform="translate(160 130)"><g class="mc-spin"><circle r="24" fill="${MC.RED}" ${MO()}/><circle r="15" fill="${MC.CREAM}" ${MO(3)}/><path d="${spokes}" ${MO(4)}/></g></g>
          <g transform="translate(40 130)"><g class="mc-spin"><circle r="24" fill="${MC.RED}" ${MO()}/><circle r="15" fill="${MC.CREAM}" ${MO(3)}/><path d="${spokes}" ${MO(4)}/></g></g>
          <g class="mc-smoke"><circle cx="82" cy="20" r="9" fill="${MC.CREAM}" ${MO(3)}/><circle cx="122" cy="14" r="7" fill="${MC.CREAM}" ${MO(3)}/><circle cx="90" cy="6" r="6" fill="${MC.CREAM}" ${MO(3)}/></g>
          <path d="M76 66V34H90V66ZM110 66V34H124V66Z" fill="${MC.INK}"/><path d="M72 36l4 -8 3 6 4 -7 3 7 4 -6 2 8ZM106 36l4 -8 3 6 4 -7 3 7 4 -6 2 8Z" fill="${MC.INK}" ${MO(2.5)}/>`,
        legs: MK.legs(82, 118, 166),
        body: `<path d="M54 76H146V122H54Z" fill="${MC.CREAM}" ${MO()}/><path d="M46 78L56 64H144L154 78Z" fill="${MC.RED}" ${MO()}/>
          <path d="M34 118H166L152 164Q100 174 48 164Z" fill="${MC.RED}" ${MO()}/><path d="M40 130H160L157 140H43Z" fill="${MC.CREAM}" ${MO(3)}/>
          ${MK.gloss('M48 150Q56 160 72 162')}`,
        face: MK.eyes(100, 98, { gap: 40, rx: 14, ry: 14, brows: 'grump' }) +
          MK.mouths(100, 154, `<path d="M82 158Q100 144 118 158" fill="none" ${MO(5)}/>`, 26),
        arms: MK.arm('l', [44, 124], [12, 124], [30, 152]) + MK.arm('r', [156, 124], [188, 124], [170, 152]),
        front: ''
      };
    }
  },
  fox: { // Foxy Fiddlesticks: a fox with a fiddle tucked under one arm
    name: 'Foxy Fiddlesticks', kind: 'fiddle-playing fox',
    draw() {
      return {
        back: `<g class="mc-tail" style="transform-origin:120px 160px"><path d="M118 162C172 166 186 112 164 80C156 112 140 134 114 140Z" fill="${MC.ORANGE}" ${MO()}/><path d="M164 80C176 96 178 112 172 124C164 112 160 98 164 80Z" fill="${MC.CREAM}" ${MO(3)}/></g>`,
        legs: MK.legs(86, 114, 170),
        body: `<path d="M74 176C68 140 80 118 100 118C120 118 132 140 126 176Z" fill="${MC.ORANGE}" ${MO()}/><ellipse cx="100" cy="152" rx="15" ry="19" fill="${MC.CREAM}"/>
          <path d="M60 64L56 16L94 46Z" fill="${MC.ORANGE}" ${MO()}/><path d="M59 40L57 18L76 33Z" fill="${MC.INK}"/>
          <path d="M140 64L144 16L106 46Z" fill="${MC.ORANGE}" ${MO()}/><path d="M141 40L143 18L124 33Z" fill="${MC.INK}"/>
          <circle cx="100" cy="84" r="46" fill="${MC.ORANGE}" ${MO()}/>
          <path d="M56 92Q66 132 100 134Q134 132 144 92Q122 106 100 112Q78 106 56 92Z" fill="${MC.CREAM}" ${MO(3.5)}/>
          <ellipse cx="100" cy="114" rx="9" ry="6.5" fill="${MC.INK}"/>${MK.gloss('M66 66Q62 78 64 92')}`,
        face: MK.eyes(100, 84, { gap: 32, rx: 12, ry: 16, lash: false }) +
          MK.mouths(100, 124, `<path d="M90 122Q95 128 100 122Q105 128 110 122" fill="none" ${MO(3.5)}/>`, 20),
        arms: MK.arm('l', [80, 132], [56, 140], [50, 152]) + MK.arm('r', [120, 132], [146, 136], [158, 118]),
        front: `<g transform="rotate(-28 44 156)"><path d="M44 124C36 124 32 132 36 140C30 146 30 160 44 166C58 160 58 146 52 140C56 132 52 124 44 124Z" fill="#a4521f" ${MO(3.5)}/>
          <path d="M44 124V100" ${MO(5)}/><path d="M40 134h8M40 150q4 3 8 0" ${MO(2)}/></g><path d="M150 132L176 92" ${MO(3)}/>`
      };
    }
  },
  lantern: { // Lil' Flicker: a cheerful lantern, flame for hair
    name: "Lil' Flicker", kind: 'lantern',
    draw() {
      return {
        back: `<circle class="mc-glow" cx="100" cy="104" r="76" fill="${MC.MUST}" opacity=".28"/><circle cx="100" cy="24" r="12" fill="none" ${MO(5)}/>`,
        legs: MK.legs(84, 116, 164),
        body: `<path d="M64 54Q100 22 136 54Z" fill="${MC.RED}" ${MO()}/><rect x="58" y="50" width="84" height="10" rx="4" fill="${MC.INK}"/>
          <rect x="66" y="58" width="68" height="96" rx="14" fill="#ffe39c" ${MO()}/>
          <g class="mc-flame" style="transform-origin:100px 96px"><path d="M100 64C112 76 112 88 100 94C88 88 88 76 100 64Z" fill="${MC.RED}" ${MO(3)}/><path d="M100 74C106 81 106 87 100 90C94 87 94 81 100 74Z" fill="${MC.MUST}"/></g>
          ${MK.gloss('M74 72V120')}<rect x="58" y="152" width="84" height="13" rx="4" fill="${MC.RED}" ${MO()}/>`,
        face: MK.eyes(100, 112, { gap: 28, rx: 11, ry: 14 }) + MK.mouths(100, 134, MK.smile(100, 134, 22), 22),
        arms: MK.arm('l', [66, 116], [44, 120], [40, 142]) + MK.arm('r', [134, 116], [156, 120], [160, 142]),
        front: ''
      };
    }
  },
  porch: { // Possum Pete: plays dead when startled
    name: 'Possum Pete', kind: 'possum',
    draw() {
      return {
        back: `<g class="mc-tail" style="transform-origin:130px 160px"><path d="M128 162C172 170 182 130 162 118C150 112 140 126 152 132" fill="none" ${MO(14)}/><path d="M128 162C172 170 182 130 162 118C150 112 140 126 152 132" fill="none" stroke="${MC.PINK}" stroke-width="7" stroke-linecap="round"/></g>`,
        legs: MK.legs(84, 116, 168, 199, MC.PINK),
        body: `<ellipse cx="100" cy="134" rx="46" ry="42" fill="${MC.GREY}" ${MO()}/><ellipse cx="100" cy="146" rx="26" ry="24" fill="${MC.CREAM}"/>
          <circle cx="64" cy="52" r="15" fill="${MC.INK}"/><circle cx="64" cy="53" r="8" fill="${MC.PINK}"/><circle cx="136" cy="52" r="15" fill="${MC.INK}"/><circle cx="136" cy="53" r="8" fill="${MC.PINK}"/>
          <path d="M60 80C60 48 140 48 140 80C140 100 116 110 104 124Q100 128 96 124C84 110 60 100 60 80Z" fill="${MC.WHITE}" ${MO()}/>
          <path d="M100 52Q94 64 100 74Q106 64 100 52Z" fill="${MC.GREY}"/><ellipse cx="100" cy="122" rx="7.5" ry="5.5" fill="${MC.PINK}" ${MO(3)}/>`,
        face: MK.eyes(100, 82, { gap: 30, rx: 11, ry: 14 }) +
          MK.mouths(100, 136, `<path d="M90 134Q100 142 110 134" fill="none" ${MO(3.5)}/><path d="M97 137v5h6v-5" fill="${MC.WHITE}" ${MO(2)}/>`, 18),
        arms: MK.arm('l', [60, 124], [40, 130], [40, 150], MC.PINK) + MK.arm('r', [140, 124], [160, 130], [160, 150], MC.PINK),
        front: ''
      };
    }
  },
  shoe: { // Lucky Lou: a rusty horseshoe standing on its own two prongs
    name: 'Lucky Lou', kind: 'horseshoe',
    draw() {
      const holes = [[54, 160], [54, 134], [58, 108], [146, 160], [146, 134], [142, 108]].map(([x, y]) => `<rect x="${x - 3}" y="${y - 5}" width="6" height="10" rx="2" fill="${MC.INK}"/>`).join('');
      return {
        body: `<path d="M44 196V112C44 28 156 28 156 112V196H118V116C118 90 82 90 82 116V196Z" fill="${MC.RUST}" ${MO()}/>
          <path d="M44 112C44 60 70 40 100 40" fill="none" stroke="#e39a63" stroke-width="7" stroke-linecap="round" opacity=".8"/>
          ${holes}<path d="M40 192H86V200H40ZM114 192H160V200H114Z" fill="${MC.INK}" ${MO(3)}/>`,
        face: MK.eyes(100, 67, { gap: 30, rx: 11, ry: 13 }) + MK.mouths(100, 84, MK.smile(100, 84, 20), 18),
        arms: MK.arm('l', [46, 122], [22, 128], [22, 150]) + MK.arm('r', [154, 122], [178, 128], [178, 150]),
        front: ''
      };
    }
  },
  dusty: { // Professor Dog-Ear: a book in round spectacles
    name: 'Professor Dog-Ear', kind: 'book',
    draw() {
      return {
        legs: MK.legs(84, 116, 170),
        back: `<path d="M66 46H144Q152 46 152 54V176H72Z" fill="${MC.CREAM}" ${MO()}/><path d="M146 60V170M150 60V170" ${MO(1.5)} opacity=".5"/>`,
        body: `<path d="M58 40H120L140 60V174H58Q52 174 52 168V46Q52 40 58 40Z" fill="${MC.RED}" ${MO()}/>
          <path d="M120 40V60H140Z" fill="#f6d9b0" ${MO(4)}/><path d="M64 42V172" ${MO(3)} opacity=".5"/>
          <path d="M76 150H128M80 160H124" fill="none" stroke="${MC.MUST}" stroke-width="4" stroke-linecap="round"/>
          <g class="mc-tail" style="transform-origin:110px 172px"><path d="M104 172V196L110 190L116 196V172Z" fill="${MC.MUST}" ${MO(3)}/></g>`,
        face: MK.eyes(98, 96, { gap: 36, rx: 11, ry: 14 }) +
          `<circle cx="80" cy="96" r="18" fill="none" ${MO(4)}/><circle cx="116" cy="96" r="18" fill="none" ${MO(4)}/><path d="M92 92Q98 86 104 92" fill="none" ${MO(4)}/>` +
          MK.mouths(98, 130, MK.smile(98, 130, 22), 22),
        arms: MK.arm('l', [55, 116], [34, 120], [32, 142]) + MK.arm('r', [139, 116], [162, 120], [164, 142]),
        front: ''
      };
    }
  },
  mule: { // Miss Maybelle: a beer mug in an enormous Derby hat
    name: 'Miss Maybelle', kind: 'beer mug',
    draw() {
      return {
        back: `<path d="M136 92C174 92 174 154 136 154" fill="none" ${MO(15)}/><path d="M136 92C174 92 174 154 136 154" fill="none" stroke="#ffd98a" stroke-width="7"/>`,
        legs: MK.legs(84, 116, 174),
        body: `<rect x="56" y="80" width="84" height="96" rx="10" fill="${MC.AMBER}" ${MO()}/>
          ${MK.gloss('M68 100V160')}<circle cx="122" cy="160" r="3" fill="${MC.WHITE}" opacity=".7"/><circle cx="128" cy="146" r="2" fill="${MC.WHITE}" opacity=".7"/>
          <path d="M50 92C44 78 58 68 68 72C72 60 92 60 98 68C104 58 124 60 128 72C140 68 152 80 146 92C148 104 136 106 134 98Q132 110 124 102Q100 100 70 102Q62 108 58 98Q48 102 50 92Z" fill="${MC.CREAM}" ${MO()}/>`,
        face: MK.eyes(98, 124, { gap: 32, rx: 12, ry: 15, lash: true, noBrows: true }) +
          `<circle cx="70" cy="146" r="7" fill="${MC.PINK}" opacity=".8"/><circle cx="126" cy="146" r="7" fill="${MC.PINK}" opacity=".8"/>` +
          MK.mouths(98, 152, `<path d="M88 150Q93 146 98 150Q103 146 108 150Q103 160 98 160Q93 160 88 150Z" fill="${MC.RED}" ${MO(3)}/>`, 20),
        arms: MK.arm('l', [58, 128], [36, 132], [34, 154]) + MK.arm('r', [138, 160], [160, 168], [168, 186]),
        front: `<g transform="rotate(-10 100 60)"><ellipse cx="100" cy="64" rx="66" ry="13" fill="${MC.RED}" ${MO()}/>
          <path d="M70 62Q70 28 100 28Q130 28 130 62Z" fill="${MC.RED}" ${MO()}/><path d="M71 52Q100 58 129 52V60Q100 66 71 60Z" fill="${MC.MUST}" ${MO(3)}/>
          <path d="M126 40Q150 10 170 18Q150 24 132 50Z" fill="${MC.CREAM}" ${MO(3)}/>
          ${[[62, 50, MC.PINK], [78, 40, MC.CREAM], [56, 64, MC.MUST]].map(([x, y, c]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-7" rx="5" ry="7" fill="${c}" ${MO(2.5)} transform="rotate(${a})"/>`).join('')}<circle r="4" fill="${MC.RED}" ${MO(2)}/></g>`).join('')}</g>`
      };
    }
  },
  catfish: { // Whiskers: a neon catfish with a buzzing pink glow
    name: 'Whiskers', kind: 'neon catfish',
    draw() {
      const body = 'M100 36C150 36 162 90 152 126C144 156 122 172 100 172C78 172 56 156 48 126C38 90 50 36 100 36Z';
      return {
        back: `<path class="mc-glow" d="${body}" fill="none" stroke="#ff5fa8" stroke-width="16" opacity=".35"/>
          <path d="M82 42Q98 6 124 38Z" fill="#2c7f87" ${MO()}/>`,
        legs: MK.legs(84, 116, 168),
        body: `<path d="${body}" fill="${MC.TEAL}" ${MO()}/><path d="M58 128Q100 176 142 128Q140 160 100 170Q60 160 58 128Z" fill="${MC.CREAM}"/>
          <circle cx="62" cy="58" r="4" fill="#2c7f87"/><circle cx="140" cy="62" r="5" fill="#2c7f87"/><circle cx="148" cy="80" r="3" fill="#2c7f87"/>${MK.gloss('M60 74Q54 92 58 108')}`,
        face: MK.eyes(100, 78, { gap: 44, rx: 13, ry: 16 }) +
          `<g class="mc-whisk" style="transform-origin:100px 116px"><path d="M70 116C44 116 30 136 18 126M74 122C54 130 48 150 34 150M130 116C156 116 170 136 182 126M126 122C146 130 152 150 166 150" fill="none" ${MO(4)}/></g>` +
          MK.mouths(100, 114, `<path d="M66 110Q100 134 134 110Q100 120 66 110Z" fill="${MC.MOUTH}" ${MO(4)}/>`, 30),
        arms: MK.arm('l', [52, 120], [30, 126], [28, 148]) + MK.arm('r', [148, 120], [170, 126], [172, 148]),
        front: ''
      };
    }
  }
};

function mascotSVG(id, cls = '', state = 'idle', attrs = '') {
  const m = MASCOTS[id]; if (!m) return '';
  const d = m.draw();
  return `<svg class="mascot mc-${id} mc-${state} ${cls}" viewBox="0 -6 200 222" ${attrs} aria-hidden="true">
    <ellipse class="mc-shadow" cx="100" cy="206" rx="60" ry="7" fill="${MC.INK}" opacity=".16"/>
    <g class="mc-all">${d.back || ''}${d.legs || ''}${d.body}<g class="mc-face">${d.face}</g>${d.arms}${d.front || ''}</g></svg>`;
}

const MASCOT_STATES = ['idle', 'hello', 'take', 'cheer', 'faint', 'wink'];
/* Switch a mascot's mood. With ms, it returns to `then` afterwards. */
function mascotReact(where, state, ms, then = 'idle') {
  const svg = where && (where.matches && where.matches('svg.mascot') ? where : where.querySelector && where.querySelector('svg.mascot'));
  if (!svg) return;
  clearTimeout(svg._mcT);
  MASCOT_STATES.forEach(s => svg.classList.remove('mc-' + s));
  void svg.getBoundingClientRect();
  svg.classList.add('mc-' + state);
  if (ms) svg._mcT = setTimeout(() => mascotReact(svg, then), ms);
}

/* Comic starburst with a shout in it ("POW!", "WOW!") */
function burstSVG(word = 'POW!', fill = MC.MUST, cls = '') {
  const pts = []; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, r = i % 2 ? 62 : 96 + (i % 4 === 0 ? 8 : 0); pts.push(`${(100 + Math.cos(a) * r).toFixed(1)},${(100 + Math.sin(a) * r * .8).toFixed(1)}`); }
  return `<svg class="burst ${cls}" viewBox="0 0 200 200" aria-hidden="true"><polygon points="${pts.join(' ')}" fill="${fill}" ${MO(5)}/>
    <text x="100" y="114" text-anchor="middle" font-family="Alfa Slab One, Georgia, serif" font-size="${word.length > 4 ? 36 : 44}" fill="${MC.RED}" stroke="${MC.INK}" stroke-width="2.5" paint-order="stroke" transform="rotate(-8 100 100)">${word}</text></svg>`;
}

/* Small exclamation badge ("NEW!", "WOW!") as inline SVG */
function badgeSVG(word, fill = MC.RED, size = 64) {
  const pts = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 40 : 48; pts.push(`${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`); }
  return `<svg class="xbadge" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><polygon points="${pts.join(' ')}" fill="${fill}" ${MO(4)}/>
    <text x="50" y="58" text-anchor="middle" font-family="Alfa Slab One, Georgia, serif" font-size="${word.length > 4 ? 17 : 22}" fill="${MC.CREAM}" transform="rotate(-10 50 50)">${word}</text></svg>`;
}
