// ---------------------------------------------------------------- STRUCTURE AND THE VAULTS
// vaults: lifted to game/levels/vaults.js (loaded on demand)
function vaultsTick(dt) {
  for (const f of XS.frost) if ((f.t -= dt) <= 0 && Math.abs(f.z - player.z) < 20) { f.t = wr(1.5, 3.5); puff(f.x, 1.1, f.z, 0xd8e8f0, 1, .7, 3.5, .1); const p = PUFFS[PUFFS.length - 1]; if (p) p.o0 = .12; }
  if (!XS.seen.structure && player.z < -4) { XS.seen.structure = 1; say('Structure. Engineering offices in the old Constancy section. Lindqvist territory.', 'Every frame in the drum is drawn on a sheet in here. Somebody has been drawing circles on Section Eight.'); }
  if (!XS.seen.records && player.z < -31) { XS.seen.records = 1; say('Records. Every section of the drum, in drawers. Section Eight\'s drawer sticks.', 'My father was a hull rigger. He knew which drawers stick.'); }
  if (!XS.seen.vaults && player.z < -60) { XS.seen.vaults = 1; say('The Vaults. Two hundred and fourteen years of sleep in these pods, every one empty now.', 'Tenders turned them, fed them, cleaned them, eight generations. My mother keeps the Roll on the walls.', 'Quill\'s name is the newest. The cut is still bright.', ...({ mine: ['You can tell which letter\'s mine from here.'], straight: ['You can\'t tell which letter was mine. That was the idea.'], mother: ['There\'s a full stop after it. It\'s the only one on the whole Roll.'] }[SAVE.cut] || [])); }
  xsObjective([['structure', 'Structure'], ['records', 'Records'], ['vaults', 'The Vaults']], SAVE.row ? 'Walk the Vaults · the Roll is on every wall' : 'The Roll is on every wall · Ruth is at the beds');
}

// spine: lifted to game/levels/spine.js (loaded on demand)
// hull: lifted to game/levels/hull.js (loaded on demand)
// vaults: lifted to game/levels/vaults.js (loaded on demand)

// ---- Meridian as one place: travel points between the Floor, the Spine, the Port Gallery and the forward cap.
// Leaving fades to black and loads the next place; arriving skips the title, fades back in, and puts her at the matching spot.
const ARRIVE = (() => { try { const a = sessionStorage.getItem('qb-arrive'); sessionStorage.removeItem('qb-arrive'); return a; } catch (e) { return null; } })();
function travel(hash, arrive, line) { if (G.travelling) return; G.travelling = true; G.input = false; try { sessionStorage.setItem('qb-arrive', arrive); } catch (e) { }
  if (line) say(line); SFX.door && SFX.door(); $('fade').classList.add('on'); setTimeout(() => { location.hash = hash; }, 1100); }
if (ARRIVE) { $('fade').style.transition = 'none'; $('fade').classList.add('on'); setTimeout(function w() { if (player.ready) { begin(); requestAnimationFrame(() => { $('fade').style.transition = ''; $('fade').classList.remove('on'); }); } else setTimeout(w, 150); }, 50); }
const TRAVEL = [];
function travelPoint(id, x, z, r, label, go, signText, sign) { USES.push({ id, x, z, r, label: () => `${KEY.use}: ${label}`, can: () => !G.travelling, use: go }); TRAVEL.push(id);
  if (sign) { const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .45), new THREE.MeshBasicMaterial({ map: signTex(signText, '#101418', '#9fd2ff', 512, 96, 30), color: new THREE.Color(1.3, 1.3, 1.3) })); sg.position.set(...sign.p); sg.rotation.y = sign.ry; level.add(sg); } }
// a tram stop: iron posts with brackets, a scalloped roof, a bench. Open toward ry
function tramShelter(x, z, ry, L = 4.2) { const K = MER.K, I = [.05, .1, .1], g = [], m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z), P = (k, q, c) => K.put(k, q.applyMatrix4(m), c); for (const a of [-L / 2 + .2, L / 2 - .2]) { P('iron', K.at(new THREE.CylinderGeometry(.05, .07, 2.9, 8), a, 1.45, -.7), I); P('iron', K.at(new THREE.TorusGeometry(.7, .03, 5, 10, Math.PI / 2), a, 2.2, 0, 0, Math.PI / 2, 0), I); }
  P('roof', K.at(K.cube(-L / 2 - .2, L / 2 + .2, -.04, .04, -1.2, .75, 1.6), 0, 2.98, 0, -.1), K.lin('#4f8a86')); P('iron', K.cube(-L / 2 - .2, L / 2 + .2, 2.78, 2.98, .34, .4), I); P('iron', K.cube(-L / 2 + .2, L / 2 - .2, .9, .95, -.74, -.7), I); K.bench(x - Math.sin(ry) * .4, z - Math.cos(ry) * .4, ry); }
