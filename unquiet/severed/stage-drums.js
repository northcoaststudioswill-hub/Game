// Unquiet · Stage: the drummer. A kit laid out the usual way round (hi-hat and snare under the left hand, floor tom and
// ride on the right), a set of grooves and fills written on a sixteenth-note grid, and a body that plays them: seated on
// the stool, feet on the pedals, and both arms bent (two-bone IK, after the animation) so the stick tips land on the
// actual drum or cymbal at the moment of each note, rising off it in between. Cymbals swing when they're hit.
import * as THREE from './three.module.min.js';

// what the kit is made of, in the kit's own space: the drummer sits at the origin facing +z, their left hand towards +x.
// p: the spot the stick lands on; n: which way that surface faces; pitch: how steeply the stick comes down onto it
export const PADS = {
  h: { p: [.44, .9, .4], pitch: .32, cym: 'hat' },        // hi-hat, closed
  o: { p: [.47, .93, .44], pitch: .28, cym: 'hat' },      // hi-hat, open
  s: { p: [.15, .7, .38], pitch: .5 },                    // snare
  1: { p: [.15, .93, .6], pitch: .55 },                   // rack tom, high
  2: { p: [-.15, .93, .6], pitch: .55 },                  // rack tom, low
  f: { p: [-.42, .66, .4], pitch: .5 },                   // floor tom
  C: { p: [.52, 1.24, .72], pitch: .12, cym: 'crashL' },  // crash, left
  c: { p: [-.48, 1.3, .74], pitch: .12, cym: 'crashR' },  // crash, right
  r: { p: [-.62, 1.06, .52], pitch: .2, cym: 'ride' },    // ride
  rest: { p: [0, .62, .3], pitch: .9 }                    // sticks resting across the snare and the thigh
};
const KICK = [-.13, .06, .36], HATPED = [.3, .06, .32];

export function drumKit(mk, glow, PROP, add) {
  const g = new THREE.Group(), cyl = (r, h, s = 20) => new THREE.CylinderGeometry(r, r, h, s), parts = {};
  mk(cyl(.19, .07), PROP.dark, 0, .48, -.04, g); mk(cyl(.025, .45, 8), PROP.chrome, 0, .23, -.04, g);                            // the stool
  // bass drum, on its side, its front head facing out
  const bd = mk(cyl(.3, .4), PROP.shell, 0, .3, .72, g); bd.rotation.x = Math.PI / 2; mk(cyl(.29, .01), PROP.skin, 0, .3, .925, g).rotation.x = Math.PI / 2;
  mk(new THREE.BoxGeometry(.09, .03, .22), PROP.chrome, KICK[0], .03, KICK[2] + .02, g);                                           // kick pedal
  const beater = mk(new THREE.BoxGeometry(.02, .22, .02), PROP.chrome, KICK[0], .2, .5, g); parts.beater = beater;
  mk(new THREE.BoxGeometry(.08, .03, .2), PROP.chrome, HATPED[0], .03, HATPED[2] + .02, g);                                       // hi-hat pedal
  const drum = (k, r, h, col = PROP.shell) => { const P = PADS[k].p, d = new THREE.Group(); d.position.set(P[0], P[1] - .005, P[2]); g.add(d);
    mk(cyl(r, h), col, 0, -h / 2, 0, d); const sk = mk(cyl(r - .005, .01), PROP.skin, 0, .002, 0, d); parts[k] = d; d.userData.skin = sk; return d; };
  const sn = drum('s', .17, .13); mk(cyl(.012, .62, 6), PROP.chrome, 0, -.38, 0, sn);
  const t1 = drum('1', .12, .17), t2 = drum('2', .13, .18); for (const t of [t1, t2]) { t.rotation.x = -.32; t.rotation.z = t === t1 ? -.12 : .12; }
  const ft = drum('f', .2, .32); for (const a of [0, 2.1, 4.2]) mk(cyl(.01, .55, 6), PROP.chrome, Math.cos(a) * .2, -.3, Math.sin(a) * .2, ft);
  // cymbals: each on its stand, hung from a pivot so a hit sets it swinging
  const cym = (key, x, y, z, r, tilt, standH) => { mk(cyl(.012, standH, 6), PROP.chrome, x, standH / 2, z, g);
    const pv = new THREE.Group(); pv.position.set(x, y, z); pv.rotation.x = tilt; g.add(pv); const disc = mk(new THREE.CylinderGeometry(r, r * .96, .012, 30), PROP.brass, 0, 0, 0, pv);
    mk(new THREE.CylinderGeometry(r * .18, r * .22, .03, 14), PROP.brass, 0, .012, 0, pv); parts[key] = pv; pv.userData = { tilt, sw: 0, ph: 0, disc }; return pv; };
  cym('hat', .5, .89, .36, .17, .05, .9); { const top = mk(new THREE.CylinderGeometry(.17, .17, .01, 30), PROP.brass, 0, .03, 0, parts.hat); parts.hatTop = top; }
  cym('crashL', .58, 1.22, .74, .23, .32, 1.22); cym('crashR', -.55, 1.28, .78, .25, .3, 1.28); cym('ride', -.68, 1.04, .5, .27, .22, 1.04);
  // two hanging lamps over the kit, the way the old stage had them
  for (const [x, z] of [[-.45, .3], [.5, .45]]) { mk(new THREE.CylinderGeometry(.004, .004, 1.6, 4), PROP.dark, x, 2.95, z, g); mk(new THREE.ConeGeometry(.12, .1, 14, 1, true), PROP.dark, x, 2.13, z, g); g.add(add(new THREE.SphereGeometry(.045, 10, 8), glow(0xffd9a0, 1), x, 2.08, z, g)); }
  g.userData.parts = parts; return g;
}

