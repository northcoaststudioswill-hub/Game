// rig.js (tull) - bones and procedural posing. A pose is {joint:[rx,ry,rz], y, z}: Euler YXZ, radians, on top of rest.
// Facing +z. The right hand is on -x. A blade points along the hand's local +z.
import { clamp } from './state.js';

export const HUMAN = {
  hips: [null, 0, .95, 0], chest: ['hips', 0, .12, 0], head: ['chest', 0, .56, .03],
  armR: ['chest', -.31, .44, 0], foreR: ['armR', 0, -.32, 0], handR: ['foreR', 0, -.30, 0],
  armL: ['chest', .31, .44, 0], foreL: ['armL', 0, -.32, 0], handL: ['foreL', 0, -.30, 0],
  legR: ['hips', -.14, -.02, 0], shinR: ['legR', 0, -.45, 0], legL: ['hips', .14, -.02, 0], shinL: ['legL', 0, -.45, 0],
  capeA: ['chest', 0, .40, -.17], capeB: ['capeA', 0, -.38, -.03], capeC: ['capeB', 0, -.38, -.03],
  reelA: ['chest', -.14, .34, -.36], reelB: ['chest', .14, .34, -.36],
};
export const BEAST = { // skitter: four blade legs, low body, long neck, tail
  hips: [null, 0, .55, 0], chest: ['hips', 0, 0, .28], head: ['chest', 0, .06, .36], jaw: ['head', 0, -.06, .05],
  armR: ['chest', -.2, .04, .1], foreR: ['armR', -.42, .3, .14], armL: ['chest', .2, .04, .1], foreL: ['armL', .42, .3, .14],
  legR: ['hips', -.2, .04, -.16], shinR: ['legR', -.42, .3, -.16], legL: ['hips', .2, .04, -.16], shinL: ['legL', .42, .3, -.16],
  tailA: ['hips', 0, .08, -.3], tailB: ['tailA', 0, .02, -.36], tailC: ['tailB', 0, 0, -.32],
};

const ease = t => t * t * (3 - 2 * t), out = t => 1 - (1 - t) ** 3;
const mix = (a, b, k) => { const o = {}; for (const j of new Set([...Object.keys(a), ...Object.keys(b)])) {
  const x = a[j], y = b[j];
  o[j] = (typeof x === 'number' || typeof y === 'number') ? (x || 0) + ((y || 0) - (x || 0)) * k
    : [0, 1, 2].map(i => (x ? x[i] : 0) + ((y ? y[i] : 0) - (x ? x[i] : 0)) * k); } return o; };

