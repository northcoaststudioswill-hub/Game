// Cloth (capes and skirts), injuries that linger, and the new idle fidgets.
module.exports = { query: '?', tests: [
  { name: 'a cape hangs behind her and streams back when she runs; a skirt rings her hips', config: { hero: { extras: { cape: { length: 1, width: 0.5 }, skirt: { length: 0.45 } } }, missions: [], triggers: [], things: [] }, run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, h = k.hero, C = greybox.gb.cloth; k.teleport(0, 0, 0); h.state.yaw = 0; greybox.test.seconds(1.5);
      const L = C.ON.get(h), cape = L.find((p) => p.kind === 'cape'), sk = L.find((p) => p.kind === 'skirt'), P = cape.S.p, n = P.length / 3, pos = h.state.pos;
      const bottom = () => { let z = 0, y = 0; for (let i = n - 7; i < n; i++) { z += P[i * 3 + 2]; y += P[i * 3 + 1]; } return { z: z / 7 - pos.z, y: y / 7 - pos.y }; };
      const rest = bottom(); let bad = 0; for (const v of P) if (!Number.isFinite(v)) bad++;
      return { kinds: k.cloth(), rest, bad, skirtN: sk.S.p.length / 3 }; });
    t.ok(r.kinds.join() === 'cape,skirt' && r.bad === 0, 'both, finite: ' + JSON.stringify(r));
    t.ok(r.rest.z < 0 && r.rest.y > 0.1 && r.rest.y < 1.0, 'hangs behind, below the shoulders: ' + JSON.stringify(r.rest));
    await t.hold('KeyW', 1.2);
    const run = await t.ev(() => { const h = greybox.kit.hero, cape = greybox.gb.cloth.ON.get(h)[0], P = cape.S.p, n = P.length / 3, f = { x: Math.sin(h.state.yaw), z: Math.cos(h.state.yaw) };
      let d = 0, y = 0; for (let i = n - 7; i < n; i++) { d += (P[i * 3] - h.state.pos.x) * f.x + (P[i * 3 + 2] - h.state.pos.z) * f.z; y += P[i * 3 + 1] - h.state.pos.y; } return { back: d / 7, y: y / 7 }; });
    t.ok(run.back < -0.25 && run.y > 0.3, 'streams back: ' + JSON.stringify(run));
  } },
  { name: 'a bad blow cracks a rib; a hurt knee slows her; rest mends both', config: { modules: { health: true }, missions: [], triggers: [], things: [] }, run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, h = k.hero; k.teleport(0, 0, 0); greybox.test.seconds(0.5);
      const foe = { state: { pos: new THREE.Vector3(1, 0, 0) } }; k.damage(h, 40, foe); greybox.test.seconds(1.2);
      return { inj: k.injuries(), hp: k.health() }; });
    t.ok(r.inj.length === 1 && (r.inj[0] !== 'rib' || r.hp.max === 80), 'one injury from a heavy blow: ' + JSON.stringify(r));
    await t.ev(() => { greybox.kit.treat(); greybox.kit.teleport(0, 0, -10); });
    await t.hold('KeyW', 1.5); const a = await t.ev(() => greybox.kit.hero.state.pos.z);
    await t.ev(() => { greybox.kit.injure(null, 'knee'); greybox.kit.injure(null, 'rib'); greybox.kit.teleport(0, 0, -10); });
    await t.hold('KeyW', 1.5); const b = await t.ev(() => ({ z: greybox.kit.hero.state.pos.z, max: greybox.kit.health().max }));
    t.ok(b.z + 10 < (a + 10) * 0.9 && b.max === 80, 'slower and less health: ' + JSON.stringify([a, b]));
    const c = await t.ev(() => { greybox.gb.emit('rested', greybox.kit.hero); return { inj: greybox.kit.injuries(), max: greybox.kit.health().max }; });
    t.ok(c.inj.length === 0 && c.max === 100, 'mended: ' + JSON.stringify(c));
  } },
  { name: 'new fidgets: arms folded, hands on hips, a weight shift', config: { missions: [], triggers: [], things: [] }, run: async (t) => {
    const r = await t.ev(() => { const h = greybox.kit.hero, N = h.nodes, out = {}; const V = new THREE.Vector3(), C = new THREE.Vector3();
      for (const name of ['fold', 'hips', 'settle']) { h.state.act = { type: 'emote', name, t: 0 }; greybox.test.seconds(1.2); h.rig.updateMatrixWorld(true);
        N.wristL.getWorldPosition(V); N.wristR.getWorldPosition(C); out[name] = { gap: +V.distanceTo(C).toFixed(2), act: !!h.state.act }; }
      return out; });
    t.ok(r.fold.act && r.fold.gap < 0.25 && r.hips.gap > 0.3 && r.settle.act, 'fidgets: ' + JSON.stringify(r));
  } }
] };
