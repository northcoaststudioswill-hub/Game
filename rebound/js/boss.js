// GRIMLAMP: the scrap walker that has been drinking Scrap City's light. It squats, dark, in the dirt lot
// between the construction site and the Deep End until LUX Lightworks is running again.
// The fight takes three of Moxie's forms:
//   1. Heavy:   it stomps shockwaves (jump them). Meteor-slam each planted foot to crack it.
//   2. Sticky:  both feet cracked, it drops to its knees for a while. Climb its back and yank the fuse.
//   3. Crystal: its lamp head opens and fires a tracking beam. Ride the gem, face the eye, and the beam
//               bounces back into it. Three overloads and it's done.
import * as THREE from 'three';
import { toon, outline } from './materials.js';
import { damp, clamp, wrapAngle } from './util.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const ARENA = V3(84, 0, 44);
const ROAM = 10, WAKE_R = 19, LEASH = 34;
const HIP_Y = 4.8, KNEEL_Y = 1.4, BODY_H = 2.8, HEAD_UP = 1.2;
const KNEEL_SECS = 15, OVERLOADS = 3;
const UP = V3(0, 1, 0);
function ol(mesh, w = 0.04) { mesh.add(new THREE.Mesh(mesh.geometry, outline(w))); return mesh; }
const M = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; return m; };

function grimModel() {
  const rust = toon(0x8a4a2e), iron = toon(0x3a3540), plate = toon(0x5a5f6a), lampOff = toon(0x2a2420);
  const root = new THREE.Group();
  // the body: a riveted boiler with lamp posts bent out of its back like spines
  const body = new THREE.Group(); root.add(body);
  body.add(ol(M(new THREE.BoxGeometry(3.4, BODY_H, 2.8), rust, 0, BODY_H / 2, 0)));
  body.add(ol(M(new THREE.BoxGeometry(3.6, 0.35, 3.0), plate, 0, 0.18, 0), 0.03));
  body.add(ol(M(new THREE.BoxGeometry(2.2, 1.0, 0.2), plate, 0, 1.4, 1.45), 0.02)); // chest plate
  const spines = [];
  for (const [x, lean] of [[-1.1, -0.35], [0, 0], [1.1, 0.35]]) {
    const post = M(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 8), iron, x, BODY_H + 0.7, -1.1); post.rotation.set(-0.5, 0, lean); body.add(post);
    const bulb = M(new THREE.SphereGeometry(0.26, 12, 8), toon(0x403830, { emissive: 0x000000 }), x + Math.sin(lean) * -1.05, BODY_H + 1.65, -1.65); body.add(bulb); spines.push(bulb);
  }
  // the fuse: a fat glass cartridge on its back, reachable only when it kneels
  const fuse = M(new THREE.CylinderGeometry(0.28, 0.28, 1.1, 12), new THREE.MeshStandardMaterial({ color: 0xffd060, emissive: 0x806010, roughness: 0.2, transparent: true, opacity: 0.85 }), 0.9, BODY_H + 0.35, 0.3); fuse.rotation.z = Math.PI / 2; body.add(fuse);
  for (const sx of [0.3, 1.5]) body.add(M(new THREE.BoxGeometry(0.12, 0.5, 0.5), iron, sx, BODY_H + 0.25, 0.3));
  // the head: a streetlamp hood on a neck, with a shutter over the eye
  const head = new THREE.Group(); head.position.set(0, BODY_H + HEAD_UP * 0.3, 0.9); body.add(head);
  head.add(M(new THREE.CylinderGeometry(0.22, 0.28, HEAD_UP, 8), iron, 0, HEAD_UP / 2, -0.4));
  const hood = ol(M(new THREE.SphereGeometry(1.1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(0x2f5a4a), 0, HEAD_UP + 0.2, 0.1)); hood.scale.set(1, 0.7, 1.3); head.add(hood);
  const eye = M(new THREE.SphereGeometry(0.55, 16, 10), new THREE.MeshBasicMaterial({ color: 0x302820 }), 0, HEAD_UP + 0.05, 0.55); eye.scale.set(1, 0.6, 1); head.add(eye);
  const lid = M(new THREE.BoxGeometry(1.3, 0.15, 1.2), plate, 0, HEAD_UP - 0.2, 0.55); head.add(lid);
  // legs: one cylinder per leg, aimed hip to foot every frame
  const legGeo = new THREE.CylinderGeometry(0.32, 0.42, 1, 10); legGeo.translate(0, -0.5, 0);
  const legs = [0, 1].map(() => { const l = ol(M(legGeo, iron), 0.03); root.add(l); return l; });
  const knees = [0, 1].map(() => { const k = ol(M(new THREE.SphereGeometry(0.5, 12, 8), plate), 0.03); root.add(k); return k; });
  const feet = [0, 1].map(() => {
    const f = new THREE.Group(); root.add(f);
    f.add(ol(M(new THREE.BoxGeometry(1.8, 0.8, 2.2), rust, 0, 0.4, 0.1), 0.03));
    const cap = M(new THREE.CylinderGeometry(0.55, 0.65, 0.22, 14), toon(0xd0a030, { emissive: 0x302000 }), 0, 0.91, 0.1); f.add(cap);
    const crack = M(new THREE.BoxGeometry(1.5, 0.05, 0.12), new THREE.MeshBasicMaterial({ color: 0xff7a20 }), 0, 1.03, 0.1); crack.rotation.y = 0.6; crack.visible = false; f.add(crack);
    for (const sx of [-0.6, 0, 0.6]) f.add(M(new THREE.ConeGeometry(0.18, 0.5, 6).rotateX(Math.PI / 2), iron, sx, 0.25, 1.3));
    return { g: f, cap, crack };
  });
  return { root, body, head, eye, lid, legs, knees, feet, spines, fuse };
}

