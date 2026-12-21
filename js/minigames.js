/* The Lost Ale Trail — five tap mini-games. Each: play(stageEl, ctx) → Promise<score>.
   All timings live in BALANCE (data.js) and are placeholders. */
'use strict';

const MG = {
  countdown(stage, fast) {
    return new Promise(res => {
      const cd = document.createElement('div'); cd.className = 'countdown'; stage.appendChild(cd);
      const steps = ['3', '2', '1', 'Go!']; let i = 0;
      const tick = () => {
        if (i >= steps.length) { cd.remove(); return res(); }
        cd.innerHTML = `<span>${steps[i++]}</span>`;
        setTimeout(tick, fast ? 30 : (i === 4 ? 450 : 620));
      };
      tick();
    });
  },
  timer(stage) {
    const t = document.createElement('div'); t.className = 'timer-bar'; t.innerHTML = '<i></i>';
    stage.prepend(t);
    return f => { t.firstChild.style.transform = `scaleX(${Math.max(0, 1 - f)})`; };
  },
  alive(stage) { return document.body.contains(stage); },
  judge(parent, text, y) { const j = document.createElement('div'); j.className = 'judge'; j.textContent = text; j.style.top = y + 'px'; parent.appendChild(j); setTimeout(() => j.remove(), 520); },
};

const HORSE = `<svg width="64" height="46" viewBox="0 0 42 30" aria-hidden="true"><g fill="#8a4b1f" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round">
  <path d="M7 13C1 13 1 21 0 24C3 21 5 18 8 16Z"/>
  <path class="leg-a" d="M10 18L7 28H9.5L13 19Z"/><path class="leg-b" d="M24 18L27 28H29.5L27 18Z"/>
  <ellipse cx="17" cy="15" rx="11" ry="6"/>
  <path class="leg-b" d="M12 19L14 28H16.5L15.5 19Z"/><path class="leg-a" d="M21 19L19 28H21.5L25 19Z"/>
  <path d="M23 13L30 3L33 4L29 16Z"/><path d="M30 3L39 6L38.4 9.4L31 8.6Z"/><path d="M31 3.4L32 0L33.4 3.6Z"/>
  <path d="M30 4C28 6 26 9 25 12" fill="none" stroke-width="2.2" stroke="${INK}"/>
  </g><rect x="13" y="10" width="8" height="7" fill="#f3e7cf" stroke="${INK}" stroke-width="1"/><circle cx="35" cy="6" r=".9" fill="${INK}"/></svg>`;

