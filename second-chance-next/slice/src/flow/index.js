/* FLOW: what happens next. The first press, checkpoints, the steps of the night, staged beats, who is on the street, falling and getting up, the dip to
   black, pause, the last press, and when to save. Owner: the engineer of conversations and flow.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT
     flow.begin()              the first thing a player sees after the still picture: the street, and Start; or the newest save behind "Go on"
     flow.goto(id)             content/checkpoints/<id>: { name, map, night, at: mark, layer, quest: "quest.step", effects: [], open }. Everything is put back first
                               night: which staging, which story. A checkpoint without one gets the staging without one. open: run the first two minutes
     flow.load(doc)            a save document
     flow.save(label)          { ok, why }. Never during a fight, a talk, a beat or the opening (it waits for the end). Effect: "save 'The roof'"
     flow.dip(fn, down, up)    to black, fn() while nobody can see, and back. The only way to change place
     flow.beat(id) / flow.skip()   content/beats/<id>, steps in order: { do: effects } { who, say, vo } { wait } { until: condition } { cam: { at, look, fov, to, over }, blend } { rig, blend }.  Effect: "beat opening"
     flow.quest(id, step)      Effect: "quest first.door". The step we are on is the first whose "done" is not yet true
     flow.goal()               the current step, or null. Nobody prints it by itself: Nell says it when asked
     flow.pause(on)
     flow.populate()           puts everybody in content/staging where they belong tonight. After that they move by themselves, unseen (stage.js)
     flow.stage                stage.send(id, path, speed), stage.follow(id, on), stage.seen(figure), stage.follower
     flow.fall(why)            he is knocked flat; Nell gets him up. Also the event player.flat(why), and the effect "down fight" (fall.js). Then flow.up(why)
     flow.opening              { stage, on, pull 0..1, hint }     the first two minutes (opening.js)
     flow.ending               { page, press() }                 the last one (ending.js)
     flow.front(over)          the front page: Start, or Go on
     content/nights/<id>.json  { quest, first, saves: { step: line id }, opening: {}, print: {}, acts: [{ id, on, arg, when, near, r, y, wait, do: [], again }] }: what sets what off
   Emits: flow.checkpoint(id), flow.step(quest, step), flow.beat(id), flow.beat_end(id), flow.say(who, text, step), flow.hush, flow.pause(on), flow.ask_nell(step), flow.title(on), flow.title_gone, flow.front({ over, fresh } | null),
          flow.stick, flow.grab(on), flow.loose, flow.shot(n), flow.opening(stage), flow.page(page | null), flow.turn, flow.fall(why), flow.up(why), flow.look(place | null), other.step(place, n), coat.look(card)
   Draws its own pages (pages.js) until the interface says it does: ui.draws = { pages: true }.
   Saves: the night, the quest and the step, and what has been set off. */
