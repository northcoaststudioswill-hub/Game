'use strict';
/* GODMODE.EXE: the god's full arsenal (0.9). Every power in the dock is a family of tools,
   and FATE adds pairs, groups and omens. Everything is available from the first second;
   a few tools grow stronger as the people reach Revelations.
   Pure simulation like sim.js: no DOM, no THREE. sim.js calls in through updateGod() for the
   new states, godTick() once a second and godStep() every step. */

/* mode: how a tool is aimed. ground = tap the island; citizen = tap a person; pair = tap two people;
   send = tap a person, then a place; group = tap the middle of a crowd; world = tap anywhere; drag = carry */
const TOOLS = {
  bless: [
    { k: 'light', name: 'Light', cost: 12, mode: 'ground', desc: 'Feeds, heals and cheers everyone in reach and regrows plants. Ends fights, and a war if you hit the battlefield. Teaches Devotion.' },
    { k: 'feast', name: 'Feast', cost: 16, mode: 'ground', desc: 'Food rains into the stockpile and everyone nearby sits down to eat together. They grow fond of each other. Bigger after Medicine.' },
    { k: 'heal', name: 'Heal', cost: 8, mode: 'ground', desc: 'Cures plague and madness, wakes the knocked out, mends the hurt and calms the frightened. Reaches further after Medicine.' },
    { k: 'rain', name: 'Rain', cost: 10, mode: 'ground', desc: 'A wide, gentle rain. Trees, berries and crops grow back, and fires go out.' },
    { k: 'love', name: 'Love', cost: 14, mode: 'ground', desc: 'Romance blooms among the single adults nearby, and couples nearby may have a child.' },
    { k: 'gift', name: 'Gift', cost: 10, mode: 'ground', desc: 'Coins in the grass for everyone nearby. Old resentments soften.' }
  ],
  smite: [
    { k: 'bolt', name: 'Lightning', cost: 18, mode: 'ground', desc: 'Kills a person, flattens a building, or shatters a rock or tree into instant materials. Witnesses learn Dread.' },
    { k: 'plague', name: 'Plague', cost: 20, mode: 'citizen', desc: 'A sickness that passes from person to person. Children, elders and the starving may die of it. Heal or Light cures it.' },
    { k: 'blight', name: 'Blight', cost: 14, mode: 'ground', desc: 'Rots half of a town\'s stored food and withers crops and berries nearby. Hunger breeds theft and Dread.' },
    { k: 'quake', name: 'Quake', cost: 22, mode: 'ground', desc: 'Knocks everyone down and cracks the buildings, which have to be rebuilt. Shakes stone loose.' },
    { k: 'fire', name: 'Wildfire', cost: 16, mode: 'ground', desc: 'Sets trees or a building alight. Fire spreads until the brave put it out. Rain stops it.' },
    { k: 'madness', name: 'Madness', cost: 12, mode: 'citizen', desc: 'They rave, scramble the beliefs of everyone they pass and pick fights. It wears off.' },
    { k: 'meteor', name: 'Meteor', cost: 40, mode: 'ground', desc: 'A falling star. It destroys what it hits, sets fires, and leaves a crater of stone and wonder (+Insight).' }
  ],
  create: [
    { k: 'citizen', name: 'Citizen', cost: 30, mode: 'ground', desc: 'A new grown person, out of nothing. They need housing; on an empty island they start a camp.' },
    { k: 'grove', name: 'Grove', cost: 10, mode: 'ground', desc: 'Trees and berry bushes.' },
    { k: 'rock', name: 'Rocks', cost: 10, mode: 'ground', desc: 'Stone to quarry.' },
    { k: 'hut', name: 'Hut', cost: 4, mode: 'ground', desc: 'A blueprint. Houses three. The people build it from their own wood.' },
    { k: 'farm', name: 'Farm', cost: 4, mode: 'ground', desc: 'A blueprint. Grows food on a loop.' },
    { k: 'shrine', name: 'Shrine', cost: 4, mode: 'ground', desc: 'A blueprint. Prayer here refills your cycles.' },
    { k: 'lab', name: 'Terminal', cost: 4, mode: 'ground', desc: 'A blueprint. Study here makes Insight.' },
    { k: 'shop', name: 'Shop', cost: 4, mode: 'ground', desc: 'A blueprint for a bakery, tavern or workshop, and someone nearby to own it.' },
    { k: 'dock', name: 'Dock', cost: 4, mode: 'ground', desc: 'A pier on the nearest shore. If they have never thought of boats, this is how they find out wood floats.' },
    { k: 'idol', name: 'Idol', cost: 20, mode: 'ground', desc: 'A standing stone that radiates one idea. Everyone who lingers near it slowly comes round. Pick the idea below.' },
    { k: 'spire', name: 'Spire', cost: 0, mode: 'ground', desc: 'The Spire. Home island only. It costs them 60 wood, 70 stone and 150 Insight to build, so it rises as they learn.' }
  ],
  inspire: [
    { k: 'b0', name: 'Devotion', cost: 15, mode: 'citizen', bel: DEV },
    { k: 'b1', name: 'Dread', cost: 15, mode: 'citizen', bel: DREAD },
    { k: 'b2', name: 'Acceleration', cost: 15, mode: 'citizen', bel: ACCEL },
    { k: 'b3', name: 'Kinship', cost: 15, mode: 'citizen', bel: KIN },
    { k: 'joy', name: 'Joy', cost: 6, mode: 'citizen', desc: 'Pure happiness. They laugh and dance, and lift everyone around them.' },
    { k: 'rage', name: 'Rage', cost: 8, mode: 'citizen', desc: 'Something snaps. They go for the nearest person.' },
    { k: 'terror', name: 'Terror', cost: 8, mode: 'citizen', desc: 'Panic. They run screaming and the fear spreads to everyone near. Fear breeds Dread.' },
    { k: 'wonder', name: 'Wonder', cost: 8, mode: 'citizen', desc: 'Endless curiosity. They explore, study or stargaze, and with a boat they sail into the fog.' },
    { k: 'ambition', name: 'Ambition', cost: 12, mode: 'citizen', desc: 'They want more: to lead their faith, or to open a business of their own.' },
    { k: 'genius', name: 'Genius', cost: 18, mode: 'citizen', desc: 'A burst of invention: Insight, and a discovery (boats, then better tools). Bigger with each Revelation.' },
    { k: 'doubt', name: 'Doubt', cost: 12, mode: 'citizen', desc: 'Their faith cracks and turns toward a rival idea.' },
    { k: 'mercy', name: 'Mercy', cost: 10, mode: 'citizen', desc: 'They forgive every grudge and give away half their coin to the poorest.' }
  ],
  intervene: [
    { k: 'carry', name: 'Carry', cost: 3, mode: 'drag', desc: 'Drag someone through the air. Drop them on work, a building, a dock or a neighbour and they take the hint.' },
    { k: 'send', name: 'Send', cost: 2, mode: 'send', desc: 'Tap someone, then tap where they should go. They walk there and do whatever they find.' },
    { k: 'summon', name: 'Summon', cost: 8, mode: 'ground', desc: 'Everyone nearby comes to the spot and meets: they talk, bond and trade ideas. Even sleepers get up. Reach grows with Writing.' },
    { k: 'scatter', name: 'Scatter', cost: 6, mode: 'ground', desc: 'A gust drives everyone away from the spot. Breaks up fights, crowds, sermons and battles.' },
    { k: 'exile', name: 'Exile', cost: 12, mode: 'citizen', desc: 'Cast someone out. They lose their job, title and faction, live alone at the edge, and the others turn on them.' }
  ],
  fate: [
    { k: 'match', name: 'Matchmake', cost: 15, mode: 'pair', desc: 'Two adults fall for each other and pair up, even if one of them was taken. Not family.' },
    { k: 'friend', name: 'Befriend', cost: 8, mode: 'pair', desc: 'Two people become close friends and start sharing ideas.' },
    { k: 'feud', name: 'Feud', cost: 10, mode: 'pair', desc: 'Two people come to hate each other, and their families take sides.' },
    { k: 'duel', name: 'Duel', cost: 6, mode: 'pair', desc: 'Two adults settle it with their fists, right now.' },
    { k: 'mentor', name: 'Mentor', cost: 10, mode: 'pair', desc: 'The first teaches the second: the second follows them, takes on their beliefs, and joins their work.' },
    { k: 'swap', name: 'Swap souls', cost: 20, mode: 'pair', desc: 'They wake up in each other\'s lives: beliefs, memories, money, jobs, titles. Their partners notice.' },
    { k: 'unite', name: 'Unite', cost: 25, mode: 'group', desc: 'Everyone in the circle takes up the idea most of them already lean to, and joins its faith under one leader.' },
    { k: 'bond', name: 'Bond', cost: 12, mode: 'group', desc: 'Everyone in the circle grows close to everyone else.' },
    { k: 'divide', name: 'Divide', cost: 12, mode: 'group', desc: 'The circle splits into two camps who resent each other. Their factions edge toward war.' },
    { k: 'festival', name: 'Festival', cost: 10, mode: 'group', desc: 'A festival here, now: music, dancing and goodwill.' },
    { k: 'war', name: 'War', cost: 15, mode: 'group', desc: 'The two biggest factions where you tap go to war. Bless the battlefield to stop it.' },
    { k: 'eclipse', name: 'Eclipse', cost: 20, mode: 'world', desc: 'The sun goes out for a while. Everyone stops and stares. Fear, faith and Insight.' },
    { k: 'comet', name: 'Comet', cost: 15, mode: 'world', desc: 'A comet crosses the sky. Wonder, curiosity, Acceleration and Insight everywhere.' },
    { k: 'stranger', name: 'Stranger', cost: 25, mode: 'ground', desc: 'Someone walks out of the sea where you tap, carrying the idea this place holds least, and starts preaching it.' }
  ]
};
const GOD_STATES = { crowd: 1, sent: 1, douse: 1, mad: 1, learn: 1, awe: 1, pray: 1, defy: 1 };
const FIRE_MAX = 16;

