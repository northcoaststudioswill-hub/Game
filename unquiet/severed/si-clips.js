// Severed Identity: authored action clips.
// Each key is [time, pose, easing]. A pose adds rotations (radians) to named bones on top of locomotion,
// plus `py` (pelvis drop, metres at 1.75 m) and `f` (root lunge forward, metres).
// Bone directions in this rig: uarm x<0 raises the arm forward, uarmL z>0 / uarmR z<0 lifts it out to the side,
// farm x<0 bends the elbow, spine/chest x>0 bends forward, chest y>0 turns the chest to the character's left,
// head x>0 looks down, thigh x<0 swings the leg forward, shin x>0 bends the knee.

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const EASE = {
  io: u => u * u * (3 - 2 * u),           // settle in and out
  out: u => 1 - (1 - u) ** 3,             // explosive: most of the motion happens at once (contact)
  in: u => u * u * u,                     // gathering: slow start, sudden end (anticipation)
  lin: u => u
};

const CARRY = { uarmR: [-.38, 0, .42], farmR: [-1.2, 0, 0] }; // how Ode's torch arm sits when nothing is happening
export const CLIPS = {
  // Ode's three-strike combo with the Rattle: forehand, backhand, overhead slam.
  slash1: {
    dur: .4, hit: .13, keys: [
      [0, {}],
      [.08, { chest: [0, -.6, 0], spine2: [0, -.25, 0], uarmR: [.5, 0, -.95], farmR: [-1.1, 0, 0], uarmL: [-.4, 0, .25], farmL: [-.8, 0, 0], thighL: [-.25, 0, 0], shinL: [.3, 0, 0], head: [0, .35, 0], py: -.03 }, 'in'],
      [.14, { chest: [0, .55, 0], spine2: [0, .25, 0], spine1: [.15, 0, 0], uarmR: [-1.35, 0, -.35], farmR: [-.15, 0, 0], handR: [.3, 0, 0], uarmL: [.25, 0, .4], thighL: [-.4, 0, 0], shinL: [.4, 0, 0], thighR: [.2, 0, 0], head: [0, -.2, 0], py: -.06, f: .22 }, 'out'],
      [.26, { chest: [0, .8, 0], spine2: [0, .3, 0], spine1: [.12, 0, 0], uarmR: [-1.0, 0, .45], farmR: [-.55, 0, 0], uarmL: [.35, 0, .45], thighL: [-.35, 0, 0], shinL: [.35, 0, 0], thighR: [.15, 0, 0], head: [0, -.3, 0], py: -.05, f: .26 }, 'io'],
      [.4, {}, 'io']
    ]
  },
  slash2: {
    dur: .4, hit: .13, keys: [
      [0, { chest: [0, .5, 0], uarmR: [-.9, 0, .5], farmR: [-.6, 0, 0] }],
      [.07, { chest: [0, .7, 0], spine2: [0, .25, 0], uarmR: [-.7, 0, .85], farmR: [-1.5, 0, 0], uarmL: [.2, 0, .3], thighR: [-.2, 0, 0], shinR: [.25, 0, 0], head: [0, -.3, 0], py: -.03 }, 'in'],
      [.13, { chest: [0, -.5, 0], spine2: [0, -.2, 0], spine1: [.12, 0, 0], uarmR: [-1.35, 0, -.8], farmR: [-.15, 0, 0], handR: [.3, 0, 0], uarmL: [.4, 0, .5], thighR: [-.4, 0, 0], shinR: [.4, 0, 0], thighL: [.2, 0, 0], head: [0, .2, 0], py: -.06, f: .22 }, 'out'],
      [.26, { chest: [0, -.75, 0], spine2: [0, -.25, 0], spine1: [.1, 0, 0], uarmR: [-.7, 0, -1.25], farmR: [-.35, 0, 0], uarmL: [.35, 0, .5], thighR: [-.3, 0, 0], shinR: [.3, 0, 0], head: [0, .3, 0], py: -.05, f: .26 }, 'io'],
      [.4, {}, 'io']
    ]
  },
  slam: {
    dur: .62, hit: .3, keys: [
      [0, {}],
      [.18, { spine1: [-.28, 0, 0], chest: [-.22, 0, 0], uarmR: [-2.75, 0, .15], uarmL: [-2.75, 0, -.15], farmR: [-.7, 0, 0], farmL: [-.7, 0, 0], head: [-.35, 0, 0], footL: [-.3, 0, 0], footR: [-.3, 0, 0], py: .05 }, 'in'],
      [.3, { spine1: [.6, 0, 0], spine2: [.2, 0, 0], chest: [.22, 0, 0], uarmR: [-.95, 0, .2], uarmL: [-.95, 0, -.2], farmR: [-.1, 0, 0], farmL: [-.1, 0, 0], thighL: [-.6, 0, 0], shinL: [.75, 0, 0], thighR: [.3, 0, 0], shinR: [.6, 0, 0], head: [.15, 0, 0], py: -.2, f: .35 }, 'out'],
      [.46, { spine1: [.55, 0, 0], spine2: [.18, 0, 0], chest: [.2, 0, 0], uarmR: [-.8, 0, .2], uarmL: [-.8, 0, -.2], farmR: [-.15, 0, 0], farmL: [-.15, 0, 0], thighL: [-.55, 0, 0], shinL: [.7, 0, 0], thighR: [.3, 0, 0], shinR: [.55, 0, 0], head: [.1, 0, 0], py: -.18, f: .35 }, 'lin'],
      [.62, {}, 'io']
    ]
  },
  // the Torch's quick opener: a straight jab of flame, weight onto the front foot
  jab: { // the torch sits across the fist, so a low fist drives the flame straight out ahead
    dur: .3, hit: .09, keys: [
      [0, {}],
      [.05, { chest: [0, .4, 0], spine2: [0, .15, 0], uarmR: [.4, 0, -.2], farmR: [-.35, 0, 0], uarmL: [-.25, 0, .2], farmL: [-.9, 0, 0], thighR: [.2, 0, 0], head: [0, -.15, 0], py: -.04, f: -.03 }, 'in'],
      [.09, { chest: [.1, -.3, 0], spine2: [.06, -.1, 0], spine1: [.16, 0, 0], uarmR: [-.7, 0, -.05], farmR: [-.05, 0, 0], handR: [.25, 0, 0], uarmL: [.3, 0, .3], farmL: [-.6, 0, 0], thighL: [-.45, 0, 0], shinL: [.4, 0, 0], thighR: [.25, 0, 0], head: [.08, .1, 0], py: -.08, f: .28 }, 'out'],
      [.18, { chest: [.08, -.25, 0], spine1: [.14, 0, 0], uarmR: [-.62, 0, -.05], farmR: [-.1, 0, 0], handR: [.2, 0, 0], uarmL: [.25, 0, .3], farmL: [-.6, 0, 0], thighL: [-.4, 0, 0], shinL: [.35, 0, 0], thighR: [.2, 0, 0], py: -.07, f: .3 }, 'io'],
      [.3, {}, 'io']
    ]
  },
  // a rising cut: from low behind the right hip, up and across to over the left shoulder
  upcut: {
    dur: .42, hit: .15, keys: [
      [0, {}],
      [.09, { chest: [.15, -.55, 0], spine2: [.1, -.2, 0], spine1: [.2, 0, 0], uarmR: [.55, 0, -.4], farmR: [-.5, 0, 0], uarmL: [-.3, 0, .2], farmL: [-.9, 0, 0], thighR: [-.2, 0, 0], shinR: [.45, 0, 0], thighL: [.15, 0, 0], head: [.15, .2, 0], py: -.1 }, 'in'],
      [.15, { chest: [-.2, .5, 0], spine2: [-.1, .2, 0], spine1: [-.12, 0, 0], uarmR: [-1.35, 0, .35], farmR: [-.45, 0, 0], uarmL: [.3, 0, .35], farmL: [-.5, 0, 0], thighL: [-.3, 0, 0], shinL: [.25, 0, 0], head: [-.25, -.15, 0], footR: [-.25, 0, 0], py: .04, f: .2 }, 'out'],
      [.28, { chest: [-.15, .6, 0], spine2: [-.08, .2, 0], uarmR: [-1.85, 0, .45], farmR: [-.6, 0, 0], uarmL: [.35, 0, .35], farmL: [-.5, 0, 0], thighL: [-.25, 0, 0], shinL: [.2, 0, 0], head: [-.2, -.2, 0], py: .02, f: .24 }, 'io'],
      [.42, {}, 'io']
    ]
  },
  // a spinning backhand: the game turns Ode all the way round while this arranges the body inside the turn
  twirl: {
    dur: .5, hit: .22, keys: [
      [0, {}],
      [.1, { chest: [0, -.5, 0], spine2: [0, -.2, 0], uarmR: [-.6, 0, .6], farmR: [-1.3, 0, 0], uarmL: [-.4, 0, -.1], farmL: [-1.1, 0, 0], thighL: [-.15, 0, 0], shinL: [.3, 0, 0], head: [0, .3, 0], py: -.07 }, 'in'],
      [.22, { chest: [.05, .55, 0], spine2: [0, .2, 0], spine1: [.1, 0, 0], uarmR: [-1.5, 0, -1.05], farmR: [-.15, 0, 0], uarmL: [.3, 0, .55], farmL: [-.5, 0, 0], thighL: [-.3, 0, 0], shinL: [.35, 0, 0], thighR: [.15, 0, 0], head: [0, -.35, 0], py: -.1, f: .2 }, 'out'],
      [.36, { chest: [.05, .35, 0], spine1: [.08, 0, 0], uarmR: [-1.0, 0, -.9], farmR: [-.4, 0, 0], uarmL: [.2, 0, .45], farmL: [-.5, 0, 0], thighL: [-.2, 0, 0], shinL: [.25, 0, 0], py: -.07, f: .26 }, 'io'],
      [.5, {}, 'io']
    ]
  },
  // the Mic Stand: a two-handed jab, the whole body behind it
  thrust: {
    dur: .36, hit: .13, keys: [
      [0, {}],
      [.07, { chest: [0, .45, 0], spine2: [0, .2, 0], uarmR: [.3, 0, -.15], farmR: [-.4, 0, 0], uarmL: [-.6, 0, .45], farmL: [-1.1, 0, 0], thighR: [.25, 0, 0], thighL: [-.15, 0, 0], py: -.04, f: -.04 }, 'in'],
      [.13, { chest: [.12, -.25, 0], spine2: [.1, -.1, 0], spine1: [.18, 0, 0], uarmR: [-.6, 0, -.05], farmR: [-.05, 0, 0], handR: [.2, 0, 0], uarmL: [-.9, 0, .3], farmL: [-.5, 0, 0], thighL: [-.55, 0, 0], shinL: [.5, 0, 0], thighR: [.35, 0, 0], head: [.1, .15, 0], py: -.09, f: .3 }, 'out'],
      [.24, { chest: [.1, -.2, 0], spine1: [.15, 0, 0], uarmR: [-.55, 0, -.05], farmR: [-.1, 0, 0], handR: [.18, 0, 0], uarmL: [-.85, 0, .3], farmL: [-.55, 0, 0], thighL: [-.5, 0, 0], shinL: [.45, 0, 0], thighR: [.3, 0, 0], py: -.08, f: .32 }, 'io'],
      [.36, {}, 'io']
    ]
  },
  // the Mic Stand's finisher: a full turn with the stand held out at arm's length
  spin: {
    dur: .56, hit: .3, keys: [
      [0, {}],
      [.12, { pelvis: [0, .6, 0], chest: [0, .5, 0], uarmR: [-.9, 0, -1.1], farmR: [-.4, 0, 0], uarmL: [.2, 0, .9], thighL: [-.3, 0, 0], shinL: [.5, 0, 0], py: -.1 }, 'in'],
      [.36, { pelvis: [0, -5.2, 0], chest: [0, -.4, 0], uarmR: [-1.35, 0, -1.25], farmR: [-.05, 0, 0], uarmL: [.1, 0, 1.1], thighR: [-.3, 0, 0], shinR: [.5, 0, 0], py: -.14, f: .15 }, 'out'],
      [.46, { pelvis: [0, -6.283, 0], chest: [0, -.1, 0], uarmR: [-1.1, 0, -.8], farmR: [-.3, 0, 0], py: -.1, f: .18 }, 'io'],
      [.56, { pelvis: [0, -6.283, 0], f: .18 }, 'io']
    ]
  },
  // the Cymbals: arms flung wide, then crashed together in front
  clap: {
    dur: .3, hit: .11, keys: [
      [0, {}],
      [.06, { uarmR: [-.6, 0, -1.3], farmR: [-.4, 0, 0], uarmL: [-.6, 0, 1.3], farmL: [-.4, 0, 0], chest: [-.15, 0, 0], head: [-.15, 0, 0], py: .02 }, 'in'],
      [.11, { uarmR: [-.75, 0, .3], farmR: [-.15, 0, 0], handR: [.2, 0, 0], uarmL: [-.75, 0, -.3], farmL: [-.15, 0, 0], handL: [.2, 0, 0], chest: [.15, 0, 0], spine1: [.12, 0, 0], head: [.1, 0, 0], thighL: [-.3, 0, 0], shinL: [.35, 0, 0], py: -.06, f: .16 }, 'out'],
      [.3, {}, 'io']
    ]
  },
  // the Cymbals' finisher: one disc flung sidearm, the body unwinding after it
  fling: {
    dur: .42, hit: .17, keys: [
      [0, {}],
      [.1, { chest: [0, 1.0, 0], spine2: [0, .35, 0], uarmR: [-.4, 0, .6], farmR: [-1.6, 0, 0], uarmL: [-.3, 0, .6], thighR: [.2, 0, 0], py: -.06 }, 'in'],
      [.17, { chest: [0, -.75, 0], spine2: [0, -.3, 0], spine1: [.1, 0, 0], uarmR: [-1.5, 0, -.6], farmR: [0, 0, 0], handR: [0, 0, -.4], uarmL: [.2, 0, .7], thighL: [-.45, 0, 0], shinL: [.45, 0, 0], head: [0, .2, 0], py: -.08, f: .12 }, 'out'],
      [.42, {}, 'io']
    ]
  },
  // a strike out of a dash: low, forward, everything behind the weapon
  lunge: {
    dur: .42, hit: .1, keys: [
      [0, { spine1: [.4, 0, 0], uarmR: [-.3, 0, .4], farmR: [-1.2, 0, 0], thighL: [-.6, 0, 0], shinL: [.8, 0, 0], thighR: [.4, 0, 0], shinR: [.6, 0, 0], py: -.14 }],
      [.1, { spine1: [.5, 0, 0], chest: [.1, -.4, 0], uarmR: [-1.55, 0, -.2], farmR: [0, 0, 0], uarmL: [.4, 0, .6], thighL: [-.85, 0, 0], shinL: [.7, 0, 0], thighR: [.55, 0, 0], shinR: [.3, 0, 0], head: [-.2, .2, 0], py: -.22, f: .55 }, 'out'],
      [.24, { spine1: [.45, 0, 0], chest: [.1, -.3, 0], uarmR: [-1.4, 0, -.15], farmR: [-.1, 0, 0], uarmL: [.35, 0, .55], thighL: [-.8, 0, 0], shinL: [.7, 0, 0], thighR: [.5, 0, 0], shinR: [.3, 0, 0], py: -.2, f: .6 }, 'lin'],
      [.42, {}, 'io']
    ]
  },
  // coming out of a dash: the body catches its own weight
  brake: {
    dur: .26, keys: [
      [0, { spine1: [.35, 0, 0], thighL: [-.5, 0, 0], shinL: [.7, 0, 0], thighR: [.3, 0, 0], shinR: [.5, 0, 0], uarmL: [-.2, 0, .5], uarmR: [-.2, 0, -.5], py: -.1 }],
      [.08, { spine1: [.2, 0, 0], thighL: [-.35, 0, 0], shinL: [.6, 0, 0], thighR: [.2, 0, 0], shinR: [.55, 0, 0], uarmL: [-.15, 0, .35], uarmR: [-.15, 0, -.35], py: -.12 }, 'out'],
      [.26, {}, 'io']
    ]
  },
  // being hit: the head snaps back, the arms come up late
  hurt: {
    dur: .34, keys: [
      [0, {}],
      [.05, { spine1: [-.25, 0, .08], chest: [-.25, 0, 0], head: [-.45, .2, .15], uarmL: [-.5, 0, .45], uarmR: [-.5, 0, -.45], farmL: [-.9, 0, 0], farmR: [-.9, 0, 0], py: -.04, f: -.12 }, 'out'],
      [.34, {}, 'io']
    ]
  },
  // the Stilled raise one arm, too slowly and too evenly, then bring it down
  chop: {
    dur: .78, hit: .5, keys: [
      [0, {}],
      [.42, { uarmR: [-2.5, 0, .1], farmR: [-.35, 0, 0], chest: [-.12, -.3, 0], spine1: [-.08, 0, 0], head: [-.2, 0, 0] }, 'lin'],
      [.5, { uarmR: [-.55, 0, .25], farmR: [-.05, 0, 0], chest: [.2, .25, 0], spine1: [.3, 0, 0], head: [.25, 0, 0], py: -.06, f: .18 }, 'out'],
      [.78, {}, 'io']
    ]
  },
  // Bellwardens gather both arms overhead like a bell rope, then drop their whole weight
  bellslam: {
    dur: 1.2, hit: .9, keys: [
      [0, {}],
      [.75, { uarmR: [-2.9, 0, .2], uarmL: [-2.9, 0, -.2], farmR: [-.3, 0, 0], farmL: [-.3, 0, 0], spine1: [-.25, 0, 0], chest: [-.2, 0, 0], head: [-.3, 0, 0], py: .06 }, 'in'],
      [.9, { uarmR: [-.7, 0, .15], uarmL: [-.7, 0, -.15], spine1: [.65, 0, 0], spine2: [.2, 0, 0], thighL: [-.5, 0, 0], shinL: [.8, 0, 0], thighR: [.25, 0, 0], shinR: [.7, 0, 0], head: [.3, 0, 0], py: -.25, f: .3 }, 'out'],
      [1.2, {}, 'io']
    ]
  },
  // Cantor: arms open wide and the head tips back to sing the ring outward
  cast: {
    dur: .95, hit: .7, keys: [
      [0, {}],
      [.6, { uarmL: [-.7, 0, 1.25], uarmR: [-.7, 0, -1.25], farmL: [-.25, 0, 0], farmR: [-.25, 0, 0], chest: [-.18, 0, 0], head: [-.45, 0, 0], jaw: [.35, 0, 0], py: .04 }, 'io'],
      [.7, { uarmL: [-.5, 0, 1.45], uarmR: [-.5, 0, -1.45], farmL: [0, 0, 0], farmR: [0, 0, 0], chest: [-.25, 0, 0], head: [-.55, 0, 0], jaw: [.45, 0, 0], py: .06 }, 'out'],
      [.95, {}, 'io']
    ]
  },
  // Cantor: one arm points, the palm turns out, the volley leaves it
  point: {
    dur: .5, hit: .22, keys: [
      [0, {}],
      [.18, { uarmR: [-1.55, 0, -.1], farmR: [-.05, 0, 0], handR: [-.6, 0, 0], chest: [0, -.25, 0], head: [.05, -.1, 0] }, 'io'],
      [.24, { uarmR: [-1.6, 0, -.1], farmR: [0, 0, 0], handR: [-.9, 0, 0], chest: [-.06, -.3, 0], f: -.05 }, 'out'],
      [.5, {}, 'io']
    ]
  },
  // ---- the Cantors' own hands. Each has the timing of `cast` (.95, lands at .7) or of `point` (.5, lands at .22), so the fights keep their beats ----
  // Orsolo: one hand flat on the chest, the other rising palm-up as the note comes out of him
  intone: {
    dur: .95, hit: .7, keys: [
      [0, {}],
      [.3, { uarmL: [-.55, 0, -.5], farmL: [-1.9, 0, 0], uarmR: [-.3, 0, -.3], farmR: [-.9, 0, 0], handR: [0, -1.2, 0], chest: [.1, 0, 0], head: [.15, 0, 0], py: -.03 }, 'io'],
      [.6, { uarmL: [-.55, 0, -.5], farmL: [-1.9, 0, 0], uarmR: [-1.1, 0, -.6], farmR: [-.6, 0, 0], handR: [.3, -1.3, 0], chest: [-.2, 0, 0], spine1: [-.08, 0, 0], head: [-.5, 0, 0], jaw: [.4, 0, 0], py: .03 }, 'io'],
      [.7, { uarmL: [-.5, 0, -.45], farmL: [-1.8, 0, 0], uarmR: [-1.7, 0, -.75], farmR: [-.25, 0, 0], handR: [.5, -1.3, 0], chest: [-.28, 0, 0], spine1: [-.1, 0, 0], head: [-.6, 0, 0], jaw: [.55, 0, 0], py: .06 }, 'out'],
      [.95, {}, 'io']
    ]
  },
  // Orsolo: both arms lifted wide and brought down together, a ruling handed to the whole court
  decree: {
    dur: .95, hit: .7, keys: [
      [0, {}],
      [.5, { uarmL: [-2.3, 0, .6], uarmR: [-2.3, 0, -.6], farmL: [-.5, 0, 0], farmR: [-.5, 0, 0], chest: [-.22, 0, 0], spine1: [-.1, 0, 0], head: [-.3, 0, 0], jaw: [.2, 0, 0], py: .05 }, 'io'],
      [.62, { uarmL: [-2.45, 0, .55], uarmR: [-2.45, 0, -.55], farmL: [-.6, 0, 0], farmR: [-.6, 0, 0], chest: [-.26, 0, 0], spine1: [-.12, 0, 0], head: [-.35, 0, 0], jaw: [.3, 0, 0], py: .07 }, 'io'],
      [.7, { uarmL: [-1.0, 0, .25], uarmR: [-1.0, 0, -.25], farmL: [-.15, 0, 0], farmR: [-.15, 0, 0], handL: [-.7, 0, 0], handR: [-.7, 0, 0], chest: [.25, 0, 0], spine1: [.22, 0, 0], head: [.2, 0, 0], jaw: [.5, 0, 0], py: -.08 }, 'in'],
      [.95, {}, 'io']
    ]
  },
  // Orsolo: both palms pushed out from the chest, sending the procession on its way
  usher: {
    dur: .5, hit: .22, keys: [
      [0, {}],
      [.16, { uarmL: [-.7, 0, -.2], uarmR: [-.7, 0, .2], farmL: [-1.9, 0, 0], farmR: [-1.9, 0, 0], chest: [-.1, 0, 0], head: [.1, 0, 0], py: -.02 }, 'io'],
      [.24, { uarmL: [-1.45, 0, .15], uarmR: [-1.45, 0, -.15], farmL: [-.1, 0, 0], farmR: [-.1, 0, 0], handL: [-1.0, 0, 0], handR: [-1.0, 0, 0], chest: [.12, 0, 0], spine1: [.1, 0, 0], head: [-.05, 0, 0], f: .04 }, 'out'],
      [.5, {}, 'io']
    ]
  },
  // Vell: both hands up to a rope that is not there, and the whole weight of her hung on it
  haul: {
    dur: .95, hit: .7, keys: [
      [0, {}],
      [.45, { uarmL: [-2.7, 0, .12], uarmR: [-2.5, 0, -.12], farmL: [-.35, 0, 0], farmR: [-.55, 0, 0], chest: [-.15, 0, 0], head: [-.4, 0, 0], footL: [-.25, 0, 0], footR: [-.25, 0, 0], py: .07 }, 'io'],
      [.6, { uarmL: [-2.8, 0, .1], uarmR: [-2.6, 0, -.1], farmL: [-.3, 0, 0], farmR: [-.5, 0, 0], chest: [-.18, 0, 0], head: [-.45, 0, 0], footL: [-.3, 0, 0], footR: [-.3, 0, 0], py: .09 }, 'io'],
      [.7, { uarmL: [-1.0, 0, .1], uarmR: [-.8, 0, -.1], farmL: [-1.5, 0, 0], farmR: [-1.7, 0, 0], chest: [.25, 0, 0], spine1: [.3, 0, 0], head: [.25, 0, 0], thighL: [-.6, 0, 0], shinL: [.95, 0, 0], thighR: [-.55, 0, 0], shinR: [.9, 0, 0], py: -.2 }, 'in'],
      [.95, {}, 'io']
    ]
  },
  // Vell: the flat of both hands pressed slowly down on the air, as if on a lid
  weigh: {
    dur: .95, hit: .7, keys: [
      [0, {}],
      [.35, { uarmL: [-1.3, 0, .3], uarmR: [-1.3, 0, -.3], farmL: [-.9, 0, 0], farmR: [-.9, 0, 0], handL: [-.9, 0, 0], handR: [-.9, 0, 0], head: [.1, 0, 0], py: .03 }, 'io'],
      [.7, { uarmL: [-.6, 0, .35], uarmR: [-.6, 0, -.35], farmL: [-.6, 0, 0], farmR: [-.6, 0, 0], handL: [-1.2, 0, 0], handR: [-1.2, 0, 0], spine1: [.25, 0, 0], chest: [.12, 0, 0], head: [.3, 0, 0], thighL: [-.3, 0, 0], shinL: [.5, 0, 0], thighR: [-.3, 0, 0], shinR: [.5, 0, 0], py: -.1 }, 'in'],
      [.95, {}, 'io']
    ]
  },
  // Vell: one sharp pull down on a single rope
  tug: {
    dur: .5, hit: .22, keys: [
      [0, {}],
      [.15, { uarmR: [-2.6, 0, -.15], farmR: [-.4, 0, 0], chest: [-.1, .15, 0], head: [-.3, .1, 0], py: .04 }, 'io'],
      [.24, { uarmR: [-.7, 0, -.1], farmR: [-1.8, 0, 0], chest: [.15, -.2, 0], spine1: [.15, 0, 0], head: [.15, -.1, 0], thighR: [-.25, 0, 0], shinR: [.4, 0, 0], py: -.09 }, 'in'],
      [.5, {}, 'io']
    ]
  },
  // Vell: a finger to the gag, then the back of the hand flung out. Be quiet.
  flick: {
    dur: .5, hit: .22, keys: [
      [0, {}],
      [.15, { uarmL: [-1.1, 0, -.55], farmL: [-2.2, 0, 0], chest: [0, .25, 0], head: [.12, .1, 0] }, 'io'],
      [.24, { uarmL: [-1.4, 0, .7], farmL: [-.1, 0, 0], handL: [.6, 0, 0], chest: [0, -.3, 0], head: [0, -.15, 0] }, 'out'],
      [.5, {}, 'io']
    ]
  },
  // Mereth: the crook lifted as high as it goes, her free hand shading her eyes from her own lantern
  lanternUp: {
    dur: .95, hit: .7, keys: [
      [0, {}],
      [.55, { uarmR: [-2.2, 0, -.3], farmR: [-.5, 0, 0], uarmL: [-1.3, 0, -.6], farmL: [-1.9, 0, 0], chest: [-.12, 0, 0], head: [.2, 0, 0], py: .04 }, 'io'],
      [.7, { uarmR: [-2.6, 0, -.25], farmR: [-.2, 0, 0], uarmL: [-1.35, 0, -.6], farmL: [-1.9, 0, 0], chest: [-.18, 0, 0], head: [.25, 0, 0], footL: [-.2, 0, 0], footR: [-.2, 0, 0], py: .07 }, 'out'],
      [.95, {}, 'io']
    ]
  },
  // Mereth: the lantern swung out wide on its chain and brought across, the way you would sweep a floor with light
  lanternSwing: {
    dur: .95, hit: .7, keys: [
      [0, {}],
      [.45, { uarmR: [-.9, 0, -1.2], farmR: [-.4, 0, 0], chest: [0, -.5, 0], spine2: [0, -.2, 0], head: [.1, .3, 0], uarmL: [-.2, 0, .3], py: -.03 }, 'io'],
      [.7, { uarmR: [-1.2, 0, .7], farmR: [-.3, 0, 0], chest: [.08, .55, 0], spine2: [0, .2, 0], spine1: [.1, 0, 0], head: [.1, -.3, 0], uarmL: [.3, 0, .4], thighL: [-.25, 0, 0], shinL: [.3, 0, 0], py: -.07, f: .06 }, 'in'],
      [.95, {}, 'io']
    ]
  },
  // Mereth: two fingers crooked toward herself. Come into the light.
  beckon: {
    dur: .5, hit: .22, keys: [
      [0, {}],
      [.16, { uarmL: [-1.5, 0, .1], farmL: [-.1, 0, 0], handL: [.5, 0, 0], chest: [0, .2, 0], head: [.1, .1, 0] }, 'io'],
      [.24, { uarmL: [-1.3, 0, .1], farmL: [-1.2, 0, 0], handL: [-.9, 0, 0], chest: [-.05, .1, 0], head: [.15, .05, 0], f: -.03 }, 'out'],
      [.5, {}, 'io']
    ]
  },
  // Hollis: both hands high with the wrists hanging, then all the strings drawn tight at once
  puppeteer: {
    dur: .95, hit: .7, keys: [
      [0, {}],
      [.5, { uarmL: [-2.0, 0, .75], uarmR: [-2.0, 0, -.75], farmL: [-.9, 0, 0], farmR: [-.9, 0, 0], handL: [1.1, 0, 0], handR: [1.1, 0, 0], chest: [.1, 0, 0], head: [.3, 0, 0], py: -.02 }, 'io'],
      [.62, { uarmL: [-1.9, 0, .8], uarmR: [-1.9, 0, -.8], farmL: [-.8, 0, 0], farmR: [-.8, 0, 0], handL: [1.2, 0, 0], handR: [1.2, 0, 0], chest: [.14, 0, 0], head: [.35, 0, 0], py: -.04 }, 'io'],
      [.7, { uarmL: [-2.5, 0, .5], uarmR: [-2.5, 0, -.5], farmL: [-1.5, 0, 0], farmR: [-1.5, 0, 0], handL: [-.8, 0, 0], handR: [-.8, 0, 0], chest: [-.25, 0, 0], spine1: [-.1, 0, 0], head: [-.3, 0, 0], py: .08 }, 'in'],
      [.95, {}, 'io']
    ]
  },
  // Hollis: a conductor's downbeat, one long arm cut across the whole of the Spire
  conduct: {
    dur: .95, hit: .7, keys: [
      [0, {}],
      [.5, { uarmR: [-2.4, 0, -.7], farmR: [-.3, 0, 0], handR: [.5, 0, 0], uarmL: [-.4, 0, -.3], farmL: [-1.6, 0, 0], chest: [-.1, -.35, 0], head: [-.2, -.2, 0], py: .05 }, 'io'],
      [.62, { uarmR: [-2.5, 0, -.75], farmR: [-.25, 0, 0], handR: [.6, 0, 0], uarmL: [-.4, 0, -.3], farmL: [-1.6, 0, 0], chest: [-.12, -.4, 0], head: [-.22, -.22, 0], py: .06 }, 'io'],
      [.7, { uarmR: [-.9, 0, .7], farmR: [-.1, 0, 0], handR: [-.6, 0, 0], uarmL: [-.4, 0, -.3], farmL: [-1.6, 0, 0], chest: [.15, .45, 0], spine1: [.12, 0, 0], head: [.15, .2, 0], py: -.05 }, 'in'],
      [.95, {}, 'io']
    ]
  },
  // Hollis: one string taken between finger and thumb and plucked back toward himself
  pluck: {
    dur: .5, hit: .22, keys: [
      [0, {}],
      [.16, { uarmR: [-1.7, 0, -.15], farmR: [-.2, 0, 0], handR: [.9, 0, 0], chest: [0, -.2, 0], head: [.1, -.1, 0] }, 'io'],
      [.24, { uarmR: [-1.0, 0, -.35], farmR: [-1.9, 0, 0], handR: [-.4, 0, 0], chest: [-.08, .15, 0], head: [-.1, .05, 0], f: -.04 }, 'out'],
      [.5, {}, 'io']
    ]
  },
  // falling quiet: knees go, then the spine, then the head
  die: {
    dur: 1.0, hold: true, keys: [
      [0, {}],
      [.18, { head: [-.5, .3, .2], spine1: [-.2, 0, .1], chest: [-.2, 0, 0], uarmL: [-.4, 0, .5], uarmR: [-.4, 0, -.5], farmL: [-.6, 0, 0], farmR: [-.6, 0, 0] }, 'out'],
      [.5, { thighL: [-.7, 0, 0], thighR: [-.6, 0, 0], shinL: [1.5, 0, 0], shinR: [1.45, 0, 0], footL: [.5, 0, 0], footR: [.5, 0, 0], spine1: [.2, 0, .1], chest: [.15, 0, 0], head: [.3, .2, .2], uarmL: [.1, 0, .1], uarmR: [.1, 0, -.1], farmL: [-.3, 0, 0], farmR: [-.3, 0, 0], py: -.42 }, 'in'],
      [1.0, { thighL: [-.75, 0, 0], thighR: [-.7, 0, 0], shinL: [1.6, 0, 0], shinR: [1.55, 0, 0], footL: [.55, 0, 0], footR: [.55, 0, 0], spine1: [.75, 0, .15], spine2: [.3, 0, 0], chest: [.3, 0, 0], head: [.6, .3, .3], uarmL: [.3, 0, .0], uarmR: [.3, 0, 0], farmL: [-.2, 0, 0], farmR: [-.2, 0, 0], py: -.5 }, 'io']
    ]
  },
  // rising out of the floor when summoned: the reverse, stiffer
  rise: {
    dur: .9, keys: [
      [0, { thighL: [-.75, 0, 0], thighR: [-.7, 0, 0], shinL: [1.6, 0, 0], shinR: [1.55, 0, 0], spine1: [.8, 0, 0], head: [.7, 0, 0], uarmL: [.3, 0, 0], uarmR: [.3, 0, 0], py: -.5 }],
      [.55, { spine1: [.3, 0, 0], head: [.5, 0, 0], thighL: [-.2, 0, 0], thighR: [-.2, 0, 0], shinL: [.4, 0, 0], shinR: [.4, 0, 0], py: -.12 }, 'io'],
      [.75, { head: [-.25, 0, 0], chest: [-.1, 0, 0] }, 'out'],
      [.9, {}, 'io']
    ]
  },
  // ---- being hit, by direction. Hit from the left: the chest turns away right, the left arm comes up late
  hurtL: {
    dur: .36, keys: [
      [0, {}],
      [.05, { chest: [-.1, -.55, .18], spine2: [0, -.2, .1], spine1: [-.1, 0, .12], head: [-.2, -.6, .25], uarmL: [-.7, 0, .7], farmL: [-1.2, 0, 0], uarmR: [.2, 0, -.5], py: -.03, f: -.05 }, 'out'],
      [.36, {}, 'io']
    ]
  },
  hurtR: {
    dur: .36, keys: [
      [0, {}],
      [.05, { chest: [-.1, .55, -.18], spine2: [0, .2, -.1], spine1: [-.1, 0, -.12], head: [-.2, .6, -.25], uarmR: [-.7, 0, -.7], farmR: [-1.2, 0, 0], uarmL: [.2, 0, .5], py: -.03, f: -.05 }, 'out'],
      [.36, {}, 'io']
    ]
  },
  // from behind: shoved forward, arms flung back, the head whips
  hurtB: {
    dur: .4, keys: [
      [0, {}],
      [.06, { spine1: [.4, 0, 0], chest: [.2, 0, 0], head: [-.45, 0, 0], uarmL: [.7, 0, .4], uarmR: [.7, 0, -.4], farmL: [-.3, 0, 0], farmR: [-.3, 0, 0], thighL: [-.35, 0, 0], shinL: [.3, 0, 0], py: -.05, f: .18 }, 'out'],
      [.4, { f: .18 }, 'io']
    ]
  },
  // a heavy blow: knocked off balance, two steps back, arms thrown wide to catch it
  // a Glazer springs off sideways after it throws: down into the knees, then gone
  hop: {
    dur: .42, keys: [
      [0, {}],
      [.1, { spine1: [.3, 0, 0], thighL: [-.5, 0, 0], shinL: [.9, 0, 0], thighR: [-.4, 0, 0], shinR: [.85, 0, 0], uarmL: [.3, 0, .3], uarmR: [.3, 0, -.3], head: [.15, 0, 0], py: -.2 }, 'out'],
      [.24, { spine1: [-.12, 0, 0], thighL: [.2, 0, 0], shinL: [.25, 0, 0], thighR: [-.35, 0, 0], shinR: [.5, 0, 0], uarmL: [-.5, 0, .7], uarmR: [-.4, 0, -.7], head: [-.1, 0, 0], py: .1 }, 'out'],
      [.42, {}, 'io']
    ]
  },
  // a Bellwarden sets itself to charge: one foot back, the shoulder dropped, the head down behind it
  brace: {
    dur: .8, keys: [
      [0, {}],
      [.5, { spine1: [.45, 0, 0], chest: [.25, -.5, 0], head: [.4, .3, 0], uarmL: [.2, 0, .5], farmL: [-1.5, 0, 0], uarmR: [.5, 0, -.3], farmR: [-.6, 0, 0], thighR: [.45, 0, 0], shinR: [.35, 0, 0], thighL: [-.55, 0, 0], shinL: [.85, 0, 0], py: -.22, f: -.12 }, 'io'],
      [.8, { spine1: [.55, 0, 0], chest: [.3, -.6, 0], head: [.45, .35, 0], uarmL: [.2, 0, .5], farmL: [-1.6, 0, 0], uarmR: [.6, 0, -.3], farmR: [-.7, 0, 0], thighR: [.5, 0, 0], shinR: [.4, 0, 0], thighL: [-.6, 0, 0], shinL: [.95, 0, 0], py: -.26, f: -.16 }, 'in']
    ]
  },
  // and goes: shoulder first, held low the whole way
  shoulder: {
    dur: .95, keys: [
      [0, { spine1: [.55, 0, 0], chest: [.3, -.6, 0], head: [.45, .35, 0], uarmL: [.2, 0, .5], farmL: [-1.6, 0, 0], py: -.26 }],
      [.1, { spine1: [.7, 0, 0], chest: [.35, -.75, 0], head: [.5, .4, 0], uarmL: [0, 0, .35], farmL: [-1.9, 0, 0], uarmR: [.9, 0, -.4], farmR: [-.3, 0, 0], py: -.2 }, 'out'],
      [.8, { spine1: [.7, 0, 0], chest: [.35, -.75, 0], head: [.5, .4, 0], uarmL: [0, 0, .35], farmL: [-1.9, 0, 0], uarmR: [.9, 0, -.4], farmR: [-.3, 0, 0], py: -.2 }, 'lin'],
      [.95, {}, 'io']
    ]
  },
  stagger: {
    dur: .8, keys: [
      [0, {}],
      [.07, { spine1: [-.38, 0, .1], chest: [-.25, .2, 0], head: [-.55, .2, .15], uarmL: [-.35, 0, 1.05], uarmR: [-.3, 0, -.95], farmL: [-.4, 0, 0], farmR: [-.5, 0, 0], py: -.02, f: -.25 }, 'out'],
      [.32, { spine1: [-.22, 0, -.08], chest: [-.1, -.15, 0], head: [-.2, -.2, -.1], uarmL: [-.2, 0, .8], uarmR: [-.45, 0, -1.0], thighR: [.4, 0, 0], shinR: [.45, 0, 0], thighL: [-.2, 0, 0], py: -.07, f: -.48 }, 'io'],
      [.58, { spine1: [.3, 0, 0], chest: [.1, 0, 0], head: [.25, 0, 0], uarmL: [-.4, 0, .4], uarmR: [-.4, 0, -.4], thighL: [-.35, 0, 0], shinL: [.55, 0, 0], thighR: [.15, 0, 0], shinR: [.3, 0, 0], py: -.13, f: -.55 }, 'io'],
      [.8, { f: -.55 }, 'io']
    ]
  },
  // a finisher: lifted off the feet, down flat on the back, then up again, stiffly
  knock: {
    dur: 1.6, keys: [
      [0, {}],
      [.12, { pelvis: [-.5, 0, 0], spine1: [-.45, 0, 0], chest: [-.25, 0, 0], head: [-.6, 0, 0], uarmL: [-1.3, 0, 1.0], uarmR: [-1.3, 0, -1.0], farmL: [-.4, 0, 0], farmR: [-.4, 0, 0], thighL: [-.7, 0, 0], thighR: [-.45, 0, 0], shinL: [.5, 0, 0], shinR: [.3, 0, 0], py: .1, f: -.55 }, 'out'],
      [.38, { pelvis: [-1.45, 0, 0], spine1: [-.05, 0, 0], head: [.15, .3, 0], uarmL: [-2.2, 0, .7], uarmR: [-2.0, 0, -.8], farmL: [-.2, 0, 0], farmR: [-.3, 0, 0], thighL: [-.35, 0, 0], thighR: [-.15, 0, 0], shinL: [.7, 0, 0], shinR: [.35, 0, 0], py: -.78, f: -1.05 }, 'in'],
      [.85, { pelvis: [-1.4, 0, 0], spine1: [.1, 0, 0], head: [.5, .1, 0], uarmL: [-2.0, 0, .5], uarmR: [-1.8, 0, -.6], farmL: [-.3, 0, 0], farmR: [-.4, 0, 0], thighL: [-.5, 0, 0], thighR: [-.3, 0, 0], shinL: [.9, 0, 0], shinR: [.6, 0, 0], py: -.76, f: -1.05 }, 'io'],
      [1.2, { thighL: [-.75, 0, 0], thighR: [-.7, 0, 0], shinL: [1.6, 0, 0], shinR: [1.55, 0, 0], footL: [.5, 0, 0], footR: [.5, 0, 0], spine1: [.6, 0, 0], head: [.4, 0, 0], uarmL: [.2, 0, .1], uarmR: [.2, 0, -.1], py: -.5, f: -1.05 }, 'io'],
      [1.6, { head: [-.2, 0, 0], f: -1.05 }, 'io']
    ]
  },
  // killed by a heavy blow: thrown back and down, arms flung over the head
  dieBack: {
    dur: 1.0, hold: true, keys: [
      [0, {}],
      [.14, { pelvis: [-.35, 0, 0], spine1: [-.55, 0, 0], chest: [-.25, 0, 0], head: [-.65, 0, 0], uarmL: [-1.4, 0, 1.0], uarmR: [-1.4, 0, -1.0], thighL: [-.5, 0, 0], shinL: [.4, 0, 0], py: .06, f: -.5 }, 'out'],
      [.55, { pelvis: [-1.1, 0, 0], spine1: [-.2, 0, 0], head: [-.3, .2, 0], uarmL: [-2.3, 0, .8], uarmR: [-2.2, 0, -.9], thighL: [-.4, 0, 0], thighR: [-.2, 0, 0], shinL: [.5, 0, 0], shinR: [.3, 0, 0], py: -.55, f: -.95 }, 'in'],
      [1.0, { pelvis: [-1.5, 0, 0], spine1: [-.05, 0, 0], head: [-.15, .4, .1], uarmL: [-2.6, 0, .6], uarmR: [-2.4, 0, -.7], farmL: [-.2, 0, 0], farmR: [-.5, 0, 0], thighL: [-.3, 0, 0], thighR: [-.12, 0, 0], shinL: [.75, 0, 0], shinR: [.3, 0, 0], py: -.8, f: -1.05 }, 'out']
    ]
  },
  // killed by a sure double: turned half round by it, then down on the knees, then forward
  dieTwist: {
    dur: 1.1, hold: true, keys: [
      [0, {}],
      [.2, { pelvis: [0, 1.3, 0], chest: [-.2, .6, 0], head: [-.4, .6, .2], uarmL: [-.4, 0, 1.2], uarmR: [-.2, 0, -.4], farmL: [-.3, 0, 0], py: -.05 }, 'out'],
      [.6, { pelvis: [0, 2.2, 0], chest: [.1, .3, 0], head: [.2, .3, .3], thighL: [-.7, 0, 0], thighR: [-.6, 0, 0], shinL: [1.5, 0, 0], shinR: [1.45, 0, 0], footL: [.5, 0, 0], footR: [.5, 0, 0], uarmL: [.1, 0, .3], uarmR: [.1, 0, -.3], py: -.42 }, 'in'],
      [1.1, { pelvis: [0, 2.4, 0], spine1: [.8, 0, .1], spine2: [.3, 0, 0], chest: [.3, 0, 0], head: [.6, .3, .3], thighL: [-.75, 0, 0], thighR: [-.7, 0, 0], shinL: [1.6, 0, 0], shinR: [1.55, 0, 0], footL: [.55, 0, 0], footR: [.55, 0, 0], uarmL: [.4, 0, 0], uarmR: [.4, 0, 0], py: -.5 }, 'io']
    ]
  },
  // Glazers: an underarm lob, the whole body uncoiling behind it
  lob: {
    dur: .8, hit: .52, keys: [
      [0, {}],
      [.45, { uarmR: [.8, 0, -.3], farmR: [-.4, 0, 0], chest: [.1, .45, 0], spine1: [.15, 0, 0], thighR: [.2, 0, 0], thighL: [-.25, 0, 0], shinL: [.3, 0, 0], head: [.1, .2, 0], py: -.1 }, 'in'],
      [.52, { uarmR: [-1.7, 0, -.1], farmR: [-.1, 0, 0], handR: [-.5, 0, 0], chest: [-.1, -.35, 0], spine1: [-.05, 0, 0], thighL: [-.35, 0, 0], shinL: [.3, 0, 0], head: [-.15, -.1, 0], py: -.04, f: .1 }, 'out'],
      [.8, { f: .1 }, 'io']
    ]
  },
  // ---- Ode
  // Kesh's antlers: both hands sweep in and cross in front, like antlers raking
  rake: {
    dur: .32, hit: .11, keys: [
      [0, {}],
      [.06, { uarmL: [-.55, 0, .95], uarmR: [-.55, 0, -.95], farmL: [-.8, 0, 0], farmR: [-.8, 0, 0], chest: [-.1, 0, 0], head: [-.1, 0, 0], py: -.02 }, 'in'],
      [.11, { uarmL: [-.6, 0, -.35], uarmR: [-.6, 0, .35], farmL: [-.15, 0, 0], farmR: [-.15, 0, 0], handL: [.2, 0, 0], handR: [.2, 0, 0], chest: [.2, 0, 0], spine1: [.15, 0, 0], thighL: [-.3, 0, 0], shinL: [.35, 0, 0], head: [.15, 0, 0], py: -.06, f: .2 }, 'out'],
      [.22, { uarmL: [-.5, 0, -.5], uarmR: [-.5, 0, .5], farmL: [-.3, 0, 0], farmR: [-.3, 0, 0], chest: [.15, 0, 0], spine1: [.1, 0, 0], thighL: [-.25, 0, 0], shinL: [.3, 0, 0], py: -.05, f: .24 }, 'io'],
      [.32, { f: .24 }, 'io']
    ]
  },
  // a one-handed diagonal cut from high on the right down across the body (the hooks and the antlers); cutL is its mirror
  cutR: {
    dur: .28, hit: .1, keys: [
      [0, {}],
      [.05, { chest: [0, .5, 0], spine2: [0, .2, 0], uarmR: [-1.4, 0, -.55], farmR: [-1.0, 0, 0], uarmL: [-.3, 0, .2], farmL: [-1.0, 0, 0], head: [0, -.2, 0], py: -.02 }, 'in'],
      [.1, { chest: [.1, -.45, 0], spine2: [0, -.18, 0], spine1: [.12, 0, 0], uarmR: [-.5, 0, .35], farmR: [-.15, 0, 0], handR: [.15, 0, 0], uarmL: [-.5, 0, .3], farmL: [-1.2, 0, 0], thighL: [-.3, 0, 0], shinL: [.35, 0, 0], head: [.05, .2, 0], py: -.06, f: .18 }, 'out'],
      [.2, { chest: [.08, -.5, 0], spine2: [0, -.15, 0], uarmR: [-.35, 0, .45], farmR: [-.25, 0, 0], uarmL: [-.45, 0, .3], farmL: [-1.1, 0, 0], thighL: [-.25, 0, 0], shinL: [.3, 0, 0], py: -.05, f: .2 }, 'io'],
      [.28, { f: .2 }, 'io']
    ]
  },
  // the Wick Pike's second thrust: lower and longer, off the other foot
  stab2: {
    dur: .4, hit: .15, keys: [
      [0, {}],
      [.08, { chest: [0, -.35, 0], spine2: [0, -.12, 0], uarmR: [.35, 0, -.25], farmR: [-.45, 0, 0], uarmL: [-.5, 0, .5], farmL: [-1.2, 0, 0], thighL: [.25, 0, 0], thighR: [-.15, 0, 0], shinR: [.3, 0, 0], py: -.06, f: -.05 }, 'in'],
      [.15, { chest: [.2, .3, 0], spine2: [.1, .1, 0], spine1: [.3, 0, 0], uarmR: [-.8, 0, -.1], farmR: [0, 0, 0], handR: [.12, 0, 0], uarmL: [-1.1, 0, .35], farmL: [-.4, 0, 0], thighR: [-.7, 0, 0], shinR: [.6, 0, 0], thighL: [.45, 0, 0], shinL: [.3, 0, 0], head: [-.1, -.15, 0], py: -.15, f: .42 }, 'out'],
      [.28, { chest: [.15, .25, 0], spine1: [.25, 0, 0], uarmR: [-.75, 0, -.1], farmR: [-.1, 0, 0], handR: [.12, 0, 0], uarmL: [-1.05, 0, .35], farmL: [-.45, 0, 0], thighR: [-.6, 0, 0], shinR: [.55, 0, 0], thighL: [.4, 0, 0], py: -.13, f: .45 }, 'io'],
      [.4, { f: .45 }, 'io']
    ]
  },
  // the Wick Pike's wide sweep: held low and long, the hips carrying it round through half a circle
  pikeSweep: {
    dur: .5, hit: .22, keys: [
      [0, {}],
      [.12, { pelvis: [0, .4, 0], chest: [0, .9, 0], spine2: [0, .35, 0], uarmR: [.1, 0, .5], farmR: [-.25, 0, 0], uarmL: [-.5, 0, .5], farmL: [-1.0, 0, 0], thighR: [.2, 0, 0], head: [0, .4, 0], py: -.08 }, 'in'],
      [.22, { pelvis: [0, -.4, 0], chest: [.1, -.8, 0], spine2: [0, -.3, 0], spine1: [.15, 0, 0], uarmR: [-.25, 0, -.55], farmR: [-.1, 0, 0], uarmL: [.2, 0, .5], farmL: [-.6, 0, 0], thighL: [-.45, 0, 0], shinL: [.45, 0, 0], head: [0, -.3, 0], py: -.12, f: .2 }, 'out'],
      [.36, { pelvis: [0, -.5, 0], chest: [.08, -.95, 0], spine2: [0, -.35, 0], uarmR: [-.2, 0, -.7], farmR: [-.2, 0, 0], uarmL: [.2, 0, .5], farmL: [-.6, 0, 0], thighL: [-.4, 0, 0], shinL: [.4, 0, 0], py: -.1, f: .24 }, 'io'],
      [.5, { f: .24 }, 'io']
    ]
  },
  // the Bellbreaker's return: the sweep comes back the other way, the weight thrown onto the right foot
  backsweep: {
    dur: .58, hit: .28, keys: [
      [0, {}],
      [.2, { pelvis: [0, -.5, 0], chest: [0, -.75, 0], spine2: [0, -.3, 0], uarmR: [-.3, 0, -.6], farmR: [-.3, 0, 0], uarmL: [-.5, 0, -.3], farmL: [-.9, 0, 0], thighL: [.2, 0, 0], thighR: [-.25, 0, 0], shinR: [.4, 0, 0], head: [0, -.3, 0], py: -.08 }, 'in'],
      [.28, { pelvis: [0, .45, 0], chest: [.12, .75, 0], spine2: [0, .3, 0], spine1: [.15, 0, 0], uarmR: [-.55, 0, .7], farmR: [-.1, 0, 0], uarmL: [-.55, 0, .6], farmL: [-.5, 0, 0], thighR: [-.45, 0, 0], shinR: [.5, 0, 0], thighL: [.3, 0, 0], head: [0, .25, 0], py: -.1, f: .2 }, 'out'],
      [.44, { pelvis: [0, .55, 0], chest: [.1, .85, 0], spine2: [0, .3, 0], uarmR: [-.35, 0, .6], farmR: [-.25, 0, 0], uarmL: [-.5, 0, .7], farmL: [-.5, 0, 0], thighR: [-.4, 0, 0], shinR: [.45, 0, 0], py: -.1, f: .26 }, 'io'],
      [.58, { f: .26 }, 'io']
    ]
  },
  // the gore: head down, antlers forward, the whole body behind them, then a toss
  gore: {
    dur: .56, hit: .24, keys: [
      [0, {}],
      [.15, { spine1: [.45, 0, 0], chest: [.15, 0, 0], head: [.5, 0, 0], uarmL: [.55, 0, .3], uarmR: [.55, 0, -.3], farmL: [-1.4, 0, 0], farmR: [-1.4, 0, 0], thighL: [-.35, 0, 0], shinL: [.7, 0, 0], thighR: [.3, 0, 0], shinR: [.5, 0, 0], py: -.16, f: -.08 }, 'in'],
      [.24, { spine1: [.65, 0, 0], chest: [.2, 0, 0], head: [.65, 0, 0], uarmL: [-1.55, 0, .25], uarmR: [-1.55, 0, -.25], farmL: [-.1, 0, 0], farmR: [-.1, 0, 0], thighL: [-.75, 0, 0], shinL: [.55, 0, 0], thighR: [.5, 0, 0], shinR: [.2, 0, 0], py: -.15, f: .75 }, 'out'],
      [.38, { spine1: [.1, 0, 0], chest: [-.2, 0, 0], head: [-.45, 0, 0], uarmL: [-1.9, 0, .45], uarmR: [-1.9, 0, -.45], farmL: [-.2, 0, 0], farmR: [-.2, 0, 0], thighL: [-.4, 0, 0], shinL: [.3, 0, 0], py: -.04, f: .82 }, 'out'],
      [.56, { f: .82 }, 'io']
    ]
  },
  // the Bellbreaker: a flat, two-handed sweep with the hips turning all the way through
  sweep: {
    dur: .6, hit: .3, keys: [
      [0, {}],
      [.22, { pelvis: [0, .55, 0], chest: [0, .7, 0], spine2: [0, .3, 0], uarmR: [-.4, 0, .8], farmR: [-.5, 0, 0], uarmL: [-.55, 0, .55], farmL: [-.9, 0, 0], thighR: [.2, 0, 0], thighL: [-.25, 0, 0], shinL: [.4, 0, 0], head: [0, .3, 0], py: -.08 }, 'in'],
      [.3, { pelvis: [0, -.4, 0], chest: [.12, -.7, 0], spine2: [0, -.3, 0], spine1: [.15, 0, 0], uarmR: [-.45, 0, -.6], farmR: [-.1, 0, 0], uarmL: [-.6, 0, -.15], farmL: [-.35, 0, 0], thighL: [-.45, 0, 0], shinL: [.5, 0, 0], thighR: [.3, 0, 0], head: [0, -.2, 0], py: -.12, f: .25 }, 'out'],
      [.46, { pelvis: [0, -.55, 0], chest: [.1, -.85, 0], spine2: [0, -.3, 0], uarmR: [-.4, 0, -.85], farmR: [-.25, 0, 0], uarmL: [-.55, 0, -.35], farmL: [-.45, 0, 0], thighL: [-.4, 0, 0], shinL: [.45, 0, 0], py: -.11, f: .3 }, 'io'],
      [.6, { f: .3 }, 'io']
    ]
  },
  // the Bellbreaker's smash: a hop in, the clapper over the head with both hands, everything brought down
  smash: {
    dur: .85, hit: .46, keys: [
      [0, {}],
      [.3, { spine1: [-.35, 0, 0], chest: [-.25, 0, 0], uarmR: [-2.95, 0, .1], uarmL: [-2.95, 0, -.1], farmR: [-.9, 0, 0], farmL: [-.9, 0, 0], head: [-.4, 0, 0], thighL: [-.35, 0, 0], shinL: [.6, 0, 0], footL: [-.3, 0, 0], footR: [-.4, 0, 0], py: .14, f: .25 }, 'in'],
      [.46, { spine1: [.7, 0, 0], spine2: [.25, 0, 0], chest: [.25, 0, 0], uarmR: [-.75, 0, .15], uarmL: [-.75, 0, -.15], farmR: [0, 0, 0], farmL: [0, 0, 0], thighL: [-.7, 0, 0], shinL: [.9, 0, 0], thighR: [.35, 0, 0], shinR: [.75, 0, 0], head: [.2, 0, 0], py: -.26, f: .55 }, 'out'],
      [.66, { spine1: [.62, 0, 0], spine2: [.2, 0, 0], chest: [.22, 0, 0], uarmR: [-.65, 0, .15], uarmL: [-.65, 0, -.15], thighL: [-.65, 0, 0], shinL: [.85, 0, 0], thighR: [.35, 0, 0], shinR: [.7, 0, 0], head: [.15, 0, 0], py: -.24, f: .55 }, 'lin'],
      [.85, { f: .55 }, 'io']
    ]
  },
  // the Comet: crouch, leap with the weapon over the head, come down with everything
  comet: {
    dur: .72, hit: .42, keys: [
      [0, {}],
      [.12, { spine1: [.35, 0, 0], head: [.2, 0, 0], uarmL: [.5, 0, .3], uarmR: [.5, 0, -.3], thighL: [-.5, 0, 0], thighR: [-.5, 0, 0], shinL: [1.0, 0, 0], shinR: [1.0, 0, 0], footL: [-.4, 0, 0], footR: [-.4, 0, 0], py: -.22 }, 'in'],
      [.3, { spine1: [-.3, 0, 0], chest: [-.2, 0, 0], head: [-.35, 0, 0], uarmL: [-2.9, 0, -.15], uarmR: [-2.9, 0, .15], farmL: [-.6, 0, 0], farmR: [-.6, 0, 0], thighL: [-.9, 0, 0], thighR: [-.3, 0, 0], shinL: [1.5, 0, 0], shinR: [.9, 0, 0], py: .55, f: .55 }, 'out'],
      [.42, { spine1: [.75, 0, 0], spine2: [.25, 0, 0], chest: [.25, 0, 0], head: [.2, 0, 0], uarmL: [-.7, 0, -.2], uarmR: [-.7, 0, .2], farmL: [-.05, 0, 0], farmR: [-.05, 0, 0], thighL: [-.75, 0, 0], shinL: [1.0, 0, 0], thighR: [.4, 0, 0], shinR: [.9, 0, 0], py: -.3, f: .95 }, 'in'],
      [.58, { spine1: [.65, 0, 0], chest: [.2, 0, 0], uarmL: [-.6, 0, -.2], uarmR: [-.6, 0, .2], thighL: [-.7, 0, 0], shinL: [.95, 0, 0], thighR: [.4, 0, 0], shinR: [.85, 0, 0], py: -.28, f: .95 }, 'lin'],
      [.72, { f: .95 }, 'io']
    ]
  },
  // Ember Flurry (rank 2): pause a beat after the second strike, then strike: three quick cuts, right, left, right, stepping in
  flurry: {
    dur: .56, hit: .1, hits: [.22, .34], keys: [
      [0, { chest: [0, .4, 0], uarmR: [-.8, 0, .4], farmR: [-.7, 0, 0] }],
      [.05, { chest: [0, .65, 0], spine2: [0, .2, 0], uarmR: [-.7, 0, .8], farmR: [-1.3, 0, 0], uarmL: [.2, 0, .3], thighR: [-.15, 0, 0], py: -.04 }, 'in'],
      [.1, { chest: [0, -.55, 0], spine2: [0, -.2, 0], spine1: [.12, 0, 0], uarmR: [-1.3, 0, -.75], farmR: [-.15, 0, 0], uarmL: [.35, 0, .45], thighL: [-.35, 0, 0], shinL: [.35, 0, 0], py: -.06, f: .14 }, 'out'],
      [.16, { chest: [0, -.7, 0], spine2: [0, -.25, 0], uarmR: [-.75, 0, -1.1], farmR: [-1.2, 0, 0], uarmL: [.3, 0, .4], py: -.05, f: .16 }, 'in'],
      [.22, { chest: [0, .6, 0], spine2: [0, .25, 0], spine1: [.12, 0, 0], uarmR: [-1.35, 0, .45], farmR: [-.2, 0, 0], uarmL: [.3, 0, .35], thighR: [-.35, 0, 0], shinR: [.35, 0, 0], py: -.07, f: .3 }, 'out'],
      [.28, { chest: [0, .75, 0], spine2: [0, .25, 0], uarmR: [-.7, 0, .85], farmR: [-1.4, 0, 0], uarmL: [.25, 0, .35], py: -.05, f: .32 }, 'in'],
      [.34, { chest: [.1, -.65, 0], spine2: [.05, -.25, 0], spine1: [.18, 0, 0], uarmR: [-1.45, 0, -.6], farmR: [-.1, 0, 0], uarmL: [.4, 0, .5], thighL: [-.5, 0, 0], shinL: [.5, 0, 0], thighR: [.25, 0, 0], head: [.1, .2, 0], py: -.09, f: .48 }, 'out'],
      [.44, { chest: [.08, -.75, 0], spine1: [.15, 0, 0], uarmR: [-1.0, 0, -1.0], farmR: [-.4, 0, 0], uarmL: [.35, 0, .45], thighL: [-.45, 0, 0], shinL: [.45, 0, 0], py: -.08, f: .5 }, 'io'],
      [.56, { f: .5 }, 'io']
    ]
  },
  // holding strike (rank 4): Ode draws the torch back low behind the right hip and sinks, gathering
  gather: {
    dur: 1.6, keys: [
      [0, {}],
      [.22, { chest: [.1, -.8, 0], spine2: [.05, -.3, 0], spine1: [.18, 0, 0], uarmR: [.45, 0, -.55], farmR: [-.6, 0, 0], uarmL: [-.55, 0, .35], farmL: [-1.1, 0, 0], thighL: [-.35, 0, 0], shinL: [.55, 0, 0], thighR: [.25, 0, 0], shinR: [.45, 0, 0], head: [.1, .35, 0], py: -.12 }, 'out'],
      [1.6, { chest: [.12, -.85, 0], spine2: [.05, -.32, 0], spine1: [.2, 0, 0], uarmR: [.5, 0, -.6], farmR: [-.65, 0, 0], uarmL: [-.6, 0, .4], farmL: [-1.15, 0, 0], thighL: [-.38, 0, 0], shinL: [.6, 0, 0], thighR: [.28, 0, 0], shinR: [.5, 0, 0], head: [.1, .38, 0], py: -.14 }, 'io']
    ]
  },
  // Lighthouse (rank 4): released from the gather, a wide whipping cleave that turns the whole body, a long step in
  cleave: {
    dur: .62, hit: .12, keys: [
      [0, { chest: [.12, -.85, 0], spine2: [.05, -.32, 0], spine1: [.2, 0, 0], uarmR: [.5, 0, -.6], farmR: [-.65, 0, 0], uarmL: [-.6, 0, .4], thighL: [-.38, 0, 0], shinL: [.6, 0, 0], thighR: [.28, 0, 0], shinR: [.5, 0, 0], py: -.14 }],
      [.12, { chest: [-.05, .9, 0], spine2: [0, .35, 0], spine1: [.1, .2, 0], uarmR: [-1.5, 0, .2], farmR: [-.05, 0, 0], uarmL: [.4, 0, .9], farmL: [-.3, 0, 0], thighL: [-.7, 0, 0], shinL: [.55, 0, 0], thighR: [.45, 0, 0], shinR: [.2, 0, 0], head: [-.1, -.35, 0], py: -.12, f: .7 }, 'out'],
      [.3, { chest: [0, 1.15, 0], spine2: [0, .4, 0], spine1: [.08, .25, 0], uarmR: [-1.1, 0, .9], farmR: [-.3, 0, 0], uarmL: [.45, 0, 1.0], thighL: [-.6, 0, 0], shinL: [.5, 0, 0], thighR: [.4, 0, 0], head: [-.05, -.45, 0], py: -.1, f: .82 }, 'io'],
      [.62, { f: .82 }, 'io']
    ]
  },
  // a deflect: a quick turn, the weapon brought across the body
  parry: {
    dur: .3, keys: [
      [0, {}],
      [.05, { chest: [-.05, .5, 0], spine2: [0, .2, 0], uarmR: [-1.5, 0, .35], farmR: [-1.3, 0, 0], uarmL: [-1.1, 0, .2], farmL: [-1.4, 0, 0], head: [-.1, .15, 0], py: -.04, f: -.06 }, 'out'],
      [.3, { f: -.06 }, 'io']
    ]
  },
  // the Flare: the torch thrust up over the head, the face turned away from the light
  flare: {
    dur: .55, keys: [
      [0, {}],
      [.1, { uarmR: [-2.9, 0, -.1], farmR: [-.15, 0, 0], uarmL: [-.6, 0, .6], farmL: [-1.3, 0, 0], chest: [-.18, 0, 0], head: [.2, -.5, 0], py: .03 }, 'out'],
      [.32, { uarmR: [-2.95, 0, -.1], farmR: [-.1, 0, 0], uarmL: [-.6, 0, .65], farmL: [-1.35, 0, 0], chest: [-.2, 0, 0], head: [.25, -.55, 0], py: .02 }, 'io'],
      [.55, {}, 'io']
    ]
  },
  // calling Vesper: the free hand thrown up at the sky, the head back
  call: {
    dur: 1.0, keys: [
      [0, {}],
      [.22, { uarmL: [-2.85, 0, .35], farmL: [-.1, 0, 0], handL: [-.3, 0, 0], head: [-.6, 0, 0], chest: [-.25, -.2, 0], spine1: [-.1, 0, 0], uarmR: [-.3, 0, -.55], py: .02 }, 'out'],
      [.65, { uarmL: [-2.9, 0, .3], farmL: [-.05, 0, 0], head: [-.65, 0, 0], chest: [-.28, -.2, 0], spine1: [-.12, 0, 0], uarmR: [-.3, 0, -.6], py: .02 }, 'io'],
      [1.0, {}, 'io']
    ]
  },
  // tearing free of Hollis's tether: twist, wrench, and stagger out of it
  wrench: {
    dur: .55, keys: [
      [0, {}],
      [.12, { chest: [-.1, -.75, 0], spine2: [0, -.3, 0], spine1: [.2, 0, 0], uarmL: [.4, 0, .9], uarmR: [-.9, 0, -.7], farmR: [-1.2, 0, 0], head: [-.2, -.5, 0], py: -.08 }, 'in'],
      [.24, { chest: [.15, .55, 0], spine2: [0, .25, 0], spine1: [.3, 0, 0], uarmL: [-.8, 0, .5], uarmR: [.5, 0, -.6], farmL: [-1.0, 0, 0], head: [.2, .4, 0], thighL: [-.35, 0, 0], shinL: [.4, 0, 0], py: -.1, f: .2 }, 'out'],
      [.55, { f: .2 }, 'io']
    ]
  },
  // Orsolo, when Hollis takes him: lifted by the wrists and the back of the neck, head lolling, then set down wrong
  strung: {
    dur: 1.8, keys: [
      [0, {}],
      [.35, { uarmL: [-.4, 0, 2.3], uarmR: [-.4, 0, -2.3], farmL: [-.1, 0, 0], farmR: [-.1, 0, 0], handL: [.9, 0, 0], handR: [.9, 0, 0], head: [.9, .2, .35], chest: [-.1, 0, 0], spine1: [-.05, 0, 0], footL: [.6, 0, 0], footR: [.6, 0, 0], py: .16 }, 'out'],
      [1.2, { uarmL: [-.5, 0, 2.4], uarmR: [-.3, 0, -2.2], farmL: [-.2, 0, 0], handL: [1, 0, 0], handR: [.8, 0, 0], head: [.7, -.5, -.3], chest: [-.05, .2, 0], footL: [.7, 0, 0], footR: [.5, 0, 0], py: .2 }, 'io'],
      [1.45, { uarmL: [-.2, 0, 1.0], uarmR: [-.2, 0, -1.0], head: [-.4, 0, 0], chest: [-.2, 0, 0], py: -.06 }, 'out'],
      [1.8, {}, 'io']
    ]
  },
  // a Penitent hanging off Ode's back: arms locked round, head down
  cling: {
    dur: 1.0, hold: true, keys: [
      [0, {}],
      [.15, { uarmL: [-1.5, 0, -.35], uarmR: [-1.5, 0, .35], farmL: [-1.5, 0, 0], farmR: [-1.5, 0, 0], spine1: [.45, 0, 0], chest: [.2, 0, 0], head: [.6, .3, 0], thighL: [-.5, 0, 0], thighR: [-.3, 0, 0], shinL: [.9, 0, 0], shinR: [.7, 0, 0], py: .1 }, 'out'],
      [1.0, { uarmL: [-1.55, 0, -.4], uarmR: [-1.55, 0, .4], farmL: [-1.55, 0, 0], farmR: [-1.55, 0, 0], spine1: [.5, 0, 0], chest: [.2, 0, 0], head: [.65, .35, 0], thighL: [-.55, 0, 0], thighR: [-.35, 0, 0], shinL: [.95, 0, 0], shinR: [.75, 0, 0], py: .1 }, 'io']
    ]
  },
  // Ode shrugging something off the back: elbows thrown back, a hard twist
  shrug: {
    dur: .36, keys: [
      [0, {}],
      [.08, { uarmL: [.9, 0, .5], uarmR: [.9, 0, -.5], farmL: [-1.6, 0, 0], farmR: [-1.6, 0, 0], chest: [-.2, .45, 0], spine1: [.15, 0, 0], head: [.1, .3, 0], py: -.08 }, 'out'],
      [.18, { uarmL: [.7, 0, .6], uarmR: [.7, 0, -.6], farmL: [-1.4, 0, 0], farmR: [-1.4, 0, 0], chest: [-.15, -.5, 0], spine1: [.2, 0, 0], head: [.1, -.3, 0], py: -.1 }, 'io'],
      [.36, {}, 'io']
    ]
  },
  // waking someone: Ode lowers the torch and puts a bare hand to the glaze, gently
  reach: {
    dur: 1.1, hit: .55, keys: [
      [0, {}],
      [.4, { uarmL: [-1.25, 0, .1], farmL: [-.25, 0, 0], handL: [-.5, 0, 0], uarmR: [.1, 0, -.35], farmR: [-.4, 0, 0], spine1: [.3, 0, 0], chest: [.1, 0, 0], head: [.3, 0, 0], thighL: [-.45, 0, 0], shinL: [.6, 0, 0], thighR: [.25, 0, 0], shinR: [.45, 0, 0], py: -.16, f: .12 }, 'io'],
      [.8, { uarmL: [-1.3, 0, .1], farmL: [-.2, 0, 0], handL: [-.6, 0, 0], uarmR: [.1, 0, -.35], farmR: [-.4, 0, 0], spine1: [.32, 0, 0], chest: [.1, 0, 0], head: [.35, 0, 0], thighL: [-.45, 0, 0], shinL: [.6, 0, 0], thighR: [.25, 0, 0], shinR: [.45, 0, 0], py: -.17, f: .12 }, 'io'],
      [1.1, { f: .12 }, 'io']
    ]
  },
  // the woken: down on the knees, hands open in front of them, looking up for the first time in years
  kneel: {
    dur: 1.4, hold: true, keys: [
      [0, {}],
      [.5, { thighL: [-.75, 0, 0], thighR: [-.7, 0, 0], shinL: [1.6, 0, 0], shinR: [1.55, 0, 0], footL: [.5, 0, 0], footR: [.5, 0, 0], spine1: [.35, 0, 0], head: [.5, 0, 0], uarmL: [-.5, 0, .15], uarmR: [-.5, 0, -.15], farmL: [-.9, 0, 0], farmR: [-.9, 0, 0], handL: [.5, .8, 0], handR: [.5, -.8, 0], py: -.48 }, 'io'],
      [1.4, { thighL: [-.75, 0, 0], thighR: [-.7, 0, 0], shinL: [1.6, 0, 0], shinR: [1.55, 0, 0], footL: [.5, 0, 0], footR: [.5, 0, 0], spine1: [.05, 0, 0], chest: [-.15, 0, 0], head: [-.5, 0, 0], uarmL: [-.7, 0, .2], uarmR: [-.7, 0, -.2], farmL: [-1.1, 0, 0], farmR: [-1.1, 0, 0], handL: [.6, .9, 0], handR: [.6, -.9, 0], py: -.48 }, 'io']
    ]
  },
  // the Stilled reach with both hands for Ode: arms come up wide and open, then the whole body pitches in to close them
  grasp: {
    dur: 1.0, hit: .58, keys: [
      [0, {}],
      [.48, { uarmL: [-1.55, 0, .55], uarmR: [-1.55, 0, -.55], farmL: [-.25, 0, 0], farmR: [-.25, 0, 0], handL: [-.4, 0, 0], handR: [-.4, 0, 0], spine1: [-.12, 0, 0], chest: [-.1, 0, 0], head: [-.15, 0, 0], thighR: [.2, 0, 0], py: .02, f: -.1 }, 'in'],
      [.58, { uarmL: [-1.45, 0, -.1], uarmR: [-1.45, 0, .1], farmL: [-.55, 0, 0], farmR: [-.55, 0, 0], handL: [.5, 0, 0], handR: [.5, 0, 0], spine1: [.4, 0, 0], chest: [.12, 0, 0], head: [.1, 0, 0], thighL: [-.6, 0, 0], shinL: [.65, 0, 0], thighR: [.3, 0, 0], py: -.14, f: .55 }, 'out'],
      [.78, { uarmL: [-1.2, 0, -.15], uarmR: [-1.2, 0, .15], farmL: [-.9, 0, 0], farmR: [-.9, 0, 0], handL: [.6, 0, 0], handR: [.6, 0, 0], spine1: [.32, 0, 0], thighL: [-.5, 0, 0], shinL: [.55, 0, 0], py: -.12, f: .55 }, 'io'],
      [1.0, { f: .55 }, 'io']
    ]
  },
  // Ode takes a relic off a cairn: stoops, takes it in his left hand, lifts it over his head and looks up at it
  lift: {
    dur: 1.75, keys: [
      [0, { ...CARRY }],
      [.36, { ...CARRY, spine1: [.5, 0, 0], chest: [.18, 0, 0], head: [.35, 0, 0], thighL: [-.55, 0, 0], shinL: [1.0, 0, 0], thighR: [-.25, 0, 0], shinR: [.85, 0, 0], footL: [-.2, 0, 0], uarmL: [-.95, 0, .1], farmL: [-.35, 0, 0], handL: [.3, 0, 0], py: -.3 }, 'io'],
      [.82, { uarmL: [-2.95, 0, -.05], farmL: [-.25, 0, 0], handL: [-.3, 0, 0], uarmR: [-.35, 0, .55], farmR: [-1.0, 0, 0], chest: [-.18, 0, 0], spine1: [-.12, 0, 0], head: [-.6, 0, 0], py: .02 }, 'out'],
      [1.4, { uarmL: [-3.0, 0, -.05], farmL: [-.3, 0, 0], handL: [-.4, 0, 0], uarmR: [-.4, 0, .6], farmR: [-1.0, 0, 0], chest: [-.22, 0, 0], spine1: [-.14, 0, 0], head: [-.65, 0, 0], py: .03 }, 'io'],
      [1.75, { ...CARRY }, 'io']
    ]
  },
  // ---- Ode's flair. CARRY is the torch arm as he holds it at rest, so these begin and end where his hand already is ----
  // an idle habit: the torch tossed up a hand's width, turned once over in the air, caught
  torchSpin: {
    dur: 1.5, keys: [
      [0, { ...CARRY }],
      [.3, { uarmR: [-.3, 0, .38], farmR: [-1.0, 0, 0], handR: [-.5, 0, 0], head: [.22, -.2, 0], chest: [0, -.08, 0], py: -.03 }, 'io'],
      [.48, { uarmR: [-.62, 0, .34], farmR: [-1.4, 0, 0], handR: [1.4, 0, 0], head: [.05, -.2, 0], chest: [0, -.08, 0], py: .02 }, 'out'],
      [.86, { uarmR: [-.5, 0, .36], farmR: [-1.3, 0, 0], handR: [6.0, 0, 0], head: [.12, -.2, 0], chest: [0, -.06, 0] }, 'lin'],
      [1.0, { uarmR: [-.3, 0, .4], farmR: [-1.1, 0, 0], handR: [6.2832, 0, 0], head: [.2, -.15, 0], py: -.04 }, 'out'],
      [1.5, { ...CARRY, handR: [6.2832, 0, 0] }, 'io']
    ]
  },
  // an idle habit: the neck rolled out, one shoulder then the other. He has slept on stone for a long time
  rollNeck: {
    dur: 2.6, keys: [
      [0, { ...CARRY }],
      [.5, { ...CARRY, head: [.3, .25, .3], clavL: [0, 0, .16], chest: [.04, .1, .04], spine1: [.04, 0, 0] }, 'io'],
      [1.1, { ...CARRY, head: [-.32, 0, .05], clavL: [0, 0, .05], clavR: [0, 0, -.08], chest: [-.1, 0, 0], spine1: [-.06, 0, 0], py: .01 }, 'io'],
      [1.7, { ...CARRY, head: [.28, -.25, -.3], clavR: [0, 0, -.18], chest: [.04, -.1, -.04], spine1: [.04, 0, 0] }, 'io'],
      [2.1, { ...CARRY, head: [.1, -.05, -.05], clavL: [0, 0, -.1], clavR: [0, 0, .1], chest: [.05, 0, 0], py: -.02 }, 'io'],
      [2.6, { ...CARRY }, 'io']
    ]
  },
  // an idle habit: a look back over the shoulder at the way he came, the torch lifted to see by
  lookBack: {
    dur: 3.0, keys: [
      [0, { ...CARRY }],
      [.7, { uarmR: [-.75, 0, .3], farmR: [-1.0, 0, 0], chest: [0, .45, 0], spine2: [0, .2, 0], spine1: [0, .1, 0], head: [-.05, .75, 0], thighL: [0, .2, 0], uarmL: [.15, 0, -.12], py: -.02 }, 'io'],
      [1.9, { uarmR: [-.85, 0, .28], farmR: [-.9, 0, 0], chest: [0, .5, 0], spine2: [0, .22, 0], spine1: [0, .1, 0], head: [-.12, .85, .06], thighL: [0, .2, 0], uarmL: [.18, 0, -.12], py: -.02 }, 'io'],
      [2.35, { uarmR: [-.5, 0, .38], farmR: [-1.15, 0, 0], chest: [0, .1, 0], head: [.2, .1, 0] }, 'io'],
      [3.0, { ...CARRY }, 'io']
    ]
  },
  // an idle habit: the bare hand held over the flame for a moment. It gives light, and almost no heat
  // lifting the lantern to look into it, the free hand coming up to cup the flame
  lampLook: { dur: 3.4, keys: [[0, { ...CARRY }],
    [.7, { uarmR: [-1.0, 0, .22], farmR: [-1.6, 0, 0], handR: [.3, 0, 0], head: [.12, -.28, .08], chest: [.03, -.1, 0], py: -.01 }, 'io'],
    [1.5, { uarmR: [-1.08, 0, .16], farmR: [-1.66, 0, 0], handR: [.5, .35, 0], uarmL: [-.95, 0, -.5], farmL: [-1.35, 0, 0], handL: [.35, 0, 0], head: [.2, -.32, .1], chest: [.06, -.13, 0], spine1: [.04, 0, 0] }, 'io'],
    [2.4, { uarmR: [-1.04, 0, .18], farmR: [-1.62, 0, 0], handR: [.35, -.3, 0], uarmL: [-.9, 0, -.48], farmL: [-1.3, 0, 0], handL: [.5, .2, 0], head: [.16, -.26, .04], chest: [.05, -.1, 0], spine1: [.04, 0, 0] }, 'io'],
    [3.4, { ...CARRY }, 'io']], gripL: u => u > .3 && u < .8 ? .35 : 0 },
  // the lantern held up high, peering out one way and then the other
  lampHigh: { dur: 3.2, keys: [[0, { ...CARRY }],
    [.6, { uarmR: [-2.25, 0, .12], farmR: [-.55, 0, 0], handR: [.2, 0, 0], head: [-.12, .45, 0], chest: [-.06, .15, 0], spine2: [-.04, .08, 0], py: .02 }, 'io'],
    [1.5, { uarmR: [-2.35, 0, .08], farmR: [-.45, 0, 0], handR: [.25, 0, 0], head: [-.14, .55, .05], chest: [-.07, .2, 0], spine2: [-.04, .1, 0], uarmL: [.1, 0, -.15], py: .03 }, 'io'],
    [2.3, { uarmR: [-2.3, 0, .1], farmR: [-.5, 0, 0], handR: [.2, 0, 0], head: [-.1, -.5, -.04], chest: [-.05, -.18, 0], spine2: [-.03, -.08, 0], py: .02 }, 'io'],
    [3.2, { ...CARRY }, 'io']] },
  // nerves: a flinch at nothing, shoulders up, a look over the wrong shoulder, the free hand shut
  anxTwitch: { dur: 1.3, keys: [[0, { ...CARRY }],
    [.12, { ...CARRY, clavL: [0, 0, .28], clavR: [0, 0, -.28], head: [-.08, .55, .06], chest: [0, .2, 0], spine1: [-.05, 0, 0], py: .015 }, 'out'],
    [.45, { ...CARRY, clavL: [0, 0, .2], clavR: [0, 0, -.2], head: [-.04, .62, .04], chest: [0, .22, 0] }, 'io'],
    [.8, { ...CARRY, head: [.1, -.2, 0], chest: [.03, -.05, 0] }, 'io'], [1.3, { ...CARRY }, 'io']], gripL: u => u < .75 ? 1 : 0 },
  // the free hand to the back of the neck, head tipped, rubbing a knot out
  rubNeck: { dur: 3.2, keys: [[0, { ...CARRY }],
    [.7, { ...CARRY, uarmL: [-1.85, 0, -.95], farmL: [-2.15, 0, 0], handL: [.2, 0, 0], head: [.28, .18, .1], chest: [.05, 0, 0] }, 'io'],
    [1.2, { ...CARRY, uarmL: [-1.95, 0, -.9], farmL: [-2.2, 0, 0], handL: [.35, 0, 0], head: [.32, .1, .14], chest: [.06, 0, 0] }, 'io'],
    [1.7, { ...CARRY, uarmL: [-1.85, 0, -.95], farmL: [-2.12, 0, 0], handL: [.15, 0, 0], head: [.26, .22, .06], chest: [.05, 0, 0] }, 'io'],
    [2.3, { ...CARRY, uarmL: [-1.92, 0, -.9], farmL: [-2.18, 0, 0], handL: [.3, 0, 0], head: [.3, .12, .12], chest: [.06, 0, 0] }, 'io'],
    [3.2, { ...CARRY }, 'io']], gripL: () => .35 },
  // looking at the free hand and working the fingers: shut, open, shut, to stop them shaking
  clench: { dur: 2.8, keys: [[0, { ...CARRY }],
    [.6, { ...CARRY, uarmL: [-.7, 0, -.35], farmL: [-1.45, 0, 0], handL: [-.4, .5, 0], head: [.38, .22, 0], chest: [.06, .05, 0] }, 'io'],
    [2.1, { ...CARRY, uarmL: [-.72, 0, -.33], farmL: [-1.48, 0, 0], handL: [-.35, .45, 0], head: [.4, .2, 0], chest: [.06, .05, 0] }, 'io'],
    [2.8, { ...CARRY }, 'io']], gripL: u => u < .2 || u > .8 ? 0 : (Math.sin((u - .2) / .6 * Math.PI * 5 - 1.57) * .5 + .5) },
  // one long breath in through the nose, held, and let go
  breathe: { dur: 3.4, keys: [[0, { ...CARRY }],
    [1.2, { ...CARRY, spine2: [-.1, 0, 0], chest: [-.12, 0, 0], clavL: [0, 0, .16], clavR: [0, 0, -.16], head: [-.2, 0, 0], py: .02 }, 'io'],
    [1.8, { ...CARRY, spine2: [-.1, 0, 0], chest: [-.12, 0, 0], clavL: [0, 0, .16], clavR: [0, 0, -.16], head: [-.22, 0, 0], py: .02 }, 'io'],
    [2.7, { ...CARRY, spine2: [.08, 0, 0], chest: [.1, 0, 0], head: [.22, 0, 0], py: -.025 }, 'io'], [3.4, { ...CARRY }, 'io']] },
  // camp idles, for anyone: these add to however the person already stands
  npcBreath: { dur: 3.4, keys: [[0, {}], [1.3, { spine2: [-.08, 0, 0], chest: [-.1, 0, 0], clavL: [0, 0, .12], clavR: [0, 0, -.12], head: [-.16, 0, 0], py: .015 }, 'io'], [2.6, { chest: [.07, 0, 0], head: [.14, 0, 0], py: -.015 }, 'io'], [3.4, {}, 'io']] },
  npcShift: { dur: 3.6, keys: [[0, {}], [.9, { pelvis: [0, 0, .07], spine1: [0, .12, -.06], head: [.05, .5, 0], thighL: [0, 0, -.05] }, 'io'], [2.2, { pelvis: [0, 0, .07], spine1: [0, .16, -.06], head: [-.05, .62, .04], thighL: [0, 0, -.05] }, 'io'], [3.6, {}, 'io']] },
  // lifting a hand lantern out in front to see by it
  lampLift: { dur: 3.4, keys: [[0, {}], [.8, { uarmR: [-.95, 0, -.1], farmR: [.75, 0, 0], head: [-.08, -.2, 0], chest: [0, -.1, 0] }, 'io'], [2.3, { uarmR: [-1.05, 0, -.14], farmR: [.85, 0, 0], head: [-.1, .25, 0], chest: [0, .08, 0] }, 'io'], [3.4, {}, 'io']] },
  // Pell at the bench: both hands up and working at something small, head down over it
  tinker: { dur: 4.2, keys: [[0, {}],
    [.7, { uarmL: [-.75, 0, -.25], uarmR: [-.75, 0, .25], farmL: [-1.2, 0, 0], farmR: [-1.2, 0, 0], handL: [.2, .5, 0], handR: [.2, -.5, 0], head: [.42, 0, 0], chest: [.1, 0, 0] }, 'io'],
    [1.3, { uarmL: [-.78, 0, -.22], uarmR: [-.7, 0, .3], farmL: [-1.25, 0, 0], farmR: [-1.1, 0, 0], handL: [.3, .4, 0], handR: [-.3, -.7, .4], head: [.45, .06, 0], chest: [.1, 0, 0] }, 'io'],
    [1.9, { uarmL: [-.75, 0, -.25], uarmR: [-.8, 0, .22], farmL: [-1.2, 0, 0], farmR: [-1.28, 0, 0], handL: [.2, .5, 0], handR: [.4, -.3, -.4], head: [.44, -.05, 0], chest: [.1, 0, 0] }, 'io'],
    [2.6, { uarmL: [-.78, 0, -.22], uarmR: [-.7, 0, .3], farmL: [-1.25, 0, 0], farmR: [-1.1, 0, 0], handL: [.3, .4, 0], handR: [-.3, -.7, .4], head: [.45, .06, 0], chest: [.1, 0, 0] }, 'io'],
    [3.3, { uarmL: [-.9, 0, -.2], uarmR: [-.4, 0, .15], farmL: [-1.5, 0, 0], farmR: [-.6, 0, 0], handL: [-.2, .2, 0], head: [.3, .2, 0], chest: [.06, 0, 0] }, 'io'], [4.2, {}, 'io']], gripR: u => u > .15 && u < .8 ? .66 : 0, gripL: u => u > .15 && u < .8 ? .34 : 0 },
  // Sable with her book: the left hand holds it open, the right writes a line and stops to look up
  jot: { dur: 4.4, keys: [[0, {}],
    [.7, { uarmL: [-.7, 0, -.3], farmL: [-1.3, 0, 0], handL: [-.5, .6, 0], uarmR: [-.75, 0, .35], farmR: [-1.3, 0, 0], handR: [.3, -.4, 0], head: [.4, .12, 0], chest: [.08, 0, 0] }, 'io'],
    [1.2, { uarmL: [-.7, 0, -.3], farmL: [-1.3, 0, 0], handL: [-.5, .6, 0], uarmR: [-.72, 0, .42], farmR: [-1.28, 0, 0], handR: [.35, -.2, .2], head: [.42, .14, 0], chest: [.08, 0, 0] }, 'io'],
    [1.7, { uarmL: [-.7, 0, -.3], farmL: [-1.3, 0, 0], handL: [-.5, .6, 0], uarmR: [-.76, 0, .3], farmR: [-1.32, 0, 0], handR: [.3, -.5, -.2], head: [.42, .1, 0], chest: [.08, 0, 0] }, 'io'],
    [2.2, { uarmL: [-.7, 0, -.3], farmL: [-1.3, 0, 0], handL: [-.5, .6, 0], uarmR: [-.72, 0, .42], farmR: [-1.28, 0, 0], handR: [.35, -.2, .2], head: [.42, .14, 0], chest: [.08, 0, 0] }, 'io'],
    [3.1, { uarmL: [-.65, 0, -.3], farmL: [-1.25, 0, 0], handL: [-.5, .6, 0], uarmR: [-.5, 0, .3], farmR: [-1.0, 0, 0], head: [-.12, -.5, 0], chest: [0, -.15, 0] }, 'io'], [4.4, {}, 'io']], gripR: u => u > .12 && u < .75 ? .66 : 0 },
  warmHand: {
    dur: 3.4, keys: [
      [0, { ...CARRY }],
      [.7, { uarmR: [-.6, 0, .7], farmR: [-1.05, 0, 0], uarmL: [-.95, 0, -.6], farmL: [-1.15, 0, 0], handL: [.55, 0, 0], head: [.42, 0, 0], chest: [.08, 0, 0], spine1: [.06, 0, 0] }, 'io'],
      [1.5, { uarmR: [-.62, 0, .7], farmR: [-1.05, 0, 0], uarmL: [-1.0, 0, -.62], farmL: [-1.2, 0, 0], handL: [.7, .25, 0], head: [.46, .04, 0], chest: [.1, 0, 0], spine1: [.06, 0, 0] }, 'io'],
      [2.2, { uarmR: [-.6, 0, .7], farmR: [-1.05, 0, 0], uarmL: [-.95, 0, -.6], farmL: [-1.1, 0, 0], handL: [.4, -.25, 0], head: [.44, -.04, 0], chest: [.08, 0, 0], spine1: [.06, 0, 0] }, 'io'],
      [2.7, { uarmR: [-.45, 0, .3], farmR: [-1.15, 0, 0], uarmL: [-.3, 0, -.05], farmL: [-.9, 0, 0], handL: [-.5, 0, 0], head: [.15, 0, 0] }, 'io'],
      [3.4, { ...CARRY }, 'io']
    ]
  },
  // an idle habit: four bars kept with the heel and two fingers on the thigh. Halcyon has no music; he keeps some anyway
  tapBeat: {
    dur: 2.4, keys: [
      [0, { ...CARRY }],
      [.2, { ...CARRY, footR: [-.42, 0, 0], head: [-.08, 0, 0], handL: [-.4, 0, 0], thighR: [-.06, 0, 0] }, 'out'],
      [.4, { ...CARRY, footR: [0, 0, 0], head: [.16, 0, 0], handL: [.25, 0, 0], py: -.012 }, 'in'],
      [.7, { ...CARRY, footR: [-.42, 0, 0], head: [-.06, 0, .04], handL: [-.4, 0, 0], thighR: [-.06, 0, 0] }, 'out'],
      [.9, { ...CARRY, footR: [0, 0, 0], head: [.14, 0, .04], handL: [.25, 0, 0], py: -.012 }, 'in'],
      [1.2, { ...CARRY, footR: [-.42, 0, 0], head: [-.08, 0, 0], handL: [-.4, 0, 0], thighR: [-.06, 0, 0] }, 'out'],
      [1.4, { ...CARRY, footR: [0, 0, 0], head: [.16, 0, 0], handL: [.25, 0, 0], py: -.012 }, 'in'],
      [1.55, { ...CARRY, footR: [-.3, 0, 0], head: [-.04, 0, -.04], handL: [-.3, 0, 0] }, 'out'],
      [1.7, { ...CARRY, footR: [0, 0, 0], head: [.12, 0, -.04], handL: [.25, 0, 0], py: -.01 }, 'in'],
      [1.9, { ...CARRY, footR: [-.45, 0, 0], head: [-.1, 0, 0], handL: [-.45, 0, 0], thighR: [-.07, 0, 0] }, 'out'],
      [2.1, { ...CARRY, footR: [0, 0, 0], head: [.2, 0, 0], handL: [.3, 0, 0], py: -.016 }, 'in'],
      [2.4, { ...CARRY }, 'io']
    ]
  },
  // the end of a string of blows: the weapon wheeled once through the fingers and snapped back to guard
  settle: {
    dur: .62, keys: [
      [0, { uarmR: [-.7, 0, -.2], farmR: [-.5, 0, 0], chest: [0, -.2, 0] }],
      [.14, { uarmR: [-.75, 0, .75], farmR: [-.55, 0, 0], handR: [-1.6, 0, 0], chest: [0, .22, 0], head: [0, -.12, 0], uarmL: [.15, 0, -.2], py: .02 }, 'out'],
      [.36, { uarmR: [-.55, 0, .6], farmR: [-1.0, 0, 0], handR: [-5.6, 0, 0], chest: [0, .1, 0], head: [.06, -.06, 0], py: -.03 }, 'lin'],
      [.46, { uarmR: [-.3, 0, .46], farmR: [-1.3, 0, 0], handR: [-6.2832, 0, 0], py: -.045 }, 'out'],
      [.62, { ...CARRY, handR: [-6.2832, 0, 0] }, 'io']
    ]
  },
  // the same, for the Bellbreaker: nothing wheels. It comes up onto the shoulder and he breathes out
  shoulderUp: {
    dur: .8, keys: [
      [0, { uarmR: [-.5, 0, 0], farmR: [-.8, 0, 0] }],
      [.25, { uarmR: [-1.0, 0, .2], farmR: [-2.0, 0, 0], handR: [-.4, 0, 0], chest: [-.1, .12, 0], spine1: [-.06, 0, 0], head: [-.1, 0, 0], py: .02 }, 'out'],
      [.55, { uarmR: [-.9, 0, .25], farmR: [-2.1, 0, 0], handR: [-.5, 0, 0], chest: [.06, .1, 0], spine1: [.05, 0, 0], head: [.1, 0, 0], py: -.035 }, 'io'],
      [.8, { uarmR: [-.15, 0, .42], farmR: [-1.45, 0, 0] }, 'io']
    ]
  },
  // walking into a room that is waiting for him: the flame flicked out low and wide, the weight dropped
  ready: {
    dur: .8, keys: [
      [0, {}],
      [.12, { uarmR: [-.9, 0, .1], farmR: [-1.5, 0, 0], chest: [0, .3, 0], head: [.05, -.2, 0], py: .015 }, 'in'],
      [.24, { uarmR: [-.35, 0, -.9], farmR: [-.25, 0, 0], handR: [.45, 0, 0], chest: [.08, -.28, 0], spine1: [.1, 0, 0], head: [.1, .2, 0], uarmL: [-.25, 0, .3], farmL: [-.7, 0, 0], thighL: [-.3, 0, 0], shinL: [.42, 0, 0], thighR: [.12, 0, 0], shinR: [.22, 0, 0], py: -.09 }, 'out'],
      [.55, { uarmR: [-.32, 0, -.8], farmR: [-.35, 0, 0], handR: [.35, 0, 0], chest: [.07, -.22, 0], spine1: [.09, 0, 0], head: [.1, .16, 0], uarmL: [-.25, 0, .28], farmL: [-.7, 0, 0], thighL: [-.26, 0, 0], shinL: [.38, 0, 0], thighR: [.1, 0, 0], shinR: [.2, 0, 0], py: -.08 }, 'io'],
      [.8, {}, 'io']
    ]
  },
  // a room gone quiet: the torch wheeled up and held high a moment. So they can see it from the tower
  proud: {
    dur: 1.5, keys: [
      [0, {}],
      [.18, { uarmR: [-.5, 0, .7], farmR: [-.9, 0, 0], handR: [-1.2, 0, 0], chest: [0, .2, 0], py: -.04 }, 'in'],
      [.5, { uarmR: [-2.5, 0, .3], farmR: [-.35, 0, 0], handR: [-3.9, -1, 0], chest: [-.14, 0, 0], spine1: [-.08, 0, 0], head: [-.34, 0, 0], uarmL: [.12, 0, -.2], footL: [-.12, 0, 0], footR: [-.12, 0, 0], py: .035 }, 'out'],
      [1.05, { uarmR: [-2.58, 0, .26], farmR: [-.25, 0, 0], handR: [-3.9, -1, 0], chest: [-.16, 0, 0], spine1: [-.08, 0, 0], head: [-.4, 0, 0], uarmL: [.14, 0, -.22], py: .02 }, 'io'],
      [1.5, { ...CARRY, handR: [-6.2832, 0, 0] }, 'io']
    ]
  },
  // a room gone quiet and not much left of him: bent over, a hand on the knee, two breaths
  winded: {
    dur: 2.3, keys: [
      [0, { ...CARRY }],
      [.4, { uarmR: [-.5, 0, .3], farmR: [-.5, 0, 0], spine1: [.5, 0, 0], spine2: [.2, 0, 0], chest: [.16, 0, 0], head: [.3, 0, 0], uarmL: [-.75, 0, -.12], farmL: [-.2, 0, 0], handL: [-.5, 0, 0], thighL: [-.42, 0, 0], shinL: [.6, 0, 0], thighR: [-.3, 0, 0], shinR: [.5, 0, 0], py: -.12 }, 'io'],
      [.85, { uarmR: [-.5, 0, .3], farmR: [-.5, 0, 0], spine1: [.42, 0, 0], spine2: [.16, 0, 0], chest: [.08, 0, 0], head: [.22, 0, 0], uarmL: [-.7, 0, -.12], farmL: [-.25, 0, 0], handL: [-.5, 0, 0], thighL: [-.4, 0, 0], shinL: [.58, 0, 0], thighR: [-.28, 0, 0], shinR: [.48, 0, 0], py: -.1 }, 'io'],
      [1.3, { uarmR: [-.5, 0, .3], farmR: [-.5, 0, 0], spine1: [.52, 0, 0], spine2: [.2, 0, 0], chest: [.17, 0, 0], head: [.32, 0, 0], uarmL: [-.76, 0, -.12], farmL: [-.2, 0, 0], handL: [-.5, 0, 0], thighL: [-.42, 0, 0], shinL: [.6, 0, 0], thighR: [-.3, 0, 0], shinR: [.5, 0, 0], py: -.125 }, 'io'],
      [1.7, { uarmR: [-.5, 0, .3], farmR: [-.6, 0, 0], spine1: [.38, 0, 0], spine2: [.12, 0, 0], head: [-.1, 0, 0], uarmL: [-.65, 0, -.12], farmL: [-.3, 0, 0], handL: [-.5, 0, 0], thighL: [-.36, 0, 0], shinL: [.52, 0, 0], thighR: [-.26, 0, 0], shinR: [.44, 0, 0], py: -.09 }, 'io'],
      [2.3, { ...CARRY }, 'io']
    ]
  },
  // the Torch's other second cut: a rising backhand off the back foot, the body opening up behind it
  backhand: {
    dur: .4, hit: .13, keys: [
      [0, { chest: [0, .5, 0], uarmR: [-.9, 0, .5], farmR: [-.6, 0, 0] }],
      [.07, { chest: [.12, .75, 0], spine2: [.06, .25, 0], spine1: [.14, 0, 0], uarmR: [-.15, 0, .7], farmR: [-1.2, 0, 0], handR: [-.3, 0, 0], uarmL: [-.3, 0, -.2], farmL: [-.8, 0, 0], thighR: [-.25, 0, 0], shinR: [.4, 0, 0], head: [.1, -.3, 0], py: -.08 }, 'in'],
      [.13, { chest: [-.12, -.45, 0], spine2: [-.06, -.2, 0], spine1: [-.06, 0, 0], uarmR: [-1.6, 0, -.6], farmR: [-.12, 0, 0], handR: [.35, 0, 0], uarmL: [.45, 0, -.45], farmL: [-.3, 0, 0], thighR: [-.35, 0, 0], shinR: [.3, 0, 0], thighL: [.22, 0, 0], footL: [-.25, 0, 0], head: [-.12, .2, 0], py: .03, f: .22 }, 'out'],
      [.26, { chest: [-.15, -.7, 0], spine2: [-.06, -.25, 0], uarmR: [-2.0, 0, -.95], farmR: [-.3, 0, 0], handR: [.5, 0, 0], uarmL: [.5, 0, -.5], farmL: [-.3, 0, 0], thighR: [-.28, 0, 0], shinR: [.25, 0, 0], thighL: [.18, 0, 0], head: [-.15, .3, 0], py: .01, f: .26 }, 'io'],
      [.4, {}, 'io']
    ]
  },
  // the Torch's other finisher: one-handed, off the ground, the free arm thrown back, all of him coming down behind the flame
  hammer: {
    dur: .62, hit: .3, keys: [
      [0, {}],
      [.1, { spine1: [.2, 0, 0], thighL: [-.4, 0, 0], shinL: [.7, 0, 0], thighR: [-.35, 0, 0], shinR: [.65, 0, 0], uarmR: [.3, 0, .3], farmR: [-.9, 0, 0], uarmL: [-.4, 0, -.2], farmL: [-.6, 0, 0], head: [.1, 0, 0], py: -.14 }, 'in'],
      [.2, { spine1: [-.3, 0, 0], chest: [-.25, -.35, 0], uarmR: [-2.9, 0, .25], farmR: [-.9, 0, 0], handR: [-.4, 0, 0], uarmL: [-1.1, 0, -.5], farmL: [-.4, 0, 0], thighL: [-.9, 0, 0], shinL: [1.3, 0, 0], thighR: [.3, 0, 0], shinR: [.9, 0, 0], footR: [.5, 0, 0], head: [-.3, 0, 0], py: .2, f: .14 }, 'out'],
      [.3, { spine1: [.62, 0, 0], spine2: [.2, 0, 0], chest: [.2, .4, 0], uarmR: [-.9, 0, .1], farmR: [-.08, 0, 0], handR: [.4, 0, 0], uarmL: [.9, 0, -.55], farmL: [-.25, 0, 0], thighL: [-.7, 0, 0], shinL: [.9, 0, 0], thighR: [.35, 0, 0], shinR: [.7, 0, 0], head: [.12, -.2, 0], py: -.24, f: .36 }, 'in'],
      [.46, { spine1: [.56, 0, 0], spine2: [.18, 0, 0], chest: [.18, .34, 0], uarmR: [-.78, 0, .1], farmR: [-.14, 0, 0], handR: [.3, 0, 0], uarmL: [.8, 0, -.5], farmL: [-.3, 0, 0], thighL: [-.64, 0, 0], shinL: [.84, 0, 0], thighR: [.33, 0, 0], shinR: [.64, 0, 0], head: [.08, -.16, 0], py: -.21, f: .36 }, 'lin'],
      [.62, {}, 'io']
    ]
  },
  // an idle habit of Ode's: checking the wire on the left wrist
  checkWrap: {
    dur: 2.6, keys: [
      [0, {}],
      [.5, { uarmL: [-.9, 0, -.05], farmL: [-1.75, 0, 0], handL: [.2, 0, 0], uarmR: [-.55, 0, .3], farmR: [-1.3, 0, 0], head: [.45, .25, 0], chest: [.05, .1, 0] }, 'io'],
      [1.3, { uarmL: [-.95, 0, -.05], farmL: [-1.8, 0, 0], handL: [-.2, .3, 0], uarmR: [-.6, 0, .32], farmR: [-1.35, 0, 0], head: [.5, .3, 0], chest: [.05, .12, 0] }, 'io'],
      [1.9, { uarmL: [-.9, 0, -.05], farmL: [-1.7, 0, 0], handL: [.25, 0, 0], uarmR: [-.5, 0, .25], farmR: [-1.2, 0, 0], head: [.4, .2, 0], chest: [.05, .1, 0] }, 'io'],
      [2.6, {}, 'io']
    ]
  },
  // talking: the free hand comes up a little, opens, and settles; the head tips toward the listener
  talk: {
    dur: 1.7, keys: [
      [0, {}],
      [.35, { uarmL: [-.35, 0, .1], farmL: [-.95, -.3, 0], handL: [-.2, 0, .15], head: [.06, .12, .08], chest: [0, .08, 0], clavL: [0, 0, .05] }, 'io'],
      [.8, { uarmL: [-.42, 0, .16], farmL: [-1.05, -.45, 0], handL: [-.35, 0, .25], head: [.02, .16, .1], chest: [0, .1, 0], clavL: [0, 0, .06] }, 'io'],
      [1.15, { uarmL: [-.3, 0, .08], farmL: [-.85, -.25, 0], handL: [-.15, 0, .1], head: [.08, .1, .05], chest: [0, .07, 0] }, 'io'],
      [1.7, {}, 'io']
    ]
  },
  // Calder at the fire: a slow look over the shoulder, lamp lifted
  lookOut: {
    dur: 3.2, keys: [
      [0, {}],
      [1.0, { uarmR: [-.5, 0, 0], farmR: [-.2, 0, 0], chest: [0, -.35, 0], head: [-.1, -.6, 0], spine1: [-.05, 0, 0] }, 'io'],
      [2.2, { uarmR: [-.55, 0, 0], farmR: [-.2, 0, 0], chest: [0, -.4, 0], head: [-.12, -.7, 0] }, 'io'],
      [3.2, {}, 'io']
    ]
  }
};

