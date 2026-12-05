// OOPS IN ADVANCE: drawing every state.
'use strict';
function drawWorld() {
  const L = G.L, cam = G.cam, p = G.p;
  cx.save();
  if (G.shake) cx.translate(rand(-G.shake, G.shake), rand(-G.shake, G.shake));
  drawBG(cam.x, cam.y, false);
  cx.save(); cx.translate(-cam.x, -cam.y);
  drawTiles(L, cam.x, cam.y, G.fakeA);
  for (const e of G.ents) {
    if (!onScreen(e, 40)) continue;
    const bob = Math.sin(T * 0.08 + e.ph) * 1.5;
    switch (e.t) {
      case 'wagon': drawWagon(e.x, e.y, e.w); break;
      case 'pate': drawPate(e.x, e.y - 8 + bob); break;
      case 'J': drawJTok(e.x, e.y - 9 + bob, T + e.ph * 20); break;
      case 'note': drawNote(e.x, e.y - 9 + bob, T); break;
      case 'zuc': drawZuc(e.x, e.y - 7 + bob); break;
      case 'cool': drawCooler(e.x, e.y - 5 + bob); break;
      case 'btn': drawButton(e.x, e.y - 6 + bob); break;
      case 'min': drawWatch(e.x, e.y - 8 + bob, T); break;
      case 'sock': drawSock(e.x, e.y - 8 + bob, T); break;
      case 'check': drawCheck(e.x, e.y, G.checkOn[e.id]); break;
      case 'sign': drawSign(e.x, e.y, e.who); if (!G.seen['s' + e.id]) text('!', e.x, e.y - 34 + Math.sin(T * 0.15) * 2, { size: 12, f: FT, al: 'center', c: '#ffd23a', out: 2.5 }); break;
      case 'walker': case 'hopper': case 'bzzt':
        if (e.dead) { cx.save(); cx.translate(e.x, e.y - 8); cx.rotate(e.dead * 0.25); drawSpawn(0, 8, e.dir, { kind: e.t[0] === 'b' ? 'x' : e.t[0], id: e.id }); cx.restore(); }
        else drawSpawn(e.x, e.y, e.dir, { ph: e.ph, kind: e.t === 'bzzt' ? 'x' : e.t === 'hopper' ? 'h' : 'w', arm: e.arm, id: e.id + BF });
        break;
    }
  }
  const b = G.boss;
  if (b && b.st !== 'dead' && !(b.inv && (T >> 2) % 2)) {
    cx.save(); cx.translate(b.x, b.y); cx.rotate(b.tilt || 0);
    const sq = b.ground ? 1 + Math.sin(T * 0.3) * 0.03 : 0.94;
    cx.scale(1, sq); drawSpawn(0, 0, b.f, { s: 2.9, ph: T * 0.2, arm: b.st === 'wind', noHat: true, id: BF });
    drawSunHat(0, -47, 1.65, b.st === 'stun' ? 0.4 * b.f : Math.sin(T * 0.1) * 0.05);
    cx.restore();
  }
  if (G.hat && !G.hat.gone) drawSunHat(G.hat.x, G.hat.y, 1.2, Math.sin(G.hat.t * 0.06) * 0.25);
  if (G.june) drawJune(G.june.x, G.june.y, G.june.f, { hat: G.june.hat, mad: !G.june.hat });
  for (const s of G.shots) drawZuc(s.x, s.y, s.rot);
  // the player
  if (!(p.inv && !p.dead && !p.beef && (T >> 2) % 2)) {
    if (p.beef > 0) drawBeef(p.x, p.y, p.f, { ph: p.ph, air: !p.ground, judge: p.beef % 120 < 30 });
    else drawZeke(p.x, p.y, p.f, { ph: p.ph, air: !p.ground || p.dead, hurt: p.dead });
  }
  if (p.cool > 0 && !p.dead) for (let i = 0; i < p.cool; i++) { const a = T * 0.08 + i * 2.09; drawCan(p.x + Math.cos(a) * 16, p.y - 12 + Math.sin(a) * 9); }
  for (const q of G.parts) {
    const a = Math.min(1, q.life / q.max * 1.5); cx.globalAlpha = a;
    if (q.k === 'paper') { cx.save(); cx.translate(q.x, q.y); cx.rotate(q.rot); cx.fillStyle = q.c; cx.fillRect(-q.r, -q.r * 0.6, q.r * 2, q.r * 1.2); cx.restore(); }
    else if (q.k === 'can') { cx.save(); cx.translate(q.x, q.y); cx.rotate(q.rot); drawCan(0, 0); cx.restore(); }
    else if (q.k === 'bit') { cx.save(); cx.translate(q.x, q.y); cx.rotate(q.rot); drawSpawn(0, 8, 1, { s: 0.8, id: 3 }); cx.restore(); }
    else { cx.fillStyle = q.c; cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, 7); cx.fill(); if (q.k === 'gas') { cx.strokeStyle = 'rgba(60,90,40,.5)'; cx.lineWidth = 0.6; cx.stroke(); } }
    cx.globalAlpha = 1;
  }
  for (const w of G.words) { const s = Math.min(1, w.t / 6) * (1 + Math.max(0, 6 - w.t) * 0.05); cx.save(); cx.translate(w.x, w.y); cx.scale(s, s); cx.rotate(-0.08); cx.globalAlpha = Math.min(1, (55 - w.t) / 12); text(w.s, 0, 0, { size: 13, f: FT, al: 'center', c: w.c, out: 3 }); cx.restore(); }
  cx.globalAlpha = 1;
  cx.restore();
  if (G.flash) { cx.fillStyle = `rgba(255,250,235,${G.flash / 24})`; cx.fillRect(0, 0, VW, VH); }
  cx.restore();
  drawHUD(); if (G.st === 'play' || G.st === 'cards') drawCaption();
  if (G.boss && G.boss.st !== 'dead') drawBossBar();
  if (G.hint) drawHint();
}