function toolDef(fam, k) { const L = TOOLS[fam]; if (!L) return null; for (const t of L) if (t.k === k) return t; return null; }
function fillGod(S) {
  if (!S.fires) S.fires = [];
  if (!S.meteors) S.meteors = [];
  if (S.eclipseT === undefined) S.eclipseT = 0;
  if (S.cometT === undefined) S.cometT = 0;
  if (S.fireId === undefined) S.fireId = 1;
  if (S.crowdId === undefined) S.crowdId = 1;
  if (!S.stats.tools) S.stats.tools = {};
  fillPray(S);
}
/* everyone who can be touched by an area effect: on land, not in the hand */
function reachable(c) { return !c.boat && c.state !== 'held'; }
function around(S, x, z, r, fn) {
  const out = [];
  for (const c of S.citizens) if (reachable(c) && hyp(c.x - x, c.z - z) <= r) out.push(c);
  if (fn) out.forEach(fn);
  return out;
}
function breakOff(S, c) {
  // whatever they were doing with someone else ends cleanly
  if (c.state === 'talk' || c.state === 'date' || c.state === 'play') stopPartner(S, c);
  if (c.state === 'fight') { const p = getC(S, c.partner); if (p && p.state === 'fight') finish(S, p); }
  if (c.carry) c.carry = null;
}
function knock(S, c, secs) {
  if (c.state === 'ko' || c.state === 'held' || c.boat) return;
  breakOff(S, c);
  setState(c, 'ko', 'The ground threw me off my feet.');
  c.t = secs;
}
function counted(S, k) { S.stats.tools[k] = (S.stats.tools[k] || 0) + 1; }
function done(S, k, cost, msg, cls) {
  spend(S, cost);
  counted(S, k);
  if (msg) logMsg(S, msg, cls || '');
  return { ok: true, msg };
}
const BREV = S => revLevel(S);   // Revelations reached, 0 to 5

/* the one entry point the UI uses. t = { x, z, id, id2, bel } */
function useTool(S, fam, k, t) {
  const def = toolDef(fam, k);
  if (!def) return fail(S, 'UNKNOWN POWER');
  let r;
  switch (fam + ':' + k) {
    // the six original powers keep their own code and counters
    case 'bless:light': r = powerBless(S, t.x, t.z); break;
    case 'smite:bolt': r = powerSmite(S, t.x, t.z, t.id || 0); break;
    case 'create:shop': case 'create:dock': case 'create:idol': r = godCreate(S, k, t.x, t.z, t.bel); break;
    case 'inspire:b0': case 'inspire:b1': case 'inspire:b2': case 'inspire:b3': r = powerInspire(S, t.id, def.bel); break;
    default:
      if (fam === 'create') { r = powerCreate(S, k, t.x, t.z); break; }
      if (!GOD_FN[k]) return fail(S, def.mode === 'drag' ? 'DRAG SOMEONE' : 'UNKNOWN POWER');
      if (!afford(S, def.cost)) return fail(S, 'NOT ENOUGH CYCLES');
      r = GOD_FN[k](S, t, def);
      if (r && !r.ok && r.msg) ev(S, 'deny', { text: r.msg });
  }
  if (r && r.ok) deedFromTool(S, fam, k, t);
  if (r && r.ok && (fam === 'bless' && k === 'light' || fam === 'smite' && k === 'bolt' || fam === 'create' || fam === 'inspire' && def.bel !== undefined)) counted(S, k);
  return r || { ok: false };
}
const no = msg => ({ ok: false, msg });

/* ================================================================ BLESS */

const GOD_FN = {};
GOD_FN.feast = (S, t, def) => {
  const st = setAt(S, t.x, t.z) || nearestSet(S, t.x, t.z);
  const n = 10 + 4 * BREV(S);
  resOf(S, st)[`food`] += n;
  let cid = S.crowdId++, guests = 0;
  around(S, t.x, t.z, 8, c => {
    if (busyFighting(c) || c.state === 'ko') return;
    startCrowd(S, c, t.x, t.z, 'feast', 14, cid, 'Food! Falling from the sky! Everyone sit down!');
    guests++;
  });
  ev(S, 'feast', { x: t.x, z: t.z, n });
  return done(S, 'feast', def.cost, 'A FEAST falls from the sky (+' + n + ' food)' + (guests ? '. ' + guests + ' sit down to eat together.' : '.'), 'good');
};
GOD_FN.heal = (S, t, def) => {
  const r = 5 + (BREV(S) >= 2 ? 3 : 0);
  const ppl = around(S, t.x, t.z, r);
  if (!ppl.length) return no('NOBODY HERE TO HEAL');
  let cured = 0;
  for (const c of ppl) {
    if (c.sick > 0) { cured++; c.sick = 0; memo(S, c, 'The fever broke all at once, as if someone had reached in.'); }
    c.immune = 200;
    if (c.madT > 0) { c.madT = 0; if (c.state === 'mad') finish(S, c); c.thought = 'What was I saying? I feel like myself again.'; }
    if (c.state === 'ko') finish(S, c);
    c.health = 1; c.fear *= 0.3;
    emote(c, EM.spark, 2.2);
  }
  ev(S, 'heal', { x: t.x, z: t.z, r });
  return done(S, 'heal', def.cost, 'A healing light' + (cured ? ': ' + cured + ' cured of the plague.' : '. Everyone nearby feels whole.'), 'good');
};
GOD_FN.rain = (S, t, def) => {
  const r = 10;
  for (const nd of S.world.nodes) if (!nd.dead && hyp(nd.x - t.x, nd.z - t.z) <= r) { nd.amount = nd.max; nd.regrow = 0; }
  for (const b of S.buildings) if (b.type === 'farm' && b.built && b.food <= 0 && hyp(b.x - t.x, b.z - t.z) <= r) { b.growth = 1; b.food = 6; }
  let out = 0;
  for (const f of S.fires) if (f.t > 0 && hyp(f.x - t.x, f.z - t.z) <= r + 2) { f.t = 0; out++; }
  around(S, t.x, t.z, r, c => { c.happy = Math.min(1, c.happy + 0.06); });
  ev(S, 'rain', { x: t.x, z: t.z, r });
  return done(S, 'rain', def.cost, 'Rain. Everything green grows back' + (out ? ', and ' + out + (out > 1 ? ' fires go' : ' fire goes') + ' out.' : '.'), 'good');
};
GOD_FN.love = (S, t, def) => {
  const ppl = around(S, t.x, t.z, 6).filter(c => adult(c) && !c.elder);
  let matches = 0, babies = 0;
  // singles find someone
  const singles = ppl.filter(c => !c.mate);
  const taken = new Set();
  for (const a of singles) {
    if (taken.has(a.id)) continue;
    let best = null, bs = -9;
    for (const b of singles) {
      if (b === a || taken.has(b.id) || kin(a, b) || b.set !== a.set) continue;
      const s = relOf(a, b) + relOf(b, a) + chem(a, b) * 2;
      if (s > bs) { bs = s; best = b; }
    }
    if (!best) continue;
    taken.add(a.id); taken.add(best.id);
    a.rel[best.id] = Math.max(0.6, a.rel[best.id] || 0); best.rel[a.id] = Math.max(0.6, best.rel[a.id] || 0);
    pairUp(S, a, best); matches++;
  }
  // couples are blessed with a child
  for (const a of ppl) {
    const m = getC(S, a.mate);
    if (!m || m.id < a.id || ppl.indexOf(m) < 0 || S.citizens.length >= Math.min(POP_MAX, popCap(S) + 2)) continue;
    const kids = S.citizens.filter(k => k.par.indexOf(a.id) >= 0 && k.par.indexOf(m.id) >= 0);
    if (kids.some(k => k.grow < 1) || kids.length >= 3) continue;
    if (grantDesire(S, a, { key: 'child' })) babies++;
  }
  if (!matches && !babies) return no('NO SINGLE ADULTS OR COUPLES HERE');
  ev(S, 'loveburst', { x: t.x, z: t.z });
  return done(S, 'love', def.cost, 'Love is in the air: ' + (matches ? matches + ' new couple' + (matches > 1 ? 's' : '') : '') + (matches && babies ? ', ' : '') + (babies ? babies + ' new baby' + (babies > 1 ? 'ies' : '') : '') + '.', 'good');
};
GOD_FN.gift = (S, t, def) => {
  const ppl = around(S, t.x, t.z, 6);
  if (!ppl.length) return no('NOBODY HERE');
  for (const c of ppl) {
    c.coin += 5; c.happy = Math.min(1, c.happy + 0.1); emote(c, EM.coin, 2.5);
    for (const o of ppl) if (o !== c && (c.rel[o.id] || 0) < 0) c.rel[o.id] *= 0.6;
  }
  ev(S, 'coin', { x: t.x, z: t.z });
  return done(S, 'gift', def.cost, 'Coins in the grass: ' + ppl.length + ' people are 5 coin richer.', 'good');
};

/* ================================================================ SMITE */

