// ---- v2.9: party-game falls ----
// Going off the stage is a show: a cartoon pause (the toy looks at you and holds up a little sign), a floppy fall
// in its own style (Battery fizzes like a firework, Moth flutters, Coin flips, Paperclip boings off the rim...),
// a splat landing with dizzy stars, then it comes back as a little ghost that can heckle the others.
// The toy that did it taunts, friends are sad, rivals cheer, the CPUs close by turn to peek. A replay box shows the hit.

// per toy: the sign it holds up, how heavy it falls (1 = normal), side-to-side flutter, how hard it spins, its trail, its landing sound
const FALLSTYLE = {
  battery: { sign: 'BZZT?', grav: 1.0, flutter: 0.3, spin: 2.2, trail: ['#ffe14a', '#ff9a2a'], glow: '#ffb000', land: 'firework' },
  charger: { sign: 'LOW BATTERY', grav: 1.1, flutter: 0, spin: 1.0, trail: ['#c9ced6'], land: 'thud' },
  remote: { sign: 'BRB', grav: 1.0, flutter: 0.1, spin: 1.3, trail: ['#e8473f', '#3d7be0', '#3fb35a', '#f2c230'], land: 'click' },
  earbud: { sign: 'MUTED', grav: 0.9, flutter: 0.2, spin: 1.2, trail: ['#ffffff'], land: 'bass' },
  doodle: { sign: 'OOPS', grav: 0.8, flutter: 0.5, spin: 1.2, trail: ['#2a1d14'], land: 'scribble' },
  crayon: { sign: 'HELP', grav: 1.1, flutter: 0, spin: 1.4, trail: ['#ff7a5a', '#ffd24a'], land: 'thud' },
  receipt: { sign: 'NO REFUNDS', grav: 0.55, flutter: 0.9, spin: 0.8, trail: ['#fffdf5'], land: 'paper' },
  bug: { sign: 'BYE', grav: 1.0, flutter: 0, spin: 1.1, trail: ['#4a7a3a'], land: 'thud' },
  moth: { sign: 'eep.', grav: 0.3, flutter: 1.4, spin: 0.5, trail: ['#d8d2c8', '#bfb8ad'], land: 'flap' },
  seed: { sign: 'I\'LL REGROW', grav: 0.45, flutter: 0.8, spin: 0.6, trail: ['#7dde7a', '#4fb04a'], land: 'leaf' },
  coin: { sign: 'WORTH IT', grav: 1.2, flutter: 0, spin: 3.0, trail: ['#ffd24a', '#fff1a0'], glow: '#806000', land: 'ding' },
  clip: { sign: 'HOLD ON—', grav: 1.0, flutter: 0.1, spin: 1.4, trail: ['#c9ced6'], land: 'boing', bounce: true },
};
const FS_HANG = 0.55, FS_END = 3.0;
const _frc = new THREE.Raycaster(), _down = new THREE.Vector3(0, -1, 0);
// the solid things a falling toy can land on or bounce off (not toys, effects, see-through planes or open tubes)
function fallSolids(g) {
  if (g._solids) return g._solids;
  const toys = new Set(); g.us.forEach(u => u.toy && u.toy.root.traverse(o => toys.add(o)));
  const out = []; g.world.scene.updateMatrixWorld(true);
  g.world.scene.traverse(o => { if (!o.isMesh || toys.has(o) || o.geometry === GEO.sphereLo) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && (m.transparent && m.opacity < 0.6 || m.side === THREE.BackSide)) return; if (o.geometry.parameters && o.geometry.parameters.openEnded) return; out.push(o); });
  return (g._solids = out);
}

