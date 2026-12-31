/* Puts a game together. The same function makes the one in the page and the one in a Node test: a Node game has no picture,
   no sound and no page, but it has the street, the people, the rules and the clock, so a whole night can be played in a second. */
import content from '#content';
import { makeBus } from './bus.js'; import { makeRng } from './rng.js'; import { makeLoop } from './clock.js'; import { makeRules } from './rules.js';
import { makeStore } from './store.js'; import { makeSaves, memoryStorage } from './saves.js'; import { makeSettings } from './settings.js';
import { makeQuality, guessTier, TIERS } from './quality.js'; import { makeAssets } from './assets.js'; import { makeInput } from './input.js';
import { makeCam } from './cam.js'; import { makeLayers } from './layers.js'; import { makeAct } from './act.js'; import { makeHooks } from './hooks.js';
import { install as data } from '../data/index.js'; import { install as render } from '../render/index.js'; import { install as world } from '../world/index.js';
import { install as people } from '../people/index.js'; import { install as player } from '../player/index.js'; import { install as minute } from '../minute/index.js';
import { install as talk } from '../talk/index.js'; import { install as fight } from '../fight/index.js'; import { install as sound } from '../sound/index.js';
import { install as ui } from '../ui/index.js'; import { install as flow } from '../flow/index.js';

const DEPTS = { data, render, world, people, player, minute, talk, fight, sound, ui, flow };
/* who moves first in a step, and who draws last. Fixed for good: a change here changes how the game feels */
const STEP = ['flow', 'talk', 'minute', 'fight', 'player', 'people', 'world', 'sound', 'ui'], STILL = ['flow', 'sound', 'ui'];
const FRAME = ['world', 'people', 'player', 'fight', 'minute', 'talk', 'sound', 'ui', 'render'];

/* A thing that moves on the fixed step and is drawn between steps. game.track(mover, object) copies it across, smoothly. */
export class Mover {
  constructor(x = 0, y = 0, z = 0, yaw = 0) { this.object = null; this.place(x, y, z, yaw); }
  /* jump there: no sliding across the street on the next frame */
  place(x, y, z, yaw = this.yaw || 0) { this.x = this.px = x; this.y = this.py = y; this.z = this.pz = z; this.yaw = this.pyaw = yaw; return this; }
}
export const turnTo = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

