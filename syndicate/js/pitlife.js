// Guttercrown — the pit is alive: once in a while something happens to both of you (the sluice opens, a beast gets loose,
// the torches go out), and the stands answer what you do: they chant your name when you are giving them a show, boo you
// when you hang back, and jump at the big blows
(function () {
  'use strict';
  const G = window.G, T = window.THREE, F = G.fight;
  const rand = (a, b) => a + Math.random() * (b - a), S = () => F.edgeApi.S, RAD = () => G.world.AR * S();
  const arena = () => G.world.get('arena'), sc = () => arena().scene;
  const fade = (b, k) => { k = Math.max(0, Math.min(1, k)); b.m.g.traverse(o => { if (o.material) { o.material.transparent = true; o.material.opacity = k; o.material.depthWrite = k > 0.95; } }); };
  const inPit = (x, y) => { const A = RAD() - 52; return Math.abs(x) <= A && Math.abs(y) <= A && Math.abs(x) + Math.abs(y) <= (RAD() - 40) * 1.3; };       /* the boar is longer than a fighter: it stops a body's length short of the fence */
  let opp = null, crowdOk = false, bottleOk = false, clock = 0, ev = null, evAt = 0, evDone = true, lastAtk = 0, stale = 0, hotT = 0, chantT = 0, booT = 0, foeChanted = false, tally = null, lanterns = null;

  // ------------------------------------------------------------ the stands
  const standsSay = (str, col, n) => { const a = arena(), sp = a.crowdSpots || []; if (!sp.length) return; for (let i = 0; i < (n || 2); i++) { const p = sp[Math.floor(Math.random() * sp.length)]; G.gfx.floatText(p[0], p[1] + 1.7, p[2], str, col || '#ffd36b', true); } };
  const kick = v => { const a = arena(); if (a.crowdKick) a.crowdKick(v); };
  function chant(name, col, foe) { for (let i = 0; i < 3; i++) setTimeout(() => { if (!F.active || F.paused || !F.inFight()) return; kick(0.8); G.sfx('stomp'); standsSay(name + '!', col, 2); }, i * 420);
    if (foe) F.edgeApi.text(F.P, 'THEY WANT YOU DEAD', '#ff8a6a', false); }
  function boo() { const a = arena(); if (a.crowdBoo) a.crowdBoo(1); standsSay('BOOO', '#a8a29a', 3); if (F.addHype) F.addHype(-12); tally.boos++;
    if (tally.boos === 1) F.edgeApi.text(F.P, 'THE CROWD IS BORED', '#c8c0b0', false);
    if (bottleOk && Math.random() < 0.5 && F.hazard) F.hazard('bottle', F.P); }
  const shortName = e => String((e && e.name) || '').split(/[\s,]/)[0].toUpperCase();

  F.onFire = (e, ab, a) => { if (e && e.isPlayer) lastAtk = clock; if (beast && beast.hp > 0 && beast.st !== 'gone' && e && ab) hitBeast(e, ab, a == null ? e.aim : a); };
  F.onText = (e, s) => { if (/CRIT|SHATTER|SEVER|BREAK|PARRIED|PERFECT DODGE|WALL|RIPOSTE|BLOCK!|WARD!|FLARE!/.test(String(s))) kick(0.6); };
  if (G.hitSound) { const hs0 = G.hitSound; G.hitSound = function (att, tgt, ab, crit) { if (F.active && (crit || (ab && ab.heavy))) kick(0.9); return hs0.apply(this, arguments); }; }

  function crowd(dt) {
    const P = F.P, E = F.E; if (!P || !E || !crowdOk || G.garden && G.garden.run) return;
    const d = Math.hypot(P.x - E.x, P.y - E.y), ER = 16;
    if (clock - lastAtk > 6 && d > ER * 6 && P.state !== 'ko') stale += dt; else stale = Math.max(0, stale - dt * 2);
    booT -= dt; chantT -= dt;
    if (stale > 3 && booT <= 0) { boo(); booT = 14; stale = 0; }
    const hy = F.hypeNow || 0; hotT = hy >= 0.75 ? hotT + dt : 0;
    if (hotT > 3 && chantT <= 0) { chant(shortName(P), '#ffd36b'); chantT = 25; hotT = 0; tally.chants++; }
    if (!foeChanted && clock > 10 && E.hp / E.maxHp - P.hp / P.maxHp > 0.45 && chantT <= 0) { foeChanted = true; chantT = 12; chant(shortName(E), '#ff6a5a', true); }
  }

  // ------------------------------------------------------------ the sluice: water to the shins for a while
  let waterTex = null;
  function waterMap() { if (waterTex) return waterTex; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#3a6670'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 70; i++) { const y = Math.random() * 256, x0 = Math.random() * 256, w = 20 + Math.random() * 60; x.strokeStyle = 'rgba(200,236,240,' + (0.12 + Math.random() * 0.25) + ')'; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); x.moveTo(x0, y); x.bezierCurveTo(x0 + w * 0.3, y - 4, x0 + w * 0.6, y + 4, x0 + w, y); x.stroke(); }
    waterTex = new T.CanvasTexture(c); waterTex.wrapS = waterTex.wrapT = T.RepeatWrapping; waterTex.repeat.set(3, 3); if (T.SRGBColorSpace) waterTex.colorSpace = T.SRGBColorSpace; return waterTex; }
  function pitShape() { const AR = G.world.AR, sh = new T.Shape(), V = [[AR, -AR / 2], [AR, AR / 2], [AR / 2, AR], [-AR / 2, AR], [-AR, AR / 2], [-AR, -AR / 2], [-AR / 2, -AR], [AR / 2, -AR]]; V.forEach((v, i) => sh[i ? 'lineTo' : 'moveTo'](v[0] * 1.02, -v[1] * 1.02)); return new T.ShapeGeometry(sh); }
  function flood() { const g = new T.Mesh(pitShape(), new T.MeshPhongMaterial({ color: 0x9fd0da, map: waterMap(), emissive: 0x0c2026, shininess: 110, specular: 0xbfe0e6, transparent: true, opacity: 0, depthWrite: false })); let ripT = 0;
    g.rotation.x = -Math.PI / 2; g.position.y = 0.01; g.renderOrder = 2; sc().add(g); G.sfx('vent'); G.sfx('boom');
    return { k: 'flood', g, t: 0, T: 17, step(dt) { const t = this.t, lv = t < 3 ? t / 3 : t > this.T - 3 ? Math.max(0, (this.T - t) / 3) : 1; g.position.y = 0.01 + lv * 0.2; g.material.opacity = lv * 0.7; g.material.map.offset.x += dt * 0.03; g.material.map.offset.y += dt * 0.017; ripT -= dt;
      [F.P, F.E].forEach(e => { if (!e) return; e.wade = e.z > 10 ? 0 : lv * 0.3; if (lv > 0.4 && e.moving && ripT <= 0) F.edgeApi.fx({ k: 'ring', x: e.x, y: e.y, r: 34, col: '#cfeef2', t: 0, life: 0.6 }); if (lv > 0.4 && e.moving && Math.random() < 0.5) G.gfx.emit(e.x / S() + rand(-0.3, 0.3), 0.25, e.y / S() + rand(-0.3, 0.3), rand(-0.6, 0.6), rand(1, 2.2), rand(-0.6, 0.6), 0.45, '#a8c8cc', 1); });
      if (ripT <= 0) ripT = 0.28; if (Math.random() < lv * 0.25) { const a = rand(0, 6.28), r = rand(0, RAD() * 0.8); G.gfx.emit(Math.cos(a) * r / S(), 0.25, Math.sin(a) * r / S(), 0, rand(0.3, 0.8), 0, 0.5, '#6a8e92', 0); } },
      end() { [F.P, F.E].forEach(e => { if (e) e.wade = 0; }); if (g.parent) g.parent.remove(g); g.geometry.dispose(); g.material.dispose(); } };       // the texture is kept for next time
  }

  // ------------------------------------------------------------ a beast let loose: it charges whoever is nearest, and it can be put down
  let beast = null;
  function boarMesh() { const g = new T.Group(), M = c => new T.MeshLambertMaterial({ color: c, flatShading: true }), hide = M(0x5a3e2a), dark = M(0x2a1c12), tusk = M(0xeee2c4), snout = M(0x8a5a4a), eye = new T.MeshBasicMaterial({ color: 0xff4020 }), box = (w, h, d, m, X, Y, Z) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(X, Y, Z); q.castShadow = true; g.add(q); return q; };
    box(0.62, 0.56, 1.15, hide, 0, 0.72, 0); box(0.66, 0.5, 0.5, hide, 0, 0.8, 0.3); for (let i = 0; i < 6; i++) box(0.12, 0.2 - i * 0.02, 0.16, dark, 0, 1.08 - i * 0.012, 0.42 - i * 0.18).rotation.x = -0.3;       // a ridge of bristle down the back
    box(0.44, 0.42, 0.42, hide, 0, 0.74, 0.72); box(0.28, 0.22, 0.22, snout, 0, 0.64, 0.98); [-0.13, 0.13].forEach(x => { box(0.06, 0.06, 0.02, eye, x, 0.86, 0.93); box(0.1, 0.14, 0.06, dark, x * 1.5, 1.0, 0.62).rotation.z = x * 3; }); box(0.08, 0.3, 0.06, dark, 0, 0.78, -0.62).rotation.x = 0.7;
    [-0.15, 0.15].forEach(x => { const t = box(0.05, 0.22, 0.05, tusk, x, 0.66, 1.02); t.rotation.x = -0.6; });
    const legs = [[-0.2, 0.38], [0.2, 0.38], [-0.2, -0.38], [0.2, -0.38]].map(q => box(0.14, 0.48, 0.14, dark, q[0], 0.24, q[1]));
    return { g, legs }; }
  function loose() { const m = boarMesh(), R = RAD(), x = -R * 0.72, y = -R * 0.72; m.g.position.set(x / S(), 0, y / S()); sc().add(m.g); G.sfx('clang'); G.sfx('wall');
    beast = { m, x, y, hp: 40 + (opp && opp.level || 1) * 8, maxHp: 0, st: 'enter', t: 0, charges: 0, ux: 0, uy: 0, hit: new Set(), flash: 0, gone: 0 }; beast.maxHp = beast.hp;
    return { k: 'beast', t: 0, T: 30, step(dt) { stepBeast(dt); if (!beast) this.t = this.T; }, end() { if (beast) { const g = beast.m.g; if (g.parent) g.parent.remove(g); drop(g); beast = null; } } }; }
  // the beast's materials are its own, and go with it
  const drop = g => g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  function hitBeast(e, ab, aim) { const b = beast, dx = b.x - e.x, dy = b.y - e.y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), da = Math.abs(Math.atan2(Math.sin(a - aim), Math.cos(a - aim)));
    let dmg = 0; if (ab.type === 'melee') { if (d < (ab.range || 60) + 34 && da < (ab.arc || 90) * Math.PI / 360 + 0.35) dmg = ab.heavy ? 14 : 6; } else if ((ab.type === 'proj' || ab.type === 'line') && d < 420 && da < 0.22 && (!e.foe || Math.hypot(e.foe.x - e.x, e.foe.y - e.y) > d - 20)) dmg = ab.heavy ? 10 : 5;       // a bolt that would hit the foe first does not reach it
    if (!dmg) return; if (b.st === 'dazed') dmg *= 2; b.hp -= dmg; b.flash = 0.12; F.edgeApi.spark(b.x, b.y, 10, '#ff5a3a', 10, 140); F.edgeApi.text(b, String(dmg), '#ffb070', false); G.sfx('hit');
    if (b.hp <= 0) { b.hp = 0; b.st = 'dead'; b.t = 0; b.by = e; F.edgeApi.text(b, e.isPlayer ? 'BEAST DOWN' : 'THEY PUT IT DOWN', '#ffd36b', true); kick(1.4); G.sfx('bigcrit'); if (e.isPlayer) { tally.beast = 1; if (F.addHype) F.addHype(20); } for (let i = 0; i < 3; i++) G.gfx.splat(b.x / S() + rand(-0.3, 0.3), b.y / S() + rand(-0.3, 0.3), rand(0.4, 0.7)); } }
  function stepBeast(dt) { const b = beast; if (!b) return; b.t += dt; b.flash = Math.max(0, b.flash - dt); const P = F.P, E = F.E; let moving = false, sp = 0;
    const face = (ux, uy) => { b.m.g.rotation.y = Math.atan2(ux, uy); };
    if (b.st === 'enter') { const d = Math.hypot(b.x, b.y), u = Math.min(1, dt * 150 / Math.max(1, d)); b.x -= b.x * u; b.y -= b.y * u; face(-b.x, -b.y); moving = true; sp = 1; if (b.t > 1.4) { b.st = 'pick'; b.t = 0; F.edgeApi.text(b, 'IT IS LOOSE', '#ff8a6a', true); } }
    else if (b.st === 'pick') { const tg = [P, E].filter(e => e && e.hp > 0 && e.state !== 'ko').sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y))[b.charges % 3 === 2 ? 1 : 0] || P;
      if (b.charges >= 5) { b.st = 'leave'; b.t = 0; } else { const dx = tg.x - b.x, dy = tg.y - b.y, d = Math.hypot(dx, dy) || 1; b.ux = dx / d; b.uy = dy / d; b.len = d + 150; face(b.ux, b.uy); b.st = 'aim'; b.t = 0; b.hit = new Set(); G.sfx('vent');
        F.edgeApi.fx({ k: 'trail', x1: b.x, y1: b.y, x2: b.x + b.ux * b.len, y2: b.y + b.uy * b.len, col: '#ff5a3a', t: 0, life: 0.95 }); } }
    else if (b.st === 'aim') { b.m.g.position.y = Math.abs(Math.sin(b.t * 30)) * 0.03; if (b.t > 0.9) { b.st = 'charge'; b.t = 0; b.run = 0; G.sfx('heavyswing'); } }
    else if (b.st === 'charge' && b.gored) { b.gored = 0; b.st = 'dazed'; b.t = 1.0; b.charges++; G.sfx('wall'); }       /* it hits a body and stops there, not on through it */
    else if (b.st === 'charge') { const v = 9 * S() * dt, nx = b.x + b.ux * v, ny = b.y + b.uy * v; moving = true; sp = 2.4; b.run += v;
      if (!inPit(nx, ny)) { b.st = 'dazed'; b.t = 0; b.charges++; G.sfx('wall'); F.edgeApi.text(b, 'DAZED', '#ffe9a0', true); F.edgeApi.fx({ k: 'dust', x: b.x, y: b.y, r: 90, t: 0, life: 0.5 }); kick(0.5); }
      else { b.x = nx; b.y = ny; if (b.run > b.len) { b.st = 'pick'; b.t = 0; b.charges++; }
        [P, E].forEach(e => { if (!e || e.hp <= 0 || e.state === 'ko' || b.hit.has(e) || e.z > 20 || Math.hypot(e.x - b.x, e.y - b.y) > 38) return; b.hit.add(e);
          if (e.iframe > 0 || e.state === 'dodge') { F.edgeApi.text(e, 'DODGED', '#9fd0ff', false); if (e.isPlayer) kick(0.6); return; }
          b.gored = 1; const g = e.guard > 0, dmg = Math.max(1, Math.round(e.maxHp * (g ? 0.025 : 0.07))); e.hp = Math.max(1, e.hp - dmg); e.flash = 0.12; e.hurt = 0.4; e.kx = b.ux * 260; e.ky = b.uy * 260; e.kBy = null;
          if (!g) F.edgeApi.knockdown(e, 0.7); F.edgeApi.text(e, (g ? 'BRACED ' : 'GORED ') + dmg, g ? '#cfd8e0' : '#ff5a3a', true); G.sfx('hit'); if (G.state.gore !== false && !g) G.gfx.blood(e.x / S(), 1.0, e.y / S(), 14, 3); kick(e.isPlayer ? 0.5 : 1); if (G.rumble && e.isPlayer) G.rumble(200, 0.7); }); } }
    else if (b.st === 'dazed') { b.m.g.rotation.z = Math.sin(b.t * 18) * 0.12 * Math.max(0, 1 - b.t / 1.8); if (b.t > 1.8) { b.m.g.rotation.z = 0; b.st = 'pick'; b.t = 0; } }
    else if (b.st === 'leave') { const gx = -(RAD() - 60) * 0.62, gy = -(RAD() - 60) * 0.62, dx = gx - b.x, dy = gy - b.y, d = Math.hypot(dx, dy); face(dx, dy); moving = true; sp = 1.4; if (d < 20) { b.st = 'gone'; b.t = 0; G.sfx('vent'); F.edgeApi.fx({ k: 'dust', x: b.x, y: b.y, r: 110, t: 0, life: 0.6 }); } b.x += dx / d * 170 * dt; b.y += dy / d * 170 * dt; }
    else if (b.st === 'gone') { fade(b, 1 - b.t / 0.5); if (b.t > 0.5) { if (b.m.g.parent) b.m.g.parent.remove(b.m.g); drop(b.m.g); beast = null; return; } }       /* the handlers' smoke: it fades off the sand instead of walking into the fence */
    else if (b.st === 'dead') { b.m.g.rotation.z = Math.min(1.5, b.t * 4); if (b.t > 2.5) fade(b, 1 - (b.t - 2.5) / 1.5); if (b.t > 4) { if (b.m.g.parent) b.m.g.parent.remove(b.m.g); drop(b.m.g); beast = null; return; } }
    b.m.g.position.x = b.x / S(); b.m.g.position.z = b.y / S();
    b.m.legs.forEach((l, i) => { l.rotation.x = moving ? Math.sin(b.t * 14 * sp + (i % 2 ? 0 : Math.PI) + (i > 1 ? Math.PI : 0)) * 0.6 : 0; });
    if (b.flash > 0 !== !!b.lit) { b.lit = b.flash > 0; b.m.g.children.forEach(c => { if (c.material && c.material.emissive) c.material.emissive.setHex(b.lit ? 0x661010 : 0x000000); }); }
    if (moving && Math.random() < 0.3) G.gfx.emit(b.x / S(), 0.1, b.y / S(), rand(-0.4, 0.4), rand(0.2, 0.6), rand(-0.4, 0.4), 0.5, '#8a7050', 0); }

  // ------------------------------------------------------------ the torches go out: fight by the brands the stands hold up
  function dark() { const a = arena(), s = a.scene, base = [];
    if (!lanterns) { lanterns = [new T.PointLight(0xffb070, 0, 7, 1.6), new T.PointLight(0xffb070, 0, 7, 1.6)]; lanterns.forEach(l => { l.userData.lantern = 1; s.add(l); }); }
    s.traverse(o => { if (!o.isLight || o === a.flash || o.userData.lantern || o.userData.pool) return; let p = o.parent, fighter = false; while (p) { if (F.P && F.P.vis && p === F.P.vis.g || F.E && F.E.vis && p === F.E.vis.g) fighter = true; p = p.parent; } if (!fighter) base.push([o, o.intensity]); });
    G.sfx('vent'); kick(0.3);
    return { k: 'dark', t: 0, T: 11, step() { const t = this.t, k = t < 0.8 ? 1 - t / 0.8 * 0.9 : t > this.T - 0.5 ? 0.1 + (t - (this.T - 0.5)) / 0.5 * 0.9 : 0.1; base.forEach(q => q[0].intensity = q[1] * k); G.gfx.fireDim = k;
      [F.P, F.E].forEach((e, i) => { const l = lanterns[i]; if (!e || !l) return; l.position.set(e.x / S(), 2.2, e.y / S()); l.intensity = (1 - k) * 7; });
      if (t > this.T - 0.5 && !this.lit) { this.lit = 1; G.sfx('fire'); G.sfx('boom'); kick(1.2); } },
      end() { base.forEach(q => q[0].intensity = q[1]); lanterns.forEach(l => l.intensity = 0); G.gfx.fireDim = 1; } }; }

  const EVENTS = [['flood', 'The Sluice Opens', 'Water in the pit: everyone wades'], ['beast', 'Something Is Loose', 'The handlers opened the wrong gate'], ['dark', 'The Torches Go Out', 'Fight by the brands in the stands']];
  function startEvent() { const pick = EVENTS[Math.floor(Math.random() * EVENTS.length)]; ev = pick[0] === 'flood' ? flood() : pick[0] === 'beast' ? loose() : dark(); evDone = true; tally.event = pick[1];
    G.ui.banner(pick[1], pick[2], 'event'); const bn = document.getElementById('banner'), pb = document.getElementById('pauseBtn'), hm = document.querySelector('.hud-mid'), lo = [pb, hm].filter(q => q && q.offsetParent).reduce((m, q) => Math.max(m, q.getBoundingClientRect().bottom), 0);
    if (bn && lo) bn.style.top = Math.round(lo + 6) + 'px';       // just under whatever the HUD has in the middle, on every screen
    setTimeout(() => { const b = document.querySelector('#banner b'); if (bn) bn.style.top = ''; if (b && b.textContent === pick[1]) G.ui.banner(null); }, 2200); }
  function endEvent() { if (ev) { try { ev.end(); } catch (e) { console.error(e); } ev = null; } }

  const fs0 = F.start;
  F.start = function (o) { endEvent(); opp = o; clock = 0; lastAtk = 0; stale = 0; hotT = 0; chantT = 8; booT = 6; foeChanted = false; tally = { chants: 0, boos: 0, beast: 0, event: null };
    const ok = o && !o.spar && !o.garden && o.ascent == null && !(F.firstFight && F.firstFight(o)) && !o.boss;
    crowdOk = !!(o && !o.spar && !o.garden && !(F.firstFight && F.firstFight(o))); bottleOk = crowdOk && o.ascent == null && o.id !== 'mark';
    evDone = !ok || Math.random() > 0.6; evAt = rand(22, 40);
    const r = fs0.apply(this, arguments); if (F.P) F.P.wade = 0; if (F.E) F.E.wade = 0; return r; };
  const up0 = F.update;
  F.update = function (dt) { const r = up0.apply(this, arguments);
    try { if (!F.active || F.ex) { endEvent(); return r; } if (F.paused) return r; dt = F.simDt != null ? F.simDt : Math.min(0.05, dt || 0) * (F.speed || 1);       // the pit's own clock, so a hitstop or slow-mo holds the boar and the water too
      if (!F.inFight()) { endEvent(); return r; }
      clock += dt; crowd(dt);
      if (!evDone && clock > evAt) startEvent();
      if (ev) { ev.t += dt; ev.step(dt); if (ev.t >= ev.T) endEvent(); }
    } catch (e) { console.error(e); endEvent(); }
    return r; };
  F.pitTally = () => tally; F.pitDbg = () => ({ clock, hotT, chantT, stale }); F.pitEventNow = () => ev && ev.k;
  F.pitEvent = k => { const i = EVENTS.findIndex(q => q[0] === k); if (i < 0) return; endEvent(); const keep = EVENTS.slice(); EVENTS.splice(0, EVENTS.length, keep[i]); startEvent(); EVENTS.splice(0, 1, ...keep); };       // for tests

  // what the stands made of you, on the results card
  const res0 = G.ui.results;
  F.pitBonus = () => { endEvent(); const t = tally, st = G.state; if (!t || !st || !crowdOk || G.versus || G.guest || G.spectating) return { respect: 0, coin: 0 }; return { respect: t.chants * 2, coin: t.beast ? 20 + G.rankOf(st.respect) * 10 : 0 }; };
  { const ff0 = F.forfeit; F.forfeit = function () { endEvent(); return ff0.apply(this, arguments); }; }
  G.ui.results = function (r) { const t = tally, bonus = (r && r.pitRespect) || 0, coin = (r && r.pitCoin) || 0;
    const out = res0.apply(this, arguments), end = document.querySelector('#panel .card.res .row.end');
    if (t && end) { const bits = []; if (t.event) bits.push(t.event + '.'); if (t.chants) bits.push('They chanted your name' + (t.chants > 1 ? ' ' + t.chants + ' times' : '') + (bonus ? ': <b>+' + bonus + ' respect</b>.' : '.')); if (t.beast) bits.push('You put down the beast' + (coin ? ': <b>+' + coin + ' coin</b> from the handlers.' : '.')); if (t.boos) bits.push('They booed you ' + (t.boos === 1 ? 'once' : t.boos + ' times') + ' for hanging back.');
      if (bits.length) { const p = document.createElement('p'); p.className = 'dim'; p.innerHTML = bits.join(' '); end.parentNode.insertBefore(p, end); } }
    return out; };

  if (G.LORE) G.LORE.push({ sec: 'The Pit', title: 'A Live Pit', unlock: st => (st.losses || 0) + Object.keys(st.wins || {}).length > 2, body: 'The handlers get bored too. Now and then the sluice is opened and everybody fights in water to the shin, or something with tusks is let in through the wrong gate (it charges whoever is nearest, and slams itself silly on the wall if you step aside), or the torches are put out and the stands hold up brands. The crowd keeps its own account: give them a show and they chant your name, which the Guild counts as respect; hang back and they boo, and throw things.' });
})();