function drawHUD() {
  const p = G.p;
  paper(RR(4, 4, 204, 21, 6), 'rgba(255,250,236,.94)', { sh: 1.4 });
  bust('zeke', 15, 22, 0.42); text('x' + G.lives, 24, 19, { size: 11, f: FT });
  drawPate(52, 14); text(String(G.pate), 60, 19, { size: 11, f: FT });
  for (let i = 0; i < 3; i++) text('J', 92 + i * 11, 20, { size: 13, f: FT, c: i < G.J ? '#ffd23a' : 'rgba(42,29,40,.22)', out: i < G.J ? 2 : 0 });
  cx.save(); cx.translate(134, 14); cx.scale(0.8, 0.8); drawNote(0, 0, 0); cx.restore(); text(G.notes + '/3', 142, 19, { size: 11, f: FT });
  drawJar(176, 15); text(String(G.jar), 184, 19, { size: 11, f: FT });
  const items = [];
  if (p.zuc) items.push(['zuc', p.zuc]); if (p.cool) items.push(['cool', p.cool]); if (p.btn) items.push(['btn', 0]); if (p.min) items.push(['min', 0]);
  if (items.length) {
    const w = items.length * 30 + 6, x0 = VW - 4 - w;
    paper(RR(x0, 4, w, 21, 6), 'rgba(255,250,236,.94)', { sh: 1.4 });
    items.forEach(([k, n], i) => {
      const x = x0 + 14 + i * 30;
      if (k === 'zuc') drawZuc(x - 2, 14, -0.6); if (k === 'cool') drawCooler(x - 2, 16); if (k === 'btn') drawButton(x, 13); if (k === 'min') drawWatch(x, 14, T);
      if (n) text(String(n), x + 7, 22, { size: 9, f: FT });
    });
    if (p.btn && !TOUCH) text('C', VW - 4 - w + 14 + items.findIndex(i => i[0] === 'btn') * 30, 33, { size: 8, f: FT, al: 'center', c: '#fff', out: 2 });
  }
  if (p.beef > 0) {
    paper(RR(4, 28, 92, 12, 5), 'rgba(255,250,236,.94)', { sh: 1 });
    text('BEEF', 9, 37.5, { size: 8.5, f: FT, c: '#a8683a' });
    paper(RR(34, 31.5, 58, 5, 2.5), '#e8dccb', { sh: 0, line: 0.6 });
    paper(RR(34, 31.5, 58 * p.beef / (60 * 14), 5, 2.5), COL.beef, { sh: 0, line: 0 });
  }
}
function drawCaption() {
  const c = G.cap[0]; if (!c) return;
  const inA = Math.min(1, G.capT / 8), y = 270 - 38 * inA;
  const lines = wrap(c.text, 330, 12.5);
  const h = Math.max(30, 14 + lines.length * 13);
  cx.save(); cx.translate(0, (1 - inA) * 20);
  paper(RR(36, y - h + 32, 408, h, 7), c.who === 'patch' ? '#fffdf2' : '#fffaf0', { sh: 2 });
  if (c.who === 'patch') { cx.save(); cx.translate(58, y - h + 32 + h / 2); cx.scale(1.3, 1.3); drawNote(0, 0, 0); cx.restore(); }
  else { cx.save(); cx.beginPath(); cx.arc(58, y - h + 32 + h / 2, 13, 0, 7); cx.fillStyle = COL[c.who] || '#ccc'; cx.fill(); cx.clip(); bust(c.who, 58, y - h + 32 + h / 2 + 14, 0.62); cx.restore();
    cx.beginPath(); cx.arc(58, y - h + 32 + h / 2, 13, 0, 7); cx.strokeStyle = INK; cx.lineWidth = 1; cx.stroke(); }
  text(NAME[c.who] || '', 78, y - h + 32 + 11, { size: 8.5, f: FT, c: c.who === 'patch' ? '#c83838' : '#6a5a64' });
  lines.forEach((l, i) => text(l, 78, y - h + 32 + 23 + i * 13, { size: 12.5 }));
  cx.restore();
}
function drawBossBar() {
  const b = G.boss;
  if (G.bossBanner) { G.bossBanner--; const a = Math.min(1, G.bossBanner / 20);
    cx.globalAlpha = a; paper(RR(100, 86, 280, 56, 8), '#ffd23a', { sh: 3 }); text('BOSS', VW / 2, 104, { size: 10, f: FT, al: 'center', c: '#8a5a2a' });
    text('THE SUN HAT SWARM', VW / 2, 128, { size: 22, f: FT, al: 'center', c: '#fff', out: 4 }); cx.globalAlpha = 1; }
  paper(RR(VW / 2 - 70, 30, 140, 17, 6), 'rgba(255,250,236,.94)', { sh: 1.2 });
  text('SUN HAT SWARM', VW / 2 - 64, 42, { size: 8, f: FT, c: '#8a5a2a' });
  for (let i = 0; i < 6; i++) paper(CI(VW / 2 + 12 + i * 9, 38.5, 3.4), i < b.hp ? COL.june : '#e8dccb', { sh: 0, line: 0.7 });
}
function drawHint() {
  const a = Math.min(1, G.hint / 40);
  cx.globalAlpha = a;
  const s = TOUCH ? 'Pad to move  ·  JUMP  ·  THROW  ·  the red PRESS button' : 'ARROWS move  ·  Z jump  ·  X throw  ·  C press the button  ·  ENTER pause';
  paper(RR(VW / 2 - 160, 50, 320, 18, 6), 'rgba(42,29,40,.82)', { sh: 0, line: 0 });
  text(s, VW / 2, 63, { size: 11, al: 'center', c: '#fff6e0' });
  cx.globalAlpha = 1;
}

