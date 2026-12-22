// ACT 3, start to finish. One step at a time, saved:
//   ''         after Grimlamp and Gilt's hello: head back to the plaza
//   'gilded'   he's painted the city gold (js/gilding.js); win back four districts. Halfway: the contract
//   'crown'    the Concrete Crown, sponsored by Gilt Holdings (js/crown.js)
//   'chase'    the ceremony goes wrong: he takes Moxie. Kip alone, no board, over the roofs of Shop Row
//   'reveal'   Nana knows what Moxie is, and whose hoodie that was
//   'rally'    friends: three favours out of five, on a mended board
//   'gate'     the Ironworks gate
//   'works'    inside (js/works.js): three valves
//   'clanky'   the furnace hall (js/clanky.js)
//   'done'     the furnace is relit. Credits, and the city stays open
import THREE from './three.js';
import { toon, outline } from './materials.js';
import { crownMesh } from './cast.js';
import { cageMesh } from './gilt.js';
import { LOOK } from './look.js';
import { ZONES } from './gilding.js';
import { rollCredits, fakeEnding } from './credits.js';
import { damp, clamp } from './util.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const M = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; return m; };
const ease = (t) => t * t * (3 - 2 * t);
const K = 'Kip', G = 'Mister Gilt', X = 'Moxie', NANA = 'Nana Rivet';
const STAGE = V3(-9, 0, 12), CROWN_AT = V3(-5.6, 0, 8.6);
export const GATE = V3(-40, 0, -125.4);
export const FORMS = ['board', 'rubber', 'heavy', 'sticky', 'crystal'];
// the chase: through each ring in turn (the pipe up, four roofs, down to the road)
export const CHASE = [[-26.4, 1.2, -34.6], [-31, 10.4, -43], [-12, 7.9, -43], [12, 9.4, -43], [44, 8.4, -43], [57, 1.2, -56]].map((p) => V3(...p));
const CHASE_T = 70;
export const FAVOURS = {
  cal: { who: 'Coo-Coo Cal', at: [7, -57], ask: [['Coo-Coo Cal', 'They took the BALL? Oh that is it. That is IT.'], ['Coo-Coo Cal', 'I can wake every pigeon from here to the coast, but they only fly to a big noise. Make the canal ROAR, baby. Six thousand points, any way you like.']],
    task: 'bank 6,000 points in the Dry Canal', done: [['Coo-Coo Cal', 'HEAR THAT? Four hundred pigeons. They\'ll be on Gilt\'s guards like sprinkles. Coo COO!']], kind: 'bank', need: 6000, zone: [-92, 92, -90, -58], mark: [0, -2, -70] },
  local_chip: { who: 'Chip', at: [86, -26], ask: [['Chip', 'That wall round the Ironworks is six metres. I can build a ramp over it. I need my rails run smooth first.'], ['Chip', 'Grind anything up here round the tower and the Big Half. Eight seconds, all told. Wear \'em shiny for me.']],
    task: 'grind for 8 seconds round the tower and the Big Half', done: [['Chip', 'Smooth as a spoon. One ramp, coming up. No charge. First time in my life I\'ve said that.']], kind: 'grind', need: 8, zone: [46, 126, -36, 34], mark: [71, 3, 0] },
  local_pinch: { who: 'Pinch', at: [-41, 103], ask: [['Pinch', 'Gilt\'s coal comes in through my docks. If somebody ran the mooring lights before his ship does, she\'d tie up at the wrong pier.'], ['Pinch', 'Five lights. Forty-five seconds. I\'d do it, but, you know. Crab.']],
    task: 'run the five mooring lights in 45 seconds', done: [['Pinch', 'Ha! She\'s docked at the sewage pier. No coal for the big gold man tonight.']], kind: 'rings', time: 45, pts: [[-22, 1.4, 113], [-2, 1.4, 118], [20, 1.4, 113], [42, 1.4, 118], [56, 1.4, 108]] },
  local_glint: { who: 'Glint', at: [21, 47], ask: [['Glint', 'You want to hear something good? He never paid the Clank gang for that doorbell job. Not one bolt.'], ['Glint', 'He sent them crates of "thank you" gold paint instead. Five of them, all over the yard. Smash those and I reckon the big one would ram a wall for you.']],
    task: 'smash the five gold crates in the junkyard', done: [['Glint', 'Look at him. The Bulwark. He\'s STAMPING. That\'s a happy stamp. He\'s in.']], kind: 'smash', need: 5, mark: [10, 2, 69], pts: [[0, 0, 56], [28, 0, 60], [-10, 0, 80], [16, 0, 90], [30, 0, 82]] },
  moe: { who: 'Moe Grubbins', at: [-28, -15], ask: [['Moe Grubbins', 'Every doorbell in this city runs off one wire. My wire. You ring four of the old ones and every soul in Scrap City comes to their door at once.'], ['Moe Grubbins', 'Four bells, round the plaza. Follow the ringing. And kid... go get your friend.']],
    task: 'ring Moe\'s four doorbells round the plaza', done: [['Moe Grubbins', '*ding* *dong* *DING* *Gerald* ...They\'re ALL coming out. Would you look at that. They\'re all coming out.']], kind: 'bells', need: 4, mark: [-14, 2, 0], pts: [[-34, 0, 6], [-4, 0, -19], [15, 0, 26], [-20, 0, 34]] },
};
export const NEED_FAVOURS = 3;

