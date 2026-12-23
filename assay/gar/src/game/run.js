// A run is one memory of the Assay: a string of days ending at a fixed fight. Between runs Kael is
// at the clerk's desk, nine years on, and whatever happened is written into the ledger.
// Story is fixed and the middle is not: the Ford is always day nineteen and always single combat;
// the days before it, who stood in them and which memories come back are drawn fresh each time.
//
// Canon: the calendar and the Ford are from the story bible. The war between is from Kael's own
// narration in Sootborn ("Teal holds the river. For twenty-five days we have been taking each other
// apart."; "HOUSE TEAL. FORTY BLADES."), and the Valley on day forty gives its shape: Violet cadets
// beside him, Teal cadets and lancers in waves, none of them hard to put down. Which day was fought
// where is NOT canon, and the days carry no new lines in Kael's voice. Quoted lines are canon;
// effect text is plain description.

import { BOSSES, PART2 } from './bosses.js';
import { NIGHTS, NIGHT_BEFORE } from './nights.js';
const KEY = 'gar.ledger';   // the one ledger of older builds, moved into the first account
const PKEY = 'gar.profiles', LKEY = (id) => 'gar.ledger.' + id;
const store = { del(k) { try { localStorage.removeItem(k); } catch {} }, get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };

// ------------------------------------------------------------------------------ memories (powers)
// Each is something he carried up the lift. `line` is canon where given; `text` says what it does.
export const MEMORIES = [
  { id: 'aim', use: 'The third cut of the chain: {chain} {chain} {chain}', name: 'Aim it up', line: 'Mara used to say: aim it up, not sideways.', text: 'The leaping overhead lands three-fifths harder and takes a cadet off his feet.',
    apply: (m) => { m.dmg.chain3 = (m.dmg.chain3 || 1) * 1.6; m.launch.chain3 = true; } },
  { id: 'bank', use: 'Landing blows fills the reserve. Half: Breach {breach}. Full: ELEVEN, hold {eleven}', name: 'Banked', line: 'I brought it up the lift with me, and I bank it.', text: 'The reserve fills half again as fast.',
    apply: (m) => { m.fury *= 1.5; } },
  { id: 'tally', use: 'Always on', name: 'Tallymen', line: 'I have been hit by tallymen.', text: 'Every blow taken costs a quarter less.',
    apply: (m) => { m.taken *= 0.75; } },
  { id: 'washer', use: 'Happens by itself when he goes down', name: 'The washer', line: 'Every breath I take is hers. So I get up.', text: 'One more second wind in this memory.',
    apply: (m, run) => { run.winds += 1; } },
  { id: 'ground', use: 'A hit after a parry is stronger: {parry} as his blow comes, then {chain}', name: 'Never give ground', line: 'Do not stop the pressure; turn it.', text: 'After the Turn, the next blow lands at two and a half times its weight, and the dash is ready at once.',
    apply: (m) => { m.riposte = 2.5; m.turnDash = true; } },
  { id: 'line', use: 'Hook {hook} drags a man into reach, then cut {chain}', name: 'The hook line', line: null, text: 'The line is ready twice as soon, and the man it lands arrives hurt.',
    apply: (m) => { m.hookCool *= 0.5; m.hookDmg = 12; } },
  { id: 'soot', use: 'Always on below half health', name: 'Soot under the gilt', line: 'Every night I wash the Accredited off my hands and check that the soot is still there.', text: 'Below half health, every blow lands a third harder.',
    apply: (m) => { m.low = 1.35; } },
  { id: 'loaf', use: 'Always on', name: 'The half loaf', line: null, text: 'Wrapped in a lift ticket, carried, not eaten. Health rises by thirty, now and for the rest of this memory.',
    apply: (m) => { m.maxHp += 30; } },
  { id: 'furnace', use: 'The ram: {ram} up close', name: 'Taught by a furnace', line: 'The Accredited are taught forms; he was taught by a furnace.', text: 'The ram lands twice as hard and throws whoever takes it.',
    apply: (m) => { m.dmg.ram = 2; m.launch.ram = true; } },
  { id: 'hungry', use: 'Each man put down', name: 'Never once hungry', line: 'He has never once been hungry.', text: 'Each man felled gives back three health.',
    apply: (m) => { m.feed = 3; } },
  { id: 'wrench', use: 'The chain: {chain} {chain} {chain}', name: 'Wrenches', line: 'A blade is a wrench with one job. I know wrenches.', text: 'The three cuts of the chain land a quarter harder.',
    apply: (m) => { for (const k of ['chain1', 'chain2', 'chain3', 'upcut']) m.dmg[k] = (m.dmg[k] || 1) * 1.25; } },
  { id: 'more', use: 'Each man put down fills the reserve: Breach {breach}, ELEVEN hold {eleven}', name: 'More', line: 'More. Good. I have more too.', text: 'Each man felled puts eight into the reserve.',
    apply: (m) => { m.felledFury = 8; } },
  { id: 'pain', use: 'Being hit fills the reserve: Breach {breach}, ELEVEN hold {eleven}', name: 'Keeping count', line: 'Pain is the body keeping count. I know about counting.', text: 'A blow taken fills the reserve four times as much.',
    apply: (m) => { m.hurtFury = 4; } },
  { id: 'wire', use: 'When the reserve is full, before ELEVEN {eleven} spends it', name: 'Under the wire', line: 'There it is. The thing I keep under the wire.', text: 'While the reserve is full, every blow lands a third harder.',
    apply: (m) => { m.full = 1.33; } },
  // ---- the memories from before. Going back to one in the room, to the end, brings it into the runs from then on.
  // Each line is canon, from that memory's own scene; what it does in a fight is OURS.
  { id: 'seal', from: 'firstfire', use: 'Guard {guard}, held', name: 'A balanced seal', line: "I can't give you the sky. But I can give you a perfectly balanced pressure seal.", text: 'The guard holds four blocks, not three.',
    apply: (m) => { m.guard += 1; } },
  { id: 'sliver', from: 'theline', use: 'Always on, out of reach', name: 'A sliver', line: 'So we bleed it slow. A sliver, into the clinic line.', text: 'Four seconds without being hit, and health comes back, a little at a time.',
    apply: (m) => { m.regen += 2.5; } },
  { id: 'spine', from: 'liftzero', use: 'Always on', name: 'The soot has a spine', line: 'Oh, look. The soot has a spine.', text: 'He takes twice the weight before a blow staggers him.',
    apply: (m) => { m.poise *= 2; } },
  { id: 'breathe', from: 'lastbell', use: 'Happens by itself when he goes down', name: 'Don\u2019t stop breathing', line: "Balance the bank. And don't you DARE stop breathing.", text: 'The second wind brings him up with all his health, not half.',
    apply: (m) => { m.windFull = true; } },
  { id: 'climb', from: 'table', use: 'Each man put down', name: 'Something to climb', line: 'The wire does not stretch the bone. It gives the bone something to climb.', text: 'Each man felled adds one to his health and to its limit, for the rest of this memory.',
    apply: (m) => { m.climb += 1; } },
  { id: 'halberd', from: 'nogloves', use: 'The dash: {dodge}', name: 'Not where the halberd is', line: 'They call it the Turn. I call it not being where the halberd is.', text: 'The dash is ready twice as soon, and a blow it slips fills the reserve.',
    apply: (m) => { m.dashFast = true; m.dashFury += 12; } },
  { id: 'bankhook', from: 'seatknife', use: 'Hook {hook}, then cut {chain}', name: 'The bank hook', line: 'And every time you draw it, you will know which end is yours.', text: 'A man the line brings in is open: the next cut lands at twice its weight.',
    apply: (m) => { m.hookOpen = 2; } },
  { id: 'knew', from: 'serenline', use: 'When House Violet is with him', name: 'Somebody who knew', line: 'Somebody will have to answer for it. Let it be somebody who knew.', text: 'The cadets of Violet beside him take half the harm, and their blows land half again harder.',
    apply: (m) => { m.ally = true; } },
];
// which memory from before brings which back into the runs
export const FROM_BEFORE = Object.fromEntries(MEMORIES.filter(m => m.from).map(m => [m.from, m.id]));
const BY_ID = Object.fromEntries(MEMORIES.map(m => [m.id, m]));
export const memory = (id) => BY_ID[id];
const START = ['aim', 'bank', 'tally', 'washer', 'ground', 'line', 'wrench', 'more'];
const LATER = ['soot', 'loaf', 'pain', 'furnace', 'hungry', 'wire'];   // recalled as the ledger fills, in this order
const LINES_PER_RECALL = 5;