function fallShowStart(g, u) {
  const E = FALLSTYLE[u.char] || FALLSTYLE.remote, [dx, dy] = u.fallDir;
  const y0 = u.lastY ?? 0;
  u.fs = { twinkle: dy < -0.45, t: 0, phase: 0, E, y0, landY: y0 - 4, ox: (u.x - g.CX) * S3 + dx * 0.35, oz: (u.y - g.CY) * S3 + dy * 0.35, dx, dz: dy, landed: false, done: false, trailT: 0, landT: 0 };
}
// before toyTick: where the toy is in its fall, and what it does with its face and arms
function fallShowPre(g, u, t, dt) {
  const f = u.fs; if (!f || f.done) return false;
  if (f.vac) return vacShowPre(g, u, t, dt);
  f.t += dt; const E = f.E;
  if (f.t < FS_HANG) {
    // the cartoon pause: hovering just past the edge, looking right at you
    f.phase = 0; const k = f.t / FS_HANG;
    t.root.position.set(f.ox, f.y0 + 0.35 + Math.sin(k * Math.PI * 0.5) * 0.25, f.oz);
    u.face = [0, 1]; return true;
  }
  if (f.phase === 0) { f.phase = 1; if (t.rag) t.rag.knock = [f.dx * (0.8 + E.spin), f.dz * (0.8 + E.spin)]; sfx('fall'); babble(u.char, 2); }
  const s = f.t - FS_HANG;
  if (f.twinkle) {
    // off the far edge you'd never see the landing, so: blasted off into the sky, then a twinkle (ding!)
    if (s < 1.0) {
      const px = f.ox + f.dx * s * 5, pz = f.oz + f.dz * s * 5, y = f.y0 + 0.6 + 7 * s - 2 * s * s;
      t.root.position.set(px, y, pz); f.tw = [px, y, pz];
      f.trailT -= dt; if (f.trailT <= 0 && g.world && g.world.puffs) { f.trailT = 0.05; g.world.puffs.add(new THREE.Vector3(px, y + 0.5, pz), { n: 2, col: pick(E.trail), size: 0.09, spread: 0.5, up: 0.2, glow: E.glow, life: 0.5 }); }
    } else {
      if (!f.twinkled) { f.twinkled = f.t; t.root.visible = false; tone(1760, 0.12, 'triangle', 0.05); tone(2350, 0.25, 'triangle', 0.05, 0, 0.1); babble(u.char, 2); }
      t.root.visible = false;
      if (f.t > f.twinkled + 0.9) { f.done = true; ghostStart(g, u); }
    }
    return true;
  }
  if (!f.landed) {
    // the drop: a real fall with gravity, landing on whatever is really underneath (and bouncing off things on the way)
    if (!f.p) {
      f.p = new THREE.Vector3(f.ox, f.y0 + 0.6, f.oz); const out = 2.4 - E.grav * 0.5;   // from where the pause left it
      f.v = new THREE.Vector3(f.dx * out, 4.6, f.dz * out); f.bounces = 0; f.solids = fallSolids(g);
    }
    const fl = Math.cos(s * 9) * E.flutter * 1.2;                         // the light ones flutter side to side
    f.v.y -= 12 * E.grav * dt * (f.v.y < 0 && E.flutter > 0.6 ? 0.55 : 1);
    if (E.flutter > 0.6) f.v.y = Math.max(f.v.y, -4.5);                    // Moth, Seed and Receipt drift down slowly
    const nx = f.p.x + (f.v.x - f.dz * fl) * dt, ny = f.p.y + f.v.y * dt, nz = f.p.z + (f.v.z + f.dx * fl) * dt;
    let hit = null;
    if (f.v.y < 0 && s > 0.2) { _frc.set(new THREE.Vector3(nx, f.p.y + 0.4, nz), _down); _frc.far = 0.45 + (f.p.y - ny); hit = _frc.intersectObjects(f.solids, false)[0]; }
    if (hit) {
      const sp = -f.v.y, springy = E.bounce ? 0.75 : 0.4;
      if (f.bounces < 2 && sp > 4 && !(f.bounces && hit.point.y < f.lastBounceY - 0.3 && sp < 6)) {
        // bonk: off a rim, a prop or the floor, and keep going
        f.bounces++; f.lastBounceY = hit.point.y; f.p.set(nx, hit.point.y + 0.02, nz);
        f.v.y = sp * springy; f.v.x += f.dx * 1.2; f.v.z += f.dz * 1.2;
        if (t.rag) t.rag.knock = [f.dx * 2 + rand(-1, 1), f.dz * 2 + rand(-1, 1)];
        if (E.bounce) sfx('hit_boing'); else { sfx('bump'); noise(0.06, 0.08, 500); }
        if (g.world && g.world.puffs) g.world.puffs.add(f.p.clone(), { n: 6, col: '#e9dcc2', size: 0.12, spread: 1.6, up: 0.8 });
      } else {
        f.landed = true; f.landT = f.t; f.lx = nx; f.lz = nz; f.landY = hit.point.y; fallLand(g, u, f);
      }
    } else f.p.set(nx, ny, nz);
    if (!f.landed && f.p.y < f.y0 - 14) { f.landed = true; f.landT = f.t; f.lx = f.p.x; f.lz = f.p.z; f.landY = f.p.y; f.t = Math.max(f.t, FS_END - 0.2); }   // fell into nothing
    if (!f.landed) t.root.position.copy(f.p);
    f.trailT -= dt;
    if (f.trailT <= 0 && g.world && g.world.puffs && !f.landed) { f.trailT = 0.06; g.world.puffs.add(new THREE.Vector3(f.p.x, f.p.y + 0.5, f.p.z), { n: 2, col: pick(E.trail), size: 0.09, spread: 0.6, up: 0.4, glow: E.glow, life: 0.5 }); }
  } else t.root.position.set(f.lx, f.landY, f.lz);
  if (f.t > FS_END + (f.landed ? 0 : 1.2)) { f.done = true; t.root.visible = false; if (g.world && g.world.puffs && f.landed) g.world.puffs.add(new THREE.Vector3(f.lx, f.landY + 0.5, f.lz), { n: 10, col: '#ffffff', size: 0.16, spread: 1.4, up: 1.2 }); ghostStart(g, u); }
  return true;
}
// the ragdoll during the show: stiff for the pause, floppy and steered along the fall, then flopped on the floor below
function fallShowRag(u, t) {
  const f = u.fs;
  if (f.phase === 0 || f.vac) ragState(t, { limp: false, held: false, air: false, floorY: null });
  else if (!f.landed) ragState(t, { limp: true, held: false, air: true, floorY: null });
  else ragState(t, { limp: true, held: false, air: false, floorY: f.landY });
}
function fallLand(g, u, f) {
  const p = new THREE.Vector3(f.lx, f.landY + 0.1, f.lz), P = g.world && g.world.puffs, E = f.E;
  if (P) P.add(p, { n: 14, col: '#e9dcc2', size: 0.22, spread: 3, up: 0.8 });
  sfx('thud'); SHAKE = Math.max(SHAKE, 4);
  ({ firework: () => { sfx('hit_zap'); if (P) for (const c of ['#ffe14a', '#ff5d8f', '#7dff8a', '#8ab4ff']) P.add(p.clone().setY(p.y + 1.2), { n: 6, col: c, glow: c, size: 0.1, spread: 4, up: 3, life: 0.8 }); },
     click: () => sfx('hit_click'), bass: () => sfx('hit_bass'), scribble: () => sfx('hit_scritch'), paper: () => sfx('hit_paper'),
     flap: () => sfx('hit_flap'), leaf: () => { sfx('hit_leaf'); if (P) P.add(p.clone().setY(p.y + 0.8), { n: 8, col: '#7dde7a', size: 0.1, spread: 2, up: 1.5, life: 1.2 }); },
     ding: () => sfx('coin'), boing: () => sfx('hit_boing'), thud: () => sfx('kick') })[E.land]?.();
  babble(u.char, 3);
}

