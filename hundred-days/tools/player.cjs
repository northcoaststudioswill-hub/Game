// Plays the game the way a person does: only through the simulated Xbox pad (tools/pad.js).
//   node tools/player.cjs helpful|average|careless [--from day] [--to day] [--seed n] [--fps 30] [--log file.json] [--saves dir] [-v]
//   node tools/player.cjs helpful --side watch|share|mend|none    which side to take (src/game/sides/)
//   node tools/player.cjs average --lamps 6,30,59     only the lamp round, on the evenings of those days
//   node tools/player.cjs careless --capers bird,race0,shadow --runs 5 [--help off|some|lots]   the pieces on the roofs, that many times
//   node tools/player.cjs average --layout adventure|left|mixed   with the buttons somewhere else (tools/suite.cjs compares them)
//   node tools/player.cjs average --routes 3           from one end of town to another, by the street and over the roofs
// It reads the game's state to decide what to do, and never writes it. Time is simulated: the page's clock,
// timers and animation frames advance together, so one real second plays many, through the game's own tick.
// Prints a line per played day (see COLS) and writes everything it noticed to the log.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const mode = process.argv[2] || 'average';

/** Before anything else on the page: a clock that can be driven by hand once the game has loaded. */
const clock = () => {
  const real = { now: performance.now.bind(performance), st: window.setTimeout.bind(window), ct: window.clearTimeout.bind(window), raf: window.requestAnimationFrame.bind(window) };
  const V = (window.__v = { on: false, t: 0, n: 1e9, timers: [], rafs: [], real });
  performance.now = () => (V.on ? V.t : real.now());
  window.setTimeout = (fn, ms, ...a) => { if (!V.on) return real.st(fn, ms, ...a); V.timers.push({ id: ++V.n, at: V.t + (ms || 0), fn, a }); return V.n; };
  window.clearTimeout = (id) => { if (id > 1e9) V.timers = V.timers.filter((x) => x.id !== id); else real.ct(id); };
  window.requestAnimationFrame = (fn) => { if (!V.on) return real.raf(fn); V.rafs.push(fn); return 0; };
  V.start = () => { V.t = real.now(); V.on = true; };
  V.step = (ms) => {
    V.t += ms;
    for (let due; (due = V.timers.filter((x) => x.at <= V.t).sort((a, b) => a.at - b.at)[0]);) { V.timers.splice(V.timers.indexOf(due), 1); due.fn(...due.a); }
    for (const f of V.rafs.splice(0)) f(V.t);
  };
};

