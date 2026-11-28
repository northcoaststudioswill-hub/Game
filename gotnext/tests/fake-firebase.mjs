// A stand-in for the parts of Firebase the game uses (compat API: anonymous auth + Realtime Database), so the hosted
// build's online code can be tested without a network. One shared tree per browser context, kept in step between pages with a
// BroadcastChannel; listeners fire from a before/after diff (child_added / child_changed / child_removed / value), the way the
// real thing reports them. It does NOT enforce the security rules: those are checked by tests/rules.mjs reasoning and, for
// real, by the Rules simulator in the Firebase console.
//   ctx.addInitScript(FAKE, { uid })            before the page loads
//   page.evaluate(() => window.__fakeFb.drop())  the page's network dies: its onDisconnect writes run, it stops writing
export const FAKE = opts => {
  const uid = opts.uid, bc = new BroadcastChannel('fake-firebase'), clone = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
  let tree = {}, dead = false, disc = [], L = [], synced = false; const mine = [];     /* my own writes made before the first sync are put back on top of it */
   const parts = p => String(p).split('/').filter(Boolean), got = { sent: 0, bytes: 0 };
  const getAt = (t, path) => { let n = t; for (const k of parts(path)) { if (n === null || typeof n !== 'object') return undefined; n = n[k]; } return n; };
  const sv = v => { if (v && typeof v === 'object') { if (v['.sv'] === 'timestamp') return Date.now(); for (const k in v) v[k] = sv(v[k]); } return v; };
  function setAt(path, val) {
    const ps = parts(path); if (!ps.length) { tree = val && typeof val === 'object' ? val : {}; return; }
    if (val === null || val === undefined) {
      let n = tree; const st = []; for (let i = 0; i < ps.length - 1; i++) { if (!n || typeof n[ps[i]] !== 'object') return; st.push([n, ps[i]]); n = n[ps[i]]; } delete n[ps[ps.length - 1]];
      for (let i = st.length - 1; i >= 0; i--) { const [o, k] = st[i]; if (o[k] && Object.keys(o[k]).length === 0) delete o[k]; else break; } return;
    }
    let n = tree; for (let i = 0; i < ps.length - 1; i++) { if (n[ps[i]] === null || typeof n[ps[i]] !== 'object') n[ps[i]] = {}; n = n[ps[i]]; } n[ps[ps.length - 1]] = val;
  }
  const snap = (key, v) => ({ key, val: () => v === undefined ? null : clone(v), exists: () => v !== undefined && v !== null });
  function diff(before) {
    for (const l of L.slice()) {
      const a = getAt(before, l.path), b = getAt(tree, l.path), same = JSON.stringify(a) === JSON.stringify(b); if (same) continue;
      if (l.type === 'value') { l.cb(snap(l.key, clone(b))); continue; }
      const ka = a && typeof a === 'object' ? Object.keys(a) : [], kb = b && typeof b === 'object' ? Object.keys(b) : [];
      if (l.type === 'child_added') for (const k of kb) if (!ka.includes(k)) l.cb(snap(k, clone(b[k])));
      if (l.type === 'child_removed') for (const k of ka) if (!kb.includes(k)) l.cb(snap(k, clone(a[k])));
      if (l.type === 'child_changed') for (const k of kb) if (ka.includes(k) && JSON.stringify(a[k]) !== JSON.stringify(b[k])) l.cb(snap(k, clone(b[k])));
    }
  }
  function apply(path, val, local) {
    const before = clone(tree); setAt(path, val); if (local && !synced) mine.push({ path, val: clone(val) }); if (local) { const s = JSON.stringify({ t: 'op', path, val }); got.sent++; got.bytes += s.length; bc.postMessage({ t: 'op', path, val }); } diff(before);
  }
  bc.onmessage = e => { const d = e.data; if (dead) return; if (d.t === 'op') apply(d.path, d.val, false); else if (d.t === 'hello' && Object.keys(tree).length) bc.postMessage({ t: 'state', tree }); else if (d.t === 'state' && !synced) { synced = true; const before = clone(tree); tree = clone(d.tree); for (const o of mine) setAt(o.path, clone(o.val)); diff(before); readyRes(); } };
  // like the real thing, reads and listeners wait for the first sync with the other pages (or 250 ms of nobody answering)
  let readyRes; const ready = new Promise(r => { readyRes = r; setTimeout(r, 250); });
  bc.postMessage({ t: 'hello' });
  const write = (path, val) => { if (dead) return Promise.reject({ code: 'network' }); apply(path, sv(clone(val)) === undefined ? null : sv(clone(val)), true); return Promise.resolve(); };
  const ref = path => {
    path = parts(path).join('/'); const key = parts(path).pop() || null;
    const r = {
      key, child: p => ref(path + '/' + parts(p).join('/')), set: v => write(path, v), remove: () => write(path, null),
      update: o => { for (const k in o) write(path + '/' + parts(k).join('/'), o[k]); return Promise.resolve(); },
      once: () => ready.then(() => snap(key, clone(getAt(tree, path)))),
      on(type, cb) {
        if (path === '.info/connected') { setTimeout(() => cb(snap('connected', !dead)), 0); L.push({ path, type: 'conn', cb, key }); return cb; }
        L.push({ path, type, cb, key }); const v = getAt(tree, path);
        ready.then(() => setTimeout(() => { if (!L.some(l => l.cb === cb)) return; const now = getAt(tree, path);
          if (type === 'value') cb(snap(key, clone(now))); else if (type === 'child_added' && now && typeof now === 'object') for (const k in now) cb(snap(k, clone(now[k]))); }, 0)); return cb;
      },
      off() { L = L.filter(l => l.path !== path && !l.path.startsWith(path + '/')); },
      onDisconnect: () => ({ remove: () => { disc.push({ path, val: null }); return Promise.resolve(); }, set: v => { disc.push({ path, val: sv(clone(v)) }); return Promise.resolve(); }, cancel: () => { disc = disc.filter(d => d.path !== path); return Promise.resolve(); } })
    }; return r;
  };
  const dbObj = { ref };
  const app = { name: '[DEFAULT]' }, firebase = {
    apps: [], app: () => app, initializeApp() { firebase.apps.push(app); return app; },
    auth: () => ({ currentUser: null, signInAnonymously: async () => ({ user: { uid } }) }), database: Object.assign(() => dbObj, { ServerValue: { TIMESTAMP: { '.sv': 'timestamp' } } })
  };
  window.firebase = firebase;
  window.__fakeFb = { got, tree: () => clone(tree), drop() { for (const d of disc) apply(d.path, d.val, true); disc = []; dead = true; for (const l of L.filter(l => l.type === 'conn')) l.cb(snap('connected', false)); } };
};