// --- the crowd: quick reactions when someone goes out
function crowdReact(g, u, h) {
  let said = 0;
  for (const v of g.us) {
    if (v === u || v === h || !v.toy || v.out >= 0 || !v.alive) continue;
    const fr = friendOf(v.char, u.char), rv = rivalLine(v.char, u.char);
    if (fr) { emote(v.toy, 'sulk', 0.9); if (!said++) popText(g, v, pick(['NOOO!', 'BUDDY!', 'I\'LL AVENGE YOU!']), COLORS[v.seat], 0.7); }
    else if (rv) { emote(v.toy, 'cheer', 0.9); if (!said++) popText(g, v, pick(['HA!', 'SEE YA!', 'CALLED IT.']), COLORS[v.seat], 0.7); }
    else if (!v.toy.emote) emote(v.toy, 'gasp', 0.6);
    // the CPUs close by stop and turn to peek over the edge, just for a moment
    if (SEATS[v.seat].cpu && Math.hypot(v.x - u.x, v.y - u.y) < 280 && !v.holding && !v.heldBy) { v.peekT = g.t + 0.55; v.peekAt = [u.x, u.y]; }
  }
  if (h && h.toy) emote(h.toy, 'taunt', 1.1);
}
function peekTick(g, u, c) {
  if (!(u.peekT > g.t)) return false;
  const dx = u.peekAt[0] - u.x, dy = u.peekAt[1] - u.y, d = Math.hypot(dx, dy) || 1;
  u.face = [dx / d, dy / d]; c.x = c.y = 0; c.dash = c.punch = c.grab = c.jump = false; c.dashHold = c.jumpHold = false;
  return true;
}

