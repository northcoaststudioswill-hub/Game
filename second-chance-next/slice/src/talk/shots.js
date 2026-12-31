/* TALK: who is on camera. Shots are asked for by name and found from where people are really standing, so a talk can be staged anywhere:
     an id        over somebody's shoulder at that person        two     both of them, from the side
     hands        what the hands of whoever this line belongs to are doing
     a mark       from there, at the two of them
   A scene may give its own: content/scenes/<talk>.json { "shots": { "two": { "at": [], "look": [], "fov": 34 } } }.
   One side of the line for a whole talk, so nobody jumps from left to right. The words have the right of the picture; people are framed to the left of the middle.
   Every shot leans in very slowly while it lasts, and further while the player holds "lean". Every place the lens may go is asked of the walls first. */
const LOW = { sit: 0.42, crouch: 0.5, down: 0.75, writes_down: 0.6, half_down: 0.62, knee_down: 0.46, elbows_down: 0.14, look_down: 0.06, under_the_cloth: 0.3 }, A = { x: 0, y: 0, z: 0 }, B = { x: 0, y: 0, z: 0 };
export function makeShots(game) {
  const { world, cam, player } = game, at = { x: 0, y: 0, z: 0 }, look = { x: 0, y: 0, z: 0 }; let side = 1, t = 0, fov = 34, name = '', lean = 0, own = null, spots = null;
  const body = f => spots && spots.get(f) || (f === player.figure ? player.body : f.mover);
  const eye = (f, o) => { const b = body(f); o.x = b.x; o.z = b.z; o.y = b.y + (f.height || 1.75) * 0.925 - (LOW[spots && spots.get(f) && spots.get(f).pose || f.poseName] || 0); return o; };
  /* the picture is wider than it is tall, and the words are on the right of it: how far to look past somebody to put them on the left */
  const past = (d, v) => { const a = cam.three.aspect || 1.78; return d * Math.tan(v * Math.PI / 360) * a * 0.3 * Math.max(0, Math.min(1, a - 0.7)); };
  const room = (ax, ay, az, bx, by, bz) => { const dx = bx - ax, dy = by - ay, dz = bz - az, d = Math.hypot(dx, dy, dz) || 1; return Math.min(d, world.ray(ax, ay, az, dx / d, dy / d, dz / d, d + 0.25) - 0.2) / d; };
  const S = {
    get name() { return name; }, at, look,
    /* pick the side with more room, once. where: Map of figures to the places they are on their way to */
    begin(me, him, shots, where) {
      own = shots || null; spots = where || null; lean = 0; if (!me || !him) return; eye(me, A); eye(him, B); const dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz) || 1, rx = -dz / d, rz = dx / d, cx = (A.x + B.x) / 2, cz = (A.z + B.z) / 2;
      const free = s => world.ray(cx, A.y - 0.1, cz, rx * s, 0, rz * s, 4) + 0.6 * world.ray(A.x, A.y, A.z, rx * s, 0, rz * s, 1.2) + 0.6 * world.ray(B.x, B.y, B.z, rx * s, 0, rz * s, 1.2); side = free(1) >= free(-1) - 0.2 ? 1 : -1;
    },
    /* frame: the shot by name; me and him are the two it is about; his are the hands */
    take(id, me, him, his) {
      name = id; t = 0; const o = own && own[id]; if (o) { put(at, ...o.at); put(look, ...o.look); fov = o.fov || 34; return; }
      if (!him) him = me; if (!me) return; eye(me, A); eye(him, B); let dx = B.x - A.x, dz = B.z - A.z; const d = Math.hypot(dx, dz) || 1, yaw = body(me).yaw; if (d < 0.1) { dx = Math.sin(yaw); dz = Math.cos(yaw); } else { dx /= d; dz /= d; } const rx = -dz * side, rz = dx * side;
      const m = world.marks()[id];
      if (m) { put(at, m.x, m.y + 1.5, m.z); put(look, (A.x + B.x) / 2, (A.y + B.y) / 2 - 0.2, (A.z + B.z) / 2); fov = 40; return; }
      if (id === 'two') { fov = 36; const w = Math.max(1.9, d * 0.95 + 1.15), mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2 - 0.12, mz = (A.z + B.z) / 2, tx = mx + rx * w - dx * w * 0.32, tz = mz + rz * w - dz * w * 0.32, k = room(mx, my, mz, tx, my, tz); fov = k < 0.8 ? 46 : 36; put(at, mx + (tx - mx) * k, my + 0.04, mz + (tz - mz) * k); aim(mx, my - 0.16, mz); return; }
      if (id === 'hands') { const f = his || him; eye(f, B); const b = body(f), other = f === me ? him : me; eye(other, A); let ex = A.x - B.x, ez = A.z - B.z, e = Math.hypot(ex, ez); if (e < 0.1) { ex = Math.sin(b.yaw); ez = Math.cos(b.yaw); } else { ex /= e; ez /= e; } const s = f === me ? -side : side, ox = -ez * -s, oz = ex * -s, hy = B.y - 0.56, hx = B.x + ex * 0.3, hz = B.z + ez * 0.3, tx = hx + ex * 0.42 + ox * 0.82, tz = hz + ez * 0.42 + oz * 0.82, k = room(hx, hy + 0.1, hz, tx, hy + 0.38, tz); fov = 30; put(at, hx + (tx - hx) * k, hy + 0.1 + 0.28 * k, hz + (tz - hz) * k); aim(hx, hy + 0.02, hz); return; }
      /* over my shoulder, at him */
      const back = 0.62, off = 0.4, tx = A.x - dx * back + rx * off, tz = A.z - dz * back + rz * off, k = room(A.x + rx * 0.3, A.y, A.z + rz * 0.3, tx, A.y + 0.05, tz); fov = 31; put(at, A.x + rx * 0.3 + (tx - A.x - rx * 0.3) * k, A.y + 0.05, A.z + rz * 0.3 + (tz - A.z - rz * 0.3) * k); if (k < 0.45) fov = 38; aim(B.x, B.y - 0.17, B.z);
    },
    fixed(dt, leaning) { t = Math.min(12, t + dt); lean += ((leaning ? 1 : 0) - lean) * Math.min(1, dt * 6); },
    get lean() { return lean; },
    view(o) { const k = 0.045 * (t / 12) + 0.2 * lean; o.x = at.x + (look.x - at.x) * k; o.y = at.y + (look.y - at.y) * k; o.z = at.z + (look.z - at.z) * k; o.tx = look.x; o.ty = look.y; o.tz = look.z; o.fov = fov - 4 * lean; }
  };
  const put = (o, x, y, z) => { o.x = x; o.y = y; o.z = z; };
  /* look at a point, and past it to the right so that it lands left of the middle */
  function aim(x, y, z) { const dx = x - at.x, dz = z - at.z, d = Math.hypot(dx, dz) || 1, p = past(d, fov); put(look, x - dz / d * p, y, z + dx / d * p); }
  cam.register('talk', { view: S.view });
  return S;
}
