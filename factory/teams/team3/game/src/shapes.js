// shapes.js (tull) - tiny geometry kit: everything in the game is lofted rings, flat shaded,
// vertex coloured, merged. One material, one draw call per character or map chunk.
import * as THREE from 'three';

const _m = new THREE.Matrix4(), _e = new THREE.Euler(), _q = new THREE.Quaternion(),
  _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();

const RING = {
  4: [[1, 1], [-1, 1], [-1, -1], [1, -1]],
  8: [[1, .5], [.5, 1], [-.5, 1], [-1, .5], [-1, -.5], [-.5, -1], [.5, -1], [1, -.5]],
};
function ringPts(n) {
  if (!RING[n]) RING[n] = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + Math.PI / n; return [Math.cos(a), Math.sin(a)]; });
  return RING[n];
}

export class Builder {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.glow = []; this.skin = []; this.bone = 0; this.origin = [0, 0, 0]; }

  _tri(a, b, c, col, shade, glow, N) {
    const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz); if (l < 1e-9) return;
    nx /= l; ny /= l; nz /= l;
    const o = this.origin;
    let q = 0;
    for (const v of [a, b, c]) {
      const s = N && N[q++]; this.pos.push(v.x + o[0], v.y + o[1], v.z + o[2]); if (s) this.nor.push(s.x, s.y, s.z); else this.nor.push(nx, ny, nz);
      this.col.push(col.r * shade, col.g * shade, col.b * shade); this.glow.push(glow); this.skin.push(v.b ?? this.bone);
    }
  }

  // rings: [[y, halfX, halfZ, offX?, offZ?], ...] bottom to top; n: 4 box, 8 chamfered box, other = round
  // o.rb: bone index per ring, for cloth and joints that should bend smoothly
  // o: {p:[x,y,z], r:[x,y,z], s:scale, glow:0..n, ao:0..1}
  loft(rings, n, color, o = {}) {
    const pts = ringPts(n), p = o.p || [0, 0, 0], r = o.r || [0, 0, 0], s = o.s ?? 1, glow = o.glow || 0, ao = o.ao ?? .22;
    _s.set(...(Array.isArray(s) ? s : [s, s, s]));
    _m.compose(_p.set(...p), _q.setFromEuler(_e.set(r[0], r[1], r[2], 'YXZ')), _s);
    const col = _c.set(color).clone();
    const V = rings.map(([y, a, b, ox = 0, oz = 0], i) => pts.map(([x, z]) => { const v = new THREE.Vector3(x * a + ox, y, z * b + oz).applyMatrix4(_m); if (o.rb) v.b = o.rb[i]; return v; }));
    const y0 = rings[0][0], y1 = rings[rings.length - 1][0], sh = y => 1 - ao + ao * 1.35 * (y - y0) / ((y1 - y0) || 1);
    // round parts (9 sides or more) are smooth shaded: suits and tanks read as moulded, plates stay faceted
    let S = null;
    if (o.smooth ?? n >= 9) {
      S = V.map(r => r.map(() => new THREE.Vector3())); const f = new THREE.Vector3(), g = new THREE.Vector3();
      for (let i = 0; i < V.length - 1; i++) for (let j = 0; j < n; j++) { const j2 = (j + 1) % n; f.subVectors(V[i + 1][j2], V[i][j]).cross(g.subVectors(V[i][j2], V[i + 1][j])).normalize().negate();
        g.subVectors(V[i][j], V[i][(j + (n >> 1)) % n]); if (f.dot(g) < 0) f.negate(); S[i][j].add(f); S[i][j2].add(f); S[i + 1][j].add(f); S[i + 1][j2].add(f); }
      for (const r of S) for (const v of r) v.normalize();
    }
    for (let i = 0; i < V.length - 1; i++) {
      const k = sh((rings[i][0] + rings[i + 1][0]) / 2);
      for (let j = 0; j < n; j++) { const j2 = (j + 1) % n, A = V[i][j], B = V[i][j2], C = V[i + 1][j2], D = V[i + 1][j]; this._tri(A, D, C, col, k, glow, S && [S[i][j], S[i + 1][j], S[i + 1][j2]]); this._tri(A, C, B, col, k, glow, S && [S[i][j], S[i + 1][j2], S[i][j2]]); }
    }
    const T = V[V.length - 1], B = V[0];
    for (let j = 1; j < n - 1; j++) { this._tri(T[0], T[j + 1], T[j], col, 1.08, glow); this._tri(B[0], B[j], B[j + 1], col, 1 - ao, glow); }
    return this;
  }
  box(w, h, d, color, o = {}) { return this.loft([[-h / 2, w / 2, d / 2], [h / 2, w / 2, d / 2]], 4, color, o); }
  // chamfered block: catches a highlight edge, reads as machined metal
  block(w, h, d, color, o = {}) {
    const b = Math.min(w, h, d) * (o.bevel ?? .18), x = w / 2, y = h / 2, z = d / 2;
    return this.loft([[-y, x - b, z - b], [-y + b, x, z], [y - b, x, z], [y, x - b, z - b]], 4, color, o);
  }
  cyl(r, h, n, color, o = {}) { return this.loft([[-h / 2, r, r], [h / 2, o.top ?? r, o.top ?? r]], n, color, o); }
  // flat ring segment band, axis = y
  hoop(R, w, h, n, color, o = {}) {
    const a0 = o.from ?? 0, a1 = o.to ?? Math.PI * 2, [px, py, pz] = o.p || [0, 0, 0];
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * (i + .5) / n, len = 2 * R * Math.tan((a1 - a0) / n / 2) * 1.04;
      this.box(len, h, w, color, { ...o, p: [px + Math.sin(a) * R, py, pz + Math.cos(a) * R], r: [0, a, 0] });
    }
    return this;
  }
  geometry(skinned = false) {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.pos, 3)); g.setAttribute('normal', f(this.nor, 3));
    g.setAttribute('color', f(this.col, 3)); g.setAttribute('glow', f(this.glow, 1));
    if (skinned) {
      const n = this.skin.length, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) { si[i * 4] = this.skin[i]; sw[i * 4] = 1; }
      g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    }
    g.computeBoundingSphere(); return g;
  }
}

