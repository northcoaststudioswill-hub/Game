// THE WAY (Sanne). What comes after what, front to back: [piece of MOSS's, metres, { measures, gap }]. Counted with programs only; no thumb has run it.
// The rule of it: a question, then 40 m of running. First each question alone, then two at once. The hill and the sea stay last (NOOR's evening hangs on them).
const run = (l, waves = 1, high = 2) => ['meadow', l, { waves, high }], water = (l, gap = 6) => ['pond', l, { bridge: 0, gap }], low = (gap = 6) => ['village', 44, { top: 5, gap }];
export default [['reeds', 24], run(40), ['poplars', 26], run(40), ['hedge', 10, { high: 4 }], run(34), low(), run(44, 1, 3), ['willows', 22], run(24, 1, 1),
 ['ditch', 14, { deep: 3, gap: 0 }], ['hedge', 8, { high: 3.6 }], run(50, 2, 3), water(40, 0), ['hedge', 8, { high: 4 }], run(34), low(0), ['village', 44, { top: 8 }], run(44, 1, 4),
 ['dyke', 30, { high: 7, gap: 0 }], ['village', 44], water(90), run(40, 1, 3), ['hedge', 10, { high: 5.5 }], run(34), water(46, 0), low(), run(30), ['willows', 22, { under: 3.2 }], run(50, 2, 3), ['mill', 46], ['hill', 130], ['sea']];
