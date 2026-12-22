/*
  NH_AUDIO: the procedural sound engine for the sinking (and a light version for the opening).
  No audio files: everything is oscillators, noise buffers and filters.

  Signal path
    game one-shots + world layers -> game master (volume / mute) -> game muffle (underwater, ringing ears)
      -> post -> compressor -> trim -> soft clipper (never above 0.98) -> speakers
    head sounds (heartbeat, ear ring, underwater pressure) join at post, so they are not muffled.

  Layers (all built once, then only their gains and filters move; nothing is allocated per frame)
    bed      engine hum that sags and dies, hull groans / metal stress / rivet pings that grow with the list,
             the alarm (dies with the power), the abandon-ship bell up on the boat deck
    water    a pool of positional emitters (trickle -> pour -> rush by size) plus a roar for big water close by
    fire     a pool of positional crackle emitters
    crowd    a murmur made of formant voices over a wash, more voices / higher / faster as fear rises
    score    drone, high tension cluster, pulse, sparse plucked notes; plays in phrases with real rests
    blasts   sub thump, crack, body, debris tail; far ones are only a low boom that arrives late

  The game calls: init() once after its AudioContext exists, tick(dt, getState) every frame (the engine only
  asks for the state about 10 times a second), and blast() / tick3d() / moment() / ring() for events.
*/
(function () {
  'use strict';
  var A = window.NH_AUDIO = { on: false, head: null, stats: { nodes: 0, fixed: 0, voices: 0, shots: 0, dropped: 0, blasts: 0, steps: 0 } };
  var AC = null, master, world, score, head, post, comp, clip, low = false, lite = false, MAXV = 14, B = {}, L = null, SC = null, S = null, lastStep = 0, quiet = false;
  var loc = function () { return { pan: 0, d: 6, dz: 0 }; };
  function R() { return Math.random(); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function mk(k) { A.stats.nodes++; return AC['create' + k](); }
  function gain(v, to) { var g = mk('Gain'); g.gain.value = v; if (to) g.connect(to); return g; }
  function filt(type, f, q, to) { var n = mk('BiquadFilter'); n.type = type; n.frequency.value = f; if (q != null) n.Q.value = q; if (to) n.connect(to); return n; }
  function osc(type, f, to, t) { var o = mk('Oscillator'); o.type = type; o.frequency.value = f; if (to) o.connect(to); o.start(t || 0); return o; }
  function panner(to) { var p = AC.createStereoPanner ? mk('StereoPanner') : gain(1); if (to) p.connect(to); return p; }
  function setPan(p, v, t, tc) { if (p.pan) { if (tc) p.pan.setTargetAtTime(cl(v, -1, 1), t, tc); else p.pan.value = cl(v, -1, 1); } }
  function buf(sec, fn) { var n = (AC.sampleRate * sec) | 0, b = AC.createBuffer(1, n, AC.sampleRate); fn(b.getChannelData(0), n); return b; }
  function loop(b, rate, to) { var s = mk('BufferSource'); s.buffer = b; s.loop = true; s.playbackRate.value = rate || 1; if (to) s.connect(to); s.start(0, R() * b.duration * 0.9); return s; }
  function once(b, rate, to, t, dur) { var s = mk('BufferSource'); s.buffer = b; s.loop = true; s.playbackRate.value = rate || 1; s.connect(to); s.start(t, R() * b.duration * 0.8); s.stop(t + dur); return s; }
  function tgt(param, v, t, tc) { param.setTargetAtTime(v, t, tc); }
  // a short envelope on a parameter that is otherwise silent: used by every "struck" voice that keeps its nodes
  function hit(param, t, peak, atk, dec) { param.cancelScheduledValues(t); param.setValueAtTime(0.0001, t); param.linearRampToValueAtTime(Math.max(0.0002, peak), t + atk); param.exponentialRampToValueAtTime(0.0001, t + atk + dec); }
  // one-shot voices are capped; when the cap is hit the sound is simply skipped
  function voice(force) { if (quiet) return false; if (!force && A.stats.voices >= MAXV) { A.stats.dropped++; return false; } A.stats.voices++; A.stats.shots++; return true; }
  function done(node) { node.onended = function () { A.stats.voices = Math.max(0, A.stats.voices - 1); }; }
  // how a thing in the world reaches the ear: quieter with distance, duller with distance and through decks
  function att(d, ref) { var q = d / ref; return 1 / (1 + q * q); }
  function occl(d, dz) { return cl(15000 / (1 + d * d / 420) * (dz ? Math.pow(0.09, Math.min(2, dz)) * 0.9 : 1), 150, 16000); }
  function deckK(dz) { return dz ? Math.pow(0.4, dz) : 1; }

  function buffers() {
    B.white = buf(2, function (d, n) { for (var i = 0; i < n; i++) d[i] = R() * 2 - 1; });
    B.brown = buf(3, function (d, n) { var l = 0, i; for (i = 0; i < n; i++) { l = (l + 0.02 * (R() * 2 - 1)) / 1.02; d[i] = l * 3.5; } for (i = 0; i < 2400; i++) { var k = i / 2400; d[n - 2400 + i] = d[n - 2400 + i] * (1 - k) + d[0] * k; } });
    // fire / debris: a soft roar with sharp little snaps of random size
    B.crack = buf(3, function (d, n) { var l = 0, e = 0, i; for (i = 0; i < n; i++) { l = (l + 0.05 * (R() * 2 - 1)) / 1.05; if (R() < 0.0011) e = Math.pow(R(), 2.2) * 1.0 + 0.05; e *= 0.9965; d[i] = l * 0.9 + (R() * 2 - 1) * e; } for (i = 0; i < 1200; i++) d[n - 1200 + i] *= 1 - i / 1200; });
  }

  // ---------------------------------------------------------------- start
  A.init = function (ac, masterNode, tail, o) {
    o = o || {}; if (A.on && AC === ac) return true;
    AC = ac; master = masterNode; low = !!o.low; lite = !!o.lite; MAXV = low ? 7 : 14; if (o.loc) loc = o.loc;
    // master bus: compressor for glue, then a soft clipper so the output can never reach full scale
    post = gain(1); comp = mk('DynamicsCompressor');
    comp.threshold.value = -8; comp.knee.value = 6; comp.ratio.value = 3; comp.attack.value = 0.012; comp.release.value = 0.22;
    var trim = gain(0.68); clip = mk('WaveShaper'); var cv = new Float32Array(1025); for (var i = 0; i < 1025; i++) { var x = i / 512 - 1; cv[i] = Math.tanh(x * 1.6) / Math.tanh(1.6) * 0.98; } clip.curve = cv;
    post.connect(comp); comp.connect(trim); trim.connect(clip); clip.connect(AC.destination);
    try { tail.disconnect(); } catch (e) {} tail.connect(post);
    head = A.head = gain(1, post); world = A.world = gain(1, master); score = gain(1, master);
    buffers();
    if (!lite) build();
    A.stats.fixed = A.stats.nodes; A.on = true; return true;
  };
  // a tap on the final output for tests and meters (made only when asked for)
  A.tap = function () { if (!A.on) return null; if (!A._tap) { A._tap = AC.createAnalyser(); A._tap.fftSize = 2048; A._tap.smoothingTimeConstant = 0; clip.connect(A._tap); } return A._tap; };
  A.ctx = function () { return AC; };
  // what each layer is doing right now (for tests and tuning)
  A.levels = function () { if (!L) return null; var g = function (n) { return +n.gain.value.toFixed(4); }; return { hum: g(L.hum.g), roar: g(L.roar), water: L.water.map(function (e) { return g(e.g); }), fire: L.fire.map(function (e) { return g(e.g); }), crowd: g(L.crowd.g), under: g(L.under), drone: g(SC.dG), tension: SC.tG ? g(SC.tG) : 0, score: g(score), phase: SC.phase, pal: SC.pal, low: low }; };

  function emitter(b, withBp) { var p = panner(world), g = gain(0, p), lp = filt('lowpass', 8000, 0.5, g), bp = withBp ? filt('bandpass', 900, 0.6, lp) : null; loop(b, 0.8 + R() * 0.4, bp || lp); return { p: p, g: g, lp: lp, bp: bp, key: null }; }
  function build() {
    L = {};
    // engine hum
    var hg = gain(0, world), ht = gain(1, hg), hl = filt('lowpass', 210, 0.7, ht), hlfo = osc('sine', 6.3), hlg = gain(0.22); hlfo.connect(hlg); hlg.connect(ht.gain);
    L.hum = { g: hg, o1: osc('sawtooth', 46, hl), o2: osc('sawtooth', 69.3, hl), lfo: hlfo }; L.groanT = 4 + R() * 5;
    // alarm: one oscillator whose pitch and level are scheduled, so it costs nothing to keep ringing
    var ap = gain(0, world), alp = filt('lowpass', 2200, 0.5, ap), abp = filt('bandpass', 1000, 1.2, alp); L.alarm = { g: ap, lp: alp, o: osc('square', 740, abp), next: 0 };
    // the bell on the boat deck
    var bp = panner(world), blp = filt('lowpass', 8000, 0.5, bp), be = gain(0, blp), bf = 815; L.bell = { p: bp, lp: blp, e: be, next: 0, T: 6 + R() * 10 };
    [[1, 0.5], [2.02, 0.28], [2.76, 0.2], [4.07, 0.09]].forEach(function (h) { osc('sine', bf * h[0], gain(h[1], be)); });
    // the bomb tick
    var tp = panner(world), tlp = filt('lowpass', 9000, 0.5, tp), te = gain(0, tlp), tbp = filt('bandpass', 1800, 8, te); L.tick = { p: tp, lp: tlp, e: te, bp: tbp, o: osc('square', 1700, tbp) };
    // water and fire
    L.water = []; for (var i = 0; i < (low ? 2 : 3); i++) L.water.push(emitter(B.white, true));
    L.fire = []; for (var j = 0; j < (low ? 1 : 3); j++) L.fire.push(emitter(B.crack, false));
    L.roar = gain(0, world); loop(B.brown, 1, filt('lowpass', 300, 0.6, L.roar));
    // crowd
    var cp = panner(world), cg = gain(0, cp), clp = filt('lowpass', 1500, 0.5, cg), cin = gain(1, clp), wash = gain(0.3, cin), ws = loop(B.white, 0.7, null);
    ws.connect(filt('bandpass', 560, 1.4, wash)); ws.connect(filt('bandpass', 1450, 1.8, wash));
    L.crowd = { p: cp, g: cg, lp: clp, inp: cin, wash: wash, v: [] };
    [98, 205, 128, 232, 112, 180].slice(0, low ? 3 : 6).forEach(function (base) { var vg = gain(0, cin), f1 = filt('bandpass', 600, 5, vg), f2 = filt('bandpass', 1300, 7, gain(0.6, vg)), o = osc('sawtooth', base, null); o.connect(f1); o.connect(f2); L.crowd.v.push({ o: o, f1: f1, f2: f2, g: vg, base: base, next: R() }); });
    // under the surface, and the heart
    L.under = gain(0, head); loop(B.brown, 0.5, filt('lowpass', 130, 0.7, L.under)); L.bubE = gain(0, head); L.bub = osc('sine', 500, L.bubE);
    L.heartE = gain(0, head); L.heart = osc('sine', 52, L.heartE); L.hNext = 0;
    // ---- score
    SC = { phase: 'rest', t: 7 + R() * 8, pal: 'notes', pNext: 0, nNext: 0, ni: 3, pi: 0, duckT: 0, hold: 0, force: 0, cool: 0 };
    var dlp = filt('lowpass', 320, 0.7, null); SC.dG = gain(0, score); dlp.connect(SC.dG); SC.dLP = dlp; SC.d = [osc('sine', 87, dlp), osc('triangle', 130, dlp), osc('sine', 43.5, dlp)]; SC.d[1].detune.value = 5;
    if (!low) { SC.tG = gain(0, score); var tt = gain(1, SC.tG), tlf = osc('sine', 4.3), tlg = gain(0.3), tb = filt('bandpass', 1300, 0.8, tt); tlf.connect(tlg); tlg.connect(tt.gain); SC.t3 = [osc('sawtooth', 349, tb), osc('sawtooth', 370, tb), osc('sawtooth', 523, tb)]; SC.t3[0].detune.value = -6; SC.t3[2].detune.value = 7; }
    SC.pE = gain(0, score); SC.pO = osc('sine', 55, SC.pE);
    var plp = filt('lowpass', 1900, 0.5, score); if (!low) { var dl = mk('Delay'); dl.delayTime.value = 0.41; var fb = gain(0.36); plp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(gain(0.5, score)); }
    SC.pl = [0, 1, 2].map(function () { var e = gain(0, plp); return { e: e, o: osc('triangle', 220, e) }; });
  }

  // ---------------------------------------------------------------- one-shots
  function sGroan(st) {
    if (!voice()) return; var t = AC.currentTime, d = 2 + R() * 2.6, base = ((S && S.gbase) || 70) * (0.8 + 0.5 * R()), p = panner(world), g = gain(0, p), f = filt('lowpass', 200, 9, g), o = osc('sawtooth', base, f, t), o2 = osc('sawtooth', base * 1.01, f, t);
    setPan(p, R() * 1.6 - 0.8); var e0 = base * (0.55 + 0.3 * R()), e1 = base * (0.7 + 0.5 * R());
    [o, o2].forEach(function (x, i) { x.frequency.setValueAtTime(base * (1 + i * 0.012), t); x.frequency.linearRampToValueAtTime(e0, t + d * 0.6); x.frequency.linearRampToValueAtTime(e1 * (1 + i * 0.02), t + d); x.stop(t + d + 0.1); });
    f.frequency.setValueAtTime(170 + 160 * R(), t); f.frequency.linearRampToValueAtTime(330 + 420 * R(), t + d * 0.5); f.frequency.linearRampToValueAtTime(200, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.1 + 0.13 * st, t + d * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + d); done(o);
  }
  function sSqueal(st) {
    if (!voice()) return; var t = AC.currentTime, d = 0.5 + R() * 1.1, f0 = 240 + R() * 460, p = panner(world), g = gain(0, p), f = filt('bandpass', f0 * 2, 14, g), o = osc('sawtooth', f0, f, t);
    setPan(p, R() * 1.8 - 0.9); o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * (0.8 + 0.5 * R()), t + d * 0.5); o.frequency.linearRampToValueAtTime(f0 * (0.7 + 0.7 * R()), t + d);
    f.frequency.setValueAtTime(f0 * 2, t); f.frequency.linearRampToValueAtTime(f0 * 2.6, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05 + 0.07 * st, t + d * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.stop(t + d + 0.05); done(o);
  }
  function sPing(st, when, f0) {
    if (!voice()) return; var t = when || AC.currentTime, n = 1 + ((R() * 3) | 0), p = panner(world), lp = filt('lowpass', 2500 + R() * 4000, 0.5, p), last = null; setPan(p, R() * 1.8 - 0.9);
    for (var i = 0; i < n; i++) { var ti = t + i * (0.07 + R() * 0.22), f = f0 || (900 + R() * 1700), g = gain(0, lp), o = osc('sine', f, g, ti), o2 = osc('sine', f * 2.31, gain(0.4, g), ti), dd = 0.12 + R() * 0.35; hit(g.gain, ti, (0.03 + 0.04 * st) * (1 - i * 0.2), 0.003, dd); o.stop(ti + dd + 0.05); o2.stop(ti + dd + 0.05); last = o; }
    done(last);
  }
  function sKnock(st, when, lvl) {
    if (!voice()) return; var t = when || AC.currentTime, p = panner(world), g = gain(0, p), o = osc('sine', 95, g, t); setPan(p, R() * 1.4 - 0.7);
    o.frequency.setValueAtTime(90 + R() * 30, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.22); hit(g.gain, t, lvl || (0.2 + 0.2 * st), 0.005, 0.3); o.stop(t + 0.4); done(o);
  }
  function sScream(fear) {
    if (!L || !voice()) return; var t = AC.currentTime, d = 0.5 + R() * 0.8, f0 = 520 + R() * 380, g = gain(0, L.crowd.inp), f = filt('bandpass', 1300 + R() * 900, 3, g), o = osc('sawtooth', f0, f, t);
    o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * (1.25 + 0.2 * R()), t + d * 0.3); o.frequency.linearRampToValueAtTime(f0 * 0.8, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.35 + 0.5 * fear, t + 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.stop(t + d + 0.05); done(o);
  }
  // ears ringing: joins after the muffle, so it stays clear while the world goes dull
  A.ring = function (secs, lvl) {
    if (!A.on || !voice(true)) return; var t = AC.currentTime, g = gain(0, head), o = osc('sine', 3700 + R() * 500, g, t), o2 = osc('sine', 5200 + R() * 600, gain(0.35, g), t);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(lvl || 0.05, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + secs); o.stop(t + secs + 0.1); o2.stop(t + secs + 0.1); done(o);
  };
  // a bomb's tick, placed in the world
  A.tick3d = function (dk, x, z, hi) {
    if (!A.on || !L || quiet) return; var p = loc(dk, x, z), t = AC.currentTime, T = L.tick, v = Math.max(0.1, att(p.d, 5)) * deckK(p.dz);
    T.o.frequency.setValueAtTime(hi ? 2400 : 1700, t); T.bp.frequency.setValueAtTime(hi ? 2600 : 1800, t); T.lp.frequency.setValueAtTime(occl(p.d, p.dz), t); setPan(T.p, p.pan * 0.85);
    hit(T.e.gain, t, 0.11 * v, 0.004, 0.05);
  };
  // ---- blasts
  A.blast = function (dk, x, z, pow) { var p = loc(dk, x, z); A.blastAt(p, pow); return p; };
  A.blastAt = function (p, pow) {
    if (!A.on || quiet) return; pow = pow || 1; A.stats.blasts++; var now = AC.currentTime, far = p.dz > 0 || p.d > 42, near = far ? 0 : Math.max(0, 1 - p.d / 42), t = now + Math.min(0.7, p.d / 340 + p.dz * 0.07) + 0.01;
    if (SC) SC.duckT = now + (far ? 2 : 6);
    if (A._lastBlast && now - A._lastBlast < 0.12) return; A._lastBlast = now; voice(true);
    // sub thump: the part you feel
    var sg = gain(0, world), so = osc('sine', 80, sg, t), sl = (far ? 0.5 : 0.45 + 0.9 * near) * pow; so.frequency.setValueAtTime(far ? 58 : 88, t); so.frequency.exponentialRampToValueAtTime(far ? 24 : 27, t + 0.55);
    sg.gain.setValueAtTime(0.0001, t); sg.gain.linearRampToValueAtTime(sl, t + (far ? 0.04 : 0.008)); sg.gain.exponentialRampToValueAtTime(0.0001, t + (far ? 2.2 : 1.5)); so.stop(t + 2.4); done(so);
    // the low boom that goes through the whole hull, with a second roll behind it
    var bg = gain(0, world), bl = filt('lowpass', far ? 95 : 170, 0.8, bg); once(B.brown, 0.8, bl, t, 3.4);
    bg.gain.setValueAtTime(0.0001, t); var bk = (far ? 1.1 : 0.7 + 0.8 * near) * pow; bg.gain.linearRampToValueAtTime(bk, t + (far ? 0.08 : 0.02)); bg.gain.exponentialRampToValueAtTime(bk * 0.2, t + 0.5); bg.gain.linearRampToValueAtTime(bk * (far ? 0.45 : 0.3), t + 0.85); bg.gain.exponentialRampToValueAtTime(bk * 0.04, t + 2.6); bg.gain.linearRampToValueAtTime(0, t + 3.35);
    if (far) return;
    var pn = p.pan * 0.8;
    // crack: the first hard edge
    var cp = panner(world), cg = gain(0, cp), ch = filt('highpass', 1400, 0.5, cg); setPan(cp, pn); once(B.white, 1.6, ch, t, 0.2); hit(cg.gain, t, 2.2 * near * pow, 0.002, 0.11);
    // body: a roar that falls in pitch
    var yp = panner(world), yg = gain(0, yp), yl = filt('lowpass', 2600, 0.7, yg); setPan(yp, pn * 0.6); once(B.white, 0.7, yl, t, 2.1);
    yl.frequency.setValueAtTime(2600, t); yl.frequency.exponentialRampToValueAtTime(140, t + 1.1); yg.gain.setValueAtTime(0.0001, t); yg.gain.linearRampToValueAtTime(1.5 * near * pow + 0.0002, t + 0.006); yg.gain.exponentialRampToValueAtTime(0.06 * near * pow + 0.0002, t + 1.5); yg.gain.linearRampToValueAtTime(0, t + 2.05);
    // debris: bits coming down for a few seconds, either side
    for (var i = 0; i < (low ? 1 : 2); i++) { var dp = panner(world), dg = gain(0, dp), db = filt('bandpass', 1700 + R() * 2400, 0.9, dg), d0 = t + 0.18 + i * 0.25, dd = 2.8 + R() * 1.6; setPan(dp, cl(pn + (i ? 0.7 : -0.7), -1, 1)); once(B.crack, 0.7 + R() * 0.8, db, d0, dd + 0.2);
      dg.gain.setValueAtTime(0.0001, d0); dg.gain.linearRampToValueAtTime(0.9 * near * pow, d0 + 0.25); dg.gain.exponentialRampToValueAtTime(0.1 * near * pow + 0.0002, d0 + dd * 0.75); dg.gain.linearRampToValueAtTime(0, d0 + dd); }
    if (!low) { sPing(near, t + 0.35 + R() * 0.5, 600 + R() * 500); sKnock(near, t + 0.6 + R() * 0.8, 0.35 * near); }
  };
  // ---- key moments for the score
  A.moment = function (what, arg) {
    if (!A.on || !SC || quiet) return; var now = AC.currentTime, t = now + 0.05;
    if (what === 'family') {
      // found them: the dread drops out and one warm chord opens, then quiet
      SC.hold = now + 16; SC.phase = 'rest'; SC.t = 26; voice(true); var last = null;
      [50, 57, 62, 66, 69, 76].forEach(function (m, i) { var f = 440 * Math.pow(2, (m - 69) / 12), g = gain(0, score), o = osc(i % 2 ? 'triangle' : 'sine', f, g, t); o.detune.value = (i - 2.5) * 2;
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(i < 2 ? 0.07 : 0.035, t + 2 + i * 0.3); g.gain.setValueAtTime(i < 2 ? 0.07 : 0.035, t + 6); g.gain.exponentialRampToValueAtTime(0.0001, t + 13); o.stop(t + 13.2); last = o; });
      [62, 66, 69, 74, 78, 81].forEach(function (m, i) { var f = 440 * Math.pow(2, (m - 69) / 12), ti = t + 1.2 + i * 0.62, g = gain(0, score), o = osc('triangle', f, g, ti); hit(g.gain, ti, 0.06, 0.02, 3); o.stop(ti + 3.2); });
      done(last);
    } else if (what === 'plunge') {
      // she goes: everything falls an octave into a sub that will not stop
      SC.force = now + 12; SC.phase = 'play'; SC.pal = 'all'; SC.t = 12; voice(true);
      var sg = gain(0, score), so = osc('sine', 72, sg, t); so.frequency.setValueAtTime(72, t); so.frequency.exponentialRampToValueAtTime(23, t + 10); sg.gain.setValueAtTime(0.0001, t); sg.gain.linearRampToValueAtTime(0.5, t + 1.5); sg.gain.setValueAtTime(0.5, t + 8); sg.gain.exponentialRampToValueAtTime(0.0001, t + 12); so.stop(t + 12.2); done(so);
      var lp = filt('lowpass', 1100, 1, score); lp.frequency.setValueAtTime(1100, t); lp.frequency.exponentialRampToValueAtTime(140, t + 10);
      [0, 1, 6, 12].forEach(function (s) { var f = 116.5 * Math.pow(2, s / 12), g = gain(0, lp), o = osc('sawtooth', f, g, t); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.5, t + 10); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.055, t + 2.5); g.gain.setValueAtTime(0.055, t + 7); g.gain.exponentialRampToValueAtTime(0.0001, t + 11.5); o.stop(t + 11.7); });
    } else if (what === 'hush') { SC.duckT = now + 6;
    // ---- the night's small sounds (THE NIGHT III): all one-shots, all quiet, none allocated until asked for
    } else if (what === 'phone') {
      // a telephone ringing in an empty room: two bells under a clapper, four rings, heard through a wall
      if (!voice(true)) return; var pp = panner(world), pg = gain(0, pp), pf = filt('bandpass', 1900, 1.4, pg), am = gain(0.5, pf), lfo = osc('square', 21, null, t), lg = gain(0.5, null); lfo.connect(lg); lg.connect(am.gain);
      var b1 = osc('square', 1040, am, t), b2 = osc('square', 1318, am, t); setPan(pp, arg || 0);
      for (var r = 0; r < 4; r++) { var r0 = t + 0.3 + r * 3.1; pg.gain.setValueAtTime(0.0001, r0); pg.gain.linearRampToValueAtTime(0.05, r0 + 0.03); pg.gain.setValueAtTime(0.05, r0 + 1.25); pg.gain.linearRampToValueAtTime(0.0001, r0 + 1.6); }
      [b1, b2, lfo].forEach(function (o) { o.stop(t + 13); }); done(b1);
    } else if (what === 'band') {
      // the band, heard from decks away: a slow phrase, all the top taken off it
      if (!voice(true)) return; SC.duckT = now + 9; var bf = filt('lowpass', 640, 0.6, world), lastB = null;
      [69, 66, 62, 64, 66, 62, 57, 62].forEach(function (m, i) { var f = 440 * Math.pow(2, (m - 69) / 12), ti = t + 0.4 + i * 1.05, g = gain(0, bf), o = osc('triangle', f, g, ti), o2 = osc('sine', f / 2, gain(0.6, g), ti); o.detune.value = R() * 10 - 5;
        g.gain.setValueAtTime(0.0001, ti); g.gain.linearRampToValueAtTime(0.045, ti + 0.25); g.gain.setValueAtTime(0.045, ti + 0.8); g.gain.exponentialRampToValueAtTime(0.0001, ti + 1.7); o.stop(ti + 1.8); o2.stop(ti + 1.8); lastB = o; });
      done(lastB);
    } else if (what === 'engstop') {
      // the engines run down and stop, and the score stays out of the silence
      if (!voice(true)) return; SC.duckT = now + 10; var eg = gain(0, world), el = filt('lowpass', 220, 1, eg), eo = osc('sawtooth', 46, el, t), eo2 = osc('sawtooth', 69, el, t);
      eo.frequency.setValueAtTime(46, t); eo.frequency.exponentialRampToValueAtTime(14, t + 4); eo2.frequency.setValueAtTime(69, t); eo2.frequency.exponentialRampToValueAtTime(21, t + 4);
      eg.gain.setValueAtTime(0.0001, t); eg.gain.linearRampToValueAtTime(0.16, t + 0.3); eg.gain.exponentialRampToValueAtTime(0.0001, t + 4.2); eo.stop(t + 4.4); eo2.stop(t + 4.4); done(eo); sKnock(0.6, t + 4.3, 0.3);
    } else if (what === 'rocket') {
      // a distress rocket: the rush going up, the crack, the sizzle coming down. arg: how near (1 on the boat deck)
      if (!voice(true)) return; var nr = arg == null ? 1 : arg, wg = gain(0, world), wf = filt('bandpass', 600, 1.2, wg); once(B.white, 1, wf, t, 1.3);
      wf.frequency.setValueAtTime(500, t); wf.frequency.exponentialRampToValueAtTime(2800, t + 1.1); wg.gain.setValueAtTime(0.0001, t); wg.gain.linearRampToValueAtTime(0.12 * nr, t + 0.5); wg.gain.linearRampToValueAtTime(0.0001, t + 1.2);
      var kg = gain(0, world), kh = filt('highpass', 900, 0.5, kg); once(B.white, 1.3, kh, t + 1.15, 0.4); hit(kg.gain, t + 1.15, 0.5 * nr, 0.003, 0.22);
      var tg = gain(0, world), to = osc('sine', 120, tg, t + 1.15); to.frequency.setValueAtTime(120, t + 1.15); to.frequency.exponentialRampToValueAtTime(45, t + 1.5); hit(tg.gain, t + 1.15, 0.35 * nr + 0.1, 0.004, 0.5); to.stop(t + 1.9);
      var zg = gain(0, world), zf = filt('bandpass', 5200, 2, zg), zs = once(B.crack, 1.6, zf, t + 1.3, 4.2); zg.gain.setValueAtTime(0.0001, t + 1.3); zg.gain.linearRampToValueAtTime(0.07 * nr, t + 1.6); zg.gain.exponentialRampToValueAtTime(0.0001, t + 5.4); done(zs);
    } else if (what === 'steam') {
      // a steam line letting go: a hard hiss that sags but does not stop for a long while
      if (!voice(true)) return; var sg2 = gain(0, world), sf = filt('highpass', 2600, 0.7, sg2), ss = once(B.white, 1.2, sf, t, 9.2);
      sg2.gain.setValueAtTime(0.0001, t); sg2.gain.linearRampToValueAtTime(0.3, t + 0.04); sg2.gain.exponentialRampToValueAtTime(0.09, t + 1.8); sg2.gain.setValueAtTime(0.09, t + 6); sg2.gain.linearRampToValueAtTime(0.0001, t + 9); done(ss); sPing(0.9, t + 0.02, 420);
    } else if (what === 'settle') {
      // she groans along her whole length and settles: a slow swell from under the floor
      if (!voice(true)) return; var ug = gain(0, world), uo = osc('sine', 41, ug, t), uo2 = osc('triangle', 61.5, gain(0.35, ug), t); uo.frequency.setValueAtTime(41, t); uo.frequency.linearRampToValueAtTime(33, t + 4.5);
      ug.gain.setValueAtTime(0.0001, t); ug.gain.linearRampToValueAtTime(0.2, t + 1.6); ug.gain.exponentialRampToValueAtTime(0.0001, t + 5); uo.stop(t + 5.2); uo2.stop(t + 5.2); done(uo); sKnock(0.5, t + 0.9, 0.22); sKnock(0.5, t + 2.7, 0.16);
    } else if (what === 'thud') { sKnock(0.5, t, 0.28); }
  };

  // ---------------------------------------------------------------- the control step (about 10 times a second)
  A.tick = function (dt, get) {
    if (!A.on || lite || !L) return; var now = AC.currentTime, step = low ? 0.16 : 0.1; if (now - lastStep < step) return; var cdt = Math.min(0.5, now - lastStep); lastStep = now;
    S = get(); if (!S) return; A.stats.steps++; quiet = !(S.vol > 0);
    head.gain.value = S.vol;
    bed(now, cdt); waterFire(now); crowdStep(now, cdt); underStep(now, cdt); scoreStep(now, cdt);
  };
  function bed(now, cdt) {
    // engine: steady low on the bottom decks, pitch sagging and sputtering as the engine room floods
    var e = cl(S.eng, 0, 1), dkf = [1, 0.62, 0.36, 0.22, 0.12][S.di] || 0.2, sput = e < 0.4 && e > 0 && R() < 0.3 ? 0.25 : 1;
    tgt(L.hum.g.gain, 0.2 * dkf * Math.min(1, e * 1.6) * sput, now, 0.12); tgt(L.hum.o1.frequency, 46 * (0.45 + 0.55 * e), now, 0.6); tgt(L.hum.o2.frequency, 69.3 * (0.45 + 0.55 * e), now, 0.6); tgt(L.hum.lfo.frequency, 2.5 + 3.8 * e, now, 0.6);
    // the hull: more often, louder and with more torn metal as the list and the night go on
    var st = cl(S.list / 22 * 0.55 + S.late * 0.55, 0.05, 1);
    L.groanT -= cdt; if (L.groanT <= 0) { L.groanT = (13 - 9.8 * st) * (0.6 + 0.8 * R()) * (S.di <= 1 ? 0.75 : 1); var r = R(); if (r < 0.45) sGroan(st); else if (r < 0.45 + 0.25 * st) sSqueal(st); else if (r < 0.85) sPing(st); else sKnock(st); }
    // alarm: two tones, clear where the power is on, a dull echo where it is not; it sags and stutters late
    var al = L.alarm, lvl = S.alarm || 0; tgt(al.lp.frequency, lvl >= 1 ? 2300 : 480, now, 0.3);
    if (al.next < now) al.next = now + 0.05;
    while (al.next < now + 0.3) { var t = al.next, sag = 1 - S.late * 0.12 * R(); if (lvl > 0) { al.o.frequency.setValueAtTime(740 * sag, t); al.o.frequency.setValueAtTime(587 * sag, t + 0.38);
        var a2 = 0.055 * Math.min(1, lvl), two = R() > S.late * 0.4; al.g.gain.cancelScheduledValues(t); al.g.gain.setValueAtTime(0.0001, t); al.g.gain.linearRampToValueAtTime(a2, t + 0.02); al.g.gain.setValueAtTime(a2, t + 0.34); al.g.gain.linearRampToValueAtTime(0.0001, t + 0.37);
        if (two) { al.g.gain.linearRampToValueAtTime(a2, t + 0.4); al.g.gain.setValueAtTime(a2, t + 0.7); al.g.gain.linearRampToValueAtTime(0.0001, t + 0.74); } }
      else { al.g.gain.cancelScheduledValues(t); al.g.gain.setValueAtTime(0.0001, t); }
      al.next += 2.2; }
    // abandon ship: someone is ringing the bell by hand up top, in bursts
    var be = L.bell; if (S.bell) { var bq = S.bell; setPan(be.p, bq.pan * 0.8, now, 0.2); tgt(be.lp.frequency, bq.dz ? 2600 / bq.dz : 9000, now, 0.3); be.T -= cdt;
      if (be.T <= 0) { be.T = 15 + R() * 17; var n = 5 + ((R() * 4) | 0), bl = 0.2 * [1, 0.42, 0.2, 0.1, 0.06][Math.min(4, bq.dz)] * att(bq.d, 34), t0 = now + 0.05; be.e.gain.cancelScheduledValues(t0); be.e.gain.setValueAtTime(0.0001, t0);
        for (var i = 0; i < n; i++) { var ti = t0 + i * 0.31 + R() * 0.03; be.e.gain.linearRampToValueAtTime(bl * (0.8 + 0.2 * R()), ti + 0.004); be.e.gain.exponentialRampToValueAtTime(bl * 0.22, ti + 0.29); }
        be.e.gain.exponentialRampToValueAtTime(0.0001, t0 + n * 0.31 + 2.6); } }
  }
  // give each pooled emitter the loudest sources; an emitter that changes source dips to silence first
  function assign(pool, list, apply, now) {
    list.sort(function (a, b) { return b.lv - a.lv; }); var top = list.slice(0, pool.length), free = [];
    pool.forEach(function (em) { var s = null; for (var i = 0; i < top.length; i++) if (top[i].id === em.key && !top[i].used) { s = top[i]; break; } if (s) { s.used = 1; if (em.fresh) { em.fresh = 0; apply(em, s, now, 0.01); } else apply(em, s, now, 0.12); } else free.push(em); });
    top.forEach(function (s) { if (s.used) return; var em = free.shift(); if (!em) return; em.key = s.id; em.fresh = 1; tgt(em.g.gain, 0, now, 0.03); });
    free.forEach(function (em) { em.key = null; em.fresh = 0; tgt(em.g.gain, 0, now, 0.15); });
  }
  function waterFire(now) {
    var w = [], f = [], roar = 0;
    for (var i = 0; i < S.src.length; i++) { var s = S.src[i], k = deckK(s.dz); s.used = 0;
      if (s.t === 'w') { s.lv = s.a * att(s.d, 7) * k; if (s.a > 0.55) roar += s.a * att(s.d, 11) * k; if (s.lv > 0.004) w.push(s); }
      else { s.lv = s.a * att(s.d, 4.5) * k * k; if (s.lv > 0.004) f.push(s); } }
    assign(L.water, w, function (em, s, t, tc) { var trick = s.a < 0.4;
      tgt(em.bp.frequency, (3300 - 2850 * s.a) * (trick ? 0.75 + 0.5 * R() : 0.95 + 0.1 * R()), t, trick ? 0.05 : tc); tgt(em.lp.frequency, occl(s.d, s.dz), t, tc); setPan(em.p, s.pan * 0.85, t, tc);
      tgt(em.g.gain, Math.min(0.26, s.lv * (0.16 + 0.22 * s.a)) * (trick ? 0.6 + 0.6 * R() : 1), t, tc); }, now);
    assign(L.fire, f, function (em, s, t, tc) { tgt(em.lp.frequency, occl(s.d, s.dz), t, tc); setPan(em.p, s.pan * 0.85, t, tc); tgt(em.g.gain, Math.min(0.4, s.lv * 0.7), t, tc); }, now);
    tgt(L.roar.gain, Math.min(0.3, roar * 0.2 + (S.wet || 0) * 0.05), now, 0.25);
  }
  var VOW = [[700, 1150], [420, 1900], [320, 900], [520, 1500], [640, 1250], [380, 2100]];
  function crowdStep(now, cdt) {
    var C = L.crowd, c = S.crowd || { n: 0, fear: 0, pan: 0, dz: 0 }, lvl = Math.min(1, c.n / 9), fear = cl(c.fear, 0, 1);
    tgt(C.g.gain, lvl * (0.07 + 0.2 * fear), now, 0.5); if (lvl < 0.01) { if (C.live) { C.live = 0; C.v.forEach(function (v) { tgt(v.g.gain, 0, now, 0.2); }); } return; } C.live = 1;
    tgt(C.lp.frequency, (850 + 2700 * fear) * (c.dz ? 0.3 : 1), now, 0.4); setPan(C.p, c.pan * 0.7, now, 0.4); tgt(C.wash.gain, 0.12 + 0.3 * lvl + 0.2 * fear, now, 0.5);
    // each voice mumbles: a new "syllable" (pitch, vowel, on or off) every so often; faster and higher with fear
    var nv = Math.max(1, Math.round(C.v.length * (0.35 + 0.65 * lvl)));
    C.v.forEach(function (v, i) { v.next -= cdt; if (v.next > 0) return; v.next = fear > 0.5 ? 0.07 + 0.17 * R() : 0.13 + 0.32 * R(); var on = i < nv && R() < 0.55 + 0.3 * fear, vw = VOW[(R() * VOW.length) | 0], f0 = v.base * (1 + fear * (0.45 + 0.6 * R())) * (0.86 + 0.3 * R());
      tgt(v.o.frequency, f0, now, 0.03 + 0.05 * R()); tgt(v.f1.frequency, vw[0] * (1 + fear * 0.25), now, 0.04); tgt(v.f2.frequency, vw[1], now, 0.04); tgt(v.g.gain, on ? 0.3 + 0.5 * R() : 0.015, now, 0.035); });
    if (fear > 0.45 && !c.dz && R() < cdt * lvl * fear * 0.22) sScream(fear);
  }
  function underStep(now, cdt) {
    tgt(L.under.gain, S.under ? 0.3 : 0, now, 0.15);
    if (S.under && R() < cdt * 3.5) { var t = now + R() * 0.08, f = 260 + R() * 500; L.bub.frequency.setValueAtTime(f, t); L.bub.frequency.exponentialRampToValueAtTime(f * (1.8 + R()), t + 0.07); hit(L.bubE.gain, t, 0.03 + 0.04 * R(), 0.01, 0.07); }
    // the heart: comes in as the breath runs low, faster and louder toward the end
    if (S.breath < 0.6) { if (L.hNext < now) L.hNext = now + 0.03; var hl = Math.min(1, (0.6 - S.breath) / 0.45) * 0.45;
      while (L.hNext < now + 0.25) { var h = L.hNext; L.heart.frequency.setValueAtTime(64, h); L.heart.frequency.exponentialRampToValueAtTime(40, h + 0.11); L.heart.frequency.setValueAtTime(56, h + 0.17); L.heart.frequency.exponentialRampToValueAtTime(36, h + 0.28);
        var g = L.heartE.gain; g.cancelScheduledValues(h); g.setValueAtTime(0.0001, h); g.linearRampToValueAtTime(hl, h + 0.012); g.exponentialRampToValueAtTime(0.001, h + 0.15); g.linearRampToValueAtTime(hl * 0.7, h + 0.182); g.exponentialRampToValueAtTime(0.0001, h + 0.36);
        L.hNext += 0.44 + Math.max(0, S.breath) * 0.95; } }
  }
  var ROOTS = [41, 41, 39, 36, 34], SCALE = [0, 3, 5, 7, 10, 12, 15, 17];
  function scoreStep(now, cdt) {
    var k = cl(S.k || 0, 0, 1), a = Math.min(4, Math.max(0, S.act | 0)), root = 440 * Math.pow(2, (ROOTS[a] - 69) / 12);
    // phrases and rests: the score is allowed to say nothing
    SC.t -= cdt; var forced = now < SC.force;
    if (SC.t <= 0 && !forced) { if (SC.phase === 'play') { SC.phase = 'rest'; SC.t = Math.max(8 + 5 * R(), (18 + 28 * R()) * (1 - 0.75 * k)); SC.cool = now + SC.t * 0.8; } else { SC.phase = 'play'; SC.t = 20 + 26 * R(); var r = R(); SC.pal = k < 0.35 ? (r < 0.6 ? 'notes' : 'drone') : k < 0.65 ? (r < 0.4 ? 'drone' : r < 0.75 ? 'dn' : 'tens') : (r < 0.35 ? 'tens' : r < 0.6 ? 'dn' : 'all'); } }
    if (k > 0.86 && SC.phase === 'rest' && now > SC.hold && now > SC.cool) { SC.phase = 'play'; SC.pal = 'all'; SC.t = 9 + 8 * R(); }
    var play = SC.phase === 'play' && now > SC.hold, pal = SC.pal, duck = (S.cine && !forced ? 0.6 : 1) * (S.band ? 0.3 : 1) * (now < SC.duckT ? 0.12 : 1);
    tgt(score.gain, duck, now, now < SC.duckT ? 0.08 : 0.9);
    var dOn = play && (pal === 'drone' || pal === 'dn' || pal === 'all'), tOn = play && (pal === 'tens' || pal === 'all'), nOn = play && (pal === 'notes' || pal === 'dn'), pOn = (play && pal === 'all') || forced;
    tgt(SC.dG.gain, dOn ? 0.035 + 0.07 * k : 0, now, dOn ? 2.5 : 3.5); tgt(SC.dLP.frequency, 200 + 500 * k, now, 1.5);
    tgt(SC.d[0].frequency, root, now, 2); tgt(SC.d[1].frequency, root * 1.498, now, 2); tgt(SC.d[2].frequency, root / 2, now, 2);
    if (SC.tG) { tgt(SC.tG.gain, tOn ? 0.012 + 0.03 * k : 0, now, tOn ? 3 : 2.5); tgt(SC.t3[0].frequency, root * 4, now, 2); tgt(SC.t3[1].frequency, root * 4 * 1.0595, now, 2); tgt(SC.t3[2].frequency, root * 4 * (a >= 3 ? 1.414 : 1.498), now, 2); }
    // pulse
    if (pOn) { if (SC.pNext < now) SC.pNext = now + 0.05; while (SC.pNext < now + 0.25) { var t = SC.pNext; SC.pO.frequency.setValueAtTime(60, t); SC.pO.frequency.exponentialRampToValueAtTime(34, t + 0.28); hit(SC.pE.gain, t, 0.07 + 0.11 * k, 0.008, 0.33); SC.pNext += 60 / (48 + 42 * k); } }
    // a few slow notes, wandering down a minor scale
    if (nOn && now >= SC.nNext) { SC.nNext = now + 1.3 + R() * (4.2 - 2.2 * k); SC.ni = cl(SC.ni + (R() < 0.62 ? -1 : 1) * (R() < 0.25 ? 2 : 1), 0, SCALE.length - 1); if (SC.ni === 0 && R() < 0.5) SC.ni = 4 + ((R() * 3) | 0);
      var v = SC.pl[SC.pi = (SC.pi + 1) % SC.pl.length], f = root * 4 * Math.pow(2, SCALE[SC.ni] / 12), tn = now + 0.03; v.o.frequency.setValueAtTime(f, tn); hit(v.e.gain, tn, 0.07 + 0.04 * R(), 0.012, 3.2); }
  }
})();
