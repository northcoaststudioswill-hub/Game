// KIP — the player character. A gangly alley-imp with floppy ears, huge
// four-fingered hands, chunky high-tops and a ratty tail.
// Built as a real skinned mesh on an articulated skeleton, with procedural
// clips blended by weight, then secondary springs and squash/stretch on top.
import THREE from './three.js';
import { bakeGroup } from './builder.js';
import { toon, outline } from './materials.js';
import { clamp, lerp, smooth, damp, Spring } from './util.js';
import { crownMesh } from './cast.js';

const PAL = {
  fur: new THREE.Color(0x6b4b8f), furDark: new THREE.Color(0x4a3366), cream: new THREE.Color(0xf3dfb8),
  hoodie: new THREE.Color(0xf29d2a), hoodieDark: new THREE.Color(0xc76d1a), shorts: new THREE.Color(0x2e7d8c),
  sock: new THREE.Color(0xf4f1ea), sockStripe: new THREE.Color(0xe0404a), earIn: new THREE.Color(0xff8fa3),
};
const NAME_AT = { bone: 'chest', r: 0.208, y: 0.0, z: 0.0 }; // the knitted name, front and back
export const HOODIES = [0xf29d2a, 0x3ad1a0, 0xe0404a, 0x4a7df2, 0xf2e13a, 0x1d1b22, 0xd9a520, 0xff4fa3]; // [6] gold, from City Goals; [7] Nana's, with his name on, from the ending

// ---------- skinned tube generator ----------
function skinnedTube({ pts, bones, radius, color, radial = 12, perUnit = 40, ref = new THREE.Vector3(0, 0, 1), blend = 0.06, capA = 1, capB = 1 }) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const L = cum[cum.length - 1];
  const r0 = radius(0)[0], r1 = radius(1)[0];
  const sA = -r0 * capA, sB = L + r1 * capB;
  const rings = Math.max(6, Math.ceil((sB - sA) * perUnit));
  const pos = [], nor = [], col = [], si = [], sw = [], idx = [];
  const tan = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(), c = new THREE.Vector3(), v = new THREE.Vector3();
  const segDir = (i) => pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.min(i, pts.length - 2)]).normalize();
  for (let k = 0; k <= rings; k++) {
    const s = sA + (sB - sA) * (k / rings);
    let seg = 0;
    while (seg < pts.length - 2 && s > cum[seg + 1]) seg++;
    const sc = clamp(s, 0, L);
    const t = L > 0 ? sc / L : 0;
    // centre + tangent
    const segLen = cum[seg + 1] - cum[seg];
    const f = clamp((sc - cum[seg]) / segLen, 0, 1);
    c.copy(pts[seg]).lerp(pts[seg + 1], f);
    tan.copy(segDir(seg));
    // smooth tangent across joints
    if (seg > 0 && sc - cum[seg] < blend) tan.lerp(segDir(seg - 1), 0.5 * (1 - (sc - cum[seg]) / blend)).normalize();
    if (seg < pts.length - 2 && cum[seg + 1] - sc < blend) tan.lerp(segDir(seg + 1), 0.5 * (1 - (cum[seg + 1] - sc) / blend)).normalize();
    let rMul = 1;
    if (s < 0) { c.addScaledVector(tan, s); rMul = Math.sqrt(Math.max(0, 1 - (s / sA) ** 2)); }
    if (s > L) { c.addScaledVector(tan, s - L); rMul = Math.sqrt(Math.max(0, 1 - ((s - L) / (sB - L)) ** 2)); }
    side.crossVectors(tan, ref); if (side.lengthSq() < 1e-4) side.set(1, 0, 0); side.normalize();
    up.crossVectors(side, tan).normalize();
    const [rx, rz] = radius(t);
    // skin weights
    let b0 = bones[Math.min(seg, bones.length - 1)], b1 = b0, w1 = 0;
    if (seg > 0 && sc - cum[seg] < blend) { b1 = bones[seg - 1]; w1 = 0.5 * (1 - (sc - cum[seg]) / blend); }
    else if (seg < bones.length - 1 && cum[seg + 1] - sc < blend) { b1 = bones[seg + 1]; w1 = 0.5 * (1 - (cum[seg + 1] - sc) / blend); }
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      v.copy(c).addScaledVector(side, ca * rx * rMul).addScaledVector(up, sa * rz * rMul);
      pos.push(v.x, v.y, v.z);
      const n = side.clone().multiplyScalar(ca * rz).addScaledVector(up, sa * rx);
      if (rMul < 0.999) n.normalize().multiplyScalar(rMul).addScaledVector(tan, (s < 0 ? -1 : 1) * Math.sqrt(1 - rMul * rMul));
      n.normalize(); nor.push(n.x, n.y, n.z);
      const cc = color(t, a, n); col.push(cc.r, cc.g, cc.b);
      si.push(b0, b1, 0, 0); sw.push(1 - w1, w1, 0, 0);
    }
  }
  for (let k = 0; k < rings; k++) for (let j = 0; j < radial; j++) {
    const a = k * (radial + 1) + j, b = a + radial + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.setIndex(idx);
  return g;
}

function blob(r, sx = 1, sy = 1, sz = 1, seg = 18) {
  const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75));
  g.scale(sx, sy, sz);
  return g;
}

// ---------- shoe: extruded side profile, chunky high-top ----------
function shoeGeometry() {
  const s = new THREE.Shape();
  // profile in (z forward, y up); heel at z=-0.1
  s.moveTo(-0.1, 0.0);
  s.lineTo(0.2, 0.0);
  s.quadraticCurveTo(0.29, 0.0, 0.29, 0.07);
  s.quadraticCurveTo(0.28, 0.13, 0.16, 0.14);
  s.lineTo(0.06, 0.17);
  s.lineTo(0.04, 0.26);
  s.quadraticCurveTo(-0.05, 0.3, -0.11, 0.25);
  s.quadraticCurveTo(-0.14, 0.1, -0.1, 0.0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.13, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -0.065);
  // shape is in XY plane: x=forward. rotate so x->z
  g.rotateY(-Math.PI / 2);
  return g;
}
function soleGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.13, 0); s.lineTo(0.23, 0); s.quadraticCurveTo(0.33, 0, 0.32, 0.05); s.lineTo(-0.14, 0.05); s.quadraticCurveTo(-0.15, 0, -0.13, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.17, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2 });
  g.translate(0, -0.015, -0.085);
  g.rotateY(-Math.PI / 2);
  return g;
}

// rigid parts skinned to bones: each part's geometry is in its bone's frame (bind pose); a part with a toe
// bone blends from bone to toe by w(v) of the bone-frame vertex. One mesh, one draw, for all of them.
function skinnedParts(parts, bi) {
  const pos = [], nor = [], col = [], si = [], sw = [], idx = [], ranges = {};
  const v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const pt of parts) {
    const g = pt.geo, M = pt.bone.matrixWorld, P = g.attributes.position, N = g.attributes.normal, base = pos.length / 3;
    nm.getNormalMatrix(M);
    const b0 = bi(pt.bone.name), b1 = pt.toe ? bi(pt.toe.name) : b0;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); const w = pt.toe ? pt.w(v) : 0;
      v.applyMatrix4(M); pos.push(v.x, v.y, v.z);
      n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(n.x, n.y, n.z);
      col.push(pt.color.r, pt.color.g, pt.color.b); si.push(b0, b1, 0, 0); sw.push(1 - w, w, 0, 0);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(base + g.index.getX(i)); else for (let i = 0; i < P.count; i++) idx.push(base + i);
    if (pt.tag) { const r = ranges[pt.tag] || (ranges[pt.tag] = [base, base]); r[1] = pos.length / 3; }
  }
  const g = new THREE.BufferGeometry(); g.userData.ranges = ranges;
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.setIndex(idx);
  return g;
}

// ---------- channels ----------
const BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'shoulderL', 'shoulderR', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR',
  'thighL', 'thighR', 'shinL', 'shinR', 'footL', 'footR', 'toeL', 'toeR', 'tail1', 'tail2', 'tail3', 'tail4', 'earL1', 'earL2', 'earL3', 'earR1', 'earR2', 'earR3', 'tuft'];
// hand shape per hand: curl (all fingers, 0 open .. 1 fist), thumb (+ tucked in, - out), point (the index
// finger straightens while the rest close), spread (fingers fan apart); see Pose.hand for named shapes
const SCALARS = ['hipY', 'hipZ', 'curlL', 'curlR', 'thumbL', 'thumbR', 'pointL', 'pointR', 'spreadL', 'spreadR', 'mouth', 'smile', 'brow', 'lid', 'bodyX', 'bodyZ', 'bodyY'];
const CH = {}; let nch = 0;
for (const b of BONES) { CH[b] = nch; nch += 3; }
for (const s of SCALARS) CH[s] = nch++;
const NCH = nch;

class Pose {
  constructor() { this.a = new Float32Array(NCH); }
  clear() { this.a.fill(0); return this; }
  set(b, x = 0, y = 0, z = 0) { const i = CH[b]; this.a[i] = x; this.a[i + 1] = y; this.a[i + 2] = z; return this; }
  add(b, x = 0, y = 0, z = 0) { const i = CH[b]; this.a[i] += x; this.a[i + 1] += y; this.a[i + 2] += z; return this; }
  mix(b, x = 0, y = 0, z = 0, w = 1) { const i = CH[b], a = this.a; a[i] += (x - a[i]) * w; a[i + 1] += (y - a[i + 1]) * w; a[i + 2] += (z - a[i + 2]) * w; return this; } // blend toward a target
  sym(b, x = 0, y = 0, z = 0) { this.set(b + 'L', x, y, z); this.set(b + 'R', x, -y, -z); return this; }
  addSym(b, x = 0, y = 0, z = 0) { this.add(b + 'L', x, y, z); this.add(b + 'R', x, -y, -z); return this; }
  s(name, v) { this.a[CH[name]] = v; return this; }
  g(name) { return this.a[CH[name]]; }
  // a named hand shape on hand s ('L', 'R' or 'B' for both), blended in by w
  hand(s, shape, w = 1) {
    const h = HAND[shape]; if (!h) return this;
    for (const x of s === 'B' ? ['L', 'R'] : [s]) for (let i = 0; i < 4; i++) { const k = HANDCH[i] + x; this.a[CH[k]] += (h[i] - this.a[CH[k]]) * w; }
    return this;
  }
}
// [curl, thumb, point, spread]
const HANDCH = ['curl', 'thumb', 'point', 'spread'];
const HAND = {
  relaxed: [0.25, 0, 0, 0.1], open: [-0.05, -0.45, 0, 0.75], flat: [-0.1, -0.15, 0, 0.1], fist: [1, 0.45, 0, 0],
  grip: [0.72, 0.5, 0, 0], cup: [0.18, -0.25, 0, 0.6], point: [1, 0.35, 1, 0], thumbsUp: [1, -0.9, 0, 0], loose: [0.55, 0.15, 0, 0.05], claw: [0.45, -0.2, 0, 0.8],
};

// ---------- clips: functions (pose, t, ctx) ----------
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const ease3 = (x) => x * x * (3 - 2 * x);
// grab hand targets, root-local, y over the grabbed deck (body faces -x: toe side is -x, the nose is +z)
const GRAB_HAND = {
  Indy: { s: 'R', x: -0.13, y: -0.03, z: -0.02 }, Melon: { s: 'L', x: 0.13, y: -0.03, z: 0.04 },
  Stalefish: { s: 'R', x: 0.13, y: -0.03, z: -0.12 }, Nosegrab: { s: 'L', x: 0, y: 0, z: 0.34 }, Tailgrab: { s: 'R', x: 0, y: 0, z: -0.35 },
};
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _t = new THREE.Vector3(), _h = new THREE.Vector3(), _f = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _X = new THREE.Vector3(1, 0, 0);
const _Y = new THREE.Vector3(0, 1, 0), _eu = new THREE.Euler(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _qc = new THREE.Quaternion(), _qd = new THREE.Quaternion(), _qe = new THREE.Quaternion(), _qf = new THREE.Quaternion();
function basePose(p) {
  p.sym('arm', 0.1, 0, -0.25).sym('fore', -0.35, 0, 0).sym('thigh', 0, 0, 0.03).s('smile', 0.4).s('lid', 0);
  return p;
}
// one push stroke, u in 0..1: contact (foot on the ground sliding back) for u < CONTACT, then the foot lifts
// and swings forward to plant again. Returns the back foot's path in root space (z forward, x toe side
// negative), plus load (0..1, weight on the stroke) and swing (-1 back .. 1 forward) for the arms.
// the shoe's sole sits SOLE below the ankle (foot bone); the deck top sits DECK above the unlifted board root
export const SOLE = 0.12;
const DECK = 0.004, DECK_BOARD = 0.026; // DECK_BOARD: the deck top in the board's own frame
const _pu = new THREE.Vector3(), _pq = new THREE.Quaternion();
export const CONTACT = 0.45;
// the pushing foot plants beside the deck, clear of it: the deck is 18 cm either side of centre, a shoe 10 cm
const PUSH_X = -0.35;
function pushStroke(u, len = 0.6) {
  const z0 = 0.22, z1 = z0 - len;
  if (u < CONTACT) { const k = u / CONTACT; return { x: PUSH_X, z: lerp(z0, z1, smooth(k)), lift: 0, load: Math.sin(k * PI), swing: -1 + 2 * (1 - k) }; }
  const k = (u - CONTACT) / (1 - CONTACT), e = smooth(k);
  return { x: PUSH_X - Math.sin(k * PI) * 0.04, z: lerp(z1, z0, e), lift: Math.sin(k * PI) * 0.17, load: 0, swing: -1 + 2 * e };
}
// ---------- GOT NEXT poses on Kip (js/gnpose.js, js/hoops.js) ----------
// A GOT NEXT pose is XYZ Euler angles per joint on a rig whose limbs hang straight down from each joint. Kip's
// arm chain hangs 45 degrees out from the shoulder (the bind pose), so an arm joint's rotation is carried into
// that frame: upper arm q·Rz(θ), forearm and hand Rz(-θ)·q·Rz(θ). Legs and trunk line up as they are.
const GN_TH = { L: -PI / 4, R: PI / 4 };
const _gzq = { L: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), GN_TH.L), R: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), GN_TH.R) };
const _gzi = { L: _gzq.L.clone().invert(), R: _gzq.R.clone().invert() };
const _gq = new THREE.Quaternion(), _ge = new THREE.Euler(), _gk = new THREE.Euler(0, 0, 0, 'YXZ');
function gnSet(p, bone, v, pre, post) {
  if (!v) return;
  _gq.setFromEuler(_ge.set(v[0], v[1], v[2], 'XYZ'));
  if (pre) _gq.premultiply(pre);
  if (post) _gq.multiply(post);
  _gk.setFromQuaternion(_gq, 'YXZ'); p.set(bone, _gk.x, _gk.y, _gk.z);
}
export const GN_HIP = 0.62; // GOT NEXT's hip drops are metres on a 2 m baller: Kip's legs are about 0.6 of that

