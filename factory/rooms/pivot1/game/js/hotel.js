// hotel.js (voss): the Grand Hotel stands up. It is a building that walks: its cells are its body, every room you knock out is a hole in it.
import { G, W, on, emit, clamp, dist, angDiff, yawTo } from './state.js';
import { attack, timed, stepAct, strike, knees, felled, houses, hostile, rnd, hooks, nearPlayer } from './combat.js';
import { act } from './links.js';
import * as fx from './fx.js';
import { sfx } from './audio.js';

export const B = {                                    // every number of it
  hp: 1350, rise: 5.2, lift: 2.35, kneel: .35, walk: 1.35, turn: .62, poise: 260, cool: [.9, 1.8], ballroom: 3,
  slam:  { w: 1.35, s: .2, r: 1.15, dmg: 62, at: 5.2, rad: 2.5 }, sweep: { w: 1.2, s: .5, r: 1.0, dmg: 46, r0: 2.2, r1: 7.2 },
  stomp: { w: .95, s: .2, r: .9, dmg: 48, rad: 4.3 }, toss: { w: 1.15, s: .16, r: 1.0, dmg: 62 },
};
let boss = null, b = null, ballKey = '', eaten = 0;
const mvOf = (q) => ({ ...q, cost: 0, poise: 60, reach: 0, arc: 0, lunge: 0, stop: .16, heavy: true });

export function wake(building, by, instant = false) {
  b = building; ballKey = `${Math.floor(b.w / 2)},3,${b.d - 1}`; if (!b.cells[ballKey]) ballKey = Object.keys(b.cells).find((k) => k.endsWith(`,${b.d - 1}`)) || Object.keys(b.cells)[0];
  if (b.cells[ballKey]) Object.assign(b.cells[ballKey], { type: 'ballroom', hp: 420, maxHp: 420, lit: true });
  boss = G.boss = { id: 'hotel', boss: true, size: 2.6, name: 'The Grand Hotel', no: 1, team: 'hotel', b: b.id, x: b.x, z: b.z, y: 0, yaw: b.yaw, r: 3.1, hip: .3, rooms: {}, held: null, legs: 2, oil: 100, timber: 60, steel: 80, hp: B.hp, maxHp: B.hp, stam: 100, poise: B.poise, flash: 0, act: null, pose: 'rise', p: 0, state: 'rise', cool: 1.5, foe: by || G.player, phase: 1, seed: 0, last: '' };
  b.woke = true; b.y = 0; b.pitch = b.roll = 0; if (instant) { boss.state = 'fight'; b.y = B.lift; return boss; }
  timed(boss, 'rise', B.rise, { step: (c) => { const k = clamp(c.t / B.rise), e = k * k * (3 - 2 * k); b.y = B.lift * e; b.roll = Math.sin(c.t * 5) * .02 * (1 - k); b.pitch = Math.sin(c.t * 3.1) * .015 * (1 - k); G.shake = Math.max(G.shake || 0, near() * .45 * (1 - k * .5)); if (Math.random() < .22) fx.splash(boss.x + rnd(-4, 4), boss.z + rnd(-2, 2), rnd(.5, 1.2), .8); },
    end: () => { boss.state = 'fight'; fx.splash(boss.x, boss.z, 5, 1.2); fx.shake(near() * .8); sfx('horn', { x: boss.x, z: boss.z, pitch: .5, gain: 1.6, far: true }); emit('bossStart', { boss }); } });
  return boss;
}
const near = () => clamp(1.15 - dist(G.player, boss) / 60);
/** Combat and hurl tell us about every blow that lands on a building. */
hooks.building = (hit, key, dmg, by) => {
  if (!boss || boss.dead || hit !== b || boss.state === 'rise') return; const k = (key === ballKey ? B.ballroom : 1) * (boss.down ? 1.5 : 1); boss.hp = Math.max(0, boss.hp - dmg * k); boss.poise -= dmg * .55; boss.lastHit = G.t; boss.flash = .15; if (by && by !== boss) boss.foe = Math.random() < .5 ? by : boss.foe;
  const a = yawTo(by || G.player, boss) - boss.yaw; boss.lean = [Math.cos(a) * dmg * .0009, -Math.sin(a) * dmg * .0009];
  if (key === ballKey) sfx('core', { x: boss.x, z: boss.z, pitch: .7 }); emit('bossHit', { boss, dmg: dmg * k, ballroom: key === ballKey });
  if (boss.hp <= 0) return down(by); if (boss.phase === 1 && boss.hp < boss.maxHp * .5) { boss.phase = 2; boss.rage = true; } if (boss.poise <= 0 && !boss.down) { knees(boss, by); boss.poise = B.poise; }
};
function down(by) {
  felled(boss, by); W.flags.hotelDown = Date.now(); emit('bossDied', { boss, by }); const keys = Object.keys(b.cells).sort((p, q) => p.split(',')[1] - q.split(',')[1]);
  boss.crumble = keys; boss.crT = .7; const q = act.cellPos(b, ballKey); if (b.cells[ballKey]) { delete b.cells[ballKey]; act.loosen?.(act.makeRoom('ballroom', 'The Grand Hotel'), q.x, q.y, q.z, Math.sin(boss.yaw) * 2.5, 3, Math.cos(boss.yaw) * 2.5); }
}

