// bots.js (fitzgerald, on voss's bones): the seven who live on your boat. Ashore while the ramp is down, home when the horn goes, mostly.
// Before the boat: They live your loop with your actions: gather, craft, carry it home, build, raid, run for the ferry.
// brain: perceive() decides about people a few times a second, decide() picks the next job, JOBS does it one tick at a time.
import { G, W, emit, on, now, angDiff, clamp, dist, yawTo } from './state.js';
import { makeActor, moveset, isGun, GUNS, attack, timed, stepAct, locomote, settle, everyone, hostile, nearPlayer, nearestNode } from './combat.js';
import { fightStep, survivorSwing, survivorReact, bandage, regen, lookFor } from './enemies.js';
import { sees, reload } from './guns.js';
import { act, ready } from './links.js';
import { CAST } from './cast.js';
import * as people from './people.js';
import { sfx } from './audio.js';
import { aboard, inReach, throwRope } from './rope.js';
let V = {}; import('./voyage.js').then((m) => { V = m; }).catch(() => {});

const rnd = (a, b) => a + Math.random() * (b - a), pickOne = (l) => l[Math.random() * l.length | 0];
const K = { turn: 6, ring: 3.2, run: 4.5, walk: 1.7, cool: [.35, 1.0], moves: {} };
const MELEE = ['maul', 'cutter', 'spear', 'hatchet', 'pick', 'rock'], KIT = new Set(['rock', 'hatchet', 'pick', 'spear', 'cutter', 'maul', 'pipegun', 'rifle', 'shell', 'slug', 'bandage', 'charge']);
const TWICE = new Set(['hatchet', 'pick', 'spear', 'cutter', 'maul', 'pipegun', 'rifle']);
const TOOL = { trunk: ['hatchet', 'rock'], ore: ['pick', 'rock'], scrapore: ['pick', 'rock'], barrel: ['maul', 'hatchet', 'rock'], fibre: ['hatchet', 'rock'] };
const WISH = [['hatchet', 1], ['pick', 1], ['bandage', 2], ['spear', 1], ['pipegun', 1], ['shell', 6], ['alloy', 30], ['maul', 1, 'nerve'], ['powder', 30, 'raid'], ['charge', 1, 'raid'], ['slug', 8, 'rifle']];
export const bots = []; let started = 0, live = false;
const trip = () => G.trip || { phase: 'docked', left: 99, gap: 0, captain: true }, atSea = () => ['sea', 'arriving'].includes(trip().phase), SHORE = { x: 0, z: -62 };
/** Seconds until the boat is out of reach, as far as anybody ashore can tell. With a person at the cord it could be any moment. */
function timeLeft() { const T = trip(); return T.phase === 'docked' ? T.left + (T.captain === false ? 4 : 20) : T.phase === 'horn' ? T.left : 0; }
const value = (a) => { let v = 0; for (const i in a.inv || {}) v += a.inv[i] * ({ metal: 2, alloy: 8, powder: 4, scrap: 2, pipegun: 60, rifle: 200, slug: 4, shell: 3, charge: 80 }[i] || (KIT.has(i) ? 10 : 1)); return v; };
const say = (b, list) => { if (G.t - (b.saidT ?? -9) < 7 || !nearPlayer(b, 22)) return; b.saidT = G.t; emit('bark', { actor: b, text: pickOne(list) }); };
const best = (b) => MELEE.find((w) => b.inv[w] > 0) || 'none';
const hold = (b, w) => { if (b.weapon !== w && (w === 'none' || b.inv[w] > 0)) act.equip(b, w); };
const armed = (b) => (['rifle', 'pipegun'].find((g) => b.inv[g] > 0 && ((b.inv[GUNS[g].ammo] || 0) > 0 || b.mag?.[g] > 0)));

