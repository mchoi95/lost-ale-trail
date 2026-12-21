/* The Lost Ale Trail — content.
   Everything here is invented. Any resemblance to a real bar is a happy accident.
   ⚑ = game-balance placeholder, tune after playtesting (also listed in BUILD_LOG.md). */
'use strict';

const TOWN = {
  name: 'Cordial Falls',
  state: 'Kentucky',
  river: 'Ohio River',
  population: 'Pop. 612,004 & two mules',
  motto: 'Stay a Spell',
  founded: 1781,
  mules: ['Biscuit', 'Gravy'],
  lore: [
    { q: 'What river rolls past Cordial Falls?', a: 'The Ohio', wrong: ['The Muddy Banjo', 'The Old Sorrel'] },
    { q: "What are the names of Cordial Falls' two city mules?", a: 'Biscuit & Gravy', wrong: ['Salt & Pepper', 'Peaches & Cream'] },
    { q: "What's the city motto on the welcome sign?", a: 'Stay a Spell', wrong: ['Mind the Mules', 'Don\u2019t Rock the Boat'] },
  ],
};

/* The crew this keepsake was made for. Pre-filled on the setup screen; anyone can edit or clear them. */
const DEFAULT_CREW = ['Hunter', 'Christoph', 'Rocio', 'Charlotte', 'Gene', 'Martin'];
const DEFAULT_LOCAL = 'Hunter';

/* ⚑ Balance knobs. All placeholders. */
const BALANCE = {
  trailLengths: [            // ⚑ stops per night
    { id: 'short', stops: 5, label: 'A Short Stroll', est: '~12 min' },
    { id: 'full', stops: 7, label: 'The Full Trail', est: '~20 min' },
    { id: 'grand', stops: 9, label: 'The Grand Tour', est: '~28 min' },
  ],
  defaultLength: 'full',
  miniRankPoints: [5, 3, 2],  // ⚑ points for 1st / 2nd / 3rd in a mini-game
  miniParticipation: 1,       // ⚑ everyone else who played
  voteWinPoints: 3,           // ⚑ winner of a group vote
  splitVotePoints: 1,         // ⚑ everyone, when the vote is called a tie
  quizCorrect: 3,             // ⚑ per correct quiz answer
  quizWrong: 0,               // ⚑
  ballotPoints: 1,            // ⚑ winner of a barstool ballot
  encounterOdds: 0.35,        // ⚑ chance of a street encounter on each walk
  ballotOdds: 0.5,            // ⚑ chance of a barstool ballot after an event
  luckOdds: 0.5,              // ⚑ success chance on "risky" choice options
  navigatorBonus: 1,          // ⚑ points to whoever picked the bar
  // ⚑ mini-game timings (ms)
  derbyMs: 5000,
  fireflyMs: 9000,
  rhythmMs: 11000,
  echoMax: 9,
  horseshoeThrows: 3,
  walkMs: 1600,               // ⚑ path-inking animation
};

/* Trait tags → superlatives. Each player ends with exactly one, never duplicated. */
const TAGS = {
  charm:    { label: 'Charm',     sup: ['Most likely to befriend the bartender', 'Could talk a mule into a tuxedo', 'Smoothest talker on the Ohio'] },
  rhythm:   { label: 'Rhythm',    sup: ['Most likely to start a jukebox singalong', 'Born with a backbeat', 'Owner of the night\u2019s best two-step'] },
  aim:      { label: 'Aim',       sup: ['Steadiest hand in Cordial Falls', 'Horseshoe Hall of Famer', 'Never once hit the pool table'] },
  brains:   { label: 'Brains',    sup: ['Remembers every bartender\u2019s name', 'Most likely to win trivia in their sleep', 'Walking encyclopedia of the trail'] },
  luck:     { label: 'Luck',      sup: ['Born under an upside-down horseshoe', 'Most likely to find a twenty in an old coat', 'Fortune\u2019s favorite'] },
  heart:    { label: 'Heart',     sup: ['The group\u2019s designated hugger', 'Most likely to adopt a stray possum', 'Kept everybody together'] },
  mischief: { label: 'Mischief',  sup: ['Most likely to get us lovingly banned', 'Started it, whatever it was', 'Chaos with a heart of gold'] },
  speed:    { label: 'Speed',     sup: ['Fastest thumbs in Kentucky', 'First one to the next bar, every time', 'Ran the derby in record time'] },
  captain:  { label: 'Captain',   sup: ['Natural-born navigator', 'Most likely to be named honorary captain', 'Never once got us lost (allegedly)'] },
  nightowl: { label: 'Night Owl', sup: ['Last one off the porch', 'Most likely to see the sunrise', 'Patron saint of \u201cone more stop\u201d'] },
};
const FALLBACK_SUPERLATIVES = [
  'Best supporting traveler', 'Most improved since the first stop', 'Official keeper of the vibe',
  'Most likely to send the group photo', 'Quietly the funniest one here', 'Mayor of the back booth',
  'Most likely to remember this night correctly', 'Holder of the good snacks',
];

