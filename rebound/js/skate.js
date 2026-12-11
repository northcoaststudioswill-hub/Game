// GAME OF S.K.A.T.E. with Fig, a hedgehog flatground skater who hangs out by the plaza skatepark.
// Classic rules: the setter lands a trick, the other skater has to match it or take a letter. The setter
// keeps setting until they miss, then the turn passes. Spell S-K-A-T-E and you lose. On your last letter
// you get two tries. Tricks are what you land in one air on the board: flips, grabs and spins (fakie
// doesn't matter). Fig sets flatground tricks first and funbox tricks later; Fig's own makes and misses are
// rolled from how hard the trick is.
import * as THREE from 'three';
import { toon, outline } from './materials.js';
import { glyph } from './glyphs.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
function ol(mesh, w = 0.03) { mesh.add(new THREE.Mesh(mesh.geometry, outline(w))); return mesh; }

export const WORD = 'SKATE';
const FLIP = /^(Double |Triple )?(Kickflip|Heelflip|Varial Flip|Pop Shove-It|Hardflip|360 Flip|Impossible|Laser Flip|Inward Heelflip)$/;
const GRAB = /^(Indy|Melon|Stalefish|Nosegrab|Tailgrab)$/;
const SPIN = /^(\d+) Spin$/;
// how to do a trick, from its parts, with the glyphs of the device in hand (shown under the HUD)
const STICK = { Kickflip: '', Heelflip: 'left', 'Varial Flip': 'right', 'Pop Shove-It': 'back', Hardflip: 'forward', '360 Flip': 'up-right', Impossible: 'up-left', 'Laser Flip': 'down-left', 'Inward Heelflip': 'down-right', Indy: '', Melon: 'left', Stalefish: 'right', Nosegrab: 'forward', Tailgrab: 'back' };
export function howTo(t) {
  return t.elems.map((n) => {
    const sp = n.match(SPIN); if (sp) return `spin ${sp[1]}°`;
    const base = n.replace(/^(Double|Triple) /, ''), st = STICK[base], twice = /^Double/.test(n) ? ' twice' : '';
    const stick = st ? ` + stick ${st}` : '';
    return GRAB.test(n) ? `hold ${glyph('grab')}${stick}` : `${glyph('trick')}${twice}${stick}`;
  }).join(', then ') + ' in one air';
}
export const isElem = (n) => FLIP.test(n) || GRAB.test(n) || SPIN.test(n);
// a trick: its elements in the order landed, spin last; matching ignores order
export function trick(elems) {
  const spin = elems.filter((n) => SPIN.test(n)), rest = elems.filter((n) => !SPIN.test(n));
  const list = [...rest, ...spin];
  return { elems: list, key: list.slice().sort().join('|'), name: list.join(' + ') };
}
// how hard a trick is (0 easy … 1 very hard): Fig's make chance comes from this
export function difficulty(t) {
  let d = 0;
  for (const n of t.elems) {
    const s = n.match(SPIN);
    if (s) d += (+s[1] / 180) * 0.12;
    else if (GRAB.test(n)) d += 0.12;
    else { d += 0.08; if (/^(Double|Triple)/.test(n)) d += 0.15; if (/Hardflip|Varial/.test(n)) d += 0.1; if (/360 Flip|Impossible|Laser|Inward/.test(n)) d += 0.16; }
  }
  return d + Math.max(0, t.elems.length - 1) * 0.06;
}
// Fig's sets: flatground first, then funbox tricks (the funbox is right there)
const POOL = [
  [['Kickflip'], ['Heelflip'], ['Pop Shove-It'], ['180 Spin']],
  [['Varial Flip'], ['Hardflip'], ['Kickflip', '180 Spin'], ['Heelflip', '180 Spin'], ['Pop Shove-It', '180 Spin']],
  [['360 Spin'], ['Kickflip', 'Indy'], ['Melon', '360 Spin'], ['Hardflip', '180 Spin'], ['360 Flip'], ['Impossible'], ['Inward Heelflip']],
];
const HOME = [12, -12], RANGE = 45, MATCH_T = 12, SET_T = 15, FIG_T = 1.5;

