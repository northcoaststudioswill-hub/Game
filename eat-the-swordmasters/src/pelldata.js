// Pell's half of the game, as tables: what each blade does once it has been caught, what Pell collects, what people do for it when
// they are given their sword back, and what lasts. Rules only, no DOM. The words people say are in pelltalk.js.
//
// A scabbard has no sword. It catches one, on the gold, and has it for a while. Every blade has three draws:
//   q  quick: tapped          s  still: held until the foot is down          h  hopping: in the air, or just out of it
//   sh shape: arc { r, a }, line { len, w }, disc { r, at: how far in front }
//   d harm, p stance, go: how far it carries you, n: how many times it lands, late: it lands again after so long (lk: by how much)
//   back: from behind them as well, pull, push, shots, ring, bed: what it leaves on the floor, slow, stun, heal, wait: more the longer you stood
const arc = (r, a) => ({ t: 'arc', r, a }),
  line = (len, w) => ({ t: 'line', len, w }),
  disc = (r, at = 0) => ({ t: 'disc', r, at });
const D = (name, sh, d, p, o = {}) => ({ name, sh, d, p, ...o });

// ---------------------------------------------------------------- the common creatures, by kind of blade
export const DRAWS = {
  rush: { name: 'A Reed Blade', col: 0xff4a2e, d: 'Quick and wide. It would like to be asked twice.', q: D('Swish', arc(2.9, 2.6), 22, 14), s: D('All the Reeds', arc(4.0, 3.4), 54, 42), h: D('Down the Bank', arc(3.0, 3.0), 30, 22, { push: 3 }) },
  stilt: { name: 'A Stilt’s Spear', col: 0xffa51f, d: 'Very long, very straight.', q: D('Prod', line(5.2, 1.1), 22, 14), s: D('Across the Room', line(9.5, 1.3), 58, 42), h: D('From Above', line(5.0, 1.5), 32, 26, { stun: 0.4 }) },
  heavy: { name: 'A Barnacle’s Cleaver', col: 0xf7a59b, d: 'Slow to pick up. Hard to put down.', q: D('Drop It', arc(3.0, 2.2), 26, 30), s: D('The Whole Rock', arc(3.7, 2.9), 54, 72, { stun: 0.5 }), h: D('Low Tide', disc(2.9), 34, 46, { push: 5 }) },
  ribbon: { name: 'A Ribbon', col: 0xff4f8b, d: 'Goes through people and out the other side.', q: D('Through', line(4.2, 1.4), 24, 18, { go: 3.0 }), s: D('Through All of Them', line(8.4, 1.9), 58, 44, { go: 5.6 }), h: D('Over and Through', line(5.0, 1.6), 28, 18, { go: 4.6 }) },
  light: { name: 'A Bit of Light', col: 0x23c7c0, d: 'It was thrown at you. It would like to go home.', q: D('Glint', arc(2.4, 2.0), 13, 8, { shots: { n: 1, d: 15, p: 12 } }), s: D('Let Them Out', disc(2.3), 20, 14, { shots: { n: 5, d: 15, p: 11 } }), h: D('Falling Star', disc(2.0), 18, 14, { shots: { n: 2, d: 15, p: 12 } }) },
  bell: { name: 'A Ring', col: 0xffc21f, d: 'A sound, in a scabbard. Goes out again in every direction.', q: D('Ting', disc(2.4), 18, 18), s: D('Vespers', disc(3.0), 32, 36, { ring: { max: 8, d: 26, p: 34 } }), h: D('Dropped', disc(2.4), 24, 24, { stun: 0.7 }) },
  drop: { name: 'A Snapper’s Weight', col: 0x2f9a6a, d: 'It only knows down.', q: D('Bump', disc(1.9, 1.5), 22, 20), s: D('Everything Down', disc(3.3, 1.2), 52, 52, { stun: 0.6 }), h: D('Down', disc(3.2), 40, 40, { push: 4 }) },
  hook: { name: 'A Hook', col: 0xff4f6b, d: 'Brings people over.', q: D('Come Here', line(6.0, 1.2), 18, 14, { pull: 4 }), s: D('All of You', arc(6.2, 2.4), 48, 42, { pull: 6, stun: 0.5 }), h: D('Unhook', arc(3.2, 3.2), 28, 20, { pull: 2 }) },
  burr: { name: 'A Burr', col: 0xff5fa8, d: 'Goes round. Does not stop when told.', q: D('Once Round', disc(2.5), 23, 18), s: D('Round and Round', disc(3.3), 22, 18, { n: 3 }), h: D('Bowled', disc(2.5), 16, 12, { n: 2, go: 3 }) },
  snips: { name: 'A Pair of Snips', col: 0xc9a0ff, d: 'Two halves that never agreed. Leaves long seams.', q: D('Snip', arc(2.8, 1.6), 20, 12, { seam: 1.8 }), s: D('Cut It Out', arc(3.6, 2.4), 28, 21, { n: 2, seam: 1.8 }), h: D('Hem', arc(3.0, 2.6), 26, 16, { seam: 1.8 }) },

  // ---------------------------------------------------------------- the seventeen
  reed: { m: 1, name: 'Weight in the Back Foot', col: 0xff3b2f, d: 'One leg, one cut, a very long way.', q: D('Heron', line(5.6, 1.1), 28, 18), s: D('A Hundred Years', line(10.5, 1.3), 66, 44), h: D('Two Birds', line(6.0, 1.6), 24, 18, { n: 2 }) },
  toad: { m: 1, name: 'The Verdict', col: 0x9be04a, d: 'The longer it was considered, the worse it is.', q: D('An Interruption', line(6.4, 1.1), 24, 18, { pull: 4 }), s: D('Guilty', disc(3.9, 1.0), 54, 60, { wait: 0.6, stun: 0.6 }), h: D('Order', disc(3.4), 40, 44, { stun: 0.6 }) },
  abbot: { m: 1, name: 'The Procession', col: 0xffb65c, d: 'Goes past, and does not apologise.', q: D('Penance', arc(3.4, 2.8), 28, 40), s: D('The Procession', line(8.5, 2.6), 58, 70, { go: 7.4, push: 5 }), h: D('Bell Tower', disc(3.0), 36, 44, { ring: { max: 6, d: 16, p: 20 } }) },
  cook: { m: 1, name: 'The Big Ladle', col: 0xffc93d, d: 'Whatever is in it is hot.', q: D('A Taste', arc(3.2, 2.8), 26, 20), s: D('Second Helping', disc(3.2, 1.4), 48, 34, { bed: { r: 3, t: 3, d: 9 } }), h: D('Spilt', disc(2.6), 30, 22, { bed: { r: 2.3, t: 2, d: 7 } }) },
  thread: { m: 1, name: 'Both of Them', col: 0xff4f8b, d: 'One of you cuts. So does the other one of you.', q: D('One', arc(3.0, 2.4), 24, 16, { late: 0.22, lk: 0.6 }), s: D('And the Other', arc(3.7, 3.0), 50, 32, { back: 1, late: 0.3, lk: 0.6 }), h: D('Swap', line(4.6, 1.8), 28, 18, { go: 4.2, late: 0.22, lk: 0.6 }) },
  puppet: { m: 1, name: 'The Loose String', col: 0xff3b2f, d: 'Pull it, and everybody comes.', q: D('A Tug', line(6.0, 1.3), 24, 16, { pull: 5 }), s: D('Everybody on Stage', disc(6.2), 44, 34, { pull: 7, stun: 0.6 }), h: D('Drop the Bar', disc(2.8), 38, 36, { stun: 0.5 }) },
  lamp: { m: 1, name: 'The Long Wick', col: 0xffc93d, d: 'Burns at both ends. Throws the middle.', q: D('Strike a Light', arc(3.0, 2.2), 20, 14, { shots: { n: 1, d: 17, p: 13 } }), s: D('Five Lamps', disc(2.8), 28, 20, { shots: { n: 5, d: 17, p: 12 } }), h: D('Lights Out', disc(2.8), 30, 24, { shots: { n: 2, d: 17, p: 12 } }) },
  moth: { m: 1, name: 'The Last Bow', col: 0xff3f6b, d: 'Looks marvellous. Hurts afterwards.', q: D('Entrance', line(4.8, 1.4), 24, 16, { go: 3.6 }), s: D('The Last Bow', line(8.4, 1.8), 48, 30, { go: 7.4, late: 0.45, lk: 0.7 }), h: D('Flowers', disc(3.0), 30, 20, { heal: 4 }) },
  first: { m: 1, name: 'What Is Left of Nine', col: 0xff2f4e, d: 'Has a taste for it.', q: D('A Mouthful', arc(3.3, 3.0), 28, 20, { pull: 2 }), s: D('Sit Down', disc(4.3), 60, 46, { pull: 4, heal: 7 }), h: D('Still Hungry', disc(3.1), 36, 28, { heal: 3 }) },
  horse: { m: 1, name: 'The Charge', col: 0xffa51f, d: 'It has already started.', q: D('Trot', line(4.6, 1.7), 24, 18, { go: 3.8, push: 4 }), s: D('The Charge', line(9.8, 2.2), 74, 74, { go: 6.6, push: 4 }), h: D('Jump', line(6.0, 2.0), 36, 30, { go: 5.4, push: 4 }) },
  pen: { m: 1, name: 'A Strong Letter', col: 0x7de3ff, d: 'Sent. Not to be sent again.', q: D('A Note', arc(2.4, 1.8), 12, 8, { shots: { n: 3, d: 10, p: 8 } }), s: D('Yours Faithfully', line(4.0, 1.4), 26, 20, { shots: { n: 1, d: 52, p: 40, big: 1 } }), h: D('Postscript', disc(2.2), 20, 14, { shots: { n: 3, d: 11, p: 9 } }) },
  house: { m: 1, name: 'The Front Door', col: 0xffecd2, d: 'Shut, on whoever was in it.', q: D('Not Today', arc(3.0, 2.4), 24, 34, { push: 6 }), s: D('No Vacancies', arc(4.5, 3.3), 50, 84, { push: 8, stun: 0.5 }), h: D('The Stairs', disc(3.0), 34, 40, { push: 5 }) },
  clay: { m: 1, name: 'A Bit More Clay', col: 0xd98a5a, d: 'Gets bigger every time round.', q: D('Thumb', arc(3.0, 2.6), 25, 22), s: D('And a Bit More', arc(3.0, 6.2), 21, 18, { n: 3, grow: 0.35 }), h: D('Slump', disc(3.0), 30, 28, { bed: { r: 2.8, t: 3, d: 5, slow: 1 } }) },
  clock: { m: 1, name: 'Half Past', col: 0xffc400, d: 'Lands now, and again when it is due.', q: D('Tick', arc(3.0, 2.2), 22, 16, { late: 0.5, lk: 0.8 }), s: D('The Hour', disc(3.5), 42, 34, { late: 0.8, lk: 1, slow: 2.2 }), h: D('Tock', disc(2.7), 26, 22, { late: 0.5, lk: 0.8 }) },
  grower: { m: 1, name: 'The Pruning Hook', col: 0x5fae3c, d: 'Everything comes towards it in the end.', q: D('Dead Head', arc(3.6, 2.0), 26, 18, { pull: 3 }), s: D('A Long Row', line(10, 2.0), 54, 40, { pull: 7 }), h: D('Heeled In', disc(2.8), 30, 24, { bed: { r: 2.6, t: 3.5, d: 8 } }) },
  onion: { m: 1, name: 'Coat After Coat', col: 0xc9a0ff, d: 'You think that is the last of it.', q: D('One Off', arc(2.9, 2.6), 14, 9, { n: 2 }), s: D('All of Them', arc(3.6, 3.4), 18, 14, { n: 4 }), h: D('Thrown Over', disc(2.9), 16, 11, { n: 2, slow: 1.2 }) },
  joiner: { m: 1, name: 'The Long Plane', col: 0xb5733c, d: 'Takes a little off, all the way along.', q: D('Knock It In', disc(2.1, 1.7), 30, 34, { stun: 0.4 }), s: D('All the Way Along', line(11, 2.2), 66, 50, { go: 4 }), h: D('One More Step', disc(3.1), 40, 40, { ring: { max: 6, d: 14, p: 16 } }) },

  // ---------------------------------------------------------------- the eleven that the wet one carries, when it is the wet one you catch
  y_drowned: { y: 1, name: 'Hers', col: 0x7de3ff, d: 'It knows where it is. It has known since the first inch.', q: D('Whoosh', arc(3.4, 2.8), 30, 22), s: D('And Then the Bit Where She Drops It', arc(4.6, 3.6), 74, 54), h: D('Sorry, Pell', arc(3.6, 3.4), 46, 34) },
  y_needle: { y: 1, name: 'Heron’s Needle', col: 0xffd9a0, d: 'Thin enough to whistle.', q: D('Stitch', line(6.2, 0.9), 28, 16), s: D('Baste', line(11, 1.0), 64, 36, { seam: 1.4 }), h: D('Darn', line(6.0, 1.2), 22, 14, { n: 2, seam: 1.4 }) },
  y_penance: { y: 1, name: 'Penance', col: 0xff9a5c, d: 'It hardly fits. It minds that less than you do.', q: D('One', arc(3.4, 2.8), 32, 52), s: D('And Two', arc(4.2, 3.4), 62, 76, { stun: 0.6 }), h: D('Amen', disc(3.2), 42, 58) },
  y_pair: { y: 1, name: 'Left and Right', col: 0xff9ad0, d: 'Two swords. One scabbard. Somebody will have to sit on a lap.', q: D('Left', arc(2.9, 2.4), 14, 9, { n: 2 }), s: D('Both', disc(3.4), 18, 13, { n: 4 }), h: D('Right', arc(3.0, 3.0), 15, 10, { n: 2 }) },
  y_wick: { y: 1, name: 'The Wick', col: 0xffd23d, d: 'It is quite light in here now.', q: D('Spark', arc(3.0, 2.2), 22, 14, { shots: { n: 1, d: 16, p: 12 } }), s: D('Read by It', arc(3.8, 3.0), 40, 26, { shots: { n: 3, d: 16, p: 12 } }), h: D('Snuffed', disc(2.7), 30, 22, { bed: { r: 2.2, t: 2, d: 7 } }) },
  y_stub: { y: 1, name: 'The Unfinished Sword', col: 0xe8ffd0, d: 'There is a great deal of room left over.', q: D('A Start', arc(2.5, 2.6), 28, 20), s: D('The Rest of It', arc(4.6, 3.0), 60, 46, { wait: 0.8 }), h: D('Nearly', arc(2.8, 3.0), 38, 28) },
  y_oar: { y: 1, name: 'The Oar', col: 0xb5733c, d: 'Drips.', q: D('Push Off', arc(3.6, 2.6), 26, 28, { push: 6 }), s: D('Pull', arc(4.9, 3.3), 54, 50, { push: 7 }), h: D('Splash', disc(3.4), 36, 34, { push: 6 }) },
  y_clapper: { y: 1, name: 'The Clapper', col: 0xffc21f, d: 'You ring for some time afterwards.', q: D('One O’Clock', arc(3.2, 2.4), 26, 32), s: D('All Twelve', disc(3.4), 42, 48, { ring: { max: 8, d: 22, p: 28 } }), h: D('Late for Tea', disc(3.0), 34, 40, { stun: 0.6 }) },
  y_reply: { y: 1, name: 'The Reply', col: 0x8dffd0, d: 'It waits for them to finish.', q: D('Quite', arc(3.2, 2.2), 30, 20), s: D('As I Was Saying', arc(4.2, 3.0), 62, 44, { late: 0.35, lk: 0.5 }), h: D('Interrupting', line(5.4, 1.5), 38, 26, { go: 4 }) },
  y_question: { y: 1, name: 'The Question', col: 0xffb0d8, d: 'Is it? In here? Is it what?', q: D('Who', line(5.2, 1.4), 26, 16, { pull: 4 }), s: D('What For', arc(6.0, 2.6), 52, 36, { pull: 6, late: 0.4, lk: 0.5 }), h: D('Where', arc(3.4, 3.2), 34, 24, { pull: 3 }) },
  y_after: { y: 1, name: 'Afterwards', col: 0xc9a0ff, d: 'You will feel it later.', q: D('In a Minute', arc(3.2, 2.6), 14, 10, { late: 0.45, lk: 1.8 }), s: D('In the Morning', arc(4.4, 3.4), 30, 22, { late: 0.7, lk: 1.9 }), h: D('On the Way Home', disc(3.0), 18, 14, { late: 0.5, lk: 1.8 }) },
}; // prettier-ignore
export const MODES = { q: 'Quick', s: 'Still', h: 'Hopping' };
// whose blade is whose, when it is only a small one. Anybody not here is worked out from the shape of the blow
export const KIND = {
  skit: 'rush', hop: 'rush', draft: 'snips', pip: 'rush', pea: 'rush', snuff: 'rush', guest: 'rush', hat: 'rush', half: 'stilt',
  spear: 'stilt', brolly: 'stilt', stitch: 'stilt', pane: 'stilt', bunting: 'stilt', plank: 'heavy',
  shell: 'heavy', crock: 'heavy', nod: 'heavy', hinge: 'heavy', moor: 'heavy', post: 'heavy', doze: 'heavy', second: 'heavy',
  eel: 'ribbon', kite: 'ribbon', cask: 'burr', top: 'burr', urchin: 'burr', nettle: 'burr',
  jelly: 'light', nurse: 'light', daub: 'light', skim: 'light', bell: 'bell', drum: 'bell', bellow: 'bell',
  clam: 'drop', pod: 'drop', tock: 'drop', plumb: 'drop', limp: 'drop', angler: 'hook', ladle: 'hook', splice: 'snips', snip: 'snips', ditto: 'light',
}; // prettier-ignore
export const KINDS = Object.keys(DRAWS).filter((k) => !DRAWS[k].m && !DRAWS[k].y);

