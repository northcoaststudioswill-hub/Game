// A run is one memory of the Assay: a string of days ending at a fixed fight. Between runs Kael is
// at the clerk's desk, nine years on, and whatever happened is written into the ledger.
// Story is fixed and the middle is not: the Ford is always day nineteen and always single combat;
// the days before it, who stood in them and which memories come back are drawn fresh each time.
//
// Canon: the calendar and the Ford are from the story bible. The skirmish days are NOT canon events;
// they are the ordinary days of a proving war (the bible gives House Teal pickets and a camp), and
// they carry no lines in Kael's voice. Quoted lines are canon; effect text is plain description.

const KEY = 'gar.ledger';
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };

// ------------------------------------------------------------------------------ memories (powers)
// Each is something he carried up the lift. `line` is canon where given; `text` says what it does.
export const MEMORIES = [
  { id: 'aim', name: 'Aim it up', line: 'Mara used to say: aim it up, not sideways.', text: 'The leaping overhead lands three-fifths harder and takes a cadet off his feet.',
    apply: (m) => { m.dmg.chain3 = 1.6; m.launch.chain3 = true; } },
  { id: 'bank', name: 'Banked', line: 'I brought it up the lift with me, and I bank it.', text: 'The reserve fills half again as fast.',
    apply: (m) => { m.fury *= 1.5; } },
  { id: 'tally', name: 'Tallymen', line: 'I have been hit by tallymen.', text: 'Every blow taken costs a quarter less.',
    apply: (m) => { m.taken *= 0.75; } },
  { id: 'washer', name: 'The washer', line: 'Every breath I take is hers. So I get up.', text: 'One more second wind in this memory.',
    apply: (m, run) => { run.winds += 1; } },
  { id: 'ground', name: 'Never give ground', line: 'Do not stop the pressure; turn it.', text: 'After the Turn, the next blow lands at two and a half times its weight, and the dash is ready at once.',
    apply: (m) => { m.riposte = 2.5; m.turnDash = true; } },
  { id: 'line', name: 'The hook line', line: null, text: 'The line is ready twice as soon, and the man it lands arrives hurt.',
    apply: (m) => { m.hookCool *= 0.5; m.hookDmg = 12; } },
  { id: 'soot', name: 'Soot under the gilt', line: 'Every night I wash the Accredited off my hands and check that the soot is still there.', text: 'Below half health, every blow lands a third harder.',
    apply: (m) => { m.low = 1.35; } },
  { id: 'loaf', name: 'The half loaf', line: null, text: 'Wrapped in a lift ticket, carried, not eaten. Health rises by thirty, now and for the rest of this memory.',
    apply: (m) => { m.maxHp += 30; } },
  { id: 'furnace', name: 'Taught by a furnace', line: 'The Accredited are taught forms; he was taught by a furnace.', text: 'The ram lands twice as hard and throws whoever takes it.',
    apply: (m) => { m.dmg.ram = 2; m.launch.ram = true; } },
  { id: 'count', name: 'He counts', line: null, text: 'Every eleventh blow landed staggers the man who takes it.',
    apply: (m) => { m.eleventh = true; } },
  { id: 'hungry', name: 'Never once hungry', line: 'He has never once been hungry.', text: 'Each man felled gives back five health.',
    apply: (m) => { m.feed = 5; } },
];
const BY_ID = Object.fromEntries(MEMORIES.map(m => [m.id, m]));
export const memory = (id) => BY_ID[id];
const START = ['aim', 'bank', 'tally', 'washer', 'ground', 'line'];
const LATER = ['soot', 'loaf', 'furnace', 'count', 'hungry'];   // recalled as the ledger fills, in this order
const LINES_PER_RECALL = 5;

export function newMods() { return { dmg: {}, launch: {}, fury: 1, taken: 1, riposte: 1.6, turnDash: false, hookCool: 1, hookDmg: 0, low: 1, maxHp: 0, eleventh: false, feed: 0 }; }

// ------------------------------------------------------------------------------ the ledger (persists)
export function loadLedger() {
  let L = null;
  try { L = JSON.parse(store.get(KEY) || 'null'); } catch {}
  if (!L || L.v !== 1) L = { v: 1, runs: [], lines: 0, recalled: [...START], seen: {} };
  for (const id of START) if (!L.recalled.includes(id)) L.recalled.push(id);
  L.recalled = L.recalled.filter(id => BY_ID[id]);
  return L;
}
export function saveLedger(L) { store.set(KEY, JSON.stringify(L)); }
export function clearLedger() { store.set(KEY, 'null'); return loadLedger(); }