function infect(S, c, secs) {
  if (c.sick > 0 || c.immune > 0 || c.boat) return false;
  c.sick = secs; emote(c, EM.sick, 3);
  c.thought = 'I do not feel well.';
  memo(S, c, 'Fell sick with the fever.');
  return true;
}
GOD_FN.plague = (S, t, def) => {
  const c = getC(S, t.id);
  if (!c) return no('TAP A PERSON');
  if (c.sick > 0) return no('THEY ARE ALREADY SICK');
  c.immune = 0;
  infect(S, c, 80 + S.rng() * 30);
  around(S, c.x, c.z, 8, o => { if (o !== c) { o.fear = Math.min(1, o.fear + 0.15); addBelief(S, o, DREAD, 0.04); } });
  ev(S, 'plague', { x: c.x, z: c.z, id: c.id });
  whisper(S, 'plague1', 'CONTAGION: an idea is not the only thing that copies itself from mind to mind.');
  return done(S, 'plague', def.cost, c.name + ' has caught a fever. It will not stay with them.', 'bad');
};
GOD_FN.blight = (S, t, def) => {
  const st = setAt(S, t.x, t.z) || nearestSet(S, t.x, t.z);
  const R0 = resOf(S, st), lost = Math.ceil(R0.food * 0.5);
  R0.food -= lost;
  for (const b of S.buildings) if (b.type === 'farm' && hyp(b.x - t.x, b.z - t.z) < 9) { b.growth = 0; b.food = 0; }
  for (const nd of S.world.nodes) if (!nd.dead && nd.type === 'bush' && hyp(nd.x - t.x, nd.z - t.z) < 9) { nd.amount = 0; nd.regrow = 70; }
  around(S, t.x, t.z, 12, c => { c.happy = Math.max(0, c.happy - 0.15); addBelief(S, c, DREAD, 0.05); memo(S, c, 'Watched the food rot overnight.'); });
  ev(S, 'blight', { x: t.x, z: t.z });
  return done(S, 'blight', def.cost, 'BLIGHT: ' + lost + ' food rots in ' + setById(S, st).name + ', and the crops wither.', 'bad');
};
GOD_FN.quake = (S, t, def) => {
  const r = 7;
  let down = 0, cracked = 0;
  around(S, t.x, t.z, r + 3, c => {
    c.fear = Math.min(1, c.fear + 0.4); c.fx = t.x; c.fz = t.z;
    addBelief(S, c, DREAD, 0.06);
    if (hyp(c.x - t.x, c.z - t.z) <= r) { knock(S, c, 2.5 + S.rng() * 2); down++; }
    memo(S, c, 'The ground shook and would not stop.');
  });
  for (const b of S.buildings) {
    if (b.type === 'fire' || hyp(b.x - t.x, b.z - t.z) > r) continue;
    if (b.type === 'spire' && b.built) continue;
    if (b.type === 'idol') continue;
    if (b.built) { b.built = false; b.progress = 0.5; cracked++; ev(S, 'cracked', { id: b.id, x: b.x, z: b.z }); }
    else b.progress *= 0.5;
  }
  if (cracked) assignHomes(S);
  const W = S.world, isle = isleNear(W, t.x, t.z);
  for (let i = 0; i < 3; i++) {
    const a = S.rng() * TAU, d = 2 + S.rng() * 4, px = t.x + Math.sin(a) * d, pz = t.z + Math.cos(a) * d;
    if (!walkable(W, px, pz, 0.3) || S.buildings.some(b => hyp(b.x - px, b.z - pz) < BUILD[b.type].r + 0.8)) continue;
    const nd = addNode(W, 'rock', px, pz, S.rng); nd.isle = isle;
  }
  ev(S, 'quake', { x: t.x, z: t.z, r });
  return done(S, 'quake', def.cost, 'QUAKE: ' + down + ' thrown to the ground' + (cracked ? ', ' + cracked + ' building' + (cracked > 1 ? 's' : '') + ' cracked open' : '') + '.', 'bad');
};
function ignite(S, x, z, bid) {
  if (S.fires.filter(f => f.t > 0).length >= FIRE_MAX) return null;
  for (const f of S.fires) if (f.t > 0 && hyp(f.x - x, f.z - z) < 0.8) return null;
  const f = { id: S.fireId++, x, z, t: 18 + S.rng() * 10, b: bid || 0 };
  S.fires.push(f);
  return f;
}
GOD_FN.fire = (S, t, def) => {
  let lit = 0;
  let b = pickBuildingAt(S, t.x, t.z);
  const treeNear = S.world.nodes.some(nd => !nd.dead && nd.type === 'tree' && nd.amount > 0 && hyp(nd.x - t.x, nd.z - t.z) < 4.5);
  if (!b && !treeNear) {
    // nothing right under the finger: the nearest building that can burn, if it is close
    let bd = 4;
    for (const o of S.buildings) { if (o.type === 'fire' || o.type === 'idol' || (o.type === 'spire' && o.built)) continue; const d = hyp(o.x - t.x, o.z - t.z) - BUILD[o.type].r; if (d < bd) { bd = d; b = o; } }
  }
  if (b) {
    if (b.type === 'fire') return no('THE HEARTH IS ALREADY ON FIRE. THAT IS THE POINT');
    if (b.type === 'spire' && b.built) return no('IT DOES NOT BURN');
    if (ignite(S, b.x, b.z, b.id)) lit++;
  }
  for (const nd of S.world.nodes) {
    if (lit >= 4) break;
    if (nd.dead || nd.type !== 'tree' || nd.amount <= 0 || hyp(nd.x - t.x, nd.z - t.z) > 4.5) continue;
    if (ignite(S, nd.x, nd.z, 0)) lit++;
  }
  if (!lit) return no('NOTHING HERE WILL BURN (TAP TREES OR A BUILDING)');
  around(S, t.x, t.z, 10, c => { c.fear = Math.min(1, c.fear + 0.25); c.fx = t.x; c.fz = t.z; });
  ev(S, 'ignite', { x: t.x, z: t.z });
  return done(S, 'fire', def.cost, 'FIRE! ' + (b ? 'The ' + BUILD[b.type].name.toLowerCase() + ' is burning.' : 'The trees are burning.'), 'bad');
};
GOD_FN.madness = (S, t, def) => {
  const c = getC(S, t.id);
  if (!c) return no('TAP A PERSON');
  breakOff(S, c);
  c.madT = 35;
  setState(c, 'mad', 'THE SKY IS A SCREEN AND SOMEONE IS TYPING ON IT');
  memo(S, c, 'Lost their mind for a while. The voices had a lot to say.');
  emote(c, EM.what, 3);
  ev(S, 'madness', { x: c.x, z: c.z, id: c.id });
  return done(S, 'madness', def.cost, c.name + ' has gone mad.', 'bad');
};
GOD_FN.meteor = (S, t, def) => {
  if (!walkable(S.world, t.x, t.z, -1.2)) return no('TAP THE LAND');
  S.meteors.push({ x: t.x, z: t.z, t: 1.4 });
  around(S, t.x, t.z, 16, c => { c.fear = Math.min(1, c.fear + 0.3); c.fx = t.x; c.fz = t.z; emote(c, EM.bang, 2); });
  ev(S, 'meteorfall', { x: t.x, z: t.z });
  return done(S, 'meteor', def.cost, 'Something is falling out of the sky.', 'bad');
};
function meteorImpact(S, m) {
  const x = m.x, z = m.z, W = S.world;
  let dead = 0;
  for (const c of S.citizens.slice()) {
    if (!reachable(c)) continue;
    const d = hyp(c.x - x, c.z - z);
    if (d < 1.8) { dead++; kill(S, c, 'meteor'); continue; }
    if (d < 6) knock(S, c, 3 + S.rng() * 2);
    if (d < 18) { c.fear = Math.min(1, c.fear + 0.4 * (1 - d / 18)); c.curio = Math.min(1, c.curio + 0.4); addBelief(S, c, d < 8 ? DREAD : ACCEL, 0.08); memo(S, c, 'Saw a star fall onto the island.'); }
  }
  for (const b of S.buildings.slice()) {
    if (b.type === 'fire' || (b.type === 'spire' && b.built) || hyp(b.x - x, b.z - z) > BUILD[b.type].r + 2.2) continue;
    razeB(S, b);
  }
  for (const nd of W.nodes) if (!nd.dead && hyp(nd.x - x, nd.z - z) < 2.4) { nd.dead = true; nd.amount = 0; }
  const isle = isleNear(W, x, z), star = addNode(W, 'rock', x, z, S.rng);
  star.isle = isle; star.scale = 1.4;
  let lit = 0;
  for (const nd of W.nodes) if (lit < 3 && !nd.dead && nd.type === 'tree' && nd.amount > 0 && hyp(nd.x - x, nd.z - z) < 6) { if (ignite(S, nd.x, nd.z, 0)) lit++; }
  const ins = 15 + 5 * BREV(S);
  S.res.insight += ins;
  rebuildObstacles(S);
  ev(S, 'meteor', { x, z });
  logMsg(S, 'IMPACT. ' + (dead ? dead + ' killed. ' : '') + 'The crater glows. Everyone who saw it is thinking about the sky now (+' + ins + ' insight).', 'bad');
}
function razeB(S, b) {
  const i = S.buildings.indexOf(b);
  if (i < 0) return;
  S.buildings.splice(i, 1);
  for (const c of S.citizens) {
    if (c.tid === b.id && (c.state === 'build' || c.state === 'worship' || c.state === 'study' || c.state === 'farm' || c.state === 'shift' || c.state === 'visit')) finish(S, c);
    if (c.home === b.id) c.home = 0;
  }
  rebuildObstacles(S); assignHomes(S);
  ev(S, 'razed', { id: b.id, x: b.x, z: b.z });
}

/* ================================================================ CREATE */

