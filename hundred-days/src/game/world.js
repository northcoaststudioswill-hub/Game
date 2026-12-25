/**
 * The first district: Heartwell Plaza.
 *
 * A round plaza around the Heartwell, the machine that winds every citizen.
 * Twelve buildings face it, four streets leave it, and benches, lamps, market
 * stalls, workbenches, trees and recharge stools give citizens places to be.
 *
 * This file is the district as the game knows it: data, collision, paths, camera limits and what
 * changes from frame to frame. What it looks like lives in city/:
 *   surfaces.js  painted textures and the shared materials     kit.js       the vertex writer
 *   masonry.js   walls, windows, roofs, trimmings              buildings.js the twelve houses and the rows
 *   heartwell.js the machine                                   movers.js    all turning parts, one draw
 *   props.js     furniture, goods, carts, bunting              foliage.js   trees and plants, one draw
 *   backdrop.js  street ends and skyline                       life.js      pigeons
 *
 * Everything gameplay needs is exposed as data, not meshes:
 *   - stations: places a body occupies (seat / stand / door), with position,
 *     heading, seat height and an owner group ("bench", "stool", "stall" ...)
 *   - gatherings: social spots with slots around a centre
 *   - doors: hinged, animated, with a handle target for the openDoor clip
 *   - obstacles (circles) + walkable area (plaza disc + streets) for collision
 *   - nav: a waypoint graph with line-of-sight edges, A* and string pulling
 *
 *   - solids: building boxes the follow camera can't enter (rayLimit)
 *   - props: things that fade out when they come between the camera and the player
 *
 * Static parts share one material (surface layer, tint, roughness, light and decline code live in vertex
 * attributes), merged per part of town for culling; parts that can fade are kept apart so the others
 * never pay for it. Shadows are cast by copies sharing the same vertices on SHADOW_LAYER, which only the
 * sun's shadow camera sees. The city's decline costs nothing per frame: a uniform hides and shows vertices.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { surfaceTexture, pavingTexture, cityMaterial, cityDepthMaterial, groundMaterial, shared, canvas, noiseField, DITHER, MAX_PROPS } from './city/surfaces.js';
import { Kit, F, tint, until, from, SHADOW_LAYER, BODY_SHADOW } from './city/kit.js';
import { Movers } from './city/movers.js';
import { tellApart, lens } from './city/lens.js';
import { Leaves } from './city/foliage.js';
import { HOUSES, rowHouse, doorLeaf } from './city/buildings.js';
import { buildHeartwell, buildWinder, coreMaterial, HEART } from './city/heartwell.js';
import { streetEnds, skyline, street } from './city/backdrop.js';
import { Birds } from './city/life.js';
import * as P from './city/props.js';
import { Quarter, SHORE } from './quarter/index.js';
import { makeRng } from '../core/rng.js';
import { Fronts } from './move/fronts.js';
import { Field } from './move/field.js';
import { buildRoutes, settle, settleLow, inYard } from './move/routes.js';

export { SHADOW_LAYER, BODY_SHADOW };
export const PLAZA_R = 18.0; // walkable radius of the plaza floor
const FACADE_R = 18.3; // building fronts
const STREET_HALF = 2.8;
const STREET_END = 46;
const HEART_CYL = [[3.5, 0.3], [2.9, 0.6], [2.2, 6.2]]; // radius, height
const STREET_ANGLES = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
const UP = new THREE.Vector3(0, 1, 0), FLAT = { y: 0, n: UP };

/* Fixed data the saves, stories and lamp runs were made with. */
// flicker phase and the reserve at which each lamp dies
const LAMP_SEED = [[3.152,0.020855391796212645],[2.594,0.06975408253259957],[2.086,0.0754295127140358],[7.907,0.09958656784379855],[1.412,0.06535571234999224],[1.436,0.05029780219309032],[0.114,0.05217212077928707],[5.649,0.08690468204440548],[8.276,0.2584190862206742],[7.351,0.4357572394539602],[0.686,0.28497086419723927],[4.444,0.38333302152575927],[8.966,0.4232076497306116],[7.633,0.37018995128804816],[3.584,0.32377713796449825],[5.915,0.2973309773113578],[6.934,0.24525725201703608],[8.194,0.35954646721947936],[3.396,0.39809751596767456],[5.302,0.3550768797635101],[1.452,0.3378572072717361],[8.437,0.3350478231953457],[4.326,0.24323019325733186],[4.709,0.4448487933143042],[6.238,0.2953162976028398],[0.329,0.38969156802864746],[6.129,0.36803674712777135],[8.341,0.19574129229644313],[8.466,0.25116597851039846],[6.061,0.18935941903386266],[4.692,0.32119272401556376],[0.58,0.1501077230111696]];
// how late each house keeps its lights on, plaza first, then the rows
const WINDOW_SEED = [0.3427,0.5323,0.8373,0.3806,0.9226,0.2755,0.493,0.1832,0.0343,0.8099,0.6843,0.9873,0.2319,0.1538,0.1839,0.3837,0.4287,0.8867,0.6559,0.5515,0.6505,0.4378,0.7692,0.6483,0.8454,0.8683,0.8972,0.5886];
const NO_DOOR = new Set(['s12', 's18', 's22', 's25']); // rows without a front door
// things left standing by house corners: [x, z, what]
const CLUTTER = [[17.4888, 3.8491, 'planter'], [-10.3413, 14.6196, 'firewood'], [-15.2088, 9.4534, 'parts'], [-17.4888, -3.8491, 'crates'], [-10.3413, -14.6196, 'velocipede'], [-9.4534, -15.2088, 'casks'], [14.6196, -10.3413, 'handcart'], [17.4888, -3.8491, 'planter'], [28.4, 2.55, 'crates'], [-2.55, 42.8, 'casks'], [-28.4, -2.55, 'sacks'], [-36.6, 2.55, 'crates'], [-36.6, -2.55, 'planter'], [-2.55, -28.4, 'coal']];

function canvasTex(w, h, draw) {
  const g = canvas(w, h); draw(g, w, h);
  const t = new THREE.CanvasTexture(g.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/** Lamp bulbs: one instanced draw; aLamp = (glow, fade) per lamp. */
function bulbMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffc070', emissiveIntensity: 0 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aLamp; varying vec2 vLamp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vLamp = aLamp;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vLamp;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + `\n  if (vLamp.y < 0.995 && ${DITHER} >= vLamp.y) discard;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vLamp.x > 0.0 ? 1.0 : 0.3;') // a dead bulb is bare glass
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= vLamp.x;');
  };
  m.customProgramCacheKey = () => 'bulbs';
  return m;
}
const BULB = { on: new THREE.Color('#fff1d0'), dim: new THREE.Color('#e8dcc0'), dead: new THREE.Color('#6d665a') };

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Distance between segments p + d*[0,1] and the capsule axis in c. */
function segDist(px, py, pz, dx, dy, dz, c) {
  const rx = px - c.ax, ry = py - c.ay, rz = pz - c.az, ex = c.ex, ey = c.ey, ez = c.ez;
  const a = dx * dx + dy * dy + dz * dz, e = ex * ex + ey * ey + ez * ez, f = ex * rx + ey * ry + ez * rz;
  let s, t;
  if (a < 1e-9) { s = 0; t = e > 1e-9 ? clamp01(f / e) : 0; } else {
    const k = dx * rx + dy * ry + dz * rz;
    if (e < 1e-9) { t = 0; s = clamp01(-k / a); } else {
      const b = dx * ex + dy * ey + dz * ez, den = a * e - b * b;
      s = den > 1e-9 ? clamp01((b * f - k * e) / den) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = clamp01(-k / a); } else if (t > 1) { t = 1; s = clamp01((b - k) / a); }
    }
  }
  return Math.hypot(rx + dx * s - ex * t, ry + dy * s - ey * t, rz + dz * s - ez * t);
}

const M4 = (x = 0, y = 0, z = 0) => new THREE.Matrix4().makeTranslation(x, y, z);
const PI = Math.PI;
const PLAN_N = 1024, PLAN_M = 100; // the ground map: pixels, metres

export class District {
  constructor(seed = 11) {
    this.group = new THREE.Group();
    this.stations = []; // { id, kind, group, pos, yaw, seatY?, approach, occupant }
    this.gatherings = []; // { id, center, slots: [{pos,yaw,occupant}], speaker }
    this.doors = []; // { id, building, hinge, knob, open, target, pos, yaw, outside, inside }
    this.buildings = [];
    this.obstacles = []; // { x, z, r }
    this.lamps = [];
    this.windows = []; // { type, seed } per building: its slot in the window lights
    this.glow = shared.uGlow.value;
    this.solids = [];
    this.props = [{ caps: [], fade: 1 }, { caps: [], fade: 1 }]; // id 0 never fades; 1 is what is fixed to the houses (city/lens.js)
    this.fades = shared.uFade.value.fill(1); this.fadeLevels = 4; // samples per pixel, set by the picture quality
    this.rooms = []; // Space per room (rooms/): places a kilometre off that answer the same questions
    this.time = 0; this.age = -1;
    this.focus = new THREE.Vector3(0, 0, 99);
    this.k = new Kit(); this.k.rng = makeRng(seed * 7 + 1); this.k.smokes = [];
    this.k.over = (caps) => { const id = this._prop(caps); this.props[id].over = true; return id; }; // bunting and ropes overhead: they give way early, and in a fight sooner still
    this.k.leaves = this.leaves = new Leaves(seed);
    this.movers = new Movers();
    this._mats();
    this._build();
    this.quarter = new Quarter(this); this.stations.push(...this.quarter.stations); this.gatherings.push(...this.quarter.gatherings); this.doors.push(...this.quarter.doors); this.chimneys.push(...this.quarter.smokes);
    settleLow(this.routes, this.quarter);
    this._buildNav();
    this.k = this.leaves.r = null;
  }

