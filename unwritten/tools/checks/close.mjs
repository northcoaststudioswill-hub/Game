// Near detail on what is built (src/world/close.js): it comes on once its tiles are filled, reaches every prop it was given to
// (also those whose shader has its own begin_vertex, like the town's Keeper), and every shader made with it links.
export default async ({ ev, assert }) => {
  const r = await ev(() => {
    window.requestAnimationFrame = () => 0; const g = __game, R = g.renderer, gl = R.getContext(), o = { bad: [], fired: 0, props: 0, sed: 0 }; g.enterSandbox(); g.simulate(0.2, {});
    for (const [x, z] of [[744, 170], [803, 20], [236, -14], [303, 56], [404, 28]]) { g.teleportTo(x, z, 0); g.simulate(0.4, {}); for (let a = 0; a < 3; a++) { g.cam.yaw = a * 2.1; g.simulate(0.05, {}); g.render(); } }
    for (let i = 0; i < 500; i++) g.simulate(0.002, {}, 0.002);
    const seen = new Set(); g.scene.traverse((m) => { const q = m.material; if (!m.isMesh || !q || Array.isArray(q) || seen.has(q)) return; seen.add(q); if (q.userData.sed && q.userData.sed.uCloseOn) o.on = q.userData.sed.uCloseOn.value; if (q.userData.fired) o.props++; });
    for (const p of R.info.programs) { const v = gl.getShaderSource(p.vertexShader) || '', f = gl.getShaderSource(p.fragmentShader) || ''; if (!gl.getProgramParameter(p.program, gl.LINK_STATUS)) o.bad.push(['link', p.name, p.cacheKey.slice(0, 60)]); if (f.includes('uCloseOn')) o.sed++; if (f.includes('varying vec3 vCl;')) { o.fired++; if (!v.includes('vCl = position')) o.bad.push(['no position', p.cacheKey.slice(0, 60)]); } }
    g.teleportTo(800, 26, 0); g.simulate(1, {}); o.heap = g.controller.pos.y - g.low.land.groundAt(800, 26); return o;
  });
  assert(!r.bad.length, 'every shader with it links, and has the position: ' + JSON.stringify(r)); assert(r.fired > 3 && r.props > 10 && r.sed > r.fired, 'it is on the props and the walls: ' + JSON.stringify(r));
  assert(r.on === 1, 'it has come up: ' + JSON.stringify(r)); assert(r.heap > 0.35, 'he stands on the foot of the clay heap, not in it: ' + JSON.stringify(r));
};
