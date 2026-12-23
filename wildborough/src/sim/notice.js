// What residents notice about the two of you (words: data/notice.js).
//  · What you do most. Each of you gets known for something, separately, and it shows in how you're greeted. It fades if you stop.
//  · What you're doing right now: people passing say something, and people who like you fetch a rod, a can or a hammer and join in.
//  · How you are together: racing, mucking about, one picking the other up. Two of them will stand and talk about you. Alone, they ask after the other.
//  · What's new: clothes, a pet at your heels, the car, the house.
import { TITLES, BOTH, SAME, APART, LOOKS, PET, RIDE, HOUSE, DOING, PAIR } from '../data/notice.js';
import { firstName } from '../core/names.js';
import { ITEMS } from '../data/items.js';
import { createProp } from '../gen/props.js';
import { holdProp } from '../gen/character.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)], hyp = Math.hypot, KNOWN = 10, near = (a, b) => hyp(a.pos.x - b.pos.x, a.pos.z - b.pos.z), WEAR = ['outfit', 'hat', 'hairStyle', 'hairColor', 'beard', 'mustache', 'topColor', 'legColor', 'scarfColor'];
export class Notice {
  constructor(game) {
    this.game = game; this.tick = 0; this.t = 0; this.cool = [6, 6]; this.pairCool = 10; this.helpers = []; this.hold = [null, null]; this.pair = { race: 0, muck: 0, air: [0, 0], was: [false, false] }; this.said = {}; this.driveT = [0, 0]; this.fresh = {};
    const on = (e, f) => game.bus.on(e, f), A = (k, n) => (e) => this.did(e && e.p, k, n), all = (k, n) => () => { for (const p of game.players) this.did(p, k, n); };
    on('askDone', A('kind', 3)); on('questDone', A('kind', 4)); on('travellerHelped', A('kind', 2)); on('giftGiven', ({ p, taste }) => this.did(p, 'kind', taste === 'loved' ? 2 : 0.7)); on('squabbleMended', ({ ps }) => { for (const p of ps || []) this.did(p, 'kind', 3); });
    on('fishCaught', A('angler', 1.5)); on('forage', A('green', 0.6)); on('observe', A('animals', 0.7)); on('befriend', A('animals', 3)); on('petAdopted', A('animals', 4)); on('discovered', A('roamer', 3)); on('fabricated', A('maker', 2)); on('cooked', A('maker', 1));
    on('built', all('maker', 2)); on('partyDone', all('party', 3)); on('matchPlayed', ({ slots }) => { for (const s of slots || []) this.did(game.players[s], 'sporty', 3); }); on('raceRun', ({ racers }) => { for (const r of racers || []) if (r.p) this.did(r.p, 'fast', 3); });
    on('residentBumped', A('bumpy', 1.3)); on('residentScared', A('fast', 2.5)); on('residentForgave', ({ p }) => this.did(p, 'bumpy', -1)); on('vehicleBought', () => { this.fresh.car = game.state.day; }); on('furnished', () => { this.fresh.house = game.state.day; }); on('newDay', () => this.morning());
  }
  get D() { const st = this.game.state; return st.notice || (st.notice = { rep: [{}, {}], as: [null, null], gift: [-9, -9], seen: {} }); }
  // ------------------------------------------------------------------ known for
  did(p, k, n) { if (!p || !p.rec || !TITLES[k]) return; const R = this.D.rep[p.slot]; R[k] = Math.max(0, Math.min(40, (R[k] || 0) + n)); this.settle(p); }
  title(p) { return p ? this.D.as[p.slot] : null; }
  /** What they're known for now. It takes a clear lead to change people's minds. */
  settle(p) {
    const g = this.game, D = this.D, R = D.rep[p.slot], was = D.as[p.slot], top = Object.keys(R).sort((a, b) => R[b] - R[a])[0]; let as = was; if (was && (R[was] || 0) < KNOWN * 0.5) as = null; if (top && R[top] >= KNOWN && (!as || R[top] > (R[as] || 0) * 1.25)) as = top; if (as === was) return; D.as[p.slot] = as; if (!as) return;
    const T = TITLES[as]; if (g.started) g.toast(p, `${T.icon} Word's got round. You're ${T.name} now, ${p.name}.`, 'big'); if (g.chronicle) g.chronicle.note(T.icon, `${p.name} is getting known as ${T.name}: ${T.news}.`); g.npcs.rememberAll(`${p.name} is ${T.news}`, () => Math.random() < 0.3);
  }
  morning() { const D = this.D; for (const p of this.game.players) if (p) { const R = D.rep[p.slot]; for (const k in R) { R[k] *= 0.95; if (R[k] < 0.2) delete R[k]; } this.settle(p); } this.said = {}; }
  once(n, p, k) { const K = `${n.id}|${p.slot}|${k}`, d = this.game.state.day; if (this.said[K] === d) return false; this.said[K] = d; return true; }
  // ------------------------------------------------------------------ as you pass (sim/reactions.js asks, before the everyday hellos)
  wear(p) { const c = Object.assign({}, p.def, p.rec.look || {}); return WEAR.map((k) => c[k] || '').join('|'); }
  changed(was, now) { const a = was.split('|'), b = now.split('|'), d = (k) => a[WEAR.indexOf(k)] !== b[WEAR.indexOf(k)]; if (d('hat')) return b[WEAR.indexOf('hat')] ? 'hat' : 'hatOff'; if (d('hairStyle')) return 'hairStyle'; if (d('outfit')) return 'outfit'; if (d('beard') || d('mustache')) return 'beard'; if (d('hairColor')) return 'hairColor'; return 'colour'; }
  hello(n, p, two) {
    const g = this.game, D = this.D, q = g.partnerOf && g.partnerOf(p), F = (s) => s.replace(/\{p\}/g, p.name).replace(/\{q\}/g, q ? q.name : 'them'), S = D.seen[n.id] || (D.seen[n.id] = [null, null]), fr = g.npcs.rec(n.id).friendship[p.slot] || 0;
    for (const o of two ? [p, two] : [p]) { const now = this.wear(o), was = S[o.slot]; S[o.slot] = now; if (was && was !== now) return (two ? `${o.name}! ` : '') + pick(LOOKS[this.changed(was, now)]); }
    if (fr < 0.5) return null; // (strangers keep it short)
    if (two) { const a = this.title(p), b = this.title(two); if ((a || b) && Math.random() < 0.4 && this.once(n, p, 'both')) { if (a && b && a === b) return pick(SAME).replace('{N}', TITLES[a].name); if (a && b) return pick(BOTH).replace(/\{A\}/g, TITLES[a].name.toUpperCase().slice(0, 1) + TITLES[a].name.slice(1)).replace(/\{B\}/g, TITLES[b].name); } return null; }
    if (q && (q.loc !== p.loc || near(p, q) > 45) && Math.random() < 0.35 && this.once(n, p, 'apart')) return F(pick(APART));
    const pet = g.pets && g.pets.list.find((x) => x.loc === p.loc && x.leader === p.slot && x.rec.mode !== 'stay' && hyp(x.pos.x - p.pos.x, x.pos.z - p.pos.z) < 7); if (pet && Math.random() < 0.3 && this.once(n, p, 'pet')) return pick(PET).replace(/\{pet\}/g, pet.rec.name);
    if (this.fresh.house !== undefined && g.state.day - this.fresh.house <= 3 && Math.random() < 0.3 && this.once(n, p, 'house')) return pick(HOUSE);
    const v = this.lastCar && this.lastCar[p.slot]; if (v && this.t - v.t < 90 && Math.random() < 0.4 && this.once(n, p, 'car')) return pick(RIDE).replace(/\{car\}/g, v.name);
    const as = this.title(p); if (as && Math.random() < 0.5 && this.once(n, p, 'title')) { const T = TITLES[as]; if (T.gift && ITEMS[T.gift] && g.state.day - D.gift[p.slot] >= 2 && fr >= 2) { D.gift[p.slot] = g.state.day; p.give(T.gift, 1); g.toast(p, `${T.icon} ${firstName(n.def)} presses something into your hand: ${ITEMS[T.gift].name}. “For ${T.name}.”`); } if (as === 'fast' || as === 'bumpy') n.anim.play('shrug', 1); return F(pick(T.hello)); }
    return null;
  }
  // ------------------------------------------------------------------ what you're up to
  doing(p) {
    if (!p || p.loc !== 'world' || p.dialog || p.menuOpen) return null; if (p.fishing) return 'fish'; if (p.photo) return 'photo'; if (p.build && !p.build.home) return 'build'; if (p.benchAt) return 'sit'; if (p.mode !== 'foot') return null; if (p.carry) return 'carry'; const a = p.anim.action; if (a === 'hammer') return 'build'; if (a === 'pour' || (p._gardenT || 0) > this.t) return 'garden'; return null;
  }
  gardening(p) { p._gardenT = this.t + 14; this.did(p, 'green', 1); } // (called by the beds and the saplings)
  able(n) { const w = this.game.works; return n.lod === 0 && (!n.job || n.job.phase === 'do') && w.able(n) && !n.chatWith && !n.umb && !(this.game.moods && this.game.moods.isBlue(n.id)) && !(this.game.lives && this.game.players.some((p) => p && this.game.lives.isWary(n, p))); }
  free(p, r) { return this.game.npcs.list.filter((n) => this.able(n) && near(n, p) < r && !this.helpers.some((h) => h.n === n)).sort((a, b) => near(a, p) - near(b, p)); }
  say(n, t, s = 3) { if (this.game.reactions && n.visible) this.game.reactions.say(n, t, s); }
  leave(n) { const g = this.game; if (n.job) g.workdays.end(n); if (n.errand) g.lives.endErrand(n, false); if (n.chore) g.lives.endChore(n); if (n.poi) g.townLife.stop(n, false); }
  watch(p) {
    const g = this.game, k = this.doing(p), H = this.hold[p.slot]; if (!k) { this.hold[p.slot] = H && this.t - H.t < 5 ? H : null; return; } if (H && H.k === k) { H.t = this.t; } else { this.hold[p.slot] = { k, t: this.t, t0: this.t }; return; }
    if (this.cool[p.slot] > 0 || this.t - H.t0 < 3) return; const W = DOING[k], L = this.free(p, 16); if (!L.length) { this.cool[p.slot] = 3; return; }
    const pal = W.join && !this.helpers.some((h) => h.p === p) && L.find((n) => (g.npcs.rec(n.id).friendship[p.slot] || 0) >= 1 && this.said[`${n.id}|${p.slot}|join${k}`] !== g.state.day); if (pal && Math.random() < 0.6 && this.join(pal, p, k)) { this.cool[p.slot] = 40; return; }
    const n = L.find((o) => near(o, p) < 9 && this.said[`${o.id}|${p.slot}|${k}`] !== g.state.day); if (!n) { this.cool[p.slot] = 4; return; } this.once(n, p, k); this.cool[p.slot] = 22; if (!(n.job && n.job.at && n.job.at.seat)) n.yaw = Math.atan2(p.pos.x - n.pos.x, p.pos.z - n.pos.z); n.ch.face.expression = 'happy'; n.exprT = 2.4; if (!n.anim.action) n.anim.play('nod', 1); this.say(n, pick(W.say), 3.4);
  }
  /** Beside you, on the side where there's room, facing what you're facing. */
  beside(p, k) { const g = this.game, H = g.world.height; for (const [a, r] of [[Math.PI / 2, 1.7], [-Math.PI / 2, 1.7], [Math.PI / 2, 2.4], [-Math.PI / 2, 2.4], [2.3, 2], [-2.3, 2]]) { const x = p.pos.x + Math.sin(p.yaw + a) * r, z = p.pos.z + Math.cos(p.yaw + a) * r, y = Math.max(H(x, z), g.world.col.topAt(x, z, p.pos.y + 0.5, 'world')); if (y < 0.3 || Math.abs(y - p.pos.y) > 0.8 || g.world.col.resolve({ x, z }, 0.4, y, 1.6, 'world') || g.players.some((o) => o && o !== p && hyp(o.pos.x - x, o.pos.z - z) < 1)) continue; return { x, z, yaw: k === 'fish' ? p.yaw : Math.atan2(p.pos.x + Math.sin(p.yaw) * 1.2 - x, p.pos.z + Math.cos(p.yaw) * 1.2 - z) }; } return null; }
  join(n, p, k) { const g = this.game, q = this.beside(p, k); if (!q) return false; this.once(n, p, 'join' + k); this.leave(n); g.lives.send(n, q.x, q.z, q.yaw, 'join'); n.boost = 1.4; this.say(n, pick(DOING[k].join), 3.2); this.helpers.push({ n, p, k, q, t: 0, on: 0, idle: 0, obj: null }); return true; }
  help(h, dt) {
    const g = this.game, { n, p, k, q } = h, W = DOING[k]; h.t += dt; h.idle = this.doing(p) === k ? 0 : h.idle + dt; const lost = !n.visible || n.talkingTo || !n.eventDest || !n.eventDest.join || !p || p.loc !== 'world' || hyp(p.pos.x - q.x, p.pos.z - q.z) > 9;
    if (lost || h.idle > 7 || h.on > 40 || (!h.on && h.t > 25)) { h.gone = true; if (h.obj) { if (n.ch.held === h.obj) holdProp(n.ch, null); else if (h.obj.parent) h.obj.parent.remove(h.obj); } if (n.anim.action === W.act) n.anim.stopAction(W.act); g.lives.release(n, 'join'); n.boost = 0; if (h.on > 5) { if (!n.talkingTo) { this.say(n, pick(W.bye), 3.2); n.anim.play('wave', 1.2); } n.ch.face.expression = 'happy'; n.exprT = 2; g.npcs.befriend(n.id, p.slot, 0.25); if (g.lives) g.lives.lift(n.id, 0.06, `a bit of a go at it with ${p.name}`); g.toast(p, `🤝 ${firstName(n.def)} enjoyed that. Friendship +`); } return; }
    if (!h.on) { if (hyp(n.pos.x - q.x, n.pos.z - q.z) > 0.8) return; h.on = 0.01; n.boost = 0; if (!n.ch.held) { h.obj = createProp(W.prop); holdProp(n.ch, h.obj, 'R'); if (W.rot) h.obj.rotation.set(...W.rot); } }
    h.on += dt; n.yaw += Math.atan2(Math.sin(q.yaw - n.yaw), Math.cos(q.yaw - n.yaw)) * Math.min(1, dt * 5); if (!n.anim.action || n.anim.action === W.act) n.anim.keep(W.act, 0.4);
  }
  // ------------------------------------------------------------------ the two of you
  together(dt) {
    const g = this.game, [a, b] = g.players, X = this.pair; if (!a || !b || a.loc !== 'world' || b.loc !== 'world') { X.race = 0; return; } const d = near(a, b), sp = (p) => hyp(p.vel.x, p.vel.z), foot = a.mode === 'foot' && b.mode === 'foot', same = Math.cos(Math.atan2(a.vel.x, a.vel.z) - Math.atan2(b.vel.x, b.vel.z)) > 0.75; let k = null, p = a, q = b;
    X.race = foot && d < 7 && sp(a) > 5 && sp(b) > 5 && same ? X.race + dt : 0; X.muck = Math.max(0, X.muck - dt * 0.35); for (const o of [a, b]) { const up = o.mode === 'foot' && !o.grounded; if (up && !X.was[o.slot] && d < 7) X.muck += 1; X.was[o.slot] = up; }
    if (X.race > 1.4) { k = 'race'; if ((b.pos.x - a.pos.x) * a.vel.x + (b.pos.z - a.pos.z) * a.vel.z > 0) [p, q] = [b, a]; } else if (X.muck > 5) k = 'muck'; else if (a.emote === 'dance' && b.emote === 'dance' && d < 7) k = 'dance'; else if (a.carry && b.carry && d < 4) k = 'carry'; else if (a.anim.action === 'hug' && b.anim.action === 'hug') k = 'hug'; else for (const [x, y] of [[a, b], [b, a]]) if (y.helped === x) { k = 'help'; p = x; q = y; }
    if (!k || this.pairCool > 0 || this.two) return; const mid = { pos: { x: (a.pos.x + b.pos.x) / 2, z: (a.pos.z + b.pos.z) / 2 } }, L = this.free(mid, 15).slice(0, 2); if (!L.length) return; this.pairCool = 45; X.race = X.muck = 0; const F = (s) => s.replace(/\{p\}/g, p.name).replace(/\{q\}/g, q.name), line = pick(PAIR[k]).map(F);
    this.two = { L, line, t: 0, k: 0, mid }; for (const n of L) { n.ch.face.expression = k === 'muck' || k === 'race' ? 'surprised' : 'happy'; n.exprT = 4; if (!(n.job && n.job.at && n.job.at.seat)) n.yaw = Math.atan2(mid.pos.x - n.pos.x, mid.pos.z - n.pos.z); if (g.reactions) g.reactions.rx(n).cd = 9; } this.say(L[0], line[0], 3.4); if (g.together && this.said.pair !== g.state.day) { this.said.pair = g.state.day; g.together.grow(10); }
  }
  // ------------------------------------------------------------------ frame
  update(dt) {
    const g = this.game; if (!g.started || !g.works) return; this.t += dt; for (const i of [0, 1]) this.cool[i] -= dt; this.pairCool -= dt; for (const h of this.helpers) this.help(h, dt); if (this.helpers.some((h) => h.gone)) this.helpers = this.helpers.filter((h) => !h.gone);
    if (this.two) { const T = this.two; T.t += dt; if (T.k === 0 && T.t > 2.8) { T.k = 1; if (T.L[1]) { this.say(T.L[1], T.line[1], 3.4); T.L[0].ch.face.expression = 'laugh'; T.L[0].exprT = 2; } } if (T.t > 6) this.two = null; }
    this.tick -= dt; if (this.tick > 0) return; const s = 0.25 - this.tick; this.tick = 0.25; this.together(s); this.lastCar = this.lastCar || [null, null];
    for (const p of g.players) { if (!p) continue; this.watch(p); const v = p.mode === 'vehicle' && p.vehicle && p.vehicle.veh; if (v && !v.isMount && v.spec) { this.lastCar[p.slot] = { t: this.t, name: v.spec.name.replace(/^The /, '') }; if (p.vehicle.seat === 0 && Math.abs(v.speed) > 15) { this.driveT[p.slot] += s; if (this.driveT[p.slot] > 20) { this.driveT[p.slot] = 0; this.did(p, 'fast', 1); } } } if (p.emote === 'dance') { p._danceS = (p._danceS || 0) + s; if (p._danceS > 8) { p._danceS = 0; this.did(p, 'party', 1); } } }
  }
  rows(p) { const g = this.game, out = [], q = g.partnerOf && g.partnerOf(p); for (const o of [p, q]) if (o) { const as = this.title(o); if (as) out.push({ label: `${TITLES[as].icon} ${o === p ? 'You\'re' : `${o.name} is`} ${TITLES[as].name}`, sub: `That's what they say about town: ${TITLES[as].news}.` }); } return out; }
  load() { this.helpers = []; this.two = null; this.said = {}; }
}
