// Anatomy: turns a character definition into sculpts for the body, head and hands,
// and fitted armour pieces cut from the body's own surface (so plate cannot float or clip).
import { Sculpt, ellipsoid, sphere, cone, rbox, torus, smax, smin } from '../core/sdf.js';

const D2R = Math.PI / 180;
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const scl = (a, s) => [a[0] * s, a[1] * s, a[2] * s];

// ---------------------------------------------------------------- body
export function bodySculpt(def, J) {
  const H = def.height, u = H / 1.86, b = def.build;
  const mus = b.muscle ?? 1, ch = b.chest ?? 1, wa = b.waist ?? 1, hp = b.hipW ?? 1, dep = b.depth ?? 1;
  const plain = def.gear?.plate === false;
  const S = new Sculpt();
  const T = (bone, region = 'cloth') => ({ bone, region });
  const E = (c, r, rot) => ellipsoid(c, r.map(v => v * u), rot);
  const P = J.pelvis, s1 = J.spine1, s2 = J.spine2, C = J.chest, N = J.neck;
  // torso: pelvis, belly, ribcage, chest, back
  S.add(E(add3(P, [0, -0.015 * u, -0.004 * u]), [0.142 * hp, 0.1, 0.094 * dep]), 0.03, T('pelvis'));
  S.add(E(add3(s1, [0, 0.01 * u, 0.008 * u]), [0.112 * wa, 0.11, 0.082 * dep]), 0.04, T('spine1'));
  S.add(E(add3(s2, [0, 0.07 * u, 0.002 * u]), [0.14 * ch, 0.15, 0.094 * dep]), 0.045, T('spine2'));
  S.add(E(add3(C, [0, 0.035 * u, 0.0]), [0.152 * ch, 0.1, 0.092 * dep]), 0.04, T('chest'));
  for (const k of [-1, 1]) {
    S.add(E(add3(C, [k * 0.062 * u, 0.005 * u, 0.056 * u * dep]), [0.066 * mus, 0.05, 0.036 * mus]), 0.03, T('chest'));       // pectoral
    S.add(E(add3(s2, [k * 0.1 * u * ch, 0.07 * u, -0.026 * u]), [0.048 * mus, 0.12, 0.062]), 0.04, T('spine2'));            // latissimus
    S.add(E(add3(P, [k * 0.058 * u, -0.07 * u, -0.054 * u]), [0.07, 0.082, 0.066]), 0.03, T('pelvis'));                       // gluteal
    S.add(E(add3(s1, [k * 0.088 * u * wa, -0.01 * u, 0.018 * u]), [0.04, 0.08, 0.062]), 0.04, T('spine1'));                       // oblique
    // trapezius slope from neck to shoulder
    S.add(cone(add3(N, [k * 0.02 * u, -0.01 * u, -0.012 * u]), add3(J['upper' + (k < 0 ? 'R' : 'L')], [-k * (plain ? 0.022 : 0.03) * u, (plain ? 0.013 : 0.025) * u, -0.01 * u]), (plain ? 0.048 : 0.044) * u, 0.038 * u), 0.03, T('chest'));
  }
  // neck (skin)
  S.add(cone(add3(N, [0, -0.04 * u, -0.004 * u]), add3(J.head, [0, 0.03 * u, 0.004 * u]), 0.047 * u * (b.neckW ?? 1), 0.042 * u * (b.neckW ?? 1)), 0.03, T('neck', 'skin'));
  // arms
  for (const [s, k] of [['R', -1], ['L', 1]]) {
    const sh = J['upper' + s], el = J['fore' + s], wr = J['hand' + s];
    const dir = [el[0] - sh[0], el[1] - sh[1], el[2] - sh[2]];
    // deltoid caps the shoulder joint
    // (the arm is modelled held away from the side; let down, a full deltoid turns up and out into a padded shoulder,
    // which plate hides and a shirt does not: in plain clothes it is smaller and sits under the joint)
    if (plain) S.add(E(add3(sh, [-k * 0.002 * u, -0.008 * u, 0.0]), [0.041 * mus, 0.05, 0.046 * mus], [0, 0, k * 40 * D2R]), 0.035, T('upper' + s));
    else S.add(E(add3(sh, [k * 0.012 * u, 0.006 * u, 0.0]), [0.054 * mus, 0.06, 0.056 * mus], [0, 0, k * 30 * D2R]), 0.035, T('upper' + s));
    S.add(cone(sh, el, (plain ? 0.038 : 0.044) * u * mus, 0.034 * u), 0.03, T('upper' + s));
    S.add(E(lerp3(sh, el, 0.45), [0.036 * mus, 0.07, 0.038 * mus], [0, 0, k * 50 * D2R]), 0.03, T('upper' + s));           // biceps/triceps mass
    S.add(cone(el, wr, 0.038 * u * mus, 0.026 * u, { ax: [0, 0, 1], k: 0.82 }), 0.025, T('fore' + s));
    S.add(E(lerp3(el, wr, 0.22), [0.032 * mus, 0.06, 0.034], [0, 0, k * 50 * D2R]), 0.03, T('fore' + s));                  // forearm belly
    // legs
    const th = J['thigh' + s], kn = J['shin' + s], an = J['foot' + s], to = J['toe' + s], tt = J['toeTip' + s];
    S.add(cone(th, kn, 0.074 * u * (b.thigh ?? 1), 0.045 * u), 0.04, T('thigh' + s));
    S.add(E(add3(lerp3(th, kn, 0.4), [0, 0, 0.03 * u]), [0.052, 0.13, 0.044].map(v => v * (b.thigh ?? 1))), 0.04, T('thigh' + s)); // quadriceps
    S.add(E(add3(lerp3(th, kn, 0.35), [-k * 0.03 * u, 0, -0.01 * u]), [0.04, 0.12, 0.048]), 0.04, T('thigh' + s));               // inner thigh
    S.add(sphere(add3(kn, [0, 0, 0.006 * u]), 0.045 * u), 0.03, T('shin' + s));
    S.add(cone(kn, an, 0.045 * u, 0.03 * u), 0.03, T('shin' + s));
    S.add(E(add3(lerp3(kn, an, 0.28), [0, 0, -0.03 * u]), [0.04, 0.09, 0.041].map(v => v * (b.calf ?? 1))), 0.035, T('shin' + s)); // calf
    // boot: heel, foot and toe as one shape
    S.add(cone(add3(an, [0, -0.02 * u, -0.03 * u]), add3(to, [0, 0.006 * u, 0]), 0.045 * u, 0.041 * u, { ax: [0, 1, 0], k: 0.72 }), 0.025, T('foot' + s, 'boot'));
    S.add(cone(to, tt, 0.041 * u, 0.029 * u, { ax: [0, 1, 0], k: 0.62 }), 0.02, T('toe' + s, 'boot'));
    S.add(cone(add3(an, [0, 0.01 * u, 0]), add3(an, [0, 0.12 * u, 0.004 * u]), 0.041 * u, 0.04 * u), 0.03, T('shin' + s, 'boot')); // boot shaft
  }
  return S;
}