import { makeStage } from './stage.js'; import { makeLooks } from './looks.js'; import { makeFall } from './fall.js'; import { makeOpening } from './opening.js'; import { makeEnding } from './ending.js'; import { makePages } from './pages.js';
export function install(game) {
  const { bus, rules, content, input, saves, render, layers, cam, player, world, talk } = game, C = kind => content[kind] || {}, L = game.data.line; let q = null, qi = 0, base = 0, beat = null, bi = 0, bt = 0, dip = null, dipping = false, want = null, here = null, N = null, acts = [], fired = new Set(), wide = 0, front = false, first = false, stray = 0;
  const F = {
    night: null, stage: makeStage(game), looks: makeLooks(game), falls: makeFall(game), get staging() { return F.opening.on && F.opening.stage !== 'title'; },
    begin() { const d = game.params.fresh ? null : saves.latest(); if (game.params.at) { F.goto(game.params.at); return; } if (d) { F.load(d); F.front(!!game.store.get('hour_done')); } else { first = true; F.goto(C('nights').friday ? C('nights').friday.first : 'start'); first = false; F.front(false); } },
    goto(id) {
      if (id === 'start' && dipping && C('nights').friday) id = C('nights').friday.first;       // "From the beginning" in the pause menu, until content/checkpoints/start is the beginning
      const c = C('checkpoints')[id]; if (!c) throw new Error(`no checkpoint "${id}". There are: ${Object.keys(C('checkpoints')).join(' ')}`); game.reset(); here = id; world.load(c.map); minuteFor(c.map); layers.set('tonight'); player.place(c.at); cam.use('street'); tonight(c.night || null); if (c.night) { rules.run(c.effects); for (const s of acts) if (s.a.on) s.armed = false; } F.populate(); if (c.quest) F.quest(...c.quest.split('.')); if (!c.night) rules.run(c.effects); if (c.struck) { game.minute.model.putOut(c.struck); game.minute.model.enter(); want = null; } if (c.layer && c.layer !== 'tonight') { layers.set(c.layer); if (c.layer === 'minute') game.minute.begin(); }
      if (c.with) { const f = game.people.get(c.with) || game.people.make(c.with, 'tonight', c.at); f.place(player.body.x - Math.sin(player.body.yaw) * 1.2, player.body.y, player.body.z - Math.cos(player.body.yaw) * 1.2, player.body.yaw); F.stage.follow(c.with, true); }
      if (c.open === 'terms') F.opening.terms(N.opening); else if (c.open) F.opening.begin(N.opening, first); bus.emit('flow.checkpoint', id);
    },
    load(d) { game.reset(); layers.set('tonight'); saves.apply(d); here = null; if (world.map) minuteFor(world.map.id); cam.use('street'); F.populate(); bus.emit('flow.checkpoint', null); },
    save(label) { if (busy()) { if (!saves.raw.write('try', '1').ok) return saves.save(label); /* it never will be: say so now, not later */ want = label; return { ok: false, why: 'later' }; } want = null; return saves.save(label); },
    dip(fn, down = 0.2, up = 0.5) { if (dip) dip.fn && dip.fn(); dip = { fn, down, up, t: 0 }; player.hold('dip'); },
    quest(id, step) { q = C('quests')[id]; if (!q) throw new Error('no quest ' + id); q.id = id; base = qi = Math.max(0, step ? q.steps.findIndex(s => s.id === step) : 0); bus.emit('flow.step', id, q.steps[qi].id); },
    goal: () => q ? q.steps[qi] || null : null, state: () => ({ checkpoint: here, night: F.night, quest: q && q.id, step: q && q.steps[qi] ? q.steps[qi].id : null, beat: beat && beat.id, opening: F.opening.stage || null, page: F.ending.page && (F.ending.page.side || F.ending.page.kind), down: F.falls.on }),
    beat(id) { const b = C('beats')[id]; if (!b) throw new Error('no beat ' + id); beat = { id, steps: b.steps }; bi = -1; game.mode.push('scene'); player.hold('beat'); bus.emit('flow.beat', id); nextBeat(); },
    skip() { if (!beat) return; while (beat) { const s = beat.steps[bi]; if (s && s.keep) break; nextBeat(true); } },
    pause(on) { if (on === game.paused || front) return; game.paused = on; if (on) game.mode.push('menu'); else game.mode.pop('menu'); bus.emit('flow.pause', on); },
    populate() { F.stage.set(F.night); }, fall: why => F.falls.down(why),
    /* nothing but the street and a word or two. The first press is also what lets a browser make a sound */
    front(over) {
      const o = F.opening.stage === 'front', items = []; front = true; if (!game.mode.is('menu')) game.mode.push('menu'); player.hold('front'); talk.hushed = true; const shut = fn => () => { front = false; bus.emit('flow.front', null); game.ui.menu(null); game.mode.pop('menu'); player.release('front'); talk.hushed = F.opening.on; fn(); };
      const again = () => F.dip(() => F.goto(C('nights').friday.first), 0.25, 0.8);
      if (o) items.push({ label: L('start'), run: shut(() => F.opening.start()) }); else if (over) items.push({ label: L('back_street'), run: shut(() => F.dip(() => { F.ending.reset(); player.release('print'); game.mode.pop('scene'); talk.hushed = false; }, 0.05, 1)) }, { label: L('restart'), run: shut(again) }); else items.push({ label: L('go_on'), run: shut(() => {}) }, { label: L('restart'), run: shut(again) });
      bus.emit('flow.front', { over: !!over, fresh: o }); game.ui.menu({ title: over ? L('at_done') : '', items, front: true, close: () => { if (front) F.front(over); } });
    },
    get fronting() { return front; },
    fixed(dt) {
      if (dip) { dip.t += dt; if (dip.fn) { wide = Math.min(1, dip.t / dip.down); if (dip.t >= dip.down + 0.05) { const f = dip.fn; dip.fn = null; dip.t = 0; dipping = true; try { f(); } finally { dipping = false; } } } else { wide = Math.max(0, 1 - dip.t / dip.up); if (dip.t >= dip.up) { dip = null; wide = 0; player.release('dip'); } } }
      render.look.fade = Math.max(wide, F.opening.dark, F.falls.dark, F.ending.dark);
      if (input.take('pause')) { if (front) { /* there is nothing to pause */ } else if (game.mode.is('menu') && !game.paused) bus.emit('ui.close'); else F.pause(!game.paused); } if (game.paused || front) return;
      F.opening.fixed(dt); F.falls.fixed(dt); F.ending.fixed(dt); F.looks.fixed(dt);
      if (beat) { bt += dt; const s = beat.steps[bi]; if ((s.wait !== undefined && bt >= s.wait) || (s.until && rules.test(s.until)) || (s.say && ((bt > 0.3 && input.take('ok')) || (s.for && bt >= s.for))) || (s.wait === undefined && !s.until && !s.say)) nextBeat(); }
      if (q) { let n = base; while (n < q.steps.length && rules.test(q.steps[n].done)) n++; if (n !== qi) { const from = qi; if (n > from) for (let i = from; i < n; i++) if (q.steps[i]) rules.run(q.steps[i].leave); qi = n; const s = q.steps[n]; if (s) { if (n > from) rules.run(s.enter); bus.emit('flow.step', q.id, s.id); } } if (N) kept(); }
      /* a fixed lens that nobody is holding any more is given back to the street */
      stray = N && cam.id === 'fixed' && game.mode.is('street') && !F.looks.on && !F.staging && !beat ? stray + dt : 0; if (stray > 0.6) { stray = 0; cam.use('street', 0.6); }
      F.stage.fixed(dt, dt * game.worldScale); if (acts.length && !F.staging) set_off(dt);
      if (want && !busy()) F.save(want);
    },
    reset() { q = null; qi = base = 0; beat = null; dip = null; wide = 0; want = null; front = false; if (game.paused) game.paused = false; N = null; F.night = null; acts = []; fired.clear(); was.clear(); F.opening.reset(); F.falls.reset(); F.ending.reset(); F.looks.reset(); F.stage.reset(); }
  };
  /* what these things sound like. A cue of the sound department's own, by the plain name, is used as soon as there is one */
  const noise = (n, o) => game.sound.play(game.sound.cues && game.sound.cues[n] ? n : 'flow.' + n, o), NOISE = { 'flow.shot': 'shot', 'flow.title': 'title', 'flow.fall': 'fall' }; for (const e in NOISE) bus.on(e, x => { if (x) noise(NOISE[e]); }); bus.on('flow.turn', () => noise('turn')); bus.on('flow.grab', on => { if (!C('fights').grip) noise(on ? 'grab' : 'loose'); }); bus.on('other.step', (at, n) => noise(n % 2 ? 'scrape' : 'step', { at })); bus.on('other.bolt', () => noise('bolt', { at: { x: 19.4, y: 7, z: 14.7 } })); bus.on('other.latch', () => noise('latch', { at: { x: -2.8, y: 1, z: 16.5 } }));
  F.opening = makeOpening(game, F); F.ending = makeEnding(game, F);
  const busy = () => !!(talk.now || (game.fight.on && !game.fight.rest) || beat || dip || front || F.staging || F.falls.on || F.ending.page), minuteFor = map => { const id = Object.keys(C('minutes')).find(k => C('minutes')[k].map === map); if (id) game.minute.load(id); };
  function nextBeat(fast) { bi++; bt = 0; const s = beat.steps[bi]; if (!s) { const id = beat.id; beat = null; game.mode.pop('scene'); player.release('beat'); if (cam.id === 'fixed') cam.use('street', fast ? 0 : 0.8); bus.emit('flow.beat_end', id); return; } if (s.do) rules.run(s.do); if (s.cam) cam.shot(s.cam, s.blend || 0); if (s.rig) cam.use(s.rig, s.blend || 0); if (s.say && !fast) bus.emit('flow.say', s.who, s.say, s); }
  function tonight(id) { F.night = id; N = id ? C('nights')[id] : null; if (id && !N) throw new Error('no nights/' + id); acts = N ? N.acts.map(a => ({ a, t: 0, armed: !a.on })) : []; if (N) { talk.load(id); for (const a of N.acts) if (a.on && !heard.has(a.on)) { heard.add(a.on); bus.on(a.on, (x, y) => { for (const s of acts) if (s.a.on === a.on && (s.a.arg === undefined || String(x) === s.a.arg) && (s.a.arg2 === undefined || String(y) === s.a.arg2) && rules.test(s.a.when)) { s.armed = true; s.t = 0; } }); } } }
  /* what sets what off: content/nights/<id>.json. Each once, unless it says "again". Remembered in the save */
  const heard = new Set(), was = new Set();
  function set_off(dt) {
    for (let i = 0; i < acts.length; i++) {
      const s = acts[i], a = s.a; if (!s.armed || (!a.again && fired.has(a.id))) continue; if ((a.mode || 'street') !== 'any' && !game.mode.is(a.mode || 'street') || (a.layer || 'tonight') !== layers.now) continue; if (!a.on && !rules.test(a.when) || a.near && !close(a)) { s.t = 0; continue; }
      if (a.with && !(F.stage.follower && F.stage.follower.id === a.with && Math.hypot(F.stage.follower.mover.x - player.body.x, F.stage.follower.mover.z - player.body.z) < 3.5 && Math.abs(F.stage.follower.mover.y - player.body.y) < 1)) continue;
      s.t += dt; if (s.t < (a.wait || 0)) continue; s.t = 0; if (a.on) s.armed = false; fired.add(a.id); rules.run(a.do);
    }
  }
  function close(a) { const b = player.body; let p = a.near; if (typeof p === 'string') { const f = game.people.get(p); p = f ? f.mover : world.marks()[p]; if (!p) return false; return Math.abs(p.y - b.y) < 1.5 && Math.hypot(p.x - b.x, p.z - b.z) < (a.r || 2); } return Math.abs(p[1] - b.y) < 1.5 && Math.hypot(p[0] - b.x, p[2] - b.z) < (a.r || 2); }
  /* a place is kept whenever a scene is over, in whatever order they are played */
  function kept() { const S = N.saves; for (let i = 0; i < q.steps.length; i++) { const id = q.steps[i].id; if (was.has(id) || !rules.test(q.steps[i].done)) continue; was.add(id); if (S[id] && was.ready) F.save(L(S[id])); } was.ready = true; }
  /* the first fight of these names that anybody has made. The men who are standing there are the men who fight */
  rules.effect('brawl', ['?', '?', '?'], (...ids) => { const id = ids.find(i => i && C('fights')[i]); if (!id || game.fight.on) return; if (id === 'satchel_men') { game.people.remove('heavy'); game.people.remove('heavy_b'); } else for (const m of C('fights')[id].men || []) { const f = game.people.get(m.id || m.cast); if (f) f.entry = null; } game.fight.start(id); });
  rules.fact('brawling', () => !!game.fight.on); rules.fact('combat', id => !!C('fights')[id]);
  bus.on('fight.end', id => { if (id === 'satchel_men') for (const f of ['f0', 'f1']) F.stage.leave(f); });
  rules.effect('save', ['?'], l => F.save(l)); rules.effect('beat', ['beats'], id => F.beat(id)); rules.effect('quest', ['?'], s => F.quest(...s.split('.'))); rules.effect('goto', ['checkpoints'], id => F.dip(() => F.goto(id))); rules.effect('unset', ['?'], id => { fired.delete(id); });
  bus.on('minute.out', () => { if (!F.staging) F.save(L('at_rain')); }); bus.on('minute.entered', () => F.save(L('at_entered'))); bus.on('fight.end', (id, won) => { if (won) F.save(L('at_fight')); else if (id === 'satchel_men' && N && !F.falls.on) F.fall('fight'); }); bus.on('scene.envelope', () => { if (N) ending = 0.35; });
  let ending = 0; const plain = F.fixed; F.fixed = dt => { plain(dt); if (ending > 0 && !game.paused && !talk.now) { ending -= dt; if (ending <= 0) F.ending.begin(N.print); } };
  saves.part('flow', { save: () => ({ night: F.night, quest: q && q.id, step: q && q.steps[base] ? q.steps[base].id : null, fired: [...fired] }), load(o) { if (o.night && C('nights')[o.night]) tonight(o.night); for (const a of o.fired || []) fired.add(a); if (o.quest && C('quests')[o.quest]) F.quest(o.quest, o.step); }, reset() {} });
  if (!game.headless) { makePages(game, F); document.addEventListener('visibilitychange', () => { if (document.hidden && q && !busy() && layers.now === 'tonight' && game.mode.is('street')) F.save(L('at_stood')); }); }
  return F;
}