export function newMods() { return { dmg: {}, launch: {}, fury: 1, taken: 1, riposte: 1.6, turnDash: false, hookCool: 1, hookDmg: 0, low: 1, maxHp: 0, feed: 0, felledFury: 0, hurtFury: 1, full: 1,
  guard: 0, poise: 1, regen: 0, windFull: false, climb: 0, dashFast: false, dashFury: 0, hookOpen: 0, ally: false }; }

// ------------------------------------------------------------------------------ the ledger (persists)
export function loadLedger() {
  let L = null;
  try { L = JSON.parse(store.get(LKEY(curId())) || 'null'); } catch {}
  if (!L || typeof L !== 'object' || L.v !== 1) L = { v: 1, runs: [], lines: 0, recalled: [...START], seen: {} };
  if (!Array.isArray(L.recalled)) L.recalled = [];
  L.runs = (Array.isArray(L.runs) ? L.runs : []).filter(r => r && typeof r === 'object').map(r => ({ ...r, at: String(r.at ?? ''), mem: Array.isArray(r.mem) ? r.mem : [] }));
  if (!(L.lines >= 0)) L.lines = 0;
  if (!L.seen || typeof L.seen !== 'object') L.seen = {};
  for (const id of START) if (!L.recalled.includes(id)) L.recalled.push(id);
  L.recalled = L.recalled.filter(id => BY_ID[id]);
  if (!Array.isArray(L.before)) L.before = [];   // the memories from before the Assay he has gone back to, in the room
  for (const b of L.before) { const id = FROM_BEFORE[b]; if (id && !L.recalled.includes(id)) L.recalled.push(id); }
  return L;
}
// a memory from before, gone back to in the room: the power it brings into the runs, if it has only now come back
export function recallBefore(L, beforeId) {
  if (!L.before.includes(beforeId)) L.before.push(beforeId);
  const id = FROM_BEFORE[beforeId]; if (!id || L.recalled.includes(id)) return null;
  L.recalled.push(id); saveLedger(L); return BY_ID[id];
}
// how a memory that has not come back does come back, in plain words for the ledger
export function howLocked(L, id, fromText) {
  if (L.recalled.includes(id)) return '';
  if (BY_ID[id]?.from) return fromText || 'Remember a thing in his room or on the ring.';
  const wait = LATER.filter(k => !L.recalled.includes(k)), k = wait.indexOf(id), n = LINES_PER_RECALL - (L.lines % LINES_PER_RECALL) + Math.max(0, k) * LINES_PER_RECALL;
  return `Play runs: every room cleared writes a line in the ledger. ${n} more line${n === 1 ? '' : 's'}.`;
}
export function saveLedger(L) { const id = curId(); store.set(LKEY(id), JSON.stringify(L)); touch(id); }
export function clearLedger() { store.set(LKEY(curId()), 'null'); return loadLedger(); }

