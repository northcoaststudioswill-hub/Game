// Print-style shading, tentacle strands, planted feet, ground marks, slashes and particles.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
export const C = (h) => new THREE.Color(h),
  V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  lerp = (a, b, k) => a + (b - a) * k,
  damp = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt)),
  TAU = Math.PI * 2;
export const G = {
  uL: { value: V(-0.5, 0.95, 0.42).normalize() },
  uLs: { value: V(-0.5, 0.95, 0.42).normalize() }, // the same, for shadows: they get long in the evening (livesky.js)
  uFog: { value: C(0xffffff) },
  uMid: { value: new THREE.Vector2() }, // where it is clear: things fade with how far they are from here. The shore moves it (shore.js)
  uDot: { value: 5 },
  uSafe: { value: 0 }, // 1: ground marks told apart by pattern and brightness, for people who cannot rely on the hue
  uT: { value: 0 },
  uShCol: { value: C(0x1a1030) },
  uOut: { value: C(0x160c26) },
  uGoo: { value: C(0x8a3cf0) }, // your own colour, where some of you has been left on somebody
  uEdge: { value: C(0x1a0d2b) }, // round every ground mark
  uLift: { value: 0 },
  uUnder: { value: C(0xfff0c9) }, // the floor's own colour: what mostly shows through anything see-through
  // a frame in one ink: everything with a body goes to this colour by this much (payoff.js, for a tenth of a second at most)
  uSil: { value: new THREE.Vector4(0, 0, 0, 0) },
  // two places the big bodies open up in dots, so whoever is behind them can be seen: x, y, depth, radius
  uSee: { value: [new THREE.Vector4(), new THREE.Vector4()] },
};

const VS = `varying vec3 vN,vV,vW;varying vec3 vC;
#ifdef VC
attribute vec3 aC;
#endif
void main(){vec4 w=modelMatrix*
#ifdef USE_INSTANCING
instanceMatrix*
#endif
vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*
#ifdef USE_INSTANCING
mat3(instanceMatrix)*
#endif
normal);vV=normalize(cameraPosition-w.xyz);
#ifdef VC
vC=aC;
#else
vC=vec3(1.);
#endif
gl_Position=projectionMatrix*viewMatrix*w;}`;
export const FSU = `uniform vec3 uCol,uShade,uRim,uFog,uL;uniform float uGloss,uFlash,uDot,uGlow,uAlpha;uniform vec4 uSil;varying vec3 vN,vV,vW,vC;uniform vec2 uMid;`,
  FSM = `vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float d=dot(n,uL);
vec2 g=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/uDot;float dt=length(fract(g)-.5);
float lit=smoothstep(-.05,.05,d-.12+(.42-dt)*.55);
vec3 b=uCol*vC,c=mix(uShade*mix(vec3(1.),vC,.75),b,lit);c=mix(c,b,uGlow);
float f=1.-max(dot(n,vV),0.);c=mix(c,uRim,smoothstep(.66,.74,f)*step(-.35,d)*.75);
float s=dot(n,normalize(uL+vV));c=mix(c,vec3(1.),smoothstep(uGloss,uGloss+.012,s));
c=mix(c,uSil.rgb,uSil.a);c=mix(c,vec3(1.),uSil.a>.95?step(.01,uFlash):uFlash);c=mix(c,uFog,smoothstep(15.,46.,length(vW.xz-uMid)));gl_FragColor=vec4(c,uAlpha);`;
const FS = FSU + `\nvoid main(){${FSM}}`;
export function ink(col, o = {}) {
  const c = C(col);
  const m = new THREE.ShaderMaterial({
    vertexShader: VS,
    fragmentShader: FS,
    defines: o.vc ? { VC: 1 } : {},
    side: o.side ?? THREE.FrontSide,
    transparent: !!o.alpha,
    uniforms: {
      uCol: { value: c },
      uShade: { value: C(o.shade ?? c.clone().multiply(C(0x6a5a92))) },
      uRim: { value: C(o.rim ?? c.clone().lerp(C(0xffffff), 0.45)) },
      uGloss: { value: o.gloss ?? 2 },
      uFlash: { value: 0 },
      uGlow: { value: o.glow ?? 0 },
      uAlpha: { value: o.alpha ?? 1 },
      uFog: G.uFog,
      uMid: G.uMid,
      uL: G.uL,
      uDot: G.uDot,
      uSil: G.uSil,
    },
  });
  m.ink = !o.alpha; // batch.js may draw it together with its neighbours
  return m;
}
export const outM = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  uniforms: { uOut: G.uOut, uFog: G.uFog, uMid: G.uMid, uW: { value: 0.032 } },
  vertexShader: `uniform vec2 uMid;uniform float uW;varying float vD;void main(){vec4 w=modelMatrix*vec4(position,1.);w.xyz+=normalize(mat3(modelMatrix)*normal)*uW;vD=length(w.xz-uMid);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `uniform vec3 uOut,uFog;varying float vD;void main(){gl_FragColor=vec4(mix(uOut,uFog,smoothstep(15.,46.,vD)),1.);}`,
});
export const shM = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
  stencilWrite: true,
  stencilFunc: THREE.EqualStencilFunc,
  stencilRef: 0,
  stencilZPass: THREE.IncrementStencilOp,
  uniforms: { uL: G.uLs, uC: G.uShCol },
  vertexShader: `uniform vec3 uL;void main(){vec4 w=modelMatrix*vec4(position,1.);w.xz-=uL.xz/uL.y*max(w.y,0.);w.y=.02;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `uniform vec3 uC;void main(){gl_FragColor=vec4(uC,.34);}`,
});
export function part(geo, mat, o = {}) {
  const g = new THREE.Mesh(geo, mat);
  g.frustumCulled = false;
  if (o.out !== false) {
    const m = new THREE.Mesh(geo, outM);
    m.frustumCulled = false;
    g.add(m);
  }
  if (o.sh !== false) {
    const m = new THREE.Mesh(geo, shM);
    m.frustumCulled = false;
    m.renderOrder = 1;
    g.add(m);
  }
  if (o.p) g.position.set(...o.p);
  if (o.s) Array.isArray(o.s) ? g.scale.set(...o.s) : g.scale.setScalar(o.s);
  if (o.r) g.rotation.set(...o.r);
  return g;
}

