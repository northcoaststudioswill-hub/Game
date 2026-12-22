// The Playground: a neglected lot that becomes your own park. Recovered and
// starter pieces are placed, rotated and removed on a grid; every piece is
// fully physical (colliders + grind rails) the moment it lands.
import THREE from './three.js';
import { rampGeo, boxGeo, bakeGroup } from './builder.js';
import { toon, world as wmat, outline } from './materials.js';
import * as TX from './textures.js';
import { clamp, damp, rng } from './util.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const LOT = { x0: -116, x1: -70, z0: 50, z1: 96 };

// cost: bolts to buy another from the toolbox (Scrap Swap). Recovered one-offs have no cost.
// shop: sold from the start, without having to find one first.
export const PIECES = {
  kicker: { name: 'Kicker', r: 2.0, starter: 2, cost: 25 },
  rail: { name: 'Flat Rail', r: 3.2, starter: 2, cost: 30 },
  quarter: { name: 'Quarter Pipe', r: 3.4, starter: 1, cost: 80 },
  funbox: { name: 'Funbox', r: 2.6, starter: 1, cost: 60 },
  wall: { name: 'Wallride Wall', r: 3.2, starter: 0, cost: 70, shop: true },
  statue: { name: 'Moxie Monument', r: 2.2, starter: 0, cost: 150, shop: true },
  halfpipe: { name: 'Gutterglow Half-Pipe', r: 6.5, starter: 0 },
  megarail: { name: 'Mega Rail', r: 6.8, starter: 0 },
  spring: { name: 'Spring Pad', r: 1.4, starter: 0, cost: 50 },
  hook: { name: 'Goo Hook Gantry', r: 3.4, starter: 0 },
  lamp: { name: 'Lamp Arch', r: 3.2, starter: 0 },
  container: { name: 'Container Kicker', r: 5, starter: 0 },
  neon: { name: 'Neon Rail', r: 3.4, starter: 0 },
  spine: { name: 'Spine Ramp', r: 4.6, starter: 0 },
};

export class Playground {
  constructor(game) {
    this.g = game; this.cw = game.world; this.scene = game.scene;
    this.inv = {}; for (const k in PIECES) this.inv[k] = PIECES[k].starter;
    this.known = {}; for (const k in PIECES) if (PIECES[k].starter || PIECES[k].shop) this.known[k] = true;
    this.placed = []; // {type,x,z,yaw, obj}
    this.mats = { ply: wmat(TX.get('plywood')), metal: toon(0x9aa3ad), neon: new THREE.MeshBasicMaterial({ color: 0x3ff2d6 }), pink: toon(0xff4fa3), dark: toon(0x2a2530), y: toon(0xf2c230), stone: toon(0x8fd8e0) };
    this.statues = [];
    this.building = false; this.cursor = V3(-90, 0, 72); this.yaw = 0; this.sel = 0;
    this.ghost = null; this.junk = []; this.lights = []; this.springs = [];
    this.buildDecor();
  }
  inLot(p) { return p.x > LOT.x0 && p.x < LOT.x1 && p.z > LOT.z0 && p.z < LOT.z1; }

