/* TACTICS: turn-based party fights in the 3D world. When a foe spots her (or she walks close), everyone near stops and
   takes turns, fastest first. On her turn she walks inside a ring (her move), then uses one action and one bonus from
   the bar at the bottom. Nothing is rolled: each hero has a ROW of tokens (blade, spark, root, LUCKY, FLOP). A move whose
   type matches the front token BLOOMS (x1.5, its bloom extra, +1 glow); LUCKY always blooms; FLOP halves it and drops its
   extras (and is used up). The token then goes to the back. The bar shows what will happen before she chooses.
   Three glow unlock Nova. Statuses: burn (4 a turn), stun (skips a turn), guard (half harm), mark (+25%). Shoves push
   foes; into a wall or another body hurts both. Melee from behind +25%. Spark blooms leave fire on the ground.
   Foes (and allies in "party") move and act by themselves: walk in range of the best target, then use their best move.
   Brutes slap a FLOP into her row. Bosses shrug off stun.
   Game file:
     "tactics": true | { "radius": 14, "start": "alert" | "near", "move": 6, "party": ["Name"], "row": ["blade", ...] }
   Kit: tactics() -> { on, round, turn, phase, units: [{ name, hp, team, st }], row, glow, act, bon, mvLeft },
     tacticsStart(), tacticsUse(i), tacticsTarget(), tacticsEnd(), tacticsPreview(i) -> { outcome, dmg, ok }.
   Events: tacticsStart, tacticsTurn (c), tacticsMove (c, move, outcome), tacticsDone ('won' | 'lost'). */