// ---------------------------------------------------------------- head and face
// Built in a head-local frame (origin at the head joint, scale s), then placed in model space.
// A smooth curve through rows of [y, ...values]: returns f(y) for one column (cubic Hermite).
function profile(rows, col) {
  const ys = rows.map(r => r[0]), vs = rows.map(r => r[col]), n = ys.length, m = [];
  for (let i = 0; i < n; i++) {
    const a = i > 0 ? (vs[i] - vs[i - 1]) / (ys[i] - ys[i - 1]) : null, b = i < n - 1 ? (vs[i + 1] - vs[i]) / (ys[i + 1] - ys[i]) : null;
    m.push(a === null ? b : b === null ? a : (a + b) / 2);
  }
  return (y) => {
    if (y <= ys[0]) return vs[0];
    if (y >= ys[n - 1]) return vs[n - 1];
    let i = 0; while (y > ys[i + 1]) i++;
    const h = ys[i + 1] - ys[i], t = (y - ys[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * vs[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * vs[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

// The head is designed, not accreted: a cranium, and a face solid drawn from two curves the way a
// character sheet draws them. The front view gives the half-width at each height (temple, cheek,
// jaw corner, chin); the side view gives the front of the face and the line of the jaw. Each
// horizontal section is a rounded shield between them. Features sit on that clean form.
// Landmarks (head-local units): crown 0.205 · brow 0.104 · eye line 0.084 · nose base 0.05 ·
// mouth 0.033 · chin -0.012.
export const FACE = { eyeY: 0.082, eyeX: 0.0335, mouthY: 0.0332, noseY: 0.056, x0: -0.075, y0: -0.02, span: 0.15 };
export function headSculpt(def, J) {
  const f = def.face, s = (def.height * 0.125 * (def.build.head ?? 1)) / 0.23;
  const O = J.head;
  const P = (x, y, z) => [O[0] + x * s, O[1] + y * s, O[2] + z * s];
  const R = (a) => a.map(v => v * s);
  const S = new Sculpt();
  const T = (region, bone = 'head') => ({ bone, region });
  const jw = f.jaw ?? 1, ck = f.cheek ?? 1, chin = f.chin ?? 1, len = f.faceLen ?? 1, nar = f.narrow ?? 1;
  const E = (c, r, rot) => ellipsoid(P(...c), R(r), rot);
  const yl = (y) => FACE.eyeY + (y - FACE.eyeY) * (y < FACE.eyeY ? len * 0.92 : 1);   // a short lower face: the eyes carry it
  // cranium, fuller at the back
  S.add(E([0, 0.117, -0.02], [0.075 * nar, 0.089, 0.098]), 0.02, T('skin'));
  // [height, half-width, front, back (the jawline below the ear), front roundness]
  const ckw = 1 + (ck - 1) * 0.18;
  const rows = [
    [-0.012, 0.0150 * chin, 0.0760, 0.0500, 1.9],
    [0.000, 0.0300 * chin * (0.5 + 0.5 * jw), 0.0832, 0.0200, 1.9],
    [0.010, 0.0408 * jw, 0.0860, -0.0120, 1.9],
    [0.020, 0.0492 * jw, 0.0874, -0.0360, 1.9],
    [0.034, 0.0572 * jw, 0.0884, -0.0460, 1.92],
    [0.050, 0.0632 * (0.5 + 0.5 * jw), 0.0884, -0.0520, 1.96],
    [0.066, 0.0672 * ckw, 0.0876, -0.0570, 2.0],
    [0.084, 0.0692, 0.0866, -0.0620, 2.05],
    [0.104, 0.0696, 0.0872, -0.0680, 2.1],
    [0.125, 0.0688, 0.0835, -0.0700, 2.1],
    [0.140, 0.0655, 0.0752, -0.0700, 2.05],
    [0.152, 0.0610, 0.0672, -0.0690, 2.0],
    [0.170, 0.0500, 0.0520, -0.0660, 2.0],
  ].map(r => [yl(r[0]), r[1] * nar, r[2], r[3], r[4]]);
  const fw = profile(rows, 1), ff = profile(rows, 2), fb = profile(rows, 3), fp = profile(rows, 4);
  const yB = rows[0][0], yT = rows[rows.length - 1][0];
  // The features of the face are relief on that form: each is a designed rise or fall of the
  // front surface, a few millimetres at most, so nothing can stand off the head as a lump.
  const g = (v, w) => Math.exp(-((v / w) ** 2));
  const bra = f.browAsym ?? 0, es = f.eyeSpacing ?? 1, ez = f.eyeSize ?? 1, ex = FACE.eyeX * es, bz = f.browDepth ?? 1;
  const mw = f.mouth ?? 1, my = yl(FACE.mouthY), lp = f.lips ?? 1;
  // what the years take (age 0..1): the cheek falls in under its bone, the flesh gathers at the jaw, the eye sinks
  const age = f.age ?? 0, gaunt = (f.gaunt ?? 0) + age * 0.7;
  const relief = (lx, ly) => {
    const ax = Math.abs(lx);
    // brow: a soft ridge arching over the eye, dying into the temple and the root of the nose
    const yb = 0.1028 + 0.0022 * g(ax - ex, 0.022) + (lx > 0 ? bra * 0.00025 : 0);
    let d = 0.0026 * bz * g(ly - yb, 0.0078) * sst(0.003, 0.02, ax) * (1 - sst(0.04, 0.064, ax));
    // the eye sits in a shallow hollow under it
    d -= 0.0032 * g(ax - ex * 1.02, 0.021 * ez) * g(ly - (FACE.eyeY - 0.001), 0.0125 * ez);
    // the cheek's fullness under the eye
    d += 0.0013 * ck * g(ax - 0.037, 0.02) * g(ly - yl(0.058), 0.016);
    // the mouth: a slight forward set, two shallow lips, the hollow above the chin
    d -= 0.0034 * gaunt * g(ax - 0.044, 0.013) * g(ly - yl(0.036), 0.016);
    d += 0.0016 * gaunt * g(ax - 0.045, 0.014) * g(ly - yl(0.067), 0.008);
    d += 0.0022 * age * g(ax - 0.034, 0.011) * g(ly - yl(0.013), 0.010);
    d -= 0.0012 * age * g(ax - ex, 0.016) * g(ly - (FACE.eyeY - 0.013), 0.006);
    d += 0.0014 * g(lx, 0.024) * g(ly - (my + 0.002), 0.016);
    d += 0.0015 * lp * g(lx, 0.0125 * mw) * g(ly - (my + 0.0036), 0.0032);
    d += 0.002 * lp * g(lx, 0.0105 * mw) * g(ly - (my - 0.0042), 0.0038);
    d -= 0.0013 * g(lx, 0.013) * g(ly - (my - 0.0128), 0.0045);
    return d;
  };
  S.add({
    c: P(0, 0.07, 0.01), R: 0.14 * s,
    d: (x, y, z) => {
      const lx = (x - O[0]) / s, ly = (y - O[1]) / s, lz0 = (z - O[2]) / s;
      const yy = ly < yB ? yB : ly > yT ? yT : ly;
      const a = fw(yy), zf = ff(yy), zb = fb(yy), zc = zb + (zf - zb) * 0.42;
      const lz = lz0 - relief(lx, ly) * sst(zc, zc + 0.03, lz0);
      const dz = lz - zc, bzz = dz >= 0 ? zf - zc : zc - zb, pw = dz >= 0 ? fp(yy) : 2;
      const q = Math.pow(Math.pow(Math.abs(lx) / a, pw) + Math.pow(Math.abs(dz) / bzz, pw), 1 / pw);
      // toward the top the form sinks inside the skull, so it leaves no line across the forehead
      return (smax(smax((q - 1) * Math.min(a, bzz), ly - yT, 0.004), yB - ly, 0.004) + sst(0.138, 0.17, ly) * 0.012) * s;
    },
  }, 0.012, T('skin'));
  S.add(E([0, yl(-0.003), 0.0715], [0.0155 * chin, 0.012, 0.012]), 0.012, T('skin'));                       // chin, rounded
  // where the lips are, for their tint: 0 skin, 1 lip
  const lipW = (lx, ly) => {
    const u = Math.abs(lx) / (0.0142 * mw); if (u >= 1) return 0;
    const lh = 0.45 + 0.55 * lp, top = my + 0.0056 * lh * Math.pow(1 - u * u, 0.75) - 0.0012 * g(lx, 0.0035), bot = my - 0.0074 * lh * Math.pow(1 - Math.min(1, u * 1.18) ** 2, 0.8);
    return sst(bot - 0.0012, bot + 0.0012, ly) * (1 - sst(top - 0.0012, top + 0.0012, ly));
  };
  // ears: close to the head, between the eye and nose lines
  for (const k of [-1, 1]) {
    S.add(E([k * 0.0735 * nar, 0.072, -0.014], [0.0085, 0.0245, 0.0165], [0.12, k * 0.3, 0]), 0.008, T('skin'));
    S.sub(E([k * 0.0805 * nar, 0.07, -0.01], [0.004, 0.0115, 0.0066], [0.12, k * 0.3, 0]), 0.004);                  // concha
    // the ear is folded, not a cup: a groove inside the rim, the ridge that divides it, the small flap at the front, the lobe
    S.sub(E([k * 0.0828 * nar, 0.0785, -0.0165], [0.0042, 0.0158, 0.0108], [0.12, k * 0.3, 0]), 0.0024);
    S.add(E([k * 0.0775 * nar, 0.0735, -0.0195], [0.0036, 0.0125, 0.0026], [0.32, k * 0.3, 0]), 0.0026, T('skin'));
    S.add(E([k * 0.0755 * nar, 0.0668, -0.0008], [0.0036, 0.0052, 0.0034]), 0.003, T('skin'));
    S.add(E([k * 0.0738 * nar, 0.0512, -0.0085], [0.0046, 0.0068, 0.0066]), 0.005, T('skin'));
  }
  // nose: a low straight bridge that rises out of the face to a small tip; a clean plane under it
  // (noseW: how broad across the tip and wings; hump: a bridge that stands out; both 'ours', to tell people apart)
  const nz = f.nose ?? 1, nw = f.noseW ?? 1, ny = yl(FACE.noseY), tipZ = 0.0975 + nz * 0.0055 - (nw - 1) * 0.004;
  S.add(cone(P(0, 0.094, 0.081), P(0, ny + 0.005, tipZ - 0.004), 0.0044 * s, 0.0047 * s * nz, { ax: [1, 0, 0], k: 0.85 }), 0.015, T('skin'));
  S.add(E([0, ny + 0.0005, tipZ], [0.0049 * nz * nw, 0.0046 * nz, 0.005 * nz]), 0.008, T('skin'));
  for (const k of [-1, 1]) S.add(E([k * 0.0054 * nw, ny - 0.0032, tipZ - 0.0078], [0.0037 * (0.4 + 0.6 * nw), 0.003, 0.0042]), 0.008, T('skin'));
  if (f.hump) S.add(E([0, ny + 0.021, 0.0912 + 0.0028 * f.hump], [0.0042, 0.0085, 0.0042 + 0.0016 * f.hump]), 0.008, T('skin'));
  S.sub(E([0, ny - 0.0094, tipZ + 0.002], [0.0125, 0.0046, 0.0085]), 0.004);
  // neck: slimmer than the jaw, set back under the skull
  // (its foot stands in the middle of the collar and is narrower front to back than across: set further back it came out through every collar behind)
  const shirt = def.gear?.plate === false, footZ = shirt ? -0.021 : -0.017;
  S.add(cone(P(0, shirt ? -0.056 : -0.08, footZ), P(0, 0.05, -0.036), 0.044 * s * (def.build.neckW ?? 1), 0.0385 * s * (def.build.neckW ?? 1), { ax: [0, 0, 1], k: 0.84 }), 0.014, T('skin', 'neck'));
  // the nape: the muscle that carries the back of the skull down into the neck (it stood out over it like a shelf)
  S.add(cone(P(0, 0.058, -0.064), P(0, -0.012, -0.03), 0.031 * s, 0.03 * s * (def.build.neckW ?? 1)), 0.022, T('skin', 'neck'));
  // what a neck is made of: the two long muscles from behind the ears to the notch, the hollow between them, the throat
  {
    const nw2 = def.build.neckW ?? 1, z0 = shirt ? -0.029 : -0.025, thr = f.throat ?? sst(0.96, 1.1, jw), mus = 0.75 + 0.25 * (def.build.muscle ?? 1);
    for (const k of [-1, 1]) S.add(cone(P(k * 0.0365 * nw2, 0.044, -0.032), P(k * 0.0135, -0.082, z0 + 0.0385 * nw2), 0.0088 * s * mus, 0.0066 * s * mus), 0.011, T('skin', 'neck'));
    S.sub(E([0, -0.079, z0 + 0.05 * nw2], [0.0085, 0.012, 0.0085]), 0.008);
    if (thr > 0.05) S.add(E([0, -0.034, z0 + 0.0385 * nw2], [0.0068, 0.0092, 0.0052 + 0.003 * thr]), 0.009, T('skin', 'neck'));
  }
  // the hair is its own sculpt and mesh (hair.js), so the hairline is a clean line on the skin
  return { S, s, P, yl, lipW };
}

// ---------------------------------------------------------------- hands
export function handSculpt(def, J, s) {
  const H = def.height, u = H / 1.86, k = s === 'R' ? -1 : 1;
  const S = new Sculpt();
  const wr = J['hand' + s], mid = J['fM0' + s];
  const a = (def.aPose ?? 50) * D2R;
  const hw = (def.build.hand ?? 1);
  const palmC = lerp3(wr, mid, 0.5);
  // the palm: a flat middle, a bone out to each knuckle from the wrist, the heel under the last finger and the ball of the thumb
  const t = { bone: 'hand' + s, region: 'glove' }, g = def.gloved === false ? 1 : 1.12, dir = [k * Math.sin(a), -Math.cos(a), 0], pn = [-k * Math.cos(a), -Math.sin(a), 0];
  S.add(rbox(palmC, [0.0105 * g * u * hw, 0.036 * u * hw, 0.023 * u * hw], 0.01 * u, [0, 0, k * a]), 0.012, t);
  for (const fn of ['I', 'M', 'R', 'P']) { const kn = J['f' + fn + '0' + s]; S.add(cone(add3(wr, [0, 0, (kn[2] - wr[2]) * 0.5]), kn, 0.0125 * g * u * hw, (fn === 'P' ? 0.0086 : 0.0097) * g * u * hw), 0.008, t); }
  S.add(cone(add3(wr, add3(scl(pn, 0.005 * u), [0, 0, -0.014 * u * hw])), add3(lerp3(wr, J['fP0' + s], 0.72), scl(pn, 0.005 * u)), 0.0105 * u * hw, 0.0088 * u * hw), 0.009, t);
  S.add(cone(add3(wr, add3(scl(dir, 0.012 * u), add3(scl(pn, 0.005 * u), [0, 0, 0.012 * u * hw]))), J['fT1' + s], 0.0125 * u * hw, 0.0102 * u * hw), 0.008, t);
  S.add(cone(add3(wr, scl([k * Math.sin(a), -Math.cos(a), 0], -0.02 * u)), wr, (def.gloved === false ? 0.0195 : 0.03) * u, (def.gloved === false ? 0.0165 : 0.026) * u, { ax: [0, 0, 1], k: 1.25 }), 0.015, { bone: 'fore' + s, region: 'glove' });
  for (const fn of ['I', 'M', 'R', 'P', 'T']) {
    const segs = fn === 'T' ? ['fT0', 'fT1', 'fT2', 'fTtip'] : [`f${fn}0`, `f${fn}1`, `f${fn}2`, `f${fn}tip`];
    const rad = fn === 'T' ? [0.0115, 0.0105, 0.0095] : fn === 'P' ? [0.0076, 0.007, 0.0062] : [0.0086, 0.0079, 0.007], thin = fn === 'T' ? 1 : def.gloved === false ? 0.95 : 1.05;
    for (let i = 0; i < 3; i++) {
      const p0 = J[segs[i] + s], p1 = J[segs[i + 1] + s];
      S.add(cone(p0, p1, rad[i] * thin * u * hw, rad[Math.min(2, i + 1)] * thin * u * hw * 0.92), fn === 'T' ? 0.0042 : i ? 0.002 : 0.003, { bone: (fn === 'T' ? `fT${i}` : `f${fn}${i}`) + s, region: 'glove' });
    }
  }
  return S;
}

// ---------------------------------------------------------------- fitted armour
// A piece is a shell at an offset from the body surface, cut by a mask (negative inside).
// mod(x, y, z, m) adds to the offset: flared edges, a keel, a waist; m is the mask value there.
export function shell(body, off, thick, mask, k = 0.006, mod = null) {
  if (!mod) return (x, y, z) => smax(Math.abs(body.d(x, y, z) - off) - thick * 0.5, mask(x, y, z), k);
  // The mask is read where the point lies on the unshaped shell (moved back along the body's
  // gradient), so lifting the plate never changes which part of it is lifted (no folds), and
  // the edges are cut square to the body.
  const e = thick * 0.5;
  return (x, y, z) => {
    const b = body.d(x, y, z), dd = b - off;
    let gx = body.d(x + e, y, z) - body.d(x - e, y, z), gy = body.d(x, y + e, z) - body.d(x, y - e, z), gz = body.d(x, y, z + e) - body.d(x, y, z - e);
    const gl = Math.hypot(gx, gy, gz) || 1; gx /= gl; gy /= gl; gz /= gl;
    const x0 = x - gx * dd, y0 = y - gy * dd, z0 = z - gz * dd;
    const m = mask(x0, y0, z0);
    return smax(Math.abs(b - off - mod(x0, y0, z0, m)) - thick * 0.5, m, k);
  };
}
// Gilt trim: the same shell, slightly proud, only near the mask's edge.
export function trim(body, off, thick, mask, width, k = 0.004, mod = null) {
  return (x, y, z) => {
    const m = mask(x, y, z), o = off + (mod ? mod(x, y, z, m) : 0);
    return smax(smax(Math.abs(body.d(x, y, z) - o) - thick * 0.5, m, k), -(m + width), k);
  };
}
// Offset shapers for plate. Each returns (x, y, z, m) => extra offset.
const sst = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const SHAPE = {
  // the edge turns outward over the last w of the plate, like a rolled or flanged rim
  flare: (amt, w) => (x, y, z, m) => amt * sstep(-w, 0, m) ** 2,
  // a raised ridge along a plane through p0 with normal n (the medial keel of a breastplate or greave)
  keel: (n, p0, amt, w, only) => (x, y, z) => {
    const d = (x - p0[0]) * n[0] + (y - p0[1]) * n[1] + (z - p0[2]) * n[2];
    return (only && !only(x, y, z)) ? 0 : amt * Math.exp(-((d / w) ** 2));
  },
  // a bulge toward a direction (a fuller chest plate, a domed knee)
  swell: (c, dir, amt, r) => (x, y, z) => {
    const dx = x - c[0], dy = y - c[1], dz = z - c[2];
    return amt * Math.max(0, (dx * dir[0] + dy * dir[1] + dz * dir[2]) / Math.hypot(dx, dy, dz) || 0) * Math.exp(-(dx * dx + dy * dy + dz * dz) / (r * r));
  },
  sum: (...fs) => (x, y, z, m) => { let o = 0; for (const f of fs) if (f) o += f(x, y, z, m); return o; },
};
// mask helpers (all negative inside)
export const M = {
  slab: (y0, y1, tilt = 0) => (x, y, z) => { const yy = y - z * tilt; return Math.max(y0 - yy, yy - y1); },
  ball: (c, r) => (x, y, z) => Math.hypot(x - c[0], y - c[1], z - c[2]) - r,
  ell: (c, r, rot) => { const e = ellipsoid(c, r, rot); return (x, y, z) => e.d(x, y, z); },
  cyl: (c, r) => (x, y, z) => Math.hypot(x - c[0], z - c[2]) - r,
  half: (n, p0) => (x, y, z) => (x - p0[0]) * n[0] + (y - p0[1]) * n[1] + (z - p0[2]) * n[2],
  and: (...ms) => (x, y, z) => { let d = -1e9; for (const m of ms) d = Math.max(d, m(x, y, z)); return d; },
  andS: (k, ...ms) => (x, y, z) => { let d = ms[0](x, y, z); for (let i = 1; i < ms.length; i++) d = smax(d, ms[i](x, y, z), k); return d; },
  or: (...ms) => (x, y, z) => { let d = 1e9; for (const m of ms) d = Math.min(d, m(x, y, z)); return d; },
  not: (m) => (x, y, z) => -m(x, y, z),
  // along a limb segment a->b, between fractions t0..t1, and within radius r of its axis
  limb: (a, b, t0, t1, r) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d), n = d.map(v => v / L);
    return (x, y, z) => {
      const px = x - a[0], py = y - a[1], pz = z - a[2];
      const t = (px * n[0] + py * n[1] + pz * n[2]) / L;
      const qx = px - n[0] * t * L, qy = py - n[1] * t * L, qz = pz - n[2] * t * L;
      return Math.max((t0 - t) * L, (t - t1) * L, Math.hypot(qx, qy, qz) - r);
    };
  },
};
export { lerp3, add3, scl };
