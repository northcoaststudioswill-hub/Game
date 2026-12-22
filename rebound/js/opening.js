// THE OPENING: how a new game starts.
//   1. A narrated fly-over of Scrap City (who runs it, the Concrete Crown, the dying lights), ending on Kip's
//      home: a mattress behind the Moxie Cola billboard on the shop-row roof.
//      It's night, and the city's power browns out on the line that says so (tod.film in js/sky.js).
//      Kip's notebook gets a close-up: whose hoodie it was is what the ending answers.
//   2. Moxie falls out of the sky, lands on the roof and picks Kip. Kip names it after the billboard, and they
//      leave by the edge of the roof. "The next day":
//   3. A quick fade, and the Opening Line: a planned first run through the skatepark east of the plaza, the
//      best-looking spot in town for a first go. Drop in off the west deck, ollie the funbox, air the far
//      quarter pipe (with a trick), carve back and grind the funbox ledge, roll out to the plaza. Glowing gates
//      mark the way and each one says what to press. Missing a gate never blocks it: rolling out west to the
//      plaza finishes it. (It used to run along the shop-row roofs and down an alley chute: dark, narrow,
//      and nothing to skate on the way.)
//   4. The title card, then Nana Rivet calls Kip over for the First Day (js/firstday.js), which ends with
//      Moe shouting across the plaza; the story begins.
// The narration and dialogue are one dialogue sequence (A advances, Start or "Skip intro" skips to the line).
// Save: missions.s.intro is 0 (not started), 0.5 (on the Opening Line) or 1 (done).
import THREE from './three.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const NEST = V3(18.6, 8.4, -48.8);
export const NEST_YAW = -Math.PI / 2; // facing west, along the roof (where the intro is set)
// the line starts on the skatepark's west deck, facing east down into the park
export const START = V3(21.7, 2.85, 0);
export const START_YAW = Math.PI / 2;
const PARK = V3(33.5, 0, 0); // the middle of the park
const MOX_REST = V3(18.4, 8.35 + 0.42, -47.3);
const LIMO_AT = V3(30, 0, 39), LIMO_YAW = 0.5 + Math.PI; // where Gilt's limo idles in the dark for the narration (checked by eye)
const ease = (t) => t * t * (3 - 2 * t);

// the line, in order; r = how close counts as through
export const GATES = [
  { p: V3(26.8, 1.0, 0), r: 2.8, obj: 'The Opening Line: drop in', hint: 'Roll off the deck and drop in. Hold {sprint} to push.' },
  { p: V3(33.5, 2.2, 0), r: 2.8, obj: 'The Opening Line: ollie over the funbox', hint: 'Ollie over the funbox: {jump}', feelHint: 'Ollie over the funbox: hold {jump}, let go to pop' },
  { p: V3(43.4, 4.3, 0), r: 2.1, air: true, obj: 'The Opening Line: air the quarter pipe', hint: 'Straight up the quarter pipe, and pop a trick in the air: {trick}' },
  { p: V3(33.5, 1.2, 3.0), r: 2.2, grind: true, obj: 'The Opening Line: grind the funbox ledge', hint: 'Coming back, carve onto the funbox ledge and grind it: {grind}' },
  { p: V3(16, 1.2, 10), r: 4.5, obj: 'The Opening Line: roll out to the plaza', hint: 'Roll out west, to the plaza', finish: true },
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
  ['~', 'He\'s got half a board, somebody else\'s hoodie, and a list.', { v: 'op_narr_8', t: 5, pose: 'sleep' }],
  ['~', 'Tonight, something fell out of the sky.', { v: 'op_narr_7', t: 3.8, pose: 'sleep' }], // right across the skyline
  ['???', '', { t: 3.2, pose: 'sleep' }], // CRASH. boing... boing... boing
  ['Kip', 'Huh?! Who\'s bouncing on my roof?', { v: 'op_kip_1', pose: 'startle' }],
  ['Moxie', '*chirp!*', { t: 1.4, pose: null, sfx: 'chirp' }],
  ['Kip', 'You fell out of the sky. Stuff from the sky belongs to somebody.', { v: 'op_kip_2', pose: 'say' }],
  ['Moxie', '*chirp...*', { t: 1.5, pose: null, sfx: 'sad' }],
  ['Kip', 'Yeah. Me neither.', { v: 'op_kip_3', pose: 'shrug' }],
  ['Kip', '"Moxie Cola. It bounces back." ...Moxie. That\'s you now.', { v: 'op_kip_4', pose: 'point' }],
  ['Moxie', '*BOING!*', { t: 2.2, pose: null, sfx: 'boing' }],
  ['Kip', 'Okay. That\'s weird. ...Let\'s go skate.', { v: 'op_kip_5', pose: 'say' }],
  ['~', '', { t: 2.5, pose: null }], // off the roof
];
const MORPH_LINE = 15, METEOR_LINE = 7, LAND_LINE = 8, NARRATED = 8, GILT_LINE = 4, DARK_LINE = 3, NAME_LINE = 14, LEAP_LINE = 17;
const ROOF = 8.3, WEST_EDGE = 3; // Kip's roof, and the edge he leaves it by
const power = (t) => (t < 1.1 ? 1 : t < 1.25 ? 0.5 : t < 1.5 ? 0.85 : t < 2.4 ? 0.5 : t < 2.55 ? 0.2 : t < 2.75 ? 0.45 : t < 3.5 ? 0.2 : 0.05); // the city browning out, block by block

