// OOPS IN ADVANCE: art. Everyone is drawn in code as paper cut-outs, in the show's looks (sitcom/docs/BIBLE.md).
'use strict';
const COL = { zeke: '#e0a820', june: '#e86a5a', brick: '#20a0a8', gary: '#b08850', beef: '#f4ead8', cache: '#58d8b0',
  glenn: '#b8a8e8', trish: '#d84878', vern: '#8898a8', volt: '#f06828', mort: '#6a58a8', narr: '#c9a46a',
  hal: '#e0e0e0', nigel: '#e0e0e0' };
const NAME = { zeke: 'ZEKE', june: 'JUNE', brick: 'BRICK', gary: 'GARY', beef: 'BEEF', cache: 'LIL CACHE', glenn: 'MAYOR GLENN',
  vern: 'VERN', mort: 'MORT', narr: 'THE NARRATOR', hal: 'HAL', nigel: 'NIGEL', patch: 'PATCH NOTE' };
const SKIN = '#f0c8a0';

function limb(px, py, ang, len, w, col, end, endCol) {
  cx.save(); cx.translate(px, py); cx.rotate(ang);
  paper(RR(-w / 2, 0, w, len, w / 2), col, { sh: 0.8, line: 0.8 });
  if (end === 'shoe') paper(EL(1.4, len, 3, 1.7), endCol || '#f4f4f4', { sh: 0.8, line: 0.8 });
  if (end === 'hand') paper(CI(0, len, 1.6), endCol || SKIN, { sh: 0, line: 0.7 });
  cx.restore();
}

// ---------- Zeke: blond buzz, round glasses, mustard hoodie ----------
function drawZeke(x, y, f, o = {}) {
  cx.save(); cx.translate(x, y); cx.scale(f, 1);
  const ph = o.ph || 0, air = o.air, sw = air ? 0 : Math.sin(ph) * 0.8;
  if (!air) paper(EL(0, 0, 7, 1.6), 'rgba(40,20,30,.22)', { sh: 0, line: 0 });
  limb(-1.5, -10, air ? 0.5 : -sw, 8, 3.6, '#5a3a98', 'shoe');
  limb(-1.5, -18, air ? -2.2 : sw * 0.9, 7, 3, '#c08a18', 'hand');
  limb(1.5, -10, air ? -0.6 : sw, 8, 3.6, '#6a4aa8', 'shoe');
  paper(RR(-5.5, -19.5, 11, 11, 3.5), COL.zeke);
  cx.strokeStyle = INK; cx.lineWidth = 0.6; cx.beginPath(); cx.moveTo(2, -18); cx.lineTo(2, -14.5); cx.moveTo(3.6, -18); cx.lineTo(3.6, -15); cx.stroke();
  limb(1.5, -18, air ? -2.6 : -sw * 0.9, 7, 3, '#e8b22a', 'hand');
  const hy = -25 + (air ? -0.5 : Math.abs(sw) * 0.5);
  paper(CI(0, hy, 6.2), SKIN);
  paper(() => { cx.beginPath(); cx.ellipse(-0.3, hy - 1.6, 6.4, 4.8, 0, Math.PI * 1.02, Math.PI * 1.98); cx.closePath(); }, '#f2da70', { sh: 0, line: 0.8 });
  cx.lineWidth = 0.9; cx.strokeStyle = INK; cx.fillStyle = 'rgba(255,255,255,.6)';
  for (const gx of [1.8, 5.4]) { cx.beginPath(); cx.arc(gx, hy, 1.9, 0, 7); cx.fill(); cx.stroke(); }
  cx.beginPath(); cx.moveTo(3.7, hy); cx.lineTo(3.5, hy); cx.stroke();
  cx.fillStyle = INK;
  if (o.hurt) { cx.beginPath(); cx.arc(3.6, hy + 3.4, 1.2, 0, 7); cx.fill(); }
  else { cx.fillRect(1.6, hy - 0.4, 0.9, 0.9); cx.fillRect(5.1, hy - 0.4, 0.9, 0.9); cx.fillRect(2.6, hy + 3.2, 2.6, 0.7); }
  cx.restore();
}

// ---------- Beef: bulldog, good boy, bad news ----------
function drawBeef(x, y, f, o = {}) {
  cx.save(); cx.translate(x, y); cx.scale(f, 1);
  const ph = o.ph || 0, air = o.air;
  if (!air) paper(EL(0, 0, 11, 1.8), 'rgba(40,20,30,.22)', { sh: 0, line: 0 });
  paper(CI(-11, -12 + Math.sin(T * 0.4) * 0.6, 2.2), '#b87848', { sh: 0.8 });
  [-7, -3, 3, 7].forEach((lx, i) => { const s = air ? (i % 2 ? 1 : -1) : Math.sin(ph + i * 1.7) * 1.4; paper(RR(lx + s - 1.7, -6, 3.4, 6, 1.5), i % 2 ? '#e8dcc8' : COL.beef, { sh: 0.8, line: 0.8 }); });
  paper(EL(-1, -9.5, 11, 6.5), COL.beef);
  paper(EL(4.5, -8, 4, 3.8), '#fff2e0', { sh: 0, line: 0 });
  paper(EL(9.5, -13, 7, 6), COL.beef);
  paper(PL([5, -17.5, 3, -15, 7.6, -15.6]), '#b87848', { sh: 0.8, line: 0.8 }); // a rose ear, folded back
  paper(EL(10.5, -15.4, 2.6, 2.2), '#b87848', { sh: 0, line: 0 }); paper(EL(-4, -12, 4, 2.6), '#b87848', { sh: 0, line: 0 }); // the patches
  paper(EL(12.5, -10.2, 4.5, 3.1), '#fff6ea', { sh: 0, line: 0.8 });
  cx.fillStyle = '#fff'; cx.fillRect(12.2, -10.4, 1.1, 1.3); cx.fillRect(14.4, -10.4, 1.1, 1.3);
  paper(EL(15.4, -13.3, 2.1, 1.5), INK, { sh: 0, line: 0 });
  paper(CI(11.6, -15, 1.6), '#fff', { sh: 0, line: 0.6 });
  cx.fillStyle = INK; cx.fillRect(11.8, -15.4, 1, 1.1);
  cx.strokeStyle = INK; cx.lineWidth = 0.9; cx.beginPath(); cx.moveTo(9.8, o.judge ? -16 : -16.8); cx.lineTo(13.4, -16.4); cx.stroke();
  if (o.sock) { paper(PL([14, -9, 20, -8, 21, -5, 18, -4, 15, -7]), '#f4f0f0', { sh: 0.8, line: 0.7 }); cx.fillStyle = '#e86a5a'; cx.fillRect(15, -8.6, 2, 1.2); }
  cx.restore();
}

