// bots.js (voss): rival survivors. They live your loop with your actions: gather, craft, carry it home, build, raid, run for the ferry.
// brain: perceive() decides about people a few times a second, decide() picks the next job, JOBS does it one tick at a time.
import { G, W, emit, on, now, angDiff, clamp, dist, yawTo } from './state.js';
import { makeActor, moveset, isGun, GUNS, attack, timed, stepAct, locomote, settle, everyone, hostile, nearPlayer, nearestNode } from './combat.js';
import { fightStep, survivorSwing, survivorReact, bandage, regen, lookFor, despawn } from './enemies.js';
import { sees, reload } from './guns.js';
import { act, ready } from './links.js';
import { CAST } from './cast.js';
import * as people from './people.js';
import { sfx } from './audio.js';
import * as crew from './crew.js';
import { flooded } from './tide.js';
import * as houses from './house.js';

const rnd = (a, b) => a + Math.random() * (b - a), pickOne = (l) => l[Math.random() * l.length | 0];
const K = { turn: 6, ring: 3.2, run: 4.5, walk: 1.7, cool: [.35, 1.0], moves: {} };
const MELEE = ['maul', 'cutter', 'spear', 'hatchet', 'pick', 'rock'], KIT = new Set(['line', 'rock', 'hatchet', 'pick', 'spear', 'cutter', 'maul', 'pipegun', 'rifle', 'shell', 'slug', 'bandage', 'charge']);
const TWICE = new Set(['hatchet', 'pick', 'spear', 'cutter', 'maul', 'pipegun', 'rifle']);
const TOOL = { trunk: ['hatchet', 'rock'], ore: ['pick', 'rock'], scrapore: ['pick', 'rock'], barrel: ['maul', 'hatchet', 'rock'], fibre: ['hatchet', 'rock'] };
const WISH = [['hatchet', 1], ['pick', 1], ['bandage', 2], ['spear', 1], ['pipegun', 1], ['shell', 6], ['alloy', 30], ['maul', 1, 'nerve'], ['powder', 30, 'raid'], ['charge', 1, 'raid'], ['slug', 8, 'rifle']];
export const bots = []; let started = 0, live = false;
const value = (a) => { let v = 0; for (const i in a.inv || {}) v += a.inv[i] * ({ metal: 2, alloy: 8, powder: 4, scrap: 2, pipegun: 60, rifle: 200, slug: 4, shell: 3, charge: 80 }[i] || (KIT.has(i) ? 10 : 1)); return v; };
const say = (b, list) => { if (G.t - (b.saidT ?? -9) < 7 || !nearPlayer(b, 22)) return; b.saidT = G.t; emit('bark', { actor: b, text: pickOne(list) }); };
const best = (b) => MELEE.find((w) => b.inv[w] > 0) || 'none';
const hold = (b, w) => { if (b.weapon !== w && (w === 'none' || b.inv[w] > 0)) act.equip(b, w); };
const armed = (b) => (['rifle', 'pipegun'].find((g) => b.inv[g] > 0 && ((b.inv[GUNS[g].ammo] || 0) > 0 || b.mag?.[g] > 0)));

