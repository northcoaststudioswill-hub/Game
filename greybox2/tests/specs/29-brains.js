// The brain and path editor: pick a character in Edit, give it a patrol route, watch it walk it.
const CFG = { things: [{ type: 'character', design: { name: 'Guard', body: 'man' }, at: [0, 0, -4], brain: 'idle' }], missions: [], triggers: [] };
const tap = (t, a) => t.ev((a) => { const el = document.querySelector('#editor [data-a="' + a + '"]'); if (!el) return false; el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return true; }, a);
const guard = 'greybox.kit.exportGame().things.find((q) => q.type === "character")';
module.exports = { query: '?', config: CFG, tests: [
  { name: 'pick him, give him a three-point route, and he walks it when you play', run: async (t) => {
    await t.ev(() => { greybox.kit.edit(true); greybox.kit.editPick(greybox.kit.config.things[0]); });
    t.ok(await tap(t, 'x:brain'), 'the brain button is on the panel');
    for (const [x, z] of [[0, -4], [6, -4], [6, 2]]) { await t.ev(([x, z]) => greybox.kit.editCursor(x, 0, z), [x, z]); await tap(t, 'x:point'); }
    const s = await t.ev(new Function('return ' + guard));
    t.ok(s.brain === 'patrol' && s.route.length === 3, 'patrol with 3 points: ' + JSON.stringify(s));
    await t.frames(2);
    t.ok(await t.ev(() => greybox.kit.routeLines()) >= 4, 'the route is drawn');
    await tap(t, 'x:faster'); await tap(t, 'x:faster');
    await t.ev(() => greybox.kit.edit(false));
    await t.step(6);
    const p = await t.ev(() => greybox.kit.characters().find((c) => c.name === 'Guard').state.pos.toArray());
    t.ok(p[0] > 3, 'walking the route: ' + p.map((v) => v.toFixed(1)));
  } },
  { name: 'a wander area round the cursor, bigger', run: async (t) => {
    await t.ev(() => { greybox.kit.edit(true); greybox.kit.editPick(greybox.kit.config.things[0]); greybox.kit.editCursor(10, 0, 10); });
    await tap(t, 'x:area'); await tap(t, 'x:bigger');
    const s = await t.ev(new Function('return ' + guard));
    t.ok(s.brain === 'wander' && s.area[0] === 4 && s.area[2] === 16, 'wander in 12 x 12 m: ' + JSON.stringify(s.area));
  } }
] };
