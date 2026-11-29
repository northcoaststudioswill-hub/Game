  /* ---------------------------------------------------------------- SOUND
     Every sound is synthesised with Web Audio: no files. It starts after your first key, click or tap. M mutes. */
  const SFX = { ctx: null, master: null, noise: null, on: true };
  try { SFX.on = localStorage.getItem('greybox-sound') !== 'off'; } catch (err) { /* storage blocked */ }
  function audioUnlock() {
    if (!SFX.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        SFX.ctx = new AC();
        SFX.master = SFX.ctx.createGain(); SFX.master.gain.value = 0.6; SFX.master.connect(SFX.ctx.destination);
        const n = SFX.ctx.createBuffer(1, SFX.ctx.sampleRate, SFX.ctx.sampleRate), d = n.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        SFX.noise = n;
      } catch (err) { SFX.ctx = null; return; }
    }
    if (SFX.ctx.state === 'suspended') SFX.ctx.resume().catch(() => {});
  }
  window.addEventListener('pointerdown', audioUnlock, true);
  window.addEventListener('keydown', audioUnlock, true);
  function envelope(g, t0, dur, vol) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + Math.min(0.02, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  }
  function tone(f0, f1, dur, type, vol, delay) {
    const c = SFX.ctx, t0 = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    envelope(g, t0, dur, vol);
    o.connect(g); g.connect(SFX.master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function hiss(dur, vol, filter, f0, f1, delay) {
    const c = SFX.ctx, t0 = c.currentTime + (delay || 0), src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = SFX.noise; src.loop = true;
    f.type = filter; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    envelope(g, t0, dur, vol);
    src.connect(f); f.connect(g); g.connect(SFX.master);
    src.start(t0, Math.random() * 0.5); src.stop(t0 + dur + 0.02);
  }
  function sfx(name, k) {
    if (!SFX.on || !SFX.ctx || SFX.ctx.state !== 'running') return;
    k = k === undefined ? 1 : k;
    switch (name) {
      case 'step': hiss(0.07, 0.05 * k, 'lowpass', 900, 400); break;
      case 'pawstep': hiss(0.04, 0.025 * k, 'lowpass', 2000, 1000); break;
      case 'thud': hiss(0.14, 0.12 * k, 'lowpass', 260, 110); break;
      case 'jump': tone(260, 440, 0.12, 'triangle', 0.06 * k); break;
      case 'land': hiss(0.16, 0.05 + 0.12 * k, 'lowpass', 420, 140); break;
      case 'splash': hiss(0.5, 0.15 * k, 'bandpass', 2000, 450); break;
      case 'bark': tone(600, 380, 0.09, 'sawtooth', 0.05); hiss(0.07, 0.04, 'bandpass', 1400, 900); tone(560, 360, 0.08, 'sawtooth', 0.04, 0.15); break;
      case 'roar': tone(130, 70, 1.2, 'sawtooth', 0.08); hiss(1.1, 0.08, 'lowpass', 800, 200); break;
      case 'flap': hiss(0.2, 0.06 * k, 'lowpass', 520, 160); break;
      case 'ring': [880, 1175, 1568].forEach((f, i) => tone(f, f * 1.01, 0.28, 'sine', 0.06, i * 0.07)); break;
      case 'flag': tone(660, 662, 0.12, 'triangle', 0.07); tone(990, 992, 0.28, 'triangle', 0.07, 0.1); break;
      case 'all': [523, 659, 784, 1047].forEach((f, i) => tone(f, f * 1.01, 0.35, 'triangle', 0.07, i * 0.12)); break;
      case 'throw': hiss(0.25, 0.05, 'highpass', 600, 2600); break;
      case 'bounce': tone(720, 480, 0.06, 'sine', 0.05 * k); break;
      case 'whoosh': hiss(0.3, 0.06, 'bandpass', 380, 1500); break;
      case 'whistle': tone(1400, 2300, 0.18, 'sine', 0.05); tone(2300, 1700, 0.25, 'sine', 0.05, 0.2); break;
      case 'zip': hiss(0.7, 0.05, 'bandpass', 900, 2400); tone(300, 620, 0.7, 'sawtooth', 0.012); break;
      case 'grab': tone(220, 170, 0.06, 'square', 0.025); break;
      case 'click': tone(1200, 1200, 0.03, 'square', 0.02); break;
      case 'morph': tone(lerp(900, 300, clamp(k, 0, 1.5) / 1.5), lerp(300, 1100, clamp(k, 0, 1.5) / 1.5), 1.1, 'sine', 0.06);
        tone(1320, 2640, 1.0, 'triangle', 0.015, 0.1); hiss(1.1, 0.04, 'highpass', 3000, 7000); break;
      case 'stretch': tone(180, 620, 0.22, 'sawtooth', 0.025 * k); tone(240, 820, 0.2, 'sine', 0.04 * k); break;
      case 'snap': tone(900, 300, 0.07, 'square', 0.03 * k); hiss(0.05, 0.06 * k, 'highpass', 2000, 900); break;
      case 'pop': hiss(0.09, 0.14 * k, 'bandpass', 1800, 600); tone(500, 120, 0.08, 'sine', 0.07 * k); break;
      case 'creak': tone(140, 190, 0.32, 'sawtooth', 0.02 * k); tone(150, 120, 0.28, 'square', 0.008 * k, 0.05); break;
      case 'clang': tone(420, 400, 0.6, 'triangle', 0.07 * k); tone(1130, 1100, 0.45, 'sine', 0.035 * k); hiss(0.08, 0.08 * k, 'highpass', 3000, 1200); break;
      case 'crack': for (let i = 0; i < 4; i++) hiss(0.035, 0.09 * k, 'highpass', 2600, 1100, i * 0.07 + Math.random() * 0.03); tone(190, 80, 0.12, 'square', 0.025 * k, 0.05); break;
      case 'honk': tone(392, 392, 0.22, 'square', 0.03); tone(494, 494, 0.22, 'square', 0.025); tone(392, 392, 0.3, 'square', 0.03, 0.28); tone(494, 494, 0.3, 'square', 0.025, 0.28); break;
      case 'squeak': tone(2600, 3400, 0.07, 'sine', 0.05); tone(2900, 3600, 0.06, 'sine', 0.04, 0.1); break;
      case 'bonk': tone(240, 90, 0.2, 'sine', 0.12 * k); hiss(0.15, 0.1 * k, 'lowpass', 600, 150); break;
      case 'skid': hiss(0.38, 0.06, 'bandpass', 2600, 700); break;
      case 'boing': tone(180, 520, 0.3, 'sine', 0.08); tone(90, 260, 0.3, 'triangle', 0.04); break;
      case 'clack': tone(1600, 1100, 0.04, 'square', 0.03 * k); hiss(0.05, 0.04 * k, 'highpass', 2500, 1500); break;
      case 'thunk': hiss(0.12, 0.09 * k, 'lowpass', 380, 140); tone(140, 90, 0.1, 'sine', 0.06 * k); break;
      case 'kick': hiss(0.06, 0.07 * k, 'lowpass', 900, 300); tone(320, 180, 0.06, 'sine', 0.05 * k); break;
      case 'hiss': hiss(0.7, 0.07, 'highpass', 3000, 5000); break;
      case 'screech': tone(1900, 1300, 0.5, 'sawtooth', 0.04); tone(2400, 1600, 0.45, 'square', 0.015, 0.05); break;
    }
  }
  function toggleSound() {
    SFX.on = !SFX.on;
    try { localStorage.setItem('greybox-sound', SFX.on ? 'on' : 'off'); } catch (err) { /* storage blocked */ }
    $('bSound').textContent = SFX.on ? 'Sound: on' : 'Sound: off';
    if (SFX.on) { audioUnlock(); sfx('click'); }
  }

