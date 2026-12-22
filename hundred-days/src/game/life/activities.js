/**
 * What people do with themselves. Data only: life/index.js reads it, and other parts of the game may add to it
 * (`add({ places, acts })` from anywhere before or after the plaza is built).
 *
 * PLACES  somewhere to do it. Besides these, every station of the district can be named by its group
 *         ('workbench', 'stall', 'bench', 'buy', 'post', 'lectern', 'crate', 'repair' ...).
 *   { group, b: 'Copperleaf', at: [x, z], face }   in a building's own frame: x along its front, z out of the door.
 *                                                  face: 'wall', 'out', 'left', 'right' (as seen from the plaza)
 *   { group, xz: [x, z], to: [x, z] }              on the plaza, looking towards a point
 *   set: 'name'     a thing that stands there (life/sets.js); `always` keeps it when nobody is using it
 *   seat: height    somewhere to sit; anyone but the courier may use it
 *
 * ACTS    one way of spending a quarter of an hour (25 seconds of play is an hour of the clock).
 *   at      groups of places where it is done, separated by spaces
 *   clip    what the whole body does (animation/clips-life.js)      over   laid over standing, sitting or walking
 *   t       [least, most] seconds                                   w      how likely, against the others (default 1)
 *   who     trades, schedules or cast keys; anyone if missing        not    the same, for people who never do
 *   h, day  [from, to] hours of the clock, days of the hundred       when   (c, G) => anything else that must be true
 *   air     'dry' (not in rain or on snow), 'cold' (snow, or a bitter evening), 'wet' (only in rain)
 *   shift   [left, ahead] metres from where the place says to stand
 *   front   out from behind a counter, wherever there is room beside or before it: what the hands do is seen
 *   own     do whatever the schedule entry says ('stand:furnace:work')
 *   set     a thing that is there only while this is being done      say    what the conversation panel says they are doing
 *   out     true: chosen by people out for a walk. Without it, it is only done by whoever is posted at that place
 *   trip    [{ at, clip, t }, ...]: several stops, one after another; `over` is held on the way, `run` hurries
 *   with    n: others may come and stand round it (they find the places of the group 'round:<name of the act>')
 *
 * Nobody is ever kept by an activity: whatever wants somebody (the story, an errand, a fall, a word with the courier,
 * the hour) simply sends them elsewhere, and Citizen._release() lets go of the place, the tool and the thing on it.
 */
const warmDays = (c, G) => G.day < 84 && G.weather.snow < 0.05;
const quiet = (c, G) => G.reserveNow() < 0.45;
const lively = (c, G) => G.reserveNow() > 0.3;

