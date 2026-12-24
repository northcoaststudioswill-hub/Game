// The pages and pictures around forge.js: a card that fuses, the moment, a reload, an art changing, a sword learning, holding cut.
import { launch, open, ok, done } from './lib.mjs';
const b = await launch(),
  K = ['drowned', 'needle', 'penance', 'pair', 'wick'];
const kv = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('eat-the-swordmasters.v1')));
{
  const p = await open(b, { save: { tutDone: 1, led: { blades: K, blade: 'penance', m: {}, mast: { needle: { lv: 1, n: 3 }, moon: 4 } } } }); // prettier-ignore
  const r = await p.evaluate(() => {
    const G = __ets,
      F = G.forge;
    window.G = G;
    G.goto(1, 1);
    adv(60);
    G.sim.enemies.length = 0;
    F.grow(['root']);
    // take cards until one of them completes something
    let n = 0,
      card = null;
    while (n++ < 80 && !card) {
      F.reward();
      const c = [...document.querySelectorAll('#rw .pick')];
      card = c.find((q) => q.classList.contains('fuses'));
    }
    return { n, text: card && card.innerText };
  });
  ok('a card says what it would become', /it becomes/.test(r.text || ''), (r.text || '').split('\n').pop());
  await p.waitForTimeout(400);
  await p.click('#rw .fuses');
  await p.waitForTimeout(400);
  const m = await p.evaluate(() => {
    adv(60);
    return { panel: G.panel, name: document.querySelector('#fu-n').textContent, first: /never had this/.test(document.querySelector('#fu-of').textContent), fus: Object.keys(G.sim.p.fus), worn: Object.keys(G.you.grew || {}) }; // prettier-ignore
  });
  ok('and then it does, on your body', m.panel === 'fuse' && m.name && m.first && m.fus.every((f) => m.worn.includes(f)), m);
  await p.click('#fu-b');
  await p.evaluate(() => adv(90));
  const s = await kv(p);
  ok(
    'it is in the save',
    m.fus.every((f) => s.run.p.fus[f] && s.run.deeds['fuse_' + f]),
    s.run.deeds,
  );
  const f = await p.evaluate(() => {
    const P = G.sim.p;
    P.fed.cut = 9;
    let went = 0;
    G.forge.ripen(false, () => (went = 1));
    window.went = () => went;
    return { panel: G.panel, n: document.querySelectorAll('#rw .pick').length };
  });
  await p.waitForTimeout(400);
  await p.click('#rw .pick:nth-child(2)');
  await p.evaluate(() => adv(20)); // it is cut in two first
  ok(
    'an art used enough becomes one of two',
    f.panel === 'reward' &&
      f.n === 2 &&
      (await p.evaluate(() => went() && G.sim.p.fork.cut === 'three' && !G.forge.ripe(G.sim.p))),
  );
  const w = await p.evaluate(() => {
    G.larder();
    return document.querySelector('#lard-g').innerText;
  });
  ok('the larder keeps what you grew into', w.includes(m.name) && /1 of 40/.test(w));
  const l = await p.evaluate(() => {
    G.goto(0, 0);
    adv(60);
    G.setBlade('penance');
    for (let i = 0; i < 8; i++) {
      G.sim.emit('feat', { f: 'break' });
      G.sim.step({ mx: 0, mz: 0 });
      adv(1);
    }
    // it waits its turn to be said
    let ban = '';
    for (let i = 0; i < 400 && ban !== 'Procession'; i++)
      (adv(1), (G.sim.p.hp = 100), (ban = document.querySelector('#ban-a').textContent));
    return { know: G.sim.p.know, ban };
  });
  const s2 = await kv(p);
  ok('a sword teaches you, there and then', l.know === 1 && l.ban === 'Procession' && s2.led.mast.penance.lv === 1, l);
  ok('and remembers the others', s2.led.mast.needle.lv === 1 && s2.led.mast.needle.n === 3);
  const u = await p.evaluate(() => {
    for (let i = 0; i < 8; i++) {
      G.sim.p.streak = i + 1;
      G.sim.emit('parry', { a: 0, x: 0, z: 0 });
      adv(1);
    }
    let ban = '';
    for (let i = 0; i < 700 && ban !== 'The Unfinished Sword'; i++)
      (adv(1), (G.sim.p.hp = 100), (ban = document.querySelector('#ban-a').textContent));
    return ban;
  });
  ok('eight parries find the last sword', u === 'The Unfinished Sword' && (await kv(p)).led.blades.includes('stub'), u);
}
{
  // holding the cut button on glass, with a sword that has learned to wait
  const p = await open(b, {
    save: { tutDone: 1, led: { blades: K, blade: 'needle', m: {}, mast: { needle: { lv: 3, n: 0, form: 0 } } } },
    hasTouch: true,
    isMobile: true,
    viewport: { width: 740, height: 360 },
  });
  const r = await p.evaluate(() => {
    const G = (window.G = __ets);
    G.goto(0, 0);
    adv(70);
    const b = document.querySelector('#t-atk'),
      ev = (t) =>
        b.dispatchEvent(new PointerEvent(t, { pointerId: 5, pointerType: 'touch', bubbles: true, cancelable: true, clientX: 5, clientY: 5 })); // prettier-ignore
    dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', pointerId: 9 }));
    ev('pointerdown');
    G.sim.enemies.forEach((e) => (e.cool = 99));
    const st = [];
    for (let i = 0; i < 70; i++) {
      adv(1);
      st.push(G.sim.p.st);
    }
    ev('pointerup');
    adv(3);
    return { wound: st.includes('wind'), cutFirst: st.indexOf('atk') < st.indexOf('wind'), then: G.sim.p.st, r: G.sim.p.c.r };
  });
  ok('hold cut to draw back, let go to go', r.wound && r.cutFirst && r.then === 'atk' && r.r > 8, r);
}
await done(b);