const BT = { twist: 1 }; // board-talk upper-body turn
// idle fidgets (scheduled in js/player.js): an overlay on the idle pose, weighted by c.fidW (eased in and out).
// On the board only the upper body joins in (the feet are planted on the deck).
function fidget(p, t, c, board) {
  const w = c.fidW || 0; if (w < 0.002 || !c.fid) return;
  const u = c.fidU || 0, k = c.fid;
  if (k === 'look') { // a slow look one way, then the other
    p.add('head', -0.06 * w, Math.sin(u * PI * 2) * 0.75 * w, 0).add('chest', 0, Math.sin(u * PI * 2) * 0.15 * w, 0);
  } else if (k === 'stretch') { // arms up overhead, lean back, eyes half shut
    p.mix('armL', -0.3, 0, 2.6, w).mix('armR', -0.3, 0, -2.6, w).mix('foreL', -0.1, 0, 0, w).mix('foreR', -0.1, 0, 0, w);
    p.add('spine', -0.18 * w).add('chest', -0.12 * w).add('head', -0.3 * w); p.s('lid', 0.5 * w).s('mouth', 0.35 * w).hand('B', 'open', w);
  } else if (k === 'moxie') { // checks on Moxie: looks down to the side, a little wave
    p.add('head', 0.45 * w, 0.55 * w, 0.15 * w).mix('armR', -0.5, 0, -1.3 + Math.sin(t * 11) * 0.25, w).mix('foreR', -0.8, 0, 0, w).hand('R', 'open', w); p.s('smile', 0.6 + 0.4 * w);
  } else if (k === 'ear') { // a quick scratch behind the ear
    p.mix('armR', -1.0, 0.6, -2.1, w).mix('foreR', -2.1 + Math.sin(t * 26) * 0.18 * w, 0, 0, w).add('head', 0, 0, 0.22 * w).hand('R', 'claw', w); p.s('lid', 0.4 * w).s('curlR', p.g('curlR') + Math.sin(t * 26) * 0.25 * w); // the fingers scratch
  } else if (k === 'band') { // both hands up to straighten the headband
    p.mix('armL', -1.4, 0, 1.45, w).mix('armR', -1.4, 0, -1.45, w).mix('foreL', -1.8, 0, 0, w).mix('foreR', -1.8, 0, 0, w).add('head', -0.1 * w).hand('B', 'grip', w); // pinching the band
  } else if (k === 'yawn' && !board) { // head back, mouth wide, a hand over it
    const y = Math.sin(clamp(u * 1.4, 0, 1) * PI);
    p.add('head', -0.35 * w).add('spine', -0.15 * w).mix('armR', -1.2, 1.2, 0.8, w).mix('foreR', -2.2, 0, 0, w).hand('R', 'flat', w); // hand over the mouth (searched: 0.11 m from it)
    p.s('mouth', Math.max(0, y) * w).s('lid', 0.8 * w);
  }
}
const CLIPS = {
  // ctx.gn: a GOT NEXT pose (js/gnpose.js), set every frame by js/hoops.js
  hoop(p, t, c) {
    const g = c.gn; if (!g) { CLIPS.idle(p, t, c); return; }
    for (const k of ['hips', 'spine', 'chest', 'neck', 'head']) gnSet(p, k, g[k]);
    for (const s of ['L', 'R']) {
      p.set('arm' + s, 0, 0, 0); gnSet(p, 'arm' + s, g['sh' + s] || [0, 0, 0], null, _gzq[s]);
      gnSet(p, 'fore' + s, g['el' + s], _gzi[s], _gzq[s]); gnSet(p, 'hand' + s, g['wr' + s], _gzi[s], _gzq[s]);
      gnSet(p, 'thigh' + s, g['hp' + s]); gnSet(p, 'shin' + s, g['kn' + s]); gnSet(p, 'foot' + s, g['an' + s]);
    }
    p.s('hipY', (g.y || 0) * GN_HIP);
    p.set('tail1', -0.15 + sin(t * 1.3) * 0.1, sin(t * 0.9) * 0.35).set('tail2', 0.15, sin(t * 0.9 - 0.7) * 0.35).set('tail3', 0.25, sin(t * 0.9 - 1.4) * 0.45);
    // a hand on the ball cradles it, fingers spread round it, thumb out (js/hoops.js sets curl 0.25 then)
    for (const s of ['L', 'R']) { const cu = c['curl' + s] ?? 0.35, on = cu < 0.3 ? 1 : 0; p.s('curl' + s, cu).s('spread' + s, 0.1 + on * 0.65).s('thumb' + s, -0.35 * on); }
    // a named shape from js/hoops.js (celebrations, the follow-through, hanging on the rim, a catch)
    const hsh = c.hshape; if (hsh) for (const s of ['L', 'R']) if (hsh[s]) p.hand(s, hsh[s]);
    p.s('smile', c.smile ?? 0.6).s('mouth', c.mouth || 0).s('brow', c.brow || 0);
  },
  idle(p, t, c) {
    basePose(p);
    const b = sin(t * 2.2);
    p.set('spine', 0.04 + b * 0.02).set('chest', 0.03 + b * 0.025).set('head', -0.05 - b * 0.03, sin(t * 0.5) * 0.35 * smooth(clamp(sin(t * 0.31) * 2, 0, 1)), sin(t * 0.7) * 0.06);
    p.sym('arm', 0.05, 0, -0.3 - b * 0.04).sym('fore', -0.4 - b * 0.05);
    p.s('hipY', -0.015 + b * 0.008).sym('thigh', -0.05, 0, 0.06).sym('shin', 0.1).sym('foot', -0.05);
    // weight shift: every few seconds he settles onto one leg, the hips tilt, the other knee relaxes and its
    // heel comes up (the toes stay flat: Kip.toeIK), the chest counters; then over to the other side
    const ws = clamp(sin(t * 0.37 + 0.6) * 1.7, -1, 1), wa = Math.abs(ws), free = ws > 0 ? 'R' : 'L';
    p.add('hips', 0, 0, 0.07 * ws).add('thighL', 0, 0, -0.07 * ws).add('thighR', 0, 0, -0.07 * ws).add('chest', 0, 0, -0.05 * ws).add('head', 0, 0, 0.03 * ws);
    p.add('thigh' + free, -0.1 * wa).add('shin' + free, 0.28 * wa).add('foot' + free, 0.14 * wa).s('hipY', p.g('hipY') - 0.012 * wa);
    // a glance at someone nearby (or the camera): head, neck and chest turn toward them (js/player.js picks)
    const lw = c.lookW || 0;
    if (lw > 0.001) { const ly = clamp(c.lookY || 0, -1.4, 1.4), lx = clamp(c.lookX || 0, -0.5, 0.5); p.add('head', lx * 0.7 * lw, ly * 0.55 * lw, 0).add('neck', 0, ly * 0.15 * lw, 0).add('chest', 0, ly * 0.2 * lw, 0); }
    p.set('tail1', -0.2 + sin(t * 1.3) * 0.1, sin(t * 0.9) * 0.4).set('tail2', 0.2, sin(t * 0.9 - 0.7) * 0.4).set('tail3', 0.3, sin(t * 0.9 - 1.4) * 0.5);
    // relaxed hands, the fingers idly flexing out of step with each other
    p.hand('B', 'relaxed').s('curlL', 0.22 + sin(t * 0.83) * 0.07).s('curlR', 0.24 + sin(t * 0.67 + 2) * 0.07).s('smile', 0.6);
    fidget(p, t, c, false);
  },
  run(p, t, c) {
    basePose(p);
    const ph = c.phase, k = clamp(c.speed / 7.5, 0, 1.6), sp = smooth(clamp(c.speed / 3, 0, 1));
    const s1 = sin(ph), c1 = cos(ph), s2 = sin(ph * 2);
    const stride = lerp(0.35, 0.85, clamp(k, 0, 1)) + (k > 1 ? (k - 1) * 0.25 : 0);
    // legs: L leads at ph=0
    p.set('thighL', -s1 * stride, 0, 0.04).set('thighR', s1 * stride, 0, -0.04);
    p.set('shinL', 0.25 + Math.max(0, c1) * stride * 1.6).set('shinR', 0.25 + Math.max(0, -c1) * stride * 1.6);
    // the swinging foot lifts its toes as the knee folds (it used to come through pointed down, toe first
    // into the ground); the stance foot keeps its roll (heel strike to toe-off: Kip.toeIK bends the toes)
    p.set('footL', -0.1 + s1 * 0.3 * k - Math.max(0, c1) * stride * 0.75).set('footR', -0.1 - s1 * 0.3 * k - Math.max(0, -c1) * stride * 0.75);
    p.s('hipY', (-0.02 - Math.abs(s2) * 0.05 * k) * sp).s('hipZ', 0.02 * k);
    p.set('hips', 0.08 * k, s1 * 0.25 * sp, 0).set('spine', 0.12 * k, -s1 * 0.15 * sp).set('chest', 0.1 * k + s2 * 0.03, -s1 * 0.18 * sp);
    p.set('head', -0.2 * k, s1 * 0.12 * sp).set('neck', -0.05 * k);
    // arms counter swing, big cartoon pumping
    p.set('armL', s1 * stride * 1.1, 0, -0.35).set('armR', -s1 * stride * 1.1, 0, 0.35);
    p.set('foreL', -0.6 - Math.max(0, s1) * 0.7 * k).set('foreR', -0.6 - Math.max(0, -s1) * 0.7 * k);
    p.set('tail1', -0.1 + s2 * 0.05, -s1 * 0.4).set('tail2', -0.3 * k, -s1 * 0.4).set('tail3', -0.2 * k, -s1 * 0.5);
    p.hand('B', 'loose').hand('B', 'fist', clamp(k - 0.6, 0, 0.6)).s('smile', 0.5 + k * 0.3).s('mouth', k > 1 ? 0.3 : 0);
  },
  jump(p, t, c) {
    basePose(p);
    const up = clamp(c.vy / 9, -1, 1);
    p.set('thighL', -0.9, 0, 0.1).set('shinL', 1.4).set('thighR', 0.2, 0, -0.1).set('shinR', 0.5);
    p.set('armL', -0.3 * up - 0.2, 0, 1.1 + up * 0.5).set('armR', -0.2 + 0.3 * up, 0, -1.4 - up * 0.3).sym('fore', -0.4);
    p.set('spine', -0.1 * up).set('chest', -0.1).set('head', -0.25 * up);
    p.set('tail1', 0.5 * up, 0).set('tail2', 0.3).set('tail3', 0.3);
    p.s('mouth', 0.5 + up * 0.3).s('smile', 0.8).hand('B', 'open', 0.7);
  },
  fall(p, t, c) {
    basePose(p);
    const f = sin(t * 14);
    p.set('thighL', -0.5 + f * 0.2, 0, 0.15).set('shinL', 0.8).set('thighR', -0.2 - f * 0.2, 0, -0.15).set('shinR', 0.6);
    p.set('armL', -0.4 + f * 0.25, 0, 1.6).set('armR', -0.4 - f * 0.25, 0, -1.6).sym('fore', -0.3 + f * 0.2);
    p.set('head', 0.15).set('chest', -0.1).s('mouth', 0.6).s('brow', 0.6).s('smile', -0.2);
    p.set('tail1', 0.8, f * 0.3).set('tail2', 0.4).set('tail3', 0.4).hand('B', 'claw').s('curlL', 0.3 + f * 0.25).s('curlR', 0.3 - f * 0.25);
  },
  // skating: sideways stance; ctx.crouch (0..1), ctx.push (0..1 cycle), ctx.lean
  skate(p, t, c) {
    basePose(p);
    const cr = c.crouch;
    p.s('bodyY', -PI / 2);
    p.set('hips', 0, 0.1, 0).set('spine', 0.25 + cr * 0.3, 0.15).set('chest', 0.15, 0.25).set('neck', 0, -0.35).set('head', -0.1, -0.85);
    // legs straddle: R foot is the front foot (towards travel)
    p.set('thighL', -0.15 - cr * 0.6, 0, 0.45).set('thighR', -0.15 - cr * 0.6, 0, -0.45);
    p.sym('shin', 0.3 + cr * 1.1).sym('foot', -0.2 + cr * 0.4, 0, -0.35);
    p.s('hipY', -0.08 - cr * 0.18);
    // arms hang loose and sway when cruising; they come up as Kip crouches or carves
    const sw = sin(t * 1.7) * 0.06, ln = c.lean || 0;
    p.set('armL', 0.2 + sw, 0, -0.12 + cr * 0.7 + Math.max(0, ln) * 0.7).set('armR', -0.25 - sw, 0, 0.05 - cr * 0.7 - Math.max(0, -ln) * 0.7).sym('fore', -0.5 - cr * 0.3);
    // carve: lean the upper body into the turn (heelside / toeside)
    if (ln) p.add('spine', 0, 0, ln * 0.25).add('chest', ln * 0.12, 0, ln * 0.1);
    // ollie pop: back (L) leg snaps straight on the tail, front (R) knee tucks to slide up the board
    const po = c.pop || 0;
    if (po > 0.001) {
      p.add('thighL', 0.35 * po).add('shinL', -0.3 * po).add('thighR', -0.7 * po).add('shinR', 1.0 * po);
      p.add('armL', 0, 0, 0.9 * po).add('armR', 0, 0, -0.9 * po);
    }
    // landing absorb: both knees bend deeper for a moment
    const ab = c.absorb || 0;
    if (ab > 0.001) { p.add('thighL', -0.45 * ab).add('thighR', -0.45 * ab).add('shinL', 0.8 * ab).add('shinR', 0.8 * ab).add('spine', 0.2 * ab); p.a[CH.hipY] -= 0.1 * ab; }
    if (c.push > 0.001) { // push stroke: posture only here; the feet are placed by leg IK (Character.pushIK)
      const w = Math.min(1, c.push), u = c.pushU || 0, st = pushStroke(u);
      // turn the hips and shoulders toward travel, front knee takes the weight, lean into the stroke
      p.s('bodyY', -PI / 2 + 1.15 * w);
      p.add('head', -0.2 * w, 0.3 * w, 0).add('neck', -0.1 * w, 0.1 * w, 0);
      p.add('spine', (-0.12 + 0.1 * st.load) * w, 0, 0).add('chest', -0.1 * w, 0, 0);
      p.a[CH.hipY] -= (0.19 + 0.07 * st.load) * w; // the front knee bends so the pushing foot reaches the ground
      // arms counter-swing with the pushing leg
      const sw = st.swing;
      p.add('armL', -0.45 * sw * w, 0, -0.35 * w).add('armR', 0.45 * sw * w, 0, 0.35 * w).add('foreL', -0.3 * w).add('foreR', -0.3 * w);
    }
    p.set('tail1', 0.2, 0.6).set('tail2', 0.2, 0.3).set('tail3', 0.3);
    p.hand('B', 'relaxed').s('spreadL', 0.3).s('spreadR', 0.3).s('smile', 0.9); // balancing: fingers a little splayed
    const spd = c.speed || 0, air = c.air || 0;
    // carving: the head leads into the turn
    if (ln) p.add('head', 0, -ln * 0.28, 0).add('neck', 0, -ln * 0.1, 0); // (measured: + lean turns toward lower yaw)
    // in the air: chin up on the way up, then the arms go out and up to balance, the head
    // tips down to spot the landing and the fingers open
    if (air > 0.001) {
      const fall = clamp(-(c.vy || 0) / 6, 0, 1), rise = clamp((c.vy || 0) / 6, 0, 1);
      p.add('armL', -0.25 * air, 0, (0.35 + 0.55 * fall) * air).add('armR', -0.25 * air, 0, -(0.35 + 0.55 * fall) * air).add('foreL', 0.2 * air).add('foreR', 0.2 * air);
      p.add('head', (0.3 * fall - 0.1 * rise) * air).add('spine', 0.12 * fall * air);
      p.hand('B', 'open', 0.6 * air); // (the legs: Player's air crouch; a deeper tuck here folded the knees past their limit on banks)
    }
    // a vert air: folded up small over the board, the leading shoulder dropped into the turn, one hand down by the rail and
    // the other flung out behind, eyes on the coping he's about to land under
    const vt = c.vert || 0;
    if (vt > 0.001) {
      const u = c.vertU || 0, over = sin(PI * clamp(u, 0, 1)), w = vt, un = -air * vt, fall = clamp(-(c.vy || 0) / 6, 0, 1); // (un: take the street air's spread arms back off)
      p.add('armL', -0.25 * un, 0, (0.35 + 0.55 * fall) * un).add('armR', -0.25 * un, 0, -(0.35 + 0.55 * fall) * un);
      p.add('spine', 0.16 * over * w, 0, 0).add('chest', 0.05 * over * w, 0.25 * over * w, 0).add('hips', 0.12 * over * w);
      p.add('armR', -0.75 * over * w, 0, 0.35 * over * w).add('foreR', -0.15 * over * w).add('armL', 0.7 * over * w, 0, 0.75 * over * w).add('foreL', -0.35 * over * w);
      p.add('head', -0.05 * over * w, -0.35 * u * w, 0); p.hand('R', 'grip', over * w);
    }
    // stopped on the board: the weight rocks slowly between the feet (the feet stay planted: plantFeet)
    const still = (1 - clamp(spd / 1.5, 0, 1)) * (1 - air) * (1 - cr);
    if (still > 0.001) { const r = sin(t * 0.9) * still; p.add('hips', 0, 0, r * 0.07).add('spine', 0, 0, -r * 0.05).add('head', 0, 0, -r * 0.03).add('armL', 0, 0, r * 0.08).add('armR', 0, 0, r * 0.08); }
    // rolling on concrete: a fine buzz through the body at speed
    const vib = clamp(spd / 12, 0, 1) * (1 - air);
    if (vib > 0.01) { p.a[CH.hipY] += sin(t * 53) * sin(t * 31) * 0.005 * vib; p.add('head', sin(t * 47) * 0.012 * vib).add('foreL', sin(t * 41) * 0.03 * vib).add('foreR', sin(t * 37) * 0.03 * vib); }
    fidget(p, t, c, true); // stopped on the board: the upper body fidgets (js/player.js decides when)
  },
  // HYPE specials (board in the air): ctx.spKind = orbit | comet | varial, ctx.spT = 0..1
  special(p, t, c) {
    CLIPS.skate(p, t, { crouch: 0.9, push: 0 });
    const k = Math.sin(Math.min(1, c.spT) * Math.PI); // peaks mid-trick
    if (c.spKind === 'orbit') { // feet free, arms thrown wide while Moxie circles
      p.set('armL', -0.2, 0, 1.9 * k + 0.3).set('armR', -0.2, 0, -1.9 * k - 0.3).sym('fore', -0.1);
      p.add('thighL', -0.4 * k).add('thighR', -0.4 * k).add('shinL', 0.6 * k).add('shinR', 0.6 * k);
      p.set('head', -0.35 * k, -0.85).s('mouth', 0.9).s('smile', 1);
    } else if (c.spKind === 'comet') { // tight tuck for the flip
      p.sym('thigh', -1.5 * k - 0.3, 0, 0.25).sym('shin', 2.0 * k + 0.3).sym('arm', -0.9, 0, 0.5).sym('fore', -1.3);
      p.hand('B', 'fist').s('mouth', 0.7).s('brow', 0.6);
    } else { // varial: knees up high, one arm pointing at the sky
      p.add('thighL', -0.9 * k).add('thighR', -0.9 * k).add('shinL', 1.3 * k).add('shinR', 1.3 * k);
      p.set('armR', -0.3, 0, -2.6 * k - 0.3).set('foreR', -0.2).set('armL', 0.3, 0, 0.8).hand('R', 'fist').hand('L', 'open').s('mouth', 0.8).s('smile', 1);
    }
    p.set('tail1', 0.9 * k, 0).set('tail2', 0.4).set('tail3', 0.4);
  },
  grind(p, t, c) {
    CLIPS.skate(p, t, { crouch: 0.55, push: 0 });
    const b = c.balance;
    p.set('armL', 0.2, 0, 1.3 + b * 0.6).set('armR', -0.2, 0, -1.3 + b * 0.6).sym('fore', -0.2);
    p.add('spine', 0, 0, b * 0.3).add('chest', 0, 0, b * 0.2);
    p.s('mouth', 0.15).s('brow', 0.4).s('smile', 0.5);
    p.hand('B', 'open', 0.7);
  },
  manual(p, t, c) {
    CLIPS.skate(p, t, { crouch: 0.3, push: 0 });
    const b = c.balance, nose = c.nose ? -1 : 1;
    p.add('spine', 0, 0, 0.25 * nose + b * 0.3).add('chest', 0, 0, 0.1 * nose);
    p.set('armL', 0.4, 0, 1.2 + b * 0.5).set('armR', -0.4, 0, -1.2 + b * 0.5);
    p.add('thighL', 0, 0, 0.2 * nose).add('thighR', 0, 0, 0.2 * nose);
    p.s('mouth', 0.2).s('brow', 0.3);
  },
  // lip stalls on a quarter pipe's coping: ctx.lipKind = axle | rock | blunt | disaster | plant
  lip(p, t, c) {
    const kind = c.lipKind, b = c.balance || 0;
    CLIPS.skate(p, t, { crouch: kind === 'plant' ? 1 : kind === 'axle' ? 0.35 : 0.55, push: 0 });
    p.set('armL', 0.2, 0, 1.1 + b * 0.6).set('armR', -0.2, 0, -1.1 + b * 0.6).sym('fore', -0.2);
    p.add('spine', 0, 0, b * 0.3);
    if (kind === 'rock') { const r = Math.sin((c.lipT || 0) * 5); p.add('spine', 0.25 * r).add('thighR', -0.3 * r); }
    else if (kind === 'blunt') { p.add('spine', -0.35).add('thighL', -0.5).add('shinL', 0.6).set('head', 0.2); }
    else if (kind === 'disaster') { p.add('thighL', -0.7).add('shinL', 1.0).add('spine', 0, 0, 0.25); }
    else if (kind === 'plant') {
      // one hand down on the coping, knees pulled up with the board
      p.set('spine', 0.9).set('chest', 0.4).set('armL', -1.9, 0, 0.3).set('foreL', 0).set('armR', 0.3, 0, -1.8);
      p.add('thighL', -1.2).add('thighR', -1.2).add('shinL', 1.2).add('shinR', 1.2).set('head', -0.5);
    }
    p.s('mouth', 0.35).s('brow', 0.4).s('smile', 0.8);
  },
  wallride(p, t, c) {
    CLIPS.skate(p, t, { crouch: 0.4, push: 0 });
    p.add('spine', 0, 0, c.side * 0.4).set('armL', -0.3, 0, 0.5 + c.side * 0.8).set('armR', -0.3, 0, -0.5 + c.side * 0.8);
    p.s('mouth', 0.6).s('smile', 1);
  },
  carry(p, t, c) {
    basePose(p);
    // Arms overhead clutching the sphere
    const run = clamp(c.speed / 7, 0, 1), ph = c.phase;
    p.sym('arm', -0.2, 0.1, 2.3).sym('fore', -0.9).sym('hand', 0.6, 0, 0);
    p.set('thighL', -sin(ph) * 0.6 * run, 0, 0.04).set('thighR', sin(ph) * 0.6 * run, 0, -0.04);
    p.set('shinL', 0.2 + Math.max(0, cos(ph)) * 1.0 * run).set('shinR', 0.2 + Math.max(0, -cos(ph)) * 1.0 * run);
    p.s('hipY', -0.04 - Math.abs(sin(ph * 2)) * 0.04 * run);
    p.set('spine', -0.1).set('chest', -0.15).set('head', -0.2);
    p.hand('B', 'claw').s('brow', 0.3).s('mouth', 0.3); // fingers spread round the ball
  },
  throw(p, t, c) {
    basePose(p);
    const k = c.throwT; // 0..1: windup then release
    const wind = k < 0.45 ? smooth(k / 0.45) : 1 - smooth((k - 0.45) / 0.55);
    p.set('armR', -2.4 * wind + 0.8 * (1 - wind) * (k > 0.45 ? 1 : 0) - 0.5, 0, -0.6).set('foreR', -0.6 * wind);
    p.set('armL', 0.6, 0, 0.9).set('spine', -0.2 * wind + 0.3 * (k > 0.45 ? 1 - wind : 0), 0.5 * wind - 0.4 * (k > 0.45 ? 1 - wind : 0));
    p.set('thighL', -0.5, 0, 0.1).set('shinL', 0.3).set('thighR', 0.3, 0, -0.1).set('shinR', 0.4);
    p.hand('R', k < 0.45 ? 'grip' : 'open').hand('L', 'open', 0.6).s('mouth', 0.7).s('smile', 0.6);
  },
  slide(p, t, c) {
    basePose(p);
    p.s('bodyX', -0.9).s('hipY', -0.35);
    p.set('thighL', -1.1, 0, 0.1).set('shinL', 0.1).set('thighR', -0.4, 0, -0.2).set('shinR', 1.6);
    p.set('armL', 0.6, 0, 0.6).set('armR', -1.2, 0, -0.6).set('head', 0.8).set('chest', 0.3);
    p.hand('B', 'open', 0.8).s('mouth', 0.8).s('smile', 1);
  },
  spin(p, t, c) {
    basePose(p);
    p.sym('arm', -0.1, 0, 1.45).sym('fore', 0).sym('thigh', -0.3, 0, 0.2).sym('shin', 0.4);
    p.hand('B', 'fist').s('mouth', 0.9).s('brow', 0.8).set('tail1', 1.2).set('tail2', 0.2);
  },
  pound(p, t, c) {
    basePose(p);
    p.sym('thigh', -1.6, 0, 0.2).sym('shin', 2.2).sym('arm', -1.2, 0, 0.6).sym('fore', -1.4).set('spine', 0.5).set('head', 0.3);
    p.hand('B', 'fist').s('mouth', 0.2).s('brow', 1).s('hipY', 0.1);
  },
  hang(p, t, c) {
    basePose(p);
    p.sym('arm', -0.25, 0, 2.75).sym('fore', -0.1).sym('thigh', -0.2, 0, 0.1).sym('shin', 0.3).set('head', -0.3); // arms straight up
    p.set('thighL', -0.2 + sin(t * 3) * 0.15).set('thighR', -0.2 - sin(t * 3) * 0.15);
    p.hand('B', 'grip').s('curlL', 0.9).s('curlR', 0.9).s('brow', 0.5);
  },
  cling(p, t, c) { // flat against a wall, Moxie squashed under both hands
    basePose(p);
    const ph = t * 7 * Math.min(1, Math.abs(c.vy) + c.speed * 0.4);
    p.set('spine', -0.15).set('head', -0.35).sym('fore', -0.45);
    p.set('armL', -0.5, 0, 2.3 + sin(ph) * 0.35).set('armR', -0.5, 0, -2.3 + sin(ph) * 0.35);
    p.set('thighL', -0.7 + sin(ph) * 0.5, 0, 0.25).set('thighR', -0.7 - sin(ph) * 0.5, 0, -0.25);
    p.set('shinL', 1.1 - sin(ph) * 0.4).set('shinR', 1.1 + sin(ph) * 0.4);
    p.hand('B', 'flat').s('spreadL', 0.5).s('spreadR', 0.5).s('hipY', -0.25).s('brow', 0.7).s('mouth', 0.3);
  },
  crystal(p, t, c) { // tiptoe on the glass gem: careful, arms out; arms up like a kite when gliding
    basePose(p);
    const g = c.glide || 0, f = c.focus || 0, wob = sin(t * 5) * 0.08 * (1 - f);
    p.sym('thigh', -0.2, 0, 0.12).sym('shin', 0.35).sym('foot', 0.25);
    p.set('armL', -0.2, 0, 1.25 + wob + g * 1.1).set('armR', -0.2, 0, -1.25 + wob - g * 1.1).sym('fore', -0.25 + g * 0.2);
    p.set('spine', 0.05 + f * 0.15).set('head', -0.1 + f * 0.2).s('hipY', -0.04);
    p.s('brow', 0.4 + f * 0.6).s('smile', 0.6 - f * 0.4).s('mouth', g * 0.7).s('lid', f * 0.35);
    p.hand('B', 'open').s('curlL', -0.05 + wob * 0.6).s('curlR', -0.05 - wob * 0.6); // fingers splayed for balance (and up on his toes: Kip.toeIK)
  },
  rubber(p, t, c) { // balancing on top of the rubber ball
    basePose(p);
    const sq = c.squash;
    p.sym('thigh', -0.3 - sq * 0.8, 0, 0.25).sym('shin', 0.5 + sq * 1.4).sym('foot', -0.2 + sq * 0.3);
    p.sym('arm', 0, 0, 1.2 + sin(t * 4) * 0.15).sym('fore', -0.3).set('spine', 0.1 + sq * 0.3).set('head', -0.15);
    p.s('hipY', -0.05 - sq * 0.22).s('smile', 1).s('mouth', 0.4).hand('B', 'open', 0.6);
  },
  heavy(p, t, c) { // log-rolling on top of the iron ball
    basePose(p);
    const ph = c.rollPhase, k = clamp(c.speed / 6, 0, 1.2);
    p.set('thighL', -0.35 - sin(ph) * 0.5 * k, 0, 0.12).set('thighR', -0.35 + sin(ph) * 0.5 * k, 0, -0.12);
    p.set('shinL', 0.6 + Math.max(0, cos(ph)) * 0.8 * k).set('shinR', 0.6 + Math.max(0, -cos(ph)) * 0.8 * k);
    p.sym('arm', -0.4, 0, 1.0).sym('fore', -0.5).set('spine', 0.35).set('head', -0.3);
    p.s('hipY', -0.12).s('brow', 0.6).s('smile', 0.7).hand('B', 'loose').s('curlL', 0.75).s('curlR', 0.75);
  },
  bail(p, t, c) {
    basePose(p);
    const f = t * 9;
    p.s('bodyX', sin(f * 0.5) * 1.5).s('bodyZ', cos(f * 0.4) * 0.8);
    p.set('armL', sin(f) * 1.2, 0, 1.5).set('armR', cos(f) * 1.2, 0, -1.5).set('thighL', sin(f + 1)).set('thighR', cos(f + 2)).sym('shin', 1);
    p.s('mouth', 1).s('brow', 1).s('smile', -1).s('lid', 0).hand('B', 'claw');
  },
  celebrate(p, t, c) {
    basePose(p);
    const b = Math.abs(sin(t * 7));
    p.set('armR', -0.3, 0, -2.6 - b * 0.3).set('foreR', -0.6 * b).set('armL', 0.2, 0, 0.4).hand('R', 'fist').hand('L', 'relaxed');
    p.s('hipY', -b * 0.06).set('head', -0.3).s('mouth', 0.9).s('smile', 1).set('tail1', -0.6, sin(t * 12) * 0.6);
  },
  talk(p, t, c) { // in a conversation: hands going on his own lines, a listening nod on everyone else's
    CLIPS.idle(p, t, c);
    const sw = c.speakW ?? c.speak ?? 0; // eased (js/player.js): the hand comes down, the nod fades in
    p.mix('armL', -0.5, 0.4, 0.4 + sin(t * 3) * 0.2, sw).mix('foreL', -1.2, 0, 0, sw).hand('L', 'open', sw * (0.75 + sin(t * 3) * 0.25)).s('mouth', c.speak ? Math.abs(sin(t * 12)) * 0.6 : 0);
    p.mix('head', -0.05 + Math.max(0, sin(t * 2.4)) * 0.12, sin(t * 0.6) * 0.15, 0.08, 1 - sw).s('smile', 0.5);
  },
  boardTalk(p, t, c) { // stood on the board in a conversation: sideways stance, but the upper body turns to whoever he's talking to
    CLIPS.skate(p, t, { ...c, crouch: 0, push: 0, pop: 0, absorb: 0, lean: 0 });
    const b = sin(t * 2.2), tw = BT.twist;
    p.add('spine', -0.15, tw * 0.3).add('chest', -0.08 + b * 0.02, tw * 0.3).set('neck', 0, tw * 0.15).set('head', -0.05, tw * 0.25 + sin(t * 0.6) * 0.08, 0.04);
    p.set('armL', 0.1, 0, -0.25 - b * 0.03).set('armR', -0.1, 0, 0.25 + b * 0.03).sym('fore', -0.35);
    // the front hand talks (a loose open-palm wave, beat with the words); between lines, a listening nod.
    // c.speakW eases 0..1 (js/player.js), so the hand comes down instead of snapping
    const sw = c.speakW ?? c.speak ?? 0, w = sin(t * 3.1);
    p.mix('armR', -0.6 - w * 0.12, 0.35, 0.55 + w * 0.15, sw).mix('foreR', -1.3 + w * 0.25, 0, 0, sw).hand('R', 'open', sw * (0.7 + w * 0.2));
    p.add('head', Math.max(0, sin(t * 2.4)) * 0.12 * (1 - sw), 0, 0);
    p.s('mouth', c.speak ? Math.abs(sin(t * 12)) * 0.6 : 0).s('smile', 0.5 + 0.1 * sw).s('brow', 0.35 * sw);
  },
  // ---- cutscene poses (js/cine.js); c.speak is 1 while Kip has the line, so his mouth moves with it
  sleep(p, t, c) { // slumped on the mattress against the billboard, snoring
    basePose(p);
    const br = sin(t * 1.6);
    p.s('hipY', -0.43).s('bodyX', -0.32).sym('thigh', -1.35, 0, 0.18).sym('shin', 1.15).sym('foot', 0.2);
    p.sym('arm', -0.35, 0, -0.05).sym('fore', -1.5).set('chest', 0.12 + br * 0.03).set('head', 0.5 + br * 0.04, 0.25, 0.15);
    p.set('tail1', 0.6, 0.6).set('tail2', 0.2, 0.5).set('tail3', 0.1, 0.4);
    p.s('lid', 1).s('smile', 0.2).s('mouth', 0.12 + br * 0.08).hand('B', 'loose').s('curlL', 0.45).s('curlR', 0.5);
  },
  startle(p, t, c) { // jolted awake: up on his toes, arms out, eyes wide
    basePose(p);
    const k = Math.min(1, t * 5), j = sin(Math.min(1, t * 3) * PI) * 0.06;
    p.s('hipY', j).sym('arm', -0.2, 0, 1.2 * k).sym('fore', -0.2).sym('thigh', -0.15, 0, 0.12).sym('shin', 0.25);
    p.set('spine', -0.15 * k).set('head', -0.25 * k, sin(t * 9) * 0.3 * (1 - k * 0.5)).set('tail1', 1.1 * k).set('tail2', 0.4).set('tail3', 0.3);
    p.s('lid', 0).s('brow', 1).s('mouth', 0.7 + c.speak * Math.abs(sin(t * 12)) * 0.3).s('smile', -0.2).hand('B', 'open').s('spreadL', 1).s('spreadR', 1); // fingers splayed wide
  },
  shrug(p, t, c) { // "me neither": hands up, head tilted
    CLIPS.idle(p, t, c);
    const k = Math.min(1, t * 4);
    p.sym('arm', -0.55 * k, 0.3, 0.75 * k).sym('fore', -1.5 * k).set('head', 0.05, 0, 0.25 * k).set('chest', -0.05);
    p.hand('B', 'open').s('smile', 0.15).s('brow', 0.3).s('mouth', c.speak * Math.abs(sin(t * 12)) * 0.55);
  },
  pet(p, t, c) { // down on one knee, one hand going back and forth over somebody's ears
    basePose(p);
    const k = Math.min(1, t * 5), w = sin(t * 9);
    p.s('hipY', -0.4 * k).set('thighL', -1.5 * k, 0, 0.1).set('shinL', 1.5 * k).set('thighR', 0.1 * k, 0, 0.1).set('shinR', 1.65 * k).set('footR', 0.5 * k);
    p.set('spine', 0.35 * k).set('chest', 0.15 * k).set('head', 0.12 * k, 0, 0.12 * k + w * 0.04).set('armR', -1.0 * k + w * 0.12, 0.25 + w * 0.12, 0).set('foreR', -0.35 * k + w * 0.12).set('armL', -0.5 * k, 0, 0.1).set('foreL', -1.0 * k);
    p.set('tail1', 0.5, sin(t * 7) * 0.5).set('tail2', 0.3, sin(t * 7 - 0.6) * 0.5).set('tail3', 0.2, sin(t * 7 - 1.2) * 0.5).hand('R', 'open').hand('L', 'loose').s('smile', 1).s('lid', 0.15).s('brow', 0.3);
  },
  read(p, t, c) { // holding a card up in both hands, head down to read it
    CLIPS.idle(p, t, c);
    p.sym('arm', -0.75, 0.2, -0.45).sym('fore', -1.1).set('head', 0.38, 0, 0).set('chest', 0.1).hand('B', 'grip');
    p.s('brow', 0.6).s('smile', 0).s('mouth', c.speak * Math.abs(sin(t * 12)) * 0.5);
  },
  point(p, t, c) { // arm out in front at whatever he's on about (the y turn brings the arm round from his side)
    CLIPS.idle(p, t, c);
    p.set('armR', -1.45, 0.7, -0.15).set('foreR', -0.1).hand('R', 'point').set('head', -0.08, -0.15);
    p.s('smile', 0.8).s('mouth', c.speak * Math.abs(sin(t * 12)) * 0.55);
  },
  wary(p, t, c) { // weight back, fists balled, chin down: he doesn't trust this
    CLIPS.idle(p, t, c);
    p.sym('arm', -0.2, 0, -0.2).sym('fore', -1.0).hand('B', 'fist').set('spine', -0.08).set('head', 0.15, 0, 0);
    p.sym('thigh', 0.1, 0, 0.12).s('hipY', -0.04).s('brow', 1).s('smile', -0.4).s('mouth', c.speak * Math.abs(sin(t * 12)) * 0.45);
    p.set('tail1', -0.4, 0).set('tail2', -0.2).set('tail3', -0.2);
  },
  say(p, t, c) { // talking, hands going
    CLIPS.idle(p, t, c);
    p.set('armL', -0.5, 0.4, 0.4 + sin(t * 3) * 0.2).set('foreL', -1.2).set('armR', -0.3, -0.3, -0.35 - sin(t * 2.3) * 0.15).set('foreR', -0.9);
    p.hand('L', 'open', 0.75 + sin(t * 3) * 0.25).hand('R', 'relaxed');
    p.s('mouth', c.speak * Math.abs(sin(t * 12)) * 0.6).s('smile', 0.7);
  },
};

