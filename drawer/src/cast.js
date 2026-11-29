// ---- the cast: 12 things living in a junk drawer. All drawn in code. ----
// drawChar(id, x, y, scale, opts): origin is the body centre, feet near y=+38.
// opts: look [dx,dy], mood 'happy'|'big'|'sad'|'shock'|'flat'|'ko', walk, cheer, seed, still, noShadow, flip
const CAST = [
  { id: 'battery', name: 'AA Battery' },
  { id: 'charger', name: 'Dead Charger' },
  { id: 'remote', name: 'Old Remote' },
  { id: 'earbud', name: 'Lone Earbud' },
  { id: 'doodle', name: 'Doodle' },
  { id: 'crayon', name: 'Crayon Stub' },
  { id: 'receipt', name: 'Receipt' },
  { id: 'bug', name: 'Bug' },
  { id: 'moth', name: 'Lint Moth' },
  { id: 'seed', name: 'Sprouted Seed' },
  { id: 'coin', name: 'Coin' },
  { id: 'clip', name: 'Paperclip' },
];
const CASTI = Object.fromEntries(CAST.map(c => [c.id, c]));

function face(x, y, s, o, mouthCol = INK) {
  const look = o.look || [0, 0], mood = o.mood || 'happy';
  const ex = 7 * s, er = 5.6 * s;
  const blink = !o.still && ((T * 0.8 + (o.seed || 0) * 1.7) % 3.4) < 0.09;
  for (const sx of [-1, 1]) {
    const cx = x + sx * ex;
    if (mood === 'ko') {
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(cx - er * 0.7, y - er * 0.7); ctx.lineTo(cx + er * 0.7, y + er * 0.7);
      ctx.moveTo(cx + er * 0.7, y - er * 0.7); ctx.lineTo(cx - er * 0.7, y + er * 0.7); ctx.stroke();
      continue;
    }
    if (blink) { ctx.strokeStyle = mouthCol; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - er, y); ctx.lineTo(cx + er, y); ctx.stroke(); continue; }
    ctx.beginPath(); ctx.ellipse(cx, y, er, er * 1.15, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = INK; ctx.stroke();
    const px = cx + look[0] * er * 0.42, py = y + look[1] * er * 0.42 + (mood === 'shock' ? 0 : 0.6);
    const pr = mood === 'shock' ? er * 0.32 : er * 0.52;
    ctx.beginPath(); ctx.arc(px, py, pr, 0, 7); ctx.fillStyle = INK; ctx.fill();
    ctx.beginPath(); ctx.arc(px - pr * 0.35, py - pr * 0.4, pr * 0.3, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
  }
  const my = y + er * 1.95;
  ctx.beginPath(); ctx.lineWidth = 2; ctx.strokeStyle = mouthCol; ctx.lineCap = 'round';
  if (mood === 'happy') { ctx.arc(x, my - 3 * s, 5 * s, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
  else if (mood === 'big') { ctx.arc(x, my - 2.5 * s, 6 * s, 0, Math.PI); ctx.closePath(); ctx.fillStyle = '#8a2c2c'; ctx.fill(); ctx.stroke(); }
  else if (mood === 'sad' || mood === 'ko') { ctx.arc(x, my + 2.5 * s, 4.5 * s, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
  else if (mood === 'shock') { ctx.ellipse(x, my, 3 * s, 4 * s, 0, 0, 7); ctx.fillStyle = '#8a2c2c'; ctx.fill(); ctx.stroke(); }
  else { ctx.moveTo(x - 4 * s, my); ctx.lineTo(x + 4 * s, my); ctx.stroke(); }
}
function legs(y, spread, o) {
  const w = o.walk ? Math.sin(T * 14 + (o.seed || 0)) * 5 : 0;
  ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.beginPath();
  ctx.moveTo(-spread, y); ctx.lineTo(-spread - 1 + w, y + 9);
  ctx.moveTo(spread, y); ctx.lineTo(spread + 1 - w, y + 9); ctx.stroke();
}
function arms(y, half, o) {
  const up = o.cheer ? -16 + Math.sin(T * 14) * 4 : Math.sin(T * 3 + (o.seed || 0)) * 2;
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.beginPath();
  ctx.moveTo(-half, y); ctx.lineTo(-half - 9, y + 7 + up);
  ctx.moveTo(half, y); ctx.lineTo(half + 9, y + 7 + (o.cheer ? up : -up)); ctx.stroke();
}
function outline(lw = 3) { ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); }

const DRAW = {
  battery(o) {
    legs(28, 7, o); arms(4, 15, o);
    rr(-15, -26, 30, 56, 7); ctx.fillStyle = '#262626'; ctx.fill();
    ctx.save(); rr(-15, -26, 30, 56, 7); ctx.clip();
    ctx.fillStyle = '#e0a22e'; ctx.fillRect(-15, -26, 30, 19);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(-11, -26, 5, 56); ctx.restore();
    rr(-15, -26, 30, 56, 7); outline();
    rr(-6, -32, 12, 7, 2); ctx.fillStyle = '#c9c9c9'; ctx.fill(); outline(2.5);
    txt('+', 0, -17, 15, INK);
    face(0, 7, 0.95, o, '#f3e6c8');
  },
  charger(o) {
    const cw = Math.sin(T * 3 + (o.seed || 0)) * 5;
    for (const [lw, col] of [[8, INK], [4.5, '#dcdcd8']]) {
      ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(12, 20);
      ctx.bezierCurveTo(34, 30, 24 + cw, 2, 36, -12); ctx.stroke();
    }
    legs(24, 9, o); arms(4, 19, o);
    ctx.fillStyle = '#9a9a9a'; rr(-11, -36, 5, 13, 1); ctx.fill(); outline(2.5); rr(6, -36, 5, 13, 1); ctx.fill(); outline(2.5);
    rr(-19, -24, 38, 48, 9); ctx.fillStyle = '#f1f1ee'; ctx.fill(); outline();
    ctx.fillStyle = 'rgba(0,0,0,0.08)'; rr(-17, 12, 34, 10, 4); ctx.fill();
    ctx.fillStyle = '#c33'; ctx.beginPath(); ctx.arc(12, -16, 2.6, 0, 7); ctx.fill();
    face(0, -3, 1, o);
  },
  remote(o) {
    legs(30, 7, o); arms(0, 14, o);
    rr(-14, -34, 28, 66, 9); ctx.fillStyle = '#3b3f48'; ctx.fill(); outline();
    ctx.fillStyle = '#d8413a'; ctx.beginPath(); ctx.arc(0, -26, 4, 0, 7); ctx.fill();
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      ctx.fillStyle = (r === 1 && c === 2) ? '#15171b' : '#8f96a3';
      ctx.beginPath(); ctx.arc(-8 + c * 8, 13 + r * 7, 2.6, 0, 7); ctx.fill();
    }
    face(0, -10, 0.85, o, '#e8e8e8');
  },
  earbud(o) {
    legs(30, 5, o);
    rr(-6, -2, 12, 32, 6); ctx.fillStyle = '#f4f4f2'; ctx.fill(); outline();
    ctx.beginPath(); ctx.ellipse(0, -16, 19, 17, 0, 0, 7); ctx.fillStyle = '#f8f8f6'; ctx.fill(); outline();
    ctx.beginPath(); ctx.ellipse(-13, -18, 4.5, 7, 0, 0, 7); ctx.fillStyle = '#8b8f96'; ctx.fill();
    arms(6, 7, o);
    face(3, -16, 0.85, o);
  },
  doodle(o) {
    const P = '#2449b8', w = o.walk ? Math.sin(T * 14 + (o.seed || 0)) * 7 : 0;
    const a = o.cheer ? -18 + Math.sin(T * 14) * 4 : Math.sin(T * 3) * 3;
    ctx.strokeStyle = P; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(0, -6); ctx.lineTo(0, 16); ctx.lineTo(-8 + w, 36); ctx.moveTo(0, 16); ctx.lineTo(8 - w, 36);
    ctx.moveTo(0, 2); ctx.lineTo(-15, 10 + a); ctx.moveTo(0, 2); ctx.lineTo(15, 10 + a); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -19, 14, 0, 7); ctx.fillStyle = '#fdfbf3'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-7, -32); ctx.lineTo(-4, -38); ctx.lineTo(-1, -32); ctx.lineTo(2, -38); ctx.lineTo(5, -32); ctx.stroke();
    const m = o.mood || 'happy';
    ctx.fillStyle = P;
    if (m === 'ko') { ctx.beginPath(); ctx.moveTo(-8, -24); ctx.lineTo(-3, -19); ctx.moveTo(-3, -24); ctx.lineTo(-8, -19); ctx.moveTo(3, -24); ctx.lineTo(8, -19); ctx.moveTo(8, -24); ctx.lineTo(3, -19); ctx.stroke(); }
    else { const lx = (o.look || [0, 0])[0] * 1.5; ctx.beginPath(); ctx.arc(-5 + lx, -21, 2.6, 0, 7); ctx.arc(5 + lx, -21, 2.6, 0, 7); ctx.fill(); }
    ctx.beginPath();
    if (m === 'sad' || m === 'ko') ctx.arc(0, -9, 4, 1.15 * Math.PI, 1.85 * Math.PI);
    else if (m === 'shock' || m === 'big') ctx.ellipse(0, -13, 3, 3.6, 0, 0, 7);
    else ctx.arc(0, -16, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  },
  crayon(o) {
    legs(22, 7, o); arms(4, 13, o);
    ctx.beginPath(); ctx.moveTo(-13, -12); ctx.lineTo(-6, -29); ctx.lineTo(6, -29); ctx.lineTo(13, -12); ctx.closePath();
    ctx.fillStyle = '#f6a35a'; ctx.fill(); outline();
    rr(-13, -14, 26, 38, 4); ctx.fillStyle = '#ee7a24'; ctx.fill(); outline();
    ctx.fillStyle = '#b85816'; ctx.fillRect(-11, -9, 22, 3); ctx.fillRect(-11, 17, 22, 3);
    face(0, 3, 0.85, o);
  },
  receipt(o) {
    legs(32, 6, o); arms(-4, 14, o);
    ctx.beginPath(); ctx.moveTo(-14, -36); ctx.lineTo(14, -36); ctx.lineTo(14, 30);
    for (let i = 0; i < 7; i++) { ctx.lineTo(14 - 4 * i - 2, 34); ctx.lineTo(14 - 4 * (i + 1), 30); }
    ctx.closePath(); ctx.fillStyle = '#fbf6e6'; ctx.fill(); outline();
    ctx.strokeStyle = '#b8b1a0'; ctx.lineWidth = 1.6; ctx.beginPath();
    [16, 10, 14, 8, 12].forEach((w, i) => { ctx.moveTo(-9, -2 + i * 6); ctx.lineTo(-9 + w, -2 + i * 6); });
    ctx.stroke();
    face(0, -21, 0.85, o);
  },
  bug(o) {
    const w = o.walk ? Math.sin(T * 16 + (o.seed || 0)) * 4 : 0;
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath();
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const y = 2 + i * 10; ctx.moveTo(sx * 14, y); ctx.lineTo(sx * 27, y + 6 + (i % 2 ? w : -w)); }
    ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 10, 21, 20, 0, 0, 7); ctx.fillStyle = '#3f7a43'; ctx.fill(); outline();
    ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 29); outline(2.5);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(-9, 5, 4, 8, 0.3, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-5, -24); ctx.lineTo(-12, -37); ctx.moveTo(5, -24); ctx.lineTo(12, -37); outline(2.5);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-12, -37, 2.5, 0, 7); ctx.arc(12, -37, 2.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -14, 13, 0, 7); ctx.fillStyle = '#23412a'; ctx.fill(); outline();
    face(0, -16, 0.8, o, '#d9e8c8');
  },
  moth(o) {
    const fl = Math.sin(T * (o.walk ? 20 : 5) + (o.seed || 0)) * 0.22 + 0.85;
    for (const sx of [-1, 1]) {
      ctx.save(); ctx.scale(sx * fl, 1);
      ctx.beginPath(); ctx.ellipse(17, -8, 15, 19, 0.5, 0, 7); ctx.fillStyle = '#ddd7e4'; ctx.fill(); outline(2.5);
      ctx.beginPath(); ctx.ellipse(15, 12, 10, 11, -0.4, 0, 7); ctx.fillStyle = '#cbc3d6'; ctx.fill(); outline(2.5);
      ctx.beginPath(); ctx.arc(18, -9, 4, 0, 7); ctx.fillStyle = '#a398b3'; ctx.fill();
      ctx.restore();
    }
    legs(25, 5, o);
    ctx.beginPath(); ctx.ellipse(0, 3, 13, 23, 0, 0, 7); ctx.fillStyle = '#aaa3b6'; ctx.fill(); outline();
    ctx.beginPath(); ctx.moveTo(-4, -18); ctx.quadraticCurveTo(-10, -32, -16, -32); ctx.moveTo(4, -18); ctx.quadraticCurveTo(10, -32, 16, -32); outline(2);
    face(0, -6, 0.85, o);
  },
  seed(o) {
    legs(26, 7, o); arms(8, 16, o);
    ctx.strokeStyle = INK; ctx.lineWidth = 6.5; const sw = Math.sin(T * 2 + (o.seed || 0)) * 2;
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(-3, -26, 2 + sw, -34); ctx.stroke();
    ctx.strokeStyle = '#4c9a3c'; ctx.lineWidth = 3.5; ctx.stroke();
    for (const [lx, ly, rot] of [[-7, -35, -0.5], [10, -37, 0.4]]) {
      ctx.beginPath(); ctx.ellipse(lx + sw, ly, 8, 4.2, rot, 0, 7); ctx.fillStyle = '#69c053'; ctx.fill(); outline(2);
    }
    ctx.beginPath(); ctx.ellipse(0, 6, 18, 22, 0, 0, 7); ctx.fillStyle = '#a8743f'; ctx.fill(); outline();
    ctx.beginPath(); ctx.ellipse(-4, 6, 5, 16, 0.15, 0, 7); ctx.fillStyle = 'rgba(255,230,180,0.28)'; ctx.fill();
    face(0, 3, 0.9, o);
  },
  coin(o) {
    legs(22, 8, o); arms(0, 22, o);
    ctx.beginPath(); ctx.ellipse(3, 0, 23, 24, 0, 0, 7); ctx.fillStyle = '#8a4f22'; ctx.fill(); outline();
    ctx.beginPath(); ctx.ellipse(0, 0, 23, 24, 0, 0, 7); ctx.fillStyle = '#c8813f'; ctx.fill(); outline();
    ctx.beginPath(); ctx.ellipse(0, 0, 18, 19, 0, 0, 7); ctx.lineWidth = 2; ctx.strokeStyle = '#9a5a26'; ctx.stroke();
    face(0, -3, 0.9, o);
  },
  clip(o) {
    legs(33, 6, o);
    const path = () => {
      ctx.beginPath(); ctx.moveTo(6, -12); ctx.lineTo(6, 20); ctx.arc(0, 20, 6, 0, Math.PI); ctx.lineTo(-6, -26);
      ctx.arc(2, -26, 8, Math.PI, 0); ctx.lineTo(10, 24); ctx.arc(-1, 24, 11, 0, Math.PI); ctx.lineTo(-12, -6);
    };
    path(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    path(); ctx.lineWidth = 4.5; ctx.strokeStyle = '#c9d0d8'; ctx.stroke();
    arms(2, 13, o);
    face(0, -8, 0.85, o);
  },
};

function drawChar(id, x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  const bob = o.still ? 0 : Math.sin(T * 4 + (o.seed || 0)) * 1.5;
  if (!o.noShadow) { ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(0, 40, 20, 6, 0, 0, 7); ctx.fill(); }
  ctx.translate(0, bob); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  (DRAW[id] || DRAW.coin)(o);
  ctx.restore();
}
