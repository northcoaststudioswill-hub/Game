// SCRAP CITY LOCALS: six residents who've stuck it out in the half-dark city, one per district. They don't
// give missions. They gossip about what Kip and Moxie have been up to (their lines follow the story: the
// Doorbell Heist, the Heavy Core, the Galleria, the Lightworks, Grimlamp and the Crown), and each knows the
// secrets of their own patch: the nearest tape you haven't found, or a gap nobody's landed yet. Meeting a
// local for the first time pays 10 bolts; Records counts how many you've met.
import { npcLife, turnTo, breathe, wrapPi } from './npclife.js';
import { nanaModel } from './cast.js';
import { puddleModel, glintModel, shellyModel, pinchModel, chipModel } from './neighbours.js';
import THREE from './three.js';
import { GAPS } from './gaps.js';
import { damp } from './util.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- models (each returns { g, body, head, bob })
// ---------------------------------------------------------------- who they are, where, and what they know
// tips: tape ids (entities.tapes) and gap ids (gaps.js) this local knows about, with the hint for each
const TAPE_TIPS = {
  t0: 'A billboard over the shop row has a ledge behind it. Kids used to hide up there with a tape deck. Get on the roofs and look behind the sign.',
  t1: 'The fountain\'s mascot used to wear a crown. Somebody left a tape where the crown was. You\'d need a good bounce to get up there.',
  t2: 'I hear music under the bridge some nights. Drop into the canal and look right under the deck.',
  t3: 'Something\'s still playing down in the Galleria basement. Mall security sealed the floor. A floor\'s just a ceiling that needs a heavy push.',
  t4: 'The water tower over the shop row has a tape at the top, they say. The roofs get you most of the way.',
  t5: 'On top of the big crusher there\'s a tape. Shiny case. I tried. Too high for a magpie with a sack.',
  t6: 'Tallest warehouse, north of the canal. Tape on the roof. No stairs. You\'d have to climb the walls like some kind of goo monster.',
  t7: 'Top of the three-high stack behind the containers. Some joker taped a tape up there. Only a climber gets it.',
  t8: 'Way up over the east coping of the Big Half there\'s a tape just floating. Pump the walls. Higher. No, higher than that.',
};
const GAP_TIPS = {
  robot: 'You ever jump clean over the old mascot robot in the fountain? Folks would pay to see that.',
  stairs: 'Those terrace stairs north of here. Big set. Skate off the top and land at the bottom: that\'s a named gap.',
  handrail: 'Grind the terrace handrail into the ledge beside it, all in one go. The old crews called it Handrail to Ledge.',
  bridge: 'Kids drop off the bridge into the canal on a board. Bridge Drop, they call it.',
  plunge: 'From the street, straight down the bank into the canal: the Canal Plunge. Mind the fish. Ha. There are no fish.',
  kicker: 'There\'s a kicker on the canal floor. Fly off it far enough and they call it the Drain Kicker Gap.',
  fence: 'Grind the fence rail, hop onto the canal lip. Fence Hop.',
  drain: 'Grind the ledge down by the drain pipe, then the pipe itself.',
  mezz: 'Folks used to jump from the mezzanine down to the main floor. I walk the stairs. Mezzanine Drop, they call it.',
  escal: 'Grind the mall railing, then the escalator rail. The Escalator Transfer. Security hated it.',
  boxgap: 'Middle stack to either side stack, through the air. The Container Gap. The crane operator bets on it.',
  stackdive: 'Off the top of the stacks, straight down to the yard. Stack Dive. Bend your knees.',
  spine: 'There\'s a pool east of here, drained. Air over the spine in the middle: the Spine Transfer.',
  dive: 'That pool has a diving board. Ride off it into the bowl. Diving Board, obviously.',
  poolrail: 'Grind the pool coping onto the spine. Coping to Spine.',
};
export const PEOPLE = [
  { id: 'nana', name: 'Nana Rivet', model: nanaModel, at: [7.5, 15.5], face: Math.PI * 1.1, area: 'plaza', tapes: ['t1', 't0'], gaps: ['robot', 'stairs', 'handrail'],
    hi: ['Nana Rivet', 'Oh! A young one, out on the plaza. Sit, sit. I\'m Nana Rivet. I\'m knitting a scarf. Out of copper wire. It\'s for the winter. The winter is cold and electrical.'],
    chat: [
      [() => true, 'This plaza had a working fountain once. The mascot robot spat water out of its ears. Then the factories closed, and the water went wherever water goes.'],
      [(g) => g.missions.s.moe === 'done' || g.missions.s.tower !== 'locked', 'You got Moe\'s doorbell back from those Clank hooligans? Good. That doorbell is older than me. Not by much.'],
      [(g) => g.boss.s.beaten, 'The street lamps came back on last night. First time in years. I sat right here and cried into my scarf. It sparked a little.'],
      [(g) => g.crown.s.wins > 0, 'And now the Crown! Marquee shouted it all over the plaza. I said, that\'s my bench buddy. That\'s my bench buddy!'],
      [(g) => g.missions.s.giltMet, 'Gilt. You met Aurelius Gilt. ...He owned the Ironworks, back when it worked. I knew him before the gold. Mind your ball around him, dear. I won\'t say more.'],
      [(g) => g.player.unlocked.heavy && !g.spots?.s.found.lockup, 'That storage shed behind the bus stop has been locked since before you were born. The skylight\'s cracked, though. Anything heavy would go straight through.'],
    ] },
  { id: 'puddle', name: 'Puddle', model: puddleModel, at: [-13.5, -59], face: Math.PI, area: 'canal', tapes: ['t2', 't4', 't6'], gaps: ['bridge', 'plunge', 'kicker', 'fence', 'drain'],
    hi: ['Puddle', 'Shh. You\'ll scare the fish. ...There aren\'t any fish. The canal\'s been dry for nine years. I\'m Puddle. I\'m patient.'],
    chat: [
      [() => true, 'They drained it when the factories shut. Said they\'d fill it again "next spring." I\'m keeping the spot warm.'],
      [(g) => g.missions.s.cal === 'done', 'Cal\'s been bragging about you on his boombox. Fifteen thousand points! I don\'t know what a point is, but it sounded like a lot.'],
      [(g) => g.lux.s.got, 'Someone switched the Lightworks back on. The neon\'s reflecting off the canal floor. Almost looks like water. Almost.'],
      [(g) => g.boss.s.beaten, 'Lights are back. Maybe the pumps are next. Maybe next spring. I\'ll be right here.'],
      [(g) => g.missions.s.giltMet, 'A gold car came down the canal road last night. Slow. Like it was measuring things. I pretended to be a rock.'],
      [(g) => g.player.unlocked.crystal && !g.spots?.s.found.perch, 'There\'s a sign on a pole past the courts. THE PERCH, it says. Pigeons only. You\'d have to float there, like a feather. Or a leaf. I\'ve watched a lot of leaves.'],
      [(g) => !g.reservoir?.s.open, 'Hear that? The big pipe at the far east end of the canal. It hums when the wind blows. There\'s a grate on it, rusted through. Something heavy landing in front of it would knock it right in. I\'m not heavy. I\'m patient.'],
    ] },
  { id: 'glint', name: 'Glint', model: glintModel, at: [21, 47], face: -Math.PI / 2, area: 'junkyard', tapes: ['t5'], gaps: [], bolts: true,
    hi: ['Glint', 'Ooh. OOH. Your ball is shiny. Not for sale? Pity. I\'m Glint. I collect bolts. Everyone in Scrap City collects bolts, but I collect them FIRST.'],
    chat: [
      [() => true, 'This junkyard is the best shop in the city. Everything\'s free and nothing works.'],
      [(g) => g.missions.s.moe === 'done' || g.missions.s.tower !== 'locked', 'You scattered the Clank gang. They used to guard this whole yard. Now it\'s just me and the crusher. The crusher is a good listener.'],
      [(g) => g.missions.s.galleria === 'done', 'Your ball ate a half-pipe. A whole half-pipe. I\'ve swallowed a bolt once, but never a building.'],
      [(g) => g.missions.s.giltCard, 'Gilt Holdings trucks, here, at night. Picking through MY yard. They don\'t want bolts. They\'re looking for something round. ...Something shiny.'],
      [(g) => g.diy && g.diy.s.stage === 0, 'There\'s a raccoon who pours concrete behind the flyover at night. Grout. Says he\'s out of cement. Says it like it\'s my fault.'],
      [(g) => !g.spots?.s.found.overpass, 'Behind the diner there\'s a road that goes up and just... stops. In the air. The flyover. Some kids pour concrete underneath it at night. Free concrete. My favourite price.'],
    ] },
  { id: 'shelly', name: 'Shelly', model: shellyModel, at: [-86, -12], face: Math.PI / 2, area: 'Galleria', tapes: ['t3'], gaps: ['mezz', 'escal'],
    hi: ['Shelly', 'Hi! Mall walking. Forty laps a day. Gutterglow Galleria has been closed eleven years, but nobody told my legs. I\'m Shelly!'],
    chat: [
      [() => true, 'This was THE place. A fountain, a food court, a skate shop up on the mezzanine. Kids rode the escalator rails till security chased them out.'],
      [(g) => g.missions.s.galleria === 'done', 'Was that you, smashing the atrium floor? I was on lap thirty-one. I didn\'t stop. I don\'t stop.'],
      [(g) => g.sessions.s.penny?.done, 'Penny says you banked a big combo right here in the mall. She blew her whistle so hard a light came on.'],
      [(g) => g.crown.s.wins > 0, 'Crown champion, mall walking past me! I\'m going to tell everyone. Well. Penny. I\'ll tell Penny.'],
      [(g) => g.player.unlocked.rubber && !g.spots?.s.found.nest, 'From the top floor you can see a water tower on that storage shed\'s roof, south of the plaza. Covered in pigeons. Nobody\'s been up. Not without a very bouncy ball.'],
      [(g) => !g.spots?.s.found.screen, 'My first date was at the Starlite Drive-In, way down south-west. The screen\'s still standing. There\'s a ladder up the back, off the scaffold. I never went up. My date did. Married him for it.'],
    ] },
  { id: 'pinch', name: 'Pinch', model: pinchModel, at: [-41, 103], face: Math.PI * 0.75, area: 'docks', tapes: ['t7'], gaps: ['boxgap', 'stackdive'],
    hi: ['Pinch', 'Hard hat area. You\'ve got... ears. Ears count. I\'m Pinch, dock supervisor. Supervising nothing since the ships stopped coming.'],
    chat: [
      [(g) => g.photos && g.photos.count < g.photos.total, 'I took the pictures for the company newsletter, back when there was a company. My tripods are still out: the plaza fountain, the canal bridge, the boxcars in the rail yard. Walk up to one and give it a reason to click.'],
      [() => true, 'Every container in this yard is full of something nobody came back for. I\'ve got the clipboard. I know what\'s in all of them. Mostly socks.'],
      [(g) => g.sessions.s.gully?.done, 'You beat the seagull\'s Gate Run? Gully\'s been in a mood all week. Squawking at the crane.'],
      [(g) => g.goals.done.crane, 'Saw you swinging off the crane hook while it was MOVING. Not in the safety manual. I checked. Twice.'],
      [(g) => g.missions.s.giltMet, 'Ships are coming back. Gold ones. Gilt Holdings stencilled on every crate. Nothing on the manifest. A manifest with nothing on it. That\'s worse than socks.'],
      [(g) => !g.spots?.s.found.engine, 'Old Ironworks No. 9 is parked at the end of the rail yard, east of here past the fence. Boiler\'s cold. Climb on and stand on the cab roof, and you\'ll see the whole line. Engineers used to. On break. Not in the manual.'],
    ] },
  { id: 'chip', name: 'Chip', model: chipModel, at: [86, -26], face: -Math.PI / 2, area: 'construction site', tapes: ['t8'], gaps: ['spine', 'dive', 'poolrail'],
    hi: ['Chip', 'Chip. Site foreman. That tower behind me was going to be the tallest building in Scrap City. Then the money ran out at floor nine.'],
    chat: [
      [() => true, 'I built the Big Half out of the leftover tower plywood. Best thing I ever made. Don\'t tell the tower.'],
      [(g) => g.missions.s.tower === 'done' || g.missions.s.galleria !== 'locked', 'You climbed my tower! Found that humming core thing at the top? We thought it was a generator. It was a... you\'re telling me your ball ATE it?'],
      [(g) => g.boss.s.beaten, 'Grimlamp was made of MY street lamps, you know. The ones I never got to install. You gave them back. Thanks for that.'],
      [(g) => g.sessions.s.bramble?.done, 'Bramble says you can lip trick. On MY coping. Good. That\'s what it\'s for.'],
      [(g) => g.missions.s.giltMet, 'A fella in a white suit came by asking to buy the tower. Cash. I asked what for. He said, "for the view." Nobody buys a tower for the view.'],
      [(g) => !g.spots?.s.found.boards, 'See the billboards on the east wall? I hung the ladder on the middle one. Never got one up to the top. You\'d need a hook. Or a lot of bounce.'],
      [(g) => !g.spots?.s.found.roof, 'The warehouse roofs out north-west step up like stairs. Planks between them, I put those there. The tall one at the end, with the radio mast? Top of the World, we called it. Ride up, plank by plank.'],
    ] },
];
const MEET_BOLTS = 10;

