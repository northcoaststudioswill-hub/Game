// ---- v4.0: real physics bodies for the fighters (Drawer Brawl first) ----
// Every toy is a real physics body: a heavy ball the player steers with forces. It speeds up and skids to a stop,
// gets launched on arcs by hits and throws, bounces off walls, props and other toys, and falls off real edges.
// The game rules still read and write u.x / u.y (pixels) like before: each frame the body's position is read into
// them, and anything the rules move themselves (holds, ledges, respawns, walls) is written back into the body.
const RUN_GROUP = 1024;
// the games that use physics bodies (Drawer Brawl builds its own colliders; the rest get a floor plate under each toy)
const PHYS_GAMES = new Set(['joust', 'sling', 'fidget', 'soap', 'stapler', 'glue', 'mug', 'fan', 'sumo', 'quake', 'fence', 'vacuum', 'avalanche', 'shelf', 'rush', 'dodge', 'potato']);
const PRUN = { GZ: Math.sqrt(PH.GRAV / 34) };      // old jumps were in pixels with 1700 px/s² gravity: scale launches to match

function physRunInit(g, o = {}) {
  const W = physWorld(g.world), R = 0.48, top = o.top ?? 0;
  const runMat = new CANNON.Material('runner'), arenaMat = new CANNON.Material('arena');
  W.addContactMaterial(new CANNON.ContactMaterial(runMat, arenaMat, { friction: 0, restitution: 0.12 }));
  W.addContactMaterial(new CANNON.ContactMaterial(runMat, runMat, { friction: 0, restitution: 0.55 }));    // toys bounce off each other
  const thrownMat = new CANNON.Material('thrown');                                      // a thrown toy: bouncy off walls and other toys
  W.addContactMaterial(new CANNON.ContactMaterial(thrownMat, arenaMat, { friction: 0, restitution: 0.72 }));
  W.addContactMaterial(new CANNON.ContactMaterial(thrownMat, runMat, { friction: 0, restitution: 0.6 }));
  g.pr = { W, R, top, runMat, arenaMat, thrownMat, bumpT: new Map() };
  const add = (shape, x, y, z, rot) => { const b = new CANNON.Body({ mass: 0, material: arenaMat, collisionFilterGroup: ARENA_GROUP, collisionFilterMask: RUN_GROUP | PROP_GROUP }); b.addShape(shape); b.position.set(x, y, z); if (rot) b.quaternion.setFromEuler(...rot); W.addBody(b); return b; };
  g.pr.box = (cx, cy, cz, hx, hy, hz) => add(new CANNON.Box(new CANNON.Vec3(hx, hy, hz)), cx, cy, cz);
  g.pr.cyl = (x, z, r, h, y0 = top) => add(new CANNON.Cylinder(r, r, h, 16), x, y0 + h / 2, z);
  for (const c of o.colliders || []) g.pr.box(...c);
  for (const ob of g.obstacles || []) g.pr.cyl((ob.x - g.CX) * S3, (ob.y - g.CY) * S3, ob.r * S3 * 0.9, 1.4);
  g.pr.generic = !!o.generic;
  for (const u of g.us) {
    const w = (TRAITS[u.char] || [3, 3, 3, 3])[2], mass = 0.6 + 0.25 * w;                // Weight 1..5: heavy toys win collisions
    const pb = 2048 << u.seat;                                                            // its own floor plate collides with it alone
    const b = new CANNON.Body({ mass, material: runMat, fixedRotation: true, linearDamping: 0.02, collisionFilterGroup: RUN_GROUP | pb, collisionFilterMask: RUN_GROUP | ARENA_GROUP | PROP_GROUP | pb });
    if (g.pr.generic) { const pl = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, material: arenaMat, collisionFilterGroup: pb, collisionFilterMask: pb }); pl.addShape(new CANNON.Box(new CANNON.Vec3(0.9, 0.5, 0.9))); pl.position.set((u.x - g.CX) * S3, top - 0.5, (u.y - g.CY) * S3); W.addBody(pl); u.plate = pl; }   // already under it during the countdown
    b.addShape(new CANNON.Sphere(R)); b.position.set((u.x - g.CX) * S3, top + R + 0.02, (u.y - g.CY) * S3); W.addBody(b);
    b.u = u; u.pb = b; u._px = u.x; u._py = u.y;
    b.addEventListener('collide', e => physRunBump(g, b, e));
  }
}
// start of each runner's turn: where its body really is
function physRunRead(g, u) {
  const b = u.pb; if (!b || b.parked) return;
  if (g.pr.generic && (!g.edgeDist || g.edgeDist(u) > 0) && b.position.y < physSurf(g, u) - 0.3) { b.position.y = physSurf(g, u) + g.pr.R; b.velocity.y = 0; }   // never stuck under its own floor
  u.x = g.CX + b.position.x / S3; u.y = g.CY + b.position.z / S3;
  if (u.syncK) { u.syncK = false; u.kx = b.velocity.x / S3; u.ky = b.velocity.z / S3; u.mvx = u.mvy = 0; }   // after a bounce: keep going the new way
  u.z = Math.max(0, (b.position.y - g.pr.R - physSurf(g, u)) / S3);
  if (u.z < 3) u.z = 0;
  u._px = u.x; u._py = u.y;
}
// the movement step: steer toward the wanted speed (quick on the ground, little control in the air), launches from u.vz
// the ground under a toy: the game's own stage height there (tilting, stepping up onto a mug...), or nothing past an edge
function physSurf(g, u) { return g.pr.generic ? (u.lastY ?? g.pr.top) : g.pr.top; }
function physPlate(g, u) {
  const pl = u.plate, b = u.pb; if (!pl) return;
  const over = !g.edgeDist || g.edgeDist(u) > -4;
  pl.position.set(b.position.x, over ? physSurf(g, u) - 0.5 : -500, b.position.z); pl.velocity.set(0, 0, 0);
}
function physRunDrive(g, u, dt) {
  const b = u.pb, P = g.pr; if (!b || b.parked) return;
  physPlate(g, u);
  b.material = u.wasThrown > 0.15 ? P.thrownMat : P.runMat;                 // thrown: it bounces
  const ground = b.position.y - P.R - physSurf(g, u) < 0.06 && b.velocity.y < 1.5;
  if (u.glide && !ground && b.velocity.y < -2.2) b.velocity.y = -2.2;       // Moth gliding down
  if (u.slam && !ground) { b.velocity.y = Math.min(b.velocity.y, -17); b.velocity.x *= 0.8; b.velocity.z *= 0.8; }   // a ground pound drives straight down
  if (u.floatT > 0) { u.floatT -= dt; if (!ground && b.velocity.y < 0) b.velocity.y *= 0.88; }
  if (u.vz > 0) { b.velocity.y = Math.max(b.velocity.y, u.vz * S3 * PRUN.GZ); u.vz = 0; u.wasAir = true; }    // jumps, throws, pops
  const wx = (u.mvx + u.kx) * S3, wz = (u.mvy + u.ky) * S3;
  const vx = b.velocity.x, vz = b.velocity.z, sp = Math.hypot(wx, wz), cur = Math.hypot(vx, vz);
  // momentum: speed up over a moment, skid to a stop, turn with a little drift; in the air, barely any control
  const acc = (ground ? (sp < cur * 0.6 ? 7 : 11) : 1.4) * (g.prGrip ?? 1);   // prGrip < 1: slidey (a tape roll keeps rolling)
  b.velocity.x += (wx - vx) * Math.min(1, acc * dt); b.velocity.z += (wz - vz) * Math.min(1, acc * dt);
  if (ground && cur > 4 && sp < 1) u.skidT = 0.25;
  // landing (the same effects the old jump code had)
  if (u.wasAir && ground && b.velocity.y <= 0.5) {
    u.wasAir = false;
    if (u.pound) { poundLand(g, u); u.lastVy = 0; if (u.vz > 0) { u.wasAir = true; return; } }
    const imp = -(u.lastVy || 0) / S3 / PRUN.GZ;
    if (u.springLand) { u.springLand = false; springLand(g, u); }
    if (u.toy) toySquash(u.toy, clamp(imp / 450, 0.6, 2));
    if (u.kicked) { u.stun = Math.max(u.stun, 0.6); u.knock = [-u.face[0], -u.face[1]]; }
    u.jumping = false; u.kicked = false;
    if (imp > 420) { u.stun = Math.max(u.stun, 0.5); SHAKE = Math.max(SHAKE, 5); g.world.puffs.add(new THREE.Vector3(b.position.x, P.top + 0.2, b.position.z), { n: 10, col: '#f6ead2', size: 0.13, spread: 2, up: 1.5 }); sfx('bump'); }
    u.kx *= 0.4; u.ky *= 0.4;
  }
  if (!ground) u.wasAir = true;
  u.lastVy = b.velocity.y;
}
// after the rules ran: anything they moved by hand goes into the body; held, hanging, out and frozen toys are parked
function physRunPost(g) {
  if (!g.pr) return;
  for (const u of g.us) {
    const b = u.pb; if (!b) continue;
    const park = !u.alive || u.out >= 0 || u.falling || u.heldBy || u.hang > 0;
    if (park) {
      if (!b.parked) { b.parked = true; b.collisionResponse = false; b.type = CANNON.Body.KINEMATIC; b.updateMassProperties(); }
      b.velocity.set(0, 0, 0);
      b.position.set((u.x - g.CX) * S3, physSurf(g, u) + g.pr.R + (u.heldBy ? (u.ko > 0 ? 2 : GS(u.heldBy).lift) : u.hang > 0 ? -1.2 : 0), (u.y - g.CY) * S3);
      if (u.plate) u.plate.position.y = -500;
      if (!u.alive || u.out >= 0) b.position.y = -60;
      continue;
    }
    if (b.parked) {                                   // back in play (released, climbed up, respawned)
      b.parked = false; b.collisionResponse = true; b.type = CANNON.Body.DYNAMIC; b.mass = 0.6 + 0.25 * (TRAITS[u.char] || [3, 3, 3])[2]; b.updateMassProperties();
      b.position.set((u.x - g.CX) * S3, physSurf(g, u) + g.pr.R + (u.vz > 0 ? 0.6 : 0.02), (u.y - g.CY) * S3); physPlate(g, u); b.velocity.set(u.kx * S3, 0, u.ky * S3);
      u._px = u.x; u._py = u.y; continue;
    }
    if (Math.abs(u.x - u._px) > 0.5 || Math.abs(u.y - u._py) > 0.5) { b.position.x = (u.x - g.CX) * S3; b.position.z = (u.y - g.CY) * S3; u._px = u.x; u._py = u.y; }
    physPlate(g, u);
  }
}
// bump fights: a hard run-in is a real collision. The heavier toy wins; a fast hit knocks the other one over
function physRunBump(g, b, e) {
  const o = e.body; if (!b.u || g.done) return;
  if (!o.u) { thrownWall(g, b.u, e); const rel = Math.abs(e.contact.getImpactVelocityAlongNormal()), ny = e.contact.ni.y;
    if (rel > 4 && Math.abs(ny) < 0.7 && !((b.u.sndT || 0) > g.t)) { b.u.sndT = g.t + 0.2; impactSnd(rel, o.mass > 0 ? 'prop' : 'wall'); }   // toys knocking into walls and props make a sound to match
    return; }
  if (thrownHit(g, b.u, o.u, b, e) || thrownHit(g, o.u, b.u, o, e)) return;
  if (b.u.heldBy || o.u.heldBy || b.u.holding === o.u || o.u.holding === b.u) return;   // a carried toy never bumps its carrier
  if (g.onBump) { const k = Math.min(b.u.seat, o.u.seat) + '-' + Math.max(b.u.seat, o.u.seat); if ((g.pr.bumpT.get(k) || 0) > g.t) return; g.pr.bumpT.set(k, g.t + 0.3); return g.onBump(b.u, o.u, b, o); }   // a game with its own crash rules (Joust)
  const u = b.u, v = o.u, key = u.seat < v.seat ? u.seat + '-' + v.seat : v.seat + '-' + u.seat;
  if ((g.pr.bumpT.get(key) || 0) > g.t) return;
  const rel = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (rel < 4) return;
  g.pr.bumpT.set(key, g.t + 0.35);
  let lose = b.mass < o.mass ? u : o.mass < b.mass ? v : (Math.hypot(b.velocity.x, b.velocity.z) < Math.hypot(o.velocity.x, o.velocity.z) ? u : v), win = lose === u ? v : u;
  const ram = u.edgeT > 0.3 ? u : v.edgeT > 0.3 ? v : null;                  // Coin rolling on its edge is a battering ram
  if (ram) { win = ram; lose = ram === u ? v : u; }
  const nx = lose.x - win.x, ny = lose.y - win.y, d = Math.hypot(nx, ny) || 1;
  impactSnd(rel, 'toy'); SHAKE = Math.max(SHAKE, 3 + rel * 0.6); if (rel > 7) meatHit(rel / 6);   // the bump's sound comes from how hard they met
  for (const t of [u.toy, v.toy]) if (t) toySquash(t, 0.4 + rel * 0.05);
  g.world.puffs.add(new THREE.Vector3((u.x + v.x) / 2 * S3 - g.CX * S3, g.pr.top + 0.6, (u.y + v.y) / 2 * S3 - g.CY * S3), { n: 6 + rel, col: '#fff6e0', size: 0.11, spread: 2 + rel * 0.2, up: 1.6 });
  if ((rel > 7 || (ram && rel > 3)) && !(lose.ko > 0)) {
    if (ram) { popText(g, ram, 'COIN RAM!', '#ffd24a', 0.8); lose.kx += (lose.x - win.x) / (Math.hypot(lose.x - win.x, lose.y - win.y) || 1) * 420; lose.ky += (lose.y - win.y) / (Math.hypot(lose.x - win.x, lose.y - win.y) || 1) * 420; }
    lose.stun = Math.max(lose.stun, 0.45 + rel * 0.03); lose.knock = [nx / d, ny / d]; lose.lastHit = { u: win, t: T }; lose.vz = Math.max(lose.vz || 0, 120 + rel * 18);
    popText(g, lose, pick(['BONK!', 'OOF!', 'WHUMP!']), '#fff2b0', 0.8); if (lose.holding) releaseHeld(lose, lose.holding, 80); crowd('ooh');
  }
}
// what you see when you press: the attacker lurches forward right away, with a whoosh and a dust kick, hit or miss
function attackLurch(g, u, k = 1) {
  u.kx += u.face[0] * 230 * k; u.ky += u.face[1] * 230 * k;
  fx3(g, u.x - u.face[0] * 20, u.y - u.face[1] * 20, 0.15, { n: 4, col: '#efe2c8', size: 0.09, spread: 1, up: 0.4, life: 0.4 });
}
// hit confirm: a white flash on the toy that got hit, and it folds for a moment (its ragdoll goes floppy)
function hitConfirm(g, v, pow) {
  window.__hits = (window.__hits || 0) + 1;
  v.flashT = 0.12; v.stun = Math.max(v.stun, 0.18 + 0.1 * pow);
}
function flashDraw(g) {
  for (const u of g.us) {
    if (!(u.flashT > 0) || !u.toy) continue; u.flashT -= 1 / 60;
    const q = u.toy.root.position, [sx, sy] = toScreen(new THREE.Vector3(q.x, q.y + 0.8, q.z)), r = 70 * (u.r / 24);
    ctx.save(); const gr = ctx.createRadialGradient(sx, sy, 0, sx, sy, r); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.5, 'rgba(255,255,240,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = Math.min(1, u.flashT / 0.06); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.fill(); ctx.restore();
  }
}