function make(c, i, plot, saved) {
  const b = makeActor({ id: 'bot' + plot.n, kind: 'bot', team: 'bot' + plot.n, name: c.name, look: c.look, cast: c, x: plot.x, z: plot.z, yaw: rnd(-3, 3), inv: { rock: 1 }, hot: ['rock'], mag: {}, weapon: 'rock', hp: 100, maxHp: 100, stam: 100, maxStam: 100, food: 80, cold: 0,
    plot: plot.n, home: { x: plot.x, z: plot.z }, bed: { x: plot.x, z: plot.z }, r: .42, poiseMax: 42, stagTime: 1, state: 'calm', cool: 0, dir: 1, seed: Math.random(), skill: c.skill, bold: c.bold, K, grudge: {}, turn: i % 4, bigHut: i % 3 === 2, job: null, think: rnd(0, 1), look0: rnd(0, .4), nextRaid: G.t + rnd(300, 600) / (.4 + c.raid), ...saved });
  b.swing = () => survivorSwing(b); b.react0 = (dt, d, p) => survivorReact(b, dt, d, p); b.onDry = () => hold(b, best(b)); b.onDoor = (id) => door(b, id);
  b.aggro = (by) => { if (!by || by === b || !by.id) return; b.grudge[by.id] = G.t; b.alarm = G.t; if (b.state === 'flee' && b.foe === by) return; if (b.job?.k === 'board' && timeLeft() < 9 && b.cast.nerve < .9) return; meet(b, by, true); };
  b.onDeath = (by) => { b.job = null; b.foe = null; b.state = 'calm'; b.back = G.t + rnd(35, 60); act.die(b, by); };
  bots.push(b); G.enemies.push(b); return b;
}
/** Plain JSON, for save.js. */
export const snapshot = () => bots.map((b) => ({ plot: b.plot, x: b.x, z: b.z, hp: b.dead ? 0 : b.hp, food: b.food, inv: b.inv, weapon: b.weapon, mag: b.mag, left: !!b.left, sand: !!b.sand, waits: b.dead ? Math.max(1, b.back - G.t) : 0 }));
/** Puts everybody on the map. saved = snapshot() from last time, or null for a new world (they get a finished hut and a head start). */
export async function populate(saved = null) {
  await ready; for (const b of bots) { const i = G.enemies.indexOf(b); if (i >= 0) G.enemies.splice(i, 1); } bots.length = 0; G.bots = bots; started = G.t;
  const plots = (act.PLOTS || []).filter((p) => CAST.some((c) => c.plot === p.n)); plots.forEach((p, i) => {
    const s = saved?.find((v) => v.plot === p.n), b = make(CAST.find((c) => c.plot === p.n) || CAST[i], i, p, s ? { inv: s.inv || { rock: 1 }, weapon: s.weapon || 'rock', mag: s.mag || {}, food: s.food ?? 80, hp: s.hp > 0 ? s.hp : 100, x: s.x ?? p.x, z: s.z ?? p.z } : {});
    if (s?.left) { b.left = true; (G.left ||= new Set()).add(b.plot); b.hidden = b.z < -5 && ['sea', 'leaving'].includes(G.trip?.phase) && aboard(G.player); b.job = { k: 'marooned', t: G.t }; } if (s) b.sand = !!s.sand;
    if (s && s.hp <= 0) wakeAt(b); else if (!s) {
      // they were on this boat before you: a small cabin each, two of them bigger, and everybody is ashore when the horn goes
      const rich = i % 3; act.found?.(b, p.x, p.z, rich === 2 ? 2 : 1, 0, 0); b.inv = { rock: 1, hatchet: 1, ...(rich ? { spear: 1 } : {}), bandage: 1, wood: 20 + rich * 15 }; b.weapon = 'hatchet'; const c = crate(b); if (c) Object.assign(c.inv, { wood: 40 + rich * 40, fibre: 20, meat: 2, scrap: 6 + rich * 8, stone: 20 });
      Object.assign(b, { x: (i % 2 ? 1 : -1) * (2.5 + i * 1.1), z: -34 - i * 2.4, yaw: 0, job: { k: 'board', t: G.t }, slack: 0 });
    }
  }); live = true;
}
const myBox = (b, k) => Object.values(W.boxes || {}).find((v) => v.k === k && v.plot === b.plot), crate = (b) => myBox(b, 'crate') || myBox(b, 'claim'), claim = (b) => myBox(b, 'claim');
function wakeAt(b) { const p = act.PLOTS.find((q) => q.n === b.plot) || b.home; Object.assign(b, { x: b.bed?.x ?? p.x, z: b.bed?.z ?? p.z, hp: b.maxHp, stam: 100, food: 70, dead: false, hidden: false, act: null, pose: 'idle', p: 0, foe: null, state: 'calm', job: null, back: 0, flash: 0, kx: 0, kz: 0 }); if (!(b.inv.rock > 0)) b.inv.rock = 1; hold(b, best(b)); }

