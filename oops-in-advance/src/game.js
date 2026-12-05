// OOPS IN ADVANCE: the game. States: title, cards, ep, play, pause, dead, bonus, over, clear, nobody.
'use strict';
const G = { st: 'title', stT: 0, lives: 5, pate: 0, pateGot: 0, J: 0, notes: 0, jar: 0, deaths: 0, got: {}, seen: {}, checkOn: {},
  ents: [], shots: [], parts: [], words: [], cap: [], capT: 0, cam: { x: 0, y: 0 }, shake: 0, flash: 0, fakeA: 1,
  L: null, p: null, check: null, boss: null, arena: false, hat: null, june: null, cards: null, cardI: 0, cardT: 0,
  cardsDone: null, dead: null, bonus: null, bonusWait: 0, hint: 0, pauseSel: 0 };

// ---------- small helpers ----------
const tileAt = (tx, ty) => { const L = G.L; if (tx < 0 || tx >= L.w) return '#'; if (ty < 0 || ty >= L.h) return ' '; return L.g[ty][tx]; };
const overlap = (a, b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 && a.y - a.h < b.y && b.y - b.h < a.y;
const onScreen = (e, m = 0) => e.x > G.cam.x - m && e.x < G.cam.x + VW + m;
function say(who, text, dur) { G.cap.push({ who, text, dur: dur || Math.min(420, 100 + text.length * 2.4) }); if (G.cap.length > 4) G.cap.splice(1, 1); }
function word(s, x, y, c) { G.words.push({ s, x, y, c: c || '#fff', t: 0 }); }
function part(x, y, o) { G.parts.push(Object.assign({ x, y, vx: 0, vy: 0, life: 40, max: 40, k: 'dust', r: 3, rot: 0, vr: 0, c: '#fff' }, o)); }
function confetti(x, y, n) { const cs = ['#ffd23a', COL.june, COL.cache, '#fff', COL.zeke, '#7a48c8']; for (let i = 0; i < n; i++) part(x, y, { k: 'paper', vx: rand(-2.5, 2.5), vy: rand(-4, -1), life: 50, max: 50, c: pick(cs), vr: rand(-0.3, 0.3), r: rand(1.5, 3) }); }
function dust(x, y, n = 4) { for (let i = 0; i < n; i++) part(x + rand(-4, 4), y, { k: 'dust', vx: rand(-0.8, 0.8), vy: rand(-0.8, -0.1), life: 26, max: 26, r: rand(2, 3.5), c: '#f4e8d0' }); }
function addPate(n) {
  G.pate += n;
  while (G.pate >= 100) { G.pate -= 100; G.lives++; sfx.oneup(); laugh(); if (G.p) word('ONE UP!', G.p.x, G.p.y - 36, '#ffd23a'); say('beef', "Woof. (TRANSLATION: 'Extra life. Don't waste it like the others.')"); }
}

// ---------- physics against the tile map ----------
function moveX(o, dx) {
  o.x += dx; o.hitW = 0;
  const t = o.y - o.h + 0.5, b = o.y - 0.5, ty0 = Math.floor(t / TS), ty1 = Math.floor(b / TS);
  if (dx > 0) { const tx = Math.floor((o.x + o.w / 2) / TS); for (let ty = ty0; ty <= ty1; ty++) if (SOLID(tileAt(tx, ty))) { o.x = tx * TS - o.w / 2 - 0.01; o.vx = 0; o.hitW = 1; break; } }
  else if (dx < 0) { const tx = Math.floor((o.x - o.w / 2) / TS); for (let ty = ty0; ty <= ty1; ty++) if (SOLID(tileAt(tx, ty))) { o.x = (tx + 1) * TS + o.w / 2 + 0.01; o.vx = 0; o.hitW = -1; break; } }
}
function moveY(o, dy) {
  const prevB = o.y; o.y += dy; o.ground = false;
  const tx0 = Math.floor((o.x - o.w / 2 + 0.5) / TS), tx1 = Math.floor((o.x + o.w / 2 - 0.5) / TS);
  if (dy > 0) {
    const ty = Math.floor(o.y / TS);
    for (let tx = tx0; tx <= tx1; tx++) { const c = tileAt(tx, ty); if (SOLID(c) || (c === '=' && prevB <= ty * TS + 0.01)) { o.y = ty * TS; o.vy = 0; o.ground = true; break; } }
  } else if (dy < 0) {
    const ty = Math.floor((o.y - o.h) / TS);
    for (let tx = tx0; tx <= tx1; tx++) if (SOLID(tileAt(tx, ty))) { o.y = (ty + 1) * TS + o.h; o.vy = 0; break; }
  }
  return prevB;
}
function boxHas(o, c, inset = 2) {
  const x0 = Math.floor((o.x - o.w / 2 + inset) / TS), x1 = Math.floor((o.x + o.w / 2 - inset) / TS);
  const y0 = Math.floor((o.y - o.h + inset) / TS), y1 = Math.floor((o.y - inset) / TS);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const t = tileAt(x, y); if (c === 'solid' ? SOLID(t) : t === c) return true; }
  return false;
}

