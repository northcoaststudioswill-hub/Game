// ---- v3.2: pickups and party gags in the minigames ----
// Junk drops onto the stage every few seconds in the fighting and ring-out games:
//   silly weapons (squeaky hammer, pool noodle, fly swatter) that replace your punch for a few swings,
//   body power-ups for 7 seconds (GIANT, TINY, IRON, SPRING),
//   and party gags (a slippery puddle, a whoopee cushion, a confetti cannon).
// Walk over an item to grab it. CPUs go for items too.
const PICKUP_GAMES = new Set(['brawl', 'mug', 'joust', 'fan', 'sumo', 'quake', 'fence', 'soap', 'stapler', 'glue']);
const PU = {
  // weapons: they use the same weapon fields the Drawer Brawl pen, ruler and eraser use
  hammer: { type: 'weapon', label: 'SQUEAKY HAMMER', col: '#ff5d5d', reach: 30, pow: 330, daze: 2, uses: 4, snd: 'squeak', words: ['SQUEAK!', 'BONK!', 'HONK!'],
    build: () => { const m = new THREE.Group(); mk(new THREE.CylinderGeometry(0.06, 0.06, 1.0, 10), mat('#f2c230', { cc: 0.6 }), 0, 0, 0, m); const h = mk(new THREE.CylinderGeometry(0.26, 0.26, 0.6, 18), mat('#ff5d5d', { cc: 1, r: 0.3 }), 0, 0.55, 0, m); h.rotation.z = Math.PI / 2; return m; } },
  noodle: { type: 'weapon', label: 'POOL NOODLE', col: '#3fd17a', reach: 70, pow: 210, daze: 0.8, wide: true, uses: 6, snd: 'noodle', words: ['FWUMP!', 'BOING!', 'SPLOOF!'],
    build: () => { const m = new THREE.Group(); mk(new THREE.CylinderGeometry(0.13, 0.13, 2.0, 12), mat('#3fd17a', { r: 0.8, cc: 0 }), 0, 0.4, 0, m); return m; } },
  swatter: { type: 'weapon', label: 'FLY SWATTER', col: '#3d7be0', reach: 44, pow: 120, daze: 1.6, uses: 8, snd: 'swat', words: ['SWAT!', 'THWAP!', 'SMACK!'],
    build: () => { const m = new THREE.Group(); mk(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 8), mat('#d9d4c8'), 0, 0, 0, m); mk(roundedBox(0.5, 0.55, 0.04, 0.05), mat('#3d7be0', { r: 0.6 }), 0, 0.72, 0, m); return m; } },
  // body power-ups (seconds)
  giant: { type: 'body', label: 'GIANT!', col: '#ff9a2a', t: 7, scale: 1.55, spd: 0.85, kb: 0.45, pow: 1.5, r: 1.4 },
  tiny: { type: 'body', label: 'TINY!', col: '#8ab4ff', t: 7, scale: 0.62, spd: 1.4, kb: 1.4, pow: 0.8, r: 0.7 },
  iron: { type: 'body', label: 'IRON!', col: '#a9b2bd', t: 7, scale: 1, spd: 0.75, kb: 0.12, pow: 1.3, r: 1 },
  spring: { type: 'body', label: 'SPRING!', col: '#7dff8a', t: 7, scale: 1, spd: 1.1, kb: 1, pow: 1, r: 1, jump: 1.7 },
  // party gags
  puddle: { type: 'gag', label: 'SLIPPY PUDDLE', col: '#5ec8ff' },
  whoopee: { type: 'gag', label: 'WHOOPEE CUSHION', col: '#ff7ab0' },
  confetti: { type: 'gag', label: 'CONFETTI CANNON', col: '#ffd24a' },
};
const BODY_LOOK = { giant: '#ff9a2a', tiny: '#8ab4ff', iron: '#a9b2bd', spring: '#7dff8a' };
SFX.squeak = () => { tone(1500, 0.08, 'square', 0.04, 600); tone(900, 0.12, 'square', 0.04, -300, 0.07); };
SFX.noodle = () => { noise(0.12, 0.08, 600); tone(220, 0.15, 'sine', 0.06, 160); };
SFX.swat = () => { noise(0.05, 0.1, 5000); tone(2400, 0.03, 'square', 0.03); };
SFX.pffft = () => { for (let i = 0; i < 6; i++) tone(rand(80, 140), 0.08, 'sawtooth', 0.05, rand(-40, 40), i * 0.06); };
SFX.pop = () => { noise(0.08, 0.12, 1200); tone(600, 0.1, 'triangle', 0.05, 600); };

