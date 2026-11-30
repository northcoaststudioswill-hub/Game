// ---- v3.0: clobbering, party-brawler style ----
// Hold X to wind up a haymaker (a full charge sends a toy flying), knock a toy silly twice and it goes floppy
// (KNOCKED OUT) so others can carry it over their head and throw it, plus heavier-feeling hits.
const HAY_MIN = 0.22, HAY_FULL = 0.85;

// before the punch code each frame: turns a held X into a charge, and its release into a haymaker
function clobberCharge(g, u, c, dt, o) {
  if (!o.grab || o.noPunch) return;
  const can = !u.holding && !(u.stun > 0) && !(u.z > 0) && !u.heldBy;
  if (SEATS[u.seat].cpu) {
    if (u.ai.charge > 0 && can) { u.ai.charge -= dt; c.punchHold = u.ai.charge > 0; c.punch = false; if (!(u.charge > 0) && (u.punchCd || 0) <= 0) u.charge = 0.001; }
    else c.punchHold = false;
  }
  if (!can) { u.charge = 0; if (u.toy) u.toy.windup = 0; return; }
  if (c.punch && !(u.charge > 0) && (u.punchCd || 0) <= 0) { u.charge = 0.001; c.punch = false; }
  if (u.charge > 0) {
    if (c.punchHold) {
      const was = u.charge; u.charge += dt;
      c.x *= 0.45; c.y *= 0.45; c.dash = false;                         // slow while winding up
      if (u.charge > HAY_MIN && Math.floor(was * 8) !== Math.floor(u.charge * 8) && u.charge < HAY_FULL + 0.1) tone(300 + u.charge * 500, 0.05, 'triangle', 0.025);
      if (was < HAY_FULL && u.charge >= HAY_FULL) { tone(1200, 0.12, 'square', 0.03); popText(g, u, 'FULL!', COLORS[u.seat], 0.6); }
      if (u.toy) u.toy.windup = clamp((u.charge - 0.08) / HAY_FULL, 0, 1);
      if (u.charge > 2.2) { u.charge = HAY_FULL; c.punchHold = false; }     // don't hold forever
      if (c.punchHold) return;
    }
    // released
    const k = clamp((u.charge - HAY_MIN) / (HAY_FULL - HAY_MIN), 0, 1);
    u.hayPow = u.charge >= HAY_MIN ? 1.4 + 1.6 * k : 0; u.hayK = k;
    u.charge = 0; if (u.toy) u.toy.windup = 0; c.punch = true;
  }
}
// a CPU decides to wind one up instead of jabbing
function cpuMaybeCharge(u) { if (Math.random() < 0.3 * ((CPUSTYLE[u.char] || { aggro: 1 }).aggro)) { u.ai.charge = rand(0.45, 1.0); return true; } return false; }

// a haymaker landed
function hayHit(g, u, v, nx, ny) {
  window.__hay = (window.__hay || 0) + 1;
  const k = u.hayK || 0;
  if (kbOf(v) > 0) { v.z = Math.max(v.z, 4); v.vz = 260 + 380 * k; v.stun = Math.max(v.stun, 0.8 + 0.8 * k); v.knock = [nx, ny]; }
  SHAKE = Math.max(SHAKE, 10 + 14 * k); slowmo(0.15 + 0.35 * k); sfx('kick'); noise(0.12, 0.12, 250);
  popText(g, v, k > 0.9 ? pick(['WHAM!!', 'KA-BLAM!', 'BONK!!']) : pick(['WHAM!', 'POW!']), '#ffcf3a', 1 + 0.5 * k);
  impactRing(g, v.x, v.y, '#fff2b0', 1 + k);
  g.world.puffs.add(new THREE.Vector3((v.x - g.CX) * S3, 0.8, (v.y - g.CY) * S3), { n: 14 + 10 * k, col: '#fff2b0', glow: '#ffb020', size: 0.12, spread: 3 + 3 * k, up: 2.5 });
  if (k > 0.6) g.punchIn = { x: v.x, y: v.y, t: 0.5 };
  if (k > 0.9 || v.dizzy > 0) floppy(g, v);
}