function make(c, i, plot, saved) {
  const b = makeActor({ id: 'bot' + plot.n, kind: 'bot', team: 'bot' + plot.n, name: c.name, look: c.look, cast: c, x: plot.x + 4, z: plot.z + 4, yaw: rnd(-3, 3), inv: { rock: 1, line: 1 }, hot: ['rock'], mag: {}, weapon: 'rock', hp: 100, maxHp: 100, stam: 100, maxStam: 100, food: 80, cold: 0,
    plot: plot.n, home: crew.homeOf(plot.n, plot.x, plot.z), bed: null, r: .42, poiseMax: 42, stagTime: 1, state: 'calm', cool: 0, dir: 1, seed: Math.random(), skill: c.skill, bold: c.bold, K, grudge: {}, turn: i % 4, bigHut: i % 3 === 2, job: null, think: rnd(0, 1), look0: rnd(0, .4), nextRaid: G.t + rnd(300, 600) / (.4 + c.raid), ...saved });
  b.swing = () => survivorSwing(b); b.react0 = (dt, d, p) => survivorReact(b, dt, d, p); b.onDry = () => hold(b, best(b)); b.onDoor = (id) => door(b, id);
  b.aggro = (by) => { if (!by || by === b || !by.id) return; b.grudge[by.id] = G.t; b.alarm = G.t; if (b.state === 'flee' && b.foe === by) return; meet(b, by, true); };
  b.onDeath = (by) => { b.job = null; b.foe = null; b.state = 'calm'; b.back = G.t + rnd(35, 60); act.die(b, by); };
  bots.push(b); G.enemies.push(b); return b;
}
/** Plain JSON, for save.js. */
export const snapshot = () => bots.map((b) => ({ plot: b.plot, x: b.x, z: b.z, hp: b.dead ? 0 : b.hp, food: b.food, inv: b.inv, weapon: b.weapon, mag: b.mag }));
/** Puts everybody on the map. saved = snapshot() from last time, or null for a new world (they get a finished hut and a head start). */
export async function populate(saved = null) {
  await ready; for (const b of bots) { const i = G.enemies.indexOf(b); if (i >= 0) G.enemies.splice(i, 1); } bots.length = 0; G.bots = bots; started = G.t;
  const plots = (act.PLOTS || []).slice(0, CAST.length); plots.forEach((p, i) => {
    const s = saved?.find((v) => v.plot === p.n), b = make(CAST.find((c) => c.plot === p.n) || CAST[i], i, p, s ? { inv: { line: 1, ...(s.inv || { rock: 1 }) }, weapon: s.weapon || 'rock', mag: s.mag || {}, food: s.food ?? 80, x: s.x ?? p.x, z: s.z ?? p.z } : {});
    if (s && s.hp <= 0) wakeAt(b); else if (!s) {
      const rich = i % 3; houses.starter(p.n, p.x, p.z, b, i); { const late = p.n === 9; b.x = p.x + rnd(-11, 11) - Math.sign(p.x) * 7; b.z = clamp(p.z + (late ? 74 : p.n === 7 ? 17 : rnd(26, 46)), 62, 164); b.y = act.heightAt?.(b.x, b.z) ?? 0; }   // out on the sand, between you and the wave b.inv = { line: 1, rock: 1, hatchet: 1, ...(rich ? { pick: 1, spear: 1 } : {}), bandage: 1 }; b.weapon = 'hatchet'; const c = crate(b); if (c) Object.assign(c.inv, { wood: 80 + rich * 90, stone: 40 + rich * 60, metal: rich * 25, meat: 3, fibre: 30, ...(rich === 2 ? { scrap: 30, powder: 10, alloy: 6 } : {}) }); const q = claim(b); if (q) Object.assign(q.inv, { wood: 60, stone: 30 });
    }
  }); live = true;
}
const myBox = (b, k) => Object.values(W.boxes || {}).find((v) => v.k === k && v.plot === b.plot), crate = (b) => myBox(b, 'crate') || myBox(b, 'claim'), claim = (b) => myBox(b, 'claim');
function wakeAt(b) { let h = houses.house(b.plot); if (!h) { const q = act.land?.(b.home.x, b.home.z, houses.list()) || b.home; h = houses.starter(b.plot, q.x, q.z, b, b.plot); if (flooded()) h.y = Math.max(h.y, act.level?.() ?? h.y); } const c = h._list?.[0] || [0, 0]; Object.assign(b, { x: h.x + c[0], z: h.z + c[1], y: h.y + houses.TOP, _cx: undefined, deck: b.plot, swim: false, leap: null, sea: null, running: false, breath: 1, hp: b.maxHp, stam: 100, food: 70, dead: false, hidden: false, act: null, pose: 'idle', p: 0, foe: null, state: 'calm', job: null, back: 0, flash: 0, kx: 0, kz: 0 }); if (!(b.inv.rock > 0)) b.inv.rock = 1; hold(b, best(b)); }

export function init() { on('shot', ({ by, x, z }) => { for (const b of bots) if (b !== by && !b.dead && Math.hypot(b.x - x, b.z - z) < 45) { b.heard = { x, z, t: G.t }; } });
  on('raid', ({ plot, by }) => { const b = bots.find((v) => v.plot === plot); if (b && by && by !== b) { b.grudge[by.id] = G.t; if (!b.dead && dist(b, b.home) < 90) b.job = { k: 'defend', x: b.home.x, z: b.home.z, by, t: G.t }; } }); }

