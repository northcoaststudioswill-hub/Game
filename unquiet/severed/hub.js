// UNQUIET: the Static's camp on the Saltreach, a place to walk around between runs.
// Local coordinates around the camp centre; north (negative z) is the salt arch back into Halcyon.
import * as THREE from './three.module.min.js';

export const HUB = {
  spawn: [0, 2.6],
  bounds: 7.2,
  fire: [0, 0],
  calder: [-1.55, -.55, .95],
  pell: [3.2, .55, 2.72],
  objs: [
    { id: 'calder', at: [-1.55, -.55], r: 1.5, verb: 'Talk', name: 'Calder', head: 2.1 },
    { id: 'pell', at: [3.2, .55], r: 1.5, verb: 'Workbench', name: 'Pell', head: 1.95 },
    { id: 'radio', at: [-3.7, 2.5], r: 1.3, verb: 'Listen', name: 'Saltwire on the radio', head: 1.3 },
    { id: 'board', at: [-3.9, -2.6], r: 1.4, verb: 'Map', name: 'The map of Halcyon', head: 2.3 },
    { id: 'gate', at: [0, -6.1], r: 1.7, verb: 'Enter', name: 'Halcyon', head: 3.4 }
  ]
};

export function buildCamp(c, C) {
  const g = new THREE.Group(), cols = [], m = {
    salt: c.surfMat(c.envU(), [.44, .42, .39]), stone: c.surfMat(c.envU(), [.42, .4, .37]), wood: c.surfMat(c.envU(), [.32, .22, .14]),
    cloth: c.surfMat(c.envU(), [.16, .42, .4]), rust: c.surfMat(c.envU(), [.5, .24, .13]), dark: c.surfMat(c.envU(), [.1, .1, .11]), metal: c.surfMat(c.envU(), [.36, .36, .34])
  };
  const put = (geo, mat, x, y, z, kind = 7, ry = 0) => { const o = new THREE.Mesh(c.attrs(geo, kind), mat); o.position.set(C.x + x, y, C.z + z); o.rotation.y = ry; o.renderOrder = -2; g.add(o); return o; };
  const solid = (x, z, r) => cols.push({ x: C.x + x, z: C.z + z, r });
  put(new THREE.BoxGeometry(17, 1, 17), m.salt, 0, -.5, 0);
  // a ring of salt-crusted stones, open to the north where the arch stands
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + .2; if (Math.abs(Math.sin(a) + 1) < .35) continue; const r = 7.6 + Math.sin(i * 3.1) * .3, h = .5 + Math.abs(Math.sin(i * 1.7)) * 1.1; put(new THREE.BoxGeometry(.7, h, .55), m.stone, Math.cos(a) * r, h / 2, Math.sin(a) * r, 7, -a); }
  // fire
  put(new THREE.CylinderGeometry(.55, .65, .16, 12), m.dark, 0, .08, 0, 2); solid(0, 0, .75);
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; put(new THREE.BoxGeometry(.7, .09, .09), m.wood, Math.cos(a) * .18, .2, Math.sin(a) * .18, 2, a); }
  const fire = new THREE.Mesh(new THREE.SphereGeometry(.24, 10, 8), c.basic(0xffa030, .9, true)); fire.position.set(C.x, .32, C.z); fire.renderOrder = 1; g.add(fire);
  // logs to sit on
  for (const [x, z, ry] of [[-1.9, .9, .5], [1.2, -1.7, 2.3], [1.4, 1.9, -.9]]) { put(new THREE.CylinderGeometry(.17, .17, 1.3, 8), m.wood, x, .17, z, 2, ry).rotation.z = Math.PI / 2; solid(x, z, .5); }
  // Pell's workbench: a table under an awning, wire spools, a vice
  // it stands behind Pell, so the awning never hides anyone from the camera
  put(new THREE.BoxGeometry(1.8, .9, .8), m.wood, 3.9, .45, -1.1, 2, -.4); solid(3.9, -1.1, .95);
  put(new THREE.BoxGeometry(2.3, .05, 1.4), m.cloth, 3.9, 2.1, -1.3, 2, -.4).rotation.x = -.15;
  for (const [x, z] of [[3, -1.8], [4.9, -1.2], [2.9, -.7], [4.7, -.3]]) put(new THREE.BoxGeometry(.07, 2.1, .07), m.wood, x, 1.05, z - .2, 2);
  for (let i = 0; i < 3; i++) put(new THREE.CylinderGeometry(.16, .16, .14, 12), m.rust, 3.4 + i * .38, 1, -1.2 - i * .1, 2).rotation.x = Math.PI / 2;
  put(new THREE.BoxGeometry(.25, .25, .18), m.metal, 4.5, 1.02, -.9, 5);
  // the radio: a crate, a set, a long antenna
  put(new THREE.BoxGeometry(.9, .7, .7), m.wood, -3.7, .35, 2.5, 2, .3); solid(-3.7, 2.5, .6);
  put(new THREE.BoxGeometry(.6, .38, .3), m.dark, -3.7, .89, 2.5, 5, .3);
  const ant = put(new THREE.CylinderGeometry(.012, .012, 1.6, 4), m.metal, -3.55, 1.85, 2.45, 5); ant.rotation.z = -.2;
  const led = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), c.basic(0x3fd6c8, 1, true)); led.position.set(C.x - 3.95, .95, C.z + 2.68); g.add(led);
  // the map board: planks on two posts, pinned with a hand-drawn Halcyon
  for (const s of [-1, 1]) put(new THREE.BoxGeometry(.1, 2.3, .1), m.wood, -3.9 + s * .75, 1.15, -2.6, 2, .5);
  const board = put(new THREE.BoxGeometry(1.7, 1.1, .06), m.wood, -3.9, 1.6, -2.6, 2, .5); solid(-3.9, -2.6, .7);
  const mapTex = (() => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160; const x = cv.getContext('2d');
    x.fillStyle = '#d9d0b8'; x.fillRect(0, 0, 256, 160); x.strokeStyle = '#3a2f24'; x.lineWidth = 3; x.strokeRect(20, 18, 216, 124);
    x.lineWidth = 2; x.beginPath(); x.moveTo(40, 130); x.lineTo(80, 100); x.lineTo(120, 110); x.lineTo(160, 70); x.lineTo(200, 40); x.stroke();
    for (const [px, py] of [[40, 130], [80, 100], [120, 110], [160, 70]]) { x.fillStyle = '#1e6f68'; x.beginPath(); x.arc(px, py, 6, 0, 6.3); x.fill(); }
    x.fillStyle = '#7a3cff'; x.beginPath(); x.arc(200, 40, 9, 0, 6.3); x.fill(); x.fillStyle = '#3a2f24'; x.font = 'bold 15px monospace'; x.fillText('HALCYON', 90, 34); return new THREE.CanvasTexture(cv); })();
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .94), new THREE.MeshBasicMaterial({ map: mapTex, transparent: true, opacity: .85 }));
  sheet.position.set(C.x - 3.9 + Math.sin(.5) * .04, 1.6, C.z - 2.6 + Math.cos(.5) * .04); sheet.rotation.y = .5; sheet.renderOrder = -1; g.add(sheet);
  // the salt arch: the way back into Halcyon
  for (const s of [-1, 1]) { put(new THREE.BoxGeometry(.8, 3.4, .8), m.stone, s * 1.5, 1.7, -6.6); solid(s * 1.5, -6.6, .6); }
  put(new THREE.BoxGeometry(4, .7, .9), m.stone, 0, 3.6, -6.6);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.2), c.basic(0x7a3cff, .35, true)); glow.position.set(C.x, 1.6, C.z - 6.65); glow.renderOrder = 1; g.add(glow);
  // tents
  for (const [x, z, ry, mat] of [[5.2, -3.4, .6, m.cloth], [-5.6, .2, -1.2, m.rust]]) { const t = put(new THREE.ConeGeometry(1.4, 1.9, 4), mat, x, .95, z, 2, ry); solid(x, z, 1.2); }
  return { g, fire, glow, led, cols };
}
