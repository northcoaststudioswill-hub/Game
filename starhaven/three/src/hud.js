'use strict';
// Starhaven (3D): the HUD that thinks. Each touch button carries an icon and a label that change with what she can do
// now (TALK, LOOK, READ, GIVE...; ROLL or JUMP; BOW or DASH), and steps back when it can't be used. The goal line
// fades while she explores and comes back whenever it changes. A small marker points the way to the goal. And the
// first time each move matters, a hint card shows the button for this device, and goes when she does it.
(function (S) {
  const H = S.hud = {};
  const $ = id => document.getElementById(id);
  // ---- icons, drawn as small inline SVGs
  const P = (d, extra) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}${extra || ''}</svg>`;
  const ICON = {
    attack: P('<path d="M5 19L17 7M14 4l6 0 0 6M4 15l5 5"/>'),
    dodge: P('<path d="M4 16a8 8 0 1 1 14-5"/><path d="M18 6v5h-5"/>'),
    jump: P('<path d="M12 20V6M6 11l6-6 6 6"/>'),
    bow: P('<path d="M6 3c8 3 8 15 0 18"/><path d="M6 3v18M6 12h14M17 9l3 3-3 3"/>'),
    dash: P('<path d="M3 12h13M12 7l5 5-5 5M3 7h5M3 17h5"/>'),
    talk: P('<path d="M4 5h16v10H9l-5 4z"/>'),
    look: P('<circle cx="12" cy="12" r="3"/><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/>'),
    give: P('<path d="M4 12h12M12 7l5 5-5 5"/><circle cx="20" cy="12" r="1.5" fill="currentColor"/>'),
    paint: P('<path d="M18 3l3 3-9 9-3-3z"/><path d="M9 12c-3 0-5 2-5 5 0 1-1 2-2 2 2 2 6 2 8 0 1.5-1.5 2-4 2-4"/>'),
    lock: P('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'),
  };
  function setBtn(act, icon, label, off) {
    const b = document.querySelector(`#touch .btn[data-act="${act}"]`); if (!b) return;
    const key = icon + '|' + label + '|' + (off ? 1 : 0); if (b.dataset.k === key) return; b.dataset.k = key;
    const ink = b.querySelector('.ink'); b.innerHTML = `<span class="bi">${ICON[icon] || ''}</span><span class="bl">${label}</span>`; if (ink) b.appendChild(ink); b.classList.toggle('off', !!off);
  }
  H.tick = function () {
    const p = S.actors.player; if (!p) return;
    const busy = S.story.busy || S.cam.mode === 'cine' || document.body.classList.contains('cine') || S.story.step === 'dawn' || S.story.step === 'night', n = S.story.nearest ? S.story.nearest() : null, climb = !!p.climb;
    const verb = n ? n.label.split(' ')[0] : 'TALK', vIcon = { TALK: 'talk', GIVE: 'give', READ: 'look', LOOK: 'look', CHECK: 'look', OPEN: 'look', TOUCH: 'look', TRY: 'look', LAY: 'give', PAINT: 'look', PET: 'talk', CLIMB: 'look' }[verb] || 'talk';
    const fight = S.actors.wolves.some(w => w.aggro && !w.dead && !w.gone) || (S.actors.targets && S.actors.targets().length && S.flags.armed);
    const armed = !(p.over && p.over.bow === false);
    setBtn('attack', 'attack', 'STRIKE', climb || !(p.over ? p.over.daggers !== false : true));
    setBtn('dodge', climb ? 'jump' : 'dodge', climb ? 'JUMP' : 'ROLL', false);
    setBtn('bow', climb ? 'dash' : 'bow', climb ? 'DASH' : 'BOW', !climb && !armed);
    setBtn('interact', vIcon, n ? verb : 'TALK', !n);
    setBtn('lock', 'lock', 'LOCK', climb || !(S.actors.targets && S.actors.targets().length));
    { const can = !!S.flags.canPaint || (n && /^PAINT/.test(n.label)); if (can !== document.body.classList.contains('can-paint')) document.body.classList.toggle('can-paint', can);
      if (can) { const ink = p.ink || 0, bridge = n && /^PAINT/.test(n.label); setBtn('paint', 'paint', 'PAINT', !bridge && ink < 1); const b = document.querySelector('#touch .btn[data-act="paint"]');
        let box = b.querySelector('.ink'); if (!box || box.children.length !== S.T.inkMax) { if (box) box.remove(); box = document.createElement('span'); box.className = 'ink'; box.innerHTML = '<i><b></b></i>'.repeat(S.T.inkMax); b.appendChild(box); }
        box.querySelectorAll('b').forEach((e, i) => e.style.scale = S.clamp(ink - i, 0, 1)); } }
    // the goal: fades after a while of exploring, back when it changes (or the menu is open)
    const g = $('goal'), txt = g.textContent; if (txt !== H.lastGoal) { H.lastGoal = txt; H.goalT = performance.now(); g.classList.remove('quiet'); g.classList.add('new'); setTimeout(() => g.classList.remove('new'), 900); }
    if (performance.now() - (H.goalT || 0) > 9000 && !busy) g.classList.add('quiet');
    marker(p, busy); hints(p, n, climb, fight, busy);
  };
  // ---- the way to the goal: a small diamond on screen over where to go next, or at the screen's edge pointing to it
  H.target = function () {
    const St = S.story, F = S.flags, p = S.actors.player, things = St.things || [];
    const near = (list) => { let b = null, bd = 1e9; for (const q of list) { const d = Math.hypot(q.x - p.pos.x, q.z - p.pos.z); if (d < bd) { bd = d; b = q; } } return b; };
    if (St.step === 'ch1' && St.carry && St.carry.size) { const i = [...St.carry][0], id = ['dusk1', 'dusk2', 'dusk3', 'dusk4'][i], n = S.actors.npcs.find(q => q.id === id); return n && { x: n.pos.x, z: n.pos.z, y: n.pos.y + 2.2 }; }
    if (St.step === 'ch1' && S.star.names && S.star.names.some(q => q.state === 'drift')) { const q = near(S.star.names.filter(q => q.state === 'drift').map(q => ({ x: q.g.position.x, z: q.g.position.z, y: q.g.position.y }))); return q; }
    const open = things.filter(t => !t.done && !t.hidden && !/^n\d|^cat|^alt-/.test(t.id));
    if (F.sawIce && !F.bridge && S.world.fallTree && S.world.fallTree.state === 'held') { const k = S.world.fallTree.knotPos; return { x: k.x, z: k.z, y: k.y }; }   // the creek: the knot to shoot, not the snare past it
    if (St.step === 'home' || St.step == null) { const sn = open.filter(t => /^s\d/.test(t.id)); if (sn.length) { const g = near(sn), b = S.world.bridge;
      if (F.bridge && b && b.on && !S.world.onBridge(p.pos.x, p.pos.z) && (p.pos.x < b.x0) !== (g.x < b.x0)) { const w = p.pos.x < b.x0, n0 = w ? b.x0 - 1 : b.x1 + 1, end = Math.hypot(p.pos.x - n0, p.pos.z - b.bz) < 4 ? (w ? b.x1 + 1 : b.x0 - 1) : n0; return { x: end, z: b.bz, y: S.world.height(end, b.bz) + 1.6 }; }   // over the creek by the fallen pine: its near end first
      return g; } }
    if (St.step === 'hub') return St.hubTarget && St.hubTarget();
    if (St.step === 'below') return S.below.target();
    if ((St.step === 'tide' || St.step === 'tideNight' || St.step === 'tideAfter') && S.tide.built) { const Td = S.tide, TX = Td.TX; if (Td.fight) return null;
      const ts = things.filter(q => /^t-(lamp|glass|chain|up|left)/.test(q.id)), t = ts.length ? near(ts) : things.find(q => q.id === 't-board'); if (t) return { x: t.x, z: t.z, y: S.world.height(t.x, t.z) + 2.2 };
      const left = Td.ORDER.filter(k => !Td.won(k)).map(k => { const s = Td.SITES[k]; if (k === 'wreck') { const b = things.find(q => /^t-b-/.test(q.id)); if (b) return { x: b.x, z: b.z, y: 1.8 }; } return { x: TX + s.at[0], z: s.at[1], y: S.world.height(TX + s.at[0], s.at[1]) + 3 }; });
      const goal = left.length ? near(left) : null; if (!goal || Td.after) return goal;
      // off the pier and out of the city by the way that is there (the sea between is too deep to wade): not straight at the goal
      const lx = p.pos.x - TX, glx = goal.x - TX, P = Td.PIER;
      if (glx > -60 && lx > P.x0 && lx < P.x1 && Math.abs(p.pos.z) < 2.6) return { x: TX + P.x0 - 5, z: 0, y: 2.2 };
      if (glx > -60 && lx < -60 && p.pos.z > -55) return { x: TX - 110, z: -62, y: S.world.height(TX - 110, -62) + 2.2 };
      if (glx > -60 && lx < -60 && p.pos.z > -92) return { x: TX - 75, z: -97, y: S.world.height(TX - 75, -97) + 2.2 };
      return goal; }
    if (St.step === 'hum') return { x: 114, z: 0, y: 3 };
    if (St.step === 'stair') return { x: 2.5, z: 0, y: 2 };
    if (St.step === 'dawnhold') { if (!F.dressed) return { x: -16, z: S.dawn.DZ + 4, y: 2 }; return { x: 16.3, z: S.dawn.DZ + 4.2, y: 2.5 }; }
    if (St.step === 'umbra' && !p.climb) { if (!F.debt) return { x: -8.2, z: S.umbra.UZ + 3.2, y: 2.5 }; if (!S.umbra.open.north) return { x: 0, z: S.umbra.UZ + 24, y: 2 }; return { x: 0, z: S.umbra.UZ + 46, y: 1.5 }; }
    if (St.step === 'umbra' && p.climb && S.umbra.PLATS) { const U = S.umbra, route = [...U.PLATS.slice(0, 8).map(q => ({ x: q.x, z: q.z, y: q.top + 0.8 })), ...(U.road ? U.ROAD.map(b => ({ x: (b.x0 + b.x1) / 2, z: b.z0 + 1.5, y: b.top + 0.8 })) : []), { x: U.DOOR.x, z: U.DOOR.z, y: U.DOOR.top + 2 }];
      return route.find(q => q.z > p.pos.z + 1.2) || null; }   // the Climb: the next shard up (then the road, then the door)
    if (St.step === 'lib' && S.lib.LADDERS && S.lib.armed) { const L = S.lib, lv = L.lvl || 0, y = (L.LVY[lv] || 0) + 1.6, at = (r, a) => ({ x: 1500 + Math.sin(a) * r, z: Math.cos(a) * r, y });   // the Library: the glass in her way on this gallery, then its ladder, then the desk
      const gl = L.GLASS.filter(g => !g.melted && g.lvl === lv).map(g => at(g.r, g.ang)); if (gl.length) return near(gl);
      const ld = L.LADDERS.find(l => l.from === lv); return ld ? at(10.0, ld.ang) : at(9.0, 0); }
    if (St.step === 'roofs' && S.roofs.active && !(S.roofs.fight)) { const v = S.actors.npcs.find(q => q.id === 'vesper' && !q.hidden); if (v) return { x: v.pos.x, z: v.pos.z, y: v.pos.y + 2.2 }; }   // the Rooftops: Vesper, a roof ahead
    if (St.step === 'vault' && S.vault.active && S.vault.goalPoint) { const q = S.vault.goalPoint(); if (q) return { x: q.x, z: q.z, y: 2.2 }; }   // the Vault: the room, door or stair the goal names
    if (St.step === 'siege' && S.siege.fires) { const Sg = S.siege, list = [...Sg.fires.filter(f => !f.out).map(f => ({ x: f.spot.x, z: f.spot.z, y: S.world.height(f.spot.x, f.spot.z) + 2.6 })), ...Sg.cocoons.filter(c => !c.dead).map(c => ({ x: c.pos.x, z: c.pos.z, y: c.pos.y + 2.2 }))];   // the siege: the nearest fire still burning, or person still in the glass
      if (list.length) return near(list); }
    if (St.step === 'lamps' && S.star.lamps && !F.wallCome) { const lp = open.filter(t => /^lp-/.test(t.id)); if (lp.length) { const q = near(lp); return { x: q.x, z: q.z, y: S.world.height(q.x, q.z) + 3 }; }   // the Lamplighter: the nearest lamp still dark
      const dark = S.star.lamps.filter(l => !l.lit).map(l => { const h = S.lampl.heart; return F.toldHeart && h && !h.dead && h.shell.lamp === l ? { x: h.pos.x, z: h.pos.z, y: h.pos.y, hide: 0 } : { x: l.x, z: l.z, y: S.world.height(l.x, l.z) + 3.4 }; });   /* one that will not cut: the heart feeding it */ if (dark.length) return near(dark); }
    if (St.step === 'ash') { const AY = S.ash, sp = things.find(t => /^ashspot/.test(t.id) && !t.done && !t.hidden); if (sp) return { x: sp.x, z: sp.z, y: 1 }; if (AY.zoneOn) return null;
      const z = AY.ZONES.find(q => !q.done && AY.zoneReady(q)); return z ? { x: AY.AX, z: z.trigger + 6, y: 2 } : null; }
    if (St.step === 'ch1' && St.lead != null) { const c = S.actors.npcs.find(q => q.id === 'caelum'); return c && { x: c.pos.x, z: c.pos.z, y: c.pos.y + 2.4 }; }
    const w = open.find(t => t.id === 'wall'); if (w) return { x: w.x, z: w.z, y: S.world.height(w.x, w.z) + 3 };
    return null;
  };
  const v = new THREE.Vector3();
  function marker(p, busy) {
    const m = $('marker'), t = !busy && S.cam.mode === 'follow' && H.target();
    if (!t || !S.settings.hints) { m.classList.remove('on'); return; }
    const d = Math.hypot(t.x - p.pos.x, t.z - p.pos.z); if (d < (t.hide != null ? t.hide : p.climb ? 1.2 : 3.5)) { m.classList.remove('on'); return; }   // (climbing, the next shard is often near but still a jump away: it stays up until she is on it)
    v.set(t.x, t.y != null ? t.y : S.world.height(t.x, t.z) + 2, t.z).project(S.gfx.camera);
    const behind = v.z > 1, W = innerWidth, Hh = innerHeight; let x = (v.x * 0.5 + 0.5) * W, y = (-v.y * 0.5 + 0.5) * Hh;
    if (behind) { x = W - x; y = Hh - y; }
    const pad = 46, on = !behind && x > pad && x < W - pad && y > pad + 40 && y < Hh - pad;
    if (!on) { const cx = W / 2, cy = Hh / 2, dx = x - cx, dy = y - cy, k = Math.min((W / 2 - pad) / Math.abs(dx || 1e-3), (Hh / 2 - pad - 20) / Math.abs(dy || 1e-3)); x = cx + dx * k; y = cy + dy * k; }
    if (!on) for (const id of ['hint', 'wings', 'goal', 'menu-btn', 'boss']) {   // at the edge it never hides under a card: below it (or above, near the bottom)
      const e = $(id); if (!e || !e.offsetParent || (id === 'hint' && !e.classList.contains('on'))) continue; const r = e.getBoundingClientRect();
      if (x > r.left - 16 && x < r.right + 16 && y > r.top - 16 && y < r.bottom + 16) y = r.bottom + 22 < Hh - pad ? r.bottom + 22 : r.top - 22; }
    m.style.transform = `translate(${x - 14}px, ${y - 14}px)`; m.classList.add('on'); m.classList.toggle('edge', !on);
    m.querySelector('i').style.transform = on ? '' : `rotate(${Math.atan2(y - Hh / 2, x - W / 2)}rad)`;
    m.querySelector('b').textContent = Math.round(d) + 'm';
  }
  // ---- onboarding: the first time a move matters, a card with the button; it goes when she does it
  const done = (() => { try { return JSON.parse(localStorage.getItem('starhaven3d.hints') || '{}'); } catch (e) { return {}; } })();
  const save = () => { try { localStorage.setItem('starhaven3d.hints', JSON.stringify(done)); } catch (e) {} };
  const KEYS = { move: 'W A S D', look: 'move the mouse', interact: 'E', attack: 'J', dodge: 'K / Space', bow: 'hold B / right mouse', lock: 'Tab', jump: 'K / Space, twice', dash: 'B', paint: 'Q' };
  const TOUCH = { move: 'Left thumb, anywhere on the left', look: 'Drag on the right', interact: 'the TALK button', attack: 'STRIKE', dodge: 'ROLL', bow: 'hold BOW, release to loose', lock: 'LOCK', jump: 'JUMP, then JUMP again in the air', dash: 'DASH', paint: 'PAINT' };
  const TEXT = { move: 'Walk', look: 'Look around', interact: 'Talk, look, give', attack: 'Strike', dodge: 'Roll out of the way', bow: 'Draw the bow', lock: 'Lock on', jump: 'Jump (and jump again, off nothing)', dash: 'Dash across a gap', paint: 'Paint a ward of light across your path' };
  const PAD = { move: 'Left stick', look: 'Right stick', interact: '<k class="pa">A</k>', attack: '<k class="px">X</k>', dodge: '<k class="pb">B</k>', bow: 'hold <k class="py">Y</k> (or LT), let go to loose', lock: '<k>RB</k>', jump: '<k class="pb">B</k>, then again in the air', dash: '<k class="py">Y</k>', paint: '<k>LB</k>' };
  let cur = null, shownAt = 0;
  H.deviceChanged = function () { if (cur) draw(cur); S.ui.tipRefresh && S.ui.tipRefresh(); S.ui.contRefresh && S.ui.contRefresh(); if (document.getElementById('howto').classList.contains('show') && S.ui.howtoHTML) { const b = document.querySelector('#howto .h-body'); if (b) b.innerHTML = S.ui.howtoHTML(S.input.device || 'keys'); } if (cur) { const k = cur; cur = null; show(k); } if (!document.getElementById('title').hidden) S.ui.titleFocus(); };
  function show(k) { if (cur === k || done[k] || !S.settings.hints) return; cur = k; shownAt = performance.now(); draw(k); $('hint').classList.add('on'); }
  // its words for whatever she is played with now: a controller shows the Xbox buttons, and the moment the device changes so does the hint
  function draw(k) { const el = $('hint'), t = S.input.touch, d = S.input.device; el.innerHTML = `<span class="hi">${ICON[{ move: 'dash', look: 'look', interact: 'talk' }[k] || k] || ''}</span><span><b>${TEXT[k]}</b><small>${d === 'pad' ? PAD[k] : d === 'touch' || t ? TOUCH[k] : k === 'look' && !document.pointerLockElement ? (S.input.noLock || S.settings.mouseLock === false ? 'drag with the mouse, or the arrow keys' : 'click, then move the mouse') : KEYS[k]}</small></span>`; }
  function clear(k) { if (!done[k]) { done[k] = 1; save(); } if (cur === k) { cur = null; $('hint').classList.remove('on'); } }
  H.did = k => clear(k);
  // the hit marker: a quick cross on the reticle when an arrow lands (gold and bigger at full draw, grey if a door turned it)
  let hmT = 0; H.hitMark = function (kind) { const el = $('hitmark'); if (!el) return; el.className = 'on ' + kind; clearTimeout(hmT); hmT = setTimeout(() => el.className = '', kind === 'crit' ? 320 : 220); };
  function hints(p, n, climb, fight, busy) {
    if (busy || !p.control || document.body.classList.contains('titling') || document.body.classList.contains('talking')) { if (cur) $('hint').classList.remove('on'); return; }
    if (cur && !$('hint').classList.contains('on')) $('hint').classList.add('on');
    const I = S.input;
    if (Math.hypot(I.move.x, I.move.y) > 0.3) clear('move'); if (Math.abs(I.look.x) + Math.abs(I.look.y) > 0.01) clear('look');
    if (p.state === 'attack') clear('attack'); if (p.state === 'roll') clear('dodge'); if (p.state === 'bow') clear('bow'); if (S.cam.lock) clear('lock');
    if (climb && p.jumps >= 2) clear('jump'); if (p.dashT > 0) clear('dash');
    if (cur && performance.now() - shownAt > 14000) { done[cur] = 1; cur = null; $('hint').classList.remove('on'); }   // never nags for long: once it has had its 14 s it stands aside (for this session) so the next one can show
    if (cur) return;
    if (!done.move) return show('move');
    if (!done.look && performance.now() - (H.started || (H.started = performance.now())) > 6000) return show('look');
    if (n && !done.interact) return show('interact');
    if (climb) { if (!done.jump) return show('jump'); if (!done.dash && S.story.check && S.umbra.PLATS && p.pos.y > 0 && Math.abs(p.pos.z - S.umbra.PLATS[3].z) < 2.2) return show('dash'); return; }
    if (fight && S.flags.canPaint && !done.paint && done.attack) return show('paint');
    if (fight) { if (!done.attack) return show('attack'); if (!done.dodge && S.actors.wolves.some(w => w.state === 'crouch')) return show('dodge'); if (!done.lock) return show('lock'); }
    if (!done.bow && (S.story.step === 'star' || (S.world.fallTree && S.flags.sawIce && !S.flags.bridge))) return show('bow');
  }
})(window.SH);
