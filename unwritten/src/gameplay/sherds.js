// Sherds: broken pieces of the Makers' listening jars, lying where the rows once stood. Each one
// carries a stamp fired into the clay in the Makers' hand, which he can read without knowing how.
// Picked up, they are carried (and kept in the journal); shown to the Hollowfolk, they mean more
// than he knows (encounter.js `*showSherds`). A faint glint marks each until it is found. Once the
// Hollow knows what they are, he can lay them in the Hollow (the unwoken bed): in rows, facing
// up-valley, the way the Makers set the jars.

import * as THREE from 'three';
import { glowSprite } from './lightLines.js';

const STORE = 'unwritten.sherds';

/** Where they lie, and what the stamp says. head: the stamp's first line; text: the rest. */
export const SHERDS = [
  { id: 'row4', at: [24.5, -27.0], yaw: 0.6, head: 'Low kiln · row 4 · jar 31 · Kaolin\'s mark', text: 'Set facing up-valley. Strike once at dusk and write down the note it gives.' },
  { id: 'stream', at: [7.5, -12.5], yaw: 2.1, head: 'Row 9 · jar 7', text: 'If it sounds without being struck, do not strike it. Write down what it sings.' },
  { id: 'basin', at: [-5.5, -2.0], yaw: -1.2, head: 'Third firing · walls 6 mm', text: 'Listen for the first bed to settle. It takes years. Be patient with it.' },
  { id: 'arch', at: [-0.5, -43.5], yaw: 1.0, head: 'Row 12 · past the arch', text: 'Came back blank. Nothing is written out there for it to hear.' },
  { id: 'edge', at: [-2.6, -52.1], yaw: -0.4, head: 'Lowland row · last reading', text: 'Every jar in the lowlands went quiet at once, a little after midnight.' },
  { id: 'high', at: [-12.5, -45.5], yaw: 0.3, high: true, head: 'Row 12 · set high, to hear the lowlands', text: 'Put up out of reach of anything that walks. To fetch it, bring a ladder.' },
  { id: 'keeper', at: [-2.2, 28.5], yaw: 2.6, head: 'For Chert, who keeps the chamber', text: 'When the rows begin to answer, they are not broken. Let them be.' },
];

/** A curved piece of a jar wall: glazed outside, bare clay inside, a band of slip across it. */
function sherdMesh(rng) {
  const prof = [];
  for (let i = 0; i <= 6; i++) { const t = i / 6; prof.push(new THREE.Vector2(0.15 + 0.05 * Math.sin(t * Math.PI) - 0.02 * t, t * 0.17)); }
  const span = 0.75 + rng * 0.4;
  const geo = new THREE.LatheGeometry(prof, 8, 0, span);
  // a ragged edge: pull the rim vertices in by a little noise
  const P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) { const y = P.getY(i); const k = Math.sin(i * 12.9898 + rng * 78.2) * 0.5 + 0.5; if (y < 0.01 || y > 0.16) P.setY(i, y + (y < 0.01 ? 1 : -1) * k * 0.025); }
  geo.computeVertexNormals();
  // the slip band, as vertex colour on the glaze
  const col = new Float32Array(P.count * 3), glaze = new THREE.Color('#5f9c95'), band = new THREE.Color('#d8c49a');
  for (let i = 0; i < P.count; i++) { const y = P.getY(i), c = Math.abs(y - 0.095) < 0.018 ? band : glaze; col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const g = new THREE.Group();
  const out = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.0, side: THREE.FrontSide }));
  const inn = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#b98a62', roughness: 0.95, side: THREE.BackSide }));
  out.castShadow = true; g.add(out, inn);
  // lying on its side, curve up, centred on the origin
  g.children.forEach((m) => { m.position.set(0, 0, -0.17); });
  const holder = new THREE.Group(); holder.add(g); g.rotation.set(Math.PI / 2 - 0.25, 0, 0.3);
  return holder;
}

