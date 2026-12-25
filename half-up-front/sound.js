// Half Up Front: all sound is made here, live. No audio files.
'use strict';
const Sound = (() => {
  let ac, master, music, muted = false, playing = null, job = 0, step = 0, next = 0, tempo = 116;
  let noiseBuf, fxG, vox, low = false; const STEP = [0, .4, 1, 1.7], vol = { music: 2, fx: 2, voice: 2 }, level = () => { if (ac) { music.gain.setTargetAtTime(.5 * STEP[vol.music] * (low ? .35 : 1), ac.currentTime, .12); fxG.gain.value = STEP[vol.fx]; vox.gain.value = STEP[vol.voice]; } };
  function wake() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); master = ac.createGain(); master.gain.value = muted ? 0 : .5;
    const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
    music = ac.createGain(); fxG = ac.createGain(); vox = ac.createGain(); for (const g of [music, fxG, vox]) g.connect(master); level();
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    next = ac.currentTime + .1; setInterval(pump, 60);
  }
  function tone(type, f0, f1, len, vol, t = ac.currentTime, out = fxG, a = .005) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02); return o;
  }
  function hiss(freq, q, len, vol, t = ac.currentTime, out = fxG, type = 'bandpass', f1) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true;
    f.type = type; f.frequency.setValueAtTime(freq, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + len); f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * .8); s.stop(t + len + .02);
  }
  const FX = {
    catch() { hiss(1200, 1, .05, .5); tone('triangle', 330, 660, .12, .35); },
    five() { hiss(2200, .7, .05, 1); hiss(900, 1, .08, .6); tone('square', 520, 1040, .1, .18); },
    grab() { tone('triangle', 240, 420, .09, .25); hiss(1800, 1, .06, .12); },
    place() { tone('sine', 170, 70, .16, .6); hiss(700, 1, .09, .3); },
    tape() { hiss(2600, 3, .22, .4, undefined, undefined, 'bandpass', 5200); },
    fixed() { tone('square', 520, 520, .06, .12); tone('square', 780, 780, .1, .12, ac.currentTime + .07); },
    cash() { [1200, 1600, 2100].forEach((f, i) => tone('triangle', f, f, .16, .16, ac.currentTime + i * .05)); },
    till() { hiss(3000, 1, .08, .2); [1050, 1400].forEach((f, i) => tone('sine', f, f, .4, .2, ac.currentTime + .05 + i * .06)); },
    bonk() { tone('sine', 420, 90, .22, .5); hiss(500, .8, .12, .4); tone('triangle', 900, 300, .1, .15); },
    boing() { const o = tone('triangle', 160, 420, .4, .3), l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = 22; g.gain.value = 60; l.connect(g); g.connect(o.frequency); l.start(); l.stop(ac.currentTime + .45); },
    slip() { tone('sine', 1500, 300, .35, .22); },
    fall() { hiss(260, .7, .5, .9, undefined, undefined, 'lowpass'); tone('sine', 110, 38, .4, .7); },
    snap() { hiss(4200, 1, .05, .7); tone('square', 1800, 300, .06, .2); },
    fire() { hiss(900, .6, .5, .35, undefined, undefined, 'bandpass', 2400); },
    stomp() { tone('sine', 130, 50, .12, .5); hiss(3000, .5, .2, .22); },
    ring() { for (let i = 0; i < 2; i++) for (const f of [980, 1240]) tone('square', f, f, .16, .07, ac.currentTime + i * .22); },
    throw() { tone('sawtooth', 200, 1300, .3, .14); hiss(1200, 1, .3, .25); },
    button() { tone('square', 90, 90, .3, .2); tone('sawtooth', 200, 1600, .5, .12, ac.currentTime + .1); },
    no() { tone('sawtooth', 190, 140, .16, .14); },
    mad() { tone('sawtooth', 300, 170, .25, .16); tone('sawtooth', 240, 120, .25, .14, ac.currentTime + .12); },
    goat() { const o = tone('sawtooth', 420, 340, .5, .12), l = ac.createOscillator(), g = ac.createGain(); l.type = 'square'; l.frequency.value = 17; g.gain.value = 45; l.connect(g); g.connect(o.frequency); l.start(); l.stop(ac.currentTime + .5); },
    roar() { [73, 110, 147, 175, 220, 294].forEach((f, i) => { tone('sawtooth', f, f * .985, 1.9, .085, undefined, undefined, .06); tone('square', f * 2, f * 1.97, 1.6, .02, undefined, undefined, .1); }); hiss(180, .7, 1.4, .5, undefined, undefined, 'lowpass'); },
    inhale() { hiss(300, 1.2, 2.1, .5, undefined, undefined, 'bandpass', 2600); tone('sawtooth', 70, 190, 2.1, .1); },
    gulp() { tone('sine', 420, 70, .28, .6); tone('sine', 90, 240, .2, .4, ac.currentTime + .26); },
    burp() { const o = tone('sawtooth', 96, 58, 1.1, .5), l = ac.createOscillator(), g = ac.createGain(); l.type = 'square'; l.frequency.value = 27; g.gain.value = 24; l.connect(g); g.connect(o.frequency); l.start(); l.stop(ac.currentTime + 1.1); hiss(320, 1, .9, .3); },
    reed() { [392, 494, 587].forEach(f => tone('sawtooth', f, f * .97, .5, .06, undefined, undefined, .04)); },
    woof() { tone('sawtooth', 260, 110, .12, .3); tone('sawtooth', 240, 100, .14, .3, ac.currentTime + .2); },
    dark() { tone('sawtooth', 220, 30, .9, .25); },
    stamp() { tone('sine', 120, 45, .2, .9); hiss(400, .8, .1, .5); },
    win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone('triangle', f, f, .5, .2, ac.currentTime + i * .1)); },
    // one long, honest noise
    honest() {
      const t = ac.currentTime, o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), f = ac.createBiquadFilter(), g = ac.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(190, t); o.frequency.linearRampToValueAtTime(260, t + .7); o.frequency.exponentialRampToValueAtTime(48, t + 5.6);
      l.type = 'square'; l.frequency.setValueAtTime(34, t); l.frequency.linearRampToValueAtTime(9, t + 5.6); lg.gain.value = 26; l.connect(lg); lg.connect(o.frequency);
      f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(260, t + 5.6);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.8, t + .06); g.gain.setValueAtTime(.7, t + 4.2); g.gain.exponentialRampToValueAtTime(.0001, t + 5.7);
      o.connect(f); f.connect(g); g.connect(fxG); o.start(t); l.start(t); o.stop(t + 5.8); l.stop(t + 5.8); hiss(1200, .5, 5, .12, t);
    }
  };
  // A cheap band: slap bass, kit, and something that is nearly a kazoo.
  const N = n => 440 * Math.pow(2, (n - 69) / 12);
  const SONGS = {
    title: { bpm: 104, bass: [36, 0, 0, 36, 0, 43, 0, 41, 36, 0, 0, 36, 0, 46, 43, 0], lead: [72, 0, 75, 0, 77, 75, 0, 72, 0, 0, 70, 0, 72, 0, 0, 0, 72, 0, 75, 0, 77, 79, 0, 77, 0, 75, 0, 72, 70, 0, 67, 0], kick: '1000001010000010', snare: '0000100000001000', hat: '1010101010101011' },
    build: { bpm: 122, bass: [38, 0, 38, 0, 45, 0, 38, 0, 43, 0, 43, 0, 41, 0, 40, 0], lead: [74, 0, 0, 74, 0, 77, 0, 0, 79, 0, 77, 0, 74, 0, 0, 0, 74, 0, 0, 74, 0, 81, 0, 79, 77, 0, 74, 0, 72, 0, 0, 0], kick: '1000100010001000', snare: '0000100000001001', hat: '0010001000100010' },
    open: { bpm: 134, bass: [40, 0, 40, 52, 0, 40, 0, 47, 45, 0, 45, 57, 0, 45, 43, 42], lead: [76, 0, 76, 79, 0, 76, 0, 74, 0, 76, 0, 0, 71, 0, 0, 0, 76, 0, 76, 79, 0, 81, 0, 83, 0, 81, 79, 0, 76, 0, 74, 0], kick: '1000001010010010', snare: '0000100000001000', hat: '1110111011101111' },
    salvage: { bpm: 158, bass: [33, 33, 0, 33, 36, 0, 33, 0, 33, 33, 0, 33, 39, 0, 38, 36], lead: [69, 0, 72, 0, 75, 0, 72, 0, 69, 0, 72, 0, 76, 75, 72, 0], kick: '1010101010101010', snare: '0000100100001011', hat: '1111111111111111' }
  };
  SONGS.boss = { bpm: 146, voice: 'organ', bass: [38, 0, 38, 38, 0, 38, 0, 38, 36, 0, 36, 36, 0, 34, 0, 33], lead: [81, 0, 79, 81, 0, 0, 0, 0, 79, 77, 76, 74, 73, 0, 74, 0, 81, 0, 79, 81, 0, 0, 86, 0, 85, 0, 82, 0, 81, 0, 0, 0], kick: '1010001010100010', snare: '0000100000001010', hat: '1111111111111111' };
  // each business gets its own tune, key and lead instrument over the same tight kit
  const JOBS = [
    { up: 0, bpm: 134, voice: 'kazoo' },
    { up: -2, bpm: 118, voice: 'organ', bass: [38, 0, 0, 38, 0, 0, 45, 0, 43, 0, 0, 43, 0, 42, 41, 0], lead: [69, 0, 0, 72, 0, 0, 74, 0, 76, 0, 74, 0, 72, 0, 69, 0, 67, 0, 0, 69, 0, 0, 72, 0, 74, 0, 0, 0, 0, 0, 0, 0], hat: '0110110101101101' },
    { up: 3, bpm: 140, voice: 'pluck', bass: [36, 0, 43, 0, 36, 0, 43, 0, 41, 0, 48, 0, 43, 0, 47, 0], lead: [72, 76, 79, 76, 72, 0, 74, 0, 77, 0, 77, 81, 79, 0, 0, 0, 72, 76, 79, 76, 84, 0, 83, 0, 79, 0, 77, 74, 72, 0, 0, 0], hat: '0010001000100011' },
    { up: 0, bpm: 126, voice: 'pluck', bass: [40, 0, 0, 40, 0, 47, 0, 0, 45, 0, 0, 45, 0, 47, 0, 0], lead: [76, 0, 79, 0, 81, 0, 83, 81, 79, 0, 76, 0, 0, 0, 74, 0, 76, 0, 79, 0, 81, 0, 86, 0, 83, 0, 81, 79, 76, 0, 0, 0], hat: '1010111010101110' },
    { up: 2, bpm: 122, voice: 'brass', bass: [36, 0, 40, 0, 43, 0, 45, 0, 46, 0, 45, 0, 43, 0, 40, 0], lead: [0, 0, 75, 76, 0, 79, 0, 0, 82, 0, 81, 0, 79, 0, 0, 0, 0, 0, 75, 76, 0, 79, 0, 84, 0, 0, 82, 81, 79, 0, 76, 0], hat: '1001101010011010' },
    { up: -1, bpm: 128, voice: 'organ', bass: [41, 0, 41, 0, 48, 0, 41, 0, 46, 0, 46, 0, 48, 0, 48, 0], lead: [77, 0, 0, 77, 77, 0, 77, 0, 81, 0, 0, 77, 0, 0, 72, 0, 79, 0, 0, 79, 79, 0, 81, 0, 77, 0, 0, 0, 84, 0, 0, 0], hat: '1010101010101011' },
    { up: 5, bpm: 150, voice: 'kazoo' }
  ];
  function lead(kind, f, t, len) {
    if (kind === 'organ') { for (const [m, v] of [[1, .13], [2, .07], [3, .035]]) tone('sine', f * m, f * m, len * 1.15, v, t, music, .012); } else if (kind === 'pluck') { tone('triangle', f * 1.01, f, len * .9, .24, t, music, .002); tone('square', f * 2, f * 2, len * .3, .04, t, music, .002); } else if (kind === 'brass') { const o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .97, t); o.frequency.linearRampToValueAtTime(f, t + .05); b.type = 'lowpass'; b.frequency.setValueAtTime(f * 1.5, t); b.frequency.linearRampToValueAtTime(f * 5, t + .06); b.frequency.linearRampToValueAtTime(f * 2, t + len); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.12, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len * 1.1); o.connect(b); b.connect(g); g.connect(music); o.start(t); o.stop(t + len * 1.2); } else kazoo(f, t, len);
  }
  function kazoo(f, t, len) {
    const o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain(), v = ac.createOscillator(), vg = ac.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .96, t); o.frequency.linearRampToValueAtTime(f, t + .04); v.frequency.value = 6; vg.gain.value = f * .012; v.connect(vg); vg.connect(o.frequency);
    b.type = 'bandpass'; b.frequency.value = f * 2.2; b.Q.value = 2.2; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.17, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(b); b.connect(g); g.connect(music); o.start(t); v.start(t); o.stop(t + len); v.stop(t + len);
  }
  function pump() {
    if (!ac || ac.state !== 'running') return;
    if (next < ac.currentTime - .3) next = ac.currentTime + .05;
    while (next < ac.currentTime + .2) {
      const J = playing === 'open' ? JOBS[job] : null, s = J ? Object.assign({}, SONGS.open, J) : SONGS[playing], up = J ? J.up : 0;
      if (s) {
        const i = step % 16, d = 60 / (s.bpm * tempo) / 4;
        if (s.bass[i]) tone('triangle', N(s.bass[i] + up) * 1.01, N(s.bass[i] + up), d * 1.8, .5, next, music);
        const l = s.lead[step % s.lead.length]; if (l && (step >> 5) % 4 !== 3) lead(J ? J.voice : s.voice || 'kazoo', N(l + up), next, d * 2.1);
        if (s.kick[i] === '1') tone('sine', 130, 42, .13, .7, next, music);
        if (s.snare[i] === '1') hiss(1700, .7, .12, .4, next, music);
        if (s.hat[i] === '1') hiss(8000, 1, .03, .13, next, music, 'highpass');
        next += d;
      } else next += .1;
      step++;
    }
  }
  // Everybody mumbles. Nobody says words: a buzzy throat, two moving vowels, one pitch per person.
  const WHO = { brick: [92, .5, 1], gary: [70, .12, .8], zeke: [158, .7, 1.25], june: [216, .6, 1.1], cache: [250, .2, 1.2, 'square'], trish: [236, .8, 1.3], glenn: [124, .35, .85], vern: [98, .2, .8], volt: [182, .9, 1.4], desmond: [112, .4, .8], sum: [204, .3, .8], todd: [142, .6, 1], kael: [148, .35, .95], mort: [64, .45, .7], HAL: [128, .3, 1.05], NIGEL: [102, .55, .9] };
  const VOW = [[730, 1090], [530, 1840], [390, 1990], [570, 840], [440, 1020], [660, 1700]]; let busy = [];
  function voice(who, text, vol = 1, seed = 0) { // returns how long the mouth should move
    const [f0, wob, rate, type] = WHO[who] || [105 + (seed * 37 % 1) * 170, .5, .9 + (seed * 13 % 1) * .5], syl = Math.max(1, Math.min(13, (text.match(/[aeiouy]+/gi) || [1]).length)), d = .125 / rate, len = syl * d * 1.12;
    if (!ac || ac.state !== 'running' || muted || vol < .04) return len; const t0 = ac.currentTime + .02; busy = busy.filter(b => b > t0); if (busy.length > 2) return len; busy.push(t0 + len);
    const o = ac.createOscillator(), a = ac.createBiquadFilter(), b = ac.createBiquadFilter(), g = ac.createGain(), out = ac.createGain(), radio = who === 'HAL' || who === 'NIGEL'; o.type = type || 'sawtooth'; a.type = b.type = 'bandpass'; a.Q.value = 2.6; b.Q.value = 4; g.gain.value = .0001; out.gain.value = Math.min(1, vol) * (radio ? 1 : 1.35) * (f0 < 100 ? 1.35 : 1); const body = ac.createBiquadFilter(), bg = ac.createGain(); body.type = 'lowpass'; body.frequency.value = 420; bg.gain.value = .22; o.connect(body); body.connect(bg); bg.connect(g);
    const q = /\?/.test(text), loud = /[A-Z]{3}|!/.test(text) ? 1.25 : 1;
    for (let i = 0; i < syl; i++) { const t = t0 + i * d * 1.12, v = VOW[Math.floor(Math.random() * 6)], k = 1 + (Math.random() - .5) * wob * .5 + (q && i > syl - 3 ? .22 : 0) - (i / syl) * .12, sz = f0 > 180 ? 1.16 : f0 < 95 ? .88 : 1; o.frequency.setValueAtTime(f0 * k * loud, t); o.frequency.linearRampToValueAtTime(f0 * k * loud * (.9 + Math.random() * .2), t + d); a.frequency.linearRampToValueAtTime(v[0] * sz, t + d * .4); b.frequency.linearRampToValueAtTime(v[1] * sz, t + d * .4); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.55 + Math.random() * .25, t + d * .28); g.gain.linearRampToValueAtTime(.02, t + d * (.8 + Math.random() * .25)); }
    g.gain.linearRampToValueAtTime(.0001, t0 + len + .04); o.connect(a); o.connect(b); a.connect(g); b.connect(g); g.connect(out); if (radio) { const h = ac.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 520; out.connect(h); h.connect(vox); } else out.connect(vox); o.start(t0); o.stop(t0 + len + .08); return len;
  }
  // the studio audience: a few dozen people with nowhere to be
  let laughs = true;
  function laugh(size = 1) {
    if (!ac || ac.state !== 'running' || muted || !laughs) return; const t0 = ac.currentTime + .04, bus = ac.createGain(), lp = ac.createBiquadFilter(); bus.gain.value = .85; lp.type = 'lowpass'; lp.frequency.value = 2100; bus.connect(lp); lp.connect(fxG);
    for (let p = 0; p < 11; p++) { const o = ac.createOscillator(), f1 = ac.createBiquadFilter(), g = ac.createGain(), base = p % 2 ? 150 + Math.random() * 70 : 240 + Math.random() * 110, n = 4 + Math.floor(Math.random() * 6 * size), st = .13 + Math.random() * .05; let t = t0 + Math.random() * .3; o.type = 'sawtooth'; f1.type = 'bandpass'; f1.frequency.value = 700 + Math.random() * 500; f1.Q.value = 1.6; g.gain.value = .0001; o.frequency.setValueAtTime(base * 1.25, t);
      for (let i = 0; i < n; i++, t += st) { o.frequency.linearRampToValueAtTime(base * (1.25 - i * .035), t + .03); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.2 * (1 - i / n * .75), t + .025); g.gain.exponentialRampToValueAtTime(.004, t + st * .8); } g.gain.linearRampToValueAtTime(.0001, t); o.connect(f1); f1.connect(g); g.connect(bus); o.start(t0); o.stop(t + .05); }
    for (let i = 0; i < 9; i++) hiss(1100 + Math.random() * 900, 1.2, .09, .07, t0 + i * .13 + Math.random() * .05, bus);
  }
  function applause() { if (!ac || ac.state !== 'running' || muted || !laughs) return; for (let i = 0; i < 70; i++) { const k = i / 70; hiss(900 + Math.random() * 1500, .9, .035, .16 * Math.sin(Math.PI * Math.min(1, k * 1.15 + .12)), ac.currentTime + .02 + k * 1.7 + Math.random() * .05); } }
  function sting() { if (!ac || ac.state !== 'running') return; const t = ac.currentTime + .03; [[0, 43, 60], [.14, 43, 63], [.28, 46, 65], [.5, 48, 67], [.64, 0, 70], [.78, 43, 72]].forEach(([d, b, l]) => { if (b) tone('triangle', N(b) * 1.01, N(b), .22, .5, t + d, music); kazoo(N(l), t + d, .24); }); hiss(1700, .7, .12, .4, t + .28, music); hiss(1700, .7, .16, .5, t + .78, music); tone('sine', 130, 42, .13, .7, t, music); tone('sine', 130, 42, .13, .7, t + .5, music); }
  return {
    laugh, applause, sting, get laughs() { return laughs; }, set laughs(v) { laughs = v; },
    voice, wake, song(n, j = 0) { if (playing !== n || (n === 'open' && job !== j)) { playing = n; job = j; step = 0; } }, speed(x) { tempo = x; },
    fx(n) { if (ac && ac.state === 'running' && !muted) try { FX[n](); } catch (e) { } },
    duck(on) { if (low !== !!on) { low = !!on; level(); } }, // the band keeps it down during a smoke break
    sleep(on) { if (ac) on ? ac.suspend() : ac.resume(); },
    level(k, v) { if (v != null) { vol[k] = v; level(); } return vol[k]; },
    mute(m) { muted = m; if (master) master.gain.value = m ? 0 : .5; }, get muted() { return muted; }
  };
})();
Sound.speed(1);
