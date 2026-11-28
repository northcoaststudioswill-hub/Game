// GOT NEXT — online for the hosted web build.
// On the claude.ai link the page is handed a live "room" (window.claude). Anywhere else (a Netlify address, say) there is
// no window.claude, so this file builds the same room out of a Firebase Realtime Database and anonymous sign-in. net.js
// then runs unchanged: the same presence, crews, invites and host-and-guest games.
//   lobby      /lobby/<peer>          one node per open page: its presence fields, each a JSON string
//   game rooms /rooms/<name>/<peer>   the same, for one shared game (the host's snapshots and the guests' sticks)
// A node removes itself when its page goes away (onDisconnect) and also carries a heartbeat (_t), so a phone that
// vanished without saying goodbye drops off the list after about 45 seconds.
'use strict';
const FB_CONFIG = {
  apiKey: 'AIzaSyC2mxj_xL2X010kbjvRAty2GYD_mSOMoqU', authDomain: 'got-next-8a35e.firebaseapp.com',
  databaseURL: 'https://got-next-8a35e-default-rtdb.firebaseio.com', projectId: 'got-next-8a35e',
  storageBucket: 'got-next-8a35e.firebasestorage.app', messagingSenderId: '916186169714', appId: '1:916186169714:web:1e14997e545235943b5deb'
};
const FB_SDK_VER = '10.14.1', FB_SDK = ['firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-database-compat.js'];
// what the Online screen shows: status 'off' (not in use), 'connecting', 'online', 'error'
const FB = { on: false, slow: false, status: 'off', err: '', uid: null, pid: null, db: null, conn: false, lobby: null, rooms: new Set(), connH: new Set(), boot: null };

function fbLoad(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('could not load ' + src)); document.head.appendChild(s); }); }
function fbWhy(e) {
  const c = String((e && e.code) || ''), m = String((e && e.message) || e || '');
  if (/operation-not-allowed|admin-restricted/.test(c)) return 'Anonymous sign-in is switched off in Firebase (Authentication → Sign-in method → Anonymous).';
  if (/PERMISSION_DENIED|permission/i.test(c + m)) return 'The database rules are refusing this player. Paste the rules from gotnext/firebase.rules.json into Firebase (Realtime Database → Rules → Publish).';
  if (/network|offline|load/i.test(c + m)) return 'No connection to Firebase (' + (m || c).slice(0, 80) + ').';
  return (c + ' ' + m).trim().slice(0, 160) || 'Unknown error.';
}
function fbRandId(n) { const a = new Uint8Array(n); (crypto || msCrypto).getRandomValues(a); return Array.from(a, v => 'abcdefghijklmnopqrstuvwxyz0123456789'[v % 36]).join(''); }
function fbSet(st, err) { FB.status = st; FB.err = err || ''; try { if (typeof uiHud === 'function' && typeof S !== 'undefined' && S) uiHud(); } catch (e) { } }