const MiniGames = {
  /* ---------- The Wobbly Filly: tap-mash derby ---------- */
  derby: {
    how: 'Tap the big red button as fast as you can. Five seconds. Your wooden horse runs on your thumbs.',
    tag: 'speed',
    unit: n => `${n} taps`,
    quip: n => n >= 45 ? 'Dot is updating the odds board in your honor.' : n >= 32 ? 'A respectable gallop.' : n >= 20 ? 'A pleasant trot.' : 'Your horse stopped to smell the clover.',
    hl: '{w} won the Derby Dash at {bar} by a nose ({n} taps)',
    play(stage, ctx) {
      return new Promise(async done => {
        stage.innerHTML = `<div class="track"><div class="lane-line"></div><div class="finish"></div><div class="horse" id="horse">${HORSE}</div></div>
          <p class="type center muted" style="font-size:13px;margin:8px 0 0">Finish line is about 45 taps. Dot says 3-to-1.</p>
          <button class="mash-btn" id="mash" aria-label="Tap to run">GALLOP!</button>`;
        const tick = MG.timer(stage), horse = stage.querySelector('#horse'), btn = stage.querySelector('#mash');
        let taps = 0, live = false;
        ctx.hud('<b>0</b> taps');
        const track = stage.querySelector('.track');
        const move = () => { const W = track.clientWidth - 90; horse.style.left = (6 + Math.min(1, taps / 45) * W) + 'px'; horse.style.transform = `translate(0,-50%) rotate(${taps % 2 ? -4 : 3}deg)`; };
        btn.addEventListener('pointerdown', e => {
          e.preventDefault(); if (!live) return;
          taps++; ctx.hud(`<b>${taps}</b> taps`); move();
          btn.classList.add('hit'); setTimeout(() => btn.classList.remove('hit'), 50);
        });
        await MG.countdown(stage, ctx.fast);
        live = true;
        const dur = ctx.fast ? 400 : BALANCE.derbyMs, t0 = performance.now();
        if (ctx.fast) { const iv = setInterval(() => { taps += Math.floor(Math.random() * 3); }, 20); setTimeout(() => clearInterval(iv), 380); }
        const loop = now => {
          if (!MG.alive(stage)) return;
          const f = (now - t0) / dur; tick(f);
          if (f < 1) requestAnimationFrame(loop);
          else { live = false; btn.textContent = 'WHOA!'; setTimeout(() => done(taps), ctx.fast ? 10 : 700); }
        };
        requestAnimationFrame(loop);
      });
    },
  },

  /* ---------- Limestone & Lantern: repeat the sequence ---------- */
  echo: {
    how: 'Ezra lights the lanterns in a pattern. Watch, then tap them back in the same order. Each round adds one more.',
    tag: 'brains',
    unit: n => `${n} lanterns in a row`,
    quip: n => n >= BALANCE.echoMax ? 'A perfect echo. The cave is speechless, which is a first.' : n >= 6 ? 'The cave whispers: \u201cmagnificent.\u201d' : n >= 4 ? 'The cave says you\u2019re doing great.' : 'The cave says it believes in you anyway.',
    hl: '{w} lit {n} lanterns in a row at {bar}, and the cave said something nice about it',
    play(stage, ctx) {
      const glows = ['#f2b84b', '#7fc47f', '#e0705a', '#8fb8e0'];
      return new Promise(async done => {
        stage.innerHTML = `<p class="slab center" id="echo-status" style="font-size:20px;margin:6px 0">Watch closely\u2026</p>
          <div class="lanterns">${glows.map((g, i) => `<button class="lantern-btn" data-i="${i}" style="--glow:${g}" aria-label="Lantern ${i + 1}">${iconSVG('lantern', '#f3e7cf', 60)}</button>`).join('')}</div>`;
        const btns = [...stage.querySelectorAll('.lantern-btn')], status = stage.querySelector('#echo-status');
        const seq = [], start = 3;
        let best = 0, input = [], accepting = false;
        ctx.hud('<b>0</b> lit');
        const flash = (i, ms) => new Promise(r => { btns[i].classList.add('on'); setTimeout(() => { btns[i].classList.remove('on'); setTimeout(r, ctx.fast ? 5 : 140); }, ms); });
        const round = async () => {
          if (!MG.alive(stage)) return;
          while (seq.length < Math.max(start, best + 1)) { let n; do { n = Math.floor(Math.random() * 4); } while (seq.length && n === seq[seq.length - 1] && Math.random() < .6); seq.push(n); }
          status.textContent = 'Watch closely\u2026'; accepting = false;
          await new Promise(r => setTimeout(r, ctx.fast ? 5 : 500));
          const ms = ctx.fast ? 10 : Math.max(260, 520 - seq.length * 25);
          for (const i of seq) { if (!MG.alive(stage)) return; await flash(i, ms); }
          status.textContent = 'Your turn.'; input = []; accepting = true;
          if (ctx.fast) { // automated test: answer right a few rounds, then miss
            const ok = seq.length < 5;
            seq.forEach((v, k) => setTimeout(() => press(ok || k < seq.length - 1 ? v : (v + 1) % 4), 10 + k * 8));
          }
        };
        const press = i => {
          if (!accepting) return;
          flash(i, ctx.fast ? 5 : 180);
          input.push(i);
          const k = input.length - 1;
          if (input[k] !== seq[k]) {
            accepting = false; status.textContent = 'The lanterns flicker out.';
            btns[seq[k]].classList.add('on'); setTimeout(() => btns[seq[k]].classList.remove('on'), 500);
            return setTimeout(() => done(best || start - 1), ctx.fast ? 10 : 1100);
          }
          if (input.length === seq.length) {
            best = seq.length; accepting = false; ctx.hud(`<b>${best}</b> lit`);
            if (best >= BALANCE.echoMax) { status.textContent = 'Perfect echo!'; return setTimeout(() => done(best), ctx.fast ? 10 : 1000); }
            status.textContent = 'Lovely. One more\u2026';
            setTimeout(round, ctx.fast ? 10 : 650);
          }
        };
        btns.forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); press(+b.dataset.i); }));
        await MG.countdown(stage, ctx.fast);
        round();
      });
    },
  },

  /* ---------- The Fiddlehead Fox: tap on the beat ---------- */
  rhythm: {
    how: 'Notes slide down three lanes. Tap a lane right as its note crosses the amber line. Dead on the beat scores double.',
    tag: 'rhythm',
    unit: n => `${n} rhythm points`,
    quip: n => n >= 26 ? 'Hollis named a song after you. It\u2019s mostly humming.' : n >= 18 ? 'The whole bar is tapping along.' : n >= 10 ? 'Solid backbeat. Hollis nods once.' : 'Jazz. That was jazz. Hollis says so.',
    hl: '{w} kept the best time on the jukebox at {bar} ({n} rhythm points)',
    play(stage, ctx) {
      return new Promise(async done => {
        stage.innerHTML = `<div class="lanes" id="lanes">${[0, 1, 2].map(i => `<div class="lane" data-l="${i}"><button class="lane-pad" data-l="${i}" aria-label="Lane ${i + 1}"></button></div>`).join('')}<div class="hitline" id="hitline"></div></div>`;
        const tick = MG.timer(stage), lanesEl = stage.querySelector('#lanes'), lanes = [...stage.querySelectorAll('.lane')];
        const H = lanesEl.clientHeight, hitY = H - 90; stage.querySelector('#hitline').style.top = (hitY - 28) + 'px';
        const beat = 600, travel = 1500, dur = ctx.fast ? 600 : BALANCE.rhythmMs;
        const notes = [];
        for (let t = ctx.fast ? 60 : 900; t < dur - (ctx.fast ? 60 : 400); t += ctx.fast ? 60 : beat) {
          if (Math.random() < .12) continue;
          notes.push({ t, lane: Math.floor(Math.random() * 3) });
          if (Math.random() < .22 && t + beat / 2 < dur - 400) notes.push({ t: t + beat / 2, lane: Math.floor(Math.random() * 3) });
        }
        notes.forEach(n => {
          n.el = document.createElement('div'); n.el.className = 'note'; n.el.innerHTML = iconSVG('note', INK, 24);
          n.el.style.transform = 'translateY(-60px)'; lanes[n.lane].appendChild(n.el);
        });
        let score = 0, t0 = 0, live = false;
        ctx.hud('<b>0</b>');
        const tap = lane => {
          if (!live) return;
          const now = performance.now() - t0;
          let best = null;
          for (const n of notes) if (!n.done && n.lane === lane && Math.abs(n.t - now) < 240 && (!best || Math.abs(n.t - now) < Math.abs(best.t - now))) best = n;
          if (!best) return MG.judge(lanes[lane], '\u00b7', hitY - 70);
          const d = Math.abs(best.t - now); best.done = true;
          const pts = d < 110 ? 2 : 1; score += pts;
          best.el.style.setProperty('--t', best.el.style.transform); best.el.classList.add('hit');
          MG.judge(lanes[lane], pts === 2 ? 'Perfect!' : 'Good', hitY - 80);
          ctx.hud(`<b>${score}</b>`);
        };
        stage.querySelectorAll('.lane-pad').forEach(p => p.addEventListener('pointerdown', e => { e.preventDefault(); tap(+p.dataset.l); }));
        await MG.countdown(stage, ctx.fast);
        t0 = performance.now(); live = true;
        if (ctx.fast) notes.forEach(n => { if (Math.random() < .7) { n.done = true; score += 1 + (Math.random() < .5); } });
        const loop = () => {
          if (!MG.alive(stage)) return;
          const now = performance.now() - t0;
          tick(now / dur);
          for (const n of notes) {
            if (n.done && !n.el.classList.contains('hit') && !n.el.classList.contains('miss')) { n.el.classList.add('hit'); }
            const y = hitY - 23 - (n.t - now) / travel * hitY;
            if (!n.el.classList.contains('hit')) n.el.style.transform = `translateY(${y}px)`;
            if (!n.done && now - n.t > 260) { n.done = true; n.el.classList.add('miss'); }
          }
          if (now < dur) requestAnimationFrame(loop);
          else { live = false; setTimeout(() => done(score), ctx.fast ? 10 : 600); }
        };
        requestAnimationFrame(loop);
      });
    },
  },

  /* ---------- The Possum's Porch: catch fireflies ---------- */
  firefly: {
    how: 'Fireflies blink on and off over the field. Tap each one before it fades. Catch, count, let \u2019em go.',
    tag: 'luck',
    unit: n => `${n} fireflies`,
    quip: n => n >= 16 ? 'Jo says that\u2019s a porch record. Sir Reginald looked up.' : n >= 11 ? 'A jar full of summer.' : n >= 6 ? 'Enough to read by.' : 'The fireflies were feeling shy tonight.',
    hl: '{w} caught (and released) {n} fireflies on {bar}',
    play(stage, ctx) {
      return new Promise(async done => {
        stage.innerHTML = `<div class="field-night" id="field"><div class="grass"></div><div class="jar-count">${iconSVG('jar', '#ffe27a', 28)}<span id="jar">0</span></div></div>`;
        const tick = MG.timer(stage), field = stage.querySelector('#field'), jar = stage.querySelector('#jar');
        let n = 0, live = false;
        ctx.hud('<b>0</b> caught');
        const dur = ctx.fast ? 500 : BALANCE.fireflyMs;
        const spawn = () => {
          if (!live || !MG.alive(stage)) return;
          const W = field.clientWidth, H = field.clientHeight;
          const f = document.createElement('button'); f.className = 'fly'; f.setAttribute('aria-label', 'Firefly');
          f.style.left = (30 + Math.random() * (W - 60)) + 'px'; f.style.top = (30 + Math.random() * (H - 100)) + 'px';
          f.addEventListener('pointerdown', e => {
            e.preventDefault(); if (!live || f.classList.contains('caught')) return;
            n++; jar.textContent = n; ctx.hud(`<b>${n}</b> caught`); f.classList.add('caught'); setTimeout(() => f.remove(), 400);
          });
          field.appendChild(f);
          const life = 1000 + Math.random() * 600;
          setTimeout(() => { if (!f.classList.contains('caught')) { f.classList.add('gone'); setTimeout(() => f.remove(), 400); } }, life);
          setTimeout(spawn, 300 + Math.random() * 320);
          if (Math.random() < .25) setTimeout(spawn, 120);
        };
        await MG.countdown(stage, ctx.fast);
        live = true; spawn();
        if (ctx.fast) n = 5 + Math.floor(Math.random() * 10);
        const t0 = performance.now();
        const loop = now => {
          if (!MG.alive(stage)) return;
          const f = (now - t0) / dur; tick(f);
          if (f < 1) requestAnimationFrame(loop); else { live = false; setTimeout(() => done(n), ctx.fast ? 10 : 700); }
        };
        requestAnimationFrame(loop);
      });
    },
  },

  /* ---------- The Rusty Horseshoe: power-meter toss ---------- */
  horseshoe: {
    how: 'Tap to stop the swinging meter. Dark green is a ringer (3), light green a leaner (2), pale is close (1). Three shoes each.',
    tag: 'aim',
    unit: n => `${n} horseshoe points`,
    quip: n => n >= 8 ? 'Wendell is knitting you a commemorative scarf.' : n >= 5 ? 'Clean pitching. The pool table is safe.' : n >= 2 ? 'Close counts in horseshoes. That\u2019s the rule.' : 'The pool table has a new dent. Wendell forgives you.',
    hl: '{w} pitched {n} points of horseshoes at {bar} and did not hit the pool table',
    play(stage, ctx) {
      return new Promise(async done => {
        stage.innerHTML = `<div class="pit" id="pit"><svg viewBox="0 0 300 330" preserveAspectRatio="xMidYMid meet" id="pitsvg">
            <rect x="20" y="20" width="260" height="290" fill="url(#pit-dots)"/>
            <defs><pattern id="pit-dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="${INK}" opacity=".15"/></pattern></defs>
            <ellipse cx="150" cy="80" rx="62" ry="22" fill="#a88f5e" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 4"/>
            <ellipse cx="150" cy="80" rx="30" ry="11" fill="none" stroke="${INK}" stroke-width="1" opacity=".5"/>
            <rect x="147" y="56" width="6" height="26" fill="#6b6f70" stroke="${INK}" stroke-width="1.2"/>
            <path d="M40 300H260" stroke="${INK}" stroke-width="2" stroke-dasharray="8 6"/>
            <text x="150" y="322" text-anchor="middle" font-family="Special Elite" font-size="11" fill="${INK}">FOUL LINE</text>
            <g id="shoe" transform="translate(150 290)">${iconUse('shoe', '#6b4a2a', 0, 0, 34)}</g>
            <g id="landed"></g>
            <text id="call" x="150" y="170" text-anchor="middle" font-family="Rye" font-size="30" fill="${OXBLOOD}"></text>
          </svg></div>
          <div class="meter" id="meter"><i id="needle"></i></div>
          <div class="throws" id="throws"></div>
          <button class="btn amber" id="throw" style="margin-top:10px">Pitch!</button>`;
        const needle = stage.querySelector('#needle'), shoe = stage.querySelector('#shoe'), landed = stage.querySelector('#landed');
        const call = stage.querySelector('#call'), throwsEl = stage.querySelector('#throws'), btn = stage.querySelector('#throw');
        const meter = stage.querySelector('#meter');
        meter.style.background = 'linear-gradient(90deg,#d7c39c 0 65%,#e6dcb4 65% 72%,#a9c48e 72% 77%,#5f8f4e 77% 85%,#a9c48e 85% 90%,#e6dcb4 90% 97%,#e3a28a 97%)';
        const total = BALANCE.horseshoeThrows;
        let thrown = 0, score = 0, p = 0, swinging = false, t0 = 0, speed = 1.05;
        ctx.hud('<b>0</b> pts');
        const renderThrows = () => { throwsEl.innerHTML = Array.from({ length: total }, (_, i) => iconSVG('shoe', i < thrown ? '#b9a98a' : '#6b4a2a', 26)).join(''); };
        renderThrows();
        const swing = now => {
          if (!MG.alive(stage) || !swinging) return;
          const ph = ((now - t0) / 1000 * speed) % 2; p = ph < 1 ? ph : 2 - ph;
          needle.style.left = (p * 100) + '%';
          requestAnimationFrame(swing);
        };
        const startSwing = () => { swinging = true; t0 = performance.now() - Math.random() * 600; requestAnimationFrame(swing); btn.disabled = false; };
        const pitch = () => {
          if (!swinging) return;
          swinging = false; btn.disabled = true;
          if (ctx.fast) p = .6 + Math.random() * .35;
          const d = Math.abs(p - .81);
          const pts = d < .04 ? 3 : d < .09 ? 2 : d < .16 ? 1 : 0;
          const label = ['Wide\u2026', 'Close!', 'Leaner!', 'RINGER!'][pts];
          const ty = 80 + (.81 - p) * 420 * (p < .81 ? 1 : 1), tx = 150 + (Math.random() - .5) * (pts === 3 ? 4 : 30 + (3 - pts) * 30);
          const fy = Math.max(30, Math.min(280, ty)), dur = ctx.fast ? 20 : 650, s0 = performance.now();
          const fly = now => {
            const t = Math.min(1, (now - s0) / dur), y = 290 + (fy - 290) * t, x = 150 + (tx - 150) * t, arc = -Math.sin(t * Math.PI) * 60;
            shoe.setAttribute('transform', `translate(${x} ${y + arc}) rotate(${t * 720}) scale(${1 - t * .3})`);
            if (t < 1) return requestAnimationFrame(fly);
            landed.insertAdjacentHTML('beforeend', `<g transform="translate(${x} ${fy}) rotate(${pts === 3 ? 0 : (Math.random() - .5) * 80}) scale(.7)">${iconUse('shoe', '#6b4a2a', 0, 0, 34)}</g>`);
            shoe.setAttribute('transform', 'translate(150 290)');
            score += pts; thrown++; renderThrows(); ctx.hud(`<b>${score}</b> ${score === 1 ? 'pt' : 'pts'}`);
            call.textContent = label;
            if (pts === 3) buzz(30);
            setTimeout(() => {
              call.textContent = '';
              if (thrown >= total) return done(score);
              speed += .18; startSwing();
            }, ctx.fast ? 10 : 900);
          };
          requestAnimationFrame(fly);
        };
        btn.addEventListener('pointerdown', e => { e.preventDefault(); pitch(); });
        stage.querySelector('#pit').addEventListener('pointerdown', e => { e.preventDefault(); pitch(); });
        btn.disabled = true;
        await MG.countdown(stage, ctx.fast);
        startSwing();
        if (ctx.fast) { const auto = setInterval(() => { if (!MG.alive(stage)) return clearInterval(auto); if (swinging) pitch(); }, 30); }
      });
    },
  },
};
