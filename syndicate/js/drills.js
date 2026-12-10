// Guttercrown — the practice corner. The training dummy in your hideout still gives its once-a-bout mastery, and now also opens three
// timed drills in the empty pit after hours, against a straw dummy that hits for nothing:
//   Rhythm: land clean three-hit combos (the third blow only comes if each hit follows the last in time; mashing never gets there)
//   Parry:  the dummy swings on a beat; parry it as it lands
//   Dodge:  the dummy throws heavy blows that cannot be parried well; dodge through them at the last moment
// Each drill is thirty seconds, keeps a best score, and shows a small beat guide.
(function () {
  'use strict';
  const G = window.G, ui = G.ui, USE = G.ROOM_USE; if (!USE || !USE.dummy || !G.spar) return;
  const $ = id => document.getElementById(id);
  const DRILLS = {
    rhythm: { name: 'Rhythm', how: 'Strike, strike, strike, each one as the last lands. Every clean third blow scores.', unit: 'combos' },
    parry: { name: 'Parry', how: 'The dummy swings on a beat. Parry as the blow comes in: too early and the guard drops, too late and it lands.', unit: 'parries' },
    dodge: { name: 'Dodge', how: 'The dummy throws heavy blows. Dodge through them at the last moment, as the red mark fills.', unit: 'perfect dodges' }
  };
  const LEN = 30;
  const keys = () => G.input.usingPad ? { strike: 'X', parry: 'hold LT', dodge: 'A' } : G.input.touch ? { strike: 'ATK', parry: 'PARRY', dodge: 'DODGE' } : { strike: 'click', parry: 'Shift or right mouse', dodge: 'Space' };

  // ------------------------------------------------------------ the card at the dummy
  const use0 = USE.dummy[1];
  USE.dummy[1] = function (p, c) { const args = arguments, self = this; corner(() => use0.apply(self, args)); };
  function corner(train) {
    const st = G.state, best = st.drills || {}, k = keys();
    let h = '<div class="card small drills"><small class="over">The practice corner</small><h2>Training Dummy</h2><p class="dim">Straw, sacking and one opinion: that you can do better.</p>';
    { const rdy = !G.homeReadyFor || G.homeReadyFor(st, 'dummy'); h += '<div class="ab-row' + (rdy ? '' : ' deeddone') + '"><div class="ab-tx"><b>Train</b><p>Work the weapon you carry: +10 mastery, once between bouts.</p>' + (rdy ? '' : '<small>Done for now: fight a bout, then train again.</small>') + '</div>' + (rdy ? '<button class="big" id="dtrain">Train</button>' : '<span class="lock">Done</span>') + '</div>'; }
    Object.keys(DRILLS).forEach(id => { const d = DRILLS[id]; h += '<div class="ab-row"><div class="ab-tx"><b>' + d.name + ' drill</b><p>' + d.how + '</p><small>' + (best[id] ? 'Best: ' + best[id] + ' ' + d.unit : 'Not tried yet') + '</small></div><button data-drill="' + id + '">Start</button></div>'; });
    h += '<p class="dim">Thirty seconds in the empty pit. Nothing you take here is real. Controls: strike ' + k.strike + ', parry ' + k.parry + ', dodge ' + k.dodge + '.</p><div class="row end"><button id="x">Leave it</button></div></div>';
    ui._show(h);
    ui._on('#dtrain', () => { ui.close(); train(); });
    ui._on('[data-drill]', el => { G.sfx('ui'); start(el.dataset.drill); });
    ui._on('#x', () => ui.close());
  }

  // ------------------------------------------------------------ a drill: a friendly bout with a scripted dummy
  let D = null;
  const dummyLook = () => ({ id: 'drill-dummy', cls: 'fighter', race: 'human', tint: { cloth: '#b89a62', armor: '#8a6e44', armor2: '#6a5434', trim: '#d8c08a', legs: '#7a6440', hair: '#c8b078' }, skin: '#c8b07a' });
  function start(id) {
    const st = G.state, h = st.hero; ui.close();
    const opp = { id: 'drill', name: 'Training Dummy', title: 'Straw and sacking', cls: 'fighter', race: 'human', level: h.level, known: [], hpMul: 50, dmgMul: 0.01, ai: { react: 99, aggro: 0, dodge: 0, guard: 0, parry: 0 }, xp: 0, coin: 0, respect: 0, spar: true, drill: id, look: dummyLook(), taunt: '' };
    D = { id, score: 0, t: LEN, beat: 1.6, miss: 0, seen: {} };
    G.spar(opp, () => end());
    const F = G.fight; if (!F.active) { D = null; return; }
    F.E.ai = { react: 99, aggro: 0, dodge: 0, guard: 0, parry: 0 }; F.E.x = 0; F.E.y = 0; F.P.x = -70; F.P.y = 40;
    hud(true);
  }
  // count what the pit calls out: COMBO on a clean third blow, PARRIED! over the dummy, PERFECT DODGE over you
  const ft0 = G.gfx.floatText;
  G.gfx.floatText = function (x, y, z, str) { if (D && G.fight.active) { const P = G.fight.P, want = { rhythm: ['COMBO'], parry: [G.fight.parryWord && P ? G.fight.parryWord(P.cls) : 'PARRIED!'], dodge: ['PERFECT DODGE'] }[D.id]; if (want.includes(str)) { D.score++; G.sfx('perfect'); hud(); } } return ft0.apply(this, arguments); };
  // the dummy's half of the drill, and the clock
  const up0 = G.fight.update;
  G.fight.update = function (dt) {
    const r = up0.apply(this, arguments), F = G.fight; if (!D || !F.active || F.paused || !F.E || !F.inFight()) return r;
    const E = F.E, P = F.P; E.intent.mx = E.intent.my = 0; E.intent.attack = false; E.hp = E.maxHp; P.hp = Math.max(P.hp, P.maxHp * 0.5);       // nobody gets hurt in practice
    D.t -= dt; if (D.t <= 0) { D.t = 0; hud(); F.forfeit(); return r; }
    if (D.id !== 'rhythm') { D.beat -= dt; E.aim = Math.atan2(P.y - E.y, P.x - E.x); E.intent.aim = E.aim;
      const d = Math.hypot(P.x - E.x, P.y - E.y);
      if (d > 120) { const a = Math.atan2(P.y - E.y, P.x - E.x); E.intent.mx = Math.cos(a) * 0.6; E.intent.my = Math.sin(a) * 0.6; }       // the dummy shuffles in so the blows can reach
      if (D.beat <= 0 && E.state === 'idle' && d < 110) { D.beat = D.id === 'parry' ? 1.7 : 2.1; E.intent.queue.push(D.id === 'dodge' && F.heavyOf ? F.heavyOf(E) : E.basic); } }
    hud(); return r;
  };
  function hud(make) {
    let el = $('drillHud'); document.body.classList.toggle('drilling', !!D); if (!D) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'drillHud'; document.body.appendChild(el); }
    const F = G.fight, P = F.P, d = DRILLS[D.id]; let guide = '';
    if (D.id === 'rhythm' && P) { const step = F.chainLive && F.chainLive(P) ? P.cStep + 1 : P.state === 'wind' && P.act && P.act.step != null ? P.act.step + 1 : 0; guide = '<span class="dbeat">' + [1, 2, 3].map(i => '<i class="' + (i <= step ? 'on' : '') + '"></i>').join('') + '</span>'; }
    else if (D) { const k = Math.max(0, Math.min(1, D.beat / (D.id === 'parry' ? 1.7 : 2.1))); guide = '<span class="dclock"><i style="width:' + Math.round((1 - k) * 100) + '%"></i></span>'; }
    el.innerHTML = '<b>' + d.name + ' drill</b><span class="dscore">' + D.score + ' ' + d.unit + '</span>' + guide + '<span class="dtime">' + Math.ceil(D.t) + 's</span>';
  }
  function end() {
    const d = D; D = null; hud(); if (!d) return; const st = G.state, early = d.t > 0.05; st.drills = st.drills || {}; const prev = st.drills[d.id] || 0, best = !early && d.score > prev; if (best) st.drills[d.id] = d.score; G.save();       /* a drill stopped early is not a best */
    $('hud').className = 'hidden'; if (ui.hideout) ui.hideout(); else ui.hub(); ui.close();
    const D2 = DRILLS[d.id], line = early ? 'Stopped with ' + Math.ceil(d.t) + 's on the clock. Only a full thirty seconds counts as a best.' : d.score === 0 ? 'The dummy is unimpressed. Watch the beat and try again.' : best ? 'A new best. The dummy says nothing, which is how you know.' : 'Not your best (' + prev + '). Again?';
    ui._show('<div class="card small drills"><small class="over">' + D2.name + ' drill</small><h2>' + d.score + ' ' + D2.unit + '</h2><p class="quote">' + line + '</p><div class="row end"><button id="x">Done</button><button class="big" id="again">Again</button></div></div>');
    ui._on('#again', () => start(d.id)); ui._on('#x', () => ui.close());
  }
  G.drills = { start, corner, get: () => D };
})();
// the drill pit is empty: no crowd noise, no bell (a starting bell or a gasp from nobody gives it away)
(function () { const G = window.G; if (!G || !G.fight || !G.fight.start) return; let quiet = false; const s0 = G.fight.start; G.fight.start = function (o) { quiet = !!(o && o.drill); return s0.apply(this, arguments); };
  const sf = G.sfx; G.sfx = function (n) { if (quiet && G.scene === 'fight' && /^(crowd|gasp|bell|cheer|roar|boo|ooh|chant|hush)$/.test(n)) return; return sf.apply(this, arguments); }; })();
