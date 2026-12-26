// STRAIGHT FACE, the rule alone. Four seats, plain numbers, fixed step, seed. Human or bot: the same input {look:-1|0..3, bite, prank, out}
export function make(seed = 1) {
  let s = seed * 7919 + 13; const R = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296), cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const S = { t: 0, seats: [0, 1, 2, 3].map(i => ({ i, p: .05, look: -1, bite: 0, tired: 0, burst: 0, gone: 0, cool: 1 + R() * 2, squeak: 0, hat: 0, in: { look: -1 } })), aunt: { x: 1.5, to: -1, turn: 0, next: 5 }, organ: 0, nextOrgan: 13, thing: null, word: 0, nextWord: 7, log: [], ev: [] };
  const say = (k, o) => { S.log.push([+S.t.toFixed(1), k, ...o]); S.ev.push([k, ...o]); };
  const TR = [null, { giggle: 1.6 }, { giggle: .7 }, { giggle: .8 }]; const mem = [{}, {}, {}, {}];
  // bots: Pip-squeak giggles at everything; Granite holds until the word 'herring'; Ernest does silly things in full earnest
  function bot(q) { const m = mem[q.i], A = S.aunt, watched = A.turn > .4; m.t = (m.t || 0) - 1 / 60; const o = { look: q.look, bite: false, prank: false, out: false }; if (m.t <= 0) { m.t = .5 + R() * 1.3; const L = S.seats.filter(x => x !== q && !x.gone).sort((a, b) => b.p - a.p); o.look = R() < [.5, .75, .25, .4][q.i] && L[0] ? L[R() < .6 ? 0 : Math.floor(R() * L.length)].i : -1; }
    const sq = S.seats.find(x => x !== q && !x.gone && (x.squeak > .15 || x.burst)); if (sq && m.sq !== sq.i) { m.sq = sq.i; if (R() < [.7, .85, .45, .7][q.i]) { o.look = sq.i; m.t = .9 + R() * .9; } } else if (!sq) m.sq = -1; if (watched && m.t < .4) { o.look = -1; o.bite = q.p > .3; } else if (q.p > .62 - (q.i === 1 ? -.15 : 0)) { o.bite = true; if (m.t < .5) o.look = -1; } if ((S.organ > 0 && q.p > .3) || (!watched && q.p > .8 && q.i !== 2 && S.t % 7 < 1)) o.out = true; if (!watched && !S.thing && q.p < .55 && q.cool <= 0 && R() < [.01, .004, .002, .02][q.i]) o.prank = true; return o; }
  S.bot = bot;
  S.step = inputs => { const dt = 1 / 60; S.t += dt; S.ev.length = 0; const A = S.aunt;
    S.organ = Math.max(0, S.organ - dt); if ((S.nextOrgan -= dt) < 0) { S.organ = 4; S.nextOrgan = 16 + R() * 6; say('organ', []); }
    S.word = Math.max(0, S.word - dt); if ((S.nextWord -= dt) < 0) { S.word = 1.6; S.nextWord = 9 + R() * 8; S.herring = R() < .45; say(S.herring ? 'herring' : 'sermon', []); }
    if (S.thing && (S.thing.t -= dt) < 0) S.thing = null;
    const noise = S.seats.reduce((a, q) => a + (q.gone ? 0 : q.squeak), 0) * (S.organ > 0 ? .1 : 1); A.next -= dt * (1 + noise * 5); if (A.turn > 0) { if ((A.hold -= dt) < 0) A.turn = Math.max(0, A.turn - dt * 2.4); else A.turn = Math.min(1, A.turn + dt * 1.7); if (A.turn === 0) A.next = 4 + R() * 5; } else if (A.next < 0) { A.turn = .01; A.hold = 1.6 + R() * 1.6; say('turn', []); }
    for (const q of S.seats) { const I = q.gone ? { look: -1 } : inputs?.[q.i] || bot(q); q.look = I.look ?? -1; q.cool -= dt; const g = TR[q.i]?.giggle || 1;
      if (q.gone) { q.gone += dt; continue; } if (q.burst) { q.burst += dt; if (q.burst > 2.6) { q.gone = .01; say('out', [q.i, q.why]); } continue; }
      q.bite += ((I.bite && q.tired < 1 ? 1 : 0) - q.bite) * .2; q.tired = cl(q.tired + (I.bite ? .3 : -.22) * dt); q.src ??= {}; for (const k in q.src) q.src[k] *= .9975; const add = (k, v) => { d += v; q.src[k] = (q.src[k] || 0) + v * dt; }; let d = -.08;
      const eyes = 1 - q.bite * .9; if (q.look >= 0) { const o = S.seats[q.look]; if (o.gone) add('window' + o.i, .22 * g); else { const both = o.look === q.i ? 2.3 : 1; add('look' + o.i, (Math.max(0, o.p - .12) * .35 + (o.burst ? .35 : 0)) * both * g); if (both > 1 && o.p + q.p > .7) q.eye = .3; } }
      for (const o of S.seats) if (o.burst) add('laugh' + o.i, .05 * g); if (S.thing && S.thing.by !== q.i) add('prank' + S.thing.by, .26 * g * S.thing.k); if (S.word > 0 && S.herring) add('word', q.i === 2 ? 1.5 : 0); if (A.turn > .5) d += 0;
      q.p = cl(q.p + d * (d > 0 ? .4 * eyes * (1 - q.bite * .3) : 1) * dt, 0, 1.01); if (I.out && !q.bite) { q.p = cl(q.p - (S.organ > 0 ? .5 : .3) * dt); q.squeak = S.organ > 0 ? .3 : 1; } else q.squeak = q.p > .6 ? (Math.sin(S.t * 9 + q.i * 2) > .7 ? (q.p - .5) * 1.6 : 0) : 0;
      if (I.prank && q.cool <= 0) { q.cool = 8; q.p = cl(q.p + (q.i === 3 ? 0 : .1)); S.thing = { by: q.i, kind: Math.floor(R() * 4), t: 3.2, k: 1 }; say('prank', [q.i, S.thing.kind]); if (A.turn > .5) { q.why = 'caught'; q.burst = .01; say('caught', [q.i]); } }
      if (q.p >= 1) { q.burst = .01; q.why = S.seats.filter(o => o !== q && o.look === q.i || q.look === o.i).map(o => o.i)[0] ?? S.thing?.by ?? -1; q.top = Object.entries(q.src).sort((a, b) => b[1] - a[1])[0]?.[0] || 'none'; say('burst', [q.i, q.why, q.top]); for (const o of S.seats) if (o !== q && !o.gone) o.p = cl(o.p + .12 * (TR[o.i]?.giggle || 1), 0, .93); } }
    const left = S.seats.filter(q => !q.gone); if (left.length <= 1 && !S.over) { S.over = S.t; say('over', [left[0]?.i ?? -1]); } };
  return S;
}