// ---------- the episode ----------
function mkEnt(d) {
  const o = Object.assign({}, d, { x: d.x * TS + 8, y: (d.y + 1) * TS, vx: 0, vy: 0, dead: 0, ph: Math.random() * 6 });
  if (d.t === 'walker' || d.t === 'bzzt') Object.assign(o, { w: 10, h: 15, dir: -1, enemy: 1, arm: 0 });
  else if (d.t === 'hopper') Object.assign(o, { w: 10, h: 14, dir: -1, enemy: 1, timer: 30 + Math.random() * 50 });
  else if (d.t === 'wagon') Object.assign(o, { x: d.x * TS, y: d.y * TS, w: 48, x0: d.x * TS, x1: d.to * TS, ph: d.ph || 0, dx: 0 });
  else if (d.t === 'booth') o.x = d.x * TS;
  else Object.assign(o, { w: 12, h: 12 });
  return o;
}
function spawnAll() {
  G.ents = []; G.shots = []; G.boss = null; G.arena = false; G.hat = null; G.june = null;
  for (const d of G.L.ents) { if (G.got[d.id]) continue; G.ents.push(mkEnt(d)); }
}
function resetPlayer() {
  G.p = { x: G.check.x, y: G.check.y, vx: 0, vy: 0, w: 10, h: 24, f: 1, ground: false, coy: 0, buf: 0, ph: 0, beef: 0, hover: 0,
    zuc: 0, cool: 0, btn: 0, min: 0, inv: 80, dead: 0, on: null, combo: 0, safe: { x: G.check.x, y: G.check.y } };
}
function newGame() {
  Object.assign(G, { lives: 5, pate: 0, pateGot: 0, J: 0, notes: 0, jar: 0, deaths: 0, got: {}, seen: {}, checkOn: {}, cap: [] });
  G.L = buildLevel1();
  G.check = { x: G.L.start.x * TS + 8, y: (G.L.start.y + 1) * TS };
  spawnAll(); resetPlayer(); upCam(true);
  playSong('title');
  runCards(COLD_OPEN, () => { G.st = 'ep'; G.stT = 0; sfx.win(); });
}
function startPlay() {
  spawnAll(); resetPlayer(); upCam(true);
  G.st = 'play'; G.stT = 0; playSong('play');
  if (!G.seen.start) { G.seen.start = 1; G.hint = 420; say('zeke', 'Okay. The farm stand first. How hard can it be.'); }
}
function runCards(list, done) { G.cards = list; G.cardI = 0; G.cardT = 0; G.cardsDone = done; G.st = 'cards'; cardSound(list[0]); }
function cardSound(c) { if (!c) return; if (c.who === 'beef') sfx.bark(); else if (c.who === 'cache') sfx.bzzt(); else if (c.goal) sfx.win(); }

