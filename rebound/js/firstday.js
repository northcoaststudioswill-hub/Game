// FIRST DAY: the hand-hold between the Opening Line and the first mission, after the way Tony Hawk's
// Underground starts you off: somebody local takes you round, the goals are small and personal, and by the
// end you know where you are and why it matters. (RESEARCH.md)
//   1. Nana Rivet calls Kip over from her bench on the plaza.
//   2. Talk to her: a short voiced scene, five lines. She names herself and shows three places with the
//      camera: the Galleria, the junkyard, and the lamps going dark. (It used to be eight; it dragged.)
//   3. "Show me what that ball does": grind the fountain rim. (Teaches grind, with the button.)
//   4. "Go show the park": bank a 1,000-point combo, best done back in the skatepark. (Teaches that a
//      combo keeps going while you keep tricking, and banks when you stop.)
//   5. "Moe's been yelling all morning": a trail of bolts leads from the fountain to Moe's shop. (Teaches a
//      line, bolts and the map.) The trail ends where Moe shouts for Kip, and the story starts.
// Each step has an objective with a marker, a hint that names the button, and a few bolts. Nana is counted
// as met. Skate School waits until the First Day is over. Saves made before it existed skip it.
import THREE from './three.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const FOUNTAIN = V3(0, 0.78, 4);
// the bolt trail: round the fountain's north side and west along the plaza to Moe's door
export const TRAIL = [[5.5, 0.9, -9.5], [0, 0.9, -11.5], [-5.5, 0.9, -12.5], [-11, 0.9, -13.5], [-16, 0.9, -14.3], [-20.5, 0.9, -14.8], [-24.5, 0.9, -15]];
const STEPS = ['nana', 'grind', 'combo', 'trail']; // (an old save sat on 'read' gets the combo; same slot)
export const COMBO_GOAL = 1000;
const EASY_GOAL = 600, EASE_AFTER = 4; // banked tries (or bails) under the goal before Nana eases off
const PARK = V3(33.5, 2.4, 0);

// the scene when Kip first talks to Nana; each line has its own shot (see shot())
const NANA = 'Nana Rivet';
export const TOUR = [
  [NANA, 'New in town? Everybody is, once. I\'m Nana Rivet. I saw you on that quarter pipe. People round here notice that.', { v: 'fd_nana_1' }],
  [NANA, 'That\'s the Galleria. Best mall in the world, till the lights went out.', { v: 'fd_nana_2' }],
  [NANA, 'The junkyard. The Clank gang lives there. Don\'t let them see that ball.', { v: 'fd_nana_4' }],
  [NANA, 'Every lamp that goes dark, this city forgets a little more of itself.', { v: 'fd_nana_6' }],
  [NANA, 'Go on, then. Show me what that ball does. Grind the fountain rim for me.', { v: 'fd_nana_8' }],
];

