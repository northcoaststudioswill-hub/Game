// TAGS: after Tony Hawk's Underground 2, where you could leave your mark on the city as you skated it. Ten
// walls round Scrap City have a faint chalk outline on them: somebody measured up a spot and never came back.
// Roll past one with a combo going (a trick in it, within a few metres) and Kip sprays his tag there, in one
// pass, without stopping. The tag stays for good, so the city slowly fills up with his marks. Each one is
// worth a few bolts and a bump to the combo, and all ten together make a City Goal-sized bonus.
import * as THREE from 'three';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const REACH = 3.6;
const PAY = 15;
// p: a point on the wall's face, n: the direction the face looks (x, z)
export const TAGS = [
  { id: 'lockup', name: 'The Lockup', area: 'the lockup, south of the plaza', p: [-21, 2.2, 26], n: [0, 1] },
  { id: 'abutment', name: 'Bridge Abutment', area: 'under the canal bridge', p: [4, -2, -64], n: [1, 0] },
  { id: 'reservoir', name: 'Reservoir Wall', area: 'inside the Old Reservoir', p: [118, 1.5, -88], n: [0, 1] },
  { id: 'screen', name: 'Screen Footing', area: 'the Starlite Drive-In', p: [-80, 1.6, 123.4], n: [0, -1] },
  { id: 'boxcar', name: 'Boxcar', area: 'the rail yard', p: [73.8, 2.6, 116.9], n: [0, -1] },
  { id: 'galleria', name: 'Galleria Front', area: 'the Galleria doors', p: [-58, 2, -12], n: [1, 0] },
  { id: 'terrace', name: 'Terrace Wall', area: 'the canal terraces', p: [14, 1.5, -26], n: [0, 1] },
  { id: 'junkyard', name: 'Junkyard Fence', area: 'the junkyard fence, by the gate', p: [-6, 1.6, 42], n: [0, -1] },
  { id: 'canalend', name: 'Canal End', area: 'the east end of the dry canal', p: [90, -2, -64], n: [-1, 0] },
  { id: 'diner', name: 'Diner Side', area: 'the diner', p: [52, 1.8, 56], n: [-1, 0] },
];
const INKS = [['#ff4fa3', '#ffd23f'], ['#35d6e8', '#ff4fa3'], ['#ffd23f', '#35d6e8'], ['#8be08b', '#ff4fa3'], ['#ff8a3d', '#35d6e8']];

function outlineTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160;
  const g = c.getContext('2d');
  g.strokeStyle = 'rgba(240,240,230,0.75)'; g.lineWidth = 5; g.setLineDash([14, 10]);
  g.beginPath(); g.roundRect?.(12, 12, 232, 136, 26); if (!g.roundRect) g.rect(12, 12, 232, 136); g.stroke();
  g.setLineDash([]); g.fillStyle = 'rgba(240,240,230,0.55)'; g.font = '900 64px Bungee, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('?', 128, 84);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// Kip's tag: fat letters, an outline, a drip or two and Moxie's ball as the dot
