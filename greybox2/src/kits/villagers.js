/* VILLAGERS: walkers you can talk to. Each gets a trade (baker, farmer, weaver ...), stops and turns to her when she
   comes close, chats, tells her what is nearby (the stall, the well, the campfire, the vegetable patch, signposts, where
   the goal lies) and hands out small errands: bring goods that grow nearby (vegetables, apples, honey) or carry a letter
   to another villager. Errands are quests in the journal (when the quests kit runs) and pay coins.

     { "type": "walkers", "route": [...], "count": 4, "opts": { "talk": true } }   walkers who talk (village areas do this)
     "villagers": { "errands": true, "pay": 1 }   errands off, or pay times this
   kit.villagers() -> [{ id, role, errand: { kind, state } }], kit.villagerTalk(i) talks to one (tests, scenes).
   Errands are kept in the save (SAVE.data.villagers). Events: 'errandStart' (id), 'errandDone' (id). */
GB.module('villagers', { needs: ['walkers', 'interact', 'dialogue', 'hero'], uses: ['economy', 'quests', 'travel', 'dressing', 'weather', 'missions'] }, (gb) => {
  const game = gb.game, cfg = Object.assign({ errands: true, pay: 1 }, game.villagers || {});
  const hero = () => gb.hero.hero;
  const ROLES = [['Baker', '#d9a45b'], ['Farmer', '#7aa34a'], ['Weaver', '#a678c9'], ['Fisher', '#4f8fc0'], ['Miller', '#bfae7a'], ['Lamplighter', '#d8b830'],
    ['Shepherd', '#b8b2a0'], ['Carpenter', '#9a6a3a'], ['Herbalist', '#5fae7c'], ['Potter', '#c0704a'], ['Smith', '#6a7078'], ['Beekeeper', '#e0a820']];
  const OWN = { Baker: 'The ovens have been going since dawn.', Farmer: 'Rain soon, I can smell it. Good for the beans.', Weaver: 'I have a cloak half done on the loom.',
    Fisher: 'Nothing biting today. Yesterday, three!', Miller: 'The wheel creaks, but she turns.', Potter: 'Mind the jugs drying by my door.', Shepherd: 'One of the lambs keeps wandering off.',
    Carpenter: 'Every gate in this place, I hung.', Herbalist: 'Mint for the stomach, sage for the head.', Lamplighter: 'I light every lamp here when it gets dark.',
    Smith: 'Hot work, the forge. Hot and loud.', Beekeeper: 'The bees are calm today. Good sign.' };
  const HI = ['Hello there.', 'Oh, a traveller! Welcome.', 'Morning to you.', 'Busy day. Always a busy day.', 'You look like you have walked a long way.', 'Not many new faces round here.'];
  const V = [];   // { id, p, role, color, it, errand }
  // errands live in the save (villagers are made fresh from the game file, in the same order, so ids match)
  const MEMV = {};
  const store = () => (gb.missions ? (gb.missions.SAVE.data.villagers = gb.missions.SAVE.data.villagers || {}) : MEMV);
  const keep = (v) => { if (v && v.errand) store()[v.id] = Object.assign({}, v.errand); };
  function ensureQuest(e) {
    if (!gb.kit.quest || e.state === 'offered') return;
    if (!(gb.kit.quests && gb.kit.quests().some((q) => q.id === e.qid))) gb.kit.quest({ id: e.qid, title: e.title, text: e.text, auto: false, goals: [{ flag: e.qid, text: e.text }], reward: { money: e.pay } });
    const q = gb.kit.quests().find((x) => x.id === e.qid);
    if (e.state === 'active' && q && q.state === 'hidden' && gb.kit.startQuest) gb.kit.startQuest(e.qid);
  }
  function restore(v) { const r = store()[v.id]; v.errand = r ? Object.assign({}, r) : null; if (v.errand) ensureQuest(v.errand); }
  gb.on('load', () => { for (const v of V) restore(v); });
  let seq = 0;
  const pick = (a, n) => a[Math.abs(n) % a.length];
  const dirTo = (from, x, z) => { const dx = x - from.x, dz = z - from.z, d = Math.hypot(dx, dz); if (d < 4) return 'right here'; const a = Math.atan2(dx, -dz) * 180 / Math.PI, k = Math.round(((a + 360) % 360) / 45) % 8;
    return (d > 30 ? 'a way off ' : '') + 'to the ' + ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][k]; };
  // ---- what can be got nearby, for errands
  function sources() {
    const out = new Set();
    for (const q of gb.placed()) { const s = q.spec; if (s.type === 'decor' && s.kind === 'vegpatch') out.add('vegetable'); if (s.type === 'decor' && s.kind === 'beehive') out.add('honey');
      if (s.type === 'garden' && s.kind === 'vegetables') out.add('vegetable'); if (s.type === 'garden' && s.kind === 'orchard') { out.add('apple'); out.add('honey'); }
      if (s.type === 'garden' && s.kind === 'herbs') out.add('herb'); if (s.type === 'decor' && s.kind === 'campfire') out.add('fire'); }
    if (out.delete('fire') && gb.economy) for (const r of gb.economy.RECIPES) if (r.at === 'fire' && Object.keys(r.from).every((g) => out.has(g))) out.add(r.make);   // food she can cook
    return [...out].filter((g) => !gb.economy || gb.economy.GOODS[g] || gb.dressing);
  }
  function makeErrand(v) {
    const goods = sources(), others = V.filter((o) => o !== v && gb.walkers.PEDS.includes(o.p));
    const kinds = []; if (goods.length && gb.economy) kinds.push('bring'); if (others.length) kinds.push('letter');
    if (!kinds.length) return null;
    const kind = pick(kinds, v.id + seq), qid = 'errand-' + v.id;
    if (kind === 'bring') { const good = pick(goods, Math.floor(v.id / 2) + v.id), G = gb.economy.GOODS[good] || {}, cooked = gb.economy.RECIPES.some((r) => r.at === 'fire' && r.make === good), n = cooked ? 1 : 1 + (v.id % 3);
      const nm = (G.label || good).toLowerCase(), nms = n > 1 ? nm + 's' : (cooked ? 'some ' : 'a ') + nm;
      return { kind, qid, good, n, cooked, pay: Math.round((6 + n * (G.price || 3) * 1.3) * cfg.pay), state: 'offered', name: nm, title: v.role + ' wants ' + nm, text: 'Bring ' + (n > 1 ? n + ' ' + nms : nms) + ' to the ' + v.role + (cooked ? ' (cook it at a campfire)' : '') + '.' }; }
    const to = pick(others, v.id * 7 + 3);
    return { kind, qid, to: to.id, pay: Math.round(8 * cfg.pay), state: 'offered', title: 'A letter for the ' + to.role, text: 'Take the ' + v.role + "'s letter to the " + to.role + '.' };
  }
  function startErrand(v) {
    const e = v.errand; if (!e || e.state !== 'offered') return;
    e.state = 'active';
    if (gb.kit.quest && !(gb.kit.quests && gb.kit.quests().some((q) => q.id === e.qid))) { gb.kit.quest({ id: e.qid, title: e.title, text: e.text, auto: false, goals: [{ flag: e.qid, text: e.text }], reward: { money: e.pay } }); }
    if (gb.kit.startQuest) { gb.kit.startQuest(e.qid); if (gb.kit.trackQuest) gb.kit.trackQuest(e.qid); }
    keep(v);
    gb.emit('errandStart', e.qid);
  }
  function finishErrand(e) {
    if (!e || e.state !== 'active') return;
    e.state = 'done';
    if (e.kind === 'bring' && gb.kit.takeGood) gb.kit.takeGood(e.good, e.n);
    if (gb.kit.questFlag && gb.kit.quests && gb.kit.quests().some((q) => q.id === e.qid)) gb.kit.questFlag(e.qid);
    else if (gb.kit.earn) gb.kit.earn(e.pay);
    keep(V.find((v) => v.errand === e));
    gb.emit('errandDone', e.qid);
  }
  // ---- what is nearby, for "what's around here?"
  function hint(v) {
    const at = v.p.pos, facts = [];
    if (gb.economy) for (const S of gb.economy.SHOPS) { const g = S.g.position; facts.push((S.spec.bare ? 'A stall' : 'The ' + S.name) + ' ' + dirTo(at, g.x, g.z) + (S.craft ? ' has a bench for making things.' : ' sells ' + S.sells.slice(0, 3).join(', ') + '.')); }
    const SAY = { campfire: ['Rest by the campfire ', ". You can cook there too, and if you come to grief, that's where you'll wake."], tent: ['There is a tent ', '. Sleep there and you wake at dawn.'], well: ['Thirsty? The well is ', '.'],
      fountain: ['The fountain is ', '. The water is good.'], vegpatch: ['The vegetable patch ', ' is ready for picking.'], beehive: ['The hives are ', '. Take a little honey, not too much.'], mailbox: ['Check the mailbox ', '. People leave things.'] };
    for (const q of gb.placed()) { const s = q.spec, a = s.at || [0, 0]; if (s.type === 'decor' && SAY[s.kind]) facts.push(SAY[s.kind][0] + dirTo(at, a[0], a.length === 2 ? a[1] : a[2]) + SAY[s.kind][1]);
      if (s.type === 'garden' && s.kind === 'orchard' && s.area) facts.push('The orchard ' + dirTo(at, (s.area[0] + s.area[2]) / 2, (s.area[1] + s.area[3]) / 2) + ' has apples, if you can reach them.'); }
    if (gb.travel) for (const P of gb.travel.PLACES) facts.push('Follow the signs for ' + P.name + ', ' + dirTo(at, P.x, P.z) + '.');
    let goal = gb.travel && gb.travel.goalAt ? gb.travel.goalAt() : null;
    const gx = goal ? (goal.x !== undefined ? goal.x : goal[0]) : undefined, gz = goal ? (goal.z !== undefined ? goal.z : goal[goal.length === 2 ? 1 : 2]) : undefined;
    if (gx !== undefined && Math.hypot(gx - at.x, gz - at.z) > 6) facts.unshift("Whatever you're looking for, I'd try " + dirTo(at, gx, gz) + '.'); else goal = null;
    if (!facts.length) return 'Quiet place, this. Not much happens.';
    v.told = (v.told || 0) + 1;
    return goal && v.told === 1 ? facts[0] : pick(facts, v.id * 3 + v.told);
  }
  // ---- the talk, written fresh each time from what is going on now
  function build(v) {
    const e = v.errand, nodes = {}, ch = [];
    const letters = V.filter((o) => o.errand && o.errand.kind === 'letter' && o.errand.to === v.id && o.errand.state === 'active');
    for (const o of letters) ch.push({ text: 'A letter for you, from the ' + o.role + '.', goto: 'letter:' + o.id });
    for (const o of letters) nodes['letter:' + o.id] = { text: 'From the ' + o.role + '? Thank you! I had been waiting for this.', choices: [{ text: 'Glad to help.' }] };
    if (e && e.kind === 'bring' && e.state === 'active' && gb.kit.hasGood && gb.kit.hasGood(e.good, e.n)) ch.push({ text: e.cooked ? 'Here is your ' + e.name + '.' : 'Here are your ' + e.name + 's.', goto: 'thanks' });
    ch.push({ text: "What's around here?", goto: 'hint' });
    if (cfg.errands) {
      if (!e || e.state === 'offered') ch.push({ text: 'Need a hand with anything?', goto: 'ask' });
      else if (e.state === 'active' && e.kind === 'bring') ch.push({ text: 'What did you need again?', goto: 'remind' });
    }
    ch.push({ text: 'Bye.' });
    const done = e && e.state === 'done';
    nodes.hello = { who: v.role, text: (gb.kit.isNight && gb.kit.isNight() ? (v.role === 'Lamplighter' ? 'Evening! Every lamp lit, as promised. ' : 'Late, isn\'t it? I should be getting home. ') : '') + (done ? 'Thank you again for the help!' : pick(HI, v.id + (v.talks || 0)) + ' ' + OWN[v.role]), choices: ch };
    nodes.hint = { text: hint(v), choices: [{ text: 'Anything else?', goto: 'hello' }, { text: 'Thanks. Bye.' }] };
    const E = v.errand || (cfg.errands ? (v.errand = makeErrand(v)) : null);
    if (E && !store()[v.id]) keep(v);
    if (E && E.kind === 'bring') nodes.ask = { text: (E.cooked ? "I'd love " + (E.name === 'apple pie' ? 'an apple pie' : 'some ' + E.name) + ', but I have no time to cook. Could you make me one at the campfire?' : 'Could you bring me ' + E.n + ' ' + E.name + (E.n > 1 ? 's' : '') + '?') + " I'll pay " + E.pay + ' coins.', choices: [{ text: 'Happy to.', goto: 'yes' }, { text: 'Maybe later.' }] };
    else if (E) { const to = V.find((o) => o.id === E.to); nodes.ask = { text: 'Would you take this letter to the ' + (to ? to.role : 'other side of the village') + '? ' + E.pay + ' coins for your trouble.', choices: [{ text: 'Happy to.', goto: 'yes' }, { text: 'Maybe later.' }] }; }
    else nodes.ask = { text: "Kind of you. Nothing just now, but ask again another time." };
    nodes.yes = { text: E && E.kind === 'letter' ? "Thank you! They're usually out walking the paths." : E && E.cooked ? 'Thank you! Everything you need grows round here.' : 'Thank you! They grow round here, if you look.' };
    nodes.remind = { text: E ? E.text.replace('to the ' + v.role, 'to me') : '' };
    nodes.thanks = { text: 'Just what I needed. Here, for your trouble.' };
    return { start: 'hello', nodes };
  }
  function talkTo(v) {
    const id = 'villager-' + v.id; v.talks = (v.talks || 0) + 1;
    game.dialogues[id] = build(v);
    const fake = { state: { pos: v.p.pos, yaw: v.p.yaw } };
    return gb.kit.talk(id, { c: fake, name: v.role, color: v.color, seed: 'villager-' + v.id });
  }
  gb.on('talkLine', (id, node) => {
    if (!id || id.indexOf('villager-') !== 0) return;
    const v = V.find((q) => 'villager-' + q.id === id); if (!v) return;
    if (node === 'yes') startErrand(v);
    else if (node === 'thanks') finishErrand(v.errand);
    else if (node.indexOf('letter:') === 0) finishErrand((V.find((o) => o.id === +node.slice(7)) || {}).errand);
    v.p.yaw = Math.atan2(hero().state.pos.x - v.p.pos.x, hero().state.pos.z - v.p.pos.z);
  });
  // ---- who talks: walkers placed with opts.talk
  function adopt(p) {
    const id = seq++, r = ROLES[(id * 5 + 2) % ROLES.length];
    const v = { id, p, role: r[0], color: r[1], errand: null };
    v.it = gb.interact.add({ name: 'villager:' + id, pos: () => ({ x: p.pos.x, y: p.pos.y + 1, z: p.pos.z }), radius: 2, facing: false, priority: 2,
      prompt: () => 'Talk to the ' + v.role, when: () => !p.off && p.state !== 'down' && p.state !== 'flee' && !(gb.kit.talking && gb.kit.talking()), use: (h) => { if (h.player === 0) talkTo(v); } });
    p.villager = v; V.push(v);
    if (store()[id]) restore(v);
  }
  gb.phase('think', () => {
    const P = gb.walkers.PEDS;
    for (const p of P) if (p.talk && !p.villager) adopt(p);
    for (let i = V.length - 1; i >= 0; i--) if (!P.includes(V[i].p)) { gb.interact.remove(V[i].it); V.splice(i, 1); }
    const h = hero(); if (!h) return;
    const hp = h.state.pos;
    for (const v of V) {   // stop and turn to her when she comes close
      const p = v.p, d = Math.hypot(p.pos.x - hp.x, p.pos.z - hp.z);
      if (d < 2.6 && (p.state === 'walk' || (p.state === 'watch' && p.watching === h))) { p.state = 'watch'; p.watching = h; p.t = 0; p.watchCool = 3; }
    }
  });
  return { V, kit: {
    villagers: () => V.map((v) => ({ id: v.id, role: v.role, errand: v.errand ? { kind: v.errand.kind, state: v.errand.state, good: v.errand.good, n: v.errand.n, to: v.errand.to, qid: v.errand.qid } : null })),
    villagerTalk: (i) => (V[i] ? talkTo(V[i]) : false)
  } };
});
