// OOPS IN ADVANCE: art for episodes 2 to 7. The Reedkin follow HOLD THAT NOTE!'s designs:
// walking organ pipes on stilt legs, a bellows body, glowing pink pipe-mouths on the crown (the weak spot).
'use strict';
const RK = { // accent, bellows, pipes, and the shape
  picc: { a: '#b8e03a', b: '#f4efcf', p: '#2c3a24', legH: 5, bw: 10, bh: 7, n: 3, ph: 4 },
  strider: { a: '#48b8e8', b: '#e4d8c0', p: '#2a3050', legH: 13, bw: 13, bh: 11, n: 5, ph: 7 },
  spring: { a: '#a070ff', b: '#ece0f6', p: '#3a2a5a', legH: 6, bw: 10, bh: 8, n: 3, ph: 4 },
  bellows: { a: '#d8a040', b: '#9a4034', p: '#3a2420', legH: 9, bw: 24, bh: 15, n: 7, ph: 7 },
  kite: { a: '#58c8ff', b: '#f2f6ff', p: '#24405a', legH: 0, bw: 10, bh: 7, n: 3, ph: 4 },
  calliope: { a: '#3ad0b8', b: '#e6cf9e', p: '#a8742c', legH: 16, bw: 36, bh: 26, n: 9, ph: 14 },
  organ: { a: '#e8b030', b: '#cfc2a4', p: '#241c34', legH: 18, bw: 58, bh: 40, n: 11, ph: 22 },
  metronome: { a: '#ff7ad8', b: '#2e2238', p: '#e8b030', legH: 12, bw: 28, bh: 30, n: 5, ph: 10 },
};
function drawReed(x, y, f, o = {}) {
  const k = RK[o.kind || 'picc'], ph = o.ph || 0, glow = o.glow == null ? 1 : o.glow;
  cx.save(); cx.translate(x, y); cx.scale(f, 1);
  const bw = k.bw, bh = k.bh, top = -k.legH - bh;
  if (k.legH) paper(EL(0, 0, bw * 0.55, 1.6), 'rgba(40,20,30,.22)', { sh: 0, line: 0 });
  // legs: four stilts walking in diagonal pairs, or one coil for the Springreed
  if (o.kind === 'spring') {
    cx.strokeStyle = INK; cx.lineWidth = 1.2; cx.beginPath();
    const sq = o.squash || 0; for (let i = 0; i <= 8; i++) cx.lineTo(i % 2 ? 2.5 : -2.5, -i * (k.legH - sq) / 8); cx.stroke();
  } else if (k.legH) {
    const lw = Math.max(1.6, bw * 0.12);
    [[-bw * 0.32, 0, '#1d1826'], [bw * 0.32, Math.PI, '#1d1826'], [-bw * 0.18, Math.PI, k.p], [bw * 0.42, 0, k.p]].forEach(([lx, off, c]) => {
      const sw = Math.sin(ph + off) * k.legH * 0.18, lift = Math.max(0, Math.sin(ph + off)) * k.legH * 0.15;
      paper(() => { cx.beginPath(); cx.moveTo(lx - lw / 2, -k.legH); cx.lineTo(lx + lw / 2, -k.legH); cx.lineTo(lx + sw + lw / 2, -lift); cx.lineTo(lx + sw - lw / 2, -lift); cx.closePath(); }, c, { sh: 0.6, line: 0.6 });
      paper(EL(lx + sw, -lift, lw * 0.9, lw * 0.45), '#1d1826', { sh: 0, line: 0 });
    });
  }
  if (o.kind === 'kite') { // sailcloth wings that beat, and a tail of chime-pipes
    const fl = Math.sin(T * 0.4) * 4;
    paper(PL([-2, top + 3, -16, top - 2 + fl, -12, top + 6]), k.a, { sh: 1, line: 0.8 }); paper(PL([2, top + 3, 16, top - 2 + fl, 12, top + 6]), k.a, { sh: 1, line: 0.8 });
    for (let i = 0; i < 3; i++) paper(RR(-3 + i * 2.2, top + bh, 1.4, 4 + i * 1.5, 0.6), k.p, { sh: 0, line: 0.5 });
  }
  // crown pipes, back to front: dark pipes, each with a glowing pink mouth
  for (let i = 0; i < k.n; i++) {
    const u = k.n === 1 ? 0 : i / (k.n - 1), px = (u - 0.5) * bw * 0.82, h = k.ph * (0.6 + 0.4 * Math.sin(u * Math.PI)) * (1 + (i % 2) * 0.12);
    const pw = Math.max(1.6, bw / k.n * 0.62);
    paper(RR(px - pw / 2, top - h, pw, h + 2, pw * 0.3), k.p, { sh: 0.8, line: 0.7 });
    paper(EL(px, top - h, pw * 0.62, pw * 0.3), glow > 0.5 ? '#ff7ad8' : '#8a4a7a', { sh: 0, line: 0.5 });
  }
  // the bellows body, with its pleats and an accent band
  paper(RR(-bw / 2, top, bw, bh, bw * 0.22), k.b, { sh: 1.4 });
  cx.strokeStyle = 'rgba(42,29,40,.28)'; cx.lineWidth = 0.6;
  for (let i = 1; i < 3; i++) { cx.beginPath(); cx.moveTo(-bw / 2 + 1.5, top + bh * i / 3); cx.lineTo(bw / 2 - 1.5, top + bh * i / 3); cx.stroke(); }
  paper(RR(-bw / 2, top + bh * 0.62, bw, bh * 0.16, 1), k.a, { sh: 0, line: 0.6 });
  // eyes: two pink glows; the mouth is a little reed slot that opens when it eats sound
  const er = Math.max(1, bw * 0.09), ey = top + bh * 0.34;
  for (const ex of [bw * 0.12, bw * 0.34]) { paper(CI(ex, ey, er * 1.3), '#fff1d0', { sh: 0, line: 0.5 }); paper(CI(ex + er * 0.3, ey, er * 0.7), '#ff3aa8', { sh: 0, line: 0 }); }
  paper(RR(bw * 0.12, top + bh * 0.48, bw * 0.24, Math.max(0.8, bh * 0.08 + (o.open || 0)), 0.5), '#1d1826', { sh: 0, line: 0 });
  // what each kind wears
  if (o.kind === 'strider') { paper(PL([0, top - k.ph - 2, -3, top - k.ph - 9, 3, top - k.ph - 8]), '#e84040', { sh: 0.8, line: 0.6 }); paper(EL(-bw / 2 - 1, top + bh * 0.8, 3.4, 2.4), '#e8e0d0', { sh: 0.8, line: 0.6 }); }
  if (o.kind === 'picc') { paper(PL([-bw / 2, top + 2, -bw / 2 - 4, top - 3, -bw / 2 + 2, top]), k.p, { sh: 0.6, line: 0.6 }); paper(RR(-bw / 2 - 5, top + bh * 0.5, 5, 1.4, 0.6), k.p, { sh: 0, line: 0.5 }); }
  if (o.kind === 'spring') for (let i = -1; i <= 1; i++) { cx.strokeStyle = k.a; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(i * 2.5, top - k.ph); cx.quadraticCurveTo(i * 4 + Math.sin(T * 0.3 + i) * 3, top - k.ph - 6, i * 5 + Math.sin(T * 0.3 + i) * 4, top - k.ph - 10); cx.stroke(); }
  if (o.kind === 'bellows') { paper(() => { cx.beginPath(); cx.moveTo(bw / 2 - 2, top + 3); cx.lineTo(bw / 2 + 7, top - 3); cx.lineTo(bw / 2 + 7, top + 9); cx.closePath(); }, '#d8a040', { sh: 0.8, line: 0.7 }); for (const sx of [-bw / 2 + 3, -bw / 2 + 7]) paper(RR(sx - 1.5, top - 6, 3, 7, 1), '#3a2420', { sh: 0.6, line: 0.6 }); }
  if (o.kind === 'calliope') { // a spoked flywheel on its flank
    cx.save(); cx.translate(-bw * 0.28, top + bh * 0.55); cx.rotate(T * 0.05);
    paper(CI(0, 0, bh * 0.32), k.a, { sh: 1, line: 0.8 }); cx.strokeStyle = INK; cx.lineWidth = 0.8;
    for (let i = 0; i < 6; i++) { cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(Math.cos(i) * bh * 0.3, Math.sin(i) * bh * 0.3); cx.stroke(); } cx.restore();
  }
  if (o.kind === 'organ') { // two banks of draw-knobs that pull out as it plays
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const out = (Math.sin(T * 0.15 + i + r * 2) > 0.3) ? 3 : 0; paper(CI(-bw * 0.34 + i * 5 - out * 0.3, top + bh * 0.3 + r * 7, 1.8 + out * 0.2), ['#e84040', '#f2f2f2', '#2a2a2a', '#e8b030'][i], { sh: 0.6, line: 0.5 }); }
    paper(RR(-bw * 0.12, top + 4, bw * 0.24, 6, 2), '#e8b030', { sh: 0.8 }); cx.save(); cx.scale(f, 1); text('VOTE', 0, top + 9, { size: 4.5, f: FT, al: 'center', c: '#3a2420' }); cx.restore();
  }
  cx.restore();
}

