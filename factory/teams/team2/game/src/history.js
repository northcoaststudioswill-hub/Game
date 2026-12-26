// Owner: Fitzgerald. What happened here before you. Fictional colonists from the landing, always shown as
// such ("of the landing"), never as players who are online.
import { MAP } from './map.js';
import { KINDS } from './settle.js';

const W = (kind, x, y, rot, hp) => ({ kind, x, y, rot, hp });
export const HOMES = [
  { id: 'h1', at: [12, 13], who: 'Tamsin from Solar', title: 'Tamsin built in a line',
    note: ['Four screens in a line, all facing the same way.', 'By the time the light came round behind them there was nothing left to stand in.', 'Build a corner. Build it before you are tired.'],
    walls: [W('screen', -2.8, 0, 0, 0.5), W('screen', 0, 0, 0, 0.3), W('locker', 0.4, 1.8, 0.2, 0.4)] },
  { id: 'h2', at: [-19, 18], who: 'Oren from Cargo', title: 'Oren took the coolant pack',
    note: ['I pulled the coolant pack out of Dov\'s suit while it was still running. It fit mine.', 'The suit came for it in the Glare. There was nobody in it. It did not hurry.', 'If you find Dov, sign him off properly. I did not.'],
    walls: [W('screen', 0, -1.6, 0, 0.6), W('screen', -1.8, 0.2, 1.57, 0.25), W('locker', 0.5, 0.1, 0.1, 0.5)] },
  { id: 'h3', at: [-36, -26], who: 'Hesper from Deck Nine', title: 'Hesper kept a second locker',
    note: ['One for me and one for whoever comes.', 'The second was empty every time I looked, which is how I knew somebody was alive.'],
    walls: [W('locker', -0.8, 0, 0, 0.8), W('locker', 0.9, 0.2, 0.3, 0.7), W('screen', 0, -1.8, 0.1, 0.45)] },
  { id: 'h4', at: [33, -4], who: 'Bram from the Galley', title: 'Bram counted the turns',
    note: ['Twelve minutes to a turn. Three quarters of the way round it climbs, and everybody\'s shade goes short.', 'That is when they come. Not all the suits. The ones you owe.'],
    walls: [W('screen', -1.4, 0, 0.8, 0.5), W('screen', 1.4, 0.2, -0.8, 0.5), W('locker', 0, 1.3, 0, 0.6)] },
  { id: 'h5', at: [20, -38], who: 'Sabine from Repairs', title: 'Sabine mended other people\'s walls',
    note: ['Two composite in a stranger\'s locker is an hour of dark for someone you will never meet.', 'Nineteen lockers. I wrote down none of the names. I am sorry about that now.'],
    walls: [W('screen', 0, -1.6, 0, 0.7), W('screen', 1.8, 0, 1.57, 0.6), W('screen', -1.8, 0, 1.57, 0.2), W('locker', 0, 0.2, 0, 0.9)] },
  { id: 'h6', at: [-8, 42], who: 'Jory from Survey', title: 'Jory waited under the Parasol',
    note: ['It has the only shade out there and it knows it.', 'Stay close to its legs. When it folds, run, and do not run the way you ran last time.'],
    walls: [W('screen', 0, 0, 0.4, 0.35), W('locker', 1.6, 1.2, 0.2, 0.3)] },
];
const clear = (x, y, r) => !MAP.props.some((p) => p.solid !== false && Math.hypot(p.x - x, p.y - y) < r + Math.max(p.w || 0, p.d || 0, (p.r || 0) * 2) / 2)
  && !MAP.wells.some((w) => Math.hypot(w.x - x, w.y - y) < 5) && !Object.values(MAP.arenas).some((a) => Math.hypot(a.x - x, a.y - y) < a.r + 5)
  && Math.hypot(x, y) < (MAP.bounds || 70) - 5;
/** Put every homestead on open ground near where it was planned, whatever the map has become. */
export function settleHistory() {
  for (const h of HOMES) {
    let spot = h.at;
    search: for (let r = 0; r < 16; r += 1.5) for (let i = 0; i < 12; i++) {
      const x = h.at[0] + Math.cos(i * Math.PI / 6) * r, y = h.at[1] + Math.sin(i * Math.PI / 6) * r;
      if (clear(x, y, 3.4)) { spot = [x, y]; break search; }
    }
    [h.x, h.y] = spot;
    h.structs = h.walls.map((w, i) => ({ id: h.id + ':' + i, type: w.kind, x: h.x + w.x, y: h.y + w.y, rot: w.rot, hp: w.hp * KINDS[w.kind].hp, max: KINDS[w.kind].hp, by: h.id, byName: h.who, home: h.id }));
  }
  return HOMES;
}
/** Beacons already here. Each throws a little shade. */
export const OLD_CAIRNS = [['Dov from Third Watch', 'Oren from Cargo', -16, 20], ['Pell from Welding', 'Sabine from Repairs', 17, -36], ['Anneke from Night Shift', 'Hesper from Deck Nine', -33, -23], ['Corr from Dock Six', 'Tamsin from Solar', 15, 11]]
  .map(([name, byName, x, y], i) => ({ id: 'old' + i, name, byName, x, y, old: true }));