  _mats() {
    const S = (o) => new THREE.MeshStandardMaterial(o), surf = surfaceTexture();
    this.mat = {
      // plain ones for things other systems build (the public crank, held props)
      wood: S({ color: '#6a4228', roughness: 0.65 }), brass: S({ color: '#c9a45c', roughness: 0.32, metalness: 0.9 }),
      iron: S({ color: '#2f2d2b', roughness: 0.5, metalness: 0.75 }), copper: S({ color: '#a5603c', roughness: 0.4, metalness: 0.85 }),
      glass: S({ color: '#ffe2b8', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.13, depthWrite: false }),
      core: coreMaterial(), bulb: bulbMaterial(),
      // the district's own: everything static, the same with fading parts, and turning parts
      plain: cityMaterial(surf), plainFade: cityMaterial(surf, { fade: true }), move: cityMaterial(surf, { move: true }),
      depth: cityDepthMaterial(), moveDepth: cityDepthMaterial(true),
      ground: groundMaterial(pavingTexture(), this.plan = this._plan(), PLAN_M),
    };
  }

  _build() {
    const m = this.mat, g = this.group, k = this.k;
    this._heartwell();
    this._benchesAndLamps();
    this._buildings();
    this._stalls();
    this._workshopYard();
    this._trees();
    this._clutter();
    this._strings();
    this._yards();
    streetEnds(k, this.movers);
    skyline(k, this.movers);
    this.routes = buildRoutes(this); // ladders, ropes and planks, and the back roofs (move/)
    this.field = new Field(k, this.solids, { yards: inYard, street: (x, z) => this.inWalkable(x, z, 0.05), routes: this.routes }); settle(this.routes, this.field);
    this.fronts = new Fronts(k, this.solids); this.frontsAt = (x) => (x > 400 ? null : x < -56 ? this.quarter?.fronts : this.fronts);
    const ground = new THREE.Mesh(this._groundPlane(), m.ground);
    ground.receiveShadow = true; ground.name = 'ground'; ground.renderOrder = 3; g.add(ground); // under everything: drawn last, so only the stones you see are shaded
    this._drawPlan();
    this.nearLens = tellApart(k, this.solids, { not: (x, z) => x * x + z * z < 42 });
    this.fadeMeshes = k.flush(g, m); // compiled up front with the fading shader; swapped for the cheaper one while nothing fades
    this.movers.flush(g, m); this.leaves.flush(g);
    this.chimneys = k.smokes; // chimney tops, for whoever draws the smoke
    this.birds = new Birds(g, this._perches(), [[2.2, 12.2], [-9.2, 3.4], [9.6, -6.6]]);
    this._gatherings();
  }