// --- ghosts: out players float at the edge and heckle (harmless): A throws confetti, B or X shouts BOO
function ghostStart(g, u) {
  if (g.teams || u.ghost) return;
  const f = u.fs; const ex = f ? f.ox : (u.x - g.CX) * S3, ez = f ? f.oz : (u.y - g.CY) * S3;
  u.ghost = { x: ex - (f ? f.dx : 0) * 0.3, z: ez - (f ? f.dz : 0) * 0.3, x0: ex, z0: ez, t: 0, cd: 1, ai: rand(2, 4) };
}
function ghostTick(g, dt) {
  if (g.done || g.teams) return;
  for (const u of g.us) {
    if (u.out >= 0 && !u.ghost && (!u.fs || u.fs.done) && g.t - u.out > 1.2) ghostStart(g, u);   // outs without an edge fall
    const G2 = u.ghost; if (!G2) continue;
    G2.t += dt; G2.cd -= dt;
    const live = g.us.filter(v => v !== u && v.alive && v.out < 0 && v.toy);
    if (!live.length) continue;
    const near = live.reduce((a, b) => { const da = Math.hypot(a.toy.root.position.x - G2.x, a.toy.root.position.z - G2.z), db = Math.hypot(b.toy.root.position.x - G2.x, b.toy.root.position.z - G2.z); return da < db ? a : b; });
    let doA = false, doB = false;
    if (SEATS[u.seat].cpu) { G2.ai -= dt; if (G2.ai <= 0) { G2.ai = rand(2.5, 5); if (Math.random() < 0.5) doA = true; else doB = true; } }
    else {
      const i = sin(u.seat);
      // drift around the edge where you fell, a little
      G2.x = clamp(G2.x + i.x * dt * 3, G2.x0 - 2.5, G2.x0 + 2.5); G2.z = clamp(G2.z + i.y * dt * 3, G2.z0 - 2.5, G2.z0 + 2.5);
      doA = i.ap; doB = i.bp || i.xp;
    }
    if (G2.cd > 0) continue;
    const tp = near.toy.root.position;
    if (doA) { G2.cd = 0.6; if (g.world && g.world.puffs) for (const c of ['#ff5d8f', '#ffd24a', '#7dff8a', '#8ab4ff']) g.world.puffs.add(new THREE.Vector3(tp.x, tp.y + 2.2, tp.z), { n: 3, col: c, glow: c, size: 0.07, spread: 1.6, up: 1.4, life: 0.9 }); tone(1200, 0.06, 'triangle', 0.03, 400); G2.say = { text: '🎉', t: 0 }; }
    else if (doB) { G2.cd = 0.8; popText(g, near, 'BOO!', COLORS[u.seat], 0.7); emote(near.toy, 'gasp', 0.4); babble(u.char, 2); G2.say = { text: 'BOO!', t: 0 }; }
  }
}
function ghostDraw(g) {
  if (g.teams) return;   // (drawn during the finish too, for the sticky note)
  for (const u of g.us) {
    const G2 = u.ghost; if (!G2) continue;
    const bob = Math.sin(G2.t * 3 + u.seat) * 0.15; let [sx, sy] = toScreen(new THREE.Vector3(G2.x, (u.fs ? u.fs.y0 : 0) + 1.5 + bob, G2.z)); sx = clamp(sx, 60, W - 60); sy = clamp(sy, 90, H - 130); const col = COLORS[u.seat];
    const a = Math.min(1, G2.t * 2); ctx.save(); ctx.globalAlpha = 0.78 * a;
    // a little sheet ghost with a wavy hem
    ctx.beginPath(); ctx.moveTo(sx - 24, sy + 22); ctx.lineTo(sx - 24, sy - 6); ctx.arc(sx, sy - 6, 24, Math.PI, 0); ctx.lineTo(sx + 24, sy + 22);
    for (let k = 0; k < 4; k++) ctx.quadraticCurveTo(sx + 18 - k * 12, sy + 30 + (k % 2 ? -6 : 4) + Math.sin(G2.t * 6 + k) * 3, sx + 12 - k * 12, sy + 22);
    ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke();
    const pt = typeof portraitFor === 'function' ? portraitFor(u.char, SEATS[u.seat].look) : null;
    if (pt) { ctx.save(); ctx.beginPath(); ctx.arc(sx, sy - 4, 17, 0, 7); ctx.clip(); ctx.globalAlpha = 0.8 * a; ctx.drawImage(pt, sx - 17, sy - 21, 34, 34); ctx.restore(); }
    txt(SEATS[u.seat].cpu ? 'CPU' : 'P' + (u.seat + 1), sx, sy - 42, 15, col, 'center', 4);
    if (!SEATS[u.seat].cpu && G2.t < 4) txt('A 🎉  B boo', sx, sy + 44, 12, '#fff', 'center', 3);
    if (u.note && g.done) { ctx.save(); ctx.translate(sx + 4, sy - 4); ctx.rotate(-0.15); ctx.fillStyle = '#ffe66b'; ctx.fillRect(-30, -22, 60, 40); txt('TRY', 0, -10, 13, INK, 'center', 0); txt('AGAIN!', 0, 6, 13, INK, 'center', 0); ctx.restore(); }
    if (G2.say && (G2.say.t += 1 / 60) < 0.9) txt(G2.say.text, sx + 30, sy - 30 - G2.say.t * 20, 20, col, 'left', 5);
    ctx.restore();
  }
}
// the sign held up during the pause, and dizzy stars after the splat
function fallShowDraw(g) {
  for (const u of g.us) {
    const f = u.fs; if (!f || f.done || !u.toy || f.vac) continue;
    const q = u.toy.root.position;
    if (f.phase === 0) {
      const [sx, sy] = toScreen(new THREE.Vector3(q.x, q.y + 2.3, q.z)), pop = Math.min(1, f.t / 0.12);
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.sin(f.t * 12) * 0.08); ctx.scale(pop, pop);
      ctx.fillStyle = '#6b4a2a'; ctx.fillRect(-3, 0, 6, 30);
      ctx.font = `bold ${fsz(18)}px ${FONT}`; const w = ctx.measureText(f.E.sign).width + 22;
      panel(-w / 2, -30, w, 34, '#fff4e0', INK, 6, 3); txt(f.E.sign, 0, -13, 18, INK);
      ctx.restore();
    } else if (f.twinkled) {
      const [sx, sy] = toScreen(new THREE.Vector3(...f.tw)), k = (f.t - f.twinkled) / 0.9, r = 26 * Math.sin(Math.min(1, k) * Math.PI);
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(k * 3); ctx.fillStyle = '#fff6b0'; ctx.strokeStyle = COLORS[u.seat]; ctx.lineWidth = 3; ctx.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr2 = i % 2 ? r * 0.3 : r; ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); }
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    } else if (f.landed) {
      const [sx, sy] = toScreen(new THREE.Vector3(q.x, f.landY + 0.9, q.z));
      for (let k = 0; k < 3; k++) { const a = T * 5 + k * 2.1; txt('★', sx + Math.cos(a) * 26, sy + Math.sin(a) * 9, 18, '#ffe14a', 'center', 4); }
    }
  }
}

