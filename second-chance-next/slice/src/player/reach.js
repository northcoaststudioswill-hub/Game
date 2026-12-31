/* PLAYER: which thing do you mean? core/act.js asks for the best thing in reach; this decides it, because things stand close together: Otis, his
   door, a glass in the gutter, a ladder. What counts: how near, which way he faces, and above all which way you are looking; a wall between
   rules a thing out; what was chosen a moment ago stays chosen unless another is clearly better, so the words never flicker; and a press that
   lands just as the words change gets what was written there when the thumb began to move. */
const STICK = 0.32, LATE = 0.13;
export function makeReach(game, P, C) {
  const { act, world, rules, data, bus } = game, b = P.body, real = []; let was = null, since = 9, now = null; const dt = 1 / 60;
  const wall = (x, y, z) => { const dx = x - b.x, dy = y - (b.y + 1.5), dz = z - b.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz); return d > 0.6 && world.ray(b.x, b.y + 1.5, b.z, dx / d, dy / d, dz / d, d, true) < d - 0.55; };
  const R = {
    /* lower is better; 1e9: not that one */
    score(t) {
      if ((t.layer || 'tonight') !== game.layers.now || (t.mode || 'street') !== game.mode.now || (!t.label && !t.verb)) return 1e9; const q = act.pos(t); if (!q || Math.abs(q.y - b.y) > 1.6) return 1e9; const dx = q.x - b.x, dz = q.z - b.z, d = Math.sqrt(dx * dx + dz * dz), r = R.reach(t); if (!(d <= r) || !rules.test(t.when)) return 1e9;
      let face = 1, eye = 1; if (d > 0.45) { face = (dx * Math.sin(b.yaw) + dz * Math.cos(b.yaw)) / d; eye = (dx * Math.sin(P.view.yaw) + dz * Math.cos(P.view.yaw)) / d; if (face < -0.5 && eye < -0.5 && d > 1.2) return 1e9; } if (wall(q.x, q.y + 1.3, q.z) && wall(q.x, q.y + 0.35, q.z)) return 1e9;
      return d - 0.55 * face - 0.7 * eye + (t.weight || 0) - (t === now ? STICK : 0);
    },
    reach: t => t.r, now: () => now,
    use() { const t = since < LATE && was && was !== act.best && R.score(was) < 1e8 ? was : act.best; if (!t) return false; if (t === act.best) return act.use(); bus.emit('act.use', t.id); if (t.run) t.run(t); else rules.run(t.effects); return true; }
  };
  /* core does the choosing for places that notice you, and tells the interface; it is shown only the one thing we mean. (Asked for: act.choose) */
  const inner = act.fixed; act.fixed = step => {
    const L = act.things(); let best = null, bs = 1e8; for (let i = 0; i < L.length; i++) { const v = P.figure ? R.score(L[i]) : 1e9; if (v < bs) { bs = v; best = L[i]; } } since += dt; if (best !== now) { was = now; now = best; since = 0; }
    for (let i = 0; i < L.length; i++) { real[i] = L[i].r; if (L[i] !== best) L[i].r = -1; } inner(step); for (let i = 0; i < L.length; i++) L[i].r = real[i];
  };
  /* a ladder is a thing in reach like any other, from the bottom and from the top */
  bus.on('world.loaded', () => { was = now = null; for (const l of world.ladders) for (const end of ['low', 'top']) { const y = (l.yaw || 0) * Math.PI / 180, o = end === 'low' ? 0.35 : -0.35, at = { x: l.at[0] + Math.sin(y) * o, y: end === 'low' ? l.at[1] : l.top, z: l.at[2] + Math.cos(y) * o }; act.add({ id: `ladder:${l.id}:${end}`, at: () => world.ladderDown(l.id) && b.state === 'walk' ? at : null, r: 1.15, weight: 0.1, label: data.line('ladder'), verb: data.line(end === 'low' ? 'climb_up' : 'climb_down'), run: () => C.mount(l, false) }); } });
  return R;
}
