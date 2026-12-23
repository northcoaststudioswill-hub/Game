// ---------------------------------------------------------------- the drop loop: events, crew, tug refits
// Every contract rolls one thing that goes wrong partway through. A crew member can come down with her. The tug itself
// can be refitted from Sealer's ledger, and a long-range array opens a new kind of site.
const REFITS = [
  { id: 'array', name: 'Long-range array', desc: 'finds colony ruins: better pay, old machines', cost: 220 },
  { id: 'skiff', name: 'Bigger skiff', desc: 'a second pickup point by the bunker', cost: 200 },
  { id: 'medbay', name: 'Med bay', desc: 'faster healing on drops, one revive per drop', cost: 160 },
  { id: 'workshop', name: 'Workshop', desc: 'salvage worth 15% more', cost: 180 },
  { id: 'frame', name: 'Hauling frame', desc: 'carry 180 kg instead of 120', cost: 130 },
];
SAVE.tug = SAVE.tug || {}; SAVE.crewDrops = SAVE.crewDrops || {};
const COMPANIONS = { NOOR: { key: 'noor', suit: 0x2f6a6a, trim: 0x163232, visor: 0x9ff0e0, scale: .9, fights: false }, RUSLAN: { key: 'ruslan', suit: 0x5d6066, trim: 0x2a2c30, visor: 0xff8a50, scale: 1.1, fights: true }, MIRIAM: { key: 'miriam', suit: 0x5a4a6a, trim: 0x2a2232, visor: 0xe0d0ff, scale: .92, fights: false } };
function pickCrew(then) {
  const opts = [{ text: 'Go alone.', fn: () => { SAVE.companion = null; saveGame(); then(); } },
    { text: 'Noor: marks the salvage, swaps your filter once.', fn: () => { SAVE.companion = 'NOOR'; saveGame(); say(L('NOOR', 'Fine. Don\'t talk to me on the way down.')); then(); } },
    { text: 'Ruslan: fights.', fn: () => { SAVE.companion = 'RUSLAN'; saveGame(); say(L('RUSLAN', 'I\'m not coming for you. I\'m coming for the share.')); then(); } }];
  if (!SAVE.landing) opts.push({ text: 'Miriam: knows what\'s worth carrying (+20% salvage).', fn: () => { SAVE.companion = 'MIRIAM'; saveGame(); say(L('MIRIAM', 'I\'ll bring my reading glasses.')); then(); } });
  opts.push({ text: 'Ask Sealer.', fn: () => { say(L('SEALER', 'Captain Sealer has never once left this tug and he isn\'t about to start for a convict.')); pickCrew(then); } });
  choose('Who comes down with you?', opts);
}
if (TG) {
  // the contract and daily terminals now ask who's coming
  for (const id of ['drop-contract', 'drop-daily']) { const u = USES.find(x => x.id === id), old = u.use; u.use = () => pickCrew(old); }
  // Sealer's ledger: refits for the tug itself
  /* beside the door to the bay, not in it: on the centre line it left a 29 cm gap either side of the only way through */
  box(.9, .9, .6, M.dark, 2.35, .45, -7.6, level); box(.6, .04, .4, M.stripAmber, 2.35, .92, -7.6, level); blockers.push({ x0: 1.9, x1: 2.8, z0: -7.9, z1: -7.3 });
  USES.push({ id: 'ledger', x: 2.35, z: -6.9, r: 1.1, label: () => `${KEY.use}: Sealer's books · refit the tug`, can: () => true, use: () => {
    const left = REFITS.filter(f => !SAVE.tug[f.id]);
    if (!left.length) { say(L('SEALER', 'The Second Opinion is now the finest convict tug on the concession. Captain Sealer is unbearable about it.')); return; }
    choose(`Sealer's books · you have ${SAVE.hours} h`, [...left.map(f => ({ text: `${f.name}: ${f.desc} · ${f.cost} h`, fn: () => {
      if (SAVE.hours < f.cost) { say(L('SEALER', `${f.name}? That's ${f.cost} hours. Captain Sealer can count, even if you can't.`)); return; }
      SAVE.hours -= f.cost; SAVE.tug[f.id] = 1; saveGame(); $('cnt').textContent = SAVE.hours; tone(523, .12, 'sine', .06); tone(784, .2, 'sine', .05);
      say(L('SEALER', f.id === 'array' ? 'The array\'s already picking up old colony sites. Somebody wanted those forgotten. Captain Sealer wants them sold.' : `${f.name}, fitted. Captain Sealer accepts your gratitude in advance.`)); } })),
      { text: 'Close the books.', fn: () => { } }]);
  } });
}
const EVS = { fired: false };
if (RN) {
  const C = RNS.c; EVS.at = 35 + C.r() * 30;
  ENEMY_TYPES.warden = ENEMY_TYPES.warden || { hp: 55, speed: 3.3, reach: 1.7, windup: .45, dmg: 13, poise: 0, suit: 0x1d2a3a, trim: 0x0d1218, visor: 0x7fd0ff, weapon: 'bar', scale: 1.02 };
  ENEMY_TYPES.wardenGun = ENEMY_TYPES.wardenGun || { hp: 40, speed: 2.6, reach: 1.5, windup: .5, dmg: 10, poise: 0, suit: 0x1d2a3a, trim: 0x0d1218, visor: 0x7fd0ff, weapon: 'gun', scale: 1, ranged: true };
  ENEMY_TYPES.buried = { hp: 130, speed: 2, reach: 2.3, windup: .8, dmg: 18, poise: 1, suit: 0x8a8e88, trim: 0x2a3a3a, visor: 0x40fff0, weapon: 'maul', scale: 1.5, charger: true };
  // the crew member who came down
  if (SAVE.companion2 && COMPANIONS[SAVE.companion2] && !(SAVE.companion2 === 'MIRIAM' && SAVE.landing)) { const c2 = COMPANIONS[SAVE.companion2];
    EVS.ally2 = spawnAlly(SAVE.companion2, { suit: c2.suit, trim: c2.trim, visor: c2.visor, scale: c2.scale, follow: [1.2, 1.7], ...crewSuit(SAVE.companion2) }, -5.6, 2.6); EVS.ally2.noFight = !c2.fights; EVS.ally2.h.root.visible = false; }
  const comp = SAVE.companion && COMPANIONS[SAVE.companion];
  if (comp && !(SAVE.companion === 'MIRIAM' && SAVE.landing)) {
    EVS.ally = spawnAlly(SAVE.companion, { suit: comp.suit, trim: comp.trim, visor: comp.visor, scale: comp.scale, follow: [-1.1, 1.6], ...crewSuit(SAVE.companion) }, -6.4, 2.6); EVS.ally.noFight = !comp.fights;
    EVS.ally.h.root.visible = false;
    if (hasCrew('NOOR') && !SAVE.scanner) for (const it of HBS.items) if (it.kind !== 'filter') { const beam = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 14, 6), new THREE.MeshBasicMaterial({ color: 0x5fe8ff, transparent: true, opacity: .3, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); beam.position.y = 7; it.g.add(beam); }
  }
  const edgeAt = side => [side * 16, -14 - Math.random() * 20];
  E({ id: 'event', trigger: () => EVS.go, cp: { x: 0, z: -20 },
    spawn() {
      const ev = C.event, sc = 1 + .15 * (C.tier - 1), S2 = (t, x, z) => { const e = spawnEnemy(t, x, z); e.T = { ...e.T, hp: Math.round(e.T.hp * sc) }; e.hp = e.T.hp; return e; };
      if (ev === 'skiff') { const [x, z] = EVS.spot, n = 2 + Math.floor(C.tier / 2); for (let i = 0; i < n; i++) { const e = S2(i ? 'rival' : 'rivalGun', x + (i % 2 ? .45 : -.45), z + 4 + i * .55); e.wake = .3 + i * .5; } } // down their own ramp, the gun first
      if (ev === 'patrol') { const side = Math.random() < .5 ? -1 : 1; for (let i = 0; i < 2 + Math.floor(C.tier / 2); i++) { const [x, z] = edgeAt(side); S2(i === 1 ? 'wardenGun' : 'warden', x, z + i); } }
      if (ev === 'machine') { const a = Math.random() * 6.28, x = clamp(player.x + Math.sin(a) * 5, -15, 15), z = clamp(player.z + Math.cos(a) * 5, -42, -10); EVS.buried = S2('buried', x, z); spark(x, .2, z, 0xcfc49a, 30, 6); shake(.8); SFX.rumble(2); }
    },
    start() {
      G.musicForce = 'fight';
      const ev = C.event;
      if (ev === 'skiff') objective('A rival crew, on your site');
      if (ev === 'patrol') { objective('Lindqvist wardens, sweeping the site'); say(L('WARDEN!', 'Concession patrol. This site is closed for inspection. Drop what you\'re carrying.'), 'I\'ve been inspected before. It went worse for the inspectors.'); }
      if (ev === 'machine') { objective('Something under the site is awake'); say('The ground under my boots heaves, and something that has been asleep since before the Deferral climbs out of it.'); }
    },
    clear() { G.musicForce = null; say(countLine(this.c0, G.count)); objective(RNS.core.taken || HBS.extract ? 'Back to the pad' : RNS.core.x < 150 ? 'The core · it\'s on the ground out here' : 'The bunker · the site\'s data core'); } });
  if (C.event === 'skiff') { EVS.ship = new THREE.Group(); EVS.ship.visible = false; EVS.ship.rotation.y = Math.PI; scene.add(EVS.ship); }
  // another crew's skiff. It comes in low over the site, finds itself a clear patch, and lets its ramp down toward her; nobody's
  // on the ground until it is. (It used to drop out of the sky onto its own crew, and then you could walk through it.)
  const SHIP_T = 5.2;
  function shipSpot() { let best = null, bs = 1e9; for (let x = -13; x <= 13; x += 1) for (let z = -31; z <= -11; z += 1) { const pd = Math.hypot(x - player.x, z - player.z); if (pd < 7.5) continue; let n = 0; for (let a = -2.8; a <= 2.8; a += .4) for (let b = -2.8; b <= 6; b += .4) if (!inWalk(x + a, z + b, .3)) n += Math.abs(a) < 2.6 && b < 2.8 ? 3 : 1;
      for (const u of USES) if (Math.abs(u.x - x) < 3 && u.z > z - 3.4 && u.z < z + 4) n += 60; for (const i of HBS.items || []) if (!i.taken && Math.abs(i.x - x) < 3 && i.z > z - 3.4 && i.z < z + 4) n += 60; const s = n * 3 + Math.abs(pd - 12) + Math.random(); if (s < bs) { bs = s; best = [x, z]; } } return best || [12, -24]; }
  function shipTick(dt) { const g = EVS.ship, [x, z] = EVS.spot, was = EVS.shipT; EVS.shipT += dt; const k = Math.min(1, EVS.shipT / SHIP_T), w = 1 - k, far = w * w, side = x < 0 ? -1 : 1;
    g.position.set(x + side * 46 * far, 34 * far * (.35 + .65 * w) + .9 * w * (1 - far), z - 30 * far); g.rotation.set(-.16 * w * k * 4, Math.PI - side * 1.1 * far, side * .22 * w); for (const q of EVS.shipO.skGlow || []) q.scale.setScalar((k < 1 ? 1.5 : .5) + Math.random() * .25);
    if (k < 1) { shake(.05 * k); if (g.position.y < 9) { EVS.wash = (EVS.wash || 0) - dt; if (EVS.wash <= 0) { EVS.wash = .05; const a = rnd(0, 6.28); puff(g.position.x + Math.cos(a) * 1.6, .15, g.position.z + Math.sin(a) * 1.6, DUST, 2, 1.1, 1.3, .5); const p = PUFFS[PUFFS.length - 1]; if (p) { p.vx = Math.cos(a) * 9; p.vz = Math.sin(a) * 9; } }
      for (const o of [player, EVS.ally, EVS.ally2, ...enemies]) { if (!o) continue; const dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz) || .01; if (d < 4.2) moveCircle(o, dx / d * 5 * dt, dz / d * 5 * dt, .38); } } } // the wash off it shoves everyone clear
    else if (was < SHIP_T) { g.position.set(x, 0, z); g.rotation.set(0, Math.PI, 0); SFX.clang(); SFX.rumble(1.2); shake(.35); spark(x, .2, z, 0xcfc49a, 20, 5);
      blockers.push({ x0: x - 1.6, x1: x + 1.6, z0: z - 2.4, z1: z + 2.4, y1: 2.3 }, { x0: x - 2.42, x1: x - 1.6, z0: z - 1.2, z1: z + 2, y1: 1.6 }, { x0: x + 1.6, x1: x + 2.42, z0: z - 1.2, z1: z + 2, y1: 1.6 }, { x0: x - .84, x1: x + .84, z0: z + 2.4, z1: z + 3.45, y1: .7 }); for (const o of [player, EVS.ally, EVS.ally2, ...enemies]) if (o) stepClear(o); EVS.go = true; } }
  const baseUpdate = MH.update;
  MH.update = dt => {
    baseUpdate(dt);
    const p = player, S = HBS;
    if (EVS.ally && S.landed && !EVS.ally.h.root.visible) { EVS.ally.h.root.visible = true; EVS.ally.x = -8; EVS.ally.z = -1.3; } /* off the end of the ramp */
    if (EVS.ally && S.liftT > .5) EVS.ally.h.root.visible = false;
    if (EVS.ally2 && S.landed && !EVS.ally2.h.root.visible && !EVS.ally2.down) { EVS.ally2.h.root.visible = true; EVS.ally2.x = -9; EVS.ally2.z = -1.9; }
    if (EVS.ally2 && S.liftT > .5) EVS.ally2.h.root.visible = false;
    if (RN && RNS.c && RNS.c.arc && !RNS.arcDone) { const ai = HBS.items.find(i => i.id === 'arc'); if (ai && ai.taken) arcScene(RNS.c); }
    // Noor swaps a filter once
    if (hasCrew('NOOR') && (EVS.ally || EVS.ally2) && (!EVS.noorSwap || (crewLvl('NOOR') >= 3 && EVS.noorSwap === true && S.filter < .2 && (EVS.noorSwap = 'twice'))) && S.filter < .25 && EVS.noorSwap !== 'done') { EVS.noorSwap = EVS.noorSwap === 'twice' ? 'done' : true; S.filter = Math.min(1, S.filter + .45); say(L('NOOR', 'Hold still. ...There. Don\'t make me do that twice.')); }
    // the event, partway in
    if (!EVS.fired && S.landed && G.t - (S.landT || 0) > EVS.at && !S.done) {
      EVS.fired = true;
      if (RNS.c.event === 'storm') { EVS.stormT = 45; say(L('NOOR~', 'Storm wall inbound. Forty seconds of it. Get under a roof or watch your filter.'), 'The horizon goes black and comes toward me at the speed of a bad decision.'); SFX.thunder(); hint('Storm wall · shelter in the bunker or your filter burns', 6); }
      else if (RNS.c.event === 'skiff') { EVS.spot = shipSpot(); EVS.ship.visible = true; EVS.shipT = 0; SFX.rumble(4); say(L('NOOR~', 'Contact. Another skiff, coming down on your site. They\'re not here to share.')); }
      else if (RNS.c.event) EVS.go = true; /* the Outworks camp has none: an event with nobody in it never ended, and the pad waited on it */
    }
    if (EVS.ship && EVS.shipT !== undefined && EVS.shipT < SHIP_T) shipTick(dt);
    if (EVS.stormT > 0) {
      EVS.stormT -= dt; const inside = p.z < S.insideZ; S.drainMul = (RNS.c.weather === 'storm' ? 1.35 : 1) * (inside ? 1 : 2.4);
      scene.fog.near = damp(scene.fog.near, 4, 1, dt); scene.fog.far = damp(scene.fog.far, 30, 1, dt); if (Math.random() < dt * .4) { S.flash = .3; after(() => SFX.thunder(), 600); }
      if (EVS.stormT <= 0) { S.drainMul = RNS.c.weather === 'storm' ? 1.35 : 1; say(L('NOOR~', 'It\'s passed. You\'re still breathing. Good, I suppose.')); }
    } else if (EVS.stormT !== undefined && EVS.stormT <= 0) { scene.fog.near = damp(scene.fog.near, RNS.c.weather === 'storm' ? 10 : 20, .5, dt); scene.fog.far = damp(scene.fog.far, RNS.c.weather === 'storm' ? 70 : 135, .5, dt); }
    // trust grows when you bring them home
    if (S.done && EVS.ally && !EVS.trusted) {
      EVS.trusted = true; for (const n of crewOn()) { const k = COMPANIONS[n].key; SAVE.crewDrops[k] = (SAVE.crewDrops[k] || 0) + 1;
      if (SAVE.crewDrops[k] % (stand('shift') >= 2 ? 1 : 2) === 0 && (SAVE.loyal[k] || 0) < 3) { SAVE.loyal[k] = (SAVE.loyal[k] || 0) + 1; EVS.trustUp = true; }
      if (SAVE.crewDrops[k] % 3 === 0 && SAVE.crewDrops[k] <= 9) EVS.lvlUp = [...(EVS.lvlUp || []), `${n[0] + n.slice(1).toLowerCase()} reached level ${crewLvl(n)}: ${LVL_TXT[n][crewLvl(n) - 1]}`]; }
      // a drop's rest for anyone sitting this one out
      SAVE.injured = SAVE.injured || {}; for (const n of Object.keys(SAVE.injured)) if (!(RNS.hurt || []).includes(n)) { SAVE.injured[n]--; if (SAVE.injured[n] <= 0) delete SAVE.injured[n]; } saveGame();
    }
    if (G.phase === 'end' && !EVS.noted) { EVS.noted = true; const bits = [];
      if (EVS.fired) bits.push({ storm: 'rode out a storm wall', skiff: 'saw off a rival skiff', patrol: 'saw off a warden patrol', machine: 'put a buried machine back down' }[RNS.c.event]);
      while (bits.includes(undefined)) bits.splice(bits.indexOf(undefined), 1);
      if (EVS.ally) bits.push(`${crewOn().map(n => n[0] + n.slice(1).toLowerCase()).join(' and ')} came down${EVS.trustUp ? ' (trust +1)' : ''}${crewOn().length > 1 ? ' · two crew shares' : ''}`);
      if ((RNS.hurt || []).length) bits.push(`${RNS.hurt.map(n => n[0] + n.slice(1).toLowerCase()).join(', ')} hurt: sits out the next drop`);
      if (G.revived) bits.push('med bay revive used'); if (EVS.lvlUp) bits.push(...EVS.lvlUp);
      if (bits.length) $('endstats').textContent += ' · ' + bits.join(' · '); }
  };
  if ((SAVE.tug || {}).skiff) { const ring2 = new THREE.Mesh(new THREE.RingGeometry(2.6, 2.9, 40), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: .45 })); ring2.rotation.x = -Math.PI / 2; ring2.position.set(0, .03, -38); scene.add(ring2); }
}

