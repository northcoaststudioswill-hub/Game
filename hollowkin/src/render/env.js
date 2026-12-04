// Environmental dressing with ecological logic: lantern-caps grow where the sim has flora;
// crystals grow from lumen-bearing walls; the Sleeper's overgrowth surrounds the Signal;
// pools are animated fluid surfaces; spores drift through each biome in its own colour.
import * as THREE from 'three';
import { MAT } from '../config.js';
import { biomeAt } from '../terrain/worldgen.js';
import { Noise3 } from '../core/noise.js';
import { blobGeometry, membraneMaterial } from './creatureGeom.js';

const N = new Noise3(5);

// ---------------------------------------------------------------- lantern caps (flora)
function lanternCapGeometry() {
  // a bundle of curved stems ending in translucent lantern bulbs
  const parts = [];
  const stem = new THREE.CylinderGeometry(0.03, 0.05, 1, 6, 4, true);
  const pos = stem.attributes.position;
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) + 0.5; pos.setX(i, pos.getX(i) + Math.sin(y * 2.2) * 0.08); pos.setY(i, y); }
  stem.computeVertexNormals();
  return stem;
}
export class FloraView {
  constructor(scene, sim, renderer) {
    this.scene = scene; this.sim = sim; this.r = renderer;
    this.group = new THREE.Group(); scene.add(this.group);
    this.stemGeo = lanternCapGeometry();
    this.bulbGeo = blobGeometry(0.16, 2, 9);
    this.stemMat = new THREE.MeshStandardMaterial({ color: 0x5a3a24, roughness: 0.7 });
    this.bulbMat = membraneMaterial(new THREE.Color(0xffb060), new THREE.Color(0xff8a20).multiplyScalar(1.8), 0.75);
    this.bulbMatDim = membraneMaterial(new THREE.Color(0x705040), new THREE.Color(0x402010), 0.6);
    this.views = new Map();
    this.anchors = new Map();
    sim.events.on('floraAdded', () => this.sync());
    sim.events.on('floraChanged', () => this.sync());
    this.sync();
  }
  sync() {
    const alive = new Set(this.sim.flora.map((f) => f.id));
    for (const [id, v] of this.views) if (!alive.has(id)) { this.group.remove(v); this.views.delete(id); const a = this.anchors.get(id); if (a) this.r.removeAnchor(a); this.anchors.delete(id); }
    for (const f of this.sim.flora) {
      if (this.views.has(f.id)) continue;
      const g = new THREE.Group();
      g.position.set(f.x, f.y - 0.05, f.z);
      let seed = f.seed;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const n = 5 + Math.floor(rnd() * 4);
      g.userData.bulbs = [];
      for (let i = 0; i < n; i++) {
        const h = 0.35 + rnd() * 0.75;
        const st = new THREE.Mesh(this.stemGeo, this.stemMat);
        const a = rnd() * Math.PI * 2, r = rnd() * 0.45;
        st.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
        st.scale.set(1, h, 1); st.rotation.set((rnd() - 0.5) * 0.5, rnd() * 6, (rnd() - 0.5) * 0.5);
        g.add(st);
        const b = new THREE.Mesh(this.bulbGeo, this.bulbMat);
        b.position.set(0, 1, 0); b.scale.setScalar((0.6 + rnd() * 0.7) / h);
        b.scale.y *= h; st.add(b);
        g.userData.bulbs.push(b);
      }
      this.group.add(g); this.views.set(f.id, g);
      this.anchors.set(f.id, this.r.addAnchor({ x: f.x, y: f.y + 0.9, z: f.z }, biomeAt(this.sim.layout, f.x, f.y, f.z) === 1 ? 0x60e0ff : 0xff9a40, 2.6, 7, 0.25));
    }
  }
  update(t) {
    for (const f of this.sim.flora) {
      const v = this.views.get(f.id); if (!v) continue;
      const k = f.max ? f.amount / f.max : 0;
      v.scale.setScalar(0.45 + 0.55 * k);
      v.rotation.y = Math.sin(t * 0.3 + f.id) * 0.05;
      for (const b of v.userData.bulbs) b.material = k > 0.2 ? this.bulbMat : this.bulbMatDim;
      const a = this.anchors.get(f.id); if (a) a.mult = 0.25 + 0.75 * k;
    }
  }
}