function figModel() { // hedgehog in a beanie, board under one arm, a spiky back like a brush
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const fur = toon(0xc99a6a), spine = toon(0x5a3b2a), pale = toon(0xf4e3cc), hat = toon(0x7b5cff), dark = toon(0x1a1220), deck = toon(0x35d1c0), shoe = toon(0xf04a4a);
  const torso = ol(M(new THREE.SphereGeometry(0.5, 16, 12), fur, 0, 0.95, 0)); torso.scale.set(1, 1.15, 0.95); body.add(torso);
  const belly = M(new THREE.SphereGeometry(0.36, 14, 10), pale, 0, 0.9, 0.22); belly.scale.set(1, 1.2, 0.6); body.add(belly);
  const head = new THREE.Group(); head.position.set(0, 1.7, 0.05); body.add(head);
  head.add(ol(M(new THREE.SphereGeometry(0.4, 16, 12), fur, 0, 0, 0)));
  const snout = M(new THREE.ConeGeometry(0.15, 0.4, 10), pale, 0, -0.06, 0.42); snout.rotation.x = Math.PI / 2; head.add(snout);
  head.add(M(new THREE.SphereGeometry(0.065, 8, 6), dark, 0, -0.06, 0.63));
  const cap = ol(M(new THREE.SphereGeometry(0.42, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), hat, 0, 0.08, -0.02), 0.02); head.add(cap);
  head.add(M(new THREE.SphereGeometry(0.1, 8, 6), toon(0xffd23f), 0, 0.52, -0.02));
  for (const sx of [-1, 1]) {
    head.add(M(new THREE.SphereGeometry(0.06, 8, 6), dark, 0.15 * sx, 0.04, 0.34));
    const arm = ol(M(new THREE.CapsuleGeometry(0.09, 0.42, 4, 8), fur, 0.52 * sx, 1.0, 0.05), 0.02); arm.rotation.z = 0.3 * sx; body.add(arm);
    body.add(M(new THREE.CapsuleGeometry(0.1, 0.3, 4, 8), fur, 0.2 * sx, 0.3, 0));
    body.add(M(new THREE.BoxGeometry(0.2, 0.12, 0.34), shoe, 0.2 * sx, 0.07, 0.06));
  }
  // the spikes: rows of cones down the back
  for (let r = 0; r < 4; r++) for (let i = -2; i <= 2; i++) {
    const c = M(new THREE.ConeGeometry(0.08, 0.36, 6), spine, i * 0.17, 0.7 + r * 0.3, -0.42 + r * 0.03);
    c.rotation.x = -1.9 + r * 0.12; c.rotation.z = -i * 0.15; body.add(c);
  }
  const board = new THREE.Group(); board.position.set(0, 0.06, 0); body.add(board);
  board.add(ol(M(new THREE.BoxGeometry(0.34, 0.06, 1.1), deck, 0, 0, 0), 0.02));
  for (const z of [-0.36, 0.36]) board.add(M(new THREE.BoxGeometry(0.4, 0.08, 0.08), dark, 0, -0.07, z));
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { g, body, head, board };
}

const TALK = {
  hi: [
    ['Fig', 'Psst. Flatground. The purest form. No ramps, no rails, just you and the board.'],
    ['Fig', 'Game of S.K.A.T.E.? I land a trick, you match it or you take a letter. You set, I match. Spell SKATE and you\'re out.'],
    ['Fig', 'Whatever you land in one air counts: flips, grabs, spins. I\'ll set flatground stuff first. Later I might use the funbox.'],
  ],
  again: [['Fig', 'Rematch? I\'ve been practising my hardflips. Mostly.']],
  busy: [['Fig', 'You\'re busy. Flatground waits for nobody, but I\'ll make an exception.']],
};

export class Skate {
  constructor(game) {
    this.g = game; this.active = null; this.air = []; this.rng = Math.random;
    this.s = { wins: 0, losses: 0, seen: false };
  }
  serialize() { return this.s; }
  load(s) { if (s) Object.assign(this.s, s); }

  build() {
    const g = this.g, W = g.world, E = g.entities;
    const y = W.ground(HOME[0], HOME[1], 3, { normal: V3() }).y;
    this.m = figModel(); this.m.g.position.set(HOME[0], y, HOME[1]); this.m.g.rotation.y = Math.PI / 2; g.scene.add(this.m.g);
    this.npc = { id: 'fig', name: 'Fig', g: this.m.g, p: V3(HOME[0], y, HOME[1]), r: 3, m: this.m };
    E.npcs.push(this.npc);
    // collect the elements of each air on the board
    const prev = g.combo.onAdd;
    g.combo.onAdd = (name, v) => { prev?.(name, v); this.onAdd(name); };
  }
  onAdd(name) {
    const P = this.g.player;
    if (P.mode !== 'board') return;
    if (name === 'Ollie' || name === 'Wallie') this.air = [];
    else if (isElem(name)) this.air.push(name);
  }

