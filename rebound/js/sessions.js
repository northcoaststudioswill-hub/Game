// SKATE SESSIONS: rival skaters around the city and its districts, each with a timed run.
//   Dot (skatepark)     · Letter Hunt: grab the five floating S-C-R-A-P letters before time runs out.
//   Vex (shop rooftops) · Gap Run: land three different named gaps (js/gaps.js) anywhere in the city.
//   Penny (Galleria)    · One-Combo Clinic: bank a single big combo before time runs out.
//   Gully (the docks)   · Gate Run: ride through seven hoops along the container line, in order.
//   Bramble (Big Half)  · Lip Service: different lip tricks on the vert ramp.
//   Gus (Saltwater Pier) · Tide Line: one big combo, pier-sized.
//   Myrtle (Coyote Dam)  · Dam Gaps: three different Coyote Dam gaps.
//   Bea (Mission Hill)    · Bomb Run: D-O-W-N, four letters down Bomb Hill and the Switchback, against the clock.
//   Ozzie (Junction Yard) · Rail Tour: grind four different named yard rails before the whistle.
// District rivals only show on the tracker once their district has been visited.
// They share the Canal Session's HUD timer. Only one timed run is live at a time.
import THREE from './three.js';
import { dotModel, vexModel, pennyModel, gullyModel, brambleModel, gusModel, myrtleModel, beaModel, ozzieModel } from './crew.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// a gate hoop: an orange ring with hazard-striped posts, facing east along the container line
function gateModel() {
  const grp = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.1, 8, 36), new THREE.MeshBasicMaterial({ color: 0xff8a1a, transparent: true, opacity: 1 }));
  ring.rotation.y = Math.PI / 2; grp.add(ring);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }));
  glow.rotation.y = Math.PI / 2; grp.add(glow);
  return { grp, ring, glow };
}

function letterSprite(ch) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#ffd23f'; x.strokeStyle = '#1a1220'; x.lineWidth = 10;
  x.beginPath(); x.arc(64, 64, 54, 0, Math.PI * 2); x.fill(); x.stroke();
  x.font = '900 82px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1a1220';
  x.fillText(ch, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: true, transparent: true }));
  s.scale.setScalar(1.3); return s;
}