/* ---------- grooves: one bar each, sixteen steps; a character per step, '.' for nothing ----------
   R and L are the hands (h o hi-hat, s snare, 1 2 rack toms, f floor tom, C c crashes, r ride), K the kick, accents in A */
export const GROOVES = {
  beat:  { n: 'Beat',      R: 'h.h.h.h.h.h.h.o.', L: '....s.......s...', K: 'k.......k.k.....', A: '....x.......x...' },
  ride:  { n: 'Ride',      R: 'r.r.r.r.r.r.r.r.', L: '....s.......s...', K: 'k.....k.k.......', A: '....x.......x...' },
  half:  { n: 'Half-time', R: 'h.h.h.h.h.h.h.h.', L: '........s.......', K: 'k.....k...k.....', A: '........x.......' },
  drive: { n: 'Drive',     R: 'h.h.h.h.h.h.h.h.', L: '..s.s..s..s.s..s', K: 'k.k...k.k.k...k.', A: '....x.......x...' },
  toms:  { n: 'Toms',      R: 'f..f..f.f..f..f.', L: '..2...1...2.1.2.', K: 'k.......k.......', A: 'x.......x.......' },
  build: { n: 'Build',     R: 's.s.s.s.s.s.s.s.', L: '.s.s.s.s.s.s.s.s', K: 'k...k...k...k...', A: 'x...x...x...x...', grow: 1 },
  fill:  { n: 'Fill',      R: 's.s.1.1.2.2.f.f.', L: '.s.s.1.1.2.2.f.f', K: 'k.......k.......', A: 'x...x...x...x.xx', grow: 1 },
  stop:  { n: 'Stop',      R: '................', L: '................', K: '................', A: '................' }
};
export const GROOVE_KEYS = Object.keys(GROOVES);
// one bar as a list of notes for each limb, beats from the start of the bar
function notes(g, crash) {
  const G = GROOVES[g] || GROOVES.beat, out = { R: [], L: [], K: [], F: [] };
  for (let i = 0; i < 16; i++) { const t = i / 4, acc = G.A[i] === 'x', grow = G.grow ? .55 + .45 * i / 15 : 1;
    for (const h of ['R', 'L']) { let ch = G[h][i]; if (i === 0 && crash && h === 'R' && g !== 'stop') ch = 'c'; if (i === 0 && crash && h === 'L' && g !== 'stop' && G.L[0] === '.') ch = 'C';
      if (ch !== '.') out[h].push({ t, pad: ch, v: ((ch === 'c' || ch === 'C') ? 1 : acc ? .95 : (ch === 'h' || ch === 'r') ? .55 : .75) * grow }); }
    if (G.K[i] === 'k' || (i === 0 && crash && g !== 'stop')) out.K.push({ t, v: 1 });
    if (i % 4 === 0 && G.R.indexOf('h') < 0 && G.R.indexOf('o') < 0 && g !== 'stop') out.F.push({ t, v: .6 }); // the left foot keeps time on the hats when the hands are elsewhere
  }
  return out;
}

