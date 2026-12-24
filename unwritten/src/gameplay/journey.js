// The shape of a first visit: three acts and a road out, each a few plain steps, read straight from what has actually
// happened in the world (nothing here moves the story on by itself, except the ending). A thread line at
// the top left says what to do next; a hint comes up under it if a step takes a while; the act's name
// is shown when a new one begins. Alongside them: "Things to try", one for each of the game's systems,
// and short tips the first time something new is in front of him. Saved in localStorage.
//
//   I · Waking       out of the Bright Door, up to the Clay Shelf, down to the Listening Hollow and Oru
//   II · Belonging   their names, something the Hollow will remember him for, his spire name sung
//   III · The Last Line   the Edge, what is past the last line, telling Oru, and walking with them to the
//                    Mouth, where they sing out over it (the ending: encounter.js tellOru / finale)
//   IV · The Way Down   after the ending (or before, if he wanders): out through the Low Gate, Kolu's
//                    song-stones on the road, to the head of the Makers' stair above Ahn-Meru (way.js)

import { KEEPS } from './keeps.js';
import { lineZ } from '../drafts/drafts.js';

const STORE = 'unwritten.journey', TIPS_KEY = 'unwritten.tips';
const PEOPLE = ['oru', 'brann', 'hann', 'darra', 'umu'];
const visited = (g, id) => g.menu.journal.visited.has(id);
const lore = (g) => (g.village ? g.village.lore : null);
const named = (g) => { const L = lore(g); return !!L && L.stage === 'named'; };
const namesKnown = (g) => { const L = lore(g); return L ? PEOPLE.filter((id) => L.names[id]).length : 0; };
const flag = (g, k) => !!g.player.progress.flags[k];