  talk(id) {
    if (id !== 'fig') return false;
    const g = this.g;
    if (this.active) return true;
    if (g.sessions?.active || g.missions?.challenge || g.runs?.active || g.crown?.active || g.deliveries?.active) { g.dialog(TALK.busy); return true; }
    const seen = this.s.seen; this.s.seen = true;
    g.dialog(seen ? TALK.again : TALK.hi, () => this.start(), 'Play S.K.A.T.E.!');
    return true;
  }
  start() {
    const g = this.g;
    this.active = { you: 0, fig: 0, phase: 'pause', t: 1.2, next: 'figSet', used: new Set(), sets: 0, trick: null, tries: 1, anim: null };
    this.air = [];
    if (g.player.mode !== 'board') g.player.tryForm('board');
    g.audio.playTrack('challenge');
    g.hud.toast('S.K.A.T.E. with Fig: Fig sets first. Watch, then match it.');
    this.hud();
  }
  letters(n) { return WORD.split('').map((c, i) => (i < n ? c : '·')).join(' '); }
  hud() {
    const a = this.active, g = this.g; if (!a) return;
    const lab = { figSet: 'FIG IS SETTING', match: `MATCH: ${a.trick?.name.toUpperCase()}${a.tries > 1 ? ' · 2 TRIES' : ''}`, youSet: 'YOUR SET: LAND ANY TRICK', figTry: `FIG TRIES YOUR ${a.trick?.name.toUpperCase()}`, pause: 'S.K.A.T.E. WITH FIG' }[a.phase];
    const timed = a.phase === 'match' || a.phase === 'youSet';
    const how = a.phase === 'match' && a.trick ? howTo(a.trick) : a.phase === 'youSet' ? 'Land any flip, grab or spin' : '';
    g.hud.challengeText(true, timed ? Math.max(0, a.t) : 0, `YOU ${this.letters(a.you)}  |  FIG ${this.letters(a.fig)}`, false, lab, how);
  }
  go(phase, t) { const a = this.active; a.phase = phase; a.t = t; this.air = []; if (phase === 'match') a.tries = a.you === WORD.length - 1 ? 2 : 1; this.hud(); }
  then(next, t = 1.1) { const a = this.active; a.next = next; this.go('pause', t); }

  // Fig picks a set: harder as the game goes on, never one already done this game
  pickSet() {
    const a = this.active, tier = a.sets < 2 ? 0 : a.sets < 5 ? 1 : 2;
    for (const k of [tier, tier - 1, tier + 1, 0, 1, 2]) {
      const opts = (POOL[k] || []).map(trick).filter((t) => !a.used.has(t.key));
      if (opts.length) return opts[Math.floor(this.rng() * opts.length) % opts.length];
    }
    return trick(['Kickflip']);
  }
  figMakes(t, setting) { const d = difficulty(t); return this.rng() < (setting ? 0.92 - d * 0.4 : Math.min(0.88, Math.max(0.2, 0.88 - d))); }

  // the player's attempts
  landed() {
    const a = this.active; if (!a) { this.air = []; return; }
    const elems = this.air; this.air = [];
    if (!elems.length) return; // plain ollies are practice
    this.attempt(trick(elems), true);
  }
  bailed() {
    const a = this.active, elems = this.air; this.air = [];
    if (!a || !elems.length) return;
    this.attempt(trick(elems), false);
  }
  attempt(t, ok) {
    const a = this.active, g = this.g;
    if (a.phase === 'match') {
      if (ok && t.key === a.trick.key) { g.hud.toast(`Matched the ${a.trick.name}!`, 'good'); g.audio.tone(660, 990, 0.12, 'triangle', 0.1); this.then('figSet'); return; }
      this.miss(ok ? `That was a ${t.name}. Fig set ${a.trick.name}.` : `Bailed the ${a.trick.name}.`);
    } else if (a.phase === 'youSet') {
      if (!ok) { g.hud.toast(`Missed your set. Fig's turn to set.`); this.then('figSet'); return; }
      if (a.used.has(t.key)) { g.hud.toast(`${t.name} has been done this game. Set something new.`); return; }
      a.used.add(t.key); a.trick = t; a.sets++;
      g.hud.toast(`You set a ${t.name}. Fig's turn.`, 'good');
      this.go('figTry', FIG_T); this.anim(t, this.figMakes(t, false));
    }
  }
  miss(why) {
    const a = this.active, g = this.g;
    if (--a.tries > 0) { g.hud.toast(`${why} Last letter: one more try.`, 'bad'); this.air = []; this.hud(); return; }
    a.you++;
    g.hud.toast(`${why} You get ${WORD.slice(0, a.you).split('').join('-')}.`, 'bad'); g.audio.bail?.();
    if (a.you >= WORD.length) { this.end('lost'); return; }
    this.then('figSet');
  }
  anim(t, ok) { this.active.anim = { t: 0, trick: t, ok }; }

