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
//
// Down Kolu's Way (gameplay/way.js) the same rule: shims (masons' wedges) on the warm stones, spalls
// (dressing chips) in the scrub, kiln-kites over the drop, pipes through the gate at dusk, tallies (counting
// tokens) on the Way at night, cinders (kiln ash) at the stair head after dark, and the glaze moths at the
// marks and the glass.

const KEY = 'unwritten.lives.seen';

export const LIVES = [
  { id: 'moths', name: 'Glaze moths', sub: 'everywhere something is warm', notes: ['moth-line', 'moth-perch', 'moth-darra', 'moth-warm', 'moth-drink', 'moth-kiln', 'moth-light', 'moth-sit-east', 'moth-cinder', 'moth-glass-day'] },
  { id: 'sherdlings', name: 'Sherdlings', sub: 'the little rows, the Ouren call them', notes: ['sherd-first', 'sherd-hide', 'sherd-tap', 'sherd-follow', 'sherd-listen', 'sherd-shoo', 'sherd-swap', 'sherd-line', 'sherd-rows', 'sherd-knock', 'sherd-young', 'sherd-hiv', 'sherd-crumb'] },
  { id: 'crumbs', name: 'Crumbs', sub: 'past the last line', notes: ['crumb-first', 'crumb-born', 'crumb-eat', 'crumb-split', 'crumb-stamp', 'crumb-rule', 'crumb-kept', 'crumb-feet', 'crumb-follow', 'crumb-swat', 'crumb-heap'] },
  // down Kolu's Way: the same rule holds out there, every small life is made of something the Makers left
  { id: 'shims', name: 'Shims', sub: "on the warm stones of Kolu's Way", notes: ['shim-first', 'shim-slide', 'shim-square', 'shim-wind', 'shim-brush', 'shim-still', 'shim-true', 'shim-shake'] },
  { id: 'spalls', name: 'Spalls', sub: 'among the chips on the Way', notes: ['spall-first', 'spall-tick', 'spall-bask', 'spall-chain', 'spall-night', 'spall-ember', 'spall-wind', 'spall-devil', 'spall-still'] },
  { id: 'kites', name: 'Kiln-kites', sub: 'over the drop at the end of the Way', notes: ['kite-first', 'kite-call', 'kite-answer', 'kite-drop', 'kite-post', 'kite-song', 'kite-near', 'kite-devil', 'kite-dusk'] },
  { id: 'pipes', name: 'Pipes', sub: 'over the Low Gate at dusk', notes: ['pipe-first', 'pipe-bed', 'pipe-chime', 'pipe-rest', 'pipe-kick', 'pipe-hoot', 'pipe-line', 'pipe-voice'] },
  { id: 'tallies', name: 'Tallies', sub: 'on the Way after dark', notes: ['tally-first', 'tally-edge', 'tally-meet', 'tally-cinder', 'tally-print', 'tally-count', 'tally-heave', 'tally-broken', 'tally-wind', 'tally-uncount'] },
  { id: 'cinders', name: 'Cinders', sub: 'at the stair head at night', notes: ['cinder-first', 'cinder-stone', 'cinder-pipe', 'cinder-chime', 'cinder-shy', 'cinder-wind', 'cinder-still', 'cinder-rise'] },
];

