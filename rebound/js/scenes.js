// SCENES for Acts 1 and 2: the beats that used to be a box of text over the back of Kip's head.
//   meetMoe    Moe, his wall of doorbells and what was stolen          (Act 1)
//   yard       the Clank gang spot the ball, and the Bulwark arrives
//   spring     the doorbell's home: Moxie eats the Spring Core         RUBBER
//   heavy      top of the construction tower                          HEAVY
//   sticky     the basement of the Galleria                           STICKY
//   lot        the night shift's old hangout
//   crystal    Flicker's prism                                        CRYSTAL (Act 2)
//   grimWake   something in the dim lot stands up
//   lightsBack the city's lights, from the same place the opening watched them die
// Every new form plays the same three beats (morph): she swallows it, she swells, she bursts into the new shape.
import THREE from './three.js';
import { toon, outline } from './materials.js';
import { clamp } from './util.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ease = (t) => t * t * (3 - 2 * t);
const K = 'Kip', X = 'Moxie', MOE = 'Moe Grubbins', F = 'Flicker';
export const FORM_INFO = {
  rubber: ['RUBBER', '{form2} to ride. Hold {jump} as you land and bounce sky-high.', 0xff4fa3],
  heavy: ['HEAVY', '{form3} to ride. {grind} in the air: METEOR SLAM.', 0x9aa4b8],
  sticky: ['STICKY', '{form4} to ride. Walls and ceilings are just more floor.', 0x9be22d],
  crystal: ['CRYSTAL', '{form5} to ride. Glide with {jump}, and bend light.', 0x9fe8ff],
};

