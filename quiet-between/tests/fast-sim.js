// Fast simulation for the test scripts: page.addInitScript this file, then once a chapter is loaded call QBSIM.takeOver().
// Until then the page runs as normal. After it, the page's clock is ours: performance.now, Date.now, setTimeout,
// setInterval and requestAnimationFrame all read a virtual clock that QBSIM.run() steps 1/60 s at a time, as fast as the
// machine can go, with drawing switched off (matrices are still updated, because ragdolls and hands read them).
// Nothing in the game is changed: it sees exactly the 60 frames a second a fast phone or desktop would give it.
(() => {
  const RAF = window.requestAnimationFrame.bind(window), ST = window.setTimeout.bind(window), CT = window.clearTimeout.bind(window), SI = window.setInterval.bind(window), CI = window.clearInterval.bind(window);
  const PN = performance.now.bind(performance), DN = Date.now.bind(Date);
  let on = false, V = 0, D0 = 0, V0 = 0, id = 1e6, frames = [], timers = [];
  const late = new Map(); // timers set before the take-over, moved across with whatever time they had left
  const asked = new Set(); // frames asked for before the take-over and not drawn yet. They have to come across too: run() never lets go of the page, so the browser can't deliver them, and the game stands still
  window.requestAnimationFrame = f => { if (on) { frames.push(f); return ++id; } const a = { f }; asked.add(a); return RAF(t => { if (asked.delete(a)) f(t); }); };
  window.setTimeout = (f, ms = 0, ...a) => { if (typeof f !== 'function') return ST(f, ms); const go = () => f(...a); if (on) { timers.push({ id: ++id, at: V + (+ms || 0), f: go }); return id; }
    const h = ST(() => { late.delete(h); go(); }, ms); late.set(h, { at: PN() + (+ms || 0), f: go }); return h; };
  window.clearTimeout = h => { const i = timers.findIndex(t => t.id === h); if (i >= 0) timers.splice(i, 1); else { late.delete(h); CT(h); } };
  window.setInterval = (f, ms = 0, ...a) => { if (!on) return SI(f, ms, ...a); timers.push({ id: ++id, at: V + ms, f: () => f(...a), every: Math.max(1, ms) }); return id; };
  window.clearInterval = h => { const i = timers.findIndex(t => t.id === h); if (i >= 0) timers.splice(i, 1); else CI(h); };
  performance.now = () => on ? V : PN(); Date.now = () => on ? D0 + (V - V0) : DN();
  window.QBSIM = {
    seed: null,
    takeOver(seed) { if (on) return; V = V0 = PN(); D0 = DN(); on = true;
      for (const [h, t] of late) { CT(h); timers.push({ id: h, at: Math.max(V, t.at), f: t.f }); } late.clear();
      for (const a of asked) frames.push(a.f); asked.clear();
      if (seed !== undefined && seed !== null) { let a = seed >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
      const r = QB.renderer; this.draw = r.render.bind(r); r.render = (s, c) => { s.updateMatrixWorld(); if (c && !c.parent) c.updateMatrixWorld(); }; },
    step(ms = 1000 / 60) { V += ms;
      for (let n = 0; n < 200; n++) { let b = null; for (const t of timers) if (t.at <= V && (!b || t.at < b.at)) b = t; if (!b) break; if (b.every) b.at += b.every; else timers.splice(timers.indexOf(b), 1); b.f(); }
      const F = frames; frames = []; for (const f of F) f(V); },
    // step `each` (called before every frame) for up to `wall` ms of real time or until it returns true
    run(each, wall = 1500) { const t = PN(); let n = 0; while (PN() - t < wall) { if (each && each()) break; this.step(); n++; } return n; },
    frame() { if (this.draw) { const r = QB.renderer, k = r.render; r.render = this.draw; try { this.step(); } finally { r.render = k; } } }, // one frame, drawn, for a picture
    real: PN };
})();