// ---------- the player ----------
function upPlayer() {
  const p = G.p;
  if (p.dead) { p.dead++; p.vy += 0.35; p.y += p.vy; if (p.dead > 75) afterDeath(); return; }
  const beef = p.beef > 0, MAX = beef ? 2.1 : 2.45, ACC = p.ground ? 0.38 : 0.26;
  const dir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
  if (dir) { p.vx += dir * ACC; p.f = dir; } else p.vx *= p.ground ? 0.7 : 0.93;
  p.vx = clamp(p.vx, -MAX, MAX); if (Math.abs(p.vx) < 0.05) p.vx = 0;
  if (p.on) p.x += p.on.dx;
  if (hit.jump) p.buf = 7; else if (p.buf) p.buf--;
  if (p.ground) { p.coy = 6; p.hover = beef ? 100 : 0; p.combo = 0; } else if (p.coy) p.coy--;
  if (p.buf && p.coy) { p.vy = beef ? -5.6 : -6.7; p.buf = 0; p.coy = 0; p.on = null; beef ? sfx.beefjump() : sfx.jump(); dust(p.x, p.y, 3); }
  if (!held.jump && p.vy < -2.2) p.vy *= 0.55;
  p.vy += 0.42;
  if (beef && held.jump && !p.ground && p.vy > 0 && p.hover > 0) {
    p.vy = Math.min(p.vy, 0.55); p.hover--;
    if (T % 4 === 0) part(p.x - p.f * 9, p.y - 6, { k: 'gas', vx: -p.f * 0.4, vy: 0.5, life: 50, max: 50, r: 4, c: '#a8d870' });
    if (T % 14 === 0) sfx.gas();
  }
  p.vy = Math.min(p.vy, 7);
  const wasGround = p.ground;
  moveX(p, p.vx);
  const prevB = moveY(p, p.vy); p.on = null;
  if (p.vy >= 0 && !p.ground) for (const w of G.ents) {
    if (w.t !== 'wagon') continue;
    if (p.x + p.w / 2 > w.x + 2 && p.x - p.w / 2 < w.x + w.w - 2 && prevB <= w.y + 1 && p.y >= w.y) { p.y = w.y; p.vy = 0; p.ground = true; p.on = w; break; }
  }
  if (p.ground && !wasGround) dust(p.x, p.y, 3);
  if (G.arena) { const a = G.L.arena; p.x = clamp(p.x, a.x0 * TS + p.w / 2, a.x1 * TS - p.w / 2); }
  if (p.ground && Math.abs(p.vx) > 0.1) p.ph += Math.abs(p.vx) * 0.22;
  if (p.ground && !p.on && !boxHas({ x: p.x, y: p.y + 20, w: 44, h: 22 }, 'C', 0)) p.safe = { x: p.x, y: p.y };
  if (p.inv) p.inv--;
  if (boxHas(p, 'C', 3)) return die('compost');
  if (p.y > G.L.h * TS + 40) return die('fall');
  if (beef) {
    p.beef--;
    if (p.beef === 60 * 9) say('beef', pick(BEEF_SUBS.slice(0, 3)));
    if (p.beef === 60 * 3) say('beef', BEEF_SUBS[3]);
    if (p.beef === 0) { if (!boxHas({ x: p.x, y: p.y, w: 10, h: 24 }, 'solid', 0.5)) toZeke(); else p.beef = 1; }
    if (hit.throw) { sfx.bark(); word('WOOF!', p.x, p.y - 22); }
  } else if (hit.throw) {
    if (p.zuc > 0) { p.zuc--; G.shots.push({ x: p.x + p.f * 6, y: p.y - 16, vx: p.f * 4.2 + p.vx * 0.4, vy: -2.6, rot: 0, life: 140 }); sfx.throw(); }
    else if (!G.seen.nozuc) { G.seen.nozuc = 1; say('zeke', "I don't have anything to throw. I have a laptop. I'm not throwing the laptop."); }
  }
  if (hit.btn) { if (p.btn > 0) pressButton(); else if (!G.seen.nobtn) { G.seen.nobtn = 1; say('cache', 'No button yet. Find the big red one. Bzzt.'); } }
}
function toBeef() {
  const p = G.p; p.beef = 60 * 14; p.w = 20; p.h = 15; p.hover = 100;
  sfx.bark(); word('WOOF!', p.x, p.y - 28); confetti(p.x, p.y - 10, 10); laugh();
  say('beef', "Woof. (TRANSLATION: 'Finally. My turn. Hold jump to float.')");
}
function toZeke() {
  const p = G.p; p.w = 10; p.h = 24; p.beef = 0; p.inv = 40; confetti(p.x, p.y - 12, 8); sfx.power();
  say('zeke', "I'm back. Did I miss anything?"); say('beef', "Woof. (TRANSLATION: 'Everything.')");
}
function pressButton() {
  const p = G.p; p.btn = 0; G.flash = 22; G.shake = 9; sfx.boom();
  word('OOPS!', p.x, p.y - 34, '#ff5050'); say('cache', 'Oops in advance.');
  for (const e of G.ents) if (e.enemy && !e.dead && onScreen(e, 20)) kill(e, 'btn');
  if (G.boss && G.boss.st !== 'dead') bossHit(1, 'btn');
}
function hurt(cause) {
  const p = G.p;
  if (p.inv > 0 || p.dead) return;
  if (p.cool > 0) {
    p.cool--; p.inv = 75; sfx.hurt(); G.shake = 3;
    part(p.x, p.y - 14, { k: 'can', vx: rand(-2, 2), vy: -4, life: 60, max: 60, vr: 0.3 });
    if (!G.seen.coolhit) { G.seen.coolhit = 1; say('gary', '(Gary says nothing. There is one fewer can.)'); }
    return;
  }
  if (p.min > 0) {
    p.min = 0; p.x = p.safe.x; p.y = p.safe.y; p.vx = p.vy = 0; p.inv = 110; G.flash = 10;
    tone(900, 0.5, { to: 200, type: 'triangle', vol: 0.1 }); word('REWIND', p.x, p.y - 30, '#e8c040');
    say('mort', "That'll be a minute. Ten bucks.");
    return;
  }
  die(cause);
}
function die(cause) {
  const p = G.p; if (p.dead) return;
  p.dead = 1; p.vy = -6; p.vx = 0; p.beef = 0; p.w = 10; p.h = 24;
  G.deaths++; G.jar++; G.shake = 5; G.deathCause = cause;
  sfx.die(); boo();
}
function afterDeath() {
  G.lives--;
  const pairs = BOOTH[G.deathCause] || BOOTH.spawn, lines = pick(pairs).slice();
  if (G.deaths % 4 === 0) lines[1] = ['mort', 'Dying is a signature. Yours is on file. In triplicate.'];
  if (G.deaths % 3 === 0) lines.push(['brick', 'Bro. Told you, bro. Expected.']);
  G.dead = { tc: pick(TIMECARDS), lines, t: 0 };
  G.st = 'dead';
}
function respawn() {
  if (G.lives <= 0) { G.st = 'over'; G.stT = 0; playSong(''); return; }
  startPlay();
}

