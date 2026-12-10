/* ONLINE: play with friends on their own phones and computers, with a room code. A game switches it on with
   "modules": { "online": true }. The Online button (key [) opens a sheet: Host shows a code, friends type it in Join.

   What is shared, with nothing else to write:
   - everyone's hero: each player moves their own and sends where it is; friends appear as characters in their own
     colours with their name over their head
   - enemies (the enemies kit): the host's game runs them and sends them out; a friend's hit is sent to the host,
     and an enemy hitting a friend on the host's screen hurts that friend
   - pickups placed in the game file: one taken is gone for everyone (dropped loot is each player's own)

   Game code can add its own rules (roles, rounds, scores) with the net object, which works the same in any web game
   (see net/ncnet.js and NETPLAY.md):
     const net = greybox.kit.online();      // null when not in a game
     greybox.gb.on('online', (net) => { net.on('vote', (d, from) => ...); if (net.isHost) net.send('round', {...}); });
   kit.onlineHost(name), kit.onlineJoin(code, name), kit.onlineLeave(), kit.onlinePlayers(), kit.onlineOpen().
   Events: 'online' (net), 'offline' (why), 'netJoined' (character, peer), 'netLeft' (peer). */
GB.module('online', { needs: ['character', 'ui', 'input', 'hero', 'motion', 'render', 'camera'], uses: ['health', 'enemies', 'economy'], on: false }, (gb) => {
  const N = window.NCNet;
  const GAME = String(gb.config.id || gb.game.title || gb.config.title || 'greybox');
  const NAME_KEY = 'greybox2-online-name';
  const COLORS = [{ spine: 0x2ec4b6, left: 0xb36bff, right: 0xffd166 }, { spine: 0xff6fb5, left: 0x7cd65a, right: 0x5ad1ff },
    { spine: 0xf4f1ea, left: 0xff8a3d, right: 0x8f7bff }, { spine: 0x5ad1ff, left: 0xff6f6f, right: 0xfff07a },
    { spine: 0xffb020, left: 0x3a86ff, right: 0x9bff8a }, { spine: 0xc77dff, left: 0xffd6a5, right: 0x00b4d8 },
    { spine: 0x80ed99, left: 0xef476f, right: 0x118ab2 }];
  const TAGS = ['#2ec4b6', '#ff6fb5', '#f4f1ea', '#5ad1ff', '#ffb020', '#c77dff', '#80ed99'];
  const O = { net: null, busy: false, err: '', remote: new Map(), foes: [], name: '' };   // remote: peer id -> { c, label, peer, look }
  try { O.name = localStorage.getItem(NAME_KEY) || ''; } catch (e) { /* storage blocked */ }
  const r2 = (v) => Math.round(v * 100) / 100;
  const healthOn = () => !!(gb.modules.health && gb.health);
  const me = () => gb.character.ALL.find((c) => c.player === 0 && !c.off) || gb.hero.hero;
  const enemies = () => gb.character.ALL.filter((c) => c.enemy);
  const shopPickups = () => (gb.economy ? gb.economy.PICKUPS.filter((p) => p.thing && !p.respawn) : []);
  const colorOf = (id) => { let h = 0; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h) % COLORS.length; };

  // ---- friends as characters on my screen
  function myLook() {
    const c = me(), cfg = Object.assign({}, c.bodyCfg || gb.config.hero || {});
    let s = JSON.stringify(cfg);
    return s.length < 1500 ? cfg : null;   // too big to send: friends see the hero's body in my colours
  }
  function addRemote(p) {
    if (O.remote.has(p.id) || p.isMe) return;
    const st = p.st || {}, at = st.p || [gb.hero.hero.state.pos.x + 1.5, gb.hero.hero.state.pos.y + 0.3, gb.hero.hero.state.pos.z];
    const look = st.look || null, k = colorOf(p.id), body = Object.assign({}, look || gb.config.hero || {});
    const colors = look ? look.colors : COLORS[k];
    const c = gb.character.make({ name: p.name || 'friend', body, colors, at, yaw: st.y || 0, brain: puppetBrain });
    c.net = { id: p.id, to: null, v: [0, 0, 0], g: true, y: st.y || 0 }; c.netPlayer = true;
    if (healthOn()) { gb.health.hp(c).max = 1e6; gb.health.hp(c).hp = 1e6; }
    const label = gb.ui.label(p.name || 'Friend', 'font:800 12px system-ui,sans-serif;background:none;color:' + TAGS[k] + ';text-shadow:0 0 3px #000');
    O.remote.set(p.id, { c, label, peer: p, lookSig: look ? JSON.stringify(look).length : 0 });
    gb.emit('netJoined', c, p);
  }
  function dropRemote(id) {
    const R = O.remote.get(id); if (!R) return;
    O.remote.delete(id);
    gb.character.remove(R.c); R.label.remove();
    gb.emit('netLeft', R.peer);
  }
  function dropAll() { for (const id of [...O.remote.keys()]) dropRemote(id); }
  // a friend's character goes where they are: it walks there itself (so it moves its legs), then is pulled into place
  function puppetBrain(c) {
    const I = c.intent, R = c.net; I.world = true; I.wx = 0; I.wz = 0; I.sprint = false; I.jump = false; I.up = false;
    if (!R || !R.to) return;
    const P = c.state, dx = R.to[0] - P.pos.x, dz = R.to[2] - P.pos.z, d = Math.hypot(dx, dz), sp = Math.hypot(R.v[0], R.v[2]);
    if (d > 0.15 || sp > 0.5) { const k = Math.min(1, Math.max(sp / 4.5, d)); I.wx = dx / (d || 1) * k; I.wz = dz / (d || 1) * k; I.sprint = sp > 5.5; }
    if (!R.g && P.grounded && R.v[1] > 2) { I.jump = true; I.up = true; }
  }
  gb.phase('react', (dt) => {
    for (const c of [...[...O.remote.values()].map((R) => R.c), ...O.foes]) {
      const N2 = c.net; if (!N2.to || !c.state) continue;
      const P = c.state, t = N2.to, e = [t[0] + N2.v[0] * N2.age, t[1], t[2] + N2.v[2] * Math.min(N2.age, 0.25)];
      N2.age = Math.min(0.25, (N2.age || 0) + dt);
      const off = Math.hypot(e[0] - P.pos.x, e[1] - P.pos.y, e[2] - P.pos.z);
      if (off > 3) { gb.motion.teleport(c, e[0], e[1], e[2]); continue; }
      const k = Math.min(1, dt * 10);
      P.pos.x += (e[0] - P.pos.x) * k; P.pos.z += (e[2] - P.pos.z) * k;
      if (!N2.g || Math.abs(e[1] - P.pos.y) > 0.6) P.pos.y += (e[1] - P.pos.y) * k;
      let dy = N2.y - P.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
      P.yaw += dy * k;
      if (healthOn()) {   // down or up as they are on their own screen
        const H = gb.health.hp(c);
        if (N2.dead && !H.dead) gb.health.die(c); else if (!N2.dead && H.dead) gb.health.revive(c);
        if (c.netPlayer) H.hp = H.max;   // a friend's health lives on their own screen
      }
    }
  });
  gb.phase('ui', () => {
    const cam = gb.render.camera;
    for (const R of O.remote.values()) { const P = R.c.state; if (P) R.label.at({ x: P.pos.x, y: P.pos.y + 2.1, z: P.pos.z }, cam); }
  });

  // ---- what I send, and what I hear
  function myState() {
    const c = me(), P = c.state, st = { p: [r2(P.pos.x), r2(P.pos.y), r2(P.pos.z)], v: [r2(P.vel.x), r2(P.vel.y), r2(P.vel.z)], y: r2(P.yaw), g: P.grounded ? 1 : 0 };
    if (healthOn()) st.d = gb.health.hp(c).dead ? 1 : 0;
    const net = O.net;
    if (net.isHost) {
      if (gb.enemies) st.en = enemies().slice(0, 40).map((e) => { const S = e.state, H = healthOn() ? gb.health.hp(e) : null; return [r2(S.pos.x), r2(S.pos.y), r2(S.pos.z), r2(S.yaw), H ? Math.round(H.hp) : 0, H && H.dead ? 1 : 0]; });
      const pk = shopPickups(), tk = []; pk.forEach((p, i) => { if (p.taken) tk.push(i); }); st.tk = tk;
    }
    return st;
  }
  // the host's world, on a friend's screen
  function applyHost(st) {
    if (Array.isArray(st.en)) enemies().forEach((e, i) => {
      const s = st.en[i]; if (!s) return;
      if (!e.net) { e.net = { id: 'enemy', to: null, v: [0, 0, 0], g: true, y: 0, own: e.brain }; e.brain = puppetBrain; O.foes.push(e); }
      const prev = e.net.to;
      e.net.v = prev ? [(s[0] - prev[0]) * 10, (s[1] - prev[1]) * 10, (s[2] - prev[2]) * 10] : [0, 0, 0];
      e.net.to = [s[0], s[1], s[2]]; e.net.y = s[3]; e.net.age = 0; e.net.dead = !!s[5];
      if (healthOn()) gb.health.hp(e).hp = s[4];
    });
    if (Array.isArray(st.tk)) { const pk = shopPickups(); for (const i of st.tk) { const p = pk[i]; if (p && !p.taken) { p.taken = true; p.g.visible = false; } } }
  }
  function hear(p) {
    const R = O.remote.get(p.id), st = p.st || {};
    if (!R) return;
    if (st.p) { R.c.net.to = st.p; R.c.net.v = st.v || [0, 0, 0]; R.c.net.y = st.y || 0; R.c.net.g = !!st.g; R.c.net.dead = !!st.d; R.c.net.age = 0; }
    if (p.name && R.peer.name !== p.name) { R.peer.name = p.name; R.label.el.textContent = p.name; }
    if (p.isHost && !O.net.isHost) applyHost(st);
  }
  let lastTaken = new Set();
  gb.phase('ui', () => {
    const net = O.net; if (!net || !net.alive) return;
    net.set(myState());
    if (!net.isHost) {   // what I picked up: tell the host
      const pk = shopPickups();
      pk.forEach((p, i) => { if (p.taken && !lastTaken.has(i)) net.send('took', i); });
      lastTaken = new Set(pk.map((p, i) => (p.taken ? i : -1)).filter((i) => i >= 0));
    }
  });
  // hurt: a friend hitting an enemy goes to the host; the host's enemy hitting a friend goes to that friend
  gb.on('hurt', (c, amount, from) => {
    const net = O.net; if (!net || !net.alive) return;
    if (net.isHost && c.netPlayer) net.send('hurt', { a: amount }, c.net.id);
    else if (!net.isHost && c.enemy && from && from.player === 0) net.send('hit', { i: enemies().indexOf(c), a: amount });
  });

  // ---- hosting and joining
  function start(net) {
    O.net = net; O.err = '';
    const look = myLook();
    const sendLook = () => net.send('look', { l: look, n: O.name || 'Player' });
    net.onPeers((ch) => {
      for (const p of ch.joined) { addRemote(p); hear(p); }
      for (const p of ch.updated) hear(p);
      for (const p of ch.left) dropRemote(p.id);
      if (ch.joined.length) sendLook();
      render();
    });
    net.on('look', (d, from) => {
      const R = O.remote.get(from); if (!R || !d || !d.l || typeof d.l !== 'object') return;
      const s = JSON.stringify(d.l).length; if (s === R.lookSig || s > 2000) return;
      R.lookSig = s;
      try { gb.character.rebuild(R.c, Object.assign({}, d.l), d.l.colors || COLORS[colorOf(from)]); } catch (e) { /* a body this engine cannot make */ }
    });
    net.on('hurt', (d) => { if (healthOn() && d && d.a > 0) gb.health.damage(me(), Math.min(d.a, 1000), null); });
    net.on('hit', (d, from) => {
      if (!net.isHost || !healthOn() || !d) return;
      const e = enemies()[d.i], R = O.remote.get(from);
      if (e && d.a > 0) gb.health.damage(e, Math.min(d.a, 200), R ? R.c : null);
    });
    net.on('took', (i, from) => {
      if (!net.isHost) return;
      const p = shopPickups()[i]; if (p && !p.taken) { p.taken = true; p.g.visible = false; }
    });
    net.onLeave((why) => {
      O.net = null; dropAll();
      for (const e of O.foes) { e.brain = e.net.own; e.net = null; } O.foes = [];
      gb.ui.toast(why === 'You left' ? 'Left the online game' : why);
      gb.emit('offline', why); render();
    });
    for (const p of net.peers()) if (!p.isMe) { addRemote(p); hear(p); }
    sendLook();
    gb.emit('online', net);
    render();
    return net;
  }
  async function host(name) {
    if (O.net || O.busy || !N) return O.net;
    setName(name); O.busy = true; O.err = ''; render();
    try { return start(await N.host({ game: GAME, name: O.name || 'Host', transport: O.transport })); }
    catch (e) { O.err = e.message || 'Could not start a game'; return null; }
    finally { O.busy = false; render(); }
  }
  async function join(code, name) {
    if (O.net || O.busy || !N) return O.net;
    setName(name); O.busy = true; O.err = ''; render();
    try { return start(await N.join(code, { game: GAME, name: O.name || 'Friend', transport: O.transport })); }
    catch (e) { O.err = e.message || 'Could not join'; return null; }
    finally { O.busy = false; render(); }
  }
  function setName(n) {
    if (n == null) return;
    O.name = String(n).trim().slice(0, 16);
    try { localStorage.setItem(NAME_KEY, O.name); } catch (e) { /* storage blocked */ }
  }

  // ---- the sheet
  const css = document.createElement('style');
  css.textContent = '#onlineSheet .code { font: 900 46px/1 ui-monospace, Menlo, monospace; letter-spacing: .18em; text-align: center; margin: 8px 0 2px; color: #ffd166; }' +
    '#onlineSheet .row { display: flex; gap: 8px; margin: 8px 0; flex-wrap: wrap; }' +
    '#onlineSheet input { flex: 1; min-width: 0; min-height: 42px; font: 700 18px system-ui, sans-serif; padding: 0 10px; border-radius: 8px; border: 1px solid #555; background: #15191e; color: #fff; }' +
    '#onlineSheet input[data-f="code"] { text-transform: uppercase; letter-spacing: .15em; font-family: ui-monospace, Menlo, monospace; }' +
    '#onlineSheet button.big { min-height: 44px; padding: 0 16px; font-weight: 800; }' +
    '#onlineSheet .err { color: #ff8a80; } #onlineSheet .note { font-size: 12px; color: #9aa4ae; }' +
    '#onlineSheet ul { list-style: none; padding: 0; margin: 6px 0; } #onlineSheet li { padding: 6px 0; border-bottom: 1px solid #2a3038; }';
  document.head.appendChild(css);
  const sheet = gb.ui.sheet('onlineSheet', 'Online', () => render(), { top: true });
  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const HOW = { room: 'Friends open this same page, signed in and invited to it.', web: 'Friends open this same game link on their phone or computer.', local: 'Same-device tabs only here.' };
  function render() {
    if (!sheet.isOpen) return;
    const net = O.net, b = sheet.body;
    if (!N) { b.innerHTML = '<p class="err">Online play is missing from this page.</p>'; return; }
    if (net) {
      const ps = net.peers();
      b.innerHTML = '<p class="note">' + (net.isHost ? 'You are the host. Tell friends this code:' : 'In the game:') + '</p><div class="code">' + esc(net.code) + '</div>' +
        '<ul>' + ps.map((p) => '<li>' + (p.isHost ? '★ ' : '') + esc(p.name) + (p.isMe ? ' (you)' : '') + '</li>').join('') + '</ul>' +
        '<div class="row"><button type="button" class="big" data-a="leave">Leave</button></div><p class="note">' + esc(HOW[net.transport] || '') + (net.isHost ? ' If you leave, the game ends for everyone.' : '') + '</p>';
      return;
    }
    const keep = (sel) => { const el = b.querySelector(sel); return el ? el.value : null; };
    const name = keep('[data-f="name"]'), code = keep('[data-f="code"]');
    b.innerHTML = '<div class="row"><input data-f="name" maxlength="16" placeholder="Your name" autocomplete="nickname"></div>' +
      '<div class="row"><button type="button" class="big" data-a="host"' + (O.busy ? ' disabled' : '') + '>Host a game</button></div>' +
      '<div class="row"><input data-f="code" maxlength="6" placeholder="CODE" autocapitalize="characters" autocomplete="off" spellcheck="false"><button type="button" class="big" data-a="join"' + (O.busy ? ' disabled' : '') + '>Join</button></div>' +
      '<p class="' + (O.err ? 'err' : 'note') + '">' + esc(O.busy ? 'Connecting…' : O.err || 'Host to get a code, or type a friend\'s code.') + '</p>';
    b.querySelector('[data-f="name"]').value = name != null ? name : O.name;
    if (code != null) b.querySelector('[data-f="code"]').value = code;
  }
  sheet.body.addEventListener('click', (e) => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    const a = el.dataset.a, val = (f) => { const i = sheet.body.querySelector('[data-f="' + f + '"]'); return i ? i.value : ''; };
    if (a === 'host') host(val('name'));
    else if (a === 'join') join(val('code'), val('name'));
    else if (a === 'leave' && O.net) O.net.leave();
  });
  sheet.body.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset.f === 'code') join(e.target.value, (sheet.body.querySelector('[data-f="name"]') || {}).value); });
  gb.input.action('online', { keys: ['BracketLeft'], hint: 'play online', players: 'one', touch: { label: 'Online', menu: true } });
  gb.phase('input', () => { if (gb.input.one.pressed('online')) sheet.toggle(); });

  return { host, join, remote: () => O.remote,
    kit: {
      online: () => (O.net && O.net.alive ? O.net : null),
      onlineHost: (name) => host(name), onlineJoin: (code, name) => join(code, name), onlineLeave: () => { if (O.net) O.net.leave(); },
      onlinePlayers: () => (O.net ? O.net.peers().map((p) => ({ id: p.id, name: p.name, host: p.isHost, me: p.isMe })) : []),
      onlineOpen: () => sheet.open(),
      onlineTransport: (t) => { if (t !== undefined) O.transport = t || undefined; return O.transport || 'auto'; }
    } };
});
