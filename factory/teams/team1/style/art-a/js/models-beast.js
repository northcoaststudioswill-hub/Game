// models-beast.js (hollis): the spitter (a bilge crab grown into a mooring buoy) and the Ferryman (six-legged dock crane).
import * as THREE from 'three';
import { Rig, clamp, ease, D2R } from './models-rig.js';

const v = new THREE.Vector3(), w = new THREE.Vector3(), DN = new THREE.Vector3(0, -1, 0), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), pole = new THREE.Vector3(), up = new THREE.Vector3();
const DEF = {
  spitter: { n: 4, hipR: .34, hipY: 0, body: .82, foot: 1.0, a: .62, b: .92, step: .55, lift: .28, ang: [40, 140, 220, 320] },
  ferryman: { n: 6, hipR: 2.1, hipY: -.4, body: 7.2, foot: 6.6, a: 5.2, b: 7.4, step: 2.6, lift: 1.7, ang: [32, 90, 148, 212, 270, 328] },
};
DEF.grazer = { ...DEF.spitter, step: .5 }; DEF.stalker = { ...DEF.spitter, body: .9, foot: 1.15, step: .7 };
const CP = { spitter: ['#6f4330', '#8d8578', '#2e6f6a', '#7fe0d6'], grazer: ['#e8c39a', '#c8604f', '#d79a4a', '#5b3a30'], stalker: ['#5a2f45', '#d9b98f', '#8a2f3a', '#ffd23a'] };
const legSpec = d => d.ang.flatMap((g, i) => { const a = g * D2R; return [['u' + i, 'body', Math.sin(a) * d.hipR, d.hipY, Math.cos(a) * d.hipR], ['l' + i, 'u' + i, 0, -d.a, 0], ['f' + i, 'l' + i, 0, -d.b, 0]]; });