/* ---------- the drummer ---------- */
const V = () => new THREE.Vector3(), _q = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _wq = new THREE.Quaternion();
const _a = V(), _b = V(), _c = V(), _n = V(), _t = V(), _d = V(), _g = V(), _w = V(), _s = V(), _x = V();
function turnWorld(bone, q) { bone.parent.getWorldQuaternion(_pq); bone.getWorldQuaternion(_wq); bone.quaternion.copy(_pq.invert().multiply(q).multiply(_wq)); bone.updateMatrixWorld(true); }
// two-bone reach: bend the middle joint to the right span, then swing the first bone so the end lands on T
export function reach2(A, Bn, C, T, w = 1) {
  const S = A.getWorldPosition(V()), E = Bn.getWorldPosition(V()), W = C.getWorldPosition(V()); if (w < 1) T = W.clone().lerp(T, w);
  const a = S.distanceTo(E), b = E.distanceTo(W), d = Math.min(a + b - .003, Math.max(Math.abs(a - b) + .003, S.distanceTo(T)));
  _n.crossVectors(_a.subVectors(E, S), _b.subVectors(W, E)); if (_n.lengthSq() < 1e-9) _n.set(1, 0, 0); _n.normalize();
  const cur = _a.subVectors(S, E).angleTo(_b.subVectors(W, E)), want = Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - d * d) / (2 * a * b))));
  turnWorld(Bn, _q.setFromAxisAngle(_n, cur - want));
  if (Math.abs(C.getWorldPosition(_c).distanceTo(S) - d) > .01) turnWorld(Bn, _q.setFromAxisAngle(_n, 2 * (want - cur)));
  C.getWorldPosition(_c); turnWorld(A, _q.setFromUnitVectors(_a.subVectors(_c, S).normalize(), _b.subVectors(T, S).normalize()));
}
const ease = u => u * u * (3 - 2 * u);
export class Drummer {
  constructor(a, kit, mkStick) {
    this.a = a; this.kit = kit; this.parts = kit.userData.parts; this.H = a.def.H;
    this.stick = { R: mkStick(a, 'R'), L: mkStick(a, 'L') }; this.groove = 'beat'; this.plan = {}; this.hit = { R: -1, L: -1, K: -1, F: -1 }; this.lean = 0; this.twist = 0;
  }
  // which groove each bar gets is decided outside (by hand, or by the song); `plan(bar)` must answer the same for the same bar
  bar(bar) { if (!this.plan[bar]) this.plan[bar] = this.choose ? this.choose(bar) : { g: this.groove, crash: false }; return this.plan[bar]; }
  forget(from) { for (const k in this.plan) if (+k >= from) delete this.plan[k]; }
  // the note just played and the one coming, for one limb, across the bar line
  around(limb, beat) {
    const bar = Math.floor(beat / 4), list = [];
    for (let b = bar - 1; b <= bar + 1; b++) { const B = this.bar(b), N = notes(B.g, B.crash)[limb]; for (const e of N) list.push({ ...e, t: e.t + b * 4 }); }
    let p = null, n = null; for (const e of list) { if (e.t <= beat) p = e; else { n = e; break; } }
    return [p, n];
  }
  frame(clock, bpm, dt) {
    const a = this.a, B = a.rig.by, kit = this.kit, H = this.H, beat = clock * bpm / 60, bl = 60 / bpm;
    a.group.updateMatrixWorld(true); kit.updateMatrixWorld(true);
    // seat the body: pelvis over the stool, the right height above it
    const seat = kit.localToWorld(_s.set(0, .53 + .06 * H / 1.75, -.06)), pel = B.pelvis.getWorldPosition(V());
    a.group.position.x += seat.x - pel.x; a.group.position.y += seat.y - pel.y; a.group.position.z += seat.z - pel.z; a.group.updateMatrixWorld(true);
    const cur = this.bar(Math.floor(beat / 4)), busy = cur.g === 'fill' || cur.g === 'build' ? 1 : cur.g === 'stop' ? -1 : 0;
    // the body leans in and turns towards wherever the hands are going
    const [rp, rn] = this.around('R', beat), [lp, ln] = this.around('L', beat);
    const padX = e => e ? PADS[e.pad].p[0] : 0, want = ((rn ? padX(rn) : padX(rp)) + (ln ? padX(ln) : padX(lp))) * .5;
    this.twist += (-want * .9 - this.twist) * Math.min(1, dt * 6); this.lean += ((busy > 0 ? .22 : busy < 0 ? -.05 : .1) - this.lean) * Math.min(1, dt * 3);
    const qb = (beat % 1), nodK = busy < 0 ? .3 : 1;
    B.spine2.rotation.x += this.lean * .5; B.chest.rotation.x += this.lean * .6; B.chest.rotation.y += this.twist * .5; B.spine2.rotation.y += this.twist * .3;
    B.head.rotation.x += (Math.exp(-qb * 5) * .16 - .04) * nodK + (busy > 0 ? .08 : 0); B.head.rotation.y -= this.twist * .3; B.neck.rotation.x += .05;
    a.group.updateMatrixWorld(true);
    // feet: right on the kick pedal (the heel comes up before each note), left on the hi-hat pedal
    for (const [limb, P, th, sh, ft, side] of [['K', KICK, B.thighR, B.shinR, B.footR, -1], ['F', HATPED, B.thighL, B.shinL, B.footL, 1]]) {
      const [p, n] = this.around(limb, beat); let up = 0;
      if (n) { const gap = Math.max(.25, n.t - (p ? p.t : n.t - 1)), u = 1 - (n.t - beat) / gap; up = u > .55 ? Math.sin((u - .55) / .45 * Math.PI) * .06 : 0; }
      if (p && beat - p.t < .12) up = 0;
      const T = kit.localToWorld(_t.set(P[0], .14 + up, P[2] - .12));
      reach2(th, sh, ft, T); ft.rotation.x += .35 + up * 4;
      if (limb === 'K') { const hit = p && beat - p.t < .4 ? Math.exp(-(beat - p.t) * bl * 30) : 0; this.parts.beater.rotation.x = -.5 + hit * .5 + up * 3; }
    }
    // hands: where the stick tip is now, between the last note and the next, and how high off the head
    for (const [side, p, n] of [['R', rp, rn], ['L', lp, ln]]) {
      const st = this.stick[side]; if (!st) continue;
      const P0 = p ? PADS[p.pad] : PADS.rest, P1 = n ? PADS[n.pad] : P0, t0 = p ? p.t : beat - 1, t1 = n ? n.t : beat + 1;
      const gap = Math.max(.12, t1 - t0), u = Math.max(0, Math.min(1, (beat - t0) / gap)), v1 = n ? n.v : .3, v0 = p ? p.v : .3;
      const idle = busy < 0 || (!n && !p);
      const lift = idle ? 0 : Math.min(.3, .05 + gap * .16) * (.5 + .7 * Math.max(v0, v1)) * (P1.cym ? 1.25 : 1);
      // up fast off the head, hang, down fast onto the next
      const h = idle ? .04 : lift * (u < .3 ? Math.sin(u / .3 * Math.PI / 2) : Math.pow(Math.cos((u - .3) / .7 * Math.PI / 2), 1.6));
      const m = ease(Math.max(0, Math.min(1, (u - .15) / .7))), L0 = P0.p, L1 = P1.p;
      const sp = idle ? PADS.rest.p : [L0[0] + (L1[0] - L0[0]) * m, L0[1] + (L1[1] - L0[1]) * m, L0[2] + (L1[2] - L0[2]) * m];
      const restX = side === 'R' ? -.12 : .12, tip = kit.localToWorld(_t.set(idle ? restX : sp[0], sp[1] + h, sp[2] - (idle ? .05 : 0)));
      // the stick comes in from the drummer's side of the drum, sloping down onto it, steeper when raised
      const pitch = (idle ? .9 : P0.pitch + (P1.pitch - P0.pitch) * m) - h * 2.4, side0 = side === 'R' ? -1 : 1;
      const from = kit.localToWorld(_g.set(side0 * .2, sp[1], -.15)), dir = _d.subVectors(tip, from); dir.y = 0; dir.normalize();
      dir.multiplyScalar(Math.cos(pitch)).add(_x.set(0, -Math.sin(pitch), 0)).normalize();
      const up = B['uarm' + side], fa = B['farm' + side], hd = B['hand' + side];
      for (let it = 0; it < 3; it++) {
        const grip = st.getWorldPosition(_g), Lw = st.userData.len * st.getWorldScale(_w).y, wantGrip = _c.copy(tip).addScaledVector(dir, -Lw);
        const W = hd.getWorldPosition(_w); reach2(up, fa, hd, W.add(wantGrip.sub(grip)));
        const ax = _a.set(0, 1, 0).transformDirection(st.matrixWorld); turnWorld(hd, _q.setFromUnitVectors(ax, dir));
      }
      // the note sounds: cymbals swing, heads give
      if (p && this.hit[side] !== p.t && beat - p.t < .25) { this.hit[side] = p.t; const pt = this.parts[P0.cym || p.pad];
        if (P0.cym && pt) { pt.userData.sw = Math.min(.28, pt.userData.sw + .1 + p.v * .12); pt.userData.ph = 0; } else if (pt && pt.userData.skin) pt.userData.kick = 1; }
    }
    for (const k of ['crashL', 'crashR', 'ride', 'hat']) { const c = this.parts[k]; if (!c) continue; const u = c.userData; u.ph += dt * 13; u.sw *= Math.pow(.18, dt);
      c.rotation.x = u.tilt + Math.sin(u.ph) * u.sw; c.rotation.z = Math.cos(u.ph * .8) * u.sw * .5; }
    for (const k of ['s', '1', '2', 'f']) { const d = this.parts[k]; if (!d || !d.userData.skin) continue; const kq = d.userData.kick || 0; d.userData.skin.scale.y = 1 + kq * 3; d.userData.kick = kq * Math.pow(.001, dt); }
    // the hi-hat closes under the left foot, and opens when the groove calls for it
    const op = rp && rp.pad === 'o' && beat - rp.t < .5 ? .05 : .008; if (this.parts.hatTop) this.parts.hatTop.position.y += (op + .02 - this.parts.hatTop.position.y) * Math.min(1, dt * 20);
  }
}