// ---------- rig ----------
export class Kip {
  constructor() {
    this.root = new THREE.Group();     // world transform (feet)
    this.body = new THREE.Group();     // squash/stretch + whole-body rotations pivot around hips
    this.body.position.y = 0.6;
    this.root.add(this.body);
    this.inner = new THREE.Group(); this.inner.position.y = -0.6; this.body.add(this.inner);
    this.bones = {};
    this.time = 0;
    this.weights = { idle: 1 }; this.target = 'idle'; this.fade = 0.15;
    this.ctx = { speak: 0, speed: 0, phase: 0, vy: 0, crouch: 0, push: 0, pushPhase: 0, balance: 0, nose: false, side: 0, throwT: 0, squash: 0, rollPhase: 0 };
    this.pose = new Pose(); this.tmp = new Pose(); this.final = new Pose();
    this.overlay = new Pose();
    this.squash = new Spring(220, 13, 1);
    this.lean = 0; this.pitch = 0;
    this.ears = [new Spring(90, 6), new Spring(90, 6), new Spring(90, 6), new Spring(90, 6)];
    this.tailS = [new Spring(60, 5), new Spring(60, 5)];
    this.prevVel = new THREE.Vector3(); this.accel = new THREE.Vector3();
    this.blinkT = 2; this.expr = { mouth: 0, smile: 0, brow: 0 };
    this.grab = 0; this.grabSide = 0; this.grabKind = 'Indy'; this.ikBend = {}; this.ikHeld = {}; this.grabW = 0; this.dtLast = 1 / 60; this.tuck = 0; this.flipX = 0; this.spinY = 0; this.rollZ = 0;
    this.build();
  }

