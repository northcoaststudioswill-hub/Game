// Small lives: his field notes on the creatures of the First Stratum (the journal's "Small lives" page).
// Like the Drafts' notes, each is earned by watching something happen near him, never by being told.
//
// How it all connects (WORLD.md, "The ecosystem"):
//
//   the Ouren's songs and chimes ──draw──▶ sherdlings ◀──new shells── Hann's cracked pots
//   Brann's bench ──shoos── sherdlings ──peer across the line at── the blank row
//   glaze moths ──settle on── sherdlings' glaze, the Ouren keeping still
//   Darra ──chases── moths, sherdlings
//   the Drafts' corrections ──shed── crumbs ──eat── scuffs, ruled lines, kept lines ──grow, split──▶ more crumbs
//   Scrawls ──stamp on── crumbs;  Hatchers ──re-rule── the lines the crumbs ate
//   moths, crumbs, sherdlings: none of them cross the last line

const KEY = 'unwritten.lives.seen';

export const LIVES = [
  { id: 'moths', name: 'Glaze moths', sub: 'everywhere something is warm', notes: ['moth-line', 'moth-perch', 'moth-darra', 'moth-warm', 'moth-drink', 'moth-kiln', 'moth-light'] },
  { id: 'sherdlings', name: 'Sherdlings', sub: 'the little rows, the Ouren call them', notes: ['sherd-first', 'sherd-hide', 'sherd-tap', 'sherd-follow', 'sherd-listen', 'sherd-shoo', 'sherd-swap', 'sherd-line', 'sherd-rows', 'sherd-knock', 'sherd-young', 'sherd-hiv', 'sherd-crumb'] },
  { id: 'crumbs', name: 'Crumbs', sub: 'past the last line', notes: ['crumb-first', 'crumb-born', 'crumb-eat', 'crumb-split', 'crumb-stamp', 'crumb-rule', 'crumb-kept', 'crumb-feet', 'crumb-follow', 'crumb-swat', 'crumb-heap'] },
];

export const LIFE_NOTES = {
  'moth-line': 'The moths turn back at the last line as if it were glass. I have never seen one over it.',
  'moth-perch': 'A moth came down and settled on something glazed, and stayed while it kept still. They like glaze. They like stillness more.',
  'moth-darra': 'Darra chases the moths, hopping, never quite catching one, laughing every time. I think the moths know the game.',
  'moth-warm': 'The moths move about through the day. While the kiln is hot they hang over the kiln; while Oru sings into the spire they gather at the crystals. Wherever the warmth is, or the song.',
  'moth-drink': 'At midday the moths by the stream come down low over the water and stay there, wings almost touching it. Drinking, I think.',
  'moth-kiln': 'When Hann opened the kiln a cloud of moths came up out of it. Hann does not know whether the warm calls them or they are fired with the glaze. Neither do I.',
  'moth-light': 'I held the arm up, lit, and kept still, and the moths came to it and went round and round it, close, the way they go round the kiln.',
  'sherd-first': 'Something small walking about under a piece of broken jar, the glazed side up, like a shell. Six legs, two eyes on stalks. It wears a piece of the old rows.',
  'sherd-hide': 'Come at one too quickly and it pulls everything in under its sherd and is only a sherd again, lying on the ground. Then, slowly, two eyes.',
  'sherd-tap': 'I crouched and kept still, and one came right up to me and tapped my foot with its leg, twice, as if knocking. Then it looked up at me for a long time.',
  'sherd-follow': 'One followed me. Not close: a body or two behind, stopping when I stopped. When I ran it lost me and went home.',
  'sherd-listen': 'When the Ouren sing, or the chimes ring, the sherdlings come out of everywhere and sit facing the sound with their eyes swaying. The Ouren are fired to listen. So, it seems, is what wears their pieces.',
  'sherd-shoo': 'Brann does not let them near the bench. "Thieves," Brann says. They only want the chips.',
  'sherd-swap': 'Hann put a cracked pot out by the kiln, and a sherdling came and climbed out of its own piece, soft and pale and in a hurry, and into the bigger one. Another came for the piece it left.',
  'sherd-line': 'By the Mouth the sherdlings come to the last line and look across it at the row out there, the one that came back blank. They do not go over. They look for a long time.',
  'sherd-rows': 'At the turn of the day the sherdlings line up. Four abreast, in rows, all facing the spire, and draw halfway into their pieces and sleep. The way the jars stood, Oru says, before anyone woke.',
  'sherd-knock': 'Two of them faced each other and tapped each other\'s shells, two taps, then the other\'s two. Talking, the way the Ouren strike a chamber to say a name.',
  'sherd-young': 'The young ones, in little chips, go everywhere nose to tail behind a grown one. When it stops, they bump into it.',
  'sherd-hiv': 'One of the bench sherdlings wears a blue piece with a stamp on it. Brann shoos all the others off the bench. That one, Brann watches, and lets it stay. It is a piece of Hiv\'s.',
  'sherd-crumb': 'At the Mouth, a sherdling at the last line and a crumb on the other side of it, as near as each may come. They stayed like that a long time, facing each other. Neither went over.',
  'crumb-first': 'Past the line there are crumbs rolling about: curled, pinkish, grey at one end with graphite. Eraser crumbs, the size of my hand, and alive.',
  'crumb-born': 'When a Draft rubs out a limb to draw it again, crumbs fall off where it rubbed, and lie still, and then uncurl a little and roll away. That is where they come from.',
  'crumb-eat': 'They eat lines. They roll along the Drafts\' footprints and the footprints go, and along the ruled lines on the ground and leave gaps in them.',
  'crumb-split': 'One that had eaten a long stretch of ruled line had grown fat, and then it was two.',
  'crumb-stamp': 'A Scrawl stamped at the crumbs round its feet, hard, the way you would at ants. The ones it caught went to dust. Whatever they eat, they would eat it too.',
  'crumb-rule': 'A Hatcher went along a ruled line the crumbs had eaten, low, with one hand on the ground, and drew it again as it went. Somebody has to keep the Makers\' perspective.',
  'crumb-feet': 'I stood still past the line too long and they came to my feet and nibbled, and I was a little less. To them I am graphite too.',
  'crumb-follow': 'With nothing to eat they go after the Scrawls, rolling along a little behind, the way birds follow a plough. A Scrawl sheds them, and leaves footprints to eat.',
  'crumb-swat': 'A Hatcher re-ruling a line kept looking back: the crumbs were coming along behind it to eat the line again. It swiped at them with its free hand. They came back.',
  'crumb-heap': 'At the turn of the day the crumbs all roll home under the still life\'s plinth and lie in a heap, curled up together, until first light.',
  'crumb-kept': 'The crumbs found a kept line and gathered under it, nibbling, and it went thin and short. They do not know it is the one line that was right.',
};

/** What he has noted, kept between sessions. */
export class Lives {
  constructor(app) {
    this.app = app;
    try { this.seen = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { this.seen = new Set(); }
  }
  /** Something seen at (x, z): noted once, if he was near enough to see it. */
  note(id, x, z, r = 16) {
    if (this.seen.has(id) || !LIFE_NOTES[id]) return;
    const c = this.app.controller && this.app.controller.pos;
    if (c && x !== undefined && Math.hypot(c.x - x, c.z - z) > r) return;
    this.seen.add(id); this.app.journalNew = true;
    try { localStorage.setItem(KEY, JSON.stringify([...this.seen])); } catch (e) { /* storage unavailable */ }
  }
}
