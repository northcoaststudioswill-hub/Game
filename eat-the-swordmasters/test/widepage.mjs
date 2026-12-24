// The longer climb in a real page: a set piece walked into, a stop where nobody fights, somebody who comes back, a sword found, the log
// on the shore, the new growths worn, a hunt put away in the middle of a floor and one from before, all of it at two sizes.
import { launch, open, ok, done } from './lib.mjs';
const b = await launch(),
  ALLSIX = ['drowned', 'needle', 'penance', 'pair', 'wick', 'stub'],
  FIVE = ['oar', 'clapper', 'reply', 'question', 'after'],
  led = (more = {}) => ({ tutDone: 1, ends: { between: 1 }, led: { blades: ['drowned', 'needle'], blade: 'drowned', m: { reed: { ate: 1, spared: 1 } }, mast: {}, pace: { v: 1, rooms: 200, homes: 20, open: {}, all: 3, last: -1 }, ...more } }), // prettier-ignore
  kv = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('eat-the-swordmasters.v1')));
// a long climb, wherever is wanted
const init = () => {
  window.LONG = (f, r, door) => {
    const G = (window.G = __ets);
    G.wide.has = () => true;
    G.goto(f, r);
    const R = G.run;
    G.wide.began(R);
    Object.assign(R.wide, { n: 5, mid: 2, top: 1, on: { lands: 1, folk: 2, riv: 1, err: 1, grow: 1 } });
    R.room = r;
    if (door) {
      R.door = door;
      G.redo();
    }
    return R;
  };
  // clear whatever is here, and step until something is asked
  window.win = (n = 400) => {
    for (let i = 0; i < n && !G.panel; i++) {
      G.sim.p.hp = G.sim.p.max;
      if (i > 60) G.sim.enemies.slice().forEach((e) => (e.spawnT > 0 || e.st === 'dead' ? 0 : G.sim.hurt(e, 1e5, 0, 0, 'tech')));
      adv(1, 0, false);
    }
    return G.panel;
  };
  // small print and small buttons
  window.small = (sel) => {
    const out = [];
    document.getAnimations().forEach((a) => a.effect.getTiming().iterations !== Infinity && a.finish()); // where it has come to, and not where it was coming from
    document.querySelectorAll(sel + ' *').forEach((q) => {
      const r = q.getBoundingClientRect();
      if (!r.width || !q.childNodes.length) return;
      if ([...q.childNodes].some((c) => c.nodeType === 3 && c.data.trim()) && parseFloat(getComputedStyle(q).fontSize) < 13) out.push(q.textContent.slice(0, 20)); // prettier-ignore
      if (q.tagName === 'BUTTON' && r.height < 43.5) out.push('button ' + r.height);
      if (r.left < -1 || r.right > innerWidth + 1) out.push('wide ' + q.textContent.slice(0, 20));
    });
    return out;
  };
};
for (const [w, h] of [
  [1280, 720],
  [390, 844],
]) {
  const p = await open(b, { save: led(), viewport: { width: w, height: h } }),
    at = `${w} by ${h}: `;
  await p.evaluate(`(${init})()`);
  const a = await p.evaluate(() => {
    const out = {};
    for (const [f, id] of [[0, 'ferry'], [0, 'wind'], [1, 'soup'], [1, 'vespers'], [2, 'mirror'], [2, 'pairs'], [3, 'chains'], [3, 'wicks'], [4, 'seats'], [4, 'flight']]) {
      LONG(f, f > 3 ? 0 : 2);
      G.run.wide.pc[f] = id;
      G.run.door = 'p_' + id;
      G.redo();
      adv(70);
      const q = document.querySelector('#wbar'),
        r = q && q.getBoundingClientRect();
      out[id] = [G.sim.goal && G.sim.goal.k, !!r && r.width > 0 && r.left >= 0 && r.right <= innerWidth && r.top >= 0, G.R.info.render.triangles < 520000];
    }
    return out;
  }); // prettier-ignore
  const long = await p.evaluate(() => {
    const out = [],
      G = __ets;
    for (const [f, g] of [[0, 'w_pools'], [1, 'w_scullery'], [1, 'w_well'], [1, 'w_bells'], [2, 'w_race'], [2, 'w_spools'], [3, 'w_vents'], [3, 'w_shoal']]) {
      LONG(f, 1);
      G.run.hunt = { f: 9 };
      G.run.wide.riv = [];
      G.run.wide.at = { key: f * 10 + 1, g };
      G.run.door = 'hunt';
      G.redo();
      adv(75);
      const r = document.querySelector('#ban-b').getBoundingClientRect(),
        q = document.querySelector('#ban-b').textContent;
      if (G.sim.A.id !== g || !q || r.left < 0 || r.right > innerWidth) out.push([g, G.sim.A.id, r.left, r.right]);
    }
    return out;
  }); // prettier-ignore
  ok(at + 'what a place does is said inside the picture', !long.length, long);
  const plain = ['mirror', 'pairs', 'seats']; // a fight with something added: nothing to count
  ok(at + 'ten set pieces, each saying what it wants', Object.entries(a).every(([k, v]) => v[2] && (plain.includes(k) || (v[0] === k && v[1]))), a); // prettier-ignore
  const d = await p.evaluate(() => {
    LONG(1, 3);
    adv(80);
    G.sim.enemies.length = 0;
    let n = 0;
    do {
      G.run.wide.errF = 9;
      G.doors();
    } while (n++ < 90 && !document.querySelector('#dr .door[class*=" e_"]'));
    adv(60);
    return { n, panel: G.panel, dots: document.querySelectorAll('#prog > *').length, small: small('#doors') };
  });
  ok(at + 'a stop where nobody fights can be chosen', d.n < 90 && d.panel === 'doors' && !d.small.length, d);
  await p.waitForTimeout(450);
  await p.click('#dr .door[class*=" e_"]');
  const e = await p.evaluate(() => {
    adv(160);
    return {
      panel: G.panel,
      door: G.run.door,
      opts: document.querySelectorAll('.panel.on button').length,
      small: small('.panel.on'),
    };
  });
  ok(
    at + 'and somebody is there',
    ['meet', 'choice'].includes(e.panel) && /^e_/.test(e.door) && e.opts >= 2 && !e.small.length,
    e,
  );
  await p.waitForTimeout(450);
  await p.click('.panel.on button');
  const f = await p.evaluate(() => {
    let n = 0;
    while (n++ < 40 && !['doors', 'reward'].includes(G.panel) && G.run.room === 3) {
      adv(20);
      const c = document.querySelector('#cards.on, .panel.on#cards');
      if (c) c.click();
      if (G.panel === 'choice') document.querySelector('.panel.on button').click();
      key('Space');
      adv(2);
      key('Space', 1);
    }
    return { panel: G.panel, room: G.run.room };
  });
  ok(at + 'and then the stairs go on', f.room > 3 || f.panel === 'doors', f);
  await p.evaluate(() => {
    G.setLed({
      blades: ['drowned', 'needle', 'penance', 'pair', 'wick', 'stub', 'oar', 'clapper', 'reply', 'question', 'after'],
    });
    LONG(0, 1);
    adv(60);
    G.pickBlade(false, () => {});
    adv(40);
  });
  await p.waitForTimeout(400);
  const g = await p.evaluate(() => ({ n: document.querySelectorAll('#mn-b .mrow:not(.no)').length, small: small('#menu') }));
  ok(at + 'eleven swords on the panel, all of them readable', g.n === 11 && !g.small.length, g);
}
{
  const p = await open(b, { save: led({ blades: [...ALLSIX, 'oar'] }), viewport: { width: 640, height: 360 } });
  await p.evaluate(`(${init})()`);
  const r = await p.evaluate(() => {
    const R = LONG(0, 1);
    R.hunt = { f: 9 };
    R.wide.riv = [{ id: 'nettle', f: 0 }];
    G.redo();
    adv(60);
    let n = 0;
    // whoever else is in the room goes, however many times more of them come in
    while (G.mode !== 'intro' && n++ < 1500) {
      if (n % 60 === 1 && G.mode === 'fight') G.sim.enemies = G.sim.enemies.filter((e) => e.k === 'nettle');
      adv(1, 0, false);
    }
    const who = G.sim.enemies.map((e) => e.k);
    adv(200);
    const line = document.body.innerText.includes('Nettle');
    G.endIntro();
    n = 0;
    while (n++ < 600 && G.sim.enemies.some((e) => e.k === 'nettle' && e.st !== 'dead' && e.st !== 'left')) {
      G.sim.p.hp = G.sim.p.max;
      const e = G.sim.enemies.find((q) => q.k === 'nettle');
      if (e && !e.spawnT) G.sim.hurt(e, 40, 40, 0, 'cut');
      adv(1, 0, false);
      if (G.panel) break;
    }
    for (let i = 0; i < 40 && G.panel !== 'choice'; i++) {
      adv(10, 0, false);
      key('Space');
      adv(2);
      key('Space', 1);
    }
    return {
      who,
      line,
      panel: G.panel,
      mem: JSON.stringify(G.store.get?.()?.led?.wide || JSON.parse(localStorage.getItem('eat-the-swordmasters.v1')).led.wide),
      run: JSON.stringify(G.run.wide.mem),
    };
  });
  ok('somebody new comes in, and is introduced', r.who.includes('nettle') && r.line, r);
  ok('and is remembered', /nettle/.test(r.mem || '') || /nettle/.test(r.run || ''), [r.mem, r.run]);
  // each of the five, held and swung, with everything grown at once
  const s = await p.evaluate((L) => {
    const out = [];
    for (const k of L) {
      LONG(1, 1, 'hunt');
      adv(30);
      G.setBlade(k);
      G.forge.grow(['borrow', 'thin', 'plot', 'swap', 'wade', 'change', 'volley', 'bag', 'stray', 'skittle', 'waltz', 'vow', 'ending', 'answer', 'gaff', 'beak', 'barbs']);
      const q = G.sim.enemies[0];
      Object.assign(q, { hp: 9000, max: 9000, spawnT: 0, cool: 99, x: 0, z: -1 });
      Object.assign(G.sim.p, { x: 0, z: 1, a: Math.PI });
      const hp = q.hp;
      for (let i = 0; i < 90; i++) {
        if (i % 12 === 0) G.I.inp.atk = true;
        adv(1, 0, i % 10 === 0);
      }
      out.push([k, G.sim.p.blade, hp - q.hp > 5]);
    }
    return out;
  }, FIVE); // prettier-ignore
  ok(
    'five swords, swung, with every new thing grown at once',
    s.every(([k, q, v]) => k === q && v),
    s,
  );
}
{
  // put away in the middle of a long floor
  const p = await open(b, { save: led() });
  await p.evaluate(`(${init})()`);
  await p.evaluate(() => {
    LONG(2, 3, 'hunt');
    adv(60);
    G.doors();
  });
  const k = await kv(p);
  ok(
    'a long hunt is in the save',
    k.run && k.run.wide && k.run.wide.n === 5 && k.run.room === 3,
    k.run && [k.run.floor, k.run.room],
  );
  await p.reload();
  await p.waitForFunction(() => window.__ets);
  await p.waitForTimeout(300);
  const go = async () => {
    await p.keyboard.press('KeyG'); // it asks for a press first, and that is all that press does
    await p.waitForTimeout(400);
    await p.evaluate(() => [...document.querySelectorAll('.panel.on button, #title button')].find((q) => /carry on|go on|back to|continue|resume/i.test(q.innerText))?.click()); // prettier-ignore
    await p.waitForTimeout(2500);
    return p.evaluate(() => ({ mode: __ets.mode, f: __ets.run?.floor, r: __ets.run?.room, w: __ets.run?.wide?.n, words: [...document.querySelectorAll('.panel.on button')].map((q) => q.innerText.slice(0, 16)) })); // prettier-ignore
  };
  const g = await go();
  ok('and comes back where it was', g.f === 2 && g.r === 3 && g.w === 5, g);
  // one from before any of this
  const old = { ...led(), run: { v: 2, seats: ['reed', 'cook', 'puppet', 'lamp', 'first'], floor: 1, room: 2, door: 'hunt', eaten: ['reed'], spared: [], met: [], deaths: 0, time: 90, score: 10, diff: 'swim', blade: 'needle', p: { hp: 60, max: 100, meter: 1, meterMax: 3, tech: 'cut', techs: ['cut'], mut: { eye: 1 }, lesson: {}, blade: 'needle', whet: 0 } } }; // prettier-ignore
  await p.evaluate((s) => localStorage.setItem('eat-the-swordmasters.v1', s), JSON.stringify(old));
  await p.reload();
  await p.waitForFunction(() => window.__ets);
  await p.waitForTimeout(300);
  const o = await go();
  ok('a hunt from before this carries on in the middle of its floor', o.f === 1 && o.r === 2, o);
}
// ---- a set piece done badly. Every one of them, because the ways of failing are what bots with good hands never see
{
  const p = await open(b, { save: led() });
  await p.evaluate(`(${init})()`);
  const r = await p.evaluate(() => {
    const out = {};
    for (const [f, id] of [[0, 'ferry'], [0, 'wind'], [1, 'soup'], [1, 'vespers'], [2, 'mirror'], [2, 'pairs'], [3, 'chains'], [3, 'wicks'], [4, 'seats'], [4, 'flight']])
      for (const n of id === 'wind' ? [0, 2] : [0]) {
        const G = __ets;
        G.setLed({ blades: ['drowned'], wide: { seen: { [id]: n } } });
        G.wide.got = null;
        LONG(f, f > 3 ? 0 : 2);
        G.run.wide.pc[f] = id;
        G.run.door = 'p_' + id;
        G.redo();
        adv(70);
        G.sim.emit('wpiece', { id, clean: false });
        adv(3);
        out[id + n] = G.wide.got || 0;
      }
    return out;
  }); // prettier-ignore
  ok('doing one badly is only doing it badly, and keeping at the wind earns its sword', Object.entries(r).every(([k, v]) => (k === 'wind2' ? v === 'reply' : !v)), r); // prettier-ignore
}
await done(b);
