const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const pg = await b.newPage();
  await pg.goto('file:///home/user/Game/drawer/index.html?test&toys'); await pg.waitForTimeout(1500);
  const d = await pg.evaluate(() => { buildBoard();
    return {
      loop: LOOP.map(s => ({ i: s.i, x: Math.round(s.x), y: Math.round(s.y), h: +s.h.toFixed(2), type: s.type, name: s.name || null, price: s.price || null, rent: s.rent || null, short: s.short ? { to: s.short.to, cost: s.short.cost, name: s.short.name } : null, hazard: s.hazard || null, gate: isGate(s.i) ? GATE_NAME[s.i] : null })),
      exit: EXIT.map(e => ({ x: Math.round(e.x), y: Math.round(e.y) })), book: BOOK, can: CAN, ash: ASH,
      cast: CAST, traits: TRAITS, attacks: ATTACKS, specials: SPECIALS, perks: PERKS, hidden: HIDDEN, fav: FAV_HANGOUT, catchp: CATCH, win: WINLINE, lose: LOSELINE, taunt: TAUNT, hurt: HURT, dance: DANCE, eyes: EYEPERS,
      minis: Object.fromEntries(Object.entries(MINIS).map(([k, m]) => [k, { name: m.name, kind: m.kind, how: m.how, controls: m.controls, duel: !!m.duel, teams: !!m.teams }])),
      tricks: Object.fromEntries(Object.entries(TRICKS).map(([k, t]) => [k, { name: t.name, price: t.price, short: t.short }])), junk: JUNK.map(j => j[0]),
      tech: TECH, grabstyle: GRABSTYLE, airatk: AIRATK, react: REACT, stance: STANCE, getup: GETUP_LINE, friends: FRIENDS, moods: MOOD_LINES, hangPool: HANG_POOL, rivals: RIVALS, placeFans: PLACE_FANS, placeCoins: PLACE_COINS, callHand: CALL_HAND,
    }; });
  fs.writeFileSync(process.argv[2], JSON.stringify(d)); console.log(Object.keys(d.minis).length, 'minis', d.loop.length, 'spaces'); await b.close(); })();
