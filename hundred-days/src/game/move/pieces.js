/**
 * Things to go by: bars to swing from, poles to slide down, cloth to bounce off, beams to run along. Each of these draws
 * one and puts it in the routes (routes.js), where the mover finds it. Handled things are worn bright where hands have
 * been, and somebody has tied a scrap of cloth to most of them; that is all the signpost there is.
 *
 *   bars     { a, b, kind }                       level; hands go on anywhere along it but the last hand's breadth.
 *                                                 2.2-4 m over whatever she comes down on. kind: rail | sign | arm | hoist
 *   poles    { x, z, y0, y1, r }                  street lamps are all poles already
 *   bounces  { x, z, hw, hd, yaw, y, up }         y: the cloth's height in the middle, slope: how much lower its front (+z) edge
 *                                                 is than its back; up: how many metres over the cloth it throws her feet
 *   beams    { a, b, w, kind: 'beam' }            also in `spans`
 *   stopped  { id, pos, half, yaw?, taken(), wake() }  pos: the middle, half: { x, y, z }. Stood on at pos.y + half.y while
 *                                                 taken() says so; pos may move while she is on it. wake() is called when
 *                                                 she comes down on it or takes hold of it (as often as she does)
 * All five may be added to and taken from while the game runs. `far(R)` once afterwards, if anything but `stopped` was.
 */
import * as THREE from 'three';
import { F, tint } from '../city/kit.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), WOOD = tint(F.wood, '#6d5138'), WORN = tint(F.wood, '#b98f5e', { r: 0.45 }), RAG = tint(F.cloth, '#c9b48c'), PI = Math.PI;

/** A scrap tied round something at (x, y, z) in the present frame. */
export function rag(k, x, y, z, c, r = 0.04) {
  k.use(c ? tint(F.cloth, c) : RAG); k.with({ cast: false }, () => { k.at(x, y, z, 0, () => k.ring(r + 0.008, 0.013, 10, 5), 0, 0); k.with({ sway: 14 }, () => { for (const [q, l] of [[-0.03, 0.3], [0.03, 0.22]]) { k.quad([x + q - 0.028, y - l, z + 0.012], [x + q + 0.028, y - l - 0.03, z + 0.012], [x + q + 0.02, y - r, z + 0.012], [x + q - 0.02, y - r, z + 0.012]); k.quad([x + q + 0.028, y - l - 0.03, z + 0.008], [x + q - 0.028, y - l, z + 0.008], [x + q - 0.02, y - r, z + 0.008], [x + q + 0.02, y - r, z + 0.008]); } }); });
}

/** From a to b (level). kind 'rail' stands on two posts of its own, from `foot` up; 'sign', 'arm' and 'hoist' are only the bar: what holds it up is the caller's. */
export function bar(k, R, a, b, kind = 'rail', { foot = 0, cloth, obstacles } = {}) {
  const L = a.distanceTo(b), yaw = Math.atan2(b.x - a.x, b.z - a.z), q = { a: a.clone(), b: b.clone(), kind }; R.bars.push(q);
  const prop = k.over ? k.over([[a.x, a.y, a.z, b.x, b.y, b.z, 0.08]]) : 0; k.with({ prop }, () => k.at(a.x, a.y, a.z, yaw, () => { // (gives way when it crosses the lens: one runs straight on under it)
    const metal = kind !== 'rail' && kind !== 'hoist', fin = metal ? F.iron : WOOD, r = metal ? 0.026 : 0.034; k.use(fin); k.tube([[0, 0, -0.06], [0, 0, 0.16]], r, 8, { caps: true }); k.tube([[0, 0, L - 0.16], [0, 0, L + 0.06]], r, 8, { caps: true }); k.use(metal ? F.brass : WORN); k.tube([[0, 0, 0.15], [0, 0, L / 2], [0, 0, L - 0.15]], [r * 0.96, r * 0.9, r * 0.96], 8);
    k.at(0, 0, L - 0.2, PI / 2, () => rag(k, 0, 0, 0, cloth, r));
    if (kind === 'rail') for (const z of [-0.04, L + 0.04]) { const h = a.y - foot; k.use(WOOD); k.rbox(0, 0.06 - h / 2, z, 0.085, h + 0.12, 0.085, 0.014); k.use(F.iron); k.rbox(0, 0.06 - h + 0.05, z, 0.11, 0.1, 0.11, 0.01); k.box(0, -0.03, z, 0.1, 0.035, 0.1, 'lrfk'); }
  }));
  if (kind === 'rail') for (const p of [a, b]) obstacles?.push({ x: p.x, z: p.z, r: 0.1 });
  return q;
}

