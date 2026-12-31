/* SOUND: what the game's events sound like, and what the band should be playing. Nobody else has to think about either. Runs in Node: everything here is a decision, not a noise. */
const FLOOR = { road: 'step.road', pave: 'step.pave', roof: 'step.roof', iron: 'step.iron', wood: 'step.wood', cloth: 'step.cloth' };
export function makeListen(game, S, band, street, voice, captions, space) {
  const { bus, world, player, rules } = game, on = (e, f) => bus.on(e, f), P = { x: 0, y: 0, z: 0 }, W = (x, y, z) => { P.x = x; P.y = y; P.z = z; return P; }, at = q => q && q.body && q.figure ? q.body : q && q.mover ? q.mover : q && q.at ? W(q.at[0], q.at[1], q.at[2]) : q || player.body, me = () => player.body;
  const shoes = (game.content.sound_places || {}).shoes || { anybody: { rate: 1, g: 1 } }, O = { at: null, gain: 1, rate: 1, y: 0.05, quiet: false }, Q = { at: null, gain: 1 }; const go = (n, where, gain = 1) => { Q.at = where || null; Q.gain = gain; S.play(n, Q); };
  let radio = '', stage = '', tick = 0, words = 0, minuteAt = 0, shots = 0, ending = '', hoped = null, hopedFor = 0, hitAt = -9, tired = 0;

  /* ---- feet, and the rest of him */
  on('people.step', (f, how) => {
    const m = f.mover, id = f.castId || (f.id || '').replace(/^then:/, ''), k = shoes[id] || shoes.anybody, mine = f === player.figure; if (!mine) { space.listen(); const dx = m.x - space.ear.x, dz = m.z - space.ear.z; if (dx * dx + dz * dz > 676) return; }
    const min = game.layers.now === 'minute', floor = world.floor(m.x, m.z, m.y); O.at = m; O.rate = k.rate; O.gain = k.g * (how === 'run' ? 1.45 : how === 'scrape' ? 0.9 : 1) * (mine && game.input && game.mode.is('fight') && game.input.held('attend') ? 0.35 : 1); O.quiet = mine;
    if (how === 'scrape') { S.play('step.scrape', O); return; } S.play(min && (floor === 'road' || floor === 'pave') ? 'step.hush' : FLOOR[floor] || 'step.road', O); if (!min && floor === 'road' && world.wet(m.x, m.z) > 0.5) { O.gain *= 0.9; O.rate = 0.8 * k.rate; S.play('splash', O); }
    if (!mine && how === 'run' && !(game.fight && game.fight.on)) captions.say('feet', 'Running', m, 6);
  });
  on('player.climb', () => go('hands')); on('player.top', () => go('hands')); on('player.rung', (l, slide) => go(slide ? 'slide' : 'rung')); on('player.let_go', () => go('cloth')); on('player.leap', () => go('cloth')); on('player.skid', () => go('skid')); on('player.teeter', () => go('skid', null, 0.4)); on('player.step_aside', () => { go('cloth', null, 1.3); go(FLOOR[world.floor(me().x, me().z, me().y)] || 'step.road', null, 0.8); });
  on('player.over', kind => { go('hands'); if (kind !== 'lower') go('cloth', null, 1.2); }); on('player.land', (v, hard, canvas) => { if (canvas) go('land.canvas'); else if (hard) go('land.hard'); else if (!(v < 3)) go('land', null, Math.min(1.3, 0.35 + v * 0.09)); });
  /* the street is put back in one breath, lamp by lamp and door by door: none of that is a sound. So these wait until the next step, and are forgotten if everything is put back */
  const later = []; const soon = (n, x, y, z) => { if (later.length < 8) later.push([n, x, y, z]); };
  on('world.lamp', (id, v) => { const l = world.lamp(id); if (!l || l.scenery || id === 'kitchen' || lit[id] === (v > 0.5)) return; const first = lit[id] === undefined; lit[id] = v > 0.5; if (first && l.on === (v > 0.5)) return; if (id === 'match') { if (v > 0.5) soon('lamp.match', ...l.at); return; } if (game.fight && game.fight.on) return; soon(v > 0.5 ? 'lamp.on' : 'lamp.off', ...l.at); }); const lit = {};
  on('world.door', (id, open) => { if (id === 'side_door') street.kitchen = open; const d = world.map && (world.map.doors || []).find(q => q.id === id); if (d && d.hinge) soon(open > 0.1 ? 'door' : 'latch', d.hinge[0], 1.2, d.hinge[2]); });

  /* ---- the fight. Its own cues arrive by name (src/fight/ear.js); these are the ones it leaves to us */
  on('fight.hit', (m, how, n) => { if (how === 'counter') { band.answer(1); return; } if (how === 'unseen') { band.answer(0.4); return; } /* the third of three is the one with his back in it. A man who only hammers at the button gets less and less of a sound for it */
    const big = n > 0 && n % 3 === 0, soon = game.t - hitAt < 0.45; tired = soon ? Math.min(6, tired + 1) : 0; hitAt = game.t; go(big ? 'blow.last' : 'blow', at(m), 1 - tired * 0.055); band.answer(big ? 0.8 : 0.45); }); on('fight.struck', () => { go('struck'); street.stun = 1; }); on('fight.windup', m => go('windup', at(m))); on('fight.grab', () => {}); on('fight.under', () => band.answer(0.3));

  /* ---- what they say */
  const say = (who, text, o) => { if (who && text) voice.say(who, text, o); }, near = id => { const f = id === 'dez' ? null : game.people.get(id); return f ? f.mover : null; }, long = t => 0.35 + t.length * 0.049;
  on('talk.line', l => { S.busy(); band.S.still = l.hands === 'still' && l.who !== 'dez'; if (l.say) say(l.who, l.say, { secs: long(l.say), at: near(l.who), voice: l.voice }); else voice.hush(); }); on('talk.choose', () => {}); on('talk.end', () => { voice.hush(); band.S.still = false; });
  on('talk.bark', (who, text, l) => say(who, text, { secs: long(text), at: near(who), voice: l && l.voice, radio: who === 'nell' })); on('flow.say', (who, text, l) => say(who, text, { secs: long(text), at: near(who), vo: !!(l && l.vo), voice: l && l.voice })); on('flow.hush', () => voice.hush());
  on('minute.say', (who, text, v) => { if (who) say(who, text, { secs: long(text), voice: v, vo: who === 'dez' }); });
  on('radio.begin', id => { radio = id; const walk = game.talk.radio && game.talk.radio.now && game.talk.radio.now.walk; band.S.nell = !walk; if (!walk) { go('radio.on'); street.hiss = 0.16; } }); on('radio.line', l => { const walk = game.talk.radio && game.talk.radio.now && game.talk.radio.now.walk; if (!l) return; if (l.say) say(l.who, l.say, { secs: long(l.say), at: walk ? near(l.who) : null, radio: !walk && l.who === 'nell', voice: l.voice }); words++; if (l.who === 'nell' && l.say && !walk && (words % 2 === 0 || /\?$/.test(l.say))) due = long(l.say); });
  on('radio.end', () => { const was = band.S.nell; radio = ''; due = 0; band.S.nell = false; voice.hush(); if (was) { go('radio.off'); street.hiss = 0; } }); let due = 0;

  /* ---- hands. They do something, and what they do can be heard from a couple of steps away; when they are afraid they stop, and so does this. [cue, seconds between, how uneven] */
  const HANDS = { otis: ['hands.cloth', 0.46, 0.06], tally: ['hands.pen', 0.2, 0.5], iggy: ['hands.strap', 0.7, 0.6], heavy: ['hands.bag', 0.8, 0.4], heavy_b: ['hands.bag', 1.3, 0.5] }, wait = new Map(), luck = game.rng('sound.hands');
  function hands(dt) { for (const id in HANDS) { const f = game.people.get(id); if (!f || f.handsName !== 'work' || f.frozen || game.layers.now === 'minute') { if (wait.has(id)) wait.delete(id); continue; } const m = f.mover, dx = m.x - space.ear.x, dz = m.z - space.ear.z; if (dx * dx + dz * dz > 80) continue; const H = HANDS[id], t = (wait.get(id) ?? 0.4) - dt; if (t > 0) { wait.set(id, t); continue; } wait.set(id, H[1] * (1 + (luck.next() - 0.5) * 2 * H[2])); Q.at = m; Q.gain = 1; S.play(H[0], Q); } }
  /* ---- things in the hand, and paper */
  on('store.card', (id, have) => { if (!have || busy) return; go(id === 'bulb' ? 'card.bulb' : 'card'); S.busy(); }); on('minute.put', c => { if (c) go(c === 'bulb' ? 'card.bulb' : 'card'); }); on('talk.pick', i => { if (i >= 0) go('pick'); }); on('act.use', () => S.busy());

  /* pressing hard, because there is a copy */
  let signing = false; on('talk.hold', yes => { const T = game.talk.now; signing = !!yes && !!T && T.id === 'terms'; });
  for (const e of ['ui.move', 'ui.run', 'ui.turn', 'ui.back', 'ui.paper']) on(e, () => go(e));

  /* ---- that minute */
  on('layer', (now, was) => { S.busy(); if (now === 'minute' && !ending) { minuteAt = 0; go('dip.in'); relight(); } else if (was === 'minute' && now === 'tonight') { street.lights(null); if (!busy) go('dip.out'); } });
  const eye = l => (l.again && rules.test(l.again.when) && l.again.eye) || l.eye, relight = () => { const M = game.minute.model; if (game.layers.now === 'minute' && M) street.lights(M.def.lights.filter(l => M.isOn(l.id)).map(l => ({ id: l.id, eye: eye(l) }))); };
  on('minute.light', (id, lit) => { if (game.layers.now !== 'minute') return; const l = game.minute.model && game.minute.model.def.lights.find(q => q.id === id); go(lit ? 'relit' : 'snuff', l ? W(...eye(l)) : null); relight(); }); on('minute.arrive', relight); on('minute.won', () => { if (game.layers.now !== 'minute' && !busy) go('won'); S.busy(); }); on('minute.entered', () => go('entered'));

  /* ---- the shape of the hour */
  on('flow.opening', s => { stage = s; if (s === 'shot') return; if (s === 'black') band.stop(1.4); }); on('flow.shot', n => { if (n === 1) { shots = 0; band.cut(); band.go('shot', { now: true, form: 0 }); captions.say('shot', S.cues.shot.caption, null, 1); } shots++; });
  on('flow.title', yes => { if (yes) { band.go('street', { now: true, form: 0, title: true }); S.busy(); } }); on('flow.step', () => S.busy()); on('fight.end', (id, won) => { S.busy(); if (won && id !== 'grip') band.S.quiet = 0; }); on('flow.checkpoint', () => { street.on = true; S.busy(); }); on('flow.fall', () => { voice.hush(); band.stop(0.2); });
  on('flow.page', p => { ending = p ? (p.kind === 'card' ? 'card' : p.side) : ''; if (p && p.side === 'front') go('flash'); }); on('scene.envelope', () => S.busy()); on('world.loaded', id => { street.load(id); street.on = true; });

  /* which of the arrangements goes with what is on the screen. null: nobody plays */
  let busy = true, fresh = 0; const whom = T => { const d = T.model ? T.model : T, w = d.who || (game.content.talks[T.id] || {}).who || []; return w.includes('teddy') ? 'teddy' : w.includes('tally') ? 'terms' : w.includes('iggy') ? 'iggy' : 'otis'; };
  function scene() {
    const f = game.flow, F = game.fight, b = player.body; if (f.fronting) return null; if (game.layers.now === 'minute' || (F && f.falls && f.falls.on)) return null; if (ending) return ending === 'front' || ending === 'turning' ? null : 'end';
    if (stage === 'words') return 'alley'; if (stage === 'run') return 'before'; if (stage === 'held') return 'held'; if (stage === 'loose') return radio === 'run_goat' ? 'alley' : 'before'; if (stage === 'shot') return 'shot'; if (stage === 'black' || stage === 'own' || stage === 'leaving') return null; if (stage === 'terms') return 'terms';
    if (F && F.on && F.on !== 'grip' && !F.rest) return 'fight'; if (game.talk.now) return whom(game.talk.now); if (game.mode.is('scene') || game.mode.is('street') || game.mode.is('menu')) return b && b.y > 5.6 && b.y < 6.35 && b.z < 11.1 ? 'ledge' : b && b.y > 5.6 ? 'roof' : 'street'; return band.playing;
  }
  const L = {
    scene, get stage() { return stage; }, settle() { busy = false; },
    fixed(dt) {
      busy = false; fresh -= dt; if (fresh < 0) for (let i = 0; i < later.length; i++) go(later[i][0], W(later[i][1], later[i][2], later[i][3])); later.length = 0; const B = band.S; B.quiet += dt; if (due > 0 && (due -= dt) <= 0) band.reply(); if (++tick % 6) return; hands(dt * 6); if (signing) go('hands.pen', null, 1.6); if (game.flow.opening) stage = game.flow.opening.stage || '';
      const F = game.fight; if (F && F.on && F.men) { let up = 0, wind = false; for (let i = 0; i < F.men.length; i++) { const s = F.men[i].state; if (s !== 'down' && s !== 'sat' && s !== 'gone') up++; if (s === 'windup') wind = true; } const D = F.dez, l = F.lamp && F.lamp(); B.up = up; B.dark = !!l && l.level < 0.3; B.hurt = !!D && D.stage >= 2; if (up > 0) B.last = false; const t = Math.min(1, 0.15 + up * 0.22 + (wind ? 0.2 : 0) + (D ? (D.stage || 0) * 0.2 : 0)); B.tension += (t - B.tension) * 0.06; }
      const T = game.talk.now; B.choosing = !!(T && T.choosing); B.stop = !!(T && T.stop && T.stop.on); let want = scene(); /* a wall, a ladder, a short fall: the band does not turn round for those */ if (want !== hoped) { hoped = want; hopedFor = 0; } else hopedFor += dt * 6; if (hopedFor < 0.9 && band.coming && (want === 'street' || want === 'roof' || want === 'ledge') && (band.coming === 'street' || band.coming === 'roof' || band.coming === 'ledge')) want = band.coming; if (want !== band.coming && !(want === 'shot')) { if (want) band.go(want, { now: want === 'held' || want === 'before' && band.playing === 'held' || want === 'fight', form: want === 'before' && band.playing === 'alley' ? 0 : undefined }); else if (band.playing || band.coming) band.stop(game.layers.now === 'minute' ? 0.12 : 0.8); }
      const look = game.layers.now === 'minute' ? 0 : game.minute.look || 0; band.bend = 1 - 0.66 * look * look; street.minute = game.layers.now === 'minute'; street.on = true; street.dark = want === 'fight' && B.dark; if (street.minute) { minuteAt += dt * 6; street.lowness = 0.27 + 0.05 * Math.sin(minuteAt * 0.21); }
      const talking = voice.talking, near = street.nearset || 0; band.level((want === 'street' || want === 'roof' ? 0.92 : want === 'otis' || want === 'teddy' || want === 'terms' ? 0.72 : want === 'iggy' ? 0.7 : 1) * (talking ? 0.66 : 1) * (1 - 0.6 * near * (street.kitchen || 0)));
    },
    fight(last) { band.S.last = last; }, reset() { busy = true; signing = false; fresh = 0.4; later.length = 0; for (const k in lit) delete lit[k]; stage = ''; radio = ''; ending = ''; due = 0; shots = 0; street.lights(null); street.hiss = 0; street.minute = false; }
  };
  on('fight.last', () => { band.S.last = true; }); on('fight.begin', id => { band.S.last = false; band.S.tension = 0.3; band.S.up = 2; if (id === 'grip') S.busy(); });
  return L;
}