// ---------------------------------------------------------------- the sessions
// at: where the rival stands (y is found on the ground at build time); r: talk radius.
export const SESSIONS = [
  {
    id: 'dot', who: 'Dot', name: 'Letter Hunt', area: 'skatepark', at: [33.5, 7.5], probe: 4, face: -Math.PI / 2, r: 3, time: 75,
    letters: [ // S-C-R-A-P: flat bar, funbox rail air, east quarter-pipe air, west deck, kinked bar top
      ['S', 33.5, 2.4, 12], ['C', 33.5, 3.3, 0], ['R', 43.6, 4.6, 5], ['A', 21.7, 4.2, -5], ['P', 38.6, 2.9, -12],
    ],
    reward: { bolts: 80, piece: 'wall', pieceName: 'Wallride Wall' },
  },
  {
    id: 'vex', who: 'Vex', name: 'Gap Run', area: 'shop rooftops', at: [-12, -39], probe: 14, face: Math.PI, r: 3, time: 120, gaps: 3,
    reward: { bolts: 100, piece: 'spring', pieceName: 'Spring Pad' },
  },
  {
    id: 'penny', who: 'Penny', name: 'One-Combo Clinic', area: 'Galleria', at: [-66, 10], probe: 3, face: Math.PI / 2, r: 3, time: 60, goal: 6000,
    reward: { bolts: 120, piece: 'quarter', pieceName: 'Quarter Pipe' },
  },
  {
    id: 'gully', who: 'Gully', name: 'Gate Run', area: 'the docks', at: [-56, 108.6], probe: 2, face: Math.PI / 2, r: 3, time: 20,
    // hoop centres along the container line, west to east (each must be passed heading east)
    gates: [[-49, 3.4], [-35, 4.1], [-16, 6.7], [-8.5, 6.6], [8.5, 6.6], [26, 5.4], [49, 3.4]], gateZ: 114,
    reward: { bolts: 110, piece: 'container', pieceName: 'Container Kicker' },
  },
  {
    id: 'bramble', who: 'Bramble', name: 'Lip Service', area: 'The Big Half', at: [108.6, -2.5], probe: 2, face: Math.PI, r: 3, time: 50, lips: 4,
    reward: { bolts: 120, piece: 'spine', pieceName: 'Spine Ramp' },
  },
  {
    id: 'gus', who: 'Gus', name: 'Tide Line', area: 'Saltwater Pier', district: 'pier', at: [1004, 138], probe: 3, face: -Math.PI / 2, r: 3, time: 75, goal: 9000,
    reward: { bolts: 140, piece: 'funbox', pieceName: 'Funbox' },
  },
  {
    id: 'shelly', who: 'Myrtle', name: 'Dam Gaps', area: 'Coyote Dam', district: 'canyon', at: [1796, -138], probe: 3, face: -Math.PI / 2, r: 3, time: 150, gaps: 3,
    only: ['damdrop', 'damface', 'canopy', 'tower', 'balcony', 'mesa'],
    reward: { bolts: 160, piece: 'statue', pieceName: 'Moxie Monument' },
  },
  {
    id: 'bea', who: 'Bea', name: 'Bomb Run', area: 'Mission Hill', district: 'hill', at: [-962, -138], probe: 3, face: Math.PI / 2, r: 3, time: 34,
    letters: [ // D-O-W-N: two on Bomb Hill, one on the Switchback, one off its foot in the plaza
      ['D', -1000, -2.55, -131], ['O', -1040, -6.85, -127], ['W', -1016, -10.85, -105], ['N', -971, -13.1, -105],
    ],
    reward: { bolts: 180, piece: 'spring', pieceName: 'Spring Pad' },
  },
  {
    id: 'rivet', who: 'Ozzie', name: 'Rail Tour', area: 'Junction Yard', district: 'yard', at: [-1800, 138.5], probe: 3, face: Math.PI, r: 3, time: 90, rails: 4,
    railNames: ['Platform Edge', 'Canopy Edge', 'Stair Rail', 'Footbridge Rail', 'Track Rail', 'Hump Rail', 'Tanker Top', 'Steel Beam', 'Turntable Bridge', 'Dock Edge', 'Station Ledge', 'Ramp Edge', 'Bench'],
    reward: { bolts: 200, piece: 'rail', pieceName: 'Flat Rail' },
  },
];
export const LIP_NAMES = ['Axle Stall', 'Rock to Fakie', 'Blunt Stall', 'Disaster', 'Handplant'];

