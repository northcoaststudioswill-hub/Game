// ---------------------------------------------------------------- the camera in a room, and in a fight
// Two jobs the old follow camera did badly.
//   a tight place   It used to slide straight up the arm into the back of her head, and its smoothing cut corners through
//                   walls. Now: a thing lower than the lens isn't a wall; if the arm is short it looks for a better one (higher,
//                   or a little round to the side) before it comes in; the lens widens as it gets close; and the smoothing is
//                   on where she is and how long the arm is, never on the camera itself, so it can't pass through anything.
//   a fight         Straight behind her, her own back hides the blow and the man it lands on. In a fight the view comes round
//                   to a three-quarter angle on the line between them, a little lower and closer, looking at the space between.
// Knobs, on window.CAMR from the console.
const CAMR = { r: .32, good: 2.1, yaw: [0, .3, -.3, .6, -.6, 1, -1, 1.35, -1.35, 1.65, -1.65] /* the last few run along the wall her back's against */, pitch: [0, .22, .45, .7], yawCost: 1.2, pitchCost: 1.15, wide: 13, hide: .62,
  off: 1.02, offWalk: .72, offMin: .74, offMax: 1.3, fightPitch: .13, fightDist: 2.85, mid: .42 }; window.CAMR = CAMR;
const CROOM = { oy: 0, op: 0, len: 3, px: 0, py: 0, pz: 0, on: false, w: 0, side: 0, sideT: 0, foe: null, pick: 0, ty: 0, tp: 0 }; CAMR.now = CROOM;
// can the lens be here? Like inWalk, but it may hang over anything lower than itself
function camFree(x, y, z, r) {
  let inside = false; for (const a of WALK) if (x > a.x0 + r && x < a.x1 - r && z > a.z0 + r && z < a.z1 - r) { inside = true; break; }
  if (inside) { if (y > ceilingAt(x, z) - .2 || (SOLID.map && !SOLID.lens(x, y, z))) return false; for (const b of blockers) if (b.on !== false && !(b.y1 && y > b.y1 + .12) && x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) return false;
    for (const c of crates) if (y < c.y + c.s + .1 && Math.abs(x - c.x) < c.s / 2 + r * .6 && Math.abs(z - c.z) < c.s / 2 + r * .6) return false; return true; }
  return camOk(x, z, y); }
// how far out along an arm the lens can go before it meets something
function camReach(px, py, pz, yaw, pitch, want) { const cp = Math.cos(pitch), dx = Math.sin(yaw) * cp, dy = Math.sin(pitch), dz = Math.cos(yaw) * cp, n = Math.max(6, Math.ceil(want / .22)); let ok = 0;
  for (let i = 1; i <= n; i++) { const t = want * i / n; if (!camFree(px + dx * t, py + dy * t, pz + dz * t, CAMR.r)) break; ok = t; } return ok; }
