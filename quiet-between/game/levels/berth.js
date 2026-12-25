// berth: a lifted level. Loaded only when the URL names it; reaches the game through ctx.
import * as THREE from 'three';

export function build(ctx) {
  const { BHS, G, KEY, KEY_OFF, L, LOOKERS, M, MH, USES, angDiff, bhAsk, bhMarguerite, bhRoll, bhSteward, blockers, box, canvasTex, harbor, harborBall, hemi, hint, humanoid, keyLight, level, mat, objective, player, poseFor, rnd, say, scene } = ctx;
  // from prototype/src/levels/27-chapter-two-the-roll-day-1-the-berth-h.js
  {
  scene.background.set(0x020306); scene.fog.color.set(0x0a0c12); scene.fog.near = 30; scene.fog.far = 2000;
  hemi.color.set(0xd8d0c0); hemi.groundColor.set(0x3a2a1a); hemi.intensity = 1.6; keyLight.color.set(0xffe8c8); keyLight.intensity = 1;
  const RK = ctx.MISSION === 'reckoning', N2 = ctx.MISSION === 'paper' || RK; // the second time she comes here (paper.js, which builds on this one): no morning, and other people
  if (N2) { player.x = 0; player.z = -1.6; BHS.step = 'paper'; } else { player.x = 60; player.z = -1.5; } player.yaw = Math.PI; G.checkpoint = { x: 0, z: -3 }; // the morning first: the Roll, in the Vaults
  // the people at the Roll: the Keeper (her mother), Quill's parents, Sergeant Ledger
  const rollP = [['RUTH', { suit: 0x3a3a40, trim: 0x1a1a20, visor: 0xd8d0c0, stripe: 0xc8c2b0, scale: .9, cls: 'shift' }, 60.9, -12.6, Math.PI],
    ['QUILL\'S MOTHER', { suit: 0x5a4a3a, trim: 0x2a2018, visor: 0xd8c8b0, scale: .9, cls: 'shift' }, 58.4, -10.4, Math.PI * .85],
    ['QUILL\'S FATHER', { suit: 0x3a4a5a, trim: 0x1a2028, visor: 0xd8c8b0, scale: .97, cls: 'shift' }, 57.5, -9.8, Math.PI * .8],
    ['LEDGER', { kind: 'cordon', suit: 0x2e4a6a, trim: 0x18263a, visor: 0x7fb4ff, stripe: 0xd8e4f0 }, 63.2, -9.6, -Math.PI * .8]];
  const RL = { RUTH: { hair: 0x8a867e, hairStyle: 'bun', look: { skin: '#ecccb4', iris: ['#2c3f36', '#6f9a82'], brow: '#7a746a', age: 66 } },
    'QUILL\'S MOTHER': { hair: 0x3a2a1e, hairStyle: 'bun', look: { skin: '#d8b090', iris: ['#2a1a10', '#6a4a2a'], brow: '#3a2a1e', age: 45 } },
    'QUILL\'S FATHER': { hair: 0x2a2420, hairStyle: 'short', look: { skin: '#d0a482', iris: ['#2a1a10', '#6a4a2a'], brow: '#2a2420', male: true, age: 48, stubble: true } },
    LEDGER: { hair: 0x4a3e34, hairStyle: 'buzz', look: { skin: '#e0b896', iris: ['#2a3a4a', '#6a8aa0'], brow: '#4a3e34', male: true, age: 52 } } };
  BHS.roll = (N2 ? [] : rollP).map(([name, o, x, z, yaw]) => { const h = humanoid({ ...o, ...(RL[name] || {}), anime: !!RL[name], name: name.split(' ')[0], cast: name }); if (h.setHelmet) h.setHelmet(false); h.root.position.set(x, 0, z); blockers.push({ x0: x - .35, x1: x + .35, z0: z - .35, z1: z + .35 }); return { name, h, x, z, yaw, ph: rnd(0, 6), talk: 0 }; });
  USES.push({ id: 'b-roll', x: 60, z: -11.2, r: 1.8, label: () => `${KEY.use}: stand at the Roll`, can: () => BHS.step === 'roll', use: () => { BHS.step = 'rolling'; bhRoll(); } });
  // the newsfeed screen, for later
  BHS.feedTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#0b1420'; g.fillRect(0, 0, w, h); g.fillStyle = '#b8431f'; g.fillRect(0, 0, w, 58); g.fillStyle = '#f6ead0'; g.font = '700 38px "Barlow Condensed", sans-serif'; g.fillText('MERIDIAN NEWS', 22, 43); g.fillStyle = '#c9a24f'; g.fillRect(0, 58, w, 4); g.fillStyle = '#7f93a6'; g.font = '26px "Barlow Condensed", sans-serif'; g.fillText('AIR, WATER, LIGHT: ALL STEADY', 22, 110); }, false);
  BHS.feed = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), new THREE.MeshBasicMaterial({ map: BHS.feedTex })); BHS.feed.position.set(-10.86, 2.6, -12); BHS.feed.rotation.y = Math.PI / 2; level.add(BHS.feed);
  // the guests: the Berthed in their colours, and a few who work for a living
  const guest = (name, o, x, z, yaw) => { const h = humanoid({ ...o, name, cls: name === 'GAUGE' ? 'shift' : name === 'IDRIS' ? 'escort' : 'berthed' }); const g = { name, h, x, z, yaw, ph: rnd(0, 6), talk: 0 }; h.root.position.set(x, 0, z); blockers.push({ x0: x - .35, x1: x + .35, z0: z - .35, z1: z + .35 }); BHS.npcs[name] = g; return g; };
  BHS.guest = guest; if (!N2) {
  guest('MARGUERITE', { suit: 0x6a5a8a, trim: 0x2a2236, visor: 0xd8d0ff, stripe: 0xc9a24f, scale: .93 }, -2.6, -6, Math.PI * .7);
  guest('TOBIAS', { suit: 0x2c2c34, trim: 0x141418, visor: 0xffe0a0, stripe: 0xc9a24f, scale: 1 }, 1.4, -21, Math.PI);
  guest('STEWARD', { suit: 0x1e3a6a, trim: 0x101c34, visor: 0xbfd8ff, stripe: 0xe8e4d8, scale: .96 }, -1.8, -20.6, Math.PI);
  guest('GAUGE', { suit: 0x5a4a38, trim: 0x2a2018, visor: 0xffd38a, scale: .95 }, 6.4, -4.2, -Math.PI / 2);
  guest('IDRIS', { kind: 'cordon', suit: 0x39485a, trim: 0x1f2630, visor: 0x7fb4ff, stripe: 0xd8e4f0, anime: true, hair: 0x2a2320, hairStyle: 'short', look: { skin: '#b98a68', iris: ['#20180f', '#5a4630'], brow: '#2a2320', age: 41 } }, -6.4, -3.4, Math.PI / 2); BHS.npcs.IDRIS.h.setHelmet && BHS.npcs.IDRIS.h.setHelmet(false); } // bare-headed: it's a party
  // the Berthed, who see a mascot; and the two who serve, who see one of their own in a borrowed uniform
  const BARK = [['A BERTHED GUEST', 'Is that her? She\'s shorter than the statue.'], ['A BERTHED GUEST', 'Apparently she boarded a hauler. With her hands. Do they let them drink?'],
    ['A BERTHED GUEST', 'My grandson wants your autograph, Commander. For his tutor. The tutor\'s Shift, you see, it would mean a great deal to him.'],
    ['A BERTHED GUEST', 'Such a pity about the boy. Quill, was it? Those families do have so many, though.'],
    ['A BERTHED GUEST', 'Tobias found her, you know. Out of the Vaults. Like a stray. Look at her now.'], ['A BERTHED GUEST', 'You must tell me what a hijacking smells like. No, don\'t. I\'m eating.']];
  if (!RK) [[-3, -12, 0x7a2a3a], [-2.2, -13.4, 0x2a5a4a], [3, -11.5, 0x8a6a2a], [2.4, -18.5, 0x3a3a6a], [-6.5, -18, 0x6a2a5a], [6.6, -14, 0x2a4a6a]].forEach(([x, z, c], i) => {
    guest('GUEST' + x, { suit: c, trim: 0x18141a, visor: 0xffe6c8, stripe: 0xc9a24f, scale: rnd(.92, 1) }, x, z, rnd(0, 6)); BHS.npcs['GUEST' + x].bark = N2 ? null : BARK[i]; });
  const SERVE = [['A SERVER', 'Commander. My brother\'s in the Cordon. Third rescue wing. ...Sorry. We\'re not supposed to talk.'], ['A SERVER', 'There\'s tea in the back that isn\'t this tea. If you want real tea. Ten minutes, it costs, up here. Free, back there.']];
  [[-5.6, -10.2], [5.4, -9.4]].forEach(([x, z], i) => { const h = humanoid({ suit: 0xe8e4d8, trim: 0x2a2a2a, visor: 0xd8c8b0, cls: 'shift', scale: .94, name: 'SERVER' }); h.root.position.set(x, 0, z);
    blockers.push({ x0: x - .35, x1: x + .35, z0: z - .35, z1: z + .35 }); const tray = box(.5, .03, .35, mat(null, 0xc9a24f, .3, .9), 0, 0, .25, h.hand || h.root); BHS.npcs['SERVER' + i] = { name: 'SERVER', h, x, z, yaw: i ? -Math.PI / 2 : Math.PI / 2, ph: rnd(0, 6), talk: 0, bark: N2 ? null : SERVE[i] }; });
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
  objective('The Roll · stand with Quill\'s family');
  say('Day one. The Vaults, under the forward cap. The Roll, floor to ceiling, every Tender who ever stood a watch.',
    'Since the Waking, anyone who dies on duty goes up here too. This morning that\'s Trooper Quill. Nineteen.');
  hint(`${KEY.use} at the new plate · the Keeper reads`, 7);
};
  }
  // from prototype/src/levels/27-chapter-two-the-roll-day-1-the-berth-h.js
  {
// whoever's caption is up is the one talking
const speaks = g => { const c = ctx.capCur; return !!c && (c.who === g.name || !!(g.bark && c.text === g.bark[1])); };
MH.update = dt => {
  for (const g of BHS.roll || []) { g.ph += dt; g.h.root.rotation.y = g.yaw; g.h.pose(poseFor({ state: speaks(g) ? 'talk' : 'idle', t: G.t + g.x, phase: g.ph, speed: 0 }), 6, dt); }
  for (const g of Object.values(BHS.npcs)) if (g.bark && !g.barked && (!g.when || g.when()) && BHS.step !== 'roll' && BHS.step !== 'rolling' && Math.hypot(player.x - g.x, player.z - g.z) < 2.4 && !G.choosing) { g.barked = true; g.talk = G.t + 4; say(L(g.bark[0], g.bark[1])); if (g.heard) g.heard(); }
  for (const g of Object.values(BHS.npcs)) {
    g.ph += dt; if (g.talk > G.t || speaks(g)) g.yaw += angDiff(g.yaw, Math.atan2(player.x - g.x, player.z - g.z)) * dt * 4;
    g.h.root.position.set(g.x, 0, g.z); g.h.root.rotation.y = g.yaw;
    if (g.bark && speaks(g)) { const c = g.h.chat = g.h.chat || {}; c.x = player.x; c.z = player.z; c.say = true; g.told = true; } else if (g.told) { g.told = false; g.h.chat = null; } // a word for her, and back to whoever they were with
    g.h.pose(poseFor({ state: 'idle', t: G.t + g.x, phase: g.ph, speed: 0, h: g.h }), 6, dt);
  }
  if (BHS.step === 'tobias' && player.z < -17 && !BHS.flags.atWindow) { BHS.flags.atWindow = 1; bhSteward(); }
};
  }
  // from prototype/src/levels/27-chapter-two-the-roll-day-1-the-berth-h.js
  {
MH.world = dt => { harborBall.rotation.y += dt * .002; };
  }
  if (!/^(paper|reckoning)$/.test(ctx.MISSION)) for (const g of Object.values(BHS.npcs)) LOOKERS.push(g); // they turn to look at her as she passes
  rooms(ctx); sound(ctx); cut(ctx);
}

