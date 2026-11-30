// ---- v3.3: the show around each minigame ----
// Toys drop into the arena one at a time during the countdown, the finish is frozen as a photo stuck to the drawer,
// last place gets a friendly gag (a paper cup on the head, or a sticky note on its ghost),
// and a short highlight reel replays the best knock-offs.

// --- entrance: one by one from above, a thump and their name
function introDrop(g, u, t) {
  if (g.introT == null || g.introT > 50) return;
  const i = g.us.indexOf(u), delay = 0.2 + i * 0.42, k = (g.introT - delay) / 0.4;
  if (k < 0) { t.root.position.y += 9; return; }
  if (k < 1) { t.root.position.y += (1 - k) * (1 - k) * 9; return; }
  if (!u.introLanded) {
    u.introLanded = true; sfx('thud'); SHAKE = Math.max(SHAKE, 3); toySquash(t, 1.2);
    g.world.puffs.add(t.root.position.clone().setY(t.root.position.y + 0.1), { n: 10, col: '#f3e6d0', size: 0.14, spread: 2.2, up: 0.8 });
    babble(u.char, 3); emote(t, i % 2 ? 'cheer' : 'taunt', 0.9);
    (g.introNames = g.introNames || []).push({ u, t: 0 });
  }
}
function introDraw(g) {
  if (!g.introNames) return;
  for (const n of g.introNames) {
    if ((n.t += 1 / 60) > 1.6 || !n.u.toy) continue;
    const q = n.u.toy.root.position, [sx, sy] = toScreen(new THREE.Vector3(q.x, q.y + 2.6, q.z)), a = Math.min(1, (1.6 - n.t) * 3);
    ctx.save(); ctx.globalAlpha = a; txt(CASTI[n.u.char].name, sx, sy - Math.min(1, n.t * 6) * 10, 20, COLORS[n.u.seat], 'center', 5); ctx.restore();
  }
}

// --- photo finish: the final moment, captured right after it was drawn
function photoTake(g) {
  if (g.photo || !RP.on) return;
  const c = document.createElement('canvas'); c.width = 480; c.height = 270;
  try { c.getContext('2d').drawImage(glc, ...glcMid(), 0, 0, 480, 270); } catch (e) { return; }
  g.photo = { c, t: 0 }; tone(1800, 0.05, 'square', 0.04); noise(0.12, 0.08, 3000);     // the shutter
}
function photoDraw(g, best) {
  const p = g.photo; if (!p) return;
  p.t += 1 / 60;
  if (p.t < 0.12) { ctx.fillStyle = `rgba(255,255,255,${0.85 * (1 - p.t / 0.12)})`; ctx.fillRect(0, 0, W, H); }   // the flash
  if (g.reel && g.reel.on) return;
  const k = clamp((p.t - 0.15) / 0.35, 0, 1), e = 1 - (1 - k) * (1 - k);
  const w = 470, h = 264, x = W / 2 + 40, y = H / 2 + 60 + (1 - e) * 500;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.06 + (1 - e) * 0.3);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-w / 2 - 10, -h / 2 - 8, w + 28, h + 78);
  ctx.fillStyle = '#fbf8f0'; ctx.fillRect(-w / 2 - 16, -h / 2 - 16, w + 32, h + 80);
  ctx.drawImage(p.c, -w / 2, -h / 2, w, h);
  ctx.fillStyle = 'rgba(255,240,200,0.12)'; ctx.fillRect(-w / 2, -h / 2, w, h);                    // a warm old-photo tint
  ctx.fillStyle = 'rgba(255,230,120,0.75)'; ctx.save(); ctx.rotate(0.08); ctx.fillRect(-40, -h / 2 - 30, 80, 26); ctx.restore();   // tape
  txtFit('PHOTO FINISH · ' + best, 0, h / 2 + 34, 22, INK, w);
  ctx.restore();
}

