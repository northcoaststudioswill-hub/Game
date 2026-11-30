// Looks: a smooth body worn over the skeleton, made from numbers; it follows every move.
module.exports = { query: '?', config: { things: [], missions: [], triggers: [] }, tests: [
  { name: 'a look goes on: one skinned body, the grey skeleton hidden, the skeleton reshaped to its proportions', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit;
      k.applyLook(null, { body: 'man', height: 1.9, headsTall: 8, clothes: { top: 'jacket', shoes: 'boots' }, hair: { style: 'spiky' } });
      greybox.test.step(5);
      const h = k.hero, s = k.skinStats(), grey = []; h.rig.traverse((o) => { if (o.isMesh) { let v = true; for (let q = o; q; q = q.parent) v = v && q.visible; grey.push(v); } });
      return { s, greyShown: grey.filter(Boolean).length, height: h.bodyCfg.height, look: k.look().clothes.top, headK: h.bodyCfg.headK };
    });
    t.ok(r.s && r.s.verts > 5000 && r.s.bones > 40 && r.s.outline, JSON.stringify(r.s));
    t.ok(r.greyShown === 0 && r.height === 1.9 && r.look === 'jacket', JSON.stringify(r));
  } },
  { name: 'heads tall sets the head: 4 heads gives a much bigger head than 8', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit;
      k.applyLook(null, { headsTall: 4 }); const a = k.hero.bodyCfg.headK;
      k.applyLook(null, { headsTall: 8 }); const b = k.hero.bodyCfg.headK;
      return { a, b };
    });
    t.ok(r.a > r.b * 1.6, JSON.stringify(r));
  } },
  { name: 'the skin moves with her: running swings the hands, the body stays in one piece', run: async (t) => {
    await t.ev(() => greybox.kit.applyLook(null, {}));
    const hand = () => t.ev(() => {   // where the skinned surface near the right hand is, in the world
      const k = greybox.kit, m = greybox.gb.looks.SKINS.get(k.hero).mesh, v = new THREE.Vector3(), w = k.hero.nodes.handR.getWorldPosition(new THREE.Vector3());
      let best = 1e9; const pos = m.geometry.getAttribute('position');
      for (let i = 0; i < pos.count; i += 7) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); best = Math.min(best, v.distanceTo(w)); }
      return best;
    });
    const still = await hand();
    await t.hold('KeyW', 1.2);
    const running = await hand();
    t.ok(still < 0.06 && running < 0.06, 'the skin stays on the hand: ' + still.toFixed(3) + ' / ' + running.toFixed(3));
  } },
  { name: 'the view switches between skin and skeleton; taking the look off brings the bones back', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit; k.applyLook(null, {}); greybox.test.step(2);
      k.skinView('skeleton'); greybox.test.step(2); const skel = greybox.gb.looks.SKINS.get(k.hero).mesh.visible;
      k.skinView('skin'); k.removeLook(); greybox.test.step(2);
      let shown = 0; k.hero.rig.traverse((o) => { if (o.isMesh && o.visible) shown++; });
      return { skel, gone: !greybox.gb.looks.SKINS.has(k.hero), shown };
    });
    t.ok(!r.skel && r.gone && r.shown > 20, JSON.stringify(r));
  } }
] };
