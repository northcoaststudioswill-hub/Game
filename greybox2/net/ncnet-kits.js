/* NCNet kits: ready-made online parts for sports, party, racing and co-op games. Needs net/ncnet.js first.
 * Every kit takes a net (from NCNet.host / NCNet.join) and works the same on every transport. Any game, any engine.
 *
 *   NCNet.clock(net)            one clock everyone agrees on: .now() in ms (the host's time)
 *   NCNet.shared(net, name, {}) state the host owns: .get(), host .set(patch), .ask(action, data), host .handle(action, fn)
 *   NCNet.judge(net, name)      fair close calls: .claim(key, data); the host gives it to whoever acted first
 *   NCNet.smooth()              a friend's object moved smoothly: .push(st) with {p, v, t}, .at(now, dt) -> position
 *
 *   NCNet.ball(net, opts)       SPORTS: whoever holds the ball runs it; throws play the same arc everywhere; grabs and
 *                               steals judged by who was first
 *   NCNet.party(net, opts)      PARTY: ready-up, phases with timers, rounds, votes, secret roles, scores
 *   NCNet.race(net, opts)       RACING: countdown, checkpoints and laps, places, smooth friend karts, bumps
 *   NCNet.coop(net, opts)       CO-OP: shared stash, downed and revive, host-run things (enemies, crates), waves
 *
 * See NETPLAY.md for each one with an example. Keep shared state small (an artifact room carries about 2 KB of it).
 */
