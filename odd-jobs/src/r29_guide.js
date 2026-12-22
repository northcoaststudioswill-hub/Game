// ===== r29_guide.js (round 25): the Town Guide =====
// The owner's twelve headline places, in his order, as a page in the pause menu and on the map:
// distance, a visited tick, a waypoint (gold arrow + distance on the HUD, ring on the minimap and big map),
// a few coins the first time you turn up at each door, and a brass plaque where the guide name differs from the sign.
// Nothing is renamed. Seven places already stand; five are built by other files this round and are looked up
// by landmark id at runtime (their coordinates below are only a fallback).
// Save: S.r29guide = { v: { id: 1 }, wp: id | null, done: 0 | 1 }.
const M29guide = { err: 0, firstErr: '', built: 0, plaques: 0, plaqueSkip: 0, tris: 0, meshes: 0, visits: 0, opens: 0, wpSet: 0, wpArrive: 0, arrowShown: 0, yields: 0, found: 0, fallback: 0, all: 0, mini: 0, bigmap: 0 };
function err29guide(e) { M29guide.err++; if (!M29guide.firstErr) M29guide.firstErr = String(e && e.stack || e).slice(0, 400); }
// lm: landmark id; fb: [x, z] if the landmark is not there; side: fallback town; aka text shows only when the sign on the building says something else
const PLACES29guide = [
  { id: 'cityhall', lm: 'townhall', name: 'City Hall', fb: [-110, -20], side: 'MB', blurb: "Mayor Glenn works here. Everything he signs is temporary, including the name on the building.",
    plaque: ['CITY HALL', 'ALSO TOWN HALL. PENDING A VOTE.'], po: [-3.2, 1.2] },
  { id: 'allgas', lm: 'flowpros', name: 'All Gas Plumbing', fb: [220, 15], side: 'PL', blurb: "Marcus's yard. All gas, bro. The brakes are on back order.",
    plaque: ['ALL GAS PLUMBING', 'ON PAPER: FLOW PROS. OUT LOUD: BRO.'], po: [-3.2, 1.2] },
  { id: 'farm', lm: 'farm', name: "June's Farm Stand", fb: [-192, 13], side: 'MB', blurb: 'Zucchini, two for one. June counts the zucchini. June counts you.' },
  { id: 'gas', lm: 'gas', name: 'The Gas-N-Go', fb: [-110, 16], side: 'MB', blurb: 'Vern has the night shift. Two stars, awarded by Vern. Pump four is resting.' },
  { id: 'gutter', lm: 'gutter', name: 'Gutter Lanes', fb: [-289, -99], side: 'MB', blurb: 'Four lanes. Three work. Shoes are rented, never fully returned.' },
  { id: 'pier', lm: 'pier', name: 'The Pier', fb: [182, -176], side: 'PL', blurb: 'A warm rock, a cold lake and Soggy. The lake is Linda\'s. Wave anyway.' },
  { id: 'data', lm: 'data', name: 'The Data Center', fb: [-110, -103], side: 'MB', blurb: 'It hums. It borrowed the lake once. It says it is sorry in a very even voice.' },
  { id: 'cellar', lm: 'mort', name: "Mort's Cellar of Gold", fb: [-215, 104], side: 'MB', blurb: 'Down the stairs under the garden. The gold is jars of minutes. Do not pick the minutes.',
    plaque: ["MORT'S CELLAR OF GOLD", 'DOWNSTAIRS. THE GOLD IS MINUTES.'], po: [3.6, 1.2], aka: "Mort's Garden (the cellar is under it)" },
  { id: 'dogpark', lm: 'dogpark', name: 'The Dog Park', fb: [300, -49], side: 'PL', blurb: 'Louie holds office hours. Fetch is binding. The geese are not members.' },
  { id: 'tribunal', lm: 'tribunal', name: 'The H.O.A. Tribunal', fb: [-133, 149], side: 'MB', blurb: 'Your lawn has been noticed. Hearings are prompt. Appeals are heard on the fifth Tuesday.' },
  { id: 'lampmarket', lm: 'lampmarket', name: 'Lamp Market', fb: [-5, -27], side: 'MB', blurb: 'Lamps, mostly. Some are for sale. The rest are just on.' },
  { id: 'podcast', lm: 'podcast', name: 'The Podcast Studio', fb: [-289, 81], side: 'MB', blurb: 'Everyone in town has a podcast. This is where they have it at each other.' },
];
const N29guide = PLACES29guide.length, R29guide = 14, COIN29guide = 10, BONUS29guide = 250;
const POS29guide = { x: new Float32Array(N29guide), z: new Float32Array(N29guide), has: new Uint8Array(N29guide), t: 0 };
const HUD29guide = { el: null, t: 0, mine: false, col0: '', last: '', d: 0, i: -1, tick: 0, plaqueRoot: null, from: 'pause' };
const TOWN29guide = { MB: 'Mistake Bay', PL: 'Pocket Lantern' };
function st29guide() { const s = (S.r29guide = S.r29guide || {}); if (!s.v || typeof s.v !== 'object') s.v = {}; if (!('wp' in s)) s.wp = null; if (!s.done) s.done = 0; return s; }
function lm29guide(p) { try { return (typeof LANDMARKS !== 'undefined' && LANDMARKS[p.lm]) || null; } catch (e) { return null; } }
function fin29guide(v) { return typeof v === 'number' && isFinite(v); }
// where each place is right now: the landmark's door when it has one, its centre when it has not, the brief's coordinates when the landmark is missing
function refresh29guide() {
  let found = 0;
  for (let i = 0; i < N29guide; i++) {
    const p = PLACES29guide[i], L = lm29guide(p); let x = p.fb[0], z = p.fb[1], has = 0;
    if (L) {
      const d = L.door;
      if (d && fin29guide(d.x) && fin29guide(d.z)) { x = d.x; z = d.z; has = 1; }
      else if (d && fin29guide(d[0]) && fin29guide(d[1])) { x = d[0]; z = d[1]; has = 1; }
      else if (fin29guide(L.x) && fin29guide(L.z)) { x = L.x; z = L.z; has = 1; }
    }
    POS29guide.x[i] = x; POS29guide.z[i] = z; POS29guide.has[i] = has; found += has;
  }
  M29guide.found = found; M29guide.fallback = N29guide - found;
}
function idx29guide(id) { for (let i = 0; i < N29guide; i++) if (PLACES29guide[i].id === id) return i; return -1; }
function count29guide() { const v = st29guide().v; let n = 0; for (let i = 0; i < N29guide; i++) if (v[PLACES29guide[i].id]) n++; return n; }
function px29guide() { return P.onFoot ? P.x : car.x; }
function pz29guide() { return P.onFoot ? P.z : car.z; }
function dist29guide(i) { return Math.hypot(POS29guide.x[i] - px29guide(), POS29guide.z[i] - pz29guide()); }
function townOf29guide(i) { const p = PLACES29guide[i], L = lm29guide(p); return TOWN29guide[(L && L.side) || p.side] || 'Mistake Bay'; }
function akaOf29guide(i) { const p = PLACES29guide[i], L = lm29guide(p); if (p.aka) return p.aka; const n = L && L.name; if (!n || typeof n !== 'string') return ''; const a = n.toLowerCase().replace(/^the /, '').replace(/ \(.*$/, ''), b = p.name.toLowerCase().replace(/^the /, ''); return a === b ? '' : n; }
function busy29guide() { return !!(MS || (typeof HR !== 'undefined' && HR.chase) || (typeof GIG !== 'undefined' && GIG.on) || (typeof G10 !== 'undefined' && (G10.fare || G10.ride)) || (typeof T11 !== 'undefined' && T11.call)); }
function inRoom29guide() { return typeof IN7 !== 'undefined' && !!IN7.room; }
function esc29guide(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, '&#39;'); }

