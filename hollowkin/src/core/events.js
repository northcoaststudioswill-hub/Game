// Minimal event bus. The simulation emits; render/UI/audio listen. Sim never imports render code.
export class Emitter {
  constructor() { this.handlers = new Map(); }
  on(type, fn) { if (!this.handlers.has(type)) this.handlers.set(type, new Set()); this.handlers.get(type).add(fn); return () => this.off(type, fn); }
  off(type, fn) { this.handlers.get(type)?.delete(fn); }
  emit(type, data) {
    const hs = this.handlers.get(type); if (hs) for (const h of hs) h(data);
    const all = this.handlers.get('*'); if (all) for (const h of all) h(type, data);
  }
  clear() { this.handlers.clear(); }
}