// ---------- the town's spawns ----------
function kill(e, how) {
  if (e.dead) return;
  e.dead = 1; e.vy = -3.5; e.vx = how === 'ram' ? G.p.f * 2.5 : rand(-1, 1);
  confetti(e.x, e.y - 8, 7); sfx.stomp();
  word(how === 'stomp' ? 'POW!' : how === 'gas' ? 'PFFT!' : how === 'zuc' ? 'SPLAT!' : 'BONK!', e.x, e.y - 20, '#ffd23a');
}
function explode(e) {
  e.dead = 1; e.vy = -2; sfx.boom(); G.shake = 7; word('BOOM!', e.x, e.y - 22, '#ff6a3a');
  for (let i = 0; i < 14; i++) part(e.x, e.y - 8, { k: 'dust', vx: rand(-3, 3), vy: rand(-3, 1), life: 34, max: 34, r: rand(3, 6), c: pick(['#ffb03a', '#ff6a3a', '#5a4a4a']) });
  for (const o of G.ents) if (o !== e && o.enemy && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < 34) kill(o, 'boom');
  const p = G.p; if (!p.dead && Math.hypot(p.x - e.x, p.y - p.h / 2 - (e.y - 8)) < 30 && !(p.beef > 0)) hurt('boom');
}
function upEnemy(e) {
  const p = G.p;
  if (e.dead) { e.dead++; e.vy += 0.3; e.x += e.vx; e.y += e.vy; return; }
  if (!onScreen(e, 120)) return;
  e.ph += 0.2;
  if (e.t === 'walker') { e.vx = e.dir * 0.55; }
  else if (e.t === 'hopper') {
    if (e.ground) { e.vx = 0; if (--e.timer <= 0) { e.vy = -5.2; e.vx = (p.x < e.x ? -1 : 1) * 1.3; e.dir = Math.sign(e.vx); e.timer = 55 + Math.random() * 40; } }
  } else if (e.t === 'bzzt') {
    const d = Math.abs(p.x - e.x);
    if (e.arm) { e.vx = 0; if (++e.arm > 48) { explode(e); return; } }
    else if (d < 34 && Math.abs(p.y - e.y) < 30 && !p.dead) { e.arm = 1; sfx.bzzt(); word('BZZT', e.x, e.y - 22, '#ff4040'); }
    else if (d < 130) { e.dir = p.x < e.x ? -1 : 1; e.vx = e.dir * 0.75; } else e.vx = e.dir * 0.4;
  }
  e.vy = Math.min(e.vy + 0.4, 7);
  moveX(e, e.vx); if (e.hitW) e.dir *= -1;
  moveY(e, e.vy);
  if (e.ground && e.t !== 'hopper') { const ax = e.x + e.dir * (e.w / 2 + 2), c = tileAt(Math.floor(ax / TS), Math.floor((e.y + 2) / TS)); if (!SOLID(c) && c !== '=') e.dir *= -1; }
  if (G.arena) { const a = G.L.arena; if (e.x < a.x0 * TS + 8) { e.x = a.x0 * TS + 8; e.dir = 1; } if (e.x > a.x1 * TS - 8) { e.x = a.x1 * TS - 8; e.dir = -1; } }
  if (boxHas(e, 'C', 2) || e.y > G.L.h * TS + 20) { e.dead = 1; sfx.splat(); return; }
  for (const g of G.parts) if (g.k === 'gas' && g.life > 10 && Math.hypot(g.x - e.x, g.y - (e.y - 7)) < g.r + 7) { kill(e, 'gas'); return; }
  if (p.dead || !overlap(p, e)) return;
  if (p.beef > 0) { kill(e, 'ram'); return; }
  if (p.vy > 0 && p.y - p.vy <= e.y - e.h + 6) {
    if (e.arm) { e.dead = 1; confetti(e.x, e.y - 8, 6); sfx.stomp(); word('DEFUSED', e.x, e.y - 22, '#8ff8ff'); } else kill(e, 'stomp');
    p.vy = held.jump ? -6.4 : -4.2; p.combo++;
    if (p.combo >= 3) { addPate(p.combo); word('x' + p.combo, p.x, p.y - 34, '#ffd23a'); if (p.combo === 3) laugh(); }
    return;
  }
  hurt('spawn');
}

