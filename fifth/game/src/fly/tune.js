// Numbers of the flight. Owned by Juno. What comes out of them is measured by tools/fly-table.mjs and stands in METRICS.
export const TUNE = {
  g: 14, cd: .00112, cd0: .08, slowDrag: 270, foldDrag: .36, brakeDrag: .011, turnDrag: .7, morning: .6, vMin: 13, vTrim: 28, vMax: 105,
  trim: -.08, dive: .8, climb: .72, foldDive: .95, load: 5.2, pitchRate: 2.4, bank: 1.12, bankRate: 4.2,
  low: 25, follow: .26, press: 2.6, cushion: 1.5, push: 19, hold: 21, damp: 4.6, feel: .16, breath: .45, restLow: 1.9, giftAt: -492, giftUp: -632, stand: 3, face: 1.5, belly: .9, span: 5, pay: 12, far: 1.4, reach: 26, whisper: 1.1, whisperAt: 13, tire: .06, fresh: .42, floor: .4,
  bounce: .42, bounceLoss: .16, mute: 1.6, landAt: 25, roll: 8.5,
};
// measured 03:06 with tools/fly-table.mjs. pay: metres per second gained each second at that distance, fresh. dive[h] = speed after h metres. climb[v] = metres, the first 20 s of a day climb a fifth higher
export const METRICS = { glide: 13.4, trimSpeed: 27.6, sink: 2.1, span: 10, spanFolded: 4.8, belly: .9, length: 7, pay: { 15: .35, 8: .65, 5: .78, 3: 1.16, 2: 1.8, 1: 3.5, .5: 5.6, .3: 7, .07: 9.9 }, dive: { 25: 40, 50: 47, 100: 60, 200: 78 }, pullOut: { 40: 19, 47: 27, 57: 14, 60: 41, 78: 67 }, climb: { 40: 47, 47: 66, 60: 96, 78: 140 }, turn: { 20: 14, 30: 31, 40: 56, 60: 125 }, cushion: { 30: { .2: .99, .3: .84, .4: .7 }, 45: { .2: 1.07, .3: .94, .5: .72 }, 60: { .3: 1.01, .5: .81, .6: .71 } } };