const inFront = (r, a = 0) => [boss.x + Math.sin(boss.yaw + a) * r, boss.z + Math.cos(boss.yaw + a) * r];
function area(x, z, r, mv, dmg) { for (const e of houses()) if (hostile(boss, e) && Math.hypot(e.x - x, e.z - z) < r + e.r * .6) strike({ x, z, src: boss }, e, mv, dmg); if (nearPlayer({ x, z }, 70)) { fx.splash(x, z, r, 1.3); fx.shake(clamp(.95 - dist(G.player, { x, z }) * .03)); sfx('splashBig', { x, z, pitch: .7 }); sfx('crunchHeavy', { x, z, pitch: .7 }); } for (const c of act.buildingsNear(x, z, r)) if (c !== b) { const h = act.cellHit(x, z, boss.yaw, r, 3.2, 1); if (h && h.b !== b) act.hitBuilding(h.b, h.key, 200, boss, { heavy: true, dx: Math.sin(boss.yaw), dz: Math.cos(boss.yaw) }); } }
function choose(d) {
  const off = Math.abs(angDiff(boss.yaw, yawTo(boss, boss.foe))), l = []; if (d < 4.4) l.push(['stomp', 4]); if (d > 2.6 && d < 8 && off < .5) l.push(['slam', 4]); if (d > 2.4 && d < 7.6) l.push(['sweep', 3]); if (d > 7.5) l.push(['toss', 3]); if (!l.length) return null;
  for (const q of l) if (q[0] === boss.last) q[1] *= .35; let r = Math.random() * l.reduce((s, q) => s + q[1], 0); for (const q of l) if ((r -= q[1]) <= 0) return q[0]; return l[0][0];
}
function go(n, chained) {
  const q = B[n], fast = boss.phase === 2 ? .82 : 1, w = q.w * fast; boss.last = n; sfx('bossTell', { x: boss.x, z: boss.z, far: true, pitch: n === 'stomp' ? .8 : 1 }); const mv = mvOf(q), then = () => { if (boss.phase === 2 && !chained && Math.random() < .55 && boss.act) boss.act.next = n === 'sweep' ? 'slam' : 'sweep'; };
  if (n === 'slam') { attack(boss, 'heavy', mv, { w, track: .5, soft: null, onLand: (c) => { area(...(c.spot || inFront(q.at)), q.rad, mv, q.dmg); } }); boss.act.warnAt = { at: w * .45, r: q.rad, secs: w * .55 + .1, spot: () => inFront(q.at) }; }
  else if (n === 'sweep') { attack(boss, 'light1', mv, { w, track: .4 }); boss.act.sweep = q; }
  else if (n === 'stomp') { attack(boss, 'stomp', mv, { w, onLand: () => area(boss.x, boss.z, q.rad, mv, q.dmg) }); fx.warn?.(boss.x, boss.z, q.rad, w + .1); }
  else { attack(boss, 'hurl', mv, { w, track: .8, onStrike: toss }); }
  then();
}
function toss() {                                       // it throws its own bedrooms at you
  const top = Object.keys(b.cells).filter((k) => k !== ballKey && !b.cells[k.replace(/,(\d+),/, (m, j) => `,${+j + 1},`)]), key = top[Math.random() * top.length | 0]; if (!key || !act.loosen) return; const room = b.cells[key], p = act.cellPos(b, key); delete b.cells[key]; emit('cellOff', { b, key, loose: null, by: boss });
  const f = boss.foe, x = p.x, y = b.y + b.h * .8 + 1, z = p.z, d = Math.hypot(f.x - x, f.z - z), t = Math.max(.55, d / 13), l = act.loosen(room, x, y, z); hooks.fly?.(l, boss, (f.x + (f.vx || 0) * .5 - x) / t, (f.y + (f.hip || 2) + .4 - y) / t + 9.5 * t / 2, (f.z + (f.vz || 0) * .5 - z) / t); sfx('hurl', { x, z, pitch: .7 });
  if (nearPlayer(f, 60)) fx.warn?.(f.x + (f.vx || 0) * .5, f.z + (f.vz || 0) * .5, 1.5, t);
}

