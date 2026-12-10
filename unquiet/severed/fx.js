// UNQUIET: what an attack looks like. Everything that can hurt Ode is drawn from the thing that makes it:
// the Stillness cracks the floor like glaze, bells send bronze ripples, the Cantors' hum is ruled like a stave,
// Mereth throws lantern flame, Orsolo throws keys, Hollis throws the pins his strings hang from.
import * as THREE from './three.module.min.js';

const TEX = {};
function tex(key, size, draw) {
  if (TEX[key]) return TEX[key]; const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.translate(size / 2, size / 2); draw(g, size / 2);
  return TEX[key] = new THREE.CanvasTexture(c);
}
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const flatMat = (map, color, opacity, add) => new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });

// crazed glaze: cracks running out from the middle, branching, with a few rings of craze between them
const crazeTex = () => tex('craze', 256, (g, R) => {
  g.strokeStyle = '#fff'; g.lineCap = 'round';
  const fade = g.createRadialGradient(0, 0, R * .2, 0, 0, R * .98); fade.addColorStop(0, 'rgba(255,255,255,.22)'); fade.addColorStop(1, 'rgba(255,255,255,.05)'); g.fillStyle = fade; g.beginPath(); g.arc(0, 0, R * .97, 0, 6.3); g.fill();
  for (let i = 0; i < 13; i++) { let a = i / 13 * 6.283 + rnd() * .3, r = R * .06, x = Math.cos(a) * r, y = Math.sin(a) * r; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y);
    while (r < R * .95) { r += R * (.06 + rnd() * .08); a += (rnd() - .5) * .5; const nx = Math.cos(a) * r, ny = Math.sin(a) * r; g.lineTo(nx, ny);
      if (rnd() < .35) { const b = a + (rnd() < .5 ? -1 : 1) * (.5 + rnd() * .5), l = R * (.08 + rnd() * .12); g.moveTo(nx, ny); g.lineTo(nx + Math.cos(b) * l, ny + Math.sin(b) * l); g.moveTo(nx, ny); } x = nx; y = ny; }
    g.stroke(); }
  g.lineWidth = 1.2; for (const k of [.34, .58, .8]) for (let i = 0; i < 9; i++) { const a0 = rnd() * 6.283, l = .25 + rnd() * .5; g.beginPath(); g.arc(0, 0, R * (k + (rnd() - .5) * .06), a0, a0 + l); g.stroke(); }
  g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R * .96, 0, 6.3); g.stroke();
});
// the Cantors' seal: a ring, seven lights, a seven-pointed star. Whatever they call up comes through it.
const sealTex = () => tex('seal', 256, (g, R) => {
  g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, R * .94, 0, 6.3); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, R * .8, 0, 6.3); g.stroke();
  g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 7; i++) { const a = (i * 3) / 7 * 6.283 - 1.5708; g.lineTo(Math.cos(a) * R * .8, Math.sin(a) * R * .8); } g.stroke();
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 - 1.5708; g.beginPath(); g.arc(Math.cos(a) * R * .87, Math.sin(a) * R * .87, R * .05, 0, 6.3); g.fill(); }
  const gl = g.createRadialGradient(0, 0, 0, 0, 0, R * .5); gl.addColorStop(0, 'rgba(255,255,255,.5)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, 0, R * .5, 0, 6.3); g.fill();
});
// a bell's mouth seen from below: the lip, the sound-bow, the clapper's shadow
const bellMouthTex = () => tex('bellmouth', 256, (g, R) => {
  g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, R * .92, 0, 6.3); g.stroke(); g.lineWidth = 2.5; for (const k of [.78, .7, .5]) { g.beginPath(); g.arc(0, 0, R * k, 0, 6.3); g.stroke(); }
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; g.beginPath(); g.moveTo(Math.cos(a) * R * .8, Math.sin(a) * R * .8); g.lineTo(Math.cos(a) * R * .9, Math.sin(a) * R * .9); g.stroke(); }
  const gl = g.createRadialGradient(0, 0, 0, 0, 0, R * .3); gl.addColorStop(0, 'rgba(255,255,255,.8)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, 0, R * .3, 0, 6.3); g.fill();
});

