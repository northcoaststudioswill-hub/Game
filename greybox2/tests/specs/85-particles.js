// Particles: soft points in two batches; emitters; campfires, chimneys, hits, falls and pickups join up by themselves.
const things = [{ type: 'decor', kind: 'campfire', at: [4, 2] }, { type: 'house', area: [-12, 6, -6, 11], style: 'cottage', face: 's', seed: 2 }];
module.exports = { query: '?', tests: [
  { name: 'a campfire burns and smokes, a cottage chimney smokes, and removing the fire stops it', config: { missions: [], triggers: [], things }, run: async (t) => {
    await t.step(1.5);
    const a = await t.ev(() => ({ c: greybox.kit.particleCount(), em: greybox.gb.particles.EM.map((e) => e.kind + ':' + e.y.toFixed(1)) }));
    t.ok(a.c.emitters === 2 && a.c.glow > 5 && a.c.soft > 0, 'puffing: ' + JSON.stringify(a));
    t.ok(a.em.some((s) => /^smoke:[4-9]/.test(s)), 'chimney smoke high up: ' + a.em.join());
    await t.ev(() => { const r = greybox.gb.placed().find((q) => q.spec.kind === 'campfire'); greybox.kit.unplace(r.spec); });
    await t.step(1.5);
    const b = await t.ev(() => greybox.kit.particleCount());
    t.ok(b.emitters === 1 && b.glow === 0, 'fire gone: ' + JSON.stringify(b));
  } },
  { name: 'bursts, hits and emitter things; particles fade out', config: { missions: [], triggers: [], things: [{ type: 'emitter', kind: 'steam', at: [0, 0, 3], rate: 10 }] }, run: async (t) => {
    const n = await t.ev(() => { const k = greybox.kit; const a = k.emit('spark', 0, 1, 0, 12); greybox.gb.emit('hurt', k.hero, 9); return [a, k.particleCount()]; });
    t.ok(n[0] === 12 && n[1].glow >= 12 + 7, 'sparks: ' + JSON.stringify(n));
    await t.step(1);
    const c = await t.ev(() => greybox.kit.particleCount());
    t.ok(c.glow === 0 && c.soft > 3 && c.emitters === 1, 'sparks gone, steam going: ' + JSON.stringify(c));
  } },
  { name: '"auto": false leaves the fire unlit', config: { missions: [], triggers: [], things, particles: { auto: false } }, run: async (t) => {
    await t.step(1);
    const c = await t.ev(() => greybox.kit.particleCount());
    t.ok(c.emitters === 0 && c.glow === 0, 'quiet: ' + JSON.stringify(c));
  } }
] };
