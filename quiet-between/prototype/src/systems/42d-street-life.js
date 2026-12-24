// ---------------------------------------------------------------- street life: what people on a route do besides walk it
// They know her, some of them, and nod. Two who know each other stop and talk. Somebody's carrying something. Children don't
// walk anywhere. All of it runs on the walkers of 42 (walkersTick calls streetTick for each one) and on the way each of them
// stands and talks (09j); nothing here decides where a level's own people go
const STREET = { on: true, meet: .3, greet: .6 }; window.STREET = STREET; STREET.all = WALKERS;
const _sr = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7919); // its own dice: the ones that dress the levels must not shift
const streetFree = w => !w.gone && !w.meet && !w.tag && !w.lead && !w.fixed && w.h.root.visible && w.h.cls !== 'berthed' && w.h.cls !== 'escort' && !w.shot && !(w.flee && w.flee());
function meetEnd(w) { const m = w.meet; if (!m) return; for (const q of [w, m.o]) { q.meet = null; q.h.chat = null; q.meetCd = 20 + _sr() * 30; q.wait = Math.min(q.wait || 0, .3); } gest(w.h, 'nod'); }
// returns true when this one is standing where they are and has no business walking on
function streetTick(w, dt, pd, fleeing) { if (!STREET.on) return false; const h = w.h;
  if (fleeing || w.flinch > .3) { if (w.meet) meetEnd(w); return false; }
  // ---- she comes by: a nod, a hand up. Once each, and not to somebody running past
  if (pd < 3.4 && !w.greeted && !player.sprinting && !w.lead && !SIDE.on && G.input) { const a = Math.abs(angDiff(w.yaw, Math.atan2(player.x - w.x, player.z - w.z))); if (a < 1.1) { w.greeted = true; if (w.tag) { gest(h, 'wave'); w.wait = 1.8; w.gawk = 1.8; } else if (!h.load && _sr() < STREET.greet) gest(h, _sr() < .75 ? 'nod' : 'wave'); } }
  if (w.gawk > 0) { w.gawk -= dt; w.yaw += angDiff(w.yaw, Math.atan2(player.x - w.x, player.z - w.z)) * Math.min(1, dt * 6); return true; }
  // ---- two of them meet, and it's a few minutes before either remembers where they were going
  if (w.meet) { const m = w.meet, o = m.o; m.t += dt; const dx = o.x - w.x, dz = o.z - w.z, d = Math.hypot(dx, dz) || 1; if (m.t > m.T || d > 3 || o.meet && o.meet.o !== w || !o.meet || o.gone || pd < .8) { meetEnd(w); return false; }
    w.yaw += angDiff(w.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 5); const c = h.chat || (h.chat = { x: 0, z: 0 }); c.x = o.x; c.z = o.z; c.say = Math.floor(m.t / m.beat) % 2 === m.side && m.t % m.beat > .35; if (d > 1.25 && m.t < 3) return 'in'; return true; }
  w.meetCd = (w.meetCd ?? 1 + _sr() * 16) - dt;
  if (w.meetCd < 0) { w.meetCd = 1 + _sr(); if (streetFree(w) && !h.load && WALKERS.filter(o => o.meet && Math.abs(o.z - w.z) < 25).length < 4) for (const o of WALKERS) if (o !== w && streetFree(o) && !o.h.load && !(o.meetCd > 6)) { const d = Math.hypot(o.x - w.x, o.z - w.z); if (d < 2.3 && d > .6 && _sr() < STREET.meet) { const T = 7 + _sr() * 11, beat = 1.8 + _sr() * 1.6; w.meet = { o, t: 0, T, beat, side: 0 }; o.meet = { o: w, t: 0, T, beat, side: 1 }; gest(o.h, 'nod'); break; } } }
  // ---- walking with somebody: a pace to the side, whatever pace that is
  if (w.lead) { const l = w.lead, s = w.off, tx = l.x + Math.cos(l.yaw) * s, tz = l.z - Math.sin(l.yaw) * s, dx = tx - w.x, dz = tz - w.z, d = Math.hypot(dx, dz); w.lx = tx; w.lz = tz; w.lsp = clamp(l.speed + (d - .15) * 1.6, 0, 3); if (d < .3 && l.speed < .2) { w.lsp = 0; w.yaw += angDiff(w.yaw, l.yaw) * Math.min(1, dt * 3); }
    w.pt = (w.pt || 0) + dt; for (const [a, b, k] of [[w, l, 1], [l, w, 0]]) if (!a.meet && (a.lead || !a.meet)) { const c = a.h.chat || (a.h.chat = { x: 0, z: 0 }); c.x = b.x; c.z = b.z; c.say = Math.floor(w.pt / 3.1) % 3 === k; } }
  // ---- children: one's it. A few seconds flat out, a few getting their breath back, and then the other one's it
  if (w.tag) { const o = w.tag, me = w.it; w.tt = (w.tt ?? 4) - dt; if (me && w.tt < 0) { w.rest = o.rest = 1.4 + _sr() * 2.2; w.tt = o.tt = 5 + _sr() * 5; } if (w.rest > 0) { w.rest -= dt; w.yaw += angDiff(w.yaw, Math.atan2(o.x - w.x, o.z - w.z)) * Math.min(1, dt * 7); if (w.rest <= 0 && w.it) { w.it = false; o.it = true; o.rest = Math.min(o.rest, .1); } return true; }
    if (me) { w.lx = o.x; w.lz = o.z; w.lsp = 2.75; if (Math.hypot(o.x - w.x, o.z - w.z) < 1) w.tt = Math.min(w.tt, 0); } else w.lsp = 2.9; }
  return false; }