if (MF) {
  // Spoke Seven's foot, the hull stair off the promenade, the forward-cap tram at the street's head
  travelPoint('go-spine', 0, -436, 2.6, 'ride Spoke Seven up to the Spine', () => travel('spine', 'spoke', 'Spoke Seven. Four minutes up, and the floor gets lighter all the way.'), 'SPOKE SEVEN · LIFT TO THE SPINE', { p: [0, 3.2, -438.5], ry: 0 });
  { // the hull stair: a stone doorway standing off the wall, forty steps going down, a lamp to find it by
    const K = MER.K, st = K.lin('#efe5cf'), t = canvasTex(256, 384, (g, w, h) => { g.fillStyle = '#0d0f12'; g.fillRect(0, 0, w, h); for (let i = 0; i < 13; i++) { const k = i / 13, y = h - 8 - k * h * .62, x = 10 + k * 62, v = 150 * (1 - k * .82) | 0; g.fillStyle = `rgb(${v},${v * .9 | 0},${v * .74 | 0})`; g.fillRect(x, y - 9, w - 2 * x, 9); g.fillStyle = `rgb(${v * .45 | 0},${v * .4 | 0},${v * .34 | 0})`; g.fillRect(x, y, w - 2 * x, 10); } const q = g.createRadialGradient(w / 2, h * .32, 2, w / 2, h * .32, 90); q.addColorStop(0, 'rgba(255,196,110,.75)'); q.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }, false);
    const d = new THREE.Mesh(new THREE.PlaneGeometry(2, 3), new THREE.MeshBasicMaterial({ map: t })); d.position.set(13.25, 1.5, -40); d.rotation.y = -Math.PI / 2; level.add(d);
    for (const e of [-1, 1]) { K.box('stone', st, 13.0, 14, 0, 3.1, -40 + e * 1, -40 + e * 1.45, { tile: 1.8 }); K.box('stone', st, 12.92, 14, 0, .35, -40 + e * .95, -40 + e * 1.52, { tile: 1.8 }); } K.box('stone', st, 13.0, 14, 3, 3.75, -41.45, -38.55, { tile: 1.8 }); K.box('stone', st, 12.86, 14, 3.75, 3.92, -41.6, -38.4, { tile: 1.8 }); K.box('stone', st, 12.7, 13.3, 0, .05, -41, -39, { tile: 1.8 }); K.box('iron', [.05, .06, .06], 13.24, 14, 0, 3, -41.1, -38.9); }
  travelPoint('go-hull', 12.8, -40, 2, 'take the hull stair down to the port gallery', () => travel('hull', 'stair', 'Down the hull stair. Forty steps and then the floor has windows in it.'), 'HULL STAIR · PORT GALLERY', { p: [12.97, 3.38, -40], ry: -Math.PI / 2 });
  tramShelter(-8, 22, 0);
  travelPoint('go-vaults', -8, 23, 2.4, 'take the tram to the forward cap · Structure and the Vaults', () => travel('vaults', 'cap', 'The forward-cap tram. Six stops, and every one of them a little richer.'), 'FORWARD CAP TRAM · STRUCTURE · VAULTS', { p: [-8, 2.98, 22.42], ry: 0 });
  MER.street.push(...MER.K.flush(level));
  if (ARRIVE === 'spoke') { player.x = 0; player.z = -428; player.yaw = 0; camYaw = Math.PI; }
  if (ARRIVE === 'stair') { player.x = 11.2; player.z = -40; player.yaw = -Math.PI / 2; camYaw = Math.PI / 2; }
  if (ARRIVE === 'cap') { player.x = -8; player.z = 20.5; player.yaw = Math.PI; camYaw = 0; }
}
// spine: lifted to game/levels/spine.js (loaded on demand)
// hull: lifted to game/levels/hull.js (loaded on demand)
// vaults: lifted to game/levels/vaults.js (loaded on demand)

