// What Pell sounds like, made out of what audio.js already knows how to play. Each is a few calls to play, and when.
// It is wood, brass and cord, and hollow. The click is the best sound in here, so nothing else is allowed to sound like it.
export const SOUND = {
  plopen: [['turn', 0]],
  plin: [['knock', 0.03], ['reel', 0]],
  plgone: [['feint', 0]],
  plfull: [['poised', 0]],
  plquick: [['dash', 0]],
  plbig: [['dash', 0], ['heavy', 0.04]],
  plpass: [['swing', 0, { n: 1 }]],
  pllate: [['swing', 0, { n: 2 }]],
  pllash: [['tongue', 0]],
  plshove: [['tread', 0, { k: 'puppet' }], ['dash', 0]],
  plclick: [['lid', 0, { n: 3 }], ['knock', 0.02]],
  plclean: [['lid', 0, { n: 1 }], ['kparry', 0.015], ['knock', 0.02]],
  plspit: [['shot', 0], ['burst', 0]],
  plknock: [['knock', 0], ['knock', 0.17], ['knock', 0.34]],
  plfirst: [['break', 0]],
  plstomp: [['tread', 0, { k: 'cook' }], ['khop', 0.02]],
  plland: [['knock', 0]],
  plnote: [['bugle', 0]],
  plfold: [['curtain', 0], ['lid', 0.12, { n: 6 }], ['lid', 0.24, { n: 2 }]],
  plfind: [['key', 0], ['charge', 0.06]],
}; // prettier-ignore
export function make(A, id, o = {}) {
  for (const [k, at, q] of SOUND[id] || []) A.play(k, { ...q, ...o, ...(at ? { at: (o.at || 0) + at } : {}) });
}
// three rooms for it to be in: on the stair it hops along, at home it is thinking
export const HOMETUNE = 'plhome';
