// The order things arrive in. One table, and everything asks it. A new player meets one new idea at a time, each when it is some use,
// and nobody who has already seen something ever has it taken away. Rules only, no DOM.
//
// To add something: one line in STEPS, and unfold.has('your-id') wherever it would show.
//   at     where it can turn up: 'room' walking into a fight, 'grow' choosing what to grow, 'door' choosing a way on, 'home' on the shore
//   when   c => is it any use yet? c is: rooms (fights begun, ever), homes (times you have come home), floor, room, hp (0 to 1),
//          tale (the page of the story that is waiting), muts, arts (how many you have now), fell (deaths in this room), ended (seen an ending), ripe (an art is ready to change), has(id)
//   since  2 or 3 for anything new since the first round. People with older saves meet those one at a time too; the rest they already have
// Higher in the table goes first. Never more than one a beat: a beat is a fight begun, or a time you come home.
const deaf = (o, k) => (o && o[k]) || 0; // whatever is not there is none
export const STEPS = [
  // the first hunt. Rooms are 1, 2, 3 and a master, then 5, 6, 7
  { id: 'shell', at: 'door', when: (c) => c.rooms >= 2 }, // the first time there is more than one way on
  { id: 'pool', at: 'door', when: (c) => c.rooms >= 5 || (c.rooms >= 2 && c.hp < 0.45) },
  { id: 'whet', at: 'door', when: (c) => c.rooms >= 6 },
  { id: 'kin', at: 'grow', when: (c) => c.rooms >= 7 && c.muts >= 3 }, // some things you grow go together, and become something else
  { id: 'elite', at: 'door', when: (c) => c.rooms >= 9 },
  { id: 'stranger', at: 'door', when: (c) => c.rooms >= 10 },
  { id: 'fork', at: 'grow', when: (c) => c.ripe && c.rooms >= 11 }, // an art used often enough changes
  // the story, a page at a time, before anything else that day. c.tale is the page that is waiting (tale.js), so these come in its order
  { id: 't_sand', at: 'home', since: 3, when: (c) => c.homes >= 1 }, // a word in the sand at the foot of the stair
  ...['student', 'chair', 'water', 'raft', 'step', 'kid', 'night', 'door', 'after', 'after2'].map((k) => ({ id: 't_' + k, at: 'home', since: 3, when: (c) => c.tale === k })), // prettier-ignore
  // the hunts after that
  { id: 'pell', at: 'room', up: 1, when: (c) => c.homes >= 1 && c.floor >= 1 }, // somebody is hunting you back
  { id: 'pacefolk', at: 'room', up: 1, since: 3, when: (c) => c.homes >= 1 && c.floor >= 1 && c.room >= 1 }, // people who do not live here (pacefolk.js)
  { id: 'sword', at: 'room', when: (c) => c.homes >= 2 }, // what your sword has to teach
  { id: 'early', at: 'room', up: 1, when: (c) => c.homes >= 3 && c.floor >= 1 }, // masters who do not wait their turn
  { id: 'wants', at: 'home', when: (c) => c.homes >= 2 },
  { id: 'road', at: 'home', since: 2, when: (c) => c.ended }, // after an ending, the raft: another way to go altogether
  // the scabbard has been put out to air, and there is a light on in it (pell*.js). For anybody who has met it a time or two and been to the top. Whole
  // lives were lived without it when this asked for more: it is as big as everything else here put together, so it does not wait behind small things
  { id: 'pellrun', at: 'home', since: 3, when: (c) => c.ended && c.homes >= 8 && deaf((c.led || {}).pell, 'n') >= 2 },
  { id: 'leve', at: 'home', since: 3, when: (c) => c.homes >= 4 }, // evenings
  { id: 'finds', at: 'home', when: (c) => c.homes >= 3 },
  { id: 'wear', at: 'home', when: (c) => c.homes >= 4 },
  // a longer stair, a piece at a time (wide*.js). Each of these is its own idea, and none of them needs explaining before it happens
  { id: 'wpiece', at: 'room', since: 3, when: (c) => c.homes >= 2 && c.room === 1 }, // something is going on in the middle of the floor
  { id: 'wlands', at: 'room', since: 3, when: (c) => c.homes >= 3 && c.room >= 1 }, // places that change how you fight in them
  { id: 'wrivals', at: 'room', since: 3, when: (c) => c.homes >= 4 && c.has('pell') && c.room >= 1 }, // more people who come back
  { id: 'wfolk', at: 'room', since: 3, when: (c) => c.homes >= 3 && c.floor >= 1 }, // small ones nobody has met
  {
    id: 'wlong',
    at: 'room',
    since: 3,
    when: (c) => (c.homes >= 7 || (c.ended && c.homes >= 4)) && c.has('wpiece') && c.room >= 1,
  }, // two more stops a floor. Not on anybody’s way to a first ending
  { id: 'hitclash', at: 'room', since: 3, when: (c) => c.homes >= 3 && c.has('sword') && c.room >= 1 }, // two heavy blows can meet (hitclash.js)
  { id: 'wgrow', at: 'grow', since: 3, when: (c) => c.homes >= 5 && c.has('kin') && c.muts >= 2 }, // stranger things to grow
  { id: 'werrands', at: 'door', since: 3, when: (c) => c.homes >= 5 && c.has('stranger') }, // stops where nobody fights
  // slates on the stair (live*.js)
  { id: 'lair', at: 'room', since: 3, when: (c) => c.homes >= 4 && c.has('wlong') && c.room >= 1 }, // the weather, which has been there since the second hunt, begins to matter a little (live*.js)
  { id: 'lslate', at: 'room', since: 3, when: (c) => c.homes >= 4 && c.room >= 1 },
  { id: 'wfolk2', at: 'room', since: 3, when: (c) => c.homes >= 5 && c.has('wfolk') && c.floor >= 1 },
  { id: 'wswords', at: 'home', since: 3, when: (c) => c.homes >= 5 && c.has('sword') }, // empty places on the log, and how each is filled
  { id: 'ltide', at: 'home', since: 3, when: (c) => c.homes >= 3 }, // something different on the sand each day (live*.js)
  { id: 'ltin', at: 'home', since: 3, when: (c) => Object.keys(((c.led || {}).live || {}).pins || {}).length > 0 }, // only for somebody who has found something
  { id: 'llight', at: 'home', since: 3, when: (c) => !!((c.led || {}).tale || {}).top }, // after the last ending: somewhere to put a light
  { id: 'marks', at: 'home', since: 3, when: (c) => c.homes >= 5 }, // somebody has been counting (ship.js)
  // after an ending
  { id: 'special', at: 'door', when: (c) => c.ended && c.homes >= 1 }, // rooms that are not only a fight
  { id: 'tides', at: 'home', when: (c) => c.ended && c.has('special') },
  { id: 'rush', at: 'home', when: (c) => c.ended && c.has('tides') }, // five courses
  // the way on past the chair: for somebody who has been to it twice, and has had a look at everything else
  { id: 'clues', at: 'home', when: (c) => c.ended && c.has('tides') && c.homes >= 6 }, // something about the bottom step
];
export const SPELL = 5; // rooms with nothing new in them before there is something new whatever has been met today
export const ROUND = 2; // which round of work this is. Old saves have everything from before it
export const blank = () => ({ v: 1, rooms: 0, homes: 0, open: {}, all: 0, last: -1 });
const num = (v) => (Number.isFinite(v) ? Math.max(0, v) : 0);
// led.pace, made safe. old: { taught, hunts }: what we know about somebody whose save is from before there was any of this
export function mend(p, old = {}) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) {
    if (!old.taught) return blank();
    const h = num(old.hunts);
    return { ...blank(), all: ROUND - 1, homes: h, rooms: h * 12 };
  }
  return {
    ...p,
    v: 1,
    rooms: num(p.rooms),
    homes: num(p.homes),
    all: num(p.all),
    last: Number.isFinite(p.last) ? p.last : -1,
    open: Object.fromEntries(
      Object.entries(p.open && typeof p.open === 'object' ? p.open : {}).filter(([, v]) => Number.isFinite(v)),
    ),
  };
}
export const has = (p, id) => {
  if (p.open[id] != null) return true;
  const s = STEPS.find((q) => q.id === id);
  return !s || (s.since || 1) <= p.all; // nothing that is not in the table is ever held back
};
export const beat = (p) => p.rooms + p.homes;
// is there something new for this place? Opens at most one, and says which
export function next(p, at, c = {}) {
  if (p.last === beat(p)) return null;
  const C = { rooms: p.rooms, homes: p.homes, floor: 0, room: 0, hp: 1, muts: 0, arts: 0, fell: 0, ended: false, ripe: false, ...c, has: (k) => has(p, k) }; // prettier-ignore
  // after the first hunt, two new things between one time home and the next is plenty, and whatever does not fit is still there tomorrow
  if (p.day !== p.homes) ((p.day = p.homes), (p.got = 0));
  // (three for somebody who has seen an ending: they know how all of this works, and there is a great deal of it).
  // But a hunt that goes on for a quarter of an hour is not one evening's worth, so after that there is another whenever there has been
  // nothing for a while: about five minutes, in rooms
  if (p.homes && p.got >= (C.ended ? 3 : 2) && !(at !== 'home' && beat(p) - p.last >= SPELL)) return null;
  // some things only happen further up. Every other hunt the first floor keeps quiet and leaves them the room, or they would wait for ever
  // (unless it has been quiet for long enough already)
  if (
    at === 'room' &&
    !C.floor &&
    p.homes % 2 &&
    beat(p) - p.last < SPELL &&
    STEPS.some((q) => q.up && !has(p, q.id) && q.when({ ...C, floor: 1 }))
  )
    return null;
  const s = STEPS.find((q) => q.at === at && !has(p, q.id) && q.when(C));
  if (!s) return null;
  if (s.id !== 't_sand') p.got++; // one word in the sand is not something to learn
  p.open[s.id] = p.last = beat(p);
  return s.id;
}
export class Unfold {
  // get() gives led.pace as saved (or nothing), set(p) saves it, old() is for mend, about() is whatever `when` needs to know
  constructor(d) {
    this.d = d;
    this.p = null;
  }
  get pace() {
    return this.p || (this.p = mend(this.d.get(), this.d.old()));
  }
  has(id) {
    return has(this.pace, id);
  }
  // nothing new for a while, whatever today has been like
  get quiet() {
    return beat(this.pace) - this.pace.last >= SPELL;
  }
  // opened a moment ago, so it ought to be in front of you
  fresh(id) {
    return this.pace.open[id] === beat(this.pace);
  }
  // 'rooms' or 'homes': another one of those
  tick(k) {
    this.pace[k]++;
    this.d.set(this.pace);
  }
  at(place) {
    const id = next(this.pace, place, this.d.about());
    if (id) this.d.set(this.pace);
    return id;
  }
  // what is not to turn up yet, for rules that have to be told (run.js)
  shy(...L) {
    return L.filter((k) => !this.has(k));
  }
  // write it down before the first lesson, so that nobody new is mistaken for somebody old
  keep() {
    this.d.set(this.pace);
  }
}