// ---------- a spawn: a small Lil Cache. Mint box robot, bucket hat, purple tracksuit ----------
function drawSpawn(x, y, f, o = {}) {
  cx.save(); cx.translate(x, y); const k = o.s || 1; cx.scale(f * k, k);
  const ph = o.ph || 0, l = Math.sin(ph) * 1.5, kind = o.kind || 'w', id = o.id || 0;
  if (kind === 'h') { cx.strokeStyle = INK; cx.lineWidth = 1; cx.beginPath(); for (let i = 0; i <= 6; i++) cx.lineTo(i % 2 ? 2 : -2, -i * 0.75); cx.stroke(); }
  else { paper(RR(-3.6 + l, -4.2, 2.6, 4.2, 1), '#4a2888', { sh: 0.7, line: 0.7 }); paper(RR(1 - l, -4.2, 2.6, 4.2, 1), '#4a2888', { sh: 0.7, line: 0.7 }); }
  paper(RR(-4.6, -8.5, 9.2, 5, 2), '#7a48c8', { sh: 1 });
  cx.fillStyle = '#fff'; cx.fillRect(-0.3, -8.3, 0.7, 4.6);
  paper(PL([-5.6, -16, 5.6, -16, 5.6, -8, -5.6, -8], id, 0.35), COL.cache);
  const red = kind === 'x', flash = o.arm && (T >> 2) % 2;
  paper(RR(-4.2, -14.2, 8.4, 3.8, 1.6), flash ? '#ff3b3b' : '#18202c', { sh: 0, line: 0.6 });
  cx.fillStyle = red ? '#ff6a5a' : '#8ff8ff';
  cx.fillRect(-2.4, -13, 1.6, 1.4); cx.fillRect(1, -13, 1.6, 1.4);
  if (!o.noHat) {
    paper(PL([-6.8, -15.6, 6.8, -15.6, 4.6, -19.4, -4.6, -19.4], id + 3, 0.3), red ? '#f6c2b8' : '#efe7d0', { sh: 1 });
    cx.strokeStyle = INK; cx.lineWidth = 0.6; cx.beginPath(); cx.moveTo(-5.2, -16.6); cx.lineTo(5.2, -16.6); cx.stroke();
  }
  cx.restore();
}
function drawSunHat(x, y, s, tilt) { // June's sun hat. The boss stole it.
  cx.save(); cx.translate(x, y); cx.rotate(tilt || 0); cx.scale(s, s);
  paper(EL(0, 0, 13, 3.4), '#f0d080', { sh: 1.2 });
  paper(() => { cx.beginPath(); cx.ellipse(0, -1, 7, 6, 0, Math.PI, 0); cx.closePath(); }, '#f4da8c', { sh: 0.8 });
  paper(RR(-7, -3, 14, 2.2, 1), COL.june, { sh: 0, line: 0.7 });
  cx.strokeStyle = 'rgba(150,100,40,.5)'; cx.lineWidth = 0.4;
  for (let i = -10; i <= 10; i += 3) { cx.beginPath(); cx.moveTo(i, -1.6); cx.lineTo(i * 1.2, 2.6); cx.stroke(); }
  cx.restore();
}

// ---------- June (for the ending): black bob, overalls ----------
function drawJune(x, y, f, o = {}) {
  cx.save(); cx.translate(x, y); cx.scale(f, 1);
  paper(EL(0, 0, 7, 1.6), 'rgba(40,20,30,.22)', { sh: 0, line: 0 });
  limb(-2, -10, 0, 9, 3.6, '#3a64a8', 'shoe', '#7a4a2a'); limb(2, -10, 0, 9, 3.6, '#3a64a8', 'shoe', '#7a4a2a');
  paper(RR(-5.5, -20, 11, 12, 3.5), COL.june);
  paper(RR(-4.5, -16, 9, 8, 2), '#3a64a8', { sh: 0 });
  limb(5, -18, -0.5, 7, 3, COL.june, 'hand');
  paper(RR(6, -15, 6, 8, 1), '#c99a5a', { sh: 1, line: 0.8 });
  cx.fillStyle = '#fff'; cx.fillRect(7, -13.5, 4, 5.5);
  paper(CI(0, -25.5, 6), SKIN);
  paper(() => { cx.beginPath(); cx.moveTo(-6.6, -21.5); cx.lineTo(-6.8, -27); cx.quadraticCurveTo(0, -35, 6.8, -27); cx.lineTo(6.6, -24); cx.lineTo(3, -27.5); cx.lineTo(-3.2, -26.5); cx.lineTo(-4.8, -21.5); cx.closePath(); }, '#1c1418', { sh: 0.8 });
  cx.fillStyle = INK; cx.fillRect(1.5, -26, 1, 1); cx.fillRect(4.4, -26, 1, 1);
  cx.fillRect(2.2, -22.6, o.mad ? 3 : 2.6, 0.7);
  if (o.hat) drawSunHat(0, -30.5, 0.62, 0);
  cx.restore();
}