// ---------------- the plaques (three; static, so the phone merge picks the boxes up) ----------------
function buildPlaques29guide() {
  if (M29guide.built) return; M29guide.built = 1;
  const root = new THREE.Group(); root.name = 'plaques29guide'; HUD29guide.plaqueRoot = root; world.add(root);
  for (const p of PLACES29guide) {
    if (!p.plaque) continue; const L = lm29guide(p); if (!L || !L.door || !fin29guide(L.door.x)) { M29guide.plaqueSkip++; continue; }
    const dx = L.door.x - L.x, dz = L.door.z - L.z, dd = Math.hypot(dx, dz) || 1, nx = dx / dd, nz = dz / dd, yaw = Math.atan2(nx, nz), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    let spot = null;
    for (const sgn of [1, -1]) { // beside the door mat, a step back from the pavement; the other side if something is in the way
      const x = L.door.x + rx * p.po[0] * sgn - nx * p.po[1], z = L.door.z + rz * p.po[0] * sgn - nz * p.po[1];
      if (blockedAt(x, z, 0.7) || onRoad(x, z, 5.4) || doorBlocked24(x - 0.9, x + 0.9, z - 0.5, z + 0.5)) continue;
      let hit = false; for (const c of CIRC) if (Math.hypot(c.x - x, c.z - z) < c.r + 0.7) { hit = true; break; }
      if (typeof IN7 !== 'undefined') for (const m of IN7.mats) if (Math.hypot(m.x - x, m.z - z) < 2.4) { hit = true; break; }
      if (!hit) { spot = [x, z]; break; }
    }
    if (!spot) { M29guide.plaqueSkip++; continue; }
    const g = new THREE.Group(); g.position.set(spot[0], gH21(spot[0], spot[1]), spot[1]); g.rotation.y = yaw; root.add(g);
    box(1.5, 0.22, 0.6, 0x8a8478, 0, 0.11, 0, g); box(0.16, 0.95, 0.16, 0x4a4038, 0, 0.68, 0, g);
    const b = box(1.5, 0.82, 0.08, 0x6a5020, 0, 1.38, 0, g); b.rotation.x = -0.42;
    const s = signMesh(p.plaque, 1.38, 0.7, { bg: '#c8a040', fg: '#2a1c08', w: 512, h: 256 }); s.rotation.x = -0.42; s.position.set(0, 1.4, 0.06); g.add(s);
    p.plaqueAt = [spot[0], spot[1]]; M29guide.plaques++;
  }
  root.traverse(o => { if (o.isMesh) { M29guide.meshes++; const gm = o.geometry; M29guide.tris += gm.index ? gm.index.count / 3 : gm.attributes.position.count / 3; } });
}