/** The acts. test(g): done yet? hint: shown under the step after a while. */
export const ACTS = [
  {
    id: 'waking', n: 'I', title: 'Waking', sub: 'out of the Bright Door, without a sound',
    steps: [
      { id: 'door', text: 'Find your way out of the Waking Chamber', hint: 'The door is shut, but there is a clear stone in the middle of it. Go up to it: it is listening for your arm.', test: (g) => flag(g, 'doorOpen') },
      { id: 'out', text: 'Follow the passage out', hint: 'Over the fallen beam, and on down to the terrace.', test: (g) => visited(g, 'terrace') || visited(g, 'basin') || visited(g, 'shelf') },
      { id: 'shelf', text: 'Visit the Clay Shelf, where the smoke rises', hint: 'East of the terrace: two dwellings in the bank, a kiln, a frame of chimes.', test: (g) => visited(g, 'shelf') || named(g) },
      { id: 'oru', text: 'Go down to the Listening Hollow and meet Oru', hint: 'Down the valley, west of the basin: the tall spire. Come close slowly, with the light-arm lowered.', test: named },
    ],
  },
  {
    id: 'belonging', n: 'II', title: 'Belonging', sub: 'a name with no note in it',
    steps: [
      { id: 'names', text: 'Learn three of their names', hint: 'Walk up to any of them and listen. Ask about their name: touch your chest, then turn your palm to them.', test: (g) => namesKnown(g) >= 3, count: (g) => `${Math.min(3, namesKnown(g))} / 3` },
      { id: 'deeds', text: 'Do something the Hollow will remember you for', hint: 'Answer the water at Liri’s stones, raise one of Hiv’s fallen stones, climb the Chimneys, hear the Makers’ echoes…', test: (g) => { const L = lore(g); return !!L && L.deeds.length >= 2; }, count: (g) => { const L = lore(g); return `${Math.min(2, L ? L.deeds.length : 0)} / 2`; } },
      { id: 'sung', text: 'Ask Oru what the spire keeps of you', hint: 'Listen to Oru, and ask about the notes waiting in your name.', test: (g) => { const L = lore(g); return !!L && L.sung >= 1; } },
    ],
  },
  {
    id: 'line', n: 'III', title: 'The Last Line', sub: 'where the land stops listening',
    steps: [
      { id: 'edge', text: 'Walk to the Edge of the land', hint: 'North, past the dais, under the Arch they call the Mouth.', test: (g) => flag(g, 'sawMonument') },
      { id: 'drafts', text: 'Step past the last line and face what is there', hint: 'Beyond the Arch the ground goes bare, like an unused page. Something there wakes when you cross.', test: (g) => !!(g.drafts && (g.drafts.seen.has('woke') || g.drafts.seen.has('struck') || g.drafts.seen.has('hatcher'))) },
      { id: 'tell', text: 'Go back and tell Oru what you found', hint: 'Find Oru and listen: there is something new to say.', test: (g) => flag(g, 'toldOru') },
      { id: 'sing', text: 'Walk with them to the Mouth', hint: 'They are all going to the Arch. Stand with them there.', test: (g) => flag(g, 'finale') },
    ],
  },
  {
    id: 'way', n: 'IV', title: 'The Way Down', sub: 'where Kolu went each spring',
    steps: [
      { id: 'gate', text: 'Find where the river used to leave the valley', hint: 'East, past Liri’s stones: follow the old dry bed out through the valley wall.', test: (g) => flag(g, 'lowGate') },
      { id: 'kolu', text: 'Find the song-stones Kolu set on the road down', hint: 'Small fired stones beside the road, one on each stretch of it. Touch them.', test: (g) => flag(g, 'koluStones'), count: (g) => `${g.way ? g.way.count : 0} / 3` },
      { id: 'down', text: 'Follow Kolu’s Way to the head of the stair', hint: 'Down the shelves, all the way to the end of the valley.', test: (g) => flag(g, 'wayDown') },
      { id: 'fire', text: 'Rest at the fire at the foot of the stair', hint: 'All the way down the Makers’ stair. Kolu rested there every spring: touch his song-stone by the ring of kiln brick.', test: (g) => flag(g, 'koluFire') },
      { id: 'meru', text: 'Go on down into Ahn-Meru', hint: 'Past the fire, by the Round and the cleft in the rock. The Second Stratum: it is very quiet.', test: (g) => flag(g, 'meruReached') },
      { id: 'dome', text: 'Find somewhere to rest in Ahn-Meru', hint: 'One of the domes still has a fire laid in it, as if someone had meant to be back by dark.', test: (g) => flag(g, 'brannKiln') },
      { id: 'pits', text: 'Take the road out to the Clay Pits', hint: 'East, down through the lower hollow, to where the Makers dug.', test: (g) => flag(g, 'pitsReached') },
    ],
  },
  {
    id: 'low', n: 'V', title: 'The Low Country', sub: 'where the roads go on', card: false,      // (low/index.js shows its card, when he comes out onto the land)
    steps: [
      { id: 'lowroad', text: 'Go on, past the pits', hint: 'Round the Makers\u2019 clay pit and out at the far side. The road goes further.', test: (g) => flag(g, 'lowReached') },
      { id: 'lowroof', text: 'Follow the road to the roof over the crossing', hint: 'You can see it from where the road comes out: something takes the sun on top of it.', test: (g) => flag(g, 'lowHouse') },
      { id: 'lowends', text: 'See what the roads go to', hint: 'The floor under the roof is a picture of the country. A tall post stands by each road; strike it as you come to it.', test: (g) => LOW_ENDS.every((f) => flag(g, f)), count: (g) => `${LOW_ENDS.filter((f) => flag(g, f)).length} / ${LOW_ENDS.length}` },
      { id: 'lowsit', text: 'Go back to the roof, and sit down', hint: 'Stand on the floor a while first, and let it show you. Then rest by the hearth.', test: (g) => flag(g, 'lowClosed') },
      { id: 'lowhome', text: 'Take it home', hint: 'You carry something from each place. Strike a post that is awake, and go home by it. Oru, Hann, Brann and Darra would each know one of them.', test: (g) => KEEPS.every((K) => flag(g, K.heard)), count: (g) => `${KEEPS.filter((K) => flag(g, K.heard)).length} / ${KEEPS.length}` },
    ],
  },
];
const LOW_ENDS = ['lowRows', 'lowTown', 'lowKiln', 'lowBlank'];

