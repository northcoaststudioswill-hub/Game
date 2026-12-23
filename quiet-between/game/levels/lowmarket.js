// lowmarket: a lifted level (from prototype/src/levels/48-lowmarket-by-day-lowmarket.js). Loaded only when the URL names it; reaches the game through ctx.
import * as THREE from 'three';

export function build(ctx) {
  const { LMK, COARSE, G, KEY, L, LMS, LOOKERS, M, MER, MH, USES, WRNG, ZERO, blockers, box, canvasTex, humanoid, level, objective, player, poseFor, say, signTex, travel, travelPoint, walker, wr } = ctx;
  {
  player.x = 0; player.z = -1.5; player.yaw = Math.PI; G.checkpoint = { x: 0, z: -2 }; MER.day = .32;
  for (const [x, z, rot] of [[-8, -3, Math.PI / 2], [-8, -10, Math.PI / 2], [8, -4, -Math.PI / 2], [8, -11, -Math.PI / 2], [-4.5, -1.2, 0], [4.5, -1.2, 0]]) { // the stalls themselves are 43b's
    const c = Math.abs(Math.cos(rot)), sn = Math.abs(Math.sin(rot)); blockers.push({ x0: x - (c * .9 + sn * .4), x1: x + (c * .9 + sn * .4), z0: z - (sn * .9 + c * .4), z1: z + (sn * .9 + c * .4), y1: .9 }); }
  // Bulkhead Eight, open as it has been for three hundred years: the door hangs up in its gatehouse
  { const d = new THREE.Group(); d.position.set(0, 9.8, -14); level.add(d); LMK.slab(d); LMK.yardLid(level); }
  blockers.push({ x0: -4.45, x1: -3.55, z0: -14.5, z1: -13.5 }, { x0: 3.55, x1: 4.45, z0: -14.5, z1: -13.5 });
  LMS.fans = LMK.fans;
  // the yard floor over Section Eight: hairline cracks, and Structure's survey paint ringing them
  const crack = canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(15,12,10,.85)'; g.lineWidth = 2;
    for (let i = 0; i < 9; i++) { let x = wr(40, w - 40), y = wr(40, h - 40); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) { x += wr(-30, 30); y += wr(-12, 12); g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(200,60,40,.85)'; g.lineWidth = 5; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(wr(60, w - 60), wr(60, h - 60), wr(18, 40), 0, 7); g.stroke(); } }, false);
  const cr = new THREE.Mesh(new THREE.PlaneGeometry(17, 15), new THREE.MeshBasicMaterial({ map: crack, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); cr.rotation.x = -Math.PI / 2; cr.position.set(0, .01, -38); level.add(cr);
  for (const [x, z] of [[-4, -37], [3.5, -40]]) { const h = humanoid({ suit: 0x4a4a52, trim: 0x22222a, visor: 0x9fd2ff, kind: 'civ', cls: 'shift', wear: x < 0 ? 0 : 6 }); h.root.position.set(x, 0, z); const P = ZERO(); P.spine[0] = .9; P.head[0] = .5; P.lKnee[0] = 1.6; P.rKnee[0] = 1.4; P.lLeg[0] = -1.2; P.rLeg[0] = -1; P.crouch = .45; P.rArm = [-1, 0, -.2]; P.rFore[0] = -.8; h.pose(P, 99, 1); LOOKERS.push({ h, x, z, yaw: 0 }); }
  // Sami Coldwright at the tea stall, between shifts; Idris on the bulkhead, Cordon blue
  LMS.sami = humanoid({ name: 'SAMI', kind: 'civ', suit: 0xd07a2a, trim: 0x3a2412, visor: 0x9fd2ff, stripe: 0xe8e0c8 }); LMS.sami.root.position.set(6.6, 0, -5.2); LMS.sami.root.rotation.y = -Math.PI / 2; LOOKERS.push({ h: LMS.sami, x: 6.6, z: -5.2, yaw: -Math.PI / 2 });
  LMS.idris = humanoid({ name: 'IDRIS', anime: true, suit: 0x39485a, trim: 0x1f2630, visor: 0x7fb4ff, stripe: 0xd8e4f0, kind: 'cordon' }); LMS.idris.root.position.set(2.6, 0, -12.6); LMS.idris.root.rotation.y = Math.PI; LOOKERS.push({ h: LMS.idris, x: 2.6, z: -12.6, yaw: Math.PI });
  blockers.push({ x0: 6.2, x1: 7, z0: -5.6, z1: -4.8 }, { x0: 2.2, x1: 3, z0: -13, z1: -12.2 });
  USES.push({ id: 'talk-sami', x: 6.6, z: -5.2, r: 1.8, label: () => `${KEY.use}: talk to Sami`, can: () => !LMS.seen.sami, use: () => { LMS.seen.sami = 1; LMS.talk = G.t + 6;
    say(L('SAMI', 'Commander! I\'m off shift, so I\'m allowed to tell you this one.'), L('SAMI', 'Why don\'t they ever fix the drum\'s spin?'), L('SAMI', 'Because it keeps coming round.'), 'It\'s terrible. He knows it\'s terrible. That\'s the joke.', L('SAMI', 'I\'ve got a better one for Midwatch. Saving it.')); } });
  USES.push({ id: 'talk-idris', x: 2.6, z: -12.6, r: 1.8, label: () => `${KEY.use}: talk to Idris`, can: () => !LMS.seen.idris, use: () => { LMS.seen.idris = 1;
    say(L('IDRIS', 'Did he do the spin one? He\'s been doing the spin one for a week.'), L('IDRIS', 'Number Four\'s running hot again. Sami says the yard floor hums when the haulers go over.'), L('TENDER', 'Structure says it\'s fine.'), L('IDRIS', 'Structure has drawings that say it\'s fine.')); } });
  // the day's people, busy
  const cc = [[0x6b4a32, 0x2a2018], [0x3a4a5a, 0x1a2026], [0x5a5a3a, 0x24241a], [0x6a3a3a, 0x2a1a1a], [0x7a6a4a, 0x2a2420], [0x3a5a4a, 0x1a261e]];
  for (let i = 0; i < (COARSE ? 6 : 10); i++) { const c = cc[i % cc.length], x = wr(-2.6, 2.6); walker({ suit: c[0], trim: c[1], visor: 0x2a1c10, scale: wr(.86, 1) }, (r => [...r.slice(i % 5), ...r.slice(0, i % 5)])([[x, -2.6, wr(0, 2)], [x * .5, -16], [x, -28, wr(1, 3)], [x * .3, -36, wr(1, 3)], [x, -18]]), {}); } // spread along the walk, not all setting out at once
  travelPoint('go-floor', 0, -1, 2.2, 'take the tram back to the promenade', () => travel('meridian', 'lowmarket', 'The tram out of Lowmarket. It smells of tea and fan oil.'), 'TRAM · THE PROMENADE', { p: [0, 3.4, 1.2], ry: Math.PI });
  MH.intro = () => { objective('Sami at the tea stall · Idris on the bulkhead · the yard floor');
    say('Lowmarket by day. Forty thousand people, the Number Four air plant, and stalls that sell everything twice.', 'Forty days to Midwatch. Nobody here is watching the calendar yet.'); };
  MH.update = dt => { for (const f of LMS.fans) f.rotation.z += dt * 2.4;
    if (!LMS.seen.yard && player.z < -33) { LMS.seen.yard = 1; say('The yard floor over Section Eight. You can feel it in your boots when a hauler goes over.', 'Somebody from Structure has painted red rings round the cracks. Rings are what you draw when you\'ve decided to watch instead of fix.'); }
    const k = ['sami', 'idris', 'yard'].filter(x => LMS.seen[x]).length; objective(k >= 3 ? 'Lowmarket is yours · the tram home is at the square' : `${LMS.seen.sami ? '✓ ' : ''}Sami at the tea stall · ${LMS.seen.idris ? '✓ ' : ''}Idris on the bulkhead · ${LMS.seen.yard ? '✓ ' : ''}the yard floor`);
    if (LMS.talk > G.t) LMS.sami.pose(poseFor({ state: 'talk', t: G.t, phase: 0, speed: 0 }), 6, dt); };

  }
}
