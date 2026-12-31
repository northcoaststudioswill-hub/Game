// ONE GAME FROM THE START (Hana). What comes after what, and where he was. Everybody else only says what has happened; this file leads him on.
//   title > cine/granny.js > mesas wrecks deep cathedral hermit, as in 1.0 > the sea comes home, cine/gift.js > the town > a door > its level > 'level:done' { id } > the town, that level cleared
//   S.road = { at, town: [x, y, z, yaw], post: { id, i, pos, yaw }, gift, kept: { id: { key: value } } } in the save. at = where 'Continue' leads: a place of the first stretch (it begins anew, as in 1.0), 'gift', 'town', or a level behind a door at its last post
//   G.journey.keep(id, key, value), kept(id, key)   what was found in a level survives leaving it.   Event 'road:resume' { id, i } when he comes back at post i
import { LEVELS } from './game.js';
import * as RIG from '../rigging/plan.js';
export const DOORS = { rigging: 'rigging', scales: 'scales' };          // which door has a real level behind it; all others lead to the terrace (levels/beyond.js)
export const FAR = ['town', 'beyond', 'rigging', 'scales'];
export default function createJourney(G) {
  const S = G.save.data, R = () => S.road ??= {}, wait = ms => new Promise(r => setTimeout(r, G.TEST ? 0 : ms)), PAINT = globalThis.requestAnimationFrame, painted = async n => { if (!G.TEST) while (n-- > 0) await new Promise(r => PAINT(r)); }, save = () => G.save.write();
  // AN OLDER SAVE (skytide.html, 31 December). There the market door led to a terrace, or to a grey sketch, and both counted as done. Now the Scales are real: they are open and still to be done, and a post of the sketch is forgotten. All else stays
  if ((S.road?.v || 0) < 2) { if (S.road?.at) { delete S.town?.done?.scales; delete S.levels.scales; if (S.road.post?.id === 'scales') delete S.road.post; } R().v = 2; }
  let busy = false, fresh = false, tick = 0; const far = id => FAR.includes(id ?? G.game?.levelId), known = id => LEVELS.includes(id) || far(id);
  const veil = document.createElement('div'); veil.style.cssText = 'position:fixed;inset:0;z-index:40;pointer-events:none;opacity:0;transition:opacity .28s ease-in;background:radial-gradient(circle at 50% 45%,#bff3e6,#2f9d94 55%,#0b4a4f)'; document.body.append(veil);
  // through a sheet of sea: it closes, the place changes, it opens
  async function through(f) { if (busy) return; busy = true; G.ui.prompt?.(null); veil.style.opacity = 1; await wait(320); try { await f(); } catch (e) { console.error('journey', e); } await painted(3); veil.style.transition = 'opacity .6s ease-out'; veil.style.opacity = 0; setTimeout(() => { veil.style.transition = 'opacity .28s ease-in'; busy = false; }, G.TEST ? 0 : 650); }
  const lessons = () => Object.assign(S.settings.learned ??= {}, { move: true, jump: true, throw: true, slam: true });   // whoever is this far has the first stretch behind him
  async function town(from = null, { at = null } = {}) { lessons(); G.town.from = from; await G.game.startLevel('town'); if (at) stand(at.slice(0, 3), at[3]); }
  function stand(p, yaw) { G.events.emit('cine:none', {}); G.player.teleport(new G.THREE.Vector3(...p), yaw); G.cam.yaw = yaw; G.cam.snap?.(); }
  async function level(id, anew, at = null) { const p = at ? { id, i: at.i, pos: at.pos, yaw: at.yaw || 0 } : anew ? null : R().post; if (anew) delete R().post; lessons(); await G.game.startLevel(id); if (p?.id === id) { G.game.checkpoint.pos.set(...p.pos); G.game.checkpoint.yaw = p.yaw; stand(p.pos, p.yaw); G.events.emit('road:resume', { id, i: p.i }); } }
  // a scene of cine/: function (G) that returns a promise, or function (G, done)
  const scene = f => new Promise((ok, no) => { try { const r = f(G, ok); if (f.length < 2) Promise.resolve(r).then(ok, no); else r?.catch?.(no); } catch (e) { no(e); } });
  const J = {
    through, far, doors: DOORS, get busy() { return busy; }, get road() { return R(); },
    keep(id, key, v) { ((R().kept ??= {})[id] ??= {})[key] = v; save(); }, kept: (id, key) => { const k = R().kept?.[id]; return key ? k?.[key] : k || {}; },
    // where 'Continue' leads
    get started() { return !!(R().at && R().at !== 'mesas') || S.unlocked > 1 || !!S.levels.mesas?.done; },
    next() { const at = R().at; if (at === 'gift' || at === 'town' || DOORS[at] || at === 'scales') return at; if (LEVELS.includes(at) && !S.levels[at]?.done) return at; return LEVELS.find((l, i) => i < S.unlocked && !S.levels[l]?.done) || (R().gift ? 'town' : 'gift'); },
    names: { gift: '', town: 'The Town', beyond: '', rigging: 'The Rigging', scales: 'The Scales' },
    takes: id => id === 'gift' || far(id),
    // called by the menus (ui/index.js go), its wave is already over the picture
    async enter(id, { anew = false, at = null } = {}) {
      if (id === 'gift') { await G.game.startLevel('mesas', { keepState: true }); G.game.state = 'boot'; G.game.setState('ending'); return; }
      if (id === 'town') return town(null, { at: anew ? null : R().town });
      try { return await level(id, anew, at); } catch (e) { console.warn('no level here yet', id, e); G.town.from = Object.keys(DOORS).find(d => DOORS[d] === id) || id; return G.game.startLevel('beyond'); }
    },
    toTown: () => through(() => town(DOORS[G.game.levelId] || G.game.levelId === 'scales' ? G.game.levelId : G.town.from)),
    // the first minute; false = there is no scene of our own yet, the menu then shows the opening of 1.0
    async granny() { const f = (await import('../cine/granny.js')).default; if (!f) return false; await scene(f); return true; },
    // after the first boss: the sea comes home, the crab gives him the hook, and then the town rises out of the water. No credits, those belong to the end
    async home() {
      R().at = 'gift'; save(); let M = {}; try { M = await import('../cine/gift.js'); } catch (e) { console.warn('gift', e); }
      await G.seam?.close(420); const sea = M.home ? scene(M.home) : G.chars.epilogue?.(); G.seam?.cover(700); await sea; if (G.game.state !== 'ending') return;
      if (M.default) await scene(M.default); if (G.game.state !== 'ending') return;
      await G.seam?.close(420); G.chars.story?.stop?.(); R().gift = true; R().at = 'town'; delete R().town; save(); await town(); G.seam?.cover(500);
    },
    // Start anywhere: every point of this edition, always open. It changes nothing he has won, only where 'Continue' leads
    anywhere() { const go = (id, o) => ({ id, ...o }); return [['The beginning', go('first')], ['Coral Mesas', go('mesas')], ['Wreck Graveyard', go('wrecks')], ['Lantern Deep', go('deep')], ['Kelp Cathedral', go('cathedral')], ['The Grand Hermit', go('hermit')], ['The sea comes home', go('gift')], ['The town, first time', go('town', { anew: true, again: true })], ['The Rigging', go('rigging', { anew: true })], ...(RIG.START || []).map((p, i) => [`The Rigging: ${p.name}`, go('rigging', { anew: true, at: { i: p.i ?? i, pos: p.pos, yaw: p.yaw } })]), ['The Scales', go('scales', { anew: true })], ...(J.extra || [])]; },
    async anywhereGo(o) { if (o.again) G.events.emit('cine:again', { id: o.id }); await J.enter(o.id, o); },
    // THE FIRST PRESS. A browser gives no sound before it: so all stands still behind the cover until somebody presses anything; then the sea falls away, with sound. The press is used up
    cover() {
      const B = globalThis.__boot; if (G.TEST || !B?.done) return; const done = B.done, box = document.getElementById('boot'), old = box?.querySelector('p'), text = old?.cloneNode(false); G.hold = true;   // main.js: the first four pictures are drawn to be ready, not to be played
      B.done = () => { G.loading = true; B.step?.(1); if (text) { old.replaceWith(text); text.textContent = matchMedia('(pointer:coarse)').matches ? 'Tap' : 'Press any button'; text.classList.add('go'); }
        let gone = false, pad = 0; const ev = ['keydown', 'pointerup'], go = e => { if (gone || (e?.type === 'keydown' && (e.repeat || e.metaKey || e.ctrlKey || e.altKey || /^(Control|Alt|Meta|Shift|F\d)/.test(e.key)))) return; gone = true; if (e?.type === 'keydown') { e.preventDefault(); e.stopImmediatePropagation(); addEventListener('keyup', u => { u.preventDefault(); u.stopImmediatePropagation(); }, { capture: true, once: true }); } for (const n of ev) removeEventListener(n, go, true); cancelAnimationFrame(pad); try { G.audio.unlock?.(); } catch { } done();
          const on = () => { if (G.input.gamepad?.()?.buttons.some(b => b.pressed)) return void setTimeout(on, 40); /* a pad's button is let go first, else it would choose the first line of the title, too */ for (let i = 0; i < 3; i++) { G.input.frame?.(1 / 60); G.input.endFrame?.(); } G.hold = G.loading = false; }; setTimeout(on, G.game.state === 'title' ? 250 : 800); };
        for (const n of ev) addEventListener(n, go, true); (function poll() { pad = requestAnimationFrame(poll); const g = G.input.gamepad?.(); if (g?.buttons.some(b => b.pressed)) go(); })(); };
    },
    // where he stands in the town, once in a while: only on firm ground, dry, and not in the room one leaves without the bell
    step(dt) { if ((tick -= dt) > 0 || G.game.state !== 'playing' || G.game.levelId !== 'town') return; tick = 4; const P = G.player, q = P.pos; if (!P.grounded || P.groundMover || busy || q.y < 1.5 || G.game.level?.snug?.some(z => q.x > z.x0 - 1 && q.x < z.x1 + 1 && q.y > z.y0 - 1 && q.y < z.y1 + 1 && q.z > z.z0 - 1 && q.z < z.z1 + 1)) return; R().town = [...q.toArray(), P.yaw].map(v => +v.toFixed(2)); save(); },
    name: 'journey',
  };
  // where he is, is written down when he really plays there: the title and the scenes also build places. Through a door the state stays 'playing' and says nothing, so both are asked
  const here = () => { const id = G.game.levelId; if (!fresh || G.game.state !== 'playing' || G.tideMode || G.tide?.on || !known(id)) return; fresh = false; R().at = id === 'beyond' ? 'town' : id; save(); };
  G.events.on('level:start', () => { fresh = true; here(); }); G.events.on('state', here);
  G.events.on('checkpoint', ({ pos }) => { const id = G.game.levelId; if (!far(id) || id === 'town' || id === 'beyond') return; const l = (G.game.level?.entities || []).filter(e => e.type === 'checkpoint').map(e => e.pos.isVector3 ? e.pos.toArray() : e.pos); let i = -1, d = 1e9; l.forEach((p, k) => { const q = Math.hypot(p[0] - pos.x, p[1] - pos.y, p[2] - pos.z); if (q < d) { d = q; i = k; } }); R().post = { id, i, pos: pos.toArray().map(v => +v.toFixed(2)), yaw: G.game.checkpoint.yaw }; save(); });
  G.events.on('town:door', ({ id }) => { if (busy || !G.town.open(id)) return; through(async () => { G.town.from = id; const real = DOORS[id]; if (real) try { return await level(real, R().post?.id !== real); } catch (e) { console.warn('no level behind this door yet', id, e); } await G.game.startLevel('beyond'); }); });
  const cleared = id => through(async () => { delete R().post; await town(id); setTimeout(() => G.town.clear(id), G.TEST ? 0 : 1500); });   // he first sees where he stands, then it becomes bright
  G.events.on('beyond:back', () => cleared(G.town.from));
  G.events.on('level:done', ({ id }) => { const s = G.game.stats, o = S.levels[id] || {}; S.levels[id] = { done: true, pearls: Math.max(o.pearls || 0, s.pearls), pearlsTotal: s.pearlsTotal, relics: s.relics.map((r, i) => r || !!o.relics?.[i]), time: Math.min(o.time || 1e9, s.time), chain: Math.max(o.chain || 0, s.bestChain) }; save(); cleared(id); });
  return J;
}