// ================================================================ THE LAST LETTER: the Keeper cuts all of a name but one, and whoever stood nearest cuts that
// Tap for the hammer, lean the graver along the chalk. It only goes forward. The way it went is kept (SAVE.cutP, in letter heights) and is how the
// plate looks from then on: here, in the Vaults, and on the day they strike hers (quillPlate, prototype/src/levels/06e)
function cut(ctx) {
  const { BHS, COARSE, G, KEY, L, QL, handTo, REC, SAVE, SFX, SIDE, XS, choose, clamp, hint, level, player, poseFor, puff, quillL, saveGame, say, shake } = ctx, PI = Math.PI;
  const R = t => L('RUTH', t), T = t => L('TENDER', t), M = t => L('QUILL\'S MOTHER', t), ACROSS = .5, STEP = .056, PX = 1.3 / 512, S = XS.cut = { on: false, P: [[0, 0]], leg: 0, a: 0, n: 0, off: [], k: 0 };
  const face = -13.804, tall = () => innerWidth < innerHeight; let X0 = 0, Y0 = 0; // the letter's top left, on the wall
  // ---- the letter itself, sharper than the plate can be: chalk where it should go, and the cut
  const cv = document.createElement('canvas'); cv.width = cv.height = 640; const g = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const K = 640 / 100, OX = 24, OY = 16;
  const draw = () => { g.clearRect(0, 0, 640, 640); g.save(); g.scale(K, K); g.strokeStyle = 'rgba(250,248,240,.95)'; g.lineWidth = 1; g.setLineDash([3.4, 1.6]); const w = QL.w / 2, h = QL.h; g.strokeRect(OX - w, OY, .01, .01); g.beginPath(); g.moveTo(OX - w, OY); g.lineTo(OX + w, OY); g.lineTo(OX + w, OY + h - w); g.lineTo(OX + ACROSS * h, OY + h - w); g.lineTo(OX + ACROSS * h, OY + h + w); g.lineTo(OX - w, OY + h + w); g.closePath(); g.stroke(); g.setLineDash([]);
    if (S.P.length > 1) { g.strokeStyle = 'rgba(255,252,240,.9)'; g.save(); g.translate(.9, 1.1); quillL(g, S.P, OX, 1, OY); g.restore(); g.strokeStyle = '#221a10'; quillL(g, S.P, OX, 1, OY); g.strokeStyle = 'rgba(120,104,80,.55)'; g.lineWidth = 1; for (let i = 1; i < S.P.length; i++) { const [a, b] = S.P[i], [c, d] = S.P[i - 1], l = Math.hypot(a - c, b - d) || 1, nx = (b - d) / l * w * .82, ny = -(a - c) / l * w * .82; g.beginPath(); g.moveTo(OX + a * h - nx, OY + b * h - ny); g.lineTo(OX + a * h + nx, OY + b * h + ny); g.stroke(); } } // each blow leaves its own edge
    g.restore(); tx.needsUpdate = true; };
  const card = new THREE.Mesh(new THREE.PlaneGeometry(100 * PX, 100 * PX), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, color: 0xd8d2c4, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); card.visible = false; card.renderOrder = 2; level.add(card);
  const thru = new THREE.Mesh(card.geometry, new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: false, opacity: .3 })); thru.renderOrder = 9; thru.visible = false; card.add(thru); // and faintly through her sleeve, or she'd be cutting blind
  // ---- the graver, the hammer, the dust
  const std = (c, r, m) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), wood = std(0x7a4522, .6, 0), steel = std(0xb8bcc0, .25, .8), brass = std(0xb88a3c, .35, .7), add = (q, m, geo, y, rx = 0) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.rotation.x = rx; o.castShadow = true; q.add(o); return o; };
  const grav = new THREE.Group(), ham = new THREE.Group(); add(grav, steel, new THREE.CylinderGeometry(.0065, .0065, .1, 4), .062); add(grav, steel, new THREE.CylinderGeometry(.0065, .0012, .014, 4), .006); add(grav, brass, new THREE.CylinderGeometry(.0105, .0085, .014, 12), .117); add(grav, wood, new THREE.CylinderGeometry(.0135, .0115, .06, 12), .152); add(grav, wood, new THREE.SphereGeometry(.0165, 12, 8), .184);
  add(ham, wood, new THREE.CylinderGeometry(.008, .0095, .2, 10), 0); add(ham, steel, new THREE.CylinderGeometry(.017, .019, .064, 14), .1, PI / 2); grav.visible = ham.visible = false; grav.scale.setScalar(1.32); level.add(grav, ham);
  const v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const tip = () => { const [a, b] = S.P[S.P.length - 1]; return [X0 + a * QL.h * PX, Y0 - b * QL.h * PX]; };
  function her(dt) { const P = poseFor({ state: 'idle', t: G.t, phase: 0, speed: 0, h: player.h }), [x, y] = tip(); S.k = Math.max(0, S.k - dt * 5.5); player.root.position.set(player.x, .2, player.z); player.yaw = PI - .12; player.root.rotation.y = player.yaw;
    // the graver leans back the way it came, and to whichever side she's leaning it
    const d = S.leg ? [-.5, .72] : [.3, .85], w = v.set(d[0] - S.a * (S.leg ? .1 : 1.1), d[1] + S.a * (S.leg ? 1 : 0), .78).normalize(), wx = w.x, wy = w.y, wz = w.z; grav.position.set(x, y, face + .001 - .002 * S.k); grav.quaternion.setFromUnitVectors(up, w); const e = [x + wx * .25, y + wy * .25, face + wz * .25], lift = .02 + .085 * (1 - S.k) * (1 - S.k) * (S.n ? 1 : .6);
    ham.position.set(e[0] + wx * lift + .035, e[1] + wy * lift - .092, e[2] + wz * lift + .02); ham.quaternion.setFromAxisAngle(v.set(1, 0, 0), .35 + lift * 3); ham.rotateY(.3);
    handTo(player.h, P, 1, [x + wx * .2, y + wy * .2, face + wz * .2]); handTo(player.h, P, -1, [ham.position.x + .02, ham.position.y - .06, ham.position.z + .035]); P.head[0] = .16; P.head[1] = .12; P.spine[0] = .12; player.h.pose(P, 14, dt); }
  const cam = () => { const t = tall(); return t ? { p: [X0 - .3, Y0 + .16, face + .86], l: [X0 + .04, Y0 - .06, face], fov: 52 } : { p: [X0 - .42, Y0 + .1, face + .72], l: [X0 + .09, Y0 - .05, face + .02], fov: 42 }; };
  const SAYS = [[3, () => say(M('He had lovely handwriting.'))], [9, () => say(L('LEDGER', 'Elbow in, ma\'am.'))], [15, () => say(R('It\'s only steel. It isn\'t in a hurry.'))], [24, () => say('It rings, every time. There\'s nobody in here who doesn\'t know what that sound is.')]];
  function hit() { if (S.fin) return; const quick = G.t - (S.last ?? -9) < .26; S.last = G.t; S.k = 1; S.n++; const [x, y] = S.P[S.P.length - 1], a = S.a + (quick ? (Math.random() - .5) * .9 : 0); if (quick && !S.hush) { S.hush = 1; say(R('Slowly. It isn\'t a door.')); }
    const n = S.leg ? [x + Math.cos(a) * STEP, y - Math.sin(a) * STEP] : [x + Math.sin(a) * STEP, y + Math.cos(a) * STEP]; if (S.leg) n[1] = clamp(n[1], .84, 1.16); else n[0] = clamp(n[0], -.17, .17); S.P.push(n.map(q => Math.round(q * 1e3) / 1e3)); S.off.push(S.leg ? Math.abs(n[1] - 1) : Math.abs(n[0]));
    REC.sfx('bh-graver', .75, .94 + Math.random() * .1) || SFX.count && SFX.count(); if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) { } const [tx_, ty] = tip(); puff(tx_, ty - .01, face + .02, [.75, .72, .66], 2, .05, .5, .03); shake(.02); draw(); const s = SAYS.find(s => s[0] === S.n); if (s) s[1]();
    if (!S.leg && n[1] >= 1) { S.leg = 1; S.a = 0; S.pull = 0; if (!SIDE.told) hint('Now across', 3); } else if (S.leg && n[0] >= ACROSS) { S.fin = G.t; } }
  function tick(dt, I) { S.t = (S.t || 0) + dt; if (S.fin) { if (G.t - S.fin > 1.2 && !S.over) { S.over = 1; over(); } return; }
    S.pull = Math.sin(S.t * .83 + 1) * .5 + Math.sin(S.t * 1.9) * .28; const push = S.leg ? I.y : I.x, drag = S.leg ? -I.dy : I.dx; S.a = clamp(S.a + (S.pull * .62 + push * 1.9) * dt + drag * 1.1, -.75, .75); if (I.hit) hit(); }
  function over() { const err = S.off.reduce((a, b) => a + b, 0) / Math.max(1, S.off.length); S.err = err; const good = err < .028; G.input = false; SAVE.cutP = S.P; thru.visible = grav.visible = ham.visible = false; const t = tall();
    player.root.position.y = 0; SIDE.frame([X0 - (t ? .75 : .85), 1.7, face + (t ? 2.5 : 1.65)], [X0 + (t ? 0 : .2), t ? 1.55 : 1.62, face + .35], t ? 58 : 42, { cut: true }); say(good ? 'I blow the dust off. It\'s an L. It looks like the one next to it, and I couldn\'t tell you how.' : err < .07 ? 'I blow the dust off. It\'s an L. It\'s got a bit of a lean to it.' : 'I blow the dust off. It\'s an L. It\'s an L that\'s had a long night.',
      R('Hm.'), 'She\'s got the wide graver in her other hand. She could take it down and cut it again in a minute, and nobody would ever know I\'d been here.', { fn: () => choose('The last letter\'s yours. Ruth is waiting.', [
        { text: '"Leave it. That\'s the one I did."', fn: () => fin('mine', [R('Good.'), 'She\'s put the graver away before I\'ve finished saying it.']) },
        { text: '"Put it right. He\'d want it straight."', fn: () => fin('straight', [{ fn: () => { REC.sfx('bh-graver', .7); BHS.redraw(false); card.visible = false; } }, 'Four strokes. It takes her ten seconds. Now it\'s perfect, and I was never here.', M('He\'d have checked it with a ruler.'), M('...Thank you.')]) },
        { text: 'Hold the hammer out to his mother.', fn: () => fin('mother', ['She looks at it for a while. Then she takes it, and she puts one small square mark after his name.', { fn: () => { REC.sfx('bh-graver', .8); BHS.redraw(false); card.visible = false; } }, M('He always put a full stop. After his own name. Even on his lunch.')]) } ]) }); }
  function fin(k, lines) { SAVE.cut = k; saveGame(); if (k === 'mine') { BHS.redraw(false); card.visible = false; } say(...lines, { fn: () => { SIDE.stop(); S.on = false; if (S.then) S.then(); } }); }
  BHS.cut = then => { S.then = then; const c = document.createElement('canvas').getContext('2d'); X0 = 60 + (QL.at(c) - 256) * PX; Y0 = 1.75 + (96 - 31) * PX; card.position.set(X0 + (50 - OX) * PX, Y0 - (50 - OY) * PX, face + .002); delete SAVE.cut; draw(); player.x = X0 + .3; player.z = face + .5; player.yaw = PI; const t = tall();
    SIDE.frame([X0 - (t ? 1 : 1.25), 1.66, face + (t ? 2.7 : 2)], [X0 + (t ? .12 : .3), 1.5, face + .5], t ? 60 : 42, { cut: true }); const r = BHS.roll[0]; r.x = X0 + .82; r.z = face + .62; r.yaw = -PI * .72; r.h.root.position.set(r.x, 0, r.z);
    say('She doesn\'t step back. She holds something out to me.', R('There\'s a letter left. There\'s always a letter left.'), 'A graver, and a small hammer. On the voyage it was cut by whoever took over their row. Now it\'s whoever stood nearest them.', T('I\'ve never done this.'), R('Nobody has. You only ever do it for somebody the once.'), { fn: () => { SIDE.stop(); S.on = true; G.input = true; card.visible = thru.visible = grav.visible = ham.visible = true; player.x = X0 + .4; player.z = face + .36;
      SIDE.start({ keep: true, ease: 1, labels: { bA: 'TAP' }, help: () => `${KEY.atk}: tap the hammer\n${S.leg ? 'Up and down' : 'Left and right'}: lean the graver`, cam, her, tick, stop() { S.on = false; grav.visible = ham.visible = false; G.input = false; } }); hint(COARSE ? 'TAP the hammer · stick leans the graver · keep to the chalk' : `Tap ${KEY.atk} · left and right leans the graver · keep to the chalk`, 7); } }); };
}

