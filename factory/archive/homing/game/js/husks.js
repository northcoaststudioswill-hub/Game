// Husks: the dead who walk home. Owner: marchetti.
// A husk is one record, {id, owner, name, weapon, habits, scrap, cells, frac, hp, maxHp, x0, z0, x1, z1, t0, broke, sat}.
// Where it is on the road is a function of the clock (away.js). It becomes a real enemy only when you are near.
import { G, POI, now, dist, damp, angDiff, yawTo, on, emit } from './state.js';
import { heightAt, collide } from './world.js';
import { spawnEnemy, despawn } from './enemies.js';
import { thread, burst } from './fx.js';
import { sfx } from './audio.js';
import { huskAt } from './away.js';
import * as build from './build.js';
import * as net from './net.js';
import * as hud from './hud.js';
import { gain, setWeapon } from './survival.js';

export const RISE = 3.4;                 // seconds from flat on the ground to the first step
const WAKE = 14, SLEEP = 32, SWING = 5;
export let mine = [];                    // my own records, saved
const live = new Map();                  // id -> {rec, walker, foe, x, z, swing}
export const dirty = { husks: false };
export const setMine = (l) => { mine = l; dirty.husks = true; };

export function fall(x, z, extra = 0) {  // the player just died here: their body becomes a husk
  const home = G.hearth || POI.pod, p = G.player;
  for (const h of mine) h.frac *= 0.7;
  const rec = { id: `${G.uid}-${now().toString(36)}`.replace(/[^\w-]/g, ''), owner: G.uid, name: G.name, weapon: G.weapon, habits: { ...p.habits }, scrap: G.scrap, cells: G.cells, frac: 1,
    hp: Math.round(p.maxHp * 0.6), maxHp: Math.round(p.maxHp * 0.6), x0: x, z0: z, x1: home.x, z1: home.z, t0: now() + (RISE + extra) * 1000, broke: 0 };
  if (G.weapon !== 'cutter') { G.owned = G.owned.filter((w) => w !== G.weapon); setWeapon('cutter'); }   // it keeps your weapon
  G.scrap = G.cells = 0;
  mine.push(rec); if (mine.length > 3) forget(mine[0].id);
  dirty.husks = true; emit('huskRise', { husk: rec }); return rec;
}
export function forget(id) {
  mine = mine.filter((h) => h.id !== id); const l = live.get(id); if (l) drop(l); live.delete(id); dirty.husks = true;
}
function drop(l) { const i = G.walkers.indexOf(l.walker); if (i >= 0) G.walkers.splice(i, 1); if (l.foe && !l.foe.dead) despawn(l.foe); }
export const where = (id) => { const l = live.get(id); return l ? l.foe || l.walker : null; };
export const nearestMine = () => mine.map((h) => ({ h, at: where(h.id) || huskAt(h, now()) })).sort((a, b) => dist(a.at, G.player) - dist(b.at, G.player))[0];

export function init() {
  on('jolt', ({ id, dmg }) => { const h = mine.find((q) => q.id === id), l = live.get(id); if (h) { h.hp = Math.max(8, h.hp - dmg); l.walker.flash = 1; dirty.husks = true; } });
  on('enemyDied', ({ enemy: e }) => {
    if (!e.huskId) return;
    const own = e.owner === G.uid, frac = own ? e.rec.frac : 0.7 * e.rec.frac, scrap = Math.round(e.rec.scrap * frac), cells = Math.round(e.rec.cells * frac);
    live.delete(e.huskId); burst(e.x, e.y + 1.2, e.z, { n: 60, color: 0xff9a3c, speed: 5, life: 1.4 }); sfx('huskDown', e);
    if (own) {
      mine = mine.filter((h) => h.id !== e.huskId); dirty.husks = true;
      if (e.rec.weapon !== 'cutter' && !G.owned.includes(e.rec.weapon)) { G.owned.push(e.rec.weapon); setWeapon(e.rec.weapon); }
      gain(scrap, cells); hud.toast('You are the only one of you left', 4); net.closeHusk(e.huskId, true);
    } else net.closeHusk(e.huskId, false).then((first) => { if (first) { gain(scrap, cells); hud.toast(`You put ${e.rec.name}'s body to rest. They will be told.`, 4); } else hud.toast('Somebody else got here first'); });
    emit('huskDown', { own, rec: e.rec });
  });
}

