// ---- minigames ----
// Each minigame: { name, kind, how, controls, create(seats) -> game }
// game: update(dt), draw(), done (bool), ranks: {seat: place} with 0 = best (ties share a place)

// shared top-down movers: steering velocity + knockback velocity
function makeRunner(seat, x, y) {
  return { seat, x, y, mvx: 0, mvy: 0, kx: 0, ky: 0, r: 24, alive: true, out: -1, falling: 0, dashCd: 0.4, dashT: 0,
    face: [1, 0], char: SEATS[seat].char, ai: { t: 0, dx: 0, dy: 0, dash: false } };
}
function runnerInput(u, dt, aiFn) {
  if (SEATS[u.seat].cpu) {
    u.ai.t -= dt;
    if (u.ai.t <= 0) { aiFn(u); u.ai.t = rand(0.12, 0.24); }
    const d = u.ai.dash; u.ai.dash = false;
    return { x: u.ai.dx, y: u.ai.dy, dash: d };
  }
  const i = sin(u.seat); return { x: i.x, y: i.y, dash: i.ap };
}
function stepRunners(us, dt, aiFn, opts = {}) {
  const maxV = opts.maxV || 270, dashP = opts.dash || 430;
  for (const u of us) {
    if (!u.alive || u.falling) continue;
    const c = runnerInput(u, dt, aiFn);
    let m = Math.hypot(c.x, c.y); if (m > 1) { c.x /= m; c.y /= m; m = 1; }
    if (m > 0.15) u.face = [c.x / m, c.y / m];
    const k = Math.min(1, 9 * dt);
    u.mvx += (c.x * maxV - u.mvx) * k; u.mvy += (c.y * maxV - u.mvy) * k;
    u.dashCd -= dt; u.dashT -= dt;
    if (c.dash && u.dashCd <= 0) { u.kx += u.face[0] * dashP; u.ky += u.face[1] * dashP; u.dashCd = 0.95; u.dashT = 0.28; sfx('dash'); }
    const kd = Math.exp(-3.2 * dt); u.kx *= kd; u.ky *= kd;
    u.x += (u.mvx + u.kx) * dt; u.y += (u.mvy + u.ky) * dt;
  }
  // bumps: dashing hits much harder (this is where people get thrown off)
  for (let i = 0; i < us.length; i++) for (let j = i + 1; j < us.length; j++) {
    const a = us[i], b = us[j];
    if (!a.alive || !b.alive || a.falling || b.falling) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = a.r + b.r;
    if (d >= min || d < 0.001) continue;
    const nx = dx / d, ny = dy / d, ov = (min - d) / 2;
    a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
    const pa = 120 + (a.dashT > 0 ? 470 : 0), pb = 120 + (b.dashT > 0 ? 470 : 0);
    b.kx += nx * pa; b.ky += ny * pa; a.kx -= nx * pb; a.ky -= ny * pb;
    if (a.dashT > 0) a.dashT = 0; if (b.dashT > 0) b.dashT = 0;
    if (pa > 300 || pb > 300) { sfx('bump'); SHAKE = Math.max(SHAKE, 5); }
  }
}
function knockOut(g, u) { if (u.out >= 0) return; u.out = g.t; u.falling = 0.001; }
// places from knock-out times: survivors share 1st; the rest by how long they lasted
function placesFrom(us) {
  const ranks = {};
  const surv = us.filter(u => u.out < 0);
  surv.forEach(u => ranks[u.seat] = 0);
  const outs = us.filter(u => u.out >= 0).sort((a, b) => b.out - a.out);
  let place = surv.length, prev = null, prevPlace = 0;
  outs.forEach((u, i) => {
    let p = place + i;
    if (prev && Math.abs(prev.out - u.out) < 0.05) p = prevPlace;
    if (!surv.length && i === 0) p = 0;
    ranks[u.seat] = p; prev = u; prevPlace = p;
  });
  return ranks;
}
function drawRunner(u, extra = {}) {
  if (!u.alive) return;
  let s = 0.72, rot = 0;
  if (u.falling) { const k = Math.min(1, u.falling / 0.6); s *= 1 - k * 0.85; rot = k * 6; }
  ctx.save(); ctx.translate(u.x, u.y);
  if (!u.falling) { ctx.beginPath(); ctx.ellipse(0, 22, 26, 9, 0, 0, 7); ctx.fillStyle = COLORS[u.seat]; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1; ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.rotate(rot);
  const mood = u.falling ? 'shock' : u.dashT > 0 ? 'big' : extra.mood || 'happy';
  drawChar(u.char, 0, -6, s, { look: u.face, mood, walk: Math.hypot(u.mvx, u.mvy) > 40, seed: u.seat * 2, noShadow: true, flip: u.face[0] < -0.2 });
  ctx.restore();
  if (!u.falling) { txt('P' + (u.seat + 1), u.x, u.y - 52, 15, COLORS[u.seat], 'center', 4); }
}

const MINIS = {};

// ---------- Spinning Fidget (ring-out) ----------
MINIS.fidget = {
  name: 'Spinning Fidget', kind: 'RING-OUT',
  how: 'Stay on the fidget spinner. It spins faster and faster. Dash into the others to fling them off. Last one on wins.',
  controls: [['stick', 'Move'], ['A', 'Dash / shove']],
  create(seats) {
    const CX = 640, CY = 392, HUB = 140, L = 232, HW = 60, LOBE = 88;
    const g = { t: 0, th: -Math.PI / 2, w: 0.45, dir: 1, flipped: false, limit: 45, done: false, ranks: null, banner: null, us: [] };
    const n = seats.length;
    seats.forEach((s, i) => { const a = -Math.PI / 2 + Math.PI / 4 + i * 2 * Math.PI / n; g.us.push(makeRunner(s, CX + Math.cos(a) * 92, CY + Math.sin(a) * 92)); });
    g.us.forEach(u => u.dashCd = 2.5);   // a moment to find your feet before shoving starts
    const margin = (x, y, th = g.th) => {
      const dx = x - CX, dy = y - CY; let m = HUB - Math.hypot(dx, dy);
      for (let k = 0; k < 3; k++) {
        const a = th + k * 2 * Math.PI / 3, ax = Math.cos(a), ay = Math.sin(a);
        const t = clamp(dx * ax + dy * ay, 0, L), px = ax * t, py = ay * t;
        m = Math.max(m, HW - Math.hypot(dx - px, dy - py), LOBE - Math.hypot(dx - ax * L, dy - ay * L));
      }
      return m;
    };
    g.margin = margin;
    const ai = u => {
      const foes = g.us.filter(o => o !== u && o.alive && !o.falling);
      let best = null, bs = -1e9;
      const here = margin(u.x, u.y);
      for (let k = 0; k < 16; k++) {
        const a = k * Math.PI / 8, dx = Math.cos(a), dy = Math.sin(a);
        const nx = u.x + dx * 80, ny = u.y + dy * 80;
        // where that spot will be once the spinner turns a bit more
        const mg = margin(nx, ny, g.th + g.w * g.dir * 0.3);
        let sc = Math.min(mg, 60) * 2 - Math.hypot(nx - CX, ny - CY) * 0.12 * g.w;
        if (mg < 10) sc -= 400;
        for (const f of foes) { const d = Math.hypot(f.x - nx, f.y - ny); if (here > 35) sc += Math.max(0, 140 - d) * 0.35; }
        sc += rand(0, 12);
        if (sc > bs) { bs = sc; best = [dx, dy]; }
      }
      u.ai.dx = best[0]; u.ai.dy = best[1];
      for (const f of foes) {
        const dx = f.x - u.x, dy = f.y - u.y, d = Math.hypot(dx, dy);
        if (g.t > 2.5 && d < 92 && here > 32 && margin(f.x, f.y) < 70 && Math.random() < 0.22) {
          u.ai.dx = dx / d; u.ai.dy = dy / d; u.face = [dx / d, dy / d]; u.ai.dash = true; break;
        }
      }
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt;
      g.w = Math.min(2.9, 0.45 + g.t * 0.065);
      if (!g.sudden && g.t > 25) { g.sudden = true; g.banner = { text: 'HOLD ON!', t: 1.4 }; sfx('whoosh'); }
      if (!g.flipped && g.t > 15) { g.flipped = true; g.dir = -1; g.banner = { text: 'REVERSE!', t: 1.4 }; sfx('whoosh'); }
      const ang = g.w * g.dir * dt; g.th += ang;
      const c = Math.cos(ang), s = Math.sin(ang);
      for (const u of g.us) {
        if (!u.alive || u.falling) continue;
        const dx = u.x - CX, dy = u.y - CY, r = Math.hypot(dx, dy) || 1;
        u.x = CX + dx * c - dy * s; u.y = CY + dx * s + dy * c;            // carried by the spin
        const cf = g.w * g.w * r * (0.3 + Math.max(0, g.t - 25) * 0.045) * dt; u.kx += dx / r * cf; u.ky += dy / r * cf; // flung outward
      }
      stepRunners(g.us, dt, ai);
      for (const u of g.us) {
        if (!u.alive) continue;
        if (u.falling) { u.falling += dt; u.x += u.kx * dt * 0.4; u.y += u.ky * dt * 0.4; if (u.falling > 0.6) u.alive = false; continue; }
        if (margin(u.x, u.y) < -6) { knockOut(g, u); sfx('fall'); }
      }
      if (g.banner) { g.banner.t -= dt; if (g.banner.t <= 0) g.banner = null; }
      const standing = g.us.filter(u => u.out < 0).length;
      const settling = g.us.some(u => u.alive && u.falling);
      if ((standing <= 1 && !settling) || g.t >= g.limit) { g.done = true; g.ranks = placesFrom(g.us); }
    };
    g.draw = () => {
      // far-below floor
      ctx.fillStyle = '#3b2617'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3;
      for (let y = 20; y < H; y += 46) { ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(400, y + 12, 800, y - 12, W, y + 6); ctx.stroke(); }
      const shape = (ox, oy) => {
        for (let k = 0; k < 3; k++) {
          const a = g.th + k * 2 * Math.PI / 3, ax = Math.cos(a), ay = Math.sin(a);
          ctx.save(); ctx.translate(CX + ox, CY + oy); ctx.rotate(a);
          ctx.beginPath(); ctx.rect(0, -HW, L, HW * 2); ctx.arc(L, 0, LOBE, 0, 7); ctx.fill(); ctx.restore();
        }
        ctx.beginPath(); ctx.arc(CX + ox, CY + oy, HUB, 0, 7); ctx.fill();
      };
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; shape(18, 26);
      ctx.fillStyle = INK; ctx.save(); ctx.translate(0, 0);
      // outline by drawing slightly larger
      for (let k = 0; k < 3; k++) {
        const a = g.th + k * 2 * Math.PI / 3;
        ctx.save(); ctx.translate(CX, CY); ctx.rotate(a); ctx.beginPath(); ctx.rect(0, -HW - 4, L, HW * 2 + 8); ctx.arc(L, 0, LOBE + 4, 0, 7); ctx.fill(); ctx.restore();
      }
      ctx.beginPath(); ctx.arc(CX, CY, HUB + 4, 0, 7); ctx.fill(); ctx.restore();
      ctx.fillStyle = g.t > 35 ? '#ff6f5e' : '#2fc1b3'; shape(0, 0);
      for (let k = 0; k < 3; k++) {
        const a = g.th + k * 2 * Math.PI / 3, lx = CX + Math.cos(a) * L, ly = CY + Math.sin(a) * L;
        ctx.beginPath(); ctx.arc(lx, ly, 40, 0, 7); ctx.fillStyle = '#5c6670'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
        ctx.beginPath(); ctx.arc(lx, ly, 26, 0, 7); ctx.fillStyle = '#c9d1d8'; ctx.fill();
      }
      ctx.beginPath(); ctx.arc(CX, CY, 46, 0, 7); ctx.fillStyle = '#5c6670'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(CX, CY, 30, 0, 7); ctx.fillStyle = '#e2e7ea'; ctx.fill();
      // spin streaks
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4;
      for (let k = 0; k < 3; k++) { const a = g.th + k * 2 * Math.PI / 3 - 0.5 * g.dir; ctx.beginPath(); ctx.arc(CX, CY, L + 40, a, a + 0.35 * g.w * g.dir, g.dir < 0); ctx.stroke(); }
      [...g.us].sort((a, b) => a.y - b.y).forEach(u => drawRunner(u));
      if (g.banner) txt(g.banner.text, W / 2, 140, 64, '#ffd23f', 'center', 10);
      txt('SPIN ' + Math.round(g.w * 40) + '%', W - 30, H - 30, 22, '#fff', 'right', 5);
    };
    return g;
  },
};

// ---------- Vacuum Cleaner (survive the stage) ----------
MINIS.vacuum = {
  name: 'Vacuum Cleaner', kind: 'SURVIVE',
  how: 'Someone is vacuuming the drawer! Stay out of the nozzle\'s path. It pulls you in when you get close. Dash to break free. Last one left wins.',
  controls: [['stick', 'Move'], ['A', 'Dash (break free, or bump someone in)']],
  create(seats) {
    const FX = 110, FY = 120, FW = 1060, FH = 560;
    const g = { t: 0, limit: 40, done: false, ranks: null, us: [], heads: [], warn: [], next: 1.6, specks: [] };
    for (let i = 0; i < 60; i++) g.specks.push([FX + rand(0, FW), FY + rand(0, FH), rand(1, 3)]);
    const n = seats.length;
    seats.forEach((s, i) => g.us.push(makeRunner(s, FX + FW * (i + 1) / (n + 1), FY + FH / 2)));
    const PULL = 240, BAR = 20;
    const nearest = (h, x, y) => {        // closest point on a head's mouth bar
      if (h.axis === 'x') return [h.pos, clamp(y, h.c - h.span, h.c + h.span)];
      return [clamp(x, h.c - h.span, h.c + h.span), h.pos];
    };
    const danger = (x, y, ahead) => {
      let d = 0;
      for (const h of g.heads) {
        const fake = { ...h, pos: h.pos + h.dir * h.speed * ahead };
        const [px, py] = nearest(fake, x, y), dd = Math.hypot(x - px, y - py);
        if (dd < PULL + 60) d += (PULL + 60 - dd) * 3;
      }
      for (const w of g.warn) {
        const inLane = w.axis === 'x' ? Math.abs(y - w.c) < w.span + 40 : Math.abs(x - w.c) < w.span + 40;
        if (inLane) d += 120;
      }
      return d;
    };
    const ai = u => {
      let best = [0, 0], bs = -1e9;
      for (let k = 0; k < 17; k++) {
        const a = k * Math.PI / 8, dx = k === 16 ? 0 : Math.cos(a), dy = k === 16 ? 0 : Math.sin(a);
        const nx = clamp(u.x + dx * 110, FX + 30, FX + FW - 30), ny = clamp(u.y + dy * 110, FY + 30, FY + FH - 30);
        let sc = -danger(nx, ny, 0.45) - Math.hypot(nx - (FX + FW / 2), ny - (FY + FH / 2)) * 0.05 + rand(0, 20);
        if (sc > bs) { bs = sc; best = [dx, dy]; }
      }
      u.ai.dx = best[0]; u.ai.dy = best[1];
      if (u.pulled > 600 && (best[0] || best[1]) && Math.random() < 0.7) { u.face = best; u.ai.dash = true; }
      else {
        for (const f of g.us) {
          if (f === u || !f.alive || f.falling) continue;
          const dx = f.x - u.x, dy = f.y - u.y, d = Math.hypot(dx, dy);
          if (d < 90 && danger(f.x, f.y, 0.2) > 200 && danger(u.x, u.y, 0.3) < 60 && Math.random() < 0.4) { u.face = [dx / d, dy / d]; u.ai.dash = true; break; }
        }
      }
    };
    const spawn = () => {
      const axis = Math.random() < 0.55 ? 'x' : 'y', dir = Math.random() < 0.5 ? 1 : -1;
      const span = Math.min(250, 110 + g.t * 4.5);
      const c = axis === 'x' ? rand(FY + span * 0.5, FY + FH - span * 0.5) : rand(FX + span * 0.5, FX + FW - span * 0.5);
      g.warn.push({ axis, dir, span, c, t: 1.0, speed: 180 + g.t * 7 });
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt; g.next -= dt;
      if (g.next <= 0) { spawn(); if (g.t > 22 && Math.random() < 0.5) spawn(); g.next = Math.max(1.4, 3.3 - g.t * 0.055); }
      g.warn = g.warn.filter(w => {
        w.t -= dt; if (w.t > 0) return true;
        const start = w.axis === 'x' ? (w.dir > 0 ? FX - 80 : FX + FW + 80) : (w.dir > 0 ? FY - 80 : FY + FH + 80);
        g.heads.push({ axis: w.axis, dir: w.dir, span: w.span, c: w.c, speed: w.speed, pos: start }); sfx('suck'); return false;
      });
      for (const h of g.heads) h.pos += h.dir * h.speed * dt;
      g.heads = g.heads.filter(h => h.axis === 'x' ? h.pos > FX - 140 && h.pos < FX + FW + 140 : h.pos > FY - 140 && h.pos < FY + FH + 140);
      for (const u of g.us) {
        u.pulled = 0;
        if (!u.alive || u.falling) continue;
        for (const h of g.heads) {
          const [px, py] = nearest(h, u.x, u.y), dx = px - u.x, dy = py - u.y, d = Math.hypot(dx, dy) || 1;
          if (d < PULL) { const f = 1500 * Math.pow(1 - d / PULL, 1.4); u.kx += dx / d * f * dt; u.ky += dy / d * f * dt; u.pulled += f; }
          if (d < u.r * 0.6 + BAR) { knockOut(g, u); u.sx = px; u.sy = py; sfx('fall'); break; }
        }
      }
      stepRunners(g.us, dt, ai);
      for (const u of g.us) {
        if (!u.alive) continue;
        if (u.falling) { u.falling += dt; u.x = lerp(u.x, u.sx, 0.2); u.y = lerp(u.y, u.sy, 0.2); if (u.falling > 0.6) u.alive = false; continue; }
        if (u.x < FX + u.r) { u.x = FX + u.r; u.kx = Math.abs(u.kx) * 0.5; }
        if (u.x > FX + FW - u.r) { u.x = FX + FW - u.r; u.kx = -Math.abs(u.kx) * 0.5; }
        if (u.y < FY + u.r) { u.y = FY + u.r; u.ky = Math.abs(u.ky) * 0.5; }
        if (u.y > FY + FH - u.r) { u.y = FY + FH - u.r; u.ky = -Math.abs(u.ky) * 0.5; }
      }
      const standing = g.us.filter(u => u.out < 0).length, settling = g.us.some(u => u.alive && u.falling);
      if ((standing <= 1 && !settling) || g.t >= g.limit) { g.done = true; g.ranks = placesFrom(g.us); }
    };
    g.draw = () => {
      ctx.fillStyle = '#5a3a22'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#d9b27c'; ctx.fillRect(FX, FY, FW, FH);
      ctx.strokeStyle = 'rgba(120,80,40,0.25)'; ctx.lineWidth = 2;
      for (let y = FY + 30; y < FY + FH; y += 40) { ctx.beginPath(); ctx.moveTo(FX, y); ctx.bezierCurveTo(FX + 300, y + 8, FX + 700, y - 8, FX + FW, y + 4); ctx.stroke(); }
      ctx.fillStyle = 'rgba(90,70,60,0.35)'; for (const [x, y, r] of g.specks) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
      ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(FX, FY, FW, FH);
      for (const w of g.warn) {
        ctx.fillStyle = `rgba(255,60,40,${0.14 + 0.12 * Math.sin(T * 20)})`;
        if (w.axis === 'x') ctx.fillRect(FX, w.c - w.span, FW, w.span * 2); else ctx.fillRect(w.c - w.span, FY, w.span * 2, FH);
        const ax = w.axis === 'x' ? (w.dir > 0 ? FX + 40 : FX + FW - 40) : w.c, ay = w.axis === 'x' ? w.c : (w.dir > 0 ? FY + 40 : FY + FH - 40);
        txt('!', ax, ay, 54, '#ff3b2a', 'center', 8);
      }
      for (const h of g.heads) {
        ctx.save();
        if (h.axis === 'x') { ctx.translate(h.pos, h.c); if (h.dir < 0) ctx.scale(-1, 1); }
        else { ctx.translate(h.c, h.pos); ctx.rotate(h.dir > 0 ? Math.PI / 2 : -Math.PI / 2); }
        // suction lines
        ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3;
        for (let i = 0; i < 5; i++) { const k = ((T * 3 + i / 5) % 1), x = 30 + (1 - k) * 160; ctx.beginPath(); ctx.moveTo(x, -h.span * 0.8); ctx.quadraticCurveTo(x - 30, 0, x, h.span * 0.8); ctx.stroke(); }
        // hose back to the edge of the screen
        ctx.fillStyle = '#3d4450'; ctx.fillRect(-1400, -22, 1380, 44); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(-1400, -22, 1380, 44);
        rr(-34, -h.span, 54, h.span * 2, 12); ctx.fillStyle = '#d94f3d'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
        ctx.fillStyle = '#222'; ctx.fillRect(14, -h.span + 8, 10, h.span * 2 - 16);
        ctx.restore();
      }
      [...g.us].sort((a, b) => a.y - b.y).forEach(u => drawRunner(u, { mood: u.pulled > 400 ? 'shock' : 'happy' }));
    };
    return g;
  },
};

const MINI_IDS = Object.keys(MINIS);
