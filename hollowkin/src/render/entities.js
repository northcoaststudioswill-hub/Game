// Views for items, living structures, designations, the chorus network, gnawers and echoes.
import * as THREE from 'three';
import { RES } from '../config.js';
import { STRUCT_DEFS, structureProgress } from '../sim/structures.js';
import { shapeCenter } from '../sim/jobs.js';
import { blobGeometry, membraneMaterial, segmentGeometry } from './creatureGeom.js';
import { Noise3 } from '../core/noise.js';

const N = new Noise3(11);

// ---------------------------------------------------------------- items
export class ItemsView {
  constructor(scene, sim) {
    this.sim = sim; this.meshes = {};
    const geo = blobGeometry(0.13, 1, 5);
    for (const t in RES) {
      const c = new THREE.Color(RES[t].color);
      const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: RES[t].glow, roughness: t === 'grit' ? 0.8 : 0.3, metalness: t === 'lumen' ? 0.3 : 0 });
      const im = new THREE.InstancedMesh(geo, m, 256);
      im.count = 0; im.castShadow = true; im.frustumCulled = false;
      scene.add(im); this.meshes[t] = im;
    }
    this.m4 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.s = new THREE.Vector3(); this.p = new THREE.Vector3(); this.e = new THREE.Euler();
  }
  update(t) {
    const counts = {};
    for (const k in this.meshes) counts[k] = 0;
    for (const it of this.sim.items) {
      const im = this.meshes[it.type]; const i = counts[it.type]++;
      if (i >= 256) continue;
      const bob = it.type === 'nectar' || it.type === 'memory' ? Math.sin(t * 2 + it.id) * 0.03 : 0;
      this.p.set(it.x, it.y + 0.1 + bob, it.z);
      this.e.set(it.id * 0.7, it.id * 1.3 + (it.type === 'memory' ? t * 0.5 : 0), it.id * 0.3);
      this.q.setFromEuler(this.e);
      const sc = it.reservedBy ? 1.1 : 1;
      this.s.set(sc, sc, sc);
      this.m4.compose(this.p, this.q, this.s); im.setMatrixAt(i, this.m4);
    }
    for (const k in this.meshes) { this.meshes[k].count = Math.min(256, counts[k]); this.meshes[k].instanceMatrix.needsUpdate = true; }
  }
}

// ---------------------------------------------------------------- living structures
function lumpy(geo, amt, freq, seed = 0) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + amt * N.noise(x * freq + seed, y * freq, z * freq);
    p.setXYZ(i, x * k, y * k, z * k);
  }
  geo.computeVertexNormals(); return geo;
}
function fleshMat(color, emissive, ei = 0.3) { return new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.3, emissive, emissiveIntensity: ei, sheen: 0.5, sheenColor: new THREE.Color(emissive) }); }

