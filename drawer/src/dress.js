// ---- v3.5: minigame graphics (arena dressing, a lighting mood per game, more effects, tidier tags) ----

// --- dressing: drawer junk scattered on the floor around each arena (pens, crumbs, sticky notes, clips, caps, tape, coins)
const ARENA_JUNK = {
  pencil: s => { const m = new THREE.Group(); mk(new THREE.CylinderGeometry(0.07, 0.07, 1.4, 6), mat(pick(['#f2c230', '#e8473f', '#3d7be0']), { cc: 0.5 }), 0, 0, 0, m); mk(new THREE.ConeGeometry(0.07, 0.22, 6), mat('#e9c9a0'), 0, 0.81, 0, m); m.rotation.z = Math.PI / 2; m.position.y = 0.07; return m; },
  crumb: () => { const m = mk(GEO.sphereLo, mat('#c89a62', { r: 1, cc: 0 }), 0, 0.04, 0, null, true); m.scale.set(rand(0.06, 0.12), 0.05, rand(0.06, 0.12)); return m; },
  note: () => { const m = mk(new THREE.BoxGeometry(0.8, 0.02, 0.8), mat(pick(['#ffe66b', '#ff9ec4', '#8fe3ff', '#b7f28a']), { r: 0.9, cc: 0 }), 0, 0.01, 0, null, true); return m; },
  clip: () => { const m = mk(new THREE.TorusGeometry(0.22, 0.025, 6, 20), mat('#c9ced6', { m: 0.9, r: 0.25 }), 0, 0.03, 0, null, true); m.scale.set(1, 2.1, 1); m.rotation.x = Math.PI / 2; return m; },
  cap: () => mk(new THREE.CylinderGeometry(0.26, 0.26, 0.1, 16), mat(pick(['#e8473f', '#3fb35a', '#f2c230', '#3d7be0']), { cc: 0.8, r: 0.3 }), 0, 0.05, 0, null, true),
  tape: () => { const m = mk(new THREE.TorusGeometry(0.4, 0.14, 10, 24), mat('#d9d0bd', { r: 0.6 }), 0, 0.14, 0, null, true); m.rotation.x = Math.PI / 2; return m; },
  coin: () => mk(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 18), mat('#d9b24a', { m: 0.8, r: 0.25 }), 0, 0.02, 0, null, true),
  band: () => { const m = mk(new THREE.TorusGeometry(0.3, 0.018, 5, 22), mat(pick(['#e8473f', '#f2c230', '#8a5a34']), { r: 0.7 }), 0, 0.02, 0, null, false); m.rotation.x = Math.PI / 2; m.scale.set(1, 0.7, 1); return m; },
};
function dressArena(g) {
  if (!g.world || g.dressed) return; g.dressed = true;
  const sc = g.world.scene, rc = new THREE.Raycaster(), solids = [];
  sc.updateMatrixWorld(true);
  const toys = new Set(); g.us.forEach(u => u.toy && u.toy.root.traverse(o => toys.add(o)));
  sc.traverse(o => { if (o.isMesh && !toys.has(o) && o.geometry && o.geometry.type === 'PlaneGeometry') solids.push(o); });   // the floors
  const kinds = Object.keys(ARENA_JUNK); let placed = 0;
  for (let k = 0; k < 160 && placed < 34; k++) {
    const a = rand(0, Math.PI * 2), r = rand(9, 20), x = Math.cos(a) * r, z = Math.sin(a) * r * 0.75;
    if (g.edgeDist && g.edgeDist({ x: g.CX + x / S3, y: g.CY + z / S3 }) > -80) continue;      // not on (or right under the lip of) the stage
    rc.set(new THREE.Vector3(x, 12, z), new THREE.Vector3(0, -1, 0)); rc.far = 30;
    const hit = rc.intersectObjects(solids, false)[0]; if (!hit) continue;
    if (hit.point.y > -0.2) continue;                                                            // only on the floor below, never on the stage
    const kind = kinds[placed % kinds.length], m = ARENA_JUNK[kind]();
    m.position.x = x; m.position.z = z; m.position.y += hit.point.y; m.rotation.y = rand(0, Math.PI * 2); sc.add(m); placed++;
  }
  // a little desk lamp glow off to one side, so each arena has a warm pool of light
  const lamp = new THREE.PointLight('#ffd9a0', 1.6, 26, 1.6); lamp.position.set(-9, 7, -5); sc.add(lamp); g.lamp = lamp;
  const alarm = new THREE.PointLight('#ff3b2f', 0, 40, 1.2); alarm.position.set(0, 9, 4); sc.add(alarm); g.alarm = alarm;
}
// mood: the lamp flickers gently; in the final ten seconds a red light pulses
function moodTick(g) {
  if (g.lamp) g.lamp.intensity = 1.5 + Math.sin(T * 2.3) * 0.08 + Math.sin(T * 7.1) * 0.04;
  if (g.alarm) g.alarm.intensity = g.final10 && !g.done ? 6 * (0.5 + 0.5 * Math.sin(T * 8)) : Math.max(0, g.alarm.intensity - 0.2);
}