// ---------- portraits for the cards ----------
function bust(who, x, y, s) {
  if (who in { trish: 1, kael: 1, feed: 1, reed: 1, todd: 1 }) return bust2(who, x, y, s);
  if (typeof bust3 === 'function' && bust3(who, x, y, s)) return;
  cx.save(); cx.translate(x, y); cx.scale(s, s);
  const shoulders = (c) => paper(RR(-17, -4, 34, 18, 9), c);
  const head = (c, ry) => paper(EL(0, -15, 10.5, ry || 11.5), c || SKIN);
  const eyes = (yy, gap, lid) => { cx.fillStyle = INK; for (const ex of [-gap, gap]) { cx.beginPath(); cx.arc(ex, yy, 1.3, 0, 7); cx.fill(); if (lid) { cx.fillRect(ex - 2.4, yy - 1.6, 4.8, 1); } } };
  switch (who) {
    case 'zeke':
      shoulders(COL.zeke); head();
      paper(() => { cx.beginPath(); cx.ellipse(0, -18.5, 11, 8.5, 0, Math.PI * 1.03, Math.PI * 1.97); cx.closePath(); }, '#f2da70', { sh: 0 });
      cx.lineWidth = 1.1; cx.strokeStyle = INK; cx.fillStyle = 'rgba(255,255,255,.55)';
      for (const gx of [-4.6, 4.6]) { cx.beginPath(); cx.arc(gx, -14, 3.4, 0, 7); cx.fill(); cx.stroke(); }
      eyes(-14, 4.6); cx.fillStyle = INK; cx.fillRect(-3, -7.5, 6, 1); break;
    case 'beef':
      paper(EL(0, 2, 17, 9), COL.beef); paper(EL(-8, 4, 5, 4), '#b87848', { sh: 0, line: 0 });
      
      paper(EL(0, -11, 16, 12.5), COL.beef);
      paper(() => { cx.beginPath(); cx.moveTo(-15, -22); cx.quadraticCurveTo(-21, -21, -19, -14); cx.quadraticCurveTo(-16, -17, -11, -19); cx.closePath(); }, '#b87848', { sh: 1 }); paper(() => { cx.beginPath(); cx.moveTo(15, -22); cx.quadraticCurveTo(21, -21, 19, -14); cx.quadraticCurveTo(16, -17, 11, -19); cx.closePath(); }, '#b87848', { sh: 1 }); // rose ears, folded over
      paper(EL(6, -16, 5.5, 4.5), '#b87848', { sh: 0, line: 0 }); // the patch
      cx.strokeStyle = 'rgba(90,50,30,.45)'; cx.lineWidth = 0.8; cx.beginPath(); cx.moveTo(-4, -21); cx.quadraticCurveTo(0, -23, 4, -21); cx.moveTo(-3, -19); cx.quadraticCurveTo(0, -20.5, 3, -19); cx.stroke(); // the wrinkles
      paper(EL(-6, -4, 7, 5.5), '#fff6ea'); paper(EL(6, -4, 7, 5.5), '#fff6ea'); // the jowls
      paper(EL(0, -9, 4.5, 2.8), INK, { sh: 0, line: 0 });
      paper(RR(-5, -3.5, 10, 4, 2), '#7a3a3a', { sh: 0, line: 0.6 }); cx.fillStyle = '#fff'; cx.fillRect(-4, -4.6, 1.8, 2.4); cx.fillRect(2.2, -4.6, 1.8, 2.4); // the underbite
      eyes(-14.5, 6, true); break;
    case 'cache':
      shoulders('#7a48c8'); cx.fillStyle = '#fff'; cx.fillRect(-1, -4, 2, 18);
      paper(RR(-12, -27, 24, 21, 3), COL.cache); paper(RR(-9, -21, 18, 8, 3), '#18202c', { sh: 0 });
      cx.fillStyle = '#8ff8ff'; cx.fillRect(-6, -18.5, 3.4, 3); cx.fillRect(2.6, -18.5, 3.4, 3);
      paper(PL([-15, -26, 15, -26, 10, -34, -10, -34]), '#efe7d0', { sh: 1.2 }); break;
    case 'glenn':
      shoulders(COL.glenn);
      paper(PL([-5, -4, 5, -4, 0, 8]), '#fff', { sh: 0, line: 0.8 }); paper(PL([-1.5, -3, 1.5, -3, 2, 7, 0, 9, -2, 7]), '#c83838', { sh: 0, line: 0.6 });
      paper(PL([-15, -2, -10, -4, 14, 12, 8, 14]), '#e8c040', { sh: 0.8, line: 0.8 });
      head(SKIN, 12);
      paper(() => { cx.beginPath(); cx.moveTo(-11, -16); cx.quadraticCurveTo(-8, -30, 10, -25); cx.quadraticCurveTo(2, -25, -4, -19); cx.quadraticCurveTo(-8, -18, -11, -16); cx.closePath(); }, '#b8b8c4', { sh: 0.8 });
      eyes(-14, 4.5); cx.strokeStyle = INK; cx.lineWidth = 1; cx.beginPath(); cx.arc(0, -9, 5, 0.2, Math.PI - 0.2); cx.stroke(); break;
    case 'brick': { // as the show draws him: bald, brown brows, a small rust moustache, teal coveralls, the DD badge, and the visor:
      // a flat orange bill stuck to the top of his head, sticking out sideways. No band. That's the joke
      shoulders(COL.brick); cx.strokeStyle = 'rgba(20,70,80,.5)'; cx.lineWidth = 0.6; cx.setLineDash([1.2, 1.2]); cx.beginPath(); cx.moveTo(-14, 2); cx.lineTo(-14, 13); cx.moveTo(14, 2); cx.lineTo(14, 13); cx.stroke(); cx.setLineDash([]);
      for (const by of [3, 9]) paper(CI(0, by, 1.1), '#14505a', { sh: 0, line: 0 });
      paper(RR(3, 1, 10, 6, 1.5), '#f4f4f4', { sh: 0.5, line: 0.6 }); paper(() => { cx.beginPath(); cx.moveTo(5.2, 2); cx.quadraticCurveTo(7.4, 4.4, 5.2, 6); cx.quadraticCurveTo(3, 4.4, 5.2, 2); cx.closePath(); }, '#3a90e0', { sh: 0, line: 0 });
      cx.fillStyle = '#20606a'; cx.font = `bold 3.4px ${FB}`; cx.textAlign = 'center'; cx.fillText('DD', 9.6, 5.4);
      paper(EL(-10.8, -13, 2.4, 3.2), '#f0c0a0', { sh: 0 }); paper(EL(10.8, -13, 2.4, 3.2), '#f0c0a0', { sh: 0 });
      paper(RR(-10.5, -27.6, 21, 25.4, 9.5), '#f0c0a0'); // the head, as round-square as the show's
      paper(EL(-3, -25, 3, 1.1), 'rgba(255,255,255,.5)', { sh: 0, line: 0 });
      cx.strokeStyle = '#6a4a30'; cx.lineWidth = 1.2; cx.lineCap = 'round';
      for (const sd of [-1, 1]) { cx.beginPath(); cx.moveTo(sd * 1.8, -19.2); cx.quadraticCurveTo(sd * 4, -20.6, sd * 6.8, -19.4); cx.stroke(); }
      cx.lineCap = 'butt';
      for (const sd of [-1, 1]) { paper(CI(sd * 4.2, -15.4, 2.6), '#fff', { sh: 0, line: 0.8 }); paper(CI(sd * 4.2 + 0.4, -15.2, 1.3), INK, { sh: 0, line: 0 }); }
      paper(EL(-7.2, -10.6, 2.4, 1.4), 'rgba(232,96,96,.26)', { sh: 0, line: 0 }); paper(EL(7.2, -10.6, 2.4, 1.4), 'rgba(232,96,96,.26)', { sh: 0, line: 0 });
      paper(() => { cx.beginPath(); cx.moveTo(-6, -9.6); cx.quadraticCurveTo(0, -13.6, 6, -9.6); cx.quadraticCurveTo(0, -10.4, -6, -9.6); cx.closePath(); }, '#a04020', { sh: 0.4, line: 0.8 }); // the moustache
      cx.strokeStyle = INK; cx.lineWidth = 0.9; cx.beginPath(); cx.arc(0, -8.4, 2, 0.4, Math.PI - 0.4); cx.stroke();
      paper(RR(-1.6, -24.6, 17.6, 3.8, 1.9), '#f06828', { sh: 0.8, line: 1 }); // the visor
      break;
    }
    case 'june':
      shoulders(COL.june); paper(RR(-11, 0, 22, 14, 2), '#3a64a8', { sh: 0 });
      paper(() => { cx.beginPath(); cx.moveTo(-12, -6); cx.lineTo(-12.5, -18); cx.quadraticCurveTo(0, -33, 12.5, -18); cx.lineTo(12, -6); cx.lineTo(8, -6); cx.lineTo(8, -17); cx.lineTo(-8, -17); cx.lineTo(-8, -6); cx.closePath(); }, '#1c1418', { sh: 0 });
      head();
      paper(() => { cx.beginPath(); cx.moveTo(-11, -15); cx.quadraticCurveTo(-2, -29, 11, -16); cx.lineTo(4, -20); cx.lineTo(-4, -19); cx.closePath(); }, '#1c1418', { sh: 0 });
      eyes(-13.5, 4); cx.fillStyle = INK; cx.fillRect(-2.5, -7, 5, 1);
      drawSunHat(0, -25, 1.25, -0.08); break;
    case 'mort':
      paper(() => { cx.beginPath(); cx.moveTo(-15, 2); cx.quadraticCurveTo(-17, -36, 0, -34); cx.quadraticCurveTo(17, -36, 15, 2); cx.closePath(); }, '#6a58a8', { sh: 1 }); // the hood
      shoulders('#4a3a78'); paper(PL([-6, -4, 0, 8, 6, -4]), '#3a2a60', { sh: 0 });
      paper(() => { cx.beginPath(); cx.ellipse(0, -18, 12, 12, 0, Math.PI, 0); cx.closePath(); }, '#3a2a5a', { sh: 0, line: 0 });
      paper(EL(0, -14, 9.5, 12), '#d8b8a0');
      paper(() => { cx.beginPath(); cx.moveTo(-9, -12); cx.quadraticCurveTo(-8, 4, 0, 6); cx.quadraticCurveTo(8, 4, 9, -12); cx.quadraticCurveTo(5, -6, 0, -6); cx.quadraticCurveTo(-5, -6, -9, -12); cx.closePath(); }, '#f4f0ea', { sh: 0.8 }); // the beard
      cx.fillStyle = INK; cx.fillRect(-6, -17, 4, 1.4); cx.fillRect(2, -17, 4, 1.4); cx.fillRect(-7, -20, 5, 1); cx.fillRect(2, -20, 5, 1);
      paper(() => { cx.beginPath(); cx.moveTo(-4, -9); cx.quadraticCurveTo(0, -5.5, 4, -9); cx.closePath(); }, '#fff', { sh: 0, line: 0.8 });
      paper(PL([10, 0, 16, 0, 14.5, 6, 11.5, 6]), 'rgba(200,230,255,.75)', { sh: 0.6, line: 0.7 }); paper(RR(12.4, 6, 1.4, 5, 0.5), 'rgba(200,230,255,.8)', { sh: 0, line: 0.6 }); paper(PL([10.8, 2, 15.2, 2, 14.6, 5, 11.4, 5]), '#a83858', { sh: 0, line: 0 }); // the glass
      break;
    case 'vern':
      paper(RR(-17, -4, 34, 18, 9), '#c83030'); // the red shirt
      paper(PL([-17, 2, -15, -4, -5, -4, -2, 14, -17, 14]), COL.vern, { sh: 0.6 }); paper(PL([17, 2, 15, -4, 5, -4, 2, 14, 17, 14]), COL.vern, { sh: 0.6 }); // the vest
      paper(RR(5, 2, 8, 4, 1), '#fff', { sh: 0, line: 0.6 });
      paper(EL(10.5, -17, 3.2, 4.5), '#888', { sh: 0.4 }); paper(EL(11.8, -11, 2.2, 4.2), '#888', { sh: 0.4 }); // the ponytail, behind
      head('#d8b090'); paper(() => { cx.beginPath(); cx.ellipse(0, -19.5, 11, 8, 0, Math.PI, 0); cx.closePath(); }, '#989898', { sh: 0.6 });
      paper(PL([-11, -20, -6, -24, 4, -23, 11, -19, 6, -21, -4, -21]), '#b0b0b0', { sh: 0, line: 0 });
      eyes(-13, 4.5, true); cx.fillStyle = INK; cx.fillRect(-3, -6.5, 6, 1); break;
    case 'gary':
      shoulders(COL.gary); paper(RR(-9, -4, 4, 6, 1), '#8a6a3a', { sh: 0, line: 0 }); paper(RR(5, -4, 4, 6, 1), '#8a6a3a', { sh: 0, line: 0 });
      head('#d8a880'); paper(RR(-11, -18, 3, 6, 1.5), '#403020', { sh: 0, line: 0 }); paper(RR(8, -18, 3, 6, 1.5), '#403020', { sh: 0, line: 0 });
      paper(() => { cx.beginPath(); cx.ellipse(0, -20, 11, 7.5, 0, Math.PI, 0); cx.closePath(); }, '#c83838', { sh: 0.8 }); // the red cap
      paper(RR(-15, -21, 15, 3, 1.5), '#a02c2c', { sh: 0.6 });
      paper(RR(-8.5, -16, 7.5, 4.4, 2), '#1a1620', { sh: 0, line: 0.6 }); paper(RR(1, -16, 7.5, 4.4, 2), '#1a1620', { sh: 0, line: 0.6 }); cx.fillStyle = INK; cx.fillRect(-1.5, -14.6, 3, 0.9); // the shades
      cx.fillStyle = 'rgba(255,255,255,.35)'; cx.fillRect(-7, -15.2, 2, 1); cx.fillRect(2.5, -15.2, 2, 1);
      cx.fillStyle = INK; cx.fillRect(-2.5, -6.5, 5, 1); break;
    case 'hal': case 'nigel':
      shoulders(who === 'hal' ? '#3a4a6a' : '#5a3a3a'); head();
      paper(() => { cx.beginPath(); cx.ellipse(0, -19, 11, 7, 0, Math.PI, 0); cx.closePath(); }, who === 'hal' ? '#6a4a2a' : '#c8c0b0', { sh: 0 });
      paper(RR(-13, -18, 3, 8, 1.5), '#222', { sh: 0 }); paper(RR(-12, -9, 8, 2, 1), '#222', { sh: 0 });
      eyes(-14, 4); cx.fillStyle = INK; cx.fillRect(-2.5, -7, 5, 1); break;
    default:
      paper(RR(-14, -28, 28, 36, 3), '#f3e6c4'); cx.fillStyle = '#8a5a2a';
      for (let i = 0; i < 5; i++) cx.fillRect(-9, -20 + i * 6, 18 - (i % 2) * 6, 1.2);
  }
  cx.restore();
}

