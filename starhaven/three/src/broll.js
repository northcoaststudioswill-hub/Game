'use strict';
// Starhaven (3D): what is on the screen while the storyteller is speaking. Nobody reads the narration aloud, so it has to be
// seen: one thought at a time, and for each a picture of its own, cut to what the words are about: her hands, her boots on
// the ice, whoever is named, the thing she has stopped to look at, a lamp, the sky, the whole place from high up. Every
// picture moves a little. A picture the scene staged itself is kept for its own first thought, since it is showing something
// happen; and nothing is cut to that cannot be stood in front of and seen.
(function (S) {
  const B = S.broll = { hold: false, log: null }, v3 = (x, y, z) => new THREE.Vector3(x, y, z), W = () => S.world, P = () => S.actors.player;
  let mine = null, prev = null, used = null, lastKind = '', turnN = 0, thing = null;
  const here = n => n && n.fig && !n.hidden && n.fig.group.visible !== false;
  const at = (n, j) => { const J = n.fig.J[j]; return J ? v3().setFromMatrixPosition(J.matrixWorld) : null; };
  const face = n => { const h = v3(0, (n.fig.J.headR || 0.13) * 0.6, 0).applyMatrix4(n.fig.J.head.matrixWorld); return h; };
  // one thought at a time: sentences, short ones run together, never more than a couple of lines on the screen
  B.beats = function (text) { const out = []; for (const s of String(text).split(/(?<=[.!?…]["'’”]?)\s+(?=["'“‘A-Z.])/)) { const l = out[out.length - 1]; if (l != null && (l.length < 34 || s.length < 26) && l.length + s.length < 118) out[out.length - 1] = l + ' ' + s; else out.push(s); } return out; };
  // can the camera stand there and see that?
  function clear(pos, to, slack, not) {
    const w = W(), d = pos.distanceTo(to); if (d < 0.3) return false; if (w.camWall(pos.x, pos.y, pos.z)) return false; const r = w.resolve(pos.x, pos.z, 0.2, true); if (Math.hypot(r[0] - pos.x, r[1] - pos.z) > 0.06) return false; const gy = w.height(pos.x, pos.z); if (pos.y < gy + 0.16) return false;
    if (w.ray(pos.x, pos.y, pos.z, (to.x - pos.x) / d, (to.y - pos.y) / d, (to.z - pos.z) / d, d, true) < d - (slack || 0.35)) return false;
    for (const n of [P(), ...S.actors.npcs]) { if (n === not || !here(n)) continue; const dx = to.x - pos.x, dz = to.z - pos.z, L = dx * dx + dz * dz || 1, t = S.clamp(((n.pos.x - pos.x) * dx + (n.pos.z - pos.z) * dz) / L, 0, 1), q = Math.hypot(n.pos.x - pos.x - dx * t, n.pos.z - pos.z - dz * t), y = pos.y + (to.y - pos.y) * t; if (t < 0.9 && q < 0.36 && y < n.pos.y + (n.h || 1.7) + 0.1 && y > n.pos.y - 0.2) return false; }
    return true;
  }
  const mv = (p0, l0, p1, l1, dur, fov) => ({ p0, l0, p1: p1 || p0, l1: l1 || l0, dur: dur || 7, fov: fov || 38 });
  const good = (s, slack, not) => s && clear(s.p0, s.l0, slack, not) && clear(s.p1, s.l1, slack, not) ? s : null;
  // nobody else standing between, cut off by the edge of the picture
  const alone = (s, not) => { if (!s) return null; const d = s.p0.distanceTo(s.l0), dir = s.l0.clone().sub(s.p0).setY(0).normalize(); for (const n of [P(), ...S.actors.npcs]) { if (n === not || !here(n)) continue; const v = v3(n.pos.x - s.p0.x, 0, n.pos.z - s.p0.z), L = v.length(); if (L < d - 0.25 && v.normalize().dot(dir) > Math.cos(s.fov * Math.PI / 180 * 0.95 + 0.28 / Math.max(L, 0.4))) return null; } return s; };
  const round = (c, a, d, y) => v3(c.x + Math.sin(a) * d, y, c.z + Math.cos(a) * d);
  const first = (list, f) => { for (const q of list) { const r = f(q); if (r) return r; } return null; };

  // ---- the kinds of picture
  // some part of somebody, near: a hand, a boot, the bow on her back
  function detail(n, joint, d, up, fov) { n.fig.group.updateMatrixWorld(true); const c = at(n, joint); if (!c) return null; const y = n.fig.group.rotation.y; return first([0.7, -0.7, 0.25, -0.25, 1.3, -1.3, 2, -2], a => { const p = round(c, y + a, d, c.y + up), q = round(c, y + a * 0.72, d * 0.94, c.y + up * 0.8); return good(mv(p, c, q, c, 7, fov || 30), 0.4, n); }); }
  const faceOf = (n, d) => { n.fig.group.updateMatrixWorld(true); const c = face(n), y = n.fig.group.rotation.y; c.y -= d * 0.07; return first([0.55, -0.55, 0.95, -0.95, 0.2, 1.4, -1.4], a => { const p = round(c, y + a, d, c.y + 0.04), q = round(c, y + a * 0.85, d * 0.86, c.y + 0.02); return good(mv(p, c, q, c, 8, 30), 0.35, n); }); };
  const boots = n => { const y = n.fig.group.rotation.y, g = W().height(n.pos.x, n.pos.z), c = v3(n.pos.x, Math.max(g, n.pos.y) + 0.14, n.pos.z); return first([0.6, -0.6, 1.2, -1.2, 2.4, -2.4], a => good(mv(round(c, y + a, 1.7, c.y + 0.16), c, round(c, y + a + 0.3, 1.5, c.y + 0.13), c, 7, 25), 0.5, n)); };
  // the thing she has stopped in front of: past her shoulder, then close to
  function over(t) { const p = P(), c = v3(t.x, (t.y != null ? t.y : W().height(t.x, t.z)) + (t.up || 0.75), t.z), a = Math.atan2(p.pos.x - c.x, p.pos.z - c.z), D = Math.hypot(p.pos.x - c.x, p.pos.z - c.z); return first([[0.28, 1.3], [-0.28, 1.3], [0.5, 1.1], [-0.5, 1.1], [0.8, 0.9], [-0.8, 0.9], [0, 2]], ([o, k]) => good(mv(round(c, a + o, D + k, p.pos.y + 1.62), c, round(c, a + o * 0.8, D + k * 0.72, p.pos.y + 1.55), c, 8, 40), 1.5, null)); }
  function near(t, i) { const p = P(), c = v3(t.x, (t.y != null ? t.y : W().height(t.x, t.z)) + (t.up || 0.6), t.z), a = Math.atan2(p.pos.x - c.x, p.pos.z - c.z), s = i % 2 ? -1 : 1; return first([[1.1, 1.9], [-1.1, 1.9], [0.75, 2.3], [-0.75, 2.3], [1.7, 2], [-1.7, 2], [2.5, 2.3]], ([o, d]) => good(mv(round(c, a + o * s, d, c.y + 0.55), c, round(c, a + o * s * 0.7, d * 0.8, c.y + 0.35), c, 8, 34), 1.3, null)); }
  // up: from low by her, over her head, to whatever is above
  function sky() { const w = W(), p = P(); if (w.indoors(p.pos.x) || w.inLib(p.pos.x)) return null; const y = p.yaw, c = v3(p.pos.x, p.pos.y + 1.5, p.pos.z); return first([2.7, -2.7, 2.2, -2.2, 3.14], a => { const q = round(c, y + a, 2.3, p.pos.y + 0.5); if (!clear(q, c, 0.4, p)) return null; const f = v3(c.x - q.x, 0, c.z - q.z).normalize(); return mv(q, v3(q.x + f.x * 10, q.y + 3.4, q.z + f.z * 10), q, v3(q.x + f.x * 10, q.y + 6.4, q.z + f.z * 10), 7, 48); }); }
  // the ground, going away from the lens to where she stands
  function low() { const p = P(), c = v3(p.pos.x, p.pos.y + 0.62, p.pos.z), y = p.yaw; return first([0.35, -0.35, 0.9, -0.9, 1.6, -1.6, 2.6, -2.6, 2.1, -2.1], a => { const q = round(c, y + a, 4.6, 0), r = round(c, y + a, 3.7, 0); q.y = W().height(q.x, q.z) + 0.3; r.y = W().height(r.x, r.z) + 0.34; return alone(good(mv(q, c, r, c, 8, 36), 0.4, p), p); }); }
  // the place, and her small in it
  function wide(k) { const p = P(), w = W(), c = v3(p.pos.x, p.pos.y + 1, p.pos.z), inn = w.indoors(p.pos.x) || w.inLib(p.pos.x) || w.inVault(p.pos.x); for (const [d, h] of inn ? [[6, 2.9], [4.6, 2.5]] : [[13, 6.2], [9, 4.6], [6.5, 3.2]]) for (let i = 0; i < 8; i++) { const a = p.yaw + 2.5 + i * 0.785 + k * 1.9, q = round(c, a, d, p.pos.y + h), r = round(c, a + 0.16, d * 0.94, p.pos.y + h * 0.86); const s = good(mv(q, c, r, c, 10, inn ? 46 : 42), 0.6, p); if (s) return s; } return null; }
  const profile = () => { const p = P(), c = face(p), y = p.fig.group.rotation.y; return first([1.45, -1.45, 1.15, -1.15], a => { const f = v3(Math.sin(y), 0, Math.cos(y)), l = c.clone().addScaledVector(f, 0.22); l.y -= 0.1; return alone(good(mv(round(c, y + a, 1.5, c.y), l, round(c, y + a * 0.94, 1.32, c.y), l, 8, 32), 0.4, p), p); }); };
  // somebody else who is about: whoever is near, one after another
  function folk() { const p = P(), l = S.actors.npcs.filter(n => here(n) && n.pos.distanceTo(p.pos) < 26).sort((a, b) => a.pos.distanceTo(p.pos) - b.pos.distanceTo(p.pos)); if (!l.length) return null; return first([l[turnN % l.length], ...l], n => faceOf(n, 1.7)); }

  // ---- places the words may name: where, how far off to stand, how high to look
  const spot = (x, y, z, d, up) => { const c = v3(x, y, z), p = P(), a0 = Math.atan2(p.pos.x - x, p.pos.z - z); return first([0, 0.5, -0.5, 1, -1, 1.7, -1.7, 2.6, -2.6, 3.1], a => { const g = (q, k) => { q.y = Math.max(W().height(q.x, q.z), -3) + (up || 1.5) * k; return q; }; return good(mv(g(round(c, a0 + a, d, 0), 1), c, g(round(c, a0 + a + 0.14, d * 0.86, 0), 1.1), c, 8, 38), Math.min(2.2, d * 0.45), null); }); };
  const view = (p0, l0, p1, l1, fov) => Object.assign(mv(v3(...p0), v3(...l0), v3(...(p1 || p0)), v3(...(l1 || l0)), 10, fov || 44), { as: true });
  const MARKS = [
    // Hollowmere and the wood
    ['below', /\bwell\b/i, () => spot(0, 1.1, 0, 5, 1.6)], ['below', /accord/i, () => spot(21, 1.3, -4.5, 3.6, 1.2)], ['below', /hollowmere|village|chimney|smoke/i, () => view([-21, 9.5, 21], [0, 1.4, -2], [-17, 8.2, 22], [1, 1.6, -2], 46)], ['below', /cottage|cradle|doorway|hearth|\bdoor\b/i, () => spot(-12.4, 1.4, 9.6, 5, 1.6)],
    ['below', /horizon/i, () => { const p = P(), y = Math.max(W().height(p.pos.x, p.pos.z), 0); return view([p.pos.x - 4, y + 2.4, p.pos.z + 2], [p.pos.x + 60, y + 13, p.pos.z], [p.pos.x - 2.5, y + 2.7, p.pos.z + 1.6], [p.pos.x + 60, y + 17, p.pos.z], 44); }],
    ['below', /creek|log bridge|across the ice/i, () => { const x = 57, z = W().roadZ(57); return P().pos.x > 34 ? spot(x, 0.2, z, 7, 1.4) : null; }], ['below', /pine|knot|\bline\b|rope/i, () => { const k = W().fallTree && W().fallTree.knotPos; return k && P().pos.distanceTo(k) < 45 ? spot(k.x, k.y, k.z, 4.2, 1.6) : null; }],
    ['below', /\bden\b|buckle|leather/i, () => { const d = W().den; return d && Math.hypot(P().pos.x - d.x, P().pos.z - d.z) < 30 ? spot(d.x, 0.9, d.z, 6, 1.4) : null; }], ['below', /\bstar\b|heart|hum/i, () => { const s = S.actors.star; return s && s.g && s.g.visible && s.g.position.distanceTo(P().pos) < 45 ? spot(s.g.position.x, s.g.position.y, s.g.position.z, 4, 1.4) : null; }],
    // the Dawnhold
    ['dawn', /fountain|dove/i, () => S.dawn.fountain && spot(0, 1.6, S.dawn.DZ, 7.5, 1.7)], ['dawn', /harp/i, () => { const n = S.actors.npcs.find(q => q.id === 'harpist'); return here(n) ? faceOf(n, 2.1) : null; }], ['dawn', /long water|fish|reflect/i, () => low()],
    ['dawn', /blossom|\bgold\b|garden|white and|light as morning|sun\b/i, () => { const D = S.dawn.DZ; return view([-1.6, 3.5, D - 25], [0, 2.3, D], [-0.9, 3.0, D - 21.5], [0, 2.5, D], 48); }], ['dawn', /\bstair\b|no way down|below\b/i, () => { const D = S.dawn.DZ; return view([5.5, 3.4, D - 29], [-2, -1.2, D - 44], [4.4, 3.1, D - 30], [-2, -2, D - 45], 46); }],
    // the Library
    ['lib', /glass|thicket|ladder/i, () => { const L = S.lib, p = P(), g = L.GLASS.filter(q => !q.melted && q.lvl === L.lvl)[0]; return g ? spot(L.LX + Math.sin(g.ang) * g.r, p.pos.y + 1.1, Math.cos(g.ang) * g.r, 3.6, 1.5) : null; }], ['lib', /\bdark\b|above|floors?\b|gallery|galleries|dome|storeys?/i, () => { const L = S.lib, y = P().pos.y; return L.lvl ? null : view([L.LX - 3.4, y + 1.1, -3.6], [L.LX + 4, y + 8.5, 5], [L.LX - 3, y + 1.2, -3.2], [L.LX + 4, y + 10.5, 5], 56); }], ['lib', /table|candles?/i, () => spot(S.lib.LX, P().pos.y + 1, 0, 4.6, 1.7)],
    // home, by the stove: what the words are looking at
    ...[[/bowls?|spoons?|table|barley|supper/i, [2.5, 1.75, 1.9], [0.2, 0.85, 0]], [/salt|shel(f|ves)|blue jar/i, [0.3, 1.8, -1.3], [-1.6, 1.85, -4]], [/fox|whitewash|\bwall\b|hook|washed/i, [1.7, 1.5, -0.6], [0.5, 1.65, -4]], [/seeds?|jars?|labels?|bean|leek/i, [-1.7, 1.5, 1.5], [-3.2, 0.95, 4]], [/pegs?|shawl|coat|door|bolt/i, [2.6, 1.7, 1.6], [5, 1.35, 0.7]], [/stove|smell|same|quiet|ticks|fire/i, [-0.9, 1.55, -1.3], [-3.4, 0.75, -3.6]]].map(([re, a, b]) => ['cot', re, () => { const X = S.cottage.CX, k = [b[0] - a[0], b[1] - a[1], b[2] - a[2]].map(v => v * 0.09); return view([X + a[0], a[1], a[2]], [X + b[0], b[1], b[2]], [X + a[0] + k[0], a[1] + k[1], a[2] + k[2]], [X + b[0], b[1], b[2]], 40); }]),
    // Starhaven
    ['star', /lamp|lantern|flame/i, () => { const p = P(), L = S.star.lamps.filter(l => l.g).sort((a, b) => Math.hypot(a.x - p.pos.x, a.z - p.pos.z) - Math.hypot(b.x - p.pos.x, b.z - p.pos.z))[0]; return L ? spot(L.x, L.g.position.y + 3.6, L.z, 4.6, 1.5) : null; }], ['star', /mural|\bwall\b|paints?\b|painted/i, () => { const X = S.star.SX, y = S.star.height(X, 48); return Math.abs(P().pos.z - 46) < 16 ? view([X - 5, y + 1.6, 40], [X, y + 3, 50], [X - 3.4, y + 1.8, 41], [X + 1, y + 3.2, 50], 44) : null; }],
    ['star', /lamp road|\broad\b|street|doors open|windows?/i, () => { const X = S.star.SX, z = S.clamp(P().pos.z - 12, -40, 30), y = S.star.height(X, z); return view([X - 1.6, y + 3.4, z], [X, S.star.height(X, z + 24) + 2.6, z + 24], [X - 0.6, y + 3.0, z + 2], [X, S.star.height(X, z + 26) + 2.6, z + 26], 46); }], ['star', /palace|crag|tower/i, () => { const X = S.star.SX, y = S.star.height(X, 40); return view([X - 3, y + 1.4, 36], [X + 3, y + 22, 100], [X - 2.4, y + 1.6, 37], [X + 3, y + 26, 100], 40); }],
    // the bay
    ['tide', /lighthouse/i, () => { const [x, z] = S.tide.SITES.lighthouse.at, y = S.tide.height(TX() + x, z); return view([TX() + x + 20, y + 3, z - 16], [TX() + x, y + 11, z + 8], [TX() + x + 18, y + 3.4, z - 17], [TX() + x, y + 13, z + 8], 46); }], ['tide', /\bvault\b|chain/i, () => { const p = P(), V = S.tide.VAULT, y = p.pos.y; return view([p.pos.x - 1.5, y + 1.3, p.pos.z - 1.5], [TX() + V[0], (S.tide.vaultG ? S.tide.vaultG.position.y : V[1]) - 14, V[2]], [p.pos.x - 1, y + 1.5, p.pos.z - 1.2], [TX() + V[0], (S.tide.vaultG ? S.tide.vaultG.position.y : V[1]) - 2, V[2]], 52); }], ['tide', /halcyon|canal|blue roofs/i, () => view([TX() - 96, 9, -34], [TX() - 150, 3, 4], [TX() - 100, 8, -30], [TX() - 150, 3.4, 6], 46)], ['tide', /pier|ship\b|sail/i, () => view([TX() - 74, 4.4, 14], [TX() - 96, 2.4, -2], [TX() - 76, 4, 13], [TX() - 97, 2.6, -2], 46)],
  ];
  const TX = () => S.tide.TX || 4200, place = () => { const p = P().pos, w = W(); return w.inCot(p.x) ? 'cot' : w.inTide(p.x) ? 'tide' : w.inVault(p.x) ? 'vault' : w.inHouse(p.x) ? 'house' : w.inWall(p.x) ? 'wall' : w.inRoofs(p.x) ? 'roofs' : w.inLib(p.x) ? 'lib' : w.inRing(p.x) ? 'ring' : w.inAsh(p.x) ? 'ash' : w.inStar(p.x) ? 'star' : w.inUmbra(p.z) ? 'umbra' : w.inDawn(p.z) ? 'dawn' : 'below'; };

  // ---- which picture for which words. Gives back [kind, shot] or null; strong: only what the words themselves ask for
  function choose(text, i, strong) {
    const p = P(), T = text, tries = [], N = S.ui.NAMES || {}, known = !p.hidden && here(p), add = (k, f) => tries.push([k, f]);
    const named = S.actors.npcs.filter(n => here(n) && n.pos.distanceTo(p.pos) < 22 && new RegExp('\\b' + String(N[n.id] || n.id).split(' ').pop().replace(/[^\w]/g, '') + '\\b', 'i').test(T)), him = named[0] || (/\b(he|his|him)\b/i.test(T) ? S.actors.npcs.filter(n => here(n) && n.pos.distanceTo(p.pos) < 9).sort((a, b) => a.pos.distanceTo(p.pos) - b.pos.distanceTo(p.pos))[0] : null), hers = /\b(wren|she|her|hers)\b/i.test(T), who = him && (!hers || T.search(/\b(he|his|him)\b/i) >= 0 && T.search(/\b(he|his|him)\b/i) < T.search(/\b(wren|she|her)\b/i) || named[0] && !/wren/i.test(T) && T.toLowerCase().indexOf(String(N[named[0].id] || named[0].id).toLowerCase().split(' ').pop()) < 14) ? him : known ? p : him;
    if (thing && i === 0 && known) add('over', () => over(thing));
    const marks = () => { for (const [pl, re, f] of MARKS) if (pl === place() && re.test(T)) add('mark ' + re.source.slice(0, 12), f); }, body = who && (hers || him); if (!body) marks();   // a hand is only shown if it is somebody's hand the words are about
    if (body) { if (/\b(hands?|fingers?|palms?|fist|wrist|sleeve|holds?|takes?|touch(es)?|picks?)\b/i.test(T)) { add('hand', () => detail(who, 'wrR', 1.3, 0.24, 20)); add('hand', () => detail(who, 'wrL', 1.3, 0.24, 20)); } if (/\b(boots?|feet|foot|steps?|walks?|stands? on|under her)\b/i.test(T)) add('boots', () => boots(who)); if (/\b(bow|arrow|string|quiver)\b/i.test(T) && who === p) add('back', () => detail(p, 'chest', 1.5, 0.1, 27)); if (/\b(face|eyes?|smiles?|laughs?|breath|tears?|freckles|cry|cries|mouth|looks?|voice|says?|thinks?|knows?)\b/i.test(T)) add('face', () => faceOf(who, 1.25)); }
    if (body) marks();
    if (/\b(sky|stars?|moon|aurora|night|dawn|cloud|above|overhead|horizon|ceiling|falls? out of|com(?:es?|ing) down|falling)\b/i.test(T)) add('sky', sky); if (/\b(snow|ice|ground|floor|ash|sand|water|glass|cracks?|dust|stones?)\b/i.test(T) && known) add('low', low); if (!thing && /\b(people|villagers?|mothers|old men|children|everyone|everybody|crowd|neighbours)\b/i.test(T)) add('folk', folk);
    for (const n of named) add('face ' + n.id, () => faceOf(n, 1.35)); if (thing && known) add('near', () => near(thing, i));
    if (!strong && known) { const R = [['profile', profile], ['wide', () => wide(turnN)], ['low', low], ['face', () => faceOf(p, 1.4)]]; for (let k = 0; k < 4; k++) add(...R[(turnN + k) % 4]); }
    for (const pass of [0, 1]) for (const [k, f] of tries) { if (!pass && k === lastKind) continue; let s = null; try { s = f(); } catch (e) { if (B.log) B.log.push(String(e).slice(0, 120)); } if (s) return [k, s]; } return null;
  }
  // ---- a thought is about to be shown
  B.show = function (text, i) {
    const cam = S.cam, f = document.getElementById('fade'); if (B.hold || cam.mode === 'flight' || !S.story.busy || !P() || f && f.classList.contains('on')) return false;
    if (mine && cam.shot !== mine) { mine = null; prev = null; }   // the scene has cut to something of its own since
    const staged = cam.mode === 'cine' && !mine, look = staged ? cam.shot.look : null, away = look && look.distanceTo(P().pos) > 40;
    if (staged && cam.shot !== used && !(S.director.on() && cam.shot === S.director.mine())) { used = cam.shot; if (B.log) B.log.push([text.slice(0, 40), 'staged']); return false; }   // its own picture gets the first thought
    if (away) return false; const c = choose(text, i, staged); turnN++; if (!c) { if (B.log) B.log.push([text.slice(0, 40), 'held']); return false; } const [k, s] = c; lastKind = k; if (B.log) B.log.push([text.slice(0, 40), k]);
    if (!mine) prev = { mode: cam.mode, shot: cam.shot, fov: cam.shot && cam.shot.fov, cine: document.body.classList.contains('cine') }; if (!prev.cine) S.ui.cine(true);
    if (!s.as && !/^(sky|face|profile)/.test(k)) for (const [p, l] of [[s.p0, s.l0], [s.p1, s.l1]]) if (l !== s.l0 || p === s.p0) l.y -= p.distanceTo(l) * Math.tan(s.fov * Math.PI / 360) * 0.3;   // the subject in the upper half: the words have the bottom
    cam.move(s.p0, s.l0, s.p1, s.l1, s.dur, s.fov); mine = cam.shot; if (S.gfx.post) S.gfx.post.focus = s.p0.distanceTo(s.l0); return true;
  };
  // the storyteller stops: back to the picture there was before
  B.end = function (last) {
    if (mine) { const cam = S.cam; if (cam.shot === mine && cam.mode === 'cine') { if (prev.mode === 'cine' && prev.shot) { cam.shot = prev.shot; S.gfx.camera.fov = prev.fov || 42; S.gfx.camera.updateProjectionMatrix(); } else { if (last) cam.endCine(0.8); else cam.mode = prev.mode; } } if (!prev.cine) S.ui.cine(false); mine = null; prev = null; }
    if (last) { thing = null; used = null; }
  };
  B.about = t => { thing = t && t.x != null ? t : null; };   // what she has just stopped to look at
  B.mine = () => mine;
  B.marks = () => MARKS.map((m, i) => [i, m[0], m[1].source.slice(0, 22)]); B.mark = i => { const s = MARKS[i][2](); if (s) S.cam.move(s.p0, s.l0, s.p1, s.l1, s.dur, s.fov); return !!s; };   // for looking at them, one by one
})(window.SH);
