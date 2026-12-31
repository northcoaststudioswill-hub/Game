// Tolly (Pip): a kid under a bell far too big for them. Model, procedural animation, rope tail, clapper, target marker, landing shadow.
import * as THREE from 'three';
import { slip, pose } from '../cine/acting.js';
import { WHITE, part, merge, sph, cyl, tor, lathe, tube, charMaterial, lerp, clamp, ease, damp, spring, outBack } from './build.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, UP = V(0, 1, 0);
export const SCARLET = 0xff3b2f, GOLD = 0xffe7a0;
const HIP = .88, RIM = .42;
// bell outline from rim to crown: radius, height above the rim
const PROFILE = new THREE.CatmullRomCurve3([[.62, 0], [.6, .05], [.535, .15], [.485, .3], [.455, .46], [.44, .62], [.41, .76], [.335, .88], [.2, .955], [.001, .975]].map(p => V(p[0], p[1], 0)), false, 'centripetal').getSpacedPoints(90);
const radiusAt = y => { if (y <= 0) return PROFILE[0].x; for (let i = 1; i < PROFILE.length; i++) if (PROFILE[i].y >= y) { const a = PROFILE[i - 1], b = PROFILE[i], t = (y - a.y) / Math.max(1e-5, b.y - a.y); return lerp(a.x, b.x, t); } return 0; };
const chip = p => { p = Math.atan2(Math.sin(p - 3.0), Math.cos(p - 3.0)); const a = Math.abs(p) / .62; return a >= 1 ? 0 : .15 * Math.pow(1 - a * a, .8) + .02 * Math.sin(p * 9) * (1 - a); };
const arch = p => { p = Math.atan2(Math.sin(p), Math.cos(p)); if (Math.abs(p) > 2) return chip(p); const a = Math.abs(p) / (p > 0 ? .86 : .8); return a >= 1 ? 0 : .47 * Math.pow(1 - a * a * a, .75) + (p < 0 ? .02 * Math.sin(a * PI) : 0); };   // the face opening, a big chip in the front

