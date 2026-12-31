// Shared character building kit (Pip): coloured merged geometry and one character material.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const C = new THREE.Color();
export const TELL = 0xff2e9a;
// part(geo, colour | (x,y,z,c)=>void, {p,r,s, shell, inner}) -> geometry with colour and aFx (x = takes cracks, y = glows during a wind-up)
export function part(geo, color, { p = [0, 0, 0], r = [0, 0, 0], s = 1, shell = 0, inner = 0, bend } = {}) {
  let g = geo.index ? geo.toNonIndexed() : geo; if (g === geo) g = geo.clone();
  const keepN = g.attributes.normal; if (!keepN) g.computeVertexNormals();
  if (bend) { const a = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); bend(v); a.setXYZ(i, v.x, v.y, v.z); } const idx = geo.index ? smooth(geo, a) : null; if (idx) g.setAttribute('normal', idx); else g.computeVertexNormals(); }
  const S = Array.isArray(s) ? s : [s, s, s];
  const n = g.attributes.position.count, col = new Float32Array(n * 3), fx = new Float32Array(n * 2), a = g.attributes.position;
  if (typeof color !== 'function') C.set(color);
  for (let i = 0; i < n; i++) { if (typeof color === 'function') color(C, a.getX(i), a.getY(i), a.getZ(i)); col[i * 3] = C.r; col[i * 3 + 1] = C.g; col[i * 3 + 2] = C.b; fx[i * 2] = shell; fx[i * 2 + 1] = typeof inner === 'function' ? inner(a.getX(i), a.getY(i), a.getZ(i)) : inner; }
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...S)));
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aFx', new THREE.BufferAttribute(fx, 2));
  return g;
}
function smooth(geo, pos) { // smooth normals after a bend, using the original index
  const t = new THREE.BufferGeometry(), n = geo.attributes.position.count, p = new Float32Array(n * 3), ix = geo.index;
  for (let i = 0; i < ix.count; i++) { const k = ix.getX(i); p[k * 3] = pos.getX(i); p[k * 3 + 1] = pos.getY(i); p[k * 3 + 2] = pos.getZ(i); }
  t.setAttribute('position', new THREE.BufferAttribute(p, 3)); t.setIndex(ix); t.computeVertexNormals(); return t.toNonIndexed().attributes.normal;
}
export const merge = list => mergeGeometries(list, false);
export const sph = (r, w = 16, h = 10, ...a) => new THREE.SphereGeometry(r, w, h, ...a);
export const cyl = (a, b, h, n = 12, o = false) => new THREE.CylinderGeometry(a, b, h, n, 1, o);
export const cap = (r, l, n = 10) => new THREE.CapsuleGeometry(r, l, 4, n);
export const cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n);
export const tor = (R, r, a = 8, b = 20, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, a, b, arc);
export const lathe = (pts, n = 28) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n);
export const tube = (pts, r, seg = 12, n = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, n);