export const PLACES = [
  // before the doors
  { group: 'step', b: 'Copperleaf', at: [1.7, 1.5], face: 'left' }, { group: 'step', b: 'Tallow House', at: [1.9, 1.6], face: 'right' }, { group: 'step', b: 'Gearwright Hall', at: [0.9, 1.3], face: 'out' },
  { group: 'step', b: 'The Slack Spring', at: [-1.6, 1.5], face: 'right' }, { group: 'step', b: 'Sundial House', at: [-1.7, 1.6], face: 'left' }, { group: 'step', b: 'The Mender', at: [1.9, 1.7], face: 'left' },
  // clocks on walls
  { group: 'clock', b: 'Lantern House', at: [1.12, 0.63], face: 'wall', set: 'clock', always: 1 }, { group: 'clock', b: 'Clockmaker Court', at: [1.12, 0.63], face: 'wall', set: 'clock', always: 1 }, { group: 'clock', b: 'Copperleaf', at: [1.12, 0.63], face: 'wall', set: 'clock', always: 1 },
  // panes to wipe
  { group: 'pane', b: 'The Slack Spring', at: [1.3, 0.5], face: 'wall' }, { group: 'pane', b: 'The Mender', at: [2.1, 0.5], face: 'wall' }, { group: 'pane', b: 'Gearwright Hall', at: [-2.4, 0.5], face: 'wall' },
  // things that want water: the trees' stone rings, the pots
  { group: 'bed', xz: [7.78, -7.78], to: [8.91, -8.91] }, { group: 'bed', xz: [-8.49, -7.0], to: [-9.72, -8.02] }, { group: 'bed', xz: [10.04, 3.97], to: [11.53, 4.56] }, { group: 'bed', xz: [-10.27, 3.34], to: [-11.79, 3.83] },
  // where the pigeons come down
  { group: 'crumbs', xz: [2.0, 10.3], to: [2.2, 12.2] }, { group: 'crumbs', xz: [-7.6, 4.4], to: [-9.2, 3.4] }, { group: 'crumbs', xz: [8.0, -5.2], to: [9.6, -6.6] },
  // a view worth drawing
  { group: 'view', xz: [-10.9, 6.6], to: [0, 0] }, { group: 'view', xz: [11.8, -1.2], to: [0, 0] }, { group: 'view', xz: [3.1, -12.6], to: [0, 0] },
  // flat ground, out of the way
  { group: 'flags', xz: [12.6, -3.9], to: [13.4, -3.2], set: 'chalk0' }, { group: 'flags', xz: [-13.4, 3.6], to: [-14.1, 2.8], set: 'chalk1' }, { group: 'flags', xz: [6.0, 8.9], to: [5.5, 9.8], set: 'chalk3' },
  { group: 'squares', xz: [-6.4, -12.0], to: [-4.4, -12.6], set: 'hopscotch' },
  // somewhere to be heard
  { group: 'pitch', b: 'Hall of Records', at: [0.2, 3.0], face: 'out' }, { group: 'pitch', xz: [-3.4, 9.6], to: [-1.2, 5.2] },
  { group: 'music', xz: [6.2, -10.6], to: [3.4, -5.6] }, { group: 'music', xz: [-12.6, -1.4], to: [-6, -0.8] }, { group: 'corner', xz: [-2.6, -15.2], to: [0, -9] },
  // draughts by the tree
  { group: 'draughts', xz: [-7.05, 5.55], to: [-6.2, 6.1], seat: 0.46, set: 'board', always: 1 }, { group: 'draughts', xz: [-5.35, 6.65], to: [-6.2, 6.1], seat: 0.46 },
  // a wall, or a post, to lean on
  { group: 'lean', b: 'Weller House', at: [-2.0, 0.34], face: 'out' }, { group: 'lean', b: 'Copperleaf', at: [-1.9, 0.34], face: 'out' }, { group: 'lean', b: 'Watch House', at: [-3.3, 0.34], face: 'out' }, { group: 'lean', b: 'Tallow House', at: [-2.2, 0.34], face: 'out' },
  // where loads come from and go to
  { group: 'load', xz: [1.2, 19.5], to: [0, 24] }, { group: 'load', xz: [19.6, 1.1], to: [25, 0] }, { group: 'load', xz: [-19.4, 1.0], to: [-25, 0] },
  { group: 'unload', b: 'Gearwright Hall', at: [-1.5, 1.5], face: 'wall' }, { group: 'unload', xz: [4.6, 14.3], to: [4.2, 15.2] }, { group: 'unload', xz: [-9.0, 13.3], to: [-9.9, 13.8] }, { group: 'unload', b: 'The Mender', at: [-2.1, 1.4], face: 'wall' },
  // doors tried goodnight
  { group: 'latch', b: 'Weller House', at: [0.22, 0.68], face: 'wall' }, { group: 'latch', b: 'Hall of Records', at: [0.22, 0.68], face: 'wall' }, { group: 'latch', b: 'Copperleaf', at: [0.22, 0.68], face: 'wall' }, { group: 'latch', b: 'Gearwright Hall', at: [0.22, 0.68], face: 'wall' }, { group: 'latch', b: 'Clockmaker Court', at: [0.22, 0.68], face: 'wall' },
  { group: 'lookout', xz: [13.6, 1.9], to: [24, 0] }, { group: 'lookout', xz: [-13.4, 1.8], to: [-24, 0] }, { group: 'lookout', xz: [-1.7, -13.3], to: [0, -24] }, { group: 'lookout', xz: [1.7, 14.8], to: [0, 24] }, { group: 'lookout', xz: [-4.4, 4.4], to: [0, 0] }, { group: 'lookout', xz: [4.7, -4.3], to: [0, 0] },
  // iron baskets of coals, when it is cold
  ...[0, 1, 2, 3, 4].map((i) => ({ group: 'coals', xz: [-6.9 + Math.cos(i * 1.257 + 0.5) * 0.92, -9.4 + Math.sin(i * 1.257 + 0.5) * 0.92], to: [-6.9, -9.4], ...(i ? {} : { set: 'brazier' }) })),
  ...[0, 1, 2, 3].map((i) => ({ group: 'coals', xz: [5.2 + Math.cos(i * 1.57 + 0.2) * 0.92, 8.9 + Math.sin(i * 1.57 + 0.2) * 0.92], to: [5.2, 8.9], ...(i ? {} : { set: 'brazier2' }) })),
];