  /** One flat plane, with the canal and the Low Water cut out of it (that has a floor of its own). */
  _groundPlane() {
    const pos = [], idx = [], B = [[-310, 310, -310, -40], [-310, 310, 40, 310], [-310, -108, -40, 40], [-47.3, 310, -40, 40]];
    for (const [x0, x1, z0, z1] of B) { const i = pos.length / 3; pos.push(x0, 0, z1, x1, 0, z1, x1, 0, z0, x0, 0, z0); idx.push(i, i + 1, i + 2, i, i + 2, i + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(idx); return g;
  }

  /**
   * Register something that may fade when it stands between the camera and the player.
   * caps: capsules [x1, y1, z1, x2, y2, z2, r] roughly covering it.
   */
  _prop(caps) {
    const list = caps.map(([ax, ay, az, bx, by, bz, r]) => ({ ax, ay, az, ex: bx - ax, ey: by - ay, ez: bz - az, r }));
    const [a] = caps;
    let reach = 0;
    for (const c of caps) reach = Math.max(reach, Math.hypot(c[0] - a[0], c[2] - a[2]) + c[6], Math.hypot(c[3] - a[0], c[5] - a[2]) + c[6]);
    this.props.push({ caps: list, x: a[0], z: a[2], reach, fade: 1, thin: list.every((c) => c.r < 0.35) });
    if (this.props.length > MAX_PROPS) throw new Error('too many props');
    return this.props.length - 1;
  }
  /** Build a fading thing in its own frame. caps are local; leaves made inside fade with it. */
  _thing(x, z, yaw, caps, fn) {
    const c = Math.cos(yaw), s = Math.sin(yaw), W = (px, pz) => [x + c * px + s * pz, z - s * px + c * pz];
    const id = this._prop(caps.map(([ax, ay, az, bx, by, bz, r]) => { const a = W(ax, az), b = W(bx, bz); return [a[0], ay, a[1], b[0], by, b[1], r]; }));
    this.leaves.prop = id;
    this.k.with({ prop: id }, () => this.k.at(x, 0, z, yaw, fn));
    this.leaves.prop = 0;
    return id;
  }

  /* ---------------- the Heartwell ---------------- */
  _heartwell() {
    const m = this.mat, k = this.k;
    const parts = buildHeartwell(k, this.movers);
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 5), m.core);
    core.position.y = 3.55; this.group.add(core);
    const glass = new THREE.Mesh(new THREE.SphereGeometry(1.2, 40, 28), m.glass);
    glass.position.y = 3.55; glass.renderOrder = 2; this.group.add(glass);
    const light = new THREE.PointLight('#ffb050', 30, 26, 1.6);
    light.position.y = 3.6; this.group.add(light);
    this.heart = { core, light, pos: new THREE.Vector3(0, 0, 0), ...parts };
    // the hand-winder (north face): hidden until Brann builds it
    const { group, wheel } = buildWinder({ solid: m.plain }); this.group.add(group);
    this.winder = { group, wheel, stand: new THREE.Vector3(0.75, 0, -4.05), yaw: -PI / 2, spin: 0 };
    this.obstacles.push({ x: 0, z: -3.78, r: 0.3 });
    this.obstacles.push({ x: 0, z: 0, r: 3.45 });
    // recharge stools on the plinth edge, facing the core
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * PI * 2, c = Math.cos(a), s = Math.sin(a), r = 4.5;
      const x = c * r, z = s * r, yaw = Math.atan2(-c, -s);
      k.at(x, 0, z, yaw, () => P.stool(k));
      this.addStation({ id: 'stool' + i, kind: 'seat', group: 'stool', x, z, yaw, seatY: 0.46 });
      this.obstacles.push({ x, z, r: 0.2, bench: true });
    }
  }

  /* ---------------- benches, lamps ---------------- */
  _benchesAndLamps() {
    const m = this.mat, k = this.k;
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * PI * 2, r = 8.0;
      const c = Math.cos(a), s = Math.sin(a), x = c * r, z = s * r;
      const yaw = Math.atan2(-c, -s); // facing the Heartwell
      this._thing(x, z, yaw, [[-0.75, 0.5, -0.2, 0.75, 0.5, -0.2, 0.3]], () => P.bench(k));
      for (const lx of [-0.45, 0.45]) this.addStation({ id: `bench${i}${lx < 0 ? 'a' : 'b'}`, kind: 'seat', group: 'bench', x: x + Math.cos(yaw) * lx, z: z - Math.sin(yaw) * lx, yaw, seatY: 0.465 });
      for (const lx of [-0.7, 0, 0.7]) this.obstacles.push({ ...this._local(x, z, yaw, lx, -0.1, 0.3), bench: true });
    }
    const lamp = (x, z, h = 3.4, fed = false) => {
      const prop = this._thing(x, z, Math.atan2(-x, -z), [[0, 0, 0, 0, h, 0, 0.09], [0, h + 0.1, 0, 0, h + 0.6, 0, 0.22]], () => P.lamp(k, h, fed));
      const bulb = new THREE.Object3D(); // where the light is; all bulbs are drawn by one instanced mesh
      bulb.position.set(x, h + 0.3, z);
      // the lamp goes out for good when the reserve falls below `death`: street lamps first, the Heartwell's own last
      const [phase, death] = LAMP_SEED[this.lamps.length];
      this.lamps.push({ x, z, h, fed, phase, bulb, prop, death, death0: death, lit: 1 });
      this.obstacles.push({ x, z, r: 0.2 });
    };
    for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; lamp(Math.cos(a) * 7.45, Math.sin(a) * 7.45, 3.4, true); }
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) / 12) * PI * 2;
      if (STREET_ANGLES.some((s) => Math.abs(Math.atan2(Math.sin(a - s), Math.cos(a - s))) < 0.2)) continue;
      lamp(Math.cos(a) * 15.6, Math.sin(a) * 15.6, 3.8);
    }
    for (const sa of STREET_ANGLES) for (let d = 24; d < STREET_END; d += 9) {
      const c = Math.cos(sa), s = Math.sin(sa);
      lamp(c * d - s * (STREET_HALF - 0.35), s * d + c * (STREET_HALF - 0.35), 3.8);
    }
    const bg = new THREE.LatheGeometry([[0, -0.13], [0.05, -0.12], [0.085, -0.04], [0.09, 0.03], [0.055, 0.1], [0.03, 0.15], [0.032, 0.18], [0, 0.18]].map((p) => new THREE.Vector2(...p)), 14);
    this.bulbAttr = new THREE.InstancedBufferAttribute(new Float32Array(this.lamps.length * 2).fill(1), 2);
    bg.setAttribute('aLamp', this.bulbAttr);
    this.bulbs = new THREE.InstancedMesh(bg, m.bulb, this.lamps.length);
    this.lamps.forEach((l, i) => { this.bulbs.setMatrixAt(i, M4(l.x, l.h + 0.3, l.z)); this.bulbs.setColorAt(i, BULB.on); });
    this.group.add(this.bulbs);
    // light pools on the ground (cheap stand-in for many point lights)
    const pool = canvasTex(128, 128, (g, w) => {
      const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      gr.addColorStop(0, 'rgba(255,190,110,1)'); gr.addColorStop(0.4, 'rgba(255,170,90,0.45)'); gr.addColorStop(1, 'rgba(255,160,80,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    });
    this.poolMat = new THREE.MeshBasicMaterial({ map: pool, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
    const geos = this.lamps.map((l) => { const p = new THREE.PlaneGeometry(6, 6); p.rotateX(-PI / 2); p.translate(l.x, 0.02, l.z); return p; });
    const merged = mergeGeometries(geos);
    merged.setAttribute('color', new THREE.BufferAttribute(new Float32Array(merged.attributes.position.count * 3).fill(1), 3));
    this.poolMat.vertexColors = true;
    this.poolColors = merged.attributes.color;
    this.poolVerts = merged.attributes.position.count / this.lamps.length;
    this.pools = new THREE.Mesh(merged, this.poolMat);
    this.pools.renderOrder = 1; this.group.add(this.pools);
  }

  /* ---------------- buildings ---------------- */
  _buildings() {
    // 3 per quadrant, between the streets
    const plan = [
      ['home', 'Rookery Row'], ['workshop', 'Gearwright Hall'], ['home', 'Tallow House'],
      ['tavern', 'The Slack Spring'], ['home', 'Weller House'], ['mender', 'The Mender'],
      ['home', 'Clockmaker Court'], ['archive', 'Hall of Records'], ['home', 'Lantern House'],
      ['watch', 'Watch House'], ['home', 'Copperleaf'], ['home', 'Sundial House'],
    ];
    const gap = Math.asin((STREET_HALF + 0.6) / FACADE_R);
    let k = 0;
    for (let q = 0; q < 4; q++) {
      const a0 = STREET_ANGLES[q] + gap, a1 = STREET_ANGLES[q] + PI / 2 - gap;
      for (let j = 0; j < 3; j++, k++) {
        const a = a0 + ((j + 0.5) / 3) * (a1 - a0);
        const width = 2 * FACADE_R * Math.tan((a1 - a0) / 6) + 0.25;
        const [type, name] = plan[k];
        this._building({ id: 'b' + k, type, name, angle: a, r: FACADE_R, width, plaza: true, ex: j - 1 });
      }
    }
    // the rows along the streets (plaza buildings reach back to r ~27, so these start beyond that)
    for (const sa of STREET_ANGLES) for (const side of [-1, 1]) for (let d = 31.5; d < STREET_END; d += 8.2) {
      const c = Math.cos(sa), s = Math.sin(sa), off = STREET_HALF + 0.4;
      this._building({ id: `s${k++}`, type: 'scenery', name: '', x: c * d - s * off * side, z: s * d + c * off * side, width: 7.8, plaza: false, dir: [s * side, -c * side], ex: d < 32 ? (side > 0 ? -1 : 1) : 0 });
    }
  }

  /**
   * One building. Local frame: front face at z = 0 facing +z, body extends to -z.
   * Plaza buildings are placed on a circle facing the centre; street buildings face the street.
   */
  _building(o) {
    const W = o.width, D = 9, k = this.k, i = this.windows.length;
    let x, z, yaw;
    if (o.plaza) { x = Math.cos(o.angle) * o.r; z = Math.sin(o.angle) * o.r; yaw = Math.atan2(-Math.cos(o.angle), -Math.sin(o.angle)); }
    else { x = o.x; z = o.z; yaw = Math.atan2(o.dir[0], o.dir[1]); }
    const hasDoor = o.type !== 'scenery' || !NO_DOOR.has(o.id);
    this.windows.push({ type: o.type, seed: WINDOW_SEED[i] });
    let look;
    k.glow = i;
    k.at(x, 0, z, yaw, () => { look = o.plaza ? HOUSES[o.name](k, { W, ex: o.ex, movers: this.movers }) : rowHouse(k, W, 2 + (i * 7 % 3), { ex: o.ex, door: hasDoor, shop: hasDoor && i % 3 === 0 }); });
    this.solids.push({ x, z, c: Math.cos(yaw), s: Math.sin(yaw), hw: W / 2, depth: D, h: look.h });
    if (!hasDoor) { k.glow = 0; return; }
    if (o.type === 'scenery') k.at(x, 0, z, yaw, () => k.at(-0.53, 0, -0.04, 0, () => doorLeaf(k, look.door)));
    else {
      const hinge = new THREE.Group();
      hinge.position.set(-0.53, 0, -0.04);
      const holder = new THREE.Group(); holder.position.set(x, 0, z); holder.rotation.y = yaw; holder.add(hinge); this.group.add(holder);
      const knob = new THREE.Object3D(); knob.position.set(0.92, 1.0, 0.07); hinge.add(knob);
      const fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
      const door = {
        id: o.id, building: o, hinge, knob, swung: -1, open: 0, want: 0, hold: 0,
        yaw: yaw + PI, // facing into the door
        stand: new THREE.Vector3(x, 0, z).addScaledVector(fwd, 0.68).add(new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)).multiplyScalar(0.22)),
        outside: new THREE.Vector3(x, 0, z).addScaledVector(fwd, 1.4),
        inside: new THREE.Vector3(x, 0, z).addScaledVector(fwd, -0.9),
        handle: new THREE.Vector3(),
        mover: this.movers.add(k, [0, 0, 0], 'free', (q) => doorLeaf(q, look.door)),
      };
      this.doors.push(door);
      o.door = door;
    }
    k.glow = 0;
    o.pos = new THREE.Vector3(x, 0, z); o.yaw = yaw;
    this.buildings.push(o);
    if (o.type === 'tavern') for (const lx of [-2.2, 2.2]) { const q = this._local(x, z, yaw, lx, 0.6, 0.35); this._thing(q.x, q.z, yaw, [[0, 0.2, 0, 0, 0.7, 0, 0.3]], () => P.caskTable(k)); this.obstacles.push(q); }
    if (o.type === 'watch') { const q = this._local(x, z, yaw, 2.6, 0.9, 0.65); this._thing(q.x, q.z, yaw, [[0, 0.5, 0, 0, 1.6, 0, 0.55]], () => P.sentryBox(k)); this.obstacles.push(q); }
  }

  _local(x, z, yaw, lx, lz, r) {
    return { x: x + Math.cos(yaw) * lx + Math.sin(yaw) * lz, z: z - Math.sin(yaw) * lx + Math.cos(yaw) * lz, r };
  }
  _localPos(b, lx, lz) { const o = this._local(b.pos.x, b.pos.z, b.yaw, lx, lz, 0); return new THREE.Vector3(o.x, 0, o.z); }

  /* ---------------- market stalls ---------------- */
  _stalls() {
    const spots = [0.38, 0.72, -0.38, -0.72].map((a) => a + PI * 0.5); // around the south street
    spots.forEach((a, i) => {
      const r = 13.2, x = Math.cos(a) * r, z = Math.sin(a) * r, yaw = Math.atan2(-Math.cos(a), -Math.sin(a));
      const posts = [[-1.17, 0.42], [1.17, 0.42], [-1.17, -0.98], [1.17, -0.98]].map(([lx, lz]) => [lx, 0, lz, lx, 2.3, lz, 0.06]);
      this._thing(x, z, yaw, [[-0.85, 0.5, 0, 0.85, 0.5, 0, 0.5], [-0.85, 2.45, -0.25, 0.85, 2.45, -0.25, 0.7], ...posts], () => P.stall(this.k, i));
      // merchant behind (outer side), customers in front
      this.addStation({ id: 'stall' + i, kind: 'stand', group: 'stall', x: x - Math.cos(a) * -0.75, z: z - Math.sin(a) * -0.75, yaw });
      this.addStation({ id: 'buy' + i, kind: 'stand', group: 'buy', x: x - Math.cos(a) * 1.05, z: z - Math.sin(a) * 1.05, yaw: yaw + PI });
      for (const lx of [-0.75, 0, 0.75]) this.obstacles.push(this._local(x, z, yaw, lx, -0.1, 0.55));
    });
  }

  /* ---------------- workshop yard ---------------- */
  _workshopYard() {
    const k = this.k;
    const shop = this.buildings.find((b) => b.type === 'workshop');
    [-2.3, 2.3].forEach((lx, i) => {
      const p = this._localPos(shop, lx, 2.3), yaw = shop.yaw;
      this._thing(p.x, p.z, yaw, [[-0.3, 0.6, 0, 0.3, 0.6, 0, 0.55]], () => P.workbench(k, i));
      const st = this._local(p.x, p.z, yaw, 0, 0.62, 0);
      this.addStation({ id: 'bench_w' + i, kind: 'stand', group: 'workbench', x: st.x, z: st.z, yaw: yaw + PI });
      this.obstacles.push({ x: p.x, z: p.z, r: 0.62 });
    });
    // repair pit: a disassembled engine on the ground (crouched repair)
    const p = this._localPos(shop, 0, 4.6);
    k.at(p.x, 0, p.z, shop.yaw + PI, () => P.engine(k));
    this.obstacles.push({ x: p.x, z: p.z, r: 0.5 });
    const rp = this._local(p.x, p.z, shop.yaw, 0, -0.72, 0);
    this.addStation({ id: 'repair0', kind: 'stand', group: 'repair', x: rp.x, z: rp.z, yaw: shop.yaw });
    // archive: reading lectern
    const ar = this.buildings.find((b) => b.type === 'archive');
    const lp = this._localPos(ar, 2.4, 1.6);
    this._thing(lp.x, lp.z, ar.yaw, [[0, 0.3, 0, 0, 1.0, 0, 0.35]], () => P.lectern(k));
    this.obstacles.push({ x: lp.x, z: lp.z, r: 0.4 });
    const lst = this._local(lp.x, lp.z, ar.yaw, 0, 0.55, 0);
    this.addStation({ id: 'lectern', kind: 'stand', group: 'lectern', x: lst.x, z: lst.z, yaw: ar.yaw + PI });
    // watch post
    const wa = this.buildings.find((b) => b.type === 'watch');
    for (const [lx, id] of [[-2.3, 'post0'], [1.4, 'post1']]) { const q = this._local(wa.pos.x, wa.pos.z, wa.yaw, lx, 1.3, 0); this.addStation({ id, kind: 'stand', group: 'post', x: q.x, z: q.z, yaw: wa.yaw }); }
    // the outcasts' corner: crates by the north street
    const oc = [[-3.4, -14.6], [3.6, -14.4]];
    oc.forEach(([x, z], i) => {
      k.at(x, 0, z, Math.atan2(-x, -z) + 0.1, () => { P.crate(k, 0.62, 0.45, 0.55, '#8a6a4a'); k.use(F.cloth, i ? '#6b6a58' : '#7a5a4c'); k.box(0.02, 0.456, 0, 0.54, 0.014, 0.44, 'lrtfk'); });
      k.at(x + 0.5, 0, z - 0.7, -0.4, () => { P.crate(k, 0.55, 0.5, 0.5, '#96704a'); k.at(0.05, 0.5, 0, 0.5, () => (i ? P.sack(k, 0.7, '#9a8a6c') : P.crate(k, 0.34, 0.2, 0.3, '#8a6242', { open: true }))); });
      this.obstacles.push({ x: x + 0.5, z: z - 0.7, r: 0.4 });
      this.addStation({ id: 'crate' + i, kind: 'seat', group: 'crate', x, z, yaw: Math.atan2(-x, -z), seatY: 0.45 });
    });
  }

  _trees() {
    const k = this.k;
    const at = [[-0.25 * PI, 12.6], [-0.78 * PI, 12.6], [0.12 * PI, 12.4], [0.9 * PI, 12.4]];
    at.forEach(([a, rr], i) => {
      const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
      k.at(x, 0, z, i, () => { // stone ring to sit by, soil, and what grows under a tree
        k.use(tint(F.stone, '#ab9e88')); k.lathe([[1.13, 0], [1.13, 0.06], [1.08, 0.1], [1.06, 0.36]], 24); k.use(F.slab, '#bdb097'); k.lathe([[1.06, 0.35], [1.17, 0.37], [1.18, 0.43], [1.15, 0.46], [0.9, 0.46], [0.88, 0.38]], 24); k.use(F.soil); k.lathe([[0.89, 0.4], [0.3, 0.44], [0, 0.45]], 14);
      });
      const r = this.leaves.r;
      for (let j = 0; j < 9; j++) { const b = j / 9 * 6.28, d = r.range(0.55, 0.78); this.leaves.bush(x + Math.cos(b) * d, 0.42, z + Math.sin(b) * d, r.range(0.14, 0.22), r.pick(['#6d8a4a', '#587a44']), 7, j % 2 ? ['#d98f9a', '#e8c15a', '#e9e0d4', '#a98fc4'][i] : null); }
      // trunk and canopy fade together; the planter stays
      const id = this.props.length; this.props.push(null);
      this.leaves.prop = id;
      let caps; k.with({ prop: id }, () => { caps = this.leaves.tree(k, x, z, { h: 2.35 + (i % 2) * 0.2, spread: 1.8, cards: 340, greens: [['#6f8f45', '#5f8340', '#86994a'], ['#7d9a48', '#6d8c3f', '#94a653'], ['#5f8648', '#50783f', '#78934a'], ['#85973f', '#718a3c', '#9aa24c']][i] }); });
      this.leaves.prop = 0;
      this.props.pop(); if (this._prop(caps) !== id) throw new Error('prop order');
      this.obstacles.push({ x, z, r: 1.2 });
    });
  }

  _clutter() {
    const k = this.k, r = k.rng;
    const make = {
      planter: () => P.planter(k, r.pick(['#d98f9a', '#e8c15a', '#c8574a']), r.next() < 0.6), firewood: () => k.at(0, 0, -0.12, 0, () => P.firewood(k)), parts: () => P.spareParts(k), velocipede: () => k.at(0, 0, -0.16, 0, () => P.velocipede(k)),
      casks: () => { P.cask(k, 0.28, 0.8); k.at(-0.42, 0, -0.18, 1, () => P.cask(k, 0.22, 0.58, '#7a5236')); }, handcart: () => k.at(0, 0, 0, 1.45, () => P.handcart(k, 'crates')), coal: () => k.at(0, 0, 0, 1.2, () => P.handcart(k, 'coal')),
      crates: () => { P.crate(k); k.at(0.08, 0.45, -0.02, 0.35, () => P.crate(k, 0.44, 0.34, 0.4, '#a87f52')); }, sacks: () => { for (const [x, z, a] of [[-0.2, -0.05, 0], [0.18, -0.1, 1], [0, 0.18, 2]]) k.at(x, 0, z, a, () => P.sack(k)); },
    };
    CLUTTER.forEach(([x, z, what]) => {
      const st = Math.hypot(x, z) > 19, yaw = !st ? Math.atan2(-x, -z) : Math.abs(x) > Math.abs(z) ? (z > 0 ? PI : 0) : x > 0 ? -PI / 2 : PI / 2;
      this._thing(x, z, yaw, [[0, 0.2, 0, 0, 0.6, 0, 0.35]], make[what]);
      this.obstacles.push({ x, z, r: 0.45 });
    });
    // a low table outside the tavern, clear of the talkers and the lamp
    const tv = this.buildings.find((b) => b.type === 'tavern');
    { const q = this._local(tv.pos.x, tv.pos.z, tv.yaw, 3.25, 1.75, 0.42); this._thing(q.x, q.z, tv.yaw + 0.5, [[0, 0.3, 0, 0, 0.7, 0, 0.4]], () => P.tavernTable(k)); this.obstacles.push(q); }
    // notice board by the tavern
    const nb = this._localPos(tv, -3.7, 1.8);
    this._thing(nb.x, nb.z, tv.yaw, [[-0.6, 1.3, 0, 0.6, 1.3, 0, 0.5]], () => P.noticeBoard(k));
    this.obstacles.push({ x: nb.x, z: nb.z, r: 0.75 });
    this.noticeBoard = { pos: nb, yaw: tv.yaw };
    // drains in the gutter, inspection covers with the city's wheel on them
    k.with({ cast: false }, () => {
      for (let i = 0; i < 12; i++) { const a = (i + 0.25) / 12 * PI * 2; k.at(Math.cos(a) * 14.52, 0, Math.sin(a) * 14.52, PI / 2 - a, () => P.drain(k)); }
      for (const [x, z, s] of [[-3.2, 11.6, 1], [11.2, 0.6, 1], [-0.7, -12.3, 1], [-12.6, -0.9, 0.9], [0.4, 27, 1], [30, -0.6, 1], [-26, 0.7, 1]]) k.at(x, 0, z, x, () => P.cover(k), 0, 0, s);
    });
    for (let i = 0; i < 260; i++) { const a = r.next() * PI * 2, d = r.next() < 0.6 ? r.range(14.4, 17.9) : r.range(5, 14); this.leaves.fallen(Math.cos(a) * d, Math.sin(a) * d); }
    for (const sa of STREET_ANGLES) for (let i = 0; i < 40; i++) { const d = r.range(18, 46), l = r.next() < 0.7 ? (r.next() < 0.5 ? -1 : 1) * r.range(1.7, 2.9) : r.range(-1.6, 1.6); this.leaves.fallen(Math.cos(sa) * d - Math.sin(sa) * l, Math.sin(sa) * d + Math.cos(sa) * l); }
    // grass in the cracks where the wall meets the ground
    for (const b of this.buildings) if (b.type !== 'scenery') for (let i = 0; i < 9; i++) { const lx = r.range(-3.7, 3.7); if (Math.abs(lx) < 1) continue; const q = this._localPos(b, lx, 0.1); this.leaves.tuft(q.x, -0.01, q.z, r.range(0.04, 0.1), '#7a8a4c', 0, 1); }
  }

  /** Bunting round the market, washing over the streets. */
  _strings() {
    const k = this.k, at = (deg, r, y) => { const a = deg * PI / 180; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
    k.chunk = 'mid';
    const cols = ['#b5523f', '#e8d6ac', '#48727a', '#d29a3e', '#5d7f5c'];
    P.bunting(k, at(15, 15.6, 3.75), at(45, 15.6, 3.75), 0.55, cols); P.bunting(k, at(45, 15.6, 3.75), at(75, 15.6, 3.75), 0.55, cols); P.bunting(k, at(75, 15.6, 3.75), at(105, 15.6, 3.75), 0.6, cols); P.bunting(k, at(105, 15.6, 3.75), at(135, 15.6, 3.75), 0.55, cols); P.bunting(k, at(135, 15.6, 3.75), at(165, 15.6, 3.75), 0.55, cols);
    for (const a of [45, 135]) P.bunting(k, at(a, 7.45, 3.35), at(a, 15.6, 3.75), 0.5, cols);
    k.chunk = null;
    for (const [i, list] of [[0, [[33, 6.4], [40.5, 5.6]]], [1, [[30.5, 6.0]]], [2, [[29.8, 6.2], [32.5, 6.9], [38.5, 6.6]]], [3, [[30.2, 5.7], [37, 6.3]]]]) for (const [d, y] of list) street(k, i, () => k.at(0, 0, d, 0, () => { if (i === 1) P.bunting(k, [-3.2, y, 0], [3.2, y + 0.3, 1.5], 0.6, cols); else P.laundry(k, [-3.3, y, 0], [3.3, y + 0.25, 0.4], 0.35); }));
    street(k, 1, () => k.at(0, 0, 0, 0, () => { for (const d of [34.5, 38.5, 42]) k.at(0, 0, d, 0, () => P.bunting(k, [-3.2, 5.4, 0], [3.2, 5.7, 0.8], 0.6, cols)); }));
  }

  /** The wedges between the plaza houses and the rows: gardens, a pump, sheds. Beyond where anyone walks. */
  _yards() {
    const k = this.k, r = k.rng, wallCaps = [[-3.6, 0.5, 0, 3.6, 0.5, 0, 0.6]];
    const inStreet = (i, side, d, lat) => { const a = STREET_ANGLES[i], c = Math.cos(a), s = Math.sin(a); return [c * d - s * lat * side, s * d + c * lat * side]; };
    const facing = (i, side) => { const a = STREET_ANGLES[i]; return Math.atan2(Math.sin(a) * side, -Math.cos(a) * side); }; // toward the street
    const wallAt = (i, side, opt = {}) => { const [x, z] = inStreet(i, side, opt.d || 23.6, 3.2); this._thing(x, z, facing(i, side), wallCaps, () => P.gardenWall(k, opt.w || 7.6, opt.h || 0.95, opt.fin || F.rubble, opt.rail)); };
    const tree = (i, side, d, lat, o = {}) => { const [x, z] = inStreet(i, side, d, lat), id = this.props.length; this.props.push(null); this.leaves.prop = id; let caps; k.with({ prop: id }, () => { caps = this.leaves.tree(k, x, z, { y: 0, h: 2.6, spread: 1.55, cards: 190, ...o }); }); this.leaves.prop = 0; this.props.pop(); this._prop(caps); };
    const put = (i, side, d, lat, fn, turn = 0) => { const [x, z] = inStreet(i, side, d, lat); k.at(x, 0, z, facing(i, side) + turn, fn); };
    const green = (i, side, n, flowers) => { for (let q = 0; q < n; q++) { const d = r.range(20.2, 27), lat = 3.7 + r.next() * Math.max(0.1, (d - 19.4) * 0.38 - 0.4), [x, z] = inStreet(i, side, d, lat); this.leaves.bush(x, 0, z, r.range(0.3, 0.6), r.pick(['#66824a', '#587a44', '#7f9450']), 14, r.next() < 0.6 ? r.pick(flowers) : null); } };
    const FL = ['#d98f9a', '#e8c15a', '#e9e0d4', '#a98fc4', '#c8574a'];
    for (let i = 0; i < 4; i++) for (const side of [-1, 1]) put(i, side, 27.0, 6.9, () => P.gardenWall(k, 2.4, 2.3), -PI / 2 * side); // shuts the back corner
    wallAt(0, 1, { rail: true, h: 0.6 }); tree(0, 1, 24.6, 4.7); green(0, 1, 6, FL);
    wallAt(0, -1); green(0, -1, 8, FL); put(0, -1, 25.4, 4.8, () => P.handcart(k, 'sacks'), 0.6);
    put(1, 1, 22.6, 3.75, () => P.pump(k)); put(1, 1, 25.4, 3.9, () => { P.planter(k, '#c8574a', true); k.at(0.9, 0, 0.1, 0, () => P.planter(k, '#e8c15a')); k.at(-0.1, 0, -1.1, 0, () => P.crate(k)); }); tree(1, 1, 25.6, 5.6); put(1, 1, 20.2, 3.5, () => P.cask(k));
    wallAt(1, -1, { rail: true, h: 0.6 }); tree(1, -1, 24.2, 4.6); green(1, -1, 6, FL); put(1, -1, 22, 3.02, () => P.velocipede(k, '#48606d'));
    wallAt(2, 1); green(2, 1, 5, FL); put(2, 1, 24.9, 4.9, () => { for (const s of [-1.4, 1.4]) { k.use(F.timber); k.rbox(s, 1.1, 0, 0.09, 2.2, 0.09, 0.01); } P.laundry(k, [-1.4, 2.1, 0], [1.4, 2.1, 0], 0.12); k.at(-0.7, 0, -0.9, 0, () => P.cask(k, 0.32, 0.6)); });
    wallAt(2, -1, { rail: true, h: 0.6 }); tree(2, -1, 24.8, 4.8, { greens: ['#7d9a48', '#94a653', '#6d8c3f'] }); green(2, -1, 6, FL);
    wallAt(3, 1, { d: 24.7, w: 5.2 }); put(3, 1, 25.4, 4.6, () => P.firewood(k)); green(3, 1, 3, FL); put(3, 1, 21.1, 3.5, () => { P.rubbish(k); k.with({ life: from(0.4) }, () => k.at(0.4, 0, -0.5, 0.4, () => P.handcart(k, 'none'))); });
    wallAt(3, -1); tree(3, -1, 25.2, 4.9, { cards: 90, spread: 1.4 }); green(3, -1, 3, FL); put(3, -1, 20.9, 4.0, () => P.crate(k));
    // posters: some from before, more as things get worse, all of them peeling in the end
    const wallsAt = (i, side, d, n, z = 0.05) => put(i, side, d, 3.2, () => { for (let q = 0; q < n; q++) { const t = 0.12 + q * 0.13; P.paper(k, -2.9 + q * 0.62 + r.range(-0.05, 0.05), 1.75 + r.range(-0.14, 0.14), z + 0.075, 0.5, r.range(-0.05, 0.05), q % 2 ? from(t) : until(0.45 + t)); } });
    for (const [i, side, d] of [[0, -1, 39.7], [1, -1, 31.5], [2, 1, 39.7], [2, -1, 31.5], [3, -1, 31.5], [3, 1, 39.7]]) wallsAt(i, side, d, 3);
  }

  /** Where birds sit: lamp tops, cornices, the nest, the crown of the Heartwell. */
  _perches() {
    const out = this.lamps.map((l) => [l.x, l.h + 0.88, l.z]), b = (n, x, y, z) => { const h = this.buildings.find((q) => q.name === n), p = this._localPos(h, x, z); out.push([p.x, y, p.z]); };
    for (const x of [-2, 0, 2.2]) { b('Weller House', x, 6.73, 0.36); b('Hall of Records', x, 8.23, 0.4); b('The Slack Spring', x, 6.74, 0.3); b('Copperleaf', x === 0 ? 1.8 : x, 8.61, 0.36); b('Watch House', x > 0 ? -3 : x - 0.6, 7.37, 0.05); }
    for (const x of [-0.3, 0.2, 0.4]) b('Rookery Row', x, 12.95, 0.7);
    return out;
  }

  /** A map of the ground: worn where people walk, mossy by the walls, dark under things. */
  _plan() { const t = new THREE.DataTexture(new Uint8Array(PLAN_N * PLAN_N * 4), PLAN_N, PLAN_N); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; return t; }
  _drawPlan() {
    const N = PLAN_N, q = N / PLAN_M, X = (v) => (v + PLAN_M / 2) * q, r = this.k.rng, layer = (base) => { const g = canvas(N); g.fillStyle = `rgb(${base},${base},${base})`; g.fillRect(0, 0, N, N); return g; };
    const blob = (g, x, z, rad, v, a, hard = 0) => { const gr = g.createRadialGradient(X(x), X(z), rad * q * hard, X(x), X(z), rad * q); gr.addColorStop(0, `rgba(${v},${v},${v},${a})`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; g.fillRect(X(x - rad), X(z - rad), rad * 2 * q, rad * 2 * q); };
    const wear = layer(118), moss = layer(0), damp = layer(60), shade = layer(255);
    // paths: round the Heartwell, along the avenues, out into the streets
    wear.lineCap = 'round'; const line = (g, pts, w, v, a) => { g.strokeStyle = `rgba(${v},${v},${v},${a})`; for (const s of [1, 0.6]) { g.lineWidth = w * q * s; g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), X(z)) : g.moveTo(X(x), X(z)))); g.stroke(); } };
    const ring = (g, R, w, v, a) => { g.strokeStyle = `rgba(${v},${v},${v},${a})`; for (const s of [1, 0.6]) { g.lineWidth = w * q * s; g.beginPath(); g.arc(X(0), X(0), R * q, 0, 7); g.stroke(); } };
    ring(wear, 6.0, 1.8, 200, 0.3); ring(wear, 10.9, 1.8, 190, 0.25); for (const a of STREET_ANGLES) line(wear, [[Math.cos(a) * 6, Math.sin(a) * 6], [Math.cos(a) * 46, Math.sin(a) * 46]], 1.6, 205, 0.28); for (const d of this.doors) line(wear, [[d.outside.x * 1.07, d.outside.z * 1.07], [d.outside.x * 0.72, d.outside.z * 0.72]], 1.0, 195, 0.25);
    for (let i = 0; i < 26; i++) blob(wear, r.range(-17, 17), r.range(-17, 17), r.range(0.8, 2.6), r.next() < 0.6 ? 50 : 200, 0.22);
    // walls: moss and shade at their feet
    for (const s of this.solids) { const pt = (lx, lz) => [s.x + s.c * lx + s.s * lz, s.z - s.s * lx + s.c * lz]; line(moss, [pt(-s.hw, 0.05), pt(s.hw, 0.05)], 0.5, 190, 0.5); line(damp, [pt(-s.hw, 0.1), pt(s.hw, 0.1)], 0.7, 150, 0.35); for (const [w, a] of [[1.5, 0.12], [0.8, 0.18], [0.35, 0.3]]) line(shade, [pt(-s.hw, 0), pt(s.hw, 0)], w, 60, a); line(shade, [pt(-s.hw, 0), pt(-s.hw, -9)], 1.2, 60, 0.25); line(shade, [pt(s.hw, 0), pt(s.hw, -9)], 1.2, 60, 0.25); }
    for (const o of this.obstacles) if (o.r < 3) blob(shade, o.x, o.z, o.r * 1.5 + 0.12, 40, o.r > 1 ? 0.5 : 0.42, 0.35);
    ring(shade, 3.5, 0.7, 50, 0.3); for (const s of this.stations) if (s.kind === 'seat') blob(shade, s.pos.x, s.pos.z, 0.5, 50, 0.3);
    ring(moss, 14.5, 0.35, 120, 0.4); ring(damp, 14.52, 0.6, 170, 0.5); for (const [a, R] of [[-0.25, 12.6], [-0.78, 12.6], [0.12, 12.4], [0.9, 12.4]]) blob(moss, Math.cos(a * PI) * R, Math.sin(a * PI) * R, 1.9, 200, 0.75, 0.5);
    for (let i = 0; i < 90; i++) { const a = r.next() * PI * 2, d = r.next() < 0.6 ? r.range(15, 18.4) : r.range(9, 15); blob(moss, Math.cos(a) * d, Math.sin(a) * d, r.range(0.4, 1.5), 160, r.range(0.15, 0.55)); }
    for (let i = 0; i < 140; i++) { const s = r.int(0, 3), a = STREET_ANGLES[s], d = r.range(18, 50), l = (r.next() < 0.5 ? -1 : 1) * r.range(1.9, 6), x = Math.cos(a) * d - Math.sin(a) * l, z = Math.sin(a) * d + Math.cos(a) * l; blob(moss, x, z, r.range(0.5, 1.8), 170, Math.abs(l) > 3.2 ? 0.8 : s === 3 ? 0.5 : 0.25); }
    // shallow places the rain finds
    for (const [x, z, R] of [[3.4, 11.9, 1.5], [-6.8, 9.2, 1.1], [-11.9, 0.9, 1.7], [-7.6, -10.6, 1.4], [2.2, -11.4, 1.6], [11.6, -5.4, 1.3], [9.9, 3.5, 1.2], [5.2, -6.1, 0.9], [-2.9, 6.6, 0.9], [15.9, 1.4, 1.1], [23, 1.3, 1.3], [-30, -1.0, 1.6], [0.8, 24, 1.4], [-1.1, -26, 1.7], [36, -1, 1.4], [1, 37, 1.3], [-0.8, -36, 1.6]]) for (let i = 0; i < 4; i++) blob(damp, x + r.range(-0.6, 0.6) * R, z + r.range(-0.5, 0.5) * R, R * r.range(0.5, 0.95), 235, 0.6, 0.1);
    const px = [wear, moss, damp, shade].map((g) => g.getImageData(0, 0, N, N).data), out = this.plan.image.data, n = noiseField(256, 32, makeRng(3)), n2 = noiseField(256, 7, makeRng(8));
    for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const a = n[(y & 255) * 256 + (x & 255)] - 0.5, b = n2[((y >> 1) & 255) * 256 + ((x >> 1) & 255)] - 0.5, j = i * 4; out[j] = Math.max(0, Math.min(255, px[0][j] + a * 60 + b * 80)); out[j + 1] = Math.max(0, Math.min(255, px[1][j] * (0.75 + a * 1.6) + b * 50 - 8)); out[j + 2] = Math.max(0, Math.min(255, px[2][j] + b * 90 + a * 26)); out[j + 3] = px[3][j]; }
    this.plan.needsUpdate = true;
  }

  _gatherings() {
    const mk = (id, x, z, n = 4, rad = 0.8) => {
      const center = new THREE.Vector3(x, 0, z);
      const slots = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + 0.4;
        const p = new THREE.Vector3(x + Math.cos(a) * rad, 0, z + Math.sin(a) * rad);
        slots.push({ pos: p, yaw: Math.atan2(x - p.x, z - p.z), occupant: null });
      }
      this.gatherings.push({ id, center, slots, speaker: null, t: 0 });
    };
    const tv = this.buildings.find((b) => b.type === 'tavern');
    const tp = this._localPos(tv, 0.2, 3.6);
    mk('tavern', tp.x, tp.z, 5, 1.0);
    mk('heartS', 2.4, 5.6, 4); mk('heartN', -2.6, -5.4, 4);
    mk('west', -10.8, -3.0, 3); mk('east', 11.0, -3.4, 3);
    mk('market', 0.0, 10.6, 4, 0.9);
    // the winding: a ring around the Heartwell, everyone facing the core
    this.ritualSlots = [];
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + 0.06, r = 5.9 + (i % 2) * 0.7;
      const p = new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
      this.ritualSlots.push({ pos: p, yaw: Math.atan2(-p.x, -p.z), occupant: null });
    }
  }

  addStation({ id, kind, group, x, z, yaw, seatY }) {
    const pos = new THREE.Vector3(x, 0, z);
    const fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    // seats are approached from the front: sitDown starts with the hips 0.19 H forward
    const approach = kind === 'seat' ? pos.clone().addScaledVector(fwd, 0.36) : pos.clone();
    const s = { id, kind, group, pos, yaw, seatY, approach, occupant: null };
    this.stations.push(s);
    return s;
  }

  /* ------------------------------------------------------------ walkable + collision */

  /** The height map that answers for this side of the canal (move/field.js). */
  fieldAt(x, z) { if (x > 500) return this.roomAt(x, z)?.field || this.field; return x < SHORE - 1.6 && x > -500 && this.quarter?.field ? this.quarter.field : this.field; }
  /** The room a point is in, or null outdoors. Everything below hands over to it. */
  roomAt(x, z) { return x > 500 ? this.rooms.find((r) => Math.abs(z - r.o.z) < 100) || null : null; }
  /** Whatever answers for this point: a room, or the district itself. */
  space(p) { return this.roomAt(p.x, p.z) || this; }

  /** Ground for the animator: flat streets and plaza, and the levels of the Low Water. */
  ground(x = 0, z = 0) { return this.quarter.has(x) ? this.quarter.ground(x, z) : FLAT; }
  /** How high one stands at a point. */
  floor(x, z) { return this.quarter.has(x) ? this.quarter.floor(x, z) : 0; }
  /** Whose lamps light this place (sky.js). */
  lit(p) { const Q = this.quarter; return Q.has(p.x + 6) ? (Q.asWorld ||= { heart: this.heart, poolMat: this.poolMat, lamps: Q.lamps.map((l) => l.light), away: true }) : this; }

  inWalkable(x, z, pad = 0) {
    const room = this.roomAt(x, z); if (room) return room.inWalkable(x, z, pad);
    if (this.quarter?.has(x)) return this.quarter.inWalkable(x, z, pad);
    if (Math.hypot(x, z) < PLAZA_R - pad) return true;
    for (const a of STREET_ANGLES) {
      const c = Math.cos(a), s = Math.sin(a);
      const along = x * c + z * s, lat = -x * s + z * c;
      if (along > 12 && (along < STREET_END - pad || (c < -0.9 && x > SHORE - 0.01)) && Math.abs(lat) < STREET_HALF - pad) return true;
    }
    return false;
  }

  /** Push a circle (x,z,radius) out of obstacles and back into the walkable area. Mutates v. */
  resolve(v, radius = 0.28, ignoreBench = false) {
    const room = this.roomAt(v.x, v.z); if (room) return room.resolve(v, radius, ignoreBench);
    if (this.quarter?.has(v.x)) return this.quarter.resolve(v, radius, ignoreBench);
    for (let it = 0; it < 2; it++) {
      for (const o of this.obstacles) {
        if (ignoreBench && o.bench) continue;
        const dx = v.x - o.x, dz = v.z - o.z, d = Math.hypot(dx, dz), R = o.r + radius;
        if (d < R && d > 1e-6) { v.x = o.x + (dx / d) * R; v.z = o.z + (dz / d) * R; }
      }
      if (!this.inWalkable(v.x, v.z, radius)) {
        // nearest point of the plaza disc or a street
        let best = null, bd = Infinity;
        const r = Math.hypot(v.x, v.z), R = PLAZA_R - radius;
        if (r > 0) { const p = { x: (v.x / r) * R, z: (v.z / r) * R }; const d = Math.hypot(p.x - v.x, p.z - v.z); if (d < bd) { bd = d; best = p; } }
        for (const a of STREET_ANGLES) {
          const c = Math.cos(a), s = Math.sin(a);
          let along = v.x * c + v.z * s, lat = -v.x * s + v.z * c;
          along = Math.min(STREET_END - radius, Math.max(12, along)); lat = Math.max(-(STREET_HALF - radius), Math.min(STREET_HALF - radius, lat));
          const p = { x: along * c - lat * s, z: along * s + lat * c };
          if (!this.inWalkable(p.x, p.z, radius - 0.01)) continue;
          const d = Math.hypot(p.x - v.x, p.z - v.z); if (d < bd) { bd = d; best = p; }
        }
        if (best) { v.x = best.x; v.z = best.z; }
      }
    }
    return v;
  }

  /** Is the straight segment clear of obstacles (inflated) and inside the walkable area? */
  los(a, b, inflate = 0.35) {
    const room = this.roomAt(a.x, a.z); if (room !== this.roomAt(b.x, b.z)) return false; if (room) return room.los(a, b, inflate);
    const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz, Q = this.quarter, qa = Q?.has(a.x), qb = Q?.has(b.x);
    for (const o of qa && qb ? Q.obstacles : qa || qb ? [...this.obstacles, ...Q.obstacles] : this.obstacles) {
      const t = L2 > 0 ? Math.max(0, Math.min(1, ((o.x - a.x) * dx + (o.z - a.z) * dz) / L2)) : 0;
      const cx = a.x + dx * t - o.x, cz = a.z + dz * t - o.z;
      // (someone already standing close by a thing can still walk away from it)
      if (cx * cx + cz * cz < (o.r + inflate) ** 2 && !(t === 0 && cx * cx + cz * cz > (o.r + 0.2) ** 2)) return false;
    }
    const n = Math.ceil(Math.sqrt(L2) / (qa || qb ? 0.3 : 0.8));
    for (let i = 1; i < n; i++) if (!this.inWalkable(a.x + (dx * i) / n, a.z + (dz * i) / n, 0.2)) return false;
    return true;
  }

  /* ------------------------------------------------------------ navigation */

  _buildNav() {
    const nodes = [];
    const add = (x, z, tag) => { nodes.push({ p: new THREE.Vector3(x, 0, z), tag, e: [] }); return nodes.length - 1; };
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; add(Math.cos(a) * 5.4, Math.sin(a) * 5.4, 'ring'); }
    for (let i = 0; i < 20; i++) { const a = ((i + 0.5) / 20) * Math.PI * 2; add(Math.cos(a) * 10.4, Math.sin(a) * 10.4, 'ring'); }
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; add(Math.cos(a) * 15.0, Math.sin(a) * 15.0, 'ring'); }
    // between the rings: behind the stalls, into the workshop yard, past the crates
    for (let i = 0; i < 28; i++) { const a = ((i + 0.5) / 28) * Math.PI * 2; add(Math.cos(a) * 12.4, Math.sin(a) * 12.4, 'ring'); }
    for (let i = 0; i < 40; i++) { const a = ((i + 0.5) / 40) * Math.PI * 2; add(Math.cos(a) * 16.9, Math.sin(a) * 16.9, 'ring'); }
    for (const a of STREET_ANGLES) for (let d = 19; d < STREET_END; d += 6) add(Math.cos(a) * d, Math.sin(a) * d, 'street');
    for (const dr of this.doors) dr.node = add(dr.outside.x, dr.outside.z, 'door');
    const over = this.quarter.waypoints(), Q = this.quarter; Q.setBridge(1); // paths are laid as if it were down; `los` and `_graph` know when it isn't
    // keep only nodes in open space
    this.nav = nodes.filter((n) => n.tag === 'door' || (this.inWalkable(n.p.x, n.p.z, 0.4) && this.obstacles.every((o) => Math.hypot(n.p.x - o.x, n.p.z - o.z) > o.r + 0.45)));
    for (const p of over) this.nav.push({ p, tag: 'low', e: [] });
    for (const dr of this.doors) { const i = this.nav.findIndex((n) => n.p.x === dr.outside.x && n.p.z === dr.outside.z); this.nav[i].p.copy(dr.outside); dr.node = i; }
    const N = this.nav;
    for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
      const d = N[i].p.distanceTo(N[j].p);
      if (d < 8.5 && this.los(N[i].p, N[j].p)) { N[i].e.push([j, d]); N[j].e.push([i, d]); }
    }
    Q.setBridge(0);
  }

  /**
   * Things have come or gone (rule/build/make.js, which has put them among the obstacles): the paths go round what stands there now, and
   * back where they were when it has gone. obs: what is new on the plaza; null: only the far side of the canal has changed.
   */
  relay(obs) {
    const N = this.nav, E = (this.nav0 ||= N.map((n) => n.e)), put = (this.put = obs || this.put || []), all = [...put, ...this.quarter.obstacles.filter((o) => o.rule)];
    N.length = E.length; N.forEach((n, i) => (n.e = E[i])); if (!all.length) return; const Q = this.quarter, down = Q.down; Q.setBridge(1);
    const cuts = (a, b, o) => { const dx = b.x - a.x, dz = b.z - a.z, L = dx * dx + dz * dz, t = L ? Math.max(0, Math.min(1, ((o.x - a.x) * dx + (o.z - a.z) * dz) / L)) : 0; return (a.x + dx * t - o.x) ** 2 + (a.z + dz * t - o.z) ** 2 < (o.r + 0.33) ** 2; };
    N.forEach((n, i) => { n.e = E[i].filter(([j]) => !all.some((o) => cuts(n.p, N[j].p, o))); });
    // corners of what has been put up, for the way round it
    const more = []; for (const o of all) for (let a = 0; a < 8; a++) { const x = o.x + Math.cos(a * 0.785) * (o.r + 0.62), z = o.z + Math.sin(a * 0.785) * (o.r + 0.62); if (more.some((p) => Math.hypot(p.x - x, p.z - z) < 1.3) || !this.inWalkable(x, z, 0.4) || [...this.obstacles, ...this.quarter.obstacles].some((q) => Math.hypot(q.x - x, q.z - z) < q.r + (q.rule || q.bench ? 0.45 : 0.85))) continue; more.push(new THREE.Vector3(x, this.floor(x, z), z)); }
    for (const p of more) { const i = N.length, n = { p, tag: 'round', e: [] }; for (let j = 0; j < i; j++) { const d = N[j].p.distanceTo(p); if (d < 6 && this.los(N[j].p, p)) { n.e.push([j, d]); N[j].e = [...N[j].e, [i, d]]; } } N.push(n); }
    Q.setBridge(down);
  }

  _nearestNode(p, W = this) {
    let best = -1, bd = Infinity;
    W.nav.forEach((n, i) => { const d = n.p.distanceTo(p); if (d < bd && W.los(p, n.p, 0.25)) { bd = d; best = i; } });
    if (best < 0) W.nav.forEach((n, i) => { const d = n.p.distanceTo(p); if (d < bd) { bd = d; best = i; } });
    return best;
  }

  /**
   * Path of points from a to b. Between a room and the plaza it goes through the door: the point with
   * a `portal` is where a walker is carried across to, and points with a `door` swing it open.
   */
  path(a, b) {
    const A = this.roomAt(a.x, a.z), B = this.roomAt(b.x, b.z);
    if (A === B) return A ? A.path(a, b) : this._graph(a, b);
    const out = [], P = (p, o) => out.push(Object.assign(p.clone(), o)); let at = a;
    if (A) { out.push(...A.path(a, A.inner)); P(A.porch, { door: A.door, portal: A.house.inside, yaw: A.house.yaw + Math.PI, open: A.house }); P(A.outside); at = A.outside; }
    if (B) { out.push(...this._graph(at, B.outside)); P(B.house.inside, { door: B.house, portal: B.porch, yaw: B.inYaw, open: B.door }); P(B.inner); out.push(...B.path(B.inner, b)); } else out.push(...this._graph(at, b));
    return out;
  }
  /** A* over the waypoints of W (the district, or a room), then string-pulled. */
  _graph(a, b, W = this) {
    if (W.los(a, b, 0.3)) return [b.clone()];
    const s = this._nearestNode(a, W), t = this._nearestNode(b, W), N = W.nav;
    const g = new Map([[s, 0]]), came = new Map(), open = new Set([s]);
    const h = (i) => N[i].p.distanceTo(N[t].p);
    while (open.size) {
      let cur = -1, bf = Infinity;
      for (const i of open) { const f = g.get(i) + h(i); if (f < bf) { bf = f; cur = i; } }
      if (cur === t) break;
      open.delete(cur);
      for (const [j, d] of N[cur].e) {
        const ng = g.get(cur) + d;
        if (ng < (g.get(j) ?? Infinity)) { g.set(j, ng); came.set(j, cur); open.add(j); }
      }
    }
    const pts = [b.clone()];
    let c = t;
    while (c !== undefined && c !== s) { pts.unshift(N[c].p.clone()); c = came.get(c); }
    pts.unshift(N[s].p.clone());
    // string pull
    const out = [];
    let from = a;
    let i = 0;
    while (i < pts.length) {
      let j = pts.length - 1;
      while (j > i && !W.los(from, pts[j], 0.3)) j--;
      out.push(pts[j]); from = pts[j]; i = j + 1;
    }
    return out;
  }

  /** A random open point on the plaza (for wandering). */
  randomPoint(rng, who) {
    if (who?.low) return this.quarter.randomPoint(rng);
    for (let k = 0; k < 40; k++) {
      const a = rng.next() * Math.PI * 2, r = 4.6 + rng.next() * 11;
      const p = new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
      if (this.inWalkable(p.x, p.z, 0.6) && this.obstacles.every((o) => Math.hypot(p.x - o.x, p.z - o.z) > o.r + 0.6) && !(this.still?.near(p) < (this.still.R < 0.05 ? 3.6 : 1.2))) return p; // (what is put down today is to be there this evening)
    }
    return new THREE.Vector3(0, 0, 6);
  }

  /* ------------------------------------------------------------ per frame */

  /**
   * reserve: Heartwell reserve 0..1; night: 0 day .. 1 night; hour: clock; day: 1..100; rain: 0..1.
   */
  update(dt, { reserve, night, hour, day = 1 + (1 - reserve) * 100, rain = 0 }) {
    this.time += dt;
    const h = this.heart;
    // the city ages a night at a time (never while you look), a little slower if the winder bought days
    if (day !== this._day || Math.abs(1 - reserve - this.age) > 0.02) { this._day = day; this.age = 1 - reserve; }
    shared.uTime.value = this.time; shared.uDecline.value = shared.uAge.value = this.age;
    shared.uWind.value = 0.75 + 0.35 * Math.sin(this.time * 0.13) + rain * 0.7;
    // on the last day the remaining glow drains with the last hundredth of the reserve
    const last = Math.min(1, reserve * 100), strength = 0.25 * last + 0.75 * reserve;
    // the core breathes; spin slows as the reserve drains
    const beat = 0.85 + 0.15 * Math.sin(this.time * (1.2 + reserve)) + (reserve < 0.25 && Math.random() < 0.02 ? -0.5 : 0);
    this.flare = this.flare || 0;
    this.mat.core.emissiveIntensity = (0.5 + 1.1 * strength) * beat * last + this.flare * 2.5;
    h.light.intensity = (8 + 60 * night) * strength * beat + this.flare * 40;
    this.glow[HEART] = (0.1 + 0.55 * strength) * (0.7 + 0.3 * beat) * last + this.flare; this.glow[30] = night * 1.1;
    if (this.winder.spin > 0) { this.winder.spin = Math.max(0, this.winder.spin - dt * 0.15); this.winder.wheel.rotation.x -= dt * 4 * Math.min(1, this.winder.spin * 3); }
    // failing machinery hesitates: the train sticks, then catches up
    const stick = reserve < 0.4 ? 1 - 0.85 * smooth(0.55, 0.9, Math.sin(this.time * 0.9) * Math.sin(this.time * 0.37 + 1)) * (1 - reserve / 0.4) : 1;
    this.movers.update(dt, { strength: strength * stick + this.flare * 3, town: reserve > 0.12 ? 0.3 + 0.7 * reserve : 0, hour, time: this.time });
    this._turn(h.needle, PI * 0.75 - reserve * PI * 1.5 + 0.006 * Math.sin(this.time * 7) * (1 - reserve));
    for (const l of h.levels) this._turn(l, 0, Math.max(0.004, reserve));
    this._near ||= [{ x: 0, z: 0, r: 2.6 }]; this._near[0].x = this.focus.x; this._near[0].z = this.focus.z;
    this.birds.update(Math.min(dt, 0.1), this.time, this._near, night, this.age);
    // lamps: on at dusk, dimmer and flickering as the reserve falls
    const lampOn = Math.max(night > 0.15 ? Math.min(1, (night - 0.15) * 3) : 0, rain * 0.6); // somebody lights them for the rain, too
    const flick = reserve < 0.3 ? (Math.random() < 0.04 ? 0.3 : 1) : 1;
    this.mat.bulb.emissiveIntensity = lampOn * (0.6 + 2.4 * strength) * flick;
    this.poolMat.opacity = lampOn * 0.55 * strength * flick; this.pools.visible = this.poolMat.opacity > 0.002;
    // individual lamps failing: a few seconds of stutter near their threshold, then dark
    this.lampsOut = 0;
    let dirty = false;
    for (let i = 0; i < this.lamps.length; i++) {
      const l = this.lamps[i];
      const margin = reserve - l.death;
      const lit = l.dark || l.off ? 0 : margin < 0 ? 0 : margin < 0.012 ? (Math.sin(this.time * 9 + l.phase * 7) > 0.3 ? 1 : 0.15) : 1;
      if (!lit && !l.dark && !l.off) this.lampsOut++; // (off: whoever holds the city wants it so, rule/; dark: waiting for the night watch and her pole, life/)
      if (lit !== l.lit) {
        l.lit = lit; dirty = true;
        this.bulbAttr.setX(i, lit === 1 ? 1 : lit > 0 ? 0.25 : 0); this.bulbAttr.needsUpdate = true;
        this.bulbs.setColorAt(i, lit === 1 ? BULB.on : lit > 0 ? BULB.dim : BULB.dead); this.bulbs.instanceColor.needsUpdate = true;
        for (let v = 0; v < this.poolVerts; v++) this.poolColors.setXYZ(i * this.poolVerts + v, lit, lit, lit);
      }
    }
    if (dirty) this.poolColors.needsUpdate = true;
    // windows: lit in the evening and early morning, dark in the small hours
    for (let i = 0; i < this.windows.length; i++) {
      const w = this.windows[i];
      let on = 0;
      if (w.type === 'home') on = (hour > 17.5 && hour < 23 + w.seed) || (hour > 5 && hour < 7 + w.seed) ? 1 : 0;
      else if (w.type === 'tavern') on = hour > 16 || hour < 1 ? 1 : 0;
      else if (w.type === 'watch') on = 1;
      else if (w.type === 'scenery') on = (hour > 18 && hour < 22 + w.seed * 2) ? 1 : 0;
      else on = hour > 7 && hour < 19 ? 0.6 : 0;
      const target = on * Math.max(night, rain * 0.45) * (0.5 + 0.9 * strength);
      this.glow[i] += (target - this.glow[i]) * Math.min(1, dt * 2);
    }
    this.glow[28] = 0.8 * night * (hour > 17 && hour < 23.5 ? 1 : 0.25) * (0.3 + 0.7 * reserve); // the rest of the city
    this.quarter.update(dt, { reserve, night, hour, day, rain });
    // doors swing toward their wanted state
    for (const d of this.doors) {
      if (d.hold > 0) { d.hold -= dt; if (d.hold <= 0) d.want = 0; }
      d.open += Math.sign(d.want - d.open) * Math.min(Math.abs(d.want - d.open), dt * 1.4);
      if (d.open === d.swung) continue;
      d.swung = d.open;
      d.hinge.rotation.y = -d.open * 1.15;
      d.knob.getWorldPosition(d.handle);
      d.mover.out.copy(d.hinge.matrixWorld);
    }
  }

  _turn(m, z, sy = 1) { Movers.turn(m, z, sy); }

  /* ------------------------------------------------------------ camera */

  /** How far a camera may go from a point along a unit direction before buildings, the Heartwell or the ground. */
  rayLimit(p, dx, dy, dz, max, margin = 0.3) {
    const room = this.roomAt(p.x, p.z); if (room) return room.rayLimit(p, dx, dy, dz, max, margin);
    let best = max;
    if (this.aloft && p.x < SHORE - 1.6) return this.quarter.field.ray(p, dx, dy, dz, best, margin);
    if (p.x < -36) best = this.quarter.rayLimit(p, dx, dy, dz, best, margin);
    if (p.x < -56) return best;
    if (dy < -1e-4 && !this.quarter.has(p.x)) best = Math.min(best, Math.max(0, (p.y - 0.3) / -dy));
    // the Heartwell: a stepped plinth, the drum, and the cage around the core
    for (const [r, h] of HEART_CYL) {
      const R = r + margin, top = h + margin, a = dx * dx + dz * dz, b = p.x * dx + p.z * dz, c = p.x * p.x + p.z * p.z - R * R;
      if (c <= 0) { if (p.y < top) best = 0; else if (dy < 0) { const t = (top - p.y) / dy, x = p.x + dx * t, z = p.z + dz * t; if (x * x + z * z < R * R) best = Math.min(best, t); } continue; }
      const disc = b * b - a * c;
      if (a < 1e-9 || disc <= 0 || b >= 0) continue;
      const t = (-b - Math.sqrt(disc)) / a, t2 = (-b + Math.sqrt(disc)) / a;
      if (t >= best) continue;
      if (p.y + dy * t < top) best = t;
      else if (dy < 0) { const tt = (top - p.y) / dy; if (tt < t2) best = Math.min(best, tt); }
    }
    if (p.y > 38 && this.regulator) return this.regulator.ray(p, dx, dz, best);
    return this.field.ray(p, dx, dy, dz, best, margin); // houses, by what is drawn of them: over a roof is free, through one isn't
  }

  /**
   * Fade whatever crowds the lens or stands between it and the player. cam and focus are
   * points; snap skips the easing (camera cuts).
   */
  updateFades(dt, cam, focus, snap = false) {
    const dx = (focus.x - cam.x) * 0.94, dy = (focus.y - cam.y) * 0.94, dz = (focus.z - cam.z) * 0.94;
    const len = Math.hypot(dx, dz), out = 1 - Math.exp(-dt * 11), back = 1 - Math.exp(-dt * 4.5);
    let active = !!this.nearLens?.(cam, focus);
    this.focus.copy(focus); lens.uEye.value.set(cam.x, cam.y, cam.z, 1); lens.uWho.value.copy(focus);
    for (let i = 1; i < this.props.length; i++) {
      const p = this.props[i];
      let want = 1;
      if (Math.hypot(p.x - cam.x, p.z - cam.z) < len + p.reach + 2.5) {
        for (const c of p.caps) {
          const big = Math.min(c.r, 1.2);
          const near = segDist(cam.x, cam.y, cam.z, 0, 0, 0, c) - c.r;
          const line = segDist(cam.x, cam.y, cam.z, dx, dy, dz, c) - c.r;
          // the more central in the view, and the bigger, the sooner it goes
          const mx = c.ax + c.ex * 0.5 - cam.x, mz = c.az + c.ez * 0.5 - cam.z, ml = Math.hypot(mx, mz) || 1;
          const mid = len > 0.01 ? smooth(0.72, 0.93, (mx * dx + mz * dz) / (ml * len)) : 0;
          let f = smooth(0.7 + big * 0.5 + mid * (0.25 + big * 0.7), 1.45 + big * 1.6 + mid * (0.3 + big * 0.5), near);
          f = Math.min(f, smooth(0.08, 0.5, line));
          if (p.thin && near > 2.6) f = Math.max(f, 0.5); // half of a thin thing (a post, a bench) stays; close to the lens it would be a grey bar down the picture, so there it goes
          if (f < want) want = f;
        }
      }
      // Rest only on whole numbers of samples (half, a quarter ...): anything between them shows as a grain that stays
      // for as long as the camera stands still. A little reluctance keeps it from hopping between two of them.
      if (p.over) { let near = 99; for (const c of p.caps) near = Math.min(near, segDist(cam.x, cam.y, cam.z, 0, 0, 0, c), segDist(cam.x, cam.y, cam.z, dx, dy, dz, c) + 0.8); const f = this.clear ? 3.4 : this.aloft ? 2.2 : 0.9; want = smooth(f, f * 1.53, near); }
      const L = this.fadeLevels; if (want > 0 && want < 1) { if (p.aim === undefined || Math.abs(want - p.aim) > 0.68 / L) p.aim = Math.round(want * L) / L; want = p.aim; } else p.aim = want;
      if (want !== p.fade) {
        p.fade = snap ? want : p.fade + (want - p.fade) * (want < p.fade ? out : back);
        if (Math.abs(p.fade - want) < 0.004) p.fade = want;
        this.fades[i] = p.fade;
      }
      if (p.fade < 1) active = true;
    }
    for (let i = 0; i < this.lamps.length; i++) {
      const f = this.fades[this.lamps[i].prop];
      if (this.bulbAttr.getY(i) !== f) { this.bulbAttr.setY(i, f); this.bulbAttr.needsUpdate = true; }
    }
    // the dithering shader is only used while something is fading (discard costs early depth tests)
    if (active !== this._fading) { this._fading = active; for (const m of this.fadeMeshes) m.material = active ? this.mat.plainFade : this.mat.plain; }
    this.quarter?.updateFades(dt, cam, focus, snap);
  }
}