function buildStructureMesh(type, s = {}) {
  const g = new THREE.Group();
  const parts = { glow: [], petals: [], bubbles: [], grow: [] };
  if (type === 'heartmound') {
    const mound = new THREE.Mesh(lumpy(new THREE.SphereGeometry(1.7, 40, 26, 0, Math.PI * 2, 0, Math.PI * 0.55), 0.22, 1.1, 3), fleshMat(0x5a2a30, 0x501020, 0.35));
    mound.position.y = -0.55; g.add(mound);
    const veinMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff7a5a).multiplyScalar(1.6) });
    for (let k = 0; k < 7; k++) {
      const pts = []; const a0 = k * 0.9;
      for (let i = 0; i <= 12; i++) { const t = i / 12; const a = a0 + t * 1.3; const r = 1.75 * Math.sin(Math.PI * 0.5 * (1 - t * 0.85)) + 0.05; pts.push(new THREE.Vector3(Math.cos(a) * r, -0.5 + t * 1.35 + N.noise(k, t * 3, 0) * 0.08, Math.sin(a) * r)); }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.045, 5), veinMat));
    }
    parts.glow.push(veinMat);
    const crown = new THREE.Mesh(blobGeometry(0.4, 2, 7), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb080).multiplyScalar(2) }));
    crown.position.y = 0.95; g.add(crown); parts.core = crown;
  } else if (type === 'maw') {
    const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector2(0.05 + Math.sin(t * Math.PI * 0.9) * 1.05 * (1 - t * 0.35) + (t > 0.85 ? (t - 0.85) * 2.2 : 0), t * 1.4)); }
    const body = new THREE.Mesh(lumpy(new THREE.LatheGeometry(pts, 28), 0.08, 2.2, 5), fleshMat(0x6a3a28, 0x401808, 0.3));
    g.add(body); parts.grow.push(body);
    const lipMat = fleshMat(0x8a4a38, 0xff6a30, 0.5);
    for (let i = 0; i < 7; i++) {
      const piv = new THREE.Group(); const a = (i / 7) * Math.PI * 2;
      piv.position.set(Math.cos(a) * 0.65, 1.35, Math.sin(a) * 0.65); piv.rotation.y = -a;
      const petal = new THREE.Mesh(segmentGeometry(0.55, 0.14, 0.03, { bulge: 0.4, knob: 0, curve: 0.25, radial: 7 }), lipMat);
      petal.rotation.z = 0.6; piv.add(petal); g.add(piv); parts.petals.push(piv);
    }
    const pool = new THREE.Mesh(new THREE.CircleGeometry(0.62, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff6aa8).multiplyScalar(1.8) }));
    pool.rotation.x = -Math.PI / 2; pool.position.y = 1.25; g.add(pool); parts.core = pool;
  } else if (type === 'cocoon') {
    const strandMat = fleshMat(0x6a5a40, 0xa08040, 0.35);
    for (let k = 0; k < 9; k++) {
      const pts = [];
      for (let i = 0; i <= 20; i++) { const t = i / 20; const a = k * 0.7 + t * Math.PI * 1.6 * (k % 2 ? 1 : -1); const r = Math.sin(t * Math.PI) * 0.95; pts.push(new THREE.Vector3(Math.cos(a) * r, t * 2.1, Math.sin(a) * r * 0.85)); }
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.045, 5), strandMat); g.add(tube); parts.grow.push(tube);
    }
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.85, 24, 18), membraneMaterial(new THREE.Color(0xffe0a0), new THREE.Color(0xffa040), 0.35));
    inner.scale.set(1, 1.15, 0.9); inner.position.y = 1.05; g.add(inner); parts.core = inner; parts.membrane = inner;
  } else if (type === 'spire') {
    const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push(new THREE.Vector2(0.55 * (1 - t) ** 1.4 + 0.06 + Math.sin(t * 18) * 0.03, t * 4.2)); }
    const geo = new THREE.LatheGeometry(pts, 14);
    const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); const a = y * 0.9; const x = p.getX(i), z = p.getZ(i); p.setX(i, x * Math.cos(a) - z * Math.sin(a) * 0.6); p.setZ(i, x * Math.sin(a) * 0.6 + z * Math.cos(a)); }
    geo.computeVertexNormals();
    const col = new THREE.Mesh(geo, fleshMat(0x24343c, 0x1a6a80, 0.4)); g.add(col); parts.grow.push(col);
    const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x40e8ff).multiplyScalar(2.2) });
    for (let i = 0; i < 6; i++) { const n = new THREE.Mesh(blobGeometry(0.13 - i * 0.012, 1, i), coreMat); n.position.set(Math.sin(i * 2.1) * 0.25 * (1 - i / 6), 0.5 + i * 0.62, Math.cos(i * 2.1) * 0.25 * (1 - i / 6)); g.add(n); }
    const top = new THREE.Mesh(blobGeometry(0.22, 2, 4), coreMat); top.position.y = 4.25; g.add(top);
    parts.glow.push(coreMat); parts.core = top;
  } else if (type === 'brood') {
    const base = new THREE.Mesh(lumpy(new THREE.SphereGeometry(1.15, 30, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), 0.15, 1.5, 9), fleshMat(0x4a2430, 0x601030, 0.3));
    base.scale.y = 0.45; g.add(base); parts.grow.push(base);
    const memb = membraneMaterial(new THREE.Color(0xffc0e0), new THREE.Color(0xff60a0), 0.4);
    for (let i = 0; i < 5; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.42 - i * 0.04, 20, 14), memb);
      const a = i * 1.3; b.position.set(Math.cos(a) * 0.45 * (i ? 1 : 0), 0.55 + (i ? 0.1 : 0.25), Math.sin(a) * 0.45 * (i ? 1 : 0));
      g.add(b); parts.bubbles.push(b);
    }
    const embryo = new THREE.Mesh(blobGeometry(0.16, 2, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd0a0).multiplyScalar(1.8) }));
    embryo.position.set(0, 0.8, 0); g.add(embryo); parts.core = embryo;
  } else if (type === 'buttress') {
    // a twisted pillar of amber resin, flared where it grips floor and roof, with grit settled in it
    const h = Math.max(1.6, s.h || 3);
    const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; const flare = Math.pow(Math.abs(t - 0.5) * 2, 3) * 0.42; pts.push(new THREE.Vector2(0.3 + flare + Math.sin(t * 11) * 0.025, t * (h + 0.3) - 0.15)); }
    const geo = lumpy(new THREE.LatheGeometry(pts, 16), 0.05, 2.6, 11);
    const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = y * 0.7, x = p.getX(i), z = p.getZ(i); p.setX(i, x * Math.cos(a) - z * Math.sin(a)); p.setZ(i, x * Math.sin(a) + z * Math.cos(a)); }
    geo.computeVertexNormals();
    const col = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0xa86a2a, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12, transmission: 0.25, thickness: 0.6, emissive: 0x6a3008, emissiveIntensity: 0.55 }));
    g.add(col); parts.grow.push(col);
    const veinMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb050).multiplyScalar(1.3) });
    for (let k = 0; k < 3; k++) {
      const vp = []; for (let i = 0; i <= 14; i++) { const t = i / 14, a = k * 2.1 + t * (h + 0.3) * 0.7; const r = 0.31 + Math.pow(Math.abs(t - 0.5) * 2, 3) * 0.42; vp.push(new THREE.Vector3(Math.cos(a) * r, t * (h + 0.3) - 0.15, Math.sin(a) * r)); }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(vp), 30, 0.025, 4), veinMat));
    }
    parts.glow.push(veinMat);
  }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { group: g, parts };
}

