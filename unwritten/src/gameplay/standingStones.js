// Hiv's stones: tall pierced standing stones that whistle the way to the Hollow when the wind comes
// through their holes. Hiv pierced the first; no one has pierced one since Hiv went quiet, and the
// frost and the years have knocked four of them down across the valley, the last one at the top of
// the Chimneys, where Hiv used to sit to hear the wind. He can raise them. Each one, set upright with
// its hole turned toward the Hollow, joins the whistling (voice.js).

import * as THREE from 'three';
import { TAU, makeRng } from '../core/math.js';
import { ROW, stratify } from '../world/strata.js';

const STORE = 'unwritten.stones';
const HOME = { x: -12.7, z: 9.3 };          // the Hollow: the way the holes are turned
const H = 1.55, W = 0.62, D = 0.24, HOLE = [0, 1.12, 0.1];

/** A tall slab, rounded at the head, pierced near the top; local origin at the middle of its foot. */
function stoneGeometry(strata, seed) {
  const rng = makeRng(seed);
  const s = new THREE.Shape(), lean = (rng() - 0.5) * 0.08, w0 = W * (0.5 + rng() * 0.06), w1 = W * (0.42 + rng() * 0.05);
  s.moveTo(-w0, 0); s.lineTo(w0, 0);
  s.bezierCurveTo(w0 + 0.02, H * 0.5, w1 + lean, H * 0.82, w1 * 0.55 + lean, H);
  s.quadraticCurveTo(lean, H + 0.1, -w1 * 0.6 + lean, H * 0.98);
  s.bezierCurveTo(-w1 + lean, H * 0.8, -w0 - 0.02, H * 0.45, -w0, 0);
  const hole = new THREE.Path(); hole.absellipse(HOLE[0] + lean * 0.7, HOLE[1], HOLE[2], HOLE[2] * 1.08, 0, TAU, true); s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: D, steps: 2, curveSegments: 14, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 3 });
  g.translate(0, 0, -D / 2);
  g.computeVertexNormals();
  return stratify(g, strata, { row: ROW.STONE, amp: 0.012, erosion: 0.02, fracture: 0.05, seed, coord: (p) => p.y * 1.4 + p.x * 0.18 + seed * 0.37 });
}

export const STONES = [
  { id: 'west', at: [-18.6, -25.2], fall: 0.4 },
  { id: 'north', at: [9.2, -35.6], fall: 2.2 },
  { id: 'east', at: [12.6, 9.6], fall: -1.1 },
  { id: 'seat', at: null, fall: 1.4 },       // on Hiv's Seat, the top of the Chimneys (set from SITE)
];

const ease = (t) => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };   // a little past upright, and back

export class StandingStones {
  constructor(world, scene, seat) {
    this.world = world; this.scene = scene;
    let saved = {}; try { saved = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) { /* */ }
    this.raised = new Set(saved.raised || []);
    this.group = new THREE.Group(); this.group.name = 'hiv-stones';
    const C = world.collision;
    this.list = STONES.map((d, k) => {
      const [x, z] = d.at || seat;
      const y = C.groundHeight(x, z, 200);
      const mesh = new THREE.Mesh(stoneGeometry(world.strata, 500 + k * 7), world.mats.stone);
      mesh.castShadow = true; mesh.receiveShadow = true;
      // upright: the hole turned toward the Hollow (it frames it, looking through from the far side)
      const yaw = Math.atan2(HOME.x - x, HOME.z - z);
      const pivot = new THREE.Group(); pivot.position.set(x, y - 0.03, z); pivot.rotation.y = yaw; pivot.add(mesh);
      this.group.add(pivot);
      const s = { def: d, k, x, y, z, yaw, mesh, pivot, up: this.raised.has(d.id), t: 1, shape: null, focus: new THREE.Vector3(x, y + 0.35, z) };
      this._pose(s, s.up ? 1 : 0);
      if (s.up) this._solid(s);
      return s;
    });
    scene.add(this.group);
    this.onRaised = null;
  }

  /** Every raised stone's place, for the wind to whistle through (voice.js). */
  get whistles() { return this.list.filter((s) => s.up).map((s) => [s.x, s.z]); }
  get count() { return this.raised.size; }
  get total() { return this.list.length; }

  /** k = 0: lying on its back in the dust, sunk a little, the fall twisting it; k = 1: upright. */
  _pose(s, k) {
    const fallen = -Math.PI / 2 + 0.06;
    s.mesh.rotation.set(fallen * (1 - k), s.def.fall * (1 - k) * 0.3, 0.05 * (1 - k));
    s.mesh.position.set(0, (1 - k) * 0.06, 0);
  }
  _solid(s) {
    if (s.shape) return;
    s.shape = this.world.collision.addCylinder({ x: s.x, z: s.z, r: 0.3, y0: s.y - 0.5, y1: s.y + H, walkable: false, climbable: false, blocksCamera: false, tag: 'hiv-stone' });
  }

  register(interactions, game) {
    for (const s of this.list) {
      s.item = interactions.add({ id: 'hiv-' + s.def.id, position: s.focus, radius: 1.9, prompt: 'Raise the fallen stone', enabled: !s.up,
        onInteract: () => {
          if (s.up || s.t < 1) return;
          game.controller.startInteract(s.focus, 1.5, () => this.raise(s));
        } });
    }
  }

  raise(s) {
    s.up = true; s.t = 0; s.item.enabled = false;
    this.raised.add(s.def.id); this.save();
  }

  update(dt) {
    for (const s of this.list) {
      if (s.t >= 1) continue;
      s.t = Math.min(1, s.t + dt / 1.5);
      this._pose(s, ease(s.t));
      if (s.t >= 1) { this._solid(s); if (this.onRaised) this.onRaised(s, this.raised.size, this.list.length); }
    }
  }

  save() { try { localStorage.setItem(STORE, JSON.stringify({ raised: [...this.raised] })); } catch (e) { /* */ } }
  reset() { this.raised.clear(); this.save(); for (const s of this.list) { s.up = false; s.t = 1; this._pose(s, 0); if (s.item) s.item.enabled = true; } }
  dispose() { this.scene.remove(this.group); this.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
}
