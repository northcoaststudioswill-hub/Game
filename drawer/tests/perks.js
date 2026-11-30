// Checks each toy's board perk does what it says, by calling the board code directly.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + path.resolve(__dirname, '../index.html') + '?test&speed=12&toys'); await pg.waitForTimeout(1500);
  const res = await pg.evaluate(async () => {
    const out = {};
    const setup = ids => { SEATS = ids.map(c => ({ dev: null, cpu: true, char: c, look: randomLook() })); newGame(10); };
    const P = i => G.players[i];
    // charger + battery payday
    setup(['charger', 'battery', 'remote', 'seed']);
    let c0 = P(0).coins; await payday(P(0)); out.chargerPayday = P(0).coins - c0 === payAmount(P(0)); out.chargerText = PERKS.charger.desc.includes('every round');
    await payday(P(1)); out.battery = P(1).bonusStep === true;
    // doodle / coin on +/- spaces
    setup(['doodle', 'coin', 'bug', 'moth']);
    const minus = LOOP.findIndex(s => s.type === 'minus'), plus = LOOP.findIndex(s => s.type === 'plus');
    P(0).pos = minus; c0 = P(0).coins; await landOn(P(0)); out.doodle = P(0).coins - c0 === 1;
    P(1).pos = plus; c0 = P(1).coins; await landOn(P(1)); out.coin = P(1).coins - c0 === 4;
    // bug ignores the slam, moth needs fewer fans
    const bp = P(2).pos = 10, mp = P(3).pos = 10; await EVENTS.slam(); out.bug = P(2).pos === 10 && P(3).pos === 8;
    out.moth = goal(P(3)) === goal(P(2)) - 1;
    // seed fan booth
    setup(['seed', 'receipt', 'clip', 'earbud']);
    P(0).coins = 6; let f0 = P(0).fans; await fanBooth(P(0)); out.seed = P(0).fans - f0 === 2;
    // receipt coupon: 5 coins buys a 7-coin heist? (heist 7 - 2 = 5)
    P(1).coins = 6; G.players[2].fans = 5; await trickShop(P(1)); out.receipt = P(1).tricks.length === 1 && P(1).coins === 0;
    // clip crew at 6
    P(2).coins = 6; await lostAndFound(P(2)); out.clip = P(2).crew.length === 1 && P(2).coins === 1;
    // earbud earns on any duel (CPU duel runs a minigame quickly in test mode)
    const oc = window.choose; window.choose = async () => 2; const e0 = P(3).coins; window.runMinigame = async (id, seats) => ({ [seats[0]]: 0, [seats[1]]: 1 }); await duel(P(0), P(1), 'test'); out.earbud = P(3).coins - e0 === 2; window.choose = oc;
    // remote rewind
    setup(['remote', 'crayon', 'charger', 'seed']);
    P(0).hand = [false, false, false, false, false, true]; P(0).rewound = false; await takeTurn(P(0)); out.remote = P(0).rewound === true && P(0).hand[5] === true;
    // doodle shrugs off hazards
    setup(['doodle', 'seed', 'bug', 'moth']); P(0).pos = 39; P(0).coins = 10; await landOn(P(0)); out.doodleHazard = P(0).coins === 11;
    // crayon picks from two (no error)
    await junkPile(P(1)); out.crayon = true;
    return out;
  });
  console.log(JSON.stringify(res), errs.length ? errs : 'no errors');
  await b.close();
})();
