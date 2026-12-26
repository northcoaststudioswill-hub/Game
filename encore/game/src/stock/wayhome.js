// THE WAY HOME (Knox). When the tea is poured the whole day runs backwards: floor by floor down the great hall every broken thing rises, finds its place and closes with a seam of gold.
// play() -> Promise. Events: home:start {total, till}, home:mend {pos, type, value, n}, home:count {till, left, floor}, home:end. Any button after two seconds jumps to the end.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, TAU = Math.PI * 2;
export function createWayHome(G, S) {
  const DUR = 6.6, NEAR = 4.3, WALL = V(), H = { on: false, t: 0, play, stop: () => finish(), get length() { return DUR * 5 + 2.6; } }; let ent = null, resolve = null, plan = [], next = 0, left = 0, till = 0, total = 0, count = 0, keep = null, gold = 0;
  // one close look per storey: where the most lies broken together, from a spot with nothing in the way, at the height of a cup
  let shots = [];
  function shot(f, its) {
    const list = its.filter(i => i.floor0 === f && i.type !== 'clock_great'), y = f * 11, cells = new Map(); if (!list.length) return null; for (const i of list) { const k = Math.round(i.home.x / 3) + ',' + Math.round(i.home.z / 3); cells.set(k, (cells.get(k) || 0) + (i.D.w ? 2.5 : 1)); }
    let best = null; for (const [k] of [...cells].sort((a, b) => b[1] - a[1]).slice(0, 10)) { const [cx, cz] = k.split(',').map(v => v * 3), c = V(cx, y + 1.0, cz); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, d = V(Math.sin(a), 0, Math.cos(a)), side = V(d.z, 0, -d.x), at = c.clone().addScaledVector(d, 5.2); at.y = y + 1.9; if (!G.physics.groundAt(at.x, y + 1, at.z, 3)) continue; let ok = true; for (const s of [-1.5, 0, 1.5]) { const p = at.clone().addScaledVector(side, s), q = WALL.copy(c).setY(y + 1.6).sub(p), L = q.length(); if (G.physics.raycast(p, q.normalize(), L)) { ok = false; break; } if (S.items.some(o => !o.gone && o.floor0 === f && o.h + o.home.y > y + 1.1 && Math.hypot(o.home.x - p.x, o.home.z - p.z) < 1.1 + o.r)) { ok = false; break; } } if (!ok || S.items.some(o => { if (o.gone || o.floor0 !== f || o.D.hang || o.h + o.home.y < y + 2.1) return false; const ox = o.home.x - at.x, oz = o.home.z - at.z, al = -(ox * d.x + oz * d.z); return al > 0 && al < 4.4 && Math.abs(ox * side.x + oz * side.z) < 1.7 + al * .2; })) continue;   // nothing taller than the lens close in front of it
        let n = 0; for (const o of list) { const dx = o.home.x - at.x, dz = o.home.z - at.z, along = -(dx * d.x + dz * d.z), across = Math.abs(dx * side.x + dz * side.z); if (along > 1.5 && along < 11 && across < along * .75) n += (o.D.w ? 2.5 : 1) * (along < 7 ? 1 : .35); } if (!best || n > best.n) best = { n, at, c, d, side }; } if (best && best.n > 60) break; }
    return best; }
  function play() {
    if (H.on) return Promise.resolve(); const its = S.items.filter(i => !i.alive && !i.gone); if (its.length < 5 || !S.pieces.mesh) return Promise.resolve();
    H.on = true; H.t = 0; next = 0; count = 0; total = left = its.length; till = G.game.stats.till; gold = -1; const P = G.player; keep = { pos: P.pos.clone(), yaw: P.yaw }; P.setCine(true); away(false); S.pieces.reset(); S.litterMesh.visible = false; G.art.clearPaint?.(); G.art.mood?.('down', true);
    // each thing begins when the look sweeps over it; what stands on something waits for it; the last floor ends at the front door
    shots = [0, 1, 2, 3, 4].map(f => shot(f, its));
    plan = its.map(it => { const f = it.floor0, q = shots[f], t0 = (4 - f) * DUR, r = (it.i * .618) % 1; let at; if (q) { const dx = it.home.x - q.at.x, dz = it.home.z - q.at.z, along = -(dx * q.d.x + dz * q.d.z), across = Math.abs(dx * q.side.x + dz * q.side.z); at = along > .5 && along < 10 && across < along + 1.5 ? .1 + along / 10 * 1.9 + r * .7 : null; } at ??= NEAR - .9 + r * 1.9; return { it, at: t0 + at + (it.def.on != null ? .6 : 0) }; }).sort((a, b) => a.at - b.at);
    G.events.emit('home:start', { total, till }); ent = G.addEntity({ frame: (dt, real) => tick(Math.min(.05, real || dt)) }); return new Promise(r => { resolve = r; });
  }
  const cam = () => (G.cam.override ??= { pos: V(), look: V(), fov: 50 });
  function mended(it) { S.mend(it); left--; const v = it.D.value; count++; G.events.emit('home:mend', { pos: it.home, type: it.type, mat: it.D.mat, r: it.r, value: v, n: count }); if (it.D.w || count % 5 === 0) G.fx.burst?.('mend', V(it.home.x, it.home.y + it.h * .6, it.home.z), { scale: it.D.w ? 1.4 : .7 }); }
  function tick(dt) {
    if (!H.on) return; H.t += dt; const t = H.t, f = clamp(4 - Math.floor(t / DUR), 0, 4), P = G.player, c = cam(), u = t - (4 - f) * DUR, q = shots[f], y = f * 11, out = ss((t - DUR * 5 + .3) / 2.2);
    if (q && u < NEAR && t < DUR * 5) { const k = u / NEAR; c.pos.copy(q.at).addScaledVector(q.side, (k - .5) * 2.4).addScaledVector(q.d, -.5 * k); c.pos.y -= .25 * k; c.look.copy(q.c).addScaledVector(q.d, -1.5); c.look.y = y + .95; c.fov = 46; }
    else { const k = clamp((u - NEAR) / (DUR - NEAR), 0, 1), a = 2.4 + f * 1.3 + k * .35, sx = Math.sin(a), sz = Math.cos(a); c.pos.set(-sx * 9.5, y + 4.4 - k * .8, -sz * 6); c.look.set(sx * 15, y + .8, sz * 11); c.fov = 54; }
    if (out > 0) { c.pos.set(0, 8.5 - out * 1.5, -5 - out * 2); c.look.set(0, 2.5, 22); c.fov = 54; } P.pos.set(q ? q.c.x : 0, y, q ? q.c.z : 0); P.vel.set(0, 0, 0);
    away(false); if (gold !== f) { gold = f; S.gild?.(f); }
    while (next < plan.length && plan[next].at <= t) { const it = plan[next++].it; if (!S.pieces.gather(it, () => H.on && mended(it))) mended(it); }
    if ((H.tick = (H.tick || 0) + dt) > .08) { H.tick = 0; G.events.emit('home:count', { till: Math.round(till * left / total), left, floor: f }); }
    const I = G.input; if (t > 2 && (I.jump.pressed || I.charge.pressed || I.plant.pressed || I.pause.pressed)) return finish(); if (t >= H.length + 1.2) finish();
  }
  // nobody else is in the shop at this hour: no bull (he is at home), no dragon in the way
  const away = on => { for (const o of G.scene.children) if (/^(bull|dragon|skids|pym|daughter.*|person.*)$/.test(o.name)) o.visible = on; };
  function finish() { if (!H.on) return; H.on = false; G.removeEntity(ent); for (const i of S.items) if (!i.alive && !i.gone) S.mend(i); G.events.emit('home:count', { till: 0, left: 0, floor: 0 }); G.events.emit('home:end', {}); S.pieces.reset(); const P = G.player; P.pos.copy(keep.pos); P.setCine(false); away(true);   /* the camera stays: the last piece at the farm takes it over and gives it back */ const r = resolve; resolve = null; r?.(); }
  return H;
}