// set a toy's body flying right now (slingshot launches): horizontal speed in px/s, the height comes from u.vz as usual
function physLaunch(g, u, vx, vy) { if (u.pb && !u.pb.parked) { u.pb.velocity.x = vx * S3; u.pb.velocity.z = vy * S3; } }

// ---- v4.12: physics in the duels: the loser of a round goes floppy and tumbles (a real ragdoll), then gets back up ----
function duelFlop(world, t, idx, dx, secs = 1.1) {
  if (!window.CANNON) { knockDown(t, dx, 0, secs); return; }
  if (!t.rag) { toyTick(t, 1 / 60, {}); physToy(world, t, idx); }
  ragState(t, { limp: true, floorY: 0 }); t.rag.knock = [dx * 2.2, 0]; t.flopT = secs; t.down = secs;
  const tb = t.rag.torso; if (tb && tb.type === CANNON.Body.DYNAMIC) tb.velocity.set(dx * 4, 3, 0);
}
function duelFlopTick(t, dt) {
  if (!(t.flopT > 0)) return; t.flopT -= dt;
  if (t.flopT <= 0 && t.rag) ragState(t, { limp: false, floorY: 0 });
}

// ---- v4.12 throws: a thrown toy is a bowling ball. It bowls over whoever it hits and bounces off walls ----
function thrownHit(g, p, v, pb, e) {
  if (!(p.wasThrown > 0.15) || v.heldBy || v.holding === p || v === p.thrower || v.out >= 0 || !v.alive) return false;
  const sp = Math.hypot(pb.velocity.x, pb.velocity.z); if (sp < 4) return false;
  if (dodged(g, v, null)) return true;
  const key = 'T' + p.seat + '-' + v.seat; if ((g.pr.bumpT.get(key) || 0) > g.t) return true; g.pr.bumpT.set(key, g.t + 0.6);
  const nx = pb.velocity.x / sp, ny = pb.velocity.z / sp, k = Math.min(1.6, sp / 10) * (p.throwPow || 1);
  if (kbOf(v) !== 0) { shove(v, nx * 460 * k, ny * 460 * k, p.thrower || p); v.vz = Math.max(v.vz || 0, 220 * k); v.stun = Math.max(v.stun, 0.8); v.knock = [nx, ny]; v.lastHit = { u: p.thrower || p, t: T }; v.wasThrown = Math.max(v.wasThrown || 0, 0.5); v.thrower = p.thrower; }
  if (v.holding) releaseHeld(v, v.holding, 100);
  hitBurst(g, (p.x + v.x) / 2, (p.y + v.y) / 2, p.thrower ? COLORS[p.thrower.seat] : '#fff2b0', 1.3);
  popText(g, v, pick(['BOWLED OVER!', 'STRIKE!', 'TOY BOWLING!']), '#ffcf3a', 0.9); hurtSfx(v.char); sfx('bump'); meatHit(1.2);
  p.syncK = true; hitLanded(g, p.thrower, v, 1.8, nx, ny); SHAKE = Math.max(SHAKE, 9); slowmo(0.15); crowd('ooh'); if (p.thrower) recU(p.thrower, 'hits'); window.__bowls = (window.__bowls || 0) + 1;
  return true;
}
function thrownWall(g, u, e) {
  if (!(u.wasThrown > 0.15)) return;
  const rel = Math.abs(e.contact.getImpactVelocityAlongNormal()), n = e.contact.ni; if (rel < 5 || Math.abs(n.y) > 0.7) return;   // walls, not the floor
  if ((u.wallT || 0) > g.t) return; u.wallT = g.t + 0.3;
  impactSnd(rel * 1.2, 'wall'); SHAKE = Math.max(SHAKE, 5); impactRing(g, u.x, u.y, '#fff2b0', 0.9); popText(g, u, pick(['BOING!', 'BONK!', 'SPLAT!']), '#fff2b0', 0.6);
  u.syncK = true; if (u.toy) toySquash(u.toy, 1.2); u.stun = Math.max(u.stun, 0.6); window.__walls = (window.__walls || 0) + 1;
}
