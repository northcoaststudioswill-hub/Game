// Saves: three slots, and a save code to carry one between devices.
//
// Everything the game remembers lives in localStorage under 'unwritten.*' keys, written by many modules
// (the village's records, the journey, flags, sherds, stones and so on). Rather than teach each of them
// about slots, the Storage methods are wrapped once, here, before any of them run:
//
//  - Slot 1 keeps the plain keys, so saves from earlier builds are slot 1.
//  - Slot n > 1 keeps 'unwritten.s<n>.<rest>' for every 'unwritten.<rest>'.
//  - Settings, hints and the slot choice itself are shared by all slots.
//  - The sandbox keeps nothing: while it is on, game keys go to memory instead (settings still save).
//
// A save code is the slot's keys as JSON, deflated where the browser can, in base64url: 'UNW1.' (deflated)
// or 'UNW0.' (plain). Loading one replaces a slot and reloads the page.

const P = 'unwritten.';
const GLOBAL = new Set(['unwritten.config', 'unwritten.hints', 'unwritten.slot']);
export const SLOTS = 3;
const S = Storage.prototype, rawGet = S.getItem, rawSet = S.setItem, rawRm = S.removeItem;
const ls = () => { try { return window.localStorage; } catch (e) { return null; } };

const isGame = (k) => typeof k === 'string' && k.startsWith(P) && !GLOBAL.has(k);
const slotOf = (raw) => { const m = /^unwritten\.s(\d+)\./.exec(raw); return m ? +m[1] : 1; };
const toRaw = (k, slot) => (slot === 1 ? k : `${P}s${slot}.${k.slice(P.length)}`);
const fromRaw = (raw, slot) => (slot === 1 ? raw : P + raw.slice(`${P}s${slot}.`.length));

let current = 1, frozen = false;   // frozen: the current slot was just replaced or forgotten, and the page is about to reload
const mem = new Map();

/** Installs the slot and sandbox wrapping. Call once, before anything reads a save. */
export function installSaves() {
  const L = ls();
  try { current = Math.min(SLOTS, Math.max(1, +(L && rawGet.call(L, 'unwritten.slot')) || 1)); } catch (e) { current = 1; }
  const sb = () => !!window.__unwrittenSandbox;
  S.setItem = function (k, v) {
    if (this !== L || !isGame(k)) return rawSet.call(this, k, v);
    if (sb()) { mem.set(k, String(v)); return undefined; }
    if (frozen) return undefined;
    return rawSet.call(this, toRaw(k, current), v);
  };
  S.getItem = function (k) {
    if (this !== L || !isGame(k)) return rawGet.call(this, k);
    if (sb() && mem.has(k)) return mem.get(k);
    return rawGet.call(this, toRaw(k, current));
  };
  S.removeItem = function (k) {
    if (this !== L || !isGame(k)) return rawRm.call(this, k);
    if (sb()) { mem.delete(k); return undefined; }
    return rawRm.call(this, toRaw(k, current));
  };
}

export const currentSlot = () => current;

/** The raw keys that belong to a slot. */
function rawKeys(slot) {
  const L = ls(); if (!L) return [];
  const out = [];
  for (let i = 0; i < L.length; i++) {
    const raw = L.key(i);
    if (!raw || !raw.startsWith(P) || GLOBAL.has(raw)) continue;
    if (slotOf(raw) === slot) out.push(raw);
  }
  return out;
}

/** The slot's saved values, keyed by their plain 'unwritten.*' names. */
function slotData(slot) {
  const L = ls(), d = {};
  for (const raw of rawKeys(slot)) d[fromRaw(raw, slot)] = rawGet.call(L, raw);
  return d;
}

/** What a slot holds, for the Saves sheet. */
export function summary(slot) {
  const d = slotData(slot);
  if (!Object.keys(d).length) return null;
  const j = (k) => { try { return JSON.parse(d[k] || 'null'); } catch (e) { return null; } };
  const J = j('unwritten.journey') || {}, F = j('unwritten.flags') || {}, H = j('unwritten.hollowfolk.v1');
  const lore = H && H._lore;
  return {
    steps: (J.done || []).length, mins: Math.round((J.playT || 0) / 60),
    name: lore && lore.name ? (lore.deedName ? `${lore.name}, ${lore.deedName}` : lore.name) : '',
    ended: !!F.finale,
  };
}

/** Switch slot (the page reloads into it). */
export function useSlot(slot) {
  const L = ls(); if (!L) return;
  rawSet.call(L, 'unwritten.slot', String(slot));
  location.reload();
}

/** Forget everything in a slot. */
export function clearSlot(slot) {
  const L = ls(); if (!L) return;
  if (slot === current) frozen = true;
  for (const raw of rawKeys(slot)) rawRm.call(L, raw);
}

const b64u = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = (t) => { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((t.length + 3) % 4)); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
async function pipe(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }

/** A slot as a save code. */
export async function exportSlot(slot) {
  const json = new TextEncoder().encode(JSON.stringify({ v: 1, d: slotData(slot) }));
  if (typeof CompressionStream === 'function') {
    try { return 'UNW1.' + b64u(await pipe(json, new CompressionStream('deflate-raw'))); } catch (e) { /* fall through */ }
  }
  return 'UNW0.' + b64u(json);
}

/** Reads a save code; returns its data or throws with a message a player can read. */
export async function readCode(code) {
  const t = String(code || '').replace(/\s+/g, '');
  const m = /^UNW([01])\.([A-Za-z0-9_-]+)$/.exec(t);
  if (!m) throw new Error('That is not a save code. It should start with UNW.');
  let bytes = unb64u(m[2]);
  if (m[1] === '1') {
    if (typeof DecompressionStream !== 'function') throw new Error('This browser cannot open that code.');
    bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
  }
  const o = JSON.parse(new TextDecoder().decode(bytes));
  if (!o || o.v !== 1 || typeof o.d !== 'object') throw new Error('That code is from a different version.');
  for (const k of Object.keys(o.d)) if (!isGame(k) || typeof o.d[k] !== 'string') throw new Error('That code is damaged.');
  return o.d;
}

/** Replace a slot with a save code's data. */
export async function importSlot(slot, code) {
  const d = await readCode(code);
  clearSlot(slot);
  const L = ls();
  for (const [k, v] of Object.entries(d)) rawSet.call(L, toRaw(k, slot), v);
}
