// page-side: a fake Xbox pad and a bot that plays through it
(function () {
  var B = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, VIEW: 8, MENU: 9, LS: 10, RS: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
  var pad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: [] };
  for (var i = 0; i < 17; i++) pad.buttons.push({ pressed: false, touched: false, value: 0 });
  var MODE = window.__botMode || 'pad'; window.__padState = pad; window.__taps = [];
  navigator.getGamepads = function () { return MODE === 'pad' ? [pad] : []; };
  function set(b, on) { pad.buttons[b].pressed = on; pad.buttons[b].value = on ? 1 : 0; }
  function clear() { pad.axes = [0, 0, 0, 0]; for (var i = 0; i < 17; i++) set(i, false); }
  window.__botLog = []; function log(s) { (window.__botLog = window.__botLog || []).push([Math.round(performance.now() / 1000), s]); }
  var pulseT = {}; function pulse(b, period) { var now = performance.now(); if (!pulseT[b] || now - pulseT[b] > (period || 500)) { pulseT[b] = now; window.__taps.push(b); set(b, true); setTimeout(function () { set(b, false); }, 120); } }
  var shown = function (id) { var e = document.getElementById(id); return e && !e.hidden && getComputedStyle(e).display !== 'none'; };
  var page = /menu/.test(location.pathname) ? 'menu' : /opening/.test(location.pathname) ? 'opening' : /flood/.test(location.pathname) ? 'flood' : 'other';
  var M = window.__botMem = { stuckT: 0, lastPos: null, goal: '', lastGoal: '', stairBan: {}, nights: 0, deckLog: '', lastToast: '' };
  function steer(dx, dz, yaw, speed) { var a = Math.atan2(dx, dz), r = a - yaw; pad.axes[0] = -Math.sin(r) * speed; pad.axes[1] = -Math.cos(r) * speed; }
  function tick() {
    try { (page === 'menu' ? menu : page === 'opening' ? opening : page === 'flood' ? flood : function () {})(); } catch (e) { log('BOT ERROR ' + e.message); }
  }
  var mT = 0;
  function menu() { if (MODE !== 'pad') return; mT++; var f = document.querySelector('.pad-focus'); var href = f && f.getAttribute('href');
    if (href === 'flood-test.html') { if (!M.saidMenu) { M.saidMenu = 1; log('menu: highlight on "The Sinking", pressing A'); } pulse(B.A, 1200); return; }
    if (mT % 4 === 0) { pulse(mT % 40 < 30 ? B.DOWN : B.RIGHT, 300); if (mT % 20 === 0) log('menu: highlight on ' + (f ? (f.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40) : 'nothing')); } }
  var oT = 0;
  function opening() {
    oT += 0.12; var O = window.__O; clear();
    if (shown('intro') || shown('end')) { pulse(B.A, 900); return; }
    var dance = document.getElementById('dance'); if (dance && !dance.hidden) { var a = document.getElementById('dArrow').textContent; var m = { '↑': B.UP, '↓': B.DOWN, '←': B.LEFT, '→': B.RIGHT }[a]; if (m != null) pulse(m, 400); return; }
    if (O && O.G && O.G.step !== M.ostep) { M.ostep = O.G.step; log('opening step: ' + O.G.step); }
    pulse(B.A, 700); pad.axes[1] = -0.6 * (Math.sin(oT * 0.3) > -0.3 ? 1 : 0); pad.axes[2] = Math.sin(oT * 0.2) * 0.3;
  }
  function flood() {
    var api = window.__api, G = window.__G && window.__G(); if (!api || !G) return;
    clear();
    // overlays: intro, result, pause
    var ui = ['pause', 'result', 'intro'].filter(shown)[0];
    if (ui) { if (ui === 'result') { var h = document.querySelector('#resultSheet h1'); var ht = h ? h.textContent : ''; if (ht !== M.lastRes) { M.lastRes = ht; log('RESULT: ' + ht + ' (' + (document.querySelector('#resultSheet .eyebrow') || {}).textContent + ') :: ' + ((document.querySelector('#resultSheet .lead') || {}).textContent || '').slice(0, 300)); if (/took you/.test(ht)) M.nights++; } if (!document.getElementById('newNight') && !document.getElementById('again')) { /* boat/ashore end: focus 'again' if exists */ } } pulse(B.A, 1200); return; }
    if (!G.running) return;
    if (G.speed !== 6) { G.speed = 6; }
    var E = G.ezra, t = G.t;
    if (G.toast && G.toast.text !== M.lastToast) { M.lastToast = G.toast.text; log('say ' + G.toast.name + ': ' + G.toast.text.slice(0, 90)); }
    if (G.thought && G.thought !== M.lastThought) { M.lastThought = G.thought; log('Ezra thinks: ' + G.thought); }
    if (window.__api.RUN && M.nightSeen !== window.__api.RUN()) { var R0 = M.nightSeen = window.__api.RUN(); log('NIGHT: sinks by the ' + R0.sink + ', start in ' + R0.start[3] + ', set pieces ' + (R0.pieces || []).join('/') + ', Ila scare ' + R0.ilaScare); }
    if (E.deck !== M.deck) { M.deck = E.deck; log('deck ' + E.deck); M.stuckT = 0; }
    // the capsized ballroom
    if (G.cap) { var P = G.cap; if (M.goal !== 'cap') { M.goal = 'cap'; log('goal: capsized ballroom doors'); } var dx = 17.2 - E.cx, dz = 7 - E.cz; if (Math.hypot(dx, dz) > 0.6 && P.phase === 'free') { var dd2 = Math.hypot(dx, dz); var hx = E.cx - 9, hz = E.cz - 7; if (Math.hypot(hx, hz) < 4.2) { dx += hx; dz += hz; } steer(dx, dz, api.CAM.yaw, 1); } else set(B.A, true); return; }
    if (G.climb) { pad.axes[1] = -1; return; }
    if (G.capRoll || G.cine) return;
    var noor = G.byId.noor, ila = G.byId.ila, fol = G.followers;
    var goal = null, act = null;
    if (G.ilaHide) goal = { name: 'find Ila hiding', dk: ila.deck, x: ila.x, z: ila.z };
    else if (ila && ila.state === 'frozen' && ila.deck === E.deck) goal = { name: 'calm frozen Ila', dk: ila.deck, x: ila.x, z: ila.z, hold: B.X, near: 1.2 };
    else if (noor && noor.state !== 'lost' && fol.indexOf(noor) < 0 && noor.state !== 'escaped') goal = { name: 'reach Noor', dk: noor.deck, x: noor.x, z: noor.z, press: B.A, near: 1.3 };
    else if (ila && ila.state === 'wander') goal = { name: 'take Ila\'s hand', dk: ila.deck, x: ila.x, z: ila.z, press: B.A, near: 1.3 };
    else {
      var bs = api.boats().filter(function (b) { return !b.gone && b.seats > 0; }).sort(function (a, b) { return Math.hypot(a.x - E.x, a.z - E.z) - Math.hypot(b.x - E.x, b.z - E.z); });
      goal = bs[0] ? { name: 'board ' + bs[0].name, dk: 'A', x: bs[0].x, z: bs[0].z < 10 ? 2.6 : 17.4, press: B.A, near: 1.6 } : { name: 'the rail', dk: 'A', x: 50, z: 1.6, press: B.A, near: 0.9 };
    }
    var sub = goal;
    if (goal.dk !== E.deck) {
      var up = api.order.indexOf(goal.dk) > api.order.indexOf(E.deck);
      var cands = api.STAIRS().filter(function (s) { return s.at[E.deck] && (up ? api.goesUp(s, E.deck) : api.goesDown(s, E.deck)) && !s.locked && !M.stairBan[s.id + E.deck]; });
      cands.sort(function (a, b) { var pa = a.at[E.deck], pb = b.at[E.deck]; return Math.hypot(pa[0] - E.x, pa[1] - E.z) - Math.hypot(pb[0] - E.x, pb[1] - E.z); });
      var s = cands[0]; if (!s) { M.stairBan = {}; sub = { name: 'wander (no stair)', dk: E.deck, x: 46, z: 10 }; }
      else sub = { name: (up ? 'stair up ' : 'stair down ') + s.id + ' toward ' + goal.name, dk: E.deck, x: s.at[E.deck][0], z: s.at[E.deck][1], press: up ? B.A : B.B, near: 1.1, stair: s };
    }
    if (sub.name !== M.goal) { M.goal = sub.name; log('goal: ' + sub.name); M.stuckT = 0; }
    var d = Math.hypot(sub.x - E.x, sub.z - E.z);
    if (sub.near && d < sub.near) { if (sub.hold != null) set(sub.hold, true); else pulse(sub.press, 700); return; }
    var nv = api.nav(sub.x, sub.z); var dx2 = nv ? nv[0] : sub.x - E.x, dz2 = nv ? nv[1] : sub.z - E.z;
    if (!nv) { M.noPath = (M.noPath || 0) + 1; if (M.noPath % 40 === 1) log('no path to ' + sub.name + ' from ' + E.deck + ' ' + E.x.toFixed(1) + ',' + E.z.toFixed(1)); }
    steer(dx2, dz2, api.CAM.yaw, 1); if ((G.crushK || 1) < 0.9 || M.stuckT > 1) set(B.RT, true);
    // stuck: vault, then ban the stair and try another
    var pos = [E.x, E.z]; if (M.lastPos && Math.hypot(pos[0] - M.lastPos[0], pos[1] - M.lastPos[1]) < 0.05 && !E.m.rd && !E.gettingUp) M.stuckT += 0.12; else M.stuckT = Math.max(0, M.stuckT - 0.06); M.lastPos = pos;
    // read the on-screen prompt like a player would: hold A to force a door or lift a beam
    var kt = (document.getElementById('keys') || {}).textContent || ''; if (/force|lift/i.test(kt) && (M.stuckT > 0.5 || M.forcing)) { if (!M.forcing) log('holding A: ' + kt.replace(/\s+/g, ' ').slice(0, 60)); M.forcing = true; set(B.A, true); pad.axes[0] = pad.axes[1] = 0; return; } else M.forcing = false;
    if (M.detourT > 0) { M.detourT -= 0.12; pad.axes[0] = M.detour[0]; pad.axes[1] = M.detour[1]; return; }
    if (M.stuckT > 2) pulse(B.RB, 900);
    if (M.stuckT > 3.5) { M.detourT = 1.4; var an = Math.random() * 6.28; M.detour = [Math.sin(an), Math.cos(an)]; }
    if (M.stuckT > 6) { log('STUCK 6s on ' + E.deck + ' at ' + E.x.toFixed(1) + ',' + E.z.toFixed(1) + ' going for ' + sub.name); if (sub.stair) M.stairBan[sub.stair.id + E.deck] = 1; M.stuckT = 0; pad.axes[0] = Math.random() * 2 - 1; }
  }
  setInterval(tick, 120);
  window.addEventListener('load', function () { setTimeout(function () { window.dispatchEvent(new Event('gamepadconnected')); }, 500); });
})();
