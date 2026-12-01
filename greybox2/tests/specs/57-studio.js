// The studio: one box, faded options as you type (only things it can build), Create makes two versions with maps.
module.exports = { query: '?', config: { modules: { studio: true }, things: [], missions: [], triggers: [] }, tests: [
  { name: 'the options finish the sentence, and every place they offer is read back as that place', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, first = k.studioSuggest('a'), bad = [], none = k.studioSuggest('').length;
      for (const o of first.filter((q) => !/^(A|An) (spooky|cozy|epic)$/.test(q))) { const P = greybox.gb.pitch.planFromText(o); if (!P.genre) bad.push(o); }
      let t = 'A'; for (let i = 0; i < 7; i++) { const s = k.studioSuggest(t); if (!s.length) break; t = k.studioAccept(t, s[0]); }
      const P = greybox.gb.pitch.planFromText(t);
      return { none, first, partial: k.studioSuggest('A spooky cas'), lab: k.studioSuggest('lab'), chain: t, plan: { genre: P.genre, foes: P.foes.map((f) => f.kind), weather: P.weather, hour: P.hour, difficulty: P.difficulty }, bad };
    });
    t.ok(r.none === 0 && r.first.length >= 2 && /castle/.test(r.partial[0]) && /labyrinth/.test(r.lab[0]), JSON.stringify(r));
    t.ok(r.plan.genre === 'dungeon' && r.plan.foes[0] === 'grunt' && r.plan.weather === 'rain' && r.plan.hour === 22 && r.plan.difficulty === 'easy', 'chain: ' + JSON.stringify(r));
  } },
  { name: 'typing shows the faded options; tapping one fills it in; Create makes two versions with maps, kept on the device', run: async (t) => {
    const r = await t.ev(() => {
      const el = document.getElementById('studio'), ta = el.querySelector('#stPitch');
      ta.value = 'A spooky cas'; ta.dispatchEvent(new Event('input', { bubbles: true }));
      const opts = [...el.querySelectorAll('.opts button')].map((q) => q.textContent), ghost = el.querySelector('.ghost i').textContent, op = getComputedStyle(el.querySelector('.opts button')).opacity;
      el.querySelector('.opts button').click();
      const filled = el.querySelector('#stPitch').value, next = [...el.querySelectorAll('.opts button')].map((q) => q.textContent);
      el.querySelector('[data-a=create]').click();
      const cards = el.querySelectorAll('.game'), cv = el.querySelector('.game canvas');
      const px = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let lit = 0; for (let i = 0; i < px.length; i += 16) if (px[i] + px[i + 1] + px[i + 2] > 120) lit++;
      return { opts, ghost, op: +op, filled, next, cards: cards.length, lit, lib: JSON.parse(localStorage.getItem('greybox2-studio-library') || '[]').length, ideas: el.querySelectorAll('.idea,.chip,.tabs').length };
    });
    t.ok(/castle/.test(r.opts[0]) && /tle with/.test(r.ghost) && r.op < 0.7 && /^A spooky castle with locked doors, keys and a boss $/.test(r.filled) && /goblins/.test(r.next[0]), JSON.stringify(r));
    t.ok(r.cards === 2 && r.lib === 2 && r.lit > 20 && r.ideas === 0, JSON.stringify(r));
  } },
  { name: 'Get the HTML makes one page with the engine, three.js and the game inside', run: async (t) => {
    const r = await t.ev(async () => {
      greybox.kit.studioBuild('An epic arena with hordes of orcs. Hard.', 7);
      const h = await greybox.kit.studioHtml();
      const g = JSON.parse(h.match(/window\.GREYBOX_GAME = (.*?);<\/script>/)[1]);
      return { len: h.length, doctype: h.startsWith('<!doctype html>'), three: /REVISION/.test(h), engine: /GB\.module\('studio'/.test(h), studio: g.modules.studio, closes: (h.match(/<\/script>/g) || []).length };
    });
    t.ok(r.doctype && r.three && r.engine && r.len > 500000 && r.studio === false && r.closes === 4, JSON.stringify(r));
  } },
  { name: 'Play starts straight in the game; Studio in the menu comes back', run: async (t) => {
    await t.ev(() => { greybox.kit.studioCreate('A cozy village with a shop.'); greybox.kit.studioHome(true); document.querySelector('#studio [data-play]').click(); });
    await t.page.waitForFunction(() => window.greybox && window.greybox.test && greybox.gb, null, { timeout: 30000 });
    await t.ev(() => greybox.test.hold(true));
    await t.ev(() => greybox.test.step(5));
    t.ok(await t.ev(() => document.getElementById('studio').hidden), 'in the game');
    t.ok(await t.ev(() => { greybox.kit.studioHome(true); return !document.getElementById('studio').hidden && greybox.gb.frozen; }), 'studio again, world paused');
  } },
] };
