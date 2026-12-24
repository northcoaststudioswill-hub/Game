// The coast in the real page: nothing of it before a first ending, the raft, what you pack, the map by key and by tap, leaving at any
// point and coming back, being picked up, both answers at the end, and what it leaves on the shore.
import { launch, open, ok, done, part } from './lib.mjs';
const b = await launch(),
  led = { m: { toad: { ate: 1, spared: 0 }, reed: { ate: 0, spared: 1 } } };
const text = (p) => p.evaluate(() => document.body.textContent);
if (part('before')) {
  const p = await open(b, { save: { tutDone: 1, led } });
  const r = await p.evaluate(() => {
    const G = __ets;
    G.home({ from: 'new' });
    adv(90);
    const raft = G.shore.things.some((t) => t.id === 'raft');
    G.larder();
    const L = document.querySelector('#larder').textContent;
    return { raft, L };
  });
  ok(
    'no raft and nobody from the coast before a first ending',
    !r.raft && !/Cavalry|Correspondent|Vacancy|Rest of You|There and Back/.test(r.L),
  );
  // a hunt that was half way up before there was a coast
  const q = await open(b, { save: { tutDone: 1, led, ends: { eater: 1 }, run: { v: 2, floor: 2, room: 1, seats: ['reed', 'abbot', 'thread', 'lamp', 'first'], p: { hp: 60, max: 100, mut: { eye: 1 }, techs: ['cut'], tech: 'cut', blade: 'drowned', lesson: {} } } } }); // prettier-ignore
  await q.click('#b-cont');
  const s = await q.evaluate(() => (adv(90), { f: __ets.run.floor, road: !!__ets.run.road, oval: !__ets.sim.A.id }));
  ok('an old hunt goes on as it was', s.f === 2 && !s.road && s.oval, s);
}
led.pace = { v: 1, rooms: 40, homes: 9, open: {}, all: 2, last: -1 };
const fresh = { tutDone: 1, led, ends: { eater: 1 } };
if (part('map')) {
  const p = await open(b, { save: fresh });
  const r = await p.evaluate(() => {
    const G = __ets;
    G.home({ from: 'new' });
    adv(90);
    const t = G.shore.things.find((q) => q.id === 'raft');
    t.use();
    adv(5);
    const told = G.panel;
    for (let i = 0; i < 30 && G.panel === 'talk'; i++) (G.shore.next(), adv(10));
    adv(30);
    t.use();
    adv(2);
    return { told, pack: G.panel, art: document.querySelector('#pk-l').textContent };
  });
  ok('the raft explains itself once, then asks what you are taking', r.told === 'talk' && r.pack === 'pack' && /Verdict/.test(r.art) && /Back Foot/.test(r.art), r.told + ' ' + r.pack); // prettier-ignore
  await p.click('#pk-go');
  const m = await p.evaluate(() => {
    const G = __ets;
    adv(90);
    for (let i = 0; i < 20 && G.panel !== 'road'; i++) (document.querySelector('#card-b').click(), adv(8));
    adv(30);
    const p = G.sim.p;
    return { panel: G.panel, tech: p.tech, lesson: Object.keys(p.lesson).join(), ways: document.querySelectorAll('#rm-l .way').length, saved: !!G.store.get().run.road }; // prettier-ignore
  });
  ok(
    'what you packed comes with you, and there is a map',
    m.panel === 'road' && m.tech === 'toad' && m.lesson === 'reed' && m.ways > 1 && m.saved,
    m,
  );
  // leave from every kind of place, come back, and be where you were
  const state = () => p.evaluate(() => { const J = __ets.store.get().run.road; return JSON.stringify([J.seed, J.at, J.step, J.sea, J.kept, J.fates || {}, Object.keys(J.done)]); }); // prettier-ignore
  const reload = async () => {
    await p.reload();
    await p.waitForFunction(() => window.__ets);
    const { freeze } = await import('./lib.mjs');
    await freeze(p);
    await p.click('#b-cont');
    return p.evaluate(() => (adv(120), __ets.panel));
  };
  const kinds = ['start', 'hunt', 'someone', 'pool', 'flotsam', 'elite', 'master', 'end'],
    lost = [];
  for (const k of kinds) {
    const there = await p.evaluate((k) => {
      const G = __ets,
        J = G.run.road,
        n = G.coast.R.chart(J).N.find((q) => q.kind === k);
      if (!n) return null;
      Object.assign(J, { at: n.id, path: [0, n.id], sea: n.c - 1.5, kept: ['eye'] });
      delete J.done[n.id];
      G.coast.c.snap();
      if (k !== 'start') G.coast.arrived();
      adv(100);
      return G.panel || G.mode;
    }, k);
    if (!there) continue;
    const a = await state(),
      back = await reload(),
      z = await state();
    if (back !== 'road' || a !== z) lost.push(k + ' ' + there + ' ' + back);
  }
  ok('leaving in the middle of anything brings you back to the map, where you were', !lost.length, lost.join(', '));
  // keyboard and a tap both choose
  const key = await p.evaluate(() => {
    const G = __ets,
      J = G.run.road;
    Object.assign(J, { at: 0, path: [0], sea: -2, done: {}, kept: [] });
    G.coast.map();
    adv(60);
    const k = (t, c) => document.body.dispatchEvent(new KeyboardEvent(t, { code: c, bubbles: true, cancelable: true })),
      f = document.activeElement;
    k('keydown', 'ArrowDown');
    adv(2);
    k('keyup', 'ArrowDown');
    adv(2);
    const moved = document.activeElement !== f && document.activeElement.classList.contains('way');
    k('keydown', 'Escape');
    adv(2);
    k('keyup', 'Escape');
    const paused = G.at;
    document.querySelector('#b-res').click();
    adv(5);
    return { moved, paused, after: G.panel };
  });
  ok('the map answers the keyboard, and pausing gives it back', key.moved && key.paused === 'held' && key.after === 'road', key);
  const at0 = await p.evaluate(() => __ets.run.road.at);
  await p.waitForTimeout(450);
  await p.evaluate(() => {
    const g = document.querySelector('#rm-map .nd.go');
    g.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    adv(40);
  });
  ok('so does pressing a place on it', (await p.evaluate(() => __ets.run.road.at)) !== at0);
}
if (part('end')) {
  // going down out here
  const p = await open(b, { save: { ...fresh, led: { ...led, road: { n: 1, asked: 1 } } } });
  const go = `const G=__ets;G.home({from:'new'});adv(60);G.coast.pick0={};G.shore.up('road',1);adv(90);for(let i=0;i<20&&G.panel!='road';i++){document.querySelector('#card-b').click();adv(8)}`;
  const r = await p.evaluate(`(()=>{${go}
    const J=G.run.road,N=G.coast.R.chart(J).N,n=N.find(q=>q.kind==='master');
    G.forge.grow(['eye','barbs']);J.grown.push('eye','barbs');
    J.path=[0,N.find(q=>q.c===1).id,N.find(q=>q.c===2).id,N.find(q=>q.c===3).id,n.id];J.path.forEach(i=>i!==n.id&&(J.done[i]=1));J.at=n.id;J.sea=n.c-2;
    G.coast.arrived();adv(60);G.endIntro();adv(10);G.sim.p.hp=1;G.sim.damage(50,0,false);adv(200);
    const said=document.querySelector('#card-p').textContent;
    for(let i=0;i<20&&G.panel!=='road';i++){(document.querySelector('#card-b').click(),adv(20))}adv(60);
    return {said,panel:G.panel,c:G.coast.R.node(J).c,kept:J.kept.join(),has:!!G.sim.p.mut.barbs,hp:G.sim.p.hp===G.sim.p.max,dead:G.at==='dead'}})()`);
  ok('going down is being carried back two places, whole, less one thing', r.panel === 'road' && r.c === 2 && r.kept === 'barbs' && !r.has && r.hp && !r.dead && /Barbed Suckers/.test(r.said), r); // prettier-ignore
  // and with something that only grows in people who have wanted it
  const late = await p.evaluate(() => {
    const G = __ets,
      J = G.run.road;
    G.sim.p.mut.crowd = 1;
    J.grown = ['crowd'];
    J.fell = 0;
    J.kept = [];
    G.coast.carried();
    adv(200);
    const said = document.querySelector('#card-p').textContent;
    for (let i = 0; i < 20 && G.panel !== 'road'; i++) (document.querySelector('#card-b').click(), adv(20));
    adv(60);
    return { said: said.length, kept: J.kept.join(), panel: G.panel };
  });
  ok('the ones that only grow in people who wanted them can be lost too', late.kept === 'crowd' && late.panel === 'road', late);
  // the end, both ways
  for (const went of [true, false]) {
    const e = await p.evaluate(`(()=>{const G=__ets;if(!G.run||!G.run.road){${go.replace('const G=__ets;', '')}}
      const J=G.run.road,n=G.coast.R.chart(J).N.find(q=>q.kind==='end');G.run.deeds.kill=9;J.at=n.id;J.path=[0,n.id];J.sea=n.c-2;J.kept=['eye'];G.coast.arrived();adv(60);G.endIntro();adv(20);
      const e=G.sim.enemies[0];e.hp=e.max*.6;G.sim.hurt(e,1,1,0,'tech');adv(80);const land1=G.sim.A.id;G.sim.brk(e);G.sim.bite(e);adv(3);const back=!!G.sim.p.mut.eye;
      e.hp=e.max*.2;G.sim.hurt(e,1,1,0,'tech');adv(80);const land2=G.sim.A.id;e.hp=1;e.st='idle';G.sim.hurt(e,9,1,0,'tech');adv(180);
      return {land1,land2,back,panel:G.panel,b:document.querySelector('#ch-eat').textContent}})()`);
    await p.waitForTimeout(420);
    const z = await p.evaluate((went) => {
      const G = __ets;
      document.querySelector(went ? '#ch-eat' : '#ch-sp').click();
      adv(60);
      const n = document.querySelectorAll('#card-p p').length;
      for (let i = 0; i < 40 && G.at !== 'ending'; i++) (document.querySelector('#card-b').click(), adv(20));
      const t = document.querySelector('#mn-t').textContent;
      document.querySelector('#b-end').click();
      const went0 = pastResults() && document.querySelector('#mn-t').textContent;
      adv(120);
      return { n, t, went0, end: G.store.get().ends.tide, run: G.store.get().run, done: G.store.get().led.road.done, eat: document.querySelector('#ch-eat').textContent, things: G.shore.things.filter((q) => ['rest', 'left', 'raft'].includes(q.id)).map((q) => q.id) }; // prettier-ignore
    }, went);
    ok(`the end of the road, ${went ? 'going in' : 'staying out'}`, e.land1 === 'open2' && e.land2 === 'open3' && e.back && /^Go in/.test(e.b) && z.n === 5 && z.t === 'There and Back' && z.went0 === 'All the way along' && z.end && !z.run && /^Eat/.test(z.eat), { ...e, ...z }); // prettier-ignore
    ok('and the sea has been to the shore', z.things.length === 2 && z.things.includes('raft'), z.things.join());
  }
  // what follows you home up the stair
  const s = await p.evaluate(() => {
    const G = __ets;
    G.setLed({ m: { horse: { ate: 0, spared: 1 }, pen: { ate: 0, spared: 1 }, house: { ate: 0, spared: 1 } } });
    G.shore.S.home = { horse: 1, pen: 1, house: 1 };
    G.shore.up('new', 1);
    adv(80);
    const f = [!!G.run.cavalry, !!G.run.letters, !!G.run.lodging, G.coast.door('pool').name];
    G.larder();
    return { f, L: /The Cavalry/.test(document.querySelector('#larder').textContent) };
  });
  ok('whoever you spared on the coast turns up on the stair', s.f.join() === 'true,true,true,A room to let' && s.L, s);
}
void text;
await done(b);
