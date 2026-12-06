// UNQUIET: the Static's camp on the Saltreach, a place to walk around between runs.
// Local coordinates around the camp centre; north (negative z) is the salt arch back into Halcyon.
import * as THREE from './three.module.min.js';
import { rock } from './rocks.js';

export const HUB = {
  spawn: [0, 2.6],
  bounds: 11.6,
  fire: [0, 0],
  calder: [-1.55, -.55, .95],
  pell: [3.2, .55, 2.72],
  sable: [8.3, -2.2, -1.2],
  kesh: [-8.6, -2.6],
  vesper: [7.6, 7.4],
  objs: [
    { id: 'calder', at: [-1.55, -.55], r: 1.5, verb: 'Talk', name: 'Calder', head: 2.1 },
    { id: 'pell', at: [3.2, .55], r: 1.5, verb: 'Workbench', name: 'Pell', head: 1.95 },
    { id: 'radio', at: [-3.7, 2.5], r: 1.3, verb: 'Listen', name: 'The radio', head: 1.3 },
    { id: 'board', at: [-3.9, -2.6], r: 1.4, verb: 'Camp projects', name: "The Static's board", head: 2.3 },
    { id: 'gear', at: [3.3, 3.9], r: 1.5, verb: 'Weapons, layers and coats', name: 'The gear case', head: 1.6 },
    { id: 'deck', at: [-5.7, 1.9], r: 1.1, verb: 'Play tapes', name: 'The tape deck', head: 1.2 },
    { id: 'shelf', at: [-3.3, 4.7], r: 1.3, verb: 'Look', name: 'The shelf of lost things', head: 1.6 },
    { id: 'dummy', at: [-.6, 5], r: 1.7, verb: 'Practice', name: 'A dummy in old glaze', head: 2, needs: 'dummy' },
    { id: 'sable', at: [8.3, -2.2], r: 1.6, verb: 'Talk and trade', name: 'Sable', head: 2.0 },
    { id: 'kesh', at: [-8.6, -2.6], r: 1.7, verb: 'Kneel', name: 'Kesh', head: 1.2 },
    { id: 'whet', at: [-6.2, -6.5], r: 1.3, verb: 'Whet the antlers', name: "Kesh's whetstone", head: 1.3 },
    { id: 'vesper', at: [7.6, 7.4], r: 2.6, verb: 'Look up', name: 'Vesper', head: 3.6, needs: 'vesper' },
    { id: 'tunnel', at: [3.6, -6.6], r: 1.2, verb: 'Choose where to start', name: "The Static's tunnel", head: 1.6, needs: 'tunnel' },
    { id: 'rules', at: [-3.4, -6.7], r: 1.2, verb: 'Read the rules', name: 'The Seven Rules', head: 2.1, needs: 'rules' },
    { id: 'perch', at: [8.2, -5.6], r: 1.3, verb: 'Look', name: 'The kite perch', head: 2.6, needs: 'perch' },
    { id: 'gate', at: [0, -6.1], r: 1.7, verb: 'Enter', name: 'Halcyon', head: 3.4 }
  ]
};

