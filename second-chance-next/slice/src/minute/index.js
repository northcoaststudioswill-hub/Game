/* MINUTE: 11:47. Owner: the puzzle designer and the engineer who builds it.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT
     minute.load(id)          content/minutes/<id>; the format is CONTRACTS.md section 9. flow does this when the map loads
     minute.win(lightId)      a person's answer becomes a light. Effect: "light otis". It can be walked into at once
     minute.look              0..1 how far the road has cleared while "attend" is held by standing water. At 1, keep holding and you are there
     minute.enter() / minute.leave()             the dip to black, there and back. A plain dip, never a camera roll. As you leave, the rain that was hanging falls
     minute.model             the rules (model.js): refresh putOut relight name setDown pickUp ready lacks enter entry seen isOn. Pure; test it in Node
     minute.eyes(lightId | null)                 LOOK: from this witness's own eyes, along his own line, with whatever is really in the way
     minute.sign()            what 'use' beside the clerk does: entered if exactly one light is out, otherwise he asks again
     minute.entry()           { struck, standing, present: [{ figure, person, where }], exhibit: [{ card, where }], entered }: what the ending is made from
     minute.print(on)         the photograph: you, taken from across the road by the light of one flash, the rain white in it. In your own light, or, if you struck that out, running into nothing.
                              false puts the street back. Flow lays the paper round it
     minute.reading           true while Mr. Tally writes it down
     minute.state()           what the player has done. Never what is true
   Acts, by input name: 'eyes' held, 'setdown' (which thing: ui.menu), 'name' beside a figure (which name: ui.menu), 'putout' held (minute.progress), 'leave'.
   Facts:   light:otis (won and lit), out:otis, named:figure=person, put:mark=card, entered:friday
   Effects: "light otis", "minute in", "minute out"
   Sets flag stub_been. Emits minute.won(id), minute.look(0..1), minute.in, minute.out, minute.light(id, on), minute.arrive(id) as a new light opens, minute.named(figure, person),
   minute.put(card, mark), minute.say(who, text, voice) when something is said or heard in there, minute.entered(id) as he says so
   Saves: everything the player did to it, for each minute.
   Draws only in the "minute" group. Lamps and materials come from render; the hanging rain is drops.js, because what is dry is evidence.
   How it is made: model.js the rules · light.js the shape of a light, as numbers · drops.js the rain that shows it · stage.js people's things, the book, the chalk · hear.js sounds and words · view.js the page */
