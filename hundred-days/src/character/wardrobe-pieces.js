/**
 * One function per garment type. Each gets the Outfit being sewn (O) and the DNA item, adds its
 * geometry, and leaves O.form as the new outermost layer. ctx says what else is worn, so hidden
 * cloth can be left out and edges know what they sit on.
 */
import * as THREE from 'three';
import { HOLE, holeNorm, wrapPi, V, TAU, PI, curve, sstep, lerp, clamp, bell, shade, lined, finish, band, patch, button, seatOn, wrinkle, Surface, FAR, dn, rbox, sphere, cyl, torus, xf, SCARF, METAL_COLORS } from './garments.js';
import { TorsoForm } from './form.js';

/** Cloth and pattern from an item, with a default stuff. */
const cloth = (it, stuff, key = 'color') => finish(it[key], it.stuff || stuff, key === 'color' ? it.pattern || 'none' : 'none', it.alt || it.trim);
const plain = (it, stuff, key = 'trim') => finish(it[key], stuff);
const metalOf = (hex) => finish(hex, 'brass');

/** Soft folds for a fitted body: drag lines from the armpit, gathers over the waist. */
function bodice(O, { gather = 0.0015, drag = 0.0026, waist = 0.02 } = {}) {
  const H = O.H, yw = O.M.Y.waist, s = O.seed, far = FAR();
  if (far) return null;
  return (th, h, y) => {
    const a = Math.abs(th), q = holeNorm(th, h);
    let m = gather * H * Math.sin(th * 17 + s) * bell(y, yw + 0.012 * H, waist * H);
    m += drag * H * Math.sin((a * 5 + h * 7) + s) * bell(q, 1.7, 0.45) * (h < 0.5 ? 1 : 0.4);
    m += 0.0007 * H * wrinkle(th * 0.35, y, 0, s);
    return m;
  };
}
/** Hanging folds of a skirt: n folds, deepening toward the hem. */
const hang = (O, n, depth, from, to, phase = 0, out = 0) => (th, h, y) => {
  const k = clamp((from - y) / (from - to), 0, 1);
  return depth * O.H * Math.pow(k, 0.8) * (Math.sin(th * n + phase + Math.sin(th * 3 + O.seed) * 0.8) * 0.75 + Math.sin(th * n * 0.5 + 1.3 + phase) * 0.35 + out);
};
/** Skirt slices from the hip line down: an A-line with room to stride. */
function skirtRows(O, F, len, flare, { back = 0, front = 0, n = 2.05 } = {}) {
  const M = O.M, H = O.H, top = M.Y.hips + 0.004 * H, room = M.hipX + M.rThigh + (O.cloth.thigh_L || 0) + 0.009 + 0.017;
  const w0 = Math.max(F.fw(M.Y.hip), room), f0 = Math.max(F.ff(M.Y.hip), M.rThigh * 1.45), b0 = Math.max(F.fb(M.Y.hip), M.rThigh * 1.5);
  const rows = [];
  for (const t of [1, 0.66, 0.36, 0.14]) { const f = flare * H * Math.pow(t, 0.85); rows.push([top - len * H * t, w0 + flare * H * Math.pow(t, 1.35), f0 + f * 0.8 + front * H * t, b0 + f * 0.9 + back * H * t, lerp(2.15, n, t)]); }
  return F.skirt(rows, M.Y.hip + 0.004 * H);
}
function noteSkirt(O, len, clearance) { O.skirt = { length: Math.max(O.skirt?.length || 0, len * O.H), clearance }; }

/** A pocket flap with a button. */
function flap(O, S, th, h, w, fin, trim) {
  const g = S.span(th, h, w), b = 0.012 * O.H / O.form.K;
  patch(O.C, S, th, h, g, b, fin, { lift: 0.0032, k: 0.96, edge: null, na: 3, nb: 2 });
  button(O.C, S, th, h - b * 0.35, 0.0034 * O.H, trim, 0.0035);
}

