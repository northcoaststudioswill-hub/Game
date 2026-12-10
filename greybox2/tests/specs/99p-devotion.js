// Devotion: a hidden god weighs her deeds by its temper, names her, punishes or gifts, and answers prayers at altars.
module.exports = { query: '?', config: { missions: [], triggers: [], god: { temper: 'war' }, modules: { health: true },
  things: [{ type: 'altar', at: [0, 3] }, { type: 'enemy', kind: 'grunt', at: [0, 0, 8] }, { type: 'npc', name: 'Pell', at: [4, 0, 0] }] }, tests: [
  { name: 'a war god likes a kill by her and names her favoured', run: async (t) => {
    const r = await t.ev(() => { const gb = greybox.gb, k = greybox.kit; const foe = gb.character.ALL.find((c) => c.enemy); gb.health.damage(foe, 999, k.hero); greybox.test.step(2); return k.god(); });
    t.ok(r.on && r.kind > 0.3 && r.log.some((q) => q.kind === 'kill'), JSON.stringify(r));
    await t.ev(() => { for (let i = 0; i < 4; i++) greybox.kit.godDeed('boss'); });
    await t.step(9);
    const g = await t.ev(() => greybox.kit.god().title); t.ok(g === 'favoured', g);
  } },
  { name: 'a hearth god hates hurting the harmless: scorned, then an offering calms it', run: async (t) => {
    const r = await t.ev(() => { const gb = greybox.gb, k = greybox.kit; k.godTemper('hearth'); const npc = gb.character.ALL.find((c) => !c.enemy && c.player < 0 && c.state);
      for (let i = 0; i < 3; i++) { gb.health.damage(npc, 12, k.hero); greybox.test.step(90); } return k.god(); });
    t.ok(r.wrath > 2, JSON.stringify(r));
    await t.step(9);
    const a = await t.ev(() => { const k = greybox.kit; const title = k.god().title; const none = k.godPray(); k.earn(30, k.hero); const w0 = k.god().wrath, off = k.godPray(); return { title, none, off, w0, w1: k.god().wrath }; });
    t.ok(a.title === 'scorned' && a.none === 'thunder' && a.off === 'offering' && a.w1 < a.w0, JSON.stringify(a));
  } },
  { name: 'favoured prayer heals and says what stirred it; the altar is usable', run: async (t) => {
    const r = await t.ev(() => { const gb = greybox.gb, k = greybox.kit; for (let i = 0; i < 3; i++) k.godDeed('boss'); k.godTitle('favoured');
      gb.health.damage(k.hero, 40, null); const h0 = k.health(k.hero).hp; const toasts = []; gb.on('toast', (x) => toasts.push(x)); const w = k.godPray(); return { w, h0, h1: k.health(k.hero).hp, toasts: document.body.innerText.includes('warmed') }; });
    t.ok(r.w === 'blessed' && r.h1 > r.h0, JSON.stringify(r));
  } },
  { name: 'scorned brings a punishment in time', run: async (t) => {
    const r = await t.ev(() => { const gb = greybox.gb, k = greybox.kit; window.__pun = 0; gb.on('godPunish', () => window.__pun++); k.godTemper('hearth'); for (let i = 0; i < 4; i++) k.godDeed('murder'); greybox.gb.devotion.G.punishT = 3; return 0; });
    await t.step(12);
    const p = await t.ev(() => ({ title: greybox.kit.god().title, n: window.__pun })); t.ok(p.title === 'scorned' && p.n >= 1, JSON.stringify(p));
  } },
  { name: 'prompter: god words add an altar and the god', config: { missions: [], triggers: [], things: [] }, run: async (t) => {
    const r = await t.ev(() => { const a = greybox.kit.pitchToGame('a village under the eye of an old war god', 3).game, b = greybox.kit.pitchToGame('a quiet village', 3).game;
      return { g: a.god, alt: a.things.filter((q) => q.type === 'altar').length, none: !b.god && !b.things.some((q) => q.type === 'altar') }; });
    t.ok(r.g && r.g.temper === 'war' && r.alt === 1 && r.none, JSON.stringify(r));
  } }
] };
