// v0.6: walk into the Lethe, Mags, the photo wall, the safe; walk out to the pier, the fight, the strongbox; the map.
module.exports = async (page, shot) => {
  const ev = (f, a) => page.evaluate(f, a);
  const out = {};
  await ev(() => { SC.manual = true; window.ST = s => { const n = Math.round(s * 60); for (let i = 0; i < n; i++) SC.tick(1 / 60); };
    window.LOAD = (flags, at, yaw) => { localStorage.setItem('second-chance-save-v1', JSON.stringify({ v: 1, cp: 'alley', flags: Object.assign({ intro: 1, path: 'ember', ch_1: 1, call_wake: 1, call_street: 1, tip_scrip: 1, e_alley: 1, clue_otis: 1, clue_casings: 1 }, flags), path: 'ember', rank: 1, echoes: 2, time: 30, scrip: 40, up: {} }));
      if (SC.ui.menuOpen) SC.ui.closeMenu(); SC.story.load(); SC.player.place(at[0], at[1], at[2], yaw); SC.cam.snapBehind(yaw); ST(0.4); };
    window.WALK = (x, z, max) => { const p = SC.player; let n = 0; while (n++ < (max || 900)) { const dx = x - p.pos.x, dz = z - p.pos.z, d = Math.hypot(dx, dz); if (d < 0.4) break;
      const cy = SC.cam.yaw, wx = dx / d, wz = dz / d; SC.input.script = { x: -wx * Math.cos(cy) + wz * Math.sin(cy), y: wx * Math.sin(cy) + wz * Math.cos(cy) }; SC.tick(1 / 60); } SC.input.script = null; return Math.hypot(x - p.pos.x, z - p.pos.z) < 0.8; };
    window.TAPS = () => { let n = 0; while ((SC.ui.blocking() || !SC.player.control) && n++ < 400) { if (SC.ui.menuOpen) break; if (SC.ui.dlg && SC.ui.dlg.choosing) SC.ui.pick(0); else SC.ui.tap(); ST(0.12); } }; });
  // in through Otis's door
  out.lethe = await ev(() => { LOAD({}, [0, 0, 26], -Math.PI / 2); const a = WALK(-1.5, 26), b = WALK(-5.5, 26.0), c = WALK(-10, 26.5);
    const inside = SC.world.inLethe(SC.player.pos.x, SC.player.pos.y, SC.player.pos.z); ST(1); return { door: a && b, deep: c, inside, district: (SC.story.districtAt(SC.player.pos.x, SC.player.pos.y, SC.player.pos.z) || {}).id, music: SC.audio.inside }; });
  await page.waitForTimeout(250); await shot('l01-lethe-bar');
  out.mags = await ev(() => { WALK(-13.4, 23.6); WALK(-13.4, 21.9); SC.input.press('interact'); ST(0.1); const talk = SC.ui.blocking(); TAPS(); return { talk, asked: ['street', 'meridian', 'mercy', 'josie'].filter(k => SC.flags['mq_' + k]) }; });
  await ev(() => { WALK(-13.4, 23.6); WALK(-16.2, 23.4); });
  await page.waitForTimeout(250); await shot('l02-booths-jukebox');
  out.wall = await ev(() => { WALK(-16.3, 25.6); SC.input.press('interact'); ST(0.1); TAPS(); return { clue: !!SC.flags.clue_photowall }; });
  out.back = await ev(() => { const a = WALK(-17, 28.7), b = WALK(-20, 28.7), c = WALK(-22.4, 27.6); ST(0.6); const iou = !!SC.flags.iou_8; WALK(-23.2, 30.7); SC.input.press('interact'); ST(0.1); TAPS();
    return { through: a && b, iou, safe: !!SC.flags.safe, scrip: SC.player.scrip }; });
  await page.waitForTimeout(250); await shot('l03-back-room');
  out.out = await ev(() => { const a = WALK(-19, 28.7), b = WALK(-8, 26), c = WALK(-2.5, 26), d = WALK(0, 24); return { back: a && b && c && d }; });
  // Ferry Street shopfronts
  await ev(() => { LOAD({ e_street: 1, key: 1 }, [12, 0, 10.5], 0.05); ST(0.6); });
  await page.waitForTimeout(250); await shot('l04-shopfronts');
  // the landing and the pier
  out.pier = await ev(() => { LOAD({ e_street: 1, key: 1 }, [38, 0, 12], Math.PI / 2); const a = WALK(45, 12), b = WALK(51, 14.5), c = WALK(53, 12), d = WALK(58.5, 12);
    return { walk: [a, b, c, d], enc: SC.story.enc && SC.story.enc.id }; });
  await page.waitForTimeout(250); await shot('l05-landing');
  out.pierFight = await ev(() => { let n = 0; const p = SC.player, I = SC.input;
    while (SC.story.enc && n++ < 60 * 120) { const E = SC.enemies.filter(e => e.hittable()); if (SC.ui.blocking()) { TAPS(); continue; } if (!E.length) { SC.tick(1 / 60); continue; }
      E.sort((a, b) => Math.hypot(a.pos.x - p.pos.x, a.pos.z - p.pos.z) - Math.hypot(b.pos.x - p.pos.x, b.pos.z - p.pos.z)); const e = E[0], dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z, d = Math.hypot(dx, dz);
      const dz2 = SC.enemies.find(x => x.state === 'dazed'); if (dz2 && Math.hypot(dz2.pos.x - p.pos.x, dz2.pos.z - p.pos.z) < 2.4) { I.press('interact'); SC.tick(1 / 60); continue; }
      if (d < 2.2 + e.r) { I.script = null; if (n % 4 === 0) I.press('attack'); } else { const cy = SC.cam.yaw, wx = dx / d, wz = dz / d; I.script = { x: -wx * Math.cos(cy) + wz * Math.sin(cy), y: wx * Math.sin(cy) + wz * Math.cos(cy) }; }
      SC.tick(1 / 60); p.hp = Math.max(p.hp, 60); }
    I.script = null; ST(1); TAPS(); const done = !!SC.flags.e_pier; WALK(63, 12); WALK(64.2, 9.6); SC.input.press('interact'); ST(0.1); TAPS(); WALK(64.2, 15.8); ST(0.5);
    return { done, secs: (n / 60).toFixed(0), manifest: !!SC.flags.clue_manifest, iou: !!SC.flags.iou_9, x: p.pos.x.toFixed(1) }; });
  // the map
  await ev(() => { SC.ui.pause(); SC.ui.menuFns.m(); });
  await page.waitForTimeout(400); await shot('l06-map');
  console.log(JSON.stringify(out, null, 1));
};
