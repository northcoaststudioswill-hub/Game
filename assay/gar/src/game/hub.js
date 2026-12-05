// The hub: a clerk's room in the fourth ring of the Sun Spire, nine years after the furnace, the night
// before the Stair. Kael is Edric Sorrel, Clerk of the Count, in gloves, with the book open on the desk.
// A run is a memory: he opens the ledger and is back in the Assay.
//
// Canon: the name, the post, the gloves and the book (a line per person below; a struck line means a
// furnace). The room itself, its furniture and his dress are PROVISIONAL: canon does not describe them.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildCharacter } from '../char/builder.js';
import { CLERK } from '../char/defs.js';
import { Animator } from '../anim/animator.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; return b; };
const cyl = (r0, r1, h, m, x = 0, y = 0, z = 0, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); c.position.set(x, y, z); c.castShadow = true; c.receiveShadow = true; return c; };

// The window: night over the lower rings. Painted, not lit.
function nightTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 512); sky.addColorStop(0, '#0a1024'); sky.addColorStop(0.55, '#1c2a4a'); sky.addColorStop(0.8, '#3a3f5c'); sky.addColorStop(1, '#5a4a52');
  g.fillStyle = sky; g.fillRect(0, 0, 256, 512);
  let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 90; i++) { const y = rnd() * 330; g.fillStyle = `rgba(230,236,255,${0.25 + rnd() * 0.6})`; g.fillRect(rnd() * 256, y, 1.4, 1.4); }
  // the rings below: tiers of lamps going down into haze
  for (let tier = 0; tier < 5; tier++) {
    const y = 380 + tier * 26;
    g.fillStyle = `rgba(20,22,34,${0.85 - tier * 0.1})`; g.fillRect(0, y, 256, 30);
    for (let i = 0; i < 46; i++) { if (rnd() < 0.45) continue; g.fillStyle = `rgba(255,${190 + Math.floor(rnd() * 40)},${110 + Math.floor(rnd() * 50)},${0.35 + rnd() * 0.55})`; g.fillRect(i * 5.6 + rnd() * 3, y + 6 + rnd() * 14, 2, 2.4); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// A page of the Count: ruled lines of names and two columns of figures. Illegible on purpose.
function pageTexture(seed) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 360; const g = c.getContext('2d');
  g.fillStyle = '#e8dfc6'; g.fillRect(0, 0, 256, 360);
  let s = seed; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  g.strokeStyle = 'rgba(120,96,60,.35)'; g.lineWidth = 1;
  for (let y = 26; y < 350; y += 13) { g.beginPath(); g.moveTo(14, y + 4); g.lineTo(242, y + 4); g.stroke(); }
  g.strokeStyle = 'rgba(150,60,40,.4)'; for (const x of [150, 196]) { g.beginPath(); g.moveTo(x, 16); g.lineTo(x, 350); g.stroke(); }
  g.fillStyle = 'rgba(34,28,22,.85)';
  for (let y = 26; y < 350; y += 13) {
    let x = 18; const words = 2 + Math.floor(rnd() * 2);
    for (let w = 0; w < words; w++) { const len = 14 + rnd() * 34; g.fillRect(x, y - 3, len, 1.6); x += len + 6; }
    g.fillRect(156, y - 3, 10 + rnd() * 22, 1.6); g.fillRect(202, y - 3, 8 + rnd() * 26, 1.6);
    if (rnd() < 0.07) { g.fillStyle = 'rgba(120,30,20,.8)'; g.fillRect(14, y - 2.4, 228, 1.3); g.fillStyle = 'rgba(34,28,22,.85)'; }   // a struck line
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function buildHub(renderer, opts = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0b0908');
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.035;
  const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.1, 60);

  const stone = std('#4b443d', { roughness: 0.9 }), plaster = std('#8d8272', { roughness: 0.95 }), wood = std('#4a3222', { roughness: 0.7 }), dark = std('#2a1c14', { roughness: 0.6 });
  const brass = std('#b08a42', { roughness: 0.35, metalness: 0.9 }), paper = std('#e8dfc6', { roughness: 0.9 });
  const room = new THREE.Group(); scene.add(room);
  // floor: flagstones, and a worn rug where he stands
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), stone); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; room.add(floor);
  for (let i = -4; i <= 4; i++) { room.add(box(9, 0.004, 0.012, dark, 0, 0.002, i * 0.9 + 0.2)); room.add(box(0.012, 0.004, 9, dark, i * 0.9 + 0.35, 0.002, 0)); }
  room.add(box(1.5, 0.012, 1.1, std('#5a2f38', { roughness: 1 }), 0, 0.006, 0.15));
  // back wall with the tall window, left wall with the shelves
  const zB = -2.3, wW = 0.95, wH = 2.5, wX = -0.95, wY = 0.75;
  room.add(box(9, 0.75, 0.3, plaster, 0, 0.375, zB));                                                    // under the window and along
  room.add(box(9, 3, 0.3, plaster, 0, wY + wH + 1.5, zB));
  room.add(box(4.5 + wX - wW / 2, wH, 0.3, plaster, (-4.5 + wX - wW / 2) / 2, wY + wH / 2, zB));
  room.add(box(4.5 - wX - wW / 2, wH, 0.3, plaster, (4.5 + wX + wW / 2) / 2, wY + wH / 2, zB));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(wW, wH), new THREE.MeshBasicMaterial({ map: nightTexture(), toneMapped: false })); glass.position.set(wX, wY + wH / 2, zB - 0.05); room.add(glass);
  room.add(box(0.035, wH, 0.05, dark, wX, wY + wH / 2, zB + 0.1));
  for (const y of [0.33, 0.66]) room.add(box(wW, 0.035, 0.05, dark, wX, wY + wH * y, zB + 0.1));
  room.add(box(wW + 0.2, 0.06, 0.42, stone, wX, wY - 0.03, zB + 0.06));                                   // the sill
  room.add(box(0.3, 5, 9, plaster, -2.6, 2.5, 0));
  // shelves of ledgers down the side wall: the Count is many books
  const shelves = new THREE.Group(); shelves.rotation.y = Math.PI / 2; shelves.position.set(-0.3, 0, 0.1); scene.add(shelves);
  const leathers = ['#4a2f22', '#3a2a24', '#5a3a26', '#2f2a2c', '#4b3a2a', '#3f2f3a'];
  let s = 11; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  { const room = shelves;
  for (let row = 0; row < 4; row++) {
    const y = 0.55 + row * 0.52;
    room.add(box(2.3, 0.035, 0.3, wood, 1.15, y, zB + 0.3));
    let x = 0.06;
    while (x < 2.2) {
      const w = 0.035 + rnd() * 0.04, h = 0.3 + rnd() * 0.14, lean = rnd() < 0.08 ? 0.18 : 0;
      if (rnd() < 0.1) { x += 0.08 + rnd() * 0.1; continue; }
      const b = box(w, h, 0.2 + rnd() * 0.04, std(leathers[Math.floor(rnd() * leathers.length)], { roughness: 0.75 }), x + w / 2, y + 0.018 + h / 2, zB + 0.3); b.rotation.z = lean; room.add(b);
      if (rnd() < 0.5) room.add(box(w + 0.002, 0.012, 0.005, brass, x + w / 2, y + 0.018 + h * 0.78, zB + 0.41));
      x += w + 0.004;
    }
  }
  room.add(box(0.05, 2.2, 0.3, wood, 0.02, 1.3, zB + 0.3)); room.add(box(0.05, 2.2, 0.3, wood, 2.28, 1.3, zB + 0.3)); }
  // the standing desk: a clerk's slope, the book open on it
  const desk = new THREE.Group(); desk.position.set(0, 0, 0.52); room.add(desk);
  for (const [x, z] of [[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]]) desk.add(box(0.05, 1.08, 0.05, wood, x, 0.54, z));
  desk.add(box(0.86, 0.04, 0.05, wood, 0, 0.3, 0.2)); desk.add(box(0.05, 0.04, 0.4, wood, -0.4, 0.3, 0)); desk.add(box(0.05, 0.04, 0.4, wood, 0.4, 0.3, 0));
  const top = new THREE.Group(); top.position.set(0, 1.115, 0); top.rotation.x = -0.2; desk.add(top);
  top.add(box(0.98, 0.035, 0.58, wood, 0, 0, 0)); top.add(box(0.98, 0.03, 0.03, dark, 0, 0.03, -0.275));   // the ledge that stops the book
  const book = new THREE.Group(); book.position.set(-0.04, 0.02, -0.02); top.add(book);
  book.add(box(0.62, 0.02, 0.4, std('#3a2318', { roughness: 0.6 }), 0, 0.01, 0));
  book.add(box(0.29, 0.03, 0.37, paper, -0.152, 0.034, 0)); book.add(box(0.29, 0.03, 0.37, paper, 0.152, 0.034, 0));
  for (const [x, seed] of [[-0.152, 3], [0.152, 9]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.36), new THREE.MeshStandardMaterial({ map: pageTexture(seed), roughness: 0.92 })); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.0495, 0); p.receiveShadow = true; book.add(p); }
  book.add(box(0.012, 0.004, 0.44, std('#7a2a22'), 0.02, 0.052, 0.03));                                    // the ribbon
  top.add(cyl(0.026, 0.03, 0.045, std('#1a1a1c', { roughness: 0.3 }), 0.4, 0.04, -0.16)); top.add(cyl(0.012, 0.012, 0.012, std('#0c0c10', { roughness: 0.15 }), 0.4, 0.063, -0.16));   // inkwell
  // the lamp: brass, a glass chimney, one flame. The only warm thing in the room.
  room.add(cyl(0.05, 0.07, 1.0, wood, 0.74, 0.5, 0.62)); room.add(cyl(0.13, 0.13, 0.025, dark, 0.74, 1.0, 0.62)); room.add(cyl(0.12, 0.15, 0.03, wood, 0.74, 0.015, 0.62));
  const lamp = new THREE.Group(); lamp.position.set(0.74, 1.012, 0.62); room.add(lamp);
  lamp.add(cyl(0.05, 0.065, 0.03, brass, 0, 0.015, 0)); lamp.add(cyl(0.035, 0.045, 0.06, brass, 0, 0.06, 0)); lamp.add(cyl(0.012, 0.012, 0.03, brass, 0, 0.1, 0));
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.042, 0.17, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#fff3dc', transparent: true, opacity: 0.16, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false })); chimney.position.y = 0.19; lamp.add(chimney);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false })); flame.scale.set(1, 1.9, 1); flame.position.y = 0.135; lamp.add(flame);
  const glow = new THREE.PointLight('#ffad5c', 2.2, 7, 1.7); glow.position.set(0.74, 1.3, 0.62); scene.add(glow);
  // a stool nobody sits on, and the door behind the camera is never seen
  room.add(cyl(0.17, 0.17, 0.04, wood, -1.25, 0.62, 0.5)); for (let i = 0; i < 3; i++) { const a = i * 2.094; const l = cyl(0.018, 0.022, 0.62, wood, -1.25 + Math.cos(a) * 0.13, 0.31, 0.5 + Math.sin(a) * 0.13); room.add(l); }

  // light: the lamp from the front, night through the window from behind
  const moon = new THREE.DirectionalLight('#8ea6dc', 1.5); moon.position.set(-1.6, 3.2, -3.4); moon.target.position.set(0, 1.1, 0.2);
  if (opts.shadows !== false) { moon.castShadow = true; const c = moon.shadow.camera; c.left = c.bottom = -2.6; c.right = c.top = 2.6; c.near = 0.5; c.far = 12; moon.shadow.mapSize.set(opts.shadow ?? 1024, opts.shadow ?? 1024); moon.shadow.bias = -0.0003; moon.shadow.normalBias = 0.02; }
  scene.add(moon, moon.target);
  const key = new THREE.SpotLight('#ffb068', 16, 6, 0.9, 0.7, 1.6); key.position.set(0.86, 1.36, 0.86); key.target.position.set(0, 1.5, 0.05); scene.add(key, key.target);
  scene.add(new THREE.HemisphereLight('#2c3856', '#1c130d', 0.5));
  // dust in the lamplight
  const motes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: '#ffd9a8', size: 0.012, transparent: true, opacity: 0.5, depthWrite: false }));
  { const P = []; for (let i = 0; i < 70; i++) P.push(0.5 + (rnd() - 0.5) * 1.6, 0.9 + rnd() * 1.2, 0.5 + (rnd() - 0.5) * 1.4); motes.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); }
  scene.add(motes);

  // the clerk
  const c = buildCharacter(CLERK, { quality: opts.quality ?? 1 });
  c.root.position.set(0, 0, 0); c.root.rotation.y = 0; scene.add(c.root);
  const an = new Animator(c, { scene });
  an.rig.ground = () => 0;
  // standing at the slope: one gloved hand flat on the page, the other at the edge of the desk
  const n = (v) => { const l = Math.hypot(...v); return v.map(x => x / l); };
  an.guard = { ...an.guard,
    hips: [0, -0.02, 0.0], hipRot: [0, 0, 0], spine: [11, 4, 0], neck: [6, 0, 0], head: [8, -4, 0],
    R: { p: [-0.13, -0.17, 0.36], aim: n([0.3, -0.12, 0.95]), up: n([0, 0.95, 0.3]), pole: [-0.7, -0.6, -0.2] },
    L: { p: [0.25, -0.25, 0.3], aim: n([-0.25, -0.1, 0.96]), up: n([0, 0.95, 0.3]), pole: [0.7, -0.6, -0.2] },
    gripR: 0.15, gripL: 0.05,
    fR: { p: [-0.11, 0.086, 0.0], yaw: -10 }, fL: { p: [0.12, 0.086, 0.03], yaw: 10 } };
  an.pose = an.guard;
  const pageAt = new THREE.Vector3(-0.1, 1.16, 0.5), away = new THREE.Vector3(-0.95, 1.9, -2.4);
  an.look = pageAt.clone();

  // camera: a slow breath on a fixed frame; it leans in when the book is open
  const frames = { rest: [[1.5, 1.52, 2.55], [-0.12, 1.28, 0.2]], book: [[0.95, 1.6, 1.75], [-0.1, 1.3, 0.3]] };
  let lean = 0, want = 0, t = 0, glance = 6;
  return {
    scene, camera, clerk: c, anim: an,
    enter() { want = 0; an.replant(); },
    lean(v) { want = v ? 1 : 0; },
    resize() { camera.aspect = innerWidth / innerHeight; camera.fov = innerWidth / innerHeight < 1 ? 46 : 30; camera.updateProjectionMatrix(); },
    update(dt) {
      t += dt; lean += (want - lean) * Math.min(1, dt * 2.2);
      const e = lean * lean * (3 - 2 * lean), a = frames.rest, b = frames.book;
      const px = a[0][0] + (b[0][0] - a[0][0]) * e + Math.sin(t * 0.21) * 0.035, py = a[0][1] + (b[0][1] - a[0][1]) * e + Math.sin(t * 0.33) * 0.015, pz = a[0][2] + (b[0][2] - a[0][2]) * e;
      camera.position.set(px, py, pz);
      camera.lookAt(a[1][0] + (b[1][0] - a[1][0]) * e, a[1][1] + (b[1][1] - a[1][1]) * e, a[1][2] + (b[1][2] - a[1][2]) * e);
      // now and then he looks up from the page, at the window
      glance -= dt; if (glance < -2.6) glance = 7 + Math.random() * 9;
      an.look = (glance < 0 ? away : pageAt);
      an.update(dt);
      const f = 1 + Math.sin(t * 11) * 0.05 + Math.sin(t * 27.3) * 0.03 + Math.sin(t * 5.1) * 0.04;
      glow.intensity = 2.2 * f; key.intensity = 16 * f; flame.scale.y = 1.9 * (0.94 + (f - 1) * 1.5);
      const p = motes.geometry.attributes.position.array;
      for (let i = 0; i < p.length; i += 3) { p[i] += Math.sin(t * 0.4 + i) * dt * 0.01; p[i + 1] += dt * 0.012; if (p[i + 1] > 2.1) p[i + 1] = 0.9; }
      motes.geometry.attributes.position.needsUpdate = true;
    },
  };
}