// ---------- backdrops ----------
function drawSkyT(theme, night) {
  const g = cx.createLinearGradient(0, 0, 0, VH);
  if (theme === 'gas') { g.addColorStop(0, '#2a2050'); g.addColorStop(0.55, '#8a4a7a'); g.addColorStop(1, '#f08a5a'); }
  else if (theme === 'sewer') { g.addColorStop(0, '#1a2420'); g.addColorStop(1, '#2e3a30'); }
  else if (theme === 'hall') { g.addColorStop(0, '#7ab8e8'); g.addColorStop(1, '#e8f0f4'); }
  else if (theme === 'dome') { g.addColorStop(0, '#2a3a7a'); g.addColorStop(0.6, '#e88a6a'); g.addColorStop(1, '#ffd8a0'); }
  else if (theme === 'pipes') { g.addColorStop(0, '#140e1c'); g.addColorStop(1, '#2a1a30'); }
  else if (theme === 'data') { g.addColorStop(0, '#0a1020'); g.addColorStop(1, '#14223a'); }
  else { drawSky(night); return; }
  cx.fillStyle = g; cx.fillRect(0, 0, VW, VH);
}
function drawDome(camx, a) {
  const dx = VW / 2 - camx * 0.02;
  cx.save(); cx.strokeStyle = `rgba(255,255,255,${a})`; cx.lineWidth = 2.2;
  cx.beginPath(); cx.ellipse(dx, 330, 560, 300, 0, Math.PI, 0); cx.stroke();
  cx.lineWidth = 0.8; for (const k of [0.35, 0.7]) { cx.beginPath(); cx.ellipse(dx, 330, 560 * k, 300, 0, Math.PI, 0); cx.stroke(); }
  cx.restore();
  cx.save(); cx.translate(dx + 150, 49); cx.rotate(0.18); paper(RR(-20, -5, 40, 10, 2), '#fff6d8', { sh: 1 }); text('TEMPORARY', 0, 3, { size: 6.5, f: FT, al: 'center', c: '#c83838' }); cx.restore();
}
function drawBGT(theme, camx, camy, night) {
  if (theme === 'farm' || !theme) return drawBG(camx, camy, night);
  drawSkyT(theme, night);
  if (theme === 'gas') {
    for (let i = 0; i < 40; i++) { const sx = ((hsh(i) * 900 - camx * 0.02) % 480 + 480) % 480; cx.fillStyle = `rgba(255,250,220,${0.3 + hsh(i + 9) * 0.5})`; cx.fillRect(sx, hsh(i + 3) * 110, 1.3, 1.3); }
    paper(CI(80, 46, 14), '#f4f0d0', { sh: 2 }); drawDome(camx, 0.35);
    [[0.15, '#3a2a4a', 34], [0.3, '#2e2240', 22]].forEach(([p, c, hgt], L) => { // the town, flat cut-outs
      const off = camx * p; paper(() => { cx.beginPath(); cx.moveTo(-10, VH); for (let x = -10; x < VW + 40; x += 22) { const wx = Math.floor((x + off) / 22), h = 120 - L * 10 - hsh(wx + L * 50) * hgt; cx.lineTo(x - ((off % 22) + 22) % 22, h); cx.lineTo(x + 22 - ((off % 22) + 22) % 22, h); } cx.lineTo(VW + 40, VH); cx.closePath(); }, c, { sh: 1.5, line: 0.8 });
    });
    const mx = camx * 0.8, gy = 205 - camy * 0.8;
    for (let wx = Math.floor((mx - 60) / 150) * 150; wx < mx + VW + 60; wx += 150) { // street lamps
      const sx = wx - mx; paper(RR(sx - 1.5, gy - 70, 3, 70, 1), '#4a4a5a', { sh: 1 }); paper(RR(sx - 2, gy - 72, 14, 4, 2), '#4a4a5a', { sh: 1 });
      cx.fillStyle = 'rgba(255,230,150,.12)'; cx.beginPath(); cx.moveTo(sx + 8, gy - 68); cx.lineTo(sx - 18, gy); cx.lineTo(sx + 34, gy); cx.fill(); paper(CI(sx + 9, gy - 67, 2.2), '#ffe890', { sh: 0, line: 0.5 });
    }
    for (const [cxw, lab] of [[300, 'GAS-N-GO'], [1500, 'GAS-N-GO'], [2850, 'PUMP 4']]) { // the canopy and the price sign
      const sx = cxw - mx; if (sx < -200 || sx > VW + 200) continue;
      cx.save(); cx.translate(sx, gy);
      paper(RR(-90, -86, 180, 14, 2), '#e8e0d0', { sh: 2 }); paper(RR(-90, -76, 180, 4, 1), '#d83a3a', { sh: 0, line: 0.6 });
      for (const px of [-70, 70]) paper(RR(px - 3, -72, 6, 72, 1), '#c8c0b0', { sh: 1 });
      paper(RR(-40, -112, 80, 24, 3), '#2a2030', { sh: 2 }); text(lab, 0, -96, { size: 13, f: FT, al: 'center', c: '#ff6a5a', out: 0 });
      paper(RR(110, -100, 34, 46, 2), '#f4ead8', { sh: 1.5 }); text('4.47', 127, -86, { size: 9, f: FT, al: 'center', c: '#c83838' }); text('4.47', 127, -74, { size: 9, f: FT, al: 'center', c: '#c83838' }); text('NO', 127, -62, { size: 9, f: FT, al: 'center', c: '#c83838' });
      paper(RR(126, -54, 2, 54, 1), '#8a8a96', { sh: 1 });
      cx.restore();
    }
    return;
  }
  if (theme === 'sewer') {
    const off = camx * 0.3, bh = 14, bwid = 30; // brick wall
    cx.fillStyle = '#26302a'; cx.fillRect(0, 0, VW, VH);
    for (let r = 0; r < 20; r++) for (let c = -1; c < 18; c++) {
      const x = c * bwid - (off % bwid) + (r % 2) * bwid / 2, y = r * bh - camy * 0.3;
      cx.fillStyle = hsh(r * 31 + Math.floor((c * bwid + off) / bwid)) > 0.5 ? '#2c3a32' : '#303e34'; cx.fillRect(x + 1, y + 1, bwid - 2, bh - 2);
    }
    const mx = camx * 0.6;
    for (let wx = Math.floor((mx - 80) / 220) * 220; wx < mx + VW + 80; wx += 220) { // big pipes and their drips
      const sx = wx - mx;
      paper(RR(sx - 14, 0, 28, 150, 4), '#5a6a5a', { sh: 3 }); paper(RR(sx - 18, 140, 36, 14, 3), '#4a5a4a', { sh: 2 });
      paper(RR(sx + 40, 60, 120, 18, 6), '#56645a', { sh: 3 }); paper(CI(sx + 40, 69, 11), '#4a5a4a', { sh: 1 });
      cx.fillStyle = '#7aa86a'; const d = (T * 0.8 + wx) % 120; cx.fillRect(sx - 1, 154 + d, 2, 4);
    }
    // the Drain Daddies van's light from a manhole, and a sign
    for (const w of [380, 2200]) { const sx = w - camx * 0.7; if (sx > -100 && sx < VW + 100) { cx.fillStyle = 'rgba(255,240,180,.1)'; cx.beginPath(); cx.moveTo(sx - 14, 0); cx.lineTo(sx + 14, 0); cx.lineTo(sx + 60, 210); cx.lineTo(sx - 60, 210); cx.fill(); } }
    { const sx = 900 - camx * 0.7; if (sx > -80 && sx < VW + 80) { paper(RR(sx - 40, 70, 80, 30, 3), '#20a0a8', { sh: 2 }); text('DRAIN DADDIES', sx, 84, { size: 9, f: FT, al: 'center', c: '#fff' }); text('WE SUPERVISE', sx, 95, { size: 7, al: 'center', c: '#e0ffff' }); } }
    return;
  }
  if (theme === 'dome') { // dawn at the very top: the glass close enough to touch, the town a long way down
    for (let i = 0; i < 30; i++) { cx.fillStyle = `rgba(255,250,230,${0.2 + hsh(i + 4) * 0.5})`; cx.fillRect(((hsh(i) * 800 - camx * 0.02) % 480 + 480) % 480, hsh(i + 2) * 70, 1.2, 1.2); }
    const dx = VW / 2 - camx * 0.05;
    cx.save(); cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = 2.5; cx.beginPath(); cx.ellipse(dx + 300, 520, 1100, 520, 0, Math.PI, 0); cx.stroke();
    cx.lineWidth = 0.9; for (let i = -6; i <= 6; i++) { cx.beginPath(); cx.moveTo(dx + 300 + i * 150, 0); cx.lineTo(dx + 300 + i * 190, VH); cx.stroke(); } cx.restore();
    { const sx = 1560 - camx * 0.4; if (sx > -60 && sx < VW + 60) { cx.strokeStyle = 'rgba(255,255,255,.95)'; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(sx, 4); cx.lineTo(sx + 10, 20); cx.lineTo(sx - 4, 34); cx.lineTo(sx + 8, 52); cx.lineTo(sx + 2, 64); cx.stroke(); } }
    paper(() => { cx.beginPath(); cx.moveTo(-10, VH); for (let x = -10; x < VW + 30; x += 12) { const wx = Math.floor((x + camx * 0.08) / 12); cx.lineTo(x, 236 - hsh(wx) * 10); } cx.lineTo(VW + 30, VH); cx.closePath(); }, '#7a5a7a', { sh: 1, line: 0.6 });
    for (let i = 0; i < 14; i++) { const x = ((i * 47 - camx * 0.08) % 520 + 520) % 520 - 20; cx.fillStyle = 'rgba(255,230,150,.8)'; cx.fillRect(x, 238 + hsh(i) * 10, 1.5, 1.5); }
    const mx = camx * 0.7;
    for (let wx = Math.floor((mx - 60) / 120) * 120; wx < mx + VW + 60; wx += 120) { // scaffold towers, tagged TEMPORARY
      const sx = wx - mx; cx.strokeStyle = 'rgba(70,80,110,.55)'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(sx, 80); cx.lineTo(sx, VH); cx.moveTo(sx + 30, 80); cx.lineTo(sx + 30, VH);
      for (let y = 90; y < VH; y += 30) { cx.moveTo(sx, y); cx.lineTo(sx + 30, y + 30); cx.moveTo(sx + 30, y); cx.lineTo(sx, y + 30); } cx.stroke();
      if (hsh(wx) > 0.6) { paper(RR(sx - 4, 100, 38, 9, 1.5), '#fff6d8', { sh: 1 }); text('TEMPORARY', sx + 15, 106.5, { size: 5.5, f: FT, al: 'center', c: '#c83838' }); }
    }
    return;
  }
  if (theme === 'pipes') { // under under: organ pipes in the dark, and at the end the Keynote
    const mx = camx * 0.3;
    for (let wx = Math.floor((mx - 40) / 26) * 26; wx < mx + VW + 40; wx += 26) { const sx = wx - mx, h = 120 + hsh(wx) * 110; paper(RR(sx, VH - h, 18, h, 3), hsh(wx + 3) > 0.5 ? '#3a2a40' : '#33243a', { sh: 1, line: 0.6 }); paper(EL(sx + 9, VH - h, 7, 2.5), '#ff7ad8', { sh: 0, line: 0 }); }
    const m2 = camx * 0.6;
    for (let wx = Math.floor((m2 - 80) / 240) * 240; wx < m2 + VW + 80; wx += 240) { const sx = wx - m2; paper(RR(sx - 12, 0, 24, 170, 4), '#a8742c', { sh: 3 }); paper(RR(sx - 16, 160, 32, 10, 3), '#8a5a20', { sh: 2 }); paper(CI(sx, 60, 9), '#d83a3a', { sh: 1.5 }); }
    const kx = 1950 - camx * 0.5; // the Keynote: a tuning fork the size of a tower, humming
    if (kx > -200 && kx < VW + 200) {
      cx.fillStyle = 'rgba(255,122,216,.08)'; cx.beginPath(); cx.arc(kx, 120, 120 + Math.sin(T * 0.1) * 6, 0, 7); cx.fill();
      for (let i = -2; i <= 2; i++) { cx.fillStyle = 'rgba(255,240,180,.06)'; cx.beginPath(); cx.moveTo(kx + i * 70, 0); cx.lineTo(kx + i * 70 - 30, VH); cx.lineTo(kx + i * 70 + 30, VH); cx.fill(); }
      paper(() => { cx.beginPath(); cx.moveTo(kx - 40, 10); cx.lineTo(kx - 40, 150); cx.quadraticCurveTo(kx - 40, 180, kx, 180); cx.quadraticCurveTo(kx + 40, 180, kx + 40, 150); cx.lineTo(kx + 40, 10); cx.lineTo(kx + 26, 10); cx.lineTo(kx + 26, 150); cx.quadraticCurveTo(kx + 26, 166, kx, 166); cx.quadraticCurveTo(kx - 26, 166, kx - 26, 150); cx.lineTo(kx - 26, 10); cx.closePath(); }, '#e8e0d0', { sh: 3 });
      paper(RR(kx - 7, 178, 14, 40, 3), '#c8c0b0', { sh: 2 }); text('THE KEYNOTE', kx, 240, { size: 9, f: FT, al: 'center', c: '#ff7ad8', out: 2 });
    }
    return;
  }
  if (theme === 'data') { // the Data Center: racks, blinking lights, cable trays
    const mx = camx * 0.4;
    for (let wx = Math.floor((mx - 60) / 60) * 60; wx < mx + VW + 60; wx += 60) {
      const sx = wx - mx; paper(RR(sx, 40, 46, 180, 2), '#1c2a44', { sh: 1.5, line: 0.6 });
      for (let r = 0; r < 14; r++) { cx.fillStyle = '#26365a'; cx.fillRect(sx + 4, 46 + r * 12, 38, 8); const on = hsh(wx + r + Math.floor(T / (6 + hsh(r) * 20))) > 0.5; cx.fillStyle = on ? (hsh(r + wx) > 0.8 ? '#ff4040' : '#58d8b0') : '#123'; cx.fillRect(sx + 36, 48 + r * 12, 3, 3); }
    }
    const m2 = camx * 0.7; cx.strokeStyle = 'rgba(90,120,170,.5)'; cx.lineWidth = 3;
    for (let i = 0; i < 3; i++) { cx.beginPath(); for (let x = -20; x <= VW + 20; x += 20) cx.lineTo(x, 28 + i * 6 + Math.sin((x + m2) * 0.02 + i) * 4); cx.stroke(); }
    { const sx = 1990 - camx * 0.5; if (sx > -100 && sx < VW + 100) { paper(CI(sx, 110, 34), '#3a1020', { sh: 3 }); paper(CI(sx, 106, 26), (T >> 4) % 2 ? '#ff2a2a' : '#c81a1a', { sh: 2 }); text('DO NOT', sx, 160, { size: 9, f: FT, al: 'center', c: '#ff6a6a' }); } }
    return;
  }
  if (theme === 'hall') {
    drawDome(camx, 0.7);
    // the edge of the Dome is closer here: a crack with a sticker on it
    { const sx = 2200 - camx * 0.1; if (sx > -50 && sx < VW + 50) { cx.strokeStyle = 'rgba(255,255,255,.9)'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(sx, 30); cx.lineTo(sx + 6, 44); cx.lineTo(sx - 3, 58); cx.lineTo(sx + 4, 70); cx.stroke(); paper(RR(sx - 8, 46, 16, 8, 1), '#ffd23a', { sh: 1 }); text('FINE', sx, 52.5, { size: 5, f: FT, al: 'center' }); } }
    for (let i = 0; i < 5; i++) { const x = ((i * 157 - camx * 0.06 - T * 0.08) % 640 + 640) % 640 - 80, y = 30 + hsh(i) * 40; paper(() => { cx.beginPath(); cx.ellipse(x, y, 22, 7, 0, 0, 7); cx.ellipse(x + 12, y - 5, 12, 8, 0, 0, 7); }, '#fffdf6', { sh: 1.5, line: 0 }); }
    const mx = camx * 0.5, gy = 205 - camy * 0.5;
    for (let wx = Math.floor((mx - 200) / 420) * 420; wx < mx + VW + 200; wx += 420) { // Town Hall, over and over, because it's always election day
      const sx = wx - mx + 120;
      paper(RR(sx - 80, gy - 120, 160, 120, 2), '#e8e0d0', { sh: 3 });
      paper(PL([sx - 90, gy - 120, sx, gy - 160, sx + 90, gy - 120]), '#d8d0c0', { sh: 2 });
      for (let i = 0; i < 5; i++) paper(RR(sx - 66 + i * 30, gy - 112, 8, 112, 1), '#f4f0e8', { sh: 1 });
      paper(RR(sx - 18, gy - 50, 36, 50, 2), '#6a4a3a', { sh: 1 }); text('SAFE', sx, gy - 54, { size: 7, f: FT, al: 'center', c: '#c83838' });
      text('TOWN HALL', sx, gy - 126, { size: 9, f: FT, al: 'center', c: '#8a78d8' });
    }
    const m2 = camx * 0.8, g2 = 205 - camy * 0.8;
    for (let wx = Math.floor((m2 - 60) / 96) * 96; wx < m2 + VW + 60; wx += 96) { // bunting and posters
      const sx = wx - m2;
      paper(RR(sx - 1, g2 - 44, 2, 44, 1), '#8a8a96', { sh: 1 });
      paper(RR(sx + 6, g2 - 42, 26, 32, 2), hsh(wx) > 0.5 ? '#8a78d8' : '#fff6e0', { sh: 1.5 });
      text(hsh(wx) > 0.5 ? 'GLENN' : 'AGAIN', sx + 19, g2 - 22, { size: 7, f: FT, al: 'center', c: hsh(wx) > 0.5 ? '#fff' : '#8a78d8' });
      for (let i = 0; i < 4; i++) paper(PL([sx + i * 24, g2 - 60, sx + i * 24 + 12, g2 - 60, sx + i * 24 + 6, g2 - 50]), ['#e84040', '#fff', '#3a64a8', '#ffd23a'][i], { sh: 0.6, line: 0.5 });
    }
  }
}
// tile looks per episode: ground fill, speckle, top strip, crate, plank, and the deadly stuff
const TT = {
  farm: { g: ['#8e5c3a', '#946140'], sp: '#6e4428', top: '#6cbf4a' },
  gas: { g: ['#4a4a56', '#50505c'], sp: '#3a3a44', top: '#8a8a96' },
  sewer: { g: ['#4e5a4a', '#546050'], sp: '#3a4436', top: '#7a9a5a' },
  hall: { g: ['#d8d0c0', '#ded6c6'], sp: '#b8b0a0', top: '#f4f0e8' },
  dome: { g: ['#5a6478', '#606a80'], sp: '#465064', top: '#ffd23a' },
  pipes: { g: ['#4a3448', '#503a4e'], sp: '#36243a', top: '#c8964a' },
  data: { g: ['#3a4a64', '#40506a'], sp: '#2a3850', top: '#8ab0d0' },
};
function drawTilesT(L, camx, camy, fakeA, theme) {
  if (theme === 'farm') return drawTiles(L, camx, camy, fakeA);
  const S = TT[theme];
  const x0 = Math.max(0, Math.floor(camx / TS) - 1), x1 = Math.min(L.w - 1, Math.ceil((camx + VW) / TS));
  const y0 = Math.max(0, Math.floor(camy / TS) - 1), y1 = Math.min(L.h - 1, Math.ceil((camy + VH) / TS));
  const at = (x, y) => (x < 0 || x >= L.w || y < 0 || y >= L.h) ? ' ' : L.g[y][x];
  const dirt = c => c === '#' || c === 'F' || c === 'O';
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const c = L.g[y][x], px = x * TS, py = y * TS;
    if (dirt(c)) {
      if (c === 'F') cx.globalAlpha = fakeA;
      cx.fillStyle = S.g[y % 2]; cx.fillRect(px, py, TS + 0.5, TS + 0.5);
      if (theme === 'hall') { cx.strokeStyle = 'rgba(120,110,100,.35)'; cx.lineWidth = 0.6; cx.strokeRect(px + 0.5, py + 0.5, TS - 1, TS - 1); }
      else if (theme === 'sewer' || theme === 'pipes') { cx.fillStyle = S.sp; cx.fillRect(px, py + (x % 2 ? 7 : 0), TS, 1); cx.fillRect(px + (y % 2 ? 4 : 11), py, 1, TS); }
      else if (theme === 'dome') { cx.fillStyle = S.sp; cx.fillRect(px + 2, py + 2, 2, 2); cx.fillRect(px + 12, py + 12, 2, 2); }
      else if (theme === 'data') { cx.fillStyle = S.sp; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) cx.fillRect(px + 3 + i * 4.5, py + 3 + j * 4.5, 1.5, 1.5); }
      else { cx.fillStyle = S.sp; for (let i = 0; i < 3; i++) { const h = hsh(x * 31 + y * 7 + i); cx.fillRect(px + h * 13, py + hsh(h * 9) * 13, 2, 1.4); } }
      cx.strokeStyle = INK; cx.lineWidth = 1; cx.beginPath();
      if (!dirt(at(x - 1, y))) { cx.moveTo(px, py); cx.lineTo(px, py + TS); }
      if (!dirt(at(x + 1, y))) { cx.moveTo(px + TS, py); cx.lineTo(px + TS, py + TS); }
      if (!dirt(at(x, y + 1)) && y + 1 < L.h) { cx.moveTo(px, py + TS); cx.lineTo(px + TS, py + TS); }
      cx.stroke(); cx.globalAlpha = 1;
      if (c === 'O') { cx.fillStyle = 'rgba(30,20,40,.85)'; cx.beginPath(); cx.ellipse(px + 8, py + 1.5, 9, 2.4, 0, 0, 7); cx.fill(); const g = cx.createLinearGradient(px, 0, px + 16, 0); g.addColorStop(0, 'rgba(255,90,200,.5)'); g.addColorStop(0.5, 'rgba(90,220,255,.5)'); g.addColorStop(1, 'rgba(255,230,90,.5)'); cx.fillStyle = g; cx.beginPath(); cx.ellipse(px + 8 + Math.sin(T * 0.05 + x) * 1.5, py + 1.2, 5, 1, 0, 0, 7); cx.fill(); }
    } else if (c === 'C') {
      const top = at(x, y - 1) !== 'C';
      if (theme === 'dome') { // nothing: a long way down to the town
        if (top) { cx.fillStyle = 'rgba(255,255,255,.25)'; cx.fillRect(px, py, TS, 1); }
      } else if (theme === 'data') { // live wires
        cx.fillStyle = '#0c1220'; cx.fillRect(px, py, TS + 0.5, TS + 0.5);
        if (top) { cx.strokeStyle = (T >> 2) % 3 ? '#ffd23a' : '#8ff8ff'; cx.lineWidth = 1.4; cx.beginPath(); for (let i = 0; i <= 4; i++) cx.lineTo(px + i * 4, py + 3 + hsh(i + x + BF * 3) * 4); cx.stroke(); }
      } else if (theme === 'hall') { // a hole in the picture: static
        cx.fillStyle = '#0c0a12'; cx.fillRect(px, py, TS + 0.5, TS + 0.5);
        for (let i = 0; i < 6; i++) { cx.fillStyle = hsh(x * 7 + y * 13 + i + BF * 3) > 0.5 ? 'rgba(255,255,255,.5)' : 'rgba(255,60,200,.4)'; cx.fillRect(px + hsh(i + x + BF) * 14, py + hsh(i * 3 + y + BF) * 14, 2, 1); }
        if (top) { cx.fillStyle = 'rgba(255,60,200,.6)'; cx.fillRect(px, py, TS, 1.5); }
      } else {
        const col = theme === 'gas' ? ['#3a2a4a', '#5a3a6a'] : theme === 'pipes' ? ['#5a2030', '#8a3a4a'] : ['#3a4a1a', '#5a7a2a'];
        cx.fillStyle = col[0]; cx.fillRect(px, py, TS + 0.5, TS + 0.5);
        if (top) {
          paper(() => { cx.beginPath(); cx.moveTo(px, py + 4); for (let i = 0; i <= 4; i++) cx.lineTo(px + i * 4, py + 2 + Math.sin(T * 0.08 + x + i) * 1.4); cx.lineTo(px + TS, py + TS); cx.lineTo(px, py + TS); cx.closePath(); }, col[1], { sh: 0, line: 0 });
          if (theme === 'gas') { const g = cx.createLinearGradient(px, 0, px + TS, 0); g.addColorStop(0, 'rgba(255,90,200,.55)'); g.addColorStop(0.5, 'rgba(90,220,255,.55)'); g.addColorStop(1, 'rgba(255,230,90,.55)'); cx.fillStyle = g; cx.fillRect(px, py + 3 + Math.sin(T * 0.06 + x) * 0.8, TS, 1.6); }
          else { const b = (T * 0.6 + x * 37) % 90; if (b < 30) paper(CI(px + 4 + hsh(x) * 8, py + 3 - b * 0.05, b * 0.08), '#8aa84a', { sh: 0, line: 0.5 }); }
        }
      }
    } else if (c === '=') {
      if (theme === 'sewer') { paper(RR(px, py, TS, 5, 1), '#6a7a7a', { sh: 1.6 }); cx.fillStyle = '#2a3430'; for (let i = 0; i < 4; i++) cx.fillRect(px + 2 + i * 4, py + 1, 1.5, 3); }
      else if (theme === 'gas') { paper(RR(px, py, TS, 6, 1.5), '#c8b898', { sh: 1.6 }); cx.fillStyle = '#d83a3a'; cx.fillRect(px + 1, py + 2, TS - 2, 1.2); }
      else if (theme === 'data') { paper(RR(px, py, TS, 5, 1), '#8ab0d0', { sh: 1.6 }); cx.fillStyle = '#2a3850'; for (let i = 0; i < 4; i++) cx.fillRect(px + 2 + i * 4, py + 1.5, 1.5, 2); }
      else if (theme === 'dome') { paper(RR(px, py, TS, 5, 1), '#7a8498', { sh: 1.6 }); cx.fillStyle = '#ffd23a'; cx.fillRect(px + 1, py + 1.5, TS - 2, 1); }
      else { paper(RR(px, py, TS, 6, 1.5), '#8a6a4a', { sh: 1.6 }); cx.fillStyle = '#e8b030'; cx.fillRect(px + 1, py + 1.5, TS - 2, 1); }
    } else if (c === 'H') {
      if (theme === 'gas') { for (let i = 0; i < 2; i++) { paper(EL(px + 8, py + 4 + i * 8, 7.5, 3.6), '#2a2a30', { sh: 1 }); paper(EL(px + 8, py + 4 + i * 8, 3, 1.4), '#5a5a64', { sh: 0, line: 0.5 }); } }
      else if (theme === 'sewer') { paper(RR(px + 0.5, py + 0.5, 15, 15, 2), '#20a0a8', { sh: 1.4 }); text('DD', px + 8, py + 11, { size: 7, f: FT, al: 'center', c: '#fff' }); }
      else if (theme === 'dome') { paper(RR(px + 0.5, py + 0.5, 15, 15, 1.5), '#8a8a96', { sh: 1.4 }); paper(RR(px + 2, py + 5, 12, 5, 1), '#fff6d8', { sh: 0, line: 0.5 }); text('TEMP', px + 8, py + 9.2, { size: 4.2, f: FT, al: 'center', c: '#c83838' }); }
      else if (theme === 'pipes') { paper(RR(px + 0.5, py + 0.5, 15, 15, 2), '#a8742c', { sh: 1.4 }); paper(CI(px + 8, py + 8, 4), '#d83a3a', { sh: 0.6, line: 0.6 }); }
      else if (theme === 'data') { paper(RR(px + 0.5, py + 0.5, 15, 15, 1), '#1c2a44', { sh: 1.4 }); for (let i = 0; i < 3; i++) { cx.fillStyle = hsh(x + i + (T >> 4)) > 0.5 ? '#58d8b0' : '#123'; cx.fillRect(px + 11, py + 3 + i * 4, 2, 2); } }
      else { paper(RR(px + 0.5, py + 0.5, 15, 15, 1.5), '#f4f0e8', { sh: 1.4 }); paper(RR(px + 4, py + 2, 8, 1.6, 0.6), INK, { sh: 0, line: 0 }); text('VOTE', px + 8, py + 11, { size: 4.6, f: FT, al: 'center', c: '#3a64a8' }); }
    } else if (c === 'S') { // a spring: air pump, steam valve, ballot box. It sits proud of the ground and squashes under you
      const near = G.p && Math.abs(G.p.x - (px + 8)) < 10 && Math.abs(G.p.y - py) < 6, sq = near ? 3 : 0, top = py - 7 + sq;
      cx.fillStyle = S.g[0]; cx.fillRect(px, py, TS + 0.5, TS + 0.5);
      if (theme === 'gas') { paper(RR(px + 1, top, 14, py + 16 - top, 2), '#3a7ad8', { sh: 1.4 }); text('AIR', px + 8, top + 7, { size: 5.5, f: FT, al: 'center', c: '#fff' }); text('FREE', px + 8, top + 13, { size: 4, f: FT, al: 'center', c: '#ffd23a' }); }
      else if (theme === 'dome') { paper(RR(px + 1, top + 4, 14, py + 16 - top - 4, 1.5), '#ffd23a', { sh: 1.4 }); cx.fillStyle = INK; for (let i = 0; i < 3; i++) cx.fillRect(px + 2 + i * 5, top + 4, 2.5, 2); paper(RR(px + 2, top, 12, 4, 1), '#2a2a30', { sh: 0.8 }); }
      else if (theme === 'data') { paper(RR(px + 1, top, 14, py + 16 - top, 2), '#26365a', { sh: 1.4 }); text('BOOT', px + 8, top + 8, { size: 5, f: FT, al: 'center', c: '#58d8b0' }); }
      else if (theme === 'sewer' || theme === 'pipes') { paper(RR(px + 3, top + 3, 10, py + 16 - top - 3, 2), '#a8742c', { sh: 1.4 }); paper(EL(px + 8, top + 3, 7, 3), '#d83a3a', { sh: 0.8 }); if (T % 30 < 10) part(px + 8, top, { k: 'dust', vy: -0.8, vx: rand(-0.3, 0.3), life: 20, max: 20, r: 2, c: 'rgba(240,240,240,.7)' }); }
      else { paper(RR(px + 1, top, 14, py + 16 - top, 1.5), '#8a78d8', { sh: 1.4 }); paper(RR(px + 4, top + 2, 8, 1.5, 0.6), INK, { sh: 0, line: 0 }); text('VOTE', px + 8, top + 10, { size: 5, f: FT, al: 'center', c: '#fff' }); }
    } else if (c === 'T' || c === 't') { // TEMPORARY scaffold planks: shake, drop, come back later
      const cr = c === 'T' && G.crumbs && G.crumbs.find(q => q.x === x && q.y === y);
      if (c === 't') { cx.strokeStyle = 'rgba(255,214,58,.35)'; cx.setLineDash([3, 2]); cx.strokeRect(px + 1, py + 1, TS - 2, 6); cx.setLineDash([]); }
      else { const sh = cr ? rand(-1, 1) * Math.min(1.5, cr.t / 12) : 0; paper(RR(px + sh, py, TS, 7, 1.2), '#c8a060', { sh: 1.4 }); cx.fillStyle = '#8a6a3a'; cx.fillRect(px + 1 + sh, py + 5.5, TS - 2, 1); if (x % 2 === 0) text('TEMP', px + 8 + sh, py + 5, { size: 4, f: FT, al: 'center', c: '#c83838' }); }
    } else if (c === 'G' || c === 'g') { // a glitch block: on, off, flickering before it goes
      const on = c === 'G' ? GLA : GLB, warn = GLW[c];
      if (!on) { cx.strokeStyle = 'rgba(255,60,200,.45)'; cx.setLineDash([2, 2]); cx.strokeRect(px + 1, py + 1, TS - 2, TS - 2); cx.setLineDash([]); }
      else if (!warn || (T >> 2) % 2) {
        paper(RR(px + 0.5, py + 0.5, 15, 15, 1), c === 'G' ? '#58d8b0' : '#ff7ad8', { sh: 1.4 });
        cx.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 3; i++) cx.fillRect(px + 2, py + 3 + i * 4 + ((BF + x) % 2), 12 - hsh(x + i + BF) * 6, 1.2);
      }
    }
  }
  // the top strip: grime, curb paint, moss, marble
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const c = L.g[y][x]; if (!(c === '#' || c === 'F') || dirt(at(x, y - 1))) continue;
    const px = x * TS, py = y * TS;
    if (c === 'F') cx.globalAlpha = fakeA;
    if (theme === 'gas') { paper(RR(px - 0.5, py - 1, TS + 1, 3.5, 0.5), S.top, { sh: 0, line: 0.8 }); if (x % 4 === 0) { cx.fillStyle = '#ffd23a'; cx.fillRect(px + 3, py + 0.5, 8, 1.2); } }
    else if (theme === 'dome') { paper(RR(px - 0.5, py - 1, TS + 1, 3, 0.5), '#2a2a30', { sh: 0, line: 0.6 }); for (let i = 0; i < 2; i++) { cx.fillStyle = '#ffd23a'; cx.fillRect(px + i * 8 + (x % 2) * 4, py - 0.5, 4, 2); } }
    else if (theme === 'data') { paper(RR(px - 0.5, py - 1, TS + 1, 3, 0.5), S.top, { sh: 0, line: 0.6 }); if (x % 5 === 0) { cx.fillStyle = (T >> 3) % 2 ? '#58d8b0' : '#2a5a4a'; cx.fillRect(px + 6, py - 0.5, 4, 1.4); } }
    else if (theme === 'sewer' || theme === 'pipes') paper(() => { cx.beginPath(); cx.moveTo(px - 0.5, py - 1); cx.lineTo(px + TS + 0.5, py - 1); for (let i = 4; i >= 0; i--) cx.lineTo(px + i * 4, py + 2 + (i % 2) * 2.5 + hsh(x * 5 + i) * 2); cx.closePath(); }, S.top, { sh: 0, line: 0.8 });
    else paper(RR(px - 0.5, py - 1.5, TS + 1, 4, 0.5), S.top, { sh: 0, line: 0.8 });
    cx.globalAlpha = 1;
  }
}
function drawWater(L, camx, camy) {
  const x0 = Math.max(0, Math.floor(camx / TS) - 1), x1 = Math.min(L.w - 1, Math.ceil((camx + VW) / TS));
  for (let y = 0; y < L.h; y++) for (let x = x0; x <= x1; x++) {
    if (L.g[y][x] !== 'W') continue;
    const px = x * TS, py = y * TS, top = y === 0 || L.g[y - 1][x] !== 'W';
    cx.fillStyle = 'rgba(70,150,170,.5)'; cx.fillRect(px, py + (top ? 2 : 0), TS + 0.5, TS + 0.5 - (top ? 2 : 0));
    if (top) { cx.strokeStyle = 'rgba(220,250,255,.85)'; cx.lineWidth = 1; cx.beginPath(); for (let i = 0; i <= 4; i++) cx.lineTo(px + i * 4, py + 2 + Math.sin(T * 0.1 + x * 2 + i) * 0.9); cx.stroke(); }
  }
}