// ---------- one room: the lobby, or a named game room ----------
function fbRoom(base) {
  const db = FB.db, ref = db.ref(base), mine = db.ref(base + '/' + FB.pid), peers = new Map(), H = new Set(), EH = new Set();
  let my = {}, myRaw = {}, pend = {}, gone = false, armed = false, flushT = 0, fireT = 0, arr = null, hbT = 0, chkT = 0, lastBeat = 0;
  let chg = { j: new Map(), l: new Map(), u: new Map() };
  const T = () => performance.now();
  const err = (code, message) => Promise.reject({ code, message });
  function mk(p) { return Object.freeze({ peer: p.pid, by: p.by || null, isMe: p.pid === FB.pid || (!!p.by && p.by === FB.uid), sameTab: p.pid === FB.pid, kind: 'viewer', guest: false, presence: p.pres, updatedAt: p.at }); }
  function list() { return arr || (arr = Object.freeze([...peers.values()].map(p => p.obj))); }
  function sched() { if (!fireT) fireT = setTimeout(fire, 0); }
  function added(p) { arr = null; if (chg.l.has(p.pid)) { chg.l.delete(p.pid); chg.u.set(p.pid, p.obj); } else chg.j.set(p.pid, p.obj); sched(); }
  function updated(p) { arr = null; if (chg.j.has(p.pid)) chg.j.set(p.pid, p.obj); else chg.u.set(p.pid, p.obj); sched(); }
  function removed(p) { arr = null; chg.u.delete(p.pid); if (chg.j.has(p.pid)) chg.j.delete(p.pid); else chg.l.set(p.pid, p.obj); sched(); }
  function fire() {
    fireT = 0; const c = chg; chg = { j: new Map(), l: new Map(), u: new Map() }; if (!c.j.size && !c.l.size && !c.u.size) return;
    const out = Object.freeze({ peers: list(), joined: Object.freeze([...c.j.values()]), left: Object.freeze([...c.l.values()]), updated: Object.freeze([...c.u.values()]) });
    for (const h of [...H]) { try { h(out); } catch (e) { console.error(e); } }
  }
  function selfChanged() {
    let p = peers.get(FB.pid), isNew = !p; if (!p) p = { pid: FB.pid, by: FB.uid, raw: {}, pres: {}, seen: T(), at: 0, obj: null };
    p.pres = Object.freeze(Object.assign({}, my)); p.at = Date.now(); p.obj = mk(p); peers.set(FB.pid, p); isNew ? added(p) : updated(p);
  }
  function remote(pid, val) {
    if (gone || pid === FB.pid) return; let p = peers.get(pid); const isNew = !p, raw = val && typeof val === 'object' ? val : {};
    if (!p) p = { pid, by: null, raw: {}, pres: {}, seen: 0, at: 0, obj: null };
    let changed = isNew, beat = false; const pres = Object.assign({}, p.pres);
    for (const k in raw) {
      const s = raw[k]; if (p.raw[k] === s) continue; p.raw[k] = s; beat = true;
      if (k === '_t') continue; if (k === 'u') { if (typeof s === 'string') { p.by = s; changed = true; } continue; }
      if (typeof s !== 'string') continue; try { pres[k] = JSON.parse(s); changed = true; } catch (e) { }
    }
    for (const k in p.raw) if (!(k in raw)) { delete p.raw[k]; beat = true; if (k !== 'u' && k !== '_t' && k in pres) { delete pres[k]; changed = true; } }
    if (beat) p.seen = T();
    if (changed) { p.pres = Object.freeze(pres); p.at = Date.now(); p.obj = mk(p); peers.set(pid, p); isNew ? added(p) : updated(p); }
  }
  function drop(pid) { const p = peers.get(pid); if (!p || pid === FB.pid) return; peers.delete(pid); removed(p); }
  function beat() { if (gone || !Object.keys(myRaw).length) return; lastBeat = T(); mine.update({ u: FB.uid, _t: Date.now() }).catch(() => { }); }
  // (re)state who I am: after the first connection, and after every reconnect (the server may have cleared me meanwhile)
  function assert() {
    if (gone || !FB.conn || !Object.keys(myRaw).length) return;
    mine.onDisconnect().remove().catch(() => { }); mine.update(Object.assign({}, myRaw, { u: FB.uid, _t: Date.now() })).catch(e => bad(e));
  }
  function flush() {
    flushT = 0; if (gone) return; const out = pend; pend = {}; if (!Object.keys(out).length) return;
    out.u = FB.uid; out._t = Date.now(); lastBeat = T();
    if (!armed) { armed = true; mine.onDisconnect().remove().catch(() => { }); }
    mine.update(out).catch(e => bad(e));
  }
  function bad(e) { fbSet('error', fbWhy(e)); for (const f of [...EH]) { try { f({ code: 'not_granted', message: FB.err }); } catch (x) { } } EH.clear(); }
  const room = {
    peers: () => list(),
    connected: () => FB.conn,
    onConnection(h, eh) { FB.connH.add(h); setTimeout(() => { try { h(FB.conn); } catch (e) { } }, 0); if (typeof eh === 'function') EH.add(eh); return () => { FB.connH.delete(h); EH.delete(eh); }; },
    onPeers(h, eh) {
      H.add(h); if (typeof eh === 'function') EH.add(eh);
      setTimeout(() => { if (!H.has(h) || gone) return; try { h(Object.freeze({ peers: list(), joined: list(), left: Object.freeze([]), updated: Object.freeze([]) })); } catch (e) { console.error(e); } }, 0);
      return () => { H.delete(h); EH.delete(eh); };
    },
    async presence(patch) {
      if (gone) return err('invalid_argument', 'this room was left'); const merged = Object.assign({}, my), enc = {};
      for (const k in patch) {
        if (!/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(k) || k === 'u') return err('invalid_argument', 'bad presence key ' + k);
        const v = patch[k]; if (v === null || v === undefined) { delete merged[k]; enc[k] = null; } else { merged[k] = v; enc[k] = JSON.stringify(v); }
      }
      if (new TextEncoder().encode(JSON.stringify(merged)).length > 4096) return err('invalid_argument', 'presence is over 4 KiB');
      my = merged; for (const k in enc) { if (enc[k] === null) delete myRaw[k]; else myRaw[k] = enc[k]; } Object.assign(pend, enc);
      selfChanged(); if (!flushT) flushT = setTimeout(flush, 40);
    },
    async emit() { return err('not_permitted', 'this build uses presence only'); },
    on() { return () => { }; },
    async join(name) { if (!/^[a-z0-9][a-z0-9_.-]{0,47}$/i.test(String(name))) return err('invalid_argument', 'bad room name'); return fbRoom('rooms/' + name); },
    async leave() {
      if (gone) return; gone = true; clearInterval(hbT); clearInterval(chkT); clearTimeout(flushT); FB.rooms.delete(api);
      try { ref.off(); } catch (e) { } try { mine.onDisconnect().cancel(); } catch (e) { } mine.remove().catch(() => { }); H.clear(); EH.clear();
    }
  };
  const api = { assert, room };
  ref.on('child_added', s => remote(s.key, s.val()), bad); ref.on('child_changed', s => remote(s.key, s.val()), bad); ref.on('child_removed', s => drop(s.key), bad);
  hbT = setInterval(beat, 8000);
  chkT = setInterval(() => { for (const [pid, p] of peers) if (pid !== FB.pid && T() - p.seen > 45000) drop(pid); }, 5000);
  FB.rooms.add(api); selfChanged(); return room;
}