// what the arm hangs from, eased off a wall she's standing against: an arm that starts inside the wall's margin can't go anywhere
const ROOT_OUT = [.12, .24, .36, .5]; function camRoot(x, y, z, o) { o.x = x; o.z = z; if (camFree(x, y, z, CAMR.r + .14)) return o; for (const d of ROOT_OUT) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, nx = x + Math.sin(a) * d, nz = z + Math.cos(a) * d; if (camFree(nx, y, nz, CAMR.r + .14)) { o.x = nx; o.z = nz; return o; } } return o; }
const _cr = { x: 0, z: 0 };
// can it see her from there? The arm hangs from beside her shoulder, so a door frame can come between her and the lens and the arm not know
function camSees(x, y, z) { const hx = player.x - x, hy = 1.45 + (SP ? player.fy || 0 : 0) - y, hz = player.z - z, d = Math.hypot(hx, hy, hz), n = Math.ceil(d / .16); for (let i = 1; i < n; i++) { const t = i / n; if (d * (1 - t) < .42) break; if (!camFree(x + hx * t, y + hy * t, z + hz * t, .03)) return false; } return true; }
function camSeesArm(px, py, pz, yaw, pitch, L) { const cp = Math.cos(pitch) * L; return camSees(px + Math.sin(yaw) * cp, py + Math.sin(pitch) * L, pz + Math.cos(yaw) * cp); }
// the yaw the picture is really taken from: what "up" on the stick means
function viewYaw() { return camYaw + CROOM.oy; }
// the arm: px,py,pz is what it hangs from. Leaves the camera placed; returns how close it had to come (0 far, 1 on her shoulder)
function camArm(px, py, pz, want, dt) { camRoot(px, py, pz, _cr); px = _cr.x; pz = _cr.z; const C = CROOM, jump = !C.on || Math.hypot(px - C.px, pz - C.pz) > 2.5, f = jump ? 1 : 1 - Math.exp(-15 * dt); C.on = true;
  let nx = lerp(C.px, px, f), ny = lerp(C.py, py, f), nz = lerp(C.pz, pz, f); if (!camFree(nx, ny, nz, .12)) { nx = px; ny = py; nz = pz; } C.px = nx; C.py = ny; C.pz = nz;
  // a better arm, looked for a few times a second and only when the straight one is short
  C.pick -= dt; if (C.pick <= 0 || jump) { C.pick = .12; const straight = camReach(px, py, pz, camYaw, camPitch, want); let best = -9, by = 0, bp = 0; const good = Math.min(want, CAMR.good);
    const seen = camSeesArm(px, py, pz, camYaw, camPitch, straight); if (straight < good || !seen) for (const p of CAMR.pitch) for (const y of CAMR.yaw) { const pt = Math.min(1.15, camPitch + p), r = camReach(px, py, pz, camYaw + y, pt, want), s = Math.min(r, good + .3) - Math.max(0, 1.25 - r) * 2.2 /* too short to have her in the picture at all */ - Math.abs(y) * CAMR.yawCost - p * CAMR.pitchCost + (y === C.ty && p === C.tp ? .25 : 0) - (r > .5 && !(y || p ? camSeesArm(px, py, pz, camYaw + y, pt, r) : seen) ? 2 : 0); if (s > best + .02) { best = s; by = y; bp = p; } }
    C.ty = by; C.tp = bp; }
  C.oy = jump ? C.ty : damp(C.oy, C.ty, C.len < 1 ? 7 : 4, dt); C.op = jump ? C.tp : damp(C.op, C.tp, 4, dt);
  const yaw = camYaw + C.oy, pitch = Math.min(1.2, camPitch + C.op), hard = camReach(nx, ny, nz, yaw, pitch, want), soft = Math.min(hard, camReach(nx, ny, nz, yaw + .14, pitch, want) + .35, camReach(nx, ny, nz, yaw - .14, pitch, want) + .35); // feelers either side: it starts coming in before the wall arrives
  C.len = Math.min(hard, jump ? soft : damp(C.len, soft, soft < C.len ? 14 : C.len < 1.1 ? 8 : 3, dt)); const L = Math.max(.12, C.len), cp = Math.cos(pitch);
  camera.position.set(nx + Math.sin(yaw) * cp * L, ny + Math.sin(pitch) * L, nz + Math.cos(yaw) * cp * L); camPos.copy(camera.position);
  return clamp((1.9 - C.len) / 1.4, 0, 1); }
// the lens: wider when it's forced in close. The punch-in on a heavy blow rides on top (40)
let camFovK = 0; function camLens(near, dt) { camFovK = damp(camFovK, near, 6, dt); const base = innerWidth < innerHeight ? 74 : 62, z = PUNCH.zoom > .01 ? PUNCH.zoom : 0; if (z) PUNCH.zoom *= Math.exp(-dt * 7); else PUNCH.zoom = 0;
  const f = base + CAMR.wide * camFovK * (1 - LAMP.k) - z - (innerWidth < innerHeight ? 13 : 14) * LAMP.k * (ZG.on ? 0 : 1); if (Math.abs(camera.fov - f) > .02) { camera.fov = f; camera.updateProjectionMatrix(); } }
// nobody between the lens and the fight: her own body when the lens is inside it, and any friend standing in the way
function camInTheWay() { const c = camera.position, P = player, own = P.h.root.children[0], off = G.photo || G.phase !== 'play' || G.ride, hx = P.x - c.x, hz = P.z - c.z, hd = Math.hypot(hx, hz) || 1;
  const hide = !off && !G.cut && Math.hypot(hd, c.y - 1.45 - (SP ? P.fy || 0 : 0)) < CAMR.hide; if (hide !== !!P.camHid) { P.camHid = hide; if (own) own.visible = !hide; }
  for (const a of allies) { const h = a.h; if (!h || !h.root.children[0]) continue; const ax = a.x - c.x, az = a.z - c.z, al = (ax * hx + az * hz) / hd, ac = Math.abs(ax * hz - az * hx) / hd, block = !off && !G.cut && h.root.visible && al > -.2 && al < hd - .5 && ac < .5 && (CROOM.w > .3 || al < 1.2);
    if (block && !h.camHid) { h.camWay = h.camHid = true; h.root.children[0].visible = false; } else if (h.camWay && (off || !(al > -.35 && al < hd - .35 && ac < .65))) { h.camWay = h.camHid = false; h.root.children[0].visible = true; } } }