const DISC = new THREE.CircleGeometry(1, 48);
function lay(geo, mat, x, z, r, scene) { const m = new THREE.Mesh(geo, mat); m.position.set(x, .035, z); m.rotation.x = -Math.PI / 2; m.scale.setScalar(r); m.renderOrder = 1; scene.add(m); return m; }
// where something is about to be called up: the seal, turning
export function sealMark(scene, x, z, r, color = 0xa24cff) { const m = lay(DISC, flatMat(sealTex(), color, .9, true), x, z, r, scene); m.userData.seal = 1; return m; }
// where a great weight is about to come down: the floor crazes under it and a bronze bell-mouth closes over the cracks
export function slamMark(scene, x, z, r) {
  const m = lay(DISC, flatMat(crazeTex(), 0xe8e4d8, .1), x, z, r, scene), lip = new THREE.Mesh(DISC, flatMat(bellMouthTex(), 0xd89a48, .0, true)); lip.position.z = .01; m.add(lip); m.userData.lip = lip; return m;
}
export function slamMarkSet(m, k) { m.material.opacity = .12 + k * .6; const lip = m.userData.lip; lip.material.opacity = .15 + k * .75; lip.scale.setScalar(1.5 - .5 * k); lip.rotation.z = (1 - k) * 1.2; }
// the reach of one arm the Cantors have taken: a fan of cracks in front of a Stilled
export function chopMark(scene, x, z, yaw, r, arc = 1.9) {
  const geo = new THREE.CircleGeometry(1, 20, Math.PI / 2 - arc / 2, arc), m = lay(geo, flatMat(crazeTex(), 0xf0ece0, .1), x, z, r, scene); m.rotation.order = 'YXZ'; m.rotation.y = yaw + Math.PI; m.userData.own = geo; return m;
}
export function chopMarkSet(m, x, z, yaw, k) { m.position.set(x, .035, z); m.rotation.y = yaw + Math.PI; m.material.opacity = .15 + k * .65; m.material.color.setRGB(.94, .92 - k * .25, .88 - k * .1); }
// a zone of hum about to sound: the stave drawn on the floor as rings, pulled tight as it comes
export function humMark(scene, x, z, r) { return lay(DISC, flatMat(sealTex(), 0xa24cff, .15, true), x, z, r, scene); }

/* ---------- rings of sound: one shader, drawn in metres so the band stays the same width however far it has travelled ---------- */
const RING_FS = `
varying vec2 vP; uniform float uR, uT, uA, uG, uW; uniform int uK; uniform vec3 uC;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  float d = length(vP), b = d - uR, an = atan(vP.y, vP.x), a = 0.; vec3 col = uC;
  if (uK == 0) { // the hum: a stave of five lines, the middle one loudest, all of them trembling
    for (int i = -2; i <= 2; i++) { float o = float(i) * .1 + sin(an * 11. + uT * 16. + float(i) * 2.) * .012; a += smoothstep(.03, 0., abs(b - o)) * (i == 0 ? 1. : .5); }
    a += smoothstep(.42, 0., abs(b)) * .16; col = mix(uC, vec3(.92, .8, 1.), smoothstep(.03, 0., abs(b)));
  } else if (uK == 1) { // a bell: the bright lip of the note, and its ripples following behind
    a = smoothstep(.08, 0., abs(b)); for (int i = 1; i <= 3; i++) a += smoothstep(.05, 0., abs(b + float(i) * .28)) * (.55 / float(i));
    a += smoothstep(1., 0., -b) * step(b, 0.) * .12; col = mix(uC, vec3(1., .92, .66), smoothstep(.07, 0., abs(b)));
  } else if (uK == 2) { // lantern light: a ring of small flames leaning outward
    float f = .5 + .5 * sin(an * 30. + uT * 11.) * sin(an * 7. - uT * 3.); a = smoothstep(.05 + .12 * f, 0., abs(b - .06 * f)); a += smoothstep(.4, 0., abs(b)) * .18; col = mix(uC, vec3(1., .95, .7), a * .6);
  } else { // porcelain grit thrown out along the floor
    float n = h(floor(vP * 11.)), m = h(floor(vP * 23.)); a = smoothstep(.34, 0., abs(b)) * (step(.6, n) * .8 + step(.8, m) * .6) + smoothstep(.05, 0., abs(b)) * .5;
  }
  if (uW > 0.) { float dg = abs(mod(an - uG + 3.14159265, 6.2831853) - 3.14159265); a *= smoothstep(uW * .85, uW * 1.1, dg); } // a piece broken out of the ring
  gl_FragColor = vec4(col, clamp(a, 0., 1.) * uA);
}`;
const RING_VS = 'varying vec2 vP; uniform float uS; void main() { vP = position.xy * uS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const PLANE = new THREE.PlaneGeometry(2, 2);
export const RINGS = { hum: [0, 0xa24cff], bell: [1, 0xd08a3a], toll: [1, 0xa24cff], lamp: [2, 0xffa850], dust: [3, 0xe8e4d8] };
export function soundRing(scene, kind, x, z) {
  const [k, c] = RINGS[kind] || RINGS.hum, mat = new THREE.ShaderMaterial({ uniforms: { uR: { value: 0 }, uT: { value: 0 }, uA: { value: 1 }, uS: { value: 1 }, uK: { value: k }, uG: { value: 0 }, uW: { value: 0 }, uC: { value: new THREE.Color(c) } }, vertexShader: RING_VS, fragmentShader: RING_FS, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: k === 3 ? THREE.NormalBlending : THREE.AdditiveBlending });
  const m = new THREE.Mesh(PLANE, mat); m.position.set(x, .04, z); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; m.frustumCulled = false; m.userData.snd = 1; scene.add(m); return m;
}
export function soundRingSet(m, r, time, alpha) { const s = Math.max(.01, r + 1.3), u = m.material.uniforms; m.scale.setScalar(s); u.uS.value = s; u.uR.value = r; u.uT.value = time; u.uA.value = alpha; }

