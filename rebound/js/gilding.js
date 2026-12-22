// THE GILDING (Act 3): Mister Gilt paints four districts gold and bans skating in them. Everything in a gilded
// district is under gold paint (the shader is lkGild in js/look.js) and it's full of his things:
//   - skate-stoppers: gold knobs bolted along rails. Grind over them, or slam near them, and they fly off
//   - NO SKATING signs: ride through, spin or kick them flat
//   - Polishers: round janitor drones buffing the colour off. Bounce on one and it splats
//   - Gilt Guards: rent-a-cops on gold scooters. They chase skaters; lose them up high, or stomp one
// Everything knocked off, every guard shaken and every combo banked there wears the gold away in patches. Fill the
// meter and the colour floods back across the whole district from where Kip stands.
import THREE from './three.js';
import { toon, outline } from './materials.js';
import { bakeGroup } from './builder.js';
import { LOOK } from './look.js';
import { rng, clamp, damp, wrapAngle } from './util.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const M = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; return m; };
const ol = (m, w = 0.02) => { m.add(new THREE.Mesh(m.geometry, outline(w))); return m; };

export const ZONES = [
  { id: 'plaza', name: 'The Plaza', rect: [-58, 16, -61, 42], y: 0, at: [-14, 6], pal: ['Dot', 'The plaza\'s OURS! I\'m bringing everybody. Go get the rest of it back!'] },
  { id: 'park', name: 'The Skatepark', rect: [16, 48, -34, 31], y: 0, at: [32, 4], pal: ['Bramble', 'He put knobs on my ramps. KNOBS. Nice work, kid.'] },
  { id: 'canal', name: 'The Dry Canal', rect: [-92, 92, -90, -61], y: -4, at: [0, -70], pal: ['Gully', 'SQUAWK! The canal is loud again! That\'s how a canal should be!'] },
  { id: 'docks', name: 'The Docks', rect: [-64, 62, 98, 128], y: 0, at: [-10, 114], pal: ['Pinch', 'His ships had the wrong flag on. Not my docks. Not any more.'] },
];
export const NEED = 26; // points to win a district back
const PTS = { stopper: 1, sign: 3, polisher: 4, guard: 3 }, BANK_PER = 1800, BANK_MAX = 5;
const RAINBOW = [0xff4fa3, 0x3ff2d6, 0xffd23f, 0x6a7df2, 0xff7a2f];
const GOLD = 0xffc93a;

