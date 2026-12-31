/* FLOW: the first two minutes, from the first press to the title. The numbers and the places are in content/nights/<night>.json under "opening".
     front   the street, and one word: Start. If there is a place kept, that instead
     words   one line of his over the first picture
     run     the stick is live (under four seconds after Start). A man comes round the truck
     held    he has hold of your coat. The combat department's: content/fights/grip. Without it, a plain one here: any button, or the stick, away from him
     loose   up the street, into the alley, Nell in the handset. Everybody who was there that night is there, where they stood, unlit and unremarked
     shot    she is cut off. The colour goes out of the street from the edges, in four seconds, and stays out
     own     one breath earlier, in your own small light. You can walk round yourself
     terms   Mr. Tally: Sign, or ask what it costs
     title   the street is yours again, and the name goes by over it
   Emits: flow.stick, flow.grab(on), flow.loose, flow.shot(1..3), flow.title(on), flow.title_gone, flow.opening(stage) */
export function makeOpening(game, F) {
  const { bus, player, people, talk, cam, input, render, layers, world, minute, act } = game; let stage = '', t = 0, D = null, grab = null, pull = 0, was = 0, hint = 0, halt = 0, gone = [], mt = 0, dark = 0, away = null, nudged = false;
  const go = s => { stage = s; t = 0; bus.emit('flow.opening', s); if (!game.headless) document.getElementById('scn').classList.toggle('fl-first', s === 'own' || s === 'leaving' || s === 'terms'); }, body = () => player.body, say = (l, vo) => bus.emit('flow.say', l.who, l.say, { vo: !!vo, ...l }), barks = on => game.content.barks.opening.lines.find(l => l.on === on);
  const O = {
    get stage() { return stage; }, get on() { return stage !== ''; }, get dark() { return dark; }, get pull() { return pull; }, get hint() { return hint > 0; },
    /* the night from its first frame. front: wait for Start */
    begin(d, front) {
      D = d; dark = halt = pull = hint = was = goat = n = 0; nudged = false; render.look.drain = 0; talk.hushed = true; gone = []; for (const id of D.not_yet || []) { const q = act.things().find(z => z.id === id); if (q) { gone.push(q); act.remove(id); } }
      const M = game.content.minutes[D.minute]; for (const f of M.figures) if (D.there.includes(f.id)) { const g = people.make(f.cast, 'tonight', [f.at[0], f.at[1], f.at[2], (f.yaw || 0) * Math.PI / 180], 'then:' + f.id); g.pose(f.pose_wanted && people.hasPose(f.pose_wanted) ? f.pose_wanted : f.pose || 'still'); if (f.hands) g.hands(f.hands); }
      if (game.rules.verbs.has('hat')) game.rules.run('hat on'); grab = null; if (!game.content.fights.grip) { grab = people.make('heavy', 'tonight', [D.man.hides[0], D.man.hides[1], D.man.hides[2], D.man.hides[3] * Math.PI / 180], 'grabber'); grab.pose('still'); } player.hold('opening'); cam.shot(D.frame, 0); if (front) go('front'); else O.start();
    },
    start() { go('words'); cam.shot({ ...D.frame, to: D.frame_to, over: 4.5 }, 0); say(barks('game begins'), true); },
    /* STOP being an opening: used by a checkpoint further on */
    over() { if (stage === 'title') bus.emit('flow.title', false); stage = ''; dark = 0; talk.hushed = false; for (const f of people.all()) if (f.id.startsWith('then:') || f.id === 'grabber') people.remove(f.id); for (const q of gone) act.add(q); gone = []; },
    fixed(dt) {
      if (!stage) { if (away) leaves(dt); return; } t += dt; const b = body();
      if (stage === 'words') { if (t >= D.words) { bus.emit('flow.hush'); player.release('opening'); cam.use('street', 1.1); player.view.yaw = D.run_yaw * Math.PI / 180; go('run'); bus.emit('flow.stick'); talk.call('run_street', { now: true }); } return; }
      if (stage === 'run') { idle(dt); chase(dt, b); return; }
      if (stage === 'held') { held(dt, b); return; }
      if (stage === 'loose') { mt += dt; if (mt > 0.9 && match) { match = false; world.setLamp('match', 0, 0.12); } idle(dt); man(); alley(dt, b); return; }
      if (stage === 'shot') { shot(); return; }
      if (stage === 'black') { dark = 1; if (t > 0.5 && !nudged) { nudged = true; say(barks('black, after the third shot'), true); } if (t > 3.7) { bus.emit('flow.hush'); own(); } return; }
      if (stage === 'own') { dark = Math.max(0, dark - dt / 0.7); look(dt, b); return; }
      if (stage === 'leaving') return;
      if (stage === 'terms') { dark = Math.max(0, dark - dt / 0.9); if (t > 0.35 && !talk.now && !nudged) { nudged = true; talk.start('terms', { with: 'tally' }); } if (nudged && !talk.now && game.store.get('signed')) title(); return; }
      if (stage === 'title' && t > D.title) { stage = ''; bus.emit('flow.title', false); talk.hushed = false; bus.emit('flow.title_gone'); F.save(game.data.line('at_signed')); }
    },
    reset() { if (stage === 'title') bus.emit('flow.title', false); if (stage) bus.emit('flow.hush'); stage = ''; if (!game.headless) document.getElementById('scn').classList.remove('fl-first'); dark = 0; away = null; match = false; if (gone.length) { for (const q of gone) act.add(q); gone = []; } }
  };
  let match = false, there = true; if (!game.headless) { there = false; bus.on('game.ready', () => people.ready(['heavy']).then(() => { there = true; }, () => { there = true; })); }
  /* somebody looking at the rain. She tells him once that he has stopped; that is all that ever hurries him */
  function idle(dt) { was = Math.abs(input.x) + Math.abs(input.y) > 0.15 ? 0 : was + dt; if (was > 8 && !talk.radio.now && !game.store.get('r_stood')) talk.call('run_stood', { now: true }); }
  /* he steps out when you are nearly level with the truck, and he is quicker than you are */
  function chase(dt, b) {
    if (!grab) { const lane = b.z < 4.8; if (b.x > (lane ? D.man.past_lane : D.man.past) && (there || b.x > -5)) {   /* he waits behind the truck until he has arrived over the wire */  talk.radio.drop(); if (lane) people.make('heavy', 'tonight', [b.x - 1.6, 0, 3.4, Math.PI / 2], 'heavy'); go('held'); game.fight.start('grip'); bus.emit('flow.grab', true); } return; }
    const m = grab.mover, dx = b.x - m.x, dz = b.z - m.z, d = Math.hypot(dx, dz); if (b.x < D.man.from) { grab.speed = 0; return; } const v = Math.min(6.4, 2.6 + Math.max(0, b.x - D.man.from) * 0.9 + (b.x > D.man.from + 3 ? 3 : 0)), s = Math.min(d, v * dt); m.x += dx / (d || 1) * s; m.z += dz / (d || 1) * s; m.y = world.ground(m.x, m.z, 0.3); m.yaw = Math.atan2(dx, dz); grab.speed = v; grab.pose('run');
    if (d < 0.95) { go('held'); pull = 0; hint = 0; player.hold('grab'); grab.speed = 0; talk.radio.drop(); const yaw = Math.atan2(dx, dz); m.x = b.x - Math.sin(yaw) * 0.72; m.z = b.z - Math.cos(yaw) * 0.72; grab.pose('grips', { over: 0.12 }); game.cam.shake(0.6); input.rumble(0.8, 0.5, 180); bus.emit('flow.grab', true); say(barks('the man by the truck has hold of the coat')); input.calm(0.15);
      /* the lens is already looking up the street, over both of them: what is up there is in the picture, small, and nobody points at it */
      const L = D.look_up; cam.shot({ at: [b.x - 2.5, 1.62, b.z + 0.95], look: L, fov: 44, to: { at: [b.x - 2.2, 1.55, b.z + 0.85], fov: 40 }, over: 5 }, 0.35); }
  }
  function held(dt, b) {
    if (!grab) { if (t > 12 && game.fight.on === 'grip') { game.fight.stop(true); player.release('fight'); if (cam.id !== 'street') cam.use('street', 0.7); } if (game.fight.on !== 'grip') loose(); return; }
    const m = grab.mover, shove = Math.hypot(input.x, input.y) > 0.7; player.figure.pose('held_down', { over: 0.15 }); b.yaw = Math.atan2(b.x - m.x, b.z - m.z) + Math.sin(t * 21) * 0.05 * (1 + pull); grab.pose('grips');
    if (t > 1 && t - dt <= 1) say(barks('one breath after that, while he is still holding'));
    if (input.take('hit', 0.2) || input.take('use', 0.2) || input.take('step', 0.2) || input.take('power', 0.2)) { pull += 0.3; hint = 0; input.rumble(0.5, 0.4, 70); game.cam.shake(0.35); m.x += (m.x - b.x) * 0.04; } else pull = Math.max(0, pull + dt * (shove ? 0.45 : -0.06)); if (t > 4 && pull < 0.5) hint = 1;
    /* never a wall: if nobody pulls, the lining gives */
    if ((pull >= 1 && t > 1.1) || t > 14) {
      bus.emit('flow.hush'); hint = 0; player.release('grab'); player.figure.pose('idle'); grab.pose('hurt', { over: 0.08, hold: 0.4, then: 'down' }); cam.shake(0.7); input.rumble(0.9, 0.7, 200); world.setLamp('match', 1, 0.08); match = true; cam.use('street', 0.9); player.view.yaw = Math.PI / 2; grab.shove = 0.5; loose();
    }
  }
  function loose() { mt = 0; bus.emit('flow.grab', false); bus.emit('flow.loose'); talk.call('run_coat', { now: true }); go('loose'); }
  /* he sits down in the road and stays there. The big man leaves the awning in the dark; nobody sees him go */
  function man() { if (grab && grab.shove > 0) { const m = grab.mover, s = Math.min(grab.shove, 0.04); grab.shove -= s; m.x -= Math.sin(m.yaw) * s; m.z -= Math.cos(m.yaw) * s; if (grab.shove <= 0.001) { grab.shove = 0; grab.pose('down'); } } const f = people.get('then:man_awning'); if (f && !match && (mt > 1.4) && !F.stage.eyed(f.mover.x, f.mover.y, f.mover.z)) people.remove(f.id); }
  function alley(dt, b) {
    const A = D.alley; if (halt === 0 && b.z > A.in && b.x > -3.6 && b.x < 3.6) { halt = 0.001; talk.call('run_goat', { now: true, brisk: 0.72 }); bus.emit('other.step', { x: 3.6, y: 0, z: 10.5 }, 0); hint = 0; people.remove('then:man_awning'); }
    if (!halt) return; halt += dt; if (b.z > 11.6) player.pace = A.pace; if (Math.floor(halt / 0.75) !== Math.floor((halt - dt) / 0.75) && halt < 5.5) bus.emit('other.step', { x: 3.6 - halt * 0.5, y: 0, z: 10.5 + halt * 0.3 }, Math.floor(halt / 0.75));
    if (halt > 3 && !people.get('then:man_mouth') && b.z > 17) { const f = game.content.minutes[D.minute].figures.find(q => q.id === 'man_mouth'); if (f && !F.stage.eyed(f.at[0], 0, f.at[2])) { const g = people.make(f.cast, 'tonight', [f.at[0], f.at[1], f.at[2], f.yaw * Math.PI / 180], 'then:man_mouth'); g.pose(people.hasPose(f.pose_wanted) ? f.pose_wanted : 'still'); } }
    const R = talk.radio.now; if (R && R.id === 'run_goat' && R.choosing && (b.z > A.hurry || R.left < 0.55)) talk.radio.answer('letlie');
    const last = !R || (R.line && /goat says$/.test(R.line.say || '')); if (last && R) goat += dt; if ((b.z > A.shot && last && goat > 1.45) || b.z > A.latest || (R === null && halt > 2 && b.z > A.shot)) { stage = 'shot'; t = 0; n = 0; goat = 0; fire(); }
  }
  let goat = 0, n = 0;
  function fire() { n++; bus.emit('flow.shot', n); cam.shake(1); input.rumble(1, 1, 160); player.figure.pose('hurt', { over: 0.05, hold: 0.32 }); if (n === 1) { player.hold('shot'); player.pace = 1; talk.radio.drop(); bus.emit('flow.opening', 'shot'); const b = body(); cam.shot({ at: [b.x - 1.7, 0.95, b.z - 2.6], look: [b.x + 0.35, 0.95, b.z], fov: 42, to: { at: [b.x - 1.5, 0.55, b.z - 2.3], look: [b.x + 0.3, 0.45, b.z], fov: 38 }, over: 4.2 }, 0); game.worldScale = 0.35; } }
  function shot() { const at = D.shots; if (n < 3 && t >= at[n]) fire(); if (n === 3 && t > at[2] + 0.4) { player.figure.pose('down', { over: 0.55 }); } render.look.drain = Math.min(1, Math.max(0, (t - 0.15) / D.drain)); render.look.drainEdge = render.look.drain; if (t > D.drain + 0.2) { dark = Math.min(1, (t - D.drain - 0.2) / 0.5); if (dark >= 1) { nudged = false; go('black'); } } }
  /* one breath earlier: that minute, and nothing burning in it but what he saw himself */
  function own() {
    for (const f of people.all()) if (f.id.startsWith('then:') || f.id === 'grabber') people.remove(f.id); game.worldScale = 1; render.look.drain = 1; player.release('shot'); player.release('grab'); player.figure.pose('idle'); player.place([D.own.stand[0], D.own.stand[1], D.own.stand[2], D.own.stand[3] * Math.PI / 180]); layers.set('minute'); minute.begin(); cam.shot({ ...D.own.shot, to: D.own.to, over: 6 }, 0); nudged = false; go('own'); player.hold('own');
  }
  let freeFor = 0; function look(dt, b) {
    if (!nudged && t > 1.1) { nudged = true; say(barks('first sight of yourself, in your own light')); freeFor = 0; } if (nudged && cam.id === 'fixed' && t > 5.2) { bus.emit('flow.hush'); player.release('own'); player.view.yaw = D.own.yaw * Math.PI / 180; cam.use('minute', 1.2); }
    if (cam.id !== 'fixed' && t > 5.4) { freeFor += dt; const d = Math.hypot(b.x - D.own.him[0], b.z - D.own.him[2]); if (d < 1.5) freeFor += dt * 2.5; if (freeFor > D.own.most || b.z < D.own.not_past) { go('leaving'); minute.leave(); } }
  }
  bus.on('minute.out', () => { if (stage !== 'own' && stage !== 'leaving') return; const M = minute.model; if (M) { for (const id of M.S.out.slice()) M.relight(id); for (const m of Object.keys(M.S.put)) M.pickUp(m); for (const f of Object.keys(M.S.named)) M.name(f, null); } bus.emit('flow.hush'); terms(); });
  function terms() { dark = 1; for (const q of gone) act.add(q); gone = []; render.look.drain = 1; player.release('own'); player.release('opening'); player.place('wake'); player.body.yaw = player.body.pyaw = 1.22; /* his legs are his own side of the book */ player.figure.pose('half_down'); const f = people.make('tally', 'tonight', 'tally_kneel', 'tally'); f.pose('writes_down'); f.live(2); game.store.set('r_goat'); F.stage.set(F.night); nudged = false; go('terms'); }
  O.terms = d => { D = d; talk.hushed = true; terms(); };
  function title() { go('title'); player.figure.pose('idle'); bus.emit('flow.title', true); away = { t: 0 }; }
  /* Mr. Tally unfolds, walks up the alley the way anybody would, and is not seen to get to the end of it */
  function leaves(dt) { const f = people.get('tally'); away.t += dt; if (!f) { away = null; return; } if (away.t > 0.6 && !F.stage.sending('tally')) { F.stage.send('tally', D.tally_goes, 1.05); away = null; return; } if (away.t > 9) { people.remove('tally'); away = null; } }
  O.leaves = leaves; return O;
}
