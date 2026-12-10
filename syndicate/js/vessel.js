// Guttercrown — David's other vessel. Late in the climb (an Enforcer, and somebody David has already hauled back), a hooded fighter is
// waiting in the empty pit after hours: Corin Ashvale, the Second Clock, who David has been dragging back from the sand for longer than
// you. After that Corin is on the pit's card, off the Ledger, at real stakes; beat them and you hear what David thinks of it.
(function () {
  'use strict';
  const G = window.G, ui = G.ui; if (!ui || !ui.pit || !G.playScene) return;
  const NAME = 'Corin Ashvale', ID = 'vessel';
  const TINT = { cloth: '#1a1614', armor: '#8a6a2a', armor2: '#4a3a1a', trim: '#e0c060', legs: '#141210', hair: '#d8d0c0' };
  const open = st => st && st.hero && st.davidMet && (st.signed || st.bound) && G.rankOf(st.respect || 0) >= 3;
  const opp = () => { const h = G.state.hero; return { id: ID, name: NAME, title: 'the Second Clock', cls: 'rogue', race: 'human', level: Math.max(h.level + 1, 5), known: ['shadowstep', 'poison_blade'], hpMul: 1.25, dmgMul: 0.95, ai: { react: 0.22, aggro: 0.7, dodge: 0.35, guard: 0.3, parry: 0.3 }, xp: 320, coin: 260, respect: 220, tint: TINT, look: { id: 'fighter:' + ID, cls: 'rogue', race: 'human', tint: TINT }, taunt: 'He told me you were the spare. Let us find out which of us he meant.' }; };
  if (G.BIOS) G.BIOS[ID] = NAME + ' is not on the Ledger and never has been. Nobody remembers seeing them die, and three people swear they did.';

  // ------------------------------------------------------------ the meeting, once, the first time the market sees you after it opens
  const S = (who, name, text, shot) => ({ who, name, text, shot });
  function meet(then) { const st = G.state, me = st.hero.name; st.vesselMet = 1; G.save();
    G.playScene({ place: 'arena', npc: [-1.6, -1.6], you: [1.9, 1.9], spawn: { look: opp().look }, lines: [
      S('', '', 'The pit after hours. Somebody has lit one brazier, and is sitting on the edge of the sand with their hood up, waiting for you.', 'wide'),
      S('npc', NAME, 'So you are the other one. I wondered what you would look like. Shorter, somehow.', 'npc'),
      S('you', me, 'Other what?', 'you'),
      S('npc', NAME, 'Vessel. Clock. Whatever he calls you when you are not in the room. He has been hauling me back off this sand since before you owed anybody anything. Nine times. I counted.', 'npc'),
      S('npc', NAME, 'He told me I was the one. I expect he told you the same. He tells everybody the same. It is cheaper than the truth.', 'low'),
      S('npc', NAME, 'There is one crown and two of us. You know where I will be. Come and settle it, when you are ready to find out which of us he meant.', 'npc')],
      done: () => { if (then) then(); } }); }
  const hub0 = ui.hub;
  ui.hub = function () { const r = hub0.apply(this, arguments), st = G.state;
    if (open(st) && !st.vesselMet && G.scene === 'hub') setTimeout(() => { const s2 = G.state; if (s2 && !s2.vesselMet && G.scene === 'hub' && !G.talk && !(ui.isOpen && ui.isOpen())) meet(); }, 1200);
    return r; };

  // ------------------------------------------------------------ on the pit's card, off the Ledger
  const pit0 = ui.pit;
  ui.pit = function () { const r = pit0.apply(this, arguments), st = G.state, card = document.querySelector('#panel .card'), end = card && card.querySelector('.row.end'); if (!end || !st.vesselMet) return r;
    const won = (st.wins || {})[ID], e = document.createElement('div'); e.className = 'ab-row vessel-row';
    e.innerHTML = '<div class="ab-ic pas">⧗</div><div class="ab-tx"><b>' + NAME + '</b><small>the Second Clock · not on the Ledger</small><p>' + (won ? 'Settled. You won. Corin still comes to watch, from the back, with the hood up.' : 'David’s other vessel. One crown, two of you. Real stakes, a heavy purse.') + '</p></div><button class="' + (won ? '' : 'big') + '" id="vsl">' + (won ? 'Again' : 'Settle it') + '</button>';
    end.parentNode.insertBefore(e, end); card.querySelector('#vsl').onclick = () => { G.sfx('ui'); ui.prefight(opp()); };
    return r; };

  // ------------------------------------------------------------ after the first win: what the man under the floor makes of it
  const res0 = ui.results;
  ui.results = function (r) { const out = res0.apply(this, arguments); if (!r || !r.win || !r.opp || r.opp.id !== ID || !r.first) return out;
    G.state.vesselBeaten = 1; G.save(); const card = document.querySelector('#panel .card.res'), end = card && card.querySelector('.row.end');
    if (end) { const q = document.createElement('p'); q.className = 'quote vessel-david'; q.innerHTML = '“Fine. You will do. You were always going to do. Corin was only ever there to make you hurry.” <small class="said">a voice from somewhere under the floor</small>'; end.parentNode.insertBefore(q, end); }
    return out; };
  G.vessel = { meet, opp, open };
})();
