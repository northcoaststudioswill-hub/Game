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

// --- a little moving picture on each minigame's intro: how you win, at a glance
function goalPic(M, x, y, w, h) {
  const k = (M.kind || '').split(' ')[0], t = T, cx = x + w / 2, cy = y + h / 2 + 8;
  ctx.save(); panel(x, y, w, h, 'rgba(255,244,224,0.95)', INK, 12, 3);
  ctx.beginPath(); ctx.rect(x + 4, y + 4, w - 8, h - 8); ctx.clip();
  const toy = (px, py, col, r = 9) => { ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); };
  const arrow = (x1, y1, x2, y2, col = '#e8473f') => { ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); const a = Math.atan2(y2 - y1, x2 - x1); ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - Math.cos(a - 0.5) * 11, y2 - Math.sin(a - 0.5) * 11); ctx.lineTo(x2 - Math.cos(a + 0.5) * 11, y2 - Math.sin(a + 0.5) * 11); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
  const p = (t * 0.7) % 1;
  if (k === 'RING-OUT' || k === 'BRAWL' || k === 'SUMO' || k === 'HANG') {
    // a stage, you shove someone, they fly off the edge: OUT
    ctx.beginPath(); ctx.ellipse(cx - 10, cy + 6, 44, 22, 0, 0, 7); ctx.fillStyle = '#e0b07a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#ffcf3a'; ctx.stroke();
    toy(cx - 26, cy + 2, COLORS[0]);
    const ox = cx + 4 + p * 52, oy = cy + 2 - Math.sin(p * Math.PI) * 26 + (p > 0.7 ? (p - 0.7) * 90 : 0);
    toy(ox, oy, COLORS[1]); if (p > 0.55) txt('OUT!', cx + 42, y + 20, 15, '#e8473f', 'center', 3);
    arrow(cx - 14, cy + 2, cx + 6, cy + 2);
  } else if (k === 'SURVIVE') {
    // junk falling, you dodge it
    toy(cx + Math.sin(t * 2.4) * 34, cy + 22, COLORS[0]);
    for (let i = 0; i < 3; i++) { const q = (t * 0.9 + i / 3) % 1; ctx.fillStyle = '#8a6a4a'; ctx.fillRect(cx - 40 + i * 36, y + 10 + q * (h - 30), 14, 14); }
    txt('DODGE!', cx, y + 18, 14, '#e8473f', 'center', 3);
  } else if (k === 'RACE') {
    ctx.fillStyle = '#e8c070'; ctx.fillRect(x + 12, cy + 8, w - 24, 14);
    toy(x + 22 + p * (w - 52), cy + 6 - Math.abs(Math.sin(t * 10)) * 4, COLORS[0]); toy(x + 22 + p * (w - 70), cy + 22, COLORS[1], 7);
    ctx.fillStyle = INK; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) ctx.fillRect(x + w - 26 + j * 6, cy - 14 + i * 6, 6, 6);
    txt('FIRST TO THE END!', cx, y + 18, 12, '#e8473f', 'center', 3);
  } else if (k === 'SWING') {
    toy(x + 26, cy + 10, COLORS[0]); const bx = x + 40 + p * (w - 50), by = cy + 4 - Math.sin(p * Math.PI) * 40;
    ctx.beginPath(); ctx.arc(bx, by, 5, 0, 7); ctx.fillStyle = '#e8473f'; ctx.fill(); txt('FARTHEST WINS', cx, y + 18, 12, '#e8473f', 'center', 3);
  } else if (k === 'DUEL') {
    toy(cx - 30, cy + 6, COLORS[0], 11); toy(cx + 30, cy + 6, COLORS[1], 11); txt('VS', cx, cy + 6, 20, '#e8473f', 'center', 4); txt('1 ON 1 · BEST OF 3', cx, y + 18, 12, INK, 'center', 0);
  } else if (k === 'TEAM') {
    toy(x + 24, cy - 6, COLORS[0]); toy(x + 24, cy + 18, COLORS[1]); toy(x + w - 24, cy - 6, COLORS[2]); toy(x + w - 24, cy + 18, COLORS[3]);
    ctx.beginPath(); ctx.arc(x + 34 + p * (w - 68), cy + 4 - Math.sin(p * Math.PI) * 30, 6, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.stroke();
    txt('TEAM vs TEAM', cx, y + 18, 12, '#e8473f', 'center', 3);
  }
  ctx.restore();
}
