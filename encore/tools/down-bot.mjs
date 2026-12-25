// The bot that carries the cup home past the dragon, for any test. (Juno)
// import { walkDown } from './down-bot.mjs'; const r = await walkDown(g, { style: 'careful', seed: 1, max: 260, log: true })
// Call it when the phase is 'down' and the bull holds the cup, on any floor. Styles: careful, slow, careless, hopper.
export async function walkDown(g, { style = 'careful', seed = 1, max = 260, log = false } = {}) {
  await g.eval(([style, seed]) => {
    const V = G.THREE.Vector3, P = G.player, D = G.foes.dragon; let r = +seed * 7919 + 1; const rnd = () => ((r = (r * 1664525 + 1013904223) >>> 0) / 4294967296);
    const B = window.B = { log: [], hurts: 0, dragon: 0, cracks: 0, breaks: 0, why: {}, step: 0, fin: false, t: 0 }, say = s => B.log.push(B.t.toFixed(1) + ' ' + s); G.events.on('player:hurt', e => { B.hurts++; say('hurt hp ' + e.health); }); G.events.on('cup:crack', e => { B.cracks++; B.why[e.why] = (B.why[e.why] || 0) + 1; say('crack ' + e.why); }); G.events.on('cup:break', () => { B.breaks++; say('BREAK'); }); G.events.on('dragon', e => say('dragon ' + e.step + (e.by || '') + ' f' + e.floor)); G.events.on('floor', e => say('floor ' + e.floor)); G.events.on('ending', () => { B.fin = true; }); G.events.on('player:death', e => say('death ' + e.reason)); G.events.on('winch', e => say('winch ' + e.kind));
    const f0 = Math.max(0, Math.min(4, Math.floor((P.pos.y + 2) / 11)));
    // plan per floor: [x, z, opts]; lure = make noise there, pull = go to the winch and wait for the chewing
    const PLAN = { 4: [[-6, -24.4], [-13.5, -22.5], [-14, -18, 'stage'], [7, -18]], 3: [[16, -17], [25, -10], [23, 0, 'lure'], [16.6, 3, 'pull'], [25, 8], [23, 16], [14, 18, 'pass'], [-7, 18]], 2: [[-16, 17], [-23, 13], [-21, 7.4, 'drum0'], [-19, -9, 'hush'], [-20, -15, 'hush'], [-14, -18, 'pass'], [7, -18]], 1: [[16, -17], [24, -11], [24, 0, 'lure'], [20.4, -3.4, 'pull'], [25, 9], [23, 16], [14, 18, 'pass'], [-7, 18]], 0: [[-12, 13], [-9, 7], [0, 0, 'lure'], [-10, 8.9, 'pull'], [-8, 15], [0, 22], [0, 36]] };
    let fl = f0, i = 0, tap = 0, wait = 0, stuck = 0, back = 0, side = 1, last = new V(), tries = 0; const slow = style === 'slow';
    B.at = () => fl + ':' + i + (PLAN[fl][i]?.[2] || '') + ' w' + wait; window.tick = () => {
      B.t += 1 / 60; const o = { world: { x: 0, z: 0 } }; if (G.game.state !== 'playing') return o; const here = Math.max(0, Math.min(4, Math.floor((P.pos.y + 2) / 11))); if (here !== fl && P.grounded) { fl = here; i = 0; tries = 0; } let s = PLAN[fl][i]; if (!s) return o; const mode = s[2], dx = s[0] - P.pos.x, dz = s[1] - P.pos.z, d = Math.hypot(dx, dz) || .01; let k = 1, tx = dx / d, tz = dz / d;
      if (tap > 0) { tap--; o.charge = tap % 14 > 9; return o; }
      const T = D.traps.find(q => q.floor === fl);
      if (style === 'careless') { o.charge = d > 5; if (d < 3.4) i++; }
      else {
        if (mode === 'lure' && ['tell', 'strike'].includes(D.state) && T && (T.zone ? Math.hypot(D.aim.x - T.zone[0], D.aim.z - T.zone[1]) < T.r : Math.abs(D.aim.x - T.x) < 2)) { i++; wait = 0; return o; }
        const danger = ['tell', 'strike'].includes(D.state) && Math.hypot(D.aim.x - P.pos.x, D.aim.z - P.pos.z) < 4.2; if (danger && !(slow && rnd() < .5)) { const ax = P.pos.x - D.aim.x, az = P.pos.z - D.aim.z, l = Math.hypot(ax, az); if (l > .6 && mode !== 'pull') { tx = ax / l; tz = az / l; } else if (mode !== 'pull') { tx = -tz; tz = dx / d; } }
        else if (d < 1.9) {
          if (mode === 'lure') { if (T && T.st === 'spent') i++; else if (['home', 'travel'].includes(D.state)) { wait++; if (D.state === 'home' && wait % 40 === 1) tap = 28; } else if (D.state === 'tell') { i++; wait = 0; } return o; }
          if (mode === 'pull') { if (T.st === 'spent') { i++; wait = 0; } else if (D.state === 'chew' && T.lured() && T.ready()) { if (wait++ > (slow ? 40 : 12)) { tap = 14; wait = -30; } } else if (D.state === 'home' && T.ready() && ++wait > 60) { i--; wait = 0; tries++; } return o; }
          if (mode === 'stage') { if ([...G.entities].filter(e => e.stage).every(e => e.down)) i++; return o; }
          if (mode === 'drum0') { const Z = D.decoys[0]; if (Z.st === 'ready') tap = 14; else i++; return o; }
          if (mode === 'pass' && fl === 2 && D.state === 'home') { return o; } i++; return o;
        }
        if (mode === 'pass' && D.state === 'home' && !(T && T.st === 'spent') && d < 9) { if (fl === 2) { if (++wait > 400) { i = 2; wait = 0; } return o; } } if (style === 'hopper') o.jump = B.t % 1.6 < .06;
      }
      if (back > 0) { back--; const c = tx; tx = tz * side; tz = -c * side; } else if (P.pos.distanceTo(last) < .03) { if (++stuck > 10) { o.jump = true; } if (stuck > 34) { back = 34; side = -side; stuck = 0; } } else stuck = Math.max(0, stuck - .3); last.copy(P.pos); if (slow) k = .75; o.world = { x: tx * k, z: tz * k }; return o; };
  }, [style, seed]);
  let r; for (;;) { r = await g.eval(() => { G.test.run(5, () => tick()); return { t: +B.t.toFixed(0), p: G.player.pos.toArray().map(v => +v.toFixed(1)), hp: G.player.health, dr: G.foes.dragon?.state, fin: B.fin, st: G.game.state, at: B.at() }; }); if (log) console.log(JSON.stringify(r)); if (r.fin || r.st === 'ending' || r.t > max) break; }
  const l = await g.eval(() => ({ ...B, traps: G.foes.dragon?.traps.map(t => t.kind + ':' + t.st), hits: G.foes.dragon?.hits, errors: G.errors.slice(0, 3) })); if (log) console.log(l.log.slice(-60).join('\n'));
  return { finished: l.fin, time: r.t, hurts: l.hurts, cracks: l.cracks, breaks: l.breaks, why: l.why, traps: l.traps, hits: l.hits, end: r.p, errors: l.errors };
}