// ---------- the boss: a swarm of spawns wearing June's sun hat ----------
function startArena() {
  G.arena = true; const a = G.L.arena;
  G.boss = { x: (a.x0 + 22) * TS, y: -20, vx: 0, vy: 0, w: 34, h: 42, hp: 6, st: 'drop', t: 0, f: -1, inv: 0, hops: 0, tilt: 0, ph: 0 };
  playSong('boss'); G.bossBanner = 170;
  say('hal', 'What is THAT.'); say('nigel', "That, Hal, is June's sun hat. And it is angry.");
}
function upBoss() {
  const b = G.boss; if (!b) return;
  const p = G.p, a = G.L.arena; b.t++; if (b.inv) b.inv--;
  if (b.st === 'dead') {
    const h = G.hat; if (h) { h.t++; if (h.y < h.gy) { h.vy = Math.min(h.vy + 0.05, 0.9); h.y += h.vy; h.x += Math.sin(h.t * 0.06) * 0.8; } else { h.y = h.gy; h.landed = 1; } }
    if (b.t === 90) G.june = { x: a.x1 * TS + 10, y: (G.L.h - 4) * TS, f: -1, ph: 0 };
    if (G.june && h) { const j = G.june, tx = h.x + 16; if (j.x > tx) { j.x -= 0.9; j.ph += 0.2; } else if (h.landed && !j.hat) { j.hat = 1; h.gone = 1; sfx.select(); } }
    if (b.t === 230) runCards(ENDING, () => { G.st = 'clear'; G.stT = 0; sfx.win(); });
    return;
  }
  b.vy = Math.min(b.vy + 0.38, 8);
  moveX(b, b.vx); moveY(b, b.vy);
  const L0 = a.x0 * TS + b.w / 2, R0 = a.x1 * TS - b.w / 2;
  if (b.x < L0) { b.x = L0; b.hitW = 1; } else if (b.x > R0) { b.x = R0; b.hitW = 1; }
  const land = s => { G.shake = s; dust(b.x - 14, b.y, 4); dust(b.x + 14, b.y, 4); sfx.stomp(); };
  if (b.st === 'drop') { if (b.ground) { land(10); b.st = 'idle'; b.t = 0; word('BZZT!', b.x, b.y - 52, '#ff4040'); } }
  else if (b.st === 'idle') {
    b.vx *= 0.8; b.f = p.x < b.x ? -1 : 1;
    if (b.t > Math.max(20, 52 - (6 - b.hp) * 6)) {
      b.t = 0;
      if (b.hp <= 4 && Math.random() < 0.42) { b.st = 'wind'; sfx.bzzt(); word('BZZT!', b.x, b.y - 54, '#ff4040'); }
      else { b.st = 'hop'; b.vy = -7.4; b.vx = clamp((p.x - b.x) / 42, -2.7, 2.7); sfx.beefjump(); }
    }
  } else if (b.st === 'hop') {
    if (b.ground && b.t > 4) { b.vx = 0; land(5); if (++b.hops % 2 === 0) spawnMinis(b); b.st = 'idle'; b.t = 0; }
  } else if (b.st === 'wind') {
    b.vx = 0; b.tilt = Math.sin(b.t * 0.9) * 0.15; if (b.t > 34) { b.st = 'charge'; b.t = 0; b.vx = b.f * 4.3; b.tilt = 0; }
  } else if (b.st === 'charge') {
    if (T % 3 === 0) dust(b.x - b.f * 14, b.y, 1);
    if (b.hitW || b.t > 110) { b.st = 'stun'; b.t = 0; b.vx = -b.f * 1.6; b.vy = -3; land(7); sfx.boom(); word('CLONK', b.x, b.y - 54); }
  } else if (b.st === 'stun') {
    b.vx *= 0.92; b.tilt = 0.35 * b.f; if (b.t > 75) { b.st = 'idle'; b.t = 0; b.tilt = 0; }
  }
  b.hitW = 0;
  if (!p.dead && overlap(p, b)) {
    if (p.vy > 0 && p.y - p.vy <= b.y - b.h + 12) bossHit(1, 'stomp');
    else if (p.beef > 0) { bossHit(1, 'ram'); p.vx = -p.f * 3; p.vy = -4; }
    else if (!b.inv || b.st !== 'stun') hurt('boss');
  }
}
function spawnMinis(b) {
  const alive = G.ents.filter(e => e.enemy && !e.dead).length;
  for (let i = 0; i < 2 && alive + i < 4; i++) {
    const m = mkEnt({ t: 'walker', x: 0, y: 0, id: -1 });
    m.x = b.x + (i ? 12 : -12); m.y = b.y - 20; m.vy = -3; m.dir = i ? 1 : -1;
    G.ents.push(m);
  }
}
function bossHit(n, how) {
  const b = G.boss, p = G.p;
  if (how === 'stomp') p.vy = held.jump ? -7 : -5.2;
  if (b.inv > 0) return;
  b.hp -= n; b.inv = 45; sfx.stomp(); laugh(); G.shake = 5;
  word(pick(['POW!', 'BONK!', 'BZZT!']), b.x, b.y - b.h - 8, '#ffd23a'); confetti(b.x, b.y - 30, 12);
  if (b.hp <= 0) {
    b.st = 'dead'; b.t = 0; G.shake = 12; G.flash = 14; sfx.boom(); setTimeout(() => sfx.rim(), 500); playSong('');
    for (let i = 0; i < 16; i++) part(b.x, b.y - 20, { k: 'bit', vx: rand(-4, 4), vy: rand(-6, -2), life: 90, max: 90, vr: rand(-0.3, 0.3) });
    G.hat = { x: b.x, y: b.y - 50, vy: -2, t: 0, gy: (G.L.h - 4) * TS - 3 };
    for (const e of G.ents) if (e.enemy && !e.dead) kill(e, 'btn');
    say('hal', 'The swarm is down!'); say('nigel', 'And the hat... is floating. Gently. Beautiful.');
  } else say(pick(['hal', 'nigel']), pick(['Right on the hat!', 'Lovely contact.', "He's going after the hat.", 'The couch likes that.', 'That is a lot of spawn for one hat.']));
}