// ---------------- visiting, the waypoint, the HUD line ----------------
function setWaypoint29guide(id) {
  const s = st29guide(), i = idx29guide(id);
  if (i < 0) { if (s.wp) { s.wp = null; save(); } return false; }
  refresh29guide(); s.wp = id; M29guide.wpSet++; save();
  const p = PLACES29guide[i];
  toast('WAYPOINT: ' + p.name.toUpperCase() + '\n' + Math.round(dist29guide(i)) + ' M • ' + (busy29guide() ? 'IT WAITS UNTIL THE JOB IS DONE' : 'FOLLOW THE GOLD ARROW'), 2.4);
  return true;
}
function visit29guide(i) {
  const s = st29guide(), p = PLACES29guide[i]; if (s.v[p.id]) return false;
  s.v[p.id] = 1; M29guide.visits++; const n = count29guide();
  addCoins(COIN29guide); toast('TOWN GUIDE: ' + p.name.toUpperCase() + ' (' + n + '/' + N29guide + ')\n+$' + COIN29guide, 2.4);
  if (n >= N29guide && !s.done) {
    s.done = 1; M29guide.all++; addCoins(BONUS29guide);
    toast('TOWN GUIDE COMPLETE (' + N29guide + '/' + N29guide + ')\n+$' + BONUS29guide + ' • YOU HAVE BEEN EVERYWHERE THAT COUNTS', 3.2);
    news("A local has now visited all twelve places in the Town Guide. Nigel: 'On purpose?' Hal: 'We are looking into it, Nigel.'");
  }
  save(); return true;
}
function tick29guide(dt) {
  HUD29guide.tick -= dt; if (HUD29guide.tick > 0) return; HUD29guide.tick = 0.2;
  POS29guide.t -= 0.2; if (POS29guide.t <= 0) { POS29guide.t = 2; refresh29guide(); }
  if (mode !== 'play' || inRoom29guide() || MS || (typeof HR !== 'undefined' && HR.chase)) return;
  const s = st29guide(), px = px29guide(), pz = pz29guide();
  for (let i = 0; i < N29guide; i++) {
    const dx = POS29guide.x[i] - px, dz = POS29guide.z[i] - pz; if (dx * dx + dz * dz > R29guide * R29guide) continue;
    const p = PLACES29guide[i], first = visit29guide(i);
    if (s.wp === p.id) { s.wp = null; M29guide.wpArrive++; if (!first) toast('ARRIVED: ' + p.name.toUpperCase(), 1.8); save(); }
  }
}
function hud29guide(dt) {
  const ar = $('arrow'), lab = HUD29guide.el; if (!ar) return;
  if (!HUD29guide.col0) HUD29guide.col0 = ar.style.borderBottomColor || '#ff4060';
  const s = st29guide(), i = s.wp ? idx29guide(s.wp) : -1;
  if (s.wp && i < 0) s.wp = null;
  let show = false;
  if (i >= 0 && mode === 'play' && !inRoom29guide()) {
    if (busy29guide() || !ar.classList.contains('hide')) M29guide.yields++; // a mission, race, chase, gig, fare or the story arrow has the arrow: wait
    else show = true;
  }
  if (show) {
    const dx = POS29guide.x[i] - px29guide(), dz = POS29guide.z[i] - pz29guide(), rel = -angWrap(Math.atan2(dx, dz) - camState.yaw);
    ar.classList.remove('hide'); ar.style.transform = 'rotate(' + rel + 'rad)'; ar.style.borderBottomColor = '#ffd23a'; HUD29guide.mine = true; M29guide.arrowShown++;
    HUD29guide.t -= dt;
    if (lab && (HUD29guide.t <= 0 || HUD29guide.i !== i)) { HUD29guide.t = 0.25; HUD29guide.i = i; const d = Math.round(Math.hypot(dx, dz)); HUD29guide.d = d;
      const t = PLACES29guide[i].name.toUpperCase() + ' • ' + d + ' M'; if (t !== HUD29guide.last) { lab.textContent = t; HUD29guide.last = t; }
      const top = ar.style.top; lab.style.top = top && /px$/.test(top) ? (parseFloat(top) + 42) + 'px' : 'calc(22% + 42px)'; }
    if (lab && lab.classList.contains('hide')) lab.classList.remove('hide');
  } else {
    if (HUD29guide.mine) { ar.style.borderBottomColor = HUD29guide.col0; HUD29guide.mine = false; }
    if (lab && !lab.classList.contains('hide')) { lab.classList.add('hide'); HUD29guide.i = -1; }
  }
}