const spitter = kind => (B) => {
  const [shell, plate, sac, eye] = CP[kind], p0 = B.paint.bind(B), map = { '#6f4330': shell, '#8d8578': plate, '#2e6f6a': sac, '#7fe0d6': eye }; B.paint = (h, g = 0) => p0(map[h] || h, kind === 'grazer' ? 0 : g);
  if (kind === 'grazer') { B.on('body').paint('#6f4330').xf(0, .16, -.05).loft([[0, .4, .44], [.2, .36, .4], [.42, .2, .24], [.5, .05, .06]], 9); B.paint('#8d8578'); for (let i = 0; i < 6; i++) { const a = i * 1.05; B.xf(Math.sin(a) * .3, .36, -.05 + Math.cos(a) * .34, 0, a / D2R).box(.14, .16, .05, .5, 1, .3); } }
  if (kind === 'stalker') { B.on('body').paint('#8d8578'); for (let i = 0; i < 5; i++) B.xf().strut([0, .22, .28 - i * .14], [0, .62 - Math.abs(i - 2) * .08, .16 - i * .18], .06, .008, 5); B.on('snout').paint('#8d8578'); for (const q of [1, -1]) B.xf().strut([q * .1, -.02, .26], [q * .16, -.05, .62], .035, .004, 5); }
  let r = 3; const R = () => (r = r * 16807 % 2147483647) / 2147483647;
  B.on('body').paint('#6f4330').loft([[-.24, .16, .16], [-.12, .36, .38], [.06, .42, .46], [.2, .34, .38], [.3, .16, .18]], 12); B.paint('#8d8578').loft([[-.02, .435, .475], [.05, .435, .475]], 12, { cap: 0 }); B.paint('#33251d'); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; B.xf(Math.sin(a) * .4, .01, Math.cos(a) * .44, 0, a / D2R).box(.09, .2, .06, .8, 1, .3); }
  B.paint('#4a5a55').xf(0, .28, 0).loft([[0, .1, .1], [.16, .07, .07], [.19, .12, .12], [.22, .12, .12]], 8);
  B.paint('#d9d5c8'); for (let i = 0; i < 18; i++) { const a = R() * 6.28, q = .2 + R() * .2; B.xf().strut([Math.sin(a) * q, .12 + R() * .1, Math.cos(a) * q], [Math.sin(a) * (q + .06), .28 + R() * .16, Math.cos(a) * (q + .05)], .04, .005, 4); }
  B.on('sac').paint('#2e6f6a', .35).loft([[-.24, .05, .05], [-.17, .17, .17], [0, .24, .24], [.13, .19, .19], [.22, .06, .06]], 10); B.paint('#7fe0d6', .9); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; B.xf(Math.sin(a) * .2, -.03 + (i % 3) * .05, Math.cos(a) * .2).loft([[-.04, .01, .01], [0, .04, .04], [.04, .01, .01]], 6); }
  B.on('neck').paint('#33251d').strut([0, 0, 0], [0, .02, .34], .11, .085, 8); B.paint('#59463a'); for (let i = 0; i < 4; i++) B.xf(0, .01, .06 + i * .08, 90).loft([[-.018, .118 - i * .008, .118 - i * .008], [.018, .118 - i * .008, .118 - i * .008]], 8);
  B.on('snout').paint('#59463a').xf(0, 0, .02, 90).loft([[0, .09, .09], [.14, .12, .13], [.3, .085, .1], [.38, .06, .06]], 8); B.paint('#7fe0d6', 1.8).xf(0, 0, .39, 90).loft([[0, .04, .04], [.012, .03, .03]], 7); for (const s of [1, -1]) { B.paint('#7fe0d6', 1.8).xf(s * .085, .085, .2).box(.03, .03, .05); B.paint('#b8b0a0'); B.xf(s * .07, -.05, .3).strut([0, 0, 0], [s * .1, -.12, .14], .03, .005, 5); }
  for (let i = 0; i < 4; i++) { B.on('u' + i).paint('#59463a').loft([[-.64, .045, .05], [-.3, .075, .085], [.05, .09, .09]], 7); B.paint('#6f4330').xf(0, -.3, 0).loft([[-.2, .07, .08], [.1, .1, .11]], 7); B.on('l' + i).paint('#33251d').loft([[-.9, .008, .008], [-.5, .04, .05], [0, .062, .07], [.05, .03, .03]], 6); B.paint('#8d8578').loft([[-.86, .02, .02], [-.6, .045, .055]], 6); }
};
function crane(B) {
  const rust = '#6b3f2a', blk = '#22282a', pale = '#8f8c80', yel = '#8a7440', stl = '#4c5557'; let r = 9; const R = () => (r = r * 16807 % 2147483647) / 2147483647;
  const lattice = (A, C, w, n, rad) => { const a = new THREE.Vector3(...A), c = new THREE.Vector3(...C); const p = (t, s, u) => { const k = 1 - t * .45; return [a.x + (c.x - a.x) * t + s * w * k, a.y + (c.y - a.y) * t + u * w * k, a.z + (c.z - a.z) * t]; }; for (const s of [1, -1]) for (const u of [1, -1]) B.strut(p(0, s, u), p(1, s, u), rad, rad * .7, 4); for (let i = 0; i < n; i++) { const t = i / n, q = (i + 1) / n, f = i % 2 ? 1 : -1; for (const s of [1, -1]) { B.strut(p(t, s, f), p(q, s, -f), rad * .55, rad * .55, 4); B.strut(p(t, f, s), p(q, -f, s), rad * .55, rad * .55, 4); } } };
  B.on('body').paint(stl).box(5.2, 1.1, 5.6, .9, .9, .35); B.paint(blk).xf(0, -.75, 0).box(3.4, .7, 3.8, 1.3, 1.3, .3); B.paint(rust).xf(0, .62, 0).loft([[-.1, 2.1, 2.1], [.35, 1.9, 1.9]], 16); B.paint(yel); for (const s of [1, -1]) for (let i = 0; i < 5; i++) B.xf(s * 2.55, 0, -2 + i, 0, 0, 20).box(.12, .9, .34);
  B.paint(pale); for (let i = 0; i < 26; i++) { const a = R() * 6.28; B.xf().strut([Math.sin(a) * 2.4 * R(), .5, Math.cos(a) * 2.5 * R()], [Math.sin(a) * 2.6, .7 + R(), Math.cos(a) * 2.6], .2, .02, 4); }
  B.paint(blk); for (let i = 0; i < 9; i++) { const x = -2 + R() * 4, z = -2.4 + R() * 4.8, l = 1 + R() * 3; B.xf().strut([x, -.8, z], [x + R() * .4, -.8 - l, z], .05, .04, 4); }
  // house, cab, counterweight, mast
  B.on('house').paint(rust).xf(0, 1.3, -1.1).box(3.4, 2.4, 3.6, .92, .94, .12); B.paint(stl).xf(0, 2.62, -1.1).box(3.5, .22, 3.7); B.paint(blk); for (let i = 0; i < 4; i++) B.xf(1.68, 1.4, -2.2 + i * .75, 0, 0, 2).box(.1, 1.3, .4); for (let i = 0; i < 4; i++) B.xf(-1.68, 1.4, -2.2 + i * .75, 0, 0, -2).box(.1, 1.3, .4);
  B.paint(stl).xf(0, .9, -3.6).box(3, 2.1, 1.5, 1.05, 1, .2); B.paint(yel); for (let i = 0; i < 4; i++) B.xf(-1.1 + i * .74, .9, -4.37, 0, 0, 30).box(.22, 1.9, .06);
  B.paint(blk).xf(.95, 3.0, -2.2).loft([[-.4, .3, .3], [1.9, .26, .26], [2, .42, .42], [2.2, .42, .42]], 8); B.xf(.2, 3.0, -2.5).loft([[-.4, .22, .22], [1.2, .2, .2], [1.4, .32, .32]], 8);
  B.on('cab').paint(rust).xf(0, 0, .3).box(1.9, 1.9, 2.1, .84, .8, .2); B.paint(blk).xf(0, .22, 1.3, -10).box(1.62, 1.0, .14, .84, 1, .1); B.paint('#a9f0e6', 2.1).xf(0, .28, 1.375, -10).loft([[-.34, .1, .02], [-.2, .32, .05], [.12, .34, .05], [.28, .12, .02]], 12); B.paint(blk); for (const x of [-.5, 0, .5]) B.xf(x, .22, 1.43, -10).box(.07, 1.06, .08); B.paint(yel).xf(0, -.62, 1.36).box(1.9, .2, .12); B.paint(pale); for (const s of [1, -1]) B.xf(s * .75, 1.08, .8).loft([[-.1, .16, .16], [.12, .2, .2]], 8);
  // boom
  B.on('boom').paint(yel); B.xf(); lattice([0, 0, 0], [0, 0, 11.5], .62, 9, .11); B.paint(blk).xf(0, 0, 11.6).box(.9, .9, .6, .8, .8, .3); B.xf(0, -.35, 11.7, 0, 0, 90).loft([[-.2, .45, .45], [.2, .45, .45]], 12); B.paint(stl); B.xf(); for (const s of [1, -1]) B.strut([s * .4, .5, 9.8], [s * .5, 3.2, -1.6], .045, .045, 4); lattice([0, .3, -.8], [0, 3.2, -1.7], .5, 3, .08);
  // cable (1 m of it, stretched by the rig) and container
  B.on('cable').paint(blk); for (const s of [1, -1]) B.strut([s * .16, 0, 0], [s * .16, -1, 0], .05, .05, 5);
  B.on('box').paint('#35555a').xf(0, -1.6, 0).box(2.4, 2.4, 5.4, 1, 1, .03); B.paint('#2a4448'); for (let i = 0; i < 9; i++) for (const s of [1, -1]) B.xf(s * 1.22, -1.6, -2.3 + i * .575).box(.1, 2.1, .24); B.paint(rust); for (const s of [1, -1]) for (const y of [-.44, -2.76]) B.xf(s * 1.18, y, 0).box(.2, .2, 5.5); for (const s of [1, -1]) for (const z of [-2.7, 2.7]) B.xf(s * 1.18, -1.6, z).box(.22, 2.5, .22); B.paint(stl).xf(0, -.06, 0).box(1.4, .3, .7); B.paint(blk); B.xf(); for (const s of [1, -1]) for (const z of [-2.5, 2.5]) B.strut([s * .3, 0, 0], [s * 1.1, -.42, z], .04, .04, 4); B.paint('#a9a594').xf(-1.29, -1.6, 0).box(.02, .5, 1.6);
  for (let i = 0; i < 6; i++) {
    B.on('u' + i).paint(rust).loft([[-5.2, .34, .4], [-3, .52, .62], [-.4, .6, .74], [.6, .5, .5]], 8); B.paint(stl).xf(0, -2.6, .5).box(.5, 3.6, .3, .8, 1, .3); B.paint(blk).xf(0, 0, 0, 0, 0, 90).loft([[-.75, .55, .55], [.75, .55, .55]], 12); B.paint('#b8b2a2').xf(0, -1.6, -.6).strut([0, 1, 0], [0, -2.2, .12], .13, .1, 6);
    B.on('l' + i).paint(stl).loft([[-7.0, .2, .22], [-3.6, .36, .42], [-.3, .46, .54], [.5, .4, .4]], 8); B.paint(blk).xf(0, 0, 0, 0, 0, 90).loft([[-.62, .5, .5], [.62, .5, .5]], 12); B.paint(rust).xf(0, -1.7, 0).loft([[-1.1, .42, .5], [1, .56, .64]], 8); B.paint(yel); for (let j = 0; j < 3; j++) B.xf(0, -4.4 - j * .5, 0).loft([[-.1, .4, .44], [.1, .4, .44]], 8);
    B.on('f' + i).paint(blk).loft([[-.35, .95, .95], [-.12, .8, .8], [.35, .34, .34], [.7, .24, .24]], 9); B.paint(pale).loft([[-.36, 1.0, 1.0], [-.27, .98, .98]], 9);
  }
}
const EXTRA = { spitter: [['sac', 'body', 0, .1, -.26], ['neck', 'body', 0, .08, .32], ['snout', 'neck', 0, .02, .34]], grazer: null, stalker: null, ferryman: [['house', 'body', 0, .9, 0], ['cab', 'house', 0, 1.5, 1.6], ['boom', 'house', 0, 3.1, .6], ['cable', 'root', 0, 10, 10], ['box', 'root', 0, 6, 10]] };

