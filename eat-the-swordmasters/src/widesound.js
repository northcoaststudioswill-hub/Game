// What the five new swords sound like: the swing, what they add to a hit, and the few things only they do. audio.js hands over its two
// instruments, tone and nz, and mixes the result with the rest. (t: when, p: a little out of tune, n: 0 or 1 by turns, 2 the heavy one)
export const wideSound = (tone, nz, rnd) => ({
  whoosh: {
    // water, a lot of it, moved out of the way
    oar(n, t, p) {
      nz(t, n === 2 ? 0.34 : 0.28, 170 * p, { f2: n === 1 ? 520 : 430, g: 0.34, q: 2, a: 0.09 });
      nz(t + 0.09, 0.26, 820 * p, { f2: 380, g: 0.09, q: 1.4, a: 0.07 });
      if (n === 2) {
        // planted, bent, and over
        tone(150 * p, t, 0.1, { f2: 105, g: 0.3, w: 'triangle' });
        tone(140 * p, t + 0.05, 0.32, { f2: 300, g: 0.16, a: 0.1 });
      }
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
      if (n === 2) {
        // home, the last hand's width of it, and a click
        nz(t + 0.02, 0.09, 2400, { f2: 5200, g: 0.16, q: 3, a: 0.04 });
        tone(3300, t + 0.11, 0.02, { g: 0.16, w: 'square', f2: 2900 });
        tone(1480, t + 0.115, 0.05, { g: 0.09, w: 'triangle' });
      }
    },
  },
  // laid over the ordinary hit. play('whit', { w })
  whit(t, p, o) {
    const h = o.h ? 1 : 0;
    if (o.w === 'oar') {
      nz(t, 0.16, 520 * p, { f2: 180, g: 0.55, q: 0.8 });
      tone(92 * p, t, 0.18, { f2: 48, g: 0.4 });
      if (h) {
        tone(70 * p, t, 0.3, { f2: 40, g: 0.55 });
        nz(t + 0.04, 0.32, 1100, { f2: 420, g: 0.16, q: 0.7 });
      }
    } else if (o.w === 'clapper') {
      const f = 392 * Math.pow(2, Math.min(6, o.r || 0) / 12);
      [1, 2.1, 2.9, 4.2].forEach((m, i) => tone(f * m, t, (h ? 0.9 : 0.4) - i * 0.07, { g: (h ? 0.2 : 0.13) / (i + 1) }));
    } else if (o.w === 'reply') {
      tone(1568 * p, t, 0.05, { f2: 1046, g: 0.12, w: 'triangle' });
      if (h) nz(t, 0.07, 3000, { f2: 5000, g: 0.25 });
    } else if (o.w === 'question') {
      nz(t, 0.05, 2300 * p, { g: 0.5, q: 2.4 });
      nz(t + 0.03, 0.09, 1200 * p, { f2: 2100, g: 0.22, q: 4, a: 0.02 });
      tone(294 * p, t, 0.13, { f2: h ? 147 : 440, g: 0.14, w: 'triangle' });
    } else {
      // it lands: a sheet torn down the middle
      nz(t, 0.13, 4200 * p, { f2: 700, g: 0.5, q: 0.6 });
      tone(720 * p, t, 0.09, { f2: 90, g: 0.24, w: 'triangle' });
    }
  },
  // what the blades sound like as they meet, laid over the bright climbing part of a parry, which stays the same for everybody
  met: {
    // two beams, a little hollow, and a drip
    oar(t, p) {
      tone(196 * p, t, 0.13, { f2: 150, g: 0.5, w: 'triangle' });
      tone(415 * p, t, 0.07, { f2: 360, g: 0.3 });
      nz(t, 0.05, 1100 * p, { g: 0.4, q: 1.5 });
      tone(900, t + 0.16, 0.03, { f2: 1500, g: 0.05 });
    },
    // thick bronze
    clapper(t, p) {
      [1, 2.1, 2.9].forEach((m, i) => tone(294 * m * p, t, 0.4 - i * 0.09, { g: 0.24 / (i + 1) }));
      nz(t, 0.05, 1300, { g: 0.4, q: 1 });
    },
    // two thin glasses, touched together politely
    reply(t, p) {
      tone(3136 * p, t, 0.3, { g: 0.13 });
      tone(2637 * p, t + 0.05, 0.3, { g: 0.1 });
    },
    // a spring, stopped with a thumb
    question(t, p) {
      tone(247 * p, t, 0.08, { f2: 494, g: 0.26, w: 'triangle' });
      tone(494 * p, t + 0.07, 0.1, { f2: 330, g: 0.2, w: 'triangle' });
      nz(t, 0.04, 2100, { g: 0.3, q: 4 });
    },
    // it had already started
    after(t, p) {
      nz(t, 0.09, 1800 * p, { f2: 6500, g: 0.3, q: 1.4, a: 0.08 });
      tone(1865 * p, t + 0.08, 0.26, { f2: 1840, g: 0.12 });
      nz(t + 0.09, 0.012, 7000, { g: 0.4 });
    },
  },
  // the one thing each of them says. play('wcry', { k }): short, and never as high as a glint
  cry: {
    // bedding thrown off, and a snort
    doze(t, p) {
      nz(t, 0.32, 260 * p, { f2: 620, g: 0.42, q: 2.4, a: 0.05 });
      tone(118 * p, t + 0.06, 0.3, { f2: 74, g: 0.2, w: 'sawtooth' });
    },
    // a barrel, coming
    cask(t, p) {
      for (let i = 0; i < 7; i++) {
        tone((150 + 9 * i) * p, t + i * 0.055, 0.05, { f2: 110, g: 0.34, w: 'triangle' });
        nz(t + i * 0.055, 0.03, 520 * p, { g: 0.26, q: 2 });
      }
    },
    // a zip, and two pops
    pod(t, p) {
      nz(t, 0.12, 900 * p, { f2: 3400, g: 0.35, q: 3, a: 0.02 });
      [0.12, 0.19].forEach((d, i) => tone((430 + 150 * i) * p, t + d, 0.06, { f2: 900 + 200 * i, g: 0.3 }));
    },
    pea(t, p) {
      tone(780 * p, t, 0.07, { f2: 1350, g: 0.42 });
    },
    // a clay pot, dull and stubborn
    crock(t, p) {
      tone(330 * p, t, 0.17, { f2: 318, g: 0.36, w: 'triangle' });
      tone(752 * p, t, 0.09, { g: 0.18 });
      nz(t, 0.03, 1500, { g: 0.35, q: 1.5 });
    },
    // slop in a tin
    ladle(t, p) {
      nz(t, 0.16, 420 * p, { f2: 1300, g: 0.5, q: 5, a: 0.02 });
      tone(980 * p, t, 0.09, { g: 0.1 });
      nz(t + 0.13, 0.32, 3600, { f2: 2600, g: 0.13, q: 0.7, a: 0.04 });
    },
    // a slack skin and some beads
    drum(t, p) {
      tone(128 * p, t, 0.26, { f2: 62, g: 0.5 });
      nz(t, 0.05, 700, { g: 0.35, q: 1 });
      for (let i = 0; i < 4; i++) nz(t + 0.07 + i * 0.032, 0.012, 3100 + 300 * i, { g: 0.16 - 0.03 * i });
    },
    // thread, pulled three times
    stitch(t, p) {
      [0, 0.09, 0.18].forEach((d, i) => {
        nz(t + d, 0.07, (1300 + 420 * i) * p, { f2: 2300 + 500 * i, g: 0.28, q: 4, a: 0.02 });
        tone((294 + 60 * i) * p, t + d, 0.07, { f2: 340 + 80 * i, g: 0.1, w: 'sawtooth' });
      });
    },
    // paper in the wind
    kite(t, p) {
      for (let i = 0; i < 6; i++) nz(t + i * 0.03, 0.024, (2300 - 150 * i) * p, { g: 0.34, q: 1.4 });
      tone(620 * p, t, 0.26, { f2: 1080, g: 0.08, a: 0.05 });
    },
    // a small brass cap comes down, and pfft
    snuff(t, p) {
      tone(1240 * p, t, 0.05, { f2: 1500, g: 0.12 });
      tone(560 * p, t + 0.07, 0.09, { g: 0.24, w: 'triangle' });
      nz(t + 0.09, 0.2, 2600 * p, { f2: 900, g: 0.32, q: 0.9 });
    },
    // one bright pane, not broken
    pane(t, p) {
      [1, 2.32, 3.9].forEach((m, i) => tone(1046 * m * p, t, 0.32 - i * 0.08, { g: 0.2 / (i + 1) }));
      nz(t, 0.02, 5000, { g: 0.2 });
    },
    // dry leaves, in a fist
    nettle(t, p) {
      for (let i = 0; i < 7; i++) nz(t + i * 0.026 + rnd(0, 0.01), 0.02, rnd(2400, 4300) * p, { g: 0.34, q: 2.4 });
      tone(700 * p, t, 0.07, { f2: 980, g: 0.08, w: 'square' });
    },
    // hinges, and then the lid
    plank(t, p) {
      tone(92 * p, t, 0.24, { f2: 138, g: 0.26, w: 'sawtooth', a: 0.05 });
      tone(172 * p, t + 0.22, 0.14, { f2: 104, g: 0.36, w: 'triangle' });
      nz(t + 0.22, 0.05, 620, { g: 0.3, q: 1.2 });
    },
    // up goes a flag: a pulley, and canvas. n: which one
    bunting(t, p, o) {
      const f = 520 * Math.pow(2, [0, 3, 7, 10, 12][Math.min(4, o.n || 0)] / 12);
      tone(f * p, t, 0.08, { f2: f * 1.12, g: 0.14, w: 'square' });
      nz(t + 0.07, 0.05, 1500 * p, { g: 0.55, q: 1.1 });
    },
    // she can whistle, with a beak
    ferry(t, p) {
      [880, 1174, 988].forEach((f, i) => tone(f * p, t + i * 0.1, 0.1, { f2: f * 1.06, g: 0.14 }));
      nz(t + 0.32, 0.22, 500, { f2: 260, g: 0.3, q: 1 });
    },
  },
  wcry(t, p, o) {
    (this.cry[o.k] || this.cry.pea)(t, p, o);
  },
  // somebody in too much of a hurry has met a post
  wbonk(t, p) {
    tone(262 * p, t, 0.15, { f2: 233, g: 0.6 });
    tone(660 * p, t, 0.05, { g: 0.24, w: 'triangle' });
    nz(t, 0.02, 1500, { g: 0.4 });
    tone(247 * p, t + 0.16, 0.1, { f2: 277, g: 0.1 });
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
