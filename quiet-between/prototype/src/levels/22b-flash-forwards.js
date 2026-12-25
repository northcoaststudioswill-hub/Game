// ================================================================ FLASH-FORWARDS (Act One)
// The game opens on Harbor, fifty days on, then cuts back to the Ox; between Act One's chapters it jumps forward again.
// Each one is a short drop that teaches one piece of how drops work, inside a story moment, so when the Drop opens
// after Struck the player already knows it. No tutorial screens: Noor and Sealer say it on the band, the way real drops do.
//   coldopen  has a level of its own: 22c-cold-open.js
//   ff2       the suit filter, spare filters, acid pools (knock them in), a thief who takes what's on her back, and a chamber too heavy to
//             lift: it goes on the end of her line, and she drags it (TOW, below)
// To add one: a MISSIONS entry, a FF flag test, a FLASH entry here, and a link in the NEXT chain (engine/36-flow.js).
const FLASH = {
  ff2: { card: 'HARBOR · DAY SIXTY-THREE', filter: .7, next: 'medals',
    items: [['f2-pod', 'Preservation chamber, empty', 140, -7, -30, 'pod'], ['f2-plate1', 'Voyage alloy plate', 35, 8, -20, 'plate'], ['f2-plate2', 'Voyage alloy plate', 35, 5, -32, 'plate'], ['f2-filt', 'Spare filter', 0, -11, -18, 'filter']],
    want: 'f2-pod', pools: [[2, -24, 1.6], [-3, -17, 1.2]], foes: [['rival', 10, -14], ['rival', -11, -24], ['rival', 9, -32]],
    intro: () => ['Day sixty-three. Thirteen days on Harbor, and I\'ve learned three things.', 'The air wants my suit. The acid doesn\'t take sides. And other convicts will take the plate off your back if you let them.',
      L('NOOR~', 'Two acid pools by the wreck. Knock them in, not yourself. And you can\'t lift the chamber. Nobody can lift the chamber. Put your line on it and pull.'), 'Noor hasn\'t said a word to me in thirteen days that wasn\'t about filters.'],
    took: () => ['A hundred and forty kilos, on the clip my father taught me to trust. I say sorry to him, and I pull.', L('CREW!', 'She\'s got the chamber. Cut her loose!'), L('NOOR~', 'They\'ll go for the line. ...It slides, you know. If you get it going.')],
    end: () => ['The skiff lifts. The chamber\'s strapped down behind me, empty, the way it\'s been for three hundred years.', 'Thirteen days. Before this there were medals. Let\'s go back to the medals.'] },
};
// ---- the chamber on her line. It comes when the line's tight, keeps going when she stops, and swings wide if she runs round it. Anybody in its way
// goes down. Left alone with it, they'll cut her loose. SAVE.morning: what she did about the inside of the lid (noor / lid / left)
const TOW = { on: false, x: 0, z: 0, vx: 0, vz: 0, yaw: 0, L: 2.5, cut: 0, hits: 0, acid: 0, cuts: 0, lid: false };
function towStart(it) { const T = TOW; if (T.it) return; T.it = it; it.taken = true; T.x = it.x; T.z = it.z; T.on = true; HBS.drainMul = .72; XS.tow = T; REC.sfx('ff-clip', 1) || SFX.ui();
  T.rope = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, 1, 6).translate(0, .5, 0), new THREE.MeshStandardMaterial({ color: 0xe0762a, roughness: .8 })); T.rope2 = T.rope.clone(); T.rope.frustumCulled = T.rope2.frustumCulled = false; scene.add(T.rope, T.rope2);
  // the inside of the lid, where you'd only see it lying down
  const t = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#4f7a78'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '20,40,44' : '190,224,216'},${rnd(.02, .09)})`; g.fillRect(rnd(-60, w), rnd(0, h), rnd(20, 300), rnd(1, 5)); } g.fillStyle = '#f4ead0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 118px "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive'; ['GOOD MORNING.', 'MIND YOUR HEAD.', 'YOU WERE NO TROUBLE.'].forEach((l, i) => { g.save(); g.translate(w / 2 + [-30, 14, 0][i], 108 + i * 148); g.rotate([-.02, .012, -.008][i]); g.fillText(l, 0, 0, w - 60); g.restore(); }); for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(79,122,120,${rnd(.1, .7)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 9), rnd(1, 4)); } }, false);
  // (the whole lid, on its hinge: shut face down till she lifts it at the pad)
  T.words = new THREE.Group(); { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.36, .7).translate(0, .37, .03), new THREE.MeshBasicMaterial({ map: t, color: 0xd6d6cc })), b = new THREE.Mesh(boxGeo(1.44, .78, .05).translate(0, .37, 0), mat(null, 0x7a5a30, .5, .5)); b.castShadow = true; T.words.add(f, b); } T.words.position.set(.02, .92, -.4); T.words.rotation.x = 1.45; T.words.visible = false; it.g.add(T.words);
  hint(COARSE ? 'It drags behind you · get it moving, then swing it' : 'It drags behind you · run past them and it won\'t stop', 5.5); }
