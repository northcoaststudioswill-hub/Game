// THE CONTAINER DOCKS: the south edge of Scrap City. A line of shipping containers runs west to east:
// a loading ramp up onto one-high boxes, a tilted container up to the two-high stacks, two gaps across
// the middle, and the same down the other side. Behind the middle stands a three-high tower with a tape
// on top. A gantry crane rolls slowly up and down the yard; its hook is a moving goo hook for Sticky.
import * as THREE from 'three';
import { Builder, railMaterial } from './builder.js';
import { toon, world as wmat } from './materials.js';
import * as TX from './textures.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const ROW_Z = 114, TOWER_Z = 119.5;
const CH = 2.6, CW = 2.5, CL = 6; // container height, width, length
// corrugated container siding: light ribs with a little grime, tinted per container
let ribTex = null;
function ribs() {
  if (ribTex) return ribTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#e8e4dc'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 128; i += 16) { x.fillStyle = '#b8b2a8'; x.fillRect(i, 0, 5, 128); x.fillStyle = '#ffffff'; x.fillRect(i + 6, 0, 2, 128); }
  x.fillStyle = 'rgba(90,60,40,0.25)'; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc((i * 53) % 128, (i * 37) % 128, 3 + (i % 4) * 2, 0, 7); x.fill(); }
  x.fillStyle = '#9a948a'; x.fillRect(0, 0, 128, 4); x.fillRect(0, 124, 128, 4);
  ribTex = new THREE.CanvasTexture(c); ribTex.wrapS = ribTex.wrapT = THREE.RepeatWrapping; ribTex.colorSpace = THREE.SRGBColorSpace; ribTex.anisotropy = 4;
  return ribTex;
}
const CRANE = { x0: -36, x1: 36, period: 70, beamY: 12, hookY: 9.6, legZ: [108.5, 123.5] };

export class Docks {
  constructor(game) { this.g = game; this.t = 0; }

