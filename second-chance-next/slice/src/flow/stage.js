/* FLOW: who is on the street, as data, and nobody is ever seen to appear or to vanish.
   staging/<id>.json { "night": "friday", "map", "people": [{ cast, id, at: mark | [x,y,z,yaw], yaw, pose, hands, when, label, verb, talk, unless, r, block, enter: [], leave: [], exit: mark | [x,y,z] }] }
   Several entries may share an id (Iggy on the roof, Iggy in the doorway): the first whose "when" holds is where he is. He changes place only while no eye is on either.
   Effects: "send id 'mark mark' speed" walks somebody along a path; he is gone at the end of it, or once he cannot be seen, whichever is first.   "follow id 0/1": that person keeps up with Dez, ladders and all. */
import { turnTo } from '../core/game.js';
export function makeStage(game) {
  const { world, people, player, rules, act, cam, bus } = game; let list = [], sent = [], tick = 0; const ids = [];
  const spot = a => { if (typeof a === 'string') return world.mark(a); return { x: a[0], y: a[1], z: a[2], yaw: (a[3] || 0) * Math.PI / 180 }; };
  /* could the player be looking at this? In front of the lens, near enough, and nothing in the way */
  function eyed(x, y, z) { const v = cam.view, dx = x - v.x, dy = y + 1 - v.y, dz = z - v.z, d = Math.hypot(dx, dy, dz); if (game.render.look.fade > 0.98) return false; if (d < 2.5) return true; if (d > 60) return false; const fx = v.tx - v.x, fy = v.ty - v.y, fz = v.tz - v.z, f = Math.hypot(fx, fy, fz) || 1; if ((dx * fx + dy * fy + dz * fz) / (d * f) < 0.52) return false; return world.sees(v.x, v.y, v.z, x, y + 1.5, z) || world.sees(v.x, v.y, v.z, x, y + 0.7, z); }
  const seen = f => eyed(f.mover.x, f.mover.y, f.mover.z);
  const want = id => { for (let i = 0; i < list.length; i++) if (list[i].id === id && rules.test(list[i].when)) return list[i]; return null; };
  function put(p) {
    const f = people.make(p.cast, 'tonight', typeof p.at === 'string' ? p.at : [p.at[0], p.at[1], p.at[2], (p.at[3] || 0) * Math.PI / 180], p.id); f.entry = p; if (p.yaw !== undefined) f.place(f.mover.x, f.mover.y, f.mover.z, p.yaw * Math.PI / 180); if (p.pose) f.pose(p.pose); f.rest = p.hands || 'none'; f.hands(f.rest); rules.run(p.enter);
    if (p.talk) act.add({ id: 'talk:' + p.id, at: () => f.mover, r: p.r || 2, weight: p.weight ?? -0.5, /* a person before a thing, if you are looking at him at all */ label: p.label, verb: p.verb || 'Talk', when: (p.unless ? '!' + p.unless + ' ' : '') + (p.ask || ''), effects: [`talk ${p.talk} ${p.id}`] }); return f;
  }
  function away(id) { const f = people.get(id); if (f && f.entry) rules.run(f.entry.leave); act.remove('talk:' + id); people.remove(id); }
  const S = {
    /* everybody where they belong, at once: nobody is looking (a checkpoint, a save) */
    set(night) { list = []; ids.length = 0; sent = []; for (const s of Object.values(game.content.staging || {})) if (world.map && s.map === world.map.id && (s.night || null) === (night || null)) { for (const t of s.things || []) act.add({ ...t }); for (const z of s.zones || []) act.zone({ ...z }); for (const p of s.people || []) list.push({ ...p, id: p.id || p.cast }); } for (const p of list) if (!ids.includes(p.id)) ids.push(p.id); for (const id of ids) { const p = want(id); if (p) put(p); } },
    /* somebody no scene needs any more: gone when nobody is looking */
    leave(id) { const f = people.get(id); if (!f) return; f.entry = LEFT; if (!ids.includes(id)) ids.push(id); },
    eyed, seen, put, away, spot,
    /* walk somebody who is not part of any scene: the other side, going about its business */
    send(id, path, speed = 1.2, o = {}) { let f = people.get(id); const pts = path.map(spot); if (!f) { f = people.make(o.cast || id, 'tonight', [pts[0].x, pts[0].y, pts[0].z, 0], id); pts.shift(); f.mover.yaw = pts.length ? Math.atan2(pts[0].x - f.mover.x, pts[0].z - f.mover.z) : 0; f.mover.pyaw = f.mover.yaw; } f.hands('none'); sent = sent.filter(q => q.id !== id); sent.push({ id, f, pts, speed, keep: !!o.keep, done: o.done || null, t: 0 }); return f; },
    sending: id => sent.some(q => q.id === id),
    fixed(dt, w) {
      if (F) keepUp(w);
      for (let i = sent.length - 1; i >= 0; i--) {
        const q = sent[i], b = q.f.mover, p = q.pts[0]; q.t += w; if (people.get(q.id) !== q.f) { sent.splice(i, 1); continue; }
        if (p) { const dx = p.x - b.x, dz = p.z - b.z, d = Math.sqrt(dx * dx + dz * dz), s = q.speed * w; if (d <= s + 0.02) { b.x = p.x; b.z = p.z; q.pts.shift(); } else { b.x += dx / d * s; b.z += dz / d * s; b.yaw += turnTo(b.yaw, Math.atan2(dx, dz)) * Math.min(1, w * 6); } b.y = world.ground(b.x, b.z, b.y + 0.2); if (b.y < -100) b.y = 0; q.f.speed = q.speed; q.f.pose(q.speed > 3 ? 'run' : 'walk'); }
        if (!q.pts.length || (!q.keep && q.t > 2.5 && !seen(q.f))) { q.f.speed = 0; sent.splice(i, 1); if (q.keep) q.f.pose('idle'); else away(q.id); if (q.done) q.done(q.f); }
      }
      /* bodies are in the way: he fills the doorway and does not move out of it */
      const b = player.body; if (game.mode.is('street')) for (let i = 0; i < ids.length; i++) { const f = people.get(ids[i]); if (!f || !f.entry || f.entry.block === 0) continue; const m = f.mover, r = f.entry.block || 0.52, dx = b.x - m.x, dz = b.z - m.z, d = Math.sqrt(dx * dx + dz * dz); if (d < r && Math.abs(m.y - b.y) < 1.4) world.move(b, (d ? dx / d : 1) * (r - d), (d ? dz / d : 0) * (r - d)); }
      if (++tick % 12 || game.talk.now || game.flow.staging) return;
      for (let i = 0; i < ids.length; i++) {
        const id = ids[i], f = people.get(id), p = want(id); if (S.sending(id) || F && F.id === id || f && !f.entry) continue; if (f ? f.entry === p : !p) continue;
        if (f && f.entry.exit && !p) { const e = f.entry; act.remove('talk:' + id); S.send(id, [].concat(typeof e.exit === 'string' || typeof e.exit[0] === 'number' ? [e.exit] : e.exit), 1.5, { keep: true, done: () => away(id) }); continue; }
        if (f && !seen(f) || !f) { const k = p && spot(p.at); if (p && eyed(k.x, k.y, k.z)) continue; if (f) away(id); if (p) put(p); }
      }
    },
    follow(id, on) { if (!on) { if (F) { F.f.entry = LEFT; F = null; } return; } const y = player.body.yaw, f = people.get(id) || people.make(id, 'tonight', [player.body.x - Math.sin(y) * 1.3, player.body.y, player.body.z - Math.cos(y) * 1.3, y], id); if (f) { F = { id, f }; f.entry = null; act.remove('talk:' + id); n = 0; head = 0; mark(player.body, true); f.hands('umbrella'); f.rest = 'umbrella'; } },
    get follower() { return F ? F.f : null; },
    reset() { list = []; ids.length = 0; sent = []; F = null; n = 0; }
  };
  const LEFT = { id: '', when: '', block: 0 };       // he is where he was left, and goes home when nobody is looking
  /* ---------- somebody who keeps up. He goes exactly where Dez went, a little behind, ladders and all, so there is nowhere he can get stuck */
  const N = 240, X = new Float32Array(N), Y = new Float32Array(N), Z = new Float32Array(N), C = new Uint8Array(N); let F = null, n = 0, head = 0, side = 0;
  function mark(b, force) { const i = (head - 1 + N) % N; if (!force && n && Math.hypot(b.x - X[i], b.y - Y[i], b.z - Z[i]) < 0.22) return; X[head] = b.x; Y[head] = b.y; Z[head] = b.z; C[head] = b.state === 'climb' ? 1 : 0; head = (head + 1) % N; n = Math.min(N, n + 1); }
  function keepUp(w) {
    const f = F.f, b = f.mover, p = player.body; if (people.get(F.id) !== f) { F = null; return; } if (game.mode.is('talk')) return; mark(p, false); const gap = Math.hypot(p.x - b.x, p.z - b.z) + Math.abs(p.y - b.y);
    if (n < 2) return; const i = (head - n + N) % N; let dx = X[i] - b.x, dy = Y[i] - b.y, dz = Z[i] - b.z, d = Math.sqrt(dx * dx + dz * dz), all = Math.sqrt(d * d + dy * dy);
    const up = C[i] === 1 || Math.abs(dy) > 0.5, v = up ? 1.5 : Math.min(5.2, Math.max(0, (gap - 1.25) * 2.6)); if (v < 0.25) { f.speed = 0; f.pose('idle'); f.lookAt(player.figure); b.yaw += turnTo(b.yaw, Math.atan2(p.x - b.x, p.z - b.z)) * Math.min(1, w * 4); return; }
    const s = v * w; if (all <= s + 0.03) { b.x = X[i]; b.y = Y[i]; b.z = Z[i]; n--; } else { b.x += dx / all * s; b.y += dy / all * s; b.z += dz / all * s; } if (d > 0.05) b.yaw += turnTo(b.yaw, Math.atan2(dx, dz)) * Math.min(1, w * 8); f.speed = up ? 0.8 : v; f.pose(up ? 'climb' : v > 3 ? 'run' : 'walk');
  }
  rules.effect('send', ['?', '?', '?'], (id, path, v) => S.send(id, path.split(' ').map(q => { if (!q.includes(',')) return q; const n = q.split(',').map(Number); return n.length === 2 ? [n[0], 0, n[1]] : n; /* x,z is a place on the ground */ }), +(v || 1.2))); rules.fact('following', id => !!F && F.id === id); rules.effect('follow', ['?', '?'], (id, on) => S.follow(id, on !== '0'));
  return S;
}
