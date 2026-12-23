// struck: a lifted level. Loaded only when the URL names it; reaches the game through ctx.
import * as THREE from 'three';

export function build(ctx) {
  const { $, E, G, KEY, L, MH, keyLight, STS, USES, after, angDiff, blockers, countLine, enemies, flushStale, hemi, hint, humanoid, objective, player, poseFor, say, scene, spawnEnemy, stBell, stDescent, stStrike } = ctx;
  // from prototype/src/levels/21-chapter-four-struck-about-day-50.js
  {
  scene.background.set(0x05070a); scene.fog.color.set(0x070a0e); scene.fog.near = 30; scene.fog.far = 120;
  hemi.color.set(0xe8d8c4); hemi.groundColor.set(0x3a2a1e); hemi.intensity = 1.5; keyLight.intensity = .5; player.x = 60; player.z = -1.7; player.yaw = Math.PI; G.checkpoint = { x: 60, z: -2 };
  // the empty chambers down both sides of the Vaults
  for (const sx of [56.4, 63.6]) for (let z = -3; z > -11; z -= 2.6) blockers.push({ x0: sx - 1.2, x1: sx + 1.2, z0: z - .45, z1: z + .45, y1: .95 });
  // Ruth Tender, Keeper of the Roll: the same woman, in the same coat, who read Quill onto it
  STS.ruth = humanoid({ suit: 0x3a3a40, trim: 0x1a1a20, visor: 0xd8d0c0, stripe: 0xc8c2b0, scale: .9, cls: 'shift', name: 'RUTH', anime: true, hair: 0x8a867e, hairStyle: 'bun', look: { skin: '#ecccb4', iris: ['#2c3f36', '#6f9a82'], brow: '#7a746a', age: 66 } }); if (STS.ruth.setHelmet) STS.ruth.setHelmet(false); STS.ruthS = { x: 60.9, z: -12.2, yaw: Math.PI, phase: 0 };
  // the cell: a bunk down one side, a basin
  blockers.push({ x0: 28, x1: 29.05, z0: -4.6, z1: -1.9, y1: .55 });
  STS.world = rooms(ctx); sound(ctx);
  USES.push({ id: 'bell', x: 30.2, z: -1, r: 2.4, can: () => STS.phase === 'bell', use: stBell });
  E({ id: 'car', trigger: () => STS.phase === 'car', cp: { x: 0, z: -25.2 },
    spawn() { STS.ruslan = spawnEnemy('ruslan', 0, -31); spawnEnemy('convict', -2.2, -30.4); spawnEnemy('convict', 2.3, -30.2); enemies.forEach(e => { e.wake = 2.5; e.yaw = 0; }); },
    start() {
      objective('The lift to the Spine');
      say('Four minutes from the Floor to the Spine. Three men in the car with me, and one of them hasn\'t stopped looking at me since the doors closed.',
        L('RUSLAN!', 'My sister lived in Lowmarket. Over the Eight.'), L('RUSLAN!', 'Sixty-one, they said. They said you didn\'t even look away.'), L('RUSLAN!', 'Look at us, then.'));
      hint('Chained: no reach, so get close · gravity falls as the car climbs', 6);
      after(() => hint('Near the Spine a hit sends them flying · use the walls', 5), 12000);
      $('fuel').style.display = 'block'; $('fuel').querySelector('.lbl').textContent = 'CAR · FLOOR TO SPINE';
    },
    clear() {
      say(countLine(this.c0, G.count), 'The car reaches the Spine. The doors open on zero g, and nobody else gets up.',
        L('RUSLAN!', '...she looked at us.'));
      after(stDescent, 9000);
    } });

  }
  // from prototype/src/levels/21-chapter-four-struck-about-day-50.js
  {
MH.intro = () => {
  objective('The Vaults');
  say('Day fifty. The Vaults, under the forward cap: empty pods in rows, and the Roll on every wall.',
    'My mother is the Keeper. She asked to do this herself.');
  hint(`${KEY.move} · walk to your mother`, 6);
};
  }
  // from prototype/src/levels/21-chapter-four-struck-about-day-50.js
  {
MH.update = dt => {
  const p = player, r = STS.ruthS;
  if (STS.phase === 'vaults' && Math.hypot(p.x - r.x, p.z - r.z) < 3.2) { flushStale(0); stStrike(); }
  STS.ruth.root.position.set(r.x, 0, r.z); r.yaw += angDiff(r.yaw, STS.phase === 'struck' ? Math.PI * .9 : Math.atan2(p.x - r.x, p.z - r.z)) * dt * 3; STS.ruth.root.rotation.y = r.yaw;
  r.phase += dt; STS.ruth.pose(poseFor({ state: ctx.capCur && ctx.capCur.who === 'RUTH' ? 'talk' : 'idle', t: G.t, phase: r.phase, speed: 0 }), 6, dt);
  if (STS.phase === 'car' && G.enc && G.enc.id === 'car' && !G.enc.done) {
    STS.ride = Math.min(1, STS.ride + dt / 75); G.gravity = 8.8 * (1 - STS.ride) + .3; $('fuelbar').style.width = ((1 - STS.ride) * 100).toFixed(1) + '%';
    G.slow = .8; // chains
    if (STS.ride > .55 && !STS.beats.mid) { STS.beats.mid = 1; say('Halfway up the spoke my stomach stops believing in the floor.'); }
  }
};
  }
  // from prototype/src/levels/21-chapter-four-struck-about-day-50.js
  {
MH.world = dt => STS.world(dt);
  }
}

