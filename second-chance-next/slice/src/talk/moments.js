/* TALK: when. The script says when a call comes or a remark is made in words ("away from the step"); content/moments/<night>.json says what those words are
   in the street, and this watches for it. Ten times a second, nothing is made and nothing is thrown away.
     { "ev": "minute.out", "arg": "" }        something happened (an event, and its first argument). It counts if the script's own condition held at that moment
     { "near": "otis", "r": 3 }  { "away": "otis", "r": 4 }   a person, a mark or [x, y, z]
     { "still": 8 }  { "quiet": 40 }  { "walk": true }  { "climb": "escape_high", "y": 4.6 }  { "mode": "street" }        all that are given must hold
     { "still_in": 5, "lights": 2 }           the same two in that minute, and how many answers are burning
     "if": "a condition"
     "wait": seconds it must go on holding */
export function makeMoments(game, fire) {
  const { bus, player, people, world, rules, content } = game, list = [], events = new Set(); let tick = 0, still = 0, quiet = 0, idle = 0;
  const place = id => { if (Array.isArray(id)) { P.x = id[0]; P.y = id[1]; P.z = id[2]; return P; } const f = people.get(id); if (f) return f.root.visible ? f.mover : null; return world.map && world.marks()[id] || null; }, P = { x: 0, y: 0, z: 0 };
  const far = (id, r) => { const q = place(id), b = player.body; return !!q && ((q.x - b.x) ** 2 + (q.z - b.z) ** 2 > r * r || Math.abs(q.y - b.y) > 2); };
  function holds(m) {
    if (m.near && (!place(m.near) || far(m.near, m.r || 3))) return false; if (m.away && !far(m.away, m.r || 4) && place(m.away)) return false; if (m.if && !rules.test(m.if)) return false; if (m.still && still < m.still) return false; if (m.quiet && quiet < m.quiet) return false; if (m.still_in && idle < m.still_in) return false; if (m.lights && lit() !== m.lights) return false;
    if (m.walk && !(player.figure && player.figure.speed > 0.6)) return false; if (m.climb && !(player.body.state === 'climb' && player.body.y > m.y)) return false; if (m.layer && game.layers.now !== m.layer) return false; if (m.mode && !game.mode.is(m.mode)) return false; return true;
  }
  const lit = () => { const M = game.minute.model; let n = 0; if (M) for (let i = 0; i < M.S.won.length; i++) if (!M.S.out.includes(M.S.won[i])) n++; return n; };
  function load(night) {
    list.length = 0; const c = content.moments && content.moments[night]; if (!c) return;
    for (const id in c.calls) { const t = content.talks[id]; list.push({ kind: 'call', id, when: (t.play || {}).when || '', m: c.calls[id], wait: c.calls[id].wait ?? (t.play || {}).wait ?? 0, t: 0, armed: !c.calls[id].ev }); }
    for (const f in content.barks || {}) for (const l of content.barks[f].lines) { const m = c.barks[l.on]; if (!m) continue; const layer = m.layer || content.barks[f].layer; list.push({ kind: 'bark', id: l.voice, line: l, when: l.when || '', m: layer && !m.layer ? { ...m, layer } : m, wait: m.wait || 0, t: 0, armed: !m.ev }); }
    for (const q of list) if (q.m.ev && !events.has(q.m.ev)) { const ev = q.m.ev; events.add(ev); bus.on(ev, (a, b) => happened(ev, a, b)); }
  }
  function happened(ev, a, b) { for (let i = 0; i < list.length; i++) { const q = list[i], m = q.m; if (m.ev !== ev || (m.arg !== undefined && String(a && a.id || a) !== m.arg) || (m.arg2 !== undefined && String(b) !== m.arg2)) continue; if (rules.test(q.when)) { q.armed = true; q.t = 0; if (q.kind === 'bark' && q.line.effects) rules.run(q.line.effects); if (!q.wait && q.kind === 'bark') { q.armed = false; if (holds(m)) fire(q); } } } }
  return {
    load, list, said() { quiet = 0; },
    fixed(dt) {
      const i = game.input; still = Math.abs(i.x) + Math.abs(i.y) < 0.1 && game.mode.is('street') ? still + dt : 0; quiet = game.mode.is('street') ? quiet + dt : 0; idle = Math.abs(i.x) + Math.abs(i.y) < 0.1 && game.mode.is('minute') ? idle + dt : 0; if (++tick % 6 || !list.length) return;
      for (let k = 0; k < list.length; k++) { const q = list[k]; if (!q.armed) continue; if (!holds(q.m) || (!q.m.ev && !rules.test(q.when))) { q.t = 0; continue; } q.t += dt * 6; if (q.t >= q.wait && fire(q) !== false) { q.t = 0; if (q.m.ev) q.armed = false; } }
    },
    reset() { still = quiet = idle = 0; list.length = 0; }
  };
}