// ---------------- map drawing ----------------
function diamond29guide(g, x, z, r) { g.beginPath(); g.moveTo(x, z - r); g.lineTo(x + r, z); g.lineTo(x, z + r); g.lineTo(x - r, z); g.closePath(); }
function mini29guide() {
  if (inRoom29guide() || !MAPIMG) return;
  const s = st29guide(), v = s.v, px = px29guide(), pz = pz29guide(), W = mini.width, sc = 1.3, lim = (W / 2 - 12) / sc;
  mg.save(); mg.translate(W / 2, W / 2); mg.rotate(camState.yaw + Math.PI); mg.scale(sc, sc); mg.lineWidth = 1.2; mg.strokeStyle = '#1a1420';
  for (let i = 0; i < N29guide; i++) {
    const x = POS29guide.x[i] - px, z = POS29guide.z[i] - pz; if (Math.abs(x) > 140 || Math.abs(z) > 140) continue;
    mg.fillStyle = v[PLACES29guide[i].id] ? '#9be8a0' : '#ffffff'; diamond29guide(mg, x, z, 4.2); mg.fill(); mg.stroke(); M29guide.mini++;
  }
  const wi = s.wp ? idx29guide(s.wp) : -1;
  if (wi >= 0 && !busy29guide()) { // the waypoint: a gold ring, pinned to the rim of the minimap when it is further off
    let x = POS29guide.x[wi] - px, z = POS29guide.z[wi] - pz; const d = Math.hypot(x, z); if (d > lim) { x *= lim / d; z *= lim / d; }
    mg.strokeStyle = '#ffd23a'; mg.lineWidth = 2.4; mg.beginPath(); mg.arc(x, z, 7 + ((performance.now() / 260 | 0) % 2), 0, 6.283); mg.stroke();
    mg.fillStyle = '#ffd23a'; diamond29guide(mg, x, z, 3.6); mg.fill();
  }
  mg.restore();
}
function bigMap29guide() {
  const hold = $('mapHold'), c = hold && hold.querySelector('canvas'); if (!c) return;
  refresh29guide(); const g = c.getContext('2d'), s = st29guide(); g.save(); g.textAlign = 'center';
  for (let i = 0; i < N29guide; i++) {
    const p = PLACES29guide[i], x = POS29guide.x[i] - MAP_X0, z = POS29guide.z[i] - MAP_Z0;
    if (s.wp === p.id) { g.strokeStyle = '#ffd23a'; g.lineWidth = 3; g.beginPath(); g.arc(x, z, 14, 0, 6.283); g.stroke(); }
    g.fillStyle = s.v[p.id] ? '#9be8a0' : '#ffffff'; g.strokeStyle = '#1a1420'; g.lineWidth = 2; diamond29guide(g, x, z, 9); g.fill(); g.stroke();
    g.fillStyle = '#1a1420'; g.font = 'bold 10px sans-serif'; g.fillText(String(i + 1), x, z + 3.5);
    if (!POS29guide.has[i] || akaOf29guide(i)) { g.font = 'bold 11px sans-serif'; g.fillStyle = '#000'; g.fillText(p.name, x + 1, z + 21); g.fillStyle = '#ffd866'; g.fillText(p.name, x, z + 20); }
    M29guide.bigmap++;
  }
  g.restore();
  const pb = $('pB'); if (!pb || $('mG29guide')) return;
  const sm = $('pcard').querySelector('small'); if (sm) sm.appendChild(document.createTextNode(' • Numbered diamonds: the Town Guide (green: visited, gold ring: your waypoint)'));
  const b = document.createElement('button'); b.className = 'btn alt'; b.id = 'mG29guide'; b.textContent = 'TOWN GUIDE (' + count29guide() + '/' + N29guide + ')'; b.style.minHeight = '44px';
  pb.parentElement.insertBefore(b, pb); b.onclick = () => { $('pcard').style.width = ''; showGuide29guide('map'); };
}

