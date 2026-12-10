// The Character Maker: brief, sliders, library, the cost estimate, and Claude (a stand-in here) writing and checking.
const tap = (sel) => `(() => { const el = document.querySelector(${JSON.stringify(sel)}); el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return true; })()`;
module.exports = { query: '?', config: { modules: { maker: true }, things: [], missions: [], triggers: [] }, tests: [
  { name: 'the maker opens with a character on the stage; Build reads the brief; a slider reshapes it', run: async (t) => {
    await t.step(0.3);
    t.ok(await t.ev(() => !!document.getElementById('maker') && greybox.gb.looks.SKINS.has(greybox.kit.hero)), 'panel and skinned character');
    await t.ev(() => { const el = document.querySelector('[data-b=proportions]'); el.value = 'man, 1.95 m, 8 heads'; el.dispatchEvent(new Event('input', { bubbles: true }));
      const h = document.querySelector('[data-b=hair]'); h.value = 'red mohawk'; h.dispatchEvent(new Event('input', { bubbles: true })); });
    await t.ev(tap('[data-a=build]'));
    const a = await t.ev(() => greybox.kit.makerLook());
    t.ok(a.body === 'man' && a.height === 1.95 && a.headsTall === 8 && a.hair.style === 'mohawk', JSON.stringify([a.body, a.height, a.hair]));
    await t.ev(() => { greybox.kit.makerTab('adjust'); const r = document.querySelector('input[data-p=fat]'); r.value = '0.9'; r.dispatchEvent(new Event('input', { bubbles: true })); });
    await t.ev(() => new Promise((r) => setTimeout(r, 200)));   // the rebuild waits for the slider to settle
    t.ok(await t.ev(() => greybox.kit.makerLook().fat === 0.9 && greybox.kit.look().fat === 0.9), 'the slider changed the body');
  } },
  { name: 'the estimate: cheaper on Quick, dearer on Best, pictures add tokens', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, q = k.makerEstimate('brief', 'quick'), d = k.makerEstimate('brief', 'default'), b = k.makerEstimate('brief', 'complex');
      const M = greybox.gb.maker.M; M.refInfo = { w: 800, h: 1000, bytes: 1234, url: '' }; M.ref = new Blob(['x']);
      const withPic = k.makerEstimate('brief', 'default'), check = k.makerEstimate('check', 'default');
      return { q: q.high, d: d.high, b: b.high, tin: d.tin, pic: withPic.tin, check: check.tin, imgs: check.images };
    });
    t.ok(r.q < r.d && r.d < r.b, 'by model: ' + JSON.stringify(r));
    t.ok(r.pic > r.tin + 900 && r.check > r.pic && r.imgs === 2, 'pictures: ' + JSON.stringify(r));
  } },
  { name: 'Claude writes the look from a description: shown the estimate first, values kept in range, the brief filled in', run: async (t) => {
    await t.ev(() => {
      window.SENT = [];
      const sample = Object.assign(async () => ({ text: '' }), {
        limits: async () => ({ maxPromptBytes: 262144, images: { maxCount: 5, maxInputBytes: 5e6, mediaTypes: ['image/jpeg'] } }),
        json: async (input, opts) => { window.SENT.push({ input, images: (opts.images || []).length, tier: opts.modelTier });
          if (/reference picture of a character/.test(input)) return { changes: { hair: { style: 'afro' }, muscle: 0.8 }, notes: ['Bigger hair', 'More muscle'] };
          return { brief: { name: 'Old Boxer', proportions: 'man, 7 heads', hair: 'buzz' }, look: { name: 'Old Boxer', body: 'man', headsTall: 7, hair: { style: 'buzz' }, face: { jaw: 9, nose: 'big' }, colors: { top: '#123456', skin: 'red' } } }; } });
      window.claude = { use: async (n) => (n === 'sample' ? sample : null) };
      greybox.kit.makerTab('claude');
    });
    await t.step(0.2);
    await t.ev(() => { const d = document.getElementById('mk-desc'); d.value = 'an old boxer'; d.dispatchEvent(new Event('input', { bubbles: true })); });
    await t.ev(tap('[data-a="ask:brief"]'));
    t.ok(await t.ev(() => !!document.querySelector('[data-a="send:brief"]') && window.SENT.length === 0), 'the estimate is shown and nothing is sent yet');
    await t.ev(tap('[data-a="send:brief"]'));
    for (let i = 0; i < 20 && !(await t.ev(() => window.SENT.length)); i++) await t.step(0.1);
    await t.step(0.3);
    const L = await t.ev(() => greybox.kit.makerLook());
    t.ok(L.name === 'Old Boxer' && L.body === 'man' && L.hair.style === 'buzz' && L.colors.top === '#123456', 'applied: ' + JSON.stringify([L.name, L.hair, L.colors.top]));
    t.ok(L.face.jaw === 1.8 && L.face.nose === 1 && L.colors.skin !== 'red', 'out-of-range values clamped or ignored');
    t.ok(await t.ev(() => greybox.gb.maker.M.brief.name === 'Old Boxer' && window.SENT[0].tier === 'default' && /an old boxer/.test(window.SENT[0].input)), 'the brief filled in');
    t.ok(await t.ev(() => greybox.gb.maker.M.total.calls === 1 && greybox.gb.maker.M.total.cost > 0), 'counted in the session total');
  } },
  { name: 'Check against my picture sends the reference and turnaround shots, and applies the corrections', run: async (t) => {
    await t.ev(() => {
      window.SENT = [];
      const sample = Object.assign(async () => ({ text: '' }), { limits: async () => ({ images: { maxCount: 5 } }),
        json: async (input, opts) => { window.SENT.push({ input, images: (opts.images || []).length }); return { changes: { hair: { style: 'afro' }, muscle: 0.8 }, notes: ['Bigger hair', 'More muscle'] }; } });
      window.claude = { use: async (n) => (n === 'sample' ? sample : null) };
      const M = greybox.gb.maker.M; M.ref = new Blob(['x'], { type: 'image/jpeg' }); M.refInfo = { w: 600, h: 800, bytes: 1, url: '' };
      greybox.kit.makerTab('claude');
    });
    await t.step(0.2);
    await t.ev(tap('[data-a="ask:check"]')); await t.ev(tap('[data-a="send:check"]'));
    for (let i = 0; i < 30 && !(await t.ev(() => !!document.querySelector('[data-a=applyChanges]'))); i++) await t.step(0.1);
    t.ok(await t.ev(() => window.SENT.length === 1 && window.SENT[0].images === 2), 'two pictures sent');
    await t.ev(tap('[data-a=applyChanges]')); await t.step(0.2);
    const L = await t.ev(() => greybox.kit.makerLook());
    t.ok(L.hair.style === 'afro' && L.muscle === 0.8, JSON.stringify([L.hair.style, L.muscle]));
  } },
  { name: 'the library: save here, load back, and a cast design to copy into a game', run: async (t) => {
    const r = await t.ev(() => {
      greybox.kit.makerSet({ name: 'Libby', hair: { style: 'bun' } }); greybox.kit.makerTab('library');
      document.querySelector('[data-a=save]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      greybox.kit.makerSet({ name: 'Other' });
      greybox.kit.makerTab('library');
      document.querySelector('[data-a=load][data-n=Libby]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      const design = JSON.parse(document.getElementById('mk-design').value);
      greybox.kit.deleteLook('Libby');
      return { name: greybox.kit.makerLook().name, bun: greybox.kit.makerLook().hair.style, design: !!design.look && design.headK > 0 };
    });
    t.ok(r.name === 'Libby' && r.bun === 'bun' && r.design, JSON.stringify(r));
  } }
] };