// a clip played on the other side of the body: left and right swap, and every turn and lean flips
function mirror(c) {
  const sw = n => n.endsWith('L') ? n.slice(0, -1) + 'R' : n.endsWith('R') ? n.slice(0, -1) + 'L' : n;
  return { ...c, keys: c.keys.map(([t, p, e]) => { const q = {}; for (const n in p) q[sw(n)] = n === 'py' || n === 'f' ? p[n] : [p[n][0], -p[n][1], -p[n][2]]; return [t, q, e]; }) };
}
CLIPS.cutL = mirror(CLIPS.cutR);

/* ---------- performance: moves for the stage and the music videos ----------
   Every loop is authored at 120 BPM (a beat is half a second) and written in beats; Actor.perform() plays it at any
   tempo so the hits stay on the beat. A loop's first and last keys match, so it can go round forever.
   `role` says what it is for: 'groove' (anyone, anywhere), 'lead' (out front), 'drums' (seated), 'keys' (at a stand).
   Poses hold: a shot to cut to. */
const BT = .5;
const lp = (beats, role, keys) => ({ dur: beats * BT, loop: true, beats, role, keys: keys.map(([b, p, e]) => [b * BT, p, e]) });
const pose = (p, role = 'pose') => ({ dur: .7, hold: true, pose: true, role, keys: [[0, {}], [.7, p, 'io']] });
const MIR = p => { const o = {}; for (const k in p) { if (k === 'py' || k === 'f') { o[k] = p[k]; continue; } const v = p[k], m = k.endsWith('L') ? k.slice(0, -1) + 'R' : k.endsWith('R') ? k.slice(0, -1) + 'L' : k; o[m] = [v[0], -v[1], -v[2]]; } return o; };
const NOD_D = { head: [.26, 0, 0], neck: [.08, 0, 0], chest: [.05, 0, 0], py: -.025, shinL: [.12, 0, 0], shinR: [.12, 0, 0], thighL: [-.06, 0, 0], thighR: [-.06, 0, 0] }, NOD_U = { head: [-.06, 0, 0], neck: [-.02, 0, 0], chest: [-.02, 0, 0] };
const BNC_D = { py: -.07, thighL: [-.22, 0, 0], thighR: [-.22, 0, 0], shinL: [.45, 0, 0], shinR: [.45, 0, 0], footL: [-.2, 0, 0], footR: [-.2, 0, 0], chest: [.08, .14, 0], head: [.1, -.06, 0], uarmL: [.15, 0, .1], uarmR: [.15, 0, -.1], farmL: [-.5, 0, 0], farmR: [-.5, 0, 0] };
const BNC_U = { py: .01, chest: [-.03, 0, 0], head: [-.05, 0, 0], uarmL: [-.15, 0, .12], uarmR: [-.15, 0, -.12], farmL: [-.8, 0, 0], farmR: [-.8, 0, 0] };
const SWAY = { spine1: [0, 0, .08], chest: [0, .12, .1], head: [0, -.1, -.12], py: -.03, thighL: [0, 0, .06], thighR: [0, 0, .06], shinR: [.25, 0, 0], uarmL: [.05, 0, .25], uarmR: [-.05, 0, .05], farmL: [-.4, 0, 0], farmR: [-.6, 0, 0] };
const STOMP = { py: -.06, thighL: [-.1, 0, 0], shinL: [.3, 0, 0], chest: [.18, .1, 0], head: [.15, 0, 0], uarmL: [-.3, 0, .2], farmL: [-1.2, 0, 0], uarmR: [.2, 0, -.2], farmR: [-1, 0, 0] };
const LIFT = { py: .02, thighR: [-.9, 0, 0], shinR: [1.1, 0, 0], footR: [.3, 0, 0], chest: [.02, 0, 0], head: [-.02, 0, 0], uarmL: [-.1, 0, .2], farmL: [-.9, 0, 0], farmR: [-.8, 0, 0] };
const BANG_D = { spine1: [.15, 0, 0], spine2: [.15, 0, 0], chest: [.18, 0, 0], neck: [.25, 0, 0], head: [.45, 0, 0], py: -.05, shinL: [.3, 0, 0], shinR: [.3, 0, 0], thighL: [-.15, 0, 0], thighR: [-.15, 0, 0], uarmL: [.1, 0, .2], uarmR: [.1, 0, -.2] };
const BANG_U = { spine1: [-.02, 0, 0], chest: [-.1, 0, 0], neck: [-.1, 0, 0], head: [-.35, 0, 0] };
const PUMP_U = { uarmR: [-2.9, 0, -.25], farmR: [-.2, 0, 0], chest: [-.08, .15, 0], head: [-.2, 0, 0], uarmL: [.1, 0, .15], farmL: [-.6, 0, 0], py: .01 };
const PUMP_D = { uarmR: [-2.3, 0, -.4], farmR: [-1.6, 0, 0], chest: [.05, .1, 0], head: [.05, 0, 0], uarmL: [.1, 0, .15], farmL: [-.6, 0, 0], py: -.04, shinL: [.2, 0, 0], shinR: [.2, 0, 0] };
const UP_A = { uarmL: [-2.8, 0, .35], uarmR: [-2.8, 0, -.15], farmL: [-.3, 0, 0], farmR: [-.3, 0, 0], chest: [-.1, 0, .1], spine1: [0, 0, .06], head: [-.25, 0, .08], py: -.02 };
const CLAP_C = { uarmL: [-2.75, 0, -.12], uarmR: [-2.75, 0, .12], farmL: [-.35, .3, 0], farmR: [-.35, -.3, 0], head: [-.2, 0, 0], chest: [-.06, 0, 0] };
const CLAP_O = { uarmL: [-2.4, 0, .55], uarmR: [-2.4, 0, -.55], farmL: [-.6, 0, 0], farmR: [-.6, 0, 0], head: [-.1, 0, 0], py: -.03, shinL: [.15, 0, 0], shinR: [.15, 0, 0] };
const JMP_L = { py: -.12, thighL: [-.4, 0, 0], thighR: [-.4, 0, 0], shinL: [.8, 0, 0], shinR: [.8, 0, 0], footL: [-.4, 0, 0], footR: [-.4, 0, 0], spine1: [.2, 0, 0], chest: [.1, 0, 0], uarmL: [.4, 0, .2], uarmR: [.4, 0, -.2], farmL: [-.4, 0, 0], farmR: [-.4, 0, 0] };
const JMP_A = { py: .38, thighL: [-.5, 0, 0], thighR: [-.5, 0, 0], shinL: [.9, 0, 0], shinR: [.9, 0, 0], footL: [.3, 0, 0], footR: [.3, 0, 0], chest: [-.15, 0, 0], head: [-.2, 0, 0], uarmL: [-2.6, 0, .4], uarmR: [-2.6, 0, -.4], farmL: [-.2, 0, 0], farmR: [-.2, 0, 0] };
const JMP_T = { py: -.02, spine1: [.05, 0, 0], uarmL: [-.3, 0, .2], uarmR: [-.3, 0, -.2] };
const WIDE = { chest: [-.3, 0, 0], spine2: [-.12, 0, 0], neck: [-.15, 0, 0], head: [-.35, 0, 0], jaw: [.25, 0, 0], uarmL: [-.6, 0, 1.25], uarmR: [-.6, 0, -1.25], farmL: [-.2, 0, 0], farmR: [-.2, 0, 0], py: -.05, thighL: [-.15, 0, 0], shinL: [.25, 0, 0], thighR: [.15, 0, 0] };
const WIDE2 = { ...WIDE, chest: [-.38, 0, 0], head: [-.45, 0, 0], jaw: [.35, 0, 0], uarmL: [-.75, 0, 1.35], uarmR: [-.75, 0, -1.35], py: -.08 };
const TORCH = { uarmR: [-2.95, 0, -.1], farmR: [-.15, 0, 0], handR: [-.3, 0, 0], chest: [-.08, .1, .06], head: [-.3, .1, 0], uarmL: [.1, 0, .3], farmL: [-.6, 0, 0], py: -.02 };
const TORCH2 = { ...TORCH, uarmR: [-2.85, 0, -.35], chest: [-.05, -.05, -.08], head: [-.25, -.05, 0], py: -.04 };
const MIC = { uarmR: [-1.6, 1.1, .7], farmR: [-2.5, 0, 0], handR: [.7, 0, 0] }; // the right fist up at the chin: a mic, or the Torch held close
const KEY1 = { uarmL: [-.75, 0, .05], uarmR: [-.75, 0, -.05], farmL: [-.95, 0, 0], farmR: [-.95, 0, 0], handL: [.35, 0, 0], handR: [.1, 0, 0], chest: [.12, .08, 0], head: [.3, 0, 0], py: -.03 };
const KEY2 = { ...KEY1, uarmL: [-.7, 0, .05], uarmR: [-.82, 0, -.05], handL: [.1, 0, 0], handR: [.35, 0, 0], chest: [.08, -.08, 0], head: [.14, 0, 0], py: -.015 };
const SEAT = { py: -.46, thighL: [-1.45, 0, .12], thighR: [-1.45, 0, -.12], shinL: [1.5, 0, 0], shinR: [1.5, 0, 0], spine1: [.1, 0, 0] };
const HIT1 = { ...SEAT, uarmL: [-.55, 0, .2], farmL: [-.8, 0, 0], handL: [.4, 0, 0], uarmR: [-.7, 0, .2], farmR: [-1.6, 0, 0], handR: [-.4, 0, 0], footR: [.25, 0, 0], chest: [.12, 0, 0], head: [.22, 0, 0] };
const HIT2 = { ...SEAT, uarmL: [-.55, 0, .2], farmL: [-1.6, 0, 0], handL: [-.4, 0, 0], uarmR: [-.75, 0, .25], farmR: [-1.0, 0, 0], handR: [.4, 0, 0], footR: [-.15, 0, 0], chest: [.08, 0, 0], head: [.05, 0, 0] };
const MARCH = { thighL: [-1.0, 0, 0], shinL: [1.2, 0, 0], footL: [.3, 0, 0], uarmR: [-.6, 0, 0], farmR: [-1, 0, 0], uarmL: [.4, 0, 0], farmL: [-.5, 0, 0], chest: [0, -.08, 0], py: .02 };
const WAVE = { uarmR: [-2.7, 0, -.6], farmR: [-.3, 0, 0], chest: [0, 0, .06], head: [-.15, 0, 0], uarmL: [.2, 0, .5], farmL: [-1.6, 0, 0] };
const LOW = { py: -.42, thighL: [-1.2, 0, .2], thighR: [-1.2, 0, -.2], shinL: [1.9, 0, 0], shinR: [1.9, 0, 0], footL: [-.6, 0, 0], footR: [-.6, 0, 0], spine1: [.5, 0, 0], chest: [.3, 0, 0], head: [.4, 0, 0], uarmL: [-.6, 0, .1], uarmR: [-.6, 0, -.1], farmL: [-1.8, 0, 0], farmR: [-1.8, 0, 0] };
const TALL = { uarmL: [-2.8, 0, .5], uarmR: [-2.8, 0, -.5], farmL: [-.2, 0, 0], farmR: [-.2, 0, 0], chest: [-.2, 0, 0], head: [-.35, 0, 0], py: .02 };
const RUN_L = { thighL: [-1.25, 0, 0], shinL: [1.5, 0, 0], footL: [.35, 0, 0], thighR: [.25, 0, 0], shinR: [.7, 0, 0], footR: [-.3, 0, 0], uarmL: [.55, 0, .15], farmL: [-1.4, 0, 0], uarmR: [-.9, 0, -.15], farmR: [-1.5, 0, 0], chest: [.18, .1, 0], head: [.05, -.08, 0], py: -.02 };
const RUN_M = { thighL: [-.5, 0, 0], shinL: [.9, 0, 0], thighR: [-.5, 0, 0], shinR: [.9, 0, 0], uarmL: [-.2, 0, .15], farmL: [-1.45, 0, 0], uarmR: [-.2, 0, -.15], farmR: [-1.45, 0, 0], chest: [.16, 0, 0] };
const DANCE = { pelvis: [0, .3, .06], spine1: [0, 0, -.1], chest: [0, -.25, .1], head: [-.05, .15, -.12], thighL: [-.35, 0, .18], shinL: [.55, 0, 0], footL: [.25, 0, 0], thighR: [.05, 0, -.05], shinR: [.15, 0, 0], uarmL: [-.75, .2, .7], farmL: [-1.4, 0, 0], uarmR: [-.15, 0, -.45], farmR: [-1.5, 0, 0], py: -.04 };
const DIP = { py: -.11, thighL: [-.3, 0, .05], thighR: [-.3, 0, -.05], shinL: [.6, 0, 0], shinR: [.6, 0, 0], footL: [-.25, 0, 0], footR: [-.25, 0, 0], uarmL: [-.4, 0, .5], farmL: [-1.6, 0, 0], uarmR: [-.4, 0, -.5], farmR: [-1.6, 0, 0] };
const KNEEL = { py: -.5, thighL: [-1.45, 0, .05], shinL: [1.45, 0, 0], thighR: [.15, 0, -.05], shinR: [1.7, 0, 0], footR: [.7, 0, 0], footL: [.1, 0, 0] };
const CROWD = { uarmR: [-1.75, -.2, -.15], farmR: [-.15, 0, 0], handR: [.5, 0, 0], uarmL: [-.25, .3, 1.35], farmL: [-2.1, 0, 0], handL: [.2, 0, 0], chest: [-.08, -.2, -.06], head: [-.2, -.1, -.18], spine1: [0, 0, -.05], py: -.02 };
const MOVES = {
  nod: lp(2, 'groove', [[0, NOD_D], [.5, NOD_U, 'io'], [1, NOD_D, 'in'], [1.5, NOD_U, 'io'], [2, NOD_D, 'in']]),
  bounce: lp(2, 'groove', [[0, BNC_D], [.5, BNC_U, 'io'], [1, MIR(BNC_D), 'in'], [1.5, BNC_U, 'io'], [2, BNC_D, 'in']]),
  sway: lp(4, 'groove', [[0, SWAY], [2, MIR(SWAY), 'io'], [4, SWAY, 'io']]),
  stomp: lp(2, 'groove', [[0, STOMP], [.5, LIFT, 'io'], [1, MIR(STOMP), 'in'], [1.5, MIR(LIFT), 'io'], [2, STOMP, 'in']]),
  march: lp(2, 'groove', [[0, MARCH], [.5, { py: -.03 }, 'io'], [1, MIR(MARCH), 'io'], [1.5, { py: -.03 }, 'io'], [2, MARCH, 'io']]),
  headbang: lp(1, 'lead', [[0, BANG_D], [.45, BANG_U, 'out'], [1, BANG_D, 'in']]),
  fistPump: lp(2, 'lead', [[0, PUMP_U], [.5, PUMP_D, 'io'], [1, PUMP_U, 'out'], [1.5, PUMP_D, 'io'], [2, PUMP_U, 'out']]),
  armsUp: lp(4, 'lead', [[0, UP_A], [2, MIR(UP_A), 'io'], [4, UP_A, 'io']]),
  clapUp: lp(2, 'lead', [[0, CLAP_C], [.5, CLAP_O, 'io'], [1, CLAP_C, 'in'], [1.5, CLAP_O, 'io'], [2, CLAP_C, 'in']]),
  wave: lp(4, 'lead', [[0, WAVE], [1, { ...WAVE, uarmR: [-2.7, 0, .25], chest: [0, 0, -.06] }, 'io'], [2, WAVE, 'io'], [3, { ...WAVE, uarmR: [-2.7, 0, .25], chest: [0, 0, -.06] }, 'io'], [4, WAVE, 'io']]),
  jump: lp(2, 'lead', [[0, JMP_L], [.35, { ...JMP_L, py: -.16 }, 'io'], [.55, JMP_T, 'in'], [1, JMP_A, 'out'], [1.55, JMP_T, 'in'], [2, JMP_L, 'out']]),
  spin: lp(4, 'lead', [[0, { pelvis: [0, 0, 0] }], [.3, { pelvis: [0, 1.4, 0], uarmL: [0, 0, 1.1], uarmR: [0, 0, -1.1], py: .04 }, 'in'], [1, { pelvis: [0, 6.283, 0], uarmL: [0, 0, .3], uarmR: [0, 0, -.3], py: -.05 }, 'out'],
    [2, { pelvis: [0, 6.283, 0], ...NOD_D }, 'io'], [3, { pelvis: [0, 6.283, 0], ...NOD_U }, 'io'], [4, { pelvis: [0, 6.283, 0] }, 'io']]),
  scream: lp(4, 'lead', [[0, WIDE], [1, WIDE2, 'out'], [2, WIDE, 'io'], [3, WIDE2, 'out'], [4, WIDE, 'io']]),
  torchHigh: lp(4, 'lead', [[0, TORCH], [2, TORCH2, 'io'], [4, TORCH, 'io']]),
  sing: lp(4, 'lead', [[0, { ...MIC, head: [-.05, 0, 0], chest: [.08, 0, 0], uarmL: [-.9, 0, .7], farmL: [-.4, 0, 0], py: -.02 }],
    [1, { ...MIC, chest: [.15, -.1, 0], head: [.12, 0, 0], uarmL: [-.4, 0, .3], farmL: [-1.3, 0, 0], py: -.05 }, 'io'],
    [2, { ...MIC, chest: [-.12, .1, 0], head: [-.3, 0, 0], uarmL: [-1.6, 0, .9], farmL: [-.2, 0, 0] }, 'out'],
    [3, { ...MIC, chest: [.15, -.1, 0], head: [.12, 0, 0], uarmL: [-.4, 0, .3], farmL: [-1.3, 0, 0], py: -.05 }, 'io'],
    [4, { ...MIC, head: [-.05, 0, 0], chest: [.08, 0, 0], uarmL: [-.9, 0, .7], farmL: [-.4, 0, 0], py: -.02 }, 'io']]),
  belt: lp(8, 'lead', [[0, { ...MIC, chest: [.1, 0, 0], head: [.05, 0, 0], uarmL: [-.3, 0, .4], farmL: [-.6, 0, 0], py: -.04 }],
    [2, { ...MIC, spine2: [-.15, 0, 0], chest: [-.25, .05, 0], head: [-.35, 0, 0], uarmL: [-.6, 0, 1.3], farmL: [-.2, 0, 0], thighL: [-.15, 0, 0], shinL: [.2, 0, 0] }, 'io'],
    [5, { ...MIC, spine2: [-.18, 0, 0], chest: [-.3, -.05, 0], head: [-.4, 0, 0], uarmL: [-.8, 0, 1.4], farmL: [-.15, 0, 0], thighL: [-.15, 0, 0], shinL: [.2, 0, 0] }, 'io'],
    [6.5, { ...MIC, chest: [.3, 0, 0], head: [.25, 0, 0], uarmL: [-.2, 0, .3], farmL: [-1.2, 0, 0], py: -.12, shinL: [.4, 0, 0], shinR: [.4, 0, 0], thighL: [-.2, 0, 0], thighR: [-.2, 0, 0] }, 'io'],
    [8, { ...MIC, chest: [.1, 0, 0], head: [.05, 0, 0], uarmL: [-.3, 0, .4], farmL: [-.6, 0, 0], py: -.04 }, 'io']]),
  build: lp(8, 'lead', [[0, TALL], [1.5, { ...NOD_D, uarmL: [-1, 0, .3], uarmR: [-1, 0, -.3] }, 'io'], [6, LOW, 'io'], [7.5, { ...LOW, py: -.47, head: [.55, 0, 0] }, 'io'], [7.8, { ...JMP_A, py: .3 }, 'out'], [8, TALL, 'io']]),
  keys: lp(2, 'keys', [[0, KEY1], [.5, KEY2, 'in'], [1, KEY1, 'in'], [1.5, KEY2, 'in'], [2, KEY1, 'in']]),
  drums: lp(2, 'drums', [[0, HIT1], [.5, HIT2, 'in'], [1, HIT1, 'in'], [1.5, HIT2, 'in'], [2, HIT1, 'in']]),
  drumFill: lp(4, 'drums', [[0, HIT1], [.5, HIT2, 'in'], [1, HIT1, 'in'], [1.5, HIT2, 'in'], [2, HIT1, 'in'], [2.25, HIT2, 'in'], [2.5, HIT1, 'in'], [2.75, HIT2, 'in'],
    [3, { ...SEAT, uarmL: [-1.1, 0, .5], farmL: [-.5, 0, 0], uarmR: [-1.1, 0, -.4], farmR: [-.5, 0, 0], chest: [.05, .3, 0], head: [.1, .2, 0] }, 'in'], [3.5, { ...SEAT, uarmL: [-1.4, 0, .6], uarmR: [-1.4, 0, -.6], farmL: [-1.4, 0, 0], farmR: [-1.4, 0, 0], chest: [-.1, 0, 0], head: [-.2, 0, 0] }, 'io'], [4, HIT1, 'in']]),
  seated: pose({ ...SEAT, uarmL: [-.4, 0, .1], uarmR: [-.4, 0, -.1], farmL: [-.9, 0, 0], farmR: [-.9, 0, 0] }, 'drums'),
  // stage presence: Ode's live moves
  runInPlace: lp(1, 'lead', [[0, RUN_L], [.25, { ...RUN_M, py: .05 }, 'out'], [.5, MIR(RUN_L), 'in'], [.75, { ...MIR(RUN_M), py: .05 }, 'out'], [1, RUN_L, 'in']]),
  dance: lp(4, 'lead', [[0, DANCE], [1, { ...DIP, chest: [.1, -.15, .08], head: [.08, .2, 0] }, 'io'], [2, MIR(DANCE), 'io'], [3, { ...DIP, chest: [.1, .15, -.08], head: [.08, -.2, 0] }, 'io'], [4, DANCE, 'io']]),
  kneelSing: lp(4, 'lead', [[0, { ...KNEEL, ...MIC, uarmL: [-1.7, 0, .7], farmL: [-.25, 0, 0], chest: [-.18, 0, 0], head: [-.35, 0, 0] }],
    [2, { ...KNEEL, ...MIC, uarmL: [-.6, 0, .35], farmL: [-1.5, 0, 0], chest: [.25, .1, 0], head: [.2, .1, 0], py: -.52 }, 'io'],
    [4, { ...KNEEL, ...MIC, uarmL: [-1.7, 0, .7], farmL: [-.25, 0, 0], chest: [-.18, 0, 0], head: [-.35, 0, 0] }, 'io']]),
  windmill: lp(2, 'lead', [[0, { uarmR: [0, 0, -.35], uarmL: [-3.1416, 0, .35], farmR: [-.15, 0, 0], farmL: [-.15, 0, 0], chest: [.1, .2, 0], head: [.15, .1, 0], py: -.06, shinL: [.25, 0, 0], shinR: [.25, 0, 0], thighL: [-.12, 0, 0], thighR: [-.12, 0, 0] }],
    [1, { uarmR: [-3.1416, 0, -.35], uarmL: [-6.2832, 0, .35], farmR: [-.15, 0, 0], farmL: [-.15, 0, 0], chest: [-.05, -.2, 0], head: [-.1, -.1, 0], py: .0 }, 'io'],
    [2, { uarmR: [-6.2832, 0, -.35], uarmL: [-9.4248, 0, .35], farmR: [-.15, 0, 0], farmL: [-.15, 0, 0], chest: [.1, .2, 0], head: [.15, .1, 0], py: -.06, shinL: [.25, 0, 0], shinR: [.25, 0, 0], thighL: [-.12, 0, 0], thighR: [-.12, 0, 0] }, 'io']]),
  crowd: lp(4, 'lead', [[0, CROWD], [1, { ...CROWD, chest: [-.1, -.25, -.08], head: [-.25, -.15, -.15], py: -.06, shinL: [.3, 0, 0], shinR: [.3, 0, 0], thighL: [-.15, 0, 0], thighR: [-.15, 0, 0] }, 'io'], [2, CROWD, 'io'],
    [3, { ...CROWD, uarmR: [-1.9, -.3, -.3], chest: [-.12, -.3, -.1], head: [-.3, -.2, -.15], py: -.06 }, 'io'], [4, CROWD, 'io']]),
  twitch: lp(2, 'lead', [[0, { head: [.1, 0, 0] }], [.12, { head: [-.15, .5, .3], neck: [0, .2, .1], chest: [0, -.15, 0], clavR: [0, 0, -.25], uarmR: [.1, 0, -.4], farmR: [-.8, 0, 0] }, 'out'], [.7, { head: [.2, .1, -.05], chest: [.05, 0, 0] }, 'io'],
    [1, { head: [.1, 0, 0] }, 'io'], [1.1, { head: [.3, -.55, -.3], neck: [.1, -.2, -.1], chest: [.08, .2, .05], clavL: [0, 0, .3], uarmL: [.1, 0, .5], farmL: [-.9, 0, 0], py: -.04 }, 'out'], [1.6, { head: [.15, -.1, 0] }, 'io'], [2, { head: [.1, 0, 0] }, 'io']]),
  hop: lp(1, 'lead', [[0, { ...JMP_L, py: -.08 }], [.35, { ...JMP_T, py: .16, uarmL: [-1.2, 0, .3], uarmR: [-1.2, 0, -.3], footL: [.3, 0, 0], footR: [.3, 0, 0] }, 'out'], [.65, JMP_T, 'in'], [1, { ...JMP_L, py: -.08 }, 'out']]),
  // sitting on a bench, elbows on the knees, head down: the Quiet Room
  sitLow: pose({ py: -.44, thighL: [-1.45, 0, -.08], thighR: [-1.45, 0, .08], shinL: [1.5, 0, 0], shinR: [1.45, 0, 0], footL: [0, 0, 0], footR: [0, 0, 0], spine1: [.4, 0, 0], spine2: [.2, 0, 0], chest: [.15, 0, 0], neck: [.2, 0, 0], head: [.45, 0, 0],
    uarmL: [-.75, 0, .25], uarmR: [-.75, 0, -.25], farmL: [-1.25, 0, 0], farmR: [-1.25, 0, 0], handL: [.3, 0, 0], handR: [.3, 0, 0] }),
  sitLook: pose({ py: -.44, thighL: [-1.45, 0, -.08], thighR: [-1.45, 0, .08], shinL: [1.5, 0, 0], shinR: [1.45, 0, 0], spine1: [.25, .15, 0], spine2: [.08, .1, 0], neck: [0, .3, 0], head: [-.1, .6, 0],
    uarmL: [-.7, 0, .25], uarmR: [-.4, 0, -.45], farmL: [-1.2, 0, 0], farmR: [-.9, 0, 0] }),
  // holding something out at arm's length: a coat, a lamp, a hand up off the floor
  offer: pose({ uarmR: [-1.25, 0, -.12], farmR: [-.25, 0, 0], handR: [.2, 0, 0], uarmL: [.1, 0, .12], farmL: [-.3, 0, 0], chest: [.05, -.15, 0], head: [.12, -.1, 0] }),
  bow: pose({ spine1: [.45, 0, 0], spine2: [.35, 0, 0], chest: [.3, 0, 0], neck: [.15, 0, 0], head: [.35, 0, 0], uarmL: [.15, 0, .1], uarmR: [-.4, 0, -.15], farmR: [-1.4, 0, 0], farmL: [-.2, 0, 0], py: -.04 }),
  // held shots
  pPoint: pose({ uarmR: [-1.55, 0, -.1], farmR: [-.1, 0, 0], chest: [0, .25, 0], head: [0, -.1, 0], uarmL: [.1, 0, .2], farmL: [-.4, 0, 0], thighR: [-.2, 0, 0], shinR: [.1, 0, 0] }),
  pKneel: pose({ py: -.48, thighL: [-1.4, 0, 0], shinL: [1.4, 0, 0], thighR: [.1, 0, 0], shinR: [1.6, 0, 0], footR: [.6, 0, 0], uarmR: [-2.9, 0, -.1], farmR: [-.15, 0, 0], uarmL: [-.3, 0, .2], farmL: [-1, 0, 0], head: [-.3, 0, 0], chest: [-.05, 0, 0] }),
  pWide: pose({ uarmL: [0, 0, 1.45], uarmR: [0, 0, -1.45], farmL: [-.05, 0, 0], farmR: [-.05, 0, 0], head: [-.3, 0, 0], chest: [-.15, 0, 0] }),
  pHunch: pose({ spine1: [.3, 0, 0], chest: [.3, 0, 0], neck: [.2, 0, 0], head: [.5, 0, 0], clavL: [0, 0, .15], clavR: [0, 0, -.15], uarmL: [-.25, 0, 0], uarmR: [-.25, 0, 0], farmL: [-.2, 0, 0], farmR: [-.2, 0, 0], py: -.05 }),
  pFist: pose({ uarmL: [-2.8, 0, .2], farmL: [-.4, 0, 0], handL: [.2, 0, 0], head: [-.15, -.1, 0], chest: [-.05, -.1, 0], uarmR: [.1, 0, -.2], farmR: [-.4, 0, 0] }),
  pSit: pose({ py: -.82, thighL: [-1.5, 0, .1], thighR: [-1.5, 0, -.1], shinL: [1.2, 0, 0], shinR: [1.2, 0, 0], spine1: [.2, 0, 0], chest: [.1, 0, 0], head: [.15, 0, 0], uarmL: [-.8, 0, .1], uarmR: [-.8, 0, -.1], farmL: [-.6, 0, 0], farmR: [-.6, 0, 0] }),
  pBack: pose({ spine2: [0, .35, 0], chest: [0, .5, 0], neck: [0, .3, 0], head: [-.05, .7, 0], uarmL: [.05, 0, .1], uarmR: [.05, 0, -.1] }),
  // the Lighting: the Static walking in with their torches held out ahead, one step to a beat
  torchMarch: lp(2, 'groove', [[0, { thighL: [-.7, 0, 0], shinL: [.9, 0, 0], footL: [.2, 0, 0], uarmR: [-2.2, 0, -.15], farmR: [-.35, 0, 0], handR: [-.2, 0, 0], uarmL: [.3, 0, .15], farmL: [-.4, 0, 0], chest: [-.04, -.06, 0], head: [-.08, 0, 0], py: .02 }],
    [.5, { uarmR: [-2.1, 0, -.15], farmR: [-.4, 0, 0], uarmL: [.15, 0, .15], farmL: [-.4, 0, 0], py: -.03 }, 'io'],
    [1, { thighR: [-.7, 0, 0], shinR: [.9, 0, 0], footR: [.2, 0, 0], uarmR: [-2.25, 0, -.15], farmR: [-.3, 0, 0], handR: [-.2, 0, 0], uarmL: [-.2, 0, .15], farmL: [-.5, 0, 0], chest: [-.04, .06, 0], head: [-.08, 0, 0], py: .02 }, 'io'],
    [1.5, { uarmR: [-2.1, 0, -.15], farmR: [-.4, 0, 0], uarmL: [.15, 0, .15], farmL: [-.4, 0, 0], py: -.03 }, 'io'],
    [2, { thighL: [-.7, 0, 0], shinL: [.9, 0, 0], footL: [.2, 0, 0], uarmR: [-2.2, 0, -.15], farmR: [-.35, 0, 0], handR: [-.2, 0, 0], uarmL: [.3, 0, .15], farmL: [-.4, 0, 0], chest: [-.04, -.06, 0], head: [-.08, 0, 0], py: .02 }, 'io']]),
  // falling off the roof and not minding: the body hangs in the air, turning slowly, still singing
  freefall: lp(8, 'lead', [[0, { py: 1.1, pelvis: [.35, 0, .15], chest: [-.2, 0, 0], head: [-.35, .2, 0], uarmL: [-.5, 0, 1.5], uarmR: [-.3, 0, -1.6], farmL: [-.6, 0, 0], farmR: [-.9, 0, 0], thighL: [-1.1, 0, .2], shinL: [1.6, 0, 0], thighR: [.25, 0, -.15], shinR: [.7, 0, 0] }],
    [4, { py: 1.3, pelvis: [-.3, .5, -.2], chest: [.15, 0, 0], head: [.1, -.25, 0], uarmL: [-1.4, 0, 1.0], uarmR: [-2.4, 0, -.6], farmL: [-.3, 0, 0], farmR: [-.4, 0, 0], thighL: [.3, 0, .1], shinL: [.6, 0, 0], thighR: [-1.2, 0, -.2], shinR: [1.5, 0, 0] }, 'io'],
    [8, { py: 1.1, pelvis: [.35, 0, .15], chest: [-.2, 0, 0], head: [-.35, .2, 0], uarmL: [-.5, 0, 1.5], uarmR: [-.3, 0, -1.6], farmL: [-.6, 0, 0], farmR: [-.9, 0, 0], thighL: [-1.1, 0, .2], shinL: [1.6, 0, 0], thighR: [.25, 0, -.15], shinR: [.7, 0, 0] }, 'io']]),
  pWard: pose({ uarmL: [-1.55, 0, .15], farmL: [-.08, 0, 0], handL: [-1.0, 0, 0], uarmR: [-2.7, 0, -.25], farmR: [-.5, 0, 0], chest: [-.1, -.25, 0], spine2: [-.05, -.1, 0], head: [-.12, -.15, 0], thighR: [.2, 0, 0], thighL: [-.25, 0, 0], shinL: [.25, 0, 0], py: -.03 }),
  pAntlers: pose({ uarmL: [.15, 0, .55], uarmR: [.15, 0, -.55], farmL: [-.25, 0, 0], farmR: [-.25, 0, 0], thighL: [0, 0, .14], thighR: [0, 0, -.14], chest: [-.05, 0, 0], head: [-.08, 0, 0], py: -.02 }),
  pLetter: pose({ uarmL: [-.7, 0, -.15], uarmR: [-.7, 0, .15], farmL: [-1.3, 0, 0], farmR: [-1.3, 0, 0], handL: [.3, 0, 0], handR: [.3, 0, 0], head: [.45, 0, 0], neck: [.1, 0, 0], chest: [.1, 0, 0], py: -.01 }),
  pSky: pose({ chest: [-.25, 0, 0], neck: [-.2, 0, 0], head: [-.55, 0, 0], uarmL: [-.3, 0, .6], uarmR: [-.3, 0, -.6], farmL: [-.1, 0, 0], farmR: [-.1, 0, 0], py: -.02 })
};
Object.assign(CLIPS, MOVES);
export const PERFORM = Object.keys(MOVES).filter(k => MOVES[k].loop), POSES = Object.keys(MOVES).filter(k => MOVES[k].pose);

