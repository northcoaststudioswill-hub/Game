// OOPS IN ADVANCE: drawing every state.
'use strict';
function drawWorld() {
  if (G.L.run && G.run) return drawRun();
  const L = G.L, cam = G.cam, p = G.p;
  cx.save();
  const shk = G.shake * [0, 0.35, 1][SET.shake]; if (shk) cx.translate(rand(-shk, shk), rand(-shk, shk));
  const th = EP().theme;
  drawBGT(th, cam.x, cam.y, false); drawBGX(th, cam.x, cam.y); drawAmbient(th, cam.x, cam.y);
  cx.save(); camApply();
  drawExtras();
  drawTilesT(L, cam.x, cam.y, G.fakeA, th);
  for (const e of G.ents) {
    if (!onScreen(e, 40)) continue;
    const bob = Math.sin(T * 0.08 + e.ph) * 1.5;
    switch (e.t) {
      case 'wagon': drawVehicle(e.x, e.y, e.w, e.k); break;
      case 'fork': drawFork(e.x, e.y - 8 + bob, T); break;
      case 'sav': drawSavLight(e.x, e.y, e.dead); break;
      case 'fan': drawFan(e); break;
      case 'steam': drawSteam(e); break;
      case 'valve': drawValve(e); break;
      case 'exit': drawExit(e); break;
      case 'turn': drawTurnCam(e); break;
      case 'roll':
        cx.save(); cx.translate(e.x, e.y - 6.5); if (e.dead) cx.rotate(e.dead * 0.25);
        paper(CI(0, 0, 6.5), '#2a2a30', { sh: 1 }); cx.save(); cx.rotate(e.ph); cx.strokeStyle = '#5a5a64'; cx.lineWidth = 1; for (let i = 0; i < 4; i++) { cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(Math.cos(i * 1.57) * 6, Math.sin(i * 1.57) * 6); cx.stroke(); } cx.restore();
        drawSpawn(0, 2, Math.sign(e.vx) || 1, { s: 0.62, id: e.id, noHat: false, ph: 0 }); cx.restore(); break;
      case 'drip':
        if (e.st === 'gone') break;
        { const s = e.st === 'hang' ? 0.8 + Math.sin(T * 0.1 + e.ph) * 0.1 : 1, wob2 = e.st === 'wobble' ? Math.sin(T * 0.8) * 1.2 : 0;
          paper(() => { cx.beginPath(); cx.moveTo(e.x + wob2, e.y - 9 * s); cx.quadraticCurveTo(e.x + 4.5 * s + wob2, e.y - 2, e.x + wob2, e.y); cx.quadraticCurveTo(e.x - 4.5 * s + wob2, e.y - 2, e.x + wob2, e.y - 9 * s); cx.closePath(); }, '#8aa84a', { sh: 0.8, line: 0.8 }); }
        break;
      case 'picc': case 'strider': case 'spring': case 'kite': case 'bellows':
        cx.save(); cx.translate(e.x, e.y); if (e.dead) { cx.translate(0, -e.h / 2); cx.rotate(e.dead * 0.2); cx.translate(0, e.h / 2); }
        if (e.inv && (T >> 2) % 2) cx.globalAlpha = 0.5;
        drawReed(0, e.t === 'kite' ? 6 : 0, e.dir || 1, { kind: e.t, ph: e.ph * (e.t === 'picc' ? 1.4 : 1), squash: e.t === 'spring' && e.ground ? 2 : 0 }); cx.globalAlpha = 1; cx.restore(); break;
      case 'pate': drawPate(e.x, e.y - 8 + bob); break;
      case 'J': if (foundBefore(e.id)) cx.globalAlpha = 0.4; drawJTok(e.x, e.y - 9 + bob, T + e.ph * 20); cx.globalAlpha = 1; break; // found on an earlier visit: see-through
      case 'note': if (foundBefore(e.id)) cx.globalAlpha = 0.4; drawNote(e.x, e.y - 9 + bob, T); cx.globalAlpha = 1; break;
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
  drawBoss(); drawBShots();
  if (G.hat && !G.hat.gone) drawSunHat(G.hat.x, G.hat.y, 1.2, Math.sin(G.hat.t * 0.06) * 0.25);
  if (G.june) drawJune(G.june.x, G.june.y, G.june.f, { hat: G.june.hat, mad: !G.june.hat });
  for (const s of G.shots) drawZuc(s.x, s.y, s.rot);
  for (const r of G.rings) { cx.strokeStyle = `rgba(255,122,216,${r.life / 36})`; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(r.x, r.y, r.r, 0, 7); cx.stroke(); cx.lineWidth = 1; cx.beginPath(); cx.arc(r.x, r.y, r.r * 0.8, 0, 7); cx.stroke(); }
  // the player
  if (!(p.inv && !p.dead && !p.beef && (T >> 2) % 2)) {
    if (p.beef > 0) drawBeef(p.x, p.y, p.f, { ph: p.ph, air: !p.ground, judge: p.beef % 120 < 30 });
    else { const [qx, qy] = exSquash(); cx.save(); cx.translate(p.x, p.y); cx.scale(qx, qy); cx.translate(-p.x, -p.y);
      if (G.hero) drawHero(G.hero.who, p.x, p.y, p.f, { ph: p.ph, air: !p.ground || p.dead, hurt: p.dead });
      else drawZeke(p.x, p.y, p.f, { ph: p.ph, air: !p.ground || p.dead, hurt: p.dead });
      cx.restore(); }
  }
  drawWater(L, cam.x, cam.y);
  if (p.cool > 0 && !p.dead) for (let i = 0; i < p.cool; i++) { const a = T * 0.08 + i * 2.09; drawCan(p.x + Math.cos(a) * 16, p.y - 12 + Math.sin(a) * 9); }
  for (const q of G.parts) {
    const a = Math.min(1, q.life / q.max * 1.5); cx.globalAlpha = a;
    if (q.k === 'paper') { cx.save(); cx.translate(q.x, q.y); cx.rotate(q.rot); cx.fillStyle = q.c; cx.fillRect(-q.r, -q.r * 0.6, q.r * 2, q.r * 1.2); cx.restore(); }
    else if (q.k === 'can') { cx.save(); cx.translate(q.x, q.y); cx.rotate(q.rot); drawCan(0, 0); cx.restore(); }
    else if (q.k === 'note') { cx.save(); cx.translate(q.x, q.y); cx.rotate(q.rot); drawNoteGlyph(0, 0, q.c, 0.8); cx.restore(); }
    else if (q.k === 'bub') { cx.strokeStyle = q.c; cx.lineWidth = 0.7; cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, 7); cx.stroke(); }
    else if (q.k === 'bit') { cx.save(); cx.translate(q.x, q.y); cx.rotate(q.rot); drawSpawn(0, 8, 1, { s: 0.8, id: 3 }); cx.restore(); }
    else { cx.fillStyle = q.c; cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, 7); cx.fill(); if (q.k === 'gas') { cx.strokeStyle = 'rgba(60,90,40,.5)'; cx.lineWidth = 0.6; cx.stroke(); } }
    cx.globalAlpha = 1;
  }
  for (const w of G.words) { const s = Math.min(1, w.t / 6) * (1 + Math.max(0, 6 - w.t) * 0.05); cx.save(); cx.translate(w.x, w.y); cx.scale(s, s); cx.rotate(-0.08); cx.globalAlpha = Math.min(1, (55 - w.t) / 12); text(w.s, 0, 0, { size: 13, f: FT, al: 'center', c: w.c, out: 3 }); cx.restore(); }
  cx.globalAlpha = 1;
  if (G.st === 'play') drawExBubbles(); // the town's chatter only while you play, not behind votes, deaths or menus
  cx.restore();
  if (G.flash) { cx.fillStyle = `rgba(255,250,235,${G.flash / 24})`; cx.fillRect(0, 0, VW, VH); }
  if (G.glitchT > 0) { G.glitchT--; for (let i = 0; i < 5; i++) { const y = rand(0, VH), h = rand(3, 14); cx.drawImage(cv, 0, y * SC, cv.width, h * SC, rand(-14, 14), y, VW, h); } cx.fillStyle = 'rgba(255,42,168,.12)'; cx.fillRect(0, 0, VW, VH); }
  cx.restore();
  if (G.p) drawDark((G.p.x - G.cam.x) * (G.zoom || 1), (G.p.y - 12 - G.cam.y) * (G.zoom || 1));
  drawCutFX(); drawHUD(); if (G.st === 'play' || G.st === 'cards') drawCaption();
  if (G.look > 12 && G.st === 'play') text('[WIDE SHOT]', VW / 2, VH - 10, { size: 10, f: FT, al: 'center', c: '#fff6e0', out: 2.5 });
  if (G.boss && G.boss.st !== 'dead') drawBossBar();
  if (G.hint && (G.st === 'play' || G.st === 'run')) drawHint(); // only while you're actually playing
}

