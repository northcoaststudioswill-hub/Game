// Where everything you have done is kept. Three places for a whole game, a copy of each from before in case one goes bad, a line of text
// that is a save, and somewhere in memory for when a browser will not keep anything at all. No DOM: test/ship.mjs runs it in node.
//
//   KEY         the first place, which is where the game has always been kept   KEY.2 KEY.3  the others
//   ….bak       how it was when it last opened properly, or you last came home  ….old  the same, from about a day before that
//   ….bad       what was there, if it could not be read. Nothing is ever thrown away without being put somewhere
//   KEY.slot    which place is being played                                     KEY.open  which window is playing it
//   BOOK(.2 .3) fights that were written down, and pictures (ringside.js). They are big, so they live by themselves
export const KEY = 'eat-the-swordmasters.v1',
  BOOK = 'eat-the-swordmasters.book',
  SLOTS = 3;
const obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : null),
  parse = (s) => {
    try {
      return obj(JSON.parse(s));
    } catch (e) {
      return null;
    }
  },
  DAY = 72e6; // twenty hours: yesterday, near enough
export const keyOf = (n) => (n ? `${KEY}.${n + 1}` : KEY);
export const bookOf = (n) => (n ? `${BOOK}.${n + 1}` : BOOK);

// ------------------------------------------------------------ a save as text
// EATS1Z.<letters>.<eight>.   Z: squeezed, J: not (a browser that cannot squeeze). The last eight say whether all of it arrived
const hash = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0');
};
const to64 = (b) => {
    let s = '';
    for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
  from64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const through = async (b, T, how) =>
  new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new T(how))).arrayBuffer());
export async function toText(o) {
  const b = new TextEncoder().encode(JSON.stringify(o));
  let z = null;
  if (typeof CompressionStream !== 'undefined') z = await through(b, CompressionStream, 'deflate-raw').catch(() => null);
  const s = to64(z || b);
  return `EATS1${z ? 'Z' : 'J'}.${s}.${hash(s)}.`;
}
// forgives everything a chat window does to a long word: line breaks, spaces, quotes, whatever was written round it
export async function fromText(t) {
  const s = String(t || '').replace(/[\s\u200b-\u200d\ufeff>]+/g, ''),
    m = /EATS1([ZJ])\.([\w-]*)(?:\.([0-9a-f]{8})\.?)?/.exec(s);
  if (!m) {
    // somebody may have brought the bare thing
    const raw = parse(String(t || ''));
    if (raw && (raw.save || raw.led || raw.run || raw.tutDone || raw.opt)) return raw.save ? raw : { save: raw };
    return { err: String(t || '').trim() ? 'odd' : 'none' };
  }
  if (!m[3]) return { err: 'short' };
  if (hash(m[2]) !== m[3]) return { err: 'bent' };
  try {
    let b = from64(m[2]);
    if (m[1] === 'Z') {
      if (typeof DecompressionStream === 'undefined') return { err: 'old' };
      b = await through(b, DecompressionStream, 'deflate-raw');
    }
    const o = parse(new TextDecoder().decode(b));
    return o && obj(o.save) ? o : { err: 'odd' };
  } catch (e) {
    return { err: 'bent' };
  }
}
export const WHY = {
  none: 'There is nothing in the box yet.',
  odd: 'That is not one of ours. It should start with EATS1.',
  short: 'The end of it is missing. It should finish with a full stop. Some things cut long messages short.',
  bent: 'Something changed on the way. One wrong letter is enough. Copy it again.',
  old: 'This browser is too old to open it. A newer one can.',
};

// ------------------------------------------------------------ what is in a save, in a few words. s: the whole object
export function gist(s) {
  if (!s || !(s.led || s.run || s.tutDone)) return null;
  const L = obj(s.led) || {},
    d = obj(L.deeds) || {},
    m = Object.values(obj(L.m) || {}).filter(obj),
    n = (v) => (Number.isFinite(v) ? v : 0),
    r = obj(s.run),
    me = obj(L.ship) || {};
  return {
    hunts: Math.max(n(d.hunt), n((obj(s.shore) || {}).hunts)) + (r ? 1 : 0),
    ends: Object.keys(obj(s.ends) || {}).length,
    ate: m.reduce((a, q) => a + n(q.ate), 0),
    spared: m.reduce((a, q) => a + n(q.spared), 0),
    marks: Object.keys(obj(me.marks) || {}).length,
    t: n(me.t),
    at: n(me.at),
    blade: typeof L.blade === 'string' ? L.blade : 'drowned',
    floor: Math.max(n(d.floor), r ? n(r.floor) + 1 : 0),
    run: r ? { floor: n(r.floor), road: !!r.road, deaths: n(r.deaths) } : null,
    taught: !!s.tutDone,
  };
}

