// The engine boots from its game file, starts its modules in layers, and runs the loop in phases.
module.exports = { tests: [
  { name: 'boots: core modules on, the game file placed, the loop running', run: async (t) => {
    const r = await t.ev(() => {
      const gb = greybox.gb;
      return { mods: Object.assign({}, gb.modules), things: gb.game.things.length, solids: gb.level.solids.length, title: document.title,
        format: greybox.format, frame: gb.time.frame, pools: gb.level.POOLS.length, movers: gb.level.MOVERS.length };
    });
    for (const m of ['render', 'ui', 'input', 'level', 'camera', 'tune']) t.ok(r.mods[m] === true, m + ' is on');
    t.ok(r.title === 'Greybox 2', 'title from the game file: ' + r.title);
    t.ok(r.things === 56, 'game file things: ' + r.things);
    t.ok(r.pools === 1 && r.movers === 2, 'a pool, a mover and a lift: ' + r.pools + ', ' + r.movers);
    t.ok(r.solids >= 4 + 8 + 5 + 1, 'walls, pieces, pool rims and the mover are solid: ' + r.solids);
    const clashes = await t.ev(() => greybox.kitClashes);
    t.ok(!clashes.length, 'no two modules give the same kit name: ' + clashes.join(', '));
    const f0 = r.frame; await t.step(1);
    t.ok(await t.ev(() => greybox.gb.time.frame) - f0 === 60, 'one second is 60 frames');
  } },
  { name: 'moving platform goes up and comes back down', run: async (t) => {
    const y = () => t.ev(() => greybox.gb.level.MOVERS[0].solid.y0);
    t.near(await y(), 0, 0.01, 'starts at the bottom');
    await t.step(5); t.near(await y(), 5, 0.05, 'at the top after half its 10 s period');
    await t.step(5); t.near(await y(), 0, 0.05, 'back down after a whole period');
  } },
  { name: 'game file round trip: export, change, reload as data', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit;
      k.place({ type: 'box', at: [10, 0, 10], size: [2, 1, 2], color: '#c7ab8a' });   // an editor placing a block
      k.box(-10, 0, -10, 1, 1, 1);                                                    // game code: not recorded
      k.set('camera', 'dist', 6);
      const out = k.exportGame();
      return { n: out.things.length, last: out.things[out.things.length - 1], cam: out.settings.camera, fmt: out.format, file: k.gameFile().slice(0, 23) };
    });
    t.ok(r.n === 57, 'the placed block is recorded, the code one is not: ' + r.n);
    t.ok(r.last.type === 'box' && r.last.at[0] === 10, 'recorded as data: ' + JSON.stringify(r.last));
    t.ok(r.cam && r.cam.dist === 6, 'changed settings are saved: ' + JSON.stringify(r.cam));
    t.ok(r.fmt === 1 && r.file === 'window.GREYBOX_GAME = {', 'format and file: ' + r.fmt + ' ' + r.file);
    const removed = await t.ev(() => { const k = greybox.kit, g = greybox.gb.game; const s = g.things[g.things.length - 1]; const n = greybox.gb.level.solids.length; k.unplace(s); return [g.things.length, n - greybox.gb.level.solids.length]; });
    t.ok(removed[0] === 56 && removed[1] === 1, 'unplace takes it out of the world and the file: ' + removed);
  } },
  { name: 'an old greybox config upgrades to a game file', run: async (t) => {
    const g = await t.ev(() => greybox.upgrade({ title: 'Old', modules: { city: false }, hero: { body: 'man' }, items: { start: ['bat'] } }));
    t.ok(g.format === 1 && g.title === 'Old' && g.modules.city === false && g.hero.body === 'man' && g.items.start[0] === 'bat' && Array.isArray(g.things), 'upgraded: ' + JSON.stringify(g));
  } },
  { name: 'a blank boot has no game file things', query: '?boot=blank', run: async (t) => {
    const n = await t.ev(() => greybox.gb.game.things.length);
    t.ok(n === 0, 'blank: ' + n);
  } },
  { name: 'actions: keys, held, when, hints and the controls list', run: async (t) => {
    await t.ev(() => {
      const inp = greybox.gb.input;
      window.__log = [];
      inp.action('hop', { keys: ['Space'], pad: 0, hint: 'hop', held: true, touch: { label: 'HOP', slot: 'jump' } });
      inp.action('wave', { keys: ['KeyQ'], hint: 'wave', when: () => window.__canWave });
      greybox.gb.phase('think', () => { const p = inp.one; if (p.pressed('hop')) __log.push('hop'); if (p.held('hop')) __log.push('held'); if (p.pressed('wave')) __log.push('wave'); });
    });
    await t.down('Space'); await t.frames(3); await t.up('Space'); await t.frames(2);
    await t.key('KeyQ');
    await t.ev(() => { window.__canWave = true; });
    await t.key('KeyQ');
    const r = await t.ev(() => { document.getElementById('bHelp').click(); const txt = document.getElementById('controlsSheet').textContent; document.getElementById('bHelp').click();
      return { log: __log.join(','), hints: txt, touch: !!document.getElementById('b-hop') }; });
    t.ok(r.log.startsWith('hop,held,held,held') && r.log.split('hop').length === 2, 'pressed once, held while down: ' + r.log);
    t.ok(r.log.split('wave').length === 2, 'wave only once when allowed: ' + r.log);
    t.ok(/hopSpace/.test(r.hints.replace(/\s+/g, '')), 'the Controls list is made from the bindings');
    t.ok(r.touch, 'touch button made');
  } },
  { name: 'tune sheet lists every module setting', run: async (t) => {
    const r = await t.ev(() => { document.getElementById('bTune').click(); const s = document.getElementById('tuneSheet'); return { open: !s.hidden, n: s.querySelectorAll('input[type=range]').length }; });
    t.ok(r.open && r.n >= 6, 'tune open with sliders: ' + JSON.stringify(r));
  } }
,
  { name: 'a new game from new_game.py boots with its own game file and code', game: true, run: async (t) => {
    await t.step(1);
    const r = await t.ev(() => ({ title: document.title, things: greybox.gb.game.things.length, toast: document.getElementById('toast').textContent,
      poles: greybox.gb.motion.POLES.length, bars: greybox.gb.motion.BARS.length, zips: greybox.gb.motion.ZIPS.length }));
    t.ok(r.title === 'Testgame', 'title from the name: ' + r.title);
    t.ok(r.things === 56 && r.poles === 1 && r.bars === 1 && r.zips === 1, 'the template playground: ' + JSON.stringify(r));
    t.ok(/Welcome/.test(r.toast), 'its game.js ran: ' + r.toast);
  } }
] };
