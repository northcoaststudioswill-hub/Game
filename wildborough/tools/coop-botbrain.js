// In-page split-screen bot players. Installs a hook on WB.input.poll that overwrites the kb1/kb2 source states
// with what a "new player" brain decides each frame: real stick + button input, nothing called directly.
(() => {
  const g = WB, LOG = (window.BOTLOG = []), t0 = performance.now();
  const now = () => (performance.now() - t0) / 1000;
  const gameT = () => (g.playtest ? Object.values(g.playtest.P.time).reduce((a, b) => a + b, 0) / Math.max(1, g.players.filter(Boolean).length) : 0);
  const log = (who, kind, msg, extra) => LOG.push({ t: +now().toFixed(1), gt: Math.round(gameT()), who, kind, msg, ...(extra || {}), day: g.state.day, hr: +g.state.hour.toFixed(2) });
  // capture what the players are told
  const toast0 = g.toast.bind(g); g.toast = (p, text, kind) => { log(p ? 'P' + (p.slot + 1) : 'all', 'toast', String(text).slice(0, 160)); return toast0(p, text, kind); };
  const ban0 = g.banner.bind(g); g.banner = (p, a, b) => { log(p ? 'P' + (p.slot + 1) : 'all', 'banner', `${a} | ${String(b || '').slice(0, 100)}`); return ban0(p, a, b); };
  const BTN = ['jump', 'act', 'tool', 'back', 'menu', 'view', 'lb', 'rb', 'lt', 'rt', 'up', 'down', 'left', 'right', 'run', 'ls', 'rs'];
  const items = () => [...g.interactions.items.values()];
  const posOf = (it) => (typeof it.pos === 'function' ? it.pos() : it.pos);
  const d2 = (p, q) => Math.hypot(q.x - p.pos.x, q.z - p.pos.z);
  class Bot {
    constructor(slot) { this.slot = slot; this.tap = null; this.tapCD = 0; this.goal = null; this.goalT = 0; this.last = null; this.lastT = 0; this.stuckN = 0; this.wiggle = 0; this.ban = {}; this.dlgT = 0; this.menuT = 0; this.drive = 0; this.step = null; this.stepT = 0; this.tries = {}; this.pressLog = 0; this.free = 0; this.wander = null; }
    get p() { return g.players[this.slot]; }
    press(b) { if (this.tapCD <= 0) { this.tap = b; this.tapCD = 0.35; } }
    find(test, p) { let best = null, bd = 1e9; for (const it of items()) { if (this.ban[it.id] > now()) continue; if (!test(it)) continue; const q = posOf(it); if (!q) continue; let lab; try { lab = it.label(p); } catch (e) { lab = null; } if (!lab) continue; const d = it.loc === p.loc ? d2(p, q) : 400 + d2(p, q); if (d < bd) { bd = d; best = it; } } return best; }
    // a world goal for an interaction: walk to it, going through doors as needed
    route(p, it) {
      if (it.loc === p.loc) return { x: posOf(it).x, z: posOf(it).z, it };
      if (p.loc !== 'world') { const ex = items().find((x) => x.id === 'exit_' + p.loc) || items().find((x) => x.loc === p.loc && /exit/.test(x.id)); return ex ? { x: posOf(ex).x, z: posOf(ex).z, it: ex } : null; }
      const door = items().find((x) => x.id === 'door_' + it.loc && x.loc === 'world'); return door ? { x: posOf(door).x, z: posOf(door).z, it: door } : null;
    }
    choose(p) {
      const T = g.tutorial, step = T && T.on(p) && T.current(p), k = step ? step[0] : null;
      if (k !== this.step) { if (this.step) log('P' + (p.slot + 1), 'stepTime', `${this.step} took ${(now() - this.stepT).toFixed(0)}s wall`); this.step = k; this.stepT = now(); if (k) log('P' + (p.slot + 1), 'step', `${k}: ${step[1]}`); }
      const q = g.players.find((o) => o && o !== p);
      const tries = (this.tries[k] = (this.tries[k] || 0));
      if (k && now() - this.stepT > 300 && !this.skipped) { this.skipped = {}; }
      if (k && now() - this.stepT > 300 && !this.skipped[k]) { this.skipped[k] = 1; log('P' + (p.slot + 1), 'GIVEUP', `step ${k} not done after 300s – skipping to story`); }
      const sk = k && this.skipped && this.skipped[k];
      const sg = k && !sk ? this.stepGoal(p, k, q) : null; if (sg) return sg;
      if (false) {
        if (k === 'letter') return this.target(p, (it) => it.id === 'letter');
        if (k === 'today') return { menu: 'today' };
        if (k === 'forage') return this.target(p, (it) => it.id.startsWith('forage'));
        if (k === 'talk') return this.target(p, (it) => it.id.startsWith('npc_'));
        if (k === 'stray') { const s = this.target(p, (it) => it.id.startsWith('stray_')); if (s) return s; }
        if (k === 'request') { const s = this.target(p, (it) => it.id.startsWith('npc_') && g.asks && g.asks.of(it.id.slice(4)) && !['meet', 'lost', 'photo'].includes(g.asks.of(it.id.slice(4)).kind)); if (s) { s.want = /🧺|📦/; return s; } }
        if (k === 'furnish') { if (p.loc === 'home') return { emote: /Build mode/ }; return this.target(p, (it) => it.id === 'door_home'); }
        if (k === 'ride') return this.target(p, (it) => it.id.startsWith('veh'));
        if (k === 'together' && q) return { x: q.pos.x, z: q.pos.z, near: 3, loc: q.loc };
        if (k === 'highfive' && q) { if (q.loc === p.loc && d2(p, q.pos) < 3) return { emote: /High five/ }; return { x: q.pos.x, z: q.pos.z, near: 2.2, loc: q.loc }; }
      }
      // story objective: building something is done from the device's Build tab (bots choose to follow the mystery)
      p.rec.followStory = true;
      const ob = String(g.objectiveFor(p) || '').replace(/<[^>]+>/g, ''), bm = ob.match(/^Build an? ([A-Z][\w ]+?) (in|to)\b/) || ob.match(/room for an? ([A-Z]\w+(?: [A-Z]\w+)*)/);
      if (bm && (this.devTried || 0) < 4 && g.device.tabs(p).some((t) => t[0] === 'build')) return { menu: 'build', device: 'build', row: new RegExp('^' + bm[1]) };
      const tg = g.story.target(p);
      if (tg) {
        if (!g.state.flags.readLetter) { const s = this.target(p, (it) => it.id === 'letter'); if (s) return s; }
        const loc = tg[3] || 'world';
        if (loc !== p.loc) { if (loc === 'world') return this.target(p, (it) => it.id === 'exit_' + p.loc); const s = this.target(p, (it) => it.id === 'door_' + loc); if (s) return s; }
        if (Math.hypot(tg[0] - p.pos.x, tg[1] - p.pos.z) > 7) return { x: tg[0], z: tg[1], near: 4, story: 1 };
        // close: use whatever is around
        const kind = /Burrowling/.test(ob) ? 'cr_burrowling' : /Glasshorn/.test(ob) ? 'cr_glasshorn' : null; if (kind && /offer|feed the same|come along/i.test(ob)) { const c = this.target(p, (it) => it.id.startsWith(kind) && posOf(it)); if (c) return c; }
        const near = this.find((it) => it.loc === p.loc && !/^(door_|exit_|cr_|traveller|forage|mat|bench|tg_)/.test(it.id) && posOf(it) && Math.hypot(posOf(it).x - tg[0], posOf(it).z - tg[1]) < 9, p);
        if (near) return { ...this.route(p, near), story: 1 };
      }
      if (p.loc !== 'world') return this.target(p, (it) => it.id === 'exit_' + p.loc);
      // nothing to do: wander to residents / finds
      return this.target(p, (it) => it.id.startsWith('npc_') || it.id.startsWith('forage'));
    }
    stepGoal(p, k, q) {
      if (k === 'letter' && !g.state.flags.readLetter) return this.target(p, (it) => it.id === 'letter');
      if (k === 'today') return { menu: 'today' };
      if (k === 'forage') return this.target(p, (it) => it.id.startsWith('forage'));
      if (k === 'talk') return this.target(p, (it) => it.id.startsWith('npc_'));
      if (k === 'stray') return this.target(p, (it) => it.id.startsWith('stray_'));
      if (k === 'request') { const s = this.target(p, (it) => it.id.startsWith('npc_') && g.asks && g.asks.of(it.id.slice(4)) && !['meet', 'lost', 'photo'].includes(g.asks.of(it.id.slice(4)).kind)); if (s) s.want = /🧺|📦/; return s; }
      if (k === 'furnish') { if (p.loc === 'home') return { emote: /Build mode/ }; return this.target(p, (it) => it.id === 'door_home'); }
      if (k === 'ride') return this.target(p, (it) => it.id.startsWith('veh'));
      if (k === 'together' && q) return { x: q.pos.x, z: q.pos.z, near: 3, loc: q.loc };
      if (k === 'highfive' && q) { if (q.loc === p.loc && d2(p, q.pos) < 3) return { emote: /High five/ }; return { x: q.pos.x, z: q.pos.z, near: 2.2, loc: q.loc }; }
      return null;
    }
    target(p, test) { const it = this.find(test, p); if (!it) return null; const r = this.route(p, it); return r; }
    update(s, dt) {
      const p = this.p; if (!p) return;
      this.tapCD -= dt; const press = {}; let mx = 0, my = 0;
      const W = 'P' + (p.slot + 1);
      if (p.dialog) {
        this.dlgT += dt;
        const d = p.dialog, o = (d.options || []).filter(Boolean);
        if (this.dlgT > 30) { log(W, 'STUCK', `dialog open 30s: ${d.title} – ${o.map((x) => x.label).join(' / ')}`); press.back = this.tapCD <= 0; this.dlgT = 20; }
        else if (this.dlgT > 0.9 && this.tapCD <= 0) {
          if (!o.length) press.act = true;
          else {
            const goal = this.goal || {};
            let want = o.findIndex((x) => !x.disabled && goal.want && goal.want.test(x.label));
            if (want < 0 && goal.emote) want = o.findIndex((x) => !x.disabled && goal.emote.test(x.label));
            if (want >= 0 && this.picked === d) want = -1;
            if (want < 0) want = o.findIndex((x) => !x.disabled && /^(Goodbye|Bye|Close|Leave|See you|Thanks|Not now|Later|Done|Back|Never mind|Ok|OK|Continue|Next)/i.test(x.label.replace(/^[^\w]+/, '')));
            if (want < 0) want = o.findIndex((x) => !x.disabled);
            if ((d.sel || 0) !== want) press.down = true;
            else { press.act = true; this.picked = d; if (!this.pressLog || this.lastPick !== o[want].label) { this.lastPick = o[want].label; log(W, 'pick', `${d.title || ''}: ${o[want].label}`.slice(0, 120)); } }
          }
          this.tapCD = 0.3;
        }
      } else this.dlgT = 0;
      if (!p.dialog && p.menuOpen) {
        this.menuT += dt;
        const u = g.device.ui && g.device.ui[p.slot];
        const G = this.goal || {};
        if (G.device && u && this.tapCD <= 0 && this.menuT < 12) {
          if (u.tab !== G.device) { press.rb = true; this.tapCD = 0.25; }
          else {
            const rows = g.device.rows(p, u.tab), want = rows.findIndex((r) => G.row.test(r.label));
            if (want < 0) { press.menu = true; this.tapCD = 0.6; this.devTried = (this.devTried || 0) + 1; log(W, 'device', `no row ${G.row} on ${u.tab}`); }
            else if ((u.sel || 0) !== want) { press.down = true; this.tapCD = 0.2; }
            else { press.act = true; this.tapCD = 1.2; this.devTried = (this.devTried || 0) + 1; log(W, 'device', `chose ${rows[want].label}${rows[want].disabled ? ' (disabled: ' + rows[want].disabled + ')' : ''}`); this.goal = null; }
          }
        } else if (this.menuT > (G.device ? 12 : 2.5) && this.tapCD <= 0) { press.menu = true; this.tapCD = 0.5; log(W, 'device', `closed device on tab ${u && u.tab}`); }
      } else if (!p.menuOpen) this.menuT = 0;
      const decor = p.build && p.loc !== 'world';
      if (!p.dialog && !p.menuOpen && decor) {
        this.decT = (this.decT || 0) + dt;
        if (this.decT > 1.5 && this.decT < 2 && this.tapCD <= 0) { press.act = true; this.tapCD = 0.5; }
        else if (this.decT > 3 && this.decT < 3.6) { mx = 0.6; }
        else if (this.decT > 4 && this.tapCD <= 0) { press.act = this.decT < 4.5; if (this.decT > 6) { press.back = true; this.decT = 0; } this.tapCD = 0.5; }
      } else this.decT = 0;
      if (!p.dialog && !p.menuOpen && !decor) {
        if (this.free > 0) this.free -= dt;
        this.goalT -= dt;
        if (this.goalT <= 0 || !this.goal) { this.goal = this.choose(p); this.goalT = 1; }
        const G = this.goal;
        if (p.mode === 'vehicle') {
          this.drive += dt;
          const tx = G && G.x !== undefined ? G : { x: p.pos.x + 30, z: p.pos.z };
          const steer = this.steer(p, tx.x, tx.z); mx = steer[0]; my = this.drive < 18 ? 0.9 : 0;
          if (this.drive > 20 && this.tapCD <= 0) { press.act = true; this.tapCD = 1; log(W, 'ride', 'hopped off after 20s'); this.drive = 0; }
        } else if (G && G.menu) { if (this.tapCD <= 0) { press.menu = true; this.tapCD = 3; } }
        else if (G && G.emote) { if (this.tapCD <= 0) { press.down = true; this.tapCD = 1.5; } }
        else if (G && G.x !== undefined) {
          const d = Math.hypot(G.x - p.pos.x, G.z - p.pos.z), near = G.near || 1.4;
          const promptHit = p.prompt && G.it && p.prompt.it === G.it;
          if (promptHit || (G.it && d < 1.2 && p.prompt)) { if (this.tapCD <= 0) { press.act = true; this.tapCD = 1.2; this.acts = (this.acts || 0) + 1; if (this.acts > 6) { log(W, 'STUCK', `pressed act 6× at ${G.it.id} – "${p.prompt && p.prompt.label}" with no effect`); this.ban[G.it.id] = now() + 60; this.acts = 0; } } }
          else if (d > (G.it ? 0.6 : near)) {
            this.acts = 0;
            // detour: walk sideways round whatever's in the way, then head on again
            let tx = G.x, tz = G.z;
            if (this.det) { this.det.t -= dt; if (this.det.t <= 0 || Math.hypot(this.det.x - p.pos.x, this.det.z - p.pos.z) < 1) this.det = null; else { tx = this.det.x; tz = this.det.z; } }
            else if (p.loc === 'world' && g.npcs.ways && g.npcs.ways.find) { // round corners the way a person would (long trips in stages)
              const W2 = g.npcs.ways, D = Math.hypot(G.x - p.pos.x, G.z - p.pos.z), k = Math.min(1, 30 / D), gx = p.pos.x + (G.x - p.pos.x) * k, gz = p.pos.z + (G.z - p.pos.z) * k; if (!this.rt || now() - this.rtT > 1.5) { this.rtT = now(); this.rt = W2.find(p.pos.x, p.pos.z, gx, gz) || [[G.x, G.z]]; }
              while (this.rt.length > 1 && Math.hypot(this.rt[0][0] - p.pos.x, this.rt[0][1] - p.pos.z) < 0.9) this.rt.shift(); tx = this.rt[0][0]; tz = this.rt[0][1];
            }
            const [a, b] = this.steer(p, tx, tz); mx = a; my = b;
            if (this.wiggle > 0) { this.wiggle -= dt; if (this.wiggle > 0.9) press.jump = true; }
            // stuck?
            this.lastT += dt;
            if (this.lastT > 5) {
              const moved = this.last ? Math.hypot(p.pos.x - this.last.x, p.pos.z - this.last.z) : 9;
              if (moved < 1.2) { this.stuckN++; this.wiggle = 1.2; this.wdir = this.stuckN % 2 ? (Math.random() < 0.5 ? -1 : 1) : -this.wdir; { const dx = G.x - p.pos.x, dz = G.z - p.pos.z, L = Math.hypot(dx, dz) || 1, k = 6 + this.stuckN * 3; this.det = { x: p.pos.x + (-dz / L) * k * this.wdir - dx / L * 2, z: p.pos.z + (dx / L) * k * this.wdir - dz / L * 2, t: 5 }; } if (this.stuckN >= 5) { log(W, 'STUCK', `can't reach ${G.it ? G.it.id : 'objective'} at (${G.x.toFixed(0)},${G.z.toFixed(0)}) from (${p.pos.x.toFixed(1)},${p.pos.z.toFixed(1)}) loc=${p.loc}`); if (G.it) this.ban[G.it.id] = now() + 90; this.goal = null; this.stuckN = 0; } }
              else this.stuckN = 0;
              this.last = { x: p.pos.x, z: p.pos.z }; this.lastT = 0;
            }
          } else if (G.it && !p.prompt) { const [a, b] = this.steer(p, G.x, G.z); mx = a * 0.4; my = b * 0.4; }
        }
      }
      // write the source state like Input.poll would
      const prev = { ...s.held };
      s.mx = mx; s.my = my; s.lx = 0; s.ly = 0; s.analog = true;
      for (const b of BTN) s.held[b] = !!press[b];
      s.gas = p.mode === 'vehicle' && my > 0 ? my : 0; s.brake = 0; s.held.rt = s.gas > 0;
      for (const b of BTN) { s.pressed[b] = s.held[b] && !prev[b]; s.released[b] = !s.held[b] && !!prev[b]; }
    }
    steer(p, x, z) {
      const f = g.views.controlRig(p).forward(), dx = x - p.pos.x, dz = z - p.pos.z, L = Math.hypot(dx, dz) || 1;
      const ux = dx / L, uz = dz / L; return [ux * -f.z + uz * f.x, ux * f.x + uz * f.z];
    }
  }
  const bots = { kb1: new Bot(0), kb2: new Bot(1) };
  // speed: draw one frame in six unless a screenshot wants every frame (the sim still runs every frame)
  let frameNo = 0; const rr = g.renderer.render.bind(g.renderer);
  g.renderer.render = (sc, cam) => { if (window.BOTFULL || frameNo % 6 === 0) rr(sc, cam); };
  window.BOTFPS = { n: 0, t: performance.now() };
  const poll0 = g.input.poll.bind(g.input);
  g.input.poll = function (dt) { poll0(dt); frameNo++; BOTFPS.n++; for (const p of g.players) if (p && bots[p.source]) { try { bots[p.source].update(this.sources[p.source], dt); } catch (e) { if ((window.BOTERRN = (window.BOTERRN || 0) + 1) < 5) log('bot', 'BOTERR', e.stack.split('\n').slice(0, 2).join(' ')); } } };
  window.BOTS = bots;
  // watch progress
  let story = g.state.story, last = {};
  setInterval(() => {
    if (g.state.story !== story) { log('all', 'story', `stage ${story} → ${g.state.story}`); story = g.state.story; }
    for (const p of g.players) if (p) { const o = (g.objectiveFor && g.objectiveFor(p) || '').replace(/<[^>]+>/g, ''); if (o !== last[p.slot]) { last[p.slot] = o; log('P' + (p.slot + 1), 'objective', o); } }
  }, 1000);
})();
