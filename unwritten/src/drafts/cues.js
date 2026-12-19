// The sounds a Draft's strokes make before they land, so a stroke can be read by ear as well as by eye.
// Built from the game's own sound primitives (core/audio.js: _out, _noise, _tone); silent if those are absent.
//
//   decided  the stroke is decided and can be turned (the flicker): a dry pencil tick and a short bright note
//   pressed  a stroke pressed too hard to turn: a long low graphite rasp, falling
//   ruling   a line being ruled across the ground: a steady scrape along a straightedge
//   reach    the hand flying out along its line: a thin rising hiss
//   break    a Draft's guard broken (parried hard, or a heavy): paper creasing, a low thud

export function cue(S, kind, pos, k = 1) {
  if (!S || !S.ready || !S._out || !S._noise || !S._tone) return;
  const o = S._out(pos, 1.0 * k); if (!o) return;
  if (kind === 'decided') {
    S._noise(o, { dur: 0.025, type: 'highpass', freq: 4200, q: 0.8, gain: 0.3, attack: 0.001 });
    S._tone(o, { freq: 1320 / k, dur: 0.12, gain: 0.05, glide: 1.12 });
  } else if (kind === 'pressed') {
    S._noise(o, { dur: 0.55 * k, type: 'lowpass', freq: 700, q: 1.2, gain: 0.32, attack: 0.04, sweep: 0.6, brown: true });
    S._noise(o, { dur: 0.45 * k, type: 'bandpass', freq: 1500, q: 3, gain: 0.12, attack: 0.05, sweep: 0.5 });
    S._tone(o, { freq: 82, dur: 0.6 * k, gain: 0.14, attack: 0.06, glide: 0.7 });
  } else if (kind === 'ruling') {
    S._noise(o, { dur: 1.0 * k, type: 'bandpass', freq: 2100, q: 2.2, gain: 0.2, attack: 0.03, sweep: 0.75 });
    S._noise(o, { dur: 1.0 * k, type: 'lowpass', freq: 500, q: 0.7, gain: 0.18, attack: 0.05, brown: true });
  } else if (kind === 'reach') {
    S._noise(o, { dur: 0.22, type: 'bandpass', freq: 2600, q: 3, gain: 0.2, attack: 0.01, sweep: 1.8 });
  } else if (kind === 'break') {
    S._noise(o, { dur: 0.3, type: 'lowpass', freq: 1200, q: 0.6, gain: 0.35, attack: 0.002, brown: true });
    S._tone(o, { freq: 95, dur: 0.25, gain: 0.3, glide: 0.55 });
    S._noise(o, { t: 0.03, dur: 0.12, type: 'highpass', freq: 3800, q: 0.7, gain: 0.18 });
  }
}
