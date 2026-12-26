// What a happening DOES to the two of you. (Knox)  Each one gives you something to shout about, none of them can be lost.
//   wedding: the bride throws something high into the air, again and again. MINE!       band: the big drum is a trampoline that walks.
//   race: hold on beside a rider and he tows you both through the town.                 fashion: walk the runway, the more you wear the wilder they get.
//   moving: the removal men throw furniture out of the windows; it sails down on its own.     last minute: all of it at once.
import * as THREE from 'three';
export function createActs(G, D) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), v = V(); let t = 0, next = 0, tow = [null, null], runway = null, walk = [0, 0], clap = [0, 0], sky = [], cool = 0, beat = 0;
  const A = () => [G.duo.a, G.duo.b], troupe = r => G.folk.rivals.filter(e => e.role === r && e.state !== 'fly'), say = (n, o) => G.events.emit(n, o), rnd = Math.random;
  const nearest = (l, p) => { let b = null, bd = 1e9; for (const e of l) { const d = e.pos.distanceToSquared(p); if (d < bd) { bd = d; b = e; } } return [b, Math.sqrt(bd)]; };
  const ground = (x, y, z) => G.physics.groundAt(x, y, z, 40)?.point?.y ?? 0;

  function wedding(dt) { const l = troupe('wedding'); if (!l.length || (next -= dt) > 0) return; next = 5.5; const e = l[0]; if (e.pos.distanceTo(G.duo.mid) > 45) return; const m = G.duo.mid, dx = m.x - e.pos.x, dz = m.z - e.pos.z, d = Math.hypot(dx, dz) || 1, k = Math.min(1, 9 / d); const q = G.loot.fling(null, V(e.pos.x, e.pos.y + 2, e.pos.z), V(dx * k / 2.4, 18, dz * k / 2.4), 'bride'); if (q) { q.reach = 2.6; q.wait = .3; } say('bride:throw', { pos: e.pos.clone(), id: q?.id }); G.folk.cheer(e.pos, 9); }

  function band(dt) { beat += dt; for (const e of troupe('band')) { if (e.index !== 0) continue; e.load = null; e.drum = true; for (const p of A()) if (!p.grounded && !p.held && p.state !== 'swung' && p.vel.y < -1 && Math.hypot(p.pos.x - e.pos.x, p.pos.z - e.pos.z) < 2.1 && p.pos.y - e.pos.y > .8 && p.pos.y - e.pos.y < 3) { G.duo.launch(p.i, V(p.vel.x * .5 + Math.sin(e.yaw) * 2 + (p.wish?.x || 0) * 5, 17, p.vel.z * .5 + Math.cos(e.yaw) * 2 + (p.wish?.z || 0) * 5)); G.hitstop(.04); G.input.rumble?.(p.i, .8, .15); say('drum', { i: p.i, pos: p.pos.clone() }); G.folk.cheer(p.pos, 12); } } }

  // The planted one may not be moved by anybody. But who HOLDS ON to a bicycle has only himself to blame
  function race() { const l = troupe('rider'); for (const p of A()) { const i = p.i, H = G.input.p[i].hold; if (tow[i]) { const e = tow[i]; if (!H.down || !p.planted || e.state === 'fly' || !l.includes(e)) { if (!p.planted || !H.down) { v.set(Math.sin(e.yaw) * e.sp * 1.5, 7, Math.cos(e.yaw) * e.sp * 1.5); if (!p.planted && !p.held) G.duo.launch(i, v); } e.tows = false; tow[i] = null; say('tow', { i, on: false }); continue; } p.pos.set(e.pos.x - Math.sin(e.yaw) * 1.3, e.pos.y, e.pos.z - Math.cos(e.yaw) * 1.3); p.yaw = e.yaw; } else if (p.planted && p.stateTime < .6 && !tow[1 - i]) { const [e, d] = nearest(l, p.pos); if (e && d < 2.6) { tow[i] = e; e.tows = true; G.input.rumble?.(i, .7, .2); say('tow', { i, on: true, pos: p.pos.clone() }); G.folk.cheer(p.pos, 14); } } } }

  function fashion(dt) { if (!runway) { const l = troupe('model'); if (!l.length) return; runway = l[0].way; } for (const p of A()) { const i = p.i; clap[i] -= dt; if (!p.grounded || p.planted || p.held || p.speed < 2 && p.vel.length() < 2) { walk[i] = Math.max(0, walk[i] - dt); continue; } const [e, d] = nearest(troupe('model'), p.pos); if (!e || d > 5) { walk[i] = 0; continue; } walk[i] += dt; if (walk[i] > 1.1 && clap[i] <= 0) { walk[i] = 0; clap[i] = 9; const n = G.loot.wear[i].length; G.folk.cheer(p.pos, 8 + n * 2.5); say('runway', { i, n, pos: p.pos.clone() }); for (let k = 0; k < Math.min(4, 1 + (n >> 1)); k++) { const w = rnd() * 6.283, q = G.loot.fling(null, V(p.pos.x + Math.sin(w) * 3, p.pos.y + 9 + k * 2, p.pos.z + Math.cos(w) * 3), V(0, -1, 0), 'runway'); if (q) q.foot = true; } } } }

  // big things on little parachutes of nothing at all: they come down slowly beside the two of you, and are then simply there
  function moving(dt) { if ((next -= dt) > 0) return; next = 16; const big = G.loot.OURS.filter(o => !G.loot.ours.some(x => x.id === o.id) && !G.loot.placed.some(x => x.id === o.id)); if (!big.length || G.loot.placed.filter(e => e.kind === 'ours').length > 7) return; const o = big[rnd() * big.length | 0], m = G.duo.mid, w = rnd() * 6.283, x = m.x + Math.sin(w) * 9, z = m.z + Math.cos(w) * 9, y = ground(x, m.y + 6, z); const e = G.loot.spawn({ id: o.id, pos: V(x, y, z) }); if (!e) return; e.wait = 2.6; const to = e.pos.clone(); e.pos.y += 22; sky.push({ e, y: to.y, v: 0 }); say('furniture', { id: o.id, pos: to }); }
  function fall(dt) { for (const s of [...sky]) { s.v = Math.min(9, s.v + 9 * dt); s.e.pos.y -= s.v * dt; if (s.e.pos.y <= s.y || s.e.gone) { s.e.pos.y = s.y; s.e.wait = 0; sky.splice(sky.indexOf(s), 1); if (!s.e.gone) { say('furniture:land', { id: s.e.id, pos: s.e.pos.clone() }); G.cam.shake?.(.25, .25); G.folk.scatter(s.e.pos, 6); } } } }

  // ---- the days
  // THE BIG WASH: whoever hits a line with sheets on it brings one down on the people below. They bump about blindly till somebody flies into them, and under some of them is something nice.
  const ghosts = []; let nextS = 8; G.events.on('bounce', e => { if (D.kind !== 'wash' || !e.pos || e.wall) return; for (const s of G.game.level.sheets || []) { const x = (s.a.x + s.b.x) / 2, z = (s.a.z + s.b.z) / 2; if (Math.hypot(x - e.pos.x, z - e.pos.z) < 6) { sheet(e.pos, 1); break; } } });
  function sheet(pos, n = 1) { let k = 0; if (ghosts.length > 7) return 0; for (const e of G.folk.people) { if (k >= n) break; if (e.still || e.sheet || e.state === 'tumble' || ghosts.some(g => g.e === e) || Math.hypot(e.pos.x - pos.x, e.pos.z - pos.z) > 12) continue; k++; const p = e.pos.clone(); G.fx.sheet?.(p); ghosts.push({ e, t: -1, sp: e.sp, off: e.off }); } if (k) say('sheet', { pos: pos.clone(), n: k }); return k; }
  function wash(dt) {
    for (const s of [...ghosts]) { const e = s.e; s.t += dt; if (s.t < 0) continue; if (!s.on) { s.on = true; e.sheet = true; e.sp = 2.6; } e.off = THREE.MathUtils.clamp(e.off + Math.sin(s.t * 2.3 + e.seed * 9) * dt * 4, -3, 3); if (e.state === 'cheer' || e.state === 'look') { e.state = 'walk'; e.t = 0; }
      if (e.state === 'tumble' || s.t > 16) { if (e.state === 'tumble') { G.fx.sheet?.(e.pos); const q = G.loot.fling(null, V(e.pos.x, e.pos.y + 1.4, e.pos.z), V(0, 12, 0), 'ghost'); if (q) q.wait = .2; say('ghost', { pos: e.pos.clone() }); } e.sheet = false; e.sp = s.sp; e.off = s.off; ghosts.splice(ghosts.indexOf(s), 1); } }
    if ((nextS -= dt) < 0) { nextS = 12; if (ghosts.length < 4) sheet(G.duo.mid, 2); } }
  // THE MISTRAL: gusts. While one blows, hats and other people's things sail past the two. Whoever is in the air when they come has them
  const base = V(9, 0, -2); let blowing = false, stream = 0;
  function wind(dt) { const g = D.gust || 0; if (g > .35 && !blowing) { blowing = true; stream = .4; say('gust', { on: true }); } else if (g < .12 && blowing) { blowing = false; say('gust', { on: false }); }   // Juno writes D.wind and D.gust (duo.js), here they are only read
    if (D.wind.lengthSq() > 1) base.copy(D.wind).setY(0);
    if (blowing && (stream -= dt) <= 0) { stream = 1.5; const m = G.duo.mid, l = base.length() || 1, ux = base.x / l, uz = base.z / l, s = (rnd() - .5) * 12, up = 3 + rnd() * 5, q = G.loot.fling(null, V(m.x - ux * 24 - uz * s, m.y + up + 3, m.z - uz * 24 + ux * s), V(ux * 13, 4, uz * 13), 'wind'); if (q) { q.reach = 2.5; q.drift = 9; q.life = 9; } } }

  // THE REGATTA: a crew on every boat, and they all won a cup.   CARNIVAL: big paper heads in rows, which is what bowling was invented for.   AFTER THE RAIN: nobody has to push the stewards today
  let crewed = false, headT = 0, slipT = 0; const near = (r, w) => G.folk.rivals.filter(e => e.role === r && e.pos.distanceTo(G.duo.mid) < w).length;
  function regatta() { const l = G.game.level.sails; if (crewed || !l?.length) return; crewed = true; G.folk.crew(l, ['cup', 'sailorcap', 'oar', 'cup', 'anchor']); }
  function carnival(dt) { if ((headT -= dt) > 0) return; headT = 9; if (near('paperhead', 40) > 4) return; const m = G.duo.mid, w = rnd() * 6.283; v.set(m.x + Math.sin(w) * 20, m.y, m.z + Math.cos(w) * 20); for (const e of G.folk.troupe('paperhead', { at: v, n: 7, speed: 1.5, gap: 1.5, secs: 60 })) { e.wear = 'bighead'; } }
  function rain(dt) { if ((slipT -= dt) > 0) return; slipT = .5; for (const l of [G.folk.stewards, G.folk.people]) for (const e of l) { if (e.still || rnd() > (l === G.folk.stewards ? .16 : .006) || e.pos.distanceTo(G.duo.mid) > 32) continue; if (G.art.puddle && !G.art.puddle(e.pos.x, e.pos.z)) continue; G.folk.slip(e); } }

  return {
    sheet, get ghosts() { return ghosts.length; }, start() { crewed = false; headT = 4; slipT = 2; ghosts.length = 0; nextS = 8; blowing = false; t = next = beat = cool = 0; tow = [null, null]; runway = null; walk = [0, 0]; clap = [0, 0]; sky = []; },
    get towed() { return tow; },
    step(dt) { t += dt; fall(dt); if (D.kind === 'wash') wash(dt); else if (D.kind === 'wind') wind(dt); else if (D.kind === 'regatta') regatta(); else if (D.kind === 'carnival') carnival(dt); else if (D.kind === 'rain') rain(dt); const n = D.now?.name; if (n !== this.was) { this.was = n; next = 2; runway = null; } if (n === 'wedding') wedding(dt); else if (n === 'band') band(dt); else if (n === 'fashion') fashion(dt); if (n === 'race' || tow[0] || tow[1]) race(); if (n === 'moving' || D.last) moving(dt); },
  };
}