/* ---------- things thrown at Ode: each is the thing its thrower carries ---------- */
const glow = (color, op = 1) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending });
const solid = color => new THREE.MeshBasicMaterial({ color });
const G = {
  orb: new THREE.SphereGeometry(.1, 10, 8), halo: new THREE.SphereGeometry(.26, 10, 8), shard: new THREE.OctahedronGeometry(.15), chip: new THREE.TetrahedronGeometry(.07),
  flame: new THREE.ConeGeometry(.09, .34, 8), shaft: new THREE.CylinderGeometry(.018, .018, .34, 6), bow: new THREE.TorusGeometry(.07, .02, 5, 12), tooth: new THREE.BoxGeometry(.07, .03, .02),
  pin: new THREE.CylinderGeometry(.004, .022, .62, 5), bead: new THREE.SphereGeometry(.045, 8, 6), arc: new THREE.TorusGeometry(.2, .014, 4, 14, 2.2), scale: new THREE.PlaneGeometry(.09, .05)
};
const SHOTS = {
  // a Lantern Moth spits hush: a violet drop with a tail, and a little of the dust off its wings
  moth(g, core) { const d = new THREE.Mesh(G.orb, glow(0xe2c4ff)); d.scale.set(1, 1, 1.9); core.add(d); for (let i = 1; i <= 3; i++) { const t = new THREE.Mesh(G.orb, glow(0x8a4cff, .55 - i * .12)); t.scale.setScalar(.8 - i * .17); t.position.z = -.14 * i - .06; g.add(t); }
    for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(G.scale, glow(0xd8d0c0, .5)); s.position.set((i - 1) * .1, .04 * (i % 2 ? 1 : -1), -.1 - i * .08); s.rotation.set(i, i * 2, 0); core.add(s); } return { halo: 0x7a3cff, spin: 5, burst: [.7, .45, 1] }; },
  // a Glazer lobs wet porcelain: a white shard turning over, chips coming off it
  glazer(g, core) { const s = new THREE.Mesh(G.shard, solid(0xf2efe6)); s.scale.set(.7, 1.25, .55); core.add(s); const e = new THREE.Mesh(G.shard, glow(0xbfe8ff, .35)); e.scale.set(.8, 1.4, .65); core.add(e);
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(G.chip, solid(0xdedad0)); c.position.set(Math.sin(i * 2.1) * .12, Math.cos(i * 2.1) * .12, -.16 - i * .07); g.add(c); } return { halo: 0xcfe4ff, haloOp: .18, spin: 9, tumble: 1, burst: [.95, .93, .88] }; },
  // a Listening Ear gives back what it heard: three arcs of whisper, one behind the other
  ear(g, core) { for (let i = 0; i < 3; i++) { const a = new THREE.Mesh(G.arc, glow(0xb27bff, .95 - i * .28)); a.rotation.z = Math.PI / 2 - 1.1; a.scale.setScalar(1 - i * .22); a.position.z = -i * .13; g.add(a); } return { halo: 0x7a3cff, haloOp: .12, spin: 0, burst: [.7, .5, 1] }; },
  // Mereth throws lantern flame: a tongue of it, burning warm in a cold place
  mereth(g, core) { const f = new THREE.Mesh(G.flame, glow(0xffc070)); f.rotation.x = -Math.PI / 2; f.position.z = -.06; core.add(f); const c = new THREE.Mesh(G.orb, glow(0xfff0c0)); c.scale.setScalar(.75); c.position.z = .08; core.add(c);
    const s = new THREE.Mesh(G.flame, glow(0xff7a30, .5)); s.rotation.x = -Math.PI / 2; s.scale.set(1.5, 1.5, 1.5); s.position.z = -.12; g.add(s); return { halo: 0xff9a40, haloOp: .3, spin: 0, flick: 1, burst: [1, .75, .4] }; },
  // Orsolo throws keys off his ring: brass, turning end over end. Every one of them opens the same gate, and none will open it for you
  orsolo(g, core) { const br = solid(0xd8a848); const sh = new THREE.Mesh(G.shaft, br); sh.rotation.x = Math.PI / 2; core.add(sh); const bw = new THREE.Mesh(G.bow, br); bw.position.z = -.22; core.add(bw);
    for (const z of [.1, .15]) { const t = new THREE.Mesh(G.tooth, br); t.position.set(.04, 0, z); t.rotation.y = Math.PI / 2; core.add(t); } const e = new THREE.Mesh(G.orb, glow(0x6a4cff, .5)); e.scale.setScalar(1.3); g.add(e); return { halo: 0x5a3cdf, haloOp: .28, spin: 11, flip: 1, burst: [.85, .65, .3] }; },
  // Hollis throws the pins his strings hang from, each still trailing a length of string
  hollis(g, core) { const p = new THREE.Mesh(G.pin, glow(0xe8d8ff)); p.rotation.x = Math.PI / 2; core.add(p); const b = new THREE.Mesh(G.bead, glow(0xb27bff)); b.position.z = -.31; core.add(b);
    const s = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, -.31), new THREE.Vector3(0, .5, -.9), new THREE.Vector3(0, 1.6, -1.3)]), new THREE.LineBasicMaterial({ color: 0xb27bff, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })); g.add(s); return { halo: 0x9a5cff, haloOp: .16, spin: 0, burst: [.75, .5, 1] }; }
};
const KIND = { 'a Lantern Moth': 'moth', 'a Glazer': 'glazer', 'a Listening Ear': 'ear', 'Cantor Mereth': 'mereth', 'Cantor Orsolo': 'orsolo', 'Hollis': 'hollis' };
export function shotModel(scene, src, x, z, yaw) {
  const g = new THREE.Group(), core = new THREE.Group(); g.add(core); const o = (SHOTS[KIND[src]] || SHOTS.moth)(g, core);
  g.position.set(x, 1.1, z); g.rotation.y = yaw; g.renderOrder = 2; scene.add(g);
  const h = new THREE.Mesh(G.halo, glow(o.halo, o.haloOp ?? .4)); h.position.copy(g.position); h.renderOrder = 2; scene.add(h);
  return { m: g, h, core, fx: o };
}
export function shotSpin(s, dt, time) { const f = s.fx; if (!f) return; if (f.flip) s.core.rotation.x += f.spin * dt; else if (f.spin) s.core.rotation.z += f.spin * dt; if (f.tumble) s.core.rotation.x += f.spin * .6 * dt; if (f.flick) { const k = .85 + .25 * Math.sin(time * 31 + s.x * 3); s.core.scale.set(k, k, 1 + .3 * Math.sin(time * 23)); } }