export class Locals {
  constructor(game) { this.g = game; this.s = { met: {}, said: {} }; this.list = []; this.gapIds = GAPS.map((q) => q.id); }
  serialize() { return this.s; }
  load(s) { if (s) { this.s.met = s.met || {}; this.s.said = s.said || {}; } }
  get met() { return PEOPLE.filter((p) => this.s.met[p.id]).length; }
  get total() { return PEOPLE.length; }

  build() {
    const g = this.g, W = g.world, E = g.entities;
    for (const q of PEOPLE) {
      const y = W.ground(q.at[0], q.at[1], 4, { normal: V3() }).y;
      const m = q.model();
      m.g.position.set(q.at[0], y, q.at[1]); m.g.rotation.y = q.face; g.scene.add(m.g);
      const npc = { id: 'local_' + q.id, name: q.name, g: m.g, p: V3(q.at[0], y, q.at[1]), r: 2.8, m, q };
      E.npcs.push(npc); this.list.push(npc);
    }
  }

  // what this local knows right now: the first tape you haven't found, then the first gap you haven't landed
  tip(q) {
    const g = this.g;
    for (const id of q.tapes) { const t = g.entities.tapes.find((x) => x.id === id); if (t && !t.got) return TAPE_TIPS[id]; }
    for (const id of q.gaps) if (!g.gaps.found[id]) return GAP_TIPS[id];
    if (q.bolts) { const c = g.entities.counts(); if (c.bolts < c.boltsTotal) return `You've found ${c.bolts} of the ${c.boltsTotal} loose bolts in this city. I've found... more. I'm not telling you where. Fine: rooftops, rails, and over anything with a gap under it.`; }
    return null;
  }
  talk(id) {
    const n = this.list.find((x) => x.id === id); if (!n) return false;
    const g = this.g, q = n.q, first = !this.s.met[q.id];
    const lines = [];
    if (first) lines.push(q.hi);
    // gossip: the newest line that's true now and not heard yet, else cycle through the true ones
    const now = q.chat.map((c, i) => [c, i]).filter(([[c]]) => { try { return c(g); } catch (_) { return false; } }).map(([, i]) => i);
    const heard = this.s.said[q.id] || (this.s.said[q.id] = []);
    let pick = [...now].reverse().find((i) => !heard.includes(i));
    if (pick === undefined) { pick = now[(now.indexOf(heard[heard.length - 1]) + 1) % now.length]; heard.splice(heard.indexOf(pick), 1); }
    heard.push(pick);
    lines.push([q.name, q.chat[pick][1]]);
    const tip = this.tip(q);
    lines.push([q.name, tip || 'Nothing left around here you haven\'t found. You know this patch better than I do now.']);
    g.dialog(lines, () => {
      if (first) { this.s.met[q.id] = true; g.boltCount += MEET_BOLTS; g.hud.toast(`Met ${q.name} (+${MEET_BOLTS} bolts) · locals met ${this.met}/${this.total}`, 'good'); g.save(); }
    });
    return true;
  }
  update(dt = 1 / 60) {
    const g = this.g, t = g.entities.time;
    for (const n of this.list) {
      const m = n.m, k = m.kind, ph = n.p.x * 0.37;
      const life = npcLife(n, g, dt, t), L = life.L;
      // each kind's own idle (sitters sway their heads, hoppers hop, walkers pace, the rest rock)
      if (k === 'sit') m.head.rotation.z = Math.sin(t * 1.1 + ph) * 0.08;
      else if (k === 'hop') m.body.position.y = Math.max(0, Math.sin(t * 3 + ph)) * 0.12 * (1 - life.talk);
      else if (k === 'walk') m.body.position.z = Math.sin(t * 0.6 + ph) * 0.15 * (1 - L.listen);
      else m.body.rotation.z = Math.sin(t * 1.3 + ph) * 0.05;
      // Kip near: the body turns part of the way (they're sat on crates, holding rods), the head does the rest
      const look = life.d < 8 && !g.cine?.on ? 1 : 0;
      L.look = damp(L.look ?? 0, look, 3, dt);
      const off = Math.max(-0.7, Math.min(0.7, wrapPi(life.want - L.home)));
      n.g.rotation.y = turnTo(n.g.rotation.y, L.home + off * L.look, dt, 4);
      const rest = wrapPi(life.want - n.g.rotation.y);
      const idleYaw = Math.sin(t * 0.7 + ph) * 0.2;
      m.head.rotation.y = idleYaw * (1 - L.look) + Math.max(-0.75, Math.min(0.75, rest)) * L.look;
      // hello: a hop and a head tilt; talking: bob with the words; listening: nod
      m.head.rotation.x = -life.greet * 0.25 + life.listen * Math.max(0, Math.sin(t * 2.4 + ph)) * 0.12 - life.talk * Math.abs(Math.sin(t * 8 + ph)) * 0.08;
      if (k !== 'hop') m.body.position.y = life.greet * 0.14;
      else m.body.position.y += life.greet * 0.14;
      if (m.pose) m.lookY = m.head.rotation.y;
      m.act?.(t, life.talk, life.listen, g.camera.position.distanceTo(n.p));
      breathe(m.body, L.bodyL || (L.bodyL = { ph: L.ph, sx: m.body.scale.x, sy: m.body.scale.y, sz: m.body.scale.z }), t, life.talk);
    }
  }
}
