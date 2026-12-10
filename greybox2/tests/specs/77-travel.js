// Travel: signposts are found by walking up, point at each other, fast travel to found places, and the compass bar.
const base = (things, extra) => Object.assign({ missions: [], triggers: [], things }, extra || {});
const POSTS = [{ type: 'signpost', at: [0, 4], name: 'Mill' }, { type: 'signpost', at: [25, 0], name: 'Bridge' }, { type: 'signpost', at: [-20, -20], name: 'Tower' }];
module.exports = { query: '?', tests: [
  { name: 'walking up to a signpost finds it; each points at two others', config: base(POSTS), run: async (t) => {
    await t.step(0.3);
    t.ok(await t.ev(() => greybox.kit.places().filter((p) => p.found).length === 0), 'none found at the start');
    await t.ev(() => greybox.kit.teleport(0, 0.2, 2)); await t.step(0.3);
    const r = await t.ev(() => ({ found: greybox.kit.places().filter((p) => p.found).map((p) => p.name), arms: greybox.gb.travel.PLACES.map((P) => P.arms.length) }));
    t.ok(r.found.join() === 'Mill' && r.arms.every((n) => n === 2), JSON.stringify(r));
  } },
  { name: 'fast travel goes to a found place only; found places survive save and load', config: base(POSTS), run: async (t) => {
    await t.ev(() => { greybox.kit.findPlace('Bridge'); greybox.kit.save('t'); });
    t.ok(await t.ev(() => !greybox.kit.travelTo('Tower')), 'not to an unfound place');
    await t.ev(() => greybox.kit.travelTo('Bridge'));
    await t.ev(() => new Promise((r) => setTimeout(r, 600))); await t.step(0.2);
    const p = await t.ev(() => greybox.kit.hero.state.pos);
    t.ok(Math.hypot(p.x - 25, p.z) < 3.5, 'at the bridge: ' + p.x.toFixed(1) + ',' + p.z.toFixed(1));
    await t.ev(() => { greybox.gb.travel.PLACES.forEach((P) => { P.found = false; }); greybox.kit.load('t'); });
    t.ok(await t.ev(() => greybox.kit.places().find((q) => q.name === 'Bridge').found), 'remembered after load');
  } },
  { name: 'the compass shows the directions and found places the way the camera looks', config: base(POSTS), run: async (t) => {
    await t.ev(() => { greybox.kit.findPlace('Bridge'); greybox.kit.teleport(0, 0.2, 0); greybox.gb.camera.cam.yaw = -Math.PI / 2; });
    await t.step(0.5);
    const r = await t.ev(() => { const b = document.getElementById('gbCompass'); return { on: getComputedStyle(b).display, text: b.textContent, w: b.clientWidth, x: Array.from(b.children).filter((e) => /Bridge/.test(e.textContent)).map((e) => parseFloat(e.style.left)) }; });
    t.ok(r.on === 'block' && /Bridge/.test(r.text) && r.x.length === 1 && Math.abs(r.x[0] - r.w / 2) < r.w * 0.2, JSON.stringify(r));
  } }
] };
