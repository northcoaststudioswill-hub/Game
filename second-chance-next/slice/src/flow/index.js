/* FLOW: what happens next. Checkpoints, quest steps, staged beats, the dip to black, pause, and when to save. Owner: lead engineer.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT
     flow.begin()              the first thing a player sees after the still picture: the newest save, or the "start" checkpoint
     flow.goto(id)             content/checkpoints/<id>: { name, map, at: mark, layer, quest: "quest.step", effects: [] }. Everything is put back first
     flow.load(doc)            a save document
     flow.save(label)          { ok, why }. Never while a fight or a talk is running (it waits for the end). Effect: "save 'The roof'"
     flow.dip(fn, down, up)    to black, fn() while nobody can see, and back. The only way to change place
     flow.beat(id) / flow.skip()   content/beats/<id>, steps in order: { do: effects } { who, say } { wait } { until: condition } { cam: { at, look, fov, to, over }, blend } { rig, blend }.  Effect: "beat opening"
     flow.quest(id, step)      Effect: "quest first.door". A step is over when its "done" is true
     flow.goal()               the current step, or null. Nobody prints it by itself: Nell says it when asked
     flow.pause(on)
     flow.populate()           puts everybody in content/staging/* for this map where they belong tonight, with something to say
   Emits: flow.checkpoint(id), flow.step(quest, step), flow.beat(id), flow.beat_end(id), flow.say(who, text), flow.pause(on), flow.ask_nell(step)
   Saves: the quest and the step.
   TODAY: works. No title, no opening, no ending. */
