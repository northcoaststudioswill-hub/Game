// figures.js: every body in the game. A small 3D rig (forward, side, up in metres) turned to face, projected, and
// covered in painted cloth. Nothing is a sprite, so any pose can face any way.
import { TAU, clamp, lerp, smooth, cloth, CLOTH, mix, rng, noise } from './brush.js';
import { G } from './state.js';
import { YS, ZS } from './ground.js';

const INK = '#120f26', TELL = '#ff2f92';
const M = { // cloth: [colours in full sun, colours in the dark, grain]
  coat: [['#8f86b6', '#b9aed2', '#6d659a', '#a297c4'], ['#2c2a66', '#403c88', '#1c1a48', '#5650a8'], 0],
  lining: [['#5b5482', '#756da0', '#48416c'], ['#100e28', '#1a1738', '#0b0a1e'], 0],
  straw: [['#f3dca4', '#fff2cc', '#d6b06c', '#c1955a'], ['#8d7f9e', '#b3a0b4', '#5f557f', '#d2bcb8'], 1],
  scarf: [['#f4502c', '#ff8052', '#d8341c', '#ff6a3c'], ['#e03c2c', '#ff5a34', '#a82a3a', '#f04a2e'], 0],
  skin: [['#c98f6a', '#e0ab84', '#a87050'], ['#5a3f62', '#745274', '#40304e'], 2],
  wrap: [['#8b7a68', '#a8957e', '#6c5d50'], ['#241f3c', '#352e54', '#18152c'], 1],
  rag: [['#e2d2ae', '#f6ebd0', '#c3ab7f', '#a78f68'], ['#27405e', '#38587a', '#1a2c46', '#4b7290'], 0],
  ragb: [['#b9a27a', '#d2bf98', '#927c58'], ['#1b3350', '#284868', '#122438'], 0],
  bone: [['#fbf2da', '#ffffff', '#dcc9a0', '#c4ab7e'], ['#7f86b4', '#a4abd0', '#5c6292', '#c0c6e2'], 2],
  rust: [['#c26a3c', '#e08a50', '#94482a', '#d8a070'], ['#4a2440', '#6a3450', '#321a34', '#874860'], 2],
  iron: [['#8d9a96', '#b4c0b8', '#66736f', '#d8dccc'], ['#1f3048', '#30465f', '#142236', '#4a6680'], 0],
  stone: [['#d9c6a0', '#efe0c0', '#b39c74', '#94805e'], ['#352f5c', '#4a4278', '#241f44', '#5f5690'], 2],
  glass: [['#a8e6da', '#e8fff8', '#6cc4ba', '#ffffff'], ['#3fb4c4', '#8ff0ee', '#237a98', '#d4fffa'], 0],
  mirror: [['#fff8dc', '#ffffff', '#ffe9a8', '#d8ecec'], ['#9fc4e0', '#d8f0fa', '#6a94bc', '#ffffff'], 0],
  black: [['#4a4258', '#61586e', '#352f44'], ['#0b0a1c', '#15132c', '#070614'], 0],
  gold: [['#f0b848', '#ffe08a', '#c08428', '#fff0b8'], ['#6a4a58', '#9a7060', '#483048', '#c89a70'], 0],
  tag: [['#e8391f', '#ff6a40', '#b82814'], ['#b02838', '#e0402e', '#7c1c38'], 0],
};
const LEVELS = 5, sheets = new Map(), pats = new WeakMap();
function paintOf(ctx, mat, lit, sh) { // lit 0..1 = how square this patch faces the sun; sh 0..1 = how deep in the dark it stands
  const l = Math.round(clamp(lit) * (LEVELS - 1)), s = Math.round(clamp(sh) * 3), id = mat + l + s; let m = pats.get(ctx); if (!m) pats.set(ctx, m = new Map());
  let p = m.get(id); if (p) return p;
  let c = sheets.get(id);
  if (!c) { const [a, b, grain] = M[mat], k = l / (LEVELS - 1), day = a.map((v, i) => mix(mix(b[i % b.length], a[0], .28), k > .6 ? mix(v, '#fff6da', (k - .6) * .9) : v, .12 + k * .95)), night = b.map((v, i) => mix(mix(v, '#080718', .35 - k * .35), b[(i + 1) % b.length], k * .4)); sheets.set(id, c = cloth(day.map((v, i) => mix(v, night[i % night.length], s / 3)), grain, mat.length + l)); }
  p = ctx.createPattern(c, 'repeat'); m.set(id, p); return p;
}
// ---- per-body memory: eased pose, stride, scarf, blade trail ----
const mem = new Map(); let sweep = 0;
export function memory(a) { let m = mem.get(a.id); if (!m) mem.set(a.id, m = { sh: a.shade ? 1 : 0, step: rng(a.seed || 3)() * 9, pose: null, x: a.x, y: a.y, trail: [], rope: null, tell: 0, vx: 0, vy: 0 }); m.seen = G.t; if (++sweep > 4000) { sweep = 0; for (const [k, v] of mem) if (G.t - v.seen > 8) mem.delete(k); } return m; }