export class Opening {
  constructor(game) {
    this.g = game;
    this.cine = false; this.line = false; this.shotI = -1; this.shotT = 0; this.meteorT = -1;
    this.next = 0; this.missed = false; this.grinded = false; this.callT = -1;
    // gates: glowing rings that face along the line
    this.group = new THREE.Group(); this.group.visible = false; game.scene.add(this.group);
    const geo = new THREE.TorusGeometry(1, 0.09, 8, 40);
    // the thing that fell out of the sky, seen from across town
    this.comet = new THREE.Group(); this.comet.visible = false; game.scene.add(this.comet); const cm = (c, k, o) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    this.comet.add(new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 12), cm(0xffffff, 2, 1)), new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 12), cm(0xff4fa3, 1, 0.45)), new THREE.Mesh(new THREE.ConeGeometry(1.0, 34, 14, 1, true).translate(0, 17, 0), cm(0xff4fa3, 1.2, 0.6)), new THREE.Mesh(new THREE.ConeGeometry(0.5, 22, 12, 1, true).translate(0, 11, 0), cm(0xffd23f, 1.8, 0.9)));
    this.rings = GATES.map((gt, i) => {
      const to = (GATES[i + 1] || { p: gt.p.clone().add(V3(0, 0, 4)) }).p.clone().sub(i ? GATES[i - 1].p : START);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(gt.finish ? 0xffd23f : 0x3ff2d6).multiplyScalar(2.2), transparent: true, depthWrite: false }));
      m.position.copy(gt.p); m.rotation.y = Math.atan2(to.x, to.z); m.scale.setScalar(gt.r * 0.75);
      this.group.add(m); return m;
    });
  }
  get s() { return this.g.missions.s; }

  // Gilt's headlamps, for the one line he's in
  lampsOff() { if (this.beams) this.beams.visible = false; }
  headlamps(L) {
    if (!this.beams) { const b = this.beams = new THREE.Group(), add = (c, k, o) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.11, 18), add(0xfff0c0, 4, 1)); d.position.set(0.68 * s, 0.62, 2.96); b.add(d); const h = new THREE.Mesh(new THREE.CircleGeometry(0.3, 22), add(0xffd890, 1, 0.3)); h.position.set(0.68 * s, 0.62, 2.98); b.add(h); const c = new THREE.Mesh(new THREE.ConeGeometry(1.5, 9, 18, 1, true).translate(0, -4.5, 0).rotateX(-Math.PI / 2), add(0xffd890, 0.5, 0.14)); c.position.set(0.68 * s, 0.62, 2.95); b.add(c); } this.g.scene.add(b); }
    this.beams.visible = true; this.beams.position.copy(L.position); this.beams.rotation.copy(L.rotation);
  }
  // camera shots for the narration, by line: [fromPos, fromLook, toPos, toLook, seconds]
  shot(i) {
    const B = this.g.boss?.pos || V3(84, 0, 44);
    const S = [
      [V3(-40, 44, -122), V3(0, 2, -10), V3(14, 38, -108), V3(0, 2, 0), 9],
      [V3(22, 7, 24), V3(0, 3, 4), V3(13, 5, 17), V3(0, 3, 4), 8],
      [V3(-4.2, 2.2, 7.4), V3(-9, 2.7, 12), V3(-6.4, 3.1, 9.6), V3(-9, 3.35, 12), 5],
      [V3(1, 13.5, 40), V3(-3, 6, -20), V3(3, 9, 33), V3(-3, 5.5, -20), 5], // over the plaza at Shop Row: every window in it goes
      [LIMO_AT.clone().add(V3(-1.4, 0.55, -6.6)), LIMO_AT.clone().add(V3(-0.3, 0.9, 0)), LIMO_AT.clone().add(V3(-0.6, 0.45, -5.0)), LIMO_AT.clone().add(V3(0, 1.0, 0)), 6],
      [V3(25, 13.5, -56), V3(15, 9.4, -46), V3(21.8, 10.2, -51.6), V3(18.4, 8.9, -48.2), 6],
      [V3(14.3, 9.75, -46.6), V3(13.7, 9.7, -44.43), V3(13.66, 9.7, -45.35), V3(13.6, 9.69, -44.43), 4],
      [V3(30, 9.6, -20), V3(4, 21, -78), V3(30, 9.6, -20), V3(24, 12, -56), 3.4],
    ];
    if (i < NARRATED) return S[i];
    // the conversation: close on whoever has the line, wider for the boings and the morph
    const kip = this.g.player.pos.clone().add(V3(0, 1.05, 0)), mox = MOX_REST.clone().add(V3(0, 0.3, 0));
    const who = LINES[i]?.[0];
    if (i === LAND_LINE) { const two = [V3(14.8, 9.7, -50.4), V3(18.5, 9.2, -47.9)]; return [two[0], two[1], two[0].clone().add(V3(0.5, -0.2, 0.4)), two[1], 3]; }
    if (i === MORPH_LINE) return [V3(14.9, 9.3, -49.3), V3(18.6, 9.3, -48.6), V3(15.7, 9.1, -49.2), V3(18.6, 9.25, -48.7), 1.4]; // low and close: this is the moment
    if (i === LEAP_LINE) return [V3(-3.6, 7.9, -45.4), V3(8, 9.6, -48.6), V3(-4.2, 7.7, -45.0), V3(-1.5, 10.6, -48.8), 2.0]; // from under the edge, as he sails over
    if (i === NAME_LINE && this.shotT < 2.1) return [V3(8.5, 11.4, -30.5), V3(12.5, 12.4, -44), V3(10, 12, -33), V3(12.5, 12.6, -44), 2.4]; // the sign he's reading
    if (who === 'Moxie') return [V3(16.2, 9.5, -48.6), mox, V3(16.35, 9.45, -48.4), mox, 2];
    return [V3(16.8, 9.8, -45.6), kip, V3(17.0, 9.75, -45.9), kip, 4];
  }

  objective() {
    if (this.callT > 0 && !this.line) { const n = this.g.firstday?.nana; return { text: 'Nice line. Somebody on the plaza wants a word...', at: n ? n.p.clone() : V3(7.5, 0, 15.5) }; }
    if (!this.line) return null;
    const P = this.g.player;
    if (P.mode !== 'board' && P.pos.distanceTo(START) < 4) return { text: 'The Opening Line: hop on Moxie and push', at: GATES[0].p };
    if (Math.hypot(P.pos.x - PARK.x, P.pos.z - PARK.z) > 40) return { text: 'The Opening Line: back to the skatepark, east of the plaza', at: GATES[this.next]?.p || GATES[0].p };
    if (this.missed) return { text: 'Roll out west, to the plaza', at: GATES[GATES.length - 1].p };
    const gt = GATES[this.next]; return { text: gt.obj, at: gt.p };
  }

  // 1 + 2: the narrated fly-over and Moxie's arrival
  begin() {
    const g = this.g, P = g.player;
    this.s.intro = 0.25; // started; a quit before the line starts it over
    P.setMode('foot', true); P.pos.copy(NEST); P.vel.set(0, 0, 0); P.yaw = NEST_YAW; P.state = 'air';
    this.cine = true; this.shotI = -1; this.meteorT = -1; this._impact = this._chirp = false; this._land = undefined;
    document.body.classList.add('cine'); g.tod.film(1);
    g.moxie.group.visible = false;
    g.cine.play({ lines: LINES, onDone: () => this.fadeToLine(), lastLabel: 'Let\'s roll!', skipLabel: 'Skip intro', keepCine: true, camera: (dt, i) => this.camera(dt, i) });
  }
  endCine() {
    const g = this.g;
    this.cine = false; document.body.classList.remove('cine'); g.tod.film(null); this.comet.visible = false; this.lampsOff(); g.moxie.group.scale.setScalar(1);
    g.moxie.group.visible = true;
  }

  // the roof to the skatepark: a short fade to black covers the move (counted in game time, so it pauses
  // with the game and the bots step through it)
  fadeToLine() {
    const quick = this.g.cine.skipped; this.fadeT = quick ? 0.3 : 1.5; this.fadeIn = false; // (long enough to read "the next day", unless he skipped)
    const f = document.getElementById('fader'); if (f && !f.firstChild) f.innerHTML = '<i>The next day</i>'; f?.firstChild?.classList.toggle('on', !quick);
    document.body.classList.add('fading');
  }
  updateFade(dt) {
    this.fadeT -= dt;
    if (this.fadeT > 0) return;
    if (!this.fadeIn) { this.fadeIn = true; this.fadeT = 0.25; if (this.s.intro < 1) this.startLine(); document.body.classList.remove('fading'); document.getElementById('fader')?.firstChild?.classList.remove('on'); return; } // (the intro skipped meanwhile, e.g. from the Dev Menu: no line)
    this.fadeT = 0;
  }
  // 3: the Opening Line (also where a save made on the line resumes)
  startLine() {
    const g = this.g, P = g.player;
    this.endCine();
    this.s.intro = 0.5;
    P.pos.copy(START); P.vel.set(0, 0, 0); P.yaw = START_YAW; P.state = 'air';
    P.checkpoint.copy(START); P.checkYaw = START_YAW;
    P.setMode('board', true);
    g.camRig.snap(P); g.camRig.yaw = START_YAW;
    this.line = true; this.next = 0; this.missed = false; this.grinded = false; this.tricked = false; this.passed = 0;
    this.group.visible = true; this.rings.forEach((r) => { r.visible = true; });
    g.hud.toast('THE OPENING LINE', 'good', { now: true });
    g.hud.toast(GATES[0].hint, '', { now: true });
    g.save();
  }

  finish() {
    const g = this.g, P = g.player;
    this.line = false; this.group.visible = false;
    this.s.intro = 1;
    P.checkpoint.set(12, 0, 10); P.checkYaw = -Math.PI / 2;
    const n = this.passed || 0;
    g.audio.bigCollect(); g.celebrate(); g.fx.burst(P.pos.clone().add(V3(0, 1, 0)), [0xffd23f, 0x3ff2d6, 0xff4fa3], 50, 8);
    g.addBolts(15, P.pos);
    const el = document.getElementById('titleCard');
    if (el) { el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(this._tc); this._tc = setTimeout(() => el.classList.remove('on'), 3600); }
    g.hud.holdToasts(3.3); // the title card has the screen; the line's result, and whatever it set off, follow it one by one
    if (!this.missed) g.hud.toast(`The Opening Line: ${n}/${GATES.length} gates${this.tricked ? ', a trick off the quarter' : ''}${this.grinded ? ', the ledge ground' : ''}. +15 bolts`, 'good', { front: true });
    this.callT = 3.4;
    g.save();
  }
  // the opening has the floor: the fly-over, the line, and the title card after it. Other systems keep quiet
  // (place cards, Skate School, talk prompts, a best-combo toast) so a new player sees one thing at a time.
  get hush() { return !!(this.cine || this.line || this.callT > 0); }
  // Moe hollers across the plaza: the story's first hook
  call() {
    if (this.g.firstday?.start()) return; // a new player meets Nana first (js/firstday.js); she sends Kip on to Moe
    this.moeCall();
  }
  moeCall() {
    const g = this.g;
    const after = () => { if (g.settings.school === false || g.school?.s.done) g.hud.showHelp(true); g.save(); };
    if (g.missions.s.moe !== 'unseen' || g.dlg) { after(); return; }
    const m = g.entities.moe.p; if (Math.hypot(g.player.pos.x - m.x, g.player.pos.z - m.z) < 10) { after(); g.scenes.meetMoe(); return; } // the bolt trail ended at his door: straight into the scene
    g.dialog([
      ['Moe Grubbins', 'HEY! YOU! The kid with the bouncy thing! Doorbell Emporium, west side of the plaza. NOW. ...Please.'],
    ], after);
  }

  // dialogue: Start or the Skip button jumps straight to the line
  skip() { return this.g.cine.skip(); }

  // after the camera rig each step
  update(dt) {
    const g = this.g, P = g.player, s = this.s;
    if (g.state !== 'play') return;
    if (s.intro < 0.5 && !this.cine && !g.dlg) { this.begin(); return; }
    if (s.intro === 0.5 && !this.line && !this.cine && !(this.fadeT > 0)) this.startLine();
    if (this.fadeT > 0) this.updateFade(dt);
    if (this.callT > 0) { this.callT -= dt; if (this.callT <= 0) this.call(); }
    if (this.line) this.updateLine(dt);
  }

  camera(dt, i) {
    const g = this.g, P = g.player, C = g.camera, M = g.moxie;
    if (i !== this.shotI) { this.shotI = i; this.shotT = 0; if (i === METEOR_LINE) { this.meteorT = 0; g.audio.tone?.(1400, 240, 3.2, 'sine', 0.05); } if (i === MORPH_LINE) { P.setMode('board'); g.audio.transform?.('board'); g.cine.flash(0x3ff2d6, 0.6); g.fx.addShake(0.35); g.fx.burst(V3(18.6, 8.8, -48.8), [0x3ff2d6, 0xff4fa3, 0xffd23f], 40, 7, { up: 1.1 }); g.input.rumble(0.5, 0.8, 260); } if (i === LEAP_LINE) g.audio.bounce?.('rubber', 5); if (i !== NAME_LINE) this._named = false; }
    this.shotT += dt;
    // the city's power: full, browning out block by block on its line, near dark under Gilt's lamp, limping after
    const pw = i < DARK_LINE ? 1 : i === DARK_LINE ? power(this.shotT) : i === GILT_LINE ? 0.12 : 0.45; if (i === DARK_LINE && this._pw !== undefined && pw < this._pw - 0.2) { g.audio.tone(88, 40, 0.5, 'square', 0.16); g.audio.noise(0.2, 900, 0.14, 'bandpass'); } this._pw = pw; g.tod.film(1, pw);
    const cut = i === NAME_LINE && this.shotT >= 2.1; // from the sign back to him
    const [p0, l0, p1, l1, dur] = this.shot(i), k = ease(Math.min(1, (cut ? this.shotT - 2.1 : this.shotT) / dur));
    C.position.copy(p0).lerp(p1, k); const look = l0.clone().lerp(l1, k); C.lookAt(look); (g.cine.focus ||= V3()).copy(look);
    // Gilt's limo idles under a dying lamp for one line, and is gone again
    const L = g.gilt?.limo.g; if (L) { L.visible = i === GILT_LINE; if (L.visible) { L.position.copy(LIMO_AT); L.rotation.y = LIMO_YAW; if (this.shotT > 0.7) { if (!this._lit) { this._lit = 1; g.audio.tone(180, 180, 0.08, 'square', 0.08); } this.headlamps(L); } } else this.lampsOff(); }
    // last beat: along the roof behind the sign and off the end of it, over the camera
    if (i === LEAP_LINE) { const x = 18.6 - 4 * this.shotT - 3.6 * this.shotT * this.shotT, off = Math.max(0, WEST_EDGE + 0.6 - x); P.pos.set(x, ROOF + (off ? Math.max(-3, off * 0.62 - off * off * 0.045) : 0), NEST.z); P.state = off ? 'air' : 'ground'; P.yaw = -Math.PI / 2; g.moxie.group.position.copy(P.pos); return; }
    P.yaw = i > MORPH_LINE ? Math.atan2(C.position.z - P.pos.z, -(C.position.x - P.pos.x)) : i >= NARRATED ? Math.atan2(MOX_REST.x - P.pos.x, MOX_REST.z - P.pos.z) : NEST_YAW;
    // Moxie: unseen until it falls; then a streak, an impact, three bounces; then it sits by Kip
    if (i < METEOR_LINE) { M.group.visible = false; return; }
    if (i >= MORPH_LINE) { M.group.visible = true; return; }
    M.group.visible = true;
    if (this.meteorT >= 0) this.meteorT += dt;
    const t = this.meteorT;
    if (i === METEOR_LINE) { // a pink and gold streak from the far corner of the sky, over the towers, down toward his roof
      const q = Math.min(1, t / 3.5); M.pos.set(-46 + 68 * q, 52 - 34 * q * q - 4 * q, -112 + 62 * q); g.moxie.group.scale.setScalar(2.4 - 1.2 * q);
      for (let n = 0; n < 3; n++) g.fx.spawn(M.pos.clone().add(V3((Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.8, 0)), V3(-6 + Math.random() * 2, 3 + Math.random() * 2, -5), [0xff4fa3, 0xffd23f, 0xffffff][n], 1.1, 6 - 2 * n, 0, 1);
      this.comet.visible = q < 0.98; this.comet.position.copy(M.pos); this.comet.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(-68, 34 * 2 * q + 4, -62).normalize());
      M.vel.set(0, 0, 0); M.state = 'rest'; M.group.position.copy(M.pos); return;
    }
    this.comet.visible = false; M.group.scale.setScalar(1); if (i === LAND_LINE && this._land === undefined) { this._land = t; } const T0 = this._land ?? t, FALL = 0.28, u = i === LAND_LINE ? t - T0 : 9;
    if (u < FALL) { const q = u / FALL; M.pos.copy(V3(26, 22, -58)).lerp(MOX_REST, q); g.fx.burst(M.pos, [0xff4fa3, 0xffd23f, 0xffffff], 4, 2);
    } else {
      if (!this._impact) { this._impact = true; g.audio.smash(); g.audio.bounce?.('rubber', 9); g.fx.addShake(1.1); g.cine.flash(0xffb0d8, 0.7); g.fx.dust?.(MOX_REST.clone().setY(ROOF + 0.1), 16); g.fx.burst(MOX_REST, [0xff4fa3, 0xffd23f, 0x3ff2d6], 40, 7); g.input.rumble(0.5, 0.8, 300); }
      const b = u - FALL, hop = Math.max(0, 1.6 * Math.exp(-b * 1.6) * Math.abs(Math.sin(b * 6)));
      M.pos.copy(MOX_REST); M.pos.y += hop;
      if (b > 0.3 && hop < 0.05 && !this._chirp) { this._chirp = true; g.audio.chirp?.(1.2); }
    }
    M.vel.set(0, 0, 0); M.state = 'rest'; M.group.position.copy(M.pos);
  }

  updateLine(dt) {
    const g = this.g, P = g.player;
    // back on the deck, stopped (a respawn, or a second go): the line starts over
    if (P.pos.distanceTo(START) < 2.5 && P.speedH < 1 && (this.next > 0 || this.missed)) { this.next = 0; this.missed = false; this.passed = 0; this.rings.forEach((r) => { r.visible = true; }); }
    if (P.mode !== 'board' && P.pos.distanceTo(START) < 4 && !this._hopTold) { this._hopTold = true; g.hud.toast('Hop on Moxie: {form1}', '', { now: true }); }
    if (P.state === 'grind' && /Funbox/.test(P.rail?.name || '')) this.grinded = true;
    if (P.state === 'air' && P.vertAir && (P.flip || P.grabbing || P.special)) this.tricked = true;
    const cen = P.pos.clone().add(V3(0, 0.8, 0));
    for (let i = this.next; i < GATES.length; i++) {
      if (this.missed && !GATES[i].finish) continue;
      // (the ledge's gate wants a grind on the funbox, either ledge or its rail; the quarter's wants air, not a roll up its face)
      const grindOk = P.state === 'grind' && /Funbox/.test(P.rail?.name || '');
      if (GATES[i].grind ? !grindOk : GATES[i].air && P.state !== 'air') continue;
      if (GATES[i].grind || cen.distanceTo(GATES[i].p) < GATES[i].r) {
        for (let j = this.next; j <= i; j++) this.rings[j].visible = false;
        this.passed = (this.passed || 0) + 1; this.next = i + 1;
        g.audio.collect(i * 3); g.input.rumble(0.2, 0.1, 80); g.fx.burst(GATES[i].p, [0x3ff2d6, 0xffffff], 14, 4);
        if (GATES[i].finish) { this.finish(); return; }
        if (GATES[this.next].hint) g.hud.toast((g.input.feel && GATES[this.next].feelHint) || GATES[this.next].hint, '', { now: true });
        break;
      }
    }
    // a gate behind Kip that he's clearly gone past (he skated off his own way): stop asking for the rest and
    // point at the way out
    if (!this.missed && this.next > 0 && P.pos.x < 24 && P.pos.distanceTo(START) > 3 && this.next < GATES.length - 1 && P.grounded && P.pos.y < 0.5) { this.missed = true; g.hud.toast(GATES[GATES.length - 1].hint, '', { now: true }); }
    // any way out west to the plaza finishes it
    if (this.next > 0 && P.grounded && P.pos.y < 0.8 && P.pos.x < 17.5 && Math.abs(P.pos.z) < 40) { this.finish(); return; }
    // rings: the next one pulses
    const t = performance.now() / 1000;
    this.rings.forEach((r, i) => { const base = GATES[i].r * 0.75; r.scale.setScalar(i === this.next ? base * (1 + 0.08 * Math.sin(t * 6)) : base); r.material.opacity = i === this.next ? 1 : 0.35; });
  }
}

export const OPENING_LINES = LINES;
