// The Low Country: the wide land at the bottom of the Second Stratum, east of the Clay Pits (WORLD.md). Every level
// before it is a way down; this is where they come out. It is open: he goes where he likes in it, and five places
// stand far enough apart to be walked to and near enough to be seen from each other. This file is the shared plan it
// is built to. Every part builds to these anchors so the parts meet; change one only here.
//
// World axes as everywhere (world/layout.js): +x east, -z north. Metres. The land falls from about -60 at its rims to
// about -82 in the middle. No THREE in here: anything may read it.
//
//                         THE BLANK (north: the page the Makers never wrote)
//                              |
//   the Clay Pits ── the long road ── THE WAY-HOUSE ── THE CLIMBING KILN (east: a hill, a kiln up the side of it)
//                              |    \                    /
//                  THE SLEEPING ROWS (south-west) ── THE DROWNED TOWN (south-east: a town under a lake)
//
// The way in is Ahn-Meru's road on past the pit (pits/level/field.js WAY_ON_PATH), barred at the pit until the stair
// home is open: the peg that held the stair's board is the peg the bar wants (low/road.js).
//
// WHAT IS NEVER SAID HERE (WORLD.md): what quieted the jars and put out the lights; what the walkers were, or whether
// he is one; whether any Maker lives; what became of Kolu; what waking a row would mean. The places may show what was
// left. Nothing and nobody may explain it. No new named character. No Ouren live down here; Drafts only on the Blank.

/** The region's ground: the height table covers this rectangle (st between samples), its west edge the Clay Pits'
 *  table's east edge (pits/level/extent.js x1 470.2; its rows on the pits' rows). */
export const TABLE = { x0: 470.2, z0: -210.4, st: 1.2, nx: 401, nz: 401 };
TABLE.x1 = TABLE.x0 + (TABLE.nx - 1) * TABLE.st; TABLE.z1 = TABLE.z0 + (TABLE.nz - 1) * TABLE.st;   // 950.2, 269.6
export const inTable = (x, z) => x >= TABLE.x0 && x <= TABLE.x1 && z >= TABLE.z0 && z <= TABLE.z1;
/** How far in from the table's edge he is kept; the ridge that shows why stands between (land.js). */
export const MARGIN = 26;

/** The five places. r: the ground that is the place's own (nothing else is built or lives inside it). y: its main
 *  floor's height, which the land comes level to within `flat` of its middle. */
export const SITES = {
  house: { id: 'house', title: 'The Way-House',      x: 650, z: 5,    r: 24, flat: 13, y: -80.5 },
  rows:  { id: 'rows',  title: 'The Sleeping Rows',  x: 582, z: 104,  r: 50, flat: 40, y: -81.0 },
  town:  { id: 'town',  title: 'The Drowned Town',   x: 738, z: 162,  r: 64, flat: 0,  y: -74.0 },
  kiln:  { id: 'kiln',  title: 'The Climbing Kiln',  x: 850, z: 2,    r: 66, flat: 0,  y: -72.0 },
  blank: { id: 'blank', title: 'The Blank',          x: 706, z: -138, r: 58, flat: 50, y: -79.0 },
};

/** The town's lake. FULL: as he finds it. LOW: once the sluice is opened (flag 'lowSluice'), the town stands clear. */
export const LAKE = { x: 744, z: 168, r: 46, full: -76.2, low: -86.4, floor: -87.5 };

/** The kiln's hill: its foot (west, where the road comes), its brow (east), the top's own height. */
export const HILL = { foot: { x: 802, z: 12, y: -72.0 }, brow: { x: 884, z: -6, y: -42.0 }, r: 58, topR: 17 };

/** The Blank's own last line: the ground south of it is written, north of it is not (z of the line at x). */
export const lineZ = (x) => -88 + Math.sin(x * 0.045) * 3.2;

/** The Makers' roads, laid beds of flags with marker posts. Points [x, z]; hw half width. The first point of `long`
 *  is where the pits' ground hands the road over (pits WAY_ON_PATH's line at x 470.2). */
export const ROADS = [
  { id: 'long',  hw: 2.3, pts: [[470.2, 19.98], [486, 18.2], [512, 23], [545, 21], [578, 10], [614, 3], [637, 5]] },
  { id: 'kiln',  hw: 2.3, pts: [[663, 5], [694, 0], [728, 6], [762, 16], [788, 15], [802, 12]] },
  { id: 'rows',  hw: 1.7, pts: [[643, 16], [634, 36], [618, 54], [604, 64]] },
  { id: 'town',  hw: 1.9, pts: [[658, 16], [668, 44], [690, 74], [706, 96], [716, 108]] },
  { id: 'blank', hw: 1.7, pts: [[652, -7], [656, -32], [672, -58], [690, -78], [697, -87]] },
  { id: 'shore', hw: 1.3, pts: [[626, 122], [652, 142], [680, 152]] },              // the rows to the town
  { id: 'hill',  hw: 1.3, pts: [[790, 128], [812, 96], [810, 58], [803, 28]] },     // the town to the kiln
  { id: 'page',  hw: 1.3, pts: [[752, -100], [784, -74], [800, -40], [800, -8]] },  // the Blank to the kiln
];

/** The sounding posts: the Makers struck one and the next one down the road took the note up. He can go along them as
 *  the wave of light, once he has woken both ends (low/posts.js). One stands at every place's rest, one at the pit. */
export const POSTS = [
  { id: 'pit',   x: 480.5, z: 24.5,  name: 'The Road\u2019s Head' },
  { id: 'house', x: 656.5, z: -4.5,  name: 'The Way-House' },
  { id: 'rows',  x: 607.5, z: 68.5,  name: 'The Sleeping Rows' },
  { id: 'town',  x: 712.0, z: 101.0, name: 'The Drowned Town' },
  { id: 'kiln',  x: 797.0, z: 18.0,  name: 'The Climbing Kiln' },
  { id: 'blank', x: 692.0, z: -73.0, name: 'The Blank' },
];

/** Where he rests in each place, level ground within `r`; built by whoever builds the place (low/rest.js Rest). */
export const RESTS = {
  house: { x: 650, z: 5,     r: 6 },
  rows:  { x: 600, z: 72,    r: 4 },
  town:  { x: 719, z: 112,   r: 4.5 },
  kiln:  { x: 806, z: 7,     r: 4.5 },
  blank: { x: 699, z: -82,   r: 4 },
};

/** The way in, at the pit: the road from the end of Ahn-Meru's road round the pit's north side, walked once the bar
 *  is lifted. `bar`: how far along it the bar stands (metres from J). */
export const WAY_IN = { bar: 1.6 };

/** Flags (player.progress.flags) this region sets. */
export const FLAGS = {
  bar: 'lowBar', reached: 'lowReached', house: 'lowHouse', sluice: 'lowSluice',
  rows: 'lowRows', town: 'lowTown', kiln: 'lowKiln', blank: 'lowBlank',   // each place's own thing done
  door: 'lowDoor',                                                         // seen the shut door at the top of the hill
};
