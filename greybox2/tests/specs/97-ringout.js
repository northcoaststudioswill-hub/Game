// Going over an edge: the shout, the camera at the edge, and the landing picked by what is below.
const cfg = (things) => ({ missions: [], triggers: [], things });
const walkOff = async (t, x) => {
  await t.ev((x) => { const k = greybox.kit; greybox.test.seconds(0.3); k.teleport(x, 10.2, 0); k.hero.state.yaw = Math.PI / 2; greybox.test.seconds(0.5); window.RO = []; greybox.gb.on('ringout', () => RO.push('over')); greybox.gb.on('ringoutLand', (c, kind) => RO.push(kind)); }, x);
  await t.ev(() => { greybox.kit.teleport(6, 10, 0); greybox.test.seconds(3); });
  return t.ev(() => ({ seen: window.RO, n: greybox.kit.ringouts(), y: greybox.kit.hero.state.pos.y, x: greybox.kit.hero.state.pos.x, w: !!greybox.gb.level.inWater(greybox.kit.hero.state.pos.x, 0) }));
};
module.exports = { query: '?', tests: [
  { name: 'dropping off a tall block onto the ground far below is a ring-out with a dust landing', config: cfg([{ type: 'box', at: [0, 0, 0], size: [4, 10, 4] }]), run: async (t) => {
    const r = await walkOff(t, 0);
    t.ok(r.seen[0] === 'over' && r.seen.includes('ground') && r.n === 1, 'ground: ' + JSON.stringify(r));
  } },
  { name: 'over water it lands with a splash', config: cfg([{ type: 'box', at: [0, 0, 0], size: [4, 10, 4] }, { type: 'pool', area: [3, -6, 14, 6], depth: 4 }]), run: async (t) => {
    const r = await walkOff(t, 0);
    t.ok(r.seen.includes('over') && r.seen.includes('water'), 'water: ' + JSON.stringify(r));
  } },
  { name: 'a short hop down is not a ring-out', config: cfg([{ type: 'box', at: [0, 0, 0], size: [4, 2, 4] }]), run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit; greybox.test.seconds(0.3); k.teleport(0, 2.2, 0); greybox.test.seconds(0.4); k.teleport(2.4, 2.2, 0); greybox.test.seconds(2); return k.ringouts(); });
    t.ok(r === 0, 'short hop: ' + r);
  } }
] };
