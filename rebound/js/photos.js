// PHOTO SHOOTS: after the photo goals in Tony Hawk's Underground, where a photographer sets up and you have
// to land something worth printing in front of the lens. Pinch took the pictures for the dock company's
// newsletter, and three of the old tripods are still standing round the city. Walk up to one and press {grab}:
// a 40-second clock starts and a pink frame shows where the lens is pointing. Be in the air inside the frame
// with a trick going and the shutter fires. The game really renders the picture from the tripod's own camera,
// keeps a small copy, and pins it in the album (Pause → City Goals). The first shot at each tripod pays bolts;
// you can go back and take a better one any time.
//   · Over the Fountain (plaza): big air over the fountain, tripod on the south side.
//   · Bridge Drop (canal): down off the bridge deck into the dry canal, tripod on the canal floor.
//   · Boxcar Hop (rail yard): across the boxcar roofs, tripod up on the first boxcar's roof.
import * as THREE from 'three';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const TIME = 40;
const W = 320, H = 180;
export const SHOOTS = [
  { id: 'fountain', name: 'Over the Fountain', area: 'the plaza fountain', tripod: [-7.5, 17], zone: { x0: -3, x1: 3, y0: 2.2, y1: 30, z0: 1, z1: 7 }, how: 'Get big air over the fountain with a trick going' },
  { id: 'bridge', name: 'Bridge Drop', area: 'the canal bridge', tripod: [12, -70], zone: { x0: -8, x1: 8, y0: -3.2, y1: 1.5, z0: -77, z1: -63 }, how: 'Drop off the bridge into the canal with a trick going' },
  { id: 'boxcar', name: 'Boxcar Hop', area: 'the rail yard boxcars', tripod: [70.5, 118.5], zone: { x0: 76, x1: 79, y0: 4, y1: 30, z0: 117, z1: 120 }, how: 'Air off the boxcar roofs with a trick going' },
];
const PAY = 40;

function tripodModel() {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x2a2a33, roughness: 0.5, metalness: 0.6 });
  const body = new THREE.MeshStandardMaterial({ color: 0x1b1b22, roughness: 0.6 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xc8c8d0, roughness: 0.25, metalness: 0.9 });
  const leg = new THREE.CylinderGeometry(0.025, 0.03, 1.5, 5);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2, m = new THREE.Mesh(leg, metal);
    m.position.set(Math.sin(a) * 0.28, 0.72, Math.cos(a) * 0.28); m.rotation.set(Math.cos(a) * 0.22, 0, -Math.sin(a) * 0.22); g.add(m);
  }
  const head = new THREE.Group(); head.position.y = 1.5; g.add(head);
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.2), body); head.add(box);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.2, 10).rotateX(Math.PI / 2), chrome); lens.position.z = 0.18; head.add(lens);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.065, 10), new THREE.MeshBasicMaterial({ color: 0x223355 })); glass.position.z = 0.281; head.add(glass);
  const flash = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.06), new THREE.MeshBasicMaterial({ color: 0xfff6d0 })); flash.position.set(0.08, 0.17, 0.02); head.add(flash);
  // a little sign on a stalk, so the tripod reads from a distance
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.18), new THREE.MeshBasicMaterial({ color: 0xff4fa3, side: THREE.DoubleSide }));
  tag.position.set(0, 1.95, 0); g.add(tag);
  g.userData = { head, flash, tag };
  return g;
}