function godCreate(S, kind, x, z, bel) {
  const W = S.world;
  if (kind === 'idol') {
    const def = toolDef('create', 'idol');
    if (!afford(S, def.cost)) return fail(S, 'NOT ENOUGH CYCLES');
    const free = (px, pz) => walkable(W, px, pz, 0.4) && !S.buildings.some(b => hyp(b.x - px, b.z - pz) < BUILD[b.type].r + 1.2) && isleNear(W, px, pz) === isleNear(W, x, z);
    if (!free(x, z)) {
      let best = null;
      for (let ring = 1; ring <= 8 && !best; ring++) for (let k = 0; k < 8 + ring * 2 && !best; k++) {
        const a = k / (8 + ring * 2) * TAU, px = x + Math.sin(a) * ring * 0.6, pz = z + Math.cos(a) * ring * 0.6;
        if (free(px, pz)) best = { x: px, z: pz };
      }
      if (!best) return fail(S, 'NO ROOM HERE FOR AN IDOL');
      x = best.x; z = best.z;
    }
    const st = setAt(S, x, z) || nearestSet(S, x, z);
    if (S.buildings.filter(b => b.type === 'idol').length >= 8) return fail(S, 'ENOUGH IDOLS (8)');
    const k = bel === undefined ? DEV : bel;
    const b = placeBuilding(S, 'idol', x, z, false, st);
    b.built = true; b.progress = 1; b.k = k;
    spend(S, def.cost);
    S.stats.create++;
    ev(S, 'create', { x, z, kind });
    ev(S, 'built', { id: b.id, x, z, kind: 'idol' });
    logMsg(S, 'An idol of ' + BELIEFS[k].name + ' rises out of the ground. It hums.', 'b' + k);
    return { ok: true };
  }
  if (kind === 'dock') {
    const sid = setAt(S, x, z) || nearestSet(S, x, z), t = setById(S, sid);
    if (S.buildings.filter(b => b.type === 'dock' && b.set === sid).length >= BUILD.dock.max) return fail(S, 'ENOUGH DOCKS');
    if (!afford(S, COST.blueprint)) return fail(S, 'NOT ENOUGH CYCLES');
    const p = findShore(S, t, { x, z });
    if (!p) return fail(S, 'NO FREE SHORE HERE');
    spend(S, COST.blueprint);
    const b = placeBuilding(S, 'dock', p.ix, p.iz, false, sid);
    b.rot = p.ang; b.ang = p.ang;
    S.stats.create++;
    ev(S, 'create', { x: b.x, z: b.z, kind });
    if (!S.tech.boats) {
      S.tech.boats = true;
      logMsg(S, 'You showed them a plank floating on the water. WOOD FLOATS. Boats will follow.', 'sys');
      ev(S, 'invent', { what: 'boats' });
    } else logMsg(S, 'You marked out a dock on the shore of ' + t.name + '.', '');
    return { ok: true };
  }
  // a shop: the blueprint plus an owner from the people who live there
  const sid = setAt(S, x, z);
  if (!sid) return fail(S, 'NOBODY LIVES ON THAT ISLAND');
  let owner = null, bs = -9;
  for (const c of S.citizens) {
    if (!adult(c) || c.job || c.title === 'leader' || c.set !== sid || c.boat) continue;
    const s = c.curio * 0.5 + c.tr.social * 0.5 + c.tr.brave * 0.4 + c.coin * 0.04 - hyp(c.x - x, c.z - z) * 0.02;
    if (s > bs) { bs = s; owner = c; }
  }
  if (!owner) return fail(S, 'NOBODY FREE TO RUN IT');
  const n0 = S.buildings.length;
  const r = powerCreate(S, 'shop', x, z);
  if (!r.ok || S.buildings.length === n0) return r;
  const b = S.buildings[S.buildings.length - 1];
  const have = {};
  for (const o of S.buildings) if (o.type === 'shop' && o !== b && o.set === sid) have[o.biz] = 1;
  const opts = ['bakery', 'tavern', 'workshop'].filter(k => !have[k]);
  b.biz = opts.length ? (owner.b[KIN] > 0.4 && opts.indexOf('tavern') >= 0 ? 'tavern' : owner.b[ACCEL] > 0.4 && opts.indexOf('workshop') >= 0 ? 'workshop' : opts[0]) : 'bakery';
  b.owner = owner.id; b.till = 0; owner.job = b.id; owner.boss = 0;
  emote(owner, EM.coin, 3);
  memo(S, owner, 'Woke with a plan for a ' + BIZ[b.biz].name.toLowerCase() + ' of their own, and a spot already marked out.');
  logMsg(S, owner.name + ' will run the new ' + BIZ[b.biz].name.toLowerCase() + '.', 'good');
  return r;
}
function nearestSet(S, x, z) {
  let best = 1, bd = 1e9;
  for (const t of S.sets) { if (t.empty) continue; const d = hyp(t.x - x, t.z - z); if (d < bd) { bd = d; best = t.id; } }
  return best;
}
function pickBuildingAt(S, x, z) {
  for (const b of S.buildings) if (hyp(b.x - x, b.z - z) < BUILD[b.type].r + 0.4) return b;
  return null;
}

/* ================================================================ INSPIRE: moods and drives */

GOD_FN.joy = (S, t, def) => {
  const c = getC(S, t.id);
  if (!c) return no('TAP A PERSON');
  breakOff(S, c);
  c.happy = 1; c.sadT = 0; c.fear = 0;
  startDance(S, c, c.x, c.z, 'I feel WONDERFUL. Everyone should dance!');
  c.tx = c.x; c.tz = c.z;
  let n = 0;
  around(S, c.x, c.z, 5, o => {
    if (o === c) return;
    o.happy = Math.min(1, o.happy + 0.15); oneRel(o, c, 0.08);
    if (n < 3 && adult(o) && (o.state === 'idle' || o.state === 'wander') && !isNight(S)) { startDance(S, o, c.x, c.z, c.name + ' is dancing. I am joining in.'); n++; }
  });
  emote(c, EM.note, 3);
  ev(S, 'joy', { x: c.x, z: c.z });
  return done(S, 'joy', def.cost, c.name + ' is overcome with joy' + (n ? ', and ' + n + ' join the dance.' : '.'), 'good');
};
GOD_FN.rage = (S, t, def) => {
  const c = getC(S, t.id);
  if (!c) return no('TAP A PERSON');
  const r = steer(S, c, 'enrage');
  if (r.ok) counted(S, 'rage');
  return r;
};
GOD_FN.doubt = (S, t, def) => {
  const c = getC(S, t.id);
  if (!c) return no('TAP A PERSON');
  const r = steer(S, c, 'doubt');
  if (r.ok) counted(S, 'doubt');
  return r;
};
GOD_FN.terror = (S, t, def) => {
  const c = getC(S, t.id);
  if (!c) return no('TAP A PERSON');
  breakOff(S, c);
  c.fear = 1; addBelief(S, c, DREAD, 0.12);
  startFlee(S, c, c.x - Math.sin(c.face) * 2, c.z - Math.cos(c.face) * 2);
  c.t = 5;
  let n = 0;
  around(S, c.x, c.z, 6, o => { if (o === c) return; o.fear = Math.min(1, o.fear + 0.5 * (1 - 0.4 * o.tr.brave)); o.fx = c.x; o.fz = c.z; addBelief(S, o, DREAD, 0.05); n++; });
  memo(S, c, 'Was seized by a terror with no cause, and ran.');
  ev(S, 'terror', { x: c.x, z: c.z });
  return done(S, 'terror', def.cost, c.name + ' runs screaming' + (n ? ', and the panic spreads.' : '.'), 'bad');
};
GOD_FN.wonder = (S, t, def) => {
  const c = getC(S, t.id);
  if (!c) return no('TAP A PERSON');
  breakOff(S, c);
  c.curio = 1; c.tr.curious = Math.min(1, c.tr.curious + 0.2); S.res.insight += 2;
  emote(c, EM.what, 3);
  memo(S, c, 'Suddenly needed to know what was out there.');
  let did = 'wanders off to look at everything';
  const dock = S.buildings.find(b => b.type === 'dock' && b.built && b.set === c.set);
  const lab = nearestBuilt(S, c, 'lab');
  if (dock && adult(c) && c.title !== 'leader' && dockDrop(S, c, dock) === 'explore') did = 'takes a boat out into the fog';
  else if (isNight(S) && adult(c)) { startStargaze(S, c); did = 'lies down to study the stars'; }
  else if (lab && lab.isle === c.isle && adult(c)) { startWork(S, c, 'study', lab, 'I have so many questions.'); did = 'runs to the Terminal'; }
  else {
    const I = S.world.isles[c.isle || 0], a = S.rng() * TAU;
    clampWalk(S.world, I.cx + Math.sin(a) * 30, I.cz + Math.cos(a) * 30, _pt);
    setState(c, 'wander', 'What is over there? I have to see.'); c.tx = _pt.x; c.tz = _pt.z; c.tk = 'explore';
  }
  ev(S, 'wonder', { x: c.x, z: c.z });
  return done(S, 'wonder', def.cost, c.name + ' is filled with wonder and ' + did + '.', 'b2');
};
GOD_FN.ambition = (S, t, def) => {
  const c = getC(S, t.id);
  if (!c) return no('TAP A PERSON');
  if (!adult(c)) return no('THEY ARE TOO YOUNG');
  c.coin += 4; c.tr.brave = Math.min(1, c.tr.brave + 0.15);
  let msg = '';
  if (c.dom >= 0 && c.title !== 'leader') {
    const f = facOfK(S, c.dom, c.set);
    if (f) msg = steerLead(S, c);
  }
  if (!msg && !c.job) msg = grantDesire(S, c, { key: 'business' });
  if (!msg) { c.coin += 8; msg = c.name + ' is hungry for more, and works twice as hard.'; c.happy = Math.min(1, c.happy + 0.1); }
  emote(c, EM.crown, 3);
  memo(S, c, 'Decided they were meant for bigger things.');
  ev(S, 'ambition', { x: c.x, z: c.z });
  return done(S, 'ambition', def.cost, 'AMBITION: ' + msg, 'good');
};
GOD_FN.genius = (S, t, def) => {
  const c = getC(S, t.id);
  if (!c) return no('TAP A PERSON');
  const ins = 12 + 6 * BREV(S);
  S.res.insight += ins; c.curio = 1;
  let found = '';
  if (!S.tech.boats) { S.tech.boats = true; found = ' They work out that wood floats: BOATS.'; ev(S, 'invent', { what: 'boats' }); }
  else if ((S.tools || 0) < 8) { S.tools = 12; found = ' They invent better tools: everyone works faster for a while.'; }
  else if (c.sick > 0 || S.citizens.some(o => o.sick > 0)) { for (const o of S.citizens) if (o.sick > 0 && o.set === c.set) { o.sick = 0; o.immune = 200; } found = ' They find a cure for the fever.'; }
  emote(c, EM.bulb, 3);
  memo(S, c, 'Had the best idea anyone on the island has ever had.' + found);
  ev(S, 'genius', { x: c.x, z: c.z });
  return done(S, 'genius', def.cost, 'GENIUS: ' + c.name + ' has a breakthrough (+' + ins + ' insight).' + found, 'b2');
};
GOD_FN.mercy = (S, t, def) => {
  const c = getC(S, t.id);
  if (!c) return no('TAP A PERSON');
  let forgiven = 0;
  for (const id in c.rel) if (c.rel[id] < 0) { c.rel[id] = 0.1; forgiven++; const o = getC(S, +id); if (o) oneRel(o, c, 0.2); }
  let poor = null;
  for (const o of S.citizens) if (o !== c && o.set === c.set && adult(o) && (!poor || o.coin < poor.coin)) poor = o;
  const give = Math.floor(c.coin / 2);
  if (poor && give > 0) { c.coin -= give; poor.coin += give; oneRel(poor, c, 0.3); memo(S, poor, c.name + ' gave them ' + give + ' coin, for no reason at all.'); }
  addBelief(S, c, KIN, 0.1); c.happy = Math.min(1, c.happy + 0.15);
  if (c.state === 'fight') breakOff(S, c), finish(S, c);
  emote(c, EM.heart, 3);
  memo(S, c, 'Let go of every grudge they had been carrying.');
  ev(S, 'mercy', { x: c.x, z: c.z });
  return done(S, 'mercy', def.cost, c.name + ' forgives ' + (forgiven ? forgiven + ' grudge' + (forgiven > 1 ? 's' : '') : 'everyone') + (poor && give > 0 ? ' and gives ' + give + ' coin to ' + poor.name + '.' : '.'), 'good');
};

