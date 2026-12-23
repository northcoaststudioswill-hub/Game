// Round 59: walking and running. Feet that land on the heel, stay where they're put and leave off the toe, for everybody, at every speed.
import * as THREE from 'three';
import { start } from './common.mjs';
import { createCharacter } from '../../src/gen/character.js';
import { Animator, JOINTS } from '../../src/anim/animator.js';
import { PLAYABLE } from '../../src/data/characters.js';
import { NPCS } from '../../src/data/npcs.js';
let ok = 0, bad = 0; const T = (n, c, x = '') => { c ? ok++ : bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${n} ${c ? '' : x}`); }, V = () => new THREE.Vector3(), dt = 1 / 120;
function gait(def, speed, ctx = {}) {
  const ch = createCharacter(def), an = new Animator(ch), c = { speed, grounded: true, state: 'loco', turn: 0, lookAt: [0, 0], ...ctx }, R = ch.dims.limbR, sc = ch.root.scale.x; for (let i = 0; i < 160; i++) an.update(dt, c);
  let z = 0, slide = 0, n = 0, low = 0, air = 0, N = 0, prev = null, land = null, leave = null, was = null, knees = 9, hip = [9, 0], mid = null, hands = 9; const chest = V();
  for (let i = 0; i < 260; i++) {
    an.update(dt, c); z += speed * dt; ch.root.position.z = z; ch.root.updateMatrixWorld(true); const pt = (s) => [ch.J['an' + s].localToWorld(V().set(0, -ch.dims.ankleH, -1.3 * R)), ch.J['an' + s].localToWorld(V().set(0, -ch.dims.ankleH, 2 * R)), ch.J['toe' + s].localToWorld(V().set(0, 0, 1.1 * R))], L = pt('L'), Q = pt('R'), o = L[0].y < L[1].y ? 0 : 1, down = L[o].y < 0.004 * sc, tilt = Math.asin((L[1].y - L[0].y) / (3.3 * R * sc)) * 57.3;
    low = Math.min(low, ...L.map((q) => q.y), ...Q.map((q) => q.y)); if (down && prev && prev[0] === o) { slide += Math.hypot(L[o].z - prev[1].z, L[o].x - prev[1].x); n++; } prev = down ? [o, L[o]] : null; const d = Math.min(...L.map((q) => q.y)) < 0.012 * sc; if (was === false && d) land = tilt; if (was === true && !d) leave = tilt; was = d;
    N++; if (Math.min(...L.map((q) => q.y), ...Q.map((q) => q.y)) > 0.014 * sc) air++; knees = Math.min(knees, ch.J.knL.getWorldPosition(V()).distanceTo(ch.J.knR.getWorldPosition(V())) / (R * sc)); const h = ch.J.hips.getWorldPosition(V()).y; hip = [Math.min(hip[0], h), Math.max(hip[1], h)]; const q = an.phase; if (Math.abs(q - (speed > 3 ? 0.15 : 0.3)) < 0.02) mid = h;
  }
  return { slide: slide / Math.max(1, n) / dt, low: low / sc, air: air / N, land, leave, knees, hip, mid: (mid - hip[0]) / (hip[1] - hip[0]) };
}
const all = [...PLAYABLE, ...NPCS.map((n) => ({ ...n.look, name: n.name }))], bads = { slide: [], sink: [], knees: [] };
for (const def of all) for (const v of [0.9, 1.7, 4.7, 7.2]) { const r = gait(def, v), k = `${def.name} ${v}`; if (r.slide > 0.06 + v * 0.03) bads.slide.push(`${k}: ${(r.slide * 100).toFixed(0)} cm/s`); if (r.low < -0.004) bads.sink.push(`${k}: ${(r.low * 1000).toFixed(1)} mm`); if (r.knees < 1.2) bads.knees.push(`${k}: ${r.knees.toFixed(2)}`); }
T('nobody\'s feet slide', !bads.slide.length, bads.slide.join(', ')); T('nobody\'s shoes go into the ground', !bads.sink.length, bads.sink.join(', ')); T('nobody\'s knees go through each other', !bads.knees.length, bads.knees.join(', '));
{ const w = gait(PLAYABLE[0], 1.7), r = gait(PLAYABLE[0], 4.7), s = gait(PLAYABLE[0], 7.2); T('walking: down on the heel, off the toe', w.land > 8 && w.leave < -20, JSON.stringify(w)); T('walking: always a foot on the ground', w.air === 0, w.air); T('walking: tallest over the planted leg', w.mid > 0.7, w.mid); T('running: a moment with neither', r.air > 0.2 && s.air > r.air, `${r.air} ${s.air}`); T('running: lowest over the planted leg', r.mid < 0.3, r.mid); T('running: off the toe', r.leave < -35, r.leave); }
{ // no joint snaps about, whatever the speed is doing
  const ch = createCharacter(PLAYABLE[0]), an = new Animator(ch); let worst = 0, at = ''; const go = (from, to, secs) => { for (let i = 0; i < secs / dt; i++) { const v = from + (to - from) * Math.min(1, i * dt / 0.25), was = JOINTS.map((j) => ch.J[j].rotation.x); an.update(dt, { speed: v, grounded: true, state: 'loco', turn: 0, lookAt: [0, 0] }); JOINTS.forEach((j, k) => { const d = Math.abs(ch.J[j].rotation.x - was[k]) / dt; if (d > worst && !(i < 2 && from === 0 && to === 0)) { worst = d; at = `${j} ${from}→${to}`; } }); } };
  go(0, 0, 0.5); worst = 0; for (const [a, b] of [[0, 1.7], [1.7, 0], [0, 4.7], [4.7, 7.2], [7.2, 4.7], [4.7, 0], [0, 7.2], [7.2, 0]]) go(a, b, 1.3); T('no joint snaps, setting off or pulling up', worst < 32, `${worst.toFixed(0)} rad/s ${at}`); }
{ const S = await start({}), g = S.g, p = S.P(0), h = []; S.place(0, 6, 30); S.step(10); const step0 = g.sounds.step.bind(g.sounds); let nan = false; for (let i = 0; i < 120; i++) { p.vel.set(0, p.vel.y, -4.7); S.step(1); h.push(p.anim.phase); if (JOINTS.some((j) => !Number.isFinite(p.ch.J[j].rotation.x))) nan = true; } T('it works on the real June, in the real world', !nan && h.some((v, i) => i && v < h[i - 1])); T('no errors', !g.playtest.errors.length && !S.errors.length, JSON.stringify(g.playtest.errors.slice(0, 2))); }
console.log(`t60: ${ok} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