export function createGame(o = {}) {
  const params = o.params || {}, headless = !!o.headless, bus = makeBus(), g = { headless, params, bus, content, strict: headless || !!params.dev, build: o.build || 'dev', errors: [] };
  const storage = o.storage === undefined ? memoryStorage() : o.storage;
  g.rng = makeRng(+(params.seed || 1147)); g.saves = makeSaves(bus, storage, g.build); g.settings = makeSettings(bus, g.saves.raw);
  const want = params.tier || g.settings.get('tier'); g.quality = makeQuality(bus, TIERS[want] ? want : guessTier(), headless || params.manual !== undefined || TIERS[want] ? 1 : 0.72);
  g.assets = makeAssets(bus, { readFile: o.readFile }); g.rules = makeRules(g); g.store = makeStore(bus, content, g.strict); g.layers = makeLayers(bus); g.scene = g.layers.scene;
  g.t = 0;            /* seconds of play */
  g.wt = 0;           /* seconds the world has lived: rain, people and lamps use this one */
  g.worldScale = 1;   /* the rain slows and hangs: 1 to 0. The player, the camera and the interface never slow */
  g.paused = false;

  /* what the player's hands are in: street, talk, minute, fight, scene, menu. A stack: a menu over a talk over a street */
  const stack = ['street'];
  g.mode = {
    now: 'street', stack, is: m => g.mode.now === m,
    push(m) { stack.push(m); change(); }, pop(m) { const i = stack.lastIndexOf(m); if (i > 0) { stack.splice(i, 1); change(); } }, reset() { stack.length = 1; change(); }
  };
  function change() { const was = g.mode.now, now = stack[stack.length - 1]; g.mode.now = now; if (was !== now) bus.emit('mode', now, was); }

  const tracked = [];
  g.track = (m, object) => { m.object = object; if (!tracked.includes(m)) tracked.push(m); return m; };
  g.untrack = m => { const i = tracked.indexOf(m); if (i >= 0) tracked.splice(i, 1); };

  g.input = makeInput(g); g.cam = makeCam(g); g.act = makeAct(g);
  const fail = (who, e) => { const m = `${who}: ${e && e.stack || e}`; if (g.errors.length < 40) g.errors.push(m); if (g.strict && !params.room) throw e; console.error(m); bus.emit('game.error', who, e); };

  const R = g.rules, S = g.store;
  R.fact('has', id => S.has(id), 'cards'); R.fact('mode', m => g.mode.now === m); R.fact('layer', l => g.layers.now === l); R.fact('save', x => !!(g.saves.last() && g.saves.last().ok) === (x === 'ok'));
  R.effect('set', ['flags', '?'], (f, v) => S.set(f, v === undefined ? true : v === 'false' ? false : isNaN(v) ? v : +v)); R.effect('add', ['flags', '?'], (f, k) => S.add(f, k === undefined ? 1 : +k));
  R.effect('give', ['cards'], id => S.give(id)); R.effect('take', ['cards'], id => S.take(id)); R.effect('rig', ['?', '?'], (id, s) => g.cam.use(id, +(s || 0))); R.effect('emit', ['?', '?'], (n, a) => bus.emit(n, a));
  g.saves.part('store', S); g.saves.part('rng', { save: g.rng.save, load: g.rng.load, reset: () => g.rng.reset() }); g.saves.part('act', g.act);
  g.saves.part('time', { save: () => ({ t: g.t, wt: g.wt }), load(o) { g.t = o.t; g.wt = o.wt; }, reset() { g.t = g.wt = 0; g.worldScale = 1; } });

  for (const n in DEPTS) { try { g[n] = DEPTS[n](g) || {}; } catch (e) { g[n] = quiet(n); fail(n, e); } }

  const call = (list, fn, a, b) => { for (let i = 0; i < list.length; i++) { const d = g[list[i]]; if (d[fn]) { try { d[fn](a, b); } catch (e) { fail(list[i] + '.' + fn, e); } } } };
  g.fixed = dt => {
    for (let i = 0; i < tracked.length; i++) { const m = tracked[i]; m.px = m.x; m.py = m.y; m.pz = m.z; m.pyaw = m.yaw; }
    g.input.fixed(dt); if (g.paused) { call(STILL, 'fixed', dt, 0); if (g.room && g.room.fixed) g.room.fixed(dt, 0); return; }
    const w = dt * g.worldScale; g.t += dt; g.wt += w; call(STEP, 'fixed', dt, w); if (g.room && g.room.fixed) g.room.fixed(dt, w); g.act.fixed(dt); g.cam.fixed(dt);
  };
  g.frame = (alpha, real) => {
    for (let i = 0; i < tracked.length; i++) { const m = tracked[i], q = m.object; if (!q) continue; q.position.set(m.px + (m.x - m.px) * alpha, m.py + (m.y - m.py) * alpha, m.pz + (m.z - m.pz) * alpha); q.rotation.y = m.pyaw + turnTo(m.pyaw, m.yaw) * alpha; }
    g.cam.frame(alpha); call(FRAME, 'frame', alpha, real);
  };
  g.loop = makeLoop({ fixed: g.fixed, frame: g.frame, onFrameTime: ms => g.quality.feed(ms) });
  /* everything back to nothing. flow.goto and loading a save both begin here */
  g.reset = () => { g.mode.reset(); g.cam.reset(); g.input.reset(); g.saves.reset(); for (const n in DEPTS) if (g[n].reset) g[n].reset(); };
  g.hooks = makeHooks(g); return g;
}
/* a department that failed to start is replaced by one that answers nothing, so the other ten can go on working in their rooms */
function quiet(name) { console.warn(`${name} did not start; everything it is asked for is ignored`); const f = () => undefined; return new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'fixed' || k === 'frame' || k === 'reset' ? undefined : f, set: (o, k, v) => { o[k] = v; return true; } }); }
