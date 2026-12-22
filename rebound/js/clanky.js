// CLANKY REBORN: Scrap City's old tin mascot, rebuilt forty feet tall round the great furnace with Mister Gilt in a
// glass cockpit on his head and Moxie caged in his chest. Clanky was never the villain.
//   1. Kip alone, on the mended board: a fist slams down and sticks. Grind the arm up to the chest and crack the
//      cage, three times (or whack the stuck fist: that works too, slower). Moxie's out.
//   2. Every form: Heavy slams the two pressure plates to blow his steam. Then Gilt fires his lamp: Crystal bounces it back,
//      twice. Clanky remembers whose hands built him, and lays his arms down.
//   3. Grind up one last time and ring Gilt's bell.
import THREE from './three.js';
import { toon, outline } from './materials.js';
import { Rail } from './collision.js';
import { bakeGroup } from './builder.js';
import { giltModel, cageMesh } from './gilt.js';
import { damp, clamp, wrapAngle } from './util.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V3(0, 1, 0);
const M = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; return m; };
const ol = (m, w = 0.05) => { m.add(new THREE.Mesh(m.geometry, outline(w))); return m; };
const hdr = (hex, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k) });
const SH = [V3(3.9, 7.4, 0), V3(-3.9, 7.4, 0)], REST = [V3(6.2, 3.2, 4.4), V3(-6.2, 3.2, 4.4)], R0 = 9, R1 = 21;

function model() {
  const root = new THREE.Group(), tin = toon(0x3fa9b8), tinD = toon(0x2a6f7d), gold = toon(0xffc93a), rust = toon(0x8a5038), chrome = toon(0xd9dde3), ink = toon(0x141022);
  const body = new THREE.Group(); root.add(body);
  body.add(ol(M(new THREE.CylinderGeometry(3.3, 2.5, 5.4, 28), tin, 0, 5.2, 0))); body.add(M(new THREE.CylinderGeometry(3.42, 3.42, 0.5, 28), gold, 0, 7.7, 0)); body.add(M(new THREE.CylinderGeometry(2.62, 2.9, 1.3, 28), rust, 0, 2.2, 0)); body.add(M(new THREE.CylinderGeometry(1.7, 2.1, 1.6, 20), tinD, 0, 0.9, 0)); for (const y of [0.5, 1.0, 1.5]) body.add(M(new THREE.TorusGeometry(2, 0.16, 8, 28).rotateX(Math.PI / 2), gold, 0, y, 0)); body.add(M(new THREE.CylinderGeometry(2.76, 2.76, 0.36, 28), gold, 0, 3.1, 0));
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; body.add(M(new THREE.SphereGeometry(0.13, 8, 6), chrome, Math.cos(a) * 3.44, 7.7, Math.sin(a) * 3.44)); }
  for (const s of [-1, 1]) { body.add(ol(M(new THREE.SphereGeometry(1.25, 20, 14), gold, 3.9 * s, 7.4, 0))); body.add(M(new THREE.CylinderGeometry(0.4, 0.5, 3, 12), rust, 1.6 * s, 9.2, -2)); }
  // the chest: a dark hollow with a grille of gold bars
  body.add(M(new THREE.CylinderGeometry(1.35, 1.35, 0.3, 28).rotateX(Math.PI / 2), gold, 0, 5.4, 3.0)); body.add(M(new THREE.CylinderGeometry(1.15, 1.15, 0.34, 28).rotateX(Math.PI / 2), ink, 0, 5.4, 3.02)); const cage = cageMesh(0.8, 1.6); cage.position.set(0, 4.6, 3.35); body.add(cage); const crack = new THREE.Group(); body.add(crack);
  for (let i = 0; i < 3; i++) { const c = M(new THREE.BoxGeometry(0.09, 1.1, 0.05), hdr(0xff9a40, 2), (i - 1) * 0.55, 5.4 + (i % 2) * 0.3, 4.2); c.rotation.z = (i - 1) * 0.5; c.visible = false; crack.add(c); }
  // the head: the one on the plaza, polished up
  const head = new THREE.Group(); head.position.y = 8.6; root.add(head); const dome = ol(M(new THREE.SphereGeometry(2.5, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.62), tin, 0, 1.6, 0)); dome.scale.y = 0.9; head.add(dome);
  head.add(M(new THREE.CylinderGeometry(2.3, 1.8, 1.4, 32), rust, 0, 0.7, 0)); head.add(M(new THREE.TorusGeometry(2.4, 0.14, 8, 40).rotateX(Math.PI / 2), chrome, 0, 1.42, 0)); head.add(M(new THREE.BoxGeometry(3.4, 1.6, 0.4), chrome, 0, 2.3, 1.95)); head.add(M(new THREE.BoxGeometry(3.1, 1.35, 0.5), ink, 0, 2.3, 2.06));
  const eyes = [-1, 1].map((s) => { const e = M(new THREE.CylinderGeometry(0.4, 0.4, 0.12, 20).rotateX(Math.PI / 2), hdr(0xffa020, 2), 0.75 * s, 2.35, 2.34); head.add(e); return e; }), lids = [-1, 1].map((s) => { const e = M(new THREE.BoxGeometry(1, 0.5, 0.1), ink, 0.75 * s, 2.85, 2.42); e.rotation.z = -0.35 * s; head.add(e); return e; });
  for (const s of [-1, 1]) { head.add(M(new THREE.CylinderGeometry(0.72, 0.82, 0.5, 20).rotateZ(Math.PI / 2), tinD, 2.45 * s, 1.8, 0)); } for (let i = -3; i <= 3; i++) head.add(M(new THREE.BoxGeometry(0.17, 0.62, 0.2), chrome, i * 0.34, 0.75, 2.05));
  // the cockpit: a glass dome where the hat was, a gold lamp in front
  head.add(ol(M(new THREE.CylinderGeometry(1.25, 1.4, 0.5, 24), gold, 0, 3.95, 0))); const glass = new THREE.Mesh(new THREE.SphereGeometry(1.15, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xc8f0ff, transparent: true, opacity: 0.28, depthWrite: false })); glass.position.y = 4.2; glass.scale.y = 1.35; head.add(glass); const gm = giltModel(); gm.g.scale.setScalar(0.72); gm.g.position.set(0, 3.55, -0.1); head.add(gm.g);
  const lampA = new THREE.Group(); lampA.position.set(0, 4.05, 1.3); head.add(lampA); lampA.add(M(new THREE.CylinderGeometry(0.34, 0.24, 0.5, 14).rotateX(Math.PI / 2), gold, 0, 0, 0.1)); const eye = M(new THREE.SphereGeometry(0.3, 16, 12), hdr(0x805010, 1), 0, 0, 0.36); lampA.add(eye);
  const moving = [cage, crack, head]; for (const o of [cage]) o.traverse((q) => { q.castShadow = false; }); bakeGroup(body, moving); bakeGroup(head, [...eyes, ...lids, glass, gm.g, lampA]);
  // arms: two tubes and a fist each, aimed every frame
  const tube = (r0, r1) => new THREE.CylinderGeometry(r0, r1, 1, 14).translate(0, -0.5, 0); const arms = [0, 1].map(() => { const up = ol(M(tube(0.62, 0.72), tinD), 0.04), lo = ol(M(tube(0.72, 0.86), tin), 0.04), el = ol(M(new THREE.SphereGeometry(0.95, 16, 12), gold), 0.04), f = new THREE.Group(); f.add(ol(M(new THREE.BoxGeometry(2.5, 1.9, 2.3), tin, 0, 0.95, 0), 0.05)); f.add(M(new THREE.CylinderGeometry(1.05, 1.05, 0.4, 18), gold, 0, 2, 0)); for (let i = -1; i <= 1; i++) f.add(M(new THREE.BoxGeometry(0.66, 0.66, 0.5), tinD, i * 0.8, 0.6, 1.25)); bakeGroup(f); root.add(up, lo, el, f); return { up, lo, el, f }; });
  return { root, body, head, cage, cracks: crack.children, eyes, lids, gm, lampA, eye, arms, glass };
}

