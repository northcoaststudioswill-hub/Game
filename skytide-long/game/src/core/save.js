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
export function createSave() {
  const slot = slotNow(), text = get(key(slot)), d = mend(parse(text)); if (text) try { JSON.parse(text); } catch { try { localStorage.setItem(key(slot) + '-broken', text); } catch { } }
  const data = Object.assign({ unlocked: 1, levels: {}, settings: {} }, d);
  return {
    // kept: false as soon as this window can keep nothing (private, full, forbidden); ui/needs.js says so
    kept: (() => { try { const k = KEY + '-try'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true; } catch { return false; } })(),
    data, slot, write() { try { localStorage.setItem(key(slot), JSON.stringify(data)); this.kept = true; } catch { this.kept = false; } }, reset() { data.unlocked = 1; data.levels = {}; delete data.arrived; delete data.road; delete data.town; this.write(); },
    peek: n => n === slot ? data : mend(parse(get(key(n)))),
    // somebody else sits down: his own bells, but the volume, the picture and the keys of this machine
    choose(n) { if (n === slot) return false; this.write(); try { if (!get(key(n))) { const s = { ...data.settings }; for (const k of ['seenPrologue', 'learned', 'sawBell', 'sawTide', 'assistHits', 'assistSpeed', 'assistNoFall', 'assistCatch', 'assistAim']) delete s[k]; localStorage.setItem(key(n), JSON.stringify({ unlocked: 1, levels: {}, settings: s })); } localStorage.setItem(WHO, String(n)); } catch { return false; } return true; },
  };
}