// ---------------------------------------------------------------- crystals, ribs-dressing, sleeper overgrowth
export function buildCrystals(scene, sim, renderer) {
  const field = sim.field, L = sim.layout;
  const geo = new THREE.CylinderGeometry(0, 0.12, 1, 6, 1);
  geo.translate(0, 0.5, 0);
  const mat = new THREE.MeshStandardMaterial({ color: 0x1a6c80, emissive: 0x29c8ff, emissiveIntensity: 1.25, roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.85 });
  const memMat = new THREE.MeshStandardMaterial({ color: 0x3a1a60, emissive: 0xa060ff, emissiveIntensity: 1.6, roughness: 0.05, transparent: true, opacity: 0.85 });
  const placements = [], memPlacements = [];
  const tryPlace = (cx, cy, cz, radius, count, list, matId) => {
    let tries = 0;
    while (list.length < count && tries++ < count * 25) {
      const d = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.35, Math.random() - 0.5).normalize();
      const hit = field.raycast(cx, cy, cz, d.x, d.y, d.z, radius);
      if (!hit) continue;
      if (matId != null && field.materialAt(hit.x, hit.y, hit.z) !== matId && Math.random() < 0.7) continue;
      const n = new THREE.Vector3(hit.nx, hit.ny, hit.nz);
      const cluster = 2 + Math.floor(Math.random() * 4);
      for (let k = 0; k < cluster; k++) {
        const p = new THREE.Vector3(hit.x, hit.y, hit.z).addScaledVector(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5), 0.5);
        const dir = n.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.8)).normalize();
        list.push({ p, dir, h: 0.4 + Math.random() * (matId === MAT.MEMORY ? 0.9 : 1.6), w: 0.6 + Math.random() * 1.2 });
      }
    }
  };
  tryPlace(L.glass.c[0], L.glass.c[1] - 2, L.glass.c[2], 14, 120, placements, MAT.LUMEN);
  tryPlace(60, 13, 30, 6, 14, placements, MAT.LUMEN);
  tryPlace(L.sleeperChamber.c[0], L.sleeperChamber.c[1], L.sleeperChamber.c[2], 9, 50, memPlacements, MAT.MEMORY);
  const mk = (list, m) => {
    const im = new THREE.InstancedMesh(geo, m, list.length);
    const q = new THREE.Quaternion(), s = new THREE.Vector3(), mat4 = new THREE.Matrix4();
    list.forEach((c, i) => { q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), c.dir); s.set(c.w, c.h, c.w); mat4.compose(c.p, q, s); im.setMatrixAt(i, mat4); });
    im.userData.list = list;
    scene.add(im);
    return im;
  };
  const crystals = mk(placements, mat), memories = mk(memPlacements, memMat);
  // light anchors: cool crystal light in the Glasswood, violet around the Sleeper
  for (let i = 0; i < placements.length; i += 14) renderer.addAnchor(placements[i].p.clone().addScaledVector(placements[i].dir, 0.8), 0x3fd8ff, 4.5, 11, 0.08);
  for (let i = 0; i < memPlacements.length; i += 12) renderer.addAnchor(memPlacements[i].p.clone().addScaledVector(memPlacements[i].dir, 0.6), 0xb070ff, 4, 10, 0.2);
  return {
    crystals, memories,
    // crystals whose rock was excavated fall away (they are removed with the stone)
    onTerrainChange(aabb) {
      for (const im of [crystals, memories]) {
        let changed = false;
        im.userData.list.forEach((c, i) => {
          if (c.gone) return;
          if (c.p.x < aabb.x0 - 1 || c.p.x > aabb.x1 + 1 || c.p.y < aabb.y0 - 1 || c.p.y > aabb.y1 + 1 || c.p.z < aabb.z0 - 1 || c.p.z > aabb.z1 + 1) return;
          const back = c.p.clone().addScaledVector(c.dir, -0.25);
          if (field.sample(back.x, back.y, back.z) <= 0) { c.gone = true; im.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); changed = true; }
        });
        if (changed) im.instanceMatrix.needsUpdate = true;
      }
    },
  };
}

