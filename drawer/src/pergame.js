// ---- v3.6: game by game (clear goals, a twist on some rounds, a sweeping hazard for the plain arenas, per-game reactions) ----

// --- the goal, in one line, shown big for the first seconds of every game
const GOAL = {
  fidget: 'STAY ON THE SPINNER!', vacuum: "DON'T GET VACUUMED!", soap: 'SHOVE THEM INTO THE SINK!', dodge: 'HIT THE OTHER TEAM 3 TIMES!',
  avalanche: 'DODGE THE JUNK, STAY IN!', stapler: 'SURVIVE THE SNAP!', sling: 'FLING INTO THEM, LAND SAFE!', glue: 'LAST ONE ON THE BOOK!',
  brawl: 'TOSS THEM OUT THE FRONT!', mug: 'HOLD THE TOP OF THE MUG!', joust: 'RAM THEM OFF THEIR ROLLS!', fan: 'STAY OUT OF THE WIND!',
  shelf: "DON'T FALL TO THE FLOOR!", rush: 'RACE TO THE END!', sumo: 'BELLY-BUMP THEM OFF!', quake: 'HANG ON!',
  homer: 'SMASH IT IN THE GLOWING ZONE!', draw: 'WAIT FOR IT... DRAW!', tug: 'MASH TO PULL!', fence: 'KNOCK THEM OFF THE PENCIL!', potato: 'PASS THE BATTERY!',
};
function goalDraw(g, t) {
  const s = GOAL[g.mid]; if (!s || t > 3.6) return;
  const a = Math.min(1, (3.6 - t) * 2), k = Math.min(1, t * 6);
  ctx.save(); ctx.globalAlpha = a;
  const w = Math.min(760, 80 + s.length * 22);
  const y = H - 170;                                                    // low on the screen, clear of each game's own scoreboard
  panel(W / 2 - w / 2, y, w, 52, '#fff4e0', INK, 14, 4); txtFit(s, W / 2, y + 27, 28 * (0.8 + 0.2 * k), '#b03a5b', w - 24);
  if (g.mod) { panel(W / 2 - 150, y + 58, 300, 34, MODS[g.mod].col, INK, 12, 3); txtFit('TWIST: ' + MODS[g.mod].name, W / 2, y + 76, 18, '#fff', 280, 'center', 3); }
  ctx.restore();
}

// --- a twist on some rounds, so the same game plays a bit differently each time
const MODS = {
  slippy: { name: 'SLIPPERY FLOOR', col: '#3d9ad6' },
  bouncy: { name: 'EXTRA BOUNCY', col: '#e8473f' },
  rain: { name: 'ITEM RAIN', col: '#d9a400' },
  tiny: { name: 'EVERYONE TINY', col: '#6b7fd6' },
  heavy: { name: 'HEAVYWEIGHTS', col: '#6b5a48' },
};
const MOD_GAMES = new Set(['fidget', 'soap', 'stapler', 'glue', 'brawl', 'mug', 'joust', 'fan', 'sumo', 'quake', 'shelf', 'avalanche']);
function pickMod(g) {
  if (!MOD_GAMES.has(g.mid) || Math.random() < 0.45) return;
  let list = Object.keys(MODS); if (!PICKUP_GAMES.has(g.mid)) list = list.filter(m => m !== 'rain');
  g.mod = pick(list);
}
// multipliers the shared runner code reads
function modGrip(g) { return g.mod === 'slippy' ? 0.35 : 1; }
function modKb(g) { return g.mod === 'bouncy' ? 1.35 : g.mod === 'heavy' ? 0.7 : 1; }
function modStart(g) {
  if (g.mod === 'tiny') for (const u of g.us) { u.spd = (u.spd || 1) * 1.15; u.r = u.r * 0.75; if (u.toy) u.toy.root.scale.multiplyScalar(0.72); }
}