// ---- stances -------------------------------------------------------------
const STANCE = {
  hero: { chest: [.14, -.16, 0], head: [-.05, .16, 0], armR: [-.15, -.25, -.34], foreR: [-.45, 0, 0], handR: [1.25, -.35, 0], armL: [-.35, .1, .3], foreL: [-.85, 0, 0], legR: [.18, -.25, -.1], shinR: [.18, 0, 0], legL: [-.24, .1, .1], shinL: [.22, 0, 0], y: -.05 },
  husk: { chest: [.5, .15, .08], head: [-.25, -.2, .12], armR: [-.3, -.1, -.22], foreR: [-.3, 0, 0], handR: [1.1, 0, 0], armL: [-.55, 0, .12], foreL: [-.35, 0, 0], legR: [-.15, -.2, -.08], shinR: [.4, 0, 0], legL: [-.35, .2, .08], shinL: [.5, 0, 0], y: -.1 },
  pavise: { chest: [.2, -.35, 0], head: [0, .35, 0], armR: [-.3, -.4, -.45], foreR: [-.9, 0, 0], handR: [1.3, -.3, 0], armL: [-1.15, -.35, .15], foreL: [-.75, 0, 0], legR: [.2, -.4, -.14], shinR: [.3, 0, 0], legL: [-.4, .1, .14], shinL: [.42, 0, 0], y: -.1 },
  stitcher: { chest: [.28, 0, 0], head: [-.1, 0, 0], armR: [-.75, -.05, -.18], foreR: [-.7, 0, 0], handR: [1.35, 0, 0], armL: [-.7, .1, .3], foreL: [-1.0, 0, 0], legR: [-.25, -.35, -.2], shinR: [.5, 0, 0], legL: [-.25, .35, .2], shinL: [.5, 0, 0], y: -.1 },
  splicer: { chest: [.42, .12, 0], head: [-.3, -.1, 0], armR: [-.5, -.35, -.4], foreR: [-.75, 0, 0], handR: [1.2, 0, 0], armL: [-.4, .1, .35], foreL: [-.9, 0, 0], legR: [-.2, -.3, -.2], shinR: [.42, 0, 0], legL: [-.3, .3, .2], shinL: [.46, 0, 0], y: -.12 },
  counterweight: { chest: [.2, 0, 0], head: [0, 0, 0], armR: [-.15, 0, -.28], foreR: [-.35, 0, 0], handR: [1.4, 0, 0], armL: [-.15, 0, .28], foreL: [-.35, 0, 0], legR: [-.12, -.15, -.12], shinR: [.24, 0, 0], legL: [-.12, .15, .12], shinL: [.24, 0, 0], y: -.05 },
  skitter: { head: [.1, 0, 0], tailA: [.35, 0, 0], tailB: [.35, 0, 0], tailC: [.3, 0, 0] },
};
// ---- attacks: w = wound up, a = end of strike -----------------------------
const LEG_FWD = { legL: [-.75, .1, .08], shinL: [.7, 0, 0], legR: [.55, -.2, -.1], shinR: [.35, 0, 0] };
const LEG_BACK = { legL: [-.1, .15, .1], shinL: [.35, 0, 0], legR: [-.2, -.35, -.14], shinR: [.65, 0, 0] };
const HIT = {
  swingR: {
    w: { ...LEG_BACK, hips: [0, -.35, 0], chest: [.05, -.95, .05], head: [0, 1.1, 0], armR: [-1.25, -.8, -.2], foreR: [-.6, 0, 0], handR: [.95, -.45, 0], armL: [-.8, .5, .3], foreL: [-1.1, 0, 0], capeA: [.2, .3, 0], y: -.12 },
    a: { ...LEG_FWD, hips: [0, .3, 0], chest: [.3, .75, -.05], head: [0, -.7, 0], armR: [-1.4, .55, 0], foreR: [-.12, 0, 0], handR: [1.45, .15, 0], armL: [.5, .2, .75], foreL: [-.5, 0, 0], capeA: [.9, -.5, 0], capeB: [.3, 0, 0], y: -.2 },
  },
  swingL: {
    w: { ...LEG_BACK, hips: [0, .3, 0], chest: [.15, .85, 0], head: [0, -.8, 0], armR: [-1.35, 1.35, 0], foreR: [-1.0, 0, 0], handR: [1.4, .9, 0], armL: [-.3, .2, .55], foreL: [-.7, 0, 0], capeA: [.3, -.4, 0], y: -.12 },
    a: { ...LEG_FWD, hips: [0, -.3, 0], chest: [.25, -.95, 0], head: [0, .9, 0], armR: [-1.4, -.75, 0], foreR: [-.1, 0, 0], handR: [1.45, -.2, 0], armL: [-.9, 0, .4], foreL: [-1.0, 0, 0], capeA: [.9, .5, 0], capeB: [.3, 0, 0], y: -.2 },
  },
  thrust: {
    w: { ...LEG_BACK, hips: [0, -.4, 0], chest: [.1, -.8, 0], head: [0, 1.1, 0], armR: [.35, -.2, -.45], foreR: [-1.75, 0, 0], handR: [1.45, .35, 0], armL: [-1.3, .2, .1], foreL: [-.3, 0, 0], y: -.2 },
    a: { ...LEG_FWD, hips: [.1, .3, 0], chest: [.5, .65, 0], head: [-.35, -.8, 0], armR: [-1.75, -.35, 0], foreR: [-.05, 0, 0], handR: [1.45, 0, 0], armL: [.7, .2, .5], foreL: [-.3, 0, 0], capeA: [1.1, 0, 0], capeB: [.2, 0, 0], y: -.28, z: .12 },
  },
  overhead: {
    w: { ...LEG_BACK, hips: [-.12, -.15, 0], chest: [-.4, -.2, 0], head: [.25, .2, 0], armR: [-2.75, .15, .1], foreR: [-.95, 0, 0], handR: [.35, 0, 0], armL: [-2.6, -.25, -.1], foreL: [-1.1, 0, 0], capeA: [-.1, 0, 0], y: .02 },
    a: { ...LEG_FWD, hips: [.3, 0, 0], chest: [.85, .1, 0], head: [-.6, 0, 0], armR: [-1.05, .3, .1], foreR: [-.05, 0, 0], handR: [1.25, 0, 0], armL: [-1.05, -.45, -.1], foreL: [-.35, 0, 0], capeA: [1.6, 0, 0], capeB: [.3, 0, 0], y: -.34 },
  },
  sweep: {
    w: { ...LEG_BACK, hips: [0, -.7, 0], chest: [.2, -1.25, .1], head: [-.1, 1.5, 0], armR: [-1.1, -1.1, -.35], foreR: [-.3, 0, 0], handR: [1.1, -.7, 0], armL: [-1.1, .4, .2], foreL: [-1.0, 0, 0], y: -.16 },
    a: { ...LEG_FWD, hips: [0, .8, 0], chest: [.4, 1.0, 0], head: [-.2, -1.0, 0], armR: [-1.3, .6, 0], foreR: [-.05, 0, 0], handR: [1.45, .15, 0], armL: [.6, 0, .8], foreL: [-.3, 0, 0], capeA: [1.0, -.9, 0], y: -.26 },
  },
  slam: {
    w: { hips: [-.15, 0, 0], chest: [-.3, 0, 0], head: [.2, 0, 0], armR: [-2.5, -.3, -.4], foreR: [-.7, 0, 0], handR: [.6, 0, 0], armL: [-2.5, .3, .4], foreL: [-.7, 0, 0], legR: [-1.35, 0, -.1], shinR: [1.3, 0, 0], legL: [.05, 0, .1], shinL: [.05, 0, 0], y: .12 },
    a: { hips: [.25, 0, 0], chest: [.65, 0, 0], head: [-.4, 0, 0], armR: [-.6, -.3, -.5], foreR: [-.2, 0, 0], handR: [1.3, 0, 0], armL: [-.6, .3, .5], foreL: [-.2, 0, 0], legR: [-.8, -.3, -.25], shinR: [1.05, 0, 0], legL: [-.8, .3, .25], shinL: [1.05, 0, 0], y: -.34 },
  },
  lunge: {
    w: { ...LEG_BACK, hips: [.1, -.3, 0], chest: [.65, -.6, 0], head: [-.6, .7, 0], armR: [.8, -.3, -.5], foreR: [-.9, 0, 0], handR: [1.6, 0, 0], armL: [-.6, 0, .4], foreL: [-1.2, 0, 0], y: -.36 },
    a: { hips: [.4, .2, 0], chest: [.5, .4, 0], head: [-.8, -.4, 0], armR: [-2.0, 0, -.1], foreR: [-.1, 0, 0], handR: [1.3, 0, 0], armL: [.9, 0, .5], foreL: [-.3, 0, 0], legL: [-1.1, 0, .1], shinL: [.6, 0, 0], legR: [.9, 0, -.1], shinR: [.3, 0, 0], capeA: [1.2, 0, 0], y: -.25, z: .1 },
  },
  throw: {
    w: { ...LEG_BACK, hips: [0, -.2, 0], chest: [0, -.35, 0], head: [0, .5, 0], armR: [-1.65, .15, 0], foreR: [-.35, 0, 0], handR: [1.7, 0, 0], armL: [-1.5, -.45, 0], foreL: [-.5, 0, 0], y: -.14 },
    a: { ...LEG_BACK, hips: [0, -.1, 0], chest: [-.25, -.2, 0], head: [.1, .3, 0], armR: [-2.1, .1, 0], foreR: [-.65, 0, 0], handR: [1.6, 0, 0], armL: [-1.1, -.2, .2], foreL: [-.7, 0, 0], y: -.05, z: -.12 },
  },
};
const BHIT = { // beasts
  w: { hips: [-.28, 0, 0], chest: [.3, 0, 0], head: [-.35, 0, 0], jaw: [.75, 0, 0], armR: [0, -.5, .25], armL: [0, .5, -.25], legR: [0, .5, .3], legL: [0, -.5, -.3], tailA: [1.1, 0, 0], tailB: [.6, 0, 0], y: -.18, z: -.22 },
  a: { hips: [.12, 0, 0], chest: [-.2, 0, 0], head: [.15, 0, 0], jaw: [.1, 0, 0], armR: [0, 1.0, -.45], armL: [0, -1.0, .45], legR: [0, -.9, -.2], legL: [0, .9, .2], tailA: [-.1, 0, 0], y: .12, z: .3 },
};
const POSE = {
  hurt: { hips: [-.15, .1, 0], chest: [-.5, .35, .1], head: [-.35, -.2, 0], armR: [-.6, -.5, -.8], foreR: [-.5, 0, 0], handR: [1.4, 0, 0], armL: [-.7, .4, .9], foreL: [-.5, 0, 0], legR: [.3, -.2, -.1], shinR: [.25, 0, 0], legL: [-.35, 0, .1], shinL: [.5, 0, 0], y: -.12, z: -.12 },
  stagger: { hips: [.1, 0, 0], chest: [.8, .1, .15], head: [.45, 0, .1], armR: [-.75, 0, -.1], foreR: [-.1, 0, 0], handR: [1.6, 0, 0], armL: [-.8, 0, .1], foreL: [-.1, 0, 0], legR: [-.25, -.2, -.14], shinR: [1.15, 0, 0], legL: [-1.0, .1, .1], shinL: [1.25, 0, 0], y: -.34 },
  rest: { hips: [0, 0, 0], chest: [.35, 0, 0], head: [.3, 0, 0], armR: [-.7, .2, -.1], foreR: [-.6, 0, 0], handR: [1.6, 0, 0], armL: [-.6, -.1, .1], foreL: [-.8, 0, 0], legR: [.05, 0, -.1], shinR: [1.55, 0, 0], legL: [-1.45, .1, .1], shinL: [1.5, 0, 0], capeA: [.1, 0, 0], y: -.46 },
  dead: { hips: [1.45, .25, .1], chest: [.1, .2, 0], head: [.1, .9, 0], armR: [-2.4, 0, -.6], foreR: [-.4, 0, 0], handR: [1.6, 0, 0], armL: [-.4, 0, .9], foreL: [-.7, 0, 0], legR: [.1, 0, -.15], shinR: [.1, 0, 0], legL: [-.35, 0, .2], shinL: [.5, 0, 0], y: -.76, z: .25 },
  tuck: { chest: [.9, 0, 0], head: [.6, 0, 0], armR: [-1.0, .3, 0], foreR: [-1.3, 0, 0], handR: [2.2, 0, 0], armL: [-1.0, -.3, 0], foreL: [-1.4, 0, 0], legR: [-1.9, 0, 0], shinR: [2.1, 0, 0], legL: [-1.7, 0, 0], shinL: [2.0, 0, 0], capeA: [1.0, 0, 0], capeB: [.6, 0, 0], y: -.42 },
  beastDead: { hips: [0, 0, 2.7], chest: [.3, 0, 0], head: [.6, 0, 0], jaw: [.6, 0, 0], armR: [0, .5, -1.1], armL: [0, -.5, 1.1], legR: [0, -.5, -1.1], legL: [0, .5, 1.1], tailA: [-.4, 0, 0], y: -.25 },
};