// after a couple of losses
const KIND = ['Tell you what. {what}. Don\'t tell anyone.', 'My stopwatch\'s a bit slow today. {what}, let\'s say.', 'You\'re close. {what} this time. Between us.', '{what}. I never liked the old rules anyway.'];
const TALK = {
  bramble: {
    ask: 'Maaa-ready?',
    hi: [
      ['Bramble', 'Maaa-hey. Up there the air is thin and the coping is thick. Welcome to The Big Half.'],
      ['Bramble', 'Goats stand on edges. It\'s what we do. So: Lip Service. Stall on the coping, four DIFFERENT ways.'],
      ['Bramble', 'Ride up a wall and hit {manual} right at the top. The stick picks the stall, {jump} drops you back in. {t} seconds. Go.'],
    ],
    again: [['Bramble', 'Four different lip tricks, {t} seconds. Best so far: {best}. Maaa-ready?']],
    win: (s) => [['Bramble', `${s.list.join(', ')}! ${s.left.toFixed(1)} seconds left. You've got hooves where your feet should be. Highest compliment.`]],
    first: [['Bramble', 'Here: a SPINE RAMP for your lot. Two walls back to back. Air over the middle and land on the other side.']],
    lose: (s) => [['Bramble', `${s.got} of 4. Try a different stick direction each time: centred, forward, back, left, right. Five to pick from.`]],
  },
  dot: {
    ask: 'So? You in?',
    hi: [
      ['Dot', 'Oh hey! New kid! Is that ball... riding YOU? Or are you riding IT? Don\'t answer. Mystery is cool.'],
      ['Dot', 'I hid the letters S-C-R-A-P all over my park. On the bars, over the ramps, up on the decks.'],
      ['Dot', '{t} seconds to grab all five. Ollie into them, air into them, grind into them.'],
    ],
    again: [['Dot', 'Letters are back where they live. {t} seconds. Best time so far: {best}. Go go go!']],
    win: (s) => [['Dot', `S-C-R-A-P! ${s.left.toFixed(1)} seconds to spare! You spelled it, you earned it.`]],
    first: [['Dot', 'Take my spare WALLRIDE WALL for that junk lot down south-west. Ride it sideways, it\'s rude not to.']],
    lose: (s) => [['Dot', `${s.got} of 5. The letters are still giggling at you. Try lining up the bar, then the funbox, then the ramp.`]],
  },
  vex: {
    ask: 'Well? The sky is waiting.',
    hi: [
      ['Vex', 'Caw. A ground-walker with a rolling egg. Curious.'],
      ['Vex', 'I collect gaps. The spaces between things. The rooftops, the canal, the park... every gap has a name.'],
      ['Vex', 'Land THREE different named gaps in {t} seconds. Any in the city. The alleys up here are a good start. Caw.'],
    ],
    again: [['Vex', 'Three gaps. {t} seconds. The sky is watching.']],
    win: (s) => [['Vex', `${s.list.join(', ')}. A fine collection. Caw caw.`]],
    first: [['Vex', 'A SPRING PAD, for your lot. Found it in a nest. Do not ask whose nest.']],
    lose: (s) => [['Vex', `${s.got} of 3. The gaps remain... ungapped. Your Pause menu lists the ones you know, ground-walker.`]],
  },
  penny: {
    ask: 'Ready on the whistle?',
    hi: [
      ['Penny', 'BEEP. HALT. Skateboarding in the Galleria is STRICTLY... oh, who am I kidding. The mall closed nine years ago.'],
      ['Penny', 'I\'m retired. Now I run the One-Combo Clinic. ONE combo. No banking little ones. Keep it alive.'],
      ['Penny', 'Bank a single {goal}-point combo inside {t} seconds. Manuals link it, railings and escalators feed it. Whistle\'s ready.'],
    ],
    again: [['Penny', 'One combo, {goal} points, {t} seconds. *tweeeet*']],
    win: (s) => [['Penny', `*TWEEEET!* ${s.best.toLocaleString()} points in one go! Citation: EXCELLENT SKATING.`]],
    first: [['Penny', 'Confiscated property, unclaimed for nine years: a QUARTER PIPE. It\'s yours. Please sign nothing.']],
    lose: (s) => [['Penny', `Your biggest was ${s.best.toLocaleString()}. Need ${s.goal.toLocaleString()}. Tip: land in a manual to link the next line.`]],
  },
  gully: {
    ask: 'WELL? You skating or loitering?',
    hi: [
      ['Gully', 'MINE? No. Not mine. Sorry. Habit. Gully, yard foreman. You\'re standing in my loading zone.'],
      ['Gully', 'Shift\'s over, so the crew races the container line. Seven gates, west to east, in order. Up the ramp, over both gaps, down the far side.'],
      ['Gully', '{t} seconds. Miss a gate and you go back for it. Clock starts when I squawk.'],
    ],
    again: [['Gully', 'Seven gates, {t} seconds. Best so far: {best}. SQUAWK!']],
    win: (s) => [['Gully', `All seven with ${s.left.toFixed(1)} seconds on the clock! Fastest thing in this yard that isn't stealing chips.`]],
    first: [['Gully', 'Here: a CONTAINER KICKER for your lot. Fell off a ship. Fell off it very carefully, on purpose.']],
    lose: (s) => [['Gully', `${s.got} of 7 gates. Push hard up the tilted box: you need speed to clear the gaps. Again?`]],
  },
  gus: {
    ask: 'Tide\'s right. You going?',
    hi: [
      ['Gus', 'GLUMP. Oh. Sorry. Thought you were a fish. You\'re a ball. On a board. Even better.'],
      ['Gus', 'Out here we skate the tide line: boardwalk rails, the sea wall, the bowl, the broken pier. One line, start to finish.'],
      ['Gus', 'Bank ONE combo worth {goal} inside {t} seconds. Manuals stitch it together. Don\'t fall in. Pelicans only scoop fish.'],
    ],
    again: [['Gus', 'One combo, {goal}, {t} seconds. The tide\'s not waiting. GLUMP.']],
    win: (s) => [['Gus', `${s.best.toLocaleString()}! That line went further than my last fish. I respect it.`]],
    first: [['Gus', 'Washed up last winter: a FUNBOX. Salt-cured. Take it home to your lot.']],
    lose: (s) => [['Gus', `${s.best.toLocaleString()}. Need ${s.goal.toLocaleString()}. Try the boardwalk benches into the sea wall, then manual to the next thing.`]],
  },
  shelly: {
    ask: 'Shall we, dear?',
    hi: [
      ['Myrtle', 'Well, hello. Don\'t rush. Nobody rushes out here. Except when the stopwatch is running.'],
      ['Myrtle', 'This dam is full of gaps. Off the dam deck, between the canopy and the shop, from the motel balconies into the pool...'],
      ['Myrtle', 'Land THREE different Coyote Dam gaps in {t} seconds. Slow and steady loses this one, dear.'],
    ],
    again: [['Myrtle', 'Three dam gaps. {t} seconds. I\'ll hold the watch. Take your time. Not too much.']],
    win: (s) => [['Myrtle', `${s.list.join(', ')}. My, my. Faster than a roadrunner on rollerblades.`]],
    first: [['Myrtle', 'Here: a MOXIE MONUMENT. It sat in the motel lobby for forty years. It wants to see the city.']],
    lose: (s) => [['Myrtle', `${s.got} of 3. The dam drop and the canopy gap are close together, dear. Start there.`]],
  },
  bea: {
    ask: 'HMMM? Down?',
    hi: [
      ['Bea', 'HMMMM. You came up the tunnel. Good. Now go DOWN the hill. Fast.'],
      ['Bea', 'Bomb Run: letters D-O-W-N, down Bomb Hill, round the hairpin, down the Switchback, out into the plaza.'],
      ['Bea', 'Four letters, {t} seconds. Don\'t brake. Llamas never brake. Best so far: {best}.'],
    ],
    again: [['Bea', 'D-O-W-N. {t} seconds. Best: {best}. No spitting!']],
    win: (s) => [['Bea', `HMMMM! ${s.left.toFixed(1)} seconds to spare. You bombed it like a llama.`]],
    first: [['Bea', 'A SPRING PAD, for jumping up hills the lazy way. Don\'t tell the alpacas.']],
    lose: (s) => [['Bea', `${s.got} of 4. Carve the hairpin wide on the bank, then tuck the Switchback. Gravity is free.`]],
  },
  rivet: {
    ask: 'All aboard?',
    hi: [
      ['Ozzie', 'Tickets, please! ...You don\'t have one. Nobody has one. The last train left before you were born.'],
      ['Ozzie', 'So I run tours now. Rail tours. Every rail in this yard has a name: the platform edges, the footbridge, the hump, the tanker...'],
      ['Ozzie', 'Grind FOUR different ones in {t} seconds. Same rail twice doesn\'t count. All aboard!'],
    ],
    again: [['Ozzie', 'Four rails, {t} seconds. *FWEEEE* All aboard!']],
    win: (s) => [['Ozzie', `${s.list.join(', ')}! Right on schedule. First time this yard has been, honestly.`]],
    first: [['Ozzie', 'Here, from the lost property office: a FLAT RAIL. Somebody lost a whole rail. I don\'t ask.']],
    lose: (s) => [['Ozzie', `${s.got} of 4: ${s.list.join(', ') || 'none'}. Try the Platform Edge, ollie to the island, then up the footbridge stairs.`]],
  },
};