export const ACTS = {
  /* ------------------------------------------------ at the bench */
  hammer: { at: 'workbench', clip: 'hammer', t: [13, 20], w: 3, shift: [-0.36, 0], set: 'anvil', who: 'worker', say: 'hammering something flat' },
  filing: { at: 'workbench', clip: 'filing', t: [13, 20], w: 3, shift: [0.55, -0.2], who: 'worker', say: 'filing at the vice' },
  oiling: { at: 'workbench', clip: 'oiling', t: [8, 12], w: 1.6, shift: [-0.36, 0], set: 'anvil', who: 'worker', say: 'oiling a hinge' },
  inspect: { at: 'workbench repair clockbench furnace engine', clip: 'inspect', t: [5, 9], w: 1.6, not: 'merchant youth', say: 'looking at a cog' },
  kneelMend: { at: 'repair', clip: 'repair', t: [14, 22], w: 4, say: 'mending an engine' },
  // what the schedule itself says to do there, as one choice among the others
  asEver: { at: 'clockbench furnace anvil engine lockgear washtub soupstall eelstall findstall', own: 1, t: [12, 22], w: 4 },
  /* ------------------------------------------------ at the stalls */
  openUp: { at: 'stall', clip: 'uncover', t: [5.4, 5.4], w: 90, cloth: -1, when: (c, G) => G.life?.stallWants(c.claim) === -1, say: 'opening the stall' },
  shutUp: { at: 'stall', clip: 'drape', t: [6.4, 6.4], w: 90, cloth: 1, when: (c, G) => G.life?.stallWants(c.claim) === 1, say: 'shutting up the stall' },
  weigh: { at: 'stall', clip: 'weigh', t: [12, 18], w: 2, say: 'weighing cogs' },
  wrap: { at: 'stall', clip: 'wrap', t: [12.8, 12.8], w: 2, say: 'tying up a parcel' },
  polish: { at: 'stall findstall', clip: 'polish', t: [10, 19], w: 2, say: 'polishing a pot that is already clean' },
  hawk: { at: 'stall eelstall soupstall findstall', clip: 'hawk', t: [9, 14], w: 1.7, not: 'lunet', when: lively, voice: 'hawk', say: 'calling the prices' },
  accounts: { at: 'stall lectern clockbench', clip: 'accounts', t: [11, 17], w: 1.8, say: 'doing the accounts' },
  hawkOut: { at: 'stall', clip: 'hawk', t: [12, 18], w: 2.4, front: 1, not: 'lunet', when: lively, voice: 'hawk', say: 'calling the prices' },
  polishOut: { at: 'stall', clip: 'polish', t: [14, 22], w: 2, front: 1, air: 'dry', say: 'polishing a pot that is already clean' },
  accountsOut: { at: 'stall', clip: 'accounts', t: [14, 22], w: 2, front: 1, air: 'dry', say: 'counting the stock' },
  sew: { at: 'stall', clip: 'rubHands', over: 'chin', t: [5, 8], w: 0.6, when: quiet, say: 'minding the stall' },
  browse: { at: 'buy', clip: 'leanRail', t: [9, 15], w: 2.4, out: true, shift: [0, 0.2], who: 'aristocrat scholar youth elder outcast worker', h: [8.2, 18], when: lively, say: 'looking at what’s for sale' },
  barter: { at: 'buy', over: 'tally', t: [7, 11], w: 1, out: true, shift: [0, 0.1], who: 'aristocrat scholar elder worker', h: [8.2, 18], when: lively, say: 'talking somebody down a penny' },
  /* ------------------------------------------------ the lectern, the post */
  study: { at: 'lectern', over: 'chin', t: [9, 15], w: 2, say: 'reading at the lectern' },
  watch1: { at: 'post mooring', over: 'behind', t: [9, 16], w: 2, say: 'standing watch' },
  watch2: { at: 'post', over: 'folded', t: [8, 14], w: 1, say: 'standing watch' },
  watch3: { at: 'post mooring eelstall', t: [6, 10], w: 1.6, say: 'standing watch' },
  /* ------------------------------------------------ on a bench or a crate */
  sitEasy: { at: 'bench crate quayseat laneseat dobseat', clip: 'sit', t: [9, 18], w: 2, say: 'sitting' },
  darn: { at: 'bench crate', clip: 'darn', t: [16, 26], w: 3, who: 'lunet kesh corra', air: 'dry', say: 'darning a sock' },
  readSeat: { at: 'bench', clip: 'readSeat', t: [16, 28], w: 5, who: 'scholar', air: 'dry', say: 'reading on a bench' },
  readSome: { at: 'bench', clip: 'readSeat', t: [14, 22], w: 0.9, who: 'aristocrat elder youth', air: 'dry', say: 'reading on a bench' },
  sitFolded: { at: 'bench crate quayseat laneseat dobseat', clip: 'sit', over: 'folded', t: [9, 15], w: 1, not: 'youth', say: 'resting' },
  sitKey: { at: 'bench crate quayseat laneseat dobseat', clip: 'sit', over: 'holdKey', t: [10, 16], w: 3, when: (c) => c.dna.condition.energy < 0.42, say: 'listening to their own spring' },
  waitFor: { at: 'bench', clip: 'sit', over: 'bareHead', t: [14, 24], w: 3, who: 'elder scholar merchant aristocrat worker', when: (c, G) => Object.keys(G.life.manner.gone(c)).some((k) => G.campaign.c(k)?.stopped), say: 'waiting for somebody who isn’t coming' },
  draughts: { at: 'draughts', clip: 'draughts', t: [30, 60], w: 5, say: 'losing at draughts' },
  /* ------------------------------------------------ out and about */
  sweep: { at: 'step', clip: 'sweep', t: [14, 22], w: 2.6, out: true, who: 'worker outcast merchant tamsin', h: [6, 19], air: 'dry', say: 'sweeping the step' },
  sweepRest: { at: 'step', clip: 'sweepRest', t: [7, 11], w: 0.7, out: true, who: 'worker outcast tamsin', h: [7, 18], air: 'dry', say: 'leaning on a broom' },
  shovel: { at: 'step', clip: 'sweep', t: [16, 24], w: 5, out: true, who: 'worker youth outcast soldier', h: [6, 18], when: (c, G) => G.weather.snow > 0.25, say: 'clearing the snow' },
  windClock: { at: 'clock', clip: 'windClock', t: [11, 17], w: 2.2, out: true, who: 'scholar casimir penwick', h: [7, 19], say: 'winding a clock' },
  wipe: { at: 'pane', clip: 'wipe', t: [11, 18], w: 1.6, out: true, who: 'worker youth penwick', h: [6.5, 17], air: 'dry', say: 'wiping a window' },
  water: { at: 'bed', clip: 'water', t: [12, 18], w: 2.4, out: true, who: 'aristocrat elder scholar youth', not: 'bastien', h: [6.5, 19], when: warmDays, air: 'dry', say: 'watering the flowers' },
  feed: { at: 'crumbs', clip: 'feed', t: [14, 22], w: 2.8, out: true, who: 'aristocrat elder outcast youth', not: 'casimir', h: [7, 17.5], air: 'dry', crumbs: 1, say: 'feeding the pigeons' },
  sketch: { at: 'view', clip: 'sketch', t: [18, 30], w: 2.2, out: true, who: 'scholar aristocrat bastien', h: [8, 18], air: 'dry', say: 'drawing the Heartwell' },
  chalk: { at: 'flags', clip: 'chalk', t: [16, 24], w: 3.4, out: true, who: 'youth', h: [7.5, 19], air: 'dry', when: warmDays, draw: 1, say: 'drawing on the ground' },
  hop: { at: 'squares', clip: 'hop', t: [8, 14], w: 1.6, out: true, who: 'youth', h: [8, 19], air: 'dry', when: (c, G) => warmDays(c, G) && lively(c, G), draw: 1, say: 'hopping' },
  chase: { trip: [{ at: 'any' }, { at: 'any' }, { at: 'any' }], out: true, run: 0.72, w: 2, who: 'youth', h: [8, 19.5], when: lively, tag: 1, say: 'in the middle of a race' },
  hoop: { trip: [{ at: 'any' }, { at: 'any' }], over: 'hoop', out: true, run: 0.6, w: 1.4, who: 'youth', h: [8, 19], air: 'dry', when: lively, say: 'keeping a hoop up' },
  aloud: { at: 'pitch', clip: 'readAloud', t: [24, 36], w: 2.4, out: true, who: 'scholar', h: [9, 18.5], air: 'dry', with: 4, voice: 'recite', say: 'reading aloud to whoever stops' },
  listenTo: { at: 'round:aloud', over: 'chin', t: [10, 18], w: 5, out: true, not: 'ulric', say: 'listening to a chapter' },
  squeeze: { at: 'music', clip: 'concertina', t: [26, 40], w: 2, out: true, who: 'dmitri', h: [10, 21], air: 'dry', with: 4, tune: 'squeeze', say: 'playing the squeezebox' },
  fiddler: { at: 'corner', clip: 'fiddle', t: [26, 40], w: 2.4, out: true, who: 'corra', h: [8, 21], air: 'dry', with: 3, tune: 'fiddle', say: 'playing to nobody in particular' },
  sway: { at: 'round:squeeze round:fiddler', over: 'folded', t: [10, 18], w: 5, out: true, say: 'listening to the music' },
  leaning: { at: 'lean', clip: 'leanWall', t: [12, 20], w: 1.3, out: true, who: 'outcast youth soldier worker merchant', air: 'dry', say: 'holding up a wall' },
  warmth: { at: 'coals', clip: 'warm', t: [12, 24], w: 6, out: true, air: 'cold', say: 'warming their hands' },
  crates: { trip: [{ at: 'load', clip: 'lift', t: 1.5 }, { at: 'unload', clip: 'setDown', t: 1.5 }], over: 'carryCrate', out: true, w: 3, who: 'worker tamsin', h: [7, 18], say: 'carrying a crate' },
  bolts: { trip: [{ at: 'load', clip: 'lift', t: 1.5 }, { at: 'unload', clip: 'setDown', t: 1.5 }], over: 'carryCloth', out: true, w: 1.6, who: 'tamsin merchant', h: [7, 18], say: 'carrying Lunet’s cloth' },
  barrow: { trip: [{ at: 'load', clip: 'idle', t: 2 }, { at: 'unload', clip: 'idle', t: 2 }], over: 'pushBarrow', out: true, slow: 0.86, w: 2.2, who: 'worker', h: [7, 18], say: 'wheeling a barrow' },
  ladder: { trip: [{ at: 'load', t: 1 }, { at: 'unload', t: 2 }], over: 'carryLadder', out: true, w: 1.6, who: 'worker', h: [7, 18], say: 'carrying a ladder about' },
  stroll: { trip: [{ at: 'lookout', over: 'shade', t: 4 }, { at: 'lookout', over: 'behind', t: 7 }], out: true, w: 1.6, who: 'aristocrat scholar elder', pair: 1, say: 'taking the air' },
  /* ------------------------------------------------ the Watch */
  round: { trip: [{ at: 'lookout', over: 'shade', t: 5 }, { at: 'latch', over: 'knock', t: 2.6 }, { at: 'lookout', over: 'behind', t: 7 }], out: true, only: 'patrol', w: 3, say: 'on the round' },
  doors: { trip: [{ at: 'latch', over: 'knock', t: 2.6 }, { at: 'latch', over: 'knock', t: 2.6 }, { at: 'latch', over: 'knock', t: 2.6 }], over: 'carryLantern', out: true, only: 'patrol', w: 4, h: [20.5, 5], say: 'trying the doors goodnight' },
  lamps: { lamps: 1, over: 'carryPole', out: true, only: 'lamps', w: 1, say: 'lighting the lamps' },
};

/** More places and activities, from anywhere: add({ places: [...], acts: { name: {...} } }). */
const late = [];
export function add({ places = [], acts = {} }) { PLACES.push(...places); Object.assign(ACTS, acts); for (const f of late) f(places); }
/** life/index.js asks to be told, so that places added late are built too. */
export const onAdd = (f) => late.push(f);