export function init() {
  // a new shore: how late will each of them cut it, and who fancies an empty deck?
  on('docked', () => { let stay = 0; for (const b of bots) { const c = b.cast; if (b.left) comeBack(b); b.late = clamp(c.greed * .5 + c.fight * .2 + (1 - c.nerve) * .1 + rnd(-.25, .35)); b.slack = 5 - 15 * b.late; b.done = 0; b.robbed = 0; b.stay = stay < 2 && Math.random() < c.raid * .45 - .06; if (b.stay) stay++; if (b.job && b.job.k !== 'raid') b.job = null; b.think = rnd(0, 2.5); } });
  on('hauled', ({ actor: a }) => { if (a.kind === 'bot') { a.left = false; a.hidden = false; a.job = null; } });
  on('arriving', () => { for (const b of bots) if (b.left) b.hidden = false; });
  on('left', ({ missed = [] }) => { G.left = new Set(); for (const b of missed) if (b.kind === 'bot') { b.left = true; G.left.add(b.plot); b.job = { k: 'marooned', t: G.t }; } });
  on('sea', () => { for (const b of bots) if (!b.left && !b.dead) { b.job = null; b.housed = false; b.robbed = 0; b.think = rnd(0, 2); } });
  on('shot', ({ by, x, z }) => { for (const b of bots) if (b !== by && !b.dead && !b.hidden && Math.hypot(b.x - x, b.z - z) < 30) b.look0 = 0; });
  on('raid', ({ plot, by }) => { const b = bots.find((v) => v.plot === plot); if (b && by && by !== b) { b.grudge[by.id] = G.t; if (!b.dead && !b.left && dist(b, b.home) < 90) b.job = { k: 'defend', x: b.home.x, z: b.home.z, by, t: G.t }; } }); }

/** Left behind for a round: gone with the beach, back on the next one, walking, with a list of names. */
function comeBack(b) { b.left = false; b.hidden = false; G.left?.delete(b.plot); Object.assign(b, { hp: Math.max(b.hp, 45), job: null, foe: null, state: 'calm' }); setTimeout(() => people.speak(b, 'back'), 2500 + Math.random() * 2500); }
/** Is it time to run? True once per scare. */
function mustRun(b) {
  if (atSea() || aboard(b) || b.job?.k === 'board') return false; const T = trip(), need = (Math.hypot(b.x, b.z + 8) + 12) / 5.6 + (b.slack ?? 5);
  if (T.phase === 'horn' && Math.hypot(b.x, b.z + 8) < 14) return true; return T.phase === 'leaving' || need > timeLeft();
}

// ---- people: who is that, and what do I do about it?
function power(a) { return (a.hp / a.maxHp) * (armed(a) || isGun(a.weapon) ? 2.2 : { maul: 1.6, cutter: 1.5, spear: 1.3, hatchet: 1.15 }[a.weapon] || 1); }
const mercy = (b, o) => o === G.player && ((trip().n || 0) < 2 || G.t - started < 80 || (G.t - (G.wokeT ?? -99) < 25)) && !b.grudge[o.id];       // a stranger with a rock gets a minute's peace
function meet(b, o, hurt) {
  const c = b.cast; if (b.dead || o.dead) return; const brave = power(b) * (.7 + c.nerve * .8) > power(o);
  if (hurt) { say(b, c.turns); if (c.way === 'run' ? b.hp < 45 && dist(b, o) < 3 && Math.random() < .3 : brave || c.nerve > .65) fight(b, o); else flee(b, o); return; }
  if (o.kind !== 'bot' && o.kind !== 'player') return fight(b, o);
  const deck = aboard(b) && aboard(o), old = people.grudge(b.plot, o.plot); if ((b.grudge[o.id] && G.t - b.grudge[o.id] < (deck ? 12 : 60)) || (deck ? old > .95 && Math.random() < .04 : old > .6 && Math.random() < .25)) return brave ? fight(b, o) : flee(b, o);
  if (mercy(b, o)) { if (c.way === 'trade' && dist(b, o) < 9) wave(b, o); return; }
  // deck manners: eight people nine metres apart would never sleep otherwise. You keep the peace until somebody is in your bay.
  if (aboard(b) && aboard(o)) {
    if (Math.abs(o.x - b.home.x) < 4.4 && Math.abs(o.z - b.home.z) < 4.4) { const t = (b.trespass ||= {}); if (G.t - (t[o.id] || -99) > 25) { t[o.id] = G.t; b.yaw = yawTo(b, o); people.speak(b, 'warn'); } else if (G.t - t[o.id] > (c.way === 'run' ? 99 : 3.5)) { say(b, c.turns); fight(b, o); } return; }
    if (dist(b, o) < 6 && Math.random() < .12) say(b, c.hello); if (c.way === 'hunt' && brave && !b.nerveT && Math.random() < .012) fight(b, o); return;
  }
  const near = dist(b, b.home) < 16, d = dist(b, o);
  switch (c.way) {
    case 'run': if (d < 14) { say(b, c.hello); flee(b, o); } break;
    case 'hoard': if (Math.hypot(o.x - b.home.x, o.z - b.home.z) < 11) { say(b, c.turns); fight(b, o); } else if (d < 8) say(b, c.hello); break;
    case 'wave': if (d < 16 && !b.waved?.[o.id]) { (b.waved ||= {})[o.id] = 1; b.job = { k: 'greet', o, t: G.t }; } break;
    case 'trade': if (d < 9 && G.t - (b.wavedT ?? -99) > 40) wave(b, o); break;
    case 'watch': if (d < 9) { say(b, c.hello); if (near || Math.random() < c.fight * .5) { say(b, c.turns); fight(b, o); } } else if (armed(b) && Math.random() < c.fight * .12) fight(b, o); break;
    default: if (brave && Math.random() < c.fight * (o === G.player ? .5 : .16) * (value(o) > 60 ? 1.5 : .7)) { say(b, c.hello); fight(b, o); }
  }
}
const wave = (b, o) => { if (b.act) return; b.wavedT = G.t; b.yaw = yawTo(b, o); say(b, b.cast.hello); timed(b, 'wave', 1.4); };
function fight(b, o) { b.foe = o; b.state = 'fight'; b.lost = 0; b.cool = rnd(.1, .5); hold(b, armed(b) && dist(b, o) > 4 ? armed(b) : best(b)); if (nearPlayer(b, 25) && o === G.player) sfx('alert', { x: b.x, z: b.z, pitch: .8 }); }
function flee(b, o) { b.blown = false; b.foe = o; b.state = 'flee'; b.fleeT = rnd(5, 9); }
function perceive(b) {
  if (b.foe?.dead) { b.foe = null; b.state = 'calm'; b.think = 0; }
  if (b.state === 'fight') { if (b.hp < b.maxHp * (.42 - b.cast.nerve * .32) && b.foe.hp > 25) return flee(b, b.foe); const g = armed(b), d = dist(b, b.foe); if (g && b.weapon !== g && d > 6 && !b.act) hold(b, g); else if (isGun(b.weapon) && d < 2.4 && !b.act && best(b) !== 'rock') hold(b, best(b)); return; }
  if (b.state === 'flee') return; const o = lookFor(b, G.night > .6 ? 20 : 30, (q) => q.kind === 'player' ? G.mode === 'play' && !q.hidden : q.kind === 'bot' ? true : dist(b, q) < 12); if (o) meet(b, o, false);
}

