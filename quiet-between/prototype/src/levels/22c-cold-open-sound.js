// ================================================================ THE COLD OPEN'S SOUND: the storm as something with a voice
// Made from the same noise the rest of the game is (04), kept running and shaped by the number that throws people about:
//   roar     the wall itself: low, always there, closer means louder and lower
//   howl     two tight bands sliding up as a gust gathers: the warning. They open right out when it hits
//   cloth    a flutter over the top, only when it's really blowing
//   metal    the wreck complaining, while she's in it
// Behind cover the top comes off all of it, so she can hear that she's safe. Fights here run at a fight's pace, the run faster.
const COSND = CO ? (() => {
  let N = null; const P_FIGHT = { beat: 60 / 104, chords: [[38, 45, 50, 53], [36, 43, 48, 51], [34, 41, 46, 50], [33, 40, 45, 49]], bells: 0, drone: true }, P_RUN = { ...P_FIGHT, beat: 60 / 138 };
  function build() { const c = AC, src = r => { const s = c.createBufferSource(); s.buffer = NOISE; s.loop = true; s.playbackRate.value = r; s.start(c.currentTime, Math.random()); return s; }, bq = (t, f, q) => { const b = c.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; return b; }, g = v => { const a = c.createGain(); a.gain.value = v; return a; };
    const out = g(1), hood = bq('lowpass', 9000, .4); hood.connect(out).connect(AU.sfx);
    const roarF = bq('lowpass', 150, .6), roar = g(0); src(.55).connect(roarF).connect(roar).connect(hood);
    const hA = bq('bandpass', 420, 11), hB = bq('bandpass', 640, 15), howl = g(0), hs = src(.9); hs.connect(hA).connect(howl); hs.connect(hB).connect(howl); howl.connect(hood);
    const bodyF = bq('bandpass', 700, .6), body = g(0); src(1).connect(bodyF).connect(body).connect(hood);
    const flF = bq('bandpass', 1700, 1.1), fl = g(0), fm = g(0), lfo = c.createOscillator(); lfo.type = 'triangle'; lfo.frequency.value = 11; lfo.connect(fm).connect(fl.gain); lfo.start(); src(1.3).connect(flF).connect(fl).connect(hood);
    N = { out, hood, roarF, roar, hA, hB, howl, body, bodyF, fl, fm, lfo, groan: 1 }; }
  const to = (p, v, s = .12) => p.setTargetAtTime(v, AC.currentTime, s);
  return { get n() { return N; }, tick(dt, o) { if (!AC || !AU.sfx || !AC.createBiquadFilter) return; if (!N) { try { build(); } catch (e) { N = null; return; } } if (AU.mus) AU.mus.P = o.run ? P_RUN : P_FIGHT;
      const on = G.phase === 'play' ? 1 : 0, t = G.t, wob = Math.sin(t * .9) * .5 + Math.sin(t * 2.3 + 1) * .3; // o: k wind now, phase, u how far through the warning, D how near the wall is, safe, hull, run
      to(N.roar.gain, on * (.1 + o.D * .26 + o.k * .14), .4); to(N.roarF.frequency, 105 + o.D * 60 + o.k * 130, .3);
      const w = o.phase === 'warn' ? o.u : 0, base = 330 + w * w * 420 + (o.phase === 'blow' ? 300 : 0) + wob * 28; to(N.hA.frequency, base, .08); to(N.hB.frequency, base * 1.5 + wob * 40, .08); const has = REC.buffer('gale') ? .4 : 1; to(N.howl.gain, on * has * (.12 + w * 2 + (o.phase === 'blow' ? .75 : 0) + (o.run ? .5 : 0)), .1);
      to(N.body.gain, on * o.k * o.k * .34, .09); to(N.bodyF.frequency, 520 + o.k * 620 + wob * 120, .15);
      const f = on * Math.max(0, o.k - .35) * .11; to(N.fl.gain, f, .1); to(N.fm.gain, f * .95, .1); to(N.lfo.frequency, 9 + o.k * 9 + wob, .2);
      to(N.hood.frequency, o.safe ? 620 : 9000, o.safe ? .1 : .2); to(N.out.gain, o.mute ? 0 : 1, .5);
      N.groan -= dt; if (o.hull && N.groan <= 0 && REC.sfx('wreck-groan', .6 + o.k * .6)) N.groan = o.k > .4 ? rnd(2.4, 4) : rnd(5, 9); else if (o.hull && N.groan <= 0) { N.groan = o.k > .4 ? rnd(.5, 1.3) : rnd(3, 6.5); const q = rnd(46, 92), v = .035 + o.k * .06; tone(q, rnd(.9, 2), 'sawtooth', v, -q * rnd(.1, .35), AU.delay ? N.hood : null); tone(q * 2.76, .7, 'triangle', v * .4, q * .3, N.hood); } } };
})() : null;