// ================================================================ THE LOOK: the Vaults in the morning, the Berth Hall at night
// Built with the kit in prototype/src/levels/06b (light is painted into every piece, so a phone draws it for nothing). Only seen: the
// blockers are the two sideboards, the four tables and the people, where they always were, and the empty pods by the Vaults' door.
function rooms(ctx) {
  const { BHS, CITY, cityMats, cityFloor, rollRoom, FIX, G, KEY_OFF, M, SPACE, blockers, box, boxGeo, canvasTex, clamp, harbor, harborBall, level, lightCone, makeLook, mat, camera, ROOMS, scene, TICKS, GFXQ } = ctx, PI = Math.PI;
  // ---- the old room steps aside; so do its working lamps
  for (const m of level.children.slice()) if (m.isMesh && ([M.floor, M.ceil, M.beam, M.hazard, M.stripAmber, M.stripCold, M.glass].includes(m.material) || FIX.some(f => f.pm === m.material || f.cone === m))) m.visible = false; FIX.length = 0;
  for (const [x, z] of [[-4.5, -7], [4.5, -7], [-4.5, -16], [4.5, -16]]) blockers.push({ x0: x - .8, x1: x + .8, z0: z - .8, z1: z + .8, y1: .85 });
  for (const sx of [-8.2, 8.2]) blockers.push({ x0: sx - .7, x1: sx + .7, z0: -16.5, z1: -7.5 }); for (const x of [56.4, 63.6]) blockers.push({ x0: x - 1.6, x1: x + 1.6, z0: -.75, z1: 0 });
  // Harbor, whole, filling the round window from the door; her day side toward us
  harbor.position.set(20, 175, -1400); harbor.scale.setScalar(.74); if (SPACE.pmat) SPACE.pmat.uniforms.sun = { value: new THREE.Vector3(-.62, .34, .7).normalize() }; if (SPACE.sun) SPACE.sun.visible = false; if (SPACE.flare) for (const f of SPACE.flare) f.m.visible = false;
  const WY = 5.05, WR = 4.95, shineD = new THREE.Vector3(0, .34, -1).normalize(); KEY_OFF.set(3, 9, 5).normalize().multiplyScalar(26);
  const { mats, rr } = cityMats();
  // the planet's light through the round window: an ellipse down the carpet, with the window's bars in it
  const spoke = (x, y) => { const d = Math.hypot(x, y), a = Math.atan2(y, x) / PI * 4; return clamp((Math.abs(d - 2.3) - .05) / .1, 0, 1) * (d < 2.3 ? 1 : clamp((Math.abs(a - Math.round(a)) / 4 * PI * d - .04) / .1, 0, 1)); };
  const sunAt = (key, x, y, z, nx, ny, nz) => { if (key !== 'hall') return 0; const f = nx * shineD.x + ny * shineD.y + nz * shineD.z; if (f <= 0) return 0; const s = (-23.9 - z) / shineD.z; if (s < .05) return 0; const wx = x + shineD.x * s, wy = y + shineD.y * s - WY, d = Math.hypot(wx, wy); return clamp((WR - d) / .35, 0, 1) * spoke(wx, wy) * (.25 + f) * 1.5; };
  const K = makeLook({ mats, sunAt, sunc: { hall: [.62, .82, 1.1] }, amb: { hall: [.4, .35, .3], roll: [.17, .15, .13] }, lamps: {
    hall: [[0, 7.6, -5, 0xffdcaa, 2.1, 4.2], [0, 7.6, -12, 0xffdcaa, 2.1, 4.2], [0, 7.6, -19, 0xffdcaa, 1.7, 4], [0, 5, -22, 0xa8ccff, 1.3, 4], ...[-1, 1].flatMap(s => [[s * 8.1, 1.7, -9, 0xffb868, 1, 1.4], [s * 8.1, 1.7, -15, 0xffb868, 1, 1.4], [s * 9.4, 6, -7, 0xffc88a, .9, 2.4], [s * 9.4, 6, -17, 0xffc88a, .9, 2.4], [s * 4.5, 1.3, -7, 0xffd090, .5, .9], [s * 4.5, 1.3, -16, 0xffd090, .5, .9]]), [0, 3.3, -1, 0xffc88a, .9, 1.8]],
    roll: [[60, 3.5, -4.4, 0xffc27a, 1.1, 2.4], [60, 3.5, -9.2, 0xffc27a, 1.2, 2.4], [60, 3.4, -12.7, 0xffe0b0, 2.1, 1.5], ...[0, 1, 2, 3, 4].flatMap(i => [[54.7, 4.3, -1.7 - i * 2.8, 0xffb060, 1.15, 1.2], [65.3, 4.3, -1.7 - i * 2.8, 0xffb060, 1.15, 1.2]]), ...[55.4, 57.4, 62.6, 64.6].map(x => [x, .45, -13.3, 0xff9a48, .9, .8])] } });
  const { put, bar, rod, ring, strut, line, at, plate, sign, glow, T } = K, V2 = (a, b) => new THREE.Vector2(a, b), lathe = (p, n, ...a) => at(new THREE.LatheGeometry(p.map(q => V2(...q)), n), ...a), ball = (r, ...a) => at(new THREE.SphereGeometry(r, 10, 7), ...a), bx = (w, h, d, ...a) => at(boxGeo(w, h, d, 2, 0), ...a);
  const C = CITY;
  const floor = (...a) => cityFloor(K, ...a);
  // a wall-hung picture light, a dinner glass, a bowl of fruit nobody else on Meridian can afford
  const glass = (x, y, z) => put('enamel', lathe([[.03, 0], [.006, .01], [.006, .07], [.034, .1], [.03, .16]], 7, x, y, z), C.silver), fruit = (x, y, z) => { put('gold', lathe([[.03, 0], [.05, .03], [.2, .1], [.21, .12]], 14, x, y, z), C.gold); for (let i = 0; i < 9; i++) put('enamel', ball(.055, x + rr(-.11, .11), y + .13 + (i > 6 ? .07 : 0), z + rr(-.11, .11)), [[.9, .34, .04], [.6, .06, .04], [.8, .62, .1]][i % 3]); };
  const candles = (x, y, z, n = 3) => { put('gold', lathe([[.1, 0], [.09, .02], [.02, .05], [.018, .34]], 10, x, y, z), C.gold); for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * .16; put('gold', strut(x, y + .26, z, x, y + .36, z + o, .02), C.gold); put('cloth', rod(.014, .14, x, y + .43, z + o), C.linen); glow(at(new THREE.SphereGeometry(.02, 6, 5).scale(1, 1.9, 1), x, y + .535, z + o), 0xffc470, 2.4); } };

  // ================================ the Berth Hall
  { K.room('hall'); floor('hall', 'stone', [.34, .33, .34], .3); K.roof('hall', C.navy);
    // walls: walnut to the waist, ivory above, navy behind the seats
    for (const s of ['x0', 'x1', 'z1']) K.wall('hall', s, [[.26, C.black], [1.14, C.walnut], [1.2, C.gold], [3.86, C.ivory], [10, C.navy]], 1.48, .36);
    // the end wall is one face with a round hole in it
    { const na = 96, nr = 9, p = [], u = [], ix = []; for (let j = 0; j <= nr; j++) for (let i = 0; i <= na; i++) { const a = i / na * PI * 2, c = Math.cos(a), s = Math.sin(a), e = Math.min(c ? 11 / Math.abs(c) : 99, s > 0 ? 4.95 / s : s < 0 ? 5.05 / -s : 99), r = WR + (Math.max(e, WR) - WR) * j / nr; p.push(c * r, WY + s * r, -23.96); u.push(c * r / 2, s * r / 2); if (i < na && j < nr) { const k = j * (na + 1) + i; ix.push(k, k + na + 1, k + na + 2, k, k + na + 2, k + 1); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); if (g.attributes.normal.getZ(200) < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.setIndex(ix); g.computeVertexNormals(); } put('paint', g, C.navy.map(v => v * 1.5)); }
    const inner = new THREE.CylinderGeometry(WR, WR, .7, 80, 1, true); { const ii = inner.index.array; for (let i = 0; i < ii.length; i += 3) { const t = ii[i]; ii[i] = ii[i + 1]; ii[i + 1] = t; } const n = inner.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); } put('gold', at(inner, 0, WY, -24, PI / 2), C.bronze);
    const hoop = (r, t, z, c = C.gold) => put('gold', at(new THREE.TorusGeometry(r, t, 9, 96), 0, WY, z), c); hoop(WR, .17, -23.72); hoop(WR + .42, .07, -23.9); hoop(2.3, .045, -23.85); hoop(WR - .36, .02, -23.85); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; put('gold', strut(Math.cos(a) * 2.3, WY + Math.sin(a) * 2.3, -23.85, Math.cos(a) * WR, WY + Math.sin(a) * WR, -23.85, .07), C.gold); }
    for (let i = 0; i < 72; i++) { const a = i / 72 * PI * 2, l = i % 6 ? .1 : .24; put('gold', strut(Math.cos(a) * (WR - .36), WY + Math.sin(a) * (WR - .36), -23.85, Math.cos(a) * (WR - .36 - l), WY + Math.sin(a) * (WR - .36 - l), -23.85, .022), C.gold); } for (let i = 0; i < 36; i++) { const a = (i + .5) / 36 * PI * 2, y = WY + Math.sin(a) * (WR + .24); if (y > .1 && y < 9.9) put('gold', ball(.05, Math.cos(a) * (WR + .24), y, -23.86), C.gold); }
    // the ceiling: gilt ribs, and the stars they steered by
    for (let x = -7.33; x < 8; x += 3.665) put('gold', bx(.16, .2, 24, x, 9.88, -12), C.gold); for (let z = -1.5; z > -24; z -= 3) { put('gold', bx(22, .2, .16, 0, 9.88, z), C.gold); for (let x = -7.33; x < 8; x += 3.665) put('gold', lathe([[.2, .1], [.16, .02], [.05, 0], [0, -.04]], 12, x, 9.76, z), C.gold); } for (let i = 0; i < 170; i++) glow(at(new THREE.OctahedronGeometry(rr(.012, .04)), rr(-10.7, 10.7), 9.94, rr(-23.6, -.4)), 0xffe6b4, rr() < .3 ? 2 : 1);
    for (const s of [-1, 1]) { put('gold', bx(.14, .16, 24, s * 10.9, 9.7, -12), C.gold); glow(bx(.05, .04, 23.4, s * 10.82, 9.55, -12), 0xffc078, 1); }
    // pilasters
    for (const s of [-1, 1]) for (const z of [-2.9, -6.2, -9.4, -14.6, -17.8, -21.2]) { put('paint', rod(.24, 3.5, s * 10.9, 1.9, z), C.ivory); for (let k = 0; k < 7; k++) { const a = PI / 2 + (k - 3) * .4; put('gold', bx(.018, 3.1, .018, s * (10.9 - Math.sin(a) * .245), 1.95, z + Math.cos(a) * .245), C.gold); } for (const [y, r, h] of [[.12, .34, .24], [.3, .29, .1], [3.62, .3, .1], [3.76, .35, .16]]) put('gold', rod(r, h, s * 10.9, y, z), C.gold); put('gold', strut(s * 10.75, 3, z, s * 8.75, 3.82, z, .13), C.gold); put('paint', rod(.2, 3.6, s * 10.92, 7.8, z), C.walnut); put('gold', rod(.26, .12, s * 10.92, 9.55, z), C.gold); }
    // the ninety seats: thirty down each side, thirty over the door, looking down at whoever is standing on the carpet
    const seat = (x, y, z, yaw) => { const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z), o = (k, g, t) => put(k, g.applyMatrix4(m), t); o('cloth', bx(.56, .12, .5, 0, .44, 0), C.ox); o('cloth', at(plate(.46, 1.04, .3, .06), 0, .5, -.22), C.ox); o('paint', at(plate(.62, 1.66, .5, .06), 0, .02, -.3), C.walnut); o('gold', ball(.045, 0, 1.72, -.27), C.gold); for (const q of [-.27, .27]) o('gold', bx(.025, .95, .025, q, 1, -.24), C.gold); for (const s of [-1, 1]) o('paint', bx(.06, .3, .48, s * .31, .6, 0), C.walnut); o('gold', bx(.12, .07, .01, 0, 1.4, -.17), C.gold); };
    for (const s of [-1, 1]) { put('paint', bx(2.5, .2, 21.4, s * 9.75, 4, -13.2), C.walnut); put('paint', bx(1.15, .5, 21.4, s * 10.45, 4.3, -13.2), C.walnut); for (let i = 0; i < 15; i++) { const z = -3.2 - i * 1.4; seat(s * 9.3, 4.1, z, -s * PI / 2); seat(s * 10.4, 4.55, z, -s * PI / 2); put('paint', at(plate(1.36, .86, .4, .03), s * 8.5, 4.02, z, 0, -s * PI / 2), C.navy); put('gold', at(new THREE.TorusGeometry(.17, .022, 6, 18), s * 8.45, 4.46, z, 0, PI / 2), C.gold); put('gold', at(new THREE.OctahedronGeometry(.1), s * 8.46, 4.46, z), C.gold); } for (const [y, h] of [[3.94, .14], [4.92, .09]]) put('gold', bx(.16, h, 21.4, s * 8.48, y, -13.2), C.gold); }
    put('paint', bx(22, .2, 2.5, 0, 4, -1.25), C.walnut); put('paint', bx(17, .5, 1.15, 0, 4.3, -.55), C.walnut); for (let i = 0; i < 15; i++) { const x = (i - 7) * 1.12; seat(x, 4.1, -1.7, PI); seat(x, 4.55, -.6, PI); put('paint', at(plate(1.09, .86, .4, .03), x, 4.02, -2.5, 0, PI), C.navy); put('gold', at(new THREE.TorusGeometry(.17, .022, 6, 18), x, 4.46, -2.55), C.gold); } for (const [y, h] of [[3.94, .14], [4.92, .09]]) put('gold', bx(17, h, .16, 0, y, -2.52), C.gold);
    // the way in, shut behind her
    for (const s of [-1, 1]) { put('paint', at(plate(1.5, 3.3, .4, .06), s * .77, .02, -.02, 0, PI), C.walnut); for (const [y, h] of [[.3, 1], [1.5, 1.5]]) { put('gold', bx(1.2, .03, .03, s * .77, y, -.1), C.gold); put('gold', bx(1.2, .03, .03, s * .77, y + h, -.1), C.gold); for (const q of [-.6, .6]) put('gold', bx(.03, h, .03, s * .77 + q, y + h / 2, -.1), C.gold); } put('gold', rod(.025, .7, s * .12, 1.4, -.16), C.gold); put('gold', bx(.16, 3.5, .14, s * 1.62, 1.75, -.07), C.gold); } put('gold', bx(3.5, .16, .16, 0, 3.42, -.08), C.gold);
    // the carpet and the ring set in the floor under the window
    { const g = new THREE.PlaneGeometry(3.6, 20.6, 14, 72), U = g.attributes.uv; at(g, 0, .014, -10.8, -PI / 2); for (let i = 0; i < U.count; i++) U.setY(i, U.getY(i) * 11.4); put('rug', g, [.62, .58, .56]); } for (const [a, b] of [[2.1, 2.2], [2.34, 2.38], [.5, .56]]) put('gold', at(new THREE.RingGeometry(a, b, 60, 1), 4.9, .012, -20.6, -PI / 2), C.gold); put('gold', at(new THREE.RingGeometry(2.1, 2.2, 60, 1), -4.9, .012, -20.6, -PI / 2), C.gold); for (const cx of [-4.9, 4.9]) for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; put('gold', bx(i % 2 ? .02 : .05, .008, 1.5, cx + Math.sin(a) * 1.3, .01, -20.6 + Math.cos(a) * 1.3, 0, a), C.gold); }
    // four tables, clothed to the floor
    for (const [x, z] of [[-4.5, -7], [4.5, -7], [-4.5, -16], [4.5, -16]]) { const g = new THREE.CylinderGeometry(.77, .8, .82, 72, 6, true), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), k = 1 - (P.getY(i) + .41) / .82, r = .77 + k * (.05 + .05 * Math.sin(a * 13 + Math.sin(a * 3) * 1.4)); P.setX(i, Math.cos(a) * r); P.setZ(i, Math.sin(a) * r); } g.computeVertexNormals(); put('cloth', at(g, x, .43, z), C.linen); put('cloth', at(new THREE.CylinderGeometry(.775, .775, .02, 40), x, .84, z), C.linen);
      put('gold', lathe([[.14, 0], [.02, .02], [.02, .2], [.3, .21], [.3, .23], [.02, .23], [.02, .42], [.2, .43], [.2, .45], [.02, .45], [.01, .58]], 20, x, .85, z), C.gold); for (let i = 0; i < 18; i++) { const a = i * 2.4, q = i < 11 ? .23 : .13; put('enamel', bx(.05, .035, .05, x + Math.cos(a) * q, .85 + (i < 11 ? .25 : .47), z + Math.sin(a) * q, 0, a), [[.62, .2, .1], [.75, .62, .3], [.3, .45, .16]][i % 3]); } for (let i = 0; i < 11; i++) { const a = i * .57 + rr(-.1, .1); glass(x + Math.cos(a) * .58, .85, z + Math.sin(a) * .58); } candles(x + .3, .85, z + .3, 1); candles(x - .3, .85, z - .3, 1); }
    // the old bridge's consoles, turned into sideboards: the dials still in them, none of them reading anything
    for (const s of [-1, 1]) { const x = s * 8.2, f = x - s * .66; put('paint', bar(1.26, .86, 8.9, x, .5, -12), C.walnut); put('stone', bar(1.4, .06, 9, x, .97, -12), C.stone.map(v => v * 1.2)); put('gold', bx(1.32, .04, 8.96, x, .92, -12), C.gold); put('paint', bx(1.3, .1, 8.9, x, .05, -12), C.black);
      for (let i = 0; i < 9; i++) { const z = -16 + i; put('paint', at(plate(.92, .68, .3, .02), f + s * .02, .17, z, 0, -s * PI / 2), C.navy); put('gold', at(new THREE.TorusGeometry(.2, .02, 6, 24), f, .54, z - .18, 0, PI / 2), C.gold); put('enamel', at(new THREE.CircleGeometry(.19, 20), f - s * .008, .54, z - .18, 0, -s * PI / 2), C.linen.map(v => v * .8)); put('enamel', bx(.01, .16, .012, f - s * .016, .57, z - .15, rr(-1.2, 1.2)), C.black); for (let k = 0; k < 6; k++) put('gold', rod(.022, .04, f, .4 + (k % 3) * .13, z + .17 + (k / 3 | 0) * .13, 0, 0, PI / 2), k % 4 ? C.gold : C.ox); }
      for (let i = 0; i < 7; i++) { const z = -15.9 + i * 1.3; if (i % 3 === 0) fruit(x, 1, z); else if (i % 3 === 1) candles(x + s * .2, 1, z, 3); else { put('gold', lathe([[.36, .02], [.34, .03], [0, .025]], 24, x, 1, z), C.gold); for (let k = 0; k < 14; k++) put('enamel', bx(.07, .04, .05, x + rr(-.24, .24), 1.045, z + rr(-.24, .24), 0, rr(0, 3)), [[.6, .3, .12], [.75, .6, .36], [.42, .1, .1]][k % 3]); } for (let k = 0; k < 5; k++) glass(x - s * rr(.3, .55), 1, z + .4 + rr(0, .5)); }
      for (const z of [-16.2, -7.8]) { put('gold', lathe([[.12, 0], [.2, .2], [.16, .34]], 16, x + s * .3, 1, z), C.gold); for (let k = 0; k < 16; k++) { const a = k * 2.4, q = rr(.2, .5); put('cloth', line([[x + s * .3, 1.3, z], [x + s * .3 + Math.cos(a) * q * .4, 1.75, z + Math.sin(a) * q * .4], [x + s * .3 + Math.cos(a) * q, 1.62 + rr(-.1, .3), z + Math.sin(a) * q]], .018, 5), [.1, rr(.24, .4), .1]); } } }
    // the feed's frame; across from it, the only map of the way they came
    for (const s of [-1, 1]) { for (const y of [1.7, 3.5]) put('gold', bx(.09, .09, 3.6, s * 10.88, y, -12), C.gold); for (const z of [-13.76, -10.24]) put('gold', bx(.09, 1.88, .09, s * 10.88, 2.6, z), C.gold); }
    const cross = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#0c1526'; g.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(240,226,190,${rr(.1, .8)})`; g.beginPath(); g.arc(rr(0, w), rr(0, h), rr(.5, 2), 0, 7); g.fill(); } g.strokeStyle = '#d9ab4e'; g.lineWidth = 5; g.beginPath(); g.moveTo(130, 350); g.bezierCurveTo(400, 90, 640, 420, 890, 160); g.stroke(); for (const [x, y, r] of [[130, 350, 26], [890, 160, 44]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = r > 30 ? '#3f7fa8' : '#e8c878'; g.fill(); g.stroke(); } for (let i = 1; i < 7; i++) { const t = i / 7, q = 1 - t, X = q * q * q * 130 + 3 * q * q * t * 400 + 3 * q * t * t * 640 + t * t * t * 890, Y = q * q * q * 350 + 3 * q * q * t * 90 + 3 * q * t * t * 420 + t * t * t * 160; g.beginPath(); g.arc(X, Y, 8, 0, 7); g.fillStyle = '#d9ab4e'; g.fill(); } g.font = '600 52px "Barlow Condensed", serif'; g.fillStyle = '#efdcae'; g.textAlign = 'center'; g.fillText('TEN LIGHT-YEARS', 512, 470); }, false);
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), new THREE.MeshBasicMaterial({ map: cross, color: 0xd0d0d0 })); m.position.set(10.9, 2.6, -12); m.rotation.y = -PI / 2; level.add(m); }
    // the families' colours, high behind the seats. Marks only: the owner hasn't named the houses
    const mark = [g => { g.beginPath(); g.arc(128, 250, 62, 0, 7); g.stroke(); g.beginPath(); g.moveTo(128, 150); g.lineTo(128, 350); g.stroke(); }, g => { for (const q of [0, 44, 88]) { g.beginPath(); g.moveTo(60, 230 + q); g.lineTo(128, 180 + q); g.lineTo(196, 230 + q); g.stroke(); } }, g => { g.strokeRect(74, 196, 108, 108); g.strokeRect(100, 222, 56, 56); }, g => { for (let i = 0; i < 6; i++) { g.save(); g.translate(128, 250); g.rotate(i * PI / 3); g.beginPath(); g.moveTo(0, 18); g.lineTo(0, 76); g.stroke(); g.restore(); } }];
    [['#6d1826', 0], ['#17325f', 1], ['#1f4a38', 2], ['#5a3a14', 3]].forEach(([c, k], i) => { const t = canvasTex(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h - 70); g.lineTo(w / 2, h); g.lineTo(0, h - 70); g.fill(); for (let x = 0; x < w; x += 3) { g.fillStyle = `rgba(0,0,0,${.1 + .1 * Math.sin(x * .09)})`; g.fillRect(x, 0, 3, h); } g.globalCompositeOperation = 'source-atop'; g.strokeStyle = '#dcb04e'; g.lineWidth = 12; mark[k](g); g.lineWidth = 7; g.strokeRect(12, -10, w - 24, h - 74); }, false), m = new THREE.MeshBasicMaterial({ map: t, color: 0xb8b0a8, alphaTest: .5 });
      for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.1), m), z = -4.55 - i * 5 - (i > 1 ? .55 : 0) + (i === 3 ? .9 : 0); b.position.set(s * 10.8, 7.75, z); b.rotation.y = -s * PI / 2; level.add(b); put('gold', rod(.03, 1.8, s * 10.78, 9.32, z, PI / 2), C.gold); } });
    K.done(); for (const z of [-5, -12, -19]) { lightCone(0xffd8a0, 0, 7.8, z, 3.4, 7.4, .045); for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; glow(at(new THREE.OctahedronGeometry(.035).scale(1, 2.6, 1), Math.cos(a) * 1.4, 7.78, z + Math.sin(a) * 1.4), 0xffe2b0, 1.1); if (i % 2) glow(at(new THREE.OctahedronGeometry(.04).scale(1, 2.6, 1), Math.cos(a) * .8, 7.45, z + Math.sin(a) * .8), 0xffe2b0, 1.3); } }
    // Harbor's light, standing in the air
    { const n = 48, P = [], Q = [], I = []; for (let i = 0; i <= n; i++) { const a = i / n * PI * 2, x = Math.cos(a) * 4.8, y = WY + Math.sin(a) * 4.8, s = Math.min(15, y / shineD.y); P.push(x, y, -23.6, x - shineD.x * s, y - shineD.y * s, -23.6 - shineD.z * s); Q.push(.5, .72, 1, .03, .045, .06); if (i < n) { const k = i * 2; I.push(k, k + 1, k + 3, k, k + 3, k + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .022, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.renderOrder = 6; level.add(m); } }

  // ================================ the Vaults: the Roll (prototype/src/levels/06e: Chapter Four stands in it too)
  { const r = rollRoom(K, rr, { blank: true }); BHS.newPlate = r.newPlate; BHS.redraw = r.redraw; }
  K.shine();
  // one lamp that moves the people too: over the new plate in the morning, then up in the hall
  const lamp = GFXQ === 'low' ? null : new THREE.PointLight(0xffd8a0, 0, 10, 1.4); if (lamp) scene.add(lamp);
  TICKS.push(dt => { const hall = camera.position.x < 30; for (const [m, k] of K.meshes) m.visible = (k === 'hall') === hall; if (!lamp) return; if (hall) { lamp.color.set(0xc2d8f8); lamp.position.set(1, 4.2, -23.2); lamp.intensity = 5; /* any more and a pale face under white hair is a light bulb */ } else { lamp.color.set(0xffd8a0); lamp.position.set(60, 2.9, -12.3); lamp.intensity += ((BHS.read ? 15 : 6) - lamp.intensity) * Math.min(1, dt * 1.2); } });
}

// ================================================================ THE SOUND: a room for the dead, then a room that never stops talking
function sound(ctx) {
  const { BHS, G, REC, TICKS, clamp, player, recordedSfx, rnd } = ctx;
  recordedSfx({ bell: ['bh-bell', 1], ui: ['ui', 1] });
  { const go = () => { if (ctx.AC && ctx.AU.sfx) REC.loadSfx(n => n.startsWith('bh-') || n === 'ui'); else setTimeout(go, 400); }; go(); }
  let stepN = 0, glass = 3, crowd = 1, began = false;
  TICKS.push(dt => { if (!ctx.AC || !REC.on) return; const p = player, on = G.phase === 'play' && !G.paused ? 1 : 0, hall = p.x < 30;
    const n = Math.floor(p.phase / Math.PI); if (n !== stepN) { stepN = n; if (on && !G.cut && p.speed > .8) REC.sfx(hall && Math.abs(p.x) < 1.8 && p.z < -.5 && p.z > -21.1 ? 'bh-rug' : 'bh-step', clamp(.4 + p.speed * .12, .4, 1)); }
    crowd += ((BHS.quiet ? .18 : 1) - crowd) * Math.min(1, dt * 1.4);
    REC.loop('bh-hall', on && hall ? .42 * crowd * (REC.talking ? .6 : 1) : 0, 1, .5); REC.loop('bh-vault', on && !hall ? .06 : 0, 1, .5);
    if (!on) return; if (!began && !hall && REC.sfx('bh-engrave', .7)) began = true; // the last of the engraving, as she comes in
    if (hall && !BHS.quiet && (glass -= dt) <= 0) { glass = rnd(2.5, 8); REC.sfx('bh-glass', rnd(.25, .7), rnd(.92, 1.1)); } });
}