// Shared lit material: vertex colours, per-vertex glow, optional flash and a cool rim so figures separate from black ground.
export function litMaterial({ rim = 0, ground = false } = {}) {
  const u = { uFlash: { value: 0 }, uFlashCol: { value: new THREE.Color('#fff4e4') }, uHot: { value: 0 }, uPower: { value: 1 }, uJet: { value: 0 } };
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.userData.u = u;
  m.customProgramCacheKey = () => 'lit' + (rim ? 1 : 0) + (ground ? 1 : 0);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow; varying float vGlow; varying vec3 vW;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vGlow = glow; vec4 ww = vec4(transformed,1.);
        #ifdef USE_INSTANCING
          ww = instanceMatrix * ww;
        #endif
        vW = (modelMatrix * ww).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying float vGlow; varying vec3 vW; uniform float uFlash, uHot, uPower, uJet; uniform vec3 uFlashCol;
        float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
        float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${ground ? `float g1=vn(vW.xz*.22), g2=vn(vW.xz*1.7+9.), g3=vn(vW.xz*7.);
          diffuseColor.rgb *= .62 + .5*g1 + .28*(g2-.5) + .22*(g3-.5);` : `diffuseColor.rgb *= .9 + .2*vn((vW.xz+vW.y)*5.);`}`)
      .replace('#include <emissivemap_fragment>', `
        totalEmissiveRadiance += (vGlow > 8. ? vec3(1.,.9,.72) * uJet * 4. : mix(vColor, vec3(1.,.2,.04) * step(.3, vGlow) + vColor * step(vGlow, .3), min(1., uHot * 2.4)) * vGlow * uPower);
        { float hr = 1. - clamp(dot(normalize(vViewPosition), normalize(vNormal)),0.,1.); totalEmissiveRadiance += vec3(1.,.2,.04) * uHot * .55*hr*hr*hr; }
        ${rim ? 'float rr = pow(1. - clamp(dot(normalize(vViewPosition), normalize(vNormal)),0.,1.), 2.5); totalEmissiveRadiance += vec3(.20,.25,.34) * rr;' : ''}`)
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, uFlashCol, uFlash);\n#include <opaque_fragment>');
  };
  return m;
}