  build() {
    const g = this.g, S = g.scene, cw = g.world;
    const B = new Builder(S, cw); B.railMat = railMaterial();
    const conc = wmat(TX.get('concrete'), 0xa8a29a), rust = wmat(TX.get('rust'));
    const cols = [0xc8432e, 0x2f6fb8, 0x3e9a52, 0xe0882a, 0x8a4ab8, 0x2a9aa0].map((c) => wmat(ribs(), c));
    let ci = 0;
    const box = (x0, x1, level, z = ROW_Z) => B.aabb(x0, x1, level * CH, (level + 1) * CH, z - CW / 2, z + CW / 2, cols[ci++ % cols.length], { uv: 2 });
    const run = (x0, x1, level, z) => { for (let x = x0; x < x1 - 0.01; x += CL) box(x, x + CL, level, z); };
    // the quay
    B.add(new THREE.PlaneGeometry(122, 19).rotateX(-Math.PI / 2), conc, 0, 0.03, 115.5);
    for (let x = -56; x <= 56; x += 8) B.add(new THREE.PlaneGeometry(4, 0.25).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf2c230 }), x, 0.04, 109.5);
    // west: loading ramp, one-high run, a tilted container up to the two-high stack
    B.ramp(-51, ROW_Z, CW / 2, 4, 0, CH, Math.PI / 2, rust, { uv: 2 });
    run(-47, -23, 0);
    B.ramp(-26, ROW_Z, CW / 2, 3, CH, CH * 2, Math.PI / 2, cols[1], { uv: 2, base: CH });
    run(-23, -11, 0); run(-23, -11, 1);
    // middle stack, between two 5 m gaps
    run(-6, 6, 0); run(-6, 6, 1);
    // east: the mirror image
    run(11, 23, 0); run(11, 23, 1);
    run(23, 47, 0);
    B.ramp(26, ROW_Z, CW / 2, 3, CH, CH * 2, -Math.PI / 2, cols[3], { uv: 2, base: CH });
    B.ramp(51, ROW_Z, CW / 2, 4, 0, CH, -Math.PI / 2, rust, { uv: 2 });
    // the tower behind the middle: three high, a tape on top
    for (let l = 0; l < 3; l++) box(-3, 3, l, TOWER_Z);
    // grindable top edges along every flat run
    const edge = (x0, x1, y) => { for (const dz of [-CW / 2 + 0.02, CW / 2 - 0.02]) B.rail([V3(x0 + 0.2, y + 0.02, ROW_Z + dz), V3(x1 - 0.2, y + 0.02, ROW_Z + dz)], { posts: false, r: 0.05, name: 'Container Edge' }); };
    edge(-47, -29, CH); edge(-23, -11, CH * 2); edge(-6, 6, CH * 2); edge(11, 23, CH * 2); edge(29, 47, CH);
    // a low fence along the back of the yard, and bollards
    B.rail([V3(-58, 0.9, 124.6), V3(58, 0.9, 124.6)], { name: 'Yard Fence', postStep: 4 });
    for (let x = -54; x <= 54; x += 12) B.cyl(x, 0, 125.4, 0.32, 0.7, toon(0x2a2530), { seg: 10, rTop: 0.38 });
    // the crane's rails on the ground
    for (const z of CRANE.legZ) B.add(new THREE.BoxGeometry(80, 0.08, 0.3), toon(0x6a6470), 0, 0.05, z);
    // sign
    const t = TX.signTexture('CONTAINER DOCKS', '#1a2a40', '#f2c230', 512, 74);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.3), new THREE.MeshBasicMaterial({ map: t }));
    sign.position.set(-55, 4.2, 107.2); S.add(sign);
    B.aabb(-59.7, -59.4, 0, 4.9, 107, 107.4, toon(0x2a2530)); B.aabb(-50.6, -50.3, 0, 4.9, 107, 107.4, toon(0x2a2530));
    B.finish(true);
    this.buildCrane();
  }

  // the gantry crane: two legs on ground rails, a beam, a cab and a hook on a cable; it all moves together
  buildCrane() {
    const S = this.g.scene, cw = this.g.world;
    const yel = toon(0xf2c230), dark = toon(0x2a2530);
    const grp = new THREE.Group(); S.add(grp);
    const [za, zb] = CRANE.legZ, zm = (za + zb) / 2, span = zb - za;
    const mk = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; grp.add(m); return m; };
    for (const z of CRANE.legZ) {
      for (const dx of [-1.2, 1.2]) mk(new THREE.BoxGeometry(0.5, CRANE.beamY, 0.5), yel, dx, CRANE.beamY / 2, z);
      mk(new THREE.BoxGeometry(3.2, 0.5, 0.9), dark, 0, 0.25, z); // bogie
    }
    mk(new THREE.BoxGeometry(3, 0.8, span + 1.2), yel, 0, CRANE.beamY + 0.4, zm);
    mk(new THREE.BoxGeometry(2.4, 1.8, 2.4), toon(0x2f6fb8), 0, CRANE.beamY + 1.7, zm - 3);
    mk(new THREE.BoxGeometry(2.2, 0.8, 0.1), new THREE.MeshBasicMaterial({ color: 0xbfe6ff }), 0, CRANE.beamY + 1.9, zm - 4.25);
    this.cable = mk(new THREE.CylinderGeometry(0.04, 0.04, 1, 6), dark, 0, 0, ROW_Z);
    const hook = new THREE.Group(); grp.add(hook);
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.5), yel); block.castShadow = true; hook.add(block);
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 8, 16, Math.PI * 1.5), toon(0xff4fa3)); h.position.y = -0.55; h.rotation.y = Math.PI / 2; hook.add(h);
    this.hookM = hook; this.grp = grp;
    // colliders move with it; the hook is a goo anchor that moves too
    this.legCols = [];
    for (const z of CRANE.legZ) this.legCols.push(cw.add({ type: 'box', x: 0, z, y0: 0, y1: CRANE.beamY, hx: 1.6, hz: 0.45, ref: { crane: true } }));
    this.beamCol = cw.add({ type: 'box', x: 0, z: zm, y0: CRANE.beamY, y1: CRANE.beamY + 0.8, hx: 1.5, hz: span / 2 + 0.6, ref: { crane: true } });
    this.hook = V3(0, CRANE.hookY, ROW_Z); cw.anchors.push(this.hook);
    this.update(0);
  }

  get craneX() { const k = (Math.sin(this.t * Math.PI * 2 / CRANE.period) + 1) / 2; return CRANE.x0 + (CRANE.x1 - CRANE.x0) * k; }

  update(dt) {
    if (!this.grp) return;
    this.t += dt;
    const x = this.craneX, prev = this.grp.position.x;
    this.grp.position.x = x;
    const v = dt > 0 ? (x - prev) / dt : 0;
    for (const c of [...this.legCols, this.beamCol]) { c.x = x; c.vel.set(v, 0, 0); }
    // the hook swings a little behind as the crane moves
    const sway = Math.sin(this.t * 1.3) * 0.15 - v * 0.05;
    this.hook.set(x + sway, CRANE.hookY + Math.sin(this.t * 0.9) * 0.1, ROW_Z);
    this.hookM.position.set(sway, this.hook.y + 0.75, ROW_Z);
    const top = CRANE.beamY, len = top - (this.hook.y + 1);
    this.cable.position.set(sway / 2, this.hook.y + 1 + len / 2, ROW_Z); this.cable.scale.y = len; this.cable.rotation.z = Math.atan2(sway, len) * 0.5;
  }
}
