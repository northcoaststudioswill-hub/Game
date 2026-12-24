// The Hod (low/hod/hod.js): the walking hill in the north-east, and the ground it goes round. No THREE in here.
//
//   RING    the round it walks: an oval of flat, open ground about the plot pegged out east of the Blank (blank/flanks.js NEXT)
//   PLOT    where the bed on its back was to be laid; STAND: how far off it stands to lay it (side on, on whichever side it comes to first)
//   BODY    half as wide (x) and half as long (z) as it is at its widest; its belly and its back, from its own middle
//   UP      how high its middle is carried; KNEEL: how far it comes down on one knee; DOWN: on all four
//   LOAD    the bed on its back: half wide, half long, foot and top. PINS: the three that hold it there
//   HIP     where a leg hangs from it (x and z mirrored); FOOT: where that foot stands, out from its middle

export const RING = { x: 800, z: -131, rx: 26, rz: 24 };
export const PLOT = { x: 790, z: -131.6, yaw: 1.5 };
export const STAND = 10.4;
export const BODY = { hx: 4.7, hz: 8.2, y0: -2.4, y1: 2.4, bed: 57.5 };
export const UP = 7.3, KNEEL = { drop: 2.95, roll: 0.27, pitch: 0.13 }, DOWN = 3.05;
export const LOAD = { hx: 2.35, hz: 4.1, y0: 2.3, y1: 3.75, bed: 66.0 };
export const PINS = [{ x: 3.05, z: -2.7 }, { x: -3.05, z: 2.2 }, { x: 0, z: 5.15 }];
export const HIP = { x: 3.5, y: -0.9, z: 5.3 }, FOOT = { x: 4.7, z: 6.3 }, THIGH = 3.9, SHIN = 4.0, ANKLE = 0.95;
/** Two stacks of rock on its rump: where, how high, how wide, which beds. */
export const STACKS = [{ x: 1.15, z: -6.0, h: 2.05, r: 0.5, bed: 59.2 }, { x: -0.75, z: -6.6, h: 1.05, r: 0.36, bed: 34.2 }];
/** Where the mason's bob hangs, on three sticks: outside its round, on the side the road is. */
export const SHEERS = { x: 789, z: -96.8 };
export const FLAGS = { seen: 'hodSeen', plumb: 'plumb', kneel: 'hodKnelt', up: 'hodUp', pins: 'hodPins', laid: 'hodLaid' };
export const PIN_HP = 3;