// things to carry: the arms go round it (gestLay, 16e) and stop swinging
const LOADS = { crate: [-.95, .12, .02, -1.12, -.95, -.12, -.02, -1.12, -.06], sack: [-.35, 0, .1, -.6, -2.35, 0, -.35, -1.75, .1] };
function carryLoad(h, k, c) { h.load = LOADS[k]; h.busyHands = true; const m = mat(null, c, .9, .02); if (k === 'crate') { const g = new THREE.Group(); g.position.set(0, -.06, .3); h.parts.chest.add(g); box(.4, .26, .3, m, 0, 0, 0, g); box(.42, .04, .32, mat(null, 0x2e2a24, .8, .1), 0, .09, 0, g); }
  else { const s = new THREE.Mesh(new THREE.SphereGeometry(.17, 12, 9), m); s.scale.set(1.5, .85, 1); s.position.set(-.13, .3, -.06); s.rotation.z = .25; s.castShadow = true; h.parts.chest.add(s); } }
const streetWalker = (o, path, opt = {}) => walker(o, path, { ...opt, rnd: (a, b) => a + _sr() * (b - a) });
const STREETCC = [[0x6b4a32, 0x2a2018], [0x3a4a5a, 0x1a2026], [0x6a3a3a, 0x2a1a1a], [0x7a6a4a, 0x2a2420], [0x3a5a4a, 0x1a261e], [0x5a3a5a, 0x241a24]];
function strollers(path, i, sp = .85) { const a = STREETCC[i % 6], b = STREETCC[(i + 3) % 6], l = streetWalker({ suit: a[0], trim: a[1], visor: 0x2a1c10, scale: .98 }, path, { sp }), w = streetWalker({ suit: b[0], trim: b[1], visor: 0x2a1c10, scale: .92 }, [[path[0][0] + .6, path[0][1]], [path[0][0] + .6, path[0][1] + .1]]); l.fixed = true; w.lead = l; w.off = i % 2 ? -.86 : .86; w.wait = 0; return [l, w]; }
function taggers(path, i) { const mk = (c, k) => { const w = streetWalker({ suit: c[0], trim: c[1], visor: 0x2a1c10, scale: .6 + k * .05, cls: 'shift' }, [...path.slice(k), ...path.slice(0, k)], { sp: 2.9 }); w.wait = 0; return w; }, a = mk([0xb0622a, 0x3a2412], 0), b = mk([0x2f6a7a, 0x1a262a], 1); a.tag = b; b.tag = a; a.it = true; return [a, b]; }
if (MF) { // the promenade, near where she comes in and again further down
  strollers([[-4.6, -14, 3], [-5.2, -74], [-3.4, -128, 4], [-5.4, -70]], 0); if (!COARSE) strollers([[5.4, -150, 2], [4.6, -210], [5.8, -262, 3], [4.8, -200]], 1);
  taggers([[-3, -24], [2.5, -30], [4.6, -40], [-1, -46], [-5, -36]], 0); if (!COARSE) taggers([[3, -232], [-3, -238], [-4.6, -250], [2, -256], [5, -244]], 1);
  const cr = STREETCC[3], q = streetWalker({ suit: cr[0], trim: cr[1], visor: 0x2a1c10, scale: 1 }, [[6.6, -20, 5], [6.2, -58], [-6.4, -64, 5], [5.8, -40]], { sp: .95 }); carryLoad(q.h, 'crate', 0x8a6a42);
  if (!COARSE) { const s = streetWalker({ suit: 0x5a5a3a, trim: 0x24241a, visor: 0x2a1c10, scale: 1.02, cls: 'shift' }, [[-6.6, -50, 4], [-5.8, -100], [6.4, -112, 4], [-4, -80]], { sp: 1 }); carryLoad(s.h, 'sack', 0xa89a78); } }
if (LM) { // Lowmarket by day: a family's worth of people in the walk between the stalls
  strollers([[2.4, -4, 3], [2.2, -20], [2.8, -33, 5], [1.4, -18]], 2); taggers([[-1.6, -17], [1.6, -20], [2.4, -27], [-1.2, -31], [-2.6, -23]], 0);
  const cr = STREETCC[1], q = streetWalker({ suit: cr[0], trim: cr[1], visor: 0x2a1c10, scale: 1, cls: 'shift' }, [[-3.2, -5, 4], [-1.6, -16], [-2.8, -30, 5], [-1, -17]], { sp: .95 }); carryLoad(q.h, 'crate', 0x7a6a4a);
  if (!COARSE) { const s = streetWalker({ suit: 0x6a3a3a, trim: 0x2a1a1a, visor: 0x2a1c10, scale: .97, cls: 'shift' }, [[1, -34, 4], [.4, -16], [3.2, -7, 4], [-.6, -20]], { sp: 1 }); carryLoad(s.h, 'sack', 0xb0a080); } }
