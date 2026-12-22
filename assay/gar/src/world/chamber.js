// The Pairing, the first night. Canon: "They seal the ones nobody paid for in by twos." Two go in; one comes
// out a cadet; the other is carried out by the other door, and nobody says where it goes. Fifteen Assayers
// watch a Pairing from a low balcony in the dark; an Assayer's boots burn blue, because he does not stand on
// the ground the cadets bleed on. The room itself is not described: its stone, doors and lamp are ours.
import * as THREE from 'three';
import { makeMaterial, wearState } from '../render/materials.js';

export const CHAMBER = { x: 0, z: 90, r: 5.6 };   // well outside the valley; the valley is hidden while he is here

const wear = wearState(); wear.uDirt.value = 0.5; wear.uSoot.value = 0.45; wear.uScratch.value = 0.25;
const M = {
  floor: makeMaterial('plate', { color: '#6f6a5f', rough: 0.92, clearcoat: 0 }, wear),
  wall: makeMaterial('plate', { color: '#59544b', rough: 0.95, clearcoat: 0 }, wear),
  dark: makeMaterial('plate', { color: '#2c2925', rough: 0.95, clearcoat: 0 }, wear),
  wood: makeMaterial('leather', { color: '#3c2d20', rough: 0.9 }, wear),
  iron: makeMaterial('steel', { color: '#3b3a37', rough: 0.6 }, wear),
  gilt: makeMaterial('gilt', {}, wear),
  robe: makeMaterial('cloth', { color: '#ece6d8' }, wearState()),
};