// ---- getting about
function door(b, id) { const p = W.pieces?.[id]; if (p && !p.open && dist(b, p) < 3 && (b.doorT ?? -9) < G.t - 1) { b.doorT = G.t; act.openDoor(b, p); } }
function go(b, x, z, dt, run = true) {                                // returns the distance left
  const d = Math.hypot(x - b.x, z - b.z); let vx = x - b.x, vz = z - b.z;
  if (act.steer) { const v = act.steer(b, x, z); if (v) { vx = v.x; vz = v.z; if (v.door) door(b, v.door); } }
  b.stuckT = (b.stuckT || 0) + dt; if (b.stuckT > 1.2) { if (Math.hypot(b.x - (b.sx ?? 1e9), b.z - (b.sz ?? 1e9)) < .5 && d > 1.5) { b.dodgeT = .8; b.side = Math.random() < .5 ? 1.3 : -1.3; b.jam = (b.jam || 0) + 1; } else b.jam = 0; b.stuckT = 0; b.sx = b.x; b.sz = b.z; }
  if (b.jam > 5 && !nearPlayer(b, 45) && act.near) { const q = act.near(b.home.x, b.home.z, 9); if (dist(b, b.home) < 6 && q) { b.x = b.home.x + (q.x - b.home.x) * 1; b.z = q.z; b.jam = 0; } }   // wedged indoors with nobody looking: step outside
  let a = Math.atan2(vx, vz); if ((b.dodgeT = (b.dodgeT || 0) - dt) > 0) a += b.side; const sp = run ? (b.state === 'flee' && b.blown ? 3.7 : 4.4) + (b.hurry ? 1.7 : 0) : K.walk;
  b.yaw += clamp(angDiff(b.yaw, a), -9 * dt, 9 * dt); if (vx || vz) locomote(b, Math.sin(a) * sp, Math.cos(a) * sp, dt); else locomote(b, 0, 0, dt); return d;
}
const idle = (b, dt) => { locomote(b, 0, 0, dt); };