// --- instant replay: the 3D view is copied into a small ring of frames; a knock-out plays back the last moment in a box
const RP = { on: !TEST || Q.has('replay'), W: 384, H: 216, ring: [], i: 0, every: 0, cur: null };
function replayCapture() {
  if (!RP.on || !IN_MINI || !window.__g || window.__g.done) return;
  if ((RP.every = (RP.every + 1) % 2)) return;                 // every other frame is plenty
  const g = window.__g;
  let fr = RP.ring[RP.i]; if (!fr) { fr = RP.ring[RP.i] = { c: document.createElement('canvas'), pos: {} }; fr.c.width = RP.W; fr.c.height = RP.H; }
  try { fr.c.getContext('2d').drawImage(glc, ...glcMid(), 0, 0, RP.W, RP.H); } catch (e) { RP.on = false; return; }
  fr.pos = {}; for (const u of g.us) if (u.toy && u.toy.root.visible) { const q = u.toy.root.position; fr.pos[u.seat] = toScreen(new THREE.Vector3(q.x, q.y + 0.7, q.z)); }
  fr.g = g; fr.n = (RP.n = (RP.n || 0) + 1); RP.i = (RP.i + 1) % 30;
  const r = RP.cur; if (r && r.after > 0) { r.frames.push(copyFrame(fr)); r.after--; if (r.after === 0) highlightKeep(r.g, r.frames, r.seat); }
}
function copyFrame(fr) { const c = document.createElement('canvas'); c.width = RP.W; c.height = RP.H; c.getContext('2d').drawImage(fr.c, 0, 0); return { c, pos: Object.assign({}, fr.pos) }; }
function replayStart(g, u) {
  if (!RP.on || g.teams || g.school || (RP.cur && RP.cur.g === g)) return;
  const past = RP.ring.filter(f => f && f.n && f.g === g).sort((a, b) => a.n - b.n).slice(-26).map(copyFrame);
  if (past.length < 6) return;
  RP.cur = { g, seat: u.seat, frames: past, after: 12, t: 0, doneT: 0 };
}
function replayDraw(g) {
  const r = RP.cur; if (!r || r.g !== g || (g.done && g.photo)) return;      // the finish has its own photo and reel
  if (r.after > 0 && !g.done) return;                          // still recording the launch
  r.t += 1 / 60; const n = r.frames.length, k = Math.min(n - 1, Math.floor(r.t * 30 * 0.6));
  if (r.t * 30 * 0.6 > n + 12) { RP.cur = null; return; }
  const fr = r.frames[k], s = RP.W / W, p = fr.pos[r.seat] || [W / 2, H / 2], zw = RP.W / 1.6, zh = RP.H / 1.6;
  const cx = clamp(p[0] * s - zw / 2, 0, RP.W - zw), cy = clamp(p[1] * s - zh / 2, 0, RP.H - zh);
  const bw = 330, bh = 186, bx = W - bw - 18, by = 150, col = COLORS[r.seat];
  ctx.save(); panel(bx - 6, by - 6, bw + 12, bh + 12, '#1a120c', col, 12, 5);
  ctx.drawImage(fr.c, cx, cy, zw, zh, bx, by, bw, bh);
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = by; y < by + bh; y += 4) ctx.fillRect(bx, y, bw, 1.5);   // a bit of old-TV scanline
  if ((T * 2) % 2 < 1.2) { ctx.beginPath(); ctx.arc(bx + 18, by + 18, 7, 0, 7); ctx.fillStyle = '#ff3b2f'; ctx.fill(); }
  txt('REPLAY', bx + 32, by + 18, 18, '#fff', 'left', 4);
  txt('slow-mo', bx + bw - 10, by + bh - 14, 13, '#e9dcc2', 'right', 3);
  ctx.restore();
}