export class FirstDay {
  constructor(game) {
    this.g = game; this.s = { step: 0, done: false, got: [] };
    this.on = false; this.grindT = 0;
    // the trail: little gold bolts that spin and bob
    this.group = new THREE.Group(); this.group.visible = false; game.scene.add(this.group);
    const geo = new THREE.CylinderGeometry(0.22, 0.22, 0.12, 6).rotateX(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd23f).multiplyScalar(1.6) });
    this.bolts = TRAIL.map(([x, y, z]) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.userData.base = y; this.group.add(m); return m; });
  }
  get step() { return this.s.done ? null : STEPS[this.s.step] || null; }
  // the combo goal: a thousand, until Kip has had a few honest goes at it, then Nana settles for six hundred
  get goal() { return (this.s.tries || 0) >= EASE_AFTER ? EASY_GOAL : COMBO_GOAL; }
  get nana() { return this.g.locals?.list.find((n) => n.id === 'local_nana'); }
  serialize() { return { ...this.s, got: [...this.s.got] }; }
  load(s, legacy) {
    this.s = { step: 0, done: false, got: [], tries: 0, best: 0 };
    if (s) Object.assign(this.s, s, { got: [...(s.got || [])] });
    else if (legacy) this.s.done = true; // a save from before the First Day: that player is past it
    this.on = !this.s.done && this.g.missions.s.intro >= 1;
  }

  // the Opening Line is over: Nana hollers across the plaza (instead of Moe)
  start() {
    const g = this.g;
    if (this.s.done || g.missions.s.moe !== 'unseen') { this.s.done = true; return false; }
    this.on = true; this.s.step = 0;
    g.hud.toast('Nana: Yoo-hoo! You, with the bouncy ball! Over here, by the fountain!', 'good', { front: true }); // the call to action goes ahead of any rewards still waiting
    g.hud.toast('Skate over and talk to her: {grab}', '', { front: true });
    g.save();
    return true;
  }

  objective() {
    if (!this.on || this.s.done) return null;
    const n = this.nana, st = this.step;
    if (st === 'nana') return { text: 'Nana Rivet is waving you over (her bench, south of the fountain)', at: n ? n.p.clone().setY(n.p.y + 2.2) : V3(7.5, 2.2, 15.5) };
    if (st === 'grind') return { text: 'First Day: grind the fountain rim for Nana', at: FOUNTAIN.clone().setY(2) };
    if (st === 'combo') return { text: `First Day: bank a ${this.goal.toLocaleString()}-point combo${this.s.best ? ` (best ${this.s.best.toLocaleString()})` : ' (the skatepark\'s the place)'}`, at: PARK.clone() };
    if (st === 'trail') { const i = this.bolts.findIndex((b, k) => !this.s.got.includes(k)); return { text: 'First Day: follow the bolts to Moe\'s Doorbell Emporium', at: i >= 0 ? this.bolts[i].position.clone() : V3(-28, 2, -15) }; }
    return null;
  }

  // talking to Nana on the first step plays the tour; later steps get a word of encouragement
  talk(id) {
    if (!this.on || id !== 'local_nana') return false;
    const g = this.g, st = this.step;
    if (st === 'nana') { this.tour(); return true; }
    const nag = { grind: 'The rim, dear. Ollie up onto it and press {grind}. I want sparks.', combo: `Back to that skatepark. String your tricks together and don't stop till it's ${this.goal === COMBO_GOAL ? 'a thousand' : this.goal}. Then land it clean.`, trail: 'Follow the bolts. Moe\'s shop is the one with all the doorbells. You can\'t miss it. Well. Moe can.' }[st];
    if (nag) g.dialog([[NANA, nag]]);
    return true;
  }

  tour() {
    const g = this.g, n = this.nana, P = g.player;
    const at = n ? n.p.clone() : V3(7.5, 0, 15.5);
    const head = at.clone().add(V3(0, 1.1, 0));
    // Nana and Kip, side by side
    const side = P.pos.clone().sub(at).setY(0); if (side.lengthSq() < 0.01) side.set(0, 0, -1); side.normalize();
    const two = head.clone().lerp(P.pos.clone().add(V3(0, 0.9, 0)), 0.5);
    const across = V3(side.z, 0, -side.x);
    const SHOTS = [
      () => { const f = V3(P.pos.x - at.x, 0, P.pos.z - at.z).normalize(), h = at.clone().add(V3(0, 1.5, 0)), e = h.clone().addScaledVector(f, 1.9).addScaledVector(across, 0.95).add(V3(0, 0.15, 0)); return [two.clone().addScaledVector(across, 3.6).add(V3(0, 0.6, 0)), two, e, h, 4]; }, // the pair of them, then in on her face
      () => [V3(-36, 9, 6), V3(-80, 7, 2), V3(-40, 8, 2), V3(-80, 6, 0), 7],
      () => [V3(2, 8, 26), V3(12, 2, 46), V3(5, 7, 30), V3(12, 2, 48), 7],
      () => { const B = g.boss?.pos || V3(84, 0, 44); return [B.clone().add(V3(-12, 2.5, -11)), B.clone().add(V3(0, 4.5, 0)), B.clone().add(V3(-8, 1.6, -8)), B.clone().add(V3(0, 4.2, 0)), 7]; },
      // "grind the fountain rim": high behind the pair, looking at the rim she means (it used to sit right behind Kip's ears)
      () => { const to = FOUNTAIN.clone().sub(P.pos).setY(0); if (to.lengthSq() < 0.01) to.set(0, 0, -1); to.normalize(); const sd = V3(to.z, 0, -to.x), side = sd.dot(at.clone().sub(P.pos)) > 0 ? -1 : 1; // over Kip's shoulder on the side away from Nana, so she doesn't block him
        const sh = P.pos.clone().addScaledVector(to, -3.4).add(V3(0, 3.0, 0)).addScaledVector(sd, 1.5 * side), rim = FOUNTAIN.clone().add(V3(0, 0.3, 0)); return [sh, rim, sh.clone().addScaledVector(to, 0.8), rim, 6]; },
    ];
    let shot = null, si = -1;
    P.vel.set(0, 0, 0);
    P.yaw = Math.atan2(at.x - P.pos.x, at.z - P.pos.z);
    g.cine.play({
      lines: TOUR, skipLabel: 'Skip', lastLabel: 'On it!',
      camera: (dt, i, t) => { if (i !== si) { si = i; shot = SHOTS[Math.min(i, SHOTS.length - 1)](); } g.cine.glide(shot, t, shot[4]); },
      onDone: () => this.after(),
    });
  }
  after() {
    const g = this.g;
    if (g.locals && !g.locals.s.met.nana) { g.locals.s.met.nana = true; g.addBolts?.(10, g.player.pos.clone()); }
    g.camRig.snap(g.player);
    this.next('Grind the rim: ollie onto it, then press {grind}');
  }
  next(hint) {
    const g = this.g;
    this.s.step++;
    g.audio.collect?.(6); g.input.rumble(0.15, 0.2, 60);
    if (hint) g.hud.toast(hint);
    g.save();
  }
  // a banked combo (js/main.js): big enough, and the combo step is done
  onBank(score) {
    if (!this.on || this.s.done || this.step !== 'combo') return;
    const g = this.g;
    if (score < this.goal) { if (score >= 150) this.miss(score, false); return; }
    g.addBolts?.(5, g.player.pos.clone());
    g.hud.toast(`Nana: ${score.toLocaleString()}! Ha! Moe's been yelling all morning. Follow the bolts to his shop!`, 'good');
    this.next('Lost? Press {pause}: the city map is in the pause menu.');
  }
  // a combo that banked short, or a bail that lost one: say what to try next, and after a few goes ease the goal
  onFail(score) { if (this.on && !this.s.done && this.step === 'combo' && score >= 150) this.miss(score, true); }
  miss(score, bailed) {
    const g = this.g, s = this.s;
    s.tries = (s.tries || 0) + 1; s.best = Math.max(s.best || 0, bailed ? 0 : score);
    if (s.tries === EASE_AFTER) {
      g.hud.toast(`Nana: Fine, fine. I've seen enough. Bank me ${EASY_GOAL} and we'll call it a day.`, 'good', { front: true });
      g.save(); return;
    }
    const now = g.entities?.time ?? 0;
    if (now - (this._coachT ?? -99) < 5) return; // one tip at a time
    this._coachT = now;
    const tips = bailed
      ? ['Bailed, and the combo went with it. Let go of the stick and land straight, then it counts.',
         'Lost it on the landing. Hold off on new tricks right before you touch down.']
      : [`${score.toLocaleString()}. Chain one more before you land: {trick} in the air, then {grind} on a rail.`,
         `${score.toLocaleString()}. The multiplier grows with different tricks: flip ({trick}), grab ({grab}), grind ({grind}), manual ({manual}).`,
         `${score.toLocaleString()}. Off the quarter pipe: air, {trick}, land, and roll straight onto the funbox rail.`];
    g.hud.toast(tips[(s.tries - 1) % tips.length]);
    g.save();
  }
  finish() {
    const g = this.g;
    this.s.done = true; this.on = false; this.group.visible = false;
    g.addBolts?.(10, g.player.pos.clone()); g.celebrate?.();
    g.hud.toast('First Day done. Now you know the place. +10 bolts', 'good');
    g.save();
    g.opening.moeCall();
  }

  update(dt) {
    const g = this.g, P = g.player;
    this.group.visible = this.on && this.step === 'trail';
    if (!this.on || this.s.done || g.state !== 'play' || g.dlg || g.cine?.on) return;
    const st = this.step;
    if (st === 'grind') {
      if (P.state === 'grind' && P.rail?.name === 'Fountain Rim') this.grindT += dt;
      if (this.grindT > 0.8) { // the rim is a loop, so it counts while Kip is still on it
        this.grindT = 0; g.addBolts?.(5, P.pos.clone());
        g.hud.toast('Nana: Sparks! Ha! Now go show that skatepark. String me a thousand-point combo.', 'good');
        this.next(`Keep tricking without stopping and the combo grows. Bank ${COMBO_GOAL.toLocaleString()} (land it clean)`);
      }
    } else if (st === 'trail') {
      const t = g.entities?.time ?? performance.now() / 1000;
      const c = P.pos.clone().add(V3(0, 0.6, 0));
      this.bolts.forEach((b, i) => {
        const got = this.s.got.includes(i); b.visible = !got;
        if (got) return;
        b.rotation.y = t * 3 + i; b.position.y = b.userData.base + Math.sin(t * 2.5 + i) * 0.1;
        if (b.position.distanceTo(c) < 1.5) {
          this.s.got.push(i); g.boltCount += 2;
          g.audio.collect?.(this.s.got.length * 2); g.fx?.burst?.(b.position.clone(), 0xffd23f, 8, 3);
        }
      });
      // at Moe's door (with or without every bolt): the story takes over
      if (this.s.got.length === this.bolts.length || P.pos.distanceTo(V3(-28, P.pos.y, -15)) < 5) this.finish();
    }
  }
}