// ---------------------------------------------------------------- what Pell finds on the stairs, and what each is for
// f: which drawer it goes in. deep: only for something that was hard. g: its picture
export const FAMILY = {
  lining: { name: 'Lining', of: 'catching' },
  lacquer: { name: 'Lacquer', of: 'being hit' },
  strap: { name: 'Strap', of: 'when you are empty' },
  thread: { name: 'Thread', of: 'the click' },
  buckle: { name: 'Buckle', of: 'the draw' },
};
export const FINDS = [
  { id: 'felt', f: 'lining', name: 'Felt Lining', desc: 'You have a third longer to catch a blow.', g: 'M8 10h32v28H8zM8 20q8-6 16 0t16 0M8 30q8-6 16 0t16 0' },
  { id: 'damp', f: 'lining', name: 'A Damp Lining', desc: 'What you catch stays with you twice as long.', g: 'M12 6v24q0 12 12 12t12-12V6M20 22q4 6 0 10-5-4 0-10zM30 14q3 5 0 8-4-3 0-8z' },
  { id: 'wax', f: 'lining', name: 'A Candle End', desc: 'Every blow you catch mends 3.', g: 'M18 20h12v22H18zM24 20v-6M24 4q6 6 0 10-6-4 0-10z' },
  { id: 'spout', f: 'lining', name: 'A Tin Mouthpiece', desc: 'Catching a blow blows a note at everybody close by.', g: 'M6 20h10L34 8v32L16 28H6zM40 16q4 8 0 16' },
  { id: 'magnet', f: 'lining', name: 'A Horseshoe Magnet', desc: 'Whoever you catch from is pulled up close, and stays surprised.', g: 'M12 6v20a12 12 0 0 0 24 0V6h-8v20a4 4 0 0 1-8 0V6zM12 14h8M28 14h8' },
  { id: 'bottom', f: 'lining', deep: 1, name: 'A False Bottom', desc: 'Catch another while you still have one, and it waits underneath for its turn.', g: 'M10 6h28v36H10zM10 28h28M18 34h12' },
  { id: 'glove', f: 'lining', deep: 1, name: 'An Oven Glove', desc: 'The first red blow in every room can be caught like a gold one.', g: 'M14 42V18q0-12 9-12t9 12v4q8-6 9 2-2 8-9 12v6zM14 34h18' },
  { id: 'coat', f: 'lacquer', name: 'Another Coat', desc: '25 more health.', g: 'M8 18q16-12 32 0v22H8zM8 26q16-12 32 0M8 34q16-12 32 0' },
  { id: 'varnish', f: 'lacquer', name: 'Yacht Varnish', desc: 'Held shut, gold blows hardly hurt, and whoever hit you loses their balance a little.', g: 'M12 14h24v28H12zM16 14V8h16v6M18 24h12M18 32h12' },
  { id: 'cracks', f: 'lacquer', name: 'Gold in the Cracks', desc: 'Below 40% health, your draws hit 45% harder.', g: 'M24 4l-6 14 8 6-10 8 4 12M26 24l12 6M18 18L6 22' },
  { id: 'button', f: 'lacquer', name: 'A Spare Button', desc: 'Once a floor, a blow that would have finished you costs the button instead.', g: 'M24 6a18 18 0 1 0 1 0zM18 18a2 2 0 1 0 1 0M30 18a2 2 0 1 0 1 0M18 30a2 2 0 1 0 1 0M30 30a2 2 0 1 0 1 0' },
  { id: 'rubber', f: 'lacquer', name: 'A Rubber Foot', desc: 'You can hop twice before you have to stand still.', g: 'M14 8h20v14q8 4 8 12H6q0-8 8-12zM6 38h36' },
  { id: 'mat', f: 'lacquer', name: 'A Doormat', desc: 'Everybody near where you land knows that you have arrived.', g: 'M4 30h40v8H4zM10 24V10M18 24V6M30 24V6M38 24V10' },
  { id: 'umbrella', f: 'lacquer', deep: 1, name: 'Somebody’s Umbrella', desc: 'Hop through a blow and it does them the harm that it meant for you.', g: 'M6 24q18-26 36 0-9-5-12 0-6-5-12 0-3-5-12 0zM24 24v14q0 5-6 4' },
  { id: 'long', f: 'strap', name: 'A Longer Strap', desc: 'The strap reaches half as far again, and mends you 1 each time it tells.', g: 'M6 36Q28 40 30 24T44 8M40 6l5 1-2 6' },
  { id: 'brass', f: 'strap', name: 'A Brass Buckle', desc: 'The strap hits more than twice as hard. Every third time it stops them.', g: 'M8 12h32v24H8zM16 18h16v12H16zM24 24h16' },
  { id: 'manners', f: 'strap', name: 'Good Manners', desc: 'Whoever you touch with the strap answers at once, and in gold.', g: 'M10 40q0-14 14-14t14 14M24 24a8 8 0 1 0 0-16 8 8 0 0 0 0 16M34 10h8M38 6v8' },
  { id: 'stud', f: 'strap', name: 'A Collar Stud', desc: 'The shove goes further, stuns, and knocks thrown things out of the air.', g: 'M24 8a7 7 0 1 0 1 0zM20 20h8v10h-8zM14 30h20v8H14z' },
  { id: 'fingers', f: 'strap', deep: 1, name: 'Light Fingers', desc: 'Every so often the strap comes back with somebody’s blade on the end of it.', g: 'M10 40V20q0-3 3-3t3 3v-8q0-3 3-3t3 3v-2q0-3 3-3t3 3v4q0-3 3-3t3 3v16l-6 10z' },
  { id: 'red', f: 'thread', name: 'Red Thread', desc: 'Your seams hold half as much again.', g: 'M12 8h24v8H12zM12 32h24v8H12zM16 16q14 4 14 8t-14 8M20 16l12 16' },
  { id: 'wide', f: 'thread', name: 'A Slow Zip', desc: 'You have twice as long to click cleanly.', g: 'M24 4v20M18 8h12M18 14h12M18 20h12M20 24h8v10h-8zM24 34v8' },
  { id: 'darn', f: 'thread', name: 'A Darning Egg', desc: 'Every seam that you close mends 3.', g: 'M24 6q14 8 14 20T24 42 10 34 10 26 24 6zM14 28h20M20 18v20M28 18v20' },
  { id: 'running', f: 'thread', name: 'Running Stitch', desc: 'Closing one seam opens another in whoever is standing next to them.', g: 'M4 34h8M18 34h8M32 34h8M4 20q10-12 20 0t20 0' },
  { id: 'gather', f: 'thread', name: 'A Drawstring', desc: 'The click pulls everybody that you have cut into a heap, and stops them.', g: 'M10 16q14-10 28 0l4 24H6zM10 16q14 8 28 0M24 20v14M18 38l6-6 6 6' },
  { id: 'zip', f: 'thread', deep: 1, name: 'Home Again', desc: 'Click cleanly and the blade that you drew comes back, with one cut left in it.', g: 'M8 24L24 8l16 16M14 22v18h20V22M20 40V28h8v12' },
  { id: 'sink', f: 'buckle', name: 'A Sinker', desc: 'Your foot goes down in half the time.', g: 'M24 4v10M16 14h16l6 26H10zM20 26h8' },
  { id: 'breath', f: 'buckle', name: 'A Held Breath', desc: 'Past still, every moment you wait is worth more. Up to 70% harder.', g: 'M6 24q8-10 18 0t18 0M24 6v10M24 32v10' },
  { id: 'quick', f: 'buckle', name: 'A Snap Fastener', desc: 'Quick draws hit 45% harder, and you are ready again sooner.', g: 'M28 4L10 26h12l-4 18 20-24H26z' },
  { id: 'tassel', f: 'buckle', name: 'A Tassel', desc: 'Everything you draw reaches a fifth further.', g: 'M20 6h8v10h-8zM18 16h12v6H18zM16 22l2 20M22 22v20M28 22v20M32 22l-2 20' },
  { id: 'air', f: 'buckle', name: 'A Pocket Spring', desc: 'Hopping draws hit 45% harder, and do not use up a hop.', g: 'M14 40l20-6-20-6 20-6-20-6 20-6-10-4' },
  { id: 'word', f: 'buckle', deep: 1, name: 'The First Word', desc: 'Cut somebody while they glint, and it is half as hard again and shakes them badly.', g: 'M6 8h36v24H22l-10 9v-9H6zM16 16v8M24 16v8M32 16v8' },
  { id: 'both', f: 'buckle', deep: 1, name: 'A Second Buckle', desc: 'Drawn from still, the last cut in a blade is never spent. It takes a moment to come back.', g: 'M6 10h16v12H6zM26 26h16v12H26zM14 22v8h12M34 26v-8H22' },
]; // prettier-ignore
export const FIND = Object.fromEntries(FINDS.map((f) => [f.id, f]));
// two that go together are folded into one, and it is better than both of them were
export const FOLDS = [
  { id: 'drawer', of: ['felt', 'wax'], name: 'The Good Drawer', desc: 'Every third blow that you catch without being hurt mends 14.' },
  { id: 'compass', of: ['magnet', 'gather'], name: 'True North', desc: 'Whoever you catch from drags all of their friends along.' },
  { id: 'kettle', of: ['spout', 'damp'], name: 'A Kettle', desc: 'While you have a blade, it sings: everybody close by loses their balance.' },
  { id: 'heirloom', of: ['cracks', 'coat'], name: 'An Heirloom', desc: 'The gold in the cracks counts from three quarters of your health down.' },
  { id: 'trampoline', of: ['rubber', 'mat'], name: 'A Trampoline', desc: 'Landing on somebody gives you both hops back, and does as much as a cut.' },
  { id: 'reins', of: ['long', 'manners'], name: 'Reins', desc: 'The strap touches everybody in front of you at once.' },
  { id: 'belt', of: ['brass', 'stud'], name: 'A Good Belt', desc: 'Empty, you hit as hard as somebody who is not.' },
  { id: 'tailor', of: ['red', 'running'], name: 'The Tailor', desc: 'Every draw opens a seam in everybody within reach of it, cut or not.' },
  { id: 'evening', of: ['darn', 'wide'], name: 'An Evening In', desc: 'A clean click mends 4 more, whoever was in it.' },
  { id: 'anchor', of: ['sink', 'breath'], name: 'An Anchor', desc: 'While your foot is down, nothing moves you and blows hurt half as much.' },
  { id: 'jack', of: ['quick', 'air'], name: 'Jack in the Box', desc: 'A hopping draw costs the blade nothing if it sends somebody home.' },
  { id: 'answer', of: ['word', 'glove'], name: 'An Answer to That', desc: 'Cutting somebody off mid-glint gives you their blade as well.' },
]; // prettier-ignore
export const FOLD = Object.fromEntries(FOLDS.map((f) => [f.id, f]));