const circles = {};
const circle = (n) =>
  circles[n] ||
  (circles[n] = Float32Array.from({ length: n * 2 }, (_, i) => (i & 1 ? Math.sin : Math.cos)(((i >> 1) / n) * TAU)));
export class Strands {
  // n tubes in one mesh, rebuilt from curves each frame
  constructor(n, segs, rad, mat, o = {}) {
    this.n = n;
    this.S = segs;
    this.R = rad;
    const vs = n * (segs + 1) * rad;
    this.pos = new Float32Array(vs * 3);
    this.nor = new Float32Array(vs * 3);
    this.col = new Float32Array(vs * 3).fill(1);
    const idx = [];
    for (let i = 0; i < n; i++)
      for (let s = 0; s < segs; s++)
        for (let r = 0; r < rad; r++) {
          const a = (i * (segs + 1) + s) * rad + r,
            b = (i * (segs + 1) + s) * rad + ((r + 1) % rad);
          idx.push(a, b, a + rad, b, b + rad, a + rad);
        }
    const g = (this.geo = new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aC', new THREE.BufferAttribute(this.col, 3));
    g.setIndex(idx);
    this.mesh = part(g, mat, o);
  }
  color(i, c0, c1) {
    const a = C(c0),
      b = C(c1);
    for (let s = 0; s <= this.S; s++) {
      const c = a.clone().lerp(b, s / this.S);
      for (let r = 0; r < this.R; r++) this.col.set([c.r, c.g, c.b], ((i * (this.S + 1) + s) * this.R + r) * 3);
    }
    this.geo.attributes.aC.needsUpdate = true;
  }
  set(i, fn, rf, flat = 1) {
    const S = this.S,
      R = this.R;
    for (let s = 0; s <= S; s++) {
      const u = s / S;
      fn(u, _p);
      fn(Math.min(1, u + 0.04), _q);
      fn(Math.max(0, u - 0.04), _r);
      _t.subVectors(_q, _r).normalize();
      _a.set(Math.abs(_t.y) > 0.92 ? 1 : 0, Math.abs(_t.y) > 0.92 ? 0 : 1, 0)
        .cross(_t)
        .normalize();
      _b.crossVectors(_t, _a);
      const rr = rf(u);
      for (let k = 0; k < R; k++) {
        const an = (k / R) * TAU,
          c = Math.cos(an),
          n = Math.sin(an) * flat,
          j = ((i * (S + 1) + s) * R + k) * 3;
        const nx = _a.x * c + _b.x * n,
          ny = _a.y * c + _b.y * n,
          nz = _a.z * c + _b.z * n;
        this.nor[j] = nx;
        this.nor[j + 1] = ny;
        this.nor[j + 2] = nz;
        this.pos[j] = _p.x + nx * rr;
        this.pos[j + 1] = _p.y + ny * rr;
        this.pos[j + 2] = _p.z + nz * rr;
      }
    }
  }
  // the usual curve, worked out without making anything: there are hundreds of these a frame
  // flat: how thick it is, for ribbons. end: close it off, softly
  bez(i, a, b, c, d, r0, r1, pw = 1, flat = 1, end = 0) {
    const S = this.S,
      R = this.R,
      P = this.pos,
      N = this.nor,
      T = circle(R);
    let tx = 0,
      ty = 1,
      tz = 0;
    for (let s = 0; s <= S; s++) {
      const u = s / S,
        v = 1 - u,
        k0 = v * v * v,
        k1 = 3 * v * v * u,
        k2 = 3 * v * u * u,
        k3 = u * u * u,
        x = a.x * k0 + b.x * k1 + c.x * k2 + d.x * k3,
        y = a.y * k0 + b.y * k1 + c.y * k2 + d.y * k3,
        z = a.z * k0 + b.z * k1 + c.z * k2 + d.z * k3,
        X = v * v * (b.x - a.x) + 2 * v * u * (c.x - b.x) + u * u * (d.x - c.x),
        Y = v * v * (b.y - a.y) + 2 * v * u * (c.y - b.y) + u * u * (d.y - c.y),
        Z = v * v * (b.z - a.z) + 2 * v * u * (c.z - b.z) + u * u * (d.z - c.z);
      let l = X * X + Y * Y + Z * Z;
      if (l > 1e-9) {
        l = 1 / Math.sqrt(l);
        tx = X * l;
        ty = Y * l;
        tz = Z * l;
      }
      // two directions across it
      const up = Math.abs(ty) > 0.92;
      let ax = up ? 0 : tz,
        ay = up ? -tz : 0,
        az = up ? ty : -tx;
      l = 1 / Math.sqrt(ax * ax + ay * ay + az * az || 1);
      ax *= l;
      ay *= l;
      az *= l;
      const bx = ty * az - tz * ay,
        by = tz * ax - tx * az,
        bz = tx * ay - ty * ax,
        cap = end && s > S - 3 ? [0.05, 0.62, 0.9][S - s] : 1,
        rr = (r0 + (r1 - r0) * (pw === 1 ? u : Math.pow(u, pw))) * cap,
        rf = rr * flat,
        tip = cap < 1 ? Math.sqrt(1 - cap * cap) : 0,
        o = (i * (S + 1) + s) * R * 3;
      for (let k = 0; k < R; k++) {
        const e = T[k * 2],
          n = T[k * 2 + 1],
          j = o + k * 3,
          nx = ax * e + bx * n,
          ny = ay * e + by * n,
          nz = az * e + bz * n;
        N[j] = nx * cap + tx * tip;
        N[j + 1] = ny * cap + ty * tip;
        N[j + 2] = nz * cap + tz * tip;
        P[j] = x + ax * e * rr + bx * n * rf;
        P[j + 1] = y + ay * e * rr + by * n * rf;
        P[j + 2] = z + az * e * rr + bz * n * rf;
      }
    }
  }
  leg(i, h, k, f, r0, r1) {
    this.set(
      i,
      (u, o) => {
        u < 0.5 ? o.lerpVectors(h, k, u * 2) : o.lerpVectors(k, f, u * 2 - 1);
      },
      (u) => (u < 0.5 ? lerp(r0, r0 * 0.6, u * 2) : lerp(r0 * 0.95, r1, u * 2 - 1)),
    );
  }
  // the i-th one has been cut through at u: there is nothing of it after that (hitplay.js)
  part(i, u) {
    (this.cuts = this.cuts || {})[i] = u;
  }
  done() {
    if (this.cuts)
      for (const i in this.cuts) {
        const R = this.R,
          s0 = Math.max(1, Math.round(this.cuts[i] * this.S)),
          o = (i * (this.S + 1) + s0) * R * 3,
          P = this.pos;
        let x = 0,
          y = 0,
          z = 0;
        for (let k = 0; k < R; k++) ((x += P[o + k * 3]), (y += P[o + k * 3 + 1]), (z += P[o + k * 3 + 2]));
        for (let k = 0; k < (this.S - s0 + 1) * R; k++)
          ((P[o + k * 3] = x / R), (P[o + k * 3 + 1] = y / R), (P[o + k * 3 + 2] = z / R));
      }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
  }
}
const _k = C(0),
  _p = V(),
  _q = V(),
  _r = V(),
  _t = V(),
  _a = V(),
  _b = V();

export class Feet {
  // feet stay planted until the body has moved too far, then step. They can never skate.
  constructor(off, o = {}) {
    this.off = off;
    this.o = { step: 0.55, T: 0.13, lift: 0.28, lead: 0.12, max: Math.ceil(off.length / 2), ...o };
    this.f = off.map(() => ({ p: V(), a: V(), b: V(), t: 1 }));
    this.init = false;
  }
  update(x, z, a, vx, vz, dt) {
    const s = Math.sin(a),
      c = Math.cos(a),
      O = this.o;
    let mv = 0;
    for (let i = 0; i < this.f.length; i++) if (this.f[i].t < 1) mv++;
    this.f.forEach((f, i) => {
      const ox = this.off[i][0],
        oz = this.off[i][1],
        rx = x + ox * c + oz * s + vx * O.lead,
        rz = z - ox * s + oz * c + vz * O.lead;
      // off their feet (hitbody.js): then a foot goes where the rest goes
      if (this.loose) {
        _p.set(x + ox * c + oz * s, 0, z - ox * s + oz * c);
        this.loose.move(_p);
        if (this.loose.loose >= 1) f.p.copy(_p);
        else f.p.lerp(_p, this.loose.loose);
        f.t = 1;
        return;
      }
      if (!this.init || Math.hypot(f.p.x - rx, f.p.z - rz) > 4) {
        f.p.set(rx, 0, rz);
        f.t = 1;
        return;
      }
      const d = Math.hypot(f.p.x - rx, f.p.z - rz),
        nb = this.f[(i + 1) % this.f.length].t < 1;
      if (f.t >= 1 && d > O.step * (nb ? 1.7 : 1) && mv < O.max) {
        f.a.copy(f.p);
        f.t = 0;
        mv++;
      }
      if (f.t < 1) {
        f.b.set(rx, 0, rz);
        f.t = Math.min(1, f.t + dt / O.T);
        const u = f.t * f.t * (3 - 2 * f.t);
        f.p.lerpVectors(f.a, f.b, u);
        f.p.y = Math.sin(f.t * Math.PI) * O.lift;
      } else f.p.y = 0;
    });
    this.init = true;
  }
}

const slashMat = (col) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uT: { value: 0 }, uC: { value: C(col) }, uO: G.uOut, uDot: G.uDot },
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v;uniform float uT;uniform vec3 uC;uniform vec3 uO;uniform float uDot;void main(){float h=min(uT*3.4,1.),bk=max(0.,uT*1.5-.42);if(v.x>h||v.x<bk)discard;float ed=min(v.x-bk,h-v.x),w=mix(1.,.45,uT)*smoothstep(0.,.16,v.x-bk+.02);if(v.y>w)discard;vec2 g=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/uDot;if(length(fract(g)-.5)>.95-smoothstep(.62,1.,uT)*.95)discard;float y=v.y/w;vec3 c=y<.5?vec3(1.):uC;if(y<.07||y>.86||ed<.012)c=uO;gl_FragColor=vec4(c,1.);}`,
  });
export class FX {
  constructor(scene) {
    this.scene = scene;
    this.N = 420;
    this.pt = [];
    const g = new THREE.IcosahedronGeometry(1, 1);
    this.im = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ toneMapped: false }), this.N);
    this.im.frustumCulled = false;
    this.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < this.N; i++) {
      this.im.setColorAt(i, C(0xffffff));
      this.pt.push({ t: 0, T: 0, p: V(), v: V(), s: 0, g: 0 });
    }
    this.i = 0;
    scene.add(this.im);
    // ink that stays on the floor for a while: the last sixty bits of it, thin enough to see the boards through. More of it, or thicker, and somebody
    // red looks as if they were bleeding, and nobody in this does
    const sg = new THREE.CircleGeometry(1, 28);
    {
      const p = sg.attributes.position;
      for (let i = 1; i < p.count; i++) {
        const an = Math.atan2(p.getY(i), p.getX(i)),
          k = 0.8 + 0.13 * Math.sin(an * 3 + 1) + 0.09 * Math.sin(an * 5 + 2);
        p.setXY(i, p.getX(i) * k, p.getY(i) * k);
      }
      sg.rotateX(-Math.PI / 2);
    }
    this.SN = 60;
    this.sp = new THREE.InstancedMesh(
      sg,
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false }),
      this.SN,
    );
    this.sp.frustumCulled = false;
    this.sp.renderOrder = 0.5;
    this.si = 0;
    for (let i = 0; i < this.SN; i++) {
      this.sp.setColorAt(i, C(0));
      this.sp.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0));
    }
    this.sd = [];
    scene.add(this.sp);
    this.stars = [];
    this.marks = [];
    this.sl = [];
    this.rg = [];
    this.m4 = new THREE.Matrix4();
    this.q = new THREE.Quaternion();
  }
  clear() {
    this.pt.forEach((p) => (p.T = 0));
    this.m4.makeScale(0, 0, 0);
    for (let i = 0; i < this.SN; i++) this.sp.setMatrixAt(i, this.m4);
    this.sp.instanceMatrix.needsUpdate = true;
    for (const L of [this.marks, this.sl, this.rg, this.stars]) {
      // let go of what was made for them, or every room leaks a few
      L.forEach((m) => {
        this.scene.remove(m);
        m.traverse((o) => {
          if (o.material) o.material.dispose();
          if (o.geometry && o.geometry !== QUAD && !SHARED.has(o.geometry)) o.geometry.dispose();
        });
      });
      L.length = 0;
    }
  }
  p(x, y, z, vx, vy, vz, col, s = 0.09, T = 0.5, g = 14, spl = 0) {
    const p = this.pt[this.i];
    p.t = 0;
    p.T = T;
    p.p.set(x, y, z);
    p.v.set(vx, vy, vz);
    p.s = s;
    p.g = g;
    p.spl = spl;
    p.col = col;
    this.im.setColorAt(this.i, _k.set(col));
    this.im.instanceColor.needsUpdate = true;
    this.i = (this.i + 1) % this.N;
  }
  burst(x, y, z, n, a, spread, sp, col, o = {}) {
    for (let i = 0; i < n; i++) {
      const b = a + (Math.random() - 0.5) * spread,
        v = sp * (0.4 + Math.random() * 0.8);
      this.p(
        x,
        y,
        z,
        Math.sin(b) * v,
        (o.up ?? 3) * (0.3 + Math.random()),
        Math.cos(b) * v,
        col,
        (o.s ?? 0.09) * (0.5 + Math.random()),
        (o.T ?? 0.5) * (0.6 + Math.random() * 0.6),
        o.g ?? 14,
        o.spl ?? 0,
      );
    }
  }
  splat(x, z, r, col) {
    if (this.off ? this.off(x, z) : Math.hypot(x / 11.4, z / 8) > 0.97) return; // no ink on the water
    this.q.setFromAxisAngle(UP, Math.random() * TAU);
    this.m4.compose(_p.set(x, 0.012 + (this.si % 40) * 0.0002, z), this.q, _q.set(r, 1, r * (0.7 + Math.random() * 0.5)));
    this.sp.setMatrixAt(this.si, this.m4);
    this.sp.setColorAt(this.si, _k.set(col));
    this.si = (this.si + 1) % this.SN;
    this.sp.instanceMatrix.needsUpdate = this.sp.instanceColor.needsUpdate = true;
  }
  // the exact area an attack will hit
  mark(shape, red, T, key) {
    const S = shape.t === 'line' ? Math.max(shape.len, 1) : shape.r,
      m = new THREE.Mesh(
        QUAD,
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: {
            uK: { value: { arc: 0, line: 1, disc: 2 }[shape.t] },
            uA: { value: (shape.a || 0) / 2 },
            uS: { value: S * 1.04 },
            uR: { value: shape.r || 0 },
            uW: { value: (shape.w || 0) / 2 },
            uLn: { value: shape.len || 0 },
            uP: { value: 0 },
            uF: { value: 0 },
            uC: { value: C(red ? 0xff1f3d : 0xffae00) },
            uRed: { value: red ? 1 : 0 },
            uSafe: G.uSafe,
            uEdge: G.uEdge,
          },
          vertexShader: `varying vec2 v;uniform float uS;void main(){v=position.xz*uS;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x*uS,0.,position.z*uS,1.);}`,
          fragmentShader: `uniform vec3 uEdge;varying vec2 v;uniform float uK,uA,uR,uW,uLn,uP,uF,uRed,uSafe;uniform vec3 uC;
