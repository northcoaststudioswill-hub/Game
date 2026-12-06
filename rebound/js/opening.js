// THE OPENING: how a new game starts.
//   1. A narrated fly-over of Scrap City (who runs it, the Concrete Crown, the dying lights), ending on Kip's
//      home: a mattress behind the Moxie Cola billboard on the shop-row roof.
//   2. Moxie falls out of the sky, lands on the roof and picks Kip. Kip names it after the billboard.
//   3. The Opening Line: a planned first run from the roof down to the plaza. Push along the roof, ollie the
//      alley gap, carve onto Kip's Chute, grind its rail, roll into the plaza. Glowing gates mark the way and
//      each one says what to press. Any route down to the plaza finishes it.
//   4. The title card, then Nana Rivet calls Kip over for the First Day (js/firstday.js), which ends with
//      Moe shouting across the plaza; the story begins.
// The narration and dialogue are one dialogue sequence (A advances, Start or "Skip intro" skips to the line).
// Save: missions.s.intro is 0 (not started), 0.5 (on the Opening Line) or 1 (done).
import * as THREE from 'three';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const NEST = V3(18.6, 8.4, -48.8);
export const NEST_YAW = -Math.PI / 2; // facing west, along the roof toward the alley gap
const MOX_REST = V3(18.4, 8.35 + 0.42, -47.3);
const LIMO_AT = V3(30, 0, 39), LIMO_YAW = 0.5 + Math.PI; // where Gilt's limo idles in the dark for the narration (checked by eye)
const ease = (t) => t * t * (3 - 2 * t);

// the line, in order; r = how close counts as through
export const GATES = [
  { p: V3(11, 9.3, -48.8), r: 2.8, obj: 'The Opening Line: push along the roof', hint: 'Hold {sprint} to push. Faster!' },
  { p: V3(0, 10.0, -48.6), r: 3.2, obj: 'The Opening Line: ollie the alley gap', hint: 'Ollie the alley gap: {jump}', feelHint: 'Ollie the alley gap: hold {jump}, let go to pop' },
  { p: V3(-11, 7.8, -43.5), r: 3.2, obj: 'The Opening Line: carve left toward the plaza', hint: 'Carve left, toward the plaza' },
  { p: V3(-6.5, 7.9, -39), r: 3.0, obj: 'The Opening Line: drop in on Kip\'s Chute', hint: 'Drop in on Kip\'s Chute' },
  { p: V3(-6.0, 4.8, -31.6), r: 3.2, obj: 'The Opening Line: grind the chute rail', hint: 'Grind the chute rail: {grind}' },
  { p: V3(-6.5, 1.6, -18), r: 4.5, obj: 'The Opening Line: roll into the plaza', hint: null, finish: true },
];

// [who, text, meta]; '~' is the narrator. A timed, voiced scene (js/cine.js): lines move on by themselves,
// A moves on sooner, Start skips. meta.v is the voice id (VOICE.md), meta.t the least time a beat holds,
// meta.pose Kip's pose. Each narrated line has its own camera shot.
const LINES = [
  ['~', 'Everything the world throws away rolls downhill... and ends up here.', { v: 'op_narr_1', t: 5, pose: 'sleep' }],
  ['~', 'Scrap City. Nobody runs it. Everybody fixes it.', { v: 'op_narr_2', t: 4.5, pose: 'sleep' }],
  ['~', 'Once a year, one skater wins the Concrete Crown.', { v: 'op_narr_3', t: 4.5, pose: 'sleep' }],
  ['~', 'But lately... the lights keep going out.', { v: 'op_narr_4', t: 4.5, pose: 'sleep' }],
  ['~', 'And somebody likes it that way.', { v: 'op_narr_5', t: 4, pose: 'sleep' }],
  ['~', 'Up on a roof, behind a soda sign, lives Kip. Nobody\'s kid.', { v: 'op_narr_6', t: 5, pose: 'sleep' }],
  ['~', 'Tonight, something fell out of the sky.', { v: 'op_narr_7', t: 3.4, pose: 'sleep' }],
  ['???', '', { t: 2.8, pose: 'sleep' }], // boing... boing... BOING
  ['Kip', 'Huh?! Who\'s bouncing on my roof?', { v: 'op_kip_1', pose: 'startle' }],
  ['Moxie', '*chirp!*', { t: 1.4, pose: null, sfx: 'chirp' }],
  ['Kip', 'You fell out of the sky. Stuff from the sky belongs to somebody.', { v: 'op_kip_2', pose: 'say' }],
  ['Moxie', '*chirp...*', { t: 1.5, pose: null, sfx: 'sad' }],
  ['Kip', 'Yeah. Me neither.', { v: 'op_kip_3', pose: 'shrug' }],
  ['Kip', '"Moxie Cola. It bounces back." ...Moxie. That\'s you now.', { v: 'op_kip_4', pose: 'point' }],
  ['Moxie', '*BOING!*', { t: 2.2, pose: null, sfx: 'boing' }],
  ['Kip', 'Okay. That\'s weird. ...Let\'s go see the city.', { v: 'op_kip_5', pose: 'say' }],
];
const MORPH_LINE = 14, METEOR_LINE = 6, NARRATED = 7, GILT_LINE = 4;