// --- the sweeper: in the arenas with no hazard of their own, a giant ruler sweeps across the stage now and then
const SWEEP_GAMES = new Set(['brawl', 'joust', 'sumo', 'fence']);
function sweepTick(g, dt) {
  if (!SWEEP_GAMES.has(g.mid) || !g.edgeDist || g.done || !g.world) return;
  const S = g.sweep || (g.sweep = { next: rand(9, 13), on: null });
  if (!S.on) {
    S.next -= dt; if (S.next > 0) return;
    S.next = rand(10, 15);
    const a = rand(0, Math.PI * 2), dir = [Math.cos(a), Math.sin(a)], side = [-dir[1], dir[0]];
    const mesh = new THREE.Group(); mk(roundedBox(0.4, 0.35, 26, 0.06), mat('#f2d34b', { cc: 0.7, r: 0.35 }), 0, 0.2, 0, mesh);
    for (let k = -12; k <= 12; k++) mk(new THREE.BoxGeometry(0.42, 0.02, 0.03), mat('#2a1d14'), 0, 0.38, k, mesh, false);
    mesh.rotation.y = Math.atan2(dir[0], dir[1]) + Math.PI / 2; mesh.visible = false; g.world.scene.add(mesh);
    S.on = { dir, side, t: 0, warn: 1.2, pos: -620, mesh };
    popText(g, { x: g.CX, y: g.CY - 120 }, 'RULER SWEEP!', '#f2d34b', 1.1); sfx('event');
    return;
  }
  const o = S.on; o.t += dt;
  if (o.t < o.warn) return;
  o.mesh.visible = true; o.pos += 900 * dt;
  const base = puBase(g);
  o.mesh.position.set(o.dir[0] * o.pos * S3, base + 0.75, o.dir[1] * o.pos * S3);     // chest height: over the low junk
  for (const u of g.us) {
    if (!u.alive || u.out >= 0 || u.heldBy || u.hang > 0 || u.z > 30 || u.falling || u.swept === o) continue;
    const along = (u.x - g.CX) * o.dir[0] + (u.y - g.CY) * o.dir[1];
    if (Math.abs(along - o.pos) < 30) { u.swept = o; shove(u, o.dir[0] * 640, o.dir[1] * 640); u.stun = Math.max(u.stun, 0.5); u.knock = o.dir.slice(); popText(g, u, 'SWEPT!', '#f2d34b', 0.8); sfx('bump'); SHAKE = Math.max(SHAKE, 6); }
  }
  if (o.pos > 620) { g.world.scene.remove(o.mesh); S.on = null; }
}
function sweepDraw(g) {
  const o = g.sweep && g.sweep.on; if (!o || o.t >= o.warn) return;
  // the warning: a dashed line where the ruler starts, with arrows the way it will go
  const base = puBase(g), P = (d, s) => toScreen(new THREE.Vector3((o.dir[0] * d + o.side[0] * s) * S3, base + 0.05, (o.dir[1] * d + o.side[1] * s) * S3));
  ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(T * 20); ctx.strokeStyle = '#f2d34b'; ctx.lineWidth = 6; ctx.setLineDash([16, 10]);
  const [ax, ay] = P(-420, -560), [bx, by] = P(-420, 560); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]);
  for (const s of [-300, 0, 300]) { const [x1, y1] = P(-380, s), [x2, y2] = P(-220, s); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); const an = Math.atan2(y2 - y1, x2 - x1); ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - Math.cos(an - 0.5) * 16, y2 - Math.sin(an - 0.5) * 16); ctx.moveTo(x2, y2); ctx.lineTo(x2 - Math.cos(an + 0.5) * 16, y2 - Math.sin(an + 0.5) * 16); ctx.stroke(); }
  ctx.restore();
}

// --- per-game reactions, passed into the toy's pose: shivering in the wind, struggling in glue
function reactFlags(g, u) {
  const f = { shiver: u.windy > 60 && !(u.stun > 0), struggle: u.stuck > 0 || (u.glueT > 0.3 && Math.hypot(u.mvx, u.mvy) < 60) };
  return window.__forceFlags ? Object.assign(f, window.__forceFlags) : f;     // the body stress test forces poses through here
}
