// SCRAP CITY LOCALS: six residents who've stuck it out in the half-dark city, one per district. They don't
// give missions. They gossip about what Kip and Moxie have been up to (their lines follow the story: the
// Doorbell Heist, the Heavy Core, the Galleria, the Lightworks, Grimlamp and the Crown), and each knows the
// secrets of their own patch: the nearest tape you haven't found, or a gap nobody's landed yet. Meeting a
// local for the first time pays 10 bolts; Records counts how many you've met.
import { npcLife, turnTo, breathe, wrapPi } from './npclife.js';
import * as THREE from 'three';
import { toon, outline } from './materials.js';
import { bakeGroup } from './builder.js';
import { GAPS } from './gaps.js';
import { damp } from './util.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
function ol(mesh, w = 0.025) { mesh.add(new THREE.Mesh(mesh.geometry, outline(w))); return mesh; }
const S = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = ol(M(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z)); m.scale.set(sx, sy, sz); return m; };
const dark = toon(0x1a1220), white = toon(0xfff3e0);
function eyes(head, y, z, dx = 0.12, r = 0.07) { for (const sx of [-1, 1]) { head.add(M(new THREE.SphereGeometry(r, 8, 6), white, dx * sx, y, z)); head.add(M(new THREE.SphereGeometry(r * 0.5, 6, 4), dark, dx * sx, y, z + r * 0.6)); } }

