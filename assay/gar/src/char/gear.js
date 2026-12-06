// Armour and equipment. Plate is cut from the body's own surface at an offset, so it fits the
// anatomy it covers; each piece names the bones it rides on. Mechanical parts (the valve ram,
// the blade) are machined from primitives and attached to bone sockets.
import * as THREE from 'three';
import { shell, trim, M, SHAPE, lerp3, add3 } from './anatomy.js';
import { smax, smin, cone, ellipsoid } from '../core/sdf.js';

const D2R = Math.PI / 180;
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm3 = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export function buildGear(def, J, body, bodyF, { u, mat, q }) {
  const G = def.gear || {};
  const lamesN = (G.pauldron && G.pauldron.lames) ?? 2;
  const pieces = [], covers = [], attached = [], sockets = {}, tucks = [];
  if (G.none) return { pieces, covers, attached, sockets, tucks, ram: null, cape: null, solid: () => 1e9 };
  const B = bodyF; // fast field for shells
  const H = 0.0054 * u / q;
  const solidParts = [];
  const U = (v) => v * u;
  // a plate with optional gilt edge
  const masks = {};
  // a plate that lies under others is cut away beneath them, keeping a tuck under their rim:
  // two shells at nearly the same offset would fight for the same pixels
  const under = (mask, names, tuck) => (x, y, z) => {
    let m = mask(x, y, z);
    for (const n of names) { const o = masks[n]; if (o) m = Math.max(m, -o(x, y, z) - tuck); }
    return m;
  };
  function plate(name, { off, thick, mask, box, bones, fixed, trimW = 0, trimMat = 'gilt', m = 'plate', cover = true, h = H, k = 0.006, flare = 0.005, flareW = 0.028, shape = null, below = null, body = B, gild = null, groove = null, emblem = null, inc = true, coverIn = 0 }) {
    masks[name] = mask;
    if (below) mask = under(mask, below, U(0.014));
    // a shell must be several grid cells thick or the mesher tears it
    thick = Math.max(thick, 3.1 * h / u);
    // every plate edge turns out a little: it reads as forged plate with a rolled rim, not a sleeve
    const mod = globalThis.NOSHAPE ? null : SHAPE.sum(flare ? SHAPE.flare(flare * u, flareW * u) : null, shape);
    // the outer face stands at `off` from the body; whatever thickness the mesher needs beyond that lies inward, out of sight
    const fn = shell(body, (off - thick * 0.5) * u, thick * u, mask, k * u, mod);
    const piece = { name, mat: m, fn, box, h, bones, fixed };
    pieces.push(piece);
    solidParts.push(fn);
    if (trimW || m === 'plate' || gild || groove) {
      // The drawn detail of a plate is carried per vertex as smooth coordinates and resolved per
      // pixel in the shader, so a gilt edge is a clean line at any mesh density:
      //   x  distance in from the plate's edge, in trim widths (the gilt band is x < 1)
      //   y  signed distance from a designed gilt line, in line half-widths
      //   z  1 where the edge is gilt
      //   w  a coordinate whose integer values are incised flutes
      const ew = (trimW || 0.008) * 1.2 * u;
      piece.tattr = (x, y, z, o, i) => {
        const e = h * 0.5, dd = body.d(x, y, z) - (off - thick * 0.5) * u;
        let gx = body.d(x + e, y, z) - body.d(x - e, y, z), gy = body.d(x, y + e, z) - body.d(x, y - e, z), gz = body.d(x, y, z + e) - body.d(x, y, z - e);
        const gl = Math.hypot(gx, gy, gz) || 1;
        const px = x - gx / gl * dd, py = y - gy / gl * dd, pz = z - gz / gl * dd;
        // measured along the plate's surface: where the cut crosses the surface at a slant the band keeps its width
        const m0 = mask(px, py, pz), nx = gx / gl, ny = gy / gl, nz = gz / gl;
        const mx = (mask(px + e, py, pz) - mask(px - e, py, pz)) / (2 * e), my = (mask(px, py + e, pz) - mask(px, py - e, pz)) / (2 * e), mz = (mask(px, py, pz + e) - mask(px, py, pz - e)) / (2 * e);
        const nd = mx * nx + my * ny + mz * nz, tang = Math.max(0.3, Math.hypot(mx - nd * nx, my - nd * ny, mz - nd * nz));
        o[i] = Math.max(-1, Math.min(14, -m0 / (ew * tang)));
        o[i + 1] = gild ? Math.max(-9, Math.min(9, gild(px, py, pz))) : 9;
        o[i + 2] = trimW ? (inc ? 1 : 0.7) : 0;   // narrow strips carry the gilt edge but no incised line: there is no room for one
        o[i + 3] = groove ? groove(px, py, pz) : 0.5;
      };
      piece.emblem = emblem;
      piece.trimMat = trimMat;
    }
    // (a plate that stands well proud keeps the body under its rim, so nothing shows hollow when seen from below)
    if (cover && off < 0.05) {
      if (body === B) covers.push((x, y, z) => Math.max(mask(x, y, z) + coverIn * u, B.d(x, y, z) - (off + flare) * u));
      else {
        // A limb plate is cut from a clean limb form, slimmer than the flesh where limb meets trunk. Only what
        // truly lies beneath the plate is removed; flesh that stands well clear of it stays and meets the plate
        // in a clean line, and cloth near the plate is drawn in under it so nothing stands proud of the steel.
        covers.push((x, y, z) => { const m = mask(x, y, z); return m > 0 ? m : Math.max(m, B.d(x, y, z) - (off + flare) * u, body.d(x, y, z) - (off + 0.003) * u - (mod ? mod(x, y, z, m) : 0)); });
        tucks.push({ f: body, max: (off - 0.004) * u, mod, mask, w: (x, y, z) => {
          const m = mask(x, y, z); if (m > U(0.03)) return 0;
          return (1 - sstep(0, U(0.03), m)) * (1 - sstep(U(0.008), U(0.03), body.d(x, y, z) - off * u - (mod ? mod(x, y, z, Math.min(m, 0)) : 0)));
        } });
      }
    }
    // keep the box big enough for the flare
    box[0] -= flare * u; box[1] -= flare * u; box[2] -= flare * u; box[3] += flare * u; box[4] += flare * u; box[5] += flare * u;
  }
  // flutes: lines at the integer values of a coordinate, clamped so only lines lo..hi exist
  const flutes = (f, lo, hi) => (x, y, z) => Math.max(lo - 0.4, Math.min(hi + 0.4, f(x, y, z)));
  // a designed gilt line running the length of a limb plate, on the side `side` of its axis (in line half-widths)
  const stripe = (a, b, side, hw = 0.0028) => {
    const n = norm3(sub3(b, a)), sd = side[0] * n[0] + side[1] * n[1] + side[2] * n[2];
    const sv = norm3([side[0] - n[0] * sd, side[1] - n[1] * sd, side[2] - n[2] * sd]), c = cross3(n, sv);
    return (x, y, z) => {
      const px = x - a[0], py = y - a[1], pz = z - a[2];
      const q = (px * c[0] + py * c[1] + pz * c[2]) / (hw * u);
      // (on the far side the value keeps its sign, so no false line is interpolated where the two meet)
      return (px * sv[0] + py * sv[1] + pz * sv[2]) > 0 ? q : (q < 0 ? -9 : 9);
    };
  };
  // a rondel: a small domed plate with a gilt boss, pinned over a joint's outer side
  const rondel = (name, j, ax, r, off, fixed) => {
    const n = norm3(ax);
    // seated on the plate: walk out from the joint until clear of the body by the plate's stand-off
    let t = 0; while (t < U(0.2) && B.d(j[0] + n[0] * t, j[1] + n[1] * t, j[2] + n[2] * t) < U(off)) t += U(0.002);
    const c = [j[0] + n[0] * t, j[1] + n[1] * t, j[2] + n[2] * t];
    const flat = (rr, t, o) => { const cc = add3(c, [n[0] * o, n[1] * o, n[2] * o]); return (x, y, z) => {
      const px = x - cc[0], py = y - cc[1], pz = z - cc[2], a = px * n[0] + py * n[1] + pz * n[2];
      const rad = Math.hypot(px - n[0] * a, py - n[1] * a, pz - n[2] * a);
      // a lens: thick at the centre, thin at the rim
      return Math.hypot(rad / rr, a / t) * Math.min(rr, t) - Math.min(rr, t);
    }; };
    const b = bx(c, [r + U(0.02), r + U(0.02), r + U(0.02)]);
    pieces.push({ name, mat: 'plate', fn: flat(r, U(0.009), 0), box: b, h: H * 0.7, fixed });
    pieces.push({ name: name + 'Rim', mat: 'gilt', fn: (x, y, z) => {
      const px = x - c[0], py = y - c[1], pz = z - c[2], a = px * n[0] + py * n[1] + pz * n[2];
      return Math.hypot(Math.hypot(px - n[0] * a, py - n[1] * a, pz - n[2] * a) - r * 0.97, a) - U(0.0042);
    }, box: b.slice(), h: H * 0.45, fixed });
    pieces.push({ name: name + 'Boss', mat: 'gilt', fn: flat(r * 0.34, U(0.0065), U(0.006)), box: b.slice(), h: H * 0.5, fixed });
  };
  const bx = (c, r) => [c[0] - r[0], c[1] - r[1], c[2] - r[2], c[0] + r[0], c[1] + r[1], c[2] + r[2]];
  // A clean field for one limb: tapered capsules whose radii are measured from the body along the
  // bone. Plate cut from it is smooth even where the body blends limb into trunk (armpit, groin).
  const limbField = (a, b, t0 = -0.05, t1 = 1.05, n = 6) => {
    const d = sub3(b, a), L = Math.hypot(...d), ax = norm3(d);
    const e1 = norm3(cross3(ax, Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), e2 = cross3(ax, e1);
    const pts = [], rad = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n, p = [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t];
      const hits = [];
      for (let j = 0; j < 10; j++) {
        const an = j / 10 * Math.PI * 2, dir = [e1[0] * Math.cos(an) + e2[0] * Math.sin(an), e1[1] * Math.cos(an) + e2[1] * Math.sin(an), e1[2] * Math.cos(an) + e2[2] * Math.sin(an)];
        let r = 0;
        while (r < U(0.2) && B.d(p[0] + dir[0] * r, p[1] + dir[1] * r, p[2] + dir[2] * r) < 0) r += U(0.002);
        hits.push(r);
      }
      hits.sort((x, y) => x - y);
      pts.push(p); rad.push(hits[4]);   // below the median: the trunk does not pull the limb wide
    }
    const cs = [];
    for (let i = 0; i < n; i++) cs.push(cone(pts[i], pts[i + 1], rad[i], rad[i + 1]));
    return { d: (x, y, z) => { let v = 1e9; for (const c of cs) { const q = c.d(x, y, z); if (q < v) v = q; } return v; } };
  };
  const ch = def.build.chest ?? 1;

  // ---------------- cuirass: the anatomical (muscle) cuirass of the Accredited
  // plate: false builds a man out of harness: the arming doublet, and whatever cloth is asked for
  const plated = G.plate !== false;
  const hasPlk = plated && G.cuirass !== false && (G.cuirass || {}).plackart !== false;
  if (plated && G.cuirass !== false) {
    const c = G.cuirass || {};
    const mask = M.andS(U(0.012),
      M.slab(J.spine1[1] - U(c.low ?? 0.05), J.neck[1] - U(0.024)),
      M.cyl([0, 0, -U(0.01)], U(0.205) * ch),
      M.not(M.ball(add3(J.upperR, [U(0.01), -U(0.01), 0]), U(0.078))),
      M.not(M.ball(add3(J.upperL, [-U(0.01), -U(0.01), 0]), U(0.078))),
      M.not(M.ell([0, J.neck[1], J.neck[2]], [U(0.062), U(0.11), U(0.062)])));   // the neck opening (only at the neck: a full cylinder would bite the small of the back)
    const bxc = () => [-U(0.27), J.spine1[1] - U(0.1), -U(0.2), U(0.27), J.neck[1] + U(0.03), U(0.2)];
    const keel = SHAPE.keel([1, 0, 0], [0, 0, 0], U(0.0045), U(0.013), (x, y, z) => z > 0);
    // the plackart: a second plate over the belly, rising to a point at the breastbone
    if (hasPlk) {
      const arch = (x, z) => J.spine2[1] + U(0.012) + U(0.072) * Math.max(0, 1 - Math.abs(x) / U(0.15)) ** 1.4 * sstep(-U(0.03), U(0.04), z);
      const pm = M.andS(U(0.006), mask, (x, y, z) => y - arch(x, z));
      plate('plackart', { off: 0.0155, thick: 0.007, mask: pm, trimW: 0.009, bones: ['spine1', 'spine2', 'chest'], flare: 0.004, shape: keel, box: bxc() });
    }
    plate('cuirass', {
      off: c.off ?? 0.009, thick: 0.0075, mask, trimW: 0.011, bones: ['spine1', 'spine2', 'chest'], flare: 0.006, below: ['gorget', 'pauldronR', 'pauldronL', 'plackart'],
      // a heroic, forged front: the chest carried forward, a medial keel down the breastbone
      shape: SHAPE.sum(SHAPE.swell([0, J.chest[1] - U(0.02), -U(0.02)], [0, 0.15, 1], U(0.014), U(0.2)), keel),
      // the Accredited sun: rays drawn in gilt round a raised boss
      emblem: c.sun !== false ? { c: [0, J.chest[1] + U(0.02)], r: U(0.064) } : null,
      box: bxc(),
    });
    // the boss at the sun's centre, a raised gilt disc
    if (c.sun !== false) {
      const C = [0, J.chest[1] + U(0.02), 0];
      const disc = M.andS(U(0.003), M.ell([0, C[1], U(0.15)], [U(0.022), U(0.022), U(0.08)]), M.half([0, 0, -1], [0, 0, U(0.05)]));
      const fn = shell(B, U(0.026), U(0.005), disc, U(0.002));
      pieces.push({ name: 'sun', mat: c.sunMat || 'gilt', fn, box: [-U(0.05), C[1] - U(0.05), 0, U(0.05), C[1] + U(0.05), U(0.2)], h: H * 0.6, bones: ['chest'], fixed: { chest: 1 } });
    }
  }
  // ---------------- the arming doublet's standing collar: cloth round the base of the neck, under any gorget
  {
    const mask = M.andS(U(0.004), M.slab(J.neck[1] - U(0.03), J.neck[1] + U(0.036)), M.cyl([0, 0, J.neck[2]], U(0.1)));
    plate('collar', { off: 0.0035, thick: 0.004, mask, m: 'under', cover: false, flare: 0.003, flareW: 0.02, fixed: { chest: 0.5, neck: 0.5 }, box: bx([0, J.neck[1], J.neck[2]], [U(0.12), U(0.07), U(0.12)]) });
  }
  // ---------------- gorget
  if (plated && G.gorget !== false) {
    const g = G.gorget || {};
    const top = J.neck[1] + U(g.high ?? 0.03);
    // the lower edge dips to a point over the breastbone
    const dip = (x, y, z) => J.neck[1] - U(0.046) - U(0.03) * Math.max(0, 1 - Math.abs(x) / U(0.08)) * (z > J.neck[2] ? 1 : 0.35) - y;
    const mask = M.andS(U(0.008), M.slab(-1, top), dip, M.cyl([0, 0, J.neck[2]], U(0.115)));
    plate('gorget', { inc: false, off: 0.008, thick: 0.008, mask, trimW: 0.01, fixed: { chest: 0.65, neck: 0.35 }, box: bx([0, J.neck[1], J.neck[2]], [U(0.13), U(0.09), U(0.13)]) });
  }
  // ---------------- fauld: lames round the waist
  if (plated) {
    const n = G.fauld ?? 3;
    for (let i = 0; i < n; i++) {
      const y = J.spine1[1] - U(0.065) - i * U(0.05);
      const mask = M.andS(U(0.006), M.slab(y - U(0.03), y + U(0.026)), M.cyl([0, 0, 0], U(0.27)));
      plate('fauld' + i, { inc: false, off: 0.0105 + i * 0.005, below: [i ? 'fauld' + (i - 1) : hasPlk ? 'plackart' : 'cuirass'], thick: 0.006, mask, trimW: i === n - 1 ? 0.008 : 0, m: G.fauldMat || 'plate', fixed: i === 0 ? { spine1: 0.5, pelvis: 0.5 } : { pelvis: 1 }, box: [-U(0.25), y - U(0.06), -U(0.2), U(0.25), y + U(0.06), U(0.2)] });
    }
  }
  // ---------------- the arming skirt: quilted cloth under the fauld and tassets, so nothing is hollow seen from below
  if (plated) {
    const n = G.fauld ?? 3, y1 = J.spine1[1] - U(0.07), y0 = J.thighR[1] - U(0.07);
    const mask = M.andS(U(0.008), M.slab(y0, y1), M.cyl([0, 0, 0], U(0.3)));
    plate('skirt', { off: 0.0055, thick: 0.005, mask, m: 'under', flare: 0.002, flareW: 0.03, below: Array.from({ length: n }, (_, i) => 'fauld' + i), bones: ['pelvis', 'thighR', 'thighL'], box: [-U(0.27), y0 - U(0.04), -U(0.22), U(0.27), y1 + U(0.03), U(0.22)] });
  }
  // ---------------- tassets over the thighs
  for (const [s, k] of (plated ? [['R', -1], ['L', 1]] : [])) {
    const th = J['thigh' + s], kn = J['shin' + s];
    const y0 = J.spine1[1] - U(0.065) - (G.fauld ?? 3) * U(0.05) + U(0.03);
    const L = Math.hypot(kn[0] - th[0], kn[1] - th[1], kn[2] - th[2]), yb = th[1] - (G.tassetLen ?? 0.32) * L - U(0.035), cx = th[0] + k * U(0.03);
    const pt = (sx) => { const l = Math.hypot(0.75, 1); return M.half([sx * 0.75 / l, -1 / l, 0], [cx, yb, 0]); };
    // a shield hung from the fauld: its lower edge comes to a point over the thigh
    const mask = M.andS(U(0.01), M.limb(th, kn, -0.12, (G.tassetLen ?? 0.32) + 0.2, U(0.13)), M.half([0, 0, -1], [0, 0, th[2] - U(0.035)]), M.slab(-1, y0), M.half([-k, 0, 0], [k * U(0.012), 0, 0]), pt(1), pt(-1));
    plate('tasset' + s, { off: 0.026, below: ['fauld' + ((G.fauld ?? 3) - 1)], thick: 0.006, mask, trimW: 0.008, m: G.tassetMat || 'plate', fixed: { pelvis: 0.55, ['thigh' + s]: 0.45 },
      groove: flutes((x) => (x - cx) / U(0.03) + 0.5, 0, 1),
      shape: SHAPE.keel([1, 0, 0], [cx, 0, 0], U(0.004), U(0.012), (x, y, z) => z > th[2]), box: bx(lerp3(th, kn, 0.16), [U(0.14), U(0.2), U(0.14)]) });
  }
  // ---------------- shoulders
  for (const [s, k] of (plated ? [['R', -1], ['L', 1]] : [])) {
    const sh = J['upper' + s], c = add3(sh, [k * U(0.022), U(0.018), 0]);
    const p = G.pauldron || {};
    const R0 = U(0.084 * (p.size ?? 1));
    const dome = M.andS(U(0.01), M.ball(c, R0), M.half([0, -1, 0], [0, sh[1] - U(0.042), 0]), M.half([-k, 0, 0], [sh[0] - k * U(0.058), 0, 0]));
    plate('pauldron' + s, { off: 0.015 * (p.size ?? 1), thick: 0.008, mask: dome, trimW: 0.01, groove: flutes((x, y, z) => (z - c[2]) / U(0.03) + 0.5, -1, 2), flare: 0.012, flareW: 0.04, shape: SHAPE.sum(SHAPE.swell(c, [k, 0.6, 0], U(0.007), U(0.1)), SHAPE.keel([0, 0, 1], c, U(0.004), U(0.012))), m: p.mat || 'plate', fixed: { ['upper' + s]: 0.72, ['clav' + s]: 0.28 }, box: bx(c, [R0 + U(0.05), R0 + U(0.05), R0 + U(0.05)]) });
    const lames = p.lames ?? 2;
    for (let i = 0; i < lames; i++) {
      const el = J['fore' + s], ua = limbField(sh, el, -0.1, 1.05);
      const mask = M.andS(U(0.008), M.limb(sh, el, 0.1 + i * 0.12, 0.25 + i * 0.12, U(0.12)), M.half([-k, 0, 0], [sh[0] - k * U(0.035), 0, 0]));
      plate('lame' + s + i, { inc: false, body: ua, off: 0.007 + (lames - i) * 0.004, below: ['pauldron' + s, ...(i ? ['lame' + s + (i - 1)] : [])], thick: 0.007, mask, trimW: 0.007, flare: 0.006, flareW: 0.02, fixed: { ['upper' + s]: 1 }, box: bx(c, [R0 + U(0.06), R0 + U(0.09), R0 + U(0.06)]) });
    }
    if (p.fin) {
      // a raised gilt fin along the top of the dome (Lucan)
      const fin = M.andS(U(0.004), M.ball(c, R0 * 0.92), M.half([0, -1, 0], [0, sh[1] - U(0.01), 0]), M.slab(-1, 9), (x, y, z) => Math.abs(z - c[2]) - U(0.006));
      pieces.push({ name: 'fin' + s, mat: 'gilt', fn: shell(B, U(0.04), U(0.03), fin, U(0.004)), box: bx(c, [R0 + U(0.08), R0 + U(0.08), U(0.03)]), h: H * 0.7, fixed: { ['upper' + s]: 0.72, ['clav' + s]: 0.28 } });
    }
  }
  // ---------------- arms
  for (const [s, k] of (plated ? [['R', -1], ['L', 1]] : [])) {
    const sh = J['upper' + s], el = J['fore' + s], wr = J['hand' + s];
    const ua = limbField(sh, el, -0.1, 1.08), fa = limbField(el, wr, -0.08, 1.02);
    const elbow = { d: (x, y, z) => smin(ua.d(x, y, z), fa.d(x, y, z), U(0.02)) };
    // couter: the elbow cop
    const cop = M.andS(U(0.008), M.ball(el, U(0.072)), M.half([0, 0, 1], [0, 0, el[2] + U(0.012)]));
    plate('couter' + s, { inc: false, body: elbow, cover: false, off: 0.013, thick: 0.007, mask: cop, trimW: 0.007, flare: 0.003, shape: SHAPE.swell(el, [0, 0, -1], U(0.01), U(0.05)), fixed: { ['upper' + s]: 0.5, ['fore' + s]: 0.5 }, box: bx(el, [U(0.09), U(0.09), U(0.09)]) });
    rondel('rondelE' + s, add3(el, [0, 0, -U(0.008)]), [k, 0, -0.25], U(0.03), 0.02, { ['upper' + s]: 0.5, ['fore' + s]: 0.5 });
    // rerebrace: a half-shell on the outer upper arm
    const rr = M.andS(U(0.008), M.limb(sh, el, 0.42, 0.86, U(0.09)), M.half([-k, 0, 0], [sh[0] + k * U(0.0), 0, 0]));
    plate('rerebrace' + s, { inc: false, body: ua, off: 0.007, below: ['couter' + s, 'lame' + s + (lamesN - 1)], thick: 0.006, mask: rr, trimW: 0.006, fixed: { ['upper' + s]: 1 }, box: bx(lerp3(sh, el, 0.6), [U(0.1), U(0.12), U(0.1)]) });
    // the glove's cuff: a flared leather gauntlet over the wrist, stitched along its edge
    if (def.gloved !== false) {
      const cf = M.andS(U(0.005), M.limb(el, wr, 0.8, 1.03, U(0.09)));
      plate('cuff' + s, { body: fa, cover: false, off: 0.0115, thick: 0.005, mask: cf, m: 'glove', flare: 0.011, flareW: 0.045, fixed: { ['fore' + s]: 0.75, ['hand' + s]: 0.25 }, box: bx(lerp3(el, wr, 0.9), [U(0.08), U(0.08), U(0.08)]) });
    }
    if (G.ram === s) continue;
    const vb = M.andS(U(0.008), M.limb(el, wr, 0.14, 0.9, U(0.09)));
    plate('vambrace' + s, { gild: stripe(el, wr, [k, 0, -0.5]), body: fa, off: 0.007, below: ['couter' + s], thick: 0.006, mask: vb, trimW: 0.008, flare: 0.008, flareW: 0.035, shape: SHAPE.swell(lerp3(el, wr, 0.3), [-k * 0.7, 0, -0.7], U(0.01), U(0.08)), fixed: { ['fore' + s]: 1 }, box: bx(lerp3(el, wr, 0.5), [U(0.1), U(0.15), U(0.1)]) });
  }
  // ---------------- legs
  for (const [s, k] of (plated ? [['R', -1], ['L', 1]] : [])) {
    const th = J['thigh' + s], kn = J['shin' + s], an = J['foot' + s], to = J['toe' + s];
    const tf = limbField(th, kn, 0.15, 1.06), sf = limbField(kn, an, -0.06, 1.0);
    const knee = { d: (x, y, z) => smin(tf.d(x, y, z), sf.d(x, y, z), U(0.02)) };
    // the cuisse guards the front and outside of the thigh; the inner thigh is left to the cloth, as it must be to sit a horse
    const tax = norm3(sub3(kn, th)); let ni = [-k * 0.8, 0, -0.6]; { const dn = ni[0] * tax[0] + ni[1] * tax[1] + ni[2] * tax[2]; ni = norm3([ni[0] - tax[0] * dn, ni[1] - tax[1] * dn, ni[2] - tax[2] * dn]); }
    const cu = M.andS(U(0.008), M.limb(th, kn, 0.3, 0.98, U(0.13)), M.half([0, 0, -1], [0, 0, th[2] - U(0.005)]), M.half(ni, add3(th, [ni[0] * U(0.04), ni[1] * U(0.04), ni[2] * U(0.04)])));
    plate('cuisse' + s, { gild: stripe(th, kn, [0, 0, 1], 0.0032), body: tf, off: 0.008, below: ['poleyn' + s, 'tasset' + s], thick: 0.007, mask: cu, trimW: 0.006, shape: SHAPE.sum(SHAPE.keel([1, 0, 0], th, U(0.004), U(0.014), (x, y, z) => z > th[2]), SHAPE.swell(add3(lerp3(th, kn, 0.45), [0, 0, U(0.03)]), [0, 0, 1], U(0.01), U(0.12))), fixed: { ['thigh' + s]: 1 }, box: bx(lerp3(th, kn, 0.6), [U(0.13), U(0.17), U(0.13)]) });
    const pc = add3(kn, [0, 0, U(0.028)]);
    const po = M.andS(U(0.008), M.ball(pc, U(0.076)), M.half([0, 0, -1], [0, 0, kn[2] - U(0.022)]));
    plate('poleyn' + s, { body: knee, cover: false, off: 0.017, thick: 0.008, mask: po, trimW: 0.009, flare: 0.004, shape: SHAPE.swell(pc, [0, 0, 1], U(0.006), U(0.05)), fixed: { ['thigh' + s]: 0.45, ['shin' + s]: 0.55 }, box: bx(pc, [U(0.1), U(0.1), U(0.1)]) });
    rondel('rondelK' + s, add3(kn, [0, 0, U(0.006)]), [k, 0, 0.2], U(0.036), 0.025, { ['thigh' + s]: 0.45, ['shin' + s]: 0.55 });
    const gr = M.andS(U(0.008), M.limb(kn, an, 0.05, 0.86, U(0.1)));
    plate('greave' + s, { gild: stripe(kn, an, [0, 0, 1], 0.0032), body: sf, off: 0.007, below: ['poleyn' + s], thick: 0.006, mask: gr, trimW: 0.007, flare: 0.009, flareW: 0.04, shape: SHAPE.sum(SHAPE.keel([1, 0, 0], kn, U(0.006), U(0.013), (x, y, z) => z > kn[2]), SHAPE.swell(add3(lerp3(kn, an, 0.3), [0, 0, -U(0.02)]), [0, 0, -1], U(0.016), U(0.1))), fixed: { ['shin' + s]: 1 }, box: bx(lerp3(kn, an, 0.47), [U(0.1), U(0.2), U(0.1)]) });
    // sabaton: articulated plate over the whole foot, ankle to toe, its lames drawn across it
    const tip = add3(to, [0, 0, U(0.075)]);
    const ft = M.andS(U(0.006), M.limb(add3(an, [0, -U(0.02), 0]), tip, -0.42, 1.0, U(0.075)), M.half([0, -1, 0], [0, U(0.018), 0]));
    plate('sabaton' + s, { inc: false, off: 0.008, thick: 0.007, h: H * 0.75, mask: ft, trimW: 0.006, flare: 0.003, flareW: 0.02, bones: ['foot' + s, 'toe' + s, 'shin' + s], cover: false,
      groove: flutes((x, y, z) => (z - an[2]) / U(0.036) + 0.4, 1, 4),
      shape: SHAPE.keel([1, 0, 0], an, U(0.003), U(0.01), (x, y, z) => z > an[2]), box: bx(lerp3(an, tip, 0.25), [U(0.085), U(0.09), U(0.19)]) });
  }
  // ---------------- belt and buckle, and the House's colour hung from it
  if (G.belt) {
    const y = J.spine1[1] - U(0.05);
    const mask = M.andS(U(0.004), M.slab(y - U(0.016), y + U(0.016)), M.cyl([0, 0, 0], U(0.27)));
    plate('belt', { off: 0.021, thick: 0.006, mask, m: 'leather', flare: 0, cover: false, fixed: { spine1: 0.5, pelvis: 0.5 }, box: [-U(0.25), y - U(0.04), -U(0.2), U(0.25), y + U(0.04), U(0.2)] });
    const bm = M.andS(U(0.003), M.ell([0, y, U(0.15)], [U(0.027), U(0.021), U(0.1)]), M.half([0, 0, -1], [0, 0, U(0.03)]));
    pieces.push({ name: 'buckle', mat: 'gilt', fn: shell(B, U(0.0235), U(0.006), bm, U(0.002)), box: [-U(0.05), y - U(0.04), 0, U(0.05), y + U(0.04), U(0.2)], h: H * 0.6, fixed: { spine1: 0.5, pelvis: 0.5 } });
  }
  if (G.sash) {
    const sa = G.sash, y1 = J.spine1[1] - U(0.05), y0 = J.thighR[1] - U(sa.len ?? 0.2), w = U(sa.w ?? 0.06);
    const pt = (sx) => { const l = Math.hypot(0.8, 1); return M.half([sx * 0.8 / l, -1 / l, 0], [0, y0, 0]); };
    const mask = M.andS(U(0.005), M.slab(y0 - U(0.05), y1), (x, y, z) => Math.abs(x) - w * (1 + 0.25 * (y1 - y) / (y1 - y0)), M.half([0, 0, -1], [0, 0, U(0.02)]), pt(1), pt(-1));
    plate('sash', { off: 0.044, thick: 0.004, mask, m: 'cloth', trimW: 0.007, flare: 0.004, flareW: 0.03, cover: false, bones: ['pelvis', 'thighR', 'thighL'], box: [-U(0.14), y0 - U(0.08), -U(0.05), U(0.14), y1 + U(0.02), U(0.26)] });
  }
  // ---------------- House cloth: tabard panels front and back
  if (G.tabard) {
    const t = G.tabard;
    for (const front of [1, -1]) {
      const y0 = J['shinR'][1] + U(t.len ?? 0.2), y1 = J.chest[1] + U(0.06), w = U(t.w ?? 0.085);
      const pt = (sx) => { const l = Math.hypot(0.6, 1); return M.half([sx * 0.6 / l, -1 / l, 0], [0, y0, 0]); };
      const mask = M.andS(U(0.008), M.slab(y0 - U(0.06), y1), (x, y, z) => Math.abs(x) - w, M.half([0, 0, -front], [0, 0, 0]), pt(1), pt(-1));
      plate('tabard' + front, { off: 0.042, thick: 0.004, mask, m: 'cloth', trimW: 0.007, flare: 0.003, flareW: 0.03, cover: false, bones: ['spine2', 'spine1', 'pelvis', 'thighR', 'thighL'], box: [-U(0.13), y0 - U(0.08), -U(0.26), U(0.13), y1 + U(0.04), U(0.26)] });
    }
  }

  // ---------------- working clothes (plate: false): a vest, braces, a neckerchief, rolled sleeves
  const yBelt = J.spine1[1] - U(0.05);
  const noArms = (r) => M.andS(U(0.01), M.not(M.ball(add3(J.upperR, [U(0.01), -U(0.01), 0]), U(r))), M.not(M.ball(add3(J.upperL, [-U(0.01), -U(0.01), 0]), U(r))));
  const torsoBox = () => [-U(0.27), yBelt - U(0.12), -U(0.2), U(0.27), J.neck[1] + U(0.03), U(0.2)];
  if (G.vest) {
    const v = G.vest === true ? {} : G.vest;
    // open down the front, cut away round the arms and the neck; it stops a hand below the belt
    const mask = M.andS(U(0.006),
      M.slab(yBelt - U(v.low ?? 0.07), J.neck[1] - U(0.02)),
      M.cyl([0, 0, -U(0.01)], U(0.21) * ch),
      noArms(0.082),
      M.not(M.ell([0, J.neck[1], J.neck[2]], [U(0.07), U(0.13), U(0.07)])),
      // the front opening widens toward the neck
      (x, y, z) => z > 0 ? U(v.gap ?? 0.018) + U(0.04) * sstep(J.chest[1] - U(0.06), J.neck[1], y) - Math.abs(x) : -1);
    plate('vest', { off: 0.026, thick: 0.005, mask, m: v.m || 'leather', trimW: 0.006, flare: 0.003, flareW: 0.02, cover: false, bones: ['spine1', 'spine2', 'chest'], box: torsoBox() });
  }
  if (G.braces) {
    // two straps from the belt over the shoulders, crossing nothing: plain and parallel
    const xo = U(0.075), w = U(0.011);
    const mask = M.andS(U(0.003), M.slab(yBelt - U(0.01), J.neck[1] + U(0.02)), M.cyl([0, 0, -U(0.01)], U(0.22) * ch), (x, y, z) => Math.abs(Math.abs(x) - xo) - w, noArms(0.07));
    plate('braces', { off: G.vest ? 0.034 : 0.024, thick: 0.004, mask, m: 'leather', flare: 0, cover: false, bones: ['spine1', 'spine2', 'chest'], box: torsoBox() });
  }
  if (G.scarf) {
    // a neckerchief: a roll round the base of the neck, its knot's point hanging at the front
    const yN = J.neck[1];
    const ring = M.andS(U(0.004), M.slab(yN - U(0.035), yN + U(0.012)), M.cyl([0, 0, J.neck[2]], U(0.105)));
    const point = M.andS(U(0.004), M.slab(yN - U(0.09), yN), M.half([0, 0, -1], [0, 0, J.neck[2] + U(0.02)]), (x, y, z) => Math.abs(x) - U(0.035) * Math.max(0, (y - (yN - U(0.09))) / U(0.09)));
    plate('scarf', { off: 0.03, thick: 0.006, mask: M.or(ring, point), m: 'scarf', flare: 0.004, flareW: 0.02, cover: false, fixed: { chest: 0.6, neck: 0.4 }, box: bx([0, yN - U(0.03), J.neck[2]], [U(0.13), U(0.08), U(0.13)]) });
  }
  if (G.cuffs) {
    // shirt sleeves rolled to the forearm: a thick band of cloth, and bare arm below it
    for (const s of ['R', 'L']) {
      const mask = M.limb(J['fore' + s], J['hand' + s], 0.12, 0.3, U(0.09));
      plate('cuff' + s, { off: 0.012, thick: 0.009, mask, m: 'under', flare: 0.004, flareW: 0.015, cover: false, bones: ['fore' + s], fixed: { ['fore' + s]: 1 }, box: bx(lerp3(J['fore' + s], J['hand' + s], 0.2), [U(0.09), U(0.09), U(0.09)]) });
    }
  }

  // ---------------- sockets
  for (const s of ['R', 'L']) {
    const wr = J['hand' + s], m = J['fM0' + s];
    const g = new THREE.Group();
    // grip centre: in the curled fingers, just off the palm
    const a = (def.aPose ?? 50) * D2R, k = s === 'R' ? -1 : 1;
    const c = lerp3(wr, m, 0.75);
    g.position.set(c[0] - wr[0] - k * Math.cos(a) * U(0.016), c[1] - wr[1] - Math.sin(a) * U(0.016), c[2] - wr[2] + U(0.004));
    attached.push({ bone: 'hand' + s, obj: g });
    sockets['grip' + s] = g;
  }
  // ---------------- the blade
  if (G.sword) {
    const sw = buildSword(G.sword, u, mat);
    sockets.gripR.add(sw.group);
    sockets.blade = sw;
  }
  // ---------------- the valve ram
  let ram = null;
  if (G.ram) {
    ram = buildRam(def, J, B, u, mat, G.ram, pieces, covers);
    attached.push({ bone: 'fore' + G.ram, obj: ram.group });
  }
  // ---------------- Seren's washer on its cord
  if (G.washer) attached.push({ bone: 'chest', obj: buildWasher(J, B, u, mat) });

  const solid = (x, y, z) => { let d = 1e9; for (const f of solidParts) { const v = f(x, y, z); if (v < d) d = v; } return d; };
  // ---------------- cape: a cloth simulated each frame (see anim/cloth.js); hung outside the plate
  let cape = null;
  if (G.cape) {
    const c = G.cape, y = J.chest[1] + U(0.075), pts = [];
    // march in from behind to the first solid (plate or body)
    const backAt = (x, yy) => { let z = -U(0.4); for (let it = 0; it < 200; it++) { if (B.d(x, yy, z) < 0 || solid(x, yy, z) < 0) break; z += U(0.003); } return z; };
    const n = 13;   // matches the cloth grid's width
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1) - 0.5) * U(c.w ?? 0.34), yy = y - Math.abs(x) * 0.3;
      const z = backAt(x, yy);
      pts.push([x, yy, z - U(0.018)]);
    }
    // an anchor whose ray missed the body (past the shoulder) takes its line from its inner neighbour,
    // turning a little forward so the cape's corners wrap the shoulders
    const lim = J.chest[2] - U(0.02), mid = (n - 1) >> 1;
    for (const dir of [-1, 1]) for (let i = mid + dir; i >= 0 && i < n; i += dir) if (pts[i][2] > lim) pts[i][2] = Math.min(lim, pts[i - dir][2] + U(0.012));
    // one smooth line across the back: a step between plates under the cape must not crease it
    for (let pass = 0; pass < 3; pass++) {
      const zs = pts.map(p => p[2]);
      for (let i = 0; i < n; i++) pts[i][2] = Math.min(zs[i], (zs[Math.max(0, i - 1)] + 2 * zs[i] + zs[Math.min(n - 1, i + 1)]) / 4);
    }
    // the deepest point of the back plate below the anchors: the cape must hang clear of it
    let back = pts[(n - 1) >> 1][2];
    for (let yy = J.spine1[1]; yy < y; yy += U(0.03)) for (const x of [0, -U(0.07), U(0.07)]) {
      back = Math.min(back, backAt(x, yy) - U(0.012));
    }
    // the mantle the cape hangs from: a yoke of the same cloth across the shoulder blades, up under the gorget,
    // and a gilt clasp at each corner
    {
      const hw = U(c.w ?? 0.34) * 0.5 + U(0.012);
      const mask = M.andS(U(0.006), M.slab(-1, J.neck[1] - U(0.012)), (x, yy, z) => (y - Math.abs(x) * 0.3 - U(0.03)) - yy, (x) => Math.abs(x) - hw, M.half([0, 0, 1], [0, 0, J.chest[2] - U(0.03)]),
        // clear of the armholes, whose rolled rims would otherwise cut through the cloth
        M.not(M.ball(add3(J.upperR, [U(0.01), -U(0.01), 0]), U(0.104))), M.not(M.ball(add3(J.upperL, [-U(0.01), -U(0.01), 0]), U(0.104))));
      plate('yoke', { off: 0.0135, thick: 0.004, mask, m: 'cloth', flare: 0.002, flareW: 0.02, cover: false, below: ['gorget', 'pauldronR', 'pauldronL'], bones: ['chest', 'spine2'], box: [-hw - U(0.03), y - U(0.12), -U(0.24), hw + U(0.03), J.neck[1] + U(0.02), J.chest[2]] });
      const cg = new THREE.Group();
      for (const i of [0, n - 1]) {
        const q = pts[i], cl = new THREE.Mesh(new THREE.SphereGeometry(U(0.017), 16, 10), mat.gilt);
        cl.scale.set(1, 1, 0.45); cl.position.set(q[0] - J.chest[0], q[1] - J.chest[1] + U(0.004), q[2] - J.chest[2] - U(0.004)); cg.add(cl);
        const st = new THREE.Mesh(new THREE.SphereGeometry(U(0.0075), 10, 8), mat.steel); st.position.copy(cl.position); st.position.z -= U(0.007); cg.add(st);
      }
      attached.push({ bone: 'chest', obj: cg });
    }
    cape = { top: pts, len: U(c.len ?? 0.62), flare: c.flare ?? 1.35, color: c.color, hem: c.hem, lining: c.lining, bone: 'chest', back };
  }
  return { pieces, covers, attached, sockets, tucks, ram, cape, solid };
}