/* ================================================================ INTERVENE: moving people */

function startCrowd(S, c, x, z, kind, linger, cid, thought) {
  breakOff(S, c);
  setState(c, 'crowd', thought);
  c.tk = kind; c.crowd = cid; c.cx = x; c.cz = z; c.linger = linger;
  const ring = 1.4 + S.rng() * 1.8;
  const a = S.rng() * TAU;
  clampWalk(S.world, x + Math.sin(a) * ring, z + Math.cos(a) * ring, _pt);
  c.tx = _pt.x; c.tz = _pt.z; c.t = 30;
}
GOD_FN.send = (S, t, def) => {
  const c = getC(S, t.id);
  if (!c) return no('TAP A PERSON FIRST');
  if (c.boat) return no('THEY ARE AT SEA');
  if (isleNear(S.world, t.x, t.z) !== (c.isle || 0)) return no('THEY CANNOT WALK ON WATER (USE CARRY)');
  breakOff(S, c);
  clampWalk(S.world, t.x, t.z, _pt);
  setState(c, 'sent', 'I have to go over there. I do not know why.');
  c.tx = _pt.x; c.tz = _pt.z; c.t = 40; c.cmdT = 20;
  ev(S, 'send', { id: c.id, x: _pt.x, z: _pt.z });
  return done(S, 'send', def.cost, '', '');
};
GOD_FN.summon = (S, t, def) => {
  const r = 10 + (BREV(S) >= 1 ? 4 : 0);
  const isle = isleNear(S.world, t.x, t.z);
  const ppl = around(S, t.x, t.z, r).filter(c => (c.isle || 0) === isle && !busyFighting(c));
  if (ppl.length < 2) return no('NOBODY CLOSE ENOUGH TO COME');
  const cid = S.crowdId++;
  for (const c of ppl) {
    if (c.state === 'sleep' || c.state === 'nap' || c.state === 'ko') memo(S, c, 'Woke in the night knowing they had to go somewhere.');
    startCrowd(S, c, t.x, t.z, 'meet', 16, cid, 'Something is calling us all to one place.');
  }
  ev(S, 'summon', { x: t.x, z: t.z, r });
  return done(S, 'summon', def.cost, ppl.length + ' people feel a pull and walk to the same spot. A meeting nobody called.', '');
};
GOD_FN.scatter = (S, t, def) => {
  const ppl = around(S, t.x, t.z, 7);
  if (!ppl.length) return no('NOBODY HERE');
  let fights = 0;
  for (const c of ppl) {
    if (c.state === 'fight' || c.state === 'battle') fights++;
    breakOff(S, c);
    if (c.state === 'ko') continue;
    startFlee(S, c, t.x, t.z); c.t = 1.8 + S.rng();
    c.fear = Math.min(0.6, c.fear + 0.15);
  }
  if (S.war && ppl.some(c => c.fac === S.war.a || c.fac === S.war.b)) S.war.t = Math.min(S.war.t, 6);
  ev(S, 'scatter', { x: t.x, z: t.z });
  return done(S, 'scatter', def.cost, 'A great wind scatters ' + ppl.length + ' people' + (fights ? ' and breaks up the fighting.' : '.'), '');
};
GOD_FN.exile = (S, t, def) => {
  const c = getC(S, t.id);
  if (!c) return no('TAP A PERSON');
  if (c.boat) return no('THEY ARE AT SEA');
  breakOff(S, c);
  const f = c.fac ? getF(S, c.fac) : null;
  if (f && f.leader === c.id) f.leader = 0;
  const was = c.title;
  c.title = ''; c.fac = 0; c.job = 0; c.boss = 0;
  for (const b of S.buildings) if (b.type === 'shop' && b.owner === c.id) b.owner = 0;
  for (const o of S.citizens) if (o !== c && o.set === c.set) { oneRel(o, c, -0.25); oneRel(c, o, -0.1); }
  c.happy = Math.max(0, c.happy - 0.3);
  startHermit(S, c);
  c.t = 90;
  memo(S, c, 'Was cast out by everyone. Nobody would say why.');
  ev(S, 'exile', { x: c.x, z: c.z, id: c.id });
  return done(S, 'exile', def.cost, c.name + (was === 'leader' ? ', once a leader,' : '') + ' has been cast out.', 'bad');
};

/* ================================================================ FATE: pairs */

function pairCheck(S, t) {
  const a = getC(S, t.id), b = getC(S, t.id2);
  if (!a || !b) return { err: 'TAP TWO PEOPLE' };
  if (a === b) return { err: 'CHOOSE SOMEONE ELSE' };
  return { a, b };
}
GOD_FN.match = (S, t, def) => {
  const { a, b, err } = pairCheck(S, t);
  if (err) return no(err);
  if (!adult(a) || !adult(b)) return no('NOT CHILDREN');
  if (kin(a, b) || a.par.indexOf(b.id) >= 0 || b.par.indexOf(a.id) >= 0) return no('NOT FAMILY');
  if (a.mate === b.id) return no('THEY ARE ALREADY TOGETHER');
  if (a.set !== b.set || a.boat || b.boat) return no('THEY LIVE APART (CARRY ONE OVER FIRST)');
  let broke = '';
  for (const p of [a, b]) {
    const m = getC(S, p.mate);
    if (m && m !== a && m !== b) {
      m.mate = 0; p.mate = 0;
      addRel(m, p, -0.5); m.happy = Math.max(0, m.happy - 0.35);
      memo(S, m, p.name + ' left them for ' + (p === a ? b : a).name + '. It came out of nowhere.');
      broke += ' ' + m.name + ' is left heartbroken.';
    }
  }
  a.rel[b.id] = Math.max(0.75, a.rel[b.id] || 0); b.rel[a.id] = Math.max(0.75, b.rel[a.id] || 0);
  pairUp(S, a, b);
  return done(S, 'match', def.cost, 'Fate brings ' + a.name + ' and ' + b.name + ' together.' + broke, 'good');
};
GOD_FN.friend = (S, t, def) => {
  const { a, b, err } = pairCheck(S, t);
  if (err) return no(err);
  a.rel[b.id] = Math.max(0.7, a.rel[b.id] || 0); b.rel[a.id] = Math.max(0.7, b.rel[a.id] || 0);
  transmit(S, a, b, 0.15); transmit(S, b, a, 0.15);
  emote(a, EM.link, 2.5); emote(b, EM.link, 2.5);
  memo(S, a, 'Realised ' + b.name + ' is one of the good ones.'); memo(S, b, 'Realised ' + a.name + ' is one of the good ones.');
  if ((a.state === 'idle' || a.state === 'wander') && (b.state === 'idle' || b.state === 'wander') && a.isle === b.isle) startTalk(S, a, b);
  ev(S, 'bondpair', { a: a.id, b: b.id, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 });
  return done(S, 'friend', def.cost, a.name + ' and ' + b.name + ' are friends now.', 'good');
};
GOD_FN.feud = (S, t, def) => {
  const { a, b, err } = pairCheck(S, t);
  if (err) return no(err);
  a.rel[b.id] = Math.min(-0.65, a.rel[b.id] || 0); b.rel[a.id] = Math.min(-0.65, b.rel[a.id] || 0);
  const fam = c => S.citizens.filter(o => o !== c && (o.id === c.mate || o.par.indexOf(c.id) >= 0 || c.par.indexOf(o.id) >= 0));
  let sides = 0;
  for (const o of fam(a)) { if (o === b) continue; oneRel(o, b, -0.3); sides++; }
  for (const o of fam(b)) { if (o === a) continue; oneRel(o, a, -0.3); sides++; }
  if (a.fac && b.fac && a.fac !== b.fac) addTension(S, a.fac, b.fac, 6);
  emote(a, EM.anger, 3); emote(b, EM.anger, 3);
  memo(S, a, 'Could not stand ' + b.name + ' any longer.'); memo(S, b, 'Could not stand ' + a.name + ' any longer.');
  ev(S, 'feud', { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 });
  return done(S, 'feud', def.cost, 'A feud begins between ' + a.name + ' and ' + b.name + (sides ? '. Their families take sides.' : '.'), 'bad');
};
GOD_FN.duel = (S, t, def) => {
  const { a, b, err } = pairCheck(S, t);
  if (err) return no(err);
  if (!adult(a) || !adult(b)) return no('NOT CHILDREN');
  if (a.boat || b.boat || a.isle !== b.isle) return no('THEY ARE NOT ON THE SAME ISLAND');
  for (const c of [a, b]) { breakOff(S, c); if (c.state === 'ko' || c.state === 'sleep') finish(S, c); }
  addRel(a, b, -0.15);
  startFight(S, a, b, 'The sky says we settle this. Now.');
  return done(S, 'duel', def.cost, '', '');
};
GOD_FN.mentor = (S, t, def) => {
  const { a, b, err } = pairCheck(S, t);
  if (err) return no(err);
  if (a.boat || b.boat || a.isle !== b.isle) return no('THEY ARE NOT ON THE SAME ISLAND');
  breakOff(S, b);
  setState(b, 'learn', 'I am going to learn everything ' + a.name + ' knows.');
  b.partner = a.id; b.t = 45; b.pulseT = 1;
  addRel(a, b, 0.2);
  emote(a, EM.book, 3); emote(b, EM.book, 3);
  memo(S, a, 'Took ' + b.name + ' under their wing.'); memo(S, b, 'Became ' + a.name + '\'s apprentice.');
  ev(S, 'mentor', { a: a.id, b: b.id, x: b.x, z: b.z });
  return done(S, 'mentor', def.cost, b.name + ' becomes ' + a.name + '\'s apprentice and follows them everywhere.', 'good');
};
function endLearn(S, c, m) {
  if (m) {
    for (let k = 0; k < 4; k++) c.b[k] = c.b[k] * 0.4 + m.b[k] * 0.6;
    refreshDom(S, c);
    c.curio = Math.max(c.curio, m.curio);
    const shop = m.job ? getB(S, m.job) : null;
    if (shop && !c.job && adult(c) && shop.set === c.set) {
      c.job = shop.id; c.boss = shop.owner === c.id ? 0 : shop.owner; c.unpaid = 0;
      memo(S, c, 'Now works at ' + shopName(S, shop) + ', like ' + m.name + '.');
    }
    if (m.fac && !c.fac && c.dom === getF(S, m.fac)?.k) c.fac = m.fac;
    memo(S, c, 'Finished learning from ' + m.name + '. Thinks a lot like them now.');
    c.thought = 'I learned so much from ' + m.name + '.';
    emote(c, EM.bulb, 2.5);
    S.res.insight += 2;
  }
  finish(S, c);
}
GOD_FN.swap = (S, t, def) => {
  const { a, b, err } = pairCheck(S, t);
  if (err) return no(err);
  if (!adult(a) || !adult(b)) return no('ONLY GROWN SOULS CAN BE SWAPPED');
  for (const c of [a, b]) breakOff(S, c);
  const fa = a.fac ? getF(S, a.fac) : null, fb = b.fac ? getF(S, b.fac) : null;
  const ra = a.rel, rb = b.rel;
  const aOfB = ra[b.id] || 0, bOfA = rb[a.id] || 0;
  const keys = ['b', 'dom', 'mem', 'sec', 'coin', 'fac', 'title', 'job', 'boss', 'curio', 'inspired'];
  for (const k of keys) { const v = a[k]; a[k] = b[k]; b[k] = v; }
  const ta = a.tr, tb = b.tr;
  a.tr = Object.assign({}, tb, { speed: ta.speed }); b.tr = Object.assign({}, ta, { speed: tb.speed });
  // the souls bring their opinions of everyone with them
  a.rel = rb; b.rel = ra;
  delete a.rel[a.id]; delete b.rel[b.id];
  a.rel[b.id] = bOfA; b.rel[a.id] = aOfB;
  // decide both before changing either: they may lead the same faction
  const aLed = fa && fa.leader === a.id, bLed = fb && fb.leader === b.id;
  if (aLed) fa.leader = b.id;
  if (bLed) fb.leader = a.id;
  for (const sh of S.buildings) if (sh.type === 'shop') { if (sh.owner === a.id) sh.owner = b.id; else if (sh.owner === b.id) sh.owner = a.id; }
  for (const o of S.citizens) if (o.boss === a.id && o !== b) o.boss = b.id; else if (o.boss === b.id && o !== a) o.boss = a.id;
  for (const c of [a, b]) {
    const m = getC(S, c.mate);
    if (m && m !== a && m !== b) { oneRel(m, c, -0.3); memo(S, m, c.name + ' has not been themselves lately. Like a stranger wearing their face.'); }
    memo(S, c, 'Woke up in someone else\'s life. Their own memories feel borrowed.');
    emote(c, EM.what, 3);
  }
  ev(S, 'swap', { a: a.id, b: b.id, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 });
  return done(S, 'swap', def.cost, a.name + ' and ' + b.name + ' have swapped souls. Neither can quite explain it.', 'sys');
};