/** One for each thing the game can do: the journal lists them, ticked as they happen. */
export const TRY = [
  { id: 'climb', text: 'Climb a ledge', how: 'jump at a wall about your height', test: (g) => flag(g, 'climbed') },
  { id: 'wave', text: 'Become a wave of light', how: { keyboard: 'R', gamepad: '◀', touch: 'Wave' }, test: (g) => flag(g, 'wave') },
  { id: 'mason', text: 'Reach into the memory on the dais', how: 'the Dais of Memory, north of the stream', test: (g) => g.player.progress.memories.includes('mason') },
  { id: 'stele', text: 'Break the loose stele with the Mason’s Arm', how: 'west of the stream, while the arm remembers', test: (g) => flag(g, 'steleMason') },
  { id: 'ray', text: 'Raise the ray arm and fire it', how: { keyboard: 'hold the right mouse button, then the left', gamepad: 'hold LT, then RT', touch: 'Ray, then Fire' }, test: (g) => flag(g, 'ray') },
  { id: 'chimes', text: 'Ring Umu’s chimes', how: 'at the Clay Shelf', test: (g) => flag(g, 'chimes') },
  { id: 'kneel', text: 'Greet them the Ouren way', how: 'kneel, when you first meet them', test: (g) => { const L = lore(g); return !!L && L.deeds.includes('greeting'); } },
  { id: 'spire', text: 'Kneel and listen at the spire', how: 'in the Hollow, once they have named you', test: (g) => { const L = lore(g); return !!L && (L.quiet || 0) > 0; } },
  { id: 'water', text: 'Answer the water at Liri’s stones', how: 'the east pool: kneel at the listening stone, then hop the phrase back', test: (g) => flag(g, 'answeredWater') },
  { id: 'stone', text: 'Raise one of Hiv’s fallen stones', how: 'four lie around the valley', test: (g) => !!(g.stones && g.stones.count > 0) },
  { id: 'seat', text: 'Climb the Chimneys to Hiv’s Seat', how: 'north-west, pillar by pillar', test: (g) => flag(g, 'hivSeat') },
  { id: 'echo', text: 'Hear an echo of the Makers', how: 'faint figures, where they once stood', test: (g) => !!(g.echoes && g.echoes.found.size) },
  { id: 'read', text: 'Read the Makers’ writing', how: 'cut into stones around the valley', test: (g) => !!(g.traces && g.traces.read.size) },
  { id: 'sherd', text: 'Find a sherd of a listening jar', how: 'where the old rows stood', test: (g) => !!(g.sherds && g.sherds.count) },
  { id: 'day', text: 'Watch one of their days unfold', how: 'stay near one of them while they are busy with something of their own', test: (g) => !!(g.village && g.village.stories && g.village.stories.count) },
  { id: 'night', text: 'Stay up for the night gathering', how: 'their day turns every eight minutes; after the evening song, they sit by the hearth', test: (g) => flag(g, 'night') },
  { id: 'life', text: 'Notice a small life', how: 'the moths, the little rows in the broken pots', test: (g) => !!(g.lives && g.lives.seen.size) },
  { id: 'write', text: 'Write a line of your own', how: { keyboard: 'past the Mouth: T, look, then strike', gamepad: 'past the Mouth: d-pad down, look, then strike', touch: 'past the Mouth: Write, look, then Lay' }, test: (g) => flag(g, 'wrote') },
  { id: 'bind', text: 'Hold a Draft in your line', how: 'write a line through one', test: (g) => flag(g, 'bound') },
  { id: 'finish', text: 'Finish a Draft', how: 'after the song: write through one your line already holds', test: (g) => flag(g, 'finishedDraft') },
  { id: 'sitter', text: 'Undo the Sitter', how: 'on the model\'s stand, at the east end past the last line', test: (g) => flag(g, 'sitterFelled') },
  { id: 'pose', text: 'Hold a pose for the Drafts', how: { keyboard: 'once you know how: hold E past the line', gamepad: 'once you know how: hold Y past the line', touch: 'once you know how: hold Reach past the line' }, test: (g) => flag(g, 'drawn') },
  { id: 'plumb', text: 'Throw the plumb, and call it back', how: { keyboard: 'V, once you have found it', gamepad: 'RB, once you have found it', touch: 'Plumb, once you have found it' }, test: (g) => !!(g.plumb && g.plumb.caught) },
  { id: 'hod', text: 'Get up on the hill that walks', how: 'the Low Country, north of the road to the kiln', test: (g) => flag(g, 'hodUp') },
  { id: 'post', text: 'Travel by a sounding post', how: 'strike the post by a road, once two of them are awake', test: (g) => flag(g, 'lowPost') },
  { id: 'striker', text: 'Bring the Striker to a stop', how: 'on the ground at the foot of the Makers\u2019 stair', test: (g) => flag(g, 'strikerSettled') },
  { id: 'setter', text: 'Let the Setter settle', how: 'among the rows in Ahn-Meru', test: (g) => flag(g, 'meruSettled') },
  { id: 'mill', text: 'Run the pug-mill down', how: 'on the floor of the Clay Pits', test: (g) => flag(g, 'pitsPugged') },
  { id: 'glass', text: 'Look at the glass in the opened row', how: 'down Kolu’s Way, on the lowest shelf', test: (g) => flag(g, 'sawOpenedRow') },
  { id: 'draft', text: 'Tear a Draft', how: 'strike one, or fire on it, past the last line', test: (g) => !!(g.drafts && (g.drafts.seen.has('struck') || g.drafts.seen.has('felled'))) },
];