// The Sleeper: the terrain carries its body; this adds the biomechanical overgrowth and its heart-light.
export function buildSleeper(scene, sim, renderer) {
  const L = sim.layout, sc = L.sleeperChamber.c;
  const g = new THREE.Group();
  const ribMat = new THREE.MeshPhysicalMaterial({ color: 0x3a1420, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2, emissive: 0x401030, emissiveIntensity: 0.4 });
  const veinMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff3a8a).multiplyScalar(2.2) });
  const base = new THREE.Vector3(sc[0], sc[1] - 4.2, sc[2]);
  // dorsal spines along the curled body ring
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 * 0.86 + 0.5;
    const ringR = 3.2 + 0.35 * Math.sin(a * 2);
    const p = new THREE.Vector3(base.x + Math.cos(a) * ringR, base.y + 1.35, base.z + Math.sin(a) * ringR);
    const h = 0.6 + 0.6 * Math.abs(Math.sin(i * 1.7));
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.16, h, 6), ribMat);
    sp.position.copy(p).add(new THREE.Vector3(0, h / 2 - 0.1, 0));
    sp.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
    g.add(sp);
  }
  // luminous vein tubes over the body
  for (let k = 0; k < 4; k++) {
    const pts = [];
    for (let i = 0; i <= 30; i++) {
      const a = (i / 30) * Math.PI * 1.7 + k * 1.1;
      const ringR = 3.2 + 0.35 * Math.sin(a * 2);
      const off = 1.2 * Math.sin(i * 0.5 + k);
      pts.push(new THREE.Vector3(base.x + Math.cos(a) * (ringR + off * 0.3), base.y + 0.9 + Math.cos(i * 0.5 + k) * 0.4, base.z + Math.sin(a) * (ringR + off * 0.3)));
    }
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.05, 5), veinMat);
    g.add(tube);
  }
  // a single enormous closed "eye-pit" cluster on the head: faceless like the kin, but vast
  const pitMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff6ab0).multiplyScalar(2) });
  for (let i = 0; i < 7; i++) {
    const a = (i / 6 - 0.5) * 2.2;
    const pit = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), pitMat);
    pit.position.set(base.x + 0.2 + Math.sin(a) * 1.4, base.y + 1.6 + Math.cos(a * 1.5) * 0.25, base.z + 0.3 + Math.cos(a) * 0.6 + 1.0);
    g.add(pit);
  }
  scene.add(g);
  const heart = renderer.addAnchor({ x: base.x, y: base.y + 3, z: base.z }, 0xff3a8a, 9, 16, 0.05);
  return {
    group: g, heart, veinMat, pitMat,
    update(t, pulse) {
      // answered: awake and bright, breathing faster; silenced: almost dark
      const end = sim.flags.ending;
      if (end === 'silence') { veinMat.color.setRGB(0.25, 0.06, 0.14); pitMat.color.setRGB(0.2, 0.08, 0.14); heart.mult = 0.12; return; }
      if (end === 'answer') pulse = Math.max(pulse, 0.5 + 0.5 * Math.sin(t * 1.3));
      const k = 1.4 + Math.sin(t * 0.7) * 0.4 + pulse * 2.5;
      veinMat.color.setRGB(1, 0.23, 0.54).multiplyScalar(k);
      pitMat.color.setRGB(1, 0.42, 0.7).multiplyScalar(1 + pulse * 2.5);
      heart.mult = 0.7 + pulse * 1.6 + Math.sin(t * 0.7) * 0.2;
    },
  };
}

// ---------------------------------------------------------------- pools
export function buildPools(scene, sim) {
  const mats = [];
  const tex = makeRippleNormal();
  for (const p of sim.pools) {
    const geo = new THREE.CircleGeometry(p.r + 1.2, 48);
    geo.rotateX(-Math.PI / 2);
    const glass = biomeAt(sim.layout, p.x, p.y, p.z) === 1;
    const m = new THREE.MeshPhysicalMaterial({ color: glass ? 0x0a3040 : 0x1a1008, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.88, normalMap: tex, normalScale: new THREE.Vector2(0.35, 0.35), clearcoat: 1, emissive: glass ? 0x0a4a60 : 0x301a08, emissiveIntensity: 0.4, depthWrite: true });
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(p.x, p.y, p.z);
    mesh.renderOrder = 1;
    scene.add(mesh); mats.push(m);
  }
  return { update(t) { tex.offset.set(t * 0.02, t * 0.013); tex.rotation = Math.sin(t * 0.05) * 0.2; } };
}
function makeRippleNormal() {
  const S = 128, data = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const h = (u, v) => Math.sin((u + v * 0.3) / S * Math.PI * 8) * 0.5 + N.noise(u / 14, v / 14, 0) * 0.8 + N.noise(u / 5, v / 5, 3) * 0.3;
    const dx = h(x + 1, y) - h(x - 1, y), dy = h(x, y + 1) - h(x, y - 1);
    const n = new THREE.Vector3(-dx, -dy, 2).normalize();
    const i = (y * S + x) * 4;
    data[i] = (n.x * 0.5 + 0.5) * 255; data[i + 1] = (n.y * 0.5 + 0.5) * 255; data[i + 2] = (n.z * 0.5 + 0.5) * 255; data[i + 3] = 255;
  }
  const t = new THREE.DataTexture(data, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.needsUpdate = true;
  return t;
}