// ------------------------------------------------------------------------------ accounts
// Each account is its own ledger: its runs, the memories back, the roster, the ring, a run left open. The list
// and which one is in use are kept under gar.profiles; a ledger from an older build becomes the first account.
const now = () => Date.now();
function readPro() {
  let P = null; try { P = JSON.parse(store.get(PKEY) || 'null'); } catch {}
  if (!P || typeof P !== 'object' || !Array.isArray(P.list)) {
    P = { v: 1, cur: null, list: [] };
    const old = store.get(KEY);
    if (old && old !== 'null') { const id = 'a' + now().toString(36); store.set(LKEY(id), old); P.list.push({ id, name: 'Ledger 1', made: now(), last: now() }); P.cur = id; }
  }
  P.list = P.list.filter(a => a && typeof a.id === 'string').map(a => ({ id: a.id, name: String(a.name || 'Ledger').slice(0, 24), made: +a.made || now(), last: +a.last || 0 }));
  if (!P.list.length) { const id = 'a' + now().toString(36); P.list.push({ id, name: 'Ledger 1', made: now(), last: now() }); }
  if (!P.list.some(a => a.id === P.cur)) P.cur = P.list[0].id;
  return P;
}
let PRO = null;
const pro = () => PRO || (PRO = readPro(), savePro(), PRO);
const savePro = () => store.set(PKEY, JSON.stringify(PRO));
const curId = () => pro().cur;
function touch(id) { const a = pro().list.find(x => x.id === id); if (a) { a.last = now(); savePro(); } }
const cleanName = (n, fb) => String(n || '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24) || fb;
export const accounts = () => pro().list.map(a => ({ ...a, cur: a.id === PRO.cur, ...accountSummary(a.id) }));
export const currentAccount = () => pro().list.find(a => a.id === PRO.cur);
export function useAccount(id) { if (!pro().list.some(a => a.id === id)) return loadLedger(); PRO.cur = id; touch(id); return loadLedger(); }
export function makeAccount(name) {
  const P = pro(), id = 'a' + now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  P.list.push({ id, name: cleanName(name, `Ledger ${P.list.length + 1}`), made: now(), last: now() }); P.cur = id; savePro();
  return loadLedger();
}
export function renameAccount(id, name) { const a = pro().list.find(x => x.id === id); if (a) { a.name = cleanName(name, a.name); savePro(); } }
// gone for good: its ledger and its place in the list. If it was the one in use, the next one is; if it was the last, a fresh one
export function deleteAccount(id) {
  const P = pro(); if (!P.list.some(a => a.id === id)) return loadLedger();
  store.del(LKEY(id)); P.list = P.list.filter(a => a.id !== id);
  if (!P.list.length) P.list.push({ id: 'a' + now().toString(36), name: 'Ledger 1', made: now(), last: now() });
  if (P.cur === id) P.cur = [...P.list].sort((a, b) => b.last - a.last)[0].id;
  savePro(); return loadLedger();
}
// what the list shows for an account, read from its ledger without making it the one in use
function accountSummary(id) {
  let L = null; try { L = JSON.parse(store.get(LKEY(id)) || 'null'); } catch {}
  const runs = Array.isArray(L?.runs) ? L.runs : [];
  const best = runs.reduce((m, r) => Math.max(m, r.result === 'taken' && r.memory !== 'ford' ? 99 : +r.day || 0), 0);
  return { runs: runs.length, pinned: runs.filter(r => r.result === 'taken' && r.memory !== 'ford').length, best,
    mems: new Set([...START, ...(Array.isArray(L?.recalled) ? L.recalled : []), ...(Array.isArray(L?.before) ? L.before.map(b => FROM_BEFORE[b]).filter(Boolean) : [])].filter(id => BY_ID[id])).size, before: Array.isArray(L?.before) ? L.before.length : 0,
    cont: L?.cont ? { day: L.cont.day, place: L.cont.place } : null, empty: !L || !runs.length && !(L.before || []).length && !L.cont };
}

// ------------------------------------------------------------------------------ a run left open
// At the start of each day the run is written down, so a run shut with "save and leave" (or a closed tab) can be
// taken up again at that day: the rooms as drawn, what he carries, his second winds and his health.
export function checkpoint(L, run, hp) {
  const room = run.rooms[run.i];
  L.cont = { v: 1, seed: run.seed, i: run.i, rooms: run.rooms, mem: [...run.mem], winds: run.winds, cost: run.cost, felled: run.felled, count: run.count, n: run.n,
    part: run.part, memory: run.memory, cloak: !!run.cloak, corin: run.corin ?? null, lamp: run.lamp ?? null, sat: run.sat ?? null, boots: run.boots ?? null,
    hp, secs: run.secs || 0, day: room?.day ?? 0, place: room ? (room.dayName || `${room.night ? 'Night' : 'Day'} ${dayWord(room.day)}`) : '' };
  saveLedger(L);
}
export function dropCheckpoint(L) { if (L.cont) { delete L.cont; saveLedger(L); } }
export function resumeRun(L) {
  const c = L.cont; if (!c || c.v !== 1 || !Array.isArray(c.rooms) || !(c.i >= 0 && c.i < c.rooms.length)) return null;
  const run = { seed: c.seed, r: rng((c.seed ^ (c.i * 7919)) >>> 0), rooms: c.rooms, i: c.i, mem: (c.mem || []).filter(id => BY_ID[id]), winds: c.winds | 0, cost: +c.cost || 0, felled: c.felled | 0, count: c.count | 0,
    started: 0, memory: c.memory || 'keep', part: c.part || 3, n: c.n || 1, secs: +c.secs || 0 };
  for (const k of ['corin', 'lamp', 'sat', 'boots']) if (c[k] != null) run[k] = c[k];
  if (c.cloak) run.cloak = true;
  return { run, hp: c.hp };
}

// ------------------------------------------------------------------------------ places and people
// Where a day can be fought. c: centre, r: the ground a man can stand on (rx, rz where it is not round),
// cam: bearing of the play camera, at: where Kael comes in, from: the sides the other House comes from
// (radians, 0 = +z), ally: where Violet stands when the House is with him.
export const ARENAS = {
  wood:   { name: 'The wood line', note: 'East of the camp, where the firewood is.', c: [24, 10.5], r: 7.4, cam: -2.5, at: [-5.4, -0.6], from: [1.1, 2.2, 0.2], ally: [-4.6, 1.6] },
  bank:   { name: 'The upstream bank', note: 'Opposite Teal’s island. The vent stack is the only one in the valley.', c: [-21, 5.5], r: 7, cam: 0.55, at: [5, 1.6], from: [-Math.PI * 0.6, -Math.PI * 0.95, -0.9], ally: [4.6, -0.6] },
  ribbon: { name: 'The white ribbon', note: 'The Assayers’ cache. A result must be earned.', c: [-8.5, 7.8], r: 5.8, cam: 0.2, at: [4.2, 1.2], from: [-Math.PI * 0.75, Math.PI * 0.95], ally: [4.4, -1.2] },
  meadow: { name: 'The river meadow', note: 'Between the camp and the water. Teal comes over the gravel.', c: [-5.5, 7.6], r: 5.3, rx: 8.8, rz: 5.3, cam: -0.12, at: [5.6, 1.2], from: [Math.PI * 0.98, -Math.PI * 0.62, Math.PI * 0.8], ally: [5.2, -1.3] },
  pairing: { name: 'The sealed room', note: 'They seal the ones nobody paid for in by twos.', c: [0, 90], r: 5.6, cam: -0.22, at: [-2, 0.6], from: [0] },
  camp:   { name: 'The camp', note: 'House Violet. The board stands at the edge of it.', c: [3, 9.5], r: 5.5, cam: -0.22, at: [-1.2, -1.6], from: [0] },
  ford:   { name: 'The Ford', note: 'Single combat for the crossing.', c: [0, -1], r: 0, cam: -0.22, at: [0.4, 3.6], from: [Math.PI] },
};
// more ground for the war days (ours): the gravel bar before it is fought for, Teal's own bank across it, and the
// clearing at the bend downstream on the far side
ARENAS.shallows = { name: 'The shallows', note: 'The gravel bar, ankle deep, before anybody has fought for the crossing.', c: [-1.5, -1.8], r: 5.4, rx: 6.4, rz: 4.6, cam: -0.22, at: [0.6, 3.2], from: [Math.PI, Math.PI * 0.62, -Math.PI * 0.62], ally: [-1.8, 3.0] };
ARENAS.farbank = { name: 'Teal’s bank', note: 'Across the ford, in front of their standards. Their ground.', c: [-1.2, -9.3], r: 3.2, rx: 7.4, rz: 3.2, cam: 0.08, at: [0.4, 2.3], from: [Math.PI, Math.PI * 0.6, -Math.PI * 0.6], ally: [-2.4, 2.0] };
ARENAS.bend = { name: 'The bend', note: 'Downstream on the far side, where the river turns.', c: [27, -11.5], r: 6.2, cam: 0.35, at: [-3.6, 3.4], from: [Math.PI * 0.9, -Math.PI * 0.6, Math.PI * 0.45], ally: [-4.2, 1.6] };
ARENAS.circle = { name: 'The circle', note: 'House Violet round the fire, standing. Teal at the edge of the light.', c: [1.4, 6.2], r: 3.8, cam: Math.PI - 0.25, at: [2.0, 0], from: [0] };
ARENAS.keep = { name: 'The keep', note: 'The last day. Her son holds it.', c: [0, -90], r: 0, cam: 0, at: [3.2, 0.3], from: [-Math.PI / 2] };
// Who House Teal sends. Forty on the roll, and most of them are heirs who were taught forms by a tutor:
// the rank and file go down to a few cuts. The ones to respect are few.
export const FOES = {
  c: { name: 'Cadet', hp: 24, poise: 10, speed: 3.7, dmg: 0.5, atk: 0.72, cool: 1.5 },
  // and three more out of the same ranks (OURS), told apart by how they stand and what they have on (char/kit.js; how they fight: ai.js, CadetAI)
  n: { name: 'Green cadet', hp: 20, poise: 8, speed: 3.9, dmg: 0.45, atk: 0.9, cool: 1.25, way: 'early', reach: -0.35, step: 0.45, scale: 0.97, kit: ['roll'] },     // swings before he is near enough, and falls over his own blow
  s: { name: 'Steady hand', hp: 34, poise: 20, speed: 3.6, dmg: 0.65, atk: 0.86, cool: 3.4, way: 'wait', kit: ['hat'] },                    // steps out of a cut and answers it. He will not start it
  f: { name: 'File leader', hp: 52, poise: 26, speed: 3.6, dmg: 0.7, atk: 0.8, cool: 1.9, way: 'lead', scale: 1.02, kit: ['pennon'] },      // stands off and sends the others in, by twos. Without him they lose heart
  l: { name: 'Lancer', hp: 30, poise: 14, speed: 3.3, dmg: 0.65, atk: 0.62, cool: 1.9, long: true, reach: 0.7, blade: 1.42, way: 'long', kit: ['lance'] },             // a lance in both hands, held out: thrusts from beyond a sword's reach
  p: { name: 'Picket', hp: 44, poise: 38, speed: 2.7, dmg: 0.95, atk: 0.62, cool: 2.3, guards: true, way: 'wall', scale: 1.06, kit: ['shield', 'helm'] },   // behind a shield: light cuts are turned until it is broken, and then he has not got one
  d: { name: 'Blade', hp: 120, poise: 46, speed: 3.9, dmg: 0.95, atk: 0.9, cool: 0.8, parry: 0.22, scale: 1.06, keen: 4, gilt: true, way: 'duel', kit: ['cape'] },   // a trained duellist among the cadets
};
// House Violet beside him. They hold a man each; they do not win the day for him.
export const ALLY = { name: 'Violet cadet', hp: 70, poise: 22, speed: 3.6, dmg: 0.35, atk: 0.72, cool: 1.8 };
// And who they are (OURS). House Violet has no patron and nobody lowers it anything: a tent pole with a knife tied on, a shield of crate
// boards, a blanket for a cloak. From the day of the Standard, when they had been over the river, some of it is Teal's, painted over.
export const ALLIES = {
  pole:  { hp: 66, cool: 1.6, atk: 0.74, dmg: 0.42, long: true, reach: 0.7, blade: 1.42, way: 'long', kit: ['tentpole', 'bind'], later: ['lance', 'bind'], after: 'leanPole', sits: 'sitKnee', faces: ['worry', 'strain'] },       // keeps them off at the length of it
  quick: { hp: 58, speed: 4.1, atk: 0.84, cool: 1.5, dmg: 0.32, way: 'quick', kit: ['wrap'], finish: true, after: 'spent', sits: 'sitHug', faces: ['stern', 'strain'] },                                                  // goes for whoever has just been staggered
  lid:   { hp: 84, poise: 46, speed: 3.4, atk: 0.74, cool: 1.8, guards: true, way: 'wall', kit: ['lid'], later: ['taken'], by: true, draws: 0.6, after: 'lowered', sits: 'sitBack', faces: ['stern', 'strain'] },         // keeps by him, takes on whoever is nearest him, and is hit instead
};
export const allyOf = (k, n, day) => { const o = { ...ALLY, ...ALLIES[n > 2 ? ['pole', 'quick', 'lid'][k % 3] : ['pole', 'lid'][k % 2]] }; if (day >= 26 && o.later) o.kit = o.later; return o; };
// What a day can be.
//  skirmish: a patrol met in the open. A dozen or so, a handful at a time.
//  battle:   the line. Teal in strength, and House Violet standing with him.
//  blade:    one of Teal's trained blades, with cadets about him.
export const TYPES = {
  skirmish: { name: 'A skirmish', word: 'a patrol', field: 4, group: 2, allies: 0, pressure: 1 },
  battle:   { name: 'The line', word: 'in strength', field: 7, group: 3, allies: 3, pressure: 2 },
  blade:    { name: 'A blade of Teal', word: 'a trained blade and his file', field: 4, group: 2, allies: 0, pressure: 1 },
};
const DAY_WORDS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty',
  'twenty-one', 'twenty-two', 'twenty-three', 'twenty-four', 'twenty-five', 'twenty-six', 'twenty-seven', 'twenty-eight', 'twenty-nine', 'thirty', 'thirty-one', 'thirty-two', 'thirty-three', 'thirty-four', 'thirty-five', 'thirty-six', 'thirty-seven', 'thirty-eight', 'thirty-nine', 'forty'];
