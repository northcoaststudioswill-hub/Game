const KEY = 'skytide-save-v1';
export function createSave() {
  let d = {};
  try { d = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { }
  const data = Object.assign({ unlocked: 1, levels: {}, settings: {} }, d);
  return { data, write() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { } }, reset() { data.unlocked = 1; data.levels = {}; this.write(); } };
}