// ---------------------------------------------------------------- models (each returns { g, body, head, bob })
function nanaModel() { // tortoise in a shawl on a crate, knitting a scarf out of copper wire
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const skin = toon(0x9bbf6a), shell = toon(0x8a5a3a), plate = toon(0xc08a4a), shawl = toon(0xe85a8a), copper = toon(0xd9824a), crate = toon(0x8a6a4a);
  g.add(ol(M(new THREE.BoxGeometry(0.9, 0.5, 0.7), crate, 0, 0.25, -0.1), 0.02));
  body.add(S(0.55, shell, 0, 1.0, -0.15, 1, 0.85, 0.9));
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; body.add(M(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 6), plate, Math.sin(a) * 0.3, 1.2 + Math.cos(a) * 0.12, -0.55 + Math.abs(Math.cos(a)) * 0.05)); }
  body.add(S(0.42, skin, 0, 0.95, 0.12, 0.9, 1, 0.7));
  const sh = M(new THREE.TorusGeometry(0.3, 0.11, 8, 18), shawl, 0, 1.36, 0.1); sh.rotation.x = Math.PI / 2; body.add(sh);
  const head = new THREE.Group(); head.position.set(0, 1.62, 0.18); body.add(head);
  head.add(S(0.26, skin, 0, 0, 0, 1, 0.9, 1.1)); eyes(head, 0.06, 0.22, 0.1, 0.06);
  for (const sx of [-1, 1]) { const gl = M(new THREE.TorusGeometry(0.07, 0.012, 6, 14), toon(0xb8bccc), 0.1 * sx, 0.06, 0.27); head.add(gl); }
  for (const sx of [-1, 1]) { body.add(S(0.1, skin, 0.3 * sx, 0.3, 0.3)); const n = M(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 6), toon(0xb8bccc), 0.12 * sx, 1.0, 0.45); n.rotation.z = 0.6 * sx; body.add(n); }
  const scarf = M(new THREE.BoxGeometry(0.3, 0.5, 0.05), copper, 0, 0.75, 0.48); body.add(scarf);
  return { g, body, head, kind: 'sit' };
}
function puddleModel() { // frog with a fishing rod, line dangling into the dry canal, bucket of nothing
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const skin = toon(0x5ac86a), belly = toon(0xe6f0a0), hat = toon(0xf2c84a), rod = toon(0x7a4a2e), bucket = toon(0x6a8ac8);
  body.add(S(0.5, skin, 0, 0.6, 0, 1.15, 0.85, 1));
  body.add(S(0.34, belly, 0, 0.55, 0.25, 1, 0.9, 0.6));
  const head = new THREE.Group(); head.position.set(0, 1.1, 0.05); body.add(head);
  head.add(S(0.36, skin, 0, 0, 0, 1.3, 0.75, 1));
  for (const sx of [-1, 1]) { head.add(S(0.12, skin, 0.22 * sx, 0.2, 0.08)); head.add(M(new THREE.SphereGeometry(0.08, 8, 6), white, 0.22 * sx, 0.24, 0.16)); head.add(M(new THREE.SphereGeometry(0.04, 6, 4), dark, 0.22 * sx, 0.24, 0.23)); }
  const brim = M(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 18), hat, 0, 0.3, 0); head.add(brim); head.add(ol(M(new THREE.CylinderGeometry(0.22, 0.26, 0.2, 14), hat, 0, 0.4, 0), 0.02));
  const r = M(new THREE.CylinderGeometry(0.025, 0.035, 2.4, 6), rod, 0.35, 1.4, 0.7); r.rotation.x = 0.9; body.add(r);
  const line = M(new THREE.CylinderGeometry(0.006, 0.006, 2.2, 4), white, 0.35, 1.3, 1.62); body.add(line);
  for (const sx of [-1, 1]) body.add(S(0.14, skin, 0.35 * sx, 0.12, 0.25, 1, 0.5, 1.6));
  g.add(ol(M(new THREE.CylinderGeometry(0.2, 0.16, 0.35, 12), bucket, -0.65, 0.18, 0.2), 0.02));
  return { g, body, head, kind: 'sit' };
}
function glintModel() { // magpie with a monocle and a sack of shiny bolts
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const ink = toon(0x1e1a2e), wing = toon(0x3a5ab8), snow = toon(0xf4f0ea), beak = toon(0x3a3446), sack = toon(0xb08a5a), gold = toon(0xffd23f);
  body.add(S(0.42, ink, 0, 0.95, 0, 0.9, 1.1, 1.1)); body.add(S(0.3, snow, 0, 0.9, 0.18, 0.9, 1, 0.6));
  for (const sx of [-1, 1]) body.add(S(0.26, wing, 0.36 * sx, 1.0, -0.05, 0.35, 0.9, 1.2));
  const tail = M(new THREE.BoxGeometry(0.16, 0.05, 0.9), wing, 0, 0.75, -0.6); tail.rotation.x = -0.35; body.add(tail);
  const head = new THREE.Group(); head.position.set(0, 1.55, 0.1); body.add(head);
  head.add(S(0.25, ink, 0, 0, 0)); eyes(head, 0.05, 0.2, 0.1, 0.055);
  const b = M(new THREE.ConeGeometry(0.06, 0.3, 8), beak, 0, -0.02, 0.32); b.rotation.x = Math.PI / 2; head.add(b);
  const mono = M(new THREE.TorusGeometry(0.075, 0.012, 6, 14), gold, 0.1, 0.05, 0.27); head.add(mono);
  for (const sx of [-1, 1]) body.add(M(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 6), gold, 0.12 * sx, 0.27, 0));
  g.add(S(0.3, sack, 0.6, 0.3, 0.1, 1, 0.9, 1)); for (let i = 0; i < 5; i++) g.add(M(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 6), gold, 0.55 + (i % 3) * 0.07, 0.6 + i * 0.01, 0.05 + (i % 2) * 0.08));
  return { g, body, head, kind: 'hop' };
}
function shellyModel() { // snail mall-walker in a tracksuit and headband, still doing laps of a dead mall
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const skin = toon(0xc8a8e8), shell = toon(0xf28a3a), swirl = toon(0xffd23f), suit = toon(0x35d1c0), band = toon(0xff4fa3);
  body.add(S(0.32, skin, 0, 0.25, 0.25, 1, 0.6, 2.2));
  body.add(S(0.5, shell, 0, 0.75, -0.2, 0.75, 1, 1));
  const sw = M(new THREE.TorusGeometry(0.25, 0.05, 6, 18), swirl, 0, 0.75, -0.2); sw.rotation.y = Math.PI / 2; sw.scale.set(1, 1, 1); body.add(sw);
  body.add(ol(M(new THREE.CylinderGeometry(0.2, 0.26, 0.6, 12), suit, 0, 0.75, 0.45)));
  const head = new THREE.Group(); head.position.set(0, 1.25, 0.5); body.add(head);
  head.add(S(0.22, skin, 0, 0, 0)); eyes(head, 0.02, 0.18, 0.08, 0.05);
  head.add(M(new THREE.TorusGeometry(0.21, 0.035, 6, 18), band, 0, 0.08, 0)).rotation.x = Math.PI / 2;
  for (const sx of [-1, 1]) { const st = M(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6), skin, 0.08 * sx, 0.3, 0); st.rotation.z = -0.3 * sx; head.add(st); head.add(M(new THREE.SphereGeometry(0.045, 6, 4), dark, 0.13 * sx, 0.44, 0)); }
  return { g, body, head, kind: 'walk' };
}
function pinchModel() { // crab dockworker in a hard hat, clipboard in one claw
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const red = toon(0xe8503a), pale = toon(0xf6c8a8), hat = toon(0xffd23f), vest = toon(0xff8a2f), board = toon(0x8a6a4a);
  body.add(S(0.55, red, 0, 0.75, 0, 1.3, 0.7, 1));
  body.add(M(new THREE.BoxGeometry(0.9, 0.3, 0.05), vest, 0, 0.78, 0.52));
  const head = new THREE.Group(); head.position.set(0, 1.15, 0.25); body.add(head);
  for (const sx of [-1, 1]) { const st = M(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6), red, 0.14 * sx, 0.1, 0); head.add(st); head.add(M(new THREE.SphereGeometry(0.08, 8, 6), white, 0.14 * sx, 0.28, 0.02)); head.add(M(new THREE.SphereGeometry(0.04, 6, 4), dark, 0.14 * sx, 0.28, 0.08)); }
  const hh = ol(M(new THREE.SphereGeometry(0.3, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), hat, 0, 0.32, -0.15), 0.02); body.add(hh);
  for (const sx of [-1, 1]) {
    const arm = M(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 6), red, 0.7 * sx, 0.95, 0.1); arm.rotation.z = 0.9 * sx; body.add(arm);
    body.add(S(0.17, red, 0.92 * sx, 1.15, 0.2, 1.2, 0.8, 0.7));
    for (let i = 0; i < 3; i++) { const leg = M(new THREE.CylinderGeometry(0.04, 0.03, 0.5, 6), red, (0.45 + i * 0.12) * sx, 0.3, -0.2 + i * 0.2); leg.rotation.z = 0.5 * sx; body.add(leg); }
  }
  body.add(ol(M(new THREE.BoxGeometry(0.3, 0.4, 0.03), board, 0.92, 1.45, 0.3), 0.015)); body.add(M(new THREE.BoxGeometry(0.24, 0.3, 0.01), white, 0.92, 1.45, 0.32));
  return { g, body, head, kind: 'sway' };
}
function chipModel() { // beaver site foreman: hi-vis, hard hat, tape measure, a pencil behind the ear
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const fur = toon(0x9a6a42), pale = toon(0xe8cfa8), vis = toon(0xd8f23a), hat = toon(0xff8a2f), tail = toon(0x5a3a2a), tooth = toon(0xfff8e0);
  body.add(S(0.5, fur, 0, 0.95, 0, 1, 1.2, 0.95));
  body.add(ol(M(new THREE.CylinderGeometry(0.45, 0.48, 0.55, 14, 1, true), vis, 0, 1.0, 0)));
  const head = new THREE.Group(); head.position.set(0, 1.72, 0.04); body.add(head);
  head.add(S(0.35, fur, 0, 0, 0)); head.add(S(0.17, pale, 0, -0.08, 0.27, 1.2, 0.8, 0.8)); eyes(head, 0.08, 0.27, 0.12, 0.06);
  head.add(M(new THREE.BoxGeometry(0.12, 0.1, 0.03), tooth, 0, -0.2, 0.36));
  head.add(ol(M(new THREE.SphereGeometry(0.36, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), hat, 0, 0.08, 0), 0.02));
  head.add(M(new THREE.CylinderGeometry(0.4, 0.4, 0.03, 18), hat, 0, 0.1, 0.05));
  const pencil = M(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6), hat, 0.3, 0.1, 0.05); pencil.rotation.z = 1.2; head.add(pencil);
  for (const sx of [-1, 1]) { const arm = ol(M(new THREE.CapsuleGeometry(0.1, 0.4, 4, 8), fur, 0.55 * sx, 1.0, 0.05), 0.02); arm.rotation.z = 0.3 * sx; body.add(arm); body.add(M(new THREE.CapsuleGeometry(0.11, 0.28, 4, 8), fur, 0.2 * sx, 0.3, 0)); }
  const t = M(new THREE.BoxGeometry(0.5, 0.08, 0.7), tail, 0, 0.12, -0.6); body.add(t);
  body.add(M(new THREE.BoxGeometry(0.16, 0.16, 0.08), toon(0xffd23f), -0.6, 0.75, 0.15));
  return { g, body, head, kind: 'sway' };
}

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
      bakeGroup(m.head); bakeGroup(m.body, [m.head]); bakeGroup(m.g, [m.body]);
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
      breathe(m.body, L.bodyL || (L.bodyL = { ph: L.ph, sx: m.body.scale.x, sy: m.body.scale.y, sz: m.body.scale.z }), t, life.talk);
    }
  }
}