// ------------------------------------------------------------------------------ places and people
// Where a day can be fought. c: centre, r: the ground a man can stand on, cam: bearing of the play camera,
// at: where Kael comes in, from: the side the other House comes from (radians, 0 = +z).
export const ARENAS = {
  wood:   { name: 'The wood line', note: 'East of the camp, where the firewood is.', c: [24, 10.5], r: 7, cam: -2.5, at: [-5.4, -0.6], from: 1.1 },
  bank:   { name: 'The upstream bank', note: 'Opposite Teal’s island. The vent stack is the only one in the valley.', c: [-21, 5.5], r: 6.8, cam: 0.55, at: [5, 1.6], from: -Math.PI * 0.6 },
  ribbon: { name: 'The white ribbon', note: 'The Assayers’ cache. A result must be earned.', c: [-8.5, 7.8], r: 5.8, cam: 0.2, at: [4.2, 1.2], from: -Math.PI * 0.75 },
  camp:   { name: 'The camp', note: 'House Violet. The board stands at the edge of it.', c: [3, 9.5], r: 5.5, cam: -0.22, at: [-1.2, -1.6], from: 0 },
  ford:   { name: 'The Ford', note: 'Single combat for the crossing.', c: [0, -1], r: 0, cam: -0.22, at: [0.4, 3.6], from: Math.PI },
};
// Who House Teal sends. Appearance is the crowd cadet for all three; they differ in what they do.
export const FOES = {
  c: { name: 'Cadet', hp: 40, poise: 18, speed: 3.6, dmg: 0.75, atk: 0.72, cool: 1.0 },
  p: { name: 'Picket', hp: 58, poise: 34, speed: 3.3, dmg: 0.8, atk: 0.72, cool: 1.15, guards: true },                 // holds a guard: light cuts are turned until it is broken
  d: { name: 'Blade', hp: 96, poise: 46, speed: 3.9, dmg: 0.95, atk: 0.9, cool: 0.8, parry: 0.22, scale: 1.045 },      // a trained duellist among the cadets
};
const WAVES = [
  [[['c', 'c'], ['c', 'c', 'c']], [['c', 'c'], ['c', 'p']], [['c'], ['c', 'c'], ['c', 'c']]],
  [[['c', 'p'], ['c', 'c', 'p']], [['p', 'p'], ['c', 'c', 'c']], [['c', 'c', 'c'], ['p', 'c']]],
  [[['c', 'c', 'p'], ['d', 'c']], [['p', 'c'], ['d', 'p']], [['d'], ['c', 'c', 'p'], ['c', 'c']]],
];
const DAY_WORDS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
export const dayWord = (d) => DAY_WORDS[d] || String(d);

function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// The memory of day nineteen: three ordinary days, the night before, and the Ford.
export function newRun(ledger, seed = (Math.random() * 2 ** 31) | 0) {
  const r = rng(seed);
  const places = shuffle(['wood', 'bank', 'ribbon'], r);
  const days = shuffle([5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17], r).slice(0, 3).sort((a, b) => a - b);
  const times = ['dawn', 'morning', 'overcast', 'noon'];
  const rooms = places.map((arena, i) => ({
    kind: 'fight', arena, day: days[i], time: i === 0 ? 'dawn' : times[1 + Math.floor(r() * 3)],
    waves: WAVES[i][Math.floor(r() * WAVES[i].length)].map(w => [...w]),
  }));
  rooms.push({ kind: 'camp', arena: 'camp', day: 18, night: true, time: 'dusk' });
  rooms.push({ kind: 'ford', arena: 'ford', day: 19, time: 'noon' });
  return { seed, r, rooms, i: -1, mem: [], winds: 1, cost: 0, felled: 0, count: 0, started: 0, memory: 'ford', n: ledger.runs.length + 1 };
}
export const roomTotal = (room) => (room.waves || []).reduce((n, w) => n + w.length, 0);

// Three memories he does not already carry, from those the ledger has recalled.
export function offer(run, ledger, n = 3) {
  const pool = ledger.recalled.filter(id => !run.mem.includes(id));
  return shuffle(pool, run.r).slice(0, n).map(id => BY_ID[id]);
}

// Close the run and write it down. Returns what the desk shows: the entry, lines earned, anything newly recalled.
export function closeRun(run, ledger, result, at, secs) {
  const cleared = Math.max(0, run.i + (result === 'taken' ? 1 : 0));
  const lines = cleared + (result === 'taken' ? 3 : 0);
  const entry = { n: run.n, memory: run.memory, result, at, day: run.rooms[Math.min(run.i, run.rooms.length - 1)]?.day ?? 0, cost: Math.round(run.cost), felled: run.felled, mem: [...run.mem], secs: Math.round(secs) };
  ledger.runs.push(entry); if (ledger.runs.length > 40) ledger.runs.shift();
  const before = Math.floor(ledger.lines / LINES_PER_RECALL);
  ledger.lines += lines;
  const recalled = [];
  for (let k = before; k < Math.floor(ledger.lines / LINES_PER_RECALL); k++) {
    const next = LATER.find(id => !ledger.recalled.includes(id));
    if (next) { ledger.recalled.push(next); recalled.push(BY_ID[next]); }
  }
  if (result === 'taken') ledger.seen.fordTaken = (ledger.seen.fordTaken || 0) + 1;
  saveLedger(ledger);
  const toNext = LATER.some(id => !ledger.recalled.includes(id)) ? LINES_PER_RECALL - (ledger.lines % LINES_PER_RECALL) : 0;
  return { entry, lines, recalled, toNext };
}
// The Assay's calendar as the ledger lists it. Only day nineteen can be opened yet.
export const CALENDAR = [
  ['Night one', 'The Pairing'], ['Day three', 'The Camp'], ['Day nineteen', 'The Ford', 'ford'], ['Night twenty-five', 'The Island'], ['Day twenty-six', 'The Standard'],
  ['Night twenty-eight', 'The Lamp'], ['Day thirty-one', 'The Assayer'], ['Day forty', 'The Valley'], ['The last day', 'The Keep'],
];
