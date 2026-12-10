// Guttercrown — trips up the Long Stair to Highmarch, the city above. Once you are Bloodied, every few bouts the stair offers a way up in
// a borrowed cloak: a noble's private duel in a pale courtyard, to first blood (whoever loses a third of themselves yields; no limbs, no
// deaths, a fat purse), or, for anyone bound to David Roseinbeirg, one of his errands, fought against a Crown warden for something he wants.
(function () {
  'use strict';
  const G = window.G, ui = G.ui; if (!ui || !ui.stair || !G.spar) return;
  const show = (h) => ui._show(h), on = (s, f) => ui._on(s, f), $ = id => document.getElementById(id);
  const bouts = st => Object.values(st.wins || {}).reduce((a, b) => a + b, 0) + (st.losses || 0);
  const EVERY = 3, RANK = 2;
  const canGo = st => G.rankOf(st.respect) >= RANK && bouts(st) - (st.hmLast == null ? -9 : st.hmLast) >= EVERY;
  const tied = st => !!(st.signed || st.bound);
  const NOBLES = [['Ser Aldric Mournhollow', 'fighter', 'human'], ['Lady Ysmay Corveth', 'rogue', 'elf'], ['Lord Tamsin Greaves', 'fighter', 'dwarf'], ['Dame Odile Varr', 'rogue', 'human'], ['Ser Benedek Lowmere', 'cleric', 'human']];
  const NOBLE_TINT = { cloth: '#20305a', armor: '#c8ccd4', armor2: '#8a90a0', trim: '#e0b850', legs: '#1a2440', hair: '#3a2a1a' };
  const WARDEN_TINT = { cloth: '#d8d4c8', armor: '#a8acb4', armor2: '#6a7080', trim: '#c8a040', legs: '#4a4e58', hair: '#2a2420' };

  // ------------------------------------------------------------ the way up, on the Long Stair's card
  const stair0 = ui.stair;
  ui.stair = function () {
    const r = stair0.apply(this, arguments), st = G.state, card = document.querySelector('#panel .card'), end = card && card.querySelector('.row.end'); if (!end || !st || !st.hero) return r;
    const e = document.createElement('div'); e.className = 'ab-row';
    if (G.rankOf(st.respect) < RANK) e.innerHTML = '<div class="ab-ic pas">⌂</div><div class="ab-tx"><b>Up to Highmarch</b><p>A Warden lets the right sort through in a borrowed cloak. You are not the right sort yet.</p></div><span class="lock">' + G.RANKS[RANK].name + '</span>';
    else if (!canGo(st)) { const n = EVERY - (bouts(st) - st.hmLast); e.innerHTML = '<div class="ab-ic pas">⌂</div><div class="ab-tx"><b>Up to Highmarch</b><p>The Warden who takes your coin is not on the gate. Back in ' + n + ' bout' + (n === 1 ? '' : 's') + '.</p></div><span class="lock">Not tonight</span>'; }
    else { e.innerHTML = '<div class="ab-ic pas">⌂</div><div class="ab-tx"><b>Up to Highmarch</b><p>A cloak, a hood, and a Warden who looks the other way. The city above has its own fights, and its own rules.</p></div><button class="big" id="hmgo">Go up</button>'; }
    end.parentNode.insertBefore(e, end); const b = card.querySelector('#hmgo'); if (b) b.onclick = () => { G.sfx('ui'); trips(); };
    return r;
  };
  function trips() {
    const st = G.state; let h = '<div class="card small"><small class="over">Highmarch · in a borrowed cloak</small><h2>The City Above</h2><p class="dim">Clean streets, cold light, and people who have never smelled the pit. Keep your hood up.</p>';
    h += '<div class="ab-row"><div class="ab-tx"><b>A noble’s private duel</b><p>A bored lord pays to see if a pit fighter is as good as the stories. To first blood: whoever loses a third of themselves yields. No limbs, no deaths. Stake 30 coin; a win pays well.</p></div><button class="big" id="hmduel">Duel</button></div>';
    if (tied(st)) h += '<div class="ab-row"><div class="ab-tx"><b>David’s errand</b><p>He wants something out of a Crown clerk’s strongroom. A Warden stands in the way. Bring it down to the cellar and he will strike a soul off your debt.</p></div><button id="hmerr">Go</button></div>';
    h += '<div class="row end"><button id="x">Back down</button></div></div>';
    show(h); on('#x', () => ui.close()); on('#hmduel', () => go('duel')); on('#hmerr', () => go('errand'));
  }

  // ------------------------------------------------------------ the bout up there
  let HM = null;
  function go(kind) {
    const st = G.state, h = st.hero; if (kind === 'duel' && (st.coin || 0) < 30) return ui.toast && ui.toast('Thirty coin for the stake. You do not have it.');
    st.hmLast = bouts(st); if (kind === 'duel') st.coin -= 30; G.save(); ui.close();
    const n = NOBLES[Math.floor(Math.random() * NOBLES.length)];
    const opp = kind === 'duel'
      ? { id: 'hm_noble', name: n[0], title: 'of Highmarch', cls: n[1], race: n[2], level: h.level + 1, known: [], hpMul: 1, dmgMul: 0.8, ai: { react: 0.35, aggro: 0.6, dodge: 0.3, guard: 0.3, parry: 0.2 }, xp: 0, coin: 0, respect: 0, spar: true, highmarch: kind, look: { id: 'hm-noble', cls: n[1], race: n[2], tint: NOBLE_TINT }, taunt: 'Do try to bleed somewhere convenient.' }
      : { id: 'hm_warden', name: 'A Crown Warden', title: 'of the Seal', cls: 'fighter', race: 'human', level: h.level + 1, known: ['shield_bash'], hpMul: 1.1, dmgMul: 0.85, ai: { react: 0.3, aggro: 0.55, dodge: 0.2, guard: 0.45, parry: 0.25 }, xp: 0, coin: 0, respect: 0, spar: true, highmarch: kind, look: { id: 'hm-warden', cls: 'fighter', race: 'human', tint: WARDEN_TINT }, taunt: 'Nobody from below comes up here twice.' };
    HM = { kind, gore: st.gore, name: opp.name }; st.gore = false;       // up here, blood is bad manners
    G.spar(opp, win => done(win));
    courtyard(true); if (ui.banner) setTimeout(() => { if (G.fight.active && HM) ui.banner('Highmarch', kind === 'duel' ? 'To first blood' : 'Get past the Warden', 'win'); setTimeout(() => ui.banner(null), 1800); }, 60);
  }
  // pale stone instead of sand while the bout is up here
  let sandM = null, sand0 = null;
  function courtyard(on) { const ar = G.world.get('arena'); if (!ar || !ar.scene) return; if (!sandM) ar.scene.traverse(o => { if (!sandM && o.isMesh && o.material && o.material.map && o.material.color && o.material.color.getHex() === 0xc4aa84) sandM = o.material; });
    if (!sandM) return; if (on) { sand0 = sandM.color.getHex(); sandM.color.set(0xe6e2da); } else if (sand0 != null) sandM.color.set(sand0); }
  // first blood: whoever loses a third of themselves yields
  const up0 = G.fight.update;
  G.fight.update = function () { const r = up0.apply(this, arguments), F = G.fight; if (HM && F.active && !F.paused && F.inFight && F.inFight() && F.P && F.E) { if (F.E.hp > 0 && F.E.hp < F.E.maxHp * 0.66) F.koEntity(F.E); else if (F.P.hp > 0 && F.P.hp < F.P.maxHp * 0.66) F.koEntity(F.P); } return r; };
  function done(win) {
    const st = G.state, hm = HM; HM = null; if (!hm) return; if (st.gore === false) st.gore = hm.gore;       /* put the blood back, unless you changed it yourself up there */ courtyard(false); $('hud').className = 'hidden'; G._beatOK = false; ui.hub(); ui.close();
    let title, text, got = '';
    if (hm.kind === 'duel') { if (win) { const pay = 70 + st.hero.level * 20, rp = 40; st.coin += pay + 30; st.respect += rp; got = '+' + (pay + 30) + ' coin (your stake back) · +' + rp + ' respect'; title = hm.name + ' Yields'; text = 'A thin line of red on a silk sleeve, and a round of polite applause from people who have never been hit. The purse is heavier than anything the pit pays for a whole night.'; }
      else { title = 'You Yield'; text = hm.name + ' wipes the blade on a handkerchief and drops it. “Charming. Do come again.” The stake stays up here. Your pride comes back down with you.'; } }
    else { if (win) { const owed = (st.soulDebt || 0) > 0; st.soulDebt = Math.max(0, (st.soulDebt || 0) - 1); st.coin += (owed ? 40 : 90); got = owed ? 'One soul struck from your debt · +40 coin' : 'You owe him no souls, so he pays in coin · +90 coin'; title = 'The Strongroom'; text = 'Behind the Warden, a drawer, and in the drawer a small brass key on a ribbon. Down in the cellar David Roseinbeirg turns it over in his fingers for a long time. “Good dog,” he says, and for once it does not sound like an insult. Then it does.'; }
      else { title = 'Turned Back'; text = 'The Warden does not chase you. Wardens never have to. You come back down the stair with nothing, and somewhere below a clock ticks a little louder.'; } }
    G.save(); ui.topbar && ui.topbar();
    show('<div class="card small letter event"><small class="over">Highmarch</small><h2>' + title + '</h2><p>' + text + '</p>' + (got ? '<p class="got">' + got + '</p>' : '') + '<div class="row end"><button class="big" id="x">Back down the stair</button></div></div>');
    on('#x', () => { ui.close(); if (ui.levelCheck) ui.levelCheck(); });
  }
  G.highmarch = { go, trips, canGo, get: () => HM };
})();