export class Sessions {
  constructor(game) {
    this.g = game;
    this.s = {}; for (const q of SESSIONS) this.s[q.id] = { done: false, best: null };
    this.active = null; this.rivals = {}; this.list = SESSIONS;
  }
  load(s) { if (s) for (const k in s) if (this.s[k]) Object.assign(this.s[k], s[k]); }
  serialize() { return this.s; }
  // city rivals first; a district rival only once its district has been visited
  nextRival(district = false) {
    const seen = this.g.districts?.visited || {};
    return SESSIONS.find((q) => !this.s[q.id].done && !!q.district === district && (!q.district || seen[q.district])) || null;
  }
  get cleared() { return SESSIONS.filter((q) => this.s[q.id].done).length; }

  build() {
    const g = this.g, S = g.scene, W = g.world, E = g.entities;
    const models = { dot: dotModel, vex: vexModel, penny: pennyModel, gully: gullyModel, bramble: brambleModel, gus: gusModel, shelly: myrtleModel, bea: beaModel, rivet: ozzieModel };
    for (const q of SESSIONS) {
      const y = W.ground(q.at[0], q.at[1], q.probe, { normal: new THREE.Vector3() }).y;
      const m = models[q.id]();
      m.g.position.set(q.at[0], y, q.at[1]); m.g.rotation.y = q.face; S.add(m.g); if (m.base) { m.base.position.copy(m.g.position); m.base.rotation.y = q.face; S.add(m.base); }
      const npc = { id: q.id, name: q.who, g: m.g, p: V3(q.at[0], y, q.at[1]), r: q.r, session: true, m, live: true, act: m.act };
      this.rivals[q.id] = npc; E.npcs.push(npc);
    }
    // letters (hidden until that rival's Letter Hunt is live); this.letters is Dot's set
    this.lsets = {};
    for (const q of SESSIONS) if (q.letters) this.lsets[q.id] = q.letters.map(([ch, x, y, z]) => { const s = letterSprite(ch); s.position.set(x, y, z); s.visible = false; S.add(s); return { ch, s, p: V3(x, y, z), got: false }; });
    this.letters = this.lsets.dot;
    const gq = SESSIONS.find((q) => q.gates);
    this.gates = gq.gates.map(([x, y], i) => { const m = gateModel(); m.grp.position.set(x, y, gq.gateZ); m.grp.visible = false; S.add(m.grp); return { i, x, y, z: gq.gateZ, ...m }; });
    // lip tricks count for Lip Service
    const prev = g.combo.onAdd;
    g.combo.onAdd = (name, v) => { prev?.(name, v); this.onTrick(name); };
  }

