'use strict';
// Starhaven (3D): curiosities. Small things to stop and look at in each place: none of them needed, each a line or two
// about the people who live there. A soft gold glint hangs over any she hasn't looked at yet; the journal counts them.
(function (S) {
  const Sd = S.side = { offered: {}, marks: {} };
  const P = (r, a) => [Math.sin(a) * r, Math.cos(a) * r];   // round the Library's well
  const LIST = [
    // the Training Ring
    { id: 'ringRack', place: 'ring', ox: () => S.ring.RX, x: 12.6, z: -7, label: 'LOOK at the practice blades', lines: [
      ['narr', 'Wooden blades on a rack, every one of them notched along the edge. Dozens of notches. Hundreds.'],
      ['garrick', 'Every notch is somebody who thought they were faster than me. Some of those are Vesper. Most of those are Vesper.', 'smile']] },
    { id: 'ringBoard', place: 'ring', ox: () => S.ring.RX, x: 12, z: 2, label: 'READ the chalk board', lines: [
      ['narr', 'A slate by the gate, the glass pit\'s times chalked on it. IRIS: four goes. GARRICK: 31.0. VESPER: "doesn\'t count, climbed the wall". THANE: "declined, with dignity".'],
      ['wren', 'Somebody has drawn a very rude picture next to Garrick\'s name.', 'smile']] },
    // the Library, one on each floor
    { id: 'libSpines', place: 'library', ox: () => S.lib.LX, x: P(8.6, 2.2)[0], z: P(8.6, 2.2)[1], lvl: 0, label: 'READ the spines', lines: [
      ['narr', '"A Natural History of Stars That Fell." "Rivers of the Dusk, and Their Tempers." "On the Proper Care of a Spymaster (Do Not Feed After Midnight)."'],
      ['wren', 'That last one is in Iris\'s handwriting.', 'smile']] },
    { id: 'libWell', place: 'library', ox: () => S.lib.LX, x: P(8.4, -1.6)[0], z: P(8.4, -1.6)[1], lvl: 1, label: 'LOOK down the well', lines: [
      ['narr', 'Three storeys of books, all the way down. On the floor at the bottom someone has left a teacup, perfectly in the middle, as though they meant it to be found.'],
      ['wren', 'Nine years in the dark, and he still had his tea.']] },
    { id: 'libNote', place: 'library', ox: () => S.lib.LX, x: P(8.6, 0.9)[0], z: P(8.6, 0.9)[1], lvl: 2, label: 'READ the note pinned to the shelf', lines: [
      ['narr', 'A note in a small, square hand. "THANE. The glass has got into the poetry. I am not fighting it for the poetry. C."'],
      ['narr', 'Underneath, in a different hand: "Coward." And under that, the first hand again: "Yes."']] },
    // the rooftops
    { id: 'roofView', place: 'roofs', ox: () => S.roofs.OX || 1800, x: -2.8, z: -2.6, y: 6, label: 'LOOK out over the city', lines: [
      ['narr', 'All of Starhaven at once: the lamps in the streets, the river carrying them, the Dusk House on its hill with every window lit.'],
      ['vesper', 'Pretty, isn\'t it. Every one of those lights is somebody who doesn\'t know what\'s coming up the north face. Keep up, painter.']] },
    { id: 'roofBirds', place: 'roofs', ox: () => S.roofs.OX || 1800, x: -3.2, z: 23.2, y: 6.8, label: 'LOOK at the pigeon coop', lines: [
      ['narr', 'A coop on the roof, full of sleepy grey birds. Each one has a tiny brass tube on its leg.'],
      ['wren', 'These are his, aren\'t they. Every one of them is a letter.', 'surprise']] },
    // the north wall
    { id: 'wallName', place: 'wall', ox: () => S.wall.WX || 2100, x: 16, z: -1.4, y: 6, label: 'LOOK at the carving in the parapet', lines: [
      ['narr', 'Letters cut into the stone, old and worn smooth: five names, and under them, newer, a sixth line left empty.'],
      ['wren', 'They left room.', 'shy']] },
    // Starhaven itself, between the parts
    { id: 'cityBoard', place: 'starhaven', ox: () => S.star.SX, x: -4.4, z: 5.2, y: 0, label: 'READ the notice board', lines: [
      ['narr', 'Notices, pinned over notices. LOST: ONE NAME, ANSWERS TO MARGIT, REWARD. FOUND: ONE NAME, NOT MARGIT. And, newer, in the Dusk House\'s violet ink: GLASS SEEN ON THE NORTH ROAD. DO NOT TOUCH IT. DO NOT LISTEN TO IT.'],
      ['wren', 'Listen to it?', 'worry']] },
    { id: 'cityMural', place: 'starhaven', ox: () => S.star.SX, x: 0, z: 48, y: 0, label: 'LOOK at the mural', lines: [
      ['narr', 'Her mural, on the wall at the top of the square: the first thing she painted in this city, the night the lamps came back. Someone has put flowers at the foot of it.'],
      ['narr', 'Someone else has added, very small, in the corner, a cat. It is not a good cat. It is clearly a loving one.']] },
    { id: 'cityBanner', place: 'starhaven', ox: () => S.star.SX, x: 4.4, z: 11.9, y: 0, label: 'LOOK at the banner', lines: [
      ['narr', 'The Dusk House\'s banner, violet and silver: a crescent, and round it the stars of the Houses. The stars were grey the night she came. They are silver again, all but one, which is a little brighter than the others.'],
      ['wren', '...That one\'s new.', 'surprise']] },
    { id: 'cityShrine', place: 'starhaven', ox: () => S.star.SX, x: -4.4, z: -14.9, y: 0, label: 'LOOK at the little shrine', lines: [
      ['narr', 'A niche in a house front, full of stubs of candle and slips of paper. On each slip, a name, written by its owner the morning after they got it back.'],
      ['narr', 'She does not add hers. She is not sure, yet, which one it would be.']] },
    { id: 'cityPalace', place: 'starhaven', ox: () => S.star.SX, x: 8, z: 49, y: 0, label: 'LOOK up at the palace', lines: [
      ['narr', 'The Dusk House\'s palace, on its crag above the city, every window lit. Caelum\'s, mostly, though he hardly sleeps there. He says it is too big to be anyone\'s home.'],
      ['wren', 'The Five\'s house is better.', 'smile']] },
    // the Five's house
    { id: 'houseFire', place: 'house', ox: () => S.house.HX, x: -4.3, z: -4.6, label: 'WARM your hands at the fire', lines: [
      ['narr', 'The fire has been built properly, the way Father built them before his hands went. She holds her hands to it until they ache, and then a little longer.']] },
    { id: 'houseWindow', place: 'house', ox: () => S.house.HX, x: -5, z: 4.9, label: 'LOOK out at the lit city', lines: [
      ['narr', 'The whole of Starhaven, lit, and quiet, and safe tonight because of a wall she stood on.'],
      ['wren', 'Somewhere south of all that, Nessa is lighting the lamp for Lissa. I hope.', 'worry']] },
    { id: 'houseBooks', place: 'house', ox: () => S.house.HX, x: 6.3, z: -1, label: 'LOOK at the books on the table', lines: [
      ['narr', 'A tower of books at the end of the long table, each with a feather marking the place. The top one is a book of children\'s stories, very worn.'],
      ['wren', 'Thane reads these?', 'surprise'], ['narr', 'In the margins, in his square hand: "This bit is wrong. Dragons are much more polite."']] },
  ];
  Sd.LIST = LIST;
  const found = () => (S.save.get().found || {});
  Sd.count = () => { const f = found(); return { found: LIST.filter(q => f[q.id]).length, total: LIST.length }; };
  // when she comes into a place, its curiosities appear: a thing to interact with and a glint over each she hasn't seen
  Sd.offer = function (place) {
    const qs = LIST.filter(q => q.place === place); if (!qs.length || S.story.things.some(t => t.id === 'side-' + qs[0].id)) return; Sd.offered[place] = 1; const f = found();   // a part started again puts them back
    for (const q of qs) {
      const x = q.ox() + q.x, z = q.z, y = q.lvl != null ? S.lib.LVY[q.lvl] : q.place === 'starhaven' ? S.world.height(x, z) : q.y || 0;
      S.story.things.push({ id: 'side-' + q.id, x, z, r: 1.8, weak: true, lvl: q.lvl, label: q.label, fn: () => look(q) });
      if (!f[q.id] && !Sd.marks[q.id] && S.gfx.glowSprite) { const g = S.gfx.glowSprite('#ffd890', 0.7, 0.75); g.position.set(x, y + 1.5, z); g.userData.y0 = y + 1.5; g.userData.lvl = q.lvl; S.gfx.scene.add(g); Sd.marks[q.id] = g; }
    }
  };
  async function look(q) {
    for (const [who, text, ex] of q.lines) await S.ui.say(who, text, ex);
    const f = found(); if (!f[q.id]) { f[q.id] = 1; S.save.put('found', f); const m = Sd.marks[q.id]; if (m) { S.gfx.scene.remove(m); delete Sd.marks[q.id]; }
      const c = Sd.count(); S.ui.tip('Curiosity ' + c.found + ' of ' + c.total + ' found. The journal keeps them.', 2600); setTimeout(() => S.story.spark && S.story.spark('cur:' + q.id), 1400); }
  }
  Sd.tick = function (dt) {
    const t = S.now || 0; for (const id in Sd.marks) { const g = Sd.marks[id]; g.position.y = g.userData.y0 + Math.sin(t * 2 + g.id) * 0.12; g.material.opacity = 0.55 + Math.sin(t * 3 + g.id) * 0.2;
      g.visible = g.userData.lvl == null || g.userData.lvl === S.lib.lvl; }
  };
})(window.SH);
