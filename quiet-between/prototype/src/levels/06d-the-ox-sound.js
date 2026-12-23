// ================================================================ THE PATIENT OX, RECORDED SOUND (04b has the player; without the files the synthesized sounds carry on)
// Inside: the ship's drone, the core as you near it, boots on plate. Outside: her own breath and a fan, and everything else through the soles of her feet
if (OX) {
  const USED = ['punch', 'punch-big', 'swing', 'swing-big', 'clang', 'ui', 'roll', 'vault', 'body-fall', 'gun'], out = () => (G.onHull ? .45 : 1); // no air out there: a blow only arrives through the suit
  recordedSfx({ hit: [p => (p > .6 ? 'punch-big' : 'punch'), p => (.55 + p * .5) * out()], swing: ['swing', () => out()], whiff: [b => (b ? 'swing-big' : 'swing'), () => out()], clang: ['clang', () => .8 * out()], ui: ['ui', 1], door: ['ox-door', () => out()] });
  { const go = () => { if (AC && AU.sfx) REC.loadSfx(n => n.startsWith('ox-') || USED.includes(n)); else setTimeout(go, 400); }; go(); }
  const was = {}; let stepN = 0, stepSt = '', groan = 14, chain = 6;
  const loop = REC.loop;
  const once = (id, on, n, v = 1) => { if (on && !was[id]) REC.sfx(n, v); was[id] = on; }; // plays as something becomes true
  setTimeout(() => TICKS.push(dt => { if (!AC || !REC.on) return; const p = player, on = (G.phase === 'play' && !G.paused) ? 1 : 0, st = p.state, hull = !!G.onHull;
    const n = Math.floor(p.phase / Math.PI); if (n !== stepN) { stepN = n; if (on && !G.cut && p.speed > .8 && ['idle', 'run', 'pant'].includes(st)) REC.sfx(hull || G.zeroG ? 'ox-mag' : 'ox-step', clamp(.35 + p.speed * .12, .4, 1.1)); }
    if (st !== stepSt) { if (st === 'dodge') { REC.sfx('roll', out()); if (Math.random() < .35) REC.effort('move', .6); } else if (st === 'vault') { REC.sfx('vault', out()); REC.effort('move', .6); } else if (st === 'heavy') REC.effort('heavy'); else if (['jab', 'cross', 'hook', 'bodyhook', 'elbow', 'lowkick', 'headbutt', 'teep', 'roundhouse', 'knee', 'shove', 'throw'].includes(st)) { if (Math.random() < .3) REC.effort('strike', .65); } else if (st === 'hit') REC.effort('hurt'); else if (st === 'ragdoll' || st === 'down') { REC.effort('hurt', 1); REC.sfx('body-fall', out()); } stepSt = st; }
    const core = hull ? 0 : clamp(1 - Math.hypot(p.x, p.z + 53) / 15, 0, 1), W = G.weld, weld = W && W.on && W.p < 1 && !hull ? clamp(1 - Math.hypot(p.x, p.z + 23.7) / 16, 0, 1) : 0;
    loop('ox-hum', on * (hull ? .06 : G.zeroG ? .02 : .3) * (REC.talking ? .7 : 1), G.burn ? 1.15 : 1); loop('ox-engine', on * (G.zeroG ? 0 : core * core * (G.burn ? 1.1 : .55)), G.burn ? 1.3 : 1, .2); loop('ox-breath', on * (hull ? .38 : 0) * (REC.talking ? .3 : 1), p.hp < 40 ? 1.12 : 1); loop('ox-weld', on * weld * .4, 1, .15); loop('ox-alarm', on * (G.enc && G.enc.id === 'engine' && !G.enc.done && !G.zeroG && !hull ? .13 : 0), 1, .5);
    once('lock', doors.lock.open, 'ox-lock', .8); once('cut', !!G.zeroG, 'ox-cut'); once('burn', !!G.burn, 'ox-burn'); once('dish', !!(G.flyby && G.flyby.shattered), 'ox-dish');
    for (const b of HULL.bits) if (b.m && !b.rang) { b.rang = true; REC.sfx('ox-drift', .7); }
    if (!on || hull) return; if ((groan -= dt) <= 0) { groan = rnd(16, 34); if (!G.enc || G.enc.done) REC.sfx('ox-groan', rnd(.6, 1)); } if ((chain -= dt) <= 0) { chain = rnd(7, 15); const k = roomKey(p.x, p.z); if (k === 'hold1' || k === 'hold2') REC.sfx('ox-chain', rnd(.4, .9)); } }), 0);
}