// ---- people: who is that, and what do I do about it?
function power(a) { return (a.hp / a.maxHp) * (armed(a) || isGun(a.weapon) ? 2.2 : { maul: 1.6, cutter: 1.5, spear: 1.3, hatchet: 1.15 }[a.weapon] || 1); }
const mercy = (b, o) => o === G.player && (G.t - started < 80 || (G.t - (G.wokeT ?? -99) < 25)) && !b.grudge[o.id];       // a stranger with a rock gets a minute's peace
function meet(b, o, hurt) {
  const c = b.cast; if (b.dead || o.dead) return; const brave = power(b) * (.7 + c.nerve * .8) > power(o);
  if (hurt) { say(b, c.turns); if (c.way === 'run' ? b.hp < 45 && dist(b, o) < 3 && Math.random() < .3 : brave || c.nerve > .65) fight(b, o); else flee(b, o); return; }
  if (o.kind !== 'bot' && o.kind !== 'player') return fight(b, o);
  if (crew.truce()) { if (dist(b, o) < 8) say(b, c.hello); return; }                                   // fresh ashore: nobody starts anything for half a minute
  if ((b.grudge[o.id] && G.t - b.grudge[o.id] < 240) || people.grudge(b.plot, o.plot) > .5) return brave ? fight(b, o) : flee(b, o);
  if (mercy(b, o)) { if (c.way === 'trade' && dist(b, o) < 9) wave(b, o); return; }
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
  if (b.state === 'flee') return; const o = lookFor(b, G.night > .6 ? 20 : 30, (q) => !crew.apart(b, q) && ( q.kind === 'player' ? G.mode === 'play' && !q.hidden : q.kind === 'bot' ? true : dist(b, q) < 12)); if (o) meet(b, o, false);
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
  const plan = act.blueprint?.(b.plot) || []; for (let i = 0; i < 3; i++) { const s = act.nextStep?.(plan); if (!s || typeof act.place(b, s.k, s.x, s.z, s.r) === 'string') break; }
  const hurt = mine.find((p) => p.hp < p.maxHp * .7); if (hurt) act.repair(b, hurt);
  if (mine.some((p) => p.k === 'bench')) for (let i = 0; i < 2; i++) { const up = mine.filter((p) => act.canUpgrade?.(b, p) === true).sort((p, q) => (p.tier || 0) * 9 + { door: 0, doorway: 1, wall: 2 }[p.k] - (q.tier || 0) * 9 - { door: 0, doorway: 1, wall: 2 }[q.k] || 0)[0]; if (!up || typeof act.upgrade(b, up) === 'string') break; }
  const q = claim(b); if (q) for (const i of ['wood', 'alloy']) if ((q.inv[i] || 0) < 60 && b.inv[i] > 20) act.store(b, q, i, Math.floor(b.inv[i] * .3)); const box = crate(b); if (box) for (const i of Object.keys(b.inv)) { if (!KIT.has(i) && i !== 'meat' && i !== 'ration') act.store(b, box, i); else if (TWICE.has(i) && b.inv[i] > 1) act.store(b, box, i, b.inv[i] - 1); }
  hold(b, best(b)); return n;
}
const eat = (b) => { if (b.food < 60) for (const i of ['meat', 'ration']) if (b.inv[i] > 0) { act.use(b, i); return; } };
function decide(b) {
  const c = b.cast, load = Object.keys(b.inv).reduce((v, i) => v + (KIT.has(i) ? 0 : b.inv[i] * ({ metal: 2, alloy: 8, powder: 4, scrap: 2 }[i] || 1)), 0); b.hurry = false; if (b.food < 40) eat(b); if (b.hp < b.maxHp * .6 && b.inv.bandage > 0 && !b.act) bandage(b);
  const pk = (act.boxesNear(b.x, b.z, 26) || []).find((x) => x.k === 'pack' && Object.keys(x.inv).length && !(b.skip?.[x.id])); if (pk) { (b.skip ||= {})[pk.id] = 1; return { k: 'loot', box: pk.id }; }
  if (load > 70 + c.greed * 260) return { k: 'home' }; if (G.night > .65 && c.nerve < .75) return dist(b, b.home) > 6 && load > 20 ? { k: 'home' } : { k: 'rest' };
  if (G.t > b.nextRaid && !crew.truce() && c.raid > .05 && b.hp > 60) { const t = target(b); b.nextRaid = G.t + rnd(240, 480) / (.4 + c.raid); if (t) return { k: 'raid', plot: t }; }
  const box = crate(b), have = (i) => (b.inv[i] || 0) + (box?.inv[i] || 0), short = (i, n) => clamp(1 - have(i) / n), want = { trunk: .5 + 3 * short('wood', 160), fibre: .3 + 2.6 * short('fibre', 40), ore: .6 + 2.4 * Math.max(short('stone', 90), short('metal', 90)), scrapore: .5 + 3 * Math.max(short('metal', 90), short('scrap', 45)), barrel: 1.2 + 2.6 * short('scrap', 60) }; let n = null, bs = -1e9;
  for (const q of act.nodesNear(b.x, b.z, 55)) { if (q.hp <= 0 || bots.some((o) => o !== b && o.job?.node === q) || b.bad?.[q.id] > G.t) continue; const s = (want[q.kind] || .3) * 9 - dist(b, q) - Math.hypot(q.x - b.home.x, q.z - b.home.z) * .12 + b.seed * 3; if (s > bs) { bs = s; n = q; } }
  if (n) return { k: 'gather', node: n }; const a = rnd(0, 6.28), g = (act.NODES || [])[Math.random() * (act.NODES || []).length | 0]; return g && Math.hypot(g.x - b.x, g.z - b.z) < 110 ? { k: 'roam', x: g.x + 2, z: g.z + 2 } : { k: 'roam', x: clamp(b.x + Math.sin(a) * 18, -190, 190), z: clamp(b.z + Math.cos(a) * 18, -190, 190) };
}
function target(b) {                                                  // whose door? The player's counts double once there is something behind it
  const s = {}; for (const x of Object.values(W.boxes || {})) if ((x.k === 'crate' || x.k === 'claim') && x.plot && x.plot !== b.plot) s[x.plot] = (s[x.plot] || 0) + value(x) * (x.plot === G.player.plot ? 2 : 1) * (b.inv['tag:' + x.plot] ? 4 : 1) * (1 + 2 * people.raidWish(b.plot, x.plot, G.mode !== 'play'));
  let t = 0, bs = 60; for (const p in s) { const q = s[p] * rnd(.5, 1.5); if (q > bs) { bs = q; t = +p; } } if (t === G.player.plot && G.t - started < 420) return 0; return t;
}