// collect each clip's bone list once
for (const c of Object.values(CLIPS)) {
  const s = new Set(); for (const k of c.keys) for (const n in k[1]) if (n !== 'py' && n !== 'f') s.add(n); c.bones = [...s];
}

const ZERO = [0, 0, 0];
// Sample a clip at time t into `out` ({ bone: [x,y,z], py, f }).
export function sampleClip(c, t, out) {
  const K = c.keys; t = clamp(t, 0, c.dur);
  let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++;
  const a = K[i], b = K[Math.min(i + 1, K.length - 1)], span = b[0] - a[0];
  const u = span > 0 ? EASE[b[2] || 'io'](clamp((t - a[0]) / span, 0, 1)) : 1;
  for (const n of c.bones) {
    const p = a[1][n] || ZERO, q = b[1][n] || ZERO, o = out[n] || (out[n] = [0, 0, 0]);
    o[0] = p[0] + (q[0] - p[0]) * u; o[1] = p[1] + (q[1] - p[1]) * u; o[2] = p[2] + (q[2] - p[2]) * u;
  }
  out.py = (a[1].py || 0) + ((b[1].py || 0) - (a[1].py || 0)) * u;
  out.f = (a[1].f || 0) + ((b[1].f || 0) - (a[1].f || 0)) * u;
  return out;
}