// ---------- the update loop ----------
function upPlay() {
  if (hit.start) { G.st = 'pause'; G.pauseSel = 0; return; }
  G.stT++;
  for (const w of G.ents) if (w.t === 'wagon') { w.ph += 0.012; const nx = w.x0 + (w.x1 - w.x0) * (0.5 - 0.5 * Math.cos(w.ph)); w.dx = nx - w.x; w.x = nx; }
  upPlayer();
  const p = G.p;
  for (const e of G.ents) {
    if (e.enemy) upEnemy(e);
    else if (!p.dead && e.t === 'booth') { if (p.x > e.x && !G.seen['b' + e.id]) { G.seen['b' + e.id] = 1; for (const [w, s] of e.lines) say(w, s); } }
    else if (!p.dead && e.t === 'sign') { if (Math.abs(p.x - e.x) < 22 && Math.abs(p.y - e.y) < 30 && !G.seen['s' + e.id]) { G.seen['s' + e.id] = 1; say(e.who, e.text, 320); if (e.who === 'beef') sfx.bark(); } }
    else if (!p.dead && e.t === 'check') { if (Math.abs(p.x - e.x) < 14 && Math.abs(p.y - e.y) < 30 && !G.checkOn[e.id]) touchCheck(e); }
    else if (!p.dead && !e.dead && e.t !== 'wagon') { if (Math.abs(p.x - e.x) < p.w / 2 + 7 && p.y - p.h < e.y - 1 && p.y > e.y - 17) collect(e); }
  }
  G.ents = G.ents.filter(e => !(e.dead && (e.dead > 60 || !e.enemy)));
  for (const s of G.shots) {
    s.vy += 0.22; s.x += s.vx; s.y += s.vy; s.rot += 0.3; s.life--;
    if (SOLID(tileAt(Math.floor(s.x / TS), Math.floor(s.y / TS))) || s.life <= 0) { s.life = 0; sfx.splat(); for (let i = 0; i < 5; i++) part(s.x, s.y, { k: 'dust', vx: rand(-1.5, 1.5), vy: rand(-2, 0), r: 2, c: '#5aa84a' }); continue; }
    for (const e of G.ents) if (e.enemy && !e.dead && Math.abs(e.x - s.x) < 7 && s.y > e.y - e.h && s.y < e.y) { kill(e, 'zuc'); s.life = 0; break; }
    const b = G.boss; if (s.life && b && b.st !== 'dead' && Math.abs(b.x - s.x) < b.w / 2 && s.y > b.y - b.h && s.y < b.y) { bossHit(1, 'zuc'); s.life = 0; }
  }
  G.shots = G.shots.filter(s => s.life > 0);
  if (!G.arena && !G.boss && p.x > G.L.arena.trigger * TS && !p.dead) startArena();
  upBoss();
  if (G.bonusWait && --G.bonusWait === 0) startBonus();
  upFx(); upCam(false);
  G.fakeA += ((boxHas(p, 'F', 0) ? 0.35 : 1) - G.fakeA) * 0.15;
  if (G.hint) G.hint--;
}
function touchCheck(e) {
  G.checkOn[e.id] = 1; G.check = { x: e.x, y: e.y };
  sfx.stamp(); word('FILED!', e.x, e.y - 46, '#ff5050'); confetti(e.x, e.y - 30, 6);
  if (!G.seen.check) { G.seen.check = 1; say('june', 'Incident report filed. You start here next time. Carry on.'); }
}
function collect(e) {
  const p = G.p; e.dead = 1;
  const first = !G.seen['p' + e.t]; G.seen['p' + e.t] = 1;
  switch (e.t) {
    case 'pate': G.got[e.id] = 1; G.pateGot++; addPate(1); sfx.pate(); if (G.pateGot === 1) say('beef', "Woof. (TRANSLATION: 'Pate. A hundred of those is a life. Leave none.')"); break;
    case 'J': G.got[e.id] = 1; G.J++; sfx.power(); word('J!', e.x, e.y - 20, '#ffd23a'); say('brick', G.J < 3 ? `That's a J, bro. ${G.J} of 3.` : "Three Js. Bro. Come on the show."); if (G.J === 3) G.bonusWait = 70; break;
    case 'note': G.got[e.id] = 1; G.notes++; sfx.power(); say('patch', e.text, 240); break;
    case 'zuc': p.zuc = Math.min(15, p.zuc + 8); sfx.power(); if (first) say('june', 'County zucchini. Won county. Twice. Throw them.'); break;
    case 'cool': p.cool = 3; sfx.power(); if (first) say('gary', '(Gary hands you the cooler. Gary says nothing.)'); break;
    case 'btn': p.btn = 1; sfx.power(); if (first) say('cache', "That's the big red button. Press it when it's bad. Oops in advance."); break;
    case 'min': p.min = 1; sfx.power(); if (first) say('mort', "One minute. If you die, I take you back. Ten bucks. You'll need it, meat."); break;
    case 'sock': toBeef(); break;
  }
}
function upFx() {
  for (const q of G.parts) { q.life--; q.x += q.vx; q.y += q.vy; q.rot += q.vr; if (q.k === 'paper' || q.k === 'can' || q.k === 'bit') q.vy += 0.15; if (q.k === 'gas') { q.r += 0.25; q.vx *= 0.96; q.vy *= 0.9; } if (q.k === 'dust') { q.vx *= 0.94; q.vy *= 0.94; } }
  G.parts = G.parts.filter(q => q.life > 0); if (G.parts.length > 260) G.parts.splice(0, G.parts.length - 260);
  for (const w of G.words) { w.t++; w.y -= 0.35; } G.words = G.words.filter(w => w.t < 55);
  if (G.cap.length) { if (++G.capT > G.cap[0].dur) { G.cap.shift(); G.capT = 0; } }
  if (G.shake) G.shake = Math.max(0, G.shake - 0.4); if (G.flash) G.flash--;
}
function upCam(snap) {
  const p = G.p, L = G.L;
  const tx = G.arena ? L.arena.x0 * TS : clamp(p.x - VW / 2 + p.f * 30, 0, L.w * TS - VW);
  const ty = clamp(p.y - 150, 0, L.h * TS - VH);
  if (snap) { G.cam.x = tx; G.cam.y = ty; } else { G.cam.x += (tx - G.cam.x) * 0.12; G.cam.y += (ty - G.cam.y) * 0.1; }
}