export class StructuresView {
  constructor(scene, sim, renderer) {
    this.scene = scene; this.sim = sim; this.r = renderer; this.views = new Map();
    this.siteRingGeo = new THREE.RingGeometry(0.9, 1.05, 48); this.siteRingGeo.rotateX(-Math.PI / 2);
    this.storeGeo = blobGeometry(0.12, 1, 8);
    this.storeMats = Object.fromEntries(Object.keys(RES).map((k) => { const c = new THREE.Color(RES[k].color); return [k, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: RES[k].glow * 0.8, roughness: 0.5 })]; }));
    sim.events.on('structurePlaced', () => this.sync());
    sim.events.on('structureRemoved', () => this.sync());
    this.sync();
  }
  sync() {
    const ids = new Set(this.sim.structures.map((s) => s.id));
    for (const [id, v] of this.views) if (!ids.has(id)) { this.scene.remove(v.root); if (v.anchor) this.r.removeAnchor(v.anchor); this.views.delete(id); }
    for (const s of this.sim.structures) {
      if (this.views.has(s.id)) continue;
      const root = new THREE.Group(); root.position.set(s.x, s.y, s.z);
      const { group, parts } = buildStructureMesh(s.type, s);
      root.add(group);
      const ring = new THREE.Mesh(this.siteRingGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc070).multiplyScalar(1.5), transparent: true, opacity: 0.8 }));
      ring.scale.setScalar(STRUCT_DEFS[s.type].radius); ring.position.y = 0.04; root.add(ring);
      const piles = new THREE.Group(); root.add(piles);
      const color = { heartmound: 0xff9070, maw: 0xff7040, cocoon: 0xffc060, spire: 0x40e0ff, brood: 0xff60a0, buttress: 0xffa040 }[s.type];
      const anchor = this.r.addAnchor({ x: s.x, y: s.y + 1.6, z: s.z }, color, s.type === 'heartmound' ? 8 : 4, s.type === 'heartmound' ? 14 : 9, 0.05);
      this.scene.add(root);
      this.views.set(s.id, { root, group, parts, ring, piles, anchor, pulse: 0, lastPile: '' });
    }
  }
  pulse(s) { const v = this.views.get(s.id); if (v) v.pulse = 1; }
  update(t, dt) {
    for (const s of this.sim.structures) {
      const v = this.views.get(s.id); if (!v) continue;
      const prog = structureProgress(s);
      const mature = s.state === 'mature';
      v.pulse = Math.max(0, v.pulse - dt * 1.5);
      // growth stages: seeded ring → swelling substrate → full organ
      const grow = mature ? 1 : Math.max(0.08, prog);
      const breathe = 1 + Math.sin(t * (s.type === 'heartmound' ? 0.9 : 1.4) + s.id) * 0.025 * (mature ? 1 : 0.3) + v.pulse * 0.06;
      // the Heartmound swells as the colony feeds it lumen (eased so the growth is seen, not snapped)
      if (s.type === 'heartmound') { const want = 1 + 0.12 * (this.sim?.flags?.swell || 0); v.swell = (v.swell ?? want) + (want - (v.swell ?? want)) * Math.min(1, dt * 0.4); }
      const sw = v.swell || 1;
      v.group.scale.set(grow * breathe * sw, grow * (mature ? breathe : 0.6 + 0.4 * grow) * sw, grow * breathe * sw);
      v.ring.visible = !mature;
      v.ring.material.opacity = 0.4 + 0.4 * Math.sin(t * 3);
      v.ring.rotation.y = t * 0.3;
      const vit = s.type === 'heartmound' ? 1 : s.vitality;
      const life = mature ? 0.35 + 0.65 * vit : 0.25 + prog * 0.4;
      if (v.anchor) v.anchor.mult = life * (1 + v.pulse);
      for (const m of v.parts.glow) m.color.setScalar(0).add(new THREE.Color(s.type === 'spire' ? 0x40e8ff : 0xff7a5a)).multiplyScalar(0.6 + life * 1.6 + v.pulse * 1.5);
      if (v.parts.petals.length) {
        const open = 0.4 + 0.35 * Math.sin(t * 0.8 + s.id) + v.pulse * 0.5;
        v.parts.petals.forEach((p, i) => { p.children[0].rotation.z = 0.25 + open * 0.8 + Math.sin(t * 2 + i) * 0.05; });
        const nect = (s.store.nectar || 0) / 10;
        v.parts.core.material.color.setRGB(1, 0.42, 0.66).multiplyScalar(0.2 + nect * 2.2 * life);
      }
      if (s.type === 'cocoon' && v.parts.membrane) { v.parts.membrane.material.emissiveIntensity = 0.3 + (s.occupant != null ? 1.2 + Math.sin(t * 2) * 0.4 : 0) * life; }
      if (s.type === 'brood') {
        const g = s.seeded ? s.gestation : 0;
        v.parts.core.scale.setScalar(0.2 + g * 1.8);
        v.parts.core.position.y = 0.8 + Math.sin(t * 2) * 0.02;
        v.parts.bubbles.forEach((b, i) => { b.scale.setScalar(1 + Math.sin(t * 1.5 + i) * 0.04 + g * 0.25 * (i === 0 ? 1 : 0.2)); });
      }
      if (v.parts.core && s.type === 'heartmound') v.parts.core.scale.setScalar(0.9 + Math.sin(t * 0.9) * 0.08 + v.pulse * 0.2);
      if (s.type === 'spire' && v.parts.core) v.parts.core.scale.setScalar(1 + Math.sin(t * 3) * 0.15 * life);
      // visible stock: delivered materials pile beside sites; stored goods heap around the Heartmound
      const src = s.state === 'site' ? s.have : s.store;
      const key = JSON.stringify(src);
      if (key !== v.lastPile) {
        v.lastPile = key; v.piles.clear();
        let i = 0;
        for (const k in src) for (let n = 0; n < Math.min(16, src[k] || 0); n++, i++) {
          const m = new THREE.Mesh(this.storeGeo, this.storeMats[k]);
          const a = i * 2.39996, r = STRUCT_DEFS[s.type].radius + 0.35 + (i % 3) * 0.18;
          m.position.set(Math.cos(a) * r, 0.08 + Math.floor(i / 18) * 0.12, Math.sin(a) * r);
          m.rotation.set(i, i * 2, 0);
          v.piles.add(m);
        }
      }
    }
  }
}