// ---------------------------------------------------------------- spores & particles
export class Spores {
  constructor(scene, sim, count) {
    const pos = new Float32Array(count * 3), col = new Float32Array(count * 3), ph = new Float32Array(count);
    let n = 0, tries = 0;
    const L = sim.layout;
    while (n < count && tries++ < count * 40) {
      const x = 4 + Math.random() * (sim.W - 8), y = 3 + Math.random() * (sim.H - 8), z = 4 + Math.random() * (sim.D - 8);
      if (sim.field.sample(x, y, z) > -1.2) continue;
      const b = biomeAt(L, x, y, z);
      const c = b === 1 ? [0.35, 0.9, 1.0] : b === 2 ? [0.9, 0.4, 0.8] : [1.0, 0.65, 0.3];
      pos.set([x, y, z], n * 3); col.set(c, n * 3); ph[n] = Math.random() * 100; n++;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos.subarray(0, n * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(col.subarray(0, n * 3), 3));
    g.setAttribute('phase', new THREE.BufferAttribute(ph.subarray(0, n), 1));
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uScale: { value: 300 } },
      vertexShader: `attribute float phase; attribute vec3 color; varying vec3 vC; varying float vA; uniform float uTime; uniform float uScale;
        void main(){ vec3 p = position; float t = uTime*0.15 + phase;
          p += vec3(sin(t*1.3)*0.6, sin(t*0.7)*0.4 + mod(uTime*0.05+phase, 3.0)*0.2, cos(t*1.1)*0.6);
          vec4 mv = modelViewMatrix * vec4(p,1.0); gl_Position = projectionMatrix * mv;
          float tw = 0.5 + 0.5*sin(uTime*2.0 + phase*7.0);
          gl_PointSize = uScale * (0.025 + 0.02*tw) / -mv.z; vC = color; vA = (0.35 + 0.65*tw) * smoothstep(60.0, 8.0, -mv.z) * smoothstep(0.3, 1.5, -mv.z); }`,
      fragmentShader: `varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord-0.5); if(d>0.5) discard; float a = smoothstep(0.5,0.0,d); gl_FragColor = vec4(vC*1.8, a*vA); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(g, this.mat);
    this.points.frustumCulled = false;
    scene.add(this.points);
  }
  update(t, h) { this.mat.uniforms.uTime.value = t; this.mat.uniforms.uScale.value = h * 0.5; }
}

// Pooled burst particles: dust from excavation, secretion motes, impacts.
export class Bursts {
  constructor(scene, max = 600) {
    this.max = max;
    this.pos = new Float32Array(max * 3); this.vel = new Float32Array(max * 3); this.col = new Float32Array(max * 3); this.life = new Float32Array(max); this.size = new Float32Array(max);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    g.setAttribute('size', new THREE.BufferAttribute(this.size, 1));
    this.geo = g;
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uScale: { value: 300 } },
      vertexShader: `attribute vec3 color; attribute float size; varying vec3 vC; varying float vS; uniform float uScale;
        void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*mv; gl_PointSize = uScale*size/-mv.z; vC=color; vS=size; }`,
      fragmentShader: `varying vec3 vC; varying float vS; void main(){ if (vS<=0.0) discard; float d=length(gl_PointCoord-0.5); if(d>0.5) discard; gl_FragColor=vec4(vC, smoothstep(0.5,0.1,d)*0.85); }`,
      transparent: true, depthWrite: false,
    });
    this.points = new THREE.Points(g, this.mat); this.points.frustumCulled = false;
    scene.add(this.points);
    this.i = 0;
  }
  emit(p, n, color, speed = 1.5, size = 0.06, up = 1) {
    for (let k = 0; k < n; k++) {
      const i = this.i = (this.i + 1) % this.max;
      this.pos[i * 3] = p.x; this.pos[i * 3 + 1] = p.y; this.pos[i * 3 + 2] = p.z;
      this.vel[i * 3] = (Math.random() - 0.5) * speed; this.vel[i * 3 + 1] = Math.random() * speed * up; this.vel[i * 3 + 2] = (Math.random() - 0.5) * speed;
      this.col[i * 3] = color.r; this.col[i * 3 + 1] = color.g; this.col[i * 3 + 2] = color.b;
      this.life[i] = 0.6 + Math.random() * 0.8; this.size[i] = size * (0.5 + Math.random());
    }
  }
  update(dt, h) {
    this.mat.uniforms.uScale.value = h * 0.5;
    for (let i = 0; i < this.max; i++) {
      if (this.life[i] <= 0) { this.size[i] = 0; continue; }
      this.life[i] -= dt;
      this.vel[i * 3 + 1] -= 3.5 * dt;
      this.pos[i * 3] += this.vel[i * 3] * dt; this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt; this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      if (this.life[i] <= 0) this.size[i] = 0;
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.color.needsUpdate = true; this.geo.attributes.size.needsUpdate = true;
  }
}