function towTick(dt) { const T = TOW, p = player; if (!T.it || T.lid) { G.slow = 1; return; } const it = T.it; let dx = p.x - T.x, dz = p.z - T.z, d = Math.hypot(dx, dz) || .01, tight = false; const v0 = Math.hypot(T.vx, T.vz);
  if (T.on && p.state !== 'down') { if (d > T.L) { tight = true; const k = Math.min(1, (d - T.L) * 1.6) * 34; T.vx += dx / d * k * dt; T.vz += dz / d * k * dt; const over = d - T.L - .55; if (over > 0) { const s = Math.min(over, 6 * dt); moveCircle(p, -dx / d * s, -dz / d * s, .38); } } }
  // she's slow while she's hauling it off the mark, and not once it's moving
  const away = tight && (p.wishX * dx + p.wishZ * dz) / d > .1 ? 1 : 0; G.slow = damp(G.slow || 1, T.on && away ? lerp(.5, .92, clamp(v0 / 3, 0, 1)) : 1, 5, dt);
  const wet = inPool(T.x, T.z), fr = Math.exp(-(tight ? 1.5 : wet ? 4.5 : 2.3) * dt); T.vx *= fr; T.vz *= fr; if (!tight && v0 < .25) T.vx = T.vz = 0; { const s = Math.hypot(T.vx, T.vz); if (s > 7) { T.vx *= 7 / s; T.vz *= 7 / s; } }
  const bx = T.x, bz = T.z; if (moveCircle(T, T.vx * dt, T.vz * dt, Math.abs(T.z + 8) < 1.6 ? .38 : .7) /* narrow through the mouth of the shelf, where two floors meet */) { if (v0 > 2 && Math.hypot(T.x - bx, T.z - bz) < v0 * dt * .5) { REC.sfx('ff-bump', .9) || SFX.clang(); shake(.12); } if (Math.abs(T.x - bx) < 1e-5) T.vx *= -.25; if (Math.abs(T.z - bz) < 1e-5) T.vz *= -.25; }
  const v = Math.hypot(T.vx, T.vz); if (v > .3) { const to = Math.atan2(-T.vz, T.vx); let a = angDiff(T.yaw, to); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI; T.yaw += a * (1 - Math.exp(-dt * v * 1.3)); if (Math.random() < dt * v * 5) puff(T.x + rnd(-.8, .8), .06, T.z + rnd(-.5, .5), wet ? 0xb8d060 : DUST, 1, .5, .6, .5); }
  T.drag = damp(T.drag || 0, clamp(v / 3.2, 0, 1), 8, dt); REC.loop('ff-drag', T.drag * .8, .8 + v * .07, .2);
  // what it meets on the way
  if (v > 1.7) for (const e of enemies) { if (!e.alive || e.y > .5 || (e.towT || 0) > G.t || Math.hypot(e.x - T.x, e.z - T.z) > 1.35) continue; e.towT = G.t + 1.1; T.hits++; damageEnemy(e, 14 + v * 9, T.vx * 1.5, T.vz * 1.5, 2.4); T.vx *= .62; T.vz *= .62; REC.sfx('ff-bowl', 1) || SFX.big(); shake(.3); if (T.hits === 1) after(() => say('It isn\'t a weapon. It\'s just heavy, and in a hurry.'), 500); }
  if (wet) { T.acid += dt; it.hours = Math.max(70, 140 - Math.round(T.acid * 12)); if (!T.wetSaid) { T.wetSaid = 1; say(L('NOOR~', 'You\'re dragging it through the acid. That\'s hours, Tender. That fizzing noise is hours.')); } }
  // the line: an enemy who's been let alone beside it for a second and a half goes through it
  if (T.on) { const c = enemies.find(e => e.alive && !e.down && !['stagger', 'windup'].includes(e.state) && Math.hypot(e.x - T.x, e.z - T.z) < 1.5 && Math.hypot(e.x - p.x, e.z - p.z) > 1.9); T.cut = c ? T.cut + dt : Math.max(0, T.cut - dt * 2); if (T.cut > 1.5) { T.cut = 0; T.on = false; T.cuts++; REC.sfx('ff-cut', 1) || SFX.swing(); hint(`They\'ve cut the line · ${KEY.use} at the chamber`, 4); if (T.cuts === 1) say('The line goes slack, and for one second I\'m eleven years old.'); } }
  it.x = T.x; it.z = T.z; it.g.position.set(T.x, 0, T.z); it.g.rotation.y = T.yaw;
  const A = [p.x - Math.sin(p.yaw) * .18, .98 + (p.visY || 0), p.z - Math.cos(p.yaw) * .18]; dx = A[0] - T.x; dz = A[2] - T.z; d = Math.hypot(dx, dz) || 1; const B_ = [T.x + dx / d * Math.min(.9, d * .4), .42, T.z + dz / d * Math.min(.9, d * .4)], sag = Math.max(0, T.L - d) * .3, mid = [(A[0] + B_[0]) / 2, Math.max(.05, (A[1] + B_[1]) / 2 - sag - .06), (A[2] + B_[2]) / 2];
  const seg = (m, a, b) => { m.visible = T.on && p.h.root.visible; m.position.set(...a); _towV.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = _towV.length() || .01; m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(_towU, _towV.divideScalar(l)); }; seg(T.rope, A, mid); seg(T.rope2, mid, B_); }