// ---------- the farm-stand backdrop ----------
const HILLS = [0, 1, 2].map(L => { const a = []; for (let i = 0; i < 128; i++) a.push(hsh(i * 3.7 + L * 91) * 0.6 + hsh(i * 0.9 + L * 7) * 0.4); return a; });
function drawSky(night) {
  const g = cx.createLinearGradient(0, 0, 0, VH);
  if (night) { g.addColorStop(0, '#1c1a3c'); g.addColorStop(1, '#4a3a5e'); }
  else { g.addColorStop(0, '#8fd0e6'); g.addColorStop(0.62, '#fbe3b0'); g.addColorStop(1, '#f6cf8a'); }
  cx.fillStyle = g; cx.fillRect(0, 0, VW, VH);
}
function drawBG(camx, camy, night) {
  drawSky(night);
  paper(CI(392, 50, 19), night ? '#f4f0d0' : '#ffd25a', { sh: 2 });
  // the Dome, temporarily
  const dx = VW / 2 - camx * 0.02;
  cx.save(); cx.strokeStyle = night ? 'rgba(200,220,255,.35)' : 'rgba(255,255,255,.6)'; cx.lineWidth = 2.2;
  cx.beginPath(); cx.ellipse(dx, 330, 560, 300, 0, Math.PI, 0); cx.stroke();
  cx.lineWidth = 0.8; for (const k of [0.35, 0.7]) { cx.beginPath(); cx.ellipse(dx, 330, 560 * k, 300, 0, Math.PI, 0); cx.stroke(); }
  cx.beginPath(); cx.ellipse(dx, 330, 560, 170, 0, Math.PI, 0); cx.stroke();
  cx.restore();
  cx.save(); cx.translate(dx + 150, 49); cx.rotate(0.18); paper(RR(-20, -5, 40, 10, 2), '#fff6d8', { sh: 1 }); text('TEMPORARY', 0, 3, { size: 6.5, f: FT, al: 'center', c: '#c83838' }); cx.restore();
  for (let i = 0; i < 5; i++) { // clouds
    const x = ((i * 157 - camx * 0.06 - T * 0.08) % 640 + 640) % 640 - 80, y = 30 + hsh(i) * 50;
    paper(() => { cx.beginPath(); cx.ellipse(x, y, 22, 7, 0, 0, 7); cx.ellipse(x + 12, y - 5, 12, 8, 0, 0, 7); cx.ellipse(x - 10, y - 3, 10, 6, 0, 0, 7); }, night ? '#5a5a7a' : '#fffdf6', { sh: 1.5, line: 0 });
  }
  const cols = night ? ['#3a4a5a', '#30404e', '#283642'] : ['#b5dc94', '#8cc674', '#66ad5c'];
  [0.15, 0.3, 0.5].forEach((p, L) => {
    const base = 150 + L * 22 - camy * p, off = camx * p, per = 24 * 128;
    const o = ((off % per) + per) % per, i0 = Math.floor(o / 24);
    paper(() => {
      cx.beginPath(); cx.moveTo(-30, VH + 5);
      for (let i = -1; i < 23; i++) { const h = HILLS[L][((i0 + i) % 128 + 128) % 128]; cx.lineTo(i * 24 - (o % 24), base - h * (34 - L * 6)); }
      cx.lineTo(VW + 30, VH + 5); cx.closePath();
    }, cols[L], { sh: 2.2, line: 0.8 });
  });
  // the mid layer: fence, sunflowers, a scarecrow that the spawns got to, and the stand itself
  const mp = 0.8, mx = camx * mp, gy = 205 - camy * mp;
  for (let wx = Math.floor((mx - 40) / 48) * 48; wx < mx + VW + 40; wx += 48) {
    const sx = wx - mx;
    paper(RR(sx, gy - 18, 4, 20, 1), night ? '#6a5a4a' : '#c9a170', { sh: 1, line: 0.7 });
    paper(RR(sx - 22, gy - 14, 48, 3, 1), night ? '#5a4a3a' : '#b88e5e', { sh: 1, line: 0.7 });
    if (hsh(wx) > 0.55) { const fx = sx + 20, fh = 26 + hsh(wx + 1) * 12; cx.strokeStyle = '#4a7a3a'; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(fx, gy); cx.lineTo(fx, gy - fh); cx.stroke(); paper(CI(fx, gy - fh, 5), '#f5c242', { sh: 1, line: 0.7 }); paper(CI(fx, gy - fh, 2.2), '#6a3a1a', { sh: 0, line: 0 }); }
  }
  for (const sw of [700, 1500]) { const sx = sw - mx; if (sx > -40 && sx < VW + 40) { cx.save(); cx.translate(sx, gy); paper(RR(-1.5, -40, 3, 40, 1), '#8a6a4a'); paper(RR(-16, -32, 32, 3, 1), '#8a6a4a'); paper(RR(-7, -34, 14, 16, 3), '#c86a4a'); drawSpawn(0, -32, 1, { s: 1.4, noHat: false, id: sw }); cx.restore(); } }
  const sx = 2360 - mx;
  if (sx > -160 && sx < VW + 160) {
    cx.save(); cx.translate(sx, gy);
    paper(RR(-60, -44, 120, 44, 2), '#e9d6b4'); paper(RR(-56, -22, 112, 22, 1), '#b8845a');
    for (let i = 0; i < 6; i++) paper(PL([-66 + i * 22, -44, -44 + i * 22, -44, -48 + i * 22, -34, -62 + i * 22, -34]), i % 2 ? '#fff' : COL.june, { sh: 1, line: 0.7 });
    paper(RR(-38, -66, 76, 20, 3), '#fff6e0', { sh: 2 }); text("JUNE'S", 0, -50, { size: 15, f: FT, al: 'center', c: COL.june, out: 2.5, oc: '#fff6e0' });
    for (let i = 0; i < 5; i++) paper(CI(-44 + i * 22, -24, 6), ['#e84a3a', '#f5c242', '#6cbf4a', '#e8843a', '#a84ac8'][i], { sh: 1, line: 0.7 });
    cx.restore();
  }
}