function signModel() {
  const g = new THREE.Group(), pole = toon(0xc8952a), cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
  x.fillStyle = '#fff3dc'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#c8952a'; x.lineWidth = 8; x.strokeRect(4, 4, 120, 120);
  x.fillStyle = '#1a1220'; x.save(); x.translate(64, 56); x.rotate(-0.15); x.fillRect(-34, -5, 68, 9); for (const s of [-22, 22]) { x.beginPath(); x.arc(s, 10, 8, 0, 7); x.fill(); } x.restore();
  x.strokeStyle = '#e0404a'; x.lineWidth = 11; x.beginPath(); x.arc(64, 56, 42, 0, 7); x.moveTo(35, 27); x.lineTo(93, 85); x.stroke();
  x.fillStyle = '#c8952a'; x.font = '900 14px sans-serif'; x.textAlign = 'center'; x.fillText('GILT HOLDINGS', 64, 116);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  g.add(ol(M(new THREE.CylinderGeometry(0.05, 0.06, 1.9, 8), pole, 0, 0.95, 0)));
  const plate = ol(M(new THREE.BoxGeometry(0.95, 0.95, 0.06), pole, 0, 1.75, 0)); g.add(plate);
  bakeGroup(g);
  for (const s of [1, -1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.88), new THREE.MeshLambertMaterial({ map: t })); f.position.set(0, 1.75, 0.035 * s); if (s < 0) f.rotation.y = Math.PI; g.add(f); }
  return g;
}
function polisherModel() {
  const g = new THREE.Group(), gold = toon(GOLD), white = toon(0xf6f2ea), ink = toon(0x1a1220), eye = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff5a4a).multiplyScalar(1.8) });
  const body = ol(M(new THREE.SphereGeometry(0.5, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), white, 0, 0.32, 0)); body.scale.y = 0.9; g.add(body);
  g.add(ol(M(new THREE.CylinderGeometry(0.54, 0.6, 0.18, 20), gold, 0, 0.26, 0)));
  const mop = new THREE.Group(); mop.position.y = 0.1; g.add(mop); mop.add(M(new THREE.CylinderGeometry(0.62, 0.7, 0.14, 20), toon(0xffe9b0), 0, 0, 0)); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; mop.add(M(new THREE.BoxGeometry(0.16, 0.12, 0.22), gold, Math.cos(a) * 0.66, 0, Math.sin(a) * 0.66)); }
  g.add(M(new THREE.BoxGeometry(0.42, 0.12, 0.1), ink, 0, 0.55, 0.36)); g.add(M(new THREE.SphereGeometry(0.05, 10, 8), eye, 0.09, 0.55, 0.42)); g.add(M(new THREE.SphereGeometry(0.05, 10, 8), eye, -0.09, 0.55, 0.42));
  g.add(M(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6), gold, 0, 0.9, 0)); g.add(M(new THREE.SphereGeometry(0.06, 8, 6), gold, 0, 1.06, 0));
  bakeGroup(g, [mop]); return { g, mop };
}
function guardModel() { // a bulldog in a white uniform and shades, on a gold scooter
  const g = new THREE.Group(), man = new THREE.Group(); g.add(man);
  const gold = toon(GOLD), white = toon(0xf6f2ea), fur = toon(0xb98a5a), jowl = toon(0xf3e0c4), ink = toon(0x1a1220), tyre = toon(0x24202a);
  g.add(ol(M(new THREE.BoxGeometry(0.32, 0.08, 1.15), gold, 0, 0.2, 0))); const post = ol(M(new THREE.CylinderGeometry(0.04, 0.04, 1.15, 8), gold, 0, 0.75, 0.5)); post.rotation.x = -0.18; g.add(post); g.add(M(new THREE.BoxGeometry(0.72, 0.06, 0.06), ink, 0, 1.3, 0.4));
  g.add(M(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff0b0).multiplyScalar(2) }), 0, 1.12, 0.5));
  const wheels = []; for (const z of [0.55, -0.52]) { const w = M(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 14).rotateZ(Math.PI / 2), tyre, 0, 0.16, z); g.add(w); wheels.push(w); }
  for (const s of [-1, 1]) man.add(M(new THREE.CapsuleGeometry(0.1, 0.36, 4, 8), ink, 0.13 * s, 0.5, -0.12));
  const torso = ol(M(new THREE.SphereGeometry(0.42, 18, 14), white, 0, 1.08, -0.1)); torso.scale.set(1.05, 1.1, 0.85); man.add(torso); man.add(M(new THREE.CylinderGeometry(0.37, 0.4, 0.1, 18), gold, 0, 0.82, -0.1)); man.add(M(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 6).rotateX(Math.PI / 2), gold, 0.18, 1.22, 0.25));
  for (const s of [-1, 1]) { const a = ol(M(new THREE.CapsuleGeometry(0.09, 0.42, 4, 8), white, 0.4 * s, 1.18, 0.16)); a.rotation.x = -1.2; man.add(a); }
  const head = new THREE.Group(); head.position.set(0, 1.62, 0); man.add(head); head.add(ol(M(new THREE.SphereGeometry(0.31, 18, 14), fur, 0, 0, 0))); const j = M(new THREE.SphereGeometry(0.2, 14, 10), jowl, 0, -0.1, 0.2); j.scale.set(1.35, 0.8, 0.9); head.add(j); head.add(M(new THREE.SphereGeometry(0.06, 8, 6), ink, 0, -0.01, 0.38));
  head.add(M(new THREE.BoxGeometry(0.5, 0.11, 0.08), ink, 0, 0.09, 0.27)); for (const s of [-1, 1]) { const e = M(new THREE.ConeGeometry(0.1, 0.18, 6), fur, 0.25 * s, 0.22, 0); e.rotation.z = -1.1 * s; head.add(e); }
  head.add(M(new THREE.CylinderGeometry(0.27, 0.3, 0.14, 16), white, 0, 0.28, -0.02)); head.add(M(new THREE.CylinderGeometry(0.31, 0.31, 0.03, 16), gold, 0, 0.22, 0)); head.add(M(new THREE.BoxGeometry(0.34, 0.03, 0.2), ink, 0, 0.21, 0.27));
  bakeGroup(head); bakeGroup(man, [head]); bakeGroup(g, [man, ...wheels]); return { g, man, head, wheels };
}