GB.module('tactics', { needs: ['ui', 'character', 'render', 'level', 'health', 'enemies'], uses: ['nav', 'persona', 'particles', 'hero', 'sound', 'camera'] }, (gb) => {
  const T = THREE;
  const cfg0 = gb.config.tactics, C = Object.assign({ radius: 14, start: 'alert', move: 6, party: [], row: ['blade', 'spark', 'root', 'LUCKY', 'blade', 'root', 'spark'] }, typeof cfg0 === 'object' && cfg0 ? cfg0 : {});
  const TYPES = { blade: '#e8e2d0', spark: '#ffc040', root: '#6fd08a', LUCKY: '#ff9ad8', FLOP: '#8a5ab0' };
  const M = {
    strike: { n: 'Strike', k: 'a', t: 'blade', rng: 1.9, sh: 'one', dmg: 10, bl: { dmg: 16 }, g: 'fist' },
    shove: { n: 'Shove', k: 'a', t: 'root', rng: 1.9, sh: 'one', dmg: 3, push: 3, bl: { push: 5, st: ['mark', 2] }, g: 'no' },
    spark: { n: 'Spark', k: 'a', t: 'spark', rng: 9, sh: 'one', dmg: 7, st: ['burn', 2], bl: { surf: 'fire' }, g: 'beckon' },
    sweep: { n: 'Sweep', k: 'a', t: 'blade', rng: 0, sh: 'circle', rad: 2.6, dmg: 6, g: 'fist' },
    mend: { n: 'Mend', k: 'b', t: 'root', sh: 'self', heal: 18, g: 'sigh' },
    guard: { n: 'Guard', k: 'b', t: null, sh: 'self', st: ['guard', 1], g: 'fold' },
    nova: { n: 'Nova', sup: true, t: null, sh: 'circle', rng: 0, rad: 4, dmg: 18, st: ['stun', 1], g: 'fist' },
    claw: { n: 'Claw', k: 'a', rng: 1.9, sh: 'one', dmg: 8 },
    shot: { n: 'Shot', k: 'a', rng: 10, sh: 'one', dmg: 6 },
    smash: { n: 'Smash', k: 'a', rng: 0, sh: 'circle', rad: 2.4, dmg: 12, flop: 1 }
  };
  const HERO_MOVES = ['strike', 'shove', 'spark', 'sweep', 'mend', 'guard', 'nova'];
  const F = { on: false, units: [], order: [], ti: -1, round: 0, cur: null, phase: 'off', target: null, surfs: [], wait: 0, ring: null, mark: null, ui: null, saved: new Map(), log: [] };
  const H = (c) => gb.health.hp(c);
  const alive = (c) => c && !c.off && !H(c).dead;
  const pos = (c) => c.state.pos;
  const dist = (a, b) => Math.hypot(pos(a).x - pos(b).x, pos(a).z - pos(b).z);
  const say = (c, t) => { if (gb.character.say) gb.character.say(c, t, 1.2); };
  const puff = (k, c, n) => { if (gb.kit.emit) gb.kit.emit(k, pos(c).x, pos(c).y + 1, pos(c).z, n); };
  const sfx = (n, v) => { if (gb.sound && gb.sound.sfx) gb.sound.sfx(n, v || 0.7); };
  const U = (c) => c.tac;   // fight state on each body

  // ---- start and end
  function join(c, team) {
    const e = c.enemy && c.enemy.K, spd = c.player >= 0 ? 1.05 : e ? e.speed || 1 : 1;
    const moves = c.player >= 0 ? HERO_MOVES : e ? (e.attack === 'ranged' ? ['shot'] : e.attack === 'charge' ? ['smash', 'claw'] : ['claw']) : ['claw', 'shot'];
    const pow = c.player >= 0 ? 1 : Math.max(0.6, Math.min(1.5, ((e && e.damage) || 12) / 12));
    if (team === 1) { const st = H(c); if (st.max > 60) { const k = (60 + (st.max - 60) * 0.45) / st.max; st.max = Math.round(st.max * k); st.hp = Math.min(st.max, Math.round(st.hp * k)); } }
    c.tac = { pow, team, spd, mv: c.player >= 0 ? C.move : 4 + (spd - 1) * 3, moves, st: {}, row: c.player >= 0 ? C.row.slice() : null, glow: 0, act: 0, bon: 0, mvLeft: 0, at: null, go: null, boss: !!(c.enemy && c.enemy.boss) };
    F.units.push(c);
    if (c.player < 0) { F.saved.set(c, c.brain); c.brain = tbrain; }
  }
  function start(list) {
    if (F.on) return false;
    const h = gb.hero.hero; if (!h || !alive(h)) return false;
    const near = list || gb.enemies.ENEMIES.filter((e) => alive(e) && dist(e, h) < C.radius);
    if (!near.length) return false;
    F.on = true; F.units = []; F.round = 1; F.ti = -1; F.surfs = []; F.log = [];
    join(h, 0);
    for (const c of gb.character.ALL) if (c !== h && C.party.includes(c.name) && alive(c)) join(c, 0);
    for (const e of near) join(e, 1);
    for (const e of gb.enemies.ENEMIES) if (!e.tac && !F.saved.has(e)) { F.saved.set(e, e.brain); e.brain = idle; }   // the rest wait too
    F.order = F.units.slice().sort((a, b) => U(b).spd - U(a).spd || U(a).team - U(b).team);
    buildUI(); toast('Fight! Turns, fastest first.'); sfx('whistle', 0.8);
    gb.emit('tacticsStart'); next(); return true;
  }
  function end(result) {
    if (!F.on) return; F.on = false; F.phase = 'off';
    for (const [c, b] of F.saved) c.brain = b; F.saved.clear();
    for (const c of F.units) delete c.tac;
    F.units = []; F.order = []; F.cur = null; showRing(null); if (F.ui) F.ui.style.display = 'none';
    for (const s of F.surfs) gb.render.scene.remove(s.mesh); F.surfs = [];
    F.cool = 1.5; toast(result === 'won' ? 'Won the fight.' : 'The fight is lost.'); gb.emit('tacticsDone', result);
  }
  function over() {
    if (!F.units.some((c) => U(c).team === 0 && alive(c) && c.player >= 0)) return 'lost';
    if (!F.units.some((c) => U(c).team === 1 && alive(c))) return 'won';
    return '';
  }
  // ---- turns
  function next() {
    const o = over(); if (o) { end(o); return; }
    for (let n = 0; n <= F.order.length; n++) {
      F.ti++; if (F.ti >= F.order.length) { F.ti = 0; F.round++; for (let i = F.surfs.length - 1; i >= 0; i--) if (--F.surfs[i].turns <= 0) { gb.render.scene.remove(F.surfs[i].mesh); F.surfs.splice(i, 1); } }
      const c = F.order[F.ti]; if (alive(c)) { begin(c); return; }
    }
  }
  function begin(c) {
    const u = U(c); F.cur = c; F.wait = 0;
    if (u.st.burn) hurt(c, 4, null, 'burn');
    const sf = F.surfs.find((s) => Math.hypot(pos(c).x - s.x, pos(c).z - s.z) < s.r); if (sf) { addSt(c, 'burn', 2); hurt(c, 3, null, 'fire'); }
    if (!alive(c)) { F.phase = 'wait'; F.wait = 0.5; F.after = next; return; }
    gb.emit('tacticsTurn', c);
    if (u.st.stun) { say(c, 'Stunned'); F.phase = 'wait'; F.wait = 0.8; F.after = () => finish(c); return; }
    const foesUp = F.units.filter((o) => alive(o) && sideOf(o) !== sideOf(c)).length, mates = F.units.filter((o) => alive(o) && sideOf(o) === sideOf(c)).length;
    u.act = c.player >= 0 && foesUp >= 2 * mates ? 2 : 1; u.bon = 1; u.mvLeft = u.mv;   // outnumbered: two actions
    if (u.act === 2 && !u.told) { u.told = true; say(c, 'Outnumbered: two actions'); } u.at = { x: pos(c).x, z: pos(c).z };
    if (c.player >= 0) { F.phase = 'hero'; pickTarget(c); showRing(c); }
    else { F.phase = 'ai'; F.think = 0.4; planAI(c); showRing(null); }
    drawUI();
  }
  function finish(c) {
    const u = U(c); if (u) for (const k of Object.keys(u.st)) if (--u.st[k] <= 0) delete u.st[k];
    F.phase = 'wait'; F.wait = 0.25; F.after = next; showRing(null); drawUI();
  }

  // ---- what a move will do
  const sideOf = (c) => U(c).team;
  function outcome(c, m) { const u = U(c); if (!u.row || m.sup) return 'ok'; const f = u.row[0]; if (f === 'FLOP') return 'flop'; if (f === 'LUCKY' || (m.t && f === m.t)) return 'bloom'; return 'ok'; }
  function eff(m, out) { if (out === 'bloom' && m.bl) return Object.assign({}, m, m.bl); if (out === 'flop') return Object.assign({}, m, { st: null, push: 0, surf: null }); return m; }
  function behind(a, t) { const y = t.state.yaw || 0, fx = Math.sin(y), fz = Math.cos(y), dx = pos(a).x - pos(t).x, dz = pos(a).z - pos(t).z, d = Math.hypot(dx, dz) || 1; return (fx * dx + fz * dz) / d < -0.35; }
  function dmgOf(c, t, m, out) {
    const e = eff(m, out); let d = (e.dmg || 0) * ((U(c) && U(c).pow) || 1); if (!d) return 0;
    if (out === 'bloom' && !(m.bl && m.bl.dmg)) d *= 1.5; if (out === 'flop') d *= 0.5;
    if (U(t) && U(t).st.guard) d *= 0.5; if (U(t) && U(t).st.mark) d *= 1.25;
    if ((m.rng || 0) <= 2 && m.sh === 'one' && behind(c, t)) d *= 1.25;
    return Math.max(1, Math.round(d));
  }
  function targets(c, m, t) {
    if (m.sh === 'self') return [c];
    const foes = F.units.filter((o) => alive(o) && sideOf(o) !== sideOf(c));
    if (m.sh === 'circle') { const cx = pos(c).x, cz = pos(c).z; return foes.filter((o) => Math.hypot(pos(o).x - cx, pos(o).z - cz) < m.rad + 0.4); }
    if (!t || !alive(t) || sideOf(t) === sideOf(c)) return [];
    return dist(c, t) <= (m.rng || 0) + 0.6 ? [t] : [];
  }
  function usable(c, m) {
    const u = U(c); if (!u) return 'not now';
    if (m.sup) return u.glow >= 3 ? (u.act > 0 ? '' : 'no action left') : 'needs 3 glow';
    if (m.k === 'a' && u.act < 1) return 'no action left'; if (m.k === 'b' && u.bon < 1) return 'no bonus left';
    if (m.sh === 'one' && !targets(c, m, F.target).length) return 'out of reach';
    if (m.sh === 'circle' && !targets(c, m).length) return 'nobody near';
    return '';
  }
  function preview(c, m) { const out = outcome(c, m), tg = targets(c, m, F.target); return { outcome: out, dmg: tg.length ? dmgOf(c, tg[0], m, out) : (m.heal ? Math.round(m.heal * (out === 'bloom' ? 1.5 : out === 'flop' ? 0.5 : 1)) : 0), ok: usable(c, m) }; }

  // ---- doing it
  function hurt(t, n, from, why) {
    const st = H(t); st.inv = 0;
    gb.health.damage(t, n, from && from.player >= 0 ? from : from || null);
    say(t, '-' + n + (why ? ' ' + why : ''));
  }
  function addSt(t, k, n) { const u = U(t); if (!u || !alive(t)) return; if (u.boss && k === 'stun') { say(t, 'Shrugs it off'); return; } u.st[k] = Math.max(u.st[k] || 0, n); }
  function shove(t, from, d) {
    const u = U(t); if (!u || u.boss) return;
    const dx = pos(t).x - pos(from).x, dz = pos(t).z - pos(from).z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
    for (let s = 0; s < d; s += 0.5) {
      const nx = pos(t).x + ux * 0.5, nz = pos(t).z + uz * 0.5;
      const g = gb.level.groundAt(nx, nz, pos(t).y + 1, 0.3);
      if (g.y > pos(t).y + 0.6) { hurt(t, 3, from, 'wall'); return; }
      const o = F.units.find((q) => q !== t && alive(q) && Math.hypot(pos(q).x - nx, pos(q).z - nz) < 0.7);
      if (o) { hurt(t, 4, from, 'bump'); hurt(o, 4, from, 'bump'); return; }
      pos(t).x = nx; pos(t).z = nz;
    }
  }
  function exec(c, m) {
    const u = U(c), out = outcome(c, m), e = eff(m, out), tg = targets(c, m, F.target);
    if (m.sup) { u.glow = 0; u.act--; } else if (m.k === 'a') u.act--; else u.bon--;
    if (u.row && !m.sup) { const f = u.row.shift(); if (f !== 'FLOP') u.row.push(f); if (out === 'bloom') u.glow = Math.min(3, u.glow + 1); }
    if (tg[0] && tg[0] !== c) c.state.yaw = Math.atan2(pos(tg[0]).x - pos(c).x, pos(tg[0]).z - pos(c).z);
    if (m.g && gb.kit.gesture) gb.kit.gesture(c, m.g);
    say(c, m.n + (out === 'bloom' ? ' - bloom!' : out === 'flop' ? ' - flop' : ''));
    if (out === 'bloom') { puff('sparkle', c, 16); sfx('ring', 0.8); } else if (out === 'flop') sfx('thunk', 0.5); else sfx('click', 0.6);
    for (const t of tg) {
      if (e.heal && sideOf(t) === sideOf(c)) { const n = Math.round(e.heal * (out === 'bloom' ? 1.5 : out === 'flop' ? 0.5 : 1)); gb.health.heal(t, n); say(t, '+' + n); puff('heal', t, 12); continue; }
      if (e.st && sideOf(t) === sideOf(c)) { addSt(t, e.st[0], e.st[1]); continue; }
      const n = dmgOf(c, t, m, out); if (n) { hurt(t, n, c); puff('spark', t, 10); }
      if (e.st && alive(t)) addSt(t, e.st[0], e.st[1]);
      if (e.push && alive(t)) shove(t, c, e.push);
      if (m.flop && U(t) && U(t).row) { U(t).row.splice(1, 0, 'FLOP'); say(t, 'A flop in the row'); }
      if (e.surf === 'fire') surf(pos(t).x, pos(t).z, 1.6);
    }
    F.log.push({ who: c.name, move: m.n, out }); if (F.log.length > 30) F.log.shift();
    gb.emit('tacticsMove', c, m.n, out);
    drawUI();
    const o = over(); if (o) { F.phase = 'wait'; F.wait = 0.8; F.after = () => end(o); return out; }
    return out;
  }
  function surf(x, z, r) {
    const y = gb.level.base ? gb.level.base(x, z) : 0, mesh = new T.Mesh(new T.CircleGeometry(r, 20), new T.MeshBasicMaterial({ color: 0xff7a20, transparent: true, opacity: 0.45, depthWrite: false }));
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, y + 0.03, z); mesh.userData.noBatch = true; gb.render.scene.add(mesh);
    F.surfs.push({ x, z, r, turns: 3, mesh });
  }

  // ---- foes and allies think
  function tbrain(c) { const I = c.intent; I.world = true; I.wx = I.wz = 0; I.jump = I.sprint = false; const u = U(c); if (u && u.go && F.cur === c) { const d = gb.nav ? gb.nav.steer(c, u.go.x, u.go.z, 0.8) : 0; if (!gb.nav) { const dx = u.go.x - pos(c).x, dz = u.go.z - pos(c).z, l = Math.hypot(dx, dz); if (l > 0.3) { I.wx = dx / l; I.wz = dz / l; } } u.goD = d; } }
  function idle(c) { const I = c.intent; I.world = true; I.wx = I.wz = 0; I.jump = I.sprint = false; }
  function planAI(c) {
    const u = U(c), foes = F.units.filter((o) => alive(o) && sideOf(o) !== sideOf(c)); if (!foes.length) return;
    let best = null, bv = -1;
    for (const id of u.moves) { const m = M[id]; for (const t of foes) { const d = dist(c, t), reach = m.sh === 'circle' ? m.rad : m.rng; if (d - reach > u.mv) continue; const v = (m.dmg || 0) / (1 + 0.02 * H(t).hp) + (d <= reach ? 0.5 : 0); if (v > bv) { bv = v; best = { id, t }; } } }
    if (!best) { const t = foes.sort((a, b) => dist(c, a) - dist(c, b))[0]; best = { id: null, t }; }
    const t = best.t, m = best.id ? M[best.id] : null, want = m ? Math.max(0.9, (m.sh === 'circle' ? m.rad : m.rng) * 0.8) : 1.2;
    const dx = pos(c).x - pos(t).x, dz = pos(c).z - pos(t).z, l = Math.hypot(dx, dz) || 1, go = Math.max(0, l - want), step = Math.min(go, u.mv);
    u.go = { x: pos(c).x - dx / l * step, z: pos(c).z - dz / l * step }; u.plan = best; u.walkT = 0;
  }
  function aiStep(c, dt) {
    const u = U(c); u.walkT += dt;
    const arrived = Math.hypot(pos(c).x - u.go.x, pos(c).z - u.go.z) < 0.35 || u.walkT > 3.5;
    if (!arrived) return;
    u.go = null;
    const p = u.plan; F.target = p && p.t;
    if (p && p.id && !usable(c, M[p.id])) exec(c, M[p.id]);
    if (F.on) { F.phase = 'wait'; F.wait = 0.9; F.after = () => finish(c); }
  }

  // ---- her side: the ring, the target, the bar
  function pickTarget(c, step) {
    const foes = F.units.filter((o) => alive(o) && sideOf(o) !== sideOf(c)).sort((a, b) => dist(c, a) - dist(c, b));
    if (!foes.length) { F.target = null; return; }
    const i = step ? (foes.indexOf(F.target) + 1) % foes.length : 0; F.target = foes[i];
  }
  function showRing(c) {
    if (!F.ring) {
      F.ring = new T.Mesh(new T.RingGeometry(0.96, 1, 48), new T.MeshBasicMaterial({ color: 0x8fd0ff, transparent: true, opacity: 0.7, depthWrite: false, side: T.DoubleSide })); F.ring.rotation.x = -Math.PI / 2; F.ring.userData.noBatch = true; gb.render.scene.add(F.ring);
      F.mark = new T.Mesh(new T.RingGeometry(0.55, 0.7, 24), new T.MeshBasicMaterial({ color: 0xff6040, transparent: true, opacity: 0.85, depthWrite: false, side: T.DoubleSide })); F.mark.rotation.x = -Math.PI / 2; F.mark.userData.noBatch = true; gb.render.scene.add(F.mark);
    }
    F.ring.visible = !!c; F.mark.visible = !!c;
    if (c) { const u = U(c); F.ring.position.set(u.at.x, pos(c).y + 0.05, u.at.z); F.ring.scale.setScalar(u.mv); }
  }
  const toast = (t) => gb.ui && gb.ui.toast(t);
  function buildUI() {
    if (F.ui) { F.ui.style.display = ''; return; }
    const el = document.createElement('div'); el.id = 'gb-tactics';
    el.style.cssText = 'position:fixed;left:50%;bottom:max(10px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:40;width:max-content;max-width:min(58vw,600px);background:rgba(20,22,30,.82);color:#eef;border-radius:12px;padding:5px 7px;font:600 12px system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.35)';
    el.innerHTML = '<div class="tc-head" style="display:flex;gap:8px;align-items:center;justify-content:space-between;margin-bottom:4px;white-space:nowrap"></div><div class="tc-row" style="display:flex;gap:3px;margin-bottom:4px;overflow-x:auto"></div><div class="tc-btns" style="display:flex;gap:4px;overflow-x:auto;-webkit-overflow-scrolling:touch"></div>';
    document.body.appendChild(el); F.ui = el;
    el.addEventListener('pointerdown', (ev) => ev.stopPropagation());
  }
  function btn(text, sub, on, dis, col) {
    const b = document.createElement('button'); b.type = 'button';
    b.style.cssText = 'flex:0 0 auto;min-height:42px;min-width:54px;padding:3px 7px;border-radius:9px;border:0;font:700 12px system-ui,sans-serif;line-height:1.1;background:' + (dis ? '#3a3d48' : col || '#4a6fd0') + ';color:' + (dis ? '#9a9fb0' : '#fff');
    b.textContent = text; if (sub) { const s = document.createElement('div'); s.style.cssText = 'font:500 10px system-ui,sans-serif;opacity:.85'; s.textContent = sub; b.appendChild(s); }
    if (!dis) b.addEventListener('click', on); else b.disabled = true; return b;
  }
  function drawUI() {
    if (!F.ui) return; const c = F.cur, mine = F.phase === 'hero' && c, h = gb.hero.hero, u = h && U(h);
    const head = F.ui.querySelector('.tc-head'), row = F.ui.querySelector('.tc-row'), bt = F.ui.querySelector('.tc-btns');
    head.textContent = ''; row.textContent = ''; bt.textContent = '';
    const who = document.createElement('span'); who.textContent = 'Round ' + F.round + ' · ' + (mine ? 'Your turn: move, then act' : c ? c.name + '’s turn' : '...'); head.appendChild(who);
    const glow = document.createElement('span'); glow.textContent = u ? 'Glow ' + '◆'.repeat(u.glow) + '◇'.repeat(3 - u.glow) : ''; glow.style.color = '#ffd060'; head.appendChild(glow);
    if (u && u.row) u.row.forEach((k, i) => { const s = document.createElement('span'); s.textContent = k === 'LUCKY' ? 'lucky' : k === 'FLOP' ? 'flop' : k; s.style.cssText = 'flex:0 0 auto;padding:1px 6px;border-radius:7px;font-size:11px;color:#14161c;background:' + TYPES[k] + (i === 0 ? ';outline:2px solid #fff' : ';opacity:.7'); row.appendChild(s); });
    if (!mine) return;
    bt.appendChild(btn('End turn', '', () => endHero(), false, '#30343e'));
    U(c).moves.forEach((id, i) => { const m = M[id]; if (m.sup && U(c).glow < 3) return; const p = preview(c, m); bt.appendChild(btn(m.n, p.ok ? p.ok : (p.outcome === 'bloom' ? 'BLOOM ' : p.outcome === 'flop' ? 'flop ' : '') + (m.heal ? '+' : '') + (p.dmg || (m.st ? m.st[0] : '')), () => use(i), !!p.ok, m.t ? { blade: '#5a6478', spark: '#b07a10', root: '#2f8a52' }[m.t] : '#7a4ab0')); });
    bt.appendChild(btn('Target', F.target ? F.target.name : '-', () => { pickTarget(c, true); drawUI(); }, false, '#8a3a30'));
  }
  function use(i) { const c = F.cur; if (!F.on || F.phase !== 'hero' || !c) return null; const m = M[U(c).moves[i]]; if (!m || usable(c, m)) return null; const out = exec(c, m); if (F.on && F.phase === 'hero' && U(c).act < 1 && U(c).bon < 1) endHero(); return out; }
  function endHero() { if (F.phase === 'hero' && F.cur) finish(F.cur); }

  // ---- each frame
  gb.on('enemyAlert', (e) => { if (cfg0 && C.start === 'alert' && !F.on) start(); });
  gb.phase('think', () => {   // her own attacks wait for the bar during a fight; outside her turn she stands still
    if (!F.on) return; const h = gb.hero.hero; if (!h) return; const I = h.intent;
    I.kick = I.roll = I.flop = I.jump = false; I.emote = false;
    if (!(F.phase === 'hero' && F.cur === h)) { I.mx = I.my = 0; I.wx = I.wz = null; I.world = false; }
  });
  gb.phase('react', (dt) => {
    if (!F.on) {
      const h = gb.hero.hero; if (!cfg0 || !h || !alive(h)) return;
      if ((F.cool = (F.cool || 0) - dt) > 0) return;
      // a foe already chasing her (it saw her before, or during the last fight) starts a fight too, not only a fresh alert
      if (gb.enemies.ENEMIES.some((e) => alive(e) && dist(e, h) < (C.start === 'near' ? 6 : C.radius) && (C.start === 'near' || /alert|chase/.test(e.enemy.mode)))) start();
      return;
    }
    const c = F.cur;
    if (F.phase === 'hero' && c) {   // keep her inside the ring
      const u = U(c), p = pos(c), dx = p.x - u.at.x, dz = p.z - u.at.z, d = Math.hypot(dx, dz);
      if (d > u.mv) { p.x = u.at.x + dx / d * u.mv; p.z = u.at.z + dz / d * u.mv; c.state.vel.x *= 0.2; c.state.vel.z *= 0.2; }
      u.mvLeft = Math.max(0, u.mv - d);
      if (F.target && !alive(F.target)) { pickTarget(c); drawUI(); }
      if ((F.uiT = (F.uiT || 0) + dt) > 0.25) { F.uiT = 0; drawUI(); }
    } else if (F.phase === 'ai' && c) { if ((F.think -= dt) <= 0) aiStep(c, dt); }
    else if (F.phase === 'wait') { if ((F.wait -= dt) <= 0) { F.phase = 'busy'; const f = F.after; F.after = null; if (f) f(); } }
    if (F.mark && F.target && alive(F.target)) F.mark.position.set(pos(F.target).x, pos(F.target).y + 0.05, pos(F.target).z);
  });
  gb.on('died', (c) => { if (F.on && c.player >= 0 && c === gb.hero.hero) end('lost'); });

  const U0 = (c) => ({ name: c.name, hp: Math.round(H(c).hp), team: U(c).team, st: Object.assign({}, U(c).st), alive: alive(c) });
  return { F, M, start, end, kit: {
    tactics: () => { const h = gb.hero.hero, u = h && U(h); return { on: F.on, round: F.round, turn: F.cur ? F.cur.name : null, phase: F.phase, target: F.target ? F.target.name : null, units: F.units.map(U0), row: u && u.row ? u.row.slice() : [], glow: u ? u.glow : 0, act: u ? u.act : 0, bon: u ? u.bon : 0, mvLeft: u ? +u.mvLeft.toFixed(2) : 0, log: F.log.slice(-8) }; },
    tacticsStart: () => start(), tacticsUse: (i) => use(i), tacticsEnd: () => endHero(), tacticsTarget: () => { if (F.cur) pickTarget(F.cur, true); drawUI(); return F.target && F.target.name; },
    tacticsPreview: (i) => { const c = F.cur; if (!c || !U(c)) return null; return preview(c, M[U(c).moves[i]]); }, tacticsMoves: () => HERO_MOVES.slice()
  } };
});
