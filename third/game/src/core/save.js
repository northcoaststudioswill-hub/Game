const KEY = 'salt-save-v1';
export function createSave() {
  let d = {}; try { d = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { }
  const data = Object.assign({ settings: {}, run: null, best: {}, seen: {}, statues: [] }, d);
  return { data, write() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { } }, reset() { data.run = null; data.best = {}; data.seen = {}; this.write(); } };
}