// ------------------------------------------------------------ the cupboard itself
export class Saves {
  // ls: () => localStorage, which may throw just for being asked. now: () => ms. id: this window's own name
  constructor({ ls, now = () => Date.now(), id = Math.random().toString(36).slice(2) }) {
    Object.assign(this, { ls, now, id, mem: {}, full: false, lost: false, note: null, slot: 0 });
    this.ok = this.works();
    const n = parseInt(this.raw(KEY + '.slot'), 10);
    this.slot = n >= 0 && n < SLOTS ? n : 0;
    this.store = { get: () => this.get(), set: (p) => this.set(p) };
  }
  works() {
    try {
      const L = this.ls();
      L.setItem(KEY + '.try', '1');
      const v = L.getItem(KEY + '.try') === '1';
      L.removeItem(KEY + '.try');
      return v;
    } catch (e) {
      // no room at all is not the same as not allowed: what is there can still be read
      return !!(e && /quota/i.test(e.name + e.message)) && ((this.full = true), true);
    }
  }
  get key() {
    return keyOf(this.slot);
  }
  get book() {
    return bookOf(this.slot);
  }
  raw(k) {
    if (Object.hasOwn(this.mem, k)) return this.mem[k];
    try {
      return this.ls().getItem(k);
    } catch (e) {
      return null;
    }
  }
  // true if it will still be there tomorrow
  put(k, s) {
    const go = () => {
      const L = this.ls();
      s == null ? L.removeItem(k) : L.setItem(k, s);
      delete this.mem[k];
    };
    try {
      go();
      if (k === this.key) this.full = false;
      return true;
    } catch (e) {
      if (this.ok && s != null && this.room())
        try {
          go();
          return true;
        } catch (_) {}
      this.mem[k] = s; // it lasts as long as the page does, and that is something
      this.full = true;
      return false;
    }
  }
  // make some: what nobody asked to keep goes first. Never a picture, never a fight somebody kept, never a save
  room() {
    let any = false;
    const drop = (k) => {
      try {
        if (this.ls().getItem(k) != null) (this.ls().removeItem(k), (any = true));
      } catch (e) {}
    };
    for (let n = 0; n < SLOTS; n++) {
      drop(keyOf(n) + '.old');
      if (n !== this.slot) drop(keyOf(n) + '.bad');
      const b = parse(this.raw(bookOf(n)));
      if (b && Array.isArray(b.recent) && b.recent.length)
        try {
          this.ls().setItem(bookOf(n), JSON.stringify({ ...b, recent: [] }));
          any = true;
        } catch (e) {}
    }
    return any;
  }
  // ---- the one being played
  get() {
    return parse(this.raw(this.key)) || {};
  }
  set(p) {
    if (this.lost) return false; // another window has it now, and it is further on than this one
    return this.put(this.key, JSON.stringify({ ...this.get(), ...p }));
  }
  read(n) {
    return parse(this.raw(keyOf(n)));
  }
  gist(n) {
    return gist(this.read(n));
  }
  // what is there from before. which: 'bak' | 'old'. { at, s }
  before(n, which = 'bak') {
    const b = parse(this.raw(`${keyOf(n)}.${which}`));
    return b && obj(b.s) ? { at: b.at || 0, s: b.s, gone: b.gone ? 1 : 0, which } : null;
  }
  // the one worth going back to: something that was moved out of the way, or else from a while ago and not the same
  back(n) {
    const now = JSON.stringify(this.read(n));
    return (
      ['bak', 'old']
        .map((w) => this.before(n, w))
        .find(
          (b) => b && gist(b.s) && JSON.stringify(b.s) !== now && (b.gone || !gist(this.read(n)) || this.now() - b.at > 6e5),
        ) || null
    );
  }
  backup(n = this.slot) {
    const s = this.read(n);
    if (!gist(s) || this.lost) return false;
    const k = keyOf(n),
      b = this.before(n);
    // one from yesterday, or one that something else was put on top of, is worth keeping a while longer
    if (b && (b.gone || this.now() - b.at > DAY)) this.put(k + '.old', JSON.stringify({ at: b.at, s: b.s, gone: b.gone }));
    return this.put(k + '.bak', JSON.stringify({ at: this.now(), s }));
  }
  // open whatever is in the place being played, before anything else looks at it. Leaves a note if something was wrong
  open() {
    const k = this.key,
      r = this.raw(k);
    this.note = null;
    if (r != null && r !== '' && !parse(r)) {
      this.put(k + '.bad', r);
      const b = this.before(this.slot) || this.before(this.slot, 'old');
      this.note = b ? { k: 'mended', at: b.at } : { k: 'lost' };
      this.put(k, JSON.stringify(b ? b.s : {}));
    } else this.backup();
    this.claim();
    return this.note;
  }
  // go back to the copy from before. What was there is put where the copy was, so it can be undone
  restore(n = this.slot, which = 'bak') {
    const b = this.before(n, which),
      s = this.read(n);
    if (!b) return false;
    this.put(keyOf(n), JSON.stringify(b.s));
    s ? this.put(`${keyOf(n)}.${which}`, JSON.stringify({ at: this.now(), s })) : this.put(`${keyOf(n)}.${which}`, null);
    return true;
  }
  // play another one. Somewhere empty starts with the options you already have
  choose(n) {
    const opt = this.get().opt;
    this.backup();
    this.slot = n;
    this.lost = false;
    this.put(KEY + '.slot', String(n));
    if (!this.read(n) && opt) this.put(keyOf(n), JSON.stringify({ opt }));
    this.claim();
  }
  // empty a place. It goes where the copy was, until something else is copied there
  clear(n) {
    const s = this.read(n);
    if (gist(s)) this.put(keyOf(n) + '.bak', JSON.stringify({ at: this.now(), s, gone: 1 }));
    const opt = n === this.slot && s && s.opt;
    this.put(keyOf(n), opt ? JSON.stringify({ opt }) : null);
  }
  // ---- in and out
  // fights you kept go too. Pictures do not: one of them is bigger than everything else put together
  pack(n = this.slot) {
    const b = parse(this.raw(bookOf(n))) || {},
      L = (a) => (Array.isArray(a) ? a.filter((f) => f && typeof f.code === 'string') : []),
      o = { v: 1, at: this.now(), save: this.read(n) || {} };
    if (L(b.fights).length || obj(b.best)) o.book = { fights: L(b.fights), best: obj(b.best) || {} };
    return o;
  }
  text(n) {
    return toText(this.pack(n));
  }
  // o: what fromText gave. The options here stay as they are, because they belong to this machine
  bring(n, o) {
    const was = this.read(n);
    if (gist(was)) this.put(keyOf(n) + '.bak', JSON.stringify({ at: this.now(), s: was, gone: 1 }));
    const opt = (was && was.opt) || this.get().opt || o.save.opt,
      ok = this.put(keyOf(n), JSON.stringify({ ...o.save, ...(opt ? { opt } : {}) }));
    if (o.book) {
      const b = parse(this.raw(bookOf(n))) || {};
      this.put(bookOf(n), JSON.stringify({ ...b, recent: b.recent || [], pics: b.pics || [], ...o.book }));
    }
    return ok;
  }
  // ---- two windows at once. The newest has it, and the older one stops writing
  claim() {
    this.lost = false;
    this.put(KEY + '.open', `${this.slot}:${this.id}`);
  }
  // look, and say whether it has only now been taken away
  taken() {
    if (this.lost || !this.ok) return false;
    let v = null;
    try {
      v = this.ls().getItem(KEY + '.open');
    } catch (e) {}
    if (!v) return false;
    const [n, id] = v.split(':');
    return +n === this.slot && id !== this.id && (this.lost = true);
  }
}
