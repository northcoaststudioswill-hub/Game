/* Dez on the real card: he arrives, wears his own body, moves, signs, is stopped and started, and the picture has nothing to say about it */
export default async ({ open, ok, shot }) => {
  const p = await open('/?manual&fresh&room=people&who=dez', { w: 640, h: 640 }); const r = await p.evaluate(async () => {
    const g = SCN.game; if (!g.people.bodies) return { skip: true }; const f = g.people.get('dez'); await g.people.ready(['dez']); g.people.bodies.near(f); const see = [];
    for (const [n, s] of [['idle', 0], ['run', 4.9], ['guard', 0], ['kick', 0], ['climb', 0], ['land_hard', 0], ['sit', 0], ['idle', 0]]) { f.pose(n, { cut: true }); f.speed = s; for (const l of [0, 1, 2]) { f.detail(l); SCN.step(0.3); } see.push(n); } f.mark(1, 0.5); f.face('hurt'); f.say('One moment, please.'); f.detail(1); SCN.step(1); f.freeze(true); SCN.step(0.2); f.freeze(false); SCN.step(0.2);
    let draws = 0, tris = 0; f.root.traverse(o => { if (o.isMesh && o.visible) { draws++; tris += o.geometry.index ? o.geometry.index.count / 3 : 0; } }); SCN.shot({ ui: false, grain: false, tier: 'high', scale: 1, cam: { at: [1.4, 1.5, 3], look: [0, 1.0, 0], fov: 34 } }); SCN.step(1 / 60); return { own: !f.body.kit && f.body.name === 'dez', draws, tris, errors: SCN.errors.filter(e => !/^fight|^ui|^talk|^minute/.test(e)) };
  }); if (r.skip) return; ok(r.own, 'he is still in the kit body'); ok(r.draws <= 12, `${r.draws} draws`); ok(r.tris < 26000, `${r.tris} triangles in play`); ok(!r.errors.length, r.errors.join(' | ')); await shot(p, 'dez');
};
