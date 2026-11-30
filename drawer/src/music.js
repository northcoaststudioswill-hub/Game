// ---- music and sound: a little toy-box band made with Web Audio ----
// Music box (sine + soft triangle), plucky bass, kick, woodblock and shaker. M mutes the music.
let NOISE = null, MUS = { want: null, cur: null, step: 0, next: 0, gain: null, muted: false };
function noiseBuf() {
  if (NOISE || !AC) return NOISE;
  NOISE = AC.createBuffer(1, AC.sampleRate * 0.5, AC.sampleRate);
  const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return NOISE;
}
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function out(dest) { return dest || AC.destination; }
function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
const INST = {
  box(f, t, v = 0.2, dest, d = 0.7) {
    for (const [mul, type, vol] of [[1, 'sine', 1], [2.003, 'triangle', 0.25], [4.01, 'sine', 0.08]]) {
      const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f * mul;
      env(g, t, 0.004, v * vol, d / mul); o.connect(g).connect(out(dest)); o.start(t); o.stop(t + d + 0.05);
    }
  },
  bass(f, t, v = 0.22, dest, d = 0.28) {
    const o = AC.createOscillator(), g = AC.createGain(), lp = AC.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = f;
    lp.type = 'lowpass'; lp.frequency.value = 700; env(g, t, 0.006, v, d); o.connect(lp).connect(g).connect(out(dest)); o.start(t); o.stop(t + d + 0.05);
  },
  kick(t, v = 0.35, dest) {
    const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    env(g, t, 0.003, v, 0.16); o.connect(g).connect(out(dest)); o.start(t); o.stop(t + 0.2);
  },
  wood(t, v = 0.12, dest, f = 1050) {
    const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 0.05);
    env(g, t, 0.002, v, 0.06); o.connect(g).connect(out(dest)); o.start(t); o.stop(t + 0.1);
  },
  shake(t, v = 0.05, dest, d = 0.04, hp = 6500) {
    const s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter(); s.buffer = noiseBuf();
    f.type = 'highpass'; f.frequency.value = hp; env(g, t, 0.002, v, d); s.connect(f).connect(g).connect(out(dest)); s.start(t); s.stop(t + d + 0.05);
  },
  swoosh(t, v = 0.12, d = 0.35, f0 = 400, f1 = 3000) {
    const s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter(); s.buffer = noiseBuf();
    f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d);
    env(g, t, d * 0.4, v, d * 0.6); s.connect(f).connect(g).connect(AC.destination); s.start(t); s.stop(t + d + 0.05);
  },
  slide(t, f0, f1, d, v = 0.08, type = 'sine') {
    const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
    env(g, t, 0.01, v, d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + 0.05);
  },
};
// songs: 8 steps per bar, 4 bars; chords give the bass root; melody is MIDI notes or 0 for rest
const SONGS = {
  board: { bpm: 112, chords: [48, 45, 41, 43], mel: [72, 0, 76, 79, 76, 0, 74, 72, 69, 0, 72, 76, 74, 0, 72, 69, 65, 0, 69, 72, 77, 0, 76, 74, 74, 0, 71, 67, 74, 76, 74, 0],
    mel2: [84, 0, 79, 0, 76, 0, 79, 81, 81, 0, 76, 0, 72, 0, 76, 0, 77, 0, 72, 0, 69, 0, 72, 74, 74, 0, 79, 0, 71, 72, 74, 0],
    kick: 'x...x...', wood: '..x...x.', shake: '.x.x.x.x', bass: 'x.x.x.x.' },
  title: { bpm: 96, chords: [48, 43, 45, 41], mel: [76, 0, 0, 79, 76, 0, 72, 0, 74, 0, 0, 79, 74, 0, 71, 0, 72, 0, 0, 76, 72, 0, 69, 0, 69, 0, 72, 74, 77, 0, 76, 0],
    kick: 'x.......', wood: '....x...', shake: '..x...x.', bass: 'x...x...' },
  mini: { bpm: 152, chords: [48, 43, 45, 41], mel: [72, 72, 79, 0, 76, 0, 79, 76, 71, 71, 79, 0, 74, 0, 79, 74, 72, 72, 76, 0, 81, 0, 79, 76, 77, 76, 74, 72, 74, 0, 79, 0],
    kick: 'x...x.x.', wood: '..x...x.', shake: 'xxxxxxxx', bass: 'xxxxxxxx' },
};
function playMusic(name) { MUS.want = name; }
function musicTick() {
  if (TEST || !AC) return;
  if (!MUS.gain) { MUS.gain = AC.createGain(); MUS.gain.gain.value = 0.55; MUS.gain.connect(AC.destination); }
  if (MUS.want !== MUS.cur) { MUS.cur = MUS.want; MUS.step = 0; MUS.next = AC.currentTime + 0.05; MUS.loop = 0; }
  const S = SONGS[MUS.cur]; if (!S) return;
  MUS.gain.gain.value = MUS.muted ? 0 : 0.55;
  const dt = 60 / S.bpm / 2 / (MUS.rate || 1);       // MUS.rate: the final ten seconds speed the band up
  while (MUS.next < AC.currentTime + 0.15) {
    const i = MUS.step % 32, bar = Math.floor(i / 8), k = i % 8, t = MUS.next, G = MUS.gain;
    const mel = (S.mel2 && MUS.loop % 2 === 1) ? S.mel2 : S.mel;
    const mini = MUS.cur.startsWith('mini');
    if (mel[i]) INST.box(mtof(mel[i]), t, 0.13, G, mini ? 0.35 : 0.8);
    if (S.bass[k] === 'x') INST.bass(mtof(S.chords[bar] - 12 + (k === 4 || k === 6 && mini ? 7 : 0)), t, 0.2, G, mini ? 0.16 : 0.3);
    if (S.kick[k] === 'x') INST.kick(t, 0.28, G);
    if (S.wood[k] === 'x') INST.wood(t, 0.09, G, k === 6 ? 1300 : 1050);
    if (S.shake[k] === 'x') INST.shake(t, 0.035, G);
    if (k === 0 && !mini) INST.box(mtof(S.chords[bar] + 12), t, 0.05, G, 1.2);
    MUS.next += dt; MUS.step++; if (MUS.step % 32 === 0) MUS.loop++;
  }
}
addEventListener('keydown', e => { if (e.code === 'KeyM') MUS.muted = !MUS.muted; });

