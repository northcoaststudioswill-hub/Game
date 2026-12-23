// Residents' own projects, out where you can see them (the things themselves: gen/works.js; how they move along: sim/workdays.js goals).
//  · Each stands where its owner works on it, a stage further on every day or two, and leaves something in the valley for good when it's done.
//  · They get stuck, and ask a friend: the two of them turn up and get on with it together, and get on better afterwards.
//  · You can lend a hand once a day each. Both of you on the same day, and it's as good as done by morning.
//  · When something's finished, whoever's about comes to see it.
import * as THREE from 'three';
import { WORKS, JOKES } from '../gen/works.js';
import { bakeStatic } from '../gen/geo.js';
import { ROAD_POINTS } from '../world/terrain.js';
import { firstName } from '../core/names.js';
import { NPC_BY_ID } from '../data/npcs.js';
import { Crowd, free } from './crowd.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)], hyp = Math.hypot, PATCH = [-12.5, 49.5], EVERY = { think: 4, gesture: 3.4, stretch: 6, scan: 5, point: 4 };
const my = (name) => (/^\w+ing /.test(name) ? name : `my ${name}`), their = (o, name) => (/^\w+ing /.test(name) ? `${o}'s project: ${name}` : `${o}'s ${name}`), low = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const ASK = ['{h}! I need {need}. You\'ll do.', '{h}, have you got a minute? I need {need}.', 'It\'s no good, {h}. I need {need}.'], YES = ['On my way! Is it heavy?', 'Me? Oh, go on then.', 'I was hoping you\'d ask.', 'Will there be biscuits?'];
const BUSY = [['Left a bit. Your other left.', 'I\'ve only got the two lefts.'], ['Hold that. Don\'t breathe on it.', '…Can I breathe now?'], ['What does this bit do?', 'That\'s your button. It came off.'], ['Is it meant to look like that?', 'It is now.'], ['I think it\'s smiling at us.', 'Don\'t encourage it.'], ['Gently. GENTLY.', 'This IS gently.']];
const DONE = ['Look at that! Look at US!', 'That\'s further than I\'d have got in a week.', 'Same time tomorrow? No? All right.'];

