/* MINUTE: 11:47. Owner: the puzzle designer and the engineer who builds it.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT
     minute.load(id)          content/minutes/<id>; the format is CONTRACTS.md section 9. flow does this when the map loads
     minute.win(lightId)      a person's answer becomes a light. Effect: "light otis". It can be walked into at once
     minute.look              0..1 how far the road has cleared while "attend" is held by standing water. At 1, keep holding and you are there
     minute.enter(where) / minute.leave()        the dip to black, there and back. A plain dip, never a camera roll
     minute.model             the rules (model.js): refresh putOut relight name setDown pickUp ready enter seen isOn. Pure; test it in Node
     minute.eyes(lightId | null)                 LOOK: through this witness's eyes, from l.eye toward l.look
     minute.sign()            what 'use' beside the clerk does: entered if exactly one light is out, otherwise he asks again
     minute.state()           what the player has done. Never what is true
   Acts, by input name: 'eyes' held, 'setdown', 'name', 'putout' held (progress in minute.progress), 'leave'.
   Facts:   light:otis (won and lit), out:otis, named:figure=person, put:mark=card, entered:friday
   Effects: "light otis", "minute in", "minute out"
   Sets flag stub_been. Emits minute.won(id), minute.look(0..1), minute.in, minute.out, minute.light(id, on), minute.named(figure, person), minute.put(card, mark), minute.entered(id)
   Saves: everything the player did to it, for each minute.
   Draws only in the "minute" group. Drops, lights and materials come from render.
   TODAY: drops hang, won lights are cones, the nearest light can be put out and lit again, the figure in front can be named "Otis" or not,
   the first card can be set down, and 'use' beside Mr. Tally enters it. The staging, the list of names, the choice of card, the read-back and the sounds are still to come. */