/* ---------- more floor marks ---------- */
// a Penitent throws itself down a line: the drag of knees and hands along the floor, drawn before it goes
const streakTex = () => tex('streak', 256, (g, R) => {
  const gr = g.createLinearGradient(0, -R, 0, R); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.15, 'rgba(255,255,255,.16)'); gr.addColorStop(1, 'rgba(255,255,255,.04)'); g.fillStyle = gr; g.fillRect(-R * .55, -R, R * 1.1, R * 2);
  g.strokeStyle = '#fff'; g.lineCap = 'round';
  for (const x of [-.3, .3]) { g.lineWidth = 5; g.beginPath(); g.moveTo(x * R, R * .95); for (let y = .95; y > -.9; y -= .12) g.lineTo((x + (rnd() - .5) * .07) * R, y * R); g.stroke(); } // two knees
  g.lineWidth = 2; for (let i = 0; i < 26; i++) { const y = (rnd() * 1.8 - .9) * R, s = rnd() < .5 ? -1 : 1, x = s * (.3 + rnd() * .05) * R; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * rnd() * R * .22, y - rnd() * R * .12); g.stroke(); }
  g.lineWidth = 4; g.beginPath(); g.moveTo(-R * .5, -R * .7); g.lineTo(0, -R * .96); g.lineTo(R * .5, -R * .7); g.stroke(); // where it ends up
});
const QUAD = new THREE.PlaneGeometry(1, 1);
export function lungeMark(scene, len = 3.8, w = 1) { const m = new THREE.Mesh(QUAD, flatMat(streakTex(), 0xe8e0d8, .1)); m.rotation.order = 'YXZ'; m.rotation.x = -Math.PI / 2; m.scale.set(w, len, 1); m.renderOrder = 1; m.userData.len = len; scene.add(m); return m; }
export function lungeMarkSet(m, x, z, dx, dz, k) { const L = m.userData.len; m.position.set(x + dx * L / 2, .035, z + dz * L / 2); m.rotation.y = Math.atan2(dx, dz) + Math.PI; m.material.opacity = .3 + k * .7; m.material.color.setRGB(1, .93 - k * .3, .85 - k * .45); }
// where a Snuffer means to put the light out: the cup coming down, seen from underneath, and the smoke curling under it
const snuffTex = () => tex('snuff', 256, (g, R) => {
  const gr = g.createRadialGradient(0, 0, R * .1, 0, 0, R * .95); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(.7, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R * .95, 0, 6.3); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); for (let u = 0; u < 1; u += .02) { const a = k * 2.094 + u * 5.2, r = R * (.12 + u * .72); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); }
  g.lineWidth = 7; g.beginPath(); g.arc(0, 0, R * .9, 0, 6.3); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, R * .8, 0, 6.3); g.stroke();
});
export function snuffMark(scene, x, z, r) { return lay(DISC, flatMat(snuffTex(), 0xa898c8, .18), x, z, r, scene); }
// the light of Mereth's lantern on the ground: warm, barred by the cage, a ring of grave candles round it
const lampPoolTex = () => tex('lamppool', 256, (g, R) => {
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, R * .95); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.6, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R * .95, 0, 6.3); g.fill();
  g.globalCompositeOperation = 'destination-out'; g.strokeStyle = 'rgba(0,0,0,.75)'; g.lineWidth = 7; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; g.beginPath(); g.moveTo(Math.cos(a) * R * .1, Math.sin(a) * R * .1); g.lineTo(Math.cos(a) * R * .95, Math.sin(a) * R * .95); g.stroke(); } g.lineWidth = 5; g.beginPath(); g.arc(0, 0, R * .45, 0, 6.3); g.stroke();
  g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + .26; g.beginPath(); g.arc(Math.cos(a) * R * .86, Math.sin(a) * R * .86, R * .035, 0, 6.3); g.fill(); }
});
export function lampPool(scene, x, z, r) { return lay(DISC, flatMat(lampPoolTex(), 0xffa060, .25, true), x, z, r, scene); }
// a kite's gaze on the floor: an eye, the Cantors' own, looking up at whoever stands in it
const eyeTex = () => tex('eye', 256, (g, R) => {
  g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, R * .95, 0, 6.3); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(-R * .82, 0); g.quadraticCurveTo(0, -R * .7, R * .82, 0); g.quadraticCurveTo(0, R * .7, -R * .82, 0); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R * .3, 0, 6.3); g.stroke(); g.beginPath(); g.arc(0, 0, R * .12, 0, 6.3); g.fill();
  g.lineWidth = 2; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; g.beginPath(); g.moveTo(Math.cos(a) * R * .16, Math.sin(a) * R * .16); g.lineTo(Math.cos(a) * R * .28, Math.sin(a) * R * .28); g.stroke(); }
});
export function gazeMark(scene, x, z, r) { return lay(DISC, flatMat(eyeTex(), 0xb27bff, 0, true), x, z, r, scene); }
// the arc a swung hand bell will pass through: the path of its lip, ruled across the deck
const sweepTex = () => tex('sweep', 256, (g, R) => {
  const gr = g.createRadialGradient(0, 0, R * .1, 0, 0, R); gr.addColorStop(0, 'rgba(255,255,255,.15)'); gr.addColorStop(.8, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,.9)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 6.3); g.fill();
  g.strokeStyle = '#fff'; for (const [k, w] of [[.97, 6], [.86, 3], [.72, 2], [.55, 2], [.36, 1.5]]) { g.lineWidth = w; g.beginPath(); g.arc(0, 0, R * k, 0, 6.3); g.stroke(); }
});
export const zoneTex = (kind, src) => kind === 'cone' ? sweepTex() : src === 'a falling bell' ? bellMouthTex() : null;