const _towV = new THREE.Vector3(), _towU = new THREE.Vector3(0, 1, 0);
// what somebody lay on for two hundred and sixty years: a quilted pad, a pillow with a head still in it, and two straps nobody did up
function towBed() { const g = new THREE.Group(), pad = [], pr = (a, b, c) => a + (b - a) * c; for (let i = 0; i < 9; i++) { const x = pr(-.36, .56, i / 8); for (const s of [-1, 0, 1]) pad.push(bakeGeo(new THREE.CapsuleGeometry(.055, .1, 4, 10), x, 1.085 - Math.abs(s) * .035, .02 + s * .165, Math.PI / 2 + s * .34, 0, 0, 1.12, 1, .62)); }
  // the pillow: a bag of something soft. Corners pulled in to points, sides fat, a dent where a head was, a seam round it and creases running in from the ends
  const P_ = new THREE.SphereGeometry(1, 40, 24), P = P_.attributes.position; for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const sq = v => Math.sign(v) * Math.pow(Math.abs(v), .52), r = Math.hypot(x, z) || 1, X = sq(x / r) * Math.pow(r, .8), Z = sq(z / r) * Math.pow(r, .8), e = Math.max(Math.abs(X), Math.abs(Z)); y = Math.sign(y) * Math.pow(Math.abs(y), .8) * (1 - .25 * Math.abs(X * Z)); const pinch = 1 - .07 * (1 - Math.abs(X * Z)) * e; if (y > 0) y -= .62 * Math.exp(-(X * X * 2.6 + Z * Z * 5)) - .06 * Math.sin(Math.atan2(Z, X) * 13) * e * (1 - e) * 4; P.setXYZ(i, X * .15 * pinch, y * .07, Z * .235 * pinch); } P_.computeVertexNormals();
  const m = (geo, c, r = 1) => { const q = new THREE.Mesh(geo, mat(null, c, r, 0)); q.castShadow = q.receiveShadow = true; g.add(q); return q; }; m(mergeGeos(pad), 0x8a958a); m(P_, 0xb9b096).position.set(-.56, 1.09, .02); g.children[1].rotation.z = -.08;
  const st = []; for (const x of [.0, .38]) for (const s of [-1, 1]) { st.push(bakeGeo(new THREE.BoxGeometry(.05, .012, .24), x + s * .015, 1.1, .02 + s * .2, s * .32, s * .16, 0)); } m(mergeGeos(st), 0xa0562c); m(mergeGeos([0, .38].map(x => bakeGeo(new THREE.BoxGeometry(.075, .02, .06), x + .015, 1.075, .33, .5, 0, 0))), 0x9a7038, .4); return g; }
