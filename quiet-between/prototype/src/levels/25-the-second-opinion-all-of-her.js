// ================================================================ THE SECOND OPINION, ALL OF HER
// Quarters forward of the mess (a galley along one side, bunks along the other), the cockpit past them with Harbor in the
// glass, and the cargo hold off the bay where the salvage stacks up. The crew keep their own hours, and every refit shows.
const TUGX = { spots: {} };
if (TG) {
  // ---- quarters: galley to port, bunks to starboard
  const steel = mat(TEX.hull, 0x8a8478, .6, .5), cloth = c => new THREE.MeshStandardMaterial({ color: c, roughness: .95, side: THREE.DoubleSide });
  box(.9, .95, 5.5, M.dark, -4.5, .48, 5.6, level); box(.92, .06, 5.5, steel, -4.5, .98, 5.6, level); blockers.push({ x0: -5, x1: -4, z0: 2.8, z1: 8.4 }); // the galley counter
  box(.5, .3, .5, M.dark, -4.5, 1.15, 4.2, level); const kettle = new THREE.Mesh(new THREE.CylinderGeometry(.11, .13, .22, 12), mat(null, 0xa89a7a, .3, .8)); kettle.position.set(-4.5, 1.42, 4.2); level.add(kettle); TUGX.kettle = kettle;
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.05, .045, .1, 10), cloth([0xc8b8a0, 0x6a8aa8, 0xa86a4a, 0xe0d8c8, 0x5a6a4a][i])); m.position.set(-4.4, 1.06, 6 + i * .3); level.add(m); } // mugs, none matching
  box(.08, .6, 3, M.dark, -4.92, 2, 5.8, level); // the shelf, everything strapped down
  for (const [z, top] of [[3.6, 0], [6.2, 0], [8.8, 0]]) { box(1.9, .25, .9, steel, 4, .7, z, level); box(1.9, .25, .9, steel, 4, 1.8, z, level); box(1.8, .12, .8, cloth(0x5a5448), 4, .88, z, level); box(1.8, .12, .8, cloth(0x4a5a5a), 4, 1.98, z, level);
    const cur = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.2), cloth([0x6a3a2a, 0x2a4a5a, 0x5a5a3a][(z | 0) % 3])); cur.position.set(3.02, 1.3, z); cur.rotation.y = Math.PI / 2; cur.scale.x = .35; cur.position.z += .55; level.add(cur);
    blockers.push({ x0: 3, x1: 5, z0: z - .5, z1: z + .5 }); }
  box(.5, .7, .1, M.dark, 2.4, 1.4, 9.85, level); box(.42, .5, .02, M.screen, 2.4, 1.42, 9.79, level);
  USES.push({ id: 'record', x: 2.4, z: 9.2, r: 1.2, label: () => `${KEY.use}: the Record · what Tender knows`, use: recordPanel });
  USES.push({ id: 'galley', x: -3.7, z: 6.6, r: 1.3, label: () => `${KEY.use}: the galley · tea is six minutes`, use: galleyPanel });
  // ---- the cockpit: two seats, the board, Harbor turning in the glass
  for (const sx of [-1.2, 1.2]) { box(.7, .5, .7, M.dark, sx, .5, 14.4, level); box(.7, .9, .15, M.dark, sx, 1.1, 14.05, level); }
  box(5.6, .9, .8, M.dark, 0, .75, 16.2, level); blockers.push({ x0: -2.8, x1: 2.8, z0: 15.8, z1: 17 }); for (let i = 0; i < 6; i++) box(.55, .3, .04, i % 2 ? M.screen : M.stripAmber, -2.2 + i * .88, 1.25, 15.82, level);
  TUGX.name = canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#1a1c1e'; g.fillRect(0, 0, w, h); g.fillStyle = (SAVE.debt ?? 4000) <= 0 ? '#f0e0b0' : '#7a7060'; g.font = 'bold 40px monospace'; g.textAlign = 'center'; g.fillText(LOOKS.plate[tugLook().plate], w / 2, 62); }, false);
  { const n = new THREE.Mesh(new THREE.PlaneGeometry(2.2, .42), new THREE.MeshBasicMaterial({ map: TUGX.name })); n.position.set(0, 2.45, 16.9); n.rotation.y = Math.PI; level.add(n); }
  // ---- the look: a paint band round the bay, the mess table, the locker where you choose
  { const pc = mat(null, paintHex(), .6, .3); for (const sx of [-5.32, 5.32]) box(.04, .5, 10.6, pc, sx, 3.6, -15.5, level); box(10.6, .5, .04, pc, 0, 3.6, -20.8, level);
    const tb = tugLook().table; if (tb === 0) { for (let i = 0; i < 6; i++) box(.09, .005, .13, mat(null, 0xe8e0d0, .9, 0), -.8 + i * .28, .81, -4.5 + (i % 2) * .1, level); const pot = new THREE.Mesh(new THREE.CylinderGeometry(.1, .12, .2, 12), mat(null, 0x6a3a2a, .5, .2)); pot.position.set(.9, .9, -4.7); level.add(pot); }
    if (tb === 1) box(1.4, .005, .9, mat(null, 0xd8c8a0, .9, 0), 0, .81, -4.6, level); if (tb === 3) for (let i = 0; i < 5; i++) box(.18, .1, .12, M.dark, -1 + i * .5, .85, -4.6, level);
    box(.6, 1.6, .4, M.dark, -2.6, .8, 9.6, level); box(.05, .4, .3, M.screen, -2.6, 1.3, 9.38, level); blockers.push({ x0: -2.9, x1: -2.3, z0: 9.4, z1: 9.9 });
    USES.push({ id: 'look', x: -2.6, z: 8.9, r: 1.3, label: () => `${KEY.use}: the paint locker · the tug's look`, use: lookPanel }); }
  // ---- the hold: racks, the suit locker, and every contract's salvage stacked in nets
  for (const z of [-12, -15, -18]) { box(.5, 3.6, .3, M.beam, -13.6, 1.8, z, level); for (const y of [.9, 2.1, 3.3]) box(.6, .08, 2.6, M.beam, -13.5, y, z + 1.3, level); }
  blockers.push({ x0: -14, x1: -13, z0: -19, z1: -10 });
  const stack = Math.min(18, (SAVE.runs || 0) + Object.values(SAVE.drops || {}).reduce((a, b) => a + b, 0));
  for (let i = 0; i < stack; i++) { const row = i % 6, lay = Math.floor(i / 6); const c = box(1, .8, 1, M.crate, -11.6 + (row % 3) * 1.15, .4 + lay * .82, -17.2 + Math.floor(row / 3) * 1.15, level); c.rotation.y = (i * .37) % .3; }
  if (stack) blockers.push({ x0: -12.2, x1: -8.7, z0: -17.8, z1: -15.4 });
  // the suit locker: what you own hangs here
  const gearShow = { cutter: [0xff8a40, .5], grapple: [0xd0c090, .4], scanner: [0x5fe8ff, .35], boots: [0x5a5a5a, .3], plate: [0x8a8e92, .6] };
  Object.entries(gearShow).forEach(([k, [c, s]], i) => { if (!SAVE[k]) return; const m = box(s, s, .12, mat(null, c, .5, .6), -6.2, 1 + i * .45, -11.4 - i * .1, level); m.rotation.y = Math.PI / 2; });
  // ---- refits you can see
  const T_ = SAVE.tug || {};
  if (T_.workshop) { box(2.4, .9, .9, steel, -9.2, .45, -11.2, level); box(.3, .4, .3, M.dark, -8.4, 1.1, -11.2, level); const lamp = new THREE.PointLight(0xffd8a0, 4, 5, 1.5); lamp.position.set(-9.2, 2.4, -11.2); scene.add(lamp); blockers.push({ x0: -10.4, x1: -8, z0: -11.7, z1: -10.7 }); }
  if (T_.frame) { for (const x of [-12.8, -8.6]) box(.25, 4.3, .25, M.hazard, x, 2.15, -18.6, level, .5); box(4.5, .3, .3, M.hazard, -10.7, 4.2, -18.6, level, .5); }
  if (T_.medbay) { box(1, .6, 2, mat(null, 0xd8dcd8, .4, .2), -1.8, .5, 8.8, level); const g = new THREE.PointLight(0x7aff9a, 3, 4, 1.5); g.position.set(-1.8, 2.2, 8.8); scene.add(g); blockers.push({ x0: -2.3, x1: -1.3, z0: 7.8, z1: 9.8 }); }
  if (T_.skiff) { const s2 = new THREE.Group(); s2.position.set(-3.6, 3.4, -19.4); level.add(s2); box(2, .8, 2.6, mat(TEX.hull, 0xa09a7c, .7, .5), 0, 0, 0, s2); box(.06, 1.2, .06, M.beam, 0, .9, 0, s2); }
  if (T_.array) { const d = new THREE.Mesh(new THREE.SphereGeometry(3, 18, 6, 0, Math.PI * 2, 0, .7), mat(null, 0xc8ccd0, .3, .8)); d.position.set(4, 4.5, 24); d.rotation.x = -1.2; scene.add(d); }
  // ---- where the crew go when they're not in the mess, and the doors between rooms (a straight chain, fore to aft)
  USES.push({ id: 'helm', x: 0, z: 14.8, r: 1.6, label: () => `${KEY.use}: take the helm`, can: () => true, use: () => choose('Sealer gives you the helm. What\'s the job?', [
    { text: 'Line up the drop window through the Litter (+10% on the next contract).', fn: () => { weekMark('helm'); SAVE.orbitJob = 'window'; saveGame(); location.hash = 'orbit'; } },
    { text: 'Space salvage: a dead satellite, an EVA, a tow to the Concession buoy.', fn: () => { weekMark('helm'); SAVE.orbitJob = 'salvage'; saveGame(); location.hash = 'orbit'; } },
    { text: 'Dock at Meridian\'s Spine and sell to a broker in person.', fn: () => { weekMark('helm'); SAVE.orbitJob = 'dock'; saveGame(); location.hash = 'orbit'; } },
    { text: 'Fly out to the League depot to trade.', fn: () => { weekMark('helm'); SAVE.orbitJob = 'depot'; saveGame(); location.hash = 'orbit'; } },
    ...(SAVE.deryaAlly || SAVE.outpost || SAVE.landing ? [{ text: SAVE.raceBest ? 'Race Derya again.' : 'Answer Derya. She\'s been on the band all morning, wanting a race.', fn: () => { weekMark('helm'); SAVE.orbitJob = 'race'; saveGame(); location.hash = 'orbit'; } }] : []),
    { text: 'Not now.', fn: () => {} }]) });
  TUGX.chain = [['cockpit', 11, 17], ['quarters', 2, 10], ['mess', -8, 0], ['bay', -21, -10], ['hold', -21, -10]]; TUGX.doors = [[0, 11], [0, 1], [0, -9], [-5.5, -11]];
  TUGX.spots = { SEALER: [[-2.6, -2.2], [-1.2, 13.4], [-3.7, 4.4], [2.6, -10.9]], NOOR: [[2.8, -2.4], [-9.2, -10.2], [2.6, -16.5]], MIRIAM: [[-2.6, -6.2], [2.6, 6.2], [-4.6, -18.6]], RUSLAN: [[-1.7, -6.5], [-10.8, -13.2], [-2.4, -12.4]] };
}
function tugRoom(x, z) { if (x < -5.5) return 4; if (z > 10.5) return 0; if (z > 1.5) return 1; if (z > -8.5) return 2; return 3; }
function tugRoute(x, z, tx, tz) { const a = tugRoom(x, z), b = tugRoom(tx, tz), pts = []; if (a < b) for (let i = a; i < b; i++) pts.push(TUGX.doors[i]); else for (let i = a - 1; i >= b; i--) pts.push(TUGX.doors[i]); pts.push([tx, tz]); return pts; }
// what each of them says about the last drop, once
function afterDrop(name, d) {
  const site = SITE_NAMES[d.site] || 'the site', h = d.hours;
  return { SEALER: d.lost ? 'You left the shopping on the planet. In a storm. Captain Sealer is not angry. Captain Sealer is doing sums.' : h > 400 ? `${h} hours off ${site}. I may weep. Professionally.` : `${site}. ${h} hours. I've seen worse. I've mostly seen worse.`,
    NOOR: d.comp === 'NOOR' ? 'You listened, down there. Once. Don\'t make it a habit, I\'ll start expecting it.' : d.pushed ? 'One more room. I watched your filter the whole time. Don\'t do that to me.' : 'You came back. Good. The paperwork on dead convicts is awful.',
    MIRIAM: d.log ? 'You found one of the Landing logs. Bring me every one. I mean that. I\'ve never meant anything more.' : `${site}. Did you look at anything, or just carry it?`,
    RUSLAN: d.comp === 'RUSLAN' ? `${d.count || 'Some'} down. You checked your line after. Every time. I watched you.` : d.boss ? `They say ${d.boss} went down. Hm. I'd have liked to see that.` : 'Next time, take me. You need someone who hits things.' }[name];
}
function tugCrewTick(dt) {
  if (!TG) return;
  for (const [name, c] of Object.entries(CREW)) {
    const spots = TUGX.spots[name]; if (!spots || c.injured) continue; c.timer = (c.timer ?? rnd(18, 40)) - dt;
    if (c.timer <= 0 && !(c.talking > G.t) && !c.path && !(TUGX.scene && TUGX.scene.who.includes(name))) { c.timer = rnd(30, 60); const s = spots[(spots.indexOf(c.spot || spots[0]) + 1 + ((Math.random() * (spots.length - 1)) | 0)) % spots.length]; c.spot = s; c.path = tugRoute(c.x, c.z, s[0], s[1]); }
    let sp = 0;
    if (c.path && !(c.talking > G.t)) { const [tx, tz] = c.path[0], dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz);
      if (d < .25) { c.path.shift(); if (!c.path.length) c.path = null; } else { sp = 1.4; const m = Math.min(d, sp * dt); c.x += dx / d * m; c.z += dz / d * m; c.yaw += angDiff(c.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 8); } }
    c.walk = damp(c.walk || 0, sp, 6, dt); c.wph = (c.wph || 0) + dt * strideRate(c.walk);
    const u = USES.find(x => x.id === 'talk-' + name); if (u) { u.x = c.x; u.z = c.z; }
    if (c.blk) { c.blk.x0 = c.x - .35; c.blk.x1 = c.x + .35; c.blk.z0 = c.z - .35; c.blk.z1 = c.z + .35; c.blk.on = !c.path; }
    // what they do when they get there
    const at = c.spot && !c.path ? spots.indexOf(c.spot) : 0; c.busy = at > 0 ? { SEALER: ['', 'fly', 'kettle', 'count'], NOOR: ['', 'fix', 'fix'], MIRIAM: ['', 'read', 'read'], RUSLAN: ['', 'train', 'idle'] }[name][at] : '';
    if (name === 'MIRIAM' && at === 0 && !c.path && Math.hypot(c.x - spots[0][0], c.z - spots[0][1]) < .5) { c.busy = 'sit'; c.x = damp(c.x, spots[0][0], 4, dt); c.z = damp(c.z, spots[0][1], 4, dt); c.yaw += angDiff(c.yaw, 1) * Math.min(1, dt * 4); } // on her box, and it can wait
  }
}
if (TG) MH.intro = () => {
  objective('The Second Opinion · in orbit over Harbor');
  const dropsDone = Object.keys(SAVE.drops).length;
  say(dropsDone ? 'Back aboard. The tug smells like old filters and older arguments.' : 'The Second Opinion: a salvage tug held together by debt and tape. Home, now.',
    `I have ${SAVE.hours} hours to my name. On Meridian that\'s a month\'s room. Down here it\'s a better filter, if Sealer\'s feeling generous.`);
  hint('Walk up to the crew, the gear bench (left) or the drop board (in the bay)', 7);
  objective(exileObjective()); after(() => { if (!exileBeat() && lampDue()) { say(L('NOOR', 'You. Before you go down again. Bring your left arm.')); hint('Talk to Noor', 4); } }, 6500);
};
if (TG) MH.update = dt => {
  const t = useTarget(), u = t && USES.find(x => x.id === t);
  if (t !== TGS.near) { TGS.near = t; if (u && u.label) hint(u.label(), 4); }
  tugCrewTick(dt); sceneTick();
  for (const [name, c] of Object.entries(CREW)) {
    c.ph += dt; const near = Math.hypot(player.x - c.x, player.z - c.z) < 4;
    if (!c.path && c.busy !== 'sit' && (near || c.talking > G.t)) c.yaw += angDiff(c.yaw, Math.atan2(player.x - c.x, player.z - c.z)) * dt * 3;
    c.h.root.position.set(c.x, 0, c.z); c.h.root.rotation.y = c.yaw;
    const busy = !c.path && (!near || c.busy === 'sit') ? c.busy : ''; c.h.busy = c.injured ? 'lie' : busy; // what their hands are doing is theirs (09j)
    const tr = busy === 'train' ? (G.t * .48) % 1 : 1; // a slow swing, the blow, the haul back
    c.h.pose(poseFor({ state: c.talking > G.t ? 'talk' : tr < .4 ? 'windup' : tr < .57 ? 'strike' : 'idle', t: G.t + c.x, phase: c.wph || c.ph, speed: c.walk || 0, guard: busy === 'train', k: tr < .4 ? tr / .4 : (tr - .4) / .17, since: tr < 1 ? (tr - .57) * 2.1 : 9, h: c.h }), 6, dt);
    if (c.injured) { c.h.tilt.rotation.x = -1.45; c.h.tilt.position.y = .55; c.h.root.position.y = .1; }
  }
};

