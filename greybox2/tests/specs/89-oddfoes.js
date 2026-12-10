// Odd foes: statues freeze while on screen; phantoms blink to behind her.
module.exports = { query: '?', tests: [
  { name: 'a statue cannot move while it is watched, and closes in when she looks away', config: { modules: { health: true }, missions: [], triggers: [], things: [{ type: 'enemy', kind: 'statue', at: [0, 0, 10] }] }, run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, R = greybox.gb.render, st = greybox.gb.enemies.ENEMIES[0]; k.teleport(0, 0, 0);
      let look = 1; greybox.gb.phase('camera', () => { R.camera.position.set(0, 2, -5 * look); R.camera.lookAt(0, 1, 5 * look); R.camera.updateMatrixWorld(); });
      greybox.test.seconds(0.5); const p0 = st.state.pos.clone(); const seen = k.watched(st);
      greybox.test.seconds(3); const d1 = st.state.pos.distanceTo(p0);
      look = -1; greybox.test.seconds(0.2); const away = k.watched(st); const p1 = st.state.pos.clone(); greybox.test.seconds(2.5);
      return { seen, d1, away, d2: st.state.pos.distanceTo(p1) }; });
    t.ok(r.seen && r.d1 < 0.05, 'still while watched: ' + JSON.stringify(r));
    t.ok(!r.away && r.d2 > 1, 'moves when not: ' + JSON.stringify(r));
  } },
  { name: 'a phantom turns up behind her', config: { modules: { health: true }, missions: [], triggers: [], things: [{ type: 'enemy', kind: 'phantom', at: [0, 0, 12] }] }, run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, ph = greybox.gb.enemies.ENEMIES[0]; let n = 0; greybox.gb.on('blink', () => n++); k.teleport(0, 0, 0);
      greybox.test.seconds(9); const p = ph.state.pos, h = k.hero.state.pos; return { n, d: Math.hypot(p.x - h.x, p.z - h.z), seen: k.watched(ph) }; });
    t.ok(r.n >= 1 && r.d < 9, 'blinked close: ' + JSON.stringify(r));
  } },
  { name: 'prompt words pick them', config: { missions: [], triggers: [], things: [] }, run: async (t) => {
    const k = await t.ev(() => ['a museum with weeping statues', 'a haunted house with phantoms', 'a ghost town'].map((x) => greybox.gb.pitch.planFromText(x).foes.map((f) => f.kind).join()));
    t.ok(k[0] === 'statue' && k[1] === 'phantom' && !/phantom/.test(k[2]), 'words: ' + JSON.stringify(k));
  } }
] };