// ================================================================ THE LOOK: the Vaults, a cell, a car on a spoke
// The Vaults are the city's (06e). The lift car's window looks out on the Floor itself (43's drum, lowered as the car climbs), and
// once the car is a lander, on Harbor's cloud. Only seen: the fight happens in the same box it always did.
function rooms(ctx) {
  const { CITY, COARSE, STS, FIX, G, KEY_OFF, M, MER, ROOMS, SPACE, TEX, blockers, boxGeo, canvasTex, cityMats, clamp, crewSuit, damp, enemies, hemi, humanoid, keyLight, level, makeLook, player, poseFor, rollRoom, scene, shake, spark, GFXQ } = ctx, PI = Math.PI, C = CITY;
  for (const m of level.children.slice()) if (m.isMesh && ([M.floor, M.ceil, M.wall, M.beam, M.hazard, M.stripAmber, M.stripCold, M.glass].includes(m.material) || FIX.some(f => f.pm === m.material || f.cone === m))) m.visible = false; FIX.length = 0;
  const { mats, rr } = cityMats(); mats.enamel.side = THREE.DoubleSide;
  const day = [1, .93, .8], W = ROOMS.car.window; // daylight through the car's window, falling in and down
  const sunAt = (key, x, y, z, nx, ny, nz) => { if (key !== 'car') return 0; const f = nx * .74 + ny * .62 - nz * .26; if (f <= 0) return 0; const s = (4 - x) / .74, wy = y + .62 * s, wz = z - .26 * s; return clamp((Math.min(wy - W.y0, W.y1 - wy)) / .12, 0, 1) * clamp(Math.min(wz - W.a0, W.a1 - wz) / .12, 0, 1) * (Math.abs(((wz - W.a0) % 2 + 2) % 2 - 1) > .94 ? 0 : 1) * f * 2.1; };
  const K = makeLook({ sunAt, sunc: { car: day }, mats: { stone: mats.stone, names: mats.names, rug: mats.rug, enamel: mats.enamel, cloth: mats.cloth, gold: mats.gold }, amb: { roll: [.13, .125, .125], cell: [.2, .23, .27], car: [.44, .44, .45] }, lamps: {
    roll: [[60, 3.5, -4.4, 0xffc27a, .7, 2.2], [60, 3.5, -9.2, 0xffc27a, .8, 2.2], [60, 3.4, -12.7, 0xffe8cc, 2.3, 1.6], ...[0, 1, 2, 3, 4].flatMap(i => [[54.7, 4.3, -1.7 - i * 2.8, 0xffb060, .8, 1.1], [65.3, 4.3, -1.7 - i * 2.8, 0xffb060, .8, 1.1]]), ...[55.4, 57.4, 62.6, 64.6].map(x => [x, .45, -13.3, 0xff9a48, .9, .8])],
    cell: [[30, 2.8, -2.4, 0xcfe0f0, 1.7, 2.1], [30, 1.9, -.3, 0xffc890, 1, 1.2]],
    car: [[-1.8, 3.7, -28.5, 0xffcf94, 1.7, 2.6], [0, 3.7, -25, 0xffcf94, 1.4, 2.3], [0, 3.7, -32, 0xffcf94, 1.4, 2.3], [0, 3, -33.6, 0xff6a40, .5, 1.1], [3.2, 1.8, -28.5, 0xdfeaf4, .8, 2.4]] } });
  const { put, bar, rod, ring, strut, line, at, plate, sign, glow, T } = K, V2 = (a, b) => new THREE.Vector2(a, b), lathe = (p, n, ...a) => at(new THREE.LatheGeometry(p.map(q => V2(...q)), n), ...a), bx = (w, h, d, ...a) => at(boxGeo(w, h, d, 2, 0), ...a);

  // ================================ the Vaults, fifty days on: Quill's plate has company now
  rollRoom(K, rr).newPlate.position.set(59.72, 3.18, -13.83);
  { K.room('roll'); const many = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#bdb6a2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${rr() < .5 ? '90,80,60' : '255,255,255'},${rr(.03, .1)})`; g.fillRect(rr(0, w), rr(0, h), rr(30, 200), 1); } g.fillStyle = '#2a2216'; for (let r = 0; r < 34; r++) for (let c = 0; c < 10; c++) { const l = rr(22, 42); g.fillRect(18 + c * 49, 14 + r * 14.6, l, 5); } }, false); // three hundred and forty, cut in one week
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.3, .04), new THREE.MeshStandardMaterial({ map: many, color: 0xb0a890, roughness: .3, metalness: .15 })); m.position.set(60, 1.32, -13.85); level.add(m); for (const [x, y] of [[-.66, .6], [.66, .6], [-.66, -.6], [.66, -.6]]) put('gold', at(new THREE.SphereGeometry(.02, 8, 6), 60 + x, 1.32 + y, -13.82), C.gold);
    // her own line, on a plate of its own: she stood her watch at the blockade and the bearing
    const own = canvasTex(1024, 192, (g, w, h) => { g.fillStyle = '#d6cfba'; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${rr() < .5 ? '90,80,60' : '255,255,255'},${rr(.03, .1)})`; g.fillRect(rr(0, w), rr(0, h), rr(30, 300), 1); } g.strokeStyle = '#8a7440'; g.lineWidth = 6; g.strokeRect(12, 12, w - 24, h - 24); g.textAlign = 'center'; g.fillStyle = '#2a2216'; g.font = '700 96px "Barlow Condensed", serif'; g.fillText('TENDER', w / 2, 104); g.font = '600 38px "Barlow Condensed", serif'; g.fillText('COMMANDER · THE CORDON', w / 2, 156); }, false);
    STS.lineMat = new THREE.MeshStandardMaterial({ map: own, color: 0xb8b0a0, emissive: 0xffc878, emissiveMap: own, emissiveIntensity: .1, roughness: .3, metalness: .15 }); STS.line = new THREE.Mesh(new THREE.BoxGeometry(1.44, .27, .05), STS.lineMat); STS.line.position.set(60, 2.3, -13.83); level.add(STS.line);
    STS.score = new THREE.Mesh(new THREE.BoxGeometry(1, .034, .012).translate(.5, 0, 0), new THREE.MeshBasicMaterial({ color: 0x080604 })); STS.score.position.set(59.42, 2.36, -13.8); STS.score.rotation.z = -.035; STS.score.scale.x = .001; level.add(STS.score);
    // the chambers: a cradle, a tub, a lid tipped back, and what's left of the bedding
    for (const sx of [56.4, 63.6]) for (let z = -3; z > -11; z -= 2.6) { const s = sx < 60 ? -1 : 1, g = new THREE.CapsuleGeometry(.42, 1.5, 6, 16), hollow = new THREE.CapsuleGeometry(.36, 1.44, 5, 14); g.scale(1, 1, .62); at(g, sx, .52, z, 0, 0, PI / 2); { const P = g.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) > .56) P.setY(i, .56 + (P.getY(i) - .56) * .04); g.computeVertexNormals(); } put('paint', g, C.stone); hollow.scale(1, 1, .16); at(hollow, sx, .575, z, 0, 0, PI / 2); { const P = hollow.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, .585); hollow.computeVertexNormals(); } put('metal', at(new THREE.PlaneGeometry(1.7, .5, 4, 2), sx, .592, z, -PI / 2), [.03, .035, .04]);
      put('cloth', at(new THREE.PlaneGeometry(1.2, .42, 6, 3), sx + s * .2, .6, z, -PI / 2), [.42, .4, .36]); put('cloth', bx(.3, .08, .36, sx + s * .72, .63, z), C.linen);
      put('gold', at(new THREE.TorusGeometry(.47, .03, 6, 34).scale(2.62, 1, 1), sx, .58, z, PI / 2), C.bronze); for (const q of [-.72, .72]) { put('paint', bx(.2, .34, .86, sx + q, .17, z), C.black); put('gold', bx(.24, .05, .92, sx + q, .02, z), C.bronze); }
      const lid = new THREE.SphereGeometry(.5, 20, 7, 0, PI * 2, 0, PI / 2); lid.scale(2.4, .5, 1); put('enamel', at(lid, sx, .86, z - .5, -1.15), [.3, .36, .38]); put('gold', at(new THREE.TorusGeometry(.5, .025, 6, 30).scale(2.4, 1, 1), sx, .86, z - .5, -1.15 + PI / 2), C.bronze); for (const q of [-.7, .7]) put('metal', strut(sx + q, .5, z - .4, sx + q, .84, z - .5, .04), C.bronze);
      put('metal', bx(.34, .2, .05, sx - s * .1, .32, z + .4), C.black); glow(bx(.02, .02, .01, sx - s * .22, .35, z + .43), 0x9a3020, 1); put('gold', bx(.26, .09, .015, sx + s * .35, .34, z + .4), C.gold); }
    K.done(); }

  // ================================ the cell. Four metres by five, and the light doesn't go off
  { K.room('cell'); K.deck('cell', [.3, .31, .32], .3); K.roof('cell', C.dark); for (const s of ['x0', 'x1', 'z0', 'z1']) K.wall('cell', s, [[.22, C.black], [1.25, [.2, .27, .29]], [1.31, [.4, .34, .16]], [3, [.5, .52, .49]]], 1.3, .3);
    put('paint', bx(1, .1, 2.7, 28.52, .45, -3.25), T.iron); put('cloth', at(plate(.94, 2.6, .3, .08), 28.52, .5, -1.96, -PI / 2), [.42, .43, .42]); put('cloth', bx(.7, .12, .42, 28.5, .62, -4.3), C.linen); put('cloth', bx(.92, .05, 1, 28.53, .6, -2.6), [.3, .22, .2]); for (const z of [-2, -4.5]) { put('metal', strut(29, .45, z, 28.05, 1.3, z, .03), T.steel); put('metal', rod(.03, .44, 28.95, .22, z), T.steel); }
    put('paint', bx(.6, .06, .4, 31.68, .86, -4.4), C.stone); put('metal', lathe([[.03, 0], [.12, .02], [.16, .09]], 14, 31.7, .88, -4.4), T.steel); put('metal', bx(.04, .8, .3, 31.97, 1.55, -4.4), T.steel); // a basin and a mirror that isn't glass
    // the door: a hatch at eye height with the corridor's light in it
    put('paint', at(plate(1.2, 2.4, .3, .06), 30.2, .02, -.02, 0, PI), [.24, .31, .33]); for (const s of [-1, 1]) put('paint', bx(.14, 2.6, .2, 30.2 + s * .68, 1.3, -.08), T.iron); put('paint', bx(1.5, .16, .2, 30.2, 2.54, -.08), T.iron); glow(bx(.5, .16, .02, 30.2, 1.72, -.1), 0xffc890, 1.5); for (let i = 0; i < 5; i++) put('metal', rod(.012, .2, 30 + i * .1, 1.72, -.13), T.iron); for (const y of [.5, 1.2, 2.1]) put('metal', rod(.05, .16, 29.62, y, -.12), T.steel); put('gold', at(new THREE.TorusGeometry(.09, .016, 6, 14), 30.65, 1.15, -.13), C.gold);
    // a port the size of a plate, because the Cordon isn't cruel, exactly
    put('paint', at(new THREE.TorusGeometry(.3, .07, 8, 26), 30.6, 1.9, -4.94), T.iron); { const m = new THREE.Mesh(new THREE.CircleGeometry(.29, 26), new THREE.MeshBasicMaterial({ map: TEX.stars.clone(), fog: false, color: new THREE.Color(2.4, 2.4, 2.6) })); m.material.map.repeat.set(.12, .24); m.material.map.wrapS = THREE.RepeatWrapping; m.material.map.needsUpdate = true; m.position.set(30.6, 1.9, -4.95); level.add(m); STS.port = m.material.map; }
    for (let i = 0; i < 3; i++) for (let k = 0; k < 5; k++) put('metal', bx(.008, .11, .004, 28.02, 1.62, -3.1 + i * .22 + k * .032, k === 4 ? 1 : 0), [.75, .75, .7]); // days
    glow(bx(.9, .03, .12, 30, 2.96, -2.4), 0xdcecff, 1.5); put('metal', bx(1, .05, .2, 30, 2.98, -2.4), T.iron); sign('CORDON · HOLDING 4', 31.2, 2.35, -.06, PI, .9, .12, { col: '#c8b878' }); K.done(); }

  // ================================ the lift car. Freight and people, four minutes, eight generations of boots
  { K.room('car'); K.deck('car', [.42, .4, .37], .26); K.roof('car', [.3, .32, .32]); const cream = [.62, .6, .5], green = [.17, .3, .29], hz = s => s * 4;
    for (const s of ['x0', 'z0', 'z1', 'x1']) K.wall('car', s, [[.24, C.black], [1.02, green], [1.09, C.bronze], [3.4, cream], [4.2, [.26, .29, .29]]], 1.35, .3);
    for (const z of [-23.35, -26, -31, -33.65]) { put('paint', bx(.22, 4.1, .18, -3.88, 2.05, z), green); put('paint', bx(7.8, .22, .16, 0, 4.06, z), green); put('paint', strut(-3.8, 3.2, z, -3, 4, z, .12), green); if (z < -33 || z > -24) { put('paint', bx(.22, 4.1, .18, 3.88, 2.05, z), green); } put('paint', strut(3.8, 3.4, z, 3.2, 4, z, .1), green); }
    // the window: a deep brass frame, three mullions, a sill people lean on
    { const zc = (W.a0 + W.a1) / 2, w = W.a1 - W.a0; for (const y of [W.y0, W.y1]) put('gold', bx(.3, .12, w + .3, 3.94, y, zc), C.bronze); for (const z of [W.a0, W.a1]) put('gold', bx(.3, W.y1 - W.y0 + .2, .12, 3.94, (W.y0 + W.y1) / 2, z), C.bronze); for (let k = 1; k < 4; k++) put('gold', bx(.16, W.y1 - W.y0, .07, 3.98, (W.y0 + W.y1) / 2, W.a0 + w * k / 4), C.bronze); put('gold', at(rod(.032, w - .4), 3.68, 1.12, zc, PI / 2), C.gold); for (let k = 0; k < 5; k++) put('gold', strut(3.68, 1.12, W.a0 + .3 + k * (w - .6) / 4, 3.92, 1, W.a0 + .3 + k * (w - .6) / 4, .03), C.gold);
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, W.y1 - W.y0), new THREE.MeshBasicMaterial({ color: 0xbfe0f0, transparent: true, opacity: .05, side: THREE.DoubleSide, depthWrite: false })); gl.position.set(4, (W.y0 + W.y1) / 2, zc); gl.rotation.y = PI / 2; level.add(gl); }
    // rails for the top of the ride, benches folded up out of the way, a net of crates lashed in the corner
    for (const y of [1.35, 2.35]) { put('gold', at(rod(.03, 9.6), -3.66, y, -28.5, PI / 2), C.gold); for (let z = -33; z < -23.5; z += 1.9) put('gold', strut(-3.66, y, z, -3.95, y, z, .03), C.gold); } for (const x of [-1.6, 1.6]) { put('gold', at(rod(.026, 10.2), x, 3.72, -28.5, PI / 2), C.gold); for (let z = -33; z < -23.5; z += 2.4) put('gold', rod(.018, .42, x, 3.92, z), C.gold); }
    for (const z of [-25.2, -27.6, -30, -32.4]) { put('paint', at(plate(1.7, .52, .3, .06), -3.86, .42, z, 0, PI / 2), [.4, .2, .1]); for (const q of [-.6, .6]) put('gold', bx(.05, .4, .06, -3.78, .68, z + q), C.bronze); }
    // the dial over the doors: how much of you is left
    const face = canvasTex(512, 512, (g, w) => { g.fillStyle = '#efe6cc'; g.beginPath(); g.arc(256, 256, 254, 0, 7); g.fill(); g.strokeStyle = '#2a2018'; g.lineWidth = 8; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.stroke(); g.fillStyle = '#2a2018'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i <= 18; i++) { const a = PI * .75 + i / 18 * PI * 1.5; g.save(); g.translate(256 + Math.cos(a) * 214, 256 + Math.sin(a) * 214); g.rotate(a); g.fillRect(-14, -2, i % 2 ? 16 : 30, i % 2 ? 4 : 7); g.restore(); if (!(i % 6)) { g.font = '700 54px "Barlow Condensed", serif'; g.fillText(['.9', '.6', '.3', '0'][i / 6], 256 + Math.cos(a) * 156, 256 + Math.sin(a) * 156); } } g.font = '600 32px "Barlow Condensed", serif'; g.fillText('FLOOR', 150, 440); g.fillText('SPINE', 362, 440); g.font = 'italic 700 46px Georgia, serif'; g.fillText('g', 256, 330); }, false);
    { const m = new THREE.Mesh(new THREE.CircleGeometry(.5, 36), new THREE.MeshStandardMaterial({ map: face, roughness: .4, emissive: 0xffe0a8, emissiveMap: face, emissiveIntensity: .35 })); m.position.set(0, 3.42, -33.82); level.add(m); put('gold', at(new THREE.TorusGeometry(.53, .06, 8, 36), 0, 3.42, -33.84), C.gold); STS.needle = new THREE.Mesh(new THREE.BoxGeometry(.4, .035, .015).translate(.15, 0, 0), new THREE.MeshBasicMaterial({ color: 0xa82c18 })); STS.needle.position.set(0, 3.42, -33.79); level.add(STS.needle); }
    // the doors, both ends, and their lamps
    for (const [z, ry, d] of [[-33.97, 0, 1], [-23.03, PI, -1]]) { for (const s of [-1, 1]) { put('paint', at(plate(1.28, 2.62, .3, .06), s * .66, .03, z, 0, ry), [.5, .3, .08]); put('paint', bx(.18, 2.9, .26, s * 1.44, 1.45, z + d * .1), T.iron); put('gold', rod(.026, .9, s * .16, 1.35, z + d * .16), C.gold); for (const y of [.5, 1.9]) put('metal', bx(.9, .05, .02, s * .68, y, z + d * .1), C.bronze); } put('paint', bx(3.05, .2, .26, 0, 2.82, z + d * .1), T.iron); if (d < 0) glow(bx(.7, .06, .04, 0, 3.02, z + d * .14), 0xff5a38, 1.2); }
    for (const z of [-24.8, -28.5, -32.2]) { put('metal', bx(2.2, .06, .3, -.6, 4.12, z), T.iron); glow(bx(2, .03, .16, -.6, 4.08, z), 0xffd49a, 1.6); }
    sign('HOLD THE RAIL PAST .3', -3.93, 2.86, -28.5, PI / 2, 2.4, .2, { col: '#8a3a20' }); sign(['SPOKE SEVEN', 'CAR 2 · FLOOR — SPINE'], 2.7, 2.2, -33.92, 0, 1.4, .4, { col: '#3a3020' }); sign(['CONVICTS', 'STAY CHAINED'], -2.7, 2.2, -33.92, 0, 1.4, .4, { col: '#7a2a18' }); for (let z = -33.4; z < -23.4; z += .5) put('metal', bx(.24, .012, .16, 3.55, .006, z, 0, .6), [.7, .5, .06]);
    // a ring bolt in the deck where a chain runs through
    for (const z of [-26.5, -30.5]) { put('metal', at(new THREE.TorusGeometry(.13, .03, 6, 16), 0, .06, z, .3), T.steel); put('metal', rod(.2, .03, 0, .015, z), T.iron); }
    K.done(); }
  K.shine();

  // ---- what hangs: a strap every so often along the overhead rails. They hang, then they lean, then they don't know which way is down
  const straps = []; { const g = new THREE.TorusGeometry(.085, .014, 5, 14); g.translate(0, -.42, 0); const s = boxGeo(.03, .34, .01, 1, 0); s.translate(0, -.17, 0); const loop = K.merge([g, s].map(q => { q.setAttribute('color', new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 3).fill(1), 3)); return q; })), m = new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: .8 }); const L = []; for (const x of [-1.6, 1.6]) for (let z = -32.6; z < -24; z += .9) L.push([x, z]); const im = new THREE.InstancedMesh(loop, m, L.length); im.frustumCulled = false; level.add(im); straps.push(im, L); }
  // ---- what floats, near the top: a mug, a glove, bolts, somebody's sandwich paper
  const bits = []; for (let i = 0; i < 14; i++) { const g = [boxGeo(.05, .05, .09, 1, 0), new THREE.CylinderGeometry(.045, .04, .1, 9), boxGeo(.16, .006, .12, 1, 0), new THREE.TorusGeometry(.035, .013, 5, 9)][i % 4], m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: [0x9a9488, 0xb8482c, 0xe8e0cc, 0x7a8288][i % 4], roughness: .6, metalness: i % 4 === 3 ? .5 : 0 })); m.position.set(rr(-3.4, 3.3), .05, rr(-33, -24)); level.add(m); bits.push({ m, y: rr(.5, 3), v: rr(.05, .16), r: rr(-1, 1), at: rr(.5, .8) }); }

  // ---- outside. The Floor drops away; the spoke's own ribs go by close to the glass; then cloud
  const ribs = new THREE.InstancedMesh(boxGeo(.5, .35, 14, 1, 0), new THREE.MeshStandardMaterial({ color: 0x6a665c, roughness: .8, fog: false }), 5), lampsO = new THREE.InstancedMesh(boxGeo(.2, .14, .8, 1, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.8, 1), fog: false }), 5), posts = new THREE.Mesh(boxGeo(.4, 90, .4, 1, 0), ribs.material), O = new THREE.Object3D(); ribs.frustumCulled = lampsO.frustumCulled = false; posts.position.set(6.6, 0, -33.4); level.add(ribs, lampsO, posts); const post2 = posts.clone(); post2.position.z = -22.8; level.add(post2);
  const cloud = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, k: { value: 0 } }, fog: false, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform float t, k; varying vec2 u; float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    void main(){ vec2 p = vec2(u.x * 9. + u.y * 2., u.y * 5. - t * 7.); float a = n(p) * .55 + n(p * 2.3 + 7.) * .3 + n(p * 5.1) * .15; vec3 c = mix(vec3(.055, .045, .022), vec3(.42, .36, .2), smoothstep(.3, .72, a)); c = mix(vec3(.02, .03, .05), c, smoothstep(0., 1., k * 1.6 - (1. - u.y) * .4)); gl_FragColor = vec4(c, 1.);
    #include <colorspace_fragment>
    }` })); cloud.position.set(24, 2, -28.5); cloud.rotation.y = -PI / 2; cloud.visible = false; level.add(cloud);
  // the others going down: Miriam Oyelaran's age is on her face, and she's looking at the window, not at Tender
  const down = [['MIRIAM', { suit: 0x5a4a6a, trim: 0x2a2232, visor: 0xe0d0ff, scale: .92 }, 2.7, -27.2, PI * .62], [null, { anime: true, crowd: 21 }, 2.4, -30.6, PI * .4], [null, { anime: true, crowd: 14 }, -3.1, -31.6, PI * .55]].map(([n, o, x, z, yaw]) => { const h = humanoid({ kind: 'convict', suit: 0x6d7075, trim: 0x34363a, visor: 0xffe8c0, ...o, ...(n ? { ...crewSuit(n), name: n } : {}) }); if (h.setHelmet) h.setHelmet(false); h.root.position.set(x, 0, z); h.root.visible = false; return { h, n, x, z, yaw }; });
  if (MER.W) { MER.W.visible = false; MER.day = .42; if (MER.U) MER.U.hazeD.value = 26000; MER.W.position.set(-26, 0, 3400 - MER.Z0); }
  const lamp = GFXQ === 'low' ? null : new THREE.PointLight(0xffd8a0, 8, 10, 1.4); if (lamp) scene.add(lamp);
  let place = '';
  return dt => { const S = STS, x = player.x, now = x > 45 ? 'roll' : x > 15 ? 'cell' : S.phase === 'lander' ? 'lander' : 'car', car = now === 'car' || now === 'lander';
    if (now !== place) { place = now; for (const [m, k] of K.meshes) m.visible = k === (car ? 'car' : now); for (const o of [ribs, lampsO, posts, post2]) o.visible = now === 'car'; cloud.visible = now === 'lander'; for (const d of down) d.h.root.visible = now === 'lander'; if (MER.W) MER.W.visible = now === 'car'; S.ruth.root.visible = !car;
      scene.fog.near = car ? 400 : 30; scene.fog.far = car ? 14000 : 120; if (!car) { scene.background.set(0x05070a); scene.fog.color.set(0x070a0e); }
      hemi.intensity = now === 'cell' ? 1.15 : car ? 1.7 : 1.5; hemi.color.set(now === 'cell' ? 0xc4d2e0 : car ? 0xf0ece0 : 0xe8d8c4); keyLight.intensity = now === 'car' ? 1.5 : .5; keyLight.color.set(now === 'cell' ? 0xd0e0f0 : 0xffeacc); KEY_OFF.set(...(car ? [.8, .75, -.25] : [.2, 1, .5])).normalize().multiplyScalar(20);
      if (lamp) { if (now === 'roll') { lamp.color.set(0xffe0b0); lamp.position.set(60, 3, -11.6); lamp.intensity = 8; } if (now === 'cell') { lamp.color.set(0xffc890); lamp.position.set(30.2, 2, -.7); lamp.intensity = 4; } if (car) { lamp.color.set(0xfff0d8); lamp.position.set(3.2, 2.4, -28.5); lamp.intensity = 9; } } }
    // struck: the graver goes across, sparks, and the gold goes out of it
    if (S.cutT) { const k = clamp((G.t - S.cutT) / 1.1, 0, 1); if (k < 1 || !S.cutDone) { S.score.scale.x = Math.max(.001, k * 1.16); S.lineMat.emissiveIntensity = .1 * (1 - k); S.lineMat.color.setRGB(.48 - k * .3, .43 - k * .27, .35 - k * .2); if (k < 1 && Math.random() < .7) spark(59.42 + k * 1.16, 2.33 - k * .04, -13.74, 0xffd090, 2, 1.4); if (lamp && place === 'roll') lamp.intensity = 8 - 4 * k; S.cutDone = k >= 1; } }
    if (now === 'cell') { S.port.offset.y += dt * .004; return; }
    if (!car) return;
    const ride = S.ride, g = now === 'lander' ? 1 : 1 - ride; S.needle.rotation.z = -(PI * .75 + (1 - g) * PI * 1.5) + (now === 'lander' ? Math.sin(G.t * 23) * .05 : 0);
    const h = ride * ride * (3 - 2 * ride) * 2820; if (MER.W && now === 'car') MER.W.position.y = -14 - h;
    const v = now === 'car' && S.phase === 'car' ? .4 + 5.2 * Math.sin(clamp(ride, .02, .98) * PI) : 0; S.shaftY = ((S.shaftY || 0) + v * dt * 3) % 9; for (let i = 0; i < 5; i++) { O.position.set(6.6, 22 - i * 9 - S.shaftY, -28.5); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); ribs.setMatrixAt(i, O.matrix); O.position.x = 6.25; O.updateMatrix(); lampsO.setMatrixAt(i, O.matrix); } ribs.instanceMatrix.needsUpdate = lampsO.instanceMatrix.needsUpdate = true;
    { const [im, L] = straps, up = clamp((ride - .35) / .6, 0, 1) * (now === 'car' ? 1 : 0), j = now === 'lander' ? .25 : .06; L.forEach(([sx, sz], i) => { O.position.set(sx, 3.7, sz); O.rotation.set(Math.sin(G.t * (1.3 - up * .8) + i * 1.7) * (j + up * 1.3), 0, Math.cos(G.t * (1.1 - up * .7) + i * 2.3) * (j + up * 1.5)); O.scale.setScalar(1); O.updateMatrix(); im.setMatrixAt(i, O.matrix); }); im.instanceMatrix.needsUpdate = true; }
    for (const b of bits) { const f = now === 'car' && ride > b.at; b.m.position.y = f ? Math.min(b.y, b.m.position.y + b.v * dt * 2) + Math.sin(G.t * .5 + b.y * 9) * .0015 : Math.max(.05, b.m.position.y - dt * 4); if (f) { b.m.rotation.x += b.r * dt; b.m.rotation.z += b.r * .7 * dt; } }
    if (now === 'lander') { const u = cloud.material.uniforms; u.t.value += dt; u.k.value = Math.min(1, u.k.value + dt / 7); if (Math.random() < dt * 5) shake(.12); hemi.color.lerp(new THREE.Color(0xe8dca8), dt * .3); for (const d of down) { d.h.root.rotation.y = d.yaw; d.h.pose(poseFor({ state: d.n && ctx.capCur && ctx.capCur.who === d.n ? 'talk' : 'idle', t: G.t + d.x, phase: 0, speed: 0, h: d.h }), 6, dt); } } };
}