export const dayWord = (d) => DAY_WORDS[d] || String(d);

function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickOf = (a, r) => a[Math.floor(r() * a.length)];

// Who stands in a day. `depth` runs 0..1 through the memory: later days are larger and better led.
// Most of any file is plain cadets; lancers are a sixth to a quarter of it, a picket or two comes late.
function roster(type, depth, r) {
  const n = (k) => Math.round(k);
  let total, lancers, pickets, blade = false;
  if (type === 'skirmish') { total = n(7 + depth * 5 + r() * 2); lancers = n(total * (0.12 + depth * 0.1)); pickets = depth > 0.35 ? 1 : 0; }
  else if (type === 'battle') { total = n(16 + depth * 8 + r() * 3); lancers = n(total * (0.15 + depth * 0.08)); pickets = depth > 0.7 ? 2 : depth > 0.3 ? 1 : 0; blade = depth > 0.55; }
  else { total = n(5 + depth * 3); lancers = depth > 0.5 ? 2 : 1; pickets = 0; blade = true; }
  const out = shuffle([...Array(lancers).fill('l'), ...Array(pickets).fill('p'), ...Array(Math.max(1, total - lancers - pickets - (blade ? 1 : 0))).fill('c')], r);
  if (out[0] !== 'c') { const k = out.indexOf('c'); [out[0], out[k]] = [out[k], out[0]]; }          // the first man in is a plain cadet
  // who the plain cadets are: the first days are full of boys who have never done it; later there are some who have, and somebody to tell them what to do.
  // (No new throw of the dice: a run in hand opens on the same days as before)
  const plain = out.map((t, i) => t === 'c' ? i : -1).filter(i => i > 0), m = plain.length, turn = (k, at) => { const i = plain[Math.min(m - 1, Math.floor(at * m))]; if (i !== undefined && out[i] === 'c') out[i] = k; };
  if (depth >= 0.25 && type !== 'blade') turn('f', type === 'battle' ? 0.12 : 0.3); if (type === 'battle' && depth > 0.7) turn('f', 0.7);
  for (let k = 0, g = Math.round(m * (0.42 - depth * 0.2)); k < g; k++) turn('n', (k + 0.45) / g);
  for (let k = 0, g = Math.min(5, Math.round(m * depth * 0.42)); k < g; k++) turn('s', (k + 0.8) / g);
  if (blade) out.splice(type === 'blade' ? Math.min(2, out.length) : out.length - 3, 0, 'd');       // a blade leads his own file; in the line he comes late
  return out;
}
const PLACES = { skirmish: ['wood', 'bank', 'ribbon', 'meadow', 'shallows', 'farbank', 'bend'], battle: ['meadow', 'wood', 'bank', 'farbank', 'bend', 'shallows'], blade: ['ribbon', 'bank', 'wood', 'shallows', 'bend', 'farbank'] };
// the hour (and weather) of a war day: early days lean to the morning, later ones to the end of the day and the weather
const TIMES = [['morning', 'noon', 'overcast', 'mist', 'golden', 'morning'], ['noon', 'overcast', 'golden', 'mist', 'rain', 'dusk', 'thunder'], ['golden', 'dusk', 'rain', 'thunder', 'overcast', 'noon', 'mist', 'thunder']];
export const HOUR_WORD = { dawn: 'at dawn', morning: 'in the morning', noon: 'at noon', overcast: 'under cloud', golden: 'late in the afternoon', mist: 'in the mist', rain: 'in the rain', thunder: 'under the storm', dusk: 'at dusk' };
function makeRoom(type, day, depth, r, reward, avoid) {
  const places = PLACES[type].filter(p => p !== avoid);
  return { kind: 'fight', type, arena: pickOf(places.length ? places : PLACES[type], r), day, time: depth < 0.1 && r() < 0.5 ? 'dawn' : pickOf(TIMES[Math.min(2, Math.floor(depth * 3))], r), roster: roster(type, depth, r), reward, ...TYPES[type] };
}