// flagstones, drawn once: a little colour drift and dark joints
function flagTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#8a8478'; g.fillRect(0, 0, 512, 512);
  const rows = 8;
  for (let r = 0; r < rows; r++) {
    let x = (r % 2) * -40; const h = 512 / rows;
    while (x < 512) { const w = 60 + Math.random() * 70, k = 0.8 + Math.random() * 0.35; g.fillStyle = `rgb(${138 * k | 0},${132 * k | 0},${120 * k | 0})`; g.fillRect(x + 3, r * h + 3, w - 6, h - 6); x += w; }
  }
  for (let i = 0; i < 2200; i++) { g.fillStyle = `rgba(30,25,20,${Math.random() * 0.12})`; g.fillRect(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 4, 1 + Math.random() * 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// the wall: dressed courses, darker joints, soot rising from the floor and grime where hands have leaned (ours)
function wallTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#4a463f'; g.fillRect(0, 0, 512, 256);
  const rows = 9, h = 256 / rows;
  for (let r = 0; r < rows; r++) {
    let x = (r % 2) * -36;
    while (x < 512) { const w = 54 + Math.random() * 48, k = 0.82 + Math.random() * 0.3; g.fillStyle = `rgb(${120 * k | 0},${113 * k | 0},${100 * k | 0})`; g.fillRect(x + 2, r * h + 2, w - 4, h - 4);
      g.fillStyle = 'rgba(255,240,215,0.06)'; g.fillRect(x + 2, r * h + 2, w - 4, 2); x += w; }
  }
  const soot = g.createLinearGradient(0, 256, 0, 120); soot.addColorStop(0, 'rgba(18,14,10,0.55)'); soot.addColorStop(1, 'rgba(18,14,10,0)'); g.fillStyle = soot; g.fillRect(0, 120, 512, 136);
  for (let i = 0; i < 26; i++) { const x = Math.random() * 512, w = 6 + Math.random() * 22, top = 40 + Math.random() * 120, gr = g.createLinearGradient(0, 256, 0, top); gr.addColorStop(0, 'rgba(20,15,10,0.28)'); gr.addColorStop(1, 'rgba(20,15,10,0)'); g.fillStyle = gr; g.fillRect(x, top, w, 256 - top); }
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(25,20,15,${Math.random() * 0.14})`; g.fillRect(Math.random() * 512, Math.random() * 256, 1 + Math.random() * 3, 1 + Math.random() * 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(7, 1); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

const flameTex = (() => {
  let t = null;
  return () => { if (t) return t; const c = document.createElement('canvas'); c.width = 32; c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(16, 48, 1, 16, 40, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(160,200,255,.9)'); gr.addColorStop(1, 'rgba(60,110,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 64); t = new THREE.CanvasTexture(c); return t; };
})();

// An Assayer: a tall white hood with a gilt band, a long white robe gilt at the hem, a stole in his own colour,
// gold eyes in the hood's shadow, and the boots burning blue under the hem.
function assayer(stole, seed) {
  const g = new THREE.Group();
  const robe = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.34, 0], [0.3, 0.3], [0.24, 0.8], [0.22, 1.2], [0.26, 1.38], [0.12, 1.46], [0.001, 1.47]].map(([x, y]) => new THREE.Vector2(x, y)), 14), M.robe); robe.position.y = 0.12; g.add(robe);
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.016, 5, 20), M.gilt); hem.rotation.x = Math.PI / 2; hem.position.y = 0.14; g.add(hem);
  const hood = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.15, 0.02], [0.165, 0.2], [0.155, 0.34], [0.115, 0.44], [0.055, 0.49], [0.001, 0.5]].map(([x, y]) => new THREE.Vector2(x, y)), 12), M.robe); hood.position.y = 1.5; g.add(hood);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.014, 5, 16), M.gilt); band.rotation.x = Math.PI / 2; band.position.y = 1.72; g.add(band);
  const stone = new THREE.Mesh(new THREE.OctahedronGeometry(0.025), new THREE.MeshStandardMaterial({ color: stole, metalness: 0.3, roughness: 0.3 })); stone.position.set(0, 1.72, 0.16); g.add(stone);
  const shade = new THREE.Mesh(new THREE.CircleGeometry(0.11, 12), M.dark); shade.position.set(0, 1.6, 0.135); g.add(shade);
  const eyeM = new THREE.MeshBasicMaterial({ color: '#e8c25a' });
  for (const x of [-0.035, 0.035]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.011, 8), eyeM); e.position.set(x, 1.61, 0.137); g.add(e); }
  const st = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.9, 0.02), makeMaterial('cloth', { color: stole }, wearState())); st.position.set(0, 1.0, 0.255); st.rotation.x = -0.05; g.add(st);
  const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), color: '#7fb0ff', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  flame.scale.set(0.55, 0.42, 1); flame.position.y = 0.06; g.add(flame);
  g.userData.flame = flame; g.userData.ph = seed;
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

export function buildChamber() {
  const group = new THREE.Group(); group.position.set(CHAMBER.x, 0, CHAMBER.z);
  const R = 7.4, H = 6.4;
  const flag = flagTexture();
  const floorM = M.floor.clone(); floorM.map = flag; floorM.color.set('#a39c8f');
  const floor = new THREE.Mesh(new THREE.CircleGeometry(R + 0.2, 48), floorM); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; group.add(floor);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 40, 1, true), M.wall); wall.material = M.wall.clone(); wall.material.map = wallTexture(); wall.material.color.set('#c9c0b0'); wall.material.side = THREE.BackSide; wall.position.y = H / 2; wall.receiveShadow = true; group.add(wall);
  const ceil = new THREE.Mesh(new THREE.CircleGeometry(R, 40), M.dark); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; group.add(ceil);
  // a worn step at the foot of the wall
  const step = new THREE.Mesh(new THREE.TorusGeometry(R - 0.15, 0.22, 4, 48), M.dark); step.rotation.x = Math.PI / 2; step.scale.z = 0.6; step.position.y = 0.05; group.add(step);
  // the two doors: the one they came in by (south), and the other door (north, under the balcony)
  const door = (ang) => {
    const d = new THREE.Group(); d.rotation.y = ang; group.add(d);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.6, 0.16), M.wood); leaf.position.set(0, 1.3, -(R - 0.12)); d.add(leaf);
    for (const y of [0.5, 1.3, 2.1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 0.04), M.iron); b.position.set(0, y, -(R - 0.22)); d.add(b); }
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.12, 6, 16, Math.PI), M.dark); arch.position.set(0, 2.55, -(R - 0.1)); d.add(arch);
    return d;
  };
  door(0); door(Math.PI);
  // the balcony: low, on the north side, in the dark, behind a parapet
  const bal = new THREE.Group(); group.add(bal);
  const arc = Math.PI * 0.72, a0 = -arc / 2, BY = 2.5, BR = R - 0.85;
  const ledge = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.02, R - 0.02, 0.24, 40, 1, true, Math.PI + a0, arc), M.dark); ledge.position.y = BY; bal.add(ledge);
  const deck = new THREE.Mesh(new THREE.RingGeometry(R - 1.6, R, 32, 1, Math.PI / 2 + a0, arc), M.dark); deck.rotation.x = -Math.PI / 2; deck.position.y = BY + 0.12; deck.material = M.dark.clone(); deck.material.side = THREE.DoubleSide; bal.add(deck);
  const par = new THREE.Mesh(new THREE.CylinderGeometry(R - 1.55, R - 1.55, 0.9, 40, 1, true, Math.PI + a0, arc), M.wall); par.material = M.wall.clone(); par.material.side = THREE.DoubleSide; par.position.y = BY + 0.55; bal.add(par);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(R - 1.55, 0.05, 5, 40, arc), M.gilt); rail.rotation.set(Math.PI / 2, 0, Math.PI / 2 + a0 + Math.PI); rail.position.y = BY + 1.02; bal.add(rail);
  // fifteen of them
  const STOLES = ['#7a5ac8', '#c8452e', '#3a6ac8', '#2aa6a0', '#e8c25a', '#58b848', '#c85a9a', '#8a8a92'];
  const watchers = [];
  for (let i = 0; i < 15; i++) {
    const a = Math.PI + a0 + (i + 0.5) / 15 * arc, rr = R - 0.75 - (i % 2) * 0.45;
    const w = assayer(STOLES[(i * 3) % STOLES.length], i * 1.7);
    w.position.set(Math.sin(a) * rr, BY + 0.14 + 0.05, Math.cos(a) * rr); w.rotation.y = Math.atan2(-w.position.x, -w.position.z);
    w.scale.setScalar(1.02 + ((i * 7) % 5) * 0.015);
    bal.add(w); watchers.push(w);
  }
  // the light: one ring lamp hung over the floor, and two small lamps by the doors
  const lamp = new THREE.Group(); lamp.position.y = H - 1.4; group.add(lamp);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.05, 6, 32), M.gilt); ring.rotation.x = Math.PI / 2; lamp.add(ring);
  for (let i = 0; i < 3; i++) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.4, 4), M.iron); const a = i / 3 * Math.PI * 2; ch.position.set(Math.cos(a) * 0.35, 0.7, Math.sin(a) * 0.35); ch.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45); lamp.add(ch); }
  const glowM = new THREE.MeshBasicMaterial({ color: '#ffe2a8' });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), glowM); b.position.set(Math.cos(a) * 0.7, 0.04, Math.sin(a) * 0.7); lamp.add(b); }
  const spot = new THREE.SpotLight('#ffe7c2', 60, 14, 0.78, 0.65, 1.6); spot.position.set(0, H - 1.3, 0); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0004; spot.shadow.camera.near = 0.5; spot.shadow.camera.far = 12;
  spot.target.position.set(0, 0, 0); group.add(spot, spot.target);
  const small = [];
  for (const z of [R - 1.2, -(R - 1.2)]) { const l = new THREE.PointLight('#ffb070', 3, 6, 2); l.position.set(1.2, 2.6, z); group.add(l); small.push(l); const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), glowM); b.position.copy(l.position); group.add(b); }
  // the Assayers' own light: the blue under the hems, a little on the balcony
  const blue = new THREE.PointLight('#6f9cff', 4, 7, 2); blue.position.set(0, BY + 0.4, -(R - 1.0)); group.add(blue);
  // brackets on the bare south wall, their flames no more than a glow: the room is lit from above (ours)
  { const brM = new THREE.MeshBasicMaterial({ color: '#ffcf8a' }), brG = new THREE.BoxGeometry(0.08, 0.34, 0.1), cupG = new THREE.CylinderGeometry(0.09, 0.05, 0.1, 8), flG = new THREE.SphereGeometry(0.055, 8, 6);
    for (const a of [0.55, 1.15, 1.75, -0.55, -1.15, -1.75]) {
      const b = new THREE.Group(); b.rotation.y = a; group.add(b);   /* angle 0 is the south door: the balcony is opposite */
      const arm = new THREE.Mesh(brG, M.iron); arm.position.set(0, 2.05, R - 0.06); b.add(arm);
      const cup = new THREE.Mesh(cupG, M.iron); cup.position.set(0, 2.25, R - 0.16); b.add(cup);
      const fl = new THREE.Mesh(flG, brM); fl.position.set(0, 2.34, R - 0.16); fl.scale.y = 1.5; b.add(fl);
    } }
  group.visible = false;
  return {
    group, spot, watchers, floorY: 0,
    update(t, focus, dt = 0.016) {
      // the hoods follow the fight below, each a little late and not all the way: men watching, not statues (OURS)
      if (focus) { const fx = focus.x - CHAMBER.x, fz = focus.z - CHAMBER.z;
        for (const w of watchers) { const u = w.userData; if (u.base === undefined) { u.base = w.rotation.y; u.lag = 0.6 + (u.ph % 1) * 1.4; }
          let d = Math.atan2(fx - w.position.x, fz - w.position.z) - u.base; d = Math.atan2(Math.sin(d), Math.cos(d)); d = Math.max(-0.55, Math.min(0.55, d));
          const want = u.base + d + Math.sin(t * 0.23 + u.ph) * 0.06; w.rotation.y += (want - w.rotation.y) * Math.min(1, dt * u.lag); } }
      for (const w of watchers) { const f = w.userData.flame, ph = w.userData.ph; f.material.opacity = 0.65 + Math.sin(t * 11 + ph) * 0.18 + Math.sin(t * 23 + ph * 2) * 0.1; f.scale.y = 0.4 + Math.sin(t * 9 + ph) * 0.05; w.position.y = BY + 0.19 + Math.sin(t * 0.9 + ph) * 0.03; }
      for (const l of small) l.intensity = 3 * (1 + Math.sin(t * 7 + l.position.z) * 0.06);
      lamp.rotation.y = Math.sin(t * 0.3) * 0.05;
    },
  };
}