// at the pad: the lid comes down as they lift it aboard, and there's something on the inside of it
function towLid(done) { const T = TOW, p = player, it = T.it, S = HBS; T.lid = true; T.on = false; T.rope.visible = T.rope2.visible = false; REC.loop('ff-drag', 0, 1, .2); G.slow = 1; G.input = false; $('obj').textContent = ''; REC.sfx('ff-lid', 1) || SFX.door();
  const cx = clamp(T.x, -3.6, 3.6), cz = clamp(T.z, -4.4, .6); it.g.position.set(cx, 0, cz); it.g.rotation.y = 0; it.x = cx; it.z = cz; p.x = cx + 1.72; p.z = cz + .5; p.yaw = Math.atan2(-1.5, -.7); p.vx = p.vz = 0; T.words.visible = true; it.g.traverse(o => { if (o.material === SALV.m.glass || o.material === SALV.m.cloth) o.visible = false; }); it.g.add(towBed()); const tall = innerWidth < innerHeight, fr = o => SIDE.frame([cx + (tall ? .05 : -.2), tall ? 2.2 : 1.85, cz + (tall ? 2.55 : 1.55)], [cx + .05, tall ? .75 : 1.02, cz - .4], tall ? 58 : 44, o);
  T.readT = G.t; fr({ cut: true, face: [cx, cz] }); const end = (k, lines) => { SAVE.morning = k; saveGame(); say(...lines, { fn: () => { SIDE.stop(); done(); } }); };
  say({ who: '', text: '', dur: 1.1, keep: 1 }, 'There\'s something painted on the inside of the lid. You\'d only see it lying down, and only if you\'d just opened your eyes.', { fn: () => SIDE.frame([cx + .02, tall ? 1.75 : 1.5, cz + (tall ? 1.7 : .95)], [cx + .03, tall ? 1.05 : 1.14, cz - .5], tall ? 52 : 40, { ease: 2.6 }) }, { who: '', text: '', dur: 2.6, keep: 1 }, '"Good morning. Mind your head. You were no trouble."',
    { fn: () => fr({ ease: 2.6 }) }, 'Every six hours, for somebody\'s whole life. Forty sleepers, and never a word back from one of them. And they knew they\'d be gone before this lid came up.', 'And that\'s what they wanted to say.',
    { fn: () => choose('The inside of the lid.', [
      { text: 'Read it to Noor.', fn: () => { end('noor', [L('TENDER', 'Noor. There\'s writing in this one. It says, "Good morning. Mind your head. You were no trouble."'), { who: '', text: '', dur: 2.2, keep: 1 }, L('NOOR~', '...Read it again.'), 'So I read it again.', L('NOOR~', 'Mind your head.'), 'It isn\'t about filters. Thirteen days. I don\'t say anything, in case it stops.']); } },
      { text: 'Unbolt the panel and keep it.', fn: () => { T.off = 1; T.words.visible = false; REC.sfx('ff-clip', 1) || SFX.ui(); end('lid', ['Four bolts. They come out like they\'ve been waiting.', L('SEALER~', 'Captain Sealer notes that the chamber is lighter than it was.'), L('TENDER', 'It lost something in transit.')]); } },
      { text: 'Leave it. Somebody else might read it.', fn: () => end('left', ['I leave it where it was put. It wasn\'t written to me.', 'I do mind my head, though. On the way out from under it.']) } ]) }); }
