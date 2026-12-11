// in-page autopilot: drives Tender with the same actions a player has
window.BOT = (() => {
  const L = []; let lastObj = '', lastCap = '', lastHint = '', last = { t: 0, x: 0, z: 0 }, stuck = 0, nextAtk = 0, side = 1, deaths = 0, deadSeen = false;
  const log = s => { L.push(`[${(QB.G.t || 0).toFixed(1)}] ${s}`); };
  const $ = id => document.getElementById(id);
  function steer(tx, tz, sprint) { const p = QB.player, dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz) || 1, y = QB.camYaw;
    const fx = -Math.sin(y), fz = -Math.cos(y), rx = Math.cos(y), rz = -Math.sin(y);
    QB.stick.x = (dx * rx + dz * rz) / d; QB.stick.y = (dx * fx + dz * fz) / d; QB.G.sprintHeld = !!sprint; }
  function stop() { QB.stick.x = QB.stick.y = 0; QB.G.sprintHeld = false; }
  function tick() {
    const G = QB.G, p = QB.player;
    const o = ($('obj') || {}).textContent || ''; if (o && o !== lastObj) { lastObj = o; log('OBJECTIVE ' + o); }
    const c = ($('cap') || {}).textContent || ''; if (c && c !== lastCap) { lastCap = c; log('  say: ' + c.slice(0, 110)); }
    const h = ($('hint') || {}).textContent || ''; if (h && h !== lastHint) { lastHint = h; log('  hint: ' + h.slice(0, 90)); }
    if ($('dead') && !$('dead').hidden) { if (!deadSeen) { deadSeen = true; deaths++; log('DOWN (death ' + deaths + ') at ' + p.x.toFixed(1) + ',' + p.z.toFixed(1)); setTimeout(() => { $('retry').click(); deadSeen = false; }, 1500); } return; }
    const ch = $('choice'); if (ch && !ch.hidden) { const opt = ch.querySelector('.opt,button'); if (opt) { log('CHOICE ' + ($('chq') || {}).textContent + ' -> ' + opt.textContent.slice(0, 60)); opt.click(); } return; }
    if ($('onboard')) { $('obGo').click(); log('controls card dismissed'); return; }
    if (G.phase !== 'play' || !G.input || G.cut || G.paused) { stop(); return; }
    if (G.t - last.t > 3) { const m = Math.hypot(p.x - last.x, p.z - last.z); if (m < .5 && Math.abs(QB.stick.y) + Math.abs(QB.stick.x) > .5) { stuck++; side = -side; window.__unstick = G.t + 1.4; log(`  (no progress at ${p.x.toFixed(1)},${p.z.toFixed(1)}) doors ${QB.doors ? Object.entries(QB.doors).map(([k, d]) => k + (d.open ? '+' : '-')).join(' ') : ''} crates near ${(QB.crates || []).filter(c => Math.hypot(c.x - p.x, c.z - p.z) < 2.5).map(c => c.x.toFixed(1) + ',' + c.z.toFixed(1)).join(' ')} enemies ${QB.enemies.filter(e => e.alive).length}`); } else stuck = 0; last = { t: G.t, x: p.x, z: p.z }; }
    const live = QB.enemies.filter(e => e.alive && !e.fled), near = live.map(e => [e, Math.hypot(e.x - p.x, e.z - p.z)]).sort((a, b) => a[1] - b[1])[0];
    if (QB.MISSION === 'ox' && G.enc && G.enc.id === 'engine' && !G.trickUsed && (!near || near[1] > 2)) { const d = Math.hypot(6.2 - p.x, -50.5 - p.z); if (d > 1.2) return steer(6.2, -50.5, true); stop(); QB.press('use'); return; }
    if (QB.MISSION === 'coldopen' || QB.MISSION === 'ff2') { const want = QB.HBS.items.find(i => !i.taken && /filt|core|pod/.test(i.id));
      const thief = live.find(e => e.loot); if (thief) { QB.player.yaw = Math.atan2(thief.x - p.x, thief.z - p.z); if (Math.hypot(thief.x - p.x, thief.z - p.z) > 1.45) return steer(thief.x, thief.z, true); stop(); if (G.t > nextAtk) { QB.press('atk'); nextAtk = G.t + .32; } return; }
      if (want && (!near || near[1] > 4)) { const d = Math.hypot(want.x - p.x, want.z - p.z); if (d > 1) return steer(want.x, want.z, true); stop(); QB.press('use'); QB.G.useHeld = true; setTimeout(() => QB.G.useHeld = false, 700); return; }
      if (!live.length) { if (QB.HBS.items.some(i => i.taken && /core|pod/.test(i.id))) return steer(0, -1.4, true); } }
    // things to use, in story order, when nobody's close
    if (!near || near[1] > 6) { for (const id of ['engineer', 'evalock', 'aftlock']) { const u = QB.USES.find(u => u.id === id); if (!u || (u.can && !u.can())) continue;
        let tx = u.x, tz = u.z; if (id === 'engineer' && p.x > -6.8 && p.x < -3.6 && Math.abs(p.z + 16.4) > .5) { tx = -3; tz = -16.4; } else if (id === 'engineer' && p.x > -6.8) { if (Math.abs(p.z + 16.4) > .3 || p.x > -5) { tx = -5.6; tz = -16.4; } else { tx = -8.5; tz = -16.4; } }
        if (Math.hypot(u.x - p.x, u.z - p.z) > 1.2) return steer(tx, tz, true); stop(); QB.press('use'); return; } }
    if (G.t < (window.__unstick || 0)) return steer(p.x + side * 3, p.z + (near ? Math.sign(near[0].z - p.z) * .5 : .3), false);
    if (near && near[1] < 16) { const [e, d] = near; QB.player.yaw = Math.atan2(e.x - p.x, e.z - p.z);
      if (e.state === 'windup' && d < 2.8 && e.st > (e.T.windup || .4) * .5) { QB.press('dodge'); return; }
      if (d > 1.45) return steer(e.x, e.z, d > 5);
      stop(); if (G.t > nextAtk) { QB.press(e.state === 'stagger' && e.hp > 16 ? 'shove' : 'atk'); nextAtk = G.t + .32; } return; }
    if (QB.MISSION === 'ox') { if (G.t < (window.__unstick || 0)) return steer(p.x + side * 3, p.z + .3, false); if (QB.G.onHull) return steer(44, p.z - 6, true); if (p.x < -6.5) { if (Math.abs(p.z + 16.4) > .3 && p.x < -7.3) return steer(-8.6, -16.4, true); return steer(-5.5, -16.4, true); } const dn = QB.doors && Object.values(QB.doors).find(d => d.open && d.z < p.z && p.z - d.z < 3); return steer(dn ? 0 : p.x * .5, p.z - 6, true); }
    stop();
  }
  let on = true; const loop = () => { if (!on) return; try { tick(); } catch (e) { log('bot error ' + e.message); } requestAnimationFrame(loop); }; loop();
  return { L, stop: () => { on = false; }, deaths: () => deaths };
})();
