// The Night Manager and the hotel's guards against three kinds of player, no browser.
// node --import ./test/three-hook.mjs test/boss.test.mjs [runs]
const J = '../game/js/', imp = (n) => import(J + n + '.js'), N = +process.argv[2] || 20;
const THREE = await import('three'); globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {}; globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ??= { hidden: false, addEventListener() {}, body: { append() {} }, createElement: () => ({ style: {}, append() {}, classList: { add() {}, remove() {}, toggle() {} } }), querySelector: () => null, getElementById: () => null }; globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
const S = await imp('state'), { G } = S; G.scene = new THREE.Scene(); G.boat = new THREE.Group(); G.shore = new THREE.Group(); G.camera = new THREE.PerspectiveCamera(58, 1.6, .1, 500); G.quality = 0;
const M = {}; for (const n of ['nav', 'actions', 'base', 'combat', 'player', 'enemies', 'guns', 'bosses', 'staff']) M[n] = await imp(n);
const map = await imp('map'), L = await imp('links'); await L.ready; for (const n of ['nav', 'actions', 'combat', 'player', 'enemies', 'guns', 'bosses']) await M[n].init?.();
const C = M.combat, E = M.enemies, g = M.guns, dt = 1 / 60, real = performance.now.bind(performance); let perf = 0; performance.now = () => perf;
await new Promise((r) => setTimeout(r, 20)); G.mode = 'play'; const p = G.player; let crash = 0, vent = 0; S.on('bossOpen', () => crash++);
const tick = (names) => { G.t += dt; perf += dt * 1000; G.hitstop = 0; for (const n of names) M[n].update?.(dt); };
const cap = (o) => { Object.assign(p, { act: null, dead: false, hp: 100, maxHp: 100, stam: 100, maxStam: 100, invuln: false, kx: 0, kz: 0, vx: 0, vz: 0, flash: 0, shotT: -9, foe: null, target: null, ...o }); G.mode = 'play'; };
function drive(kind, foe, danger) { // one frame of a player who mashes, sprays or reads
  const d = S.dist(p, foe), to = S.yawTo(p, foe), step = (a, v) => { p.x += Math.sin(a) * v * dt; p.z += Math.cos(a) * v * dt; p.vx = Math.sin(a) * v; p.vz = Math.cos(a) * v; }; p.vx = p.vz = 0; p.target = foe;
  if (p.act) { C.stepAct(p, dt); if (p.act && !p.act.loose) { C.settle(p, dt); return; } } p.stam = Math.min(100, p.stam + 34 * dt); p.yaw += S.angDiff(p.yaw, to) * Math.min(1, dt * 14);
  const dodge = (a) => { p.stam -= 20; C.timed(p, 'roll', .6, { i0: .04, i1: .36, dist: 4.4, dir: a }); };
  if (kind === 'reads' && danger && p.stam > 20 && !p.act && Math.random() < .85) { dodge(to + (Math.random() < .5 ? 1.45 : -1.45)); return; }
  const gun = (p.inv.shell || 0) + (p.mag?.pipegun || 0) > 0; p.weapon = gun ? 'pipegun' : 'hatchet'; const st = gun ? g.gunState(p) : '', open = foe.vent || (foe.act?.phase === 2) || foe.act?.name === 'stagger' || foe.act?.name === 'hit' || (!foe.boss && !foe.act && p.stam > 45);
  if (st === 'empty') g.reload(p);
  if (gun) { const want = kind === 'mash' ? 3 : kind === 'reads' && !foe.vent ? 9 : 5; if (d > want + 1) step(to, 4.4); else if (d < want - 2) step(to + Math.PI, 3.4); if (st === 'ready' && d < 9 && (kind !== 'reads' || foe.vent || !foe.boss) && Math.abs(S.angDiff(p.yaw, to)) < .1) g.shootAt(p, foe, .02); }
  else { if (d > 1.9 + foe.r - .4) { if (kind !== 'reads' || open || d > 5) step(to, 4.6); } else if (kind !== 'reads' || open) { if (p.stam > 14 && !p.act) { p.stam -= 13; const n = kind === 'reads' && foe.vent ? 'heavy' : 'light1'; C.attack(p, n, C.MOVES.hatchet[n], {}); } } else step(to + Math.PI, 3.4); }
  C.settle(p, dt);
}
for (const shells of [8, 0]) for (const kind of ['mash', 'sprays', 'reads']) { let w = 0, hp = 0, secs = 0, left = 0, cr = 0, bad = '';
  for (let k = 0; k < N; k++) { G.enemies.length = 0; G.flags = {}; G.trip.captain = true; M.bosses.forget?.(); cap({ x: 1, z: 45, y: 2, inv: { shell: Math.max(0, shells - 1), hatchet: 1 }, mag: { pipegun: shells ? 1 : 0 } }); crash = 0; tick(['bosses']); const b = M.bosses.manager(); if (!b) { bad = 'no boss'; break; } b.aggro(p); const t0 = G.t; let dg = false;
    while (!b.dead && !p.dead && p.hp > 0 && G.t - t0 < 180) { const c = b.act; dg = !!c && ((c.type === 'atk' && c.phase === 0 && c.mv.reach > 0 && c.w - c.t < .14 && S.dist(p, b) < 6.5) || (c.name === 'run' && S.dist(p, b) < 4.5) || C.projectiles.some((s) => Math.hypot(s.x - p.x, s.z - p.z) < 2.2)); drive(kind, b, dg); p.x = Math.max(-13.4, Math.min(13.4, p.x)); p.z = Math.max(35, Math.min(62, p.z)); M.nav.collide(p, .4); tick(['bosses', 'combat']); if (!Number.isFinite(b.x + b.z + b.hp + p.x)) { bad = 'NaN'; break; } }
    if (b.dead) { w++; hp += p.hp; } else left += b.hp / b.maxHp; secs += G.t - t0; cr += crash; }
  console.log(`captain  ${String(shells).padStart(2)} shells ${kind.padEnd(7)} won ${w}/${N} hp ${w ? Math.round(hp / w) : 0} ${(secs / N).toFixed(0)} s, opened ${(cr / N).toFixed(1)}x, left ${(left / Math.max(1, N - w)).toFixed(2)} ${bad}`); }
for (const [role, weapon] of [['guard', 'cutter'], ['guard', 'spear'], ['guard', 'pipegun'], ['porter', 'maul'], ['stalker', null], ['crab', null]]) for (const kind of ['mash', 'reads']) { let w = 0, hp = 0, secs = 0;
  for (let k = 0; k < N; k++) { G.enemies.length = 0; cap({ x: 0, z: -60, y: 1, inv: { hatchet: 1 }, mag: {} }); const e = M.staff.make(role, 5, -64, { team: 'staff', ...(weapon ? { weapon } : {}) }); e.foe = p; e.state = 'fight'; const t0 = G.t;
    while (!e.dead && !p.dead && p.hp > 0 && G.t - t0 < 90) { const c = e.act; drive(kind, e, !!c && c.type === 'atk' && c.phase === 0 && c.w - c.t < .14 && S.dist(p, e) < c.mv.reach + c.mv.lunge + 1 || (e.aiming && e.aimT > .6)); tick(['enemies', 'combat']); } if (e.dead) { w++; hp += p.hp; } secs += G.t - t0; }
  console.log(`${role.padEnd(8)} ${String(weapon).padEnd(8)} hatchet ${kind.padEnd(6)} won ${w}/${N} hp ${w ? Math.round(hp / w) : 0} ${(secs / N).toFixed(0)} s`); }
process.exit(0);
