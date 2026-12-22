// ===== road graph AI (pass 3): nodes at road ends + intersections, Dijkstra routes, lanes, corner braking =====
const RG = { nodes: [], adj: [], built: false, cache: {} };
function rgNode(x, z) { for (let i = 0; i < RG.nodes.length; i++) { const n = RG.nodes[i]; if (Math.abs(n.x - x) < 4 && Math.abs(n.z - z) < 4) return i; } RG.nodes.push({ x, z }); RG.adj.push([]); return RG.nodes.length - 1; }
function buildRoadGraph() {
  if (RG.built) return; RG.built = true;
  const per = ROADS.map(r => [rgNode(r[0], r[1]), rgNode(r[2], r[3])]);
  for (let i = 0; i < ROADS.length; i++) for (let j = i + 1; j < ROADS.length; j++) {
    let [a, b] = [ROADS[i], ROADS[j]]; const av = a[0] === a[2], bv = b[0] === b[2]; if (av === bv) continue;
    const V = av ? a : b, H = av ? b : a, x = V[0], z = H[1], tol = ROAD_W / 2 + 1;
    if (x >= Math.min(H[0], H[2]) - tol && x <= Math.max(H[0], H[2]) + tol && z >= Math.min(V[1], V[3]) - tol && z <= Math.max(V[1], V[3]) + tol) { const n = rgNode(x, z); per[i].push(n); per[j].push(n); }
  }
  RG.edges = [];
  ROADS.forEach((r, i) => { const v = r[0] === r[2]; const ns = [...new Set(per[i])].sort((p, q) => v ? RG.nodes[p].z - RG.nodes[q].z : RG.nodes[p].x - RG.nodes[q].x);
    for (let k = 0; k + 1 < ns.length; k++) { const p = ns[k], q = ns[k + 1]; if (p === q) continue; const L = Math.hypot(RG.nodes[p].x - RG.nodes[q].x, RG.nodes[p].z - RG.nodes[q].z); if (L < 1) continue; RG.adj[p].push([q, L]); RG.adj[q].push([p, L]); RG.edges.push([p, q, L]); } });
}
function rgDijkstra(s) {
  if (RG.cache[s]) return RG.cache[s];
  const N = RG.nodes.length, d = new Array(N).fill(1e9), prev = new Array(N).fill(-1), done = new Array(N).fill(false); d[s] = 0;
  for (let it = 0; it < N; it++) { let u = -1; for (let i = 0; i < N; i++) if (!done[i] && (u < 0 || d[i] < d[u])) u = i; if (u < 0 || d[u] >= 1e9) break; done[u] = true; for (const [v, w] of RG.adj[u]) if (d[u] + w < d[v]) { d[v] = d[u] + w; prev[v] = u; } }
  return (RG.cache[s] = { d, prev });
}
function rgNearestEdge(x, z) {
  let best = null, bd = 1e9;
  for (const [p, q, L] of RG.edges) { const A = RG.nodes[p], B = RG.nodes[q]; const t = clamp(((x - A.x) * (B.x - A.x) + (z - A.z) * (B.z - A.z)) / (L * L), 0, 1); const px = lerp(A.x, B.x, t), pz = lerp(A.z, B.z, t), dd = Math.hypot(x - px, z - pz); if (dd < bd) { bd = dd; best = { p, q, t, d: dd }; } }
  return best;
}
// route from (ax,az) to (bx,bz) along roads: list of [x,z] ending at the target
function roadRoute(ax, az, bx, bz) {
  buildRoadGraph();
  const ea = rgNearestEdge(ax, az), eb = rgNearestEdge(bx, bz);
  if (!ea || !eb || (ea.p === eb.p && ea.q === eb.q) || (ea.p === eb.q && ea.q === eb.p)) return [[bx, bz]];
  let best = null, bl = 1e9;
  for (const s of [ea.p, ea.q]) { const D = rgDijkstra(s); for (const e of [eb.p, eb.q]) { const n0 = RG.nodes[s], n1 = RG.nodes[e]; const L = Math.hypot(ax - n0.x, az - n0.z) + D.d[e] + Math.hypot(bx - n1.x, bz - n1.z); if (L < bl) { bl = L; best = [s, e]; } } }
  if (!best) return [[bx, bz]];
  const D = rgDijkstra(best[0]), out = []; let u = best[1]; while (u >= 0) { out.unshift([RG.nodes[u].x, RG.nodes[u].z]); if (u === best[0]) break; u = D.prev[u]; }
  // drop a first node that is behind us along the same road
  if (out.length) { const [x0, z0] = out[0], [x1, z1] = out[1] || [bx, bz]; if (Math.hypot(ax - x1, az - z1) < Math.hypot(x0 - x1, z0 - z1)) out.shift(); }
  if (!out.length) return [[bx, bz]];
  const lst = out[out.length - 1]; if (Math.hypot(lst[0] - bx, lst[1] - bz) < 3) out.pop(); out.push([bx, bz]); return out;
}
function lineClear(ax, az, bx, bz) { const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 4); for (let i = 1; i < n; i++) { const x = lerp(ax, bx, i / n), z = lerp(az, bz, i / n); for (const c of COLL) if (x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1) return false; } return true; }
// corner-aware speed: slow down before a sharp turn at (wx,wz) whose next point is (nx,nz)
function cornerSpeed(c, wx, wz, nx, nz, tsp) {
  if (nx === undefined) return tsp;
  const a1 = Math.atan2(wx - c.x, wz - c.z), a2 = Math.atan2(nx - wx, nz - wz), th = Math.abs(angWrap(a2 - a1)), d = Math.hypot(wx - c.x, wz - c.z);
  const cs = th > 1.2 ? 9 : th > 0.5 ? 14 : tsp; return Math.min(tsp, cs + d * 0.45);
}
function laneOff(ax, az, bx, bz, off) { const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1; return [-dz / l * off, dx / l * off]; }
// path following for racers / mission targets: road route between path points, lane + braking
function followPath(c, dt, sp, loop) {
  if (c.pi >= c.path.length) { if (loop) c.pi = 0; else { aiDrive(c, c.x, c.z, 0, dt); return true; } }
  if (c.subFor !== c.pi + ':' + c.path.length || !c.sub) { const [gx, gz] = c.path[c.pi]; c.sub = lineClear(c.x, c.z, gx, gz) && Math.hypot(gx - c.x, gz - c.z) < 60 ? [[gx, gz]] : roadRoute(c.x, c.z, gx, gz); c.si = 0; c.subFor = c.pi + ':' + c.path.length; }
  const [wx, wz] = c.sub[c.si]; let nxt = c.sub[c.si + 1] || c.path[c.pi + 1] || (loop ? c.path[0] : undefined);
  const prev = c.si > 0 ? c.sub[c.si - 1] : [c.x, c.z]; const [ox, oz] = laneOff(prev[0], prev[1], wx, wz, c.lane ?? 1.8);
  const tsp = cornerSpeed(c, wx, wz, nxt && nxt[0], nxt && nxt[1], sp);
  aiDrive(c, wx + ox, wz + oz, tsp, dt);
  const R = c.si < c.sub.length - 1 ? 8 : 9;
  if (dist2(c.x, c.z, wx + ox, wz + oz) < R * R || dist2(c.x, c.z, wx, wz) < R * R) { c.si++; if (c.si >= c.sub.length) { c.pi++; c.sub = null; } }
  return false;
}
// smarter base driver: proportional braking, unstuck nudge
function aiDrive(c, tx, tz, tsp, dt, mods) {
  const desired = Math.atan2(tx - c.x, tz - c.z), diff = angWrap(desired - c.yaw), sp = carSpeed(c);
  let steer = clamp(-diff * 2.4, -1, 1);
  c.stuck = (Math.abs(sp) < 1.2 && tsp > 0) ? (c.stuck || 0) + dt : 0;
  if (c.stuck > 1.0) { c.rev = 1.1; c.stuck = 0; c.unst = (c.unst || 0) + 1; }
  if (Math.abs(sp) > 4) c.unst = 0;
  let ctl;
  if (c.rev > 0) { c.rev -= dt; ctl = { throttle: 0, brake: 1, steer: -steer, hand: false }; }
  else { const want = Math.abs(diff) > 1.3 ? Math.min(tsp, 8) : tsp; ctl = { throttle: sp < want ? 1 : 0, brake: clamp((sp - want) / 5, 0, 1), steer, hand: false }; }
  return driveCar(c, dt, ctl, mods || {});
}
// cops: chase direct when close and in sight, otherwise along the roads
function copDrive(c, tx, tz, d, sp, dt) {
  c.rt = (c.rt || 0) - dt;
  if (d < 35 && lineClear(c.x, c.z, tx, tz)) { c.route = null; aiDrive(c, tx, tz, sp, dt); return; }
  if (!c.route || c.rt < 0) { c.route = roadRoute(c.x, c.z, tx, tz); c.ri = 0; c.rt = 1.2; }
  const [wx, wz] = c.route[Math.min(c.ri, c.route.length - 1)], nx = c.route[c.ri + 1];
  aiDrive(c, wx, wz, cornerSpeed(c, wx, wz, nx && nx[0], nx && nx[1], sp) + 3, dt);
  if (dist2(c.x, c.z, wx, wz) < 100 && c.ri < c.route.length - 1) c.ri++;
}
// traffic: wanders the road graph, keeps right, brakes for corners, picks turns at intersections
function spawnTraffic(n) {
  buildRoadGraph();
  const cols = [0x4060a0, 0xa04040, 0x40a060, 0xe0e0e0, 0x303030, 0xc0a040, 0x8060a0, 0x60a0c0];
  const E = RG.edges.slice().sort((a, b) => b[2] - a[2]);
  for (let i = 0; i < n; i++) {
    const [p, q] = E[(i * 7) % E.length]; const A = RG.nodes[p], B = RG.nodes[q], t = 0.25 + (i % 3) * 0.2;
    const c = makeCar('traffic', lerp(A.x, B.x, t), lerp(A.z, B.z, t), Math.atan2(B.x - A.x, B.z - A.z), cols[i % cols.length]);
    c.from = p; c.to = q; c.next = -1; c.cruise = 11 + (i % 3) * 2; TRAFFIC.push(c);
  }
}
function trafficPickNext(c) { const opts = RG.adj[c.to].map(e => e[0]).filter(v => v !== c.from); return opts.length ? opts[(Math.random() * opts.length) | 0] : c.from; }
function updateTraffic(dt) {
  for (const c of TRAFFIC) {
    if (c.next < 0) c.next = trafficPickNext(c);
    const A = RG.nodes[c.from], B = RG.nodes[c.to], N = RG.nodes[c.next];
    const [ox, oz] = laneOff(A.x, A.z, B.x, B.z, 3);
    // aim a little past the corner into the outgoing lane for a smooth right-hand turn
    const [ox2, oz2] = laneOff(B.x, B.z, N.x, N.z, 3);
    const tx = B.x + ox, tz = B.z + oz;
    let tsp = cornerSpeed(c, B.x, B.z, N.x, N.z, c.cruise);
    if (!P.onFoot) { const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), rx = car.x - c.x, rz = car.z - c.z, ahead = rx * fx + rz * fz, side = Math.abs(rx * fz - rz * fx); if (ahead > 0 && ahead < 10 && side < 3) { tsp = 0; if ((c.honk = (c.honk || 0) - dt) < 0) { c.honk = 3; if (ahead < 7) { SFX.horn(); try { honkReact(); } catch (e) { } } } } }
    for (const o of TRAFFIC) if (o !== c) { const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), rx = o.x - c.x, rz = o.z - c.z, ahead = rx * fx + rz * fz, side = Math.abs(rx * fz - rz * fx); if (ahead > 0 && ahead < 9 && side < 2.5) tsp = Math.min(tsp, carSpeed(o) * 0.8); }
    const d = Math.hypot(tx - c.x, tz - c.z);
    aiDrive(c, d < 9 ? B.x + ox2 + (N.x - B.x) * 0.15 : tx, d < 9 ? B.z + oz2 + (N.z - B.z) * 0.15 : tz, tsp, dt);
    if ((c.unst || 0) >= 2) { // wedged at a T-junction: turn around along the graph; teleport only when nobody can see
      const t0 = c.from; c.from = c.to; c.to = t0; c.next = -1; c.unst = 0; c.flips = (c.flips || 0) + 1;
      if (c.flips > 2 && dist2(c.x, c.z, camera.position.x, camera.position.z) > 3600) { const a = RG.nodes[c.from], b = RG.nodes[c.to]; c.x = (a.x + b.x) / 2; c.z = (a.z + b.z) / 2; c.yaw = Math.atan2(b.x - a.x, b.z - a.z); c.vx = c.vz = 0; c.flips = 0; }
    }
    if (d < 7) { c.from = c.to; c.to = c.next; c.next = -1; c.flips = 0; }
    if (!P.onFoot) { const imp = carCarCollide(car, c); if (imp > 4) { SFX.crash(); chaos(imp > 10 ? 12 : 6); damageCar(imp * 0.8); spawnCoins(c.x, c.z, 2); shake(0.3); } }
    for (const o of TRAFFIC) if (o !== c) carCarCollide(c, o);
  }
}
