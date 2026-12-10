// Guttercrown — couch versus. Two players, one screen: each picks a fighter off the Ledger and they settle it, to the yield (no deaths, no
// limbs, nothing saved). Player two plays on a controller; player one on another controller, or on the keyboard and mouse if there is only
// one pad. Player two's pad: left stick moves, X strikes (hold for a heavy blow), A dodges, LT blocks (tap to parry), LB / RB / Y the three
// techniques, B taunts.
(function () {
  'use strict';
  const G = window.G, ui = G.ui; if (!ui || !ui.title || !G.fight) return;
  const show = h => ui._show(h), on = (s, f) => ui._on(s, f), $ = id => document.getElementById(id), esc = s => String(s).replace(/[<&>"]/g, c => ({ '<': '&lt;', '&': '&amp;', '>': '&gt;', '"': '&quot;' }[c]));
  const LEVEL = 5;
  const roster = () => (G.OPPONENTS || []).filter(o => o && o.cls && o.race && G.CLASSES[o.cls] && !o.challenger);
  const pads = () => [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected);

  // ------------------------------------------------------------ on the title screen
  const title0 = ui.title;
  ui.title = function () { const r = title0.apply(this, arguments), how = $('bHow'); if (how && !$('bVersus')) { const b = document.createElement('button'); b.id = 'bVersus'; b.textContent = 'Couch Versus'; how.insertAdjacentElement('afterend', b); b.onclick = () => { G.audioInit && G.audioInit(); G.sfx('ui'); pick(1, null); }; } return r; };

  // ------------------------------------------------------------ picking: player one, then player two
  function pick(n, p1) {
    const list = roster(), np = pads().length;
    { const ps = pads(); G.padReserved = n === 2 && ps.length >= 2 ? ps[0].index : null; }       // with two pads, player two picks on their own: player one's pad sits this screen out
    let h = '<div class="card versus"><small class="over">Couch versus · two players, one screen</small><h2>Player ' + n + ', pick your fighter</h2>';
    if (n === 1) h += '<p class="dim">' + (np >= 2 ? 'Two controllers found: one each.' : np === 1 ? 'One controller found: player two takes it, player one uses the keyboard and mouse.' : 'Plug in a controller for player two (or two, one each). Player one can use the keyboard and mouse.') + ' To the yield: nobody dies, nothing is saved.</p>';
    else h += '<p class="dim">Against <b>' + esc(p1.name) + '</b>. Player two plays on ' + (np >= 2 ? 'the second controller' : 'the controller') + ': stick to move, X strike (hold for heavy), A dodge, LT block, LB / RB / Y techniques, B taunt.</p>';
    h += '<div class="vs-grid">' + list.map((o, i) => '<button data-vi="' + i + '"' + (p1 && p1.id === o.id ? ' class="sel"' : '') + '><b>' + esc(o.name) + '</b><small>' + esc(G.CLASSES[o.cls].name) + ' · ' + esc((G.RACES[o.race] || {}).name || o.race) + '</small></button>').join('') + '</div>';
    h += '<div class="row end"><button id="x">' + (n === 1 ? 'Back' : 'Back to player one') + '</button></div></div>';
    show(h);
    on('[data-vi]', el => { const o = list[+el.dataset.vi]; G.sfx('ui'); if (n === 1) pick(2, o); else if (!pads().length) { if (ui.toast) ui.toast('Player two needs a controller. Plug one in and press any button, then pick again.'); } else start(p1, o); });       /* with no pad, player two would stand there for the whole bout */
    on('#x', () => { if (n === 1) { G.padReserved = null; ui.title(); } else pick(1, null); });
  }

  // ------------------------------------------------------------ the bout
  let V = null;
  function start(a, b, keep) {
    const np = pads(); V = { a, b, prev: keep ? keep.prev : G.state, prevGuest: keep ? keep.prevGuest : G.guest, prevScene: G.scene, pad: np.length >= 2 ? np[1].index : np.length === 1 ? np[0].index : null, keys: {}, chg: 0, chgUsed: 0 };
    G.padReserved = np.length === 1 ? np[0].index : np.length >= 2 ? np[1].index : null;
    G.guest = true; G.versus = true;
    const st = G.state = G.newState(), h = st.hero = G.newHero(a.name.split(' ')[0], a.race, a.cls); h.level = LEVEL; h.tint = a.tint; if (a.arm) { h.arm = a.arm; st.arms = {}; st.arms[a.arm] = 1; }
    const kit = (a.known || []).filter(id => G.ABILITIES[id]); if (kit.length) { h.known = Array.from(new Set(h.known.concat(kit))); h.slots = h.known.filter(id => !G.ABILITIES[id].basic).slice(0, 3); }
    Object.assign(st, { toured: 1, tourAsked: 1, kitPicked: 1, kitShown: 1, firstPath: 9, respect: 3000, wins: { grubb: 1 }, potions: 1 });
    const opp = Object.assign({}, b, { id: 'versus_' + b.id, level: LEVEL, hpMul: 1, dmgMul: 1, xp: 0, coin: 0, respect: 0, spar: true, versus: true, look: b.look || { id: 'fighter:' + b.id, cls: b.cls, race: b.race, tint: b.tint }, taunt: b.taunt || '' });
    if (G.BIOS && !G.BIOS[opp.id]) G.BIOS[opp.id] = (G.BIOS[b.id] || (b.name + ' fights.'));
    G.fight.p2 = drive; G.spar(opp, win => over(win));
    const F = G.fight; if (F.E) F.E.ai = { react: 99, aggro: 0, dodge: 0, guard: 0, parry: 0 };
    if (ui.banner) { ui.banner('Couch Versus', esc(a.name) + ' v ' + esc(b.name), 'win'); setTimeout(() => ui.banner(null), 1800); }
  }
  // player two's pad, read every frame, into the other fighter's intent
  function drive(E, dt) {
    const F = G.fight, P = F.P, I = E.intent, gp = V && V.pad != null ? (navigator.getGamepads ? navigator.getGamepads() : [])[V.pad] : null;
    I.mx = I.my = 0; I.attack = false; I.aim = Math.atan2(P.y - E.y, P.x - E.x); I.pt = I.pt || { x: 0, y: 0 }; I.pt.x = P.x; I.pt.y = P.y; if (!gp) return;
    const dz = v => Math.abs(v) < 0.22 ? 0 : v, lx = dz(gp.axes[0] || 0), ly = dz(gp.axes[1] || 0), btn = i => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5)), K = V.keys, hit = i => { const d = btn(i), was = K[i]; K[i] = d; return d && !was; };
    if (lx || ly) { const w = G.gfx.screenToWorld(lx, ly); I.mx = w.x; I.my = w.z; }
    // strike: tap for the plain blow, hold and let go for the heavy one
    if (btn(2)) { V.chg += dt; if (V.chg > 1.3 && !V.chgUsed) { I.queue.push(F.heavyOf(E)); V.chgUsed = 1; } }
    else { if (V.chg > 0 && !V.chgUsed) I.queue.push(V.chg >= 0.28 ? F.heavyOf(E) : E.basic); V.chg = 0; V.chgUsed = 0; } K[2] = btn(2);
    if (hit(0)) I.queue.push('dodge'); if (hit(6)) I.queue.push('parry'); if (btn(6) && E.state === 'idle' && !E.st.stun && E.res > 0) E.guard = 0.12;
    const kit = (E.kit || []).filter(id => !G.ABILITIES[id].basic); [[4, 0], [5, 1], [3, 2]].forEach(([b, k]) => { if (hit(b) && kit[k]) I.queue.push(kit[k]); });
    if (hit(1) && F.tauntOf) F.tauntOf(E);
    if (hit(9) && !F.paused && G.ui.pause) G.ui.pause();       /* either player can stop the bout */
  }
  function over(win) {
    const v = V; G.fight.p2 = null; G.padReserved = null; $('hud').className = 'hidden';
    show('<div class="card small res win"><small class="over">Couch versus</small><h1>' + (win ? 'Player One' : 'Player Two') + '</h1><p class="quote">' + esc((win ? v.a.name : v.b.name) + (v.a.name === v.b.name ? (win ? ' (P1)' : ' (P2)') : '')) + ' takes it. ' + esc((win ? v.b.name : v.a.name) + (v.a.name === v.b.name ? (win ? ' (P2)' : ' (P1)') : '')) + ' yields, and will want a rematch.</p><div class="row end"><button id="vt">Back to the title</button><button id="vp">New fighters</button><button class="big" id="vr">Rematch</button></div></div>');
    on('#vr', () => { G.sfx('ui'); start(v.a, v.b, v); }); on('#vp', () => { G.sfx('ui'); restore(v); pick(1, null); }); on('#vt', () => { G.sfx('ui'); restore(v); ui.title(); });
  }
  function restore(v) { if (!v) return; G.state = v.prev; G.guest = v.prevGuest; G.versus = false; G.scene = 'title'; V = null; }
  G.couch = { start, pick, get: () => V };
})();
