// Mashes random keys, clicks, taps and pad buttons through menus and fights in the real page. usage: node test/fuzz.mjs [seconds] [seed] [coast | upper]
import { launch, open, ok, done, errs } from './lib.mjs';
const sec = +process.argv[2] || 30,
  seed = +process.argv[3] || 1;
const b = await launch(),
  save = {
    tutDone: 1,
    ends: { eater: 1 },
    led: {
      blades: ['drowned', 'needle', 'penance', 'pair', 'wick'],
      blade: 'pair',
      m: {},
      // and somebody to take along, or be fought by
      deeds: { hunt: 9 },
      kid: {
        st: 'here',
        n: 1,
        at: seed % 2 ? 22.5 : 6,
        lead: 'trick',
        sword: 'brolly',
        trust: 6,
        hunts: 2,
        said: { came: 1, duel: 1 },
      },
    },
  };
const seen = {};
let actions = 0,
  frames = 0,
  stuck = '',
  odd = '';

const lanes = [
  [{ viewport: { width: 640, height: 360 } }, 1],
  [{ viewport: { width: 390, height: 640 }, hasTouch: true, isMobile: true }, 2],
];
await Promise.all(
  lanes.map(async ([o, n]) => {
    const p = await open(b, { every: 1, save, keep: true, ...o });
    await p.evaluate(
      ([seed, touch]) => {
        let s = seed;
        const R = (window.R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
        const real = Math.random;
        Math.random = R;
        window.gp = {
          connected: !touch,
          axes: [0, 0, 0, 0],
          buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
        };
        navigator.getGamepads = () => [gp];
        const K = [
          'KeyW',
          'KeyA',
          'KeyS',
          'KeyD',
          'KeyJ',
          'KeyJ',
          'KeyJ',
          'KeyK',
          'KeyK',
          'Space',
          'KeyQ',
          'KeyR',
          'Tab',
          'Enter',
          'Escape',
          'KeyP',
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
          'ShiftLeft',
        ];
        const pt = (type, x, y, id) => {
          const el = document.elementFromPoint(x, y) || document.body;
          el.dispatchEvent(
            new PointerEvent(type, {
              clientX: x,
              clientY: y,
              pointerId: id,
              pointerType: touch ? 'touch' : 'mouse',
              button: R() < 0.7 ? 0 : 2,
              bubbles: true,
              cancelable: true,
            }),
          );
          return el;
        };
        let stay = 0,
          was = '',
          T = 0;
        window.fuzz = (n) => {
          const G = __ets,
            seen = {};
          let acts = 0,
            bad = '';
          for (let i = 0; i < n; i++) {
            const k = R();
            acts++;
            if (k < 0.45 && !touch) {
              const c = K[(R() * K.length) | 0];
              key(c, R() < 0.45);
            } else if (k < 0.6) {
              const x = R() * innerWidth,
                y = R() * innerHeight,
                id = 1 + ((R() * 3) | 0),
                el = pt('pointerdown', x, y, id);
              if (R() < 0.5) pt('pointermove', x + R() * 90 - 45, y + R() * 90 - 45, id);
              pt(R() < 0.9 ? 'pointerup' : 'pointercancel', x, y, id);
              const btn = el.closest && el.closest('button');
              if (btn && !btn.disabled && !btn.dataset.a) btn.click();
              else if (el.closest && el.closest('#cards, #talk')) el.click(); // a real finger sends a click too
            } else if (k < 0.75) {
              const q = gp.buttons[(R() * 17) | 0];
              q.pressed = !q.pressed;
              gp.axes[(R() * 4) | 0] = R() * 2 - 1;
            }
            // get on with it: press something real in whatever is open
            else if (k < 0.85 && G.panel) {
              const L = [...document.querySelectorAll(`#${G.panel} button`)].filter((b) => b.offsetParent && !b.disabled);
              L.length && L[(R() * L.length) | 0].click();
            } else if (k < 0.853) window.dispatchEvent(new Event('blur'));
            else if (k < 0.856) window.dispatchEvent(new Event('resize'));
            // rooms end sooner and nobody dies too often, so more of the game goes by
            if (G.mode === 'fight' && R() < 0.05) {
              const e = G.sim.enemies.find((e) => G.sim.alive(e));
              e && G.sim.hurt(e, e.max * 0.4, 9, R() * 6, 'cut');
            }
            if (G.sim.p.hp < 30 && R() < 0.6 && G.sim.p.st !== 'dead') G.sim.p.hp = 60;
            adv(1 + ((R() * 9) | 0), null, false);
            T++;
            const st =
              G.mode + '/' + (G.at || '-') + (G.menu.on ? '.' + G.menu.tab : '') + (G.run ? `/${G.run.floor}.${G.run.room}` : '');
            seen[G.at || G.mode] = 1;
            if (G.run) seen['floor ' + (G.run.floor + 1)] = 1;
            if (st !== was) {
              was = st;
              stay = T;
            }
            const p = G.sim.p;
            if (![p.x, p.z, p.hp, p.meter, p.a].every(Number.isFinite)) bad = 'NaN in ' + st;
            if (document.querySelectorAll('.panel.on').length > 1) bad = 'two panels in ' + st;
            if (
              G.run &&
              !G.run.road &&
              !G.run.ring &&
              (G.run.floor > 4 ||
                G.run.eaten.length + G.run.spared.length > G.run.floor + 1 + (G.run.upper ? G.run.upper.f + 1 : 0))
            )
              bad = `beat ${G.run.eaten.length + G.run.spared.length} masters by floor ${G.run.floor + 1}`;
            try {
              JSON.parse(localStorage.getItem('eat-the-swordmasters.v1') || '{}');
            } catch (e) {
              bad = 'broken save';
            }
          }
          return { acts, bad, seen, was, stay: T - stay };
        };
        window.unreal = () => (Math.random = real);
      },
      [seed * 977 + n, !!o.hasTouch],
    );
    const upper = () =>
      p.evaluate(() => {
        const G = __ets;
        if (G.run && G.run.upper) return;
        G.goto(4, 0);
        Object.assign(G.run, { eaten: ['reed', 'first'], spared: ['lamp', 'abbot'], room: (R() * 4) | 0 });
        G.run.upper = {
          v: 1,
          f: (R() * 3) | 0,
          seats: [R() < 0.5 ? 'clay' : 'clock', R() < 0.5 ? 'grower' : 'onion', 'joiner'],
          fates: {},
          met: [],
        };
        if (R() < 0.25)
          Object.assign(G.run.upper, { f: 2, won: 1 }, R() < 0.5 ? { end: ['more', 'landing', 'bottom'][(R() * 3) | 0] } : {});
        G.sim.p.max = G.sim.p.hp = 400;
        G.upper.arrived();
        adv(60);
      });
    const coast = () =>
      p.evaluate(() => {
        const G = __ets;
        if (G.run && G.run.road) return;
        G.home({ from: 'new' });
        adv(60);
        G.coast.pick0 = {};
        G.shore.up('road', 1);
      });
    const t0 = Date.now(); // from when there is something to press, not from when the browser was asked for
    while (Date.now() - t0 < sec * 1000 && !errs.length) {
      if (process.argv[4] === 'upper') await upper();
      else if (process.argv[4]) await coast();
      const r = await p.evaluate(() => fuzz(60));
      actions += r.acts;
      frames++;
      Object.assign(seen, r.seen);
      if (r.bad) odd = r.bad;
      if (r.stay > 1500) {
        stuck = r.was;
        break;
      }
    }
    // after all that a person can still get out: reload and start again
    await p.reload();
    await p.waitForFunction(() => window.__ets);
    ok(
      `lane ${n} reloads to a title that works`,
      await p.evaluate(() => __ets.panel === 'title' && document.querySelector('#b-new').offsetParent !== null),
    );
  }),
);
const S = Object.keys(seen).sort();
ok('nothing impossible happened', !odd, odd);
ok('never stuck', !stuck, stuck);
ok(`${actions} random actions reached`, S.length >= 10, S.join(', '));
await done(b);