const inPage = function (cfg) {
  const { G, THREE, BEATS, CHAINS, PARTS } = window.__api, V = window.__v, pad = window.__pad;
  const MODE = {
    //        reaction  read cps  beat error  aim error  parcels errands chats a day   evenings  rescues
    helpful:  { trade: 1, react: 0.22, cps: 24, beat: 0.05, aim: 0.06, parcels: 4, errands: 4, chats: 5, eve: 1, rescue: 1, story: 1, slip: 0 },
    average:  { trade: 0.8, react: 0.3, cps: 20, beat: 0.085, aim: 0.1, parcels: 2, errands: 1, chats: 2, eve: 0.7, rescue: 0.8, story: 0.6, slip: 0.02 },
    careless: { trade: 0.35, react: 0.42, cps: 42, beat: 0.14, aim: 0.2, parcels: 1, errands: 0, chats: 0, eve: 0.15, rescue: 0.35, story: 0, slip: 0.08 },
  }[cfg.mode];
  const LIKE = {
    helpful: [...(cfg.side ? { watch: [/^The List\./], share: [/^The same for everyone\./], mend: [/^Give Fen/], none: [/^The Post carries/] }[cfg.side] : []), /^I’m with you\.$/, /^Come by every/, /^It’s the (woman with the buttons|porter|man with the small)/, /^Look closely at the (woman with the b|porter|man with the small)/, /worse off/, /mend it\./, /Read me this/, /sit in it/, /noon tomorrow/, /didn’t know how to start/, /would Elspeth/, /needle didn’t/, /Give Fen the tap/, /Take mine/, /bishop/, /run this queue/, /carry something/, /I knew/, /should tell them/, /Tell them\. Now/, /Leave the key/, /back room at night/, /Say their names/, /could have asked/, /you’ll need this/, /^(Dmitri|Quill|Corra)/, /both frightened/],
    average: [...(cfg.side ? { watch: [/^The List\./], share: [/^The same for everyone\./], mend: [/^Give Fen/], none: [/^The Post carries/] }[cfg.side] : []), ...(cfg.side ? [/^I’m with you\.$/] : []), /Half a turn/, /don’t know yet/, /Read me this/, /sit in it/, /let Fen/, /somewhere to put/, /council has to know/, /same for everyone/, /word with Vesna/, /queue\. Loudly/, /I knew/, /tell them for you/, /Hand over the letter/, /nine people/, /Call the count/, /keep people safe/, /together/, /both frightened/],
    careless: [/coin/, /don’t decide/, /enjoy yourself/, /only carry them/, /won’t say/, /^The List/, /isn’t fair/, /Just put it back/, /Say nothing/, /Keep winding/, /Move aside/],
  }[cfg.mode];
  let seed = cfg.seed * 7919 + 17; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const dt = 1 / cfg.fps;
  const L = (window.__log = []);
  const days = (window.__days = []);
  let D = null, T0 = 0;
  const now = () => V.t / 1000;
  const at = () => `d${G.day} ${G.hour.toFixed(2)}h`;
  const note = (kind, msg) => { const line = `${at()} [${kind}] ${msg}`; L.push(line); if (D) (D.notes[kind] ||= []).push(msg); };
  const flat = (a, b) => (G.gap ? G.gap(a, b) : Math.hypot(a.x - b.x, a.z - b.z)); // through the door, if there is one between
  const roomOf = (p) => (G.rooms ? G.rooms.of(p) : null);
  const first = (c) => c.name.split(' ')[0];
  const C = G.campaign, P = G.player, A = G.action, J = G.courier;

  /* ---------------- hands on the pad ---------------- */
  const set = (i, on) => { pad.buttons[i] = { pressed: !!on, value: on ? 1 : 0 }; };
  const stick = (x, y) => { pad.axes[0] = x; pad.axes[1] = y; }, look = (x, y) => { pad.axes[2] = x; pad.axes[3] = y; };
  const rest = () => { stick(0, 0); look(0, 0); set(7, 0); };
  function* wait(s) { const t = now() + s; while (now() < t) yield; }
  function* press(i, s = 0.09) { set(i, 1); yield* wait(s); set(i, 0); yield* wait(0.07); }

  /* ---------------- what is watched every frame ---------------- */
  let lastPos = P.pos.clone(), idle = false, lastNew = 0, lastDlg = null, lastHead = '';
  const fresh = (what) => { const gap = now() - lastNew; if (D && gap > D.gap) { D.gap = gap; D.gapBefore = `${what} at ${G.hour.toFixed(1)}`; } lastNew = now(); };
  function watch() {
    if (!D) return;
    const m = flat(P.pos, lastPos); if (m < 1) D.metres += m; lastPos.copy(P.pos);
    if (P.state === 'free' || P.state === 'seated') D.low = Math.min(D.low, P.energy);
    if (idle && !G.dialog) D.idle += dt;
    if (G.speed > 1 || G.input.fastHeld) D.hurried += dt;
    if (G.cam.curDist !== undefined && G.cam.curDist < 1.5 && !G.dialog && P.state === 'free') D.tight += dt;
    if (G.dialog && G.dialog !== lastDlg) fresh('a conversation');
    if (A.busy || A.owner) lastNew = now();
    if (G.dialog) lastNew = now();
    const head = G.ui.hud.current?.line; if (head !== lastHead) { lastHead = head; if (head) { L.push(`${at()} [goal] ${head}`); fresh('a new goal'); } }
    lastDlg = G.dialog;
  }

  /* ---------------- walking ---------------- */
  const spotOf = (t) => (typeof t === 'function' ? t() : t?.pos || t);
  /**
   * Walk to a point, a person, or whatever a function says. Ends when `done()` is true, or within `reach`.
   * Steers the way people do: the stick for direction, the right stick now and then to look where she is going.
   */
  /** No way she knows of: run at an edge and jump, as anybody would. One way after another. */
  function* jumpOff() {
    const from = P.pos.clone(), h = G.high.hatches.filter((q) => flat(q, from) < 9 && Math.abs(q.y - from.y) < 4.5).sort((a, b) => flat(a, from) - flat(b, from))[0];
    if (h) { const t1 = now(); while (flat(h, P.pos) > 1.6 && now() - t1 < 9) { steer(Math.atan2(h.x - P.pos.x, h.z - P.pos.z)); set(7, 1); yield; } rest(); yield* wait(0.4); if (/skylight/.test(G.prompt?.label || '')) { yield* press(0); yield* wait(2.5); } }
    for (let k = 0; k < 8 && P.pos.y > 1.3; k++) { const yaw = k * 2.36, t1 = now(); let t2 = 0.4; while (now() - t1 < 5 && P.pos.y > 1.3) { steer(yaw); set(7, 1); if (now() - t1 > t2) { t2 += 0.5; set(1, 1); yield* wait(0.08); set(1, 0); } yield; } }
    rest(); yield* wait(1.5); L.push(`SPOTTED [${P.state} ${MV.mode} dlg ${!!G.dialog} paused ${G.paused} fade ${!!G.fadeTo} busy ${A.busy} ${A.owner} run ${G.high.run?.name} fight ${G.fight.busy} e ${P.energy.toFixed(2)} act ${MV.act?.clip} still ${G.strands?.kept}] jumped off from ${from.toArray().map((v) => v.toFixed(1))}: now at ${P.pos.toArray().map((v) => v.toFixed(1))}`);
  }
  function* go(target, { reach = 1.2, done = null, max = 75, run = true, calm = false } = {}) {
    { const t1 = now(); while (P.state === 'move' && now() - t1 < 12) { if (MV.mode === 'climb') { steer(MV.c.yaw + (MV.c.open || MV.s > MV.c.len * 0.6 ? 0 : Math.PI)); set(7, 1); } else if (MV.mode === 'scale') { steer(MV.yaw + Math.PI); set(7, 0); } yield; } rest(); } // not left hanging on a ladder
    if (P.pos.y < 0.3 && MV.aloft && !calm && Math.abs(P.pos.x) < 44) { const a = Math.abs(P.pos.x) > Math.abs(P.pos.z), t1 = now(); let t2 = 0.9; while (MV.aloft && now() - t1 < 6) { steer(a ? (P.pos.z > 0 ? Math.PI : 0) : P.pos.x > 0 ? -Math.PI / 2 : Math.PI / 2); set(7, 1); if (now() - t1 > t2) { t2 += 0.8; set(1, 1); yield* wait(0.08); set(1, 0); } yield; } rest(); } // over the garden wall
    if (MV.high && P.state === 'free' && !calm) { rest(); const c = MV.R.climbs.filter((q) => !q.open && !q.low && q.foot.y < 0.2).sort((a, b) => flat(a.head, P.pos) - flat(b.head, P.pos))[0]; yield* over(new THREE.Vector3(c.foot.x, c.foot.y, c.foot.z), { max: 40, done: () => P.pos.y < 0.3 && P.state === 'free' }); if (P.pos.y > 1.3) yield* jumpOff(); if (MV.aloft && P.pos.y < 0.3) return yield* go(target, arguments[1]); }
    let p = spotOf(target); if (!p) return 'lost';
    let goal = p.clone(), path = [], rp = 0, seen = 0, wob = 0, stuckAt = P.pos.clone(), stuckT = now(), side = 0, sideT = 0, stucks = 0, turning = false; const t0 = now();
    for (;;) {
      if (G.dialog) { rest(); return 'dialog'; }
      if (G.ended || G.fadeTo || P.state === 'collapsed') { rest(); return 'over'; }
      if (P.state === 'seated') { rest(); yield* press(1); yield* wait(0.3); continue; }
      if (P.state !== 'free') { stick(0, 0); yield; if (now() - t0 > max) return 'time'; continue; }
      if (!calm && (A.rescue.cur && wantsRescue() || wantsStray())) { rest(); return 'rescue'; }
      if (now() > seen) { seen = now() + M().react; const q = spotOf(target); if (!q) { rest(); return 'lost'; } goal.copy(q); wob = gauss() * M().aim; }
      if (done?.()) { rest(); return 'ok'; }
      if (roomOf(goal) !== roomOf(P.pos)) { rest(); const r = yield* door(goal); if (r !== 'ok') return r; rp = 0; stuckAt.copy(P.pos); stuckT = now(); continue; }
      const d = flat(P.pos, goal);
      if (d < reach && !done) { rest(); return 'ok'; }
      if (now() > rp) { rp = now() + 0.5; path = G.world.path(P.pos.clone(), goal.clone()); }
      while (path.length > 1 && flat(P.pos, path[0]) < 0.7) path.shift();
      const w = path[0] || goal; let yaw = Math.atan2(w.x - P.pos.x, w.z - P.pos.z) + (d > 2.5 ? wob : 0);
      // people in the way
      if (d > 2) for (const c of G.citizens) { if (!c.awake || c === target || c === target.who) continue; const e = flat(c.pos, P.pos); if (e > 1.3) continue; const a = wrap(Math.atan2(c.pos.x - P.pos.x, c.pos.z - P.pos.z) - yaw); if (Math.abs(a) < 0.7) yaw += (a >= 0 ? -1 : 1) * 0.7; }
      if (now() < sideT) yaw += side;
      if (now() - stuckT > 1.6) {
        if (flat(P.pos, stuckAt) < 0.35 && d > reach) {
          stucks++; D && D.stuck++; note('stuck', `at ${P.pos.x.toFixed(1)},${P.pos.z.toFixed(1)} going to ${target?.called || target?.name || `${goal.x.toFixed(1)},${goal.z.toFixed(1)}`} (${d.toFixed(1)} m left), prompt ${G.prompt?.label}`);
          side = (stucks % 2 ? 1 : -1) * 1.5; sideT = now() + 0.8;
          if (stucks > 4) { rest(); return 'stuck'; }
        }
        stuckAt.copy(P.pos); stuckT = now();
      }
      const fyaw = G.cam.yaw + Math.PI, rel = wrap(yaw - fyaw), mag = d < 1.4 ? 0.55 : 1;
      stick(-Math.sin(rel) * mag, -Math.cos(rel) * mag);
      // the camera: turned when the way ahead is well off to the side, until it is about straight
      if (Math.abs(rel) > 0.75) turning = true; else if (Math.abs(rel) < 0.2) turning = false;
      look(turning ? Math.max(-0.75, Math.min(0.75, -rel * 1.1)) : 0, 0);
      set(7, run && d > 5 && !(cfg.mode !== 'careless' && J.round.carrying.fragile && !(cfg.mode === 'average' && Math.floor(now() / 9) % 3 === 0)) && P.energy > (A.rescue.cur || A.lamprun.run || G.errands.race || A.strays?.cur || (G.high?.run && !G.high.run.perch) ? 0.05 : 0.35) ? 1 : 0);
      if (now() - t0 > max) { rest(); note('slow', `gave up walking to ${target?.called || target?.name || 'a place'} after ${max} s, ${d.toFixed(1)} m left`); return 'time'; }
      yield;
    }
  }
  /** Through a door, the way a player goes: up to it, and A. In or out, whichever the goal needs. */
  function* door(goal) {
    const here = roomOf(P.pos), room = here || roomOf(goal), out = !!here;
    const r = yield* use(out ? here.space.sill : room.space.house.stand, out ? /^(Go outside|Go down to the street)$/ : room.id === 'home' ? 'Go up to your room' : `Go into ${room.name}`, { max: 60 });
    if (r !== 'ok') return r === 'fail' ? 'stuck' : r;
    const t0 = now(); while ((G.rooms.trans || P.state === 'door' || roomOf(P.pos) === here) && now() - t0 < 4) yield;
    if (D) D.doors += out ? 0 : 1; const ok = roomOf(P.pos) !== here; if (!ok) note('fail', `the door of ${room.name} did nothing`);
    yield* wait(MODE.react); return ok ? 'ok' : 'stuck';
  }
  const M = () => MODE;
  const strayed = new Map(); function wantsStray() { const r = A.strays?.cur; if (!r || G.fight.busy) return false; if (!strayed.has(G.day)) strayed.set(G.day, G.day === 1 || rnd() < MODE.rescue); return strayed.get(G.day); }
  /** Something grey, after somebody: get there first. */
  function* stray() { const t0 = now(), r = A.strays.cur; note('stray', `${r.kind} after ${r.c.name}, ${flat(r.pos, P.pos).toFixed(0)} m, ${r.left.toFixed(0)} s`); strayGo = true; yield* go(r.prey, { reach: 1.2, max: 40, calm: true, done: () => A.strays.cur !== r || G.fight.busy }); strayGo = false; yield* wait(1.2); const l = A.strays.S.log.at(-1); note('stray', `${l?.how} ${l?.kind || ''} in ${(now() - t0).toFixed(0)} s; ${G.fight.last ? `${G.fight.last.turns} of ${G.fight.last.from} turns left` : ''}`); return 'ok'; } let strayGo = false; void strayGo;
  /** A letter on a house front: at the wall, jump, push, and down again. */
  function* fetchDown(l) {
    const r = yield* go(Object.assign(() => l.foot, { called: 'a letter on a wall' }), { reach: 0.9, max: 40 }); if (r !== 'ok') return r; const t0 = now(), yaw = l.yaw + Math.PI; let k = 0;
    while (!l.got && now() - t0 < 14) { const dx = (l.pos.x - P.pos.x) * Math.cos(yaw) - (l.pos.z - P.pos.z) * Math.sin(yaw); steer(yaw + (MV.mode === 'scale' ? Math.max(-1, Math.min(1, dx * 1.2)) * (P.pos.y + 1.7 > l.pos.y - 0.4 ? 1.4 : 0.5) : Math.atan2(dx, 3.2) * 0.8)); set(7, 1); if (!MV.mode && P.pos.y < 0.3 && k++ % 50 === 12) { set(1, 1); yield* wait(0.1); set(1, 0); } if (P.state === 'free' && P.pos.y > 3 && !l.got) break; yield; }
    note('blown', `${l.got ? 'got it' : 'not got'} in ${(now() - t0).toFixed(1)} s, ${P.pos.y.toFixed(1)} m up${l.got ? '' : `; ${MV.mode} at ${P.pos.toArray().map((v) => v.toFixed(1))}, it is at ${l.pos.toArray().map((v) => v.toFixed(1))}, holding ${MV.w?.h?.y.toFixed(1)} u ${MV.w?.u?.toFixed(1)}`}`); const t1 = now(); while (MV.mode === 'scale' && now() - t1 < 8) { steer(yaw + Math.PI); set(7, 0); yield; } rest(); yield* wait(0.5); return l.got ? 'ok' : 'fail';
  }
  const rescued = new Map();
  function wantsRescue() { const c = A.rescue.cur?.c; if (!c) return false; const k = G.day + c.dna.id; if (!rescued.has(k)) rescued.set(k, rnd() < MODE.rescue || C.goal().beat === 'fall'); return rescued.get(k); }

  /** Walk up to something and press A when the prompt says the right thing. */
  function* use(target, match, { max = 75, tries = 3 } = {}) {
    const ok = () => G.prompt && (match instanceof RegExp ? match.test(G.prompt.label) : typeof match === 'function' ? match(G.prompt) : G.prompt.label === match);
    const want = typeof match === 'function' ? `talk to ${target.called || target.name}` : String(match);
    for (let n = 0; n < tries; n++) {
      let wrongT = 0, wrong = null;
      const r = yield* go(target, { max, done: () => { const p = spotOf(target); if (!p) return false; if (ok()) return true; const d = flat(p, P.pos); if (d < 1.7) { wrongT += dt; if (G.prompt) wrong = G.prompt.label; if (wrongT > 0.35 && G.others?.some((o) => (match instanceof RegExp ? match.test(o.label) : typeof match === 'function' ? match(o) : o.label === match))) return true; } return wrongT > 1.4; } });
      if (r !== 'ok') return r;
      yield* wait(MODE.react * 0.6);
      // the button offers something else, but shows there is more: go through the rest with the d-pad
      if (!ok() && G.others?.some((o) => (match instanceof RegExp ? match.test(o.label) : typeof match === 'function' ? match(o) : o.label === match))) { for (let k = 0; k < 5 && !ok() && G.others; k++) { yield* press(15, 0.08); yield* wait(0.12); } if (D) D.cycled++; }
      if (ok()) { const was = G.prompt.label; yield* press(0); D && D.presses++; yield* wait(0.05); return 'ok' + (was ? '' : ''); }
      const p = spotOf(target); if (!p) return 'lost';
      if (wrongT > 1.4) { D && D.wrong++; note('prompt', `wanted “${want}”, had “${wrong}” ${flat(p, P.pos).toFixed(1)} m away`); }
      // take a step round it and try again
      const a = Math.atan2(P.pos.x - p.x, P.pos.z - p.z) + (n % 2 ? -1 : 1) * 1.2, q = p.clone(); q.x += Math.sin(a) * 1.4; q.z += Math.cos(a) * 1.4;
      yield* go(q, { reach: 0.5, max: 4 });
    }
    note('fail', `could not get “${want}”`); D && D.fails++;
    return 'fail';
  }

  /* ---------------- over the roofs ---------------- */
  // the way is worked out (tools/roofs.js), the hands are not: she aims a little off, and presses early or late
  const MV = P.move; let net = null; const roofs = () => (net ||= window.__buildRoofs({ step: 1 }));
  const HAND = { helpful: { aim: 0.05, press: 0.05, forget: 0, look: 0.15 }, average: { aim: 0.09, press: 0.11, forget: 0.05, look: 0.3 }, careless: { aim: 0.17, press: 0.2, forget: 0.16, look: 0.5 } }[cfg.mode];
  const steer = (yaw, mag = 1) => { const rel = wrap(yaw - (G.cam.yaw + Math.PI)); stick(-Math.sin(rel) * mag, -Math.cos(rel) * mag); look(Math.abs(rel) > 0.9 ? Math.max(-0.8, Math.min(0.8, -rel)) : 0, 0); };
  /** Up from the street to where a climb starts: some are in the gardens, over the wall. */
  function* toFoot(c) {
    const f = c.foot, a = Math.abs(f.x) > Math.abs(f.z), q = G.world.inWalkable(f.x, f.z, 0.1) ? null : new THREE.Vector3(a ? f.x : Math.sign(f.x) * 1.7, 0, a ? Math.sign(f.z) * 1.7 : f.z);
    if (P.pos.y < 0.3 && (q ? flat(P.pos, f) > 2.6 || G.world.inWalkable(P.pos.x, P.pos.z, 0) : flat(P.pos, f) > 1)) { const r = yield* go(q || f, { reach: q ? 0.7 : 0.6, max: 40, calm: true }); if (!['ok'].includes(r)) return r; }
    if (q) { const t0 = now(); let t = 0; while (flat(P.pos, f) > 0.75 && now() - t0 < 9) { steer(Math.atan2(f.x - P.pos.x, f.z - P.pos.z)); set(7, flat(P.pos, f) > 1.6 ? 1 : 0); if (now() - t0 > 1.6 && now() > t) { t = now() + 0.8; set(1, 1); yield* wait(0.08); set(1, 0); } yield; } rest(); }
    return 'ok';
  }
  /** Over the roofs to a point. done(): stop early. */
  function* over(dest, { done = null, max = 150 } = {}) {
    const N = roofs(), t0 = now(); let tries = 0, st = { falls: 0, slips: 0, jumps: 0, short: 0 }; const s0 = { ...MV.stats }, here = () => (MV.high || (!G.world.inWalkable(P.pos.x, P.pos.z, 0) && P.pos.y > -1));
    const out = (r) => { rest(); set(1, 0); st.falls = MV.stats.falls - s0.falls; st.slips = MV.stats.slips - s0.slips; st.t = now() - t0; return Object.assign(st, { r }); };
    while (tries++ < 12) {
      if (done?.()) return out('ok'); if (now() - t0 > max) return out('time'); const d = spotOf(dest); if (!d) return out('lost');
      let from = P.pos.clone(), legs = null;
      if (P.pos.y < 1.2) { // the nearest way up that leads there quickest
        let best = null, bc = 1e9; for (const [c, h] of N.heads) { if (c.open || c.foot.y > 0.2) continue; const f = N.nodes.find((n) => n.tag === c.id + ':foot'), q = N.path(f, d); if (!q) continue; const w = flat(P.pos, c.foot) / 3.6 + q.cost + (!G.world.inWalkable(P.pos.x, P.pos.z, 0) && flat(P.pos, c.foot) > 4 ? 9 : 0); void h; if (w < bc) { bc = w; best = [c, q]; } }
        if (!best) return out('no way'); const r = yield* toFoot(best[0]); if (r !== 'ok') { if (r === 'over') return out(r); continue; } legs = best[1].legs;
      } else { const q = N.path({ x: from.x, y: from.y, z: from.z }, d); if (!q) return out('no way'); legs = q.legs; }
      let off = false, wob = 0, seen = 0; void here;
      for (let i = 0; i < legs.length && !off; i++) {
        const L1 = legs[i], next = legs[i + 1]; if (L1.how === 'walk' && next?.how === 'walk' && !(L1.e.to.tag || next.e.to.tag) && Math.abs(L1.y - next.y) < 0.6 && i % 2 === 0) continue; // people cut corners
        const lt = now(); let pressed = false, tEdge = 0, stuckAt = P.pos.clone(), stuckT = now();
        const fell = () => P.pos.y < Math.min(L1.y, L1.from.y) - 1.7 && !['climb', 'down', 'rope'].includes(L1.how) && P.state === 'free';
        while (true) {
          if (G.dialog) return out('dialog'); if (G.fadeTo || G.ended || P.state === 'collapsed') return out('over'); if (done?.()) return out('ok'); if (now() - t0 > max) return out('time');
          if (cfg.trace && now() > (st.tr || 0)) { st.tr = now() + 1; L.push(`  . ${(now() - t0).toFixed(1)}s ${L1.how} to ${L1.x.toFixed(1)},${L1.y.toFixed(1)},${L1.z.toFixed(1)} at ${P.pos.x.toFixed(1)},${P.pos.y.toFixed(1)},${P.pos.z.toFixed(1)} ${P.state}/${MV.mode}`); }
          if (now() > seen) { seen = now() + 0.35; wob = gauss() * HAND.aim; }
          const dd = flat(P.pos, L1); if (P.state === 'free' && fell()) { off = true; st.short++; break; }
          if (now() - lt > 7 + (L1.e.cost || 1) * 2.5) { off = true; note('roof', `gave up on a ${L1.how}${L1.e.c ? ' ' + L1.e.c.id : ''} from ${L1.from.x.toFixed(1)},${L1.from.y.toFixed(1)},${L1.from.z.toFixed(1)} to ${L1.x.toFixed(1)},${L1.y.toFixed(1)},${L1.z.toFixed(1)}; at ${P.pos.x.toFixed(1)},${P.pos.y.toFixed(1)},${P.pos.z.toFixed(1)} ${P.state}/${MV.mode} hint ${MV.look()}`); break; }
          const toward = Math.atan2(L1.x - P.pos.x, L1.z - P.pos.z);
          if (L1.how === 'walk') { if (dd < (L1.e.to.tag === 'span' || next?.how !== 'walk' ? 0.4 : 0.75) && Math.abs(P.pos.y - L1.y) < 1) break; steer(toward + (dd > 1 ? wob : 0), dd < 0.8 ? 0.6 : 1); set(7, dd > 0.7 && P.energy > 0.17 ? 1 : 0); }
          else if (L1.how === 'jump') {
            const [ex, ez] = L1.e.from, ed = Math.hypot(ex - P.pos.x, ez - P.pos.z);
            if (P.state === 'free' && dd < 1.1 && Math.abs(P.pos.y - L1.y) < 0.9) break; if (P.state === 'move') { st.jumps += pressed === true ? 1 : 0; if (pressed === true) pressed = 'air'; set(1, 0); steer(L1.e.yaw); set(7, 1); if (MV.mode === 'climb') { steer(MV.c.yaw); if (L1.e.c && L1.e.c !== MV.c) { off = true; break; } } yield; continue; }
            if (pressed === 'air') { if (Math.abs(P.pos.y - L1.y) < 1.2 && dd < 3) break; off = true; break; }
            if (!tEdge) tEdge = 0.35 + gauss() * HAND.press * 4.2; // metres before the edge she means to press at
            if (ed > 0.9 && !pressed) steer(Math.atan2(ex - P.pos.x, ez - P.pos.z) + wob * 0.6); else steer(L1.e.yaw + wob); set(7, rnd() < HAND.forget * 0.02 ? 0 : 1);
            if (!pressed && (ed < tEdge || MV._edge(P.body.yaw, 1.5) < tEdge)) { pressed = true; if (rnd() > HAND.forget) { set(1, 1); const u = now() + 0.09; while (now() < u) yield; set(1, 0); } }
            if (now() - lt > 2.4 && P.state === 'free' && (!L1._again || now() > L1._again)) { L1._again = now() + 1; steer(L1.e.yaw); set(1, 1); const u = now() + 0.09; while (now() < u) yield; set(1, 0); }
          } else if (L1.how === 'up') { if (P.state === 'free' && Math.abs(P.pos.y - L1.y) < 0.7 && dd < 1.2) break; steer(L1.e.yaw + wob * 0.4); set(7, 1); if (P.state === 'free' && now() - lt > HAND.look && (!L1._t || now() > L1._t)) { L1._t = now() + 0.7; set(1, 1); const u = now() + 0.09; while (now() < u) yield; set(1, 0); } }
          else if (L1.how === 'climb' || L1.how === 'down') {
            const c = L1.e.c, up = L1.how === 'climb', end = up ? c.head : c.foot; if (P.state === 'free' && Math.abs(P.pos.y - end.y) < 0.8 && flat(P.pos, end) < 1.5 && now() - lt > 0.5) break;
            if (P.state === 'free') { const s1 = up ? c.foot : c.head, ds = flat(P.pos, s1); if (ds > 0.5) steer(Math.atan2(s1.x - P.pos.x, s1.z - P.pos.z), 0.6); else steer(up ? c.yaw : c.yaw + Math.PI, 0.35); set(7, 0); if (ds < 0.95 && now() - lt > HAND.look && (!L1._t || now() > L1._t)) { L1._t = now() + 0.8; steer(up ? c.yaw : c.yaw + Math.PI, 0.9); yield; set(1, 1); const u = now() + 0.09; while (now() < u) yield; set(1, 0); } }
            else { steer(up ? c.yaw : c.yaw + Math.PI); if (c.kind !== 'lift') set(7, 1); }
          } else if (L1.how === 'rope') {
            const r = L1.e.r; if (P.state === 'free' && dd < 3 && now() - lt > 1.2) break;
            if (P.state === 'free') { const ax = r.a.x - Math.sin(r.yaw) * 0.4, az = r.a.z - Math.cos(r.yaw) * 0.4, ds = Math.hypot(ax - P.pos.x, az - P.pos.z); if (ds > 0.7) steer(Math.atan2(ax - P.pos.x, az - P.pos.z)); else steer(r.yaw, 0.35); set(7, 0); if (ds < 1.0 && (!L1._t || now() > L1._t)) { L1._t = now() + 0.9; set(1, 1); const u = now() + 0.09; while (now() < u) yield; set(1, 0); } }
          }
          if (P.state === 'free' && now() - stuckT > 1.5) { if (flat(P.pos, stuckAt) < 0.25 && L1.how === 'walk') { off = true; st.stuck = (st.stuck || 0) + 1; note('roof', `stuck walking to ${L1.x.toFixed(1)},${L1.y.toFixed(1)},${L1.z.toFixed(1)} at ${P.pos.x.toFixed(1)},${P.pos.y.toFixed(1)},${P.pos.z.toFixed(1)}`); steer(rnd() * 6); set(7, 0); yield* wait(0.5); break; } stuckAt.copy(P.pos); stuckT = now(); }
          yield;
        }
        set(1, 0);
      }
      if (!off) { if (!done) return out('ok'); const t = now(); while (now() - t < 1.4 && !done() && P.state !== 'move') { const q = spotOf(dest); if (!q) break; steer(Math.atan2(q.x - P.pos.x, q.z - P.pos.z), 0.7); set(7, 0); yield; } }
      while (P.state === 'move') { steer(MV.mode === 'climb' ? MV.c.yaw : MV.yaw); yield; } rest(); yield* wait(HAND.look);
    }
    return out('gave up');
  }
  /** Whatever is going on up there: to the mark, and A when it says so. */
  function* caper() {
    const H = G.high, r0 = H.run; if (!r0) return null; const t0 = now(), s0 = { ...MV.stats }; let n = 0;
    while (H.run === r0 && n++ < 900 && now() - t0 < 260) {
      if (G.dialog) { yield* scene(); continue; } if (G.fadeTo) { yield; continue; }
      const label1 = G.prompt?.label || ''; if (MV.high && /^(Take the letter|Listen at|Tell Corra|Put your)/.test(label1)) { yield* wait(MODE.react); yield* press(0); yield* wait(0.3); continue; }
      if (/^Hold to free/.test(label1)) { rest(); set(0, 1); const w = now(); while (H.run === r0 && now() - w < 7) yield; set(0, 0); continue; }
      const m = r0.mark || (r0.perch && G.world.birds.b[25].p); if (!m) { yield; continue; }
      if (r0.name === 'Penwick') { // along with them, a little ahead, wherever there is roof
        if (P.pos.y < 2) { const c = MV.R.climbs.find((q) => q.id === 'tallow'); yield* over(c.head, { max: 20 }); continue; }
        const a = Math.atan2(m.x, m.z), q = new THREE.Vector3(Math.sin(a) * 21.5, 9, Math.cos(a) * 21.5); if (flat(P.pos, q) > 3 && flat(P.pos, m) > 7) yield* over(q, { max: 14, done: () => flat(P.pos, m) < 7 || r0.name !== 'Penwick' }); else { rest(); yield* wait(0.6); } continue;
      }
      if (r0.name === 'The clock' && cfg.mode !== 'careless') { /* they read the bar */ }
      if (m.y < 1.3) { if (cfg.trace) L.push(`  bird ${m.x.toFixed(1)},${m.y.toFixed(1)},${m.z.toFixed(1)} me ${P.pos.x.toFixed(1)},${P.pos.y.toFixed(1)},${P.pos.z.toFixed(1)} ${P.state} t${G.world.birds.b[25].t}`); const d0 = m.clone(); yield* go(d0, { reach: 2.0, max: 20, calm: true, run: false, done: () => m.distanceTo(d0) > 1 || flat(P.pos, d0) < 2.1 }); yield* wait(0.4); continue; }
      const k = m.clone(); const res = yield* over(() => (H.run === r0 ? r0.mark : null), { max: 120, done: () => H.run !== r0 || !r0.mark || r0.mark.distanceTo(k) > 0.8 || (P.pos.distanceTo(r0.mark) < 1.35 && P.state === 'free') }); if (res.r === 'no way') { note('fail', 'no way over the roofs to ' + r0.name); return null; } yield* wait(0.2);
    }
    rest(); set(0, 0); yield* wait(0.3); if (G.dialog?.panel) yield* scene();
    return { t: now() - t0, falls: MV.stats.falls - s0.falls, slips: MV.stats.slips - s0.slips, leaps: MV.stats.leaps - s0.leaps, left: H.run === r0 };
  }

  /* ---------------- talking ---------------- */
  const label = (o) => o[0].replace(/<[^>]+>/g, '');
  function* choose(i) {
    const d = G.dialog; if (!d?.opts?.[i]) return false;
    if (rnd() < MODE.slip && d.opts.length > 1 && !d.opts.some((o) => /^Let it stand/.test(label(o)))) { const j = (i + 1) % d.opts.length; note('slip', `“${label(d.opts[j])}” instead of “${label(d.opts[i])}”`); i = j; }
    const n = d.opts.length;
    for (let k = 0; k < 12 && G.dialog === d && d.sel !== i; k++) { const down = (i - d.sel + n) % n <= n / 2; yield* press(down ? 13 : 12, 0.07); yield* wait(0.06); }
    if (G.dialog !== d) return false;
    if (G.ui.dialogue.typing) yield* press(0, 0.07);
    yield* press(0, 0.08); D && D.presses++;
    return true;
  }
  function* read() {
    const el = document.querySelector('#dlgText').textContent, w = el.split(/\s+/).length; if (D) D.words += w;
    const t = now() + el.length / MODE.cps * (cfg.mode === 'careless' ? 0.6 : 0.85) + 0.3, d = G.dialog;
    while (now() < t && G.dialog === d) yield;
  }
  const best = (opts) => { for (const re of LIKE) { const i = opts.findIndex((o) => re.test(label(o))); if (i >= 0) return i; } return 0; };
  /** Read pages and answer until this scene or panel is over. */
  function* scene(max = 60) {
    let n = 0;
    while (G.dialog && (C.run || G.dialog.panel) && n++ < max) {
      yield* read();
      const d = G.dialog; if (!d) return;
      if (!d.opts?.length) { yield* wait(0.2); continue; }
      if (!(yield* choose(best(d.opts)))) yield* wait(0.1);
      yield* wait(0.1);
    }
  }
  function* leave() { let n = 0; while (G.dialog && n++ < 6) { yield* press(1); yield* wait(0.15); } }
  /** Start a conversation with someone. */
  const promptOn = (c) => (p) => p.who === c;
  function* talkTo(c) {
    if (!c || c.stopped || !c.awake || c.state === 'rundown') return 'lost';
    for (let k = 0; k < 3; k++) {
      const r = yield* use(Object.assign(() => (c.awake ? c.pos : null), { who: c, called: c.name }), promptOn(c), { max: 60, tries: 3 });
      if (r === 'dialog' && G.dialog?.c !== c) { yield* scene(); yield* leave(); continue; }
      if (r !== 'ok' && r !== 'dialog') return r;
      if (!G.dialog) { yield* wait(0.2); if (!G.dialog) { note('dead', `pressed A for ${c.name}: nothing. prompt ${G.prompt?.label}, player ${P.state}, wait ${G.wait?.on}, busy ${A.busy}, owner ${A.owner}, ${c.state}`); continue; } }
      if (G.dialog.c === c) { yield* read(); return 'ok'; }
      note('prompt', `talked to ${G.dialog.c ? G.dialog.c.name : 'a panel'} instead of ${c.name}`); D && D.wrong++; yield* leave();
    }
    return 'fail';
  }
  /** Pick an answer by its words. False if it isn't offered. */
  function* say(re) {
    const d = G.dialog; if (!d?.opts) return false;
    const i = d.opts.findIndex((o) => (re instanceof RegExp ? re.test(label(o)) : label(o) === re));
    if (i < 0) { const k = d.opts.findIndex((o) => /^Ask something else/.test(label(o))); if (k < 0) return false; yield* choose(k); yield* wait(0.12); return yield* say(re); }
    const want = label(d.opts[i]); yield* choose(i); yield* wait(0.12); if (G.dialog) yield* read(); return want;
  }
  const gaveUp = new Map();
  const tired = (k) => (gaveUp.get(k) || 0) >= 3;
  const fail = (k, why) => { gaveUp.set(k, (gaveUp.get(k) || 0) + 1); if (D) D.retries++; note('retry', `${k}: ${why}`); };

  /** A scene has sent her off to do something (sides/play.js): do it, and read what came of it. */
  function* errandOf(b) {
    const t0 = now(); while (C.away && now() - t0 < 300) {
      if (G.dialog) { yield* scene(); continue; }
      if (A.rhythm.run) { note('side', `${b.id}: winding`); yield* rhythm(); continue; }
      if (G.high?.run && !G.high.run.perch) { const r = yield* caper(); note('side', `${b.id}: climb ${JSON.stringify(r)}`); continue; }
      // (a fight is played outside this script: see __fightFrame, in the loop that runs it)
      yield;
    }
    if (C.away) note('fail', `${b.id}: still away after 300 s`); if (G.dialog) yield* scene();
  }

  /* ---------------- the day's goals ---------------- */
  function* doBeat(b) {
    const c = b.who && C.c(C.whoKey(b));
    if (b.scene && c) {
      if (c.state === 'inside' || c.state === 'door-out') return 'later'; // on their way
      const lab = typeof b.label === 'function' ? b.label(C.S, C) : b.label;
      const r = yield* talkTo(c); if (r !== 'ok') return r;
      if (!(yield* say(lab))) { note('fail', `${b.id}: “${lab}” is not offered by ${c.name}; has ${G.dialog?.opts?.map(label).join(' | ')}`); D.fails++; yield* leave(); return 'fail'; }
      yield* scene(); if (C.away) yield* errandOf(b); yield* leave(); yield* settle(); if (G.high?.run && !G.high.run.perch) { const c1 = yield* caper(); D.capers.push(`${b.id}:${C.S[b.id]}`); note('caper', `${b.id}: ${C.S[b.id]} ${JSON.stringify(c1)}`); } return 'ok';
    }
    if (b.scene && b.place) { const r = yield* use(C.spot(b.place).pos, b.label); if (r !== 'ok') return r; yield* scene(); if (C.away) yield* errandOf(b); yield* leave(); yield* settle(); return 'ok'; }
    const S = C.S;
    switch (b.id) {
      case 'blown': { const l = A.blown.next; return l ? yield* fetchDown(l) : 'ok'; }
      case 'first': { if (A.strays.cur) return yield* stray(); yield* wait(0.5); return 'ok'; }
      case 'round': { const j = G.courier.carrying()[0]; return yield* (j ? deliver(j) : parcel()); }
      case 'table': return yield* sort();
      case 'crate': return yield* crate();
      case 'whistle': { const r = yield* use(G.rooms.home.hookAt, /Look at the whistle/); if (r !== 'ok') return r; yield* wait(0.2); yield* read(); yield* say(/^Take it down/); return 'ok'; }
      case 'crank': return yield* shift();
      case 'oil2': {
        const M1 = G.projects.mender;
        if (M1.carry && M1.carry + M1.delivered >= 3) { const r = yield* talkTo(C.c('fen')); if (r !== 'ok') return r; const ok = yield* say(/^Here’s clock oil/); yield* leave(); return ok ? 'ok' : 'fail'; }
        const m = G.citizens.filter((x) => x.arch === 'merchant' && x.awake && M1.asked[x.dna.id] !== G.day).sort((a, z) => flat(a.pos, P.pos) - flat(z.pos, P.pos))[0]; if (!m) return 'later';
        const r = yield* talkTo(m); if (r !== 'ok') return r; const ok = yield* say(/^Clock oil/); yield* leave(); return ok ? 'ok' : 'fail';
      }
      case 'lamps2': return yield* lampRun();
      case 'winding10': case 'winding40': case 'winding90': {
        if (G.hour < 11.9) return 'later';
        yield* go(new THREE.Vector3(3.5, 0, 6), { reach: 0.8 }); idle = true; while (C.open(b) && G.hour < 12.7 && !G.dialog) yield; idle = false; return S.done[b.id] ? 'ok' : 'fail';
      }
      case 'fall': { const co = C.c('corra'); if (A.rescue.cur) return yield* rescue(); if (co.state === 'rundown') return yield* rescue(); yield* go(co, { reach: 4, max: 40, done: () => co.state === 'rundown' || flat(co.pos, P.pos) < 3 }); yield* wait(1.2); return 'ok'; }
      case 'effects': { const c1 = C.effectsLeft().map((k) => C.c(k)).find((x) => x.awake); if (!c1) return 'later'; const r = yield* talkTo(c1); if (r !== 'ok') return r; const ok = yield* say(/ left you /); yield* leave(); return ok ? 'ok' : 'fail'; }
      case 'crew': { const c1 = G.citizens.filter((x) => x.awake && x.state !== 'rundown' && !S.pledged.includes(C.key(x)) && S.asked?.[C.key(x)] !== G.day).sort((a, z) => z.trust - a.trust || flat(a.pos, P.pos) - flat(z.pos, P.pos))[0]; if (!c1) return 'later'; const r = yield* talkTo(c1); if (r !== 'ok') return r; const ok = yield* say(/^Will you take hold/); yield* leave(); return ok ? 'ok' : 'fail'; }
      case 'turn': {
        if (G.quest.stage < 2) return yield* winder();
        if (G.quest.stage !== 3) return 'later';
        if (G.day < 100 && G.hour < 11.95) return 'later';
        const r = yield* use(G.world.winder.stand, 'Turn the hand-winder'); if (r !== 'ok') return r;
        yield* rhythm(); yield* settle(); return G.quest.stage === 4 ? 'ok' : 'fail';
      }
      case 'collect': { const c1 = G.citizens.filter((x) => x.awake && x.state !== 'rundown' && x.trust >= 2 && !S.last[C.key(x)]).sort((a, z) => flat(a.pos, P.pos) - flat(z.pos, P.pos))[0]; if (!c1) return 'later'; const r = yield* talkTo(c1); if (r !== 'ok') return r; const ok = yield* say(/^Last post\. Anything/); yield* leave(); return ok ? 'ok' : 'fail'; }
      case 'deliver': {
        const f = C.lastHeld().map((k) => [k, C.lastTo(k)]).filter(([, c1]) => c1.stopped || c1.awake).sort((a, z) => flat(C.whereabouts(a[1]), P.pos) - flat(C.whereabouts(z[1]), P.pos))[0]; if (!f) return 'later';
        if (f[1].stopped) return yield* use(G.courier.restingPlace(f[1]).pos, /letter/);
        const r = yield* talkTo(f[1]); if (r !== 'ok') return r; const ok = yield* say(new RegExp('^Last post, from ' + C.first(f[0]))); yield* leave(); return ok ? 'ok' : 'fail';
      }
      default: note('fail', `don’t know how to do ${b.id}`); return 'fail';
    }
  }
  function* settle() { let n = 0; while ((G.fadeTo || G.ui.notices.holding || (P.state !== 'free' && P.state !== 'seated')) && !G.dialog && n++ < 900) yield; if (G.dialog?.panel) yield* scene(); }

  /* ---------------- everything else there is to do ---------------- */
  function* rescue() {
    const R = A.rescue, c = R.cur?.c; if (!c) { yield* wait(0.4); return 'ok'; }
    const t0 = now(), limit = R.cur.limit;
    const r = yield* go(c, { calm: true, reach: 0.1, max: 60, done: () => !R.cur || /Hold to wind/.test(G.prompt?.label || '') });
    if (R.cur && r === 'ok') { yield* wait(MODE.react * 0.5); set(0, 1); let n = 0; while (R.cur && n++ < 600) { if (cfg.mode === 'careless' && n === 40) { set(0, 0); yield* wait(0.4); set(0, 1); } yield; } set(0, 0); }
    const won = c.state !== 'inside' && !G.events.isCarried(c, G.hour);
    D.rescues.push(won ? 1 : 0); note('rescue', `${c.name}: ${won ? 'in time' : 'too late'}, ${(now() - t0).toFixed(1)} of ${limit.toFixed(1)} s`);
    yield* wait(1.2); return 'ok';
  }
  function* rhythm() {
    let n = 0; while (!A.rhythm.run && n++ < 60) yield;
    const r = A.rhythm.run; if (!r) return 'fail';
    // each beat gets one press, early or late by a human amount; the odd one is missed altogether
    const plan = r.beats.map((b) => b.at + gauss() * MODE.beat + (rnd() < MODE.beat * 0.4 ? 9 : 0) - 0.01).sort((a, b) => a - b);
    let k = 0, up = 0;
    while (A.rhythm.run === r) { if (up && now() > up) { set(0, 0); up = 0; } if (k < plan.length && r.t >= plan[k]) { k++; if (up) { set(0, 0); yield; } set(0, 1); up = now() + 0.05; } yield; }
    set(0, 0); note('rhythm', `score best ${A.rhythm.best.toFixed(2)}`); yield* wait(0.4); return 'ok';
  }
  function* shift() { const r = yield* use(new THREE.Vector3(4.05, 0, 0.75), /winding shift at the crank/); if (r !== 'ok') return r; return yield* rhythm(); }
  function* lampRun() {
    const LR = A.lamprun; if (!LR.offering) return 'later';
    if (!LR.run) { const w = G.projects.watchC; const r = yield* talkTo(w); if (r !== 'ok') return r; if (!(yield* say(/runner tonight/))) { yield* leave(); return 'fail'; } yield* say(/Give me the flame/); yield* wait(0.5); }
    if (!LR.run) return 'fail';
    const t0 = now(), N = LR.tonight.route.length;
    let least = 1; const flame = () => { if (LR.run) least = Math.min(least, LR.run.flame / LR.run.cap); return false; };
    while (LR.run) {
      const left = LR.tonight.route.filter((i) => !LR.tonight.lit.includes(i));
      // a careful player follows the pointer, the others run for whichever looks nearest
      const i = cfg.mode === 'helpful' ? LR.run.next ?? left[0] : [...left].sort((a, b) => flat(LR.lamps[a], P.pos) - flat(LR.lamps[b], P.pos))[0];
      const at0 = LR.run.at.get(i); if (!at0) break;
      const n0 = LR.tonight.lit.length;
      yield* go(at0, { calm: true, reach: 0.1, max: 40, done: () => flame() || !LR.run || LR.tonight.lit.length > n0 || /Rekindle/.test(G.prompt?.label || '') });
      if (!LR.run) break; yield* wait(MODE.react * 0.4); if (/Rekindle/.test(G.prompt?.label || '')) yield* press(0); yield* wait(0.05);
    }
    D.lamp = `${LR.tonight?.lit.length}/${N}`; note('lamps', `${D.lamp} in ${(now() - t0).toFixed(0)} s, ${LR.tonight?.done}${G.weather.level > 0.3 ? ', wet' : ''}, flame ${Math.round(100 * least)}% at its lowest`); yield* wait(0.5); return 'ok';
  }
  // someone who wouldn't part with a thing for Brann: worth going out of the way for
  const wary = (c) => (G.quest.wary?.().includes(c) && Object.keys(G.quest.refused || {}).some((id) => G.quest.holder(PARTS.find((p) => p.id === id)) === c) ? 30 : 0);
  function* parcel() {
    const j = G.courier.jobs.filter((q) => q.state === 'offered' && q.day === G.day && !tired(q.id) && J.fits(q)).map((q) => [q, G.courier.byId(q.from)]).filter(([, c]) => c.awake && c.state !== 'rundown').sort((a, b) => flat(a[1].pos, P.pos) - wary(a[1]) - flat(b[1].pos, P.pos) + wary(b[1]))[0];
    if (!j) return 'later';
    const r = yield* talkTo(j[1]); if (r !== 'ok') { fail(j[0].id, r); return r; }
    if (yield* say(/^Anything to deliver/)) yield* say(/I’ll take it/); else fail(j[0].id, 'no option');
    yield* leave(); return 'ok';
  }
  /** The sorting table, by pad: what goes in the bag, in what order, what is mended first, what Tamsin takes. */
  const PRI = (j) => (j.turn ? 9 : 0) + (j.hot ? 6 : 0) + (j.by ? 5 : 0) + (j.due <= G.day ? 3 : 0) + (J.through(j) ? 2 : 0) + (j.piece ? 2 : 0) - (j.size >= 4 ? 3 : 0) - (j.anon ? 1 : 0);
  function* focusOn(id) { const D = J.desk; for (let k = 0; k < 24 && D.sel !== id && G.dialog; k++) { const all = [...document.querySelectorAll('#desk .it')], b = all.find((e) => e.dataset.id === id), a = all.find((e) => e.dataset.id === D.sel); if (!b || !a) return false; const ax = a.getBoundingClientRect(), bx = b.getBoundingClientRect(); yield* press(Math.abs(ax.left - bx.left) > 40 ? (bx.left > ax.left ? 15 : 14) : bx.top > ax.top ? 13 : 12, 0.07); yield* wait(0.05); } return D.sel === id; }
  function* sort(back) {
    if (!J.table().length && !J.told.table && G.day !== 2) return 'later';
    const r = yield* use(G.rooms.home.deskAt, /^(Sort the post|Look over the sorting table)/); if (r !== 'ok') return r; yield* wait(0.3); if (!G.dialog?.screen) return 'fail';
    const D = J.desk, t0 = now(); yield* wait(document.querySelector('#desk').textContent.split(/\s+/).length / MODE.cps * 2.2); sorted.set(G.day, (sorted.get(G.day) || 0) + 1);
    if (cfg.mode !== 'careless') for (const j of J.table().filter((q) => q.stopped && !q.mended)) if (yield* focusOn(j.id)) { yield* press(2); yield* mend(); }
    if (J.gains.has('tamsin')) { const j = J.table().filter((q) => J.canSend(q)).sort((a, b) => J.size(b) - J.size(a))[0]; if (j && (yield* focusOn(j.id))) { yield* press(3, 0.15); yield* wait(0.2); note('tamsin', j.item); } }
    let list = J.table().filter((q) => !tired(q.id)).sort((a, b) => PRI(b) - PRI(a)); if (cfg.mode === 'careless') list = list.slice(0, 2);
    // near ones one after another, whatever is in a hurry first
    let room = J.cap - J.used; list = list.filter((j) => (room >= J.size(j) ? ((room -= J.size(j)), true) : false)); const seq = []; let at = G.home.door.outside; while (list.length) { list.sort((a, b) => cost(a, at) - cost(b, at)); const j = list.shift(); seq.push(j); at = J.whereTo(j); }
    for (const j of seq) { yield* wait(MODE.react + 0.5); if (yield* focusOn(j.id)) yield* press(0); yield* wait(0.1); }
    note('sorted', `${seq.length} in the bag of ${seq.length + J.table().length}, ${J.used}/${J.cap}, ${(now() - t0).toFixed(0)} s: ${J.carrying().map((j) => j.item + (J.state(j) ? ` [${J.state(j)}]` : '')).join('; ')}`);
    yield* press(1); yield* wait(0.3); while (G.dialog?.screen) { yield* press(1); yield* wait(0.3); } return 'ok';
  }
  const cost = (j, at) => flat(J.whereTo(j), at) - (j.turn || j.hot ? 40 : j.by ? 25 : 0) + (j.anon ? 60 : 0), sorted = new Map();
  /** The bench: reads the picture the way a person would, and turns the stick. */
  function* mend() {
    yield* wait(0.4); const M = J.desk.mend; const t0 = now(); let slip0 = 0;
    while (M.run && now() - t0 < 90) {
      const R = M.run; slip0 = R.slips; if (R.phase === 'done') { yield* wait(1); yield* press(0); yield* wait(0.2); continue; }
      const p = R.parts[R.i];
      if (R.phase === 'carry') { yield* wait(MODE.react); const w = rnd() < MODE.beat ? R.parts.find((q) => !q.seat && q !== p) || p : p; let n = 0; while (M.run === R && R.phase === 'carry' && n++ < 200) { const dx = w.x - R.x, dy = w.y - R.y, d = Math.hypot(dx, dy); if (d < 20) break; const k = Math.min(1, d / 90 + 0.25); stick((dx / d) * k, (dy / d) * k); yield; } stick(0, 0); yield* wait(0.25); yield* press(0); yield* wait(0.1); continue; }
      if (R.phase === 'turn') { let a = 0, n = 0; while (M.run === R && R.phase === 'turn' && n++ < 600) { const e = wrap(R.a - p.want); if (Math.abs(e) < 0.08 + MODE.aim * 0.4) break; a += -Math.sign(e) * Math.min(5, 1.5 + Math.abs(e) * 3) * dt; stick(Math.cos(a), Math.sin(a)); yield; } stick(0, 0); yield* wait(MODE.react); yield* press(0); yield* wait(0.1); continue; }
      if (R.phase === 'wind') { let a = 0, n = 0; while (M.run === R && R.phase === 'wind' && R.wind < 0.86 && n++ < 1500) { a += 6 * dt; stick(Math.cos(a), Math.sin(a)); yield; } stick(0, 0); yield* wait(0.1); yield* press(0); yield* wait(0.15); continue; }
      if (R.phase === 'hold') { set(0, 1); yield* wait(1.7); set(0, 0); yield* wait(0.1); continue; }
      yield;
    }
    note('mend', `${(now() - t0).toFixed(0)} s, ${slip0} slips`); if (D) D.mends = (D.mends || 0) + 1;
  }
  function* crate() { const r = yield* use(G.rooms.home.deskAt, /^(Open the crate|Look through the dead letters)/); if (r !== 'ok') return r; yield* wait(0.3); if (!G.dialog?.screen) return 'fail'; yield* wait(6 * 22 / MODE.cps); const d = J.dead.left.filter((x) => !x.last || true)[0]; if (d && (yield* focusOn(d.id))) { yield* press(0); yield* wait(0.3); } let n = 0; while (G.dialog && n++ < 40) { if (G.dialog.screen) yield* press(1); else yield* scene(); yield* wait(0.3); } return 'ok'; }
  /** While talking to somebody anyway: the dead letter, a letter with no name on it, and good turns. */
  function* aside(c) {
    if (!G.dialog || cfg.mode === 'careless') return; const k = C.key(c), d = J.dead.inBag;
    if (d && !d.last) { const s = J.dead.st(d.id), sure = J.dead.thought(d) || Object.keys(s.asked).length >= 6; if (sure && d.who.includes(k)) { if (yield* say(/^Take out the dead letter/)) { yield* say(/^I think it’s for you/); yield* scene(); note('dead', `${d.id} → ${c.name}`); return 'gone'; } } else if (!s.asked[k] && (yield* say(/^Take out the dead letter/))) { if (rnd() < 0.08) { yield* say(/^I think it’s for you/); note('dead', `${d.id}: a wrong guess, ${c.name}`); } else yield* say(/^Do you know anything/); } }
    for (const j of J.carrying().filter((q) => q.anon && !(q.asked || []).includes(k))) if (j.to === c.dna.id || rnd() < 0.1) yield* say(new RegExp('^Is this you'));
    if (yield* say(/^My boots are letting in/)) { yield* say(/^Stand on that/); yield* wait(4); note('gain', 'boots'); return 'gone'; }
    if (yield* say(/^I can’t get everything/)) { yield* say(/^Breathe out/); note('gain', 'bag'); }
    if (yield* say(/^Is there a quicker way/)) note('gain', 'cellar');
  }
  /** The person the dead letter is for, once she is fairly sure; or somebody who hasn't been asked. */
  function* dead() {
    const d = J.dead.inBag; if (!d || d.last || cfg.mode === 'careless' || (D.dead || 0) >= (cfg.mode === 'helpful' ? 4 : 2)) return 'later'; const s = J.dead.st(d.id), up = (k) => { const c = C.c(k); return c && c.awake && !c.stopped && c.state !== 'rundown' && !tired('dl' + k) ? c : null; };
    const sure = J.dead.thought(d) || Object.keys(s.asked).length >= 6, k = sure ? d.who.find((x) => up(x) && s.half !== x) : Object.keys(d.ask).find((x) => up(x) && !s.asked[x] && rnd() < 0.8); if (!k) return 'later'; D.dead = (D.dead || 0) + 1; const r = yield* talkTo(up(k)); if (r !== 'ok') { fail('dl' + k, r); return r; } yield* aside(C.c(k)); yield* leave(); return 'ok';
  }
  function* deliver(j) {
    const c = G.courier.byId(j.to);
    // everybody she wants at once: the whistle, if there are two of them out there
    if (!G.room && J.gains.has('whistle') && J.round.cool <= 0 && cfg.mode !== 'careless' && !J.carrying().some((q) => q.quiet) && J.carrying().filter((q) => { const t = J.byId(q.to); return !q.anon && !J.through(q) && t.awake && !t.busy && t.pos.distanceTo(P.pos) < 22; }).length >= 1 && rnd() < 0.6) { yield* press(13); D.whistles = (D.whistles || 0) + 1; yield* wait(1.4); }
    if (j.anon) { if (!c.awake || c.stopped) return 'later'; let w = c; if (!(j.asked || []).length && rnd() < 0.4) w = G.citizens.filter((x) => x.awake && x !== c && x.state !== 'rundown').sort((a, b) => flat(a.pos, P.pos) - flat(b.pos, P.pos))[0] || c; const r = yield* talkTo(w); if (r !== 'ok') { fail(j.id, r); return r; } if (!(yield* say(/^Is this you/))) fail(j.id, 'no option'); yield* leave(); return 'ok'; }
    if (J.through(j)) { const b = c.home ? c.home.door.stand : J.things.boxes.get(J.slotOf(c)), r = yield* use(b, /^(Post|Put) /); if (r !== 'ok') fail(j.id, `slot: ${r}`); return r; }
    if (j.quiet && c.awake) { const w = J.byId(j.quiet), t = now(); if (J.round.sees(w, c.pos)) { idle = true; while (J.round.sees(w, c.pos) && now() - t < (cfg.mode === 'helpful' ? 14 : 5) && !G.dialog) yield; idle = false; note('quiet', `waited ${(now() - t).toFixed(0)} s for ${w.name} to look away`); } }
    if (!c.stopped && c.state === 'inside' && c.home && (j.sign || j.quiet || j.turn || j.piece || cfg.mode === 'helpful')) { const r = yield* use(() => (c.state === 'inside' ? c.home.door.stand : null), /^Knock for/); if (r === 'lost') { yield* wait(0.5); return 'ok'; } if (r !== 'ok') { fail(j.id, r); return r; } const t = now(); while (now() - t < 9 && !(c.awake && ['hold', 'idle', 'walk'].includes(c.state))) yield; if (!c.awake) { fail(j.id, 'nobody came'); return 'fail'; } yield* wait(0.6); }
    if (j.turn && c.state === 'rundown') { const r = yield* use(c, /the turn in the tin/); if (r !== 'ok') fail(j.id, r); return r; }
    if (c.stopped) return yield* use(G.courier.restingPlace(c).pos, /^Leave /);
    if (c.state === 'inside') { if (!c.home) return 'later'; const r = yield* use(() => (c.state === 'inside' ? c.home.door.stand : null), /^Leave .* door$/); if (r === 'lost') { yield* wait(0.3); return 'ok'; } if (r !== 'ok') fail(j.id, r); return r; }
    const r = yield* talkTo(c); if (r !== 'ok') { fail(j.id, r); return r; }
    if (!G.dialog) { fail(j.id, 'the talk ended'); return 'fail'; }
    if (j.piece) { const PL = G.dialog.opts.map(label); const i = PL.findIndex((x) => /^(There’s something for you, from the Watch|I’ve got some post for this side|A letter|There’s a form|There’s a catalogue|This must have got left)/.test(x)); if (i < 0) fail(j.id, 'no piece option: ' + PL.join(' | ')); else { yield* choose(i); yield* wait(0.2); yield* scene(); note('piece', `${j.piece}: ${C.S[{ bundle: 'p_bundle', notice: 'p_notice', rude: 'p_rude', form: 'p_form', seeds: 'p_seeds', thursday: 'p_thursday', after: 'p_after' }[j.piece]]}`); } yield* leave(); return 'ok'; }
    if (!(yield* say(/^Hand over/))) fail(j.id, 'no option'); else if ((yield* aside(c)) === 'gone') return 'ok'; yield* leave(); return 'ok';
  }
  function* errand() {
    const E = G.errands, mine = E.list.filter((e) => !tired(e.id)), by = (id) => E.byId(id);
    const c = (id) => { const q = by(id); return q && q.awake && !q.stopped && q.state !== 'rundown' ? q : null; };
    for (const e of mine) {
      let who = null, re = null;
      if (e.state === 'active' && e.type === 'message') { who = c(e.to); re = new RegExp(`^${first(by(e.from))} `); }
      if (e.state === 'active' && e.type === 'fetch') { who = c(e.to); re = / sent me for /; }
      if (e.state === 'ready') { who = c(e.from); re = /^(Here’s|Is this)/; }
      if (who) { const r = yield* talkTo(who); if (r !== 'ok') { fail(e.id, `${e.type}: ${r}`); return r; } if (!(yield* say(re))) fail(e.id, `${e.type}: no option`); yield* leave(); return 'ok'; }
      if (e.state === 'active' && e.type === 'lost') { const r = yield* use(new THREE.Vector3(e.spot[0], 0, e.spot[1]), /^Pick up/); if (r !== 'ok') fail(e.id, `lost: ${r}`); return r; }
      if (e.state === 'active' && e.type === 'company') {
        const q = by(e.from); if (q.state !== 'seated') continue;
        const s = G.world.stations.filter((x) => x.kind === 'seat' && !x.occupant && flat(x.pos, q.pos) < 3).sort((a, b) => flat(a.pos, q.pos) - flat(b.pos, q.pos))[0]; if (!s && !G.wait) { fail(e.id, 'company: no seat'); return 'fail'; }
        const r = yield* (G.wait ? use(q, /^Keep .* company/) : use(s.approach, /^Sit/)); if (r !== 'ok') { fail(e.id, `company: ${r}`); return r; }
        const t = now() + 20; while (now() < t && e.state === 'active' && !G.dialog && !(A.rescue.cur && wantsRescue()) && !wantsStray()) yield; if (P.state === 'seated') yield* press(1); yield* wait(1); if (e.state === 'active') fail(e.id, 'company: not done after 20 s'); return 'ok';
      }
    }
    if (D.errands >= MODE.errands) return 'later';
    const o = mine.filter((e) => e.state === 'offered' && c(e.from)).sort((a, b) => flat(by(a.from).pos, P.pos) - wary(by(a.from)) - flat(by(b.from).pos, P.pos) + wary(by(b.from)))[0]; if (!o) return 'later';
    const r = yield* talkTo(by(o.from)); if (r !== 'ok') { fail(o.id, r); return r; }
    const lab = E._offerLabel(o); D.errands++;
    if (!(yield* say(lab))) { fail(o.id, 'no option'); yield* leave(); return 'fail'; }
    yield* say(/^(I’ll do it|You’re on)$/);
    if (o.type === 'race') {
      let n = 0; while (!E.race && n++ < 90) yield; if (!E.race) return 'fail';
      const w0 = E.stats.races, t = E.race.target.clone();
      while (E.race && E.race.t < MODE.react * 0.7) yield;
      yield* go(t, { calm: true, reach: 0.2, max: 45, done: () => !E.race }); note('race', `${E.stats.races > w0 ? 'won' : 'lost'}, ${flat(P.pos, t).toFixed(1)} m to go, energy ${P.energy.toFixed(2)}`); D.races.push(E.stats.races > w0 ? 1 : 0); yield* wait(1); return 'ok';
    }
    yield* leave(); return 'ok';
  }
  function* story() {
    const S = G.stories;
    for (const ch of CHAINS) {
      if (!S.available(ch) || tired(ch.id)) continue;
      const s = S.st(ch), step = ch.steps[s.step], o = S.owner(ch), up = (q) => q && q.awake && !q.stopped && q.state !== 'rundown' && !q.busy;
      if (!s.active && s.step > 0) continue;
      let who = null, re = step.label;
      if (step.type === 'talk') { who = S.who(step, ch); if (step.gone && who.stopped) { who = o; re = step.gone.label; } }
      if (step.type === 'collect') who = G.citizens.filter((q) => up(q) && step.who(G, q, o) && !s.got.includes(q.dna.id)).sort((a, b) => flat(a.pos, P.pos) - flat(b.pos, P.pos))[0];
      if (step.type === 'visit') { who = step.who(G, o).find((q) => up(q) && !s.got.includes(q.dna.id)); re = step.label(o); }
      if (who) {
        if (!up(who)) continue;
        const r = yield* talkTo(who); if (r !== 'ok') { fail(ch.id, r); return r; }
        if (!(yield* say(re))) { fail(ch.id, `“${re}” not offered`); yield* leave(); return 'fail'; }
        if (step.accept && !s.active) yield* say(/^I will$/); yield* leave(); yield* wait(0.3); note('story', `${ch.title}: ${s.step} of ${ch.steps.length}`); return 'ok';
      }
      if (step.type === 'find') { const r = yield* use(new THREE.Vector3(step.pos[0], 0, step.pos[1]), step.label); if (r !== 'ok') fail(ch.id, r); return r; }
      if (step.type === 'door') { const b = G.world.buildings.find((q) => q.name === step.building); const r = yield* use(b.door.stand, step.label); if (r !== 'ok') { fail(ch.id, r); return r; } yield* scene(); yield* leave(); return 'ok'; }
      if (step.type === 'follow') { const g = new THREE.Vector3(0, 0, -41.5); const r = yield* go(g, { reach: 0.8, run: false, max: 90 }); const n0 = now(); while (!s.done && now() - n0 < 20) yield; if (!s.done) fail(ch.id, 'follow'); return r; }
      if (step.type === 'meet' && G.hour >= step.hours[0] && G.hour < step.hours[1] - 0.5) {
        const spot = step.at(G); yield* go(spot, { reach: 2 }); const n0 = now(); while (!S.rt(ch).meet?.ready && now() - n0 < 25) yield;
        const m = S.rt(ch).meet; if (!m?.ready) { fail(ch.id, 'nobody came'); return 'fail'; }
        const r = yield* use(m.spot, step.label); if (r !== 'ok') { fail(ch.id, r); return r; } yield* wait(1); while (P.state === 'chat' && !G.dialog) yield; return 'ok';
      }
    }
    return 'later';
  }
  function* winder() {
    const Q = G.quest; if (Q.stage !== 1) return 'later';
    if (Q.have.length) { const r = yield* talkTo(Q.brann()); if (r !== 'ok') return r; while (yield* say(/^Give Brann/)); yield* leave(); return 'ok'; }
    for (const p of PARTS) {
      if (Q.given.includes(p.id) || Q.have.includes(p.id) || asked.has(G.day + p.id)) continue; const c = Q.holder(p); if (!c.awake || c.state === 'rundown') continue;
      const r = yield* talkTo(c); if (r !== 'ok') { asked.add(G.day + p.id); return r; } asked.add(G.day + p.id); const t = c.trust; if (!(yield* say(/^Brann sent me/))) note('fail', `no question about ${p.item}`); else if (!Q.have.includes(p.id)) note('winder', `${first(c)} won’t part with ${p.item} at trust ${t}`); yield* leave(); return 'ok';
    }
    return 'later';
  }
  const asked = new Set();
  function* music() { const m = G.projects.music, c = G.projects.musicC; if (cfg.mode !== 'helpful' || tired('music')) return 'later'; if (m.stage === 1) { const r = yield* use(new THREE.Vector3(-37.5, 0, 1.6), /music box/); if (r !== 'ok') fail('music', r); return r; } if (m.stage === 2 && c.awake) { const r = yield* talkTo(c); if (r === 'ok') yield* say(/^I found/); yield* leave(); return r; } return 'later'; }
  function* chat() {
    if (D.chats >= MODE.chats) return 'later';
    const c = G.citizens.filter((x) => x.awake && x.state !== 'rundown' && x.talkedDay !== G.day && !x.busy && !tired('chat' + x.dna.id)).sort((a, b) => flat(a.pos, P.pos) - flat(b.pos, P.pos))[0]; if (!c) return 'later';
    D.chats++; const r = yield* talkTo(c); if (r !== 'ok') { fail('chat' + c.dna.id, r); return r; }
    yield* say(/^Tell me about yourself/); if (cfg.mode === 'helpful') { yield* say(/^Ask about (?!the)/); if (yield* say(/^You seem far away/)) yield* say(/look for it/); } if ((yield* aside(c)) === 'gone') { yield* settle(); return 'ok'; } yield* leave(); return 'ok';
  }
  function* wind(upTo = 0.95) {
    const s = G.world.stations.filter((x) => x.group === 'stool' && !x.occupant).sort((a, b) => flat(a.approach, P.pos) - flat(b.approach, P.pos))[0]; if (!s || P.rationed) return 'later';
    const r = yield* use(s.approach, 'Sit and draw wind'); if (r !== 'ok') return r;
    const t0 = now(); D.winds++; yield* wait(1);
    while ((P.state === 'seated' || P.state === 'sitdown' || P.state === 'turnToSeat') && P.energy < P.cap(G.reserveNow()) * upTo && now() - t0 < 60 && !(A.rescue.cur && wantsRescue()) && !wantsStray() && !G.dialog) yield;
    D.winding += now() - t0; if (P.state === 'seated') yield* press(1); yield* wait(0.8); return 'ok';
  }
  /** Let the time go by until an hour: from a bench, or at home. */
  function* passTime(h, why) {
    if (!G.wait) return false;
    const h0 = G.hour, t0 = now(); idle = true;
    const s = G.world.stations.filter((x) => x.group === 'bench' && !x.occupant).sort((a, b) => flat(a.approach, P.pos) - flat(b.approach, P.pos))[0];
    if (s && (yield* use(s.approach, 'Sit down', { tries: 2 })) === 'ok') {
      yield* wait(1); while (P.state === 'sitdown' || P.state === 'turnToSeat') yield;
      let n = 0;
      while (G.hour < h - 0.05 && P.state === 'seated' && n++ < 6 && !(A.rescue.cur && wantsRescue())) {
        if (!G.dialog) { yield* wait(0.3); if (G.prompt?.label !== 'Let the time pass') break; yield* press(0); yield* wait(0.2); }
        if (!G.dialog) continue; yield* wait(0.8);
        const o = G.dialog.opts.map(label), t = G.wait.options(); let i = t.findIndex(([, u]) => Math.abs(u - h) < 0.35); if (i < 0) i = t.findIndex(([l, u]) => u <= h + 0.05); if (i < 0) i = o.length - 1;
        yield* choose(i); yield* wait(0.2); while (G.wait.on) yield; yield* wait(0.2);
      }
      if (P.state === 'seated') { let k = 0; while (P.state === 'seated' && k++ < 4 && !G.dialog) { yield* press(1); yield* wait(0.4); } }
      yield* wait(0.8);
    }
    idle = false; note('passed', `${(now() - t0).toFixed(0)} s for ${h0.toFixed(1)}h to ${G.hour.toFixed(1)}h: ${why}`);
    return G.hour > h0 + 0.3;
  }
  function* sitOut(until, why) { // nothing to do but wait
    const t0 = now(), h0 = G.hour;
    const it = G.waitOption?.(P); // set by the game if there is a way to pass the time
    idle = true;
    if (cfg.wait === 'bench') { /* reserved */ }
    while (!until() && !G.dialog && !G.fadeTo && !G.ended && !(A.rescue.cur && wantsRescue()) && !wantsStray() && now() - t0 < 240 && P.energy > 0.12) yield;
    idle = false; note('idle', `${(now() - t0).toFixed(0)} s, ${h0.toFixed(1)}h to ${G.hour.toFixed(1)}h: ${why}`);
  }
  const early = () => !G.wait && G.hour > 5 && G.hour < (C.busyDay ? 17.5 : 15) && P.energy > 0.3;
  let evening0 = false;
  function* bed() {
    const day = G.day; const r = yield* (G.rooms ? use(G.rooms.home.bed.approach, /^(Go to bed|Sit on the bed)$/) : use(G.home.door.stand, /^Go home/)); if (r !== 'ok') return r;
    yield* wait(0.3); { const t = now(); while (G.rooms && !G.dialog && now() - t < 5) yield; } // she sits down first
    if (G.dialog) {
      yield* read(); const o = G.dialog.opts.map(label); let i = o.findIndex((x) => /^Let the days/.test(x));
      if (i >= 0 && !(cfg.live && rnd() < cfg.live)) { yield* choose(i); yield* wait(0.2); if (G.dialog) { yield* read(); const q = G.dialog.opts.map(label); i = q.findIndex((x) => (cfg.mode === 'helpful' ? /ones who run down/ : cfg.mode === 'average' ? /Keep the lamps/ : /Carry the post/).test(x)); if (i < 0) i = 0; yield* choose(i); } }
      else { const j = o.findIndex((x) => /^(Sleep until|Sleep the day)/.test(x)), k = o.findIndex((x) => /^Stay in/.test(x)); yield* choose(j >= 0 && (evening0 === false || k < 0 || G.hour > 17.5) ? j : k >= 0 ? k : o.length - 1); yield* wait(1.5); if (G.day === day) { yield* settle(); return 'ok'; } }
    }
    const t0 = now(); while (G.day === day && now() - t0 < 12) yield; return G.day !== day ? 'ok' : 'fail';
  }

  /* ---------------- one day ---------------- */
  /** What a day's minutes went on: D.spent[kind], in seconds; and of the story's, which scene (D.by). */
  function* T(kind, g, id) { const t = now(), d = D; const r = yield* g; const s = now() - t; if (d) { d.spent[kind] = (d.spent[kind] || 0) + s; if (id) d.by[id] = (d.by[id] || 0) + s; } return r; }
  function* day() {
    const d0 = G.day; let evening = null, tries = {}, nights = 0;
    yield* settle(); let n = 0; while (C.S.dawned !== G.day && !G.dialog && n++ < 600) yield; yield* wait(0.3); if (G.dialog?.panel) yield* scene();
    yield* settle();
    if (G.room?.id === 'home' && J.table().length && rnd() < MODE.trade) { yield* T('sort', sort()); if (cfg.mode !== 'careless' && J.dead.S.opened && !J.dead.inBag && J.dead.left.length) yield* T('crate', crate()); }
    while (G.day === d0 && !G.ended && !G.finale) {
      yield;
      if (G.dialog) { if (G.dialog.panel || C.run) yield* scene(); else yield* leave(); continue; }
      if (G.fadeTo || P.state === 'collapsed') continue;
      if (P.state === 'seated' && !A.rescue.cur) yield* press(1);
      if (wantsStray()) { yield* T('stray', stray()); continue; }
      if (A.rescue.cur && wantsRescue()) { yield* T('rescue', rescue()); continue; }
      const cap = P.cap(G.reserveNow());
      if (P.energy < 0.3 && !P.rationed && cap > P.energy + 0.12) { const r = yield* T('wind', wind()); if (r === 'ok') continue; }
      const g = C.goal(), b = g.beat && BEATS.find((x) => x.id === g.beat), h = G.hour;
      evening ??= rnd() < MODE.eve; evening0 = evening;
      const nowOK = b && (!b.hours || (h >= b.hours[0] - 0.02 && h < b.hours[1])) && !(tries[b.id] >= 4) && (!b.eve || evening);
      let r = 'later';
      if (nowOK && !(b.day !== G.day && !b.main)) {
        const t0 = now(); r = yield* T(b.main ? 'story' : 'evening', doBeat(b), b.id);
        if (!['ok', 'later', 'rescue', 'dialog', 'over'].includes(r)) { tries[b.id] = (tries[b.id] || 0) + 1; fail(b.id, r); }
        if (r === 'ok' && A.blown && G.day > 1 && G.hour > 7 && G.hour < 19 && !A.owner && P.state === 'free' && P.energy > 0.4 && !C.upcoming().some((u) => u.h - G.hour < 1.5 && u.h > G.hour) && rnd() < { helpful: 0.5, average: 0.3, careless: 0.08 }[cfg.mode]) { const l = A.blown.next; if (l && flat(l.foot, P.pos) < 24) yield* T('tops', fetchDown(l)); }
        if (r === 'ok' || r === 'rescue' || r === 'dialog') continue;
        if (r !== 'later') continue;
      }
      const late = h >= 17.5;
      const soon = b && b.main && !b.eve && b.hours && h < b.hours[0] && b.hours[0] - h < 0.4;
      if (!soon) {
        { const x = yield* T('heed', heed()); if (x !== 'later') continue; }
        const j = G.courier.carrying().find((q) => !tired(q.id) && !(q.piece && C.S[q.flag]) && kept(q) && (() => { const c = G.courier.byId(q.to); return c.stopped || c.state !== 'inside' || c.home; })() && !['rundown'].includes(G.courier.byId(q.to).state));
        if (j) { const x = yield* T('deliver', deliver(j)); if (x !== 'later') continue; fail(j.id, 'later'); }
        if (!late && D.parcels < MODE.parcels && G.courier.carrying().length < 3) { const x = yield* T('parcel', parcel()); if (x !== 'later') { D.parcels++; continue; } }
        if (!late && G.quest.stage === 1 && cfg.mode !== 'careless') { const x = yield* T('winder', winder()); if (x !== 'later') continue; }
        if (rnd() < MODE.story || cfg.mode === 'helpful') { const x = yield* T('personal', story()); if (x !== 'later') continue; }
        { const x = yield* T('dead', dead()); if (x !== 'later') continue; }
        if (!late && cfg.mode !== 'careless' && J.dead.S.opened && !J.dead.inBag && J.dead.left.length && G.room?.id === 'home') { const x = yield* T('crate', crate()); if (x !== 'later') continue; }
        if (h < 14.5 && cfg.mode === 'helpful' && (sorted.get(G.day) || 0) < 2 && J.table().some((q) => q.due <= G.day && J.fits(q) && !tired(q.id))) { const x = yield* T('sort', sort()); if (x !== 'later') continue; }
        { const x = yield* T('music', music()); if (x !== 'later') continue; }
        { const x = yield* T('poke', poke()); if (x !== 'later') continue; }
        { const x = yield* T('visit', visit()); if (x !== 'later') continue; }
        { const x = yield* T('knowing', knowing()); if (x !== 'later') continue; }
        { const x = yield* T('fetch', fetch()); if (x !== 'later') continue; }
        if (!late) { const x = yield* T('tops', tops()); if (x !== 'later') continue; }
        { const x = yield* T('errand', errand()); if (x !== 'later') continue; }
        if (!late) { const x = yield* T('chat', chat()); if (x !== 'later') continue; }
        if (!late && D.winds < 1 && P.energy < cap * 0.75 && !P.rationed) { const x = yield* T('wind', wind()); if (x === 'ok') continue; }
        if (evening && h >= 19 && h < 20.4 && A.lamprun.offering && cfg.mode === 'helpful') { const x = yield* T('lampRun', lampRun()); if (x !== 'later') continue; }
      }
      // nothing left that this player would do: the bed, or a wait for something with an hour to it
      const nx = C.current().filter((x) => (x.main || (x.eve && evening)) && x.hours && h < x.hours[0] && x.day === G.day && !(x.idle?.(C.S, C))).sort((a, z) => a.hours[0] - z.hours[0])[0];
      const wn = b && ['winding10', 'winding40', 'winding90', 'turn'].includes(b.id) && h < 12 && (b.id !== 'turn' || C.G.events.isRitualDay(G.day)) ? 11.95 : null;
      if (G.wait && G.day >= 100 && h < 19 && (yield* T('waiting', passTime(19.2, 'the last day')))) continue;
      if (G.wait && (wn || nx) && (yield* T('waiting', passTime(wn || nx.hours[0], wn ? 'the winding' : nx.id)))) continue;
      if (G.day >= 100) { if (h < 19.2) yield* sitOut(() => G.hour >= 19.25, 'the last day, until the vigil'); else yield* sitOut(() => G.ended || C.goal().beat !== g.beat, 'the vigil'); continue; }
      if (wn) { yield* sitOut(() => G.hour >= wn, 'the winding at noon'); continue; }
      if (nx) { yield* sitOut(() => G.hour >= nx.hours[0], `${nx.id} at ${nx.hours[0]}`); continue; }
      if (early()) { yield* sitOut(() => !early(), 'too early to rest'); continue; }
      const x = yield* T('bed', bed()); if (x === 'fail' || x === 'stuck') { nights++; note('fail', `bed: ${x}`); if (nights > 5) yield* wait(20); }
    }
  }

  /** Up on the roofs of her own accord: after the bird, or with Tamsin. */
  let raced = 0;
  function* tops() {
    const H = G.high; if (!H || cfg.mode === 'careless' || !A.enabled || P.energy < 0.35) return 'later';
    if (H.run?.perch && H.S.bird === 1 && !tired('bird')) { const r = yield* caper(); D.capers.push(`bird:${H.S.bird}`); note('caper', `bird ${H.S.bird} ${JSON.stringify(r)}`); if (H.S.bird !== 2) fail('bird', 'not caught'); return 'ok'; }
    const t = C.c('tamsin'); if (raced < (cfg.mode === 'helpful' ? 3 : 2) && G.day >= 6 && !tired('tops') && t.awake && !t.busy && H.options(t, {}).length) {
      const r = yield* talkTo(t); if (r !== 'ok') { fail('tops', r); return r; } if (!(yield* say(/^(You were on the roof|Over the tops)/))) { fail('tops', 'no option'); yield* leave(); return 'fail'; } yield* say(/^You’re on$/); raced++; const w0 = H.S.wins; yield* wait(2); let q = 0; while (!H.run?.mark && q++ < 200) yield; const c1 = yield* caper(); D.capers.push(`race:${H.S.wins > w0 ? 'won' : 'lost'}`); note('caper', `race ${H.S.wins > w0} ${JSON.stringify(c1)}`); yield* wait(2); return 'ok';
    }
    return 'later';
  }
  /** The odd things there are to do in a room: one a day in each, for someone who looks about. */
  const poked = new Set();
  function* poke() {
    const r = roomOf(P.pos); if (!r || cfg.mode === 'careless' || poked.has(r.id + G.day)) return 'later'; poked.add(r.id + G.day);
    const L = { tavern: [[-2.85, 0.1, 'Pour yourself something'], [1.35, 3.95, 'Read the book on the last day'], [-4, -3.9, 'Look at the mugs']], mender: [[-4.05, 0.6, 'Open one of the drawers']], home: [] }[r.id];
    if (r.id === 'home') { for (const [p, l] of [[r.wallAt, 'Read the letters on the wall'], [r.shelfAt, 'Look along the shelf'], [r.winAt, 'Look out of the window']]) if (G.day % 3 === ['Read the letters on the wall', 'Look along the shelf', 'Look out of the window'].indexOf(l)) L.push([p.x - r.space.o.x, p.z - r.space.o.z, l]); }
    if (!L.length) return 'later'; const [x, z, l] = L[G.day % L.length], x1 = yield* use(r.space.p(x, z), l, { tries: 2, max: 20 }); if (x1 === 'ok') { yield* wait(0.2); yield* scene(); yield* leave(); } note('room', `${r.id}: ${l}: ${x1}`); return 'ok';
  }
  /** Somebody means to stay where the Stillness is coming, and she has been told so: most people would say something. */
  const heeds = new Map();
  function* heed() {
    if (!G.still || late0()) return 'later'; for (const q of G.still.people.atRisk()) { if (!G.still.people.S.warned[q.k] || tired('heed' + q.k)) continue; if (!heeds.has(q.k + G.loop.life)) heeds.set(q.k + G.loop.life, rnd() < { helpful: 1, average: 0.75, careless: 0.3 }[cfg.mode]); if (!heeds.get(q.k + G.loop.life) || !q.c.awake || q.c.busy || q.c.state === 'rundown' || G.still.people.S.asked[q.k] === G.day) continue;
      const r = yield* talkTo(q.c); if (r !== 'ok') { fail('heed' + q.k, r); return r; } const ok = yield* say(/Where will you go|^Don’t go up to the last lamp/); note('heed', `${q.c.name}: ${ok ? (G.still.people.S.told[q.k] ? 'will go' : 'won’t hear of it') : 'no option; ' + G.dialog?.opts?.map(label).join(' | ')} (trust ${q.c.trust}, ${q.n} days)`); if (!ok) fail('heed' + q.k, 'no option'); yield* leave(); return 'ok'; }
    return 'later';
  }
  const late0 = () => G.hour > 17.5 || G.hour < 6;
  /** What she knows from another life, said to whoever it's of use to. */
  function* knowing() {
    const L = G.loop; if (!L?.again || cfg.mode === 'careless' && rnd() < 0.5) return 'later'; const ui = { say() {}, refresh() {} };
    for (const c of G.citizens) { if (!c.awake || c.stopped || c.state === 'rundown' || c.busy || tired('know' + c.dna.id)) continue; const o = L.options(c, ui)[0]; if (!o) continue;
      const r = yield* talkTo(c); if (r !== 'ok') { fail('know' + c.dna.id, r); return r; } const ok = yield* say(o[0]); note('knew', `${c.name}: ${o[0]}${ok ? '' : ' (not offered)'}`); if (!ok) fail('know' + c.dna.id, 'not offered'); yield* leave(); return 'ok'; }
    return 'later';
  }
  /** Somebody is caught in the Stillness: in, a turn, and out. */
  function* fetch() {
    const e = G.still?.people.S.caught[0], hurt = cfg.mode === 'careless' ? 1 : (cfg.mode === 'helpful' ? 0.35 : 0.5); if (!e || P.energy < hurt || tired('still' + e.k) || G.day >= 100) return 'later';
    const p = new THREE.Vector3(e.x, 0, e.z), t0 = now(), r = yield* use(p, /and run$/, { max: 60, tries: 2 }); if (r !== 'ok') { fail('still' + e.k, r); if (G.still.inT) yield* go(new THREE.Vector3(0, 0, 9), { reach: 3, max: 30, calm: true }); return r; }
    yield* wait(1.2); yield* go(new THREE.Vector3(0, 0, e.z > 0 ? 9 : -9), { reach: 3, max: 30, calm: true }); note('still', `fetched ${e.k} in ${(now() - t0).toFixed(0)} s, energy ${P.energy.toFixed(2)}, ${G.still.stuck ? 'CAUGHT' : 'out'}`); return 'ok';
  }
  /** Look in on whoever is lying at the Mender's. */
  function* visit() {
    if (!G.rooms || cfg.mode === 'careless') return 'later';
    const c = G.citizens.find((q) => q.state === 'bed' && G.rooms.S.visits[q.dna.id] !== G.day && !tired('v' + q.dna.id)); if (!c) return 'later';
    const r = yield* talkTo(c); if (r !== 'ok') { fail('v' + c.dna.id, `visit: ${r}`); return r; } const ok = yield* say(/^I came to see/); note('visit', `${c.name}: ${ok ? 'glad of it' : 'no option'}`); if (!ok) fail('v' + c.dna.id, 'visit: no option'); yield* leave(); return 'ok';
  }

  /** Something she has decided to give back: that waits for whoever sent it. */
  const kept = (j) => !j.piece || !['kept', 'held', 'given', 'talked'].includes(C.S['p_' + j.piece]);
  const COUNT = () => ({ spent: {}, by: {}, capers: [], doors: 0, day: G.day, t0: now(), min: 0, idle: 0, gap: 0, hurried: 0, metres: 0, low: 1, presses: 0, words: 0, wrong: 0, stuck: 0, retries: 0, fails: 0, cycled: 0, tight: 0, parcels: 0, errands: 0, chats: 0, winds: 0, winding: 0, rescues: [], races: [], lamp: '', notes: {}, doneBefore: Object.keys(C.S.done), missBefore: Object.keys(C.S.missed), trust0: Object.fromEntries(G.citizens.map((c) => [first(c), c.trust])) });
  function close() {
    D.min = (now() - D.t0) / 60; const S = C.S;
    D.done = Object.keys(S.done).filter((k) => !D.doneBefore.includes(k)); D.missed = Object.keys(S.missed).filter((k) => !D.missBefore.includes(k));
    D.friends3 = C.friends(3); D.friends5 = C.friends(5); D.known = G.citizens.filter((c) => c.trust).length; D.stopped = G.events.stopped.length; D.reserve = Math.round(G.reserveNow() * 100); D.endHour = +G.hour.toFixed(1); D.delivered = G.courier.delivered; { const S = J.round.S, R = S.day === D.day ? { n: S.done, l: S.late, b: S.broke, s: S.seen, x: S.best, k: J.round.clean } : J.round.hist.find((h) => h.d === D.day) || { n: 0, x: 0 }; D.round = `${R.n}${R.l ? ` late ${R.l}` : ''}${R.b ? ` broke ${R.b}` : ''}${R.s ? ` seen ${R.s}` : ''} stride ${R.x}${R.k ? ' CLEAN' : ''}`; } D.dl = J.dead.placed.length; D.helped = G.events.helped;
    D.trust = Object.fromEntries(G.citizens.map((c) => [first(c), c.trust])); D.up = Object.fromEntries(Object.entries(D.trust).filter(([k, v]) => v !== D.trust0[k]).map(([k, v]) => [k, v - D.trust0[k]]));
    delete D.doneBefore; delete D.missBefore; delete D.trust0; D.life = G.loop?.life || 1; days.push(D);
  }
  function* game() {
    // the title: A begins
    yield* wait(1); let n = 0; while (!G.started && n++ < 10) { yield* press(0); yield* wait(0.6); }
    for (let life = 0; life < cfg.lives; life++) {
    while (!G.ended && !(cfg.to && G.day > cfg.to)) {
      D = COUNT(); idle = false; lastPos.copy(P.pos); lastNew = now();
      const real = V.real.now(); yield* day(); close(); D.cpu = +((V.real.now() - real) / 1000).toFixed(0);
      D = null; for (let i = 0; i < 17; i++) set(i, 0); rest();
      if (cfg.one) return;
    }
    D = null; if (!G.ended) break; { let q = 0; while (document.querySelector('#ending').hidden && q++ < 900) yield; yield* wait(6); const o = G.loop.lives[G.loop.lives.length - 1]; if (o) L.push(`LIFE ${o.life} over on day ${o.day}: ${o.ending}, side ${o.side}, ${o.min} min by the game’s clock, lost ${o.lost.map((x) => x.k + (x.still ? '*' : '')).join(' ') || 'nobody'}; ${o.turns.length} turns; knows ${Object.keys(G.loop.D.know).join(' ')}`); L.push('ENDING ' + document.querySelector('#ending').dataset.ending + ': ' + document.querySelector('#ending h2').textContent + '\n' + document.querySelector('#endText').textContent.replace(/^/gm, '  ')); }
      if (life + 1 >= cfg.lives) break;
      // the page is read, and A wakes her
      yield* wait(document.querySelector('#endText').textContent.length / MODE.cps * 0.6); let k = 0; while (G.ended && k++ < 6) { yield* press(0); yield* wait(1); } raced = 0; gaveUp.clear(); asked.clear(); poked.clear(); sorted.clear(); rescued.clear(); strayed.clear();
    }
  }
  function* capersOnly() {
    yield* wait(1); let n = 0; while (!G.started && n++ < 10) { yield* press(0); yield* wait(0.6); } MV.help = cfg.help; roofs();
    const DAY = { bird: 3, race0: 6, race1: 12, race2: 20, shadow: 22, notice: 36, beacons: 40, clock: 88 }, HOUR = { bird: 9, race0: 9, race1: 9, race2: 9 };
    for (const id of cfg.capers) for (let k = 0; k < cfg.runs; k++) {
      window.__api.jumpTo(DAY[id]); C.muted = true; C.S.dawned = DAY[id]; G.hour = HOUR[id] || 18.7; yield* wait(2.5); if (G.dialog) { yield* scene(); yield* leave(); } D = COUNT(); G.high.cancel(); G.high.S = { ...G.high._fresh(), bird: id === 'bird' ? 0 : 2 }; C.S[id] = undefined; P.energy = 0.9; yield* settle();
      if (id === 'bird') { let q = 0; while (!G.high.run && q++ < 900) yield; } else if (id.startsWith('race')) { G.high.race(C.c('tamsin'), +id[4]); } else { P.body.pos.set(6.5, 0, -14); G.high.begin(id, id); }
      yield* wait(1.2); let q = 0; while (!G.high.run && q++ < 200) yield; const w0 = G.high.S.wins; if (id.startsWith('race')) yield* wait(1.4 + MODE.react); const r = yield* caper(); const res = id === 'bird' ? G.high.S.bird : id.startsWith('race') ? (G.high.S.wins > w0 ? 'won' : 'lost') + (G.high.last ? ` ${G.high.last.t.toFixed(0)} of ${G.high.last.k.toFixed(0)}` : '') : C.S[id];
      L.push(`CAPER ${id} ${cfg.mode} ${res} ${r ? `${r.t.toFixed(0)}s falls ${r.falls} slips ${r.slips} leaps ${r.leaps}${r.left ? ' LEFT RUNNING' : ''}` : 'nothing'}`); D = null; G.high.cancel(); yield* wait(0.5); if (G.dialog) yield* leave();
    }
  }
  function* routesOnly() {
    yield* wait(1); let n = 0; while (!G.started && n++ < 10) { yield* press(0); yield* wait(0.6); } roofs(); MV.help = cfg.help;
    const R = [['Exchange end to Eastgate', [2, 0, 43], [43, 0, 2], 'gate'], ['canal end to the north barricade', [-43, 0, -2], [-2, 0, -43], 'north'], ['south row to the canal', [-2, 0, 43], [-43, 0, 2], 'towpath'], ['Eastgate to the north barricade', [43, 0, -2], [2, 0, -43], 'barricade']];
    for (const [name, a, b, ends] of cfg.only ? R.filter((q) => q[3] === cfg.only) : R) for (let k = 0; k < cfg.runs; k++) {
      window.__api.jumpTo(8); C.muted = true; C.S.dawned = 8; yield* wait(2); if (G.dialog) { yield* scene(); yield* leave(); } { const h0 = G.hour; let q = 0; while ((G.hour === h0 || G.dialog || G.ui.notices.holding || G.fadeTo) && q++ < 600) { if (G.dialog) { yield* scene(); yield* leave(); } yield; } } G.high.S.bird = 2; G.high.cancel(); D = COUNT(); const put = () => { P.body.pos.set(...a); P.move.reset(); P.energy = 0.95; G.cam.cur = null; }, B = new THREE.Vector3(...b);
      put(); let t = now(); yield* go(B, { reach: 1.5, max: 60, calm: true }); const street = now() - t; put(); yield* wait(0.3); t = now();
const e = roofs().nodes.find((q) => q.tag === 'end:' + ends), r = yield* over(e, { max: 90 }); const roofT = now() - t; yield* go(B, { reach: 1.5, max: 25, calm: true });
      L.push(`ROUTE ${name}: street ${street.toFixed(1)} s, roofs ${(now() - t).toFixed(1)} s (${roofT.toFixed(1)} to above it; falls ${r.falls}, slips ${r.slips}, ${r.r})`); D = null;
    }
  }
  /** Off the street, at ground level, everywhere a fall could leave her: can she get home from there? */
  function* spotsOnly() {
    yield* wait(1); let n = 0; while (!G.started && n++ < 10) { yield* press(0); yield* wait(0.6); } roofs(); MV.help = cfg.help;
    window.__api.jumpTo(8); C.muted = true; C.S.dawned = 8; yield* wait(2); { const h0 = G.hour; let q = 0; while ((G.hour === h0 || G.dialog || G.ui.notices.holding || G.fadeTo) && q++ < 900) { if (G.dialog) { yield* scene(); yield* leave(); } yield; } } G.high.S.bird = 2; G.high.cancel();
    const W = G.world, F = W.field, home = new THREE.Vector3(1.6, 0, 9); let all = 0, bad = 0, h0 = G.hour;
    const at = []; for (let x = -42; x <= 42; x += cfg.spots) for (let z = -42; z <= 42; z += cfg.spots) { const h = F.top(x, z); if (h > 0.6 || F.inside(x, z) || F.wall(x, z, 0) || !F.ground(x, z) || W.inWalkable(x, z, 0.05)) continue; at.push([x, h, z]); }
    roofs().nodes.filter((q) => q.y > 1.8 && !q.tag).forEach((q, i) => { if (i % Math.ceil(cfg.spots * 12) === 0) at.push([q.x, q.y, q.z]); });
    if (cfg.only) { at.length = 0; for (const q of cfg.only.split(';')) at.push(q.split(',').map(Number)); }
    for (const [x, h, z] of at) {
      all++; D = COUNT(); G.hour = h0; P.body.pos.set(x, Math.max(0, h), z); MV.reset(); MV.aloft = true; P.state = 'free'; P.energy = 0.95; G.cam.cur = null; yield* wait(0.2);
      const t = now(); let r = ''; for (let k = 0; k < 3 && r !== 'ok'; k++) r = yield* go(home, { reach: 3, max: 40, calm: false });
      if (r !== 'ok') { bad++; L.push(`SPOT ${x.toFixed(1)},${h.toFixed(1)},${z.toFixed(1)} ${r} after ${(now() - t).toFixed(0)} s: she is at ${P.pos.toArray().map((v) => v.toFixed(1))} ${P.state} aloft ${MV.aloft} stuck ${D.stuck}`); }
    }
    L.push(`SPOTS ${all} tried, ${bad} without a way home`); D = null;
  }
  function* lampsOnly() {
    yield* wait(1); let n = 0; while (!G.started && n++ < 10) { yield* press(0); yield* wait(0.6); }
    for (const d of cfg.lamps) {
      D = null; window.__api.jumpTo(d); G.hour = 18.75; C.S.dawned = d; yield* wait(4); if (G.dialog) { yield* scene(); yield* leave(); }
      D = COUNT(); for (const c of G.citizens) if (c === G.projects.watchC) c.placeForHour(G.hour);
      for (let k = 0; k < 3 && !(A.lamprun.tonight?.done); k++) { const r = yield* lampRun(); if (r !== 'ok') yield* wait(2); }
      D = null; yield* wait(1);
    }
  }
  /** One scene after another, each from the day it belongs to, on a last life or on a side: --scenes w_west,o_grey,o_finale [--lose n --answers again,stands] */
  function* scenesOnly() {
    yield* wait(1); let n = 0; while (!G.started && n++ < 10) { yield* press(0); yield* wait(0.6); }
    for (const id of cfg.scenes) {
      const b = BEATS.find((q) => q.id === id), day1 = b.day; for (const k of ['watch.ring', 'share.passing', 'mend.catch']) G.loop.learn(k, k, true); if (G.loop.life < 3) G.loop.D.life = 3;
      window.__api.jumpTo(day1); C.muted = true; const S = C.S; S.dawned = day1; G.fight.armed = true; const side = { w: 'watch', s: 'share', m: 'mend', n: null, o: null }[id[0]]; S.side = side; S.policy = 'shares'; S.at.policy = 30; if (id[0] === 'o') { S.out = 'council'; S.quarrel = 'mended'; S.lamp = 'brann'; S.grey = 'held'; } S.bridge = 'down'; S.at.bridge = 14; G.low.sync(); S.done.winding90 = S.done.crossing = 90;
      for (const q of ['order', 'raised', 'gate', 'crumb', 'shared', 'ring', 'stopit']) S[q] ??= { order: 'soft', crumb: 'all', ring: 'given' }[q]; for (const c of G.citizens) c.trust = Math.max(c.trust, 4);
      yield* wait(2.5); if (G.dialog) { yield* scene(); yield* leave(); } G.hour = Math.max(b.hours[0] + 0.3, 6.6); for (const c of G.citizens) c.placeForHour(G.hour); D = COUNT(); yield* wait(0.5); P.energy = P.cap(G.reserveNow());
      if (!C.open(b)) { L.push(`SCENE ${id}: not open (${C.S.done[id] ? 'done' : C.S.missed[id] ? 'missed' : b.when && !b.when(S, C) ? 'when' : 'after'})`); continue; }
      const t = now(), life = G.loop.life; LIKE.unshift(/^Draw the key/, /^“It is not ours/, /Draw the key/); let r = ''; for (let k = 0; k < 4 && !S.done[id] && r !== 'over' && !G.ended; k++) { r = yield* doBeat(b); if (r === 'rescue') { yield* rescue(); k--; } if (P.energy < 0.2) P.energy = 0.4; } LIKE.splice(0, 3); yield* wait(3);
      L.push(`SCENE ${id}: ${r}, ${S.done[id] ? 'done' : 'not done'} in ${(now() - t).toFixed(0)} s; fight ${G.fight.last ? `${G.fight.last.foes} ${G.fight.last.result} ${G.fight.last.verdict} tries ${G.fight.last.tries || 0}` : 'none'}; life ${life} to ${G.loop.life}, ended ${G.ended}; ${JSON.stringify({ grey: S.grey, west: S.west, out: S.out, greyIlse: S.greyIlse })}`);
      if (G.ended) { let q = 0; while (document.querySelector('#ending').hidden && q++ < 900) yield; yield* wait(5); L.push(`SCENE   the ending shown: ${document.querySelector('#ending h2').textContent} / ${document.querySelector('#restart').textContent}; lives ${JSON.stringify(G.loop.lives.map((l) => [l.life, l.ending, l.day]))}`); yield* press(0); yield* wait(4); L.push(`SCENE   after A: day ${G.day}, life ${G.loop.life}, ended ${G.ended}, armed ${G.fight.armed}, techniques ${G.fight.techniques.length}`); if (G.dialog) { yield* scene(); yield* leave(); } } D = null;
    }
  }
  window.__play = async () => {
    // nobody is watching: everything runs but the drawing of it
    G.renderer.render = () => {}; G.post.render = () => {}; G.air.update = () => {}; G.sound.voice = () => {}; G.sound.update = () => {}; G.heroCap = 0;
    const run = cfg.scenes ? scenesOnly() : cfg.capers ? capersOnly() : cfg.spots ? spotsOnly() : cfg.routes ? routesOnly() : cfg.lamps ? lampsOnly() : game(); let t = V.real.now();
    for (let r = run.next(); !r.done; r = run.next()) {
      V.step(1000 / cfg.fps); watch();
      if (G.fight?.busy) { const t0 = now(), e0 = P.energy; let n = 0; while (G.fight.busy) { if (++n % 8 === 0) await new Promise((q) => V.real.st(q, 0)); if (G.dialog?.opts?.some((o) => /^Let it stand/.test(label(o)))) { // a mortal fight lost: read, and answer as asked (--answers again,stands)
        for (let k = 0; k < 17; k++) set(k, 0); rest(); for (let k = 0; k < 50; k++) V.step(1000 / cfg.fps); const say1 = cfg.answers.shift() || 'again', d = G.dialog, i = d.opts.findIndex((o) => (say1 === 'again' ? /^Try it again/ : /^Let it stand/).test(label(o))); L.push(`${at()} [answer] ${d.name || document.querySelector('#dialog h2, #dialog .ttl')?.textContent || ''}: ${label(d.opts[i])}`);
        for (let g = choose(i), q = g.next(); !q.done; q = g.next()) V.step(1000 / cfg.fps); cfg.lose--; for (let k = 0; k < 40; k++) V.step(1000 / cfg.fps); continue; }
        if (cfg.lose > 0) rest(); else window.__fightFrame({ helpful: 'good' }[cfg.mode] || cfg.mode, 1 / cfg.fps); V.step(1000 / cfg.fps); if (now() - t0 > 400) { L.push(`SPOTTED a fight that never ends: ${G.fight.phase}`); break; } } rest(); for (const i of [0, 1, 2, 6]) set(i, 0); const q = G.fight.last; L.push(`${at()} [fight] ${q?.foes} ${q?.result} in ${q?.time?.toFixed(0)} s, ${q?.turns} of ${q?.from} turns left, spring ${(100 * (P.energy - e0)).toFixed(0)}%`); lastNew = now(); }
      if (V.real.now() - t > 250) { await new Promise((q) => V.real.st(q, 0)); t = V.real.now(); }
    }
    return true;
  };
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 640, height: 400 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 6).join('\n')));
  await page.addInitScript(clock);
  await page.addInitScript(fs.readFileSync(path.join(__dirname, 'pad.js'), 'utf8'));
  await page.goto('file://' + path.resolve(__dirname, '..', process.env.PAGE || 'game.html') + '?new&quality=low');
  await page.waitForFunction('window.__done === true && !window.__api.G.unpolished?.length', null, { timeout: 900000 }); // the title goes on building faces
  const save = arg('--save', null); // start from a save written by an earlier run (--saves dir keeps one per morning)
  if (save) await page.evaluate((s) => { localStorage.setItem('lhd-district-v1', s); window.__api.load(true); window.__api.startDay(false); }, fs.readFileSync(save, 'utf8'));
  if (arg('--layout', null)) await page.evaluate((l) => window.__layout(l), arg('--layout')); if (arg('--sim', null)) await page.evaluate((o) => Object.assign(window.__sim, o), JSON.parse(arg('--sim'))); // tools/pad.js
  await page.evaluate(fs.readFileSync(path.join(__dirname, 'roofs.js'), 'utf8'));
  await page.evaluate(fs.readFileSync(path.join(__dirname, 'fighter.js'), 'utf8'));
  await page.evaluate(inPage, { mode, seed: +arg('--seed', 1), fps: +arg('--fps', 30), to: +arg('--to', 0), one: false, side: arg('--side', null), live: +arg('--live', 0), lamps: arg('--lamps', null)?.split(',').map(Number) || null, capers: arg('--capers', null)?.split(',') || null, runs: +arg('--runs', arg('--routes', 1)), routes: process.argv.includes('--routes'), spots: +arg('--spots', 0), help: arg('--help', 'some'), only: arg('--only', null), lives: +arg('--lives', 1), scenes: arg('--scenes', null)?.split(',') || null, lose: +arg('--lose', 0), answers: (arg('--answers', '') || '').split(',').filter(Boolean), trace: process.argv.includes('--trace') });
  if (process.argv.includes('--story')) await page.evaluate(() => window.__api.G.fight?.setAssist?.('story')); // fights in a short scene, as the setting allows
  // --life 2: as if a first life had just been lived, everything in it seen and its small facts learned
  const life = +arg('--life', 1); if (life > 1) await page.evaluate((n) => { const { G } = window.__api, L = G.loop; for (const id of ['needle', 'king', 'corra', 'bridge', 'short', 'cellar', 'clutch', 'boy', 'names', 'still']) L.learn(id, undefined, true); L.D.life = n; for (const b of G.campaign.beats) if (!b.out) L.D.seen[b.id] = 1; for (const c of G.citizens) { const k = G.campaign.key(c); L.D.met[k] = 1; L.D.close[k] = 4; } G.nextLife(); }, life);
  const from = +arg('--from', 0); if (from) await page.evaluate((d) => { window.__api.jumpTo(d); }, from);
  await page.evaluate(() => { window.__v.start(); });
  const saves = arg('--saves', null); if (saves) fs.mkdirSync(saves, { recursive: true });
  const verbose = process.argv.includes('-v');
  let seen = 0, shown = 0; const all = [], days = [];
  const poll = async () => {
    const r = await page.evaluate(([a, b]) => ({ l: window.__log.slice(a), d: window.__days.slice(b), s: localStorage.getItem('lhd-district-v1') }), [seen, shown]);
    seen += r.l.length; shown += r.d.length; for (const x of r.l) { all.push(x); if (verbose || /ENDING|^LIFE|^SCENE|^CAPER|^ROUTE|^SPOT/.test(x)) console.log('   ' + x); }
    for (const d of r.d) { days.push(d); console.log(row(d)); }
    if (saves && r.d.length && r.s) fs.writeFileSync(path.join(saves, `${mode}-${JSON.parse(r.s).day}.json`), r.s);
  };
  const row = (d) => `${d.life > 1 ? 'L' + d.life + ' ' : ''}d${String(d.day).padEnd(3)} ${d.min.toFixed(1).padStart(5)} min | idle ${d.idle > 0 ? (d.idle / 60).toFixed(1) : '0'} gap ${d.gap.toFixed(0)}s (${d.gapBefore || ''}) | ${d.metres.toFixed(0)} m | low ${(d.low * 100).toFixed(0)}% winds ${d.winds} (${d.winding.toFixed(0)}s) | ≥3 ${d.friends3} ≥5 ${d.friends5} known ${d.known} | done ${d.done.join(' ')}${d.missed.length ? ' MISSED ' + d.missed.join(' ') : ''} | retry ${d.retries} wrong ${d.wrong} cycled ${d.cycled} doors ${d.doors} stuck ${d.stuck} fail ${d.fails} tight ${d.tight.toFixed(0)}s | round ${d.round} dead ${d.dl}${d.mends ? ` mended ${d.mends}` : ''}${d.whistles ? ` whistled ${d.whistles}` : ''} | par ${d.delivered} err ${d.errands} resc ${d.rescues.join('')} race ${d.races.join('')} lamp ${d.lamp}${d.capers?.length ? ' ' + d.capers.join(' ') : ''} | to ${d.endHour}h | ${d.words} w | cpu ${d.cpu}s\n       on: ${Object.entries(d.spent || {}).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round(v)}`).join(', ')} | scenes: ${Object.entries(d.by || {}).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round(v)}`).join(', ')}`;
  const t0 = Date.now(); let on = true;
  const loop = (async () => { while (on) { await new Promise((r) => setTimeout(r, 2000)); try { await poll(); } catch (e) { /* */ } } })();
  const stop = setTimeout(() => browser.close(), +arg('--limit', 1500) * 1000);
  try { await page.evaluate(() => window.__play()); } catch (e) { errors.push('PLAYER ' + e.message.slice(0, 800)); }
  on = false; await loop; try { await poll(); } catch (e) { /* */ } clearTimeout(stop);
  const out = arg('--log', null); if (out) fs.writeFileSync(out, JSON.stringify({ mode, days, log: all }, null, 1));
  for (const n of [...new Set(days.map((d) => d.life))]) { const l = days.filter((d) => d.life === n); console.log(`life ${n}: ${l.length} days, ${l.reduce((a, d) => a + d.min, 0).toFixed(0)} minutes`); }
  console.log(`${days.length} days, ${days.reduce((a, d) => a + d.min, 0).toFixed(0)} minutes of play in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  console.log(errors.length ? 'ERRORS\n' + [...new Set(errors)].join('\n') : 'no console errors');
  await browser.close();
})();
