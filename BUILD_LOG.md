# The Lost Ale Trail — Build Log

## The plan (written before any code)

**Premise.** Cordial Bend, Kentucky (pop. 1,204 and two mules) is a fictional river town on the
Fiddleback River. Ten invented bars sit along its crooked streets. A group of 2–8 friends
passes one phone around, takes turns picking the next stop, and plays one short event per bar.
At last call they walk down to the ferry landing at dawn. Everything ends in a stamped passport.

**Stack.** Plain HTML/CSS/JS, no build step, no dependencies, no network calls at runtime.
Fonts are self-hosted (`assets/fonts`) so the canvas postcard can use them.

```
index.html          one page, one #app root, shared SVG filter defs
css/style.css       paper, ink, stamps, layouts, animations
js/data.js          town, 10 bars, events, encounters, ballots, superlatives, recap lines
js/art.js           icons (SVG path strings shared by SVG + Canvas), roughen(), bar scenes,
                    map renderer, canvas stamp renderer
js/minigames.js     5 tap mini-games, each a self-contained module with the same interface
js/app.js           state, storage, screen router, game flow
js/keepsake.js      passport book, recap generator, postcard PNG export, saved trails
```

**Flow / state machine.**
`cover → setup → map ⇄ (walk → [encounter] → arrive → event → [ballot] → stamp) × N → lastcall → finale → keepsake`

