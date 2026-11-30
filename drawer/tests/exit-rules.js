// Checks the v1.9 exit rules: a turn that starts on a gate with the fans heads out; the third gate; Call the Hand; overtime lift; side bets.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + path.resolve(__dirname, '../index.html') + '?test&speed=12&toys'); await pg.waitForTimeout(1500);
  const res = await pg.evaluate(async () => {
    const out = {};
    const setup = () => { SEATS = ['seed', 'bug', 'coin', 'clip'].map(c => ({ dev: null, cpu: true, char: c, look: randomLook() })); newGame(10); };
    setup(); let p = G.players[0];
    p.pos = GATES[2]; p.fans = goal(p); p.coins = 0; await gateCheck(p); out.startOnGate = p.wantExit === true;
    await moveSteps(p, 1); out.ashChuteTunnel = p.lane === 'exit' && p.pos === 0;
    setup(); p = G.players[0]; p.pos = 10; p.fans = goal(p); p.coins = 25; await maybeCallHand(p); out.callHand = p.lane === 'exit' && p.coins === 5;
    setup(); p = G.players[0]; p.pos = 30; p.fans = goal(p); G.round = G.turns + 1; window.runMinigame = async (id, seats) => ({ [seats[0]]: 0, [seats[1]]: 1 }); p.coins = 0;
    p.hand = [true, true, true, true, true, true]; await takeTurn(p); out.overtimeLift = p.lane === 'exit' || !!G.winner;
    setup(); const [a, c, w1, w2] = G.players; w1.coins = 10; w2.coins = 10; const win = await duel(a, c, 'test'); out.sideBets = (w1.coins !== 10 || w2.coins !== 10) && !!win;
    setup(); p = G.players[0]; p.pos = GATES[1] - 1; const c0 = p.coins; await moveSteps(p, 1); out.gatePayday = p.coins === c0 + 3;
    return out;
  });
  console.log(JSON.stringify(res), errs.length ? errs : 'no errors');
  await b.close();
})();
