// The dog and the mount content packs: a companion that follows, fetches and does tricks; a creature to ride.
const config = { modules: { dog: true, mount: true }, things: [
  { type: 'dog', at: [2, 0, 3] },
  { type: 'mount', species: 'ocelot', at: [8, 0, 10], yaw: 0, name: 'Ocelot' },
  { type: 'prop', kind: 'beachball', at: [0, 0, 1.2] }
], missions: [], triggers: [] };
module.exports = { query: '?', config, tests: [
  { name: 'the dog follows her and sits when she stops', run: async (t) => {
    await t.step(0.5);
    await t.hold('KeyS', 3);   // walk away south
    const r = await t.ev(() => { const h = greybox.kit.hero.state.pos, d = greybox.kit.dogs()[0].creature.pos; return Math.hypot(h.x - d.x, h.z - d.z); });
    t.ok(r < 4.5, 'kept up: ' + r.toFixed(2));
    await t.step(8);   // a random bark (every 8-20 s) can hold the sit back a moment
    t.ok(await t.ev(() => { const a = greybox.kit.dogs()[0].creature.act; return a && a.name === 'sit'; }), 'sitting while she stands still');
  } },
  { name: 'tricks on V: sit, down, paw, beg, roll over, play dead, spin, speak; each with its pose', run: async (t) => {
    await t.step(0.5);
    const seen = [];
    for (let i = 0; i < 8; i++) {
      await t.key('KeyV'); await t.step(0.3);
      seen.push(await t.ev(() => { const d = greybox.kit.dogs()[0], a = d.creature.act; return greybox.kit.dogMode() + (a ? ':' + a.name : ''); }));
      await t.ev(() => { const d = greybox.kit.dogs()[0]; d.dog.trick = null; d.creature.act = null; });
    }
    t.ok(seen.join(',') === 'sit:sit,lie:lie,paw:paw,beg:beg,rollover:rollover,dead:dead,spin,speak:bark', 'tricks: ' + seen.join(','));
    await t.ev(() => greybox.kit.dogTrick('dead')); await t.step(1);
    t.ok(await t.ev(() => Math.abs(greybox.kit.dogs()[0].creature.A.rollZ - Math.PI / 2) < 0.2), 'playing dead: on its side');
  } },
  { name: 'left alone it sits, then lies down; she dances and it play-bows', run: async (t) => {
    await t.step(4);
    t.ok(await t.ev(() => greybox.kit.dogs()[0].creature.act && greybox.kit.dogs()[0].creature.act.name) === 'sit', 'sits');
    await t.step(8);
    t.ok(await t.ev(() => greybox.kit.dogs()[0].creature.act && greybox.kit.dogs()[0].creature.act.name) === 'lie', 'lies down');
    await t.ev(() => { greybox.kit.hero.state.act = { type: 'emote', name: 'dance', t: 0 }; }); await t.step(0.3);
    t.ok(await t.ev(() => greybox.kit.dogs()[0].creature.act && greybox.kit.dogs()[0].creature.act.name) === 'bow', 'play bow');
  } },
  { name: 'it fetches a thrown ball and brings it back', run: async (t) => {
    await t.step(0.3);
    const picked = await t.ev(() => { const b = greybox.kit.props().find((p) => p.kind === 'beachball'); greybox.kit.pickUp(b); return !!b.carried; });
    t.ok(picked, 'holding the ball');
    await t.step(0.2);
    await t.key('KeyT');
    await t.step(0.3);
    t.ok(await t.ev(() => greybox.kit.dogMode()) === 'fetch', 'the dog runs after it');
    let mode = '';
    for (let i = 0; i < 30 && mode !== 'follow'; i++) { await t.step(0.5); mode = await t.ev(() => greybox.kit.dogMode()); }
    const r = await t.ev(() => { const b = greybox.kit.props().find((p) => p.kind === 'beachball'), h = greybox.kit.hero.state.pos; return { carried: !!b.carried, d: Math.hypot(b.pos.x - h.x, b.pos.z - h.z) }; });
    t.ok(mode === 'follow' && !r.carried && r.d < 3, 'brought back: ' + JSON.stringify(r) + ' ' + mode);
  } },
  { name: 'pet the dog', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(2, 0, 4.2)); await t.step(0.5);
    await t.key('KeyE'); await t.step(0.1);
    t.ok(await t.ev(() => greybox.kit.dogs()[0].dog.pets) === 1, 'petted');
  } },
  { name: 'G with nothing to snare calls the ocelot: it comes to her', run: async (t) => {
    await t.ev(() => { greybox.gb.camera.cam.yaw = Math.PI; greybox.kit.teleport(-12, 0, -12); }); await t.step(0.2);
    await t.key('KeyG');
    for (let i = 0; i < 20; i++) await t.step(0.5);
    const d = await t.ev(() => greybox.kit.mounts()[0].creature.pos.distanceTo(greybox.kit.hero.state.pos));
    t.ok(d < 4, 'it came: ' + d.toFixed(1) + ' m away');
  } },
  { name: 'riding: number keys for its emotes, Q dashes, the dog hops on behind', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(10.5, 0, 10)); await t.ev(() => { const d = greybox.kit.dogs()[0]; greybox.gb.motion.teleport(d, 9, 0, 12); }); await t.step(0.3);
    await t.key('KeyE'); await t.step(0.3);
    t.ok(await t.ev(() => !!greybox.kit.mounts()[0].mount.dog), 'the dog is aboard');
    await t.key('Digit3'); await t.step(0.3);
    t.ok(await t.ev(() => greybox.kit.mounts()[0].creature.act && greybox.kit.mounts()[0].creature.act.name) === 'sit', 'emote 3: sit');
    await t.hold('KeyW', 0.3);
    t.ok(await t.ev(() => !greybox.kit.mounts()[0].creature.act), 'moving ends the sit');
    await t.key('KeyQ'); await t.step(0.15);
    t.ok(await t.ev(() => greybox.kit.mounts()[0].creature.vel.y) > 3, 'a pounce');
    await t.step(1.5);
    const dp = await t.ev(() => { const m = greybox.kit.mounts()[0].creature.pos, d = greybox.kit.dogs()[0].creature.pos; return Math.hypot(m.x - d.x, m.z - d.z); });
    t.ok(dp < 2, 'the dog rides along: ' + dp.toFixed(2));
    await t.key('KeyE'); await t.step(0.5);
    t.ok(await t.ev(() => !greybox.kit.dogs()[0].dog.aboard), 'and hops off with her');
  } },
  { name: 'ride the ocelot: on with E, it goes where she steers, it flies, off with E', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(10.5, 0, 10)); await t.step(0.3);
    await t.key('KeyE'); await t.step(0.3);
    t.ok(await t.ev(() => greybox.kit.riding()) === 'Ocelot', 'riding');
    const z0 = await t.ev(() => greybox.kit.mounts()[0].creature.pos.z);
    await t.hold(['KeyW', 'ShiftLeft'], 1.5);
    const r = await t.ev(() => { const m = greybox.kit.mounts()[0].creature.pos, h = greybox.kit.hero.state.pos; return { dz: m.z, hy: h.y - m.y, hx: h.x - m.x, hz: h.z - m.z }; });
    t.ok(r.dz - z0 > 8 && r.hy > 1.5 && Math.hypot(r.hx, r.hz) < 1.5, 'galloping with her on its back: ' + JSON.stringify(r));
    await t.key('Space'); await t.step(0.4); await t.key('Space'); await t.down('Space'); await t.step(1.5); await t.up('Space');
    t.ok(await t.ev(() => { const c = greybox.kit.mounts()[0].creature; return c.state === 'fly' && c.pos.y > 3; }), 'flying');
    await t.ev(() => { const m = greybox.kit.mounts()[0]; greybox.gb.motion.teleport(m, m.creature.pos.x, 0, m.creature.pos.z); });
    await t.step(0.5);
    await t.key('KeyE'); await t.step(0.5);
    const off = await t.ev(() => ({ riding: greybox.kit.riding(), att: !!greybox.kit.hero.attached, y: greybox.kit.hero.state.pos.y }));
    t.ok(!off.riding && !off.att && off.y < 0.5, 'off again, on the ground: ' + JSON.stringify(off));
    await t.hold('KeyW', 1);
    t.ok(await t.ev(() => greybox.kit.riding()) === null, 'walking on her own');
  } }
] };