export class Act3 {
  constructor(game) {
    this.g = game; this.s = { step: '', offer: '', fav: {}, prog: {}, valves: {}, falls: 0, kept: null, loaner: false }; this.t = 0; this.wait = 0;
    const S = game.scene;
    this.cage = cageMesh(); this.cage.visible = false; S.add(this.cage);
    this.cable = M(new THREE.CylinderGeometry(0.03, 0.03, 1, 6).translate(0, 0.5, 0), toon(0x2a2530)); this.cable.visible = false; S.add(this.cable);
    // the ring Kip runs through, and the props of the favours
    const glow = (hex, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), transparent: true, opacity: 0.9, depthWrite: false });
    this.ring = new THREE.Group(); this.ring.add(new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.09, 10, 40), glow(0xff4fa3, 2.2))); this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 16, 12, 1, true).translate(0, 8, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff4fa3).multiplyScalar(0.6), transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); this.ring.add(this.beam); this.ring.visible = false; S.add(this.ring);
    this.crates = FAVOURS.local_glint.pts.map((p) => { const m = M(new THREE.BoxGeometry(1.1, 1.1, 1.1), toon(0xffc93a), p[0], p[1] + 0.55, p[2]); m.add(new THREE.Mesh(m.geometry, outline(0.03))); m.add(M(new THREE.BoxGeometry(1.14, 0.16, 1.14), toon(0xa06a14))); m.visible = false; S.add(m); return m; });
    this.bells = FAVOURS.moe.pts.map((p) => { const b = new THREE.Group(); b.add(M(new THREE.CylinderGeometry(0.05, 0.07, 1.5, 8), toon(0x3a3446), 0, 0.75, 0)); const plate = M(new THREE.BoxGeometry(0.42, 0.6, 0.12), toon(0xc8952a), 0, 1.6, 0); plate.add(new THREE.Mesh(plate.geometry, outline(0.02))); b.add(plate); b.add(M(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 16).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff0b0).multiplyScalar(1.8) }), 0, 1.6, 0.09)); b.position.set(...p); b.visible = false; S.add(b); return b; });
    this.buildGate();
  }
  get step() { return this.s.step; }
  get busy() { const g = this.g; return !!(g.dlg || g.cine?.on || g.talking || this.choosing || g.state !== 'play' || g.opening?.hush || g.sessions?.active || g.missions?.challenge || g.runs?.active || g.skate?.active || g.crown?.active || g.deliveries?.active || g.playground?.building || g.hoops?.on); }
  get solo() { return this.s.kept !== null; }
  serialize() { return this.s; }
  load(s) {
    this.s = { step: '', offer: '', fav: {}, prog: {}, valves: {}, falls: 0, kept: null, loaner: false, ...(s || {}) };
    if (this.solo) this.mask(); this.g.moxie.away = this.solo; this.chase = null; this.run = null; this.refresh();
  }
  refresh() {
    const r = this.s.step === 'rally'; this.crates.forEach((m, i) => { m.visible = r && this.s.fav.local_glint === 1 && !this.s.prog['c' + i]; }); this.bells.forEach((m, i) => { m.visible = r && this.s.fav.moe === 1; });
    this.gateOpen(this.s.step === 'works' || this.s.step === 'clanky' || this.s.step === 'done');
  }
  go(step) { this.s.step = step; this.wait = 0; this.refresh(); this.g.audio.track = null; this.g.save(); }

  // ---- Moxie's gone: Kip keeps only what his own feet can do (and, later, a mended board)
  mask() { const u = this.g.player.unlocked; for (const f of FORMS) u[f] = f === 'board' && this.s.loaner; }
  takeMoxie() { const P = this.g.player; if (this.solo) return; this.s.kept = { ...P.unlocked }; this.s.loaner = false; if (P.mode !== 'foot') P.setMode('foot', true); this.mask(); this.g.moxie.away = true; this.g.moxie.setForm('ball', true); this.g.hud.forms('foot', P.unlocked); }
  freeMoxie() { const g = this.g, P = g.player; if (!this.solo) return; Object.assign(P.unlocked, this.s.kept); this.s.kept = null; this.s.loaner = false; g.moxie.away = false; g.moxie.group.visible = true; if (P.mode !== 'foot') P.setMode('foot', true); g.moxie.state = 'follow'; g.moxie.pos.copy(P.pos).add(V3(1.2, 1, 0)); g.hud.forms(P.mode, P.unlocked); }

  fade(fn) { const g = this.g; if (this._qa) { fn(); return; } document.body.classList.add('fading'); this.fading = { t: 0.34, fn }; }
  stand(p, yaw, mox) { const P = this.g.player; if (P.mode !== 'foot') P.setMode('foot', true); P.pos.copy(p); if (p.y < 0.2) P.pos.y = 0; P.vel.set(0, 0, 0); P.yaw = yaw; P.state = p.y < 0.2 ? 'ground' : 'air'; if (mox && !this.solo) { const m = this.g.moxie; m.state = 'follow'; m.pos.copy(mox); m.vel.set(0, 0, 0); } this.g.combo.reset(); }
  head(d = 1.15) { return this.g.player.pos.clone().add(V3(0, d, 0)); }

  // ---- a question with two answers. Left / right and A, a tap, or a click
  choose(q, opts, cb) {
    const g = this.g, el = this._ch || (this._ch = Object.assign(document.createElement('div'), { id: 'choice' })); if (!el.parentNode) document.body.appendChild(el);
    el.innerHTML = `<p>${q}</p><div>${opts.map(([a, b], i) => `<button data-i="${i}"><b>${a}</b><small>${b}</small></button>`).join('')}</div>`; el.classList.add('on');
    this.choosing = { i: 1, cb, cool: 0.35 }; g.player.locked = true; g.talking = true; this.pick(1);
    el.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => this.answer(+b.dataset.i)));
  }
  pick(i) { this.choosing.i = i; this._ch.querySelectorAll('button').forEach((b, k) => b.classList.toggle('sel', k === i)); }
  answer(i) { const c = this.choosing; if (!c || c.cool > 0) return; this.choosing = null; this._ch.classList.remove('on'); this.g.player.locked = false; this.g.talking = false; this.g.input.clearPresses(); this.g.audio.ui(); c.cb(i); }

  // ================================================================ scenes
  // Gilt's PA over a city going gold from the edges in
  sceneGilding() {
    const g = this.g, gd = g.gilding, P = g.player; g.tod.set('dusk', true); this.stand(V3(-14, 0.05, 6), -0.6, V3(-12.6, 0.6, 6.6)); gd.begin(true); gd.group.visible = false;
    let r = 150; const paint = () => { ZONES.forEach((z, i) => { const w = LOOK.lkGw.value[i]; w.set(z.at[0], z.at[1], 0, 1); }); };
    paint(); LOOK.lkGw.value.forEach((w) => { w.w = 0; });
    g.audio.playTrack('gilt');
    g.cine.play({ id: 'gild', lines: [
      ['~', '', { t: 4.4 }], [G, 'Good morning, Scrap City! Do you notice anything... shinier?', { t: 3.6 }], [G, 'No skating. No spraying. No scuffing. Gilt Holdings has bought the plaza, the park, the canal and the docks.', { t: 4.6 }],
      [G, 'Everything shines when it\'s mine.', { t: 2.6 }], [K, 'He painted the whole plaza. He painted the PIGEONS.', { pose: 'startle' }], [X, '*grrrr...*', { t: 1.3, sfx: 'grr' }], [K, 'Yeah. Let\'s go scuff it.', { pose: 'point' }]],
      camera: (dt, i, t) => {
        const C = g.camera; for (const w of LOOK.lkGw.value) w.w = Math.min(1, w.w + dt * 0.27);
        if (i === 0) g.cine.glide([V3(70, 46, 84), V3(0, 0, 0), V3(34, 26, 54), V3(-8, 2, -6)], t, 4.6);
        else if (i === 1) g.cine.glide([V3(-6, 5.6, 22), V3(0, 3, 4), V3(-9, 4.2, 19), V3(0, 3.4, 2)], t, 3.8);
        else if (i === 2) g.cine.glide([V3(18, 3.2, -30), V3(40, 1, -6), V3(20, 5, -24), V3(38, 1, 2)], t, 4.6);
        else if (i === 3) g.cine.glide([V3(-20, 3, -52), V3(0, -3, -72), V3(-14, 2.4, -54), V3(10, -3, -72)], t, 3);
        else if (i === 5) g.cine.frame(g.moxie.pos.clone(), V3(-0.4, 0.15, 1).normalize(), 1.7, 0.1, t); else g.cine.frame(this.head(), V3(-0.5, 0.05, 1).normalize(), 2.3, 0.1, t);
        void C; void r;
      },
      onDone: () => { this.go('gilded'); gd.begin(); g.camRig.snap(P); g.hud.toast('Skate the gold off: grind stoppers, flatten signs, splat Polishers, bank combos', 'good'); } });
  }

  // the limo pulls up beside the plaza: a contract, and a choice
  sceneOffer() {
    const g = this.g, P = g.player, Gi = g.gilt, L = Gi.limo.g, md = Gi.md, back = P.pos.clone(), yaw = P.yaw;
    const kip = V3(-4, 0.05, 34.4), stop = V3(-4, 0, 39.6), from = stop.clone().add(V3(34, 0, 0)), away = stop.clone().add(V3(-34, 0, 0)); this.s.offer = 'seen';
    this.fade(() => {
      this.stand(kip, 0, V3(-5.3, 0.5, 34)); g.audio.playTrack('gilt'); let rise = 0;
      const drive = (a, b, k, out) => { L.visible = true; L.position.copy(a).lerp(b, out ? k * k : 1 - (1 - k) ** 2); L.rotation.y = -Math.PI / 2; md.g.visible = rise > 0.01; md.g.position.set(L.position.x + 0.4, L.position.y - 0.45 + ease(rise) * 0.95, L.position.z); md.g.rotation.y = Math.PI; };
      const gh = () => md.head.getWorldPosition(V3()), GD = V3(-0.3, 0.05, -1).normalize(), KD = V3(0.4, 0, 1).normalize();
      const shots = (i, t, dt, gi) => { rise = clamp(rise + dt * 1.6, 0, 1); drive(from, stop, 1); Gi.talkT = g.dlg?.lines[g.dlg.i]?.[0] === G ? Gi.talkT + dt : 0; if (gi) g.cine.frame(gh().add(V3(0, -0.2, 0)), GD, 2.5, 0.05, t); else g.cine.frame(this.head(), KD, 2.0, 0.1, t); };
      g.cine.play({ id: 'offer', keepCine: true, lines: [['~', '', { t: 2.6, pose: 'wary' }], [G, 'There he is! Two of my districts, back to that dreadful COLOUR. I\'m not even cross. I\'m impressed.', { t: 4 }], [G, 'Skate for me. Your face on every billboard. A board of solid gold. And the guards go home.', { t: 4 }], [K, 'What do you want for it?', { pose: 'wary' }], [G, 'Your signature. And the ball.', { t: 2.4 }], [X, '*?!*', { t: 1.2, sfx: 'ask' }]],
        camera: (dt, i, t) => { if (i === 0) { drive(from, stop, Math.min(1, t / 2.4)); g.cine.glide([kip.clone().add(V3(4, 1.6, -4.5)), kip.clone().add(V3(4, 1, 5)), kip.clone().add(V3(1.4, 1.5, -4)), stop.clone().add(V3(0, 1.2, 0))], t, 2.6); } else if (i === 5) g.cine.frame(g.moxie.pos.clone(), V3(-0.4, 0.1, 1).normalize(), 1.6, 0.1, t); else shots(i, t, dt, i !== 3); },
        onDone: () => this.choose('The pen is gold too. Of course it is.', [['SIGN', 'The gold board. The billboards. The easy life.'], ['WALK AWAY', 'Everybody signs eventually. Not you.']], (c) => {
          const leave = (after) => { let k = 0; g.cine.play({ id: c === 0 ? 'sign' : 'walk', lines: [...(c === 0 ? [[G, 'You CHEWED it?! That was VELLUM!', { t: 2.6 }], [X, '*burp.*', { t: 1.3, sfx: 'chirp' }], [K, 'She says no thanks.', { pose: 'shrug' }]] : [[K, 'I\'ve got a board. And she isn\'t a ball. She\'s Moxie.', { t: 2.8, pose: 'point' }], [G, 'Hm. Everybody signs eventually, my boy.', { t: 2.8 }]]), ['~', '', { t: 2.4 }]],
            camera: (dt, i, t, line) => { if (line[0] === '~') { rise = clamp(rise - dt * 2.5, 0, 1); k = Math.min(1, t / 2.3); drive(stop, away, k, true); g.cine.glide([kip.clone().add(V3(3.4, 2, -1.4)), kip.clone().add(V3(-4, 1.2, 3)), kip.clone().add(V3(3, 2.2, -1.2)), away.clone().setY(1)], t, 2.4); } else if (line[0] === X) g.cine.frame(g.moxie.pos.clone(), V3(-0.4, 0.1, 1).normalize(), 1.6, 0.1, t); else shots(i, t, dt, line[0] === G); }, onDone: after }); };
          const over = () => { L.visible = false; md.g.visible = false; this.s.offer = c === 0 ? 'signed' : 'walked'; g.camRig.snap(P); g.audio.track = null; g.save(); g.hud.toast(c === 0 ? 'Contract: digested.' : 'You walked away.', 'good'); void back; void yaw; };
          if (c === 0) { this.ending = true; g.player.locked = true; fakeEnding(g, () => { this.ending = false; g.player.locked = false; leave(over); }); } else leave(over);
        }) });
    });
  }

  // the ceremony. He was never after the Crown
  sceneCeremony() {
    const g = this.g, P = g.player, Gi = g.gilt, md = Gi.md, L = Gi.limo.g, mox = g.moxie, at = CROWN_AT.clone().setY(0.05), giltAt = V3(-6.9, 0, 11.2), moxAt = V3(-3.6, 0.42, 8.2);
    this.fade(() => {
      g.tod.set('night', true); this.stand(at, Math.atan2(giltAt.x - at.x, giltAt.z - at.z), moxAt); g.audio.playTrack('gilt'); const C = crownMesh(0.16); g.scene.add(C); C.visible = false; const first = !g.kip.crown?.visible;
      const cage = this.cage, cab = this.cable; let y = 14; const GF = V3(0.55, 0.05, -1).normalize(), KF = V3(-0.35, 0.05, 1).normalize();
      const up = (yy) => { cage.position.set(moxAt.x, yy, moxAt.z); cage.visible = true; cab.visible = true; cab.position.copy(cage.position).add(V3(0, 1.7, 0)); cab.scale.y = 40; };
      g.cine.play({ id: 'cere', lines: [[G, 'Citizens! Gilt Holdings is proud to present the Concrete Crown to our champion: Kip!', { t: 3.8 }], ['Marquee', '(They told me to clap. I\'m clapping. This is me clapping.)', { t: 2.6 }], [G, 'And a gift to you all. I am reopening... the IRONWORKS.', { t: 3.4 }], [G, 'Jobs! Lights! A city run properly at last. All she needs is a spark.', { t: 3.8 }], [G, 'And look. Somebody\'s brought me one.', { t: 2.8 }], [X, '*!!!*', { t: 1.5, sfx: 'ask', pose: 'startle' }], [K, 'MOXIE!', { t: 1.6, pose: 'startle', near: true }], [G, 'Thank you for looking after her. I\'ll take it from here.', { t: 3 }], ['~', '', { t: 3 }]],
        camera: (dt, i, t) => {
          md.g.visible = true; md.g.position.copy(giltAt); md.g.rotation.y = Math.atan2(at.x - giltAt.x, at.z - giltAt.z); Gi.talkT = [0, 2, 3, 4, 7].includes(i) ? Gi.talkT + dt : 0; if (first) { C.visible = i < 6; C.position.copy(giltAt).add(V3(0.62, 1.5 + Math.sin(this.t * 2) * 0.03, -0.3)); C.rotation.y += dt; }
          if (i < 5) { mox.vel.set(0, 0, 0); mox.pos.copy(moxAt); mox.group.position.copy(moxAt); }
          if (i === 5) { y = Math.max(0, y - dt * (10 + (14 - y) * 6)); if (y === 0 && !this._clang) { this._clang = 1; g.audio.smash(); g.audio.clank(); g.fx.addShake(0.6); g.fx.dust(moxAt.clone().setY(0.1), 14); } up(y); }
          if (i >= 6) { if (i === 7) y = Math.min(9, y + dt * 2.4); up(y); mox.group.position.copy(moxAt).add(V3(0, y + 0.1, 0)); mox.pos.copy(mox.group.position); mox.vel.set(0, 0, 0); }
          if (i === 8) { const dn = Math.max(1.72, 9 - t * 7), go = Math.max(0, t - 1.3); L.visible = true; L.position.set(-62 + go * go * 7, 0, -56); L.rotation.y = Math.PI / 2; cage.position.set(L.position.x, dn, -56); cab.visible = dn > 1.8; cab.position.copy(cage.position).add(V3(0, 1.7, 0)); mox.group.position.copy(cage.position).add(V3(0, 0.68, 0)); md.g.visible = false; }
          const gh = giltAt.clone().add(V3(0, 1.9, 0));
          if (i === 0) g.cine.glide([V3(-0.4, 3, 15.5), V3(-7, 1.3, 10.4), V3(-2.2, 2, 14.6), V3(-6.6, 1.4, 10.4)], t, 3.8); else if (i === 1) g.cine.frame(STAGE.clone().add(V3(0, 2.1, 0)), V3(0.7, 0.05, -0.7).normalize(), 2.4, 0.1, t); else if (i <= 4) g.cine.frame(gh, GF, i === 4 ? 1.5 : 2.4, 0.05, t); else if (i === 5) g.cine.glide([V3(-1.4, 0.8, 11.6), moxAt, V3(-1.8, 1, 11.2), moxAt], t, 1.4); else if (i === 6) g.cine.frame(this.head(), KF, 1.8, 0.1, t); else if (i === 7) g.cine.glide([V3(-0.6, 0.8, 13.4), V3(-4.6, 1.8, 8.6), V3(-0.8, 0.7, 13.6), V3(-4.4, 3.6, 8.4)], t, 3); else g.cine.glide([V3(-54, 1.8, -51.5), V3(-62, 2.4, -56), V3(-53, 1.6, -51.6), V3(-48, 1.6, -56)], t, 3);
        },
        onDone: () => { this._clang = 0; g.scene.remove(C); cage.visible = cab.visible = false; md.g.visible = false; L.visible = false; if (!g.crown.s.wins) g.crown.s.wins = 1; g.kip.setCrown(true); this.takeMoxie(); this.go('chase'); this.startChase(); g.camRig.snap(P); } });
    });
  }

  startChase() {
    const g = this.g; this.chase = { i: 0, t: CHASE_T + Math.min(45, (this.s.falls || 0) * 15), lx: -60 }; g.player.hearts = g.player.maxHearts; g.player.checkpoint.copy(CROWN_AT).setY(0.05); g.player.checkYaw = Math.PI;
    g.audio.playTrack('challenge'); g.hud.toast('NO BOARD. NO MOXIE. RUN!', 'good', { now: true }); g.hud.toast('Up the drainpipe and over the roofs: push the stick into a pipe to climb');
  }
  updateChase(dt) {
    const g = this.g, c = this.chase, P = g.player, L = g.gilt.limo.g; if (!c) return;
    c.t -= dt; const p = CHASE[c.i], R = this.ring; R.visible = true; R.position.copy(p); R.children[0].rotation.y += dt * 2.2;
    // the limo keeps pace along the road below, Moxie swinging in her cage on its roof
    const lead = [-34, -30, -10, 14, 46, 74][c.i]; c.lx = damp(c.lx, lead, 0.9, dt); L.visible = true; L.position.set(c.lx, 0, -56); L.rotation.y = Math.PI / 2; for (const w of g.gilt.limo.wheels) w.rotation.x += dt * 14; this.cage.visible = true; this.cage.position.set(c.lx, 1.72, -56); this.cage.rotation.z = Math.sin(this.t * 5) * 0.06;
    const m = g.moxie.group; m.visible = true; m.position.set(c.lx, 2.4, -56);
    g.hud.challengeText(true, Math.max(0, c.t), `${c.i} / ${CHASE.length}`, false, 'AFTER THAT LIMO');
    if (P.pos.clone().add(V3(0, 0.9, 0)).distanceTo(p) < 2.3) { c.i++; g.audio.collect(c.i); g.fx.burst(p, [0xff4fa3, 0xffffff], 14, 5); c.t += 4; if (c.i >= CHASE.length) { this.endChase(true); return; } }
    if (c.t <= 0) this.endChase(false);
  }
  endChase(won) {
    const g = this.g, P = g.player; this.chase = null; this.ring.visible = false; g.hud.challenge(false); const L = g.gilt.limo.g;
    if (!won) { this.s.falls = (this.s.falls || 0) + 1; this.fade(() => { L.visible = this.cage.visible = g.moxie.group.visible = false; this.stand(CROWN_AT.clone().setY(0.05), Math.PI); g.camRig.snap(P); this.startChase(); g.hud.toast('They got away. Again, faster. (You get more time now.)', '', { now: true }); }); return; }
    g.cine.play({ id: 'gone', lines: [['~', '', { t: 2.4 }], [K, 'MOXIE!!', { t: 1.8, pose: 'startle' }], [X, '*boing...*', { t: 1.6, sfx: 'sad' }], [K, '...', { t: 2.2, pose: 'read' }]],
      camera: (dt, i, t) => { L.visible = this.cage.visible = true; const k = Math.min(1, (i === 0 ? t : 3 + t) / 3.4), x = 60 + 50 * k; L.position.set(x, 0, -56 - Math.max(0, k - 0.5) * 40); L.rotation.y = Math.PI / 2 + Math.max(0, k - 0.5) * 1.4; this.cage.position.copy(L.position).setY(1.72); g.moxie.group.position.copy(L.position).setY(2.4); P.yaw = Math.PI / 2; if (i === 2) g.cine.frame(this.head(0.9), V3(-1, 0.25, 0.3).normalize(), 3.6, 0.6, t); else g.cine.frame(this.head(), i === 0 ? V3(-1, 0.2, 0.25).normalize() : V3(0.8, 0.05, 0.5).normalize(), i === 0 ? 4 : 2, 0.3, t); },
      onDone: () => { L.visible = this.cage.visible = g.moxie.group.visible = false; this.go('reveal'); g.camRig.snap(P); g.hud.toast('Find Nana. She went quiet when you said his name.'); } });
  }

  // the fountain, at night
  sceneReveal() {
    const g = this.g, P = g.player, n = g.locals.list.find((q) => q.id === 'local_nana'), at = n.p.clone(), kip = at.clone().add(V3(-1.9, 0, -1.2)); g.audio.playTrack('reveal');
    this.stand(kip.setY(0.05), Math.atan2(at.x - kip.x, at.z - kip.z)); const nh = () => at.clone().add(V3(0, 1.05, 0)), to = at.clone().sub(kip).setY(0).normalize(), sd = V3(to.z, 0, -to.x);
    const NF = to.clone().negate().addScaledVector(sd, 0.5).normalize(), KF = to.clone().addScaledVector(sd, 0.5).normalize();
    g.cine.play({ id: 'nana', lines: [[K, 'He took her, Nana. He said she was a spark.', { t: 3, pose: 'read' }], [NANA, '...Sit down, dear.', { t: 2.2 }], [NANA, 'I kept the great furnace at the Ironworks. Thirty-one years. People think a furnace is a hole you put coal in.', { t: 4.6 }], [NANA, 'Ours was alive. It hummed when the night shift sang. It liked Clanky best.', { t: 4 }],
      [NANA, 'Then Aurelius Gilt bought the place, and he was going to cut the fire out and sell it to a richer city.', { t: 4.4 }], [NANA, 'So the last night, I opened the flue. I let the spark go up the chimney. I told it: find somebody worth coming down for.', { t: 5 }], [K, 'Moxie.', { t: 1.8 }], [NANA, 'Nine years up in the clouds. And the week this city was nearly dark, down she came. On YOU.', { t: 4.4 }],
      [K, 'Why me? I\'m nobody\'s kid.', { t: 2.6, pose: 'read' }], [NANA, 'Whose hoodie is that, do you think?', { t: 2.6 }], [NANA, 'I knitted one for everyone on my shift. Four hundred and six. There was a box left at the gate that last night, with a baby in it, and it was cold. So we gave you one too.', { t: 6 }],
      [NANA, 'We all took turns. The whole shift. Till he scattered us. You were never nobody\'s kid, Kip. You were EVERYBODY\'S.', { t: 5.4 }], [K, '...', { t: 2.4, pose: 'read' }], [K, 'I\'m going to get her back.', { t: 2.2, pose: 'wary' }], [NANA, 'Not on your feet, you\'re not. Chip mended this. It was in the box too. Only half of it, but he\'s good with halves.', { t: 5 }]],
      camera: (dt, i, t, line) => { if (i === 5) g.cine.glide([V3(-3, 1.2, 14), V3(0, 3, 4), V3(-4, 0.8, 15), V3(0, 12, 0)], t, 5.4); else if (i === 12) g.cine.frame(this.head(1.25), KF, 1.15, 0.05, t, 0.1); else if (line[0] === K) g.cine.frame(this.head(), KF, 1.9, 0.1, t); else { const wide = i === 1 || i === 7 || i === 14; if (wide) g.cine.glide([kip.clone().lerp(at, 0.5).addScaledVector(sd, 4.6).setY(1.5), kip.clone().lerp(at, 0.5).setY(0.85), kip.clone().lerp(at, 0.5).addScaledVector(sd, 4).setY(1.3), kip.clone().lerp(at, 0.5).setY(0.85)], t, 5); else if (i === 9) g.cine.frame(this.head(0.95), KF, 1.25, 0.02, t); else g.cine.frame(nh(), i % 2 ? NF : NF.clone().addScaledVector(sd, 0.9).normalize(), i > 9 ? 1.7 : i === 3 || i === 4 ? 1.9 : 2.4, 0.1, t); } },
      onDone: () => { this.s.loaner = true; this.mask(); g.hud.forms(P.mode, P.unlocked); this.go('rally'); g.camRig.snap(P); g.audio.bigCollect(); g.celebrate(); g.hud.toast('Got the MENDED BOARD. {form1} to ride. (No forms without Moxie.)', 'good'); g.hud.toast('The Ironworks is a fortress. Ask your friends: three favours, any three'); } });
  }

  // everybody at the gate
  sceneGate() {
    const g = this.g, P = g.player, bull = g.entities.enemies.find((e) => e.kind === 'bulwark')?.md.g, was = bull && { p: bull.position.clone(), v: bull.visible, r: bull.rotation.y }, kip = GATE.clone().add(V3(3.2, 0.05, 6)); g.audio.playTrack('challenge');
    const cast = [[g.entities.moe?.g, -4.4, 10.5], [g.entities.cal?.g, -2.6, 5.2], [g.locals.list.find((n) => n.id === 'local_nana')?.g, 5.4, 7.6], [g.locals.list.find((n) => n.id === 'local_chip')?.g, 6.6, 5.6], [g.crown.m?.npc, -7.4, 7], ...[['dot', -1.0, 12.4], ['penny', 1.6, 13.4], ['bramble', -9.4, 10.8], ['fig', 8.8, 8.6], ['gully', 4.2, 13.6]].map(([id, x, z]) => [g.entities.npcs.find((n) => n.id === id)?.g, x, z])].filter((c) => c[0]).map(([m, x, z]) => ({ m, p: m.position.clone(), r: m.rotation.y, x, z }));
    this.fade(() => {
      this.stand(kip, Math.PI); let hit = false;
      g.cine.play({ id: 'gate', lines: [[K, 'You all came.', { t: 2, pose: 'wary' }], ['Moe Grubbins', 'Every bell in the city went off, kid. What were we gonna do, NOT answer?', { t: 3.8 }], ['Coo-Coo Cal', 'Pigeons are GO. Guards are covered in, uh. Well. They\'re covered.', { t: 3.4 }], [NANA, 'That was our gate. We painted it every spring. ...Knock.', { t: 3.6 }], ['~', '', { t: 2.4 }], [K, 'Hold on, Moxie.', { t: 2, pose: 'point' }]],
        camera: (dt, i, t, line) => {
          for (const c of cast) { c.m.position.set(GATE.x + c.x, 0, GATE.z + c.z); c.m.rotation.y = Math.atan2(kip.x - c.m.position.x, kip.z - c.m.position.z); }
          if (bull) { bull.visible = i >= 3; const k = i === 4 ? Math.min(1, t / 1.1) : i > 4 ? 1 : 0; bull.position.set(GATE.x, 0, GATE.z + 16 - 15 * k * k); bull.rotation.y = Math.PI; }
          if (i === 4 && t > 1.05 && !hit) { hit = true; this.gateOpen(true, true); g.audio.smash(); g.audio.clank(); g.fx.addShake(1); g.fx.debris(GATE.clone().add(V3(0, 1.5, 0.5)), 0x6a5a60, 26, 10); g.fx.dust(GATE.clone().add(V3(0, 0.2, 1)), 22); }
          const who = cast.find((c) => (line[0] === 'Moe Grubbins' && c.m === g.entities.moe?.g) || (line[0] === 'Coo-Coo Cal' && c.m === g.entities.cal?.g) || (line[0] === NANA && c.x === 5.4));
          if (i === 4) g.cine.glide([GATE.clone().add(V3(9, 2.6, 13)), GATE.clone().add(V3(0, 2, 4)), GATE.clone().add(V3(8, 2.2, 10)), GATE.clone().add(V3(0, 2, 0))], t, 2); else if (who) { const moe = who.m === g.entities.moe?.g; g.cine.frame(who.m.position.clone().add(V3(0, moe ? 1.9 : 1.2, 0)), V3(kip.x - who.m.position.x, 0, kip.z - who.m.position.z).normalize().add(V3(0.15, 0, -0.5)).normalize(), moe ? 5 : 2.7, 0.1, t); } else if (i === 0) g.cine.glide([GATE.clone().add(V3(0, 2.2, 1.2)), GATE.clone().add(V3(0, 1.2, 8)), GATE.clone().add(V3(1, 1.8, 1)), GATE.clone().add(V3(0, 1.2, 8))], t, 2.2); else g.cine.frame(this.head(), V3(0.4, 0.05, -1).normalize(), 2.2, 0.1, t);
        },
        onDone: () => { for (const c of cast) { c.m.position.copy(c.p); c.m.rotation.y = c.r; } if (was) { bull.position.copy(was.p); bull.visible = was.v; bull.rotation.y = was.r; } this.go('works'); this.enterWorks(); } });
    });
  }
  enterWorks() { const g = this.g; this.fade(() => { const h = g.works.home; this.stand(h.p.clone(), h.yaw); g.player.checkpoint.copy(h.p); g.player.checkYaw = h.yaw; g.camRig.snap(g.player); g.audio.track = null; g.save(); }); }
  leaveWorks() { const g = this.g; this.fade(() => { this.stand(GATE.clone().add(V3(0, 0.05, 5)), 0, GATE.clone().add(V3(1.4, 1, 5))); g.player.checkpoint.copy(g.player.pos); g.player.checkYaw = 0; g.camRig.snap(g.player); g.audio.track = null; g.save(); }); }

  // the end of the fight, the furnace, the morning after
  sceneEnding() {
    const g = this.g, P = g.player, mx = g.moxie, W = g.works, C = W.clanky, H = W.hall.clone(), kip = H.clone().add(V3(3, 0.05, 13)); this.freeMoxie(); g.audio.playTrack('reveal');
    const Gi = g.gilt, md = Gi.md, gAt = H.clone().add(V3(-2.6, 0, 12.4)), mAt = kip.clone().add(V3(1.3, 0.45, 0.2)); let lit = 0;
    this.fade(() => {
      this.stand(kip, Math.PI, mAt); C.mercy = 1;
      g.cine.play({ id: 'end', skipLabel: 'Skip', keepCine: true, lines: [['~', '', { t: 2.6 }], [G, 'You\'ve RUINED it. Do you know what a furnace like this is WORTH?', { t: 3.6 }], [K, 'Yeah. I met some of the people it belongs to.', { t: 3, pose: 'point' }], [G, 'Everybody signs event-- put me down. PUT ME DOWN!', { t: 3.4 }], ['~', '(Clanky waves. He used to wave at the trains.)', { t: 3.6 }],
        [K, 'It\'s going out. The fire. ...It needs a spark, doesn\'t it.', { t: 3.6, pose: 'read' }], [X, '*boing.*', { t: 1.6, sfx: 'chirp' }], [K, 'No. No, wait. I only just got you BACK.', { t: 3.2, pose: 'startle' }], [X, '*...hic!*', { t: 2.2, sfx: 'boing' }], ['~', '(One small spark. Just the one. It was all it ever needed.)', { t: 4.4 }], [K, '...You could\'ve done that the WHOLE TIME?', { t: 3, pose: 'shrug' }], [X, '*boing!*', { t: 1.6, sfx: 'chirp' }]],
        camera: (dt, i, t) => {
          mx.vel.set(0, 0, 0); mx.pos.copy(mAt); const hop = i === 6 || i === 11 ? Math.abs(Math.sin(t * 7)) * 0.35 : i === 8 && t > 0.7 ? 0.25 : 0; mx.group.position.copy(mAt).add(V3(0, hop, 0));
          md.g.visible = i <= 4; const lift = i === 3 ? ease(Math.min(1, t / 2.6)) * 6 : i === 4 ? 6 : 0; md.g.position.copy(gAt).add(V3(0, lift, -lift * 0.5)); md.g.rotation.set(i >= 3 ? Math.sin(this.t * 9) * 0.25 : 0, 0.3, i >= 3 ? Math.sin(this.t * 7) * 0.2 : 0); Gi.talkT = i === 1 || i === 3 ? Gi.talkT + dt : 0; C.hold = i === 3 || i === 4 ? md.g.position.clone().add(V3(0, 2.2, 0)) : null; C.wave = i === 4 ? 1 : 0;
          if (i === 8 && t > 0.8 && !lit) { lit = 0.001; g.audio.chirp(1.6); g.fx.burst(mAt.clone().add(V3(0, 0.5, 0)), 0xffd23f, 10, 3); this.spark = mAt.clone().add(V3(0, 0.6, 0)); }
          if (i >= 9 && this.spark) { const k = Math.min(1, (i === 9 ? t : 9) / 2.2); const p = this.spark.clone().lerp(H.clone().add(V3(0, 4.5, 0)), ease(k)).add(V3(0, Math.sin(k * Math.PI) * 3, 0)); if (k < 1) g.fx.spawn(p, V3(0, 0.4, 0), 0xffe080, 0.7, 3, 0, 1); else if (lit < 1) { lit = 1; W.light(); g.audio.bigCollect(); g.audio.tone(90, 180, 2, 'sawtooth', 0.12); g.fx.addShake(0.9); g.fx.burst(H.clone().add(V3(0, 4, 0)), [0xffd23f, 0xff7a2f, 0xffffff], 60, 14, { up: 1.6, life: 1.6 }); } }
          if (i === 0) g.cine.glide([H.clone().add(V3(14, 3, 24)), H.clone().add(V3(0, 9, 0)), H.clone().add(V3(9, 2, 22)), H.clone().add(V3(0, 7, 4))], t, 3); else if (i === 1) g.cine.frame(md.head.getWorldPosition(V3()), V3(0.4, 0, 1).normalize(), 2.2, 0.05, t); else if (i === 3) g.cine.glide([H.clone().add(V3(2, 1.4, 20)), gAt.clone().add(V3(0, 2, 0)), H.clone().add(V3(3, 1.6, 22)), gAt.clone().add(V3(0, 7, -2))], t, 3.2); else if (i === 4) g.cine.glide([H.clone().add(V3(4, 2, 27)), H.clone().add(V3(0, 9, 0)), H.clone().add(V3(1, 2, 28)), H.clone().add(V3(0, 9, 0))], t, 3.6); else if (i === 5) g.cine.glide([kip.clone().add(V3(3, 1.6, 4)), H.clone().add(V3(0, 3, 0)), kip.clone().add(V3(2.6, 1.6, 3.6)), H.clone().add(V3(0, 3, 0))], t, 3.4); else if (i === 6 || i === 8 || i === 11) g.cine.frame(mAt.clone(), V3(0.35, 0.08, 1).normalize(), 1.7, 0.1, t); else if (i === 9) g.cine.glide([H.clone().add(V3(6, 2, 24)), H.clone().add(V3(0, 4, 0)), H.clone().add(V3(4, 3, 27)), H.clone().add(V3(0, 7, 0))], t, 4.4); else g.cine.frame(this.head(), V3(0.4, 0.05, 1).normalize(), 2, 0.1, t);
          P.yaw = i === 1 || i === 2 ? Math.atan2(gAt.x - kip.x, gAt.z - kip.z) : i >= 6 && i !== 9 ? 0.4 : Math.PI;
        }, onDone: () => { md.g.visible = false; C.hold = null; this.spark = null; W.light(true); this.sceneMorning(); } });
    });
  }
  sceneMorning() {
    const g = this.g, P = g.player; this.fade(() => {
      const n = g.locals.list.find((q) => q.id === 'local_nana'), at = n.p.clone(), kip = at.clone().add(V3(-1.9, 0.05, -1.2)), mAt = kip.clone().add(V3(-0.9, 0.45, -0.9)); this.s.step = 'done'; g.gilding.end(); g.tod.dawn = true; g.tod.set('dawn', true); this.stand(kip, Math.atan2(at.x - kip.x, at.z - kip.z), mAt); g.unlockedHoodies = Math.max(g.unlockedHoodies || 1, 1);
      const to = at.clone().sub(kip).setY(0).normalize(), sd = V3(to.z, 0, -to.x), NF = to.clone().negate().addScaledVector(sd, 0.5).normalize(), KF = to.clone().addScaledVector(sd, 0.5).normalize(); g.audio.playTrack('reveal'); let hood = false;
      g.cine.play({ id: 'morn', keepCine: true, lines: [['~', '', { t: 3.4 }], [NANA, 'First shift went in at six. Four hundred of us. Well. Three hundred and ninety. We sang.', { t: 4.4 }], [NANA, 'I made you something. You\'ve grown out of the old one.', { t: 3.4 }], [K, 'It\'s got my NAME on it.', { t: 2.8, pose: 'startle' }], [NANA, 'So you know whose it is.', { t: 2.8 }], [X, '*boing!*', { t: 1.4, sfx: 'chirp' }], [K, 'Come on, Mox. Let\'s go skate EVERYTHING.', { t: 2.8, pose: 'celebrate' }]],
        camera: (dt, i, t, line) => { g.moxie.vel.set(0, 0, 0); if (i === 0) g.cine.glide([V3(48, 30, 60), V3(0, 6, -20), V3(24, 14, 40), V3(0, 3, 0)], t, 3.8); else if (i === 5) g.cine.frame(mAt.clone(), KF, 1.7, 0.1, t); else if (line[0] === K) g.cine.frame(this.head(), KF, 2.0, 0.1, t); else g.cine.frame(at.clone().add(V3(0, 1.05, 0)), NF, 2.2, 0.15, t); if (i === 3 && !hood) { hood = true; g.wearKip?.(); g.audio.bigCollect(); g.celebrate(); g.fx.burst(this.head(), [0xff4fa3, 0xffd23f, 0x3ff2d6], 24, 5); } },
        onDone: () => { if (!hood) g.wearKip?.(); this.credits(); } });
    });
  }
  credits() { const g = this.g; this.ending = true; g.player.locked = true; document.body.classList.remove('cine', 'cine-sub'); rollCredits(g, () => { this.ending = false; g.player.locked = false; const P = g.player; P.checkpoint.copy(P.pos); this.s.step = 'done'; this.refresh(); g.camRig.snap(P); g.audio.track = null; g.addBolts(200, P.pos.clone()); g.hud.toast('The city is yours. Everything you haven\'t done is still out there. +200 bolts', 'good', { now: true }); g.hud.toast('The Ironworks stays open: its gate is behind Warehouse Row'); g.save(); }); }

  // ================================================================ favours
  talk(id) {
    const g = this.g; if (this.s.step === 'reveal' && id === 'local_nana') { this.sceneReveal(); return true; }
    if (this.solo && id === 'marquee') { g.dialog([['Marquee', 'He made me hold the ROPE, kid. Go get your friend. The Crown can wait.']]); return true; }
    if (this.s.step !== 'rally' || !FAVOURS[id]) return false; const F = FAVOURS[id], st = this.s.fav[id];
    if (st === 2) return false; if (st === 1) { if (F.kind === 'rings') { g.dialog([[F.who, 'Again? Lights are lit. Go!']], () => this.startRun(id)); return true; } g.dialog([[F.who, `Still need you to ${F.task}, kid.`]]); return true; }
    g.dialog(F.ask, () => { this.s.fav[id] = 1; this.s.prog[id] = 0; this.refresh(); g.hud.toast(`Favour for ${F.who}: ${F.task}`, 'good'); if (F.kind === 'rings') this.startRun(id); g.save(); }); return true;
  }
  startRun(id) { this.run = { id, i: 0, t: FAVOURS[id].time }; this.g.hud.toast('GO!', 'good'); }
  onBank(s) { if (this.s.step === 'rally' && this.s.fav.cal === 1 && this.inside(FAVOURS.cal.zone)) this.more('cal', s); }
  inside([x0, x1, z0, z1]) { const p = this.g.player.pos; return p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1; }
  more(id, n) { const F = FAVOURS[id]; this.s.prog[id] = (this.s.prog[id] || 0) + n; if (this.s.prog[id] >= F.need && this.s.fav[id] === 1) this.won(id); }
  get friends() { return Object.values(this.s.fav).filter((v) => v === 2).length; }
  won(id) {
    const g = this.g, F = FAVOURS[id]; this.s.fav[id] = 2; this.refresh(); g.audio.bigCollect(); g.celebrate(); g.addBolts(25, g.player.pos.clone()); g.save();
    this.say = { t: 0.6, fn: () => g.dialog(F.done, () => { const n = this.friends; g.hud.toast(`${F.who} is in! Friends: ${n}/${NEED_FAVOURS} (+25 bolts)`, 'good'); if (n >= NEED_FAVOURS) { this.go('gate'); g.hud.toast('That\'s enough. To the Ironworks gate, behind Warehouse Row!', 'good'); } }) };
  }
  updateRally(dt) {
    const g = this.g, P = g.player, f = this.s.fav;
    if (f.local_chip === 1 && P.state === 'grind' && this.inside(FAVOURS.local_chip.zone)) this.more('local_chip', dt);
    if (f.local_glint === 1) this.crates.forEach((m, i) => { if (!m.visible) return; m.rotation.y += dt * 0.3; const d = Math.hypot(P.pos.x - m.position.x, P.pos.z - m.position.z), dy = P.pos.y - m.position.y; if (d < 1.5 && Math.abs(dy) < 1.8 && (P.attack() || P.speedH > 6 || (P.vel.y < -2 && dy > 0))) { m.visible = false; this.s.prog['c' + i] = 1; g.audio.smash(); g.fx.debris(m.position, 0xffc93a, 14, 7); g.fx.burst(m.position, [0xffc93a, 0xffffff], 16, 6); g.fx.addShake(0.2); g.combo.add('Gold Crate', 200); this.more('local_glint', 1); g.hud.toast(`Gold crates: ${this.s.prog.local_glint}/5`); } });
    if (f.moe === 1) this.bells.forEach((b, i) => { if (this.s.prog['b' + i]) return; const d = b.position.distanceTo(P.pos); b.rotation.z = Math.sin(this.t * 26 + i) * 0.06 * (Math.sin(this.t * 1.6 + i) > 0 ? 1 : 0); if (d < 22 && Math.sin(this.t * 1.6 + i) > 0.98) g.audio.tone(880, 660, 0.4, 'sine', 0.05 * (1 - d / 22)); if (d < 2 && !g.dlg) g.prompt(true, 'Ring the doorbell', () => { this.s.prog['b' + i] = 1; b.rotation.z = 0; g.audio.tone(988, 988, 0.5, 'sine', 0.16); g.audio.tone(784, 784, 0.8, 'sine', 0.16, 0.32); g.fx.ring(b.position.clone().add(V3(0, 0.1, 0)), 0xffd23f, 5); this.more('moe', 1); g.hud.toast(`Doorbells: ${this.s.prog.moe}/4`); }); });
    const r = this.run; if (r) {
      const F = FAVOURS[r.id], p = V3(...F.pts[r.i]); if (!g.dlg) r.t -= dt; this.ring.visible = true; this.ring.position.copy(p); this.ring.children[0].rotation.y += dt * 2; g.hud.challengeText(true, Math.max(0, r.t), `${r.i} / ${F.pts.length}`, false, 'MOORING LIGHTS');
      if (P.pos.clone().add(V3(0, 0.9, 0)).distanceTo(p) < 2.4) { r.i++; g.audio.collect(r.i); g.fx.burst(p, [0x3ff2d6, 0xffffff], 12, 5); if (r.i >= F.pts.length) { this.run = null; this.ring.visible = false; g.hud.challenge(false); this.won(r.id); } }
      else if (r.t <= 0) { this.run = null; this.ring.visible = false; g.hud.challenge(false); g.hud.toast('Too slow! Talk to Pinch to go again'); }
    }
  }

  // ---- the gate itself: two iron doors in the north wall, behind Warehouse Row
  buildGate() {
    const S = this.g.scene, iron = toon(0x4a4452), rust = toon(0x8a5038), gold = toon(0xffc93a), g = new THREE.Group(); g.position.copy(GATE); S.add(g); this.gate = g;
    for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(1.4, 6.4, 1.6), rust, 4.1 * s, 3.2, 0)); g.add(M(new THREE.BoxGeometry(9.8, 1.3, 1.6), rust, 0, 6.6, 0)); g.add(M(new THREE.BoxGeometry(7, 6, 0.1), new THREE.MeshBasicMaterial({ color: 0x140a10 }), 0, 3, -0.55));
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 72; const c = cv.getContext('2d'); c.fillStyle = '#2a1c24'; c.fillRect(0, 0, 512, 72); c.fillStyle = '#ffb060'; c.font = '900 46px Impact, sans-serif'; c.textAlign = 'center'; c.fillText('THE IRONWORKS', 256, 54); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const sg = new THREE.Mesh(new THREE.PlaneGeometry(7, 1), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.5, 1.5, 1.5) })); sg.position.set(0, 6.6, 0.82); g.add(sg);
    this.doors = [-1, 1].map((s) => { const d = new THREE.Group(); d.position.set(3.45 * s, 0, 0.1); g.add(d); d.add(M(new THREE.BoxGeometry(3.4, 5.9, 0.3), iron, -1.72 * s, 2.95, 0)); for (const y of [0.9, 2.9, 4.9]) d.add(M(new THREE.BoxGeometry(3.3, 0.24, 0.4), rust, -1.72 * s, y, 0)); d.add(M(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 6).rotateX(Math.PI / 2), gold, -2.6 * s, 3, 0.2)); return d; });
  }
  gateOpen(on, slam) { this.doors.forEach((d, i) => { d.userData.want = on ? (i ? -1.9 : 1.9) : 0; if (!slam) d.rotation.y = d.userData.want; }); }

  // ================================================================ per step
  objective() {
    const g = this.g, s = this.s, here = g.districts?.current.id;
    if (!s.step) return this.ready ? { text: 'It\'s too quiet. Head back to the plaza', at: V3(-14, 2, 6) } : null;
    if (s.step === 'gilded') return g.gilding.objective();
    if (s.step === 'crown') return g.crown.s.wins ? { text: 'They\'re holding the Crown ceremony: go to the plaza stage', at: STAGE.clone().setY(3) } : { text: 'Win the Concrete Crown: see Marquee on the plaza stage', at: STAGE.clone().setY(3) };
    if (s.step === 'chase') return this.chase ? { text: 'After that limo!', at: CHASE[this.chase.i] } : null;
    if (s.step === 'reveal') return { text: 'Moxie\'s gone. Talk to Nana Rivet by the fountain', at: V3(7.5, 2.2, 15.5) };
    if (s.step === 'rally') {
      if (this.run) return { text: `Mooring lights: ${this.run.i + 1} of 5`, at: V3(...FAVOURS[this.run.id].pts[this.run.i]) };
      const pp = g.player.pos; let best = null, bd = 1e9; for (const id in FAVOURS) { const F = FAVOURS[id], st = s.fav[id]; if (st === 2) continue; let at = st === 1 && F.mark ? V3(...F.mark) : V3(F.at[0], 2.2, F.at[1]);
        if (st === 1 && F.pts && F.kind !== 'rings') { const l = F.pts.map((p, i) => [V3(...p).add(V3(0, 1.5, 0)), i]).filter(([, i]) => !s.prog[(F.kind === 'smash' ? 'c' : 'b') + i]); l.sort((a, b) => a[0].distanceTo(pp) - b[0].distanceTo(pp)); if (l[0]) at = l[0][0]; }
        const d = at.distanceTo(pp) - (st === 1 ? 60 : 0); if (d < bd) { bd = d; const p = s.prog[id] || 0; best = { text: st === 1 ? `${F.who}: ${F.task}${F.need ? ` (${F.kind === 'bank' ? Math.round(p).toLocaleString() : F.kind === 'grind' ? p.toFixed(0) + 's' : p}/${F.need.toLocaleString()}${F.kind === 'grind' ? 's' : ''})` : ''}` : `Ask ${F.who} for help · friends ${this.friends}/${NEED_FAVOURS}`, at }; } }
      return best; }
    if (s.step === 'gate') return { text: 'Everyone\'s at the Ironworks gate, behind Warehouse Row', at: GATE.clone().add(V3(0, 4, 2)) };
    if (s.step === 'works' || s.step === 'clanky') return here === 'works' ? g.works.objective() : { text: 'Moxie\'s in the Ironworks: through the gate behind Warehouse Row', at: GATE.clone().add(V3(0, 4, 2)) };
    return null;
  }
  get ready() { return !!(this.g.missions.s.giltMet && this.g.boss?.s.beaten); }
  onFreed() { const g = this.g; if (g.gilding.left.length === 0) { this.go('crown'); g.hud.toast('All four districts are back! Now the whole city wants you in that contest.', 'good'); } }

  update(dt) {
    const g = this.g, P = g.player, s = this.s; this.t += dt;
    if (this.fading) { this.fading.t -= dt; if (this.fading.t <= 0) { const f = this.fading; this.fading = null; f.fn(); setTimeout(() => document.body.classList.remove('fading'), 60); } return; }
    if (this.choosing) { const c = this.choosing, x = g.input.move.x; c.cool -= dt; if (Math.abs(x) > 0.5 && !c.held) { c.held = true; this.pick(x < 0 ? 0 : 1); g.audio.uiMove(); } else if (Math.abs(x) < 0.3) c.held = false; if (g.input.take('jump', 0.2) || g.input.take('confirm', 0.2)) this.answer(c.i); return; }
    for (const d of this.doors) d.rotation.y = damp(d.rotation.y, d.userData.want || 0, 7, dt);
    if (this.say && !this.busy) { this.say.t -= dt; if (this.say.t <= 0) { const f = this.say.fn; this.say = null; f(); } }
    if (this.ending) return;
    const calm = !this.busy && P.grounded, plaza = P.pos.x > -44 && P.pos.x < 16 && P.pos.z > -26 && P.pos.z < 36;
    if (!s.step) { if (this.ready && calm && plaza && (this.wait += dt) > 0.8) { this.wait = -99; this.fade(() => this.sceneGilding()); } }
    else if (s.step === 'gilded') { if (g.gilding.freed >= 2 && !s.offer && calm && !g.gilding.floods.length && (this.wait += dt) > 2.5) { this.wait = 0; this.sceneOffer(); } }
    else if (s.step === 'crown') { if (g.crown.s.wins && calm && P.pos.distanceTo(STAGE) < 10 && (this.wait += dt) > 0.5) { this.wait = -99; this.sceneCeremony(); } }
    else if (s.step === 'chase') { if (this.chase) { if (!this.busy) this.updateChase(dt); } else if (!this.busy) this.fade(() => { this.stand(CROWN_AT.clone().setY(0.05), Math.PI); g.camRig.snap(P); this.startChase(); }); }
    else if (s.step === 'rally') { if (!g.dlg) this.updateRally(dt); }
    const gd = GATE.distanceTo(P.pos);
    if (gd < 13 && !this.busy) {
      if (s.step === 'gate') this.sceneGate();
      else if (s.step === 'works' || s.step === 'clanky' || s.step === 'done') g.prompt(gd < 5.5, 'Enter the Ironworks', () => this.enterWorks());
      else g.prompt(gd < 4.5, 'Try the gate', () => g.dialog([[K, s.step ? '"Property of Gilt Holdings." Six metres of iron. Not on my own.' : 'The old Ironworks. Chained up since before I can remember.']]));
    }
  }
}