/** The first time something new is in front of him: a short how-to card. when(g) → true to show it. */
const TIPS = [
  { id: 'listen', when: (g) => named(g) && !g.encounters.script, delay: 6, text: { keyboard: 'Walk up to any of them and press E to listen. Answer with 1–4.', gamepad: 'Walk up to any of them and press Y to listen. Answer with the face buttons.', touch: 'Walk up to any of them and tap Reach to listen. Tap an answer.' } },
  { id: 'journal', when: (g) => g.journalNew && g.started && g.journey.playT > 50, delay: 2, text: { keyboard: 'Tab opens the journal: names, places, their days, the small lives.', gamepad: '☰ then Journal: names, places, their days.', touch: 'The ▤ button (top right) opens the journal.' } },
  { id: 'finish', when: (g) => flag(g, 'finale') && flag(g, 'bound') && !flag(g, 'finishedDraft') && !g.cine && g.drafts && g.drafts.list.some((s) => s.mode === 'bound' && s.dist < 12), text: 'Since the song, your line holds them differently. Write through the held one again.' },
  { id: 'mason', when: (g) => g.player.isActive('masons-arm'), text: { keyboard: 'Your arm remembers. Strike (click or J) the loose stele west of the stream before it forgets.', gamepad: 'Your arm remembers. Strike (X) the loose stele west of the stream before it forgets.', touch: 'Your arm remembers. Strike the loose stele west of the stream before it forgets.' } },
  { id: 'line', when: (g) => { const c = g.controller.pos; return c.z < lineZ(c.x) + 7 && Math.abs(c.x) < 40; }, text: 'Past the last line the Drafts wake. Strike them, or keep back and use the arm.' },
  { id: 'ladder', when: (g) => !!(g.writing && g.writing.learned && g.sherds && !g.sherds.found.has('high')) && Math.hypot(g.controller.pos.x + 12.5, g.controller.pos.z + 45.5) < 7 && g.controller.pos.y < 6.5, text: 'Something glints up there, too high to climb. Raise the writing hand and look up: the line climbs with your eye.' },
  { id: 'hodjoint', when: (g) => { const H = g.low && g.low.hod; return !!(H && H.on && flag(g, 'plumb') && !flag(g, 'hodKnelt') && H.d < 45 && H.mode === 'walk'); }, delay: 14, text: { keyboard: 'Its joints light up as it lifts each leg. Hold Z to keep your eyes on it, and throw (V) while one is lit.', gamepad: 'Its joints light up as it lifts each leg. Hold LT to keep your eyes on it, and throw (RB) while one is lit.', touch: 'Its joints light up as it lifts each leg. Hold Focus to keep your eyes on it, and throw (Plumb) while one is lit.' } },
  { id: 'hodpin', when: (g) => { const H = g.low && g.low.hod; return !!(H && H.on && H.rider.aboard && H.out < 1 && H.pins.every((p) => p.hp === 3)); }, delay: 14, text: 'The pins that hold the bed down can be broken out. A heavy blow does it quickest.' },
  { id: 'hurt', when: (g) => g.player.health.current < g.player.health.max * 0.6, text: (g) => (g.controller.pos.x > 60 ? 'You are coming apart. Get clear of it for a moment: a fire you have rested at will make you whole.' : 'You are coming apart. Step back onto written ground: the Ouren will mend you if you stand near them.') },
  { id: 'softer', when: (g) => !!(g.journey && g.journey.near3 && g.config.combat.harm === 'full' && !g.cine), delay: 4, text: 'If a fight is more than you want: Pause, Settings, Blows he takes. Softer, or Light. Nothing else changes, and you can put it back.' },
  { id: 'story', when: (g) => { const S = g.village && g.village.stories; return !!(S && !S.finale && S.cur && S.cur.some((o) => { const p = g.village.person(o.B.lead); return o.st.day < S.day && p && p.ready && !p.inside && dist(g, p) < 14 && p.task && p.task.act.story; })); }, text: 'They are in the middle of something of their own. Stay a while, and watch.' },
];
const dist = (g, p) => Math.hypot(p.pos.x - g.controller.pos.x, p.pos.z - g.controller.pos.z);

