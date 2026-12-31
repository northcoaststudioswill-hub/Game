// node tools/test-fight.mjs [level] [trials]   Mashing versus reading, on the real encounters, through real inputs. (Knox)
// Target (Leader #150): mashing takes 20 to 30 s and 3 to 6 hits (none in mesas), reading can finish unhurt.
// masher: runs at the nearest foe and presses throw on a fixed beat. reader: keeps its distance, waits for an open shell, reacts after a human delay, sidesteps.
import { openGame } from './lib.mjs';
const only = process.argv[2], levels = only && only !== 'all' ? [only] : ['mesas', 'wrecks', 'deep', 'cathedral']; const rows = [];
for (const level of levels) {
  const g = await openGame({ level }); await g.run(.3);
  const res = await g.eval(() => { const P = G.player, out = []; let hurts = 0, falls = 0; G.events.on('player:hurt', e => { e.fall ? falls++ : hurts++; P.health = 4; });
    const V = (x, y, z) => new G.THREE.Vector3(x, y, z), flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
    const fight = (def, kind, k) => {
      for (const e of [...G.entities]) if (e.ctl?.K || e.encounter || e.shot || e.shock) G.removeEntity(e); G.combat.tokens = 0; hurts = falls = 0;
      const c = def.pos.isVector3 ? def.pos : V(...def.pos), gy = G.physics.groundAt(c.x, c.y + 4, c.z, 20)?.point.y ?? c.y; P.teleport(V(c.x, gy + .1, c.z), 0); P.health = 4; G.cam.snap(); G.test.run(.3);
      let clear = false, perf = 0; const id = 'T' + Math.random(), o1 = G.events.on('encounter:clear', e => { if (e.id === id) clear = true; }), o2 = G.events.on('enemy:die', e => perf += e.perfect ? 1 : 0); const ent = G.spawn({ ...def, id, reward: null, onClear: null, gate: null }); let t = 0, seen = new Map(), dir = 1, press = 0;
      while (!clear && t < 60) { t += 1 / 60; const foes = [...G.combat.enemies].filter(e => !e.dead && e.state !== 'fly' && flat(e.pos, c) < 40).sort((a, b) => flat(a.pos, P.pos) - flat(b.pos, P.pos)), f = foes[0], o = { world: { x: 0, z: 0 }, throw: false, jump: false }; const go = (x, z) => { const L = Math.hypot(x, z) || 1; o.world = { x: x / L, z: z / L }; };
        if (f && kind === 'mash') { go(f.pos.x - P.pos.x, f.pos.z - P.pos.z); o.throw = (t % k) < 1 / 30; }
        if (f && kind === 'read') {
          for (const e of foes) { if (e.isOpen()) { if (!seen.has(e)) seen.set(e, t); } else seen.delete(e); }
          const open = foes.find(e => seen.has(e) && t - seen.get(e) + .17 >= k && P.pos.distanceTo(e.target.pos) < 10.6 && (e.state === 'stun' ? e.time < 1.6 : e.tellLeft() > .02));
          const shot = [...G.entities].find(e => e.shot && e.target.active && e.object.position.distanceTo(P.pos) < 6), hot = foes.find(e => e.state === 'attack' && flat(e.pos, P.pos) < (e.type === 'charger' ? 9 : 4.5)), wait = [...foes].sort((a, b) => (b.state === 'tell') - (a.state === 'tell'))[0], d = flat(wait.pos, P.pos), ax = P.pos.x - wait.pos.x, az = P.pos.z - wait.pos.z;
          if (open) { go(open.pos.x - P.pos.x, open.pos.z - P.pos.z); if (P.aimTarget === open.target && t > press) { o.throw = true; if (G.input.throw.down) o.throw = false; } }
          else if (shot && P.aimTarget === shot.target) { go(shot.object.position.x - P.pos.x, shot.object.position.z - P.pos.z); o.throw = !G.input.throw.down; }
          else if (hot || shot) { const h = hot ? hot.pos : shot.object.position, x = P.pos.x - h.x, z = P.pos.z - h.z; go(x * .35 - z * dir, z * .35 + x * dir); o.jump = flat(h, P.pos) < 4.5; }
          else { const want = wait.K.reach * (wait.type === 'puffer' ? .85 : wait.type === 'snapper' ? .85 : .6), back = d < want * .55 ? 1 : d > want ? -1 : 0, cx = c.x - P.pos.x, cz = c.z - P.pos.z, cd = Math.hypot(cx, cz), pull = cd > (def.radius || 12) * .75 ? 1.6 : 0; if (back || pull) go(ax / (d || 1) * back + cx / (cd || 1) * pull - az / (d || 1) * .5 * dir, az / (d || 1) * back + cz / (cd || 1) * pull + ax / (d || 1) * .5 * dir); if (Math.random() < .004) dir = -dir; }
        }
        G.test.run(1 / 60, o); if (G.game.state === 'dead') G.test.run(1.3); }
      o1(); o2(); const left = clear ? '' : [...G.combat.enemies].filter(e => !e.dead).map(e => e.type + ' ' + e.state + ' d' + flat(e.pos, P.pos).toFixed(0) + ' dy' + (e.pos.y - P.pos.y).toFixed(1)).join('; '); G.removeEntity(ent); return { left, t: +t.toFixed(1), hurts, falls, perf, clear };
    };
    for (const def of G.game.level.entities.filter(e => e.type === 'encounter')) for (const [kind, ks] of [['mash', [.17, .23, .31, .4]], ['read', [.2, .25, .3, .25]], ['mash', [1, 1.2]]]) out.push([def.id, kind, ks.map(k => fight(def, kind, k))]); return out; });
  for (const [id, kind, r] of res) { const m = k => r.reduce((s, x) => s + x[k], 0) / r.length; rows.push([level + '/' + id, kind, m('t'), m('hurts'), r.filter(x => !x.hurts && x.clear).length]); console.log(`${level}/${id}`.padEnd(18), r.length === 2 ? 'slow' : kind, 'mean', m('t').toFixed(1).padStart(5), 's  hits', m('hurts').toFixed(1), ' unhurt', r.filter(x => !x.hurts && x.clear).length + '/' + r.length, ' | ' + r.map(x => `${x.t}s ${x.hurts}h ${x.perf}p${x.falls ? ' ' + x.falls + 'fall' : ''}${x.clear ? '' : ' NOT CLEARED [' + x.left + ']'}`).join(', ')); }
  const er = await g.eval(() => G.errors.slice(0, 3)); if (er.length) console.log(er); await g.close();
}
for (const id of [...new Set(rows.map(r => r[0]))]) { const a = rows.find(r => r[0] === id && r[1] === 'mash'), b = rows.find(r => r[0] === id && r[1] === 'read'); console.log(id.padEnd(18), 'mash/read time', (a[2] / b[2]).toFixed(1) + 'x', ' mash hits', a[3].toFixed(1), ' read unhurt', b[4] + '/4', a[2] / b[2] >= 2 && a[2] <= 32 && (id.startsWith('mesas') ? a[3] === 0 : a[3] >= 2 && a[3] <= 7) && b[4] >= 1 ? 'PASS' : 'FAIL'); }
