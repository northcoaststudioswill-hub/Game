'use strict';
// Starhaven (3D): sound, all synthesized. Short effects, a wind that never quite stops Below, and the low star's
// one held note, louder the nearer she is.
(function (S) {
  const A = S.audio = { on: true };
  let ac = null, master = null, wind = null, hum = null, sfxBus = null;
  A.setVolumes = function () { if (!ac) return; if (sfxBus) sfxBus.gain.value = S.settings.sfx; if (musGain) musGain.gain.setTargetAtTime(S.settings.music, ac.currentTime, 0.2); };
  A.unlock = function () {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ac.createGain(); master.gain.value = 0.7; master.connect(ac.destination);
    sfxBus = ac.createGain(); sfxBus.gain.value = S.settings.sfx; sfxBus.connect(master);   // effects and the wind go through here; the music through its own
    // the wind: brown noise through a slowly wandering band-pass
    const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0); let last = 0;
    for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = 0.6;
    wind = ac.createGain(); wind.gain.value = 0.0; src.connect(bp); bp.connect(wind); wind.connect(sfxBus); src.start(); A.windF = bp.frequency;
    // the low star's note
    const o = ac.createOscillator(), o2 = ac.createOscillator(); o.type = 'sine'; o2.type = 'sine'; o.frequency.value = 392; o2.frequency.value = 588.5;
    hum = ac.createGain(); hum.gain.value = 0; o.connect(hum); o2.connect(hum); hum.connect(sfxBus); o.start(); o2.start();
  };
  const music = () => { if (!musGain) { musGain = ac.createGain(); musGain.gain.value = S.settings.music; musGain.connect(master); } return musGain; };
  A.graph = () => ac ? { ac, out: master, sfx: sfxBus, mus: music() } : null;   // for the voices (voice.js), which have a way out of their own
  A.duck = function (on) { if (ac && musGain) musGain.gain.setTargetAtTime(S.settings.music * (on ? 0.45 : 1), ac.currentTime, on ? 0.12 : 0.5); };   // the music steps back while somebody speaks
  A.ambience = function (windAmt, humAmt, t) {
    if (!ac) return; const now = ac.currentTime;
    wind.gain.setTargetAtTime(windAmt * 0.16, now, 0.5); hum.gain.setTargetAtTime(humAmt * 0.05, now, 0.3);
    A.windF.setTargetAtTime(380 + Math.sin(t * 0.21) * 160 + Math.sin(t * 0.07) * 90, now, 0.8);
  };
  // a harp: plucked notes from a pentatonic scale, soft and bright, with a faint octave above
  const PENTA = [392, 440, 523.25, 587.33, 659.25, 784, 880, 1046.5];
  A.harp = function (i, vol) { const f = PENTA[((i % 8) + 8) % 8]; tone(f, 1.6, 'triangle', 0.03 * (vol == null ? 1 : vol)); tone(f * 2, 0.9, 'sine', 0.008 * (vol == null ? 1 : vol)); };
  A.discord = function () { [392, 415.3, 554.4].forEach((f, i) => tone(f, 1.2, 'sawtooth', 0.025, -40, i * 0.03)); };
  function tone(f, dur, type, vol, slide, delay) {
    if (!ac || !A.on) return; const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.08, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + dur + 0.05);
  }
  function hiss(dur, vol, f0, f1, delay) {
    if (!ac || !A.on) return; const t = ac.currentTime + (delay || 0), n = ac.sampleRate * dur, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = 1.2;
    const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t);
  }
  A.sfx = function (n) {
    if (!ac || !A.on || S.sound.fx(n === 'step' ? 'step-' + (A.surface || 'snow') : n)) return;   // (recorded: sound.js; made here if not)
    switch (n) {
      case 'step':   // footsteps by surface: snow crunches, stone clicks, glass rings, grass whispers
        if (A.surface === 'stone') { tone(180, 0.05, 'triangle', 0.025, -60); hiss(0.03, 0.03, 3000); }
        else if (A.surface === 'glass') { tone(1600 + Math.random() * 400, 0.12, 'sine', 0.012); hiss(0.03, 0.02, 5000); }
        else if (A.surface === 'wood') { tone(120, 0.06, 'triangle', 0.035, -40); hiss(0.03, 0.02, 1200); }
        else if (A.surface === 'sand') hiss(0.09, 0.03, 1100, 500);
        else if (A.surface === 'grass') hiss(0.06, 0.025, 2600, 1800);
        else hiss(0.07, 0.05, 1800, 900);
        break;
      case 'swing': hiss(0.14, 0.09, 2400, 5200); break;
      case 'hit': tone(180, 0.12, 'square', 0.07, -90); hiss(0.08, 0.08, 900); break;
      case 'snap': tone(620, 0.05, 'square', 0.05, -380); hiss(0.05, 0.09, 3400, 1500); tone(170, 0.16, 'sawtooth', 0.04, -60, 0.02); break;   // jaws shutting on nothing: a wolf's feint
      case 'yip': tone(620, 0.09, 'triangle', 0.06, 420); tone(700, 0.13, 'triangle', 0.06, 560, 0.13); break;                         // one wolf to another: your turn
      case 'whet': tone(880, 0.6, 'sine', 0.03, 1100); tone(1330, 0.6, 'triangle', 0.012, 1500, 0.04); hiss(0.55, 0.03, 2600, 7000); break;   // glass drawn against glass, rising
      case 'whirl': hiss(0.34, 0.12, 1600, 6200); tone(1500, 0.3, 'sine', 0.03, 900); hiss(0.2, 0.05, 5200, 2200, 0.16); break;         // and let go, all the way round
      case 'scrape': hiss(0.34, 0.09, 520, 190); tone(74, 0.3, 'sawtooth', 0.045, -22); break;                                          // a brute's foot, raking the ground
      case 'drag': hiss(0.7, 0.07, 1500, 3600); tone(210, 0.7, 'sawtooth', 0.018, 130); break;                                          // a drowned sword, dragged back along the floor
      case 'crash': tone(48, 0.7, 'sine', 0.16, -18); hiss(0.35, 0.14, 1400, 200); for (let i = 0; i < 4; i++) tone(260 + Math.random() * 220, 0.09, 'square', 0.028, -140, 0.03 + i * 0.05); hiss(0.8, 0.06, 700, 120, 0.12); break;   // a burnt door, meeting a wall
      case 'bump': tone(80, 0.24, 'sine', 0.12, -34); hiss(0.14, 0.08, 620, 180); break;                                               // something thrown, meeting something that does not move
      case 'hurt': tone(240, 0.25, 'sawtooth', 0.06, -150); break;
      case 'roll': hiss(0.22, 0.06, 700, 300); break;
      case 'draw': tone(300, 0.4, 'triangle', 0.03, 120); break;
      case 'loose': hiss(0.12, 0.1, 3000, 1200); tone(520, 0.08, 'triangle', 0.04, -200); break;
      case 'talk': tone(660, 0.05, 'triangle', 0.03); break;
      case 'ui': tone(880, 0.06, 'triangle', 0.04); break;
      case 'true': tone(1319, 0.35, 'triangle', 0.06, 0); tone(1976, 0.5, 'sine', 0.05, 0, 0.05); break;   // a true shot
      case 'chime': [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.9, 'sine', 0.05, 0, i * 0.09)); break;
      case 'word': [392, 588, 784].forEach((f, i) => tone(f, 1.8, 'sine', 0.05, 0, i * 0.25)); break;
      case 'growl': tone(90, 0.5, 'sawtooth', 0.05, -30); hiss(0.4, 0.03, 300); break;
      case 'yelp': tone(700, 0.18, 'square', 0.05, 400); break;
      case 'snare': tone(420, 0.1, 'triangle', 0.05, 200); break;
      case 'caw': tone(520, 0.18, 'sawtooth', 0.02, -260); tone(480, 0.16, 'sawtooth', 0.018, -240, 0.22); break;   // a crow, far off
      case 'chirp': tone(2600, 0.06, 'sine', 0.018, 600); tone(3000, 0.05, 'sine', 0.015, 400, 0.09); break;
      case 'crack': tone(1400, 0.06, 'square', 0.04, -900); hiss(0.18, 0.07, 4200, 1500); tone(900, 0.05, 'square', 0.03, -600, 0.09); break;   // ice giving
      case 'thud': tone(70, 0.6, 'sine', 0.12, -40); hiss(0.5, 0.09, 400, 120); break;
      case 'howl': tone(300, 1.6, 'sawtooth', 0.04, 260); tone(302, 1.6, 'sine', 0.05, 250, 0.05); break;
      case 'stair': for (let i = 0; i < 12; i++) tone(262 * Math.pow(2, i / 12), 0.5, 'sine', 0.035, 0, i * 0.18); break;
      case 'creak': tone(140, 0.35, 'sawtooth', 0.012, 60); hiss(0.25, 0.02, 600, 900); break;                           // a bow at half draw
      case 'twang': tone(196, 0.4, 'triangle', 0.06, -60); tone(392, 0.2, 'sine', 0.025, -120); break;                      // the string, let go
      case 'thunk': tone(110, 0.14, 'square', 0.06, -50); hiss(0.07, 0.07, 1600); tone(660, 0.06, 'triangle', 0.025, 0, 0.01); break;   // an arrow, landing in something
      // the ash that walks
      case 'ashRise': hiss(0.7, 0.07, 200, 1400); tone(60, 0.7, 'sine', 0.08, 30); break;                                   // something getting up out of the ground
      case 'emberCharge': hiss(0.7, 0.04, 600, 3200); tone(220, 0.7, 'triangle', 0.02, 440); break;                       // a wisp drawing breath
      case 'spit': tone(900, 0.08, 'square', 0.035, -500); hiss(0.25, 0.07, 2600, 800); break;                              // and spitting
      case 'deflect': tone(1320, 0.18, 'sine', 0.05, 900); tone(1980, 0.12, 'triangle', 0.02, 600, 0.03); hiss(0.06, 0.05, 6000); break;
      case 'stomp': tone(55, 0.3, 'sine', 0.07, -15); hiss(0.18, 0.04, 300, 120); break;                                   // a brute's foot
      case 'slam': tone(45, 0.9, 'sine', 0.16, -20); tone(90, 0.4, 'triangle', 0.06, -50); hiss(0.8, 0.12, 900, 90); break;
      case 'clang': [523, 829, 1187].forEach((f, i) => tone(f, 0.45 - i * 0.08, 'square', 0.025, -40, i * 0.005)); hiss(0.08, 0.06, 5000); break;   // a cut on a burnt door
      case 'crumble': hiss(1.0, 0.08, 1800, 160); for (let i = 0; i < 5; i++) tone(120 + i * 30, 0.15, 'triangle', 0.02, -60, i * 0.11); break;
      case 'ward': [523.25, 659.25, 784, 1046.5].forEach((f, i) => tone(f, 1.4, 'sine', 0.035, 0, i * 0.04)); hiss(0.5, 0.03, 4000, 7000); break;   // paint, becoming light
      case 'wardBurn': tone(330, 0.3, 'sawtooth', 0.03, -120); hiss(0.4, 0.08, 3000, 600); break;
      case 'pop': tone(900 + Math.random() * 900, 0.03, 'square', 0.012, -500); hiss(0.05, 0.03, 2400); break;              // a log in the hearth
      case 'crackle': for (let i = 0; i < 4; i++) hiss(0.02, 0.02 + Math.random() * 0.02, 1800 + Math.random() * 2500, 0, i * (0.03 + Math.random() * 0.05)); break;
      case 'page': hiss(0.28, 0.025, 3800, 2200); break;                                                                       // a page, somewhere in the stacks
      case 'tick': tone(2200, 0.02, 'square', 0.006); tone(1700, 0.02, 'square', 0.005, 0, 0.5); break;                        // the library's clock
      case 'bell': [262, 393, 524].forEach((f, i) => tone(f, 3.2 - i * 0.6, 'sine', 0.014 - i * 0.003, 0, i * 0.01)); break;     // a bell across the city
      case 'murmur': for (let i = 0; i < 3; i++) tone(180 + Math.random() * 120, 0.18, 'triangle', 0.004, Math.random() * 40 - 20, i * 0.16); break;   // voices, far off
      case 'gust': hiss(1.6, 0.05, 300, 900); hiss(1.2, 0.02, 1200, 500, 0.3); break;
      case 'clink': tone(1250 + Math.random() * 300, 0.25, 'triangle', 0.008, -40); tone(1900, 0.15, 'sine', 0.004, 0, 0.02); break;   // steel on steel, across the yard
      case 'owl': tone(420, 0.35, 'sine', 0.012, -40); tone(400, 0.5, 'sine', 0.012, -40, 0.55); break;
      case 'rumble': tone(40, 1.4, 'sine', 0.1, 10); hiss(1.2, 0.06, 250, 80); break;                                       // a wall of ash rising or falling
    }
  };

  // her blade landing: the bite of the edge, the weight of the arm behind it (lvl 0..3, as heavy as the blow), and the
  // sound of whatever it was she hit. Never quite the same note twice
  A.hit = function (mat, lvl) {
    if (!ac || !A.on || S.sound.fx('hit-' + mat, 0.75 + lvl * 0.12, 1.06 - lvl * 0.05)) return;
    const j = 0.93 + Math.random() * 0.14; hiss(0.035, 0.055, 5200 * j, 2600); tone((168 - lvl * 16) * j, 0.11 + lvl * 0.025, 'square', 0.058 + lvl * 0.008, -80); hiss(0.07 + lvl * 0.02, 0.07 + lvl * 0.012, 950 * j, 420);
    if (lvl >= 2) { tone(66 * j, 0.32, 'sine', 0.12, -28); hiss(0.24, 0.07, 420, 120, 0.012); }
    if (mat === 'glass') { tone(2150 * j, 0.16, 'triangle', 0.02, -500, 0.012); tone(3200 * j, 0.1, 'sine', 0.014, -700, 0.03); hiss(0.1, 0.045, 6400, 3600, 0.015); }
    else if (mat === 'ash') hiss(0.18, 0.075, 640 * j, 190, 0.01);
    else if (mat === 'iron') { tone(910 * j, 0.2, 'square', 0.013, -50, 0.004); tone(1370 * j, 0.14, 'triangle', 0.012, -60, 0.008); hiss(0.2, 0.035, 1700, 700, 0.03); }
  };

  // ---- the score: each place has its own, made of a soft pad on a slow chord progression and a few plucked notes
  // over it, scheduled a little ahead of the audio clock. Changes of place crossfade.
  const N = s => 440 * Math.pow(2, s / 12);   // semitones from A4
  const SCORES = {
    hollowmere: { chords: [[-9, -5, -2], [-14, -10, -7], [-12, -9, -5], [-7, -3, 0]], mel: [3, 5, 7, 10, 7, 5, 3, 0], beat: 0.72, padV: 0.016, melV: 0.018, wave: 'triangle' },
    wood:       { chords: [[-12, -9, -5], [-16, -12, -9], [-14, -11, -7], [-12, -8, -5]], mel: [0, 3, 7, null, 5, 3, null, -2], beat: 0.95, padV: 0.014, melV: 0.013, wave: 'sine' },
    dawnhold:   { chords: [[-5, -1, 2], [0, 4, 7], [-3, 0, 4], [-7, -3, 0]], mel: [7, 9, 11, 14, 12, 11, 9, 7, 4, 7], beat: 0.42, padV: 0.013, melV: 0.02, wave: 'triangle' },
    umbra:      { chords: [[-24, -18, -13], [-25, -19, -14]], mel: [11, null, 6, null, null, 13, null, 1], beat: 1.3, padV: 0.02, melV: 0.011, wave: 'sine' },
    ashyard:    { chords: [[-21, -17, -14], [-22, -18, -14], [-24, -21, -17], [-19, -16, -12]], mel: [3, null, 2, null, -2, null, 0, null], beat: 1.0, padV: 0.017, melV: 0.009, wave: 'sine' },
    warden:     { chords: [[-21, -17, -14], [-23, -19, -16], [-24, -21, -17], [-22, -18, -15]], mel: [3, 2, 3, 7, 5, 3, 2, -2], beat: 0.36, padV: 0.015, melV: 0.014, wave: 'sawtooth', pulse: 0.03 },
    vault:      { chords: [[-17, -13, -10], [-15, -12, -8], [-19, -15, -12], [-14, -10, -7]], mel: [5, null, 3, 7, null, 5, 2, null], beat: 1.05, padV: 0.016, melV: 0.012, wave: 'sine' },
    tide:       { chords: [[-5, -1, 2], [-10, -6, -3], [-8, -5, -1], [-3, 1, 4]], mel: [7, 9, 7, 4, null, 2, 4, 7, 9, null], beat: 0.62, padV: 0.014, melV: 0.016, wave: 'triangle' },
    tidefight:  { chords: [[-17, -13, -10], [-15, -12, -8], [-19, -15, -12], [-14, -10, -7]], mel: [5, 3, 5, 7, 8, 7, 5, 3], beat: 0.4, padV: 0.015, melV: 0.014, wave: 'sawtooth', pulse: 0.03 },
    house:      { chords: [[-9, -5, -2], [-14, -10, -7], [-12, -8, -5], [-10, -7, -3]], mel: [0, 4, 7, 4, 5, 4, 2, null], beat: 0.9, padV: 0.014, melV: 0.013, wave: 'triangle' },
    library:    { chords: [[-14, -10, -7], [-12, -9, -5], [-17, -14, -10], [-15, -12, -8]], mel: [7, null, 5, 3, null, 2, 3, null], beat: 1.1, padV: 0.015, melV: 0.011, wave: 'sine' },
    wall:       { chords: [[-21, -17, -14], [-19, -15, -12], [-24, -21, -17], [-22, -18, -15]], mel: [3, 2, 0, 3, 7, 5, 3, 2], beat: 0.38, padV: 0.015, melV: 0.014, wave: 'sawtooth', pulse: 0.03 },
    roofs:      { chords: [[-16, -12, -9], [-18, -14, -11], [-13, -9, -6], [-17, -13, -10]], mel: [0, 2, 3, null, 7, 5, 3, null], beat: 0.62, padV: 0.013, melV: 0.012, wave: 'triangle', pulse: 0.015 },
    ring:       { chords: [[-9, -5, -2], [-12, -9, -5], [-7, -4, 0], [-10, -7, -3]], mel: [0, 3, 7, 3, 5, 3, 0, -2], beat: 0.5, padV: 0.013, melV: 0.015, wave: 'triangle', pulse: 0.02 },
    starhaven:  { chords: [[-9, -5, 0], [-12, -8, -5], [-14, -10, -5], [-11, -7, -4]], mel: [0, 3, 5, 3, 8, 7, 5, 3], beat: 0.8, padV: 0.014, melV: 0.0, wave: 'triangle' },
  };
  // ---- each place's own small sounds, under the music: a hearth crackles, pages turn, a bell goes across the city
  const BEDS = {
    house: [['crackle', 1.2], ['pop', 4]], library: [['page', 6], ['tick', 1.0]], starhaven: [['bell', 22], ['murmur', 5], ['chirp', 14]],
    ashyard: [['crackle', 7], ['gust', 12]], ring: [['clink', 6], ['murmur', 9]], roofs: [['gust', 7], ['bell', 30], ['owl', 26]],
    wall: [['gust', 6], ['caw', 20]], hollowmere: [['chirp', 9], ['caw', 24]], wood: [['caw', 18], ['owl', 30]], dawnhold: [['chirp', 6], ['bell', 34]] };
  const bedT = {};
  A.bedTick = function (id, dt) { if (!ac || !A.on) return; const bed = BEDS[id]; if (!bed) return;
    for (const [n, every] of bed) { const k = id + n; if (bedT[k] == null) bedT[k] = every * Math.random(); bedT[k] -= dt; if (bedT[k] <= 0) { bedT[k] = every * (0.6 + Math.random() * 0.8); A.sfx(n); } } };
  A.combat = 0;   // 0..1: when something is coming for her, a low pulse comes up under any place's music
  let cur = null, nextT = 0, step = 0, musGain = null;
  A.setMusic = function (name) {
    if (!ac || name === cur) return; cur = name; step = 0; nextT = ac.currentTime + 0.4;
    music();
    musGain.gain.cancelScheduledValues(ac.currentTime); musGain.gain.setTargetAtTime(0, ac.currentTime, 0.3); musGain.gain.setTargetAtTime(S.settings.music, ac.currentTime + 0.9, 0.8);
  };
  function note(f, dur, type, vol, t) {   // a note into the music bus, with a soft attack and a long tail
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.4, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(musGain); o.start(t); o.stop(t + dur + 0.05);
  }
  A.musicTick = function () {
    if (!ac || !A.on || !cur || !musGain) return; if (S.sound.music(cur)) { nextT = ac.currentTime + 0.3; return; } const sc = SCORES[cur]; if (!sc) return;
    if (nextT < ac.currentTime - 0.1) { const behind = Math.ceil((ac.currentTime - nextT) / sc.beat); step += behind; nextT += behind * sc.beat; }   // back from a pause (a locked screen, another app): skip the notes it missed, never try to play them all at once
    let guard = 0; while (nextT < ac.currentTime + 0.5 && guard++ < 16) {
      const bar = Math.floor(step / 8), ch = sc.chords[bar % sc.chords.length];
      if (step % 8 === 0) for (const s of ch) { note(N(s), sc.beat * 8.4, 'sine', sc.padV, nextT); note(N(s) * 1.003, sc.beat * 8.4, sc.wave, sc.padV * 0.6, nextT); }   // the pad, slightly detuned
      const pl = sc.pulse || (A.combat > 0.5 ? 0.02 : 0); if (pl && (sc.pulse || step % 2 === 0 || sc.beat < 0.7)) note(N(ch[0] - 12), Math.min(sc.beat, 0.6) * 0.85, 'triangle', step % 4 === 0 ? pl * 1.5 : pl, nextT);   // a driving low pulse, for a fight
      const m = sc.mel[step % sc.mel.length]; if (m != null && sc.melV > 0 && (step % 2 === 0 || cur === 'dawnhold')) note(N(m), sc.beat * 2.2, 'triangle', sc.melV, nextT);
      step++; nextT += sc.beat;
    }
  };
})(window.SH);