// ---------- props ----------
function drawFork(x, y, t) {
  cx.save(); cx.translate(x, y); cx.rotate(Math.sin(t * 0.08) * 0.15);
  paper(RR(-1.2, 0, 2.4, 7, 1), '#c8c0b0', { sh: 1, line: 0.7 });
  paper(() => { cx.beginPath(); cx.moveTo(-4, -8); cx.lineTo(-4, -1); cx.quadraticCurveTo(-4, 2, 0, 2); cx.quadraticCurveTo(4, 2, 4, -1); cx.lineTo(4, -8); cx.lineTo(2.2, -8); cx.lineTo(2.2, -1); cx.lineTo(-2.2, -1); cx.lineTo(-2.2, -8); cx.closePath(); }, '#e8e0d0', { sh: 1, line: 0.8 });
  if ((t >> 3) % 2) { cx.strokeStyle = 'rgba(255,122,216,.7)'; cx.lineWidth = 0.8; cx.beginPath(); cx.arc(0, -4, 8, -0.8, 0.8); cx.stroke(); cx.beginPath(); cx.arc(0, -4, 8, Math.PI - 0.8, Math.PI + 0.8); cx.stroke(); }
  cx.restore();
}
function drawFan(e) { // a floor fan in a grate: the updraft column shows as streaks
  const x = e.x, y = e.y;
  for (let i = 0; i < 5; i++) { const yy = y - ((T * 3 + i * 31 + e.ph * 40) % e.h); cx.strokeStyle = `rgba(200,240,255,${0.35 * (1 - (y - yy) / e.h)})`; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(x - 12 + i * 6, yy); cx.lineTo(x - 12 + i * 6, yy - 10); cx.stroke(); }
  paper(RR(x - 14, y - 5, 28, 5, 1.5), '#5a6a84', { sh: 1.2 });
  cx.save(); cx.translate(x, y - 2.5); cx.scale(1, 0.3); cx.rotate(T * 0.6); for (let i = 0; i < 3; i++) { cx.rotate(2.09); paper(EL(6, 0, 6, 2.5), '#c8d8e8', { sh: 0, line: 0.5 }); } cx.restore();
}
function drawSteam(e) { // a vent: warns with a hiss and a shake, then a column of steam
  paper(RR(e.x - 7, e.y - 4, 14, 4, 1), e.shut ? '#6a6a74' : '#a8742c', { sh: 1.2 });
  if (e.warn) { const w = (T >> 2) % 2; paper(EL(e.x + (w ? 1 : -1), e.y - 6, 4, 2), 'rgba(240,240,250,.7)', { sh: 0, line: 0 }); }
  if (e.on) { const g = cx.createLinearGradient(0, e.y - 52, 0, e.y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.85)'); cx.fillStyle = g; cx.fillRect(e.x - 6 + Math.sin(T * 0.5) * 1, e.y - 52, 12, 48); }
}
function drawValve(e) { // the red wheel. Edric counts every one
  paper(RR(e.x - 1.5, e.y - 14, 3, 14, 1), '#8a8a96', { sh: 1 });
  cx.save(); cx.translate(e.x, e.y - 16); cx.rotate(e.turned ? 1.6 : 0); paper(CI(0, 0, 6), e.turned ? '#7ad86a' : '#d83a3a', { sh: 1.2, line: 0.8 }); cx.strokeStyle = INK; cx.lineWidth = 0.8; for (let i = 0; i < 3; i++) { cx.beginPath(); cx.moveTo(Math.cos(i * 2.09) * -5, Math.sin(i * 2.09) * -5); cx.lineTo(Math.cos(i * 2.09) * 5, Math.sin(i * 2.09) * 5); cx.stroke(); } cx.restore();
  if (!e.turned) text('!', e.x, e.y - 26 + Math.sin(T * 0.15) * 2, { size: 10, f: FT, al: 'center', c: '#ffd23a', out: 2 });
}
function drawExit(e) { // the end of an act: a door with a TV-guide card on it
  const x = e.x, y = e.y;
  paper(RR(x - 11, y - 34, 22, 34, 2), '#6a4a3a', { sh: 2 }); paper(RR(x - 8, y - 31, 16, 31, 1.5), '#2a1a20', { sh: 0, line: 0.7 });
  cx.fillStyle = `rgba(255,220,140,${0.25 + Math.sin(T * 0.08) * 0.1})`; cx.fillRect(x - 8, y - 31, 16, 31);
  cx.save(); cx.translate(x, y - 46 + Math.sin(T * 0.1) * 1.5); cx.rotate(-0.06);
  paper(RR(-26, -8, 52, 15, 3), '#ffd23a', { sh: 1.5 }); text('NEXT ACT →', 0, 3, { size: 7.5, f: FT, al: 'center' }); cx.restore();
}
function drawSavLight(x, y, got) { // Diane's stash: her lamp, her chair, her cans. Not her. Never her.
  const a = got ? 0.1 : 0.2 + Math.sin(T * 0.05) * 0.05;
  const g = cx.createRadialGradient(x - 14, y - 26, 2, x - 14, y - 26, 40); g.addColorStop(0, `rgba(255,220,140,${a + 0.1})`); g.addColorStop(1, 'rgba(255,220,140,0)');
  cx.fillStyle = g; cx.fillRect(x - 56, y - 66, 84, 66);
  // the lamp
  paper(RR(x - 15, y - 26, 1.6, 26, 0.8), '#5a4a3a', { sh: 0.5 }); paper(EL(x - 14.2, y - 1, 4, 1.2), '#5a4a3a', { sh: 0, line: 0.4 });
  paper(PL([x - 19, y - 26, x - 9.5, y - 26, x - 11.5, y - 33, x - 17, y - 33]), '#f4d890', { sh: 0.6, line: 0.6 });
  // the chair, with a Diane-shaped dent in it
  paper(RR(x - 6, y - 20, 16, 12, 3), '#8a4a5a', { sh: 1 }); paper(RR(x - 8, y - 11, 20, 8, 2.5), '#9a5a6a', { sh: 1 });
  paper(RR(x - 9, y - 14, 4, 11, 2), '#8a4a5a', { sh: 0.6, line: 0.6 }); paper(RR(x + 9, y - 14, 4, 11, 2), '#8a4a5a', { sh: 0.6, line: 0.6 });
  paper(EL(x + 2, y - 10, 5, 1.4), 'rgba(60,20,30,.3)', { sh: 0, line: 0 });
  paper(RR(x - 3, y - 3, 2, 3, 0.5), '#4a2a2a', { sh: 0, line: 0.3 }); paper(RR(x + 7, y - 3, 2, 3, 0.5), '#4a2a2a', { sh: 0, line: 0.3 });
  if (got) return;
  // the cans, stacked, and the note
  for (const [cxp, cyp] of [[16, -3], [21, -3], [26, -3], [18.5, -9], [23.5, -9], [21, -15]]) drawCan(x + cxp, y + cyp);
  cx.save(); cx.translate(x + 2, y - 17); cx.rotate(-0.08 + Math.sin(T * 0.04) * 0.03); paper(RR(-5, -4, 10, 8, 0.5), '#fff6e0', { sh: 0.5, line: 0.4 });
  text('- D.', 0, 1.6, { size: 4, f: FT, al: 'center', c: '#8a4a5a' }); cx.restore();
}
function drawVehicle(x, y, w, k) {
  if (k === 'car' || k === 'yukon') {
    const body = k === 'yukon' ? '#f4f4f0' : '#d86a3a';
    paper(RR(x, y + 2, w, 12, 3), body, { sh: 2 });
    paper(RR(x + w * 0.15, y - 6, w * 0.65, 9, 3), body, { sh: 0, line: 0.9 });
    paper(RR(x + w * 0.2, y - 4, w * 0.25, 5, 1), '#8fd0e6', { sh: 0, line: 0.6 }); paper(RR(x + w * 0.5, y - 4, w * 0.25, 5, 1), '#8fd0e6', { sh: 0, line: 0.6 });
    for (const wx of [x + 9, x + w - 9]) { paper(CI(wx, y + 14, 4.5), '#2a2a30', { sh: 1, line: 0.8 }); paper(CI(wx, y + 14, 1.6), '#a8a8b0', { sh: 0, line: 0 }); }
    paper(RR(x + w - 3, y + 5, 3, 3, 1), '#ffe890', { sh: 0, line: 0.5 });
    if (k === 'yukon') { text('YUKON', x + w / 2, y + 11, { size: 5.5, f: FT, al: 'center', c: '#8a8a96' }); drawTrishHead(x + w * 0.62, y - 1); }
  } else if (k === 'raft') {
    paper(RR(x, y + 1, w, 6, 3), '#20a0a8', { sh: 1.8 }); text('DRAIN DADDIES', x + w / 2, y + 6, { size: 4, f: FT, al: 'center', c: '#fff' });
    paper(RR(x + w - 10, y - 10, 2, 11, 1), '#8a6a4a', { sh: 0.8 }); paper(EL(x + w - 9, y - 11, 4, 2), '#c8c0b0', { sh: 0.8, line: 0.6 });
  } else if (k === 'float') {
    paper(RR(x, y, w, 8, 2), '#8a78d8', { sh: 1.8 }); for (let i = 0; i < 4; i++) paper(PL([x + i * 12, y + 8, x + i * 12 + 12, y + 8, x + i * 12 + 6, y + 13]), ['#e84040', '#fff', '#3a64a8', '#ffd23a'][i], { sh: 0, line: 0.5 });
    text('GLENN AGAIN', x + w / 2, y + 6, { size: 5, f: FT, al: 'center', c: '#fff' });
    for (const wx of [x + 7, x + w - 7]) paper(CI(wx, y + 14, 3.5), '#2a2a30', { sh: 1, line: 0.8 });
  } else drawWagon(x, y, w);
}
function drawTrishHead(x, y) {
  paper(CI(x, y - 3, 3.4), SKIN, { sh: 0, line: 0.6 }); paper(CI(x - 0.5, y - 6.5, 2.2), '#6a3a2a', { sh: 0, line: 0.5 });
  paper(RR(x - 3.8, y - 6, 7.6, 1.6, 0.6), COL.trish, { sh: 0, line: 0.5 });
}
function bust2(who, x, y, s) { // the new portraits
  cx.save(); cx.translate(x, y); cx.scale(s, s);
  const eyes = (yy, gap) => { cx.fillStyle = INK; for (const ex of [-gap, gap]) { cx.beginPath(); cx.arc(ex, yy, 1.3, 0, 7); cx.fill(); } };
  if (who === 'trish') {
    paper(RR(-17, -4, 34, 18, 9), COL.trish); paper(EL(0, -15, 10.5, 11.5), SKIN);
    for (const [cx0, cy0, r] of [[-11, -10, 4.5], [11, -10, 4.5], [-12, -17, 4.8], [12, -17, 4.8], [-9, -24, 5], [9, -24, 5], [-3, -28, 5.2], [4, -28, 5.2]]) paper(CI(cx0, cy0, r), '#d85828', { sh: 0.6 }); // the curls
    paper(() => { cx.beginPath(); cx.ellipse(0, -20, 11, 6, 0, Math.PI, 0); cx.closePath(); }, '#e86a38', { sh: 0 });
    eyes(-14, 4.5); cx.fillStyle = INK; cx.fillRect(-7, -18.6, 5, 1.2); cx.fillRect(2, -18.6, 5, 1.2); cx.fillRect(-3, -7.5, 6, 1);
  } else if (who === 'kael') {
    paper(RR(-17, -4, 34, 18, 9), '#c9a040'); paper(PL([-17, -2, -24, 14, 24, 14, 17, -2]), '#7a2a3a', { sh: 0.6 });
    paper(EL(0, -15, 10.5, 11.5), SKIN); paper(() => { cx.beginPath(); cx.ellipse(0, -21, 11, 6, 0, Math.PI, 0); cx.closePath(); }, '#3a2a1a', { sh: 0 });
    paper(RR(-8, -16, 16, 4, 2), 'rgba(255,255,255,.4)', { sh: 0, line: 0.8 }); eyes(-14, 4); cx.fillStyle = INK; cx.fillRect(-2.5, -7, 5, 1);
    paper(RR(-14, 3, 10, 6, 1), '#fff', { sh: 0, line: 0.6 }); text('CLERK', -9, 7.6, { size: 3.2, f: FT, al: 'center', c: '#7a2a3a' });
  } else if (who === 'feed') { // the Feed: never blinked, wants your watch time
    paper(RR(-18, -30, 36, 36, 6), '#14101c', { sh: 1.4 }); paper(RR(-15, -27, 30, 30, 4), '#2a1a3a', { sh: 0 });
    paper(CI(0, -12, 9), '#ff2aa8', { sh: 0, line: 0.8 }); paper(CI(0, -12, 4), '#fff1d0', { sh: 0, line: 0 }); paper(CI(0, -12, 1.8), INK, { sh: 0, line: 0 });
    cx.fillStyle = 'rgba(255,255,255,.1)'; for (let i = 0; i < 6; i++) cx.fillRect(-15, -27 + i * 5 + (BF % 5), 30, 1);
  } else if (who === 'reed') { drawReed(0, 14, 1, { kind: 'strider', ph: T * 0.1 }); }
  else if (who === 'todd') { // the Dome Guard: a uniform, a peaked cap, a badge, and eleven years of nobody
    paper(RR(-17, -4, 34, 18, 9), COL.todd); paper(RR(-3, -2, 6, 7, 1), '#ffd23a', { sh: 0.6, line: 0.6 });
    paper(EL(0, -15, 10.5, 11.5), SKIN); paper(() => { cx.beginPath(); cx.ellipse(0, -19, 12.5, 10, 0, Math.PI, 0); cx.closePath(); }, '#486830', { sh: 1 }); paper(RR(-13.5, -20.5, 27, 3, 1.5), '#36521f', { sh: 0.6 }); paper(CI(0, -24, 2), '#ffd23a', { sh: 0, line: 0.5 });
    eyes(-14, 4); cx.fillStyle = INK; cx.fillRect(-7, -17.6, 5, 1); cx.fillRect(2, -17.6, 5, 1); cx.fillRect(-4, -7.5, 8, 1.2);
    paper(RR(-8, -11, 16, 2.4, 1), '#8a6a4a', { sh: 0, line: 0 });
  }
  else bust(who, 0, 0, 1);
  cx.restore();
}