// ---------------------------------------------------------------- designations
export class DesignationsView {
  constructor(scene, sim) {
    this.scene = scene; this.sim = sim; this.views = new Map();
    this.mat = { dig: this.shellMat(0xffa040), fill: this.shellMat(0x50b0ff), own: this.shellMat(0xc060ff) };
  }
  shellMat(color) {
    return new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(color) }, uTime: { value: 0 }, uAlpha: { value: 1 } },
      vertexShader: 'varying vec3 vW; varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
      fragmentShader: 'uniform vec3 uColor; uniform float uTime; uniform float uAlpha; varying vec3 vW; varying vec3 vN; varying vec3 vV; void main(){ float f = 1.0-abs(dot(normalize(vV), vN)); float lines = smoothstep(0.92,1.0, sin((vW.y*6.0 - uTime*2.0))*0.5+0.5); float a = (0.05 + f*0.35 + lines*0.25)*uAlpha; gl_FragColor = vec4(uColor*(1.2+lines), a); }',
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
  }
  update(t, mode) {
    const live = new Set();
    for (const d of this.sim.designations) {
      if (d.done) continue;
      live.add(d.id);
      let v = this.views.get(d.id);
      if (!v) {
        let geo;
        if (d.b) { const len = Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y, d.b.z - d.a.z); geo = new THREE.CapsuleGeometry(d.radius, len, 8, 20); }
        else geo = new THREE.SphereGeometry(d.radius, 28, 18);
        v = new THREE.Mesh(geo, d.owner ? this.mat.own : this.mat[d.kind]);
        const c = shapeCenter(d); v.position.set(c.x, c.y, c.z);
        if (d.b) { const dir = new THREE.Vector3(d.b.x - d.a.x, d.b.y - d.a.y, d.b.z - d.a.z).normalize(); v.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); }
        v.renderOrder = 5;
        this.scene.add(v); this.views.set(d.id, v);
      }
    }
    for (const [id, v] of this.views) if (!live.has(id)) { this.scene.remove(v); v.geometry.dispose(); this.views.delete(id); }
    for (const k in this.mat) { this.mat[k].uniforms.uTime.value = t; this.mat[k].uniforms.uAlpha.value = mode === 'manage' ? 1 : 0.55; }
  }
}

