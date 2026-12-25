// ================================================================ THE LANDING (forbidden)
// The drowned first colony. Miriam comes down with her. Lindqvist wardens, thicker the closer you get; the colony's own
// machines in the forecourt; the founding Charter in the archive, with the clause the Meridian copy lacks; the truth of
// the Drowning. Miriam dies there.
const LDS = { beats: {}, read: false };
// landing: lifted to game/levels/landing.js (loaded on demand)
// the two of them at the case, and the paper; and then the door, with the light behind it
const ldShot = (k, o = {}) => ({ fn: () => { const t = innerWidth < innerHeight, V = { two: [[-1.35, 1.72, -67.5], [.5, 1.32, -65.1], 44, 62], paper: [[.3, 1.92, -65.55], [.02, .96, -66.42], 44, 58], mir: [[-.05, 1.5, -66.75], [.98, 1.4, -65.3], 36, 46], her: [[.75, 1.5, -66.85], [-.12, 1.5, -65.25], 34, 44], door: [[-1.5, 1.95, -67.4], [.35, 1.35, -58], 50, 66], fall: [[-2.1, .8, -64.5], [.75, .5, -64.5], 50, 64] }[k]; if (LDS.halo) LDS.halo.visible = k === 'door' || k === 'fall'; /* it's a glow on a card: near to, it fogs the lens */ SIDE.frame(V[0], V[1], V[t ? 3 : 2], { cut: true, ...o }); } });
// the Charter itself, on a sheet w by h. The words are the ones that get read out in the end (game/levels/reckoning.js, CL): change them in both. Signed in the rain, so the names have run
const CHARTER = ['We who slept, to those who kept us.', 'You stood your watch for two hundred and fourteen years, and there was nobody awake to thank you.', 'You asked for nothing. It is written down here, so that no one can say so afterwards and mean it kindly.', 'The descendants of those who kept the watch shall hold an equal share in the founding of Harbor.', 'No seat at this table is handed down. It is kept warm, until everybody it belongs to has come to sit.', 'Signed, all of us, on the ground, in the rain.'];
function charterTex(W, H) { const R = mulberry(318), r = (a, b) => a + R() * (b - a); return canvasTex(W, H, (g, w, h) => { const u = Math.sqrt(w * h) / 810, ink = '#33261a', m = w * .085; g.fillStyle = '#e8dcb8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 130; i++) { g.fillStyle = `rgba(130,96,48,${r(.02, .075)})`; g.beginPath(); g.ellipse(r(0, w), r(0, h), r(6, 80) * u, r(6, 60) * u, r(0, 3), 0, 7); g.fill(); } for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(110,84,50,${r(.03, .12)})`; g.lineWidth = .7; const x = r(0, w), y = r(0, h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + r(-16, 16), y + r(-5, 5)); g.stroke(); }
  for (const v of [1 / 3, 2 / 3]) { const q = g.createLinearGradient(w * v - 9 * u, 0, w * v + 9 * u, 0); q.addColorStop(0, 'rgba(90,64,34,0)'); q.addColorStop(.5, 'rgba(90,64,34,.22)'); q.addColorStop(.56, 'rgba(255,248,224,.35)'); q.addColorStop(1, 'rgba(255,248,224,0)'); g.fillStyle = q; g.fillRect(w * v - 9 * u, 0, 18 * u, h); } // folded in three, once
  { const q = g.createRadialGradient(w / 2, h / 2, h * .3, w / 2, h / 2, Math.hypot(w, h) * .56); q.addColorStop(0, 'rgba(120,84,40,0)'); q.addColorStop(1, 'rgba(96,62,26,.42)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `700 ${46 * u}px Georgia, serif`; g.fillText('C H A R T E R', w / 2, 74 * u); g.fillRect(w / 2 - 150 * u, 90 * u, 300 * u, 2.4 * u); g.fillRect(w / 2 - 96 * u, 96 * u, 192 * u, 1.2 * u);
  let px = 27 * u, L; const wrap = () => { L = []; CHARTER.forEach((t, i) => { g.font = `${i === 3 ? '700 ' : 'italic '}${px}px Georgia, serif`; let s = ''; for (const q of t.split(' ')) { if (g.measureText(s + q).width > w - m * 2) { L.push([s, i]); s = ''; } s += q + ' '; } L.push([s, i], null); }); return L.reduce((a, q) => a + (q ? 1.24 : .5), 0) * px; }; const room = h * .74 - 118 * u; while (wrap() > room && px > 8) px *= .96;
  let y = 118 * u + px; for (const q of L) { if (!q) { y += px * .5; continue; } g.font = `${q[1] === 3 ? '700 ' : 'italic '}${px}px Georgia, serif`; g.fillStyle = ink; g.globalAlpha = r(.84, 1); g.fillText(q[0].trim(), w / 2 + r(-1.5, 1.5) * u, y + r(-1, 1) * u); y += px * 1.24; } g.globalAlpha = 1;
  // everybody's hand, three rows of them, and the seal
  const y0 = h * .79, dy = h * .066; for (let j = 0; j < 3; j++) for (let x = m; x < w - m * (j ? 1 : 1) - 60 * u && !(x > w - m - 170 * u); ) { const l = r(58, 112) * u, yy = y0 + j * dy + r(-5, 5) * u; g.strokeStyle = r(0, 1) < .3 ? '#2a3550' : ink; g.lineWidth = r(1.2, 2.6) * u; g.beginPath(); g.moveTo(x, yy); let a = x; while (a < x + l) { const s = r(7, 14) * u, k = r(4, 15) * u * (a === x ? 1.6 : 1); g.bezierCurveTo(a + s * .2, yy - k * 1.6, a + s * .9, yy - k, a + s * .6, yy + r(-1, 3) * u); a += s; } if (r(0, 1) < .5) g.quadraticCurveTo(a, yy + 12 * u, x + l * .2, yy + 9 * u); g.stroke(); x += l + r(16, 30) * u; }
  for (let i = 0; i < 26; i++) { const x = r(m, w - m), yy = r(h * .7, h * .97), q = r(8, 26) * u, G = g.createRadialGradient(x, yy, 0, x, yy, q); G.addColorStop(0, 'rgba(232,220,184,.75)'); G.addColorStop(.7, 'rgba(72,58,48,.16)'); G.addColorStop(.86, 'rgba(60,46,36,.24)'); G.addColorStop(1, 'rgba(60,46,36,0)'); g.fillStyle = G; g.beginPath(); g.arc(x, yy, q, 0, 7); g.fill(); }
  const sx = w - m - 62 * u, sy = h * .86, S = 46 * u; g.fillStyle = '#7c2418'; g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 6.2832; g.lineTo(sx + Math.cos(a) * S * (1 + .07 * Math.sin(i * 2.4)), sy + Math.sin(a) * S * (1 + .07 * Math.cos(i * 3.1))); } g.fill(); g.strokeStyle = '#a8402c'; g.lineWidth = 3 * u; g.beginPath(); g.arc(sx, sy, S * .72, 0, 7); g.stroke(); for (let i = 0; i < 6; i++) { g.fillStyle = '#5c1810'; g.fillRect(sx + (i - 3) * S * .2 + S * .02, sy - S * .16, S * .16, S * .32); } // six hulls, in wax
}, false); }
function ldCharter() {
  { const m = LDS.miriam; player.x = -.15; player.z = -65.25; player.yaw = Math.PI; player.vx = player.vz = 0; if (m && !m.down) { m.script = true; m.x = .98; m.z = -65.3; m.yaw = Math.PI + .35; } } ldShot('two').fn();
  LDS.read = true; G.input = false; flushStale(0); queue.length = 0; LDS.caseM.color.setRGB(1.12, .92, .62); LDS.lit = G.t;
  say(L('MIRIAM', 'There. The founding copy. Signed here, at the Landing, the year of the Waking.'),
    ldShot('mir'), L('MIRIAM', 'Read the fourth article. The one Meridian\'s copy doesn\'t have.'),
    ldShot('paper'), '"The descendants of those who kept the watch shall hold an equal share in the founding of Harbor."',
    ldShot('her'), 'An equal share. Every Tender. Every family that turned the sleepers for two hundred years.',
    ldShot('mir'), L('MIRIAM', 'And the station logs from the Drowning. Read the last page.'),
    ldShot('paper'), 'When the sea wall went, the Preserved leadership lifted off first and sealed the upper domes behind them, with the Tender work crews still below.',
    ldShot('two'), 'They sealed the doors with people behind them. To save the rest.',
    ldShot('her'), 'Like I did.',
    { fn: () => { LDS.stormed = true; } }, ldShot('door'),
    L('CAPTAIN!', 'That document is property of the Berth Council. Step away from it.'),
    { fn: () => { const m = LDS.miriam; after(() => { const c = LDS.cap; if (c) { fireBolt(c, m.x, 1.3, m.z, true); bolts[bolts.length - 1].target = m; }
      after(() => { m.down = true; m.state = 'down'; rdStart(m.h, 0, 1.2, 2.2, 2); SFX.big(); SFX.loss(); ldShot('fall').fn(); after(() => { SIDE.stop(); LDS.halo.visible = true; G.input = true; }, 1700); G.musicSilentUntil = G.t + 4; shake(.3);
        say(L('MIRIAM', 'Nine years. ...Worth it. Read it to them, Commander. Read it slowly.'), 'Miriam Achterberg, seventy-four, archivist. She stood her watch.'); }, 300); }, 600); } });
}
// landing: lifted to game/levels/landing.js (loaded on demand)
// landing: lifted to game/levels/landing.js (loaded on demand)

