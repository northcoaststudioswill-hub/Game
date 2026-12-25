// The hands of tools/fight.cjs: what a person at one of three levels would press, seeing what they would see.
(() => {
  const { G } = __api, F = G.fight, pad = __pad, V = __v, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const SK = { //  how late they see it   how much that varies   do they try to parry, dodge, guard   how greedy   how often they misjudge
    good: { see: 0.2, sd: 0.04, parry: 0.65, dodge: 0.95, greed: 0.12, slip: 0.05, reads: 1, ring: 0.92, timing: 0.05 },
    average: { see: 0.3, sd: 0.08, parry: 0.25, dodge: 0.8, greed: 0.35, slip: 0.16, reads: 0.8, ring: 0.68, timing: 0.1 },
    careless: { see: 0.42, sd: 0.13, parry: 0.06, dodge: 0.55, greed: 0.65, slip: 0.3, reads: 0.45, ring: 0.42, timing: 0.17 },
  };
  let B = null;
  /** Nobody is watching: no picture, no crowd, no bones. Only what decides a fight. */
  window.__blind = () => { for (const c of G.citizens) { c.update = () => {}; c.body.setVisible(false); c.state = 'inside'; } const A = G.player.body.anim.constructor.prototype; A.update = function (dt) { const b = this.base, d = this.clipDur(b.clip); b.t = b.clip.loop ? b.t + dt * this.speed * b.speed : Math.min(d, b.t + dt * this.speed * b.speed); if (this.overlay && !this.overlay.target) this.overlay = null; }; for (const o of [G.world, G.sky, G.air, G.life, G.sound, G.weather, G.rooms]) if (o) o.update = () => {}; G.world.updateFades = () => {}; G.rooms.dress = () => {}; G.world.quarter.dress = () => {}; };
  const set = (i, on) => { pad.buttons[i] = { pressed: !!on, value: on ? 1 : 0 }; };
  window.__spar = (foe, skill, seed, place) => {
    let s = (seed * 7919 + 17) % 2147483647; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), real = Math.random; void real; Math.random = rnd;
    G.player.energy = G.player.cap(G.reserveNow()); if (G.dialog) G.closeDialog(); if (!place) { G.player.body.pos.set(8, 0, 10); G.player.state = 'free'; }
    B = { S: SK[skill], rnd, t: 0, release: {}, ax: [0, 0], look: 0, res: null, e0: G.player.energy, plan: null, planT: 0, handled: null, mode: '', wait: 0 }; for (let i = 0; i < 17; i++) set(i, 0); pad.axes.fill(0);
    F.start({ foes: foe.all || [foe], place }).then((r) => { B.res = { result: r, ...(F.last || {}), foes: undefined, spent: B.e0 - G.player.energy }; });
  };
  const gauss = () => Math.sqrt(-2 * Math.log(B.rnd() + 1e-9)) * Math.cos(6.2832 * B.rnd());
  const tap = (i, ms = 0.08) => { set(i, 1); B.release[i] = B.t + ms; };
  const go = (yaw, m = 1) => { const r = yaw - (G.cam.yaw + Math.PI); B.ax = [-Math.sin(r) * m, -Math.cos(r) * m]; };
  function think() {
    const I = F.ilse, S = B.S, T = F.target; B.ax = [0, 0]; let guard = false, run = false, look = 0, hold = false; if (F.phase === 'verdict') { if (F.asking && F.asking.t > 0.6 && !F.asking.pick) tap(0); fin(0, 0, 0); return; } if (F.phase === 'wind') { if (F.windT > 3 && !B.release[2] && B.t > (B.next || 0)) { B.next = B.t + 0.6; tap(2); } fin(0, 0, 0); return; } if (F.phase !== 'on' || !T) { fin(0, 0, 0); return; }
    const to = Math.atan2(T.pos.x - I.pos.x, T.pos.z - I.pos.z), d = F.reach(T), busy = !['move', 'charge'].includes(I.s), press = B.t > B.wait;
    // somebody is winding up: seen a little late, answered a little early or a little late
    const by = F.foes.find((f) => f.live && f.s === 'attack' && f.t < f.tHit + 0.05 && (f.K.grey ? f.kind !== 'patient' : true) && (F.looking(f) || B.rnd() < 0.2));
    if (by) {
      if (B.handled !== by.a || B.by !== by || by.t < B.last) { B.handled = by.a; B.by = by; const left = by.tHit; B.sees = Math.max(0.05, S.see + gauss() * S.sd); const x = B.rnd(); B.answer = x < S.slip ? 'none' : by.a.parry && B.rnd() < S.parry ? 'parry' : by.a.parry && B.rnd() > S.dodge ? 'guard' : 'dodge'; B.when = left - (B.answer === 'parry' ? 0.1 : 0.13) + gauss() * S.timing; B.did = false; }
      B.last = by.t; const near = F.reach(by) < (by.a.reach || 7) + (by.a.dash || 0) + 0.7;
      if (by.t > B.sees && near && !by.a.toll) {
        if (B.answer === 'parry' && !B.did) { if (by.t > B.when) { set(6, 0); B.did = true; tap(0); } if (I.s === 'charge') { fin(0, 0, 0); return; } if (!busy) { fin(0, 0, 0); return; } }
        else if (B.answer === 'guard') { guard = true; }
        else if (B.answer === 'dodge' && !B.did && by.t > B.when) { const a = Math.atan2(by.pos.x - I.pos.x, by.pos.z - I.pos.z); go(a + (B.rnd() < 0.5 ? 1.45 : -1.45)); tap(1); B.did = true; B.dir = B.ax.slice(); fin(0, 0, 0); return; }
        if (!B.did && B.answer !== 'none' && B.answer !== 'guard') { if (B.rnd() > S.greed * 0.06) { fin(guard, 0, 0); return; } }
        if (guard) { fin(1, 0, 0); return; }
      }
    } else B.handled = null;
    // the ring: through it as it comes
    const tl = F.foes.find((f) => (f.kind === 'toller' || f.kind === 'jack') && f.live && f.r > 0 && !f.rung); if (tl) { const dd = Math.hypot(I.pos.x - tl.from.x, I.pos.z - tl.from.z), left = (dd - tl.r) / 5.2; if (left > 0.3) B.ringOk = B.rnd() < S.ring; if (left > 0 && left < 0.17 && B.ringOk) { go(Math.atan2(tl.pos.x - I.pos.x, tl.pos.z - I.pos.z)); tap(1); fin(0, 0, 0); return; } if (left > 0 && left < 0.6) { fin(0, 0, 0); return; } }
    const G_ = F.foes.find((f) => f.kind === 'lamplighter'); if (G_ && G_.advice) { const a = G_.advice(I); if (a) { if (!a.dodge) B.dgOk = B.rnd() < S.ring + 0.08; if (a.dodge && B.dgOk) { go(a.yaw); tap(1); fin(0, 0, 0); return; } if (a.yaw !== undefined && (!a.dodge || !B.dgOk)) { go(a.yaw); run = !!a.run; if (a.hold !== undefined) hold = a.hold; if (a.strike && B.t > (B.next || 0)) { B.next = B.t + 0.16 + 0.1 * B.rnd(); tap(2); } fin(0, run, 0, hold); return; } } }
    if (I.unarmed && F.lost) { go(Math.atan2(F.lost.x - I.pos.x, F.lost.z - I.pos.z)); fin(0, 0, 0); return; }
    // the ones with a trick to them
    if (T.kind === 'patient' && !T.opened) { // turn away, listen, turn back
      const away = wrap(G.cam.yaw + Math.PI - to), dd = F.reach(T); if (T.s === 'attack') { if (T.t > T.tHit * 0.22 + S.see * (0.7 + 0.5 * Math.abs(B.g ||= gauss()))) B.turnBack = true; } else { B.turnBack = false; B.g = 0; } const goal = B.turnBack ? 0 : Math.PI, r = wrap(goal - Math.abs(away)); void r; if (B.turnBack) { guard = true; } else if (Math.abs(away) < 2.2) look = away > 0 ? -1 : 1; if (!B.turnBack && dd > 5) { /* wait for it */ } B.lookX = look; fin(guard, 0, look); return; }
    if (T.kind === 'echo' && !T.opened) { if (B.t > (B.next || 0) && !busy) { B.next = B.t + 1.5 + B.rnd() * 0.6; if (d < 2.4 || B.rnd() < 0.4) { tap(2); } } if (d > 3.2) go(to); fin(0, 0, 0); return; }
    if (F.foes.filter((f) => f.kind === 'file' && f.live).length > 1 && B.rnd() < 1) { const near = F.foes.filter((f) => f.kind === 'file' && f.live && F.reach(f) < 2.05).length, all = F.foes.filter((f) => f.kind === 'file' && f.live).length; if (B.S.reads < 0.6 && !B.learnt && F.time < 9) { if (d < 1.7 && B.t > (B.next || 0)) { B.next = B.t + 0.22; tap(2); } else if (d >= 1.7) go(to); fin(0, 0, 0); return; } hold = !(I.s === 'charge' && I.full > 0.66 && near >= all); if (I.s === 'strike' && I.t < 0.05) hold = true; if (hold && I.s === 'move' && !pad.buttons[2].pressed) set(2, 1); fin(0, 0, 0, hold); return; }
    const shut = T.K.shield && !T.opened; if (shut) { // wait for it to strike; go round a shield if it won't
      if (d > 2.3) { go(to, 0.8); } else { go(to + (Math.floor(F.time / 4) % 2 ? 1.35 : -1.35), 0.9); } if (B.rnd() < S.greed * 0.05 && d < 1.9) tap(2); if (B.S.reads > 0.7 && I.s === 'move' && F.time % 7 < 0.05) { B.wind = B.t + 0.95; } if (B.wind > B.t) { fin(0, 0, 0, true); return; } fin(0, 0, 0); return; }
    // otherwise: go in when they have missed, or when nobody is doing anything; three, and out
    const open = T.opened, want = open || (B.rnd() < (S.greed * 0.09 + 0.02) && !by) || B.combo > 0; if (d > 1.55) { if (open || B.t > B.wait) { go(to); run = d > 3.6; } else if (d > 2.6) go(to, 0.7); else go(to + 1.5, 0.7); } else if (want && press) { if (!(B.combo > 0)) B.combo = open ? 3 : S.greed > 0.5 ? 3 : 2; if (B.t > (B.next || 0)) { tap(2); B.combo--; B.next = B.t + 0.23 + 0.05 * B.rnd(); if (B.combo <= 0) B.wait = B.t + 0.35 + B.rnd() * (1.1 - S.greed); } } else go(to + 1.5, 0.6);
    fin(guard, run, look, hold);
  }
  function fin(guard, run, look, hold) { set(6, guard); set(7, run); pad.axes[0] = B.ax[0]; pad.axes[1] = B.ax[1]; pad.axes[2] = look || 0; if (hold) set(2, 1); else if (B.hold && !hold) { set(2, 0); } B.hold = !!hold; }
  /** One frame of a fight somebody else started (tools/player.cjs): presses what this kind of player would. */
  window.__fightFrame = (skill, dt) => { if (!B || B.of !== F._promise) { B = { S: SK[skill] || SK.average, rnd: Math.random, t: 0, release: {}, ax: [0, 0], wait: 0, of: F._promise }; for (let i = 0; i < 17; i++) set(i, 0); } B.t += dt; for (const i in B.release) if (B.t >= B.release[i]) { set(+i, 0); delete B.release[i]; } if (G.dialog) { if (Math.floor(B.t * 2) % 2 && !B.release[0]) tap(0); return; } think(); };
  window.__run = (ms, see) => { for (let t = 0; t < ms; t += 16.67) { B.t += 0.01667; for (const i in B.release) if (B.t >= B.release[i]) { set(+i, 0); delete B.release[i]; } if (F.busy) think(); else { for (let i = 0; i < 17; i++) if (!B.release[i]) set(i, 0); pad.axes.fill(0); } window.__see = see && t + 16.67 >= ms; __v.step(16.67); if (B.res) { const r = B.res; const flat = (o) => { const q = {}; for (const k in o || {}) { const v = o[k]; q[k] = v === null || typeof v !== 'object' ? (typeof v === 'function' ? 'fn' : v) : k === 'stats' ? flat(v) : `<${v.constructor?.name}>`; } return q; }; return flat(r); } } return null; };
})();