void main(){float d,r;if(uK<.5){r=length(v)/uR;float an=abs(atan(v.x,v.y));d=max(length(v)-uR,(an-uA)*max(length(v),.3));}else if(uK<1.5){r=v.y/uLn;d=max(abs(v.x)-uW,max(-v.y,v.y-uLn));}else{r=length(v)/uR;d=length(v)-uR;}
if(d>0.)discard;float e=smoothstep(-.17,-.14,d),k=smoothstep(-.065,-.05,d);float fill=step(r,uP);float st=uRed>.5?step(.5,fract((v.x+v.y)*1.6)):0.;float a=mix(.42+st*.26,.84,fill);a=max(a,max(e,k));vec3 c=mix(uC,vec3(1.),uF);if(uSafe>.5){vec2 h=abs(fract(vec2(v.x+v.y,v.x-v.y)*.8)-.5);float x=step(.36,max(h.x,h.y));c=uRed>.5?mix(mix(vec3(.3,.02,.1),vec3(.08,0.,.05),fill),vec3(1.),x):vec3(1.,.95,.62);c=mix(c,vec3(1.),uF);a=uRed>.5?mix(.62,.92,max(fill,x)):mix(.34,.85,fill);a=max(a,max(e,k));}c=mix(c,uEdge,k*(1.-uF));gl_FragColor=vec4(c,a*(uP>1.?max(0.,1.-uF*0.)*max(0.,2.-uP):1.));}`,
        }),
      );
    m.position.set(shape.x, 0.035, shape.z);
    m.rotation.y = shape.a0 || 0;
    // where marks overlap, the one that lands first is on top
    m.renderOrder = 2.9 - (((this.now || 0) + T) % 1000) / 1200;
    m.userData = { t: 0, T, key, end: 0 };
    m.frustumCulled = false;
    this.scene.add(m);
    this.marks.push(m);
    return m;
  }
  // a crescent left by a blade
  slash(x, y, z, a, r, ang, dir, col, o = {}) {
    const n = 26,
      g = new THREE.BufferGeometry(),
      P = [],
      U = [],
      I = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        an = a + (u - 0.5) * ang * dir,
        w = Math.pow(Math.sin(Math.min(1, u * 0.93 + 0.07) * Math.PI), 0.7) * (o.w ?? 0.85);
      const y0 = y + (o.tilt ?? 0.25) * (u - 0.5) * dir;
      P.push(x + Math.sin(an) * r, y0, z + Math.cos(an) * r, x + Math.sin(an) * (r - w), y0 + 0.02, z + Math.cos(an) * (r - w));
      U.push(u, 0, u, 1);
      if (i < n) {
        const k = i * 2;
        I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    const m = new THREE.Mesh(g, slashMat(col));
    m.frustumCulled = false;
    m.renderOrder = 5;
    m.userData = { t: 0, T: o.T ?? 0.2 };
    this.scene.add(m);
    this.sl.push(m);
  }
  // the same ink along any line at all. P: [x, y, z] places on the way. w: how wide, at u. up: it stands instead of lying
  stroke(P, w, col, T = 0.24, up = null) {
    const n = P.length,
      V0 = [],
      U = [],
      I = [];
    P.forEach((p, i) => {
      const a = P[Math.max(0, i - 1)],
        b = P[Math.min(n - 1, i + 1)],
        u = i / (n - 1),
        k = (typeof w === 'function' ? w(u) : w * Math.pow(Math.sin(Math.min(1, u * 0.94 + 0.06) * Math.PI), 0.6)) / 2;
      _t.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      _a.copy(up || UP).cross(_t).normalize().multiplyScalar(k); // prettier-ignore
      V0.push(p[0] - _a.x, p[1] - _a.y, p[2] - _a.z, p[0] + _a.x, p[1] + _a.y, p[2] + _a.z);
      U.push(u, 0, u, 1);
      if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(V0, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    const m = new THREE.Mesh(g, slashMat(col));
    m.frustumCulled = false;
    m.renderOrder = 5;
    m.userData = { t: 0, T };
    this.scene.add(m);
    this.sl.push(m);
    return m;
  }
  // a thrust: one long inked splinter along the line of attack
  pierce(x, y, z, a, len, col, w = 0.34, T = 0.24) {
    const g = new THREE.Group();
    [
      [G.uOut.value, 1, 1.35, 5],
      [col, 0.97, 1, 6],
      [0xffffff, 0.9, 0.45, 7],
    ].forEach(([c, l, k, o]) => {
      const m = new THREE.Mesh(
        PIERCE,
        new THREE.MeshBasicMaterial({ color: C(c), depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
      );
      m.scale.set(w * k, 1, len * l);
      m.position.z = (len * (1 - l)) / 2;
      m.renderOrder = o;
      m.frustumCulled = false;
      g.add(m);
    });
    g.position.set(x, y, z);
    g.rotation.y = a;
    g.userData = { t: 0, T, r: 1, b: new THREE.Group(), pierce: 1 };
    this.scene.add(g);
    this.stars.push(g);
  }
  // impact: a hand-cut burst, plus a line through the target on heavy hits
  star(x, y, z, r, col, a, cut, cam) {
    const mk = (g, c, s, o) => {
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: C(c), depthTest: false, toneMapped: false }));
      m.frustumCulled = false;
      m.renderOrder = o;
      m.scale.setScalar(s);
      return m;
    };
    const G0 = new THREE.Group(),
      g = BURST[(Math.random() * 3) | 0],
      b = new THREE.Group();
    b.add(mk(g, G.uOut.value, 1.22, 10), mk(g, col, 1, 11), mk(g, 0xffffff, 0.6, 12));
    b.rotation.z = Math.random() * TAU;
    G0.add(b);
    if (cut) {
      const l = new THREE.Group();
      const p = mk(CUTG, G.uOut.value, 1, 13),
        q = mk(CUTG, 0xffffff, 1, 14);
      p.scale.set(r * 0 + 2.6 * cut, 0.2, 1);
      q.scale.set(2.45 * cut, 0.11, 1);
      l.add(p, q);
      l.rotation.z = a;
      G0.add(l);
      G0.userData.l = l;
    }
    G0.position.set(x, y, z);
    G0.quaternion.copy(cam.quaternion);
    G0.userData = { ...G0.userData, t: 0, T: cut ? 0.2 : 0.13, r, b };
    this.scene.add(G0);
    this.stars.push(G0);
  }
  ring(x, z, r0, r1, T, col, w = 0.25, y = 0.06) {
    const m = new THREE.Mesh(
      QUAD,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: y < 0.5,
        uniforms: {
          uR: { value: r0 },
          uS: { value: Math.max(r0, r1) + 0.3 },
          uW: { value: w },
          uA: { value: 1 },
          uC: { value: C(col) },
          uRed: { value: 0 },
          uSafe: G.uSafe,
        },
        vertexShader: `varying vec2 v;uniform float uS;void main(){v=position.xz*uS;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x*uS,0.,position.z*uS,1.);}`,
        fragmentShader: `varying vec2 v;uniform float uR,uW,uA,uRed,uSafe;uniform vec3 uC;void main(){float d=abs(length(v)-uR);if(d>uW)discard;vec3 c=uC;if(uSafe>.5&&uRed>.5)c=step(.5,fract(atan(v.x,v.y)*3.8197))>.5?vec3(1.):vec3(.25,0.,.1);gl_FragColor=vec4(c,uA);}`,
      }),
    );
    m.position.set(x, y, z);
    m.frustumCulled = false;
    m.renderOrder = 4;
    m.userData = { t: 0, T, r0, r1, w };
    this.scene.add(m);
    this.rg.push(m);
    return m;
  }
  update(dt, Glint) {
    this.now = (this.now || 0) + dt;
    const o = this.m4;
    this.pt.forEach((p, i) => {
      if (p.t < p.T) {
        p.t += dt;
        p.v.y -= p.g * dt;
        p.p.addScaledVector(p.v, dt);
        if (p.p.y < 0.03) {
          p.p.y = 0.03;
          if (p.spl) {
            this.splat(p.p.x, p.p.z, p.s * 2.6, p.col);
            p.T = 0;
          }
          p.v.multiplyScalar(0.3);
        }
        const k = p.s * (1 - p.t / p.T),
          sp = Math.min(3, p.v.length() * 0.16);
        _p.copy(p.v).normalize();
        this.q.setFromUnitVectors(UP, _p.lengthSq() ? _p : UP);
        o.compose(p.p, this.q, _q.set(k, k * (1 + sp), k));
        if (p.t >= p.T) o.makeScale(0, 0, 0);
        this.im.setMatrixAt(i, o);
      } else if (p.T !== -1) {
        p.T = -1;
        o.makeScale(0, 0, 0);
        this.im.setMatrixAt(i, o);
      }
    });
    this.im.instanceMatrix.needsUpdate = true;
    const keep = (L, f) => {
      for (let i = L.length - 1; i >= 0; i--)
        if (!f(L[i])) {
          this.scene.remove(L[i]);
          L[i].material.dispose();
          if (L[i].geometry !== QUAD) L[i].geometry.dispose();
          L.splice(i, 1);
        }
    };
    keep(this.marks, (m) => {
      const u = m.userData,
        U = m.material.uniforms;
      if (u.kill) return false;
      u.t += dt;
      const k = u.t / u.T;
      if (k < 1) {
        U.uP.value = k;
        return true;
      }
      const q = (u.t - u.T) / 0.14;
      U.uP.value = 1.001 + q;
      U.uF.value = 1 - q * 0.5;
      return q < 1;
    });
    for (let i = this.stars.length - 1; i >= 0; i--) {
      const s = this.stars[i],
        u = s.userData;
      u.t += dt;
      const k = u.t / u.T;
      if (k >= 1) {
        this.scene.remove(s);
        s.traverse((o) => o.material && o.material.dispose());
        this.stars.splice(i, 1);
        continue;
      }
      u.b.scale.setScalar(u.r * (k < 0.25 ? 0.6 + k * 2 : 1.1 * (1 - Math.pow((k - 0.25) / 0.75, 3))));
      if (u.l) u.l.scale.set(1 + k * 0.5, 1 - k, 1);
      if (u.pierce) s.scale.set(1 - k * k, 1, Math.min(1, 0.5 + k * 3));
    }
    keep(this.sl, (m) => {
      m.userData.t += dt;
      const k = m.userData.t / m.userData.T;
      m.material.uniforms.uT.value = k;
      return k < 1;
    });
    keep(this.rg, (m) => {
      const u = m.userData,
        U = m.material.uniforms;
      if (u.live) return !u.dead;
      u.t += dt;
      const k = Math.min(1, u.t / u.T),
        e = 1 - (1 - k) * (1 - k);
      U.uR.value = lerp(u.r0, u.r1, e);
      U.uW.value = u.w * (1 - k * 0.8);
      U.uA.value = 1 - k * k;
      return k < 1;
    });
  }
}
const BURST = [0, 1, 2].map((v) => {
    const s = new THREE.Shape(),
      n = 9;
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * TAU + Math.sin(i * 3.1 + v) * 0.12,
        r = i % 2 ? 0.42 : 0.8 + 0.3 * Math.sin(i * 2.3 + v * 2);
      s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    return new THREE.ShapeGeometry(s);
  }),
  CUTG = (() => {
    const s = new THREE.Shape();
    s.moveTo(-1, 0);
    s.lineTo(0, 1);
    s.lineTo(1, 0);
    s.lineTo(0, -1);
    return new THREE.ShapeGeometry(s);
  })();
const SHARED = { has: (g) => g === PIERCE || g === CUTG || BURST.includes(g) };
const PIERCE = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0.62, 0, 0, 1, -1, 0, 0.62], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
})();
export const QUAD = (() => {
    const g = new THREE.PlaneGeometry(2, 2);
    g.rotateX(-Math.PI / 2);
    return g;
  })(),
  UP = V(0, 1, 0);
export function merge(L) {
  let n = 0,
    m = 0;
  L.forEach((g) => {
    n += g.attributes.position.count;
    m += g.index.count;
  });
  const P = new Float32Array(n * 3),
    N = new Float32Array(n * 3),
    I = [];
  let o = 0;
  L.forEach((g) => {
    P.set(g.attributes.position.array, o * 3);
    N.set(g.attributes.normal.array, o * 3);
    for (const i of g.index.array) I.push(i + o);
    o += g.attributes.position.count;
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  g.setIndex(I);
  return g;
}
export const lathe = (pts, n = 20) =>
  (pts[0][1] > pts[pts.length - 1][1] ? (pts = pts.slice().reverse()) : 0, 1) &&
  new THREE.LatheGeometry(
    pts.map((p) => new THREE.Vector2(p[0], p[1])),
    n,
  );
export const ball = (s = 1, a = 20, b = 14) => new THREE.SphereGeometry(s, a, b);
// curved blade along +y, edge toward +z
export function bladeGeo(L, w = 0.09, curve = 0.16, hook = 0) {
  const g = new THREE.BufferGeometry(),
    P = [],
    I = [],
    n = 14;
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      y = u * L,
      c = -curve * u * u * L + hook * Math.pow(u, 4),
      ww = w * (u > 0.86 ? (1 - u) / 0.14 : 1) * (0.85 + 0.3 * u),
      th = 0.028 * (1 - u * 0.6);
    P.push(0, y, c + ww, th, y, c, 0, y, c - ww * 0.55, -th, y, c);
  }
  for (let i = 0; i < n; i++)
    for (let k = 0; k < 4; k++) {
      const a = i * 4 + k,
        b = i * 4 + ((k + 1) % 4);
      I.push(a, b, a + 4, b, b + 4, a + 4);
    }
  I.push(0, 2, 1, 0, 3, 2);
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}
