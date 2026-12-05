// The Ford, day nineteen: terrain, river, forest, landmarks, light and air, assembled.
import * as THREE from 'three';
import { buildTerrain, height, waterDepth, RIVER, riverDist, inFord } from './terrain.js';
import { buildWater } from './water.js';
import { buildForest, FADE } from './forest.js';
import { buildProps } from './props.js';
import { makeDaylight } from '../render/stage.js';

export function buildFord(renderer, scene, q = {}) {
  const quality = q.world ?? 1;
  const light = makeDaylight(renderer, scene, { sun: [0.42, 0.72, 0.55], shadowSize: q.shadowSize ?? 13, shadowMap: q.shadow ?? 2048, fogNear: 28, fogFar: 120, sunIntensity: 3.0, hemi: 0.3 });
  // The hour. The valley is built once; the light moves through the day.
  const TIMES = {
    dawn:     { sun: [0.86, 0.24, 0.3], col: '#ffc496', I: 2.4, hemi: 0.36, zen: '#6c84ad', hor: '#f0cbb0', fog: '#dcc6ba', near: 16, far: 90, env: 0.34 },
    morning:  { sun: [0.68, 0.5, 0.42], col: '#ffe4bc', I: 2.9, hemi: 0.3, zen: '#5f88bb', hor: '#d9dcd2', fog: '#cbd3cf', near: 24, far: 110, env: 0.4 },
    noon:     { sun: [0.42, 0.72, 0.55], col: '#fff1da', I: 3.0, hemi: 0.3, zen: '#5d86b8', hor: '#cfd9d8', fog: '#c3cfcf', near: 28, far: 120, env: 0.4 },
    overcast: { sun: [0.3, 0.86, 0.32], col: '#e6eaee', I: 1.25, hemi: 0.95, zen: '#98a3ae', hor: '#c6cccf', fog: '#b6bfc3', near: 14, far: 72, env: 0.7 },
    dusk:     { sun: [-0.84, 0.2, 0.42], col: '#ffae6c', I: 2.5, hemi: 0.32, zen: '#4a6594', hor: '#ebb488', fog: '#d1b5a0', near: 18, far: 95, env: 0.3 },
  };
  let water = null;
  function setTime(name) {
    const t = TIMES[name] || TIMES.noon;
    light.sunDir.set(...t.sun).normalize();
    light.sun.color.set(t.col); light.sun.intensity = t.I; light.hemi.intensity = t.hemi;
    const u = light.sky.material.uniforms; u.uSun.value.copy(light.sunDir); u.uZen.value.set(t.zen); u.uHor.value.set(t.hor);
    scene.fog.color.set(t.fog); scene.fog.near = t.near; scene.fog.far = t.far;
    scene.environmentIntensity = t.env;
    water?.setSun(light.sunDir);
  }
  const terrain = buildTerrain({ res: quality < 1 ? 0.8 : 0.55 });
  scene.add(terrain);
  water = buildWater({ seg: quality < 1 ? 160 : 300 });
  water.setSun(light.sunDir);
  scene.add(water.mesh);
  const forest = buildForest({ quality });
  scene.add(forest.group);
  const props = buildProps();
  scene.add(props.group);
  // drifting seed fluff and leaves in the light
  const motes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: '#fff4d6', size: 0.05, transparent: true, opacity: 0.7, depthWrite: false }));
  { const P = []; for (let i = 0; i < 260; i++) P.push((Math.random() - 0.5) * 30, Math.random() * 5, (Math.random() - 0.5) * 24); motes.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); }
  scene.add(motes);
  // smoke from the camp fire: soft sprites
  const smoke = [];
  const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: '#c9c4ba', transparent: true, depthWrite: false, opacity: 0 })); s.userData.t = i / 14; scene.add(s); smoke.push(s); }
  const fireAt = new THREE.Vector3(3.3, height(3.3, 9.6) + 0.2, 9.6);

  const blockers = [...forest.trees, ...props.blockers];
  return {
    light, water, terrain, forest, props,
    ground: height,
    height, waterDepth, riverDist, inFord,
    // where a fighter may stand: not in the deep channel, not in the trees
    arena: null, setTime,
    walkable(x, z) {
      if (waterDepth(x, z) > 0.45) return false;
      const a = this.arena;
      if (a) return a.rx ? ((x - a.x) / a.rx) ** 2 + ((z - a.z) / a.rz) ** 2 < 1 : Math.hypot(x - a.x, z - a.z) < a.r;
      if (Math.abs(x) > 22 || z < -16 || z > 16) return false;
      return true;
    },
    blockers,
    focus(cam, target) { FADE.uCamPos.value.copy(cam); FADE.uFocus.value.copy(target).setY(target.y + 1.0); light.follow(target); },
    update(t, dt) {
      props.update(t);
      const p = motes.geometry.attributes.position.array;
      for (let i = 0; i < p.length; i += 3) { p[i] += Math.sin(t * 0.3 + i) * dt * 0.2 + dt * 0.15; p[i + 1] += Math.sin(t * 0.7 + i * 0.3) * dt * 0.05; if (p[i] > 15) p[i] = -15; }
      motes.geometry.attributes.position.needsUpdate = true;
      for (const s of smoke) {
        const u = (s.userData.t + t * 0.08) % 1;
        s.position.set(fireAt.x + Math.sin(u * 5 + s.userData.t * 9) * 0.3 * u + u * 0.8, fireAt.y + u * 4.5, fireAt.z - u * 0.4);
        s.scale.setScalar(0.4 + u * 2.4); s.material.opacity = Math.sin(u * Math.PI) * 0.32;
      }
    },
  };
}
