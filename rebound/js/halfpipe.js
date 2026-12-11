// THE BIG HALF: a 3.6 m vert half-pipe on the dirt strip east of the construction site. Two true quarter
// walls (vertical at the coping) face each other across a 6 m flat bottom, with decks on both sides you
// can drop in from. It's the place for long vert lines: airs, lip tricks on both copings, specials.
// The decks are reached by a roll-up ramp at the south end of each one.
import * as THREE from 'three';
import { Builder, railMaterial } from './builder.js';
import { toon, world as wmat } from './materials.js';
import * as TX from './textures.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// layout (world x across the pipe, z along it)
export const HP = {
  z0: -28, z1: -6, H: 3.6, R: 1.8,      // length, wall height, wall depth/2 (true quarter: depth = height)
  deckW0: 98, wallW: 102, flat0: 105.6, flat1: 111.6, wallE: 115.2, deckE1: 119.2,
};
HP.zc = (HP.z0 + HP.z1) / 2; HP.hl = (HP.z1 - HP.z0) / 2; HP.xc = (HP.flat0 + HP.flat1) / 2;

export class HalfPipe {
  constructor(game) { this.g = game; }

  build() {
    const g = this.g, S = g.scene, cw = g.world;
    const B = new Builder(S, cw); B.railMat = railMaterial();
    const ply = wmat(TX.get('plywood')), conc = wmat(TX.get('concrete'), 0xb8b2a8), side = wmat(TX.get('plywood'), 0xc89a6a);
    const { z0, z1, H, R, zc, hl } = HP;
    // flat bottom: a slab of smooth concrete
    B.add(new THREE.PlaneGeometry(HP.wallE - HP.wallW + 0.4, z1 - z0).rotateX(-Math.PI / 2), conc, HP.xc, 0.03, zc);
    // the two walls (their copings are grind rails, made by the builder)
    this.wallW = B.ramp(HP.wallW + R, zc, hl, R, 0, H, -Math.PI / 2, ply, { profile: 'quarter', uv: 3 });
    this.wallE = B.ramp(HP.wallE - R, zc, hl, R, 0, H, Math.PI / 2, ply, { profile: 'quarter', uv: 3 });
    // decks
    B.aabb(HP.deckW0, HP.wallW, 0, H, z0, z1, side, { uv: 2 });
    B.aabb(HP.wallE, HP.deckE1, 0, H, z0, z1, side, { uv: 2 });
    // roll-up ramps onto each deck from the south (7 m long)
    B.ramp((HP.deckW0 + HP.wallW) / 2, z1 + 3.5, (HP.wallW - HP.deckW0) / 2, 3.5, 0, H, Math.PI, ply, { uv: 2 });
    B.ramp((HP.wallE + HP.deckE1) / 2, z1 + 3.5, (HP.deckE1 - HP.wallE) / 2, 3.5, 0, H, Math.PI, ply, { uv: 2 });
    // a deck rail along the back of each deck, for a grind before the drop
    B.rail([V3(HP.deckW0 + 0.4, H + 0.55, z0 + 2), V3(HP.deckW0 + 0.4, H + 0.55, z1 - 2)], { name: 'Deck Rail', postBase: H, postStep: 4 });
    B.rail([V3(HP.deckE1 - 0.4, H + 0.55, z0 + 2), V3(HP.deckE1 - 0.4, H + 0.55, z1 - 2)], { name: 'Deck Rail', postBase: H, postStep: 4 });
    // floodlights on poles at the north corners
    const pole = toon(0x2a2530), lamp = new THREE.MeshBasicMaterial({ color: 0xfff1c0 });
    for (const x of [HP.deckW0 + 0.6, HP.deckE1 - 0.6]) {
      B.cyl(x, H, z0 + 0.6, 0.12, 5.5, pole, { seg: 8 });
      B.add(new THREE.BoxGeometry(1.2, 0.5, 0.5), lamp, x, H + 5.6, z0 + 0.6);
    }
    B.finish(true);
    // sign over the north end, and paint on the deck sides
    const t = TX.signTexture('THE BIG HALF', '#1a1220', '#ff9a3c', 512, 90);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.75), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }));
    sign.position.set(HP.xc, H + 4.6, z0 + 0.62); S.add(sign);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(HP.deckE1 - HP.deckW0 - 1.2, 0.3, 0.3), pole);
    beam.position.set(HP.xc, H + 5.6, z0 + 0.6); S.add(beam);
    const paint = (tex, x, yaw) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(14, 3), new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
      m.position.set(x, H / 2, zc); m.rotation.y = yaw; S.add(m);
    };
    paint(TX.graffiti(4), HP.deckW0 - 0.02, -Math.PI / 2);
    paint(TX.graffiti(7), HP.deckE1 + 0.02, Math.PI / 2);
  }

  // is this point inside the pipe (between the decks, along its length)?
  inside(p) { return p.x > HP.wallW - 0.5 && p.x < HP.wallE + 0.5 && p.z > HP.z0 && p.z < HP.z1; }
}