export class Gilding {
  constructor(game) {
    this.g = game; this.s = { on: false, done: {}, got: {}, pts: {} }; this.t = 0; this.items = []; this.guards = []; this.floods = [];
    this.group = new THREE.Group(); this.group.visible = false; game.scene.add(this.group);
    // Kip and Moxie are never gold: they're the only colour in a gilded street
    for (const root of [game.kip.root, game.moxie.group, game.gilt.md.g, game.gilt.limo.g]) root.traverse((o) => { for (const m of [].concat(o.material || [])) if (m && !m.defines?.LK_KEEP) { m.defines = { ...(m.defines || {}), LK_KEEP: '' }; m.needsUpdate = true; } });
    ZONES.forEach((z, i) => { LOOK.lkGz.value[i].set(...z.rect); LOOK.lkGw.value[i].set(z.at[0], z.at[1], 0, 0); });
    this.el = document.createElement('div'); this.el.id = 'gildBar'; this.el.innerHTML = '<b></b><div><i></i></div>'; document.getElementById('hud').appendChild(this.el);
  }
  serialize() { return this.s; }
  load(s) { this.s = { on: false, done: {}, got: {}, pts: {}, ...(s || {}) }; if (this.s.on) this.begin(true); else { this.group.visible = false; this.paint(); } }
  get left() { return ZONES.filter((z) => !this.s.done[z.id]); }
  get freed() { return ZONES.length - this.left.length; }
  zoneAt(p) { return ZONES.find((z) => p.x > z.rect[0] && p.x < z.rect[1] && p.z > z.rect[2] && p.z < z.rect[3]); }
  // the gilded district Kip is in, if any
  get here() { if (!this.s.on) return null; const z = this.zoneAt(this.g.player.pos); return z && !this.s.done[z.id] ? z : null; }

  // everything Gilt bolted down. Placed by looking at the real map, so it's always on real rails and bare floor
  build() {
    if (this.built) return; this.built = true;
    const g = this.g, W = g.world, r = rng(2026), knob = new THREE.SphereGeometry(0.11, 10, 8).scale(1, 0.8, 1), gold = toon(GOLD, { emissive: 0x3a2400 });
    for (const z of ZONES) {
      const [x0, x1, z0, z1] = z.rect, inz = (p, m = 1) => p.x > x0 + m && p.x < x1 - m && p.z > z0 + m && p.z < z1 - m;
      // stoppers: five rails, longest first but spread out, four knobs on each
      const rails = W.rails.filter((q) => q.enabled !== false && !q.ref && q.length > 4 && q.length < 60 && q.points.every((p) => inz(p) && p.y < z.y + 5.5)).sort((a, b) => b.length - a.length), used = [];
      for (const q of rails) { if (used.length >= 5) break; const mid = q.pointAt(q.length / 2, V3()); if (used.some((u) => u.distanceTo(mid) < 9)) continue; used.push(mid);
        for (let k = 0; k < 4; k++) { const s = q.length * (0.22 + 0.56 * k / 3), p = q.pointAt(s, V3()), m = new THREE.Mesh(knob, gold); /* no outline or shadow: there are 80 of these */ m.position.copy(p).add(V3(0, 0.07, 0)); this.group.add(m); this.items.push({ kind: 'stopper', id: `${z.id}-r${used.length}-${k}`, zone: z, p: m.position.clone(), m, rail: q, s }); } }
      const spot = (gap, taken) => { for (let n = 0; n < 500; n++) { const x = x0 + 3 + r() * (x1 - x0 - 6), zz = z0 + 3 + r() * (z1 - z0 - 6); if (taken.some((q) => Math.hypot(q.x - x, q.z - zz) < gap) || g.entities.npcs.some((q) => Math.hypot(q.p.x - x, q.p.z - zz) < 4)) continue; if (g.scenery.free(x, zz, z.y, 1.1)) return V3(x, z.y, zz); } return null; };
      const taken = [];
      for (let k = 0; k < 4; k++) { const p = spot(9, taken); if (!p) continue; taken.push(p); const m = signModel(); m.position.copy(p); m.rotation.y = r() * 6.3; this.group.add(m); this.items.push({ kind: 'sign', id: `${z.id}-s${k}`, zone: z, p, m }); }
      for (let k = 0; k < 4; k++) { const p = spot(7, taken); if (!p) continue; taken.push(p); const md = polisherModel(); md.g.position.copy(p); this.group.add(md.g); this.items.push({ kind: 'polisher', id: `${z.id}-p${k}`, zone: z, p: p.clone(), home: p.clone(), m: md.g, md, a: r() * 6.3, y: z.y }); }
      for (let k = 0; k < (z.id === 'park' ? 1 : 2); k++) { const p = spot(12, taken); if (!p) continue; taken.push(p); const md = guardModel(); md.g.position.copy(p); this.group.add(md.g); this.guards.push({ zone: z, p: p.clone(), home: p.clone(), v: V3(), yaw: r() * 6.3, md, st: 'patrol', t: 0, stun: 0, cd: 0 }); }
    }
  }
  begin(quiet) {
    this.build(); if (!this.zg) this.zg = ZONES.map((z) => { const o = new THREE.Group(); o.userData.r = z.rect; this.group.add(o); for (const it of this.items) if (it.zone === z) o.add(it.m); for (const q of this.guards) if (q.zone === z) o.add(q.md.g); return o; }); // a group per district, so far ones aren't drawn
    this.s.on = true; this.group.visible = true; LOOK.lkGon.value = 1;
    for (const it of this.items) { it.dead = !!(this.s.got[it.id] || this.s.done[it.zone.id]); it.m.visible = !it.dead; }
    for (const q of this.guards) q.md.g.visible = !this.s.done[q.zone.id];
    ZONES.forEach((z, i) => LOOK.lkGw.value[i].set(z.at[0], z.at[1], 0, this.s.done[z.id] ? 0 : this.cover(z)));
    if (!quiet) this.g.save();
  }
  end() { this.s.on = false; this.group.visible = false; for (const w of LOOK.lkGw.value) w.w = 0; LOOK.lkGon.value = 0; this.el.classList.remove('on'); }
  paint() { ZONES.forEach((z, i) => { LOOK.lkGw.value[i].w = this.s.on && !this.s.done[z.id] ? this.cover(z) : 0; }); LOOK.lkGon.value = this.s.on && this.left.length ? 1 : 0; }
  cover(z) { return 1 - 0.55 * Math.min(1, (this.s.pts[z.id] || 0) / NEED); } // the gold thins in patches as the meter fills

