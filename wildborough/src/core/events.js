// Tiny pub/sub bus. Systems talk through events so new content never needs to edit old systems.
const subs = new Map();
export const bus = {
  on(type, fn) { if (!subs.has(type)) subs.set(type, new Set()); subs.get(type).add(fn); return () => subs.get(type).delete(fn); },
  emit(type, data) { const s = subs.get(type); if (s) for (const fn of [...s]) fn(data); const a = subs.get('*'); if (a) for (const fn of a) fn(type, data); },
};
