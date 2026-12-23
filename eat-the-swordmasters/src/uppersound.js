// What everything above the chair sounds like, made out of what audio.js already knows how to play. No sounds of its own: each line is a few
// calls to play, and when. sound/upper.md says what each of them is meant to be, for whoever makes better ones: if audio.js exports
// has(id) and says yes to one of these, that is played instead, and nothing here has to be taken out.
//   [what, seconds after, options]
export const SOUND = {
  // ---- the ground
  upturn: [['boom', 0], ['curtain', 0.05], ['reel', 0.45]], // tons of it, thinking better
  upsprout: [['tread', 0, { k: 'abbot' }], ['reel', 0.03]],
  upchop: [['hit', 0, { k: 'nod' }], ['tongue', 0.012]],
  upfell: [['string', 0, { n: 4 }], ['curtain', 0.06]],
  upthud: [['slam', 0], ['flowers', 0.12]],
  upnail: [['hit', 0, { k: 'top' }], ['knock', 0.09], ['knock', 0.25]], // down, and in, and in
  upgone: [['reel', 0], ['knock', 0.16], ['curtain', 0.18], ['lid', 0.34, { n: 9 }], ['lid', 0.5, { n: 5 }], ['lid', 0.72, { n: 1 }]],
  uppot: [['glint', 0], ['poised', 0]], // it is a warning, so it has the sound of one
  upcrack: [['hit', 0, { k: 'abbot' }]],
  upsmash: [['heavy', 0, { k: 'abbot' }], ['lid', 0.03, { n: 3 }]],
  updaub: [['tongue', 0], ['hit', 0.03, { k: 'eel' }]],
  upsoak: [['boom', 0], ['curtain', 0.02], ['burst', 0.05]],
  updry: [['tread', 0, { k: 'nod' }], ['charge', 0.1], ['lid', 0.34, { n: 8 }]],
  uptear: [['feint', 0], ['tongue', 0.88]], // it is on its way, and then it is here
  uptick: [['hit', 0, { k: 'tock' }]],
  updoor: [['turn', 0], ['hit', 0.05, { k: 'hinge' }], ['knock', 0.07]],
  // ---- what you learn
  upspin: [['dash', 0], ['reel', 0.12], ['curtain', 0.24], ['reel', 0.42]],
  upspun: [['slam', 0], ['burst', 0.02]],
  uphold: [['gong', 0], ['glow', 0.1]],
  upgo: [['heavy', 0, { k: 'cook' }], ['boom', 0.03], ['lid', 0.06, { n: 7 }], ['lid', 0.12, { n: 4 }], ['lid', 0.2, { n: 1 }]],
  upstrike: [['hit', 0, { k: 'clock' }], ['gong', 0]],
  updress: [['curtain', 0], ['curtain', 0.13], ['curtain', 0.26]],
  upcoat: [['burst', 0], ['hit', 0.01, { k: 'moth' }]],
  uponce: [['reel', 0], ['knock', 0.24]],
  upcup: [['shot', 0], ['lid', 0.06, { n: 6 }]],
  uphammer: [['heavy', 0, { k: 'puppet' }], ['slam', 0.01]],
  // ---- the small ones, as they land. It goes on top of the ordinary swing
  top: [['hit', 0, { k: 'top' }]],
  tock: [['heavy', 0, { k: 'tock' }]],
  daub: [['tongue', 0]],
  pod: [['hit', 0, { k: 'skit' }]],
  pip: [['lid', 0, { n: 14 }]],
  snip: [['blade', 0, { n: 8 }]],
  nod: [['reel', 0]],
  plumb: [['tread', 0, { k: 'cook' }], ['knock', 0.01]],
  draft: [['hit', 0, { k: 'moth' }]],
  hinge: [['turn', 0], ['knock', 0.05]],
  split: [['tongue', 0], ['tread', 0.12, { k: 'eel' }], ['tread', 0.2, { k: 'eel' }]],
  // ---- going down
  finclay: [['fin', 0, { k: 'abbot' }]],
  finclock: [['turn', 0], ['fin', 0.1, { k: 'lamp' }]],
  fingrower: [['fin', 0, { k: 'reed' }], ['flowers', 0.1], ['flowers', 0.4]],
  finonion: [['fin', 0, { k: 'moth' }], ['curtain', 0.05]],
  finjoiner: [['fin', 0, { k: 'puppet' }]],
  strike: [['hit', 0, { k: 'cook' }], ['lid', 0.01, { n: 2 }]], // one of the twelve
  drop: [['tongue', 0]],
  // ---- moments
  chair: [['curtain', 0], ['turn', 0.05], ['reel', 0.55], ['reel', 0.8]], // it scrapes, and then it has wheels
  hammer: [['knock', 0]],
}; // prettier-ignore
// A: audio.js, or anything with play
export function make(A, id, o = {}) {
  if (A.has && A.has(id)) return void A.play(id, o);
  for (const [k, at, q] of SOUND[id] || []) A.play(k, { ...q, ...o, ...(at ? { at: (o.at || 0) + at } : {}) });
}
