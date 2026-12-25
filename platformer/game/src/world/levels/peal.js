// The Peal (Juno): an endless climb up the great mooring chain, from the seabed through the sky and on. Bonus place, opens after the credits.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createRoute, BANDS, HANG, bandOf } from '../peal-gen.js';
export const seed = 23;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), PER = 9.2, SEA = 250, AHEAD = 42, SKY = ['cathedral', 'mesas', 'wrecks', 'hermit', 'wrecks'];   // the light changes every 50 m
export default function (K, G) {
  K.terrain({ x0: -70, x1: 70, z0: -70, z1: 70, step: 2.5, tile: 70, h: (x, z) => { const r = Math.hypot(x, z); return -.6 + 1.4 * K.n3(x * .04, 2, z * .04) * Math.min(1, r / 14) + Math.max(0, r - 26) * .22 + Math.max(0, r - 44) * .5; } });
  G.spawners.peal = def => makePeal(G, def); K.entity({ type: 'peal', pos: [0, 0, 0] });
  return { name: 'The Peal', spawn: { pos: [9, .6, 0], yaw: Math.PI / 2 }, killY: -80, mood: 'cathedral', seaY: SEA, endless: true };
}
const strip = g => { const o = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(o.attributes)) if (k !== 'position' && k !== 'normal') o.deleteAttribute(k); return o; };
let chainGeo = null; const plates = {};
function link() {                                              // one period of the chain: two links, the second turned a quarter
  if (chainGeo) return chainGeo; const l = [0, 1].map(i => { const g = new THREE.TorusGeometry(1.35, .42, 8, 18); g.scale(1, 1.95, 1); if (i) g.rotateY(Math.PI / 2); g.translate(0, PER / 4 + i * PER / 2, 0); return strip(g); }); chainGeo = mergeGeometries(l); chainGeo.computeVertexNormals(); return chainGeo;
}
function plateGeo(r, v) {                                      // rounded coral shelf, top at y=0
  const key = r.toFixed(2) + v; if (plates[key]) return plates[key]; const g = new THREE.LatheGeometry([[0, 0], [.55, .015], [.9, 0], [1, -.09], [.97, -.24], [.72, -.42], [.34, -.62], [0, -.72]].map(p => new THREE.Vector2(p[0] * r, p[1] * Math.min(1.7, r))).reverse(), 26), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .06 * Math.sin(a * 3 + v * 2) + .035 * Math.sin(a * 7 + v); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return plates[key] = strip(g.toNonIndexed());
}
function makePeal(G, def) {
  const q = +G.params.get('seed'), seedNow = q || Math.floor(Math.random() * 1e9), route = createRoute(seedNow), root = new THREE.Group(), live = new Map(), chain = new Map(), N = 90, off = [];
  const pg = G.chars.pearl(), pearls = new THREE.InstancedMesh(pg.geometry, pg.material, N), pool = Array.from({ length: N }, () => ({ on: false, p: V(), fly: 0 })), m4 = new THREE.Matrix4(), hide = new THREE.Matrix4().makeScale(0, 0, 0), a = V(), look = V(); pearls.frustumCulled = false; root.add(pearls);
  let cur = 0, water = -14, speed = 0, wait = 0, cool = 0, band = 0, t = 0, grace = 0, dead = 0, got = 0, started = false, pi = 0; const best = G.save.data.peal || { height: 0, chain: 0 };
  const S = G.peal = {
    active: true, over: false, seed: seedNow, height: 0, best: best.height, bestChain: best.chain, route, get water() { return Math.max(0, G.player.pos.y - water); }, get waterY() { return water; }, look, get cur() { return cur; }, get next() { return route.nodes[cur + 1]; }, get band() { return band; },
    posOf(n) { return live.get(n.i)?.at || n; },
  };
  // A coral branch from the chain, thick at the root and thin at the tip, bowing under a shelf or arching over a gong.
  function arm(n, y0, lift) {
    const r = Math.hypot(n.x, n.z), ux = n.x / r, uz = n.z / r, side = (n.i % 2 ? 1 : -1) * 1.1, at = (k, y, w) => V(ux * r * k - uz * side * w, y, uz * r * k + ux * side * w), over = lift < 0, c = new THREE.CatmullRomCurve3([at(.12, y0 - Math.abs(lift) * (over ? 1.5 : 1.1), 0), at(.4, y0 - lift * (over ? .2 : 1), 1), at(.75, y0 - lift * (over ? 1 : .55), .8), at(.95, y0 - lift * (over ? .75 : .15), .1), at(1, y0, 0)]), g = new THREE.TubeGeometry(c, 18, 1, 7), p = g.attributes.position, q = V();
    for (let i = 0; i <= 18; i++) { c.getPointAt(i / 18, q); const w = .27 * (1 - i / 18) ** 1.3 + .09 + .03 * Math.sin(i * 2.1); for (let j = 0; j < 8; j++) { const k = i * 8 + j; p.setXYZ(k, q.x + (p.getX(k) - q.x) * w, q.y + (p.getY(k) - q.y) * w, q.z + (p.getZ(k) - q.z) * w); } }
    const m = new THREE.Mesh(g, G.art.material(n.i % 3 ? 'coral_b' : 'coral_a')); m.castShadow = true; return m;
  }
  function solid(piece, geo, mat, pos) { const o = new THREE.Group(), m = new THREE.Mesh(geo, G.art.material(mat)); m.castShadow = m.receiveShadow = true; Object.assign(m.userData, { surface: 'coral', oneWay: true, camIgnore: true }); o.add(m); o.position.copy(pos); root.add(o); o.updateMatrixWorld(true); piece.obj.push(o); piece.mover = G.physics.addMover({ object: o, colliders: [m], oneWay: true }); return o; }
  function build(n) {
    const P = { n, obj: [], geo: [], ents: [], at: V(n.x, n.y, n.z) }, add = (type, o = {}) => { const e = G.spawn({ type, pos: P.at.clone(), ...o }); if (e) P.ents.push(e); return e; }; live.set(n.i, P); const yaw = Math.atan2(n.x, n.z);
    const mk = (y0, lift) => { const m = arm(n, y0, lift); root.add(m); P.obj.push(m); P.geo.push(m.geometry); };
    if (n.type === 'gong') { add('gong', { yaw: yaw + Math.PI / 2 }); mk(n.y + 1.75, -1.6); }
    else if (n.type === 'drifter') add('drifter', { respawn: 2.5, leash: 0.01 });
    else if (n.type === 'crumble') add('crumble', { r: n.r, hold: .85, back: 3 });
    else if (n.type === 'slider') { const o = solid(P, plateGeo(n.r, 1), 'wood', P.at), tx = -n.z / Math.hypot(n.x, n.z), tz = n.x / Math.hypot(n.x, n.z); P.step = () => { const s = Math.sin(t * 1.35 + n.ph) * n.slide; P.at.set(n.x + tx * s, n.y, n.z + tz * s); o.position.copy(P.at); o.updateMatrixWorld(true); }; P.step(); }
    else { solid(P, plateGeo(n.r, n.i % 4), n.type === 'rest' ? 'coral_c' : n.i % 2 ? 'coral_a' : 'coral_b', P.at); mk(n.y - .45, 1.7); if (n.type === 'vent') add('vent', { radius: 1.35, height: 10.7 }); if (n.type === 'spring') add('spring', { r: 1.1, power: 20.5 }); }
    const p = route.nodes[n.i - 1]; if (p) for (let k = 1; k <= 3; k++) { const u = k / 4, it = pool[pi++ % N]; it.on = true; it.fly = 0; it.p.set(p.x + (n.x - p.x) * u, p.y + (n.y - p.y) * u + 3.2 * u * (1 - u) + (HANG[n.type] ? .2 : 1), p.z + (n.z - p.z) * u); }
  }
  function drop(i) { const P = live.get(i); if (!P) return; for (const o of P.obj) root.remove(o); for (const g of P.geo) g.dispose(); for (const e of P.ents) G.removeEntity(e); if (P.mover) G.physics.removeMover(P.mover); live.delete(i); }
  function links(y) { const lo = Math.floor((water - 12) / PER), hi = Math.ceil((y + AHEAD + 30) / PER); for (let i = Math.max(-1, lo); i <= hi; i++) if (!chain.has(i)) { const o = new THREE.Group(), m = new THREE.Mesh(link(), G.art.material('metal_rust')); m.castShadow = m.receiveShadow = true; m.userData.surface = 'metal'; o.add(m); o.position.y = i * PER; root.add(o); o.updateMatrixWorld(true); chain.set(i, { o, mv: G.physics.addMover({ object: o, colliders: [m] }) }); } for (const [i, c] of chain) if (i < lo) { root.remove(c.o); G.physics.removeMover(c.mv); chain.delete(i); } }
  function grow() { route.upTo(G.player.pos.y + AHEAD); const top = G.player.pos.y + AHEAD + 6; let k = 0; for (let i = Math.max(0, cur - 14); i < route.nodes.length; i++) { const n = route.nodes[i]; if (n.y > top) break; if (n.y > water - 1 && !live.has(i) && n.i >= made) { build(n); made = i + 1; if (++k >= (started ? 1 : 99)) break; } } for (const [i, P] of live) if (P.n.y < water - 4) drop(i); links(G.player.pos.y); }
  let made = 0;
  function reach(i) { if (i <= cur) return; cur = i; }
  off.push(G.events.on('ring', e => { if (!e.target) return; for (const P of live.values()) if (HANG[P.n.type] && P.at.distanceTo(e.target.pos) < 3) reach(P.n.i); }));
  // Footholds count when you touch them. Springs and vents throw you off again before you ever "land", so this looks at where you are.
  function touch(P) { const p = P.pos; for (const L of live.values()) { const n = L.n; if (n.i <= cur || HANG[n.type]) continue; const dy = p.y - L.at.y; if (dy < -.4 || dy > (n.type === 'vent' ? 6 : 1.3) || Math.hypot(L.at.x - p.x, L.at.z - p.z) > n.r + .5 || (!P.grounded && n.type !== 'vent' && n.type !== 'spring')) continue; if (n.type === 'rest' && P.health < P.maxHealth) { P.heal(1); G.events.emit('player:heal', { health: P.health, pos: p.clone() }); } reach(n.i); } }
  function finish() {
    if (S.over) return; S.over = true; G.player.setCine(true); const height = Math.round(S.height), ch = G.game.stats.bestChain, old = G.save.data.peal || { height: 0, chain: 0 }, record = height > old.height; G.save.data.peal = { height: Math.max(old.height, height), chain: Math.max(old.chain, ch) }; G.save.write(); S.best = G.save.data.peal.height; S.bestChain = G.save.data.peal.chain;
    G.game.setState('clear'); G.events.emit('peal:over', { height, best: S.best, previous: old.height, chain: ch, bestChain: S.bestChain, record });
  }
  off.push(G.events.on('player:death', () => { dead = .001; }));
  grow(); G.events.emit('peal:start', { seed: seedNow }); started = true;
  function soak() {                                            // the water never ends a run by itself: it takes a hit and throws you at the nearest dry foothold
    const P = G.player; cool = .6; G.fx.burst('splash', a.set(P.pos.x, water, P.pos.z), { scale: 1.6 }); G.audio.sfx?.('splash', { pos: P.pos }); P.hurt({ damage: 1, knock: 0 }); if (G.game.state !== 'playing') return; let to = null, bd = 1e9; for (const L of live.values()) if (!HANG[L.n.type] && L.at.y > water + 2.5) { const D = Math.hypot(L.at.x - P.pos.x, L.at.z - P.pos.z) + (L.at.y - water) * 1.3; if (D < bd) { bd = D; to = L.at; } }
    P.pos.y = water; const up = to ? Math.min(40, Math.sqrt(72 * (to.y - water + 2.2))) : 24, T = up / 36 + .3, v = V(0, up, 0); if (to) { v.x = clamp((to.x - P.pos.x) / T, -20, 20); v.z = clamp((to.z - P.pos.z) / T, -20, 20); } P.launch(v, { state: 'bounce' }); wait = 2.5; water -= 3;
  }
  return {
    object: root, dispose() { for (const o of off) o(); for (const i of [...live.keys()]) drop(i); for (const c of chain.values()) G.physics.removeMover(c.mv); pearls.dispose?.(); G.art.water?.(null); S.active = false; if (G.peal === S) G.peal = null; },
    step(dt) {
      if (!t) { const n = route.nodes[2] || route.nodes[1]; G.cam.yaw = Math.atan2(n.x - G.player.pos.x, n.z - G.player.pos.z); G.player.teleport(G.player.pos.clone(), G.cam.yaw); G.cam.snap(); }
      t += dt; const P = G.player, y = P.pos.y, on = G.game.state === 'playing'; for (const L of live.values()) L.step?.();
      if (dead) { G.game._respawn = 1e9; dead += dt; if (dead > 1.15) finish(); return; } if (S.over || !on) return;
      if (y > S.height && (P.grounded || P.chain || y < S.height + 9)) S.height = y; const b = bandOf(S.height); if (b > band) { band = b; const name = BANDS[Math.min(b, BANDS.length - 1)].name; G.events.emit('peal:band', { band: b, height: b * 50, name }); G.art.pulse?.(a.set(0, y, 0), 60, 1.2); G.haptics?.play('perfect'); G.art.mood(SKY[b % SKY.length]); G.art.setSea?.(SEA); }
      grow(); touch(P); cool -= dt; wait -= dt; grace += dt; const go = S.height > 5 || grace > 12, gap = y - water, base = Math.min(4.2, .85 + S.height * .0055), want = !go || wait > 0 ? 0 : gap > 26 ? 7 + (gap - 26) * .8 : gap > 18 ? base * 1.6 : gap < 5 ? base * .7 : base; speed += (want - speed) * Math.min(1, dt * 1.5); water += speed * dt; if (P.pos.y < water - .3 && cool <= 0 && P.state !== 'zip') soak();
      const c = a.copy(P.pos); c.y += .75; pool.forEach((it, i) => { if (!it.on) return; const d = it.p.distanceTo(c); if (!it.fly && d < 2.6) it.fly = .001; if (it.fly) { it.fly += dt; const sp = 9 + it.fly * 60; if (d < .55 + sp * dt) { it.on = false; got++; G.game.collect('pearl', i); G.fx.burst('pearl', it.p); if (got % 40 === 0 && P.health < P.maxHealth) { P.heal(1); G.events.emit('player:heal', { health: P.health, pos: P.pos.clone() }); } } else it.p.lerp(c, Math.min(1, sp * dt / d)); } if (it.p.y < water) it.on = false; });
      const n1 = route.nodes[cur + 1], n2 = route.nodes[cur + 2] || n1; if (n1) { const p = S.posOf(n1); look.set((p.x + n2.x) / 2, (p.y + n2.y) / 2, (p.z + n2.z) / 2); }
    },
    frame() { pool.forEach((it, i) => { if (!it.on) { pearls.setMatrixAt(i, hide); return; } m4.makeTranslation(it.p.x, it.p.y + Math.sin(t * 2.6 + i) * .08, it.p.z); pearls.setMatrixAt(i, m4); }); pearls.instanceMatrix.needsUpdate = true; G.art.water?.(water + Math.sin(t * 1.3) * .12); },
  };
}
