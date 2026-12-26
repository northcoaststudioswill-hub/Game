// THE ROOM (Rae). One picture one knows as big as a thumb: a warm pool of light with a blue bear in it, a black wall with one narrow bright gap in it, gold.
// It decides nothing. And it says one thing: the light is HIS SLEEP. It swells and sinks with his breath; when the snore stops the light leaves the room within a blink and only the gap still shines.
import * as THREE from 'three';
import { T } from '../sim/rule.js';
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, damp = (a, b, k, d) => a + (b - a) * (1 - Math.exp(-k * d));
// The night outside changes with every round played, the first is always dusk. What must be read stays: warm pool, black wall, bright gap, gold brightest. [window, warm floor, cold floor, walls, sun, colour of the sun, sky, grass]
export const NIGHTS = [
  { n: 'dusk', win: 0xffa36b, pool: [.50, .17, .17], cold: [.115, .055, .16], wall: 0x6b2f45, sun: [6, 15, 9.5], sunC: 0xffe2b8, sky: 0xc4c8ff, grass: 0x63b64c },
  { n: 'full moon', win: 0xdfe9ff, pool: [.30, .42, .34], cold: [.045, .10, .11], wall: 0x24504e, sun: [-7, 14, 8], sunC: 0xdfe6ff, sky: 0xaebcff, grass: 0x3f8f6a },
  { n: 'snow', win: 0xbfe6f2, pool: [.44, .27, .20], cold: [.10, .09, .15], wall: 0x59506e, sun: [3, 16, 9], sunC: 0xfff0dc, sky: 0xd8e6ff, grass: 0x9db9d6 },
  { n: 'morning', win: 0xffd1dc, pool: [.46, .25, .13], cold: [.13, .09, .10], wall: 0x7a4a4a, sun: [-9, 11, 9], sunC: 0xfff0c0, sky: 0xffdce6, grass: 0x8ccf4f },
];
export default function create(G) {
  const R = T.room, W = R.x, D = R.door, GAP = T.gap + T.post, H = 7.5, root = new THREE.Group(), lam = (c, o) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const wallM = lam(0x6b2f45), dark = lam(0x2a1530), foot = lam(0x8a4152), wood = lam(0xffc46b, { emissive: 0xffb347, emissiveIntensity: .12 }), grass = lam(0x63b64c, { emissive: 0x63b64c, emissiveIntensity: .1 }), sill = lam(0xfff1c9, { emissive: 0xffe9b0, emissiveIntensity: .1 }), out = new THREE.MeshBasicMaterial({ color: 0x9fe08a });
  const box = (x, y, z, w, h, d, m, sh = 1) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.receiveShadow = true; o.castShadow = sh > 1; root.add(o); return o; };
  // floor: one plane whose light is painted: warm where he lies, dark at the edges, and a wedge of daylight that comes in through the gap and points at it
  const u = { warm: { value: 1 }, day: { value: 1 }, red: { value: 0 }, pc: { value: new THREE.Vector3(.50, .17, .17) }, cc: { value: new THREE.Vector3(.115, .055, .16) } }, fm = lam(0xffffff); fm.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform float warm, day, red; uniform vec3 pc, cc;').replace('#include <color_fragment>', `float r = length((vP.xz - vec2(0., .6)) * vec2(1., 1.05)); float pool = 1. - smoothstep(3.6, 8.2, r); float ring = smoothstep(5.05, 4.95, r) * smoothstep(4.6, 4.7, r);
      vec3 c = mix(cc, pc, pool); c = mix(c, c * 1.35, ring * .6); c *= mix(.34, 1., warm); c = mix(c, vec3(.42, .03, .05) * (.35 + pool), red * .55);
      float k = ${D.toFixed(2)} - vP.z, w = ${GAP.toFixed(2)} * .8 + max(k, 0.) * .30; float beam = smoothstep(w, w * .72, abs(vP.x)) * step(0., k) * exp(-k * .26); c = mix(c, vec3(1., .86, .42), beam * .85 * day); diffuseColor.rgb = c;`); };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * W, D - R.back).rotateX(-Math.PI / 2), fm); floor.position.set(0, 0, (D + R.back) / 2); floor.receiveShadow = true; root.add(floor);
  box(0, H / 2, R.back - .3, 2 * W + 1.2, H, .6, wallM); for (const s of [-1, 1]) box(s * (W + .3), H / 2, (D + R.back) / 2, .6, H, D - R.back + .6, wallM);
  box(0, .35, R.back + .05, 2 * W, .7, .12, foot); for (const s of [-1, 1]) box(s * (W - .05), .35, (D + R.back) / 2, .12, .7, D - R.back, foot);
  // behind him a big round window: his back is a dark hill in front of a light disc, that is what one still knows from across the street
  const moonM = new THREE.MeshBasicMaterial({ color: 0xffa36b }), moon = new THREE.Mesh(new THREE.CircleGeometry(3.3, 48), moonM); moon.position.set(0, 2.5, R.back + .02); root.add(moon); const rim = new THREE.Mesh(new THREE.TorusGeometry(3.35, .2, 10, 48), dark); rim.position.copy(moon.position); root.add(rim);
  // the wall one has to get through: low, black, so that nothing hides behind it, and ONE gap, exactly as narrow as the rule says
  const len = W + .6 - GAP; for (const s of [-1, 1]) { box(s * (GAP + len / 2), .55, D, len, 1.1, .34, dark, 2); box(s * (GAP + len / 2), 1.13, D, len, .08, .42, foot); const p = new THREE.Mesh(new THREE.CylinderGeometry(T.post, T.post, 2.5, 14), wood); p.position.set(s * GAP, 1.25, D); p.castShadow = true; root.add(p); const b = new THREE.Mesh(new THREE.SphereGeometry(.27, 14, 10), wood); b.position.set(s * GAP, 2.6, D); root.add(b); }   // no beam over it: it would hide the faces of whoever is stuck in there, and that is the best seat of the house
  // out there it is day, and there he cannot go
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(60, 40).rotateX(-Math.PI / 2), grass); lawn.position.set(0, -.01, D + 20.1); lawn.receiveShadow = true; root.add(lawn); const mat = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.5).rotateX(-Math.PI / 2), sill); mat.position.set(0, .012, D + 1.15); mat.receiveShadow = true; root.add(mat);
  // the porch: a white fence as wide as the rule says, so nobody can lose himself behind the wall and miss the gap on his way back in
  const Q = R.porch || 1.75, Z1 = R.out, fence = lam(0xfff6e2, { emissive: 0xffe9c0, emissiveIntensity: .12 }), slats = []; for (const s of [-1, 1]) for (let z = D + .55; z < Z1 + .05; z += .42) slats.push([s * (Q + .12), z, 0]); for (let x = -Q; x <= Q + .01; x += .42) slats.push([x, Z1 + .12, 1]);
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.09, .62, .2), fence, slats.length), m4 = new THREE.Matrix4(), qa = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), at = new THREE.Vector3(); slats.forEach(([x, z, t], i) => im.setMatrixAt(i, m4.compose(at.set(x, .31, z), qa.setFromAxisAngle(up, t ? Math.PI / 2 : 0), one))); im.castShadow = true; root.add(im);
  for (const s of [-1, 1]) box(s * (Q + .12), .4, (D + Z1) / 2 + .2, .06, .1, Z1 - D - .2, fence); box(0, .4, Z1 + .12, 2 * Q + .3, .1, .06, fence);
  // light
  const sun = new THREE.DirectionalLight(0xffe2b8, 2.4), hemi = new THREE.HemisphereLight(0xc4c8ff, 0x7a3a46, 1.5), back = new THREE.DirectionalLight(0x8fb0ff, 1.1); sun.position.set(6, 15, 9.5); sun.target.position.set(0, 0, 3.4); sun.castShadow = true; back.position.set(-3, 7, -12); const c = sun.shadow.camera; c.left = c.bottom = -13; c.right = c.top = 13; c.near = 2; c.far = 40; sun.shadow.bias = -.0008; sun.shadow.normalBias = .04; sun.shadow.radius = 3; const ms = G.quality === 'low' ? 512 : G.quality === 'high' ? 2048 : 1024; sun.shadow.mapSize.set(ms, ms); root.add(sun, sun.target, hemi, back);
  let warm = 1, red = 0, flash = 0; const cA = new THREE.Color(0xffa36b), cB = new THREE.Color(0x3b1830), cR = new THREE.Color(0xff2f2a);
  G.events.on('poke', e => { flash = e.hot ? .5 : .22; });
  const night = k => { const N = NIGHTS[k % NIGHTS.length]; u.pc.value.set(...N.pool); u.cc.value.set(...N.cold); wallM.color.set(N.wall); foot.color.set(N.wall).multiplyScalar(1.5); cA.set(N.win); sun.position.set(...N.sun); sun.color.set(N.sunC); hemi.color.set(N.sky); grass.color.set(N.grass); grass.emissive.set(N.grass); A.night = N.n; };
  const A = { object: root, lights: { sun, hemi, back }, get warm() { return warm; }, frame(dt, real) {
    const B = G.S.bear, tell = B.phase === 'tell', hunt = B.phase === 'hunt'; const breath = .5 + .5 * Math.sin(B.breath), want = tell ? 0 : hunt ? .42 : B.phase === 'wear' ? .8 : .88 + breath * .12 - clamp(B.anger - .45) * .35;
    warm = damp(warm, want, tell ? 26 : hunt ? 12 : 3.2, real); red = damp(red, hunt ? 1 : 0, hunt ? 14 : 3, real); flash = Math.max(0, flash - real * 1.6);
    u.warm.value = warm + flash * .5; u.red.value = red; u.day.value = tell || hunt ? 1.15 : .7; sun.intensity = .12 + 2.5 * warm + flash; hemi.intensity = .42 + 1.2 * warm; back.intensity = 1.1 + (1 - warm) * 2.2; const lit = 1 - clamp(warm); grass.emissiveIntensity = .1 + lit * .75; sill.emissiveIntensity = .1 + lit * .9; wood.emissiveIntensity = .12 + lit * .75; fence.emissiveIntensity = .12 + lit * .45; moonM.color.copy(cB).lerp(cA, clamp(warm)).lerp(cR, red * .8);
  } };
  G.scene.background = new THREE.Color(0x1c0f24); G.scene.add(root); let played = 0; G.events.on('round', e => night(e.live ? played++ : 0)); night(0); A.setNight = night; return A;
}