// ---------------- the page ----------------
function showGuide29guide(from) {
  if (from) HUD29guide.from = from; const back = HUD29guide.from;
  refresh29guide(); M29guide.opens++;
  const s = st29guide(), n = count29guide(), wi = s.wp ? idx29guide(s.wp) : -1;
  let h = '<h2>TOWN GUIDE</h2><p>Twelve places a person should be able to find. Visited: <b id="gN29guide">' + n + '/' + N29guide + '</b>' + (s.done ? ' • all of them. On purpose.' : '') + '</p>';
  h += '<p><small id="gWp29guide">' + (wi >= 0 ? 'Waypoint: ' + esc29guide(PLACES29guide[wi].name) + ' • ' + Math.round(dist29guide(wi)) + ' m' + (busy29guide() ? ' (waiting for the job in hand)' : '') : 'No waypoint set. Pick a place and follow the gold arrow.') + '</small></p>';
  h += '<button class="btn alt" id="gB29guide" style="min-height:44px">BACK</button>';
  for (let i = 0; i < N29guide; i++) {
    const p = PLACES29guide[i], aka = akaOf29guide(i), seen = !!s.v[p.id], on = s.wp === p.id;
    h += '<div class="g29guide" style="background:#243250;border-radius:10px;padding:9px 10px;margin:7px 0;text-align:left' + (on ? ';outline:2px solid #ffd23a' : '') + '">'
      + '<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b style="font-size:16px">' + (i + 1) + '. ' + esc29guide(p.name) + '</b><span style="white-space:nowrap;font-size:13px;color:' + (seen ? '#9be8a0' : '#8a94a8') + '">' + (seen ? '✓ VISITED' : '○ NOT YET') + '</span></div>'
      + (aka ? '<div style="font-size:12px;color:#ffd866">Also known as: ' + esc29guide(aka) + '</div>' : '')
      + '<div style="font-size:13px;opacity:.9;margin:3px 0">' + esc29guide(p.blurb) + '</div>'
      + '<div style="font-size:12px;color:#9fd8ff">' + townOf29guide(i) + ' • ' + Math.round(dist29guide(i)) + ' m from here</div>'
      + '<button class="btn" id="gW29guide' + i + '" style="min-height:44px;margin:7px 0 0">' + (on ? 'CLEAR WAYPOINT' : 'SET WAYPOINT') + '</button></div>';
  }
  h += '<button class="btn alt" id="pB" style="min-height:44px">BACK</button>';
  openPanel(h); $('pcard').style.width = '';
  const goBack = () => { if (back === 'map') showMap(); else pauseMenu(); };
  $('gB29guide').onclick = goBack; $('pB').onclick = goBack;
  for (let i = 0; i < N29guide; i++) $('gW29guide' + i).onclick = () => {
    try { const st = st29guide(), p = PLACES29guide[i];
      if (st.wp === p.id) { st.wp = null; save(); toast('WAYPOINT CLEARED', 1.4); showGuide29guide(); }
      else { setWaypoint29guide(p.id); closePanel(); }
    } catch (e) { err29guide(e); }
  };
}

