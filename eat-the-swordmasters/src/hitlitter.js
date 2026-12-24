// What comes off people, and where it lies afterwards. One mesh of thirty odd small places, drawn in three calls however many are full. A piece
// is a copy of the very part that was knocked off, or a bit out of the box below; it is moved until it lies still and then it costs nothing.
import * as THREE from 'three';
import { C, V, G, FSU, FSM, QUAD } from './gfx.js';
const { sin, cos, PI, min, max, random, abs, sqrt } = Math;
const SLOTS = 34,
  NV = 100, // corners a piece may have, and
  NI = 480; // three times how many triangles
const VERT = `attribute vec3 aC,aS;varying vec3 vN,vV,vW,vC;flat varying vec3 A,B;
void main(){A=aC;B=aS;vC=vec3(1.);vW=position;vN=normal;vV=normalize(cameraPosition-vW);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
  FRAG =
    FSU.replace(/uniform vec3 [^;]+;uniform float [^;]+;/, 'uniform vec3 uFog,uL;uniform float uDot;') +
    `flat varying vec3 A,B;
#define uCol A
#define uShade B
#define uGloss .955
#define uGlow 0.
#define uRim mix(A,vec3(1.),.5)
#define uFlash 0.
#define uAlpha 1.
void main(){${FSM}}`;
const _q = new THREE.Quaternion(),
  _r = new THREE.Quaternion(),
  _a = V(),
  _b = V(),
  _n = V(),
  UP = V(0, 1, 0);
// ---- the box of bits: what falls off when nothing of theirs is loose. All flat enough to lie down
const small = (g) => (g.index || g.setIndex([...Array(g.attributes.position.count).keys()]), g.computeVertexNormals(), g);
const plate = (P, t) => {
  // an outline, a little thick, its own shape on both sides
  const v = [],
    I = [],
    n = P.length;
  P.forEach(([x, z, y = 0]) => v.push(x, y + t, z));
  P.forEach(([x, z, y = 0]) => v.push(x, y - t, z));
  for (let i = 1; i < n - 1; i++) I.push(0, i + 1, i, n, n + i, n + i + 1);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    I.push(i, j, n + i, j, n + j, n + i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setIndex(I);
  return small(g.toNonIndexed());
};
const BITS = {
  // the edge of something that was round
  shard: () => {
    const g = new THREE.SphereGeometry(0.3, 5, 3, 0, 1.25, 0.75, 0.75);
    g.translate(-0.12, -0.2, -0.1);
    const h = plate([[-0.2, -0.1], [-0.04, -0.17], [0.19, -0.06], [0.12, 0.13], [-0.08, 0.17]], 0.028); // prettier-ignore
    return g && h;
  },
  straw: () => plate([[-0.02, -0.24], [0.03, -0.26], [0.045, 0.2], [0.01, 0.29], [-0.035, 0.17]], 0.018),
  splinter: () => plate([[-0.05, -0.2], [0.04, -0.25], [0.07, 0.1], [0.015, 0.3], [-0.06, 0.13]], 0.03),
  sliver: () => plate([[-0.09, -0.14], [0.12, -0.06], [0.02, 0.24]], 0.014),
  scrap: () => plate([[-0.14, -0.08], [0.07, -0.13], [0.15, 0.02], [0.03, 0.14], [-0.1, 0.09]], 0.026),
  scrapof: () => plate([[-0.17, -0.11, 0.02], [0.05, -0.17, -0.02], [0.18, 0.04, 0.03], [-0.02, 0.18, 0], [-0.13, 0.07, -0.02]], 0.008),
  thread: () => small(new THREE.TorusGeometry(0.13, 0.022, 4, 12, 4.4).rotateX(PI / 2)),
  blob: () => small(new THREE.SphereGeometry(0.12, 7, 5).scale(1.2, 0.55, 1)),
  fluff: () => small(new THREE.IcosahedronGeometry(0.12, 0).scale(1.2, 0.6, 1)),
}; // prettier-ignore
const box = {};
const bit = (k) => box[k] || (box[k] = BITS[k] ? BITS[k]() : BITS.scrap());

export class Litter {
  // land(piece): it has touched the floor. off(x, z): is that the floor at all?
  constructor(scene, o = {}) {
    this.o = o;
    this.scene = scene;
    const at = (n) => new THREE.BufferAttribute(new Float32Array(SLOTS * NV * n), n).setUsage(THREE.DynamicDrawUsage),
      g = (this.geo = new THREE.BufferGeometry());
    this.A = { position: at(3), normal: at(3), aC: at(3), aS: at(3) };
    for (const k in this.A) g.setAttribute(k, this.A[k]);
    this.ix = new Uint16Array(SLOTS * NI);
    g.setIndex(new THREE.BufferAttribute(this.ix, 1).setUsage(THREE.DynamicDrawUsage));
    g.setDrawRange(0, 0);
    const un = { uFog: G.uFog, uL: G.uL, uDot: G.uDot, uSil: G.uSil },
      ink = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: un, side: THREE.DoubleSide }),
      out = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        uniforms: { uOut: G.uOut, uFog: G.uFog },
        vertexShader: `varying float vD;void main(){vec3 w=position+normal*.018;vD=length(w.xz);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
        fragmentShader: `uniform vec3 uOut,uFog;varying float vD;void main(){gl_FragColor=vec4(mix(uOut,uFog,smoothstep(15.,46.,vD)),1.);}`,
      }),
      shade = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        stencilWrite: true,
        stencilFunc: THREE.EqualStencilFunc,
        stencilRef: 0,
        stencilZPass: THREE.IncrementStencilOp,
        uniforms: { uL: G.uL, uC: G.uShCol },
        vertexShader: `uniform vec3 uL;void main(){vec3 w=position;w.xz-=uL.xz/uL.y*max(w.y,0.);w.y=.02;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
        fragmentShader: `uniform vec3 uC;void main(){gl_FragColor=vec4(uC,.34);}`,
      });
    this.M = [ink, out, shade].map((m, i) => {
      const q = new THREE.Mesh(g, m);
      q.frustumCulled = false;
      q.visible = false;
      q.renderOrder = i === 2 ? 1 : 0;
      scene.add(q);
      return q;
    });
    this.S = Array.from({ length: SLOTS }, (_, i) => ({
      i, on: 0, n: 0, m: 0, P: new Float32Array(NV * 3), N: new Float32Array(NV * 3), p: V(), v: V(), w: V(), q: new THREE.Quaternion(), flat: V(0, 1, 0),
      r: 0.05, s: 1, g: 18, t: 0, hits: 0, drag: 0, mat: '', born: 0,
    })); // prettier-ignore
    this.at = 0;
    this.live = 0;
    this.calm = 0; // nothing has moved since it was last written
  }
  warmed(g) {
    // tiny, and under the floor with the rest
    const q = QUAD.clone().scale(0.01, 0.01, 0.01).translate(0, -60, 0); // these take a corner to be where it says it is
    for (const k of ['aC', 'aS']) q.setAttribute(k, new THREE.BufferAttribute(new Float32Array(12), 3));
    this.M.forEach((m) => {
      const o = new THREE.Mesh(q, m.material);
      o.frustumCulled = false;
      g.add(o);
    });
    Object.keys(BITS).forEach(bit);
  }
  clear() {
    this.S.forEach((s) => (s.on = 0));
    this.ix.fill(0);
    this.geo.index.needsUpdate = true;
    this.live = this.at = 0;
    this.M.forEach((m) => (m.visible = false));
  }
  get count() {
    return this.live;
  }
  // geo: whatever shape it is, if it is small enough. o: { p, q, s: Vector3, v, w, col, shade, mat, g, drag }. Gives back its place, or null
  put(geo, o) {
    const src = geo.attributes.position,
      ix = geo.index;
    if (src.count > NV || (ix ? ix.count : src.count) > NI) return null;
    // an empty place, or whichever has been there longest and is lying still
    let s = null;
    for (let k = 0; k < SLOTS && !s; k++) if (!this.S[(this.at + k) % SLOTS].on) s = this.S[(this.at + k) % SLOTS];
    if (!s)
      s = this.S.reduce(
        (a, b) => (b.on === 2 && (a.on !== 2 || (a.T ? b.T && b.born < a.born : b.T || b.born < a.born)) ? b : a),
        this.S[this.at],
      );
    this.at = (s.i + 1) % SLOTS;
    if (!s.on) this.live++;
    Object.assign(s, { on: 1, n: src.count, m: ix ? ix.count : src.count, t: 0, hits: 0, g: o.g ?? 18, drag: o.drag || 0, mat: o.mat || '', born: this.now || 0, sink: 0, still: 0, s: 1, T: o.brief ? 2.6 + random() * 2.5 : 0 }); // prettier-ignore
    const nr = geo.attributes.normal,
      sx = o.s ? o.s.x : 1,
      sy = o.s ? o.s.y : 1,
      sz = o.s ? o.s.z : 1,
      lo = _a.setScalar(1e9),
      hi = _b.setScalar(-1e9);
    for (let i = 0; i < s.n; i++) {
      const x = src.getX(i) * sx,
        y = src.getY(i) * sy,
        z = src.getZ(i) * sz;
      s.P[i * 3] = x;
      s.P[i * 3 + 1] = y;
      s.P[i * 3 + 2] = z;
      const a = nr.getX(i) / sx,
        b = nr.getY(i) / sy,
        c = nr.getZ(i) / sz,
        l = sqrt(a * a + b * b + c * c) || 1;
      s.N[i * 3] = a / l;
      s.N[i * 3 + 1] = b / l;
      s.N[i * 3 + 2] = c / l;
      lo.set(min(lo.x, x), min(lo.y, y), min(lo.z, z));
      hi.set(max(hi.x, x), max(hi.y, y), max(hi.z, z));
    }
    // it turns about its own middle, and in the end it lies on its flattest side
    const mx = (lo.x + hi.x) / 2,
      my = (lo.y + hi.y) / 2,
      mz = (lo.z + hi.z) / 2,
      dx = hi.x - lo.x,
      dy = hi.y - lo.y,
      dz = hi.z - lo.z;
    for (let i = 0; i < s.n; i++) {
      s.P[i * 3] -= mx;
      s.P[i * 3 + 1] -= my;
      s.P[i * 3 + 2] -= mz;
    }
    s.flat.set(dx <= dy && dx <= dz ? 1 : 0, dy < dx && dy <= dz ? 1 : 0, dz < dx && dz < dy ? 1 : 0);
    if (!s.flat.lengthSq()) s.flat.y = 1;
    s.r = min(dx, dy, dz) / 2 + 0.012;
    s.q.copy(o.q || _q.set(random(), random(), random(), 1).normalize());
    s.p.set(mx, my, mz).applyQuaternion(s.q).add(o.p);
    s.v.copy(o.v || _a.set(0, 3, 0));
    s.w.copy(o.w || _a.set(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(18));
    // whatever is lying about is part of the floor now, and nobody should have to look at it
    const f = G.uUnder.value,
      c = C(o.col ?? 0xffffff).lerp(f, 0.3),
      d = (o.shade != null ? C(o.shade) : c.clone().multiply(C(0x6a5a92))).lerp(f, 0.22),
      j = s.i * NV * 3;
    for (let i = 0; i < NV; i++) {
      c.toArray(this.A.aC.array, j + i * 3);
      d.toArray(this.A.aS.array, j + i * 3);
    }
    const k = s.i * NI,
      b0 = s.i * NV;
    for (let i = 0; i < NI; i++) this.ix[k + i] = i < s.m ? b0 + (ix ? ix.getX(i) : i) : b0;
    this.A.aC.needsUpdate = this.A.aS.needsUpdate = this.geo.index.needsUpdate = true;
    let top = 0;
    for (const q of this.S) if (q.on) top = max(top, q.i + 1);
    this.geo.setDrawRange(0, top * NI);
    this.M.forEach((m) => (m.visible = true));
    return s;
  }
  bit(k, o) {
    return this.put(bit(k), o);
  }
  empty(s) {
    s.on = 0;
    this.live--;
    this.ix.fill(s.i * NV, s.i * NI, (s.i + 1) * NI);
    this.geo.index.needsUpdate = true;
  }
  write(s) {
    const P = this.A.position.array,
      N = this.A.normal.array,
      j = s.i * NV * 3,
      { x, y, z, w } = s.q,
      k = s.s,
      // the turn, as nine numbers: there may be a hundred corners
      a = 1 - 2 * (y * y + z * z), b = 2 * (x * y - z * w), c = 2 * (x * z + y * w),
      d = 2 * (x * y + z * w), e = 1 - 2 * (x * x + z * z), f = 2 * (y * z - x * w),
      g = 2 * (x * z - y * w), h = 2 * (y * z + x * w), l = 1 - 2 * (x * x + y * y); // prettier-ignore
    for (let i = 0; i < s.n * 3; i += 3) {
      const X = s.P[i] * k,
        Y = s.P[i + 1] * k,
        Z = s.P[i + 2] * k,
        A = s.N[i],
        B = s.N[i + 1],
        D = s.N[i + 2];
      P[j + i] = a * X + b * Y + c * Z + s.p.x;
      P[j + i + 1] = d * X + e * Y + f * Z + s.p.y;
      P[j + i + 2] = g * X + h * Y + l * Z + s.p.z;
      N[j + i] = a * A + b * B + c * D;
      N[j + i + 1] = d * A + e * B + f * D;
      N[j + i + 2] = g * A + h * B + l * D;
    }
  }
  // you: whoever walks through it
  update(dt, you) {
    if (!this.live || dt <= 0) return;
    this.now = (this.now || 0) + dt;
    const fast = you && you.v ? abs(you.v.x) + abs(you.v.z) : 0;
    let any = 0;
    for (const s of this.S) {
      if (!s.on) continue;
      if (s.T && (s.t += dt) > s.T && s.on === 2) {
        // crumbs are trodden in
        s.s = max(0, 1 - (s.t - s.T) * 2.5);
        any = 1;
        this.write(s);
        if (!s.s) this.empty(s);
        continue;
      }
      if (s.on === 2) {
        // lying there, until somebody comes through
        if (fast > 3 && (s.p.x - you.px) ** 2 + (s.p.z - you.pz) ** 2 < 0.5) {
          s.on = 1;
          s.hits = 2;
          s.v.set(you.v.x * 0.32 + (random() - 0.5), 0.9 + random(), you.v.z * 0.32 + (random() - 0.5));
          s.w.set(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(9);
        } else continue;
      }
      any = 1;
      if (!s.T) s.t += dt;
      s.v.y -= s.g * dt;
      if (s.drag) {
        const k = Math.exp(-s.drag * dt);
        s.v.x *= k;
        s.v.z *= k;
        if (s.v.y < 0) s.v.y *= Math.exp(-s.drag * 2.2 * dt);
        s.p.x += sin(s.t * 4 + s.i) * 0.5 * dt; // it takes its time
      }
      s.p.addScaledVector(s.v, dt);
      const w = s.w.length();
      if (w > 0.01) s.q.premultiply(_q.setFromAxisAngle(_a.copy(s.w).divideScalar(w), w * dt)).normalize();
      if (s.sink) {
        // over the side
        if (s.p.y < -2.6) {
          this.empty(s);
          continue;
        }
      } else if (s.p.y < s.r && s.v.y < 0) {
        if (this.o.off && this.o.off(s.p.x, s.p.z)) {
          s.sink = 1;
          this.o.splash && this.o.splash(s.p.x, s.p.z);
        } else {
          s.p.y = s.r;
          const hard = -s.v.y;
          if (hard > 1.6 && s.hits < 3) this.o.land && this.o.land(s, hard);
          s.hits++;
          s.v.y = hard > 1.5 && s.hits < 4 ? hard * 0.36 : 0;
          s.v.x *= 0.55;
          s.v.z *= 0.55;
          s.w.multiplyScalar(0.45);
        }
      }
      if (!s.sink && s.p.y <= s.r + 0.05 && s.hits) {
        // it goes over on to its flat side
        _n.copy(s.flat).applyQuaternion(s.q);
        if (_n.y < 0) _n.negate();
        _r.setFromUnitVectors(_n, UP);
        s.q.premultiply(_q.identity().slerp(_r, 1 - Math.exp(-16 * dt))).normalize();
        s.w.multiplyScalar(Math.exp(-9 * dt));
        s.v.x *= Math.exp(-7 * dt);
        s.v.z *= Math.exp(-7 * dt);
        if (_n.y > 0.997 && abs(s.v.y) < 0.4 && s.v.x ** 2 + s.v.z ** 2 < 0.02) {
          s.on = 2;
          s.p.y = s.r;
        }
      }
      this.write(s);
    }
    if (any) this.A.position.needsUpdate = this.A.normal.needsUpdate = true;
    if (!this.live) this.M.forEach((m) => (m.visible = false));
  }
}
void cos;
