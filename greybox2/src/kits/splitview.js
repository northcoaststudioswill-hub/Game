/* SPLITVIEW: two players on one screen share a camera until they drift apart; past `at` m the picture slides into two
   views (side by side on a wide screen, stacked on a tall one) and slides back together when they meet again (`join`
   m, lower, so it does not flicker). While split, each player moves relative to their own view and turns it with
   their right stick, and nobody is pulled back to player one. With three or four players, or while a screen look
   (kits/post) draws the picture, the shared camera stays. Game file: "split": { "at": 16, "join": 10, "on": true }.
   Kit: splitView() -> { split, k }, splitNow(true | false) forces it (tests, menus). Events: split (on). */
GB.module('splitview', { needs: ['players', 'camera', 'render', 'hero', 'input', 'level'], uses: [] }, (gb) => {
  const cfg = Object.assign({ at: 16, join: 10, on: true }, gb.config.split || {});
  const R = gb.render, PL = gb.players, L = gb.level, cam1 = R.camera;
  const cam2 = new T.PerspectiveCamera(cam1.fov, 1, cam1.near, cam1.far);
  const V = { split: false, k: 0, forced: null, yaw: 0, pitch: 0.35, tgt: new T.Vector3(), want: new T.Vector3(), ready: false };
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;background:#111;z-index:4;pointer-events:none;display:none';
  document.body.appendChild(bar);
  const two = () => (PL.count() === 2 ? PL.slots.find(Boolean) : null);
  const wide = () => innerWidth >= innerHeight;
  function draw() {
    const r = R.renderer, W = innerWidth, H = innerHeight, k = V.k, w1 = wide() ? Math.round(W * (1 - 0.5 * k)) : W, h1 = wide() ? H : Math.round(H * (1 - 0.5 * k));
    r.setScissorTest(true);
    const view = (cam, x, y, w, h) => { if (w < 2 || h < 2) return; cam.aspect = w / h; cam.updateProjectionMatrix(); r.setViewport(x, y, w, h); r.setScissor(x, y, w, h); r.render(R.scene, cam); };
    if (wide()) { view(cam1, 0, 0, w1, H); view(cam2, w1, 0, W - w1, H); }
    else { view(cam1, 0, H - h1, W, h1); view(cam2, 0, 0, W, H - h1); }   // viewports count from the bottom: player one on top
    r.setScissorTest(false); r.setViewport(0, 0, W, H); cam1.aspect = W / H; cam1.updateProjectionMatrix();
  }
  function setSplit(on) {
    if (V.split === on) return; V.split = on; PL.TETHER.shared = !on; PL.TETHER.far = on ? 1e9 : 28;
    const c = two();
    if (on) { V.yaw = gb.camera.cam.yaw; V.pitch = gb.camera.cam.pitch; cam2.position.copy(cam1.position); cam2.quaternion.copy(cam1.quaternion); V.ready = false; R.setDraw(draw); }
    else if (c) c.camYaw = null;
    gb.emit('split', on);
  }
  gb.phase('camera', (dt) => {
    const c = two();
    if (!c || !cfg.on || (R.getDraw() && R.getDraw() !== draw)) { if (V.split) setSplit(false); V.k = 0; finish(); return; }
    const h = gb.hero.hero.state.pos, P = c.state.pos, d = Math.hypot(P.x - h.x, P.z - h.z);
    const want = V.forced != null ? V.forced : V.split ? d > cfg.join : d > cfg.at;
    if (want !== V.split) setSplit(want);
    V.k = Math.max(0, Math.min(1, V.k + (V.split ? dt : -dt) * 2.5));
    if (!V.split && V.k === 0) { finish(); return; }
    // player two's own camera: behind them, turned by their right stick, pulled in by hills
    const p2 = gb.input.player(c.player);
    if (p2) { V.yaw -= (p2.lookX || 0) * 2.4 * dt; V.pitch = Math.max(-0.2, Math.min(1.2, V.pitch + (p2.lookY || 0) * 1.6 * dt)); }
    if (!(p2 && p2.lookX)) { const back = c.state.yaw + Math.PI, dd = Math.atan2(Math.sin(back - V.yaw), Math.cos(back - V.yaw)); if (Math.hypot(c.state.vel.x, c.state.vel.z) > 1) V.yaw += dd * (1 - Math.exp(-1.2 * dt)); }
    c.camYaw = V.split ? V.yaw : null;
    V.tgt.set(P.x, (c.state.visY != null ? c.state.visY : P.y) + 1.2 * (c.K || 1), P.z);
    let dist = 5.5;
    const cp = Math.cos(V.pitch), dx = Math.sin(V.yaw) * cp, dy = Math.sin(V.pitch), dz = Math.cos(V.yaw) * cp;
    for (let s = 1; s <= 10; s++) { const u = dist * s / 10; if (V.tgt.y + dy * u < L.heightAt(V.tgt.x + dx * u, V.tgt.z + dz * u) + 0.3) { dist = Math.max(0.8, dist * (s - 1) / 10); break; } }
    V.want.set(V.tgt.x + dx * dist, V.tgt.y + dy * dist, V.tgt.z + dz * dist);
    if (!V.ready) { V.ready = true; cam2.position.lerp(V.want, 0.15); } else cam2.position.lerp(V.want, 1 - Math.exp(-8 * dt));
    cam2.lookAt(V.tgt);
    const W = innerWidth, H = innerHeight; bar.style.display = V.k > 0 ? 'block' : 'none';
    const B = bar.style;
    if (wide()) { B.left = Math.round(W * (1 - 0.5 * V.k) - 2) + 'px'; B.top = '0'; B.width = '4px'; B.height = '100%'; }
    else { B.top = Math.round(H * (1 - 0.5 * V.k) - 2) + 'px'; B.left = '0'; B.height = '4px'; B.width = '100%'; }
  });
  function finish() { bar.style.display = 'none'; if (R.getDraw() === draw) R.setDraw(null); }
  return { V, cam2, kit: { splitView: () => ({ split: V.split, k: +V.k.toFixed(2) }), splitNow: (on) => { V.forced = on == null ? null : !!on; } } };
});