// sound effects from the same band
Object.assign(SFX, {
  hop: () => INST.wood(AC.currentTime, 0.1, null, 900 + Math.random() * 300),
  coin: () => { const t = AC.currentTime; INST.box(mtof(88), t, 0.15, null, 0.4); INST.box(mtof(93), t + 0.07, 0.15, null, 0.5); },
  lose: () => INST.slide(AC.currentTime, 500, 180, 0.35, 0.08, 'triangle'),
  fan: () => { const t = AC.currentTime; [79, 83, 86, 91].forEach((m, i) => INST.box(mtof(m), t + i * 0.05, 0.12, null, 0.5)); },
  sel: () => INST.wood(AC.currentTime, 0.08, null, 1400),
  ok: () => { const t = AC.currentTime; INST.box(mtof(76), t, 0.14, null, 0.3); INST.box(mtof(83), t + 0.06, 0.14, null, 0.4); },
  no: () => INST.wood(AC.currentTime, 0.1, null, 500),
  bump: () => { const t = AC.currentTime; INST.kick(t, 0.45); INST.shake(t, 0.15, null, 0.08, 1500); },
  dash: () => INST.swoosh(AC.currentTime, 0.09, 0.18, 600, 2500),
  fall: () => INST.slide(AC.currentTime, 900, 160, 0.7, 0.09),
  event: () => { const t = AC.currentTime; INST.kick(t, 0.6); INST.kick(t + 0.12, 0.4); INST.shake(t, 0.2, null, 0.5, 800); },
  go: () => { const t = AC.currentTime; INST.box(mtof(84), t, 0.2, null, 0.6); INST.box(mtof(91), t, 0.12, null, 0.6); },
  tick: () => INST.wood(AC.currentTime, 0.14, null, 800),
  win: () => { const t = AC.currentTime; [72, 76, 79, 84, 79, 84].forEach((m, i) => { INST.box(mtof(m), t + i * 0.13, 0.18, null, 0.8); if (i % 2 === 0) INST.bass(mtof(m - 24), t + i * 0.13, 0.2); }); INST.kick(t + 0.65, 0.4); },
  suck: () => INST.swoosh(AC.currentTime, 0.12, 0.6, 3000, 300),
  whoosh: () => INST.swoosh(AC.currentTime, 0.14, 0.32),
  punch: () => { const t = AC.currentTime; INST.kick(t, 0.55); INST.shake(t, 0.22, null, 0.07, 1400); INST.wood(t, 0.06, null, 420); },
  kick: () => { const t = AC.currentTime; INST.kick(t, 0.7); INST.kick(t + 0.05, 0.4); INST.shake(t, 0.3, null, 0.12, 900); },
  thud: () => { const t = AC.currentTime; INST.kick(t, 0.5); INST.wood(t, 0.08, null, 300); },
});