// ---------------- hooks ----------------
try {
  { const el = document.createElement('div'); el.id = 'wp29guide'; el.className = 'pill hide';
    el.style.cssText = 'position:absolute;left:50%;top:calc(22% + 42px);transform:translateX(-50%);font-size:12px;font-weight:800;color:#ffd23a;white-space:nowrap;pointer-events:none;padding:3px 9px';
    const hud = $('hud'); if (hud) { hud.appendChild(el); HUD29guide.el = el; } }
  // after the world and the terrain stand: find the places, put the plaques up
  const _bc29guide = buildCollectibles;
  buildCollectibles = function () { const r = _bc29guide.apply(this, arguments); try { refresh29guide(); buildPlaques29guide(); } catch (e) { err29guide(e); } return r; };
  const _dm29guide = drawMinimap;
  drawMinimap = function () { const r = _dm29guide.apply(this, arguments); try { mini29guide(); } catch (e) { err29guide(e); try { mg.restore(); } catch (e2) { } } return r; };
  const _uh29guide = updateHUD;
  updateHUD = function (dt) { const r = _uh29guide.apply(this, arguments); try { const d = dt || 0.016; if (!M29guide.built) { refresh29guide(); buildPlaques29guide(); } tick29guide(d); hud29guide(d); } catch (e) { err29guide(e); } return r; };
  const _pm29guide = pauseMenu;
  pauseMenu = function () {
    const r = _pm29guide.apply(this, arguments);
    try { const mm = $('mMap'); if (mm && !$('mGuide29guide')) { const b = document.createElement('button'); b.className = 'btn alt'; b.id = 'mGuide29guide'; b.textContent = 'TOWN GUIDE (' + count29guide() + '/' + N29guide + ')'; mm.parentElement.insertBefore(b, mm.nextSibling); b.onclick = () => { try { showGuide29guide('pause'); } catch (e) { err29guide(e); } }; } } catch (e) { err29guide(e); }
    return r;
  };
  const _sm29guide = showMap;
  showMap = function () { const r = _sm29guide.apply(this, arguments); try { bigMap29guide(); } catch (e) { err29guide(e); } return r; };
} catch (e) { err29guide(e); }
window.__oj29guide = { M29guide, PLACES29guide, POS29guide, HUD29guide, st: () => st29guide(), refresh: () => refresh29guide(), count: () => count29guide(), dist: i => dist29guide(i), aka: i => akaOf29guide(i), town: i => townOf29guide(i), busy: () => busy29guide(),
  showGuide: f => showGuide29guide(f), setWaypoint: id => setWaypoint29guide(id), tick: dt => tick29guide(dt),
  dbg: { blockedAt: (x, z, p) => blockedAt(x, z, p), onRoad: (x, z, p) => onRoad(x, z, p), doorBlocked24: (a, b, c, d) => doorBlocked24(a, b, c, d), gH21: (x, z) => gH21(x, z), mats: () => IN7.mats, talkMode: () => mode } };