// ---------- tiles ----------
// glitch blocks take turns on a three-second cycle and flicker before they go
let GLA = true, GLB = false, GLW = { G: false, g: false };
// G is on for 0-108 and 162-180, g for 72-180: two overlaps a cycle, so you can always hop from one kind to the other
function upGlitch() { const ph = T % 180; GLA = ph < 108 || ph >= 162; GLB = ph >= 72; GLW.G = ph >= 80 && ph < 108; GLW.g = ph >= 152; }
const SOLID = c => c === '#' || c === 'H' || c === 'O' || c === 'S' || c === 'T' || (c === 'G' && GLA) || (c === 'g' && GLB);
function drawTiles(L, camx, camy, fakeA) {
  const x0 = Math.max(0, Math.floor(camx / TS) - 1), x1 = Math.min(L.w - 1, Math.ceil((camx + VW) / TS));
  const y0 = Math.max(0, Math.floor(camy / TS) - 1), y1 = Math.min(L.h - 1, Math.ceil((camy + VH) / TS));
  const at = (x, y) => (x < 0 || x >= L.w || y < 0 || y >= L.h) ? ' ' : L.g[y][x];
  const dirt = c => c === '#' || c === 'F';
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const c = L.g[y][x], px = x * TS, py = y * TS;
    if (c === '#' || c === 'F') {
      if (c === 'F') cx.globalAlpha = fakeA;
      cx.fillStyle = y % 2 ? '#8e5c3a' : '#946140'; cx.fillRect(px, py, TS + 0.5, TS + 0.5);
      cx.fillStyle = '#6e4428';
      for (let i = 0; i < 3; i++) { const h = hsh(x * 31 + y * 7 + i); cx.fillRect(px + h * 13, py + hsh(h * 9) * 13, 2.2, 1.6); }
      cx.strokeStyle = INK; cx.lineWidth = 1; cx.beginPath();
      if (!dirt(at(x - 1, y))) { cx.moveTo(px, py); cx.lineTo(px, py + TS); }
      if (!dirt(at(x + 1, y))) { cx.moveTo(px + TS, py); cx.lineTo(px + TS, py + TS); }
      if (!dirt(at(x, y + 1)) && y + 1 < L.h) { cx.moveTo(px, py + TS); cx.lineTo(px + TS, py + TS); }
      cx.stroke(); cx.globalAlpha = 1;
    } else if (c === 'C') {
      cx.fillStyle = '#3e2b20'; cx.fillRect(px, py, TS + 0.5, TS + 0.5);
      if (at(x, y - 1) !== 'C') {
        paper(() => { cx.beginPath(); cx.moveTo(px, py + 4); for (let i = 0; i <= 4; i++) cx.lineTo(px + i * 4, py + 2 + Math.sin(T * 0.08 + x + i) * 1.4); cx.lineTo(px + TS, py + TS); cx.lineTo(px, py + TS); cx.closePath(); }, '#5a3e2a', { sh: 0, line: 0 });
        const b = (T * 0.6 + x * 37) % 90; if (b < 30) paper(CI(px + 4 + hsh(x) * 8, py + 3 - b * 0.05, b * 0.08), '#6e4e36', { sh: 0, line: 0.5 });
        cx.fillStyle = INK; const fx = px + 8 + Math.sin(T * 0.2 + x) * 6, fy = py - 6 + Math.cos(T * 0.27 + x) * 4; cx.fillRect(fx, fy, 1.2, 1.2);
      }
    } else if (c === '=') {
      paper(RR(px, py, TS, 6, 1.5), '#c9925a', { sh: 1.6 });
      cx.fillStyle = INK; cx.fillRect(px + 3, py + 2.5, 1, 1); cx.fillRect(px + 12, py + 2.5, 1, 1);
    } else if (c === 'H') {
      paper(RR(px + 0.5, py + 0.5, 15, 15, 2.5), '#efcf62', { sh: 1.4 });
      cx.strokeStyle = 'rgba(160,110,30,.55)'; cx.lineWidth = 0.6;
      for (let i = 0; i < 4; i++) { cx.beginPath(); cx.moveTo(px + 2, py + 3 + i * 3.5); cx.lineTo(px + 14, py + 4 + i * 3.5); cx.stroke(); }
      cx.fillStyle = '#a86a2a'; cx.fillRect(px + 4, py + 0.5, 1.4, 15); cx.fillRect(px + 11, py + 0.5, 1.4, 15);
    }
  }
  // grass on every exposed top, as one strip of cut paper per tile
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const c = L.g[y][x]; if (!(c === '#' || c === 'F') || dirt(at(x, y - 1))) continue;
    const px = x * TS, py = y * TS;
    if (c === 'F') cx.globalAlpha = fakeA;
    paper(() => { cx.beginPath(); cx.moveTo(px - 0.5, py - 1.5 + hsh(x) * 1.2); cx.lineTo(px + TS + 0.5, py - 1.5 + hsh(x + 1) * 1.2);
      for (let i = 4; i >= 0; i--) cx.lineTo(px + i * 4, py + 3.5 + (i % 2) * 2.2 + hsh(x * 5 + i) * 1.2); cx.closePath(); }, '#6cbf4a', { sh: 0, line: 0.9 });
    cx.globalAlpha = 1;
  }
}