const BARS = [
  {
    id: 'filly',
    name: 'The Wobbly Filly',
    est: 'Est. 1962 \u00b7 Odds Posted Nightly',
    color: '#a3362a', accent: '#d08a2e',
    icon: 'trophy',
    mascot: { name: 'Sir Trotsworth', hello: 'And they\u2019re off! Pull up a stool!' },
    map: { x: 198, y: 444 },
    personality: 'Loud, lucky, and carpeted in a pattern best described as \u201cvictory.\u201d Two blocks from Gilded Furlong Downs. Every TV shows the 1978 Cordial Cup.',
    bartender: { name: 'Dot Harlan', title: 'Keeper of the Chalkboard', badge: 'ribbon',
      quirk: 'Calls everyone \u201csugarfoot\u201d and posts odds on everything, including the weather and your love life.' },
    beer: { name: 'Photo Finish Pale Ale', style: 'Pale Ale', note: 'Bright, a little bitter, wins by a nose.' },
    story: 'Derby season, 1962. A chestnut filly named Peaches slipped her lead on the backstretch in a thunderstorm, trotted down Spire Avenue, came through the front door, and refused to leave until somebody played her a waltz on the jukebox. Dot\u2019s daddy bought the bar the next morning and named it after her. Peaches\u2019 shoe still hangs over the register.',
    trivia: [
      { q: 'What was the name of the filly who wandered into the Wobbly Filly?', a: 'Peaches', wrong: ['Duchess', 'Magnolia'] },
      { q: 'What does Dot Harlan call everybody?', a: 'Sugarfoot', wrong: ['Pumpkin', 'Hoss'] },
    ],
    stamp: { shape: 'circle', top: 'THE WOBBLY FILLY', bottom: 'ODDS POSTED NIGHTLY' },
    event: { type: 'mini', game: 'derby', title: 'The Derby Dash',
      intro: 'Dot\u2019s chalkboard says post time at Gilded Furlong Downs is now \u2014 on the old tabletop derby machine in the corner. Everybody gets a wooden horse and five seconds of frantic tapping.' },
  },
  {
    id: 'lantern',
    name: 'Limestone & Lantern',
    est: 'Carved 1838 \u00b7 56\u00b0 Year-Round',
    color: '#2f5d46', accent: '#d08a2e',
    icon: 'lantern',
    mascot: { name: 'Lil\u2019 Flicker', hello: 'Ooh, visitors! Let me light the way!' },
    map: { x: 60, y: 196 },
    personality: 'An old lagering cave in the limestone under Barrel Row. It\u2019s 56 degrees down there all year, lit by two hundred lanterns, and so quiet you can hear the Ohio thinking.',
    bartender: { name: 'Ezra Pike', title: 'Lamplighter', badge: 'flame',
      quirk: 'Speaks only in weather forecasts. \u201cClear skies for your order. Chance of a refill by ten.\u201d' },
    beer: { name: 'Stalactite Stout', style: 'Oatmeal Stout', note: 'Dark as the back of the cave. Drips slow. Worth the wait.' },
    story: 'Old-time brewers dug this cave to keep their lager cold, and swore the walls echoed things back nicer than they were said. Whisper \u201cI\u2019m tired\u201d and the cave answers \u201cyou\u2019re doing great.\u201d Two scientists from Lexington came to study it once. They stayed three days and left a very kind review.',
    trivia: [
      { q: 'What does the cave at Limestone & Lantern echo back?', a: 'A compliment', wrong: ['Your name backwards', 'A weather report'] },
      { q: 'How does Ezra the lamplighter talk?', a: 'Only in weather forecasts', wrong: ['Only in rhymes', 'Only in whispers'] },
    ],
    stamp: { shape: 'arch', top: 'LIMESTONE & LANTERN', bottom: 'LAGER CAVE' },
    event: { type: 'mini', game: 'echo', title: 'Echo Lanterns',
      intro: 'Ezra lights the lanterns in a pattern. \u201cScattered glow, followed by more glow.\u201d Watch closely and light them back in the same order. The cave is rooting for you.' },
  },
  {
    id: 'paddle',
    name: 'The Paddlewheel Parlor',
    est: 'Moored Since 1987 \u00b7 Departing Shortly',
    color: '#1f4a5a', accent: '#c9a24a',
    icon: 'wheel',
    mascot: { name: 'Ol\u2019 Grumbles', hello: 'Hmph! Wipe your feet. Come aboard!' },
    map: { x: 196, y: 130 },
    personality: 'A three-deck sternwheeler moored at Wharfside, at the foot of Ferry Street. It rocks gently, the brass is polished daily, and it is always, always about to set sail.',
    bartender: { name: 'Lou Ann Tibbs', title: 'Captain (Honorary)', badge: 'anchor',
      quirk: 'Has never once untied the boat, but delivers a stirring departure speech every hour on the hour.' },
    beer: { name: 'Sandbar Saison', style: 'Farmhouse Saison', note: 'Breezy, peppery, smells like a river morning.' },
    story: 'The Miss Cordial was supposed to leave for New Orleans in 1987. Then the captain fell for the city, the city fell for the captain, and the boat has been \u201ccasting off any minute now\u201d ever since. Lou Ann rings the departure bell every hour. When the Belle Clementine paddles past on her sunset cruise, the Parlor toots back, out of pride.',
    trivia: [
      { q: 'What year was the riverboat supposed to leave for New Orleans?', a: '1987', wrong: ['1962', '2003'] },
      { q: 'What is the riverboat\u2019s name?', a: 'The Miss Cordial', wrong: ['The River Queen', 'The Lazy Susan'] },
    ],
    stamp: { shape: 'ticket', top: 'PADDLEWHEEL PARLOR', bottom: 'ADMIT ALL ABOARD' },
    event: { type: 'choice', title: 'Steer Through the Fog',
      intro: 'Captain Lou Ann hands the navigator the ship\u2019s wheel. \u201cFog on the Ohio tonight, sailor. Imaginary fog, but fog.\u201d Which way do you steer?',
      options: [
        { label: 'Hard to port, toward the sound of a banjo', pts: 3, tags: ['captain', 'rhythm'],
          hl: '{n} steered the Miss Cordial toward a banjo and was made an honorary deckhand',
          out: 'You \u201cfind\u201d a houseboat jam session two slips down. Lou Ann declares you an honorary deckhand and gives you a brass whistle.' },
        { label: 'Full steam ahead. No hesitation.', risky: true, tags: ['captain'],
          win: { pts: 4, hl: '{n} took the Miss Cordial full steam ahead and got a standing ovation from the bar', out: 'The boat doesn\u2019t move (it\u2019s tied up), but your confidence moves everybody. Standing ovation from the bar.' },
          lose: { pts: 1, tags: ['mischief'], hl: '{n} steered the Miss Cordial straight into a decorative life preserver', out: 'You steer straight into a decorative life preserver. Lou Ann logs it as \u201ca valiant effort\u201d in the ship\u2019s book.' } },
        { label: 'Put it to a vote. Democracy at sea!', pts: 0, group: 1, tags: ['heart'],
          hl: '{n} put the Miss Cordial\u2019s heading to a vote, and everyone got a paper captain\u2019s hat',
          out: 'Everyone gets a say and a folded paper captain\u2019s hat. The Miss Cordial has never been so well governed.' },
      ] },
  },
  {
    id: 'fox',
    name: 'The Fiddlehead Fox',
    est: 'Live Music \u00b7 Thursdays & Whenever',
    color: '#b8651b', accent: '#2f5d46',
    icon: 'fiddle',
    mascot: { name: 'Foxy Fiddlesticks', hello: 'Grab a partner! Here comes the reel!' },
    map: { x: 300, y: 302 },
    personality: 'A bluegrass joint on Bramble Road in the Uplands. Sawdust floor, low tin ceiling, a stage the size of a picnic table. Somebody is always tuning something.',
    bartender: { name: 'Hollis \u201cHalf-Note\u201d Greer', title: 'Master of the Jukebox', badge: 'note',
      quirk: 'Can name any song from its first half-second, and will tell you what you\u2019re humming whether you asked or not.' },
    beer: { name: 'Fox Trot Amber', style: 'Amber Ale', note: 'Toasty, nimble, finishes with a little two-step.' },
    story: 'Above the bar hangs a fiddle with one string. In 1949 a traveling player named Clementine Fox bet the house band she could play a whole reel on it \u2014 and did, so beautifully the band retired on the spot. Folks say Clementine Street was named for her. Nobody may tune that string. Hollis dusts it nightly with a paintbrush.',
    trivia: [
      { q: 'How many strings does the famous fiddle at the Fiddlehead Fox have?', a: 'One', wrong: ['Three', 'Seven'] },
      { q: 'Who played the legendary one-string reel in 1949?', a: 'Clementine Fox', wrong: ['Dot Harlan', 'Absalom Cordial'] },
    ],
    stamp: { shape: 'octagon', top: 'THE FIDDLEHEAD FOX', bottom: 'LIVE MUSIC' },
    event: { type: 'mini', game: 'rhythm', title: 'Jukebox Rhythm',
      intro: 'Hollis drops a nickel in the jukebox. \u201cThis one\u2019s got a backbeat you could set a clock by.\u201d Tap each lane right as the notes hit the line.' },
  },
  {
    id: 'still',
    name: 'The Copper Still',
    est: 'Rickhouse Taproom \u00b7 Est. 1894',
    color: '#8a4b1f', accent: '#c9a24a',
    icon: 'barrel',
    mascot: { name: 'Uncle Oakley', hello: 'Well, butter my staves! Company!' },
    map: { x: 300, y: 198 },
    personality: 'An old bourbon rickhouse on Barrel Row, turned taproom. Barrels stacked to the rafters, sunlight in stripes, and a smell like vanilla and history.',
    bartender: { name: 'Miss Opal Vance', title: 'Keeper of the Ledger', badge: 'key',
      quirk: 'Eighty-two years old. Writes every visitor\u2019s name in a leather ledger, and remembers every one of them.' },
    beer: { name: 'Rickhouse Red', style: 'Irish Red', note: 'Barrel-warm, caramel-sweet, older than it looks.' },
    story: 'Deep in the back sits Barrel No. 1, stenciled DO NOT OPEN UNTIL THE MULES COME HOME. Biscuit and Gravy, the city mules, have never once left home, so the barrel stays shut. Miss Opal keeps the only key on a ribbon, right next to her reading glasses.',
    trivia: [
      { q: 'What is stenciled on Barrel No. 1 at the Copper Still?', a: 'Do not open until the mules come home', wrong: ['Open in case of emergency', 'Property of the Captain'] },
      { q: 'What does Miss Opal write in her leather ledger?', a: 'Every visitor\u2019s name', wrong: ['The bar tabs', 'The weather'] },
    ],
    stamp: { shape: 'rect', top: 'THE COPPER STILL', bottom: 'BARREL NO. 1' },
    event: { type: 'vote', title: 'Miss Opal\u2019s Ledger', tags: ['heart', 'charm'],
      intro: 'Miss Opal opens the ledger and peers over her glasses. \u201cOne of you gets to sign the honored-guests page. The rest of you can decide who.\u201d',
      prompt: 'Who deserves the honored-guests page?',
      hl: '{w} was voted onto the honored-guests page of Miss Opal\u2019s ledger',
      after: '{w} signs with a flourish. Miss Opal blots the ink and nods. \u201cGood penmanship. Good people.\u201d' },
  },
  {
    id: 'porch',
    name: 'The Possum\u2019s Porch',
    est: 'Rocking Chairs \u00b7 Fireflies',
    color: '#5a6b2a', accent: '#d9a63a',
    icon: 'firefly',
    mascot: { name: 'Possum Pete', hello: 'Eek! \u2026Oh, it\u2019s just y\u2019all. Howdy!' },
    map: { x: 150, y: 394 },
    personality: 'The wraparound porch of a yellow Victorian in Old Cordial, under the gas lamps. Fifteen mismatched rocking chairs, string lights, and the best firefly show in the city.',
    bartender: { name: 'Jolene \u201cJo\u201d Crabtree', title: 'Porch Boss', badge: 'star',
      quirk: 'Has named every possum in Old Cordial and introduces each one formally. Pete faints at the screen door.' },
    beer: { name: 'Porch Light Lager', style: 'Kentucky Lager', note: 'Crisp, golden, goes down like a summer evening.' },
    story: 'The porch\u2019s most loyal regular is Sir Reginald, a possum of great dignity who arrives at 9:15 sharp, sits on the third step, and leaves at closing. Once, when the power went out, Sir Reginald led everyone to the fuse box. At least, that\u2019s how Jo tells it.',
    trivia: [
      { q: 'What is the name of the possum at the Possum\u2019s Porch?', a: 'Sir Reginald', wrong: ['Lord Biscuit', 'Duke Gravy'] },
      { q: 'What time does the porch possum arrive every night?', a: '9:15 sharp', wrong: ['Midnight', 'Sundown'] },
    ],
    stamp: { shape: 'scallop', top: 'THE POSSUM\u2019S PORCH', bottom: 'ROCK A SPELL' },
    event: { type: 'mini', game: 'firefly', title: 'Firefly Catch',
      intro: 'The fireflies are out over the back garden. Jo hands you a mason jar with holes in the lid. \u201cCatch \u2019em, count \u2019em, let \u2019em go. That\u2019s the rule.\u201d' },
  },
  {
    id: 'shoe',
    name: 'The Rusty Horseshoe',
    est: 'Stockyard Barn \u00b7 Pit Open Late',
    color: '#7a3b22', accent: '#9aa0a0',
    icon: 'shoe',
    mascot: { name: 'Lucky Lou', hello: 'Ding! Ringer! Luck\u2019s on the house!' },
    map: { x: 52, y: 436 },
    personality: 'A creaky old stockyard barn in Hambone Flats with an indoor horseshoe pit, a pool table with a famous dent, and a knitted cozy on every napkin dispenser.',
    bartender: { name: 'Big Wendell Oakes', title: 'Gentle Giant', badge: 'yarn',
      quirk: 'Six-foot-seven, knits between orders, and has made a scarf for every regular in Hambone Flats.' },
    beer: { name: 'Lucky Nail IPA', style: 'West Coast IPA', note: 'Hoppy and bold. Hangs on like a good-luck charm.' },
    story: 'The horseshoe over the door hangs upside down. Folks say that lets the luck spill out. Wendell says that\u2019s the point: \u201cLuck kept to yourself goes stale.\u201d Every New Year\u2019s he turns it right side up for one minute, just to give it a rest.',
    trivia: [
      { q: 'Why does the Rusty Horseshoe\u2019s horseshoe hang upside down?', a: 'So the luck spills out for everybody', wrong: ['Wendell hung it in the dark', 'It fell and nobody fixed it'] },
      { q: 'What does Big Wendell do between orders?', a: 'Knits', wrong: ['Juggles', 'Whittles'] },
    ],
    stamp: { shape: 'shield', top: 'RUSTY HORSESHOE', bottom: 'PIT OPEN LATE' },
    event: { type: 'mini', game: 'horseshoe', title: 'Horseshoe Toss',
      intro: 'Wendell sets down his knitting and rakes the pit. \u201cThree shoes each. Ringers count most. Leaners count some. Don\u2019t hit the pool table.\u201d' },
  },
  {
    id: 'dusty',
    name: 'Dog-Eared & Dusty',
    est: 'Books & Brews \u00b7 Quiet Hours Ignored',
    color: '#3d3a6b', accent: '#c9a24a',
    icon: 'book',
    mascot: { name: 'Professor Dog-Ear', hello: 'Shh! \u2026Oh, who am I kidding? Welcome!' },
    map: { x: 70, y: 306 },
    personality: 'Half bookshop, half bar, in a shotgun house in Shotgun Hollow. Stand at the front door and you can see clear out the back. Your tab is kept on a library card.',
    bartender: { name: 'Professor Marigold Pruitt', title: 'Head Librarian (Ret.)', badge: 'glasses',
      quirk: 'Shushes the room once an hour out of pure habit, then apologizes and buys the next basket of pretzels.' },
    beer: { name: 'Overdue Porter', style: 'Robust Porter', note: 'Rich, chocolatey, worth every late fee.' },
    story: 'Every book on the shelves has notes in the margins from people who read it here. Some are recipes, some are confessions, and one is an entire love story conducted in pencil across forty years of a single field guide to birds. Marigold won\u2019t say who wrote it. She just smiles.',
    trivia: [
      { q: 'Which book holds the forty-year love story written in its margins?', a: 'A field guide to birds', wrong: ['A cookbook', 'A train schedule'] },
      { q: 'How is your tab kept at Dog-Eared & Dusty?', a: 'On a library card', wrong: ['On a chalkboard', 'In Miss Opal\u2019s ledger'] },
    ],
    stamp: { shape: 'oval', top: 'DOG-EARED & DUSTY', bottom: 'BOOKS & BREWS' },
    event: { type: 'quiz', title: 'Margin Notes Quiz',
      intro: 'Marigold slides a dusty notebook across the bar. \u201cPop quiz. Everything in here happened tonight.\u201d Each of you answers one question. No peeking at the margins.' },
  },
  {
    id: 'mule',
    name: 'The Velvet Mule',
    est: 'Members & Mules Only',
    color: '#6b1f2e', accent: '#2f5d46',
    icon: 'keyhole',
    mascot: { name: 'Miss Maybelle', hello: 'Mind the hat, darlin\u2019! Come on in!' },
    map: { x: 238, y: 372 },
    personality: 'A plush Old Cordial lounge hidden behind the hatboxes of Pruitt\u2019s Millinery. Red velvet, Derby hats the size of tea tables, and a jazz trio that only plays in whispers.',
    bartender: { name: 'Augustin Beaumont III', title: 'Ma\u00eetre d\u2019 of Mysteries', badge: 'bowtie',
      quirk: 'Wears sleeve garters and narrates everything as if it were a black-and-white film. \u201cAnd then\u2026 she ordered the wheat.\u201d' },
    beer: { name: 'Whisper Wheat', style: 'Hazy Wheat', note: 'Soft, hazy, best enjoyed in confidence.' },
    story: 'The password changes every night. It\u2019s chosen by Duchess, the mule out back, who noses a card out of a hat at sundown. Last Tuesday it was \u201cpickle.\u201d The night before, \u201cabsolutely.\u201d Nobody knows how Duchess tells Augustin. Nobody asks.',
    trivia: [
      { q: 'Who chooses the Velvet Mule\u2019s secret password each night?', a: 'Duchess, the mule out back', wrong: ['A parrot named Pete', 'The mayor'] },
      { q: 'Where is the Velvet Mule hidden?', a: 'Behind a hat shop', wrong: ['Under the bridge', 'Inside the courthouse clock'] },
    ],
    stamp: { shape: 'diamond', top: 'THE VELVET MULE', bottom: 'PASSWORD ACCEPTED' },
    event: { type: 'choice', title: 'The Password',
      intro: 'A slot slides open at eye level behind the hat shop\u2019s back counter. A velvet voice: \u201cPassword?\u201d Chalked nearby: a pickle, a horseshoe, and a mule in a Derby hat, winking.',
      options: [
        { label: '\u201cPickle.\u201d (It worked last Tuesday.)', pts: 2, tags: ['brains'],
          hl: '{n} tried last Tuesday\u2019s password at the Velvet Mule, and it worked on charm alone',
          out: '\u201cThat was last Tuesday,\u201d says the voice. A long pause. \u201cBut I admire the research.\u201d The shelves swing open.' },
        { label: '\u201cDuchess sent me.\u201d', risky: true, tags: ['charm'],
          win: { pts: 4, hl: '{n} said \u201cDuchess sent me\u201d at the Velvet Mule and was greeted as a legend', out: 'The slot slams. The wall swings wide. Augustin bows so low his garters creak. \u201cNo one has ever said that. Welcome\u2026 legend.\u201d' },
          lose: { pts: 1, tags: ['mischief'], hl: '{n} name-dropped a mule at the Velvet Mule and was let in out of pity', out: '\u201cDuchess,\u201d says the voice, \u201csends no one.\u201d A sigh. \u201cOh, fine, come in. It\u2019s chilly out.\u201d' } },
        { label: 'Knock three times and hum something mysterious', pts: 3, tags: ['rhythm', 'mischief'],
          hl: '{n} hummed their way into the Velvet Mule and got credited on the jazz trio\u2019s setlist',
          out: 'The whispering jazz trio picks up your melody. You\u2019re let in \u2014 and credited on tonight\u2019s setlist.' },
      ] },
  },
  {
    id: 'catfish',
    name: 'The Neon Catfish',
    est: 'Fish Fry \u00b7 Karaoke \u00b7 Riverside',
    color: '#1f6b6b', accent: '#e07a3a',
    icon: 'fish',
    mascot: { name: 'Whiskers', hello: 'Bzzzt! Welcome to the EON CAT ISH!' },
    map: { x: 84, y: 132 },
    personality: 'A fish shack under the humming Clementine Street Bridge, with a karaoke stage, paper-lined baskets, and a giant neon catfish sign that\u2019s lost a few letters.',
    bartender: { name: 'Darlene \u201cNeon\u201d Pickett', title: 'Karaoke Commissioner', badge: 'mic',
      quirk: 'Runs the karaoke sign-up sheet with the authority of a federal judge. Appeals are not heard.' },
    beer: { name: 'Whiskers Wheat', style: 'Citrus Wheat', note: 'Hazy, zesty, with a little river attitude.' },
    story: 'The sign used to say THE NEON CATFISH. Over the years the first N and the F burned out, and now it glows THE EON CAT ISH across the Ohio. Indiana reportedly calls it \u201cthe Eon Cat.\u201d Darlene refuses to fix it: \u201cIt earned those missing letters.\u201d',
    trivia: [
      { q: 'What does the Neon Catfish\u2019s sign glow these days?', a: 'THE EON CAT ISH', wrong: ['THE NEO CATFI', 'CAT FISH NEON'] },
      { q: 'What is Darlene Pickett\u2019s official title?', a: 'Karaoke Commissioner', wrong: ['Fry Cook General', 'Duchess of Neon'] },
    ],
    stamp: { shape: 'banner', top: 'THE NEON CATFISH', bottom: 'KARAOKE NIGHTLY' },
    event: { type: 'vote', title: 'The Karaoke Duet', tags: ['rhythm'],
      intro: 'Darlene taps the mic twice. \u201cSign-up sheet says the next duet belongs to this table. Y\u2019all decide who\u2019s leading it.\u201d',
      prompt: 'Who\u2019s leading the karaoke duet?',
      hl: '{w} led the karaoke duet at the Neon Catfish',
      followup: {
        q: '{w}, pick the number:',
        options: [
          { label: 'A tear-jerking country ballad', pts: 2, hl: '{w} sang a country ballad at the Neon Catfish that left the whole fish shack in tears', tags: ['heart'], out: 'There isn\u2019t a dry eye in the fish shack. Darlene hands {w} a napkin and a standing ovation.' },
          { label: 'An over-the-top power anthem', pts: 2, hl: '{w} belted a power anthem at the Neon Catfish so hard two more neon letters burned out', tags: ['mischief'], out: '{w} hits a note that rattles the neon. Two more letters flicker out. Darlene allows it.' },
          { label: 'A barbershop number with everybody', pts: 0, hl: '{w} led the whole table in a barbershop number at the Neon Catfish, with the fry cook on bass', group: 1, tags: ['heart'], out: 'The whole table harmonizes, sort of. The fry cook joins in on bass.' },
        ],
      } },
  },
];