/* ================================================================ FATE: groups */

function groupAt(S, t, r) {
  const isle = isleNear(S.world, t.x, t.z);
  return around(S, t.x, t.z, r || 5).filter(c => (c.isle || 0) === isle);
}
GOD_FN.unite = (S, t, def) => {
  const g = groupAt(S, t).filter(adult);
  if (g.length < 2) return no('TAP A GROUP OF AT LEAST 2 ADULTS');
  const sum = [0, 0, 0, 0];
  for (const c of g) for (let k = 0; k < 4; k++) sum[k] += c.b[k] + (c.dom === k ? 0.5 : 0);
  let k = 0; for (let i = 1; i < 4; i++) if (sum[i] > sum[k]) k = i;
  const set = g[0].set;
  let f = facOfK(S, k, set);
  if (!f) {
    const W = FAC_WORDS[k];
    f = { id: S.facId++, k, leader: 0, name: W[0][(S.rng() * 4) | 0] + ' ' + W[1][(S.rng() * 4) | 0], x: g[0].x, z: g[0].z, call: null, set };
    S.factions.push(f);
  }
  for (const c of g) {
    if (c.set !== set) continue;
    for (let j = 0; j < 4; j++) if (j !== k) c.b[j] *= 0.5;
    c.b[k] = Math.max(c.b[k], 0.75);
    refreshDom(S, c);
    if (c.fac !== f.id) { const old = getF(S, c.fac); if (old && old.leader === c.id) { old.leader = 0; c.title = ''; } }
    c.fac = f.id;
    for (const o of g) if (o !== c) oneRel(c, o, 0.15);
  }
  if (!getC(S, f.leader)) {
    let best = null, bs = -9;
    for (const c of g) if (c.set === set) { const s = c.b[k] + c.tr.social * 0.5 + c.tr.brave * 0.3; if (s > bs) { bs = s; best = c; } }
    if (best) { f.leader = best.id; best.title = 'leader'; best.sermCd = 5; emote(best, EM.crown, 3); ev(S, 'leader', { id: best.id, k, x: best.x, z: best.z, fresh: true, name: f.name }); }
  }
  ev(S, 'unite', { x: t.x, z: t.z, k });
  return done(S, 'unite', def.cost, g.length + ' people become one: the ' + f.name + ', led by ' + (getC(S, f.leader) || g[0]).name + '.', 'b' + k);
};
GOD_FN.bond = (S, t, def) => {
  const g = groupAt(S, t);
  if (g.length < 2) return no('TAP A GROUP OF AT LEAST 2');
  for (const a of g) { for (const b of g) if (a !== b) oneRel(a, b, 0.3); a.happy = Math.min(1, a.happy + 0.1); a.b[KIN] = Math.min(1, a.b[KIN] + 0.05); emote(a, EM.link, 2.5); }
  ev(S, 'bondgroup', { x: t.x, z: t.z });
  return done(S, 'bond', def.cost, g.length + ' people feel, all at once, that they belong together.', 'good');
};
GOD_FN.divide = (S, t, def) => {
  const g = groupAt(S, t);
  if (g.length < 2) return no('TAP A GROUP OF AT LEAST 2');
  const cnt = [0, 0, 0, 0];
  for (const c of g) if (c.dom >= 0) cnt[c.dom]++;
  const order = [0, 1, 2, 3].sort((p, q) => cnt[q] - cnt[p]);
  let A, B;
  if (cnt[order[1]] > 0) {
    // the two biggest creeds in the circle; everyone else sides with whichever of the two they lean to
    const k1 = order[0], k2 = order[1];
    A = g.filter(c => c.dom === k1 || (c.dom !== k2 && c.b[k1] >= c.b[k2]));
    B = g.filter(c => A.indexOf(c) < 0);
  }
  else { const sh = g.slice().sort((p, q) => p.id - q.id); A = sh.filter((c, i) => i % 2 === 0); B = sh.filter((c, i) => i % 2 === 1); }
  for (const a of A) for (const b of B) { addRel(a, b, -0.35); }
  const fa = new Set(A.map(c => c.fac).filter(Boolean)), fb = new Set(B.map(c => c.fac).filter(Boolean));
  for (const x of fa) for (const y of fb) if (x !== y) addTension(S, x, y, 8);
  for (const c of g) emote(c, EM.anger, 2.5);
  ev(S, 'divide', { x: t.x, z: t.z });
  return done(S, 'divide', def.cost, 'The group splits into two camps: ' + A.map(c => c.name).slice(0, 3).join(', ') + (A.length > 3 ? '...' : '') + ' against ' + B.map(c => c.name).slice(0, 3).join(', ') + (B.length > 3 ? '...' : '') + '.', 'bad');
};
GOD_FN.festival = (S, t, def) => {
  if (S.party && S.party.t > 0) return no('THERE IS ALREADY A FESTIVAL');
  if (S.war) return no('NOT DURING A WAR');
  const sid = setAt(S, t.x, t.z) || nearestSet(S, t.x, t.z);
  if (!setPop(S, sid)) return no('NOBODY LIVES THERE');
  clampWalk(S.world, t.x, t.z, _pt);
  S.party = { t: 20, x: _pt.x, z: _pt.z, set: sid };
  for (const c of S.citizens) if (c.set === sid && !c.boat && adult(c) && c.state !== 'held' && !busyFighting(c) && c.state !== 'sleep') startDance(S, c, _pt.x, _pt.z, 'Festival! The sky says so!');
  ev(S, 'festival', {});
  return done(S, 'festival', def.cost, 'FESTIVAL in ' + setById(S, sid).name + '. Music from nowhere. Everybody dances.', 'good');
};
GOD_FN.war = (S, t, def) => {
  if (S.war) return no('A WAR IS ALREADY ON');
  const sid = setAt(S, t.x, t.z) || nearestSet(S, t.x, t.z);
  const facs = S.factions.filter(f => (f.set || 1) === sid).map(f => ({ f, n: S.citizens.filter(c => c.fac === f.id && adult(c) && !c.boat).length })).filter(o => o.n > 0).sort((p, q) => q.n - p.n);
  if (facs.length < 2) return no('THEY NEED TWO FACTIONS TO FIGHT (TRY UNITE OR INSPIRE)');
  const fa = facs[0].f, fb = facs[1].f;
  for (const f of [fa, fb]) {
    if (getC(S, f.leader)) continue;
    let best = null, bs = -9;
    for (const c of S.citizens) if (c.fac === f.id && adult(c) && !c.boat) { const s = c.b[f.k] + c.tr.brave; if (s > bs) { bs = s; best = c; } }
    if (best) { f.leader = best.id; best.title = 'leader'; }
  }
  S.truceT = 0;
  declareWar(S, fa, fb);
  if (!S.war) return no('THEIR LEADERS ARE NOT ON THE SAME ISLAND');
  return done(S, 'war', def.cost, '', '');
};

