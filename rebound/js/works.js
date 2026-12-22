// THE IRONWORKS: the last district, behind the gate north of Warehouse Row. No tunnel: you go in through the gate
// (js/act3.js). A factory yard to skate, a channel of molten slag across the middle, and the furnace hall at the
// north end, shut until three steam valves are opened:
//   1. up the long conveyor on the west side and along the catwalk over the slag
//   2. on the island in the slag bowl (grind the pipe out to it, or climb its banks)
//   3. on top of the ingot stack, north of the slag (jump the channel, grind across it, or walk the footbridge)
// Inside the hall: Clanky Reborn (js/clanky.js). After the ending the furnace burns and the yard stays open to skate.
// Local coordinates: x -58..58, z -146..58 (south is the way in), at world x 3200.
import THREE from './three.js';
import { toon, world as wmat, outline } from './materials.js';
import { LOOK, SKY_GLSL, attachLook } from './look.js';
import * as TX from './textures.js';
import { rng, damp } from './util.js';
import { Clanky } from './clanky.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const OX = 3200, HALL_Z = -102;
const SLAG = { z0: -30, z1: -23, y: -3 }, BOWL = { x0: 14, x1: 42, z0: 2, z1: 30, y: -3 };
export const VALVES = [[-48, 5, -57], [28, 0, 16], [40, 3.2, -50]];
export const BOLTS = [[0, 1, 36], [0, 1, 30], [0, 1, 24], [-44, 2.2, 24], [-44, 3.6, 16], [-44, 5, 9], [-45, 6, -14], [-45, 6, -22], [-45, 6, -30], [-45, 6, -38], [0, 3.4, -26.5], [0, 3, -24], [0, 3, -29], [16, 1.8, -22], [16, 1.8, -26.5], [16, 1.8, -31], [18, 1.6, 16], [22, 1.6, 16], [34, 1.6, 16], [38, 1.6, 16], [40, 4.4, -44], [40, 4.4, -52], [-20, 1, -50], [20, 1, -50]].map(([x, y, z]) => [OX + x, y, z]);