export function install(game) {
  const { bus, rules, content, input, saves, render, layers, cam, player, world, people } = game, C = kind => content[kind] || {}; let q = null, qi = 0, beat = null, bi = 0, bt = 0, dip = null, want = null, here = null;
  const F = {
    begin() { const d = game.params.fresh ? null : saves.latest(); if (game.params.at) F.goto(game.params.at); else if (d) F.load(d); else F.goto('start'); },
    goto(id) {
      const c = C('checkpoints')[id]; if (!c) throw new Error(`no checkpoint "${id}". There are: ${Object.keys(C('checkpoints')).join(' ')}`); game.reset(); here = id; world.load(c.map); minuteFor(c.map); layers.set('tonight'); player.place(c.at); cam.use('street'); F.populate(); if (c.quest) F.quest(...c.quest.split('.')); rules.run(c.effects); if (c.layer && c.layer !== 'tonight') { layers.set(c.layer); if (c.layer === 'minute') game.minute.begin(); } bus.emit('flow.checkpoint', id);
    },
    load(d) { game.reset(); layers.set('tonight'); saves.apply(d); here = null; if (world.map) minuteFor(world.map.id); cam.use('street'); F.populate(); bus.emit('flow.checkpoint', null); },
    save(label) { if (busy()) { want = label; return { ok: false, why: 'later' }; } want = null; return saves.save(label); },
    dip(fn, down = 0.2, up = 0.5) { if (dip) dip.fn && dip.fn(); dip = { fn, down, up, t: 0 }; player.hold('dip'); },
    quest(id, step) { q = C('quests')[id]; if (!q) throw new Error('no quest ' + id); q.id = id; qi = Math.max(0, step ? q.steps.findIndex(s => s.id === step) : 0); bus.emit('flow.step', id, q.steps[qi].id); },
    goal: () => q ? q.steps[qi] || null : null, state: () => ({ checkpoint: here, quest: q && q.id, step: q && q.steps[qi] ? q.steps[qi].id : null, beat: beat && beat.id }),
    beat(id) { const b = C('beats')[id]; if (!b) throw new Error('no beat ' + id); beat = { id, steps: b.steps }; bi = -1; game.mode.push('scene'); player.hold('beat'); bus.emit('flow.beat', id); nextBeat(); },
    skip() { if (!beat) return; while (beat) { const s = beat.steps[bi]; if (s && s.keep) break; nextBeat(true); } },
    pause(on) { if (on === game.paused) return; game.paused = on; if (on) game.mode.push('menu'); else game.mode.pop('menu'); bus.emit('flow.pause', on); },
    populate() { for (const s of Object.values(C('staging'))) if (world.map && s.map === world.map.id) { for (const t of s.things || []) game.act.add({ ...t }); for (const z of s.zones || []) game.act.zone({ ...z }); for (const p of s.people || []) { if (!rules.test(p.when)) continue; const id = p.id || p.cast, f = people.make(p.cast, 'tonight', p.at, id); if (p.pose) f.pose(p.pose); f.spec.hands = p.hands; if (p.hands) f.hands(p.hands); if (p.talk) game.act.add({ id: 'talk:' + id, at: () => f.mover, r: p.r || 2, label: p.label, verb: p.verb || 'Talk', when: p.unless ? '!' + p.unless : '', effects: [`talk ${p.talk} ${id}`] }); } } },
    fixed(dt) {
      if (dip) { dip.t += dt; if (dip.fn) { render.look.fade = Math.min(1, dip.t / dip.down); if (dip.t >= dip.down + 0.05) { const f = dip.fn; dip.fn = null; dip.t = 0; f(); } } else { render.look.fade = Math.max(0, 1 - dip.t / dip.up); if (dip.t >= dip.up) { dip = null; player.release('dip'); } } }
      if (input.take('pause')) { if (game.mode.is('menu') && !game.paused) bus.emit('ui.close'); else F.pause(!game.paused); } if (game.paused) return;
      if (game.mode.is('street') && input.take('nell')) bus.emit('flow.ask_nell', F.goal());
      if (beat) { bt += dt; const s = beat.steps[bi]; if ((s.wait !== undefined && bt >= s.wait) || (s.until && rules.test(s.until)) || (s.say && (input.take('ok') || (s.for && bt >= s.for))) || (s.wait === undefined && !s.until && !s.say)) nextBeat(); }
      if (q && q.steps[qi] && rules.test(q.steps[qi].done)) { const s = q.steps[qi]; rules.run(s.leave); qi++; const n = q.steps[qi]; if (n) { rules.run(n.enter); bus.emit('flow.step', q.id, n.id); } }
      if (want && !busy()) F.save(want);
    },
    reset() { q = null; qi = 0; if (beat) game.mode.pop('scene'); beat = null; dip = null; want = null; if (game.paused) game.paused = false; }
  };
  const busy = () => !!(game.talk.now || game.fight.on || beat || dip), minuteFor = map => { const id = Object.keys(C('minutes')).find(k => C('minutes')[k].map === map); if (id) game.minute.load(id); };
  function nextBeat(fast) { bi++; bt = 0; const s = beat.steps[bi]; if (!s) { const id = beat.id; beat = null; game.mode.pop('scene'); player.release('beat'); cam.use('street', fast ? 0 : 0.8); bus.emit('flow.beat_end', id); return; } if (s.do) rules.run(s.do); if (s.cam) cam.shot(s.cam, s.blend || 0); if (s.rig) cam.use(s.rig, s.blend || 0); if (s.say && !fast) bus.emit('flow.say', s.who, s.say); }
  rules.effect('save', ['?'], l => F.save(l)); rules.effect('beat', ['beats'], id => F.beat(id)); rules.effect('quest', ['?'], s => F.quest(...s.split('.'))); rules.effect('goto', ['checkpoints'], id => F.dip(() => F.goto(id)));
  bus.on('minute.out', () => F.save('Back in the rain')); bus.on('minute.entered', () => F.save('So entered')); bus.on('fight.end', (id, won) => { if (won) F.save('After the fight'); });
  saves.part('flow', { save: () => ({ quest: q && q.id, step: q && q.steps[qi] ? q.steps[qi].id : null }), load(o) { if (o.quest && C('quests')[o.quest]) F.quest(o.quest, o.step); }, reset() {} });
  if (!game.headless) document.addEventListener('visibilitychange', () => { if (document.hidden && q && !busy() && layers.now === 'tonight' && game.mode.is('street')) F.save('Where you stood'); });
  return F;
}