function puBase(g) { let s = 0, n = 0; for (const u of g.us) if (u.lastY != null && u.out < 0 && u.alive) { s += u.lastY; n++; } return n ? s / n : 0; }
function puSpawnSpot(g) {
  for (let k = 0; k < 40; k++) {
    const a = rand(0, Math.PI * 2), r = rand(0, 520), x = g.CX + Math.cos(a) * r, y = g.CY + Math.sin(a) * r * 0.8;
    if (g.edgeDist({ x, y }) < 110) continue;
    if (g.us.some(u => u.alive && u.out < 0 && Math.hypot(u.x - x, u.y - y) < 90)) continue;
    return [x, y];
  }
  return null;
}
function pickupTick(g, dt) {
  if (!g.mid || !PICKUP_GAMES.has(g.mid) || !g.edgeDist || g.done || !g.world) return;
  if (g.pu == null) { g.pu = { items: [], gags: [], next: 4 }; }
  const P = g.pu;
  P.next -= dt;
  if (P.next <= 0 && P.items.length < (g.mod === 'rain' ? 6 : 3)) {
    P.next = g.mod === 'rain' ? rand(1.8, 2.8) : rand(6, 9);
    let kinds = Object.keys(PU); if (g.mid === 'brawl') kinds = kinds.filter(k => PU[k].type !== 'weapon');   // Drawer Brawl has its own weapons
    const kind = pick(kinds), spot = puSpawnSpot(g);
    if (spot) {
      const K = PU[kind], mesh = K.build ? K.build() : puOrb(K);
      if (K.build) mesh.rotation.z = Math.PI / 2;
      g.world.scene.add(mesh); P.items.push({ kind, x: spot[0], y: spot[1], mesh, t: 0 });
      g.world.puffs.add(new THREE.Vector3((spot[0] - g.CX) * S3, puBase(g) + 0.3, (spot[1] - g.CY) * S3), { n: 8, col: K.col, glow: K.col, size: 0.08, spread: 1.4, up: 1.6 });
      tone(880, 0.06, 'triangle', 0.03); tone(1320, 0.08, 'triangle', 0.03, 0, 0.06);
    }
  }
  const base = puBase(g);
  // items bob and spin; anyone walking over one takes it
  for (const it of P.items.slice()) {
    it.t += dt; it.mesh.position.set((it.x - g.CX) * S3, base + 0.35 + Math.sin(T * 3 + it.x) * 0.08 + Math.max(0, 1.5 - it.t * 6), (it.y - g.CY) * S3); it.mesh.rotation.y += dt * 1.5;
    if (g.edgeDist({ x: it.x, y: it.y }) < 10) { g.world.scene.remove(it.mesh); P.items.splice(P.items.indexOf(it), 1); continue; }   // the stage shrank under it
    for (const u of g.us) {
      if (!u.alive || u.out >= 0 || u.heldBy || u.hang > 0 || u.z > 0 || u.falling || !u.toy) continue;
      if (Math.hypot(it.x - u.x, it.y - u.y) > 44) continue;
      const K = PU[it.kind];
      if (K.type === 'weapon' && (u.weapon || u.holding)) continue;
      P.items.splice(P.items.indexOf(it), 1); puTake(g, u, it); break;
    }
  }
  // body power-ups wear off; weapons break
  for (const u of g.us) {
    if (u.pw) { u.pw.t -= dt; puApply(u, u.pw.t > 0 ? PU[u.pw.kind] : null); if (u.pw.t <= 0) { u.pw = null; popText(g, u, 'BACK TO NORMAL', '#e9e4ff', 0.6); } }
    else if (u.puBase) puApply(u, null);       // easing back to normal size
    if (u.weapon && u.weapon.pu && (u.weapon.uses <= 0 || u.out >= 0)) { u.toy.root.remove(u.weapon.mesh); u.weapon = null; if (u.out < 0) { sfx('no'); popText(g, u, 'IT BROKE!', '#e9e4ff', 0.6); } }
  }
  // gags on the floor: puddles and whoopee cushions
  for (const gg of P.gags.slice()) {
    gg.t -= dt; gg.mesh.position.set((gg.x - g.CX) * S3, base + 0.03, (gg.y - g.CY) * S3);
    if (gg.t <= 0 || g.edgeDist({ x: gg.x, y: gg.y }) < 0) { g.world.scene.remove(gg.mesh); P.gags.splice(P.gags.indexOf(gg), 1); continue; }
    for (const u of g.us) {
      if (!u.alive || u.out >= 0 || u.heldBy || u.hang > 0 || u.z > 0 || u.falling || u === gg.by && gg.age < 0.6) continue;
      if (Math.hypot(gg.x - u.x, gg.y - u.y) > gg.r) continue;
      if (gg.kind === 'puddle' && !(u.slipT > 0.3)) {
        const m = Math.hypot(u.mvx, u.mvy) || 1; u.slipT = 1.3; u.kx += u.mvx / m * 260; u.ky += u.mvy / m * 260; if (u.toy) toyAct(u.toy, 'spin');
        popText(g, u, pick(['WHOOPS!', 'WHOA!', 'SLIIIP!']), '#9fd8ff', 0.8); sfx('whoosh'); babble(u.char, 2);
      }
      if (gg.kind === 'whoopee' && !gg.used) {
        gg.used = true; gg.t = 0.4; sfx('pffft'); crowd('laugh'); popText(g, u, 'PFFFFT!', '#ff7ab0', 1.2); u.z = 2; u.vz = 520; u.stun = Math.max(u.stun, 0.4);
        for (const v of g.us) if (v !== u && v.toy && v.alive && v.out < 0) { emote(v.toy, 'cheer', 0.9); if (Math.random() < 0.4) popText(g, v, pick(['HAHA!', 'EWW!', 'WHO DID THAT?']), COLORS[v.seat], 0.6); }
      }
    }
    gg.age = (gg.age || 0) + dt;
  }
}
// a glowing capsule with the power-up's colour (for the body power-ups and gags)
function puOrb(K) {
  const m = new THREE.Group();
  mk(new THREE.SphereGeometry(0.32, 16, 12), mat(K.col, { em: K.col, ei: 0.5, cc: 1, r: 0.2 }), 0, 0, 0, m);
  const ring = mk(new THREE.TorusGeometry(0.42, 0.04, 8, 28), mat('#ffffff', { em: '#ffffff', ei: 0.6 }), 0, 0, 0, m); ring.rotation.x = Math.PI / 2;
  return m;
}
function puTake(g, u, it) {
  const K = PU[it.kind]; window.__pickups = (window.__pickups || 0) + 1; recU(u, 'pickups');
  popText(g, u, K.label, K.col, 0.9); tone(660, 0.06, 'square', 0.03); tone(990, 0.1, 'square', 0.03, 0, 0.05);
  if (K.type === 'weapon') {
    u.weapon = { kind: it.kind, reach: K.reach, pow: K.pow, daze: K.daze, wide: K.wide, uses: K.uses, mesh: it.mesh, snd: K.snd, words: K.words, pu: true };
    g.world.scene.remove(it.mesh); u.toy.root.add(it.mesh); it.mesh.position.set(0.38, 0.95, 0.35); it.mesh.rotation.set(1.2, 0, 0);
    return;
  }
  g.world.scene.remove(it.mesh);
  if (K.type === 'body') { u.pw = { kind: it.kind, t: K.t }; babble(u.char, 4); if (u.toy) toySquash(u.toy, -1); return; }
  // gags
  if (it.kind === 'puddle') {
    // three slippery puddles splash out around you (you're safe from your own for a moment)
    for (let k = 0; k < 3; k++) { const a = rand(0, 7), d = rand(70, 150), x = u.x + Math.cos(a) * d, y = u.y + Math.sin(a) * d; if (g.edgeDist({ x, y }) < 20) continue; puGag(g, 'puddle', x, y, u); }
    sfx('whoosh');
  } else if (it.kind === 'whoopee') {
    // hidden behind you, waiting for someone to sit on it
    puGag(g, 'whoopee', u.x - u.face[0] * 60, u.y - u.face[1] * 60, u);
  } else if (it.kind === 'confetti') {
    sfx('pop'); SHAKE = Math.max(SHAKE, 8); g.confetti = 1.4;
    for (const c of ['#ff5d8f', '#ffd24a', '#7dff8a', '#8ab4ff', '#ffffff']) g.world.puffs.add(new THREE.Vector3((u.x - g.CX) * S3, (u.lastY || 0) + 1.2, (u.y - g.CY) * S3), { n: 10, col: c, glow: c, size: 0.08, spread: 5, up: 4, life: 1.2 });
    for (const v of g.us) { if (v === u || !v.alive || v.out >= 0 || v.heldBy || v.hang > 0) continue; const dx = v.x - u.x, dy = v.y - u.y, d = Math.hypot(dx, dy) || 1; if (d < 200) { shove(v, dx / d * 420, dy / d * 420, u); v.stun = Math.max(v.stun, 0.35); popText(g, v, 'SURPRISE!', '#ffd24a', 0.7); } }
  }
}
function puGag(g, kind, x, y, by) {
  const m = kind === 'puddle' ? mk(new THREE.CylinderGeometry(0.55, 0.55, 0.03, 24), mat('#5ec8ff', { op: 0.75, r: 0.05, cc: 1 }), 0, 0, 0, g.world.scene, false)
    : (() => { const s = mk(new THREE.SphereGeometry(0.34, 16, 10), mat('#ff7ab0', { r: 0.5, cc: 0.4 }), 0, 0, 0, g.world.scene); s.scale.set(1, 0.35, 1); return s; })();
  g.pu.gags.push({ kind, x, y, mesh: m, t: kind === 'puddle' ? 10 : 14, r: kind === 'puddle' ? 34 : 30, by, age: 0 });
}
// body power-ups: scale the toy and its stats (from the stats it started the game with)
function puApply(u, K) {
  if (!u.puBase) u.puBase = { spd: u.spd || 1, kb: u.kb || 1, pow: u.pow || 1, r: u.r, sc: u.toy ? u.toy.root.scale.x : 1.35 };
  const B = u.puBase, s = K || { scale: 1, spd: 1, kb: 1, pow: 1, r: 1 };
  u.spd = B.spd * s.spd; u.kb = B.kb * s.kb; u.pow = B.pow * s.pow; u.r = B.r * s.r; u.pwJump = s.jump || 1;
  if (u.toy && !(u.fs && !u.fs.done)) { const want = B.sc * s.scale, cur = u.toy.root.scale.x; u.toy.root.scale.setScalar(cur + (want - cur) * 0.2); }
}
// CPUs: go for an item when it's close and nothing better is going on
function pickupCpu(g, u, c) {
  if (!g.pu || !g.pu.items.length || u.holding || u.ko > 0) return;
  let best = null, bd = 230;
  for (const it of g.pu.items) { if (PU[it.kind].type === 'weapon' && u.weapon) continue; const d = Math.hypot(it.x - u.x, it.y - u.y); if (d < bd) { bd = d; best = it; } }
  if (!best || ((u.seat * 7 + Math.floor(g.t / 2)) % 3 === 0)) return;     // not every CPU, not all the time
  const dx = best.x - u.x, dy = best.y - u.y, d = bd || 1; c.x = dx / d; c.y = dy / d;
}
// labels over items, the confetti screen, and a glow ring for powered-up toys
function pickupDraw(g) {
  if (!g.pu) return;
  for (const it of g.pu.items) { const [sx, sy] = toScreen(it.mesh.position.clone().setY(it.mesh.position.y + 0.8)); txt(PU[it.kind].label, sx, sy, 13, PU[it.kind].col, 'center', 4); }
  for (const u of g.us) {
    if (!u.pw || !u.toy || !u.alive || u.out >= 0) continue;
    const q = u.toy.root.position, [sx, sy] = toScreen(new THREE.Vector3(q.x, q.y + 0.05, q.z)), col = BODY_LOOK[u.pw.kind];
    ctx.save(); ctx.globalAlpha = 0.5 + 0.3 * Math.sin(T * 10); ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.beginPath(); ctx.ellipse(sx, sy, 46 * (u.r / 24), 16 * (u.r / 24), 0, 0, 7); ctx.stroke(); ctx.restore();
    const [lx, ly] = toScreen(new THREE.Vector3(q.x, q.y + 2.6 * (u.r / 24), q.z)); txt(PU[u.pw.kind].label.replace('!', '') + ' ' + Math.ceil(u.pw.t), lx, ly, 12, col, 'center', 3);
  }
  if (g.confetti > 0) {
    g.confetti -= 1 / 60; const a = Math.min(1, g.confetti);
    ctx.save(); ctx.globalAlpha = a;
    for (let i = 0; i < 70; i++) { const x = (i * 97.3 + T * 40 * (1 + i % 3)) % W, y = ((i * 53.1) + (1.4 - g.confetti) * 420 * (1 + (i % 4) * 0.3)) % H; ctx.fillStyle = ['#ff5d8f', '#ffd24a', '#7dff8a', '#8ab4ff', '#ffffff'][i % 5]; ctx.save(); ctx.translate(x, y); ctx.rotate(T * 3 + i); ctx.fillRect(-7, -4, 14, 8); ctx.restore(); }
    ctx.restore();
  }
}
