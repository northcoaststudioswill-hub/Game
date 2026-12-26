// STUB. Owner: hollis. Terrain, landmarks, sky, light, collision.
import * as THREE from 'three';
import { G, POI, WORLD, clamp } from './state.js';

const solids = [];                      // {x,z,r} circles or {x,z,hx,hz,yaw} boxes; build.js adds and removes too
export const addSolid = (s) => { solids.push(s); return s; };
export const removeSolid = (s) => { const i = solids.indexOf(s); if (i >= 0) solids.splice(i, 1); };
export const heightAt = (x, z) => 0;

export function init() {
  G.scene.background = new THREE.Color(0xc9b99a);
  G.scene.fog = new THREE.Fog(0xc9b99a, 40, 420);
  G.scene.add(new THREE.HemisphereLight(0xffe8cc, 0x44606a, 1.5));
  const sun = new THREE.DirectionalLight(0xffd0a0, 2); sun.position.set(-60, 30, 40); G.scene.add(sun);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshLambertMaterial({ color: 0xd8cfbd }));
  ground.rotation.x = -Math.PI / 2; G.scene.add(ground);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(4, 14, 600, 6), new THREE.MeshLambertMaterial({ color: 0x2a3438 }));
  mast.position.y = 300; G.scene.add(mast);
  addSolid({ x: 0, z: 0, r: POI.mast.r });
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
export function setHome(x, z) {}        // swing the Mast's light to point here; setHome(null) = search slowly
export function setGate(open) {}
export function update(dt) {}