// dizzy build-up: the old three-hits-and-DIZZY, and a second dizzy soon after knocks the toy out cold
function dazeHit(g, v) {
  v.daze = 0;
  if (v.lastDizzy && T - v.lastDizzy < 7) { floppy(g, v); return; }
  v.lastDizzy = T; v.stun = 1.7; v.dizzy = 1.7; if (v.holding) releaseHeld(v, v.holding, 100); sfx('event'); slowmo(0.3); popText(g, v, 'DIZZY!', '#ffd23f');
}
function floppy(g, v) {
  if (v.ko > 0 || !v.alive || v.out >= 0) return;
  window.__ko = (window.__ko || 0) + 1; v.ko = 3.2; v.stun = 3.2; v.dizzy = 0; v.lastDizzy = 0; if (v.holding) releaseHeld(v, v.holding, 80);
  popText(g, v, 'KNOCKED OUT!', '#ff7ab0', 1.1); babble(v.char, 2); tone(500, 0.6, 'triangle', 0.05, -380);
  if (v.toy) setMood(v.toy, 'ko');
}
// every frame for each runner: the knock-out timer, and the toy wakes up shaking it off
function koTick(g, u, dt) {
  if (!(u.ko > 0)) return;
  u.ko -= dt; u.stun = Math.max(u.stun, u.heldBy ? 0 : Math.min(u.ko, 3.2));
  if (u.ko <= 0) { u.ko = 0; u.stun = 0.2; popText(g, u, pick(['HUH?', 'WHERE AM I?', 'WHO DID THAT?']), '#e9e4ff', 0.7); if (u.toy) toyAct(u.toy, 'getup'); }
}
// CPUs love a knocked-out toy: go pick it up, then throw it toward the nearest edge
function cpuClobber(g, u, c) {
  if (u.holding) {
    if (u.holding.ko > 0 && u.holdT > 0.7 && g.edgeDist) {
      let best = null, bd = 1e9;
      for (let a = 0; a < 8; a++) { const dx = Math.cos(a * Math.PI / 4), dy = Math.sin(a * Math.PI / 4), e = g.edgeDist({ x: u.x + dx * 140, y: u.y + dy * 140 }); if (e < bd) { bd = e; best = [dx, dy]; } }
      if (best) { u.face = best; c.x = best[0]; c.y = best[1]; if (u.holdT > 1.1) c.grab = true; }
    }
    return;
  }
  let tgt = null, td = 230;
  for (const v of g.us) { if (v === u || !(v.ko > 0) || v.heldBy || !v.alive || v.out >= 0) continue; const d = Math.hypot(v.x - u.x, v.y - u.y); if (d < td) { td = d; tgt = v; } }
  if (!tgt) return;
  const dx = tgt.x - u.x, dy = tgt.y - u.y, d = td || 1;
  c.x = dx / d; c.y = dy / d; u.face = [dx / d, dy / d]; if (d < 78) c.grab = true;
}

// --- the look: wind-up ring, knocked-out stars and Zs, impact rings on the floor, the camera punch-in
function impactRing(g, x, y, col, size = 1) { (g.rings = g.rings || []).push({ x, y, col, size, t: 0 }); }
function clobberDraw(g) {
  for (const u of g.us) {
    if (!u.toy || !u.alive || u.out >= 0) continue;
    const q = u.toy.root.position;
    if (u.charge > 0.08) {
      const k = clamp((u.charge - 0.08) / HAY_FULL, 0, 1), [sx, sy] = toScreen(new THREE.Vector3(q.x, q.y + 0.05, q.z)), [, sy2] = toScreen(new THREE.Vector3(q.x, q.y + 0.05, q.z + 0.7));
      const full = k >= 1, r = 26 + 24 * k + (full ? Math.sin(T * 30) * 3 : 0), ry = Math.max(8, Math.abs(sy2 - sy) * 0.9) * r / 40;
      ctx.save(); ctx.lineWidth = 4 + 4 * k; ctx.strokeStyle = full ? '#ffe680' : COLORS[u.seat]; ctx.globalAlpha = 0.5 + 0.5 * k;
      ctx.beginPath(); ctx.ellipse(sx, sy, r, ry, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke(); ctx.restore();
    }
    if (u.ko > 0) {
      const [sx, sy] = toScreen(new THREE.Vector3(q.x, q.y + 1.9, q.z));
      for (let k = 0; k < 3; k++) { const a = T * 4 + k * 2.1; txt('★', sx + Math.cos(a) * 28, sy + Math.sin(a) * 10, 18, '#ffe14a', 'center', 4); }
      txt('z', sx + 20 + Math.sin(T * 2) * 4, sy - 18 - (T * 20) % 20, 16, '#c9c0ff', 'center', 4);
      if (!u.heldBy) { rr(sx - 30, sy + 14, 60, 8, 4); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill(); rr(sx - 30, sy + 14, 60 * u.ko / 3.2, 8, 4); ctx.fillStyle = '#ff7ab0'; ctx.fill(); }
    }
  }
  g.rings = (g.rings || []).filter(r => (r.t += 1 / 60) < 0.4);
  for (const r of g.rings) {
    const [sx, sy] = toScreen(new THREE.Vector3((r.x - g.CX) * S3, 0.05, (r.y - g.CY) * S3)), k = r.t / 0.4, R = (20 + 90 * k) * r.size;
    ctx.save(); ctx.globalAlpha = 1 - k; ctx.lineWidth = 6 * (1 - k) + 1; ctx.strokeStyle = r.col; ctx.beginPath(); ctx.ellipse(sx, sy, R, R * 0.4, 0, 0, 7); ctx.stroke(); ctx.restore();
  }
}
// the wind-up pose: leans back and twists away, trembling at full power (called from actTick)
function windupPose(t) {
  const k = t.windup || 0; if (k <= 0) return;
  t.wob.rotation.x -= 0.35 * k; t.root.rotation.y -= 0.6 * k;
  if (k >= 1) t.wob.position.x += Math.sin(T * 60) * 0.02;
  const q = 1 - 0.1 * k; t.wob.scale.y *= q;
}
