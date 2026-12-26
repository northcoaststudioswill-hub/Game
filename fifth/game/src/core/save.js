const KEY = 'deadstick-save-v1';
export function createSave() {
  let d = {}; try { d = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { }
  const data = Object.assign({ settings: {}, best: {}, seen: {}, line: [], day: 1 }, d);
  return { data, write() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { } }, reset() { data.best = {}; data.seen = {}; this.write(); } };
}