  score(z, n, at) {
    if (!z || this.s.done[z.id]) return;
    const v = this.s.pts[z.id] = Math.min(NEED, (this.s.pts[z.id] || 0) + n);
    if (at) this.g.fx.burst(at, RAINBOW, 14, 6, { up: 1.1 });
    if (v >= NEED) this.free(z);
  }
  knock(it, label, pts, from) {
    if (it.dead) return; it.dead = true; this.s.got[it.id] = 1; const g = this.g, p = it.m.position.clone();
    g.combo.add(label, pts); g.audio.clank();
    if (it.kind === 'sign') { it.fall = { t: 0, dir: from ? Math.atan2(p.x - from.x, p.z - from.z) : 0 }; g.audio.smash(); } else { it.m.visible = false; g.fx.debris(p.clone().setY(p.y - 0.3), GOLD, it.kind === 'polisher' ? 10 : 3, 6); }
    if (it.kind === 'polisher') { g.fx.ring(p.clone().setY(it.y + 0.05), 0xff4fa3, 3.4); g.fx.burst(p.clone().add(V3(0, 0.4, 0)), RAINBOW, 30, 8); g.audio.squelch?.(1.2); g.fx.addShake(0.2); }
    this.score(it.zone, PTS[it.kind], p);
  }
  // meteor slams and pounds pop everything close by
  impact(pos, kind, radius) {
    if (!this.s.on) return; const R = kind === 'meteor' ? radius + 3 : radius;
    for (const it of this.items) if (!it.dead && Math.hypot(it.p.x - pos.x, it.p.z - pos.z) < R && Math.abs(it.p.y - pos.y) < 2.5) this.knock(it, it.kind === 'stopper' ? 'Stopper Popped' : it.kind === 'sign' ? 'Sign Flattened' : 'Polisher Splat', 150, pos);
    for (const q of this.guards) if (q.md.g.visible && !q.stun && Math.hypot(q.p.x - pos.x, q.p.z - pos.z) < R && Math.abs(q.p.y - pos.y) < 2.5) this.bonk(q);
  }
  onBank(s) { const z = this.here; if (!z || s < 600) return; this.score(z, Math.min(BANK_MAX, s / BANK_PER), this.g.player.pos.clone().add(V3(0, 1, 0))); }
  bonk(q) { const g = this.g; q.stun = 6; q.st = 'patrol'; g.combo.add('Guard Bonked', 300); g.audio.clank(); g.audio.hurt(); g.fx.burst(q.p.clone().add(V3(0, 1.6, 0)), [GOLD, 0xffffff], 14, 5); this.score(q.zone, PTS.guard, q.p.clone().add(V3(0, 1, 0))); }

