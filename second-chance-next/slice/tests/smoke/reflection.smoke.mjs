/* Dez has no reflection. Every checkpoint, every mirror there is. Nobody mentions it; this does. */
export default async ({ open, ok }) => {
  const p = await open('/?manual&fresh', { w: 480, h: 270 }), r = await p.evaluate(() => { const o = {}; for (const c of SCN.checkpoints()) { SCN.goto(c); o[c] = SCN.check.reflection(); o[c].y = SCN.state().player.y; } return o; });
  for (const c in r) { ok(r[c].ok && (r[c].seen || r[c].y > 1), `${c}: ${r[c].why} ${JSON.stringify(r[c].mirrors || {})}`); }
  /* and the test can catch him: allow it, and it must fail */
  const bad = await p.evaluate(() => { SCN.goto('start'); SCN.game.layers.bit(SCN.game.player.figure.root, 'MAIN'); return SCN.check.reflection(); }); ok(bad.ok === false && bad.leaks > 0, 'the check notices when he is let into the mirror: ' + JSON.stringify(bad));
};