EXTRA.grazer = EXTRA.stalker = EXTRA.spitter;
export class Beast extends Rig {
  constructor(kind) {
    const d = DEF[kind]; super([['root', null, 0, 0, 0], ['body', 'root', 0, d.body, 0], ...EXTRA[kind], ...legSpec(d)], kind === 'ferryman' ? crane : spitter(kind), 1); this.kind = kind; this.d = d; this.sp = 0;
    this.feet = d.ang.map((g, i) => ({ g: g * D2R, x: null, z: 0, fx: 0, fz: 0, tx: 0, tz: 0, t: 1, y: 0, odd: i % 2 })); this.s = { yaw: 0, by: 0, pitch: 0, roll: 0, lift: 0, boom: 0, turn: 0, len: 4, sway: 0, neck: 0, sac: 1, stomp: 0 }; this.bx = null; this.strike = false;
  }
  apply(a, dt, vx, vz) {
    this.tick(dt); const d = this.d, S = this.s, sp = Math.hypot(vx, vz), yaw = a.yaw || 0, big = this.kind === 'ferryman', t = this.time; this.sp += (sp - this.sp) * (1 - Math.exp(-6 * dt));
    let [n, ph] = (a.pose || 'idle').split('.'), p = clamp(+a.p || 0, 0, 1), W = 0, K = 0, Rr = 0; if (n === 'die') n = 'death'; if (ph) { W = ph === 'wind' ? p : 1; K = ph === 'strike' ? p : ph === 'recover' ? 1 : 0; Rr = ph === 'recover' ? p : 0; } else { W = clamp(p / .34, 0, 1); K = clamp((p - .4) / .2, 0, 1); Rr = clamp((p - .66) / .34, 0, 1); } W = ease.out(W); K = K * K; Rr = ease.io(Rr);
    const g = { by: Math.sin(t * (big ? .9 : 2.2)) * (big ? .16 : .03), pitch: 0, roll: 0, boom: -8, turn: Math.sin(t * .4) * 4, len: 4.4, neck: Math.sin(t * 1.3) * 6, sac: 1 + Math.sin(t * 2.2) * .05, stomp: 0, crouch: 0 }; let k = 6; this.strike = ph === 'strike' || (!ph && p >= .4 && p < .6);
    if (big) {
      if (n === 'sweep') { g.turn = (-72 * W + 150 * K) * (1 - Rr); g.boom = -4 + 12 * W * (1 - Rr); g.len = 4.4 + 3.6 * W * (1 - Rr); g.roll = (6 * W - 12 * K) * (1 - Rr); k = 12; }
      else if (n === 'drop' || n === 'slam') { g.boom = -8 - 22 * W * (1 - K) + 4 * K; g.len = (4.4 - 2.9 * W) * (1 - K) + 11.4 * K * (1 - Rr) + 4.4 * K * Rr; g.pitch = (-5 * W + 11 * K) * (1 - Rr); g.turn = 0; k = K > 0 && !Rr ? 30 : 8; }
      else if (n === 'stomp') { g.stomp = W * (1 - K); g.pitch = (-13 * W + 20 * K) * (1 - Rr); g.by += 1.1 * W * (1 - K); k = 14; }
      else if (n === 'toss') { g.turn = (130 * W * (1 - K)) * (1 - Rr); g.boom = -8 - 18 * W * (1 - Rr); g.len = 4.4 - 2 * W + 4 * K * (1 - Rr); g.roll = -7 * W * (1 - K); k = 13; }
      else if (n === 'topple' || n === 'death') { const q = n === 'death' ? ease.in(clamp(p / .5, 0, 1)) : 1; g.by = -5.2 * q; g.pitch = 13 * q; g.roll = 7 * q; g.boom = -62 * q; g.len = 2.2; k = 7; }
      else if (n === 'rise') { const q = 1 - ease.io(p); g.by = -5.2 * q; g.pitch = 13 * q; g.boom = -62 * q; }
      else if (n === 'stagger') { g.by = -1.4; g.pitch = -8; g.roll = 9 * Math.sin(p * 9); k = 9; }
    } else {
      if (n === 'spit' || n.startsWith('light') || n === 'heavy' || n === 'bite') { g.neck = (-52 * W + 74 * K) * (1 - Rr); g.sac = 1 + .55 * W * (1 - K) - .3 * K * (1 - Rr); g.pitch = (-14 * W + 24 * K) * (1 - Rr); k = K > 0 ? 34 : 10; }
      else if (n === 'hop') { g.by = p < .25 ? -.32 : .1; g.pitch = p < .7 ? -10 : 8; k = 16; }
      else if (n === 'stagger' || n === 'hit') { g.by = -.18; g.roll = 20 * Math.sin(p * 14) * (1 - p); g.neck = -40; k = 18; }
      else if (n === 'death') { g.by = -.62 * ease.in(clamp(p * 2, 0, 1)); g.roll = 24 * p; g.neck = 40; g.sac = 1 - .6 * p; k = 14; }
    }
    const m = 1 - Math.exp(-k * dt); for (const j in g) if (j in S) S[j] += (g[j] - S[j]) * m;
    this.group.updateMatrixWorld(true); const B = this.bone; B.body.position.y = d.body + S.by; B.body.rotation.set(S.pitch * D2R, 0, S.roll * D2R);
    if (big) { B.house.rotation.y = S.turn * D2R; B.boom.rotation.x = S.boom * D2R; B.cab.rotation.y = Math.sin(t * .7) * .06; } else { B.neck.rotation.x = S.neck * D2R; B.snout.rotation.x = -S.neck * .45 * D2R; B.sac.scale.setScalar(S.sac); }
    this.group.updateMatrixWorld(true);
    // feet stay planted in the world and step when the body leaves them behind
    const cy = Math.cos(yaw), sy = Math.sin(yaw), busy = this.feet.some(f => f.t < 1 && f.odd) ? 1 : this.feet.some(f => f.t < 1) ? 0 : -1;
    for (const f of this.feet) {
      const lx = Math.sin(f.g) * d.foot, lz = Math.cos(f.g) * d.foot, hx = a.x + lx * cy + lz * sy + vx * .22, hz = a.z - lx * sy + lz * cy + vz * .22; if (f.x === null || Math.hypot(f.x - hx, f.z - hz) > d.step * 5) { f.x = hx; f.z = hz; f.t = 1; }
      if (f.t >= 1 && Math.hypot(f.x - hx, f.z - hz) > d.step * .6 && (busy < 0 || busy === f.odd)) { f.t = 0; f.fx = f.x; f.fz = f.z; }
      if (f.t < 1) { f.t = Math.min(1, f.t + dt * (big ? 1.5 : 5) * (1 + this.sp * (big ? .16 : .3))); const e = ease.io(f.t); f.x = f.fx + (hx - f.fx) * e; f.z = f.fz + (hz - f.fz) * e; f.y = Math.sin(e * Math.PI) * d.lift; if (f.t === 1 && big) this.step = [f.x, f.z]; } else f.y = 0;
    }
    this.feet.forEach((f, i) => this.leg(i, f.x, (a.y || 0) + f.y + (big && Math.cos(f.g) > .5 ? S.stomp * 4.2 : 0) + (big ? .36 : .02), f.z, a.legs && a.legs[i] <= 0));
    if (big) { // container hangs from the boom tip and swings with its own weight
      this.world('boom', v, 0, -.4, 11.7); this.group.worldToLocal(v); const L = Math.min(S.len, v.y - 3.1); if (!this.bx) this.bx = { x: v.x, z: v.z, vx: 0, vz: 0 }; const b = this.bx, om = 26 / Math.max(2, L), st = this.strike ? 5 : 1; b.vx += ((v.x - b.x) * om * st - b.vx * 1.6 * st) * dt; b.vz += ((v.z - b.z) * om * st - b.vz * 1.6 * st) * dt; b.x += b.vx * dt; b.z += b.vz * dt;
      const dx = clamp(b.x - v.x, -4, 4), dz = clamp(b.z - v.z, -4, 4); w.set(dx, -Math.max(1, L), dz); B.cable.position.copy(v); B.cable.quaternion.setFromUnitVectors(DN, up.copy(w).normalize()); B.cable.scale.set(1, w.length(), 1); B.box.position.copy(v).add(w); B.box.quaternion.copy(B.cable.quaternion).slerp(q0.identity(), .5); B.box.rotateY(S.turn * D2R + 1.57); B.box.visible = a.boxGone !== true; B.box.scale.setScalar(a.boxGone ? .001 : 1);
    }
  }
  leg(i, x, y, z, dead) {
    const d = this.d, U = this.bone['u' + i], L = this.bone['l' + i], F = this.bone['f' + i]; const par = U.parent; v.set(x, y, z); par.worldToLocal(v); const sh = U.position; w.copy(v).sub(sh); const len = clamp(w.length(), 1e-3, d.a + d.b - .02); w.normalize(); pole.set(sh.x, 0, sh.z).normalize().multiplyScalar(dead ? -.2 : .9); pole.y = dead ? -.5 : 1; pole.addScaledVector(w, -pole.dot(w)).normalize();
    const c = clamp((d.a * d.a + len * len - d.b * d.b) / (2 * d.a * len), -1, 1), s = Math.sqrt(1 - c * c); up.copy(w).multiplyScalar(c).addScaledVector(pole, s); U.quaternion.setFromUnitVectors(DN, up); w.multiplyScalar(len).addScaledVector(up, -d.a).normalize().applyQuaternion(q0.copy(U.quaternion).invert()); L.quaternion.setFromUnitVectors(DN, w);
    F.quaternion.copy(q1.copy(par.quaternion).multiply(U.quaternion).multiply(L.quaternion).invert());
  }
  /** world centre of the swinging container (Ferryman) or the mouth (spitter) */
  tipWorld(o) { return this.kind === 'ferryman' ? this.world('box', o, 0, -1.6, 0) : this.world('snout', o, 0, 0, .4); }
  midWorld(o) { return this.world('body', o); }
}
