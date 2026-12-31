/* The people department, on sculpted figures. src/people/index.js hands over to this; its contract is the comment there, and everything in it still holds.
   A Figure promises all of that, and also:
     f.pose(name, { over, hold, then, again, fx, sx, from: yaw of the blow, face, cut })    a pose that happens once ends by itself and goes on to the next
     f.done            0..1 through a pose that happens once          people.POSE[name].hit    seconds until a blow lands
     f.face(name)      neutral set angry smirk hurt shock sad dead grin afraid wry doubt tired warm
     f.say(text, seconds)    the mouth follows the spelling. Done for you when talk says a line
     f.touch('L' | 'R', { x, y, z } | null, { over, palm: { x, z }, shape })    a hand on a rail, a wall, a shoulder; the point is read every step
     f.give('R', object, { shape: 'grip' | 'pinch' | 'cup' })    in the palm, its own y along the fist.  f.take('R')
     f.fingersAs('L', 'fist' | '')   f.mark(0..1, seconds) the mark on his hand   f.ladder({ gap, reach, base })   f.dip(v) knees give   f.settle() be there now
     f.detail(0 close | 1 play | 2 far)  is chosen for you in frame()
   people.ready(ids)   a promise: these people have their own bodies. Ask while the screen is dark
   A blow, a vault, a landing and the rest are in poses.js; content may add more (addPose). */
import { makeFigure, Bodies } from './figure.js'; import { POSES, HANDS, SHAPES, addPose } from './poses.js'; import { FACES } from './face.js';
/* o.cast(game, spec, id, castId): somebody else's figure for this person, or null. o.load(game, ids): fetches the bodies of those of them that are his */
export function install(game, overlap, o = {}) {
  const { layers } = game, list = new Map(), bodies = new Bodies(game), row = [];
  const signed = () => !!(game.store.decl.signed && game.store.get('signed')), sync = () => { for (const f of row) if (f.spec.mark && f.id === 'dez') f.mark(signed() ? 1 : 0); }; game.bus.on('save.loaded', sync); game.bus.on('flow.checkpoint', sync);
  /* left standing in the street, he does what a man does with his hands when he has just found out he is dead. The first step stops it */
  let bored = 0, busy = ''; const chance = game.rng('people.alone'); function alone(f, dt) { if (busy) { if (f.poseName !== busy) busy = ''; else if (f.speed > 0.15 || !game.mode.is('street')) { busy = ''; f.pose('idle', { over: 0.2 }); } return; } if (f.poseName !== 'idle' || f.handsName !== 'none' || f.speed > 0.05 || !game.mode.is('street')) { bored = 0; return; } bored += dt; if (bored < 11) return; bored = chance.range(-9, 0); const n = f.marked > 0.5 && chance.next() < 0.5 ? 'look_at_hand' : chance.next() < 0.5 ? 'collar' : 'wipe_rain'; f.pose(n, { over: 0.4 }); busy = n; }
  const P = {
    POSE: POSES, get POSES() { return Object.keys(POSES); }, HANDS: Object.keys(HANDS), FACES: Object.keys(FACES), SHAPES: Object.keys(SHAPES), addPose, hasPose: n => !!POSES[n], overlap: (a, b) => overlap(a, b), bodies,
    makeFigure: (spec, id, castId) => o.cast && o.cast(game, spec, id, castId) || makeFigure(game, bodies, spec, id, castId), ready: (ids = ['dez']) => Promise.all([...ids.map(i => bodies.load(i, (game.content.cast[i] || {}).spec)), o.load ? o.load(game, ids) : null]),
    make(castId, layer = 'tonight', at = null, id = castId) { if (list.has(id)) P.remove(id); const f = P.makeFigure(game.data.cast(castId).spec, id, castId); f.castId = castId; f.layer = layer; layers.groups[layer].add(f.root); game.track(f.mover, f.root); list.set(id, f); row.push(f); if (at) { const m = typeof at === 'string' ? game.world.mark(at) : { x: at[0], y: at[1], z: at[2], yaw: at[3] || 0 }, y = game.world.ground(m.x, m.z, m.y); f.place(m.x, y > -1e3 ? y : m.y, m.z, m.yaw); } if (castId === 'dez' && signed()) f.mark(1); return f; },
    get: id => list.get(id) || null, all: () => row.slice(), remove(id) { const f = list.get(id); if (f) { f.dispose(); list.delete(id); row.splice(row.indexOf(f), 1); } }, clear(layer) { for (const f of row.slice()) if (!layer || f.layer === layer) P.remove(f.id); },
    fixed(dt, w) { for (let i = 0; i < row.length; i++) { const f = row[i]; if (f.id === 'dez') { if (f.done !== undefined) alone(f, dt); f.live(dt); } else f.live(w); } },
    /* how closely each is looked at: by how much of the picture he fills */
    frame() { const e = game.cam && game.cam.three, tier = game.quality.tier; if (!e || game.headless) return; const tall = 1 / Math.tan(e.fov * Math.PI / 360); for (let i = 0; i < row.length; i++) { const f = row[i], p = f.root.position; if (f.cast || f.frozen || !f.root.visible) continue; const d = Math.max(0.4, Math.sqrt((p.x - e.position.x) ** 2 + (p.y + 1.2 - e.position.y) ** 2 + (p.z - e.position.z) ** 2)), s = tall / d * f.height, now = f.lod, up = 1.12; let n = s > (now === 0 ? 1.7 / up : 1.7) ? 0 : s > (now < 2 ? 0.42 / up : 0.42) ? 1 : 2; if (tier === 'phone') n = Math.min(2, n + 1); if (n === 0) bodies.near(f); if (n !== now) f.detail(n); } },
    reset() { P.clear(); }
  };
  /* a pose in a content file stands in until somebody has drawn it here */
  for (const n in game.content.poses || {}) if (!POSES[n] || !POSES[n].drawn) addPose(n, game.content.poses[n]);
  game.bus.on('store.flag', (n, v) => { if (n === 'signed') { for (const f of row) if (f.spec.mark && f.id === 'dez') f.mark(v ? 1 : 0, v ? 3 : 0); } });
  game.bus.on('talk.line', l => { if (!l || !l.say) return; const f = l.who && P.get(l.who); if (f && f.say) f.say(l.say, 0.4 + l.say.length * 0.052); });
  if (!game.headless) P.ready(['dez']).catch(() => {});   /* he is in the first picture: ask for him before anybody asks for that */
  const R = game.rules, who = (n, fn) => R.effect(n, ['?', '?'], (id, a) => { const f = P.get(id); if (f) fn(f, a); }); who('pose', (f, a) => f.pose(a)); who('hands', (f, a) => f.hands(a)); who('face', (f, a) => f.face(a)); R.effect('put', ['?', 'marks'], (id, m) => { const f = P.get(id) || P.make(id), k = game.world.mark(m); f.place(k.x, k.y, k.z, k.yaw); }); R.effect('away', ['?'], id => P.remove(id)); return P;
}
