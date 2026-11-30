// ---------------------------------------------------------------- STRUCTURE AND THE VAULTS
// vaults: lifted to game/levels/vaults.js (loaded on demand)
function vaultsTick(dt) {
  for (const f of XS.frost) if ((f.t -= dt) <= 0 && Math.abs(f.z - player.z) < 20) { f.t = wr(1.5, 3.5); puff(f.x, 1.1, f.z, 0xd8e8f0, 1, .7, 3.5, .1); const p = PUFFS[PUFFS.length - 1]; if (p) p.o0 = .12; }
  if (!XS.seen.structure && player.z < -4) { XS.seen.structure = 1; say('Structure. Engineering offices in the old Constancy section. Lindqvist territory.', 'Every frame in the drum is drawn on a sheet in here. Somebody has been drawing circles on Section Eight.'); }
  if (!XS.seen.records && player.z < -31) { XS.seen.records = 1; say('Records. Every section of the drum, in drawers. Section Eight\'s drawer sticks.', 'My father was a hull rigger. He knew which drawers stick.'); }
  if (!XS.seen.vaults && player.z < -60) { XS.seen.vaults = 1; say('The Vaults. Two hundred and fourteen years of sleep in these pods, every one empty now.', 'Tenders turned them, fed them, cleaned them, eight generations. My mother keeps the Roll on the walls.', 'Quill\'s name is the newest. The cut is still bright.'); }
  xsObjective([['structure', 'Structure'], ['records', 'Records'], ['vaults', 'The Vaults']], 'Walk the Vaults · the Roll is on every wall');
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
if (MF) {
  // Spoke Seven's foot, the hull stair off the promenade, the forward-cap tram at the street's head
  travelPoint('go-spine', 0, -436, 2.6, 'ride Spoke Seven up to the Spine', () => travel('spine', 'spoke', 'Spoke Seven. Four minutes up, and the floor gets lighter all the way.'), 'SPOKE SEVEN · LIFT TO THE SPINE', { p: [0, 3.2, -438.5], ry: 0 });
  box(2.6, 3.2, .3, M.beam, 13.85, 1.6, -40, level); box(.2, 3.2, 2.6, M.beam, 13.7, 1.6, -38.6, level); box(.2, 3.2, 2.6, M.beam, 13.7, 1.6, -41.4, level);
  { const d = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.6), new THREE.MeshBasicMaterial({ color: 0x0a0c0e })); d.position.set(13.7, 1.3, -40); d.rotation.y = -Math.PI / 2; level.add(d); }
  travelPoint('go-hull', 12.8, -40, 2, 'take the hull stair down to the port gallery', () => travel('hull', 'stair', 'Down the hull stair. Forty steps and then the floor has windows in it.'), 'HULL STAIR · PORT GALLERY', { p: [13.6, 3.4, -40], ry: -Math.PI / 2 });
  { const g = new THREE.Group(); g.position.set(-8, 0, 22); level.add(g); box(4.2, .15, 2.2, M.beam, 0, 2.9, 0, g); for (const x of [-1.9, 1.9]) box(.12, 2.9, .12, M.beam, x, 1.45, -.9, g); box(3.4, .45, .5, LEDGE, 0, .25, -.8, g); }
  travelPoint('go-vaults', -8, 23, 2.4, 'take the tram to the forward cap · Structure and the Vaults', () => travel('vaults', 'cap', 'The forward-cap tram. Six stops, and every one of them a little richer.'), 'FORWARD CAP TRAM · STRUCTURE · VAULTS', { p: [-8, 3.3, 21.95], ry: 0 });
  if (ARRIVE === 'spoke') { player.x = 0; player.z = -428; player.yaw = 0; camYaw = Math.PI; }
  if (ARRIVE === 'stair') { player.x = 11.2; player.z = -40; player.yaw = -Math.PI / 2; camYaw = Math.PI / 2; }
  if (ARRIVE === 'cap') { player.x = -8; player.z = 20.5; player.yaw = Math.PI; camYaw = 0; }
}
// spine: lifted to game/levels/spine.js (loaded on demand)
// hull: lifted to game/levels/hull.js (loaded on demand)
// vaults: lifted to game/levels/vaults.js (loaded on demand)

