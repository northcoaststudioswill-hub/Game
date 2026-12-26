// Half Up Front: rules, crew, customers and the inevitable.
'use strict';
const HUF = (() => {
  const T = THREE, $ = id => document.getElementById(id);
  const R = (a, b) => a + Math.random() * (b - a), any = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  // ---------- the floor plan ----------
  const TARP = { x: -8.15, z: 1.0, hw: 1.75, hd: 3.1 }, PALLET = { x: 8.3, z: -1.2 }, TILL = { x: 7.3, z: 2.6 }, DOOR = { x: 11.2, z: 4.1 };
  const SIDE = 5.75, GAP = 1.35, SAVE_MAX = 16;
  const BUILD = 48, OPEN = 85, FALL = 20;
  const PLAN = [];
  for (const x of [-4.2, -1.4, 1.4, 4.2]) PLAN.push({ type: 'wall', x, z: -4, ry: 0 });
  for (const s of [-1, 1]) for (const z of [-2.65, -.05]) PLAN.push({ type: 'wall', x: s * SIDE, z, ry: -s * Math.PI / 2 });
  for (const x of [-4, -1.35, 1.35, 4]) PLAN.push({ type: 'stn', x, z: -1.6, ry: 0 });

  const ONE = new T.Vector3(1, 1, 1);
  // ---------- stage ----------
  const cv = $('cv'), ov = $('ov'), ox = ov.getContext('2d');
  const gl = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  gl.outputEncoding = T.sRGBEncoding; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(); scene.fog = new T.Fog('#cfe6ee', 34, 120); gl.shadowMap.autoUpdate = false; Post.init(gl); scene.environment = World.reflections(gl); Post.cull = World.cull;
  const hemi = new T.HemisphereLight('#fff6e8', '#8a6a70', 1), sun = new T.DirectionalLight('#fff0d0', .95), fill = new T.DirectionalLight('#a8c8ff', .18);
  sun.position.set(-7, 15, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .035; sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 11, bottom: -10, near: 1, far: 40 }); fill.position.set(9, 6, -4);
  scene.add(hemi, sun, sun.target, fill);
  const neon = [['#ff5a9a', -5.5], ['#ffc04a', 0], ['#4ad8ff', 5.5]].map(([c, x]) => { const p = new T.PointLight(c, 0, 13, 1.6); p.position.set(x, 4.2, .4); scene.add(p); return p; });
  scene.add(World.root, FX.smokeMesh, FX.root);

  // little balls of stuffing, dust and confetti
  const PN = 160, puffs = [], pm = new T.InstancedMesh(new T.SphereGeometry(.075, 12, 9), new T.MeshStandardMaterial({ roughness: 1 }), PN);
  pm.instanceMatrix.setUsage(T.DynamicDrawUsage); pm.frustumCulled = false; scene.add(pm);
  { const c = new T.Color(); for (let i = 0; i < PN; i++) { puffs.push({ t: 0 }); pm.setColorAt(i, c); } }
  let puffI = 0;
  function puff(x, y, z, n, colors, pow = 3) {
    for (let i = 0; i < n; i++) {
      const p = puffs[puffI]; pm.setColorAt(puffI, new T.Color(any(colors))); puffI = (puffI + 1) % PN;
      Object.assign(p, { x, y, z, vx: R(-1, 1) * pow, vy: R(.4, 1.3) * pow, vz: R(-1, 1) * pow, t: R(.5, 1.1), s: R(.5, 1.6) });
    }
    pm.instanceColor.needsUpdate = true;
  }

  // ---------- state ----------
  let S = { ph: 'title', time: 0 }, set = null;
  let run = null;                      // the season: survives between businesses
  const crew = [];
  // Bots are staff: they show up, and that is about it. 1 = as good as a decent player.
  const BOT = .4, skill = c => c.skill || BOT, heads = () => Math.max(1, crew.filter(isHuman).length), TUNE = { gap: .66, wear: .55, hit: 58, fix: 80, grow: .065 };
  const world = new T.Group(); scene.add(world);
  // Everything ever taken off the lot. Its memory is handed back between jobs. Freeing something still in use is safe: it is just sent to the graphics card again
  const trash = new Set(); { const rm = world.remove; world.remove = (...a) => { a.forEach(o => trash.add(o)); return rm.apply(world, a); }; }
  function sweep() { const keep = new Set(Object.values(box).map(p => p.root)); for (const o of trash) if (o && !o.parent && !keep.has(o)) o.traverse(q => { if (q.geometry) q.geometry.dispose(); for (const m of [].concat(q.material || [])) if (m.map && m.map.isCanvasTexture) m.map.dispose(); }); trash.clear(); }
  const opts = { bleep: false, far: false, skits: true, shake: 1 }; const seen = new Set();
  const SAVE = 'halfupfront.v1';
  const clean = s => opts.bleep ? s.replace(/bullshit/gi, 'bull****').replace(/\bshit\b/gi, '****').replace(/asshole/gi, 'a**hole').replace(/pissed/gi, 'p****d') : s;
  // A save can be old, cut off or edited. Keep what makes sense, and never let it stop the game from opening
  const isObj = o => o && typeof o === 'object' && !Array.isArray(o), num = (v, d, lo = 0, hi = 1e6) => Number.isFinite(v) ? clamp(v, lo, hi) : d;
  function mend(v) {
    if (!isObj(v) || !Number.isInteger(v.i) || v.i < 0 || v.i >= BIZ.length) return null; const n = newRun(num(v.season, 1, 1, 999)), o = Object.assign(n, v, { season: num(v.season, 1, 1, 999), bank: num(v.bank, 60), strikes: num(v.strikes, 0, 0, 2), paid: num(v.paid, 0, 0, 7) });
    o.pile = (Array.isArray(v.pile) ? v.pile : []).filter(p => isObj(p) && Art.KINDS[p.k]).map(p => ({ k: p.k, f: typeof p.f === 'string' ? p.f : 'old', h: num(p.h, 80, 1, 100), t: num(p.t, 1, 0, 9) })); o.ups = (Array.isArray(v.ups) ? v.ups : []).filter(u => GUYS.some(g => g.id === u)); o.photos = (Array.isArray(v.photos) ? v.photos : []).filter(p => isObj(p) && /^data:image\//.test(p.src)); for (const k of ['pocket', 'per']) if (!isObj(v[k])) o[k] = {}; o.stat = Object.assign(newRun().stat, isObj(v.stat) ? v.stat : {}); return o;
  }
  const store = { get() { try { return mend(JSON.parse(localStorage.getItem(SAVE))); } catch (e) { return null; } }, set(v) { try { v ? localStorage.setItem(SAVE, JSON.stringify(v)) : localStorage.removeItem(SAVE); } catch (e) { try { localStorage.setItem(SAVE, JSON.stringify(Object.assign({}, v, { photos: [] }))); } catch (e) { } } } };

  // jobs finished, ever: this is what gets people hired
  const career = add => { let c = career.mem; if (!c) try { c = JSON.parse(localStorage.getItem('halfupfront.career')); } catch (e) { } if (!isObj(c)) c = { jobs: (store.get() || { i: 0 }).i || 0 }; if (!career.ok) { career.ok = 1; c.jobs = num(c.jobs, 0); c.wallet = num(c.wallet, 0); c.hats = (Array.isArray(c.hats) ? c.hats : []).filter(h => HATS[h]); const w = isObj(c.wear) ? c.wear : {}; c.wear = {}; for (const k in w) if (HERO[k] && HATS[w[k]]) c.wear[k] = w[k]; if (!MOODS[c.mood]) delete c.mood; if (!isObj(c.wins)) c.wins = {}; keep(c); } c.wallet = c.wallet || 0; c.hats = c.hats || []; c.wear = c.wear || {}; if (add) { c.jobs += add; keep(c); } return c; };
  const keep = c => { try { localStorage.setItem('halfupfront.career', JSON.stringify(c)); } catch (e) { career.mem = c; } };
  function dress1(c) { const p = c.pup, id = career().wear[c.key]; if (p.hatId === id) return; if (p.hatM) p.head.remove(p.hatM); p.hatId = id; p.hatM = null; if (id && HATS[id]) { p.hatM = FX.hat(id); p.hatM.position.set(0, (CROWN[c.key] || 1.85) - 1.13 + (HATS[id].up || 0), .28); p.head.add(p.hatM); } if (p.topper) p.topper.visible = !p.hatM; }
  const newRun = (season = 1) => ({ season, i: 0, bank: 60, strikes: 0, pile: [], ups: [], pocket: {}, stat: { served: 0, placed: 0, bonk: 0, thrown: 0, tape: 0 }, per: {}, paid: 0 });
  const has = id => run && run.ups.includes(id);
  const tally = (c, k, n = 1) => { if (!run) return; run.stat[k] = (run.stat[k] || 0) + n; if (c && c.key) { const p = run.per[c.key] = run.per[c.key] || {}; p[k] = (p[k] || 0) + n; } };

  // ---------- talk ----------
  function say(a, text, t = 2.6) { if (!text || !a) return; a.bub = { text: clean(text), t: t + text.length * .022 }; a.talk = Sound.voice(a.voice || (a === S.brick ? 'brick' : a.key), text, near(a), a.seed || 0); if (a === S.beef) a.talk = 0; }
  function near(a) { let d = 99; for (const c of crew) if (isHuman(c)) d = Math.min(d, D(a, c)); return d > 90 ? .4 : clamp(1.15 - d / 13, .1, 1); }
  // Channel Six wants the best disaster of the day. Later shots only win if they are better
  function still(kind, who, score, wait = .3, o = {}) {
    if (!S.biz || !['open', 'collapse', 'holds', 'fight'].includes(S.ph)) return; score += Math.random() * 1.6 - ((run && run.photos) || []).filter(p => p.kind === kind).length * 2.4; if (score <= (S.bestStill || 0) || (S.film && score <= S.film.score)) return; S.film = Object.assign({ kind, who, score, wait }, o);
  }
  function float(x, y, z, text, color = '#fff') { S.floats && S.floats.push({ x, y, z, text, color, t: 1.3 }); }
  function booth(kind, force) {
    if (!S.boothT || S.boothT <= 0 || force) { S.boothT = 6.5; const l = $('booth'); l.textContent = any(BOOTH[kind]); l.classList.add('on'); { let t = 0; for (const [, who, s] of l.textContent.matchAll(/(HAL|NIGEL): (.*?)(?= (?:HAL|NIGEL):|$)/g)) { setTimeout(() => Sound.voice(who, s, .7), t * 1000); t += Math.max(1, s.length * .055); } } clearTimeout(booth.h); booth.h = setTimeout(() => l.classList.remove('on'), 5200); }
  }

  // ---------- actors ----------
  function actor(pup, x, z, extra) {
    const a = Object.assign({ pup, x, z, y: 0, vx: 0, vz: 0, face: 0, walk: 0, stun: 0, talk: 0, h: 2.25, r: .4, seed: Math.random() * 9 }, extra);
    if (!pup.ao) { pup.ao = FX.blob(1.75, 1.5); pup.root.add(pup.ao); } pup.root.position.set(x, 0, z); world.add(pup.root); return a;
  }
  // Sewing a puppet is slow, so each one is made once and goes back in the box when it leaves.
  const box = {}, FACES = 18;
  function lineup(team) { for (const c of crew) world.remove(c.pup.root); makeCrew(team); crew.forEach((c, i) => { c.x = (i - 1.5) * 1.95; c.z = 4.4; c.face = 0; c.pup.root.position.set(c.x, 0, c.z); c.pup.root.rotation.y = 0; }); }
  function puppet(key, star) { const look = Art.LOOKS[key]; if (star) key = 'crew:' + key;
    if (!key) { const free = []; for (let i = 0; i < FACES; i++) if (!box['r' + i] || !box['r' + i].root.parent) free.push('r' + i); key = any(free); }
    if (!box[key]) box[key] = Art.puppet(look || Art.randomLook(), 1, !star && key !== 'brick');
    const p = box[key].root.parent ? Art.puppet(look || Art.randomLook(), 1, !star && key !== 'brick') : box[key]; p.stuffing.visible = p.taped.visible = false; if (p.gift) { p.body.remove(p.gift); p.gift = null; } p.root.visible = true; return p;
  }
  function sewAll() { for (let i = 0; i < FACES; i++) if (!box['r' + i]) box['r' + i] = Art.puppet(Art.randomLook(), 1, 1); for (const k in GUESTS) if (!box[k]) box[k] = Art.puppet(Art.LOOKS[k], 1, 1); }
  function gone(a) { world.remove(a.pup.root); a.dead = true; }
  function makeCrew(team) {
    crew.length = 0; const keys = (team || ORDER.slice(0, 4).map(key => ({ key }))); World.seats(keys.map(k => k.key));
    keys.forEach(({ key, src = null }, i) => {
      const c = actor(puppet(key, 1), (i - 1.5) * 1.9, 3.4, { key, hero: HERO[key], carry: [], cash: 0, cd: 0, src, inp: { mx: 0, mz: 0, use: false, move: false }, was: {}, think: R(0, .4), job: null, hurt: 0 }); dress1(c);
      c.vol = key; crew.push(c);
    });
  }

  function bonk(a, dx = 0, dz = 0, dur = 1.25) {
    if (a.stun > 0 || a.dead) return false;
    if (a === S.brick) still('brickHit', a, 7.5, .3); if (a.src != null) Input.buzz(a.src, .8, 260);
    a.stun = a.stunMax = has('helmets') && a.key ? dur * .5 : dur; a.vx = dx; a.vz = dz; a.spin = any([-1, 1]);
    Sound.fx('bonk'); puff(a.x, 1, a.z, 7, ['#fffaf0', '#f4ead8'], 2.4);
    if (a.key) {
      dropAll(a, true); a.ride = null; if (a.plates) { puff(a.x, 1.4, a.z, a.plates * 4, ['#fffdf6', '#ff7a5a'], 3); a.plates = 0; } if (a.dog) letGo(a); a.hurt++; a.pup.stuffing.visible = a.hurt >= 1; a.pup.taped.visible = a.hurt >= 3;
      tally(a, 'bonk'); say(a, any(SAY.bonk[a.key]), 1.2);
      still('flat', a, 4.5, .28);
      if (has('jar') && S.ph === 'open') { S.till += 5; float(a.x, 2.4, a.z, '+$5 swear jar', '#ffe45c'); }
      if (a.cash > 0 && S.ph === 'open') { bill(a.x + R(-.6, .6), a.z + R(-.3, .6), Math.ceil(a.cash / 2)); a.cash = Math.floor(a.cash / 2); }
    }
    return true;
  }

  // ---------- junk ----------
  const ray = new T.Raycaster(), v0 = new T.Vector3();
  function piece(kind, fromId, hp = 100, tape = 0) {
    const from = fromId === 'old' ? JUNKYARD : BIZ.find(b => b.id === fromId) || JUNKYARD, K = Art.KINDS[kind];
    const g = new T.Group(), body = new T.Group(), obj = Art.junk(kind, from); g.add(body); body.add(obj);
    const p = { obj, kind, from: fromId, K, fix: !!K.fix, hp, tape: 0, g, body, s: .5, state: 'loose', x: 0, z: 0, ry: 0, prog: 0, fire: 0, seed: Math.random() * 9, lift: 0 };
    p.shows = []; for (let i = 0; i < Math.min(tape, 7); i++) addTape(p, true);
    if (kind === 'hibachi') { const f = FX.flame(); f.scale.set(.34, .36, .34); f.position.set(-.5, .88, -.02); obj.add(f); } p.ao = FX.blob(p.fix ? 3 : 3.3, p.fix ? 2.6 : 1.5); g.add(p.ao); world.add(g); return p;
  }
  function addTape(p, quiet) {
    p.tape++; if (p.shows.length > 7) return;
    const s = Art.tapeStrip(), sc = p.body.scale.x || 1; p.g.updateWorldMatrix(true, true); let hit = null; for (let t = 0; t < 6 && !hit; t++) { const x = R(-.8, .8), y = R(.35, 1.8), o = p.body.localToWorld(v0.set(x, y, 3)).clone(), d = p.body.localToWorld(v0.set(x, y, 2)).sub(o).normalize(); ray.set(o, d); hit = ray.intersectObject(p.obj, true).find(h => h.face && h.object.renderOrder !== 5); }
    if (!hit) return; const nrm = hit.face.normal.clone(); if (nrm.z < 0) nrm.negate(); s.position.copy(p.body.worldToLocal(hit.point)).addScaledVector(nrm, .012 + p.shows.length * .006); s.quaternion.setFromUnitVectors(v0.set(0, 0, 1), nrm); s.rotateZ(R(-1.2, 1.2));
    if (p.roll) { p.body.remove(p.roll); p.roll = Art.weld([p.roll, s]); } else p.roll = s; p.body.add(p.roll); p.shows.push(1); if (!quiet) tally(null, 'tape');
  }
  const loose = p => p.state === 'pile' || p.state === 'pallet' || p.state === 'loose';
  const onTarp = (x, z) => Math.abs(x - TARP.x) < TARP.hw && Math.abs(z - TARP.z) < TARP.hd;
  function stow(p) {
    const cells = S.cells; let i = cells.findIndex(c => !c); if (i < 0) i = cells.length;
    cells[i] = p; p.cell = i; p.state = 'pile'; p.x = TARP.x + (i % 3 - 1) * 1.12; p.z = TARP.z - 2.5 + Math.floor(i / 3) * 1.0; p.ry = R(-.25, .25);
  }
  const unstow = p => { if (p.cell != null) { S.cells[p.cell] = null; p.cell = null; } };
  function grab(c, p) { unstow(p); p.state = 'held'; p.by = c; p.prog = 0; c.carry.push(p); Sound.fx('grab'); if (isHuman(c)) Input.buzz(c.src, .08, 45, .3); if (isHuman(c) && !S.seen[p.kind]) { S.seen[p.kind] = 1; float(p.x, 2, p.z, p.K.n + ': ' + p.K.trait, '#fff'); } }
  // how tall and how deep a piece is, measured once
  const v3b = new T.Box3(), sizeOf = p => { if (p.size) return p.size; const o = p.obj.clone(); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); v3b.setFromObject(o); return p.size = { h: Math.max(.3, v3b.max.y), d: Math.max(.1, v3b.max.z - v3b.min.z), z: (v3b.max.z + v3b.min.z) / 2 }; };
  function dropAll(c, thrown) {
    for (const p of c.carry) {
      p.by = null; const a = R(0, 6.28), d = thrown ? R(.5, 1.3) : .7, x = clamp(c.x + (thrown ? Math.sin(a) * d : Math.sin(c.face) * d), -9.9, 9.9), z = clamp(c.z + (thrown ? Math.cos(a) * d : Math.cos(c.face) * d), -2.9, 5);
      if (!brawl() && (onTarp(x, z) || (!thrown && onTarp(c.x, c.z)))) { stow(p); if (S.ph === 'collapse') { S.saved++; float(p.x, 1.6, p.z, 'SAVED', '#8affa0'); } } else { p.state = 'loose'; p.x = x; p.z = z; p.ry = R(-.6, .6); }
    }
    if (c.carry.length && !thrown) Sound.fx('place'); c.carry.length = 0;
  }
  // ---------- the junk fight ----------
  const brawl = () => S.ph === 'fight', worth = c => (S.t <= 20 || S.sudden ? 2 : 1) * (c.liveT > S.tick ? 2 : 1), safe = o => o.stun > 0 || o.safe > S.tick;
  function newFight(o = {}) { return Object.assign(newRun(), { fight: 1, single: true, twist: 'none', i: o.i != null ? o.i : Math.floor(Math.random() * 6) }); }
  function setFight() { // same lot, none of the business
    if (S.prop) { world.remove(S.prop.m); S.prop = null; } for (const q of S.slots) if (q.mark) world.remove(q.mark); S.slots = []; S.rule = null; S.cells = []; S.gen && (S.gen.x = 40);
    if (run.solo) for (const c of crew.filter(c => !isHuman(c))) { world.remove(c.pup.root); crew.splice(crew.indexOf(c), 1); }
    const want = 11 + crew.length; while (S.pieces.length > want) { const p = S.pieces.pop(); world.remove(p.g); } while (S.pieces.length < want) S.pieces.push(piece(any(['cardboard', 'tin', 'plywood', 'dryer', 'carpet', 'slushie', 'vending', 'bubble', 'mattress']), 'old', 80, 1));
    S.pieces.forEach((p, i) => { p.cell = null; p.state = 'loose'; p.x = ((i % 5) - 2) * 3.1 + R(-.8, .8); p.z = [-1.6, 1, 3.4][i % 3] + R(-.5, .5); p.ry = R(-3, 3); });
    S.score = {}; crew.forEach((c, i) => { S.score[c.key] = 0; }); mode('pitch'); story.fresh = true; Sound.song('title'); UI.fightCard();
  }
  function startFight() {
    S.per0 = JSON.parse(JSON.stringify(run.per)); mode('fight'); S.t = S.dur = 75; S.sudden = 0; S.score = {}; const n = crew.length; crew.forEach((c, i) => { const a = i / n * 6.283 + .6; Object.assign(c, { x: Math.sin(a) * 6, z: 1 + Math.cos(a) * 2.9, vx: 0, vz: 0, stun: 0, cd: 0, dance: 0, job: null, safe: S.tick + 2 }); c.face = Math.atan2(-c.x, 1 - c.z); c.yaw = c.face + Math.PI; S.score[c.key] = 0; });
    Object.assign(S.brick, { x: 0, z: 1, point: 0, wt: 2, wx: 0, wz: 1 }); S.beef.x = -9; S.beef.z = 4.6; Sound.song('open', S.i); Sound.fx('win'); UI.hud(); UI.banner('JUNK FIGHT', S.biz.short); say(S.brick, any(FIGHT.start), 1.6);
  }
  function point(c, n, x, z, why) {
    if (!c || !brawl() || S.over) return; const k = n > 0 ? n * worth(c) : n; S.score[c.key] = Math.max(0, (S.score[c.key] || 0) + k); c.popT = .6; float(x, 3.1, z, (why ? why + ' ' : '') + (k > 0 ? '+' : '') + k, k > 0 ? '#ffe45c' : '#ff8a7a'); if (k > 0) Sound.fx('cash'); if (isHuman(c)) Input.buzz(c.src, .5, 120); if (S.sudden && k > 0) S.t = 0;
  }
  function fightTick(dt) {
    S.t -= dt; if (S.t <= 20 && !S.dbl && !S.sudden) { S.dbl = 1; UI.banner('DOUBLE POINTS', 'Twenty seconds'); say(S.brick, FIGHT.double, 2); Sound.fx('win'); Sound.speed(1.18); }
    if (S.t <= 0) { const l = Object.values(S.score).sort((a, b) => b - a); if (!S.sudden && l[0] === l[1]) { S.sudden = 1; S.t = 25; UI.banner('NEXT HIT WINS', 'It is a tie'); say(S.brick, FIGHT.sudden, 2.4); return; } endFight(); return; }
    for (const p of S.pieces) if (p.state === 'pile') p.state = 'loose'; // the tarp is just floor today
    S.dropT = (S.dropT || 3) - dt; if (S.dropT <= 0) { S.dropT = 2.2; const far = S.pieces.filter(p => p.state === 'loose' && (Math.abs(p.x) > 6.2 || p.z > 3.9 || p.z < -2.2)); if (far.length > 3) { const p = any(far); puff(p.x, .4, p.z, 6, ['#fffdf6', '#e8d8c0'], 2); p.x = R(-4.5, 4.5); p.z = R(-1, 3); p.g.position.set(p.x, 0, p.z); puff(p.x, .4, p.z, 8, ['#fffdf6', '#e8d8c0'], 2.4); Sound.fx('place'); } }
    S.refT = (S.refT || 7) - dt; if (S.refT <= 0) { S.refT = R(7, 12); if (S.brick.stun <= 0) say(S.brick, any(FIGHT.ref), 1.8); }
  }
  function endFight() {
    S.over = 1; Sound.speed(1); const rank = crew.slice().sort((a, b) => S.score[b.key] - S.score[a.key]), top = rank[0], tie = rank[1] && S.score[rank[1].key] === S.score[top.key], c = career(), res = { rank: rank.map(q => ({ key: q.key, src: q.src, n: S.score[q.key] })), tie, prize: 0 };
    if (!tie) { c.wins = c.wins || {}; c.wins[top.key] = (c.wins[top.key] || 0) + 1; res.wins = c.wins[top.key]; if (isHuman(top)) { res.prize = 15; c.wallet += 15; } keep(c); }
    res.awards = awards(); if (S.photo) res.photo = S.photo; for (const q of crew) if (q.carry.length) dropAll(q);
    rank.forEach((q, i) => Object.assign(q, { x: [-1.7, -3.2, -.3, -4.5][i], z: [3.1, 2.5, 2.4, 2.1][i], face: .1, stun: 0, tum: 0, y: 0, vx: 0, vz: 0, tgt: null, aimT: null, work: 0, safe: 0, spot: null, dance: i ? 0 : 1 })); for (const q of crew) q.pup.body.visible = true;
    Object.assign(S.brick, { x: -5.9, z: 2.6, face: .6, y: 0, tum: 0, stun: 0, away: 0 }); S.brick.pup.root.visible = true; story.fresh = true; mode('bill'); Sound.song('title'); Sound.fx('win'); if (!tie) say(top, FIGHT.win[top.key], 3); UI.fightOver(res);
  }
  // bots that would like to hit you
  function brawler(c, dt) {
    const I = c.inp, q = { easy: .3, normal: .55, rough: .85 }[career().mood] || .55, B = c.br = c.br || { t: 0 }; I.mx = I.mz = 0; I.use = I.move = false; c.ready = Math.max(0, (c.ready || 0) - dt); B.t -= dt; if (c.stun > 0) { B.wind = 0; return; }
    // something is coming
    for (const p of S.pieces) if (p.state === 'fly' && p.from1 !== c && p.saw !== c.key) { const X = c.x - p.x, Z = c.z - p.z, d = Math.hypot(X, Z), v = Math.hypot(p.fx, p.fz) || 1; if (d < 4 && (X * p.fx + Z * p.fz) / (d * v || 1) > .86) { p.saw = c.key; const l = Math.random(); if (!c.carry.length && l < q * .5) { c.ready = .8; B.from = Math.atan2(-p.fx, -p.fz); } else if (l < q * 1.05) { B.dodge = .45; const s = Math.random() < .5 ? 1 : -1; B.dx = -p.fz / v * s; B.dz = p.fx / v * s; } } }
    if (c.ready > 0) { c.face = B.from; return; } if (B.dodge > 0) { B.dodge -= dt; I.mx = B.dx; I.mz = B.dz; return; }
    if (c.cd <= 0 && Math.random() < dt * .25 * (q + .3)) special(c);
    if (c.carry.length) {
      if (!B.at || B.t <= 0 || safe(B.at)) { B.t = R(1.2, 2.2); B.at = crew.filter(o => o !== c).sort((a, b) => D(a, c) - D(b, c) + (safe(a) ? 6 : 0) - (safe(b) ? 6 : 0) - ((S.score[a.key] || 0) - (S.score[b.key] || 0)) * .35 + R(-1.5, 1.5))[0]; } const o = B.at; if (!o) return; const d = D(o, c), X = (o.x - c.x) / (d || 1), Z = (o.z - c.z) / (d || 1); B.wind = (B.wind || 0) + dt;
      if (d > 6) { I.mx = X; I.mz = Z; } else if (d < 2.6) { I.mx = -X; I.mz = -Z; } else { const s = c.seed > 4.5 ? 1 : -1; I.mx = -Z * s * .7; I.mz = X * s * .7; } I.mx -= clamp(c.x * .11, -.6, .6); I.mz -= clamp((c.z - 1) * .16, -.5, .5); if (B.wind > 2.9 - q * 1.5 + c.seed * .08 && d < 7.4 && !safe(o)) { const e = (1 - q) * 1.5; c.face = Math.atan2(X, Z); toss(c, { x: o.x + (o.vx || 0) * .75 * q + R(-e, e), z: o.z + (o.vz || 0) * .75 * q + R(-e, e) }); B.wind = 0; } return;
    }
    const t = S.pieces.filter(p => p.state === 'loose' && !crew.some(o => o !== c && o.br && o.br.want === p && D(o, p) < D(c, p))).sort((a, b) => D(a, c) - D(b, c))[0]; B.want = t; if (!t) return; const d = D(t, c); if (d < .95) { grab(c, t); B.wind = 0; B.want = null; } else { I.mx = (t.x - c.x) / d; I.mz = (t.z - c.z) / d; }
  }
  function fightMove(c) { // everybody's one move, with the rent taken out
    const near = (r) => crew.filter(o => o !== c && !safe(o) && D(o, c) < r).sort((a, b) => D(a, c) - D(b, c)), no = () => { if (isHuman(c)) Sound.fx('no'); }, k = c.key; if (c.cd > 0 || c.stun > 0) return no();
    if (k === 'gary') { c.brace = 5; c.safe = S.tick + 5; say(c, 'Yep.', 1); Sound.fx('place'); }
    if (k === 'zeke') { const p = !c.carry.length && S.pieces.filter(p => p.state === 'loose').sort((a, b) => D(a, c) - D(b, c))[0]; if (!p) return no(); puff(p.x, .6, p.z, 8, ['#f0b428', '#fff'], 2.6); grab(c, p); say(c, any(SAY.zeke), 1); Sound.fx('fixed'); }
    if (k === 'june') { const o = near(2.8)[0]; if (!o) return no(); const a = Math.atan2(o.x - c.x, o.z - c.z); bonk(o, Math.sin(a) * 9, Math.cos(a) * 9, 1.4); o.safe = S.tick + 2.7; o.hopT = .5; Sound.fx('throw'); say(c, any(SAY.junePut), 1.2); tally(c, 'thrown'); point(c, 1, o.x, o.z); still('thrown', o, 6, .2); }
    if (k === 'cache') { zip(c, 7); c.boostT = S.tick + 7; say(c, SAY.cache[0], 1.2); Sound.fx('button'); }
    if (k === 'volt') { c.liveT = S.tick + 8; say(c, any(SAY.volt), 1.4); Sound.fx('win'); }
    if (k === 'trish') { const l = near(5.5).filter(o => o.carry.length); if (!l.length) return no(); say(c, any(SAY.trish), 1.8); Sound.fx('mad'); S.shake = .6; for (const o of l) { dropAll(o); say(o, o.key === 'gary' ? 'Yep.' : any(['Sorry.', "Yes ma'am.", '...']), .8); } }
    if (k === 'kael') { const l = near(3.6); if (!l.length) return no(); say(c, any(SAY.kael), 1.4); Sound.fx('dark'); puff(c.x, .4, c.z, 26, ['#46b8e0', '#eafaff'], 5); for (const o of l) { const a = Math.atan2(o.x - c.x, o.z - c.z); bonk(o, Math.sin(a) * 6, Math.cos(a) * 6, 1); o.safe = S.tick + 2.3; } }
    if (k === 'mort') { for (const o of crew) if (o !== c && !(o.stun > 0)) o.held0 = S.tick + 2; say(c, any(SAY.mort), 1.6); Sound.fx('dark'); }
    if (!['zeke', 'june'].includes(k)) FX.wave(c.x, c.z, c.hero.color, 6); c.cd = Math.min(16, c.hero.cd);
  }
  // hands free, on your feet, and paying attention
  const canCatch = o => o.key && !o.carry.length && !(o.stun > 0) && !o.phone && !o.dog && !(o.plates > 0) && !o.ride && !(o.work > 0);
  const zip = (c, t) => { c.zip = Math.max(c.zip || 0, t); }; // a spring in the step: faster feet and faster hands
  function caught(o, p) {
    if (brawl() && !isHuman(o) && !(o.ready > 0)) return false; if (!canCatch(o) || (!isHuman(o) && S.ph === 'collapse')) return false; const v = Math.hypot(p.fx, p.fz) || 1; if (-(p.fx * Math.sin(o.face) + p.fz * Math.cos(o.face)) / v < (isHuman(o) ? .1 : .5)) return false;
    const f = p.from1; grab(o, p); o.throwT = .2; o.block = .15; zip(o, brawl() ? 2.5 : 5); if (f && !brawl()) zip(f, 5); if (brawl()) { point(o, 2, o.x, o.z, 'CAUGHT'); if (S.ph !== 'fight') return true; } if (o.job) o.job = null; tally(o, 'caught'); if (!brawl()) float(o.x, 2.7, o.z, 'CAUGHT', '#8affa0'); Sound.fx('catch'); FX.feel('heart', o.x, 2.4, o.z); if (Math.random() < .5) say(o, o.key === 'gary' ? 'Yep.' : any(HANDS.caught), .8); if (isHuman(o)) Input.buzz(o.src, .35, 90); return true;
  }
  // hold to aim: where it would land, and what it would do there
  function aimAt(c, dt) {
    const y = c.yaw || 0, dx = -Math.sin(y), dz = -Math.cos(y); c.aimD = clamp((c.aimD || 5.5) - (c.inp.lookY || 0) * 7 * dt, 2, 9.5); let x = clamp(c.x + dx * c.aimD, -9.7, 9.7), z = clamp(c.z + dz * c.aimD, -2.8, 4.9), label = '', feed = false; const at = { x, z };
    if (S.boss && S.boss.st !== 'go' && c.x > 3 && dx > .45) { x = 9.6; z = clamp(c.z, -2.6, 2); label = 'Feed it'; feed = true; }
    else { const o = crew.filter(o => o !== c && (brawl() ? !safe(o) : canCatch(o)) && D(o, at) < 1.9).sort((a, b) => D(a, at) - D(b, at))[0], e = S.ph === 'collapse' ? null : S.slots.filter(q => !q.piece && D(q, at) < 1.7).sort((a, b) => D(a, at) - D(b, at))[0]; if (e) { x = e.x; z = Math.max(e.z, -2.85); label = 'Swish'; } else if (o) { x = o.x + o.vx * .4; z = o.z + o.vz * .4; label = (brawl() ? 'At ' : 'To ') + o.hero.name; } else if (onTarp(x, z) && !brawl()) label = 'Save it'; }
    c.aimT = { x, z, label, feed }; turn(c, Math.atan2(x - c.x, z - c.z), dt, 16);
  }
  // the second-most useful button: turn my head to whatever is going wrong
  function trouble(c) {
    const L = [], put = (o, w, text, x = o.x, z = o.z) => L.push({ x, z, text, w: w - Math.hypot(x - c.x, z - c.z) * 1.2 });
    for (const p of S.pieces) if (p.state === 'slot') { if (p.fire > 0) put(p, 100, 'Fire'); else if (S.ph === 'open' && p.hp < 45) put(p, 92 - p.hp, 'Falling'); }
    if (S.ph === 'open') { for (const q of S.cust) { if ((q.st === 'thief' && q.loot) || q.st === 'eat') put(q, 88, q.st === 'eat' ? 'Desmond' : 'Thief'); if (q.st === 'object') put(q, 84, 'Objects'); if (q.st === 'queue' && q.at && q.first) put(q, 30 + (1 - q.pat / q.patMax) * 45, 'Waiting'); } if (S.dark > 0 && S.gen) put(S.gen, 95, 'Generator'); if (S.phone && S.phone.st === 'ring') put(S.phone, 70, 'HER'); if (S.rule === 'air' && S.prop && S.air < .4) put(S.prop, 96 - S.air * 60, 'Pump'); if (c.cash >= 40) put(TILL, 55, 'Till'); for (const b of S.bills) put(b, 26, 'Cash'); }
    for (const q of S.crit) if (!q.leave) put(q, 80, q.kind === 'goat' ? 'Goat' : q.kind === 'spawn' ? 'Spawn' : 'Reedkin');
    if (brawl()) for (const o of crew) if (o !== c && !safe(o)) put(o, 40 + (S.score[o.key] || 0) * 3 + (o.carry.length ? 6 : 0), o.hero.name);
    if (S.ph === 'build') { if (c.carry.length) for (const e of S.slots) { if (!e.piece) put(e, e.type === 'stn' ? 40 : 34, 'Goes here'); } else for (const p of S.pieces) if (loose(p)) put(p, 30, 'Junk'); }
    if (S.ph === 'collapse') { if (c.carry.length) put(TARP, 90, 'Tarp'); else for (const p of S.pieces) if (p.state === 'loose') put(p, 40, 'Save this'); }
    const t = L.sort((a, b) => b.w - a.w)[0]; if (!t) { Sound.fx('no'); return; } c.spot = { x: t.x, z: t.z, text: t.text, t: 2 }; if (Math.hypot(t.x - c.x, t.z - c.z) > .6) c.snapYaw = Math.atan2(c.x - t.x, c.z - t.z); Sound.fx('grab');
  }
  // four things to yell across a parking lot
  const YELL = { here: ['Over here!', '#20e0e8'], help: ['HELP!', '#e02a2a'], nice: ['Nice.', '#6fdc5a'], dance: ['', ''] };
  function yell(c, k) {
    if (c.yellT > 0) return; c.yellT = .9; if (k === 'dance') { c.danceT = 1.8; Sound.fx('boing'); return; }
    S.pings = (S.pings || []).filter(p => p.by !== c); S.pings.push({ by: c, k, t: k === 'help' ? 6 : 3.5 }); c.wave = .9; if (c.key !== 'gary') say(c, YELL[k][0], .8); else say(c, 'Yep.', .8);
    if (k === 'nice') { FX.feel('heart', c.x, 2.4, c.z); return; } const o = crew.filter(o => !isHuman(o) && !(o.stun > 0)).sort((a, b) => D(a, c) - D(b, c))[0]; if (k === 'help' && o) { if (o.job && !['serve'].includes(o.job.type)) o.job = null; o.think = 0; if (o.key !== 'gary') say(o, 'Coming!', .7); }
  }
  function extras(c, best, dt) { // everything on a controller that is not walking and working
    const I = c.inp, W = c.was, hit = k => I[k] && !W[k]; c.aimT = null;
    if (I.aim && c.carry.length && !['x', 'bill'].includes(S.ph)) { aimAt(c, dt); if (hit('use') || hit('toss')) { if (c.aimT.feed) act(c, { type: 'feed', ref: S.boss, x: 9.3, z: c.z, time: 0 }, true, true, dt); else toss(c, c.aimT); c.aimT = null; c.block = .2; } }
    else if (hit('toss')) { if (c.carry.length) { const f = S.boss && S.boss.st !== 'go' && c.x > 3 && targets(c).find(t => t.type === 'feed'); if (f) act(c, f, true, true, dt); else toss(c); } else if (c.dog) letGo(c); else reach(c); }
    if (hit('hand')) reach(c); if (hit('find')) trouble(c); if (hit('back')) c.snapYaw = c.face + Math.PI; if (hit('zoom')) { c.zoom = ((c.zoom || 0) + 1) % 3; Sound.fx('grab'); } if (I.shout && I.shout !== W.shout) yell(c, I.shout);
  }
  // offer a hand to whoever is closest
  function reach(c) { const o = crew.filter(o => o !== c && canCatch(o) && D(o, c) < 2.1 && !(o.fiveCd > 0 && !(o.five > 0))).sort((a, b) => D(a, c) - D(b, c))[0]; if (o && canCatch(c) && !(c.fiveCd > 0) && ['build', 'open'].includes(S.ph)) five(c, o); else if (!(c.wave > 0)) { c.wave = .7; Sound.fx('grab'); } }
  // high fives. Put a hand up; the other one has a second to notice
  function five(c, o) {
    if (o.five > 0 && o.five0 === c) { const x = (c.x + o.x) / 2, z = (c.z + o.z) / 2; for (const q of [c, o]) { q.five = 0; q.fiveCd = 14; zip(q, 8); q.slap = .5; q.five0 = q === c ? o : c; tally(q, 'fives'); if (isHuman(q)) Input.buzz(q.src, .7, 120); } c.face = Math.atan2(o.x - c.x, o.z - c.z); o.face = c.face + Math.PI; Sound.fx('five'); puff(x, 2.2, z, 12, ['#ffe45c', '#fffdf6', c.hero.color, o.hero.color], 3.2); float(x, 2.9, z, 'HIGH FIVE', '#ffe45c'); const w = c.key === 'gary' ? o : c; if (w.key !== 'gary') say(w, any(HANDS.five), .7); return; }
    if (c.five > 0) return; c.five = 1.1; c.five0 = o; c.face = Math.atan2(o.x - c.x, o.z - c.z); Sound.fx('grab');
  }
  function mitts(c, dt) {
    c.wave = Math.max(0, (c.wave || 0) - dt); c.yellT = Math.max(0, (c.yellT || 0) - dt); if (c.danceT > 0) { c.danceT -= dt; c.dance = c.danceT > 0 && c.stun <= 0 ? 1 : 0; } if (c.spot && (c.spot.t -= dt) <= 0) c.spot = null;
    { const o = c.five0; if (o && (c.five > 0 || c.slap > 0) && !(o.stun > 0)) { const X = o.x - c.x, Z = o.z - c.z, d = Math.hypot(X, Z) || 1, k = clamp((1.72 - d) * .5, 0, dt * 4); if (d < 1.72) { o.x += X / d * k; o.z += Z / d * k; c.x -= X / d * k; c.z -= Z / d * k; } if (c.slap > 0) { c.face = Math.atan2(X, Z); c.vx = c.vz = 0; } } }
    c.zip = Math.max(0, (c.zip || 0) - dt); c.fiveCd = Math.max(0, (c.fiveCd || 0) - dt); c.slap = Math.max(0, (c.slap || 0) - dt); if (c.zip > 0 && Math.hypot(c.vx, c.vz) > 3 && Math.random() < dt * 9) FX.dust(c.x, c.z, 1, .8);
    if (!(c.five > 0)) return; const o = c.five0; c.five -= dt; if (c.stun > 0 || o.stun > 0 || S.ph === 'collapse') { c.five = 0; return; }
    if (!isHuman(o) && c.five < .75 && canCatch(o) && D(c, o) < 1.9) { five(o, c); return; } // bots never leave you hanging, if they have a hand free
    if (c.five <= 0) { c.five = 0; c.fiveCd = 4; tally(c, 'hung'); float(c.x, 2.8, c.z, 'LEFT HANGING', '#ffc0d0'); Sound.fx('no'); if (c.key !== 'gary') say(c, any(HANDS.hung), .8); }
  }
  // let go at a run and it goes where you were going
  function toss(c, to) {
    const s0 = Math.hypot(c.vx, c.vz), fx = s0 > 1.2 ? c.vx : Math.sin(c.face), fz = s0 > 1.2 ? c.vz : Math.cos(c.face), s = Math.hypot(fx, fz) || 1; let dx = fx / s, dz = fz / s, v = 8.2, best = .87;
    if (to) { const X = to.x - c.x, Z = to.z - c.z, d = Math.hypot(X, Z) || 1; dx = X / d; dz = Z / d; v = clamp((d - .8) / .903, 1, 11); }
    // straight at Brick means at Brick: only bend a throw that is not already lined up with somebody
    else if (isHuman(c) && S.ph !== 'collapse' && ![S.brick, ...S.cust, ...S.crit].some(o => { if (!o || o.away > 0) return false; const X = o.x - c.x, Z = o.z - c.z, d = Math.hypot(X, Z); return d < 5 && (o === S.brick || o.st === 'thief' || o.st === 'eat' || o.st === 'object') && (X * fx + Z * fz) / (d * s || 1) > .96; })) for (const o of crew) if (o !== c && (brawl() ? !safe(o) : isHuman(o) && canCatch(o))) { const X = o.x + o.vx * .5 - c.x, Z = o.z + o.vz * .5 - c.z, d = Math.hypot(X, Z), k = (X * fx + Z * fz) / (d * s || 1); if (d > 2 && d < 8.5 && k > best) { best = k; dx = X / d; dz = Z / d; v = clamp((d - .8) / .78, 3.4, 9.6); } }
    c.carry.forEach((p, i) => { Object.assign(p, { by: null, state: 'fly', fx: dx * (v - i * .9), fz: dz * (v - i * .9), fy: 4.6 + i * .5, y: 1.15 + i * .3, x: c.x + dx * .8, z: c.z + dz * .8, spin: R(4, 8), tumble: 0, from1: c, fed: 0 }); });
    c.carry.length = 0; c.throwT = .3; c.face = Math.atan2(dx, dz); Sound.fx('throw'); tally(c, 'tossed'); if (isHuman(c)) Input.buzz(c.src, .3, 90);
  }
  function fly(p, dt) {
    p.x += p.fx * dt; p.z += p.fz * dt; p.y += p.fy * dt; p.fy -= 13 * dt; p.tumble += p.spin * dt; if (S.boss && p.x > 9.6 && Math.abs(p.z - DEN.z) < 5.5) { if (p.x > 13.8) { world.remove(p.g); S.pieces.splice(S.pieces.indexOf(p), 1); p.state = 'gone'; feed(p); } return; } if (Math.abs(p.x) > 9.9) { p.x = clamp(p.x, -9.9, 9.9); p.fx *= -.4; } if (p.z > 5 || p.z < -2.9) { p.z = clamp(p.z, -2.9, 5); p.fz *= -.4; }
    if (p.y < 1.9 && !p.fed) for (const a of [...crew, ...S.cust, S.brick]) if (a && a !== p.from1 && !(a.away > 0) && !(a.safe > S.tick) && a.st !== 'soak' && Math.hypot(a.x - p.x, a.z - p.z) < (a.key && isHuman(a) ? 1.05 : .8)) if (a.key && caught(a, p)) return; else if (Math.hypot(a.x - p.x, a.z - p.z) < .8 && bonk(a, p.fx * .5, p.fz * .5, 1.1)) { p.fx *= -.25; p.fz *= -.25; p.fy = 2.4; S.shake = Math.min(1, S.shake + .35); float(a.x, 2.6, a.z, a === S.brick ? 'BRO' : 'BONK', '#ffe45c'); tally(p.from1, 'beaned'); if (brawl()) { a.safe = S.tick + 3.1; if (a === S.brick) { point(p.from1, -1, a.x, a.z); say(a, any(FIGHT.hit), 1.6); } else point(p.from1, 1, a.x, a.z); if (S.ph !== 'fight') return; } if (a.loot) { bill(a.x, a.z, a.loot); a.loot = 0; a.st = 'out'; } break; }
    if (p.y > 0) return; p.y = 0;
    const s = S.ph === 'collapse' || brawl() ? null : S.slots.filter(s => !s.piece).sort((a, b) => D(a, p) - D(b, p))[0];
    if (s && D(s, p) < 1.35) { p.from1.carry.push(p); place(p.from1, s); float(s.x, 2.7, s.z, 'SWISH', '#8affa0'); Sound.fx('fixed'); return; }
    FX.dust(p.x, p.z, 6, 1.8); Sound.fx(p.kind === 'mattress' || p.kind === 'turret' ? 'boing' : 'place'); if (onTarp(p.x, p.z) && !brawl()) { stow(p); if (S.ph === 'collapse') { S.saved++; float(p.x, 1.6, p.z, 'SAVED', '#8affa0'); } } else { p.state = 'loose'; p.ry = R(-.6, .6); }
  }
  function place(c, slot) {
    if (!c.carry.length || slot.piece) return;
    const p = c.carry.pop(); p.by = null; p.state = 'slot'; p.slot = slot; slot.piece = p; p.x = slot.x; p.z = slot.z; p.ry = slot.ry; p.pop = 1; p.prog = 0; p.fire = 0;
    if (p.hp < 45) { p.hp = 50; addTape(p); addTape(p); }
    p.flat = slot.type === 'stn' && !p.fix; p.side = any([-1, 1]);
    if (p.flat && !p.legs) { p.legs = [-.75, .75].map(x => { const k = Art.cone(); k.position.set(x, 0, 0); p.g.add(k); return k; }); }
    Sound.fx('place'); puff(p.x, .2, p.z + .3, 5, ['#e8d8c0', '#cbb89a'], 1.6); tally(c, 'placed'); if (isHuman(c)) Input.buzz(c.src, .4, 80);
  }
  function hurt(p, n) {
    if (p.state !== 'slot' || S.freeze > 0 || (S.ph !== 'open')) return;
    if (p.held > 0 || (S.teach && S.teach.wreck === p && TRAINING[S.teach.i].id === 'tape')) return; // the lesson does not fall down mid-lesson
    p.hp -= n * 100 / p.K.hp; p.jolt = Math.min(1, (p.jolt || 0) + n * .03);
    if (p.hp <= 0) { p.hp = 0; topple(p); booth('fall'); tally(null, 'fell'); S.fellN = (S.fellN || 0) + 1; }
  }
  function topple(p, dir) {
    const s = p.slot; if (s) { s.piece = null; if (s.q) for (const q of s.q.splice(0)) { q.stn = null; q.st = 'look'; } if (s && s.busy) hopOut(s.busy); if (s && S.beef && S.beef.on === s) S.beef.on = null; }
    p.slot = null; p.state = 'tip'; p.tip = 0; p.tipDir = dir || 1; p.fire = 0; Sound.fx('snap');
    for (const t of p.shows.slice(-2)) { puff(p.x, 1.4, p.z, 3, ['#b9bec4', '#d8dce0'], 2.5); }
  }
  function land(p) {
    const fx = Math.sin(p.ry) * p.tipDir, fz = Math.cos(p.ry) * p.tipDir;
    p.state = 'loose'; p.x = clamp(p.x + fx * 1.1, -9.6, 9.6); p.z = clamp(p.z + fz * 1.1, -2.7, 4.9); p.ry += R(-.4, .4); p.flat = false; if (p.legs) { p.legs.forEach(l => p.g.remove(l)); p.legs = null; }
    Sound.fx(p.kind === 'mattress' || p.kind === 'turret' ? 'boing' : 'fall'); S.shake = Math.min(1, S.shake + .3); puff(p.x, .3, p.z, 8, ['#e8d8c0', '#cbb89a', '#fff6e8'], 3.2); FX.dust(p.x, p.z, 10, 2.6);
    if (p.kind !== 'mattress') for (const a of [...crew, ...S.cust, S.brick]) if (a && Math.hypot(a.x - p.x, a.z - p.z) < 1.05) bonk(a, fx * 3, fz * 3);
  }
  function posePiece(p, dt) {
    const g = p.g, b = p.body; let s = .5, y = 0, rx = 0, rz = 0, by = 0;
    p.pop = Math.max(0, (p.pop || 0) - dt * 3.4); p.jolt = Math.max(0, (p.jolt || 0) - dt * 2); p.held = Math.max(0, (p.held || 0) - dt);
    if (p.state === 'slot') {
      s = p.fix ? 1 : 1; const w = 1 - p.hp / 100, tt = S.tick + p.seed;
      const shake = (w > .5 ? (w - .5) * .16 : 0) * Math.sin(tt * 17) + p.jolt * .12 * Math.sin(tt * 41) + (S.groan || 0) * .06 * Math.sin(tt * 23);
      rz = p.side * w * w * .3 + shake; rx = w * .16 + shake * .4;
      if (p.held > 0) { rz *= .2; rx = 0; }
      if (p.flat) { rx = -Math.PI / 2; by = .92 - w * .18; rz = shake * .5; b.position.set(0, by, .95); s = .82; } else b.position.set(0, 0, 0);
      p.g.scale.set(1, 1, 1);
    } else if (p.state === 'tip') {
      p.tip += dt * 1.9; const k = Math.min(1, p.tip); rx = k * k * 1.5 * p.tipDir; s = 1; b.position.set(0, .1 * k, 0); if (p.tip >= 1) land(p);
    } else if (p.state === 'held') {
      const c = p.by, M = sizeOf(p), grip = q => { const m = sizeOf(q); return q.fix ? Math.min(.5, .72 / m.h) : Math.min(.5, 1 / m.h); }; let up = 0; for (const q of c.carry) { if (q === p) break; up += q.fix ? sizeOf(q).h * grip(q) : sizeOf(q).d * grip(q) + .05; }
      // panels go out flat, boxes stand up, and the near edge stays an inch off the shirt
      s = grip(p); p.x = c.x; p.z = c.z; p.ry = c.face; y = (p.fix ? .62 : .84) + up + Math.abs(Math.sin(c.walk)) * .07; const chest = .46 * (c.pup.look && c.pup.look.fat || 1); rx = p.fix ? -.06 : -1.5; rz = Math.sin(c.walk) * .05; b.position.set(0, 0, p.fix ? chest + M.d * s / 2 - M.z * s : chest + M.h * s + .02);
    } else if (p.state === 'fly') { fly(p, dt); if (p.state !== 'fly') return; s = .5; b.position.set(0, 0, 0); rx = -1.2 - p.tumble; }
    else { b.position.set(0, .14, .45); rx = -1.05; s = .5; }
    const q = 1 - Math.pow(.0001, dt); p.s = lerp(p.s, s, q); const pop = 1 + Math.sin(p.pop * Math.PI) * .16;
    S.puffed = lerp(S.puffed == null ? 1 : S.puffed, S.rule === 'air' && S.ph === 'open' ? .66 + .34 * Math.min(1, S.air * 1.7) : 1, dt * .4); const sq = p.state === 'slot' ? S.puffed + (S.puffed < .97 ? Math.sin(S.pose * 5 + p.seed) * .015 : 0) : 1;
    b.scale.set(p.s * (2 - pop) * (2 - sq) * (p.fix && p.state === 'slot' && !p.flat ? .98 : 1), p.s * pop * sq, p.s); b.rotation.set(rx, 0, rz);
    p.ao.visible = p.state === 'slot'; if (p.ao.visible) p.ao.material.opacity = .62;
    g.position.set(p.x, p.state === 'held' ? y : p.state === 'fly' ? p.y : lerp(g.position.y, y, q), p.z); g.rotation.y = p.ry;
    if (p.fire > 0) {
      if (!p.fl) { p.fl = FX.flame(); g.add(p.fl); } p.fl.visible = true; const f = p.fire;
      p.fl.scale.set(.6 + f * .75, .35 + f * 1.05, .6 + f * .75); p.fl.position.set(0, p.flat ? .85 : p.fix ? .7 : .35, p.fix ? .15 : .25);
    } else if (p.fl) p.fl.visible = false;
  }

  function bill(x, z, v) { const m = Art.cash(); m.rotation.y = R(0, 6); world.add(m); S.bills.push({ x: clamp(x, -9.5, 9.5), z: clamp(z, -2.8, 5), v: Math.round(v), m, y: 1.2, vy: 2 }); }

  // ---------- season flow ----------
  function clearWorld() { while (world.children.length) world.remove(world.children[0]); if (set) { scene.remove(set); trash.add(set); } set = null; sweep(); }
  function baseState(i) {
    return { ph: 'pitch', time: 0, i, biz: BIZ[i], tick: 0, pose: 0, t: BUILD, pieces: [], slots: PLAN.map(s => Object.assign({}, s, { piece: null, q: s.type === 'stn' ? [] : null, prog: 0 })), cells: [], cust: [], crit: [], bills: [], pud: [], floats: [], till: 0, shake: 0, slow: 1, freeze: 0, dark: 0, boost: 0, nextC: 1.2, nextInc: 7, nextG: 17, saved: 0, seen: {}, boothT: 0, reviews: 0, phoneAt: [R(18, 28), R(52, 62)], groan: 0, lob: [], early: 0, fines: 0, marks: 0, rule: BIZ[i].rule === 'all' ? null : BIZ[i].rule, air: 1, obj: null, gigs: [], sprog: 0, surge: 0 };
  }
  function dress(i) {
    clearWorld(); const biz = BIZ[i]; set = Art.setPiece(biz.floor); if (S.twist === 'rain') set.children[0].material.roughness = .16; scene.add(set);
    // slot outlines, taped to the floor
    for (const s of S.slots) {
      const k = new Art.Kit(), w = s.type === 'wall' ? 2.5 : 2.1, d = s.type === 'wall' ? .55 : 1.3, c = s.type === 'wall' ? '#fff6d8' : '#ffd23c';
      for (const a of [-1, 1]) for (const b of [-1, 1]) { k.add(Art.G.raw(.5, .02, .1), c, [a * (w / 2 - .25), .02, b * d / 2]); k.add(Art.G.raw(.1, .02, .34), c, [a * w / 2, .02, b * (d / 2 - .17)]); }
      s.mark = k.build(false); s.mark.position.set(s.x, 0, s.z); s.mark.rotation.y = s.ry; world.add(s.mark);
    }
    const tk = new Art.Kit(); tk.add(Art.G.box(TARP.hw * 2, .05, TARP.hd * 2, .02), '#2f7fd8', [TARP.x, .02, TARP.z], [0, .015, 0], 1, 'gloss');
    for (const a of [-1, 1]) for (const b of [-1, 0, 1]) tk.add(Art.G.torus(.09, .03, 10), '#e8c86a', [TARP.x + a * (TARP.hw - .15), .06, TARP.z + b * (TARP.hd - .16)], [1.57, 0, 0], 1, 'gloss');
    for (let j = 0; j < 5; j++) tk.add(Art.G.box(2.8, .1, .3, .02), '#c8904c', [PALLET.x, .06, PALLET.z - 1.7 + j * .8]);
    world.add(tk.build(false));
    const ts = Art.sign('BRICKLAND', '#20a0a8', '#fff', 2.2, .42, { border: 1 }); ts.rotation.x = -1.1; ts.position.set(TARP.x, .22, TARP.z + TARP.hd + .28); world.add(ts);
    const till = Art.till(); till.position.set(TILL.x, 0, TILL.z - .9); till.rotation.y = -.35; world.add(till); S.tillM = till;
    // the marquee
    const m = new T.Group(), L = 7.4, fit = Math.min(.98, (L - .5) / FX.width(biz.name, .012)), bs = FX.letters(biz.name, [biz.colors[1]], fit, { gap: .012, wob: .035 }); bs.position.z = .13; m.add(bs); const bd = new Art.Kit(); bd.add(Art.G.box(L, 1.12, .1, .05), biz.colors[0], [0, 0, .07], [0, 0, 0], 1, 'felt'); for (let j = 0; j < 40; j++) for (const s of [-1, 1]) bd.add(Art.G.raw(.1, .022, .012), biz.colors[1], [(j - 19.5) * .18, s * .5, .125], [0, 0, 0], 1, 'junk'); m.add(bd.build());
    const mk = new Art.Kit(); mk.add(Art.G.box(L + .3, 1.36, .16, .05), '#8a5a34', [0, 0, 0]); for (let j = 0; j < 22; j++) mk.add(Art.G.ball(.085, 8, 6), j % 2 ? '#ffe45c' : '#fff8d8', [(j - 10.5) * .345, .72, .06], [0, 0, 0], 1, 'glow').add(Art.G.ball(.085, 8, 6), j % 2 ? '#fff8d8' : '#ffe45c', [(j - 10.5) * .345, -.72, .06], [0, 0, 0], 1, 'glow');
    for (const s of [-1, 1]) mk.add(Art.G.box(.16, 1.2, .06, .02), '#6b4322', [s * 2.6, 0, -.1]); mk.add(Art.G.box(L - .6, .13, .06, .02), '#6b4322', [0, .42, -.1]).add(Art.G.box(L, .02, .02, .01), '#26262e', [0, .6, -.1]);
    { const was = i ? BIZ[i - 1] : { short: 'BRICKLAND', colors: ['#20a0a8', '#fff'] }, b = Art.sign(was.short, was.colors[0], was.colors[1], 4.4, .7, { border: 1 }); b.rotation.set(0, Math.PI, Math.PI - .03); b.position.set(0, -.12, -.1); m.add(b); }
    m.add(mk.build()); m.position.set(0, 3.5, -4.35); world.add(m); S.marquee = m;
    const pk = new Art.Kit(); for (const s of [-1, 1]) pk.add(Art.G.box(.18, 3.6, .18, .03), '#8a5a34', [s * 3.3, 1.7, -4.55]); S.poles = pk.build(); world.add(S.poles);
    if (biz.mix.dark) { const g = new Art.Kit(); g.add(Art.G.box(.9, .7, .6, .06), '#e8a020', [0, .4, 0], [0, 0, 0], 1, 'gloss').add(Art.G.box(.5, .3, .05, .02), '#26262e', [0, .45, .31], [0, 0, 0], 1, 'gloss').add(Art.G.torus(.3, .05, 14), '#26262e', [.55, .15, .1], [1.57, 0, 0], 1, 'gloss'); S.gen = { x: -5.2, z: 4.3, prog: 0, m: g.build() }; S.gen.m.position.set(-5.2, 0, 3.9); world.add(S.gen.m); }
  }
  const PROP = { x: -2.5, z: 4.0 };
  function propFor(rule) {
    if (S.prop) { world.remove(S.prop.m); S.prop = null; }
    const m = rule === 'air' ? Art.pumpProp() : rule === 'plate' ? Art.passProp() : null; if (!m) return;
    m.position.set(PROP.x, 0, PROP.z - .5); world.add(m); S.prop = { x: PROP.x, z: PROP.z, prog: 0, m, rule };
  }
  function setRule(r, loud) {
    for (const c of S.cust) if (c.st === 'soak') hopOut(c); for (const c of crew) { c.ride = null; c.plates = 0; if (c.dog) letGo(c); }
    if (S.obj) { S.obj.st = 'out'; S.obj = null; } S.beef.on = null; S.air = 1; S.rule = r; S.ruleT = 0; propFor(r); if (loud) { UI.banner(RULES[r].now, 'Bro, keep up'); Sound.fx('stamp'); }
  }
  // the people and animals who are the business
  function hopOut(c) { if (c.tubAt) { c.tubAt.busy = null; c.tubAt = null; } c.y = 0; if (c.st === 'soak') { c.st = 'out'; c.z += 1.5; } }
  function letGo(c) { c.dog = false; S.beef.by = null; S.beef.x = c.x; S.beef.z = c.z + .4; S.beef.lift = 0; }
  function payFor(c) { const p = c.stn && c.stn.piece, q = (p && p.flat ? .7 : 1) * (p && p.from === S.biz.id ? 1.25 : 1) * (c.guest === 'trish' ? 2 : 1); return Math.round((15 + 9 * c.pat / c.patMax) * q * (S.biz.pay || 1) * (S.twist === 'rush' ? 1.15 : 1) * (S.live > 0 ? 1.4 : 1) * (1 + S.i * .04)); }
  function cashOut(c) { const r = c.ride; c.ride = null; if (r && r.cust.stn && r.cust.st === 'queue') served(r.cust, c, Math.round(r.pot)); }
  function objector() { if (S.obj) return; const c = customer(null, true); c.st = 'object'; c.objT = 16; S.obj = c; UI.note('Somebody objects. No weddings until they leave.'); }
  function startBiz(i) {
    sewAll(); S = baseState(i); const tw = run.twist === 'none' ? null : run.single ? (run.twist || any(Object.keys(TWISTS))) : run.season > 1 ? any(Object.keys(TWISTS).filter(k => k !== 'half' || i < 6)) : null; S.twist = tw === 'half' && i === 6 ? 'rain' : tw; S.mood = MOODS[career().mood] || MOODS.normal; World.setLake(S.twist === 'rain' || Math.random() < .28); S.due = Math.round(BIZ[i].due * S.mood.due * (1 + .14 * ((run.season || 1) - 1)) * (S.twist === 'half' ? .75 : S.twist === 'rush' ? 1.2 : 1) / 10) * 10; dress(i); makeCrew(crew.map(c => ({ key: c.key, src: c.src })));
    S.brick = actor(puppet('brick'), 5.2, 4.4, { h: 2.5, r: .55, npc: 1, wx: 3, wz: 4.6, wt: 3, face: Math.PI });
    const bf = Art.beef(); S.beef = { pup: bf, x: -5, z: 4.4, face: 0, walk: 0, t: 4, h: 1.35, talk: 0 }; world.add(bf.root);
    let pile = run.pile.slice(0, SAVE_MAX); const min = i === 6 ? 9 : 7, spare = ['cardboard', 'tin', 'plywood', 'dryer', 'carpet', 'slushie', 'cardboard', 'vending', 'bubble'];
    for (let j = 0; pile.length < min; j++) pile.push({ k: spare[j % spare.length], f: 'old', h: 80, t: 1 });
    for (const q of pile) { const p = piece(q.k, q.f, Math.max(55, q.h), q.t); stow(p); S.pieces.push(p); }
    const brings = S.biz.brings.slice(0, S.twist === 'half' ? 3 : 9); FX.rain.visible = S.twist === 'rain'; if (has('guy') && brings.length) brings.push('mattress', any(['slushie', 'vending', 'plywood']));
    brings.forEach((k, j) => { const p = piece(k, S.biz.id); p.state = 'pallet'; p.x = PALLET.x + (j % 2 - .5) * 1.35; p.z = PALLET.z - 1.75 + Math.floor(j / 2) * 1.05; p.ry = R(-.2, .2); S.pieces.push(p); });
    if (has('kevin')) { const k = new Art.Kit(); k.add(Art.G.box(.8, .5, .5, .05), '#c0322c', [0, .25, 0], [0, 0, 0], 1, 'gloss'); for (let j = 0; j < 4; j++) k.add(Art.G.cyl(.045, .045, .44, 8), '#d4dade', [(j - 1.5) * .17, .54, 0], [1.57, 0, 0], 1, 'gloss'); k.add(Art.G.cap(.11, .42), '#b8482c', [0, .68, 0], [0, 0, 1.57], 1, 'gloss'); const m = k.build(); m.position.set(5.4, 0, 3.2); world.add(m); }
    propFor(S.rule); S.tod = [0, .08, .18, .45, .74, .88, 1][i]; story.fresh = true; Sound.song(null); Object.assign(S.brick, { x: 0, z: 2.6, face: .12, point: 1e9 }); crew.forEach((c, i) => { c.x = [-2.6, -1.25, 1.5, 3][i]; c.z = -.2 + (i % 2) * .5; c.face = 0; c.yaw = 0; }); S.beef.x = -1.6; S.beef.z = 3; S.beef.face = .3;
    if (run.fight) { setFight(); return; }
    const sc = S.twist && run.season > 1 ? S.twist : S.biz.id; if (opts.skits && SCENES[sc] && !seen.has(sc)) { seen.add(sc); openScene(sc); } else pitchNow();
  }
  function pitchNow() { closeScene(); mode('pitch'); story.fresh = true; Sound.song('title'); UI.pitch(); }
  // ---------- cold opens ----------
  function openScene(id) {
    const lines = SCENES[id], keys = [...new Set(lines.map(l => l[0]).filter(k => k !== 'beef'))]; for (const k of lines.map(l => l[2].to)) if (k && k !== 'beef' && !keys.includes(k)) keys.push(k); // brick near the middle, everybody else around him
    keys.splice(Math.floor(keys.length / 2), 0, ...keys.splice(keys.indexOf('brick'), 1)); mode('scene'); const n = keys.length, who = {}; for (const c of crew) c.pup.root.visible = false;
    keys.forEach((k, i) => { const mine = k === 'brick' ? S.brick : crew.find(c => c.key === k), a = mine || actor(puppet(k, 1), 0, 0, { extra: 1, voice: k, key: null }); if (!mine) dress1({ pup: a.pup, key: k }); if (mine) a.pup.root.visible = true; const x = (i - (n - 1) / 2) * 1.62; Object.assign(a, { x, z: 2.7 - Math.abs(x) * -.16, face: -x * .16, vx: 0, vz: 0, stun: 0, point: 0, home: -x * .16 }); who[k] = a; });
    Object.assign(S.beef, { x: -.75, z: 4.1, face: .25 }); who.beef = S.beef; S.scene = { id, lines, who, i: -1, t: 1.9, keys, shot: null }; const ep = (run.season > 1 ? 'SEASON ' + run.season + ', EPISODE ' : 'EPISODE ') + (S.i + 1); UI.sceneOn(run.single ? 'HALF UP FRONT' : ep, '"' + S.biz.name + '"'); Sound.sting(); Sound.applause();
  }
  function nextLine() {
    const q = S.scene; if (!q) return; q.i++; if (q.i >= q.lines.length) { pitchNow(); return; } const [k, text, o] = q.lines[q.i], a = q.who[k], b = o.to ? q.who[o.to] : null; let len = o.t || 1.2;
    if (text) { len = k === 'beef' ? (Sound.fx('woof'), .7) : Sound.voice(k, clean(text), 1); a.talk = len; len = Math.max(len + .55, .85 + text.split(' ').length * .27) + (o.t || 0); } if (o.ha) { q.ha = len - .35; len += 1.05; }
    for (const key of q.keys) { const c = q.who[key], t = c === a ? b : a; c.want = t && t !== c ? clamp(wrap(Math.atan2(t.x - c.x, t.z - c.z)), -.95, .95) : c.home; c.expr = c === a ? o.e : c === b && o.e === 'mad' ? 'wide' : null; c.eyes = t; }
    q.t = len; q.now = a; q.wide = (q.i === 0 || o.w) && vw > vh * .95; q.side = b ? Math.sign(b.x - a.x) || 1 : a.x > 0 ? -1 : 1; q.at = S.time; story.fresh = true; UI.caption(k, text ? clean(text) : '');
  }
  function sceneTick(dt) { const q = S.scene; q.t -= dt; if (q.ha != null && (q.ha -= dt) <= 0) { q.ha = null; Sound.laugh(1); } if (q.t <= 0) { nextLine(); if (S.ph !== 'scene') return; } for (const k of q.keys) { const c = q.who[k]; if (c.want != null) turn(c, c.want, dt, 7); posePup(c, dt); } S.beef.talk = Math.max(0, (S.beef.talk || 0) - dt); }
  function closeScene() { const q = S.scene; if (!q) return; S.scene = null; for (const k of q.keys) { const c = q.who[k]; c.expr = null; c.eyes = null; c.want = null; if (c.extra) world.remove(c.pup.root); } for (const c of crew) c.pup.root.visible = true; Object.assign(S.brick, { x: 0, z: 2.6, face: .12, point: 1e9 }); S.beef.x = -1.6; S.beef.z = 3; crew.forEach((c, i) => { c.x = [-2.6, -1.25, 1.5, 3][i]; c.z = -.2 + (i % 2) * .5; c.face = 0; }); UI.sceneOff(); }
  function stock(i) { return i ? BIZ.slice(0, i).flatMap(b => b.brings.slice(0, 4).map(k => ({ k, f: b.id, h: 85, t: 1 + Math.floor(Math.random() * 3) }))).sort(() => Math.random() - .5).slice(0, 14) : []; }
  function startBuild() { S.per0 = JSON.parse(JSON.stringify(run.per)); closeScene(); { const c = career(); S.teach = S.i === 0 && crew.some(c => c.src === 'p1') && (run.train || (opts.skits && !run.single && !c.taught && !(c.jobs > 0))) ? { i: 0, t: 0, pause: 0 } : null; FX.arrow.visible = false; } crew.forEach((c, i) => { c.x = (i - 1.5) * 1.9; c.z = 3.2; c.face = Math.PI; }); Object.assign(S.brick, { x: 5.2, z: 4.4, point: 0, wt: 3 }); S.beef.x = -5; S.beef.z = 4.4; mode('build'); S.t = BUILD; Sound.song('build'); UI.hud(); if (S.i === 0) S.coach = 1; say(S.brick, 'Half up front, bro.'); }
  function openUp(early) {
    if (S.ph !== 'build') return; if (early) { const b = Math.round(S.t * 1.5); S.till += b; float(TILL.x, 2, TILL.z, '+$' + b + ' early bird', '#8affa0'); Sound.fx('till'); }
    mode('open'); S.t = S.dur = S.i === 6 ? 95 : OPEN; Sound.song('open', S.i); booth(World.lake.on && Math.random() < .7 ? 'lake' : 'open', true); if (S.biz.rule === 'all') { S.gigs = ['air', 'soak', 'beef', 'plate', 'ride', 'pair'].sort(() => Math.random() - .5); setRule(S.gigs.pop()); } UI.banner('OPEN', S.biz.clock);
  }
  function mode(p) { S.ph = p; if (p === 'select') story.fresh = true; document.body.dataset.ph = p; }
  const standing = () => S.slots.filter(s => s.type === 'wall' && s.piece).length;

  function closing(early) {
    if (S.teach && S.teach.i < TI.save) { S.teach.i = TI.save; S.teach.t = 0; S.teach.pause = 0; }
    S.closed = early ? 'early' : 'late'; const good = S.i === 6 && !early && !S.boss && standing() >= 5 && S.till + run.bank >= S.due;
    Sound.song(null); $('note').classList.remove('on'); S.freeze = 0; S.dark = 0; S.boost = 0; S.hush = 0; for (const c of S.crit) c.leave = 1;
    for (const p of S.pieces) p.fire = 0;
    for (const c of S.cust) { if (c.st === 'soak') hopOut(c); } for (const c of crew) { if (c.ride) cashOut(c); c.plates = 0; if (c.dog) letGo(c); } S.beef.on = null; S.obj = null;
    if (good) { mode('holds'); S.t = 7; return; }
    if (S.boss) { world.remove(S.boss.m.root); S.boss = null; UI.note('The Grand Organ left with a wall.'); }
    mode('collapse'); S.t = FALL; S.fell = 0;
    for (const c of S.cust) if (c.st !== 'thrown') c.st = 'panic';
  }
  // one each, and never the same one twice: whatever you did most, compared with whoever is next to you
  function awards() {
    const hs = crew.filter(isHuman).sort((a, b) => UI.seatNo(a.src) - UI.seatNo(b.src)); if (hs.length < 2) return null;
    const n = (c, k) => k === 'kept' ? S['pk_' + c.key] || 0 : ((run.per[c.key] || {})[k] || 0) - (((S.per0 || {})[c.key] || {})[k] || 0), all = [];
    for (const c of hs) for (const A of AWARDS) { const v = n(c, A[0]); if (v > 0 && (v > 1 || A[1] >= 2.4)) { const o = hs.filter(h => h !== c).reduce((s, h) => s + n(h, A[0]), 0) / (hs.length - 1); all.push({ c, A, v, w: (v * 1 - o * .85) * A[1] + v * A[1] * .25 }); } }
    all.sort((a, b) => b.w - a.w); const out = {}, used = new Set(); for (const q of all) if (!out[q.c.key] && !used.has(q.A[2])) { out[q.c.key] = q; used.add(q.A[2]); }
    return hs.map(c => { const q = out[c.key]; return { key: c.key, no: UI.seatNo(c.src), title: q ? q.A[2] : 'Was There', line: q ? q.A[3].replace('{n}', Math.round(q.v)) : 'Attendance was taken.' }; });
  }
  function afterFall() { let res0 = null;
    if (S.teach) { const c = career(); c.taught = 1; keep(c); S.teach = null; } FX.arrow.visible = false;
    for (const c of crew) { if (c.carry.length) dropAll(c); run.pocket[c.key] = (run.pocket[c.key] || 0) + c.cash; if (isHuman(c)) S.kept = (S.kept || 0) + c.cash; else S.botKept = (S.botKept || 0) + c.cash; S['pk_' + c.key] = c.cash; c.cash = 0; }
    res0 = awards();
    run.pile = S.pieces.filter(p => p.state === 'pile').slice(0, SAVE_MAX).map(p => ({ k: p.kind, f: p.from, h: Math.round(p.hp), t: p.tape }));
    const due = S.due, before = run.bank, res = { till: Math.round(S.till), due, saved: run.pile.length, awards: res0 };
    if (S.till >= due) { run.bank += Math.round(S.till) - due; res.ok = 2; run.paid++; } else if (S.till + run.bank >= due) { run.bank -= due - Math.round(S.till); res.ok = 1; run.paid++; } else { run.strikes++; res.ok = 0; res.short = due - Math.round(S.till) - run.bank; run.bank = 0; }
    { const a = career().jobs, b = career(1).jobs; res.hired = ORDER.filter(k => HERO[k].jobs && HERO[k].jobs > a && HERO[k].jobs <= b); }
    { const c = career(), tip = res.ok ? 20 : 0; res.kept = S.kept || 0; res.tip = tip; c.wallet += res.kept + tip; keep(c); res.wallet = c.wallet; }
    if (S.photo) { run.photos = (run.photos || []).concat([S.photo]).slice(-7); res.photo = S.photo; }
    res.before = before; run.last = S.i; story.fresh = true; crew.forEach((c, i) => { Object.assign(c, { x: (i - 1.5) * 1.35 - 1.7, z: 2.9 - (i % 2) * .4, face: .1, stun: 0, tum: 0, y: 0, vx: 0, vz: 0, tgt: null, phone: null, work: 0, dance: res.ok ? 1 : 0 }); }); Object.assign(S.brick, { x: -5.2, z: 2.4, face: .5, y: 0, tum: 0, stun: 0, away: 0, panic: 0 }); S.brick.pup.root.visible = true; for (const c of S.cust.splice(0)) gone(c); if (S.phone) { world.remove(S.phone.m); S.phone = null; } mode('bill'); Sound.song('title');
    if (run.single) { run.strikes = 0; UI.bill(res); return; }
    if (S.i === 6) { const n = newRun((run.season || 1) + (S.won ? 1 : 0)); if (S.won) { n.pile = run.pile.slice(0, 5); store.set(n); } else store.set(null); UI.ending(S.won); return; }
    run.i = S.i + 1; if (run.strikes >= 3) { store.set(null); UI.ending('cancelled', res); return; }
    store.set(run); UI.bill(res);
  }

  // ---------- customers ----------
  function customer(guest, quiet) {
    const c = actor(puppet(guest), DOOR.x, DOOR.z + R(-.5, .7), { st: 'look', guest, sp: R(2.1, 2.7), jx: R(-.18, .18) });
    c.pat = c.patMax = (guest === 'trish' ? 11 : guest === 'sum' ? 15 : 21) * (has('kevin') ? 1.3 : 1) * (S.rule === 'pair' ? 1.4 : S.rule === 'plate' ? 1.2 : 1) * (S.slots.filter(s => s.piece && s.piece.kind === 'tin').length > 2 ? .92 : 1); c.look0 = 0;
    if (guest) { say(c, GUESTS[guest].say, 3); UI.note(GUESTS[guest].note); if (guest === 'volt') S.surge = 4; if (guest === 'desmond') { c.st = 'eat'; c.eatT = 15; } }
    else if (!quiet && Math.random() < .3) setTimeout(() => { if (!c.dead && S.ph === 'open' && !c.bub) { S.ask = ((S.ask == null ? Math.floor(Math.random() * 9) : S.ask) + 1) % S.biz.asks.length; if (S.tick - (S.askT || -9) > 4) { S.askT = S.tick; say(c, S.biz.asks[S.ask], 2); } } }, 2500);
    S.cust.push(c); return c;
  }
  const qpos = (s, i) => ({ x: s.x, z: s.z + 1.75 + i * .82 });
  function leaveQ(c) { if (c.stn) { const i = c.stn.q.indexOf(c); if (i >= 0) c.stn.q.splice(i, 1); c.stn = null; } }
  function walkTo(a, x, z, sp, dt) {
    const dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz); if (d < .08) { a.vx = a.vz = 0; return true; }
    const s = Math.min(sp, d / Math.max(dt, .001)); a.vx = dx / d * s; a.vz = dz / d * s; a.x += a.vx * dt; a.z += a.vz * dt; turn(a, Math.atan2(dx, dz), dt); return d < .15;
  }
  function turn(a, to, dt, k = 12) { let d = to - a.face; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; a.face += d * Math.min(1, dt * k); }
  function updCust(c, dt) {
    if (c.stun > 0) { c.x += c.vx * dt; c.z += c.vz * dt; { const g = Math.pow(.94, dt * 60); c.vx *= g; c.vz *= g; } return; }
    if (c.st === 'thrown') { c.x += c.vx * dt; c.z += c.vz * dt; c.y += c.vy * dt; c.vy -= 16 * dt; c.tum = (c.tum || 0) + dt * 13; if (S.boss && c.x > 11 && !c.eaten) { c.eaten = 1; feed(c); gone(c); return; } if (c.y < -4) gone(c); return; }
    if (c.st === 'panic') { c.hop = 0; c.y = Math.max(0, c.y - dt * 7); c.wob = (c.wob || R(0, 6)) + dt * 5; if (walkTo(c, DOOR.x + 1, c.z + Math.sin(c.wob) * 2, 4.6, dt) || c.x > DOOR.x) gone(c); c.talk = .3; return; }
    if (c.hop > 0) { c.hop = Math.max(0, c.hop - dt * 1.15); c.y = Math.sin((1 - c.hop) * Math.PI) * 2.1; if (c.hop === 0) { c.y = 0; Sound.fx('boing'); FX.dust(c.x, c.z, 5, 1.4); } }
    if (c.st === 'out') { if (walkTo(c, DOOR.x + .6, DOOR.z, c.sp * 1.2, dt)) gone(c); return; }
    if (c.st === 'thief') {
      if (!c.loot) { if (walkTo(c, TILL.x, TILL.z, 3.4, dt)) { c.loot = Math.min(40, Math.round(S.till * .3)); S.till -= c.loot; Sound.fx('till'); if (c.loot) float(c.x, 2.4, c.z, '-$' + c.loot, '#ff8a7a'); say(c, 'Jackpot.', 1); if (!c.loot) c.st = 'out'; } }
      else { if (walkTo(c, c.runx, c.runz, 3.5, dt)) { if (c.leg) gone(c); else { c.leg = 1; c.runx = DOOR.x + 1; c.runz = DOOR.z; } } }
      for (const k of crew) if (c.loot && k.stun <= 0 && D(k, c) < .95) { bill(c.x, c.z, c.loot); c.loot = 0; c.st = 'out'; bonk(c, 0, 1); booth('thrown'); break; }
      return;
    }
    if (c.st === 'eat') {
      c.eatT -= dt; if (c.eatT < 0) { c.st = 'out'; return; }
      const b = S.bills.slice().sort((p, q) => D(p, c) - D(q, c))[0];
      if (b) { if (walkTo(c, b.x, b.z, 2.6, dt)) { b.gone = 1; float(c.x, 2.4, c.z, 'ate $' + b.v, '#ff8a7a'); say(c, 'You gonna finish that?', 1.2); Sound.fx('no'); } } else walkTo(c, 3 + Math.sin(S.tick * .6) * 3, 3.6, 1.6, dt);
      return;
    }
    if (c.st === 'soak') {
      const s = c.tubAt; if (!s || !s.piece) { hopOut(c); return; } c.x = s.x + c.jx; c.z = s.z + .1; c.y = s.piece.flat ? .75 : .7; c.vx = c.vz = 0; turn(c, 0, dt); c.dripT -= dt; c.soakT += dt;
      if (c.dripT <= 0) { c.dripT = 3.4; bill(c.x + R(-.5, .5), c.z + 1.7, 4); if (Math.random() < .4) say(c, any(SAY.soak), 1); } if (c.soakT > 26) hopOut(c); return;
    }
    if (c.st === 'object') { c.objT -= dt; c.held = Math.max(0, (c.held || 0) - dt); if (c.held) c.vx = c.vz = 0; else if (walkTo(c, .2, 2.7, 3, dt)) { turn(c, Math.PI, dt); if (!c.bub && Math.random() < dt * .7) say(c, any(SAY.object), 1.4); } if (c.objT < 0) { c.st = 'out'; S.obj = null; } return; }
    if (c.st === 'mad') {
      const p = c.kick; if (!p || p.state !== 'slot') { c.st = 'out'; return; }
      if (walkTo(c, p.x + Math.sin(p.ry) * 1.2, Math.min(p.z + Math.cos(p.ry) * 1.2, 5), 3.2, dt)) { hurt(p, p.kind === 'mattress' ? 0 : 26); Sound.fx(p.kind === 'mattress' ? 'boing' : 'bonk'); p.jolt = 1; c.st = 'out'; }
      return;
    }
    // waiting
    c.held = Math.max(0, (c.held || 0) - dt); if (!c.held) c.pat -= dt * (S.dark > 0 ? 2 : 1) * (S.boost > 0 ? 1.4 : 1);
    if (c.pat <= 0) {
      leaveQ(c); Sound.fx('mad'); FX.feel('mad', c.x, 2.4, c.z); say(c, any(SAY.mad), 1.6); S.reviews++; S.walked = (S.walked || 0) + 1;
      if (c.guest === 'sum') { S.till = Math.max(0, S.till - 60); S.fines += 60; float(TILL.x, 2, TILL.z, '-$60 H.O.A. fine', '#ff8a7a'); c.st = 'out'; return; }
      const ps = S.pieces.filter(p => p.state === 'slot'); c.kick = ps.sort((a, b) => D(a, c) - D(b, c))[0]; c.st = has('todd') && Math.random() < .5 ? 'out' : 'mad'; return;
    }
    if (!c.stn) {
      const open = S.slots.filter(s => s.q && s.piece && s.q.length < 3).sort((a, b) => (S.rule === 'pair' ? (b.q.length % 2) - (a.q.length % 2) : 0) || a.q.length + (a.busy ? 1 : 0) - b.q.length - (b.busy ? 1 : 0) || Math.random() - .5);
      if (open.length) { c.stn = open[0]; c.stn.q.push(c); c.st = 'queue'; } else walkTo(c, 1 + (c.seed - 4.5) * 1.1, 4.1 + c.jx * 3, c.sp, dt);
    } else {
      const i = c.stn.q.indexOf(c), q = qpos(c.stn, i); c.at = walkTo(c, q.x + c.jx, q.z, c.sp * (S.boost > 0 ? 1.7 : 1), dt); c.first = i === 0; if (c.at) turn(c, Math.PI, dt, 8);
    }
  }
  function served(c, w, pot) {
    const s = c.stn || {}, p = s.piece, pay = pot == null ? payFor(c) : pot;
    leaveQ(c); c.st = 'out'; c.happy = 1; { const k = GIFTS[S.rule]; if (k && !c.pup.gift && c.guest !== 'sum') { c.pup.gift = Art.gift(k, Math.floor(c.seed * 7)); c.pup.body.add(c.pup.gift); c.hold = k === 'sushi' || k === 'bag' || k === 'bouquet'; } } if (S.rule === 'air') { c.hop = 1; still('hop', c, 3.2, .42); } if (S.rule === 'soak') still('soak', c, 3.4, 1.2); FX.feel(pay === 0 || S.rule === 'ride' ? 'cash' : 'heart', c.x, 2.3, c.z); if (S.rule === 'soak' && !s.busy && c.guest !== 'glenn') { c.st = 'soak'; c.tubAt = s; s.busy = c; c.dripT = 3; c.soakT = 0; if (p.kind === 'tub') Sound.fx('slip'); }
    if (pay === 0) { say(c, any(SAY.bust), 1.6); float(c.x, 2.5, c.z, 'THEY WON', '#ff8a7a'); Sound.fx('no'); tally(w, 'busts'); return; }
    if (c.guest !== 'sum') { bill(c.x + R(-.4, .4), c.z + .7, pay); Sound.fx('cash'); } else say(c, 'Noted.', 1.4);
    float(c.x, 2.5, c.z, c.guest === 'sum' ? 'No fine' : '$' + pay, '#8affa0'); tally(w, 'served'); if (p) hurt(p, 3); // the altar may have gone down on the first 'I do'
    if (c.guest === 'glenn') { S.freeze = 11; say(c, 'Temporarily.', 2); float(0, 3, -1, 'NOTHING BREAKS. TEMPORARILY.', '#d8c8ff'); }
  }

  // ---------- things that go wrong ----------
  function critter(kind) {
    const m = kind === 'goat' ? Art.goat() : kind === 'spawn' ? Art.spawn() : Art.piccoling(); world.add(m.root);
    const c = { kind, m, x: kind === 'goat' ? -10.6 : R(-3, 3), z: kind === 'goat' ? 4.8 : 4.4, y: kind === 'goat' ? 0 : -1.2, prog: 0, face: 0, walk: 0, t: 0 }; S.crit.push(c);
    if (kind === 'spawn') { c.x = R(-9, 9); c.z = 4.9; c.y = 0; Sound.fx('dark'); puff(c.x, .6, c.z, 10, ['#ff4ad0', '#3af0e0', '#8a5aff'], 3); } else if (kind === 'goat') { Sound.fx('goat'); booth('goat'); } else { Sound.fx('reed'); booth('reed'); puff(c.x, .1, c.z, 8, ['#5a4a3a', '#8a7a60'], 2); }
  }
  function updCrit(c, dt) {
    c.t += dt; c.y = Math.min(0, c.y + dt * 1.6); c.prog = Math.max(0, c.prog - dt * .4);
    if (c.leave) { const x = c.kind === 'goat' ? -11.5 : c.x; if (c.kind === 'goat') { if (walkTo(c, x, 5, 5, dt)) c.gone = 1; } else if (c.kind === 'spawn') { c.gone = 1; puff(c.x, .6, c.z, 18, ['#ff4ad0', '#3af0e0', '#8a5aff'], 4); if (c.loot) bill(c.x, c.z, c.loot); } else { c.y -= dt * 3; if (c.y < -1.4) c.gone = 1; } }
    else if (c.kind === 'spawn' && (c.loot || S.bills.length)) {
      if (c.loot) { if (walkTo(c, c.x > 0 ? 11.6 : -11.6, 4.6, 3.1, dt)) { c.gone = 1; float(clamp(c.x, -9, 9), 1.5, c.z, 'lost $' + c.loot, '#ff8a7a'); } } else { const b = S.bills.slice().sort((p, q) => D(p, c) - D(q, c))[0]; if (walkTo(c, b.x, b.z, 2.9, dt)) { b.gone = 1; c.loot = b.v; Sound.fx('cash'); FX.feel('cash', c.x, 1.2, c.z); } }
    }
    else {
      if (!c.eat || c.eat.state !== 'slot') { const ps = S.pieces.filter(p => p.state === 'slot'); c.eat = c.kind === 'reed' ? ps.sort((a, b) => (b.kind === 'tin') - (a.kind === 'tin') || Math.random() - .5)[0] : any(ps); }
      if (c.eat) { const p = c.eat, a = p.ry; if (c.kind === 'goat' && !c.shot && c.t > 5) { c.shot = 1; still('goat', c, 4.4, .2, { h: .62, d: 3.1 }); } const tx = p.x + Math.sin(a) * 1.05, tz = p.z + Math.cos(a) * 1.05; if (walkTo(c, tx, tz, c.kind === 'goat' ? 2.4 : 2.0, dt)) { turn(c, a + Math.PI, dt); hurt(p, dt * 6.5); c.chew = 1; if (Math.random() < dt * 1.2) { puff(c.x, .8, c.z, 2, ['#e8d8c0', '#c99a62'], 1.4); if (Math.random() < .3) Sound.fx(c.kind === 'goat' ? 'goat' : 'reed'); } } else c.chew = 0; }
    }
    c.walk += dt * 9; c.m.root.position.set(c.x, c.y + Math.abs(Math.sin(c.walk)) * .12, c.z); c.m.root.rotation.set(c.chew ? Math.sin(S.pose * 14) * .16 : 0, c.face, c.kind === 'reed' ? Math.sin(c.walk) * .12 : 0); if (c.kind === 'spawn') { c.m.root.position.x += S.fr % 9 === 0 ? R(-.12, .12) : 0; c.m.root.scale.x = S.fr % 11 === 0 ? 1.35 : 1; }
    if (c.gone) world.remove(c.m.root);
  }
  const mop = () => { if (S.pud.length > 6) return; const m = Art.puddle(), q = { x: R(-5, 6), z: R(.2, 4.6), m, prog: 0, s: 0 }; m.position.set(q.x, .03, q.z); m.rotation.y = R(0, 6); world.add(m); S.pud.push(q); };
  function twistTick(dt) {
    S.twT = (S.twT == null ? 5 : S.twT) - dt; if (S.twT > 0) return; S.twT = R(9, 13);
    if (S.twist === 'rain') { mop(); S.twT = R(5, 8); } if (S.twist === 'goats' && S.crit.length < 3) critter('goat'); if (S.twist === 'spawns' && S.crit.length < 4) { critter('spawn'); if (Math.random() < .5) critter('spawn'); }
  }
  function incident() {
    const mix = S.biz.mix, tot = Object.values(mix).reduce((a, b) => a + b, 0); let r = Math.random() * tot, kind = 'wear'; for (const k in mix) { r -= mix[k]; if (r <= 0) { kind = k; break; } }
    const ps = S.pieces.filter(p => p.state === 'slot'); if (!ps.length) return;
    if (kind === 'fire') { const f = ps.filter(p => p.K.burn && !p.fire).sort((a, b) => b.K.burn * Math.random() - a.K.burn * Math.random())[0]; if (f) { f.fire = .3; Sound.fx('fire'); booth('fire'); } }
    else if (kind === 'spill') { const rugs = ps.filter(p => p.kind === 'carpet').length; if (Math.random() < rugs * .3) return; const s = any(S.slots.filter(s => s.q)), m = Art.puddle(); const q = { x: s.x + R(-1, 1), z: s.z + R(1.2, 4.4), m, prog: 0, s: 0 }; m.position.set(q.x, .03, q.z); world.add(m); S.pud.push(q); Sound.fx('slip'); }
    else if (kind === 'goat' || kind === 'reed') { if (S.crit.length < 3) critter(kind); }
    else if (kind === 'dark') { if (S.dark <= 0) { S.dark = 9; S.gen.prog = 0; Sound.fx('dark'); booth('dark'); UI.note('Lights out. Somebody hit the generator.'); } }
    else if (kind === 'thief') { const c = customer(); c.st = 'thief'; c.runx = R(-1, 3); c.runz = 4.9; UI.note('That one is not a customer. Run into them.'); }
    else { const p = any(ps); hurt(p, TUNE.hit); p.jolt = 1; Sound.fx('snap'); puff(p.x, 1.5, p.z + .4, 5, ['#b9bec4', '#e8d8c0'], 2.2); }
  }

  // ---------- the first shift ----------
  const TI = Object.fromEntries(TRAINING.map((t, i) => [t.id, i]));
  function teach(dt) {
    const T0 = S.teach; if (!T0) return; const me = crew.find(c => c.src === 'p1'); if (!me) { S.teach = null; return; } const st = TRAINING[T0.i], hs = crew.filter(isHuman), per = {}, holding = hs.some(c => c.carry.length); for (const h of hs) for (const k in run.per[h.key] || {}) per[k] = (per[k] || 0) + run.per[h.key][k]; T0.t += dt; let at = null, done = false; const near = (l, f = a => a) => l.slice().sort((a, b) => D(f(a), me) - D(f(b), me))[0];
    if (T0.pause > 0) { T0.pause -= dt; FX.arrow.visible = false; return; }
    if (st.id === 'walk') { for (const h of hs) h.walked = (h.walked || 0) + Math.hypot(h.vx, h.vz) * dt; const w = Math.max(...hs.map(h => h.walked)); done = hs.every(h => h.walked > 3.2) || (w > 3.2 && (T0.wt = (T0.wt || 0) + dt) > 9); }
    if (st.id === 'grab') { at = near(S.pieces.filter(loose)); done = holding; }
    if (st.id === 'place') { if (!holding && !(per.placed > 0)) { T0.i = TI.grab; return; } at = near(S.slots.filter(s => !s.piece && s.type === 'stn')) || near(S.slots.filter(s => !s.piece)); done = per.placed > 0; }
    if (st.id === 'serve') { const lines = S.slots.filter(s => s.q && s.piece && s.q[0]), ready = lines.filter(s => s.q[0].at); if (!T0.stn || !lines.includes(T0.stn) || (!T0.stn.q[0].at && ready.length)) T0.stn = near(ready) || near(lines); const s = T0.stn; if (s) { at = { x: s.x, z: s.z + .9, y: 3.3 }; for (const q of s.q) q.pat = Math.max(q.pat, 8); } done = per.served > 0; }
    if (st.id === 'cash') { at = near(S.bills); done = hs.some(h => h.cash > 0) || per.banked > 0; }
    if (st.id === 'bank') { at = { x: TILL.x, z: TILL.z - .6, y: 2.6 }; done = per.banked > 0; }
    if (st.id === 'tape') { if (!T0.wreck || T0.wreck.state !== 'slot' || (T0.wreck.hp > 66 && !((per.fixed || 0) > T0.fix0))) { T0.wreck = near(S.pieces.filter(p => p.state === 'slot')); if (T0.wreck) { T0.wreck.hp = 20; T0.wreck.jolt = 1; Sound.fx('snap'); T0.fix0 = per.fixed || 0; } } if (T0.wreck) { T0.wreck.hp = Math.max(T0.wreck.hp, 14); at = { x: T0.wreck.x, z: T0.wreck.z, y: 3.1 }; } done = (per.fixed || 0) > (T0.fix0 || 0); }
    if (st.id === 'pump') { if (!T0.low) { T0.low = 1; S.air = Math.min(S.air, .3); T0.p0 = per.pumps || 0; } at = S.prop && { x: S.prop.x, z: S.prop.z - .4, y: 3.1 }; done = (per.pumps || 0) > T0.p0 || !S.prop; }
    if (st.id === 'move') { if (!T0.cd) { T0.cd = 1; hs.forEach(h => h.cd = 0); } done = hs.some(h => h.cd > 0 || (T0.t > .2 && h.inp.move)); }
    if (st.id === 'save') { if (S.ph !== 'collapse') { at = null; if (S.ph === 'open') { FX.arrow.visible = false; return; } } else { at = holding ? { x: TARP.x, z: TARP.z, y: 2.2 } : near(S.pieces.filter(p => p.state === 'loose')); done = S.saved > 0 && T0.t > 3; } }
    T0.at = at; const A = FX.arrow; A.visible = !!at; if (at) { A.position.set(at.x, (at.y || 1.9) + Math.sin(S.time * 5) * .16, at.z); A.rotation.y = Math.atan2(me.x - at.x, me.z - at.z) + Math.sin(S.time * 2) * .3; A.scale.setScalar(1.05); }
    if (S.ph !== 'open' || (!at && st.id !== 'move')) T0.t = Math.min(T0.t, st.id === 'save' ? 99 : 0); // only count time they could have used
    if (!done && S.ph === 'open' && T0.t > 26) done = 'late'; // nobody gets stuck in training
    if (!done) return; if (done !== 'late') { Sound.fx('fixed'); FX.feel('heart', me.x, 2.5, me.z); say(S.brick, st.done, 2); } T0.i++; T0.t = 0; T0.at = null; T0.pause = done === 'late' ? .3 : 1.1; if (T0.i >= TRAINING.length) { S.teach = null; FX.arrow.visible = false; const c = career(); c.taught = 1; keep(c); }
  }
  const calm = () => S.teach && S.teach.i < TI.save; // no errands, calls or guests until they know the job
  const hush = id => S.teach && TRAINING[S.teach.i] && TRAINING[S.teach.i].id === id;

  // ---------- the Grand Organ ----------
  const DEN = { x: 16.2, z: -1.2 }, BIG = .86;
  function bossIn() {
    const m = Art.grandOrgan(), B = S.boss = { m, x: DEN.x, z: DEN.z, st: 'rise', t: 2.4, fed: 0, need: 5 + 2 * (heads() - 1), y: -8, open: 0, swell: 1, next: 5.5 }; m.root.rotation.y = -Math.PI / 2; m.root.position.set(DEN.x, -8, DEN.z); world.add(m.root);
    Sound.fx('roar'); Sound.song('boss'); S.shake = 1; booth('boss', true); UI.banner('THE GRAND ORGAN', 'It eats noise. Feed it junk until it is full'); UI.note('Throw junk into the Grand Organ. ' + B.need + ' pieces should do it.');
    say(S.brick, 'BRO! THE OTHER HALF SHOWED UP!', 3); const extra = B.need + 2; for (let j = 0; j < extra; j++) { const p = piece(['cardboard', 'cardboard', 'plywood', 'tin', 'bubble'][j % 5], 'old', 70, 1); Object.assign(p, { state: 'pallet', x: PALLET.x + (j % 2 - .5) * 1.25, z: PALLET.z - 1.9 + Math.floor(j / 2) * 1.0, ry: R(-.3, .3), ammo: 1 }); p.g.position.set(p.x, 3 + j * .4, p.z); S.pieces.push(p); }
  }
  function feed(what, n = 1) {
    const B = S.boss; if (!B || B.st === 'go') return; still('organ', { x: DEN.x - 1, z: DEN.z }, 9, .12, { h: 3.4, d: 9.5, a: -1.35 }); B.fed += n; B.swell = 1.18; B.open = 1; Sound.fx('gulp'); S.shake = Math.min(1, S.shake + .4); puff(DEN.x - 2.4, 3.4, DEN.z, 14, ['#ffe08a', '#c99a62', '#fff'], 4); float(9, 4.4, DEN.z, B.fed >= B.need ? 'FULL' : B.fed + ' of ' + B.need, '#ffe45c'); if (B.fed < B.need) booth('fed');
    if (B.fed >= B.need) { B.st = 'go'; B.t = 3.4; Sound.fx('burp'); booth('full', true); UI.banner('IT IS FULL', 'It would like to go home'); puff(9, 4, DEN.z, 60, ['#ffe45c', '#ff5fa0', '#38c8f0', '#6fdc5a'], 7); for (let i = 0; i < 9; i++) bill(R(6.6, 9.6), R(-2.4, 4.4), 18); for (const c of S.crit) if (c.kind === 'reed') c.leave = 1; Sound.song('open', S.i); tally(null, 'organs'); }
  }
  function updBoss(dt) {
    const B = S.boss; if (!B) return; const m = B.m; B.t -= dt; B.swell = lerp(B.swell, 1 + B.fed * .045, dt * 3); let mouth = .12 + Math.abs(Math.sin(S.pose * 3)) * .08;
    if (B.st === 'rise') { B.y = lerp(B.y, 0, Math.min(1, dt * 2.6)); S.shake = Math.max(S.shake, .3); if (Math.random() < dt * 20) FX.dust(DEN.x + R(-3, 0), DEN.z + R(-3, 3), 3, 1.5, '#8a7a5a'); if (B.t <= 0) { B.st = 'idle'; B.y = 0; } }
    else if (B.st === 'idle') { B.next -= dt; if (B.next <= 0) { B.st = 'suck'; B.t = 2.2; Sound.fx('inhale'); } }
    else if (B.st === 'suck') { // everything not nailed down leans his way
      mouth = 1; if (Math.random() < dt * 30) FX.puff(R(3, 9), R(.6, 3), DEN.z + R(-4, 4), { vx: 9, vy: .4, vz: (DEN.z - S.brick.z) * .2, s0: .25, s1: .1, a: .4, l: .7, c: '#fff4d8' });
      for (const b of S.bills) { const d = Math.hypot(DEN.x - b.x, DEN.z - b.z); if (d < 14) { b.x += (DEN.x - b.x) / d * dt * 3.4; b.z += (DEN.z - b.z) / d * dt * 3.4; b.y = Math.max(b.y, .3); if (b.x > 10.4) { b.gone = 1; float(9.5, 2, b.z, 'ate $' + b.v, '#ff8a7a'); } } }
      for (const c of [...crew, S.brick]) if (c.stun <= 0 && !(c.away > 0) && c.x > -2) c.x = Math.min(9.6, c.x + dt * (1.1 + c.x * .09)); for (const p of S.pieces) if (p.state === 'slot' && p.x > 3) { p.jolt = Math.max(p.jolt || 0, .5); hurt(p, dt * 6); }
      if (B.t <= 0) { B.st = 'blast'; B.t = .5; Sound.fx('roar'); FX.wave(10, DEN.z, '#ffd24a', 15); S.shake = 1; const ps = S.pieces.filter(p => p.state === 'slot'); for (let i = 0; i < 2; i++) { const p = any(ps); if (p) { hurt(p, 34); p.jolt = 1; } } for (const a of [...crew, ...S.cust]) if (a.x > 7.6 && a.st !== 'thrown') bonk(a, -7, R(-2, 2), 1); }
    }
    else if (B.st === 'blast') { mouth = 1; if (B.t <= 0) { B.st = 'idle'; B.next = R(6.5, 8.5); } }
    else if (B.st === 'go') { mouth = .5 + Math.sin(S.time * 18) * .2; B.y = B.t < 1.9 ? B.y - dt * 6 : B.y; if (B.t <= 0) { world.remove(m.root); S.boss = null; return; } }
    B.open = lerp(B.open, mouth, Math.min(1, dt * 9)); m.top.rotation.x = -B.open * .75; m.root.position.y = B.y; m.root.scale.setScalar(B.swell * BIG); m.body.rotation.z = Math.sin(S.pose * 2.2) * .03; m.body.position.y = Math.abs(Math.sin(S.pose * 2.2)) * .12; m.heart.scale.setScalar(1 + Math.max(0, Math.sin(S.time * 6)) * .22 + B.fed * .06);
    m.pipes.forEach((p, i) => { p.position.y = 1.1 + Math.max(0, Math.sin(S.pose * 7 + i * 1.3)) * (B.st === 'blast' ? .9 : .2); p.rotation.z = Math.sin(S.pose * 3 + i) * .03; });
  }

  // ---------- Brick, who supervises ----------
  function updBrick(b, dt) {
    if (b.away > 0) { b.away -= dt; if (b.y > -4 && b.vy != null) { b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt; b.vy -= 16 * dt; b.tum += dt * 12; if (S.boss && b.x > 11 && !b.eaten) { b.eaten = 1; feed(b); b.y = -5; b.away = 2.2; say(crew[0], 'It ate Brick.', 1.6); } } if (b.away <= 0) { Object.assign(b, { x: DOOR.x, z: DOOR.z, y: 0, vy: null, tum: 0, eaten: 0, vx: 0, vz: 0, wt: 4, wx: 5, wz: 4.6 }); say(b, "Bro. That's my own business, bro."); } return; }
    if (b.stun > 0) { b.x += b.vx * dt; b.z += b.vz * dt; { const g = Math.pow(.93, dt * 60); b.vx *= g; b.vz *= g; } return; }
    const live = S.ph === 'open' || S.ph === 'build';
    if (S.ph === 'collapse') { if (S.hush > 1.6) walkTo(b, 6.2, 4.5, 2.4, dt); if (!b.wept && S.hush > 2.4) { b.wept = 1; say(b, any(["Bro. That's a write-off, bro.", 'Bro, save the good stuff! Bro, ALL of it is the good stuff!', 'Bro. I supervised that whole thing.']), 4); } return; }
    b.wt -= dt; if (S.prop && Math.hypot(b.wx - S.prop.x, b.wz - S.prop.z) < 2.2) { b.wx = R(1, 5); } if (S.prop) push(b, S.prop.x, S.prop.z, 1.6);
    if (b.panic > 0) { b.panic -= dt; if (walkTo(b, b.wx, b.wz, 6, dt)) { const p = any(S.pieces.filter(p => p.state === 'slot')); if (p) { hurt(p, 18); p.jolt = 1; Sound.fx('bonk'); b.wx = p.x; b.wz = Math.min(4, p.z + 1.6); } } if (Math.random() < dt) say(b, any(SAY.phoneLost), .8); return; }
    if (walkTo(b, b.wx, b.wz, 1.9, dt) && b.wt <= 0) {
      b.wt = R(5, 8); b.wx = R(-4.5, 5); b.wz = any([R(3.2, 4.6), R(.9, 1.8)]);
      if (live && !S.mark && !calm() && Math.random() < .6) { S.mark = { x: R(-4.6, 5), z: R(2.7, 4.7), t: 14, prog: 0 }; if (S.prop && Math.hypot(S.mark.x - S.prop.x, S.mark.z - S.prop.z) < 2.6) S.mark.x = S.prop.x + 3.4; const k = new Art.Kit(); k.add(Art.G.torus(.55, .07, 24), '#20e0e8', [0, .05, 0], [1.57, 0, 0], 1, 'glow'); S.mark.m = k.build(false); const qm = FX.letters('?', ['#22c4cc'], 1.0, { back: '#2a1a3a' }); qm.position.y = 1.5; S.mark.m.add(qm); S.mark.m.position.set(S.mark.x, 0, S.mark.z); world.add(S.mark.m); say(b, any(SAY.point), 3.4); b.point = 2.4; turn(b, Math.atan2(S.mark.x - b.x, S.mark.z - b.z), 1); }
      else if (live && Math.random() < .5) say(b, any(SAY.brick));
    }
    b.point = Math.max(0, (b.point || 0) - dt);
    // HER
    if (S.ph === 'open' && !calm() && S.phoneAt.length && S.dur - S.t > S.phoneAt[0]) { S.phoneAt.shift(); const m = Art.phone(); m.scale.setScalar(1.5); world.add(m); S.phone = { x: clamp(b.x - .9, -5, 6.5), z: clamp(b.z + .3, 2.2, 4.6), m, t: 9, prog: 0, st: 'ring' }; say(b, any(SAY.phone), 3); UI.note("HER is calling. Somebody take Brick's phone."); }
  }
  function updPhone(dt) {
    const f = S.phone; if (!f) return; f.t -= dt;
    if (f.st === 'ring') {
      f.rt = (f.rt || 0) - dt; if (f.rt <= 0) { f.rt = 1.1; Sound.fx('ring'); } f.m.position.set(f.x, Math.abs(Math.sin(S.pose * 12)) * .15, f.z); f.m.rotation.z = Math.sin(S.pose * 20) * .2;
      if (f.t <= 0) { world.remove(f.m); S.phone = null; S.brick.panic = 6; say(S.brick, 'BRO SHE LEFT A VOICEMAIL', 2); Sound.fx('no'); }
    } else {
      const c = f.by; if (f.t <= 0 || c.stun > 0) { world.remove(f.m); c.phone = null; if (f.t <= 0) { say(c, any(SAY.won), 2); const v = 25; bill(c.x, c.z + .6, v); float(c.x, 2.5, c.z, "Brick owes you", '#8affa0'); tally(c, 'calls'); } S.phone = null; return; }
      f.m.position.set(c.x + Math.cos(c.face) * .64 + Math.sin(c.face) * .3, 1.04, c.z - Math.sin(c.face) * .64 + Math.cos(c.face) * .3); f.m.rotation.set(0, c.face, -.2); if (Math.random() < dt * .8) say(c, any(['Uh huh.', 'Mhm.', 'No, he\'s right here.', 'You\'re right.', 'He said WHAT?']), .7);
    }
  }

  // ---------- what a pair of hands can do ----------
  const isHuman = c => c.src != null;
  function targets(c) {
    const L = [], add = (type, ref, x, z, label, time, reach = 1.7, pri = 0) => L.push({ type, ref, x, z, label, time, reach, pri });
    const n = c.carry.length, cap = c.key === 'gary' ? 3 : 1, live = S.ph === 'build' || S.ph === 'open';
    if (n) {
      if (live) for (const s of S.slots) if (!s.piece) add('place', s, s.x, Math.max(s.z, -3.1), s.type === 'stn' ? 'Put it to work' : 'Wall it', 0, 1.9, .5);
      if (S.boss && S.boss.st !== 'go' && c.x > 3) add('feed', S.boss, 9.3, clamp(c.z, -2.6, 2), n > 1 ? 'Throw all ' + n + ' in' : 'Throw it in', 0, 4.6, 1.2);
      if (S.ph === 'collapse' && onTarp(c.x, c.z)) add('stow', TARP, c.x, c.z, n > 1 ? 'Save all ' + n : 'Save it', 0, 9, 5);
    }
    if (c.dog) { L.length = 0; for (const s of S.slots) if (s.q && s.piece) add('setdog', s, s.x, s.z + .4, 'Put Beef to work', 0, 2.1); return L; }
    if (n < cap && !c.phone) for (const p of S.pieces) if (loose(p) && !(S.ph === 'collapse' && p.state === 'pile')) add('grab', p, p.x, p.z, 'Grab ' + p.K.n.toLowerCase(), 0, 1.35, n ? -.3 : 0);
    if (n) return L;
    if (isHuman(c) && !brawl() && !(c.fiveCd > 0) && !c.phone && !(c.plates > 0)) for (const o of crew) if (o !== c && canCatch(o) && !(o.fiveCd > 0) && Math.hypot(o.x - c.x, o.z - c.z) < (o.five > 0 ? 2.1 : 1.6)) add('five', o, o.x, o.z, o.five > 0 && o.five0 === c ? 'High five!' : 'High five', 0, 2.1, o.five > 0 && o.five0 === c ? 2.4 : isHuman(o) ? -.9 : -1.3);
    if (S.ph === 'build') add('open', TILL, TILL.x, TILL.z, 'Open early +$' + Math.round(S.t * 1.5), 1.1, 1.3, -.4);
    if (S.ph !== 'open' && S.ph !== 'build') return L;
    if (S.mark) add('mark', S.mark, S.mark.x, S.mark.z, 'Do whatever this is', 1.1, .9, -.2);
    for (const p of S.pieces) if (p.state === 'slot') {
      if (p.fire > 0) add('stomp', p, p.x, Math.max(p.z, -3.1), 'Stomp it out', has('ext') ? 0 : .95, 2.0, 1.6);
      else if (p.hp < 64) add('tape', p, p.x, Math.max(p.z, -3.1), 'Tape it', has('tape') ? .75 : 1.2, 1.85, (50 - p.hp) * .03);
    }
    if (S.ph !== 'open') return L;
    const rule = S.rule, verb = { air: 'Bounce', soak: 'Soak', beef: 'Pet', plate: 'Serve', ride: 'Deal', pair: 'Marry' }[rule] || 'Serve';
    for (const s of S.slots) if (s.busy) add('haul', s.busy, s.x, s.z + .35, 'Haul them out', .55, 2.0, s.q.length ? .6 : -.9);
    if (rule === 'air' && S.prop && S.air < .92) add('pump', S.prop, S.prop.x, S.prop.z, 'Pump', .55, 1.7, .2);
    if (rule === 'plate' && S.prop && (c.plates || 0) < 3) add('plate', S.prop, S.prop.x, S.prop.z, 'Load a plate', .4, 1.7, .2);
    if (rule === 'beef' && !S.beef.on && !S.beef.by && !(S.beef.rest > 0)) add('dog', S.beef, S.beef.x, S.beef.z, 'Pick up Beef', 0, 1.4, .1);
    if (S.obj && S.obj.z < 3.4) add('hush', S.obj, S.obj.x, S.obj.z, 'Show them out', .6, 1.5, 1.3);
    for (const s of S.slots) if (s.q && s.piece && !s.busy && s.q[0] && s.q[0].at && (rule !== 'plate' || c.plates > 0) && (rule !== 'pair' || (s.q[1] && s.q[1].at && !S.obj)) && S.beef.on !== s) add('serve', s.q[0], s.x, s.z + .3, c.ride && c.ride.cust === s.q[0] ? 'Let go: $' + Math.round(c.ride.pot) : verb + (rule === 'pair' ? ' these two' : ''), rule === 'plate' ? .5 : rule === 'ride' ? 1.0 : rule === 'pair' ? 1.7 : 1.35, 2.05, .4 + (1 - s.q[0].pat / s.q[0].patMax));
    for (const q of S.crit) if (!q.leave) add('shoo', q, q.x, q.z, q.kind === 'goat' ? 'Shoo' : q.kind === 'spawn' ? 'Delete it' : 'Bonk it', .35, 1.6, 1.5);
    for (const q of S.pud) add('mop', q, q.x, q.z, 'Mop', .7, 1.4, -.2);
    if (S.phone && S.phone.st === 'ring' && !c.phone) add('phone', S.phone, S.phone.x, S.phone.z, 'Take the call', 0, 1.4, 1);
    if (S.dark > 0 && S.gen) add('gen', S.gen, S.gen.x, S.gen.z, 'Hit it', .5, 1.6, 2);
    return L;
  }
  function act(c, t, pressed, held, dt) {
    if (t && t.type === 'serve' && held && c.ride && c.ride.cust === t.ref) { // letting it ride
      const r = c.ride; r.on = true; t.ref.held = .3; t.ref.fun = .25; c.work = .15; r.t -= dt; c.prog = 1 - r.t / .8; turn(c, Math.atan2(t.x - c.x, t.z - c.z), dt);
      if (r.t <= 0) { r.t = .8; r.n++; if (Math.random() < .2 + r.n * .035) { c.ride = null; served(t.ref, c, 0); c.block = .5; } else { r.pot *= 1.5; Sound.fx('cash'); float(t.x, 2.7, t.z, '$' + Math.round(r.pot) + '?', '#ffe45c'); } } return;
    }
    if (c.block > 0 && held) return;
    if (!t) { if (pressed && c.carry.length) { if (brawl() || Math.hypot(c.vx, c.vz) > 2.4) toss(c); else dropAll(c); } return; }
    const boost = (S.boost > 0 ? 2 : 1) * (c.zip > 0 ? 1.25 : 1) * (c.phone ? .5 : 1) * (S.rule === 'air' && S.air <= 0 && t && t.type === 'serve' ? .5 : 1) * (isHuman(c) ? 1 : (t && t.type === 'serve' ? .12 : .3) + .7 * skill(c));
    if (t.time === 0) { if (!pressed) return; } else {
      if (!held) return; c.work = .15; if (isHuman(c) && !(c.hum > S.tick)) { c.hum = S.tick + .11; Input.buzz(c.src, .02, 130, .16 + c.prog * .3 || .16, .12 + (c.prog || 0) * .35); } if (t.type === 'hush') t.ref.held = .25; if (t.type === 'serve') { t.ref.fun = .25; if (S.rule === 'pair' && t.ref.stn && t.ref.stn.q[1]) t.ref.stn.q[1].fun = .25; } t.ref.prog = (t.ref.prog || 0) + dt * boost / t.time; c.prog = t.ref.prog; turn(c, Math.atan2(t.x - c.x, t.z - c.z), dt);
      if (t.type === 'tape' && Math.random() < dt * 3) Sound.fx('tape'); if (t.type === 'stomp' && Math.random() < dt * 5) Sound.fx('stomp');
      if (t.ref.prog < 1) return; t.ref.prog = 0; c.prog = 0;
    }
    const r = t.ref;
    if (t.type === 'grab') grab(c, r);
    if (t.type === 'five') five(c, r);
    if (t.type === 'place') place(c, r);
    if (t.type === 'stow') dropAll(c);
    if (t.type === 'feed') { const dx = DEN.x - c.x, dz = DEN.z - c.z, d = Math.hypot(dx, dz); c.face = Math.atan2(dx, dz); c.carry.forEach((p, i) => Object.assign(p, { by: null, state: 'fly', fx: dx / .85, fz: dz / .85, fy: 7.4 - i * .3, y: 1.2 + i * .3, x: c.x + dx / d * .6, z: c.z + dz / d * .6, spin: 9, tumble: 0, from1: c, fed: 1 })); c.carry.length = 0; c.throwT = .3; Sound.fx('throw'); tally(c, 'fed'); }
    if (t.type === 'open') openUp(true);
    if (t.type === 'stomp') { r.fire = 0; Sound.fx('stomp'); puff(r.x, 1, r.z + .4, 8, ['#8a8a92', '#5a5a62', '#b8b8c0'], 1.8); tally(c, 'fires'); }
    if (t.type === 'tape') { r.hp = Math.min(100, r.hp + TUNE.fix); addTape(r); if (r.hp > 90) addTape(r); r.pop = .8; Sound.fx('fixed'); tally(c, 'fixed'); }
    if (t.type === 'serve') {
      if (S.rule === 'ride' && r.guest !== 'sum') { c.ride = { cust: r, pot: payFor(r), t: .8, n: 0, on: true }; r.held = .3; Sound.fx('cash'); float(t.x, 2.7, t.z, '$' + Math.round(c.ride.pot) + '?', '#ffe45c'); return; }
      if (S.rule === 'plate') c.plates--;
      if (S.rule === 'pair') { still('wed', r, 4.6, .25, { d: 5 }); const o = r.stn.q[1]; if (o) { say(o, any(SAY.ido), 1.4); served(o, c, Math.round(payFor(o) * 1.25)); } say(r, any(SAY.ido), 1.2); puff(t.x, 1.8, t.z + 1.4, 16, ['#fff', '#ff8fb0', '#ffe45c'], 3.4); }
      served(r, c);
    }
    if (t.type === 'haul') { hopOut(r); say(r, 'Fine. FINE.', 1); r.z += .2; Sound.fx('boing'); puff(t.x, 1, t.z, 6, ['#46b8e0', '#eafaff'], 2.4); tally(c, 'hauled'); }
    if (t.type === 'pump') { S.air = Math.min(1, S.air + .3); Sound.fx('tape'); r.m.scale.set(1.12, .85, 1.12); tally(c, 'pumps'); }
    if (t.type === 'plate') { c.plates = (c.plates || 0) + 1; Sound.fx('grab'); }
    if (t.type === 'dog') { c.dog = true; r.by = c; r.bub = null; Sound.fx('woof'); }
    if (t.type === 'setdog') { c.dog = false; S.beef.by = null; S.beef.on = r; S.beef.worker = c; S.beef.gigT = 17; S.beef.petT = 1; S.beef.lift = 0; Sound.fx('place'); say(S.beef, 'Woof. (Form a line.)', 1.4); }
    if (t.type === 'hush') { r.st = 'out'; S.obj = null; say(r, 'I withdraw it.', 1); Sound.fx('bonk'); }
    if (t.type === 'shoo') { r.leave = 1; Sound.fx('bonk'); puff(r.x, .8, r.z, 6, r.kind === 'goat' ? ['#fff', '#e8e4dc'] : ['#d8a848', '#ffe08a'], 2.6); tally(c, 'shooed'); }
    if (t.type === 'mop') { r.gone = 1; Sound.fx('slip'); }
    if (t.type === 'phone') { r.st = 'talk'; r.by = c; r.t = 9; c.phone = r; Sound.fx('grab'); }
    if (t.type === 'gen') { S.dark = 0; Sound.fx('button'); }
    if (t.type === 'mark') { bill(r.x + .5, r.z + .3, 30 + S.i * 4); Sound.fx('cash'); say(S.brick, any(SAY.praise)); r.t = 0; S.marks++; tally(c, 'marks'); }
  }
  function special(c) {
    if (brawl()) return fightMove(c);
    if (c.cd > 0 || c.stun > 0 || (S.ph !== 'open' && !(S.ph === 'build' && c.key === 'june'))) { if (isHuman(c)) Sound.fx('no'); return; }
    if (c.key === 'gary') { let n = 0; for (const p of S.pieces) if (p.state === 'slot' && D(p, c) < 4.6) { p.held = 6; p.hp = Math.min(100, p.hp + 8); n++; } if (!n) return; say(c, 'Yep.', 1); c.brace = 6; Sound.fx('place'); puff(c.x, .2, c.z, 10, ['#d8322c', '#e8d8c0'], 3); }
    if (c.key === 'zeke') {
      const ps = S.pieces.filter(p => p.state === 'slot'), a = ps.filter(p => p.hp < 85 || p.fire).sort((p, q) => D(p, c) - D(q, c) + (p.hp - q.hp) * .03)[0]; if (!a) { if (isHuman(c)) say(c, 'Works on my machine.', 1); return; }
      a.hp = 100; a.fire = 0; a.pop = 1; addTape(a); float(a.x, 2.6, a.z, 'FIXED', '#8affa0'); const o = any(ps.filter(p => p !== a)); if (o) { hurt(o, 34); o.jolt = 1; float(o.x, 2.6, o.z, 'BROKE', '#ff8a7a'); } say(c, any(SAY.zeke), 1.2); Sound.fx('fixed');
    }
    if (c.key === 'june') {
      const all = S.cust.filter(q => ['look', 'queue', 'eat', 'thief', 'mad', 'soak', 'object'].includes(q.st)); if (!(S.brick.away > 0)) all.push(S.brick);
      const q = all.filter(q => D(q, c) < 3).sort((a, b) => D(a, c) - D(b, c) - (a.st === 'eat' || a.st === 'mad' || a.st === 'thief' ? 2 : 0) + (b.st === 'eat' || b.st === 'mad' || b.st === 'thief' ? 2 : 0))[0];
      if (!q) { if (isHuman(c)) Sound.fx('no'); return; }
      Sound.fx('throw'); say(c, any(SAY.junePut), 1.4); tally(c, 'thrown'); q.vx = 11; q.vz = R(-1, 3); q.vy = 9; q.tum = 0; q.y = .1;
      still(q === S.brick ? 'brickOut' : 'thrown', q, q === S.brick ? 8.4 : 6, .16, { d: 3.9 }); if (q === S.brick) { q.away = 9; booth('brickThrown', true); if (S.phone && S.phone.st === 'ring') S.phone.t = 0.01; } else { if (q.loot) { bill(q.x, q.z, q.loot); q.loot = 0; } leaveQ(q); if (q.tubAt) { q.tubAt.busy = null; q.tubAt = null; } if (S.obj === q) S.obj = null; q.st = 'thrown'; S.reviews++; if (!['eat', 'thief', 'mad'].includes(q.st0)) booth('thrown'); }
    }
    if (c.key === 'cache') { S.boost = 8; say(c, SAY.cache[0], 1.4); Sound.fx('button'); S.surge += 1; UI.note('Everything is running at double speed.'); }
    if (c.key === 'volt') { S.surge += 5; S.live = 15; S.nextC = .3; say(c, any(SAY.volt), 1.6); Sound.fx('win'); UI.note('Volt is live. Here they come.'); }
    if (c.key === 'trish') {
      say(c, any(SAY.trish), 2); Sound.fx('mad'); S.shake = .7; for (const q of S.crit) q.leave = 1; if (S.obj) { S.obj.st = 'out'; S.obj = null; } S.brick.panic = 0; S.brick.wx = 6; S.brick.wz = 4.4; if (S.phone && S.phone.st === 'ring') S.phone.t = Math.max(S.phone.t, 7);
      for (const q of S.cust) { if (['thief', 'eat', 'mad'].includes(q.st)) { if (q.loot) { bill(q.x, q.z, q.loot); q.loot = 0; } q.st = 'out'; } else if (q.st === 'queue' || q.st === 'look') q.pat = Math.min(q.patMax, q.pat + q.patMax * .55); else if (q.st === 'soak') hopOut(q); }
      for (const o of crew) if (o !== c && D(o, c) < 5 && o.carry.length) { dropAll(o); say(o, any(['Sorry.', "Yes ma'am.", '...']), .8); }
    }
    if (c.key === 'kael') {
      say(c, any(SAY.kael), 1.6); Sound.fx('dark'); for (const q of S.pud) { q.gone = 1; puff(q.x, .3, q.z, 9, ['#46b8e0', '#eafaff'], 4); } for (const p of S.pieces) if (p.fire > 0) { p.fire = 0; FX.smoke(p.x, 1.4, p.z, 1); FX.smoke(p.x, 1.6, p.z, 1.2); } S.air = 1; if (S.rule === 'plate') for (const o of crew) o.plates = 3; S.dark = 0;
      const me = S; setTimeout(() => { if (S === me && S.ph === 'open') { critter('reed'); critter('reed'); } }, 3500);
    }
    if (c.key === 'mort') { S.still = 6; S.t = Math.max(1, S.t - 6); say(c, any(SAY.mort), 1.8); Sound.fx('dark'); float(0, 3.2, 0, 'ONE BORROWED MINUTE', '#d8c8ff'); }
    if (c.key !== 'zeke' && c.key !== 'june') FX.wave(c.x, c.z, c.hero.color, c.key === 'trish' ? 13 : 6);
    c.cd = c.hero.cd;
  }

  // ---------- bots: competent, not clever ----------
  function bot(c, dt) {
    const I = c.inp; I.mx = I.mz = 0; I.use = I.move = false; c.press = false; c.think -= dt; if (c.stun > 0) { c.job = null; return; } if (S.teach && S.teach.i <= TI.place && S.ph === 'build' && !c.plan) { c.job = null; return; }
    const mine = r => !crew.some(o => o.key !== c.key && ((o.job && o.job.ref === r) || (isHuman(o) && o.tgt && o.tgt.ref === r && (o.work > 0 || (o.idle || 0) < 2.5))));
    const people = crew.filter(o => o.key !== c.key && isHuman(o) && o.stun <= 0 && (o.idle || 0) < 3.5);
    if (c.job && !stillOn(c, c.job)) { c.job = null; c.think = R(.1, .3) / skill(c); }
    if (!c.job && c.think <= 0) {
      c.think = R(.25, .55) / skill(c) * (S.ph === 'build' && people.length ? 2.6 : 1); const L = targets(c), empt = S.slots.filter(s => !s.piece), haul = crew.reduce((n, o) => n + o.carry.length + (o !== c && o.job && o.job.type === 'grab' ? 1 : 0), 0); let best = null, bs = -1e9;
      const needStn = empt.some(s => s.type === 'stn');
      for (const t of L) {
        if (!mine(t.ref) && t.type !== 'stow') continue; if (S.teach && !c.plan && ((t.type === 'serve' && hush('serve')) || (t.type === 'tape' && hush('tape') && S.teach.wreck === t.ref) || (t.type === 'pump' && hush('pump')))) continue; let v = -D(t, c) * 5 + R(-9, 9); const r = t.ref;
        if (S.ph !== 'collapse' && t.type !== 'place') for (const o of people) if (D(t, o) < 4.2 && !(o.work > 0)) v -= (o.carry.length ? 14 : 46) * (S.ph === 'build' ? .7 : 1);
        if (t.type === 'place') v += 90 + (r.type === 'stn' ? (c.carry[c.carry.length - 1].fix ? 45 : (S.ph === 'open' ? 5 : -35)) : (c.carry[c.carry.length - 1].fix ? -10 : 25));
        else if (t.type === 'feed') v += 100; else if (t.type === 'grab') { if (S.ph === 'collapse') v += 60; else { if (empt.length + (S.boss && S.boss.st !== 'go' ? 1 : 0) <= haul) continue; v += (S.ph === 'build' ? 60 : 88) + (r.fix === needStn ? 22 : 0) + r.hp * .1; } }
        else if (t.type === 'stomp') v += 125; else if (t.type === 'shoo') v += 85; else if (t.type === 'gen') v += 110;
        else if (t.type === 'serve') v += 66 + (1 - r.pat / r.patMax) * 45 + (r.guest === 'sum' || r.guest === 'glenn' ? 25 : 0);
        else if (t.type === 'tape') { if (r.hp > 26 + 26 * skill(c)) continue; v += 38 + (60 - r.hp) * 1.3; }
        else if (t.type === 'pump') { if (S.air > .22 + .3 * skill(c)) continue; v += 88; } else if (t.type === 'plate') { if ((c.plates || 0) > 1 + skill(c) || !S.slots.some(s => s.q && s.q.length)) continue; v += 62; }
        else if (t.type === 'haul') { const s = r.tubAt; if (!s || !s.q.length) continue; v += 48 + s.q.length * 14; } else if (t.type === 'dog') { if (!S.slots.some(s => s.q && s.q.length > 1)) continue; v += 58; } else if (t.type === 'setdog') v += 60 + r.q.length * 30; else if (t.type === 'hush') v += 84;
        else if (t.type === 'mop') v += 34; else if (t.type === 'phone') v += 62; else if (t.type === 'mark') { if (skill(c) < .9 || Math.random() < .7) continue; v += 12; }
        else if (t.type === 'open') { if (crew.some(isHuman) || empt.length) continue; v += 20; } else continue;
        { const h = !c.plan && (S.pings || []).find(p => p.k === 'help' && Math.hypot(p.by.x - t.x, p.by.z - t.z) < 4.5); if (h) v += 45; } if (v > bs) { bs = v; best = t; }
      }
      if (S.ph === 'collapse' && c.carry.length) { const cap = c.key === 'gary' ? 3 : 1; if (c.carry.length >= cap || !best || D(best, c) > 5 || S.t < 5) best = { type: 'haul', ref: c, x: TARP.x + 1.1, z: clamp(c.z, 1.7, 3.5), reach: .4, time: 0 }; }
      else if (c.carry.length && !best) best = { type: 'haul', ref: c, x: TARP.x + 1.0, z: 2.6, reach: .4, time: 0 };
      if (S.ph === 'open' && !c.carry.length) {
        for (const b of S.bills) { if (!mine(b) || ((hush('cash') || hush('serve')) && !c.plan)) continue; const v = 34 + b.v * .5 - D(b, c) * 5; if (v > bs) { bs = v; best = { type: 'bill', ref: b, x: b.x, z: b.z, reach: .3, time: 0 }; } }
        const v = c.cash * (c.key === 'cache' ? .5 : .95) - D(TILL, c) * 2.5 + (S.t < 14 && c.key !== 'cache' ? c.cash * 1.2 : 0); if (c.cash > 25 && v > bs) { bs = v; best = { type: 'bank', ref: c, x: TILL.x - .2, z: TILL.z + .2, reach: .4, time: 0 }; }
      }
      c.job = best;
      if (S.ph === 'open' && c.cd <= 0) {
        const ps = S.pieces.filter(p => p.state === 'slot');
        if (c.key === 'zeke' && ps.some(p => p.hp < 26)) special(c);
        if (c.key === 'gary' && ps.filter(p => p.hp < 42 && D(p, c) < 4.6).length > 1) special(c);
        if (c.key === 'cache' && standing() > 6 && ps.every(p => p.hp > 35) && S.cust.length > 5 && Math.random() < .08) special(c);
        if (c.key === 'volt' && S.cust.length < 4 && S.t > 22 && standing() > 5) special(c);
        if (c.key === 'trish' && (S.crit.length > 1 || S.cust.some(q => ['thief', 'mad'].includes(q.st)) || S.cust.filter(q => q.st === 'queue' && q.pat < q.patMax * .25).length > 1)) special(c);
        if (c.key === 'kael' && (S.pud.length > 2 || ps.filter(p => p.fire > 0).length > 1 || (S.rule === 'air' && S.air < .12))) special(c);
        if (c.key === 'mort' && S.t > 15 && ps.filter(p => p.hp < 28).length > 1) special(c);
        if (c.key === 'june' && (S.cust.some(q => ['eat', 'thief', 'mad'].includes(q.st) && D(q, c) < 2.8) || (S.brick.panic > 0 && D(S.brick, c) < 2.8))) special(c);
      }
    }
    const j = c.job; if (c.ride && !c.plan && !(c.key === 'cache' && c.ride.pot < 55)) { cashOut(c); c.job = null; return; } if (!j) return;
    let tx = j.ref && j.ref.x != null && j.type !== 'place' && j.type !== 'haul' && j.type !== 'bank' && j.type !== 'serve' && !(j.type === 'haul' || j.type === 'setdog') ? j.ref.x : j.x, tz = j.type === 'grab' || j.type === 'bill' || j.type === 'shoo' ? j.ref.z : j.z;
    if (j.type === 'serve' || j.type === 'setdog' || (j.type === 'haul' && j.ref !== c) || ((j.type === 'tape' || j.type === 'stomp' || j.type === 'place') && Math.abs(j.z + 1.6) < .4 && Math.abs(j.x) < 5)) { tx = j.x - 1.32; tz = -1.1; }
    const d = Math.hypot(tx - c.x, tz - c.z);
    if (c.plan) { if (Math.hypot(j.x - c.x, j.z - c.z) >= j.reach * .82 && d >= .3) go(c, tx, tz); return; }
    if (Math.hypot(j.x - c.x, j.z - c.z) < j.reach * .82 || d < .3) { if (j.type === 'haul' && j.ref === c) { dropAll(c); c.job = null; } else if (j.type === 'bill' || j.type === 'bank') { if (d < .35) c.job = null; else go(c, tx, tz); } else { c.press = !c.pressed || j.time > 0; I.use = true; c.tgt = j; act(c, j, true, true, dt); if (j.time === 0) c.job = null; c.stuck = 0; } }
    else { go(c, tx, tz); c.stuck = (c.stuck || 0) + dt; if (c.stuck > 6) { c.job = null; c.stuck = 0; } }
  }
  function stillOn(c, j) {
    const r = j.ref;
    switch (j.type) {
      case 'feed': return S.boss === r && r.st !== 'go' && c.carry.length > 0; case 'grab': return loose(r); case 'place': return !r.piece && c.carry.length > 0; case 'stomp': return r.state === 'slot' && r.fire > 0; case 'tape': return r.state === 'slot' && !r.fire && r.hp < 99;
      case 'serve': return r.stn && r.st === 'queue' && r.stn.q[0] === r && !r.stn.busy && (S.rule !== 'plate' || c.plates > 0) && (S.rule !== 'pair' || (r.stn.q[1] && !S.obj)) && S.beef.on !== r.stn;
      case 'haul': return j.ref === c ? c.carry.length > 0 : r.st === 'soak'; case 'pump': return S.rule === 'air' && S.air < .9; case 'plate': return S.rule === 'plate' && (c.plates || 0) < 3; case 'dog': return S.rule === 'beef' && !r.by && !r.on; case 'setdog': return c.dog && r.piece; case 'hush': return S.obj === r; case 'shoo': return !r.leave && !r.gone; case 'mop': return !r.gone; case 'phone': return S.phone === r && r.st === 'ring'; case 'gen': return S.dark > 0;
      case 'mark': return S.mark === r; case 'open': return S.ph === 'build'; case 'bill': return !r.gone; case 'bank': return c.cash > 0;    } return false;
  }
  function go(c, x, z) { // walk around the side walls, through the gap at the front
    for (const s of [-1, 1]) { const e = s * SIDE, a = c.x * s > SIDE, b = x * s > SIDE; if (a !== b) { if (c.z < GAP + .15 && Math.abs(c.x - e) < 3.4) { x = e + (a ? s * .75 : -s * .75); z = GAP + .6; } else if (z < GAP + .3) { x = b ? e + s * .8 : e - s * .8; z = GAP + .55; } break; } }
    const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz) || 1; c.inp.mx = dx / d; c.inp.mz = dz / d;
  }

  function updCrew(c, dt) {
    c.cd = Math.max(0, c.cd - dt); c.work = Math.max(0, (c.work || 0) - dt); c.brace = Math.max(0, (c.brace || 0) - dt); c.block = Math.max(0, (c.block || 0) - dt); if (c.ride) c.ride.on = false; mitts(c, dt);
    if (c.stun > 0) c.aimT = null; if (c.stun > 0) { c.x += c.vx * dt; c.z += c.vz * dt; { const g = Math.pow(.93, dt * 60); c.vx *= g; c.vz *= g; } }
    else {
      const I = c.inp; if (isHuman(c)) {
        Input.read(c); let best = null, bs = 9e9; for (const t of targets(c)) { const d = Math.hypot(t.x - c.x, t.z - c.z); if (d > t.reach) continue; let v = d - t.pri; if (d > .35) { const f = ((t.x - c.x) * Math.sin(c.face) + (t.z - c.z) * Math.cos(c.face)) / d; v -= f * 1.15; if (f < -.25) v += .7; } if (c.tgt && c.tgt.ref === t.ref && c.tgt.type === t.type) v -= I.use ? 2.2 : .3; if (v < bs) { bs = v; best = t; } }
        c.idle = Math.hypot(I.mx, I.mz) > .1 || I.use ? 0 : (c.idle || 0) + dt; c.tgt = best; const had = c.carry.length; extras(c, best, dt); if (!c.aimT && c.carry.length === had) act(c, best, I.use && !c.was.use, I.use, dt); if (I.move && !c.was.move) special(c); c.was = Object.assign({}, I);
      } else if (brawl()) brawler(c, dt); else bot(c, dt); if (c.held0 > S.tick) { c.inp.mx = c.inp.mz = 0; c.vx = c.vz = 0; }
      if (c.ride && !c.ride.on) cashOut(c);
      let sp = c.hero.speed * (c.boostT > S.tick ? 1.35 : 1) * (has('coffee') ? 1.12 : 1) * (S.boost > 0 ? 1.45 : 1) * (c.zip > 0 ? 1.22 : 1) * (isHuman(c) ? 1.06 : .62 + .4 * skill(c)); if (c.carry.length && c.key !== 'gary') sp *= c.carry[0].fix ? (isHuman(c) ? .82 : .62) : (isHuman(c) ? .95 : .8);
      if (c.work > 0 && isHuman(c)) sp *= .25; if (c.aimT) sp *= .45;
      const k = 1 - Math.pow(.00002, dt); c.vx = lerp(c.vx, I.mx * sp, k); c.vz = lerp(c.vz, I.mz * sp, k); c.x += c.vx * dt; c.z += c.vz * dt;
      if (Math.hypot(I.mx, I.mz) > .15 && !c.aimT) turn(c, Math.atan2(I.mx, I.mz), dt, 14);
      if (!has('clogs')) for (const q of S.pud) if (!q.gone && Math.hypot(q.x - c.x, q.z - c.z) < .62 && Math.hypot(c.vx, c.vz) > 2.6 && !(c.tgt && c.tgt.ref === q && c.work > 0)) { Sound.fx('slip'); booth('slip'); still('slip', c, 5, .34); bonk(c, c.vx * 1.4, c.vz * 1.4, 1); q.gone = 1; break; }
    }
    // solid things
    for (const s of S.slots) if (s.type === 'stn' && s.piece) push(c, s.x, s.z, 1.12);
    if (S.brick && !(S.brick.away > 0) && S.brick.stun <= 0) push(c, S.brick.x, S.brick.z, .86, c.work > 0 ? .06 : 1); push(c, TILL.x, TILL.z - .9, .95); if (S.prop) push(c, S.prop.x, S.prop.z - .5, .95);
    for (const o of crew) if (o !== c) push(c, o.x, o.z, .55, c.work > 0 && isHuman(c) ? .08 : .5);
    for (const s of [-1, 1]) if (c.z < GAP && Math.abs(c.x - s * SIDE) < .5) { const w = S.slots.find(q => q.type === 'wall' && Math.abs(q.x - s * SIDE) < .1 && Math.abs(q.z - c.z) < 1.3); if (w && w.piece) c.x = c.x > s * SIDE ? s * SIDE + .5 : s * SIDE - .5; }
    c.x = clamp(c.x, -10, 10); c.z = clamp(c.z, -3.15, 5.2);
    for (const b of S.bills) if (!b.gone && b.y < .4 && c.stun <= 0 && Math.hypot(b.x - c.x, b.z - c.z) < .95) { b.gone = 1; c.cash += b.v; Sound.fx('cash'); if (isHuman(c)) Input.buzz(c.src, .02, 40, .35); float(c.x, 2.3, c.z, '+$' + b.v, '#8affa0'); }
    if (c.cash > 0 && S.ph === 'open' && Math.hypot(TILL.x - c.x, TILL.z - c.z) < 1.35) { S.till += c.cash; float(TILL.x, 2.1, TILL.z, 'TILL +$' + c.cash, '#ffe45c'); tally(c, 'banked', c.cash); c.cash = 0; Sound.fx('till'); S.tillPop = 1; }
  }
  function push(c, x, z, r, k = 1) { const dx = c.x - x, dz = c.z - z, d = Math.hypot(dx, dz); if (d < r && d > .001) { const m = (r - d) * k; c.x += dx / d * m + (-dz / d) * m * .5; c.z += dz / d * m + (dx / d) * m * .5; } }

  // ---------- puppetry: limbs move on twelves, like somebody nudged them ----------
  const TOOL = { tape: 'tape', mop: 'mop', shoo: 'broom', stomp: 'foam' };
  function hands(a) { const n = a.work > 0 && a.tgt ? TOOL[a.tgt.type] : null; if (a.toolN === n) return; a.toolN = n; a.tools = a.pup.tools = a.pup.tools || {}; for (const k in a.tools) a.tools[k].visible = k === n; if (n && !a.tools[n]) { const t = a.tools[n] = FX.tool(n); t.position.set(0, -.48, 0); if (n !== 'tape') t.rotation.x = 1.35; a.pup.arms[1].add(t); } }
  function posePup(a, dt) {
    if (a.key) hands(a);
    a.stun = Math.max(0, a.stun - dt); a.talk = Math.max(0, a.talk - dt); if (a.bub) { a.bub.t -= dt; if (a.bub.t <= 0) a.bub = null; }
    const p = a.pup, sp = Math.hypot(a.vx, a.vz); a.walk += Math.min(sp, 7) * dt * 2.7;
    p.root.position.set(a.x, a.y, a.z); p.root.rotation.y = a.face; if (p.ao) p.ao.visible = Math.abs(a.y) < .3;
    if (a.fr === S.fr) return; a.fr = S.fr; const t = S.pose + a.seed, w = Math.sin(a.walk), go = clamp(sp / 3, 0, 1);
    const B = p.body, [la, ra] = p.arms, [ll, rl] = p.legs; B.rotation.set(0, 0, 0); B.position.set(0, 0, 0);
    if (a.stun > 0 || a.tum) {
      if (p.lids) p.lids.rotation.x = 1.45; const k = a.tum ? 1 : clamp((a.stunMax - a.stun) * 6, 0, 1) * clamp(a.stun * 4, 0, 1); B.rotation.x = a.tum ? a.tum : -1.45 * k; B.rotation.z = (a.spin || 1) * .5 * k; B.position.y = .28 * k + (a.tum ? 0 : Math.abs(Math.sin(a.stun * 9)) * .12);
      for (const [i, l] of [la, ra, ll, rl].entries()) l.rotation.set(Math.sin(t * 13 + i * 2) * 1.3, 0, (i % 2 ? 1 : -1) * (1.1 + Math.sin(t * 11 + i) * .7)); p.head.rotation.x = -.5; return;
    }
    B.position.y = Math.abs(w) * .1 * go; B.rotation.z = w * .09 * go; B.rotation.x = go * .1; ll.rotation.set(w * .95 * go, 0, 0); rl.rotation.set(-w * .95 * go, 0, 0);
    la.rotation.set(-w * .9 * go, 0, -.28 - go * .25 - Math.abs(Math.sin(t * 2)) * .05); ra.rotation.set(w * .9 * go, 0, .28 + go * .25 + Math.abs(Math.sin(t * 2)) * .05);
    if (a.throwT > 0) { a.throwT -= dt * 5; la.rotation.set(-1.9, 0, .1); ra.rotation.set(-1.9, 0, -.1); B.rotation.x = .3; }
    else if (a.slap > 0) { ra.rotation.set(-2.15, 0, .12); B.rotation.x = .16; }
    else if (a.five > 0 || a.wave > 0) { ra.rotation.set(-2.7, 0, .62 + Math.sin(t * 9) * .12); B.position.y += .05; }
    else if (a.dog) { la.rotation.set(-2.85, 0, -.5); ra.rotation.set(-2.85, 0, .5); }
    else if (a.carry && a.carry.length) { la.rotation.set(-1.32, 0, .1); ra.rotation.set(-1.32, 0, -.1); B.rotation.x = -.1; }
    else if (a.plates > 0) { la.rotation.set(-1.15, 0, .2); ra.rotation.set(-1.15, 0, -.2); }
    else if (a.st === 'soak') { la.rotation.set(-.3, 0, -1.5); ra.rotation.set(-.3, 0, 1.5); B.rotation.x = -.15; }
    else if (a.phone) { ra.rotation.set(-2.3, 0, .42); B.rotation.z = .1; }
    else if (a.work > 0) { la.rotation.set(-1.15 + Math.sin(t * 22) * .5, 0, .16); ra.rotation.set(-1.15 - Math.sin(t * 22) * .5, 0, -.16); B.rotation.x = .18; }
    else if (a.brace > 0) { la.rotation.set(-2.9, 0, -.62); ra.rotation.set(-2.9, 0, .62); }
    else if (a.point > 0) ra.rotation.set(-1.55, 0, .1);
    else if (a.panic > 0 || a.st === 'panic') { la.rotation.set(-2.7 + Math.sin(t * 20) * .4, 0, -.4); ra.rotation.set(-2.7 - Math.sin(t * 20) * .4, 0, .4); }
    else if (a.st === 'queue' && a.pat < a.patMax * .4) { B.position.x = Math.sin(t * 16) * .03; la.rotation.set(-.5, 0, .9); ra.rotation.set(-.5, 0, -.9); }
    a.fun = Math.max(0, (a.fun || 0) - dt * 5);
    if (a.fun > 0) { const r = S.rule, k = Math.abs(Math.sin(t * 7)); if (r === 'air' || !r) { B.position.y = k * .75; B.scale.y = .86 + k * .2; la.rotation.set(-2.6, 0, -.6); ra.rotation.set(-2.6, 0, .6); ll.rotation.x = -k * .8; rl.rotation.x = k * .6; } else if (r === 'plate') { p.head.rotation.x = -Math.abs(Math.sin(t * 13)) * .6; la.rotation.set(-1.9, 0, .3); ra.rotation.set(-1.9 + k * .5, 0, -.3); } else if (r === 'ride') { la.rotation.set(-2.2 - k * .7, 0, -.3); ra.rotation.set(-2.2 - k * .7, 0, .3); B.position.y = k * .1; } else if (r === 'pair') { B.rotation.z = Math.sin(t * 5) * .1; la.rotation.set(-1.1, 0, .5); ra.rotation.set(-1.1, 0, -.5); } else { B.rotation.x = .3; la.rotation.set(-1.4 + k * .3, 0, 0); ra.rotation.set(-1.4 - k * .3, 0, 0); } } else if (B.scale.y !== 1) B.scale.y = 1;
    if (a.happy && a.st === 'out' && !(a.hop > 0)) { B.position.y = Math.abs(Math.sin(a.walk * .9)) * .22; if (!a.hold) { la.rotation.set(-2.5, 0, -.5 + w * .3); ra.rotation.set(-2.5, 0, .5 + w * .3); } } if (a.hold) { la.rotation.set(-1.25, 0, .32); ra.rotation.set(-1.25, 0, -.32); } if (a.hop > 0) { la.rotation.set(-2.8, 0, -.8); ra.rotation.set(-2.8, 0, .8); ll.rotation.x = -.7; rl.rotation.x = .5; }
    if (S.ph === 'scene' && a.talk > 0) { const m = Math.sin(t * 5.3); la.rotation.set(-.9 + m * .5, 0, -.35); ra.rotation.set(-.7 - Math.sin(t * 4.1) * .45, 0, .35); B.rotation.z = m * .05; B.position.y = Math.abs(Math.sin(t * 6)) * .035; }
    if (a.dance) { B.position.y = Math.abs(Math.sin(t * 5)) * .14; B.rotation.z = Math.sin(t * 5) * .12; la.rotation.z = -1.4 + Math.sin(t * 10) * .6; ra.rotation.z = 1.4 - Math.sin(t * 10) * .6; }
    if (p.lids) { const bl = Math.sin(t * .83 + a.seed * 5) > .975; p.lids.rotation.x = bl ? 1.45 : a.expr === 'wide' ? -1.15 : a.expr === 'mad' ? -.13 : a.panic > 0 || a.st === 'panic' ? -1.1 : a.st === 'queue' && a.pat < a.patMax * .4 ? .15 : p.look.lid; }
    if (p.pupils && !p.pupils.userData.bot) { const g = a.eyes ? a.eyes : a.tgt && a.tgt.x != null ? a.tgt : a.st === 'queue' ? { x: a.x, z: a.z - 2 } : null, k = g ? clamp(Math.sin(Math.atan2(g.x - a.x, g.z - a.z) - a.face), -1, 1) : Math.sin(t * .7 + a.seed) * .7; p.pupils.position.x = p.px.x + k * .045; p.pupils.position.y = p.px.y + (a.carry && a.carry.length ? -.03 : Math.sin(t * .5 + a.seed * 2) * .015); }
    else if (p.pupils) p.pupils.scale.y = Math.sin(t * .83 + a.seed * 5) > .97 ? .12 : a.talk > 0 ? .8 + Math.sin(t * 20) * .3 : 1;
    if (p.hatM) { const u = p.hatM.userData; if (u.spin) u.spin.rotation.y = S.time * (1.5 + sp * 3.2); if (u.alive) { u.alive.rotation.x = Math.sin(t * 3) * .06; u.alive.rotation.y = Math.sin(t * .6) * .5; } p.hatM.rotation.z = Math.sin(a.walk) * .05 * go; }
    p.head.rotation.x = a.talk > 0 ? -Math.abs(Math.sin(t * 15)) * .5 : -.03; p.head.rotation.z = Math.sin(t * 1.3) * .04;
  }

  // ---------- one tick ----------
  function update(real) {
    let dt = real; S.time = (S.time || 0) + real; S.tick = (S.tick || 0) + real; S.fr = Math.floor(S.time * 12); S.pose = S.fr / 12;
    if (S.boothT > 0) S.boothT -= real;
    if (S.ph === 'title' || S.ph === 'select') { for (const c of crew) { c.vx = c.vz = 0; posePup(c, dt); } if (S.brick) posePup(S.brick, dt); if (S.pieces) for (const p of S.pieces) posePiece(p, dt); poseBeef(dt); return; }
    if (S.ph === 'collapse' || S.ph === 'holds') {
      S.hush += real; S.groan = clamp(S.hush, 0, 1);
      if (S.hush < 1.7) dt = real * .16;
      else if (!S.boom) {
        S.boom = 1; for (const c of crew) if (c.src != null) Input.buzz(c.src, 1, 700); if (S.ph === 'collapse') still('fall', { x: 0, z: -1.6 }, 5.6, 2.1, { h: 1.5, d: 8.6, a: Math.random() < .5 ? .4 : -.4 }); else still('held', { x: 0, z: -1 }, 12, 3.2, { h: 1.9, d: 10.5, a: 0 });
        if (S.ph === 'collapse') { Sound.fx('snap'); if (S.i === 6) Sound.fx('honest'); Sound.song('salvage'); booth('collapse', true); UI.banner(S.i === 6 ? 'ONE LONG, HONEST NOISE' : 'SAVE THE GOOD STUFF', S.i === 6 ? '' : 'Drag it to the blue tarp'); let k = .05; for (const p of S.pieces.filter(p => p.state === 'slot').sort(() => Math.random() - .5)) { p.fallAt = k; k += R(.12, .5); } }
      }
      if (S.ph === 'holds') {
        if (S.hush > 1.7 && !S.one) { S.one = 1; const p = S.pieces.find(p => p.state === 'slot' && p.slot.type === 'wall'); Sound.fx('snap'); if (p) p.jolt = 1; } if (S.hush > 1.7) S.groan = Math.max(0, 1 - (S.hush - 1.7) * .8);
        if (S.hush > 4 && !S.won) { S.won = 'win'; Sound.fx('win'); Sound.song('title'); UI.banner('IT HELD', 'Nobody touch anything'); puff(0, 3, 1, 60, ['#ffe45c', '#ff5fa0', '#38c8f0', '#6fdc5a'], 6); for (const c of [...crew, S.brick]) c.dance = 1; say(S.brick, 'Bro. ...Bro.', 4); }
        if (S.hush > 8.5) { S.ph = 'x'; afterFall(); return; }
      }
    }
    if (S.teach && ['build', 'open', 'collapse'].includes(S.ph) && (S.ph !== 'collapse' || S.boom)) teach(dt); if (S.ph === 'build' && S.teach && S.teach.i <= TI.place) dt = Math.min(dt, real), S.t += dt;
    if (S.ph === 'build') { if (!S.full && S.t > 7 && S.slots.every(s => s.piece)) { S.full = 1; S.t = 7; UI.note('That is everything. Doors in seven.'); } S.t -= dt; if (S.t <= 0) openUp(false); }
    if (S.ph === 'fight') { fightTick(dt); if (S.ph !== 'fight') return; }
    if (S.ph === 'open') {
      S.live = Math.max(0, (S.live || 0) - dt); S.still = Math.max(0, (S.still || 0) - dt); const cold = S.still > 0; if (!cold) S.t -= dt; const pr = 1 - S.t / S.dur; S.freeze = Math.max(0, S.freeze - dt); S.dark = Math.max(0, S.dark - dt); S.boost = Math.max(0, S.boost - dt);
      if (S.rule === 'air' && !cold) { S.air = Math.max(0, S.air - dt * .034); if (S.air < .3 && !S.airWarn) { S.airWarn = 1; UI.note('Low air. Somebody pump.'); } if (S.air > .6) S.airWarn = 0; }
      if (S.prop) S.prop.m.scale.lerp(ONE, Math.min(1, dt * 8));
      if (S.twist && !cold) twistTick(dt); S.ruleT = (S.ruleT || 0) + dt; if (S.biz.rule === 'all' && S.gigs.length && S.ruleT > S.dur / 6) setRule(S.gigs.pop(), true);
      const ramp = (S.rule === 'air' && S.air <= .02 ? 2.2 : 1) * (1 + pr * 1.0) * (1 + S.i * TUNE.grow) * (S.boost > 0 ? 1.5 : 1);
      if (!cold) {
      S.nextC -= dt * (S.boost > 0 ? 1.8 : 1); if (S.nextC <= 0 && S.t > 6) { if (S.cust.length < 13) customer(); S.nextC = S.surge > 0 ? .7 : S.biz.crowd * .74 / (1 + .13 * (heads() - 1)) * (S.twist === 'rush' ? .62 : 1) * R(.7, 1.25) * (1.1 - pr * .3); if (S.surge > 0) S.surge--; }
      S.nextInc -= dt * ramp; if (S.nextInc <= 0) { if (S.rule === 'pair' && Math.random() < .28) objector(); else incident(); S.nextInc = S.biz.gap * TUNE.gap * S.mood.gap * R(.75, 1.25) / (1 + .06 * (heads() - 1)); }
      if (!calm()) S.nextG -= dt; if (S.nextG <= 0 && S.t > 12) { S.nextG = R(19, 27); S.gl = (S.gl || []).length ? S.gl : Object.keys(GUESTS).filter(k => !crew.some(c => c.key === k)).sort(() => Math.random() - .5); customer(S.gl.pop()); }
      }
      if (S.freeze <= 0 && !cold) for (const p of S.pieces) if (p.state === 'slot') { hurt(p, dt * TUNE.wear * S.mood.wear * ramp); if (p.fire > 0) { p.fire = S.twist === 'rain' ? Math.max(0, p.fire - dt * .05) : Math.min(1, p.fire + dt * .2); hurt(p, dt * 8.5 * p.fire); if (p.fire > .75 && !p.shot) { p.shot = 1; still('fire', p, 5, .1, { d: 6.4, h: 1.4 }); } if (p.fire > .8 && Math.random() < dt * .16) { const o = S.pieces.filter(q => q.state === 'slot' && !q.fire && q.K.burn && D(p, q) < 3.1)[0]; if (o) { o.fire = .2; Sound.fx('fire'); } } } }
      if (S.biz.rule === 'all' && !S.bossed && S.t < 46) { S.bossed = 1; bossIn(); } if (!cold) updBoss(dt);
      if (S.t < 10 && !S.lastCall) { S.lastCall = 1; const rich = crew.filter(c => isHuman(c) && c.cash > 0); if (rich.length) UI.note(S.till >= S.due ? 'Rent is covered. Whatever is on you, you keep.' : 'Short on rent. Bank it, or buy a hat.'); booth('last', true); say(S.brick, 'Bro! Get the money in the till, bro!', 3); }
      if (S.t <= 0) closing(false); else if (standing() < 3 && S.dur - S.t > 8) { UI.note('There is no building left to be open in.'); closing(true); }
    }
    if (S.ph === 'collapse') { S.t -= real; if (S.boom) for (const p of S.pieces) if (p.state === 'slot' && (p.fallAt -= dt) <= 0) topple(p, Math.random() < .8 ? 1 : -.6); if (S.t <= 0) { S.ph = 'x'; afterFall(); return; } }
    if (S.ph === 'scene') { sceneTick(dt); if (S.ph !== 'scene') return; }
    else if (S.ph === 'pitch' || S.ph === 'bill' || S.ph === 'x') { for (const c of crew) { c.vx = c.vz = 0; posePup(c, dt); } posePup(S.brick, dt); }
    else {
      if (S.pings) S.pings = S.pings.filter(p => (p.t -= dt) > 0);
      for (const c of crew) { updCrew(c, dt); if (S.ph === 'x' || S.ph === 'bill') return; posePup(c, dt); c.pup.body.visible = !(brawl() && c.safe > S.tick && !(c.stun > 0) && !(c.brace > 0) && S.fr % 4 === 0); }
      const live = !(S.still > 0 && S.ph === 'open'); if (live) updBrick(S.brick, dt); if (live) if (!(S.brick.away > 0) || S.brick.y > -4) posePup(S.brick, dt); S.brick.pup.root.visible = !(S.brick.away > 0 && S.brick.y <= -4);
      if (live) for (const c of S.cust) { updCust(c, dt); if (!c.dead) posePup(c, dt); } S.cust = S.cust.filter(c => !c.dead);
      if (live) for (const c of S.crit) updCrit(c, dt); S.crit = S.crit.filter(c => !c.gone); if (live) updPhone(dt);
      if (S.mark) { S.mark.t -= dt; { const m = S.mark.m.children[S.mark.m.children.length - 1]; m.rotation.y = Math.sin(S.time * 1.8) * .7; m.position.y = 1.5 + Math.sin(S.time * 4) * .12; } if (S.mark.t <= 0) { world.remove(S.mark.m); S.mark = null; } }
      for (const q of S.pud) { q.s = Math.min(1, q.s + dt * 2); q.m.scale.setScalar(q.s); if (q.gone) world.remove(q.m); } S.pud = S.pud.filter(q => !q.gone);
      for (const b of S.bills) { b.vy -= 12 * dt; b.y = Math.max(0, b.y + b.vy * dt); b.m.position.set(b.x, b.y, b.z); if (b.gone) world.remove(b.m); } S.bills = S.bills.filter(b => !b.gone);
    }
    for (const p of S.pieces) posePiece(p, dt); poseBeef(dt);
    for (const s of S.slots) s.mark.visible = !s.piece;
    const miss = 8 - standing(), sag = S.ph === 'collapse' && S.boom ? 1 : miss / 14; S.sag = lerp(S.sag || 0, sag, Math.min(1, dt * 3)); S.marquee.rotation.z = -S.sag * .34 + Math.sin(S.pose * 3) * .012 + (S.groan || 0) * Math.sin(S.pose * 30) * .012; S.marquee.position.y = 3.5 - (S.ph === 'collapse' ? S.sag * 1.9 : S.sag * .4);
    S.tillPop = Math.max(0, (S.tillPop || 0) - dt * 3); S.tillM.scale.set(1 + S.tillPop * .12, 1 - S.tillPop * .1, 1 + S.tillPop * .12);
    for (const f of S.floats) { f.t -= real; f.y += real * .9; } S.floats = S.floats.filter(f => f.t > 0); S.shake = Math.max(0, S.shake - real * 2.2);
    UI.tick();
  }
  function poseBeef(dt) {
    const b = S.beef; if (!b) return; b.vx = b.vz = 0; b.rest = Math.max(0, (b.rest || 0) - dt);
    if (b.by) { const c = b.by; b.x = c.x; b.z = c.z; b.face = c.face + 1.57; b.pup.root.position.set(c.x, 2.15 + Math.abs(Math.sin(c.walk)) * .08, c.z); b.pup.root.rotation.y = b.face; return; }
    if (b.on && S.ph === 'open') {
      const s = b.on; b.gigT -= dt; b.x = s.x + .95; b.z = s.z + 1.35; b.face = -.5; b.petT -= dt; const q = s.q[0], pet = q && q.at;
      if (pet && b.petT <= 0) { b.petT = 1.5; served(q, b.worker); } if (b.gigT <= 0) { b.on = null; b.rest = 5; say(b, any(SAY.bored), 1.6); Sound.fx('woof'); }
      b.pup.root.position.set(b.x, pet ? Math.abs(Math.sin(S.pose * 8)) * .14 : 0, b.z); b.pup.root.rotation.y = b.face; b.pup.head.rotation.set(0, 0, pet ? Math.sin(S.pose * 8) * .25 : 0); if (b.bub) { b.bub.t -= dt; if (b.bub.t <= 0) b.bub = null; } return;
    } if (b.bub) { b.bub.t -= dt; if (b.bub.t <= 0) b.bub = null; }
    if (S.ph === 'open') { b.t -= dt; const w = S.pieces.filter(p => p.state === 'slot').sort((p, q) => p.hp - q.hp)[0]; if (w && w.hp < 60) { const a = w.ry; if (walkTo(b, w.x + Math.sin(a) * 1.5 + .7, Math.min(w.z + Math.cos(a) * 1.6, 5), 3.6, dt)) { turn(b, a + Math.PI, dt); if (b.t <= 0) { b.t = 9; b.bub = { text: any(SAY.beef), t: 2.6 }; Sound.fx('woof'); } } } }
    b.walk += Math.hypot(b.vx, b.vz) * dt * 3; b.pup.root.position.set(b.x, Math.abs(Math.sin(b.walk)) * .12, b.z); b.pup.root.rotation.y = b.face; b.pup.head.rotation.x = b.bub ? -Math.abs(Math.sin(S.pose * 13)) * .3 : 0;
  }

  // ---------- picture ----------
  // Every human gets a camera behind their puppet. Story moments get one camera of their own.
  let vw = 1, vh = 1, dpr = 1, drag = 1; const v3 = new T.Vector3(), M4 = new T.Matrix4(), reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const LOOKS_Q = [{ n: 'Fast', px: 1.4, dpr: 1, fur: 0, fancy: false, sh: 1024, ms: 0 }, { n: 'Nice', px: 2.3, dpr: 1.25, fur: 3, fancy: true, sh: 1536, ms: 4 }, { n: 'Full fuzz', px: 4, dpr: 1.75, fur: 6, fancy: true, sh: 2048, ms: 4 }];
  let q = matchMedia('(pointer:coarse)').matches ? 1 : 2; try { const s = localStorage.getItem('halfupfront.look'); if (s != null && LOOKS_Q[+s]) q = +s; } catch (e) { }
  function quality(n, save) { if (n == null) return q; q = n; drag = 1; if (save) try { localStorage.setItem('halfupfront.look', n); } catch (e) { } const L = LOOKS_Q[q]; sun.shadow.mapSize.set(L.sh, L.sh); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } Post.samples = L.ms; size(); return q; }
  function size() { vw = innerWidth; vh = innerHeight; const L = LOOKS_Q[q]; dpr = Math.min(devicePixelRatio || 1, L.dpr, Math.sqrt(L.px * 1e6 / (vw * vh || 1))) * drag; /* a big TV does not get a bigger bill */ gl.setPixelRatio(dpr); gl.setSize(vw, vh, false); Post.size(Math.floor(vw * dpr), Math.floor(vh * dpr), L.fancy); const o = Math.min(devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(3.2e6 / (vw * vh || 1)))); ov.width = vw * o; ov.height = vh * o; ox.setTransform(o, 0, 0, o, 0, 0); }
  addEventListener('resize', size);
  const wrap = a => { while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; return a; };
  const C1 = new T.Color(), day = { a: '#dcecff', b: '#a08468', s: '#fff0d2' }, dusk = { a: '#e8b0c0', b: '#80506c', s: '#ffa45c' }, night = { a: '#8a80e8', b: '#3a2c68', s: '#9aa8ff' };
  const mix3 = (k, t) => t < .5 ? C1.set(day[k]).lerp(new T.Color(dusk[k]), t * 2) : C1.set(dusk[k]).lerp(new T.Color(night[k]), t * 2 - 1);
  const mkView = c => ({ c, cam: new T.PerspectiveCamera(50, 1, .3, 160), pos: new T.Vector3(), look: new T.Vector3(), fresh: true, x: 0, y: 0, w: 1, h: 1, focus: [6, 11, 42] });
  const lens = mkView(null), roll = document.createElement('canvas'); lens.pose = 0;
  const story = mkView(null), far = mkView(null), chase = {}; let views = [];
  const playing = () => S.ph === 'fight' || S.ph === 'build' || S.ph === 'open' || (S.ph === 'collapse' && S.boom);
  function put(v, x, y, w, h) { v.x = x; v.y = y; v.w = w; v.h = h; v.asp = (vw * w) / (vh * h); }
  function pickViews() {
    if (!playing()) { put(story, 0, 0, 1, 1); return [story]; }
    if (opts.far) { put(far, 0, 0, 1, 1); return [far]; }
    const hs = crew.filter(isHuman).sort((a, b) => UI.seatNo(a.src) - UI.seatNo(b.src)); if (!hs.length) hs.push(crew[1]); /* player one is always on the left */ const vs = hs.map(c => { const v = chase[c.key] = chase[c.key] || mkView(c); if (v.c !== c) { v.c = c; v.fresh = true; } return v; }), wide = vw > vh * 1.15;
    if (vs.length === 1) put(vs[0], 0, 0, 1, 1); else if (vs.length === 2) vs.forEach((v, i) => wide ? put(v, i * .5, 0, .5, 1) : put(v, 0, .5 - i * .5, 1, .5));
    else { if (vs.length === 3) vs.push(far); vs.forEach((v, i) => put(v, (i % 2) * .5, i < 2 ? .5 : 0, .5, .5)); } return vs;
  }
  function aim(v, px, py, pz, lx, ly, lz, fov, k, focus) { if (v.fresh) { k = 1; v.fresh = false; } v.pos.lerp(v3.set(px, py, pz), k); v.look.lerp(v3.set(lx, ly, lz), k); v.fov = v.fov && k < 1 ? lerp(v.fov, fov, k) : fov; v.focus = focus; }
  function turnView(src, dx, dy = 0) { if (opts.photo) { opts.photo.yaw -= dx * .008; opts.photo.up = clamp(opts.photo.up + dy * .015, -.6, 4.2); strike(); return; } const c = crew.find(c => c.src === src); if (c) { c.yaw = wrap((c.yaw || 0) - dx * .0065); c.freeT = 1.6; } }
  function chaseCam(v, dt) {
    const c = v.c, I = c.inp, sp = Math.hypot(c.vx, c.vz); c.yaw = c.yaw || 0; c.freeT = Math.max(0, (c.freeT || 0) - dt);
    if (I.look) { c.yaw = wrap(c.yaw - I.look * (c.aimT ? 1.5 : 2.7) * dt); c.freeT = 1.3; c.snapYaw = null; } if (I.lookY && !c.aimT) c.pitch = clamp((c.pitch || 0) + I.lookY * 1.1 * dt, -.26, .5);
    if (c.aimT) c.freeT = .8; if (c.snapYaw != null) { const d = wrap(c.snapYaw - c.yaw); c.yaw = wrap(c.yaw + d * (1 - Math.pow(.0004, dt))); c.freeT = 1.2; if (Math.abs(d) < .03) c.snapYaw = null; }
    if (!c.freeT && c.stun <= 0) { // drift round behind them; running at the camera never flips it
      if (sp > 1.2 && Math.hypot(I.mx, I.mz) > .2) c.yaw = wrap(c.yaw + Math.sin(wrap(Math.atan2(-c.vx, -c.vz) - c.yaw)) * 1.75 * dt * Math.min(1, sp / 4));
      else if (c.work > 0) c.yaw = wrap(c.yaw + Math.sin(wrap(c.face + Math.PI - c.yaw)) * .55 * dt);
    }
    const s = Math.sin(c.yaw), z = Math.cos(c.yaw), tall = v.asp < .75; let mob = 0; // people between you and the camera: go up and look over their heads
    for (const o of [...S.cust, ...crew, S.brick]) if (o && o !== c && !(o.away > 0) && !(o.stun > 0)) { const X = o.x - c.x, Z = o.z - c.z, al = X * s + Z * z, off = Math.abs(X * z - Z * s); if (al > .5 && al < 6.4) mob += clamp(1.75 - off / (1.05 - al * .06), 0, 1) * (al > 1.5 ? 1 : .6); }
    v.lift = lerp(v.lift || 0, clamp(mob * .62, 0, 1), 1 - Math.pow(mob * .62 > (v.lift || 0) ? .3 : .55, dt)); const lift = v.lift, near = v.near = lerp(v.near == null ? 1 : v.near, [1, .74, 1.4][c.zoom || 0], 1 - Math.pow(.004, dt)), dist = ((tall ? 7.6 : v.asp < 1.2 ? 7.0 : 6.6) + lift * .7) * near, p = clamp((tall ? .52 : .47) + lift * .26 + (c.pitch || 0), .17, 1.15), h = 1.45, load = Math.min(3, c.carry.length) * .16, run = clamp(sp / 6, 0, 1), since = S.tick - (S.playAt || 0), k = since < 1.6 ? 1 - Math.pow(.09, dt) : 1 - Math.pow(.00006, dt);
    if (since < .1 && S.ph === 'build') { v.fresh = false; v.pos.set(s * 17, 13, z * 17 - 2); v.look.set(0, 0, 0); }
    const B = S.boss, up = v.up = lerp(v.up || 0, B && B.st !== 'go' ? Math.max(0, Math.cos(wrap(Math.atan2(DEN.x - c.x, DEN.z - c.z) - c.yaw - Math.PI)) - .35) * 1.55 * 2.1 : 0, 1 - Math.pow(.05, dt));
    aim(v, c.x + s * dist * Math.cos(p), h + Math.sin(p) * dist + load + (c.dog ? .5 : 0), c.z + z * dist * Math.cos(p), c.x - s * 1.5, h - .12 + load * .4 + up, c.z - z * 1.5, (tall ? 58 : v.asp < 1.2 ? 56 : 48) + run * 3 + (S.boost > 0 ? 7 : 0), k, [dist, 9, 44]);
  }
  function storyCam(v, dt) {
    const a = v.asp, wide = a > 1.25, slow = 1 - Math.pow(.03, dt), t = S.time;
    if (S.ph === 'title') { const d = wide ? 1 : clamp(1.1 / a, 1, 2.2); aim(v, wide ? -1.7 + Math.sin(t * .22) * .35 : Math.sin(t * .22) * .3, 2.0, 5 + 6.6 * d, wide ? -1.75 : .9, wide ? 1.75 : .9, 2, 40, slow, [7.4, 5, 30]); return; }
    if (S.ph === 'select' && S.trunk) { const c = crew.find(c => c.key === S.trunk) || crew[0], w = a > 1.25; aim(v, c.x + (w ? 1.15 : 0) + Math.sin(t * .4) * .2, 2.5, c.z + (w ? 5.2 : 7.4), c.x + (w ? 1.2 : 0), w ? 1.6 : .4, c.z, 38, slow, [5, 1.4, 14]); return; }
    if (S.ph === 'select') { const d = Math.max(1, 1.5 / a); aim(v, Math.sin(t * .3) * .25, 1.7, 5 + 6.4 * d, 0, wide ? .12 : -.6, 3, 42, slow, [7.2 * d, 3, 26]); return; }
    if (S.ph === 'collapse' && !S.boom || S.ph === 'holds') {
      const p = S.zoom = S.zoom || (S.pieces.filter(p => p.state === 'slot' && p.slot.type === 'stn').sort((a, b) => b.tape - a.tape)[0] || S.pieces[0]);
      if (S.ph === 'holds') { aim(v, Math.sin(t * .35) * 5, 3.4, 9.5, 0, 1.6, -2, 50, slow, [10, 10, 44]); return; }
      const u = S.hush / 1.7; aim(v, p.x + 2.4 - u * 1.2, 1.15, p.z + 5.6 - u * 1.5, p.x, 1.25, p.z, 36, 1, [5.2 - u * 1.2, 1.5, 16]); return;
    }
    if (S.ph === 'scene') {
      const q = S.scene, n = q.keys.length, push = Math.min(1, (t - (q.at || t)) / 4);
      if (q.i < 0) { aim(v, 3.2 - S.tick * .8, 2.7, 10.4 - S.tick * .5, 0, 1.75, 1.5, a > 1 ? 50 : 64, 1, [8, 9, 40]); return; }
      if (q.wide) { const d = (a > 1.2 ? 4.4 + n * .55 : 6.2 + n * 1.0) - push * .5; aim(v, -.5 * q.side, 1.85, 2.8 + d, 0, a > 1.2 ? 1.22 : .95, 2.8, 42, 1, [d, 2, 22]); return; }
      const c = q.now, dog = c === S.beef, h = dog ? .75 : 1.42 * (c.pup.look ? c.pup.look.tall || 1 : 1), f = (dog ? c.face : c.face * .75) + q.side * .36, d = (dog ? 2.5 : a > 1.2 ? 3.45 : 4.3) - push * .25, o = a > 1.2 ? q.side * -.45 : 0;
      aim(v, c.x + Math.sin(f) * d, h + .16, c.z + Math.cos(f) * d, c.x + Math.cos(f) * o, h - (a > 1.2 ? .02 : .25), c.z - Math.sin(f) * o, 38, 1, [d, .7, 11]); return;
    }
    const sway = Math.sin(t * .5) * .16; // pitch, bill: a two-shot with the paperwork
    if (S.ph === 'pitch') aim(v, (wide ? 1.5 : 0) + sway, 1.7, wide ? 8.7 : 9.6, wide ? 1.75 : 0, wide ? 1.28 : -.55, 2.6, wide ? 40 : 52, slow, [6.2, 1.8, 24]); else aim(v, (wide ? .9 : -1.6) + sway, 1.9, 9.6, wide ? 1.1 : -1.6, wide ? 1.2 : -.4, 2.8, wide ? 42 : 56, slow, [7, 2.4, 26]);
  }
  function farCam(v, dt) { const a = v.asp, d = Math.max(12.6 / (.268 * a), 23.6); aim(v, 0, .95 + .8 * d, -.35 + .6 * d, 0, .95, -.35, 30, 1, [d, 60, 120]); }
  function fuzz(a) {
    const p = a.pup; if (!p.furs) { p.furs = []; p.root.traverse(o => { if (o.userData.fur != null) p.furs.push(o); }); } let d = 1e9; for (const v of views) d = Math.min(d, Math.hypot(v.pos.x - a.x, v.pos.z - a.z)); const F = views.length > 2 ? Math.min(3, LOOKS_Q[q].fur) : LOOKS_Q[q].fur, m = d < 9 * (views.length > 1 ? .85 : 1) ? F : d < 14 ? Math.min(F, 2) : 0;
    if (p.fine) { const near = d < 11; if (p.nr !== near) { p.nr = near; for (const f of p.fine) f.visible = near; } } if (p.fz === m) return; p.fz = m; for (const f of p.furs) Art.fuzzy(f, m); 
  }
  function frameUp(v, x, y, z, a, h, d, fov) { put(v, 0, 0, 1, 1); v.pos.set(x + Math.sin(a) * d, Math.max(.6, y + h), z + Math.cos(a) * d); v.look.set(x, y, z); v.focus = [Math.hypot(d, h), 1.6, 17]; const m = v.cam; m.position.copy(v.pos); m.fov = v.asp < 1.2 ? fov * 1.35 : fov; m.aspect = v.asp; m.updateProjectionMatrix(); m.lookAt(v.look); m.updateMatrixWorld(); v.before = () => { const vis = m.position.z > -4.2 || S.ph === 'x'; if (S.marquee) S.marquee.visible = S.poles.visible = vis; Art.VIEW.uCut.value = v === lens && v.free ? 0 : 1; Art.VIEW.uSpot.value.set(x, y, z).applyMatrix4(m.matrixWorldInverse); }; }
  const print = (w, h, q) => { const s = Math.min(cv.width / w, cv.height / h), a = w * s, b = h * s; roll.width = w; roll.height = h; const c = roll.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(cv, (cv.width - a) / 2, (cv.height - b) / 2, a, b, 0, 0, w, h); return roll.toDataURL('image/jpeg', q); };
  function develop(dt) { // one extra frame, seen by nobody but Channel Six
    const f = S.film; if (!f || dt <= 0) return; f.wait -= dt; if (f.wait > 0) return; S.film = null; const w = f.who, d = f.d || 4.9, y = (w.y || 0) + (f.h || 1.2), folk = [...crew, ...S.cust, S.brick].filter(c => c && c !== w && !(c.away > 0));
    // try a handful of angles; the fewest things in the way wins
    let a = f.a, low = 1e9; if (a == null) for (let i = -4; i <= 4; i++) { const t = i * .34, sx = Math.sin(t), sz = Math.cos(t); let bad = Math.abs(i) * .12 + Math.random() * .3; const block = (x, z, r) => { const dx = x - w.x, dz = z - w.z, al = dx * sx + dz * sz, off = Math.abs(dx * sz - dz * sx); return al > .5 && al < d + .6 && off < r + al * .06 ? 1 + (1 - al / d) : 0; }; for (const c of folk) bad += block(c.x, c.z, .75) * 1.2; for (const p of S.pieces) if (p.state === 'slot') bad += block(p.x, p.z, p.fix ? 1.05 : 1.3) * 2.4; if (S.prop) bad += block(S.prop.x, S.prop.z - .5, 1) * 2; if (bad < low) { low = bad; a = t; } }
    lens.free = true; frameUp(lens, w.x, y, w.z, a, w.pup ? .8 : .5, d, 37); const gone = []; if (S.mark && S.mark.m.visible) { S.mark.m.visible = false; gone.push({ pup: { root: S.mark.m } }); } for (const c of folk) { const dx = c.x - w.x, dz = c.z - w.z, al = dx * Math.sin(a) + dz * Math.cos(a), off = Math.abs(dx * Math.cos(a) - dz * Math.sin(a)); if ((al > .55 && al < d + 1 && off < (f.a != null ? .1 : 1.05) + al * .1 || (f.kind === 'goat' && Math.hypot(dx, dz) < 1.7 && al > -.4)) && c.pup.root.visible) { c.pup.root.visible = false; gone.push(c); } }
    if (f.a == null) for (const o of [...S.pieces, S.prop]) if (o && o !== w && (o.g || o.m) && (o.g || o.m).visible) { const M = o.g || o.m, q = M.position, dx = q.x - w.x, dz = q.z - w.z, al = dx * Math.sin(a) + dz * Math.cos(a), off = Math.abs(dx * Math.cos(a) - dz * Math.sin(a)); if (al > .9 && al < d + 1.6 && off < 1.15 + al * .1) { M.visible = false; gone.push({ pup: { root: M } }); } }
    const turn = w.pup && ['hop', 'soak', 'wed'].includes(f.kind) ? w.pup.root : null, ry0 = turn && turn.rotation.y; if (turn) turn.rotation.y = a + .3;
    const st = World.studio.visible, hl = crew.map(c => c.halo && c.halo.visible); World.studio.visible = false; crew.forEach(c => { if (c.halo) c.halo.visible = false; }); Post.render(scene, [lens], S.time, true); S.bestStill = f.score; S.photo = { src: print(480, 360, .84), cap: any(STILLS[f.kind]), biz: S.biz.name, kind: f.kind }; for (const c of gone) c.pup.root.visible = true; if (turn) turn.rotation.y = ry0; World.studio.visible = st; crew.forEach((c, i) => { if (c.halo) c.halo.visible = hl[i]; });
  }
  // photo mode: time stops, everybody poses
  const POSES = [[-.2, -.35, -.2, .35, 0, -.5], [-2.8, -.5, -2.8, .5, -.45, -1.1], [-1.5, .5, -1.5, -.5, -.1, -.2], [-2.9, -.58, -.3, .9, -.3, -.6], [-.4, -1.3, -.4, 1.3, .12, .25], [-1.05, .7, -2.7, .6, -.2, -1.1]];
  const strike = () => { const a = opts.photo; if (!a) return; crew.forEach((c, i) => { const p = c.pup, q = POSES[(lens.pose + (c === a.me ? 0 : i * 2 + 1)) % POSES.length]; if (c !== a.me && D(c, a.me) > 7) return; p.arms[0].rotation.set(q[0], 0, q[1]); p.arms[1].rotation.set(q[2], 0, q[3]); p.head.rotation.x = q[4]; if (p.lids) p.lids.rotation.x = q[5]; p.legs.forEach(l => l.rotation.set(0, 0, 0)); p.body.rotation.set(0, 0, 0); p.body.position.set(0, 0, 0); const q0 = p.root.position, m0 = a.me.pup.root.position; p.root.rotation.y = c === a.me ? a.yaw : Math.atan2(m0.x + Math.sin(a.yaw) * a.d - q0.x, m0.z + Math.cos(a.yaw) * a.d - q0.z); }); };
  const unhide = a => { if (a) { a.gone.forEach(m => m.visible = true); a.gone = []; } };
  function photoMode(on, star) { if (!on) { unhide(opts.photo); opts.photo = null; for (const c of [...crew, ...S.cust, S.brick]) if (!(c.away > 0)) c.pup.root.visible = true; if (S.mark) S.mark.m.visible = true; for (const k in chase) chase[k].fresh = true; return; } const me = crew.find(c => c.src === (star || 'p1')) || crew.find(c => c.src === 'p1') || crew[0]; opts.photo = { gone: [], me, yaw: (me.yaw || 0) + .35, up: .5, d: 4.4, y: 1.25 }; lens.pose = 0; strike(); }
  function snapNow() { return print(1600, 1200, .92); }
  function draw(dt) {
    const wet = S.twist === 'rain' && S.ph !== 'title' && S.ph !== 'select', tod = clamp((S.tod || 0) + (wet && S.tod < .5 ? .3 : 0) + (S.ph === 'open' && S.dur ? (1 - S.t / S.dur) * .08 : 0), 0, 1), dk = S.dark > 0 ? .3 : 1;
    hemi.color.copy(mix3('a', tod)); hemi.groundColor.copy(mix3('b', tod)); hemi.intensity = (.42 + tod * .4) * dk; sun.color.copy(mix3('s', tod)); sun.intensity = (2.0 - tod * .9) * dk; fill.intensity = (.35 + tod * .3) * dk;
    if (envI !== tod * dk) { envI = tod * dk; for (const m of Art.mats) m.envMapIntensity = (.5 - tod * .2) * dk; }
    neon.forEach((n, i) => n.intensity = Math.max(0, tod - .3) * 4.2 * dk * (S.dark > 0 && Math.sin(S.time * 31 + i) > .3 ? 2 : 1)); const line = $('booth'); scene.fog.color.copy(World.update(S.time, tod, wet ? .7 : dk, line.classList.contains('on') ? line.textContent : ''));
    for (let i = 0; i < PN; i++) { const p = puffs[i]; if (p.t > 0) { p.t -= dt; p.vy -= 9 * dt; p.x += p.vx * dt; p.y = Math.max(.05, p.y + p.vy * dt); p.z += p.vz * dt; } const s = p.t > 0 ? p.s * Math.min(1, p.t * 2.5) : 0; M4.makeScale(s, s, s); if (s) M4.setPosition(p.x, p.y, p.z); pm.setMatrixAt(i, M4); } pm.instanceMatrix.needsUpdate = true;
    if (playing() && !S.playAt) S.playAt = S.tick; if (S.ph === 'collapse' && S.boom && !S.cut2) { S.cut2 = 1; for (const k in chase) chase[k].fresh = true; }
    views = pickViews(); if (opts.photo) { const a = opts.photo; lens.free = true; const P0 = a.me.pup.root.position; frameUp(lens, P0.x, a.y + P0.y, P0.z, a.yaw, a.up, a.d, 38);
      for (const c of [...crew, S.brick, ...S.cust]) if (c && c !== a.me && !(c.away > 0)) { const q = c.pup.root.position, dx = q.x - P0.x, dz = q.z - P0.z, al = dx * Math.sin(a.yaw) + dz * Math.cos(a.yaw), off = Math.abs(dx * Math.cos(a.yaw) - dz * Math.sin(a.yaw)); c.pup.root.visible = !((al > .5 && al < a.d + .5 && off < .95 + al * .12) || Math.hypot(q.x - lens.pos.x, q.z - lens.pos.z) < 1.9); } if (S.mark) S.mark.m.visible = false;
      unhide(a); for (const o of [...S.pieces, S.prop]) { const M = o && (o.g || o.m); if (!M || !M.visible) continue; const dx = M.position.x - P0.x, dz = M.position.z - P0.z, al = dx * Math.sin(a.yaw) + dz * Math.cos(a.yaw), off = Math.abs(dx * Math.cos(a.yaw) - dz * Math.sin(a.yaw)); if (al > .4 && al < a.d + 1.6 && off < 1.15 + al * .1) { M.visible = false; a.gone.push(M); } } lens.focus = [Math.hypot(a.d, a.up), 1.3, 15]; views = [lens]; } World.studio.visible = views[0] !== story; const sh = reduce || !opts.shake ? 0 : (S.shake || 0) * .13;
    for (const v of views) {
      if (v === lens) continue; if (v === story) storyCam(v, dt); else if (v === far) farCam(v, dt); else chaseCam(v, dt); const m = v.cam; m.position.copy(v.pos); m.position.x += Math.sin(S.time * 61) * sh; m.position.y = Math.max(.5, m.position.y + Math.sin(S.time * 73) * sh); m.fov = v.fov; m.aspect = v.asp; m.updateProjectionMatrix(); m.lookAt(v.look); m.updateMatrixWorld();
      v.before = () => { Art.VIEW.uCut.value = v.c && !(v.c.slap > 0 || v.c.five > 0) ? 1 : 0; if (v.c) Art.VIEW.uSpot.value.set(v.c.x, 1.15, v.c.z).applyMatrix4(m.matrixWorldInverse); if (S.marquee) { const vis = S.ph !== 'select' && S.ph !== 'title' && m.position.z > -4.2; S.marquee.visible = S.poles.visible = vis; } };
    }
    if (S.ph === 'collapse' && S.cust) { const p = S.zoom, shot = !S.boom && p; if (shot || S.hid) { S.hid = shot ? 1 : 0; for (const a of [...crew, ...S.cust, S.brick]) if (!(a === S.brick && a.away > 0)) a.pup.root.visible = !(shot && a.z > p.z - .4 && Math.abs(a.x - p.x) < 2.3); S.beef.pup.root.visible = !shot; } }
    if (S.scene) { const Q = S.scene, tight = Q.now && !Q.wide, P = story.pos, A = Q.now; // whoever is standing in the way steps out for the shot
      for (const k in Q.who) { const c = Q.who[k]; let vis = true; if (tight && c !== A) { const dx = A.x - P.x, dz = A.z - P.z, L = Math.hypot(dx, dz), al = ((c.x - P.x) * dx + (c.z - P.z) * dz) / L, off = Math.abs((c.x - P.x) * dz - (c.z - P.z) * dx) / L; vis = al > L + .35 || off > .62 + al * .32 || al < -.4; } c.pup.root.visible = vis; } }
    if (S.prop) S.prop.m.visible = S.ph !== 'bill' && S.ph !== 'pitch' && S.ph !== 'scene'; if (S.gen) S.gen.m.visible = S.ph !== 'bill' && S.ph !== 'pitch' && S.ph !== 'scene';
    for (const c of crew) { const on = isHuman(c) && playing() && !opts.photo; if (on && !c.halo) { const k = new Art.Kit(); k.add(Art.G.torus(.62, .045, 40), c.hero.color, [0, 0, 0], [1.571, 0, 0], [1, 1, .4], 'glow'); c.halo = k.build(false); world.add(c.halo); } if (c.halo) { c.halo.visible = on; c.halo.position.set(c.x, .06, c.z); c.halo.scale.setScalar(1 + Math.sin(S.time * 4) * .03); } }
    for (const a of crew) fuzz(a); if (S.cust) for (const a of S.cust) fuzz(a); if (S.scene) for (const k of S.scene.keys) fuzz(S.scene.who[k]); if (S.brick) fuzz(S.brick); if (S.beef) fuzz(S.beef); if (S.crit) for (const c of S.crit) { c.pup = c.m; fuzz(c); }
    Art.waterT.value = S.time; const hot = LOOKS_Q[q].fur ? 1 : .5;
    if (dt && S.pieces) for (const p of S.pieces) if (p.state === 'slot') { const r = Math.random(), z = p.z + (p.flat ? .9 : 0); if (p.fire > 0) { if (r < dt * 9 * hot) FX.smoke(p.x, 1.5 + p.fire, z, .7 + p.fire * .6); } else if (p.kind === 'tub' && !p.flat) { if (r < dt * 3.2 * hot) FX.steam(p.x, 1.05, p.z); } else if (p.kind === 'hibachi') { if (r < dt * 2.4 * hot) FX.steam(p.x - .4, 1.3, z); } else if (p.kind === 'boiler' && r < dt * 1.3 * hot) FX.steam(p.x + .3, 2.0, z); }
    if (dt) for (const c of crew) if (Math.hypot(c.vx, c.vz) > 5 && Math.random() < dt * 4) FX.puff(c.x, .12, c.z, { vy: .25, s0: .18, s1: .6, a: .28, l: .6, c: '#d8c8ac' });
    FX.feelings(dt); FX.rain.visible = wet; if (wet) { hemi.intensity *= 1.05; sun.intensity *= .32; }
    for (const n of neon) { const on = tod > .3; if (n.visible !== on) n.visible = on; }
    FX.update(dt, S.time, (1 - tod * .5) * (dk < 1 ? .4 : 1)); logo(); FX.waving(dt); { const cold = S.still > 0 && S.ph === 'open'; for (const v of views) v.sat = cold ? .3 : 1.12; } plates(); develop(dt); { const every = q ? 2 : 3; shT += dt; const due = ++tock >= every || shT > .045 || dt === 0; if (due) { tock = 0; shT = 0; } Post.render(scene, views, S.time, due); } overlay();
  }
  // the title hangs in front of the camera, wherever the page left room for it
  let LG = null; const fwd = new T.Vector3();
  function logo() {
    if (LG) LG.visible = S.ph === 'title'; if (S.ph !== 'title') return; const h = document.querySelector('.title h1'); if (!h) { if (LG) LG.visible = false; return; }
    if (!LG) { LG = new T.Group(); const a = FX.letters('HALF', ['#ffcb2e'], 1.0, { each: 1, back: '#2a1a3a', fuzz: 1, gap: .02 }), b = FX.letters('UP FRONT', ['#ff6a56', '#fff4da', '#2fb8b0'], 1.0, { each: 1, back: '#2a1a3a', fuzz: 1, gap: .02 }); a.scale.setScalar(4 / a.userData.w); b.scale.setScalar(4 / b.userData.w); a.position.y = .52; b.position.y = -.62; LG.add(a, b); LG.furs = []; LG.traverse(o => { if (o.userData.fur != null) LG.furs.push(o); if (o.isMesh) o.castShadow = false; }); scene.add(LG); }
    const F = LOOKS_Q[q].fur; for (const f of LG.furs) Art.fuzzy(f, F >= 6 ? 6 : F ? 3 : 0); const r = h.getBoundingClientRect(), m = story.cam, D = 5.6; m.getWorldDirection(fwd);
    v3.set((r.left + r.width / 2) / vw * 2 - 1, 1 - (r.top + r.height / 2) / vh * 2, .5).unproject(m).sub(m.position).normalize(); LG.position.copy(m.position).addScaledVector(v3, D / v3.dot(fwd)); LG.quaternion.copy(m.quaternion); LG.scale.setScalar(r.width / vw * 2 * Math.tan(m.fov * Math.PI / 360) * m.aspect * D / 4.05);
    LG.children.forEach((w, j) => w.children.forEach(l => { const t = S.time * 1.3 + l.userData.i * .9 + j * 2; l.rotation.set(Math.sin(t * .8) * .09, Math.sin(t) * .16, Math.sin(t * .7) * .05); l.position.y = Math.sin(t) * .035; }));
  }
  let envI = -1, tock = 9, shT = 0; // shadows move at 30 a second, which nobody has ever noticed
  // plates ride on whoever is holding them
  function plates() { for (const c of crew) { const n = c.plates || 0, pl = c.pup.pl = c.pup.pl || []; /* they belong to the puppet, so they cannot outlive the shift */ while (pl.length < n) { const m = Art.plate(); m.position.set(0, .8 + pl.length * .135, .6); c.pup.body.add(m); pl.push(m); } while (pl.length > n) c.pup.body.remove(pl.pop()); } }

  // ---------- what gets written on top, once per player ----------
  const FONT = '"Bagel Fat One",Impact,sans-serif', HAND = '"Grandstander","Comic Sans MS",cursive';
  let V = null, used = [], said = [];
  function pt(x, y, z) { // screen position inside the current view, and whether it can be seen
    v3.set(x, y, z).applyMatrix4(V.cam.matrixWorldInverse); const back = v3.z > -.3, d = v3.length(); let a, b; if (back) { const l = Math.hypot(v3.x, .001); a = v3.x / l * 9; b = -.6; } else { v3.applyMatrix4(V.cam.projectionMatrix); a = v3.x; b = v3.y; }
    const px = V.rx + (a * .5 + .5) * V.rw, py = V.ry + (-b * .5 + .5) * V.rh; return [px, py, d, back || a < -1 || a > 1 || b < -1 || b > 1];
  }
  function patch(x, y, w, h, bg, fg, r) { // a scrap of felt, stitched down
    ox.fillStyle = 'rgba(26,15,34,.38)'; ox.beginPath(); ox.roundRect(x, y + 2.5, w, h, r); ox.fill(); ox.fillStyle = bg; ox.beginPath(); ox.roundRect(x, y, w, h, r); ox.fill();
    if (h > 21) { ox.save(); ox.globalAlpha = .5; ox.strokeStyle = fg; ox.lineWidth = 1.4; ox.setLineDash([4.5, 3.5]); ox.beginPath(); ox.roundRect(x + 3, y + 3, w - 6, h - 6, Math.max(2, r - 3)); ox.stroke(); ox.restore(); }
  }
  const face = fs => fs < 19 ? '800 ' + fs * 1.04 + 'px ' + HAND : fs + 'px ' + FONT;
  function pill(text, x, y, bg, fg, fs) { ox.font = face(fs); const w = ox.measureText(text).width + fs * 1.5, h = fs * 1.95; patch(x - w / 2, y - h / 2, w, h, bg, fg, fs * .72); ox.fillStyle = fg; ox.fillText(text, x, y + fs * .1); return w; }
  // a prompt: the button as a picture if you are holding one, its name if you are typing
  function ask(me, act, text, x, y, bg, fg, fs, left) {
    const g = Input.glyph(me, act), k = g ? '' : Input.label(me, act), t = k ? k + '  ' + text : text; ox.font = face(fs); const h = fs * 1.95, gh = fs * 1.62, gw = g ? Pads.width(ox, g.b, g.br, gh) + fs * .5 : 0; ox.font = face(fs); const tw = ox.measureText(t).width, w = tw + gw + fs * (g ? 1.15 : 1.5), X = left ? x : x - w / 2;
    patch(X, y - h / 2, w, h, bg, fg, fs * .72); if (g) Pads.draw(ox, g.b, g.br, X + fs * .4, y, gh); ox.font = face(fs); ox.fillStyle = fg; ox.fillText(t, X + gw + (w - gw) / 2 - (g ? fs * .08 : 0), y + fs * .1); return w;
  }
  function ring(x, y, r, v, c) { ox.lineWidth = r * .42; ox.strokeStyle = 'rgba(20,16,30,.55)'; ox.beginPath(); ox.arc(x, y, r, 0, 7); ox.stroke(); ox.strokeStyle = c; ox.beginPath(); ox.arc(x, y, r, -1.571, -1.571 + 6.283 * clamp(v, 0, 1)); ox.stroke(); }
  // a label on a thing; if the thing is out of shot it slides to the edge and points
  function flag(wx, wy, wz, text, bg, fg, fs) {
    let [x, y, d, off] = pt(wx, wy, wz); ox.font = face(fs); const hw = ox.measureText(text).width / 2 + fs * 1.6, L = V.rx + hw, R0 = V.rx + V.rw - hw, T0 = V.ry + (V.ry < 5 ? 84 : 34), B = V.ry + V.rh - (V.rh > 420 ? 92 : 60);
    if (!off && x > L && x < R0 && y > T0 && y < B) { pill(text, x, y, bg, fg, fs); return; }
    const cx = (L + R0) / 2, cy = (T0 + B) / 2, a = Math.atan2(y - cy, x - cx); x = clamp(x, L, R0); y = clamp(y, T0, B); for (let i = 0; i < 6 && used.some(u => Math.abs(u[0] - x) < 90 && Math.abs(u[1] - y) < fs * 2); i++) y += (y > cy ? -1 : 1) * fs * 2.1; used.push([x, y]);
    const w = pill(text, x, y, bg, fg, fs); const side = Math.abs(Math.cos(a)) > .5, ax = side ? x + Math.sign(Math.cos(a)) * (w / 2 + 3) : x, ay = side ? y : y + Math.sign(Math.sin(a)) * (fs * .85 + 3), k = fs * .55, t = side ? (Math.cos(a) > 0 ? 0 : Math.PI) : (Math.sin(a) > 0 ? 1.571 : -1.571);
    ox.fillStyle = bg; ox.beginPath(); ox.moveTo(ax + Math.cos(t) * k, ay + Math.sin(t) * k); ox.lineTo(ax + Math.cos(t + 2.1) * k, ay + Math.sin(t + 2.1) * k); ox.lineTo(ax + Math.cos(t - 2.1) * k, ay + Math.sin(t - 2.1) * k); ox.fill();
  }
  let mapBox = null;
  function bubble(a) {
    const b = a.bub; if (!b) return; let [x, y, d, off] = pt(a.x, a.h + (a.y || 0), a.z); if (off || d > 17) return; const u = clamp(Math.min(V.rh / 620, V.rw / 560), .78, 1.2) * clamp(9.5 / d, .8, 1.15) * 15; ox.font = '600 ' + u + 'px ' + HAND;
    const words = b.text.split(' '), lines = ['']; for (const w of words) { const q = lines[lines.length - 1] + (lines[lines.length - 1] ? ' ' : '') + w; if (ox.measureText(q).width > u * 13 && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = q; }
    const w = Math.max(...lines.map(l => ox.measureText(l).width)) + u * 1.3, h = lines.length * u * 1.25 + u * .8; x = clamp(x, V.rx + w / 2 + 6, V.rx + V.rw - w / 2 - 6); y = Math.max(y, V.ry + h + (V.ry < 5 ? 70 : 14)); for (let i = 0; i < 4; i++) { const o = said.find(o => Math.abs(o[0] - x) < (o[2] + w) / 2 && y - h < o[1] && y > o[1] - o[3]); if (!o) break; y = o[1] - o[3] - 8; } if (mapBox && x + w / 2 > mapBox[0] - 8 && x - w / 2 < mapBox[0] + mapBox[2] + 8 && y > mapBox[1] - 8 && y - h < mapBox[1] + mapBox[3] + 8) { if (mapBox[1] > vh / 2) y = mapBox[1] - 12; else y = mapBox[1] + mapBox[3] + h + 12; } for (const q of used) if (Math.abs(q[0] - x) < w / 2 + 62 && q[1] > y - h - 12 && q[1] < y + 14) y = q[1] - 26; if (y - h < V.ry + 4) return; said.push([x, y, w, h]);
    ox.fillStyle = 'rgba(26,15,34,.35)'; ox.beginPath(); ox.roundRect(x - w / 2, y - h + 3, w, h, u * .9); ox.fill(); ox.fillStyle = '#fff8e6'; ox.beginPath(); ox.roundRect(x - w / 2, y - h, w, h, u * .9); ox.fill(); ox.beginPath(); ox.moveTo(x - 8, y - 2); ox.quadraticCurveTo(x - 2, y + 4, x + 1, y + 11); ox.quadraticCurveTo(x + 5, y + 4, x + 8, y - 2); ox.fill();
    ox.fillStyle = '#1c1626'; lines.forEach((l, i) => ox.fillText(l, x, y - h + u * 1.02 + i * u * 1.25));
  }
  function overlay() {
    if (!playing() || opts.far || opts.photo || (brawl() && views.length > 1)) mapBox = null; ox.clearRect(0, 0, vw, vh); ox.textAlign = 'center'; ox.textBaseline = 'middle'; if (!S.floats) return;
    for (V of views) { V.rx = V.x * vw; V.ry = (1 - V.y - V.h) * vh; V.rw = V.w * vw; V.rh = V.h * vh; used = []; said = []; ox.save(); ox.beginPath(); ox.rect(V.rx, V.ry, V.rw, V.rh); ox.clip(); if (V === story) { if (S.ph === 'holds') bubble(S.brick); } else if (V !== lens) sheet(); ox.restore(); }
    if (views.length > 1) { ox.fillStyle = '#1c1626'; if (views.some(v => v.w < 1)) ox.fillRect(vw / 2 - 3, 0, 6, vh); if (views.some(v => v.h < 1)) ox.fillRect(0, vh / 2 - 3, vw, 6); }
    if (playing() && !opts.far && !opts.photo && !(brawl() && views.length > 1)) { const s = clamp(Math.min(vw / 1100, vh / 620), .62, 1.1), w = 178 * s, h = 96 * s, t = document.body.classList.contains('touch'); views.length > 1 && views[0].w < 1 ? plan(vw / 2 - w / 2, vw > 1000 ? 10 : vh - h - 10, w, h) : views.length > 1 ? plan(vw - w - 10, vh / 2 - h / 2, w, h) : t ? plan(vw - w - 12, 66, w, h) : plan(vw - w - 16, vh - h - 16, w, h); }
  }
  // a floor plan, drawn on the back of an invoice
  function plan(X, Y, w, h) {
    mapBox = [X, Y, w, h];
    const P = (x, z) => [X + (x + 11) / 22 * w, Y + (z + 5.2) / 10.8 * h], u = w / 178; patch(X, Y, w, h, '#ffeeb4', '#2a1a3a', 12);
    const box = (x, z, a, b, c) => { const [p, q] = P(x, z); ox.fillStyle = c; ox.fillRect(p - a * u / 2, q - b * u / 2, a * u, b * u); }; box(TARP.x, TARP.z, 26, 48, '#2f7fd8'); box(TILL.x, TILL.z - .6, 12, 9, '#20a0a8'); if (S.ph === 'build') box(PALLET.x, PALLET.z, 20, 34, '#c8904c'); if (S.prop) box(S.prop.x, S.prop.z, 11, 9, S.rule === 'air' && S.air < .3 && S.fr % 6 < 3 ? '#e02a2a' : '#e8a020');
    for (const s of S.slots) { const p = s.piece, c = !p ? null : p.fire > 0 && S.fr % 4 < 2 ? '#ff6a00' : p.hp > 55 ? '#2fa84a' : p.hp > 25 ? '#e8a020' : '#e02a2a', side = Math.abs(s.ry) > 1, a = s.type === 'stn' ? 13 : side ? 5 : 20, b = s.type === 'stn' ? 10 : side ? 20 : 5, [x, y] = P(s.x, s.z); if (c) { ox.fillStyle = c; ox.fillRect(x - a * u / 2, y - b * u / 2, a * u, b * u); } else { ox.strokeStyle = '#1c162688'; ox.lineWidth = 1.2; ox.strokeRect(x - a * u / 2, y - b * u / 2, a * u, b * u); } }
    const dot = (o, r, c) => { const [x, y] = P(clamp(o.x, -10.6, 10.6), clamp(o.z, -4.9, 5.3)); ox.fillStyle = c; ox.beginPath(); ox.arc(x, y, r * u, 0, 7); ox.fill(); };
    for (const c of S.cust) if (c.st === 'queue' || c.st === 'look' || c.st === 'soak') dot(c, 2.2, '#1c1626aa'); else if (c.st === 'thief' || c.st === 'eat' || c.st === 'object') dot(c, 3.2, '#e02a2a'); for (const c of S.crit) dot(c, 3.4, '#e02a2a'); if (S.phone && S.phone.st === 'ring' && S.fr % 4 < 2) dot(S.phone, 4, '#ff3a7a'); for (const b of S.bills) dot(b, 1.6, '#1f7a36'); if (brawl()) for (const p of S.pieces) if (p.state === 'loose') dot(p, 2.4, '#c8904c');
    for (const c of crew) { const [x, y] = P(c.x, c.z), hu = isHuman(c); ox.fillStyle = '#1c1626'; ox.beginPath(); ox.arc(x, y, (hu ? 6 : 4.2) * u, 0, 7); ox.fill(); ox.fillStyle = c.hero.color; ox.beginPath(); ox.arc(x, y, (hu ? 4.4 : 3) * u, 0, 7); ox.fill(); if (hu) { ox.strokeStyle = '#1c1626'; ox.lineWidth = 2 * u; ox.beginPath(); ox.moveTo(x + Math.sin(c.face) * 5 * u, y + Math.cos(c.face) * 5 * u); ox.lineTo(x + Math.sin(c.face) * 10 * u, y + Math.cos(c.face) * 10 * u); ox.stroke(); } }
  }
  function arc(me, u) { // the way it would go
    const A = me.aimT, X = A.x - me.x, Z = A.z - me.z; for (let i = 1; i < 14; i++) { const k = i / 14, T = k * .903, [x, y, d, off] = pt(me.x + X * k, 1.3 + (A.feed ? 7.4 : 4.6) * T - 6.5 * T * T, me.z + Z * k); if (off) continue; ox.fillStyle = '#1c1626'; ox.beginPath(); ox.arc(x, y, 5.5 * u, 0, 7); ox.fill(); ox.fillStyle = A.label ? '#8affa0' : '#fffdf4'; ox.beginPath(); ox.arc(x, y, 3.8 * u, 0, 7); ox.fill(); }
    const [x, y, d, off] = pt(A.x, .15, A.z); if (off) return; const w = 34 * u * clamp(9 / d, .5, 1.6); for (const [c, l] of [['#1c1626', 7], [A.label ? '#8affa0' : '#fffdf4', 3.5]]) { ox.strokeStyle = c; ox.lineWidth = l * u; ox.beginPath(); ox.ellipse(x, y, w, w * .42, 0, 0, 7); ox.stroke(); } ask(me, 'toss', A.label || 'Throw', x, y - 44 * u, '#8affa0', '#1c1626', 15 * u);
  }
  function sheet() { // everything one player needs to know
    const me = V.c, u = clamp(Math.min(V.rh / 640, V.rw / 620), .74, 1.2), open = S.ph === 'open';
    for (const c of S.cust) if (c.st === 'queue' && c.at) { const v = c.pat / c.patMax, [x, y, d, off] = pt(c.x, 2.45, c.z); if (off || d > 19) continue; const k = clamp(9 / d, .6, 1.3) * u; if (c.first || v < .5) ring(x, y, 9 * k, v, v > .5 ? '#7df09a' : v > .25 ? '#ffd23c' : '#ff5a4a'); if (c.guest) pill(GUESTS[c.guest].name, x, y - 22 * k, '#8a4ae0', '#fff', 12 * k); }
    if (open || S.ph === 'build') {
      const fires = S.pieces.filter(p => p.state === 'slot' && p.fire > 0); fires.forEach(p => flag(p.x, 2.6, p.z, 'Fire', '#ff6a00', '#fff', 14 * u));
      S.pieces.filter(p => p.state === 'slot' && p.hp < 24 && !p.fire).slice(0, 3).forEach(p => { if (S.fr % 8 < 6) flag(p.x, 2.7, p.z, 'Falling', '#e02a2a', '#fff', 13 * u); });
      for (const c of S.crit) if (!c.leave) flag(c.x, 1.5, c.z, c.kind === 'goat' ? 'Goat' : c.kind === 'spawn' ? 'Spawn' : 'Reedkin', '#e02a2a', '#fff', 13 * u);
      for (const c of S.cust) if ((c.st === 'thief' && c.loot) || c.st === 'eat') flag(c.x, 2.6, c.z, c.st === 'eat' ? 'Desmond' : 'Thief', '#e02a2a', '#fff', 14 * u); else if (c.st === 'object') flag(c.x, 2.7, c.z, 'Objects', '#e02a2a', '#fff', 14 * u);
      if (S.teach && S.teach.at && me && !(S.teach.pause > 0)) { const a = S.teach.at, [x, y, d, off] = pt(a.x, 1.6, a.z); if (off) flag(a.x, 1.6, a.z, 'This way', '#ffd24a', '#2a1a3a', 16 * u); }
      if (S.boss && S.boss.st !== 'go') flag(DEN.x - 2, .6, DEN.z, 'Grand Organ ' + S.boss.fed + '/' + S.boss.need, '#7a2c22', '#ffe45c', 16 * u);
      for (const p of S.pings || []) if (p.by !== me && p.k !== 'nice' && isHuman(p.by)) flag(p.by.x, 3, p.by.z, p.by.hero.name + ': ' + YELL[p.k][0], YELL[p.k][1], p.k === 'help' ? '#fff' : '#1c1626', 15 * u);
      if (me && me.spot && S.fr % 6 < 5) flag(me.spot.x, 2.4, me.spot.z, me.spot.text, '#fffdf4', '#1c1626', 17 * u);
      if (S.phone && S.phone.st === 'ring') flag(S.phone.x, 1.9, S.phone.z, 'HER', '#ff3a7a', '#fff', 15 * u);
      if (S.dark > 0 && S.gen) flag(S.gen.x, 1.6, S.gen.z, 'Hit the generator', '#ffe45c', '#1c1626', 14 * u);
      if (open && S.rule === 'air' && S.prop) { if (S.air < .35) flag(S.prop.x, 2.7, S.prop.z - .5, 'Pump', '#e02a2a', '#fff', 15 * u); else { const [x, y, d, off] = pt(S.prop.x, 2.6, S.prop.z - .5); if (!off) ring(x, y, 12 * u, S.air, S.air > .5 ? '#7df09a' : '#ffd23c'); } }
      if (open && S.rule === 'plate' && S.prop && me && !me.plates) flag(S.prop.x, 1.7, S.prop.z - .5, 'Plates', '#26305e', '#fff', 13 * u); if (open && S.rule === 'beef' && !S.beef.on && !S.beef.by && !(S.beef.rest > 0)) flag(S.beef.x, 1.6, S.beef.z, 'Beef', '#f4ead8', '#1c1626', 13 * u);
      if (S.beef.on) { const [x, y, d, off] = pt(S.beef.x, 1.7, S.beef.z); if (!off) ring(x, y, 9 * u, S.beef.gigT / 17, '#f4ead8'); }
      if (S.mark) { const [x, y, d, off] = pt(S.mark.x, 2.6, S.mark.z); if (!off) pill('Brick wants this', clamp(x, V.rx + 72, V.rx + V.rw - 72), y, '#20e0e8', '#1c1626', 11 * u); }
      if (S.bills.length && S.coachCash) { const b = S.bills[0]; flag(b.x, .8, b.z, 'Pick it up', '#2f7f3f', '#fff', 13 * u); }
      if (open && me && me.cash >= 40) flag(TILL.x, 2.2, TILL.z - .9, 'Till', '#ffe45c', '#1c1626', 14 * u);
      if (S.ph === 'build' && me && !me.carry.length && S.slots.some(s => !s.piece) && !S.teach && S.i < 2) { flag(TARP.x, 1.8, TARP.z - 1, 'Old junk', '#2f7fd8', '#fff', 13 * u); if (S.pieces.some(p => p.state === 'pallet')) flag(PALLET.x, 1.8, PALLET.z, 'New junk', '#c8904c', '#1c1626', 13 * u); }
      if (S.ph === 'build' && me && me.carry.length && !S.teach) { const e = S.slots.filter(s => !s.piece).sort((a, b) => D(a, me) - D(b, me))[0]; if (e) flag(e.x, 1.2, e.z, 'Goes here', '#fffdf4', '#1c1626', 12 * u); }
    } else if (S.t > 2 && !brawl()) flag(TARP.x, 1.8, TARP.z, 'Save it here', '#2f7fd8', '#fff', 15 * u);
    for (const c of crew) if (c !== me) { const h = isHuman(c), [x, y, d, off] = pt(c.x, 2.6 + (c.dog ? 1 : 0), c.z); if (off || d > 20) continue; if (h || V === far || brawl()) pill(c.hero.name + (brawl() ? '  ' + (S.score[c.key] || 0) : ''), x, y, c.hero.color, '#1c1626', (brawl() ? 14 : 12) * u * clamp(9 / d, .7, 1.1)); }
    for (const a of [S.brick, S.beef, ...S.cust, ...crew]) if (a && !(a.away > 0)) bubble(a);
    for (const f of S.floats) { const [x, y, d, off] = pt(f.x, f.y, f.z); if (off || d > 22) continue; const k = clamp(9 / d, .65, 1.3) * u; ox.globalAlpha = clamp(f.t * 2, 0, 1); ox.font = 19 * k + 'px ' + FONT; ox.lineWidth = 5; ox.strokeStyle = '#1c1626'; ox.lineJoin = 'round'; ox.strokeText(f.text, x, y); ox.fillStyle = f.color; ox.fillText(f.text, x, y); ox.globalAlpha = 1; }
    if (!me) return; if (me.phone && me.phone.st === 'talk') { pill('On with HER, one hand free: ' + Math.ceil(me.phone.t), V.rx + V.rw / 2, V.ry + V.rh * .72, '#ff3a7a', '#fff', 15 * u); } const t = me.tgt, key = Input.label(me), cx = V.rx + V.rw / 2;
    if (t && me.stun <= 0 && me.src != null) { const tx = t.type === 'stow' ? me.x : t.x; let [x, y, d, off] = pt(tx, t.type === 'grab' || t.type === 'mop' ? .8 : 1.35, t.type === 'stow' ? me.z : t.z); if (off) { x = cx; y = V.ry + V.rh * .62; } x = clamp(x, V.rx + 90, V.rx + V.rw - 90); y = clamp(y, V.ry + 100, V.ry + V.rh - 104); if (me.work > 0 && t.time) ring(x, y - 32 * u, 15 * u, me.prog || 0, '#ffe45c'); ox.lineWidth = 3; if (!me.aimT) ask(me, 'use', t.label, x, y, '#ffe45c', '#1c1626', 15 * u); }
    if (me.aimT) arc(me, u);
    // whose half is this
    if (views.length > 1 && me.src != null && !opts.photo) { const age = S.tick - (me.hi || S.playAt || 0); if (age < 5.5 && (S.ph === 'build' || me.hi)) { ox.globalAlpha = clamp((5.5 - age) * 2, 0, 1); pill('Player ' + UI.seatNo(me.src) + ': ' + me.hero.name, V.rx + V.rw / 2, V.ry + V.rh * .3, me.hero.color, '#1c1626', 24 * u); ox.globalAlpha = 1; } }
    // name, move, pockets
    const touch = document.body.classList.contains('touch'), fs = 13 * u, y0 = V.ry + V.rh - 24 * u; let x0 = V.rx + 14 + (V.rx > 5 && V.ry + V.rh > vh - 5 && vw <= 1000 ? 102 * clamp(Math.min(vw / 1100, vh / 620), .62, 1.1) : 0); const chip = (s, bg, fg, k) => { ox.font = face(fs); const w = ox.measureText(s).width + fs * 1.8, H = fs * 2.35; patch(x0, y0 - H / 2, w, H, bg, fg, fs * .85); if (k > 0) { ox.save(); ox.beginPath(); ox.roundRect(x0, y0 - H / 2, w, H, fs * .85); ox.clip(); ox.fillStyle = 'rgba(28,22,38,.5)'; ox.fillRect(x0 + w * (1 - k), y0 - H / 2, w * k, H); ox.restore(); } ox.fillStyle = fg; ox.fillText(s, x0 + w / 2, y0 + fs * .12); x0 += w + 10; };
    if (!touch) { const g = Input.glyph(me, 'move'); if (g) { const w = ask(me, 'move', me.hero.move, x0, y0, me.hero.color, '#1c1626', fs * 1.18, true); if (me.cd > 0) { ox.fillStyle = 'rgba(28,22,38,.5)'; ox.beginPath(); ox.roundRect(x0 + w * (1 - me.cd / me.hero.cd), y0 - fs * 1.15, w * me.cd / me.hero.cd, fs * 2.3, fs * .85); ox.fill(); } x0 += w + 10; if (me.carry.length && !me.aimT) { x0 += ask(me, 'toss', 'Throw', x0, y0, '#fffdf4', '#1c1626', fs * 1.18, true) + 10; if (vw / views.length > 560) x0 += ask(me, 'aim', 'Aim', x0, y0, '#fffdf4', '#1c1626', fs * 1.18, true) + 10; } } else chip(Input.label(me, true) + '  ' + me.hero.move, me.hero.color, '#1c1626', me.cd / me.hero.cd); } if (brawl()) chip((S.score[me.key] || 0) + (S.score[me.key] === 1 ? ' point' : ' points'), '#fffdf4', '#1c1626', 0); if (me.cash || open) chip('$' + me.cash + ' on you', '#fffdf4', me.cash ? '#1f7a36' : '#8a8496', 0); if (me.plates) chip('Plates ' + me.plates, '#26305e', '#fff', 0);
  }

  // ---------- title: a building that should not be standing ----------
  function titleScene() {
    S = Object.assign(baseState(6), { ph: 'title', time: 0, snap: 1, tod: .12 }); dress(6); if (S.gen) world.remove(S.gen.m); makeCrew(); S.tillM.position.set(6.4, 0, 1.8);
    const kinds = ['mattress', 'tin', 'curtain', 'noodles', 'carpet', 'plywood', 'cardboard', 'bubble', 'tub', 'altar', 'slots', 'turret'], from = ['bounce', 'old', 'tubs', 'bounce', 'casino', 'zoo', 'old', 'chapel', 'tubs', 'chapel', 'casino', 'bounce'];
    S.slots.forEach((s, i) => { const p = piece(kinds[i], from[i], [70, 48, 80, 62, 90, 90, 90, 90, 95, 90, 95, 95][i], 4); Object.assign(p, { state: 'slot', slot: s, x: s.x, z: s.z, ry: s.ry, side: i % 2 ? 1 : -1, s: 1 }); s.piece = p; s.mark.visible = false; S.pieces.push(p); });
    crew.forEach((c, i) => { c.x = [-1.75, -.5, 2.75, 4.1][i]; c.z = 3.7 + (i % 2) * .5; c.face = [.25, .1, -.1, -.25][i]; });
    S.brick = actor(puppet('brick'), .95, 4.3, { h: 2.6, npc: 1, point: 1e9 }); const bf = Art.beef(); S.beef = { pup: bf, x: 4.2, z: 5.2, face: -.4, walk: 0, t: 1, h: 1.3, talk: 0 }; world.add(bf.root); document.body.dataset.ph = 'title';
  }

  // ---------- warming up ----------
  // Evening jobs turn on the neon, and every material has to be rebuilt for the extra lights. All at once that is a freeze,
  // so it happens here instead: one material at a time, while somebody is reading a menu.
  const warm = (() => {
    let jobs = null, W = null, cam = null, done = false; const tiny = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType });
    function plan() {
      W = new T.Scene(); W.fog = scene.fog; W.environment = scene.environment; for (const l of [hemi, sun, fill]) W.add(l.clone()); W.neon = neon.map(n => n.clone()); W.add(...W.neon); cam = new T.PerspectiveCamera(); const seen = new Set(); jobs = [];
      const take = (o, m) => { const k = m.uuid + (o.receiveShadow ? 'r' : '') + (o.isInstancedMesh ? 'i' : ''); if (seen.has(k)) return; seen.add(k); for (const on of [tod0() > .3, !(tod0() > .3)]) jobs.push([o, m, on]); };
      const look = root => root.traverse(o => { if ((o.isMesh || o.isLine) && o.material) for (const m of [].concat(o.material)) take(o, m); }); look(scene); for (const k in box) look(box[k].root); for (const o of Art.samples()) take(o, o.material); look(FX.flame()); look(Art.sign('BRO', '#20a0a8', '#fff', 1, .3)); look(Art.setPiece(BIZ[3].floor));
    }
    const tod0 = () => S.tod || 0;
    return { get done() { return done; }, get left() { return jobs ? jobs.length : -1; }, step(ms = 5) { // as many as fit in a few milliseconds
      if (done) return; if (!jobs) return plan(); const t = performance.now(); gl.setRenderTarget(tiny); while (jobs.length && performance.now() - t < ms) { const [o, m, on] = jobs.shift(), q = o.isInstancedMesh ? new T.InstancedMesh(o.geometry, m, 1) : o.isLine ? new T.LineSegments(o.geometry, m) : new T.Mesh(o.geometry, m); q.receiveShadow = o.receiveShadow; q.frustumCulled = false; for (const n of W.neon) n.visible = on; W.add(q); gl.render(W, cam); W.remove(q); } gl.setRenderTarget(null); if (!jobs.length) { done = true; W = jobs = null; tiny.dispose(); }
    } };
  })();
  // ---------- loop ----------
  let beat = false, rest = 0, fps = 60, last = 0, paused = false, acc = 0, slowN = 0;
  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; Input.poll(); if (dt > 0 && !document.hidden) fps = fps * .95 + .05 / dt;
    if (!warm.done && now > 1500 && !['build', 'open', 'collapse', 'fight', 'holds'].includes(S.ph) && (beat = !beat)) warm.step();
    if (!paused) { update(dt); draw(dt); rest = 0; } else if (opts.photo || !(rest++ % 8)) draw(0); // nothing moves on a smoke break, so barely draw it
    acc += dt; if (dt > .03 && warm.done) slowN++; if (acc > 4) { if (slowN > 70 && !document.hidden) { if (drag > .75) { drag -= .15; size(); } else if (q > 0) quality(q - 1); } acc = 0; slowN = 0; }
  }
  return {
    get S() { return S; }, TUNE, setRule, objector, stock, info: gl.info, get run() { return run; }, set run(r) { run = r; }, crew, opts, store, keep, dress1, bossIn, feed, warm, photoMode, get POSES() { return POSES.length; }, snapNow, strike, lens, still, nextLine, skipScene: pitchNow, hello(c) { c.hi = S.tick; if (chase[c.key]) chase[c.key].fresh = true; }, seen, lineup, career, think: bot, special, get jobsDone() { return career().jobs; }, quality, turnView, get fps() { return fps; }, near, get views() { return views; }, QN: LOOKS_Q, newRun, newFight, startFight, startBiz, startBuild, titleScene, update, draw, size, mode, clean, has, isHuman, standing,
    pause(p) { if (paused && !p) Input.swallow(); paused = p; Sound.duck(p); if (p) for (const g of Input.pads()) Pads.still(g); }, get paused() { return paused; },
    start() { size(); titleScene(); last = performance.now(); requestAnimationFrame(frame); }
  };
})();