export class Journey {
  constructor(game) {
    this.g = game;
    let s = null; try { s = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { /* none */ }
    this.done = new Set((s && s.done) || []); this.tried = new Set((s && s.tried) || []);
    this.playT = (s && s.playT) || 0; if (this.done.has('out')) this.done.add('door');
    this.times = (s && s.times) || {}; this.falls = (s && s.falls) || 0;      // for the playtest notes
    // three times undone in about the same place, without long between: he is offered the gentler setting (TIPS softer)
    this._undone = []; game.player.on('collapse', () => { this.falls++; this.save(); const c = game.controller.pos, U = this._undone = [...this._undone.filter((u) => this.playT - u.t < 1500 && Math.hypot(u.x - c.x, u.z - c.z) < 45), { x: c.x, z: c.z, t: this.playT }]; this.near3 = this.near3 || U.length >= 3; });
    try { this.tips = new Set(JSON.parse(localStorage.getItem(TIPS_KEY) || '[]')); } catch (e) { this.tips = new Set(); }
    this.cur = null; this.curAct = -1; this.stepT = 0; this.pollT = 0; this.tipT = 8; this._tipWait = {};
    this.off = false;                 // the sandbox has no story to follow
  }

  save() { try { localStorage.setItem(STORE, JSON.stringify({ done: [...this.done], tried: [...this.tried], playT: Math.round(this.playT), times: this.times, falls: this.falls })); } catch (e) { /* */ } }

  /** Where the story is: { act index, step } (step null once it is all done). */
  where() {
    for (let i = 0; i < ACTS.length; i++) {
      const s = ACTS[i].steps.find((x) => !this.done.has(x.id));
      if (s) return { i, step: s };
    }
    return { i: ACTS.length - 1, step: null };
  }
  get finished() { return this.done.has('sing'); }
  /** Act II done: Oru is ready to hear about the line. */
  get readyToTell() { return ['names', 'deeds', 'sung', 'edge', 'drafts'].every((id) => this.done.has(id)) && !this.done.has('tell'); }

  update(dt) {
    const g = this.g, hud = g.hud;
    if (!g.started || g.paused) return;
    this.playT += dt; this.stepT += dt;
    if ((this.pollT -= dt) > 0) return;
    this.pollT = 0.5;
    let changed = false;
    // steps: any act's steps can be done early, out of order
    for (const A of ACTS) for (const s of A.steps) {
      if (this.done.has(s.id) || !s.test(g)) continue;
      this.done.add(s.id); changed = true; this.times[s.id] = Math.round(this.playT);
      if (!this.off) hud.notice(`${A.n} · ${A.title}`, s.text, 'done', '#f2c56b', 5);
    }
    for (const t of TRY) if (!this.tried.has(t.id) && t.test(g)) { this.tried.add(t.id); this.times['try:' + t.id] = Math.round(this.playT); changed = true; g.journalNew = true; }
    if (changed) this.save();
    const W = this.where();
    if (!W.step && !this.off && !g.cine && !this.done.has('all')) {     // the last of it: said once
      this.done.add('all'); this.save(); setTimeout(() => hud.actCard('\u00b7', 'Written', 'as far as the roads go, and home again'), 2600);
      setTimeout(() => hud.toast('The roads are open', '<i>Everything you were asked to do is done. The Ouren will go on with their days, and the posts will take you anywhere you have been.</i>', 8), 9000);
    }
    if (W.i !== this.curAct && !g.cine) {      // (an act that begins while the ending plays has its card after it)
      const first = this.curAct < 0;
      this.curAct = W.i;
      if (!this.off && !g.cine && ACTS[W.i].card !== false && (!first || W.i === 0 && !this.done.size)) setTimeout(() => hud.actCard(ACTS[W.i].n, ACTS[W.i].title, ACTS[W.i].sub), first ? 3800 : 1600);
    }
    if (W.step !== this.cur) { this.cur = W.step; this.stepT = 0; }
    if (this.off || g.cine) { hud.setThread(null); return; }
    const S = W.step;
    hud.setThread(S ? { act: `${ACTS[W.i].n} · ${ACTS[W.i].title}`, text: S.text, count: S.count ? S.count(g) : '', hint: this.stepT > 75 ? S.hint : '' } : null);
    this.tipCheck(0.5);
  }

  /** Show a how-to the first time its moment comes (one at a time, a while apart). */
  tipCheck(dt) {
    const g = this.g; this.tipT -= dt;
    if (this.tipT > 0 || g.encounters && g.encounters.script) return;
    for (const T of TIPS) {
      if (this.tips.has(T.id)) continue;
      let on = false; try { on = T.when(g); } catch (e) { on = false; }
      if (!on) { this._tipWait[T.id] = 0; continue; }
      this._tipWait[T.id] = (this._tipWait[T.id] || 0) + 0.5;
      if (this._tipWait[T.id] < (T.delay || 0)) continue;
      this.tips.add(T.id); try { localStorage.setItem(TIPS_KEY, JSON.stringify([...this.tips])); } catch (e) { /* */ }
      const d = g.input.lastDevice, text = typeof T.text === 'function' ? T.text(g) : typeof T.text === 'string' ? T.text : (T.text[d] || T.text.keyboard);
      g.hud.tip(text);
      this.tipT = 14; return;
    }
  }

  /** The journal's page: the three acts, and the things to try. */
  page(device) {
    const W = this.where(), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    let h = '<p class="jn-more">A first visit to the First Stratum, in three parts, and a road out of it. Everything else is there to be found along the way, or not at all.</p>';
    ACTS.forEach((A, i) => {
      const open = i <= W.i || A.steps.some((s) => this.done.has(s.id));
      h += `<div class="jn-sec uw-label">${A.n} · ${esc(A.title)}${open ? '' : ' · later'}</div><ul class="jn-mem jn-way">`;
      for (const s of A.steps) {
        const d = this.done.has(s.id), now = s === W.step;
        h += `<li class="${d ? 'done' : now ? 'now' : ''}">${open || d ? esc(s.text) : '…'}${now && s.hint ? `<small>${esc(s.hint)}</small>` : ''}</li>`;
      }
      h += '</ul>';
    });
    if (this.finished) h += `<p class="jn-more">${this.done.has('down') ? 'The First Stratum is written, and the road goes on out of it.' : 'The First Stratum is written. The rest of it is still yours to walk.'}</p>`;
    h += `<div class="jn-sec uw-label">Things to try · ${this.tried.size} of ${TRY.length}</div><ul class="jn-mem jn-way">`;
    for (const t of TRY) { const how = typeof t.how === 'string' ? t.how : (t.how[device] || t.how.keyboard); h += `<li class="${this.tried.has(t.id) ? 'done' : ''}">${esc(t.text)}<small>${esc(how)}</small></li>`; }
    return h + '</ul>';
  }

  /** Plain text for a tester to send back: when each step was reached, what was tried, how it ran. */
  report() {
    const g = this.g, L = lore(g), mm = (t) => (t === undefined ? '  \u2014  ' : `${String(Math.floor(t / 60)).padStart(2, ' ')}:${String(t % 60).padStart(2, '0')}`);
    const out = [`THE UNWRITTEN \u00b7 Genesis Build 001 \u00b7 playtest notes`, `${new Date().toISOString().slice(0, 16).replace('T', ' ')} \u00b7 ${g.input.lastDevice} \u00b7 ${g.mobile ? 'phone/tablet' : 'desktop'} \u00b7 detail ${g.config.render.quality} \u00b7 ~${Math.round(1000 / g.frameMs)} fps now`, `Played ${mm(Math.round(this.playT))} \u00b7 came apart ${this.falls} time${this.falls === 1 ? '' : 's'}`, ''];
    for (const A of ACTS) { out.push(`${A.n} \u00b7 ${A.title}`); for (const s of A.steps) out.push(`  ${mm(this.times[s.id])}  ${this.done.has(s.id) ? '\u2713' : ' '} ${s.text}`); }
    out.push('', `Things tried: ${this.tried.size} of ${TRY.length}`);
    for (const t of TRY) out.push(`  ${mm(this.times['try:' + t.id])}  ${this.tried.has(t.id) ? '\u2713' : ' '} ${t.text}`);
    if (L) out.push('', `Names: ${PEOPLE.filter((id) => L.names[id]).join(', ') || 'none'} \u00b7 deeds: ${L.deeds.join(', ') || 'none'} \u00b7 notes sung: ${L.sung || 0}`);
    out.push(`Their days seen: ${g.village && g.village.stories ? g.village.stories.count : 0} \u00b7 small lives noted: ${g.lives ? g.lives.seen.size : 0} \u00b7 Drafts noted: ${g.drafts ? g.drafts.seen.size : 0}`);
    return out.join('\n');
  }

  forget() { this.done.clear(); this.tried.clear(); this.playT = 0; this.tips.clear(); this.curAct = -1; this.cur = null; this.save(); try { localStorage.removeItem(TIPS_KEY); } catch (e) { /* */ } }
}
