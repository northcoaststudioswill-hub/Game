/* SOUND: what goes on by itself. The rain on everything it can land on, the two signs, the river, the Lethe behind its door, and in that minute one low note and one sound for each light.
   The bed is wide and has no place: rain on the road, the city behind it, and the drops on your own coat, which stop when there is something over your head. The rest have places
   (content/sound_places/<map>.json and the map's own list) and are heard through space.js.  Everything with "rain" slows, sinks and stops as game.worldScale goes to nothing. */
export function makeStreet(game, env, space) {
  const { world } = game, rng = game.rng('rain'), O = { g: 0, lp: 0, pan: 0, back: 0, side: 0, ahead: 0, d: 0, way: '' }; let list = [], bed = null, turn = 0, plipT = 0, cover = '', wet = 1, coverT = 0, place = null;
  const S = {
    on: false, minute: false, dry: 0, cover: () => cover, list: () => list, wireless: null, kitchen: 0, hiss: 0, level: { rain: 0, coat: 0, low: 0, far: 0 },
    load(id) {
      for (const s of list) drop(s); list = []; place = (game.content.sound_places || {})[id] || null; space.ways(place && place.ways); S.wireless = place && place.wireless || null; if (!place) return; const takes = place.takes;
      for (const m of (world.map && world.map.sound) || []) { const t = takes[m.id]; if (t && (m.layer || 'tonight') === 'tonight') list.push(source({ ...t, id: m.id, at: t.y === undefined ? m.at : [m.at[0], t.y, m.at[2]], r: m.r })); } for (const m of place.more) list.push(source(m));
    },
    /* the lights of that minute: one sound each, until it is put out */
    lights(ls) { for (let i = list.length - 1; i >= 0; i--) if (list[i].light) { drop(list[i]); list.splice(i, 1); } for (const l of ls || []) list.push(source({ id: 'light:' + l.id, take: 'light.' + l.id, at: l.eye, r: 7, gain: 0.5, light: l.id })); },
    move(id, eye) { const s = list.find(q => q.light === id); if (s) s.at = eye; },
    fixed(dt) {
      if (++turn % 6 && game.headless) return; if (game.headless) dt *= 6; const e = env(), ws = Math.max(0, Math.min(1, game.worldScale)), b = game.player.body; if ((coverT -= dt) <= 0 && b) { coverT = 0.15; cover = world.under ? world.under(b.x, b.z, b.y) : ''; }
      wet += ((cover ? 0 : 1) - wet) * Math.min(1, dt * 7); const slow = ws > 0.015 ? Math.pow(ws, 0.42) : 0, L = S.level, out = S.on && !S.minute; L.rain = out ? slow * (0.72 + 0.28 * wet) : 0; L.coat = out ? slow * wet : 0; L.far = out ? 0.75 : 0; L.low = S.minute ? 1 : 0; if (!e || !e.bank.has('rain')) return; const { ctx, desk } = e, now = ctx.currentTime; if (!bed || bed.ctx !== ctx) lay(e); if (!bed.low && e.bank.has('low')) more(e);
      if (turn % 6 === 0) { S.louder += ((S.dark ? 1.5 : 1) - S.louder) * 0.1; set(bed.rain.g.gain, L.rain * 0.62 * S.louder, now, 0.09); set(bed.rain.src.playbackRate, 0.3 + 0.7 * Math.pow(ws, 0.7), now, 0.09); set(bed.rain.f.frequency, (wet > 0.5 ? 15000 : 4200) * (0.06 + 0.94 * ws), now, 0.12); set(bed.far.g.gain, L.far * 0.4, now, 0.4); if (bed.coat) { set(bed.coat.g.gain, L.coat * 0.36 * S.louder, now, 0.07); set(bed.coat.src.playbackRate, 0.4 + 0.6 * ws, now, 0.09); set(bed.low.g.gain, L.low * S.lowness, now, S.minute ? 0.9 : 0.12); set(bed.hiss.g.gain, S.hiss, now, 0.03); } }
      /* as it slows you begin to hear them one at a time, and then the last one */
      if (S.on && !S.minute && ws < 0.92 && ws > 0.03 && e.bank.has('plip')) { plipT -= dt * (2 + 26 * ws * ws); if (plipT <= 0) { plipT = 0.4 + rng.next(); env.one('plip', 0.16 + 0.24 * (1 - ws), rng.next() * 1.8 - 0.9, (0.42 + 0.58 * ws) * (0.8 + rng.next() * 0.5), 0.5 * (1 - ws)); } }
      for (let k = 0; k < 3 && list.length; k++) { const s = list[(turn * 3 + k) % list.length]; tend(e, s, ws, slow, now); }
    },
    /* dark: the lamp is out in a fight, and there is nothing else to listen to */
    lowness: 0.3, dark: false, louder: 1,
    reset() { S.hiss = 0; S.dark = false; S.lights(null); }
  };
  const set = (p, v, t, k) => p.setTargetAtTime(v, t, k), source = m => ({ ...m, node: null, idle: 0, g: 0 });
  function loop(e, take, to, o = {}) { const k = e.bank.pick(take), { ctx, desk } = e, src = ctx.createBufferSource(), f = desk.F('lowpass', o.lp || 18000, 0, 0.4), g = desk.G(0); src.buffer = k.buf; src.loop = true; src.loopStart = k.at; src.loopEnd = k.at + k.len; src.playbackRate.value = o.rate || 1; src.connect(f); f.connect(g); let p = null; if (o.pan) { p = ctx.createStereoPanner(); g.connect(p); p.connect(to); } else g.connect(to); src.start(ctx.currentTime, k.at + rng.next() * k.len); return { src, f, g, p, rate: o.rate || 1 }; }
  function lay(e) { bed = { ctx: e.ctx, rain: loop(e, 'rain', e.desk.street), far: loop(e, 'far', e.desk.street) }; for (const s of list) s.node = null; }
  function more(e) { if (!e.bank.has('coat')) return; bed.coat = loop(e, 'coat', e.desk.street); bed.low = loop(e, 'low', e.desk.fx); bed.hiss = loop(e, 'hiss', e.desk.close); const w = S.wireless; if (w) { /* the band, coming out of a wireless the size of a loaf */ const { ctx, desk } = e, a = desk.F('highpass', 430, 0, 0.8), b = desk.F('lowpass', 2300, 0, 0.8), c = desk.F('peaking', 1100, 7, 1.4), g = desk.G(0), p = ctx.createStereoPanner(); desk.music.connect(a); a.connect(b); b.connect(c); c.connect(g); g.connect(p); p.connect(desk.street); bed.set = { g, p, f: b }; } }
  function drop(s) { if (!s.node) return; const n = s.node; s.node = null; try { n.g.gain.setTargetAtTime(0, n.src.context.currentTime, 0.08); n.src.stop(n.src.context.currentTime + 0.6); } catch (e) { /* already */ } }
  function tend(e, s, ws, slow, now) {
    let v = s.gain, door = 1; if (!S.on) v = 0; if (s.light) v *= S.minute ? 1 : 0; else if (S.minute) v = 0; if (s.rain) v *= slow; if (s.lamp) { const l = world.lamp(s.lamp); v *= l ? l.level : 1; } if (s.door) { door = world.doorOpen ? world.doorOpen(s.door) : S.kitchen; v *= 0.16 + 0.84 * door; }
    if (v > 0.001) { space.hear(s.at[0], s.at[1], s.at[2], O); const near = Math.max(0, 1 - Math.max(0, O.d - 1) / ((s.r || 4) * 4.5)); v *= O.g * near * (1 + Math.min(8, s.r || 4) * 0.06); } s.v = v;
    if (v < 0.004) { if (s.node && (s.idle += 1) > 60) drop(s); else if (s.node) set(s.node.g.gain, 0, now, 0.12); } else { s.idle = 0; if (!s.node) { if (!e.bank.has(s.take)) return; s.node = loop(e, s.take, s.light ? e.desk.fx : e.desk.street, { rate: s.rate, pan: true }); } const n = s.node; set(n.g.gain, v, now, 0.1); set(n.p.pan, O.pan, now, 0.08); set(n.f.frequency, Math.max(200, Math.min(s.dull || 20000, O.lp) * (s.door ? 0.12 + 0.88 * door : 1) * (s.rain ? 0.1 + 0.9 * ws : 1)), now, 0.1); if (s.rain) set(n.src.playbackRate, n.rate * (0.35 + 0.65 * ws), now, 0.1); }
    if (s.id === 'kitchen' && bed.set) { const w = S.wireless; space.hear(w.at[0], w.at[1], w.at[2], O); S.nearset = Math.max(0, 1 - O.d / 9) * (0.2 + 0.8 * door); set(bed.set.g.gain, S.minute ? 0 : w.gain * O.g * (0.18 + 0.82 * door) * 2.2, now, 0.15); set(bed.set.p.pan, O.pan, now, 0.1); set(bed.set.f.frequency, Math.min(O.lp, 500 + 1900 * door), now, 0.12); }
  }
  return S;
}