  build() {
    const B = (name, parent, x, y, z) => {
      const b = new THREE.Bone(); b.name = name; b.position.set(x, y, z);
      (parent ? this.bones[parent] : this.inner).add(b);
      this.bones[name] = b; return b;
    };
    // bind-space positions (root at feet)
    B('hips', null, 0, 0.6, 0);
    B('spine', 'hips', 0, 0.16, 0);
    B('chest', 'spine', 0, 0.18, 0.01);
    B('neck', 'chest', 0, 0.15, 0);
    B('head', 'neck', 0, 0.08, 0.01);
    for (const [s, sx] of [['L', 1], ['R', -1]]) {
      B('shoulder' + s, 'chest', 0.1 * sx, 0.08, 0);
      B('arm' + s, 'shoulder' + s, 0.08 * sx, 0, 0);
      B('fore' + s, 'arm' + s, 0.2 * sx, -0.2, 0);
      B('hand' + s, 'fore' + s, 0.17 * sx, -0.17, 0);
      B('thigh' + s, 'hips', 0.11 * sx, -0.04, 0);
      B('shin' + s, 'thigh' + s, 0.01 * sx, -0.24, 0.02);
      B('foot' + s, 'shin' + s, 0, -0.22, -0.02);
      B('ear' + s + '1', 'head', 0.16 * sx, 0.36, -0.03);
      B('ear' + s + '2', 'ear' + s + '1', 0.1 * sx, 0.2, -0.04);
      B('ear' + s + '3', 'ear' + s + '2', 0.1 * sx, 0.19, -0.06);
    }
    B('tail1', 'hips', 0, 0.0, -0.12);
    B('tail2', 'tail1', 0, -0.02, -0.22);
    B('tail3', 'tail2', 0, 0.08, -0.2);
    B('tail4', 'tail3', 0, 0.14, -0.12);
    B('tuft', 'head', 0, 0.42, 0.02);
    B('jaw', 'head', 0, 0.15, 0.08);
    // hands: three fingers and a thumb, three joints each (knuckle, middle, tip), real bones skinned to one mesh
    this.fingers = { L: [], R: [] };
    for (const [s, sx] of [['L', 1], ['R', -1]]) {
      for (let f = 0; f < 4; f++) {
        const thumb = f === 3, n = 'fing' + s + f + '_';
        const len = thumb ? [0.05, 0.04, 0.036] : [0.065, 0.046, 0.046].map((l) => l * (f === 1 ? 1.08 : f === 0 ? 0.92 : 1));
        const b1 = thumb ? B(n + 1, 'hand' + s, 0.04 * sx, -0.02, 0.08) : B(n + 1, 'hand' + s, (0.1 + (f === 1 ? 0.015 : 0)) * sx, -0.1, (f - 1) * 0.055);
        b1.rotation.set(0, thumb ? 0.6 * sx : 0, (thumb ? -0.4 : -0.8) * sx);
        const b2 = B(n + 2, n + 1, 0, -len[0], 0), b3 = B(n + 3, n + 2, 0, -len[1], 0);
        this.fingers[s].push({ b: [b1, b2, b3], len, thumb, i: f, sx });
      }
      // feet: the ball of the foot, at the sole, where the shoe creases
      B('toe' + s, 'foot' + s, 0, -0.11, 0.14);
    }
    this.root.updateMatrixWorld(true);
    const list = Object.values(this.bones);
    const bi = (n) => list.indexOf(this.bones[n]);
    const wp = (n) => this.bones[n].getWorldPosition(new THREE.Vector3());
    this.skeleton = new THREE.Skeleton(list);

    this.skinned = [];
    const furMat = toon(0xffffff, { vc: true, cache: false });
    this.furMat = furMat;
    const addSkinned = (geo) => {
      const m = new THREE.SkinnedMesh(geo, furMat);
      m.castShadow = true; m.frustumCulled = false;
      this.inner.add(m); m.bind(this.skeleton);
      const o = new THREE.SkinnedMesh(geo, outline(0.012)); o.frustumCulled = false;
      this.inner.add(o); o.bind(this.skeleton); m.userData.outline = o;
      this.skinned.push(m);
      return m;
    };
    this.hoodieColor = PAL.hoodie.clone();
    // torso
    const torsoPts = [wp('hips').add(new THREE.Vector3(0, -0.06, 0)), wp('spine'), wp('chest'), wp('neck'), wp('head').add(new THREE.Vector3(0, 0.06, 0))];
    const torsoR = (t) => {
      const prof = [[0.17, 0.15], [0.205, 0.19], [0.19, 0.16], [0.12, 0.1], [0.075, 0.07]];
      const f = t * (prof.length - 1), i = Math.min(prof.length - 2, Math.floor(f)), k = smooth(f - i);
      return [lerp(prof[i][0], prof[i + 1][0], k), lerp(prof[i][1], prof[i + 1][1], k)];
    };
    const self = this;
    this.torsoGeo = skinnedTube({
      pts: torsoPts, bones: [bi('hips'), bi('spine'), bi('chest'), bi('neck')], radius: torsoR, radial: 16, perUnit: 50,
      ref: new THREE.Vector3(1, 0, 0), blend: 0.07,
      color: (t, a, n) => {
        if (t < 0.17) return PAL.shorts;
        if (t < 0.72) { // hoodie with a cream belly-pocket front
          if (t > 0.25 && t < 0.42 && n.z > 0.55) return PAL.hoodieDark;
          return self.hoodieColor;
        }
        return n.z > 0.3 ? PAL.cream : PAL.fur;
      },
    });
    addSkinned(this.torsoGeo);
    // limbs
    for (const [s, sx] of [['L', 1], ['R', -1]]) {
      const armPts = [wp('shoulder' + s), wp('arm' + s), wp('fore' + s), wp('hand' + s)];
      addSkinned(skinnedTube({
        pts: armPts, bones: [bi('shoulder' + s), bi('arm' + s), bi('fore' + s)], radial: 10, perUnit: 45, blend: 0.05,
        ref: new THREE.Vector3(0, 0, 1), capA: 0.4,
        radius: (t) => { const r = t < 0.35 ? 0.065 : lerp(0.06, 0.045, (t - 0.35) / 0.65); return [r, r]; },
        color: (t) => (t < 0.42 ? self.hoodieColor : PAL.fur),
      }));
      const legPts = [wp('thigh' + s).add(new THREE.Vector3(0, 0.04, 0)), wp('shin' + s), wp('foot' + s)];
      addSkinned(skinnedTube({
        pts: legPts, bones: [bi('thigh' + s), bi('shin' + s)], radial: 10, perUnit: 45, blend: 0.05,
        ref: new THREE.Vector3(0, 0, 1),
        radius: (t) => { const r = t < 0.5 ? lerp(0.085, 0.06, t * 2) : lerp(0.055, 0.05, (t - 0.5) * 2); return [r, r * 0.95]; },
        color: (t) => (t < 0.3 ? PAL.shorts : t > 0.78 ? ((Math.floor(t * 40) % 2) ? PAL.sockStripe : PAL.sock) : PAL.fur),
      }));
      // ears: flat, long, floppy; inner side pink
      const ePts = [wp('ear' + s + '1'), wp('ear' + s + '2'), wp('ear' + s + '3'), wp('ear' + s + '3').add(new THREE.Vector3(0.05 * sx, 0.1, -0.05))];
      addSkinned(skinnedTube({
        pts: ePts, bones: [bi('ear' + s + '1'), bi('ear' + s + '2'), bi('ear' + s + '3')], radial: 10, perUnit: 50, blend: 0.05,
        ref: new THREE.Vector3(0, 0, 1), capA: 0.3, capB: 0.6,
        radius: (t) => [lerp(0.085, 0.03, t) * (0.6 + 0.6 * Math.sin(Math.min(1, t * 1.4 + 0.2) * PI)), 0.022],
        color: (t, a, n) => (n.z > 0.2 && t > 0.05 && t < 0.92 ? PAL.earIn : PAL.fur),
      }));
    }
    // tail
    addSkinned(skinnedTube({
      pts: [wp('tail1'), wp('tail2'), wp('tail3'), wp('tail4'), wp('tail4').add(new THREE.Vector3(0, 0.08, 0.03))],
      bones: [bi('tail1'), bi('tail2'), bi('tail3'), bi('tail4')], radial: 8, perUnit: 40, blend: 0.05, ref: new THREE.Vector3(1, 0, 0),
      radius: (t) => { const r = lerp(0.045, 0.02, t) + (t > 0.82 ? (t - 0.82) * 0.5 : 0); return [r, r]; },
      color: (t) => (t > 0.82 ? PAL.cream : PAL.furDark),
    }));

    // ---- rigid parts on bones ----
    const mats = {
      fur: toon(0x6b4b8f), furDark: toon(0x4a3366), cream: toon(0xf3dfb8), white: toon(0xffffff), black: toon(0x1a1220), pink: toon(0xff6f91),
      shoe: toon(0xd8333f), sole: toon(0xf6f2e8), lace: toon(0xffe14a), gog: toon(0x3ad1d1, { emissive: 0x0a3a3a }), band: toon(0x2a2230),
      metal: toon(0xb8bcc4), tooth: toon(0xfffbef), mouth: toon(0x5a1028),
    };
    this.mats = mats;
    const ol = outline(0.012);
    const add = (bone, geo, mat, x = 0, y = 0, z = 0, withOutline = true) => {
      const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true;
      this.bones[bone].add(m);
      if (withOutline) { const o = new THREE.Mesh(geo, ol); m.add(o); }
      return m;
    };
    // head: big round skull with a pushed-forward muzzle
    const H = 'head';
    add(H, blob(0.25, 1.12, 0.98, 1.0, 24), mats.fur, 0, 0.21, 0);
    add(H, blob(0.13, 1.35, 0.7, 1.0), mats.cream, 0, 0.155, 0.17); // upper muzzle
    // lower jaw: hinged behind the mouth, drops with the mouth channel (talking, yawns, shouts)
    add('jaw', blob(0.112, 1.28, 0.55, 0.95), mats.cream, 0, -0.065, 0.09);
    add(H, blob(0.045, 1.2, 0.9, 1), mats.pink, 0, 0.19, 0.3);
    // cheek fluff
    for (const sx of [1, -1]) { const c = add(H, new THREE.ConeGeometry(0.06, 0.16, 8), mats.fur, 0.25 * sx, 0.12, 0.02); c.rotation.z = -1.9 * sx; }
    // eyes (mismatched sizes for personality)
    this.eyes = []; this.lids = []; this.brows = [];
    for (const [sx, er] of [[1, 0.085], [-1, 0.07]]) {
      const eye = add(H, blob(er, 1, 1.15, 0.7), mats.white, 0.1 * sx, 0.28, 0.19);
      const pupil = new THREE.Mesh(blob(er * 0.45, 1, 1.2, 0.6, 12), mats.black); pupil.position.set(0, 0, er * 0.58); eye.add(pupil);
      const hl = new THREE.Mesh(blob(er * 0.15, 1, 1, 0.5, 8), mats.white); hl.position.set(er * 0.15, er * 0.2, er * 0.25); pupil.add(hl);
      this.eyes.push({ eye, pupil });
      const lid = new THREE.Mesh(new THREE.SphereGeometry(er * 1.08, 14, 8, 0, PI * 2, 0, PI / 2), mats.fur);
      lid.scale.set(1, 1.15, 0.75); lid.position.copy(eye.position); lid.rotation.x = -1.7; this.bones[H].add(lid);
      this.lids.push(lid);
      const brow = add(H, new THREE.CapsuleGeometry(0.018, 0.08, 4, 8), mats.furDark, 0.1 * sx, 0.39, 0.18);
      brow.rotation.z = PI / 2 + 0.25 * sx; this.brows.push({ m: brow, sx });
    }
    // mouth: a grin arc + an open-mouth cavity that scales
    this.grin = add('jaw', new THREE.TorusGeometry(0.075, 0.013, 6, 16, PI), mats.black, 0, -0.05, 0.165, false); // on the jaw: the lip line drops with it
    this.grin.rotation.z = PI;
    this.mouthOpen = add(H, blob(0.06, 1.3, 0.8, 0.5), mats.mouth, 0, 0.095, 0.215, false);
    this.tooth = add(H, new THREE.BoxGeometry(0.025, 0.03, 0.01), mats.tooth, 0.03, 0.09, 0.27, false);
    // goggles on the forehead
    const gog = new THREE.Group(); gog.position.set(0, 0.33, 0.0); gog.rotation.x = -0.3; this.bones[H].add(gog);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.022, 6, 28), mats.band); band.rotation.x = PI / 2; band.scale.set(1.1, 1.02, 1); gog.add(band);
    for (const sx of [1, -1]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 8, 16), mats.metal); rim.position.set(0.09 * sx, 0, 0.225); gog.add(rim);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16), mats.gog); lens.position.set(0.09 * sx, 0, 0.23); gog.add(lens);
    }
    // hair tuft on tuft bone
    for (let i = 0; i < 3; i++) {
      const c = add('tuft', new THREE.ConeGeometry(0.04, 0.2, 6), mats.fur, (i - 1) * 0.04, 0.06, -0.02);
      c.rotation.z = (i - 1) * 0.5; c.rotation.x = -0.4;
    }
    // hands: big mitts; the fingers (bones made above) are capsules skinned rigidly to their joint, so the
    // knuckles stay round when they bend (each capsule's end caps sit on the joints)
    this.detail = []; this._near = true;
    const fparts = [], shoeParts = [];
    const SHOE = new THREE.Color(0xd8333f), SOLEC = new THREE.Color(0xf6f2e8);
    for (const [s, sx] of [['L', 1], ['R', -1]]) {
      const palm = add('hand' + s, blob(0.085, 1.05, 0.7, 1.15), mats.fur, 0.05 * sx, -0.05, 0.0);
      palm.rotation.z = -0.8 * sx;
      for (const f of this.fingers[s]) {
        const r = f.thumb ? 0.033 : 0.034;
        for (let j = 0; j < 3; j++) {
          const rj = r - j * 0.002, l = f.len[j], tip = j === 2;
          const g = new THREE.CapsuleGeometry(rj, tip ? l * 0.7 : l, 4, 8).translate(0, tip ? -l * 0.45 : -l / 2, 0);
          fparts.push({ geo: g, bone: f.b[j], color: tip ? PAL.cream : PAL.fur });
        }
      }
      // shoes: skinned to the ankle and the ball of the foot, so the toe box bends when the heel comes up
      const toeB = this.bones['toe' + s], footB = this.bones['foot' + s];
      const crease = (v) => smooth(clamp((v.z - 0.085) / 0.085, 0, 1)); // foot-local z: heel 0 .. toe box 1
      shoeParts.push({ geo: shoeGeometry().translate(0, -0.08, 0.02), bone: footB, toe: toeB, w: crease, color: SHOE, tag: s });
      shoeParts.push({ geo: soleGeometry().translate(0, -0.09, 0.02), bone: footB, toe: toeB, w: crease, color: SOLEC, tag: s });
      shoeParts.push({ geo: blob(0.085, 1.1, 0.7, 1).translate(0, -0.04, 0.21), bone: footB, toe: toeB, w: crease, color: SOLEC, tag: s });
      for (let i = 0; i < 3; i++) { const l = add('foot' + s, new THREE.BoxGeometry(0.12, 0.018, 0.025), mats.lace, 0, 0.0 + i * 0.035, 0.1 - i * 0.025, false); l.rotation.x = -0.6; }
      const star = add('foot' + s, new THREE.CylinderGeometry(0.035, 0.035, 0.01, 5), mats.lace, 0.105 * sx, 0.02, -0.02, false);
      star.rotation.z = PI / 2;
    }
    const fm = addSkinned(skinnedParts(fparts, bi));
    fm.castShadow = false; // ~3 cm fingers: below shadow-map resolution (the palm still casts)
    this.detail.push(fm.userData.outline);
    this.shoes = addSkinned(skinnedParts(shoeParts, bi)); // geometry.userData.ranges: each foot's vertices (QA)
    // tail tuft
    add('tail4', blob(0.07, 1, 1.4, 1), mats.cream, 0, 0.08, 0.02);
    // bake each bone's rigid parts into one mesh per material (animated face parts and fingers stay live)
    const live = [...this.lids, ...this.brows.map((b) => b.m), this.grin, this.mouthOpen, ...this.eyes.map((e) => e.pupil)];
    for (const n in this.bones) { const b = this.bones[n]; bakeGroup(b, [...b.children.filter((c) => c.isBone || c.isSkinnedMesh), ...live]); }
    this.restQ = {};
    for (const n in this.bones) this.restQ[n] = this.bones[n].quaternion.clone();
  }

  // close-up detail (finger outlines) only when the camera is near enough to see it
  setDetail(camDist) {
    const near = camDist < 4.2;
    if (near === this._near) return;
    this._near = near; for (const m of this.detail) m.visible = near;
  }

  // the Concrete Crown: a little scrap crown sat between the ears, tipped back a touch
  setCrown(on) {
    if (on && !this.crown) { this.crown = crownMesh(0.14); this.crown.position.set(0, 0.52, -0.03); this.crown.rotation.set(-0.18, 0, 0.12); this.crown.traverse((o) => { if (o.isMesh) o.castShadow = true; }); this.bones.head.add(this.crown); }
    if (this.crown) this.crown.visible = !!on;
  }
  // new shoes: null for the old reds; a second colour for the other foot
  setShoes(a, b = null) {
    const g = this.shoes.geometry, c = g.attributes.color, R = g.userData.ranges, red = new THREE.Color(0xd8333f); this._shoe ||= [red.clone(), red.clone()]; const want = [new THREE.Color(a ?? 0xd8333f), new THREE.Color(b ?? a ?? 0xd8333f)];
    Object.values(R).forEach(([i0, i1], s) => { const o = this._shoe[s], w = want[s]; for (let i = i0; i < i1; i++) if (Math.abs(c.getX(i) - o.r) < 0.004 && Math.abs(c.getY(i) - o.g) < 0.004 && Math.abs(c.getZ(i) - o.b) < 0.004) c.setXYZ(i, w.r, w.g, w.b); this._shoe[s] = w; }); c.needsUpdate = true;
  }
  setHoodie(hex) {
    if (hex === HOODIES[7] || this.nameTag) { // KIP, in big knitted letters across his back
      if (!this.nameTag) { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const x = cv.getContext('2d'); x.font = '900 108px Impact, "Arial Black", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 14; x.strokeStyle = '#1a1220'; x.strokeText('KIP', 128, 68); x.fillStyle = '#fff3dc'; x.fillText('KIP', 128, 68); x.globalCompositeOperation = 'source-atop'; x.strokeStyle = 'rgba(200,140,120,.55)'; x.lineWidth = 3; for (let i = -128; i < 256; i += 10) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 128); x.stroke(); }
        const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const mat = new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.4 }); this.nameTag = new THREE.Group(); for (const a of [0, Math.PI]) this.nameTag.add(new THREE.Mesh(new THREE.CylinderGeometry(NAME_AT.r * 0.93, NAME_AT.r * 1.04, 0.17, 14, 1, true, a - 0.78, 1.56), mat)); this.nameTag.scale.z = 0.9; this.nameTag.position.set(0, NAME_AT.y, NAME_AT.z); this.bones[NAME_AT.bone].add(this.nameTag); }
      this.nameTag.visible = hex === HOODIES[7];
    }
    const old = this.hoodieColor.clone();
    this.hoodieColor.set(hex);
    for (const m of this.skinned) {
      const c = m.geometry.attributes.color;
      for (let i = 0; i < c.count; i++) {
        if (Math.abs(c.getX(i) - old.r) < 0.01 && Math.abs(c.getY(i) - old.g) < 0.01 && Math.abs(c.getZ(i) - old.b) < 0.01)
          c.setXYZ(i, this.hoodieColor.r, this.hoodieColor.g, this.hoodieColor.b);
      }
      c.needsUpdate = true;
    }
  }

  play(name, fade = 0.15) {
    if (this.target === name) return;
    this.target = name; this.fade = Math.max(0.01, fade);
    if (this.weights[name] === undefined) this.weights[name] = 0;
  }

  // vel: world velocity, yawRate for lean, landed impulse etc.
  update(dt, vel) {
    this.time += dt; this.dtLast = dt; this.ikTick = (this.ikTick || 0) + 1;
    // weights crossfade
    // linear progress over `fade` seconds, eased in/out when blending: no single-frame snaps
    let total = 0;
    const step = dt / this.fade, ease = (x) => x * x * (3 - 2 * x);
    for (const k in this.weights) {
      const tgt = k === this.target ? 1 : 0;
      const w = this.weights[k];
      this.weights[k] = tgt > w ? Math.min(1, w + step) : tgt < w ? Math.max(0, w - step) : w;
      total += ease(this.weights[k]);
    }
    const P = this.pose.clear();
    for (const k in this.weights) {
      const w = ease(this.weights[k]) / (total || 1);
      if (w <= 0) continue;
      const T = this.tmp.clear();
      CLIPS[k](T, this.time, this.ctx);
      for (let i = 0; i < NCH; i++) P.a[i] += T.a[i] * w;
    }
    // overlays: grabs, tuck for flips
    if (this.tuck > 0.01) {
      const k = this.tuck;
      P.add('thighL', -0.9 * k, 0, 0).add('thighR', -0.9 * k).addSym('shin', 1.2 * k).s('hipY', P.g('hipY') + 0.12 * k);
    }
    if (this.grab > 0.01) {
      const k = this.grab, side = this.grabSide; // reach to board
      P.add('thighL', -1.0 * k).add('thighR', -1.0 * k).addSym('shin', 1.5 * k);
      if (side >= 0) P.add('armL', 0.4 * k, 0, -1.1 * k).add('foreL', -0.2 * k).hand('L', 'grip', k);
      if (side <= 0) P.add('armR', 0.4 * k, 0, 1.3 * k).hand('R', 'grip', k);
      P.add('spine', 0.5 * k); P.a[CH.hipY] -= (/grab$/.test(this.grabKind) ? 0.24 : 0.3) * k; // sink the hips so the hand reaches the deck (feet stay planted: plantFeet)
      // tweaked (held a while): arch back, chin up, the free arm flung out for style
      const tw = (this.tweak || 0) * k;
      if (tw > 0.01) {
        const free = (GRAB_HAND[this.grabKind] || GRAB_HAND.Indy).s === 'R' ? 'L' : 'R', sg = free === 'L' ? 1 : -1;
        P.add('spine', -0.22 * tw).add('head', -0.3 * tw).add('arm' + free, -0.9 * tw, 0, sg * 1.25 * tw).add('fore' + free, 0.35 * tw);
      }
    }
    // acceleration-based weight shift & secondary motion
    this.accel.copy(vel).sub(this.prevVel).divideScalar(Math.max(dt, 1e-3));
    this.prevVel.copy(vel);
    const ry = this.root.rotation.y, cy = Math.cos(ry), sy = Math.sin(ry);
    const aFwd = this.accel.x * sy + this.accel.z * cy, aSide = this.accel.x * cy - this.accel.z * sy;
    this.pitch = damp(this.pitch, clamp(aFwd * 0.012, -0.25, 0.25), 8, dt);
    P.add('spine', this.pitch, 0, 0).add('head', -this.pitch * 0.6);
    for (let i = 0; i < 4; i++) {
      const e = this.ears[i];
      // fast: the ears stream back in the wind (and flutter)
      const wind = clamp(((this.ctx.speed || 0) - 4) / 10, 0, 1), flut = wind * Math.sin(this.time * (23 + i * 3)) * 0.08;
      e.target = (i % 2 === 0) ? clamp(-aFwd * 0.02 + vel.y * 0.04 - wind * 0.7 + flut, -1.1, 1.2) : clamp(aSide * 0.02 * (i < 2 ? 1 : -1) + flut, -0.6, 0.6);
      e.update(dt);
    }
    this.tailS[0].target = clamp(-aSide * 0.03, -0.8, 0.8); this.tailS[1].target = clamp(-aFwd * 0.02 - vel.y * 0.05, -0.8, 0.8);
    this.tailS[0].update(dt); this.tailS[1].update(dt);
    const earFlop = 0.25 + Math.sin(this.time * 1.7) * 0.04;
    P.add('earL1', this.ears[0].x * 0.5 + earFlop, 0, -0.1 + this.ears[1].x * 0.4).add('earL2', this.ears[0].x * 0.6 + 0.2, 0, -0.25).add('earL3', this.ears[0].x * 0.5, 0, -0.2);
    P.add('earR1', this.ears[2].x * 0.5 + earFlop, 0, 0.1 + this.ears[3].x * 0.4).add('earR2', this.ears[2].x * 0.6 + 0.2, 0, 0.25).add('earR3', this.ears[2].x * 0.5, 0, 0.2);
    P.add('tail2', this.tailS[1].x, this.tailS[0].x).add('tail3', this.tailS[1].x * 0.7, this.tailS[0].x * 1.3);
    P.add('tuft', -this.ears[0].x * 0.5, 0, this.ears[1].x * 0.4);

    // apply to bones
    const e = new THREE.Euler(), q = new THREE.Quaternion();
    for (const n of BONES) {
      const b = this.bones[n]; if (!b) continue;
      const i = CH[n];
      e.set(P.a[i], P.a[i + 1], P.a[i + 2], 'YXZ');
      b.quaternion.copy(this.restQ[n]).multiply(q.setFromEuler(e));
    }
    this.bones.hips.position.y = 0.6 + P.g('hipY');
    this.bones.hips.position.z = P.g('hipZ');
    this.body.rotation.set(P.g('bodyX') + this.flipX, P.g('bodyY') + this.spinY, P.g('bodyZ') + this.rollZ, 'YXZ');
    // fingers: the hand-shape channels, eased (an overlay that sets a fist in one frame still closes over
    // ~0.1 s), drive three joints a finger; at rest the fingers cascade (the outer ones curl a little more)
    // a hard landing (the body squashed) throws the fingers open for a moment
    const land = clamp((0.94 - this.squash.x) * 5, 0, 1); if (land > 0.01) P.hand('B', 'open', land * 0.85);
    const hs = this.handS || (this.handS = { L: [0.25, 0, 0, 0], R: [0.25, 0, 0, 0] });
    for (const s of ['L', 'R']) {
      const h = hs[s];
      for (let i = 0; i < 4; i++) h[i] = damp(h[i], P.g(HANDCH[i] + s), 22, dt);
      const curl = clamp(h[0], -0.2, 1.1), th = h[1], pt = clamp(h[2], 0, 1), sp = clamp(h[3], -0.3, 1);
      for (const f of this.fingers[s]) {
        let c, ax = 1, bx = 1.3, cx = 0.95, spr;
        if (f.thumb) { c = clamp(curl * 0.75 + th, -0.9, 1.3); ax = 0.75; bx = 0.85; cx = 0.7; spr = sp * 0.35 - Math.min(0, th) * 0.35; }
        else {
          const out = 2 - f.i; // 0 index .. 2 outer finger
          c = 0.08 + out * 0.06 + curl * (1 + out * 0.06);
          if (f.i === 2) c = lerp(c, -0.05, pt); else c = Math.max(c, pt * 1.1);
          spr = sp * (f.i - 1) * 0.3;
          c = clamp(c, -0.2, 1.25);
        }
        e.set(c * ax, f.thumb ? spr * f.sx : 0, f.thumb ? 0 : -spr * f.sx);
        f.b[0].quaternion.copy(this.restQ[f.b[0].name]).multiply(q.setFromEuler(e));
        f.b[1].quaternion.setFromAxisAngle(_X, c * bx); f.b[2].quaternion.setFromAxisAngle(_X, c * cx);
      }
    }
    // face
    this.expr.mouth = damp(this.expr.mouth, P.g('mouth'), 14, dt);
    this.expr.smile = damp(this.expr.smile, P.g('smile'), 10, dt);
    this.expr.brow = damp(this.expr.brow, P.g('brow'), 10, dt);
    this.mouthOpen.scale.set(1, 0.3 + this.expr.mouth * 1.6, 1);
    this.bones.jaw.quaternion.setFromAxisAngle(_X, clamp(this.expr.mouth, 0, 1.2) * 0.55);
    this.mouthOpen.visible = this.expr.mouth > 0.08;
    this.grin.scale.set(1 + this.expr.smile * 0.2, this.expr.smile >= 0 ? 0.5 + this.expr.smile * 0.6 : 0.5, 1);
    this.grin.rotation.z = this.expr.smile >= 0 ? PI : 0;
    this.grin.position.y = this.expr.smile >= 0 ? -0.05 : -0.11;
    for (const b of this.brows) { b.m.position.y = 0.39 + this.expr.brow * 0.02; b.m.rotation.z = PI / 2 + (0.25 - this.expr.brow * 0.5) * b.sx; }
    this.blinkT -= dt;
    let lid = P.g('lid');
    if (this.blinkT < 0) { lid = 1; if (this.blinkT < -0.12) this.blinkT = 1.5 + Math.random() * 3.5; }
    for (const l of this.lids) l.rotation.x = lerp(-1.75, -0.15, clamp(lid, 0, 1));
    // squash & stretch
    const s = this.squash.update(dt);
    const k = clamp(s, 0.6, 1.5);
    this.body.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k));
    this.followThrough(dt);
    this.palmDown(dt);
    this.eyes2(dt, P);
    this.pushIK();
    this.grabIK();
    this.toeIK();
  }

  // follow-through: each hand trails its own motion a little (the wrist bends against the hand's
  // acceleration, springs back, overshoots) and fast swings fling the fingers part open. Measured
  // root-local, so turning and travelling don't drive it; off in hoops (the ball sits in the hand).
  followThrough(dt) {
    const w = (1 - ease3(this.weights.hoop || 0)) * (1 - ease3(this.weights.read || 0)); // and not while holding the card
    const F = this.ft || (this.ft = { L: { p: null, v: new THREE.Vector3(), x: new Spring(150, 12), z: new Spring(150, 12), o: new Spring(110, 11) }, R: { p: null, v: new THREE.Vector3(), x: new Spring(150, 12), z: new Spring(150, 12), o: new Spring(110, 11) } });
    this.root.updateMatrixWorld(true);
    const rq = this.root.getWorldQuaternion(_qe);
    for (const s of ['L', 'R']) {
      const f = F[s], hand = this.bones['hand' + s], fore = this.bones['fore' + s];
      const p = this.root.worldToLocal(hand.getWorldPosition(_v1));
      if (!f.p || dt <= 0) { f.p = p.clone(); f.v.set(0, 0, 0); continue; }
      const v = _v2.subVectors(p, f.p).divideScalar(Math.max(dt, 1e-3)), a = _v3.subVectors(v, f.v).divideScalar(Math.max(dt, 1e-3));
      f.p.copy(p); f.v.copy(v);
      if (a.lengthSq() > 4e4) a.setLength(200); // a teleport or a snapped pose is not a swing
      a.applyQuaternion(rq).applyQuaternion(_qa.copy(fore.getWorldQuaternion(_qb)).invert()); // into the forearm's frame
      f.x.target = clamp(a.z * 0.005, -0.5, 0.5) * w; f.z.target = clamp(-a.x * 0.005, -0.5, 0.5) * w;
      f.o.target = clamp((a.length() - 25) * 0.004, 0, 0.4) * w;
      const ox = f.x.update(dt), oz = f.z.update(dt), op = f.o.update(dt);
      if (Math.abs(ox) + Math.abs(oz) > 1e-4) hand.quaternion.multiply(_qd.setFromEuler(_eu.set(ox, 0, oz)));
      if (op > 0.005) for (const fg of this.fingers[s]) { fg.b[1].quaternion.multiply(_qd.setFromAxisAngle(_X, -op)); fg.b[2].quaternion.multiply(_qd.setFromAxisAngle(_X, -op * 0.7)); }
    }
  }
  // dribbling (ctx.palmDown = 'L' | 'R'): turn that hand so its palm (the finger pads: hand -z) faces the floor,
  // eased in and out; at most ~110 deg of wrist turn
  palmDown(dt) {
    const pdw = this.pdw || (this.pdw = { L: 0, R: 0 });
    for (const s of ['L', 'R']) {
      pdw[s] = damp(pdw[s], this.ctx.palmDown === s ? 1 : 0, 10, dt);
      if (pdw[s] < 0.01) continue;
      const hand = this.bones['hand' + s]; this.root.updateMatrixWorld(true);
      const hw = hand.getWorldQuaternion(_qf), n = _a.set(0, 0, -1).applyQuaternion(hw);
      const turn = _qd.setFromUnitVectors(n, _b.set(0, -1, 0));
      const ang = 2 * Math.acos(clamp(turn.w, -1, 1)); if (ang > 1.9) turn.slerp(_qe.identity(), 1 - 1.9 / ang);
      _qe.identity().slerp(turn, pdw[s]);
      const want = _qe.multiply(hw), pw = hand.parent.getWorldQuaternion(_qb);
      hand.quaternion.copy(pw.invert().multiply(want)); hand.updateMatrixWorld(true);
      // and the fingers point forward over the ball (a touch outward), not off to the side
      const m = this.fingers[s][1].b, f = _a.subVectors(m[2].getWorldPosition(_t), m[0].getWorldPosition(_h)); f.y = 0;
      const fw = _b.set(0, 0, 1).applyQuaternion(this.root.getWorldQuaternion(_qc)); fw.y = 0;
      if (f.lengthSq() > 1e-6 && fw.lengthSq() > 1e-6) {
        f.normalize(); fw.normalize(); fw.applyAxisAngle(_Y, s === 'L' ? 0.35 : -0.35);
        const yaw = Math.atan2(f.x * fw.z - f.z * fw.x, f.dot(fw)) * -1 * pdw[s];
        const hw2 = hand.getWorldQuaternion(_qf), tw = _qd.setFromAxisAngle(_Y, yaw).multiply(hw2), pw2 = hand.parent.getWorldQuaternion(_qb);
        hand.quaternion.copy(pw2.invert().multiply(tw)); hand.updateMatrixWorld(true);
      }
      // and level across the knuckles: the outer and index fingertips at one height, so every pad rests on
      // the ball (otherwise the pinky side digs in and the index floats); most of the way, as all the way rolls
      // the palm itself off the floor
      const fg = this.fingers[s], tipA = fg[0].b[2].localToWorld(_t.set(0, -0.05, 0)), tipB = fg[2].b[2].localToWorld(_h.set(0, -0.05, 0));
      const ac = _a.subVectors(tipB, tipA), L = ac.length();
      if (L > 0.01) {
        const ax = _b.set(-ac.z, 0, ac.x); // horizontal, square to the knuckle line
        if (ax.lengthSq() > 1e-8) {
          ax.normalize(); const roll = clamp(Math.asin(clamp(ac.y / L, -1, 1)), -0.9, 0.9) * 0.65 * pdw[s];
          const hw3 = hand.getWorldQuaternion(_qf), tr = _qd.setFromAxisAngle(ax, roll).multiply(hw3), pw3 = hand.parent.getWorldQuaternion(_qb);
          hand.quaternion.copy(pw3.invert().multiply(tr)); hand.updateMatrixWorld(true);
        }
      }
    }
  }
  // eyes: quick darts to a new spot every second or two (a saccade), held between; they lead a head turn
  // (the eyes get there first), and now and then a dart brings a blink with it
  eyes2(dt, P) {
    const g = this.gaze || (this.gaze = { x: 0, y: 0, tx: 0, ty: 0, t: 1, hy: 0 });
    g.t -= dt;
    if (g.t < 0) {
      const busy = (this.weights.run || 0) + (this.weights.skate || 0) > 0.5; // moving: eyes mostly ahead
      g.tx = (Math.random() * 2 - 1) * (busy ? 0.35 : 0.8); g.ty = (Math.random() * 2 - 1) * (busy ? 0.2 : 0.45);
      if (Math.random() < 0.35) { g.tx *= 0.2; g.ty *= 0.2; } // back to centre
      g.t = 0.5 + Math.random() * (busy ? 1.2 : 2.2);
      if (Math.abs(g.tx - g.x) > 0.6 && Math.random() < 0.4 && this.blinkT > 0.3) this.blinkT = 0;
    }
    const hy = P.a[CH.head + 1], hv = (hy - g.hy) / Math.max(dt, 1e-3); g.hy = hy;
    const lw = this.ctx.lookW || 0; // glancing at someone: the eyes go there (and stay)
    if (lw > 0.3) { g.tx = clamp((this.ctx.lookY || 0) * 0.9, -1, 1); g.ty = clamp(-(this.ctx.lookX || 0) * 1.5, -0.6, 0.6); g.t = Math.max(g.t, 0.3); }
    g.x = damp(g.x, g.tx, 30, dt); g.y = damp(g.y, g.ty, 30, dt);
    this.lookAt(clamp(g.x + clamp(hv * 0.12, -0.7, 0.7), -1, 1), g.y);
  }

  // toes on the ground (on foot, grounded: ctx.footGround): when the heel comes up and the toe box would dig
  // into the ground, bend at the ball of the foot so the toes stay flat; it fades out as the foot lifts away
  toeIK() {
    const w = this.ctx.footGround || 0; if (w < 0.01) return;
    this.root.updateMatrixWorld(true);
    const rq = this.root.getWorldQuaternion(_qe), up = _a.set(0, 1, 0).applyQuaternion(rq), g0 = this.root.getWorldPosition(_h);
    const ta = this.toeA || (this.toeA = { L: 0, R: 0 }), dt = this.dtLast;
    // the procedural run can leave the ball of the foot (or the heel) under the ground at toe-off: lift the
    // hips that much (eased, quick up and slower down) so the planted foot stands on the ground, not in it
    let need = 0;
    for (const s of ['L', 'R']) {
      const ball = _t.subVectors(this.bones['toe' + s].getWorldPosition(_f), g0).dot(up);
      const heel = _t.subVectors(this.bones['foot' + s].localToWorld(_f.set(0, -0.105, -0.09)), g0).dot(up);
      need = Math.max(need, -0.02 - ball, -0.035 - heel);
    }
    const lw = need * w, ly = this.liftY || 0;
    this.liftY = Math.min(0.14, damp(ly, lw, lw > ly ? 40 : 10, dt));
    if (this.liftY > 1e-4) { this.bones.hips.position.y += this.liftY; this.bones.hips.updateMatrixWorld(true); }
    for (const s of ['L', 'R']) {
      const toe = this.bones['toe' + s], tp = toe.getWorldPosition(_f), d = _t.subVectors(tp, g0).dot(up);
      const near = 1 - smooth(clamp((d - 0.03) / 0.1, 0, 1));
      const fwd = _b.set(0, 0, 1).applyQuaternion(toe.getWorldQuaternion(_qf));
      const pitch = Math.asin(clamp(fwd.dot(up), -1, 1)); // < 0: toes pointing down into the ground
      // eased, at most ~8 deg a frame: a fast stride can't flick the toe box
      const want = Math.max(-1.0, Math.min(0, pitch)) * near * w, prev = ta[s];
      ta[s] = prev + clamp(damp(prev, want, 30, dt) - prev, -0.14, 0.14);
      if (Math.abs(ta[s]) < 1e-4) continue;
      toe.quaternion.multiply(_qd.setFromAxisAngle(_X, ta[s]));
      toe.updateMatrixWorld(true);
    }
  }

  // push stroke feet: the back (R) foot plants beside the board and slides back along the ground; the front
  // (L) foot stays put on the board while the body turns. Two-bone IK, blended in by the push weight.
  // pushIK: only while Kip isn't standing on the board this frame (Player then calls plantFeet, which does the
  // push stroke itself, so one solve places the back foot and nothing fights over the leg)
  pushIK() {
    const c = this.ctx, w = Math.min(1, c.push || 0) * ease3(this.weights.skate || 0);
    if (w < 0.002 || c.planted) return;
    const st = pushStroke(c.pushU || 0, c.pushLen || 0.6), gy = (c.groundY ?? -0.25) + SOLE, deck = DECK - (c.lift || 0) + SOLE;
    this.root.updateMatrixWorld(true);
    const back = _v1.set(st.x, gy + st.lift, st.z), board = _v2.set(-0.03, deck, -0.28);
    back.lerp(board, 1 - w);
    this.solveLeg('R', back, w);
    this.solveLeg('L', _v3.set(0.02, deck, 0.25), w);
  }
  // grabs: the grabbing hand closes on the board's edge (the feet stay planted on the lifted deck: plantFeet)
  // (Indy: back hand, toe side; Melon: front hand, heel side; Stalefish: back hand behind the heels;
  // Nosegrab / Tailgrab: the nose or tail). The board rides 0.1 m higher while grabbed (see Player).
  grabIK() {
    // off as soon as another clip (a bail) starts, but let go at most 7 weight/s, so the limbs hand over smoothly
    const want = (this.weights.skate || 0) > 0.98 ? ease3(clamp(this.grab, 0, 1)) : 0;
    this.grabW = want >= this.grabW ? Math.min(want, this.grabW + this.dtLast * 14) : Math.max(want, this.grabW - this.dtLast * 7); // and reach in at most 14/s: a grab already held when the skate pose takes over used to snap the hand on in one frame
    const w = this.grabW, hold = !want;
    if (w < 0.002) return;
    this.root.updateMatrixWorld(true);
    const top = DECK - (this.ctx.lift || 0) + (this.ctx.boardRaise || 0); // the deck top, raised while grabbed (feet: plantFeet)
    const g = GRAB_HAND[this.grabKind] || GRAB_HAND.Indy;
    this.solveLimb('arm' + g.s, 'fore' + g.s, 'hand' + g.s, -2.6, -0.05, _v1.set(g.x, top + 0.03 + g.y, g.z), w, false, hold);
  }
  // feet planted on the board: board is the deck's world matrix (Moxie's spin), w the weight. Each ankle goes
  // SOLE above its spot on the deck top, the sole levelled to the deck; the back foot follows the push stroke.
  plantFeet(board, w, hold = false, store = true) {
    if (!hold) w *= ease3(1 - (this.weights.bail || 0)); // getting up from a bail: plant only once the body is upright
    if (w < 0.002) return;
    this.ikStore = store; // false: keep the letting-go pose that's still fading out
    this.root.updateMatrixWorld(true);
    const upW = _pu.set(0, 1, 0).applyQuaternion(_pq.setFromRotationMatrix(board)).normalize();
    const c = this.ctx, pushW = Math.min(1, c.push || 0) * ease3(this.weights.skate || 0);
    for (const [s, x, z] of [['L', 0.02, 0.25], ['R', -0.03, -0.28]]) {
      const t = hold ? _v1 : this.root.worldToLocal(_v1.set(x, DECK_BOARD, z).applyMatrix4(board).addScaledVector(upW, SOLE));
      if (s === 'R' && !hold && pushW > 0.002) { // push stroke: from the spot on the deck out to the stroke on the ground
        const st = pushStroke(c.pushU || 0, c.pushLen || 0.6);
        // stepping off (or back on): out past the deck's edge first, down to the ground after, never through it
        const sy = (c.groundY ?? -0.25) + SOLE + st.lift, ox = smooth(clamp((pushW - 0.05) / 0.55, 0, 1)), oy = smooth(clamp((pushW - 0.55) / 0.45, 0, 1));
        t.set(lerp(t.x, st.x, ox), lerp(t.y, sy, oy) + Math.sin(Math.min(1, pushW / 0.6) * PI) * 0.05, lerp(t.z, st.z, pushW));
      }
      this.solveLimb('thigh' + s, 'shin' + s, 'foot' + s, 0.05, 2.5, t, w, true, hold, upW);
      // pushing: both feet swivel to point down the board, as the hips turn toward travel
      if (!hold && pushW > 0.002) this.twistFoot(s, upW, _v3.set(0, 0, 1).applyQuaternion(_pq), pushW * w * (s === 'L' ? 0.85 : 1));
    }
    this.ikStore = true;
  }
  // turn a foot about the deck's up so its toes swing toward dir by fraction f (sole stays level)
  twistFoot(s, upW, dir, f) {
    const ft = this.bones['foot' + s], fw = ft.getWorldQuaternion(_qf);
    const toe = _a.set(0, 0, 1).applyQuaternion(fw); toe.addScaledVector(upW, -toe.dot(upW));
    const want = _b.copy(dir).addScaledVector(upW, -dir.dot(upW));
    if (toe.lengthSq() < 1e-6 || want.lengthSq() < 1e-6) return;
    toe.normalize(); want.normalize();
    const ang = Math.atan2(_t.crossVectors(toe, want).dot(upW), toe.dot(want)) * f;
    const turn = _qd.setFromAxisAngle(upW, ang), fp = ft.parent.getWorldQuaternion(_qe);
    ft.quaternion.copy(fp.invert().multiply(turn.multiply(fw)));
    ft.updateMatrixWorld(true);
  }
  solveLeg(s, target, w) { this.solveLimb('thigh' + s, 'shin' + s, 'foot' + s, 0.05, 2.5, target, w, true); }
  // two-bone IK: bend the middle joint (about its x axis, total bend kept in [lo, hi]) to match the
  // target's distance, swing the top bone to aim at it, optionally level the end bone with the root
  solveLimb(nTop, nMid, nEnd, lo0, hi0, target, w, level, hold = false, upW = null) {
    const th = this.bones[nTop], sh = this.bones[nMid], ft = this.bones[nEnd];
    const kept = this.ikHeld[nTop];
    if (hold && kept) { // letting go: fade from the last solved pose (the target means nothing any more)
      th.quaternion.slerp(kept[0], w); sh.quaternion.slerp(kept[1], w); ft.quaternion.slerp(kept[2], w); th.updateMatrixWorld(true);
      if (this.ikBend[nMid]) this.ikBend[nMid][1] = this.ikTick; // the knee/elbow limit picks up from here if it plants again
      return;
    }
    const T = _t.copy(target).applyMatrix4(this.root.matrixWorld);
    const H = th.getWorldPosition(_h);
    const q0t = _qa.copy(th.quaternion), q0s = _qb.copy(sh.quaternion), q0f = _qc.copy(ft.quaternion);
    // knee: pick the bend that puts the foot at the target's distance from the hip
    const want = H.distanceTo(T), base = q0s.clone();
    const dist = (d) => { sh.quaternion.copy(base).multiply(_qd.setFromAxisAngle(_X, d)); sh.updateMatrixWorld(true); return ft.getWorldPosition(_f).distanceTo(H); };
    // knees only bend forward: the shin's total bend stays between 0.05 and 2.5 rad
    const bend0 = this.pose.a[CH[nMid]]; let lo = lo0 - bend0, hi = hi0 - bend0;
    // when two bends fit about as well, keep the one nearest last frame's, so the joint can't flip between them
    // and the bend moves at most ~14° a frame (the board coming into reach eases the elbow in, no snap)
    const pb = this.ikBend[nMid], prev = pb && pb[1] === this.ikTick - 1 ? pb[0] : undefined;
    const err = (d) => Math.abs(dist(d) - want) + (prev === undefined ? 0 : 0.02 * Math.abs(bend0 + d - prev));
    if (prev !== undefined) { lo = Math.max(lo, prev - bend0 - 0.25); hi = Math.min(hi, prev - bend0 + 0.25); if (lo > hi) lo = hi = clamp(prev - bend0, lo0 - bend0, hi0 - bend0); }
    let best = clamp(0, lo, hi), bestE = Infinity;
    for (let d = lo; d <= hi; d += 0.12) { const e = err(d); if (e < bestE) { bestE = e; best = d; } }
    for (let step = 0.075; step > 0.004; step *= 0.5) for (const d of [Math.max(lo, best - step), Math.min(hi, best + step)]) { const e = err(d); if (e < bestE) { bestE = e; best = d; } }
    dist(best); this.ikBend[nMid] = [bend0 + best, this.ikTick];
    // hip: swing the thigh so the foot points at the target
    const F = ft.getWorldPosition(_f);
    const rot = _qd.setFromUnitVectors(_a.subVectors(F, H).normalize(), _b.subVectors(T, H).normalize());
    const pw = th.parent.getWorldQuaternion(_qe), tw = th.getWorldQuaternion(_qf);
    th.quaternion.copy(pw.invert().multiply(rot.multiply(tw)));
    th.updateMatrixWorld(true);
    // foot: sole level with the root
    if (level) {
    const fw = ft.getWorldQuaternion(_qf), up = _a.set(0, 1, 0).applyQuaternion(fw), rootUp = upW ? _b.copy(upW) : _b.set(0, 1, 0).applyQuaternion(this.root.getWorldQuaternion(_qe));
    const lev = _qd.setFromUnitVectors(up, rootUp), fp = ft.parent.getWorldQuaternion(_qe);
    ft.quaternion.copy(fp.invert().multiply(lev.multiply(fw)));
    }
    if (!kept) this.ikHeld[nTop] = [th.quaternion.clone(), sh.quaternion.clone(), ft.quaternion.clone()];
    else if (this.ikStore !== false) { kept[0].copy(th.quaternion); kept[1].copy(sh.quaternion); kept[2].copy(ft.quaternion); }
    // blend with the animated pose
    if (w < 1) { th.quaternion.slerpQuaternions(q0t, th.quaternion.clone(), w); sh.quaternion.slerpQuaternions(q0s, sh.quaternion.clone(), w); ft.quaternion.slerpQuaternions(q0f, ft.quaternion.clone(), w); }
    th.updateMatrixWorld(true);
  }

  // QA: the world positions of one shoe's vertices (skinned: ankle + ball of the foot), every step-th
  shoePoints(s, step = 2) {
    const m = this.shoes, [i0, i1] = m.geometry.userData.ranges[s], out = [];
    this.root.updateMatrixWorld(true); m.skeleton.update(); // bone matrices are otherwise only refreshed at render
    for (let i = i0; i < i1; i += step) out.push(m.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(m.matrixWorld));
    return out;
  }
  lookAt(dirX, dirY) { // pupils
    for (const e of this.eyes) { e.pupil.position.x = clamp(dirX, -1, 1) * 0.02; e.pupil.position.y = clamp(dirY, -1, 1) * 0.02; }
  }
}