// ---------------------------------------------------------------- what the seventeen do for you, if you give it back handle first
export const MENDS = {
  reed: { name: 'A Back Foot', desc: 'Standing still, you have longer to catch.' },
  toad: { name: 'No Hurry', desc: 'Stand still for a second and the next draw is half as hard again.' },
  abbot: { name: 'A Plate, Riveted On', desc: '35 more health.' },
  cook: { name: 'A Hot Water Bottle', desc: 'Every room that goes quiet mends 10.' },
  thread: { name: 'Somebody Behind You', desc: 'Every third blow that you catch is answered from behind them.' },
  puppet: { name: 'A Loose String', desc: 'Draws on somebody nobody has touched are 60% harder.' },
  lamp: { name: 'A Night Light', desc: 'Every blow that you catch lets out a small flame, which goes and finds somebody.' },
  moth: { name: 'A Clean Sheet', desc: 'Five caught or hopped without being hurt mends 12.' },
  first: { name: 'A Place at the Table', desc: 'Once a room, a blow that would have finished you does not.' },
  horse: { name: 'A Good Start', desc: 'The first draw in every room is still already, and 60% harder.' },
  pen: { name: 'A Forwarding Address', desc: 'Anything you spit comes back, with one cut left in it.' },
  house: { name: 'The Box Room', desc: 'A blade can hold one more cut.' },
  clay: { name: 'Soft Corners', desc: 'Everything hurts 14% less.' },
  clock: { name: 'Five More Minutes', desc: 'Blades stay half as long again, and you have longer to click cleanly.' },
  grower: { name: 'Tied Up Neatly', desc: 'Your seams hold a third more.' },
  onion: { name: 'The Outside One', desc: 'The first blow in every room costs nothing.' },
  joiner: { name: 'One More Step', desc: 'Your hops come back much sooner.' },
}; // prettier-ignore