// ---------- WHO'S THAT J? ----------
const J_OPTS = ['zeke', 'mort', 'glenn'];
function startBonus() {
  const pool = J_CLUES.slice(), q = [];
  while (q.length < 3) q.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  G.bonus = { q, i: 0, sel: 0, res: null, t: 0, score: 0 }; G.st = 'bonus'; playSong('title'); sfx.win();
}
function upBonus() {
  const b = G.bonus; b.t++;
  if (!b.res) {
    if (hit.left) { b.sel = (b.sel + 2) % 3; sfx.select(); }
    if (hit.right) { b.sel = (b.sel + 1) % 3; sfx.select(); }
    let ch = hit.n1 ? 0 : hit.n2 ? 1 : hit.n3 ? 2 : -1;
    if (hit.tap && TAP) for (let i = 0; i < 3; i++) { const x = 45 + i * 135; if (TAP.x > x && TAP.x < x + 120 && TAP.y > 168 && TAP.y < 232) ch = i; }
    if (ch < 0 && b.t > 20 && (hit.jump || hit.throw)) ch = b.sel;
    if (ch >= 0) {
      b.sel = ch; const who = b.q[b.i][1], ok = J_OPTS[ch] === who;
      b.res = { ok, who }; b.t = 0;
      if (ok) { b.score++; addPate(25); laugh(); sfx.win(); } else { sfx.wrong(); boo(); }
    }
  } else if (b.t > 30 && (hit.jump || hit.throw || hit.tap || hit.start)) {
    b.i++; b.res = null; b.t = 0;
    if (b.i >= 3) { G.st = 'play'; playSong(G.arena ? 'boss' : 'play'); say('brick', `${b.score} of 3. That's the show, bro. Nobody knows what a J is.`); }
  }
}

