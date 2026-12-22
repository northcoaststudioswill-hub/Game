// ================================================================ HARBOR, RECORDED: what a drop sounds like, for any site that asks
// harborSound({ rain, wind, metal }) once, from a site's own file. rain and wind are how loud the weather is (0..1), metal(x, z)
// says where the footing is plate. New sounds here start hb-; the rest were made for the cold open. The cold open has its own.
function harborSound(o = {}) {
  const S = HBS, USED = ['punch', 'punch-big', 'swing', 'swing-big', 'clang', 'ui', 'roll', 'vault', 'body-fall', 'thunder', 'gun', 'acid', 'gale', 'storm-bed', 'skiff', 'skiff-lift', 'step-metal', 'wreck-groan', 'ox-breath'];
  recordedSfx({ hit: [p => (p > .6 ? 'punch-big' : 'punch'), p => .55 + p * .5], swing: ['swing', 1], whiff: [b => (b ? 'swing-big' : 'swing'), 1], clang: ['clang', .8], thunder: ['thunder', .7], ui: ['ui', 1] });
  { const go = () => { if (AC && AU.sfx) REC.loadSfx(n => n.startsWith('hb-') || USED.includes(n)); else setTimeout(go, 400); }; go(); }
  let stepN = 0, stepSt = '', acidT = 0, groan = 9, warn = 0, load = 0, banked = 0, filt = S.filter, lifted = false, down = false;
  setTimeout(() => TICKS.push(dt => { if (!AC || !REC.on) return; const p = player, on = G.phase === 'play' && !G.paused ? 1 : 0, st = p.state, hush = REC.talking ? .6 : 1, up = S.liftT || 0, end = clamp(1 - (up - 2) / 3, 0, 1);
    const n = Math.floor(p.phase / Math.PI); if (n !== stepN) { stepN = n; if (on && p.speed > .8 && ['idle', 'run', 'pant'].includes(st)) REC.sfx(o.metal && o.metal(p.x, p.z) ? 'step-metal' : 'hb-step', clamp(.35 + p.speed * .12, .4, 1.1)); }
    if (st !== stepSt) { if (st === 'dodge') { REC.sfx('roll'); if (Math.random() < .35) REC.effort('move', .6); } else if (st === 'vault') { REC.sfx('vault'); REC.effort('move', .6); } else if (st === 'heavy') REC.effort('heavy'); else if (['jab', 'cross', 'knee', 'shove', 'throw'].includes(st)) { if (Math.random() < .3) REC.effort('strike', .65); } else if (st === 'hit') REC.effort('hurt'); else if (st === 'ragdoll' || st === 'down') { REC.effort('hurt', 1); REC.sfx('body-fall'); } stepSt = st; }
    if (on && G.inAcid && (acidT -= dt) <= 0) { acidT = 1.1; REC.sfx('acid'); }
    const under = o.roof && p.z < S.insideZ; if (o.roof) REC.loop(o.roof, on * end * (under ? .6 : 0) * hush, 1, .6); for (const [n_, f, rate] of o.loops || []) if (n_ !== 'skiff') REC.loop(n_, on * end * clamp(f(p), 0, 1) * (under ? .3 : 1) * hush, rate || 1, .5);
    REC.loop('hb-rain', on * end * (S.rainMesh && S.rainMesh.visible ? (o.rain ?? .5) : 0) * hush, 1, .6); REC.loop('storm-bed', on * end * (o.wind ?? .4) * .8, .9, .8); REC.loop('gale', on * end * (o.wind ?? .4) * (.18 + .14 * Math.sin(G.t * .23) * Math.sin(G.t * .61)), .8, .6);
    REC.loop('ox-breath', on * end * (S.done ? 0 : .1 + clamp(.45 - S.filter, 0, .45) * .7) * (REC.talking ? .3 : 1), S.filter < .25 ? 1.2 : 1, .5); // the emptier the filter, the more of her own breath she hears
    const drop = S.dropT !== undefined && !S.landed; const other = (o.loops || []).find(l => l[0] === 'skiff'), oth = other && !drop && up <= .8 ? other[1](p) : 0; REC.loop('skiff', on * (drop ? .8 : up > .8 ? .8 * clamp(1 - (up - 1) / 4, 0, 1) : oth), drop ? 1 : oth ? other[2] : 1.2, .3); if (!lifted && up > .6) lifted = REC.sfx('skiff-lift', .9); if (!down && S.landed) down = REC.sfx('hb-land');
    if (S.load !== load) { if (S.load > load) REC.sfx('hb-take'); load = S.load; } if (S.banked !== banked) { if (S.banked > banked) REC.sfx('hb-bank'); banked = S.banked; } if (S.filter > filt + .1) REC.sfx('hb-filter'); filt = S.filter;
    if (on && !S.done && S.filter < .25 && (warn -= dt) <= 0) { warn = S.filter <= 0 ? 2.5 : 7; REC.sfx('hb-warn', S.filter <= 0 ? .9 : .55); }
    if (on && o.wreck && (groan -= dt) <= 0) { groan = rnd(11, 24); const d = Math.hypot(p.x - o.wreck[0], p.z - o.wreck[1]); if (!G.enc || G.enc.done) REC.sfx('wreck-groan', clamp(1.1 - d / 45, .12, .8)); } }), 0);
}
