// figures.js: every body in the game. A small 3D rig (forward, side, up in metres) turned to face, projected, and
// skinned in painted foil, film and scorched steel. Nothing is a sprite, so any pose can face any way.
import { TAU, clamp, lerp, smooth, cloth, CLOTH, mix, rng, noise } from './brush.js';
import { G } from './state.js';
import { YS, ZS } from './ground.js';
import { limbSprite } from './flesh.js';

const INK = '#120f26', TELL = '#ff2f92';
const M = { // material: [colours in full sun, colours in the dark, grain]
  foil: [['#dfe6e4', '#ffffff', '#aebcc0', '#ffeec2', '#c9d6d8'], ['#6c7cc0', '#9db2ea', '#46549a', '#c4d6fa', '#5a68ac'], 2], // reflective survey suit
  under: [['#56607a', '#6f7a92', '#3e465e'], ['#1c2250', '#2b3470', '#121638'], 0], // pressure layer
  strap: [['#f4502c', '#ff8052', '#d8341c', '#ff6a3c'], ['#ea402c', '#ff6238', '#b02c36', '#f8502e'], 0], // vermilion: yours
  visor: [['#1f8ea0', '#6fe6e4', '#0f5468'], ['#34bccc', '#9ff8f4', '#177c96'], 0],
  kapton: [['#f0b040', '#ffe494', '#c07c24', '#fff6d0'], ['#8a6478', '#c0948a', '#5a4468', '#ecc49c'], 2], // gold sun film
  black: [['#454052', '#5e5a6c', '#302c40'], ['#100f28', '#1e1d40', '#090818'], 0],
  steel: [['#a4b0ac', '#ccd6cc', '#7a8884', '#eef0e0'], ['#2c4262', '#44608a', '#1c2e4a', '#6888ac'], 0],
  scorch: [['#c8743c', '#e89a54', '#8a4426', '#5a3028', '#d8a878'], ['#5a2c4a', '#7e3f58', '#3a1c3a', '#241430', '#985468'], 2], // burnt hazard paint
  char: [['#6e5850', '#8a7060', '#4c3a3a'], ['#231c3a', '#342a50', '#151026'], 0],
  hazard: [['#f2c230', '#ffdc58', '#c89414'], ['#a87e44', '#d0a050', '#74564a'], 0],
  comp: [['#f2e8d0', '#ffffff', '#d2c4a2', '#b8c4bc'], ['#6e76a8', '#949cca', '#4c5486', '#b4bce0'], 0], // pale composite
  cell: [['#1e3c78', '#2f5ea8', '#142a5a', '#5a90cc'], ['#101a48', '#1a2a66', '#0a1030', '#2e4c90'], 0], // solar cell
  glass: [['#a8e6da', '#e8fff8', '#6cc4ba', '#ffffff'], ['#3fb4c4', '#8ff0ee', '#237a98', '#d4fffa'], 0],
  mirror: [['#fff8dc', '#ffffff', '#ffe9a8', '#d8ecec'], ['#9fc4e0', '#d8f0fa', '#6a94bc', '#ffffff'], 0],
  chitin: [['#7a4a6a', '#a06888', '#583250'], ['#4a2c6c', '#6c4694', '#301c4c'], 2],
  tag: [['#e8391f', '#ff6a40', '#b82814'], ['#d0342e', '#f04a30', '#8c2038'], 0],
};
const TEX = { foil: 1, under: 1, kapton: 2, scorch: 3, hazard: 3, chitin: 3 };
const GLOW = { amber: '#ffb52e', cyan: '#a6fbff', white: '#fffdf0', hot: '#ff7a1e', mag: '#ff2f92', green: '#b8ff6a' };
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
  ball(w, r, mat, bias = 0) { this.limb(w, [w[0], w[1], w[2] + .0001], r, r, mat, bias); }
  led(w, r, color, bias = .2) { this.L.push({ d: w[1] + w[2] * .12 + bias, limb: [this.S(w), this.S([w[0] + .001, w[1], w[2]])], ra: r * this.k * this.P, rb: r * this.k * this.P, color: GLOW[color] || color, lamp: 1 }); }
  poly(w, mat, lit, bias = 0, ang = 0) { let d = 0; for (const p of w) d += p[1] + p[2] * .12; this.L.push({ d: d / w.length + bias, p: w.map(q => this.S(q)), mat, lit, ang, color: GLOW[mat] }); }
  // rings: [[f, s, u, r, squash?]...] revolved: torsos, helmets, tanks, canopies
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
    const sub = e => { if (e.limb) { const [a, b] = e.limb, t = Math.atan2(b[1] - a[1], b[0] - a[0]); g.moveTo(a[0] + Math.cos(t + Math.PI / 2) * e.ra, a[1] + Math.sin(t + Math.PI / 2) * e.ra); g.arc(a[0], a[1], e.ra, t + Math.PI / 2, t + Math.PI * 1.5); g.arc(b[0], b[1], e.rb, t - Math.PI / 2, t + Math.PI / 2); } else e.p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.closePath(); }, trace = e => { g.beginPath(); sub(e); }, rim = all => { g.beginPath(); for (const e of L) if (!e.bare && (all || !e.limb || e.color)) sub(e); g.stroke(); }; // the whole outline is one path: one stroke, not a hundred
    const w = this.P * .024, ed = this.a.edge || 0; if (ed > .03 && tell <= .05) { g.strokeStyle = this.a.edgeTo ? '#7ff0f4' : '#ffb52e'; g.globalAlpha = Math.min(1, ed * 1.6); g.lineWidth = w * (2 + 7 * ed); rim(true); g.globalAlpha = 1; }
    if (tell > .05) { g.strokeStyle = TELL; g.lineWidth = w * (2 + 5 * tell); rim(true); }
    g.strokeStyle = INK; g.lineWidth = w * 2; if (!this.bareRim) rim(!!this.solid);
    const ps = this.P / 62, sl = Math.sign(-this.sun.x) || 1;
    for (const e of L) {
      if (e.limb && !this.solid && !e.color) { limbSprite(g, e.mat, M[e.mat][0], M[e.mat][1], TEX[e.mat] || 0, this.sh, this.sun, e.limb[0], e.limb[1], e.ra, e.rb); continue; }
      if (e.limb) trace(e); else { let x = 0, y = 0; for (const q of e.p) { x += q[0]; y += q[1]; } x /= e.p.length; y /= e.p.length; g.beginPath(); e.p.forEach((q, i) => { const dx = q[0] - x, dy = q[1] - y, k = 1 + .7 / (Math.abs(dx) + Math.abs(dy) + .7); g[i ? 'lineTo' : 'moveTo'](x + dx * k, y + dy * k); }); g.closePath(); } // grown a hair, so neighbours close without a seam
      if (e.color && !this.solid) { g.fillStyle = e.color; g.fill(); continue; } g.save();
      if (this.solid && !(this.holo && e.lamp)) g.fillStyle = this.solid; else g.fillStyle = e.color || paintOf(g, e.mat, e.limb ? .55 : e.lit, e.sh ?? this.sh);
      const o = e.limb ? e.limb[0] : e.p[0]; g.translate(o[0], o[1]); if (e.limb) g.rotate(Math.atan2(e.limb[1][1] - o[1], e.limb[1][0] - o[0]) + Math.PI / 2); g.scale(ps, ps); g.fill(); g.restore();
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
const P0 = { th: .75, el: -.62, r: .42, hu: 1.02, lean: .06, twist: 0, crouch: .03, off: 0, pitch: 0, tuck: 0, lf: .12, ls: -.34, lu: .98, stance: .16, da: 0, gp: -.2 };
const OVER = /heavy|slam|slab|bloom/, THRUST = /snag|stab|lance|jab|throw|volley|shards|sear|shove/, SPIN = /twirl/;
const styleOf = a => a.kind === 'player' || a.kind === 'peer' ? (a.atk === 'heavy' ? ((a.mine ? G.save?.head : a.head) === 'maul' ? 'over' : 'drag') : a.combo === 2 ? 'over' : 'wide') : OVER.test(a.atk) ? 'over' : THRUST.test(a.atk) ? 'thrust' : SPIN.test(a.atk) ? 'spin' : 'wide';
function poseFor(a, kind) {
  const p = { ...P0 }, t = a.t || 0, flip = (a.combo === 1 || /2$/.test(a.atk || '')) ? -1 : 1, how = styleOf(a); p.spin = 0;
  if (kind.hunch) { p.lean = kind.hunch; p.crouch = .1; }
  if (kind.carry) Object.assign(p, { th: 1.35, r: .26, hu: .93, aim: 1, da: -.85, el: .2, both: 1, gp: .36, stance: .3, crouch: .05, twist: .3 });
  const e = smooth(t), out = 1 - Math.pow(1 - clamp(t), 3);
  if (a.state === 'run') { p.lean += .2; if (kind.carry) { p.el = .42; p.da = -.6; p.hu = 1; } else { p.th = 1.9; p.el = -.45; p.hu = .95; p.r = .36; } }
  if (kind.carry && a.state !== 'idle' && a.state !== 'run') Object.assign(p, { aim: 0, both: 0, gp: -.2, da: 0, twist: 0 });
  if (a.state === 'windup') {
    if (how === 'over') Object.assign(p, { th: 0, el: lerp(.6, 2.35, out), r: .3, hu: 1.62, lean: lerp(.05, -.24, out), crouch: .1 * out, stance: .3, lf: .16, ls: .06, lu: 1.62 });
    else if (how === 'drag') Object.assign(p, { th: lerp(1.2, 2.75, out), el: -.12, r: .46, hu: .98, twist: .95 * out, lean: -.16 * out, crouch: .2 * out, stance: .46, off: -.14 * out, both: 1 });
    else if (how === 'thrust') Object.assign(p, { th: lerp(.8, 2.7, out), el: 0, r: .4, hu: 1.18, aim: 1, twist: .9 * out, lean: -.12 * out, crouch: .2 * out, stance: .4, lf: .5, ls: -.12, lu: 1.25 });
    else Object.assign(p, { th: flip * lerp(.9, 2.45, out), el: .18, r: .44, hu: 1.2, twist: flip * .75 * out, lean: .1, crouch: .1 * out, stance: .26 });
  } else if (a.state === 'strike') {
    if (how === 'over') Object.assign(p, { th: 0, el: lerp(2.35, -.42, out), r: .56, hu: lerp(1.62, .72, out), lean: lerp(-.24, .55, out), crouch: .2, stance: .42, off: .16, lf: .5, ls: .06, lu: lerp(1.6, .8, out) });
    else if (how === 'drag') Object.assign(p, { th: lerp(2.75, -1.9, out), el: lerp(-.12, .3, out), r: .66, hu: lerp(.98, 1.25, out), twist: lerp(.95, -1, out), lean: .34, crouch: .2 * (1 - out), stance: .5, off: .22, both: 1 });
    else if (how === 'thrust') Object.assign(p, { th: lerp(2.7, .08, out), el: 0, r: lerp(.4, .74, out), hu: 1.12, aim: 1, twist: lerp(.9, -.5, out), lean: .34, crouch: .16, stance: .5, off: .22, lf: -.1, ls: -.4, lu: 1 });
    else Object.assign(p, { th: flip * lerp(2.45, -2.1, out), el: lerp(.18, -.1, out), r: .6, hu: 1.08, twist: flip * lerp(.75, -.8, out), lean: .26, crouch: .14, stance: .4, off: .1, spin: how === 'spin' ? -TAU * out : 0 });
  } else if (a.state === 'recover') {
    if (how === 'over') Object.assign(p, { th: lerp(0, .5, e), el: lerp(-.42, -.62, e), r: .52, hu: lerp(.72, 1, e), lean: lerp(.55, .1, e), crouch: .2 * (1 - e), stance: lerp(.42, .16, e), lf: .4, ls: -.1, lu: .85 });
    else if (how === 'thrust') Object.assign(p, { th: lerp(.08, .75, e), el: lerp(0, -.62, e), r: lerp(.74, .42, e), aim: 1 - e, lean: .34 * (1 - e) + .06, crouch: .16 * (1 - e), stance: lerp(.5, .16, e), off: .22 * (1 - e) });
    else Object.assign(p, { th: lerp(flip * -2.1, .75, e), el: lerp(-.1, -.62, e), hu: 1.05, twist: flip * -.8 * (1 - e), lean: .2 * (1 - e) + .06, stance: lerp(.4, .16, e) });
  } else if (a.state === 'dodge') Object.assign(p, { pitch: t * TAU, tuck: Math.sin(t * Math.PI), crouch: .3 * Math.sin(t * Math.PI), lean: .5, th: 1.6, el: 0, r: .3 });
  else if (a.state === 'stagger' && a.tripped) Object.assign(p, { pitch: -1.5 * smooth(t * 7) * (1 - smooth((t - .85) * 7)), kick: 1, th: 1.9 + Math.sin(a.clock * 13) * .5, el: .4, ls: -.7, lu: 1.3 + Math.sin(a.clock * 11) * .2 });
  else if (a.state === 'stagger') Object.assign(p, { lean: -.42 * (1 - e * .6), twist: .5 * (1 - e), th: 1.5, el: -.9, crouch: .12, lf: -.1, ls: -.55, lu: 1.35, stance: .34 });
  else if (a.state === 'dead') { const q = smooth(t * 1.6); Object.assign(p, { pitch: -1.45 * q, crouch: .12, th: 1.3, el: -.1, ls: -.6, lu: 1.2, tuck: 0 }); }
  else if (a.state === 'heal') Object.assign(p, { lf: .2, ls: -.1, lu: lerp(1.05, 1.42, Math.sin(clamp(t) * Math.PI)), lean: .1, el: -.9 });
  else if (a.state === 'gather' || a.state === 'rest') Object.assign(p, { crouch: .36, lean: .62, th: .3, el: -.5, lf: .5, ls: -.1, lu: .45 });
  if (a.dazed && a.state !== 'dead') Object.assign(p, { lean: -.22 + Math.sin(a.clock * 9) * .08, twist: Math.sin(a.clock * 7) * .3, lf: .3, ls: -.02, lu: 1.52, th: 1.7, el: -.7, crouch: .12, both: 0, aim: 0 });
  p.both = p.both || 0; p.aim = p.aim || 0; p.kick = p.kick || 0; return p;
}
const SNAP = { strike: 60, dodge: 60, windup: 20, recover: 22, dead: 60 };

// ---- powered tools. hand, dir and up are metres; returns the business end ----
function tool(R, hand, dir, up, type, tell) {
  const k = R.k, at = (a, b) => add(add(hand, dir, a * k), up, b * k), cr = norm([dir[1] * up[2] - dir[2] * up[1], dir[2] * up[0] - dir[0] * up[2], dir[0] * up[1] - dir[1] * up[0]]), box = (a0, a1, b0, b1, mat, w = .05, bias = .05) => { for (const z of [-w, w]) R.poly([[a0, b0], [a1, b0], [a1, b1], [a0, b1]].map(([a, b]) => add(at(a, b), cr, z * k)), mat, z > 0 ? .8 : .4, bias + (z > 0 ? .01 : 0)); R.poly([add(at(a0, b1), cr, -w * k), add(at(a1, b1), cr, -w * k), add(at(a1, b1), cr, w * k), add(at(a0, b1), cr, w * k)], mat, 1, bias + .015); };
  if (type === 'maul') { // breaching hammer: a piston on a pole
    R.limb(at(-.4, 0), at(.86, 0), .032, .032, 'black', .02); box(-.42, -.26, -.05, .05, 'strap', .05, .03); box(.72, 1.02, -.32, .32, 'steel', .1, .06); box(.76, .98, .3, .42, 'hazard', .12, .08); box(.76, .98, -.42, -.3, 'black', .12, .08); R.led(at(.87, 0), .035, 'hot', .3); return at(.95, .1); }
  if (type === 'hook') { // mag-hook: two poles of a magnet on a boom
    R.limb(at(-.3, 0), at(.78, 0), .026, .022, 'steel', .02); box(-.1, .16, -.055, .055, 'strap', .04, .03); box(.74, .9, -.2, .2, 'black', .06, .05); box(.88, 1.3, .1, .2, 'steel', .05, .06); box(.88, 1.12, -.2, -.1, 'steel', .05, .06); box(1.22, 1.34, .08, .22, 'hazard', .055, .07); R.poly([at(.92, -.08), at(1.18, .0), at(1.26, .09), at(.92, .08)], 'cyan', 1, .08); return at(1.32, .1); }
  if (type === 'saw') { // rotary saw bolted to the forearm: motor, belt cover, half guard, a disc you can hear
    const live = tell > .05 || R.a.state === 'strike', c0 = .4, r = .33, ring = (q, n, o = 0) => { const l = []; for (let i = 0; i < n; i++) l.push(at(c0 + Math.cos(i / n * TAU + o) * q, Math.sin(i / n * TAU + o) * q)); return l; };
    R.limb(at(-.36, .0), at(.1, .0), .1, .11, 'steel', .02); R.limb(at(-.3, .1), at(.02, .1), .055, .055, 'black', .03); box(.02, .16, -.12, .12, 'hazard', .1, .035); R.led(at(-.2, .16), .025, live ? 'white' : 'hot', .2);
    if (live) { R.poly(ring(r * 1.03, 16), 'steel', .75, .06); R.poly(ring(r * .94, 14), 'white', 1, .062); R.poly(ring(r * .74, 12), 'steel', .5 + Math.sin(G.t * 60) * .3, .064); } else { const o = [], spin = G.t * 5; for (let i = 0; i < 24; i++) { const t = i / 24 * TAU + spin, q = i % 2 ? r : r * .87; o.push(at(c0 + Math.cos(t) * q, Math.sin(t) * q)); } R.poly(o, 'steel', .85, .06); R.poly(ring(r * .6, 10), 'steel', .45, .062); }
    R.poly(ring(.085, 8), 'black', .5, .07); const gd = [], G0 = Math.PI * .62, G1 = Math.PI * 1.5; for (let i = 0; i <= 7; i++) { const t = lerp(G0, G1, i / 7); gd.push(at(c0 + Math.cos(t) * r * 1.16, Math.sin(t) * r * 1.16)); } for (let i = 7; i >= 0; i--) { const t = lerp(G0, G1, i / 7); gd.push(at(c0 + Math.cos(t) * r * .62, Math.sin(t) * r * .62)); } for (let i = 0; i < 7; i++) R.poly([gd[i], gd[i + 1], gd[14 - i], gd[15 - i]], i % 3 === 1 ? 'black' : 'hazard', .85, .08); return at(c0 + r, 0); }
  if (type === 'ram') { R.limb(at(-.45, 0), at(.7, 0), .05, .05, 'steel', .02); box(.0, .5, -.09, .09, 'hazard', .08, .04); box(.66, 1.16, -.2, .2, 'black', .16, .06); box(1.1, 1.3, -.24, .24, tell > .2 ? 'white' : 'steel', .2, .08); return at(1.3, 0); }
  if (type === 'lance') { R.limb(at(-.3, 0), at(.5, 0), .04, .035, 'black', .03); R.limb(at(.4, .05), at(1.6, .03), .018, .012, 'steel', .04); R.limb(at(.4, -.05), at(1.6, -.03), .018, .012, 'steel', .04); R.poly([at(.5, .02), at(1.62, .012), at(1.62, -.012), at(.5, -.02)], tell > .1 ? 'white' : 'amber', 1, .06); return at(1.6, 0); }
  if (type === 'boom') { R.limb(at(-.5, 0), at(1.5, 0), .05, .035, 'steel', .02); box(1.4, 1.75, -.16, .16, 'kapton', .06, .05); box(-.6, -.3, -.12, .12, 'black', .1, .03); R.led(at(1.75, 0), .06, tell > .1 ? 'white' : 'amber', .1); return at(1.75, 0); }
  // arc cutter: striped barrel, two jaws, and a ball of plasma held between them
  R.limb(at(-.28, 0), at(.62, 0), .05, .05, 'black', .02); box(-.34, -.2, -.09, .09, 'steel', .08, .03); box(-.06, .1, .05, .13, 'strap', .055, .05); R.limb(at(.14, 0), at(.56, 0), .082, .082, 'hazard', .05); for (let i = 0; i < 3; i++) R.limb(at(.2 + i * .13, 0), at(.235 + i * .13, 0), .088, .088, 'black', .055); R.limb(at(.6, -.12), at(.6, .12), .075, .075, 'black', .06);
  const weak = R.a.shade === false, ready = R.a.riposte > 0, hot = (ready ? 1.35 : 1) * (weak ? .55 + (Math.random() < .3 ? .25 : 0) : 1) * (R.a.state === 'strike' ? 1.5 : R.a.state === 'windup' ? 1 + clamp(R.a.t) * .4 : .85 + Math.sin(G.t * 9) * .05), jit = () => (Math.random() - .5) * .1, W = []; for (let i = 0; i < 9; i++) { const t = i / 9 * TAU, q = (.13 + Math.random() * .045) * hot; W.push(at(.88 + Math.cos(t) * q * 1.35, Math.sin(t) * q)); } R.poly(W, ready ? 'white' : weak ? 'amber' : 'cyan', 1, .06); R.led(at(.88, 0), .075 * hot, weak ? 'hot' : 'white', .07); if (hot > .9) R.poly([at(.9, .03), at(1.14, jit()), at(1.36, jit()), at(1.12, jit() - .02), at(.9, -.03)], ready ? 'white' : 'cyan', 1, .065);
  for (const b of [-1, 1]) { R.limb(at(.6, b * .13), at(.82, b * .22), .05, .045, 'steel', .08); R.limb(at(.82, b * .22), at(1.04, b * .19), .045, .038, 'steel', .085); R.limb(at(1.04, b * .19), at(1.17, b * .09), .038, .022, 'black', .09); } return at(1.22, 0);
}
// ---- people, and what used to be people ----
const FOLK = {
  player: { tool: 'sickle', carry: 1, arm: ['foil', 'foil'], leg: ['foil', 'foil'], glove: 'black', hand: 'strap', cuff: 'strap' },
  gleaner: { hunch: .3, tool: 'saw', reach: 1.28, arm: ['hazard', 'steel'], leg: ['hazard', 'steel'], glove: 'steel', joint: 'black', thin: .82 },
  glint: { hunch: .04, tool: 'lance', arm: ['black', 'kapton'], leg: ['black', 'kapton'], glove: 'steel', joint: 'steel', thin: .8 },
  sexton: { hunch: .26, tool: 'ram', arm: ['steel', 'hazard'], leg: ['char', 'hazard'], glove: 'black', joint: 'steel', thin: 1.2 },
  lamplighter: { hunch: .1, tool: 'boom', arm: ['black', 'steel'], leg: ['steel', 'kapton'], glove: 'black', joint: 'hazard', thin: .8 },
}; FOLK.peer = FOLK.player;
function person(R, a, m, dt) {
  const K = FOLK[a.kind] || FOLK.gleaner, tgt = poseFor(a, K), q0 = K.thin || 1; R.k = (a.h || 1.8) / 1.8 * (a.scale || 1.14);
  if (!m.pose) m.pose = { ...tgt }; const p = m.pose, f = 1 - Math.exp(-(SNAP[a.state] || 13) * dt); for (const k in tgt) p[k] = lerp(p[k] ?? tgt[k], tgt[k], f); p.pitch = tgt.pitch; p.spin = tgt.spin; if (a.state === 'strike') Object.assign(p, tgt);
  if (p.spin) { R.c = Math.cos(a.face + p.spin); R.s = Math.sin(a.face + p.spin); }
  const clock = G.t + (a.seed || 0), breath = Math.sin(clock * 2.1) * .012, moved = Math.min(.4, Math.hypot(a.x - m.x, a.y - m.y)); m.x = a.x; m.y = a.y; m.step += moved / R.k * 3.6;
  m.run = lerp(m.run || 0, a.state === 'run' ? 1 : 0, 1 - Math.exp(-12 * dt)); const st = m.step, q = m.run, flick = a.kind === 'player' || a.kind === 'peer' ? 1 : hashFlick(clock);
  R.pitch = p.pitch; R.pc = a.state === 'dead' || p.kick > .5 ? .16 : .62;
  const hipU = .9 - p.crouch - p.tuck * .25 + Math.abs(Math.sin(st)) * .05 * q, hipF = p.off - p.lean * .16, hip = [hipF, 0, hipU], cl = Math.sin(p.lean), cu = Math.cos(p.lean), chest = [hipF + cl * .5, 0, hipU + cu * .5 + breath], neck = [hipF + cl * .62, 0, hipU + cu * .62 + breath], ct = Math.cos(p.twist), sn = Math.sin(p.twist), wide = a.kind === 'sexton' ? .34 : .235, sho = side => R.B(chest[0] - sn * side * wide, side * ct * wide, chest[2] + .04);
  const hotj = K.joint && a.soft && a.state !== 'dead' ? (Math.sin(clock * 11) > -.3 ? '#ff8a2a' : '#ffc25a') : null; // a machine in the sun runs hot, and shows it
  for (const side of [-1, 1]) { // legs: pressure layer above, plated shin, heavy boot
    const ph = st + (side > 0 ? 0 : Math.PI), kick = p.kick * (.55 + .4 * Math.sin(clock * 15 + side * 1.5)), ff = lerp(p.off * .5 + side * p.stance * .9, Math.cos(ph) * .42 + .05, q) + kick * .4, fu = lerp(0, Math.max(0, Math.sin(ph)) * .24, q) + p.tuck * .35 + kick * .3;
    const h = R.B(hip[0], side * .1, hip[2]), ft = R.B(ff, side * (.12 + p.stance * .25), .09 + fu), [kn, end] = ik(h, ft, .46 * R.k, .46 * R.k, add(R.W(1, 0, .4), R.W(0, 0, 0), -1)); R.limb(h, kn, .125 * q0, .1 * q0, K.leg[0], -.01); R.limb(add(kn, add(end, kn, -1), .12), end, .108 * q0, .088 * q0, K.leg[1], .01); if (hotj) R.led(add(kn, [0, 0, 0]), .075 * q0, hotj, .03); else R.ball(kn, .1 * q0, K.joint || K.glove, .02);
    R.limb(end, R.B(ff + .18, side * (.13 + p.stance * .25), .05 + fu * .8), .1 * q0, .078 * q0, K.glove, .02); if (K.cuff) R.limb(add(end, [0, 0, .05]), add(end, [0, 0, .09]), .104 * q0, .104 * q0, K.cuff, .03); }
  const cth = Math.cos(p.th), sth = Math.sin(p.th), ce = Math.cos(p.el), se = Math.sin(p.el), hand = [chest[0] * .8 + cth * p.r * (K.reach || 1) * Math.max(.25, Math.abs(ce)) + (ce < 0 ? -.05 : 0), sth * p.r * (K.reach || 1) + .12 * Math.abs(cth), p.hu - p.crouch];
  const H = R.B(...hand), at0 = Math.atan2(sth, cth), ta = lerp(at0, p.da, p.aim), dl = [Math.cos(ta) * ce, Math.sin(ta) * ce, se], ul = [-Math.cos(ta) * se, -Math.sin(ta) * se, ce], o0 = R.B(0, 0, 0), D = norm(add(R.B(...dl), o0, -1)), side3 = norm(add(R.B(-Math.sin(ta), Math.cos(ta), 0), o0, -1)), up3 = norm(add(R.B(...ul), o0, -1)), edge = Math.abs(p.el) > .9 ? up3 : norm(add(side3, up3, .55));
  const tell = a.state === 'windup' ? .35 + .65 * clamp(a.t) : a.state === 'strike' ? .8 * (1 - clamp(a.t)) : 0; R.tell = a.kind === 'player' || a.kind === 'peer' ? 0 : tell; R.hand = H;
  const S = sho(1), [el, he] = ik(S, H, .33 * R.k * (K.reach || 1), .33 * R.k * (K.reach || 1), [-.2 * R.c, -.2 * R.s, -1]), type = a.mine ? G.save?.head || 'sickle' : a.head || K.tool;
  R.limb(S, el, .105 * q0, .085 * q0, K.arm[0], .03); R.limb(el, he, .092 * q0, .074 * q0, K.arm[1], .05); if (hotj) R.led(el, .062 * q0, hotj, .06); else if (K.joint) R.ball(el, .085 * q0, K.joint, .055); R.limb(he, add(he, D, .06), .078, .07, K.hand || K.glove, .06); m.tip = a.unarmed ? null : tool(R, he, D, edge, type, R.tell); R.grip = he;
  const S2 = sho(-1), big = p.both > .5 || Math.abs(p.el) > 1.2 || (a.state === 'strike' && styleOf(a) === 'over'), H2 = big ? add(he, D, p.gp * R.k) : R.B(lerp(p.lf + chest[0] * .5, Math.cos(st) * .3 + .1, q * .8), p.ls, p.lu - p.crouch + q * .1), [e2, h2] = ik(S2, H2, .33 * R.k, .33 * R.k, [-.2 * R.c, -.2 * R.s, -1]);
  R.limb(S2, e2, .102 * q0, .084 * q0, K.arm[0]); R.limb(e2, h2, .09 * q0, .072 * q0, K.arm[1], .01); if (hotj) R.led(e2, .062 * q0, hotj, .02); else if (K.joint) R.ball(e2, .085 * q0, K.joint, .012); R.limb(h2, add(h2, [0, 0, -.05]), .078, .068, K.hand || K.glove, .015); R.off = h2;
  (DRESS[a.kind] || DRESS.gleaner)(R, a, m, { hip, chest, neck, p, q, st, clock, dt, flick, sho });
}
const hashFlick = t => (Math.sin(t * 7.3) + Math.sin(t * 17.1) > -1.1 ? 1 : .25);
const toView = R => R.s > -.45; // is the front of the body turned to us
function plate(R, f, s0, s1, u0, u1, mat, lit = .7, bias = .1, lean = 0) { R.poly([R.B(f, s0, u0), R.B(f, s1, u0), R.B(f + lean, s1, u1), R.B(f + lean, s0, u1)], mat, lit, bias); }
function pack(R, chest, w, h, d, mat, front) { // a box on the back: tanks, batteries, bins
  const f0 = chest[0] - .17, f1 = f0 - d, u0 = chest[2] - h * .62, u1 = chest[2] + h * .38, P = (f, s, u) => R.B(f - (u - chest[2]) * 0, s, u), q = [[f1, -w], [f1, w], [f0, w], [f0, -w]];
  for (let i = 0; i < 4; i++) { const [a, b] = [q[i], q[(i + 1) % 4]], nx = b[1] - a[1], ny = -(b[0] - a[0]), l = Math.hypot(nx, ny) || 1, X = -(nx * R.c - ny * R.s) / l, Y = -(nx * R.s + ny * R.c) / l; if (Y > -.15) R.poly([P(...a, u1), P(...b, u1), P(...b, u0), P(...a, u0)], mat, R.lit(X, Y), .02); }
  R.poly(q.map(c => P(...c, u1)), mat, .95, .05); return { f1, u0, u1 };
}
const DRESS = {
  player(R, a, m, { hip, chest, neck, p, q, st, clock, dt, sho }) {
    R.limb(R.B(hip[0], 0, hip[2] + .02), R.B(chest[0], 0, chest[2] - .05), .19, .225, 'foil', .01); R.limb(R.B(chest[0] + .03, -.1, chest[2] + .02), R.B(chest[0] + .03, .1, chest[2] + .02), .19, .19, 'comp', .03);
    R.lathe([[hip[0], 0, hip[2] + .15, .215, .92], [hip[0], 0, hip[2] + .07, .222, .94]], 'strap', 10, { bias: .06 }); // harness: belt, two straps, chest screen
    for (const s of [-1, 1]) { const b = R.B(hip[0] + .19, s * .1, hip[2] + .12), t = R.B(chest[0] + .2, s * .14, chest[2] + .12), k = R.B(chest[0] - .15, s * .14, chest[2] + .16); R.limb(b, t, .032, .032, 'strap', .14); R.limb(t, k, .032, .032, 'strap', .08); R.ball(sho(s), .125, 'foil', .05); R.ball(R.B(hip[0] + .06, s * .21, hip[2] + .06), .06, 'black', .05); }
    if (toView(R)) { plate(R, chest[0] + .235, -.085, .085, chest[2] - .1, chest[2] + .03, 'black', .4, .2); plate(R, chest[0] + .24, -.065, .065, chest[2] - .08, chest[2] + .01, a.shade === false ? 'hot' : 'cyan', 1, .21); }
    const b = pack(R, chest, .2, .52, .19, 'steel'); for (const s of [-1, 1]) R.limb(R.B(b.f1 - .03, s * .1, b.u0 + .06), R.B(b.f1 - .03, s * .1, b.u1 - .05), .07, .07, 'comp', -.02); R.led(R.B(b.f1 - .11, .1, b.u1 - .12), .024, 'mag', .1);
    const h = [neck[0] + .05 + p.lean * .06, 0, neck[2] + .19], HB = (f, s, u) => R.B(h[0] + f, s, h[2] + u); R.lathe([[neck[0], 0, neck[2] + .06, .15], [neck[0], 0, neck[2] - .02, .185]], 'strap', 10, { bias: .06 }); R.ball(HB(0, 0, 0), .225, 'comp', .09);
    if (toView(R)) { const f = clamp(R.s + .6), w = HB(.1, 0, .0), gl = [w[0] - .055 * Math.sign(R.sun.x || 1), w[1] + .02, w[2] + .07]; R.ball(HB(.06, 0, -.005), .205, 'black', .13 + f * .04); R.ball(HB(.082, 0, -.005), .182, 'visor', .15 + f * .04); R.L.push({ d: w[1] + w[2] * .12 + .3 + f * .04, p: [[-.05, -.012], [.01, .03], [.045, .02], [-.01, -.01]].map(([x, z]) => R.S([gl[0] + x, gl[1], gl[2] + z])), color: GLOW.white, bare: 1 }); }
    for (const s of [-1, 1]) R.ball(HB(-.02, s * .215, .0), .06, 'strap', .12); R.led(HB(.08, .19, .13), .036, 'white', .3);
    const br = HB, bob = Math.sin(clock * 3) * .008 + Math.sin(st * 2) * .012 * q; R.limb(R.B(b.f1 + .03, 0, b.u1 - .1), br(-.27, 0, .47 + bob), .026, .022, 'steel', .02); // a small sheet of sun film, held up and back on one strut, clear of the face
    const rib = [[-.46, .45], [-.27, .515], [-.07, .565], [.1, .585]].map(([f, u]) => [f, u + bob]); for (let i = 0; i < 3; i++) R.poly([br(rib[i][0], -.23, rib[i][1]), br(rib[i][0], .23, rib[i][1]), br(rib[i + 1][0], .23, rib[i + 1][1]), br(rib[i + 1][0], -.23, rib[i + 1][1])], 'kapton', [.55, .95, .75][i], .3 + i * .002); for (const s of [-.23, .23]) for (let i = 0; i < 3; i++) R.limb(br(rib[i][0], s, rib[i][1]), br(rib[i + 1][0], s, rib[i + 1][1]), .02, .02, 'black', .31);
    hose(R, a, m, R.B(b.f1 - .02, .14, b.u0 + .06), R.grip, 'strap', 9, dt); rope(R, a, m, R.B(hip[0] - .2, -.14, hip[2] + .1), 'strap', 7, .15, .035, dt);
  },
  gleaner(R, a, m, { hip, chest, neck, p, q, st, clock, flick, sho }) { // an empty harvest exo-frame, straps hanging where a person should be
    R.limb(R.B(hip[0] - .08, 0, hip[2]), R.B(chest[0] - .1, 0, chest[2] + .08), .07, .07, 'steel', -.01); R.limb(R.B(hip[0], -.13, hip[2]), R.B(hip[0], .13, hip[2]), .1, .1, 'steel', .02); const bar = (a, b, r = .05, mat = 'hazard', z = .05) => R.limb(R.B(...a), R.B(...b), r, r, mat, z), cf = chest[0], cu = chest[2];
    for (const s of [-1, 1]) { bar([cf + .02, s * .25, cu + .12], [hip[0] + .02, s * .17, hip[2] + .1], .052); bar([cf - .1, s * .22, cu + .14], [cf + .06, s * .25, cu + .12], .05); R.ball(sho(s), .115, 'steel', .06); const sw = Math.sin(clock * 2.6 + s) * .05 + p.lean * .1; bar([cf + .1, s * .1, cu + .1], [cf + .14, s * .09, cu - .16], .045, 'strap', .1); bar([cf + .14, s * .09, cu - .16], [hip[0] + .12 + sw, s * .07, hip[2] - .02], .04, 'strap', .1); }
    bar([cf + .02, -.25, cu + .13], [cf + .02, .25, cu + .13], .055); bar([hip[0] + .1, -.19, hip[2] + .14], [hip[0] + .1, .19, hip[2] + .14], .04, 'steel', .12); if (toView(R)) { plate(R, hip[0] + .13, -.1, .1, hip[2] - .06, hip[2] + .07, 'comp', .8, .16); plate(R, hip[0] + .135, -.06, .02, hip[2] - .02, hip[2] + .03, 'black', .3, .17); }
    const b = pack(R, chest, .22, .46, .2, 'hazard'); for (let i = 0; i < 3; i++) R.limb(R.B(b.f1 - .01, -.14, b.u0 + .1 + i * .13), R.B(b.f1 - .01, .14, b.u0 + .1 + i * .13), .022, .022, 'black', -.06); for (let i = 0; i < 5; i++) { const t = i * 1.9 + (a.seed || 0), s = -.15 + i * .07, h = .14 + (i * 7 % 5) * .05; R.poly([R.B(b.f1 + .05, s - .05, b.u1), R.B(b.f1 + .02 + Math.cos(t) * .08, s + Math.sin(t) * .06, b.u1 + h), R.B(b.f1 + .12, s + .05, b.u1)], 'glass', .4 + (i % 3) * .3, -.02); }
    const h = [neck[0] + .16, 0, neck[2] + .16 + Math.sin(clock * 5) * .006]; R.limb(R.B(neck[0] - .02, 0, neck[2] - .02), R.B(h[0] - .08, 0, h[2] - .05), .05, .045, 'black', .05); const H = (f, s, u) => R.B(h[0] + f, s, h[2] + u); R.limb(H(-.1, 0, .03), H(.12, 0, .0), .145, .125, 'comp', .1); R.limb(H(-.1, -.1, .12), H(.05, -.1, .11), .03, .03, 'hazard', .13); R.limb(H(.1, .02, -.01), H(.2, .02, -.02), .095, .085, 'black', .12);
    if (R.s > -.6) { R.ball(H(.215, .02, -.02), .07, 'black', .2); R.led(H(.23, .02, -.02), .05, flick > .5 ? (R.tell > .1 ? 'mag' : 'amber') : '#5a3a30', .3); R.led(H(.18, -.09, .05), .02, 'hot', .3); } R.limb(H(-.12, .1, .12), H(-.2, .13, .4), .012, .008, 'black', 0); if (flick > .5) R.glow = H(.2, 0, 0);
  },
  glint(R, a, m, { hip, chest, neck, q, clock }) { // heliostat on legs: a mast, a mirror, no face
    pack(R, [chest[0] + .33, 0, chest[2]], .2, .42, .3, 'kapton'); pack(R, chest, .12, .3, .12, 'black'); R.led(R.B(chest[0] + .17, 0, chest[2] - .04), .045, 'hot', .3); R.limb(R.B(chest[0], 0, chest[2] - .15), R.B(...hip), .1, .1, 'black', .01); R.lathe([[hip[0], 0, hip[2] + .1, .1], [hip[0], 0, hip[2] - .04, .15], [hip[0], 0, hip[2] - .1, .08]], 'black', 7, { bias: .02 }); for (const s of [-1, 1]) R.limb(R.B(chest[0] - .08, s * .06, chest[2] - .1), R.B(hip[0] - .12, s * .05, hip[2] + .02), .016, .016, 'hazard', 0);
    R.limb(R.B(...neck), R.B(neck[0] + .05, 0, neck[2] + .22), .035, .03, 'steel', .02); const c = [neck[0] + .12, 0, neck[2] + .42], hex = (s0, u0, r, f) => { const o = []; for (let i = 0; i < 6; i++) { const t = i / 6 * TAU + Math.PI / 6; o.push(R.B(c[0] + f - (u0 + Math.sin(t) * r) * .8, s0 + Math.cos(t) * r, c[2] + (u0 + Math.sin(t) * r) * .68)); } return o; }, fr = toView(R);
    for (const [s, u] of [[0, .2], [.18, -.1], [-.18, -.1]]) { R.poly(hex(s, u, .21, -.02), 'black', .5, .03); R.poly(hex(s, u, .175, .02), fr ? 'mirror' : 'kapton', fr ? .95 : .6, fr ? .06 : .035); if (fr) R.poly(hex(s, u, .175, .02).slice(1, 4), 'glass', 1, .08); } if (fr) R.led(R.B(c[0] + .08, 0, c[2]), .05, R.tell > .1 ? 'white' : 'amber', .3); R.glow = R.B(...c);
  },
  sexton(R, a, m, { hip, chest, neck, q, st, clock, flick, sho }) { // loader exo; the panel on its back is its shade, and yours
    R.lathe([[chest[0], 0, chest[2] + .16, .2], [chest[0], 0, chest[2] + .02, .36, .85], [hip[0], 0, hip[2] + .16, .27, .9], [hip[0], 0, hip[2] - .1, .27]], 'char', 10); plate(R, chest[0] + .33, -.24, .24, chest[2] - .26, chest[2] + .08, 'hazard', .85, .12); for (let i = 0; i < 4; i++) R.limb(R.B(chest[0] + .34, -.2 + i * .12, chest[2] - .24), R.B(chest[0] + .34, -.12 + i * .12, chest[2] + .06), .022, .022, 'black', .16);
    for (const s of [-1, 1]) { R.limb(R.B(hip[0] - .1, s * .3, hip[2] - .05), R.B(chest[0] - .1, s * .4, chest[2] + .16), .045, .045, 'steel', .04); R.limb(sho(s), add(sho(s), [0, 0, .07]), .17, .15, 'hazard', .06); }
    const h = [neck[0] + .1, 0, neck[2] + .07]; R.lathe([[h[0], 0, h[2] + .16, .1], [h[0], 0, h[2] + .1, .17], [h[0] + .02, 0, h[2] - .1, .16]], 'steel', 6, { bias: .06 }); if (toView(R)) { const v = [[-.13, .05], [.13, .05], [.13, -.02], [-.13, -.02]].map(([s, u]) => R.B(h[0] + .17, s, h[2] + u)); R.poly(v, flick > .5 ? 'amber' : 'black', 1, .3); R.glow = R.B(h[0] + .17, 0, h[2]); } R.led(R.B(h[0] - .05, 0, h[2] + .2), .045, Math.sin(clock * 6) > 0 ? 'hot' : '#6a3420', .2);
    if (!a.noslab) { const k = 1 / R.k, f = -.55 * k, W = k, z0 = .4 * k, z1 = 3.2 * k, th = .09 * k, B = (s, u, o = 0) => R.B(f + o, s * W, lerp(z0, z1, u)), back = R.s < 0, o = back ? -th : th, b = R.s > 0 ? -.5 : .5, lit = R.lit(back ? -R.c : R.c, back ? -R.s : R.s); // cells face away from its spine
      R.poly([B(-1, 0, o), B(1, 0, o), B(1, 1, o), B(-1, 1, o)], 'steel', lit, b); if (back) { for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) if ((i * 3 + j * 5 + (a.seed || 0)) % 11 !== 2) { const s0 = -.95 + i * .48, u0 = .02 + j * .195; R.poly([B(s0, u0, o), B(s0 + .45, u0, o), B(s0 + .45, u0 + .178, o), B(s0, u0 + .178, o)], 'cell', lit * .8 + ((i + j) % 3) * .14, b + .01); } } else for (const [s0, u0, s1, u1] of [[-.9, .05, .9, .95], [.9, .05, -.9, .95], [-.95, .5, .95, .5], [0, .02, 0, .98]]) R.limb(B(s0, u0, o), B(s1, u1, o), .03 * k, .03 * k, 'hazard', b + .02);
      R.poly([B(-1, 1, -th), B(1, 1, -th), B(1, 1, th), B(-1, 1, th)], 'comp', 1, b + .03); const e = R.c > 0 ? -1 : 1; R.poly([B(e, 0, -th), B(e, 1, -th), B(e, 1, th), B(e, 0, th)], 'comp', .6, b + .03); for (const s of [-.3, .3]) R.limb(R.B(chest[0] - .2, s, chest[2]), B(s * R.k, .55), .04, .04, 'black', -.02); }
  },
  lamplighter(R, a, m, { hip, chest, neck, q, clock }) { // orbital mirror unit, come down to finish its shift
    const on = a.mirror !== false; pack(R, [chest[0] + .36, 0, chest[2]], .26, .56, .4, 'kapton'); R.limb(R.B(chest[0], 0, chest[2] - .25), R.B(...hip), .08, .11, 'black', .01); R.lathe([[hip[0], 0, hip[2] + .1, .17], [hip[0], 0, hip[2] - .06, .2], [hip[0], 0, hip[2] - .13, .1]], 'steel', 8, { bias: .02 });
    for (const s of [-1, 1]) { R.limb(R.B(chest[0], s * .24, chest[2] + .16), R.B(chest[0] - .1, s * .42, chest[2] + .3), .03, .03, 'steel', .01); const w = (d, u) => R.B(chest[0] - .12 - d * .1, s * (.42 + d), chest[2] + .3 + u + d * .25); for (let i = 0; i < 3; i++) R.poly([w(i * .27, -.2), w(i * .27 + .25, -.2), w(i * .27 + .25, .2), w(i * .27, .2)], 'cell', .4 + i * .2, -.02); } // stub solar wings
    const h = [neck[0] + .04, 0, neck[2] + .2]; R.limb(R.B(...neck), R.B(h[0], 0, h[2]), .05, .045, 'steel', .02); R.lathe([[h[0], 0, h[2] + .13, .05], [h[0], 0, h[2] + .08, .13], [h[0], 0, h[2] - .08, .13], [h[0], 0, h[2] - .12, .06]], 'comp', 8, { bias: .05 }); if (toView(R)) for (const [s, u, r] of [[0, .02, .06], [-.075, -.04, .03], [.075, -.04, .03], [.06, .07, .022]]) R.led(R.B(h[0] + .13, s, h[2] + u), r, on ? 'amber' : 'hot', .3); R.glow = R.B(...h);
    const c = add(R.off, [0, 0, .6 * R.k]); R.limb(add(R.off, [0, 0, -.5]), c, .035, .035, 'steel', .03); const n = on ? 12 : 12, dish = (r, i0, i1) => { const l = [c.map((v, i) => i === 2 ? v + .3 * R.k : v)]; for (let i = i0; i <= i1; i++) { const t = i / n * TAU; l.push([c[0] - R.s * Math.cos(t) * r * R.k + R.c * Math.sin(t) * r * .3, c[1] + R.c * Math.cos(t) * r * R.k + R.s * Math.sin(t) * r * .3, c[2] + .3 * R.k + Math.sin(t) * r * R.k]); } return l; };
    for (let i = 0; i < 6; i++) { if (!on && i % 2) continue; R.poly(dish(.52, i * 2, i * 2 + 2), 'black', .5, .04); R.poly(dish(.47, i * 2 + .12, i * 2 + 1.88).slice(0, 3), toView(R) ? (R.tell > .1 && on ? 'white' : 'mirror') : 'steel', .5 + (i % 3) * .25, .07); } R.led([c[0], c[1], c[2] + .3 * R.k], .06, on ? 'white' : 'hot', .2); R.mirror = c;
  },
};
DRESS.peer = DRESS.player;
function hose(R, a, m, p0, p1, mat, n, dt) { // a slack line between two moving points
  const mid = [(p0[0] + p1[0]) / 2 - R.c * .12, (p0[1] + p1[1]) / 2 - R.s * .12, Math.max(.08, Math.min(p0[2], p1[2]) - .32)]; m.sag = m.sag ? m.sag.map((v, i) => lerp(v, mid[i], 1 - Math.exp(-9 * dt))) : mid; let last = p0; for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t, q = [0, 1, 2].map(k => u * u * p0[k] + 2 * u * t * m.sag[k] + t * t * p1[k]); R.limb(last, q, .027, .027, mat, .04); last = q; }
}
function rope(R, a, m, root, mat, n, seg, w, dt) { // the cut end of a safety line, with its own weight
  const X = a.x + root[0], Y = a.y + root[1], Z = root[2]; if (!m.rope || Math.hypot(m.rope[0].x - X, m.rope[0].y - Y) > 3) m.rope = Array.from({ length: n }, (_, i) => ({ x: X - R.c * i * seg, y: Y - R.s * i * seg, z: Z - i * seg * .5, px: X - R.c * i * seg, py: Y - R.s * i * seg, pz: Z - i * seg * .5 }));
  const r = m.rope; r[0].x = X; r[0].y = Y; r[0].z = Z; const h = Math.min(dt, .033); for (let i = 1; i < n; i++) { const p = r[i], vx = (p.x - p.px) * .9, vy = (p.y - p.py) * .9, vz = (p.z - p.pz) * .9; p.px = p.x; p.py = p.y; p.pz = p.z; p.x += vx; p.y += vy; p.z = Math.max(.04, p.z + vz - 9 * h * h * 2); }
  for (let k = 0; k < 3; k++) for (let i = 1; i < n; i++) { const p = r[i - 1], q = r[i], d = [q.x - p.x, q.y - p.y, q.z - p.z], l = Math.hypot(...d) || .01, e = (l - seg) / l * (i === 1 ? 1 : .5); q.x -= d[0] * e; q.y -= d[1] * e; q.z -= d[2] * e; if (i > 1) { p.x += d[0] * e; p.y += d[1] * e; p.z += d[2] * e; } }
  for (let i = 0; i < n - 1; i++) { const p = r[i], q = r[i + 1]; R.limb([p.x - a.x, p.y - a.y, p.z - R.lift], [q.x - a.x, q.y - a.y, q.z - R.lift], w, w * .9, mat, .01); }
}
function tick(R, a, m, dt) { // local fauna: grows a lens where its stomach should be
  R.k = (a.h || .6) / .6; const d = Math.min(.3, Math.hypot(a.x - m.x, a.y - m.y)); m.x = a.x; m.y = a.y; m.step += d * 9; const w = a.state === 'windup' ? a.t : 0, st = a.state === 'strike' ? 1 : 0, u = .3 - w * .12 + st * .22, dead = a.state === 'dead'; R.tell = w ? .3 + w * .7 : st * .7; if (dead) { R.pitch = Math.PI * smooth(a.t * 2); R.pc = .2; }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const ph = m.step + i * 2.1 + (s > 0 ? Math.PI : 0), f = .22 - i * .22; R.limb(R.B(f, s * .12, u), R.B(f * 1.4, s * .34, u + .24), .045, .03, 'chitin'); R.limb(R.B(f * 1.4, s * .34, u + .24), R.B(f * 1.8 + Math.cos(ph) * .1 * (dead ? 0 : 1), s * .5, Math.max(0, Math.sin(ph)) * .1 * (d > .001 ? 1 : 0)), .032, .01, 'chitin'); }
  R.lathe([[-.2, 0, u + .3, .05], [-.24, 0, u + .2, .22], [-.26, 0, u + .02, .26], [-.24, 0, u - .1, .12]], 'glass', 9, { bias: .01 }); R.led(R.B(-.24, 0, u + .12), .07, 'green', .02); R.lathe([[.08, 0, u + .17, .06], [.08, 0, u + .06, .17], [.08, 0, u - .06, .1]], 'chitin', 8, { bias: .03 }); for (const s of [-1, 1]) { R.limb(R.B(.22, s * .06, u + .02), R.B(.46 + st * .16, s * (.12 - w * .06), u - .1), .035, .01, 'chitin', .06); R.led(R.B(.2, s * .08, u + .12), .03, 'green', .12); }
}
function parasol(R, a, m, dt) { // walking sunshield. Its film is the arena's only shade.
  R.k = 1; const d = Math.min(.5, Math.hypot(a.x - m.x, a.y - m.y)), W = a.state === 'windup' ? smooth(a.t) : 0, S = a.state === 'strike' ? 1 - Math.pow(1 - a.t, 3) : 0, how = a.atk || ''; m.x = a.x; m.y = a.y; m.step += d * 2.2; const trip = a.state === 'stagger' && a.tripped ? smooth((a.t || 0) * 8) * (1 - smooth(((a.t || 0) - .86) * 7)) : 0, dead = a.state === 'dead' ? smooth(a.t) : 0, mime = a.state === 'mime' ? 1 : 0, cr = dead * 1.1 + W * .22 - S * .1, u = 1.55 - cr + Math.sin(G.t * 1.6) * .03; R.tell = W ? .3 + .7 * W : S * .6 * (1 - a.t);
  if (how === 'twirl' && S) { R.c = Math.cos(a.face - TAU * S); R.s = Math.sin(a.face - TAU * S); } if (trip) { R.pitch = -2.6 * trip; R.pc = 1.1; R.lift = -.55 * trip; }
  for (let i = 0; i < 4; i++) { const t = Math.PI / 4 + i * Math.PI / 2, ph = m.step + (i % 2) * Math.PI, mv = Math.min(1, d * 40), kick = trip * Math.sin(G.t * 17 + i * 1.7), ft = [Math.cos(t) * 1.05 + Math.cos(ph) * .24 * mv + kick * .3, Math.sin(t) * 1.05, Math.max(0, Math.sin(ph)) * .35 * mv + trip * (.55 + kick * .3)], kn = [Math.cos(t) * .92, Math.sin(t) * .92, u + .42 - cr * .3]; R.limb(R.B(Math.cos(t) * .24, Math.sin(t) * .24, u), R.B(...kn), .085, .06, 'steel'); R.limb(R.B(...kn), R.B(...ft), .07, .04, 'comp'); R.limb(R.B(...kn), R.B(kn[0], kn[1], kn[2] + .001), .1, .1, 'hazard', .02); R.limb(R.B(...ft), R.B(ft[0], ft[1], ft[2] + .001), .09, .09, 'black', .02); }
  R.lathe([[0, 0, u + .52, .14], [0, 0, u + .38, .36], [0, 0, u + .02, .4], [0, 0, u - .22, .24], [0, 0, u - .34, .1]], 'comp', 10, { bias: .02 }); R.lathe([[0, 0, u + .24, .4], [0, 0, u + .12, .41]], 'hazard', 10, { bias: .05 }); for (let i = 0; i < 5; i++) { const t = i * 1.3; R.limb(R.B(Math.cos(t) * .2, Math.sin(t) * .2, u - .2), R.B(Math.cos(t) * .26 + Math.sin(G.t * 2 + i) * .06, Math.sin(t) * .26, u - .62 - (i % 3) * .12), .022, .014, 'black', -.01); }
  const open = a.open === false ? 0 : 1; m.fold = lerp(m.fold ?? open, open, 1 - Math.exp(-(open ? 14 : 4) * dt)); const o = m.fold; const from = R.L.length, N = 12, top = lerp(4.15, 3.12, o), rim = lerp(3.0, 2.86, o), r = lerp(.42, 3.2, o), Q = (t, rr, z) => R.B(Math.cos(t) * rr, Math.sin(t) * rr, z), sp = G.t * .12 + (how === 'twirl' ? S * TAU : 0); R.limb(R.B(0, 0, u + .4), R.B(0, 0, top), .06, .04, 'steel');
  for (let i = 0; i < N; i++) { const t0 = sp + i / N * TAU, t1 = sp + (i + 1) / N * TAU, tm = (t0 + t1) / 2, wx = Math.cos(tm) * R.c - Math.sin(tm) * R.s, wy = Math.cos(tm) * R.s + Math.sin(tm) * R.c, L = R.lit(wx * .45, wy * .45, 2.4), fl = Math.sin(G.t * 2.2 + i * 2) * .05; R.poly([Q(t0, .12, top + .04), Q(t1, .12, top + .04), Q(t1, r * .55, lerp(top, rim, .35)), Q(t0, r * .55, lerp(top, rim, .35))], i % 3 ? 'kapton' : 'foil', L * (i % 2 ? .9 : 1), 1.4); if (i !== 7) R.poly([Q(t0, r * .55, lerp(top, rim, .35)), Q(t1, r * .55, lerp(top, rim, .35)), Q(t1, r, rim + fl), Q(tm, r * .97, rim - .03 + fl), Q(t0, r, rim + fl)], (i + 1) % 4 ? 'kapton' : 'foil', L * (i % 2 ? .82 : .96), 1.41); if (i % 2 === 0) R.limb(R.B(0, 0, top + .02), Q(t0, r * 1.02, rim), .03, .018, 'steel', 1.6); }
  const film = R.L.splice(from).map(e => ({ ...e, sh: 0 })), busy = a.state !== 'idle' && a.state !== 'run';
  R.led(R.B(0, 0, u + .55), .07, a.phase === 2 ? 'mag' : 'amber', 1.8); if (toView(R)) for (const [s, z, q] of [[0, .3, .1], [-.17, .22, .05], [.17, .22, .05], [.1, .4, .035]]) R.led(R.B(.38, s, u + z), q, a.phase === 2 ? 'hot' : 'amber', .4); R.glow = R.B(.36, 0, u + .3);
  const wide = /sweep|twirl/.test(how), th = W ? (wide ? lerp(.4, 2.3, W) : .5) : S ? (wide ? lerp(2.3, -1.9, S) : .1) : .7 + mime * Math.sin(G.t * 3) * .4, rch = W && !wide ? lerp(.8, .35, W) : S ? 1.15 : .8, S0 = R.B(.2, .34, u + .15), Hn = R.B(Math.cos(th) * rch, Math.sin(th) * rch + .1, u - .35 + W * .4 - S * .35), [el, he] = ik(S0, Hn, .7, .7, [0, 0, 1]); R.limb(S0, el, .075, .06, 'steel', .1); R.limb(el, he, .065, .05, 'hazard', .12); const ta = wide ? th : th * .3, D = norm(add(R.B(Math.cos(ta), Math.sin(ta), W && !wide ? .1 : -.12), R.B(0, 0, 0), -1)), g0 = R.B(-Math.sin(ta), Math.cos(ta), 0), gz = R.B(0, 0, 0); R.hand = he; m.tip = tool(R, he, D, norm(add(g0, gz, -1)), 'boom', R.tell); const body = R.L, t = R.tell; R.tell = 0; R.L = film.filter(e => !e.limb); R.bareRim = 1; R.g.globalAlpha = busy ? .24 : .34; R.flush(); R.g.globalAlpha = 1; R.bareRim = 0; R.L = film.filter(e => e.limb); R.flush(); // foil you can see through, ribs you can't
  const g = R.g, lip = []; for (let i = 0; i <= N; i++) lip.push(R.S(Q(sp + i / N * TAU, r, rim))); for (const [c, w] of [[INK, .075], [a.phase === 2 ? '#ff9a4a' : '#ffd977', .035]]) { g.strokeStyle = c; g.lineWidth = w * R.P; g.beginPath(); for (let i = 0; i < N; i++) if (i !== 7) { g.moveTo(...lip[i]); g.lineTo(...lip[i + 1]); } g.stroke(); } R.tell = t; R.L = body; R.flush();
}
// draw one body. Leaves the business end of its tool in memory for the trail.
export function drawFigure(ctx, a, ppm, project, sun, dt) {
  const m = memory(a), [ox, oy] = project(a.x, a.y, 0); m.sh = lerp(m.sh, a.shade === false ? 0 : 1, 1 - Math.exp(-9 * dt)); const R = new Rig(ctx, a, m, ox, oy, ppm, sun); if (a.ghost) { R.solid = '#c8fbff'; R.holo = 1; const q = ctx.createRadialGradient(ox, oy - ppm, 0, ox, oy - ppm, ppm * 1.9); q.addColorStop(0, 'rgba(16,40,96,.6)'); q.addColorStop(1, 'rgba(16,40,96,0)'); ctx.fillStyle = q; ctx.fillRect(ox - ppm * 2, oy - ppm * 3, ppm * 4, ppm * 4); ctx.globalAlpha = .8 + Math.sin(G.t * 43) * .12; }
  if (a.kind === 'tick') tick(R, a, m, dt); else if (a.kind === 'parasol') parasol(R, a, m, dt); else person(R, a, m, dt);
  if (a.debt) { const b = R.B(-.05, .2, 1.3); R.poly([b, add(b, [.18, .02, -.02]), add(b, [.17, .02, -.4]), add(b, [-.01, 0, -.38])], 'tag', .9, .5); R.led(add(b, [.09, .05, -.1]), .03, 'white', .6); }
  R.flush(); m.tipW = m.tip ? [a.x + m.tip[0], a.y + m.tip[1], m.tip[2] + R.lift] : null; m.handW = R.hand ? [a.x + R.hand[0], a.y + R.hand[1], R.hand[2] + R.lift] : null; m.glow = R.glow ? [a.x + R.glow[0], a.y + R.glow[1], R.glow[2] + R.lift] : null;
  if (a.ghost) { ctx.globalAlpha = 1; const H = (a.scale || 1) * 1.9 * ppm, W = H * .75; ctx.fillStyle = 'rgba(20,30,80,.3)'; for (let y = 0; y < H; y += 5) ctx.fillRect(ox - W / 2, oy - y + ((G.t * 30) % 5), W, 1.4); }
  return m;
}