export class Clanky {
  constructor(game, works) {
    this.g = game; this.w = works; this.C = works.hall.clone(); this.md = model(); this.md.root.position.copy(this.C).setY(1.1); this.md.root.visible = false; game.scene.add(this.md.root);
    this.yaw = 0; this.t = 0; this.phase = 'wait'; this.live = false; this.hands = [0, 1].map((i) => ({ i, p: REST[i].clone(), st: 'rest', t: 0, dmg: 0 }));
    this.rails = [0, 1].map((i) => { const r = new Rail([V3(), V3(0, 1, 1), V3(0, 2, 2)], { name: 'Clanky\'s Arm' }); r.enabled = false; r.ref = { onGrind: () => {}, onGrindTick: (pl) => this.climb(i, pl) }; game.world.rails.push(r); return r; });
    const cw = game.world; this.cols = [cw.add({ type: 'cyl', x: this.C.x, z: this.C.z, y0: 1.2, y1: 9, r: 3.2, tags: { noCling: true, noWallride: true } })]; this.fcols = [0, 1].map(() => cw.add({ type: 'box', x: 0, z: 0, y0: 0, y1: 1.9, hx: 1.2, hz: 1.1, tags: { noCling: true } })); for (const c of [...this.cols, ...this.fcols]) c.enabled = false;
    this.ringM = new THREE.Mesh(new THREE.TorusGeometry(1, 0.16, 6, 48).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb03a).multiplyScalar(1.8), transparent: true, opacity: 0.9 })); this.ringM.visible = false; game.scene.add(this.ringM); this.ring = null;
    this.mark = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.9, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff4040).multiplyScalar(1.6), transparent: true, opacity: 0.8, depthWrite: false })); this.mark.visible = false; game.scene.add(this.mark);
    const bg = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true).translate(0, 0.5, 0), bm = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false }); this.beams = [0xffe080, 0xff9a30, 0xd8f8ff, 0xff3030].map((c, i) => { const m = new THREE.Mesh(bg, bm(c, [1, 0.45, 0.9, 0.5][i])); m.frustumCulled = false; m.visible = false; game.scene.add(m); return m; });
    // a bright line up a stuck arm: that's a rail
    this.strips = [0, 1].map(() => [0, 1].map(() => { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 8).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0xffffff })); o.visible = false; o.frustumCulled = false; game.scene.add(o); return o; }));
    this.dir = V3(0, -0.3, 1); this.mercy = 0; this.hold = null; this.wave = 0;
  }
  get s() { return this.g.act3.s; }
  // where a point in Clanky's own space is in the world (he turns on his waist)
  at(v) { return v.clone().applyAxisAngle(UP, this.yaw).add(this.md.root.position); }
  setCols(on) { this.cols[0].enabled = on; if (!on) { for (const c of this.fcols) c.enabled = false; for (const r of this.rails) r.enabled = false; } }
  reset() { this.hands.forEach((h) => { h.st = 'rest'; h.t = 1 + h.i; }); this.ring = null; this.ringM.visible = this.mark.visible = false; this.volley = null; this.heat = 0; this.hideBeams(); for (const r of this.rails) r.enabled = false; for (const c of this.fcols) c.enabled = false; this.sweep = null; this.cd = 1.6; }
  hideBeams() { for (const b of this.beams) b.visible = false; }

  // Kip walks in: the doors, the size of him, Moxie
  start() {
    const g = this.g, P = g.player; this.live = true; this.s.step = 'clanky'; this.s.boss ??= { cage: 3, pads: [0, 0], hits: 2, phase: 1 }; const B = this.s.boss; this.setCols(true); this.reset(); P.checkpoint.set(this.C.x, 0.05, -71); P.checkYaw = Math.PI; P.hearts = P.maxHearts; g.hud.hearts(P.hearts, P.maxHearts); g.audio.playTrack('boss'); g.save();
    const go = () => { this.phase = B.phase === 1 ? 'fists' : B.pads.every(Boolean) ? (B.hits > 0 ? 'lamp' : 'bow') : 'plates'; this.hint(); };
    if (this.s.met) { go(); return; } this.s.met = true; this.phase = 'intro'; P.setMode('foot', true); P.pos.set(this.C.x, 0, -76); P.state = 'ground'; P.vel.set(0, 0, 0); P.yaw = Math.PI; g.combo.reset(); const c = this.C, G = 'Mister Gilt';
    g.cine.play({ id: 'clank', lines: [['~', '', { t: 3.2, pose: 'wary' }], ['Kip', 'Clanky? ...You\'re the one from the PLAZA.', { t: 2.8, pose: 'wary' }], [G, 'Isn\'t he GORGEOUS? Forty feet of the city\'s favourite memory. With a real beating heart.', { t: 4.4 }], ['Moxie', '*boing! boing! boing!*', { t: 1.8, sfx: 'ask' }], ['Kip', 'Hang on, Mox. I\'m coming up.', { t: 2.2, pose: 'point' }]],
      camera: (dt, i, t) => { if (i === 0) g.cine.glide([V3(c.x + 7, 1.4, c.z + 22), V3(c.x, 3, c.z), V3(c.x + 5, 1, c.z + 19), V3(c.x, 10, c.z)], t, 3.4); else if (i === 2) g.cine.frame(this.at(V3(0, 13.4, 0)), V3(0.35, -0.05, 1).normalize(), 4.6, 0.2, t); else if (i === 3) g.cine.frame(this.at(V3(0, 5.4, 3.4)), V3(-0.3, 0, 1).normalize(), 4, 0, t); else g.cine.frame(P.pos.clone().add(V3(0, 1.15, 0)), V3(0.4, 0.05, -1).normalize(), 2.2, 0.1, t); }, onDone: () => { go(); g.camRig.snap(P); g.camRig.yaw = Math.PI; } });
  }
  hint() { const h = this.g.hud, p = this.phase; h.toast(p === 'fists' ? 'When a fist sticks in the floor, ride at it and {grind}: his arm is a rail, all the way up to the cage!' : p === 'plates' ? 'Every form is back! METEOR SLAM the two gold plates (Heavy) to blow his steam' : p === 'lamp' ? 'Gilt\'s lamp is a light beam. Crystal bounces light: face it!' : 'He\'s laid his arms down for you. {grind} up one and ring Gilt\'s bell!', 'good', { now: true }); }
  leave() { this.live = false; this.md.root.visible = this.s.step === 'done'; this.setCols(false); this.reset(); if (this.phase !== 'over') this.phase = 'wait'; }
  objective() {
    const B = this.s.boss, at = this.C.clone().setY(7); if (!B || !this.live) return { text: 'Into the furnace hall', at: this.C.clone().add(V3(0, 5, 36)) };
    return { text: this.phase === 'fists' ? `Free Moxie: grind a stuck arm up to the cage (${3 - B.cage}/3)` : this.phase === 'plates' ? `Meteor-slam the gold plates (${B.pads.filter(Boolean).length}/2)` : this.phase === 'lamp' ? `Ride Crystal and bounce the beam back (${2 - B.hits}/2)` : 'Grind Clanky\'s arm up to Gilt', at: this.phase === 'plates' ? this.w.ref.pads[B.pads[0] ? 1 : 0].p.clone().setY(2.5) : at };
  }

  // up the arm: it carries him, whatever his speed; at the shoulder he smashes into the cage (or, at the end, Gilt)
  climb(i, pl) {
    const r = this.rails[i]; pl.railDir = 1; pl.railSpeed = 11.5; pl.balance *= 0.9; pl.balVel *= 0.8; if (pl.railS < r.length - 0.6) return;
    const g = this.g, out = this.at(V3(0, 0, 1)).sub(this.md.root.position).normalize(); pl.state = 'air'; pl.railCD = 0.8; pl.vel.copy(out).multiplyScalar(9).setY(9); pl.pos.y += 0.4; pl.invuln = 2; r.enabled = false; this.fcols[i].enabled = false; this.hands[i].st = 'back'; this.hands[i].t = 0;
    if (this.phase === 'bow') { g.combo.add('RANG HIS BELL', 5000); this.win(); return; } this.crack(1, 'Cage Crack');
  }
  crack(n, label) {
    const g = this.g, B = this.s.boss; if (this.phase !== 'fists') return; B.cage -= n; this.md.cracks.forEach((c, k) => { c.visible = k < 3 - B.cage; }); g.combo.add(label, 900); g.audio.smash(); g.audio.clank(); g.fx.addShake(0.7); g.slowBeat = 0.35; g.fx.burst(this.at(V3(0, 5.4, 4)), [0xffc93a, 0xffffff], 30, 9); g.fx.debris(this.at(V3(0, 5, 4)), 0xffc93a, 10, 8); g.input.rumble(0.7, 1, 300);
    if (B.cage > 0) { g.hud.toast(`CRACK! ${B.cage} more`, 'good', { now: true }); g.save(); return; } this.free();
  }
  free() {
    const g = this.g, P = g.player, B = this.s.boss; B.phase = 2; B.cage = 0; this.reset(); this.phase = 'intro'; this.md.cage.visible = false; let out = 0; const from = this.at(V3(0, 5.4, 4));
    this.later = { t: 0.7, fn: () => { P.setMode('foot', true); P.pos.set(this.C.x + 3, 0, this.C.z + 15); P.vel.set(0, 0, 0); P.state = 'ground'; P.yaw = 0.4; g.combo.bank(); const to = P.pos.clone().add(V3(1.2, 0.45, 0.3)); g.act3.freeMoxie(); g.moxie.pos.copy(from);
      g.cine.play({ id: 'free', lines: [['Moxie', '*BOING!*', { t: 1.8, sfx: 'boing' }], ['Kip', 'MOXIE! You okay? You look okay. Are you okay?', { t: 3, pose: 'celebrate' }], ['Moxie', '*boing.* (Moxie glares up at the glass dome. She goes red. Then grey. Then glass.)', { t: 3, sfx: 'grr' }], ['Kip', 'Yeah. All of them. Let\'s use ALL of them.', { t: 2.6, pose: 'point' }]],
        camera: (dt, i, t) => { out = i === 0 ? Math.min(1, t / 1.1) : 1; const p = from.clone().lerp(to, out).add(V3(0, Math.sin(out * Math.PI) * 4 + (i ? Math.abs(Math.sin(t * 5)) * 0.3 : 0), 0)); g.moxie.pos.copy(p); g.moxie.vel.set(0, 0, 0); g.moxie.group.position.copy(p); if (i === 0) g.cine.glide([V3(this.C.x + 8, 2.4, this.C.z + 22), from, V3(this.C.x + 7, 1.6, this.C.z + 20), to], t, 1.6); else if (i === 2) g.cine.frame(to.clone(), V3(0.3, 0.1, 1).normalize(), 1.7, 0.1, t); else g.cine.frame(P.pos.clone().add(V3(0.3, 1.0, 0)), V3(0.3, 0.05, 1).normalize(), 2.5, 0.1, t); }, onDone: () => { this.phase = 'plates'; P.hearts = P.maxHearts; g.hud.hearts(P.hearts, P.maxHearts); this.hint(); g.camRig.snap(P); g.camRig.yaw = Math.PI; g.save(); } }); } };
  }
  impact(pos, kind) {
    if (!this.live || this.phase !== 'plates') return; const g = this.g, B = this.s.boss; this.w.ref.pads.forEach((p, i) => { if (B.pads[i] || Math.hypot(p.p.x - pos.x, p.p.z - pos.z) > 3) return; if (kind !== 'meteor') { if (kind === 'pound' && !this._ph) { this._ph = 1; g.hud.toast('It wants something HEAVIER. ({form3}, then {grind} in the air)'); } return; }
      B.pads[i] = 1; g.combo.add('Steam Blown', 900); g.audio.smash(); g.audio.noise(1.6, 3000, 0.4, 'highpass'); g.fx.addShake(0.9); g.fx.burst(p.p.clone().add(V3(0, 0.6, 0)), 0xffffff, 40, 12, { kind: 0, size: 4, grav: 2, up: 2, life: 1.4 }); this.stun = 2.6; g.save();
      if (B.pads.every(Boolean)) { this.phase = 'lamp'; this.reset(); this.cd = 2.5; this.hint(); } else g.hud.toast('One down! Now the other one', 'good', { now: true }); });
  }
  bounced() { const g = this.g, B = this.s.boss; B.hits--; this.heat = 0; this.volley = null; this.hideBeams(); this.stun = 2.6; this.cd = 3; g.combo.add('Lamp Overload', 1200); g.audio.smash(); g.audio.shatter(); g.fx.addShake(0.9); g.slowBeat = 0.35; g.fx.burst(this.lamp(), [0xffffff, 0xffe080], 36, 9); g.save(); if (B.hits <= 0) { this.phase = 'bow'; this.reset(); g.audio.playTrack('reveal'); this.hint(); } else g.hud.toast('Right in the monocle! Once more!', 'good', { now: true }); }
  win() { const g = this.g; if (this.phase === 'over') return; this.phase = 'over'; this.setCols(false); this.reset(); g.audio.tone(1175, 1175, 1.6, 'sine', 0.2); g.audio.tone(1568, 1568, 1.8, 'sine', 0.14, 0.05); g.audio.smash(); g.slowBeat = 0.8; g.fx.addShake(1.1); g.fx.burst(this.at(V3(0, 13, 1)), [0xffd23f, 0xffffff, 0xff4fa3], 60, 13); this.later = { t: 1.4, fn: () => { g.combo.bank(); g.hud.challenge(false); g.act3.sceneEnding(); } }; }

  update(dt) {
    const g = this.g, P = g.player, md = this.md; this.t += dt; const step = this.s.step, near = P.pos.z < -62; md.root.visible = near || this.live || step === 'done';
    if (this.later) { this.later.t -= dt; if (this.later.t <= 0) { const f = this.later.fn; this.later = null; f(); } }
    if (!this.live && step !== 'done' && this.w.open >= 3 && P.pos.z < -68 && !g.cine.on && !g.dlg && P.grounded) this.start();
    g.camRig.boss = damp(g.camRig.boss, this.live && this.phase !== 'over' ? 1 : 0, 1.5, dt);
    const busy = g.cine.on || g.dlg || g.talking; if (this.live && !busy && this.phase !== 'over' && this.phase !== 'intro') this.think(dt); this.pose(dt);
  }
  think(dt) {
    const g = this.g, P = g.player; if (P.hearts <= 0) { if (!this._down) { this._down = true; this.reset(); this.cd = 4; } return; } if (this._down) { this._down = false; this.cd = 2.5; this.hint(); }
    this.stun = Math.max(0, (this.stun || 0) - dt); this.updateRing(dt); const loc = P.pos.clone().sub(this.md.root.position), want = Math.atan2(loc.x, loc.z), pinned = this.hands.some((h) => h.st !== 'rest' && h.st !== 'back'); if (!pinned && !this.sweep) this.yaw += clamp(wrapAngle(want - this.yaw), -1.3 * dt, 1.3 * dt);
    this.hands.forEach((h) => this.hand(h, dt)); if (this.phase === 'bow') return;
    if (this.phase === 'lamp') { this.beam(dt); }
    if (this.stun > 0 || this.volley) return; this.cd -= dt; if (this.cd > 0 || pinned || this.sweep) return;
    if (this.phase === 'lamp') { this.volley = { t: 0 }; this.cd = 2.4; this.dir.copy(this.aim().sub(this.lamp()).normalize()); g.audio.tone(300, 900, 1.1, 'sine', 0.1); return; }
    const d = Math.hypot(loc.x, loc.z); if (this.phase === 'plates' && Math.random() < 0.4 && d < 19) { this.sweep = { t: 0, s: Math.random() < 0.5 ? 1 : -1 }; g.audio.tone(80, 200, 0.9, 'sawtooth', 0.14); return; }
    const side = wrapAngle(want - this.yaw) >= 0 ? 0 : 1, h = this.hands[side]; h.st = 'raise'; h.t = 0; h.tg = null; g.audio.tone(90, 190, 0.9, 'sawtooth', 0.12);
  }
  hand(h, dt) {
    const g = this.g, P = g.player, r = this.rails[h.i], col = this.fcols[h.i]; h.t += dt; const root = this.md.root.position, toLocal = (w) => w.clone().sub(root).applyAxisAngle(UP, -this.yaw);
    if (this.phase === 'bow') { h.st = 'laid'; const tg = V3(h.i ? -7 : 7, -1.1, 12); h.p.lerp(tg, Math.min(1, dt * 2)); if (h.p.distanceTo(tg) < 0.6) this.bridge(h, r); return; }
    if (h.st === 'raise') { const T = this.phase === 'fists' ? 1.15 : 0.95; if (h.t < T - 0.28 || !h.tg) { const l = toLocal(P.pos), d = Math.hypot(l.x, l.z) || 1, k = clamp(d, R0, R1) / d; h.tg = V3(l.x * k, -1.1, l.z * k); } h.p.lerp(h.tg.clone().setY(8.5), Math.min(1, dt * 6)); const m = this.at(h.tg); this.mark.visible = true; this.mark.position.set(m.x, 0.06, m.z); this.mark.scale.setScalar(1 + 0.35 * Math.sin(this.t * 16)); if (h.t > T) { h.st = 'slam'; h.t = 0; } }
    else if (h.st === 'slam') { h.p.lerp(h.tg, Math.min(1, dt * 26)); if (h.t > 0.13) { h.p.copy(h.tg); h.st = 'stuck'; h.t = 0; this.mark.visible = false; const w = this.at(h.tg).setY(0.05); g.fx.addShake(0.6); g.audio.smash(); g.fx.dust(w, 16); g.fx.ring(w, 0xffb03a, 4); g.input.rumble(0.5, 0.9, 250); this.ring = { c: w.clone(), r: 1.6 }; if (Math.hypot(P.pos.x - w.x, P.pos.z - w.z) < 2.3 && P.pos.y < 2.2) P.hurt(w); } }
    else if (h.st === 'stuck') { const T = this.phase === 'fists' ? 4.2 : 1.3, w = this.at(h.p); col.enabled = true; col.x = w.x; col.z = w.z; col.setYaw(this.yaw); if (this.phase === 'fists') { this.bridge(h, r); const a = P.attack(), d = Math.hypot(P.pos.x - w.x, P.pos.z - w.z); h.cd = Math.max(0, (h.cd || 0) - dt); if (a && P.state !== 'grind' && d < 2.7 && P.pos.y < 2.6 && !h.cd) { h.cd = 0.6; h.dmg++; g.audio.clank(); g.fx.sparks(w.clone().setY(1.2), V3(0, 0, 1), 10); g.combo.add('Knuckle Rap', 150); if (h.dmg >= 4) { h.dmg = 0; h.st = 'back'; h.t = 0; this.crack(1, 'Rattled the Cage'); return; } } if (P.state === 'grind' && P.rail === r) return; } if (h.t > T) { h.st = 'back'; h.t = 0; } }
    else if (h.st === 'back') { r.enabled = false; col.enabled = false; h.p.lerp(REST[h.i], Math.min(1, dt * 3)); if (h.t > 1.1) { h.st = 'rest'; h.t = 0; this.cd = Math.max(this.cd, this.phase === 'fists' ? 1.1 : 0.8); } }
    else { col.enabled = false; h.p.lerp(REST[h.i].clone().add(V3(0, Math.sin(this.t * 1.6 + h.i * 2) * 0.3, 0)), Math.min(1, dt * 3)); }
  }
  // a stuck (or offered) arm is a rail: from the floor in front of the knuckles, over the fist, up to the shoulder
  bridge(h, r) {
    const out = V3(h.p.x, 0, h.p.z).normalize(), P = r.points; P[0].copy(this.at(h.p.clone().addScaledVector(out, 2.3))).setY(0.24); /* low enough to catch without an ollie */ P[1].copy(this.at(h.p.clone().add(V3(0, 2.8, 0)))); P[2].copy(this.at(SH[h.i].clone().add(V3(0, 1.15, 0.5)))); let s = 0;
    r.segs.forEach((g, k) => { g.a = P[k]; g.b = P[k + 1]; g.len = P[k].distanceTo(P[k + 1]); g.dir.copy(P[k + 1]).sub(P[k]).divideScalar(g.len || 1); g.s0 = s; s += g.len; }); r.length = s; r.box.setFromPoints(P).expandByScalar(2.4); r.enabled = true;
    // grind pressed anywhere round the knuckles hooks him on: this is the whole trick of the fight, so it's never fussy
    const pl = this.g.player, inp = this.g.input; if (pl.state === 'grind' || pl.railCD > 0 || !pl.unlocked.board || !(inp.pressed('grind', 0.3) || inp.held.grind) || pl.pos.y > 4) return;
    const near = { point: V3(), dist: 0, s: 0, seg: null, dy: 0 }; r.nearest(pl.pos, near); if (near.dist > 2.4 || pl.pos.distanceTo(P[0]) > 3.4) return;
    inp.consume('grind'); if (pl.mode !== 'board') pl.setMode('board'); pl.startGrind(r, near); pl.railDir = 1;
  }
  elbow(h) { const s = SH[h.i], f = h.p.clone().add(V3(0, 1.9, 0)), m = s.clone().lerp(f, 0.5); if (h.st !== 'stuck' && h.st !== 'laid') { m.y += 1.1; m.x += (h.i ? -1 : 1) * 1.2; } return m; }
  updateRing(dt) { const r = this.ring; if (!r) { this.ringM.visible = false; return; } const pr = r.r, P = this.g.player; r.r += dt * 11; const d = Math.hypot(P.pos.x - r.c.x, P.pos.z - r.c.z); if (d >= pr - 0.35 && d <= r.r + 0.35 && P.pos.y < 0.45 && P.hurt(r.c)) this.g.hud.toast('Jump the shockwaves!'); this.ringM.visible = true; this.ringM.position.set(r.c.x, 0.25, r.c.z); this.ringM.scale.setScalar(r.r); this.ringM.material.opacity = 0.9 * (1 - r.r / 13); if (r.r > 13) this.ring = null; }
  lamp() { return this.md.eye.getWorldPosition(V3()); }
  aim() { const m = this.g.moxie; return m.state === 'ridden' ? m.pos.clone() : this.g.player.pos.clone().add(V3(0, 1, 0)); }
  seg(m, o, d, len, r) { m.visible = true; m.position.copy(o); m.quaternion.setFromUnitVectors(UP, d); m.scale.set(r, len, r); }
  beam(dt) {
    const g = this.g, P = g.player, mx = g.moxie, v = this.volley, [a, b, c, s] = this.beams; if (!v) { this.hideBeams(); this.heat = Math.max(0, (this.heat || 0) - dt); return; } v.t += dt; const eye = this.lamp(), want = this.aim().sub(eye).normalize(), ang = this.dir.angleTo(want); if (ang > 1e-4) this.dir.applyAxisAngle(V3().crossVectors(this.dir, want).normalize(), Math.min(ang, (v.t < 1.2 ? 3 : 0.6) * dt)); const len = this.dir.y < -0.01 ? Math.min(60, eye.y / -this.dir.y) : 60; if (v.t < 1.2) { a.visible = b.visible = c.visible = false; this.seg(s, eye, this.dir, len, 0.05); return; } s.visible = false;
    const oc = eye.clone().sub(mx.pos), bb = oc.dot(this.dir), cc = oc.lengthSq() - (mx.radius * 1.3) ** 2, disc = bb * bb - cc; let end = len, hit = false; if (disc > 0 && -bb - Math.sqrt(disc) > 0 && mx.state === 'ridden') { end = -bb - Math.sqrt(disc); const te = V3(eye.x - mx.pos.x, 0, eye.z - mx.pos.z).normalize(); hit = mx.form === 'crystal' && Math.sin(P.yaw) * te.x + Math.cos(P.yaw) * te.z > 0.7; }
    const ch = P.pos.clone().add(V3(0, 1.1, 0)), tc = ch.clone().sub(eye).dot(this.dir), miss = eye.clone().addScaledVector(this.dir, clamp(tc, 0, end)).distanceTo(ch); if (!hit && tc > 0 && tc <= end + 0.5 && miss < 0.8) P.hurt(eye); this.seg(a, eye, this.dir, end, 0.12); this.seg(b, eye, this.dir, end, 0.42); c.visible = false;
    if (hit) { const bk = eye.clone().sub(mx.pos), l = bk.length(); this.seg(c, mx.pos, bk.normalize(), l, 0.3); this.heat = (this.heat || 0) + dt; g.combo.flow('Reflect', 300, dt); if (Math.random() < 0.5) g.fx.sparks(eye, bk.clone().negate(), 2); if (this.heat > 1) { this.bounced(); return; } } if (v.t > 4) { this.volley = null; this.hideBeams(); }
  }
  pose(dt) {
    const md = this.md, C = this.C, stun = (this.stun || 0) > 0 && this.live, calm = this.phase === 'bow' || this.phase === 'over' || this.mercy; const sw = this.sweep;
    if (sw) { sw.t += dt; const k = sw.t, h = this.hands[sw.s > 0 ? 0 : 1], P = this.g.player; if (k < 0.8) h.p.lerp(V3(13 * (sw.s > 0 ? 1 : -1), 0.2, 2), Math.min(1, dt * 5)); else { const a = (sw.s > 0 ? 0 : Math.PI) + (k - 0.8) / 1.5 * Math.PI * sw.s; h.p.set(Math.cos(a) * 14, 0.2, Math.sin(a) * 14); const w = this.at(h.p); if (Math.random() < 0.6) this.g.fx.dust(w.clone().setY(0.1), 1); const l = P.pos.clone().sub(md.root.position).applyAxisAngle(UP, -this.yaw), pa = Math.atan2(l.z, l.x), d = Math.hypot(l.x, l.z); if (d < 16 && d > 6 && Math.abs(wrapAngle(pa - a)) < 0.16 && P.pos.y < 1.9) { if (P.hurt(w)) this.g.hud.toast('Jump the sweep!'); } } if (k > 2.4) { this.sweep = null; h.st = 'back'; h.t = 0; this.cd = 1.4; } }
    md.root.rotation.y = this.yaw; md.body.scale.y = 1 + Math.sin(this.t * (this.live ? 3 : 1.4)) * 0.008; md.head.rotation.x = damp(md.head.rotation.x, stun ? 0.4 : calm ? 0.22 : 0, 4, dt); md.head.rotation.z = stun ? Math.sin(this.t * 18) * 0.05 : Math.sin(this.t * 0.9) * 0.03;
    md.lids.forEach((l, i) => { l.position.y = damp(l.position.y, calm ? 3.4 : 2.85, 4, dt); l.rotation.z = calm ? 0 : -0.35 * (i ? 1 : -1); }); md.eyes.forEach((e) => { e.material.color.set(calm ? 0xffe35a : stun ? 0x6a4a20 : 0xff9020).multiplyScalar(calm ? 1.8 : 2.1); }); md.gm.g.visible = this.phase !== 'over' && !this.mercy && this.s.step !== 'done'; md.glass.visible = md.gm.g.visible; const gt = this.t * 6; md.gm.armL.rotation.set(-1 + Math.sin(gt) * 0.3, 0, -0.5); md.gm.armR.rotation.set(-1.2 + Math.cos(gt * 0.8) * 0.3, 0, 0.3); md.gm.head.rotation.z = Math.sin(gt * 0.6) * 0.12;
    const ch = this.volley ? Math.min(1, this.volley.t / 1.2) : 0; md.eye.material.color.setRGB(0.5 + ch * 3 + (this.heat || 0), 0.3 + ch * 2.4 + (this.heat || 0), 0.06 + ch); md.eye.scale.setScalar(1 + ch * 0.3 + (this.heat || 0) * 0.6); if (this.phase === 'lamp') { const a = md.lampA, w = this.volley ? this.dir.clone().applyAxisAngle(UP, -this.yaw) : V3(0, -0.4, 1); a.quaternion.setFromUnitVectors(V3(0, 0, 1), w.normalize()); }
    if (this.hold) this.hands[1].p.copy(this.hold.clone().sub(md.root.position).applyAxisAngle(UP, -this.yaw)); else if (this.mercy || this.s.step === 'done') { this.hands[1].p.lerp(REST[1], Math.min(1, dt * 3)); this.hands[0].p.lerp(REST[0], Math.min(1, dt * 3)); } if (this.wave) this.hands[0].p.lerp(V3(6.5 + Math.sin(this.t * 6) * 1.6, 13, 3), Math.min(1, dt * 5));
    for (const h of this.hands) { const A = md.arms[h.i], s = SH[h.i], e = this.elbow(h), f = h.p.clone().add(V3(0, 1.9, 0)); const put = (m, p, q) => { m.position.copy(p); const d = q.clone().sub(p), l = d.length(); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(V3(0, -1, 0), d.normalize()); }; put(A.up, s, e); put(A.lo, e, f); A.el.position.copy(e); A.f.position.copy(h.p); }
    this.rails.forEach((r, i) => this.strips[i].forEach((o, k) => { o.visible = r.enabled; if (!r.enabled) return; const q = r.segs[k]; o.position.copy(q.a).addScaledVector(q.dir, k ? 0 : 0.1); o.quaternion.setFromUnitVectors(UP, q.dir); o.scale.set(1, q.len, 1); o.material.color.setHex(0x3ff2d6).multiplyScalar(1.5 + 0.9 * Math.sin(this.t * 9 - k * 1.4)); }));
    // Moxie, rattling her cage
    const mx = this.g.moxie, caged = this.s.boss ? this.s.boss.cage > 0 : true; md.cage.visible = caged && this.s.step !== 'done'; if (mx.away && (this.live || this.g.player.pos.z < -62) && caged && this.here) { mx.group.visible = true; mx.group.position.copy(this.at(V3(Math.sin(this.t * 3) * 0.12, 5.35 + Math.abs(Math.sin(this.t * 4.4)) * 0.3, 3.5))); }
    this.w.ref.pads.forEach((p, i) => { const on = this.phase === 'plates' && !this.s.boss?.pads[i], down = !!this.s.boss?.pads[i]; p.cap.position.y = damp(p.cap.position.y, down ? 0.16 : 0.28, 8, dt); p.cap.material.emissive.setHex(on ? (Math.sin(this.t * 8) > 0 ? 0xa06000 : 0x503000) : 0); });
    void C;
  }
  get here() { return this.g.player.pos.x > 2600; }
}
