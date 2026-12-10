// Music and ambience: the game's theme, area themes, fight music, ambience beds, the volume settings.
const CFG = { modules: { health: true },
  music: { play: 'town', fight: 'battle', areas: [{ area: [20, -5, 30, 5], theme: 'cave' }], ambience: [{ kind: 'wind' }, { kind: 'birds', area: [-30, -30, -20, -20] }] },
  things: [{ type: 'enemy', kind: 'grunt', at: [0, 0, -40], route: [] }], missions: [], triggers: [{ when: { start: true }, do: [] }] };
module.exports = { query: '?', config: CFG, tests: [
  { name: 'the game theme plays once sound can start; walking into an area changes it; a fight takes over and fades back', run: async (t) => {
    await t.key('KeyZ'); await t.step(0.5);   // a key press lets the browser start sound
    const a = await t.ev(() => greybox.kit.musicState());
    t.ok(a.audio === 'running' && a.playing === 'town', JSON.stringify(a));
    await t.ev(() => greybox.kit.teleport(25, 0, 0)); await t.step(0.5);
    t.ok((await t.ev(() => greybox.kit.musicState())).playing === 'cave', 'the cave area');
    await t.ev(() => { greybox.kit.teleport(0, 0, -36); const e = greybox.kit.enemies()[0].c; e.enemy.mode = 'chase'; e.enemy.target = greybox.kit.hero; });
    await t.step(0.3);
    t.ok((await t.ev(() => greybox.kit.musicState())).playing === 'battle', 'fight music');
    await t.ev(() => { greybox.kit.teleport(0, 0, 0); greybox.kit.kill(greybox.kit.enemies()[0].c); });   // the fight is over
    await t.step(5);
    t.ok((await t.ev(() => greybox.kit.musicState())).playing === 'town', 'back to the town theme');
  } },
  { name: 'ambience beds rise inside their areas; a game can play its own theme', run: async (t) => {
    await t.key('KeyZ'); await t.step(2);
    const a = await t.ev(() => greybox.kit.musicState().ambience);
    t.ok(a.length === 2 && a[0].level > 0.4 && a[1].level < 0.05, 'wind everywhere, no birds here: ' + JSON.stringify(a));
    await t.ev(() => greybox.kit.teleport(-25, 0, -25)); await t.step(3);
    t.ok((await t.ev(() => greybox.kit.musicState().ambience))[1].level > 0.4, 'birds in the wood');
    const r = await t.ev(() => { greybox.kit.musicTheme('mine', { bpm: 90, ch: [[48, 0]], lead: ['c5:16'] }); greybox.kit.playMusic('mine'); return greybox.kit.musicState().playing; });
    t.ok(r === 'mine' && (await t.ev(() => greybox.kit.musicThemes().length)) >= 8, r);
  } }
] };