/** An upright from y0 to y1. */
export function pole(k, R, x, z, y0, y1, { r = 0.055, cloth, obstacles, knob = true } = {}) {
  const q = { x, z, y0, y1, r }; R.poles.push(q); const prop = k.over ? k.over([[x, y0, z, x, y1, z, r + 0.03]]) : 0;
  k.with({ prop }, () => k.at(x, y0, z, 0, () => { const h = y1 - y0; k.use(F.iron); k.lathe([[r * 2.4, 0], [r * 2.4, 0.05], [r * 1.7, 0.12], [r * 1.35, 0.3], [r, 0.36]], 12); k.use(F.oldbrass); k.lathe([[r, 0.36], [r * 0.94, h * 0.5], [r, h - 0.02]], 10); if (knob) { k.use(F.brass); k.ball(0, h + 0.05, 0, r * 1.7, 10); } rag(k, 0, Math.min(1.9, h * 0.8), 0, cloth, r); }));
  obstacles?.push({ x, z, r: r + 0.05 }); return q;
}

/** Cloth that is already drawn (a stall's roof, a shop's awning): only says so. */
export function bounce(R, q) { R.bounces.push(q); return q; }

/** A beam to run along, a hand's length wide. */
export function beam(k, R, a, b, { w = 0.3, fin = WOOD } = {}) {
  const q = { a: a.clone(), b: b.clone(), w, kind: 'beam' }; R.beams.push(q); R.spans.push(q); const L = a.distanceTo(b), run = Math.hypot(b.x - a.x, b.z - a.z);
  k.at(a.x, a.y, a.z, Math.atan2(b.x - a.x, b.z - a.z), () => { k.use(fin); k.rbox(0, -0.11, L / 2, 0.2, 0.22, L + 0.16, 0.02, true); k.use(WORN); k.box(0, 0.002, L / 2, 0.13, 0.006, L, 't'); }, -Math.atan2(b.y - a.y, run)); return q;
}

/** The things to go by round the plaza that stand there anyway, and the first few put up on purpose. */
export function plazaPieces(W, R) {
  const k = W.k, O = W.obstacles;
  for (const l of W.lamps) R.poles.push({ x: l.x, z: l.z, y0: 0, y1: l.h, r: 0.07, lamp: true });
  for (const a of [0.38, 0.72, -0.38, -0.72].map((q) => q + PI / 2)) { const yaw = Math.atan2(-Math.cos(a), -Math.sin(a)), r = 13.2 + 0.26; bounce(R, { x: Math.cos(a) * r, z: Math.sin(a) * r, hw: 1.35, hd: 0.86, yaw, y: 2.46, slope: 0.42, up: 1.9 }); } // the stalls
  { const a = 1.0208, c = Math.cos(a), s = Math.sin(a), m = 12.7, h = 0.95; bar(k, R, V(c * m + s * h, 2.62, s * m - c * h), V(c * m - s * h, 2.62, s * m + c * h), 'rail', { obstacles: O }); } // for beating rugs on, between two stalls
  pole(k, R, Math.cos(0.985) * 17.1, Math.sin(0.985) * 17.1, 0, 11.3, { obstacles: O }); // the runners' mast, from the eaves of Gearwright Hall
}
/** Forget what was worked out about where things are. */
export function far(R) { R.stamp = (R.stamp || 0) + 1; }
