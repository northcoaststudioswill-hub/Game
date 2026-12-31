// Composed music, played live so layers can follow the game. One shared theme (THEME) runs through every place. Echo.
// A track: bpm, steps per bar, root/scale for the bells, bars of chords, and layers. layer.at = intensity at which it is fully in.
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const midi = s => { const m = /^([A-G])([#b]?)(-?\d)$/.exec(s); return N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); };
const CH = { m: [0, 3, 7], M: [0, 4, 7], 5: [0, 7, 12], s: [0, 5, 7], m7: [0, 3, 10], M9: [0, 4, 14], 6: [0, 4, 9] };
const chord = s => { const m = /^([A-G][#b]?)(\w*)$/.exec(s); return { r: midi(m[1] + '2'), iv: CH[m[2] || 'M'] }; };
// "D5:4 E5:2 -:2" = note:steps, - is a rest, | is ignored
const line = s => { let t = 0; const out = []; for (const w of s.split(/\s+/)) { if (!w || w === '|') continue; const [n, d] = w.split(':'); if (n !== '-') out.push([t, +d, midi(n)]); t += +d; } return { notes: out, len: t }; };
const pat = s => { const a = s.replace(/[ |]/g, '').split(''); return { hits: a.map((c, i) => [i, c === 'X' ? 1 : c === 'x' ? .6 : c === 'o' ? .35 : 0]).filter(h => h[1]), len: a.length }; };
const V = (inst, gain, at, o) => ({ inst, gain, at, ...o });

const CA = 'A4:6 C5:2 D5:4 E5:4 | F5:8 E5:4 C5:4 | E5:6 G5:2 E5:4 D5:4 | D5:16 | A4:6 C5:2 D5:4 E5:4 | A5:8 G5:4 E5:4 | F5:6 E5:2 D5:4 A4:4 | B4:16 | C5:6 F5:2 A5:8 | B5:6 A5:2 G5:8 | C6:6 B5:2 A5:4 E5:4 | A5:16 | A5:6 C6:2 F5:8 | G5:6 B5:2 D6:8 | B5:8 G5:4 E5:4 | A5:16';
const CB = 'A5:8 F5:4 D5:4 | E5:12 C5:4 | F5:4 G5:4 A5:4 C6:4 | B5:16 | D6:8 A5:4 F5:4 | C6:8 A5:4 C6:4 | E6:12 C6:4 | B5:16 | A5:4 C6:4 F6:8 | G6:6 D6:2 B5:8 | G5:4 B5:4 E6:8 | C6:16 | D6:6 C6:2 A5:4 F5:4 | A5:6 G5:2 F5:4 A5:4 | B5:8 D6:8 | G6:16';
const WB = 'D5:4 G5:2 Bb5:6 | A5:4 F5:2 D5:6 | E5:4 G5:2 C6:4 Bb5:2 | A5:12 | Bb5:4 A5:2 F5:4 D5:2 | C5:4 F5:2 A5:6 | G5:4 E5:2 C5:4 E5:2 | D5:12 | G5:4 D5:2 Bb4:4 D5:2 | F5:4 D5:2 A4:6 | Bb4:4 D5:2 F5:4 G5:2 | G5:6 E5:6 | D5:4 F5:2 Bb5:4 G5:2 | E5:4 C5:2 A4:6 | D5:12 | -:12';
const HB = 'D3:12 Eb3:4 | D3:8 A2:8 | G3:12 Ab3:4 | G3:8 D3:8 | Bb3:8 A3:4 F3:4 | D4:12 Bb3:4 | C4:8 G3:4 E3:4 | C4:16 | D4:6 C4:2 A3:8 | C4:6 A3:2 F3:8 | Bb3:6 A3:2 G3:8 | F3:6 D3:2 Bb2:8 | G3:4 A3:4 Bb3:4 C4:4 | D4:8 Bb3:8 | C#4:16 | E4:16';

const DA = 'B5:6 E6:10 | -:16 | D6:6 B5:4 G5:6 | -:16 | E6:6 D6:2 A5:8 | -:16 | F#5:6 A5:4 D6:6 | B5:16 | G6:6 E6:10 | -:16 | E6:4 D6:4 G5:8 | -:16 | A5:6 C6:2 E6:8 | D6:6 B5:2 F#5:8 | E5:16 | -:16';

export const TRACKS = {
  title: { vol: 0.95, bpm: 48, steps: 12, root: 62, scale: 'major', bars: 16, chords: 'D Bm G D | D Bm7 G As | G A F#m Bm | G D As D'.split(/[ |]+/), layers: [
    V('pad', .16, 0, { pad: 1, oct: 12 }), V('bass', .22, 0, { bass: 'X.....o.....' }), V('harp', .13, 0, { arp: [0, 1, 2, 3, 4, 3], every: 2, oct: 24 }),
    V('box', .24, 0, { mel: line('A5:4 D6:2 E6:2 F#6:4 | E6:4 D6:2 B5:6 | D6:4 E6:2 B5:4 A5:2 | A5:12 | A5:4 D6:2 E6:2 F#6:4 | A6:4 F#6:2 E6:4 D6:2 | B5:4 D6:2 E6:4 D6:2 | D6:12 | B5:4 D6:2 G6:6 | E6:4 C#6:2 A5:6 | A5:4 C#6:2 F#6:4 E6:2 | D6:12 | B5:4 D6:2 G6:4 F#6:2 | F#6:4 D6:2 A5:6 | G5:4 A5:2 D6:4 E6:2 | D6:12') }),
    V('strings', .07, 0, { sus: 1, bars: [8, 16], start: 8, mel: line('G4:12 | A4:12 | F#4:12 | F#4:12 | G4:12 | A4:12 | D4:12 | D4:12') }), V('reed', .05, 0, { sus: 1, bars: [4, 8], start: 4, mel: line('F#4:12 | D4:12 | B4:6 G4:6 | E4:12') })] },
  wrecks: { vol: 0.68, bpm: 92, steps: 12, root: 62, scale: 'minor', bars: 32, chords: 'Dm C Bb Am | Dm C Gm Am | F C Gm Dm | Bb C Dm Dm | Gm Dm C F | Bb F C Dm | Gm Dm Bb C | Bb Am Dm Dm'.split(/[ |]+/), layers: [
    V('pad', .12, 0, { pad: 1, oct: 12 }), V('bass', .42, 0, { bass: 'X..o..x.....' }), V('bouz', .2, 0, { arp: [0, 2, 1, 3, 2, 1], every: 2, oct: 24 }),
    V('taiko', .34, .25, { pat: pat('X.....x..o..X.....x.o.o.') }), V('rim', .12, .25, { pat: pat('...x..o..x.o') }), V('shaker', .1, .5, { pat: pat('x.oX.ox.oX.o') }),
    V('reed', .1, 0, { sus: 1, bars: [0, 16], mel: line('A4:4 D5:2 E5:2 F5:4 | E5:4 C5:2 G4:6 | D5:4 F5:2 D5:4 C5:2 | A4:12 | A4:4 D5:2 E5:2 F5:4 | G5:4 E5:2 C5:6 | Bb4:4 D5:2 G5:4 F5:2 | E5:12 | F5:4 A5:2 A5:2 G5:4 | G5:4 E5:2 C5:6 | D5:4 G5:2 Bb5:4 A5:2 | F5:6 D5:6 | D5:4 F5:2 Bb5:4 A5:2 | G5:4 E5:2 C5:4 E5:2 | D5:12 | -:12') }),
    V('piano', .16, 0, { bars: [16, 32], start: 16, mel: line(WB) }), V('strings', .11, .3, { sus: 1, bars: [16, 32], start: 16, mel: line(WB) }),
    V('strings', .1, .65, { sus: 1, bars: [0, 16], mel: line('D4:12 | E4:12 | D4:12 | C4:12 | D4:12 | E4:12 | D4:12 | E4:12 | F4:12 | G4:12 | G4:12 | F4:12 | F4:12 | G4:12 | A4:6 F4:6 | D4:12') })] },
  cathedral: { vol: 0.7, bpm: 120, steps: 16, root: 57, scale: 'minor', bars: 32, chords: 'Am F C G | Am F Dm Em | F G Am Am | F G Em Am | Dm Am F G | Dm F Am Em | F G Em Am | Dm F G G'.split(/[ |]+/), layers: [
    V('organ', .1, 0, { pad: 1, oct: 12 }), V('harp', .2, 0, { arp: [0, 1, 2, 3, 4, 5, 4, 3], every: 2, oct: 24 }), V('bass', .42, .1, { bass: 'X..o..x...x.o...' }),
    V('taiko', .38, .3, { pat: pat('X.....x...X.....X.....x...X..x.x') }), V('shaker', .09, .3, { pat: pat('x.o.X.o.x.o.X.oo') }), V('tom', .2, .6, { pat: pat('..x...x...x.x.x.') }),
    V('reed', .07, 0, { sus: 1, bars: [16, 32], start: 16, mel: line(CB) }), V('strings', .12, .3, { sus: 1, bars: [16, 32], start: 16, mel: line(CB) }), V('box', .12, 0, { bars: [0, 16], mel: line(CA) }),
    V('strings', .11, .15, { sus: 1, bars: [0, 16], mel: line(CA) }),
    V('strings', .08, .75, { ost: [0, 0, 1, 0, 2, 0, 1, 0], every: 2, oct: 24, short: 1 })] },
  deep: { vol: .9, bpm: 60, steps: 16, root: 64, scale: 'minor', bars: 16, chords: 'Em7 Em7 CM9 CM9 | Am7 Am7 Bm7 B5 | Em7 Em7 CM9 CM9 | Am7 Bm7 Em7 Em7'.split(/[ |]+/), layers: [
    V('pad', .15, 0, { pad: 1, oct: 12 }), V('lowbell', .16, 0, { root: 64, oct: 0, note: 40 }), V('bass', .28, 0, { bass: 'X.........o.....' }),
    V('box', .22, 0, { mel: line(DA) }), V('bell', .07, 0, { lag: 6, pan: .7, wet: 1.3, mel: line(DA) }), V('box', .045, 0, { lag: 11, pan: -.8, wet: 1.6, mel: line(DA) }),
    V('tom', .16, .3, { pat: pat('x.o.............') }), V('harp', .15, .3, { arp: [0, 2, 4, 3, 5, 4, 2, 1], every: 2, oct: 24 }), V('strings', .1, .3, { sus: 1, mel: line('E4:16 | G4:16 | G4:16 | E4:16 | C5:16 | A4:16 | F#4:16 | B4:16 | E5:16 | D5:16 | G4:16 | E4:16 | C5:16 | D5:16 | B4:16 | G4:16') })] },
  hermit: { vol: 0.46, bpm: 140, steps: 16, root: 62, scale: 'minor', bars: 32, chords: 'Dm Dm Bb C | Dm Dm Gm A5 | Bb C Dm Dm | Gm Bb A5 A5 | Dm Dm Gm Gm | Bb Bb C C | Dm F Gm Bb | Gm Gm A5 A5'.split(/[ |]+/), layers: [
    V('taiko', .5, 0, { pat: pat('X..x..x.X..x..x.X..x..x.X.xxX.x.') }), V('bass', .5, 0, { bass: 'X.XoX.XoX.XoX.Xo' }), V('lowbell', .3, 0, { root: 32, oct: 0 }),
    V('brass', .14, .2, { sus: 1, bars: [16, 32], start: 16, mel: line(HB) }), V('brass', .13, .2, { sus: 1, bars: [0, 16], mel: line('D3:6 F3:2 E3:4 D3:4 | D3:6 A3:2 G3:4 F3:4 | Bb2:6 D3:2 F3:8 | E3:6 G3:2 C3:8 | D3:6 F3:2 E3:4 D3:4 | A3:6 F3:2 D3:8 | G3:6 Bb3:2 A3:4 G3:4 | A3:16 | Bb3:6 A3:2 F3:8 | C4:6 Bb3:2 G3:8 | D4:6 C4:2 A3:4 F3:4 | D3:16 | G3:6 Bb3:2 D4:8 | F4:6 D4:2 Bb3:8 | E4:8 A3:8 | A3:16') }),
    V('anvil', .11, .35, { pat: pat('....x.......x..x') }), V('marimba', .22, .4, { ost: [0, 2, 1, 2, 3, 2, 1, 2], every: 1, oct: 24 }), V('shaker', .12, .4, { pat: pat('xoXoxoXoxoXoxoXX') }),
    V('strings', .1, .7, { ost: [3, 3, 4, 3, 5, 4, 3, 2], every: 2, oct: 24, short: 1 })] },
  breach: { vol: 1, bpm: 36, steps: 12, root: 62, scale: 'major', bars: 16, chords: 'DM9 GM9 Bm7 GM9 | DM9 A6 GM9 D | Bm7 F#m GM9 D | Em7 A6 GM9 DM9'.split(/[ |]+/), layers: [
    V('pad', .2, 0, { pad: 1, oct: 24 }), V('piano', .22, 0, { arp: [0, 2, 1, 3, 5, 4], every: 2, oct: 24 }), V('strings', .08, 0, { pad: 1, oct: 12 }),
    V('box', .2, 0, { mel: line('A6:4 D7:2 E7:2 F#7:4 | E7:4 D7:2 B6:6 | D7:4 E7:2 B6:4 A6:2 | A6:12 | A6:4 D7:2 E7:2 F#7:4 | E7:4 C#7:2 A6:6 | B6:4 D7:2 E7:4 D7:2 | D7:12 | F#6:6 D6:6 | C#6:12 | B5:4 D6:2 F#6:6 | A5:12 | G6:4 F#6:2 D6:6 | E6:4 C#6:2 B5:6 | B5:4 A5:2 D6:6 | D6:12') })] },
  ending: { vol: 0.85, bpm: 60, steps: 12, root: 62, scale: 'major', once: 24, chords: 'D Bm G D | D Bm7 G As | D Bm G A | F#m Bm G A | D Bm G D | G A D D'.split(/[ |]+/), build: 1, layers: [
    V('box', .26, 0, { bars: [0, 24], mel: line('A5:4 D6:2 E6:2 F#6:4 | E6:4 D6:2 B5:6 | D6:4 E6:2 B5:4 A5:2 | A5:12 | A5:4 D6:2 E6:2 F#6:4 | A6:4 F#6:2 E6:4 D6:2 | B5:4 D6:2 E6:4 D6:2 | E6:12 ') }),
    V('pad', .16, 0, { bars: [2, 24], pad: 1, oct: 12 }), V('piano', .2, 0, { bars: [4, 24], arp: [0, 1, 2, 3, 4, 3], every: 2, oct: 24 }), V('bass', .4, 0, { bars: [8, 22], bass: 'X..o..x.....' }),
    V('taiko', .36, 0, { bars: [8, 22], pat: pat('X.....x..o..X.....x.o.o.') }), V('shaker', .09, 0, { bars: [10, 22], pat: pat('x.oX.ox.oX.o') }),
    V('strings', .12, 0, { bars: [8, 22], start: 8, sus: 1, mel: line('F#5:4 A5:2 B5:2 A5:4 | F#5:4 D5:2 F#5:6 | G5:4 B5:2 D6:4 B5:2 | A5:6 C#6:6 | C#6:4 A5:2 F#5:6 | D6:4 B5:2 F#5:6 | G5:4 B5:2 E6:4 D6:2 | C#6:6 E6:6 | F#6:4 E6:2 D6:6 | D6:4 B5:2 F#5:6 | B5:4 D6:2 G6:4 E6:2 | F#6:12 | G6:4 E6:2 B5:6 | E6:4 C#6:2 A5:6 | D6:12 | D6:12') }),
    V('bell', .16, 0, { bars: [15, 24], start: 16, mel: line('A5:4 D6:2 E6:2 F#6:4 | E6:4 D6:2 B5:6 | D6:4 E6:2 B5:4 A5:2 | A5:12 | B5:4 D6:2 E6:4 G6:2 | F#6:4 E6:2 C#6:6 | D6:12 | -:12') })] },
};
const tone = (c, i) => c.r + c.iv[((i % 3) + 3) % 3] + 12 * Math.floor(i / 3);

export function playTrack(ctx, bank, id, dest, t0 = ctx.currentTime + 0.1, { stem = null, room = null } = {}) {
  const T = TRACKS[id], sec = 60 / T.bpm / (T.steps === 16 ? 4 : 6),   // 12 steps = a 6/8 bar: two beats of six sixteenths
     chords = T.chords.map(s => s === 'As' ? { r: midi('A2'), iv: CH.s } : chord(s));
  const SEND = { pad: .5, organ: .7, strings: .5, reed: .45, box: .55, bell: .6, harp: .4, piano: .45, bouz: .25, marimba: .3, brass: .4, anvil: .4, rim: .35, taiko: .22, tom: .3, lowbell: .5, bass: .05, shaker: .12 }, PAN = { harp: -.35, bouz: .35, box: .2, piano: -.15, marimba: .4, shaker: .45, rim: -.5, tom: -.3, anvil: .55, reed: .12, bell: -.2 };
  const layers = T.layers.filter(l => !stem || (stem === 'calm') === (l.at <= 0)).map(l => { const g = ctx.createGain(); g.gain.value = stem || l.at <= 0 ? 1 : 0;
    if (room) { const p = ctx.createStereoPanner(), w = ctx.createGain(); p.pan.value = l.pan ?? PAN[l.inst] ?? 0; w.gain.value = l.wet ?? SEND[l.inst] ?? .3; g.connect(p); p.connect(dest); p.connect(w); w.connect(room); } else g.connect(dest); return { ...l, g, want: stem || l.at <= 0 ? 1 : 0 }; }); let step = 0, live = true; const play = room ? (n, m, t, o) => { if (n === 'pad' || n === 'strings' || n === 'brass' || n === 'organ') for (const c of [-7, 6]) bank.note(n, m, t, { ...o, gain: o.gain * .62, cents: c }); else bank.note(n, m, t + Math.random() * .008, { ...o, gain: o.gain * (.9 + Math.random() * .2) }); } : (n, m, t, o) => bank.note(n, m, t, o);
  function at(step, t) {
    const bar = Math.floor(step / T.steps), s = step % T.steps, ch = chords[bar % chords.length]; if (T.once && bar >= T.once) { live = false; return; }
    const rel = T.bars ? bar % T.bars : bar;
    for (const l of layers) {
      if (l.want === 0) continue; if (l.bars && (rel < l.bars[0] || rel >= l.bars[1])) continue; const o = l.oct || 0, w = t + (l.pad ? 0 : Math.random() * .006);
      if (l.pad) { if (s === 0) for (const iv of [0, 1, 2]) play(l.inst, tone(ch, iv) + o, w, { gain: l.gain, dur: T.steps * sec - .1, attack: .35, release: .5, dest: l.g }); }
      else if (l.bass) { const c = l.bass[s % l.bass.length]; if (c !== '.') play(l.inst, ch.r + (c === 'x' ? ch.iv[2] - 12 : 0) + (ch.r > 45 ? -12 : 0), w, { gain: l.gain * (c === 'o' ? .5 : 1), dest: l.g, dur: T.bpm > 130 ? .22 : .7, damp: true }); }
      else if (l.arp || l.ost) { const a = l.arp || l.ost; if (s % l.every === 0) { const i = s / l.every; play(l.inst, tone(ch, a[i % a.length]) + o, w, { gain: l.gain * (s % (l.every * 4) ? .7 : 1), dur: l.inst === 'harp' || l.inst === 'piano' ? 1 : l.inst === 'marimba' ? .3 : sec * l.every * .55, attack: .015, release: .06, dest: l.g, damp: true }); } }
      else if (l.pat) { const p = l.pat, k = step % p.len, h = p.hits.find(h => h[0] === k); if (h) play(l.inst, 60 + (l.inst === 'taiko' && h[1] < .5 ? 5 : 0) + (l.inst === 'rim' || l.inst === 'anvil' ? 24 : 0), w, { gain: l.gain * h[1], dest: l.g }); }
      else if (l.root) { if (step % l.root === 0) play(l.inst, l.note || 38, w, { gain: l.gain, dest: l.g }); }
      else if (l.mel) { const k = ((T.bars ? step % (T.bars * T.steps) : step) - (l.start || 0) * T.steps - (l.lag || 0)) % l.mel.len; for (const [a, d, m] of l.mel.notes) if (a === k) play(l.inst, m, w, { gain: l.gain, dur: d * sec * .92, attack: .06, release: .18, dest: l.g }); }
    }
  }
  return {
    id, T, loopSec: (T.bars || T.once) * T.steps * sec, beat: sec * (T.steps === 16 ? 4 : 6), get live() { return live; },
    pump(ahead = .25) { while (live && t0 + step * sec < ctx.currentTime + ahead) { const t = t0 + step * sec; if (t > ctx.currentTime - .02) at(step, Math.max(t, ctx.currentTime)); step++; } },
    renderAll(secs) { while (live && step * sec < secs - 1e-6) at(step, t0 + step++ * sec); },
    intensity(x, t = ctx.currentTime) { for (const l of layers) if (l.at > 0) { const w = Math.min(1, Math.max(0, (x - l.at + .15) / .15)); if (w === l.last) continue; l.last = w; if (w) l.want = w; else setTimeout(() => { if (l.last === 0) l.want = 0; }, 4000); l.g.gain.setTargetAtTime(w, t, w > .5 ? .5 : 1.6); } },   // silent layers cost nothing
    stop() { live = false; },
  };
}
export const trackInstruments = id => [...new Set(TRACKS[id].layers.map(l => l.inst))];
