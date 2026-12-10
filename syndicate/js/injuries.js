// Guttercrown — injuries that outlast the bout: a bad night in the pit leaves something behind (a knee, a rib, a brow, a shoulder)
// that changes how you fight until it mends over a few bouts or the Apothecary sets it for coin
(function () {
  'use strict';
  const G = window.G, ui = G.ui;
  const LAST = 3;       // bouts an injury lasts if left alone
  const INJ = {
    knee: { zone: 'low', name: 'Wrenched Knee', what: 'slower on your feet', fx: d => { d.speed *= 0.88; } },
    rib: { zone: 'gut', name: 'Cracked Rib', what: 'a tenth less health going in', fx: d => { d.maxHp = Math.round(d.maxHp * 0.9); } },
    brow: { zone: 'high', name: 'Split Brow', what: 'blood in the eye: a shorter parry window', fx: d => { d.parry = (d.parry || 0) - 0.04; } },
    shoulder: { zone: 'side', name: 'Torn Shoulder', what: 'your blows land a tenth softer', fx: d => { d.dmgMul *= 0.9; } }
  };
  const BY_ZONE = {}; Object.keys(INJ).forEach(k => BY_ZONE[INJ[k].zone] = k);
  G.INJURIES = INJ;
  const list = st => (st && st.injuries) || [];
  const live = () => !G.versus && !G.guest && !G.spectating && !G.fight.noInj;
  G.injuries = { list, name: id => (INJ[id] || {}).name || id };

  // what an injury does: folded into the fighter's numbers, so the sheet shows it too
  const d0 = G.derive;
  G.derive = function (h, st) { const d = d0.apply(this, arguments); if (st && h && st.hero && (st.hero === h || (h.name === st.hero.name && h.race === st.hero.race && h.cls === st.hero.cls)) && live()) list(st).forEach(q => { const x = INJ[q.id]; if (x) x.fx(d); }); return d; };

  // the pit keeps count of where the big ones landed (fight.js fills F.wounds)
  const fs0 = G.fight.start;
  G.fight.start = function (o) { G.fight.wounds = {}; G.fight.noInj = !!(o && (o.spar || o.garden || o.ex)); /* practice, the garden and shows are fought whole */ G.fight.injOk = !!(o && !o.spar && !o.garden && !o.ex && !(G.fight.firstFight && G.fight.firstFight(o))); const r = fs0.apply(this, arguments);
    const st = G.state, l = list(st); if (l.length && live() && o && !o.spar && !o.garden && G.ui.toast) setTimeout(() => { if (G.fight.active) G.ui.toast('Fighting hurt: ' + l.map(q => INJ[q.id] ? INJ[q.id].name : q.id).join(', ') + '.'); }, 2400);
    return r; };

  // after a career bout: old injuries mend a little, and a bad one may leave a new one
  function settle(r) {
    const st = G.state, F = G.fight, P = F.P, lines = [];
    if (!st || !st.hero || !P || !live() || !r || !F.injOk) return lines; F.injOk = false;
    st.injuries = list(st).filter(q => { q.left--; if (q.left > 0) return true; lines.push('Your <b>' + INJ[q.id].name + '</b> has mended.'); return false; });
    const w = F.wounds || {}, zones = Object.keys(w).sort((a, b) => w[b] - w[a]), took = zones.reduce((n, z) => n + w[z], 0);
    let p = r.win ? (P.hp < P.maxHp * 0.3 ? 0.3 : 0) + (took > P.maxHp * 0.35 ? 0.2 : 0) : 0.55;
    if (r.forfeit) p = 0;
    if (Math.random() < p) {
      const z = zones[0] || ['low', 'gut', 'high', 'side'][Math.floor(Math.random() * 4)], id = BY_ZONE[z] || 'rib', have = st.injuries.find(q => q.id === id);
      if (have) { have.left = LAST; lines.push('Your <b>' + INJ[id].name + '</b> took it again. It will be ' + LAST + ' bouts mending now.'); }
      else if (st.injuries.length < 2) { st.injuries.push({ id, left: LAST }); lines.push('<b>Injury: ' + INJ[id].name + '</b> · ' + INJ[id].what + ' for ' + LAST + ' bouts.' + (G.unlocked && G.unlocked('apoth') ? ' The Apothecary can set it sooner.' : '')); }
    }
    G.save(); return lines;
  }
  const res0 = ui.results;
  ui.results = function (r) { let lines = []; try { lines = settle(r); } catch (e) { console.error(e); } const out = res0.apply(this, arguments);
    const end = document.querySelector('#panel .card.res .row.end'); if (end) lines.forEach(t => { const p = document.createElement('p'); p.className = /Injury|again/.test(t) ? 'note injury' : 'dim'; p.innerHTML = t; end.parentNode.insertBefore(p, end); });
    return out; };

  // the sheet says what is hurting
  const sh0 = ui.sheet;
  ui.sheet = function () { const out = sh0.apply(this, arguments), l = list(G.state), dv = document.querySelector('#panel .card.sheet .derived');
    if (dv && l.length) { const p = document.createElement('p'); p.className = 'note injury'; p.innerHTML = 'Hurt: ' + l.map(q => '<b>' + INJ[q.id].name + '</b> (' + INJ[q.id].what + ', ' + q.left + ' bout' + (q.left === 1 ? '' : 's') + ')').join(' · '); dv.parentNode.insertBefore(p, dv.nextSibling); }
    return out; };

  // the Apothecary sets bones as well as selling tonics
  const cost = st => 30 + 20 * G.rankOf(st.respect);
  const v0 = ui.vendor;
  ui.vendor = function (id) { const out = v0.apply(this, arguments); if (id !== 'apoth') return out; const st = G.state, l = list(st), end = document.querySelector('#panel .card .row.end'); if (!end || !l.length || !document.querySelector('#panel [data-boon]') || (G.unlocked && !G.unlocked('apoth'))) return out;       // only on her real stall, not the locked sign or the first-visit card
    const c = cost(st), box = document.createElement('div');
    box.innerHTML = l.map(q => '<div class="ab-row"><div class="ab-ic pas">✚</div><div class="ab-tx"><b>Set your ' + INJ[q.id].name + '</b><p>' + INJ[q.id].what[0].toUpperCase() + INJ[q.id].what.slice(1) + ' for ' + q.left + ' more bout' + (q.left === 1 ? '' : 's') + '. She can have it right tonight.</p></div><button class="big" data-heal="' + q.id + '"' + (st.coin < c ? ' disabled' : '') + '>' + c + ' coin</button></div>').join('');
    while (box.firstChild) end.parentNode.insertBefore(box.firstChild, end);
    document.querySelectorAll('#panel [data-heal]').forEach(b => b.onclick = () => { const k = b.dataset.heal; if (st.coin < c || (G.unlocked && !G.unlocked('apoth'))) return; st.coin -= c; st.injuries = list(st).filter(q => q.id !== k); G.save(); G.sfx('coin'); ui.topbar(); ui.vendor('apoth', 'Hold still. There. Do not do whatever you did again.');
      const nx = document.querySelector('#panel [data-heal]') || document.querySelector('#panel #x'); if (nx) { nx.focus({ preventScroll: true }); nx.scrollIntoView({ block: 'nearest' }); }       /* stay with the injuries, so a second press does not buy a tonic */
      const tn = [...document.querySelectorAll('#panel [data-boon]')].filter(q => !q.disabled); tn.forEach(q => q.disabled = true); setTimeout(() => tn.forEach(q => { if (q.isConnected) q.disabled = false; }), 400); });
    return out; };

  if (G.LORE) G.LORE.push({ sec: 'How Things Work', title: 'Injuries', unlock: st => !!(st.injuries && st.injuries.length) || (st.losses || 0) > 0, body: 'A bad bout leaves something behind: a wrenched knee from blows to the legs, a cracked rib from the gut, a split brow from the head, a torn shoulder from the side. Each one costs you something in the pit for ' + LAST + ' bouts, mending a little after every bout, and you can carry two at most. The Apothecary sets them sooner, for coin.' });
})();