// The Assay from the start: the Pairing on the first night (where the forms are learned), the camp on day
// three, five days of the war for the river, the night before, and the Ford. The set pieces are the bosses.
// Each slot of the run is one room, or two to choose between (a door each, as the ledger shows them).
export function newRun(ledger, seed = (Math.random() * 2 ** 31) | 0, first = null, part = 1) {
  const r = rng(seed);
  // the back half: the five set pieces from day twenty-six to the last day, in order (see bosses.js), with the
  // nights between. A run walks straight on into it after the Ford; `part === 2` (dev only, ?at= and ?night=) opens on it.
  const backHalf = () => {
    const slots = PART2.map(id => { const B = BOSSES[id]; return B.battle
      ? { kind: 'fight', type: 'battle', set: id, arena: B.arena, day: B.day, time: B.time, roster: B.roster.split(''), reward: 'bread', ...TYPES.battle, field: B.field, group: B.group, allies: B.allies, pressure: B.pressure }
      : { kind: 'boss', set: id, arena: B.arena, day: B.day, night: !!B.night, time: B.time, dayName: B.dayName }; });
    // the nights between them: the dais before the Assayer, the cloak after him
    for (const id in NIGHT_BEFORE) { const k = slots.findIndex(q => q.set === id), nid = NIGHT_BEFORE[id], N = NIGHTS[nid]; if (k >= 0) slots.splice(k, 0, { kind: 'night', id: nid, arena: N.keep ? 'keep' : N.isle ? 'bank' : 'camp', day: N.day, night: true, time: 'night' }); }
    // day thirty-one, after the Assayer is down: the vent stack (see stackday.js). He flies from that afternoon
    { const k = slots.findIndex(q => q.set === 'assayer'); if (k >= 0) slots.splice(k + 1, 0, { kind: 'stack', id: 'stack', arena: 'foot', day: 31, time: 'overcast' }); }
    return slots;
  };
  if (part === 2) return { seed, r, rooms: backHalf(), i: -1, mem: [], winds: 2, cost: 0, felled: 0, count: 0, started: 0, memory: 'keep', part: 2, n: (ledger.runs[ledger.runs.length - 1]?.n || 0) + 1 };
  const days = shuffle([4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17], r).slice(0, 5).sort((a, b) => a - b);
  const R = (type, k, reward, avoid) => makeRoom(type, days[k], k / 4, r, reward, avoid);
  const fork = (k, a, b) => { const A = R(a[0], k, a[1]); return { doors: [A, R(b[0], k, b[1], A.arena)] }; };
  const flip = () => r() < 0.5;
  const slots = [
    { kind: 'pairing', arena: 'pairing', day: 1, night: true, time: 'night' },
    { kind: 'campday', arena: 'camp', day: 3, time: 'morning' },
    R('skirmish', 0, 'memory'),
    flip() ? fork(1, ['skirmish', 'memory'], ['battle', 'bread']) : fork(1, ['battle', 'memory'], ['skirmish', 'bread']),
    R('blade', 2, 'memory'),
    flip() ? fork(3, ['skirmish', 'bread'], ['battle', 'memory']) : fork(3, ['battle', 'bread'], ['blade', 'memory']),
    R('battle', 4, 'memory'),
    { kind: 'camp', arena: 'camp', day: 18, night: true, time: 'night' },
    { kind: 'ford', arena: 'ford', day: 19, time: 'ford' },   // canon: the Ford is fought late, under a violet sky
  ];
  if (first) slots.splice(0, 3, R(first.type, Math.max(0, Math.min(4, first.at ?? 0)), 'memory'));   // dev: open on a given kind of day
  slots.push(...backHalf());   // and on, past the Ford, to the last day
  return { seed, r, rooms: slots, i: -1, mem: [], winds: 1, cost: 0, felled: 0, count: 0, started: 0, memory: 'keep', part: 3, n: (ledger.runs[ledger.runs.length - 1]?.n || 0) + 1 };
}
export const roomTotal = (room) => (room.roster || []).length;

