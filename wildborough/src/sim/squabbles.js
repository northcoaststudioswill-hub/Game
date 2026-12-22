// How residents show what they think of each other.
//  · Friends hug when they meet and walk a little way together afterwards.
//  · Every few days two of them fall out over something small and silly. They huff, turn their backs, and tell you all about it. Hear both
//    sides, then find something to say that mends it. Faster with two of you: one talks to each at the same time. Left alone it blows over.
//    One squabble at a time, and nobody's real friendship is harmed: usually the opposite.
import { NPC_BY_ID } from '../data/npcs.js';
import { firstName } from '../core/names.js';
import { QUARRELS } from '../data/more.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)], first = firstName, hyp = Math.hypot;
// over: what it's about; sides: what each of them says (in either order); say: [your line, does it work, what they answer]
const OVER = [
  { id: 'bun', over: 'the last cinnamon bun', sides: ['There was ONE bun left. I\'d said good morning to it. I turned round for my purse, and {o} had it. In their mouth.', 'It was a bun on a counter! Nobody\'s name was on it! I checked it for a name, and then I ate it.'],
    say: [['They saved you the next one.', 1, 'The next one? With the icing? …Well. That\'s different. That\'s a proper apology, that is.'], ['It was probably stale.', 1, 'Ha! It did look a bit tired, now you say it. Poor {o}. Serves them right. Bless them.'], ['It was delicious, I heard.', 0, 'WHY would you tell me that?']] },
  { id: 'ladder', over: 'a borrowed ladder', sides: ['I lent {o} my ladder in spring. SPRING. I\'ve been changing lightbulbs off a pile of encyclopaedias.', '{o} never asked for it back! They just sigh at me across the square. I thought it was hay fever.'],
    say: [['They think you gave it to them.', 1, 'Gave it…? Oh. Oh no. I may have said "keep it as long as you like." I do say that.'], ['Share it. Tuesdays and Thursdays.', 1, 'A ladder rota. I love a rota. Why didn\'t I think of a rota?'], ['How tall is the pile, exactly?', 0, 'It\'s up to M. Don\'t change the subject.']] },
  { id: 'cockerel', over: 'a noisy cockerel', sides: ['That bird crows at four. Then at five past four, in case I missed it. And {o} FEEDS it!', 'He\'s a good bird with a lot to say. {o} snores louder than he crows, and nobody writes letters about that.'],
    say: [['He\'s only crowing hello to you.', 1, 'To me? At four in the morning? …That\'s rather sweet, actually. The poor confused thing.'], ['Try earmuffs. For the cockerel.', 1, 'Tiny earmuffs. Oh, I\'m going to knit those. I\'m going to knit those TONIGHT.'], ['Do you snore?', 0, 'Who told you that? Was it {o}? I do NOT.']] },
  { id: 'parking', over: 'a parking space', sides: ['I\'ve parked by that lamp post for eleven years. {o} was in it. Just sitting there. Eating a sandwich.', 'It\'s a road! With a lamp post! I didn\'t know it was a MONUMENT.'],
    say: [['They were saving it for you.', 1, 'Saving it? With a sandwich? …Did they save me any sandwich?'], ['There\'s room for both. I measured.', 1, 'You measured. You got down in the road and measured. Well, I can\'t stay cross with that going on.'], ['Maybe walk?', 0, 'WALK? To my own PARKING SPACE?']] },
  { id: 'whistle', over: 'whistling', sides: ['{o} whistles the same four notes. All day. There are other notes! I\'ve met them!', 'I whistle when I\'m happy. Now I stand about not whistling, and I\'m miserable, and it\'s {o}\'s fault.'],
    say: [['They miss hearing you hum along.', 1, 'I did hum along, didn\'t I? I hum the low bit. It doesn\'t work without the low bit.'], ['Teach them a fifth note.', 1, 'One note at a time. Yes. By winter we could have a tune.'], ['Which four? Like this?', 0, 'Don\'t. DON\'T. Now it\'s in my head again.']] },
  { id: 'tea', over: 'milk in first', sides: ['Milk first, THEN tea. {o} watched me do it and said "oh." Just "oh." Like I\'d kicked a duck.', 'I said "oh"! That\'s all! It\'s a perfectly good word! …They put the milk in FIRST, though.'],
    say: [['They were admiring the cup.', 1, 'The cup? The blue one? It IS a nice cup. Oh, I\'ve been a goose.'], ['Drink cocoa.', 1, 'Cocoa. No sides in cocoa. You ought to be Mayor.'], ['Milk first is wrong, though.', 0, 'I see. I see how it is. Oh.']] },
  { id: 'umbrella', over: 'a mixed-up umbrella', sides: ['{o} walked off with MY umbrella and left me theirs. Theirs has a hole in it. The hole is most of it.', 'They\'re both black! They\'re both umbrellas! I\'ve been carrying it about for days trying to give it back, and {o} keeps crossing the road!'],
    say: [['They\'ve been trying to return it.', 1, 'Is THAT why they keep running at me with an umbrella? I thought it was a duel.'], ['Buy one silly one each.', 1, 'With ducks on. Nobody mixes up ducks. I\'m having ducks.'], ['It\'s not even raining.', 0, 'It\'s the PRINCIPLE. The principle is WET.']] },
  { id: 'hedge', over: 'a hedge', sides: ['I trimmed the hedge into a swan. {o} asked me why I\'d done a boot.', 'I said it was a LOVELY boot! I paid it a compliment! How was I to know it was a bird?'],
    say: [['It looks more like a swan from here.', 1, 'It does, doesn\'t it? From here. You have to stand here. I\'ll tell {o} where to stand.'], ['Add a second boot.', 1, 'A pair of boots! Then it\'s ON PURPOSE. That\'s genius. That\'s topiary, that is.'], ['Oh, I thought it was a kettle.', 0, 'A KETTLE.']] },
];
OVER.push(...QUARRELS);
const HUFF = ['Hmph.', 'Some people.', 'I didn\'t see them. I\'m not looking.', 'Tell them I\'m not here.', 'Lovely day. For SOME of us.'];