export class Rig {
  constructor(ctx, a, m, ox, oy, ppm, sun) {
    this.g = ctx; this.a = a; this.m = m; this.ox = ox; this.oy = oy; this.P = ppm; this.sun = sun; this.c = Math.cos(a.face); this.s = Math.sin(a.face); this.L = []; this.pitch = 0; this.pc = .7; this.lift = 0; this.k = 1; this.sh = m.sh;
    this.solid = a.flash > .35 ? '#fffdf4' : null; this.pale = clamp(a.burn || 0);
  }
  W(f, s, u) { // local metres -> [x, y, z] metres from the feet
    f *= this.k; s *= this.k; u *= this.k; if (this.pitch) { const c = Math.cos(this.pitch), n = Math.sin(this.pitch), v = u - this.pc * this.k; const f2 = f * c + v * n; u = this.pc * this.k - f * n + v * c; f = f2; }
    return [f * this.c - s * this.s, f * this.s + s * this.c, u + this.lift];
  }
  S(w) { return [this.ox + w[0] * this.P, this.oy + (w[1] * YS - w[2] * ZS) * this.P]; }
  B(f, s, u) { return this.W(f, s, u); }
  lit(nx, ny, nz = 0) { return clamp(.42 - (nx * this.sun.x + ny * this.sun.y) * .62 + nz * .16); }
  poly(w, mat, lit, bias = 0, ang = 0) { let d = 0; for (const p of w) d += p[1] + p[2] * .12; this.L.push({ d: d / w.length + bias, p: w.map(q => this.S(q)), mat, lit, ang }); }
  // rings: [[f, s, u, r, squash?]...] revolved: coats, hats, heads, baskets
  lathe(rings, mat, n = 10, o = {}) {
    const pts = rings.map(([f, s, u, r, q = 1], i) => { const row = []; for (let k = 0; k < n; k++) { const t = k / n * TAU, j = o.rag && i === rings.length - 1 ? 1 + (noise(k * 1.7, (this.a.seed || 1) + i) - .5) * o.rag : 1, sway = o.sway && i ? o.sway(t, i / (rings.length - 1)) : 0; row.push(this.W(f + Math.cos(t) * r * q * j, s + Math.sin(t) * r * j, u + sway - (j - 1) * .25)); } return row; });
    for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < n; k++) {
      if (o.open && Math.abs(k + .5 - 0) < o.open) continue; if (o.skip && o.skip(i, k)) continue;
      const k2 = (k + 1) % n, a = pts[i][k], b = pts[i][k2], c = pts[i + 1][k2], d = pts[i + 1][k], t = (k + .5) / n * TAU, nx = Math.cos(t) * this.c - Math.sin(t) * this.s, ny = Math.cos(t) * this.s + Math.sin(t) * this.c;
      this.poly([a, b, c, d], (o.inside && ny < -.1) ? o.inside : mat, this.lit(nx, ny, o.nz || 0) * (o.fold && k % 2 ? .72 : 1), o.bias || 0);
    }
    if (o.cap) this.poly(pts[0], mat, .6, o.bias || 0);
  }
  limb(a, b, ra, rb, mat, bias = 0) { this.L.push({ d: (a[1] + b[1]) / 2 + (a[2] + b[2]) * .06 + bias, limb: [this.S(a), this.S(b)], ra: ra * this.k * this.P, rb: rb * this.k * this.P, mat }); }
  flush() {
    const g = this.g, L = this.L, tell = this.tell || 0; L.sort((p, q) => p.d - q.d); g.lineJoin = 'round'; g.lineCap = 'round';
    const trace = e => { g.beginPath(); if (e.limb) { const [a, b] = e.limb, t = Math.atan2(b[1] - a[1], b[0] - a[0]); g.arc(a[0], a[1], e.ra, t + Math.PI / 2, t + Math.PI * 1.5); g.arc(b[0], b[1], e.rb, t - Math.PI / 2, t + Math.PI / 2); } else e.p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.closePath(); };
    const w = this.P * .034; if (tell > .05) { g.strokeStyle = TELL; g.lineWidth = w * (2 + 3.4 * tell); for (const e of L) { trace(e); g.stroke(); } }
    g.strokeStyle = INK; g.lineWidth = w * 2; for (const e of L) { trace(e); g.stroke(); }
    const ps = this.P / 62, sl = Math.sign(-this.sun.x) || 1;
    for (const e of L) {
      trace(e); g.save();
      if (this.solid) g.fillStyle = this.solid; else g.fillStyle = e.color || paintOf(g, e.mat, e.limb ? .55 : e.lit, this.sh);
      const o = e.limb ? e.limb[0] : e.p[0]; g.translate(o[0], o[1]); if (e.limb) g.rotate(Math.atan2(e.limb[1][1] - o[1], e.limb[1][0] - o[0]) + Math.PI / 2); g.scale(ps, ps); g.fill(); if (!e.limb && !this.solid) { g.strokeStyle = g.fillStyle; g.lineWidth = .9; g.stroke(); } g.restore();
      if (e.limb && !this.solid) { const [a, b] = e.limb; g.lineWidth = Math.max(1, (e.ra + e.rb) * .34); g.strokeStyle = this.sh > .5 ? 'rgba(130,170,235,.35)' : 'rgba(255,248,222,.75)'; const n = (e.ra + e.rb) * .26 * sl; g.beginPath(); g.moveTo(a[0] + n, a[1] - n * .2); g.lineTo(b[0] + n, b[1] - n * .2); g.stroke(); g.lineWidth *= .8; g.strokeStyle = 'rgba(16,10,40,.42)'; g.beginPath(); g.moveTo(a[0] - n * 1.2, a[1]); g.lineTo(b[0] - n * 1.2, b[1]); g.stroke(); }
    }
    this.L = [];
  }
}
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
function ik(a, b, l1, l2, hint) { // where the knee or elbow goes
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.min(Math.hypot(...d), l1 + l2 - .001) || .001, n = norm(d), x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), dot = hint[0] * n[0] + hint[1] * n[1] + hint[2] * n[2], p = norm([hint[0] - n[0] * dot, hint[1] - n[1] * dot, hint[2] - n[2] * dot]);
  return [add(add(a, n, x), p, h), add(a, n, L)];
}
// ---- the pose book. th = where the blade points round the body, el = its pitch, r = arm reach ----
const P0 = { th: .75, el: -.62, r: .42, hu: 1.02, lean: .06, twist: 0, crouch: .03, off: 0, pitch: 0, tuck: 0, lf: .12, ls: -.34, lu: .98, stance: .16 };
function poseFor(a, kind) {
  const p = { ...P0 }, t = a.t || 0, flip = a.combo % 2 ? -1 : 1, big = /heavy|slam|over|chop/.test(a.atk || '');
  if (kind.hunch) { p.lean = kind.hunch; p.crouch = .1; }
  const e = smooth(t), out = 1 - Math.pow(1 - clamp(t), 3);
  if (a.state === 'run') { p.lean += .2; p.th = 1.9; p.el = -.45; p.hu = .95; p.r = .36; }
  else if (a.state === 'windup') {
    if (big) Object.assign(p, { th: 0, el: lerp(.6, 2.35, out), r: .3, hu: 1.62, lean: lerp(.05, -.24, out), crouch: .1 * out, stance: .3, lf: .16, ls: .06, lu: 1.62 });
    else Object.assign(p, { th: flip * lerp(.9, 2.45, out), el: .18, r: .44, hu: 1.2, twist: flip * .75 * out, lean: .1, crouch: .1 * out, stance: .26 });
  } else if (a.state === 'strike') {
    if (big) Object.assign(p, { th: 0, el: lerp(2.35, -.42, out), r: .56, hu: lerp(1.62, .72, out), lean: lerp(-.24, .55, out), crouch: .2, stance: .42, off: .16, lf: .5, ls: .06, lu: lerp(1.6, .8, out) });
    else Object.assign(p, { th: flip * lerp(2.45, -2.1, out), el: lerp(.18, -.1, out), r: .6, hu: 1.08, twist: flip * lerp(.75, -.8, out), lean: .26, crouch: .14, stance: .4, off: .1 });
  } else if (a.state === 'recover') {
    if (big) Object.assign(p, { th: lerp(0, .5, e), el: lerp(-.42, -.62, e), r: .52, hu: lerp(.72, 1, e), lean: lerp(.55, .1, e), crouch: .2 * (1 - e), stance: lerp(.42, .16, e), lf: .4, ls: -.1, lu: .85 });
    else Object.assign(p, { th: lerp(flip * -2.1, .75, e), el: lerp(-.1, -.62, e), hu: 1.05, twist: flip * -.8 * (1 - e), lean: .2 * (1 - e) + .06, stance: lerp(.4, .16, e) });
  } else if (a.state === 'dodge') Object.assign(p, { pitch: t * TAU, tuck: Math.sin(t * Math.PI), crouch: .3 * Math.sin(t * Math.PI), lean: .5, th: 1.6, el: 0, r: .3 });
  else if (a.state === 'stagger') Object.assign(p, { lean: -.42 * (1 - e * .6), twist: .5 * (1 - e), th: 1.5, el: -.9, crouch: .12, lf: -.1, ls: -.55, lu: 1.35, stance: .34 });
  else if (a.state === 'dead') { const q = smooth(t * 1.6); Object.assign(p, { pitch: -1.45 * q, crouch: .12, th: 1.3, el: -.1, ls: -.6, lu: 1.2, tuck: 0 }); }
  else if (a.state === 'heal') Object.assign(p, { lf: .26, ls: -.06, lu: lerp(1.2, 1.56, Math.sin(clamp(t) * Math.PI)), lean: -.1, el: -.9 });
  else if (a.state === 'gather' || a.state === 'rest') Object.assign(p, { crouch: .36, lean: .62, th: .3, el: -.5, lf: .5, ls: -.1, lu: .45 });
  return p;
}
const SNAP = { strike: 60, dodge: 60, windup: 20, recover: 22, dead: 60 };

