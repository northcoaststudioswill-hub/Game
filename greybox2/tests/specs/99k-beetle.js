// The six-legged beetle: feet planted on the real ground with IK, steps in tripods, body fits the feet; an enemy kind.
const cfg = (x) => Object.assign({ missions: [], triggers: [], things: [{ type: 'character', design: { species: 'beetle' }, at: [0, 0, 6] }] }, x);
const find = () => greybox.gb.character.ALL.find((q) => q.creature && q.creature.id === 'beetle');
module.exports = { query: '?', tests: [
  { name: 'standing: every foot reaches its ground point, knees above the hips', config: cfg({}), run: async (t) => {
    const r = await t.ev((src) => { const c = eval(src)(); c.brain = (q) => { q.intent.mx = q.intent.my = 0; }; greybox.test.seconds(1); const cr = c.creature; cr.root.updateMatrixWorld(true);
      const w = (n) => cr.N[n].getWorldPosition(new THREE.Vector3());
      return cr.legs.map((l) => { const n = (x) => 'leg' + (l.i + 1) + x + l.S; return [w(n('Tip')).distanceTo(l.foot), w(n('Tibia')).y - w(n('Coxa')).y, l.foot.y]; }); }, '(' + find.toString() + ')');
    t.ok(r.length === 6 && r.every((q) => q[0] < 0.01 && q[1] > 0.05 && Math.abs(q[2]) < 0.01), JSON.stringify(r));
  } },
  { name: 'walking: feet stay put until they step, never both tripods at once', config: cfg({}), run: async (t) => {
    const r = await t.ev((src) => { const c = eval(src)(); greybox.test.seconds(0.5); c.brain = (q) => { q.intent.world = true; q.intent.wx = 1; q.intent.wz = 0; q.intent.mx = 1; };
      const cr = c.creature; let both = 0, steps = 0, slide = 0; const was = cr.legs.map((l) => l.swinging), last = cr.legs.map((l) => l.foot.clone());
      for (let i = 0; i < 120; i++) { greybox.test.step(1); const g = [0, 0]; cr.legs.forEach((l, j) => { if (l.swinging) g[l.group] = 1; if (l.swinging && !was[j]) steps++;
        if (!l.swinging && !was[j]) slide = Math.max(slide, l.foot.distanceTo(last[j])); was[j] = l.swinging; last[j].copy(l.foot); }); if (g[0] && g[1]) both++; }
      return { both, steps, slide, x: c.state.pos.x }; }, '(' + find.toString() + ')');
    t.ok(r.steps >= 8 && r.both === 0 && r.slide < 0.001 && r.x > 2, JSON.stringify(r));
  } },
  { name: 'on a step the body tilts to fit the feet', config: cfg({ things: [{ type: 'character', design: { species: 'beetle' }, at: [0, 0, 6] }, { type: 'box', at: [0, 0, 6.55], size: [3, 0.25, 1] }] }), run: async (t) => {
    const r = await t.ev((src) => { const c = eval(src)(); c.brain = (q) => { q.intent.mx = q.intent.my = 0; }; greybox.test.seconds(1.5); return [c.creature.A.bp, c.creature.legs.map((l) => +l.foot.y.toFixed(2))]; }, '(' + find.toString() + ')');
    t.ok(r[0] < -0.05, 'pitch nose up: ' + JSON.stringify(r));
  } },
  { name: 'beetle enemies, and the prompter picks them for ants and beetles', config: cfg({ things: [{ type: 'enemy', kind: 'beetle', at: [0, 0, 8] }] }), run: async (t) => {
    const r = await t.ev(() => { greybox.test.step(5); const e = greybox.gb.enemies.ENEMIES[0]; const g = greybox.kit.pitchToGame('fight off giant ants in the desert', 2).game;
      return [e.creature && e.creature.id, e.creature && e.creature.legs.length, (g.things || []).filter((q) => q.type === 'enemy').map((q) => q.kind)]; });
    t.ok(r[0] === 'beetle' && r[1] === 6 && r[2].includes('beetle'), JSON.stringify(r));
  } }
] };
