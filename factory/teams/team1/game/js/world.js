// world.js (hollis): sky, light, fog, collision and the calls other modules use.
// Ground: world-ground.js. Sky and water: world-sky.js. Wrecks, Mast, gate: world-build.js. Yard, arena, scatter: world-props.js.
import * as THREE from 'three';
import { G, POI, WORLD, clamp, on, damp, angDiff } from './state.js';
import { SUN, heightAt, makeGround, smooth } from './world-ground.js';
import { makeSky, makeWater } from './world-sky.js';
import { buildWorld } from './world-build.js';
import { dress } from './world-props.js';
export { heightAt } from './world-ground.js';

const solids = [];                      // {x,z,r} circles or {x,z,hx,hz,yaw} boxes; build.js adds and removes too
export const addSolid = (s) => { solids.push(s); return s; };
export const removeSolid = (s) => { const i = solids.indexOf(s); if (i >= 0) solids.splice(i, 1); };

const col = h => new THREE.Color(h);
// day fraction, zenith, horizon (= fog), sun colour, sun strength, sky light, ground light, ambient strength, glow, fog distance
const KEY = [
  [0, '#4f7078', '#9fb0a8', '#ffd3a0', 2.9, '#b4cbca', '#7a6c58', 1.0, .85, 150], [.3, '#4f7a84', '#a6b8b0', '#ffe0b4', 3.6, '#bcd4d2', '#857762', 1.05, .65, 175], [.56, '#48646e', '#9ba59c', '#ffca94', 3.2, '#acc2c1', '#7a6a58', 1.0, .9, 155],
  [.67, '#34505c', '#87908a', '#f0b48e', 2.4, '#9db4b8', '#5e5246', .95, .9, 145], [.74, '#0c1a22', '#1d3138', '#9fd0e4', 1.5, '#5f8a98', '#2a383b', 1.15, .1, 125], [.93, '#0c1a22', '#20353b', '#9fd0e4', 1.5, '#5f8a98', '#2a383b', 1.15, .1, 125], [1, '#4f7078', '#9fb0a8', '#ffd3a0', 2.9, '#b4cbca', '#7a6c58', 1.0, .85, 150],
].map(k => k.map(v => typeof v === 'string' ? col(v) : v));
const cur = { zen: col('#000'), hor: col('#000'), sun: col('#000'), up: col('#000'), dn: col('#000') };
let sun, hemi, torch, sky, ground, W, water, home = null, t = 0, lastDay = -1; const glows = [], pts = [];
/** warm point light requests: {x,y,z,i,color}; the three nearest the player get a real light */
export const addGlow = g => { glows.push(g); return g; };
export const removeGlow = g => { const i = glows.indexOf(g); if (i >= 0) glows.splice(i, 1); };

export function init() {
  const R = G.renderer; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.02; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  G.scene.background = null; G.scene.fog = new THREE.Fog('#aab5a8', .7, 230);
  hemi = new THREE.HemisphereLight('#fff', '#888', 1); sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 10, far: 190 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; G.scene.add(hemi, sun, sun.target);
  for (let i = 0; i < 3; i++) { const p = new THREE.PointLight('#ff8f3c', 0, 17, 1.6); pts.push(p); G.scene.add(p); }
  torch = new THREE.SpotLight('#dff2ff', 0, 34, .52, .7, 1.2); G.scene.add(torch, torch.target); // the suit's headlamp
  ground = makeGround(G.scene); W = buildWorld(G.scene, addSolid); dress(G.scene, W, addSolid); addSolid(W.gate.seal); sky = makeSky(G.scene, cur); water = makeWater(G.scene, cur);
  on('quality', () => { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; });
  light(G.day || .3); update(0);
}
/** the shared material for static props, valid after init */
export const propMaterial = () => W.mat;
function light(d) {
  let i = 0; while (i < KEY.length - 2 && KEY[i + 1][0] <= d) i++; const a = KEY[i], b = KEY[i + 1], k = clamp((d - a[0]) / (b[0] - a[0])), L = (n, o) => o.copy(a[n]).lerp(b[n], k), F = n => a[n] + (b[n] - a[n]) * k;
  L(1, cur.zen); L(2, cur.hor); L(3, cur.sun); L(5, cur.up); L(6, cur.dn); sun.color.copy(cur.sun); sun.intensity = F(4); hemi.color.copy(cur.up); hemi.groundColor.copy(cur.dn); hemi.intensity = F(7); G.scene.fog.color.copy(cur.hor); G.scene.fog.near = F(8); G.scene.fog.far = F(9);
  sky.material.uniforms.glow.value = water.material.uniforms.glow.value = F(8); sky.material.uniforms.night.value = G.night; ground.U.uSheen.value.copy(cur.hor).lerp(cur.sun, .4).multiplyScalar(.45 + .55 * F(4) / 3.3);
}