// ---------------------------------------------------------------- chorus network
export class NetworkView {
  constructor(scene, sim) {
    this.sim = sim;
    this.max = 400;
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(this.max * 6); this.t = new Float32Array(this.max * 2); this.str = new Float32Array(this.max * 2);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('lt', new THREE.BufferAttribute(this.t, 1));
    g.setAttribute('str', new THREE.BufferAttribute(this.str, 1));
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uAlpha: { value: 0.4 } },
      vertexShader: 'attribute float lt; attribute float str; varying float vT; varying float vS; void main(){ vT=lt; vS=str; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'uniform float uTime; uniform float uAlpha; varying float vT; varying float vS; void main(){ float p = fract(vT*3.0 - uTime*0.8); float b = smoothstep(0.0,0.1,p)*smoothstep(0.3,0.1,p); gl_FragColor = vec4(vec3(0.6,0.9,1.0)*(0.7+b*2.5), (0.15+b*0.8)*uAlpha*vS); }',
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    this.lines = new THREE.LineSegments(g, this.mat); this.lines.frustumCulled = false;
    scene.add(this.lines);
    this.geo = g;
  }
  update(t, alpha) {
    const links = this.sim.collective.links || [];
    let n = 0;
    for (const [a, b, s] of links) {
      if (n >= this.max) break;
      this.pos.set([a.x, a.y + (a.kind === 'c' ? 0.9 : 1.6), a.z, b.x, b.y + (b.kind === 'c' ? 0.9 : 1.6), b.z], n * 6);
      this.t[n * 2] = 0; this.t[n * 2 + 1] = 1; this.str[n * 2] = this.str[n * 2 + 1] = 0.4 + s * 0.6;
      n++;
    }
    this.geo.setDrawRange(0, n * 2);
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.lt.needsUpdate = true; this.geo.attributes.str.needsUpdate = true;
    this.mat.uniforms.uTime.value = t; this.mat.uniforms.uAlpha.value = alpha;
    this.lines.visible = alpha > 0.01;
  }
}

