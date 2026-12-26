// Three people can play on one machine: three bells, three saves. The first keeps the key it has always had, so nobody loses anything (Dov)
const KEY = globalThis.__SAVEKEY || 'skytide-save-v1', WHO = globalThis.__SAVEKEY ? KEY + '-who' : 'skytide-who', key = n => n > 1 ? `${KEY}-${n}` : KEY, get = k => { try { return localStorage.getItem(k); } catch { return null; } }, parse = t => { try { return JSON.parse(t || '{}') || {}; } catch { return {}; } };
export const slotNow = () => { const n = +get(WHO); return n === 2 || n === 3 ? n : 1; };
export function createSave() {
  const slot = slotNow(), d = parse(get(key(slot)));
  const data = Object.assign({ unlocked: 1, levels: {}, settings: {} }, d);
  return {
    data, slot, write() { try { localStorage.setItem(key(slot), JSON.stringify(data)); } catch { } }, reset() { data.unlocked = 1; data.levels = {}; delete data.arrived; this.write(); },
    peek: n => n === slot ? data : { unlocked: 1, levels: {}, ...parse(get(key(n))) },
    // somebody else sits down: his own bells, but the volume, the picture and the keys of this machine
    choose(n) { if (n === slot) return false; this.write(); try { if (!get(key(n))) { const s = { ...data.settings }; for (const k of ['seenPrologue', 'learned', 'sawBell', 'sawTide', 'assistHits', 'assistSpeed', 'assistNoFall', 'assistCatch', 'assistAim']) delete s[k]; localStorage.setItem(key(n), JSON.stringify({ unlocked: 1, levels: {}, settings: s })); } localStorage.setItem(WHO, String(n)); } catch { return false; } return true; },
  };
}