export class Grimlamp {
  constructor(game) {
    this.g = game;
    this.s = { beaten: false, met: false, reached3: false };
    this.t = 0; this.phase = 'dormant';
  }
  serialize() { return this.s; }
  load(s) { if (s) Object.assign(this.s, s); this.reset(); }
  get active() { return this.phase !== 'dormant' && this.phase !== 'gone'; }

  build() {
    const g = this.g, S = g.scene, cw = g.world;
    this.md = grimModel(); S.add(this.md.root);
    this.pos = ARENA.clone(); this.yaw = Math.PI; this.bodyY = KNEEL_Y;
    this.feet = [0, 1].map((i) => ({ i, p: V3(), from: V3(), to: V3(), stepT: -1, lift: 0, cracked: false }));
    const ref = { boss: true };
    this.footCols = this.feet.map(() => cw.add({ type: 'box', x: 0, z: 0, y0: 0, y1: 0.8, hx: 0.9, hz: 1.1, ref }));
    this.legCols = this.feet.map(() => cw.add({ type: 'cyl', x: 0, z: 0, y0: 0.8, y1: HIP_Y - 0.4, r: 0.42, ref, tags: { noCling: true } }));
    this.bodyCol = cw.add({ type: 'box', x: 0, z: 0, y0: 0, y1: 1, hx: 1.7, hz: 1.4, ref });
    this.headCol = cw.add({ type: 'cyl', x: 0, z: 0, y0: 0, y1: 1, r: 0.95, ref, tags: { noCling: true } });
    // shockwave ring and beam meshes
    this.ringM = new THREE.Mesh(new THREE.TorusGeometry(1, 0.18, 6, 48), new THREE.MeshBasicMaterial({ color: 0xffb03a, transparent: true, opacity: 0.9 }));
    this.ringM.rotation.x = Math.PI / 2; this.ringM.visible = false; S.add(this.ringM);
    const bg = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true); bg.translate(0, 0.5, 0);
    const beamMat = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false });
    this.beams = [[0xfff0b0, 0xff9a30], [0xd8f8ff, 0x6fd0ff]].map(([c1, c2]) => { const a = new THREE.Mesh(bg, beamMat(c1, 1)), b = new THREE.Mesh(bg, beamMat(c2, 0.45)); a.frustumCulled = b.frustumCulled = false; a.visible = b.visible = false; S.add(a); S.add(b); return [a, b]; });
    this.sight = new THREE.Mesh(bg, beamMat(0xff3030, 0.5)); this.sight.frustumCulled = false; this.sight.visible = false; S.add(this.sight);
    this.beamDir = V3(0, -0.3, 1).normalize();
    this.reset();
  }

  // back to the start of the fight (or the start of round 3 once reached), or gone if beaten
  reset() {
    if (!this.md) return;
    this.ring = null; this.volley = null; this.heat = 0; this.stagger = 0; this.dieT = 0;
    this.ringM.visible = false; this.sight.visible = false; this.beams.forEach(([a, b]) => { a.visible = b.visible = false; });
    if (this.s.beaten) { this.phase = 'gone'; this.md.root.visible = false; this.setCols(false); return; }
    this.md.root.visible = true;
    this.pos.copy(ARENA); this.yaw = Math.PI; this.bodyY = KNEEL_Y; this.hp = OVERLOADS;
    this.phase = 'dormant';
    this.feet.forEach((f, i) => { f.cracked = false; f.stepT = -1; f.lift = 0; f.p.copy(this.footHome(i)); });
    this.stompCD = 2.5; this.stomp = null; this.stuck = null;
    this.setCols(true); this.pose(0);
  }
  setCols(on) { for (const c of [...this.footCols, ...this.legCols, this.bodyCol, this.headCol]) c.enabled = on; }
  fwd() { return V3(Math.sin(this.yaw), 0, Math.cos(this.yaw)); }
  right() { return V3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)); }
  footHome(i) { return this.pos.clone().addScaledVector(this.right(), i ? 1.9 : -1.9).addScaledVector(this.fwd(), 0.4).setY(0); }
  eyePos() { return this.md.eye.getWorldPosition(new THREE.Vector3()); }

  // ------------------------------------------------------------------ hooks from the rest of the game
  // Heavy slams crack planted feet; anything else just rings off them.
  impact(pos, kind) {
    if (this.phase !== 'walk') return;
    for (const f of this.feet) {
      if (f.cracked || f.stepT >= 0) continue;
      const d = Math.hypot(pos.x - f.p.x, pos.z - f.p.z);
      if (d > 2.2) continue;
      if (kind === 'meteor') {
        f.cracked = true; this.md.feet[f.i].crack.visible = true; if (this.stuck?.i === f.i) this.stuck = null;
        this.g.audio.smash(); this.g.fx.addShake(0.7); this.g.fx.debris(f.p.clone().setY(1), 0xd0a030, 14, 7);
        this.g.combo.add('Foot Cracked', 600);
        if (this.feet.every((x) => x.cracked)) this.kneel();
        else this.g.hud.toast('CRACK! One foot down. Now the other one!', 'good');
      } else if (kind === 'pound' && !this._clangT) {
        this._clangT = 3; this.g.audio.clank(); this.g.hud.toast('CLANG! Those foot caps need something HEAVIER.');
      }
    }
  }

  // ------------------------------------------------------------------ phases
  wake() {
    const g = this.g;
    this.phase = 'rising'; this.riseT = 0; this.s.met = true;
    g.audio.tone(60, 120, 1.4, 'sawtooth', 0.25); g.fx.addShake(0.6);
    const lines = this.s.reached3 ? [['Kip', 'Round three. Bring the gem, Moxie.']] : [
      ['Kip', 'That pile of lamp posts is... breathing?'],
      ['Moxie', '*!!!* (Every bulb on the thing flickers awake. Every light on the street behind you dims.)'],
      ['Kip', 'It\'s been drinking the city\'s power. Okay. Big feet, little caps. Moxie, get heavy.'],
    ];
    g.dialog(lines, () => { this.phase = this.s.reached3 ? 'beam' : 'walk'; g.hud.toast(this.s.reached3 ? 'Ride Crystal and face its eye to bounce the beam back!' : 'GRIMLAMP! Jump its shockwaves. Meteor-slam its feet (Heavy).'); });
  }
  kneel() {
    this.phase = 'kneel'; this.kneelT = KNEEL_SECS; this.stomp = null; this.ring = null; this.ringM.visible = false;
    this.g.audio.tone(140, 40, 1.2, 'sawtooth', 0.25); this.g.fx.addShake(1);
    this.g.hud.toast('It\'s down! Climb onto its back and yank the fuse (Sticky sticks to anything).', 'good');
  }
  yank() {
    const g = this.g;
    this.phase = 'rising'; this.riseT = 0; this.s.reached3 = true; this.hp = OVERLOADS;
    g.combo.add('Fuse Yank', 1000); g.audio.smash(); g.fx.burst(this.md.fuse.getWorldPosition(V3()), [0xffd060, 0xffffff], 30, 7);
    this.md.fuse.visible = false;
    const p = g.player; p.vel.set(this.fwd().x * -7, 9, this.fwd().z * -7); p.state = 'air'; // it bucks you off
    g.hud.toast('It\'s furious! Its eye is opening... the gem can bend light. Bounce it back!', 'good');
    g.save();
  }
  overload() {
    const g = this.g;
    this.hp--; this.heat = 0; this.volley = null; this.stagger = 2.2;
    g.audio.smash(); g.fx.addShake(0.8); g.fx.burst(this.eyePos(), [0xffffff, 0xffe080], 30, 8);
    g.combo.add('Overload', 800);
    if (this.hp <= 0) { this.phase = 'dying'; this.dieT = 0; g.hud.toast('GRIMLAMP IS OVERLOADING!', 'good'); }
    else g.hud.toast(`Overload! ${this.hp} more.`, 'good');
  }
  defeat() {
    const g = this.g;
    this.s.beaten = true; this.phase = 'gone'; this.md.root.visible = false; this.setCols(false);
    g.tod?.lightsBack();
    this.beams.forEach(([a, b]) => { a.visible = b.visible = false; }); this.sight.visible = false;
    g.fx.debris(this.pos.clone().setY(3), 0x8a4a2e, 30, 10); g.fx.burst(this.pos.clone().setY(4), [0xffd23f, 0xffffff, 0x9be22d], 50, 10);
    g.fx.addShake(1.2); g.audio.smash(); g.audio.bigCollect(); g.celebrate();
    g.combo.add('Grimlamp Snuffed', 3000);
    g.addBolts(60, this.pos.clone());
    g.playground.give('lamp');
    g.dialog([
      ['Kip', '...and stay unplugged.'],
      ['Moxie', '*ting!* (Moxie, still glassy, catches the light of every lamp coming back on down the street.)'],
      ['Flicker', '(on a crackly radio) Kip? All the lights just came back at once! Was that YOU?'],
      ['Kip', 'Mostly Moxie. I kept a lamp post for the Playground.'],
    ], () => g.gilt.meet(() => { g.hud.toast('New playground piece: Lamp Arch (+60 bolts)'); g.save(); }));
    g.save();
  }

  // ------------------------------------------------------------------ per frame
  update(dt) {
    if (this.g.cine?.on && this.phase !== 'gone') return;
    if (!this.md) return;
    if (this.phase === 'gone') { this.g.camRig.boss = damp(this.g.camRig.boss, 0, 1.5, dt); return; }
    const g = this.g, pl = g.player;
    const near = this.phase !== 'dormant' && Math.hypot(pl.pos.x - this.pos.x, pl.pos.z - this.pos.z) < 22;
    g.camRig.boss = damp(g.camRig.boss, near ? 1 : 0, 1.5, dt);
    this.t += dt; this._clangT = Math.max(0, (this._clangT || 0) - dt);
    const toP = V3(pl.pos.x - this.pos.x, 0, pl.pos.z - this.pos.z), dP = toP.length();
    const fromArena = Math.hypot(pl.pos.x - ARENA.x, pl.pos.z - ARENA.z);
    if (this.phase === 'dormant') {
      if (g.lux?.s.got && fromArena < WAKE_R && !g.dlg && pl.hearts > 0) this.wake();
      this.pose(dt); return;
    }
    // walked away or went down: the fight resets
    if ((fromArena > LEASH || pl.hearts <= 0) && this.phase !== 'dying') { this.reset(); return; }
    if (g.dlg) { this.pose(dt); return; }
    if (this.phase === 'rising') {
      this.riseT += dt; if (this.riseT > 1.4) this.phase = this.s.reached3 ? 'beam' : 'walk';
      if (this.riseT > 1.4) this.feet.forEach((f) => { f.cracked = false; this.md.feet[f.i].crack.visible = false; });
    }
    if (this.phase === 'kneel') {
      this.kneelT -= dt;
      const top = this.bodyCol.y1;
      const [lx, lz] = this.bodyCol.toLocal(pl.pos.x, pl.pos.z);
      if (this.md.fuse.visible && pl.pos.y > top - 0.4 && Math.abs(lx) < 1.9 && Math.abs(lz) < 1.6) g.prompt(true, 'Yank the fuse!', () => this.yank());
      if (this.kneelT < 4 && this.kneelT + dt >= 4) g.hud.toast('It\'s getting back up!');
      if (this.kneelT <= 0) { this.phase = 'rising'; this.riseT = 0; g.hud.toast('It shook it off. Crack the feet again!'); }
    }
    if (this.phase === 'walk' || this.phase === 'beam') this.think(dt, toP, dP);
    if (this.phase === 'dying') {
      this.dieT += dt;
      if (Math.random() < 0.5) g.fx.sparks(this.pos.clone().setY(this.bodyY + Math.random() * 3), V3(Math.random() - 0.5, 1, Math.random() - 0.5), 3);
      if (this.dieT > 2.4) { this.defeat(); return; }
    }
    this.updateRing(dt);
    this.updateBeam(dt);
    this.pose(dt);
  }

  think(dt, toP, dP) {
    const g = this.g, pl = g.player;
    this.stagger = Math.max(0, this.stagger - dt);
    // after a big stomp the foot is stuck in the dirt for a moment: it can't turn, walk or step
    if (this.stuck) { this.stuck.t -= dt; if (this.stuck.t <= 0) this.stuck = null; }
    const pinned = !!this.stuck;
    // turn to face Kip and walk toward him, staying inside its lot
    if (this.stagger <= 0 && !this.stomp && !pinned) {
      const want = Math.atan2(toP.x, toP.z);
      this.yaw += clamp(wrapAngle(want - this.yaw), -1.1 * dt, 1.1 * dt);
      if (dP > 5 && !this.volley) {
        const sp = this.phase === 'beam' ? 1.4 : 2.4;
        const np = this.pos.clone().addScaledVector(toP.clone().normalize(), sp * dt);
        const off = V3(np.x - ARENA.x, 0, np.z - ARENA.z); if (off.length() > ROAM) off.setLength(ROAM);
        this.pos.set(ARENA.x + off.x, 0, ARENA.z + off.z);
      }
    }
    // feet: step one at a time when they lag behind where they should be
    const stepping = this.feet.some((f) => f.stepT >= 0);
    for (const f of this.feet) {
      if (f.stepT >= 0) {
        f.stepT += dt / 0.45; const k = Math.min(1, f.stepT);
        f.p.lerpVectors(f.from, f.to, k); f.lift = Math.sin(k * Math.PI) * 1.4;
        if (k >= 1) { f.stepT = -1; f.lift = 0; g.fx.addShake(0.12); g.audio.tone(70, 40, 0.2, 'sine', 0.3); g.fx.dust(f.p, 4); this.footSquash(f, 2.0); }
      } else if (!stepping && !this.stomp && !pinned && f.p.distanceTo(this.footHome(f.i)) > 1.6) {
        f.stepT = 0; f.from.copy(f.p); f.to.copy(this.footHome(f.i));
      }
    }
    // the big stomp: lift the foot nearest Kip, hang it, slam it down where he stood
    this.stompCD -= dt;
    if (!this.stomp && !pinned && this.stompCD <= 0 && !stepping && !this.volley && this.stagger <= 0 && dP < 18) {
      const score = (f) => f.p.distanceTo(pl.pos) + (f.cracked && this.phase === 'walk' ? 100 : 0); // round 1: lead with a whole foot
      const i = score(this.feet[1]) < score(this.feet[0]) ? 1 : 0;
      const reach = this.pos.clone().addScaledVector(this.right(), i ? 1.9 : -1.9).setY(0);
      const tgt = pl.pos.clone().setY(0).sub(reach); if (tgt.length() > 3.2) tgt.setLength(3.2);
      this.stomp = { i, t: 0, from: this.feet[i].p.clone(), to: reach.add(tgt) };
      g.audio.tone(90, 180, 0.9, 'sawtooth', 0.12);
    }
    if (this.stomp) {
      const st = this.stomp, f = this.feet[st.i];
      st.t += dt;
      if (st.t < 0.9) { const k = st.t / 0.9; f.p.lerpVectors(st.from, st.to, Math.min(1, k * 1.3)); f.lift = Math.sin(Math.min(1, k) * Math.PI / 2) * 3.4; }
      else if (st.t < 1.05) f.lift = Math.max(0, 3.4 * (1 - (st.t - 0.9) / 0.15));
      else {
        f.lift = 0; this.stomp = null; this.stompCD = this.phase === 'beam' ? 5 : 3.2 + Math.random() * 1.5;
        g.fx.addShake(0.6); g.audio.smash(); g.fx.dust(f.p, 12); g.rumble?.(0.5, 0.9, 250);
        this.ring = { c: f.p.clone(), r: 1.2 }; this.ringM.visible = true;
        this.footSquash(f, 2.2);
        if (this.phase === 'walk' && !f.cracked) this.stuck = { i: f.i, t: 2.5 };
        if (this.phase === 'beam') this.volleyCD = 0.6;
      }
    }
    // round 3: beam volleys between stomps
    if (this.phase === 'beam' && !this.volley && !this.stomp && this.stagger <= 0) {
      this.volleyCD = (this.volleyCD ?? 1.5) - dt;
      if (this.volleyCD <= 0) { this.volley = { t: 0 }; this.volleyCD = 2.2; this.beamDir.copy(this.aimPoint().sub(this.eyePos()).normalize()); g.audio.tone(300, 900, 1.1, 'sine', 0.1); }
    }
  }
  footSquash(f, r) { const pl = this.g.player; if (Math.hypot(pl.pos.x - f.p.x, pl.pos.z - f.p.z) < r && pl.pos.y < 1.2) pl.hurt(f.p); }
  aimPoint() { const pl = this.g.player, mox = this.g.moxie; return mox.state === 'ridden' ? mox.pos.clone() : pl.pos.clone().add(V3(0, 1, 0)); }

  updateRing(dt) {
    const r = this.ring; if (!r) return;
    const prev = r.r; r.r += dt * 11;
    const pl = this.g.player, d = Math.hypot(pl.pos.x - r.c.x, pl.pos.z - r.c.z);
    const gy = this.g.world.ground(pl.pos.x, pl.pos.z, pl.pos.y + 0.5, this._gi || (this._gi = { normal: V3() })).y;
    if (d >= prev - 0.4 && d <= r.r + 0.4 && pl.pos.y - gy < 0.45 && pl.state !== 'cling' && pl.state !== 'ceil') {
      if (pl.hurt(r.c)) this.g.hud.toast('Jump the shockwaves!');
    }
    this.ringM.position.set(r.c.x, 0.25, r.c.z); this.ringM.scale.setScalar(r.r); this.ringM.material.opacity = 0.9 * (1 - r.r / 12);
    if (r.r > 12) { this.ring = null; this.ringM.visible = false; }
  }

  // the eye beam: aim (thin red sight), then fire for 2.6 s, turning toward Kip at a walkable rate
  updateBeam(dt) {
    const g = this.g, pl = g.player, mox = g.moxie, v = this.volley;
    const hide = () => { this.sight.visible = false; this.beams.forEach(([a, b]) => { a.visible = b.visible = false; }); };
    if (!v || this.phase !== 'beam') { hide(); this.heat = Math.max(0, this.heat - dt); return; }
    v.t += dt;
    const eye = this.eyePos(), want = this.aimPoint().sub(eye).normalize();
    const ang = this.beamDir.angleTo(want), turn = v.t < 1.1 ? 3 : 0.55;
    if (ang > 1e-4) this.beamDir.applyAxisAngle(V3().crossVectors(this.beamDir, want).normalize(), Math.min(ang, turn * dt));
    const len = this.beamDir.y < -0.01 ? Math.min(45, eye.y / -this.beamDir.y) : 45;
    if (v.t < 1.1) { hide(); this.placeSeg(this.sight, eye, this.beamDir, len, 0.05); return; }
    this.sight.visible = false;
    // does it hit the gem, or Kip?
    let end = len, reflect = false;
    const t = raySphere(eye, this.beamDir, mox.pos, mox.radius * 1.15);
    if (t !== null && t < end && mox.state === 'ridden') {
      end = t;
      const toEye = V3(eye.x - mox.pos.x, 0, eye.z - mox.pos.z).normalize();
      const facing = Math.sin(pl.yaw) * toEye.x + Math.cos(pl.yaw) * toEye.z;
      if (mox.form === 'crystal' && facing > 0.8) reflect = true;
    }
    const chest = pl.pos.clone().add(V3(0, 1.1, 0)), tc = chest.clone().sub(eye).dot(this.beamDir);
    const missDist = eye.clone().addScaledVector(this.beamDir, clamp(tc, 0, end)).distanceTo(chest);
    if (!reflect && tc > 0 && tc <= end + 0.5 && missDist < 0.75) pl.hurt(eye);
    const [a, b] = this.beams[0]; a.visible = b.visible = true;
    this.placeSeg(a, eye, this.beamDir, end, 0.12); this.placeSeg(b, eye, this.beamDir, end, 0.4);
    const [a2, b2] = this.beams[1]; a2.visible = b2.visible = reflect;
    if (reflect) {
      const back = eye.clone().sub(mox.pos), bl = back.length(); back.normalize();
      this.placeSeg(a2, mox.pos, back, bl, 0.14); this.placeSeg(b2, mox.pos, back, bl, 0.45);
      this.heat += dt; g.combo.flow('Reflect', 300, dt);
      if (!this._reflectHint) { this._reflectHint = true; g.combo.add('Mirror Shot', 300, 0.5); }
      if (Math.random() < 0.5) g.fx.sparks(eye, back.clone().negate(), 2);
      if (this.heat >= 1.1) { this.overload(); return; }
    } else this.heat = Math.max(0, this.heat - dt * 0.5);
    if (v.t > 3.7) { this.volley = null; this._reflectHint = false; }
  }
  placeSeg(m, o, d, len, r) { m.visible = true; m.position.copy(o); m.quaternion.setFromUnitVectors(UP, d); m.scale.set(r, len, r); }

  // ------------------------------------------------------------------ pose the model and move the colliders
  pose(dt) {
    const md = this.md, ph = this.phase;
    const down = ph === 'dormant' || ph === 'kneel' || ph === 'dying';
    const wantY = down ? KNEEL_Y : HIP_Y;
    this.bodyY = dt ? damp(this.bodyY, wantY, ph === 'kneel' ? 4 : 2, dt) : wantY;
    const bob = ph === 'walk' || ph === 'beam' ? Math.sin(this.t * 4) * 0.08 : 0;
    md.root.position.set(0, 0, 0);
    md.body.position.set(this.pos.x, this.bodyY + bob, this.pos.z); md.body.rotation.set(ph === 'dying' ? Math.min(0.5, this.dieT * 0.25) : ph === 'kneel' ? 0.12 : 0, this.yaw, ph === 'dying' ? Math.sin(this.t * 30) * 0.04 : 0);
    const r = this.right();
    this.feet.forEach((f, i) => {
      const fm = md.feet[i];
      if (down && ph !== 'dying') { f.p.lerp(this.footHome(i), dt ? Math.min(1, dt * 3) : 1); f.lift = 0; }
      fm.g.position.set(f.p.x, f.lift, f.p.z); fm.g.rotation.y = this.yaw;
      const hip = V3(this.pos.x, this.bodyY + 0.2, this.pos.z).addScaledVector(r, i ? 1.2 : -1.2);
      const ankle = V3(f.p.x, f.lift + 0.75, f.p.z);
      // knee bulges outward and forward
      const knee = hip.clone().add(ankle).multiplyScalar(0.5).addScaledVector(r, i ? 0.7 : -0.7).addScaledVector(this.fwd(), down ? 1.2 : 0.5);
      md.knees[i].position.copy(knee);
      const leg = md.legs[i]; leg.position.copy(hip); const d = ankle.clone().sub(hip); leg.scale.set(1, d.length(), 1); leg.quaternion.setFromUnitVectors(V3(0, -1, 0), d.normalize());
      // foot caps glow while they can be cracked
      const live = ph === 'walk' && !f.cracked && f.stepT < 0 && f.lift < 0.05, hot = live && this.stuck?.i === i;
      fm.cap.material.emissive.setHex(f.cracked ? 0x200800 : hot ? (Math.sin(this.t * 14) > 0 ? 0xff9000 : 0xb05000) : live ? 0x604000 : 0x302000);
      const fc = this.footCols[i]; fc.x = f.p.x; fc.z = f.p.z; fc.y0 = f.lift; fc.y1 = f.lift + 0.8; fc.setYaw(this.yaw);
      const lc = this.legCols[i]; lc.x = (hip.x + f.p.x) / 2; lc.z = (hip.z + f.p.z) / 2; lc.y0 = f.lift + 0.8; lc.y1 = Math.max(lc.y0 + 0.5, this.bodyY - 0.2); lc.enabled = !down;
    });
    // body collider: reaches the ground while it kneels, so it can be climbed
    const bc = this.bodyCol; bc.x = this.pos.x; bc.z = this.pos.z; bc.setYaw(this.yaw);
    bc.y0 = down ? 0 : this.bodyY; bc.y1 = this.bodyY + BODY_H;
    const hp = md.head.getWorldPosition(V3());
    const hc = this.headCol; hc.x = hp.x; hc.z = hp.z; hc.y0 = this.bodyY + BODY_H; hc.y1 = this.bodyY + BODY_H + HEAD_UP + 0.8;
    // lights: dark while dormant, the spine bulbs glow with stolen power, the eye opens for round 3
    const open = ph === 'beam' || (ph === 'rising' && this.s.reached3) || (ph === 'dying');
    md.lid.position.y = damp(md.lid.position.y, open ? HEAD_UP + 0.75 : HEAD_UP - 0.2, 6, dt || 1);
    const charge = this.volley ? Math.min(1, this.volley.t / 1.1) : 0;
    md.eye.material.color.setHex(ph === 'dormant' ? 0x302820 : open ? (charge > 0 ? 0xffffff : 0xffd080) : 0xff7030);
    const swell = 1 + (this.heat || 0) * 0.5 + (this.heat > 0 ? Math.sin(this.t * 40) * 0.06 : 0); md.eye.scale.set(swell, 0.6 * swell, swell);
    md.spines.forEach((b, i) => b.material.emissive.setHex(ph === 'dormant' ? (Math.sin(this.t * 1.3 + i) > 0.95 ? 0x403010 : 0) : 0xffb030));
    md.fuse.visible = !this.s.reached3;
  }

  objective() {
    if (this.s.beaten || !this.g.lux?.s.got) return null;
    if (!this.s.met) return { text: 'Something big is draining the lights: find it (dirt lot south of the construction site)', at: ARENA.clone().setY(3) };
    return { text: this.s.reached3 ? 'Beat Grimlamp: ride Crystal and bounce its beam back' : 'Beat Grimlamp: crack its feet (Heavy), then climb it (Sticky)', at: ARENA.clone().setY(3) };
  }
}

function raySphere(o, d, c, r) {
  const ox = o.x - c.x, oy = o.y - c.y, oz = o.z - c.z;
  const b = ox * d.x + oy * d.y + oz * d.z, cc = ox * ox + oy * oy + oz * oz - r * r;
  const disc = b * b - cc; if (disc < 0) return null;
  const t = -b - Math.sqrt(disc);
  return t > 0.05 ? t : null;
}