export class Opening {
  constructor(game) {
    this.g = game;
    this.cine = false; this.line = false; this.shotI = -1; this.shotT = 0; this.meteorT = -1;
    this.next = 0; this.missed = false; this.grinded = false; this.callT = -1;
    // gates: glowing rings that face along the line
    this.group = new THREE.Group(); this.group.visible = false; game.scene.add(this.group);
    const geo = new THREE.TorusGeometry(1, 0.09, 8, 40);
    this.rings = GATES.map((gt, i) => {
      const to = (GATES[i + 1] || { p: gt.p.clone().add(V3(0, 0, 4)) }).p.clone().sub(i ? GATES[i - 1].p : NEST);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(gt.finish ? 0xffd23f : 0x3ff2d6).multiplyScalar(2.2), transparent: true, depthWrite: false }));
      m.position.copy(gt.p); m.rotation.y = Math.atan2(to.x, to.z); m.scale.setScalar(gt.r * 0.75);
      this.group.add(m); return m;
    });
  }
  get s() { return this.g.missions.s; }

  // camera shots for the narration, by line: [fromPos, fromLook, toPos, toLook, seconds]
  shot(i) {
    const B = this.g.boss?.pos || V3(84, 0, 44);
    const S = [
      [V3(-40, 44, -122), V3(0, 2, -10), V3(14, 38, -108), V3(0, 2, 0), 9],
      [V3(22, 7, 24), V3(0, 3, 4), V3(13, 5, 17), V3(0, 3, 4), 8],
      [V3(-1, 3.6, 23), V3(-9, 2.8, 12), V3(-3.5, 3, 19), V3(-9, 2.6, 12), 8],
      [B.clone().add(V3(-11, 2.2, -10)), B.clone().add(V3(0, 4.5, 0)), B.clone().add(V3(-7.5, 1.4, -7)), B.clone().add(V3(0, 4.2, 0)), 8],
      [LIMO_AT.clone().add(V3(-1.4, 0.55, -6.6)), LIMO_AT.clone().add(V3(-0.3, 0.9, 0)), LIMO_AT.clone().add(V3(-0.6, 0.45, -5.0)), LIMO_AT.clone().add(V3(0, 1.0, 0)), 6],
      [V3(27, 15, -34), V3(14, 9, -46), V3(22.8, 10.8, -52), V3(19, 8.9, -47.2), 7],
      [V3(14.2, 9.7, -45.6), V3(19, 10.6, -48.6), V3(14.4, 9.6, -45.8), V3(19, 10, -48.6), 3],
    ];
    if (i < NARRATED) return S[i];
    // the conversation: close on whoever has the line, wider for the boings and the morph
    const kip = this.g.player.pos.clone().add(V3(0, 1.05, 0)), mox = MOX_REST.clone().add(V3(0, 0.3, 0));
    const who = LINES[i]?.[0];
    if (i === METEOR_LINE + 1 || i === MORPH_LINE) { const two = [V3(15.2, 9.9, -50.2), V3(18.5, 9.1, -47.9)]; return [two[0], two[1], two[0].clone().add(V3(0.4, -0.2, 0.3)), two[1], 3]; }
    if (who === 'Moxie') return [V3(16.2, 9.5, -48.6), mox, V3(16.35, 9.45, -48.4), mox, 2];
    return [V3(16.8, 9.8, -45.6), kip, V3(17.0, 9.75, -45.9), kip, 4];
  }

  objective() {
    if (!this.line) return null;
    if (this.g.player.mode !== 'board' && this.g.player.pos.distanceTo(NEST) < 4) return { text: 'The Opening Line: hop on Moxie and push', at: GATES[0].p };
    if (this.missed) return { text: 'Roll down into the plaza', at: GATES[GATES.length - 1].p };
    const gt = GATES[this.next]; return { text: gt.obj, at: gt.p };
  }

  // 1 + 2: the narrated fly-over and Moxie's arrival
  begin() {
    const g = this.g, P = g.player;
    this.s.intro = 0.25; // started; a quit before the line starts it over
    P.setMode('foot', true); P.pos.copy(NEST); P.vel.set(0, 0, 0); P.yaw = NEST_YAW; P.state = 'air';
    this.cine = true; this.shotI = -1; this.meteorT = -1; this._impact = this._chirp = false;
    document.body.classList.add('cine');
    g.moxie.group.visible = false;
    g.cine.play({ lines: LINES, onDone: () => this.startLine(), lastLabel: 'Let\'s roll!', skipLabel: 'Skip intro', keepCine: true, camera: (dt, i) => this.camera(dt, i) });
  }
  endCine() {
    const g = this.g;
    this.cine = false; document.body.classList.remove('cine');
    g.moxie.group.visible = true;
  }

  // 3: the Opening Line (also where a save made on the line resumes)
  startLine() {
    const g = this.g, P = g.player;
    this.endCine();
    this.s.intro = 0.5;
    P.pos.copy(NEST); P.vel.set(0, 0, 0); P.yaw = NEST_YAW; P.state = 'air';
    P.checkpoint.copy(NEST); P.checkYaw = NEST_YAW;
    P.setMode('board', true);
    g.camRig.snap(P); g.camRig.yaw = NEST_YAW;
    this.line = true; this.next = 0; this.missed = false; this.grinded = false;
    this.group.visible = true; this.rings.forEach((r) => { r.visible = true; });
    g.hud.toast('THE OPENING LINE', 'good');
    g.hud.toast(GATES[0].hint);
    g.save();
  }

  finish() {
    const g = this.g, P = g.player;
    this.line = false; this.group.visible = false;
    this.s.intro = 1;
    P.checkpoint.set(-6.5, 0, -14); P.checkYaw = 0;
    const n = this.passed || 0;
    g.audio.bigCollect(); g.celebrate(); g.fx.burst(P.pos.clone().add(V3(0, 1, 0)), [0xffd23f, 0x3ff2d6, 0xff4fa3], 50, 8);
    g.addBolts(15, P.pos);
    const el = document.getElementById('titleCard');
    if (el) { el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(this._tc); this._tc = setTimeout(() => el.classList.remove('on'), 3600); }
    if (!this.missed) g.hud.toast(`The Opening Line: ${n}/${GATES.length} gates${this.grinded ? ', chute rail ground' : ''}. +15 bolts`, 'good');
    this.callT = 3.4;
    g.save();
  }
  // Moe hollers across the plaza: the story's first hook
  call() {
    if (this.g.firstday?.start()) return; // a new player meets Nana first (js/firstday.js); she sends Kip on to Moe
    this.moeCall();
  }
  moeCall() {
    const g = this.g;
    const after = () => { if (g.settings.school === false || g.school?.s.done) g.hud.showHelp(true); g.save(); };
    if (g.missions.s.moe !== 'unseen' || g.dlg) { after(); return; }
    g.dialog([
      ['Moe Grubbins', 'HEY! YOU! The kid with the bouncy thing! Doorbell Emporium, west side of the plaza. NOW. ...Please.'],
      ['Kip', 'Huh. Nobody ever says please to me.'],
      ['Moxie', '*chirp chirp!* (Moxie is already rolling toward the shouting.)'],
    ], after);
  }

  // dialogue: Start or the Skip button jumps straight to the line
  skip() { return this.g.cine.skip(); }

  // after the camera rig each step
  update(dt) {
    const g = this.g, P = g.player, s = this.s;
    if (g.state !== 'play') return;
    if (s.intro < 0.5 && !this.cine && !g.dlg) { this.begin(); return; }
    if (s.intro === 0.5 && !this.line && !this.cine) this.startLine();
    if (this.callT > 0) { this.callT -= dt; if (this.callT <= 0) this.call(); }
    if (this.line) this.updateLine(dt);
  }

  camera(dt, i) {
    const g = this.g, P = g.player, C = g.camera, M = g.moxie;
    if (i !== this.shotI) { this.shotI = i; this.shotT = 0; if (i === METEOR_LINE) this.meteorT = 0; if (i === METEOR_LINE + 1) g.audio.bounce?.('rubber', 6); if (i === MORPH_LINE) { P.setMode('board'); g.audio.transform?.('board'); } }
    this.shotT += dt;
    const [p0, l0, p1, l1, dur] = this.shot(i), k = ease(Math.min(1, this.shotT / dur));
    C.position.copy(p0).lerp(p1, k); const look = l0.clone().lerp(l1, k); C.lookAt(look);
    // Gilt's limo idles under a dying lamp for one line, and is gone again
    const L = g.gilt?.limo.g; if (L) { L.visible = i === GILT_LINE; if (L.visible) { L.position.copy(LIMO_AT); L.rotation.y = LIMO_YAW; } }
    P.yaw = i > MORPH_LINE ? Math.atan2(C.position.z - P.pos.z, -(C.position.x - P.pos.x)) : i >= NARRATED ? Math.atan2(MOX_REST.x - P.pos.x, MOX_REST.z - P.pos.z) : NEST_YAW;
    // Moxie: unseen until it falls; then a streak, an impact, three bounces; then it sits by Kip
    if (i < METEOR_LINE) { M.group.visible = false; return; }
    if (i >= MORPH_LINE) { M.group.visible = true; return; }
    M.group.visible = true;
    if (this.meteorT >= 0) this.meteorT += dt;
    const t = this.meteorT, FALL = 1.2;
    const sky = V3(46, 34, -64);
    if (t >= 0 && t < FALL) {
      const q = t / FALL; M.pos.copy(sky).lerp(MOX_REST, q * q); M.pos.y += Math.sin(q * Math.PI) * 2;
      if (Math.random() < 0.8) g.fx.burst(M.pos, [0xff4fa3, 0xffd23f, 0xffffff], 3, 1.5);
    } else if (t >= FALL) {
      if (!this._impact) { this._impact = true; g.audio.smash(); g.audio.bounce?.('rubber', 9); g.fx.addShake(0.7); g.fx.burst(MOX_REST, [0xff4fa3, 0xffd23f, 0x3ff2d6], 40, 7); g.input.rumble(0.5, 0.8, 300); }
      const b = t - FALL, hop = Math.max(0, 1.6 * Math.exp(-b * 1.6) * Math.abs(Math.sin(b * 6)));
      M.pos.copy(MOX_REST); M.pos.y += hop;
      if (b > 0.3 && hop < 0.05 && !this._chirp) { this._chirp = true; g.audio.chirp?.(1.2); }
    }
    M.vel.set(0, 0, 0); M.state = 'rest'; M.group.position.copy(M.pos);
  }

  // where a fall puts Kip back, by how far along the line he'd got (never over a gap)
  safeSpot() {
    const n = this.next;
    if (n <= 0) return [NEST, NEST_YAW];
    if (n <= 2) return [V3(11, 8.5, -48.8), -Math.PI / 2];
    if (n === 3) return [V3(-11, 7.0, -43.5), Math.PI / 4];
    return [V3(-6.5, 7.0, -40.5), 0];
  }
  fellOff() {
    const g = this.g, P = g.player, [at, yaw] = this.safeSpot();
    this.falls = (this.falls || 0) + 1;
    P.pos.copy(at); P.vel.set(0, 0, 0); P.yaw = yaw; P.state = 'air';
    if (P.mode !== 'board') P.setMode('board', true);
    g.combo.fail?.(); g.camRig.snap(P); g.camRig.yaw = yaw;
    for (let j = this.next; j < GATES.length; j++) this.rings[j].visible = true;
    g.hud.toast(this.falls > 1 ? 'Back on the roof. Take it slower: the controls are on the left.' : 'Whoa, fell off! Back on the roof. The controls are on the left.', 'bad');
    g.hud.ctrlsFlash?.();
    const h = GATES[this.next]?.hint; if (h) g.hud.toast((g.input.feel && GATES[this.next].feelHint) || h);
  }

  updateLine(dt) {
    const g = this.g, P = g.player;
    // back at the nest (a respawn): the line starts over
    if (P.pos.distanceTo(NEST) < 2.5 && P.speedH < 1 && (this.next > 0 || this.missed)) { this.next = 0; this.missed = false; this.passed = 0; this.rings.forEach((r) => { r.visible = true; }); }
    if (P.mode !== 'board' && P.pos.distanceTo(NEST) < 4 && !this._hopTold) { this._hopTold = true; g.hud.toast('Hop on Moxie: {form1}'); }
    if (P.state === 'grind' && P.pos.z > -36 && P.pos.z < -27 && P.pos.y > 1.5) this.grinded = true;
    const cen = P.pos.clone().add(V3(0, 0.8, 0));
    for (let i = this.next; i < GATES.length; i++) {
      if (this.missed && !GATES[i].finish) continue;
      if (cen.distanceTo(GATES[i].p) < GATES[i].r) {
        for (let j = this.next; j <= i; j++) this.rings[j].visible = false;
        this.passed = (this.passed || 0) + 1; this.next = i + 1;
        g.audio.collect(i * 3); g.input.rumble(0.2, 0.1, 80); g.fx.burst(GATES[i].p, [0x3ff2d6, 0xffffff], 14, 4);
        if (GATES[i].finish) { this.finish(); return; }
        if (GATES[this.next].hint) g.hud.toast((g.input.feel && GATES[this.next].feelHint) || GATES[this.next].hint);
        break;
      }
    }
    // fell off: down in the alley or the street behind the shops. It's the first thing anyone plays, so
    // it puts Kip back on the roof at the last safe spot and shows the controls
    // (only round the shop row: the alley, the sidewalk under the roofs and the street behind them, and only
    // straight after coming off the roofs: skating there on purpose later is fine)
    this.sinceRoof = P.pos.y > 5 ? 0 : (this.sinceRoof ?? 0) + dt;
    if (this._lastP && this._lastP.distanceTo(P.pos) > 4) this.sinceRoof = 99; // a respawn or warp elsewhere isn't a fall
    (this._lastP ||= P.pos.clone()).copy(P.pos);
    // (landing on a dumpster or crate in the alley counts; riding down Kip's Chute doesn't)
    if (P.grounded && P.pos.y < 2.5 && this.sinceRoof < 4 && P.pos.z < -27 && P.pos.z > -62 && Math.abs(P.pos.x) < 52 && !(Math.abs(P.pos.x + 6.5) < 2.5 && P.pos.z > -40)) { this.fellOff(); return; }
    // any way down to the plaza finishes it
    if (P.grounded && P.pos.y < 0.8 && P.pos.z > -26 && P.pos.z < 40 && Math.abs(P.pos.x) < 45) { this.finish(); return; }
    // rings: the next one pulses
    const t = performance.now() / 1000;
    this.rings.forEach((r, i) => { const base = GATES[i].r * 0.75; r.scale.setScalar(i === this.next ? base * (1 + 0.08 * Math.sin(t * 6)) : base); r.material.opacity = i === this.next ? 1 : 0.35; });
  }
}

export const OPENING_LINES = LINES;