  buildDecor() {
    const r = rng(5);
    // junk piles that get cleared as the park grows
    const jm = [toon(0x6a5a4a), toon(0x8a4a2a), toon(0x5a6a78)];
    for (let i = 0; i < 14; i++) {
      const g = new THREE.Group();
      const x = LOT.x0 + 4 + r() * (LOT.x1 - LOT.x0 - 8), z = LOT.z0 + 4 + r() * (LOT.z1 - LOT.z0 - 8);
      for (let k = 0; k < 5; k++) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.5 + r(), 0.3 + r() * 0.6, 0.5 + r()), jm[k % 3]);
        m.position.set((r() - 0.5) * 1.6, 0.2 + k * 0.15, (r() - 0.5) * 1.6); m.rotation.set(r(), r() * 3, r()); g.add(m);
      }
      g.position.set(x, 0, z); this.scene.add(g); bakeGroup(g);
      this.junk.push({ g, order: r() });
    }
    this.junk.sort((a, b) => a.order - b.order);
    // string lights & flags that appear with progress
    const posts = [[-114, 52], [-72, 52], [-72, 94], [-114, 94]];
    for (let i = 0; i < 4; i++) {
      const [ax, az] = posts[i], [bx, bz] = posts[(i + 1) % 4];
      const g = new THREE.Group(); this.scene.add(g);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 6), this.mats.dark); pole.position.set(ax, 3, az); g.add(pole);
      for (let k = 0; k < 16; k++) {
        const t = k / 16, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = 5.6 - Math.sin(t * Math.PI) * 1.2;
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshBasicMaterial({ color: [0xff4fa3, 0xffd23f, 0x3ff2d6, 0xb6ff3f][k % 4] }));
        b.position.set(x, y, z); g.add(b);
      }
      g.visible = false; this.lights.push(g);
      g.userData.col = this.cw.add({ type: 'cyl', x: ax, z: az, y0: 0, y1: 6, r: 0.14, tags: { pole: true, noWallride: true } }); g.userData.col.enabled = false;
    }
    // toolbox kiosk
    const kiosk = new THREE.Group(); kiosk.position.set(-74, 0, 70); this.scene.add(kiosk);
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 0.9), toon(0xd84040)); box.position.y = 0.55; kiosk.add(box);
    box.add(new THREE.Mesh(box.geometry, outline(0.03)));
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 6, 12, Math.PI), this.mats.metal); handle.position.y = 1.1; kiosk.add(handle);
    { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 230; const x = cv.getContext('2d'); x.fillStyle = '#3a2a1c'; x.fillRect(0, 0, 512, 230); x.strokeStyle = '#e0a04a'; x.lineWidth = 8; x.strokeRect(10, 10, 492, 210); x.textAlign = 'center'; x.fillStyle = '#ffd890'; x.font = '900 50px Impact, sans-serif'; x.fillText('NIGHT SHIFT', 256, 74); x.font = '900 40px Impact, sans-serif'; x.fillText('SOCIAL CLUB', 256, 120); x.font = '700 24px Georgia, serif'; x.fillText('Ironworks No. 9', 256, 160); x.font = 'italic 22px Georgia, serif'; x.fillText('families welcome', 256, 194); // who this lot belonged to (Act 3 has the rest)
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; for (const sx of [-1.15, 1.15]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3, 8), toon(0x5a4030)); p.position.set(sx, 1.5, 0.75); p.castShadow = true; kiosk.add(p); } const b = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.17, 0.08), [toon(0x5a4030), toon(0x5a4030), toon(0x5a4030), toon(0x5a4030), toon(0x5a4030), new THREE.MeshLambertMaterial({ map: t })]); b.position.set(0, 2.35, 0.75); b.castShadow = true; kiosk.add(b); }
    this.kiosk = kiosk;
    this.cw.add({ type: 'box', x: -74, z: 70, y0: 0, y1: 1.1, hx: 0.8, hz: 0.45 });
  }

  give(type, n = 1) { this.inv[type] = (this.inv[type] || 0) + n; this.known[type] = true; }
  // pieces you hold, plus anything the toolbox sells that you've discovered
  available() { return Object.keys(PIECES).filter((k) => (this.inv[k] || 0) > 0 || (this.known[k] && PIECES[k].cost)); }
  canBuy(type) { return !(this.inv[type] > 0) && PIECES[type].cost && this.g.boltCount >= PIECES[type].cost; }

  progress() { return this.placed.length + (this.g.entities?.recover.got ? 2 : 0) + (this.inv.megarail || this.placed.some((p) => p.type === 'megarail') ? 2 : 0); }
  refreshDecor() {
    const p = this.progress();
    this.junk.forEach((j, i) => { j.g.visible = i >= p * 2; });
    this.lights.forEach((l, i) => { l.visible = p >= 2 + i * 2; if (l.userData.col) l.userData.col.enabled = l.visible; });
  }

  // ---------------------------------------------------------------- pieces
  makePiece(type, x, z, yaw, ghost = false) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = yaw;
    const cols = [], rails = [], anchors = [];
    const M = this.mats;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const W = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
    const W2 = (pts) => pts.map((p) => { const [wx, wz] = W(p.x, p.z); return V3(wx, p.y, wz); });
    const addRamp = (lx, lz, hx, hz, y0, y1, lyaw, profile, mat = M.ply, tags = {}) => {
      const m = new THREE.Mesh(rampGeo(hx, hz, y0, y1, profile, 16, 3), mat); m.position.set(lx, 0, lz); m.rotation.y = lyaw; m.castShadow = m.receiveShadow = true; grp.add(m);
      if (!ghost) {
        const [wx, wz] = W(lx, lz);
        const col = this.cw.add({ type: 'ramp', x: wx, z: wz, y0, y1, hx, hz, yaw: yaw + lyaw, profile, tags });
        cols.push(col);
        if (profile === 'quarter') {
          const [ax, az] = col.dirToWorld(-hx + 0.2, hz), [bx, bz] = col.dirToWorld(hx - 0.2, hz);
          rails.push(this.cw.addRail([V3(wx + ax, y1 + 0.04, wz + az), V3(wx + bx, y1 + 0.04, wz + bz)], { name: 'Coping' }));
          const cop = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, hx * 2 - 0.4, 8), M.metal); cop.rotation.z = Math.PI / 2;
          const holder = new THREE.Group(); holder.position.set(lx, 0, lz); holder.rotation.y = lyaw; cop.position.set(0, y1 + 0.04, hz); holder.add(cop); grp.add(holder);
        }
      }
    };
    const addBox = (lx, lz, w, h, d, mat = M.ply, y0 = 0) => {
      const m = new THREE.Mesh(boxGeo(w, h, d, 2), mat); m.position.set(lx, y0 + h / 2, lz); m.castShadow = m.receiveShadow = true; grp.add(m);
      if (!ghost) { const [wx, wz] = W(lx, lz); cols.push(this.cw.add({ type: 'box', x: wx, z: wz, y0, y1: y0 + h, hx: w / 2, hz: d / 2, yaw })); }
    };
    const addRail = (pts, mat = M.metal, r = 0.06) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], len = a.distanceTo(b);
        const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
        m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()); grp.add(m);
        for (const p of [a, b]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, p.y), M.dark); post.position.set(p.x, p.y / 2, p.z); grp.add(post); }
      }
      if (!ghost) rails.push(this.cw.addRail(pts.map((p) => { const [wx, wz] = W(p.x, p.z); return V3(wx, p.y, wz); }), { name: 'Park Rail' }));
    };
    switch (type) {
      case 'kicker': addRamp(0, 0, 1.4, 1.2, 0, 1.0, 0, 'quarter'); break;
      case 'quarter': addRamp(0, 0, 3, 1.8, 0, 2.6, 0, 'quarter'); addBox(0, 2.4, 6, 2.6, 1.2); break;
      case 'rail': addRail([V3(0, 0.6, -3), V3(0, 0.6, 3)]); break;
      case 'funbox': addBox(0, 0, 3, 0.7, 2.2); addRamp(0, -1.9, 1.5, 0.8, 0, 0.7, Math.PI); addRamp(0, 1.9, 1.5, 0.8, 0, 0.7, 0); addRail([V3(0, 1.05, -1.0), V3(0, 1.05, 1.0)]); break;
      case 'halfpipe': {
        addRamp(0, -3.6, 3, 2, 0, 2.8, Math.PI, 'quarter', M.ply); addRamp(0, 3.6, 3, 2, 0, 2.8, 0, 'quarter', M.ply);
        addBox(0, -6.2, 6, 2.8, 1.2); addBox(0, 6.2, 6, 2.8, 1.2);
        for (const sx of [-1, 1]) { const n = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 13), M.neon); n.position.set(3.05 * sx, 0.15, 0); grp.add(n); }
        break;
      }
      case 'megarail': addRail([V3(0, 2.6, -6.5), V3(0, 1.4, -1), V3(0, 1.4, 6.5)], M.y, 0.09); addRamp(0, -8.0, 1.2, 1.5, 0, 2.4, Math.PI, 'linear'); break;
      case 'wall': {
        // a free-standing wall with a low kicker on each face: launch in and wallride along it
        addBox(0, 0, 6, 3.0, 0.5, M.metal);
        addRamp(0, -0.95, 2.6, 0.7, 0, 0.45, Math.PI, 'linear'); addRamp(0, 0.95, 2.6, 0.7, 0, 0.45, 0, 'linear');
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(6.02, 0.25, 0.52), M.pink); stripe.position.y = 2.75; grp.add(stripe);
        if (!ghost) rails.push(this.cw.addRail(W2([V3(-2.8, 3.04, 0), V3(2.8, 3.04, 0)]), { name: 'Wall Top' }));
        break;
      }
      case 'statue': {
        // a plinth with grindable edges, topped by a beaming stone Moxie
        addBox(0, 0, 2.6, 0.75, 2.6, M.metal);
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 16), M.stone); ball.position.y = 1.7; grp.add(ball);
        if (!ghost) ball.add(new THREE.Mesh(ball.geometry, outline(0.04)));
        for (const sx of [-0.32, 0.32]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), M.dark); e.position.set(sx, 1.85, 0.82); grp.add(e); }
        const smile = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 6, 14, Math.PI), M.dark); smile.position.set(0, 1.55, 0.86); smile.rotation.z = Math.PI; grp.add(smile);
        if (!ghost) { this.statues.push({ ball, t: Math.random() * 6 }); for (const [a, b] of [[[-1.3, -1.3], [1.3, -1.3]], [[1.3, -1.3], [1.3, 1.3]], [[1.3, 1.3], [-1.3, 1.3]], [[-1.3, 1.3], [-1.3, -1.3]]]) rails.push(this.cw.addRail(W2([V3(a[0], 0.79, a[1]), V3(b[0], 0.79, b[1])]), { name: 'Monument Ledge' })); }
        break;
      }
      case 'hook': {
        // two posts and a beam with two goo hooks under it: Sticky swings, everyone else grinds the beam
        for (const lz of [-3, 3]) addBox(0, lz, 0.4, 5.8, 0.4, M.metal);
        const beam = new THREE.Mesh(boxGeo(0.5, 0.4, 6.8, 2), M.y); beam.position.y = 6; beam.castShadow = true; grp.add(beam);
        for (const lz of [-1.4, 1.4]) {
          const k = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 8, 16), M.pink); k.position.set(0, 5.5, lz); k.rotation.y = Math.PI / 2; grp.add(k);
          const st = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.3), M.dark); st.position.set(0, 5.75, lz); grp.add(st);
          if (!ghost) { const [wx, wz] = W(0, lz); const a = V3(wx, 5.4, wz); this.cw.anchors.push(a); anchors.push(a); }
        }
        if (!ghost) { const [wx, wz] = W(0, 0); cols.push(this.cw.add({ type: 'box', x: wx, z: wz, y0: 5.8, y1: 6.2, hx: 0.25, hz: 3.4, yaw })); rails.push(this.cw.addRail(W2([V3(0, 6.22, -3.3), V3(0, 6.22, 3.3)]), { name: 'Gantry Beam' })); }
        break;
      }
      case 'neon': {
        // a long low rail made of glowing tube: red, green and blue sections
        addRail([V3(0, 0.55, -3.2), V3(0, 0.55, 3.2)], M.dark, 0.05);
        [0xff4050, 0x50ff70, 0x50a0ff].forEach((c, i) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2, 10), new THREE.MeshBasicMaterial({ color: c })); t.rotation.x = Math.PI / 2; t.position.set(0, 0.62, -2.1 + i * 2.1); grp.add(t); });
        break;
      }
      case 'spine': {
        // two quarter pipes back to back: their copings meet along the ridge
        addRamp(0, -2.2, 3, 2.2, 0, 1.8, 0, 'quarter', M.ply, { openBack: true }); addRamp(0, 2.2, 3, 2.2, 0, 1.8, Math.PI, 'quarter', M.ply, { openBack: true });
        break;
      }
      case 'container': {
        // a shipping container on its side with a kicker up to its roof; both long top edges grind
        addBox(0, 0.6, 2.5, 2.6, 6, M.y);
        addRamp(0, -4.8, 1.25, 2.4, 0, 2.6, 0, 'linear', M.metal);
        for (const lx of [-1.23, 1.23]) addRail([V3(lx, 2.62, -2.2), V3(lx, 2.62, 3.4)], M.dark, 0.04);
        break;
      }
      case 'lamp': {
        // one of Grimlamp's spines, bent into a grindable arch, its bulb still glowing
        addRail([V3(0, 1.6, -2.8), V3(0, 2.3, -0.9), V3(0, 2.3, 0.9), V3(0, 1.6, 2.8)], M.dark, 0.08);
        const hood = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon(0x2f5a4a)); hood.position.set(0, 1.8, 0); grp.add(hood);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe08a })); bulb.position.set(0, 1.73, 0); grp.add(bulb);
        break;
      }
      case 'spring': {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.25, 18), M.dark); base.position.y = 0.12; grp.add(base);
        const top = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.15, 18), M.pink); top.position.y = 0.45; grp.add(top);
        if (!ghost) this.springs.push({ p: V3(x, 0, z), top, k: 0, grp });
        break;
      }
    }
    if (ghost === true) grp.traverse((o) => { /* 'show': the real thing, with nothing to bump into (js/film.js) */ if (o.isMesh) { o.material = this.ghostMat; o.castShadow = false; } });
    this.scene.add(grp);
    return { grp, cols, rails, anchors };
  }
  destroyPiece(p) {
    this.scene.remove(p.obj.grp);
    for (const c of p.obj.cols) this.cw.remove(c);
    for (const r of p.obj.rails) this.cw.removeRail(r);
    for (const a of p.obj.anchors || []) { const i = this.cw.anchors.indexOf(a); if (i >= 0) this.cw.anchors.splice(i, 1); }
    this.springs = this.springs.filter((s) => s.grp !== p.obj.grp);
    this.statues = this.statues.filter((s) => s.ball.parent !== p.obj.grp);
  }
  place(type, x, z, yaw, fromSave) {
    const obj = this.makePiece(type, x, z, yaw);
    const p = { type, x, z, yaw, obj };
    this.placed.push(p);
    if (!fromSave) this.inv[type]--;
    this.refreshDecor();
    return p;
  }

  // ---------------------------------------------------------------- build mode
  ghostMat = new THREE.MeshBasicMaterial({ color: 0x3ff2d6, transparent: true, opacity: 0.45, depthWrite: false });
  enter() {
    if (this.building) return;
    this.building = true; this.sel = 0;
    const pp = this.g.player.pos;
    this.cursor.set(clamp(pp.x, LOT.x0 + 3, LOT.x1 - 3), 0, clamp(pp.z, LOT.z0 + 3, LOT.z1 - 3));
    this.camYaw = this.g.camRig.yaw;
    this.makeGhost();
    this.g.hud.build(true, this.buildInfo());
    this.g.audio.ui();
    this.g.setBuildTouch?.(true);
    if (!this.toldShop) { this.toldShop = true; this.g.hud.toast('Scrap Swap: out of a piece? Bolts buy more — and the toolbox sells a Wallride Wall and a Moxie Monument.'); }
  }
  exit() {
    if (!this.building) return;
    this.building = false;
    if (this.ghost) { this.scene.remove(this.ghost.grp); this.ghost = null; }
    if (this.ring) this.ring.visible = false;
    this.g.hud.build(false);
    this.g.setBuildTouch?.(false);
    this.g.save();
    this.g.audio.uiBack();
  }
  curType() { const a = this.available(); return a.length ? a[this.sel % a.length] : null; }
  makeGhost() {
    if (this.ghost) this.scene.remove(this.ghost.grp);
    const t = this.curType();
    this.ghost = t ? this.makePiece(t, this.cursor.x, this.cursor.z, this.yaw, true) : null;
    if (!this.ring) {
      this.ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
      this.ring.rotation.x = -Math.PI / 2; this.scene.add(this.ring);
    }
    this.ring.visible = true;
  }
  buildInfo() {
    const t = this.curType();
    const have = t ? this.inv[t] || 0 : 0;
    const price = t && !have ? ` — buy for ${PIECES[t].cost} bolts (you have ${this.g.boltCount})` : t ? ` ×${have}` : '';
    return { piece: t ? PIECES[t].name + price : 'No pieces left — remove one to move it', count: have, inv: this.available().map((k) => this.inv[k] ? `${PIECES[k].name} ×${this.inv[k]}` : `${PIECES[k].name} (${PIECES[k].cost}⚙)`), placed: this.placed.length, buy: t && !have, afford: t && this.canBuy(t) };
  }
  valid(type, x, z) {
    const r = PIECES[type].r;
    if (x - r * 0.6 < LOT.x0 || x + r * 0.6 > LOT.x1 || z - r * 0.6 < LOT.z0 || z + r * 0.6 > LOT.z1) return false;
    if (Math.hypot(x + 74, z - 70) < r + 1.5) return false; // kiosk
    for (const p of this.placed) if (Math.hypot(p.x - x, p.z - z) < (r + PIECES[p.type].r) * 0.75) return false;
    return true;
  }
  updateBuild(dt) {
    const inp = this.g.input, cam = this.g.camRig;
    // move cursor relative to camera
    const f = cam.forward(), rt = cam.right();
    const m = inp.move;
    const sp = 14 * dt;
    this.cursor.x += (f.x * -m.y + rt.x * m.x) * sp; this.cursor.z += (f.z * -m.y + rt.z * m.x) * sp;
    this.cursor.x = clamp(this.cursor.x, LOT.x0 + 1, LOT.x1 - 1); this.cursor.z = clamp(this.cursor.z, LOT.z0 + 1, LOT.z1 - 1);
    const gx = Math.round(this.cursor.x), gz = Math.round(this.cursor.z);
    if (inp.take('rotL', 0) || inp.take('formPrev', 0)) { this.yaw += Math.PI / 4; this.makeGhost(); this.g.audio.ui(); }
    if (inp.take('rotR', 0) || inp.take('formNext', 0)) { this.yaw -= Math.PI / 4; this.makeGhost(); this.g.audio.ui(); }
    if (inp.take('trick', 0) || inp.take('form1', 0)) { this.sel++; this.makeGhost(); this.g.audio.ui(); this.g.hud.build(true, this.buildInfo()); }
    if (inp.take('form3', 0)) { this.sel = Math.max(0, this.sel - 1 + this.available().length); this.makeGhost(); this.g.hud.build(true, this.buildInfo()); }
    const t = this.curType();
    const ok = t && this.valid(t, gx, gz);
    if (this.ghost) { this.ghost.grp.position.set(gx, 0.02, gz); this.ghostMat.color.set(ok ? 0x3ff2d6 : 0xff3d5a); }
    this.ring.position.set(gx, 0.06, gz); this.ring.scale.setScalar(t ? PIECES[t].r : 1);
    if ((inp.take('jump', 0) || inp.take('confirm', 0)) && t) {
      const buying = !(this.inv[t] > 0);
      if (buying && !this.canBuy(t)) {
        this.g.audio.uiBack(); this.g.hud.toast(`Need ${PIECES[t].cost - this.g.boltCount} more bolts for a ${PIECES[t].name}`);
      } else if (ok) {
        if (buying) { this.g.boltCount -= PIECES[t].cost; this.inv[t] = 1; this.g.hud.toast(`Scrap Swap: ${PIECES[t].name} for ${PIECES[t].cost} bolts`, 'good'); }
        this.place(t, gx, gz, this.yaw);
        this.g.fx.burst(V3(gx, 0.5, gz), [0x3ff2d6, 0xffd23f, 0xff4fa3], 26, 5); this.g.audio.bigCollect(); this.g.fx.addShake(0.15);
        this.makeGhost(); this.g.hud.build(true, this.buildInfo());
      } else { this.g.audio.uiBack(); this.g.hud.toast('Can\'t place there'); }
    }
    if (inp.take('grind', 0) || inp.take('back', 0)) {
      // remove nearest piece under cursor
      let best = null, bd = 3;
      for (const p of this.placed) { const d = Math.hypot(p.x - gx, p.z - gz); if (d < bd) { bd = d; best = p; } }
      if (best) {
        this.destroyPiece(best); this.placed.splice(this.placed.indexOf(best), 1); this.inv[best.type]++;
        this.g.audio.uiBack(); this.makeGhost(); this.g.hud.build(true, this.buildInfo()); this.refreshDecor();
      }
    }
    if (inp.take('build', 0) || inp.take('pause', 0) || inp.take('grab', 0)) this.exit();
    // camera orbits the cursor
    const look = inp.look; this.camYaw -= look.x; cam.yaw = this.camYaw;
    const target = V3(gx, 1, gz);
    cam.cam.position.set(gx - Math.sin(this.camYaw) * 14, 15, gz - Math.cos(this.camYaw) * 14);
    cam.cam.lookAt(target);
  }

  update(dt) {
    for (const st of this.statues) { st.t += dt; st.ball.rotation.y = Math.sin(st.t * 0.5) * 0.25; st.ball.position.y = 1.7 + Math.sin(st.t * 1.3) * 0.04; }
    // springs placed in the park
    const pl = this.g.player, pp = pl.pos;
    for (const s of this.springs) {
      s.k = damp(s.k, 0, 8, dt); s.top.position.y = 0.45 + s.k * 0.4;
      if (Math.hypot(pp.x - s.p.x, pp.z - s.p.z) < 1.1 && pp.y < 0.8 && pl.vel.y <= 1 && pl.state !== 'grind') {
        pl.vel.y = pl.mode === 'rubber' ? 22 : 18; pl.state = 'air'; pl.airT = 0; pl.peakY = pp.y; pl.pos.y = 0.5; s.k = 1;
        this.g.audio.pad(); this.g.combo.add('Spring', 80, 0.5);
      }
    }
    // kiosk prompt
    if (!this.building && this.inLot(pp)) {
      const d = Math.hypot(pp.x + 74, pp.z - 70);
      if (d < 3) this.g.prompt(true, 'Build at the toolbox', () => this.enter());
    }
  }

  serialize() { return { inv: this.inv, known: this.known, told: !!this.toldShop, placed: this.placed.map(({ type, x, z, yaw }) => ({ type, x, z, yaw })) }; }
  load(s) {
    if (!s) { this.refreshDecor(); return; }
    if (s.inv) this.inv = Object.assign({}, this.inv, s.inv);
    if (s.known) Object.assign(this.known, s.known);
    this.toldShop = !!s.told;
    for (const k in this.inv) if (this.inv[k] > 0) this.known[k] = true;
    for (const p of s.placed || []) if (PIECES[p.type]) { this.place(p.type, p.x, p.z, p.yaw, true); this.known[p.type] = true; }
    this.refreshDecor();
  }
}
