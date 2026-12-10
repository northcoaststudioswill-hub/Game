/* NCNet: room-code online play for any web game. One plain file with no build step and nothing else needed.
 *
 *   const net = await NCNet.host({ game: 'my-game', name: 'Sam' });   // net.code is 'KQXT': read it to your friends
 *   const net = await NCNet.join('KQXT', { game: 'my-game', name: 'Ali' });   // rejects 'No game with that code'
 *   net.set({ p: [x, y, z], yaw });           // MY state: latest wins, sent about 15 times a second, newcomers get it
 *   net.peers()                               // [{ id, name, isMe, isHost, st }] with everyone's last state
 *   net.onPeers(({ peers, joined, left }) => ...)
 *   net.send('hit', { who, amount }, to?)     // a one-off message (to = a peer id, or everyone). Keep it small:
 *                                             // in an artifact room, state under 2 KB and each message under 1.8 KB
 *   net.on('hit', (data, from) => ...)        // returns a function that stops listening
 *   net.onLeave((why) => ...)                 // the game ended for me: I left, or the host left
 *   net.leave()
 *
 * The host is the referee: one-off messages and anything that must agree for everyone (who won, what is picked up,
 * where enemies are) is decided by the host and sent out. Everyone moves their own player and set()s it.
 *
 * How it connects ('transport' picks one; by default the first that works):
 *   'room'  - inside a Claude artifact published with capabilities {room: {}}. Free, no server. Friends must be
 *             signed in and invited to the artifact. Uses presence only, so Viewers can play too.
 *   'web'   - any normal web page: browser to browser with PeerJS and its free public broker (0.peerjs.com).
 *             The host's browser relays. Loads vendor/peerjs.min.js by itself when it is not already on the page.
 *             Some phone networks block browser-to-browser links (there is no relay server).
 *   'local' - tabs on the same device (BroadcastChannel). For tests and trying it alone.
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || window.NCNet) return;
  const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const rid = () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
  const newCode = (n) => Array.from({ length: n || 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');
  const cleanCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  const slug = (s) => String(s || 'game').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24) || 'game';
  const BEAT = 1000, GONE = 6000, FIND = 8000, RATE = 66;
  const NCNet = { version: 1, newCode, cleanCode, peerjsUrl: null };

  // ---- the shared part: peers, state, messages. A transport gives it raw arrivals.
  function makeNet(o, isHost, code, kind) {
    const me = o.id || rid();
    const peers = new Map(), ons = {}, peerFns = [], leaveFns = [];
    const self = { id: me, name: String(o.name || 'Player').slice(0, 24), isMe: true, isHost, st: {}, seen: Date.now() };
    peers.set(me, self);
    let alive = true, tr = null, stTimer = null, lastSt = 0;
    const view = (p) => ({ id: p.id, name: p.name, isMe: !!p.isMe, isHost: !!p.isHost, st: p.st });
    const fire = (joined, left, updated) => { const ps = net.peers(); for (const f of peerFns.slice()) try { f({ peers: ps, joined, left, updated }); } catch (e) { console.error(e); } };
    const core = {
      me, self, isHost,
      // somebody is here (or still here): info = { name, host, st }
      seen(id, info) {
        if (!alive || id === me) return;
        let p = peers.get(id); const fresh = !p;
        if (fresh) { p = { id, name: 'Player', isHost: false, st: {} }; peers.set(id, p); }
        p.seen = Date.now();
        if (info.name != null) p.name = String(info.name).slice(0, 24);
        if (info.host != null) p.isHost = !!info.host;
        if (info.st) p.st = info.st;
        if (fresh) fire([view(p)], [], []); else if (info.st) fire([], [], [view(p)]);
        if (fresh && core.onNew) core.onNew(id);
      },
      gone(id) {
        const p = peers.get(id); if (!p || id === me) return;
        peers.delete(id); fire([], [view(p)], []);
        if (p.isHost && !isHost) end('The host left');
      },
      msg(from, topic, data) {
        if (!alive) return;
        for (const f of (ons[topic] || []).slice()) try { f(data, from); } catch (e) { console.error(e); }
      },
      end: (why) => end(why),
    };
    function end(why) {
      if (!alive) return; alive = false; clearTimeout(stTimer);
      try { tr && tr.close(); } catch (e) { /* closing anyway */ }
      for (const f of leaveFns.slice()) try { f(why || 'Left'); } catch (e) { console.error(e); }
    }
    const flush = () => { stTimer = null; lastSt = Date.now(); if (alive && tr) tr.state(self.st); };
    const net = {
      code, me, isHost, transport: kind, game: o.game,
      set(patch) {
        Object.assign(self.st, patch || {});
        if (stTimer) return;
        const wait = Math.max(0, RATE - (Date.now() - lastSt));
        stTimer = setTimeout(flush, wait);
      },
      state: () => self.st,
      peers: () => [...peers.values()].map(view),
      peer: (id) => peers.has(id) ? view(peers.get(id)) : null,
      host: () => { for (const p of peers.values()) if (p.isHost) return view(p); return null; },
      onPeers(fn) { peerFns.push(fn); return () => { const i = peerFns.indexOf(fn); if (i >= 0) peerFns.splice(i, 1); }; },
      send(topic, data, to) { if (alive && tr) tr.send(String(topic), data === undefined ? null : data, to || null); },
      on(topic, fn) { (ons[topic] = ons[topic] || []).push(fn); return () => { const a = ons[topic], i = a ? a.indexOf(fn) : -1; if (i >= 0) a.splice(i, 1); }; },
      onLeave(fn) { leaveFns.push(fn); return () => { const i = leaveFns.indexOf(fn); if (i >= 0) leaveFns.splice(i, 1); }; },
      leave() { end('You left'); },
      connected: () => alive && !!tr && tr.connected(),
      get alive() { return alive; },
    };
    return { net, core, attach(t) { tr = t; } };
  }

  // ---- a message bus with heartbeats (local and web share it). post(msg) reaches the others.
  function busTransport(core, post, extra) {
    const st = () => core.self.st, info = () => ({ n: core.self.name, h: core.isHost });
    const out = (m) => { m.f = core.me; post(m); };
    const timer = setInterval(() => {
      out(Object.assign({ k: 'hb', s: st() }, info()));
      const now = Date.now();
      for (const p of extra.peers()) if (!p.isMe && now - (extra.seenAt(p.id) || 0) > GONE) core.gone(p.id);
    }, BEAT);
    core.onNew = () => out(Object.assign({ k: 'hb', s: st() }, info()));
    return {
      recv(m) {
        if (!m || m.f === core.me) return;
        if (m.k === 'bye') return core.gone(m.f);
        if (m.k === 'hb' || m.k === 'hi') core.seen(m.f, { name: m.n, host: m.h, st: m.s });
        else if (m.k === 'st') core.seen(m.f, { st: m.s });
        else if (m.k === 'ev') { core.seen(m.f, {}); if (!m.to || m.to === core.me) core.msg(m.f, m.t, m.d); }
      },
      hello: () => out(Object.assign({ k: 'hi', s: st() }, info())),
      state: (s) => out({ k: 'st', s }),
      send: (t, d, to) => out({ k: 'ev', t, d, to }),
      bye: () => { try { out({ k: 'bye' }); } catch (e) { /* gone */ } clearInterval(timer); },
    };
  }

  // ---- local: BroadcastChannel between tabs on this device
  function openLocal(o, isHost, code) {
    if (typeof BroadcastChannel === 'undefined') return Promise.reject(new Error('This browser cannot do local play'));
    const { net, core, attach } = makeNet(o, isHost, code, 'local');
    const ch = new BroadcastChannel('ncnet:' + slug(o.game) + ':' + code);
    const seen = new Map(), oldSeen = core.seen;
    core.seen = (id, info) => { seen.set(id, Date.now()); oldSeen(id, info); };
    const bus = busTransport(core, (m) => ch.postMessage(m), { peers: net.peers, seenAt: (id) => seen.get(id) });
    ch.onmessage = (e) => bus.recv(e.data);
    attach({ state: bus.state, send: bus.send, connected: () => true, close() { bus.bye(); ch.close(); } });
    bus.hello();
    return isHost ? Promise.resolve(net) : waitForHost(net, core);
  }

  // a joiner waits until it hears the host
  function waitForHost(net, core) {
    return new Promise((ok, no) => {
      if (net.host()) return ok(net);
      const off = net.onPeers(() => { if (net.host()) { off(); clearTimeout(t); ok(net); } });
      const t = setTimeout(() => { off(); core.end('No game with that code'); no(new Error('No game with that code')); }, FIND);
    });
  }

  // ---- web: PeerJS, the host's browser in the middle
  function loadPeer() {
    const P = window.Peer || (window.peerjs && window.peerjs.Peer);
    if (P) return Promise.resolve(P);
    return new Promise((ok, no) => {
      const s = document.createElement('script');
      const here = [...document.scripts].map((x) => x.src).find((u) => /(?:greybox|ncnet)[^/]*\.js(\?|$)/.test(u || ''));
      s.src = NCNet.peerjsUrl || (here ? new URL('vendor/peerjs.min.js', here.replace(/net\/ncnet\.js.*$/, '')).href : 'vendor/peerjs.min.js');
      s.onload = () => { const Q = window.Peer || (window.peerjs && window.peerjs.Peer); Q ? ok(Q) : no(new Error('PeerJS did not load')); };
      s.onerror = () => no(new Error('Could not load PeerJS'));
      document.head.appendChild(s);
    });
  }
  async function openWeb(o, isHost, code) {
    const Peer = await loadPeer();
    const { net, core, attach } = makeNet(o, isHost, code, 'web');
    const hostId = 'ncnet-' + slug(o.game) + '-' + code.toLowerCase();
    const peer = isHost ? new Peer(hostId, o.peerOptions || {}) : new Peer(o.peerOptions || {});
    const seen = new Map(), oldSeen = core.seen;
    core.seen = (id, info) => { seen.set(id, Date.now()); oldSeen(id, info); };
    const conns = new Map();   // host: peerjs connection -> player id
    let toHost = null;
    const sendConn = (c, m) => { try { if (c.open) c.send(m); } catch (e) { /* dropped */ } };
    const post = (m) => {
      if (isHost) { for (const c of conns.keys()) if (!m.to || conns.get(c) === m.to) sendConn(c, m); }
      else if (toHost) sendConn(toHost, m);
    };
    const bus = busTransport(core, post, { peers: net.peers, seenAt: (id) => seen.get(id) });
    const ready = new Promise((ok, no) => {
      peer.on('error', (e) => {
        const t = e && e.type;
        if (t === 'peer-unavailable') no(new Error('No game with that code'));
        else if (t === 'unavailable-id') no(new Error('That code is taken'));
        else if (!net.alive) return;
        else if (t === 'network' || t === 'server-error' || t === 'socket-error' || t === 'browser-incompatible') { no(new Error('Could not reach the internet game service')); core.end('Lost the connection'); }
      });
      peer.on('open', () => {
        if (isHost) return ok();
        toHost = peer.connect(hostId, { reliable: true });
        toHost.on('open', () => { bus.hello(); ok(); });
        toHost.on('data', (m) => bus.recv(m));
        toHost.on('close', () => core.end('The host left'));
      });
      if (isHost) peer.on('connection', (c) => {
        c.on('data', (m) => {
          if (!m || typeof m !== 'object') return;
          if (!conns.get(c) && m.f) conns.set(c, m.f);
          if (m.f !== conns.get(c)) return;   // one connection speaks for one player
          bus.recv(m);
          for (const d of conns.keys()) if (d !== c && (!m.to || conns.get(d) === m.to)) sendConn(d, m);   // pass it on
        });
        c.on('open', () => conns.set(c, conns.get(c) || null));
        const drop = () => { const id = conns.get(c); conns.delete(c); if (id) { core.gone(id); post({ k: 'bye', f: id }); } };
        c.on('close', drop); c.on('error', drop);
      });
      setTimeout(() => no(new Error(isHost ? 'Could not reach the internet game service' : 'No game with that code')), FIND + 4000);
    });
    attach({ state: bus.state, send: bus.send, connected: () => !peer.disconnected && !peer.destroyed,
      close() { bus.bye(); setTimeout(() => { try { peer.destroy(); } catch (e) { /* gone */ } }, 50); } });
    try { await ready; } catch (e) { core.end(e.message); throw e; }
    return isHost ? net : waitForHost(net, core);
  }

  // ---- room: the Claude artifact room capability. Everything rides on presence (Viewers can set presence, not emit).
  async function getRoom() {
    try { return window.claude && window.claude.use ? await window.claude.use('room') : null; } catch (e) { return null; }
  }
  async function openRoom(o, isHost, code, lobby) {
    const room = await lobby.join(('nc-' + slug(o.game).slice(0, 20) + '-' + code).toLowerCase());
    const { net, core, attach } = makeNet(o, isHost, code, 'room');
    const sent = [];   // my recent one-off messages: [{q, t, d, to}]
    let seq = 0;
    const heard = new Map();   // peer label -> { id, q }
    const put = (patch) => room.presence(patch).catch(() => { /* rate limited: the next one carries it */ });
    const mine = () => ({ i: core.me, n: core.self.name, h: isHost, s: core.self.st, e: sent });
    const read = (p) => {
      const pr = p.presence || {}; if (!pr.i || p.isMe) return;
      const ev = Array.isArray(pr.e) ? pr.e : [];
      const h = heard.get(p.peer) || { id: pr.i, q: ev.length ? ev[ev.length - 1].q : 0 };   // what they said before I came is not replayed
      heard.set(p.peer, h);
      core.seen(pr.i, { name: pr.n, host: pr.h, st: pr.s || {} });
      for (const m of ev) if (m && m.q > h.q) {   // one-off messages ride along in presence: the last 12
        h.q = m.q;
        if (!m.to || m.to === core.me) core.msg(pr.i, m.t, m.d);
      }
    };
    const offPeers = room.onPeers((c) => {
      for (const p of c.joined) read(p);
      for (const p of c.updated) read(p);
      for (const p of c.left) { const h = heard.get(p.peer); heard.delete(p.peer); if (h) core.gone(h.id); }
    });
    attach({
      state: () => { if (JSON.stringify(core.self.st).length > 2000) console.warn('NCNet: state over 2 KB is too big for an artifact room'); put({ s: core.self.st }); },
      send(t, d, to) {
        if (JSON.stringify(d).length > 1800) { console.warn('NCNet: a message over 1.8 KB cannot go through an artifact room: ' + t); return; }
        sent.push({ q: ++seq, t, d, to }); while (sent.length > 12) sent.shift();
        while (sent.length > 1 && JSON.stringify(mine()).length > 3900) sent.shift();   // presence holds 4 KB at most
        put({ e: sent });
      },
      connected: () => room.connected(),
      close() { offPeers(); room.leave().catch(() => {}); },
    });
    await put(mine());
    return isHost ? net : waitForHost(net, core);
  }

  // ---- pick a transport and go
  async function open(o, isHost, code) {
    o = Object.assign({ game: 'game' }, o || {});
    const want = o.transport || 'auto';
    if (want === 'local') return openLocal(o, isHost, code);
    if (want === 'room' || want === 'auto') {
      const lobby = await getRoom();
      if (lobby) return openRoom(o, isHost, code, lobby);
      if (want === 'room') throw new Error('Online rooms are not available on this page');
    }
    if (want === 'web' || want === 'auto') {
      try { return await openWeb(o, isHost, code); } catch (e) { if (want === 'web' || /code/.test(e.message)) throw e; }
    }
    return openLocal(o, isHost, code);
  }
  NCNet.host = async (o) => {
    for (let i = 0; i < 4; i++) {
      try { return await open(o, true, cleanCode((o && o.code) || newCode(4))); }
      catch (e) { if (!/taken/.test(e.message) || (o && o.code)) throw e; }
    }
    throw new Error('Could not make a game code');
  };
  NCNet.join = (code, o) => {
    code = cleanCode(code);
    if (code.length < 3) return Promise.reject(new Error('Type the code your friend sees'));
    return open(o, false, code);
  };
  // which transport 'auto' would use here, without connecting
  NCNet.which = async () => (await getRoom()) ? 'room' : (typeof RTCPeerConnection !== 'undefined' ? 'web' : 'local');
  window.NCNet = NCNet;
})();