export const PIECES = {
  shirt(O, it, ctx) {
    const H = O.H, M = O.M, Y = M.Y;
    const loose = { fitted: 0.1, loose: 0.75 }[it.fit] ?? 0.4;
    const F = O.form.wear(0.0035 * H, { loose, at: [[Y.waist + 0.035 * H, 0.004 * H * loose * 2, 0.005 * H * loose * 2, 0.005 * H * loose * 2]] });
    const f = cloth(it, 'linen'), t = plain(it, 'linen');
    const open = it.collar === 'open';
    const hem = F.hOf((ctx.has('trousers') || ctx.has('skirt') ? Y.waist : Y.hips) - 0.02 * H);
    const neck = open ? (th) => 1 - 0.5 * Math.pow(Math.max(0, Math.cos(th)), 5) : 0.99;
    const T = O.torso({ form: F, fin: f, hem, neck, fold: bodice(O, { gather: 0.0026 }), cull: ctx.cover('shirt') });
    {
      if (!open && it.collar !== 'low') { // placket
        band(O.C, T.S, (u) => [-0.10, lerp(F.hOf(Y.waist + 0.004 * H), 0.94, u)], 0.019 * H, 22, { ...f, p: 0 }, { side: -1, lift: 0.0016 });
        for (let i = 0; i < 5; i++) button(O.C, T.S, 0, lerp(-1.1, 0.72, i / 4), 0.0034 * H, finish('#efe6d2', 'horn'), 0.003);
      } else if (open && !FAR()) for (let i = 0; i < 3; i++) button(O.C, T.S, 0, -0.1 - i * 0.42, 0.0034 * H, finish('#d8c8a4', 'horn'), 0.001);
    }
    if (!ctx.sleeveless) {
      const len = it.sleeve, U = M.upperArm, Fa = M.foreArm;
      const end = { long: U + Fa * 0.94, rolled: U * 0.8, short: U * 0.5 }[len];
      const S = O.sleeves(T, { fin: f, end, ease: (0.004 + 0.006 * loose) * H, puff: it.puff === 'yes' ? 0.010 * H : 0, gather: len === 'long', from: ctx.over ? U + Fa * 0.72 : 0, wide: len === 'long' ? 0.004 * H * loose * 2 : 0 });
      for (const sd of ['L', 'R']) {
        const cuffF = it.cuff ? finish(it.cuff, 'linen') : { ...f, p: 0 };
        if (len === 'long') {
          const L = new Surface((a, b, o) => { const d = -b, [w, z] = O.arm(d), J = V().setFromMatrixPosition(O.rig.bones['upperArm_' + sd].matrixWorld), sx = sd === 'L' ? 1 : -1, e = 0.0032 * H; return o.set(J.x + sx * Math.sin(a) * (w + e), J.y - d, J.z + Math.cos(a) * (z + e)); }, S[sd].w, S[sd].sign);
          O.cuff(L, -(U + Fa * 1.0), -(U + Fa * 0.86), cuffF, { lift: 0.0025, flare: it.puff === 'yes' ? 0.004 : 0.001 });
          button(O.C, L, 2.4, -(U + Fa * 0.93), 0.003 * H, finish(it.trim, 'brass'), 0.004);
        } else { // rolled up in three turns
          const e = -end;
          O.cuff(S[sd], e - 0.002, e + 0.014 * H, { ...f, p: 0 }, { lift: 0.0075 });
          O.cuff(S[sd], e + 0.006 * H, e + 0.026 * H, { ...f, p: 0 }, { lift: 0.0045 });
        }
      }
    }
    if (it.collar === 'high') O.collar(T.S, { ...f, p: 0 }, { stand: 0.023, fall: 0.2, points: 0.2, open: [0.09, 0.09], lift: 0.003, edge: null });
    if (it.collar === 'band') O.collar(T.S, { ...f, p: 0 }, { stand: 0.016, open: [0.07, 0.07], lean: 0.35 });
    if (it.collar === 'open') O.collar(new Surface((a, h, o) => T.S.at(a, h - 0.44 * Math.pow(Math.max(0, Math.cos(a)), 5), o), T.S.w), { ...f, p: 0 }, { stand: 0.012, fall: 0.3, points: 0.1, open: [0.2, 0.2], lift: 0.004, lean: 0.25 });
    if (it.collar === 'ruff') for (const [q, r] of [[0.0, 1], [0.012, 0.8]]) ruffle(O, T.S, { ...f, p: 0 }, q, r);
    if (it.collar === 'low') band(O.C, T.S, (u) => [u * TAU, neck], 0.008 * H, 40, t, { side: -1, lift: 0.002, closed: true });
    if (!open) O.hide('chest'); // an open collar shows the breastplate, not the hollow of the shirt
    O.hide('waist', 'spine', 'chestCollar', 'pelvis');
    O.thick(['chest', 'spine2', 'spine1', 'hips'], 0.007);
    O.form = F; O.inner = { S: T.S, F };
  },

  trousers(O, it, ctx) {
    const H = O.H, M = O.M, Y = M.Y, C = O.C, far = FAR();
    const f = cloth(it, it.fit === 'fitted' ? 'cotton' : 'wool'), t = plain(it, 'cotton');
    const loose = { fitted: 0.0025, loose: 0.011, wide: 0.02, breeches: 0.010, shorts: 0.012 }[it.fit] ?? 0.006;
    const boot = ctx.boots?.height, tuck = boot === 'calf' || boot === 'knee';
    const F = O.form.wear(0.003 * H, { loose: 0, at: [[Y.hip, loose * H * 0.4, loose * H * 0.4, loose * H * 0.4]] });
    const yT = Y.waist + 0.004 * H, yC = Y.hip - 0.004 * H, yB = Y.hip - 0.03 * H; // waist, last whole ring, crotch
    const nHalf = far ? 5 : 11, nC = far ? 2 : 4, N = nHalf * 2, rows = far ? 3 : 7;
    const wAt = (y, side, inner) => { // hips give way to the thigh
      const k = sstep(Y.hip + 0.05 * H, Y.hip - 0.055 * H, y) * (inner ? 0.62 : 1);
      const s = O.spine(y).map((v, i) => (i % 2 ? v * (1 - k) : v));
      return s.concat(['thigh_' + side, k]);
    };
    const wrink = far ? null : (th, y) => 0.0016 * H * Math.sin(Math.abs(th) * 9 + (y - Y.hip) / (0.009 * H)) * bell(y, Y.hip - 0.01 * H, 0.03 * H) * Math.max(0, Math.cos(th));
    const pos = (th, y, o) => { F.slice(th, y, o); if (wrink) o.z += wrink(th, y); return o; };
    const hipS = C.sheet(N, rows, (i, j, o) => {
      const th = (i / N) * TAU, y = lerp(yC, yT, j / rows); pos(th, y, o.p);
      const mid = Math.abs(Math.sin(th)) < 0.06, sd = Math.sin(th) >= 0 ? 'L' : 'R';
      o.w = mid ? mix2(wAt(y, 'L'), wAt(y, 'R')) : wAt(y, sd);
      o.u = th * 0.08 * H; o.v = y; o.k = 1 - 0.12 * bell(y, Y.hip, 0.02 * H) * Math.abs(Math.cos(th));
    }, { closed: true, fin: f });
    // legs: half the hip ring plus the crotch seam makes each leg's first ring
    const nR = nHalf + nC, yEnd = it.fit === 'shorts' ? Y.knee + 0.005 * H : it.fit === 'breeches' ? Y.knee - 0.035 * H : tuck ? Y.ankle + M.shin * (boot === 'knee' ? 0.74 : 0.42) : Y.ankle + 0.004 * H;
    const blouse = tuck || it.fit === 'breeches';
    const knee = 0.03 * H;
    const surf = {};
    for (const sd of ['L', 'R']) {
      const sx = sd === 'L' ? 1 : -1, cx = sx * M.hipX, th = 'thigh_' + sd, sh = 'shin_' + sd;
      const rad = (d) => {
        const [w, a, b] = O.leg(d), dEnd = Y.hip - yEnd, u = d / dEnd;
        let e = 0.002 * H + loose * H * (0.55 + 0.45 * sstep(0, 0.7, u)) * (tuck ? 0.7 : 1);
        if (it.fit === 'fitted') e *= 1 + 0.4 * u;
        if (blouse) { e += 0.005 * H * bell(d, dEnd - (tuck ? 0.052 : 0.026) * H, 0.017 * H); e = lerp(e, 0.0022 * H, sstep(dEnd - 0.02 * H, dEnd, d)); }
        return [w + e, a + e, b + e];
      };
      const at = (a, b, o) => { // a: world angle, b = height
        const d = Y.hip - b, [w, fr, bk] = rad(d), c = Math.cos(a), s = Math.sin(a);
        let e = 0;
        if (!far) {
          e = 0.0021 * H * Math.sin((b - Y.knee) / (0.0085 * H) + c) * bell(b, Y.knee, 0.028 * H) * (0.5 - 0.5 * c); // creases behind the knee
          if (!blouse && it.fit !== 'shorts') e += 0.0026 * H * Math.sin((b - yEnd) / (0.0062 * H) + a) * bell(b, yEnd + 0.026 * H, 0.018 * H); // stacked at the shoe
          e += 0.0012 * H * wrinkle(b * 1.4, a * 0.06, 0, O.seed + sx) + 0.0019 * H * Math.sin(b / (0.024 * H) + a * 1.4 + O.seed) * (bell(b, Y.knee + 0.055 * H, 0.045 * H) + 0.7 * bell(b, Y.knee - 0.07 * H, 0.04 * H));
          if (loose > 0.008) e += loose * 0.16 * H * Math.sin(a * 4 + sx) * sstep(0.05 * H, 0.2 * H, d);
        }
        return o.set(cx + s * (w + e), b, c * ((c > 0 ? fr : bk) + e));
      };
      const wLeg = (y) => { const k = sstep(Y.knee + knee, Y.knee - knee, y); return [th, 1 - k, sh, k]; };
      const S = (surf[sd] = new Surface(at, (a, b) => wLeg(b)));
      const ring0 = [];
      for (let i = 0; i <= nHalf; i++) { const q = sx > 0 ? (i / nHalf) * PI : TAU - (i / nHalf) * PI; const p = pos(q, yC, V()); ring0.push({ p, w: i === 0 || i === nHalf ? mix2(wAt(yC, 'L'), wAt(yC, 'R')) : wAt(yC, sd), g: lerp(-0.62, PI + 0.62, i / nHalf) }); }
      for (let i = 1; i < nC; i++) { const t = i / nC, a = ring0[nHalf].p, b = ring0[0].p; const p = V(0, 0, lerp(a.z, b.z, t)); p.y = lerp(yB, yC, Math.pow(Math.abs(t * 2 - 1), 2.2)); ring0.push({ p, w: ['hips', 0.56, 'thigh_L', 0.22, 'thigh_R', 0.22], g: lerp(PI + 0.62, TAU - 0.62, t) }); }
      const merge = 0.085 * H, nM = far ? 1 : 4, len = yC - merge - yEnd, nL = Math.max(1, Math.round(len / (H * (far ? 0.075 : 0.016))));
      const q = V();
      const legS = C.sheet(nR, nM + nL, (i, j, o) => {
        const r = ring0[i % nR], a = sx * r.g; // g: 0 front, PI/2 outside
        const t = Math.min(1, j / nM), y = j <= nM ? 0 : lerp(yC - merge, yEnd, (j - nM) / nL);
        if (j <= nM) {
          at(a, yC - merge, q); o.p.lerpVectors(r.p, q, t); o.p.y = lerp(r.p.y, yC - merge, t);
          const k = Math.sin(t * PI) * 0.004 * H; o.p.x += Math.sin(a) * k;
          const f = sstep(0, 1, t); o.w = r.w.map((v, n) => (n % 2 ? v * (1 - f) : v)).concat([th, f]);
          o.k = (i > nHalf ? lerp(0.7, 1, t) : 1) - 0.115 * Math.abs(Math.cos(a)) * (1 - t);
        } else { at(a, y, o.p); o.w = wLeg(y); o.k = 1 - 0.14 * bell(y, Y.knee, 0.016 * H) * (0.5 - 0.5 * Math.cos(a)); }
        o.u = i * 0.011 * H * (far ? 2 : 1); o.v = o.p.y;
      }, { closed: true, fin: f, flip: sd === 'L' });
      for (let i = 0; i <= nHalf; i++) C.weld(legS.at[i], hipS.at[sx > 0 ? i : N - i]);
      if (it.fit === 'breeches') O.cuff(S, yEnd - 0.003 * H, yEnd + 0.012 * H, t, { lift: 0.0022 }), button(C, S, sx * 1.6, yEnd + 0.004 * H, 0.0035 * H, O.metal, 0.003);
      else if (it.fit === 'shorts') O.cuff(S, yEnd, yEnd + 0.02 * H, it.cuffs === 'yes' ? t : { ...f, p: 0 }, { lift: 0.003 });
      else if (!tuck) O.cuff(S, yEnd, yEnd + (it.cuffs === 'yes' ? 0.024 : 0.006) * H, it.cuffs === 'yes' ? { ...shade(f, 1.08), p: 0 } : f, { lift: it.cuffs === 'yes' ? 0.004 : 0.0012 });
      if (it.stripe === 'yes') band(C, S, (u) => [sx * PI / 2 + 0.0, lerp(yEnd, yC - merge * 0.5, u)], 0.007 * H, 26, t, { side: sx, lift: 0.0012 });
      if (it.patches === 'yes' && !far) { patch(C, S, sx * 0.12, Y.knee + 0.006 * H, 0.75, 0.026 * H, finish(it.alt || it.trim, 'wool', 'stitch', '#e8dcc0'), { lift: 0.0026, na: 4, nb: 4 }); }
      O.hide('thigh_' + sd, 'hipBall_' + sd);
      if (it.fit !== 'shorts') O.hide('knee_' + sd);
      if (yEnd < Y.knee - 0.06 * H) O.hide('shin_' + sd);
    }
    O.hide('pelvis');
    {
      O.waist(F, Y.waist - 0.012 * H, Y.waist + 0.008 * H, { ...shade(f, 0.92), p: 0 }, { lift: 0.0022 });
      if (!far) for (const a of [0.7, -0.7, 2.4, -2.4]) O.pin(F, a, Y.waist - 0.002 * H, 0.003, rbox(0.006 * H, 0.024 * H, 0.003, 0.001), f);
    }
    O.thick(['thigh_L', 'thigh_R'], 0.002 * H + loose * H * 0.6 + 0.002);
    if (yEnd < Y.knee) O.thick(['shin_L', 'shin_R'], 0.002 * H + (blouse ? 0.002 : loose * H * 0.6));
    O.thick(['hips'], 0.006);
    O.form = F; O.legs = surf; O.legEnd = yEnd;
  },

  skirt(O, it, ctx) {
    const H = O.H, M = O.M, Y = M.Y, len = { mini: 0.2, knee: 0.27, calf: 0.35, ankle: 0.43 }[it.length] ?? 0.35;
    const f = cloth(it, 'wool'), t = plain(it, 'wool');
    const flare = (it.cut === 'full' ? 0.085 : 0.05) * (len / 0.35);
    const base = O.form.wear(0.0035 * H, { at: [[Y.hips, 0.002 * H, 0.002 * H, 0.004 * H]] });
    const F = skirtRows(O, base, len, flare, { back: 0.012 });
    const top = F.hOf(Y.waist + 0.004 * H), hem = F.hOf(Y.hips + 0.004 * H - len * H);
    const n = it.cut === 'full' ? 15 : 11, fold = hang(O, n, it.cut === 'full' ? 0.0115 : 0.0075, Y.waist, F.yOf(hem));
    const pleats = (th, h, y) => (FAR() ? 0.011 * H * Math.cos(th * 9) * clamp((Y.waist - y) / (Y.waist - F.yOf(hem)), 0, 1) : fold(th, h, y)) + 0.002 * H * Math.sin(th * n * 2) * bell(y, Y.waist - 0.015 * H, 0.02 * H);
    const trimH = hem + 0.17;
    const T = sheetSkirt(O, { form: F, fin: f, top, hem, fold: pleats, rows: 18, cols: it.cut === 'full' ? 76 : 60 });
    band(O.C, T, (u) => [u * TAU, hem + 0.002], 0.016 * H, FAR() ? 45 : 76, t, { side: 1, lift: 0.0016, closed: true });
    if (it.tiers === 'yes') band(O.C, T, (u) => [u * TAU, trimH + 0.12], 0.005 * H, FAR() ? 45 : 76, t, { side: 1, lift: 0.0016, closed: true });
    O.waist(base, Y.waist - 0.012 * H, Y.waist + 0.010 * H, { ...shade(f, 0.88), p: 0 }, { lift: 0.0025 });
    O.hide('pelvis', 'thigh_L', 'thigh_R', 'hipBall_L', 'hipBall_R', 'knee_L', 'knee_R');
    noteSkirt(O, len, 0.006);
    O.thick(['hips'], 0.006);
    O.form = F;
  },

  stockings(O, it, ctx) {
    const H = O.H, M = O.M, Y = M.Y, f = cloth(it, 'knit'), far = FAR();
    const top = Math.min(O.legEnd ?? 1, 1) < Y.knee + 0.03 * H && O.legs ? O.legEnd + 0.012 * H : Y.knee - 0.03 * H;
    const y1 = Y.ankle - 0.004 * H;
    for (const sd of ['L', 'R']) {
      const cx = (sd === 'L' ? 1 : -1) * M.hipX, th = 'thigh_' + sd, sh = 'shin_' + sd, ft = 'foot_' + sd;
      const at = (a, b, o) => { const [w, fr, bk] = O.leg(Y.hip - b), c = Math.cos(a), e = 0.0013 * H; return o.set(cx + Math.sin(a) * (w + e), b, c * ((c > 0 ? fr : bk) + e)); };
      const wL = (y) => { const k = sstep(Y.knee + 0.025 * H, Y.knee - 0.025 * H, y), q = sstep(Y.ankle + 0.02 * H, Y.ankle - 0.01 * H, y); return [th, 1 - k, sh, k * (1 - q), ft, k * q]; };
      const S = new Surface(at, (a, b) => wL(b)), n = far ? 7 : 16, m = far ? 3 : 14;
      O.C.sheet(n, m, (i, j, o) => { const a = (i / n) * TAU, y = lerp(y1, top, j / m); at(a, y, o.p); o.w = wL(y); o.u = a * 0.025 * H; o.v = y; }, { closed: true, fin: f });
      if (!O.legs) O.cuff(S, top - 0.012 * H, top, finish(it.trim, 'knit'), { lift: 0.0025 });
      O.hide('shin_' + sd, 'ankle_' + sd);
    }
  },

  waistcoat(O, it, ctx) {
    const H = O.H, M = O.M, Y = M.Y, far = FAR();
    const f = cloth(it, 'wool'), t = plain(it, 'silk');
    const F = O.form.wear(0.0045 * H, { shoulder: 0.004 * H, neck: 0.006 * H, loose: 0.06 });
    const long = it.cut === 'long', dbl = it.cut === 'double', bod = it.cut === 'bodice';
    const hemY = (th) => { const c = Math.max(0, Math.cos(th)); return Y.hips - (long ? 0.05 : 0.004) * H - (bod ? 0.03 : 0.02) * H * Math.pow(c, bod ? 5 : 10) + (long ? 0 : 0.01 * H * Math.sin(th) ** 2); };
    const hem = (th) => F.hOf(hemY(th));
    const deep = bod ? 0.62 : dbl ? 0.45 : 0.72; // V or scoop at the front
    const neck = bod ? (th) => 0.9 - 0.62 * Math.pow(Math.max(0, Math.cos(th * 0.92)), 2.2) : (th) => 0.97 - (deep + 0.35) * Math.pow(Math.max(0, Math.cos(th)), 3.2);
    const T = O.torso({ form: F, fin: f, hem, neck, fold: bodice(O, { gather: 0.0006, drag: 0.0018 }), skirt: long, cull: ctx.cover('waistcoat') });
    O.bindHoles(T, t);
    band(O.C, T.S, (u) => [u * TAU, neck(wrapPi(u * TAU)) - 0.002], 0.0085 * H, 60, t, { side: -1, lift: 0.0022, closed: true });
    band(O.C, T.S, (u) => [u * TAU, hem(wrapPi(u * TAU)) + 0.003], 0.0075 * H, 56, t, { side: 1, lift: 0.0018, closed: true });
    const topH = neck(0) - 0.12, botH = hem(0) + 0.32;
    band(O.C, T.S, (u) => [S0(T.S, -0.007 * H, u), lerp(hem(0) + 0.01, neck(0) - 0.01, u)], 0.014 * H, 24, { ...shade(f, 0.94), p: 0 }, { side: -1, lift: 0.0018 });
    if (bod) { // laced front
      if (!far) for (let i = 0; i < 6; i++) { const h0 = lerp(botH, topH, i / 6), h1 = lerp(botH, topH, (i + 1) / 6); for (const s of [1, -1]) { const P = [], W = []; for (let k = 0; k <= 4; k++) { const a = lerp(-0.16, 0.16, k / 4) * s, h = lerp(h0, h1, k / 4), p = T.S.at(a, h, V()); p.addScaledVector(T.S.normal(a, h, V()), 0.0045); P.push(p); W.push(T.S.w(a, h, p)); } O.C.cord(P, W, 0.0014 * H, t, { sides: 4 }); } }
    } else {
      const rows = dbl ? [-0.24, 0.24] : [0];
      for (const a of rows) for (let i = 0; i < 5; i++) button(O.C, T.S, a, lerp(botH, topH, i / 4), 0.0044 * H, metalOf(it.trim), 0.0035);
      if (!long && !far) for (const s of [1, -1]) patch(O.C, T.S, s * 0.62, F.hOf(Y.waist - 0.012 * H), 0.24, 0.045, t, { lift: 0.002, na: 4, nb: 1, rot: s * 0.12 });
    }
    if (it.lapel === 'yes' && !bod) shawlEdge(O, T, t, neck);
    if (long) noteSkirt(O, 0.06, 0.012);
    O.thick(['chest', 'spine2', 'spine1', 'hips'], 0.012);
    O.form = F; O.mid = T; O.lens = T;
  },

  jacket(O, it, ctx) {
    const H = O.H, M = O.M, Y = M.Y, U = M.upperArm, Fa = M.foreArm, far = FAR();
    const c0 = cloth(it, 'wool'), t = plain(it, it.trimStuff || 'felt'), cut = it.cut, f0 = lined(c0, c0.c), f = lined(c0, it.lining || it.cuff || shade(t, 0.62).c);
    const tunic = cut === 'tunic', soft = cut === 'cardigan';
    const len = { cropped: -0.004, hip: 0.075, cardigan: 0.13, frock: 0.27, tailcoat: 0.31, coat: 0.33, courier: 0.27, tunic: 0.12 }[cut] ?? 0.1;
    const loose = { cropped: 0.2, hip: 0.22, cardigan: 0.45, coat: 0.12, courier: 0.05, tunic: 0.1 }[cut] ?? 0.05, nip = ctx.has('sash') ? -0.0035 : { coat: 0.0035, frock: 0.004, tailcoat: 0.004, courier: 0.003, tunic: 0.003, hip: 0.002 }[cut] ?? 0; // tailored in at the waist
    const over = O.form.wear((ctx.has('sash')?.style === 'baldric' && cut !== 'tunic' ? 0.0115 : 0.0065) * H, { shoulder: 0.007 * H, neck: 0.009 * H, loose, pad: soft ? 0 : 0.0075 * H, at: nip ? [[Y.waist, -nip * H, -nip * 0.3 * H, -nip * H, 0.026]] : [] });
    const flare = { frock: 0.072, coat: 0.074, courier: 0.078, tailcoat: 0.05, cardigan: 0.02, tunic: 0.03, hip: 0.018 }[cut] ?? 0;
    const F = len > 0.05 ? skirtRows(O, over, len, flare, { back: cut === 'courier' || cut === 'coat' ? 0.02 : 0.008 }) : over;
    const y0 = Y.hips + 0.004 * H - len * H;
    const hem = cut === 'tailcoat' ? (th) => F.hOf(lerp(Y.waist - 0.022 * H, y0, sstep(1.15, 2.1, Math.abs(th))) + 0.0) : cut === 'courier' ? (th) => F.hOf(y0 + 0.022 * H * Math.pow(Math.max(0, Math.cos(th)), 2)) : F.hOf(y0);
    const hHem = typeof hem === 'function' ? hem(0) : hem, hW = F.hOf(Y.waist);
    // the opening: buttoned at the waist, or hanging open; above the break it runs off to the neck
    const brk = { cropped: -0.9, hip: -0.95, cardigan: -1.0, frock: -0.75, tailcoat: -0.75, coat: -0.6, courier: -0.72, tunic: 0.95 }[cut] ?? -0.8;
    const gap = it.worn === 'open' ? { cropped: 0.3, tailcoat: 0.36, courier: 0.32 }[cut] ?? 0.34 : tunic ? -0.32 : -0.07;
    const away = cut === 'courier' ? 0.55 : cut === 'tailcoat' ? 0.3 : 0.24; // front edges fall apart below the waist
    const open = (h) => {
      if (tunic) return [-0.32 + 0.1 * sstep(hW, hHem, h), 0.32];
      const up = Math.pow(sstep(brk, 1.0, h) * 0.5 + clamp((h - brk) / (1.0 - brk), 0, 1) * 0.5, 0.9);
      const dn_ = h < hW ? away * clamp((hW - h) / Math.max(0.3, hW - hHem), 0, 1) : 0;
      const e = Math.max(gap, 0) + up * (0.86 - Math.max(gap, 0)) + dn_;
      return gap < 0 ? [lerp(gap, e, sstep(0, 0.2, up + dn_)), Math.max(0.0, e)] : [e, e];
    };
    const folds = hang(O, cut === 'courier' || cut === 'frock' ? 9 : 7, cut === 'courier' ? 0.0105 : 0.0065, Y.waist - 0.01 * H, y0, 0, 0.9);
    // an inverted pleat down the middle of the back, so that the skirts can swing
    const pleat = (th, y) => { const k = sstep(Y.waist - 0.02 * H, y0, y), q = PI - Math.abs(th); return k * H * (0.012 * bell(q, 0.26, 0.09) - 0.02 * bell(q, 0, 0.12)); };
    const bd = bodice(O, { gather: soft ? 0.002 : 0.0007, drag: 0.003 });
    const T = O.torso({ form: F, fin: f0, paint: (th, h, y) => (y < Y.waist ? f : null), hem, neck: 0.97, open, lift: gap < 0 ? 0.0022 : 0, skirt: len > 0.05, dense: cut === 'courier' ? 1.8 : 1.1, fold: far ? null : (th, h, y) => bd(th, h, y) + (len > 0.1 ? folds(th, h, y) * sstep(0.2, 0.9, Math.abs(th)) + pleat(th, y) : 0) });
    O.lens = gap < 0 ? T : O.lens;
    // edges
    const eW = it.edge === 'wide' ? 0.014 : 0.0065;
    O.frontEdges(T, eW * H, t, { to: tunic ? 0.94 : 0.93, n: 40 });
    O.hemBand(T, eW * H, t);
    // sleeves and cuffs
    const end = U + Fa * (cut === 'cardigan' ? 0.96 : 0.93);
    const S = O.sleeves(T, { fin: f0, end, ease: (soft ? 0.0095 : 0.0085) * H, pad: soft ? 0 : 0.003 * H, wide: soft ? 0.006 * H : 0.0035 * H, edge: t });
    for (const sd of ['L', 'R']) {
      const cf = it.cuffs === 'deep' ? (it.cuff ? finish(it.cuff, 'wool') : t) : it.cuffs === 'fur' ? finish(it.trim, 'felt') : { ...shade(f, 0.95), p: 0 };
      const hgt = it.cuffs === 'deep' ? 0.05 : it.cuffs === 'fur' ? 0.03 : 0.022;
      O.cuff(S[sd], -end, -(end - hgt * H), cf, { lift: it.cuffs === 'fur' ? 0.012 : 0.0045, flare: it.cuffs === 'deep' ? 0.007 : 0.001, edge: it.cuffs === 'deep' ? metalOf(it.trim2 || '#c9a45c') : null });
      if (it.cuffs !== 'fur') for (let i = 0; i < (it.cuffs === 'deep' ? 3 : 2); i++) button(O.C, S[sd], 2.5, -(end - (0.008 + i * 0.013) * H), 0.0035 * H, metalOf(it.buttons || '#c9a45c'), it.cuffs === 'deep' ? 0.008 : 0.006);
      if (it.patches === 'yes' && !far) patch(O.C, S[sd], PI + (sd === 'L' ? -0.2 : 0.3), -U, 0.8, 0.03 * H, finish(it.alt || '#8a5a34', 'suede', 'stitch', '#e8dcc0'), { lift: 0.0035, na: 4, nb: 4 });
      if (it.patches === 'yes' && !far && sd === 'L') patch(O.C, S[sd], 1.4, -U * 0.55, 0.6, 0.02 * H, finish(it.alt2 || '#c79a3a', 'cotton', 'stitch', '#e8dcc0'), { lift: 0.003, na: 4, nb: 3, rot: 0.2 });
    }
    // collar, lapels, fastening
    const bt = metalOf(it.buttons || (tunic ? '#c9a45c' : it.trim));
    if (tunic) {
      O.collar(T.S, t, { h0: 0.95, stand: 0.026, open: [0.05, 0.05], lean: 0.3, wide: 0.004 * H });
      for (const s of [1, -1]) for (let i = 0; i < 6; i++) button(O.C, T.S, s * lerp(0.2, 0.3, i / 5), lerp(hW - 0.05, 0.6, i / 5), 0.0046 * H, bt, s > 0 ? 0.0045 : 0.002);
      band(O.C, T.S, (u) => [-0.32, lerp(hW, 0.92, u)], 0.004 * H, 24, t, { side: -1, lift: 0.0045 });
    } else {
      const lapF = it.lapel === 'trim' ? t : { ...shade(f, 1.06), p: 0 };
      O.lapels(T, lapF, { from: brk - 0.05, to: 0.93, width: { coat: 0.056, courier: 0.046, frock: 0.044, tailcoat: 0.042, cardigan: 0.026, cropped: 0.034 }[cut] ?? 0.036, notch: 0.68, peak: cut === 'tailcoat' ? 0.12 : 0, lift: 0.0042 });
      const e = open(0.93);
      O.collar(T.S, it.cuffs === 'fur' ? finish(it.trim, 'felt') : it.lapel === 'trim' || it.collarTrim === 'yes' ? t : lapF, { h0: 0.93, stand: ctx.has('scarf') ? 0.009 : 0.017, fall: cut === 'coat' ? 0.42 : 0.28, points: 0.06, open: [Math.max(0.55, e[0] - 0.12), Math.max(0.55, e[1] - 0.12)], lift: it.cuffs === 'fur' ? 0.011 : 0.005, lean: 0.45, wide: 0.004 * H });
      if (gap < 0) for (let i = 0; i < 3; i++) button(O.C, T.S, 0.09, lerp(hW - 0.12, brk + 0.02, i / 2), 0.0052 * H, bt, 0.005);
      else for (const s of [1, -1]) for (let i = 0; i < 3; i++) button(O.C, T.S, s * (open(lerp(hW, brk, i / 2))[0] + 0.13), lerp(hW - 0.1, brk + 0.05, i / 2), 0.0046 * H, bt, 0.003);
    }
    // pockets, back seam, vent, half belt
    const ph = F.hOf(cut === 'cropped' ? Y.chest : Y.hips - 0.006 * H);
    if (cut !== 'tailcoat' && !far) for (const s of [1, -1]) flap(O, T.S, s * 0.92, ph, 0.026 * H, it.lapel === 'trim' ? t : { ...f, p: 0 }, bt);
    if (!far) {
      band(O.C, T.S, (u) => [PI, lerp(hHem < hW ? F.hOf(y0) + 0.05 : hW, 0.86, u)], 0.0016 * H, 36, shade(f, 0.7), { side: 1, lift: 0.0006 });
      if (cut !== 'cropped' && !soft) { O.waist(F, Y.waist - 0.004 * H, Y.waist + 0.012 * H, { ...f, p: 0 }, { lift: 0.0035, n: 14, range: [PI - 0.75, PI + 0.75] }); for (const s of [1, -1]) button(O.C, T.S, PI + s * 0.4, hW + 0.05, 0.005 * H, bt, 0.007); }
    }
    if (it.yoke === 'yes') yoke(O, T.S, { ...shade(f0, 0.9), p: 0 }, t, bt);
    if (it.epaulets === 'yes') for (const s of [1, -1]) patch(O.C, T.S, s * PI / 2, 0.68, 0.2, 0.17, t, { lift: 0.004, na: 2, nb: 5 });
    if (it.patches === 'yes' && !far) {
      patch(O.C, T.S, 0.85, F.hOf(Y.spine2 + 0.01 * H), 0.22, 0.16, finish(it.alt || '#8a5a34', 'cotton', 'stitch', '#e8dcc0'), { lift: 0.0026, na: 3, nb: 3, rot: -0.15 });
      patch(O.C, T.S, PI + 0.5, 0.0, 0.26, 0.2, finish(it.alt2 || '#c79a3a', 'cotton', 'stitch', '#3a3026'), { lift: 0.0026, na: 3, nb: 3, rot: 0.2 });
    }
    if (len > 0.05) noteSkirt(O, len, 0.018);
    O.thick(['chest', 'spine2', 'spine1', 'hips'], 0.018);
    O.form = F; O.coat = T;
  },

  robe(O, it, ctx) {
    const H = O.H, M = O.M, Y = M.Y, U = M.upperArm, Fa = M.foreArm, far = FAR();
    const f = cloth(it, 'wool'), t = plain(it, 'silk'), len = 0.45, isOpen = it.cut === 'open';
    const over = O.form.wear(0.008 * H, { shoulder: 0.008 * H, neck: 0.009 * H, loose: 0.55 });
    const F = skirtRows(O, over, len, ctx.has('skirt') ? 0.082 : 0.06, { back: 0.02 }), y0 = Y.hips + 0.004 * H - len * H, hHem = F.hOf(y0);
    const open = isOpen ? (h) => { const e = 0.2 + 0.5 * sstep(-0.6, 1, h) + 0.12 * sstep(-1.5, hHem, h); return [e, e]; } : (h) => { const e = 0.6 * Math.pow(sstep(-0.15, 1, h), 1.2); return [e - 0.05, e]; };
    const folds = hang(O, 10, 0.007, Y.chest, y0, 0, 0.8);
    const yoke = 0.52; // pleats released from the yoke at the back
    const T = O.torso({ form: F, fin: f, hem: hHem, neck: 0.96, open, skirt: true, dense: 1.3, lift: isOpen ? 0 : 0.0025, fold: far ? null : (th, h, y) => folds(th, h, y) + 0.0035 * H * Math.sin(th * 20) * sstep(yoke, yoke - 0.25, h) * sstep(1.7, 2.6, Math.abs(th)) * (1 - sstep(Y.hips, y0, y) * 0.5) });
    O.frontEdges(T, 0.021 * H, t, { to: 0.94, n: 44, lift: 0.0026 });
    O.hemBand(T, 0.014 * H, t);
    const S = O.sleeves(T, { fin: f, end: U + Fa * 0.98, ease: 0.0105 * H, bell: 0.046 * H, edge: t });
    for (const sd of ['L', 'R']) O.cuff(S[sd], -(U + Fa * 0.98), -(U + Fa * 0.86), t, { lift: 0.0045, n: 44 });
    O.collar(T.S, t, { h0: 0.95, stand: 0.024, open: [Math.max(0.3, open(0.95)[0]), Math.max(0.3, open(0.95)[1])], lean: 0.3, wide: 0.006 * H });
    if (it.hood === 'yes') hood(O, T.S, f, t);
    if (!far) for (const s of [1, -1]) patch(O.C, T.S, s * 1.0, F.hOf(Y.hips - 0.03 * H), 0.24, 0.03, t, { lift: 0.0028, nb: 1, na: 4 });
    O.relief = far ? 0 : 0.0075 * H;
    noteSkirt(O, len, 0.018);
    O.thick(['chest', 'spine2', 'spine1', 'hips'], 0.02);
    if (!isOpen) O.lens = T;
    O.form = F; O.coat = T;
  },

  apron(O, it, ctx) {
    const H = O.H, M = O.M, Y = M.Y, f = cloth(it, 'suede'), t = plain(it, 'leather'), far = FAR(), C = O.C;
    const base = O.form.wear((far ? 0.01 : ctx.has('waistcoat')?.cut === 'bodice' ? 0.0075 : 0.0045) * H, { loose: 0.25 }), len = it.length === 'calf' ? 0.32 : 0.235;
    const F = ctx.has('skirt') ? O.form.wear((far ? 0.01 : ctx.has('waistcoat')?.cut === 'bodice' ? 0.0075 : 0.0045) * H, { at: [[Y.hip - 0.2 * H, 0.014 * H, 0.014 * H, 0, 0.12], [Y.hips, 0.005 * H, 0.006 * H, 0, 0.05]] }) : skirtRows(O, base, len, 0.03, { front: 0.008 }), hem = F.hOf(Y.hips + 0.004 * H - len * H), top = it.bib === 'no' ? F.hOf(Y.waist + 0.012 * H) : -0.05, hW = F.hOf(Y.waist);
    const side = curve([hem, hW - 0.4, hW, hW + 0.35, top + 0.01], [1.2, 1.25, 1.22, 0.72, 0.5]);
    const free = Y.hips - 0.012 * H;
    const S = new Surface((a, h, o) => { F.point(a, h, o); if (!far) o.z += 0.004 * H * Math.sin(a * 6 + O.seed) * sstep(hW, hem, h) + 0.001 * H * wrinkle(a * 0.5, h * 0.08, 0, O.seed); return o; }, (a, h, p) => (p.y < free ? O.skirtW(a, p.y) : O.torsoW(a, h, p.y)));
    const n = far ? 5 : 16, m = far ? 6 : 24;
    C.sheet(n, m, (i, j, o) => { const h = lerp(hem, top, j / m), a = lerp(-1, 1, i / n) * side(h); S.at(a, h, o.p); o.w = S.w(a, h, o.p); o.u = a * 0.08 * H; o.v = h * 0.09 * H; o.k = 1 - 0.1 * bell(h, hW, 0.15); if (it.soot !== 'no') o.k *= 1 - 0.22 * O.wear * (0.5 + 0.5 * Math.sin(a * 9 + h * 5 + O.seed)) * sstep(hW + 0.5, hem, h); }, { fin: f });
    for (const s of [1, -1]) band(C, S, (u) => { const h = lerp(hem, top, u); return [s * side(h), h]; }, 0.006 * H, 28, t, { side: s, lift: 0.0018 });
    band(C, S, (u) => [lerp(-1, 1, u) * side(hem), hem], 0.006 * H, 20, t, { side: 1, lift: 0.0018 });
    band(C, S, (u) => [lerp(-1, 1, u) * side(top), top], 0.010 * H, 14, t, { side: -1, lift: 0.0018 });
    // pocket, straps over the shoulders, ties round the back
    if (!far) { patch(C, S, 0, hW - 0.62, 0.5, 0.24, shade(f, 0.94), { lift: 0.0045, na: 6, nb: 4, edge: t }); if (it.bib !== 'no') patch(C, S, 0.24, -0.42, 0.13, 0.17, shade(f, 0.94), { lift: 0.003, na: 3, nb: 3 }); }
    if (it.bib !== 'no') for (const s of [1, -1]) O.strap(base, [[s * 0.44, top - 0.05], [s * 0.62, 0.3], [s * 1.35, 0.78], [s * 2.3, 0.5], [s * 2.75, -0.3], [s * 2.6, hW]], 0.0085 * H, t, 0.004);
    O.waist(base, Y.waist - 0.006 * H, Y.waist + 0.008 * H, t, { lift: 0.0045 });
    O.thick(['chest', 'spine2', 'spine1', 'hips'], 0.02);
    noteSkirt(O, len, 0.02);
    O.form = base; O.lens = null; O.apron = S;
  },

  braces(O, it) {
    const H = O.H, Y = O.M.Y, f = cloth(it, 'leather'), hW = O.form.hOf(Y.waist);
    for (const s of [1, -1]) {
      O.strap(O.form, [[s * 0.55, hW], [s * 0.6, -0.4], [s * 0.72, 0.35], [s * 1.4, 0.74], [s * 2.35, 0.45], [s * 2.8, -0.4], [s * 2.95, hW]], 0.0085 * H, f, 0.0028);
      O.pin(O.form, s * 0.57, Y.waist + 0.022 * H, 0.005, rbox(0.017 * H, 0.014 * H, 0.003, 0.001), O.metal);
    }
  },

  /** Work dungarees' bib: goes over the trousers it matches. */
  bib(O, it) {
    const H = O.H, Y = O.M.Y, f = cloth(it, 'cotton'), t = plain(it, 'cotton'), F = O.form.wear(0.004 * H), hW = F.hOf(Y.waist), C = O.C;
    const S = new Surface((a, h, o) => F.point(a, h, o), (a, h, p) => O.torsoW(a, h, p.y)), side = curve([hW, -0.6, -0.05], [1.5, 0.78, 0.6]), n = FAR() ? 4 : 12, m = FAR() ? 2 : 10;
    for (const b of [0, PI]) {
      const top = b ? 0.1 : -0.05;
      C.sheet(n, m, (i, j, o) => { const h = lerp(hW, top, j / m), a = b + lerp(-1, 1, i / n) * side(h); S.at(a, h, o.p); o.w = S.w(a, h, o.p); o.u = a * 0.08 * H; o.v = h * 0.09 * H; }, { fin: f });
      for (const s of [1, -1]) band(C, S, (u) => { const h = lerp(hW, top, u); return [b + s * side(h), h]; }, 0.005 * H, 12, t, { side: s, lift: 0.0016 });
      band(C, S, (u) => [b + lerp(-1, 1, u) * side(top), top], 0.009 * H, 12, t, { side: -1, lift: 0.0018 });
    }
    patch(C, S, 0, -0.5, 0.34, 0.24, shade(f, 1.05), { lift: 0.003, na: 4, nb: 4, edge: t });
    for (const s of [1, -1]) { O.strap(F, [[s * 0.5, -0.1], [s * 0.66, 0.35], [s * 1.35, 0.76], [s * 2.4, 0.48], [s * 2.7, 0.0]], 0.011 * H, f, 0.003); button(C, S, s * 0.5, -0.1, 0.006 * H, O.metal, 0.007); }
    O.form = F; O.thick(['chest', 'spine2', 'spine1'], 0.012);
  },

  belt(O, it, ctx) {
    const H = O.H, Y = O.M.Y, f = cloth(it, 'leather'), C = O.C, F = O.form, y = Y.waist - (it.low === 'yes' ? 0.02 : 0.002) * H, hgt = it.wide === 'yes' ? 0.017 : 0.0105;
    const B = O.waist(F, y - hgt * H, y + hgt * H, f, { lift: 0.0042 + O.relief, tilt: it.low === 'yes' ? -0.006 * H : 0 });
    const m = metalOf(it.trim), dy = it.low === 'yes' ? -0.006 * H : 0;
    if (!FAR()) {
      const fr = new THREE.TorusGeometry(hgt * H * 1.15, 0.0017 * H, 5, 4); fr.rotateZ(PI / 4); fr.scale(1.15, 1, 1);
      O.pin(F, 0, y + dy, 0.0068, fr, m); O.pin(F, 0, y + dy, 0.0066, xf(cyl(0.0011 * H, 0.0011 * H, hgt * H * 1.9, 5), [0.003 * H, 0, 0], [0, 0, 82]), m);
      O.pin(F, 0.3, y + dy * 0.9, 0.0055, rbox(0.005 * H, hgt * 2.3 * H, 0.004, 0.001), f);
    } else O.pin(F, 0, y + dy, 0.006, rbox(hgt * 2.2 * H, hgt * 2 * H, 0.004, 0.001), m);
    void B;
    if (it.tools === 'yes') {
      pouch(O, F, 1.35, y - 0.018 * H, 0.03 * H, 0.032 * H, shade(f, 0.92), m);
      pouch(O, F, 2.35, y - 0.016 * H, 0.026 * H, 0.028 * H, shade(f, 1.1), m);
      if (!FAR()) { // hammer and spanner in loops on the right hip
        O.pin(F, -1.45, y - 0.03 * H, 0.012 * H, xf(cyl(0.0034 * H, 0.0042 * H, 0.1 * H, 7), [0, 0, 0], [0, 0, 4]), finish('#7a5430', 'wood'));
        O.pin(F, -1.45, y + 0.022 * H, 0.012 * H, rbox(0.04 * H, 0.012 * H, 0.012 * H, 0.002), finish(METAL_COLORS.steel, 'steel'));
        O.pin(F, -1.05, y - 0.028 * H, 0.008 * H, xf(rbox(0.007 * H, 0.075 * H, 0.003 * H, 0.001), [0, 0, 0], [0, 0, -6]), finish(METAL_COLORS.steel, 'steel'));
        O.pin(F, -1.05, y + 0.014 * H, 0.008 * H, torus(0.007 * H, 0.0026 * H, 5, 10, PI * 1.5), finish(METAL_COLORS.steel, 'steel'));
        O.pin(F, -1.25, y, 0.007, rbox(0.04 * H, 0.012 * H, 0.004, 0.001), f);
      }
    }
    if (it.keys === 'yes' && !FAR()) {
      O.pin(F, -1.0, y - 0.022 * H, 0.008 * H, torus(0.013 * H, 0.0015 * H, 5, 16), O.metal);
      for (const [q, r] of [[-0.4, 0], [-0.1, 6], [0.25, -4]]) { const k = q * 0.02 * H; O.pin(F, -1.0, y - 0.045 * H, 0.009 * H, xf(rbox(0.0026 * H, 0.03 * H, 0.0022 * H, 0.0006), [k, 0, 0], [0, 0, r]), finish(q ? METAL_COLORS.steel : METAL_COLORS.brass, 'steel')); O.pin(F, -1.0, y - 0.058 * H, 0.009 * H, xf(rbox(0.009 * H, 0.006 * H, 0.002 * H, 0.0006), [k + 0.004 * H, 0, 0], [0, 0, r]), finish(METAL_COLORS.steel, 'steel')); O.pin(F, -1.0, y - 0.031 * H, 0.009 * H, xf(torus(0.0045 * H, 0.0014 * H, 4, 9), [k * 0.6, 0, 0]), finish(METAL_COLORS.brass, 'brass')); }
    }
    if (it.lantern === 'yes') lantern(O, F, 1.75, y);
    O.thick(['hips'], 0.004);
  },

  sash(O, it, ctx) {
    const H = O.H, Y = O.M.Y, f = cloth(it, 'silk'), t = plain(it, 'silk'), F = O.form;
    if (it.style === 'baldric') O.strap(F, [[1.25, F.hOf(Y.hips + 0.01 * H)], [0.55, -0.75], [-0.15, 0.0], [-0.75, 0.5], [-1.45, 0.8], [-2.3, 0.45], [-2.95, -0.4], [2.6 - TAU, -1.1], [1.7 - TAU, F.hOf(Y.hips + 0.015 * H)]], 0.021 * H, f, 0.0075, { fold: 0.0014 * H, edge: t });
    else {
      O.waist(F, Y.waist - 0.022 * H, Y.waist + 0.024 * H, f, { lift: 0.0035 + O.relief, fold: 0.0028 * H, bulge: 0.002 * H });
      // knot and two falls on the left hip
      const a = ctx.over && ctx.has('jacket')?.worn === 'open' ? 0.2 : 1.0; O.pin(F, a, Y.waist, 0.004 * H, xf(sphere(1, 10, 7), [0, 0, 0], [0, 0, 20], [0.017 * H, 0.013 * H, 0.010 * H]), f);
      for (const [da, l, r] of [[-0.12, 0.17, 5], [0.12, 0.13, -8]]) O.fall(F, a + da, Y.waist - 0.004 * H, l * H, 0.036 * H, f, t, r);
    }
  },

  armor(O, it) {
    const H = O.H, M = O.M, C = O.C, st = finish(it.color, 'steel'), t = finish(it.trim, 'brass'), F = O.form.wear(0.004 * H, { loose: 0.1 }), far = FAR();
    // breastplate with a raised medial ridge and a brass-bound edge
    const S = new Surface((a, h, o) => { F.point(a, h, o); o.z += 0.012 * H * Math.exp(-Math.abs(a) * 5) + 0.004 * H * Math.max(0, Math.cos(a)); return o; }, (a, h, p) => O.torsoW(a * 0.5, Math.min(h, 0.1), p.y));
    const bot = F.hOf(M.Y.spine2 + 0.015 * H), top = 0.52, side = curve([bot, -0.5, -0.1, 0.25, top], [1.22, 1.16, 0.92, 0.72, 0.68]), n = far ? 6 : 18, m = far ? 3 : 12;
    const topH = (a) => top - 0.34 * Math.pow(Math.max(0, Math.cos(a * 1.8)), 2), botH = (a) => bot - 0.25 * Math.pow(Math.max(0, Math.cos(a)), 6);
    const at = (i, j) => { const u = lerp(-1, 1, i / n), h0 = lerp(bot, top, j / m), a = u * side(h0); return [a, lerp(botH(a), topH(a), j / m)]; };
    C.sheet(n, m, (i, j, o) => { const [a, h] = at(i, j); S.at(a, h, o.p); o.w = S.w(a, h, o.p); o.u = a * 0.08; o.v = h * 0.09; o.k = 0.92 + 0.1 * Math.sin(i * 2.1 + j) * O.wear; }, { fin: st });
    for (const s of [1, -1]) band(C, S, (u) => { const h = lerp(bot, top, u), a = s * side(h); return [a, lerp(botH(a), topH(a), u)]; }, 0.005 * H, 18, t, { side: s, lift: 0.0022 });
    band(C, S, (u) => { const a = lerp(-1, 1, u) * side(top); return [a, topH(a)]; }, 0.005 * H, 18, t, { side: -1, lift: 0.0022 });
    band(C, S, (u) => { const a = lerp(-1, 1, u) * side(bot); return [a, botH(a)]; }, 0.005 * H, 18, t, { side: 1, lift: 0.0022 });
    // layered pauldrons that ride the arm
    for (const sd of ['L', 'R']) {
      const sx = sd === 'L' ? 1 : -1, J = V().setFromMatrixPosition(O.rig.bones['upperArm_' + sd].matrixWorld), r0 = O.arm(0)[0] + 0.021 * H;
      for (let k = 0; k < (far ? 1 : 3); k++) {
        const r = r0 * (1.1 - k * 0.05), a0 = k * 0.42, nu = far ? 7 : 14, nv = far ? 2 : 4;
        const q = (u, v, o) => { const a = lerp(-1.35, 1.35, u), e = lerp(a0 - (k ? 0.12 : 0.5), a0 + 0.62, v); /* e: 0 = up, PI/2 = out */ return o.set(J.x + sx * Math.sin(e) * Math.cos(a) * r, J.y + Math.cos(e) * r * 0.95 + 0.002 * H, J.z + Math.sin(a) * r * lerp(0.85, 1.02, v)); };
        const w = k === 0 ? ['clav_' + sd, 0.55, 'upperArm_' + sd, 0.45] : ['upperArm_' + sd, 0.6 + k * 0.2, 'clav_' + sd, 0.4 - k * 0.2];
        C.sheet(nu, nv, (i, j, o) => { q(i / nu, j / nv, o.p); o.w = w; o.k = 0.95; }, { fin: st, flip: sx < 0 });
        const P = []; for (let i = 0; i <= nu; i++) P.push(q(i / nu, 1, V())); C.cord(P, P.map(() => w), 0.0018 * H, t, { sides: 4 });
      }
    }
    O.collar(new Surface((a, h, o) => F.point(a, h, o), (a, h, p) => O.torsoW(a, h, p.y)), st, { h0: 0.86, stand: 0.02, open: [0.02, 0.02], lean: 0.25, wide: 0.012 * H });
    O.thick(['chest'], 0.024); O.lens = { S, g: {}, F };
  },

  cape(O, it, ctx) {
    const H = O.H, M = O.M, Y = M.Y, f = cloth(it, 'wool'), t = plain(it, 'silk'), far = FAR(), C = O.C;
    const st = it.style, J = M.shoulderX + O.arm(0)[0];
    // the cloak form clears the arms: it widens from the shoulder line down
    const bot = { half: Y.waist - 0.02 * H, shawl: Y.spine2 + 0.01 * H, poncho: Y.waist - 0.005 * H, long: Y.knee + 0.08 * H }[st] ?? Y.waist;
    const w0 = J + 0.019 * H, F = Object.assign(new TorsoForm(), O.form.wear(0.008 * H, { loose: 1, shoulder: 0.012 * H, neck: 0.008 * H }));
    F.ys = [bot - 0.02 * H, lerp(bot, F.yA, 0.55), F.yA]; const wide = st === 'long' ? 0.06 : 0.022;
    F.w = [w0 + wide * H, w0 + wide * 0.6 * H, w0 + 0.004 * H]; F.f = [Math.max(O.form.ff(Y.waist), M.chestD) + 0.035 * H, M.chestD + 0.038 * H, M.chestD + 0.022 * H + M.bust]; F.b = [Math.max(M.pelvisD, M.chestD) + (st === 'long' ? 0.088 : 0.036) * H, M.chestD + (st === 'long' ? 0.054 : 0.034) * H, M.chestD + 0.022 * H]; F.n = [2.1, 2.15, 2.3];
    F.edge = J + 0.012 * H; F.yTop = Y.shoulder + O.arm(0)[0] + 0.02 * H; F._prep();
    const ragged = it.ragged === 'yes', hB = F.hOf(bot);
    const hem = (th) => hB + (st === 'poncho' ? -0.95 : st === 'shawl' ? -0.5 : 0) * Math.pow(Math.abs(Math.cos(th)), 3) + (ragged ? 0.12 * Math.sin(th * 13 + O.seed) + 0.09 * Math.sin(th * 29) : 0);
    const e0 = st === 'half' ? 1.35 : st === 'poncho' ? 0 : st === 'long' ? 0.9 : 0.16;
    const folds = hang(O, 13, 0.0085, F.yOf(0.35), bot, 2, 0.7);
    const left = st === 'half'; // half capes hang from the left shoulder only
    const w = (th, h, p) => {
      const q = wrapPi(th), side = sstep(st === 'shawl' ? 0.2 : 0.4, st === 'shawl' ? 0.8 : 0.95, Math.abs(Math.sin(q))), sd = q > 0 ? 'L' : 'R', d = sstep(0.7, -0.4, h);
      const up = side * d * 0.78, c = side * lerp(0.35, 0.15, d), W = O.spine(Math.max(p.y, Y.spine2 - 0.02 * H)).map((v, i) => (i % 2 ? v * (1 - up - c) : v));
      if (st === 'long' && p.y < Y.hips) return O.skirtW(th, p.y);
      if (st === 'long') { const k = sstep(Y.waist + 0.04 * H, Y.hips, p.y); W.forEach((v, i) => { if (i % 2) W[i] = v; }); W.push('upperArm_' + sd, up * (1 - k), 'clav_' + sd, c); return W; }
      W.push('upperArm_' + sd, up, 'clav_' + sd, c); return W;
    };
    const S = new Surface((th, h, o) => { F.point(th, h, o); if (!far) { const m = folds(wrapPi(th), h, o.y); const l = Math.hypot(o.x, o.z) || 1; o.x += (o.x / l) * m; o.z += (o.z / l) * m; } return o; }, w);
    const a0 = left ? 0.75 : e0, a1 = left ? PI + 0.55 : TAU - e0, n = far ? 14 : left ? 34 : 56, m = far ? 4 : 15, neck = left ? 0.72 : 0.93;
    const row = (t) => t; // hem to neck
    C.sheet(n, m, (i, j, o) => { const a = lerp(a0, a1, i / n), h = lerp(hem(wrapPi(a)), neck, row(j / m)); S.at(a, h, o.p); o.w = w(a, h, o.p); o.u = a * 0.1 * H; o.v = o.p.y; o.k = 1 - 0.1 * (0.5 + 0.5 * Math.sin(a * 13 + 2)) * sstep(0.5, -0.8, h); }, { closed: st === 'poncho', fin: f });
    if (!ragged) band(C, S, (u) => { const a = lerp(a0, a1, u); return [a, hem(wrapPi(a)) + 0.002]; }, 0.012 * H, far ? 35 : 56, t, { side: 1, lift: 0.002, closed: st === 'poncho' });
    if (st !== 'poncho') { band(C, S, (u) => [a0, lerp(hem(a0), neck, u)], 0.010 * H, 16, t, { side: -1, lift: 0.002 }); band(C, S, (u) => [a1, lerp(hem(wrapPi(a1)), neck, u)], 0.010 * H, 16, t, { side: 1, lift: 0.002 }); }
    if (st === 'shawl') { // rolled neck, brooch, fringe
      O.collar(S, f, { h0: 0.9, stand: 0.012, fall: 0.35, points: 0.15, open: [0.16, 0.16], lift: 0.009, lean: 0.15, wide: 0.012 * H });
      if (!far) { const P = 76; for (let i = 0; i < P; i++) { const a = lerp(a0, a1, (i + 0.5) / P), h = hem(wrapPi(a)), p = S.at(a, h, V()), q = p.clone(); q.y -= 0.017 * H; q.x += 0.001 * Math.sin(i * 7); C.cord([p, q], [w(a, h, p), w(a, h, p)], 0.0014 * H, t, { sides: 3, ends: false }); } }
      O.brooch(S, 0, 0.36, 0.009 * H);
    } else if (st === 'poncho') O.collar(S, f, { h0: 0.88, stand: 0.026, fall: 0.3, points: 0.1, open: [0.0, 0.0], lift: 0.011, lean: 0.05, wide: 0.016 * H });
    else if (st === 'long') { O.collar(S, t, { h0: 0.9, stand: 0.02, fall: 0.4, points: 0, open: [e0 - 0.2, e0 - 0.2], lift: 0.006, lean: 0.15, wide: 0.012 * H }); O.strap(F, [[0.62, 0.66], [0, 0.5], [-0.62, 0.66]], 0.0042 * H, finish('#c9a45c', 'brass'), 0.004); }
    else { O.strap(F, [[0.8, 0.66], [0.2, 0.48], [-0.6, 0.5], [-1.4, 0.72], [-2.4, 0.6], [-2.6, 0.62]], 0.0055 * H, t, -0.004); O.brooch(S, 0.86, 0.6, 0.009 * H); }
    if (it.patches === 'yes' && !far) { patch(C, S, 0.75, hB + 0.55, 0.24, 0.2, finish(it.alt || it.trim, 'cotton', 'stitch', '#d8ccb4'), { lift: 0.0025, na: 4, nb: 4, rot: 0.3 }); patch(C, S, 3.6, hB + 0.7, 0.28, 0.22, finish(it.alt || it.trim, 'wool', 'stitch', '#d8ccb4'), { lift: 0.0025, na: 4, nb: 4, rot: -0.2 }); patch(C, S, -0.6, 0.05, 0.16, 0.16, shade(f, 0.8), { lift: 0.0025, na: 4, nb: 4 }); }
    if (st === 'long') { noteSkirt(O, 0.2, 0.03); O.thick(['hand_L', 'hand_R'], 0.014); }
    if (st !== 'half') O.lens = null;
    O.capeForm = F;
  },

  scarf(O, it, ctx) {
    const H = O.H, M = O.M, f = cloth(it, 'wool'), t = plain(it, 'wool'), C = O.C, far = FAR(), Y = M.Y, N = O.form.neck;
    const big = it.style === 'wrap' ? 1 : 1.18, base = Y.neck + 0.007 * H;
    // two loose turns: a lobed, twisting section swept round the neck, slumping to the front
    for (const [k, r, y, x] of [[0, 1, 0, 0], [1, 0.86, 0.0165 * big, 0.6]]) {
      const n = far ? 12 : 38, m = far ? 5 : 12, R = Math.max(N.w, 0.036 * H) + 0.0085 * H * big, sect = 0.0125 * H * big * r;
      C.sheet(n, m, (i, j, o) => {
        const a = (i / n) * TAU, b = (j / m) * TAU, c = Math.cos(a);
        const lobe = far ? 1 : 1 + 0.17 * Math.sin(b * 3 + a * 2 + x * 4) + 0.08 * Math.sin(b * 5 - a * 3 + x);
        const fat = 1 + 0.22 * Math.max(0, c) + 0.06 * Math.sin(a * 3 + x);
        const rr = R * r * (it.style === 'wrap' ? 0.93 + 0.07 * Math.cos(2 * a) : 1.05) + Math.cos(b) * sect * lobe * fat;
        o.p.set(Math.sin(a) * rr, base + y * H / H - (0.013 - 0.004 * k) * H * Math.max(0, c) ** 1.5 + 0.004 * H * Math.max(0, -c) + Math.sin(b) * sect * 1.12 * lobe * fat + (k ? 0.0025 * H * Math.sin(a + 0.6) : 0), N.z + 0.003 * H + c * rr * 1.02);
        o.w = ['chest', 0.62, 'neck', 0.38]; o.u = a * 0.05 * H; o.v = b * 0.014 * H; o.k = 0.8 + 0.2 * Math.sin(b * 0.5) + (lobe - 1) * 0.7;
      }, { closed: true, fin: f, flip: true });
    }
    if (it.style === 'wrap') { O.thick(['chest'], 0.006); return; }
    // knot and two tails on sprung bones
    const F = ctx.capeForm || O.form, B = O.rig.bones, front = (y) => (y > F.yA ? F.point(0.2, clamp((y - F.yA) / (N.yF - F.yA), 0, 1), V()).z : F.ff(y));
    C.solid(xf(sphere(1, 12, 9), [0.012 * H, Y.neck - 0.012 * H, front(Y.neck - 0.02 * H) + 0.012 * H], [10, 0, 25], [0.0165 * H, 0.0135 * H, 0.0125 * H]), f, ['chest', 0.75, 'neck', 0.25], null, 0.95);
    const back = (y) => (y > F.yA ? F.point(2.7, clamp((y - F.yA) / (N.yB - F.yA), 0, 1), V()).z : -F.fb(y));
    [[0, 0.05 * H, 1], [1, 0.056 * H, -1]].forEach(([q, wid, face]) => {
      const root = V().setFromMatrixPosition(B[`sc${q}a`].matrixWorld), L = SCARF[q] * H, len = 3 * L * 1.02, n = far ? 3 : 10, m = far ? 4 : 18;
      // where the tail rests against the clothes
      const hang = face > 0 ? front : (y) => -back(y), high = hang(root.y);
      const zAt = (y) => face * (Math.max(hang(y), high) + (face > 0 ? 0.0125 : ctx.has('jacket')?.yoke === 'yes' ? 0.0195 : 0.014) * H);
      const wt = (y) => { const d = (root.y - y) / L, a = sstep(0.75, 1.25, d), b = sstep(1.75, 2.25, d), s = sstep(-0.35, 0.15, d); return ['chest', 1 - s, `sc${q}a`, s * (1 - a), `sc${q}b`, s * a * (1 - b), `sc${q}c`, s * b]; };
      const y1 = root.y + (face > 0 ? 0.012 : 0.026) * H, y0 = root.y - len, xAt = (t2) => root.x * (face > 0 ? 0.55 : 1) + (q ? 1 : 1) * t2 * 0.008 * H + 0.004 * H * Math.sin(t2 * 5 + q * 2);
      for (const lining of far ? [0] : [0, 1]) C.sheet(n, m, (i, j, o) => {
        const u = lerp(-1, 1, i / n), y = lerp(y0, y1, j / m), t2 = (y1 - y) / (y1 - y0);
        const w = wid * lerp(0.42, 1, sstep(0, 0.4, t2)) * 0.5, fo = far ? 0 : (0.0042 * H * Math.cos(u * PI * 1.6 + q) + 0.002 * H * Math.sin(u * 7 + t2 * 5)) * lerp(1.4, 0.8, t2);
        const lead = face < 0 ? 0.014 * H * sstep(0.12, 0, t2) : 0; // comes over the collar
        o.p.set(xAt(t2) + u * w, y + 0.004 * H * u * u, zAt(y) + face * (fo - (lining ? 0.0035 * H * (1 - u * u) + 0.0004 : 0)) + lead);
        o.w = wt(y); o.u = u * w; o.v = y; o.k = 0.9 + fo / (0.03 * H);
        if (t2 > 0.86 && t2 < 0.93) o.f = t;
      }, { fin: f });
      if (!far) for (let i = 0; i < 9; i++) { const u = lerp(-0.94, 0.94, i / 8), p = V(xAt(1) + u * wid * 0.5, y0 + 0.002 * H, zAt(y0) + face * 0.002), e = p.clone().add(V(0.0015 * Math.sin(i * 5), -0.02 * H, 0)); C.cord([p, e], [wt(y0), wt(y0)], 0.0019 * H, f, { sides: 3, ends: false }); }
    });
    O.scarfTails = { L: SCARF.map((l) => l * H) };
    O.lens = O.lens && { ...O.lens, side: true };
  },

  cravat(O, it) {
    const H = O.H, M = O.M, f = cloth(it, 'silk'), C = O.C, N = O.form.neck, Y = M.Y, F = O.inner?.F || O.form, far = FAR();
    // band, then a soft waterfall of three folds
    const n = far ? 12 : 30, R = N.w * 0.93;
    C.sheet(n, far ? 2 : 6, (i, j, o) => { const a = (i / n) * TAU, t = j / (far ? 2 : 6), c = Math.cos(a), r = R + 0.003 * H * Math.sin(t * PI) + 0.0015 * H * Math.sin(t * 9); o.p.set(Math.sin(a) * r, Y.neck + lerp(-0.004, 0.026, t) * H - 0.008 * H * Math.max(0, c), N.z + c * r); o.w = ['neck', 0.5, 'chest', 0.5]; o.k = 0.85 + 0.15 * Math.sin(t * 9); o.u = a * 0.05; o.v = t * 0.03; }, { closed: true, fin: f });
    const zf = (y) => (y > F.yA ? F.point(0, clamp((y - F.yA) / (F.neck.yF - F.yA), 0, 1), V()).z : F.ff(y));
    for (let k = 0; k < (far ? 1 : 3); k++) {
      const y1 = Y.neck - (0.004 + k * 0.017) * H, len = (0.062 - k * 0.004) * H, w = (0.017 + k * 0.004) * H;
      const nx = far ? 4 : 12, m = far ? 2 : 6;
      C.sheet(nx, m, (i, j, o) => { const u = lerp(-1, 1, i / nx), t = 1 - j / m, y = y1 - len * t; o.p.set(u * w * lerp(0.55, 1.25, t), y - 0.006 * H * Math.cos(u * PI) * t, Math.max(zf(y), zf(y1) - 0.002 * H) + (0.016 - k * 0.0035) * H + 0.004 * H * Math.cos(u * PI * 2.5) * lerp(0.4, 1, t) - 0.012 * H * u * u); o.w = ['chest', 1]; o.u = u * w; o.v = y; o.k = 0.86 + 0.14 * Math.cos(u * PI * 2.5); }, { fin: f });
    }
    C.solid(xf(sphere(0.0058 * H, 10, 8), [0, Y.neck - 0.012 * H, zf(Y.neck - 0.012 * H) + 0.024 * H], [0, 0, 0], [1, 1, 0.7]), finish(it.trim, 'brass'), ['chest', 1]);
  },

  boots(O, it, ctx) {
    const H = O.H, M = O.M, Y = M.Y, C = O.C, far = FAR();
    const f = cloth(it, it.height === 'shoe' ? 'polish' : it.stuff || 'leather'), t = plain(it, 'leather'), sole = finish('#1c1613', 'rubber'), g = lerp(1, M.girth, 0.6), shoe = it.height === 'shoe';
    const topY = { shoe: Y.ankle + 0.008 * H, ankle: Y.ankle + 0.05 * H, calf: Y.ankle + M.shin * 0.5, knee: Y.ankle + M.shin * 0.86 }[it.height] ?? Y.ankle + M.shin * 0.5;
    const over = O.legs && O.legEnd > Y.ankle + 0.02 * H && !shoe ? 0.0045 * H : it.height === 'ankle' && O.legs && O.legEnd < Y.knee - 0.1 * H ? 0 : 0.0022 * H; // trouser leg inside
    // instep line, heel-and-sole line, half width: from the ankle round to the toe
    const I = [[0.028, 0.0185], [0.013, 0.024], [0.004, 0.035], [-0.0035, 0.047], [-0.0095, 0.060], [-0.0135, 0.076], [-0.0155, 0.091], [-0.0205, 0.103], [-0.0305, 0.1095]];
    const B = [[0.028, -0.0205], [0.006, -0.027], [-0.017, -0.032], [-0.037, -0.029], [-0.0405, -0.008], [-0.0405, 0.024], [-0.0405, 0.055], [-0.0405, 0.084], [-0.0405, 0.1]];
    const W = [0.0175, 0.0185, 0.0195, 0.0195, 0.019, 0.0212, 0.0238, 0.0222, 0.0135];
    const nT = far ? 4 : 11, n = far ? 7 : 16, pts = (A, t) => { const x = t * (A.length - 1), i = Math.min(A.length - 2, Math.floor(x)), u = x - i, p = (k) => A[clamp(k, 0, A.length - 1)]; const cr = (a, b, c, d) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); return Array.isArray(A[0]) ? [0, 1].map((q) => cr(p(i - 1)[q], p(i)[q], p(i + 1)[q], p(i + 2)[q])) : cr(p(i - 1), p(i), p(i + 1), p(i + 2)); };
    for (const sd of ['L', 'R']) {
      const sx = sd === 'L' ? 1 : -1, cx = sx * M.hipX, sh = 'shin_' + sd, ft = 'foot_' + sd, to = 'toe_' + sd;
      const nS = shoe ? 0 : Math.max(1, Math.round((topY - Y.ankle - 0.028 * H) / (H * (far ? 0.09 : 0.017))));
      const yJ = Y.ankle, zToe = M.footLen * 0.72;
      const wF = (z, y) => { const a = sstep(yJ - 0.008 * H, yJ + 0.034 * H, y), b = sstep(zToe - 0.012 * H, zToe + 0.01 * H, z); return [sh, a, ft, (1 - a) * (1 - b), to, (1 - a) * b]; };
      const slouch = it.slouch === 'yes' ? 0.004 * H : 0.0012 * H;
      const shaft = new Surface((a, b, o) => { const [w, fr, bk] = O.leg(Y.hip - b), c = Math.cos(a), k = clamp((b - Y.ankle - 0.028 * H) / Math.max(1e-3, topY - Y.ankle - 0.028 * H), 0, 1), e = over + 0.0025 * H + (over ? 0.004 : 0) * H * k * k + (it.cuff === 'yes' ? 0.003 * H * k : 0) + (far ? 0 : slouch * Math.sin((b - yJ) / (0.0082 * H) + c * 1.3) * bell(b, yJ + 0.045 * H, 0.022 * H)); return o.set(cx + Math.sin(a) * (Math.max(w, 0.0168 * H * g) + e), b, c * (Math.max(c > 0 ? fr : bk, 0.0185 * H * g) + e)); }, (a, b, p) => wF(0, b));
      const q = V(), rows = nT + nS + (far ? 1 : 2);
      const S0_ = shoe ? 0.17 : 0;
      C.sheet(n, rows, (i, j, o) => {
        const a = (i / n) * TAU, c = Math.cos(a), s = Math.sin(a);
        if (j <= nT) { // toe to ankle
          const t2 = lerp(1, S0_, j / nT), A = pts(I, t2), D = pts(B, t2), wd = pts(W, t2) * H * g, e = 2 / lerp(2.2, 2.7, t2);
          const cs = Math.sign(c) * Math.abs(c) ** e, sn = Math.sign(s) * Math.abs(s) ** e, mid = lerp(0.5, 0.36, sstep(0.3, 0.7, t2));
          const k = cs > 0 ? mid + (1 - mid) * cs : mid + mid * cs;
          o.p.set(cx + sx * 0.004 * H * sstep(0.45, 0.8, t2) + sn * wd, yJ + lerp(D[0], A[0], k) * H, lerp(D[1], A[1], k) * H);
          if (!far && t2 > 0.55 && t2 < 0.8 && c > 0) o.p.y += 0.0011 * H * Math.sin(t2 * 90) * c; // creases across the toes
          const y0 = yJ - 0.0405 * H; if (o.p.y < y0) o.p.y = y0;
          o.w = wF(o.p.z, o.p.y); o.k = lerp(0.78, 1, sstep(y0, y0 + 0.012 * H, o.p.y)); o.v = t2 * 0.12 * H;
          if (it.toecap === 'yes' && t2 > 0.86) o.f = t;
        } else {
          const y = lerp(yJ + 0.028 * H, topY, Math.min(1, (j - nT) / nS)); shaft.at(a, y, o.p); o.w = wF(0, y); o.v = -y;
          if (j > nT + nS) { q.set(cx, y, 0); o.p.sub(q).multiplyScalar(0.93).add(q); o.p.y -= 0.004 * H * (j - nT - nS); o.k = 0.5; }
        }
        o.u = a * 0.022 * H;
      }, { closed: true, fin: f, skip: (i, j) => shoe && j >= nT });
      // welt, sole and heel block
      const out = [], m = far ? 10 : 26;
      for (let i = 0; i < m; i++) { const a = (i / m) * TAU, z = lerp(-0.0305, 0.1085, 0.5 - 0.5 * Math.cos(a)), t2 = clamp(lerp(0.33, 1, (z + 0.03) / 0.139), 0, 1); const e = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs((z - 0.039) / 0.0697), 5))); out.push([Math.sign(Math.sin(a)) * Math.min(1, Math.abs(Math.sin(a)) * 2.2) * (pts(W, t2) * g * e + 0.0016), z]); }
      const slab = (y0, y1, zMax, fin, w = 1) => { const mid = cx + sx * 0.002 * H;
        C.sheet(m, 3, (i, j, o) => { const [x, z0] = out[i % m], z = Math.min(z0, zMax), y = j < 2 ? y0 : y1, k = j === 0 || j === 3 ? 0.0 : 1; o.p.set(mid + sx * 0.003 * H * sstep(0.02, 0.07, z) + x * H * k * w, y, lerp(Math.min(0.03, zMax * 0.5), z, k) * H); o.w = wF(o.p.z, 0); o.k = j < 2 ? 0.8 : 1; }, { closed: true, fin, flip: true }); };
      slab(yJ - 0.045 * H + 0.0002, yJ - 0.0385 * H, 1, it.height === 'shoe' || it.sole === 'thin' ? sole : finish('#2a211b', 'rubber'));
      if (!far) slab(yJ - 0.0445 * H, yJ - 0.031 * H, 0.004, sole, 1.04);
      if (!shoe) { // top edge, straps or laces
        if (it.cuff === 'yes') O.cuff(shaft, topY - 0.03 * H, topY + 0.002 * H, t, { lift: 0.004, flare: 0.002 });
        else O.ring(shaft, topY, t, { r: 0.0026 * H });
        if (!far && (it.fasten === 'laces' || it.height === 'ankle')) { const top = Math.min(topY - 0.008 * H, yJ + 0.1 * H); for (let i = 0; i < 6; i++) { const y0 = lerp(yJ + 0.03 * H, top, i / 6), y1 = lerp(yJ + 0.03 * H, top, (i + 1) / 6); for (const s of [1, -1]) { const P = [], Ww = []; for (let k = 0; k <= 3; k++) { const a = lerp(-0.42, 0.42, k / 3) * s, y = lerp(y0, y1, k / 3), p = shaft.at(a, y, V()); p.addScaledVector(shaft.normal(a, y, V()), 0.0018); P.push(p); Ww.push(wF(0, y)); } C.cord(P, Ww, 0.0012 * H, finish('#c9b48c', 'cotton'), { sides: 3 }); } } }
        if (!far && it.fasten === 'buckles') for (const u of [0.12, 0.42, 0.9]) { const y = lerp(yJ + 0.034 * H, topY, u); O.cuff(shaft, y - 0.005 * H, y + 0.005 * H, t, { lift: 0.0028 }); C.solid(torus(0.006 * H, 0.0013 * H, 4, 4), O.metal, wF(0, y), seatOn(shaft, sx * 1.25, y, 0.004)); }
        if (it.cloth) O.thick([sh], over + 0.006 * H);
        O.thick([sh], over + (it.cuff === 'yes' ? 0.0115 : 0.005) * H); // a turned-down cuff stands out: coat fronts go round it
        if (it.height === 'knee' || O.legs) O.hide('shin_' + sd);
      } else if (!far) { C.solid(rbox(0.014 * H, 0.0035 * H, 0.013 * H, 0.001), O.metal, [ft, 1], new THREE.Matrix4().makeRotationX(0.5).setPosition(cx, yJ + 0.0015 * H, 0.043 * H)); }
      O.thick([ft], 0.008);
      O.hide('foot_' + sd, 'ankle_' + sd);
    }
  },

  gloves(O, it) {
    const M = O.M, H = O.H, f = cloth(it, 'suede');
    if (O.coat && it.gauntlet !== 'yes') return; // hands are swapped to leather in body.js
    for (const sd of ['L', 'R']) {
      const J = V().setFromMatrixPosition(O.rig.bones['foreArm_' + sd].matrixWorld), sx = sd === 'L' ? 1 : -1, d1 = M.foreArm * (it.gauntlet === 'yes' ? 0.52 : 0.8);
      const S = new Surface((a, b, o) => { const d = -b, [w, z] = O.arm(M.upperArm + d), k = 1 - sstep(d1, M.foreArm, d), e = 0.003 * H + 0.011 * H * k * (it.gauntlet === 'yes' ? 1 : 0.2) + (O.cloth['foreArm_' + sd] || 0) * k; return o.set(J.x + sx * Math.sin(a) * (w + e), J.y - d, J.z + Math.cos(a) * (z + e)); }, (a, b) => { const k = sstep(M.foreArm * 0.9, M.foreArm * 1.04, -b); return ['foreArm_' + sd, 1 - k, 'hand_' + sd, k]; }, sx);
      const n = dn(18, 7), m = dn(8, 2);
      O.C.sheet(n, m, (i, j, o) => { const a = (i / n) * TAU, b = -lerp(M.foreArm * 1.05, d1, j / m); S.at(a, b, o.p); o.w = S.w(a, b, o.p); o.u = a * 0.02; o.v = b; }, { closed: true, fin: f, flip: sx < 0 });
      O.ring(S, -d1, finish(it.trim, 'leather'), { r: 0.0022 * H });
    }
  },

  /** Linen wrapped round the forearms. */
  wraps(O, it) {
    const M = O.M, H = O.H, f = cloth(it, 'linen'), n = dn(16, 7), m = dn(26, 5);
    for (const sd of ['L', 'R']) {
      const sx = sd === 'L' ? 1 : -1, J = V().setFromMatrixPosition(O.rig.bones['foreArm_' + sd].matrixWorld);
      O.C.sheet(n, m, (i, j, o) => { const a = (i / n) * TAU, d = lerp(M.foreArm * 0.97, M.foreArm * 0.16, j / m), [w, z] = O.arm(M.upperArm + d), t = (j / m) * 7 + a / TAU, e = 0.0022 * H + 0.0022 * H * (t % 1); o.p.set(J.x + sx * Math.sin(a) * (w + e), J.y - d, J.z + Math.cos(a) * (z + e)); o.w = ['foreArm_' + sd, 1]; o.u = a * 0.02 * H; o.v = d; o.k = 0.75 + 0.3 * (t % 1); }, { closed: true, fin: f, flip: sx < 0 });
      O.hide('foreArm_' + sd);
    }
    O.thick(['foreArm_L', 'foreArm_R'], 0.004);
  },

  bag(O, it, ctx) {
    const H = O.H, M = O.M, Y = M.Y, C = O.C, f = cloth(it, 'leather'), t = plain(it, 'leather'), F = ctx.capeForm && it.style !== 'roll' ? O.form : O.form, far = FAR();
    if (it.style === 'roll') { // a tool roll slung across the small of the back
      const w = O.spine(Y.spine2), g = cyl(0.026 * H, 0.026 * H, 0.17 * H, 14); g.rotateZ(PI / 2);
      const m = new THREE.Matrix4().makeRotationZ(0.5).setPosition(0, Y.spine2 + 0.02 * H, -(F.fb(Y.spine2) + 0.027 * H));
      C.solid(g, f, w, m); for (const x of [-0.05, 0.05]) { const r = torus(0.0268 * H, 0.0032 * H, 5, 14); r.rotateY(PI / 2); r.translate(x * H, 0, 0); C.solid(r, t, w, m); }
      O.strap(F, [[2.55, -0.85], [1.5, -0.9], [0.75, -0.5], [0, 0.05], [-0.7, 0.5], [-1.45, 0.78], [-2.2, 0.55], [-2.75, 0.0]], 0.009 * H, t, 0.004);
      return;
    }
    // satchel on the left hip, behind the hand
    const A = it.style === 'ledger' ? 1.7 : 2.0, S = it.style === 'ledger' ? [0.075, 0.095, 0.022] : [0.125, 0.092, 0.038], y = Y.hips - 0.035 * H, p = F.point(A, F.hOf(Math.min(y, Y.hips)), V());
    const n = new Surface((a, h, o) => F.point(a, h, o), null).normal(A, F.hOf(Y.hips), V()); n.y = 0; n.normalize();
    const m = new THREE.Matrix4().makeRotationY(Math.atan2(n.x, n.z)).setPosition(p.addScaledVector(n, S[2] * 0.5 * H + 0.006 * H).setY(y)), w = ['bag', 1];
    const box = rbox(S[0] * H, S[1] * H, S[2] * H, 0.008 * H, far ? 1 : 3), q = box.attributes.position; // swells at the belly
    for (let i = 0; i < q.count; i++) { const v = q.getY(i) / (S[1] * H); q.setZ(i, q.getZ(i) * (1.12 - 0.5 * (v + 0.1) ** 2)); q.setX(i, q.getX(i) * (1 - 0.07 * v)); } box.computeVertexNormals();
    C.solid(box, f, w, m);
    // flap: a bent sheet over the top and down the front, with a stitched edge and buckles
    const nu = far ? 3 : 12, nv = far ? 3 : 12, fl = 0.66, q3 = V();
    const flapAt = (u, v, o) => { const r = 0.5 * S[2] * H * 1.08; const x = lerp(-0.51, 0.51, u) * S[0] * H * (0.97 + 0.03 * v); if (v < 0.3) { const a = lerp(-PI / 2, PI / 2, v / 0.3); return o.set(x, S[1] * H * 0.5 + Math.cos(a) * 0.007 * H, Math.sin(a) * r); } const d = (v - 0.3) / 0.7; return o.set(x, S[1] * H * (0.5 - d * fl * (1 - 0.1 * (2 * u - 1) ** 2)), r + 0.0022 * H + 0.004 * H * Math.sin(d * 2.6)); };
    C.sheet(nu, nv, (i, j, o) => { flapAt(i / nu, j / nv, o.p).applyMatrix4(m); o.w = w; o.u = i / nu * S[0]; o.v = j / nv * 0.12; if (!far && (i === 0 || i === nu || j === nv)) o.f = t; }, { fin: shade(f, 1.08), flip: true });
    if (!far) { for (const x of [0.24, 0.76]) { const P = []; for (let k = 0; k <= 8; k++) P.push(flapAt(x, lerp(0.32, 1.0, k / 8), V()).add(q3.set(0, k === 8 ? -0.012 * H : 0, 0.0015 * H)).applyMatrix4(m)); O.C.cord(P, P.map(() => w), 0.0052 * H, t, { sides: 6, flat: 0.28 }); const b = torus(0.0085 * H, 0.0015 * H, 4, 4); b.rotateZ(PI / 4); b.translate(lerp(-0.51, 0.51, x) * S[0] * H, S[1] * H * -0.1, S[2] * H * 0.5 + 0.009 * H); C.solid(b, O.metal, w, m); }
      if (it.papers !== 'no') for (const [x, r, c] of [[-0.02, 4, '#efe4c8'], [0.018, -5, '#d9c9a2']]) C.solid(xf(rbox(0.05 * H, 0.06 * H, 0.004 * H, 0.001), [x * H, 0.027 * H, -0.006 * H * Math.sign(x)], [0, 0, r]), finish(c, 'paper'), w, m); }
    const up = F.hOf(Y.waist);
    O.strap(F, [[A - 0.3, F.hOf(Y.hips - 0.012 * H)], [1.25, up + 0.2], [0.6, -0.75], [-0.05, 0.02], [-0.7, 0.5], [-1.42, 0.8], [-2.2, 0.55], [-2.85, -0.2], [-3.5, up + 0.35], [A + 0.35 - TAU, F.hOf(Y.hips - 0.006 * H)]], 0.0092 * H, t, 0.0045, { stitch: true });
    if (!far) O.pin(F, -0.05, F.yOf(0.02), 0.007, (() => { const b = torus(0.0105 * H, 0.0016 * H, 4, 4); b.rotateZ(PI / 4 + 0.65); return b; })(), O.metal);
    O.bagged = true;
  },

  cane(O, it) {
    const H = O.H, C = O.C, w = ['cane', 1], b = V().setFromMatrixPosition(O.rig.bones.cane.matrixWorld), top = b.y, f = finish(it.color, 'polish'), at = (x, y, z) => new THREE.Matrix4().makeTranslation(b.x + x, y, b.z + z);
    C.solid(cyl(0.0052 * H, 0.0038 * H, top - 0.004 * H, 9), f, w, at(0, (top) / 2, 0));
    const P = []; for (let i = 0; i <= 10; i++) { const a = lerp(-0.4, PI * 0.95, i / 10); P.push(V(b.x, top + 0.013 * H * Math.sin(a) + 0.002 * H, b.z + 0.015 * H * (Math.cos(a) - 0.75))); }
    C.cord(P, P.map(() => w), 0.0058 * H, f, { sides: 8 });
    C.solid(cyl(0.0064 * H, 0.0064 * H, 0.014 * H, 10), finish(it.trim, 'brass'), w, at(0, top - 0.012 * H, 0));
    C.solid(cyl(0.0046 * H, 0.0052 * H, 0.02 * H, 9), finish(it.trim, 'brass'), w, at(0, 0.012 * H, 0));
    O.cane = true;
  },
};

