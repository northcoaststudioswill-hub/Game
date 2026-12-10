// Save safety (the save before, this morning's), pixel portraits in the talk box, and the glitch look.
module.exports = { query: '?', tests: [
  { name: 'a damaged save falls back to the one before it', config: { missions: [], triggers: [], things: [] }, run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit; k.clearSave(); k.teleport(3, 0, 3); greybox.test.seconds(0.3); k.save();
      k.teleport(-6, 0, 5); greybox.test.seconds(0.3); k.save(); const b = k.saveBackups();
      const key = Object.keys(localStorage).find((x) => !x.includes('~') && localStorage.getItem(x + '~prev')); localStorage.setItem(key, '{"pos": [1, 2'); 
      k.teleport(0, 0, 0); greybox.test.seconds(0.2); const ok = k.load(); greybox.test.seconds(0.2); const p = k.hero.state.pos; return { b, ok, x: Math.round(p.x), z: Math.round(p.z) }; });
    t.ok(r.b.now && r.b.prev && r.b.day, 'backups kept: ' + JSON.stringify(r.b));
    t.ok(r.ok && r.x === 3 && r.z === 3, 'loaded the save before: ' + JSON.stringify(r));
  } },
  { name: 'portraits: the same name gives the same face; the talk box shows one', config: { missions: [], triggers: [], things: [{ type: 'npc', at: [0, 0, 2], name: 'Miller', dialogue: 'hi' }], dialogues: { hi: { start: 'a', nodes: { a: { text: 'Hello there.' } } } } }, run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit, a = k.portrait('Miller'), b = k.portrait('Miller'), c = k.portrait('Baker');
      k.talk('hi', { name: 'Miller' }); greybox.test.seconds(0.2); const bg = getComputedStyle(document.querySelector('#talk .pf')).backgroundImage;
      return { same: a === b, diff: a !== c, png: a.startsWith('data:image/png'), bg: bg.slice(0, 30) }; });
    t.ok(r.same && r.diff && r.png && /url\(/.test(r.bg), 'portraits: ' + JSON.stringify(r));
  } },
  { name: 'the glitch look tears the picture; a glitch burst fades back', config: { missions: [], triggers: [], things: [] }, run: async (t) => {
    const r = await t.ev(() => { const k = greybox.kit; k.postLook('glitch', 0); const a = k.postState().values.tear; k.postLook('clean', 0); k.postGlitch(0.5, 0.9); greybox.test.step(2);
      const b = k.postState().values.tear; greybox.test.step(60); return { a, b, c: k.postState().values.tear, word: greybox.gb.pitch.planFromText('a glitchy simulation escape').post }; });
    t.ok(r.a > 0.3 && r.b > 0.5 && r.c === 0 && r.word === 'glitch', 'glitch: ' + JSON.stringify(r));
  } }
] };