// --- last place: a paper cup dropped on the head (or a sticky note on its ghost)
function loserGag(g) {
  if (g.gagDone || !g.ranks) return; g.gagDone = true;
  const worst = Math.max(...Object.values(g.ranks)); if (worst <= 0 || g.teams) return;
  const losers = g.us.filter(u => g.ranks[u.seat] === worst); if (losers.length !== 1) return;
  const u = losers[0], t = u.toy; if (!t) return;
  if (u.out < 0 && u.alive && t.root.visible) {
    const cup = new THREE.Group();
    mk(new THREE.CylinderGeometry(0.42, 0.32, 0.6, 18), mat('#fbf8f0', { r: 0.6 }), 0, 0, 0, cup);
    mk(new THREE.CylinderGeometry(0.425, 0.4, 0.12, 18), mat('#e8473f', { r: 0.5 }), 0, 0.1, 0, cup);
    cup.rotation.x = Math.PI; t.wob.add(cup);
    const top = t.bodyBox ? t.bodyBox.max.y : 1.2;
    u.cup = { m: cup, y: 6, top: top + 0.22, landed: false };
  } else u.note = true;
}
function loserTick(g) {
  for (const u of g.us) {
    const c = u.cup; if (!c) continue;
    if (!c.landed) { c.y = Math.max(c.top, c.y - 0.25); if (c.y <= c.top) { c.landed = true; sfx('hit_bonk'); if (u.toy) { emote(u.toy, 'sulk', 2.5); toySquash(u.toy, 0.8); } popText(g, u, pick(['BONK.', 'HEY!', '...REALLY?']), '#e9e4ff', 0.8); } }
    c.m.position.set(0, c.y, 0);
  }
}

// --- highlight reel: the best knock-offs from this game, small and choppy like an old tape
function highlightKeep(g, frames, seat) {
  g.highlights = g.highlights || [];
  const clip = frames.filter((f, i) => i % 2 === 0).map(f => { const c = document.createElement('canvas'); c.width = 288; c.height = 162; c.getContext('2d').drawImage(f.c, 0, 0, 288, 162); return { c, pos: f.pos }; });
  g.highlights.push({ frames: clip, seat });
  if (g.highlights.length > 3) g.highlights.shift();
}
function reelDuration(g) { return g.highlights && g.highlights.length && !TEST ? g.highlights.reduce((s, h) => s + h.frames.length / 15 + 0.3, 0) : 0; }
function reelDraw(g, since) {
  const H2 = g.highlights; if (!H2 || !H2.length || TEST) return;
  const start = 2.0; if (since < start) return;
  g.reel = g.reel || { on: true };
  let t = since - start, i = 0;
  while (i < H2.length && t > H2[i].frames.length / 15 + 0.3) { t -= H2[i].frames.length / 15 + 0.3; i++; }
  if (i >= H2.length) { g.reel.on = false; return; }
  g.reel.on = true;
  const clip = H2[i], k = Math.min(clip.frames.length - 1, Math.floor(t * 15)), fr = clip.frames[k];
  const p = fr.pos[clip.seat] || [W / 2, H / 2], s = 288 / W, zw = 288 / 1.25, zh = 162 / 1.25;
  const cx = clamp(p[0] * s - zw / 2, 0, 288 - zw), cy = clamp(p[1] * s - zh / 2, 0, 162 - zh);
  const bw = 560, bh = 315, bx = W / 2 - bw / 2, by = H / 2 - bh / 2 + 40;
  panel(bx - 8, by - 44, bw + 16, bh + 54, '#1a120c', COLORS[clip.seat], 14, 5);
  txt('HIGHLIGHTS  ' + (i + 1) + ' / ' + H2.length, bx + 12, by - 22, 22, '#ffe680', 'left', 4);
  ctx.imageSmoothingEnabled = true; ctx.drawImage(fr.c, cx, cy, zw, zh, bx, by, bw, bh);
  ctx.fillStyle = 'rgba(0,0,0,0.14)'; for (let y = by; y < by + bh; y += 5) ctx.fillRect(bx, y, bw, 2);
  if ((T * 2) % 2 < 1.2) { ctx.beginPath(); ctx.arc(bx + bw - 22, by + 20, 8, 0, 7); ctx.fillStyle = '#ff3b2f'; ctx.fill(); }
}
