// ================================================================ THE FLOOR, RECORDED: what the promenade sounds like (#meridian, #medals)
// A street with people in it, a breeze that never changes direction, water along the reservoir, trams going over. No birds:
// "We didn't bring pigeons." The street goes quiet when there's a fight in it, and at night. Names start fl-
if (MF) {
  recordedSfx({ hit: [p => (p > .6 ? 'punch-big' : 'punch'), p => .55 + p * .5], swing: ['swing', 1], whiff: [b => (b ? 'swing-big' : 'swing'), 1], clang: ['clang', .8], ui: ['ui', 1] });
  { const U = ['punch', 'punch-big', 'swing', 'swing-big', 'clang', 'ui', 'roll', 'vault', 'body-fall'], go = () => { if (AC && AU.sfx) REC.loadSfx(n => n.startsWith('fl-') || U.includes(n)); else setTimeout(go, 400); }; go(); }
  let stepN = 0, stepSt = '', tram = 6, kids = 4, calm = 1;
  setTimeout(() => TICKS.push(dt => { if (!AC || !REC.on) return; const p = player, on = G.phase === 'play' && !G.paused ? 1 : 0, st = p.state, fight = G.enc && !G.enc.done, hush = REC.talking ? .55 : 1; calm = damp(calm, fight ? .12 : 1, fight ? 1.6 : .25, dt);
    const n = Math.floor(p.phase / Math.PI); if (n !== stepN) { stepN = n; if (on && p.speed > .8 && ['idle', 'run', 'pant'].includes(st)) REC.sfx('fl-step', clamp(.35 + p.speed * .12, .4, 1.1)); }
    if (st !== stepSt) { if (st === 'dodge') { REC.sfx('roll'); if (Math.random() < .35) REC.effort('move', .6); } else if (st === 'vault') { REC.sfx('vault'); REC.effort('move', .6); } else if (st === 'heavy') REC.effort('heavy'); else if (['jab', 'cross', 'hook', 'bodyhook', 'elbow', 'lowkick', 'headbutt', 'teep', 'roundhouse', 'knee', 'shove', 'throw'].includes(st)) { if (Math.random() < .3) REC.effort('strike', .65); } else if (st === 'hit') REC.effort('hurt'); else if (st === 'ragdoll' || st === 'down') { REC.effort('hurt', 1); REC.sfx('body-fall'); } stepSt = st; }
    const water = MER.res ? clamp(1 - Math.hypot(Math.max(0, 14 - p.x), Math.max(0, p.z - MER.res.z1, MER.res.z0 - p.z)) / 16, 0, 1) : 0, garden = clamp(1 - Math.hypot(p.x + 24, p.z + 150) / 26, 0, 1);
    REC.loop('fl-street', on * .42 * calm * hush * (1 - (MER.lit || 0) * .5) * (1 - garden * .45), 1, .7); REC.loop('fl-water', on * .5 * water * hush, 1, .8); REC.loop('fl-leaves', on * (.12 + .28 * garden) * hush, 1, .8);
    if (on && !G.cut && (tram -= dt) <= 0) { tram = rnd(16, 34); REC.sfx('fl-tram', .5 + .4 * clamp(p.x / 14, 0, 1)); } if (on && !fight && (kids -= dt) <= 0) { kids = rnd(9, 20); const d = Math.hypot(p.x - 4, p.z + 70); if (d < 45) REC.sfx('fl-kids', clamp(1 - d / 45, .1, .8)); } }), 0);
}
