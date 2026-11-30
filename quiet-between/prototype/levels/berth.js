// berth: a lifted level. Loaded only when the URL names it; reaches the game through ctx.
import * as THREE from 'three';

export function build(ctx) {
  const { BHS, G, KEY, L, M, MH, USES, angDiff, bhAsk, bhMarguerite, bhSteward, blockers, box, canvasTex, harborBall, hemi, hint, humanoid, keyLight, level, mat, objective, player, poseFor, rnd, say, scene } = ctx;
  // from prototype/src/levels/27-chapter-two-the-roll-day-1-the-berth-h.js
  {
  scene.background.set(0x020306); scene.fog.color.set(0x0a0c12); scene.fog.near = 30; scene.fog.far = 2000;
  hemi.color.set(0xd8d0c0); hemi.groundColor.set(0x3a2a1a); hemi.intensity = 1.6; keyLight.color.set(0xffe8c8); keyLight.intensity = 1;
  player.x = 0; player.z = -2; player.yaw = Math.PI; G.checkpoint = { x: 0, z: -3 };
  // the round window: a ring frame over the rectangular opening, Harbor steady beyond it
  const ringM = mat(null, 0xb8a070, .35, .9);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(5.2, .35, 10, 64), ringM); rim.position.set(0, 5.1, -23.9); level.add(rim);
  for (let i = 0; i < 12; i++) { const sp = box(.12, 5.1, .12, ringM, 0, 0, 0, level); sp.position.set(Math.sin(i / 12 * Math.PI * 2) * 2.6, 5.1 + Math.cos(i / 12 * Math.PI * 2) * 2.6, -23.85); sp.rotation.z = -i / 12 * Math.PI * 2; }
  // the old bridge of the Patience: consoles turned into sideboards, banners of the Berthed families
  const gold = mat(null, 0xc9a24f, .3, .9), cloth = c => new THREE.MeshStandardMaterial({ color: c, roughness: .85, side: THREE.DoubleSide });
  for (const [sx, c] of [[-10.6, 0x6a1e2a], [10.6, 0x1e3a6a]]) for (let z = -4; z > -20; z -= 5) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 4.2), cloth(c)); b.position.set(sx, 5.6, z); b.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2; level.add(b); box(.1, .1, 1.8, gold, sx * .99, 7.75, z, level); }
  for (const sx of [-8.2, 8.2]) { box(1.4, 1, 9, M.dark, sx, .5, -12, level, 1); box(1.3, .06, 8.6, gold, sx, 1.02, -12, level); blockers.push({ x0: sx - .7, x1: sx + .7, z0: -16.5, z1: -7.5 }); }
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(4, 22), new THREE.MeshStandardMaterial({ color: 0x5a1a22, roughness: 1 })); carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, .012, -12); level.add(carpet);
  for (const [x, z] of [[-4.5, -7], [4.5, -7], [-4.5, -16], [4.5, -16]]) { box(1.6, .8, 1.6, M.crate, x, .4, z, level, 1); box(1.7, .05, 1.7, cloth(0xe8e0d0), x, .82, z, level); blockers.push({ x0: x - .8, x1: x + .8, z0: z - .8, z1: z + .8, y1: .85 }); }
  for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xffd8a0, 8, 12, 1.5); l.position.set(i % 2 ? 6 : -6, 7, -3 - i * 3.5); scene.add(l); }
  // the newsfeed screen, for later
  BHS.feedTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#0c1014'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8d9b0'; g.font = 'bold 30px monospace'; g.fillText('MERIDIAN NEWS', 24, 50); }, false);
  BHS.feed = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), new THREE.MeshBasicMaterial({ map: BHS.feedTex })); BHS.feed.position.set(-10.8, 2.6, -12); BHS.feed.rotation.y = Math.PI / 2; level.add(BHS.feed);
  // the guests: the Berthed in their colours, and a few who work for a living
  const guest = (name, o, x, z, yaw) => { const h = humanoid({ ...o, name, cls: name === 'GAUGE' ? 'shift' : name === 'IDRIS' ? 'escort' : 'berthed' }); const g = { name, h, x, z, yaw, ph: rnd(0, 6), talk: 0 }; h.root.position.set(x, 0, z); blockers.push({ x0: x - .35, x1: x + .35, z0: z - .35, z1: z + .35 }); BHS.npcs[name] = g; return g; };
  guest('MARGUERITE', { suit: 0x6a5a8a, trim: 0x2a2236, visor: 0xd8d0ff, stripe: 0xc9a24f, scale: .93 }, -2.6, -6, Math.PI * .7);
  guest('TOBIAS', { suit: 0x2c2c34, trim: 0x141418, visor: 0xffe0a0, stripe: 0xc9a24f, scale: 1 }, 1.4, -21, Math.PI);
  guest('STEWARD', { suit: 0x1e3a6a, trim: 0x101c34, visor: 0xbfd8ff, stripe: 0xe8e4d8, scale: .96 }, -1.8, -20.6, Math.PI);
  guest('GAUGE', { suit: 0x5a4a38, trim: 0x2a2018, visor: 0xffd38a, scale: .95 }, 6.4, -4.2, -Math.PI / 2);
  guest('IDRIS', { suit: 0x39485a, trim: 0x1f2630, visor: 0x7fb4ff, stripe: 0xd8e4f0 }, -6.4, -3.4, Math.PI / 2);
  for (const [x, z, c] of [[-3, -12, 0x7a2a3a], [-2.2, -13.4, 0x2a5a4a], [3, -11.5, 0x8a6a2a], [2.4, -18.5, 0x3a3a6a], [-6.5, -18, 0x6a2a5a], [6.6, -14, 0x2a4a6a]])
    guest('GUEST' + x, { suit: c, trim: 0x18141a, visor: 0xffe6c8, stripe: 0xc9a24f, scale: rnd(.92, 1) }, x, z, rnd(0, 6));
  // who you can talk to, and what each conversation does
  USES.push({ id: 'b-marg', x: -2.6, z: -6, r: 1.8, can: () => BHS.step === 'marguerite', use: bhMarguerite });
  USES.push({ id: 'b-tobias', x: 1.4, z: -21, r: 2, can: () => BHS.step === 'tobias' || BHS.step === 'ask', use: () => BHS.step === 'tobias' ? bhSteward() : bhAsk() });
  USES.push({ id: 'b-gauge', x: 6.4, z: -4.2, r: 1.8, can: () => !BHS.flags.gauge, use: () => { BHS.flags.gauge = 1; BHS.npcs.GAUGE.talk = G.t + 5;
    say(L('GAUGE', 'Speaker Gauge. The air-plant districts.'), L('GAUGE', 'You\'ll have their vote one day, Commander, if you ever ask for it. Most people up here never do.')); } });
  USES.push({ id: 'b-idris', x: -6.4, z: -3.4, r: 1.8, can: () => !BHS.flags.idris, use: () => { BHS.flags.idris = 1; BHS.npcs.IDRIS.talk = G.t + 5;
    say(L('IDRIS', 'You look like a statue of yourself.'), L('TENDER', 'The statue\'s chin is wrong.'), L('IDRIS', 'Sami says he\'s writing you a joke for Midwatch. I\'ve begged him not to.')); } });

  }
  // from prototype/src/levels/27-chapter-two-the-roll-day-1-the-berth-h.js
  {
MH.intro = () => {
  objective('Find Marguerite Lindqvist');
  say('Day one.', 'This morning my mother read Trooper Quill onto the Roll. Nineteen. First boarding. Stood his watch.',
    'I counted him. I count all of them.', 'Tonight I\'m the Council\'s favourite ornament.');
  hint('Walk to Marguerite (lilac, near the door) · talk with ' + KEY.use, 7);
};
  }
  // from prototype/src/levels/27-chapter-two-the-roll-day-1-the-berth-h.js
  {
MH.update = dt => {
  for (const g of Object.values(BHS.npcs)) {
    g.ph += dt; if (g.talk > G.t) g.yaw += angDiff(g.yaw, Math.atan2(player.x - g.x, player.z - g.z)) * dt * 4;
    g.h.root.position.set(g.x, 0, g.z); g.h.root.rotation.y = g.yaw;
    g.h.pose(poseFor({ state: g.talk > G.t ? 'talk' : 'idle', t: G.t + g.x, phase: g.ph, speed: 0 }), 6, dt);
  }
  if (BHS.step === 'tobias' && player.z < -17 && !BHS.flags.atWindow) { BHS.flags.atWindow = 1; bhSteward(); }
};
  }
  // from prototype/src/levels/27-chapter-two-the-roll-day-1-the-berth-h.js
  {
MH.world = dt => { harborBall.rotation.y += dt * .002; };
  }
}