// ---------- the other states ----------
function upCards() {
  const c = G.cards[G.cardI]; G.cardT++;
  const full = c.text ? c.text.length : 0, shown = Math.floor(G.cardT * 1.3);
  if (c.text && shown < full && G.cardT % 3 === 0) sfx.blip();
  if (hit.start) { G.st = ''; G.cardsDone(); return; }
  if (hit.jump || hit.throw || hit.tap) {
    if (c.text && shown < full) G.cardT = Math.ceil(full / 1.3) + 1;
    else if (++G.cardI >= G.cards.length) { G.st = ''; G.cardsDone(); }
    else { G.cardT = 0; cardSound(G.cards[G.cardI]); }
  }
}
function upPause() {
  if (hit.start || hit.jump) { G.st = 'play'; return; }
  if (hit.btn) { G.st = 'title'; playSong('title'); return; }
  if (hit.tap && TAP) { if (TAP.y > 168 && TAP.y < 196) { if (TAP.x < VW / 2) G.st = 'play'; else { G.st = 'title'; playSong('title'); } } }
}
function step() {
  pollPad(); T++; BF = Math.floor(T / 8);
  if (hit.mute) setMute(!muted);
  G.stT++;
  switch (G.st) {
    case 'title': if (hit.jump || hit.tap || hit.start || hit.throw) { audioInit(); newGame(); } else playSong('title'); break;
    case 'cards': upCards(); break;
    case 'ep': if (G.stT > 150 || ((hit.jump || hit.tap || hit.start) && G.stT > 20)) startPlay(); break;
    case 'play': upPlay(); break;
    case 'pause': upPause(); break;
    case 'dead': G.dead.t++; if (G.dead.t === 34) sfx.bleep(); if (G.dead.t > 270 || ((hit.jump || hit.tap || hit.start) && G.dead.t > 40)) respawn(); break;
    case 'bonus': upBonus(); break;
    case 'over': if (G.stT > 40 && (hit.jump || hit.tap || hit.start)) { G.lives = 5; G.got = {}; G.checkOn = {}; G.pateGot = 0; G.J = 0; G.notes = 0; G.pate = 0;
      G.check = { x: G.L.start.x * TS + 8, y: (G.L.start.y + 1) * TS }; startPlay(); } break;
    case 'clear': if (G.stT > 40 && (hit.jump || hit.tap || hit.start)) { G.st = 'nobody'; G.stT = 0; bark2(); } break;
    case 'nobody': if (G.stT > 40 && (hit.jump || hit.tap || hit.start)) { G.st = 'title'; G.stT = 0; } break;
  }
  clearHits();
}
function bark2() { sfx.bark(); laugh(); }
