import * as THREE from 'three';
// THE TOWN'S LOOK (Vera): colours, light by the hour, mist, the glow of the windows. Everybody takes colours from HERE, nobody types a number of his own.
// Walls, roofs, wood and cloth are 1.0's painted materials with a VERTEX COLOUR on top: G.art.material('stone', { vertexColors: true }) and so on. So the whole town is a handful of meshes and still no two houses alike.
export const COL = {
  // WALLS, material 'stone'. Share of the houses in brackets. Never the same one side by side
  shell: '#ffe9d6',    // (4 of 10) warm limewash: the light of the town, it takes the evening
  rose: '#f2ab9c',     // (2 of 10) the old street
  lilac: '#b9a3dc',    // (2 of 10) the oldest: church, tower, quay walls, every plinth, every stair
  jade: '#a5dcc8',     // (1 of 10) only by the water
  sky: '#a9c6f8',      // (1 of 10) only up on the terraces
  // ROOFS: 6 of 10 material 'coral_a' white (coral as in 1.0), 3 of 10 material 'coral_b' white (teal, Ida's idea), 1 of 10 'coral_a' with plum
  coral: '#ffffff', teal: '#ffffff', plum: '#c79ae0',
  // WOOD, material 'wood_dark' or 'wood'
  door: '#86e6e0', doorPlum: '#eab6f2', beam: '#ffffff',
  // GROWS, material 'kelp': leaves; flowers as small spots
  leaf: '#ffffff', flower: '#ff9fb4',
  // WATER: 1.0's sea in the light of the hour (OTTO)
  water: '#1fc4b4',
  // GOLD. Only what is alive or can be used: a lit window, a lamp, a bell, a gong
  gold: '#ffc46a', dark: '#43386e',   // dark = a window where nobody is at home, never black
};
export const CLOTH = { jade: '#46bfa2', plum: '#87508f', coral: '#ec8f7e', bone: '#eedcc8', blue: '#3f86b8' };   // awnings, washing, sails, cushions: two together, one of them bone
export const PAL = { // the painted materials in the town: the stone is pale here, so that the vertex colour decides
  stone: ['#6a5a90', '#d6cbdc', '#ffffff', '#86d6b4'], stone_trim: ['#86709a', '#d6bca8', '#f7e4c8', '#cdb7a0'], coral_a: ['#a02c55', '#f0685a', '#ffb58a', '#ffd2a8'],
  rock: ['#8c80ac', '#a692ac', '#c2a8b2', '#a6c4b2'], cliff: ['#8c80ac', '#9c8cb0', '#baa4b8', '#acc6b8'],   // the bowl round the town is quieter than the town, and green on top
  sand: ['#8a5a86', '#dd9890', '#ffd0a8', '#ffcf9e'], wood_dark: ['#2b1c40', '#7a5a72', '#c39a94', '#d8b4a8'],
};
// THE HOURS, on Pip's clock (G.town.hour, town/state.js): he comes in the MORNING (.28), every level cleared moves it on, and when everybody is home it is EVENING (.90) and all windows are lit.
// The sun stands over the harbour, a little to the side: one side of the street is always in the light, and the roofs have a bright edge. The sky above stays JADE at every hour: that is what makes it Skytide
const BASE = { cau: 0, bloom: .5, sat: 1.14, env: .9, mir: .8, skyHaze: 1, glow: 1, pal: PAL };
export const HOURS = {
  morning: { ...BASE, sun: [.72, .60, .36], sunCol: '#fff0cc', sunI: 3.7, sky: '#a79cf0', ground: '#c98aa8', amb: 1.5, hor: '#bdeee0', horSun: '#ffe0b0', up: '#1fa3a8', down: '#2f8a9c', deep: '#04707c', sea: '#14b8a6', bright: '#d8ffe8', whale: '#0a5570', fog: [.0016, 50, -4, .8], lo: [.02, .0, .055], hi: [1.03, 1, .98], shafts: '#fff2c4' },
  noon: { ...BASE, sun: [.70, .46, .46], sunCol: '#ffe0a8', sunI: 4.0, sky: '#9a96f2', ground: '#d08a98', amb: 1.55, hor: '#d6e8c8', horSun: '#ffd494', up: '#1f98a6', down: '#2f7f98', deep: '#0a5f7c', sea: '#1aa8a4', bright: '#ffeccc', whale: '#0a4a68', fog: [.0018, 46, -4, .82], lo: [.025, .0, .06], hi: [1.04, 1, .96], shafts: '#ffe0a0' },
  evening: { ...BASE, sun: [.66, .27, .60], sunCol: '#ffc08c', sunI: 3.7, sky: '#7580ec', ground: '#a0609a', amb: 1.4, hor: '#d8a8b0', horSun: '#ffc47c', up: '#17729c', down: '#2a4f8c', deep: '#143f78', sea: '#1f86a4', bright: '#ffd2a8', whale: '#1a2f64', fog: [.0011, 42, -4, .74], lo: [.02, .0, .075], hi: [1.04, .99, .97], shafts: '#ffc890' },
};
const KEYS = [[.28, 'morning'], [.60, 'noon'], [.90, 'evening']];
import { MOODS } from './moods.js';
MOODS.town = { ...HOURS.morning, seaY: 130 };
export function hourOf(h) { let i = 0; while (i < KEYS.length - 2 && h > KEYS[i + 1][0]) i++; const [a0, A0] = KEYS[i], [b0, B0] = KEYS[i + 1], k = Math.min(1, Math.max(0, (h - a0) / (b0 - a0))), A = HOURS[A0], B = HOURS[B0], o = { ...A }, n = c => [1, 3, 5].map(j => parseInt(c.slice(j, j + 2), 16));
  for (const f in A) { const a = A[f], b = B[f]; if (typeof a === 'string') { const x = n(a), y = n(b); o[f] = '#' + x.map((v, j) => Math.round(v + (y[j] - v) * k).toString(16).padStart(2, '0')).join(''); } else if (typeof a === 'number') o[f] = a + (b - a) * k; else if (Array.isArray(a)) o[f] = a.map((v, j) => v + (b[j] - v) * k); } return o; }
