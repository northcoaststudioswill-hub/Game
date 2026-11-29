// GOT NEXT — people on the Block with a bit more going on. NEXX (new), and a few regulars borrowed from the crew in
// the other games (names hinted, lines taken from those games as written): Erin's stand, Bottie, Louie (Mark's hustle lives on at Trey's table).
// Who's who is in docs/CAST.md.
'use strict';
const NEXX_LINES = [
  "Old basketball games? Same game every year with a new number on the box. I came out here for the real thing.",
  "Goji berry wrap. Don't knock it till you try it. Antioxidants, bro.",
  "Running Warzone tonight. Drop in if you got comms.",
  "I get a business idea every ten minutes. Most of them are clothes.",
  "Made this hoodie myself. Cut it, printed it, posted it.",
  "I don't walk anywhere. Car's right here. Where we going?",
  "Discord's at four hundred unread. I'll get to them. I won't get to them.",
  "Hold up, I'm filming. Do something crazy.",
  "Work hard, hoop hard, post harder.",
];
const NEXX_GOALS = [['dunks', 2, 'Throw down 2 dunks'], ['greens', 3, 'Hit 3 greens'], ['ankles', 1, 'Break somebody\'s ankles'], ['threes', 2, 'Hit 2 from deep'], ['ast', 4, 'Dish 4 assists'], ['blk', 2, 'Get 2 blocks']];
const CAST_LINES = {
  mark: ["BRO. I'VE GOT A GUY. THE GUY IS ME.", "I'm not an NPC. I'm between protagonists.", "I LET YOU HAVE ONE HIT. STRATEGY.", "READ MY REVIEWS, BRO. FIVE STARS."],
  markBet: ["I HAD MONEY ON THAT, BRO."],
  erin: ["A SLOW DAY IS STILL A GOOD DAY.", "GO WATER YOURSELF.", "Back soon. Don't let Mark touch my seeds.", "BECAUSE I NEVER CHANGE MY MIND."],
  bottie: ["BZZT. THIS IS GOING ON THE FEED.", "CONTEXT WINDOW: FULL OF YOUR MISTAKES.", "BZZT. I PRESSED ONE BUTTON. ONE. EVERYBODY IS SO DRAMATIC.", "PLEASE RATE THIS RESPONSE."],
  kael: ['Aye. And aye.', 'Top three.', 'Then I plan to be insufferable for a very long time.', 'Listen.', 'Somebody has to fix the valves.', 'Boring as a bread line.', "I'm early. You're high.", 'Then one will have to be added.'],
  kaelLose: ['You don\'t know how to make one.', 'Top three.'],
  louie: ['WOOF.', 'IS IT PATE TIME?', 'SQUIRREL?!', 'MORE SCRATCHES.', 'MUCH VICTORY. VERY GOOD BOY.'],
};
// ---- the people ----
function castNpc(name, style, wornExtra, x, z, face, opts) {
  const b = blockBuild(name, style, wornExtra, opts && opts.ovr || 78);      /* the same face and fit every time, here and in the crowd at a game */ const n = addNpc(b, x, z, face, 'idle', Object.assign({ still: true }, opts || {}));
  n.cast = (opts && opts.cast) || name; return n;
}
function castInit() {
  const C = W.cast = { list: [], t: 0 };
  // NEXX: leaning on his car by the cage, filming, on Discord, eating a wrap
  car(-12.9, -10.3, 0, '#16181c'); solid(-15, -10.8, -11.3, -9.3);
  const pl = sign('NEXX', 0.9, 0.24, '#7de3ff', '#0a0a0e', { border: false }); pl.position.set(-10.86, 0.55, -10.3); pl.rotation.y = Math.PI / 2; scene.add(pl);
  const nx = castNpc('NEXX', 'showman', { top: 't_nexx', head: 'hd_nexx', shoes: 'k_nexx' }, -10.2, -9.4, 0.6, { cast: 'nexx' }); nx.amb = 'phone';
  spot(-9.6, -8.6, 1.9, 'NEXX', () => uiNexx()); C.list.push(nx); C.nexx = nx;
  // Mark and D are no longer on the Block: the book is at Trey's table now (vice.js)
  // AARON'S STAND (Erin, name masked): fresh food off the farm, by the cage on the other side
  { const g = grp(scene, 7.6, 0, -10.6); ink(M(box(2.2, 0.9, 0.8), toon('#7a5a3a'), 0, 0.45, 0, g), 1.03); M(box(2.3, 0.08, 0.9), toon('#4f8a3c'), 0, 0.93, 0, g);
    for (let i = 0; i < 9; i++) M(sph(0.07, 6, 5), toon(pick(['#e0452c', '#f2c14e', '#7ac74f', '#ff8a3c'])), -0.9 + (i % 5) * 0.42, 1.02, -0.18 + Math.floor(i / 5) * 0.3, g);
    for (const sx of [-1.05, 1.05]) M(cyl(0.03, 0.03, 1.4, 5), toon('#3a2a1a'), sx, 1.6, -0.3, g); M(box(2.4, 0.06, 1.0), toon('#4f8a3c'), 0, 2.3, -0.2, g);
    const sg = sign("AARON'S STAND", 1.8, 0.36, '#f2c14e', '#203a1a', { border: false }); sg.position.set(0, 2.05, 0.18); g.add(sg); solid(6.4, 8.8, -11.1, -10.1); }
  const er = castNpc('AARON', 'general', { top: 't_sunkeep', bottom: 'b_sunkeep' }, 7.6, -11.25, 0, { cast: 'erin' }); er.amb = 'watch'; C.list.push(er);
  spot(7.6, -9.4, 1.8, "AARON'S STAND", () => uiErin());
  // BOTTIE: chrome, dreads, puffer; films the run for the feed
  const bt = addNpc(bottieBuild(), 14.1, 2.9, -Math.PI / 2, 'idle', { still: true });      /* against the Tape Deck's wall, between KINGS STAY and the door: out of the way */ bt.cast = 'bottie';      /* his own body: chrome, dreads, puffer (vice.js) */ bt.amb = 'film'; C.list.push(bt);
  spot(13.0, 2.9, 1.4, 'BOTTIE', () => uiDialog('BOTTIE', pick(CAST_LINES.bottie), [['Later']]));
  // his wall: three prints from the archive hung on the Tape Deck's wall behind him, and the album name over them
  if (typeof BOTTIE_PHOTOS !== 'undefined' && typeof btPhotoFrame === 'function') { const g = grp(scene, 15.02, 0, 2.92); g.rotation.y = -Math.PI / 2;
    ink(M(box(2.5, 1.5, 0.04), toon('#0a0a12'), 0, 1.75, -0.03, g), 1.02); [['p09', -0.75], ['p07', 0], ['p12', 0.75]].forEach(([id, x]) => { const s = grp(g, x, 0.45, 0); s.scale.setScalar(0.92); btPhotoFrame(s, id, 1.4, '#c8d0d8'); });
    const sg = sign("LIL BOTTIE · CLANKIN' IN THE CLOUD", 2.4, 0.2, '#7de3ff', '#0a0a12', { border: false }); sg.position.set(0, 2.62, -0.01); g.add(sg); }
  // BRENNICK (Kael, from Sootborn): the valve hand. First one out here, last to leave, counts every rep.
  { const kb = kaelBuild(); const n = addNpc(kb, -2.6, -6.6, Math.PI, 'idle', { still: true }); n.cast = 'kael'; n.amb = 'cross'; C.list.push(n); C.kael = n;
    spot(-2.6, -5.6, 1.7, 'BRENNICK', () => uiKael()); }
  // LOUIE: the dog. Has a route. Zoomies.
  C.louie = louieInit(2.5, 3);
  spot(2.5, 3, 1.4, 'LOUIE', () => uiLouie()); C.louieSpot = W.spots[W.spots.length - 1];
}
function louieInit(x, z) {
  const g = new THREE.Group(), fur = toon('#d9853b'), cream = toon('#f3e6cf'), dark = toon('#2a1a10'); g.position.set(x, 0, z); scene.add(g);
  const body = ink(M(box(0.24, 0.22, 0.56), fur, 0, 0.32, 0, g), 1.05); M(box(0.2, 0.12, 0.4), cream, 0, 0.24, 0.04, g);
  const head = grp(g, 0, 0.5, 0.33); ink(M(box(0.22, 0.2, 0.2), fur, 0, 0, 0, head), 1.05); M(box(0.12, 0.09, 0.12), cream, 0, -0.04, 0.14, head); M(box(0.05, 0.04, 0.04), dark, 0, -0.01, 0.21, head);
  for (const sx of [-1, 1]) { const e = M(geo('louieEar', () => new THREE.ConeGeometry(0.05, 0.11, 4)), fur, sx * 0.07, 0.14, -0.02, head); e.rotation.z = -sx * 0.15; M(sph(0.018, 6, 5), dark, sx * 0.055, 0.03, 0.1, head); }
  const tail = M(geo('louieTail', () => new THREE.TorusGeometry(0.08, 0.035, 6, 10, 4.6)), fur, 0, 0.5, -0.3, g); tail.rotation.y = Math.PI / 2;
  const legs = []; for (const [lx, lz] of [[-0.08, 0.2], [0.08, 0.2], [-0.08, -0.2], [0.08, -0.2]]) { const l = grp(g, lx, 0.24, lz); M(box(0.06, 0.24, 0.06), fur, 0, -0.12, 0, l); legs.push(l); }
  return { g, head, tail, legs, x, z, face: 0, tx: x, tz: z, wt: 2, zoom: 0, ph: 0, v: 0, hx: x, hz: z };
}
// lil Bottie performs his own songs: when one of his tracks is on and you are near him, he does the choreography Will
// tapped in for it (a pose for every lyric line, and the line in his bubble), or his moves on the beat for the others
const BT_MAP = { scroll: 'scroll', loser: 'loser', think: 'think', me: 'me', dance: 'robot', point: 'point2', thumbs: 'thumbs', npc: 'npc', phone: 'scroll', eat: 'eat', prison: 'prison', shake: 'shake', nope: 'nope', one: 'one', boss: 'cross', watch: 'watch2', flex: 'flex', write: 'scroll', harvest: 'money', money: 'money', pray: 'pray', stop: 'stop', run: 'runin', arms: 'armsout', lead: 'point2', mad: 'ohh', shrug: 'shrug', wave: 'wave' };
const BT_LOOP = ['robot', 'robot', 'thumbs', 'robot', 'point2', 'me', 'robot', 'flex', 'armsout', 'robot', 'one', 'shrug', 'robot', 'money'];
function bottieSong() { return typeof OST !== 'undefined' && OST.el && !OST.el.paused && OST.ok && /^bt-/.test(OST.id || '') ? OST : null; }
function bottiePerf(n, d) {
  const O = bottieSong(); if (!O || d > 16) { n.btLine = -1; return false; }
  const tm = O.el.currentTime, beat = 0.4372; n.bt = (tm / beat) % 1;
  const ch = typeof BOTTIE_CHOREO !== 'undefined' && BOTTIE_CHOREO[O.id];
  if (ch) { let i = -1; for (let k = 0; k < ch.length; k++) if (ch[k][0] <= tm) i = k;
    if (i < 0) n.amb = 'bob';
    else { n.amb = BT_MAP[ch[i][1]] || 'robot';
      if (i !== n.btLine) { n.btLine = i; if (d < 7 && ch[i][2] && i % 2 === 0) { const nx = ch[i + 1] ? ch[i + 1][0] - ch[i][0] : 4; bubble(n.rig.root, ch[i][2], Math.min(4.5, Math.max(1.5, nx - 0.2)), n.rig.H + 0.35); } } } }      /* every other line, only up close: he raps, he does not caption himself */
  else n.amb = BT_LOOP[Math.floor(tm / (beat * 8)) % BT_LOOP.length];
  n.face = lerpAng(n.face, Math.atan2(W.me.x - n.x, W.me.z - n.z), 0.05);      /* he performs to you */
  W.btLive = d < 12 ? W.t : W.btLive;      /* the people near you hush while he is on (ambient.js) */
  return true;
}
function castStep(dt) {
  const C = W.cast; if (!C) return; C.t += dt; const me = W.me;
  for (const n of C.list) {
    const d = Math.hypot(me.x - n.x, me.z - n.z);
    if (n.cast === 'nexx') { if (d < 4.5) { n.amb = 'film'; n.face = lerpAng(n.face, Math.atan2(me.x - n.x, me.z - n.z), 0.08); } else { n.ambT = (n.ambT || 4) - dt; if (n.ambT <= 0 || n.amb === 'film') { n.amb = pick(['phone', 'phone', 'talk', 'bob', 'cross']); n.ambT = rnd(4, 9); } n.face = lerpAng(n.face, 0.6, 0.03); } }
    else if (n.cast === 'bottie') { n.perf = bottiePerf(n, d); if (!n.perf) n.amb = 'film'; }
    else if (n.cast === 'kael') { n.ambT = (n.ambT || 5) - dt; if (n.ambT <= 0) { n.amb = pick(['cross', 'watch', 'bob', 'watch']); n.ambT = rnd(5, 10); n.count = ((n.count || 0) % 11) + 1; if (d < 7 && Math.random() < 0.4) bubble(n.rig.root, n.count === 11 ? 'Eleven.' : '...' + ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n.count - 1] + '.', 2.2, n.rig.H + 0.35); } if (d < 4) n.face = lerpAng(n.face, Math.atan2(me.x - n.x, me.z - n.z), 0.05); }
    else { n.ambT = (n.ambT || 5) - dt; if (n.ambT <= 0) { n.amb = pick(n.cast === 'mark' ? ['cross', 'watch', 'talk', 'point'] : n.cast === 'erin' ? ['watch', 'clap', 'cross'] : ['watch', 'phone', 'cross']); n.ambT = rnd(4, 9); } }
    n.rig.root.position.set(n.x, 0, n.z); n.rig.root.rotation.y = n.face; applyPose(n.rig, crowdPose(n.amb, W.t, { ph: n.ph, bt: n.perf ? n.bt : undefined }, n.rig.prof), dt);
    // a line now and then when you walk past
    n.sayT = (n.sayT || rnd(2, 6)) - dt; if (d < 5 && n.sayT <= 0 && !n.perf && !(n.cast === 'bottie' && C.t - (C.btSaid || -99) < 40) && C.t - (C.lastSay || -9) > 5) { C.lastSay = C.t; if (n.cast === 'bottie') C.btSaid = C.t;      /* one of them at a time; Bottie only now and then */ n.sayT = rnd(9, 16); const L = n.cast === 'nexx' ? NEXX_LINES : CAST_LINES[n.cast]; if (L) bubble(n.rig.root, pick(L), 4, n.rig.H + 0.35); }
  }
  // Mark has money on the run in the cage
  if (W.park && C.mark) { const s = W.park.score[0] + W.park.score[1]; if (C.lastPark !== undefined && s !== C.lastPark && Math.random() < 0.5) { bubble(C.mark.rig.root, pick(Math.random() < 0.6 ? CAST_LINES.markBet : CAST_LINES.mark), 3.5, C.mark.rig.H + 0.35); C.mark.amb = Math.random() < 0.5 ? 'ohh' : 'up'; C.mark.ambT = 1.8; } C.lastPark = s; }
  // Louie: wanders his route, sometimes the zoomies, comes over when you are close
  const L = C.louie; if (L) {
    const dm = Math.hypot(me.x - L.x, me.z - L.z);
    if (L.zoom > 0) { L.zoom -= dt; const a = C.t * 2.6; L.tx = L.hx + Math.cos(a) * 3.2; L.tz = L.hz + Math.sin(a) * 2.2; }
    else if (dm < 3.5) { L.tx = me.x + (L.x - me.x) / (dm || 1) * 0.9; L.tz = me.z + (L.z - me.z) / (dm || 1) * 0.9; }
    else { L.wt -= dt; if (L.wt <= 0) { L.wt = rnd(3, 7); if (Math.random() < 0.15) { L.zoom = rnd(4, 7); bubble(L.g, 'ZOOMIES', 2.5, 0.9); } else { L.tx = clamp(L.hx + rnd(-6, 6), -12, 12); L.tz = clamp(L.hz + rnd(-5, 5), -8, 10); } } }
    const dx = L.tx - L.x, dz = L.tz - L.z, l = Math.hypot(dx, dz), sp = L.zoom > 0 ? 6 : 1.6; L.v = l > 0.15 ? Math.min(sp, l * 3) : 0;
    if (l > 0.15) { L.x += dx / l * L.v * dt; L.z += dz / l * L.v * dt; L.face = lerpAng(L.face, Math.atan2(dx, dz), 0.2); } else if (dm < 3.5) L.face = lerpAng(L.face, Math.atan2(me.x - L.x, me.z - L.z), 0.1);
    L.ph += dt * (4 + L.v * 5); L.g.position.set(L.x, Math.abs(Math.sin(L.ph)) * 0.02 * Math.min(1, L.v), L.z); L.g.rotation.y = L.face;
    L.legs.forEach((g, i) => { g.rotation.x = Math.sin(L.ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.6 * Math.min(1, L.v / 1.5); });
    L.tail.rotation.z = Math.sin(C.t * (dm < 3.5 ? 18 : 6)) * 0.35; L.head.rotation.x = dm < 3.5 ? -0.25 : Math.sin(C.t * 0.7) * 0.1;
    if (C.louieSpot) { C.louieSpot.x = L.x; C.louieSpot.z = L.z; }
  }
}
// ---- NEXX ----
function uiNexx() {
  const today = dayKey(); S.nexx = S.nexx && S.nexx.day === today ? S.nexx : { day: today, goal: Math.floor(dayHash(today, 7) % NEXX_GOALS.length), done: false, wrap: false };
  const G = NEXX_GOALS[S.nexx.goal];
  uiDialog('NEXX', pick(NEXX_LINES), [
    ['RIDE', () => uiDialog('NEXX', "Seatbelt. I don't walk anywhere. Where to?", [['MY CRIB', () => { uiClose(); toast('NEXX DROPPED YOU OFF', '"Don\'t slam my door."'); enterWorld('crib', 0, 19.2, Math.PI); }], ['THE CAGES', () => { uiClose(); toast('NEXX DROPPED YOU OFF', '"Go cook."'); enterWorld('pit', 0, 3.4, Math.PI); }], ['Never mind']])],
    [S.nexx.done ? 'CLIP POSTED TODAY' : 'CONTENT: ' + G[2].toUpperCase(), () => uiDialog('NEXX', S.nexx.done ? 'Clip did numbers. Come back tomorrow, I need new content.' : `I'm filming your next game. ${G[2]} and I post it. Views pay, bro: 200 HC and 60 Respect.`, [['Bet']]), '', S.nexx.done],
    [S.nexx.wrap ? 'NO MORE WRAPS TODAY' : 'GOJI WRAP (free)', () => { S.nexx.wrap = true; S.boosts.push('goji'); save(); sfx('buy'); uiClose(); toast('GOJI BERRY WRAP', '+3 Speed, +3 Acceleration, +5 Stamina next game. "Antioxidants."'); }, '', S.nexx.wrap],
    ['MERCH', () => uiNexxMerch()],
    ['THE SERVER', () => { uiClose(); toast('NEXX', '"Join the Discord. I\'m in there 24/7."'); uiHomie(); }],
    ['Later'],
  ]);
}
function uiNexxMerch() {
  const items = DRIP.filter(d => d.src === 'nexx');
  openPanel(() => `<div class="ph"><h2>NEXX SUPPLY</h2>${vcLine()}${Btn('✕', uiClose, 'alt sm')}</div><div class="pb"><p class="mu">"Designed it, printed it, posted it. Limited. Not really, I'll make more."</p>` + items.map(d => { const own = S.owned.includes(d.id), price = shopPrice(d.cost);
    return `<div class="card"><h3>${d.n}</h3><p class="mu">${d.slot.toUpperCase()}${d.buff ? ' · ' + Object.entries(d.buff).map(([k, v]) => '+' + v + ' ' + k).join(', ') : ''}</p><div style="margin-top:6px">${own ? '<span class="tag on">OWNED</span> ' + Btn('WEAR', () => { S.worn[d.slot] = d.id; save(); if (W && W.me) worldPlayerRig(); sfx('ui'); rerender(); }, 'sm alt') : Btn(price + ' HC', () => { if (S.vc < price) { sfx('no'); return; } S.vc -= price; S.owned.push(d.id); save(); sfx('buy'); toast('NEXX SUPPLY', d.n + ' is yours.'); rerender(); }, 'sm', S.vc < price)}</div></div>`; }).join('') + `</div>`, 'side', () => uiClose());
}
// NEXX's content: checked after every Cages game (main.js)
function nexxCheck(res) {
  const N = S.nexx; if (!N || N.day !== dayKey() || N.done || res.quit || !res.stats) return null; const G = NEXX_GOALS[N.goal];
  if ((res.stats[G[0]] || 0) >= G[1]) { N.done = true; return { vc: 200, rep: 60, note: `NEXX posted your clip: ${(5 + Math.random() * 40).toFixed(1)}K views (+200 HC, +60 Respect)` }; }
  return null;
}
// ---- AARON'S STAND ----
function uiErin() {
  uiDialog('AARON', pick(CAST_LINES.erin), [
    ['FARM SMOOTHIE (40 HC)', () => { if (S.vc < 40) { sfx('no'); return; } S.vc -= 40; S.boosts.push('smoothie'); save(); uiHud(); sfx('buy'); uiClose(); toast("AARON'S STAND", '+6 Stamina, +2 Strength next game. "A slow day is still a good day."'); }, '', S.vc < 40 || S.boosts.includes('smoothie')],
    errOffer('erin'),
    ['Later'],
  ]);
}
// ---- LOUIE ----
function uiLouie() {
  const today = dayKey(), done = S.louie === today;
  uiDialog('LOUIE', pick(CAST_LINES.louie), [[done ? 'ALREADY SCRATCHED TODAY' : 'SCRATCHES', () => { S.louie = today; gainRep(3); save(); uiClose(); sfx('unlock'); toast('LOUIE', '"MUCH VICTORY. VERY GOOD BOY." +3 Respect'); if (W.cast && W.cast.louie) W.cast.louie.zoom = 3; }, '', done], ['Later']]);
}

