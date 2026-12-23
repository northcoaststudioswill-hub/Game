// The regional mystery + discoveries + per-player objectives.
// Clues found independently by either player combine into shared progress.
import * as THREE from 'three';
import { DISCOVERIES } from '../world/layout.js';
import { ITEMS } from '../data/items.js';
import { createProp } from '../gen/props.js';
import { M, glowM } from '../render/materials.js';
import { part, group, cyl, torus, sphere } from '../gen/geo.js';
import { dist } from '../core/util.js';

export const CLUES = {
  tablet: { name: 'The Meadow Tablet', text: 'Concentric rings – a map of buried energy – and a wave pattern like a tuning fork.' },
  mural: { name: 'The Grotto Mural', text: 'Figures carry a glowing lens into a mountain gate. The gate is drawn with six notes.' },
  resonance: { name: 'The Fountain Hum', text: 'Near the plaza fountain the Glasshorn\'s horns sing – the same six notes.' },
};
export const STAGES = ['Arrival', 'New neighbours', 'Wheels', 'The hum beneath the hills', 'The Sealed Gate', 'The network wakes', 'Three notes', 'The singing spires', 'The Aerie', 'Windsong', 'The Tidebell', 'Bellsong'];
export class Story {
  constructor(game) {
    this.game = game;
    for (const d of DISCOVERIES) {
      if (d.kind === 'landmark') continue;
      game.interactions.add({ id: 'disc_' + d.id, pos: () => (this.visible(d) ? { x: d.x, y: game.world.height(d.x, d.z), z: d.z } : null), r: d.kind === 'mineral' ? 4 : 3, prio: 0.6,
        label: (p) => this.discLabel(d, p), act: (p) => this.discover(d, p) });
    }
    game.bus.on('vehicleBought', () => { this.st.flags.ownCar = true; });
    game.bus.on('researchDone', (id) => { if (id === 'calibrate') this.advance(4); if (id === 'cartography') this.game.banner(null, 'Network Cartography', 'Faint signals pulse beyond the mountains – more nodes are waking. (The story continues in future regions.)'); });
    game.bus.on('enter', ({ id }) => { if (id === 'home') this.st.flags.seenHome = true; }); // no nudge: the glowing envelope speaks for itself
    game.bus.on('contractDone', () => { if (this.st.contracts.completed >= 2) this.st.flags.raceUnlocked = this.st.flags.raceUnlocked || this.st.flags.metDash; });
    const home = game.interiors.get('home');
    // a glowing envelope floats over Marguerite's cabinet until it's read, so it can't be missed
    const env = this.envelope = group(home.root, { p: [0.5, 2.45, -4.55], s: 1.45 });
    part(env, new THREE.BoxGeometry(0.7, 0.5, 0.03), M('porcelain', 'teal'), { p: [0, 0, -0.03] });
    part(env, new THREE.BoxGeometry(0.62, 0.42, 0.04), M('emissive', 'ivory', 'letterPaper'));
    const flap = new THREE.Shape(); flap.moveTo(-0.31, 0.21); flap.lineTo(0.31, 0.21); flap.lineTo(0, -0.04); flap.closePath();
    part(env, new THREE.ShapeGeometry(flap), M('porcelain', 'mustard'), { p: [0, 0, 0.025] });
    part(env, cyl(0.06, 0.06, 0.03, 14), M('metal', 'terracotta'), { p: [0, -0.02, 0.04], r: [Math.PI / 2, 0, 0] });
    this.envHalo = part(env, torus(0.5, 0.025, 6, 40), glowM('mustard', 'letter'), { cast: false });
    this.envHalo2 = part(env, torus(0.36, 0.018, 6, 32), glowM('butter', 'letter'), { cast: false, r: [0, Math.PI / 2, 0] });
    game.interactions.add({ id: 'letter', loc: 'home', pos: home.spot('desk'), r: 2.2, label: () => (this.st.flags.readLetter ? 'Re-read Marguerite\'s letter' : 'Read Aunt Marguerite\'s letter'), act: (p) => this.letter(p) });
    game.interactions.add({ id: 'ilse_finds', loc: 'museum', pos: () => game.interiors.get('museum').spot('desk'), r: 2.4, label: (p) => (this.showable(p).length ? 'Show your finds to the archive' : 'Archive desk'), act: (p) => this.showFinds(p) });
    this.landmarkT = 0;
  }
  get st() { return this.game.state; }
  load() {
    if (this.st.flags.gateOpen) this.openGate(true);
    if (this.st.discovered.grotto) this.grottoEntrance();
    if (this.st.story >= 5) this.awaken(true);
    // the old onboarding chapters (meet the mayor, ride the scooter) are gone: a save part-way through them simply picks up the mystery
    if (this.st.story === 1 || this.st.story === 2) this.st.story = 3;
  }
  intro() {
    const g = this.game;
    g.banner(null, 'Welcome to Wildborough', 'You\'ve inherited Brightwater House. It needs… love.');
    this.st.flags.raceUnlocked = false;
  }
  advance(stage, p) {
    if (this.st.story >= stage) return;
    this.st.story = stage;
    this.game.bus.emit('chapter', { stage, name: STAGES[stage] });
    this.game.banner(null, STAGES[stage], 'New leads in your Journal.');
    this.game.audio.sfx('fanfare');
    this.game.log(`${STAGES[stage]}.`);
  }
  letter(p) {
    this.st.flags.readLetter = true;
    this.game.dialogue.say(p, 'Marguerite Vale (letter)', [
      'My dears – if you\'re reading this, Brightwater is yours. Don\'t let Hollis talk you into selling.',
      'The valley hums. Beneath the hills runs something old: rings of stone and light that the Glasshorns sing to.',
      'Ilse Marrow at the Archive understands more than she admits. Agnes knows the mountain. Oona will fix whatever you break.',
      'Build something here. Let the creatures in. And when the fountain hums – follow it north.  – M.',
    ], () => this.advance(3, p)); // the letter is one way into the mystery; any clue, the glowstone or Ilse are others
  }
  /** Called by dialogue when a player talks to someone. */
  onTalk(p, npcId) {
    const f = this.st.flags;
    if (this.game.chapter3 && this.game.chapter3.onTalk(p, npcId)) return true;
    if (npcId === 'hollis') f.metMayor = true;
    if (npcId === 'ilse') f.metIlse = true;
    if (npcId === 'dash') { f.metDash = true; f.raceUnlocked = true; }
    if (npcId === 'sable') f.metSable = true;
    if (npcId === 'ilse' && this.st.story < 3) this.advance(3, p); // she knows about the hum: talking to her opens the mystery
    if (npcId === 'ilse' && this.st.story === 6) { this.advance(7, p); this.game.toast(null, '🗼 Three spires to wake: the western meadow, the south beach and the north cliffs.', 'big'); }
  }
  visible(d) { if (d.hidden && !this.st.discovered[d.id]) return false; if (d.kind === 'creature') return false; if (this.st.discovered[d.id] && d.kind !== 'mineral') return false; return true; }
  discLabel(d, p) {
    if (d.kind === 'mineral') return this.st.discovered[d.id] && p.hasItem(d.item) ? null : this.st.discovered[d.id] ? 'Chip another Glowstone sample' : `Inspect the ${d.name}`;
    if (d.id === 'grotto') return null;
    return `Inspect the ${d.name}`;
  }
  discover(d, p) {
    const g = this.game, st = this.st;
    const first = !st.discovered[d.id];
    if (d.kind === 'mineral' && !first) { if (st.flags.chipDay === st.day) { g.toast(p, 'The vein needs time to regrow. Try tomorrow.'); return; } st.flags.chipDay = st.day; }
    if (first) st.discovered[d.id] = { by: p.slot, day: st.day };
    if (d.item) { p.give(d.item, 1); st.discoveredItems = st.discoveredItems || {}; st.discoveredItems[d.item] = true; }
    p.anim.play(d.kind === 'mineral' ? 'tool' : 'interact', 1.0);
    if (!first) { g.toast(p, `+1 ${ITEMS[d.item].name}`); return; }
    p.rec.journal.unshift({ day: st.day, text: `Discovered: ${d.name}. ${d.text}` }); p.rec.xp.explorer += 6;
    g.banner(p, `Discovered: ${d.name}`, d.text);
    g.audio.sfx('discover', p.pos);
    // Opportunity for the partner (management ↔ adventure link)
    const hint = { glowstone: 'Glowstone can be analysed at a Research Desk.', tablet: 'The rubbing could become a Geo-Scanner blueprint.', engine: 'Research could turn it into a vehicle turbo.', shell: 'Display it at home.', lantern_lamp: 'Display it at home.', cog: 'Display it at home.' }[d.id] || '';
    g.share(p, `${p.name} discovered the ${d.name}. ${hint}`);
    if (d.clue) this.clue(d.clue, p);
    if (d.id === 'glowstone' && st.story < 3) this.advance(3, p);
    g.bus.emit('discovered', { d, p });
  }
  clue(id, p) {
    const st = this.st;
    if (st.clues[id]) return;
    st.clues[id] = p.slot + 1;
    if (st.story < 3) this.advance(3, p); // stumbling on a clue first is a perfectly good way in
    this.game.banner(null, `Clue: ${CLUES[id].name}`, CLUES[id].text);
    p.rec.journal.unshift({ day: st.day, text: `Clue – ${CLUES[id].name}: ${CLUES[id].text}` });
    this.game.log(`${p.name} found a clue: ${CLUES[id].name}.`, p);
    const n = Object.keys(st.clues).length;
    if (n >= 3) { st.flags.cluesReady = true; this.game.toast(null, '🧩 All three clues found! Research “Tuner Calibration” at the workshop.', 'big'); }
    else this.game.toast(null, `🧩 Clues: ${n}/3`);
  }
  revealGrotto(p) {
    const g = this.game, d = DISCOVERIES.find((x) => x.id === 'grotto');
    if (this.st.discovered.grotto) return;
    this.st.discovered.grotto = { by: p.slot, day: this.st.day };
    g.banner(p, 'The Burrowlings dug something open!', d.text); g.share(p, `${p.name}'s Burrowling dug open a hidden grotto in the forest.`);
    this.grottoEntrance();
  }
  grottoEntrance() {
    const g = this.game, d = DISCOVERIES.find((x) => x.id === 'grotto'), y = g.world.height(d.x, d.z);
    const m = group(g.scene, { p: [d.x, y + 0.05, d.z] });
    part(m, cyl(1.6, 1.6, 0.1, 28), M('ink', '#1A1820'));
    part(m, torus(1.7, 0.35, 10, 28), M('stone', 'clay'), { r: [Math.PI / 2, 0, 0], s: [1, 1, 0.5] });
    g.interactions.add({ id: 'grotto_in', pos: { x: d.x, y, z: d.z }, r: 3, label: () => 'Climb down into the grotto', act: (p) => g.dungeon.enter(p, 'grotto') });
  }
  showable(p) { return ['glowstone', 'tablet_rubbing', 'prototype_engine', 'horn_shard', 'heart_lens'].filter((i) => p.hasItem(i) && !this.st.flags['shown_' + i]); }
  showFinds(p) {
    const g = this.game, items = this.showable(p);
    if (!items.length) { g.dialogue.say(p, 'Professor Ilse Marrow', [this.ilseHint()]); return; }
    for (const i of items) { this.st.flags['shown_' + i] = true; }
    g.addFunds(25 * items.length, 'Archive stipend');
    g.dialogue.say(p, 'Professor Ilse Marrow', items.map((i) => ({ glowstone: 'Glowstone! It resonates at a frequency I\'ve only read about. Analyse it – a Research Desk at your workshop would do.', tablet_rubbing: 'The tablet\'s rings… a map. And this wave is a tuning instruction. Keep this.', prototype_engine: 'An engine built around a glowstone coil. Oona will want to see this – after you research it.', horn_shard: 'A Glasshorn shard. Their horns are tuned by the network itself.', heart_lens: 'The Heart Lens. Install it at Brightwater – the Forge was built for it.' }[i])).concat([this.ilseHint()]));
  }
  ilseHint() {
    const st = this.st;
    if (!st.discovered.glowstone) return 'Start with the glowstone vein on the north cliffs, along the mountain road.';
    if (!st.flags.cluesReady) return 'Three things will tell us the Gate\'s frequency: the meadow tablet, something the Burrowlings guard, and the Glasshorns\' song.';
    if (!st.flags.calibrated) return 'You have everything. Calibrate the tuner at your research desk.';
    if (!st.flags.gateOpen) return 'The Sealed Gate is in the north ruins. Pulse it with the tuner.';
    if (st.story === 6) return 'You reached the island? Tell me everything – talk to me.';
    if (st.story === 7) return 'Three spires: the western meadow, the south beach, the north cliffs. One echoes, one wants its crystals back, one needs fire.';
    if (st.story === 8) return 'An island in the sky! You\'ll need a glider and that updraft north-west of the Town Hall.';
    return 'The network is waking. I\'ll be here, reading everything you bring me.';
  }
  openGate(silent) {
    const g = this.game, gate = g.world.dynamicProps.gate; this.st.flags.gateOpen = true;
    if (gate) { const door = gate.getObjectByName('door'); if (door) { if (silent) door.position.y = -6; else this.gateAnim = { door, t: 0 }; } }
    const col = g.world.col.all.find((c) => Math.abs(c.x + 132) < 1 && Math.abs(c.z + 198) < 1); if (col) col.enabled = false;
    g.interactions.add({ id: 'gate_in', pos: { x: -132, y: 36, z: -194 }, r: 4, label: () => 'Enter the Hollow Engine', act: (p) => g.dungeon.enter(p, 'dungeon') });
    if (!silent) { g.banner(null, 'The Sealed Gate opens', 'Six notes, and the stone remembers.'); g.audio.sfx('rumble'); g.log('The Sealed Gate in the north ruins opened.'); }
  }
  /** Finale: Heart Lens installed at Brightwater. */
  installLens(p) {
    const g = this.game, st = this.st;
    p.give('heart_lens', -1); st.flags.lens = true; st.property.built.forge = true; g.interiors.setModule('forge', true);
    this.advance(5, p); this.awaken(false);
    g.banner(null, 'The network wakes', 'The Heart Lens settles into the forge. Across the valley, old machines begin to glow.');
    g.addFunds(400, 'Archive grant'); st.reputation += 15;
    g.npcs.rememberAll('the fountain started running again thanks to Brightwater');
  }
  awaken(silent) {
    const g = this.game, f = g.world.dynamicProps.fountain;
    if (f) { const core = f.getObjectByName('core'); if (core) core.material = glowM('glow', 'ancient'); }
    this.st.flags.awake = true;
    // a Tidewalker waits at the pier for a ride to the island obelisk
    const tw = g.wildlife.list.find((c) => c.sid === 'tidewalker'); if (tw) { g.state.wildlife.friends[tw.id] = Math.max(3, g.state.wildlife.friends[tw.id] || 0); tw.zone = [30, 138, 4]; }
  }
  /** A short, personal next step for each player, based on where they are and what's open. */
  objective(p) { const s = this.pick(p); return s ? `<span class="obj-dot ${s[0]}"></span>${s[1]}` : ''; }
  /** World-space waypoint for the player's current objective (null when there's nothing to point at). */
  target(p) {
    const s = this.pick(p); return s && s[2] ? s[2] : null;
  }
  /** Making friends with a wild creature, a step at a time: what it eats, how to walk up, and where the nearest one actually is. null once you have one. */
  befriendStep(p, sid, name, where, home, food, get, shop) {
    const g = this.game, L = g.wildlife.list.filter((c) => c.sid === sid && c.visible && c.loc === 'world' && !c.injured && c.id !== 'calf'), q = g.partnerOf && g.partnerOf(p), d = (c) => dist(p.pos.x, p.pos.z, c.pos.x, c.pos.z), F = g.state.wildlife.friends || {}; if (L.some((c) => g.wildlife.isFriend(c))) return null;
    const has = (o) => o && food.some(([k]) => o.hasItem(k)), tried = L.filter((c) => F[c.id]).sort((a, b) => F[b.id] - F[a.id])[0], c = tried || L.sort((a, b) => d(a) - d(b))[0], at = c && d(c) < 90 ? [c.pos.x, c.pos.z] : home;
    if (!has(p) && !has(q)) return ['a', `Clue: ${name}s ${where} like ${food.map((f) => f[1]).join(' or ')}. ${get}`, shop];
    return ['a', tried ? `Clue: feed the same ${name} again (${F[tried.id]} of 3). Walk up slowly` : `Clue: offer ${has(p) ? '' : `${q.name}'s `}${(food.find(([k]) => (has(p) ? p : q).hasItem(k)) || food[0])[1]} to a ${name} ${where}. Walk up slowly: running scares them`, at];
  }
  burrowStep(p, W) {
    const g = this.game, st = g.state, shop = g.world.buildings.store.door, s = this.befriendStep(p, 'burrowling', 'Burrowling', 'in the east forest', [150, -50], [['berries', 'Glowberries'], ['glowmoss', 'Glowmoss']], 'Fennel sells some', [shop.x, shop.z]); if (s) return s;
    const mine = g.wildlife.list.find((c) => c.sid === 'burrowling' && g.wildlife.isFriend(c)), seen = Object.keys((st.wildlife.observed || {}).burrowling || {}).length;
    if (!st.flags.burrowKnow) return seen < 2 ? ['a', `Clue: point your Field Lens at Burrowlings to see what they get up to (${seen} of 2)`, mine ? [mine.pos.x, mine.pos.z] : [150, -50]] : ['a', st.research.active === 'burrow' ? 'Clue: Burrowling Habits is under way at the desk' : 'Clue: look up Burrowling Habits at the Research Desk', W];
    return mine && mine.following ? ['a', 'Clue: walk your Burrowling to the hollow ground at the east end of the forest', [176, -40]] : ['a', 'Clue: ask your Burrowling to come along', mine ? [mine.pos.x, mine.pos.z] : [150, -50]];
  }
  glassStep(p, PLAZA) {
    const g = this.game, s = this.befriendStep(p, 'glasshorn', 'Glasshorn', 'on the high meadow', [-170, -110], [['glowstone', 'Glowstone'], ['glowmoss', 'Glowmoss']], 'There\'s more at the vein on the north cliffs', [-66, -118]); if (s) return s;
    const mine = g.wildlife.list.find((c) => c.sid === 'glasshorn' && g.wildlife.isFriend(c)); return mine && mine.following ? ['a', 'Clue: lead your Glasshorn to the plaza fountain', PLAZA] : ['a', 'Clue: ask your Glasshorn to come along', mine ? [mine.pos.x, mine.pos.z] : [-170, -110]];
  }
  /** "Meet X" that follows them about: lunch at the café, an evening stroll – the marker goes where they actually are. */
  meetStep(id, who, fallback) {
    const g = this.game, n = g.npcs.byId[id];
    if (!n || !n.visible || n.away) return ['a', `Meet ${who} – they're indoors just now, try again soon`, fallback];
    const e = n.entry || [], b = g.world.buildings[e[1]], nm = (x) => (/^The /.test(x) ? x.replace(/^The /, 'the ') : /'s /.test(x) ? x : 'the ' + x), spot = b ? `at ${nm(b.def.name)}` : e[1] ? `near the ${String(e[1]).replace(/([A-Z])/g, ' $1').toLowerCase()}` : 'in town';
    if (n.loc !== 'world') { const bb = Object.values(g.world.buildings).find((x) => x.def.interior === n.loc); return ['a', `Meet ${who} ${bb ? 'inside ' + nm(bb.def.name) : spot}`, bb ? [bb.door.x, bb.door.z] : fallback]; }
    return ['a', `Meet ${who} ${e[2] === 'eat' ? spot + ' (lunch)' : spot}`, [n.pos.x, n.pos.z]];
  }
  pick(p) {
    const steps = this.leads(p); if (!steps.length) return '';
    const atHome = p.loc === 'home' || p.loc === 'workshop' || dist(p.pos.x, p.pos.z, 128, 44) < 40;
    const pref = atHome ? 'm' : 'a';
    return steps.find((x) => x[0] === pref) || steps[0];
  }
  /** Every open lead for the story so far: [kind, text, [x, z] | null]. Shown in the Journal; nothing is forced on the player. */
  leads(p) {
    const st = this.st, f = st.flags, g = this.game;
    const W = [140, 30], hd = g.world.buildings.home && g.world.buildings.home.door, HOME = hd ? [hd.x, hd.z] : [124, 44], PLAZA = [6, 10];
    const steps = [];
    if (st.story === 0) { if (!f.readLetter) steps.push(['m', 'Aunt Marguerite left you a letter. It\'s on the desk inside Brightwater House', HOME]); steps.push(['a', 'Townsfolk mutter about a hum under the valley. Professor Ilse at the Archive might know more', [-40, 14]]); }
    if (st.story === 3) {
      if ((st.property.construction || {}).researchDesk) steps.push(['m', 'The Research Desk is going up in the workshop. It\'ll be about an hour: have a look round, or say hello to somebody', null]);
      else if (!st.property.built.researchDesk) steps.push(['m', 'Marguerite\'s workshop has room for a Research Desk (Build tab in your device)', W]);
      if (!st.discovered.glowstone) steps.push(['a', 'Find the glowstone vein on the north cliffs (mountain road)', [-66, -118]]);
      else if (!st.research.done.glowstone && !f.bp_tuner) steps.push(['m', st.research.active === 'glowstone' ? 'Glowstone Analysis in progress – assist at the desk to speed it up' : 'Research Glowstone Analysis at the workshop desk', W]);
      else if (!st.property.built.fabricator) steps.push(['m', 'Build a Fabricator to make the Resonance Tuner', W]);
      else if (!g.players.some((q) => q && q.rec.equipment.includes('tuner'))) steps.push(['m', 'Fabricate the Resonance Tuner', W]);
      if (!st.clues.tablet) steps.push(['a', 'Clue: the carved tablet in the western meadow ruins', [-150, 36]]);
      if (!st.clues.mural) steps.push(st.discovered.grotto ? ['a', 'Clue: explore the Burrowling grotto', [176, -40]] : this.burrowStep(p, W));
      if (!st.clues.resonance) steps.push(this.glassStep(p, PLAZA));
      if (f.cluesReady && !f.calibrated) steps.push(['m', st.research.active === 'calibrate' ? 'Calibration in progress at the desk' : 'Research Tuner Calibration at the workshop', W]);
    }
    if (st.story === 4) steps.push(f.gateOpen ? (p.hasItem('heart_lens') ? ['a', 'Bring the Heart Lens home to the workshop', W] : ['a', 'Explore the Hollow Engine beneath the north ruins', [-132, -196]]) : ['a', 'Pulse the Sealed Gate (north ruins) with the calibrated Tuner', [-132, -196]]);
    if (st.story >= 6 && g.chapter2) steps.push(...g.chapter2.steps(p));
    if (st.story === 5) { steps.push(['a', 'Ride a Tidewalker from the pier to the glowing island obelisk', st.flags.island ? null : (p.vehicle && p.vehicle.veh.isMount) || dist(p.pos.x, p.pos.z, 30, 116) < 20 ? [40, 218] : [30, 112]]); steps.push(['m', 'Grow Brightwater: businesses, sanctuary, Network Cartography research']); }
    return steps;
  }
  scooterPos() { const v = this.game.vehicles && this.game.vehicles.list.find((x) => x.type === 'scooter'); return v ? [v.x, v.z] : null; }
  update(dt) {
    const g = this.game;
    if (this.envelope) {
      const unread = !this.st.flags.readLetter, t = performance.now() / 1000, e = this.envelope;
      e.position.y = unread ? 2.45 + Math.sin(t * 2) * 0.08 : 1.98; e.rotation.set(unread ? 0 : -Math.PI / 2, unread ? Math.sin(t * 0.9) * 0.5 : 0.3, 0);
      this.envHalo.visible = unread; this.envHalo.rotation.z = t; this.envHalo.scale.setScalar(1 + Math.sin(t * 3) * 0.08); this.envHalo2.visible = unread; this.envHalo2.rotation.x = t * 1.3;
    }
    if (this.gateAnim) { const a = this.gateAnim; a.t += dt; a.door.position.y = -Math.min(6, a.t * 1.5); a.door.position.x = Math.sin(a.t * 30) * 0.03 * (a.t < 4 ? 1 : 0); if (a.t > 4) this.gateAnim = null; }
    // landmarks discovered by proximity
    this.landmarkT -= dt;
    if (this.landmarkT < 0) {
      this.landmarkT = 1;
      for (const d of DISCOVERIES) if (d.kind === 'landmark' && !this.st.discovered[d.id]) for (const p of g.players) if (p && p.loc === 'world' && dist(p.pos.x, p.pos.z, d.x, d.z) < 9) { this.st.discovered[d.id] = { by: p.slot, day: this.st.day }; g.banner(p, d.name, d.text); p.rec.journal.unshift({ day: this.st.day, text: `Visited ${d.name}.` }); g.audio.sfx('discover'); p.rec.xp.explorer += 3; g.bus.emit('discovered', { d, p }); }
      // island obelisk (post-finale)
      if (this.st.story >= 5 && !this.st.flags.island) for (const p of g.players) if (p && dist(p.pos.x, p.pos.z, 40, 218) < 10) { this.st.flags.island = true; this.advance(6, p); g.banner(null, 'The Island Obelisk', 'It hums three notes, each pointing somewhere in the valley. Professor Ilse will want to hear this.'); p.give('alloy', 3); g.share(p, `${p.name} reached the island obelisk.`); }
      // horn shard appears near Glasshorns sometimes
      if (!this.st.flags.hornShard && g.wildlife.list.some((c) => c.sid === 'glasshorn' && g.players.some((p) => p && dist(p.pos.x, p.pos.z, c.pos.x, c.pos.z) < 6))) {
        const c = g.wildlife.list.find((c2) => c2.sid === 'glasshorn' && g.players.some((p) => p && dist(p.pos.x, p.pos.z, c2.pos.x, c2.pos.z) < 6));
        const p = g.players.find((q) => q && dist(q.pos.x, q.pos.z, c.pos.x, c.pos.z) < 6);
        if (p && Math.random() < 0.2) { this.st.flags.hornShard = true; p.give('horn_shard'); g.toast(p, 'A Glasshorn shed a crystal shard at your feet. (+Glasshorn Shard)', 'big'); }
      }
    }
  }
}