function tagTex(k) {
  const [fill, edge] = INKS[k % INKS.length];
  const c = document.createElement('canvas'); c.width = 256; c.height = 160;
  const g = c.getContext('2d');
  g.translate(128, 82); g.rotate(-0.08 + (k % 3) * 0.05);
  g.font = '900 92px Bungee, Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = 22; g.strokeStyle = '#1a1030'; g.strokeText('KIP', -8, 0);
  g.lineWidth = 9; g.strokeStyle = edge; g.strokeText('KIP', -8, 0);
  g.fillStyle = fill; g.fillText('KIP', -8, 0);
  // drips
  g.fillStyle = fill;
  for (let i = 0; i < 3; i++) { const x = -70 + i * 55 + (k * 13) % 20, h = 14 + ((k + i) * 17) % 26; g.fillRect(x, 30, 5, h); g.beginPath(); g.arc(x + 2.5, 30 + h, 4, 0, Math.PI * 2); g.fill(); }
  // the dot: Moxie
  g.beginPath(); g.arc(98, -30, 15, 0, Math.PI * 2); g.fillStyle = '#35d6e8'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#1a1030'; g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class Tags {
  constructor(game) {
    this.g = game; this.list = TAGS; this.s = { done: {} };
    const geo = new THREE.PlaneGeometry(2.6, 1.625);
    const chalk = new THREE.MeshBasicMaterial({ map: outlineTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.chalk = chalk;
    this.spots = TAGS.map((q, k) => {
      const [x, y, z] = q.p, [nx, nz] = q.n;
      const m = new THREE.Mesh(geo, chalk);
      m.position.set(x + nx * 0.04, y, z + nz * 0.04); m.rotation.y = Math.atan2(nx, nz);
      m.renderOrder = 2; game.scene.add(m);
      const mat = new THREE.MeshBasicMaterial({ map: tagTex(k), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, color: new THREE.Color(1.15, 1.15, 1.15) });
      return { m, mat, at: V3(x + nx * 0.6, y, z + nz * 0.6), sprayT: 0 };
    });
  }
  get count() { return TAGS.filter((q) => this.s.done[q.id]).length; }
  get found() { return this.count; }
  get total() { return TAGS.length; }
  serialize() { return { done: { ...this.s.done } }; }
  load(s) {
    this.s = { done: { ...(s?.done || {}) } };
    this.spots.forEach((sp, k) => { const on = !!this.s.done[TAGS[k].id]; sp.m.material = on ? sp.mat : this.chalk; sp.mat.opacity = 1; sp.sprayT = 0; });
  }
  // a trick on the go near the wall: the combo has to be live with something in it
  ready() { const c = this.g.combo; return c.active && c.list.length > 0; }

  update(dt) {
    const g = this.g, P = g.player;
    // the spray fades in over half a second
    this.spots.forEach((sp) => { if (sp.sprayT > 0) { sp.sprayT = Math.max(0, sp.sprayT - dt); sp.mat.opacity = 1 - sp.sprayT / 0.5; } });
    if (g.cine?.on || g.dlg || g.state !== 'play' || P.state === 'bail' || !this.ready()) return;
    this.spots.forEach((sp, k) => {
      const q = TAGS[k]; if (this.s.done[q.id]) return;
      const d = Math.hypot(P.pos.x - sp.at.x, P.pos.z - sp.at.z);
      // in front of the face, not behind the wall
      const front = (P.pos.x - q.p[0]) * q.n[0] + (P.pos.z - q.p[2]) * q.n[1];
      if (d < REACH && front > -0.2 && Math.abs(P.pos.y + 0.6 - q.p[1]) < 3) this.spray(k);
    });
  }
  spray(k) {
    const g = this.g, q = TAGS[k], sp = this.spots[k];
    this.s.done[q.id] = 1;
    sp.m.material = sp.mat; sp.mat.opacity = 0; sp.sprayT = 0.5;
    g.fx?.burst?.(sp.m.position.clone(), [0xff4fa3, 0x35d6e8, 0xffd23f][k % 3], 18, 4);
    g.audio?.collect?.(8 + k); g.input?.rumble?.(0.15, 0.25, 80);
    g.combo?.add?.('Tag', 200, 0.4);
    g.addBolts?.(PAY, sp.m.position.clone());
    g.hud.toast(`Tagged: ${q.name} (+${PAY} bolts) · ${this.count}/${this.total}`, 'good');
    if (this.count === this.total) {
      g.addBolts?.(100, g.player.pos.clone()); g.celebrate?.();
      g.hud.toast('Every outline filled. Scrap City has KIP written all over it. +100 bolts', 'good');
    }
    g.save?.();
  }
  render() {
    const el = document.querySelector('#tagList'); if (!el) return;
    el.innerHTML = TAGS.map((q) => `<li class="${this.s.done[q.id] ? 'done' : ''}"><i>${this.s.done[q.id] ? '✔' : ''}</i><span>${q.name} <small>(${q.area})</small></span><b>${PAY}</b></li>`).join('');
    const c = document.querySelector('#tagCount'); if (c) c.textContent = `${this.count}/${this.total}`;
  }
  // QA: cast from the tag's point along its normal, both ways, and report the nearest surfaces
  probe(k) {
    const q = TAGS[k], o = V3(q.p[0] + q.n[0] * 3, q.p[1], q.p[2] + q.n[1] * 3), dir = V3(-q.n[0], 0, -q.n[1]);
    const rc = new THREE.Raycaster(o, dir, 0, 6);
    const skip = new Set(this.spots.map((s) => s.m));
    const meshes = []; this.g.scene.traverseVisible((o) => { if (o.isMesh && !o.isInstancedMesh && !skip.has(o)) meshes.push(o); });
    const hit = rc.intersectObjects(meshes, false)[0];
    return hit ? { d: +(hit.distance - 3).toFixed(2), name: hit.object.name || hit.object.type } : null;
  }
}
