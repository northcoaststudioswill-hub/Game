// Options do what they say and are still there after a reload. Menus by keyboard and by pad alone. Keys can be moved. Touch in both hands.
import { launch, open, ok, done, freeze, part, until } from './lib.mjs';
const b = await launch();
const pad = () => {
  window.gp = { connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  navigator.getGamepads = () => [gp];
  window.tapPad = (i) => {
    gp.buttons[i].pressed = true;
    adv(1, null, false);
    gp.buttons[i].pressed = false;
    adv(1, null, false);
  };
};
const count = (p, k) =>
  p.evaluate((k) => {
    const s = __ets.sim,
      o = s.emit;
    window.seen = {};
    s.emit = function (n, d) {
      seen[n] = (seen[n] || 0) + 1;
      if (n === 'dash') seen.to = d.a;
      o.call(this, n, d);
    };
    s.enemies.forEach((e) => {
      e.cool = 1e9;
      e.spawnT = 0;
    });
  }, k);
if (part('set')) {
  const p = await open(b);
  // each is on one of the pages (menuopts.js). Which one is found by looking
  const set = (id, i) =>
    p.evaluate(
      ([id, i]) => {
        const G = __ets;
        if (!G.menu.on) G.menu.open('options');
        for (const t of ['sound', 'picture', 'fight', 'read', 'keys'])
          if (!document.getElementById('o-' + id)) {
            G.menu.to(t);
            if (t === 'keys') document.querySelector('[data-k=dev_touch]').click();
          }
        const e = document.getElementById('o-' + id);
        if (e.tagName === 'INPUT') {
          e.value = i;
          e.oninput();
        } else e.children[i].click();
      },
      [id, i],
    );
  // everything away from its default
  const to = {
    music: 0.35,
    sfx: 0.5,
    see: 1,
    hear: 1,
    parry: 2,
    speed: 0.7,
    marks: 1,
    still: 1,
    shake: 0.4,
    flash: 0.2,
    text: 2,
    hand: 1,
    btn: 1.4,
    swipe: 0,
    buzz: 0,
  };
  for (const [k, i] of Object.entries(to)) await set(k, i);
  await p.reload();
  await p.waitForFunction(() => window.__ets);
  await freeze(p);
  const o = await p.evaluate(() => __ets.store.get().opt),
    want = {
      music: 0.35,
      sfx: 0.5,
      see: 1,
      hear: 1,
      parry: 2,
      speed: 0.7,
      marks: 1,
      still: 1,
      shake: 0.4,
      flash: 0.2,
      text: 1.36,
      hand: 'left',
      btn: 1.4,
      swipe: 0,
      buzz: 0,
    },
    off = Object.keys(want).filter((k) => o[k] !== want[k]);
  ok('fifteen options saved and reloaded', !off.length, off.join());
  const r = await p.evaluate(async () => {
    const G = __ets,
      o = {};
    G.goto(0, 1);
    const s = G.sim,
      t0 = s.t,
      w0 = s.parryWin;
    adv(100, null, false);
    o.speed = (s.t - t0) / (100 / 60);
    o.win = s.parryWin / (0.17 * s.diff.parry);
    o.still = document.body.dataset.still;
    o.zoom = getComputedStyle(document.querySelector('#mn-b')).zoom;
    o.b = document.getElementById('t-atk').getAttribute('style');
    // shake must not move the picture at all
    s.enemies.length = 0;
    adv(200, () => (s.endT = 0), false);
    return o;
  });
  ok('game speed 70%', Math.abs(r.speed - 0.7) < 0.03, r.speed.toFixed(2));
  ok('very wide parry is twice as long', Math.abs(r.win - 2) < 0.01, r.win.toFixed(2));
  ok('reduced motion and text size applied', r.still === '1' && +r.zoom > 1.3, r);
  const c = await p.evaluate(() => {
    const G = __ets;
    G.goto(0, 1);
    adv(60, null, false);
    const e = G.sim.enemies[0];
    e.spawnT = 0;
    e.x = -5;
    e.z = G.sim.p.z;
    e.atk = { str: { steps: [{ pre: 0, shape: { t: 'disc', r: 9 }, red: 1, dmg: 1, rec: 9 }] }, i: 0 };
    e.atk.s = e.atk.str.steps[0];
    e.st = 'pre';
    e.t = 1;
    const heard = [],
      n = AudioContext.prototype;
    G.sim.enemies.length = 1;
    adv(12);
    return {
      cap: document.querySelector('#caps')?.textContent,
      cue: document.querySelectorAll('.cue.on.red').length,
      safe: G.fx.marks.length && G.fx.marks[0].material.uniforms.uSafe.value,
    };
  });
  ok('sounds are drawn', /rasp, left/.test(c.cap) && c.cue === 1, c.cap);
  ok('patterned marks on', c.safe === 1);
}
if (part('keys')) {
  // a keyboard, no mouse
  const p = await open(b, { still: false });
  const at = () => p.evaluate(() => document.activeElement.id || document.activeElement.textContent.slice(0, 20));
  await p.waitForFunction(() => document.activeElement.id === 'b-new' && __ets.stage.t > 0.3);
  // down the words on the title until it is the one. A slow machine may take a while to move
  for (let i = 0, was; i < 6 && (was = await at()) !== 'b-opt'; i++) {
    await p.keyboard.press('ArrowDown');
    await until(p, (was) => (document.activeElement.id || document.activeElement.textContent.slice(0, 20)) !== was, 15000, was);
  }
  await p.keyboard.press('Space');
  ok('Space cuts Options in two, and opens it', await until(p, () => __ets.panel === 'menu' && __ets.menu.top.id === 'options'), await at()); // prettier-ignore
  await p.waitForTimeout(200);
  const m0 = await p.evaluate(() => +document.getElementById('o-music').value),
    f = await at();
  await p.keyboard.press('ArrowLeft');
  await p.waitForTimeout(120);
  ok('arrow keys move a slider', f === 'o-music' && (await p.evaluate(() => +document.getElementById('o-music').value)) < m0, f);
  // options.js listens 120 ms after it says so, and is deaf for 250 ms after it has been told. Counted by the page's own clock,
  // because a busy machine draws four frames a second and fires its timers when it can
  const rebind = async (b, key) => {
    const q = `.setbind[data-bind="kb.${b}"]`,
      page = (ms) => p.evaluate((ms) => new Promise((r) => setTimeout(r, ms)), ms),
      asks = (on) =>
        p
          .waitForFunction(([q, on]) => /Press a key/.test(document.querySelector(q)?.textContent) === on, [q, on], {
            timeout: 8000,
          })
          .catch(() => 0);
    await p.evaluate((q) => document.querySelector(q).focus(), q);
    await p.keyboard.press('Enter');
    await asks(true);
    await page(250);
    await p.keyboard.press(key);
    await asks(false);
    await page(400);
  };
  await p.evaluate(() => __ets.menu.to('keys'));
  await rebind('atk', 'KeyF');
  await rebind('guard', 'KeyQ');
  const k = await p.evaluate(() => __ets.store.get().opt.keys.kb);
  ok(
    'keys rebound and saved, none left empty',
    k.atk[0] === 'KeyF' && k.guard[0] === 'KeyQ' && !k.tech.includes('KeyQ') && Object.values(k).every((l) => l.length),
    JSON.stringify([k.atk, k.guard, k.tech]),
  );
  await p.keyboard.press('Escape');
  ok('Escape goes back', await until(p, () => __ets.panel === 'title'));
  await freeze(p);
  const s = await p.evaluate(async () => {
    __ets.goto(0, 0);
    adv(30, null, false);
    const s = __ets.sim,
      o = s.emit,
      n = {};
    s.enemies.forEach((e) => (e.cool = 1e9));
    s.emit = function (k, d) {
      n[k] = (n[k] || 0) + 1;
      o.call(this, k, d);
    };
    for (const c of ['KeyF', 'KeyQ']) {
      key(c);
      adv(2, null, false);
      key(c, 1);
      adv(40, null, false);
    }
    return n;
  });
  ok('new keys cut and parry', s.swing === 1 && s.guard === 1 && !s.tech, s);
}
if (part('pad')) {
  // a pad from the title into a fight and back out
  const p = await open(b, { save: { tutDone: 1, led: { blades: ['drowned', 'needle'] } } });
  await p.evaluate(pad);
  const go = async (i) => {
    await p.evaluate((i) => {
      tapPad(i);
    }, i);
    await p.waitForTimeout(90);
  };
  await p.waitForTimeout(100);
  await go(13);
  await p.evaluate(() => document.getElementById('b-new').focus());
  await go(0);
  await p.evaluate(() => adv(90, null, false));
  const st = [await p.evaluate(() => __ets.mode)];
  // home is on the way: hold up the stick to climb
  for (let i = 0; i < 60 && (await p.evaluate(() => __ets.mode)) !== 'fight'; i++) {
    await p.evaluate(() => {
      gp.axes[1] = __ets.mode === 'shore' ? -1 : 0;
      adv(20, null, false);
    });
    await p.waitForTimeout(30);
    if ((await p.evaluate(() => __ets.mode)) !== 'shore') await go(0);
  }
  await p.evaluate(() => {
    gp.axes[1] = 0;
    adv(5, null, false);
  });
  st.push(await p.evaluate(() => __ets.mode));
  await go(9);
  st.push(await p.evaluate(() => __ets.at));
  await go(1);
  st.push(await p.evaluate(() => String(__ets.panel)));
  ok('pad alone: home, up the stair, fight, pause, resume', st.join() === 'shore,fight,held,null', st.join());
}
for (const hand of ['right', 'left'].filter(part)) {
  const p = await open(b, {
    every: 1, // what is spent is greyed out by the frame, not by the rules
    hasTouch: true,
    isMobile: true,
    viewport: hand === 'right' ? { width: 390, height: 844 } : { width: 740, height: 360 },
    save: { opt: { hand } },
  });
  await p.evaluate(() => {
    __ets.goto(0, 0);
    adv(60, null, false);
  });
  const cdp = await p.context().newCDPSession(p),
    [W, H] = await p.evaluate(() => [innerWidth, innerHeight]),
    X = (x) => (hand === 'left' ? W - x : x),
    ev = async (type, pts) => {
      await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x: X(x), y, id })) });
      await p.waitForTimeout(40); // the browser holds moves back for its own next frame
    };
  await ev('touchStart', [[90, H * 0.6, 1]]);
  await p.evaluate(() => adv(1, null, false));
  await count(p);
  const x0 = await p.evaluate(() => __ets.sim.p.x);
  await ev('touchMove', [[140, H * 0.6, 1]]);
  await p.evaluate(() => adv(20, null, false));
  const mv = (await p.evaluate(() => __ets.sim.p.x)) - x0;
  // a second finger while the stick is held: a tap, then a swipe up
  const fx = W - 40,
    fy = H * 0.3;
  await ev('touchStart', [
    [140, H * 0.6, 1],
    [fx, fy, 2],
  ]);
  await ev('touchEnd', [[fx, fy, 2]]);
  await p.evaluate(() => adv(50, null, false));
  await ev('touchStart', [
    [140, H * 0.6, 1],
    [fx, fy + 40, 3],
  ]);
  await ev('touchMove', [
    [140, H * 0.6, 1],
    [fx, fy, 3],
  ]);
  await p.evaluate(() => adv(3, null, false));
  const dry = await p.evaluate(() => (adv(2, null, false), document.getElementById('t-da').classList.contains('dry')));
  await ev('touchEnd', [[fx, fy, 3]]);
  await p.evaluate(() => adv(50, null, false));
  // slide from cut to parry without lifting
  const c = await p.evaluate(() =>
    ['t-atk', 't-gd', 't-da', 't-te'].map((i) => {
      const r = document.getElementById(i).getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2, r.width, r.x, r.right, r.y, r.bottom];
    }),
  );
  await ev('touchStart', [
    [140, H * 0.6, 1],
    [X(c[0][0]), c[0][1], 4],
  ]);
  await ev('touchMove', [
    [140, H * 0.6, 1],
    [X(c[1][0]), c[1][1], 4],
  ]);
  await p.evaluate(() => adv(4, null, false));
  await ev('touchEnd', [[X(c[1][0]), c[1][1], 4]]);
  const held = await p.evaluate(() => {
    const x = __ets.sim.p.x;
    adv(12, null, false);
    return Math.abs(__ets.sim.p.x - x);
  });
  await ev('touchEnd', [[140, H * 0.6, 1]]);
  const s = await p.evaluate(() => {
    adv(30, null, false);
    return seen;
  });
  const still = await p.evaluate(() => {
    const x = __ets.sim.p.x;
    adv(20, null, false);
    return Math.abs(__ets.sim.p.x - x);
  });
  ok(`touch, ${hand} hand: stick`, hand === 'right' ? mv > 0.8 : mv < -0.8, mv.toFixed(2));
  ok(
    `touch, ${hand} hand: tap cuts, swipe dashes up, thumb slides to parry`,
    s.swing >= 1 && s.dash === 1 && Math.abs(Math.abs(s.to) - Math.PI) < 0.2 && s.guard === 1,
    s,
  );
  ok(
    `touch, ${hand} hand: dash greys out, stick holds through it all, then lets go`,
    dry && still < 0.05 && held > 0.3,
    `${dry} ${still.toFixed(2)}`,
  );
  const inside = c.every((q) => q[3] >= 0 && q[4] <= W && q[5] >= 0 && q[6] <= H && q[2] >= 44),
    apart = c.every((q, i) => c.every((r, j) => i >= j || Math.hypot(q[0] - r[0], q[1] - r[1]) >= (q[2] + r[2]) / 2));
  ok(`touch, ${hand} hand: buttons on screen, 44 px or more, not touching`, inside && apart);
}
await done(b);