(function () {
  'use strict';
  const N = typeof window !== 'undefined' && window.NCNet;
  if (!N || N.ball) return;
  const memo = (net, key, make) => { net._kits = net._kits || {}; return net._kits[key] || (net._kits[key] = make()); };
  const hostId = (net) => { const h = net.host(); return h ? h.id : null; };
  const clone = (o) => JSON.parse(JSON.stringify(o === undefined ? null : o));
  const r2 = (v) => Math.round(v * 1000) / 1000;
  const list = (fns) => ({ add(f) { fns.push(f); return () => { const i = fns.indexOf(f); if (i >= 0) fns.splice(i, 1); }; }, fire(...a) { for (const f of fns.slice()) try { f(...a); } catch (e) { console.error(e); } } });

  // ---- one clock: friends measure the host's clock (the quickest of several round trips wins)
  N.clock = (net) => memo(net, 'clock', () => {
    let off = 0, best = Infinity, n = 0;
    const C = { now: () => Date.now() + off, get synced() { return net.isHost || n > 0; }, rtt: () => (net.isHost ? 0 : best) };
    if (net.isHost) net.on('$clk?', (d, from) => net.send('$clk!', { a: d.a, h: Date.now() }, from));
    else {
      net.on('$clk!', (d) => {
        const now = Date.now(), rtt = now - d.a; if (!(rtt >= 0 && rtt < 8000)) return;
        n++; if (rtt <= best) { best = rtt; off = d.h - (d.a + now) / 2; }
      });
      const ping = () => { if (!net.alive) return; const h = hostId(net); if (h) net.send('$clk?', { a: Date.now() }, h); setTimeout(ping, n < 6 ? 300 : 4000); };
      ping();
    }
    return C;
  });

  // ---- state the host owns. Friends read it and ask for changes; the host's handlers decide.
  N.shared = (net, name, init) => memo(net, 'sh:' + name, () => {
    const key = '$' + name, handlers = {}, changed = list([]);
    let mine = clone(init || {}), lastSeen = '';
    const push = () => { net.set({ [key]: mine }); changed.fire(mine); };
    const S = {
      get: () => (net.isHost ? mine : ((net.host() || {}).st || {})[key] || mine),
      set(patch) { if (!net.isHost) throw new Error('Only the host changes ' + name); Object.assign(mine, patch || {}); push(); return mine; },
      replace(obj) { if (!net.isHost) throw new Error('Only the host changes ' + name); mine = obj; push(); return mine; },
      ask(action, data) {
        if (net.isHost) { const h = handlers[action]; if (h) h(data, net.me, mine); return; }
        const h = hostId(net); if (h) net.send(key + ':' + action, data === undefined ? null : data, h);
      },
      handle(action, fn) { handlers[action] = fn; },
      onChange: (fn) => changed.add(fn),
    };
    if (net.isHost) {
      push();
      net.on(key, () => {});   // (keeps the name taken)
      const seen = new Set();
      const wire = (action) => { if (seen.has(action)) return; seen.add(action); net.on(key + ':' + action, (d, from) => { const h = handlers[action]; if (h) h(d, from, mine); }); };
      const oldHandle = S.handle; S.handle = (action, fn) => { oldHandle(action, fn); wire(action); };
    } else {
      net.onPeers(() => {
        const st = ((net.host() || {}).st || {})[key]; if (!st) return;
        const s = JSON.stringify(st); if (s === lastSeen) return;
        lastSeen = s; changed.fire(st);
      });
    }
    return S;
  });

  // ---- fair close calls: claims for one key gathered for a moment; the earliest (on the shared clock) wins
  N.judge = (net, name, opts) => memo(net, 'j:' + name, () => {
    opts = Object.assign({ window: 120, trust: 400 }, opts || {});
    const clock = N.clock(net), verdicts = list([]), open = new Map();
    const decide = (k) => {
      const c = open.get(k); open.delete(k); if (!c) return;
      let pick = c.claims.slice().sort((a, b) => a.t - b.t);
      if (opts.allow) pick = pick.filter((x) => opts.allow(x.from, x.data, k));
      const w = pick[0] || null;
      const v = { k, winner: w ? w.from : null, data: w ? w.data : null, n: c.claims.length };
      net.send('$jv:' + name, v); verdicts.fire(v);
    };
    const take = (k, from, t, data) => {
      const now = clock.now(); t = Math.min(now, Math.max(now - opts.trust, +t || now));   // a claim can't be in the future or too far back
      let c = open.get(k);
      if (!c) { c = { claims: [] }; open.set(k, c); setTimeout(() => decide(k), opts.window); }
      if (!c.claims.some((x) => x.from === from)) c.claims.push({ from, t, data });
    };
    if (net.isHost) net.on('$jc:' + name, (d, from) => d && take(String(d.k), from, d.t, d.d));
    else net.on('$jv:' + name, (v) => verdicts.fire(v));
    return {
      claim(k, data) { k = String(k); const t = clock.now(); if (net.isHost) take(k, net.me, t, data); else { const h = hostId(net); if (h) net.send('$jc:' + name, { k, t, d: data === undefined ? null : data }, h); } },
      onVerdict: (fn) => verdicts.add(fn),
    };
  });

  // ---- a friend's moving thing, smoothed: ahead by its speed for the time it took to arrive, eased, snapped if far
  N.smooth = (o) => {
    o = Object.assign({ ahead: 0.3, pull: 12, snap: 4 }, o || {});
    let last = null, out = null;
    return {
      push(st) { if (st && st.p) last = { p: st.p.slice(), v: (st.v || []).slice(), t: st.t || 0 }; },
      at(now, dt) {
        if (!last) return null;
        const age = last.t ? Math.max(0, Math.min(o.ahead, (now - last.t) / 1000)) : 0;
        const want = last.p.map((x, i) => x + (last.v[i] || 0) * age);
        if (!out || Math.hypot(...want.map((x, i) => x - out[i])) > o.snap) out = want.slice();
        else { const k = Math.min(1, (dt || 1 / 60) * o.pull); out = out.map((x, i) => x + (want[i] - x) * k); }
        return out;
      },
      get raw() { return last; },
    };
  };

  /* ================================================================ SPORTS: the ball
     opts: { id: 'ball', gravity: -9.8 (on y), floor: 0, bounce: 0.55, friction: 0.8, radius: 0.12, allowSteal(from, holder, data) }
     ball.hold(p)          each frame while I hold it: where it is (in my hand)
     ball.throw(p, v)      let go: a pass or a shot. Everyone plays the same arc from the same moment.
     ball.grab()           try to take a loose ball; ball.steal(data) try to take it from whoever holds it
     ball.pos()            where to draw it now; ball.holder() (peer id or null); ball.mine(); ball.loose()
     ball.onChange(fn)     holder changed, thrown, reset. Host: ball.give(id), ball.reset(p)
     Mine feels instant: I see my grab, hold and throw at once; the host's answer follows (and wins if it differs). */
  N.ball = (net, opts) => {
    opts = Object.assign({ id: 'ball', gravity: -9.8, floor: 0, bounce: 0.55, friction: 0.8, radius: 0.12 }, opts || {});
    return memo(net, 'ball:' + opts.id, () => {
      const clock = N.clock(net), S = N.shared(net, 'b.' + opts.id, { seq: 0, holder: null, p: [0, opts.floor + opts.radius, 0], v: [0, 0, 0], t: 0, by: null });
      const J = N.judge(net, 'b.' + opts.id, { allow: (from, data, k) => {
        const st = S.get(); if (String(st.seq) !== k) return false;
        if (st.holder && st.holder !== from) return opts.allowSteal ? !!opts.allowSteal(from, st.holder, data) : true;
        return true;
      } });
      const changed = list([]), HK = '$bh.' + opts.id;
      let guess = null, handPos = null;   // guess: what I did, shown until the host's state catches up
      const cur = () => { const s = S.get(); if (guess && guess.seq > s.seq && clock.now() - guess.at < 1500) return guess; guess = null; return s; };
      const sim = (s, now) => {   // the arc from the throw, with bounces off the floor
        let p = s.p.slice(), v = s.v.slice(), t = Math.max(0, Math.min(8, (now - s.t) / 1000));
        const step = 1 / 60, floor = opts.floor + opts.radius;
        for (; t > 0; t -= step) {
          const h = Math.min(step, t);
          v[1] += opts.gravity * h; p[0] += v[0] * h; p[1] += v[1] * h; p[2] += v[2] * h;
          if (p[1] < floor) { p[1] = floor; if (v[1] < -1) { v[1] = -v[1] * opts.bounce; v[0] *= opts.friction; v[2] *= opts.friction; } else { v[1] = 0; v[0] *= Math.pow(0.3, h); v[2] *= Math.pow(0.3, h); } }
        }
        return p;
      };
      if (net.isHost) {
        S.handle('throw', (d, from, st) => {
          if (!d || st.holder !== from || d.seq !== st.seq) return;
          const now = clock.now();
          S.set({ seq: st.seq + 1, holder: null, p: d.p, v: d.v, t: Math.min(now, Math.max(now - 400, d.t || now)), by: from });
        });
        J.onVerdict((v) => { const st = S.get(); if (v.winner && String(st.seq) === v.k) { const p = sim(st, clock.now()); S.set({ seq: st.seq + 1, holder: v.winner, p, v: [0, 0, 0], t: clock.now(), by: st.holder || st.by }); } });
      }
      let lastHolder = S.get().holder, lastSeq = S.get().seq;
      const watch = () => { const s = cur(); if (s.seq !== lastSeq || s.holder !== lastHolder) { lastSeq = s.seq; lastHolder = s.holder; changed.fire(Object.assign({}, s)); } };
      S.onChange(watch);
      J.onVerdict((v) => { if (guess && guess.kind === 'grab' && v.winner !== net.me && String(guess.seq - 1) === v.k) { guess = null; watch(); } });
      const B = {
        hold(p) { if (cur().holder === net.me) { handPos = p.slice(); net.set({ [HK]: p.map(r2) }); } },
        throw(p, v) {
          const s = cur(); if (s.holder !== net.me) return false;
          const t = clock.now(), base = S.get();
          guess = { seq: base.seq + 1, holder: null, p: p.slice(), v: v.slice(), t, by: net.me, at: t, kind: 'throw' };
          S.ask('throw', { seq: base.seq, p: p.map(r2), v: v.map(r2), t });
          net.set({ [HK]: null }); watch(); return true;
        },
        grab() { const s = S.get(); if (s.holder || cur().holder === net.me) return false; J.claim(s.seq); guess = Object.assign({}, s, { seq: s.seq + 1, holder: net.me, at: clock.now(), kind: 'grab' }); watch(); return true; },
        steal(data) { const s = S.get(); if (!s.holder || s.holder === net.me) return false; J.claim(s.seq, data || null); return true; },
        pos() {
          const s = cur();
          if (s.holder === net.me) return handPos || s.p;
          if (s.holder) { const pr = net.peer(s.holder); return (pr && pr.st[HK]) || s.p; }
          return sim(s, clock.now());
        },
        holder: () => cur().holder, mine: () => cur().holder === net.me, loose: () => !cur().holder, lastThrower: () => cur().by,
        state: () => Object.assign({}, cur()),
        onChange: (fn) => changed.add(fn),
        give(id) { if (!net.isHost) return; const s = S.get(); S.set({ seq: s.seq + 1, holder: id || null, v: [0, 0, 0], t: clock.now() }); },
        reset(p) { if (!net.isHost) return; const s = S.get(); S.set({ seq: s.seq + 1, holder: null, p: p || [0, opts.floor + opts.radius, 0], v: [0, 0, 0], t: clock.now(), by: null }); },
      };
      return B;
    });
  };

  /* ================================================================ PARTY: lobby, rounds, votes, roles, scores
     party.ready(on) / party.allReady() / party.readyCount()
     host: party.start(phase, seconds?, data?)   'lobby', 'play', 'vote', 'results' or any name; seconds starts a timer
     host: party.nextRound(phase, seconds, data)  round + 1
     party.phase() -> { name, round, data, left (seconds) }; party.onPhase(fn)
     host: party.onTimeUp(fn(phaseName))
     party.vote(choice); party.votes() -> { choice: count }; party.voted() -> how many voted; host: party.whoVoted()
     host: party.assignRoles({ imposter: 1 }, 'crew'); party.role() / party.onRole(fn) (each player hears only theirs)
     host: party.score(id, n); party.scores() -> [{ id, name, score }] best first */
  N.party = (net, opts) => memo(net, 'party', () => {
    opts = Object.assign({}, opts || {});
    const clock = N.clock(net), S = N.shared(net, 'party', { phase: 'lobby', round: 0, ends: 0, data: null, ready: {}, votes: {}, scores: {} });
    const phases = list([]), timeUp = list([]), roles = list([]);
    let myRole = null, lastKey = '';
    if (net.isHost) {
      S.handle('ready', (on, from, st) => { const r = Object.assign({}, st.ready); if (on) r[from] = 1; else delete r[from]; S.set({ ready: r }); });
      S.handle('vote', (c, from, st) => { if (st.phase !== (opts.votePhase || st.phase)) return; S.set({ votes: Object.assign({}, st.votes, { [from]: c }) }); });
      S.handle('role?', (d, from) => { const r = (P._roles || {})[from]; if (r) net.send('$role', r, from); });
      let fired = 0;
      setInterval(() => { const st = S.get(); if (st.ends && clock.now() >= st.ends && fired !== st.ends) { fired = st.ends; timeUp.fire(st.phase); } }, 100);
      net.onPeers((ch) => { if (ch.left.length) { const st = S.get(), r = Object.assign({}, st.ready); for (const p of ch.left) delete r[p.id]; S.set({ ready: r }); } });
    } else {
      net.on('$role', (r) => { myRole = r; roles.fire(r); });
      setTimeout(() => S.ask('role?'), 300);
    }
    const fire = () => { const st = S.get(), k = st.phase + '#' + st.round + '#' + st.ends; if (k !== lastKey) { lastKey = k; phases.fire(P.phase()); } };
    S.onChange(fire);
    const humans = () => net.peers();
    const P = {
      ready: (on) => S.ask('ready', on === undefined ? true : !!on),
      readyCount: () => humans().filter((p) => S.get().ready[p.id]).length,
      allReady: () => humans().length > 1 && humans().every((p) => S.get().ready[p.id]),
      start(phase, seconds, data) { S.set({ phase, ends: seconds ? clock.now() + seconds * 1000 : 0, data: data === undefined ? null : data, votes: {}, ready: phase === 'lobby' ? {} : S.get().ready }); },
      nextRound(phase, seconds, data) { S.set({ round: S.get().round + 1 }); P.start(phase || 'play', seconds, data); },
      phase: () => { const st = S.get(); return { name: st.phase, round: st.round, data: st.data, left: st.ends ? Math.max(0, (st.ends - clock.now()) / 1000) : null }; },
      onPhase: (fn) => phases.add(fn),
      onTimeUp: (fn) => timeUp.add(fn),
      vote: (choice) => S.ask('vote', choice),
      votes: () => { const t = {}; for (const c of Object.values(S.get().votes)) t[c] = (t[c] || 0) + 1; return t; },
      top: () => { const t = P.votes(); let best = null, n = 0, tie = false; for (const c in t) { if (t[c] > n) { best = c; n = t[c]; tie = false; } else if (t[c] === n) tie = true; } return tie ? null : best; },
      voted: () => Object.keys(S.get().votes).length,
      whoVoted: () => Object.assign({}, S.get().votes),
      myVote: () => S.get().votes[net.me],
      assignRoles(spec, rest) {
        if (!net.isHost) return;
        const ids = humans().map((p) => p.id).sort(() => Math.random() - 0.5), out = {};
        for (const role in spec) for (let i = 0; i < spec[role] && ids.length; i++) out[ids.shift()] = role;
        for (const id of ids) out[id] = rest || 'crew';
        P._roles = out;
        for (const id in out) { if (id === net.me) { myRole = out[id]; roles.fire(myRole); } else net.send('$role', out[id], id); }
        return Object.assign({}, out);
      },
      role: () => myRole, onRole: (fn) => roles.add(fn),
      score(id, n) { if (!net.isHost) return; const sc = Object.assign({}, S.get().scores); sc[id] = (sc[id] || 0) + (n === undefined ? 1 : n); S.set({ scores: sc }); },
      scores: () => { const sc = S.get().scores; return humans().map((p) => ({ id: p.id, name: p.name, score: sc[p.id] || 0 })).sort((a, b) => b.score - a.score); },
      resetScores() { if (net.isHost) S.set({ scores: {}, round: 0 }); },
    };
    return P;
  });

  /* ================================================================ RACING
     opts: { checkpoints: [[x, z, radius], ...] in order (the first is the start/finish line), laps: 3 }
     host: race.start(countdownSeconds = 3); race.countdown() -> seconds left (<= 0: go); race.going()
     race.me(p, v, yaw)    each frame: my kart. Counts checkpoints and laps, sends it, reports my finish.
     race.karts(dt)        friends' karts, smoothed: [{ id, name, p, yaw, lap, place, done }]
     race.places()         everyone in order: [{ id, name, lap, place, time (ms, when finished) }]
     race.bumps(radius)    call each frame after race.me: friends I just hit, and they are told; race.onBump(fn(push, fromId))
     race.results()        the host's finish order */
  N.race = (net, opts) => memo(net, 'race', () => {
    opts = Object.assign({ checkpoints: [], laps: 3 }, opts || {});
    const clock = N.clock(net), S = N.shared(net, 'race', { go: 0, laps: opts.laps, results: [] }), CP = opts.checkpoints;
    const smooths = new Map(), bumped = new Map(), bumpFns = list([]);
    let me = { lap: 0, cp: 0, fin: 0, p: [0, 0, 0], v: [0, 0, 0], y: 0 };
    if (net.isHost) S.handle('finish', (ms, from, st) => { if (st.results.some((r) => r[0] === from) || !(ms > 0)) return; S.set({ results: st.results.concat([[from, Math.round(ms)]]).sort((a, b) => a[1] - b[1]) }); });
    net.on('$bump', (d, from) => { if (d && Array.isArray(d.v)) bumpFns.fire(d.v, from); });
    const dist2 = (p, c) => Math.hypot(p[0] - c[0], p[2] - c[1]);
    const progress = (r) => (r.fin ? 1e9 - r.fin : r.lap * 1000 + r.cp - (CP.length ? Math.min(0.999, dist2(r.p, CP[r.cp % CP.length]) / 1000) : 0));
    const R = {
      start(sec) { if (!net.isHost) return; S.set({ go: clock.now() + (sec === undefined ? 3 : sec) * 1000, results: [], laps: opts.laps }); },
      countdown: () => { const g = S.get().go; return g ? (g - clock.now()) / 1000 : Infinity; },
      going: () => { const g = S.get().go; return !!g && clock.now() >= g; },
      me(p, v, yaw) {
        if (R._go !== S.get().go) { R._go = S.get().go; me = { lap: 0, cp: 1 % Math.max(1, CP.length), fin: 0 }; }   // a new race: from the line
        me.p = p.slice(); me.v = (v || [0, 0, 0]).slice(); me.y = yaw || 0;
        if (R.going() && !me.fin && CP.length) {
          const c = CP[me.cp % CP.length];
          if (dist2(p, c) < (c[2] || 6)) {
            if (me.cp % CP.length === 0) { me.lap++; if (me.lap >= S.get().laps) { me.fin = clock.now() - S.get().go; S.ask('finish', me.fin); } }
            me.cp = (me.cp + 1) % CP.length;
          }
        }
        net.set({ rk: { p: me.p.map(r2), v: me.v.map(r2), y: r2(me.y), t: Math.round(clock.now()), lap: me.lap, cp: me.cp, fin: me.fin } });
        return { lap: me.lap, cp: me.cp, done: !!me.fin };
      },
      karts(dt) {
        const now = clock.now(), out = [], pl = R.places();
        for (const p of net.peers()) {
          if (p.isMe || !p.st.rk) continue;
          let s = smooths.get(p.id); if (!s) smooths.set(p.id, s = N.smooth());
          s.push(p.st.rk);
          const at = s.at(now, dt), place = pl.findIndex((x) => x.id === p.id) + 1;
          out.push({ id: p.id, name: p.name, p: at, yaw: p.st.rk.y, lap: p.st.rk.lap, place, done: !!p.st.rk.fin });
        }
        for (const id of [...smooths.keys()]) if (!net.peer(id)) smooths.delete(id);
        return out;
      },
      places() {
        const all = net.peers().filter((p) => p.isMe || p.st.rk).map((p) => {
          const r = p.isMe ? me : p.st.rk;
          return { id: p.id, name: p.name, lap: r.lap || 0, cp: r.cp || 0, p: r.p || [0, 0, 0], fin: r.fin || 0 };
        });
        const res = S.get().results, at = (id) => { const i = res.findIndex((x) => x[0] === id); return i < 0 ? 1e9 : i; };
        all.sort((a, b) => (at(a.id) - at(b.id)) || (progress(b) - progress(a)));
        return all.map((r, i) => ({ id: r.id, name: r.name, lap: r.lap, place: i + 1, time: (res.find((x) => x[0] === r.id) || [])[1] || null }));
      },
      bumps(radius) {
        radius = radius || 1.2; const hits = [], now = Date.now();
        for (const k of R.karts(0)) {
          if (!k.p) continue;
          const dx = k.p[0] - me.p[0], dz = k.p[2] - me.p[2], d = Math.hypot(dx, dz);
          if (d > radius * 2 || d < 1e-3 || now - (bumped.get(k.id) || 0) < 500) continue;
          const nx = dx / d, nz = dz / d, raw = net.peer(k.id).st.rk.v || [0, 0, 0];
          const closing = (me.v[0] - raw[0]) * nx + (me.v[2] - raw[2]) * nz;
          if (closing <= 0.5) continue;
          bumped.set(k.id, now);
          const push = [r2(nx * closing * 0.8), 0, r2(nz * closing * 0.8)];
          net.send('$bump', { v: push }, k.id);
          hits.push({ id: k.id, push: [-push[0], 0, -push[2]] });   // and I bounce back
        }
        return hits;
      },
      onBump: (fn) => bumpFns.add(fn),
      results: () => S.get().results.map((r) => ({ id: r[0], name: (net.peer(r[0]) || {}).name || '?', time: r[1] })),
    };
    return R;
  });

  /* ================================================================ CO-OP
     coop.deposit(item, n); coop.take(item, n) -> the host answers coop.onGot(fn(item, n)); coop.stash() -> { item: n }
     coop.down(on) I'm down (or up); coop.isDown(id); coop.revive(id, dt, seconds = 2) call while holding the button
       next to them: -> progress 0..1, and at 1 they are up; coop.onRevived(fn(byId)) on the one revived
     host: coop.spawn(id, data) / coop.change(id, patch) / coop.remove(id); coop.things() -> { id: data } (enemies, crates)
     coop.hit(id, amount) -> the host takes hp off (things with hp; at 0 removed) or its own: host coop.onHit(fn(id, n, from))
     host: coop.wave(n, delaySeconds); coop.waveInfo() -> { n, left }; coop.onWave(fn(n)) */
  N.coop = (net) => memo(net, 'coop', () => {
    const clock = N.clock(net), S = N.shared(net, 'coop', { stash: {}, things: {}, wave: 0, waveAt: 0 });
    const got = list([]), revived = list([]), waves = list([]), hitFns = [], hits = list(hitFns);
    const progress = new Map();
    let lastWave = S.get().wave;
    if (net.isHost) {
      S.handle('deposit', (d, from, st) => { if (!d || !(d.n > 0)) return; const s = Object.assign({}, st.stash); s[d.item] = (s[d.item] || 0) + d.n; S.set({ stash: s }); });
      S.handle('take', (d, from, st) => {
        if (!d || !(d.n > 0) || (st.stash[d.item] || 0) < d.n) return;
        const s = Object.assign({}, st.stash); s[d.item] -= d.n; if (!s[d.item]) delete s[d.item]; S.set({ stash: s });
        if (from === net.me) got.fire(d.item, d.n); else net.send('$got', d, from);
      });
      S.handle('hit', (d, from, st) => {
        if (!d || !st.things[d.id]) return;
        if (hitFns.length) return hits.fire(d.id, d.n, from);
        const th = st.things[d.id]; if (typeof th.hp !== 'number') return;
        const hp = th.hp - (d.n || 0);
        if (hp <= 0) C.remove(d.id); else C.change(d.id, { hp });
      });
    } else net.on('$got', (d) => got.fire(d.item, d.n));
    net.on('$up', (d, from) => { net.set({ dn: 0 }); revived.fire(from); });
    S.onChange((st) => { if (st.wave !== lastWave) { lastWave = st.wave; waves.fire(st.wave); } });
    const C = {
      deposit: (item, n) => S.ask('deposit', { item, n: n || 1 }),
      take: (item, n) => S.ask('take', { item, n: n || 1 }),
      stash: () => Object.assign({}, S.get().stash),
      onGot: (fn) => got.add(fn),
      down: (on) => net.set({ dn: on === undefined || on ? 1 : 0 }),
      isDown: (id) => { const p = net.peer(id || net.me); return !!(p && p.st.dn); },
      revive(id, dt, seconds) {
        if (!C.isDown(id)) { progress.delete(id); return 0; }
        const v = Math.min(1, (progress.get(id) || 0) + (dt || 0) / (seconds || 2));
        progress.set(id, v);
        if (v >= 1) { progress.delete(id); if (id === net.me) { net.set({ dn: 0 }); revived.fire(net.me); } else net.send('$up', 1, id); }
        return v;
      },
      onRevived: (fn) => revived.add(fn),
      spawn(id, data) { if (!net.isHost) return; S.set({ things: Object.assign({}, S.get().things, { [id]: data || {} }) }); },
      change(id, patch) { if (!net.isHost) return; const t = S.get().things; if (!t[id]) return; S.set({ things: Object.assign({}, t, { [id]: Object.assign({}, t[id], patch) }) }); },
      remove(id) { if (!net.isHost) return; const t = Object.assign({}, S.get().things); delete t[id]; S.set({ things: t }); },
      things: () => Object.assign({}, S.get().things),
      hit: (id, n) => S.ask('hit', { id, n: n || 1 }),
      onHit: (fn) => hits.add(fn),
      wave(n, delay) { if (!net.isHost) return; S.set({ wave: n, waveAt: clock.now() + (delay || 0) * 1000 }); },
      waveInfo: () => { const st = S.get(); return { n: st.wave, left: Math.max(0, (st.waveAt - clock.now()) / 1000) }; },
      onWave: (fn) => waves.add(fn),
    };
    return C;
  });
})();
