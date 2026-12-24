// How far apart the colours are that have to be told apart: you, foes, gold marks, red marks and the floor, on every floor and in every
// room, for the usual eye and for the three common kinds of colour blindness. node test/colour.mjs prints the table; --check only passes or fails.
// The number is a distance in OKLab times 100: under 5 is hard to see, over 15 is plain at a glance. Everything also has an ink edge.
import { PAL } from '../src/world.js';
import { ROOMSET, SEAT } from '../src/rooms.js';
import { INKCOL } from '../src/rigs.js';
import { ENEMIES } from '../src/data.js';
import { dress } from '../src/livesky.js';
import '../src/upperlands.js';
import '../src/roadlands.js';
import { ok, done } from './lib.mjs';
const rgb = (c) => (Array.isArray(c) ? c : [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255]),
  lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
  // Machado, Oliveira and Fernandes 2009, complete
  EYES = {
    usual: [1, 0, 0, 0, 1, 0, 0, 0, 1],
    protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
    deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
    tritan: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
  },
  lab = (c, k) => {
    const q = rgb(c).map(lin),
      m = EYES[k],
      l = [0, 3, 6].map((i) => Math.min(1, Math.max(0, m[i] * q[0] + m[i + 1] * q[1] + m[i + 2] * q[2]))),
      a = Math.cbrt(0.4122214708 * l[0] + 0.5363325363 * l[1] + 0.0514459929 * l[2]),
      b = Math.cbrt(0.2119034982 * l[0] + 0.6806995451 * l[1] + 0.1073969566 * l[2]),
      d = Math.cbrt(0.0883024619 * l[0] + 0.2817188376 * l[1] + 0.6299787005 * l[2]);
    return [
      0.2104542553 * a + 0.793617785 * b - 0.0040720468 * d,
      1.9779984951 * a - 2.428592205 * b + 0.4505937099 * d,
      0.0259040371 * a + 0.7827717662 * b - 0.808675766 * d,
    ];
  },
  far = (a, b) =>
    Object.keys(EYES).map((k) => {
      const x = lab(a, k),
        y = lab(b, k);
      return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
    }),
  over = (c, a, f) => rgb(c).map((v, i) => v * a + rgb(f)[i] * (1 - a)),
  lum = (c) => rgb(c).reduce((s, v, i) => s + v * [0.3, 0.59, 0.11][i], 0);
const HERO = 0x8234e0,
  LIT = 0xa367fc, // on a dark floor
  FLOORS = ['reeds', 'abbey', 'weir', 'deep', 'stair'],
  worst = {},
  low = (k, v, where) => (worst[k] = !worst[k] || v < worst[k][0] ? [v, where] : worst[k]),
  show = !process.argv.includes('--check');
if (show)
  console.log(
    'floor'.padEnd(20) +
      ['you', 'gold', 'red', 'gold v red', 'edge of a mark'].map((s) => s.padEnd(21)).join('') +
      '\n' +
      ' '.repeat(20) +
      'usual prot deut trit '.repeat(5),
  );
for (const id of FLOORS)
  for (const [n, d] of [...ROOMSET[id].map((d, i) => [`${id} ${i + 1}`, d]), [`${id}, the master's`, SEAT[id]]]) {
    const f = { ...PAL[id], ...((d && d.pal) || {}) }.floor,
      dark = lum(f) < 0.45,
      you = dark ? LIT : HERO,
      gold = over(0xffae00, 0.84, f),
      red = over(0xff1f3d, 0.84, f),
      R = [far(you, f), far(gold, f), far(red, f), far(gold, red), far(dark ? 0xfff4dc : 0x1a0d2b, f)];
    ['you', 'gold', 'red', 'both', 'edge'].forEach((k, i) => low(k, Math.min(...R[i]), n));
    if (show) console.log(n.padEnd(20) + R.map((r) => r.map((v) => v.toFixed(0).padStart(4)).join(' ') + '  ').join(''));
    for (const k of Object.keys(ENEMIES)) if (INKCOL[k]) low('foe', far(INKCOL[k], f)[0], `${k} in ${n}`);
  }
// and again at every other hour, in every weather, on every floor there is
// (as well as the numbers above ask, or as well as the same place does on an ordinary day, whichever is less)
const sky = {},
  plain = {},
  want = { you: 14, gold: 10, red: 14, both: 16, edge: 38, foe: 9 },
  dim = (k, v, where, id, key = k) => {
    if (where.endsWith('day clear')) plain[id + key] = v;
    const short = v - Math.min(want[k], (plain[id + key] ?? 99) - 1.5);
    if (!sky[k] || short < sky[k][0]) sky[k] = [short, `${v.toFixed(0)}, ${where}`];
  };
for (const id of [...FLOORS, 'wheel', 'glass', 'boards', 'spit', 'ring', 'bank', 'back', 'deck', 'open1', 'open2', 'open3'])
  for (const h of ['day', 'dawn', 'dusk', 'night'])
    for (const w of ['clear', 'rain', 'wind', 'fog']) {
      const f = dress(PAL[id], id, { h, w, a: 1 }).floor,
        dark = lum(f) < 0.45,
        n = [id, h, w].join(' ');
      dim('you', Math.min(...far(dark ? LIT : HERO, f)), n, id);
      dim('gold', Math.min(...far(over(0xffae00, 0.84, f), f)), n, id);
      dim('red', Math.min(...far(over(0xff1f3d, 0.84, f), f)), n, id);
      dim('both', Math.min(...far(over(0xffae00, 0.84, f), over(0xff1f3d, 0.84, f))), n, id);
      dim('edge', Math.min(...far(dark ? 0xfff4dc : 0x1a0d2b, f)), n, id);
      if (FLOORS.includes(id))
        for (const k of Object.keys(ENEMIES)) if (INKCOL[k]) dim('foe', far(INKCOL[k], f)[0], `${k}, ${n}`, id, 'foe' + k);
    }
for (const k of Object.keys(ENEMIES)) if (INKCOL[k]) low('them', Math.min(...far(INKCOL[k], HERO)), k);
const say = (k) => `${worst[k][0].toFixed(0)}, ${worst[k][1]}`;
ok('you stand out from every floor, to everybody', worst.you[0] > 14, say('you'));
ok('so does a gold mark', worst.gold[0] > 10, say('gold'));
ok('and the edge of every mark, which is what says where it ends', worst.edge[0] > 38, say('edge'));
ok('gold and red are never the same thing', worst.both[0] > 16, say('both'));
ok('nobody is the colour of the floor', worst.foe[0] > 9, say('foe'));
ok('and nobody is the colour of you', worst.them[0] > 14, say('them'));
const fine = (k) => sky[k][0] >= 0;
ok('at any hour, in any weather, you stand out as well as that', fine('you'), sky.you[1]);
ok('and so do gold, and red, and the edge of a mark', fine('gold') && fine('red') && fine('edge'), [
  sky.gold[1],
  sky.red[1],
  sky.edge[1],
]);
ok('which are still never the same thing', fine('both'), sky.both[1]);
ok('and still nobody is the colour of the floor', fine('foe'), sky.foe[1]);
await done();
