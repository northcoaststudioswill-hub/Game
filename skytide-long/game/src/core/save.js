// Three people can play on one machine: three bells, three saves. The first keeps the key it has always had, so nobody loses anything (Dov)
const KEY = globalThis.__SAVEKEY || 'skytide-save-v1', WHO = globalThis.__SAVEKEY ? KEY + '-who' : 'skytide-who', key = n => n > 1 ? `${KEY}-${n}` : KEY, get = k => { try { return localStorage.getItem(k); } catch { return null; } }, parse = t => { try { return JSON.parse(t || '{}') || {}; } catch { return {}; } };
export const slotNow = () => { const n = +get(WHO); return n === 2 || n === 3 ? n : 1; };
// whatever lies there, the game must start: what has the wrong shape is left out, what is right stays (Ada). A text that cannot be read at all is laid aside under '-broken' before anything is written over it
const thing = v => !!v && typeof v === 'object' && !Array.isArray(v), num = (v, d = 0) => typeof v === 'number' && Number.isFinite(v) ? v : d;
export function mend(o) {
  const d = thing(o) ? { ...o } : {}; d.unlocked = Math.max(1, Math.min(5, Math.floor(num(d.unlocked, 1)))); d.settings = thing(d.settings) ? { ...d.settings } : {}; const L = thing(d.levels) ? d.levels : {}; d.levels = {};
  for (const [id, l] of Object.entries(L)) if (thing(l)) d.levels[id] = { ...l, pearls: num(l.pearls), pearlsTotal: num(l.pearlsTotal), relics: Array.isArray(l.relics) ? l.relics.map(Boolean) : [], time: num(l.time, 1e9), chain: num(l.chain) };
  for (const k of ['tide', 'peal', 'arrived', 'road', 'town']) if (k in d && !thing(d[k]) && !(k === 'arrived' && Array.isArray(d[k]))) delete d[k]; for (const k of ['keys', 'pad', 'learned']) if (k in d.settings && !thing(d.settings[k])) delete d.settings[k]; for (const k of ['volume', 'master', 'music', 'sfx', 'sensitivity', 'shake']) if (k in d.settings && typeof d.settings[k] !== 'number') delete d.settings[k]; return d;
}
// AN OLDER SAVE (before the second whole file). There the market door led to a terrace, or to a grey sketch, and both counted as done. Now the Scales are real: they are open and still to be done, and a post of the sketch is forgotten. All else stays
export function lift(d) { if (!thing(d.road) || (d.road.v || 0) >= 2) return d; if (d.road.at) { if (thing(d.town) && thing(d.town.done)) delete d.town.done.scales; if (thing(d.levels)) delete d.levels.scales; if (d.road.post?.id === 'scales') delete d.road.post; } d.road.v = 2; return d; }
// TWO WINDOWS, ONE GAME (Hana, after Ada #434). The older one used to write its older game over the newer. Now nobody writes over anything he has not read: what has been won in the other window is added first. Whatever can be won only grows, so both keep everything; where he stands is said by the window in which he plays.
//   born: which game this is. Whoever begins anew begins another one; a window that still holds the old one writes nothing any more and loads itself again as soon as somebody looks at it. Saves without the stamp are the same game
const both = (a, b) => { for (const k in b) if (!(k in a) || a[k] == null) a[k] = b[k]; return a; }, top = (a, b) => Math.max(num(a), num(b)), low = (a, b) => Math.min(num(a, 1e9), num(b, 1e9));
export function join(d, o, here) {   // into d, in place: half the game holds on to these objects. here: he is playing in this window
  d.unlocked = top(d.unlocked, o.unlocked); d.born ??= o.born; d.finish ??= o.finish;
  for (const [id, l] of Object.entries(o.levels || {})) { const m = d.levels[id]; if (!m) { d.levels[id] = l; continue; } both(m, l); m.done = !!(m.done || l.done); m.pearls = top(m.pearls, l.pearls); m.pearlsTotal = top(m.pearlsTotal, l.pearlsTotal); m.chain = top(m.chain, l.chain); m.time = low(m.time, l.time); m.relics = Array.from({ length: Math.max(m.relics?.length || 0, l.relics?.length || 0) }, (_, i) => !!(m.relics?.[i] || l.relics?.[i])); }
  if (thing(o.town)) { const t = d.town ??= {}; for (const k of ['done', 'found', 'of']) both(t[k] ??= {}, o.town[k] || {}); for (const [k, n] of Object.entries(o.town.met || {})) (t.met ??= {})[k] = top(t.met[k], n); }
  for (const k of ['tide', 'peal']) if (thing(o[k])) { const best = (a, b) => { for (const n in b) a[n] = thing(b[n]) ? best(thing(a[n]) ? a[n] : {}, b[n]) : typeof b[n] === 'number' ? (n === 'time' ? low : top)(a[n], b[n]) : a[n] || b[n]; return a; }; d[k] = best(thing(d[k]) ? d[k] : {}, o[k]); }
  if (o.arrived) d.arrived = both(thing(d.arrived) ? d.arrived : {}, thing(o.arrived) ? o.arrived : {});
  if (thing(o.road)) { const r = d.road ??= {}, w = o.road; if (here) { r.gift ||= w.gift; r.kept = both(thing(r.kept) ? r.kept : {}, thing(w.kept) ? w.kept : {}); both(r, { at: w.at, v: w.v }); } else { for (const k of ['town', 'post']) delete r[k]; Object.assign(r, w); } }
  both(d.settings, o.settings || {}); if (thing(o.settings?.learned)) both(d.settings.learned ??= {}, o.settings.learned); for (const k in o) if (!(k in d)) d[k] = o[k]; return d;
}
export function createSave() {
  const slot = slotNow(), text = get(key(slot)), d = lift(mend(parse(text))); if (text) try { JSON.parse(text); } catch { try { localStorage.setItem(key(slot) + '-broken', text); } catch { } }
  const data = Object.assign({ unlocked: 1, levels: {}, settings: {} }, d), birth = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7); let last = text, gone = false, heard = null, playing = () => true;
  // has somebody else written since? Then his part comes in first. false: over there another game has been begun
  const read = (here = playing()) => { if (gone) return false; const t = get(key(slot)); if (!t || t === last) return true; let o; try { o = lift(mend(JSON.parse(t))); } catch { return true; } if (o.born && data.born && o.born !== data.born) { gone = true; return false; } join(data, o, here); last = t; return true; };
  return {
    // kept: false as soon as this window can keep nothing (private, full, forbidden); ui/needs.js says so
    kept: (() => { try { const k = KEY + '-try'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true; } catch { return false; } })(),
    data, slot, get gone() { return gone; },
    write() { if (!read()) return; data.born ??= birth(); try { const t = JSON.stringify(data); localStorage.setItem(key(slot), t); last = t; this.kept = true; } catch { this.kept = false; } },
    // everything from the beginning: another game, and that one is written without asking
    anew() { for (const k of Object.keys(data)) if (k !== 'settings') delete data[k]; data.unlocked = 1; data.levels = {}; for (const k of ['seenPrologue', 'learned', 'sawBell', 'sawTide', 'sawBubble', 'sawGold']) delete data.settings[k]; data.born = birth(); gone = false; last = get(key(slot)); this.write(); },
    reset() { this.anew(); },
    // the other window has written, or this one is looked at again: f(true) = something new has come in, f(false) = over there another game was begun, this one is over.  here(): is he playing in this window?
    listen(here, f) { playing = here; heard = () => { const was = last, ok = read(); if (!ok) f(false); else if (last !== was) f(true); }; globalThis.addEventListener?.('storage', e => { if (e.key === key(slot) || e.key === null) heard(); }); globalThis.document?.addEventListener?.('visibilitychange', () => { if (!document.hidden) heard(); }); globalThis.addEventListener?.('focus', () => heard()); }, hear() { heard?.(); },
    peek: n => n === slot ? data : mend(parse(get(key(n)))),
    // somebody else sits down: his own bells, but the volume, the picture and the keys of this machine
    choose(n) { if (n === slot) return false; this.write(); try { if (!get(key(n))) { const s = { ...data.settings }; for (const k of ['seenPrologue', 'learned', 'sawBell', 'sawTide', 'assistHits', 'assistSpeed', 'assistNoFall', 'assistCatch', 'assistAim']) delete s[k]; localStorage.setItem(key(n), JSON.stringify({ unlocked: 1, levels: {}, settings: s })); } localStorage.setItem(WHO, String(n)); } catch { return false; } return true; },
  };
}