export class Works {
  constructor(game) {
    this.game = game; this.grow = {}; this.kept = {}; this.t = 0; this.tick = 0; this.scene = null; this.party = null; this.at = {};
    game.bus.on('newDay', () => { this.sync(); this.ask(); });
  }
  get W() { return this.game.workdays; }
  get D() { const st = this.game.state; return st.works || (st.works = { made: {}, aid: null, next: 2, shown: {} }); }
  // ------------------------------------------------------------------ where things stand
  spot(at, clear = []) {
    const g = this.game, w = g.world, [id, lx, lz, r] = at, k = at.join('|'); if (this.at[k]) return this.at[k]; let x, z, yaw = r, y;
    if (id === null) { x = lx; z = lz; } else if (id === 'patch') { x = PATCH[0] + lx; z = PATCH[1] + lz; } else if (id === 'pier') { x = 30 + lx; z = 112 + lz; y = 1.08; } else if (id === 'shore') { x = 19 + lx; z = 104.5 + lz; } else if (id === 'float') { x = 33.4; z = 121; y = 0.02; } else if (id === 'pool') { const P = g.herds.pools.meadow; x = P.x + lx; z = P.z + lz; } else if (id === 'lane') { const R = ROAD_POINTS.coast, i = Math.floor(R.length * 0.42), q = R[i], n = R[i + 1], l = hyp(n[0] - q[0], n[1] - q[1]) || 1; x = q[0] + (n[1] - q[1]) / l * 5.2; z = q[1] - (n[0] - q[0]) / l * 5.2; yaw = Math.atan2(q[0] - x, q[1] - z); }
    else { const b = w.buildings[id], c = Math.cos(b.def.rot), s = Math.sin(b.def.rot); x = b.def.x + lx * c + lz * s; z = b.def.z - lx * s + lz * c; yaw = b.def.rot + r; y = undefined; }
    const fixed = id === 'float' || id === 'pier'; if (!fixed && !at.up) { const ok = (X, Z) => { const h = w.height(X, Z); return h > 0.35 && !w.terrain.isRoad(X, Z) && !clear.some((c) => hyp(c.x - X, c.z - Z) < 1.75) && !w.col.resolve({ x: X, z: Z }, 0.75, h, 1.4, 'world'); }; if (!ok(x, z)) out: for (const q of [0.6, 1.1, 1.7, 2.4, 3.2, 4.2]) for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2, X = x + Math.sin(t) * q, Z = z + Math.cos(t) * q; if (ok(X, Z)) { x = X; z = Z; break out; } } }
    return (this.at[k] = { x, z, yaw, y: y === undefined ? w.height(x, z) : y });
  }
  spec(id) { const { r, d, done } = this.W.goal(id); return { r, d, done, S: WORKS[d.name] || null }; }
  /** The keepsake for a finished project: where it goes, kept clear of the spot where the next one will be made. */
  keepAt(name, owner) { const S = WORKS[name], K = S.keep, same = K.at.join() === S.at.join(); if (K.y !== undefined) { const a = K.at.slice(); a.up = true; const s = this.spot(a), b = this.game.world.buildings[K.at[0]]; return { ...s, y: b.y + K.y }; } const clear = [this.spot(S.at)]; if (!same) return this.spot(K.at, K.float || K.at[0] === 'pier' ? [] : clear.concat(this.others(name))); clear.push(...this.others(name)); const i = this.W.defs(owner).findIndex((d) => d.name === name), a = K.at.slice(), sg = a[0] === 'pool' || a[0] === null ? 0 : Math.sign(a[1]) || 1; if (sg && !i) a[1] += sg * 1.7; else a[2] += (sg ? -1.9 : 1.8) * (sg ? 1 : i + 1); return this.spot(a, clear); }
  others(name) { return Object.values(this.kept).filter((e) => e.name !== name && e.K.y === undefined).map((e) => e.spot); }
  put(name, spot, make, r, bake = true) {
    const g = this.game, o = new THREE.Group(); o.name = 'work_' + name; make(o); o.position.set(spot.x, spot.y, spot.z); o.rotation.y = spot.yaw; if (bake) bakeStatic(o); g.scene.add(o); const e = { o, spot, name }; if (r) e.c = g.world.col.add({ type: 'circle', x: spot.x, z: spot.z, r, y0: spot.y - 1, y1: spot.y + 1.3, noCam: true }); return e;
  }
  drop(e) { if (!e) return; if (e.o.parent) e.o.parent.remove(e.o); e.o.traverse((m) => { if (m.userData.own) { m.material.map.dispose(); m.material.dispose(); m.geometry.dispose(); } }); if (e.c) this.game.world.col.remove(e.c); }
  /** Put everything where it's got to. */
  sync() {
    const g = this.game, day = g.state.day; for (const n of g.npcs.list) {
      const { r, d, done, S } = this.spec(n.id), cur = this.grow[n.id]; if (!S) { this.drop(cur); delete this.grow[n.id]; continue; } if (done && this.D.made[d.name] === undefined) this.D.made[d.name] = day;
      const k = done ? -1 : r.s, key = d.name + k; if (!cur || cur.key !== key) { this.drop(cur); delete this.grow[n.id]; if (k >= 0) { const sp = this.spot(S.at), e = S.grow ? this.put(d.name, sp, (o) => S.grow(o, k, d.steps.length), S.at[0] === 'pier' ? 0.25 : 0.5) : { o: new THREE.Group(), spot: sp, name: d.name }; e.key = key; e.id = n.id; this.grow[n.id] = e; } }
      const id = 'work_' + n.id; if (!g.interactions.items.has(id)) g.interactions.add({ id, pos: () => { const e = this.grow[n.id]; return e ? e.spot : null; }, r: 2.1, prio: 0.35, label: (p) => this.label(p, n), act: (p) => this.hand(p, n) });
    }
    for (const [name] of Object.entries(this.D.made)) if (!this.kept[name] && WORKS[name]) { const owner = g.npcs.list.find((n) => this.W.defs(n.id).some((d) => d.name === name)); if (!owner) continue; const K = WORKS[name].keep, sp = this.keepAt(name, owner.id), e = this.put(name, sp, K.make, K.y !== undefined || K.float ? 0 : WORKS[name].keep.at[0] === 'pier' ? 0.22 : 0.5, !K.clock); e.owner = owner.id; e.K = K; this.kept[name] = e; const low0 = K.y !== undefined ? { x: sp.x, y: g.world.height(sp.x, sp.z), z: sp.z } : sp; g.interactions.add({ id: 'kept_' + name, pos: low0, r: K.float ? 3.4 : K.y !== undefined ? 3.2 : 2, prio: 0.02, label: (p) => (p.mode === 'foot' ? `👀 Look at ${their(firstName(owner.def), name)}` : null), act: (p) => this.read(p, e) }); }
  }
  load() { for (const k in this.grow) this.drop(this.grow[k]); this.grow = {}; for (const k in this.kept) { this.drop(this.kept[k]); this.game.interactions.remove('kept_' + k); } this.kept = {}; this.scene = null; this.party = null; this.sync(); }
  read(p, e) {
    const g = this.game, st = g.state; let t = e.K.read; if (e.K.joke) t = pick(JOKES); if (e.K.clock) { const h = Math.floor(st.hour) % 12 || 12, m = Math.floor((st.hour % 1) * 60); t = `It says ${h}:${String(m).padStart(2, '0')}. It's right. It's always right. Hollis has stopped arguing with it.`; }
    if (e.K.birthdays && g.calendar) { let b = null; for (let k = 0; k < 40 && !b; k++) { const L = g.calendar.birthdayOn(st.day + k); if (L.length) b = [L[0], k]; } t = b ? `Next: ${firstName(b[0])}, ${b[1] === 0 ? 'TODAY' : b[1] === 1 ? 'tomorrow' : `in ${b[1]} days`}. "I know what they want, too. Ask me."` : 'Nobody for ages. "Make one up," says a note.'; } g.toast(p, `👀 ${t}`);
  }
  // ------------------------------------------------------------------ lending a hand
  label(p, n) { if (p.mode !== 'foot') return null; const { r, d, done, S } = this.spec(n.id); if (!S || done || !this.grow[n.id]) return null; return (r.hands && r.hands[p.slot]) === this.game.state.day ? `👀 ${their(firstName(n.def), d.name)}` : `🛠️ Lend a hand with ${their(firstName(n.def), d.name)}`; }
  hand(p, n) {
    const g = this.game, day = g.state.day, { r, d, S } = this.spec(n.id), H = r.hands || (r.hands = [-1, -1]); if (H[p.slot] === day) { g.toast(p, `👀 “${d.steps[Math.min(r.s, d.steps.length - 1)]}”`); return; }
    H[p.slot] = day; r.help = day; if (g.notice) g.notice.did(p, 'kind', 1.5); const two = H[0] === H[1], sp = this.grow[n.id].spot; p.yaw = Math.atan2(sp.x - p.pos.x, sp.z - p.pos.z); p.vel.set(0, 0, 0); p.anim.play('interact', 1.6); g.audio.sfx('thunk', p.pos); g.npcs.befriend(n.id, p.slot, 0.35); if (g.memory) g.memory.add(n.id, 'hand', two ? [0, 1] : [p.slot], { what: d.name }); if (g.lives) g.lives.lift(n.id, 0.05, `${p.name} helped with ${my(d.name)}`);
    if (two) { r.both = day; if (g.together) g.together.grow(15); g.toast(null, `🛠️ Between you, ${firstName(n.def)} will be a good step further on by morning.`); } else g.toast(p, `🛠️ You do your bit. ${firstName(n.def)} needs ${S.need}, and today that's you.`);
    const A = this.D.aid; if (A && A.o === n.id && A.day === day && A.state === 'wait') { A.you = true; } if (n.visible && n.loc === 'world' && hyp(n.pos.x - sp.x, n.pos.z - sp.z) < 9 && g.reactions) { g.reactions.say(n, pick(['Oh, you beauty. Hold that end.', 'Many hands! Well. Two more.', 'I was just about to ask!']), 3); n.ch.face.expression = 'happy'; n.exprT = 2; }
  }
  /** Something for the owner to do about it when they're at work nearby (added to their day by sim/workdays.js). */
  jobs(n) {
    const e = this.grow[n.id]; if (!e || !n.entry || n.entry[2] !== 'work') return []; const { d, S } = this.spec(n.id), s = e.spot; if (!S || !S.grow || hyp(s.x - n.pos.x, s.z - n.pos.z) > 45) return []; const q = this.stand(e, 0), k = EVERY[S.act]; if (!q) return []; return [{ ...q, act: S.act, prop: k ? undefined : S.prop, every: k, level: S.act === 'read' || S.act === 'sip' || undefined, side: S.prop === 'notebook' ? 'L' : undefined, doing: `working on ${my(d.name)}`, dur: [22, 38], w: 1.6, mine: true }];
  }
  /** A clear place to stand at it, facing it: i = 0 in front, 1 and 2 to the sides. */
  stand(e, i) { const s = e.spot, W = this.game.npcs.ways; for (const da of [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, 2, -2]) for (const q of [1.05, 1.35, 1.7]) { const a = s.yaw + [0, 0.95, -0.95][i] + da, x = s.x + Math.sin(a) * q, z = s.z + Math.cos(a) * q; if (!W || W.cell(Math.round(x * 2), Math.round(z * 2)) !== null) return { x, z, yaw: Math.atan2(s.x - x, s.z - z) }; } return null; }
  // ------------------------------------------------------------------ asking a friend
  ask(force) {
    const g = this.game, D = this.D, day = g.state.day; if (D.aid && D.aid.day === day) return; D.aid = null; if (day < D.next && !force) return; const own = g.npcs.list.filter((n) => { const { done, S } = this.spec(n.id); return S && !done && this.grow[n.id] && !g.npcs.rec(n.id).employer && (!force || n.id === force); }), o = pick(own.length ? own : [null]); if (!o) return;
    // a time that suits them both: nobody's due at a stall or a show
    const idle = (n, h) => this.idle(n, h); let h = null, at = 0; for (let k = 0; k < 14 && !h; k++) { at = 9.5 + Math.random() * 7.5; if (!idle(o, at)) continue; const L = g.npcs.list.filter((n) => n !== o && !g.npcs.rec(n.id).employer && !g.bonds.rivals(o.id, n.id) && idle(n, at)).map((n) => [n, g.bonds.get(o.id, n.id) + Math.random() * 45]).sort((a, b) => b[1] - a[1]); h = L[0]; }
    if (!h) { D.next = day + 1; return; } D.aid = { o: o.id, h: h[0].id, day, at, state: 'wait' }; D.next = day + (Math.random() < 0.6 ? 1 : 2);
  }
  /** Nothing else on at that hour: no stall or show, and not their afternoon off with someone. */
  idle(n, h) { const G = this.game.gatherings, off = this.W.today(); return !(off && off.pair.includes(n.id) && h > 12.5) && !(G && (G.part(n, h) || G.part(n, h + 0.8))); }
  able(n) { const g = this.game; return n.visible && n.loc === 'world' && !n.away && !n.companion && !n.talkingTo && (!n.eventDest || n.eventDest.errand || n.eventDest.chore) && !n.inside && !(g.gatherings && g.gatherings.busy(n)); }
  aid(dt) {
    const g = this.game, D = this.D, A = D.aid, st = g.state; if (!A || A.day !== st.day || A.state === 'done') return; const o = g.npcs.byId[A.o], h = g.npcs.byId[A.h], e = this.grow[A.o]; if (!o || !h || !e) { A.state = 'done'; return; }
    if (!this.scene) {
      if (this.tick > 0 || st.hour < A.at) return; const wet = g.weather && g.weather.now.rain > 0.3, near = g.players.some((p) => p && p.loc === 'world' && Math.min(hyp(p.pos.x - o.pos.x, p.pos.z - o.pos.z), hyp(p.pos.x - e.spot.x, p.pos.z - e.spot.z)) < 60);
      if (st.hour > A.at + 3.5 || (!near && st.hour > A.at + 1)) { this.settled(o, h, false); return; } if (wet || !near || !this.able(o) || !this.able(h) || !this.idle(o, st.hour) || !this.idle(h, st.hour)) return; const a = this.stand(e, 1), b = this.stand(e, 2); if (!a || !b) { A.state = 'done'; return; } for (const n of [o, h]) { if (n.job) this.W.end(n); n.chatWith = null; if (n.errand) g.lives.endErrand(n, false); if (n.chore) g.lives.endChore(n); if (n.poi && g.townLife) g.townLife.stop(n, false); }
      // from the other side of the valley: they've already set off
      const seen = (n) => n.lod === 0 && g.players.some((p) => p && p.loc === 'world' && hyp(p.pos.x - n.pos.x, p.pos.z - n.pos.z) < 40); [[o, a], [h, b]].forEach(([n, q], i) => { if (hyp(n.pos.x - q.x, n.pos.z - q.z) > 45 && !seen(n)) { const t = Math.atan2(n.pos.x - q.x, n.pos.z - q.z); for (const r of [26, 22, 18, 14]) { const x = q.x + Math.sin(t + i * 0.3) * r, z = q.z + Math.cos(t + i * 0.3) * r, y = g.world.height(x, z); if (y > 0.5 && !g.world.col.resolve({ x, z }, 0.5, y, 1.7, 'world')) { n.pos.set(x, y, z); break; } } } g.lives.send(n, q.x, q.z, q.yaw, 'aid'); n.boost = 1.4; });
      const { S } = this.spec(o.id); this.say(o, pick(ASK).replace('{h}', firstName(h.def)).replace('{need}', S.need), 4); this.scene = { o, h, e, a, b, k: 0, t: 0 }; setTimeout(() => this.say(h, pick(YES), 3), 2400); return;
    }
    const S = this.scene, lost = [o, h].some((n) => !n.eventDest || !n.eventDest.aid || n.talkingTo || !n.visible); S.t += dt; if (lost || S.t > 95) { const did = S.k > 0; this.over(); if (did || S.t > 95) this.settled(o, h, did); return; }
    if (S.k === 0) { if ([[o, S.a], [h, S.b]].every(([n, q]) => hyp(n.pos.x - q.x, n.pos.z - q.z) < 1)) { S.k = 1; S.t = 0; S.line = pick(BUSY); for (const n of [o, h]) n.boost = 0; } return; }
    const W = this.spec(o.id).S, act = EVERY[W.act] ? 'tinker' : W.act; for (const n of [o, h]) { const q = n === o ? S.a : S.b; n.yaw += Math.atan2(Math.sin(q.yaw - n.yaw), Math.cos(q.yaw - n.yaw)) * Math.min(1, dt * 5); }
    if (S.t < 20) { if (!S.pause) { if (!o.anim.action || o.anim.action === act) o.anim.keep(act === 'read' || act === 'sip' || act === 'fiddle' ? 'tinker' : act, 0.4); if (!h.anim.action || h.anim.action === 'pat' || h.anim.action === 'tinker') h.anim.keep(S.t % 9 < 5 ? 'tinker' : 'pat', 0.4); } if (S.k === 1 && S.t > 6) { S.k = 2; this.say(h, S.line[0], 3.2); } if (S.k === 2 && S.t > 10) { S.k = 3; this.say(o, S.line[1], 3.2); } return; }
    if (S.k < 4) { S.k = 4; for (const n of [o, h]) { n.anim.stopAction(); n.anim.play('celebrate', 1.5); n.ch.face.expression = 'happy'; n.exprT = 3; } this.say(o, pick(DONE), 3); g.audio.sfx('chime', e.spot); } if (S.t > 23.5) { this.over(); if (g.squabbles && g.bonds.get(o.id, h.id) >= 40 && !o.umb && !h.umb && hyp(o.pos.x - h.pos.x, o.pos.z - h.pos.z) < 2.4) g.squabbles.hug(o, h); this.settled(o, h, true); }
  }
  say(n, t, s) { if (this.game.reactions && n.visible) this.game.reactions.say(n, t, s); }
  over() { const S = this.scene; this.scene = null; if (S) for (const n of [S.o, S.h]) this.game.lives.release(n, 'aid'); }
  settled(o, h, seen) {
    const g = this.game, A = this.D.aid, { r, d } = this.spec(o.id), O = firstName(o.def), H = firstName(h.def); if (A) A.state = 'done'; r.aid = g.state.day; g.bonds.nudge(o.id, h.id, 6, `over ${d.name}`); if (g.lives) { g.lives.lift(o.id, 0.08, `${H} gave me a hand with ${my(d.name)}`, `${H} came and helped. Just like that!`); g.lives.lift(h.id, 0.05, `I helped ${O} today`, `I've been helping ${O}. I'm not sure what I helped with.`); } g.npcs.remember(o.id, `${H} gave me a hand with ${my(d.name)}`, { own: true });
    if (seen) for (const p of g.players) if (p && p.loc === 'world' && hyp(p.pos.x - o.pos.x, p.pos.z - o.pos.z) < 35) g.toast(p, `🛠️ ${H} gave ${O} a hand. ${O}'s further on, and they're both delighted with themselves.`);
  }
  // ------------------------------------------------------------------ come and see
  unveil() {
    const g = this.game, D = this.D, st = g.state; if (this.party || st.hour < 8.5 || st.hour > 20) return; for (const [name, day] of Object.entries(D.made)) { const e = this.kept[name]; if (!e || D.shown[name] || st.day - day > 2 || st.day < day) continue; const s = e.spot, P = g.players.filter((p) => p && p.loc === 'world' && !p.dialog && p.mode === 'foot' && hyp(p.pos.x - s.x, p.pos.z - s.z) < 24); if (!P.length) continue; const o = g.npcs.byId[e.owner]; if (!o || !free(g, o)) continue; D.shown[name] = st.day;
      if (o.job) this.W.end(o); o.inside = null; const q = this.stand(e, 1) || { x: s.x + 1.2, z: s.z, yaw: 0 }; o.pos.set(q.x, g.groundAt(q.x, q.z, 60, 'world'), q.z); o.loc = 'world'; o.visible = true; g.lives.send(o, q.x, q.z, Math.atan2(P[0].pos.x - q.x, P[0].pos.z - q.z), 'show'); const spots = []; for (let i = 0; i < 9; i++) { const a = s.yaw + (i - 4) * 0.42, r = 3 + (i % 2) * 0.7; spots.push({ x: s.x + Math.sin(a) * r, z: s.z + Math.cos(a) * r }); }
      const { d } = { d: this.W.defs(e.owner).find((k) => k.name === name) }, crowd = new Crowd(g, spots, () => ({ x: s.x, z: s.z, hot: true }), 5); this.party = { o, crowd, t: 0, d, name }; g.toast(null, `🏅 ${this.W.defs(e.owner) && /^[A-Z]/.test(d.done) ? d.done : `${firstName(o.def)} ${d.done}`}. Come and see!`, 'big'); g.audio.sfx('fanfare', s); crowd.all(); this.say(o, d.then, 5); o.anim.play('celebrate', 2); return; }
  }
  update(dt) {
    const g = this.game; if (!g.started || !g.workdays) return; this.t += dt; this.tick -= dt; const due = this.tick <= 0; this.aid(dt); if (due) this.tick = 0.5;
    if (this.party) { const P = this.party; P.t += dt; P.crowd.update(dt); if (P.t > 16) { P.crowd.release(); g.lives.release(P.o, 'show'); this.party = null; } }
    const F = this.kept['mending the old boat']; if (F && F.o.visible) { F.o.position.y = F.spot.y + Math.sin(this.t * 1.1) * 0.05; F.o.rotation.z = Math.sin(this.t * 0.8) * 0.04; } const K = this.kept['fixing the town clock']; if (K && K.o.visible) { const h = K.o.getObjectByName('hour'), m = K.o.getObjectByName('min'), t = g.state.hour; if (h) h.rotation.z = -(t % 12) / 12 * Math.PI * 2; if (m) m.rotation.z = -(t % 1) * Math.PI * 2; }
    if (!due) return; const eyes = g.players.filter((p) => p && p.loc === 'world'); for (const e of [...Object.values(this.grow), ...Object.values(this.kept)]) { const r = e.K && e.K.clock ? 140 : 70; e.o.visible = eyes.some((p) => hyp(p.pos.x - e.spot.x, p.pos.z - e.spot.z) < r); } this.unveil();
  }
  rows() { const g = this.game, A = this.D.aid; if (!A || A.day !== g.state.day || A.state !== 'wait' || !NPC_BY_ID[A.o]) return []; const o = g.npcs.byId[A.o], { d, S } = this.spec(A.o); if (!o || !S) return []; return [{ label: `🛠️ ${firstName(o.def)} needs ${S.need}`, sub: `For ${/^\w+ing /.test(d.name) ? d.name : 'the ' + d.name}. ${firstName(g.npcs.byId[A.h].def)} is coming to help later. You could too.` }]; }
}