import { makeMinute } from './model.js'; import { rainIn, cones, reaches, makeSight } from './light.js'; import { makeDrops } from './drops.js'; import { makeProps, drop } from './stage.js'; import { makeHear } from './hear.js'; import { makeView } from './view.js';
const HOLD_LOOK = 1.1, HOLD_IN = 0.55, HOLD_OUT = 0.9, RAD = Math.PI / 180, ease = k => k * k * (3 - 2 * k);
export function install(game) {
  const { input, layers, render, world, people, player, cam, bus, content, data } = game; let M = null, all = {}, st = null, over = 0, busy = false, eyes = null, wantEyes = null, inside = 0, go = -1, tick = 0, stood = 0, heardAt = 0, heardN = 0, lastNear = null, asked = 0, told = {}, visits = 0, read = null, holding = 0, wore = 0, printing = false, view = null, still = 0, scrawl = null, hush = 0, squint = 1;
  const hear = makeHear(game), props = makeProps(game), W = (id, fb) => { const t = data.line(id); return t === id ? fb ?? '' : t; }, extra = () => (content.minute_props || {})[M.def.id] || {}, me = { x: 0, y: 0, z: 0 };
  const N = {
    model: null, look: 0, progress: 0, near: null, lid: 0, hear, get reading() { return !!read; }, get eyesOf() { return eyes; }, get inside() { return inside; }, get may() { return !!M && may(); }, get read() { return read; }, get stage() { return st; }, get printing() { return printing; },
    load(id) { const def = content.minutes[id]; if (!def) throw new Error('no minute ' + id); def.id = id; for (const p in def.poses || {}) people.addPose(p, def.poses[p]); const x = ((content.minute_props || {})[id] || {}).poses; for (const p in x || {}) people.addPose(p, x[p]); N.model = M = all[id] ||= makeMinute(game, def); },
    win(id) { if (M) M.win(id); }, state: () => { if (!M) return null; const s = M.save(); delete s.side; delete s.known; delete s.where; return { id: M.def.id, look: Math.round(N.look * 100) / 100, near: N.near, eyes, reading: !!read, said: hear.now ? hear.now.text : '', ...s }; }, entry: () => M && M.entry(),
    enter() {
      if (busy || layers.now === 'minute') return; busy = true; input.done('attend');
      game.flow.dip(() => { stage(true); layers.set('minute'); game.mode.push('minute'); cam.use('minute'); N.look = 0; render.look.calm = 0; render.look.mirrorLayer = null; render.look.exposure = LIT; game.worldScale = 0; busy = false; arrive(); bus.emit('minute.in'); if (M && game.store.decl.stub_been) game.store.set('stub_been', true); }, 0.18, 0.5);
    },
    leave() {
      if (busy || layers.now !== 'minute') return; busy = true; if (read) shutBook(); wantEyes = null; N.eyes(null); hear.hush(); go = 0; game.sound.play('minute.fall'); if (M.S.entered && !told.entered) { told.entered = 1; bus.emit('minute.entered', M.def.id); }
      game.flow.dip(() => { strike(); shade(true); layers.set('tonight'); game.mode.pop('minute'); cam.use('street'); render.look.exposure = 1; game.worldScale = 1; busy = false; bus.emit('minute.out'); }, 0.42, 0.5);
    },
    eyes(id) { if (id === eyes) return; const was = eyes; eyes = id; if (id) { const l = M.light(id); gaze.l = l; gaze.x = gaze.y = 0; cam.use('witness', 0); player.hold('eyes'); me0(false); const e = l.eye, t = l.look, d = Math.hypot(t[0] - e[0], t[1] - e[1], t[2] - e[2]); squint = Math.min(1, Math.pow(world.ray(e[0], e[1], e[2], (t[0] - e[0]) / d, (t[1] - e[1]) / d, (t[2] - e[2]) / d, 9) / 9, 1.1)); if (st) st.drops.wear(e[0], e[2], e[1] - 0.6, e[1] + 0.6, 0.8); /* a thing close to his eyes is bright: they get used to it */ } else if (was) { if (layers.now === 'minute') cam.use('minute', 0); player.release('eyes'); me0(true); squint = 1; } glints(); if (st) show(); },
    /* the clerk writes it down. If nothing has been put out yet, or too much has, he says so. He never says which */
    sign() {
      if (!M || M.S.entered) return; const no = M.lacks(); if (M.ready()) { M.enter(true); open(); return; }
      if (no === 'many_out') { game.ui.note(W('tally_many_out', M.def.the_clerk_asks), 4); return; } const talk = content.talks && content.talks.clerk; asked++;
      if (talk && (asked % 2 === 0 || no === 'lights')) { hear.hush(); game.talk.start('clerk', { with: 'm:clerk' }); return; } const w = asked > 2 && no === 'none_out' && M.S.won.length === 3 ? W('tally_none_out') : ''; if (w || M.def.the_clerk_asks) game.ui.note(w || M.def.the_clerk_asks, 6);
    },
    /* used by flow when a checkpoint or a save starts inside the minute */
    begin() { stage(true); for (const l of M.lights()) M.S.known[l.id] = sig(l); for (const a of st.lights) { a.f = a.want = M.isOn(a.id) ? 1 : 0; a.wait = 0; } show(); game.mode.push('minute'); cam.use('minute'); render.look.exposure = LIT; game.worldScale = 0; inside = 0; visits++; shade(false); },
    print,
    fixed(dt) { if (layers.now === 'tonight') { if (!busy) road(dt); return; } if (layers.now !== 'minute' || !M || !st) return; if (printing) return; street(dt); },
    frame(alpha, real) { if (view) view(N, M, real); },
    reset() { shade(true); printing = false; N.eyes(null); strike(); all = {}; N.model = M = null; N.look = 0; N.near = lastNear = null; N.progress = 0; N.lid = 0; over = 0; eyes = wantEyes = null; busy = false; go = -1; asked = 0; told = {}; read = null; visits = 0; hear.hush(); player.release('clerk'); player.release('chalk'); hush = 0; }
  };
  /* the first look is only a look: nothing can be done in there until he has signed, or has somebody else's word to set beside his own */
  const notHis = id => M.light(id).who !== 'dez', may = () => !M.S.entered && (M.S.won.some(notHis) || !game.store.decl.signed || !!game.store.get('signed')), sig = l => l.eye.join(' '), LIT = 1, me0 = on => { if (on) player.show('minute'); else player.hide('minute'); };

  /* ---------- tonight: you hold still by standing water, and the rain makes up its mind */
  function road(dt) {
    const b = player.body, wet = game.mode.is('street') && M && b.y < 0.1 && (world.wet(b.x, b.z) > 0.05 || world.wet(b.x + Math.sin(b.yaw) * 0.8, b.z + Math.cos(b.yaw) * 0.8) > 0.05), on = wet && input.held('attend'), was = N.look;
    N.look = on ? Math.min(1, N.look + dt / HOLD_LOOK) : Math.max(0, N.look - dt / 0.5); over = N.look >= 1 && on ? over + dt : 0; if (st) work(1);
    if (N.look !== was) {
      const k = ease(N.look); game.worldScale = 1 - k; render.look.calm = k; if (N.look > 0.12 && on && !st) stage(false); render.look.mirrorLayer = N.look > 0.3 && st ? 'minute' : null; if (st) st.drops.around(b.x, b.z); bus.emit('minute.look', N.look);
      if (on && !was && cam.id === 'street') cam.use('water', 0.7); else if (!on && cam.id === 'water') cam.use('street', 0.45); if (!N.look && st) strike();
    }
    if (over > HOLD_IN) N.enter();
  }
  /* the picture goes down to the water with you: low, and tipped at the road, so what is in it fills the frame */
  const low = { back: 2.6 }; cam.register('water', {
    enter() { low.back = 2.6; }, fixed() { const b = player.body, y = player.view.yaw, r = world.ray(b.x, 1.2, b.z, -Math.sin(y), 0, -Math.cos(y), 3.1) - 0.3; low.back += (Math.max(0.6, Math.min(2.8, r)) - low.back) * 0.1; },
    view(o, a) { const b = player.body, y = player.view.yaw, s = Math.sin(y), c = Math.cos(y), k = ease(N.look), x = b.px + (b.x - b.px) * a, z = b.pz + (b.z - b.pz) * a; o.x = x - s * low.back - c * 0.62; o.z = z - c * low.back + s * 0.62; o.y = b.y + 1.52 - 0.3 * k; o.tx = x + s * 5 - c * 0.5; o.tz = z + c * 5 + s * 0.5; o.ty = b.y + 0.75 - 1.05 * k; o.fov = 52; }
  });
  /* his eyes. You may move them a little; you may not move him */
  const gaze = { l: null, x: 0, y: 0, d: [0, 0, 0] }; cam.register('witness', {
    fixed(dt) { gaze.x = Math.max(-0.16, Math.min(0.16, gaze.x - input.lookX * 0.5)); gaze.y = Math.max(-0.12, Math.min(0.12, gaze.y + input.lookY * 0.5)); if (!input.lookX) gaze.x *= 1 - 2.5 * dt; if (!input.lookY) gaze.y *= 1 - 2.5 * dt; },
    view(o) { const l = gaze.l, e = l.eye, t = l.look, dx = t[0] - e[0], dy = t[1] - e[1], dz = t[2] - e[2], c = Math.cos(gaze.x), s = Math.sin(gaze.x), d = Math.hypot(dx, dy, dz); o.x = e[0]; o.y = e[1]; o.z = e[2]; o.tx = e[0] + dx * c + dz * s; o.ty = e[1] + dy - gaze.y * d; o.tz = e[2] + dz * c - dx * s; o.fov = Math.min(74, (l.cone || 40) + 12); }
  });

  /* ---------- that street */
  function street(dt) {
    const b = player.body; inside += dt; tick++; me.x = b.x; me.y = b.y; me.z = b.z; if (go >= 0) { go += dt; st.drops.fall(go); return; }
    hear.fixed(dt); write(dt); lights(dt); if (scrawl) scribble(dt); if (hush > 0 && ((hush -= dt) <= 0 || (hush < 1 && (input.x || input.y)))) { hush = 0; cam.use('minute', 0.5); me0(true); player.release('chalk'); } clerk(dt); still = Math.abs(b.vx) + Math.abs(b.vz) < 0.05 ? still + dt : 0;
    if (!eyes) { st.drops.around(b.x, b.z); if (still < 0.2) { const n = st.drops.wear(b.x, b.z, b.y - 0.1, b.y + 1.86, 0.34); if (n && inside > wore) { wore = inside + 0.07; game.sound.play('minute.drop', AT(b, 0.6)); } } const v = cam.view; st.drops.wear(v.x, v.z, v.y - 0.36, v.y + 0.36, 0.44); }
    if (tick % 6 === 0 && !eyes) near(b); if (tick % 20 === 0) theirs();
    /* lids: his close, and it is somebody else who opens them */
    const free = game.mode.is('minute') && !read && !busy && hush <= 0; wantEyes = free && N.near && input.held('eyes') ? N.near : null; if (wantEyes !== eyes) { N.lid = Math.min(1, N.lid + dt / 0.1); if (N.lid >= 1) { N.eyes(wantEyes); game.sound.play('minute.lids'); } } else if (N.lid > 0) N.lid = Math.max(0, N.lid - dt / 0.22);
    if (!free) { N.progress = holding = 0; if (read && input.take('ok')) hurry(); if (read && input.take('leave')) N.leave(); return; }
    N.progress = N.near && may() ? input.hold('putout', HOLD_OUT) : 0; if (N.progress >= 1) { input.done('putout'); N.progress = 0; if (!M.putOut(N.near)) M.relight(N.near); } holding = N.progress;
    if (eyes) return; if (input.take('leave')) { N.leave(); return; } if (input.take('setdown') && may()) setDown();
    listen(dt);
  }
  /* bodies are fetched, and may come late: what a man has brought himself takes the place of what we gave him. The ledger is always ours, because it is written in */
  function theirs() { for (let i = 0; i < st.figs.length; i++) { const s = st.figs[i]; if (s.held && props.ours(s.f, s.held)) s.held = null; } const K = st.clerk; if (K && K.book && !K.own && K.f.holds && K.f.holds.includes('book') && K.f.prop) { K.own = true; K.f.prop('book', false); K.book.pen.visible = false; } }
  const cue = { at: { x: 0, y: 0, z: 0 }, gain: 1 }, AT = (p, g = 1) => { cue.at.x = p.x ?? p[0]; cue.at.y = p.y ?? p[1]; cue.at.z = p.z ?? p[2]; cue.gain = g; return cue; };
  /* which light you are standing in, or beside: the one you were in, while you are still in it */
  function near(b) {
    const y = b.y + 1.15; let best = null, bs = 1e9; for (let i = 0; i < st.lights.length; i++) { const a = st.lights[i]; if (a.wait > 0) continue; const e = a.l.eye, h = Math.hypot(e[0] - b.x, e[2] - b.z), beside = h < 1.7 && Math.abs(e[1] - b.y - 1.6) < 1.3, d = beside ? 0 : reaches(a.cones, a.sight, b.x, y, b.z); if (d < 0) continue; const s = beside ? h * 0.1 : d / a.reach + 0.3 - (a.id === N.near ? 0.25 : 0); if (s < bs) { bs = s; best = a.id; } }
    N.near = best;
  }
  function lights(dt) {
    let moving = false; for (let i = 0; i < st.lights.length; i++) {
      const a = st.lights[i]; if (a.wait > 0) { a.wait -= dt; if (a.wait <= 0) { if (a.next) { swap(a); a.wait = 0.9; } else { M.S.known[a.id] = sig(a.l); a.want = M.isOn(a.id) ? 1 : 0; if (a.want) { game.sound.play('minute.open', AT(a.l.eye, 2)); bus.emit('minute.arrive', a.id); } } } else if (a.next && a.wait < 0.8) a.want = 0; }
      else a.want = M.isOn(a.id) ? 1 : 0;
      const h = holding > 0 && N.near === a.id ? holding : 0, t = a.want ? 1 - 0.62 * h * h : 0.3 * h * h, rate = h ? 2.6 : a.want ? 0.72 : 2.4; if (a.f === t && a.drawn === a.f) continue; a.f = a.f < t ? Math.min(t, a.f + rate * dt) : Math.max(t, a.f - rate * dt); moving = true;
    } if (moving) show();
  }
  /* draw every light as far as it has got: drops, lamp, the lids it comes from, and whoever it has reached */
  function show() {
    for (let i = 0; i < st.lights.length; i++) { const a = st.lights[i], k = ease(a.f), d = k * a.reach * 1.01; a.drawn = a.f; st.drops.front(a.id, d); const v = Math.min(1, k * k * 1.05) * (a.id === eyes ? squint : 1); for (let j = 0; j < a.lamps.length; j++) render.setLamp(a.lamps[j], v); if (a.eyes) props.lids(a.eyes, Math.min(1, a.f * 4)); }
    for (let i = 0; i < st.figs.length; i++) { const f = st.figs[i]; let on = false; for (let j = 0; j < st.lights.length && !on; j++) { const a = st.lights[j]; if ((a.l.shows || EMPTY).includes(f.id)) on = ease(a.f) * a.reach >= Math.hypot(a.l.eye[0] - f.d.at[0], a.l.eye[2] - f.d.at[2]) - 0.7 && a.f > 0.12; } if (eyes && f.by === eyes) on = false; if (f.f.root.visible !== on) f.f.root.visible = on; if (f.name) f.name.mesh.visible = on; }
  }
  const EMPTY = [];
  function glints() { if (st) for (const a of st.lights) if (a.eyes) a.eyes.visible = a.id !== eyes; }

  /* ---------- what is heard, standing where somebody stood */
  function listen(dt) {
    if (N.near !== lastNear) { lastNear = N.near; stood = 0; heardN = 0; heardAt = 0.9; if (!M.S.entered) hear.stop(); } stood += dt; const id = N.near; if (!id) return; const l = M.light(id);
    if (game.talk.said || (game.talk.radio && game.talk.radio.now)) { if (stood > heardAt) stood = heardAt - 0.5; return; } /* one voice at a time */ if (!M.isOn(id)) { if (stood > 2.4 && !told['dark ' + id] && hear.quiet()) { told['dark ' + id] = 1; hear.say('', W('sound_dark_1'), 3); } return; }
    if (stood < heardAt || !hear.quiet()) return; const L = hear.list(l); if (!L.length) return; if (heardN >= L.length) { heardN = 0; heardAt = stood + 14; return; } hear.play(id + '_' + (heardN + 1), l, me); hear.say('', L[heardN], 3.6); heardN++; heardAt = stood + 1.6;
  }
  /* ---------- the four acts that need a word or a thing */
  function choose(title, items, done) { game.mode.push('menu'); let shut = false; const close = () => { if (shut) return; shut = true; game.mode.pop('menu'); if (done) done(); }; game.ui.menu({ title, close, items: items.map(i => ({ label: i.label, value: i.value, run: () => { if (i.run) i.run(); bus.emit('ui.close'); } })) }); }
  const personName = id => { const n = (M.def.names || []).find(q => q.id === id); return n ? n.name : data.cast(id).name; };
  function name(f) {
    const b = player.body, dx = b.x - f.d.at[0], dz = b.z - f.d.at[2], n = Math.hypot(dx, dz) || 1, ux = dx / n, uz = dz / n, y = f.d.at[1], d = Math.max(1.55, Math.min(2.7, world.ray(f.d.at[0], y + 1.4, f.d.at[2], ux, 0, uz, 3.4) - 0.3)), side = Math.atan2(dx, dz); let wrote = false; const list = M.def.names || Object.keys(content.cast).map(id => ({ id, name: data.cast(id).name }));
    /* close enough to see his hands. Not his face */ me0(false);
    cam.shot({ at: [f.d.at[0] + ux * d + uz * 0.35, y + 1.42, f.d.at[2] + uz * d - ux * 0.35], look: [f.d.at[0] - uz * 0.72, y + 0.98, f.d.at[2] + ux * 0.72], fov: 40 }, 0.45);
    const had = M.S.named[f.id], items = list.map(p => ({ label: p.name, value: had === p.id ? () => '·' : undefined, run: () => { M.name(f.id, p.id, side); wrote = true; } })); if (had) items.push({ label: W('minute_nobody'), run: () => M.name(f.id, null) }); choose(W('minute_who'), items, () => { if (!wrote) { cam.use('minute', 0.45); me0(true); return; }
      /* and down to the road, to watch it written */
      const w = Math.max(1.9, d); cam.shot({ at: [f.d.at[0] + ux * w - uz * 0.5, y + 1.55, f.d.at[2] + uz * w + ux * 0.5], look: [f.d.at[0] + ux * 0.75, y + 0.05, f.d.at[2] + uz * 0.75], fov: 50 }, 0.4); player.hold('chalk'); hush = 1.75; });
  }
  function setDown() {
    const C = game.store.cards(); if (!C.length) return; const b = player.body, s = Math.sin(b.yaw), c = Math.cos(b.yaw), k = Math.max(0, Math.min(0.62, world.ray(b.x, b.y + 0.5, b.z, s, 0, c, 1) - 0.2)), x = b.x + s * k, z = b.z + c * k, y = world.ground(x, z, b.y), m = M.near(x, y, z, 2.5);
    const lies = id => { const at = Object.keys(M.S.put).find(q => M.S.put[q] === id); if (!at) return ''; const w = (M.def.marks || []).find(q => q.id === at); return w && w.say || W('read_road'); };
    choose(W('minute_leave_here'), C.map(id => { const at = lies(id); return { label: data.card(id).name, value: () => at || data.card(id).line, run: () => { M.setDown(id, m ? m.id : 'road', [x, y, z, b.yaw + Math.PI]); } }; }).concat({ label: W('minute_keep') }));
  }

  /* ---------- Mr. Tally */
  function clerk(dt) {
    const K = st.clerk; if (!K) return; K.t -= dt; K.f.live(dt); /* the world has stopped; he has not */ const b = player.body, m = K.f.mover, d = Math.hypot(m.x - b.x, m.z - b.z), close = d < 12;
    if (!K.lit) { K.lit = true; relamp(); show(); }   /* there is always one thing lit to walk towards, and he has brought his own light */
    if (!read) { if (K.t <= 0) { if (K.n > 0) { K.n--; K.t = 0.07 + game.rng('minute.pen').next() * 0.11; K.px = -0.1 + (K.px + 0.1 + 0.011) % 0.17; game.sound.play('minute.nib', AT(m, 1.6)); } else { K.n = 5 + game.rng('minute.pen').int(16); K.t = 0.8 + game.rng('minute.pen').next() * 2.2; } } if (K.book) { const w = K.n > 0 ? 1 : 0, p = K.book.pen.position; p.x += (0.02 + K.px + 0.1 - p.x) * 0.3; p.y = K.y + Math.sin(inside * 31) * 0.0035 * w; p.z = 0.0072 + 0.004 * (1 - w); } }
    K.hand += ((K.n > 0 || read ? 1 : 0) - K.hand) * 0.2; const h = K.f.joint('handR'); h.rotation.z = Math.sin(inside * 27) * 0.09 * K.hand; h.rotation.x = Math.sin(inside * 19) * 0.07 * K.hand;
    if (d > 5.5 || read || M.S.entered || !hear.quiet() || inside < 1.2 || !game.mode.is('minute')) return;
    /* what he would ask, as you come up to him. Once for each thing, and once more, shorter, if you come back without it */
    const no = M.lacks(), k = 'clerk ' + no, n = told[k] || 0; if (!no || no === 'lights' || no === 'many_out' || n > 1 || (n && inside < K.again)) return; told[k] = n + 1; K.again = inside + 25;
    if (no === 'none_out') { const T = content.talks && content.talks.clerk, L = T && T.nodes.three ? T.nodes.three.lines : []; if (n) { if (M.S.won.length === 3) hear.say('tally', W('tally_none_out')); } else for (const l of L) hear.say('tally', l.say, 0, l.voice); } else if (no === 'no_name') { if (n) hear.say('tally', W('tally_no_name')); else { hear.say('tally', W('tally_name_1')); hear.say('tally', W('tally_name_2')); } } else if (n) hear.say('tally', W('tally_nothing_down')); else { hear.say('tally', W('tally_set_1')); hear.say('tally', W('tally_set_2')); }
  }
  /* he writes for himself, until you ask him to enter it. Then he turns the book round so that you can read it, and goes on writing, upside down */
  function turnBook(K, u) { K.u = u; const r = K.book.root, k = ease(u); r.rotation.set(-Math.PI / 2, Math.PI * (1 - k), 0, 'YXZ'); r.rotateX(0.3); r.position.y = extra().clerk.book[1] + Math.sin(k * Math.PI) * 0.09; K.book.pen.rotation.z = Math.PI * k; }
  /* the entry, in his words, one line of the book each. The same words and the same pace whatever is in it */
  function lines() {
    const E = M.entry(), who = id => W('read_' + id, id), at = id => { const m = (M.def.marks || []).find(q => q.id === id); return m && m.say || W('read_road', id); }, fill = (t, o) => t.replace(/\{(\w+)\}/g, (s, k) => o[k]);
    return [...E.struck.map(id => fill(W('read_struck', '{who}'), { who: W('read_' + id, data.cast(M.light(id).who).name) })), ...E.present.map(p => fill(W('read_present', '{who}, {where}'), { who: who(p.person), where: at(p.where) })), ...E.exhibit.map(x => fill(W('read_exhibit', '{what}, {where}'), { what: who(x.card), where: at(x.where) })), W('read_entered', data.line('entered'))];
  }
  function open() {
    const K = st.clerk; hear.hush(); told.entered = 0; read = { list: lines(), i: -1, t: 0, line: null, n: 0, text: '', done: false }; player.hold('clerk'); wantEyes = null; if (K && K.book) { const m = K.f.mover, B = extra().clerk.book; cam.shot({ at: [m.x - 0.25, m.y + 1.5, m.z + 1.45], look: [m.x + B[0] + 0.02, m.y + B[1] + 0.12, m.z + B[2]], fov: 44, to: { at: [m.x + 0.02, m.y + 1.42, m.z + 1.12], look: [m.x + B[0] + 0.1, m.y + B[1], m.z + B[2] + 0.01], fov: 27 }, over: 6 }, 1); me0(false); } read.t = 1.5; game.mode.push('scene'); if (K && K.own) { K.f.prop('pen', false); K.f.prop('blotter', false); K.book.pen.visible = true; }
  }
  /* he writes; you watch the pen. 0.8 of a second between lines, always */
  function write(dt) {
    if (!read) return; const R = read, K = st.clerk; if (K && K.book && K.u < 1) turnBook(K, Math.min(1, K.u + dt / 0.9)); if (!R.line) { if ((R.t -= dt) > 0) return; R.i++; if (R.i >= R.list.length) { if (!R.done) { R.done = true; R.t = 2.4; return; } N.leave(); return; } R.text = R.list[R.i]; R.n = 0; R.len = 0; R.line = K && K.book ? K.book.line(R.text) : { strokes: new Array(R.text.length * 3), x: 0, y: 0 }; if (R.i === R.list.length - 1) { told.entered = 1; bus.emit('minute.entered', M.def.id); } else bus.emit('minute.say', 'tally', R.text, ''); }
    const S = R.line.strokes, was = R.n | 0; R.n = Math.min(S.length, R.n + dt * 74); const n = R.n | 0; if (n !== was) { if (R.line.mesh) { R.line.mesh.geometry.setDrawRange(0, S[n - 1].end); const s = S[n - 1]; K.book.pen.position.set(R.line.x + s.x2, R.line.y + s.y2, 0.0075); K.px = 0; K.y = R.line.y + s.y2; } if (n % 5 === 0) game.sound.play('minute.nib', AT(K ? K.f.mover : me, 1.4)); }
    if (R.n >= S.length) { R.line = null; R.t = R.i === R.list.length - 1 ? 2.6 : 0.8; if (R.i === R.list.length - 1) { R.i++; R.done = true; } }
  }
  function hurry() { const R = read; if (R.line) R.n = Math.max(R.n, R.line.strokes.length - 0.5); else R.t = 0; }
  function shutBook() { read = null; me0(true); game.mode.pop('scene'); player.release('clerk'); }

  /* ---------- putting it up and taking it down. It is the same minute every time, so nothing in it is left to chance twice */
  const Dice = game.rng('minute').constructor, seed = s => { let h = 1147; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  function light(l) { const C = cones(l); return { id: l.id, l, next: null, cones: C, sight: makeSight(world, l.through), reach: Math.max(...C.map(c => c.reach)), f: 0, want: 0, wait: 0, drawn: -1, lamps: [], eyes: null }; }
  function stage(now) {
    if (!M) return; if (st) { if (now) work(99); return; } M.refresh(); const g = layers.groups.minute, x = extra(), figs = x.figures || {}; st = { drops: makeDrops(game, g), lights: [], figs: [], jobs: [], clerk: null, thing: null }; wore = 0;
    for (const l of M.lights()) { const a = light(l), k = M.S.known[l.id], old = k && k !== sig(l) && M.def.lights.find(q => q.id === l.id && sig(q) === k); if (old) Object.assign(a, light(old), { next: l }); st.lights.push(a); a.f = a.want = M.isOn(l.id) ? 1 : 0; a.wait = k && !old ? 0 : 1e9; }
    for (const d of M.def.figures) if (d.cast) st.jobs.push(() => { const f = people.make(d.cast, 'minute', [...d.at, (d.yaw || 0) * RAD], 'm:' + d.id), p = figs[d.id]; f.pose(d.pose_wanted && people.hasPose(d.pose_wanted) ? d.pose_wanted : d.pose || 'still'); if (d.hands && !d.pose_wanted) f.hands(d.hands); f.live(2); f.live(2); const held = p ? props.dress(f, p) : null; f.freeze(true); if (held) f.root.add(held); if (d.cast === 'dez') layers.bit(f.root, 'NO_MIRROR'); f.root.visible = false; const own = M.lights().find(l => Math.hypot(l.eye[0] - d.at[0], l.eye[2] - d.at[2]) < 0.8 && Math.abs(l.eye[1] - d.at[1] - 1.5) < 0.5); /* it is his own light: he is not in the way of it */ if (own && d.cast !== 'dez') f.root.traverse(o => { o.castShadow = false; }); const s = { id: d.id, d, f, held, name: null, by: own ? own.id : '' }; st.figs.push(s); tag(s); chalk(s, true); });
    const at = (x.clerk && x.clerk.at) || M.def.clerk || (world.marks().shelter ? 'shelter' : null);
    if (at) st.jobs.push(() => { const c = x.clerk, f = people.make('tally', 'minute', c ? [...c.at, (c.yaw || 0) * RAD] : at, 'm:clerk'); f.pose(c && c.pose && people.hasPose(c.pose) ? c.pose : 'sit'); if (!c) f.hands('work'); f.live(2); f.live(2); const K = st.clerk = { f, t: 1, n: 0, px: 0, y: 0.02, hand: 0, lit: false, again: 0, book: null }; if (c && c.book) { K.book = props.book(); const r = K.book.root; r.position.set(...c.book); turnBook(K, 0); f.root.add(r); K.book.line(W('minute_book_head').replace('{clock}', M.def.clock), true); K.book.line(W('minute_book_place'), true); K.y = 0.05; if (M.S.entered) for (const t of lines()) K.book.line(t, true); }
      seat(); });
    thing(); relamp(); for (const a of st.lights) eyesOf(a); for (const a of st.lights) st.jobs.push(() => rain(a)); show(); if (now) work(99); st.drops.around(player.body.x, player.body.z);
  }
  function seat() { const f = st.clerk.f, on = M.S.entered; game.act.add({ id: 'clerk', at: () => eyes ? null : f.mover, r: 2.2, layer: 'minute', mode: 'minute', label: 'Mr. Tally', get verb() { return M && M.ready() ? W('minute_enter') : W('minute_ask'); }, run: on ? () => { const T = content.talks && content.talks.clerk; if (T) game.talk.start('clerk', { with: 'm:clerk' }); } : N.sign }); }
  function tag(s) { if (!s.d.nameable || !may()) { game.act.remove('who:' + s.id); return; } const had = M.S.named[s.id]; game.act.add({ id: 'who:' + s.id, at: () => s.f.root.visible && !eyes ? s.f.mover : null, r: 2.4, layer: 'minute', mode: 'minute', verb: had ? personName(had) + '.' : W('minute_who'), label: had ? W('minute_again') : '', run: () => name(s) }); }
  function chalk(s, done) { if (s.name) { drop(s.name.mesh); s.name = null; } const p = M.S.named[s.id]; if (!p) return; s.name = props.name(personName(p), s.d, M.S.side[s.id] || 0, world); s.name.n = done ? 1e9 : 0; if (!done) s.name.mesh.geometry.setDrawRange(0, 0); layers.groups.minute.add(s.name.mesh); }
  function thing() { if (st.thing) { drop(st.thing); st.thing = null; game.act.remove('put'); } for (const m in M.S.put) { const c = M.S.put[m], w = M.S.where[c] || (q => q && [...q.at, 0])((M.def.marks || []).find(q => q.id === m)); if (!w) continue; const g = st.thing = props.thing(c); g.position.set(w[0], w[1] + 0.01, w[2]); g.rotation.y = (w[3] || 0) + 0.12; layers.groups.minute.add(g); if (!M.S.entered) game.act.add({ id: 'put', at: [w[0], w[1], w[2]], r: 1.15, layer: 'minute', mode: 'minute', verb: W('minute_pick_up'), label: data.card(c).name, run: () => M.pickUp(m) }); } }
  function eyesOf(a) { if (a.eyes) { drop(a.eyes); a.eyes = null; } if (a.l.who === 'dez') return; a.eyes = props.eyes(a.l); layers.groups.minute.add(a.eyes); }
  /* one lamp for each witness, with everything he looked at in it. Hard at the edge, and it stops where the map says there is a wall, unless he says he saw through it */
  function lamp(l, k = 1) { return { layer: 'minute', at: l.eye, aim: l.look, angle: (l.cone || 40) / 2, color: l.color || '#eef2ff', power: 42 * k, range: (l.reach || 14) * 1.2, also: (l.also || []).map(a => ({ look: a.look, cone: a.cone, reach: (a.reach || 14) * 1.2 })), pool: l.pool, through: l.through && l.through.length ? l.through : undefined, edge: 'hard', shadow: true, level: 0 }; }
  function relamp() {
    render.clearLamps('minute'); for (const a of st.lights) { a.lamps.length = 0; a.lamps.push('w:' + a.id); render.addLamp({ id: 'w:' + a.id, ...lamp(a.l) }); a.drawn = -1; }
    if (st.clerk && st.clerk.lit) { const m = st.clerk.f.mover; render.addLamp({ id: 'w:clerk', layer: 'minute', at: [m.x + 0.1, m.y + 0.78, m.z + 0.62], aim: [m.x, m.y + 1.6, m.z - 0.1], angle: 66, color: '#eef2ff', power: 26, range: 4.6, level: 1 }); }
  }
  /* one person, or one light's worth of rain (each drop is asked about every wall, once), in a step while the road clears, so the picture does not stop */
  function work(n) { while (n-- > 0 && st && st.jobs.length) st.jobs.shift()(); if (st) show(); }
  function rain(a) { const seen = M.def.figures.filter(f => (a.l.shows || []).includes(f.id) && f.shape && f.cast !== 'dez'), r = rainIn(a.l, world, new Dice(seed(a.id + sig(a.l))), Math.round(game.quality.cfg.drops * 0.95), seen); st.drops.add(a.id, r); a.drawn = -1; }
  /* asked again, he was somewhere else. His light shuts where it was, and opens where it is */
  function swap(a) { const l = a.next, i = st.lights.indexOf(a), n = light(l); st.lights[i] = n; n.wait = 0.9; st.drops.remove(a.id); if (a.eyes) drop(a.eyes); a.eyes = null; a.wait = 0; eyesOf(n); relamp(); st.jobs.push(() => rain(n)); work(9); }
  /* on coming in: what you already know is burning. What you have won since opens in front of you, one at a time */
  function arrive() { inside = 0; visits++; go = -1; let t = 1.1; for (const a of st.lights) if (a.wait > 1e8 || a.next) { a.wait = t; t += 1.9; if (!a.next) a.f = a.want = 0; } show(); shade(false); }
  function strike() { if (!st) return; st.drops.dispose(); render.clearLamps('minute'); for (const s of st.figs) { game.act.remove('who:' + s.id); if (s.name) drop(s.name.mesh); } for (const a of st.lights) if (a.eyes) drop(a.eyes); if (st.thing) drop(st.thing); game.act.remove('put'); game.act.remove('clerk'); people.clear('minute'); st = scrawl = null; go = -1; N.near = lastNear = null; }

  /* he was not there. The road has never said so and neither does anybody else: in that minute he throws no shadow */
  const dark = []; function shade(on) { const f = player.figure; for (const o of dark) o.castShadow = true; dark.length = 0; if (!on && f) f.root.traverse(o => { if (o.castShadow) { o.castShadow = false; dark.push(o); } }); }

  /* the photograph. Taken from across the road, and cut down until there is only him in it. What was entered is in it: he runs in his own light, or, if he struck that out, into nothing */
  const plate = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, fov: 5 }; cam.register('print', { view(o) { Object.assign(o, plate); } });
  function print(on) {
    on = !!on; if (on === printing || !M) return; const D = M.def, own = D.lights.find(l => l.who === 'dez'), you = D.figures.find(f => f.cast === 'dez');
    if (!on) { printing = false; strike(); me0(true); layers.set('tonight'); cam.use('street', 0); game.worldScale = 1; return; }
    if (!own || !you) return; if (st) strike(); printing = true; const l = D.lights.find(q => q.again) || own, e = (l.again || l).eye, y = you.at, d = Math.hypot(y[0] - e[0], y[2] - e[2]), g = layers.groups.minute; plate.x = e[0]; plate.y = e[1]; plate.z = e[2]; plate.tx = y[0]; plate.ty = y[1] + 0.96; plate.tz = y[2]; plate.fov = 2 * Math.atan(1.2 / d) / RAD;
    st = { drops: makeDrops(game, g), lights: [], figs: [], jobs: [], clerk: null, thing: null }; const f = people.make('dez', 'minute', [...y, (you.yaw || 0) * RAD], 'm:you'); f.pose(people.hasPose(you.pose_wanted) ? you.pose_wanted : 'run'); f.live(2); f.live(2); const p = (extra().figures || {})[you.id], held = p && props.dress(f, p); f.freeze(true); if (held) f.root.add(held); layers.bit(f.root, 'NO_MIRROR');
    const snow = rainIn({ ...own, eye: e, look: [y[0], y[1] + 1, y[2]], cone: plate.fov * 2.4, reach: d + 5, pool: null, also: null }, world, new Dice(seed('snow')), Math.round(game.quality.cfg.drops * 0.35), []); st.drops.add('snow', snow); st.drops.front('snow', 99); st.drops.around(y[0], y[2], true); st.drops.wear(y[0], y[2], y[1], y[1] + 1.9, 0.4);
    render.clearLamps('minute'); render.addLamp({ id: 'w:flash', layer: 'minute', at: [e[0], e[1] + 0.3, e[2] + 0.2], aim: [y[0], y[1] + 0.9, y[2]], angle: 7, color: '#ffffff', power: 130, range: d * 1.2, shadow: true, edge: 'hard', level: 1 }); if (M.isOn(own.id)) render.addLamp({ id: 'w:own', ...lamp(own, 3.4), level: 1 });
    me0(false); layers.set('minute'); cam.use('print', 0); game.worldScale = 0;
  }

  /* ---------- listening to the rest of the game */
  bus.on('store.flag', () => { if (M && M.refresh() && st) { const now = layers.now === 'minute'; if (now) for (const l of M.lights()) M.S.known[l.id] = sig(l); strike(); stage(now); } });
  bus.on('minute.light', (id, on) => { if (!st || layers.now !== 'minute') return; if (on) { if (!told.relit) { told.relit = 1; hear.say('tally', W('tally_relit')); } } else { hear.hush(); heardN = 0; heardAt = 1; stood = 0; } });
  bus.on('minute.won', () => { if (st) { const now = layers.now === 'minute'; strike(); stage(now); if (now) arrive(); } });
  bus.on('minute.named', id => { if (!st) return; const s = st.figs.find(q => q.id === id); if (s) { tag(s); chalk(s); if (s.name) { game.sound.play('minute.chalk', AT(s.d.at)); scrawl = s; } show(); } });
  bus.on('minute.put', () => { if (st) thing(); }); bus.on('store.flag', () => { if (st && !printing) for (const f of st.figs) tag(f); }); bus.on('talk.end', () => { if (layers.now === 'minute') if (cam.id !== 'minute') cam.use('minute', 0.5); });
  /* the chalk takes about a second to write a name */
  function scribble(dt) { const n = scrawl.name; if (!n) { scrawl = null; return; } const was = n.n | 0; n.n += dt * n.strokes.length / 1.1; const k = n.n | 0; if (k >= n.strokes.length) { n.mesh.geometry.setDrawRange(0, Infinity); scrawl = null; } else if (k !== was) { n.mesh.geometry.setDrawRange(0, n.strokes[k].end); if (k % 4 === 0) game.sound.play('minute.chalk', AT(scrawl.d.at)); } }
  const R = game.rules, on = f => arg => { const [a, b] = arg.split('='); return !!M && f(a, b); }; R.fact('light', on(a => M.isOn(a)), 'lights'); R.fact('out', on(a => M.S.out.includes(a)), 'lights'); R.fact('named', on((a, b) => b ? M.S.named[a] === b : !!M.S.named[a])); R.fact('put', on((a, b) => b ? M.S.put[a] === b : !!M.S.put[a])); R.fact('entered', a => !!all[a] && all[a].S.entered, 'minutes');
  R.effect('light', ['lights'], id => N.win(id)); R.effect('minute', ['?'], w => w === 'in' ? N.enter() : N.leave());
  game.saves.part('minute', { save: () => ({ now: M && M.def.id, asked, told: { ...told }, visits, all: Object.fromEntries(Object.entries(all).map(([k, m]) => [k, m.save()])) }), load(o) { for (const k in o.all) { N.load(k); M.load(o.all[k]); } if (o.now) N.load(o.now); asked = o.asked || 0; told = { ...o.told }; visits = o.visits || 0; }, reset() { N.reset(); } });
  if (!game.headless) view = makeView(game, W); return N;
}
