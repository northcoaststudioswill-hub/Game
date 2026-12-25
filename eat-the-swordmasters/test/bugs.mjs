// Things that were wrong once. Each of these fails without what was done about it. PART=rules,said,window,files
import { launch, open, ok, done, part, until } from './lib.mjs';
import { Sim } from '../src/sim.js';
const b = part('rules') && process.env.PART === 'rules' ? null : await launch();
const SAVE = { tutDone: 1, opt: { said: 0 }, led: { m: {}, deeds: { hunt: 4 } } };

if (part('rules')) {
  // the last of them has gone down, and something it threw is still on its way
  const S = new Sim({ seed: 3 });
  S.startWaves([['skit']], 0);
  S.enemies.forEach((e) => Object.assign(e, { hp: 0, st: 'dead', t: 0 }));
  for (let i = 0; i < 200 && S.state !== 'clear'; i++) S.step({ mx: 0, mz: 0, aim: null });
  S.p.hp = 1;
  S.p.inv = 0;
  S.strike(40, true, null, S.p.x + 1, S.p.z);
  S.damage(40, 0, false);
  ok('nobody is killed by a room that they have already won', S.state === 'clear' && S.p.st !== 'dead', [
    S.state,
    S.p.st,
    S.p.hp,
  ]);
}

if (part('said')) {
  const p = await open(b, { save: SAVE });
  const r = await p.evaluate(() => {
    const G = __ets,
      out = {};
    // Pell has been beaten and has something to say, and then you go home without finishing the room
    G.goto(1, 1);
    adv(30);
    G.sim.enemies.forEach((e) => Object.assign(e, { hp: 0, st: 'dead', t: 9 }));
    G.sim.waves = [['@pell'], ['skit']];
    for (let i = 0; i < 90 && G.panel !== 'minfo'; i++) adv(5);
    out.came = G.panel;
    G.endIntro();
    adv(20);
    G.sim.hurt(
      G.sim.enemies.find((q) => q.k === 'pell'),
      1e6,
      9,
      1,
      'cut',
    );
    adv(20);
    out.left = !G.sim.enemies.some((q) => q.k === 'pell' && q.st !== 'dead');
    G.home({ from: 'left' });
    for (let i = 0; i < 60 && G.mode !== 'shore'; i++) (adv(10), document.querySelector('#menu.on #b-on')?.click());
    // another hunt, and its first room, with nobody in it but who lives there
    G.goto(0, 0);
    adv(30);
    G.sim.waves = [];
    G.sim.enemies.forEach((q) => G.sim.hurt(q, 1e6, 9, 1, 'cut'));
    for (let i = 0; i < 80 && !G.panel; i++) adv(5);
    out.panel = G.panel;
    out.text = document.querySelector('#' + (G.panel || 'reward')).innerText.slice(0, 200);
    return out;
  });
  ok('what somebody was going to say does not come out in the next hunt', r.left && r.panel === 'reward' && !/scabbard|Click|\bit says|hops/i.test(r.text), r); // prettier-ignore
}

if (part('window')) {
  const p = await open(b, { save: SAVE });
  const r = await p.evaluate(() => {
    const G = __ets,
      out = {},
      blur = () => dispatchEvent(new Event('blur')),
      up = () => {
        G.goto(1, 1);
        adv(20);
        G.sim.clearField();
        G.doors();
        adv(30);
        document.querySelector('#dr .pick').click();
        adv(5);
      };
    up();
    out.mode = G.mode;
    blur();
    adv(90);
    out.stopped = G.at === 'held';
    document.querySelector('#b-res').click();
    adv(60);
    out.once = G.at !== 'held' && G.mode === 'fight';
    // gone and come back before the door was open: nothing to stop for
    up();
    blur();
    dispatchEvent(new Event('focus'));
    adv(90);
    out.back = G.mode === 'fight' && !G.panel;
    // stopped in the tenth of a second in which the picture is two inks
    adv(70);
    G.pay.press(0xffd24d, 0.08);
    out.inks = !G.world.g.visible;
    key('Escape');
    adv(4);
    key('Escape', 1);
    out.held = G.at === 'held';
    out.floor = G.world.g.visible;
    return out;
  });
  ok('somebody who has looked away while a door closes is not hit behind it', r.mode === 'wipe' && r.stopped && r.once && r.back, r); // prettier-ignore
  ok('stopping in the middle of a heavy blow shows the room, and not only its shadow', r.inks && r.held && r.floor, r);
}

if (part('files')) {
  // a page that does favours for the page inside it, or does not
  const go = async (use) => {
    const p = await open(b, { save: SAVE, init: `window.claude = { use: (n) => { (window.asked = window.asked || []).push(n); return ${use}; } }; HTMLAnchorElement.prototype.click = function () { window.old = this.download; }` }); // prettier-ignore
    await p.evaluate(() => __ets.menu.open('saves'));
    await p.evaluate(() => (adv(20), document.querySelector('#menu [data-k]')?.click(), adv(10)));
    await p.evaluate(() => {
      const w = [...document.querySelectorAll('#mn-b button')].find((q) => q.textContent.startsWith('Copy it out'));
      w && w.click();
      adv(10);
    });
    await until(p, () => document.querySelector('#mn-b textarea')?.value.length > 20);
    const press = async () => {
      await p.evaluate(() => [...document.querySelectorAll('#mn-b button')].find((q) => q.textContent === 'Save a file').click());
      await p.waitForTimeout(60);
      return p.evaluate(() => ({ asked: window.asked, got: window.got, old: window.old, says: document.querySelector('#mn-b [role=status]').textContent })); // prettier-ignore
    };
    return [p, press];
  };
  const never = 'new Promise(() => {})',
    no = 'Promise.resolve(null)',
    yes = `Promise.resolve({ save: async (q) => ((window.got = q), { status: 'saved' }) })`,
    say = (code) => `Promise.resolve({ save: async () => { throw { code: '${code}' }; } })`,
    r = {};
  for (const [k, u] of Object.entries({ never, no, yes, declined: say('declined'), gone: say('unavailable') })) {
    const [, press] = await go(u);
    r[k] = await press();
    if (k === 'gone') r.after = await press();
  }
  ok('a file is given by whoever is able to give one', r.yes.got && /^eat-the-swordmasters-1\.txt$/.test(r.yes.got.filename) && /^EATS1/.test(r.yes.got.data) && !r.yes.old && /You have it/.test(r.yes.says), r.yes.says); // prettier-ignore
  ok('nobody is waited for, and without them it is as it was', [r.never, r.no].every((q) => /\.txt$/.test(q.old) && !q.got && q.asked.join() === 'downloads')); // prettier-ignore
  ok('told no, it says so, and what else there is', !r.declined.old && /copy it/.test(r.declined.says) && /copy it/.test(r.gone.says) && /\.txt$/.test(r.after.old), [r.declined.says, r.gone.says]); // prettier-ignore
}
await done(b);