if (FF && !CO) {
  const F = FLASH[MISSION], FS = { done: false, beats: {} };
  // the look of a flash-forward: cooler, washed out, darker at the edges; and a card saying when we are
  POST.sat = .6; POST.vig = .64; POST.grade.setRGB(.93, .99, 1.08);
  HBS.filter = F.filter; HBS.hours = 0;
  for (const a of F.items) item(...a);
  for (const [x, z, r] of F.pools || []) acidPool(x, z, r);
  { const it = HBS.items.find(i => i.id === 'f2-pod'), u = it && USES.find(q => q.id === 'f2-pod'); if (u) u.use = () => towStart(it);
    if (it) USES.push({ id: 'f2-line', get x() { return TOW.x; }, get z() { return TOW.z; }, r: 2.3, can: () => !!(TOW.it && !TOW.on && !TOW.lid && G.input), use: () => { TOW.on = true; TOW.cut = 0; REC.sfx('ff-clip', 1) || SFX.ui(); } }); }
  E({ id: 'flash-rivals', trigger: () => HBS.items.some(i => i.id === F.want && i.taken), cp: { x: 0, z: -12 },
    spawn() { for (const [t, x, z] of F.foes) spawnEnemy(t, x, z).wake = rnd(.2, .9); },
    start() { G.musicForce = 'fight'; objective('A rival crew · get to the skiff'); say(...F.took()); },
    clear() { G.musicForce = null; FS.rivalsDone = true; say(countLine(this.c0, G.count)); objective('Drag it to the skiff'); } });
  function startIntro() {
    const c = document.createElement('div'); c.id = 'ffCard'; c.textContent = F.card; document.body.appendChild(c); setTimeout(() => c.remove(), 5200);
    objective('Get the chamber to the skiff');
    say(...F.intro());
  }
  MH.intro = startIntro;
  MH.update = dt => {
    const p = player, S = HBS; if (!TOW.lid) hbFilter(dt); towTick(dt); if (TOW.lid && !TOW.off) { const k = clamp((G.t - TOW.readT - .5) / 1.9, 0, 1); TOW.words.rotation.x = 1.45 - 1.78 * k * k * (3 - 2 * k); }
    if (TOW.it && !TOW.lid && !FS.done && (!G.enc || G.enc.done) && !enemies.some(e => e.alive) && TOW.z > -6.4 && Math.abs(TOW.x) < 5.2 && p.z > -6.4) { towLid(() => { TOW.home = 1; HBS.hours += TOW.it.hours; G.input = true; }); return; }
    const want = S.items.find(i => i.id === F.want), banked = want && want.taken && (!TOW.it || TOW.home) && !S.carried.includes(want) && !(enemies.some(e => e.loot === want));
    if (banked && !FS.done && (!G.enc || G.enc.done) && (TOW.home || p.z > -6 && Math.hypot(p.x, p.z + 1) < 3.8)) {
      FS.done = HBS.done = true; G.input = false; SFX.rumble(2.5);
      try { sessionStorage.setItem('qb-from-flash', MISSION); } catch (e) { }
      say(...F.end(), { fn: () => { $('fade').classList.add('on'); after(() => { location.hash = F.next; }, 1600); } });
    }
  };
}
