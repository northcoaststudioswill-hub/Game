/* The event bus. Names are "department.thing" ("world.lamp", "talk.line"). Emitting makes no garbage:
   listeners live in arrays that are replaced, never edited, so a listener may remove itself while it runs. */
export function makeBus() {
  const map = new Map(), any = [];
  return {
    on(name, fn) { map.set(name, (map.get(name) || []).concat(fn)); return () => this.off(name, fn); },
    once(name, fn) { const off = this.on(name, (a, b, c) => { off(); fn(a, b, c); }); return off; },
    off(name, fn) { map.set(name, (map.get(name) || []).filter(f => f !== fn)); },
    /* up to three plain arguments. Do not build an object just to emit it on a hot path. */
    emit(name, a, b, c) {
      const l = map.get(name); if (l) for (let i = 0; i < l.length; i++) l[i](a, b, c);
      for (let i = 0; i < any.length; i++) any[i](name, a, b, c);
    },
    /* tests and the debug panel listen to everything */
    tap(fn) { any.push(fn); }
  };
}