  free(z) {
    const g = this.g, i = ZONES.indexOf(z), P = g.player.pos;
    this.s.done[z.id] = true; this.floods.push({ i, r: 0 }); LOOK.lkGw.value[i].set(P.x, P.z, 0, this.cover(z));
    for (const it of this.items) if (it.zone === z && !it.dead) { it.dead = true; it.pop = 0.2 + it.p.distanceTo(P) * 0.022; }
    for (const q of this.guards) if (q.zone === z) q.flee = 3.5;
    g.audio.bigCollect(); g.audio.tone(260, 1040, 1.2, 'triangle', 0.12); g.fx.addShake(0.5); g.fx.ring(P.clone(), 0xffffff, 9); g.celebrate(); g.input.rumble(0.7, 0.9, 500); g.slowBeat = 0.5;
    for (let k = 0; k < 4; k++) g.fx.burst(P.clone().add(V3((k % 2) * 4 - 2, 2 + k, (k >> 1) * 4 - 2)), RAINBOW, 24, 9, { up: 1.4, life: 1.4 });
    g.addBolts(60, P.clone()); g.hud.toast(`${z.name.toUpperCase()} IS BACK! +60 bolts`, 'good', { now: true }); g.hud.toast(`${z.pal[0]}: ${z.pal[1]}`);
    for (const p of g.townsfolk?.people || []) if (this.zoneAt(p) === z) p.cheer = 3;
    g.audio.track = null; g.save(); g.act3?.onFreed(z);
  }

  update(dt) {
    if (!this.s.on) return; this.t += dt; const g = this.g, P = g.player, pp = P.pos;
    // the colour coming back
    for (const f of this.floods) { f.r += dt * (18 + f.r * 0.9); LOOK.lkGw.value[f.i].z = f.r; if (f.r > 190) { LOOK.lkGw.value[f.i].w = 0; f.over = true; } }
    if (this.floods.length) { this.floods = this.floods.filter((f) => !f.over); if (!this.floods.length) this.paint(); }
    ZONES.forEach((z, i) => { if (this.s.done[z.id]) return; const w = LOOK.lkGw.value[i]; w.w = damp(w.w, this.cover(z), 2.5, dt); });
    const z = this.here, busy = g.talking || g.cine?.on, att = P.attack(), hs = P.speedH;
    if (z !== this._z) { this._z = z; this.el.classList.toggle('on', !!z); if (z && !this._told?.[z.id]) { (this._told ||= {})[z.id] = 1; g.hud.toast(`${z.name} is GILDED. Skate the gold off it!`, '', { front: true }); } }
    if (z) { const k = (this.s.pts[z.id] || 0) / NEED; if (k !== this._k) { this._k = k; this.el.querySelector('b').textContent = `${z.name} · ${Math.round(k * 100)}%`; this.el.querySelector('i').style.width = `${k * 100}%`; } }
    if (this.zg) { const c = g.camera.position; for (const o of this.zg) { const [a, b, e, f] = o.userData.r; o.visible = Math.hypot(Math.max(a - c.x, 0, c.x - b), Math.max(e - c.z, 0, c.z - f)) < 34; } }
    for (const it of this.items) {
      if (it.fall) { const f = it.fall; f.t = Math.min(1, f.t + dt * 4); it.m.rotation.set(-1.5 * f.t * f.t, f.dir, 0, 'YXZ'); continue; }
      if (it.pop !== undefined) { it.pop -= dt; if (it.pop <= 0) { it.pop = undefined; if (it.m.visible) { it.m.visible = false; g.fx.burst(it.m.position.clone().add(V3(0, 0.4, 0)), RAINBOW, 7, 5); } } continue; }
      if (it.dead) continue; const near = Math.abs(it.p.x - pp.x) < 40 && Math.abs(it.p.z - pp.z) < 40; if (!near) continue;
      if (it.kind === 'stopper') { if (P.state === 'grind' && P.rail === it.rail && Math.abs(((P.railS % it.rail.length) + it.rail.length) % it.rail.length - it.s) < 0.7) this.knock(it, 'Stopper Popped', 120, pp); continue; }
      const c = it.kind === 'polisher' ? it.md.g.position : it.p, dx = pp.x - c.x, dz = pp.z - c.z, d = Math.hypot(dx, dz), dy = pp.y - c.y;
      if (it.kind === 'polisher') { // potter about, and shy away from Kip a little
        it.a += dt * 0.5; const tx = it.home.x + Math.cos(it.a) * 3.2, tz = it.home.z + Math.sin(it.a * 1.3) * 3.2, m = it.md.g; if (!busy) { const nx = damp(m.position.x, tx, 1.2, dt), nz = damp(m.position.z, tz, 1.2, dt); if (g.scenery.free(nx, nz, it.y, 0.35)) { m.rotation.y = Math.atan2(nx - m.position.x, nz - m.position.z); m.position.x = nx; m.position.z = nz; } }
        it.md.mop.rotation.y += dt * 9; m.position.y = it.y + Math.abs(Math.sin(this.t * 7 + it.a)) * 0.05;
        if (busy) continue;
        if (d < 1.15 && P.vel.y < -1 && dy > 0.2 && dy < 1.7) { P.vel.y = P.mode === 'rubber' ? 16 : 12; P.state = 'air'; P.doubleJumped = false; P.airT = 0; P.kip.squash.kick(7); this.knock(it, 'Polisher Splat', 260, pp); continue; }
        if (d < 1.3 && Math.abs(dy) < 1.4 && (att || (P.mode === 'board' && hs > 5))) { this.knock(it, 'Polisher Splat', 220, pp); continue; }
      } else if (!busy && d < 1.35 && dy > -0.5 && dy < 2.4 && (att || (P.mode !== 'foot' && hs > 4.5))) { this.knock(it, 'Sign Flattened', 180, pp); continue; }
      const mx = g.moxie; if (!busy && (mx.state === 'thrown' || mx.state === 'follow') && mx.vel.length() > 5 && mx.pos.distanceTo(V3(c.x, c.y + 0.8, c.z)) < 1.2) this.knock(it, it.kind === 'sign' ? 'Sign Flattened' : 'Polisher Splat', 200, mx.pos);
    }
    for (const q of this.guards) this.guard(q, dt, busy);
  }