import { makeMinute } from './model.js';
const HOLD_LOOK = 1.1, HOLD_IN = 0.55, HOLD_OUT = 0.9;
export function install(game) {
  const { input, layers, render, world, people, player, cam, bus, content } = game; let M = null, all = {}, drops = null, over = 0, back = null, eyes = null, busy = false;
  const N = {
    model: null, look: 0, progress: 0, near: null,
    load(id) { const def = content.minutes[id]; if (!def) throw new Error('no minute ' + id); def.id = id; for (const p in def.poses || {}) people.addPose(p, def.poses[p]); N.model = M = all[id] ||= makeMinute(game, def); },
    win(id) { if (M) M.win(id); }, state: () => M ? { id: M.def.id, look: Math.round(N.look * 100) / 100, near: N.near, ...M.save() } : null,
    enter() { if (busy || layers.now === 'minute') return; busy = true; back = null; input.done('attend'); game.flow.dip(() => { stage(); layers.set('minute'); game.mode.push('minute'); cam.use('minute'); N.look = 0; render.look.calm = 0; render.look.mirrorLayer = null; game.worldScale = 0; if (M && game.store.decl.stub_been) game.store.set('stub_been', true); busy = false; bus.emit('minute.in'); }, 0.18, 0.5); },
    leave() { if (busy || layers.now !== 'minute') return; busy = true; N.eyes(null); game.flow.dip(() => { strike(); layers.set('tonight'); game.mode.pop('minute'); cam.use('street'); game.worldScale = 1; busy = false; bus.emit('minute.out'); }, 0.18, 0.5); },
    eyes(id) { if (id === eyes) return; eyes = id; if (id) { const l = M.light(id); cam.shot({ at: l.eye, look: l.look, fov: l.cone || 40 }, 0.35); player.hold('eyes'); } else { cam.use('minute', 0.35); player.release('eyes'); } },
    /* the clerk writes it down. If nothing has been put out yet he asks again */
    sign() { const asks = M.def.the_clerk_asks; if (!M.ready()) { if (!M.S.entered && asks) game.ui.note(asks, 5); return; } M.enter(); },
    /* used by flow when a checkpoint or a save starts inside the minute */
    begin() { stage(); game.mode.push('minute'); cam.use('minute'); game.worldScale = 0; },
    fixed(dt) {
      if (layers.now === 'tonight') {
        const b = player.body, wet = game.mode.is('street') && M && !busy && (world.wet(b.x, b.z) > 0.05 || world.wet(b.x + Math.sin(b.yaw) * 0.8, b.z + Math.cos(b.yaw) * 0.8) > 0.05) && b.y < 0.1, on = wet && input.held('attend');
        const was = N.look; N.look = on ? Math.min(1, N.look + dt / HOLD_LOOK) : Math.max(0, N.look - dt / 0.5); over = N.look >= 1 && on ? over + dt : 0; if (N.look !== was) { const k = N.look * N.look * (3 - 2 * N.look); game.worldScale = 1 - k; render.look.calm = k; if (N.look > 0.35 && !drops) stage(); render.look.mirrorLayer = N.look > 0.35 ? 'minute' : null; bus.emit('minute.look', N.look); if (!N.look && drops) strike(); } if (over > HOLD_IN) N.enter(); return;
      }
      if (layers.now !== 'minute' || busy || !game.mode.is('minute')) return; const b = player.body, L = M.all; let best = null, bd = 3.2;
      for (let i = 0; i < L.length; i++) { const l = L[i]; if (!M.S.won.includes(l.id)) continue; const d = Math.hypot(l.eye[0] - b.x, l.eye[2] - b.z), d2 = Math.hypot(l.look[0] - b.x, l.look[2] - b.z), q = Math.min(d, d2); if (q < bd) { bd = q; best = l.id; } } N.near = best;
      N.eyes(best && input.held('eyes') ? best : null); if (eyes) return; N.progress = best ? input.hold('putout', HOLD_OUT) : 0; if (N.progress >= 1) { input.done('putout'); if (!M.putOut(best)) M.relight(best); }
      if (input.take('setdown') && M.def.marks) { const c = game.store.cards()[0], m = M.def.marks[0]; if (c && !M.pickUp(m.id)) M.setDown(c, m.id); } if (input.take('name') && !game.act.use()) { const f = M.def.figures.find(q => q.nameable && M.seen(q.id) && Math.hypot(q.at[0] - b.x, q.at[2] - b.z) < 2.2); if (f) M.name(f.id, M.S.named[f.id] ? null : 'otis'); } if (input.take('leave')) N.leave();
    },
    reset() { strike(); all = {}; N.model = M = null; N.look = 0; N.near = null; N.progress = 0; over = 0; eyes = null; busy = false; }
  };
  /* people and lights of that minute. Only what a lit answer shows is there at all */
  function stage() {
    if (drops || !M) return; M.refresh(); drops = render.fx('drops'); layers.groups.minute.add(drops); for (const l of M.lights()) { render.addLamp({ id: 'w:' + l.id, layer: 'minute', at: l.eye, aim: l.look, angle: (l.cone || 40) / 2, color: l.color || '#eef2ff', power: l.power || 60, range: l.reach || 14 }); } for (const f of M.def.figures) if (f.cast) { const g = people.make(f.cast, 'minute', [...f.at, (f.yaw || 0) * Math.PI / 180], 'm:' + f.id); g.pose(f.pose_wanted && people.hasPose(f.pose_wanted) ? f.pose_wanted : f.pose || 'still'); if (f.hands) g.hands(f.hands); g.live(2); g.freeze(true); }
    const c = M.def.clerk || (world.marks().shelter ? 'shelter' : null); if (c) { const g = people.make('tally', 'minute', c, 'm:clerk'), id = 'clerk'; g.pose('sit'); g.hands('work'); game.act.add({ id, at: () => g.mover, r: 2, layer: 'minute', mode: 'minute', label: 'Mr. Tally', verb: 'Sign', run: N.sign }); } dress();
  }
  function dress() { if (!M || !drops) return; for (const l of M.lights()) render.setLamp('w:' + l.id, M.isOn(l.id) ? 1 : 0); for (const f of M.def.figures) { const g = people.get('m:' + f.id); if (g) g.root.visible = M.seen(f.id); } }
  function strike() { if (!drops) return; drops.geometry.dispose(); drops.removeFromParent(); drops = null; render.clearLamps('minute'); people.clear('minute'); game.act.remove('clerk'); }
  bus.on('store.flag', () => { if (M && M.refresh() && drops) { strike(); stage(); } });
  bus.on('minute.light', dress); bus.on('minute.won', () => { if (drops) { strike(); stage(); } });
  const R = game.rules, on = f => arg => { const [a, b] = arg.split('='); return !!M && f(a, b); }; R.fact('light', on(a => M.isOn(a)), 'lights'); R.fact('out', on(a => M.S.out.includes(a)), 'lights'); R.fact('named', on((a, b) => b ? M.S.named[a] === b : !!M.S.named[a])); R.fact('put', on((a, b) => b ? M.S.put[a] === b : !!M.S.put[a])); R.fact('entered', a => !!all[a] && all[a].S.entered, 'minutes');
  R.effect('light', ['lights'], id => N.win(id)); R.effect('minute', ['?'], w => w === 'in' ? N.enter() : N.leave());
  game.saves.part('minute', { save: () => ({ now: M && M.def.id, all: Object.fromEntries(Object.entries(all).map(([k, m]) => [k, m.save()])) }), load(o) { for (const k in o.all) { N.load(k); M.load(o.all[k]); } if (o.now) N.load(o.now); }, reset() { N.reset(); } });
  return N;
}