export const LIFE_NOTES = {
  'moth-line': 'The moths turn back at the last line as if it were glass. I have never seen one over it.',
  'moth-perch': 'A moth came down and settled on something glazed, and stayed while it kept still. They like glaze. They like stillness more.',
  'moth-darra': 'Darra chases the moths, hopping, never quite catching one, laughing every time. I think the moths know the game.',
  'moth-warm': 'The moths move about through the day. While the kiln is hot they hang over the kiln; while Oru sings into the spire they gather at the crystals. Wherever the warmth is, or the song.',
  'moth-drink': 'At midday the moths by the stream come down low over the water and stay there, wings almost touching it. Drinking, I think.',
  'moth-kiln': 'When Hann opened the kiln a cloud of moths came up out of it. Hann does not know whether the warm calls them or they are fired with the glaze. Neither do I.',
  'moth-light': 'I held the arm up, lit, and kept still, and the moths came to it and went round and round it, close, the way they go round the kiln.',
  'moth-glass-day': 'By day the glaze moths of the opened row lie flat on its glass with their wings spread, and I could not tell them from the glaze until one went up from under my foot, fluttered a little way along and settled flat again.',
  'moth-cinder': 'When a cinder lies open on a stone, a glass moth comes over from the row and works the air round it, the way they do round any light. It does not burn. Neither of them seems to mind the other.',
  'moth-sit-east': 'By the opened row after dark I kept still a while, and one of the moths from the glass came and settled on my shoulder, opening and closing its wings, and stayed until I moved. Out here too, then.',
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
  'shim-true': 'One of the shims on the gate\'s sill went along it, slowly, to where the sill butts against the post. There it turned round, backed its thin edge into the joint, and knocked itself in, four or five blows of its thick end, harder than I have heard them tap. Grit ran out of the joint. It lay there a while, then went back to its place. It was truing the post.',
  'shim-shake': 'In the heat of the day the fine grit that comes up the face settles on the shims lying out on the bench at the stair head. Now and then one gives a quick shiver along its length, and the grit runs off it.',
  'shim-still': 'I kept still a long while near one lying out on a boulder. It stopped watching me, turned itself square again, and went back to tapping itself home, two quick knocks, a few strides from my feet.',
  'shim-brush': 'A ball of dry brush came bowling down the Way in a gust, straight at a shim lying out on a stone, and the shim went off across the sand flat and fast, the way it goes when I come too near. It does not know the brush is dead.',
  'shim-wind': 'In a hard gust the shims lying out on their stones put their struck ends down flat and stayed that way till it dropped. None of them tapped while it blew.',
  'shim-first': 'A wedge of dressed stone lying out on a boulder lifted its thick end and looked at me. It is a shim, the kind a mason taps into a joint to true a course. This one has four little pins under it to walk on.',
  'shim-slide': 'Come too close and a shim goes: flat and fast over the sand, like a stone sent skimming, straight to the next rock, where it turns itself square and lies still.',
  'shim-square': 'They lie square to the Way, every one of them. One that came down crooked turned itself, slowly, until it was true, and then tapped itself home, twice.',
  'spall-bask': 'Some way off, one chip among the dead ones flashed, and went on flashing. Its two mica flakes were half open and held up to the sun, shivering a little. When I came near it folded them away and was only a chip again.',
  'spall-first': 'A chip of stone on the Way went up as I walked by, with a little knap and a flash of something bright, turned over once in the air and came down a few strides off, a chip again. It keeps two flakes of mica folded under it.',
  'spall-tick': 'In the heat the scrub ticks: spalls knocking against each other, faster and faster, then all of them stopping at once.',
  'kite-dusk': 'At dusk they do not all go down together. One calls, lower than in the day, folds and drops away down the face; a while after, the next, calling the same; then the last. In the morning they come up again one by one, each with one call as it clears the lip, a little higher than at dusk.',
  'kite-near': 'I sat out on the landing a long while without moving. One came down anyway, onto the tall post a few strides from me, folded shut and turned on it to look along the face. It stayed as long as I kept still.',
  'kite-song': 'I sang the last of Kolu\'s stones, the one nearest the stair head, and when the notes had gone one of the kites out over the drop answered it, the wind through its hole a little higher than when they call to each other.',
  'kite-devil': 'A dust devil came walking down the last of the Way toward the lip, and one of the kites left its circle and came in over it. It turned tight round the column on open halves, not one beat, going up with the grit, and when it stood over the top the hole in it sounded, high. Then the devil fell apart and it glided back out to where it had been. Anything going up is the same to them as the face in the sun.',
  'kite-first': 'Over the drop there are things riding the warm air: thin curved leaves of fired clay, glazed on top and bare underneath. Each one is mended down the middle, and it folds on the mend to fly.',
  'kite-call': 'One went over and the wind sounded it. There is a hole pierced in the fore end of each, and the note it makes falls away, twice, like a song-stone a long way off.',
  'kite-answer': 'When one sounds, another often sounds back from further round the drop, a little lower. A note that goes out, and one that comes back. Kolu would have liked that.',
  'kite-drop': 'A kite folded shut and dropped down the face past the stair like a tile knocked off a roof. Near the bottom it opened again and rowed itself back up, slowly.',
  'kite-post': 'One of them likes the tall post at the head of the stair. It comes down while no one is near and sits folded shut, edge up, turning now and then to face somewhere else over the drop.',
  'pipe-line': 'The pipe I had kicked lay a hand\'s width out of line in the bed all day. At dusk it got up with the others. In the morning they came down one by one, and it came down true, end to end with the rest, as if it had never been moved.',
  'pipe-voice': 'A hard gust came down the old bed while the pipes lay in it end to end, and the whole line of them gave one low note, very soft, like breath across the mouth of a jar. A little sand ran out of the open end of the last one, east, the way the water would have gone.',
  'pipe-hoot': 'At dusk, with the pipes up in their loop over the gate, a hard gust came down the valley. It carried the whole loop off east, and the nearest pipe gave one long low hoot as the wind went across its bore, and shook along its length.',
  'pipe-kick': 'I put my foot against one of the pipes lying in the old bed. It rolled a hand\'s width with a hollow knock and a breath through its bore, and lay where it stopped. It did not get up.',
  'pipe-rest': 'By day the pipes lie in the old bed west of the gate, end to end, the way they were laid to carry the water. In a gust the wind goes over their open ends and one of them rolls a little. As if the water might still come.',
  'pipe-first': 'At dusk short lengths of clay pipe fly over the gate in wide loops, spinning on their length, with two thin fins to steer by. Then they all came down the old bed in a line and through the gate, hooting with the wind in them.',
  'pipe-bed': 'They always go through the gate the same way: east, low, down the old bed. The way the Long Voice went, before it sank.',
  'pipe-chime': 'As the pipes went under the lintel one after another, the clay tubes hanging there swung and knocked in the wind of them, clay calling to clay, and went on knocking after they had gone.',
  'spall-chain': 'One I put up came down right beside another lying still, and that one went up too, the knap and the flash of mica all over again, and came down a few strides further on.',
  'spall-wind': 'I put one up in the middle of a gust and the wind took it. Its flakes went open like a sail and it went twice as far as they ever do, off down the Way, and came down skittering. The ones lying out in the sun had folded flat and were holding on.',
  'spall-devil': 'A dust devil came walking down the Way through a patch of chips, and the chips went up in front of it one after another, flashing, each knap a little after the last, and were carried off on its wind. Not all chips. Spalls.',
  'spall-still': 'I stood a long time without moving among the chips. After a while one by my foot opened its flakes to the sun, as if I were only another stone.',
  'spall-ember': 'At night a cinder came down low over the chips, and where its warm light lay on the stone one of them opened its flakes a little, the way they open to the sun. It held them to the glow while the cinder hung there, and shut them when it drifted on. So it is not the dark that shuts them. It is the cold.',
  'spall-night': 'After dark I trod on a spall without seeing it. It skittered off my foot with a click, the way any chip does, and lay where it stopped. It did not open its flakes. At night they are only chips.',
  'tally-heave': 'By day I trod on one of the low heaves in the sand where a tally went down. Something under it gave a small tock, muffled, and the heave sank a little. It was back up when I passed again.',
  'tally-wind': 'A gust came down the Way and none of them would stand in it. The ones up on their edges lay down flat at once and rocked a moment like dropped dishes, and the walking ones stopped where they were. When it dropped they all stood up again, nearly together.',
  'tally-uncount': 'When I moved, the ring round me came down off its edges one after another, each tock a step lower than the last, counting me back down to nothing. Then they went.',
  'tally-broken': 'By day, where the tallies go down, there are halves of tokens lying in the sand, pale on top, the marks on them nearly gone. Counts that broke. They are kept with the others all the same.',
  'tally-cinder': 'A cinder lay open on one of Kolu\'s stones, and a tally came over from the Way, stood up on its edge at the foot of the stone facing it, and gave one tock. Counting it. Lying there, a cinder keeps still.',
  'tally-print': 'A tally came across one of my footprints in the sand, a while after I had made it. It went round to the heel, stood up on its edge facing the print and gave one tock, and went on. It counted where I had been.',
  'tally-meet': 'Two tallies met on the Way in the dark. They stood up on their edges face to face and tocked in turn, each a step higher than the last, as if they were counting each other. Then they turned their backs and went on.',
  'tally-first': 'After dark small clay tokens come up out of the sand and walk the Way on six thin legs. Each has a mark stamped in its back. The Makers counted with tokens like these.',
  'tally-edge': 'A tally stopped, stood itself up on its edge and turned round slowly where it stood, the way you turn a token in your fingers to count it. When I came close it dropped flat and hurried off.',
  'tally-count': 'I stood still a long while on the Way after dark, and the tallies came and stood round me in a ring, each one up on its edge and turning. Counting me, I think. When I moved they dropped flat and scattered.',
  'cinder-pipe': 'At night one came down across the mouth of a pipe lying in the old bed, and the inside of the pipe went dull red, like a flue, and stayed warm a while after it went. The pipes and the ash were made in the same kilns.',
  'cinder-chime': 'After dark a cinder came tumbling in under the lintel of the Low Gate and brushed one of the hanging clay tubes. The tube swung and gave a small note, and a few sparks fell off the cinder. The tubes are kiln clay too.',
  'cinder-stone': 'One left the others and came down on a stone I had sung, and lay open on top of it, breathing, for a while. The song leaves a little warmth in the stone. They know where it is better than I do.',
  'cinder-wind': 'A gust came down the Way while one lay open on a stone. It did not lift. It went bright all along its edges, like a coal blown on, and the sparks it shed went streaming off sideways into the dark.',
  'cinder-rise': 'At nightfall I watched them come up. A crack in the ground glows a while first, dull, like a coal blown on, and then one breaks out of it with a crackle and a spit of sparks, small, and grows as it climbs. Not all together: one, then another. At first light they go back down the same way.',
  'cinder-still': 'I stood still a long time at the stair head after dark. One of them came over and tumbled round me, slowly, a stride off, with its warm round sliding over the ground at my feet. When I moved it went back to the others.',
  'cinder-shy': 'I went right up to one lying on a stone. It would not stay for me. It curled, crackled, shook off a few sparks and went back up to the others, and left the stone to cool.',
  'cinder-first': 'At night flakes of ash come out of the cracks in the escarpment and tumble over the stair head, curling and uncurling. Their edges still hold a little heat. I do not know where they keep it.',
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
