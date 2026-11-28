// v0.5: grab and throw, Tally's questions, the woman in red, Voss's lines.
module.exports = async (page, shot) => {
  const ev = (f, a) => page.evaluate(f, a);
  const out = {};
  await ev(() => { SC.manual = true; window.ST = s => { const n = Math.round(s * 60); for (let i = 0; i < n; i++) SC.tick(1 / 60); };
    window.LOAD = (flags, at, yaw, cp) => { localStorage.setItem('second-chance-save-v1', JSON.stringify({ v: 1, cp: cp || 'yard', flags: Object.assign({ intro: 1, path: 'ember', ch_1: 1, ch_2: 1, call_wake: 1, call_street: 1, tip_scrip: 1, e_alley: 1, e_street: 1, key: 1, gate: 1 }, flags), path: 'ember', rank: 1, echoes: 2, time: 0, scrip: 40, up: {} }));
      if (SC.ui.menuOpen) SC.ui.closeMenu(); SC.story.load(); SC.player.place(at[0], at[1], at[2], yaw); SC.cam.snapBehind(yaw); ST(0.4); };
    window.TAPS = pick => { let n = 0; while ((SC.ui.blocking() || !SC.player.control) && n++ < 500) { if (SC.ui.menuOpen) break; if (SC.ui.dlg && SC.ui.dlg.choosing) SC.ui.pick(pick ? pick() : 0); else SC.ui.tap(); ST(0.12); } }; });
  // throw a downed Hollow into a standing one
  out.throwHit = await ev(() => { LOAD({ e_yard: 1, seen_red: 1 }, [18, 0, -4], Math.PI);
    const a = SC.spawnEnemy('hollow', 18, 0, -5.4, null), b = SC.spawnEnemy('hollow', 18, 0, -9.5, null); a.cool = b.cool = 99; ST(1); a.pos.set(18, 0, -5.4); b.pos.set(18, 0, -9.5);
    a.hit(5, 0, -1, { heavy: true }); ST(0.5); SC.player.place(a.pos.x, 0, a.pos.z + 1.3, Math.PI); const canGrab = SC.player.grabbable() === a; SC.input.press('interact'); ST(0.5); const held = a.state; b.pos.set(a.pos.x, 0, a.pos.z - 4.5);
    SC.player.yaw = Math.PI; SC.input.press('attack'); ST(0.5);
    return { canGrab, held, bState: b.state, bHp: b.hp, aHp: a.hp, throws: SC.player.stats.throws };
  });
  await page.waitForTimeout(250); await shot('z01-throw');
  // throw one at a drum
  out.throwDrum = await ev(() => { LOAD({ e_yard: 1, seen_red: 1 }, [17, 0, -8.2], Math.PI);
    const a = SC.spawnEnemy('hollow', 17, 0, -9.6, null); a.cool = 99; ST(1); a.pos.set(17, 0, -9.6); const dr = SC.world.barrels.find(x => Math.abs(x.x - 17) < 0.1 && Math.abs(x.z + 12.5) < 0.1);
    a.hit(5, 0, 1, { heavy: true }); ST(0.6); SC.player.place(a.pos.x, 0, a.pos.z + 1.2, Math.PI); ST(0.05); SC.input.press('interact'); ST(0.45); SC.player.yaw = Math.PI; SC.input.press('attack'); ST(1.0);
    return { drumGone: !dr.alive, state: SC.player.state };
  });
  // the woman in red: away from her, she stays; look at her and she goes
  out.red = await ev(() => { LOAD({ e_yard: 1 }, [19, 0, -9], -1.2); ST(0.5); const before = SC.story.red.group.visible && !SC.flags.seen_red;
    let n = 0; while (!SC.flags.seen_red && n++ < 300) SC.tick(1 / 60); ST(1.1);
    return { before, seen: !!SC.flags.seen_red, secs: (n / 60).toFixed(2), clue: !!SC.flags.clue_red, cine: SC.cam.mode };
  });
  await page.waitForTimeout(250); await shot('z02-red');
  // Tally: every question
  out.tally = await ev(() => { LOAD({ e_yard: 1, seen_red: 1, breaker: 1, e_wh: 1, clue_ledger: 1, ledger: 1, clue_warning: 1, hatch: 1 }, [-6, 8.4, -12.6], 0, 'roof');
    SC.input.press('interact'); ST(0.1); const ask = !!SC.ui.menuFns.a; SC.ui.menuFns.a(); ST(0.1); const asked = [];
    TAPS(() => { const ch = SC.ui.dlg.lines[SC.ui.dlg.i].choices; const k = ch.length > 1 ? 0 : 0; asked.push(ch[k].label); return k; });
    const back = SC.ui.menuOpen; if (back) SC.ui.menuFns.x(); ST(0.2);
    return { ask, asked, josie: !!SC.flags.tally_josie, all: ['who', 'josie', 'why', 'trust'].every(k => SC.flags['tq_' + k]), backToLedger: back };
  });
  // Voss's first line
  out.voss = await ev(() => { LOAD({ e_yard: 1, seen_red: 1, breaker: 1, e_wh: 1, ledger: 1, hatch: 1, e_roof: 1, bossIntro: 1 }, [8, 11, -34], Math.PI / 2, 'roof');
    SC.player.place(8, 11, -34, Math.PI / 2); ST(1.2); let n = 0; while (SC.ui.blocking() && n++ < 50) { SC.ui.tap(); ST(0.2); } ST(1.2); ST(2.3);
    return { bark: document.getElementById('bark').textContent, foe: document.getElementById('bark').classList.contains('foe') };
  });
  await page.waitForTimeout(250); await shot('z03-voss');
  console.log(JSON.stringify(out, null, 1));
};
