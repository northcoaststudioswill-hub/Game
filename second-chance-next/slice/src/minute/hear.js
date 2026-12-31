/* MINUTE: what is heard, and what is said, in a street where nothing makes a sound. One voice at a time, in words as well as in sound.
   Runs in Node. A sequence is [seconds, cue, loudness]; 'at' says where it comes from. The sound department replaces any of them by making a cue called hear.<id>. */
const beat = (cue, n, gap, from = 0, g = 1) => Array.from({ length: n }, (_, i) => [from + i * gap, cue, g]);
const STEP_SCRAPE = [0, 1.15].flatMap(t => [[t, 'minute.step', 1], [t + 0.48, 'minute.scrape', 1]]);
export const SOUNDS = {
  own_1: { of: 'me', seq: [[0, 'minute.radio_a', 1], [0.14, 'minute.radio_b', 1], [0.27, 'minute.radio_c', 1], [0.6, 'minute.radio_b', 1], [0.74, 'minute.radio_a', 1], [1.1, 'minute.radio_c', 1.2]] },
  own_2: { of: 'eye', seq: [...beat('minute.run', 7, 0.27), [0.3, 'minute.laugh', 1], [0.52, 'minute.laugh', 1], [0.74, 'minute.laugh', 0.9], [1.0, 'minute.laugh', 0.7]] },
  own_3: { of: [2.4, 0, 10.9], seq: STEP_SCRAPE, loud: 2.2 },
  otis_1: { of: 'eye', seq: [[0, 'minute.squeak', 1], [0.24, 'minute.squeak', 0.7], [0.62, 'minute.squeak', 1], [0.86, 'minute.squeak', 0.7], [1.24, 'minute.squeak', 1]] },
  otis_2: { of: 'eye', seq: beat('minute.bowl', 5, 0.52) },
  otis_3: { of: [0.7, 0, 12.3], seq: STEP_SCRAPE, loud: 1.6 },
  iggy_1: { of: 'above', seq: Array.from({ length: 34 }, (_, i) => [i * 0.07 + (i * 7 % 5) * 0.009, 'minute.tin', 0.55 + (i * 13 % 7) * 0.09]) },
  iggy_2: { of: 'eye', seq: [[0, 'minute.breath', 1], [0.85, 'minute.breath_out', 1], [1.9, 'minute.breath', 1], [2.75, 'minute.breath_out', 1]] },
  iggy_3: { of: [0, 2, 26], seq: [[0, 'minute.gutter', 1], [0.05, 'minute.gutter_low', 1], [0.22, 'minute.gutter', 0.8], [0.5, 'minute.gutter', 0.5]], loud: 2 }
};
/* out loud, once each. The words are the writer's (barks/minute); this is when */
export const WHEN = { 'near the white shoes': 'shoes', 'near the red coat': 'red', "near the man in Otis's light": 'man_mouth', 'near five legs': 'five_legs', "near the man in Iggy's light": 'man_awning', "near Otis, in Iggy's light": 'barman', 'near himself, the second time in': 'you' };
export const OUT = { own: 'putting out his own', otis: "putting out Otis's", iggy: "putting out Iggy's" };
export function makeHear(game) {
  const { data } = game, queue = [], line = id => { const t = data.line(id); return t === id ? '' : t; }; let playing = null, pt = 0, pi = 0, gap = 0;
  const H = {
    now: null, line,
    /* who: '' for something heard. Waits its turn; front: does not */
    say(who, text, secs, voice, front) { if (!text) return; if (front) { queue.length = 0; H.now = null; gap = 0; } if (queue.length > 5) return; queue.push({ who, text, for: secs || Math.max(1.8, 0.9 + text.length * 0.055), voice, t: 0 }); },
    hush() { queue.length = 0; H.now = null; playing = null; gap = 0; }, quiet: () => !H.now && !queue.length,
    /* how many things this witness heard, and the words for the nth. The writer's captions first, the puzzle's own if there are none */
    list(l) { const out = []; for (let i = 1; i < 9; i++) { const t = line(`sound_${l.id}_${i}`); if (!t) break; out.push(t); } return out.length ? out : (l.hears || []).map(h => h.text); },
    play(id, l, me) { const s = SOUNDS[id]; if (!s) return; const own = 'hear.' + id, e = l.eye, at = s.of === 'me' ? me : s.of === 'eye' ? { x: e[0], y: e[1] - 1, z: e[2] } : s.of === 'above' ? { x: me.x, y: me.y + 2, z: me.z } : { x: s.of[0], y: s.of[1], z: s.of[2] }; if (game.sound.cues && game.sound.cues[own]) { game.sound.play(own, { at }); return; } playing = { s, at }; pt = 0; pi = 0; },
    stop() { playing = null; },
    fixed(dt) {
      if (playing) { pt += dt; const q = playing.s.seq; while (pi < q.length && q[pi][0] <= pt) { game.sound.play(q[pi][1], { at: playing.at, gain: q[pi][2] * (playing.s.loud || 1) }); pi++; } if (pi >= q.length) playing = null; }
      if (gap > 0) { gap -= dt; return; } const n = H.now; if (n) { n.t += dt; if (n.t >= n.for) { H.now = null; gap = 0.35; } return; } if (queue.length) { H.now = queue.shift(); game.bus.emit('minute.say', H.now.who, H.now.text, H.now.voice); }
    }
  };
  /* cue sequences must be in order of time */
  for (const k in SOUNDS) SOUNDS[k].seq.sort((a, b) => a[0] - b[0]); return H;
}