// ---------------------------------------------------------------------------------------- blade
function buildSword(o, u, mat) {
  const L = (o.len ?? 0.82) * u, W = (o.width ?? 0.026) * u * 1.08, T = 0.0075 * u;
  const group = new THREE.Group();
  // blade: diamond section with a fuller, tapering to the point; flat-shaded so the bevels catch light
  const seg = 24, P = [], idx = [];
  const sect = (w, t, f) => [[w, 0], [w * 0.55, t * 0.55], [w * 0.22, t * 0.25 * f + t * (1 - f)], [-w * 0.22, t * 0.25 * f + t * (1 - f)], [-w * 0.55, t * 0.55], [-w, 0],
    [-w * 0.55, -t * 0.55], [-w * 0.22, -(t * 0.25 * f + t * (1 - f))], [w * 0.22, -(t * 0.25 * f + t * (1 - f))], [w * 0.55, -t * 0.55]];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, z = 0.11 * u + t * L;
    let w = W * (1 - t * 0.28);
    if (t > 0.86) w *= Math.max(0.02, 1 - (t - 0.86) / 0.14) ** 0.8;
    const fuller = t < 0.72 ? 1 : Math.max(0, 1 - (t - 0.72) / 0.1);
    const S = sect(w, T * (1 - t * 0.3), fuller);
    if (o.hook && t > 1 - o.hook) {
      // the bank hook: the blade's last hand reforged into a seat hook, curling back toward the edge
      const Lh = o.hook * L, th = 2.5, r = Lh / th, a0 = (t - (1 - o.hook)) * L, ph = a0 / r, z0 = 0.11 * u + (1 - o.hook) * L;
      const cx = r - r * Math.cos(ph), cz = z0 + r * Math.sin(ph);
      for (const [x, y] of S) P.push(cx + x * Math.cos(ph), y, cz - x * Math.sin(ph));
    } else for (const [x, y] of S) P.push(x, y, z);
  }
  const nS = 10;
  for (let i = 0; i < seg; i++) for (let j = 0; j < nS; j++) {
    const a = i * nS + j, b = i * nS + (j + 1) % nS, c = (i + 1) * nS + j, d = (i + 1) * nS + (j + 1) % nS;
    idx.push(a, c, b, b, c, d);
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(idx);
  g = g.toNonIndexed(); g.computeVertexNormals();
  const steel = mat.steel;
  const blade = new THREE.Mesh(g, steel); group.add(blade);
  // the hilt: quillons that curve toward the blade and end in finials, an écusson at the cross, a
  // wire-bound grip between two collars, and a wheel pommel with a gilt boss
  const gm = mat[o.guardMat || 'gilt'], G2 = (o.guard ?? 0.15) * u, zc = 0.1 * u;
  {
    const pts = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12 * 2 - 1; pts.push(new THREE.Vector3(t * G2 * 0.5, 0, zc + Math.abs(t) ** 2.2 * 0.02 * u)); }
    const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0085 * u, 8);
    // taper toward each end
    const P2 = tg.attributes.position;
    for (let i = 0; i < P2.count; i++) {
      const x = P2.getX(i), t = Math.abs(x) / (G2 * 0.5), zz = zc + Math.min(1, t) ** 2.2 * 0.02 * u, k2 = 1 - 0.35 * Math.min(1, t);
      P2.setY(i, P2.getY(i) * k2 * 0.8); P2.setZ(i, zz + (P2.getZ(i) - zz) * k2);
    }
    tg.computeVertexNormals();
    group.add(new THREE.Mesh(tg, gm));
    for (const k of [-1, 1]) {
      const fin = new THREE.Mesh(new THREE.OctahedronGeometry(0.0115 * u, 1), gm); fin.scale.set(1.25, 0.8, 1); fin.position.set(k * (G2 * 0.5 + 0.004 * u), 0, zc + 0.02 * u); group.add(fin);
    }
    // the écusson: a small shield over the cross, pointing down the blade
    const sh = new THREE.Shape(); sh.moveTo(-0.019 * u, -0.012 * u); sh.lineTo(0.019 * u, -0.012 * u); sh.lineTo(0.016 * u, 0.006 * u); sh.lineTo(0, 0.03 * u); sh.lineTo(-0.016 * u, 0.006 * u); sh.closePath();
    const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.014 * u, bevelEnabled: true, bevelThickness: 0.002 * u, bevelSize: 0.002 * u, bevelSegments: 2 });
    eg.translate(0, 0, -0.007 * u); eg.rotateX(Math.PI / 2); eg.rotateY(Math.PI);   // shape's +y runs along the blade (+z)
    const ec = new THREE.Mesh(eg, gm); ec.position.z = zc; group.add(ec);
  }
  // wrapped grip: wire-bound, swelling at the middle
  const gg = new THREE.LatheGeometry(Array.from({ length: 25 }, (_, i) => new THREE.Vector2(0.0138 * u * (1 + 0.07 * (i % 2) - 0.1 * (Math.abs(i - 12) / 12) ** 2), (i / 24 - 0.5) * 0.15 * u)), 14);
  const grip = new THREE.Mesh(gg, mat[o.gripMat || 'leather']); grip.rotation.x = Math.PI / 2; grip.position.z = 0.015 * u; group.add(grip);
  for (const z of [-0.06, 0.086]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.0155 * u, 0.0038 * u, 6, 18), gm); r.position.z = z * u; group.add(r); }
  const pom = new THREE.Mesh(new THREE.CylinderGeometry(0.024 * u, 0.024 * u, 0.014 * u, 20), gm); pom.position.z = -0.088 * u; group.add(pom);   // a wheel, its faces to the flats of the blade
  for (const k of [-1, 1]) { const bs = new THREE.Mesh(new THREE.SphereGeometry(0.013 * u, 14, 8), mat.steel); bs.scale.set(1, 0.45, 1); bs.position.set(0, k * 0.007 * u, -0.088 * u); group.add(bs); }
  const pr = new THREE.Mesh(new THREE.TorusGeometry(0.024 * u, 0.004 * u, 6, 22), gm); pr.rotation.x = Math.PI / 2; pr.position.z = -0.088 * u; group.add(pr);
  const nut = new THREE.Mesh(new THREE.SphereGeometry(0.006 * u, 8, 6), gm); nut.position.z = -0.114 * u; group.add(nut);
  const tip = new THREE.Object3D(); tip.position.z = 0.11 * u + L; group.add(tip);
  const base = new THREE.Object3D(); base.position.z = 0.14 * u; group.add(base);
  return { group, tip, base, len: L };
}

