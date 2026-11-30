// The security Tech: sees a visible shift, jams powers, drops a net that she can rip free of.
module.exports = { tests: [
  { name: 'a Tech spots her, nets her, and mashing jump frees her', config: { noShowcaseCrew: true }, run: async (t) => {
    await t.ev(() => { const tc = greybox.peds.find((p) => p.role); window.TC = tc; tc.pos.set(65, 0.15, 15); tc.state = 'walk'; tc.vel.set(0, 0, 0); tc.yaw = 0; tc.tech.state = 'patrol';
      greybox.player.pos.set(60, 0.15, 21); for (const p of greybox.peds) if (!p.role) p.pos.set(52, 0.15, 39); });
    await t.step(0.5);
    await t.key('KeyL');   // cat legs: something to report
    let netted = false;
    for (let i = 0; i < 40 && !netted; i++) { await t.step(1); netted = await t.ev(() => !!greybox.player.act && greybox.player.act.type === 'netted'); }
    t.ok(await t.ev(() => TC.tech.state !== 'patrol'), 'the Tech reacted: ' + await t.ev(() => TC.tech.state));
    t.ok(netted, 'netted within 40 s');
    for (let i = 0; i < 10; i++) await t.key('Space', 0.05);
    await t.step(1);
    t.ok(await t.ev(() => !greybox.player.act || greybox.player.act.type !== 'netted'), 'ripped free');
  } }
] };
