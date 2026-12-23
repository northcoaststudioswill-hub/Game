// Conversations, story text and shops – one panel per player, inside that player's viewport.
// Controller: stick/D-pad to choose, A or X to confirm, B to leave. Touch/mouse: tap an option.
import { FISH } from '../data/fish.js';
import { ITEMS } from '../data/items.js';
import { SHOP } from '../data/progression.js';
import { BUSINESSES } from '../data/progression.js';
import { icon } from './icons.js';
import { SCENES, SCENES2 } from '../data/scenes.js';
import { fmt } from './glyphs.js';
import { fmtMoney, pick, nWord } from '../core/util.js';
import { firstName } from '../core/names.js';
import { ANY, ANIMALS } from '../data/more.js';
import { MORE_LINES } from '../data/lines.js';
import { seasonOf } from '../sim/seasons.js';

const NPC_SHOP = { teddy: 'cafe', bettina: 'bakery', marlo: 'inn', fennel: 'store', rosalind: [['bait', 4], ['fish', 12], ['bandage', 20]] };
const ROLE_BIZ = { mechanic: 'repair', keeper: 'sanctuary', driver: 'courier', researcher: 'lab' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Shared list navigation for dialogue + device menus. Returns 'ok' | 'back' | null. */
export function navigate(p, box, count, dt) {
  const s = p.input; box.navT = (box.navT || 0) - dt;
  let d = 0;
  if (s.pressed.up) d = -1; else if (s.pressed.down) d = 1;
  else if (Math.abs(s.my) > 0.55 && box.navT <= 0) d = s.my > 0 ? -1 : 1;
  if (d) { box.navT = 0.22; box.sel = ((box.sel || 0) + d + count) % Math.max(1, count); p.game.audio.sfx('tick'); }
  if (Math.abs(s.my) < 0.3 && !s.pressed.up && !s.pressed.down) box.navT = 0;
  // the triggers jump a page through a long list (no wrap, so you can't overshoot back to the top)
  if ((s.pressed.lt || s.pressed.rt) && count > 1) { const to = Math.max(0, Math.min(count - 1, (box.sel || 0) + (s.pressed.rt ? 6 : -6))); if (to !== box.sel) { box.sel = to; p.game.audio.sfx('tick'); } }
  if (s.pressed.act || s.pressed.jump) return 'ok';
  if (s.pressed.back) return 'back';
  if (s.pressed.left) return 'left';
  if (s.pressed.right) return 'right';
  // a firm sideways flick of the left stick works like the D-pad's left / right (once per flick)
  const fx = s.analog && Math.abs(s.mx) > 0.75 && Math.abs(s.mx) > Math.abs(s.my) * 1.6;
  if (!fx && Math.abs(s.mx) < 0.35) box.flick = false;
  if (fx && !box.flick) { box.flick = true; return s.mx < 0 ? 'left' : 'right'; }
  return null;
}

export class Dialogue {
  constructor(game) {
    this.game = game; this.panels = {};
  }
  panel(p) {
    let el = this.panels[p.slot];
    if (!el) {
      el = this.panels[p.slot] = document.createElement('div'); el.className = 'dlg interactive'; this.game.ui.appendChild(el);
      el.addEventListener('mousemove', (e) => { const o = e.target.closest('[data-i]'); if (o && p.dialog && p.dialog.sel !== +o.dataset.i) p.dialog.sel = +o.dataset.i; });
      el.addEventListener('click', (e) => { const o = e.target.closest('[data-i]'); if (!o || !p.dialog) return; p.dialog.sel = +o.dataset.i; const op = p.dialog.options[p.dialog.sel]; if (e.target.closest('.prev') && op && op.alt) { this.game.audio.sfx('click'); op.alt(); } else this.confirm(p); });
    }
    return el;
  }
  // ------------------------------------------------------------------ entry points
  open(p, n) {
    const g = this.game, rec = g.npcs.rec(n.id), st = g.state;
    if (n.talkingTo && n.talkingTo !== p) {
      // busy with your partner: a quick nod to say they've seen you, and they'll turn to you when they're done
      n.nextUp = p; if (!n.anim.action) n.anim.play('nod', 0.9);
      g.toast(p, `${firstName(n.def)} gives you a nod. They're talking with ${n.talkingTo.name}, and they'll turn to you next.`); return;
    }
    n.nextUp = null;
    n.talkingTo = p; n.talkLine = 2;
    if (g.tutorial) g.tutorial.done(p, 'talk');
    if (g.story.onTalk(p, n.id) === true) { n.talkingTo = null; return; } // a story scene took over
    const first = !rec.met; rec.met = rec.met || {}; const metMe = rec.met[p.slot]; rec.met[p.slot] = true;
    let line; if (g.memory) g.memory.last = null;
    const L = n.def.lines;
    const stage = Object.keys(L.story || {}).map(Number).filter((s) => s <= st.story).sort((a, b) => b - a)[0];
    const key = 'story' + stage;
    if (stage !== undefined && !rec[key]) { rec[key] = true; line = L.story[stage]; }
    else if (metMe && g.memory && (line = g.memory.opener(n, p))) { /* something the two of you share */ }
    else if (rec.memories.length && rec.memories[0].day >= st.day - 1 && !rec.memories[0].said && (rec.memories[0].own || rec.memories[0].heard)) { rec.memories[0].said = true; line = this.memoryLine(n, rec.memories[0]); }
    else if (metMe && Math.random() < 0.3 && g.npcs.keepsake(n.id)) { const k = g.npcs.keepsake(n.id); k.saidDay = st.day; line = this.recall(n, k, p); }
    else { const more = metMe && this.moment(n, p); line = more && Math.random() < 0.55 ? more : pick(Math.random, metMe ? [...L.greet, ...L.work] : L.greet); }
    const busy = metMe && g.workdays && g.workdays.opener(n); if (busy) line = `${busy} ${line}`;
    const ts = metMe && g.townStories && g.townStories.line(n, p); if (ts) line = ts;
    const bday = g.calendar && g.calendar.greeting(n, p); if (bday) line = bday;
    // how they feel today, and whether you're in their bad books, comes through in how they open
    const cross = g.lives && g.lives.waryLine(n, p); if ((cross || ts || bday) && g.memory) g.memory.untell(); if (cross) line = cross;
    else if (metMe && !bday && !ts && g.lives) { const ml = g.lives.moodLine(n, p, line), hl = !ml && g.lives.heardLine(n, p); if (ml) line = ml; else if (hl) line = `${hl} ${line}`; }
    if (!metMe) g.npcs.befriend(n.id, p.slot, 0.5);
    p.dialog = { kind: 'npc', npc: n, title: n.def.name, sub: n.def.role + this.hearts(rec.friendship[p.slot]) + (this.game.lives ? this.game.lives.icon(n) : ''), text: line, sel: 0 };
    this.npcOptions(p);
    p.anim.play('gesture', 1); n.anim.play(Math.random() < 0.5 ? 'gesture' : 'wave', 1.2);
    // your partner standing right there gets a hello too (in a balloon, so they see it on their own screen), once a day
    const q = g.partnerOf ? g.partnerOf(p) : null;
    // (not if they've just said hello to the two of you as you walked up: that balloon would be wiped before it was read)
    const R = g.reactions && g.reactions.rx ? g.reactions.rx(n) : null, justGreeted = R && g.reactions.t - R.greet[q ? q.slot : 0] < 15;
    if (q && q.loc === n.loc && !q.dialog && !justGreeted && Math.hypot(q.pos.x - n.pos.x, q.pos.z - n.pos.z) < 4.5 && g.reactions && rec.byStander !== st.day && !(g.lives && g.lives.isWary(n, q))) {
      rec.byStander = st.day; g.reactions.say(n, pick(Math.random, [`Oh, and hello ${q.name}!`, `Hi ${q.name}, you too!`, 'Both of you! Lovely.']), 2.6);
    }
    g.audio.sfx('creature');
  }
  /** A line that fits right now: the hour, the weather, the season, or how close you are. */
  moment(n, p) {
    const g = this.game, M = MORE_LINES[n.id] || {}, fresh = (this.used || (this.used = {}))[n.id] || (this.used[n.id] = []);
    const h = g.state.hour, pool = [];
    if (h < 11 && M.morning) pool.push(...M.morning);
    if (h >= 18 && M.evening) pool.push(...M.evening);
    const W = g.weather, snow = W && W.snowing && W.snowing();
    if (snow && M.snow) pool.push(...M.snow, ...M.snow); else if (W && W.raining() && M.rain) pool.push(...M.rain, ...M.rain);
    const sk = ['spring', 'summer', 'autumn', 'winter'][seasonOf(g.state.day)]; if (M[sk]) pool.push(...M[sk]);
    const f = g.friends ? g.friends.f(n.id, p.slot) : (g.npcs.rec(n.id).friendship[p.slot] || 0); if (f >= 6 && M.friend) pool.push(...M.friend);
    if (ANY[n.id]) pool.push(...ANY[n.id]); const an = this.animals(n); if (an && Math.random() < 0.4) pool.push(an, an);
    // whatever they said the last few times waits its turn
    const left = pool.filter((l) => !fresh.includes(l)), line = left.length ? pick(Math.random, left) : pool.length ? pick(Math.random, pool) : null; if (line) { fresh.push(line); if (fresh.length > 8) fresh.shift(); } return line;
  }
  /** Something about the animals: a neighbour's pet that's out and about, or the herds. */
  animals(n) {
    const g = this.game; if (!g.npcPets) return null; const L = g.npcPets.list.filter((q) => q.owner !== n.id && q.view.root.visible); if (L.length && Math.random() < 0.65) { const q = pick(Math.random, L); return pick(Math.random, ANIMALS.pet).replace(/\{pet\}/g, q.name).replace(/\{owner\}/g, firstName(q.owner)); } return pick(Math.random, ANIMALS.wild);
  }
  recall(n, m, p) {
    const ago = this.game.state.day - m.day, when = ago >= 56 ? 'ages ago' : ago >= 28 ? 'last year' : ago >= 14 ? 'a couple of weeks back' : 'last week';
    const t = m.text.replace(new RegExp('^' + p.name + ' '), 'you ').replace(new RegExp(' ' + p.name + '( |$)'), ' you$1');
    return pick(Math.random, [`I was just thinking about ${when}, when ${t}. That meant a lot.`, `Do you remember ${when}? ${t.charAt(0).toUpperCase() + t.slice(1)}. I still smile about it.`, `${when.charAt(0).toUpperCase() + when.slice(1)}, ${t}. I haven't forgotten.`]);
  }
  memoryLine(n, m) {
    const t = m.text;
    if (m.own) return pick(Math.random, [`You know what? ${t.charAt(0).toUpperCase() + t.slice(1)}.`, `I've been meaning to say – ${t}.`]);
    return pick(Math.random, [`I heard ${t}. The whole town's talking.`, `So – ${t}? Wildborough hasn't had news like that in years.`, `Word is ${t}. Is it true?`]);
  }
  hearts(f = 0) { return ' · ' + '♥'.repeat(Math.floor(f / 2)) + '♡'.repeat(Math.max(0, 5 - Math.floor(f / 2))); }
  /** Back to a resident's main dialogue after a sub-menu. */
  reopen(p, n) { const rec = this.game.npcs.rec(n.id); n.talkingTo = p; p.dialog = { kind: 'npc', npc: n, title: n.def.name, sub: n.def.role + this.hearts(rec.friendship[p.slot]) + (this.game.lives ? this.game.lives.icon(n) : ''), text: '', sel: 0 }; this.npcOptions(p); }
  npcOptions(p) {
    const g = this.game, n = p.dialog.npc, def = n.def, rec = g.npcs.rec(n.id), st = g.state;
    const o = [];
    o.push({ label: 'Chat', fn: () => this.chat(p) });
    if (g.memory) o.push(...g.memory.options(p, n, () => this.npcOptions(p)));
    const own = g.workdays && g.workdays.option(p, n); if (own) o.push(own); const hob = g.habits && g.habits.option(p, n); if (hob) o.push(hob);
    const ask = g.asks && g.asks.option(p, n, () => this.npcOptions(p)); if (ask) { const fn0 = ask.fn; ask.fn = () => { if (g.tutorial) g.tutorial.done(p, 'request'); fn0(); }; o.unshift(ask); }
    if (g.squabbles) o.unshift(...g.squabbles.options(p, n, () => this.npcOptions(p)));
    if (g.moods) o.unshift(...g.moods.options(p, n, () => this.npcOptions(p)));
    const tso = g.townStories && g.townStories.option(p, n); if (tso) o.unshift(tso);
    const c3 = g.chapter3 && (g.chapter3.option(p, n) || g.chapter3.oonaOption(p, n)); if (c3) o.unshift(c3);
    const ts = g.quests.talkStep(n, p);
    if (ts) o.push({ label: `📜 ${ts.label}`, disabled: ts.kind === 'bring' && !ts.ok, fn: () => { if (ts.kind === 'bring' && !ts.ok) { p.dialog.text = 'Come back when you have everything – no rush.'; return; } const id = ts.id, last = g.quests.Q[id].step === g.quests.def(id).steps.length - 1; g.quests.doTalkStep(ts, p); const d = g.quests.def(id); if (last && d.npc === n.id) this.say(p, def.name, d.outro); else { p.dialog.text = 'Thank you! That\'s exactly it.'; this.npcOptions(p); } } });
    const offer = g.quests.offerFor(n, p);
    if (offer && !offer.locked) o.push({ label: '📜 Ask if they need a hand', fn: () => this.say(p, def.name, [...offer.d.intro, `“${offer.d.title}” – will you help?`], () => { g.quests.start(offer.id, p); }) });
    else if (offer && offer.locked === 'equipment') o.push({ label: '📜 Ask if they need a hand', fn: () => { p.dialog.text = `${offer.d.intro[0]} …Not that you could help without the right gear.`; } });
    const F = g.friends, fl = F ? F.f(n.id, p.slot) : (rec.friendship[p.slot] || 0);
    if (F) {
      o.push({ label: '🎁 Give a gift…', fn: () => F.giftMenu(p, n.id, () => this.reopen(p, n)) });
      o.push({ label: fl >= 2 ? '🤝 Ask to hang out' : '🤝 Ask to hang out (needs ♥)', fn: () => F.inviteMenu(p, n, () => { this.reopen(p, n); }) });
      if (fl >= 8) o.push({ label: '🌟 Ask a favour', fn: () => F.favour(p, n) });
    }
    const sc = SCENES[n.id], seen = rec.scenes || (rec.scenes = [false, false]);
    if (sc && !seen[p.slot] && (rec.friendship[p.slot] || 0) >= 6) o.unshift({ label: `💛 Spend some time with ${firstName(def)}`, fn: () => this.scene(p, n, sc) });
    const sc2 = SCENES2[n.id], seen2 = rec.scenes2 || (rec.scenes2 = [false, false]);
    if (sc2 && seen[p.slot] && !seen2[p.slot] && (rec.friendship[p.slot] || 0) >= 9) o.unshift({ label: `💞 ${firstName(def)} wants to show you something`, fn: () => this.scene(p, n, sc2, 2) });
    if (g.calendar && g.calendar.isBirthday(n.id) && rec['wished' + p.slot] !== st.day) o.unshift({ label: '🎂 Wish them a happy birthday', fn: () => { rec['wished' + p.slot] = st.day; g.npcs.befriend(n.id, p.slot, 0.75); p.dialog.text = pick(Math.random, ['You remembered! That makes my whole day.', 'Oh, stop it. …No, don\'t stop it.', 'Another year older and still the best in the valley!']); n.anim.play('celebrate', 1.2); g.audio.sfx('cheer', n.pos); this.npcOptions(p); } });
    if (NPC_SHOP[n.id]) o.push({ label: 'Browse wares', fn: () => this.shop(p, NPC_SHOP[n.id], def.name, def.lines.work[0]) });
    if (n.id === 'fennel') o.push({ label: 'Sell curiosities', fn: () => this.sell(p) });
    if (n.id === 'fennel' && Object.keys(p.rec.inv).some((k) => ITEMS[k] && ITEMS[k].pottery && p.rec.inv[k] > 0)) o.push({ label: 'Sell pottery (full price)', fn: () => this.sell(p, (k) => !!ITEMS[k].pottery, 'Fennel buys', 1) });
    if ((n.id === 'teddy' || n.id === 'bettina') && Object.keys(p.rec.inv).some((k) => ITEMS[k] && (ITEMS[k].forage || ITEMS[k].meal || ITEMS[k].produce) && p.rec.inv[k] > 0)) o.push({ label: n.id === 'teddy' ? 'Sell forage, produce & meals to the café (full price)' : 'Sell forage, produce & meals to the bakery (full price)', fn: () => this.sell(p, (k) => !!(ITEMS[k].forage || ITEMS[k].meal || ITEMS[k].produce), n.id === 'teddy' ? 'Teddy buys' : 'Bettina buys', 1) });
    if (n.id === 'rosalind') {
      if (!p.rec.equipment.includes('rod')) o.push({ label: 'Ask about fishing', fn: () => { p.rec.equipment.push('rod'); p.give('bait', 3); g.npcs.befriend(n.id, p.slot, 1); p.dialog.text = 'Take my spare rod, and some glow bait. Face the water, [tool] to cast, [tool] again when the float dips. Bring me anything rare.'; g.toast(p, '🎣 Got a Fishing Rod and 3 Glow Bait. Swap to it with [swap].', 'big'); g.audio.sfx('chime'); this.npcOptions(p); } });
      else o.push({ label: 'Ask for fishing tips', fn: () => { p.dialog.text = this.fishTip(p); } });
      if (Object.keys(p.rec.inv).some((k) => FISH[k])) o.push({ label: 'Sell fish (full price)', fn: () => this.sell(p, (k) => !!FISH[k], 'Rosalind buys', 1) });
    }
    const fetch = g.contracts.mine(p).find((c) => c.type === 'fetch' && c.npc === n.id && p.hasItem(c.item));
    if (fetch) o.push({ label: `Deliver ${ITEMS[fetch.item].name} (contract)`, fn: () => { p.give(fetch.item, -1); g.contracts.complete(fetch, p); this.close(p); } });
    if (def.hire) {
      const biz = ROLE_BIZ[def.hire.role];
      const ready = biz === 'lab' ? g.economy.isBuilt('researchDesk') : biz && g.economy.bizReady(biz);
      if (rec.employer) o.push({ label: `Let ${firstName(def)} go (${rec.employer === 'lab' ? 'research' : BUSINESSES[rec.employer].name})`, fn: () => { g.economy.fire(n.id); p.dialog.text = 'Oh. Well – it was good while it lasted. Call me if you need me.'; this.npcOptions(p); } });
      else if (ready) o.push({ label: (rec.friendship[p.slot] || 0) >= 2 ? `Offer a job: ${def.hire.role} (◈${def.hire.wage}/day)` : `Offer a job (needs ♥)`, fn: () => this.hire(p, biz) });
    }
    if (n.id === 'oona' && !st.flags.ownCar) o.push({ label: 'Ask about the Pebble Coupe', fn: () => { p.dialog.text = 'The teal coupe on my lot – ◈600 and she\'s yours. Walk up and press [act] on her.'; } });
    if (n.id === 'ilse' || n.id === 'agnes') o.push({ label: 'Ask about the mystery', fn: () => { p.dialog.text = g.story.ilseHint(); } });
    o.push({ label: 'Goodbye', fn: () => this.close(p) });
    p.dialog.options = o; p.dialog.sel = Math.min(p.dialog.sel, o.length - 1);
  }
  chat(p) {
    const g = this.game, n = p.dialog.npc, rec = g.npcs.rec(n.id), st = g.state;
    const L = n.def.lines;
    if (rec.chatDay[p.slot] !== st.day) { rec.chatDay[p.slot] = st.day; g.npcs.befriend(n.id, p.slot, 0.5); }
    const pool = [...L.work, ...L.greet];
    const rel = Object.entries(n.def.relations || {}); if (rel.length) { const [who, how] = pick(Math.random, rel); const other = g.npcs.byId[who]; if (other) { const nm = other.def.name.replace(/"[^"]*" /, '').replace(/^(Mayor|Professor) /, '').split(' ')[0], b = g.bonds ? g.bonds.get(n.id, who) : (how.includes('rival') ? -40 : 40), was = g.bonds ? g.bonds.base(n.id, who) : b;
      pool.push(b < -25 ? `${nm}? Don't get me started.` : was < -25 ? `${nm} and I are getting on, believe it or not. Took us long enough.` : b >= 50 ? `${nm}? My ${how}. I'd be lost without them.` : `${nm}? My ${how}. Say hello for me.`); } }
    if (g.bonds) { const w = g.bonds.worst(n.id); if (w && g.npcs.byId[w] && !rel.some(([x]) => x === w)) pool.push(`I don't know what it is about ${g.npcs.byId[w].def.name.replace(/"[^"]*" /, '').replace(/^(Mayor|Professor) /, '').split(' ')[0]}. We just rub each other up the wrong way.`); }
    if (n.def.interests.includes('wildlife') && st.wildlife.residents.length) pool.push(`How are the creatures at your sanctuary? ${nWord(st.wildlife.residents.length, 'resident')} now, I hear.`);
    { const m = this.moment(n, p); if (m && Math.random() < 0.6) { p.dialog.text = m; pool.length = 0; } } // often something new, not the stock lines
    if (pool.length && g.weather) { const wr = g.weather.remark(); if (wr.length) pool.push(...wr, ...wr); }
    if (pool.length) p.dialog.text = pick(Math.random, pool.filter((x) => x !== p.dialog.text));
    p.dialog.sub = n.def.role + this.hearts(rec.friendship[p.slot]);
    n.talkLine = 2; n.anim.play('gesture', 1.5);
  }
  gift(p, item) {
    const g = this.game, n = p.dialog.npc;
    const bd = g.calendar && g.calendar.isBirthday(n.id);
    p.give(item, -1); g.npcs.befriend(n.id, p.slot, bd ? 4.5 : 1.5); g.npcs.remember(n.id, `${p.name} gave me ${ITEMS[item].name}${bd ? ' on my birthday' : ''}`);
    p.dialog.text = bd ? pick(Math.random, ['A birthday present! You\'re too kind – truly.', 'On my birthday, too. I\'ll treasure it.']) : pick(Math.random, ['For me? Oh, you remembered!', 'This is exactly what I needed.', 'You\'re a good neighbour, you know that?']);
    n.ch.face.expression = 'happy'; n.exprT = 2; n.anim.play('celebrate', 1.2); g.audio.sfx('cheer', n.pos);
    p.dialog.sub = n.def.role + this.hearts(g.npcs.rec(n.id).friendship[p.slot]);
    this.npcOptions(p);
  }
  /** A friendship scene: a few lines, then a keepsake and a journal note. */
  scene(p, n, sc, tier = 1) {
    const g = this.game, rec = g.npcs.rec(n.id), q = g.partnerOf(p);
    const lines = sc.lines.map((l) => l.replace(/\{p\}/g, p.name).replace(/\{q\}/g, q ? q.name : 'your partner'));
    n.ch.face.expression = 'happy'; n.exprT = 6;
    this.say(p, `${n.def.name} · ${sc.title}`, lines, () => {
      (tier === 2 ? rec.scenes2 : rec.scenes)[p.slot] = true;
      const [it, k] = sc.reward;
      if (it === 'money') g.addFunds(k, `${firstName(n.def)}'s gift`); else { p.give(it, k); g.toast(p, `+${k} ${ITEMS[it].name}`); }
      g.npcs.befriend(n.id, p.slot, 1); g.npcs.remember(n.id, `${p.name} and I had a real talk`);
      p.rec.journal.unshift({ day: g.state.day, text: sc.note });
      g.banner(p, `${tier === 2 ? '💞' : '💛'} ${sc.title}`, tier === 2 ? `You and ${firstName(n.def)} are best friends now.` : `You and ${firstName(n.def)} are closer now.`);
      g.audio.sfx('goal', p.pos);
    });
  }
  hire(p, biz) {
    const g = this.game, n = p.dialog.npc, rec = g.npcs.rec(n.id);
    if ((rec.friendship[p.slot] || 0) < 2) { p.dialog.text = 'I barely know you! Maybe once we\'re friendlier.'; return; }
    g.economy.hire(n.id, biz, p);
    p.dialog.text = 'You\'ve got yourself a deal. I\'ll start in the morning – eight sharp.';
    this.npcOptions(p);
  }
  /** Simple sequential text (letters, inscriptions, hints). */
  say(p, title, lines, onDone) {
    if (!lines || !lines.length) return;
    const npc = p.dialog && p.dialog.npc; // keep the resident attached so closing releases them
    p.dialog = { kind: 'say', npc, title, sub: '', lines, idx: 0, text: lines[0], onDone, sel: 0, options: [{ label: lines.length > 1 ? 'Next ▸' : 'Close', fn: () => this.next(p) }] };
  }
  next(p) {
    const d = p.dialog; d.idx++;
    if (d.idx >= d.lines.length) { const cb = d.onDone; this.close(p); cb && cb(); return; }
    d.text = d.lines[d.idx]; d.options[0].label = d.idx < d.lines.length - 1 ? 'Next ▸' : 'Close';
  }
  shop(p, shopId, title, blurb) {
    const g = this.game, list = Array.isArray(shopId) ? shopId : SHOP[shopId];
    const prev = p.dialog && p.dialog.kind === 'npc' ? p.dialog : null;
    p.dialog = { kind: 'shop', title, sub: 'Shop', text: blurb || '', sel: 0, prev };
    const disc = g.standing ? g.standing.discount() : 1;
    const o = list.map(([id, price0]) => { const price = Math.max(1, Math.round(price0 * disc)); return ({ label: `${icon(ITEMS[id].icon, 18)} ${ITEMS[id].name} <em>${fmtMoney(price)}</em>`, hint: ITEMS[id].desc, fn: () => {
      if (g.state.funds < price) { g.toast(p, 'Not enough glints.'); g.audio.sfx('tick'); return; }
      g.addFunds(-price); p.give(id, 1); g.toast(p, `+1 ${ITEMS[id].name}`); p.dialog.text = `${ITEMS[id].desc} (You have ${p.rec.inv[id]}.)`;
    } }); });
    o.push({ label: 'Done', fn: () => { if (prev) { p.dialog = prev; this.npcOptions(p); } else this.close(p); } });
    p.dialog.options = o;
  }
  fishTip(p) {
    const log = this.game.state.fishLog || {}, missing = Object.keys(FISH).filter((k) => !log[k]);
    const tips = { fish: 'Silverfin bite anywhere. Start with those.', snapper: 'Coral Snappers feed off the south-west shore in daylight.', ray: 'Lantern Rays come in after dark. Bring a lamp. Or don\'t – they glow.', eel: 'Glass Eels only rise in rain or fog. Wet days are good days.', moonscale: 'The Moonscale… circles the island at night. Ride a Tidewalker over and cast from the shore.' };
    return missing.length ? tips[missing[0]] + ` (${Object.keys(FISH).length - missing.length}/${Object.keys(FISH).length} kinds caught)` : 'You\'ve caught every fish in these waters. Even the Moonscale. I\'m… impressed.';
  }
  sell(p, filter, title = 'Fennel buys', rate = 0.8) {
    const g = this.game, prev = p.dialog;
    const items = Object.keys(p.rec.inv).filter((k) => ITEMS[k] && !ITEMS[k].key && !ITEMS[k].research && !ITEMS[k].cargo && ITEMS[k].value > 0 && (!filter || filter(k)));
    p.dialog = { kind: 'shop', title, sub: 'Sell', text: items.length ? `${title.split(' ')[0]} looks over your pack.` : 'Nothing to sell right now.', sel: 0, prev };
    const o = items.map((id) => ({ label: `${icon(ITEMS[id].icon, 18)} ${ITEMS[id].name} ×${p.rec.inv[id]} <em>${fmtMoney(Math.round(ITEMS[id].value * rate))}</em>`, fn: () => {
      if (!p.hasItem(id)) return; p.give(id, -1); g.addFunds(Math.round(ITEMS[id].value * rate), `Sold ${ITEMS[id].name}`); this.sell(p, filter, title, rate); p.dialog.prev = prev;
    } }));
    o.push({ label: 'Done', fn: () => { p.dialog = prev; this.npcOptions(p); } });
    p.dialog.options = o;
  }
  close(p) {
    const d = p.dialog; if (!d) return;
    if (d.npc) { d.npc.talkingTo = null; d.npc.talkLine = 0; this.farewell(p, d.npc); }
    if (d.prev && d.prev.npc) { d.prev.npc.talkingTo = null; }
    p.dialog = null; p.uiGrace = 0.25;
  }
  /** Saying goodbye: the resident lingers a beat and watches you go instead of turning on their heel, with a nod
   *  for an acquaintance, a wave for a friend and a smile for a good one. */
  farewell(p, n) {
    const g = this.game; if (!n.visible || n.companion || n.chatWith) return;
    // the other player was waiting their turn: say goodbye to one of you, then turn to the other
    const q = n.nextUp; n.nextUp = null;
    if (q && q !== p && !q.dialog && q.loc === n.loc && Math.hypot(q.pos.x - n.pos.x, q.pos.z - n.pos.z) < 6) {
      n.waitT = 4; n.glanceAt = q; if (!n.anim.action && !n.umb) n.anim.play('wave', 1);
      g.toast(q, `${firstName(n.def)} turns to you. Your turn to talk.`); return;
    }
    const f = g.friends ? g.friends.f(n.id, p.slot) : (g.npcs.rec(n.id).friendship[p.slot] || 0);
    n.waitT = 1.2 + Math.min(1, f / 8); n.glanceAt = p;
    if (!n.anim.action && !n.umb) n.anim.play(f >= 3 ? 'wave' : 'nod', 1);
    if (f >= 5 && n.exprT === undefined) { n.ch.face.expression = 'happy'; n.exprT = 1.4; }
  }
  /** A second look before a big spend: names the thing, its price and what's left afterwards. */
  buy(p, title, price, text, fn) {
    const left = this.game.state.funds - price;
    p.dialog = { kind: 'shop', title, sub: fmtMoney(price), text: `${text}\nYou have ${fmtMoney(this.game.state.funds)}, so this leaves ${fmtMoney(left)}.`, sel: 0, options: [{ label: `Buy · ${fmtMoney(price)}`, fn: () => { this.close(p); if (this.game.state.funds >= price) fn(); } }, { label: 'Not now', fn: () => this.close(p) }] };
  }
  confirm(p) {
    const d = p.dialog; const o = d.options[d.sel]; if (!o) return;
    if (o.disabled) { this.game.audio.sfx('tick'); if (typeof o.disabled === 'string') this.game.toast(p, o.disabled); else if (o.hint) this.game.toast(p, o.hint); return; }
    this.game.audio.sfx('click'); o.fn();
  }
  // ------------------------------------------------------------------ per frame
  update(dt) {
    for (const p of this.game.players) {
      if (!p) continue;
      const d = p.dialog;
      if (!d) { if (this.panels[p.slot]) this.panels[p.slot].classList.remove('on'); continue; }
      if (d.npc && (d.npc.loc !== p.loc || Math.hypot(d.npc.pos.x - p.pos.x, d.npc.pos.z - p.pos.z) > 6)) { this.close(p); continue; }
      if (d.grace === undefined) d.grace = 0.15;
      d.grace -= dt;
      const r = d.grace > 0 ? null : navigate(p, d, d.options.length, dt);
      if (r === 'ok') this.confirm(p);
      else if ((r === 'left' || r === 'right') && d.options[d.sel] && d.options[d.sel].alt) (r === 'left' ? d.options[d.sel].alt : d.options[d.sel].fn)();
      else if (r === 'back') { if (d.kind === 'shop' && d.prev) { p.dialog = d.prev; this.npcOptions(p); } else this.close(p); }
      if (p.dialog) this.render(p);
    }
  }
  render(p) {
    const d = p.dialog, el = this.panel(p);
    const html = `<div class="dlg-head"><b>${esc(d.title)}</b><span>${d.sub || ''}</span></div><div class="dlg-text">${fmt(p.source, esc(d.text))}</div>
      <div class="dlg-opts">${d.options.map((o, i) => `<div class="dlg-opt ${i === d.sel ? 'sel' : ''} ${o.disabled ? 'dis' : ''}" data-i="${i}">${fmt(p.source, o.label)}</div>`).join('')}</div>
      <div class="dlg-hint">${d.options[d.sel] && d.options[d.sel].hint ? fmt(p.source, esc(d.options[d.sel].hint)) : fmt(p.source, '[jump] choose · [back] back' + (d.options.some((o) => o.alt) ? ' · [left] [right] change' : ''))}</div>`;
    el.classList.toggle('theme-borneo', d.theme === 'borneo');
    if (el._html !== html) { el._html = html; el.innerHTML = html; const s = el.querySelector('.dlg-opt.sel'); if (s) s.scrollIntoView({ block: 'nearest' }); }
    el.classList.add('on');
  }
  layout(views, H) {
    for (const p of this.game.players) {
      if (!p || !this.panels[p.slot]) continue;
      const v = views.find((x) => x.player === p) || views[0];
      const el = this.panels[p.slot], s = el.style;
      const shared = !!v.players;
      const w = Math.min(560, v.w * (shared ? 0.46 : 0.92));
      const side = p.dialog && p.dialog.side && !shared && v.w > 700;
      const left = shared ? (p.slot === 0 ? v.x + 16 : v.x + v.w - w - 16) : side ? v.x + v.w - Math.min(w, 430) - 20 : v.x + (v.w - w) / 2;
      if (side) { s.left = left + 'px'; s.width = Math.min(w, 430) + 'px'; s.bottom = (v.y + 18) + 'px'; el.style.setProperty('--pc', p.def.color); continue; }
      s.left = left + 'px'; s.width = w + 'px'; s.bottom = (v.y + 18) + 'px';
      el.style.setProperty('--pc', p.def.color);
    }
  }
}