// ---------------------------------------------------------------- gnawers (a different species entirely)
export class ThreatsView {
  constructor(scene, sim) {
    this.scene = scene; this.sim = sim; this.views = new Map();
    this.segGeo = lumpy(new THREE.SphereGeometry(0.22, 14, 10), 0.12, 6, 2);
    this.mat = new THREE.MeshPhysicalMaterial({ color: 0x3a3428, roughness: 0.5, clearcoat: 0.5, emissive: 0x200800, emissiveIntensity: 0.4 });
    this.docileMat = new THREE.MeshPhysicalMaterial({ color: 0x4a5a48, roughness: 0.5, clearcoat: 0.5, emissive: 0x103010, emissiveIntensity: 0.6 });
    this.toothMat = new THREE.MeshStandardMaterial({ color: 0xe8e0c8, roughness: 0.3 });
  }
  update(t, dt) {
    const live = new Set();
    for (const th of this.sim.threats) {
      live.add(th.id);
      let v = this.views.get(th.id);
      if (!v) {
        const root = new THREE.Group();
        const segs = [];
        for (let i = 0; i < 9; i++) {
          const m = new THREE.Mesh(this.segGeo, this.mat);
          m.scale.setScalar(1 - i * 0.07); root.add(m); segs.push({ m, p: new THREE.Vector3(th.pos.x, th.pos.y, th.pos.z - i * 0.25) });
        }
        const ring = new THREE.Group();
        for (let k = 0; k < 10; k++) { const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.14, 4), this.toothMat); const a = k / 10 * Math.PI * 2; tooth.position.set(Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0.12); tooth.rotation.x = Math.PI / 2; tooth.rotation.z = a; ring.add(tooth); }
        segs[0].m.add(ring);
        this.scene.add(root);
        v = { root, segs, ring }; this.views.set(th.id, v);
      }
      // the body follows the head like a chain
      const head = v.segs[0];
      head.p.lerp(new THREE.Vector3(th.pos.x, th.pos.y + 0.2, th.pos.z), 1 - Math.exp(-12 * dt));
      for (let i = 1; i < v.segs.length; i++) {
        const prev = v.segs[i - 1].p, cur = v.segs[i].p;
        const d = cur.distanceTo(prev);
        if (d > 0.22) cur.lerp(prev, (d - 0.22) / d);
      }
      for (let i = 0; i < v.segs.length; i++) {
        const s = v.segs[i];
        s.m.position.copy(s.p); s.m.position.y += Math.sin(t * 8 - i * 0.8) * 0.04 * (th.alive ? 1 : 0);
        if (i > 0) s.m.lookAt(v.segs[i - 1].p); else s.m.lookAt(s.p.x + Math.sin(th.heading), s.p.y, s.p.z + Math.cos(th.heading));
        s.m.material = th.docile ? this.docileMat : this.mat;
      }
      v.ring.rotation.z = t * (th.state === 'attack' ? 8 : th.state === 'burrow' ? 14 : 2);
      v.root.visible = th.alive || th.deathT < 18;
      if (!th.alive) v.root.position.y = -th.deathT * 0.02;
    }
    for (const [id, v] of this.views) if (!live.has(id)) { this.scene.remove(v.root); this.views.delete(id); }
  }
}

// ---------------------------------------------------------------- echoes of the dead
export class GhostsView {
  constructor(scene, sim) {
    this.sim = sim; this.group = new THREE.Group(); scene.add(this.group);
    this.mat = new THREE.SpriteMaterial({ color: new THREE.Color(0xb080ff).multiplyScalar(2), transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, map: softDot() });
    this.sprites = [];
  }
  update(t) {
    while (this.sprites.length < this.sim.ghosts.length) { const s = new THREE.Sprite(this.mat); this.group.add(s); this.sprites.push(s); }
    this.sprites.forEach((s, i) => {
      const g = this.sim.ghosts[i];
      s.visible = !!g;
      if (!g) return;
      s.position.set(g.x + Math.sin(t * 0.5 + i) * 0.4, g.y + Math.sin(t * 0.9 + i) * 0.2, g.z + Math.cos(t * 0.4 + i) * 0.4);
      s.scale.setScalar(0.6 + Math.sin(t * 2 + i) * 0.15);
    });
  }
}
function softDot() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'); const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