// ---------- cards ----------
function drawCards() {
  const c = G.cards[G.cardI];
  if (G.L) { drawBG(G.cam.x, G.cam.y, !!c.night); cx.save(); cx.translate(-G.cam.x, -G.cam.y); drawTiles(G.L, G.cam.x, G.cam.y, 1); cx.restore(); if (G.june) drawWorld(); }
  else drawSky(!!c.night);
  cx.fillStyle = c.night ? 'rgba(10,8,30,.45)' : 'rgba(20,12,24,.3)'; cx.fillRect(0, 0, VW, VH);
  const shown = c.text ? c.text.slice(0, Math.floor(G.cardT * 1.3)) : '';
  if (c.goal) {
    const s = Math.min(1, G.cardT / 10);
    cx.save(); cx.translate(VW / 2, VH / 2); cx.scale(s, s); cx.rotate(-0.03);
    paper(RR(-150, -56, 300, 112, 10), '#ffd23a', { sh: 4 });
    text("TONIGHT'S GOAL", 0, -22, { size: 14, f: FT, al: 'center', c: '#8a5a2a' });
    wrap(c.goal, 260, 24, FT).forEach((l, i) => text(l, 0, 12 + i * 26, { size: 24, f: FT, al: 'center', c: '#fff', out: 4 }));
    cx.restore();
  } else if (c.who === 'narr') {
    paper(RR(40, 156, 400, 84, 6), '#f3e6c4', { sh: 3 });
    text('THE NARRATOR', 54, 174, { size: 10, f: FT, c: '#8a5a2a' });
    wrap(shown, 370, 16).forEach((l, i) => text(l, 54, 196 + i * 18, { size: 16, c: '#3a2a1a' }));
  } else {
    paper(RR(22, 140, 436, 108, 9), '#fffaf0', { sh: 3 });
    cx.save(); cx.beginPath(); rrp(32, 150, 86, 88, 7); cx.fillStyle = COL[c.who] || '#ccc'; cx.fill(); cx.clip(); bust(c.who, 75, 252, 2.3); cx.restore();
    cx.beginPath(); rrp(32, 150, 86, 88, 7); cx.strokeStyle = INK; cx.lineWidth = 1.2; cx.stroke();
    paper(RR(128, 146, 14 + NAME[c.who].length * 8, 17, 4), COL[c.who] || '#ccc', { sh: 1 });
    text(NAME[c.who], 134, 159, { size: 11, f: FT, c: '#fff', out: 2.5 });
    wrap(shown, 310, 16.5).forEach((l, i) => text(l, 130, 186 + i * 19, { size: 16.5 }));
  }
  if (!c.text || shown.length >= c.text.length) text('▶', 446, 242 + Math.sin(T * 0.2) * 1.5, { size: 12, al: 'right', c: c.goal ? '#fff' : INK });
  text(TOUCH ? 'tap to continue · START skips' : 'Z to continue · ENTER skips', VW - 8, 12, { size: 9.5, al: 'right', c: 'rgba(255,255,255,.85)' });
}
function drawEp() {
  drawBG(G.cam.x, G.cam.y, false); cx.save(); cx.translate(-G.cam.x, -G.cam.y); drawTiles(G.L, G.cam.x, G.cam.y, 1); cx.restore();
  const s = Math.min(1, G.stT / 12);
  cx.save(); cx.translate(VW / 2, 112); cx.scale(s, s); cx.rotate(Math.sin(T * 0.03) * 0.02);
  for (let i = 0; i < 16; i++) { cx.save(); cx.rotate(i / 16 * Math.PI * 2 + T * 0.004); paper(PL([0, 0, -18, -170, 18, -170]), i % 2 ? '#ffd23a' : '#ffe680', { sh: 0, line: 0 }); cx.restore(); }
  paper(RR(-150, -40, 300, 80, 10), '#fffaf0', { sh: 4 });
  text('EPISODE 1', 0, -14, { size: 13, f: FT, al: 'center', c: COL.june });
  text("JUNE'S FARM STAND", 0, 18, { size: 28, f: FT, al: 'center', c: COL.zeke, out: 4 });
  cx.restore();
  drawZeke(VW / 2 - 18, 238, 1, { ph: T * 0.2 }); drawBeef(VW / 2 + 18, 238, -1, { ph: T * 0.2, judge: 1 });
}
function drawDead() {
  drawWorld();
  const d = G.dead, s = Math.min(1, d.t / 8);
  cx.fillStyle = 'rgba(20,12,24,.35)'; cx.fillRect(0, 0, VW, VH);
  cx.save(); cx.translate(VW / 2, 74); cx.scale(s, s); cx.rotate(-0.04);
  paper(RR(-170, -34, 340, 68, 10), '#ffd23a', { sh: 4 });
  const ls = wrap(d.tc, 310, 26, FT);
  ls.forEach((l, i) => text(l, 0, 10 - (ls.length - 1) * 13 + i * 26, { size: 26, f: FT, al: 'center', c: '#fff', out: 4.5 }));
  cx.restore();
  d.lines.forEach(([who, s2], i) => {
    if (d.t < 18 + i * 26) return;
    const y = 124 + i * 36;
    paper(RR(50, y, 380, 30, 6), '#fffaf0', { sh: 2 });
    cx.save(); cx.beginPath(); cx.arc(68, y + 15, 11, 0, 7); cx.fillStyle = COL[who]; cx.fill(); cx.clip(); bust(who, 68, y + 27, 0.52); cx.restore();
    text(NAME[who], 86, y + 11, { size: 8, f: FT, c: '#6a5a64' });
    text(s2, 86, y + 24, { size: 12.5 });
  });
  if (d.t > 34) {
    paper(RR(VW / 2 - 92, 236, 184, 24, 6), '#fffaf0', { sh: 2 });
    drawJar(VW / 2 - 76, 249); text(`SWEAR JAR: ${G.jar}   #@!%`, VW / 2 - 64, 253, { size: 11, f: FT });
    text(G.lives > 0 ? `ZEKE x${G.lives}` : 'NO LIVES LEFT', VW - 10, 254, { size: 11, f: FT, al: 'right', c: '#fff', out: 3 });
  }
}
function drawBonus() {
  drawWorld();
  const b = G.bonus, q = b.q[b.i];
  cx.fillStyle = 'rgba(20,12,24,.72)'; cx.fillRect(0, 0, VW, VH);
  for (let i = 0; i < 12; i++) { cx.fillStyle = i % 2 ? 'rgba(32,160,168,.25)' : 'rgba(255,210,58,.18)'; cx.beginPath(); cx.moveTo(VW / 2, -40); const a = i / 12 * Math.PI + T * 0.003; cx.lineTo(VW / 2 + Math.cos(a) * 700, -40 + Math.sin(a) * 700); cx.lineTo(VW / 2 + Math.cos(a + 0.13) * 700, -40 + Math.sin(a + 0.13) * 700); cx.fill(); }
  text("WHO'S THAT J?", VW / 2, 34, { size: 28, f: FT, al: 'center', c: '#ffd23a', out: 5 });
  text(`Brick's game show · question ${b.i + 1} of 3`, VW / 2, 50, { size: 11, al: 'center', c: '#fff6e0' });
  paper(RR(30, 60, 420, 96, 9), '#fffaf0', { sh: 3 });
  cx.save(); cx.beginPath(); rrp(40, 70, 72, 76, 7); cx.fillStyle = COL.brick; cx.fill(); cx.clip(); bust('brick', 76, 158, 2); cx.restore();
  text('BRICK', 124, 84, { size: 10, f: FT, c: COL.brick });
  wrap('"' + q[0] + '"', 310, 16).forEach((l, i) => text(l, 124, 104 + i * 18, { size: 16 }));
  J_OPTS.forEach((k, i) => {
    const x = 45 + i * 135, sel = b.res ? k === b.res.who || i === b.sel : i === b.sel;
    const col = b.res ? (k === b.res.who ? '#7ad86a' : i === b.sel ? '#e86a5a' : '#fffaf0') : (sel ? '#ffd23a' : '#fffaf0');
    paper(RR(x, 168, 120, 64, 8), col, { sh: 2.5, line: sel ? 2 : 1 });
    cx.save(); cx.beginPath(); rrp(x + 6, 174, 46, 52, 6); cx.fillStyle = COL[k]; cx.fill(); cx.clip(); bust(k, x + 29, 232, 1.25); cx.restore();
    text(NAME[k].replace('MAYOR ', ''), x + 58, 196, { size: 12, f: FT });
    text(TOUCH ? 'tap' : 'press ' + (i + 1), x + 58, 212, { size: 10, c: '#6a5a64' });
  });
  if (b.res) {
    paper(RR(60, 238, 360, 28, 7), b.res.ok ? '#7ad86a' : '#e86a5a', { sh: 2 });
    const s = b.res.ok ? `CORRECT. +25 PATE.  ${NAME[b.res.who]}: "${J_HUFF[b.res.who]}"` : `WRONG J. It was ${NAME[b.res.who]}. "${J_HUFF[b.res.who]}"`;
    wrap(s, 340, 11).slice(0, 2).forEach((l, i, a) => text(l, VW / 2, 250 + i * 12 - (a.length - 1) * 5, { size: 11, al: 'center', c: '#fff', out: 2.5 }));
  }
}
function drawPause() {
  drawWorld();
  cx.fillStyle = 'rgba(20,12,24,.6)'; cx.fillRect(0, 0, VW, VH);
  paper(RR(110, 50, 260, 156, 10), '#fffaf0', { sh: 3 });
  text('PAUSED', VW / 2, 82, { size: 26, f: FT, al: 'center', c: COL.zeke, out: 4 });
  text('A word from our sponsor: the Gas-N-Go.', VW / 2, 100, { size: 11, al: 'center', c: '#6a5a64' });
  text('Air is free. Pump four is broken.', VW / 2, 113, { size: 11, al: 'center', c: '#6a5a64' });
  text(`Pate ${G.pateGot} · J ${G.J}/3 · Patch notes ${G.notes}/3`, VW / 2, 136, { size: 12, al: 'center' });
  text(`Swear jar ${G.jar} · Sound ${muted ? 'off' : 'on'} (M)`, VW / 2, 151, { size: 12, al: 'center' });
  paper(RR(130, 168, 104, 28, 6), '#ffd23a', { sh: 2 }); text(TOUCH ? 'RESUME' : 'RESUME (Z)', 182, 187, { size: 11, f: FT, al: 'center' });
  paper(RR(246, 168, 104, 28, 6), '#e8dccb', { sh: 2 }); text(TOUCH ? 'QUIT' : 'QUIT (C)', 298, 187, { size: 11, f: FT, al: 'center' });
}
function drawTitle() {
  drawBG(T * 0.5, 0, false);
  paper(() => { cx.beginPath(); cx.moveTo(-5, 222); for (let x = 0; x <= VW + 10; x += 16) cx.lineTo(x, 220 + hsh(x) * 3); cx.lineTo(VW + 5, VH + 5); cx.lineTo(-5, VH + 5); cx.closePath(); }, '#8e5c3a', { sh: 0 });
  paper(() => { cx.beginPath(); cx.moveTo(-5, 218); for (let x = 0; x <= VW + 10; x += 8) cx.lineTo(x, 218 + hsh(x * 0.3) * 2); for (let x = VW + 10; x >= -5; x -= 4) cx.lineTo(x, 224 + (x / 4 % 2) * 2.5); cx.closePath(); }, '#6cbf4a', { sh: 0, line: 0.9 });
  drawZeke(118, 220, 1, { ph: T * 0.18 }); drawBeef(150, 220, 1, { ph: T * 0.18, judge: (T % 200) < 40 });
  for (let i = 0; i < 4; i++) { const hop = Math.abs(Math.sin(T * 0.07 + i * 1.3)) * 14; drawSpawn(330 + i * 28, 220 - hop, -1, { ph: T * 0.2 + i, id: i * 9 + BF, kind: i === 2 ? 'x' : 'w' }); }
  cx.save(); cx.translate(VW / 2, 0);
  text('MISTAKE BAY PRESENTS', 0, 34, { size: 11, f: FT, al: 'center', c: '#fff', out: 3 });
  cx.save(); cx.rotate(-0.04);
  text('OOPS IN', 3, 85, { size: 46, f: FT, al: 'center', c: COL.cache });
  text('OOPS IN', 0, 82, { size: 46, f: FT, al: 'center', c: '#ffd23a', out: 6 });
  text('ADVANCE', 3, 131, { size: 46, f: FT, al: 'center', c: COL.cache });
  text('ADVANCE', 0, 128, { size: 46, f: FT, al: 'center', c: '#ffd23a', out: 6 });
  cx.restore();
  paper(RR(-96, 140, 192, 22, 6), '#fffaf0', { sh: 2 });
  text('A Zeke and Beef platformer', 0, 156, { size: 14, al: 'center' });
  cx.restore();
  if ((T >> 5) % 2 === 0) text(TOUCH ? 'TAP TO START' : 'PRESS Z TO START', VW / 2, 252, { size: 15, f: FT, al: 'center', c: '#fff', out: 4 });
  text(`Sound ${muted ? 'off' : 'on'} · M`, VW - 8, 14, { size: 10, al: 'right', c: '#fff', out: 2.5 });
}
function drawOver() {
  drawSky(true);
  cx.fillStyle = 'rgba(10,8,20,.4)'; cx.fillRect(0, 0, VW, VH);
  cx.save(); cx.translate(VW / 2, 70); cx.rotate(-0.08); cx.strokeStyle = '#ff4a4a'; cx.lineWidth = 4; cx.strokeRect(-130, -32, 260, 60);
  text('CANCELLED.', 0, 14, { size: 40, f: FT, al: 'center', c: '#ff4a4a' }); cx.restore();
  paper(RR(70, 130, 340, 74, 9), '#fffaf0', { sh: 3 });
  cx.save(); cx.beginPath(); rrp(80, 138, 58, 58, 6); cx.fillStyle = COL.vern; cx.fill(); cx.clip(); bust('vern', 109, 202, 1.5); cx.restore();
  text('VERN', 150, 152, { size: 10, f: FT, c: '#6a5a64' });
  text('Two stars. Would not recommend.', 150, 172, { size: 15 });
  text('Air is free. Lives are not.', 150, 190, { size: 15 });
  if (G.stT > 40) text(TOUCH ? 'TAP TO RE-SHOOT THE EPISODE' : 'PRESS Z TO RE-SHOOT THE EPISODE', VW / 2, 240, { size: 14, f: FT, al: 'center', c: '#fff', out: 3 });
}
function drawClear() {
  drawBG(G.cam.x, G.cam.y, false);
  cx.fillStyle = 'rgba(20,12,24,.35)'; cx.fillRect(0, 0, VW, VH);
  paper(RR(60, 14, 360, 242, 10), '#fffaf0', { sh: 4 });
  text('EPISODE 1 COMPLETE', VW / 2, 44, { size: 24, f: FT, al: 'center', c: COL.zeke, out: 4 });
  text("June's Farm Stand", VW / 2, 60, { size: 13, al: 'center', c: '#6a5a64' });
  const tot = G.L.ents.filter(e => e.t === 'pate').length;
  const share = clamp(26 - G.deaths * 2 + G.J * 3 + G.notes * 3, 2, 40);
  const rows = [['Pate cans', `${G.pateGot} / ${tot}`], ['J tokens', `${G.J} / 3`], ['Patch notes', `${G.notes} / 3`], ['Swear jar', String(G.jar)], ['Ratings', `${share} share`]];
  rows.forEach(([k, v], i) => { text(k, 110, 86 + i * 18, { size: 15 }); text(v, 370, 86 + i * 18, { size: 15, f: FT, al: 'right' }); });
  cx.strokeStyle = 'rgba(42,29,40,.2)'; cx.beginPath(); cx.moveTo(100, 180); cx.lineTo(380, 180); cx.stroke();
  text("TONIGHT'S GOAL: Zeke fixes it himself.", VW / 2, 198, { size: 14, al: 'center' });
  if (G.stT > 30) { const s = Math.min(1, (G.stT - 30) / 6) * (1 + Math.max(0, 36 - G.stT) * 0.1); cx.save(); cx.translate(VW / 2, 226); cx.scale(s, s); cx.rotate(-0.1); cx.strokeStyle = '#d83030'; cx.lineWidth = 2.5; cx.strokeRect(-92, -15, 184, 26); text('DID IT HAPPEN? NO.', 0, 5, { size: 16, f: FT, al: 'center', c: '#d83030' }); cx.restore(); if (G.stT === 31) sfx.stamp(); }
  text('save: v0.47.1-hotfix-FINAL2', VW / 2, 252, { size: 9.5, al: 'center', c: '#8a7a84' });
}
function drawNobody() {
  cx.fillStyle = '#fbf1dc'; cx.fillRect(0, 0, VW, VH);
  for (let i = 0; i < 20; i++) { cx.fillStyle = i % 2 ? '#f6e6c6' : '#fbf1dc'; cx.beginPath(); cx.moveTo(VW / 2, VH / 2); const a = i / 20 * Math.PI * 2 + T * 0.002; cx.lineTo(VW / 2 + Math.cos(a) * 600, VH / 2 + Math.sin(a) * 600); cx.lineTo(VW / 2 + Math.cos(a + 0.32) * 600, VH / 2 + Math.sin(a + 0.32) * 600); cx.fill(); }
  const s = Math.min(1, G.stT / 10);
  cx.save(); cx.translate(VW / 2, 84); cx.scale(s, s); cx.rotate(-0.03);
  text('NOBODY', 0, -8, { size: 40, f: FT, al: 'center', c: COL.june, out: 6 });
  text('LEARNED ANYTHING.', 0, 34, { size: 40, f: FT, al: 'center', c: COL.june, out: 6 });
  cx.restore();
  drawBeef(VW / 2 - 4, 196, 1, { ph: 0, judge: 1 });
  paper(RR(80, 206, 320, 26, 7), '#fffaf0', { sh: 2 });
  text("Woof. (TRANSLATION: 'Next week: the Gas-N-Go. Pump four.')", VW / 2, 223, { size: 12.5, al: 'center' });
  if (G.stT > 40) text('Episode 2 is not built yet. ' + (TOUCH ? 'Tap' : 'Press Z') + ' for the title.', VW / 2, 254, { size: 11, al: 'center', c: '#8a7a84' });
}

function draw() {
  cx.setTransform(SC, 0, 0, SC, 0, 0);
  switch (G.st) {
    case 'title': drawTitle(); break;
    case 'cards': drawCards(); break;
    case 'ep': drawEp(); break;
    case 'play': drawWorld(); break;
    case 'pause': drawPause(); break;
    case 'dead': drawDead(); break;
    case 'bonus': drawBonus(); break;
    case 'over': drawOver(); break;
    case 'clear': drawClear(); break;
    case 'nobody': drawNobody(); break;
    default: if (G.L && G.p) drawWorld();
  }
  cx.globalAlpha = 0.06; cx.fillStyle = GRAIN; cx.fillRect(0, 0, VW, VH); cx.globalAlpha = 1;
}
let last = performance.now(), acc = 0;
function frame(now) {
  acc += Math.min(100, now - last); last = now;
  let n = 0; while (acc >= 1000 / 60 && n < 5) { step(); acc -= 1000 / 60; n++; }
  try { draw(); } catch (err) { console.error(err); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