// ---- getting vacuumed (Vacuum Cleaner): grabbed at the nozzle, stretched like a noodle, slurped in, a lump rattles down the hose ----
// per toy: what it sounds like rattling down the hose
const HOSE_SOUND = { coin: [2100, 'triangle'], clip: [1500, 'triangle'], battery: [900, 'sawtooth'], remote: [1800, 'square'], charger: [700, 'square'], crayon: [500, 'triangle'], earbud: [140, 'sine'] };
function vacuumGrab(g, u, h, mouth) {
  const t = u.toy; if (!t) return;
  const dir = h.axis === 'x' ? [h.dir, 0] : [0, h.dir];
  u.fs = { vac: true, t: 0, phase: 1, h, mouth, dir, s0: t.root.scale.x, done: false, E: FALLSTYLE[u.char] || FALLSTYLE.remote, y0: 0, ox: 0, oz: 0, dx: 0, dz: 0, rattle: 0 };
  if (g.outBanner && g.outBanner.u === u) g.outBanner.verb = ' GOT VACUUMED!';
  tone(300, 0.5, 'sawtooth', 0.04, 900);                   // the rising slurp
}
function vacShowPre(g, u, t, dt) {
  const f = u.fs; f.t += dt;
  const [mx, my] = f.mouth(), [dx, dz] = f.dir, mxw = (mx - g.CX) * S3, mzw = (my - g.CY) * S3;
  const yaw = Math.atan2(dx, dz);
  if (f.t < 0.42) {
    // stuck at the nozzle, being pulled in backwards: stretched, rattling, arms out
    const k = f.t / 0.42, jit = 0.05;
    t.root.position.set(mxw + dx * (0.75 - k * 0.2) + rand(-jit, jit), 0.3 + k * 0.15, mzw + dz * (0.75 - k * 0.2) + rand(-jit, jit));
    u.face = [dx, dz]; t.yaw = yaw;
    t.stretch = [1 - 0.25 * k, 1 + 0.1 * k, 1 + 0.9 * k];        // stretched like a noodle (on the body, so the joints follow)
    t.root.rotation.x = -0.5 * k;
    return true;
  }
  if (f.t < 0.78) {
    // SHLOOP: spun and squeezed into the nozzle
    const k = (f.t - 0.42) / 0.36, e = k * k;
    if (!f.slurped) { f.slurped = true; popText(g, u, 'SHLOOP!', COLORS[u.seat], 1.1); babble(u.char, 2); }
    t.root.position.set(mxw + dx * 0.55 * (1 - e) - dx * 0.2 * e, 0.45, mzw + dz * 0.55 * (1 - e) - dz * 0.2 * e);
    t.yaw = yaw + e * 9;
    const w = Math.max(0.03, 1 - e);
    t.stretch = [0.75 * w, 1.1 * w, (1.9 + 1.5 * e) * w];
    return true;
  }
  if (!f.gulped) {
    // gulp: the toy is gone, the vacuum head bulges, and a lump sets off down the hose
    f.gulped = true; t.root.visible = false; t.stretch = null; t.root.rotation.x = 0;
    tone(160, 0.35, 'sine', 0.09, -90); noise(0.2, 0.08, 400); SHAKE = Math.max(SHAKE, 5);
    if (g.world && g.world.puffs) g.world.puffs.add(new THREE.Vector3(mxw + dx * 0.6, 0.4, mzw + dz * 0.6), { n: 10, col: '#e9dcc8', size: 0.13, spread: 2.2, up: 1.2 });
    if (f.h.mesh) {
      const lump = new THREE.Mesh(GEO.sphereLo || new THREE.SphereGeometry(1, 12, 8), mat(f.E.trail[0] === '#2a1d14' ? '#5a5f6a' : '#4c5462', { r: 0.5, cc: 0.4 }));
      lump.scale.set(0.8, 0.66, 0.66); lump.position.set(-0.8, 0.55, 0); f.h.mesh.add(lump); f.lump = lump;
      f.h.mesh.scale.set(1.18, 1.18, 1);
    }
  }
  t.root.visible = false;
  // the lump travels down the hose, bulging the rings as it passes, rattling like the toy inside
  const k = (f.t - 0.78) / 1.0;
  if (f.h.mesh) f.h.mesh.scale.set(1 + Math.max(0, 0.18 - (f.t - 0.78)), 1 + Math.max(0, 0.18 - (f.t - 0.78)), 1);
  if (f.lump && k < 1) {
    const lx = -0.8 - k * 14; f.lump.position.x = lx;
    for (const r of f.h.rings || []) { const d = Math.abs(r.position.x - lx); r.scale.setScalar(1 + Math.max(0, 1 - d / 1.1) * 0.6); }
    f.rattle -= dt;
    if (f.rattle <= 0) { f.rattle = 0.11; const S = HOSE_SOUND[u.char]; if (S) tone(S[0] * rand(0.9, 1.1), 0.05, S[1], 0.03); else tone(rand(110, 160), 0.07, 'square', 0.04, -40); }
  }
  if (k >= 1 && !f.done) {
    if (f.lump) { f.lump.parent && f.lump.parent.remove(f.lump); f.lump = null; }
    for (const r of f.h.rings || []) r.scale.setScalar(1);
    if (f.h.mesh) popText(g, { x: mx, y: my }, '*BURP*', '#e9dcc8', 0.8);
    tone(90, 0.3, 'sawtooth', 0.05, -30);
    f.done = true; f.ox = mxw + dx * 1.5; f.oz = mzw + dz * 1.5; ghostStart(g, u);
  }
  return true;
}