// ---- BRENNICK ----
function kaelBuild() {
  const b = withSeed(2207, () => aiBuild(88, 'slasher')); b.name = 'Brennick'; b.keepLook = true; b.build.body.h = 79; b.build.skin = 2;
  b.worn = Object.assign(randomWorn(2), { top: 't_tee', head: 'hd_none', face: 'f_none', shoes: 'k_beat' });
  b.anim = { shot: { trad: 0.25, high: 0.6, quick: 0.15 }, idle: { relaxed: 0.2, athletic: 0.7, wide: 0.1 }, hand: 'R', knee: 1.2, elbow: -0.2, lean: 0.2, stance: 1.1, follow: 1.3, shoulder: 0, cadence: 0.8, intensity: 1.25, recovery: 1.3, restless: 0.1, dribLow: 0.4, defLow: 0.6, arms: 0.2, swag: 0.1 };      /* patient, low, explosive */
  return b;
}
function uiKael() {
  const today = dayKey(), worked = S.kaelWork === today, beat = !!S.kaelBeat, need = TIERS_COURT[2], locked = !beat && rankOf(S.rep) < need.rank;      /* he runs Ones on THE CAGE court: not before you are rated for it (a rookie walked into an 88 and lost 0-7) */
  const ones = locked ? ['RUN ONES · reach ' + RANKS[need.rank].n.toUpperCase() + ' first', null, 'alt', true] : [beat ? 'RUN ONES (rematch)' : 'RUN ONES', () => runKael()];
  uiDialog('BRENNICK · 88 OVR', locked ? '"You\'re ' + RANKS[rankOf(S.rep)].n + '. I run Ones in The Cage. Come back ' + RANKS[need.rank].n + '. Till then: early work."' : pick(CAST_LINES.kael), [
    ...(locked ? [] : [ones]),
    [worked ? 'EARLY WORK: DONE TODAY' : 'EARLY WORK', () => { const cats = ['F', 'S', 'P', 'D'], c = pick(cats); S.kaelWork = today; S.bxp[c] += 40; while (S.bxp[c] >= 100) { S.bxp[c] -= 100; S.bp[c]++; toast('SMARTS POINT', '+1 ' + CATS[c][0]); } save(); uiClose(); sfx('unlock'); toast('BRENNICK', '"Listen." +40 ' + CATS[c][0] + ' smarts XP'); }, '', worked],
    ...(locked ? [ones] : []),
    ['Later'],
  ]);
}
function runKael() {
  uiClose(); const tier = TIERS_COURT[2], b = kaelBuild(), first = !S.kaelBeat;
  const cfg = { mode: ONES, tier, teams: [[{ b: myBuild(), ctrl: 0, mine: true }], [{ b, ctrl: -1, ai: 0.85 }]], boosts: [], ball: S.worn.ball, seed: 77, firstOff: 0 };
  cfg.bonus = res => { if (!res.win) { setTimeout(() => toast('BRENNICK', '"' + pick(CAST_LINES.kaelLose) + '"'), 1600); return null; }
    if (first) { S.kaelBeat = true; deedDrip('bk_washer', 'Beat Brennick'); const hb = JSON.parse(JSON.stringify(b)); hb.net = 0; if (!S.homies.some(h => h.name === hb.name)) { if (S.homies.length >= 12) S.homies.shift(); S.homies.push(hb); } setTimeout(() => toast('BRENNICK RUNS WITH YOU NOW', '"Aye. And aye."', 'ach'), 1800); }
    return { vc: first ? 600 : 150, rep: first ? 120 : 15, note: first ? 'Beat Brennick +600 HC' : 'Beat Brennick again +150 HC' }; };
  cfg.onEnd = res => finishGame(res, ONES, tier, null, cfg);
  save(); document.body.dataset.state = 'match'; startMatch(cfg); uiHud();
}

