// ================================================================ LOWMARKET, RECORDED: the festival, the hour, the breach (#midwatch), and an ordinary day (#lowmarket)
// Everything follows what's happening in MWS, so the level itself doesn't have to know. Names start mw-; steps are the Floor's.
if (MW || LM) {
  recordedSfx({ hit: [p => (p > .6 ? 'punch-big' : 'punch'), p => .55 + p * .5], swing: ['swing', 1], whiff: [b => (b ? 'swing-big' : 'swing'), 1], ui: ['ui', 1], ...(MW ? { clang: ['mw-beam', 1], bell: ['mw-bell', 1, true], door: ['mw-slam', 1, true], thunder: ['mw-breach', 1, true] } : { clang: ['clang', .8] }) });
  { const U = ['punch', 'punch-big', 'swing', 'swing-big', 'clang', 'ui', 'roll', 'vault', 'body-fall', 'fl-step', ...(LM ? ['fl-street', 'mw-fans', 'fl-tram'] : [])], go = () => { if (AC && AU.sfx) REC.loadSfx(n => (MW && n.startsWith('mw-')) || (LM && n.startsWith('lm-')) || U.includes(n)); else setTimeout(go, 400); }; go(); }
  let stepN = 0, stepSt = '', ph = '', held = 0, groaned = 0, tram = 9; const near = (z, r) => clamp(1 - Math.abs(player.z - z) / r, 0, 1);
  setTimeout(() => TICKS.push(dt => { if (!AC || !REC.on) return; const p = player, on = G.phase === 'play' && !G.paused ? 1 : 0, st = p.state, hush = REC.talking ? .5 : 1, S = MWS;
    const n = Math.floor(p.phase / Math.PI); if (n !== stepN) { stepN = n; if (on && p.speed > .8 && ['idle', 'run', 'pant'].includes(st)) REC.sfx('fl-step', clamp(.35 + p.speed * .12, .4, 1.1) * (S.phase === 'silent' ? .8 : 1)); }
    if (st !== stepSt) { if (st === 'dodge') { REC.sfx('roll'); if (Math.random() < .35) REC.effort('move', .6); } else if (st === 'vault') { REC.sfx('vault'); REC.effort('move', .6); } else if (st === 'heavy') REC.effort('heavy'); else if (['jab', 'cross', 'hook', 'bodyhook', 'elbow', 'lowkick', 'headbutt', 'teep', 'roundhouse', 'knee', 'shove', 'throw'].includes(st)) { if (Math.random() < .3) REC.effort('strike', .65); } else if (st === 'hit') REC.effort('hurt'); else if (st === 'ragdoll' || st === 'down') { REC.effort('hurt', 1); REC.sfx('body-fall'); } stepSt = st; }
    if (LM) { REC.loop('fl-street', on * .45 * hush * (1 - near(-42, 14) * .6), 1, .7); REC.loop('mw-fans', on * (.05 + .5 * near(-46, 26)) * hush, 1, .6); if (on && (tram -= dt) <= 0) { tram = rnd(20, 40); REC.sfx('fl-tram', .3); } return; }
    if (S.phase !== ph) { if (S.phase === 'silent') REC.sfx('mw-lantern'); if (S.phase === 'rescue') REC.sfx('mw-screams', .9); ph = S.phase; }
    if (S.beats.groan && !groaned) { groaned = 1; REC.sfx('mw-groan'); }
    const h = S.civs.filter(c => c.state === 'follow').length; if (h > held) REC.sfx('mw-grab'); held = h;
    const f = ph === 'festival', q = ph === 'silent', bad = ph === 'rescue' || ph === 'seal', shut = bad ? clamp(S.sealP, 0, 1) : 0;
    REC.loop('mw-crowd', on * (f ? .5 : 0) * hush * (.45 + .55 * near(-6, 26)), 1, f ? .7 : 1.1); REC.loop('mw-hush', on * (q ? .5 : ph === 'sealed' ? .35 : 0), 1, 1.5);
    REC.loop('mw-gale', on * (bad ? .22 + .55 * near(-38, 30) : 0) * (1 - shut * .75) * hush, .95 + .1 * near(-38, 16), ph === 'sealed' ? .12 : .35); REC.loop('mw-klaxon', on * (bad ? .3 : 0) * hush, 1, .5);
    REC.loop('mw-fans', on * (bad ? .1 : .04 + .45 * near(-46, 22)) * hush, bad ? 1.15 : 1, .6); REC.loop('mw-door', on * (S.sealCut ? .75 : 0) * (REC.talking ? .6 : 1), 1, .15); }), 0);
}
