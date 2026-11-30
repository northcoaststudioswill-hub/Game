// ================================================================ MEDALS: the crowd
// Shoppers mill, run when the fighting starts, and come back to watch once it's over. Two kids follow her down the street.
if (MED) {
  MEDS.crowd = []; const cc = [[0x6b4a32, 0x2a2018], [0x3a4a5a, 0x1a2026], [0x5a5a3a, 0x24241a], [0x6a3a3a, 0x2a1a1a], [0x7a6a4a, 0x2a2420], [0x3a5a4a, 0x1a261e], [0x5a3a5a, 0x221a22]];
  const add = (x, z, kid) => { const c = cc[MEDS.crowd.length % cc.length], h = humanoid({ suit: c[0], trim: c[1], visor: 0x2a1c10, kind: 'civ', scale: kid ? .62 : wr(.88, 1.02) }); h.root.position.set(x, 0, z);
    MEDS.crowd.push({ h, x, z, hx: x, hz: z, tx: x, tz: z, yaw: rnd(0, 6), ph: rnd(0, 6), speed: 0, state: kid ? 'follow' : 'mill', kid, wait: rnd(0, 3), slot: MEDS.crowd.length }); };
  for (let i = 0; i < (COARSE ? 8 : 14); i++) add(wr(-8, 8), wr(-240, -60), false);
  add(-2, -2, true); add(2.4, -3, true);
}
function crowdTick(dt) {
  if (!MED || !MEDS.crowd) return;
  const fight = G.enc && G.enc.started && !G.enc.done && enemies.some(e => e.alive), after_ = MEDS.step === 'chase2' || MEDS.step === 'case' || MEDS.step === 'choose';
  for (const c of MEDS.crowd) {
    const pd = Math.hypot(c.x - player.x, c.z - player.z);
    if (fight && pd < 26) c.state = 'flee'; else if (c.state === 'flee' && !fight) c.state = after_ ? 'watch' : c.kid ? 'follow' : 'mill';
    if (c.state === 'follow' && (MEDS.step === 'chase' || after_)) c.state = 'watch';
    if (after_ && c.state === 'mill' && pd < 30) c.state = 'watch'; // the fight's over: everyone near comes to look
    let sp = 0;
    if (c.state === 'mill') { c.wait -= dt; if (c.wait <= 0 && Math.hypot(c.tx - c.x, c.tz - c.z) < .4) { c.tx = clamp(c.hx + wr(-6, 6), -9, 9); c.tz = c.hz + wr(-10, 10); c.wait = wr(1, 4); } sp = 1.1; }
    if (c.state === 'follow') { const a = player.yaw + Math.PI + (c.slot % 2 ? .5 : -.5); c.tx = player.x + Math.sin(a) * 3.4; c.tz = player.z + Math.cos(a) * 3.4; sp = clamp(Math.hypot(c.tx - c.x, c.tz - c.z) * 1.5, 0, 4.6); }
    if (c.state === 'flee') { const ax = c.x - player.x, az = c.z - player.z, l = Math.hypot(ax, az) || 1; c.tx = clamp(c.x + ax / l * 8, -9.5, 9.5); c.tz = c.z + az / l * 8; sp = 3.8; }
    if (c.state === 'watch') { if (pd > 40) { sp = 0; } else { const a = (c.slot / MEDS.crowd.length) * Math.PI * 1.6 - Math.PI * .8 + player.yaw + Math.PI, r = c.kid ? 3.6 : 6.5 + (c.slot % 3) * .9;
        c.tx = clamp(player.x + Math.sin(a) * r, -9.5, 9.5); c.tz = player.z + Math.cos(a) * r; sp = clamp(Math.hypot(c.tx - c.x, c.tz - c.z) * 1.2, 0, 2.2);
        if (!MEDS.seen.crowd && pd < 10 && MEDS.step === 'chase2') { MEDS.seen.crowd = 1; say(L('SHOPPER', 'It\'s her. It\'s the statue.'), L('SHOPPER', 'The chin\'s better in person.'), 'Everyone\'s a critic. Most of them are holding shopping.'); } } }
    const dx = c.tx - c.x, dz = c.tz - c.z, d = Math.hypot(dx, dz);
    if (d > .3 && sp > 0) { const m = Math.min(d, sp * dt); c.x += dx / d * m; c.z += dz / d * m; c.yaw += angDiff(c.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 7); }
    else if (c.state === 'watch' || c.state === 'follow') c.yaw += angDiff(c.yaw, Math.atan2(player.x - c.x, player.z - c.z)) * Math.min(1, dt * 4);
    c.speed = damp(c.speed, d > .3 ? sp : 0, 6, dt); c.ph += dt * strideRate(c.speed); c.h.root.position.set(c.x, 0, c.z); c.h.root.rotation.y = c.yaw;
    c.h.pose(poseFor({ state: 'idle', t: G.t + c.slot, phase: c.ph, speed: c.speed, guard: c.state === 'flee' }), 8, dt);
    if (c.state === 'watch' && c.speed < .3 && c.kid) { c.h.parts.rArm.rotation.x = -2.4 + Math.sin(G.t * 6 + c.slot) * .3; } // waving at the Commander
  }
}

