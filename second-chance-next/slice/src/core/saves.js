/* Saves. The rule: the game never says it saved unless it read the same words back.
   A save is one document: { v, n, build, label, parts: { store, rng, player, world, minute, flow, ... } }.
   Automatic saves go round a ring of six; "start" keeps the beginning of the night. If storage refuses (the page may be
   in a frame that forbids it) save() returns { ok: false, why } and emits "save.failed": the interface must say so and
   offer code(), a text the player can copy. */
export const SAVE_V = 1; const RING = 6, PRE = 'sc-next.';
const sum = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
/* old saves are brought up to date here, one numbered step at a time: UP[1] turns a version 1 save into version 2 */
const UP = {};
export function memoryStorage() { const m = new Map(); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); } }; }
export function browserStorage() { try { const s = window.localStorage; s.getItem(PRE); return s; } catch (e) { return null; } }
export function makeSaves(bus, storage, build) {
  const parts = new Map(); let n = 0, last = null;
  const why = e => /quota|full/i.test(e && (e.name + e.message)) ? 'full' : 'blocked';
  const raw = {
    write(key, text) {
      if (!storage) return { ok: false, why: 'blocked' };
      const packed = sum(text) + '|' + text;
      try { storage.setItem(PRE + key, packed); } catch (e) { return { ok: false, why: why(e) }; }
      try { if (storage.getItem(PRE + key) !== packed) return { ok: false, why: 'mismatch' }; } catch (e) { return { ok: false, why: why(e) }; }
      return { ok: true };
    },
    read(key) {
      if (!storage) return null; let s; try { s = storage.getItem(PRE + key); } catch (e) { return null; } if (!s) return null;
      const i = s.indexOf('|'), t = s.slice(i + 1); return i > 0 && sum(t) === s.slice(0, i) ? t : null;       // a damaged save is no save
    }
  };
  const open = text => { try { const d = JSON.parse(text); if (!d || !d.parts || d.v > SAVE_V) return null; while (d.v < SAVE_V) { UP[d.v](d); d.v++; } return d; } catch (e) { return null; } };
  const S = {
    raw, last: () => last,
    /* a department with something to remember: part('world', { save(): plain object, load(object), reset() }) */
    part(name, p) { parts.set(name, p); },
    reset() { for (const p of parts.values()) p.reset(); },
    doc(label) { const o = {}; for (const [k, p] of parts) o[k] = p.save(); return { v: SAVE_V, n: ++n, build, label, parts: o }; },
    /* "auto" goes to the next place in the ring; any other name is kept until written again */
    save(label, slot = 'auto') {
      const d = S.doc(label), key = slot === 'auto' ? 'auto.' + (d.n % RING) : slot, r = raw.write(key, JSON.stringify(d));
      last = { ok: r.ok, why: r.why, slot: key, label }; bus.emit(r.ok ? 'save.ok' : 'save.failed', last); return last;
    },
    list() { const out = []; for (const k of ['start', ...Array.from({ length: RING }, (_, i) => 'auto.' + i)]) { const t = raw.read(k), d = t && open(t); if (d) { out.push({ slot: k, n: d.n, label: d.label, build: d.build }); n = Math.max(n, d.n); } } return out.sort((a, b) => b.n - a.n); },
    read(slot) { const t = raw.read(slot); return t ? open(t) : null; },
    latest() { const l = S.list(); return l.length ? S.read(l[0].slot) : null; },
    /* put the game into the state of a document. The caller (flow) handles layers, music and the picture */
    apply(d) { for (const [k, p] of parts) { p.reset(); if (d.parts[k] !== undefined) p.load(d.parts[k]); } n = Math.max(n, d.n); bus.emit('save.loaded', d.label); },
    code(label) { const t = JSON.stringify(S.doc(label)); return 'SC1-' + sum(t) + '-' + btoa(unescape(encodeURIComponent(t))); },
    fromCode(c) { const m = /^\s*SC1-(\w+)-([\w+/=\s]+)$/.exec(c || ''); if (!m) return null; try { const t = decodeURIComponent(escape(atob(m[2].replace(/\s/g, '')))); return sum(t) === m[1] ? open(t) : null; } catch (e) { return null; } }
  };
  return S;
}