export class Photos {
  constructor(game) {
    this.g = game; this.list = SHOOTS;
    this.s = { done: {}, pics: {} };
    this.cur = null; this.time = 0; this.pending = null; this.flashT = 0; this.near = null;
    this.cam = new THREE.PerspectiveCamera(48, 16 / 9, 0.1, 400);
    this.canvas = document.createElement('canvas'); this.canvas.width = W; this.canvas.height = H;
    this.tripods = SHOOTS.map((q) => {
      const [x, z] = q.tripod, z0 = q.zone, cx = (z0.x0 + z0.x1) / 2, cz = (z0.z0 + z0.z1) / 2;
      const y = this.groundAt(x, z, Math.max(2, z0.y0 + 1));
      const m = tripodModel(); m.position.set(x, y, z);
      m.rotation.y = Math.atan2(cx - x, cz - z); // the lens faces the frame
      game.scene.add(m);
      // the frame: a pink outline of where the shot has to happen, shown while the clock runs
      const top = Math.min(z0.y1, z0.y0 + 4.5);
      const geo = new THREE.EdgesGeometry(new THREE.BoxGeometry(z0.x1 - z0.x0, top - z0.y0, z0.z1 - z0.z0));
      const frame = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xff4fa3, transparent: true, opacity: 0.85 }));
      frame.position.set(cx, (z0.y0 + top) / 2, cz); frame.visible = false; game.scene.add(frame);
      return { m, frame, lens: V3(x, y + 1.55, z), aim: V3(cx, (z0.y0 + top) / 2, cz) };
    });
  }
  groundAt(x, z, yMax) {
    const w = this.g.world, out = { normal: V3(0, 1, 0) };
    try { const r = w.ground(x, z, yMax, out); return Number.isFinite(r?.y) ? r.y : (Number.isFinite(r) ? r : 0); } catch (_) { return 0; }
  }
  get count() { return SHOOTS.filter((q) => this.s.done[q.id]).length; }
  get found() { return this.count; }
  get total() { return SHOOTS.length; }
  serialize() { return { done: { ...this.s.done }, pics: { ...this.s.pics } }; }
  load(s) { this.s = { done: { ...(s?.done || {}) }, pics: { ...(s?.pics || {}) } }; this.stop(false); }

  start(i) {
    const g = this.g, q = SHOOTS[i];
    if (document.body.classList.contains('chal-on')) { g.hud.toast('Finish what you\'re doing first: the clock is already running.'); return; }
    this.cur = i; this.time = TIME;
    this.tripods[i].frame.visible = true;
    g.audio?.collect?.(4); g.input?.rumble?.(0.1, 0.2, 60);
    g.hud.toast(`Photo shoot: ${q.name}. ${q.how}, inside the pink frame.`, 'good');
  }
  stop(say) {
    if (this.cur !== null) {
      this.tripods[this.cur].frame.visible = false;
      if (say) this.g.hud.toast(`Out of film: no shot at ${SHOOTS[this.cur].name}. The tripod's still there.`);
    }
    if (this.showing) { this.g.hud.challengeText(false); this.showing = false; }
    this.cur = null;
  }
  inFrame(i, p) {
    const z = SHOOTS[i].zone;
    return p.x > z.x0 && p.x < z.x1 && p.z > z.z0 && p.z < z.z1 && p.y > z.y0 && p.y < z.y1;
  }
  // a trick in the air: Kip off the ground, with the combo running and something in it
  posing() {
    const P = this.g.player, c = this.g.combo;
    return (P.state === 'air' || P.state === 'thrown') && c.active && c.list.length > 0;
  }

  update(dt) {
    const g = this.g, P = g.player;
    const t = g.entities?.time ?? performance.now() / 1000;
    this.tripods.forEach((tp, i) => {
      tp.m.userData.tag.rotation.y = Math.sin(t * 1.3 + i) * 0.4;
      tp.frame.material.opacity = 0.55 + Math.sin(t * 6) * 0.3;
    });
    if (this.flashT > 0) { this.flashT -= dt; this.tripods.forEach((tp) => tp.m.userData.flash.material.color.setScalar(this.flashT > 0 ? 6 : 1)); }
    if (g.cine?.on || g.dlg || g.state !== 'play') return;
    if (this.cur === null) {
      // walk up to a tripod to start a shoot
      this.near = null;
      if (P.state === 'bail') return;
      this.tripods.forEach((tp, i) => {
        const d = Math.hypot(P.pos.x - tp.m.position.x, P.pos.z - tp.m.position.z);
        if (d < 2.6 && Math.abs(P.pos.y - tp.m.position.y) < 1.6) this.near = i;
      });
      if (this.near !== null) {
        const i = this.near, q = SHOOTS[i];
        g.prompt(true, `Photo shoot: ${q.name}${this.s.done[q.id] ? ' (retake)' : ''}`, () => this.start(i));
      }
      return;
    }
    const i = this.cur;
    if (P.state === 'bail') { this.stop(true); return; }
    this.time -= dt;
    g.hud.challengeText(true, Math.max(0, this.time), 'Trick in the frame', false, `PHOTO SHOOT · ${SHOOTS[i].name.toUpperCase()}`, SHOOTS[i].how);
    this.showing = true;
    if (this.inFrame(i, P.pos) && this.posing()) { this.pending = { i, trick: g.combo.list[g.combo.list.length - 1] }; this.stop(false); }
    else if (this.time <= 0) this.stop(true);
  }

  // called from Game.draw(), straight after the frame is rendered: render again from the tripod, keep the
  // picture, then render the player's view again so the screen never shows the tripod's angle
  capture() {
    const p = this.pending; if (!p) return null;
    this.pending = null;
    const g = this.g, q = SHOOTS[p.i], tp = this.tripods[p.i];
    const r = g.renderer, el = r.domElement;
    const cam = this.cam;
    cam.aspect = el.width / Math.max(1, el.height); cam.updateProjectionMatrix();
    cam.position.copy(tp.lens);
    cam.lookAt(g.player.pos.clone().add(V3(0, 0.5, 0)).lerp(tp.aim, 0.25));
    tp.m.visible = false; tp.frame.visible = false;
    let url = null;
    try {
      g.post.render(g.scene, cam);
      // crop the middle 16:9 of the canvas into the picture
      const sw = Math.min(el.width, el.height * 16 / 9), sh = sw * 9 / 16;
      const c2 = this.canvas.getContext('2d');
      c2.drawImage(el, (el.width - sw) / 2, (el.height - sh) / 2, sw, sh, 0, 0, W, H);
      // a print: slightly warm, with the date stamp Pinch never turned off
      c2.fillStyle = 'rgba(255,170,80,0.08)'; c2.fillRect(0, 0, W, H);
      c2.font = 'bold 11px monospace'; c2.fillStyle = '#ffb347'; c2.textAlign = 'right';
      c2.fillText(`SCRAP CITY ' ${q.name.toUpperCase()}`, W - 8, H - 8);
      url = this.canvas.toDataURL('image/jpeg', 0.72);
    } catch (_) { url = null; }
    tp.m.visible = true;
    g.post.render(g.scene, g.camera);
    this.took(p.i, url, p.trick);
    return url;
  }
  took(i, url, trick) {
    const g = this.g, q = SHOOTS[i], first = !this.s.done[q.id];
    this.s.done[q.id] = 1;
    if (url) this.s.pics[q.id] = url;
    this.flashT = 0.15;
    g.audio?.bigCollect?.(); g.input?.rumble?.(0.3, 0.5, 120);
    document.body.classList.add('cam-flash'); setTimeout(() => document.body.classList.remove('cam-flash'), 180);
    g.combo?.add?.('Photo', 300, 0.5);
    if (first) { g.addBolts?.(PAY, g.player.pos.clone()); g.celebrate?.(); }
    g.hud.toast(`Click! ${q.name}${trick ? `: ${trick}` : ''}${first ? ` (+${PAY} bolts)` : ''} · ${this.count}/${this.total} shoots`, 'good');
    if (first && this.count === this.total) g.hud.toast('Pinch: Three for three. That\'s the newsletter sorted. Nobody reads it. They should.', 'good');
    this.polaroid(url, q.name, trick);
    g.save?.();
  }
  polaroid(url, name, trick) {
    const el = document.getElementById('polaroid'); if (!el || !url) return;
    el.querySelector('img').src = url;
    el.querySelector('span').textContent = trick ? `${name} · ${trick}` : name;
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    clearTimeout(this._pt); this._pt = setTimeout(() => el.classList.remove('on'), 4200);
  }
  render() {
    const el = document.querySelector('#photoList'); if (!el) return;
    el.innerHTML = SHOOTS.map((q) => {
      const pic = this.s.pics[q.id];
      return `<li class="${this.s.done[q.id] ? 'done' : ''}"><i>${this.s.done[q.id] ? '✔' : ''}</i><span>${q.name} <small>(${q.area})</small>${pic ? `<img class="snap" alt="${q.name}" src="${pic}">` : ''}</span><b>${PAY}</b></li>`;
    }).join('');
    const c = document.querySelector('#photoCount'); if (c) c.textContent = `${this.count}/${this.total}`;
  }
  objective() { return null; }
}