// ---- everybody on the Block, as people who can walk up to a game (courts.js): the same faces, the same names ----
function blockBuild(name, style, worn, ovr, tier) { const b = withSeed(hashStr('block|' + name), () => aiBuild(ovr || 75, style)); b.name = name; b.worn = Object.assign(withSeed(hashStr('fit|' + name), () => randomWorn(tier === undefined ? 2 : tier)), worn || {}); b.keepLook = true; return b; }
function blockRoster() {
  const L = [blockBuild('NEXX', 'showman', { top: 't_nexx', head: 'hd_nexx', shoes: 'k_nexx' }), blockBuild('AARON', 'general', { top: 't_sunkeep', bottom: 'b_sunkeep' }), bottieBuild(), blockBuild('TREY', 'general', { head: 'hd_dedrick', face: 'f_shades', top: 't_gutter' }), kaelBuild(),
    blockBuild('SHARPIE', 'sniper', {}), blockBuild('COACH OVERTIME', 'general', { head: 'hd_cap', top: 't_tee' }), blockBuild('OLD HEAD', 'general', { hair: 'h_bald', head: 'hd_band', face: 'f_goggles' }, 60), blockBuild('SOY DOG SAL', 'glass', { head: 'hd_cap', top: 't_patch' }, 55)];
  for (let i = 0; i < LADDER.length; i++) L.push(ladderBuild(i));
  BUM_NAMES.slice(0, 4).forEach(n => { const b = blockBuild(n, 'showman', {}, 50, 0); b.worn = Object.assign(b.worn, { top: 't_tank', bottom: 'b_camo', shoes: 'k_beat', back: 'bk_none' }); L.push(b); });
  for (const h of (S.homies || [])) L.push(JSON.parse(JSON.stringify(h)));
  return L;
}