// ---- jobs. Each returns true when finished.
const JOBS = {
  gather(b, j, dt) {
    const n = j.node; if (!n || n.hp <= 0 || G.t - j.t > 60 || b.jam > 4) { b.jam = 0; return true; } const reach = moveset(b.weapon).light1.reach, d = dist(b, n) - n.r; hold(b, (TOOL[n.kind] || ['rock']).find((t) => b.inv[t] > 0) || 'rock');
    if (d > reach - .55) { go(b, n.x, n.z, dt); return false; } b.yaw += clamp(angDiff(b.yaw, yawTo(b, n)), -8 * dt, 8 * dt); locomote(b, 0, 0, dt);
    if ((j.wait = (j.wait || 0) - dt) <= 0 && Math.abs(angDiff(b.yaw, yawTo(b, n))) < .4) { const c = (j.c = (j.c || 0) + 1) % 2 ? 'light1' : 'light2'; attack(b, c, moveset(b.weapon)[c]); b.act.near = n; j.wait = rnd(.05, .3); } return false;
  },
  home(b, j, dt) {
    const c = crate(b), long = G.t - j.t > 25; hold(b, best(b)); if (!j.at && go(b, b.home.x, b.home.z, dt) > .9 && !(c && long && dist(b, c) < 4)) return G.t - j.t > 100;
    idle(b, dt); if (!j.at) { j.at = G.t; b.jam = 0; } if (G.t - j.at < 1.2) return false; keepHouse(b, c); b.jobs = (b.jobs || 0) + 1; return true;
  },
  loot(b, j, dt) { const x = W.boxes?.[j.box]; if (!x || G.t - j.t > 40) return true; b.hurry = true; if (go(b, x.x, x.z, dt) > 1.6) return false; act.loot(b, x); if (nearPlayer(b, 25)) sfx('scrap', { x: b.x, z: b.z }); return true; },
  board(b, j, dt) {                                                   // the run
    if (aboard(b) && b.z > 3) { b.hurry = false; return true; } b.hurry = true; if (b.stam > 5) b.stam = Math.max(5, b.stam - dt * 3);
    if (!j.said && G.t - j.t > .5) { j.said = 1; if (trip().phase !== 'docked' && Math.random() < .6) people.speak(b, 'run'); } go(b, b.home.x * .25, 7, dt); return G.t - j.t > 60;
  },
  marooned(b, j, dt) { if (G.t - j.t > 14 && aboard(G.player)) b.hidden = true; if (!aboard(G.player) && G.t - j.t > 9) return true; if (b.z < -16) go(b, 0, -14, dt, false); else { b.yaw = 0; idle(b, dt); } return false; },   // stands at the water and watches it go
  wheel(b, j, dt) {                                                   // up to the cord, and wait for the right person to be ashore
    const C = V.CORD || { x: 0, z: 60 }, T = trip(); if (G.t - j.t > 100 || T.phase !== 'docked' || T.captain !== false) return true;
    if (go(b, C.x, C.z - .9, dt) > 1.6) return G.t - j.t > 35; idle(b, dt); b.yaw = 0; if (!j.said) { j.said = 1; people.speak(b, 'wheel'); }
    const out = [G.player, ...bots].filter((o) => o !== b && !o.dead && !o.left && !aboard(o)), foe = out.find((o) => people.grudge(b.plot, o.plot) > .45 && Math.hypot(o.x, o.z) > 45), friend = out.some((o) => people.grudge(b.plot, o.plot) < -.2);
    if ((foe && !friend) || (G.t - j.t > 30 && b.cast.fight > .5 && out.length > 1)) { const r = V.pullHorn?.(b); if (r === true) { j.pulled = 1; return true; } } return false;
  },
  greet(b, j, dt) {                                                   // comes over, waves, and then
    const o = j.o; if (o.dead || dist(b, o) > 22 || G.t - j.t > 25) return true; const d = dist(b, o); if (!j.at) { if (d > 4.2) { go(b, o.x, o.z, dt, d > 9); return false; } j.at = G.t; wave(b, o); return false; }
    b.yaw = yawTo(b, o); idle(b, dt); if (G.t - j.at > 2.1) { if (Math.random() < b.cast.fight) { say(b, b.cast.turns); b.saidT = G.t; fight(b, o); b.cool = 0; } return true; } return false;
  },
  defend(b, j, dt) { b.hurry = true; j.x = b.home.x; j.z = b.home.z; if (j.by && !j.by.dead && dist(b, j.by) < 24) { fight(b, j.by); return true; } return go(b, j.x, j.z, dt) < 4 || G.t - j.t > 60; },
  raid(b, j, dt) {
    if (G.t - j.t > 170) return true; const pcs = Object.values(W.pieces || {}).filter((p) => p.plot === j.plot), boxes = Object.values(W.boxes || {}).filter((x) => x.plot === j.plot && (x.k === 'crate' || x.k === 'claim') && Object.keys(x.inv).length);
    if (!boxes.length && !j.open) return true;
    if (j.open) { const x = boxes[0]; if (!x || j.took > 2) return true; if (go(b, x.x, x.z, dt) < (b.jam > 2 ? 4 : 2)) { act.loot(b, x); j.took = (j.took || 0) + 1; if (nearPlayer(b, 60)) sfx('break', { x: b.x, z: b.z }); } return false; }
    const d = pcs.find((p) => p.id === j.piece) || null; if (j.piece && !d) { j.open = true; b.jam = 0; return false; }
    if (!d) { const c = pcs.filter((p) => p.k === 'door' || p.k === 'wall').sort((p, q) => (p.k === 'door' ? 0 : 6) + dist(b, p) + p.hp * .01 - (q.k === 'door' ? 0 : 6) - dist(b, q) - q.hp * .01)[0]; if (!c) { j.open = true; return false; } j.piece = c.id; return false; }
    if (b.inv['tag:' + j.plot] && d.k === 'door') { if (go(b, d.x, d.z, dt) < 2.5) { door(b, d.id); j.open = true; } return false; }
    if (j.fuse) { const a = yawTo(d, b); if (dist(b, d) < 8) go(b, d.x + Math.sin(a) * 11, d.z + Math.cos(a) * 11, dt); else idle(b, dt); if (G.t - j.fuse > 7) j.fuse = 0; return false; }
    if (go(b, d.x, d.z, dt) > (b.jam > 2 ? 2.8 : 1.75)) return false; b.yaw = yawTo(b, d); if (b.inv.charge > 0 && typeof act.plant(b, d) === 'object') { j.fuse = G.t; b.jam = 0; return false; }
    hold(b, ['maul', 'cutter', 'pick', 'hatchet', 'rock'].find((t) => b.inv[t] > 0) || 'none'); if (!b.act && (j.wait = (j.wait || 0) - dt) <= 0) { attack(b, 'light1', moveset(b.weapon).light1); j.wait = rnd(.1, .4); } return false;
  },
  roam(b, j, dt) { if (go(b, j.x, j.z, dt, false) < 2) { idle(b, dt); return (j.stay = (j.stay || rnd(1, 4)) - dt) <= 0; } return G.t - j.t > 25; },
  rest(b, j, dt) { if (!j.at && go(b, b.home.x, b.home.z, dt) > 1 && G.t - j.t < 60) return false; j.at = 1; idle(b, dt); b.hp = Math.min(b.maxHp, b.hp + dt * 2); return G.night < .3 || G.t - j.t > 120; },
};
/** At the crate: take everything out, make what I can, build what is missing, feed the claim, put the rest back. */
function keepHouse(b, c) {
  if (c) act.loot(b, c); eat(b); let n = 0;
  const mine = act.piecesNear(b.home.x, b.home.z, 9).filter((p) => p.plot === b.plot);
  if (!mine.some((p) => p.k === 'bench') && b.inv.scrap >= 15 && b.inv.wood >= 50) for (const [x, z] of [[3, 0], [-3, 0], [0, 3.5], [0, -3.5], [3.5, 3], [-3.5, 3], [3.5, -3], [-3.5, -3], [0, -6.5], [5, 0], [-5, 0]]) if (typeof act.place(b, 'bench', b.home.x + x, b.home.z + z, 0) !== 'string') break;
  for (const [i, want, trait] of WISH) { if (trait === 'rifle' ? !b.inv.rifle : trait && b.cast[trait] < .3) continue; if (i === 'shell' && !b.inv.pipegun) continue; let g = 0; while ((b.inv[i] || 0) < want && g++ < 4 && act.canCraft(b, i) === true && typeof act.craft(b, i) !== 'string') n++; }
  const plan = act.blueprint?.(b.home.x, b.home.z, b.jobs > 5 || b.bigHut ? 2 : 1, b.turn) || []; for (let i = 0; i < 3; i++) { const s = act.nextStep?.(plan); if (!s || typeof act.place(b, s.k, s.x, s.z, s.r) === 'string') break; }
  const hurt = mine.find((p) => p.hp < p.maxHp * .7); if (hurt) act.repair(b, hurt);
  if (mine.some((p) => p.k === 'bench')) for (let i = 0; i < 2; i++) { const up = mine.filter((p) => act.canUpgrade?.(b, p) === true).sort((p, q) => (p.tier || 0) * 9 + { door: 0, doorway: 1, wall: 2 }[p.k] - (q.tier || 0) * 9 - { door: 0, doorway: 1, wall: 2 }[q.k] || 0)[0]; if (!up || typeof act.upgrade(b, up) === 'string') break; }
  const q = claim(b); if (q) for (const i of ['wood', 'alloy']) if ((q.inv[i] || 0) < 60 && b.inv[i] > 20) act.store(b, q, i, Math.floor(b.inv[i] * .3)); const box = crate(b); if (box) for (const i of Object.keys(b.inv)) { if (!KIT.has(i) && i !== 'meat' && i !== 'ration') act.store(b, box, i); else if (TWICE.has(i) && b.inv[i] > 1) act.store(b, box, i, b.inv[i] - 1); }
  hold(b, best(b)); return n;
}
const eat = (b) => { if (b.food < 60) for (const i of ['meat', 'ration']) if (b.inv[i] > 0) { act.use(b, i); return; } };
function decide(b) {
  const c = b.cast, load = Object.keys(b.inv).reduce((v, i) => v + (KIT.has(i) ? 0 : b.inv[i] * ({ metal: 2, alloy: 8, powder: 4, scrap: 2 }[i] || 1)), 0); b.hurry = false; if (b.food < 40) eat(b); if (b.hp < b.maxHp * .6 && b.inv.bandage > 0 && !b.act) bandage(b);
  const pk = (act.boxesNear(b.x, b.z, 26) || []).find((x) => x.k === 'pack' && Object.keys(x.inv).length && !(b.skip?.[x.id])); if (pk) { (b.skip ||= {})[pk.id] = 1; return { k: 'loot', box: pk.id }; }
  const T = trip(), on = aboard(b);
  if (!on && atSea()) return { k: 'roam', x: rnd(-9, 9), z: rnd(-24, -14) };
  if (atSea()) {                                                      // home first, then whatever the night is good for
    if (!b.housed) { b.housed = true; return { k: 'home' }; }
    if (b.robbed < 1 && b.hp > 55) { b.robbed++; const t = target(b); if (t) return { k: 'raid', plot: t }; }
    return Math.random() < .4 ? { k: 'home' } : { k: 'roam', x: rnd(-3.5, 3.5), z: rnd(4, 46) };
  }
  if (T.phase !== 'docked') return on ? { k: 'roam', x: rnd(-3, 3), z: rnd(5, 14) } : { k: 'board' };
  if (T.captain === false && !b.done && T.left < 88 && !bots.some((o) => o.job?.k === 'wheel') && (b.cast.nerve > .5 || people.worst(b.plot)?.n > .5) && Math.random() < (on ? .5 : .08)) { b.done = 1; return { k: 'wheel' }; }
  if (on && b.stay) { if (b.robbed < 2) { b.robbed++; const t = target(b); if (t) return { k: 'raid', plot: t }; } b.stay = false; }
  if (load > 200 + c.greed * 420 && T.left > 45) return { k: 'home' };
  const box = crate(b), have = (i) => (b.inv[i] || 0) + (box?.inv[i] || 0), short = (i, n) => clamp(1 - have(i) / n), want = { trunk: .5 + 3 * short('wood', 160), fibre: .3 + 2.6 * short('fibre', 40), ore: .6 + 2.4 * Math.max(short('stone', 90), short('metal', 90)), scrapore: .5 + 3 * Math.max(short('metal', 90), short('scrap', 45)), barrel: 1.2 + 2.6 * short('scrap', 60) }; let n = null, bs = -1e9;
  for (const q of act.nodesNear(on ? SHORE.x : b.x, on ? SHORE.z : b.z, on ? 60 : 50)) { if (q.hp <= 0 || bots.some((o) => o !== b && o.job?.node === q) || b.bad?.[q.id] > G.t) continue; const s = (want[q.kind] || .3) * 9 - dist(b, q) - Math.hypot(q.x - (b.seed - .5) * 90, q.z + 60) * .1 + b.seed * 3; if (s > bs) { bs = s; n = q; } }
  if (n) return { k: 'gather', node: n }; const x = (act.boxesNear(SHORE.x, SHORE.z, 70) || []).find((q) => q.k === 'loot' && Object.keys(q.inv || {}).length && !b.skip?.[q.id]); if (x) { (b.skip ||= {})[x.id] = 1; return { k: 'loot', box: x.id }; }
  return { k: 'roam', x: rnd(-40, 40), z: rnd(-90, -30) };
}
function target(b) {                                                  // whose door? The player's counts double once there is something behind it
  const s = {}; for (const x of Object.values(W.boxes || {})) if ((x.k === 'crate' || x.k === 'claim') && x.plot && x.plot !== b.plot) s[x.plot] = (s[x.plot] || 0) + value(x) * (x.plot === G.player.plot ? 1.4 : 1) * (G.left?.has(x.plot) ? 3 : 1) * (b.inv['tag:' + x.plot] ? 4 : 1) * (1 + 2 * people.raidWish(b.plot, x.plot, G.mode !== 'play'));
  let t = 0, bs = 60; for (const p in s) { const q = s[p] * rnd(.5, 1.5); if (q > bs) { bs = q; t = +p; } } if (t === G.player.plot && G.t - started < 200) return 0; return t;
}

