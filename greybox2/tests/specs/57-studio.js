// The studio: describe a game, Build makes it with the kits, Preview plays it, Get the HTML makes one file.
module.exports = { query: '?', config: { modules: { studio: true }, things: [], missions: [], triggers: [] }, tests: [
  { name: 'the studio opens at start; Build makes a game from words and keeps it on the device', run: async (t) => {
    const r = await t.ev(() => {
      const el = document.getElementById('studio'); const shown = !el.hidden;
      el.querySelector('#stPitch').value = 'A cozy village called Mossbrook where you help the elder, collect coins and fight rats at night.';
      el.querySelector('[data-a=build]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      el.querySelector('[data-a=build]').click();
      const kept = JSON.parse(localStorage.getItem('greybox2-studio-current') || 'null');
      return { shown, title: el.querySelector('.card b') && el.querySelector('.card b').textContent, preview: !!el.querySelector('[data-a=preview]'), html: !!el.querySelector('[data-a=html]'),
        kept: kept && kept.title, pitch: kept && kept.pitch, things: kept && kept.things.length };
    });
    t.ok(r.shown, 'open at start');
    t.ok(/Mossbrook/.test(r.title) && r.preview && r.html, JSON.stringify(r));
    t.ok(r.kept === r.title && /Mossbrook/.test(r.pitch) && r.things > 5, 'kept: ' + JSON.stringify(r));
  } },
  { name: 'Get the HTML makes one page with the engine, three.js and the game inside', run: async (t) => {
    const r = await t.ev(async () => {
      greybox.kit.studioBuild('An epic arena with hordes of orcs. Hard.', 7);
      const h = await greybox.kit.studioHtml();
      const g = JSON.parse(h.match(/window\.GREYBOX_GAME = (.*?);<\/script>/)[1]);
      return { len: h.length, doctype: h.startsWith('<!doctype html>'), three: /REVISION/.test(h), engine: /GB\.module\('studio'/.test(h), title: g.title, studio: g.modules.studio,
        scripts: (h.match(/<script>/g) || []).length, closes: (h.match(/<\/script>/g) || []).length };
    });
    t.ok(r.doctype && r.three && r.engine && r.len > 500000, JSON.stringify(r));
    t.ok(r.studio === false && r.closes === 4, JSON.stringify(r));
  } },
  { name: 'after Preview the page starts straight in the game; Studio in the menu comes back', run: async (t) => {
    await t.ev(() => { sessionStorage.setItem('greybox2-studio-play', '1'); location.reload(); });
    await t.page.waitForFunction(() => window.greybox && window.greybox.test && greybox.gb, null, { timeout: 30000 });
    await t.ev(() => greybox.test.hold(true));
    await t.ev(() => greybox.test.step(5));
    const hidden = await t.ev(() => document.getElementById('studio').hidden);
    t.ok(hidden, 'in the game');
    const back = await t.ev(() => { greybox.kit.studioHome(true); return !document.getElementById('studio').hidden && greybox.gb.frozen; });
    t.ok(back, 'studio again, world paused');
  } },
] };