// ---------------------------------------------------------------- what lasts. Buttons are what it is paid for in; there is one down the back of most things
export const LASTS = [
  { id: 'hook', name: 'A hook by the door', cost: 3, desc: 'Take one blade off the rack with you. It is there at the start of every floor.' },
  { id: 'coat1', name: 'A fresh coat', cost: 3, desc: '12 more health, for good.' },
  { id: 'pocket', name: 'A pocket', cost: 4, desc: 'Set out with one thing already found.' },
  { id: 'kettle0', name: 'The kettle on', cost: 4, desc: 'You mend a little more between rooms.' },
  { id: 'look', name: 'A second look', cost: 5, desc: 'Once a floor, ask what else there is.' },
  { id: 'coat2', name: 'Another coat', cost: 6, desc: '14 more health, for good.', after: 'coat1' },
  { id: 'heel', name: 'A new heel', cost: 6, desc: 'Your hops come back a little sooner.' },
  { id: 'cupboard', name: 'An airing cupboard', cost: 7, desc: 'Blades stay a quarter as long again.' },
  { id: 'tin', name: 'The button tin', cost: 8, desc: 'You always have a spare button for the first floor.' },
  { id: 'needle0', name: 'A good needle', cost: 9, desc: 'Your seams hold a fifth more.' },
  { id: 'pocket2', name: 'A deeper pocket', cost: 10, desc: 'What is in the pocket is something better.', after: 'pocket' },
  { id: 'visitors', name: 'Visiting hours', cost: 12, desc: 'Somebody you gave a sword back to turns up at the top, and hits it once.' },
]; // prettier-ignore
export const LAST = Object.fromEntries(LASTS.map((l) => [l.id, l]));

// ---------------------------------------------------------------- numbers
export const N = {
  hold: 9.5, // seconds a caught blade stays
  edges: 3, // how many cuts it can have in it
  win: 0.2, // how long there is to catch
  still: 0.5, // how long the foot takes to go down
  clean: [0.12, 0.42], // after a cut, when a click is clean
  seam: 0.55, // how much of a cut stays open
  seamT: 6,
  hop: 0.3, // how long a hop is
  hopCd: 0.6,
  room: 0.07, // how much a kept sword takes off the time there is to catch
  keepCd: 13, // and how long it takes one to be ready again
  knock: 3.2,
};
