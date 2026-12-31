/* window.SCN: how a test, a screenshot or a curious person drives the game. The same object comes back from tests/lib/boot.mjs in Node.
   Nothing here is used by the game itself. */
export function makeHooks(g) {
  const H = {
    game: g, ready: false, errors: g.errors, build: g.build,
    /* stop the real clock and run exactly this many seconds of game, then draw once */
    step(seconds = 1 / 60, draw = true) { g.loop.manual = true; g.loop.step(seconds, draw); return H.state(); },
    run() { g.loop.manual = false; },
    /* any file in content/checkpoints */
    goto(id) { g.flow.goto(id); H.step(1 / 60); return H.state(); },
    checkpoints: () => Object.keys(g.content.checkpoints || {}),
    rooms: () => g.roomNames || [],
    /* press a button: act('use'); hold one: act('attend', 2); push the stick: act('move', 1.5, 0, 1) is forward for a second and a half */
    act(name, seconds = 0, x = 0, y = 0) {
      const v = name === 'move' || name === 'look' ? [x, y] : 1; g.input.sim(name, v); g.loop.manual = true; g.loop.step(Math.max(seconds, 1 / 60), false); g.input.sim(name, Array.isArray(v) ? [0, 0] : 0); g.loop.step(1 / 60); return H.state();
    },
    /* walk to a place or a named mark, as a player would: with the stick. False if he could not get there */
    walk(to, limit = 20, near = 0.35) {
      const m = typeof to === 'string' ? g.world.mark(to) : { x: to[0], z: to[to.length - 1] }, b = g.player.body; g.loop.manual = true;
      for (let t = 0; t < limit; t += 1 / 60) { const dx = m.x - b.x, dz = m.z - b.z, d = Math.hypot(dx, dz); if (d < near) break; const a = Math.atan2(dx, dz) - g.player.view.yaw, k = Math.min(1, d); g.input.sim('move', [-Math.sin(a) * k, Math.cos(a) * k]); g.loop.step(1 / 60, false); }
      g.input.sim('move', [0, 0]); g.loop.step(1 / 60); return Math.hypot(m.x - b.x, m.z - b.z) < near * 1.5;
    },
    until(cond, limit = 30) { g.loop.manual = true; for (let t = 0; t < limit; t += 1 / 60) { if (typeof cond === 'function' ? cond(g) : g.rules.test(cond)) { g.loop.step(1 / 60); return true; } g.loop.step(1 / 60, false); } return false; },
    /* plain numbers and words, safe to print. Never what is true about the story: only what the player could know */
    state() {
      const b = g.player.body || {}, r = v => Math.round((v || 0) * 1000) / 1000;
      return { t: r(g.t), steps: g.loop.steps, layer: g.layers.now, mode: g.mode.now, paused: g.paused, tier: g.quality.tier, scale: r(g.quality.factor), rig: g.cam.id, device: g.input.device,
        player: { x: r(b.x), y: r(b.y), z: r(b.z), yaw: r(b.yaw), state: b.state, lit: r(b.lit) }, best: g.act.best ? g.act.best.id : null, flags: g.store.save().flags, cards: g.store.cards().slice(),
        lamps: g.world.lampState ? g.world.lampState() : {}, talk: g.talk.state ? g.talk.state() : null, minute: g.minute.state ? g.minute.state() : null, fight: g.fight.state ? g.fight.state() : null, quest: g.flow.state ? g.flow.state() : null, save: g.saves.last(), errors: g.errors.length };
    },
    /* for pictures: shot({ ui: false, grain: false, tier: 'high', scale: 1, cam: { at, look, fov }, silhouette: true }) */
    shot(o = {}) {
      g.loop.manual = true; if (o.tier) g.quality.set(o.tier); g.quality.auto = false; if (o.scale !== undefined) { g.quality.factor = o.scale; g.bus.emit('quality.scale', o.scale); }
      if (o.ui !== undefined && g.ui.hide) g.ui.hide(!o.ui); if (o.grain !== undefined) g.settings.v.grain = o.grain; if (o.silhouette !== undefined && g.people.all) for (const f of g.people.all()) f.silhouette(o.silhouette); if (o.cam) g.cam.shot(o.cam); g.loop.step(1 / 60); return H.state();
    },
    settings: g.settings, saves: g.saves,
    check: { reflection: () => g.render.checkReflection ? g.render.checkReflection() : { ok: false, why: 'the render department has no checkReflection()' } },
    stats: () => g.render.stats ? g.render.stats() : null
  };
  return H;
}
