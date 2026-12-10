// Post: screen looks over the whole picture (one shader), eased changes, low-res, transitions.
const things = [{ type: 'box', at: [0, 0, -6], size: [6, 3, 1], color: '#c03030' }, { type: 'box', at: [-4, 0, -5], size: [2, 2, 2], color: '#30a040' }];
module.exports = { query: '?', tests: [
  { name: 'no look: the post kit stays off and costs nothing', config: { missions: [], triggers: [], things }, run: async (t) => {
    await t.step(0.3);
    const s = await t.ev(() => greybox.kit.postState());
    t.ok(!s.on, 'off: ' + JSON.stringify(s));
  } },
  { name: 'a look from the game file draws through the shader; noir is grey; retro draws small with hard pixels', config: { missions: [], triggers: [], things, post: { look: 'noir' } }, run: async (t) => {
    await t.step(0.5);
    const a = await t.ev(() => ({ s: greybox.kit.postState(), px: greybox.gb.post.sample(0.5, 0.55) }));
    t.ok(a.s.on && a.s.look === 'noir' && a.s.values.sat === 0, 'noir on: ' + JSON.stringify(a.s));
    t.ok(a.px && Math.abs(a.px[0] - a.px[1]) < 0.03 && Math.abs(a.px[1] - a.px[2]) < 0.03 && a.px[0] > 0.02, 'grey picture: ' + JSON.stringify(a.px));
    await t.ev(() => greybox.kit.postLook('retro', 0));
    await t.step(0.2);
    const b = await t.ev(() => greybox.kit.postState());
    t.ok(b.lines === 240 && b.size[1] === 240 && b.values.dither === 31, 'retro small: ' + JSON.stringify(b));
  } },
  { name: 'changes ease over time; a transition calls back in the middle and comes back; postOff hands drawing back', config: { missions: [], triggers: [], things }, run: async (t) => {
    await t.ev(() => greybox.kit.post({ vignette: 0.8, grain: 0.1 }, 2));
    await t.step(0.5);
    const mid = await t.ev(() => greybox.kit.postState().values.vignette);
    await t.step(3);
    const end = await t.ev(() => greybox.kit.postState().values.vignette);
    t.ok(mid > 0.1 && mid < 0.75 && Math.abs(end - 0.8) < 0.01, 'eased: ' + mid + ' -> ' + end);
    await t.ev(() => { window.MID = 0; greybox.kit.postTransition('fade', 1, () => { window.MID = greybox.kit.postState().values.bright; }); });
    await t.step(0.3); const dark = await t.ev(() => greybox.kit.postState().values.bright);
    await t.step(2.5);
    const r = await t.ev(() => ({ mid: window.MID, back: greybox.kit.postState().values.bright }));
    t.ok(dark < 0.9 && r.mid < 0.3 && r.back > 0.98, 'fade out and back: ' + dark + ' ' + JSON.stringify(r));
    await t.ev(() => greybox.kit.postOff());
    t.ok(!(await t.ev(() => greybox.kit.postState().on)), 'off again');
  } },
  { name: 'prompt words pick a look; Change it switches or removes it', config: { missions: [], triggers: [], things }, run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, pi = greybox.gb.pitch;
      const looks = ['a black and white detective town', 'a found footage horror house', 'a ps1 style dungeon', 'a dreamy island', 'a comic book city', 'a cozy village'].map((x) => pi.planFromText(x).post);
      const g = k.pitchToGame('a cinematic village', 3); const game = g.game || g;
      const P = pi.planFromText('a cozy village'); const a = k.changePlan(P, 'make it look like an old vhs tape'); const b = k.changePlan(a.plan, 'remove the filter'); const c = k.changePlan(P, 'make it noir');
      return { looks, file: game.post, a: a.plan.post, b: b.plan.post, c: c.plan.post }; });
    t.ok(r.looks.join() === 'noir,vhs,retro,dream,comic,', 'words: ' + r.looks.join());
    t.ok(r.file && r.file.look === 'film', 'in the game file: ' + JSON.stringify(r.file));
    t.ok(r.a === 'vhs' && !r.b && r.c === 'noir', 'change it: ' + JSON.stringify(r));
  } }
] };