export function update(dt) {
  if (!live || (G.mode === 'menu' && !G.liveMenu)) return;
  mercyRope(dt); for (const b of bots) {
    if (b.left && b.hidden) continue; if (b.roped) { b.pose = 'roll'; b.p = .5; continue; }
    if (b.dead) { b.deadT += dt; b.p = Math.min(1, b.deadT / 1.4); settle(b, dt); if (b.deadT > 9) b.hidden = true; if (G.t > b.back) wakeAt(b); continue; }
    b.food = Math.max(0, b.food - dt * .035); if (b.food <= 0) b.hp = Math.max(8, b.hp - dt * .3); else if (G.t - (b.lastHit ?? -99) > 20) b.hp = Math.min(b.maxHp, b.hp + dt * .6);
    const x0 = b.x, z0 = b.z; tick(b, dt); settle(b, dt); if (b.z > .5 && Math.abs(b.kx || 0) < 1.5 && Math.abs(b.x) > 13.5 && Math.abs(b.x) < 15) b.x = Math.sign(b.x) * 13.5;   // nobody strolls off the side; a shove is another matter
    b.vx = (b.x - x0) / Math.max(dt, .001); b.vz = (b.z - z0) / Math.max(dt, .001);
  }
}
let ropeT = 0; function mercyRope(dt) {                                // somebody at the bow with a good heart, and somebody on the sand
  if ((ropeT -= dt) > 0 || !['leaving', 'horn'].includes(trip().phase)) return; ropeT = .4;
  for (const b of bots) { if (b.dead || b.left || b.state === 'fight') continue; const o = inReach(b); if (o && people.grudge(b.plot, o.plot) < .3 && Math.random() < b.cast.kind * .5 - people.grudge(b.plot, o.plot) * .6) throwRope(b, o); }
}
function tick(b, dt) {
  if (mustRun(b) && !(b.state === 'fight' && b.cast.nerve > .8 && timeLeft() > 6)) { b.foe = null; b.state = 'calm'; b.job = { k: 'board', t: G.t }; }
  regen(b, dt); const racing = b.job?.k === 'board' && b.state === 'calm'; if ((b.look0 -= dt) <= 0) { b.look0 = .35; if (!racing) perceive(b); }
  if (b.state === 'fight') {
    const p = b.foe; if (!p || p.dead || (p === G.player && G.mode !== 'play' && G.mode !== 'menu')) { b.foe = null; b.state = 'calm'; b.job = null; return; }
    const d = dist(b, p); b.lost = d > 26 && !sees(b, p, 45) ? (b.lost || 0) + dt : 0; if (d > 45 || b.lost > 4) { b.foe = null; b.state = 'calm'; b.job = null; return; } fightStep(b, p, dt, d); if (p.dead) { b.job = null; b.think = .6; } return;
  }
  if (b.act && !b.act.loose) return stepAct(b, dt); if (b.act) stepAct(b, dt);
  if (b.state === 'flee') {
    const o = b.foe; b.fleeT -= dt; b.hurry = b.stam > 5 && !b.blown && b.hp >= 35; b.stam = Math.max(0, b.stam - (b.hurry ? 56 : 0) * dt); if (b.stam <= 5 || b.hp < 35) b.blown = true;   // two or three seconds of sprint, then you can catch them
    if (!o || b.fleeT <= 0 || dist(b, o) > 32) { b.state = 'calm'; b.foe = null; b.think = 0; if (b.inv.bandage > 0 && b.hp < 70) bandage(b); return; }
    const a = yawTo(o, b), away = dist(b, b.home) > 14 && Math.abs(angDiff(a, yawTo(b, b.home))) < 1.6 ? b.home : { x: clamp(b.x + Math.sin(a) * 14, -192, 192), z: clamp(b.z + Math.cos(a) * 14, -192, 192) }; go(b, away.x, away.z, dt); return;
  }
  if (!b.job) { if ((b.think -= dt) <= 0) { b.job = { t: G.t, ...decide(b) }; b.job.t = G.t; b.think = rnd(.3, 1.1); } else idle(b, dt); return; }
  const j = b.job; if (JOBS[j.k](b, j, dt)) { if (G.onJob) G.onJob(b, j); if (j.k === 'gather' && j.node?.hp > 0) (b.bad ||= {})[j.node.id] = G.t + 90; if (b.job === j) b.job = null; b.hurry = false; if (j.k === 'raid' && j.took) b.job = { k: 'home', t: G.t }; }
}
