// OOPS IN ADVANCE: the runs. Two pseudo-3D acts in every episode:
//  - a RUN (camera behind Zeke, running into the screen), and
//  - a CHASE (Zeke runs toward the camera; something enormous is rolling after him).
// Zeke runs on his own. LEFT and RIGHT change lanes, JUMP jumps. Three lanes, one row of track every 40 units.
// Track cells: ' ' floor, '_' a hole, 'H' a crate (jump on it, or run into it and stumble), 'W' a barrier (go round),
// 'L' a hurdle (jump it), 'e' a spawn (stomp it, or get hurt), 'S' a launch pad.
'use strict';
const RUNV = {
  away: { f: 200, C: 81, h: 95, back: 3, D: 120, K: 1.7, ahead: 30, behind: 2.6 },
  chase: { f: 240, C: 180, h: 0, front: 9, D: 360, K: 1.25, ahead: 8.7, behind: 15 },
};
const LANE = 60, ROW = 40, RUN_ITEMS = ['pate', 'J', 'note'];
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- building a track ----------
// spec: { mode, len, seed, speed, threat, notes: [3 texts], beats: [{ at: 0..1, lines: [[who, text], ...] }] }
function runAct(spec) {
  const R = rng(spec.seed), rows = [], ents = [], cks = [], chase = spec.mode === 'chase'; let id = 0;
  const row = s => rows.push(s.split(''));
  const it = (t, lane, z, h = 0, o = {}) => ents.push(Object.assign({ t, lane, z, h, id: id++, x: 0, y: 0 }, o));
  const lane = () => Math.floor(R() * 3) - 1;
  const shuf = () => { const a = [-1, 0, 1]; for (let i = 2; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const str = f => [-1, 0, 1].map(f).join(''); // a row from a function of the lane
  let trail = lane();
  const open = n => { for (let i = 0; i < n; i++) { row('   '); if (i % 2 === 1) it('pate', trail, rows.length - 0.5); } if (R() < 0.35) trail = Math.max(-1, Math.min(1, trail + (R() < 0.5 ? -1 : 1))); };
  const P = {
    gap(n) { const z = rows.length; for (let i = 0; i < n; i++) row('___'); for (let i = 0; i < n + 1; i++) it('pate', trail, z - 0.5 + i, 22 + 8 * Math.sin(i / n * Math.PI)); },
    holes(n) { const s = lane(); for (let i = 0; i < n; i++) row(str(l => l === s ? ' ' : '_')); it('pate', s, rows.length - n + 0.5); trail = s; },
    hole1(n) { const h = lane(); for (let i = 0; i < n; i++) row(str(l => l === h ? '_' : ' ')); },
    crates() { const n = chase ? 1 : 1 + (R() < 0.5 ? 1 : 0), ls = shuf().slice(0, n); row(str(l => ls.includes(l) ? 'H' : ' ')); for (const l of ls) it('pate', l, rows.length - 0.5, 30); },
    wall() { const f = lane(); row(str(l => l === f ? ' ' : 'W')); it('pate', f, rows.length - 0.5); trail = f; },
    hurdle() { row('LLL'); it('pate', trail, rows.length - 0.5, 26); },
    foes() { const n = chase ? 1 : 1 + (R() < 0.4 ? 1 : 0), ls = shuf().slice(0, n); row(str(l => ls.includes(l) ? 'e' : ' ')); },
    zig() { let f = lane(); for (let k = 0; k < 3; k++) { row(str(l => l === f ? ' ' : 'W')); it('pate', f, rows.length - 0.5); row('   '); row('   '); row('   '); f = f === 0 ? (R() < 0.5 ? -1 : 1) : 0; } },
    spring() { row('SSS'); const n = chase ? 3 : 4, z = rows.length; for (let i = 0; i < n; i++) row('___'); for (let i = 0; i <= n; i++) it('pate', 0, z + i - 0.2, 40 + 30 * Math.sin((i + 0.5) / (n + 1) * Math.PI)); },
    mix() { const f = lane(), c = lane(); row(str(l => l === f ? ' ' : 'W')); row('   '); row(str(l => l === c ? 'H' : ' ')); it('pate', c, rows.length - 0.5, 30); },
  };
  // the special rows: J tokens over a hole (jump for them), notes behind a barrier (pick the right lane)
  const jRow = () => { const n = chase ? 1 : 2, z = rows.length; for (let i = 0; i < n; i++) row('___'); it('J', 0, z + n / 2, 26); it('pate', -1, z + 0.4, 22); it('pate', 1, z + 0.4, 22); };
  const noteRow = t => { const f = lane(); row(str(l => l === f ? ' ' : 'W')); it('note', f, rows.length - 0.5, 0, { text: t }); };
  const ck = () => { cks.push(rows.length); row('   '); row('   '); };
  const sp = () => (chase ? 6 : 4) + Math.floor(R() * 3);
  const pool = chase
    ? [['hurdle', 0], ['gap', 0, 1], ['hole1', 0, 2], ['crates', 0], ['wall', 0], ['foes', 0.15], ['holes', 0.3, 1], ['gap', 0.45, 2], ['spring', 0.35], ['mix', 0.55]]
    : [['hurdle', 0], ['gap', 0, 2], ['holes', 0, 2], ['crates', 0], ['foes', 0], ['wall', 0.1], ['hole1', 0.1, 3], ['zig', 0.35], ['spring', 0.25], ['mix', 0.45], ['holes', 0.5, 3]];
  const J = (spec.J || [0.22, 0.5, 0.8]).slice(), N = (spec.N || [0.12, 0.4, 0.66]).slice(), CK = (spec.CK || [0.34, 0.67]).slice();
  const notes = spec.notes.slice();
  open(10);
  while (rows.length < spec.len - 14) {
    const f = rows.length / spec.len;
    if (J.length && f >= J[0]) { J.shift(); jRow(); }
    else if (N.length && f >= N[0]) { N.shift(); noteRow(notes.shift()); }
    else if (CK.length && f >= CK[0]) { CK.shift(); ck(); }
    else { const ok = pool.filter(q => q[1] <= f), q = ok[Math.floor(R() * ok.length)]; P[q[0]](q[2]); }
    open(sp());
  }
  open(14);
  // a stand-in grid so the side-on code always has a map; the run itself lives in L.run
  const m = mapMaker(40); m.ground(0, 39);
  const L = m.L; L.arena = null; L.ents = ents; L.run = Object.assign({ rows, cks }, spec);
  return L;
}

// ---------- playing a run ----------
function runInit() {
  const S = G.L.run;
  G.run = {
    S, mode: S.mode, rows: S.rows.map(r => r.slice()), z: G.runCk || 0, lane: 0, tl: 0, y: 0, vy: 0, ground: 1, stum: 0, gap: 4.5,
    items: G.L.ents.filter(d => RUN_ITEMS.includes(d.t) && !G.got[gkey(G.act, d.id)]).map(d => Object.assign({}, d)),
    key: '', fall: 0, ph: 0, buf: 0, rep: 0, t: 0, spd: S.speed,
  };
}
function runCell(i, l) { const r = G.run.rows[i]; return r ? r[l + 1] : ' '; }
function runStumble() { const r = G.run; r.stum = 32; G.shake = 3; sfx.hurt(); }
function runHurt(cause) {
  const p = G.p, r = G.run; if (p.inv > 0 || p.dead) return;
  if (p.min > 0 && !p.cool) { // Mort's minute: back a little way
    p.min = 0; p.inv = 110; G.flash = 10; r.z = Math.max(G.runCk || 0, r.z - 7); r.gap = Math.max(r.gap, 3.5); r.key = '';
    tone(900, 0.5, { to: 200, type: 'triangle', vol: 0.1 }); say('mort', "That'll be a minute. Ten bucks."); return;
  }
  hurt(cause);
}
function runHit(i, l) { // entering a cell
  const r = G.run, c = runCell(i, l), up = r.vy > 0;
  if (c === 'S' && r.ground) { r.vy = 5.6; r.ground = 0; sfx.boing(); }
  else if (c === 'H') {
    if (r.y >= 20 || (up && r.y > 8)) return;
    r.rows[i][l + 1] = ' '; addPate(2); sfx.splat(); word('SMASH!', VW / 2, 150, '#ffd23a');
    if (!up && r.y > 3) { r.vy = 3.2; r.ground = 0; } else runStumble();
  } else if (c === 'W') { if (r.y < 60) { runHurt('spawn'); runStumble(); } }
  else if (c === 'L') { if (r.y < 12) { runHurt('spawn'); runStumble(); } }
  else if (c === 'e') {
    r.rows[i][l + 1] = ' ';
    if (!up && r.y > 3) { r.vy = 3.4; r.ground = 0; sfx.stomp(); addPate(1); word('POW!', VW / 2, 150, '#ffd23a'); G.combo = (G.combo || 0) + 1; }
    else runHurt('spawn');
  }
}
function upRun() {
  if (hit.start) { pauseGame(); return; }
  const r = G.run, S = r.S, p = G.p; r.t++; G.stT++;
  if (p.inv > 0) p.inv--; p.x = VW / 2; p.y = 200; p.safe = { x: p.x, y: p.y };
  if (p.dead) { p.dead++; if (r.fall) { r.vy -= 0.3; r.y += r.vy; } if (p.dead > 75) afterDeath(); upFx(); return; }
  // speed, and the thing behind you
  let v = r.spd * (r.stum > 0 ? 0.35 : 1); if (r.stum > 0) r.stum--;
  if (r.mode === 'chase') {
    if (r.t < 90) v = 0, r.gap = 4.5; // a beat to see what's coming
    else {
      if (!r.stum && r.gap < 4.5) v = r.spd * 1.05;
      r.gap += v - r.spd;
      if (r.gap < 2.2 && T % 24 === 0) { G.shake = Math.max(G.shake, 2); sfx.stomp(); }
      if (r.gap <= 0.35 && !r.fall) {
        if (p.min > 0) runHurt('chase');
        else { die('chase'); r.vy = 0; return; }
      }
    }
  }
  // steering: tap for one lane, hold to keep going
  if (hit.left) { r.tl = Math.max(-1, r.tl - 1); r.rep = 0; } if (hit.right) { r.tl = Math.min(1, r.tl + 1); r.rep = 0; }
  if (held.left || held.right) { if (++r.rep > 16) { r.rep = 8; r.tl = clamp(r.tl + (held.left ? -1 : 1), -1, 1); } } else r.rep = 0;
  r.lane += clamp(r.tl - r.lane, -0.17, 0.17);
  if (hit.jump) r.buf = 8;
  if (r.ground && r.buf > 0 && !r.fall) { r.vy = 3.6; r.ground = 0; r.buf = 0; sfx.jump(); }
  if (r.buf) r.buf--;
  if (!r.ground) {
    r.vy -= r.fall ? 0.3 : 0.19; r.y += r.vy;
    if (r.y <= 0 && !r.fall) { r.y = 0; r.vy = 0; r.ground = 1; G.combo = 0; }
  }
  r.z += r.fall ? v * 0.3 : v; r.ph += v * 2.4;
  const i = Math.floor(r.z), l = Math.round(r.lane), key = i + ':' + l;
  if (key !== r.key) { r.key = key; runHit(i, l); if (p.dead) return; }
  if (r.ground && runCell(i, l) === '_' && !r.fall) { r.fall = 1; r.ground = 0; r.vy = 0; }
  if (r.fall && r.y < -40) { die(EP().hazard); return; }
  // things to pick up
  for (const e of r.items) if (!e.dead && Math.abs(e.z - r.z) < 0.5 && e.lane === l && Math.abs(e.h - r.y) < 18) { const q = runProj(e.lane * LANE, e.h, e.z); e.x = q ? q.x : VW / 2; e.y = q ? q.y : 150; collect(e); }
  r.items = r.items.filter(e => !e.dead);
  // checkpoints and story beats
  for (const c of S.cks) if (r.z > c + 0.5 && (G.runCk || 0) < c) { G.runCk = c; sfx.stamp(); word(EP().stamp || 'FILED!', VW / 2, 110, '#ff5050'); confetti(VW / 2, 120, 6); if (!G.seen.check) { G.seen.check = 1; say(EP().check[0], EP().check[1]); } }
  (S.beats || []).forEach((b, k) => { if (r.z >= b.at * r.rows.length && !G.seen['rb' + G.act + k]) { G.seen['rb' + G.act + k] = 1; for (const [w, t] of b.lines) say(w, t); } });
  if (!G.seen.runhint && r.t === 20) { G.seen.runhint = 1; G.hint = 300; }
  if (G.bonusWait && --G.bonusWait === 0) startBonus();
  if (G.hint) G.hint--;
  if (r.z >= r.rows.length - 3) { G.runCk = 0; if (G.L.segs && G.seg < G.L.segs.length - 1) startTurn(G.seg + 1); else finishAct(); return; }
  upFx();
}

// ---------- drawing a run ----------
function runProj(X, Y, Z) {
  const r = G.run, M = RUNV[r.mode];
  const d = (r.mode === 'away' ? Z - (r.z - M.back) : (r.z + M.front) - Z) * ROW;
  if (d < 12) return null;
  const s = M.f / d; return { x: VW / 2 + X * s, y: M.h + (M.C - Y) * s, s, k: M.D / d * M.K, d };
}
const RUNLOOK = { // per episode: crate label and colour, barrier, the posts at the side of the track, the hole
  farm: { crate: ['#e2b85a', 'HAY'], wall: '#c84a3a', post: '#8a5a32', hole: '#4a3220', side: '#6cbf4a' },
  gas: { crate: ['#3a3a44', 'TIRES'], wall: '#e8c040', post: '#8a8a96', hole: '#2a2030', side: '#8a8a96' },
  sewer: { crate: ['#6a8a5a', 'DD'], wall: '#8a6a3a', post: '#5a6a50', hole: '#4a5a2a', side: '#7a9a5a' },
  hall: { crate: ['#f4f0e8', 'VOTE'], wall: '#3a64a8', post: '#b8b0a0', hole: '#1a0a2a', side: '#f4f0e8' },
  dome: { crate: ['#c8c8d0', 'TEMP'], wall: '#ffd23a', post: '#465064', hole: '#2a2a48', side: '#ffd23a' },
  pipes: { crate: ['#c8964a', 'BRASS'], wall: '#c84a6a', post: '#6a4a3a', hole: '#1a0a1a', side: '#c8964a' },
  data: { crate: ['#40506a', '0.47'], wall: '#ff3a5a', post: '#2a3850', hole: '#0a1020', side: '#8ab0d0' },
};
function runQuad(a, b, c, d, fill, line) {
  cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.lineTo(c.x, c.y); cx.lineTo(d.x, d.y); cx.closePath();
  cx.fillStyle = fill; cx.fill(); if (line) { cx.strokeStyle = line; cx.lineWidth = 0.8; cx.stroke(); }
}
function drawRun(card) {
  const r = G.run, M = RUNV[r.mode], th = EP().theme, tt = TT[th], lk = RUNLOOK[th], p = G.p, away = r.mode === 'away';
  cx.save();
  const shk = G.shake * [0, 0.35, 1][SET.shake]; if (shk && !card) cx.translate(rand(-shk, shk), rand(-shk, shk));
  if (away) { drawBGT(th, r.z * 6, 0, false); cx.fillStyle = tt.sp; cx.fillRect(0, M.h, VW, VH - M.h); }
  else { cx.fillStyle = tt.sp; cx.fillRect(0, 0, VW, VH); const g = cx.createLinearGradient(0, 0, 0, 90); g.addColorStop(0, 'rgba(10,6,16,.55)'); g.addColorStop(1, 'rgba(10,6,16,0)'); cx.fillStyle = g; cx.fillRect(0, 0, VW, 90); }
  // the floor, far to near
  const z0 = Math.floor(r.z - (away ? M.behind : M.behind)), z1 = Math.ceil(r.z + M.ahead);
  const near = away ? r.z - M.back + 0.32 : r.z + M.front - 0.32;
  const rowsOrder = []; for (let Z = z0; Z <= z1; Z++) rowsOrder.push(Z); if (away) rowsOrder.reverse();
  const P = (X, Y, Z) => runProj(X, Y, away ? Math.max(Z, near) : Math.min(Z, near));
  for (const Z of rowsOrder) {
    if (away ? Z + 1 < near : Z > near) continue;
    const row = r.rows[Z] || [' ', ' ', ' '];
    const sh = (Z & 1) ? tt.g[0] : tt.g[1];
    // the verge either side
    for (const sd of [-1, 1]) { const xa = sd * 1.5 * LANE, xb = sd * (1.5 * LANE + 14); runQuad(P(xa, 0, Z), P(xb, 0, Z), P(xb, 0, Z + 1), P(xa, 0, Z + 1), lk.side); }
    for (let l = -1; l <= 1; l++) {
      const a = P((l - 0.5) * LANE, 0, Z), b = P((l + 0.5) * LANE, 0, Z), c = P((l + 0.5) * LANE, 0, Z + 1), d = P((l - 0.5) * LANE, 0, Z + 1);
      if (!a || !c) continue;
      if (row[l + 1] === '_') runQuad(a, b, c, d, lk.hole);
      else runQuad(a, b, c, d, sh, 'rgba(42,22,36,.18)');
    }
    if (S_isCk(Z)) { const a = P(-1.5 * LANE, 0, Z + 0.5), b = P(1.5 * LANE, 0, Z + 0.5); if (a && b) { cx.strokeStyle = '#ff5050'; cx.lineWidth = Math.max(1, 3 * a.s); cx.setLineDash([6 * a.s, 4 * a.s]); cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); cx.setLineDash([]); } }
  }
  // everything standing up, sorted far to near
  const list = [];
  for (const Z of rowsOrder) {
    const row = r.rows[Z]; if (!row) continue;
    for (let l = -1; l <= 1; l++) { const c = row[l + 1]; if ('HWLeS'.includes(c) && c !== ' ') { const q = P(l * LANE, 0, Z + 0.5); if (q && (away ? Z + 0.5 > near : Z + 0.5 < near)) list.push({ d: q.d, f: () => runThing(c, q, lk, Z) }); } }
    if (Z % 3 === 0) for (const sd of [-1, 1]) { const q = P(sd * (1.5 * LANE + 26), 0, Z); if (q && (away ? Z > near : Z < near)) list.push({ d: q.d, f: () => runPost(q, lk, th) }); }
  }
  for (const e of r.items) { const q = P(e.lane * LANE, e.h, e.z); if (q && (away ? e.z > near : e.z < near)) list.push({ d: q.d, f: () => runItem(e, q) }); }
  const end = r.rows.length - 4, qe = P(0, 0, end); if (qe) list.push({ d: qe.d, f: () => runGate(qe) });
  // the player
  const pq = runProj(r.lane * LANE, Math.max(r.y, 0), r.z), sq = runProj(r.lane * LANE, 0, r.z);
  if (pq) list.push({ d: pq.d - 0.01, f: () => {
    if (!r.fall && sq) paper(EL(sq.x, sq.y, 12 * sq.k, 3.5 * sq.k), 'rgba(30,14,24,.28)', { sh: 0, line: 0 });
    if (p.inv && !p.dead && (T >> 2) % 2) return;
    const yy = r.fall ? pq.y - r.y * pq.s : pq.y;
    cx.save(); cx.translate(pq.x, yy); cx.scale(pq.k, pq.k);
    if (p.cool > 0 && !p.dead) for (let i = 0; i < p.cool; i++) { const a = T * 0.08 + i * 2.09; drawCan(Math.cos(a) * 16, -12 + Math.sin(a) * 9); }
    drawZeke(0, 0, away ? 1 : -1, { ph: r.ph, air: !r.ground || p.dead, hurt: p.dead });
    cx.restore();
  } });
  // the thing behind you
  if (!away) { const q = runProj(0, 0, r.z - r.gap); if (q) list.push({ d: q.d, f: () => drawThreat(r.S.threat, q, r) }); }
  list.sort((a, b) => b.d - a.d); for (const o of list) o.f();
  // particles and words, in screen space
  for (const q of G.parts) { const a = Math.min(1, q.life / q.max * 1.5); cx.globalAlpha = a; if (q.k === 'paper') { cx.save(); cx.translate(q.x, q.y); cx.rotate(q.rot); cx.fillStyle = q.c; cx.fillRect(-q.r, -q.r * 0.6, q.r * 2, q.r * 1.2); cx.restore(); } else if (q.k === 'can') { cx.save(); cx.translate(q.x, q.y); drawCan(0, 0); cx.restore(); } cx.globalAlpha = 1; }
  for (const w of G.words) { cx.save(); cx.translate(w.x, w.y); cx.rotate(-0.08); cx.globalAlpha = Math.min(1, (55 - w.t) / 12); text(w.s, 0, 0, { size: 14, f: FT, al: 'center', c: w.c, out: 3 }); cx.restore(); }
  cx.globalAlpha = 1;
  cx.restore();
  if (G.flash) { cx.fillStyle = `rgba(255,250,235,${G.flash / 24})`; cx.fillRect(0, 0, VW, VH); }
  if (card) return;
  drawHUD(); drawRunBar(); if (G.st === 'run') drawCaption();
  if (G.hint) { const a = Math.min(1, G.hint / 30); cx.globalAlpha = a; paper(RR(VW / 2 - 130, 44, 260, 22, 8), 'rgba(255,250,236,.95)', { sh: 1.5 }); if (glyphMode() === 'touch') text('Pad: change lanes. JUMP: jump. Zeke runs on his own.', VW / 2, 59, { size: 10, al: 'center', c: '#6a5a64' }); else ptext('{lr} change lanes  ·  {jump} jumps  ·  Zeke runs on his own', VW / 2, 60, { size: 10, al: 'center', c: '#6a5a64' }); cx.globalAlpha = 1; }
}
function S_isCk(Z) { return G.run.S.cks.includes(Z); }
function drawRunBar() {
  const r = G.run, x0 = 216, w = 150, n = r.rows.length;
  paper(RR(x0, 6, w + 12, 17, 6), 'rgba(255,250,236,.94)', { sh: 1.4 });
  paper(RR(x0 + 6, 12.5, w, 4, 2), '#e8dccb', { sh: 0, line: 0.6 });
  for (const c of r.S.cks) { cx.fillStyle = (G.runCk || 0) >= c ? '#ff5050' : '#b8a8a0'; cx.fillRect(x0 + 6 + w * c / n - 1, 10.5, 2, 8); }
  if (r.mode === 'chase') { const tz = Math.max(0, r.z - r.gap); paper(CI(x0 + 6 + w * tz / n, 14.5, 4), r.gap < 2 ? '#ff5050' : '#6a5a64', { sh: 0, line: 0.8 }); }
  paper(CI(x0 + 6 + w * Math.min(1, r.z / n), 14.5, 4), COL.zeke, { sh: 0, line: 0.8 });
}
function runThing(c, q, lk, Z) {
  const s = q.s, x = q.x, y = q.y;
  if (c === 'H') { // a crate (or a bale, a tire stack, a ballot box...)
    const w = 40 * s, h = 22 * s; paper(RR(x - w / 2, y - h, w, h, 3 * s), lk.crate[0], { sh: 1.5 * s, line: Math.max(0.6, s) });
    cx.strokeStyle = 'rgba(42,22,36,.35)'; cx.lineWidth = Math.max(0.5, 0.8 * s); cx.beginPath(); cx.moveTo(x - w / 2 + 3 * s, y - h + 3 * s); cx.lineTo(x + w / 2 - 3 * s, y - 3 * s); cx.stroke();
    if (s > 0.35) text(lk.crate[1], x, y - h / 2 + 3 * s, { size: 7 * s, f: FT, al: 'center', c: '#fffaf0', out: Math.max(1, 1.5 * s) });
  } else if (c === 'W') { // a barrier: go round it
    const w = 52 * s, h = 46 * s; paper(RR(x - w / 2, y - h, w, h, 4 * s), lk.wall, { sh: 2 * s, line: Math.max(0.6, s) });
    cx.fillStyle = 'rgba(255,250,240,.85)'; for (let i = 0; i < 3; i++) cx.fillRect(x - w / 2 + (4 + i * 17) * s, y - h + 8 * s, 8 * s, h - 16 * s);
  } else if (c === 'L') { // a hurdle: jump it
    const w = 54 * s; cx.fillStyle = '#6a5a64'; cx.fillRect(x - w / 2, y - 12 * s, 3 * s, 12 * s); cx.fillRect(x + w / 2 - 3 * s, y - 12 * s, 3 * s, 12 * s);
    paper(RR(x - w / 2, y - 14 * s, w, 5 * s, 2 * s), lk.wall, { sh: s, line: Math.max(0.5, 0.8 * s) });
  } else if (c === 'S') { // a launch pad
    paper(EL(x, y - 2 * s, 20 * s, 6 * s), '#ffd23a', { sh: s, line: Math.max(0.5, s) }); text('▲', x, y + 1 * s, { size: 8 * s, f: FT, al: 'center', c: '#c83838' });
  } else if (c === 'e') { cx.save(); cx.translate(x, y); cx.scale(q.k, q.k); drawSpawn(0, 0, 1, { ph: T * 0.2 + Z, kind: (Z % 3) ? 'w' : 'x', id: Z }); cx.restore(); }
}
function runPost(q, lk, th) {
  const s = q.s, h = (th === 'gas' || th === 'data' ? 56 : 30) * s;
  cx.fillStyle = lk.post; cx.fillRect(q.x - 2.5 * s, q.y - h, 5 * s, h);
  if (th === 'gas') { cx.fillStyle = 'rgba(255,240,180,.8)'; cx.beginPath(); cx.arc(q.x, q.y - h, 4 * s, 0, 7); cx.fill(); }
  if (th === 'farm') { cx.fillRect(q.x - 2.5 * s, q.y - h * 0.7, 30 * s * Math.sign(VW / 2 - q.x), 3 * s); }
  if (th === 'data') { cx.fillStyle = (Math.floor(q.y + T / 6) % 3) ? '#58d8b0' : '#ff3a5a'; cx.fillRect(q.x - 1.5 * s, q.y - h * 0.8, 3 * s, 3 * s); }
}
function runItem(e, q) {
  cx.save(); cx.translate(q.x, q.y - 6 * q.s); const k = q.k * 1.15; cx.scale(k, k);
  if (e.t === 'pate') drawPate(0, Math.sin(T * 0.1 + e.z) * 1.5); else if (e.t === 'J') drawJTok(0, 0, T); else drawNote(0, 0, T);
  cx.restore();
}
function runGate(q) {
  const s = q.s, w = 200 * s, h = 70 * s;
  cx.fillStyle = '#6a5a64'; cx.fillRect(q.x - w / 2, q.y - h, 4 * s, h); cx.fillRect(q.x + w / 2 - 4 * s, q.y - h, 4 * s, h);
  cx.save(); cx.translate(q.x, q.y - h); cx.rotate(-0.03); paper(RR(-w / 2, -12 * s, w, 22 * s, 4 * s), '#ffd23a', { sh: 2 * s }); text('NEXT ACT →', 0, 5 * s, { size: 13 * s, f: FT, al: 'center', c: INK }); cx.restore();
}
// the things that chase Zeke: one per episode
function drawThreat(kind, q, r) {
  const t = r.t, s = q.s * 0.85;
  cx.save(); cx.translate(q.x, q.y); cx.scale(s, s);
  paper(EL(0, 0, 110, 16), 'rgba(20,10,20,.3)', { sh: 0, line: 0 });
  if (kind === 'bale') { // June's last hay bale, wearing her sun hat
    cx.save(); cx.translate(0, -80); paper(CI(0, 0, 80), '#e2b85a', { sh: 3, line: 2 }); cx.rotate(t * 0.08);
    cx.strokeStyle = '#b8883a'; cx.lineWidth = 3; for (let i = 1; i < 5; i++) { cx.beginPath(); cx.arc(0, 0, i * 16, i, i + 4); cx.stroke(); } cx.restore();
    drawSunHat(0, -160, 4.5, Math.sin(t * 0.1) * 0.25);
  } else if (kind === 'yukon') { // Trish's Yukon, in reverse, nobody driving
    paper(RR(-100, -120, 200, 104, 14), '#f4f4f0', { sh: 3, line: 2 }); paper(RR(-74, -158, 148, 44, 10), '#9ac8e8', { sh: 0, line: 2 });
    paper(RR(-90, -40, 180, 22, 6), '#8a8a96', { sh: 0, line: 2 });
    for (const sx of [-70, 70]) paper(CI(sx, -70, 14), (T >> 3) % 2 ? '#ff4040' : '#ff9a9a', { sh: 0, line: 2 });
    text('YUKON', 0, -76, { size: 22, f: FT, al: 'center', c: '#8a8a96' }); text('TRISH', 0, -24, { size: 14, f: FT, al: 'center', c: INK });
    if (t % 90 === 0) sfx.honk();
  } else if (kind === 'wave') { // the whole town flushed at once
    paper(() => { cx.beginPath(); cx.moveTo(-150, 0); for (let x = -150; x <= 150; x += 10) cx.lineTo(x, -150 - Math.sin(x * 0.05 + t * 0.2) * 14 - Math.cos(x * 0.02) * 20); cx.lineTo(150, 0); cx.closePath(); }, '#5a6a3a', { sh: 3, line: 2 });
    cx.fillStyle = '#c8d8a0'; for (let x = -140; x <= 140; x += 18) { cx.beginPath(); cx.arc(x, -155 - Math.sin(x * 0.05 + t * 0.2) * 14 - Math.cos(x * 0.02) * 20, 9, 0, 7); cx.fill(); }
  } else if (kind === 'ballots') { // a landslide, as promised
    for (let i = 0; i < 9; i++) { const bx = -110 + (i % 4) * 66 + (Math.floor(i / 4) % 2) * 30, by = -20 - Math.floor(i / 4) * 46 - Math.abs(Math.sin(t * 0.15 + i)) * 12;
      cx.save(); cx.translate(bx, by); cx.rotate(Math.sin(t * 0.1 + i * 2) * 0.3); paper(RR(-28, -38, 56, 40, 4), '#f4f0e8', { sh: 2, line: 2 }); text('VOTE', 0, -12, { size: 14, f: FT, al: 'center', c: '#c83838' }); cx.restore(); }
  } else if (kind === 'sign') { // the TEMPORARY sign, rolling. It's permanent about it.
    cx.save(); cx.translate(0, -90); cx.rotate(Math.sin(t * 0.06) * 0.12); paper(CI(0, 0, 90), '#fffaf0', { sh: 3, line: 3 }); cx.rotate(t * 0.07);
    for (let i = 0; i < 8; i++) { cx.rotate(Math.PI / 4); cx.fillStyle = '#c83838'; cx.fillRect(-4, -90, 8, 30); } cx.restore();
    cx.save(); cx.translate(0, -90); cx.rotate(-0.08); paper(RR(-110, -20, 220, 40, 8), '#fffaf0', { sh: 2, line: 2 }); text('TEMPORARY', 0, 9, { size: 26, f: FT, al: 'center', c: '#c83838' }); cx.restore();
  } else if (kind === 'hum') { // the Keynote's note, coming down the pipe
    for (let i = 0; i < 5; i++) { const rr = ((t * 2 + i * 30) % 150) + 20; cx.strokeStyle = `rgba(255,122,216,${1 - rr / 170})`; cx.lineWidth = 8; cx.beginPath(); cx.arc(0, -90, rr, 0, 7); cx.stroke(); }
    paper(CI(0, -90, 30), '#ff7ad8', { sh: 2, line: 2 }); drawNoteGlyph(0, -92, '#fffaf0', 3);
  } else if (kind === 'bar') { // 0.49, installing itself early
    const pct = Math.min(99, 34 + Math.floor(65 * r.z / r.rows.length));
    paper(RR(-130, -150, 260, 120, 10), '#1a2a44', { sh: 3, line: 2 }); paper(RR(-130, -150, 260, 24, 10), '#3a64a8', { sh: 0, line: 2 });
    text('PATCH 0.49', -118, -133, { size: 15, f: FT, c: '#fffaf0' });
    paper(RR(-110, -100, 220, 26, 6), '#e8e8f0', { sh: 0, line: 2 }); paper(RR(-110, -100, 220 * pct / 100, 26, 6), '#58d8b0', { sh: 0, line: 0 });
    text(`INSTALLING ${pct}%`, 0, -50, { size: 18, f: FT, al: 'center', c: '#fffaf0' });
  }
  cx.restore();
}

// ======================= the season's runs =======================
// speed is rows a frame; len is rows. Later episodes run a little faster.
const RSPD = (ep, chase) => chase ? 0.082 + ep * 0.002 : 0.105 + ep * 0.003;
const RLEN = (ep, chase) => chase ? 330 + ep * 10 : 380 + ep * 10;
function runSpec(ep, chase, o) { return () => runAct(Object.assign({ mode: chase ? 'chase' : 'away', seed: 1000 + ep * 97 + (chase ? 13 : 0), speed: RSPD(ep, chase), len: RLEN(ep, chase) }, o)); }

const e1run = runSpec(0, 0, { notes: ['0.47.1: The tractor lane is now a lane. It was a field.', '0.47.1: Hay bales now spawn in the road. On purpose.', "0.47.1: June's mailbox now has hats in it."], beats: [
  { at: 0.02, lines: [['beef', "Woof. (TRANSLATION: 'The tractor lane. Shortcut to the barn. I am faster. I am also a dog.')"]] },
  { at: 0.3, lines: [['hal', 'And they are running down the tractor lane.'], ['nigel', 'Which June has asked people not to run down, Hal.']] },
  { at: 0.7, lines: [['june', 'THAT IS MY HAY.']] }] });
const e1chase = runSpec(0, 1, { threat: 'bale', notes: ['0.47.1: Hay bales now roll. Downhill. At you.', '0.47.1: The sun hat now fits on things that are round.', '0.47.1: Gravity on the farm is now "enthusiastic".'], beats: [
  { at: 0.0, lines: [['zeke', 'Why is the hay bale wearing a hat.'], ['beef', "Woof. (TRANSLATION: 'RUN.')"]] },
  { at: 0.35, lines: [['hal', "It's gaining, Nigel."], ['nigel', "It's a hay bale, Hal. It's got no reason not to."]] },
  { at: 0.75, lines: [['june', 'That is my last bale. And my second-best hat.']] }] });

const e2run = runSpec(1, 0, { notes: ['0.47.2: The on-ramp is now an off-ramp. Both ways.', '0.47.2: Tires now stack themselves. Badly.', '0.47.2: Road cones are now load-bearing.'], beats: [
  { at: 0.02, lines: [['vern', 'The shoulder of the highway. Shortcut to the car wash. Two stars.']] },
  { at: 0.4, lines: [['hal', 'Running the shoulder at night.'], ['nigel', 'Vern says it is technically his. Vern says that about the moon.']] },
  { at: 0.8, lines: [['trish', 'IS THAT MY YUKON BACK THERE. No. Good. Keep it that way.']] }] });
const e2chase = runSpec(1, 1, { threat: 'yukon', notes: ['0.47.2: Vehicles can now reverse on their own.', '0.47.2: The Yukon no longer needs a Trish.', '0.47.2: Horns now honk in sentences.'], beats: [
  { at: 0.0, lines: [['zeke', "Trish's Yukon is in reverse."], ['zeke', 'Trish is not in the Yukon.']] },
  { at: 0.3, lines: [['trish', "GET OFF MY... wait, you're NOT on it. Then RUN."]] },
  { at: 0.7, lines: [['hal', 'Still reversing, Nigel.'], ['nigel', 'It has done four miles in reverse, Hal. That is a record for a Yukon.']] }] });

const e3run = runSpec(2, 0, { notes: ['0.47.2: The storm drain is now a slide. Brick charges for slides.', '0.47.2: Drain crates now float. Then stop floating.', '0.47.2: The pipes now hum along.'], beats: [
  { at: 0.02, lines: [['brick', 'Bro. The storm drain. Fastest way to the overflow. Five bucks.']] },
  { at: 0.45, lines: [['hal', 'Down the storm drain.'], ['nigel', 'Gary mopped this, Hal. Gary mops everything. It did not help.']] },
  { at: 0.8, lines: [['gary', '(Gary waves from a ladder. Gary is holding the mop.)']] }] });
const e3chase = runSpec(2, 1, { threat: 'wave', notes: ['0.47.2: Flushing is now synchronized. Town-wide.', '0.47.2: Sludge now has momentum.', '0.47.2: The main line now has a deep end. All of it.'], beats: [
  { at: 0.0, lines: [['zeke', 'Somebody flushed.'], ['brick', 'Bro. EVERYBODY flushed.']] },
  { at: 0.4, lines: [['hal', 'That is the entire town, Nigel. In a wave.'], ['nigel', 'Halftime at the big game, Hal. Everybody went at once.']] },
  { at: 0.75, lines: [['beef', "Woof. (TRANSLATION: 'I have smelled worse. I have rolled in worse. Run anyway.')"]] }] });

const e4run = runSpec(3, 0, { notes: ['0.47.3: The parade route now goes into the tear.', "0.47.3: Floats now float. Glenn's float floats away.", '0.47.3: Confetti is now a hazard. Legally.'], beats: [
  { at: 0.02, lines: [['glenn', 'The parade route! Follow it! It ends at me.']] },
  { at: 0.45, lines: [['hal', 'Down the parade route.'], ['nigel', 'The parade has left, Hal. The route has not.']] },
  { at: 0.8, lines: [['kael', 'Fourteen ballot boxes in the road. I counted them. Now there are twelve.']] }] });
const e4chase = runSpec(3, 1, { threat: 'ballots', notes: ['0.47.3: Landslide victories are now literal.', '0.47.3: Ballot boxes now vote with their feet.', '0.47.3: The recount is now coming toward you.'], beats: [
  { at: 0.0, lines: [['glenn', 'It is a landslide! A LANDSLIDE!'], ['zeke', 'He means it. He means it literally.']] },
  { at: 0.35, lines: [['hal', 'The ballots are coming down Main Street, Nigel.'], ['nigel', 'Every one of them says Glenn, Hal. Even the ones that are falling.']] },
  { at: 0.75, lines: [['kael', 'I have counted the ballots behind you. There are all of them.']] }] });

const e5run = runSpec(4, 0, { notes: ['0.47.4: The rim of the Dome is now a road. Todd disagrees.', '0.47.4: Scaffold crates now say TEMP. They mean it.', '0.47.4: Barriers are now 40% barrier.'], beats: [
  { at: 0.02, lines: [['todd', 'The rim is not a road. Nobody runs on the rim. ...You are running on the rim.']] },
  { at: 0.45, lines: [['hal', 'All the way round the rim of the Dome.'], ['nigel', 'The view is lovely, Hal. Do not look at the view.']] },
  { at: 0.8, lines: [['todd', 'I am writing this down. Running. On. Rim.']] }] });
const e5chase = runSpec(4, 1, { threat: 'sign', notes: ['0.47.4: Signs are now permanent. Except the TEMPORARY one.', '0.47.4: Round things now roll. Signs are now round.', '0.47.4: The Dome now slopes. Downhill. Toward you.'], beats: [
  { at: 0.0, lines: [['zeke', 'The TEMPORARY sign came loose.'], ['todd', 'That sign has been up for nine years. It picked today.']] },
  { at: 0.4, lines: [['hal', "It's rolling, Nigel."], ['nigel', 'Temporarily, Hal. It says so on it.']] },
  { at: 0.75, lines: [['glenn', 'That sign is city property! Stop running from city property!']] }] });

const e6run = runSpec(5, 0, { notes: ['0.47.5: The bass pipe now has a floor. Mostly.', '0.47.5: Brass crates now sound like brass.', '0.47.5: The hum is now 0.4 decibels louder. Per pipe.'], beats: [
  { at: 0.02, lines: [['kael', 'The bass pipe. Big enough to run down. It hums in your teeth. I counted my teeth.']] },
  { at: 0.45, lines: [['hal', 'Running down the bass pipe.'], ['nigel', 'It is in B flat, Hal. Everything down here is in B flat.']] },
  { at: 0.8, lines: [['feed', 'Stay tuned. You are almost at the good part. You are always almost at the good part.']] }] });
const e6chase = runSpec(5, 1, { threat: 'hum', notes: ['0.47.5: Notes now travel. Through pipe. At you.', '0.47.5: The Keynote now hits the high notes.', '0.47.5: Crescendos are now load-bearing.'], beats: [
  { at: 0.0, lines: [['zeke', 'The Keynote hit a note.'], ['zeke', 'The note is coming down the pipe.']] },
  { at: 0.4, lines: [['hal', 'It is a crescendo, Nigel.'], ['nigel', 'It is getting louder and closer, Hal. That is what a crescendo is.']] },
  { at: 0.75, lines: [['kael', 'Somebody has to fix the valves. Not now. Now, run.']] }] });

const e7run = runSpec(6, 0, { notes: ['0.48.9: The data bus is now a bus. Without seats.', '0.48.9: Packets now arrive in crates.', '0.48.9: Firewalls are now walls. Literal ones.'], beats: [
  { at: 0.02, lines: [['cache', 'The data bus. It is not a bus. You are running on it anyway. 2:53. Bzzt.']] },
  { at: 0.45, lines: [['hal', 'Racing down the data bus.'], ['nigel', 'Every packet in town is on this bus, Hal. Some of them are crates.']] },
  { at: 0.8, lines: [['cache', 'Eleven minutes. That is a lot of minutes. Mort says it is not.']] }] });
const e7chase = runSpec(6, 1, { threat: 'bar', notes: ['0.49: Installing early. Do not turn off your town.', '0.49: Progress bars are now physical.', '0.49: Estimated time remaining: you.'], beats: [
  { at: 0.0, lines: [['zeke', '0.49 started installing early.'], ['zeke', 'The progress bar is real now. It is behind me.']] },
  { at: 0.4, lines: [['cache', 'It is at sixty percent. When it is at a hundred, everything is 0.49. Bzzt.']] },
  { at: 0.75, lines: [['mort', 'Three o\'clock, meat. You have one minute. I am not selling this one.']] }] });