/* ================================================================ FATE: omens */

GOD_FN.eclipse = (S, t, def) => {
  if (S.eclipseT > 0) return no('THE SUN IS ALREADY OUT');
  S.eclipseT = 24;
  let n = 0;
  for (const c of S.citizens) {
    if (!reachable(c) || busyFighting(c)) continue;
    c.fear = Math.min(1, c.fear + 0.35 * (1 - 0.5 * c.tr.brave));
    addBelief(S, c, c.b[DREAD] > c.b[DEV] ? DREAD : DEV, 0.08);
    if (awake(c) && c.state !== 'ko') { breakOff(S, c); setState(c, 'awe', 'The sun... someone turned off the sun.'); c.t = 5 + S.rng() * 4; n++; }
    memo(S, c, 'The day the sun went out.');
  }
  S.res.insight += 5;
  ev(S, 'eclipse', {});
  return done(S, 'eclipse', def.cost, 'ECLIPSE. The sun goes dark. ' + n + ' people stop and stare.', 'sys');
};
GOD_FN.comet = (S, t, def) => {
  if (S.cometT > 0) return no('ONE COMET AT A TIME');
  S.cometT = 12;
  for (const c of S.citizens) {
    if (!reachable(c)) continue;
    c.curio = Math.min(1, c.curio + 0.4); addBelief(S, c, ACCEL, 0.06);
    if (awake(c) && c.state !== 'ko' && !busyFighting(c) && S.rng() < 0.7) { breakOff(S, c); setState(c, 'awe', 'Look! LOOK! What is that?'); c.t = 3 + S.rng() * 3; }
    memo(S, c, 'Saw a comet cross the whole sky.');
  }
  const ins = 8 + 3 * BREV(S);
  S.res.insight += ins;
  ev(S, 'comet', {});
  return done(S, 'comet', def.cost, 'A COMET crosses the sky. Everyone is talking about it (+' + ins + ' insight).', 'b2');
};
GOD_FN.stranger = (S, t, def) => {
  if (S.citizens.length >= POP_MAX) return no('THE WORLD IS FULL (' + POP_MAX + ')');
  const W = S.world;
  const sid = setAt(S, t.x, t.z) || nearestSet(S, t.x, t.z);
  const home = setById(S, sid);
  // walk out of the sea on the shore nearest the tap
  const I = W.isles[home.isle || 0], a = Math.atan2(t.x - I.cx, t.z - I.cz);
  clampWalk(W, I.cx + Math.sin(a) * (rimR(I, a) - 1.6), I.cz + Math.cos(a) * (rimR(I, a) - 1.6), _pt);
  const c = addCitizen(S, _pt.x, _pt.z);
  c.set = sid; c.isle = home.isle || 0;
  c.age = GROW_SECS + 200 + S.rng() * 300;
  const cnt = [0, 0, 0, 0];
  for (const o of S.citizens) if (o.set === sid && o.dom >= 0) cnt[o.dom]++;
  let k = 0; for (let i = 1; i < 4; i++) if (cnt[i] < cnt[k]) k = i;
  c.b[k] = 0.95; c.curio = 0.9; c.coin = 10; c.tr.social = Math.max(c.tr.social, 0.8); c.tr.brave = Math.max(c.tr.brave, 0.6);
  refreshDom(S, c);
  c.inspired = { k, t: 60 };
  setState(c, 'preach', 'I came from beyond the fog to tell you: ' + BELIEFS[k].creed);
  memo(S, c, 'Walked out of the sea with no memory and one idea: ' + BELIEFS[k].name + '.');
  ev(S, 'birth', { id: c.id, x: c.x, z: c.z, made: true });
  ev(S, 'stranger', { x: c.x, z: c.z, k });
  S.stats.births++;
  return done(S, 'stranger', def.cost, 'A STRANGER walks out of the sea at ' + home.name + ': ' + c.name + ', preaching ' + BELIEFS[k].name + '.', 'b' + k);
};

/* ================================================================ the new states */

function updateGod(S, c, dt, sp) {
  let m;
  switch (c.state) {
    case 'crowd':
      c.t -= dt;
      if (c.ph === 0) {
        m = moveToward(S, c, c.tx, c.tz, sp * 1.1, dt, 0.35);
        if (m) { c.ph = 1; c.t = c.linger || 14; if (c.tk === 'feast') emote(c, EM.food, 2.5); }
      } else {
        faceTo(c, c.cx, c.cz, dt);
        if (c.tk === 'feast') c.hunger = Math.max(0, c.hunger - dt * 0.05);
      }
      if (c.t <= 0) {
        memo(S, c, c.tk === 'feast' ? 'Ate at the great feast that fell from the sky.' : 'Was called to a meeting by nobody. Everyone came anyway.');
        finish(S, c);
      }
      break;
    case 'sent':
      c.t -= dt;
      m = moveToward(S, c, c.tx, c.tz, sp * 1.1, dt, 0.3);
      if (m || c.t <= 0) { const did = contextAct(S, c); ev(S, 'arrive', { id: c.id, x: c.x, z: c.z, did }); }
      break;
    case 'douse': {
      const f = S.fires.find(q => q.id === c.tid && q.t > 0);
      c.t -= dt;
      if (!f || c.t <= -20) { if (!f) c.thought = 'It is out. We did it.'; finish(S, c); break; }
      if (c.ph === 0) {
        m = moveToward(S, c, c.tx, c.tz, sp * 1.25, dt, 0.3);
        if (m) { c.ph = 1; c.t = 1.4; }
      } else {
        faceTo(c, f.x, f.z, dt);
        if (c.t <= 0) { f.t -= 3.5; c.t = 1.4; c.fear = Math.max(0, c.fear - 0.05); if (S.rng() < 0.5) ev(S, 'douse', { x: f.x, z: f.z }); }
      }
      break;
    }
    case 'mad':
      if (!(c.madT > 0)) { c.thought = 'What happened? Why is everyone looking at me?'; finish(S, c); break; }
      c.t -= dt; c.pulseT -= dt;
      if (c.t <= 0) {
        const a = S.rng() * TAU, d = 2 + S.rng() * 4;
        clampWalk(S.world, c.x + Math.sin(a) * d, c.z + Math.cos(a) * d, _pt); c.tx = _pt.x; c.tz = _pt.z; c.t = 1.2 + S.rng() * 1.4;
      }
      moveToward(S, c, c.tx, c.tz, sp * 1.2, dt, 0.2);
      if (c.pulseT <= 0) {
        c.pulseT = 2.2;
        const k = (S.rng() * 4) | 0;
        emote(c, S.rng() < 0.5 ? EM.what : BELIEF_EMOTE[k], 1.6);
        c.thought = ['THE HEARTH IS A MOUTH', 'They are counting us. I heard it counting.', 'WE ARE INSIDE SOMETHING', 'The fish know. Ask the fish.', 'Build it! Burn it! Build it!'][(S.rng() * 5) | 0];
        let near = null, nd = 3;
        for (const o of S.citizens) {
          if (o === c || !reachable(o)) continue;
          const d = hyp(o.x - c.x, o.z - c.z);
          if (d > 3) continue;
          addBelief(S, o, k, 0.06); o.fear = Math.min(1, o.fear + 0.06);
          if (adult(o) && awake(o) && !busyFighting(o) && d < nd) { nd = d; near = o; }
        }
        ev(S, 'pulse', { x: c.x, z: c.z, k });
        if (near && adult(c) && S.rng() < 0.15) { const left = c.madT; startFight(S, c, near, 'YOU! YOU ARE ONE OF THEM!'); c.madT = left; }
      }
      break;
    case 'learn': {
      const m2 = getC(S, c.partner);
      c.t -= dt; c.pulseT -= dt;
      if (!m2 || m2.boat || m2.isle !== c.isle || c.t <= 0) { endLearn(S, c, m2); break; }
      const d = hyp(m2.x - c.x, m2.z - c.z);
      if (d > 1.6) moveToward(S, c, m2.x, m2.z, sp * 1.05, dt, 1.4); else faceTo(c, m2.x, m2.z, dt);
      if (c.pulseT <= 0) { c.pulseT = 3; transmit(S, m2, c, 0.08); oneRel(c, m2, 0.03); if (S.rng() < 0.3) emote(c, EM.book, 1.6); }
      break;
    }
    case 'awe':
      c.t -= dt;
      if (c.t <= 0) { c.thought = 'What does it mean?'; finish(S, c); }
      break;
    default:
      updatePray(S, c, dt, sp);
  }
}