// Three memories he does not already carry, from those the ledger has recalled.
export function offer(run, ledger, n = 3) {
  const pool = ledger.recalled.filter(id => !run.mem.includes(id));
  return shuffle(pool, run.r).slice(0, n).map(id => BY_ID[id]);
}

// Close the run and write it down. Returns what the desk shows: the entry, lines earned, anything newly recalled.
export function closeRun(run, ledger, result, at, secs) {
  const cleared = Math.max(0, run.i + (result === 'taken' ? 1 : 0));
  const lines = cleared + (result === 'taken' ? 3 : 0);
  const at0 = run.rooms[Math.max(0, Math.min(run.i, run.rooms.length - 1))];
  const entry = { n: run.n, memory: run.memory, part: run.part || 1, result, at, day: (at0?.doors ? at0.doors[0] : at0)?.day ?? 0, cost: Math.round(run.cost), felled: run.felled, mem: [...run.mem], secs: Math.round(secs) };
  ledger.runs.push(entry); if (ledger.runs.length > 40) ledger.runs.shift();
  const before = Math.floor(ledger.lines / LINES_PER_RECALL);
  ledger.lines += lines;
  const recalled = [];
  for (let k = before; k < Math.floor(ledger.lines / LINES_PER_RECALL); k++) {
    const next = LATER.find(id => !ledger.recalled.includes(id));
    if (next) { ledger.recalled.push(next); recalled.push(BY_ID[next]); }
  }
  saveLedger(ledger);
  const toNext = LATER.some(id => !ledger.recalled.includes(id)) ? LINES_PER_RECALL - (ledger.lines % LINES_PER_RECALL) : 0;
  return { entry, lines, recalled, toNext };
}
// The Assay's calendar as the ledger lists it. Only day nineteen can be opened yet.
export const CALENDAR = [
  ['Night one', 'The Pairing', 'pairing'], ['Day three', 'The Camp', 'camp'], ['Days four to eighteen', 'The war for the river', 'war'], ['Day nineteen', 'The Ford', 'ford'], ['Night twenty-five', 'The Island', 'island'], ['Day twenty-six', 'The Standard', 'standard'],
  ['Night twenty-eight', 'The Lamp', 'lamp'], ['Day thirty-one', 'The Assayer', 'assayer'], ['Day forty', 'The Valley', 'valley'], ['The last day', 'The Keep', 'keep'], ['The last day', 'The Pinning', 'pinning'],
];
