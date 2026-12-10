// Movement blocks, the cast (characters as game file data with brains) and the character builder.
const B = '?boot=blank';
module.exports = { query: B, tests: [
  { name: 'a trampoline throws her up', run: async (t) => {
    await t.ev(() => { greybox.kit.trampoline(0, 0, 4, 3, 0.4, 3); greybox.kit.teleport(0, 3, 4); });
    let top = 0; for (let i = 0; i < 60; i++) { await t.frames(3); top = Math.max(top, await t.ev(() => greybox.kit.player.pos.y)); }
    t.ok(top > 3.5, 'bounced up to ' + top.toFixed(2));
  } },
  { name: 'a zipline carries her down', run: async (t) => {
    await t.ev(() => { greybox.kit.zipline([0, 6, 0], [0, 3, 20]); greybox.kit.teleport(0, 6 - 1.96, 1); });
    await t.frames(2);
    const on = await t.ev(() => !!greybox.kit.player.zip);
    await t.step(1);
    const z = await t.ev(() => greybox.kit.player.pos.z);
    t.ok(on && z > 3, 'riding the cable: z ' + z.toFixed(2));
  } },
  { name: 'game file characters: designs, brains, placed and saved', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit;
      k.design('guard', { name: 'Guard', body: 'man', height: 1.95, build: 0.8, movement: 'heavy' });
      k.place({ type: 'character', design: 'guard', at: [5, 0, 5], brain: 'patrol', route: [[5, 5], [5, 15]] });
      k.place({ type: 'character', design: 'guard', at: [-5, 0, 5], brain: 'follow' });
      const f = k.exportGame();
      return { n: k.characters().length, things: f.things.filter((q) => q.type === 'character').length, cast: Object.keys(f.cast), h: k.characters()[1].spec.body.height };
    });
    t.ok(r.n === 3 && r.things === 2, 'hero + 2 placed and recorded: ' + JSON.stringify(r));
    t.ok(r.cast[0] === 'guard' && r.h === 1.95, 'design used: ' + JSON.stringify(r));
    await t.step(4);
    const m = await t.ev(() => { const cs = greybox.kit.characters(); return { pz: cs[1].state.pos.z, fx: cs[2].state.pos.x }; });
    t.ok(m.pz > 9, 'the patrol walked its route: z ' + m.pz.toFixed(2));
    t.ok(m.fx > -2.6, 'the follower came to the hero: x ' + m.fx.toFixed(2));
  } },
  { name: 'the builder reshapes the hero live and saves her to the game file', run: async (t) => {
    await t.key('KeyB');
    const open = await t.ev(() => !document.getElementById('builderSheet').hidden);
    t.ok(open, 'B opens the builder');
    await t.ev(() => {
      const s = document.getElementById('builderSheet');
      s.querySelector('[data-body="child"]').click();
      const h = s.querySelector('[data-k="height"]'); h.value = 1.3; h.dispatchEvent(new Event('input', { bubbles: true }));
      const c = s.querySelector('[data-c="spine"]'); c.value = '#00ff88'; c.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await t.step(0.2);   // the rebuild waits for the next animation frame
    await new Promise((r) => setTimeout(r, 100));
    await t.step(0.1);
    const r = await t.ev(() => {
      document.querySelector('#builderSheet [data-act="save"]').click();
      const f = greybox.kit.exportGame(), h = greybox.kit.hero;
      return { saved: f.hero, height: h.spec.body.height, child: h.spec.body.body, joints: h.jointList.length, ragdollBones: Object.keys(h.rd.restDir).length };
    });
    t.ok(r.child === 'child' && Math.abs(r.height - 1.3) < 0.01, 'the hero is now a 1.3 m child: ' + JSON.stringify(r));
    t.ok(r.saved && r.saved.body === 'child' && r.saved.height === 1.3 && r.saved.colors.spine === 0x00ff88, 'saved: ' + JSON.stringify(r.saved));
    t.ok(r.joints === 81 && r.ragdollBones > 90, 'a whole new skeleton: ' + r.joints);
    await t.hold('KeyW', 0.6);
    t.ok(await t.ev(() => greybox.kit.player.pos.length()) > 0.5, 'and she still runs: ' + JSON.stringify(await t.ev(() => [greybox.kit.player.pos, greybox.kit.hero.moves, greybox.kit.hero.tune.jog, greybox.kit.player.act])));
    await t.key('KeyX'); await t.step(4);
    t.ok(await t.ev(() => !greybox.kit.hero.rd.on), 'and goes limp and gets up with her new bones');
  } },
  { name: 'a new design gets a preview, and Place one puts it in the world', run: async (t) => {
    await t.key('KeyB');
    await t.ev(() => { const sel = document.querySelector('#builderSheet [data-who]'); sel.value = '+'; sel.dispatchEvent(new Event('change', { bubbles: true })); });
    const n1 = await t.ev(() => greybox.kit.characters().length);
    t.ok(n1 === 2, 'a preview stands in front of her');
    await t.ev(() => document.querySelector('#builderSheet [data-act="place"]').click());
    await t.key('KeyB');
    const r = await t.ev(() => ({ n: greybox.kit.characters().length, f: greybox.kit.exportGame() }));
    t.ok(r.n === 2, 'preview gone, the placed one stays: ' + r.n);
    t.ok(r.f.cast.design1 && r.f.things.some((q) => q.type === 'character' && q.design === 'design1'), 'design and placement in the game file');
  } }
,
  { name: 'moves per design: faster, higher, and a move switched off', run: async (t) => {
    await t.ev(() => greybox.kit.teleport(-20, 0, -30));
    const jog = async () => { const a = await t.ev(() => greybox.kit.player.pos.z); await t.hold('KeyW', 1); const b = await t.ev(() => greybox.kit.player.pos.z); await t.step(1); return b - a; };
    const d0 = await jog();
    await t.key('KeyB');
    await t.ev(() => {
      const s = document.getElementById('builderSheet');
      const sp = s.querySelector('[data-mv="speed"]'); sp.value = 1.5; sp.dispatchEvent(new Event('input', { bubbles: true }));
      s.querySelector('[data-can="doubleJump"]').click();
    });
    await new Promise((r) => setTimeout(r, 100)); await t.step(0.1);
    await t.key('KeyB');
    const d1 = await jog();
    t.ok(d1 > d0 * 1.35, 'runs faster: ' + d0.toFixed(2) + ' -> ' + d1.toFixed(2));
    await t.key('Space'); await t.step(0.3); await t.key('Space'); await t.step(0.05);
    t.ok(!(await t.ev(() => { const a = greybox.kit.player.act; return a && a.type === 'djump'; })), 'no double jump');
    await t.step(1.5);
    const saved = await t.ev(() => { document.querySelector('#builderSheet [data-act="save"]'); greybox.gb.builder.state.cfg && 0; return greybox.kit.hero.moves; });
    t.ok(saved && saved.speed === 1.5 && saved.can.doubleJump === false, 'the hero has the design\'s moves: ' + JSON.stringify(saved));
  } }
] };