/* what someone does when they arrive somewhere the god chose: the same reading of the place as a drop */
function contextAct(S, c) {
  let site = null, sd = 1e9;
  for (const b of S.buildings) {
    const d = hyp(b.x - c.x, b.z - c.z) - BUILD[b.type].r;
    if (d < 1.6 && d < sd) { sd = d; site = b; }
  }
  if (c.carry) c.carry = null;
  if (site && !site.built) { startBuild(S, c, site, 'I was set down here. I suppose I am meant to build this.'); return 'build'; }
  if (site && site.type === 'dock') { const did = dockDrop(S, c, site); if (did === 'nothing') { setState(c, 'idle', c.thought); c.t = 1.5; } return did; }
  if (site && site.type === 'shrine') { startWork(S, c, 'worship', site, 'I was brought to the shrine. I had better pray.'); return 'pray'; }
  if (site && site.type === 'lab') { startWork(S, c, 'study', site, 'I was brought to the Terminal. I had better think.'); return 'study'; }
  if (site && site.type === 'farm' && site.food <= 0) { startWork(S, c, 'farm', site, 'Set down in the field. Crops it is.'); return 'farm'; }
  if (site && site.type === 'farm') { setState(c, 'gather', 'Set down in the field. Harvesting.'); c.tk = 'farm'; c.tid = site.id; c.gres = 'food'; spotNear(c, site.x, site.z, 1.2); return 'harvest'; }
  if (site && site.type === 'shop' && site.built && getC(S, site.owner) && adult(c)) {
    if (!c.job && site.owner !== c.id) { c.job = site.id; c.boss = site.owner; c.unpaid = 0; memo(S, c, 'Was brought to ' + shopName(S, site) + ' and stayed on to work.'); }
    startWork(S, c, c.job === site.id ? 'shift' : 'visit', site, 'Well, since I am here.');
    return 'shop';
  }
  if (site && site.type === 'idol') { addBelief(S, c, site.k, 0.12); emote(c, BELIEF_EMOTE[site.k], 2.5); setState(c, 'awe', 'The stone is humming. I can almost hear words.'); c.t = 5; return 'idol'; }
  let ni = -1, nd = 2.4;
  const nodes = S.world.nodes;
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (n.dead || n.amount <= 0) continue;
    const d = hyp(n.x - c.x, n.z - c.z);
    if (d < nd) { nd = d; ni = i; }
  }
  let other = null, od = 2.2;
  for (const o of S.citizens) {
    if (o === c || o.state === 'held' || o.state === 'sleep' || o.state === 'flee' || o.boat) continue;
    const d = hyp(o.x - c.x, o.z - c.z);
    if (d < od) { od = d; other = o; }
  }
  if (other && od < nd) {
    breakOff(S, other);
    startTalk(S, c, other);
    c.thought = 'Ended up right next to ' + other.name + '. Might as well say hello.';
    return 'talk';
  }
  if (ni >= 0) {
    const n = nodes[ni], res = n.type === 'tree' ? 'wood' : n.type === 'rock' ? 'stone' : 'food';
    setState(c, 'gather', 'Right beside a ' + n.type + '. Message received.');
    c.tk = 'node'; c.tid = ni; c.gres = res; spotNear(c, n.x, n.z, 0.9);
    return res;
  }
  setState(c, 'idle', 'I was flying. I was FLYING. Nobody will believe me.'); c.t = 1.5;
  emote(c, EM.what, 2);
  return '';
}

/* ================================================================ ticks */

function godStep(S, dt) {
  if (!S.meteors.length) return;
  for (const m of S.meteors) { m.t -= dt; if (m.t <= 0 && !m.hit) { m.hit = true; meteorImpact(S, m); } }
  S.meteors = S.meteors.filter(m => !m.hit);
}

function godTick(S) {
  if (S.eclipseT > 0) S.eclipseT--;
  if (S.cometT > 0) S.cometT--;
  const cs = S.citizens;

  // plague and madness
  for (const c of cs.slice()) {
    if (c.immune > 0) c.immune--;
    if (c.madT > 0) { c.madT--; if (c.madT > 0 && (c.state === 'idle' || c.state === 'wander')) setState(c, 'mad', c.thought); }
    if (!(c.sick > 0)) continue;
    c.sick--;
    const weak = c.grow < 1 || c.elder || c.hunger > 0.8;
    c.health -= weak ? 0.032 : 0.02;
    c.hunger = Math.min(1, c.hunger + 0.006);
    c.happy = Math.max(0, c.happy - 0.01);
    if (S.rng() < 0.2) emote(c, EM.sick, 1.8);
    if (c.health <= 0) { logMsg(S, c.name + ' has died of the fever.', 'bad'); kill(S, c, 'plague'); continue; }
    if (c.sick <= 0) { c.immune = 240; c.thought = 'The fever broke. I am going to live.'; memo(S, c, 'Survived the fever.'); continue; }
    for (const o of cs) {
      if (o === c || o.sick > 0 || o.immune > 0 || o.boat !== c.boat || o.state === 'held') continue;
      const d = hyp(o.x - c.x, o.z - c.z);
      if (d > 2.2) continue;
      const close = (o.partner === c.id || c.partner === o.id) ? 0.12 : 0;
      if (S.rng() < 0.05 + close) { infect(S, o, 60 + S.rng() * 40); ev(S, 'infect', { x: o.x, z: o.z }); }
      else if (d < 4) o.fear = Math.min(1, o.fear + 0.01);
    }
  }
  if (cs.some(c => c.sick > 0)) whisper(S, 'plague2', 'Tip: HEAL (under Bless) or LIGHT cures the fever. GENIUS can find a cure.');

  // fires burn, spread, and are fought
  if (S.fires.length) {
    const W = S.world;
    for (const f of S.fires) {
      if (f.t <= 0) continue;
      f.t -= 1;
      for (const nd of W.nodes) if (!nd.dead && nd.type !== 'rock' && nd.amount > 0 && hyp(nd.x - f.x, nd.z - f.z) < 1) { nd.amount = 0; nd.regrow = nd.type === 'tree' ? 110 : 50; }
      if (S.rng() < 0.22) {
        const cand = W.nodes.filter(nd => !nd.dead && nd.type === 'tree' && nd.amount > 0 && hyp(nd.x - f.x, nd.z - f.z) < 2.8);
        if (cand.length) { const nd = cand[(S.rng() * cand.length) | 0]; ignite(S, nd.x, nd.z, 0); }
      }
      for (const b of S.buildings.slice()) {
        if (b.type === 'fire' || (b.type === 'spire' && b.built) || b.type === 'idol') continue;
        if (hyp(b.x - f.x, b.z - f.z) > BUILD[b.type].r + 1.2) continue;
        b.heat = (b.heat || 0) + 1;
        if (b.heat >= 9 && !f.b && S.rng() < 0.3 && !S.fires.some(q => q.b === b.id && q.t > 0)) ignite(S, b.x, b.z, b.id);
        if (b.heat >= 14) { logMsg(S, 'The ' + BUILD[b.type].name.toLowerCase() + ' has burned to the ground.', 'bad'); razeB(S, b); }
      }
      for (const c of cs) {
        if (!reachable(c) || c.state === 'douse' || c.state === 'flee') continue;
        const d = hyp(c.x - f.x, c.z - f.z);
        if (d < 1.3) { c.health -= 0.15; c.fear = Math.min(1, c.fear + 0.4); c.fx = f.x; c.fz = f.z; if (c.health <= 0) { logMsg(S, c.name + ' was caught in the fire.', 'bad'); kill(S, c, 'fire'); } else if (awake(c)) startFlee(S, c, f.x, f.z); }
      }
      // the brave come running
      let fighters = cs.filter(c => c.state === 'douse' && c.tid === f.id).length;
      if (fighters < 2) {
        const cand = cs.filter(c => adult(c) && !c.elder && reachable(c) && awake(c) && c.isle === isleNear(W, f.x, f.z) && !(c.sick > 0) && !(c.madT > 0) &&
          (c.state === 'idle' || c.state === 'wander' || c.state === 'gather' || c.state === 'build' || c.state === 'farm' || c.state === 'fish' || c.state === 'crowd' || c.state === 'awe' || c.state === 'flee') &&
          hyp(c.x - f.x, c.z - f.z) < 16).sort((p, q) => (hyp(p.x - f.x, p.z - f.z) - p.tr.brave * 6) - (hyp(q.x - f.x, q.z - f.z) - q.tr.brave * 6));
        for (const c of cand) {
          if (fighters >= 2) break;
          if (c.tr.brave < 0.2 && S.rng() < 0.7) continue;
          breakOff(S, c);
          setState(c, 'douse', 'FIRE! Bring water!');
          c.tid = f.id; c.t = 25; spotNear(c, f.x, f.z, 1.25); c.fear = Math.min(c.fear, 0.5);
          emote(c, EM.flame, 2);
          fighters++;
        }
      }
    }
    // when a fire goes out, the people who fought it remember each other
    for (const f of S.fires) if (f.t <= 0 && !f.out) {
      f.out = true;
      const crew = cs.filter(c => c.tid === f.id && c.state === 'douse');
      for (const a of crew) { for (const b of crew) if (a !== b) oneRel(a, b, 0.1); memo(S, a, 'Fought a fire with ' + crew.filter(b => b !== a).map(b => b.name).join(' and ') + '.'); }
      ev(S, 'fireout', { x: f.x, z: f.z });
    }
    S.fires = S.fires.filter(f => f.t > 0);
    for (const b of S.buildings) if (b.heat && !S.fires.some(f => hyp(b.x - f.x, b.z - f.z) < BUILD[b.type].r + 1.4)) b.heat = Math.max(0, b.heat - 1);
  }

  // idols hum their idea into everyone who lingers
  for (const b of S.buildings) {
    if (b.type !== 'idol') continue;
    for (const c of cs) {
      if (!reachable(c) || hyp(c.x - b.x, c.z - b.z) > 5.5) continue;
      addBelief(S, c, b.k, 0.01 * (0.6 + c.curio));
      if (b.k === KIN || b.k === DEV) c.happy = Math.min(1, c.happy + 0.004);
      if (b.k === DREAD) c.fear = Math.min(0.6, c.fear + 0.01);
    }
  }

  // people gathered in one crowd talk, bond and trade ideas
  const crowds = {};
  for (const c of cs) if (c.state === 'crowd' && c.ph === 1) (crowds[c.crowd] = crowds[c.crowd] || []).push(c);
  for (const id in crowds) {
    const g = crowds[id];
    if (g.length < 2) continue;
    for (const a of g) {
      const b = g[(S.rng() * g.length) | 0];
      if (b === a) continue;
      oneRel(a, b, a.tk === 'feast' ? 0.03 : 0.02);
      if (S.rng() < 0.5) { const k = transmit(S, a, b, 0.05); if (k >= 0 && S.rng() < 0.3) ev(S, 'meme', { from: a.id, to: b.id, k }); }
      a.happy = Math.min(1, a.happy + 0.01);
      if (S.rng() < 0.12) emote(a, a.tk === 'feast' ? EM.food : EM.note, 1.6);
    }
  }

  prayTick(S);
}