/* ------------------------------------------------------------------------ */

function mix2(a, b) { const o = []; for (let i = 0; i < a.length; i += 2) o.push(a[i], a[i + 1] * 0.5); for (let i = 0; i < b.length; i += 2) o.push(b[i], b[i + 1] * 0.5); return o; }
const S0 = (S, m) => S.span(0, -1, m);

/** A closed skirt sheet with more columns than a torso, no armholes. */
function sheetSkirt(O, g) {
  const F = g.form, n = FAR() ? 18 : g.cols, m = FAR() ? 5 : g.rows;
  const S = new Surface((a, h, o) => { F.point(a, h, o); const q = g.fold(wrapPi(a), h, o.y), l = Math.hypot(o.x, o.z) || 1; o.x += (o.x / l) * q; o.z += (o.z / l) * q; return o; }, (a, h, p) => (p.y < O.M.Y.hips - 0.012 * O.H ? O.skirtW(a, p.y) : O.spine(p.y)));
  O.C.sheet(n, m, (i, j, o) => { const a = (i / n) * TAU, h = lerp(g.hem, g.top, j / m); S.at(a, h, o.p); o.w = S.w(a, h, o.p); o.u = a * 0.09 * O.H; o.v = o.p.y; o.k = 1 + clamp(g.fold(wrapPi(a), h, o.p.y) / (0.012 * O.H), -1, 1) * 0.16; }, { closed: true, fin: g.fin });
  return S;
}
/** Pleated ruff. */
function ruffle(O, S, fin, up, r) {
  const H = O.H, n = FAR() ? 20 : 96, N = O.form.neck, B = O.M.Y.neck + (0.012 + up) * H;
  O.C.sheet(n, 2, (i, j, o) => { const a = (i / n) * TAU, z = Math.sin(a * 18), t = j / 2, R = N.w * 0.92 + t * 0.024 * H * r; o.p.set(Math.sin(a) * R, B + z * 0.0035 * H * t - 0.004 * H * Math.max(0, Math.cos(a)), N.z + Math.cos(a) * R); o.w = ['chest', 0.5, 'neck', 0.5]; o.k = 0.88 + 0.12 * z; o.u = a * 0.1; o.v = t * 0.02; }, { closed: true, fin });
}
/** Narrow turned collar edge on a waistcoat's V. */
function shawlEdge(O, T, fin, neck) {
  const N = V(), far = FAR(), n = far ? 6 : 20;
  for (const sg of [1, -1]) O.C.sheet(n, 3, (i, j, o) => { const t = i / n, a0 = sg * lerp(0.03, 1.15, t), u = Math.min(1, j / 2), a = a0 + sg * u * 0.3 * Math.sin(PI * Math.min(1, t * 1.1 + 0.05)) ** 0.7, h = neck(a0) - 0.02 - u * 0.05; T.S.at(a, h, o.p); T.S.normal(a, h, N); o.p.addScaledVector(N, j === 3 ? 0 : 0.0035 + 0.002 * Math.sin(u * PI)); o.w = T.S.w(a, h, o.p); o.k = 1; o.u = u * 0.02; o.v = t * 0.2; }, { fin, flip: sg < 0 });
}
/** A storm yoke: a second layer of cloth over the shoulder blades, free at its edge, buttoned at the point. */
function yoke(O, S, f, trim, bt) {
  const H = O.H, far = FAR(), n = far ? 8 : 26, m = far ? 3 : 9, N = V();
  const side = (h) => lerp(2.36, 1.75, sstep(0.45, 0.8, h)), low = (u) => 0.02 - 0.3 * Math.pow(1 - Math.abs(u), 1.4), at = (u, t, o, up) => { const h = lerp(low(u), 0.88, t), a = PI + u * (PI - side(h)); S.at(a, h, o); S.normal(a, h, N); o.addScaledVector(N, up * H); return [a, h]; };
  O.C.sheet(n, m + 1, (i, j, o) => { const u = lerp(-1, 1, i / n), t = Math.max(0, j - 1) / m, rim = j === 0 || i === 0 || i === n, [a, h] = at(u, t, o.p, rim ? 0.0002 : 0.0028 + 0.0022 * (1 - t) * (1 - t)); o.w = S.w(a, h, o.p); o.u = a * 0.09 * H; o.v = o.p.y; o.k = rim ? 0.6 : 1; }, { fin: f });
  if (!far) { const P = [], W = []; for (let i = 0; i <= 30; i++) { const p = V(), [a, h] = at(lerp(-0.98, 0.98, i / 30), 0, p, 0.0052); P.push(p); W.push(S.w(a, h, p)); } O.C.cord(P, W, 0.0021 * H, trim, { sides: 5 }); }
  button(O.C, S, PI, low(0) + 0.1, 0.0046 * H, bt, 0.0095);
}
/** Hood lying on the shoulders. */
function hood(O, S, f, lin) {
  const H = O.H, n = dn(26, 8), m = dn(9, 3), N = V();
  O.C.sheet(n, m, (i, j, o) => { const a = lerp(0.7, TAU - 0.7, i / n), t = j / m, b = Math.max(0, -Math.cos(a)), h = 0.92 - t * (0.18 + 0.6 * b); S.at(a, h, o.p); S.normal(a, h, N); o.p.addScaledVector(N, (0.004 + 0.02 * Math.sin(t * PI) * (0.35 + 0.65 * b)) * H + 0.003 * H * Math.sin(a * 7) * t); o.w = S.w(a, h, o.p); o.u = a * 0.08 * H; o.v = t * 0.1 * H; o.k = 0.8 + 0.2 * Math.sin(t * PI); o.f = t < 0.2 ? lin : f; }, { fin: f, flip: true });
}
function pouch(O, F, a, y, w, h, f, m) {
  const g = rbox(w, h, w * 0.55, 0.004 * O.H, FAR() ? 1 : 2);
  O.pin(F, a, y, w * 0.24, g, f);
  if (!FAR()) { O.pin(F, a, y + h * 0.22, w * 0.27, xf(rbox(w * 1.08, h * 0.56, w * 0.56, 0.004 * O.H, 2), [0, 0, w * 0.015]), shade(f, 1.12)); O.pin(F, a, y - h * 0.02, w * 0.57, xf(sphere(0.003 * O.H, 7, 5), [0, 0, 0], [0, 0, 0], [1, 1, 0.5]), m); }
}
function lantern(O, F, a, y) {
  const H = O.H, w = ['bag', 1], n = F.point(a, F.hOf(y), V()), d = V(n.x, 0, n.z).normalize(), at = (dy) => new THREE.Matrix4().makeTranslation(n.x + d.x * 0.03 * H, y - dy * H, n.z + d.z * 0.03 * H), st = finish('#5a5148', 'steel');
  O.C.solid(cyl(0.019 * H, 0.021 * H, 0.007 * H, 8), st, w, at(0.095)); O.C.solid(cyl(0.008 * H, 0.021 * H, 0.012 * H, 8), st, w, at(0.043));
  O.C.solid(cyl(0.0155 * H, 0.0155 * H, 0.043 * H, 8), finish('#ffc25a', 'glow'), w, at(0.07));
  if (!FAR()) { for (let i = 0; i < 4; i++) { const q = (i / 4) * TAU + 0.4; O.C.solid(xf(cyl(0.0014 * H, 0.0014 * H, 0.046 * H, 5), [Math.cos(q) * 0.0175 * H, 0, Math.sin(q) * 0.0175 * H]), st, w, at(0.07)); } O.C.solid(torus(0.011 * H, 0.0014 * H, 4, 14), st, w, at(0.026)); }
}