const NUMW = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];
function drawHUD() {
  const p = G.p;
  paper(RR(4, 4, 204, 21, 6), 'rgba(255,250,236,.94)', { sh: 1.4 });
  { const hw = G.hero ? G.hero.who : 'zeke'; cx.save(); cx.beginPath(); cx.arc(15, 14, 8.5, 0, 7); cx.fillStyle = COL[hw] || '#ccc'; cx.fill(); cx.clip(); bust(hw, 15, 21, 0.4); cx.restore(); cx.beginPath(); cx.arc(15, 14, 8.5, 0, 7); cx.strokeStyle = INK; cx.lineWidth = 0.8; cx.stroke(); } text('x' + G.lives, 24, 19, { size: 11, f: FT });
  drawPate(52, 14); text(String(G.pate), 60, 19, { size: 11, f: FT });
  for (let i = 0; i < 3; i++) text('J', 92 + i * 11, 20, { size: 13, f: FT, c: i < G.J ? '#ffd23a' : 'rgba(42,29,40,.22)', out: i < G.J ? 2 : 0 });
  cx.save(); cx.translate(134, 14); cx.scale(0.8, 0.8); drawNote(0, 0, 0); cx.restore(); text(G.notes + '/3', 142, 19, { size: 11, f: FT });
  drawJar(176, 15); text(String(G.jar), 184, 19, { size: 11, f: FT });
  const items = [];
  if (p.fork) items.push(['fork', p.fork]); if (p.zuc) items.push(['zuc', p.zuc]); if (p.cool) items.push(['cool', p.cool]); if (p.btn) items.push(['btn', 0]); if (p.min) items.push(['min', 0]);
  if (items.length) {
    const w = items.length * 30 + 6, x0 = VW - 4 - w;
    paper(RR(x0, 4, w, 21, 6), 'rgba(255,250,236,.94)', { sh: 1.4 });
    items.forEach(([k, n], i) => {
      const x = x0 + 14 + i * 30;
      if (k === 'fork') drawFork(x, 16, T); if (k === 'zuc') drawZuc(x - 2, 14, -0.6); if (k === 'cool') drawCooler(x - 2, 16); if (k === 'btn') drawButton(x, 13); if (k === 'min') drawWatch(x, 14, T);
      if (n) text(String(n), x + 7, 22, { size: 9, f: FT });
    });
    if (p.btn && glyphMode() !== 'touch') { const g = glyphFor('btn'), gx = VW - 4 - w + 14 + items.findIndex(i => i[0] === 'btn') * 30; drawGlyph(g, gx - glyphW(g, 9) / 2, 37, 9); }
  }
  if (p.beef > 0) {
    paper(RR(4, 28, 92, 12, 5), 'rgba(255,250,236,.94)', { sh: 1 });
    text('BEEF', 9, 37.5, { size: 8.5, f: FT, c: '#a8683a' });
    paper(RR(34, 31.5, 58, 5, 2.5), '#e8dccb', { sh: 0, line: 0.6 });
    paper(RR(34, 31.5, 58 * p.beef / (60 * 14), 5, 2.5), COL.beef, { sh: 0, line: 0 });
  }
  drawDevTag();
}
function drawCaption() {
  if (PORTRAIT && TOUCH) return; // held upright, the captions are in the deck, big
  const c = G.cap[0]; if (!c) return;
  const inA = Math.min(1, G.capT / 8), y = 270 - 38 * inA - (CTL.h ? 11 : 0);
  const nar = TOUCH && INPUT === 'touch'; // sideways on a phone the pad and the buttons sit on the picture: keep between them
  const X0 = nar ? 62 : 36, BW = nar ? 344 : 408, lines = wrap(c.text, nar ? 278 : 330, 12.5);
  const h = Math.max(30, 14 + lines.length * 13);
  cx.save(); cx.translate(0, (1 - inA) * 20);
  paper(RR(X0, y - h + 32, BW, h, 7), c.who === 'patch' ? '#fffdf2' : '#fffaf0', { sh: 2 });
  if (c.who === 'patch') { cx.save(); cx.translate(X0 + 22, y - h + 32 + h / 2); cx.scale(1.3, 1.3); drawNote(0, 0, 0); cx.restore(); }
  else { cx.save(); cx.beginPath(); cx.arc(X0 + 22, y - h + 32 + h / 2, 13, 0, 7); cx.fillStyle = COL[c.who] || '#ccc'; cx.fill(); cx.clip(); bust(c.who, X0 + 22, y - h + 32 + h / 2 + 11, 0.62); cx.restore();
    cx.beginPath(); cx.arc(X0 + 22, y - h + 32 + h / 2, 13, 0, 7); cx.strokeStyle = INK; cx.lineWidth = 1; cx.stroke(); }
  text(NAME[c.who] || '', X0 + 42, y - h + 32 + 11, { size: 8.5, f: FT, c: c.who === 'patch' ? '#c83838' : '#6a5a64' });
  lines.forEach((l, i) => text(l, X0 + 42, y - h + 32 + 23 + i * 13, { size: 12.5 }));
  cx.restore();
}
function drawBossBar() {
  const b = G.boss;
  if (G.bossBanner) { G.bossBanner--; const a = Math.min(1, G.bossBanner / 20);
    cx.globalAlpha = a; paper(RR(100, 86, 280, 56, 8), '#ffd23a', { sh: 3 }); text('BOSS', VW / 2, 104, { size: 10, f: FT, al: 'center', c: '#8a5a2a' });
    text(EP().bossName, VW / 2, 128, { size: 22, f: FT, al: 'center', c: '#fff', out: 4 }); cx.globalAlpha = 1; }
  const nm = EP().bossName.replace('THE ', ''), bw = 92 + b.max * 9;
  paper(RR(VW / 2 - bw / 2, 30, bw, 17, 6), 'rgba(255,250,236,.94)', { sh: 1.2 });
  text(nm, VW / 2 - bw / 2 + 6, 42, { size: 8, f: FT, c: '#8a5a2a' });
  for (let i = 0; i < b.max; i++) paper(CI(VW / 2 + bw / 2 - 8 - (b.max - 1 - i) * 9, 38.5, 3.4), i < b.hp ? (b.reed ? '#ff7ad8' : COL.june) : '#e8dccb', { sh: 0, line: 0.7 });
}
function drawHint() {
  const a = Math.min(1, G.hint / 40);
  cx.globalAlpha = a;
  paper(RR(VW / 2 - 175, 50, 350, 18, 6), 'rgba(42,29,40,.82)', { sh: 0, line: 0 });
  if (glyphMode() === 'touch') text('Pad to move  ·  JUMP  ·  THROW  ·  the red PRESS button', VW / 2, 63, { size: 11, al: 'center', c: '#fff6e0' });
  else ptext('{move} move  ·  {jump} jump  ·  {throw} throw  ·  {btn} press the button  ·  {pause} pause', VW / 2, 63, { size: 11, al: 'center', c: '#fff6e0' });
  cx.globalAlpha = 1;
}