export class Squabbles {
  constructor(game) { this.game = game; this.t = 0; this.tick = 0; this.huffT = 0; this.scene = null; this.walks = []; this.hugged = {}; game.bus.on('newDay', () => this.morning()); }
  get D() { const st = this.game.state; return st.squabbles || (st.squabbles = { cur: null, next: 4, done: 0, seen: [] }); }
  now() { const s = this.game.state; return s.day * 24 + s.hour; }
  topic() { const c = this.D.cur; return c && OVER.find((o) => o.id === c.id); }
  on(a, b) { const c = this.game.state.squabbles && this.game.state.squabbles.cur; return !!c && ((c.a === a && c.b === b) || (c.a === b && c.b === a)); }
  other(id) { const c = this.D.cur; return c ? (c.a === id ? c.b : c.b === id ? c.a : null) : null; }
  morning() {
    const g = this.game, D = this.D, day = g.state.day, c = D.cur;
    if (c && day > c.until) this.over(false); if (!D.cur && day >= D.next) this.start();
  }
  /** Two residents who mostly get on, and something silly. */
  start(id, a, b) {
    const g = this.game, D = this.D, ids = Object.keys(NPC_BY_ID).filter((x) => g.npcs.byId[x] && !g.npcs.rec(x).employer && !['kit'].includes(x)), arc = g.state.townStories && g.state.townStories.cur, busy = new Set(arc ? [arc.a, arc.b] : []);
    const pairs = []; if (!a) { for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const v = g.bonds.get(ids[i], ids[j]); if (v >= 5 && v < 90 && !busy.has(ids[i]) && !busy.has(ids[j])) pairs.push([ids[i], ids[j], (v > 30 ? 3 : 1) * Math.random()]); } pairs.sort((x, y) => y[2] - x[2]); if (!pairs.length) return null; [a, b] = pairs[0]; }
    const left = OVER.filter((o) => !D.seen.includes(o.id)), T = OVER.find((o) => o.id === id) || pick(left.length ? left : OVER); D.seen.push(T.id); if (D.seen.length >= OVER.length) D.seen = [T.id];
    D.cur = { id: T.id, a, b, day: g.state.day, until: g.state.day + 3, heard: {}, soft: {}, sulk: {}, by: [] }; const line = `${first(a)} and ${first(b)} aren't speaking, over ${T.over}.`;
    if (g.chronicle) g.chronicle.note('😤', line); g.npcs.rememberAll(line.replace(/\.$/, ''), (n) => n.id !== a && n.id !== b && Math.random() < 0.4); if (g.started) g.toast(null, `😤 ${line}`); return D.cur;
  }
  say(n, t, s = 3) { if (this.game.reactions && n.visible) this.game.reactions.say(n, t, s); }
  // ------------------------------------------------------------------ talking them round
  options(p, n, back) {
    const g = this.game, c = this.D.cur, T = this.topic(); if (!c || !T || (n.id !== c.a && n.id !== c.b)) return []; const o = this.other(n.id), side = T.sides[n.id === c.a ? 0 : 1], F = (t) => t.replace(/\{o\}/g, first(o)), by = () => { if (!c.by.includes(p.slot)) c.by.push(p.slot); };
    if (c.soft[n.id]) return [{ label: `🕊️ How are things with ${first(o)}?`, fn: () => { p.dialog.text = c.soft[o] ? `I'm going to go and find them. Right now. Nearly now.` : `I'd make up in a heartbeat. But somebody has to talk to ${first(o)}.`; } }];
    if (!c.heard[n.id]) return [{ label: `😤 What's this about ${T.over}?`, fn: () => { c.heard[n.id] = true; by(); p.dialog.text = F(side); n.anim.play('hips', 1.6); n.ch.face.expression = 'angry'; n.exprT = 2.4; if (!c.heard[o]) g.toast(p, `😤 That's one side of it. ${first(o)} will have another.`); back(); } }];
    const q = g.partnerOf && g.partnerOf(p), pair = q && q.dialog && q.dialog.npc && q.dialog.npc.id === o, out = [];
    if (pair) out.push({ label: `🤝 With ${q.name}: "Look, just talk to each other!"`, fn: () => { by(); if (!c.by.includes(q.slot)) c.by.push(q.slot); c.soft[c.a] = c.soft[c.b] = true; c.pair = true; const s = `Both of you at once? That's not fair. …Is ${first(o)} listening? They are, aren't they. Oh, all right.`; p.dialog.text = s; q.dialog.text = `Both of you at once? That's cheating. …Fine. Fine! I've missed the old so-and-so.`; g.audio.sfx('makeup'); back(); } });
    if (!c.heard[o]) { out.push({ label: `💬 Patch things up with ${first(o)}?`, fn: () => { p.dialog.text = `Have you heard what ${first(o)} is saying about it? Go and ask. I'll wait. I'll be the one who's right.`; } }); return out; }
    if ((c.sulk[n.id] || 0) > this.now()) { out.push({ label: '😶 (Sulking. Give it an hour)', disabled: true, fn: () => {} }); return out; }
    out.push({ label: `💬 Patch things up with ${first(o)}…`, fn: () => {
      p.dialog.text = 'Well? Go on. Say something wise.'; const L = T.say.slice().sort(() => Math.random() - 0.5);
      p.dialog.options = [...L.map(([line, ok, reply]) => ({ label: `“${line}”`, fn: () => { by(); if (ok) { c.soft[n.id] = true; n.ch.face.expression = 'laugh'; n.exprT = 2.4; n.anim.play('nod', 1.2); g.audio.sfx('chime'); if (!c.soft[o]) g.toast(null, `🕊️ ${first(n.id)} has come round. ${first(o)} hasn't, yet.`); } else { c.sulk[n.id] = this.now() + 1; n.ch.face.expression = 'angry'; n.exprT = 2.4; n.anim.play('hips', 1.4); } back(); p.dialog.text = F(reply); } })), { label: '‹ Never mind', fn: () => { p.dialog.text = ''; back(); } }]; p.dialog.sel = 0;
    } }); return out;
  }
  // ------------------------------------------------------------------ making up
  meet(dt) {
    const g = this.game, c = this.D.cur, L = g.lives, a = g.npcs.byId[c.a], b = g.npcs.byId[c.b]; if (!a || !b) { this.D.cur = null; return; } c.ready = c.ready || this.now();
    if (!this.scene) {
      const talk = a.talkingTo || b.talkingTo, near = a.loc === 'world' && b.loc === 'world' && hyp(a.pos.x - b.pos.x, a.pos.z - b.pos.z) < 90, ok = (n) => n.visible && !n.away && !n.companion && !n.eventDest && !n.talkingTo && !n.inside && !(g.gatherings && g.gatherings.busy(n));
      if (!talk && near && ok(a) && ok(b)) { for (const n of [a, b]) { if (n.job && g.workdays) g.workdays.end(n); n.chatWith = null; } const k = g.players.find((p) => p && p.loc === 'world' && Math.min(hyp(p.pos.x - a.pos.x, p.pos.z - a.pos.z), hyp(p.pos.x - b.pos.x, p.pos.z - b.pos.z)) < 40), host = k && hyp(k.pos.x - b.pos.x, k.pos.z - b.pos.z) < hyp(k.pos.x - a.pos.x, k.pos.z - a.pos.z) ? b : a, go = host === a ? b : a; this.scene = { t: 0, host, go, k: 0 }; }
      else if (this.now() - c.ready > 5) this.over(true, true); return;
    }
    const S = this.scene, { host, go } = S; S.t += dt; const dx = go.pos.x - host.pos.x, dz = go.pos.z - host.pos.z, d = hyp(dx, dz) || 1, drop = () => { for (const n of [host, go]) L.release(n, 'peace'); this.scene = null; }; if (host.talkingTo || go.talkingTo || !host.visible || !go.visible || S.t > 70) { const late = S.t > 70; drop(); if (late) this.over(true, true); return; }
    if (S.k === 0) { L.send(host, host.pos.x, host.pos.z, Math.atan2(dx, dz), 'peace'); L.send(go, host.pos.x + dx / d * 0.95, host.pos.z + dz / d * 0.95, Math.atan2(-dx, -dz), 'peace'); go.boost = 1.7; if (d < 1.75) { S.k = 1; S.t2 = 0; this.say(go, pick(['I\'ve been a proper turnip.', 'I came to say… you know.', 'Truce?']), 2.4); } return; }
    S.t2 += dt; host.yaw = Math.atan2(dx, dz); go.yaw = Math.atan2(-dx, -dz);
    if (S.k === 1 && S.t2 > 2.2) { S.k = 2; this.say(host, pick(['Two turnips, then. Come here.', 'You know. I know. Come here.', 'It was never about ' + this.topic().over + '. It was a bit.']), 2.6); }
    if (S.k === 2 && S.t2 > 4) { S.k = 3; this.hug(host, go); }
    if (S.k === 3 && S.t2 > 6.4) { drop(); this.over(true); }
  }
  hug(a, b) {
    const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = hyp(dx, dz) || 1, gap = (d - 0.62) / 2; if (gap > 0) { a.pos.x += dx / d * gap; a.pos.z += dz / d * gap; b.pos.x -= dx / d * gap; b.pos.z -= dz / d * gap; } a.yaw = Math.atan2(dx, dz); b.yaw = a.yaw + Math.PI;
    for (const n of [a, b]) { n.anim.play('hug', 1.7); n.ch.face.expression = 'happy'; n.exprT = 2.4; if (this.game.lives) this.game.lives.bubble(n, '💛', 2); }
  }
  over(mended, quiet) {
    const g = this.game, D = this.D, c = D.cur, T = this.topic(); if (!c) return; D.cur = null; D.next = g.state.day + 3 + Math.floor(Math.random() * 3); D.done += mended ? 1 : 0; this.scene = null; const A = first(c.a), B = first(c.b);
    if (!mended) { g.bonds.nudge(c.a, c.b, 2); if (g.chronicle) g.chronicle.note('🤷', `${A} and ${B} have forgotten why they weren't speaking.`); return; }
    g.bonds.nudge(c.a, c.b, 14, 'with a little help'); const ps = g.players.filter((p) => p && c.by.includes(p.slot)), names = ps.map((p) => p.name).join(' and ') || 'Somebody';
    for (const [id, o] of [[c.a, c.b], [c.b, c.a]]) { for (const p of ps) g.npcs.befriend(id, p.slot, 0.8); if (g.memory && ps.length) g.memory.add(id, 'patch', c.by, { what: T.over, who: o }); if (g.lives) g.lives.lift(id, 0.15, `${first(o)} and I have made up`); }
    if (g.chronicle) g.chronicle.note('🕊️', `${names} got ${A} and ${B} talking again. It was over ${T.over}.`, true); g.audio.sfx('makeup'); g.toast(null, `🕊️ ${A} and ${B} have made up${quiet ? '' : ', right there in the street'}. ${ps.length > 1 ? 'You two did that.' : 'You did that.'}`, 'big'); if (ps.length > 1 && g.together) g.together.grow(c.pair ? 45 : 30); g.bus.emit('squabbleMended', { a: c.a, b: c.b, ps });
  }
  // ------------------------------------------------------------------ friends, out and about
  /** Two friends stop for a chat: a hug first, once a day. */
  greet(c, dt) {
    const g = this.game, { a, b } = c; if (c.hug === undefined) { const k = a.id < b.id ? a.id + b.id : b.id + a.id; c.hug = a.loc === 'world' && g.bonds.get(a.id, b.id) >= 45 && this.hugged[k] !== g.state.day && !a.umb && !b.umb && !(a.job && a.job.phase === 'do') && !(b.job && b.job.phase === 'do') && a.activity !== 'sit' && b.activity !== 'sit' ? k : null; }
    if (!c.hug || c.t < 0.6) return; const d = hyp(a.pos.x - b.pos.x, a.pos.z - b.pos.z); if (d < 1.5) { this.hugged[c.hug] = g.state.day; c.hug = null; this.hug(a, b); c.turn = 1.8; } else if (c.t > 6) c.hug = null; else { const k = Math.min(1, dt * 1.1) * (d - 0.9) / d / 2, x = (b.pos.x - a.pos.x) * k, z = (b.pos.z - a.pos.z) * k; a.pos.x += x; a.pos.z += z; b.pos.x -= x; b.pos.z -= z; }
  }
  /** …and if one of them is off somewhere, the other walks along for a bit. */
  parted(a, b) {
    const g = this.game, L = g.lives; if (!L || this.walks.length > 1 || g.bonds.get(a.id, b.id) < 45 || Math.random() > 0.6) return; const far = (n) => n.dest && !n.dest.hide && n.loc === 'world' && hyp(n.dest.x - n.pos.x, n.dest.z - n.pos.z) > 9, lead = far(a) ? a : far(b) ? b : null; if (!lead) return; const n = lead === a ? b : a; if (!L.free(n) || n.umb || (g.gatherings && g.gatherings.busy(n))) return; this.walks.push({ lead, n, t: 0, still: 0 });
  }
  walk(dt) {
    const L = this.game.lives; for (const w of this.walks) { const { lead, n } = w; w.t += dt; w.still = lead.speed < 0.3 ? w.still + dt : 0; const lost = !lead.visible || !n.visible || lead.loc !== 'world' || lead.talkingTo || n.talkingTo || n.away || lead.away || hyp(lead.pos.x - n.pos.x, lead.pos.z - n.pos.z) > 12 || (n.eventDest && !n.eventDest.stroll); if (lost || w.t > 28 || w.still > 3) { w.gone = true; if (!lost && !n.anim.action) { n.anim.play('wave', 1.1); if (!lead.anim.action) lead.anim.play('wave', 1.1); } L.release(n, 'stroll'); n.boost = 0; continue; }
      const x = lead.pos.x + Math.cos(lead.yaw) * 0.85 + Math.sin(lead.yaw) * 0.7, z = lead.pos.z - Math.sin(lead.yaw) * 0.85 + Math.cos(lead.yaw) * 0.7; if (!n.eventDest) L.send(n, x, z, lead.yaw, 'stroll'); else { n.eventDest.x = x; n.eventDest.z = z; n.eventDest.faceYaw = lead.yaw; } const d = hyp(x - n.pos.x, z - n.pos.z); n.boost = d > 1.6 ? 1.35 : 1.05; if (w.t > 3 && !w.sung) { w.sung = true; L.bubble(lead, pick(['😂', '🎵', '💬']), 2.4); } }
    this.walks = this.walks.filter((w) => !w.gone);
  }
  update(dt) {
    const g = this.game; if (!g.started) return; this.t += dt; if (this.walks.length) this.walk(dt); const c = this.D.cur; if (!c) return;
    if (c.soft[c.a] && c.soft[c.b]) { this.meet(dt); return; }
    this.tick -= dt; this.huffT -= dt; if (this.tick > 0) return; this.tick = 0.5; const a = g.npcs.byId[c.a], b = g.npcs.byId[c.b]; if (!a || !b) return;
    const near = (n) => n.visible && n.loc === 'world' && n.lod === 0 && g.players.some((p) => p && p.loc === 'world' && hyp(p.pos.x - n.pos.x, p.pos.z - n.pos.z) < 18);
    // passing each other: backs turned, noses up
    if (this.huffT <= 0 && near(a) && near(b) && hyp(a.pos.x - b.pos.x, a.pos.z - b.pos.z) < 7 && !a.talkingTo && !b.talkingTo) { this.huffT = 18; const y = Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z); for (const [n, w] of [[a, y + Math.PI], [b, y]]) { if (n.speed < 0.4 && n.activity !== 'sit') n.yaw = w; if (!n.anim.action) n.anim.play('hips', 1.6); n.ch.face.expression = 'angry'; n.exprT = 2; } const who = pick([a, b]); this.say(who, pick(HUFF), 2.6); g.lives.bubble(who === a ? b : a, '😤', 2.4); return; }
    for (const n of [a, b]) if (!c.soft[n.id] && near(n) && !(n.lifeBT > 0) && !(n.sayT > 0) && Math.random() < 0.09) g.lives.bubble(n, pick(['😤', '🙄', '💢']), 2.2);
  }
  rows() { const c = this.D.cur, T = this.topic(); if (!c || !T) return []; const A = first(c.a), B = first(c.b), both = c.soft[c.a] && c.soft[c.b], left = [c.a, c.b].filter((x) => !c.heard[x]).map(first), hard = [c.a, c.b].filter((x) => !c.soft[x]).map(first); return [{ label: `😤 ${A} and ${B} aren't speaking`, sub: both ? 'They\'ve both come round. Watch the street.' : left.length ? `Over ${T.over}. Hear what ${left.join(' and ')} ${left.length > 1 ? 'have' : 'has'} to say.` : `Over ${T.over}. Find the right thing to say to ${hard.join(' and ')}. One of you each works fastest.` }]; }
}
