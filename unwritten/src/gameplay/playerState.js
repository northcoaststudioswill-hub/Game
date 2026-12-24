// Player state: the light RPG foundation. Nothing here is a finished system —
// these are the extension points the full game will grow from:
//   health, attributes, memory abilities, anatomical modifications (equipment),
//   progression flags, encounters and narrative choices.

export class PlayerState {
  constructor() {
    this.attributes = { cohesion: 5, resonance: 5, recall: 5 };      // body, energy, memory
    this.health = { current: 100, max: 100 }; this.harm = 1;         // harm: how much of a blow reaches him (Settings, Combat)
    this.anatomy = { rightArm: 'base', leftArm: 'base', core: 'base' }; // equipment = how the body is built
    this.abilities = new Map();                                        // id -> { id, name, duration, remaining, active, onStart, onEnd }
    this.progress = { memories: [], flags: {}, strataVisited: ['first-stratum'] };
    try { Object.assign(this.progress.flags, JSON.parse(localStorage.getItem('unwritten.flags') || '{}')); } catch (e) { /* none saved */ }
    try { for (const m of JSON.parse(localStorage.getItem('unwritten.memories') || '[]')) this.progress.memories.push(m); } catch (e) { /* none saved */ }
    this.choices = [];                                                 // narrative decisions, in order
    this.listeners = new Map();
  }

  on(type, fn) { if (!this.listeners.has(type)) this.listeners.set(type, []); this.listeners.get(type).push(fn); return this; }
  emit(type, data) { for (const fn of this.listeners.get(type) || []) fn(data); }

  // ---- health
  damage(n, source = null) { n *= this.harm; this.health.current = Math.max(0, this.health.current - n); this.emit('health', { delta: -n, source }); if (this.health.current === 0) this.emit('collapse', { source }); }
  heal(n) { this.health.current = Math.min(this.health.max, this.health.current + n); this.emit('health', { delta: n }); }

  // ---- memory abilities (timed or permanent)
  grantAbility(def) { this.abilities.set(def.id, { remaining: 0, active: false, ...def }); this.emit('ability-granted', def); }
  activate(id) {
    const a = this.abilities.get(id); if (!a) return false;
    const fresh = !a.active;
    a.active = true; a.remaining = a.duration ?? Infinity;
    if (fresh && a.onStart) a.onStart();
    this.emit('ability', { id, active: true });
    return true;
  }
  deactivate(id) {
    const a = this.abilities.get(id); if (!a || !a.active) return;
    a.active = false; a.remaining = 0; if (a.onEnd) a.onEnd();
    this.emit('ability', { id, active: false });
  }
  isActive(id) { const a = this.abilities.get(id); return !!(a && a.active); }

  // ---- anatomical modification slots
  setAnatomy(slot, config) { this.anatomy[slot] = config; this.emit('anatomy', { slot, config }); }

  // ---- progression and narrative
  remember(id, data = {}) { if (!this.progress.memories.includes(id)) { this.progress.memories.push(id); try { localStorage.setItem('unwritten.memories', JSON.stringify(this.progress.memories)); } catch (e) { /* */ } this.emit('memory', { id, ...data }); } }
  setFlag(k, v = true) { this.progress.flags[k] = v; try { localStorage.setItem('unwritten.flags', JSON.stringify(this.progress.flags)); } catch (e) { /* storage unavailable */ } }
  choose(id, option) { this.choices.push({ id, option }); this.emit('choice', { id, option }); }

  update(dt) {
    for (const a of this.abilities.values()) {
      if (!a.active || a.remaining === Infinity) continue;
      a.remaining -= dt;
      if (a.remaining <= 0) this.deactivate(a.id);
    }
  }

  serialize() { return { attributes: this.attributes, health: this.health, anatomy: this.anatomy, progress: this.progress, choices: this.choices }; }
}
