// What the five new swords sound like: the swing, what they add to a hit, and the few things only they do. audio.js hands over its two
// instruments, tone and nz, and mixes the result with the rest. (t: when, p: a little out of tune, n: 0 or 1 by turns, 2 the heavy one)
export const wideSound = (tone, nz, rnd) => ({
  whoosh: {
    // water, a lot of it, moved out of the way
    oar(n, t, p) {
      nz(t, n === 2 ? 0.34 : 0.26, 210 * p, { f2: n === 1 ? 760 : 620, g: 0.24, q: 0.9, a: 0.09 });
      nz(t + 0.07, 0.2, 1100 * p, { f2: 480, g: 0.1, q: 1.4, a: 0.05 });
      if (n === 2) tone(140 * p, t, 0.3, { f2: 330, g: 0.07, a: 0.08 });
    },
    // round again, a little higher
    clapper(n, t, p, o) {
      const k = 1 + 0.09 * Math.min(6, o.r || 0);
      if (n === 2) {
        nz(t, 0.3, 380 * p, { f2: 1500, g: 0.2, q: 1.3, a: 0.12 });
        return tone(98, t + 0.05, 0.28, { f2: 196, g: 0.06, a: 0.1 });
      }
      nz(t, 0.2, 420 * p * k, { f2: 900 * k, g: 0.2, q: 2.6, a: 0.07 });
      tone(174 * k, t + 0.02, 0.2, { f2: 208 * k, g: 0.05, a: 0.07 });
    },
    // hardly anything
    reply(n, t, p) {
      nz(t, 0.055, 3600 * p * (n ? 1.12 : 1), { f2: 6200, g: 0.2, q: 2.2, a: 0.008 });
      if (n === 2) tone(1320, t + 0.02, 0.1, { f2: 1980, g: 0.035 });
    },
    question(n, t, p) {
      // it goes up at the end
      nz(t, 0.15, 900 * p, { f2: n === 2 ? 700 : 2600, g: 0.2, q: 2, a: 0.03 });
      tone((n ? 330 : 262) * p, t, 0.17, { f2: (n === 2 ? 220 : n ? 494 : 392) * p, g: 0.05, w: 'triangle', a: 0.02 });
    },
    // a breath in, and no more than that
    after(n, t, p) {
      nz(t, 0.09, 5200 * p, { f2: 2600, g: 0.1, q: 1.2, a: 0.05 });
      if (n === 2) tone(1760, t + 0.05, 0.05, { g: 0.07, w: 'square', f2: 1700 });
    },
  },
  // laid over the ordinary hit. play('whit', { w })
  whit(t, p, o) {
    const h = o.h ? 1 : 0;
    if (o.w === 'oar') {
      nz(t, 0.16, 520 * p, { f2: 180, g: 0.55, q: 0.8 });
      tone(92 * p, t, 0.18, { f2: 48, g: 0.4 });
      if (h) nz(t + 0.03, 0.3, 1400, { f2: 500, g: 0.24, q: 0.7 });
    } else if (o.w === 'clapper') {
      const f = 392 * Math.pow(2, Math.min(6, o.r || 0) / 12);
      [1, 2.1, 2.9, 4.2].forEach((m, i) => tone(f * m, t, (h ? 0.9 : 0.4) - i * 0.07, { g: (h ? 0.2 : 0.13) / (i + 1) }));
    } else if (o.w === 'reply') {
      tone(1568 * p, t, 0.05, { f2: 1046, g: 0.12, w: 'triangle' });
      if (h) nz(t, 0.07, 3000, { f2: 5000, g: 0.25 });
    } else if (o.w === 'question') {
      nz(t, 0.05, 1500 * p, { g: 0.35, q: 3 });
      tone(294 * p, t, 0.13, { f2: h ? 147 : 440, g: 0.14, w: 'triangle' });
    } else {
      // it lands: a sheet torn down the middle
      nz(t, 0.13, 4200 * p, { f2: 700, g: 0.5, q: 0.6 });
      tone(720 * p, t, 0.09, { f2: 90, g: 0.24, w: 'triangle' });
    }
  },
  wclose(t, p) {
    nz(t, 0.07, 700 * p, { g: 0.6, q: 1.2 });
    tone(190 * p, t, 0.07, { f2: 120, g: 0.25 });
  },
  // an answer. Two notes, the second one lower: yes. thank you
  wreply(t) {
    tone(1174, t, 0.12, { g: 0.16, w: 'triangle' });
    tone(880, t + 0.09, 0.3, { g: 0.16, w: 'triangle' });
  },
  wbump(t, p) {
    tone(150 * p, t, 0.12, { f2: 60, g: 0.5, w: 'triangle' });
    nz(t, 0.08, 900 * p, { g: 0.4, q: 1.4 });
  },
  wturn(t, p) {
    nz(t, 0.16, 700 * p, { f2: 2400, g: 0.2, q: 3, a: 0.05 });
  },
  wcall(t) {
    tone(2093, t, 0.05, { g: 0.12, w: 'square' });
    tone(1397, t + 0.04, 0.07, { g: 0.08, w: 'square' });
  },
  wsplash(t, p) {
    nz(t, 0.4, 700 * p, { f2: 260, g: 0.5, q: 0.7, a: 0.01 });
    nz(t + 0.05, 0.3, 2400 * p, { f2: 900, g: 0.22, q: 0.8 });
    tone(190 * p, t, 0.2, { f2: 60, g: 0.3 });
  },
  wbell(t, p, o) {
    const f = [262, 330, 392, 523][o.n || 0] || 262;
    [1, 2.02, 2.76, 4.1, 5.4].forEach((m, i) => tone(f * m, t, 1.5 - i * 0.22, { g: 0.26 / (i + 1) }));
    nz(t, 0.03, 3800, { g: 0.25 });
  },
  wbreak(t, p) {
    nz(t, 0.16, 1700 * p, { f2: 800, g: 0.5, q: 0.7 });
    [900, 1300, 1900].forEach((f, i) => tone(f * p, t + i * 0.022 + rnd(0, 0.01), 0.07, { g: 0.12, w: 'triangle', f2: f * 0.7 }));
  },
});