  update(dt) {
    const g = this.g, a = this.active, m = this.m; if (!m) return;
    // Fig: idle bob, or the trick animation
    const B = m.body, an = a?.anim;
    if (an) {
      an.t += dt;
      const u = Math.min(1, an.t / 0.75), air = an.t < 0.75;
      B.position.y = air ? Math.sin(u * Math.PI) * 0.9 : 0;
      const spin = an.trick.elems.map((n) => n.match(SPIN)).find(Boolean), flip = an.trick.elems.find((n) => FLIP.test(n));
      B.rotation.y = air && spin ? u * (+spin[1] * Math.PI / 180) : 0;
      m.board.rotation.z = air && flip && !/Shove/.test(flip) ? u * Math.PI * 2 * (/Double/.test(flip) ? 2 : 1) * (/Heel/.test(flip) ? -1 : 1) : 0;
      m.board.rotation.y = air && flip && /Shove|Varial|Hard/.test(flip) ? u * Math.PI : 0;
      B.rotation.x = !air && !an.ok ? Math.min(1.3, (an.t - 0.75) * 5) : 0;
      if (an.t > 0.74 && an.t - dt <= 0.74) { if (an.ok) g.audio.ollie(); else g.audio.bail?.(); }
    } else {
      const t = g.entities.time;
      B.position.y = Math.abs(Math.sin(t * 2.4)) * 0.05; B.rotation.set(0, 0, 0); m.board.rotation.set(0, 0, 0);
      m.head.rotation.z = Math.sin(t * 1.4) * 0.1;
    }
    if (!a) return;
    if (g.talking) return;
    const P = g.player;
    if (Math.hypot(P.pos.x - HOME[0], P.pos.z - HOME[1]) > RANGE) { this.end('left'); return; }
    // grinds, lips and wallrides aren't flatground tricks: anything before them doesn't count
    if (P.state === 'grind' || P.state === 'lip' || P.state === 'wallride') this.air = [];
    a.t -= dt;
    if (a.phase === 'pause' && a.t <= 0) {
      if (a.next === 'figSet') { const t = this.pickSet(); a.trick = t; this.go('figSet', FIG_T); this.anim(t, this.figMakes(t, true)); }
      else this.go(a.next, a.next === 'youSet' ? SET_T : MATCH_T);
      return;
    }
    if (a.phase === 'figSet' && a.t <= 0) {
      const t = a.trick, ok = a.anim.ok; a.anim = null;
      if (ok) { a.used.add(t.key); a.sets++; g.hud.toast(`Fig lands a ${t.name}${POOL[2].some((p) => trick(p).key === t.key) ? ' off the funbox' : ''}. Match it!`); this.go('match', MATCH_T); }
      else { g.hud.toast(`Fig bails the ${t.name}. Your set!`, 'good'); this.then('youSet', 0.8); }
      return;
    }
    if (a.phase === 'figTry' && a.t <= 0) {
      const ok = a.anim.ok; a.anim = null;
      if (ok) g.hud.toast(`Fig matches your ${a.trick.name}.`);
      else {
        a.fig++; g.hud.toast(`Fig misses the ${a.trick.name}: Fig gets ${WORD.slice(0, a.fig).split('').join('-')}.`, 'good'); g.audio.tone(520, 780, 0.12, 'triangle', 0.1);
        if (a.fig >= WORD.length) { this.end('won'); return; }
      }
      this.then('youSet');
      return;
    }
    if (a.phase === 'match' && a.t <= 0) { a.tries = 1; this.miss('Out of time.'); return; }
    if (a.phase === 'youSet' && a.t <= 0) { g.hud.toast('Out of time to set. Fig sets.'); this.then('figSet'); return; }
    this.hud();
  }

  end(result) {
    const a = this.active, g = this.g; if (!a) return;
    this.active = null; this.air = [];
    this.m.body.position.y = 0; this.m.body.rotation.set(0, 0, 0);
    g.hud.challenge(false);
    g.audio.playTrack(g.districtTrack());
    if (result === 'left') { g.hud.toast('You skated off. Fig calls the game.'); return; }
    if (result === 'won') {
      const first = !this.s.wins; this.s.wins++;
      const bolts = first ? 100 : 15;
      g.boltCount += bolts;
      g.goals?.complete('skateWin');
      g.celebrate(); g.audio.bigCollect?.();
      g.dialog([['Fig', `F-I-G... S-K-A-T-E. That's me out. You've got a clean pop, kid. ${first ? 'Here, this is for you.' : 'Again sometime?'}`], ['S.K.A.T.E.', `You win, ${a.you ? WORD.slice(0, a.you) : 'no letters'} to SKATE. +${bolts} bolts.`], ...(first ? [['Moxie', 'Watching Fig gave me an idea... I can hover now! Pick the hover deck in Style.']] : [])], () => { g.save(); if (first) g.hud.toast('Hover deck unlocked: switch boards in Style', 'good'); });
    } else {
      this.s.losses++;
      g.dialog([['Fig', `S-K-A-T-E. Good game though! You had me on ${a.fig ? WORD.slice(0, a.fig) : 'nothing'}. Come back any time.`]], () => g.save());
    }
  }
}