// --- effects: dust kicked up by runners, speed lines behind dashers
function fxTick(g, dt) {
  if (!g.world || !g.world.puffs) return;
  for (const u of g.us) {
    if (!u.toy || !u.alive || u.out >= 0 || u.z > 0 || u.heldBy || u.hang > 0 || u.falling) continue;
    const v = Math.hypot(u.mvx + u.kx, u.mvy + u.ky);
    u.dustT = (u.dustT || 0) - dt;
    if (v > 230 && u.dustT <= 0) { u.dustT = v > 400 ? 0.05 : 0.11; const q = u.toy.root.position; g.world.puffs.add(new THREE.Vector3(q.x, q.y + 0.08, q.z), { n: 1, col: '#efe2c8', size: 0.07 + Math.min(0.08, v / 6000), spread: 0.4, up: 0.3, life: 0.45 }); }
  }
}
function fxDraw(g) {
  for (const u of g.us) {
    if (!u.toy || !u.alive || u.out >= 0 || !(u.dashT > 0 || Math.hypot(u.kx, u.ky) > 520)) continue;
    const q = u.toy.root.position, [sx, sy] = toScreen(new THREE.Vector3(q.x, q.y + 0.7, q.z));
    const vx = u.mvx + u.kx, vy = u.mvy + u.ky, m = Math.hypot(vx, vy) || 1, [bx, by] = toScreen(new THREE.Vector3(q.x - vx / m * 1.2, q.y + 0.7, q.z - vy / m * 1.2));
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let k = -1; k <= 1; k++) { const ox = (by - sy) / 50 * k * 14, oy = -(bx - sx) / 50 * k * 14; ctx.beginPath(); ctx.moveTo(sx - (sx - bx) * 0.35 + ox, sy - (sy - by) * 0.35 + oy); ctx.lineTo(bx + ox, by + oy); ctx.stroke(); }
    ctx.restore();
  }
}
// --- tags: a coloured pill with the player number (a quieter one for CPUs) and a little pointer
function tagDraw(u, sx, sy) {
  const cpu = SEATS[u.seat].cpu, label = u.dummy ? 'DUMMY' : cpu ? 'CPU' : 'P' + (u.seat + 1), w = u.dummy ? 52 : 34, h = cpu ? 17 : 22;
  ctx.save(); ctx.globalAlpha = cpu ? 0.75 : 1;
  rr(sx - w / 2, sy - h / 2, w, h, h / 2); ctx.fillStyle = COLORS[u.seat]; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx - 5, sy + h / 2 - 1); ctx.lineTo(sx, sy + h / 2 + 6); ctx.lineTo(sx + 5, sy + h / 2 - 1); ctx.closePath(); ctx.fillStyle = COLORS[u.seat]; ctx.fill();
  txt(label, sx, sy + 1, cpu ? 11 : 14, '#fff', 'center', 3); ctx.restore();
}
