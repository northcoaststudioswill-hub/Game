// ================================================================ THE LANDING (forbidden)
// The drowned first colony. Miriam comes down with her. Lindqvist wardens, thicker the closer you get; the colony's own
// machines in the forecourt; the founding Charter in the archive, with the clause the Meridian copy lacks; the truth of
// the Drowning. Miriam dies there.
const LDS = { beats: {}, read: false };
// landing: lifted to game/levels/landing.js (loaded on demand)
function ldCharter() {
  LDS.read = true; G.input = false; flushStale(0); queue.length = 0; LDS.caseM.color.setRGB(1.12, .92, .62); LDS.lit = G.t;
  say(L('MIRIAM', 'There. The founding copy. Signed here, at the Landing, the year of the Waking.'),
    L('MIRIAM', 'Read the fourth article. The one Meridian\'s copy doesn\'t have.'),
    '"The descendants of those who kept the watch shall hold an equal share in the founding of Harbor."',
    'An equal share. Every Tender. Every family that turned the sleepers for two hundred years.',
    L('MIRIAM', 'And the station logs from the Drowning. Read the last page.'),
    'When the sea wall went, the Preserved leadership lifted off first and sealed the upper domes behind them, with the Tender work crews still below.',
    'They sealed the doors with people behind them. To save the rest.',
    'Like I did.',
    { fn: () => { LDS.stormed = true; } },
    L('CAPTAIN!', 'That document is property of the Berth Council. Step away from it.'),
    { fn: () => { const m = LDS.miriam; after(() => { const c = LDS.cap; if (c) { fireBolt(c, m.x, 1.3, m.z, true); bolts[bolts.length - 1].target = m; }
      after(() => { m.down = true; m.state = 'down'; rdStart(m.h, 0, 1.2, 2.2, 2); SFX.big(); SFX.loss(); G.musicSilentUntil = G.t + 4; shake(.3);
        say(L('MIRIAM', 'Nine years. ...Worth it. Read it to them, Commander. Read it slowly.'), 'Miriam Achterberg, seventy-four, archivist. She stood her watch.'); G.input = true; }, 300); }, 600); } });
}
// landing: lifted to game/levels/landing.js (loaded on demand)
// landing: lifted to game/levels/landing.js (loaded on demand)