The state is saved to `localStorage` after every step. A refresh lands you back where you were
(mid-mini-game resumes at the next player's turn).

**Event mix across the 10 bars** (one signature event per bar, so every bar plays differently):

| Bar | Event | Type |
|---|---|---|
| The Wobbly Filly | Derby Dash (tap-mash race) | mini-game, everyone plays |
| Limestone & Lantern | Echo Lanterns (repeat the sequence) | mini-game, everyone plays |
| The Paddlewheel Parlor | Steer Through the Fog | navigator choice |
| The Fiddlehead Fox | Jukebox Rhythm (tap on the beat) | mini-game, everyone plays |
| The Copper Still | Miss Opal's Ledger | group vote (point on three) |
| The Possum's Porch | Firefly Catch | mini-game, everyone plays |
| The Rusty Horseshoe | Horseshoe Toss (power meter) | mini-game, everyone plays |
| Dog-Eared & Dusty | Margin Notes Quiz (questions about *tonight's* stories) | quiz, pass around |
| The Velvet Mule | The Password | navigator choice + luck |
| The Neon Catfish | Karaoke Duet | group vote + choice |

Extras: occasional **street encounters** while walking between bars, and occasional
**barstool ballots** (quick "who's most likely to…" votes) after an event. Both feed the
superlatives at the end.

**Scoring.** Points come only from events (mini-game ranks, choices, votes, quiz answers).
Nothing tracks or rewards drinking. Each event also gives out *trait tags* (charm, rhythm,
aim, brains, luck, heart, mischief, speed, captain, nightowl). At the end every player gets
one unique superlative chosen from their strongest tag.

**Milestones.** M1 cover + setup + map → M2 visits + events + stamps → M3 scoring + last call →
M4 keepsake + postcard + saved trails → M5 polish + deploy. Each milestone gets tested with
automated 2-player and 6-player playthroughs in a 390×844 mobile viewport, plus screenshots.

---

## Milestone notes

_(appended as work progresses)_

### M1: cover, player setup, map ✅
- Built: travel-poster cover (sunburst, river, town silhouette, riverboat), Passport Office setup
  (2–8 names, trip date, trail length), welcome card, and a hand-drawn SVG map of Cordial Bend
  with all 10 bars, streets, the Fiddleback River, bridge, courthouse, water tower and trees.
- Hand-drawn look comes from a seeded `wobble()` + Catmull-Rom smoothing on every line, so the
  map is identical on every load and costs nothing per frame (no SVG displacement filters on the map).
- Tested: 2-player and 6-player setups in a 390×844 viewport, no console errors.
- Fixed after screenshots: the river label ran under the bridge, the courthouse label was clipped,
  the "Head to The Fiddlehead Fox" button wrapped to two lines (now "Head There →"), and the
  Wobbly Filly had the same horseshoe icon as the Rusty Horseshoe (now a trophy; the Horseshoe
  keeps its upside-down shoe, which is its story).

### M2: bar visits, events, stamps ✅
- Built: arrival screens (a hand-drawn storefront per bar, sign plate, bartender, tap handle,
  story with drop cap), 10 signature events (5 mini-games, 2 navigator choices, 2 group votes,
  1 quiz built from *that night's* stories), street encounters on the walk, barstool ballots,
  and canvas-rendered rubber stamps (10 shapes, arc text, ink wear) with a thunk + splat + haptic tick.
- The sky in each storefront scene darkens stop by stop (dusk → stars), and the final scene is dawn.
- Tested: full automated games with 2 and 6 players (fast mode), plus real-speed mid-play
  screenshots of every mini-game. Mid-game reload resumes in the right place.
- Fixed after testing: top bar said "Stop 5" on the stop-4 stamp screen; navigator bonus gave a
  `captain` tag every stop, so everyone's superlative came out as a captain one; the moon drifted
  behind the Neon Catfish sign; the Porch tagline wrapped; stamp icons were too small; a dashed
  "where the stamp goes" circle stayed visible under non-round stamps; scoreless mini-game ties
  produced "everyone kept the best time (0 points)".

### M3: scoring + last call ✅
- Points only come from events (mini-game ranks, choices, votes, quiz answers, ballots, a small
  navigator bonus). Each event also hands out trait tags; at the end a greedy pass gives every
  player one unique superlative from their strongest tag (fallback list if someone has none).
- Last call: swinging brass bell, closing lines naming the last bar, then a dawn walk to the
  Ferry Landing that names players (whoever has the most `rhythm` is "still humming"), and a
  final tally with count-up numbers and a Grand Marshal ribbon (ties share it).
- Tested at real speed with 8 players / 9 stops. Fixed: the "Walk to the Ferry Landing" button
  wrapped; the sun was hidden behind the hills; "8 more friends" now reads "eight more friends".

### M4: keepsake book, postcard export, saved trails ✅
- Passport book: swipeable pages (scroll-snap): leather cover with foil type, Bearers page with a
  joke machine-readable zone, Visas & Entries (4 stamps per page, hand-placed jitter, "room for
  next time" slots), Superlatives, a generated recap, Write-a-Memory boxes (autosave, "saved ✓"),
  and the postcard page.
- Postcard: 1800×1200 PNG drawn on canvas: "Greetings from CORDIAL BEND", perforated 5¢ stamp,
  postmark with cancellation lines, a collage of that night's stamps, every traveler with their
  superlative. Uses Web Share (files) when the phone supports it, otherwise a download link.
- Saved trails: finished trails move to "Old passports in the drawer" on the cover and reopen
  after a reload; memories persist.
- Fixed: six stamps per page overflowed (now four), the MRZ line overran the page number, the
  "KENTUCKY" lettering ran into the date line on the postcard, and the footer could collide with
  the last traveler on an 8-person postcard.

### M5: polish, juice, deploy
- Juice (no sound anywhere): stamps thunk down with blur → overshoot → wobble, a colored ink
  splat ring, a page shake and a short vibration on phones that support it; a check mark thunks
  onto the map pin of the bar you just left; the trail inks itself in with a glowing lantern
  walking along it; arrival signs swing like hanging shingles; cover sunburst slowly turns and the
  riverboat bobs; pass-the-phone names "deal" in like a card; points pop; final tally counts up;
  the last-call bell rings three times; the dawn sun rises at the Ferry Landing (since M6, the Old Hoop Bridge).
- Group requests: the crew (Hunter, Christoph, Rocio, Charlotte, Gene, Martin) is pre-filled on the
  setup screen and still fully editable/clearable. New optional "Who's the Kentucky local?" pick
  (defaults to Hunter): the local navigates first, gets a Local Guide badge in the passport, and a
  line in the recap. All play happens in the app, with no drinking mechanics of any kind.
- Quality-of-life: "Oops, tapped the wrong name" undo on group votes and ballots (votes only;
  undo on quiz/luck choices would let people re-roll); the phone's back button opens the menu
  instead of leaving mid-trail; the screen stays awake during a trail (Wake Lock API, where
  supported); home-screen icon + web manifest; `prefers-reduced-motion` respected.
- Timing (real-speed automated runs, 7 stops): the app's own time (animations, countdowns,
  mini-games) is ~3 min for 2 players and ~5.5 min for 6. Adding human time (reading each story
  aloud ~1 min, choosing on the map, passing the phone, the ending), a game takes roughly
  **16–18 min for 2 players and 20–23 min for 6**. The 5-stop and 9-stop options are there if
  the group wants shorter or longer.
- Deployed to GitHub Pages: https://mchoi95.github.io/lost-ale-trail/ (repo `mchoi95/lost-ale-trail`,
  served from the `gh-pages` branch, which mirrors `main`). A full automated 6-player game against
  the live URL passed with no errors, including the postcard export with the self-hosted fonts.
- Deploy snag: this build session's GitHub access couldn't create repositories (403), so the repo
  had to be created by hand first; pushing a `gh-pages` branch then switched Pages on automatically.

### M6: Louisville setting, mascot art, mid-game exits
Requested after launch: (1) a way to move on mid-game, (2) a Louisville-inspired setting, and
(3) bold retro fast-food-mascot style illustrations.
- **Setting.** The town is now **Cordial Falls**, a fictional river city on the Ohio, at a set of
  rapids called "the Falls". Indiana sits across the water "(allegedly)". Every place name is
  invented: the Old Hoop Bridge (a walking bridge in coloured lights), the Clementine Street
  Bridge, the riverboat *Belle Clementine*, Gilded Furlong Downs and its Cordial Cup in Derby
  season, Barrel Row (rickhouses), Hambone Flats (old stockyards), the Uplands along Bramble Road,
  Old Cordial (Victorians and gas lamps), Shotgun Hollow (painted shotgun houses) and Wharfside.
  All ten bars kept their names and mechanics but got new homes, stories, trivia, stamp text and
  ballots/encounters (written by a helper agent from a fixed gazetteer, then reviewed). The night
  now ends at the foot of the Old Hoop Bridge at sunrise instead of the old Ferry Landing.
- **Map** redrawn from scratch: the Ohio across the top with both bridges, both riverboats and
  the Falls; chunky cream-and-ink streets; tinted neighbourhoods each with its own landmark
  (rickhouses, shotgun-house rows, turreted Victorians, stockyard pens and a brewery stack, a
  racetrack with a striped grandstand and tiny running horses); a red title cartouche; bolder pins
  with drop shadows.
- **Mascots** (`js/mascots.js`), one per bar, all objects or animals, none a realistic person:
  Uncle Oakley (a mustachioed bourbon barrel in a boater), Sir Trotsworth (a thoroughbred in a
  polka-dot bow tie), Ol' Grumbles (a grumpy riverboat, arms akimbo, stacks puffing), Foxy
  Fiddlesticks (a fiddle-playing fox), Lil' Flicker (a lantern with a flame for hair), Possum Pete
  (plays dead), Lucky Lou (a horseshoe), Professor Dog-Ear (a book in spectacles), Miss Maybelle
  (a beer mug in an enormous Derby hat) and Whiskers (a neon catfish). Rubber-hose rig: hose limbs,
  white gloves, pie-cut eyes, chunky 5px outlines, red / cream / mustard plus a few accent colours.
- **Mascots move and react.** They bob and blink at rest. On arrival they **double-take** (glance
  away, snap back, eyes pop, jump) and then **wave** with a speech-bubble greeting. In event headers
  they **cheer** for winners and correct answers, **faint** at bad luck or wrong answers (X eyes,
  topple over, get back up) and **wink** when tapped. The stamp lands with a comic **POW! / BAM! /
  WHAM! / THUNK!** starburst while the mascot cheers in the corner. Moods are CSS classes on one
  shared rig, so every mascot does every move.
- **Elsewhere:** a new cover poster (sunburst, teal skyline with a neon star, the Hoop Bridge with
  blinking bulbs, the *Belle Clementine*, a row of shotgun houses, three mascots and "Y'ALL / COME!"
  badges); bar scenes got a slow sunburst and a city skyline (the Hoop Bridge over the water
  scenes); the dawn scene is the Hoop Bridge with its lights fading out; buttons are red and
  mustard; passport stamps in the keepsake book carry their mascot as a die-cut sticker; the
  postcard has the first and last stops' mascots standing in it. The paper texture, halftone dots
  and rubber-stamp ink are unchanged underneath.
- **Mid-game exits** (the "move to the next trail" request), in the ⋯ menu, which is now
  reachable on every in-visit screen through a small floating button (except during a mini-game
  turn, so it can't be hit by accident):
  - *Skip to the next stop:* stamps the current bar with whatever points were earned so far and
    goes back to the map (or to last call if it was the final stop).
  - *Call it a night:* ends the trail after the stops so far and goes to last call → sunrise →
    tally → keepsake, exactly like a full game. It only appears once at least one bar has been
    reached, and asks for confirmation.
  - *Let the next person navigate* (map only) passes the navigator turn along.
- **Skipping players** (requested right after M6):
  - *Skip a turn:* every "Pass the phone to…" screen in mini-games and the quiz has a "Skip
    {name} this round" link. A skipped player gets no points for that event and is listed as "sat
    this one out" in the results; the ranking (and its 5/3/2 points) only counts those who played.
  - *Sit out / rejoin:* the ⋯ menu has a "Who's playing?" row of name chips. A player who sits out
    is left out of future turn orders and skipped when it's their turn to navigate, until they're
    tapped back in. Their points stay put, they still appear in votes (dimmed) and the keepsake, and
    at least one player always has to stay in.
- Before/after phone screenshots were taken of the map, a bar visit (sheet → arrival → vote →
  stamp) and the keepsake book. Fixes made from them: the river spilling past the map frame;
  label collisions (river label vs. bridge, Shotgun Hollow vs. Possum's Porch, the racetrack name
  vs. Wobbly Filly); a too-big "BAM!" covering the stamp (now a corner pop that fades); the arrival
  sign squeezed onto three lines by the mascot; gloves that read as "minus" signs; the postcard's
  mascot row crowding the footer; "CORDIAL FALLS" running into the postmark.
- None of the new art numbers (sizes, timings, positions) affect scoring. The new menu options
  add no points of their own.

---

## Easy vs. hard

**Worked first time**
- The core flow/state machine and localStorage save/resume: a reload mid-game always landed in
  the right place on the first test.
- Sharing icon geometry between SVG (via `<mask>`) and Canvas (via `destination-out`): one
  definition, two renderers, no drift between the on-screen stamp and the postcard.
- Canvas stamps with arc text and ink wear looked right on the first render.
- Pass-and-play turn handling and per-turn resume.

**Needed several rounds of fixes**
- Layout at real phone sizes: buttons wrapping to two lines, labels colliding on the map, six
  stamps overflowing a passport page, the postcard header text overlapping. Each was only visible
  in screenshots.
- Balance of the superlatives: an innocent "captain" tag on the navigator bonus made every
  superlative a captain one until I removed it.
- Edge cases in generated text: ties (including all-zero ties), 2-player votes, 8-player lists,
  number words ("8 more friends" → "eight").
- Test automation itself: fast-mode shortcuts (no rhythm notes in a 600 ms song) produced fake
  "bugs", and CSS entrance animations made early screenshots look washed out.

**Would be hard to make reliable in a real product**
- *Mini-game fairness across devices.* Tap-rate and timing games depend on touch latency and
  frame rate; an old Android and a new iPhone won't produce comparable scores. Fine for one phone
  passed around one table; not fine for leaderboards.
- *Postcard export on every browser.* Canvas + webfonts + Web Share with files works on modern
  iOS/Android, but older iOS Safari, in-app browsers (Instagram/Facebook webviews) and some
  privacy modes block downloads or sharing. A real product would want a server-side renderer.
- *localStorage as the only copy.* iOS can evict site data after ~7 days of no use, private tabs
  forget everything, and clearing the browser wipes the drawer. The keepsake would need export /
  cloud backup to be truly durable.
- *The "point on three" vote* relies on the group being honest and tapping the right name; the
  undo helps, but there's no way to verify.
- *Generated recap prose.* Template text reads warmly for typical games, but combinatorial edge
  cases (odd names, many ties, very short trails) need ongoing proofreading.

**The art changes (M6): easy vs. hard**
- *Easy:* rubber-hose characters suit code drawing. Every mascot is about ten primitives
  (ellipses, one body path, quadratic hose limbs, circles for gloves and eyes). A shared helper
  for eyes, mouths, arms, legs and gloves meant each new mascot was ~25 lines, and all ten looked
  good at the first render except the gloves.
- *Easy:* one animation rig for all ten. Because every mascot has the same named groups
  (`mc-all`, `mc-face`, `mc-arm-r`, `mc-eye-l`…), the double-take, wave, cheer, faint and wink
  are a dozen CSS keyframes written once.
- *Easy:* the setting copy. A fixed gazetteer of invented names, handed to a helper with strict
  rules (no real places or brands, keep lengths and mechanics), came back consistent first time.
- *Hard:* SVG transform origins. Arms rotate about the shoulder (`transform-box: view-box` with
  pixel origins), but eyes and faces scale about their own centre (`fill-box`). Mixing the two
  per element took a few tries.
- *Hard:* rest poses plus mood rotations. "Arms up" is a rotation added to each mascot's own
  rest pose, so the same +110° cheer has to look right whether the arms hang straight down or sit
  akimbo (Ol' Grumbles). It mostly does; a hand-tuned pose per mascot would look better.
- *Hard:* crowding on a 390 px screen. Mascots want to be big, while signs, bubbles and labels
  need room. The map labels, the arrival sign, the stamp burst and the postcard each needed a
  round of rearranging that only showed up in screenshots.
- *Hard:* mascots on the postcard canvas. The live mascots get their mood from page CSS, so for
  canvas each one is re-serialised as a standalone SVG with its own tiny `<style>` and loaded as an
  image. Without that, every mouth and the knocked-out X-eyes would draw at once.
- *Judgment call:* the brief was "bold fast-food mascot", but the keepsake is "vintage paper".
  I kept the paper, halftone and rubber-stamp ink, and put the loud colour in the characters,
  buttons and cover. That way the book still reads as a passport.

---

## Placeholders to tune after playtesting

Every number below is a first guess. They all live in `BALANCE` in `js/data.js` unless noted.

| Knob | Current | Where |
|---|---|---|
| Trail lengths (stops) | 5 / **7** (default) / 9 | `BALANCE.trailLengths` |
| Time estimates shown on setup | ~12 / ~20 / ~28 min | `BALANCE.trailLengths[].est` |
| Mini-game points by place | 1st 5, 2nd 3, 3rd 2 | `miniRankPoints` |
| Mini-game participation points | 1 | `miniParticipation` |
| Group vote winner | 3 | `voteWinPoints` |
| Split-decision vote (everyone) | 1 | `splitVotePoints` |
| Quiz correct / wrong | 3 / 0 | `quizCorrect`, `quizWrong` |
| Barstool ballot winner | 1 | `ballotPoints` |
| Navigator bonus per stop | 1 | `navigatorBonus` |
| Street encounter odds per walk | 35% | `encounterOdds` |
| Barstool ballot odds per stop | 50% | `ballotOdds` |
| "Risky" choice success odds | 50% | `luckOdds` |
| Choice / encounter outcome points | 0–4 each (+1 group) | inline in `BARS[].event.options`, `ENCOUNTERS` |
| Derby Dash length | 5000 ms | `derbyMs` |
| Derby "finish line" taps | 45 | `js/minigames.js` (derby) |
| Firefly Catch length | 9000 ms | `fireflyMs` |
| Firefly spawn interval / lifetime | 300–620 ms / 1000–1600 ms | `js/minigames.js` (firefly) |
| Jukebox Rhythm length | 11000 ms | `rhythmMs` |
| Rhythm tempo / note travel / skip & double odds | 600 ms beat / 1500 ms / 12% & 22% | `js/minigames.js` (rhythm) |
| Rhythm hit windows | ±110 ms perfect (2), ±240 ms good (1) | `js/minigames.js` (rhythm) |
| Echo Lanterns start / max length | 3 / 9 | `echoMax`, `start` in minigames.js |
| Echo flash speed | 520 ms → min 260 ms | `js/minigames.js` (echo) |
| Horseshoe throws | 3 | `horseshoeThrows` |
| Horseshoe zones (distance from 0.81) | ringer <.04, leaner <.09, close <.16 | `js/minigames.js` (horseshoe) |
| Horseshoe meter speed / speed-up per throw | 1.05 / +0.18 cycles/s | `js/minigames.js` (horseshoe) |
| Countdown step | 620 ms | `MG.countdown` |
| Walk (trail-inking) animation | 1600 ms | `walkMs` |
| Skip-to-next-stop highlight text | "A quick in-and-out at {bar}…" | `skipToStamp()` in `js/app.js` (no points) |
| Mini-game quip thresholds | per game | `quip()` in each mini-game |
| Superlative tag per mini-game win | derby→speed, echo→brains, rhythm→rhythm, firefly→luck, horseshoe→aim | `tag` in each mini-game |