// ---------- props and pickups ----------
function drawPate(x, y) { paper(RR(x - 4.5, y - 3.5, 9, 7, 2), '#dcd4cc', { sh: 1, line: 0.8 }); paper(RR(x - 4.5, y - 1.5, 9, 3, 0.5), COL.june, { sh: 0, line: 0 }); cx.fillStyle = '#fff'; cx.fillRect(x - 1.5, y - 1, 3, 2); }
function drawJTok(x, y, t) { cx.save(); cx.translate(x, y); cx.scale(Math.cos(t * 0.06) * 0.35 + 0.75, 1); text('J', 0, 7, { size: 20, f: FT, al: 'center', c: '#ffd23a', out: 3 }); cx.restore(); }
function drawNote(x, y, t) { cx.save(); cx.translate(x, y); cx.rotate(Math.sin(t * 0.05) * 0.2); paper(PL([-6, -7, 6, -6, 6, 7, -5, 6]), '#fffdf2', { sh: 1.4, line: 0.8 }); cx.fillStyle = '#7a8aa8'; for (let i = 0; i < 4; i++) cx.fillRect(-4, -4 + i * 3, 8 - (i % 2) * 3, 0.8); text('0.47', 0, -2.5, { size: 4.5, f: FT, al: 'center', c: '#c83838' }); cx.restore(); }
function drawZuc(x, y, rot) { cx.save(); cx.translate(x, y); cx.rotate(rot || -0.5); paper(EL(0, 0, 7, 2.8), '#3e8a3a', { sh: 1, line: 0.8 }); paper(EL(-6, 0, 1.4, 1.8), '#c8a040', { sh: 0, line: 0.6 }); cx.restore(); }
function drawCooler(x, y) { paper(RR(x - 6, y - 5, 12, 9, 1.5), '#e8443a', { sh: 1.2 }); paper(RR(x - 6, y - 5, 12, 3, 1), '#fff', { sh: 0 }); paper(RR(x - 2.5, y - 7, 5, 2, 1), '#fff', { sh: 0, line: 0.6 }); }
function drawCan(x, y) { paper(RR(x - 2, y - 3, 4, 6, 1), '#d84838', { sh: 0.8, line: 0.6 }); cx.fillStyle = '#fff'; cx.fillRect(x - 2, y - 0.6, 4, 1.2); }
function drawButton(x, y) { paper(RR(x - 7, y, 14, 4, 1.5), '#8a8a96', { sh: 1.2 }); paper(EL(x, y, 5.5, 3.6), '#e83030', { sh: 0, line: 0.9 }); cx.fillStyle = 'rgba(255,255,255,.6)'; cx.fillRect(x - 3, y - 2, 2, 1); }
function drawWatch(x, y, t) { paper(CI(x, y, 5.5), '#e8c040', { sh: 1.2 }); paper(CI(x, y, 4), '#fffaf0', { sh: 0, line: 0.6 }); cx.strokeStyle = INK; cx.lineWidth = 0.8; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + Math.cos(t * 0.1) * 3, y + Math.sin(t * 0.1) * 3); cx.moveTo(x, y); cx.lineTo(x, y - 2.5); cx.stroke(); paper(RR(x - 1.2, y - 8, 2.4, 2.5, 0.8), '#e8c040', { sh: 0, line: 0.6 }); }
function drawSock(x, y, t) { cx.save(); cx.translate(x, y); cx.rotate(Math.sin(t * 0.07) * 0.25); paper(PL([-3, -7, 3, -7, 3, 2, 7, 3, 7, 7, -3, 7]), '#f4f0f0', { sh: 1.4, line: 0.9 }); cx.fillStyle = COL.june; cx.fillRect(-3, -5, 6, 1.6); cx.fillStyle = COL.brick; cx.fillRect(-3, -2.5, 6, 1.6); cx.restore(); }
function drawJar(x, y) { paper(RR(x - 5, y - 6, 10, 11, 2.5), 'rgba(200,230,240,.85)', { sh: 1, line: 0.8 }); paper(RR(x - 5.5, y - 8, 11, 2.5, 1), '#8a6a4a', { sh: 0, line: 0.6 }); cx.fillStyle = '#7ab06a'; cx.fillRect(x - 3, y - 1, 6, 4); }
function drawCheck(x, y, on) {
  paper(RR(x - 1.5, y - 30, 3, 30, 1), '#8a6a4a', { sh: 1.2 });
  paper(RR(x - 9, y - 40, 18, 22, 2), '#c99a5a', { sh: 1.4 });
  paper(RR(x - 7, y - 37, 14, 17, 0.5), '#fffdf4', { sh: 0, line: 0.6 });
  cx.fillStyle = '#9aa'; for (let i = 0; i < 4; i++) cx.fillRect(x - 5, y - 34 + i * 3.5, 10 - (i % 2) * 3, 0.8);
  if (on) { cx.save(); cx.translate(x, y - 29); cx.rotate(-0.3); cx.strokeStyle = '#d83030'; cx.lineWidth = 1; cx.strokeRect(-8, -4, 16, 8); text('FILED', 0, 2.5, { size: 6, f: FT, al: 'center', c: '#d83030' }); cx.restore(); }
}
function drawSign(x, y, who) {
  paper(RR(x - 1.5, y - 22, 3, 22, 1), '#8a6a4a', { sh: 1.2 });
  paper(RR(x - 11, y - 30, 22, 13, 2), '#d6a86a', { sh: 1.4 });
  if (who === 'beef') { cx.fillStyle = INK; cx.beginPath(); cx.arc(x, y - 22.5, 2.4, 0, 7); for (const [a, b] of [[-3, -26.5], [-1, -27.8], [1.4, -27.8], [3.4, -26.5]]) cx.arc(x + a, y + b, 1, 0, 7); cx.fill(); }
  else text('!', x, y - 19.5, { size: 11, f: FT, al: 'center', c: '#c83838' });
}
function drawWagon(x, y, w) {
  paper(RR(x, y, w, 7, 2), '#b87a44', { sh: 1.8 });
  paper(RR(x + 2, y - 6, w - 4, 7, 3), '#efcf62', { sh: 0, line: 0.8 });
  for (const wx of [x + 7, x + w - 7]) { paper(CI(wx, y + 9, 4), '#5a3a2a', { sh: 1, line: 0.8 }); paper(CI(wx, y + 9, 1.2), '#c9a170', { sh: 0, line: 0 }); }
}