export class Poser {
  constructor(bones, kind, beast) {
    this.b = bones; this.beast = beast; this.base = STANCE[kind] || STANCE.hero; this.kind = kind; this.phase = Math.random() * 6; this.time = Math.random() * 9;
    this.cur = {}; for (const j in bones) this.cur[j] = [0, 0, 0]; this.cy = 0; this.cz = 0; this.lag = [0, 0, 0]; this.lastYaw = null; this.restY = bones.hips.position.y; this.last = '';
  }
  // s: {anim, style, phase:'wind'|'active'|'rec', k:0..1, speed (m/s), yaw}
  update(s, dt) {
    this.time += dt; const T = this.time, sp = s.speed || 0, base = this.base, k = clamp(s.k || 0, 0, 1);
    let P, rate = 16, spin = 0; const heavy = this.kind === 'counterweight' || this.kind === 'splicer';
    const stride = this.beast ? 5.5 : heavy ? .85 : 2.15; this.phase += sp * dt * stride;
    if (s.anim === 'attack') {
      const H = this.beast ? BHIT : HIT[s.style] || HIT.swingR;
      if (s.phase === 'wind') { P = mix(base, H.w, out(clamp(k * 1.25, 0, 1))); const q = Math.max(0, k - .55) * .05; // tremble before release
        P.chest = P.chest.map((v, i) => v + Math.sin(T * 62 + i * 2) * q); rate = 26; }
      else if (s.phase === 'active') { P = mix(H.w, H.a, out(clamp(k * 1.5, 0, 1))); rate = 60; }
      else { P = mix(H.a, base, ease(clamp((k - .3) / .7, 0, 1))); rate = 20; }
    } else if (s.anim === 'roll') { P = mix(base, POSE.tuck, Math.min(1, Math.sin(Math.min(k, 1) * Math.PI) * 2.2)); spin = ease(clamp(k * 1.12, 0, 1)) * Math.PI * 2; rate = 34; }
    else if (s.anim === 'dead') { const D = this.beast ? POSE.beastDead : POSE.dead; P = k < .4 ? mix(base, this.beast ? D : POSE.stagger, ease(k / .4)) : mix(this.beast ? D : POSE.stagger, D, ease((k - .4) / .6) ** 1.4); rate = 22; }
    else if (s.anim === 'hurt') { P = this.beast ? mix(base, BHIT.w, .6 * (1 - k)) : mix(POSE.hurt, base, ease(k)); rate = 40; }
    else if (s.anim === 'stagger') { P = this.beast ? { ...POSE.beastDead, hips: [.2, 0, .5], y: -.3 } : { ...POSE.stagger }; P.chest = [...(P.chest || [0, 0, 0])]; P.chest[2] += Math.sin(T * 3) * .12; rate = 14; }
    else if (s.anim === 'roar') { P = mix(base, HIT.slam.w, Math.min(1, Math.sin(k * Math.PI) * 1.6)); P.legR = base.legR; P.shinR = base.shinR; P.head = [-.3 + Math.sin(T * 40) * .05, 0, 0]; rate = 12; }
    else if (s.anim === 'rest') { P = POSE.rest; rate = 7; }
    else if (s.anim === 'gather') { const g = (T * 1.7) % 1; P = g < .6 ? mix(HIT.overhead.a, HIT.overhead.w, ease(g / .6) * .8) : mix(HIT.overhead.w, HIT.overhead.a, out((g - .6) / .4)); rate = 26; }
    else P = { ...base };
    if (this.kind === 'pavise' && s.anim === 'attack') { const push = s.style === 'thrust' && s.phase === 'active' ? 1 : 0; P.armL = push ? [-1.6, -.35, .1] : [...base.armL]; P.foreL = push ? [-.25, 0, 0] : [...base.foreL]; P.chest = [P.chest[0], P.chest[1] * .35 - .3 * (1 - push), 0]; }
    // locomotion on top of anything that is not a full-body action
    if (s.anim === 'move' || s.anim === 'idle' || !s.anim) {
      const m = clamp(sp / (heavy ? 2.4 : 4.6), 0, 1.25), ph = this.phase, S = Math.sin(ph), C = Math.cos(ph);
      if (this.beast) {
        const L = (j, a) => { P[j] = [0, Math.sin(ph + a) * .55 * m, -Math.sign(this.b[j].position.x) * -Math.max(0, Math.cos(ph + a)) * .45 * m]; };
        L('armR', 0); L('armL', Math.PI); L('legR', Math.PI); L('legL', 0);
        P.head = [.1 + Math.sin(T * 2.1) * .06, Math.sin(T * .9) * .3 * (1 - m), 0]; P.tailA = [.35 + S * .1, Math.sin(ph * .5) * .3, 0]; P.y = Math.abs(S) * .05 * m; P.jaw = [.15 + .1 * Math.sin(T * 3), 0, 0];
      } else if (m > .03) {
        const A = (.95 - .1 * heavy) * m, bl = (j, r, w = m) => { const o = P[j] || [0, 0, 0]; P[j] = r.map((v, i) => o[i] * (1 - Math.min(1, w)) + v * Math.min(1, w)); };
        const kn = p => .22 + Math.max(0, Math.sin(p)) * 1.35 * Math.min(1, m);
        bl('legR', [-S * A - .15, -.05, -.05]); bl('shinR', [kn(ph + 2.2 + Math.PI), 0, 0]); bl('legL', [S * A - .15, .05, .05]); bl('shinL', [kn(ph + 2.2), 0, 0]);
        const lean = heavy ? .1 : .3 * m; P.chest = [P.chest[0] + lean, P.chest[1] * .5 + S * .22 * m, C * .05]; P.head = [P.head[0] - lean * .7, -S * .15 * m, 0]; P.hips = [0, -S * .16 * m, C * .05 * m];
        if (this.kind === 'hero') { P.armR = [.45 + S * .22, -.35, -.42]; P.foreR = [-.35, 0, 0]; P.handR = [1.9, -.3, 0]; P.armL = [-.2 - S * .75 * m, 0, .22]; P.foreL = [-1.0 + S * .25, 0, 0]; }
        else if (this.kind !== 'pavise' && this.kind !== 'stitcher') { P.armR = [P.armR[0] + S * .5 * m, P.armR[1], P.armR[2]]; P.armL = [P.armL[0] - S * .5 * m, P.armL[1], P.armL[2]]; }
        P.y = (P.y || 0) + Math.abs(C) * (heavy ? .05 : .09) * m - .05 * m;
      } else { const br = Math.sin(T * 1.9); P.chest = [P.chest[0] + br * .035, P.chest[1] + Math.sin(T * .7) * .03, P.chest[2]]; P.armR = [P.armR[0] + br * .03, P.armR[1], P.armR[2] - br * .02]; P.armL = [P.armL[0] + br * .03, P.armL[1], P.armL[2] + br * .02]; P.y = (P.y || 0) + br * .008; P.head = [P.head[0], P.head[1] + Math.sin(T * .55) * .16, P.head[2]]; }
    }
    // cloth and cable drag: follow speed and turning
    if (this.b.capeA) {
      const yaw = s.yaw || 0; let dy = this.lastYaw === null ? 0 : yaw - this.lastYaw; this.lastYaw = yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      const tgt = clamp(sp * .16, 0, .95); this.lag[0] += (tgt - this.lag[0]) * Math.min(1, dt * 7); this.lag[1] += (clamp(-dy / Math.max(dt, .008) * .09, -.8, .8) - this.lag[1]) * Math.min(1, dt * 8);
      const fl = Math.sin(T * 9 + 1) * .07 * Math.min(1, sp / 3) + Math.sin(T * 1.6) * .03, ch = (P.chest ? P.chest[0] : 0) + (P.hips ? P.hips[0] : 0);
      const add = (j, x, y, z) => { const o = P[j] || [0, 0, 0]; P[j] = [o[0] + x, o[1] + y, o[2] + z]; };
      add('capeA', this.lag[0] * .75 + .12 - Math.min(ch, .7) * (s.anim === 'roll' ? 0 : .55) + fl, 0, this.lag[1] * .4); add('capeB', this.lag[0] * .28 + fl * 1.6, 0, this.lag[1] * .5); add('capeC', -this.lag[0] * .18 + Math.sin(T * 9 - .8) * .13 * Math.min(1, sp / 3), 0, this.lag[1] * .5);
    }
    const q = 1 - Math.exp(-rate * dt), cloth = 1 - Math.exp(-13 * dt);
    for (const j in this.b) {
      const c = this.cur[j], t = P[j]; const f = j[0] === 'c' && j[1] === 'a' || j[0] === 't' ? cloth : q;
      for (let i = 0; i < 3; i++) c[i] += ((t ? t[i] : 0) - c[i]) * f;
      this.b[j].rotation.set(c[0] + (j === 'hips' ? spin : 0), c[1], c[2]);
    }
    if (this.b.reelA) { this.b.reelA.rotation.z = T * 2.4; this.b.reelB.rotation.z = T * 3.1; }
    this.cy += ((P.y || 0) - this.cy) * q; this.cz += ((P.z || 0) - this.cz) * q;
    this.b.hips.position.y = this.restY + this.cy; this.b.hips.position.z = this.cz;
  }
}