export class Scenes {
  constructor(game) {
    this.g = game;
    this.orb = new THREE.Group(); this.orbM = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 1), new THREE.MeshBasicMaterial({ color: 0xffffff })); this.orb.add(this.orbM);
    this.halo = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })); this.orb.add(this.halo); this.orb.visible = false; game.scene.add(this.orb);
    // Moe's Golden Doorbell, for the scenes it's in (the one the Bulwark drops is js/entities.js's)
    const gold = toon(0xffd23f, { emissive: 0x5a3a00 }), b = this.bell = new THREE.Group(); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), gold); dome.add(new THREE.Mesh(dome.geometry, outline(0.02))); b.add(dome); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 8, 26).rotateX(Math.PI / 2), gold); rim.position.y = -0.09; b.add(rim); const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.09, 14), toon(0xd84040)); btn.position.y = 0.32; b.add(btn); b.visible = false; game.scene.add(b);
  }
  // put Kip and Moxie on their marks (feet on whatever's there)
  stage(kip, yaw, mox) {
    const g = this.g, P = g.player, M = g.moxie, gy = (p) => g.world.ground(p.x, p.z, p.y + 0.6, { y: 0, col: null, normal: V3() }).y;
    if (P.mode !== 'foot') P.setMode('foot', true); P.pos.copy(kip); P.pos.y = gy(kip); P.vel.set(0, 0, 0); P.yaw = yaw; P.state = 'ground'; P.carrying = false; g.combo.bank?.();
    M.state = 'rest'; M.setForm('ball', true); this.mox = mox.clone(); this.mox.y = gy(mox) + 0.42; M.pos.copy(this.mox); M.vel.set(0, 0, 0); this.my = 0;
  }
  // hold Moxie on her mark, `y` above it
  park(y = 0, at = this.mox) { const M = this.g.moxie; M.vel.set(0, 0, 0); M.pos.copy(at); M.pos.y += y; M.group.position.copy(M.pos); }
  // pull a camera spot in short of anything solid between it and what it's looking from
  clear(from, p) { const d = p.clone().sub(from), l = d.length(); if (l < 0.01) return p; d.divideScalar(l); const hit = this.g.world.raycast?.(from, d, l + 0.4) ?? 99; return hit < l + 0.4 ? from.clone().addScaledVector(d, Math.max(0.5, hit - 0.4)) : p; }
  head(d = 1.12) { return this.g.player.pos.clone().add(V3(0, d, 0)); }
  end() { const g = this.g, M = g.moxie; this.orb.visible = this.bell.visible = false; M.lookCam = false; M.group.scale.setScalar(1); if (M.state !== 'ridden' && M.state !== 'carried') { M.setForm('ball', true); M.state = 'follow'; } g.camRig.snap(g.player); }
  // a quick look at something that just changed in the world: a shutter going up, a door
  cut(shot, dur, on) { const g = this.g; if (g.dlg || g.cine.on) return; let did = false; g.player.vel.set(0, 0, 0); g.cine.play({ plain: true, lines: [['~', '', { t: dur }]], camera: (dt, i, t) => { if (!did) { did = true; on?.(); } g.cine.glide(shot, t, dur); }, onDone: () => g.camRig.snap(g.player) }); }

  // swallow, swell, burst. Returns a function of (dt, t) to call from the shot's camera; the beat lasts 3.4 s
  morph(form, from) {
    const g = this.g, M = g.moxie, col = FORM_INFO[form][2]; let st = 0; this.orbM.material.color.setHex(col).multiplyScalar(2); this.halo.material.color.setHex(col);
    return (dt, t) => {
      if (t < 0.75) { const k = ease(t / 0.75); this.orb.visible = true; this.orb.position.copy(from).lerp(this.mox, k); this.orb.position.y += Math.sin(k * Math.PI) * 0.9; this.orb.rotation.y += dt * 6; this.park(); M.setMood('wow', 0.3); return; }
      if (t < 2.05) {
        const k = (t - 0.75) / 1.3; if (st < 1) { st = 1; this.orb.visible = false; g.audio.tone(420, 120, 0.18, 'sine', 0.2); g.audio.tone(110, 520, 1.25, 'sawtooth', 0.05, 0.1); M.squash.kick(4); }
        this.park(k * 0.35); M.group.position.x += (Math.random() - 0.5) * 0.07 * k; M.group.position.z += (Math.random() - 0.5) * 0.07 * k; M.group.scale.setScalar(1 + 0.42 * k * k + Math.sin(t * 40) * 0.03 * k); M.setMood('dizzy', 0.2);
        if (Math.random() < 0.7) { const a = Math.random() * 6.28, r = 1.7, p = M.group.position.clone().add(V3(Math.cos(a) * r, (Math.random() - 0.3) * 1.5, Math.sin(a) * r)); g.fx.spawn(p, M.group.position.clone().sub(p).multiplyScalar(2.6), col, 0.38, 1.3, 0, 1); }
        return;
      }
      if (st < 2) { st = 2; M.group.scale.setScalar(1); M.setForm(form); M.setMood('wow', 1.6); M.squash.kick(5); g.cine.flash(col); g.audio.transform(form); g.audio.bigCollect(); g.fx.addShake(0.45); g.fx.burst(M.group.position, [col, 0xffffff, 0xffd23f], 46, 9, { up: 1.2 }); g.fx.ring(this.mox.clone().setY(this.mox.y - 0.38), col, 6); g.input.rumble(0.6, 1, 320); }
      this.park(Math.max(0, 0.35 * (1 - (t - 2.05) * 2.4)));
    };
  }
  // past the morph beat (even if A skipped it early) she's the new shape
  sure(form) { const M = this.g.moxie; this.orb.visible = false; M.group.scale.setScalar(1); if (M.form !== form) M.setForm(form, true); }
  // the camera for a morph: slow push while she swells, a jolt back on the burst
  morphCam(t, dir, dist = 2.5) { const k = t < 2.05 ? 1 - 0.32 * clamp((t - 0.4) / 1.6, 0, 1) : 0.78 + 0.3 * Math.min(1, (t - 2.05) * 3); this.g.cine.frame(this.mox.clone().add(V3(0, 0.12, 0)), dir, dist * k, 0.18, 0); }
  got(form) { const g = this.g; g.unlock(form); }

  // ================================================================ ACT 1
  meetMoe() {
    const g = this.g, moe = g.entities.moe, m = moe.p, e = g.entities, big = e.enemies.find((q) => q.kind === 'bulwark'), bell = this.bell; g.missions.s.moe = 'unseen';
    this.stage(m.clone().add(V3(3.7, 0, -0.2)), -Math.PI / 2, m.clone().add(V3(3.5, 0, 1.25))); const face = m.clone().add(V3(0.35, 2.12, 0)); let dings = 0;
    g.cine.play({ id: 'a1_meet', lines: [[MOE, 'HEY! You! The kid with the bouncy thing! C\'mere. ...Please.'], [K, 'Huh. Nobody ever says please to me.', { pose: 'shrug' }], [MOE, 'Name\'s Moe. I collect doorbells. Two thousand, one hundred and nine of \'em. Rang every one myself.'], [MOE, 'Last night the Clank gang rolled outta the junkyard and swiped the crown jewel. My GOLDEN DOORBELL.', { t: 5 }], [MOE, 'You and your pal look like trouble. So go be trouble at THEM.', { near: true }], [X, '*BOING!*', { t: 1.4, sfx: 'boing' }], [K, 'She says we\'d love to.', { pose: 'point' }]],
      camera: (dt, i, t) => {
        this.park(i === 5 ? Math.abs(Math.sin(t * 7)) * 0.4 : 0); g.tod.film(i === 3 ? 1 : null, 0.9); bell.visible = i === 3; bell.position.copy(big.p).add(V3(0, 3.35 + Math.abs(Math.sin(t * 5)) * 0.12, 0)); bell.rotation.y = t * 1.6; if (i === 3) { big.md.g.rotation.y = Math.PI + 0.5; if (Math.random() < 0.12) g.fx.burst(bell.position, 0xffe9a0, 2, 1.5); }
        if (i === 0) g.cine.frame(face, V3(1, 0.02, 0.42).normalize(), 3.1, 0, t, 0.05); else if (i === 2) { if (t > 0.9 + dings * 0.62 && dings < 5) { g.audio.tone([988, 784, 1175, 660, 880][dings], [988, 784, 1175, 660, 880][dings], 0.6, 'sine', 0.08); dings++; } g.cine.glide([m.clone().add(V3(2.6, 1.7, -4.6)), m.clone().add(V3(-1.6, 1.7, -2.6)), m.clone().add(V3(2.9, 1.9, -2.4)), m.clone().add(V3(-0.8, 1.9, -0.9))], t, 5); }
        else if (i === 3) { const at = big.p.clone().add(V3(0, 2.6, 0)); g.cine.glide([at.clone().add(V3(5.4, 0.4, -7.6)), at.clone().add(V3(0, -0.4, 0)), at.clone().add(V3(2.6, 0.7, -4.2)), at.clone().add(V3(0, 0.5, 0))], t, 4.6); }
        else if (i === 4) g.cine.frame(face.clone().add(V3(0, -0.45, 0)), V3(1, -0.08, -0.35).normalize(), 3.9, 0, t); else if (i === 5) g.cine.frame(this.mox.clone().add(V3(0, 0.15, 0)), V3(-0.8, 0.1, 0.5).normalize(), 1.9, 0.1, t); else g.cine.frame(this.head(), V3(-0.8, 0.02, 0.5).normalize(), 2.0, 0.05, t);
      },
      onDone: () => { g.tod.film(null); this.end(); g.missions.s.moe = 'active'; g.save(); g.hud.toast('Mission: DOORBELL HEIST', 'good'); } });
  }

  yard() {
    const g = this.g, e = g.entities, P = g.player, big = e.enemies.find((q) => q.kind === 'bulwark' && q.alive), sc = e.enemies.filter((q) => q.kind === 'scrapper' && q.alive).sort((a, b) => a.p.distanceTo(P.pos) - b.p.distanceTo(P.pos))[0]; g.missions.s.yard = true; if (!big || !sc) return;
    P.vel.set(0, 0, 0); const to = big.p.clone().sub(P.pos).setY(0).normalize(), sd = V3(to.z, 0, -to.x), was = big.md.g.rotation.y, byaw = Math.atan2(-to.x, -to.z); let thud = 0; P.yaw = Math.atan2(to.x, to.z);
    g.cine.play({ id: 'a1_yard', lines: [['Scrapper', '*bzzt* Skater. *bzzt* Skater with a BALL.', { t: 2.6 }], ['~', '', { t: 2.8 }], ['The Bulwark', 'BALL. BOSS-MAN WANT BALL.', { t: 2.6 }], [K, 'Moe said "junkyard". Moe did NOT say "tank".', { t: 2.8, pose: 'wary' }]],
      camera: (dt, i, t) => {
        const G = big.md.g; if (i === 0) { sc.md.g.rotation.y = Math.atan2(P.pos.x - sc.p.x, P.pos.z - sc.p.z); sc.md.g.position.y = sc.p.y + Math.abs(Math.sin(t * 11)) * 0.12; }
        const roll = i === 0 ? 0 : i === 1 ? ease(Math.min(1, t / 2.5)) : 1; G.rotation.y = byaw; G.position.copy(big.p).addScaledVector(to, 5 * (1 - roll)); if (i === 1 && t > 0.35 + thud * 0.5 && thud < 4) { thud++; g.fx.addShake(0.3); g.audio.tone(70, 34, 0.3, 'square', 0.14); g.audio.clank(); g.fx.dust(G.position.clone(), 5); g.input.rumble(0.5, 0.3, 120); } big.md.eye.material.color.set(i >= 2 && Math.sin(t * 14) > 0 ? 0xff9090 : 0xff3d3d);
        if (i === 0) g.cine.frame(sc.p.clone().add(V3(0, 0.55, 0)), to.clone().negate().addScaledVector(sd, 0.4).normalize(), 2.4, 0.15, t); else if (i === 1) g.cine.glide([big.p.clone().addScaledVector(to, -5.5).addScaledVector(sd, 2).setY(big.p.y + 0.5), big.p.clone().add(V3(0, 1.8, 0)), big.p.clone().addScaledVector(to, -4.6).addScaledVector(sd, 1.6).setY(big.p.y + 0.45), big.p.clone().add(V3(0, 1.9, 0))], t, 2.6); else if (i === 2) g.cine.frame(big.p.clone().add(V3(0, 1.75, 0)), to.clone().negate().addScaledVector(sd, -0.35).normalize(), 3.6, -0.5, t, 0.12); else g.cine.frame(this.head(), to.clone().addScaledVector(sd, 0.45).normalize(), 2.1, 0.1, t);
      },
      onDone: () => { big.md.g.position.copy(big.p); big.md.g.rotation.y = was; g.camRig.snap(P); g.camRig.yaw = P.yaw; g.cine.title('THE BULWARK', 'Make it charge a wall, then pounce'); g.save(); } });
  }

  spring() {
    const g = this.g, moe = g.entities.moe, m = moe.p, bell = this.bell, hand = m.clone().add(V3(1.25, 1.35, 0.95));
    this.stage(m.clone().add(V3(3.9, 0, -0.6)), -Math.PI / 2, m.clone().add(V3(3.0, 0, 1.5))); const face = m.clone().add(V3(0.35, 2.12, 0)), morph = this.morph('rubber', hand); let hop = 0, last = 0;
    g.cine.play({ id: 'a1_spring', lines: [[MOE, '*ding-dong* ...Oh, that\'s the stuff. That\'s the stuff right there.', { t: 3.6 }], [MOE, 'A deal\'s a deal. One SPRING CORE. Pulled it outta a pogo stick the size of a bus.', { t: 4 }], ['~', '', { t: 3.5 }], ['~', '', { t: 3.6 }], [K, 'That is the best thing that has EVER happened.', { t: 2.6, pose: 'celebrate' }], [MOE, 'And kid? Something up on that construction tower\'s been humming all week. HEAVY-sounding hum.', { t: 4.4 }]],
      camera: (dt, i, t) => {
        if (i < 2) this.park(); bell.visible = i === 0; if (i === 0) { bell.position.copy(hand).add(V3(-0.1, 0.05, 0)); bell.rotation.y += dt * 1.4; }
        if (i === 0 && !hop) { hop = 1; g.audio.tone(988, 988, 0.6, 'sine', 0.16); g.audio.tone(784, 784, 0.9, 'sine', 0.16, 0.34); }
        if (i === 1) { this.orb.visible = true; this.orbM.material.color.setHex(0xff4fa3).multiplyScalar(2); this.halo.material.color.setHex(0xff4fa3); this.orb.position.copy(hand).add(V3(0, 0.12 + Math.sin(t * 4) * 0.05, 0)); }
        if (i > 2) this.sure('rubber'); if (i === 2) morph(dt, t); // …then up off the awning, off Moe's hat, and back
        if (i === 3) { const path = [[0, 0, 0], [-0.6, 3.6, -0.3], [-2.85, 2.75, -1.5], [-1.2, 4.9, -0.7], [0, 0, 0], [0, 1.5, 0], [0, 0, 0]], at = [0, 0.55, 1.05, 1.7, 2.4, 2.75, 3.1]; let k = 0; while (k < at.length - 2 && t > at[k + 1]) k++; const u = clamp((t - at[k]) / (at[k + 1] - at[k]), 0, 1), a = path[k], b = path[k + 1], up = b[1] > a[1], y = a[1] + (b[1] - a[1]) * (up ? 1 - (1 - u) ** 2 : u * u); this.park(y, this.mox.clone().add(V3(a[0] + (b[0] - a[0]) * u, 0, a[2] + (b[2] - a[2]) * u))); if (k !== last) { last = k; if (k % 2 === 0) { g.audio.bounce?.('rubber', 9); g.moxie.squash.kick(9); g.fx.burst(g.moxie.pos, 0xff4fa3, 10, 4); g.fx.addShake(0.12); } } }
        if (i > 3) this.park();
        if (i === 0) g.cine.frame(face.clone().add(V3(0, -0.15, 0.15)), V3(1, 0, 0.55).normalize(), 2.9, 0.05, t); else if (i === 1) g.cine.frame(hand.clone().add(V3(-0.3, 0.35, -0.2)), V3(1, 0.05, 0.3).normalize(), 2.6, 0, t); else if (i === 2) this.morphCam(t, V3(0.75, 0.05, 0.65).normalize()); else if (i === 3) g.cine.glide([m.clone().add(V3(8.2, 1.3, 4.6)), m.clone().add(V3(1.8, 2.4, 0.3)), m.clone().add(V3(7.6, 1.2, 4.2)), m.clone().add(V3(1.9, 2.1, 0.3))], t, 3.4); else if (i === 4) g.cine.frame(this.head(), V3(-0.85, 0.02, 0.45).normalize(), 2.1, 0.05, t); else g.cine.glide([V3(20, 5, -18), V3(66, 13, -2), V3(27, 6, -15), V3(66, 15, -3)], t, 4.4);
      },
      onDone: () => { this.end(); const s = g.missions.s; s.moe = 'done'; s.tower = 'active'; this.got('rubber'); } });
  }

  heavy() {
    const g = this.g, P = g.player, at = P.pos.clone(), yaw = Math.atan2(-67, 6); const f = V3(Math.sin(yaw), 0, Math.cos(yaw)), sd = V3(f.z, 0, -f.x); // facing the Galleria, across the plaza
    this.stage(at, yaw, at.clone().addScaledVector(f, 0.9).addScaledVector(sd, 0.9)); const morph = this.morph('heavy', this.mox.clone().add(V3(0, 1.5, 0))); let clang = 0; const bx = f.clone().addScaledVector(sd, 0.4).normalize();
    g.cine.play({ id: 'a1_heavy', lines: [['~', '', { t: 3.5 }], ['~', '', { t: 2.4 }], [K, 'Whoa. Moxie? You\'re... IRON.', { t: 2.4, pose: 'startle' }], [K, 'Hang on. The Galleria\'s got a pressure plate out front. Nobody\'s ever been heavy enough to open it.', { t: 4.4, pose: 'point' }]],
      camera: (dt, i, t) => {
        g.moxie.lookCam = i > 0; if (i > 0) this.sure('heavy'); if (i === 0) morph(dt, t); else if (i === 1) { const h = t < 0.5 ? Math.sin(t / 0.5 * Math.PI / 2) * 1.3 : t < 0.72 ? 1.3 * (1 - ((t - 0.5) / 0.22) ** 2) : 0; this.park(h); if (t > 0.72 && !clang) { clang = 1; g.audio.clank(); g.audio.smash(); g.audio.tone(90, 40, 0.8, 'square', 0.2); g.fx.addShake(1); g.fx.dust(this.mox.clone(), 18); g.fx.ring(this.mox.clone().add(V3(0, -0.35, 0)), 0xd9dde3, 8); g.moxie.squash.kick(-6); g.input.rumble(1, 1, 380); P.kipHop = 1; } P.pos.y = at.y + (clang ? Math.max(0, Math.sin((t - 0.76) * 7)) * 0.35 * (t < 1.21 ? 1 : 0) : 0); } else this.park();
        if (i === 0) this.morphCam(t, bx); else if (i === 1) g.cine.glide([at.clone().addScaledVector(f, 5).addScaledVector(sd, 2.2).add(V3(0, 0.7, 0)), at.clone().addScaledVector(sd, 0.4).add(V3(0, 0.8, 0)), at.clone().addScaledVector(f, 4.4).addScaledVector(sd, 2).add(V3(0, 0.6, 0)), at.clone().addScaledVector(sd, 0.4).add(V3(0, 0.7, 0))], t, 2.4); else if (i === 2) g.cine.frame(this.head(), bx, 2.0, 0.1, t); else if (t < 1.9) g.cine.frame(this.head(1.5), f.clone().negate().addScaledVector(sd, 0.45).normalize(), 3.4, 0.7, t); else g.cine.glide([V3(-38, 7, 24), V3(-58, 2, 2), V3(-44, 5, 21), V3(-56, 1.5, 6)], t - 1.9, 4);
      },
      onDone: () => { P.pos.y = at.y; this.end(); const s = g.missions.s; s.tower = 'done'; s.galleria = 'active'; this.got('heavy'); g.hud.toast('Mission: OPEN THE GUTTERGLOW GALLERIA', 'good'); } });
  }

  sticky(name, after) {
    const g = this.g, P = g.player, R = g.entities.recover, c = R.p.clone(), to = V3(0, 0, 1), kip = c.clone().addScaledVector(to, -2.9); // (the open side of the room at his back, so the camera has somewhere to go)
    kip.y = P.pos.y; const sd = V3(to.z, 0, -to.x);
    this.stage(kip, Math.atan2(to.x, to.z), kip.clone().addScaledVector(sd, 1.2).addScaledVector(to, 0.5)); const morph = this.morph('sticky', c.clone().add(V3(0, 0.8, 0))); let stuck = -1;
    g.cine.play({ id: 'a1_sticky', lines: [[K, `The ${name}! Still glowing!`, { t: 2.6, pose: 'point' }], ['~', '', { t: 3.5 }], ['~', '', { t: 3.2, pose: 'startle' }], [K, 'Gross. Amazing. GROSS-amazing.', { t: 2.6, pose: 'shrug' }], [K, 'Hey. That sign gantry over the canal\'s got hooks on it...', { t: 3, pose: 'point' }]],
      camera: (dt, i, t) => {
        R.g.visible = i === 0; if (i > 1) this.sure('sticky'); if (i === 0) this.park(); else if (i === 1) morph(dt, t); else if (i === 2) { const h = kip.clone().addScaledVector(sd, 0.45).addScaledVector(to, 0.2), S = [[h, 1.2], [kip.clone().addScaledVector(sd, 1.9), 1.7], [kip.clone().addScaledVector(sd, 0.6), 2.7]], k = Math.min(2, Math.floor(t / 0.85)), u = ease(Math.min(1, (t - k * 0.85) / 0.22)), a = k ? S[k - 1] : [this.mox, 0], b = S[k]; const p = a[0].clone().lerp(b[0], u); p.y = kip.y + a[1] + (b[1] - a[1]) * u; g.moxie.pos.copy(p); g.moxie.vel.set(0, 0, 0); g.moxie.group.position.copy(p); if (k !== stuck && u > 0.9) { stuck = k; g.audio.noise(0.16, 500, 0.3, 'lowpass'); g.audio.tone(220, 90, 0.14, 'sine', 0.16); g.moxie.squash.kick(-7); g.fx.burst(p, 0x9be22d, 12, 3); } } else this.park();
        if (i === 0) g.cine.frame(kip.clone().lerp(c, 0.45).setY(kip.y + 0.95), sd.clone().negate().addScaledVector(to, -0.25).normalize(), 4.2, 0.55, t); /* side on: him, and the thing itself, glowing */ else if (i === 1) this.morphCam(t, to.clone().addScaledVector(sd, 0.2).normalize(), 2.4); else if (i === 2) g.cine.frame(kip.clone().addScaledVector(sd, 0.7).add(V3(0, 1.35, 0)), to.clone().addScaledVector(sd, 0.75).normalize(), 3.0, -0.1, t); else g.cine.frame(this.head(), to.clone().addScaledVector(sd, i === 3 ? 0.4 : -0.45).normalize(), 1.9, 0.05, t);
      },
      onDone: () => { R.g.visible = false; this.end(); after(); } });
  }

  lot() {
    const g = this.g, P = g.player, kk = V3(-74, 0, 70), at = V3(-72, 0, 66.4);
    this.stage(at, -0.5, at.clone().add(V3(1.2, 0, 0.7)));
    g.cine.play({ id: 'a1_lot', lines: [['~', '', { t: 3.4 }], [K, '"Night Shift Social Club. Ironworks Number Nine. Families welcome."', { t: 4.2, pose: 'read' }], [K, 'Somebody used to have a really good time here. Lots of somebodies.', { t: 3.4 }], [X, '*chirp chirp!*', { t: 1.4, sfx: 'chirp' }], [K, 'Yeah. Let\'s build something ridiculous.', { t: 2.4, pose: 'point' }]],
      camera: (dt, i, t) => { this.park(i === 3 ? Math.abs(Math.sin(t * 7)) * 0.4 : 0); if (i === 0) g.cine.glide([V3(-58, 9, 58), V3(-78, 0.5, 78), V3(-62, 5, 61), V3(-76, 0.8, 74)], t, 3.6); else if (i === 1) g.cine.frame(kk.clone().add(V3(0, 2.35, 0)), V3(0.25, -0.05, -1).normalize(), 3.4, 0, t, 0.1); else if (i === 3) g.cine.frame(this.mox.clone(), V3(-0.2, 0.1, 1).normalize(), 1.8, 0.1, t); else g.cine.frame(this.head(), V3(i === 2 ? -0.7 : 0.1, 0.03, 0.8).normalize(), 2.0, 0.05, t); },
      onDone: () => { this.end(); g.hud.toast('Press {build} at the kiosk (or anywhere in the lot) to build'); void P; } });
  }

  // ================================================================ ACT 2
  crystal(at, after) {
    const g = this.g, L = g.lux, kip = at.clone().add(V3(-2.7, 0, 0.2)), hold = at.clone().add(V3(-0.75, 1.35, 0.35)); this.stage(kip, Math.PI / 2, at.clone().add(V3(-2.3, 0, 1.7)));
    const morph = this.morph('crystal', hold), face = at.clone().add(V3(0, 1.72, 0)), FD = V3(-1, 0, 0.45).normalize(), KD = V3(0.85, 0.03, 0.45).normalize(), sh = L.shutterM.position;
    g.cine.play({ id: 'a2_crystal', lines: [[F, 'Eep! ...Sorry. I startle. It\'s a moth thing. Also the dark. Mostly the dark.', { t: 3.8 }], [F, 'We made every neon sign in Scrap City, right in there. Then the power died, and the shutter locked itself.', { t: 4.6 }], [F, 'One old searchlight still burns. Bend its beam into three photocells and the doors will open.', { t: 4.4 }], [K, 'Bend light. With what?', { t: 1.8, pose: 'shrug' }], [F, 'With THIS. The prism from the lighthouse lamp. The last one in the world. It\'s terribly, terribly fraj--', { t: 4 }], ['~', '', { t: 3.5 }], [F, '...Your ball ate it.', { t: 2.2 }], [X, '*tink!*', { t: 1.4 }], [F, 'Well. Ride it into the beam, then. And PLEASE don\'t drop it.', { t: 3 }]],
      camera: (dt, i, t) => {
        if (i > 5) this.sure('crystal'); if (i === 5) morph(dt, t); else this.park(i === 7 ? Math.abs(Math.sin(t * 6)) * 0.25 : 0); if (i === 4) { this.orb.visible = true; this.orbM.material.color.setHex(0x9fe8ff).multiplyScalar(2); this.halo.material.color.setHex(0x9fe8ff); this.orb.position.copy(hold); this.orb.rotation.y += dt * 2; } if (i === 7 && !this._tink) { this._tink = 1; g.audio.tone(2093, 2093, 0.7, 'sine', 0.1); }
        if (i === 1) g.cine.glide([sh.clone().add(V3(-13, 2.2, 7)), sh.clone().add(V3(0, 1, 0)), sh.clone().add(V3(-9, 1, 4)), sh.clone().add(V3(0, 0.4, 0))], t, 4.6); else if (i === 2) g.cine.glide([V3(52, 5, -31), V3(66, 1.6, -39), V3(56, 4, -32), V3(70, 1.6, -38)], t, 4.6); else if (i === 3) g.cine.frame(this.head(), KD, 1.9, 0.05, t); else if (i === 5) this.morphCam(t, V3(0.55, 0.05, 0.85).normalize()); else if (i === 7) g.cine.frame(this.mox.clone(), V3(0.4, 0.08, 1).normalize(), 1.7, 0.1, t); else g.cine.frame(i === 4 ? hold.clone().add(V3(0.25, 0.2, -0.1)) : face, FD, i === 4 ? 1.9 : i === 6 ? 1.6 : 2.4, 0, t);
      },
      onDone: () => { this._tink = 0; this.end(); after(); this.got('crystal'); g.hud.toast('In the beam, hold {manual} to stand still and aim. Mirrors turn with {grab}'); } });
  }

  grimWake(boss, after) {
    const g = this.g, P = g.player, B = boss.pos.clone(), to = B.clone().sub(P.pos).setY(0).normalize(), sd = V3(to.z, 0, -to.x), M = g.moxie; P.vel.set(0, 0, 0); P.yaw = Math.atan2(to.x, to.z); if (M.state !== 'ridden') { M.state = 'rest'; this.mox = P.pos.clone().addScaledVector(sd, 1.3).add(V3(0, 0.42, 0)); } const mine = M.state === 'rest'; let clunk = 0, roar = 0;
    g.cine.play({ id: 'a2_grim', lines: [['~', '', { t: 3.4, pose: 'wary' }], [K, 'That pile of lamp posts is... breathing.', { t: 2.8, pose: 'wary' }], ['~', '', { t: 3.8 }], [X, '*!!!*', { t: 1.3, sfx: 'ask' }], [K, 'It\'s been drinking the whole city\'s power. Okay. Big feet, little caps. Moxie? Get HEAVY.', { t: 4.2, pose: 'point' }]],
      camera: (dt, i, t) => {
        const step = i === 0 ? [0.7, 1.4, 2.1].filter((q) => t > q).length : 3; if (step > clunk) { clunk = step; g.audio.tone(90, 45, 0.35, 'square', 0.14); g.audio.noise(0.12, 1800, 0.12, 'bandpass'); } g.tod.film(0.75, [1, 0.6, 0.3, 0.06][step]); if (mine) this.park(i === 3 ? Math.abs(Math.sin(t * 12)) * 0.15 : 0);
        if (i >= 2) { boss.phase = 'rising'; boss.t += dt; boss.pose(dt); if (!roar) { roar = 1; g.audio.tone(48, 130, 2.4, 'sawtooth', 0.24); g.audio.tone(62, 90, 2.6, 'square', 0.1); } if (i === 2) { if (Math.random() < 0.35) g.fx.dust(B.clone().add(V3((Math.random() - 0.5) * 5, 0.1, (Math.random() - 0.5) * 5)), 2); if (Math.random() < 0.12) g.fx.addShake(0.35); } }
        if (i === 0) { const h = this.head(1.3), a = this.clear(h, h.clone().addScaledVector(to, 2.6).addScaledVector(sd, 0.9).add(V3(0, 0.1, 0))), b = this.clear(h, h.clone().addScaledVector(to, 3.6).addScaledVector(sd, 1.2)); g.cine.glide([a, h.clone().addScaledVector(to, -9).add(V3(0, 2.6, 0)), b, h.clone().addScaledVector(to, -9).add(V3(0, 1.9, 0))], t, 3.4); } else if (i === 2) g.cine.glide([B.clone().addScaledVector(to, -9).addScaledVector(sd, 3).setY(0.7), B.clone().setY(2.4), B.clone().addScaledVector(to, -10.5).addScaledVector(sd, 2.4).setY(0.6), B.clone().setY(5.4)], t, 3.2); else if (i === 3 && mine) g.cine.frame(this.mox.clone(), to.clone().addScaledVector(sd, 0.2).normalize(), 1.7, 0.1, t); else g.cine.frame(this.head(), to.clone().addScaledVector(sd, i === 1 ? -0.4 : -0.55).normalize(), i === 1 ? 2.0 : 2.3, 0.05, t);
      },
      onDone: () => { g.tod.film(null); if (mine) this.end(); else g.camRig.snap(P); g.camRig.yaw = P.yaw; g.cine.title('GRIMLAMP', 'It drinks the lights'); after(); } });
  }

  lightsBack(boss, after) {
    const g = this.g, P = g.player, B = boss.pos.clone(); let on = 0; const out = V3(-0.4, 0, -1).normalize(); if (P.mode !== 'foot') P.setMode('foot', true); this.stage(B.clone().addScaledVector(out, 5), Math.atan2(out.x, out.z), B.clone().addScaledVector(out, 5.3).add(V3(1.3, 0, 0)));
    g.cine.play({ id: 'a2_lights', lines: [[K, '...and STAY unplugged.', { t: 2.2, pose: 'point' }], ['~', '', { t: 6 }], [X, '*ting!*', { t: 1.6 }], [F, '(crackling over a radio) Kip? KIP! Every light in the city just came back at once! Was that YOU?', { t: 4.4 }], [K, 'Mostly Moxie.', { t: 2, pose: 'shrug' }]],
      camera: (dt, i, t) => {
        this.park(i === 2 ? Math.abs(Math.sin(t * 7)) * 0.4 : 0); const T = [1.0, 1.7, 2.3, 2.8, 3.2, 3.5], n = i === 0 ? 0 : i === 1 ? T.filter((q) => t > q).length : 6; if (n > on) { on = n; g.audio.tone(130 + n * 34, 130 + n * 34, 0.3, 'square', 0.05); g.audio.tone(392 * 2 ** (n * 2 / 12), 392 * 2 ** (n * 2 / 12), 0.9, 'triangle', 0.07); g.audio.noise(0.1, 2400, 0.1, 'bandpass'); if (n === 6) { g.audio.bigCollect(); g.cine.flash(0xffe9b0, 0.35); } }
        g.tod.film(1, [0.05, 0.2, 0.36, 0.52, 0.7, 0.86, 1.15][n]);
        if (i === 1) g.cine.glide([V3(3, 9, 33), V3(-3, 5.5, -20), V3(1, 13.5, 40), V3(-3, 6, -20)], t, 6); else if (i === 2) g.cine.frame(this.mox.clone(), out.clone().add(V3(0.3, 0.1, 0)).normalize(), 1.8, 0.1, t); else g.cine.frame(this.head(), out.clone().add(V3(i === 3 ? -0.5 : 0.45, 0.03, 0)).normalize(), i === 3 ? 2.6 : 2.0, 0.05, t);
      },
      onDone: () => { g.tod.film(null); g.tod.lightsBack(); g.tod.set('night', true); this.end(); after(); } });
  }

  // a game closed in the middle of a scene: the thing was picked up (or the boss beaten) and saved, but what the
  // scene hands over at its end never was. Loading puts that right, so the story can always carry on.
  heal() {
    const g = this.g, s = g.missions.s, E = g.entities, U = g.player.unlocked, big = E.enemies.find((e) => e.kind === 'bulwark');
    if (s.moe === 'active' && big && !big.alive && !(E.doorbell && !E.doorbell.got)) E.dropDoorbell(big.home.clone()); // the doorbell he dropped, still lying there
    if (s.moe === 'done') U.rubber = true;
    if (E.heavyCore.got && s.tower === 'active') { s.tower = 'done'; s.galleria = 'active'; } if (E.heavyCore.got && s.tower === 'done') U.heavy = true;
    if (E.recover.got && s.galleria === 'active') s.galleria = 'done'; if (s.galleria === 'done') U.sticky = true;
    if (g.lux.s.met) U.crystal = true;
    if (g.act3.solo) { Object.assign(g.act3.s.kept, { rubber: true, heavy: true, sticky: true, crystal: true }); g.act3.mask(); } // (Act 3 has them put away: js/act3.js)
    this.oweGilt = g.boss.s.beaten && !s.giltMet ? 2.5 : 0; // Gilt's visit follows Grimlamp: it plays shortly after loading
  }
  update(dt) {
    const g = this.g, s = g.missions.s, P = g.player; if (this.oweGilt > 0 && g.state === 'play' && !g.dlg && !g.cine.on && P.grounded && (this.oweGilt -= dt) <= 0) { g.tod.set('night', true); g.gilt.meet(() => g.save()); }
    // through the junkyard gate for the first time
    if (s.moe === 'active' && !s.yard && g.state === 'play' && !g.dlg && !g.cine.on && P.grounded && P.pos.z > 49 && P.pos.z < 90 && P.pos.x > -18 && P.pos.x < 40 && P.pos.y < 2) this.yard();
  }
}