// ---- the fight: who it's about, which side to watch from, and bringing the view round to it. Called from updatePlayer
function fightView(p, dt, m, inCombat) { const C = CROOM; let foe = null;
  if (inCombat && !G.cut) { foe = p.hold && p.hold.t && p.hold.t.alive ? p.hold.t : ACTIONS[p.state] && p.lungeTo && p.lungeTo.alive ? p.lungeTo : null; let nd = 7;
    let th = null, td = 6; for (const e of enemies) { if (!e.alive || e.fled) continue; const d = Math.hypot(e.x - p.x, e.z - p.z); if (d < td && (e.state === 'windup' || e.charging || e.chg)) { td = d; th = e; } if (!foe && d < nd - (e === C.foe ? .8 : 0)) { nd = d; C.near = e; } }
    foe = foe || p.face || (nd < 7 ? C.near : null); C.threat = th; }
  if (LAMP.on()) foe = null; C.foe = foe; const d = foe ? Math.hypot(foe.x - p.x, foe.z - p.z) : 9; C.w = damp(C.w, foe ? 1 - clamp((d - 3.4) / 2.6, 0, 1) : 0, foe ? 3 : 1.6, dt);
  if (!foe || G.t - lastLook < 1.1) return; // a hand on the camera has the last word
  const line = Math.atan2(-(foe.x - p.x), -(foe.z - p.z)), off = angDiff(line, camYaw), acting = !!ACTIONS[p.state], rate = acting ? 3.2 : m < .3 ? 2 : .9;
  // the side: the one she's already on, unless there's a wall there
  C.sideT -= dt; if (!C.side || C.sideT <= 0) { C.sideT = .6; const want = CAMR.fightDist, a = camReach(p.x, 1.5, p.z, line + CAMR.off, .15, want), b = camReach(p.x, 1.5, p.z, line - CAMR.off, .15, want), s = off >= 0 ? 1 : -1; C.side = s > 0 ? (b > a + .9 ? -1 : 1) : (a > b + .9 ? 1 : -1); C.room = Math.max(a, b); }
  const close = d < 3.4 && C.room > 1.8, goal = acting || m < .3 ? CAMR.off : CAMR.offWalk /* on the move the stick should still mean roughly what it did */, lim = close ? CAMR.offMax : .95, lo = close ? goal - .28 : 0, x = off * C.side; let to = null; if (x < lo) to = goal; else if (x > lim) to = goal + .1;
  // one of them standing between the lens and her: step round him, whichever way is shorter
  let bw = 0; for (const e of enemies) { if (!e.alive || e === foe) continue; const ed = Math.hypot(e.x - p.x, e.z - p.z); if (ed < .5 || ed > C.len + .3) continue; const a = angDiff(viewYaw(), Math.atan2(e.x - p.x, e.z - p.z)), lim2 = Math.min(.75, .5 / ed + .22); if (Math.abs(a) < lim2 && lim2 - Math.abs(a) > Math.abs(bw)) bw = -(Math.sign(a) || 1) * (lim2 - Math.abs(a)); }
  if (bw) { camYaw += bw * (1 - Math.exp(-6 * dt)) + Math.sign(bw) * .5 * dt; camPitch = damp(camPitch, CAMR.fightPitch + .16, 2, dt); return; }
  if (C.threat && C.threat !== foe) { const t = C.threat, to2 = angDiff(camYaw, Math.atan2(-(t.x - p.x), -(t.z - p.z))); if (Math.abs(to2) > .85) { camYaw += Math.sign(to2) * (Math.abs(to2) - .7) * (1 - Math.exp(-4 * dt)); return; } } // someone else is about to hit her: he has to be in the picture
  if (to !== null) camYaw += angDiff(camYaw, line + C.side * to) * (1 - Math.exp(-rate * dt));
  camPitch = damp(camPitch, CAMR.fightPitch, 1.6, dt); }
