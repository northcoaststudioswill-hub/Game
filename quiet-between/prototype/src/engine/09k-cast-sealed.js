// ---------------------------------------------------------------- people behind glass: no two suits come off the same peg
// Nobody sees an outworker's face, so the suit has to do it. Anyone spawned to fight (15) gets a dye a shade off the last one's and
// two or three things of their own out of this list, all of them low and close to the body: pouches, knee pads, a band on the arm,
// tape on a boot, a patch on the seat. Whatever a level hangs on them afterwards (the Gannet's scarves, a League shield) sits
// clear of it. Same materials as the suit, so on a phone it's no extra draw.
const SEAL_X = {
  pouch: (k, s) => { const x = s === 'l' ? 1 : -1; k(s + 'Leg', FM.dark, fBox(.04, .11, .09, x * .1, -.1, .03)); k(s + 'Leg', FM.cloth, fBox(.046, .035, .096, x * .1, -.06, .03)); k(s + 'Leg', FM.dark, fLoft([[-.075, .094, .1], [-.098, .092, .098]], { seg: 12, n: 2.2 })); },
  knee: (k, s) => { k(s + 'Knee', FM.shell, fPlace(new THREE.SphereGeometry(.07, 8, 5, 0, 6.29, 0, 1.25).rotateX(Math.PI / 2), 0, -.005, .035, 0, 0, 0, 1, 1.25, .85)); k(s + 'Knee', FM.dark, fLoft([[.012, .078, .082], [-.012, .077, .081]], { seg: 10, n: 2.2 })); },
  band: (k, s) => k(s + 'Arm', FM.acc, fLoft([[-.115, .068, .07], [-.118, .072, .074], [-.152, .07, .072], [-.155, .066, .068]], { seg: 12, n: 2.1 })),
  tape: (k, s) => { for (const y of [-.2, -.232, -.262]) k(s + 'Knee', FM.grey, fLoft([[y, .073, .078], [y - .02, .072, .077]], { seg: 10, n: 2.2 })); },
  patch: (k, s) => { const x = s === 'l' ? 1 : -1; k(s + 'Leg', FM.shell, fBox(.1, .13, .012, 0, -.13, .096, -.06, 0, x * .12)); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k(s + 'Leg', FM.metal, fBox(.01, .01, .006, a * .038, -.13 + b * .052, .105)); },
  roll: k => { k('spine', FM.cloth, fPlace(new THREE.CylinderGeometry(.052, .052, .27, 9), 0, .1, -.155, 0, 0, Math.PI / 2)); for (const x of [-.08, .08]) k('spine', FM.dark, fPlace(new THREE.CylinderGeometry(.056, .056, .02, 9), x, .1, -.155, 0, 0, Math.PI / 2)); }, // the blanket
  tools: (k, s) => { const x = s === 'l' ? 1 : -1; for (const [dx, l] of [[0, .17], [.03, .13]]) k('spine', FM.metal, fBox(.016, l, .016, x * (.2 - dx * .2), .1 - l * .4, .06 - dx * 2, .05, 0, x * .08)); k('spine', FM.dark, fBox(.035, .06, .1, x * .197, .12, .035)); },
};
const SEAL_SETS = [['pouch', 'band'], ['knee', 'tools'], ['roll', 'tape'], ['patch', 'pouch'], ['tools', 'tape', 'band'], ['knee', 'roll'], ['band', 'patch', 'tools'], ['pouch', 'knee']], SEAL_G = {}; let sealN = (Math.random() * 16) | 0;
function sealKit(i) { const id = i % (SEAL_SETS.length * 2); if (SEAL_G[id]) return SEAL_G[id]; FQ = .6; try { const K = figKit(), a = id < SEAL_SETS.length ? 'l' : 'r', b = a === 'l' ? 'r' : 'l'; SEAL_SETS[id % SEAL_SETS.length].forEach((n, q) => SEAL_X[n](K.put, q % 2 ? b : a)); SEAL_G[id] = K.done(); } finally { FQ = 1; } return SEAL_G[id]; }
// the dye: a little off in hue, a little more or less washed
function sealDye(hex, i) { const c = new THREE.Color(hex), q = { h: 0, s: 0, l: 0 }, r = k => { const v = Math.sin(i * 12.99 + k * 78.2) * 43758.5; return v - Math.floor(v); }; c.getHSL(q); return c.setHSL((q.h + (r(1) - .5) * .05 + 1) % 1, clamp(q.s * (.75 + r(2) * .45), 0, 1), clamp(q.l * (.84 + r(3) * .36), 0, 1)).getHex(); }
