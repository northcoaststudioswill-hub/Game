// ================================================================ STANDING (Lore Bible: faction standing with the Council, the Outworks and the Shift)
// Choices across the chapters and the Drop move it. It changes Lindqvist's cut, what the Outworks pay, how long a warden waits.
function stand(k) { return clamp(((SAVE.stand || {})[k] || 0), -3, 3); }
function standAdd(k, d, why) { SAVE.stand = SAVE.stand || {}; const v = clamp((SAVE.stand[k] || 0) + d, -3, 3); if (v === (SAVE.stand[k] || 0)) return; SAVE.stand[k] = v; saveGame();
  if (G.phase === 'play') hint(`${{ council: 'Council', outworks: 'Outworks', shift: 'Shift' }[k]} standing ${d > 0 ? '+' : ''}${d}${why ? ' · ' + why : ''}`, 3.5); }
function standHTML() { const bar = k => { const v = stand(k); return `${'◆'.repeat(Math.max(0, v))}${'◇'.repeat(3 - Math.max(0, v))}${v < 0 ? ` <span style="color:#ff8a6a">${'▼'.repeat(-v)}</span>` : ''}`; };
  return `<div class="gc"><h4>Standing</h4><div class="stat"><span>The Council</span>${bar('council')} · Lindqvist's cut ${stand('council') >= 0 ? '−' : '+'}${Math.abs(stand('council')) * 2}%<span>The Outworks</span>${bar('outworks')} · their buyers pay ${stand('outworks') * 5 >= 0 ? '+' : ''}${stand('outworks') * 5}%<span>The Shift</span>${bar('shift')} · crew trust and Meridian prices</div></div>`; }
// prices the bible's way: tea is six minutes, a month's room 110 hours. Minutes are kept beside the hours
function payMins(m) { const have = (SAVE.hours || 0) * 60 + (SAVE.mins || 0); if (have < m) return false; const left = have - m; SAVE.hours = Math.floor(left / 60); SAVE.mins = left % 60; saveGame(); if ($('cnt') && TG) $('cnt').textContent = SAVE.hours; return true; }
const GALLEY = [
  { id: 'tea', name: 'Tea', mins: 6, desc: 'Six minutes. Your filter drains a little slower on the next drop, because you\'re calmer. Probably.', fn: () => { SAVE.calm = 1; say('Tea. Six minutes of somebody else\'s watch-hours, in a chipped mug. It tastes like the mess smells.'); } },
  { id: 'meal', name: 'A hot meal', mins: 40, desc: 'Forty minutes. You start the next drop with a little more in you.', fn: () => { SAVE.fed = 1; say('A hot meal. Sealer calls it stew. It has the texture of a decision.'); } },
  { id: 'letter', name: 'A letter to Meridian', mins: 120, desc: 'Two hours, through the Spine broker. It might arrive. Nobody answers convicts.', fn: () => { SAVE.letters = (SAVE.letters || 0) + 1; say(['I write to Idris. I write four drafts. I send the one that says nothing.', 'I write to my mother. I don\'t send it. I pay the two hours anyway.', 'I write to the Roll office asking if Quill\'s plate is polished. I know it is. I want somebody to write it down.'][(SAVE.letters - 1) % 3]); standAdd('shift', 1, 'a letter home'); } },
  { id: 'bunk', name: 'Your own bunk, a month', mins: 110 * 60, desc: 'A month\'s room is 110 hours. Up here it\'s a bunk with a curtain that\'s yours.', fn: () => { SAVE.bunk = 1; say('A curtain. My own. I close it and sit behind it for a full minute, just because I can.'); } },
];
function galleyPanel() { openPanel('The galley · priced in hours', body => { const m = SAVE.mins || 0;
  body.innerHTML = `<div class="wallet">Your hours <b>${SAVE.hours} h ${String(m).padStart(2, '0')} m</b></div>` + standHTML() + '<div class="cards" id="galc"></div>';
  const c = body.querySelector('#galc'); for (const g of GALLEY) { if (g.id === 'bunk' && SAVE.bunk) continue; const d = document.createElement('div'), price = g.mins >= 60 ? `${Math.floor(g.mins / 60)} h${g.mins % 60 ? ' ' + g.mins % 60 + ' m' : ''}` : `${g.mins} min`, can = SAVE.hours * 60 + m >= g.mins;
    d.className = 'gc'; d.innerHTML = `<h4>${g.name}</h4><p>${g.desc}</p><div class="row"><span class="cost">${price}</span><button type="button"${can ? '' : ' disabled'}>Buy</button></div>`;
    d.querySelector('button').onclick = () => { if (!payMins(g.mins)) return; g.fn(); tone(660, .1, 'sine', .05); G.panelRender(body); }; c.appendChild(d); } }); }
