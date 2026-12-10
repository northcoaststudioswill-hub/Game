// Persona: presets shape pace and posture; gestures and talking move the arms and head; faces' temper feeds it.
const two = { missions: [], triggers: [], faces: false, things: [{ type: 'character', design: { body: 'woman', persona: 'brisk' }, at: [-2, 0, 6] }, { type: 'character', design: { body: 'woman', persona: 'weary' }, at: [2, 0, 6] }] };
const walkers = () => greybox.gb.character.ALL.filter((c) => c !== greybox.kit.hero && !c.creature);
module.exports = { query: '?', tests: [
  { name: 'brisk walks faster and straighter than weary', config: two, run: async (t) => {
    const r = await t.ev((src) => { const cs = eval(src)(); greybox.test.step(5); const z0 = cs.map((c) => c.state.pos.z);
      for (const c of cs) c.brain = (q) => { q.intent.world = true; q.intent.wx = 0; q.intent.wz = 1; q.intent.mx = 1; };
      greybox.test.seconds(2); return cs.map((c, i) => ({ d: c.state.pos.z - z0[i], p: greybox.kit.personaOf(c) })); }, '(' + walkers.toString() + ')');
    t.ok(r[0].p.name === 'brisk' && r[1].p.name === 'weary' && r[0].d > r[1].d * 1.15 && r[1].p.lean > r[0].p.lean, JSON.stringify(r));
  } },
  { name: 'gestures move the joints and end', config: two, run: async (t) => {
    const r = await t.ev((src) => { const c = eval(src)()[0], k = greybox.kit; c.brain = (q) => { q.intent.mx = q.intent.my = 0; }; greybox.test.seconds(1); const e0 = c.nodes.elbowR.rotation.x;
      const ok = k.gesture(c, 'fist'); greybox.test.seconds(0.5); const e1 = c.nodes.elbowR.rotation.x; greybox.test.seconds(1.5); const e2 = c.nodes.elbowR.rotation.x;
      return { ok, e0, e1, e2, list: k.gestures(), bad: k.gesture(c, 'nope') }; }, '(' + walkers.toString() + ')');
    t.ok(r.ok && !r.bad && r.e1 < r.e0 - 0.8 && Math.abs(r.e2 - r.e0) < 0.1 && r.list.length >= 8, JSON.stringify(r));
  } },
  { name: 'talking beats the hands', config: two, run: async (t) => {
    const r = await t.ev((src) => { const c = eval(src)()[0]; c.brain = (q) => { q.intent.mx = q.intent.my = 0; }; greybox.test.seconds(1); const e0 = c.nodes.elbowR.rotation.x;
      greybox.gb.character.say(c, 'Well, I never thought I would see the day, honestly.'); greybox.test.seconds(0.8); return [e0, c.nodes.elbowR.rotation.x, c.sayT]; }, '(' + walkers.toString() + ')');
    t.ok(r[1] < r[0] - 0.3, JSON.stringify(r));
  } },
  { name: 'a face temper picks a persona; kit sets one', config: { missions: [], triggers: [], things: [{ type: 'character', design: { body: 'man', temper: 'nervous' }, at: [0, 0, 6] }] }, run: async (t) => {
    const r = await t.ev((src) => { const c = eval(src)()[0], k = greybox.kit; greybox.test.seconds(1); const a = k.personaOf(c).name; k.setPersona(c, 'proud'); greybox.test.seconds(1); return [a, k.personaOf(c).name, k.personas().length]; }, '(' + walkers.toString() + ')');
    t.ok(r[0] === 'timid' && r[1] === 'proud' && r[2] >= 10, JSON.stringify(r));
  } }
] };