// ---------- cards ----------
function drawCards() {
  const c = G.cards[G.cardI];
  drawScene();
  if (c.moment) drawMoment(c);
  if (c.goal) {
    const s = Math.min(1, G.cardT / 10);
    cx.save(); cx.translate(VW / 2, VH / 2); cx.scale(s, s); cx.rotate(-0.03);
    paper(RR(-150, -56, 300, 112, 10), '#ffd23a', { sh: 4 });
    text("TONIGHT'S GOAL", 0, -22, { size: 14, f: FT, al: 'center', c: '#8a5a2a' });
    wrap(c.goal, 260, 24, FT).forEach((l, i) => text(l, 0, 12 + i * 26, { size: 24, f: FT, al: 'center', c: '#fff', out: 4 }));
    cx.restore();
  }
  if (!ctlOn()) ptext(glyphMode() === 'touch' ? 'tap to continue · II skips' : '{jump} continue · {start} skips', VW - 8, 24, { size: 9.5, al: 'right', c: 'rgba(255,255,255,.85)' });
}
function drawEp() {
  if (G.L.run && G.run) drawRun(true); else { drawBGT(EP().theme, G.cam.x, G.cam.y, false); cx.save(); camApply(); drawTilesT(G.L, G.cam.x, G.cam.y, 1, EP().theme); cx.restore(); }
  const s = Math.min(1, G.stT / 12);
  cx.save(); cx.translate(VW / 2, 112); cx.scale(s, s); cx.rotate(Math.sin(T * 0.03) * 0.02);
  for (let i = 0; i < 16; i++) { cx.save(); cx.rotate(i / 16 * Math.PI * 2 + T * 0.004); paper(PL([0, 0, -18, -170, 18, -170]), i % 2 ? '#ffd23a' : '#ffe680', { sh: 0, line: 0 }); cx.restore(); }
  paper(RR(-160, -48, 320, 96, 10), '#fffaf0', { sh: 4 });
  text(`EPISODE ${EP().n} · ACT ${NUMW[G.act]} OF ${NUMW[nActs(G.ep) - 1]}`, 0, -24, { size: 12, f: FT, al: 'center', c: COL.june });
  text(EP().title, 0, 6, { size: 26, f: FT, al: 'center', c: COL.zeke, out: 4 });
  text(EP().acts[G.act].title, 0, 32, { size: 14, f: FT, al: 'center', c: '#6a5a64' });
  { const r = actFound(G.ep, G.act); if (SAVE.eps[G.ep].clear || (SAVE.eps[G.ep].reached || 0) > G.act) { const all = actDone(G.ep, G.act); paper(RR(-104, 50, 208, 16, 5), all ? '#ffd23a' : '#2a1d28', { sh: 1.5 }); text(all ? 'EVERYTHING FOUND IN THIS ACT' : `FOUND SO FAR  ·  J ${r.J[0]}/${r.J[1]}  ·  NOTES ${r.note[0]}/${r.note[1]}  ·  PATE ${Math.floor(100 * r.pate[0] / Math.max(1, r.pate[1]))}%`, 0, 61.5, { size: 8.5, f: FT, al: 'center', c: all ? INK : '#fff6e0' }); } }
  if (EP().acts[G.act].hyb) { cx.save(); cx.translate(118, -46); cx.rotate(0.12); paper(RR(-46, -9, 92, 18, 4), '#c83838', { sh: 2 }); text('● CAMERA TWO', 0, 4.5, { size: 10, f: FT, al: 'center', c: '#fff' }); cx.restore(); }
  cx.restore();
  const ct = EP().acts[G.act];
  if (ct.cut) {
    cx.save(); cx.translate(VW / 2 + 118, 66); cx.rotate(0.12); paper(RR(-50, -9, 100, 18, 4), '#8a5a32', { sh: 2 }); text('● CUTAWAY', 0, 4.5, { size: 10, f: FT, al: 'center', c: '#ffd9a0' }); cx.restore();
    paper(RR(VW / 2 - 150, 172, 300, 30, 7), '#fffaf0', { sh: 2 }); text(`PLAYING AS ${NAME[ct.hero]} · ${ct.when}`, VW / 2, 184, { size: 9, f: FT, al: 'center', c: COL[ct.hero] || INK }); text(HEROES[ct.hero].ability, VW / 2, 197, { size: 10, al: 'center', c: '#6a5a64' });
    drawHero(ct.hero, VW / 2, 238, 1, { ph: T * 0.2 });
  } else { drawZeke(VW / 2 - 18, 238, 1, { ph: T * 0.2 }); drawBeef(VW / 2 + 18, 238, -1, { ph: T * 0.2, judge: 1 }); }
  drawReceipt();
}
function drawDead() {
  { const h = G.hint; G.hint = 0; drawWorld(); G.hint = h; } // no how-to-play strip behind the banner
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
    cx.save(); cx.beginPath(); cx.arc(68, y + 15, 11, 0, 7); cx.fillStyle = COL[who]; cx.fill(); cx.clip(); bust(who, 68, y + 24, 0.52); cx.restore();
    text(NAME[who], 86, y + 11, { size: 8, f: FT, c: '#6a5a64' });
    text(s2, 86, y + 24, { size: 12.5 });
  });
  if (d.t > 34) {
    paper(RR(VW / 2 - 118, 222, 236, 24, 6), '#fffaf0', { sh: 2 }); // the jar and the lives left share one card, clear of the touch buttons
    drawJar(VW / 2 - 102, 235); text(`SWEAR JAR: ${G.jar}  #@!%`, VW / 2 - 90, 239, { size: 11, f: FT });
    text(G.lives > 0 ? `ZEKE x${G.lives}` : 'NO LIVES LEFT', VW / 2 + 108, 239, { size: 11, f: FT, al: 'right', c: G.lives > 1 ? COL.zeke : '#c83838', out: G.lives > 1 ? 2.5 : 0 });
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
  cx.save(); cx.beginPath(); rrp(40, 70, 72, 76, 7); cx.fillStyle = COL.brick; cx.fill(); cx.clip(); bust('brick', 76, 140, 1.8); cx.restore();
  text('BRICK', 124, 84, { size: 10, f: FT, c: COL.brick });
  wrap('"' + q[0] + '"', 310, 16).forEach((l, i) => text(l, 124, 104 + i * 18, { size: 16 }));
  J_OPTS.forEach((k, i) => {
    const x = 45 + i * 135, sel = b.res ? k === b.res.who || i === b.sel : i === b.sel;
    const col = b.res ? (k === b.res.who ? CS().zone : i === b.sel ? CS().bad : '#fffaf0') : (sel ? '#ffd23a' : '#fffaf0');
    paper(RR(x, 168, 120, 64, 8), col, { sh: 2.5, line: sel ? 2 : 1 });
    cx.save(); cx.beginPath(); rrp(x + 6, 174, 46, 52, 6); cx.fillStyle = COL[k]; cx.fill(); cx.clip(); bust(k, x + 29, 222, 1.25); cx.restore();
    text(NAME[k].replace('MAYOR ', ''), x + 58, 196, { size: 12, f: FT });
    const gm = glyphMode(); if (gm === 'keys' || gm === 'touch') text(gm === 'touch' ? 'tap' : 'press ' + (i + 1), x + 58, 212, { size: 10, c: '#6a5a64' });
    if (b.res && SET.cbs && (k === b.res.who || i === b.sel)) text(k === b.res.who ? '✓' : '✗', x + 108, 186, { size: 16, f: FT, al: 'center', c: INK });
  });
  if (b.res) {
    paper(RR(60, 238, 360, 28, 7), b.res.ok ? CS().good : CS().bad, { sh: 2 });
    const s = b.res.ok ? `CORRECT. +25 PATE.  ${NAME[b.res.who]}: "${J_HUFF[b.res.who]}"` : `WRONG J. It was ${NAME[b.res.who]}. "${J_HUFF[b.res.who]}"`;
    wrap(s, 340, 11).slice(0, 2).forEach((l, i, a) => text(l, VW / 2, 250 + i * 12 - (a.length - 1) * 5, { size: 11, al: 'center', c: '#fff', out: 2.5 }));
  }
}
function drawTitle() {
  drawBG(T * 0.5, 0, false);
  paper(() => { cx.beginPath(); cx.moveTo(-5, 222); for (let x = 0; x <= VW + 10; x += 16) cx.lineTo(x, 220 + hsh(x) * 3); cx.lineTo(VW + 5, VH + 5); cx.lineTo(-5, VH + 5); cx.closePath(); }, '#8e5c3a', { sh: 0 });
  paper(() => { cx.beginPath(); cx.moveTo(-5, 218); for (let x = 0; x <= VW + 10; x += 8) cx.lineTo(x, 218 + hsh(x * 0.3) * 2); for (let x = VW + 10; x >= -5; x -= 4) cx.lineTo(x, 224 + (x / 4 % 2) * 2.5); cx.closePath(); }, '#6cbf4a', { sh: 0, line: 0.9 });
  // the rest of the town, lined up behind them: it's everybody's season now
  ['june', 'brick', 'vern', 'gary', 'glenn', 'mort', 'kael', 'cache', 'trish', 'todd'].forEach((w, i) => {
    const x = 176 + i * 16, hop = (T + i * 23) % 260 < 14 ? Math.sin(((T + i * 23) % 260) / 14 * Math.PI) * 5 : 0;
    drawCast(w, x, 214 - (i % 2) * 3 - hop, i < 5 ? -1 : 1, { air: hop > 0 });
  });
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
  paper(RR(-118, 140, 236, 22, 6), '#fffaf0', { sh: 2 });
  text('A Mistake Bay platformer · Season 1', 0, 156, { size: 14, al: 'center' });
  cx.restore();
  if ((T >> 5) % 2 === 0) { if (glyphMode() === 'touch') text('TAP TO START', VW / 2, 252, { size: 15, f: FT, al: 'center', c: '#fff', out: 4 }); else ptext('PRESS {any} TO START', VW / 2, 252, { size: 15, f: FT, al: 'center', c: '#fff', out: 4 }); }
  if (PADS.length) { drawPadIcon(14, 11, 0.8); text(PADS.length > 1 ? `${PADS.length} controllers ready` : `${PADS[0].name} ready`, 26, 14.5, { size: 10, c: '#fff', out: 2.5 }); }
  text(`Sound ${muted ? 'off' : 'on'}` + (glyphMode() === 'keys' ? ' · M' : glyphMode() === 'touch' ? ' · tap ♪' : ''), VW - 8, 14, { size: 10, al: 'right', c: '#fff', out: 2.5 });
}
function drawOver() {
  drawSky(true);
  cx.fillStyle = 'rgba(10,8,20,.4)'; cx.fillRect(0, 0, VW, VH);
  cx.save(); cx.translate(VW / 2, 70); cx.rotate(-0.08); cx.strokeStyle = '#ff4a4a'; cx.lineWidth = 4; cx.strokeRect(-130, -32, 260, 60);
  text('CANCELLED.', 0, 14, { size: 40, f: FT, al: 'center', c: '#ff4a4a' }); cx.restore();
  paper(RR(70, 130, 340, 74, 9), '#fffaf0', { sh: 3 });
  cx.save(); cx.beginPath(); rrp(80, 138, 58, 58, 6); cx.fillStyle = COL.vern; cx.fill(); cx.clip(); bust('vern', 109, 192, 1.4); cx.restore();
  text('VERN', 150, 152, { size: 10, f: FT, c: '#6a5a64' });
  text('Two stars. Would not recommend.', 150, 172, { size: 15 });
  text('Air is free. Lives are not.', 150, 190, { size: 15 });
  if (G.stT > 40) { if (glyphMode() === 'touch') text('TAP TO RE-SHOOT THE ACT', VW / 2, 240, { size: 14, f: FT, al: 'center', c: '#fff', out: 3 }); else ptext('PRESS {jump} TO RE-SHOOT THE ACT', VW / 2, 240, { size: 14, f: FT, al: 'center', c: '#fff', out: 3 }); }
}
function drawClear() {
  drawBGT(EP().theme, G.cam.x, G.cam.y, false);
  cx.fillStyle = 'rgba(20,12,24,.35)'; cx.fillRect(0, 0, VW, VH);
  paper(RR(60, 10, 360, 250, 10), '#fffaf0', { sh: 4 });
  text(`EPISODE ${EP().n} COMPLETE`, VW / 2, 40, { size: 24, f: FT, al: 'center', c: COL.zeke, out: 4 });
  text(EP().title, VW / 2, 56, { size: 13, al: 'center', c: '#6a5a64' });
  const t = TOTALS[G.ep];
  const share = epShare().toFixed(1); // the same number the overnights read out
  const rows = [['Pate cans', `${G.pateGot} / ${t.pate}`], ['J tokens', `${G.Jtot} / ${t.J}`], ['Patch notes', `${G.notesTot} / ${t.note}`], ["Diane's stash", G.savFound ? 'found' : 'not found'], ['Swear jar', String(G.jar)], ['Ratings', `${share} share`]];
  rows.forEach(([k, v], i) => { text(k, 110, 78 + i * 17, { size: 15 }); text(v, 370, 78 + i * 17, { size: 15, f: FT, al: 'right' }); });
  cx.strokeStyle = 'rgba(42,29,40,.2)'; cx.beginPath(); cx.moveTo(100, 184); cx.lineTo(380, 184); cx.stroke();
  text(`TONIGHT'S GOAL: ${EP().goal}`, VW / 2, 200, { size: 14, al: 'center' });
  if (G.stT > 30) { const did = EP().did, s = Math.min(1, (G.stT - 30) / 6) * (1 + Math.max(0, 36 - G.stT) * 0.1), w = 120 + did.length * 9;
    cx.save(); cx.translate(VW / 2, 224); cx.scale(s * 0.9, s * 0.9); cx.rotate(-0.06); cx.strokeStyle = '#d83030'; cx.lineWidth = 2.5; cx.strokeRect(-w / 2, -15, w, 26); text('DID IT HAPPEN? ' + did, 0, 5, { size: 16, f: FT, al: 'center', c: '#d83030' }); cx.restore(); if (G.stT === 31) sfx.stamp(); }
  text(`season ${totalPct()}% · wedding dates picked: 0 · save: v0.47.${G.ep + 1}-hotfix-FINAL${G.ep + 2}`, VW / 2, 253, { size: 9.5, al: 'center', c: '#8a7a84' });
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
  const ls = wrap(EP().next, 380, 12.5);
  paper(RR(40, 204, 400, 14 + ls.length * 14, 7), '#fffaf0', { sh: 2 });
  ls.forEach((l, i) => text(l, VW / 2, 220 + i * 14, { size: 12.5, al: 'center' }));
  if (G.stT > 40) ptext((glyphMode() === 'touch' ? 'Tap' : 'Press {jump}') + (G.ep === LAST ? ' for the credits.' : ' for the next episode.'), VW / 2, 246, { size: 11, al: 'center', c: '#8a7a84' });
}