export function update(dt) {
  const t = now(), p = G.player, all = [...mine, ...net.strangers()], ids = new Set();
  for (const rec of all) {
    ids.add(rec.id);
    let l = live.get(rec.id);
    if (!l) { const at = huskAt(rec, t); live.set(rec.id, l = { rec, foe: null, x: at.x, z: at.z, swing: 0, there: at.arrived, walker: { kind: 'husk', x: at.x, y: 0, z: at.z, yaw: at.yaw, pose: 'walk', p: 0, weapon: rec.weapon, flash: 0, hp: rec.hp, maxHp: rec.maxHp, huskId: rec.id, owner: rec.owner } }); G.walkers.push(l.walker); }
    l.rec = rec;
    if (l.foe) awake(l, t); else walk(l, dt, t, p);
    const a = l.foe || l.walker;
    if (rec.owner === G.uid && t > rec.t0 - RISE * 500) { const g = heightAt(rec.x1, rec.z1); thread(rec.id, a.x, a.y + 1.3, a.z, rec.x1, g + 1.6, rec.z1, 0.8); }
  }
  for (const [id, l] of live) if (!ids.has(id)) { drop(l); live.delete(id); }
}
function awake(l, t) {
  const e = l.foe, r = l.rec;
  if (e.dead) return;
  if (dist(e, G.player) > SLEEP) {       // you left: it carries on from here
    r.hp = Math.max(1, Math.round(e.hp)); Object.assign(l, { x: e.x, z: e.z, foe: null });
    if (!l.there) Object.assign(r, { x0: e.x, z0: e.z, t0: t });
    despawn(e); G.walkers.push(l.walker); if (r.owner === G.uid) dirty.husks = true;
  }
}
function walk(l, dt, t, p) {
  const w = l.walker, r = l.rec; w.flash = Math.max(0, w.flash - dt * 4); const rising = (r.t0 - t) / 1000;
  if (rising > 0) {
    w.x = r.x0; w.z = r.z0; w.pose = rising > RISE ? 'death' : 'rise'; w.p = rising > RISE ? 1 : 1 - rising / RISE;
    w.yaw = l.fromYaw === undefined ? w.yaw : l.fromYaw + angDiff(l.fromYaw, yawTo({ x: r.x0, z: r.z0 }, { x: r.x1, z: r.z1 })) * Math.max(0, w.p * 2 - 1);
    w.y = heightAt(w.x, w.z); return;
  }
  const at = huskAt(r, t);
  if (!at.arrived) { w.x = at.x; w.z = at.z; w.yaw = at.yaw; collide(w, 0.5); l.x = w.x; l.z = w.z; w.pose = 'walk'; w.p = (t / 1000 * 0.85) % 1; }
  else if (r.owner !== G.uid) { w.x = at.x; w.z = at.z; w.pose = 'idle'; w.p = (t / 4000) % 1; }
  else home(l, w, r, dt);
  w.y = heightAt(w.x, w.z);
  if (G.mode === 'play' && !p.dead && dist(w, p) < WAKE) {
    G.walkers.splice(G.walkers.indexOf(w), 1);
    l.foe = spawnEnemy('husk', w.x, w.z, { huskId: r.id, owner: r.owner, name: r.name, weapon: r.weapon, habits: r.habits, hp: r.hp, maxHp: r.maxHp, yaw: w.yaw, rec: r });
    sfx('huskWake', w); emit('huskWake', { husk: r, foe: l.foe });
  }
}
// It got in. While you play it takes one piece down a minute, blow by blow.
function home(l, w, r, dt) {
  if (!l.there) { l.there = true; emit('huskArrive', { husk: r }); sfx('huskHome', w); }
  const b = build.base, piece = b && b.pieces.filter((q) => q.k !== 'floor').sort((q, s) => dist(q, l) - dist(s, l))[0], goal = piece || b;
  if (!goal) { w.pose = 'idle'; w.p = (G.t * 0.25) % 1; return; }
  const d = dist(w, goal), stop = piece ? 1.5 : 3; w.yaw += angDiff(w.yaw, yawTo(w, goal)) * Math.min(1, dt * 4);
  if (d > stop) { w.x += Math.sin(w.yaw) * 1.2 * dt; w.z += Math.cos(w.yaw) * 1.2 * dt; collide(w, 0.4); w.pose = 'walk'; w.p = (G.t * 0.85) % 1; l.x = w.x; l.z = w.z; l.stuck = (l.stuck || 0) + dt; if (l.stuck < 6 || !piece) return; }
  else l.stuck = 0;
  if (!piece) { w.pose = 'idle'; w.p = (G.t * 0.25) % 1; return; }
  const before = l.swing; l.swing += dt;
  if (l.swing < 1.5) { const s = l.swing; w.pose = s < 0.75 ? 'heavy.wind' : s < 0.9 ? 'heavy.strike' : 'heavy.recover'; w.p = s < 0.75 ? s / 0.75 : s < 0.9 ? (s - 0.75) / 0.15 : (s - 0.9) / 0.6; if (before < 0.85 && s >= 0.85 && build.damagePiece(piece, 100 / 12)) hud.toast(`Your body broke ${build.NAMES[piece.k]}`); }
  else { w.pose = 'idle'; w.p = (G.t * 0.25) % 1; if (l.swing > SWING) l.swing = 0; }
}
export const faceFrom = (id, yaw) => { const l = live.get(id); if (l) l.fromYaw = yaw; };