/* Quick "who's most likely to…" votes that can follow an event. */
const BALLOTS = [
  { q: 'Who\u2019d be first to befriend the bartender?', tag: 'charm' },
  { q: 'Who\u2019s leading the jukebox singalong?', tag: 'rhythm' },
  { q: 'Who\u2019d get us lost on the walk home?', tag: 'mischief' },
  { q: 'Who knows everyone\u2019s order by heart?', tag: 'brains' },
  { q: 'Who\u2019d adopt the bar cat on the spot?', tag: 'heart' },
  { q: 'Who\u2019s going to tell this story wrong in ten years?', tag: 'mischief' },
  { q: 'Who\u2019d win a staring contest with a mule?', tag: 'captain' },
  { q: 'Who\u2019s still dancing at closing time?', tag: 'nightowl' },
  { q: 'Who fed the jukebox the most quarters?', tag: 'rhythm' },
  { q: 'Who\u2019d talk their way into the calliope booth?', tag: 'charm' },
  { q: 'Who\u2019d find a four-leaf clover in the parking lot?', tag: 'luck' },
  { q: 'Who\u2019d wear the biggest hat on Cordial Cup day?', tag: 'captain' },
  { q: 'Who made friends with a stranger\u2019s dog tonight?', tag: 'heart' },
  { q: 'Who\u2019d stay out until the birds start singing?', tag: 'nightowl' },
  { q: 'Who\u2019d politely hustle the locals at pool?', tag: 'aim' },
  { q: 'Who knew the answer nobody else knew?', tag: 'brains' },
  { q: 'Who\u2019d win the Derby-day pie-eating contest?', tag: 'speed' },
  { q: 'Who\u2019d get the whole bar to sing happy birthday to a stranger?', tag: 'nightowl' },
];