// ---- the Concession line: some sites touch the Landing's exclusion. Cross the painted line and a warden finds you
function lineTick(dt) {
  if (!RN || !RNS.line) return; const L_ = RNS.line, p = player, over = p.x < L_.x - .3;
  if (over && !L_.over) { L_.over = true; L_.t = 0; L_.warned = false; } if (!over && L_.over) { L_.over = false; L_.dot.visible = false; if (L_.t > 1) say('Back behind the line. The red dot slides off my chest like it was never there.'); }
  if (!L_.over) return; L_.t += dt; const wait = 3 + Math.max(0, stand('council'));
  L_.dot.visible = true; L_.dot.position.set(p.x, 1.3, p.z); L_.dot.scale.setScalar(.25 + Math.sin(G.t * 20) * .05);
  if (!L_.warned) { L_.warned = true; SFX.warn(true); say(L('WARDEN~', 'Convict. You are over the Concession line. Lethal force in three.'), 'There\'s a red dot on my chest from somewhere I can\'t see.'); if (!L_.firstTime) { L_.firstTime = true; standAdd('council', -1, 'over the Landing line'); } }
  L_.shotT = (L_.shotT ?? wait) - dt; if (L_.t > wait && L_.shotT <= 0) { L_.shotT = 1.6; const fz = clamp(p.z - 5, -43, -9), fx = Math.max(-39, p.x - 12), fake = { x: fx, z: fz, yaw: Math.atan2(p.x - fx, p.z - fz), T: { scale: 1 } }; fireBolt(fake, p.x, 1.1, p.z); const bt = bolts[bolts.length - 1]; if (bt) bt.life = 3; }
  if (L_.t > wait + 6 && !L_.patrol && (!G.enc || G.enc.done)) { L_.patrol = true; for (let i = 0; i < 3; i++) { const e = spawnEnemy(i === 1 ? 'wardenGun' : 'warden', L_.x - 14 - i * 2, p.z - 6 + i * 3); e.wake = .5 + i * .4; } say(L('WARDEN!', 'Concession wardens. Hands where we can see them, convict.')); }
}
// ---- a supply pod from the voyage, its orbit finally decayed: a streak, an impact, and acid eating the prize
function podTick(dt) {
  if (!RN || !RNS.podAt || HBS.done || !HBS.landed) return; const S = HBS;
  if (!RNS.pod && G.t - (S.landT || 0) > RNS.podAt) { const x = clamp(player.x + rnd(-14, 14), -15, 15), z = clamp(player.z - rnd(8, 18), -42, -12); RNS.pod = { x, z, t: 0, hit: false };
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: new THREE.Color(3, 2.2, 1.4), blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(4); scene.add(s); RNS.pod.s = s;
    say(L('NOOR~', 'Something\'s coming down. A voyage supply pod, three hundred years in a decaying orbit, and it picked today.'), 'A streak across the yellow sky, getting brighter.'); }
  const P = RNS.pod; if (!P) return; P.t += dt;
  if (!P.hit) { const k = Math.min(1, P.t / 5); P.s.position.set(P.x + (1 - k) * 160, 2 + (1 - k) * 220, P.z - (1 - k) * 120); P.s.scale.setScalar(4 + k * 6);
    if (k >= 1) { P.hit = true; scene.remove(P.s); shake(1); REC.on ? REC.sfx('ct-pod', 1) : (SFX.big(), SFX.rumble(2)); hitFlash(P.x, 2, P.z, 3); debris(P.x, 1, P.z, 14); for (let i = 0; i < 4; i++) puff(P.x, .5, P.z, 0x8a7a5a, 6, 2, 2.4, 1.6);
      const cr = new THREE.Mesh(new THREE.CircleGeometry(2.4, 24), new THREE.MeshBasicMaterial({ color: 0x1a1610, transparent: true, opacity: .8, depthWrite: false })); cr.rotation.x = -Math.PI / 2; cr.position.set(P.x, .02, P.z); scene.add(cr);
      P.item = item('pod', 'Voyage supply pod, sealed', Math.round(260 * (RNS.pay || 1) * mk('pod')), P.x, P.z, 'pod'); P.v0 = P.item.hours; P.mesh = box(1.4, 1, 2.2, mat(TEX.hull, 0xb8b0a0, .6, .6), P.x, .5, P.z, scene); P.mesh.rotation.set(.3, rnd(0, 3), .2);
      hint('A supply pod · the acid starts on it straight away · get to it', 5); } return; }
  if (P.item && !P.item.taken) { P.item.hours = Math.max(Math.round(P.v0 * .4), Math.round(P.v0 * (1 - (P.t - 5) / 70))); if (Math.random() < dt * 3) puff(P.x, 1, P.z, 0xc8e050, 1, .6, .8, .5); }
  if (P.item && P.item.taken && P.mesh) { scene.remove(P.mesh); P.mesh = null; say(`The pod's mine. ${P.item.hours} hours of it, anyway. The acid had the rest.`); }
}
const RNS = { beats: {} };
const C_daily = () => RNS.c && (RNS.c.daily || RNS.c.label);
if (RN) {
  const C = RNS.c = OW ? { n: 0, r: mulberry(70719), site: 'camp', opp: 'outwork', weather: 'rain', tier: 2, event: null, short: 'The Outworks', label: 'The Outworks', name: 'The Outworks · Karaca\'s camp · Outwork League · acid rain · grade 2' } : DY ? makeDaily() : SAVE.pick ? boardContract(SAVE.pick) : makeContract(SAVE.runs || 0), r = C.r, rr = (a, b) => a + r() * (b - a);
  // LK: where things ended up, for 22i, which gives every one of them something to look at. The layout itself is all decided here
  const LK = RNS.look = { n0: scene.children.length, props: [], lockers: [], tents: [], keep: m => { m.userData.keep = 1; return m; } };
  if (C.opp === 'rival' && typeof rivalSetup === 'function') rivalSetup(C); // which tug, and what they remember
  HBS.drainMul = C.weather === 'storm' ? 1.35 : 1; if (SAVE.calm || SAVE.fed) { HBS.drainMul *= (SAVE.calm ? .95 : 1) * (SAVE.fed ? .9 : 1); SAVE.calm = SAVE.fed = 0; saveGame(); }
  if (C.weather === 'storm') { scene.fog.near = 10; scene.fog.far = 70; }
  if (C.weather === 'clear') { HBS.rainMesh.visible = false; HBS.noRain = true; scene.fog.far = 170; }
  const scale = 1 + .15 * (C.tier - 1), pay = (1 + .25 * (C.tier - 1)) * (C.site === 'ruin' ? 1.3 : 1) * ((SAVE.tug || {}).workshop ? 1.15 : 1) * (hasCrew('MIRIAM') && !SAVE.landing ? 1.15 + .05 * crewLvl('MIRIAM') : 1) * (SAVE.windowBonus ? 1.1 : 1) * (C.night ? 1.3 : 1); if (SAVE.windowBonus) { SAVE.windowBonus = 0; saveGame(); }
  MD.sub = C.name.split(' · ').slice(0, 2).join(' · '); $('tsub').textContent = MD.sub; $('tblurb').textContent = C.name.split(' · ').slice(1).join(' · ') + '.';
  // props by site type: cover to fight around
  if (C.site === 'ruin') { const dm = new THREE.Mesh(new THREE.SphereGeometry(40, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6a7a80, wireframe: true })); dm.position.set(rr(-30, 30), -10, -110); scene.add(dm); }
  const mats = { camp: mat(TEX.hull, 0x8a7a5a, .8, .35), wreck: mat(TEX.hull, 0x9a968c, .75, .55), station: mat(TEX.hull, 0xa09a8a, .7, .6), outpost: mat(TEX.hull, 0xb8b4a4, .8, .3), ruin: mat(TEX.hull, 0xc8d0d4, .35, .6), dome: mat(TEX.hull, 0x8a9a9c, .5, .5), rig: mat(TEX.hull, 0x7a6a52, .8, .55), landers: mat(TEX.hull, 0xa8a49a, .6, .55), relay: mat(TEX.hull, 0xb8bcc0, .45, .7) }, pm = mats[C.site]; RNS.pay = pay;
  const free = (x, z, rad) => (RNS.trench && x > RNS.trench.tx - 1.4) || (RNS.pocket && x < RNS.pocket.x1 + .6 && z < RNS.pocket.z1 + .6) || (RNS.hullWall && Math.abs(z + 29) < 1.4 && x < -6.6) ? false : Math.abs(x) > 2.4 || z < -40 ? blockers.every(b => x < b.x0 - rad || x > b.x1 + rad || z < b.z0 - rad || z > b.z1 + rad) : false;
  let placed = 0;
  for (let i = 0; i < 60 && placed < 11; i++) {
    const x = rr(-16, 16), z = rr(-41, -12), w = rr(1.4, 3.2), d = rr(1, 2.4), h = r() < .45 ? rr(.8, 1.3) : rr(1.6, 3);
    if (!free(x, z, 1.4)) continue; placed++;
    LK.props.push([x, z, w, d, h]); if (C.site === 'wreck') rr(-.2, .2);
    blockers.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y1: h });
  }
  LK.far0 = scene.children.length;
  if (C.site === 'station') { const t = new THREE.Mesh(new THREE.CylinderGeometry(14, 18, 110, 24), mat(null, 0x3d3b35, .8, .5)); t.position.set(rr(-60, 60), 53, -120); scene.add(t); }
  if (C.site === 'wreck') { const hull = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 22, 20, 1, true), pm); hull.rotation.set(Math.PI / 2, 0, .4); hull.position.set(rr(-30, 30), 2, -75); scene.add(hull); }
  if (C.site === 'camp') {
    const canvas = new THREE.MeshStandardMaterial({ color: 0x8a7650, roughness: .95, side: THREE.DoubleSide }), canvas2 = new THREE.MeshStandardMaterial({ color: 0x5a6a5a, roughness: .95, side: THREE.DoubleSide });
    const mark = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#2a2a24'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9a21b'; g.lineWidth = 14; g.beginPath(); g.arc(w / 2, h / 2, 80, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w / 2, 30); g.lineTo(w / 2, h - 30); g.moveTo(30, h / 2); g.lineTo(w - 30, h / 2); g.stroke(); }, false); // the League's mark: a ring, quartered
    for (let i = 0, k = 0; i < 60 && k < 5; i++) { const x = rr(-15, 15), z = rr(-40, -16); if (!free(x, z, 2.2)) continue; k++; // tents: half-cylinders of patched canvas on poles
      const t = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 3.4, 14, 1, true, 0, Math.PI), k % 2 ? canvas : canvas2); t.rotation.set(0, rr(0, 3), Math.PI / 2); t.rotation.order = 'YXZ'; t.rotation.x = Math.PI / 2; t.position.set(x, 0, z); scene.add(t); LK.tents.push([x, z, k]);
      blockers.push({ x0: x - 1.7, x1: x + 1.7, z0: z - 1.7, z1: z + 1.7 }); }
    for (const [x, z] of [[-22, -22], [23, -30]]) { const hab = new THREE.Mesh(new THREE.SphereGeometry(5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), pm); hab.position.set(x, 0, z); scene.add(hab); box(1.6, 2.2, .3, M.dark, x + (x < 0 ? 4.8 : -4.8), 1.1, z, scene); }
    { const rig = new THREE.Group(); rig.position.set(-9, 0, -58); scene.add(rig); // the salvage rig: a truss tower with a crane arm and a hook
      for (const [lx, lz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { const leg = box(.35, 22, .35, M.beam, lx, 11, lz, rig); leg.rotation.z = lx * .015; }
      for (let y = 3; y < 22; y += 3.5) { box(4.2, .2, .2, M.beam, 0, y, -2, rig); box(4.2, .2, .2, M.beam, 0, y, 2, rig); box(.2, .2, 4.2, M.beam, -2, y, 0, rig); box(.2, .2, 4.2, M.beam, 2, y, 0, rig); }
      const arm = box(16, .5, .5, M.beam, 8, 22, 0, rig); box(.06, 9, .06, M.beam, 15, 17.5, 0, rig); box(1.2, .8, .8, M.hazard, 15, 12.8, 0, rig, .6);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(.3, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1, .4) })); lamp.position.set(0, 22.6, 0); rig.add(lamp); RNS.rigLamp = lamp; }
    for (const [x, z, ry] of [[30, -8, .6], [-32, -44, -.4]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); // League ships, grounded on their skids
      box(5, 3, 14, pm, 0, 2.4, 0, g); box(9, .5, 4, pm, 0, 2.2, -2, g); box(2.4, 1.4, 3, M.dark, 0, 4.4, 4.5, g); for (const sx of [-1.8, 1.8]) box(.3, 1, 10, M.beam, sx, .5, 0, g); }
    for (const [x, z] of [[-14.6, -18], [14.6, -34]]) { const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2), new THREE.MeshBasicMaterial({ map: mark, side: THREE.DoubleSide })); ban.position.set(x, 3, z); ban.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(ban); box(.12, 4.2, .12, M.beam, x, 2.1, z - .8, scene); }
  }
  // ---- the new sites: drowned domes, a seabed rig at low tide, a graveyard of landers, a fallen Listening relay
  if (C.site === 'dome') { const gm = new THREE.MeshStandardMaterial({ color: 0x9ab0b8, roughness: .2, metalness: .3, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false });
    for (const [x, z, rad] of [[-40, -70, 22], [35, -95, 30], [5, -150, 40], [-70, -130, 26]]) { const d = new THREE.Mesh(new THREE.SphereGeometry(rad, 28, 14, 0, Math.PI * 2, 0, Math.PI * .42), gm); d.position.set(x, -rad * .55, z); scene.add(d);
      const rib = new THREE.Mesh(new THREE.SphereGeometry(rad * 1.002, 14, 7, 0, Math.PI * 2, 0, Math.PI * .42), new THREE.MeshBasicMaterial({ color: 0x3a4448, wireframe: true })); rib.position.copy(d.position); scene.add(rib); }
    const water = new THREE.Mesh(new THREE.CircleGeometry(60, 40), new THREE.MeshStandardMaterial({ color: 0x24363a, roughness: .08, metalness: .6, envMap: ENV.rt.texture, transparent: true, opacity: .8 })); water.rotation.x = -Math.PI / 2; water.position.set(0, .03, -110); scene.add(water); }
  if (C.site === 'rig') { const g = new THREE.Group(); g.position.set(rr(-20, 20), 0, -95); scene.add(g); // the rig, standing in wet sand with the sea gone out
    for (const [lx, lz] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) { box(1.6, 34, 1.6, pm, lx, 17, lz, g); box(2.6, 6, 2.6, mat(null, 0x3a4a3a, .9, .1), lx, 3, lz, g); }
    box(22, 3, 22, pm, 0, 34, 0, g); box(8, 10, 8, pm, -4, 40, -3, g); box(.6, 18, .6, M.beam, 6, 45, 4, g);
    for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(rr(1.5, 4), 20), new THREE.MeshStandardMaterial({ color: 0x2a3a3c, roughness: .05, metalness: .7, envMap: ENV.rt.texture })); p.rotation.x = -Math.PI / 2; p.position.set(rr(-30, 30), .03, rr(-80, -45)); scene.add(p); } }
  if (C.site === 'landers') for (let i = 0; i < 7; i++) { const g = new THREE.Group(); g.position.set(rr(-60, 60), 0, rr(-150, -55)); g.rotation.set(rr(-.3, .3), rr(0, 6), rr(-.5, .5)); scene.add(g);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(rr(3, 5), rr(4, 6.5), rr(7, 12), 10), pm); body.position.y = 3; g.add(body); const cone = new THREE.Mesh(new THREE.ConeGeometry(4, 4, 10), pm); cone.position.y = 9; g.add(cone);
    for (let k = 0; k < 3; k++) { const leg = box(.5, 5, .5, M.beam, Math.cos(k * 2.1) * 4.6, 0, Math.sin(k * 2.1) * 4.6, g); leg.rotation.z = Math.cos(k * 2.1) * .4; } }
  if (C.site === 'relay') { const g = new THREE.Group(); g.position.set(rr(-25, 25), 0, -100); g.rotation.set(-1.1, rr(-.6, .6), .2); scene.add(g); // a Listening dish, fallen from orbit and half buried
    const dish = new THREE.Mesh(new THREE.SphereGeometry(28, 32, 10, 0, Math.PI * 2, 0, Math.PI * .28), new THREE.MeshStandardMaterial({ color: 0xc8ccd0, roughness: .35, metalness: .8, side: THREE.DoubleSide, envMap: ENV.rt.texture })); g.add(dish);
    const boom = box(1.2, 30, 1.2, M.beam, 0, 18, 0, g); boom.rotation.x = .05; const head = box(4, 4, 4, pm, 0, 33, 0, g);
    for (let i = 0; i < 6; i++) { const c = box(.18, .18, rr(14, 30), M.dark, rr(-12, 12), .1, rr(-60, -20), scene); c.rotation.y = rr(-.6, .6); } }
  LK.far1 = scene.children.length;
  // ---- secrets: one hidden Landing-era cache per site; walk close (or bring the scanner) and it glints
  { let sx = 0, sz = 0; for (let i = 0; i < 40; i++) { sx = rr(-15, 15); sz = rr(-40, -16); if (free(sx, sz, 1.2) && !inPool(sx, sz)) break; }
    const hatch = LK.hatch = LK.keep(box(1.2, .12, 1.2, mat(TEX.hull, 0x6a6458, .7, .5), sx, .06, sz, scene)), glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: new THREE.Color(2, 1.8, 1.2), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
    glint.position.set(sx, .5, sz); glint.scale.setScalar(.9); scene.add(glint); RNS.secret = { x: sx, z: sz, glint, open: false };
    USES.push({ id: 'secret', x: sx, z: sz, r: 1.5, label: () => `${KEY.use}: prise up the hatch`, can: () => !RNS.secret.open && (SAVE.scanner || Math.hypot(player.x - sx, player.z - sz) < 4 || hasCrew('NOOR') && crewLvl('NOOR') >= 2), use: () => { RNS.secret.open = true; hatch.rotation.x = -1.2; hatch.position.y = .5; REC.on ? REC.sfx('ct-hatch', .9) : SFX.clang();
      learn('landing'); learn('deferral');
      const li = LOGS.findIndex((l, i) => !(SAVE.logs || []).includes(i)); const k = li < 0 ? (C.n % LOGS.length) : li; SAVE.logs = [...new Set([...(SAVE.logs || []), k])]; saveGame();
      const val = Math.round(60 * pay); HBS.hours += val; HBS.got.push({ name: 'Landing-era cache' });
      say('A cache under the grit, sealed since the Landing. Somebody hid this from the sea, or from someone.', L('LOG · ' + LOGS[k].who, LOGS[k].text));
      if (SAVE.companion === 'MIRIAM') after(() => say(L('MIRIAM~', LOGS[k].miriam || 'Keep that. Everything from the Landing is worth keeping.')), 4000);
      hint(`Log ${(SAVE.logs || []).length} of ${LOGS.length} · read them on the tug`, 4); } }); }
  // ---- traversal: a trench you grapple across to a cache, a line from a tower to the bunker
  { const tz0 = -42, tz1 = -12, tx = 13.2; // the trench
    const tr = new THREE.Mesh(new THREE.PlaneGeometry(1.6, tz1 - tz0), new THREE.MeshBasicMaterial({ color: 0x050403 })); tr.rotation.x = -Math.PI / 2; tr.position.set(tx, .02, (tz0 + tz1) / 2); scene.add(tr);
    for (const sx of [-.85, .85]) box(.25, .3, tz1 - tz0, M.dark, tx + sx, .15, (tz0 + tz1) / 2, scene);
    blockers.push({ x0: tx - .9, x1: tx + .9, z0: tz0, z1: tz1 }); RNS.trench = { tx, z0: tz0, z1: tz1 };
    const gz = LK.gz = rr(-36, -18); item('cache0', 'Voyage tool chest', Math.round(120 * pay * mk('locker')), 16.2, gz, 'cable'); item('cache1', 'Spool of voyage cable', Math.round(55 * pay * mk('cable')), 16.4, gz - 2.4, 'cable');
    const post = box(.2, 1.8, .2, M.hazard, 15, .9, gz - 1, scene, .5); post.userData.grapple = 1;
    for (const [fx, tx2, id, lbl] of [[11.6, 15, 'grapple-over', 'grapple across the trench'], [14.7, 11.4, 'grapple-back', 'grapple back across']]) USES.push({ id, x: fx, z: gz - 1, r: 1.6, label: () => `${KEY.use}: ${lbl}`, can: () => !TRAV.on, use: () => {
      if (!SAVE.grapple) { hint('A trench with a cache beyond it · needs the grapple (tug bench)', 4); if (!RNS.beats.trench) { RNS.beats.trench = 1; say('The ground just stops. Somebody\'s cache on the far side, and three metres of nothing in between.'); } return; }
      REC.on ? REC.sfx('ct-grapple', .9) : tone(900, .15, 'square', .04, -600); trav([[player.x, 0, player.z], [(fx + tx2) / 2, 1.8, gz - 1], [tx2, 0, gz - 1]], .9); } }); }
  { const bx = -15.5, bz = -13, ex = -3.6, ez = -41.5; // the tower and the line
    for (const [lx, lz] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) box(.18, 7, .18, M.beam, bx + lx, 3.5, bz + lz, scene); box(1.8, .15, 1.8, M.beam, bx, 7, bz, scene); blockers.push({ x0: bx - .8, x1: bx + .8, z0: bz - .8, z1: bz + .8 });
    const L = Math.hypot(ex - bx, ez - bz, 7 - 2.4), cab = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, L, 4), M.dark); cab.position.set((bx + ex) / 2, (7.4 + 2.6) / 2, (bz + ez) / 2); cab.lookAt(ex, 2.6, ez); cab.rotateX(Math.PI / 2); scene.add(cab);
    box(.3, 2.6, .3, M.beam, ex, 1.3, ez, scene);
    USES.push({ id: 'zip', x: bx + 1.2, z: bz, r: 1.6, label: () => `${KEY.use}: climb the tower and ride the line to the bunker`, can: () => !TRAV.on, use: () => { REC.on ? REC.sfx('ct-zip', .9) : SFX.clang(); trav([[player.x, 0, player.z], [bx, 0, bz], [bx, 7.2, bz], [ex, 1.4, ez], [ex + .8, 0, ez + .8]], 3.2, [.12, .3, .9, 1]);
      if (!RNS.beats.zip) { RNS.beats.zip = 1; say('Old survey line, still taut. I clip on and let Harbor do the rest.'); } } }); }
  // ---- more ways across: a wreck hull to climb, a walkway that won't last, a crane hook, a welded shutter
  { const wz = -29, wx0 = -17.6, wx1 = -7.2; const hullW = box(wx1 - wx0, 2.6, .5, pm, (wx0 + wx1) / 2, 1.3, wz, scene); RNS.hullWall = 1; hullW.rotation.z = .03; blockers.push({ x0: wx0, x1: wx1, z0: wz - .35, z1: wz + .35 });
    for (let i = 0; i < 4; i++) box(.15, .15, .7, M.beam, wx0 + 1.5 + i * 2.6, 2.1 - i * .2, wz + .3, scene); // handholds
    for (const [fz, tz, id] of [[wz + 1.5, wz - 1.6, 'climb-over'], [wz - 1.5, wz + 1.6, 'climb-back']]) USES.push({ id, x: -12, z: fz, r: 1.5, label: () => `${KEY.use}: climb over the hull plate`, can: () => !TRAV.on, use: () => { SFX.clang(); trav([[player.x, 0, player.z], [-12, 0, fz], [-12, 2.8, wz], [-12, 0, tz]], 1.3, [0, .2, .65, 1]); } }); }
  { const T_ = RNS.trench, wz = -16.5, walk = LK.keep(box(2.4, .12, .9, mat(null, 0x6a4a30, .9, .3), T_.tx, .2, wz, scene)); RNS.walkway = { m: walk, uses: 0 };
    for (const [fx, tx2, id] of [[11.6, 15, 'walk-over'], [14.7, 11.4, 'walk-back']]) USES.push({ id, x: fx, z: wz, r: 1.4, label: () => `${KEY.use}: cross the rusted walkway`, can: () => !TRAV.on && RNS.walkway.uses < 2, use: () => {
      RNS.walkway.uses++; REC.on ? REC.sfx('ct-walk', .9) : SFX.clang(); trav([[player.x, 0, player.z], [fx, 0, wz], [(fx + tx2) / 2, .15, wz], [tx2, 0, wz]], 1.8);
      if (RNS.walkway.uses === 1) say('It creaks. It holds. It will not do that twice.'); else after(() => { RNS.walkway.fall = 1; REC.on ? REC.sfx('ct-fall', 1) : SFX.big(); say('Behind me the walkway lets go and drops into the dark. That was the last one.'); }, 1900); } }); }
  { const cx = 7.5, cz = -9.6; box(.5, 9, .5, M.hazard, cx, 4.5, cz, scene, .5); const arm = box(.3, .3, 30, M.beam, cx, 9, cz - 15, scene); blockers.push({ x0: cx - .4, x1: cx + .4, z0: cz - .4, z1: cz + .4 });
    const hook = LK.keep(box(.4, .6, .4, M.dark, cx, 6.5, cz - 1, scene)); box(.03, 2.4, .03, M.dark, cx, 7.8, cz - 1, scene); RNS.hook = hook;
    USES.push({ id: 'crane', x: cx - 1, z: cz - 1, r: 1.5, label: () => `${KEY.use}: ride the crane hook down the site`, can: () => !TRAV.on, use: () => { REC.on ? REC.sfx('ct-crane', .9) : SFX.rumble(1); trav([[player.x, 0, player.z], [cx, 0, cz - 1], [cx, 5.4, cz - 1], [cx, 5.4, cz - 27], [cx - .8, 0, cz - 28.6]], 4.4, [0, .1, .3, .9, 1]);
      if (!RNS.beats.crane) { RNS.beats.crane = 1; say('The crane still runs. Of course it does. Machines down here outlive everybody.'); } } }); }
  { const px = -12.5, pz = -37; box(.15, 1.9, 7, M.beam, px, .95, pz - 3.5, scene); blockers.push({ x0: px - .15, x1: px + .15, z0: -44, z1: pz });
    box(2.8, 1.9, .15, M.beam, -16.6, .95, pz, scene); box(1.1, 1.9, .15, M.beam, -13.05, .95, pz, scene); blockers.push({ x0: -18, x1: -15.2, z0: pz - .15, z1: pz + .15 }, { x0: -13.6, x1: -12.5, z0: pz - .15, z1: pz + .15 });
    const sh = LK.keep(box(1.6, 1.9, .12, mat(null, 0x4a4e52, .5, .8), -14.4, .95, pz, scene)), weld = LK.keep(box(1.62, .1, .14, M.stripRed, -14.4, 1, pz, scene)), shB = { x0: -15.2, x1: -13.6, z0: pz - .15, z1: pz + .15 }; blockers.push(shB);
    RNS.pocket = { x0: -18, x1: -12.5, z0: -44, z1: pz }; RNS.shutter = { open: false, p: 0, sh, weld, shB };
    item('pocket0', 'Voyage locker, welded inside a yard', Math.round(140 * pay * mk('locker')), -15.4, -41, 'cable');
    USES.push({ id: 'shutter', x: -14.4, z: pz + 1, r: 1.5, label: () => SAVE.cutter ? `Hold ${KEY.use}: cut the welded shutter` : 'A welded shutter · needs the plasma cutter', can: () => !RNS.shutter.open, use: () => { if (!SAVE.cutter) hint('Welded shut · the plasma cutter (tug bench) opens it', 3); } }); }
  // ---- the Concession line: on some sites the Landing's exclusion starts at the yard's west edge
  if (!OW && !C.daily && (C.site === 'dome' || C.site === 'relay' || r() < .25)) { const lx = -18; RNS.line = { x: lx, over: false, t: 0 }; WALK.push({ x0: -19.5, x1: -16.5, z0: -44, z1: -8, h: 40 });
    const lm = new THREE.Mesh(new THREE.PlaneGeometry(.35, 36), new THREE.MeshBasicMaterial({ color: 0xff3a1a, transparent: true, opacity: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); lm.rotation.x = -Math.PI / 2; lm.position.set(lx, .03, -26); scene.add(lm);
    const warn = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#d9a21b'; g.fillRect(0, 0, w, h); g.fillStyle = '#16140f'; g.font = 'bold 26px monospace'; g.fillText('CONCESSION LINE', 14, 46); g.font = 'bold 20px monospace'; g.fillText('LETHAL FORCE BEYOND', 14, 84); g.fillText('BY ORDER · LINDQVIST', 14, 112); }, false);
    for (let z = -12; z > -42; z -= 7) { box(.12, 1.8, .12, M.beam, lx, .9, z, scene); const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .6), new THREE.MeshBasicMaterial({ map: warn, side: THREE.DoubleSide })); sg.position.set(lx, 1.5, z - .7); sg.rotation.y = Math.PI / 2; scene.add(sg); }
    RNS.line.dot = new THREE.Mesh(new THREE.RingGeometry(.12, .2, 16), new THREE.MeshBasicMaterial({ color: 0xff2010, depthTest: false })); RNS.line.dot.visible = false; RNS.line.dot.renderOrder = 30; scene.add(RNS.line.dot);
    for (const [n, v, x, z] of [['Landing-era chamber seal', 180, -30, -20], ['Colony dome strut, alloy', 120, -34, -32], ['Archive crate, waterlogged', 210, -26, -38]]) item('beyond' + x, n, Math.round(v * pay), x, z, 'pod');
    hint('A painted line at the west edge: the Landing\'s exclusion starts there', 5); }
  RNS.podAt = r() < .45 ? rr(55, 110) : null;
  // the bunker at the back: the objective lives inside
  LK.sign = C.daily ? 'DAILY' : `SITE ${String(C.n + 1).padStart(3, '0')}`;
  // acid
  for (let i = 0, k = 0; i < 40 && k < 2 + Math.floor(C.tier / 2); i++) { const x = rr(-14, 14), z = rr(-38, -14), rad = rr(1.2, 2.2); if (Math.abs(x) < 2 && z > -20) continue; if (!free(x, z, rad)) continue; acidPool(x, z, rad); k++; }
  // wreckage laid across some of the acid: walk the plank and the acid can't reach you
  for (const q of POOLS.slice()) { if (r() < .55) continue; const a = r() * Math.PI, L = q.r * 2 + .8;
    const pl = box(L, .14, .7, pm, q.x, .1, q.z, scene); pl.rotation.y = a; PLANKS.push({ x: q.x, z: q.z, a, L }); }
  // salvage
  const kinds = [['Voyage alloy plate', 35, 'plate'], ['Spool of voyage cable', 55, 'cable'], ['Condenser coil', 70, 'cable'], ['Preservation chamber, empty', 140, 'pod']];
  for (let i = 0, k = 0; i < 80 && k < 5 + Math.floor(C.tier / 2); i++) {
    const x = rr(-15, 15), z = rr(-40, -12); if (!free(x, z, 1.2) || inPool(x, z)) continue; const kd = kinds[(r() * (k === 0 ? 3 : kinds.length)) | 0];
    item('r' + k, kd[0], Math.round(kd[1] * pay * mk(kd[2])), x, z, kd[2]); k++;
  }
  // sealed lockers: a cutter opens them
  for (let i = 0, k = 0; i < 40 && k < 1 + (C.tier >= 3 ? 1 : 0); i++) {
    const x = rr(-15, 15), z = rr(-40, -14); if (!free(x, z, 1) || inPool(x, z)) continue; const kk = k++;
    box(1.1, 1.3, .8, mat(null, 0x3a3f45, .5, .8), x, .65, z, scene); const seal = LK.keep(box(1.12, .12, .82, M.stripRed, x, .9, z, scene)); LK.lockers.push([x, z]);
    blockers.push({ x0: x - .55, x1: x + .55, z0: z - .4, z1: z + .4 }); const val = Math.round(110 * pay * mk('locker')); let open = false, beam = null;
    if (SAVE.scanner) { beam = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 14, 6), new THREE.MeshBasicMaterial({ color: 0xff6a4a, transparent: true, opacity: .35, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); beam.position.set(x, 7, z); scene.add(beam); }
    USES.push({ id: 'lock' + kk, x, z, r: 1.6, can: () => !open, use: () => {
      if (!SAVE.cutter) { hint('Sealed voyage locker · needs a plasma cutter (tug bench)', 3.5); if (!RNS.beats.locked) { RNS.beats.locked = 1; say('Sealed. Whatever\'s in there was worth welding shut three hundred years ago.'); } return; }
      if (HBS.load + 25 > haulCap()) { hint(`Too heavy to carry the locker's contents · ${HBS.load} / ${haulCap()} kg`, 3.5); return; }
      open = true; seal.material = M.screen; SFX.zap(); spark(x, 1, z, 0x9fe8ff, 14, 3); HBS.hours += val; { const v = { name: 'Sealed voyage locker', hours: val, w: 25 }; HBS.carried.push(v); HBS.load += 25; } HBS.got.push({ name: 'Sealed voyage locker' }); hint(`+${val} h · Sealed voyage locker`, 3.5); if (beam) beam.visible = false; } });
  }
  RNS.core = item('r-core', 'Site data core', Math.round(200 * pay * mk('core')), 208, -62, 'core');
  item('r-core2', 'Buried survey cache', Math.round(90 * pay), rr(-3, 3), -50, 'cable');
  if (r() < .6) item('r-filt', 'Spare filter', 0, rr(-14, 14), rr(-30, -14), 'filter');
  if (C.arc) item('arc', ARCS[C.arc].item, 0, 9, -30, 'cable');
  // opposition
  const T = {
    rival: { a: 'rival', g: 'rivalGun', boss: 'boss', who: 'CREW BOSS!', bossLine: ['This coast\'s spoken for, convict.', 'Somebody bought this site from Sealer before you did.'] },
    machines: { a: 'loader', g: 'sentry', boss: 'colony', who: '', bossLine: [] },
    outwork: { a: 'outworker', g: 'outworkerGun', boss: 'foreman', who: 'FOREMAN!', bossLine: ['That core is League salvage, convict. Karaca\'s word on it.', 'You took the Ox from us once, Commander. You don\'t get to take this.'] },
    poachers: { a: 'poacher', g: 'poacherGun', boss: 'chief', who: 'POACHER CHIEF!', bossLine: ['Concession convict. Lindqvist\'s dog, on a chain.', 'We take what the Council forgot. Tonight that\'s you.'] },
  }[C.opp];
  Object.assign(ENEMY_TYPES, {
    loader: ENEMY_TYPES.loader || { hp: 95, speed: 1.9, reach: 2.1, windup: .95, dmg: 14, poise: 1, suit: 0xc9a227, trim: 0x1c1a14, visor: 0xff2a10, weapon: 'maul', scale: 1.35 },
    sentry: ENEMY_TYPES.sentry || { hp: 40, speed: 2.2, reach: 1.5, windup: .5, dmg: 8, poise: 0, suit: 0x8a8f94, trim: 0x2a2c2e, visor: 0xff2a10, weapon: 'gun', scale: 1.05, ranged: true },
    colony: { hp: 150, speed: 2.1, reach: 2.2, windup: .8, dmg: 18, poise: 1, suit: 0xd8dcd8, trim: 0x2a4a4a, visor: 0x40fff0, weapon: 'maul', scale: 1.45, charger: true },
    poacher: { hp: 34, speed: 4.2, reach: 1.6, windup: .4, dmg: 11, poise: 0, suit: 0x3a2a4a, trim: 0x18121e, visor: 0xff50ff, weapon: 'bar', scale: .97 },
    poacherGun: { hp: 30, speed: 3.4, reach: 1.5, windup: .45, dmg: 9, poise: 0, suit: 0x3a2a4a, trim: 0x18121e, visor: 0xff50ff, weapon: 'gun', scale: .97, ranged: true },
    chief: { hp: 165, speed: 3.4, reach: 2.1, windup: .65, dmg: 18, poise: 1, suit: 0x2a1a3a, trim: 0x100a16, visor: 0xff40c0, weapon: 'maul', scale: 1.22, charger: true },
  });
  ENEMY_TYPES.boss = { ...ENEMY_TYPES.boss, charger: true };
  const spawnScaled = (type, x, z) => { const e = spawnEnemy(type, x, z); e.T = { ...e.T, hp: Math.round(e.T.hp * scale), dmg: Math.round(e.T.dmg * (1 + .08 * (C.tier - 1))) }; e.hp = e.T.hp; return e; };
  const edge = () => { for (let i = 0; i < 30; i++) { const x = rr(-15, 15), z = rr(-42, -30); if (free(x, z, .6) && !inPool(x, z)) return [x, z]; } return [rr(-4, 4), -36]; };
  RNS.spawn = i => { const [x, z] = edge(); const e = spawnScaled(i % 2 ? T.g : T.a, x, z); e.wake = .5 + i * .3; if (G.enc) { G.enc.done = false; } };
  // ---- the bunker goes down: a breaker to throw, a lift, and a dark lower level where the core is kept
  { const lift = box(2.2, .15, 2.2, M.hazard, 0, .08, -58.4, scene, .6); for (const [x, z] of [[-1.1, -59.5], [1.1, -59.5]]) box(.12, 3.6, .12, M.beam, x, 1.8, z, scene); box(2.4, .2, .2, M.beam, 0, 3.6, -59.5, scene);
    const brk = box(.5, .7, .2, M.dark, 4.6, 1.3, -50, scene), led = LK.keep(box(.12, .12, .05, M.stripRed, 4.48, 1.55, -49.86, scene)); RNS.lift = { powered: false, p: 0 };
    USES.push({ id: 'breaker', x: 4.1, z: -50, r: 1.4, label: () => `Hold ${KEY.use}: throw the breaker for the lift`, can: () => !RNS.lift.powered, use: () => {} });
    USES.push({ id: 'lift-down', x: 0, z: -58.2, r: 1.5, label: () => RNS.lift.powered ? `${KEY.use}: take the lift down` : 'The lift: no power', can: () => !TRAV.on, use: () => {
      if (!RNS.lift.powered) { hint('No power · the breaker is on the right-hand wall', 3); return; } liftTo(208, -46.5, 'Down. The cage rattles like it has opinions. Then the dark.'); } });
    USES.push({ id: 'lift-up', x: 208, z: -45.5, r: 1.5, label: () => `${KEY.use}: take the lift up`, can: () => !TRAV.on, use: () => liftTo(0, -56.8, 'Up, toward the light, such as it is.') });
    box(2.2, .15, 2.2, M.hazard, 208, .08, -45.2, scene, .6);
    RNS.ledM = led; }
  LK.far = scene.children.slice(LK.far0, LK.far1); LK.mine = scene.children.slice(LK.n0);
  E({ id: 'lower', trigger: () => player.x > 150 && !RNS.core.taken, cp: { x: 208, z: -47 },
    spawn() { for (let i = 0; i < 2 + Math.floor(C.tier / 2); i++) { const e = spawnScaled(i % 2 ? T.g : T.a, 203 + i * 3, -58 - (i % 2) * 3); e.wake = .4 + i * .3; } },
    start() { G.musicForce = 'fight'; objective('The lower level · the core'); say('Something down here heard the lift.'); },
    clear() { G.musicForce = null; say(countLine(this.c0, G.count)); objective('The core · then the lift up'); } });
  E({ id: 'site', trigger: () => player.z < -14, cp: { x: 0, z: -9 },
    spawn() { const n = Math.max(1, 2 + C.tier + (C.rivalExtra || 0) - (C.truce ? 2 : 0)); for (let i = 0; i < n; i++) { const [x, z] = edge(); spawnScaled(i % 3 === 2 ? T.g : T.a, x, z); } },
    start() { G.musicForce = 'fight'; objective(`${C.short} · clear the ${C.opp === 'machines' ? 'machines' : 'crew'}`);
      if (C.opp === 'machines') say('The site\'s own machines, still guarding it from nobody.'); },
    clear() { G.musicForce = null; say(countLine(this.c0, G.count)); objective('The bunker · the lift down to the core'); } });
  E({ id: 'boss', trigger: () => RNS.core.taken, cp: { x: 0, z: -40 },
    spawn() { const [x, z] = [rr(-6, 6), -24]; RNS.boss = spawnScaled(T.boss, x, z); for (let i = 0; i < 1 + Math.floor(C.tier / 2); i++) { const [x2, z2] = edge(); spawnScaled(i % 2 ? T.g : T.a, x2, z2 + 10); } },
    start() { G.musicForce = 'fight'; objective('Get the core back to the pad');
      const BB = BOSSES[C.opp]; RNS.bossDef = BB; if (RNS.boss && BB) RNS.boss.h.face.name = BB.name; hint(BB ? BB.title : '', 5);
      if (BB) say(...BB.plan.map(l => BB.who ? L(BB.who, l) : l)); else if (T.who) say(L(T.who, T.bossLine[(r() * T.bossLine.length) | 0])); else say('Something big wakes up between me and the pad. Of course it does.');
      hint(`Red lane: a charge is coming · ${KEY.dg} out of it`, 4); },
    clear() { G.musicForce = null; say(countLine(this.c0, G.count)); objective('Back to the pad'); HBS.extract = true; } });
}
// a charge any big enemy can use: a red lane on the ground, then a run down it; a miss into cover staggers it
function chargeAI(B, dt) {
  if (!B || !B.alive) { if (B && B.chg) { scene.remove(B.chg.lane); B.chg = null; } return; }
  const p = player, d = Math.hypot(p.x - B.x, p.z - B.z); B.chT = (B.chT === undefined ? 4 : B.chT) - dt;
  if (!B.chg && B.chT <= 0 && d > 3.2 && d < 13 && B.state === 'idle' && B.y === 0) {
    const a = Math.atan2(p.x - B.x, p.z - B.z), len = Math.min(d + 2, 14);
    const lane = new THREE.Mesh(new THREE.BoxGeometry(1.1, .03, len), new THREE.MeshBasicMaterial({ color: 0xff3a14, transparent: true, opacity: .5, depthWrite: false }));
    lane.position.set(B.x + Math.sin(a) * len / 2, .04, B.z + Math.cos(a) * len / 2); lane.rotation.y = a; scene.add(lane);
    B.chg = { t: 0, a, lane, hit: false }; B.wake = 2; B.charging = false; B.chargeWall = false; SFX.warn(true);
  }
  const c = B.chg; if (!c) return;
  c.t += dt; B.yaw = c.a; B.h.visorMat.emissiveIntensity = 4;
  const W = SAVE.scanner ? 1.2 : .85;
  if (c.t < W) c.lane.material.opacity = .35 + .4 * Math.abs(Math.sin(c.t * 14));
  else if (c.t < W + .5 && !B.chargeWall) { B.charging = true; B.vx = Math.sin(c.a) * 13; B.vz = Math.cos(c.a) * 13; c.lane.material.opacity = .15;
    if (!c.hit && d < 1.35) { c.hit = true; if (hurtPlayer(B.T.dmg, Math.sin(c.a) * 2, Math.cos(c.a) * 2) && !SAVE.boots) { playerKnockdown(Math.sin(c.a) * 7, Math.cos(c.a) * 7); } } }
  else { scene.remove(c.lane); B.chg = null; B.wake = 0; B.charging = false; B.vx *= .2; B.vz *= .2; B.chT = rnd(3.5, 6);
    if (B.chargeWall) { B.chargeWall = false; B.state = 'stagger'; B.st = -.9; SFX.clang(); shake(.4); spark(B.x, 1.2, B.z, 0xffffff, 12, 4); debris(B.x, 1.3, B.z, 14, 0x55595e, 5); puff(B.x, 1, B.z, DUST, 8, 1.2, 1.3, .5); smoke(B.x, 1.4, B.z, 4, .5, 1.4, 4); } }
}
if (RN) MH.intro = () => {
  const C = RNS.c;
  if (OW) { objective('The Outworks · salvage, the core in the bunker, back to the pad');
    say(L('SEALER~', 'The Outworks. Karaca\'s people, League colours, no vote and no concession. They think this coast is theirs because nobody else wanted it.'),
      L('NOOR~', 'They boarded the Ox, Commander. Some of them will remember your face. Under the helmet.'),
      'Outworkers. Rigger suits, cut-down bars, and every reason to hate the person Lindqvist sent.'); hint('Knock them into the acid · hold STRIKE for a heavy blow'.replace('STRIKE', KEY.atk), 7); return; }
  objective(`${C.short} · ${C.name.split(' · ').slice(-3, -1).join(' · ')} · grade ${C.tier}`);
  say(L('SEALER~', `${C.daily ? 'Today\'s contract' : 'Contract ' + (C.n + 1)}. The concession calls it routine. Captain Sealer calls it grade ${C.tier}, which is the polite word for dangerous.`),
    C.weather === 'storm' ? L('NOOR~', 'Storm front on top of you. Filters go faster in it. Don\'t dawdle.') : C.weather === 'clear' ? L('NOOR~', 'Clear for once. You can see them coming. They can see you.') : L('NOOR~', 'Acid rain. Normal Tuesday.'),
    'Salvage out here, the core in the bunker at the back, then the pad. Same as always. Never the same.');
  hint('Knock enemies into the yellow acid · hold STRIKE for a heavy blow'.replace('STRIKE', KEY.atk), 7);
};
if (RN) MH.update = dt => {
  const p = player, S = HBS;
  hbFilter(dt); stormTick(dt); travTick(dt); holdTick(dt); lineTick(dt); podTick(dt);
  if (RNS.c.night) { if (!RNS.lamp) { RNS.lamp = new THREE.PointLight(0xffdcae, 22, 17, 1.4); scene.add(RNS.lamp); } // her own lamp; the dark itself is 22i's
    RNS.lamp.position.set(p.x + Math.sin(p.yaw) * 1.2, 2.2, p.z + Math.cos(p.yaw) * 1.2); }
  rivalTick(dt);
  if (RNS.boss && RNS.boss.alive && RNS.bossDef && !RNS.bossHalf && RNS.boss.hp < RNS.boss.T.hp * .5) { RNS.bossHalf = true; const BB = RNS.bossDef; say(BB.who ? L(BB.who, BB.half) : BB.half); for (let i = 0; i < 2; i++) RNS.spawn && RNS.spawn(i); }
  if (RNS.secret && !RNS.secret.open) { const d = Math.hypot(p.x - RNS.secret.x, p.z - RNS.secret.z); RNS.secret.glint.material.opacity = SAVE.scanner || d < 6 || (hasCrew('NOOR') && crewLvl('NOOR') >= 2) || (hasCrew('MIRIAM') && crewLvl('MIRIAM') >= 2) ? .5 + .4 * Math.sin(G.t * 5) : 0; } else if (RNS.secret) RNS.secret.glint.material.opacity = 0;
  if (S.extract && !S.done && p.state !== 'use' && !RNS.pushAsked && !C_daily() && WXF.state !== 'here' && WXF.state !== 'gone' && p.z > -6 && Math.hypot(p.x, p.z + 1) < 3.6 && (!G.enc || G.enc.done)) { RNS.pushAsked = true; G.input = false;
    choose(`The core's aboard. Filter ${Math.round(S.filter * 100)}%. Lift now, or one more room?`, [{ text: 'Lift now. Bank what you\'ve got.', fn: () => {} }, { text: 'One more room: the deep store. Better salvage, faster filter drain, and they\'ll come back.', fn: oneMoreRoom }]); return; }
  for (const e of enemies) if (e.T.charger) chargeAI(e, dt);
  const atRing2 = (SAVE.tug || {}).skiff && Math.hypot(p.x, p.z + 38) < 3;
  if (S.extract && !S.done && p.state !== 'use' && ((p.z > -6 && Math.hypot(p.x, p.z + 1) < 3.6) || atRing2) && (!G.enc || G.enc.done)) {
    S.done = true; G.input = false; SFX.rumble(2.5); if (atRing2) HBS.skiff.position.set(-1.8, 0, -38);
    const C = RNS.c, time = Math.round(G.t - (HBS.landT || 0)); // game time from touchdown, fair on slow phones
    if (!C.daily && !C.label) SAVE.runs = (SAVE.runs || 0) + 1; const { tug, con, mine } = hbPayout(C.daily ? 'daily' : 'run');
    if (SAVE.pick && SAVE.pick.n === C.n) { boardClosed(C.n); weekMark('board'); } if (crewOn().length > 1) weekMark('crew2'); bookPay(tug, mine);
    if (SAVE.sellTo === 'outworks') { SAVE.owSales = (SAVE.owSales || 0) + 1; standAdd('outworks', 1, 'sold to their buyer'); if (SAVE.owSales % 2 === 0) standAdd('council', -1, 'Lindqvist noticed'); } if (OW) standAdd('outworks', -1, 'robbed a League camp');
    SAVE.lastDrop = { id: (SAVE.lastDrop?.id || 0) + 1, site: C.site, hours: S.hours, comp: SAVE.companion, pushed: !!RNS.pushed, lost: WXF.state === 'gone', boss: RNS.bossDef && RNS.bossDef.name, log: RNS.secret && RNS.secret.open, count: G.count };
    const next = makeContract(SAVE.runs || 0);
    // records and history, on this device
    let rec = '';
    if (C.daily) { SAVE.daily = SAVE.daily || {}; const d = SAVE.daily[C.daily] = SAVE.daily[C.daily] || {};
      const bt = !d.time || time < d.time, bh = !d.haul || S.hours > d.haul; if (bt) d.time = time; if (bh) d.haul = S.hours;
      rec = ` · Today's best: ${Math.floor(d.time / 60)}m ${d.time % 60}s, ${d.haul} h${bt || bh ? ' (new record)' : ''}`; }
    SAVE.bestHaul = Math.max(SAVE.bestHaul || 0, S.hours);
    SAVE.history = [{ name: C.name, hours: S.hours, mine, time }, ...(SAVE.history || [])].slice(0, 8); saveGame();
    say(`${C.label || (C.daily ? 'Today\'s contract' : 'Contract ' + (C.n + 1))} closed in ${Math.floor(time / 60)}m ${time % 60}s. ${S.hours} hours hauled, ${mine} of them mine.`, L('SEALER~', `Captain Sealer has another one for you. ${next.name.split(' · ').slice(1).join(', ')}.`),
      { fn: () => after(() => endMission(`${C.label || (C.daily ? 'Daily contract' : 'Contract ' + (C.n + 1))} closed.`, `${C.name.split(' · ').slice(2).join(' · ')} · Time: ${Math.floor(time / 60)}m ${time % 60}s · Hauled: ${S.hours} h · Yours: ${mine} h (tug ${tug}, concession ${con})${rec} · Your hours: ${SAVE.hours} h · Best haul ever: ${SAVE.bestHaul} h`), 800) });
  }
  if (S.extract) S.padRing.material.opacity = .45 + .4 * Math.sin(G.t * 4);
};
if (TG) { // the contract board, next to the drop terminals
  box(.5, 1, .6, M.dark, 5, .5, -18.9, level); blockers.push({ x0: 4.7, x1: 5.5, z0: -19.2, z1: -18.6 }); box(.06, .4, .4, M.stripAmber, 4.73, 1.1, -18.9, level); /* seven terminals down this wall, a metre and a half apart: two on one spot meant only the first could be used */
  box(.5, 1, .6, M.dark, 5, .5, -20.3, level); blockers.push({ x0: 4.7, x1: 5.5, z0: -20.6, z1: -20 }); box(.06, .4, .4, M.screen, 4.73, 1.1, -20.3, level);
  USES.push({ id: 'drop-daily', x: 4.3, z: -20.3, r: 1, label: () => { const c = makeDaily(), d = (SAVE.daily || {})[c.daily]; return `${KEY.use}: ${c.name}${d ? ` · best ${Math.floor(d.time / 60)}m ${d.time % 60}s, ${d.haul} h` : ''}`; }, can: () => true,
    use: () => { G.input = false; say(L('SEALER', 'Today\'s contract. Everyone on the concession gets the same one. Captain Sealer would like you to beat them.')); SFX.rumble(1.5); after(() => { location.hash = 'daily'; }, 1800); } });
  const hist = canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#10161a'; g.fillRect(0, 0, w, h); g.fillStyle = '#3fd28a'; g.font = 'bold 24px monospace'; g.fillText('CONTRACTS CLOSED', 20, 36);
    g.font = '16px monospace'; const H = SAVE.history || []; if (!H.length) { g.fillStyle = '#7a8a80'; g.fillText('none yet', 20, 76); }
    H.forEach((c, i) => { g.fillStyle = i ? '#9fb8a8' : '#e8f0e8'; g.fillText(`${c.name.split(' · ').slice(0, 2).join(' · ').slice(0, 34)}`, 20, 72 + i * 38); g.fillStyle = '#d9a21b'; g.fillText(`${c.hours} h  ·  ${Math.floor(c.time / 60)}m${String(c.time % 60).padStart(2, '0')}s`, 20, 90 + i * 38); }); }, false);
  const hbd = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshBasicMaterial({ map: hist })); hbd.position.set(-5.2, 2.2, -15.5); hbd.rotation.y = Math.PI / 2; level.add(hbd);
  USES.push({ id: 'drop-contract', x: 4.3, z: -18.9, r: 1, label: () => `${KEY.use}: take ${makeContract(SAVE.runs || 0).name}`, can: () => true,
    use: () => { G.input = false; say(L('SEALER', 'Contract work. Captain Sealer\'s favourite kind: other people\'s risk.')); SFX.rumble(1.5); after(() => { location.hash = 'run'; }, 1800); } });
}

