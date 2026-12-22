/** The city on paper, with what has stopped shaded in, and a dotted line where it will be in ten days. */
const HX = [-128, 128], HZ = [-104, 104];
export function drawMap(c, still) {
  const w = 512, h = Math.round(w * (HZ[1] - HZ[0]) / (HX[1] - HX[0])); c.width = w; c.height = h; const g = c.getContext('2d'), k = w / (HX[1] - HX[0]), X = (x) => (x - HX[0]) * k, Z = (z) => (z - HZ[0]) * k;
  g.fillStyle = '#ecdcb4'; g.fillRect(0, 0, w, h);
  const W = still.G.world, ink = '#5a4632';
  g.fillStyle = '#d9c08a'; for (const s of W.solids) { g.save(); g.translate(X(s.x), Z(s.z)); g.rotate(-Math.atan2(s.s, s.c)); g.fillRect(-s.hw * k, -s.depth * k, s.hw * 2 * k, s.depth * k); g.restore(); }
  for (const s of W.quarter.solids) { g.save(); g.translate(X(s.x), Z(s.z)); g.rotate(-Math.atan2(s.s || 0, s.c ?? 1)); g.fillRect(-(s.hw || 2) * k, -(s.depth || 4) * k, (s.hw || 2) * 2 * k, (s.depth || 4) * k); g.restore(); }
  g.fillStyle = '#9db3b0'; g.fillRect(X(-55.6), 0, 8.3 * k, h); g.fillRect(X(-86), Z(1), 16 * k, 15 * k);
  g.strokeStyle = '#f7ecd0'; g.lineWidth = 5.6 * k; for (const [x, z] of [[46, 0], [-46, 0], [0, 46], [0, -46]]) { g.beginPath(); g.moveTo(X(0), Z(0)); g.lineTo(X(x), Z(z)); g.stroke(); } g.fillStyle = '#f7ecd0'; g.beginPath(); g.arc(X(0), Z(0), 18 * k, 0, 7); g.fill();
  g.strokeStyle = ink; g.globalAlpha = 0.5; g.lineWidth = 1; g.beginPath(); g.arc(X(0), Z(0), 18 * k, 0, 7); g.stroke(); g.globalAlpha = 1; g.fillStyle = '#c8892e'; g.beginPath(); g.arc(X(0), Z(0), 3.4 * k, 0, 7); g.fill();
  // what is still, and where it will be
  const e = still.true, e2 = still.edge(Math.max(0, still.R - 0.1)), img = g.getImageData(0, 0, w, h), D = img.data;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const m = still.field.metres(HX[0] + i / k, HZ[0] + j / k), q = (j * w + i) * 4;
    if (m > e) { const l = (D[q] + D[q + 1] + D[q + 2]) / 3, v = 128 + l * 0.17 + ((i + j) % 6 < 1 ? -16 : 0); D[q] = v; D[q + 1] = v + 1; D[q + 2] = v + 5; if (m < e + 0.9) D[q] = D[q + 1] = D[q + 2] = 86; }
    else if (Math.abs(m - e2) < 0.55 && ((i >> 2) + (j >> 2)) % 2) { D[q] = 120; D[q + 1] = 110; D[q + 2] = 105; }
  }
  g.putImageData(img, 0, 0);
  const n = still.next(); g.font = 'italic 600 15px Georgia, serif'; g.textAlign = 'center'; const mark = (p, t) => { g.fillStyle = '#f6ead0d8'; const tw = g.measureText(t).width; const x = Math.max(tw / 2 + 6, Math.min(w - tw / 2 - 6, X(p.x))), y = Math.max(18, Z(p.z) - 9); g.fillRect(x - tw / 2 - 4, y - 13, tw + 8, 18); g.fillStyle = '#3a2a20'; g.fillText(t, x, y); g.beginPath(); g.arc(X(p.x), Z(p.z), 3.5, 0, 7); g.fill(); };
  if (n) mark(n.pos, n.days <= 1 ? 'tomorrow' : `${n.days} days`);
  for (const q of still.people.S.caught) { g.strokeStyle = '#a8321f'; g.lineWidth = 2.5; g.beginPath(); g.arc(X(q.x), Z(q.z), 6, 0, 7); g.stroke(); }
}