  // HUD label of the shared challenge timer
  label(q) { return `${q.who.toUpperCase()} · ${q.name.toUpperCase()}`; }
  fmt(lines, q) {
    const best = this.s[q.id].best;
    const bestTxt = best == null ? 'none yet' : `${best.toFixed(1)}s left`;
    return lines.map(([w, t]) => [w, t.replace('{t}', q.time).replace('{goal}', (q.goal || 0).toLocaleString()).replace('{best}', bestTxt)]);
  }
  talk(id) {
    const g = this.g, q = SESSIONS.find((x) => x.id === id); if (!q) return false;
    if (this.active || g.missions.challenge || g.runs?.active || g.skate?.active || g.crown?.active || g.deliveries?.active) { g.dialog([[q.who, 'Finish the run you\'re on first. I\'ll be right here.']]); return true; }
    const T = TALK[id], seen = this.s[id].seen;
    if (seen) { const R = this.rules(q); g.dialog(this.fmt(T.again, R), () => this.start(R), 'Start the run!'); return true; }
    // the first time: they make an entrance (js/entrances.js), ending on the ask
    const lines = this.fmt(T.hi, q); g.entrances.rival(id, lines, [[q.who, T.ask || 'You in?']], 'Start the run!', () => { this.s[id].seen = true; this.start(q); }, this.course(q));
    return true;
  }
  // where a rival's run goes, for the shot when they explain it
  course(q) {
    const show = (l, v) => { for (const o of l) o.visible = v; };
    if (q.letters) { const ls = this.lsets[q.id], c = ls.reduce((a, l) => a.add(l.p), V3(0, 0, 0)).multiplyScalar(1 / ls.length), r = Math.max(...ls.map((l) => l.p.distanceTo(c))); return { shot: [c.clone().add(V3(-r * 0.5, r * 0.55 + 4, r * 1.1 + 5)), c, c.clone().add(V3(r * 0.5, r * 0.45 + 3, r * 0.95 + 4)), c], on: (v) => show(ls.map((l) => l.s), v) }; }
    if (q.gates) return { shot: [V3(-62, 7, 105), V3(-40, 4, 114), V3(10, 11, 101), V3(34, 5, 114)], on: (v) => show(this.gates.map((x) => x.grp), v) };
    if (q.id === 'vex') return { shot: [V3(-46, 15, -29), V3(-8, 7, -44), V3(6, 14, -28), V3(36, 7, -44)] };
    if (q.id === 'bramble') return { shot: [V3(96, 9, 12), V3(110, 2, 2), V3(94, 7, 3), V3(112, 3, -1)] };
    return null;
  }
  // nobody should be stuck behind a rival. Two losses change nothing; after that each one buys a little more time and, where
  // there's a score to reach, a lower one (up to half as long again, and two thirds of the points). Once they're beaten it's
  // the full rules for good
  bend(q) { const st = this.s[q.id]; return st.done ? 0 : Math.min(4, Math.max(0, (st.fails || 0) - 1)); }
  rules(q) { const e = this.bend(q); return e ? { ...q, time: Math.round(q.time * (1 + 0.125 * e)), ...(q.goal ? { goal: Math.round(q.goal * (1 - 0.085 * e) / 100) * 100 } : {}) } : q; }
  start(q) {
    const g = this.g;
    this.active = { q, t: q.time, got: 0, list: [], best: 0 };
    if (q.letters) for (const l of this.lsets[q.id]) { l.got = false; l.s.visible = true; }
    if (q.gates) { this.gates.forEach((gt) => { gt.grp.visible = true; }); this.prevX = g.player.pos.x; }
    g.audio.playTrack('challenge');
    g.hud.toast(`GO! ${q.name}: ${q.lips ? `${q.lips} different lip tricks` : q.gates ? 'seven gates, west to east' : q.letters ? `grab ${q.letters.map((l) => l[0]).join('-')}` : q.gaps ? `land ${q.gaps} different ${q.only ? q.area + ' ' : ''}gaps` : q.rails ? `grind ${q.rails} different ${q.area} rails` : `bank one ${q.goal.toLocaleString()} combo`}`);
    if (g.player.mode === 'foot') g.player.tryForm('board');
    this.hud();
  }
  hud() {
    const a = this.active, g = this.g; if (!a) return;
    const q = a.q;
    let text, won;
    if (q.lips) { text = `${a.got} / ${q.lips} lip tricks`; won = a.got >= q.lips; }
    else if (q.gates) { text = `${a.got} / ${q.gates.length} gates`; won = a.got >= q.gates.length; }
    else if (q.letters) { const ls = this.lsets[q.id]; text = ls.map((l) => l.got ? l.ch : '·').join(' '); won = a.got >= ls.length; }
    else if (q.gaps) { text = `${a.got} / ${q.gaps} gaps`; won = a.got >= q.gaps; }
    else if (q.rails) { text = `${a.got} / ${q.rails} rails`; won = a.got >= q.rails; }
    else { const live = Math.max(a.best, g.combo.active ? g.combo.score : 0); text = `${Math.round(live).toLocaleString()} / ${q.goal.toLocaleString()}`; won = a.best >= q.goal; }
    g.hud.challengeText(true, Math.max(0, a.t), text, won, this.label(q));
  }
  onGap(id, name) {
    const a = this.active; if (!a || !a.q.gaps || a.list.includes(name) || (a.q.only && !a.q.only.includes(id))) return;
    a.list.push(name); a.got = a.list.length;
    this.g.hud.toast(`${a.got}/${a.q.gaps}: ${name}`, 'good');
    if (a.got >= a.q.gaps) this.end(true);
  }
  onTrick(name) {
    const a = this.active; if (!a || !a.q.lips || !LIP_NAMES.includes(name) || a.list.includes(name)) return;
    a.list.push(name); a.got = a.list.length;
    this.g.hud.toast(`${a.got}/${a.q.lips}: ${name}`, 'good');
    if (a.got >= a.q.lips) this.end(true);
  }
  onBank(score) {
    const a = this.active; if (!a || !a.q.goal) return;
    a.best = Math.max(a.best, score);
    if (a.best >= a.q.goal) this.end(true);
  }
  update(dt) {
    const g = this.g;
    const t = g.entities.time;
    const a = this.active;
    if (a) {
      if (!g.talking) a.t -= dt;
      if (a.q.rails) { // Rail Tour: each different named rail counts once, as soon as you're on it
        const P = g.player, n = P.state === 'grind' ? P.rail?.name : null;
        if (n && a.q.railNames.includes(n) && !a.list.includes(n)) {
          a.list.push(n); a.got = a.list.length;
          g.hud.toast(`${a.got}/${a.q.rails}: ${n}`, 'good'); g.audio.bigCollect?.();
          if (a.got >= a.q.rails) { this.end(true); return; }
        }
      }
      if (a.q.letters) {
        const P = g.player, c = P.pos.clone(); c.y += 0.8 + (P.rideHeight || 0);
        const ls = this.lsets[a.q.id];
        for (const l of ls) {
          if (l.got) continue;
          l.s.position.y = l.p.y + Math.sin(t * 3 + l.p.x) * 0.15;
          if (l.p.distanceTo(c) < 1.35) {
            l.got = true; l.s.visible = false; a.got++;
            g.fx.burst(l.p, [0xffd23f, 0xff4fa3], 18, 4); g.audio.bigCollect?.(); g.input.rumble(0.2, 0.3, 90);
            g.combo.add(`Letter ${l.ch}`, 150, 0.5);
            if (a.got >= ls.length) { this.end(true); return; }
          }
        }
      }
      if (a.q.gates) {
        // a gate counts when Kip's middle crosses its plane heading east, inside the hoop
        const P = g.player, x = P.pos.x, cy = P.pos.y + 0.9 + (P.rideHeight || 0) * 0.6;
        this.gates.forEach((gt, i) => {
          const next = i === a.got, done = i < a.got;
          gt.grp.visible = !done;
          gt.ring.material.color.setHex(next ? 0xffd23f : 0xff8a1a); gt.ring.material.opacity = next ? 1 : 0.35;
          gt.glow.material.opacity = next ? 0.18 + Math.sin(t * 8) * 0.06 : 0.04;
          gt.grp.scale.setScalar(next ? 1 + Math.sin(t * 6) * 0.03 : 1);
        });
        const gt = this.gates[a.got];
        if (gt && this.prevX < gt.x && x >= gt.x && Math.hypot(cy - gt.y, P.pos.z - gt.z) < 1.9) {
          a.got++;
          g.fx.burst(V3(gt.x, gt.y, gt.z), [0xffd23f, 0xff8a1a], 16, 4); g.audio.tone(660 + a.got * 80, 990 + a.got * 80, 0.12, 'triangle', 0.1); g.input.rumble(0.15, 0.25, 70);
          g.combo.add('Gate', 120, 0.25);
          if (a.got >= a.q.gates.length) { this.prevX = x; this.end(true); return; }
        }
        this.prevX = x;
      }
      if (a.t <= 0) {
        // a combo still rolling at the buzzer may still win the clinic: wait for it (up to 8 s)
        if (a.q.goal && g.combo.active && a.t > -8) { this.hud(); return; }
        if (a.q.goal && g.combo.active) g.combo.bank();
        if (this.active) this.end(false);
        return;
      }
      this.hud();
    }
  }
  end(won) {
    const a = this.active, g = this.g; if (!a) return;
    this.active = null;
    const q = a.q, st = this.s[q.id], T = TALK[q.id];
    for (const id in this.lsets || {}) for (const l of this.lsets[id]) l.s.visible = false;
    for (const gt of this.gates || []) gt.grp.visible = false;
    g.hud.challenge(false);
    g.audio.playTrack(g.districtTrack());
    const info = { left: Math.max(0, a.t), got: a.got, list: a.list, best: a.best, goal: q.goal };
    if (won) {
      const first = !st.done;
      st.done = true;
      if (q.letters || q.gates) st.best = Math.max(st.best ?? 0, info.left);
      else if (q.goal) st.best = Math.max(st.best ?? 0, a.best);
      g.entities.cheer(g.player.pos, 40, 3.5); g.celebrate(); g.audio.bigCollect?.(); g.fx.ring?.(g.player.pos.clone().add(V3(0, 0.5, 0)), 0xffd23f, 5);
      const say = (then) => first ? g.film.win({ id: q.id, name: q.name, lines: [...T.win(info), ...T.first], prize: q.reward.piece, prizeName: q.reward.pieceName }, then) : g.dialog(T.win(info), then);
      say(() => {
        if (first) {
          g.boltCount += q.reward.bolts; g.playground.give(q.reward.piece);
          g.hud.toast(`${q.name} cleared! +${q.reward.bolts} bolts and a ${q.reward.pieceName} for the Playground`, 'good');
          if (this.cleared === SESSIONS.length) g.hud.toast(`All ${SESSIONS.length} rivals beaten. Scrap City and the whole coast respect you.`, 'good');
          else if (!q.district && SESSIONS.filter((x) => !x.district).every((x) => this.s[x.id].done)) g.hud.toast('Every city rival beaten. Word is there are more out past the tunnels.', 'good');
        }
        g.save();
      });
    } else {
      const was = this.bend(q); st.fails = (st.fails || 0) + (st.done ? 0 : 1); const now = this.rules(q); g.dialog([...T.lose(info), ...(this.bend(q) > was ? [[q.who, KIND[st.fails % KIND.length].replace('{what}', q.goal ? `${now.goal.toLocaleString()} will do` : `${now.time} seconds`)]] : [])], () => g.save());
    }
  }
  // Pause → City Goals
  render() {
    const el = document.querySelector('#sessList'); if (!el) return;
    el.innerHTML = SESSIONS.map((q) => {
      const s = this.s[q.id];
      const best = s.best == null ? '' : q.letters || q.gates ? ` · best ${s.best.toFixed(1)}s left` : q.goal ? ` · best ${Math.round(s.best).toLocaleString()}` : '';
      return `<li class="${s.done ? 'done' : ''}"><i>${s.done ? '✔' : ''}</i><span>${q.who}: ${q.name} <small>(${q.area}${best})</small></span><b>${q.reward.bolts}</b></li>`;
    }).join('');
    document.querySelector('#sessCount').textContent = `${this.cleared}/${SESSIONS.length}`;
  }
}
