// Boots the real game headless and gives two virtual Xbox controllers to two bots.
import { setupDom } from './dom.mjs';
export async function boot(opts = {}) {
  const env = setupDom(opts);
  const log = [];
  const { startGame } = await import(new URL('../../src/game/game.js', import.meta.url).href);
  const g = startGame(env.document.getElementById('view'), env.document.getElementById('ui'));
  env.pads[0] = env.mkPad(0); env.pads[1] = env.mkPad(1);
  const S = { g, env, log, t: 1000, frames: 0, errors: [], hold: [{}, {}], tap: [{}, {}] };
  const BI = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, view: 8, menu: 9, ls: 10, rs: 11, up: 12, down: 13, left: 14, right: 15 };
  const who = (p) => (p ? (p.slot === 0 ? 'P1' : 'P2') : 'ALL');
  S.note = (s) => log.push({ t: S.frames, s });
  const wrap = (o, k, f) => { const orig = o[k].bind(o); o[k] = (...a) => { try { f(...a); } catch (e) {} return orig(...a); }; };
  wrap(g, 'toast', (p, text) => S.note(`toast ${who(p)}: ${String(text).replace(/<[^>]+>/g, '')}`));
  wrap(g, 'banner', (p, t, sub) => S.note(`banner ${who(p)}: ${t} — ${sub || ''}`));
  S.hookSystems = () => {
    if (g.reactions && !g.reactions._h) { g.reactions._h = 1; wrap(g.reactions, 'say', (n, text) => S.note(`say ${n.def.name}: ${text}`)); }
    if (g.dialogue && !g.dialogue._h) { g.dialogue._h = 1; wrap(g.dialogue, 'open', (p, n) => S.note(`dialog-open ${who(p)} → ${n.def.name}${n.talkingTo && n.talkingTo !== p ? ' (busy with ' + who(n.talkingTo) + ')' : ''}`)); }
  };
  S.hookSystems();
  S.press = (slot, b, frames = 2) => { S.tap[slot][b] = frames; };
  S.set = (slot, b, on) => { S.hold[slot][b] = on; };
  S.stick = (slot, x, y) => { const p = env.pads[slot]; p.axes[0] = x; p.axes[1] = y; };
  S.look = (slot, x, y) => { const p = env.pads[slot]; p.axes[2] = x; p.axes[3] = y; };
  S.apply = () => {
    for (const slot of [0, 1]) {
      const pad = env.pads[slot]; if (!pad) continue;
      for (const [name, i] of Object.entries(BI)) {
        const on = !!S.hold[slot][name] || (S.tap[slot][name] > 0);
        pad.buttons[i].pressed = on; pad.buttons[i].value = on ? 1 : 0;
        if (S.tap[slot][name] > 0) S.tap[slot][name]--;
      }
    }
  };
  S.step = (n = 1, dtMs = 1000 / 60) => {
    for (let i = 0; i < n; i++) {
      S.apply(); S.t += dtMs; S.frames++;
      env.clock.now = S.t;
      try { g.renderer.loop(S.t); } catch (e) { S.errors.push({ t: S.frames, e: e.stack.split('\n').slice(0, 4).join(' | ') }); if (S.errors.length > 40) throw e; }
      if (S.onFrame) S.onFrame();
    }
  };
  /** Steer a player toward (x, z) with the left stick, camera-relative, as a person would. Returns the distance left. */
  S.steer = (slot, x, z, { run = false, stop = 0.8 } = {}) => {
    const p = g.players[slot]; if (!p) return 0;
    const dx = x - p.pos.x, dz = z - p.pos.z, d = Math.hypot(dx, dz);
    if (d < stop) { S.stick(slot, 0, 0); S.set(slot, 'ls', false); return d; }
    const f = g.views.controlRig(p).forward(), r = { x: -f.z, z: f.x };
    // world = r*mx + f*my  → solve for mx, my
    const ux = dx / d, uz = dz / d;
    let mx = ux * r.x + uz * r.z, my = ux * f.x + uz * f.z;
    const m = Math.hypot(mx, my) || 1; mx /= m; my /= m;
    const k = d < 2 ? 0.6 : 1;
    S.stick(slot, mx * k, -my * k); S.set(slot, 'ls', run);
    return d;
  };
  /** Walk both (or one) players to targets, detouring round whatever they bump into; gives up after maxS seconds. */
  S.walk = (targets, { maxS = 40, run = false, stop = 0.8 } = {}) => {
    const n = Math.round(maxS * 60), st = {};
    for (const k of Object.keys(targets)) st[k] = { lx: null, lz: null, k: 0, det: null, dt: 0, tries: 0 };
    for (let i = 0; i < n; i++) {
      let left = 0;
      for (const [slot, tg] of Object.entries(targets)) {
        if (!tg) continue; const p = g.players[+slot], s = st[slot];
        if (Math.hypot(tg.x - p.pos.x, tg.z - p.pos.z) <= stop) { S.stick(+slot, 0, 0); continue; }
        left++;
        if (i % 60 === 0) {
          if (s.lx !== null && Math.hypot(p.pos.x - s.lx, p.pos.z - s.lz) < 0.8 && !s.det) { s.tries++; const dx = tg.x - p.pos.x, dz = tg.z - p.pos.z, L = Math.hypot(dx, dz) || 1, side = s.tries % 2 ? 1 : -1, k = 4 + s.tries * 2; s.det = { x: p.pos.x - dz / L * k * side - dx / L * 1.5, z: p.pos.z + dx / L * k * side - dz / L * 1.5 }; s.dt = 2.2; S.stuck = (S.stuck || 0) + 1; }
          s.lx = p.pos.x; s.lz = p.pos.z;
        }
        if (s.det) { S.steer(+slot, s.det.x, s.det.z, { run, stop: 0.5 }); s.dt -= 1 / 60; if (s.dt <= 0) s.det = null; }
        else S.steer(+slot, tg.x, tg.z, { run, stop });
      }
      S.step(1);
      if (!left) break;
    }
    for (const slot of [0, 1]) { S.stick(slot, 0, 0); S.set(slot, 'ls', false); }
  };
  /** Put a player somewhere directly (for setting a scene up, not for testing the walk there). */
  S.place = (slot, x, z, yaw) => { const p = g.players[slot]; p.teleport(x, g.groundAt(x, z, 50, 'world'), z, 'world', yaw); };
  S.dump = (from = 0) => log.filter((l) => l.t >= from).map((l) => `[${(l.t / 60).toFixed(1)}s] ${l.s}`).join('\n');
  S.who = who;
  return S;
}