// Reflection picture for metal and wet shells: jade ceiling with a bright window, warm sand below.
let white = null; export const WHITE = () => { if (!white) { white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true; } return white; };
let env = null;
export function charEnv(G) {
  if (env) return env;
  const w = 128, h = 64, d = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = y / (h - 1), a = x / w * Math.PI * 2, up = Math.max(0, v - .5) * 2, dn = Math.max(0, .5 - v) * 2, i = (y * w + x) * 4;   // v=1 top
    const band = Math.exp(-(((v - .52) / .05) ** 2)), win = Math.exp(-(((v - .8) / .09) ** 2)) * (.5 + .5 * Math.max(0, Math.cos(a * 2 + .6))) * 3.4 + Math.exp(-(((v - .66) / .025) ** 2)) * Math.max(0, Math.cos(a - 2.2)) * 3;
    d[i] = (up ? .16 + up * .25 : .62 - dn * .42) + band * .75 + win; d[i + 1] = (up ? .5 + up * .3 : .36 - dn * .27) + band * .7 + win * .95; d[i + 2] = (up ? .46 + up * .2 : .24 - dn * .16) + band * .5 + win * .75; d[i + 3] = 1;
  }
  const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.needsUpdate = true;
  const pm = new THREE.PMREMGenerator(G.renderer); env = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose(); return env;
}
// One lit material for all characters. uniforms: uOpen (tell glow), uCrack 0..3, uFlash (white hit flash)
export function charMaterial(G, { rough = .55, metal = 0, env = .55, rim = .5, rimColor = 0xfff0cf, transparent = false, opacity = 1, side, wave = 0, crackScale = 1, iris = 0, move = null, edge = 0 } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal, envMap: charEnv(G), envMapIntensity: env, transparent, opacity, side: side ?? THREE.FrontSide });
  // every character material carries the same texture slots, so they all share one program per side and instancing kind
  m.map = WHITE(); m.emissiveMap = WHITE(); m.bumpMap = WHITE(); m.bumpScale = 0;
  m.alphaToCoverage = !transparent && G.quality !== 'low'; m.userData.char = true; const u = m.userData.u = { uOpen: { value: 0 }, uCrack: { value: 0 }, uFlash: { value: 0 }, uRim: { value: rim }, uEdge: { value: edge }, uRimC: { value: new THREE.Color(rimColor) }, uTell: { value: new THREE.Color(TELL) }, uTime: { value: 0 }, uFade: { value: 0 }, uWave: { value: wave }, uCrS: { value: crackScale }, uIris: { value: iris }, uMove: { value: new THREE.Vector3(...(move || [0, 0, 0])) }, uTint: { value: new THREE.Vector4(1, 1, 1, 0) } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aFx; varying vec2 vFx; varying vec3 vOP; uniform float uTime,uWave; uniform vec3 uMove;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvFx=aFx; vOP=position; if(uMove.z>0.){ float ph=uTime*uMove.z;
#ifdef USE_INSTANCING
 ph+=float(gl_InstanceID)*1.7;
#endif
 transformed.x+=sin(ph+position.z*5.)*uMove.x*max(0.,.35-position.z); float ax=abs(position.x); transformed.y+=sin(ph-ax*1.3)*uMove.y*pow(max(0.,ax-.35),1.4); } if(uWave>0.){ float k=clamp(-position.y,0.,3.); transformed.xz+=vec2(sin(uTime*3.+position.y*5.+position.x*3.),cos(uTime*2.6+position.y*4.3+position.z*3.))*k*uWave; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vFx; varying vec3 vOP; uniform float uFade,uIris,uCrS,uOpen,uCrack,uFlash,uRim,uEdge,uTime; uniform vec3 uRimC,uTell; uniform vec4 uTint;
      vec3 h3(vec3 p){ p=fract(p*vec3(.1031,.11369,.13787)); p+=dot(p,p.yxz+19.19); return fract((p.xxy+p.yxx)*p.zyx); }
      float cell(vec3 p){ vec3 i=floor(p),f=fract(p); float a=9.,b=9.; for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){ vec3 g=vec3(x,y,z); float d=length(g+h3(i+g)-f); if(d<a){b=a;a=d;} else if(d<b) b=d; } return b-a; }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if(uFade>.01){ vec2 sp=mod(gl_FragCoord.xy,4.); float bay=fract((sp.x*2.+sp.y*3.+floor(sp.x*.5)+floor(sp.y*.5)*2.)/8.+.06); if(bay<uFade) discard; }   // screen-door fade when it would hide the hero
      if(uTint.w>0.){ float lm=dot(diffuseColor.rgb,vec3(.3,.6,.1)); diffuseColor.rgb=mix(diffuseColor.rgb,uTint.rgb*(.35+lm*1.5),uTint.w*smoothstep(.12,.22,diffuseColor.g/max(diffuseColor.r,.001))); }
      float crk=0.; if(uCrack>.05&&vFx.x>.5){ float n=h3(floor(vOP*uCrS*1.7+4.)).x; crk=(1.-smoothstep(.02,.05+.03*uCrack,cell(vOP*uCrS*2.6)))*step(n,uCrack*.36+.1); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.01,.04),crk); totalEmissiveRadiance+=uTell*crk*.35; }
      totalEmissiveRadiance+=uTell*vFx.y*uOpen*(.62+.22*sin(uTime*22.));
      diffuseColor.rgb=mix(diffuseColor.rgb,uTell,vFx.y*uOpen*.8);`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-saturate(dot(normalize(normal),normalize(vViewPosition))),3.); outgoingLight+=uRimC*fr*uRim*(.35+.65*saturate(normal.y*.6+.5)); if(uEdge>0.){ float e2=1.-saturate(dot(normalize(vNormal),normalize(vViewPosition))); outgoingLight+=uRimC*smoothstep(.52,.86,e2)*uEdge*(.30+.70*saturate(vNormal.y*.75+.45+vNormal.x*.25)); } if(uIris>0.){ float ir=1.-saturate(dot(normalize(normal),normalize(vViewPosition))); vec3 rb=.5+.5*cos(6.283*(ir*1.25+vOP.y*.18+vec3(.0,.33,.62))); outgoingLight=mix(outgoingLight,outgoingLight*(.55+rb*.95)+rb*.12,uIris*(.35+.65*ir)); } outgoingLight=mix(outgoingLight,vec3(1.05,.95,.8),uFlash);
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'skychar' + (transparent ? 't' : '');
  return m;
}
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const outBack = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export function spring(o, target, k, d, dt) { const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; for (let i = 0; i < n; i++) { o.v += ((target - o.x) * k - o.v * d) * h; o.x += o.v * h; } return o.x; }
// tapered tube: points [x,y,z], radius(u) -> number, flat = squash along the binormal
export function taper(pts, rad, seg = 16, n = 8) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), F = c.computeFrenetFrames(seg, false), g = new THREE.TubeGeometry(c, seg, 1, n), a = g.attributes.position, p = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, p); const r = Math.max(.002, rad(i / seg)); for (let j = 0; j <= n; j++) { const k = i * (n + 1) + j; q.fromBufferAttribute(a, k).sub(p).multiplyScalar(r).add(p); a.setXYZ(k, q.x, q.y, q.z); } } g.computeVertexNormals(); return g;
}
