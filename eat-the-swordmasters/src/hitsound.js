// What hitplay.js asks for: what bodies say as they are cut, what comes off them landing on the floor, two blades that will not give way, and
// the last blow of each sword. Made from audio.js's two instruments, tone and nz, and over the ordinary hit, which keeps its weight.
// (t: when, p: a little out of tune, o: what hitplay.js said.) Nothing here is as high or as loud as a glint: test/hit.mjs listens
export const hitSound = (tone, nz, rnd) => {
  // small things made of something, landing. n: how hard, 0 to 1
  const bit = {
    shell(t, p, n) {
      tone(1900 * p, t, 0.03, { f2: 1500, g: 0.4 * n, w: 'triangle', a: 0.001 });
      tone(2500 * p, t + 0.045, 0.02, { g: 0.18 * n, w: 'triangle', a: 0.001 });
    },
    bell(t, p, n) {
      [1, 2.3].forEach((m, i) => tone(820 * m * p, t, 0.16 - i * 0.05, { g: (0.32 * n) / (i + 1), a: 0.001 }));
    },
    steel(t, p, n) {
      // a sword, and then the other end of it
      [1, 2.76, 5.4].forEach((m, i) => tone(1050 * m * p, t, 0.3 - i * 0.08, { g: (0.3 * n) / (i + 1), a: 0.001 }));
      tone(1420 * p, t + 0.07, 0.14, { g: 0.12 * n, a: 0.001 });
      nz(t, 0.015, 4200, { g: 0.3 * n, a: 0.001 });
    },
    glass(t, p, n) {
      for (let i = 0; i < 3; i++) tone(rnd(2100, 3900) * p, t + i * 0.03, 0.07, { g: 0.16 * n, a: 0.001 });
    },
    wood(t, p, n) {
      tone(620 * p, t, 0.05, { f2: 540, g: 0.6 * n, a: 0.001 });
      tone(760 * p, t + 0.05, 0.03, { f2: 700, g: 0.24 * n, a: 0.001 });
    },
    reed(t, p, n) {
      nz(t, 0.04, 2600 * p, { g: 0.4 * n, q: 2 });
    },
    paper(t, p, n) {
      nz(t, 0.08, 3600 * p, { f2: 2200, g: 0.3 * n, q: 0.8, a: 0.01 });
    },
    string(t, p, n) {
      tone(330 * p, t, 0.09, { f2: 300, g: 0.24 * n, w: 'triangle' });
    },
    stone(t, p, n) {
      tone(96 * p, t, 0.2, { f2: 48, g: 0.7 * n, a: 0.001 });
      nz(t, 0.09, 700 * p, { f2: 300, g: 0.6 * n, q: 0.8, a: 0.001 });
    },
    wet(t, p, n) {
      nz(t, 0.06, 420 * p, { f2: 900, g: 0.5 * n, q: 5 });
    },
  };
  const of = (m) => bit[m] || bit.wet;
  const F = {
    // laid over a hit: what this kind of blow does to this kind of stuff. low: how far gone they are, and the further the lower
    hitbody(t0, p, o) {
      const t = t0 + (o.at || 0),
        n = 0.4 + 0.6 * (o.n || 0),
        k = p * (1.12 - 0.34 * (o.low || 0));
      if (o.s === 'edge' || o.s === 'late') {
        // along, not in
        nz(t, 0.09 + 0.05 * n, 5200 * k, { f2: 1500, g: 0.34 * n, q: 1.1, a: 0.004 });
      } else if (o.s === 'point') {
        nz(t, 0.03, 3000 * k, { g: 0.44 * n, q: 2.2, a: 0.001 });
        tone(700 * k, t, 0.06, { f2: 1500, g: 0.2 * n, a: 0.002 }); // in
        tone(1300 * k, t + 0.07, 0.05, { f2: 620, g: 0.12 * n, a: 0.002 }); // and out
      } else if (o.s === 'blunt') {
        tone(150 * k, t, 0.17, { f2: 58, g: 0.62 * n, a: 0.001 });
        nz(t, 0.06, 640 * k, { f2: 260, g: 0.5 * n, q: 1, a: 0.001 });
      } else if (o.s === 'burn') {
        nz(t, 0.24, 2300, { f2: 5200, g: 0.24 * n, q: 1.2, a: 0.03 });
        for (let i = 0; i < 3; i++) nz(t + 0.04 + i * rnd(0.03, 0.06), 0.014, rnd(1800, 4200), { g: 0.24 * n, q: 1.6 });
      } else if (o.s === 'chip') {
        for (let i = 0; i < 3; i++) nz(t + i * 0.024, 0.022, rnd(1100, 1900) * k, { g: 0.42 * n, q: 3, a: 0.001 });
      } else if (o.s === 'hook') {
        // caught, and it stretches
        tone(210 * k, t, 0.16, { f2: 430, g: 0.24 * n, w: 'sawtooth', a: 0.01 });
        nz(t + 0.02, 0.12, 900 * k, { f2: 2300, g: 0.26 * n, q: 4, a: 0.02 });
      }
      of(o.m)(t + 0.03, k, 0.3 * n);
    },
    hitland: (t, p, o) => of(o.m)(t, p * rnd(0.9, 1.12), 0.25 + 0.75 * (o.n || 0)),
    // something has come away
    hitoff(t, p, o) {
      nz(t, 0.03, 1700 * p, { f2: 3600, g: 0.42, q: 1.6, a: 0.001 });
      tone(420 * p, t, 0.07, { f2: 980, g: 0.24, w: 'triangle', a: 0.002 });
      of(o.m)(t + 0.02, p * 1.1, 0.7);
    },
    hitsnip(t, p) {
      tone(660 * p, t, 0.2, { f2: 340, g: 0.3, w: 'triangle', a: 0.001 });
      nz(t, 0.012, 4800, { g: 0.5, a: 0.001 });
    },
    hitplop(t, p) {
      tone(300 * p, t, 0.08, { f2: 720, g: 0.3 });
      nz(t, 0.08, 800 * p, { f2: 1500, g: 0.2, q: 2 });
    },
    // one of yours as it should be: over the climbing part of a parry (audio.js), a fifth above it and gone at once
    hitneat(t, p, o) {
      const f = 930 * Math.pow(2, [0, 2, 4, 5, 7, 9, 12][Math.min(6, Math.max(0, (o.n || 1) - 1))] / 12);
      tone(f, t, 0.5, { g: 0.17, a: 0.001 });
      tone(f * 1.5, t + 0.05, 0.42, { g: 0.12, a: 0.001 });
      nz(t, 0.02, 7200, { g: 0.4, a: 0.001 });
      tone(88, t, 0.12, { f2: 52, g: 0.3 });
    },
    // nearly out of your hand
    hitgive(t, p) {
      tone(330 * p, t, 0.26, { f2: 150, g: 0.3, w: 'square', a: 0.001 });
      nz(t, 0.18, 900, { f2: 300, g: 0.5, q: 1.4, a: 0.004 });
      [1, 1.41].forEach((m, i) => tone(520 * m * p, t + 0.09 + i * 0.05, 0.14, { f2: 400 * m, g: 0.14, w: 'triangle' }));
    },
    // a body that can no longer hold itself up, by what it is made of. Under the break, which is the same for everybody
    hitdown(t, p, o) {
      const m = o.m,
        n = 0.55 + 0.45 * (o.n || 0);
      if (m === 'shell') {
        // it splits, all the way round
        for (let i = 0; i < 6; i++)
          tone(rnd(900, 1900) * p, t + i * i * 0.012, 0.03, { f2: 700, g: 0.42 * n, w: 'triangle', a: 0.001 });
        nz(t, 0.24, 1700 * p, { f2: 600, g: 0.5 * n, q: 1.4 });
        // and rocks
        [0.32, 0.52, 0.66].forEach((d, i) => tone(240 * p, t + d, 0.07, { f2: 180, g: (0.4 * n) / (i + 1), w: 'triangle' }));
      } else if (m === 'bell') {
        [1, 1.5, 2.4, 3.7].forEach((k, i) => tone(196 * k * p, t, 0.9 - i * 0.16, { g: (0.4 * n) / (i + 1), a: 0.002 }));
        // round on its rim, quicker and quicker
        for (let i = 0, d = 0.2; i < 9; i++, d += 0.11 - i * 0.009)
          tone(640 * p, t + d, 0.035, { g: 0.16 * n, w: 'triangle', a: 0.001 });
      } else if (m === 'glass') {
        for (let i = 0; i < 9; i++) tone(rnd(1500, 4200) * p, t + i * rnd(0.012, 0.03), 0.11, { g: 0.17 * n, a: 0.001 });
        nz(t, 0.1, 5200, { f2: 2600, g: 0.5 * n, q: 0.8, a: 0.001 });
      } else if (m === 'wood') {
        nz(t, 0.05, 1500 * p, { g: 0.7 * n, q: 1.2, a: 0.001 });
        [0, 0.09, 0.17, 0.4].forEach((d, i) =>
          tone((470 - 60 * i) * p, t + d, 0.06, { f2: 340, g: (0.7 * n) / (1 + i * 0.4), a: 0.001 }),
        );
      } else if (m === 'string') {
        [247, 330, 415, 494].forEach((f, i) =>
          tone(f * p, t + i * 0.05, 0.4, { f2: f * 0.7, g: 0.2 * n, w: 'triangle', a: 0.002 }),
        );
      } else if (m === 'paper') {
        nz(t, 0.34, 4600 * p, { f2: 1500, g: 0.7 * n, q: 0.6, a: 0.004 });
        for (let i = 0; i < 4; i++) nz(t + 0.24 + i * 0.09, 0.06, rnd(2400, 3800), { g: 0.2 * n, q: 1, a: 0.02 });
      } else if (m === 'puff') {
        nz(t, 0.6, 1300 * p, { f2: 380, g: 0.7 * n, q: 1.4, a: 0.02 });
        tone(330 * p, t, 0.5, { f2: 120, g: 0.24 * n, w: 'triangle', a: 0.02 });
      } else if (m === 'reed') {
        for (let i = 0; i < 6; i++) nz(t + i * rnd(0.02, 0.05), 0.03, rnd(2200, 4200) * p, { g: 0.5 * n, q: 1.4, a: 0.001 });
        tone(660 * p, t, 0.2, { f2: 300, g: 0.24 * n, w: 'triangle' });
      } else {
        // it lands, and so does the rest of it
        nz(t, 0.24, 300 * p, { f2: 900, g: 0.8 * n, q: 4, a: 0.004 });
        tone(130 * p, t, 0.26, { f2: 50, g: 0.6 * n });
        nz(t + 0.2, 0.16, 420 * p, { f2: 240, g: 0.4 * n, q: 4 });
      }
    },
    // one of them, and then two
    hithalf(t, p) {
      nz(t, 0.1, 6200, { f2: 1200, g: 0.6, q: 0.8, a: 0.002 });
      tone(1500 * p, t, 0.07, { f2: 420, g: 0.24, a: 0.002 });
      nz(t + 0.12, 0.14, 520 * p, { f2: 220, g: 0.5, q: 3 });
    },
    // the last of them. w: whose sword, why: why (hitdata.js)
    hitend(t0, p, o) {
      const t = t0 + (o.at || 0),
        w = o.w,
        far = o.why === 'edge' ? 1 : 0;
      if (w === 'needle' || w === 'reply') {
        tone(1175 * p, t, 0.5, { f2: 1170, g: 0.16, a: 0.001 });
        nz(t, 0.02, 5200, { g: 0.4, a: 0.001 });
        if (w === 'reply') tone(1568 * p, t + 0.11, 0.4, { g: 0.12, a: 0.002 });
      } else if (w === 'penance' || w === 'oar') {
        tone(82 * p, t, 0.55, { f2: 34, g: 0.5, a: 0.001 });
        nz(t, 0.3, w === 'oar' ? 900 : 500, { f2: 160, g: 0.42, q: 0.8, a: 0.002 });
        if (w === 'oar') nz(t + 0.05, 0.4, 600, { f2: 2000, g: 0.26, q: 1.4, a: 0.08 });
      } else if (w === 'clapper') {
        [1, 2.1, 2.9].forEach((m, i) => tone(147 * m * p, t, 1.1 - i * 0.24, { g: 0.28 / (i + 1), a: 0.002 }));
      } else if (w === 'pair') {
        for (const d of [0, 0.07]) nz(t + d, 0.06, 4600 * (1 + d * 4), { f2: 1700, g: 0.5, q: 1, a: 0.001 });
        tone(880 * p, t + 0.07, 0.3, { g: 0.12, w: 'triangle' });
      } else if (w === 'wick') {
        nz(t, 0.5, 700, { f2: 3600, g: 0.5, q: 0.9, a: 0.06 });
        for (let i = 0; i < 5; i++) nz(t + 0.1 + i * rnd(0.04, 0.09), 0.016, rnd(1500, 4000), { g: 0.36, q: 1.5 });
      } else if (w === 'stub') {
        nz(t, 0.09, 900 * p, { f2: 420, g: 0.8, q: 2, a: 0.001 });
        tone(330 * p, t, 0.1, { f2: 160, g: 0.5, w: 'triangle', a: 0.001 });
      } else if (w === 'question') {
        // and it goes down at the end
        tone(392 * p, t, 0.34, { f2: 196, g: 0.26, w: 'triangle', a: 0.004 });
        nz(t, 0.2, 2400, { f2: 700, g: 0.34, q: 2.4, a: 0.004 });
      } else if (w === 'after') {
        // a click, and what the click was about
        tone(2900, t, 0.02, { f2: 2400, g: 0.2, w: 'square', a: 0.001 });
        nz(t + 0.03, 0.22, 5200, { f2: 600, g: 0.6, q: 0.7, a: 0.003 });
      } else {
        nz(t, 0.34, 520, { f2: 2200, g: 0.44, q: 1.2, a: 0.05 });
        tone(220 * p, t, 0.3, { f2: 98, g: 0.36, a: 0.002 });
      }
      if (far) nz(t + 0.05, 0.5, 1600, { f2: 500, g: 0.24, q: 2.4, a: 0.12 }); // going away
      if (o.why === 'last') tone(110 * p, t, 0.8, { f2: 55, g: 0.24, a: 0.004 });
    },
    // two heavy blows that met: it grinds, and somebody is going to give
    hitlock(t, p) {
      [1, 1.06, 2.76, 2.9].forEach((m, i) =>
        tone(392 * m * p, t, 0.62 - i * 0.05, { g: 0.15 / (1 + i * 0.4), w: i % 2 ? 'sine' : 'triangle', a: 0.001 }),
      );
      nz(t, 0.05, 2600, { g: 0.7, q: 0.7, a: 0.001 });
      nz(t + 0.03, 0.55, 1700, { f2: 3100, g: 0.24, q: 5, a: 0.1 });
      tone(65, t, 0.3, { f2: 44, g: 0.5 });
    },
    hitwon(t, p) {
      [587, 880, 1175].forEach((f, i) =>
        tone(f * p, t + i * 0.02, 0.6 - i * 0.1, { g: 0.2 / (i + 1), w: i ? 'sine' : 'triangle', a: 0.001 }),
      );
      nz(t, 0.14, 5600, { f2: 1300, g: 0.6, q: 0.8, a: 0.001 });
      tone(120, t, 0.24, { f2: 44, g: 0.6, a: 0.001 });
    },
    hitlost(t, p) {
      tone(330 * p, t, 0.2, { f2: 196, g: 0.26, w: 'triangle', a: 0.001 });
      nz(t, 0.09, 1500, { f2: 600, g: 0.5, q: 1, a: 0.001 });
    },
  };
  return F;
};
// how loud each has to be made so that they all sit under what matters, and which are the first to go when there is no room
export const HITBOOST = {
  hitbody: 1.1, hitland: 0.8, hitoff: 1.0, hitsnip: 1.1, hitplop: 1.1, hitneat: 1.0, hitgive: 1.2, hitdown: 0.76, hithalf: 1.1, hitend: 0.58, hitlock: 1.2, hitwon: 1.2, hitlost: 1.2,
}; // prettier-ignore
export const HITPRI = {
  hitbody: 3, hitland: 0, hitoff: 2, hitsnip: 1, hitplop: 0, hitneat: 7, hitgive: 6, hitdown: 5, hithalf: 4, hitend: 5, hitlock: 7, hitwon: 7, hitlost: 6,
}; // prettier-ignore