export const reset = () => { boss = b = null; G.boss = null; };
export function init() { on('hotelWakes', ({ b: building, by }) => { if (!boss) wake(building, by); }); }
export function update(dt) {
  if (!boss) { const h = !W.flags?.hotelDown && Object.values(W.buildings).find((q) => q.woke && q.kind === 'hotel' && Object.keys(q.cells).length > 20); if (h && G.mode === 'play') wake(h, null, true); return; }   // a world saved in the middle of the fight
  if (boss.dead) {
    if (boss.crumble) { b.y = Math.max(0, b.y - dt * 1.5); b.pitch += dt * .03; if ((boss.crT -= dt) < 0) { boss.crT = .07; for (let i = 0; i < 3 && boss.crumble.length; i++) { const k = boss.crumble.shift(); if (b.cells[k]) { const p = act.cellPos(b, k); if (i === 0 && nearPlayer(p, 70)) { fx.smash(p.x, p.y, p.z, Math.sin(b.yaw), Math.cos(b.yaw), true, true, true); if (Math.random() < .3) sfx('breakHeavy', { x: p.x, z: p.z, pitch: .8 }); } act.hitBuilding(b, k, 9999, null, { dx: Math.sin(b.yaw) * rnd(-1, 1), dz: Math.cos(b.yaw) * rnd(-1, 1) }); } } if (!boss.crumble.length) boss.crumble = null; } }
    else { b.pitch = b.roll = b.y = 0; G.boss = null; boss = null; } return;
  }
  const c = boss.act; let pitch = 0, roll = 0, lift = B.lift;
  if (boss.state === 'rise') { stepAct(boss, dt); sync(); return; }
  if (boss.rage && !c) { boss.rage = false; sfx('horn', { x: boss.x, z: boss.z, pitch: .42, gain: 1.8, far: true }); for (const k in b.cells) b.cells[k].lit = true; fx.warn?.(boss.x, boss.z, 5.4, 1.2); attack(boss, 'stomp', mvOf(B.stomp), { w: 1.2, onLand: () => area(boss.x, boss.z, 5.4, mvOf(B.stomp), 40) }); emit('bossPhase', { boss, phase: 2 }); }
  if (c) {
    if (c.warnAt && c.phase === 0 && c.t > c.warnAt.at && !c.spot) { c.spot = c.warnAt.spot(); c.track = 0; fx.warn?.(...c.spot, c.warnAt.r, c.w - c.t + .1); }
    const k = c.type === 'atk' ? (c.phase === 0 ? clamp(c.t / c.w) : c.phase === 1 ? 1 : 1 - clamp(c.t / c.mv.r)) : 0, hit = c.type === 'atk' && c.phase === 1 ? clamp(c.t / c.mv.s) : c.phase === 2 ? 1 : 0;
    if (c.name === 'heavy') pitch = -.1 * k * (1 - hit) + .2 * k * hit; else if (c.name === 'light1') roll = -.1 * k * (1 - hit) + .1 * k * hit; else if (c.name === 'stomp') { lift += .5 * k * (1 - hit) - .5 * k * hit; } else if (c.name === 'hurl') pitch = -.08 * k * (1 - hit) + .12 * k * hit; else if (c.name === 'stagger') { const u = clamp(c.t / c.dur), g = Math.min(1, u * 6) * Math.min(1, (1 - u) * 5); lift = B.lift + (B.kneel - B.lift) * g; pitch = .1 * g; }
    if (c.sweep && c.phase === 1) { const q = c.sweep, a = boss.yaw + (-1.9 + 3.8 * hit); for (const e of houses()) { if (!hostile(boss, e) || c.hit.has(e)) continue; const d = dist(boss, e); if (d > q.r0 && d < q.r1 && Math.abs(angDiff(a, yawTo(boss, e))) < .4) { c.hit.add(e); strike(boss, e, mvOf(q), q.dmg); } } if (nearPlayer(boss, 60)) { const x = boss.x + Math.sin(a) * 5.4, z = boss.z + Math.cos(a) * 5.4; fx.splash(x, z, .9, .8); } }
    stepAct(boss, dt); if (!boss.act && c.type === 'atk') { if (c.next && dist(boss, boss.foe) < 9) go(c.next, true); else boss.cool = rnd(...B.cool) * (boss.phase === 2 ? .6 : 1); }
  } else {
    let f = boss.foe; if (!f || f.dead || dist(boss, f) > 34) { f = boss.foe = houses().filter((h) => hostile(boss, h) && dist(boss, h) < 34).sort((p, q) => dist(boss, p) - dist(boss, q))[0] || null; }
    if (f && !(f === G.player && G.mode !== 'play')) { const a = yawTo(boss, f), d = dist(boss, f), off = angDiff(boss.yaw, a); boss.yaw += clamp(off, -B.turn * dt, B.turn * dt); boss.cool -= dt; const v = d > 5.4 ? B.walk * (boss.phase === 2 ? 1.3 : 1) : 0; boss.x += Math.sin(boss.yaw) * v * dt; boss.z += Math.cos(boss.yaw) * v * dt; boss.vx = Math.sin(boss.yaw) * v; boss.vz = Math.cos(boss.yaw) * v; boss.stride = ((boss.stride || 0) + v * dt / 4) % 1; boss.pose = v ? 'walk' : 'idle'; boss.p = v ? boss.stride : (G.t * .1) % 1; roll = v ? Math.sin(boss.stride * 6.283) * .035 : 0; lift += v ? Math.abs(Math.cos(boss.stride * 6.283)) * .16 : Math.sin(G.t) * .05; if (boss.cool <= 0 && Math.abs(off) < 1.2) { const n = choose(d); if (n) go(n); } }
    else { boss.pose = 'idle'; boss.p = (G.t * .1) % 1; boss.vx = boss.vz = 0; }
    if ((eaten -= dt) < 0) { eaten = .45; const h = act.cellHit(...inFront(3.4), boss.yaw, 1.4, 1.2, 1); if (h && h.b !== b) { act.hitBuilding(h.b, h.key, 300, boss, { heavy: true, dx: Math.sin(boss.yaw), dz: Math.cos(boss.yaw) }); if (nearPlayer(h, 60)) { fx.smash(h.x, h.y, h.z, Math.sin(boss.yaw), Math.cos(boss.yaw), true, true, true); sfx('breakHeavy', h); } } }   // other buildings are in its way, not the other way round
  }
  const l = boss.lean || [0, 0], k = Math.min(1, dt * 7); l[0] *= Math.exp(-4 * dt); l[1] *= Math.exp(-4 * dt); boss.lean = l; b.pitch += (pitch + l[0] - b.pitch) * k; b.roll += (roll + l[1] - b.roll) * k; b.y += (lift - b.y) * Math.min(1, dt * (c?.name === 'stomp' ? 12 : 5)); boss.x = clamp(boss.x, -80, 80); boss.z = clamp(boss.z, -80, 80); boss.flash = Math.max(0, boss.flash - dt * 2); sync();
}
function sync() { b.x = boss.x; b.z = boss.z; b.yaw = boss.yaw; boss.y = 0; boss.hip = Math.max(.3, b.y + .2); }
