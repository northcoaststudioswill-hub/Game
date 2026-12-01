// ---- v4.4: every stage edge glows, so you always know where the drop is ----
// The edge is found from the game's own edge distance: from the middle, step out in 64 directions to where it
// reaches zero, then a glowing tube is laid along those points, sitting on the stage's real surface (found by
// looking straight down). Stages that spin, tilt or shrink rebuild it a few times a second.
const EDGE_GAMES = new Set(['fidget', 'soap', 'stapler', 'glue', 'mug', 'fan', 'sumo', 'quake', 'fence', 'joust']);
const EDGE_MOVING = new Set(['fidget', 'soap', 'sumo', 'quake']);
function edgePoints(g) {
  const pts = [], N = 64;
  for (let k = 0; k < N; k++) {
    const a = k / N * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a);
    if (g.edgeDist({ x: g.CX, y: g.CY }) <= 0) return [];
    let lo = 0, hi = 900;
    if (g.edgeDist({ x: g.CX + dx * hi, y: g.CY + dy * hi }) > 0) { pts.push(null); continue; }   // no edge this way (a wall)
    for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (g.edgeDist({ x: g.CX + dx * m, y: g.CY + dy * m }) > 0) lo = m; else hi = m; }
    pts.push([g.CX + dx * lo, g.CY + dy * lo]);
  }
  return pts;
}
const _erc = new THREE.Raycaster(), _edn = new THREE.Vector3(0, -1, 0);
function edgeBuild(g) {
  if (g.edgeMesh) { g.world.scene.remove(g.edgeMesh); g.edgeMesh.traverse(o => o.geometry && o.geometry.dispose()); }
  const pts = edgePoints(g), grp = new THREE.Group(), solids = fallSolids(g), base = puBase(g);
  // split into runs of found points (a wall breaks the run)
  const runs = []; let run = [];
  const closed = pts.length && pts.every(p => p);
  for (const p of pts) { if (p) run.push(p); else if (run.length) { runs.push(run); run = []; } }
  if (run.length) { if (runs.length && pts[0] && !closed) runs[0] = run.concat(runs[0]); else runs.push(run); }
  const glow = mat('#ffcf3a', { em: '#ffb000', ei: 0.8, r: 0.3, cc: 1 });
  for (const r of runs) {
    if (r.length < 2) continue;
    const v3 = r.map(([x, y]) => {
      const in1 = 6, cx = g.CX + (x - g.CX) * (1 - in1 / Math.max(1, Math.hypot(x - g.CX, y - g.CY)));
      const cy = g.CY + (y - g.CY) * (1 - in1 / Math.max(1, Math.hypot(x - g.CX, y - g.CY)));
      _erc.set(new THREE.Vector3((cx - g.CX) * S3, base + 6, (cy - g.CY) * S3), _edn); _erc.far = 14;
      const h = _erc.intersectObjects(solids, false)[0], hy = h && h.point.y > base - 1.5 ? h.point.y : base;
      return new THREE.Vector3((x - g.CX) * S3, hy + 0.05, (y - g.CY) * S3);
    });
    const curve = new THREE.CatmullRomCurve3(v3, closed && runs.length === 1, 'catmullrom', 0.2);
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(8, v3.length * 3), 0.095, 6, closed && runs.length === 1), glow));
  }
  grp.traverse(o => { o.castShadow = false; o.receiveShadow = false; });
  g.world.scene.add(grp); g.edgeMesh = grp; g.edgeAt = g.t || 0;
}
function edgeTick(g) {
  if (!g.mid || !EDGE_GAMES.has(g.mid) || !g.edgeDist || !g.world) return;
  if (!g.edgeMesh || (EDGE_MOVING.has(g.mid) && (g.t || 0) - g.edgeAt > 0.25)) edgeBuild(g);
  // a slow pulse, brighter in the final ten seconds
  const m = g.edgeMesh && g.edgeMesh.children[0] && g.edgeMesh.children[0].material;
  if (m) m.emissiveIntensity = (g.final10 ? 1.2 : 0.6) + Math.sin(T * (g.final10 ? 10 : 3)) * 0.25;
}