function bellPoint(phi, y, out) { let r = radiusAt(y); const dent = Math.exp(-(((phi - 2.25) / .3) ** 2) - (((y - .42) / .15) ** 2)) * .055; r -= dent; return out.set(Math.sin(phi) * r, y, Math.cos(phi) * r); }
function bellGeometry() {
  const cols = 112, rows = 26, pos = [], uv = [], ix = [], p = V();
  for (let j = 0; j <= cols; j++) {
    const phi = j / cols * 2 * PI, y0 = arch(phi); let i0 = PROFILE.findIndex(q => q.y >= y0 - 1e-4);
    for (let i = 0; i <= rows; i++) { const y = i === 0 ? y0 : PROFILE[Math.min(90, Math.round(lerp(i0, 90, i / rows)))].y; bellPoint(phi, Math.max(y, y0), p); pos.push(p.x, p.y, p.z); uv.push(j / cols, p.y / .975); }
  }
  for (let j = 0; j < cols; j++) for (let i = 0; i < rows; i++) { const a = j * (rows + 1) + i, b = a + rows + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  const N = g.attributes.normal; for (let i = 0; i <= rows; i++) { const b = cols * (rows + 1) + i, x = N.getX(i) + N.getX(b), y = N.getY(i) + N.getY(b), z = N.getZ(i) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(i, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
  const n = pos.length / 3; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); g.setAttribute('aFx', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  return g;
}
// Bell finishes, bought with pearls banked over all levels. g = metal gradient, d/l = engraving dark/light, pat = patina amount
export const FINISHES = [
  { id: 'brass', name: 'Old Brass', cost: 0, g: ['#a85f1c', '#e0952f', '#f7ae45', '#cc7d26'], d: '#8a4c17', l: '#ffd377', pat: 1, tint: null, em: 0x5a2404, ei: .5 },
  { id: 'copper', name: 'Kettle Copper', cost: 30, g: ['#7a2f18', '#c4552c', '#e8794a', '#a8432a'], d: '#5a1c10', l: '#ffb48a', pat: .5, tint: 0xd8693c, ts: .9, em: 0x5a1a08, ei: .5 },
  { id: 'verdigris', name: 'Sea Green', cost: 80, g: ['#1d5c55', '#3f9c88', '#62bda2', '#2f7d70'], d: '#123f3c', l: '#f0b85a', pat: 0, metal: .35, rough: .55, tint: 0xd9983c, ts: .6, em: 0x0c3a34, ei: .5 },
  { id: 'porcelain', name: 'Blue Porcelain', cost: 140, g: ['#a9b4c4', '#bcc6d3', '#c6cfda', '#aab6c6'], d: '#1c3f9e', l: '#2a57c4', pat: 0, metal: .02, rough: .14, bump: .5, tint: 0x2f56b8, ts: 1, em: 0x1a2030, ei: .25, art: 'porcelain' },
  { id: 'reef', name: 'Reef Crust', cost: 200, g: ['#5b3a6e', '#8a5596', '#a86fae', '#6d4584'], d: '#3a2050', l: '#ffb6a0', pat: .5, metal: .15, rough: .7, tint: 0xe8806a, ts: .9, em: 0x2a1236, ei: .4, art: 'reef' },
  { id: 'midnight', name: 'Midnight', cost: 270, g: ['#141a4a', '#1c2560', '#141c52', '#0c1238'], d: '#070a26', l: '#6f86e8', pat: 0, metal: .55, rough: .22, tint: 0xb9c8ff, ts: .95, em: 0xffffff, ei: 1.1, art: 'stars' },
  { id: 'kintsugi', name: 'Mended Gold', cost: 340, g: ['#17171c', '#26262e', '#30303a', '#1c1c24'], d: '#0c0c10', l: '#4a4a58', pat: 0, metal: .3, rough: .3, tint: 0xffc048, ts: .4, em: 0xffffff, ei: .9, art: 'kintsugi' },
];
function bellTextures(F) {
  const W = 1024, H = 512, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, A = mk(), B = mk(), a = A.getContext('2d'), b = B.getContext('2d'), metalish = !F.art || F.art === 'reef';
  let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, Y = v => (1 - v) * H;
  const gr = a.createLinearGradient(0, H, 0, 0); F.g.forEach((c, i) => gr.addColorStop([0, .14, .6, 1][i], c)); a.fillStyle = gr; a.fillRect(0, 0, W, H); b.fillStyle = '#808080'; b.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { const x = R() * W, y = R() * H, r = 8 + R() * 38; const g = a.createRadialGradient(x, y, 0, x, y, r); const c = R() > .5 ? '255,232,190' : '40,14,20'; g.addColorStop(0, `rgba(${c},${metalish ? .13 : .04})`); g.addColorStop(1, `rgba(${c},0)`); a.fillStyle = g; a.fillRect(x - r, y - r, 2 * r, 2 * r); }
  const both = f => { f(a, 0); f(b, 1); }, band = (v, h, raise) => both((c, k) => { c.fillStyle = k ? (raise ? '#e8e8e8' : '#202020') : (raise ? F.l : F.d); c.fillRect(0, Y(v) - h / 2, W, h); });
  band(.085, 7, 0); band(.115, 12, 1); band(.145, 5, 0); band(.3, 5, 0); band(.325, 9, 1); band(.655, 9, 1); band(.68, 5, 0); band(.85, 6, 0); band(.875, 10, 1);
  // engraved sea scroll and little fish round the waist
  both((c, k) => { c.strokeStyle = k ? '#141414' : F.d; c.lineWidth = 8; c.lineCap = 'round'; const n = 12, s = W / n;
    for (let i = 0; i < n; i++) { const x = i * s + s / 2, y = Y(.43); c.beginPath(); for (let t = 0; t <= 1; t += .04) { const an = -.4 + t * 5.2, r = (1 - t * .82) * 30; c.lineTo(x + Math.cos(an) * r, y - Math.sin(an) * r); } c.stroke(); c.beginPath(); c.moveTo(x + 27, y + 12); c.quadraticCurveTo(x + s * .55, y + 40, x + s - 30, y + 4); c.stroke();
      if (i % 2) { const fx = x + s * .5, fy = Y(.575); c.beginPath(); c.ellipse(fx, fy, 17, 8, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(fx - 17, fy); c.lineTo(fx - 30, fy - 9); c.lineTo(fx - 30, fy + 9); c.closePath(); c.stroke(); } else { c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(x + s * .5, Y(.575), 6, 0, 7); c.fill(); } } });
  both((c, k) => { for (let i = 0; i < 44; i++) { c.fillStyle = k ? '#fff' : F.l; c.beginPath(); c.arc((i + .5) * W / 44, Y(.765), 7, 0, 7); c.fill(); } });
  // patina: sea green, thick at the rim and in patches under the crown
  for (let i = 0; i < 230 * F.pat; i++) { const x = R() * W, top = R() > .72, y = top ? Y(.9 + R() * .1) : Y(R() * R() * .16), r = 5 + R() * 20, g = a.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(64,168,148,.75)'); g.addColorStop(.7, 'rgba(64,168,148,.4)'); g.addColorStop(1, 'rgba(64,168,148,0)'); a.fillStyle = g; a.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 9 * F.pat; i++) { const x = R() * W; a.fillStyle = 'rgba(70,170,150,.35)'; a.fillRect(x, Y(.3), 4 + R() * 6, 30 + R() * 50); }
  // the back is what players see most: a big riveted copper patch and a stapled crack running up from the chip
  const px = W * .575, py = Y(.47); a.save(); b.save(); for (const c of [a, b]) { c.translate(px, py); c.rotate(.13); } a.fillStyle = '#4a2208'; a.fillRect(-72, -84, 144, 168); a.fillStyle = '#c2502c'; a.fillRect(-65, -77, 130, 154); a.fillStyle = 'rgba(255,190,130,.4)'; a.fillRect(-65, -77, 130, 14); a.fillStyle = 'rgba(80,20,10,.3)'; a.fillRect(-65, 58, 130, 19); b.fillStyle = '#f6f6f6'; b.fillRect(-65, -77, 130, 154);
  for (const c of [a, b]) { c.strokeStyle = c === a ? '#ffd98c' : '#fff'; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 10; i++) { const r = i % 2 ? 15 : 35, q = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(q) * r, Math.sin(q) * r * 1.1); } c.closePath(); c.stroke(); }
  for (const [x, y] of [[-51, -62], [51, -62], [-51, 62], [51, 62], [-51, 0], [51, 0], [0, -64], [0, 64]]) { a.fillStyle = '#ffe2a0'; a.beginPath(); a.arc(x, y, 8, 0, 7); a.fill(); b.fillStyle = '#fff'; b.beginPath(); b.arc(x, y, 8, 0, 7); b.fill(); } a.restore(); b.restore();
  const crack = [[.452, .12], [.462, .22], [.448, .33], [.463, .45], [.452, .58], [.459, .68]]; for (const c of [a, b]) { c.strokeStyle = c === a ? '#3a1806' : '#000'; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath(); for (const [u, v] of crack) c.lineTo(u * W, Y(v)); c.stroke(); for (let i = 0; i < 5; i++) { const x = (crack[i][0] + crack[i + 1][0]) / 2 * W, y = Y((crack[i][1] + crack[i + 1][1]) / 2); c.strokeStyle = c === a ? '#fff0c8' : '#fff'; c.lineWidth = 9; c.beginPath(); c.moveTo(x - 20, y - 4); c.lineTo(x + 20, y + 4); c.stroke(); } }
  if (metalish) { a.strokeStyle = 'rgba(255,240,200,.45)'; a.lineWidth = 1.5; for (let i = 0; i < 40; i++) { const x = R() * W, y = Y(.15 + R() * .6); a.beginPath(); a.moveTo(x, y); a.lineTo(x + (R() - .5) * 60, y + (R() - .5) * 26); a.stroke(); } }
  let E = null; const glow = () => { E = mk(); const e = E.getContext('2d'); e.fillStyle = '#000'; e.fillRect(0, 0, W, H); return e; };
  if (F.art === 'porcelain') { // brushed waves, clouds and herons in two blues
    a.lineCap = 'round'; for (let i = 0; i < 15; i++) { const x = (i + .5) * W / 15; for (let k = 0; k < 4; k++) { a.strokeStyle = k % 2 ? '#5f86dc' : '#1f449f'; a.lineWidth = 5; a.beginPath(); a.arc(x, Y(.17), 30 - k * 8, Math.PI, 0); a.stroke(); } }
    for (let i = 0; i < 7; i++) { const x = (i + .2) * W / 7, y = Y(.74 - (i % 2) * .02); a.fillStyle = 'rgba(60,105,205,.5)'; for (const [dx, r] of [[-18, 9], [0, 13], [18, 9]]) { a.beginPath(); a.arc(x + dx, y, r, 0, 7); a.fill(); } } }
  if (F.art === 'stars') { const e = glow(); a.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const x = R() * W, y = R() * H, r = 60 + R() * 110, q = a.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${R() > .5 ? '90,60,170' : '30,90,160'},.5)`); q.addColorStop(1, 'rgba(0,0,0,0)'); a.fillStyle = q; a.fillRect(x - r, y - r, 2 * r, 2 * r); } a.globalCompositeOperation = 'source-over';
    const star = (c, x, y, r) => { c.beginPath(); for (let k = 0; k < 8; k++) { const q = k * Math.PI / 4, p = k % 2 ? r * .28 : r; c.lineTo(x + Math.cos(q) * p, y + Math.sin(q) * p); } c.closePath(); c.fill(); }; for (let i = 0; i < 170; i++) { const x = R() * W, y = R() * H, r = i < 26 ? 9 + R() * 9 : 1.6 + R() * 3, col = ['#fff4c8', '#bcd2ff', '#ffd9f0'][i % 3]; for (const c of [a, e]) { c.fillStyle = col; star(c, x, y, r); } } }
  if (F.art === 'kintsugi') { const e = glow(); const vein = (x, y, q, n, w) => { const p = [[x, y]]; for (let i = 0; i < n; i++) { q += (R() - .5) * 1.1; x += Math.cos(q) * 34; y += Math.sin(q) * 34; p.push([x, y]); if (w > 5 && R() < .33) vein(x, y, q + (R() > .5 ? 1 : -1), 4, w * .6); } for (const [c, col, k] of [[a, '#ffcf5a', 1], [b, '#fff', 1.2], [e, '#ffb938', .8]]) { c.strokeStyle = col; c.lineWidth = w * k; c.lineJoin = c.lineCap = 'round'; c.beginPath(); for (const [u, v] of p) c.lineTo(u, v); c.stroke(); } }; for (let i = 0; i < 9; i++) vein((i + R() * .6) * W / 9, H * (R() > .4 ? 1 : .1), R() > .5 ? -1.3 : -1.8, 11, 9); }
  const T = c => { const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t; }; const map = T(A); map.colorSpace = THREE.SRGBColorSpace; const em = E && T(E); if (em) em.colorSpace = THREE.SRGBColorSpace; return { map, bump: T(B), em };
}
function eyeMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uBlink: { value: 0 }, uLook: { value: new THREE.Vector2() }, uWide: { value: 1 }, uLid: { value: 0 }, uHappy: { value: 0 }, uDizzy: { value: 0 }, uGlow: { value: 1 } },
    vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vP=position; vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vP; varying vec3 vN; uniform float uBlink,uWide,uLid,uHappy,uDizzy,uGlow; uniform vec2 uLook;
      float eye(vec2 p,float s){ p.x*=s; vec2 r=vec2(.062,.098)*uWide; r.y*=max(.07,1.-uBlink); float e=(length(p/r)-1.)*min(r.x,r.y); e=max(e,(p.y-(.075-p.x*.9)*mix(1.,.2,uLid)-(1.-uLid)*.2));
        float h=abs(length(p-vec2(0.,-.035))-.066)-.02; h=max(h,-(p.y+.02)); e=mix(e,h,step(.5,uHappy)); vec2 q=abs(p); float x=max(abs(q.x-q.y)*.7-.017,max(q.x,q.y)-.062); return mix(e,x,step(.5,uDizzy)); }
      void main(){ vec3 c=mix(vec3(.018,.008,.02),vec3(.07,.025,.04),pow(1.-abs(vN.z),2.));
        if(vP.z>0.){ vec2 p=vP.xy-uLook; float d=min(eye(p-vec2(.135,0.),1.),eye(p+vec2(.135,0.),-1.)); float a=1.-smoothstep(-.004,.006,d); c+=vec3(1.,.55,.16)*exp(-max(d,0.)*17.)*.34*uGlow; vec3 e=mix(vec3(1.,.72,.26),vec3(1.,.93,.68),smoothstep(0.,-.05,d))*1.12*uGlow; c=mix(c,e,a);} gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
}
// ---- a round tube whose points are rewritten every frame
class Tube {
  constructor(rings, sides, mat) {
    this.n = rings; this.s = sides; const c = rings * (sides + 1), ix = []; this.pos = new Float32Array(c * 3); this.nor = new Float32Array(c * 3); this.uv = new Float32Array(c * 2);
    for (let i = 0; i < rings - 1; i++) for (let j = 0; j < sides; j++) { const a = i * (sides + 1) + j, b = a + sides + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = this.geo = new THREE.BufferGeometry(); for (const [k, v, m] of [['position', this.pos, 3], ['normal', this.nor, 3], ['uv', this.uv, 2]]) g.setAttribute(k, new THREE.BufferAttribute(v, m).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(c * 3).fill(1), 3)); g.setAttribute('aFx', new THREE.BufferAttribute(new Float32Array(c * 2), 2)); g.setIndex(ix);
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.T = V(); this.N = V(1, 0, 0); this.B = V();
  }
  update(pts, rad) {
    let len = 0; const { T, N, B, n, s } = this; N.set(1, 0, .2);
    for (let i = 0; i < n; i++) {
      const p = pts[i]; T.copy(pts[Math.min(n - 1, i + 1)]).sub(pts[Math.max(0, i - 1)]); if (T.lengthSq() < 1e-9) T.set(0, -1, 0); T.normalize(); N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-4) N.set(T.y, -T.x, .1).addScaledVector(T, -(T.y * T.y - T.x * T.y)); N.normalize(); B.crossVectors(T, N); if (i) len += p.distanceTo(pts[i - 1]); const r = rad(i / (n - 1));
      for (let j = 0; j <= s; j++) { const a = j / s * 2 * PI, c = Math.cos(a), d = Math.sin(a), k = i * (s + 1) + j, x = N.x * c + B.x * d, y = N.y * c + B.y * d, z = N.z * c + B.z * d; this.nor[k * 3] = x; this.nor[k * 3 + 1] = y; this.nor[k * 3 + 2] = z; this.pos[k * 3] = p.x + x * r; this.pos[k * 3 + 1] = p.y + y * r; this.pos[k * 3 + 2] = p.z + z * r; this.uv[k * 2] = j / s; this.uv[k * 2 + 1] = len * 4.5; }
    }
    const A = this.geo.attributes; A.position.needsUpdate = A.normal.needsUpdate = A.uv.needsUpdate = true;
  }
}
function ropeTexture() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#ff3b2f'; x.fillRect(0, 0, 64, 64); x.lineWidth = 9; for (let i = -2; i < 5; i++) { x.strokeStyle = '#8e0f16'; x.beginPath(); x.moveTo(i * 32, 64); x.lineTo(i * 32 + 64, 0); x.stroke(); x.strokeStyle = '#ff8a70'; x.lineWidth = 4; x.beginPath(); x.moveTo(i * 32 + 15, 64); x.lineTo(i * 32 + 79, 0); x.stroke(); x.lineWidth = 9; } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; }

export function makeTolly(G) {
  const root = new THREE.Group(), body = new THREE.Group(), inner = new THREE.Group(), bell = new THREE.Group(), kid = new THREE.Group();
  root.name = 'tolly'; root.add(body); body.add(inner); inner.position.y = -HIP; inner.add(kid, bell); bell.position.y = RIM;
  const add = (p, g, m, sh = true) => { const o = new THREE.Mesh(g, m); o.castShadow = sh; o.receiveShadow = false; p.add(o); return o; };
  // bell
  const brass = charMaterial(G, { rough: .24, metal: .88, env: .95, rim: .55, rimColor: 0xffe2a8, edge: .85 }); brass.emissive = new THREE.Color();
  const trim = charMaterial(G, { rough: .32, metal: .75, env: 1.1, rim: .5, rimColor: 0xffe2a8, edge: .7 });
  const cloth = charMaterial(G, { rough: .8, env: .35, rim: .55, edge: .5 }), rag = charMaterial(G, { rough: .75, env: .35, rim: .4, rimColor: 0xffb090, edge: .4 }); rag.emissive = new THREE.Color(SCARLET); rag.emissiveIntensity = .16;
  const bg = bellGeometry(); add(bell, bg, brass); add(bell, bg, new THREE.MeshBasicMaterial({ color: 0x1d0c0c, side: THREE.BackSide }), false);
  const lip = []; for (let j = 0; j < 72; j++) { const phi = j / 72 * 2 * PI, y = arch(phi), p = V(); bellPoint(phi, y, p); lip.push(p); }
  const lipG = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lip, true, 'centripetal'), 150, .038, 8, true);
  const trimG = merge([part(lipG, (c, x, y) => c.set(y < .1 ? 0xa56a22 : 0xe89a35)),
    part(tor(.1, .036, 8, 18), 0xe8a436, { p: [0, 1.045, 0], r: [0, PI / 2, 0] }), part(cyl(.13, .19, .05, 16), 0xc98225, { p: [0, .965, 0] }),
    part(tor(.055, .03, 7, 14), SCARLET, { p: [0, 1.12, -.02], r: [.3, PI / 2, 0] })]); add(bell, trimG, trim);
  add(bell, merge([...[0, 1, 2].map(i => part(tor([.29, .26, .21][i], .036, 8, 30), i % 2 ? 0xd62a22 : SCARLET, { p: [0, .895 + i * .04, 0], r: [PI / 2 + (i - 1) * .05, 0, 0] })), part(sph(.075, 12, 9), SCARLET, { p: [0, .86, -.34] }), ...[-1, 1].map(q => part(tor(.1, .034, 8, 18), SCARLET, { p: [q * .13, .87, -.35], r: [.35, q * .5, 0], s: [1.15, .72, 1] })), ...[-1, 1].map(q => part(tube([[0, .86, -.36], [q * .07, .76, -.44], [q * .1, .62, -.475]], .03, 8, 7), 0xd62a22))]), rag);
  // the kid: dark head with glowing eyes, boots, mittens
  const eyeM = eyeMaterial(), head = add(kid, new THREE.SphereGeometry(.4, 24, 16), eyeM, false); head.position.set(0, .64, .05); head.scale.set(1, .95, .98);
  const NAVY = 0x2b3a78, CREAM = 0xfff0d2;
  const boot = side => merge([
    part(cyl(.09, .095, .34, 12), (c, x, y) => c.set(Math.floor((y + .2) * 14) % 2 ? 0xfff0d2 : 0xe2473c), { p: [0, -.07, 0] }),
    part(cyl(.125, .115, .16, 14), NAVY, { p: [0, -.3, -.01] }), part(tor(.125, .034, 7, 18), CREAM, { p: [0, -.225, -.01], r: [PI / 2, 0, 0] }),
    part(sph(.15, 16, 12), NAVY, { p: [0, -.365, .1], s: [1, .78, 1.28] }), part(sph(.118, 12, 9), 0x3d51a0, { p: [0, -.35, .17], s: [1, .7, .95] }),
    part(cyl(.15, .158, .05, 18), CREAM, { p: [0, -.445, .09], s: [1, 1, 1.32] }), part(cyl(.1, .1, .02, 14), 0xe2473c, { p: [0, -.473, .15], s: [1, 1, 1.05] }), part(tor(.115, .012, 5, 20), 0xc9a98a, { p: [0, -.47, .09], r: [PI / 2, 0, 0], s: [1, 1.32, 1] }), part(cyl(.028, .028, .04, 8), 0xffc552, { p: [side * .115, -.32, .03], r: [0, 0, PI / 2] })]);
  const legs = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .2, .47, 0); add(g, boot(s), cloth); kid.add(g); return g; });
  const mittG = merge([part(sph(.1, 14, 10), CREAM, { s: [.95, 1.05, .8] }), part(sph(.048, 10, 8), CREAM, { p: [.075, .03, .04] }), part(tor(.07, .03, 7, 14), SCARLET, { p: [0, -.085, 0], r: [PI / 2, 0, 0] })]);
  const mitts = [-1, 1].map(s => { const m = add(kid, mittG, cloth); m.scale.x = -s; return m; });
  const sleeveG = part(cyl(.05, .062, 1, 9).translate(0, .5, 0), (c, x, y) => c.set(y > .78 ? CREAM : NAVY)), sleeves = [0, 1].map(() => add(kid, sleeveG, cloth)), shoulder = V();
  // wardrobe
  const reef = new THREE.Group(); bell.add(reef); reef.visible = false; let texId = {}, finish = null;
  function setFinish(id) { const F = FINISHES.find(f => f.id === id) || FINISHES[0]; if (finish === F.id) return F; finish = F.id; const T = texId[F.id] ??= bellTextures(F); brass.map = T.map; brass.bumpMap = T.bump; brass.bumpScale = 2.2 * (F.bump ?? 1); brass.metalness = F.metal ?? .88; brass.roughness = F.rough ?? .24; brass.emissive.set(F.em); brass.emissiveIntensity = F.ei; brass.emissiveMap = T.em || WHITE();
    const u = trim.userData.u.uTint.value; u.w = F.tint ? F.ts : 0; if (F.tint) { const c = new THREE.Color(F.tint); u.x = c.r; u.y = c.g; u.z = c.b; }
    if (F.art === 'reef' && !reef.children.length) { const b = [], cols = [0xe8604a, 0xf0a24a, 0x2aa79a, 0xd9679a, 0xe8c8a0]; let sd = 21; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, n = V(); for (let i = 0; i < 46; i++) { const f = 1.3 + R() * 3.9, y = R() * .86 + .03, c = cols[i % 5], r = radiusAt(y), s = .032 + R() * .034, p = [Math.sin(f) * r, y, Math.cos(f) * r]; n.set(Math.sin(f), .35, Math.cos(f)).normalize(); const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, n)), r0 = [e.x, e.y, e.z];
        if (i % 3 === 0) b.push(part(lathe([[1, 0], [.65, 1], [.45, 1.05], [.35, .7], [.001, .5]], 8), 0xdcbfa6, { p, r: r0, s })); else if (i % 3 === 1) for (let k = 0; k < 3; k++) { const h = .06 + R() * .08, a = R() * 6; b.push(part(cyl(.018, .026, h, 6), c, { p: [p[0] + n.x * h * .5 + Math.cos(a) * .04, p[1] + h * .3, p[2] + n.z * h * .5 + Math.sin(a) * .04], r: r0 }), part(sph(.022, 7, 5), 0xe8cdb0, { p: [p[0] + n.x * h + Math.cos(a) * .04, p[1] + h * .5, p[2] + n.z * h + Math.sin(a) * .04] })); } else b.push(part(sph(s * 1.3, 9, 7), c, { p, s: [1, .8, 1] })); } add(reef, merge(b), cloth); }
    reef.visible = F.art === 'reef'; return F; }
  G.scene.add(root);
  // lantern glow for the deep: a soft halo at the mouth of the bell
  let moteT = 0; const lamp = new THREE.Sprite(new THREE.SpriteMaterial()); lamp.material = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { a: { value: .5 } }, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.); m.xy+=position.xy*4.6; gl_Position=projectionMatrix*m; }', fragmentShader: 'varying vec2 v; uniform float a; void main(){ float r=length(v); float k=pow(max(0.,1.-r),2.6); gl_FragColor=vec4(vec3(1.,.66,.3)*k*a*.55,1.); }' }); lamp.frustumCulled = false; lamp.position.set(0, .6, 0); lamp.visible = false; root.add(lamp);
  // rope and clapper
  const ropeM = charMaterial(G, { rough: .7, env: .4, rim: .35, rimColor: 0xffb090 }); ropeM.map = ropeTexture(); ropeM.emissive = new THREE.Color(SCARLET); ropeM.emissiveIntensity = .28;
  const RINGS = 34, N = 12, SEG = 1.2 / (N - 1), rope = new Tube(RINGS, 7, ropeM), pts = Array.from({ length: RINGS }, () => V()), node = Array.from({ length: N }, () => V()), prev = Array.from({ length: N }, () => V()); G.scene.add(rope.mesh);
  const clap = new THREE.Mesh(merge([part(lathe([[0, -.2], [.1, -.19], [.165, -.12], [.18, -.04], [.15, .05], [.085, .13], [.06, .2], [.07, .23], [0, .24]], 20), 0xf2b23c), part(tor(.176, .02, 6, 22), 0x8a4c17, { p: [0, -.055, 0], r: [PI / 2, 0, 0] }), part(tor(.06, .036, 7, 14), SCARLET, { p: [0, .22, 0], r: [PI / 2, 0, 0] })]), trim); clap.castShadow = true; G.scene.add(clap);
  // hidden helper: soft landing disc
  const disc = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { a: { value: 0 }, k: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform float a,k; void main(){ float r=length(v); float s=(1.-smoothstep(.25,.8,r))*.5; float ring=smoothstep(.1,0.,abs(r-.86)-.02)*k; gl_FragColor=vec4(mix(vec3(.05,.02,.08),vec3(1.,.9,.6),ring),max(s,ring*.8)*a);\n#include <colorspace_fragment>\n}' })); disc.renderOrder = 2; G.scene.add(disc);
  // target marker: three brackets that close around whatever the clapper would grab
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: 0 }, r: { value: 0 }, c: { value: new THREE.Color(0xfff0a8) } }, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform float a,r; uniform vec3 c; void main(){ float d=length(v),t=atan(v.y,v.x)+r; float s=abs(fract(t/6.28318*3.)-.5); float w=fwidth(d)*1.5; float arc=smoothstep(.05+w,.05,abs(d-.8))*smoothstep(.17,.18,s); float tip=smoothstep(.03+w,.03,abs(v.x))*0.; float o=smoothstep(.095+w,.095,abs(d-.8))*smoothstep(.135,.145,s); gl_FragColor=vec4(mix(vec3(.16,.02,.12),c,arc),max(arc,o*.8)*a);\n#include <colorspace_fragment>\n}' })); mark.renderOrder = 50; mark.visible = false; G.scene.add(mark);

  // ---- animation state
  const S = { sq: { x: 1, v: 0 }, tx: { x: 0, v: 0 }, tz: { x: 0, v: 0 }, by: { x: 0, v: 0 } }, cur = { pitch: 0, roll: 0, lift: 0, stretch: 1, twist: 0, bx: 0, bz: 0, ly: [0, 0], lr: [0, 0], lz: [0, 0], lx: [0, 0], wide: 1, lid: 0, lookX: 0, lookY: 0 };
  const turned = { on: false, w: 0, has: false, n: [body, bell, kid, ...legs].map(o => ({ o, p: V(), r: new THREE.Euler(), sp: V(), sq: new THREE.Quaternion(), dp: V(), dq: new THREE.Quaternion() })) };
  const seat = V(), hands = [0, 1].map(() => ({ at: V(), off: V(), out: V(), on: false }));
  const mt = [V(), V()]; let phase = 0, t = 0, prevYaw = 0, turn = 0, blink = 2, blinkT = 0, ringT = 9, ringAmp = 0, flipT = 9, flipDur = .5, flipN = 1, throwT = 9, hurtT = 9, fid = 4, fidK = 0, fidT = 9, mood = 0, wasClap = 'home', flyT = 0, markA = 0, markT = null, last = V(), first = true, landT = 9, tapT = 9, shown = true;
  const a0 = V(), a1 = V(), q = new THREE.Quaternion(), loc = V(), sideV = V(), lastV = V(), prevVy = { v: 0 };
  const ev = G.events; let jr = 1, slipT = 9, wasBare = false, hopped = false, stillK = '', still = 0, nap = 0; const HARD = 23;   // the speed of a fall from more than six metres
  ev.on('player:land', e => { const s = clamp((e?.speed || 6) / 22); S.sq.v -= 3 + s * 7; S.by.v -= 1.2 + s * 2.6; landT = 0; if ((e?.speed || 0) > HARD && !e?.slam) { slipT = -.05; ev.emit('cine:bell', { step: 'slip', who: 'land' }); } });
  ev.on('player:jump', e => { jr = -jr; S.sq.v += 5.5; S.by.v -= 1.4; if (e?.air) { flipT = 9; } });
  ev.on('player:throw', () => { throwT = 0; S.tx.v += 5; });
  ev.on('ring', e => { ringT = 0; ringAmp = e?.kind === 'air' ? .05 : .11; S.sq.v = -9; S.sq.x = .72; S.by.v -= 1.5; if (e?.kind !== 'slam') { cur.pitch *= .2; jr = -jr; } if (e?.target && ((e.chain || 0) >= 2 || e.perfect)) { flipT = 0; flipN = (e.chain || 0) >= 6 ? 2 : 1; flipDur = .42 + .12 * flipN; } });
  // SOMEBODY SAYS 'YOUR GRAN' (Noor): his hand goes to the rim of the bell, once, a second long, and his eyes go down. He says nothing about it, and neither does anybody else
  let granT = 9; ev.on('town:talk', e => { if (granT > 6 && e?.lines?.some?.(l => /\bgran(ny)?\b/i.test(l))) granT = -.7; });
  ev.on('player:hurt', () => { hurtT = 0; S.sq.v -= 6; S.tx.v -= 6; });
  ev.on('player:respawn', () => { hurtT = 9; api.reset(); });
  function anchor(out) { return bell.localToWorld(out.set(0, 1.14, -.04)); }
  function resetRope() { anchor(a0); const y = G.player.yaw; for (let i = 0; i < N; i++) { const k = i / (N - 1); node[i].set(a0.x - Math.sin(y) * (.62 * Math.min(1, k * 1.8)), a0.y - k * 1.05, a0.z - Math.cos(y) * (.62 * Math.min(1, k * 1.8))); prev[i].copy(node[i]); } }
  let acc = 0;
  function simRope(dt, P, water) {
    acc = Math.min(acc + dt, .05); const h = 1 / 120; bell.updateWorldMatrix(true, false); anchor(a0); const inv = m4.copy(bell.matrixWorld).invert(), floor = P.grounded || api.story || api.boat?.stand > .5 ? P.pos.y + .17 : -1e9;   /* .stand: he takes his bell off for the ride, and the clapper lies on what he stands on (Kit) */
    if (node[0].distanceTo(a0) > 5) { resetRope(); }
    const steps = Math.floor(acc / h); acc -= steps * h; a1.copy(node[0]);
    for (let s = 0; s < steps; s++) {
      const g = water ? 1.5 : -58;
      for (let i = 1; i < N; i++) { const p = node[i], o = prev[i], dr = (i === N - 1 ? .991 : .972) * (api.story?.rope ?? 1); const x = (p.x - o.x) * dr, y = (p.y - o.y) * dr, z = (p.z - o.z) * dr; o.copy(p); p.x += x; p.y += y + g * h * h; p.z += z; }
      node[0].lerpVectors(a1, a0, (s + 1) / steps); prev[0].copy(node[0]);
      for (let it = 0; it < 7; it++) {
        for (let i = 0; i < N - 1; i++) { const p = node[i], b = node[i + 1], dx = b.x - p.x, dy = b.y - p.y, dz = b.z - p.z, d = Math.hypot(dx, dy, dz) || 1e-5, wa = i === 0 ? 0 : 1, wb = i + 1 === N - 1 ? .22 : 1, f = (d - SEG) / d / (wa + wb); p.x += dx * f * wa; p.y += dy * f * wa; p.z += dz * f * wa; b.x -= dx * f * wb; b.y -= dy * f * wb; b.z -= dz * f * wb; }
      }
      for (let i = 1; i < N; i++) { const p = node[i], b = node[i - 1], d = p.distanceTo(b); if (d > SEG * 1.04) p.sub(b).multiplyScalar(SEG * 1.04 / d).add(b); }   // never stretch
      for (let i = 1; i < N; i++) { // stay outside the bell, above the floor
        const p = node[i], pad = i === N - 1 ? .2 : .06; loc.copy(p).applyMatrix4(inv); if (loc.y > -.1 && loc.y < 1.02) { const rr = radiusAt(clamp(loc.y, 0, .97)) + pad, r = Math.hypot(loc.x, loc.z); if (r < rr) { if (r < 1e-3) loc.z = -rr; else { loc.x *= rr / r; loc.z *= rr / r; } loc.applyMatrix4(bell.matrixWorld); p.copy(loc); } }
        if (p.y < floor - (i === N - 1 ? 0 : .1)) { p.y = floor - (i === N - 1 ? 0 : .1); prev[i].x = lerp(prev[i].x, p.x, .3); prev[i].z = lerp(prev[i].z, p.z, .3); }
      }
    }
  }
  const m4 = new THREE.Matrix4();
  function curve() { for (let i = 0; i < RINGS; i++) { const f = i / (RINGS - 1) * (N - 1), k = Math.min(N - 2, Math.floor(f)), u = f - k, A = node[Math.max(0, k - 1)], B = node[k], C = node[k + 1], D = node[Math.min(N - 1, k + 2)], u2 = u * u, u3 = u2 * u; for (const x of ['x', 'y', 'z']) pts[i][x] = .5 * (2 * B[x] + (C[x] - A[x]) * u + (2 * A[x] - 5 * B[x] + 4 * C[x] - D[x]) * u2 + (3 * B[x] - A[x] - 3 * C[x] + D[x]) * u3); } }

  const api = {
    setFinish, get finish() { return finish; }, geos: { bg, trimG, bootG: [-1, 1].map(boot) },
    story: null, bare: 0, parts: { bell, kid }, show(v) { shown = v; root.visible = rope.mesh.visible = clap.visible = v; },
    root, rope: rope.mesh, fidget(k, at = 0) { fidK = k; fidT = Math.max(0, at); fid = 5; }, clapper: clap,
    reset() { first = true; S.sq.x = 1; S.sq.v = S.tx.v = S.tz.v = S.by.v = 0; S.tx.x = S.tz.x = S.by.x = 0; ringT = flipT = throwT = 9; },
    // a scene has put him somewhere else after he was drawn up for this picture: come along at once, or the first picture after a cut shows him in the old place (Otto)
    catchUp(cut) { if (!first && (cut || root.position.distanceToSquared(G.player.pos) > .3)) { turned.cut = true; api.frame(0, 0); } },   // at a cut nothing is turned over to the end
    frame(dt, real) {
      if (turned.has) for (const n of turned.n) { n.o.position.copy(n.p); n.o.rotation.copy(n.r); }   // the angles themselves, not the quaternion: others set only one of the three, and the other two must still be what they were
      const P = G.player, st = P.state, T = P.stateTime || 0; t += dt; ringT += real; flipT += dt; throwT += dt; hurtT += dt; landT += dt; fidT += dt;
      const sp = Math.hypot(P.vel.x, P.vel.z), run = clamp(sp / 9), vy = P.vel.y, ground = P.grounded;
      root.position.copy(P.pos); root.position.y += P.visualOffset || 0; let dy = P.yaw - prevYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); prevYaw = P.yaw; if (dt > 0) turn = damp(turn, clamp(dy / dt, -9, 9), 14, dt); root.rotation.y = P.yaw;
      // targets
      const o = { pitch: 0, roll: 0, lift: 0, str: 1, bell: 0, lx: [0, 0], ly: [0, 0], lz: [0, 0], wide: 1, lid: 0, happy: 0, dizzy: 0, squint: 0, look: [0, 0], center: 0, k: 14, twist: 0, splay: .03 };
      const M0 = [-.44, .42, .12], M = [M0.slice(), [-M0[0], M0[1], M0[2]]]; let show = 0, spin = 0, flip = 0, fall = 0, fallZ = 0;
      const mit = (i, x, y, z) => { M[i][0] = (i ? 1 : -1) * x; M[i][1] = y + .08; M[i][2] = z; };
      if (st !== 'idle') { fid = 3.5; fidT = 9; }
      switch (st) {
        case 'idle': case 'cine': {
          o.str = 1 + Math.sin(t * 2.3) * .018; o.bell = Math.sin(t * 2.3 - .5) * .012; o.roll = Math.sin(t * 1.15) * .025;
          if (st === 'idle' && (fid -= dt) < 0) { fidK = (fidK + 1) % 5; fidT = 0; fid = 4.5 + Math.random() * 3; }
          if (fidT < 2) { const f = fidT / 2, e = ease(f * 4) * ease((1 - f) * 4);
            if (fidK === 1) { o.bell = .2 * e; o.pitch = -.22 * e; o.look[1] = .05 * e; show = 1; mit(0, .5, .42, .3); mit(1, .5, .42, .3); o.wide = 1 + .18 * e; }   // lifts the bell to look at the sea overhead
            else if (fidK === 2) { o.twist = Math.sin(f * PI * 4) * .5 * e; o.look[0] = Math.sin(f * PI * 4) * .07; }              // looks round
            else if (fidK === 3) { o.lx[1] = -.3 * Math.max(0, Math.sin(fidT * 12)) * e; o.roll = -.07 * e; }                       // taps a boot
            else if (fidK === 4) { const q = slip(pose(), fidT, .1, .75); fall = q.bell; fallZ = q.tilt[1]; o.k = 30; if (q.mitts) { show = 1; for (const i of [0, 1]) mit(i, Math.abs(q.mitts[i][0]), q.mitts[i][1] - .08, q.mitts[i][2]); } }   // it is too big for him: it slips, and he pushes it up again (Lou)
            else { const w = Math.sin(fidT * 34) * Math.exp(-fidT * 2.2); o.roll = w * .22; o.happy = f > .35 && f < .8 ? 1 : 0; } }  // shakes sand out of the bell
          break; }
        case 'run': {
          const cad = 5.2 + sp * 1.12; phase += dt * cad; const s = Math.sin(phase), c = Math.cos(phase), A = .35 + run * .75;
          o.lx = [s * A, -s * A]; o.ly = [Math.max(0, c) * (.06 + .17 * run), Math.max(0, -c) * (.06 + .17 * run)]; o.lz = [0, 0];
          o.lift = Math.abs(c) * .1 * run; o.str = 1 + (Math.abs(c) - .55) * .13 * run; o.pitch = .06 + run * .27; o.roll = -turn * .05 * run + s * .075; o.twist = s * .13 * run; o.bell = Math.abs(Math.sin(phase + .7)) * .05 * run; o.k = 26; o.look[0] = clamp(turn * .015, -.05, .05); break; }
        case 'skid': o.pitch = -.5; o.lx = [-.75, -.55]; o.lift = -.03; o.str = .93; o.wide = 1.22; show = 1; mit(0, .75, .62, .1); mit(1, .75, .62, .1); o.k = 24; break;
        case 'slide': o.pitch = -1.05; o.lift = -.3; o.lx = [-.55, -.3]; o.str = .95; o.lid = .8; o.k = 20; o.roll = Math.sin(t * 30) * .02; show = 1; mit(0, .62, .4, -.1); mit(1, .62, .4, -.1); break;
        case 'longjump': { o.pitch = lerp(1.15, .7, ease(T / .6)) - vy * .01; o.str = 1.12; o.center = 1; o.lx = [.6 + Math.sin(t * 16) * .12, .75 - Math.sin(t * 16) * .12]; show = 1; mit(0, .5, .95, .35); mit(1, .5, .95, .35); o.lid = .4; o.k = 18; break; }
        case 'swing': {   // on the hook: he hangs from his rope, bell towards the hoop, boots ahead of him on the way up, trailing on the way back
          const C = P.clapper.pos, x = C.x - P.pos.x, y = C.y - P.pos.y - .75, z = C.z - P.pos.z, c = Math.cos(P.yaw), s = Math.sin(P.yaw), fw = x * s + z * c, sd = x * c - z * s; o.pitch = clamp(Math.atan2(fw, Math.max(.2, y)), -1.25, 1.25); o.roll = clamp(-Math.atan2(sd, Math.max(.2, y)), -.6, .6); const go = clamp((P.vel.x * s + P.vel.z * c) / 14, -1, 1), up = clamp(-fw / 4, -1, 1); o.lx = [-.35 * go - .5 * Math.max(0, up * go), -.2 * go - .7 * Math.max(0, up * go)]; o.str = 1.1; o.center = 1; o.lid = .6; o.k = 26; show = 1; mit(0, .16, 1.12 + Math.sin(t * 3) * .02, .06); mit(1, .16, 1.24, .04); break; }
        case 'zip': { const d = Math.hypot(sp, vy) || 1; o.pitch = sp + Math.abs(vy) < 1 ? 1.3 : Math.acos(clamp(vy / d, -1, 1)); o.str = 1.42; o.center = 1; o.lx = [.15 + Math.sin(t * 40) * .08, .15 - Math.sin(t * 40) * .08]; o.ly = [-.06, -.06]; o.lid = 1; o.k = 60; break; }
        case 'slam': { o.center = 1; if (T < .16) { flip = ease(T / .16); o.str = .85; o.ly = [.18, .18]; o.lift = .12; } else { o.str = 1.3; o.ly = [.24, .24]; o.lx = [-.5, -.5]; } show = 1; mit(0, .5, .3, .38); mit(1, .5, .3, .38); o.lid = 1; o.k = 40; break; }
        case 'flutter': { spin = outBack(T / .42); o.center = 1; o.bell = .1; const w = t * 34; o.lx = [Math.sin(w) * .6, -Math.sin(w) * .6]; show = 1; mit(0, .85, .75 + Math.sin(t * 40) * .1, 0); mit(1, .85, .75 - Math.sin(t * 40) * .1, 0); o.wide = 1.1; o.happy = T > .1 && T < .4 ? 1 : 0; break; }
        case 'wall': o.pitch = -.12; o.roll = 0; o.lx = [-.6, -.2]; o.ly = [.12, 0]; show = 1; mit(0, .4, .95, .5); mit(1, .42, .7, .52); o.wide = 1.1; o.look[1] = -.03; break;
        case 'hurt': o.pitch = -.75 + Math.sin(T * 20) * .1; o.center = 1; o.lx = [-.9, -.6]; o.dizzy = 1; show = 1; mit(0, .85, .9, .1); mit(1, .85, .7, .1); o.k = 24; break;
        case 'dead': { o.dizzy = 1; if (ground) { o.roll = 1.36 * outBack(T / .45); o.lift = -.16 * ease(T / .4); o.lx = [-.2, .35]; } else { flip = T * 1.4; o.center = 1; o.lx = [Math.sin(t * 20), -Math.sin(t * 20)]; } break; }
        case 'swim': { const w = t * 4.2, k = Math.sin(w); o.pitch = clamp(.55 + sp * .1 - vy * .12, -.4, 1.4); o.center = 1; o.lx = [.25 + k * .5, .25 - k * .5]; o.str = 1 + k * .03; o.bell = .08; show = 1; mit(0, .72 + k * .16, .6, .3 - k * .3); mit(1, .72 + k * .16, .6, .3 - k * .3); o.k = 7; o.wide = 1.15; break; }
        case 'throw': o.pitch = .3; o.str = 1.06; break;
        default: { // jump, air, bounce, ring
          o.center = 1; const up = clamp(vy / 12, -1.4, 1); o.str = 1 + Math.max(0, up) * .13 + Math.max(0, -up - .3) * .08; o.pitch = clamp(run * (up > 0 ? .16 + up * .3 : .16 + up * .34), -.32, .5); o.roll = -turn * .03 + jr * .17 * clamp(1 - Math.abs(up) * .55) * (.4 + run * .6); o.twist = jr * .22 * clamp(1 - Math.abs(up)); o.splay = .1 + .3 * clamp(-up * 1.2); const tuck = Math.max(0, 1 - Math.abs(up) * 2.2);
          if (up > 0) { const A = jr > 0 ? 0 : 1; o.lx[A] = -.95 * up - .7 * tuck; o.lx[1 - A] = .75 * up - .5 * tuck; o.ly[A] = .15 * up + .13 * tuck; o.ly[1 - A] = -.05 * up + .1 * tuck; o.look[1] = .025; }
          else { const w = t * 15, f = clamp(-up * 1.3); o.lx = [Math.sin(w) * .55 * f - .6 * tuck, -Math.sin(w) * .55 * f - .6 * tuck]; o.ly = [.12 * tuck - .05 * f, .12 * tuck - .05 * f]; o.bell = .2 * f; o.wide = 1 + .22 * f; o.look[1] = -.04 * f; if (f > .55) { show = 1; mit(0, .72, .72 + Math.sin(t * 22) * .07, .1); mit(1, .72, .72 - Math.sin(t * 22) * .07, .1); } }
          if (flipT < flipDur) { flip = ease(flipT / flipDur) * flipN; o.ly = [.12, .12]; o.happy = 1; o.str = 1; } else if ((st === 'bounce' || st === 'ring') && T < .5) { o.happy = (P.chain || 0) >= 2 ? 1 : 0; show = 1; mit(0, .7, .95, .1); mit(1, .7, .95, .1); } } }
      if (G.move?.towing && ground) { o.pitch += .3 + Math.sin(t * 13) * .05 * run; o.squint = .7; }   // something heavy on the rope (Esme's pull): he leans into it
      if (hurtT < .5) o.dizzy = 1;
      if (throwT < .24) { const f = throwT / .24, w = f < .25 ? -f * 4 * .35 : lerp(.6, 0, ease((f - .25) / .75)); o.pitch += w * (ground ? 1 : .7); show = 1; mit(1, .5, .7, .35 + .4 * Math.sin(f * PI)); o.lid = Math.max(o.lid, .8); }
      if (P.clapper?.state === 'fly' || P.clapper?.state === 'hang') o.lid = Math.max(o.lid, .5);
      if (landT < .16 && ground && run < .4) { show = 1; mit(0, .66, .25, .1); mit(1, .66, .25, .1); }
      { const Me = api.menu; if (Me) { o.happy = Math.max(o.happy, Me.happy); o.look[0] += Me.look[0]; o.look[1] += Me.look[1]; o.lift += Me.lift; if (Me.lift > .05) { o.lx = [-.5, -.35]; o.ly = [.12, .1]; } if (Me.up) { o.bell = Math.max(o.bell, .2 * Me.up); o.pitch = -.22 * Me.up; o.look[1] = .05 * Me.up; o.wide = 1.16; show = 1; mit(0, .5, .42, .3); mit(1, .5, .42, .3); } } 
        // and the bell slips after his hop; left alone for 24 s he sinks into it and sleeps, the next choice wakes him (Lou)
        if (Me) { if (Me.lift > .05) hopped = true; else if (hopped) { hopped = false; slipT = -.2; ev.emit('cine:bell', { step: 'slip', who: 'menu' }); } const ky = Me.look[0].toFixed(2) + Me.up.toFixed(1) + P.yaw.toFixed(1); if (ky !== stillK || Me.lift > .05) { stillK = ky; if (nap > .5) { slipT = .28; ev.emit('cine:bell', { step: 'up', who: 'menu' }); } still = 0; } else still += real; nap = damp(nap, still > 24 ? 1 : 0, still > 24 ? 1.6 : 14, Math.max(real, .001)); if (nap > .01) { fall = Math.min(fall, -.37 * nap + Math.sin(t * 1.3) * .018 * nap); o.pitch = lerp(o.pitch, .12, nap); o.roll += .07 * nap; o.str -= .04 * nap; } } else nap = still = 0; }   // on the menu he looks where one chooses (Bo)
      granT += dt; if (granT > 0 && granT < 1.9 && ground && sp < 5 && !api.story && (st === 'idle' || st === 'run') && !show) { const e = ease(granT * 4) * ease((1.9 - granT) * 3); if (e > .05) { show = 2; mit(1, .47, .34 - .02 * e, .36); } o.look[1] = -.055 * e; o.look[0] *= 1 - e; o.lid = Math.max(o.lid, .45 * e); o.wide = 1 - .08 * e; o.pitch += .05 * e; o.bell -= .06 * e; }
      // follow
      const k = first ? 1e6 : o.k, D = (a, b, m = 1) => damp(a, b, k * m, Math.max(dt, first ? 1 : 0)); if (first) { prevYaw = P.yaw; turn = 0; }
      cur.pitch = D(cur.pitch, o.pitch); cur.roll = D(cur.roll, o.roll); cur.lift = D(cur.lift, o.lift, 1.3); cur.stretch = D(cur.stretch, o.str, 1.2); cur.twist = D(cur.twist, o.twist); cur.wide = D(cur.wide, o.wide, 1.4); cur.lid = D(cur.lid, o.lid, 1.4); cur.lookX = D(cur.lookX, o.look[0], .7); cur.lookY = D(cur.lookY, o.look[1], .7); cur.c = D(cur.c || 0, o.center);
      if (dt > 0) { // heavy bell lags behind the body
        loc.copy(P.vel).sub(lastV); if (loc.length() > 30) loc.set(0, 0, 0); lastV.copy(P.vel); const c = Math.cos(P.yaw), s = Math.sin(P.yaw), fa = loc.x * s + loc.z * c, sa = loc.x * c - loc.z * s; S.tx.v -= clamp(fa, -9, 9) * .32; S.tz.v += clamp(sa, -9, 9) * .32; const jy = vy - prevVy.v; prevVy.v = vy; S.by.v -= clamp(jy, -12, 4) * .05;
        spring(S.sq, 1, 420, 17, dt); spring(S.tx, 0, 170, 9, dt); spring(S.tz, 0, 170, 9, dt); spring(S.by, 0, 260, 15, dt); S.sq.x = clamp(S.sq.x, .55, 1.5); }
      const air = cur.c, sy = clamp(cur.stretch * S.sq.x, .5, 1.6), sx = 1 / Math.sqrt(sy);
      body.scale.set(sx, sy, sx); body.rotation.set(cur.pitch + flip * 2 * PI, spin * 2 * PI, 0, 'YXZ'); body.rotation.z = cur.roll; body.position.y = lerp(HIP * sy, HIP, air * .8) + cur.lift;
      const wob = ringT < .9 ? Math.sin(ringT * 62) * Math.exp(-ringT * 5) * ringAmp : 0;
      bell.scale.set(1 + wob, 1 - Math.abs(wob) * .4, 1 - wob); const tilt = clamp(S.tx.x, -.4, .4), tz = clamp(S.tz.x, -.4, .4); /* after a hard landing it slips as well, only a little and only for a moment: he needs his eyes (Pip) */ slipT += dt; if (slipT < .62 && ground) { const f = clamp(slipT / .09); fall = Math.min(fall, -.27 * f * f * (1 - ease((slipT - .3) / .22))); } bell.rotation.set(tilt, cur.twist, tz + fallZ); lean(0, fallZ); bell.position.y = RIM + clamp((S.by.x + D2('bell', o.bell, k, dt)), -.1, .3) + fall;
      for (let i = 0; i < 2; i++) { cur.lx[i] = D(cur.lx[i], o.lx[i], 1.6); cur.ly[i] = D(cur.ly[i], o.ly[i], 1.6); legs[i].rotation.x = cur.lx[i]; legs[i].position.y = .47 + cur.ly[i]; cur.sp = D(cur.sp || 0, o.splay, .5); legs[i].rotation.z = (i ? 1 : -1) * cur.sp;
        const f = show === 2 ? i : show ? 1 : 0; mt[i].x = D(mt[i].x, f ? M[i][0] : (i ? .3 : -.3), 1.3); mt[i].y = D(mt[i].y, f ? M[i][1] : .55, 1.3); mt[i].z = D(mt[i].z, f ? M[i][2] : 0, 1.3); mitts[i].position.copy(mt[i]); mitts[i].rotation.z = (i ? -1 : 1) * clamp((mt[i].y - .4) * -1.2, -1, 1); mitts[i].visible = Math.hypot(mt[i].x, mt[i].z) > .36; const sl = sleeves[i]; sl.visible = mitts[i].visible; shoulder.set((i ? 1 : -1) * .3, .6 + (bell.position.y - RIM) * .5, .02); sl.position.copy(shoulder); loc.subVectors(mt[i], shoulder); sl.scale.set(1, Math.max(.05, loc.length() - .06), 1); sl.quaternion.setFromUnitVectors(UP, loc.normalize()); }
      const Q = api.story; if (Q) { // the bookends pose the kid by hand
        const y = Q.sq ?? 1; body.rotation.set(Q.pitch || 0, Q.turn || 0, Q.roll || 0, 'YXZ'); body.position.y = Q.y; body.scale.set(1 / Math.sqrt(y), y, 1 / Math.sqrt(y)); bell.position.y = RIM - (1 - Q.boots) * .1 + (Q.bell || 0); /* Lou: how high it sits is how brave he is */ if (Q.tilt) bell.rotation.set(bell.rotation.x + Q.tilt[0], bell.rotation.y + (Q.twist || 0), bell.rotation.z + Q.tilt[1]); lean(...(Q.tilt || [0, 0])); for (let i = 0; i < 2; i++) { const bo = i ? Q.boots2 ?? Q.boots : Q.boots; legs[i].visible = bo > .03; legs[i].position.y = .47 + (1 - bo) * .4; legs[i].rotation.x = (i ? -1 : 1) * (Q.kick || 0); const h = Q.mitts?.[i]; mitts[i].visible = sleeves[i].visible = !!h; if (h) { mitts[i].position.set(...h); shoulder.set((i ? 1 : -1) * .3, .6 + (Q.bell || 0) * .3, .02); sleeves[i].position.copy(shoulder); loc.subVectors(mitts[i].position, shoulder); sleeves[i].scale.set(1, Math.max(.05, loc.length() - .06), 1); sleeves[i].quaternion.setFromUnitVectors(UP, loc.normalize()); mt[i].set(...h); } } } else legs[0].visible = legs[1].visible = true;
      const Bo = api.boat; if (Bo && Bo.k > 0) { // the bell upside down is a boat, and for the first time one sees all of him
        const k = Bo.k; body.scale.set(1, 1, 1); body.position.y = HIP; body.rotation.set((Bo.pitch || 0) * k * (1 - (Bo.stand || 0)) - (Bo.spin || 0) * 2 * PI, 0, (Bo.roll || 0) * k, 'YXZ'); bell.rotation.set(PI * k, bell.rotation.y * (1 - k), 0); const Z = Bo.z || 0, si = Bo.sit ?? 1, hopY = Math.sin(clamp(si) * PI) * .75; bell.position.set((Bo.x || 0) * k, lerp(RIM, 1.16, k) + Math.sin(k * PI) * .95 * (Bo.stand || 0), Z * k); kid.position.set((Bo.x || 0) * si, .74 * si + hopY, Z * si); kid.rotation.y = Bo.turn || 0; for (let i = 0; i < 2; i++) { legs[i].visible = si < .7; const sg = i ? 1 : -1, w = Bo.up ? .42 : 0; mitts[i].visible = sleeves[i].visible = true; mitts[i].position.set(sg * lerp(.5, .56, k), lerp(k < 1 ? 1.15 : .5, .46, si) + w + (Bo.up ? Math.sin(t * 22 + i * 2) * .06 : 0), .2); } o.happy = Bo.happy || 0; o.look = [Bo.lookX || 0, Bo.lookDown ? -.07 : .02]; cur.lookY = damp(cur.lookY, o.look[1], 9, dt); cur.lookX = damp(cur.lookX, o.look[0], 9, dt); cur.wide = damp(cur.wide, 1.12, 6, dt); } else if (kid.position.y) { kid.position.set(0, 0, 0); kid.rotation.y = 0; bell.position.x = bell.position.z = 0; legs[0].visible = legs[1].visible = true; }
      // WITHOUT HIS BELL (Lou, for the theft): api.bare or story.bare 0..1. It is pulled off him, he holds on to the rim until .55, then it is gone: a dark ball with two eyes, two hands, two boots, and he does not know where to put himself
      const bare = Q?.bare ?? api.bare; if (bare > 0 || wasBare) { wasBare = bare > 0; const gone = bare >= 1; bell.visible = !gone; rope.mesh.visible = clap.visible = shown && !gone; bell.position.y += bare * 1.25; if (bare > 0 && !(gone && Q?.mitts)) { const hold = bare < .55, mv = clamp(run * 1.4), w = t * 19; for (let i = 0; i < 2; i++) { const sg = i ? 1 : -1, a = hold ? [.5, bell.position.y + .03, .2] : gone ? ground && mv < .15 ? [.31, .60 + Math.sin(t * 2.6) * .012, .40] : [.62, .62 + Math.sin(w + i * PI) * .24, .12 + Math.cos(w + i * PI) * .16] : [.46, 1.12 + Math.sin(t * 30 + i) * .05, .12]; mitts[i].position.set(sg * a[0], a[1], a[2]); mt[i].copy(mitts[i].position); mitts[i].visible = sleeves[i].visible = true; shoulder.set(sg * .33, .56, .02); sleeves[i].position.copy(shoulder); loc.subVectors(mitts[i].position, shoulder); sleeves[i].scale.set(1, Math.max(.05, loc.length() - .06), 1); sleeves[i].quaternion.setFromUnitVectors(UP, loc.normalize()); } } }
      // into the boat and out of it, and when a throw breaks off a somersault: he turns over in a tenth of a second and not between two pictures (Otto)
      { const now = !!api.boat, far = root.position.distanceToSquared(seat) > 9; /* not whether an old turning over is still running, but whether the pose itself has leapt since the last picture: two breaks close together are two (Lou) */ const leap = turned.has && [0, 1, 2].some(i => { const n = turned.n[i]; return n.o.quaternion.angleTo(q.setFromEuler(n.r)) > Math.max(.7, 32 * dt); }); if (now !== turned.on || leap) { turned.on = now; turned.w = far || !turned.has ? 0 : 1; for (const n of turned.n) { n.dp.copy(n.sp).sub(n.o.position); n.dq.copy(n.sq).multiply(q.copy(n.o.quaternion).invert()); } } turned.has = true; if (turned.cut) { turned.w = 0; turned.cut = false; } for (const n of turned.n) { n.p.copy(n.o.position); n.r.copy(n.o.rotation); if (turned.w > .02) { n.o.position.addScaledVector(n.dp, turned.w); n.o.quaternion.premultiply(q.identity().slerp(n.dq, turned.w)); } n.sp.copy(n.o.position); n.sq.copy(n.o.quaternion); } turned.w = turned.w > .02 ? turned.w * Math.exp(-17 * dt) : 0; }
      // no hand is here in one picture and there in the next (Otto): when somebody above gives it another place, it starts from where it was and is there after a tenth of a second
      { const far = root.position.distanceToSquared(seat) > 9, lim = Math.max(.12, 7.2 * dt) ** 2; seat.copy(root.position); for (let i = 0; i < 2; i++) { const m = mitts[i], h = hands[i]; if (!m.visible || far) h.off.set(0, 0, 0); else if (!h.on) h.off.set((i ? 1 : -1) * .3, .6, .02).sub(m.position); /* out of the bell, not out of the air */ else if (loc.subVectors(m.position, h.at).lengthSq() > lim) h.off.sub(loc); const fresh = !h.on || !m.visible, scene = G.player.state === 'cine' || G.game.state === 'cutscene'; h.on = m.visible; h.at.copy(m.position); { const l = h.off.length(); if (l > 0) h.off.multiplyScalar(Math.max(Math.exp(-15 * dt), 1 - 5 * dt / l)); } m.position.add(h.off); let held = h.off.lengthSq() > 1e-5; /* in a scene no hand goes faster than 6.6 m/s, a startle neither (Lou) */ if (scene && !fresh && !far && loc.subVectors(m.position, h.out).lengthSq() > (6.6 * dt) ** 2) { m.position.copy(h.out).addScaledVector(loc.normalize(), 6.6 * dt); held = true; } h.out.copy(m.position); if (!held) continue; shoulder.copy(sleeves[i].position); loc.subVectors(m.position, shoulder); sleeves[i].scale.set(1, Math.max(.05, loc.length() - .06), 1); sleeves[i].quaternion.setFromUnitVectors(UP, loc.normalize()); } }
      // eyes
      if ((blink -= dt) < 0) { blink = 1.6 + Math.random() * 3.2; blinkT = 0; if (Math.random() < .25) blink = .22; } blinkT += dt; const bl = blinkT < .13 ? Math.sin(blinkT / .13 * PI) : 0, U = eyeM.uniforms; U.uBlink.value = Math.max(bl, nap > .6 ? 1 : 0); U.uWide.value = cur.wide; U.uLid.value = cur.lid; U.uLook.value.set(cur.lookX, cur.lookY); U.uHappy.value = o.happy; U.uDizzy.value = o.dizzy; const deep = G.game?.levelId === 'deep'; U.uGlow.value = (deep ? 1.5 : 1) + Math.min(.8, (P.chain || 0) * .08) + (deep ? Math.sin(t * 2.4) * .08 : 0); lamp.visible = deep; if (deep) { lamp.material.uniforms.a.value = .5 + Math.min(.4, (P.chain || 0) * .07) + Math.exp(-ringT * 1.6) * .5; { const bk = api.boat?.k || 0; lamp.material.uniforms.a.value *= 1 - bk; lamp.visible = bk < .98; } /* in the boat it would hang inside the bell and make it pale (Pip #776) */ if ((moteT -= dt) < 0 && dt > 0) { moteT = .16; loc.copy(clap.position); G.fx.burst('trail', loc, { color: 0xffd08a, scale: .55, shape: 'glow' }); } } head.position.y = .64 + (bell.position.y - RIM - fall) * .35 + fall * .1; if (bare > 0) { head.position.y = .64; U.uWide.value *= 1 + .16 * bare; if (bare >= 1 && ground && run < .15) U.uLook.value.y = -.03 + Math.sin(t * .9) * .02; }
      if (Q) { U.uBlink.value = 1 - Q.eyes; U.uWide.value = Q.wide || 1; U.uLid.value = Q.lid || 0; if (Q.bell) head.position.y = .64 + Q.bell * .1; U.uLook.value.set(Q.lookX || 0, Q.look || 0); U.uHappy.value = Q.happy || 0; U.uGlow.value = Q.eyes < .05 ? 0 : 1.1; }
      const inv = hurtT < 1.4 && hurtT > .1 && Math.sin(hurtT * 38) > .2 ? .4 : hurtT < .1 ? .7 : 0; for (const m of [brass, trim, cloth]) m.userData.u.uFlash.value = inv; ropeM.userData.u.uFlash.value = 0;
      // rope
      root.updateMatrixWorld(true); const cs = P.clapper?.state || 'home', out = cs !== 'home';
      if (first) { resetRope(); first = false; }
      if (!out) { if (wasClap !== 'home') { for (let i = 0; i < N; i++) prev[i].copy(node[i]); } if (dt > 0) simRope(dt, P, st === 'swim'); }
      else { if (wasClap === 'home') flyT = 0; flyT += dt; anchor(a0); a1.copy(P.clapper.pos); sideV.subVectors(a1, a0); const L = sideV.length() || 1; sideV.set(-sideV.z, 0, sideV.x).normalize(); const amp = Math.exp(-flyT * 9) * Math.min(.5, L * .09), sag = cs === 'hang' ? Math.min(.35, L * .05) : 0;
        for (let i = 0; i < N; i++) { const u = i / (N - 1), e = Math.sin(u * PI); node[i].lerpVectors(a0, a1, u).addScaledVector(sideV, Math.sin(u * 15 - flyT * 45) * amp * e); node[i].y -= sag * e - Math.cos(u * 13 - flyT * 40) * amp * .6 * e; prev[i].copy(node[i]); } }
      wasClap = cs; curve(); const thin = out ? .8 : 1; rope.update(pts, u => (.05 + .012 * Math.sin(u * PI)) * thin);
      const e = node[N - 1], d = node[N - 3]; clap.position.copy(e); loc.subVectors(d, e); if (loc.lengthSq() > 1e-6) { q.setFromUnitVectors(UP, loc.normalize()); clap.quaternion.slerp(q, clamp(dt * 22, first ? 1 : 0, 1)); } const pulse = cs === 'hang' ? 1.25 + Math.sin(t * 26) * .1 : out ? 1.18 : 1; clap.scale.setScalar(damp(clap.scale.x, pulse, 24, dt || .01)); trim.userData.u.uOpen.value = 0;
      // landing disc
      const g = ground ? null : G.physics.groundAt?.(P.pos.x, P.pos.y + .3, P.pos.z, 40); if (g && st !== 'swim' && shown && !api.story) { disc.visible = true; disc.position.copy(g.point).addScaledVector(g.normal || UP, .04); disc.quaternion.setFromUnitVectors(UP, g.normal || UP); const hgt = P.pos.y - g.point.y; disc.scale.setScalar(1.35 + Math.min(.6, hgt * .05)); disc.material.uniforms.a.value = clamp(hgt * 1.5) * clamp(1.4 - hgt / 34, .35, 1); disc.material.uniforms.k.value = clamp((hgt - .8) / 1.5); } else disc.visible = false;
      // marker
      const aim = out ? null : P.aimTarget; if (aim !== markT && aim) { markA = 0; markT = aim; tapT = 0; } markA = damp(markA, aim ? 1 : 0, aim ? 18 : 26, real); mark.visible = markA > .02 && !!markT; if (mark.visible) { loc.subVectors(G.camera.position, markT.pos).normalize(); mark.position.copy(markT.pos).addScaledVector(loc, (markT.radius || 1) + .25); mark.quaternion.copy(G.camera.quaternion); const dist = G.camera.position.distanceTo(markT.pos); /* never more than a fifth of the picture, and it shrinks away instead of swelling when the throw has taken it (Rae) */ const wide = Math.max(1.5, (markT.radius || 1) * 2.3 + .5, dist * .085) * (aim ? 1.6 - .6 * markA + Math.sin(t * 6) * .03 : .55 + .45 * markA); mark.scale.setScalar(Math.min(wide, Math.max((markT.radius || 1) * 2.7 * (aim ? 1 : markA), G.camera.position.distanceTo(mark.position) * .30 * Math.min(1, G.camera.aspect * 1.2)))); mark.material.uniforms.a.value = markA; mark.material.uniforms.r.value = t * 1.1 + (1 - markA) * 2; }
    },
  };
  // a crooked bell turns about his head, not about its own rim, or his head comes out at the side
  function lean(x, z) { const h = .36; bell.position.x = Math.sin(z) * h; bell.position.z = -Math.sin(x) * h; }
  const mem = {}; function D2(k, v, r, dt) { return mem[k] = damp(mem[k] ?? v, v, r, dt); }
  return api;
}