export function update(dt) {
  if (!live || (G.mode === 'menu' && !G.liveMenu)) return;
  crew.creatures(despawn); crew.dare();
  for (const b of bots) {
    if (b.dead) { b.deadT += dt; b.p = Math.min(1, b.deadT / 1.4); settle(b, dt); if (b.deadT > 9) b.hidden = true; if (G.t > b.back) wakeAt(b); continue; }
    b.food = Math.max(0, b.food - dt * .035); if (b.food <= 0) b.hp = Math.max(8, b.hp - dt * .3); else if (G.t - (b.lastHit ?? -99) > 20) b.hp = Math.min(b.maxHp, b.hp + dt * .6);
    const x0 = b.x, z0 = b.z; tick(b, dt); settle(b, dt); crew.keepAboard(b, x0, z0); b.vx = (b.x - x0) / Math.max(dt, .001); b.vz = (b.z - z0) / Math.max(dt, .001);
  }
}
function tick(b, dt) {
  regen(b, dt); if ((b.look0 -= dt) <= 0) { b.look0 = .35; perceive(b); }
  if (b.foe && crew.apart(b, b.foe)) { b.foe = null; if (b.state !== 'calm') b.state = 'calm'; b.job = null; }
  if ((!b.act || b.act.loose || b.leap) && crew.step(b, dt, { go, say: (q, m) => people.speak?.(q, m) })) { if (b.act) stepAct(b, dt); return; }
  if (b.state === 'fight') {
    const p = b.foe; if (!p || p.dead || (p === G.player && G.mode !== 'play' && G.mode !== 'menu')) { b.foe = null; b.state = 'calm'; b.job = null; return; }
    const d = dist(b, p); b.lost = d > 26 && !sees(b, p, 45) ? (b.lost || 0) + dt : 0; if (d > 45 || b.lost > 4) { b.foe = null; b.state = 'calm'; b.job = null; return; } fightStep(b, p, dt, d); if (p.dead) { b.job = null; b.think = .6; } return;
  }
  if (b.act && !b.act.loose) return stepAct(b, dt); if (b.act) stepAct(b, dt);
  if (b.state === 'flee') {
    const o = b.foe; b.fleeT -= dt; b.hurry = b.stam > 5 && !b.blown && b.hp >= 35; b.stam = Math.max(0, b.stam - (b.hurry ? 56 : 0) * dt); if (b.stam <= 5 || b.hp < 35) b.blown = true;   // two or three seconds of sprint, then you can catch them if (!o || b.fleeT <= 0 || dist(b, o) > 32) { b.state = 'calm'; b.foe = null; b.think = 0; if (b.inv.bandage > 0 && b.hp < 70) bandage(b); return; }
    const a = yawTo(o, b), away = dist(b, b.home) > 14 && Math.abs(angDiff(a, yawTo(b, b.home))) < 1.6 ? b.home : { x: clamp(b.x + Math.sin(a) * 14, -192, 192), z: clamp(b.z + Math.cos(a) * 14, -192, 192) }; go(b, away.x, away.z, dt); return;
  }
  if (!b.job) { if ((b.think -= dt) <= 0) { b.job = { t: G.t, ...decide(b) }; b.job.t = G.t; b.think = rnd(.3, 1.1); } else idle(b, dt); return; }
  const j = b.job; if (JOBS[j.k](b, j, dt)) { if (G.onJob) G.onJob(b, j); if (j.k === 'gather' && j.node?.hp > 0) (b.bad ||= {})[j.node.id] = G.t + 90; if (b.job === j) b.job = null; b.hurry = false; if (j.k === 'raid' && j.took) b.job = { k: 'home', t: G.t }; }
}