class Sherd {
  constructor(def, world, found) {
    this.def = def; this.found = found;
    const [x, z] = def.at, W = world.collision;
    const y = W.groundHeight(x, z, def.high ? 1e9 : W.terrain(x, z) + 2.2);   // 'high': on top of whatever it lies on
    this.pos = new THREE.Vector3(x, y, z);
    this.mesh = sherdMesh((x * 0.37 + z * 0.11) % 1);
    this.mesh.position.set(x, y + 0.045, z); this.mesh.rotation.y = def.yaw; this.mesh.scale.setScalar(1.35);
    this.glow = glowSprite('#e8fff8', '#6fc9bd'); this.glow.scale.setScalar(0.85);
    this.glow.position.set(x, y + 0.14, z);
    this.focus = new THREE.Vector3(x, y + 0.08, z);
    this.t = Math.random() * 6;
    this.mesh.visible = this.glow.visible = !found;
  }
  update(dt, player) {
    if (this.found) return;
    this.t += dt;
    const d = Math.hypot(player.x - this.pos.x, player.z - this.pos.z);
    // a glint that catches the eye from a way off, and settles as he comes close
    const far = Math.min(1, Math.max(0, (22 - d) / 14)), near = Math.min(1, Math.max(0, (d - 1.2) / 3));
    this.glow.material.uniforms.uA.value = far * (0.25 + 0.55 * near) * (0.55 + 0.45 * Math.pow(Math.max(0, Math.sin(this.t * 1.7)), 6));
  }
}

/** Where the unwoken bed is: two rows of three, facing up-valley (+z), at the Hollow's east edge. */
export const BED = { x: -6.2, z: 13.6, dx: 0.55, dz: 0.62 };

export class Sherds {
  constructor(world, scene) {
    this.scene = scene; this.world = world;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) { /* */ }
    if (Array.isArray(saved)) saved = { found: saved };
    this.found = new Set(saved.found || []);
    this.laid = new Set((saved.laid || []).filter((id) => this.found.has(id)));
    this.group = new THREE.Group(); this.group.name = 'sherds';
    this.list = SHERDS.map((d) => new Sherd(d, world, this.found.has(d.id)));
    for (const s of this.list) this.group.add(s.mesh, s.glow);
    this.bed = new THREE.Group(); this.bed.name = 'unwoken-bed'; this.group.add(this.bed);
    this._bedMeshes = new Map();
    for (const id of this.laid) this._place(id);
    scene.add(this.group);
    this.onFound = null;
  }

  get count() { return this.found.size; }
  /** Found and still carried (not yet laid in the bed). */
  get carried() { return this.found.size - this.laid.size; }
  get bedCentre() { const W = this.world.collision, x = BED.x + BED.dx, z = BED.z + BED.dz * 0.5; return new THREE.Vector3(x, W.groundHeight(x, z, W.terrain(x, z) + 2.2), z); }

  /** One sherd, set upright in its slot in the bed (slot = its place in SHERDS). */
  _place(id) {
    if (this._bedMeshes.has(id)) return;
    const i = SHERDS.findIndex((d) => d.id === id), W = this.world.collision;
    const x = BED.x + (i % 3) * BED.dx, z = BED.z + Math.floor(i / 3) * BED.dz;
    const y = W.groundHeight(x, z, W.terrain(x, z) + 2.2);
    const m = sherdMesh((i * 0.29) % 1);
    m.children[0].rotation.set(0.15, 0, 0);            // standing, its curve facing up-valley
    m.position.set(x, y + 0.02, z); m.scale.setScalar(1.35);
    this.bed.add(m); this._bedMeshes.set(id, m);
  }

  /** Lay every carried sherd in the bed. Returns how many were laid. */
  layDown() {
    let n = 0;
    for (const id of this.found) if (!this.laid.has(id)) { this.laid.add(id); this._place(id); n++; }
    this.save();
    return n;
  }

  register(interactions, game) {
    for (const s of this.list) {
      s.item = interactions.add({ id: 'sherd-' + s.def.id, position: s.focus, radius: 1.7, prompt: 'Pick up the sherd',
        enabled: !s.found,
        onInteract: () => {
          if (s.found) return;
          game.controller.startInteract(s.focus, 1.4, () => {
            s.found = true; s.mesh.visible = s.glow.visible = false; s.item.enabled = false;
            this.found.add(s.def.id); this.save();
            if (this.onFound) this.onFound(s.def, this.found.size);
          });
        } });
    }
  }

  save() { try { localStorage.setItem(STORE, JSON.stringify({ found: [...this.found], laid: [...this.laid] })); } catch (e) { /* */ } }
  reset() { this.found.clear(); this.laid.clear(); for (const m of this._bedMeshes.values()) this.bed.remove(m); this._bedMeshes.clear(); this.save(); for (const s of this.list) { s.found = false; s.mesh.visible = s.glow.visible = true; if (s.item) s.item.enabled = true; } }
  update(dt, player) { for (const s of this.list) s.update(dt, player); }
  dispose() {
    this.scene.remove(this.group);
    this.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  }
}