// molten metal: slow plates of crust over a bright melt
const moltenMat = () => { const m = new THREE.ShaderMaterial({ fog: false, vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `varying vec3 vW; ${SKY_GLSL}
    void main(){ vec2 p = vW.xz + vW.yy; float t = lkMisc.x; float a = texture2D(lkNoise, p * 0.045 + vec2(t * 0.012, t * 0.004)).r, b = texture2D(lkNoise, p * 0.12 - vec2(t * 0.02, 0.0)).b, k = smoothstep(0.42, 0.66, a * 0.7 + b * 0.4);
      vec3 c = mix(vec3(2.6, 0.85, 0.16), vec3(0.24, 0.04, 0.03), k); c += vec3(1.6, 1.0, 0.3) * smoothstep(0.08, 0.0, abs(k - 0.35)); gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }); m.onBeforeCompile = attachLook; return m; };

export function buildWorks(scene, cw, B, M, h) {
  const { sign, hdr } = h, X = (x) => OX + x, conc = M.concreteDark, rust = M.rust, ref = {};
  const ground = (x0, x1, z0, z1, m, y = 0, s = 5) => h.ground(X(x0), X(x1), z0, z1, m, y, s), aabb = (x0, x1, y0, y1, z0, z1, m, o) => B.aabb(X(x0), X(x1), y0, y1, z0, z1, m, o), ramp = (x, z, ...r) => B.ramp(X(x), z, ...r), rail = (pts, o) => B.rail(pts.map((p) => V3(X(p[0]), p[1], p[2])), o), add = (g, m, x, ...r) => B.add(g, m, X(x), ...r), cyl = (x, y, z, ...r) => B.cyl(X(x), y, z, ...r);
  const plate = wmat(TX.get('metal'), 0xb8a8a0), hot = hdr(0xff8a30, 2.6), molten = moltenMat(), gold = toon(0xffc93a), white = toon(0xf4eee0), wall = wmat(TX.get('brick'), 0x6f7f98), slab = wmat(TX.get('concrete'), 0xa8b0bc);
  // ---- floors, carved round the slag channel and the bowl
  ground(-58, 58, 30, 58, slab); ground(-58, BOWL.x0, BOWL.z0, 30, slab); ground(BOWL.x1, 58, BOWL.z0, 30, slab); ground(-58, 58, SLAG.z1, BOWL.z0, slab); ground(-58, 58, -64, SLAG.z0, slab);
  ground(-34, 34, -140, -64, wmat(TX.get('concrete'), 0x8a90a4), 0, 6);
  cw.pits.push({ x0: X(-58), x1: X(58), z0: SLAG.z0, z1: SLAG.z1, y: SLAG.y }); const lava = new THREE.Mesh(new THREE.PlaneGeometry(116, 7).rotateX(-Math.PI / 2), molten); lava.position.set(X(0), -1.3, (SLAG.z0 + SLAG.z1) / 2); scene.add(lava); ref.lava = lava;
  for (const z of [SLAG.z0, SLAG.z1]) { add(new THREE.PlaneGeometry(116, 3), conc, 0, -1.5, z, z === SLAG.z0 ? 0 : Math.PI); add(new THREE.BoxGeometry(116, 0.06, 0.5), M.hazard, 0, 0.02, z + (z === SLAG.z0 ? -0.3 : 0.3)); }
  // ---- walls all round, and the bounds behind them
  for (const [x0, x1, z0, z1] of [[-60, -58, -66, 60], [58, 60, -66, 60], [-60, 60, 58, 60], [-60, -34, -66, -64], [34, 60, -66, -64], [-36, -34, -142, -64], [34, 36, -142, -64], [-36, 36, -142, -140]]) aabb(x0, x1, 0, z0 < -100 || z1 < -64.5 && Math.abs(x0) > 30 && z0 < -130 ? 18 : 12, z0, z1, wall, { uv: 6 });
  for (const [x0, x1, z0, z1] of [[-62, -58, -66, 62], [58, 62, -66, 62], [-62, 62, 58, 62]]) aabb(x0, x1, -5, 40, z0, z1, null, { tags: { noCam: true, noCling: true } });
  // the way back out
  aabb(-5.4, -4, 0, 7, 56.6, 58, rust, { uv: 2 }); aabb(4, 5.4, 0, 7, 56.6, 58, rust, { uv: 2 }); aabb(-5.4, 5.4, 6, 7.2, 56.6, 58, rust, { uv: 2, collide: false }); add(new THREE.PlaneGeometry(8, 6), toon(0x1a1016), 0, 3, 57.9, Math.PI);
  // ---- the approach: a pair of low rails, two funboxes of ingots
  for (const x of [-6, 6]) rail([[x, 0.62, 44], [x, 0.62, 22]], { name: 'Siding Rail' });
  aabb(-1.8, 1.8, 0, 0.75, 10, 16, plate, { uv: 2 }); ramp(0, 18.4, 1.8, 2.4, 0, 0.75, Math.PI, plate, { uv: 2 }); ramp(0, 7.6, 1.8, 2.4, 0, 0.75, 0, plate, { uv: 2 }); for (const x of [-1.75, 1.75]) rail([[x, 0.8, 16], [x, 0.8, 10]], { posts: false, r: 0.05, name: 'Ingot Ledge' });
  // ---- 1. the conveyor and the catwalk
  ramp(-44, 18, 3, 12, 0, 5, Math.PI, plate, { uv: 3 }); for (let i = 0; i < 12; i++) add(new THREE.CylinderGeometry(0.13, 0.13, 6.2, 8).rotateZ(Math.PI / 2), M.dark, -44, 0.35 + i * 0.4, 29.2 - i * 1.98);
  for (const x of [-47.1, -40.9]) rail([[x, 0.75, 30], [x, 5.75, 6]], { name: 'Conveyor Rail', postBase: 0, postStep: 6 });
  aabb(-51, -37, 4.6, 5, -8, 6, plate, { uv: 3 }); aabb(-47, -43, 4.7, 5, -52, -8, plate, { uv: 3 }); aabb(-53, -37, 4.6, 5, -63, -52, plate, { uv: 3 });
  for (const x of [-46.9, -43.1]) rail([[x, 5.85, -8], [x, 5.85, -52]], { name: 'Catwalk Rail', postBase: 5, postStep: 4 });
  for (const [x, z] of [[-50, 5], [-38, 5], [-50, -7], [-38, -7], [-52, -53], [-38, -53], [-52, -62], [-38, -62], [-46.6, -18], [-43.4, -18], [-46.6, -38], [-43.4, -38]]) add(new THREE.CylinderGeometry(0.16, 0.2, 4.6, 8), M.dark, x, 2.3, z);
  ramp(-31, -57.5, 4, 6, 0, 5, -Math.PI / 2, plate, { uv: 3 });
  // ---- 2. the slag bowl: quarters all round, an island with banks, pipes out to it
  { const { x0, x1, z0, z1, y } = BOWL, w = 1.7, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, bowl = wmat(TX.get('concrete'), 0x90a4ac); cw.pits.push({ x0: X(x0), x1: X(x1), z0, z1, y }); ground(x0, x1, z0, z1, bowl, y, 4);
    ramp(cx, z0 + w, (x1 - x0) / 2, w, y, 0, Math.PI, bowl, { profile: 'quarter', uv: 3 }); ramp(cx, z1 - w, (x1 - x0) / 2, w, y, 0, 0, bowl, { profile: 'quarter', uv: 3 }); ramp(x0 + w, cz, (z1 - z0) / 2, w, y, 0, -Math.PI / 2, bowl, { profile: 'quarter', uv: 3 }); ramp(x1 - w, cz, (z1 - z0) / 2, w, y, 0, Math.PI / 2, bowl, { profile: 'quarter', uv: 3 });
    aabb(cx - 2.6, cx + 2.6, y, 0, cz - 2.6, cz + 2.6, plate, { uv: 3 }); for (const [x, z, yaw] of [[cx, cz - 5.1, 0], [cx, cz + 5.1, Math.PI]]) ramp(x, z, 2.6, 2.5, y, 0, yaw, bowl, { uv: 2 });
    rail([[x0 - 2.5, 0.6, cz], [cx - 2.2, 0.6, cz]], { name: 'Slag Pipe', r: 0.09, mat: M.pipeRust, postBase: 0, posts: false }); rail([[x1 + 2.5, 0.6, cz], [cx + 2.2, 0.6, cz]], { name: 'Slag Pipe', r: 0.09, mat: M.pipeRust, posts: false }); }
  // ---- the slag: kickers in the middle, a pipe either side, a footbridge at the east end
  ramp(0, SLAG.z1 + 3, 4, 3, 0, 1.5, Math.PI, M.ply, { uv: 1 }); ramp(0, SLAG.z0 - 3, 4, 3, 0, 1.5, 0, M.ply, { uv: 1 });
  for (const x of [-16, 16]) { rail([[x, 0.7, -17], [x, 0.7, -36]], { name: 'Slag Rail', r: 0.08, posts: false, mat: M.pipeRust }); for (const z of [-17.4, -35.6]) add(new THREE.BoxGeometry(0.3, 0.7, 0.3), M.dark, x, 0.35, z); }
  aabb(46, 50, -0.4, 0.02, SLAG.z0 - 0.5, SLAG.z1 + 0.5, plate, { uv: 2 }); for (const x of [46.1, 49.9]) rail([[x, 0.95, -22], [x, 0.95, -31]], { name: 'Footbridge Rail', postBase: 0, postStep: 3 });
  // ---- 3. the ingot stack
  aabb(35, 45, 0, 3.2, -56, -46, plate, { uv: 3 }); ramp(40, -40.5, 3.4, 5.5, 0, 3.2, Math.PI, plate, { uv: 3 }); aabb(45, 51, 0, 1.6, -56, -46, plate, { uv: 3 }); for (const x of [35.1, 44.9]) rail([[x, 3.26, -46.2], [x, 3.26, -55.8]], { posts: false, r: 0.06, name: 'Ingot Ledge' }); rail([[50.9, 1.66, -46.2], [50.9, 1.66, -55.8]], { posts: false, r: 0.06, name: 'Ingot Ledge' });
  { const r = rng(8); for (let i = 0; i < 40; i++) add(new THREE.BoxGeometry(1.5, 0.34, 0.6), i % 3 ? plate : gold, 36 + r() * 8, 3.38 + (r() < 0.25 ? 0.34 : 0), -55.3 + r() * 1.2, r() * 0.3); }
  // north yard: banks either side of the hall doors, a manual pad, a long low ledge
  ramp(-14, -61, 6, 3, 0, 2.2, Math.PI, slab, { profile: 'quarter', uv: 3 }); ramp(14, -61, 6, 3, 0, 2.2, Math.PI, slab, { profile: 'quarter', uv: 3 }); aabb(-22, -8, 0, 0.35, -47, -43, plate, { uv: 2 }); aabb(8, 26, 0, 0.55, -45.4, -44.2, slab, { uv: 2 }); for (const z of [-45.4, -44.2]) rail([[8, 0.58, z], [26, 0.58, z]], { posts: false, r: 0.05, name: 'Yard Ledge' });
  // ---- the hall: a front with a great doorway, ribs, windows, crane beams, the kiln at the back
  aabb(-34, -5, 0, 18, -66, -64, wall, { uv: 6 }); aabb(5, 34, 0, 18, -66, -64, wall, { uv: 6 }); aabb(-5, 5, 7.6, 18, -66, -64, wall, { uv: 6 }); add(new THREE.BoxGeometry(11.6, 0.7, 2.6), rust, 0, 7.7, -65); for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.8, 8, 2.6), rust, 5.3 * s, 4, -65);
  ref.door = cw.add({ type: 'box', x: X(0), z: -65, y0: 0, y1: 8, hx: 5, hz: 0.6, tags: { noCling: true } }); const dg = new THREE.Group(); scene.add(dg); dg.position.set(X(0), 0, -65); const dm = new THREE.Mesh(new THREE.BoxGeometry(10, 7.4, 0.5), toon(0x5a4a54)); dm.position.y = 3.7; dm.castShadow = true; dg.add(dm); for (const y of [1, 3.6, 6.2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(10, 0.36, 0.7), toon(0xffc93a)); b.position.y = y; dg.add(b); } ref.doorM = dg;
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -72 - i * 12.5; add(new THREE.BoxGeometry(0.9, 18, 0.9), rust, 33.5 * s, 9, z); add(new THREE.BoxGeometry(0.2, 5, 7), hdr(0xff9a50, 1.1), 33.95 * s, 11, z - 6.2); for (const y of [9.5, 12.5]) add(new THREE.BoxGeometry(0.3, 0.18, 7.2), M.dark, 33.8 * s, y, z - 6.2); }
  for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(67, 0.8, 0.7), rust, 0, 17.6, -72 - i * 12.5);
  for (const s of [-1, 1]) { ramp(31 * s, HALL_Z, 24, 3, 0, 2.8, s * Math.PI / 2, slab, { profile: 'quarter', uv: 3 }); rail([[25.5 * s, 0.7, -84], [25.5 * s, 0.7, -120]], { name: 'Furnace Rail' }); }
  aabb(-15, 15, 0, 13, -140, -128, wall, { uv: 6 }); add(new THREE.CylinderGeometry(4.6, 4.6, 0.6, 28).rotateX(Math.PI / 2), M.dark, 0, 5.4, -127.9); const mouth = new THREE.Mesh(new THREE.CircleGeometry(4, 32), molten); mouth.position.set(X(0), 5.4, -127.5); scene.add(mouth); ref.mouth = mouth; for (const x of [-9, 9]) add(new THREE.CylinderGeometry(1.5, 1.9, 16, 14), rust, x, 13, -134); add(new THREE.CylinderGeometry(2.6, 3.4, 26, 18), wall, 0, 24, -135);
  cyl(0, 0, HALL_Z, 6.4, 1.3, conc, { seg: 36 }); add(new THREE.TorusGeometry(6.4, 0.16, 8, 48).rotateX(Math.PI / 2), M.hazard, 0, 1.3, HALL_Z); const core = new THREE.Mesh(new THREE.CircleGeometry(5.6, 36).rotateX(-Math.PI / 2), molten); core.position.set(X(0), 1.34, HALL_Z); scene.add(core); ref.core = core;
  // ---- dressing: chimneys, pipes, crucibles on chains, hot mouths in the walls, his banners
  for (const [x, z, hh] of [[-54, 40, 30], [-54, 31, 24], [54, -10, 34], [54, 46, 26], [-56, -30, 20]]) { cyl(x, 0, z, 2, hh, wall, { seg: 14, rTop: 1.4 }); add(new THREE.CylinderGeometry(1.62, 1.62, 0.9, 14), white, x, hh - 2.4, z); }
  for (const [x, z] of [[-57.6, 12], [-57.6, -14], [57.6, 24], [57.6, -44]]) { add(new THREE.BoxGeometry(0.4, 3.4, 3.4), M.dark, x, 2, z); add(new THREE.BoxGeometry(0.44, 2.4, 2.4), hot, x, 2, z); }
  for (const z of [-20, -34]) for (const y of [8.6, 9.6]) add(new THREE.CylinderGeometry(0.28, 0.28, 116, 8).rotateZ(Math.PI / 2), y > 9 ? M.pipeRust : M.dark, 0, y, z); for (const x of [-30, -8, 26, 52]) for (const z of [-20, -34]) add(new THREE.CylinderGeometry(0.2, 0.24, 9.6, 8), M.dark, x, 4.8, z);
  ref.buckets = [-30, 8, 34].map((x, i) => { const g = new THREE.Group(); g.position.set(X(x), 9, -26.5); scene.add(g); const c = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.1, 2, 16, 1, true), toon(0x4a4048, { side: THREE.DoubleSide })); c.position.y = -4; c.castShadow = true; g.add(c); const l = new THREE.Mesh(new THREE.CircleGeometry(1.36, 16).rotateX(-Math.PI / 2), molten); l.position.y = -3.3; g.add(l); for (const s of [-1, 1]) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 5), toon(0x2a2530)); ch.position.set(1.3 * s, -1.6, 0); g.add(ch); } g.userData.ph = i * 2; return g; });
  const his = [sign('GILT HOLDINGS', '#f6f2ea', '#b57c0c', X(0), 11.4, -63.8, 13, 2.2, 0, false)]; ref.his = his; /* these come down when the shift comes back (js/shift.js) */ sign('IRONWORKS No. 9', '#2a1c24', '#ffb060', X(0), 9, 57.9, 9, 1.3, Math.PI, true); his.push(sign('NO SKATING', '#f6f2ea', '#c23b30', X(-20), 2.6, 57.85, 4, 1, Math.PI, false)); sign('SLAG BOWL', '#2a1c24', '#ff8a2f', X(28), 1.9, 33, 5, 0.9, 0, true); for (const x of [26, 30]) add(new THREE.BoxGeometry(0.2, 1.8, 0.2), M.dark, x, 0.9, 32.9);
  h.addDecal(TX.graffiti(8), X(-26), 3, -63.95, 8, 4); h.addDecal(TX.graffiti(3), X(24), 3, -63.95, 8, 4);
  // the boilers of the hall floor: two pressure plates (js/clanky.js)
  ref.pads = [-16, 16].map((x) => { const g = new THREE.Group(); g.position.set(X(x), 0, HALL_Z + 3); scene.add(g); const a = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.2, 0.24, 24), toon(0x5a4a54)); a.position.y = 0.12; g.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.12, 24), toon(0xffc93a, { cache: false })); b.position.y = 0.28; b.castShadow = true; g.add(b); return { g, cap: b, p: V3(X(x), 0, HALL_Z + 3), hit: false }; });
  return ref;
}

export class Works {
  constructor(game, ref) {
    this.g = game; this.ref = ref; this.home = { p: V3(OX, 0.05, 50), yaw: Math.PI }; this.hall = V3(OX, 0, HALL_Z); this.t = 0; this.safe = this.home.p.clone(); this.lit = false; this.doorK = 0;
    const red = toon(0xe0404a), dark = toon(0x3a3446), brass = toon(0xd9a040);
    this.valves = VALVES.map(([x, y, z], i) => { const g = new THREE.Group(); g.position.set(OX + x, y, z); game.scene.add(g); const M = (geo, m, px, py, pz) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.castShadow = true; o.add(new THREE.Mesh(geo, outline(0.02))); g.add(o); return o; }; M(new THREE.CylinderGeometry(0.22, 0.3, 1.1, 12), dark, 0, 0.55, 0); M(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 12), brass, 0, 1.05, 0); const w = new THREE.Group(); w.position.y = 1.3; g.add(w); const t = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 10, 24).rotateX(Math.PI / 2), red); t.castShadow = true; w.add(t); for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.05, 0.06), red); s.rotation.y = k * Math.PI / 4; w.add(s); } const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 18, 10, 1, true).translate(0, 10, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff6a4a).multiplyScalar(0.7), transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); g.add(beam); return { g, w, beam, p: V3(OX + x, y, z), i, spin: 0 }; });
    this.clanky = new Clanky(game, this);
  }
  get s() { return this.g.act3.s; }
  get open() { return VALVES.filter((_, i) => this.s.valves[i]).length; }
  get here() { return this.g.player.pos.x > 2600; }
  light(on) { this.lit = true; void on; }
  objective() {
    if (this.s.step === 'clanky' || this.open >= 3) return this.clanky.objective(); const pp = this.g.player.pos, l = this.valves.filter((v) => !this.s.valves[v.i]).sort((a, b) => a.p.distanceTo(pp) - b.p.distanceTo(pp))[0];
    return { text: `Open the three steam valves (${this.open}/3)`, at: l.p.clone().add(V3(0, 2.4, 0)) };
  }
  update(dt) {
    const g = this.g, P = g.player, s = this.s; if (!this.here) { if (this.clanky.live) this.clanky.leave(); return; } this.t += dt;
    for (const b of this.ref.buckets) { const x = Math.sin(this.t * 0.35 + b.userData.ph) * 7; b.rotation.z = Math.cos(this.t * 0.35 + b.userData.ph) * 0.08; b.children.forEach((c) => { c.userData.x ??= c.position.x; c.position.x = c.userData.x + x; }); }
    // steam and sparks from the slag, now and then
    if (Math.random() < dt * 5) { const x = P.pos.x + (Math.random() - 0.5) * 50; if (Math.abs(x - OX) < 56) g.fx.spawn(V3(x, -1, -26.5 + (Math.random() - 0.5) * 5), V3(0, 2 + Math.random() * 3, 0), 0xffb040, 0.8, 0.7, -6, 0.4, 1); }
    for (const v of this.valves) {
      const done = !!s.valves[v.i] || s.step === 'done'; v.beam.visible = !done && s.step === 'works'; v.spin = damp(v.spin, done ? 9 : 0, 1.5, dt); v.w.rotation.y = v.spin;
      if (done || s.step !== 'works') { if (done && Math.random() < dt * 2 && v.p.distanceTo(P.pos) < 30) g.fx.spawn(v.p.clone().add(V3(0, 1.5, 0)), V3((Math.random() - 0.5), 3, (Math.random() - 0.5)), 0xe8e0dc, 1.1, 4, 1, 1.5, 0); continue; }
      const d = v.p.distanceTo(P.pos); if (d < 2.2 && !g.dlg) g.prompt(true, 'Open the steam valve', () => { s.valves[v.i] = 1; g.audio.gate(); g.audio.noise(1.4, 3200, 0.25, 'highpass'); g.fx.burst(v.p.clone().add(V3(0, 1.4, 0)), 0xffffff, 20, 6, { kind: 0, size: 3, grav: 1 }); g.fx.addShake(0.3); g.addBolts(10, v.p.clone()); P.checkpoint.copy(P.pos); P.checkYaw = P.yaw; const n = this.open; g.hud.toast(n < 3 ? `Valve ${n} of 3 open` : 'All three valves! The furnace hall is opening', 'good'); if (n >= 3) { g.audio.smash(); g.fx.addShake(0.7); g.scenes.cut([V3(OX + 9, 3, -44), V3(OX, 3, -64), V3(OX + 5, 2, -50), V3(OX, 4.5, -66)], 3.2, () => g.audio.gate()); } g.save(); });
    }
    const open = this.open >= 3 || s.step === 'clanky' || s.step === 'done'; this.doorK = damp(this.doorK, open ? 1 : 0, 1.6, dt); this.ref.doorM.position.y = this.doorK * 7.3; this.ref.door.enabled = this.doorK < 0.75;
    // molten slag: a yelp, a heart, and back to where he last stood
    if (P.grounded && !(P.pos.z < SLAG.z1 + 1.5 && P.pos.z > SLAG.z0 - 1.5) && P.pos.y > -0.5) this.safe.copy(P.pos);
    if (P.pos.y < -1.05 && P.pos.z < SLAG.z1 && P.pos.z > SLAG.z0) { g.audio.noise(0.9, 2600, 0.35, 'highpass'); g.fx.burst(P.pos.clone().setY(-0.8), [0xff8a30, 0xffd23f], 24, 8, { kind: 1 }); P.invuln = 0; P.hurt(P.pos.clone().add(V3(0, 0, 0.1))); if (P.hearts > 0) { P.pos.copy(this.safe).add(V3(0, 0.1, 0)); P.vel.set(0, 3, 0); P.state = 'air'; if (P.mode !== 'foot') P.setMode('foot', true); g.camRig.snap(P); g.hud.toast('HOT! HOT! HOT!'); } }
    // out again
    if (P.pos.z > 53 && Math.abs(P.pos.x - OX) < 4 && !g.dlg && !g.cine.on) g.prompt(true, 'Leave the Ironworks', () => g.act3.leaveWorks());
    const m = this.ref.core; m.visible = true; this.clanky.update(dt);
    void LOOK;
  }
}
