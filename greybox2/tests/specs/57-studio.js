// The studio: Simple and Custom, ideas it can really build, what it understood, two versions with maps, the library.
module.exports = { query: '?', config: { modules: { studio: true }, things: [], missions: [], triggers: [] }, tests: [
  { name: 'every place in Custom writes words that the prompter reads back as that place', run: async (t) => {
    const r = await t.ev(() => {
      const st = greybox.gb.studio, bad = [], places = ['dungeon', 'keep', 'maze', 'town', 'island', 'fields', 'arena', 'course', 'tower', 'rooftops', 'sky', 'obstacle'];
      for (const p of places) { st.S.custom.place = p; const u = greybox.kit.studioUnderstand(greybox.gb.studio.S.mode === 'x' ? '' : (function () { const el = document.getElementById('studio'); el.querySelector('[data-mode=custom]').click(); el.querySelector('[data-set="place:' + p + '"]').click(); return el.querySelector('#stPitch').value; })()); if (!u || u.place !== p) bad.push(p + ' -> ' + (u && u.place)); }
      const ideas = greybox.kit.studioIdeas(40, 7), unread = ideas.filter((q) => { const u = greybox.kit.studioUnderstand(q); return !u || !u.place || u.nope.length; });
      return { bad, unread, sample: ideas.slice(0, 3) };
    });
    t.ok(!r.bad.length, 'places: ' + r.bad.join(', '));
    t.ok(!r.unread.length, 'ideas not read back: ' + r.unread.slice(0, 3).join(' | ') + ' ' + JSON.stringify(r.sample));
  } },
  { name: 'Simple: it shows what it understood and what it cannot build yet; Create makes two versions with maps, kept in the library', run: async (t) => {
    const r = await t.ev(() => new Promise((done) => {
      const el = document.getElementById('studio'), ta = el.querySelector('#stPitch');
      ta.value = 'A spooky castle with locked doors and a boss, full of goblins, at night. Also cars.'; ta.dispatchEvent(new Event('input', { bubbles: true }));
      setTimeout(() => {
        const got = [...el.querySelectorAll('.got')].map((q) => q.textContent), nope = (el.querySelector('.nope') || {}).textContent || '';
        el.querySelector('[data-a=create]').click();
        const cards = el.querySelectorAll('.song'), cv = el.querySelector('.song canvas');
        const px = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let lit = 0; for (let i = 0; i < px.length; i += 16) if (px[i] + px[i + 1] + px[i + 2] > 120) lit++;
        const lib = JSON.parse(localStorage.getItem('greybox2-studio-library') || '[]');
        done({ got, nope, cards: cards.length, lit, lib: lib.length, titles: [...el.querySelectorAll('.song b')].map((q) => q.textContent), tags: (el.querySelector('.song .tags') || {}).textContent });
      }, 700);
    }));
    t.ok(r.got.some((q) => /Castle with keys/.test(q)) && r.got.some((q) => /goblin/.test(q)) && /driving/.test(r.nope), 'understood: ' + JSON.stringify(r));
    t.ok(r.cards === 2 && r.lib === 2 && r.lit > 20 && /Castle with keys/.test(r.tags), 'made: ' + JSON.stringify(r));
  } },
  { name: 'Get the HTML makes one page with the engine, three.js and the game inside', run: async (t) => {
    const r = await t.ev(async () => {
      greybox.kit.studioBuild('An epic arena with hordes of orcs. Hard.', 7);
      const h = await greybox.kit.studioHtml();
      const g = JSON.parse(h.match(/window\.GREYBOX_GAME = (.*?);<\/script>/)[1]);
      return { len: h.length, doctype: h.startsWith('<!doctype html>'), three: /REVISION/.test(h), engine: /GB\.module\('studio'/.test(h), title: g.title, studio: g.modules.studio,
        closes: (h.match(/<\/script>/g) || []).length };
    });
    t.ok(r.doctype && r.three && r.engine && r.len > 500000 && r.studio === false && r.closes === 4, JSON.stringify(r));
  } },
  { name: 'Play starts straight in the game; Studio in the menu comes back', run: async (t) => {
    await t.ev(() => { const el = document.getElementById('studio'); greybox.kit.studioCreate('A cozy village with a shop.'); greybox.kit.studioHome(true); el.querySelector('[data-play]').click(); });
    await t.page.waitForFunction(() => window.greybox && window.greybox.test && greybox.gb, null, { timeout: 30000 });
    await t.ev(() => greybox.test.hold(true));
    await t.ev(() => greybox.test.step(5));
    t.ok(await t.ev(() => document.getElementById('studio').hidden), 'in the game');
    t.ok(await t.ev(() => { greybox.kit.studioHome(true); return !document.getElementById('studio').hidden && greybox.gb.frozen; }), 'studio again, world paused');
  } },
] };