/* ---------- the procession's veil: a row of hooded shapes seen through gauze, walking in step. One figure per 1.15 m ---------- */
let VEIL = null;
export function veilTex(rep = 1) {
  if (!VEIL) { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.18, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,.75)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; for (let x = 3; x < 128; x += 7) { g.beginPath(); g.moveTo(x, 30 + (x * 13 % 20)); g.lineTo(x + (x % 3 - 1), 256); g.stroke(); } // the gauze's threads
    g.fillStyle = 'rgba(255,255,255,1)'; g.beginPath(); g.moveTo(64, 62); g.bezierCurveTo(88, 64, 92, 96, 86, 112); g.bezierCurveTo(108, 130, 110, 200, 112, 256); g.lineTo(16, 256); g.bezierCurveTo(18, 200, 20, 130, 42, 112); g.bezierCurveTo(36, 96, 40, 64, 64, 62); g.fill(); // hood and robe
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.85)'; g.beginPath(); g.ellipse(64, 92, 13, 17, 0, 0, 6.3); g.fill(); // nothing under the hood
    VEIL = c; }
  const t = new THREE.CanvasTexture(VEIL); t.wrapS = THREE.RepeatWrapping; t.repeat.x = Math.max(1, Math.round(rep)); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- the Spire's star: each line a stave of five, the middle string pulled taut, beads of hum strung along it ---------- */
let STAVE = null;
export function staveTex(rep = 1) {
  if (!STAVE) { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d');
    for (const [x, w, a] of [[10, 1.5, .35], [21, 1.5, .5], [32, 3, 1], [43, 1.5, .5], [54, 1.5, .35]]) { g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(x - w / 2, 0, w, 128); } // the stave
    const gr = g.createLinearGradient(20, 0, 44, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(20, 0, 24, 128); // glow round the string
    g.fillStyle = '#fff'; for (const y of [18, 70]) { g.beginPath(); g.ellipse(32, y, 6, 9, 0, 0, 6.3); g.fill(); } // two beads of hum per repeat
    g.fillStyle = 'rgba(255,255,255,.7)'; for (const [x, y] of [[21, 44], [43, 100], [10, 6], [54, 58]]) { g.beginPath(); g.arc(x, y, 3, 0, 6.3); g.fill(); } // notes on the outer lines
    STAVE = c; }
  const t = new THREE.CanvasTexture(STAVE); t.wrapT = THREE.RepeatWrapping; t.repeat.y = Math.max(1, Math.round(rep)); t.colorSpace = THREE.SRGBColorSpace; return t;
}