export function buildCamp(c, C) {
  const g = new THREE.Group(), cols = [], m = {
    salt: c.surfMat(c.envU(), [.44, .42, .39]), stone: c.surfMat(c.envU(), [.42, .4, .37]), wood: c.surfMat(c.envU(), [.32, .22, .14]),
    cloth: c.surfMat(c.envU(), [.16, .42, .4]), crystal: c.surfMat(c.envU(), [.95, .95, .97]), rug: c.surfMat(c.envU(), [.5, .2, .14]), canvas: c.surfMat(c.envU(), [.62, .56, .44]), rust: c.surfMat(c.envU(), [.5, .24, .13]), dark: c.surfMat(c.envU(), [.1, .1, .11]), metal: c.surfMat(c.envU(), [.36, .36, .34])
  };
  const put = (geo, mat, x, y, z, kind = 7, ry = 0) => { const o = new THREE.Mesh(c.attrs(geo, kind), mat); o.position.set(C.x + x, y, C.z + z); o.rotation.y = ry; o.renderOrder = -2; g.add(o); return o; };
  const solid = (x, z, r) => cols.push({ x: C.x + x, z: C.z + z, r });
  put(new THREE.BoxGeometry(90, 1, 90), m.salt, 0, -.5, 0, 12);
  // dunes of salt out on the flats, and far to the north the pale wall of Halcyon
  const far = c.surfMat(c.envU(), [.42, .41, .4]), farD = c.surfMat(c.envU(), [.3, .3, .32]), roof = c.surfMat(c.envU(), [.2, .17, .3]);
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + Math.sin(i * 7) * .2, r = 18 + Math.abs(Math.sin(i * 3.7)) * 9; const d = put(new THREE.SphereGeometry(1, 20, 10, 0, 6.283, 0, 1.57), m.salt, Math.cos(a) * r, -.1, Math.sin(a) * r, 12); d.scale.set(4 + Math.abs(Math.sin(i)) * 4, .7 + Math.abs(Math.cos(i * 2.3)) * 1.2, 2.5 + Math.abs(Math.sin(i * 1.9)) * 3); }
  put(new THREE.BoxGeometry(80, 7, 2), far, -10, 3.3, -26, 16);
  for (let i = 0; i < 14; i++) { const x = -44 + i * 6.3, h = 9 + Math.abs(Math.sin(i * 2.1)) * 7; put(new THREE.CylinderGeometry(1.2, 1.4, h, 12), farD, x, h / 2, -26.5, 16); if (i % 3 === 0) put(new THREE.ConeGeometry(1.6, 3.4, 12), roof, x, h + 1.7, -26.5, 9); }
  // the Static's fence: posts strung with signal wire
  const wire = new THREE.LineBasicMaterial({ color: 0x3fd6c8, transparent: true, opacity: .55 });
  const posts = []; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + .1; if (Math.abs(Math.sin(a) + 1) < .28) { posts.push(null); continue; } const x = Math.cos(a) * 13.2, z = Math.sin(a) * 13.2, h = 1.1 + Math.sin(i * 5) * .15; put(new THREE.BoxGeometry(.1, h, .1), m.wood, x, h / 2, z, 10, a); posts.push([x, h, z]); }
  for (let i = 0; i < posts.length; i++) { const p = posts[i], q = posts[(i + 1) % posts.length]; if (!p || !q) continue;
    for (const dy of [0, -.35]) { const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push(new THREE.Vector3(C.x + p[0] + (q[0] - p[0]) * u, p[1] + dy - .12 + (q[1] - p[1]) * u - Math.sin(u * Math.PI) * .15, C.z + p[2] + (q[2] - p[2]) * u)); } g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wire)); } }
  // salt crystals growing out of the crust
  for (let i = 0; i < 26; i++) { const a = i * 2.39996, r = 5.5 + (i * 37 % 11) * .9; if (Math.abs(Math.cos(a)) < .2 && Math.sin(a) < 0) continue; const x = Math.cos(a) * r, z = Math.sin(a) * r;
    for (let k = 0; k < 3; k++) { const h = .2 + ((i + k) * 13 % 7) * .07, cr = put(new THREE.ConeGeometry(.06 + k * .02, h, 5), m.crystal, x + k * .09 - .09, h / 2, z + (k % 2) * .08, 6); cr.rotation.set((k - 1) * .3, 0, (k - 1) * .25); } }
  // a ring of salt-crusted stones, open to the north where the arch stands
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + .2; if (Math.abs(Math.sin(a) + 1) < .35) continue; const r = 12.2 + Math.sin(i * 3.1) * .3, h = .5 + Math.abs(Math.sin(i * 1.7)) * 1.1; put(rock(i), m.stone, Math.cos(a) * r, h * .3, Math.sin(a) * r, 7, -a).scale.set(.95, h * 1.3 * .95, .85); }
  // fire
  put(new THREE.CylinderGeometry(.55, .65, .16, 12), m.dark, 0, .08, 0, 2); solid(0, 0, .75);
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; put(new THREE.BoxGeometry(.7, .09, .09), m.wood, Math.cos(a) * .18, .2, Math.sin(a) * .18, 10, a); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; put(rock(i), m.stone, Math.cos(a) * .62, .07, Math.sin(a) * .62, 7, a).scale.set(.3, .22, .26); }
  const rug = put(new THREE.CylinderGeometry(1.1, 1.1, .02, 24), m.rug, -1.9, .02, 1.4, 3); rug.scale.set(1, 1, .7);
  const fire = new THREE.Mesh(new THREE.SphereGeometry(.24, 10, 8), c.basic(0xffa030, .9, true)); fire.position.set(C.x, .32, C.z); fire.renderOrder = 1; g.add(fire);
  // logs to sit on
  for (const [x, z, ry] of [[-1.9, .9, .5], [1.2, -1.7, 2.3], [1.4, 1.9, -.9]]) { put(new THREE.CylinderGeometry(.17, .17, 1.3, 10), m.wood, x, .17, z, 10, ry).rotation.z = Math.PI / 2; solid(x, z, .5); }
  // Pell's workbench: a table under an awning, wire spools, a vice
  // it stands behind Pell, so the awning never hides anyone from the camera
  put(new THREE.BoxGeometry(1.8, .9, .8), m.wood, 3.9, .45, -1.1, 10, -.4); solid(3.9, -1.1, .95);
  put(new THREE.BoxGeometry(2.3, .05, 1.4), m.cloth, 3.9, 2.1, -1.3, 14, -.4).rotation.x = -.15;
  for (const [x, z] of [[3, -1.8], [4.9, -1.2], [2.9, -.7], [4.7, -.3]]) put(new THREE.BoxGeometry(.07, 2.1, .07), m.wood, x, 1.05, z - .2, 10);
  for (let i = 0; i < 3; i++) put(new THREE.CylinderGeometry(.16, .16, .14, 12), m.rust, 3.4 + i * .38, 1, -1.2 - i * .1, 2).rotation.x = Math.PI / 2;
  put(new THREE.BoxGeometry(.25, .25, .18), m.metal, 4.5, 1.02, -.9, 5);
  // the radio: a crate, a set, a long antenna
  put(new THREE.BoxGeometry(.9, .7, .7), m.wood, -3.7, .35, 2.5, 10, .3); solid(-3.7, 2.5, .6);
  put(new THREE.BoxGeometry(.6, .38, .3), m.dark, -3.7, .89, 2.5, 5, .3);
  const ant = put(new THREE.CylinderGeometry(.012, .012, 1.6, 4), m.metal, -3.55, 1.85, 2.45, 5); ant.rotation.z = -.2;
  const led = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), c.basic(0x3fd6c8, 1, true)); led.position.set(C.x - 3.95, .95, C.z + 2.68); g.add(led);
  // the map board: planks on two posts, pinned with a hand-drawn Halcyon
  for (const s of [-1, 1]) put(new THREE.BoxGeometry(.1, 2.3, .1), m.wood, -3.9 + s * .75, 1.15, -2.6, 10, .5);
  const board = put(new THREE.BoxGeometry(1.7, 1.1, .06), m.wood, -3.9, 1.6, -2.6, 10, .5); solid(-3.9, -2.6, .7);
  const mapTex = (() => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160; const x = cv.getContext('2d');
    x.fillStyle = '#d9d0b8'; x.fillRect(0, 0, 256, 160); x.strokeStyle = '#3a2f24'; x.lineWidth = 3; x.strokeRect(20, 18, 216, 124);
    x.lineWidth = 2; x.beginPath(); x.moveTo(40, 130); x.lineTo(80, 100); x.lineTo(120, 110); x.lineTo(160, 70); x.lineTo(200, 40); x.stroke();
    for (const [px, py] of [[40, 130], [80, 100], [120, 110], [160, 70]]) { x.fillStyle = '#1e6f68'; x.beginPath(); x.arc(px, py, 6, 0, 6.3); x.fill(); }
    x.fillStyle = '#7a3cff'; x.beginPath(); x.arc(200, 40, 9, 0, 6.3); x.fill(); x.fillStyle = '#3a2f24'; x.font = 'bold 15px monospace'; x.fillText('HALCYON', 90, 34); return new THREE.CanvasTexture(cv); })();
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .94), new THREE.MeshBasicMaterial({ map: mapTex, transparent: true, opacity: .85 }));
  sheet.position.set(C.x - 3.9 + Math.sin(.5) * .04, 1.6, C.z - 2.6 + Math.cos(.5) * .04); sheet.rotation.y = .5; sheet.renderOrder = -1; g.add(sheet);
  // the salt arch: the way back into Halcyon
  for (const s of [-1, 1]) { put(new THREE.BoxGeometry(.8, 3.4, .8), m.salt, s * 1.5, 1.7, -6.6, 9); solid(s * 1.5, -6.6, .6); }
  put(new THREE.BoxGeometry(4, .7, .9), m.salt, 0, 3.6, -6.6, 9);
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) put(new THREE.ConeGeometry(.12, .5 + k * .15, 5), m.crystal, s * (1.5 + (k - 1.5) * .25), 3.4 + k * .1, -6.4 + (k % 2) * .3, 6).rotation.z = s * (.3 + k * .12);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.2), c.basic(0x7a3cff, .35, true)); glow.position.set(C.x, 1.6, C.z - 6.65); glow.renderOrder = 1; g.add(glow);
  // tents
  for (const [x, z, ry, mat] of [[5.2, -3.4, .6, m.canvas], [-5.6, .2, -1.2, m.rust], [6.0, 6.1, .2, m.canvas]]) { put(new THREE.ConeGeometry(1.4, 1.9, 4, 1, true), mat, x, .95, z, 2, ry); put(new THREE.CylinderGeometry(.03, .03, 2.3, 5), m.wood, x, 1.15, z, 10); solid(x, z, 1.2); }
  const lights = [], bulbM = c.basic(0xffd08a, .95, true), glowM = c.basic(0xffb050, .07, true);
  const strand = (a, b, n) => { const pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push(new THREE.Vector3(C.x + a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * .45, C.z + a[2] + (b[2] - a[2]) * u)); }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x1a1a1a })));
    for (let k = 1; k < n; k++) { const p = pts[Math.round(k / n * 16)], bl = new THREE.Mesh(new THREE.SphereGeometry(.045, 6, 5), bulbM.clone()), gl = new THREE.Mesh(new THREE.SphereGeometry(.11, 8, 6), glowM); bl.position.copy(p); gl.position.copy(p); bl.renderOrder = gl.renderOrder = 1; g.add(bl); g.add(gl); lights.push(bl); } };
  put(new THREE.CylinderGeometry(.05, .05, 2.6, 6), m.wood, -2.6, 1.3, -4.4, 10); put(new THREE.CylinderGeometry(.05, .05, 2.6, 6), m.wood, 2.4, 1.3, 4.8, 10);
  strand([5.2, 2.1, -3.4], [-2.6, 2.5, -4.4], 9); strand([-2.6, 2.5, -4.4], [-5.6, 2.1, .2], 6); strand([-5.6, 2.1, .2], [2.4, 2.5, 4.8], 10); strand([2.4, 2.5, 4.8], [4.6, 2.1, 4.4], 4);
  // an old crate and a water drum by the radio
  put(new THREE.BoxGeometry(.6, .7, .4), m.dark, -4.6, .35, 3.6, 5, .4); put(new THREE.BoxGeometry(.5, .5, .02), m.cloth, -4.47, .4, 3.78, 2, .4);
  put(new THREE.CylinderGeometry(.32, .32, .4, 16), m.rust, -2.9, .2, 3.7, 5); put(new THREE.CylinderGeometry(.3, .3, .02, 16), m.canvas, -2.9, .41, 3.7, 2);
  // camp projects, built with scrap from Halcyon. Hidden until the Static build them
  const proj = {}, grp = k => { const q = new THREE.Group(); q.visible = false; g.add(q); proj[k] = q; return q; };
  const putIn = (q, geo, mat, x, y, z, kind = 7, ry = 0) => { const o = put(geo, mat, x, y, z, kind, ry); g.remove(o); q.add(o); return o; };
  { // more lights: a second ring of bulbs strung over the fire, and lanterns at Pell's
    const q = grp('lights'), n0 = lights.length, kids0 = g.children.length;
    put(new THREE.CylinderGeometry(.05, .05, 2.8, 6), m.wood, 5.6, 1.4, 1.6, 10); put(new THREE.CylinderGeometry(.05, .05, 2.8, 6), m.wood, -5.2, 1.4, -2.2, 10);
    strand([5.6, 2.7, 1.6], [-5.2, 2.7, -2.2], 14); strand([5.6, 2.7, 1.6], [2.4, 2.5, 4.8], 6); strand([-5.2, 2.7, -2.2], [-2.6, 2.5, -4.4], 5);
    for (const o of g.children.slice(kids0)) { g.remove(o); q.add(o); } proj.lightBulbs = lights.slice(n0);
  }
  { // the Static's tunnel: a timber-framed hatch in the salt, dug under the north wall to come up past Orsolo's gate
    const q = grp('tunnel'), tx = 3.6, tz = -7.2;
    putIn(q, new THREE.BoxGeometry(1.5, .12, 1.1), m.dark, tx, .06, tz, 11); putIn(q, new THREE.BoxGeometry(1.2, .04, .8), c.surfMat(c.envU(), [.03, .03, .04]), tx, .13, tz, 11);
    for (const s of [-1, 1]) { putIn(q, new THREE.BoxGeometry(.12, 1.5, .12), m.wood, tx + s * .7, .75, tz - .5, 10); }
    putIn(q, new THREE.BoxGeometry(1.6, .14, .14), m.wood, tx, 1.5, tz - .5, 10);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), c.basic(0x3fd6c8, .95, true)); lamp.position.set(C.x + tx + .5, 1.36, C.z + tz - .5); q.add(lamp);
    for (let i = 0; i < 4; i++) putIn(q, new THREE.BoxGeometry(.5, .08, .2), m.wood, tx - .2 + (i % 2) * .4, .05 + i * .02, tz + .9 + i * .12, 10, i * .3);
  }
  { // the Seven Rules: a slab of grey Halcyon stone the Static dragged out, seven lines cut in it; the ones Ode lives by glow violet
    const q = grp('rules'), rx = -3.4, rz = -7.3, slab = new THREE.Group(); slab.position.set(C.x + rx, 0, C.z + rz); slab.rotation.y = .25; q.add(slab);
    const sm = c.surfMat(c.envU(), [.42, .41, .44]); const S = (geo, mat, x, y, z, kind = 7) => { const o = new THREE.Mesh(c.attrs(geo, kind), mat); o.position.set(x, y, z); slab.add(o); return o; };
    S(new THREE.BoxGeometry(1.3, .16, .5), sm, 0, .08, 0); S(new THREE.BoxGeometry(1, 1.7, .22), sm, 0, 1, 0); S(new THREE.CylinderGeometry(.5, .5, .22, 16, 1, false, 0, Math.PI), sm, 0, 1.85, 0).rotation.set(Math.PI / 2, 0, Math.PI / 2);
    proj.ruleLines = [];
    for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.62 - (i % 3) * .08, .035, .02), c.basic(0x3a3640, 1)); m.position.set(0, 1.7 - i * .2, .115); slab.add(m); proj.ruleLines.push(m); }
  }
  { // the kite perch: a tall pole with crossbars, where the kites that were let go come to rest, white and teal
    const q = grp('perch'), px = 8.2, pz = -6.4, bird = c.surfMat(c.envU(), [.6, .95, .9]);
    putIn(q, new THREE.CylinderGeometry(.07, .09, 3.2, 8), m.wood, px, 1.6, pz, 10);
    for (const [y, w] of [[2.4, 1.6], [3, 1.1]]) putIn(q, new THREE.BoxGeometry(w, .07, .07), m.wood, px, y, pz, 10);
    for (const [dx, y, ry] of [[-.6, 2.52, .4], [.5, 2.52, -.3], [-.3, 3.12, 2.8]]) {
      const b = new THREE.Group(); b.position.set(C.x + px + dx, y, C.z + pz); b.rotation.y = ry; q.add(b);
      const body = new THREE.Mesh(c.attrs(new THREE.SphereGeometry(.12, 10, 8), 2), bird); body.scale.set(.8, 1, 1.6); b.add(body);
      const head = new THREE.Mesh(c.attrs(new THREE.SphereGeometry(.07, 8, 6), 2), bird); head.position.set(0, .1, .16); b.add(head);
      for (const s of [-1, 1]) { const w = new THREE.Mesh(c.attrs(new THREE.BoxGeometry(.04, .14, .34), 2), bird); w.position.set(s * .1, .02, -.04); w.rotation.z = s * .25; b.add(w); }
      const eye = new THREE.Mesh(new THREE.SphereGeometry(.018, 6, 4), c.basic(0xffc070, 1)); eye.position.set(.04, .13, .21); b.add(eye);
    }
  }
  { // the practice dummy: a straw body in an old porcelain glaze, on a post
    const q = grp('dummy'), d = new THREE.Group(); d.position.set(C.x - .6, 0, C.z + 5); q.add(d); proj.dummyG = d;
    const P = (geo, mat, x, y, z, kind) => { const o = new THREE.Mesh(c.attrs(geo, kind), mat); o.position.set(x, y, z); d.add(o); return o; };
    P(new THREE.CylinderGeometry(.06, .06, 1.9, 6), m.wood, 0, .95, 0, 10); P(new THREE.CylinderGeometry(.28, .22, .8, 10), m.canvas, 0, 1.25, 0, 3);
    P(new THREE.SphereGeometry(.2, 12, 10), m.crystal, 0, 1.85, 0, 13); P(new THREE.BoxGeometry(1, .08, .08), m.wood, 0, 1.45, 0, 10);
    for (const sx of [-1, 1]) P(new THREE.SphereGeometry(.12, 10, 8), m.crystal, sx * .5, 1.45, 0, 13);
    putIn(q, new THREE.CylinderGeometry(.45, .5, .1, 12), m.stone, -.6, .05, 5, 7);
  }
  { // the lamp platform: boards, two lamp posts and a painted backdrop
    const q = grp('stage');
    putIn(q, new THREE.BoxGeometry(2.4, .25, 1.5), m.wood, -4.4, .12, 4.7, 10, .4);
    putIn(q, new THREE.BoxGeometry(.55, .65, .35), m.dark, -5.1, .57, 4.6, 5, .4); putIn(q, new THREE.BoxGeometry(.45, .45, .02), m.cloth, -4.98, .6, 4.78, 2, .4);
    putIn(q, new THREE.CylinderGeometry(.015, .02, 1.4, 5), m.metal, -4.1, .95, 4.4, 5); putIn(q, new THREE.SphereGeometry(.05, 8, 6), m.dark, -4.1, 1.66, 4.4, 5);
    for (const s2 of [-1, 1]) putIn(q, new THREE.CylinderGeometry(.04, .04, 2.6, 6), m.wood, -4.4 + s2 * 1.1 * Math.cos(.4), 1.3, 5.4 - s2 * 1.1 * Math.sin(.4), 10);
    const bt = (() => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#121512'; x.fillRect(0, 0, 256, 128);
      x.strokeStyle = '#3fd6c8'; x.lineWidth = 6; x.beginPath(); x.moveTo(12, 64); for (let i = 0; i <= 40; i++) x.lineTo(12 + i * 5.8, 64 + Math.sin(i * .9) * (i > 8 && i < 32 ? 30 * Math.sin((i - 8) / 24 * Math.PI) : 3)); x.stroke();
      x.fillStyle = '#e6e0c8'; x.font = '900 34px Impact, sans-serif'; x.textAlign = 'center'; x.fillText('KEEP IT LIT', 128, 118); return new THREE.CanvasTexture(cv); })();
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), new THREE.MeshBasicMaterial({ map: bt, transparent: true, opacity: .92, side: THREE.DoubleSide })); bd.position.set(C.x - 4.4, 2.1, C.z + 5.4); bd.rotation.y = .4; bd.renderOrder = -1; q.add(bd);
    proj.stageCols = [[-4.4, 4.7, 1.2]];
  }
  { // a salt garden along the path to the arch: crystals that glow at night
    const q = grp('garden'); proj.gardenGlow = [];
    for (let i = 0; i < 10; i++) { const sx = i % 2 ? 1 : -1, z = -1.8 - Math.floor(i / 2) * .9, x = sx * (1.6 + (i * 7 % 3) * .2);
      for (let k = 0; k < 3; k++) { const h = .3 + ((i + k) % 3) * .15, cr = putIn(q, new THREE.ConeGeometry(.07, h, 5), m.crystal, x + k * .1 - .1, h / 2, z + (k % 2) * .1, 6); cr.rotation.set((k - 1) * .3, 0, (k - 1) * .25); }
      const gl = new THREE.Mesh(new THREE.SphereGeometry(.3, 8, 6), c.basic(0x3fd6c8, .12, true)); gl.position.set(C.x + x, .25, C.z + z); q.add(gl); proj.gardenGlow.push(gl); }
  }
  { // Pell's rack of spare gifts: parcels wrapped in fence wire
    const q = grp('rack');
    putIn(q, new THREE.BoxGeometry(1.2, .06, .5), m.wood, 5.5, .9, .9, 10, -.5); putIn(q, new THREE.BoxGeometry(1.2, .06, .5), m.wood, 5.5, .45, .9, 10, -.5);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) putIn(q, new THREE.BoxGeometry(.05, 1, .05), m.wood, 5.5 + x * .5, .5, .9 + z * .2, 10);
    for (let i = 0; i < 5; i++) putIn(q, new THREE.BoxGeometry(.22, .2, .22), i % 2 ? m.cloth : m.canvas, 5.1 + i * .2, 1.03 + (i % 2) * .02, .8 + (i % 3) * .08, 3, i);
    proj.rackCols = [[5.5, .9, .7]];
  }
  { // the gear case: an old lampbearer's kit case, lid up, the weapons hung inside and Ode's coats on a rail beside it
    const X = 3.3, Z = 4.1, R = -.7, at = (dx, dz) => [X + Math.cos(R) * dx + Math.sin(R) * dz, Z - Math.sin(R) * dx + Math.cos(R) * dz];
    let [x, z] = at(0, 0); put(new THREE.BoxGeometry(1.2, .75, .62), m.dark, x, .375, z, 5, R); solid(x, z, .75);
    [x, z] = at(0, -.38); const lid = put(new THREE.BoxGeometry(1.2, .7, .07), m.dark, x, 1.05, z, 5, R); lid.rotation.x = -.25;
    for (const sx of [-1, 1]) for (const sy of [0, 1]) { [x, z] = at(sx * .58, .3); put(new THREE.BoxGeometry(.1, .1, .1), m.metal, x, .06 + sy * .64, z, 5, R); }
    [x, z] = at(0, .32); put(new THREE.BoxGeometry(1.24, .05, .02), m.metal, x, .72, z, 5, R);
    [x, z] = at(-.25, -.3); const st = put(new THREE.CylinderGeometry(.018, .018, 1.4, 6), m.metal, x, 1.15, z, 5); st.rotation.z = .15;
    put(new THREE.SphereGeometry(.06, 8, 6), m.metal, x - .1, 1.86, z, 5);
    [x, z] = at(.3, -.3); const cy = put(new THREE.CylinderGeometry(.24, .24, .014, 20), c.surfMat(c.envU(), [.66, .5, .2]), x, 1.3, z, 5); cy.rotation.x = 1.2; cy.rotation.z = R;
    // the coat rail
    [x, z] = at(1.25, .1); for (const s2 of [-1, 1]) { const [px, pz] = at(1.25 + s2 * .45, .1); put(new THREE.BoxGeometry(.05, 1.6, .05), m.wood, px, .8, pz, 10); }
    const rail = put(new THREE.CylinderGeometry(.02, .02, .95, 6), m.metal, x, 1.55, z, 5); rail.rotation.z = Math.PI / 2; rail.rotation.y = R; solid(x, z, .45);
    proj.coats = []; for (let i = 0; i < 3; i++) { const [cx, cz] = at(1.0 + i * .25, .1); const ct = put(new THREE.BoxGeometry(.06, .85, .42), m.rust, cx, 1.1, cz, 2, R); proj.coats.push(ct); }
  }
  { // the tape deck: on a crate by the radio, with a stack of cassettes and an old practice pad
    put(new THREE.BoxGeometry(.7, .55, .6), m.wood, -5.7, .275, 1.9, 10, .4); solid(-5.7, 1.9, .5);
    put(new THREE.BoxGeometry(.56, .26, .2), m.dark, -5.7, .69, 1.9, 5, .4);
    for (const sx of [-1, 1]) { const sp = put(new THREE.CylinderGeometry(.08, .08, .03, 14), m.metal, -5.7 + Math.cos(.4) * sx * .17, .69, 1.9 - Math.sin(.4) * sx * .17 + .1, 5, .4); sp.rotation.x = Math.PI / 2; sp.rotation.z = .4; }
    for (let i = 0; i < 5; i++) put(new THREE.BoxGeometry(.2, .03, .13), i % 2 ? m.rust : m.cloth, -5.35, .57 + i * .035, 2.15, 3, .4 + i * .3);
    put(new THREE.CylinderGeometry(.22, .22, .06, 16), m.dark, -4.8, .45, 2.3, 5); put(new THREE.CylinderGeometry(.02, .02, .45, 5), m.metal, -4.8, .22, 2.3, 5);
    proj.deckLed = new THREE.Mesh(new THREE.SphereGeometry(.025, 6, 5), c.basic(0xe0473c, 1, true)); proj.deckLed.position.set(C.x - 5.9, .79, C.z + 1.85); g.add(proj.deckLed);
  }
  { // the shelf of lost things: planks on bricks, and whatever the Stilled were carrying
    for (const y of [.45, 1.0]) put(new THREE.BoxGeometry(1.6, .05, .4), m.wood, -3.3, y, 4.9, 10, -.25);
    for (const sx of [-1, 1]) for (const y of [.22, .72]) put(new THREE.BoxGeometry(.22, .45, .3), m.rust, -3.3 + sx * .68, y, 4.9 + sx * .17, 7, -.25);
    solid(-3.3, 4.9, .8); proj.lost = [];
    const brass = c.surfMat(c.envU(), [.66, .5, .2]), white = c.surfMat(c.envU(), [.86, .84, .79]), blue = c.surfMat(c.envU(), [.15, .25, .55]), red = c.surfMat(c.envU(), [.55, .1, .12]);
    const items = [
      [new THREE.CylinderGeometry(.025, .025, .32, 8), m.metal, [0, 0, 1.4]], [new THREE.BoxGeometry(.18, .01, .09), m.canvas, [-.3, 0, 0]],
      [new THREE.BoxGeometry(.14, .17, .05), blue, [0, 0, 0]], [new THREE.TorusGeometry(.04, .012, 6, 14), brass, [1.2, 0, 0]],
      [new THREE.TorusGeometry(.045, .008, 5, 12), m.metal, [0, 0, 0]], [new THREE.BoxGeometry(.05, .12, .015), brass, [0, 0, 0]],
      [new THREE.ConeGeometry(.05, .14, 6), red, [0, 0, 0]], [new THREE.CylinderGeometry(.015, .015, .38, 6), m.wood, [0, 0, 1.5]]];
    items.forEach(([geo, mat, rot], i) => {
      const row = i < 4 ? 1.0 : .45, k = i % 4, lx = -.55 + k * .37, x = -3.3 + Math.cos(-.25) * lx, z = 4.9 - Math.sin(-.25) * lx;
      const o = put(geo, mat, x, row + .1, z, 5); o.rotation.set(...rot); o.visible = false; proj.lost.push(o);
    });
  }
  { // Sable's post: a lean-to of tarps and drain grates, a map table, satchels on hooks, a covered lamp
    const sx = 9.4, sz = -2.8;
    put(new THREE.BoxGeometry(1.6, .8, .9), m.wood, sx, .4, sz, 10, -.5); solid(sx, sz, .9);
    put(new THREE.BoxGeometry(1.5, .02, .8), m.canvas, sx, .81, sz, 3, -.5);
    for (const [x, z] of [[-1, -.9], [1, -.9], [-1, .9], [1, .9]]) put(new THREE.BoxGeometry(.08, 2.3, .08), m.wood, sx + x, 1.15, sz + z, 10);
    const tarp = put(new THREE.BoxGeometry(2.4, .04, 2.2), c.surfMat(c.envU(), [.28, .22, .38]), sx, 2.3, sz, 14); tarp.rotation.x = .2;
    for (let i = 0; i < 3; i++) put(new THREE.BoxGeometry(.3, .35, .14), m.canvas, sx - .7 + i * .45, 1.5, sz - .95, 3);
    for (let i = 0; i < 4; i++) put(new THREE.BoxGeometry(.5, .04, .5), m.dark, sx + 1.4, .05 + i * .05, sz + .5, 11, i * .4);
    put(new THREE.BoxGeometry(.22, .3, .22), m.dark, sx - .5, .96, sz + .1, 5); const sl = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), c.basic(0xc9a8ff, .9, true)); sl.position.set(C.x + sx - .5, 1.0, C.z + sz + .22); g.add(sl);
  }
  { // Kesh's den: a hollow in a ring of salt boulders, crystals growing thick, a nest of wire and wool
    const kx = -9.6, kz = -3.4;
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; if (Math.cos(a) > .7) continue; const r = 1.7 + Math.sin(i * 2.3) * .2, h = .5 + Math.abs(Math.sin(i * 1.9)) * .9; const b = put(rock(i + 1), m.salt, kx + Math.cos(a) * r, h * .35, kz + Math.sin(a) * r, 12, a); b.scale.set(1, h, 1); solid(kx + Math.cos(a) * r, kz + Math.sin(a) * r, .55); }
    put(new THREE.TorusGeometry(.5, .16, 6, 16), c.surfMat(c.envU(), [.5, .46, .42]), kx, .12, kz, 3).rotation.x = Math.PI / 2;
    for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 1.1 + (i % 3) * .35, h = .3 + (i % 4) * .12; const cr = put(new THREE.ConeGeometry(.07, h, 5), m.crystal, kx + Math.cos(a) * r, h / 2, kz + Math.sin(a) * r, 6); cr.rotation.z = Math.sin(i) * .3; }
    const kg = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), c.basic(0x9ffcf2, .12, true)); kg.rotation.x = -Math.PI / 2; kg.position.set(C.x + kx, .03, C.z + kz); g.add(kg);
  }
  { // Kesh's whetstone: a slab of black stone carried back from the island past the strait, worn hollow in the middle, crystal dust glowing in the groove
    const wx = -6.2, wz = -6.5;
    const slab = put(new THREE.CylinderGeometry(.62, .7, .34, 7), m.dark, wx, .17, wz, 7, .3); slab.scale.set(1, 1, .62); solid(wx, wz, .55);
    const groove = new THREE.Mesh(new THREE.PlaneGeometry(.7, .09), c.basic(0x9ffcf2, .7, true)); groove.rotation.set(-Math.PI / 2, 0, .3); groove.position.set(C.x + wx, .35, C.z + wz); groove.renderOrder = 1; g.add(groove);
    put(new THREE.CylinderGeometry(.16, .12, .14, 10), m.stone, wx + .7, .07, wz + .25, 7);
    for (let i = 0; i < 5; i++) { const cr = put(new THREE.ConeGeometry(.04, .16 + i * .03, 5), m.crystal, wx - .5 + i * .2, .4, wz - .1 + (i % 2) * .12, 6); cr.rotation.z = 1.4; cr.rotation.y = i; }
  }
  { // Vesper's rock: a tall shelf of salt at the camp's edge, scored with claw marks
    const vx = 8.4, vz = 8.2;
    for (const [dx, dz, s, h] of [[0, 0, 1.6, 2.4], [1.1, .6, 1.1, 1.5], [-1, .8, 1, 1.1], [.4, -1, .9, 1.3]]) { const r = put(new THREE.DodecahedronGeometry(1, 0), m.salt, vx + dx, h * .45, vz + dz, 12, dx); r.scale.set(s, h, s); solid(vx + dx, vz + dz, s * .9); }
    for (let i = 0; i < 4; i++) { const cl = put(new THREE.BoxGeometry(.05, .9, .04), m.dark, vx - .9 + i * .14, 1.3, vz - 1.45, 5); cl.rotation.z = .4; }
    proj.vesperPos = [C.x + vx, 3.9, C.z + vz];
  }
  return { g, fire, glow, led, cols, lights, proj };
}