// ---------------------------------------------------------------------------------------- valve ram
// A working machine on the off forearm: a bronze cylinder on fitted straps, a piston and a ram head
// that strikes past the fist, a valve wheel, a pressure gauge with its lamp, a vent.
function buildRam(def, J, B, u, mat, s, pieces, covers) {
  const k = s === 'R' ? -1 : 1, el = J['fore' + s], wr = J['hand' + s];
  const d = norm3(sub3(wr, el)), fa = Math.hypot(...sub3(wr, el));
  let out = norm3(cross3(d, [0, 0, 1])); out = out.map(v => -v * k);
  const fw = cross3(out, d);   // right-handed frame; on the left arm this points back, so the housing is mirrored
  // fitted straps and backing plate, cut from the forearm (bronze)
  const U = (v) => v * u;
  for (const t of [0.22, 0.62]) {
    const mask = M.andS(U(0.004), M.limb(el, wr, t, t + 0.12, U(0.09)));
    const fn = shell(B, U(0.013), U(0.011), mask, U(0.003));
    pieces.push({ name: 'strap' + t, mat: 'bronze', fn, box: [...lerp3(el, wr, t + 0.06).map(v => v - U(0.09)), ...lerp3(el, wr, t + 0.06).map(v => v + U(0.09))], h: 0.0034 * u, fixed: { ['fore' + s]: 1 } });
    covers.push((x, y, z) => Math.max(mask(x, y, z), B.d(x, y, z) - U(0.018)));
  }
  {
    const mask = M.andS(U(0.006), M.limb(el, wr, 0.12, 0.86, U(0.09)), (x, y, z) => -((x - el[0]) * out[0] + (y - el[1]) * out[1] + (z - el[2]) * out[2]) + U(0.008));
    pieces.push({ name: 'ramPlate', mat: 'bronze', fn: shell(B, U(0.01), U(0.011), mask, U(0.004)), box: [...lerp3(el, wr, 0.5).map(v => v - U(0.13)), ...lerp3(el, wr, 0.5).map(v => v + U(0.13))], h: 0.0035 * u, fixed: { ['fore' + s]: 1 } });
    covers.push((x, y, z) => Math.max(mask(x, y, z), B.d(x, y, z) - U(0.016)));
  }
  // machined parts in a frame: X = out, Y = along the forearm, Z = forward
  const group = new THREE.Group();
  const basis = new THREE.Matrix4().makeBasis(new THREE.Vector3(...out), new THREE.Vector3(...d), new THREE.Vector3(...fw));
  const frame = new THREE.Group(); frame.quaternion.setFromRotationMatrix(basis); group.add(frame);
  // the group sits at the elbow, in the forearm bone's rest frame (aligned to the world)
  const R = U(0.062);
  const bronze = mat.bronze, gilt = mat.gilt, steel = mat.steel, dark = mat.dark;
  const cyl = (r0, r1, h, m, seg = 18) => new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m);
  const housing = new THREE.Group(); housing.position.set(R, 0, 0); frame.add(housing);
  if (fw[2] < 0) housing.scale.z = -1;
  const body = cyl(U(0.027), U(0.027), U(0.15), bronze); body.position.y = fa * 0.52; housing.add(body);
  for (const y of [0.3, 0.52, 0.74]) { const fl = cyl(U(0.032), U(0.032), U(0.012), bronze); fl.position.y = fa * y; housing.add(fl); }
  // bolts on the flanges
  for (const y of [0.3, 0.74]) for (let i = 0; i < 6; i++) {
    const b = cyl(U(0.004), U(0.004), U(0.016), steel, 6); const a = i / 6 * Math.PI * 2;
    b.position.set(Math.cos(a) * U(0.029), fa * y, Math.sin(a) * U(0.029)); housing.add(b);
  }
  const cap = cyl(U(0.02), U(0.03), U(0.03), bronze); cap.position.y = fa * 0.18; housing.add(cap);
  const vent = cyl(U(0.006), U(0.011), U(0.04), dark, 8); vent.position.set(U(0.012), fa * 0.15, -U(0.012)); vent.rotation.z = 0.6; housing.add(vent);
  // the gauge: brass bezel, glass, needle, and a small amber lamp (canon: lit)
  const gauge = new THREE.Group(); gauge.position.set(U(0.018), fa * 0.42, U(0.03)); gauge.rotation.x = Math.PI / 2; housing.add(gauge);
  gauge.add(cyl(U(0.016), U(0.016), U(0.008), gilt));
  const face = new THREE.Mesh(new THREE.CircleGeometry(U(0.0125), 20), new THREE.MeshStandardMaterial({ color: '#f1e6cc', roughness: 0.4 })); face.rotation.x = -Math.PI / 2; face.position.y = U(0.0045); gauge.add(face);
  const needle = new THREE.Mesh(new THREE.BoxGeometry(U(0.0015), U(0.001), U(0.011)), dark); needle.position.y = U(0.005); needle.geometry.translate(0, 0, U(0.005)); gauge.add(needle);
  const lampMat = new THREE.MeshStandardMaterial({ color: '#ffb347', emissive: new THREE.Color('#ff9a2a'), emissiveIntensity: 1.4, roughness: 0.3 });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(U(0.006), 10, 8), lampMat); lamp.position.set(-U(0.03), fa * 0.62, U(0.014)); housing.add(lamp);
  // the valve wheel on the side
  const wheel = new THREE.Group(); wheel.position.set(U(0.026), fa * 0.6, -U(0.014)); wheel.rotation.z = Math.PI / 2; housing.add(wheel);
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(U(0.019), U(0.0035), 8, 24), bronze));
  for (let i = 0; i < 4; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(U(0.038), U(0.003), U(0.004)), bronze); sp.rotation.y = i * Math.PI / 4; wheel.add(sp); }
  wheel.children.forEach(c => { if (c.geometry.type === 'TorusGeometry') c.rotation.x = Math.PI / 2; });
  const hub = cyl(U(0.006), U(0.006), U(0.008), gilt); wheel.add(hub);
  // the hose back to the upper strap
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, fa * 0.2, -U(0.02)), new THREE.Vector3(-U(0.01), fa * 0.08, -U(0.045)), new THREE.Vector3(-U(0.045), fa * 0.02, -U(0.03))]), 12, U(0.0055), 8), mat.leather);
  housing.add(hose);
  // the pressure line: a steel pipe from the cap, along the housing, into the head flange, held by two clips
  {
    const r0 = U(0.036);
    const line = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-U(0.004), fa * 0.14, U(0.02)), new THREE.Vector3(-U(0.012), fa * 0.2, r0), new THREE.Vector3(-U(0.014), fa * 0.36, r0 + U(0.002)),
      new THREE.Vector3(-U(0.014), fa * 0.62, r0 + U(0.002)), new THREE.Vector3(-U(0.01), fa * 0.72, r0), new THREE.Vector3(-U(0.004), fa * 0.77, U(0.026))]);
    housing.add(new THREE.Mesh(new THREE.TubeGeometry(line, 28, U(0.0042), 8), steel));
    for (const y of [0.36, 0.62]) { const clip = new THREE.Mesh(new THREE.BoxGeometry(U(0.014), U(0.008), U(0.012)), bronze); clip.position.set(-U(0.014), fa * y, r0 - U(0.002)); housing.add(clip); }
    // the accumulator: a small second cylinder tucked beside the first, capped in brass
    const acc = cyl(U(0.012), U(0.012), U(0.07), bronze, 12); acc.position.set(-U(0.03), fa * 0.44, -U(0.014)); housing.add(acc);
    for (const k2 of [-1, 1]) { const c2 = new THREE.Mesh(new THREE.SphereGeometry(U(0.012), 12, 8), gilt); c2.scale.y = 0.6; c2.position.set(-U(0.03), fa * 0.44 + k2 * U(0.035), -U(0.014)); housing.add(c2); }
    // rivets through the straps
    for (const y of [0.28, 0.68]) for (const zz of [-1, 1]) { const rv = new THREE.Mesh(new THREE.SphereGeometry(U(0.0038), 8, 6), steel); rv.position.set(-U(0.03), fa * y, zz * U(0.024)); housing.add(rv); }
  }
  // piston and ram head: these move
  const piston = new THREE.Group(); piston.position.y = fa * 0.78; housing.add(piston);
  const rod = cyl(U(0.01), U(0.01), U(0.09), steel); rod.position.y = U(0.045); piston.add(rod);
  const head = new THREE.Group(); head.position.y = U(0.1); piston.add(head);
  const hb = new THREE.Mesh(new THREE.CylinderGeometry(U(0.026), U(0.03), U(0.04), 8), bronze); head.add(hb);
  const face2 = new THREE.Mesh(new THREE.CylinderGeometry(U(0.031), U(0.031), U(0.008), 8), steel); face2.position.y = U(0.022); head.add(face2);
  const band = cyl(U(0.031), U(0.031), U(0.006), gilt, 8); band.position.y = -U(0.012); head.add(band);
  group.position.set(0, 0, 0);
  return { group, piston, wheel, needle, lamp, lampMat, rest: fa * 0.78, travel: U(0.075), housing, frame, out, d };
}

// ---------------------------------------------------------------------------------------- washer
function buildWasher(J, B, u, mat) {
  const U = (v) => v * u;
  const y = J.chest[1] - U(0.058);
  let z = U(0.2);
  for (let i = 0; i < 80 && B.d(0.0, y, z) > 0; i++) z -= U(0.003);
  const p = [0.012 * u, y, z + U(0.032)];
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(U(0.015), U(0.0048), 10, 26), mat.bronze);
  ring.position.set(p[0] - J.chest[0], p[1] - J.chest[1], p[2] - J.chest[2]); ring.rotation.set(-0.15, 0, 0.2); g.add(ring);
  // the cord from either side of the collar
  for (const k of [-1, 1]) {
    const a = new THREE.Vector3(k * U(0.06), J.neck[1] - U(0.02) - J.chest[1], U(0.075));
    const m = new THREE.Vector3(k * U(0.03), (y - J.chest[1]) + U(0.06), z - J.chest[2] + U(0.04));
    const b = new THREE.Vector3(p[0] - J.chest[0] + k * U(0.008), p[1] - J.chest[1] + U(0.013), p[2] - J.chest[2]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, m, b]), 10, U(0.0022), 5), mat.leather));
  }
  return g;
}