// ---------- start-up ----------
function fbReady() {
  if (FB.boot) return FB.boot;
  return FB.boot = (async () => {
    try {
      fbSet('connecting');
      if (!window.firebase) for (const f of FB_SDK) { try { await fbLoad('vendor/' + f); } catch (e) { await fbLoad('https://www.gstatic.com/firebasejs/' + FB_SDK_VER + '/' + f); } }
      const app = firebase.apps && firebase.apps.length ? firebase.app() : firebase.initializeApp(FB_CONFIG), auth = firebase.auth(app);
      let u = auth.currentUser; if (!u) u = (await auth.signInAnonymously()).user;
      FB.uid = u.uid; FB.pid = fbRandId(10); FB.db = firebase.database(app);
      FB.db.ref('.info/connected').on('value', s => { const c = !!s.val(); if (c) FB.slow = false; if (c !== FB.conn) { FB.conn = c; for (const h of [...FB.connH]) { try { h(c); } catch (e) { } } } if (c) { if (FB.status !== 'error') fbSet('online'); for (const r of FB.rooms) r.assert(); } else if (FB.status === 'online') fbSet('connecting'); });
      FB.lobby = fbRoom('lobby'); FB.on = true; setTimeout(() => { if (!FB.conn) { FB.slow = true; fbSet(FB.status, FB.err); } }, 15000); return FB.lobby;
    } catch (e) { fbSet('error', fbWhy(e)); FB.boot = null; return null; }
  })();
}
// the same door the Claude link has: window.claude.use(name)
if (!window.claude && /^https?:$/.test(location.protocol)) {
  FB.on = true; fbSet('connecting');
  window.claude = { use(name) { if (name === 'room') return fbReady(); if (name === 'user') return fbReady().then(r => r ? { id: async () => FB.uid } : null); return Promise.resolve(null); } };
}
function fbRetry() { FB.boot = null; fbReady().then(r => { if (r && typeof netInit === 'function') netInit(); }); }