// const look = townLook(G, { water: 0 }) in the level, after art has started it; look.frame(dt) every picture, look.stop() at the end. It follows G.town.hour by itself.
// The open sky with the sea to the horizon is the one from the top of the Peal: whatever is above `water` stands in free air
export function townLook(G, { water = 0 } = {}) {
  const W = G.art.U.skWay?.value; if (W) { G.art.U.skWear.value = 1; [[0, 58, 0, 34], [0, 34, 1, 14], [1, 14, 0, -10], [0, -10, 0, -36], [0, -36, 0, -54], [1, 10, 24, 4], [24, 4, 32, -4], [-4, 8, -16, 6], [-26, 52, 26, 52], [0, -50, -10, -72]].forEach((w, i) => W[i].set(...w)); }   // where people walk
  let at = -1, t = 0; const set = h => { at = h; Object.assign(MOODS.town, hourOf(h), { seaY: water + 130 }); G.art.mood('town'); G.art.skyU.uAir.value = water; G.art.skyU.uStars.value = Math.min(1, Math.max(0, (h - .72) / .2)); };
  set(G.town?.hour ?? .28); const glow = lights(G), haze = mist(G, water);
  return { get hour() { return at; }, set, windows: glow.set, lit: glow.lit, mist: haze.place,
    frame(dt) { const h = G.town?.hour ?? at; glow.frame(dt, at); haze.frame(dt, at); if (Math.abs(h - at) < .004 || (t += dt) < .25) return; t = 0; set(h); },
    stop() { if (W) { G.art.U.skWear.value = 0; for (const w of W) w.set(1e4, 1e4, 1e4, 1e4); } G.art.skyU.uAir.value = 1e5; G.art.skyU.uStars.value = 1; glow.stop(); haze.stop(); } };
}
// WHAT SHINES OUT OF THE WINDOWS. look.windows([{ id, pos: [x, y, z], n: [x, z], w, h, color?, lit }]) for windows, without n for lamps; look.lit(id, true) when somebody has come home.
// Round each a halo that always faces the lens, before each a warm patch on the ground. In the morning hardly to be seen, in the evening the street lives on it. Two draw calls for the whole town
function lights(G) {
  const mk = flat => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 } },
    vertexShader: `attribute vec4 aC; attribute float aS; varying vec2 vU; varying vec4 vC; void main(){ vU = position.xy * 2.; vC = aC; ${flat ? 'vec4 p = modelViewMatrix * instanceMatrix * vec4(position.x, 0., position.y, 1.);' : 'vec4 p = modelViewMatrix * instanceMatrix * vec4(0., 0., 0., 1.); float far = smoothstep(3., 13., -p.z); vC.a *= mix(.16, 1., far); p.xy += position.xy * aS * mix(.72, 1., far); p.z += .35;'} gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform float uK; varying vec2 vU; varying vec4 vC; void main(){ float r = length(vU); if (r > 1.) discard; float a = 1. - r; a = a * a * (${flat ? '1.' : '.55 + .9 * a * a'}); gl_FragColor = vec4(vC.rgb * a * vC.a * uK, 1.); }` });
  const quad = new THREE.PlaneGeometry(1, 1), H = mk(false), F = mk(true); let list = [], halo = null, pool = null, busy = true, k0 = -1; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  const inst = (mat, n) => { const g = quad.clone(); g.setAttribute('aC', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(n), 1)); const o = new THREE.InstancedMesh(g, mat, n); o.frustumCulled = false; o.renderOrder = 5; G.scene.add(o); return o; }, drop = o => { if (o) { G.scene.remove(o); o.geometry.dispose(); o.dispose(); } };
  const paint = () => { for (const o of [halo, pool]) { const a = o.geometry.attributes.aC; list.forEach((w, i) => { c.set(w.color || COL.gold); a.setXYZW(i, c.r, c.g, c.b, w.k * (o === pool ? w.pool : 1)); }); a.needsUpdate = true; } };
  return {
    set(l) { drop(halo); drop(pool); list = l.map(w => ({ ...w, k: w.lit ? 1 : 0, pool: 0 })); if (!list.length) { halo = pool = null; return; } halo = inst(H, list.length); pool = inst(F, list.length);
      list.forEach((w, i) => { const [x, y, z] = w.pos.toArray ? w.pos.toArray() : w.pos, n = w.n, s = Math.max(w.w || .8, w.h || .8); halo.setMatrixAt(i, m.makeTranslation(x + (n ? n[0] * .15 : 0), y, z + (n ? n[1] * .15 : 0))); halo.geometry.attributes.aS.setX(i, n ? s * 3.1 : s * 4.2);
        const d = n ? 1.7 : 0, gr = G.physics.groundAt?.(x + (n ? n[0] * d : 0), y, z + (n ? n[1] * d : 0), 9), drop = gr ? y - gr.point.y : 99; w.pool = drop < 7 ? .75 * (1 - drop / 7) : 0; q.setFromAxisAngle(up, n ? Math.atan2(n[0], n[1]) : 0); if (gr?.normal) q.premultiply(new THREE.Quaternion().setFromUnitVectors(up, gr.normal)); m.compose(new THREE.Vector3(x + (n ? n[0] * d : 0), gr ? gr.point.y + .07 : -99, z + (n ? n[1] * d : 0)), q, new THREE.Vector3(n ? 3.4 : 5.5, 1, n ? 4.6 : 5.5)); pool.setMatrixAt(i, m); }); busy = true; },
    lit(id, on = true) { for (const w of list) if (w.id === id) w.lit = on; busy = true; },
    frame(dt, h) { if (!halo) return; const e = Math.min(1, Math.max(0, (h - .34) / .5)), k = .16 + .84 * e * e * (3 - 2 * e); if (k !== k0) { k0 = k; H.uniforms.uK.value = k * .75; F.uniforms.uK.value = k * .85; } if (!busy) return; busy = false; for (const w of list) { const to = w.lit ? 1 : 0; if (Math.abs(to - w.k) > .001) { w.k += Math.sign(to - w.k) * Math.min(Math.abs(to - w.k), dt / 1.6); busy = true; } } paint(); },
    stop() { drop(halo); drop(pool); halo = pool = null; quad.dispose(); H.dispose(); F.dispose(); } };
}
// THE MIST of the morning: three thin sheets over the harbour that drift against each other. It lifts by noon. look.mist([x, z], [width, depth]) puts it where the water is
function mist(G, water) {
  const M = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { skNoise: G.art.U.skNoise, uT: { value: 0 }, uA: { value: 0 }, uC: { value: new THREE.Color() } }, side: THREE.DoubleSide,
    vertexShader: 'attribute float aL; varying vec3 vW; varying vec2 vU; varying float vL; void main(){ vU = uv * 2. - 1.; vL = aL; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform sampler2D skNoise; uniform float uT, uA; uniform vec3 uC; varying vec3 vW; varying vec2 vU; varying float vL; void main(){ vec2 d = vec2(uT * (.0011 + vL * .0007), uT * .0005 * (vL - 1.)); float n = texture2D(skNoise, vW.xz * .006 + d + vL * .31).r * .65 + texture2D(skNoise, vW.xz * .019 - d * 1.7).g * .35, e = (1. - smoothstep(.55, 1., length(vU))), c = smoothstep(4., 26., distance(vW, cameraPosition)); gl_FragColor = vec4(uC, smoothstep(.44, .72, n) * e * c * uA); }' });
  const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); g.setAttribute('aL', new THREE.InstancedBufferAttribute(new Float32Array([0, 1, 2]), 1)); const o = new THREE.InstancedMesh(g, M, 3), m = new THREE.Matrix4(); o.frustumCulled = false; o.renderOrder = 4; o.visible = false; G.scene.add(o); let put = false;
  return { place([x, z], [w, d]) { for (let i = 0; i < 3; i++) o.setMatrixAt(i, m.makeScale(w, 1, d).setPosition(x, water + .7 + i * .9, z)); o.instanceMatrix.needsUpdate = true; put = true; },
    frame(dt, h) { const a = Math.min(1, Math.max(0, (.62 - h) / .3)) * .32; o.visible = put && a > .01; if (!o.visible) return; M.uniforms.uT.value += dt; M.uniforms.uA.value = a; M.uniforms.uC.value.set(MOODS.town.hor).lerp(new THREE.Color('#ffffff'), .45); }, stop() { G.scene.remove(o); g.dispose(); M.dispose(); o.dispose(); } };
}
