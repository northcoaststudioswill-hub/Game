// Nothing is made over again on the way (src/render/lamps.js, warm.js): the scene has the same real lights everywhere, a lamp near him has
// one of them, and with everything warmed, coming to the stair, the arena, Ahn-Meru and the pits makes next to no new shader.
// And the picture's size: down when frames are slow, back up when they are not (a 60 Hz screen's 16.7 ms is not slow).
export default async ({ ev, assert }) => {
  const r = await ev(() => {
    window.requestAnimationFrame = () => 0; const g = __game, R = g.renderer, o = { lights: [], made: [] }; g.enterSandbox(); g.sandboxDo('sb-time', 0.9); g.simulate(0.3, {}); g.render();
    for (let i = 0; i < 6000 && !g.warm.idle; i++) g.warm.step(5); o.idle = g.warm.idle; const count = () => { let n = 0; g.scene.traverseVisible((l) => { if (l.isPointLight) n++; }); return n; };
    for (const [x, z] of [[12, 26], [140, 5], [185, 5], [240, -12], [290, 44], [404, 28]]) { const n = R.info.programs.length; g.teleportTo(x, z, 0); for (let i = 0; i < 4; i++) { g.simulate(1 / 60, {}, 1 / 60); g.cam.yaw = i * 1.6; g.render(); } o.made.push(R.info.programs.length - n); o.lights.push(count()); }
    g.teleportTo(12, 26, 0); g.simulate(0.2, {}); for (let i = 0; i < 40; i++) g.lamps.update(1 / 60, g.controller.pos); const H = g.hearths[0]; o.fire = [H.intensity, ...g.lamps.slots.filter((s) => s.of === H).map((s) => s.l.intensity)];
    const run = (ms, s) => { g._sim = true; g.frameMs = ms; for (let t = 0; t < s; t += ms / 1000) g.measure(ms); return +g.resScale.toFixed(2); }; g.config.render.adaptive = true; g.setEase(0); g.resScale = 1; g.topScale = 1;
    o.size = [run(16.7, 3), run(28, 5), run(16.7, 100)]; run(60, 20); o.ease = g.ease; g.render(); g.render(); g.config.render.adaptive = false; run(16.7, 1); o.back = [g.resScale, g.ease]; g.config.render.adaptive = true; return o;
  });
  assert(r.idle, 'everything is warmed: ' + JSON.stringify(r)); assert(new Set(r.lights).size === 1, 'the same lights everywhere: ' + JSON.stringify(r));
  assert(r.made.slice(0, 5).every((n) => n <= 4) && r.made[5] <= 10, 'no shaders made on the way: ' + JSON.stringify(r)); assert(r.fire.length === 2 && r.fire[0] > 1 && Math.abs(r.fire[0] - r.fire[1]) < 0.01, 'the hearth has a real light: ' + JSON.stringify(r));
  assert(r.size[0] === 1 && r.size[1] < 1 && r.size[2] === 1, 'the picture goes down, and comes back: ' + JSON.stringify(r)); assert(r.ease === 2 && r.back[0] === 1 && r.back[1] === 0, 'less of it when very slow; all of it when fixed: ' + JSON.stringify(r));
};