// ---------- the episode select: seven cards on a TV-guide strip ----------
function drawMenu() {
  drawBGT(EPISODES[G.menuSel].theme, T * 0.4, 0, false);
  cx.fillStyle = 'rgba(20,12,24,.45)'; cx.fillRect(0, 0, VW, VH);
  text('MISTAKE BAY · SEASON 1', 18, 26, { size: 15, f: FT, c: '#ffd23a', out: 3.5 });
  const pct = totalPct();
  text(`${pct}%`, VW - 18, 30, { size: 22, f: FT, al: 'right', c: pct >= 100 ? '#7ad86a' : '#fff', out: 3.5 });
  text('season complete', VW - 18, 42, { size: 9.5, al: 'right', c: '#fff6e0' });
  paper(RR(18, 46, VW - 180, 6, 3), 'rgba(255,250,236,.3)', { sh: 0, line: 0 }); paper(RR(18, 46, (VW - 180) * pct / 100, 6, 3), '#ffd23a', { sh: 0, line: 0.6 });
  EPISODES.forEach((ep, i) => {
    if (MENU_X(i) > VW || MENU_X(i) < -110) return;
    const x = MENU_X(i), sel = i === G.menuSel, open = unlocked(i), sv = SAVE.eps[i], y = sel ? 58 : 64;
    paper(RR(x, y, 104, 170, 8), sel ? '#fffaf0' : '#f0e6d4', { sh: sel ? 4 : 2, line: sel ? 2 : 1 });
    cx.save(); cx.beginPath(); rrp(x + 6, y + 6, 92, 70, 6); cx.clip();
    if (open) { cx.translate(x + 6, y + 6); cx.scale(92 / VW, 70 / VH); drawBGT(ep.theme, 300 + i * 900, 0, false); }
    else { cx.fillStyle = '#2a2030'; cx.fillRect(x + 6, y + 6, 92, 70); for (let k = 0; k < 40; k++) { cx.fillStyle = hsh(k + BF) > 0.5 ? 'rgba(255,255,255,.4)' : 'rgba(255,60,200,.3)'; cx.fillRect(x + 6 + hsh(k * 3 + BF) * 92, y + 6 + hsh(k * 7 + BF) * 70, 3, 1); } }
    cx.restore();
    cx.beginPath(); rrp(x + 6, y + 6, 92, 70, 6); cx.strokeStyle = INK; cx.lineWidth = 1; cx.stroke();
    if (open) { const who = ['june', 'vern', 'brick', 'glenn', 'todd', 'kael', 'cache'][i]; cx.save(); cx.beginPath(); cx.arc(x + 82, y + 66, 13, 0, 7); cx.fillStyle = COL[who]; cx.fill(); cx.clip(); bust(who, x + 82, y + 77, 0.62); cx.restore(); cx.beginPath(); cx.arc(x + 82, y + 66, 13, 0, 7); cx.stroke(); }
    else text('?', x + 52, y + 54, { size: 30, f: FT, al: 'center', c: '#fff', out: 3 });
    text('EPISODE ' + ep.n, x + 9, y + 92, { size: 9, f: FT, c: COL.june });
    wrap(open ? ep.title : 'NOT YET AIRED', 90, 12.5, FT).forEach((l, k) => text(l, x + 9, y + 107 + k * 13, { size: 12.5, f: FT, c: open ? INK : '#8a7a84' }));
    if (open) {
      const f = epFound(i), t = TOTALS[i];
      text(`J ${f.J}/${t.J}   notes ${f.note}/${t.note}`, x + 9, y + 140, { size: 10.5 });
      text(`pate ${f.pate}/${t.pate}   ${f.sav ? 'Diane ✓' : 'Diane ?'}`, x + 9, y + 152, { size: 10.5 });
      paper(RR(x + 9, y + 158, 86, 6, 3), '#e8dccb', { sh: 0, line: 0.5 }); paper(RR(x + 9, y + 158, 86 * epPct(i) / 100, 6, 3), sv.clear ? '#7ad86a' : '#ffd23a', { sh: 0, line: 0.5 });
      if (!sv.clear && sv.reached) text(`resume: act ${sv.reached + 1}`, x + 9, y + 128, { size: 10, c: '#c83838' });
      else if (sv.share) text(`best share ${sv.share.toFixed(1)}`, x + 9, y + 128, { size: 10, c: '#3a8a3a' });
    } else text(`Finish episode ${i} first.`, x + 9, y + 150, { size: 10.5, c: '#8a7a84' });
    if (sv.clear) { cx.save(); cx.translate(x + 70, y + 20); cx.rotate(0.25); cx.strokeStyle = '#d83030'; cx.lineWidth = 1.5; cx.strokeRect(-20, -7, 40, 13); text('AIRED', 0, 3, { size: 9, f: FT, al: 'center', c: '#d83030' }); cx.restore(); }
  });
  for (let i = 0; i < EPISODES.length; i++) paper(CI(VW / 2 - (EPISODES.length - 1) * 5 + i * 10, 240, i === G.menuSel ? 3 : 2), i === G.menuSel ? '#ffd23a' : SAVE.eps[i].clear ? '#7ad86a' : 'rgba(255,250,236,.5)', { sh: 0, line: 0.5 });
  if (glyphMode() === 'touch') text('tap an episode, tap again to watch  ·  tap here for the main menu', VW / 2, 256, { size: 11, al: 'center', c: '#fff6e0' });
  else ptext('{lr} pick  ·  {ok} watch  ·  {back} main menu', VW / 2, 256, { size: 11, al: 'center', c: '#fff6e0' });
  text(`FILE ${SLOT}`, 18, 14, { size: 9.5, f: FT, c: '#fff6e0', out: 2 });
  if (G.cap[0]) drawCaption();
}
const CRED_FACE = { ZEKE: 'zeke', BEEF: 'beef', JUNE: 'june', BRICK: 'brick', GARY: 'gary', 'LIL CACHE': 'cache', 'MAYOR GLENN': 'glenn', VERN: 'vern', TRISH: 'trish', MORT: 'mort', 'EDRIC SORREL': 'kael', DIANE: '', 'OFFICER TODD': 'todd', 'HAL & NIGEL': 'hal' };
function drawCredits() {
  cx.fillStyle = '#1c1420'; cx.fillRect(0, 0, VW, VH);
  for (let i = 0; i < 30; i++) { cx.fillStyle = 'rgba(255,240,200,.5)'; cx.fillRect(hsh(i) * VW, (hsh(i + 5) * VH + T * 0.2 * (0.5 + hsh(i + 9))) % VH, 1.2, 1.2); }
  CREDITS.forEach(([a, b], i) => {
    const y = VH + 20 + i * 22 - G.credY; if (y < -20 || y > VH + 20) return;
    if (i === 0) { text(a, VW / 2, y, { size: 30, f: FT, al: 'center', c: '#ffd23a', out: 5 }); text(b, VW / 2, y + 16, { size: 13, al: 'center', c: '#fff6e0' }); return; }
    text(a, VW / 2 - 8, y, { size: 13, f: FT, al: 'right', c: '#ffd23a' }); text(b, VW / 2 + 8, y, { size: 13, c: '#fff6e0' });
    const who = CRED_FACE[a]; if (who === undefined) return; // a little portrait by the cast's names; Diane's frame stays empty
    cx.font = `13px ${FT}`; const fx = VW / 2 - 8 - cx.measureText(a).width - 14, fy = y - 5;
    cx.save(); cx.beginPath(); cx.arc(fx, fy, 9, 0, 7); cx.fillStyle = who ? (COL[who] || '#8a7a84') : '#2a1d28'; cx.fill(); cx.lineWidth = 1.2; cx.strokeStyle = '#ffd23a'; cx.stroke();
    if (who) { cx.clip(); bust(who, fx, fy + 8, 0.43); } else text('?', fx, fy + 4, { size: 10, f: FT, al: 'center', c: '#8a7a84' });
    cx.restore();
  });
  const by = VH + 20 + CREDITS.length * 22 + 60 - G.credY;
  if (by < VH + 40) { drawZeke(VW / 2 - 20, by + 30, 1, { ph: T * 0.2 }); drawBeef(VW / 2 + 16, by + 30, -1, { ph: T * 0.2, judge: 1 }); }
  for (const [y0, y1] of [[0, 34], [VH, VH - 40]]) { const g = cx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#1c1420'); g.addColorStop(1, 'rgba(28,20,32,0)'); cx.fillStyle = g; cx.fillRect(0, Math.min(y0, y1), VW, Math.abs(y1 - y0)); } // names fade in and out, not cut
  if (ctlOn()) {} else if (glyphMode() === 'touch') text('hold to speed up · tap to skip', VW - 8, 14, { size: 9.5, al: 'right', c: 'rgba(255,255,255,.6)' });
  else ptext('hold {jump} to speed up · {start} skips', VW - 8, 15, { size: 9.5, al: 'right', c: 'rgba(255,255,255,.6)' });
}

function draw() {
  cx.setTransform(SC, 0, 0, SC, 0, 0);
  switch (G.st) {
    case 'title': if (!FONTS_OK) { cx.fillStyle = '#2a1d28'; cx.fillRect(0, 0, VW, VH); cx.fillStyle = 'rgba(255,246,224,' + (0.35 + 0.25 * Math.sin(T * 0.1)) + ')'; for (let i = 0; i < 3; i++) { cx.beginPath(); cx.arc(VW / 2 - 12 + i * 12, VH / 2, 3 + ((T >> 3) % 3 === i ? 1.5 : 0), 0, 7); cx.fill(); } break; } drawTitle(); break;
    case 'menu': drawMenu(); break;
    case 'cards': drawCards(); break;
    case 'ep': case 'actcard': drawEp(); break;
    case 'couch': drawCouch(); break;
    case 'wheel': drawWheel(); break;
    case 'play': case 'run': drawWorld(); break;
    case 'turn': drawTurn(); break;
    case 'dev': drawDev(); break;
    case 'pause': case 'ui': drawUI(); break;
    case 'dead': drawDead(); break;
    case 'bonus': drawBonus(); break;
    case 'over': drawOver(); break;
    case 'clear': drawClear(); break;
    case 'nobody': drawNobody(); break;
    case 'credits': drawCredits(); break;
    default: if (G.L && G.p) drawWorld();
  }
  drawCtl(); drawCut();
  cx.globalAlpha = 0.06; cx.fillStyle = GRAIN; cx.fillRect(0, 0, VW, VH); cx.globalAlpha = 1;
  drawToasts();
}
// the cut between screens: an iris opening onto the action, or a quick fade up from black for everything else.
// Pausing, menus inside menus, and the act's own camera moves don't get one.
const CUT = { st: '', t: 0, k: '' };
function drawCut() {
  if (G.st !== CUT.st) {
    const a = CUT.st, b = G.st, quiet = a === 'pause' || b === 'pause' || (a === 'ui' && b === 'ui') || !a || (a === 'play' && b === 'run') || (a === 'run' && b === 'play') || b === 'dev' || a === 'dev';
    if (!quiet) { CUT.t = 16; CUT.k = (b === 'play' || b === 'run') ? 'iris' : 'fade'; }
    CUT.st = b;
  }
  if (CUT.t <= 0) return; const u = 1 - CUT.t / 16; CUT.t--;
  cx.save(); cx.fillStyle = '#1a0f18';
  if (CUT.k === 'iris') {
    const z = G.zoom || 1, on = G.st === 'play' && G.p && G.cam, px = on ? (G.p.x - G.cam.x) * z : VW / 2, py = on ? (G.p.y - 14 - G.cam.y) * z : VH / 2 + 30;
    const R = 8 + u * u * 560; cx.beginPath(); cx.rect(0, 0, VW, VH); cx.moveTo(px + R, py); cx.arc(px, py, R, 0, Math.PI * 2, true); cx.closePath(); cx.fill('evenodd'); cx.strokeStyle = '#ffd23a'; cx.lineWidth = 2; cx.beginPath(); cx.arc(px, py, R, 0, Math.PI * 2); cx.stroke();
  } else { cx.globalAlpha = (1 - u) * 0.85; cx.fillRect(0, 0, VW, VH); }
  cx.restore();
}
let last = performance.now(), acc = 0; const SEEN_ERR = new Set();
function oops(err) { const k = String(err && err.message); if (SEEN_ERR.has(k)) return; SEEN_ERR.add(k); setTimeout(() => { throw err; }); } // reported once, never fatal
function frame(now) {
  acc += Math.min(100, now - last); last = now;
  let n = 0; while (acc >= 1000 / 60 && n < 5) { try { step(); } catch (err) { oops(err); } acc -= 1000 / 60; n++; } // one bad frame never stops the show
  try { draw(); } catch (err) { oops(err); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