  guard(q, dt, busy) {
    const g = this.g, P = g.player, pp = P.pos, md = q.md; if (!md.g.visible) return;
    if (q.flee !== undefined) { q.flee -= dt; q.v.set(Math.sin(q.yaw) * 13, 0, Math.cos(q.yaw) * 13); q.p.addScaledVector(q.v, dt); if (q.flee <= 0) { md.g.visible = false; return; } }
    else if (q.stun > 0) { q.stun -= dt; q.v.multiplyScalar(Math.exp(-5 * dt)); md.man.rotation.z = damp(md.man.rotation.z, 1.35, 9, dt); if (q.stun <= 0) q.cd = 2; }
    else {
      md.man.rotation.z = damp(md.man.rotation.z, 0, 8, dt); q.cd = Math.max(0, q.cd - dt); q.t += dt;
      const dx = pp.x - q.p.x, dz = pp.z - q.p.z, d = Math.hypot(dx, dz), dy = pp.y - q.p.y, near = d < 45;
      if (!near) return;
      let want = q.yaw, sp = 0;
      if (q.st === 'patrol') { // round a lazy circle until somebody skates where he can see it
        const a = q.t * 0.35, tx = q.home.x + Math.cos(a) * 5, tz = q.home.z + Math.sin(a) * 5; want = Math.atan2(tx - q.p.x, tz - q.p.z); sp = 2.6;
        if (!busy && q.cd <= 0 && d < 15 && Math.abs(dy) < 2.2 && P.mode !== 'foot' && P.speedH > 4 && this.zoneAt(pp) === q.zone && Math.abs(wrapAngle(Math.atan2(dx, dz) - q.yaw)) < 1.7) {
          q.st = 'chase'; q.lost = 0; q.ct = 0; g.audio.tone(900, 1300, 0.18, 'square', 0.07); g.audio.tone(900, 1300, 0.18, 'square', 0.07, 0.22);
          g.hud.toast(['HEY! NO SKATING!', 'You! Stop that at once!', 'That rail is PRIVATE PROPERTY!'][Math.floor(Math.random() * 3)]); if (!this._gh) { this._gh = 1; g.hud.toast('Lose him: get up high, or land on his head.'); } }
      } else { // chase: quick on the flat, hopeless with height
        q.ct += dt; want = Math.atan2(dx, dz); sp = busy ? 0 : Math.min(10.4, 6 + q.ct * 1.4); const away = d > 24 || Math.abs(dy) > 2.4 || this.zoneAt(pp) !== q.zone; q.lost = away ? q.lost + dt : 0;
        if (q.lost > 1.6) { q.st = 'patrol'; q.cd = 6; g.combo.add('Guard Shaken', 350); g.hud.toast('Lost him!', 'good'); this.score(q.zone, PTS.guard, pp.clone().add(V3(0, 1, 0))); }
        else if (q.ct > 16) { q.st = 'patrol'; q.cd = 8; }
      }
      q.yaw += clamp(wrapAngle(want - q.yaw), -3.4 * dt, 3.4 * dt); q.v.x = damp(q.v.x, Math.sin(q.yaw) * sp, 5, dt); q.v.z = damp(q.v.z, Math.cos(q.yaw) * sp, 5, dt); q.v.y = -6;
      q.p.addScaledVector(q.v, dt); const hit = this._h ||= { hits: 0, normal: V3(), col: null }; hit.hits = 0; g.world.collide(q.p, q.v, 0.5, 1.8, 0.35, hit); if (hit.hits && q.st === 'patrol') q.t += dt * 3;
      const gy = g.world.ground(q.p.x, q.p.z, q.p.y + 0.6, this._gi ||= { normal: V3() }).y; q.p.y = Math.max(gy, q.p.y); if (q.p.y - gy > 0.02) q.p.y = Math.max(gy, q.p.y - 9 * dt);
      if (!busy) {
        if (d < 1.2 && P.vel.y < -1 && dy > 0.8 && dy < 2.6) { P.vel.y = 12.5; P.state = 'air'; P.doubleJumped = false; P.airT = 0; P.kip.squash.kick(7); this.bonk(q); }
        else if (d < 1.4 && Math.abs(dy) < 1.6 && P.spinT > 0) this.bonk(q);
        else if (q.st === 'chase' && d < 1.25 && Math.abs(dy) < 1.4 && P.hurt(q.p)) { const n = Math.min(10, g.boltCount); g.boltCount -= n; q.st = 'patrol'; q.cd = 7; g.fx.burst(pp.clone().add(V3(0, 1, 0)), GOLD, 12, 6); g.hud.toast(`FINED! ${n} bolts. "Skating without a permit."`); }
      }
    }
    md.g.position.copy(q.p); md.g.rotation.y = q.yaw; md.g.rotation.z = clamp(-q.v.x * Math.cos(q.yaw) * 0.01 + q.v.z * Math.sin(q.yaw) * 0.01, -0.2, 0.2); for (const w of md.wheels) w.rotation.x += Math.hypot(q.v.x, q.v.z) * dt / 0.16; md.head.rotation.y = q.st === 'patrol' ? Math.sin(q.t * 1.4) * 0.6 : 0;
  }

  // the nearest thing still bolted down in the district (for the marker), or the way to the nearest gilded one
  objective() {
    if (!this.s.on || !this.left.length) return null; const pp = this.g.player.pos, z = this.here;
    const nearest = (l, f) => l.reduce((b, x) => { const d = f(x); return d < b[1] ? [x, d] : b; }, [null, 1e9])[0];
    if (z) { const it = nearest(this.items.filter((i) => !i.dead && i.zone === z), (i) => i.p.distanceTo(pp)); const verb = { stopper: 'grind the gold stoppers off the rails', sign: 'flatten the NO SKATING signs', polisher: 'splat the Polishers' }; return { text: `Win back ${z.name}: ${it ? verb[it.kind] : 'bank combos'} (${Math.round((this.s.pts[z.id] || 0) / NEED * 100)}%)`, at: it ? it.p.clone().add(V3(0, 1.6, 0)) : null }; }
    const q = nearest(this.left, (k) => Math.hypot(k.at[0] - pp.x, k.at[1] - pp.z)); return { text: `Gilt has painted ${this.left.length} district${this.left.length > 1 ? 's' : ''} gold. Take back ${q.name}`, at: V3(q.at[0], q.y + 3, q.at[1]) };
  }
}