// ================================================================ THE SOUND: a room for the dead, a cell, a car on a rail, and air for the first time
function sound(ctx) {
  const { G, REC, STS, TICKS, clamp, player, recordedSfx, rnd } = ctx;
  recordedSfx({ hit: [p => (p > .6 ? 'punch-big' : 'punch'), p => .55 + p * .5], swing: ['swing', 1], whiff: [b => (b ? 'swing-big' : 'swing'), 1], clang: ['clang', .8], ui: ['ui', 1] });
  const USED = ['punch', 'punch-big', 'swing', 'swing-big', 'clang', 'ui', 'roll', 'vault', 'body-fall', 'bh-vault', 'bh-step', 'ox-step']; { const go = () => { if (ctx.AC && ctx.AU.sfx) REC.loadSfx(n => n.startsWith('st-') || USED.includes(n)); else setTimeout(go, 400); }; go(); }
  let stepN = 0, stepSt = '', place = '', cut = 0, bell = 0, top = 0, rattle = 0;
  TICKS.push(dt => { if (!ctx.AC || !REC.on) return; const p = player, on = G.phase === 'play' && !G.paused ? 1 : 0, st = p.state, hush = REC.talking ? .55 : 1, now = p.x > 45 ? 'roll' : p.x > 15 ? 'cell' : STS.phase === 'lander' ? 'lander' : 'car', g = clamp(1 - STS.ride, .1, 1);
    const n = Math.floor(p.phase / Math.PI); if (n !== stepN) { stepN = n; if (on && !G.cut && p.speed > .8 && ['idle', 'run', 'pant'].includes(st)) { REC.sfx(now === 'roll' ? 'bh-step' : 'ox-step', clamp(.35 + p.speed * .12, .4, 1) * (now === 'car' ? .3 + .7 * g : 1)); REC.sfx('st-chain', now === 'car' ? .5 : .32); if (STS.bellT && n % 2) REC.sfx('st-bell', .16); } } // chained, and from the cell on there's a bell: let somebody hear where you are
    if (st !== stepSt) { if (st === 'dodge') { REC.sfx('roll'); REC.sfx('st-chain', .8); if (Math.random() < .35) REC.effort('move', .6); } else if (st === 'vault') { REC.sfx('vault'); REC.effort('move', .6); } else if (st === 'heavy') REC.effort('heavy'); else if (['jab', 'cross', 'hook', 'bodyhook', 'elbow', 'lowkick', 'headbutt', 'teep', 'roundhouse', 'knee', 'shove', 'throw'].includes(st)) { REC.sfx('st-chain', .6); if (Math.random() < .3) REC.effort('strike', .65); } else if (st === 'hit') REC.effort('hurt'); else if (st === 'ragdoll' || st === 'down') { REC.effort('hurt', 1); REC.sfx('body-fall', .4 + .6 * g); } stepSt = st; }
    if (now !== place) { if (now === 'cell') REC.sfx('st-celldoor'); if (now === 'car') REC.sfx('st-doors'); place = now; }
    if (STS.cutT && !cut) { cut = 1; REC.sfx('st-graver'); } if (STS.bellT && !bell) { bell = 1; REC.sfx('st-bell', 1); } if (STS.ride >= .995 && !top) { top = 1; REC.sfx('st-dock'); }
    REC.loop('bh-vault', on * (now === 'roll' ? .09 : 0), 1, .5); REC.loop('st-cell', on * (now === 'cell' ? .4 : 0) * hush, 1, .5);
    REC.loop('st-car', on * (now === 'car' ? .5 : 0) * hush * (STS.ride >= .995 ? .25 : 1), .85 + .3 * Math.sin(clamp(STS.ride, 0, 1) * Math.PI), .5); REC.loop('st-lander', on * (now === 'lander' ? .75 : 0) * hush, 1, .8);
    if (now === 'lander' && on && (rattle -= dt) <= 0) { rattle = rnd(1.5, 4); REC.sfx('st-chain', .5); } });
}