// Pushes p {x,z} out of solids and keeps it on the map. Mutates p.
export function collide(p, r = 0.45, ignore = null) {
  for (const s of solids) {
    if (s === ignore) continue;
    const dx = p.x - s.x, dz = p.z - s.z;
    if (s.r) {
      const d = Math.hypot(dx, dz), m = s.r + r;
      if (d >= m) continue;
      if (d < 1e-4) p.x = s.x + m; else { p.x = s.x + dx * m / d; p.z = s.z + dz * m / d; }
    } else {
      const c = Math.cos(s.yaw || 0), n = Math.sin(s.yaw || 0);
      let lx = dx * c - dz * n, lz = dx * n + dz * c;
      const ex = s.hx + r - Math.abs(lx), ez = s.hz + r - Math.abs(lz);
      if (ex <= 0 || ez <= 0) continue;
      if (ex < ez) lx += (lx < 0 ? -ex : ex); else lz += (lz < 0 ? -ez : ez);
      p.x = s.x + lx * c + lz * n; p.z = s.z - lx * n + lz * c;
    }
  }
  p.x = clamp(p.x, -WORLD, WORLD); p.z = clamp(p.z, -WORLD, WORLD);
}
export function setHome(x, z) { home = x == null ? null : { x, z }; }  // swing the Mast's light to point here; null = search slowly
export function setGate(open) { const g = W?.gate; if (!g || g.want === +!!open) return; g.want = +!!open; if (open) removeSolid(g.seal); else addSolid(g.seal); }
export function update(dt) {
  t += dt; if (Math.abs(G.day - lastDay) > .0004) { light(G.day); lastDay = G.day; }
  const f = G.player || POI.pod, fx = Math.round(f.x * 2) / 2, fz = Math.round(f.z * 2) / 2; sun.target.position.set(fx, 0, fz); sun.position.copy(SUN).multiplyScalar(95).add(sun.target.position);
  if (G.player) { const p = G.player, sx = Math.sin(p.yaw), cz = Math.cos(p.yaw); torch.position.set(p.x + sx * .3, (p.y || 0) + 1.95, p.z + cz * .3); torch.target.position.set(p.x + sx * 9, (p.y || 0) + .2, p.z + cz * 9); torch.intensity = p.hidden || p.dead ? 0 : 40 * G.night; }
  sky.material.uniforms.t.value = water.material.uniforms.t.value = t;
  const m = W.mast, c = m.crown, U = m.mat.uniforms.k; if (home) { const L = Math.hypot(home.x, home.z), hy = heightAt(home.x, home.z); c.rotation.y += clamp(angDiff(c.rotation.y, Math.atan2(home.x, home.z)), -dt * .9, dt * .9); c.rotation.x = damp(c.rotation.x, Math.atan2(m.height - hy, L), 1.2, dt); m.beam.scale.z = damp(m.beam.scale.z, Math.hypot(L, m.height - hy), 2, dt); U.value = damp(U.value, 1, 1, dt); } else { c.rotation.y += dt * .16; c.rotation.x = damp(c.rotation.x, .5, 1, dt); m.beam.scale.z = 700; U.value = .55 + .1 * Math.sin(t); }
  const g = W.gate; if (g.open !== g.want) { const s = Math.sign(g.want - g.open); g.open = clamp(g.open + s * dt * .22); const e = smooth(0, 1, g.open); g.doors[0].position.x = e * 5.2; g.doors[1].position.x = -e * 5.2; }
  for (let i = glows.length - 1; i >= 0; i--) if (glows[i].root && !glows[i].root.parent && glows[i].seen) glows.splice(i, 1); else if (glows[i].root?.parent) glows[i].seen = true;
  const k = q => (q.i > 0 ? 0 : 1e4) + Math.hypot(q.x - f.x, q.z - f.z); if (glows.length > 1) glows.sort((a, b) => k(a) - k(b)); pts.forEach((p, i) => { const q = glows[i]; if (!q) { p.intensity = 0; return; } p.position.set(q.x, q.y, q.z); p.color.set(q.color || '#ff8f3c'); p.intensity = q.i * (.95 + .05 * Math.sin(t * 9 + i * 4)); });
}
