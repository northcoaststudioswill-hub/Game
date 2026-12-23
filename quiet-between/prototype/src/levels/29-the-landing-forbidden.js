// ================================================================ THE LANDING (forbidden)
// The drowned first colony. Miriam comes down with her. Lindqvist wardens, thicker the closer you get; the colony's own
// machines in the forecourt; the founding Charter in the archive, with the clause the Meridian copy lacks; the truth of
// the Drowning. Miriam dies there.
const LDS = { beats: {}, read: false };
// landing: lifted to game/levels/landing.js (loaded on demand)
// the two of them at the case, and the paper; and then the door, with the light behind it
const ldShot = (k, o = {}) => ({ fn: () => { const t = innerWidth < innerHeight, V = { two: [[-1.35, 1.72, -67.5], [.5, 1.32, -65.1], 44, 62], paper: [[.3, 1.92, -65.55], [.02, .96, -66.42], 44, 58], mir: [[-.05, 1.5, -66.75], [.98, 1.4, -65.3], 36, 46], her: [[.75, 1.5, -66.85], [-.12, 1.5, -65.25], 34, 44], door: [[-1.5, 1.95, -67.4], [.35, 1.35, -58], 50, 66], fall: [[-2.1, .8, -64.5], [.75, .5, -64.5], 50, 64] }[k]; if (LDS.halo) LDS.halo.visible = k === 'door' || k === 'fall'; /* it's a glow on a card: near to, it fogs the lens */ SIDE.frame(V[0], V[1], V[t ? 3 : 2], { cut: true, ...o }); } });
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

