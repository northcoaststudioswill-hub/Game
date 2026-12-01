// ---- life on the board: toys who aren't playing this game wander the drawer floor as cameos ----
// They stroll between clear spots (found by looking straight down, so never into a prop or onto the path),
// stop to idle, turn to watch whoever is moving, wave when a player hops past, cheer when someone lands near them,
// and now and then say one of their catchphrases.
function makeCameos() {
  if (!BW || !G) return;
  const playing = new Set(SEATS.map(s => s.char));
  const ids = shuffle(CAST.map(c => c.id).filter(id => !playing.has(id))).slice(0, 3);
  const rc = new THREE.Raycaster(), solids = [];
  BW.world.scene.updateMatrixWorld(true);
  BW.world.scene.traverse(o => { if (o.isMesh && o.visible && !(o.material && o.material.transparent && o.material.opacity < 0.5)) solids.push(o); });
  // a spot is clear when the first thing straight below it is the drawer floor
  const clear = (x, y) => {
    if (LOOP.some(s => Math.hypot(s.x - x, s.y - y) < 60) || EXIT.some(s => Math.hypot(s.x - x, s.y - y) < 60)) return false;
    rc.set(bw(x, y, 6), new THREE.Vector3(0, -1, 0)); rc.far = 8;
    const h = rc.intersectObjects(solids, false).find(h => !BW.cameoParts || !BW.cameoParts.has(h.object));
    return !!h && h.point.y < 0.06;
  };
  const spots = [];
  for (let x = 150; x <= 1170; x += 34) for (let y = 150; y <= 650; y += 34) if (clear(x, y)) spots.push([x, y]);
  BW.cameoSpots = spots; BW.cameoClear = clear; BW.cameos = [];
  if (!spots.length) return;
  BW.cameoParts = new Set();
  ids.forEach((id, k) => {
    const t = makeToy(id); t.root.scale.setScalar(0.72); BW.world.scene.add(t.root); t.root.traverse(o => BW.cameoParts.add(o));
    const s = spots[Math.floor((k + 0.5) / ids.length * spots.length)] || pick(spots);
    t.root.position.copy(bw(s[0], s[1], 0)); t.yaw = rand(-1, 1);
    BW.cameos.push({ id, t, x: s[0], y: s[1], tx: s[0], ty: s[1], wait: rand(1, 4), say: null, sayT: rand(6, 16), lastCheer: 0 });
  });
}
function cameoTick(dt) {
  if (!BW || !BW.cameos) return;
  const mover = G && G.current >= 0 ? G.players[G.current] : null;
  for (const c of BW.cameos) {
    const t = c.t; let moving = false, face = t.yaw, look = null;
    if (c.wait > 0) {
      c.wait -= dt;
      if (c.wait <= 0) {                                 // pick a new clear spot nearby, with a clear straight walk to it
        const near = BW.cameoSpots.filter(s => { const d = Math.hypot(s[0] - c.x, s[1] - c.y); return d > 60 && d < 280; });
        for (let k = 0; k < 8 && near.length; k++) {
          const s = pick(near); let ok = true;
          for (let j = 1; j < 6; j++) { const f = j / 6; if (!BW.cameoClear(lerp(c.x, s[0], f), lerp(c.y, s[1], f))) { ok = false; break; } }
          if (ok) { c.tx = s[0]; c.ty = s[1]; break; }
        }
        if (c.tx === c.x && c.ty === c.y) c.wait = rand(2, 4);
      }
    } else {
      const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy), sp = 40 * dt;
      if (d <= sp) { c.x = c.tx; c.y = c.ty; c.wait = rand(2.5, 7); }
      else { c.x += dx / d * sp; c.y += dy / d * sp; moving = true; face = Math.atan2(dx, dy); }
    }
    t.root.position.copy(bw(c.x, c.y, 0));
    // watching: turn toward whoever is moving (a little), and react to players nearby
    if (!moving && mover && mover.toy) { const v = mover.toy.root.position.clone().sub(t.root.position), a = Math.atan2(v.x, v.z); face = a; look = [0, 0.15]; }
    for (const p of G ? G.players : []) {
      if (!p.toy) continue; const dist = p.toy.root.position.distanceTo(t.root.position);
      if (p.lastHop && T - p.lastHop < 0.05 && dist < 6 && T - c.lastCheer > 4) { c.lastCheer = T; emote(t, Math.random() < 0.5 ? 'cheer' : 'wave', 1.1); if (Math.random() < 0.5) { c.say = { text: pick(['NICE ONE!', 'WOO!', 'GO ' + CASTI[p.char].name.split(' ').pop().toUpperCase() + '!', 'OOH!']), t: 0 }; babble(c.id, 2); } }
    }
    c.sayT -= dt;
    if (c.sayT <= 0) { c.sayT = rand(12, 22); c.say = { text: pick(CATCH[c.id] || ['...']), t: 0 }; if (Math.random() < 0.6) emote(t, 'wave', 1); }
    toyTick(t, dt, { board: true, ground: 0, moving, speed: 0.55, face, look });
  }
}
function cameoDraw() {
  if (!BW || !BW.cameos) return;
  for (const c of BW.cameos) {
    if (!c.say) continue; c.say.t += 1 / 60; if (c.say.t > 2.6) { c.say = null; continue; }
    const q = c.t.root.position, [sx, sy] = toScreen(new THREE.Vector3(q.x, q.y + 1.3, q.z));
    ctx.save(); ctx.globalAlpha = Math.min(1, (2.6 - c.say.t) * 3); bubbleDraw(sx, sy, c.say.text, '#8a6a4a'); ctx.restore();
  }
}