// ---- weapons ----
function weapon(R, hand, dir, up, type, mat, tell) {
  const at = (a, b) => add(add(hand, dir, a), up, b), metal = tell > .2 ? 'mirror' : mat, k = R.k;
  if (type === 'maul') { R.limb(at(-.35 * k, 0), at(.95 * k, 0), .03, .03, 'wrap', .02); const q = .2 * k; R.poly([at(.78 * k, -q * 1.5), at(1.18 * k, -q * 1.3), at(1.22 * k, q * 1.2), at(.8 * k, q * 1.6)], metal, .8, .06); R.poly([at(.84 * k, -q), at(1.12 * k, -q * .9), at(1.14 * k, q * .7), at(.86 * k, q)], 'stone', .5, .07); return at(1.2 * k, 0); }
  if (type === 'hook') { R.limb(at(-.3 * k, 0), at(.8 * k, 0), .024, .02, 'wrap', .02); R.poly([at(.72 * k, .03), at(1.2 * k, .02), at(1.34 * k, .2 * k), at(1.2 * k, .4 * k), at(.98 * k, .36 * k), at(1.16 * k, .26 * k), at(1.18 * k, .14 * k), at(.74 * k, .1)], metal, .9, .05); return at(1.3 * k, .2 * k); }
  if (type === 'shovel') { R.limb(at(-.5 * k, 0), at(.8 * k, 0), .035, .03, 'wrap', .02); R.poly([at(.7 * k, -.17 * k), at(1.2 * k, -.2 * k), at(1.4 * k, 0), at(1.2 * k, .2 * k), at(.7 * k, .17 * k)], metal, .7, .05); return at(1.35 * k, 0); }
  if (type === 'needle') { R.limb(at(-.2 * k, 0), at(1.7 * k, 0), .035, .008, metal, .04); return at(1.7 * k, 0); }
  // sickle: a long curved leaf of ship glass, bound to a grip
  R.limb(at(-.26 * k, 0), at(.24 * k, 0), .026, .024, 'wrap', .02);
  R.poly([at(.16 * k, -.05 * k), at(.2 * k, .07 * k), at(.62 * k, .1 * k), at(1.0 * k, .02 * k), at(1.3 * k, -.2 * k), at(.98 * k, -.1 * k), at(.6 * k, -.06 * k)], metal, .85, .05);
  R.poly([at(.24 * k, .03 * k), at(.62 * k, .075 * k), at(1.0 * k, .005 * k), at(.62 * k, .02 * k)], 'mirror', 1, .07); return at(1.28 * k, -.18 * k);
}
// ---- people ----
const FOLK = {
  player: { wpn: 'sickle', mat: 'glass' }, peer: { wpn: 'sickle', mat: 'glass' },
  gleaner: { hunch: .42, wpn: 'hook', mat: 'iron', speed: 1 }, glint: { hunch: .05, wpn: 'needle', mat: 'mirror' }, sexton: { hunch: .3, wpn: 'shovel', mat: 'iron' },
  lamplighter: { hunch: .16, wpn: 'hook', mat: 'gold' },
};
function person(R, a, m, dt) {
  const K = FOLK[a.kind] || FOLK.gleaner, tgt = poseFor(a, K); R.k = (a.h || 1.8) / 1.8;
  if (!m.pose) m.pose = { ...tgt }; const p = m.pose, f = 1 - Math.exp(-(SNAP[a.state] || 13) * dt); for (const k in tgt) p[k] = lerp(p[k], tgt[k], f); p.pitch = tgt.pitch; if (a.state === 'strike') Object.assign(p, tgt);
  const clock = G.t + (a.seed || 0), breath = Math.sin(clock * 2.1) * .012, dx = a.x - m.x, dy = a.y - m.y, moved = Math.min(.4, Math.hypot(dx, dy)); m.x = a.x; m.y = a.y; m.step += moved / R.k * 3.6;
  const run = a.state === 'run' ? 1 : 0; m.run = lerp(m.run || 0, run, 1 - Math.exp(-12 * dt)); const st = m.step, q = m.run;
  R.pitch = p.pitch; R.pc = a.state === 'dead' ? .12 : .62;
  const hipU = .9 - p.crouch - p.tuck * .25 + Math.abs(Math.sin(st)) * .05 * q, hipF = p.off - p.lean * .16, hip = [hipF, 0, hipU], cl = Math.sin(p.lean), cu = Math.cos(p.lean), chest = [hipF + cl * .5, 0, hipU + cu * .5 + breath], neck = [hipF + cl * .62, 0, hipU + cu * .62 + breath];
  const tw = p.twist, ct = Math.cos(tw), sn = Math.sin(tw), sho = side => R.B(chest[0] - sn * side * .23, side * ct * .23, chest[2] + .04);
  // legs
  for (const side of [-1, 1]) { const ph = st + (side > 0 ? 0 : Math.PI), ff = lerp(p.off * .5 + side * p.stance * .9, Math.cos(ph) * .42 + .05, q), fu = lerp(0, Math.max(0, Math.sin(ph)) * .24, q) + p.tuck * .35;
    const h = R.B(hip[0], side * .1, hip[2]), ft = R.B(ff, side * (.12 + p.stance * .25), .07 + fu), [kn, end] = ik(h, ft, .46 * R.k, .46 * R.k, add(R.W(1, 0, .4), R.W(0, 0, 0), -1)); R.limb(h, kn, .1, .075, K === FOLK.sexton ? 'stone' : 'wrap', -.01); R.limb(kn, end, .075, .05, 'wrap'); const toe = R.B(ff + .17, side * (.13 + p.stance * .25), .045 + fu * .8); R.limb(end, toe, .06, .045, 'black', .02); }
  // weapon arm
  const hs = K.left ? -1 : 1, cth = Math.cos(p.th), sth = Math.sin(p.th), ce = Math.cos(p.el), se = Math.sin(p.el), hand = [chest[0] * .8 + cth * p.r * Math.max(.25, Math.abs(ce)) + (ce < 0 ? -.05 : 0), sth * p.r + .12 * hs * Math.abs(cth), p.hu - p.crouch];
  const H = R.B(...hand), dirL = [cth * ce, sth * ce, se], upL = [-cth * se, -sth * se, ce], o0 = R.B(0, 0, 0), D = norm(add(R.B(...dirL), o0, -1)), side3 = norm(add(R.B(-sth, cth, 0), o0, -1)), up3 = norm(add(R.B(...upL), o0, -1)), edge = Math.abs(p.el) > .9 ? up3.map(v => -v) : norm(add(side3, up3, .35));
  const tell = a.state === 'windup' ? .35 + .65 * clamp(a.t) : a.state === 'strike' ? .8 * (1 - clamp(a.t)) : 0; R.tell = a.mine || a.kind === 'peer' ? 0 : tell; R.hand = H;
  const S = sho(hs), [el, he] = ik(S, H, .33 * R.k, .33 * R.k, [-.2 * R.c, -.2 * R.s, -1]), type = a.mine ? G.save?.head || 'sickle' : a.head || K.wpn;
  const arm = { player: 'coat', peer: 'coat', gleaner: 'rag', glint: 'black', sexton: 'ragb', lamplighter: 'black' }[a.kind] || 'rag';
  R.limb(S, el, .085, .065, arm, .03); R.limb(el, he, .062, .045, arm === 'coat' ? 'wrap' : arm, .05); R.limb(he, add(he, D, .06), .05, .045, 'black', .06); m.tip = weapon(R, he, D, edge, type, K.mat, R.tell);
  // off arm
  const S2 = sho(-hs), big = Math.abs(p.el) > 1.2 || (a.state === 'strike' && /heavy|slam|over|chop/.test(a.atk || '')), H2 = big ? add(he, D, -.2 * R.k) : R.B(lerp(p.lf + chest[0] * .5, Math.cos(st) * .3 + .1, q * .8), p.ls * hs, p.lu - p.crouch + q * .1), [e2, h2] = ik(S2, H2, .33 * R.k, .33 * R.k, [-.2 * R.c, -.2 * R.s, -1]);
  R.limb(S2, e2, .082, .064, arm); R.limb(e2, h2, .06, .044, arm === 'coat' ? 'wrap' : arm, .01); R.limb(h2, add(h2, [0, 0, -.05]), .048, .04, 'black', .01); R.off = h2;
  DRESS[a.kind] ? DRESS[a.kind](R, a, m, { hip, chest, neck, p, q, st, clock, dt }) : DRESS.gleaner(R, a, m, { hip, chest, neck, p, q, st, clock, dt });
}
const DRESS = {
  player(R, a, m, { hip, chest, neck, p, q, st, clock, dt }) {
    const back = -.16 * q - (a.state === 'strike' ? .12 : 0), sw = (t, i) => Math.sin(clock * 2.3 + t * 2) * .012 * i + Math.sin(st * 2 + t) * .035 * i * q;
    R.lathe([[...chest.slice(0, 2), chest[2] + .1, .13], [chest[0], 0, chest[2] - .02, .235, .8], [lerp(chest[0], hip[0], .7), 0, hip[2] + .16, .19, .85]], 'coat', 10, { bias: .01 });
    R.lathe([[hip[0], 0, hip[2] + .17, .195, .85], [hip[0] + back * .3, 0, hip[2] - .12, .27, .9], [hip[0] + back, 0, Math.max(.2, hip[2] - .52), .38 + q * .05, .95]], 'coat', 12, { sway: sw, rag: .3, fold: true, inside: 'lining', open: 0, skip: (i, k) => i === 1 && (k === 0 || k === 11), bias: -.02 });
    R.lathe([[hip[0], 0, hip[2] + .2, .2, .86], [hip[0], 0, hip[2] + .13, .215, .88]], 'scarf', 10, { bias: .03 });
    R.lathe([[chest[0] - .16, -.02, chest[2] + .02, .02], [chest[0] - .2, -.02, chest[2] - .02, .12], [chest[0] - .22, -.02, chest[2] - .3, .13], [chest[0] - .2, -.02, chest[2] - .36, .02]], 'iron', 8); // water flask on the back
    const hd = [neck[0] + .04 + p.lean * .06, 0, neck[2] + .13]; R.lathe([[hd[0], 0, hd[2] + .1, .05], [hd[0], 0, hd[2] + .03, .11], [hd[0] + .01, 0, hd[2] - .06, .1], [hd[0] + .02, 0, hd[2] - .13, .05]], 'black', 9, { bias: .02 });
    const E = R.B(hd[0] + .12, 0, hd[2] - .01), el = R.B(hd[0] + .105, -.05, hd[2]), er = R.B(hd[0] + .105, .05, hd[2]); if (R.c * 0 + R.s > -.35) R.poly([el, E, er, add(er, [0, 0, -.03]), add(E, [0, 0, -.035]), add(el, [0, 0, -.03])], 'glass', 1, .16);
    const hz = hd[2] + .035, tilt = p.lean * .1; R.lathe([[hd[0] - .03, 0, hz + .27, .015], [hd[0] - .02, 0, hz + .16, .15], [hd[0], 0, hz + .02 - tilt * 0, .56]], 'straw', 14, { rag: .16, nz: 1.6, inside: null, bias: .1 });
    R.lathe([[neck[0], 0, neck[2] + .1, .12], [neck[0] + .02, 0, neck[2] + .02, .17], [neck[0], 0, neck[2] - .06, .15]], 'scarf', 9, { bias: .06 });
    rope(R, a, m, R.B(neck[0] - .12, -.1, neck[2] + .02), 'scarf', 9, .16, .13, dt);
  },
  gleaner(R, a, m, { hip, chest, neck, p, q, st, clock, dt }) {
    const sw = (t, i) => Math.sin(clock * 2 + t * 3) * .015 * i + Math.sin(st * 2 + t) * .04 * i * q;
    R.lathe([[chest[0], 0, chest[2] + .13, .12], [chest[0] - .03, 0, chest[2], .27, .9], [hip[0], 0, hip[2] + .12, .2, .9]], 'rag', 10); R.lathe([[hip[0], 0, hip[2] + .14, .21], [hip[0] - .06 * q, 0, hip[2] - .16, .28], [hip[0] - .14 * q, 0, .3, .33]], 'ragb', 11, { sway: sw, rag: .7, fold: true, bias: -.02 });
    R.lathe([[chest[0] - .26, 0, chest[2] + .26, .22], [chest[0] - .3, 0, chest[2] + .02, .2], [chest[0] - .28, 0, chest[2] - .2, .13]], 'straw', 9, { inside: 'black' }); // basket of other people's glass
    for (let i = 0; i < 6; i++) { const t = i * 1.9 + (a.seed || 0), b = R.B(chest[0] - .28 + Math.cos(t) * .1, Math.sin(t) * .12, chest[2] + .16), e = R.B(chest[0] - .36 + Math.cos(t) * .22, Math.sin(t) * .24, chest[2] + .46 + (i % 3) * .1); R.poly([add(b, [-.05, 0, 0]), e, add(b, [.05, 0, 0])], 'glass', .5 + (i % 3) * .25, -.03); }
    const hd = [neck[0] + .1, 0, neck[2] + .08]; R.lathe([[hd[0] - .06, 0, hd[2] + .17, .04], [hd[0] - .04, 0, hd[2] + .07, .15], [hd[0] - .03, 0, hd[2] - .06, .17], [hd[0] - .08, 0, hd[2] - .16, .2]], 'rag', 9, { rag: .3 });
    R.limb(R.B(hd[0] + .06, 0, hd[2] + .02), R.B(hd[0] + .46, 0, hd[2] - .17), .1, .018, 'bone', .12); for (const s of [-1, 1]) { const e = R.B(hd[0] + .12, s * .075, hd[2] + .05); R.limb(e, add(e, [0, 0, .001]), .036, .036, 'gold', .2); }
  },
  glint(R, a, m, { hip, chest, neck, q, st, clock }) {
    const sw = (t, i) => Math.sin(clock * 1.6 + t * 2) * .02 * i;
    R.lathe([[chest[0], 0, chest[2] + .1, .09], [chest[0], 0, chest[2] - .05, .19], [hip[0], 0, hip[2] + .1, .13], [hip[0] - .1 * q, 0, .1, .3]], 'black', 11, { sway: sw, rag: .5, fold: true }); R.lathe([[chest[0], 0, chest[2] + .14, .12], [chest[0] - .04, 0, chest[2] - .02, .3], [chest[0] - .1, 0, chest[2] - .2, .34]], 'ragb', 10, { rag: .5, bias: .02 });
    R.limb(R.B(...neck), R.B(neck[0] + .05, 0, neck[2] + .2), .05, .04, 'iron', .02); const c = [neck[0] + .1, 0, neck[2] + .4], pts = r => { const o = []; for (let i = 0; i < 14; i++) { const t = i / 14 * TAU; o.push(R.B(c[0] + Math.sin(t) * r * .25, Math.cos(t) * r, c[2] + Math.sin(t) * r)); } return o; };
    R.poly(pts(.33), 'gold', .5, .02); R.poly(pts(.27), R.s > -.2 ? 'mirror' : 'iron', .95, R.s > -.2 ? .05 : .01); if (R.s > -.2) R.poly(pts(.27).slice(2, 7), 'glass', 1, .07); R.glow = R.B(...c);
  },
  sexton(R, a, m, { hip, chest, neck, q, st, clock }) {
    const sw = (t, i) => Math.sin(st * 2 + t) * .03 * i * q;
    R.lathe([[chest[0], 0, chest[2] + .16, .2], [chest[0] - .04, 0, chest[2] + .02, .36, .85], [hip[0], 0, hip[2] + .1, .28, .9]], 'ragb', 11); R.lathe([[hip[0], 0, hip[2] + .12, .3], [hip[0], 0, hip[2] - .2, .34], [hip[0] - .08 * q, 0, .26, .38]], 'rag', 12, { sway: sw, rag: .5, fold: true, bias: -.02 }); R.lathe([[hip[0], 0, hip[2] + .16, .3], [hip[0], 0, hip[2] + .06, .32]], 'rust', 10, { bias: .03 });
    for (const s of [-1, 1]) R.lathe([[chest[0], s * .3, chest[2] + .2, .05], [chest[0], s * .33, chest[2] + .1, .17], [chest[0], s * .36, chest[2] - .06, .19]], 'stone', 8, { bias: .04 });
    const hd = [neck[0] + .1, 0, neck[2] + .04]; R.lathe([[hd[0], 0, hd[2] + .2, .07], [hd[0], 0, hd[2] + .08, .15], [hd[0] + .02, 0, hd[2] - .1, .13]], 'iron', 8, { bias: .06 }); const e1 = R.B(hd[0] + .15, -.08, hd[2] + .06), e2 = R.B(hd[0] + .15, .08, hd[2] + .06); if (R.s > -.3) R.poly([e1, e2, add(e2, [0, 0, -.04]), add(e1, [0, 0, -.04])], 'gold', 1, .2);
    if (!a.noslab) { const f = chest[0] - .34, z = chest[2], q1 = [[-.62, -.55], [.62, -.55], [.62, .72], [.44, .95], [-.5, .9], [-.62, .62]], A = q1.map(([s, u]) => R.B(f - u * .12, s, z + u)), B2 = q1.map(([s, u]) => R.B(f - .18 - u * .12, s, z + u)); for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; R.poly([A[i], A[j], B2[j], B2[i]], 'stone', i > 1 && i < 5 ? .9 : .3, 0); } R.poly(R.s > 0 ? A : B2, 'stone', R.lit(R.s > 0 ? R.c : -R.c, R.s > 0 ? R.s : -R.s), R.s > 0 ? -.05 : .06); }
  },
  lamplighter(R, a, m, { hip, chest, neck, q, st, clock, dt }) {
    const sw = (t, i) => Math.sin(clock * 1.4 + t * 2) * .02 * i;
    R.lathe([[chest[0], 0, chest[2] + .14, .1], [chest[0], 0, chest[2], .25], [hip[0], 0, hip[2] + .1, .18], [hip[0] - .05, 0, hip[2] - .3, .3], [hip[0] - .14 * q, 0, .04, .46]], 'black', 14, { sway: sw, rag: .35, fold: true }); R.lathe([[chest[0], 0, chest[2] + .18, .14], [chest[0] - .03, 0, chest[2] + .04, .33], [chest[0] - .08, 0, chest[2] - .16, .37]], 'rust', 12, { rag: .4, bias: .02 });
    const hd = [neck[0] + .05, 0, neck[2] + .16]; R.lathe([[hd[0], 0, hd[2] + .3, .015], [hd[0], 0, hd[2] + .16, .1], [hd[0], 0, hd[2] - .1, .12], [hd[0], 0, hd[2] - .14, .08]], 'gold', 6, { bias: .05 }); R.lathe([[hd[0], 0, hd[2] + .1, .105], [hd[0], 0, hd[2] - .06, .125]], 'mirror', 6, { bias: .07 }); R.glow = R.B(...hd);
    if (!a.mirrorBroken) { const o = R.off, up = 1.05, c = add(o, [0, 0, up * .8]); R.limb(add(o, [0, 0, -.7]), c, .03, .03, 'gold', .03); const pts = r => { const l = []; for (let i = 0; i < 16; i++) { const t = i / 16 * TAU; l.push([c[0] - R.s * Math.cos(t) * r + R.c * Math.sin(t) * r * .2, c[1] + R.c * Math.cos(t) * r + R.s * Math.sin(t) * r * .2, c[2] + .5 + Math.sin(t) * r]); } return l; }; R.poly(pts(.72), 'gold', .7, .05); R.poly(pts(.62), 'mirror', 1, .08); R.poly(pts(.62).slice(2, 8), 'glass', 1, .1); R.mirror = [c[0], c[1], c[2] + .5]; }
  },
};
DRESS.peer = DRESS.player;
function rope(R, a, m, root, mat, n, seg, w, dt) { // trailing cloth with its own weight, kept in world metres
  const X = a.x + root[0], Y = a.y + root[1], Z = root[2]; if (!m.rope || Math.hypot(m.rope[0].x - X, m.rope[0].y - Y) > 3) m.rope = Array.from({ length: n }, (_, i) => ({ x: X - R.c * i * seg, y: Y - R.s * i * seg, z: Z - i * seg * .5, px: X - R.c * i * seg, py: Y - R.s * i * seg, pz: Z - i * seg * .5 }));
  const r = m.rope; r[0].x = X; r[0].y = Y; r[0].z = Z; const h = Math.min(dt, .033); for (let i = 1; i < n; i++) { const p = r[i], vx = (p.x - p.px) * .92, vy = (p.y - p.py) * .92, vz = (p.z - p.pz) * .92; p.px = p.x; p.py = p.y; p.pz = p.z; const wv = Math.sin(G.t * 3 + i * .9) * 1.6; p.x += vx + (R.sun.x * 1.2 + wv * .5 - R.c * .8) * h * h * 6; p.y += vy + (R.sun.y * 1.2 + wv * .5 - R.s * .8) * h * h * 6; p.z = Math.max(.06, p.z + vz - 5 * h * h * 2); }
  for (let k = 0; k < 3; k++) for (let i = 1; i < n; i++) { const p = r[i - 1], q = r[i], d = [q.x - p.x, q.y - p.y, q.z - p.z], l = Math.hypot(...d) || .01, e = (l - seg) / l * (i === 1 ? 1 : .5); q.x -= d[0] * e; q.y -= d[1] * e; q.z -= d[2] * e; if (i > 1) { p.x += d[0] * e; p.y += d[1] * e; p.z += d[2] * e; } }
  for (let i = 0; i < n - 1; i++) { const p = r[i], q = r[i + 1], v = [p.x - a.x, p.y - a.y, p.z - R.lift], u = [q.x - a.x, q.y - a.y, q.z - R.lift], a0 = w * (1 - i * .03), a1 = w * (1 - (i + 1) * .03); R.poly([add(v, [0, 0, a0]), add(u, [0, 0, a1 * (i === n - 2 ? .4 : 1)]), add(u, [0, 0, -a1]), add(v, [0, 0, -a0])], mat, .35 + .5 * Math.abs(Math.sin(i * 1.3 + G.t * 2)), .02); }
}
function tick(R, a, m, dt) {
  const k = R.k = (a.h || .7) / .7, d = Math.min(.3, Math.hypot(a.x - m.x, a.y - m.y)); m.x = a.x; m.y = a.y; m.step += d * 9; const w = a.state === 'windup' ? a.t : 0, st = a.state === 'strike' ? 1 : 0, u = .34 - w * .14 + st * .22, dead = a.state === 'dead'; R.tell = w ? .3 + w * .7 : st * .7; if (dead) { R.pitch = Math.PI * smooth(a.t * 2); R.pc = .2; }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const ph = m.step + i * 2.1 + (s > 0 ? Math.PI : 0), f = .22 - i * .22, foot = R.B(f * 1.8 + Math.cos(ph) * .1 * (dead ? 0 : 1), s * .5, Math.max(0, Math.sin(ph)) * .1 * (d > .001 ? 1 : 0)), kn = R.B(f * 1.4, s * .34, u + .24), h = R.B(f, s * .12, u); R.limb(h, kn, .045, .035, 'rust'); R.limb(kn, foot, .035, .012, 'bone'); }
  R.lathe([[-.2, 0, u + .3, .05], [-.24, 0, u + .2, .22], [-.26, 0, u + .02, .26], [-.24, 0, u - .1, .12]], 'glass', 9, { bias: .01 }); R.lathe([[.08, 0, u + .17, .06], [.08, 0, u + .06, .17], [.08, 0, u - .06, .1]], 'rust', 8, { bias: .03 }); for (const s of [-1, 1]) R.limb(R.B(.22, s * .06, u + .02), R.B(.46 + st * .16, s * (.12 - w * .06), u - .1), .035, .01, 'bone', .06); const e = R.B(.24, 0, u + .08); R.limb(e, add(e, [0, 0, .001]), .04, .04, 'gold', .1);
}
function parasol(R, a, m, dt) { // a walker the height of a house, under the canopy that is its arena's only shade
  const H = a.h || 5, d = Math.min(.5, Math.hypot(a.x - m.x, a.y - m.y)); m.x = a.x; m.y = a.y; m.step += d * 1.5; R.k = H / 5; const st = m.step, wu = a.state === 'windup' ? smooth(a.t) : 0, sk = a.state === 'strike' ? 1 - Math.pow(1 - a.t, 3) : 0, dn = a.state === 'dead' ? smooth(a.t) : a.state === 'stagger' ? .55 : 0, cr = dn * 2 + wu * .35, u = 2.55 - cr + Math.sin(G.t * 1.3) * .05; R.tell = wu ? .3 + .7 * wu : sk * .6 * (1 - a.t);
  for (let i = 0; i < 4; i++) { const t = Math.PI / 4 + i * Math.PI / 2, ph = st + (i % 2) * Math.PI, lift = Math.max(0, Math.sin(ph)) * .5 * Math.min(1, d * 30), f = R.B(Math.cos(t) * 1.45 + Math.cos(ph) * .25, Math.sin(t) * 1.45, lift), h = R.B(Math.cos(t) * .3, Math.sin(t) * .3, u + .1), kn = R.B(Math.cos(t) * 1.25, Math.sin(t) * 1.25, u + .75 - cr * .2); R.limb(h, kn, .12, .08, 'rust'); R.limb(kn, f, .085, .035, 'iron'); const q = R.B(Math.cos(t) * 1.25, Math.sin(t) * 1.25, u + .75 - cr * .2); R.limb(q, add(q, [0, 0, .001]), .13, .13, 'bone', .02); }
  const sw = (t, i) => Math.sin(G.t * 1.5 + t * 3) * .05 * i; R.lathe([[0, 0, u + .75, .2], [0, 0, u + .45, .48], [0, 0, u, .36], [0, 0, u - .5, .5], [0, 0, u - 1.15, .42]], 'rag', 13, { sway: sw, rag: .7, fold: true }); R.lathe([[0, 0, u + .5, .5], [0, 0, u + .3, .47]], 'tag', 11, { bias: .04 });
  const fold = a.folded ? 1 : 0; m.fold = lerp(m.fold || 0, fold, 1 - Math.exp(-3 * dt)); const top = u + 2.2, r = lerp(a.canopy || 3.2, .5, m.fold) / R.k, dp = lerp(.55, 1.9, m.fold); R.limb(R.B(0, 0, u + .7), R.B(0, 0, top), .08, .05, 'iron');
  R.lathe([[0, 0, top + .1, .06], [0, 0, top - dp * .3, r * .5], [0, 0, top - dp, r]], 'scarf', 16, { rag: .22, fold: true, nz: 1.2, bias: 1.2, skip: (i, k) => i === 1 && (k * 7 + 3) % 16 === 2, sway: (t, i) => Math.sin(G.t * 1.1 + t * 2) * .06 * i });
  const hd = R.B(.42, 0, u + .92); R.lathe([[.36, 0, u + 1.12, .1], [.4, 0, u + .95, .2], [.44, 0, u + .72, .12]], 'bone', 9, { bias: .08 }); for (const s of [-1, 0, 1]) { const e = R.B(.6, s * .1, u + .95); if (R.s > -.4) R.limb(e, add(e, [0, 0, .001]), .035, .035, 'gold', .2); } R.glow = hd;
  const th = a.state === 'windup' ? lerp(.4, 2.2, wu) : a.state === 'strike' ? lerp(2.2, -1.6, sk) : .5, S = R.B(.2, .4, u + .5), Hn = R.B(Math.cos(th) * 1.1, Math.sin(th) * 1.1, u - .3 - sk * .9), [el, he] = ik(S, Hn, .8 * R.k, .8 * R.k, [0, 0, 1]); R.limb(S, el, .09, .07, 'iron', .1); R.limb(el, he, .07, .05, 'iron', .12); const D = norm(add(R.B(Math.cos(th), Math.sin(th), -.35), R.B(0, 0, 0), -1)); m.tip = weapon(R, he, D, [0, 0, 1], 'needle', 'mirror', R.tell);
}
// draw one body. Returns nothing; leaves the blade tip in memory for the trail.
export function drawFigure(ctx, a, ppm, project, sun, dt) {
  const m = memory(a), [ox, oy] = project(a.x, a.y, 0); m.sh = lerp(m.sh, a.shade === false ? 0 : 1, 1 - Math.exp(-9 * dt)); const R = new Rig(ctx, a, m, ox, oy, ppm, sun);
  if (a.kind === 'tick') tick(R, a, m, dt); else if (a.kind === 'parasol') parasol(R, a, m, dt); else person(R, a, m, dt);
  if (a.debt) { const b = R.B(-.05, .16, (a.h || 1.8) / 1.8 / R.k * 1.15); R.poly([b, add(b, [.16, .02, -.02]), add(b, [.15, .02, -.42]), add(b, [-.01, 0, -.38])], 'tag', .9, .5); }
  R.flush(); m.tipW = m.tip ? [a.x + m.tip[0], a.y + m.tip[1], m.tip[2]] : null; m.handW = R.hand ? [a.x + R.hand[0], a.y + R.hand[1], R.hand[2]] : null; m.glow = R.glow ? [a.x + R.glow[0], a.y + R.glow[1], R.glow[2]] : null; return m;
}