/* Little moments on the walk between bars. The navigator decides. */
const ENCOUNTERS = [
  { id: 'hound', recap: 'a hound named Biscuit Jr. joined the group for a block and a half', text: 'A hound dog in a red bandana falls in step beside you. His tag says BISCUIT JR.',
    options: [
      { label: 'Let him lead the way', pts: 2, tags: ['luck'], out: 'He takes you the scenic route past the courthouse fountain, then trots home, satisfied.' },
      { label: 'Share your pretzel', pts: 2, tags: ['heart'], out: 'Biscuit Jr. accepts with great ceremony. You have a friend for life, or at least for the block.' },
    ] },
  { id: 'horn', recap: 'the Belle Clementine tooted her calliope and somebody tooted back', text: 'The Belle Clementine\u2019s calliope toots from down on the Ohio: one long, two short.',
    options: [
      { label: 'Whistle back the same rhythm', pts: 2, tags: ['rhythm'], out: 'A second later, the calliope answers. Over at Wharfside, Captain Lou Ann is jealous.' },
      { label: 'Wave toward the river', pts: 0, group: 1, tags: ['heart'], out: 'Everybody waves. Out on the water, a deck light blinks twice.' },
    ] },
  { id: 'washboard', recap: 'a washboard player under a gas lamp on Lantern Street took a request', text: 'A street musician is playing a washboard under a gas lamp on Lantern Street.',
    options: [
      { label: 'Request a song', pts: 2, tags: ['rhythm'], out: 'He plays it double-time. Two folks on a shotgun-house porch across the street clap along.' },
      { label: 'Drop a coin and keep walking', pts: 2, tags: ['luck'], out: 'He tips his hat. Ten steps later, you find a quarter. The universe keeps tidy books.' },
    ] },
  { id: 'star', recap: 'a shooting star went over the Old Hoop Bridge and somebody made a wish', text: 'A shooting star streaks over the Old Hoop Bridge.',
    options: [
      { label: 'Make a wish out loud', pts: 1, group: 1, tags: ['heart'], out: 'Everyone hears it. Everyone agrees it\u2019s a good one. It is now a group wish.' },
      { label: 'Make a secret wish', pts: 2, tags: ['luck'], out: 'You keep it to yourself. Somewhere, a horseshoe tips a little more upside down.' },
    ] },
  { id: 'mules', recap: 'Biscuit and Gravy, the city mules, held up traffic on Fiddle Street', text: 'Biscuit and Gravy, the city mules, are standing in the middle of Fiddle Street, unbothered.',
    options: [
      { label: 'Politely ask them to move', pts: 2, tags: ['charm'], out: 'Gravy considers your request. Biscuit grants it. You pass with dignity.' },
      { label: 'Take the long way around', pts: 2, tags: ['captain'], out: 'The long way turns out to be a shortcut. Nobody can explain it.' },
    ] },
  { id: 'porchlight', recap: 'a stranger in an enormous Derby hat asked if they were lost (they were, a little)', text: 'From a shotgun-house porch, someone in an enormous Derby hat calls, \u201cY\u2019all lost?\u201d',
    options: [
      { label: 'Ask for directions', pts: 2, tags: ['charm'], out: 'You get directions, a weather report, and an invitation to Sunday supper.' },
      { label: 'Insist you know exactly where you\u2019re going', pts: 2, tags: ['mischief'], out: '\u201cSure, hon.\u201d They watch you walk the wrong way, then the right way.' },
    ] },
  { id: 'hopscotch', recap: 'someone hopscotched all ten squares outside the five-and-dime', text: 'A chalk hopscotch is drawn across the sidewalk outside the five-and-dime.',
    options: [
      { label: 'Hop all ten squares', pts: 2, tags: ['speed'], out: 'Flawless form. A passing cat appears impressed.' },
      { label: 'Draw an eleventh square', pts: 2, tags: ['mischief'], out: 'Tomorrow, the kids of Shotgun Hollow will discover a new and confusing rule.' },
    ] },
  { id: 'clock', recap: 'the courthouse clock struck the wrong hour, as is tradition', text: 'The old courthouse clock strikes the wrong hour. Again.',
    options: [
      { label: 'Set your watch by it anyway', pts: 2, tags: ['mischief'], out: 'You are now running on Cordial Falls time. It\u2019s more relaxing.' },
      { label: 'Tell the clock it\u2019s doing its best', pts: 2, tags: ['heart'], out: 'The clock does not respond, but the minute hand seems to stand up a little straighter.' },
    ] },
  { id: 'penny', recap: 'they found a 1962 penny, heads up', text: 'There\u2019s a penny on the sidewalk, heads up.',
    options: [
      { label: 'Pick it up', pts: 2, tags: ['luck'], out: 'It\u2019s from 1962, the same year Peaches the filly walked into a bar. Has to mean something.' },
      { label: 'Leave it for the next person', pts: 2, tags: ['heart'], out: 'Generous. The next person, it turns out, really needed a win.' },
    ] },
  { id: 'fog', recap: 'fog rolled up off the Ohio, thick as gravy', text: 'Fog rolls up off the Ohio, thick as gravy.',
    options: [
      { label: 'Link arms and walk single file', pts: 0, group: 1, tags: ['heart'], out: 'Nobody gets lost. Several people get stepped on. Spirits remain high.' },
      { label: 'Navigate by the neon glow', pts: 2, tags: ['captain'], out: 'You follow the faint glow of THE EON CAT ISH and come out right where you meant to.' },
    ] },
  { id: 'icecream', recap: 'the ice cream parlor handed out its last cones of the night', text: 'The ice cream parlor is closing up, and the owner is waving the last cones out the door.',
    options: [
      { label: 'Take one for the road', pts: 2, tags: ['luck'], out: 'Butter pecan. On the house. The best decision of the night, possibly.' },
      { label: 'Help stack the chairs', pts: 2, tags: ['heart'], out: 'She sends you off with a pint of butter pecan and a story about her grandmother.' },
    ] },
  { id: 'bridge', recap: 'the Old Hoop Bridge put on its light show and somebody raced to Indiana', text: 'Halfway across the Old Hoop Bridge, the lights shift from blue to gold to Derby-rose red.',
    options: [
      { label: 'Stop and watch', pts: 2, tags: ['nightowl'], out: 'It runs through every color it knows, then starts over just for you. You stay for three more.' },
      { label: 'Race to the other side', pts: 2, tags: ['speed'], out: 'You tag the Indiana side, which exists after all, and race back. The bridge flashes victory green.' },
    ] },
];

/* Lines for the closing scene and recap. {names} etc. are filled in by keepsake.js */
const FINALE = {
  lastCallLines: [
    'The bell over the bar at {bar} rings three times, slow and fond, the way it has for a hundred years.',
    'The lights come up a little. Chairs go up on tables. Somebody\u2019s humming.',
  ],
  walkLines: [
    'The group strolls down Ferry Street to the foot of the Old Hoop Bridge, passport in hand, while the sky over the Ohio goes from ink to peach.',
    '{a} is still humming the song from earlier. {b} insists they could have won that last round. Nobody is in a hurry.',
    'Up on the bridge, the colored lights blink off as the sun comes up, and the river rolls on over the Falls, the way it always has. Cordial Falls, Kentucky. Pop. 612,004, two mules, and {n} more friends than it had yesterday.',
  ],
};
