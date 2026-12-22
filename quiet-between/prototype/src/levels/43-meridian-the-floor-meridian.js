// ================================================================ MERIDIAN · THE FLOOR (#meridian)
// The drum from the inside: a promenade that runs along the axis, so the street is flat while the Floor rises on
// both sides and closes overhead six kilometres up. 20 km long, 6 km across, a turn every 116 seconds, 0.9 g.
// The lightline down the axis goes amber every evening. Twelve spokes. The forward cap behind you, the aft cap
// lost in the haze. Thrown balls curve. Laundry across the street, kites in the spin wind, her statue's chin wrong.
const MER = { R: 3000, Z0: 3900, Z1: -16100, w: Math.PI * 2 / 116, seen: {}, day: .55, capLampPts: [] };
if (MF || SP || LM) {
  MER.W = new THREE.Group(); scene.add(MER.W); // the drum and its axis, movable: the Floor walks it from below, the Spine floats at its middle
  const R = MER.R, L = MER.Z0 - MER.Z1, ZC = (MER.Z0 + MER.Z1) / 2;
  camera.far = 26000; camera.near = .25; camera.updateProjectionMatrix();
  scene.background.set(0x9ab0c0); scene.fog = new THREE.Fog(0xb8c4c8, 200, 12000);
  hemi.color.set(0xfff2dc); hemi.groundColor.set(0x6a6658); hemi.intensity = 1.5; keyLight.color.set(0xfff0d8); keyLight.intensity = 1.25;
  if (MF) { player.x = 0; player.z = 6; player.yaw = Math.PI; G.checkpoint = { x: 0, z: 4 }; }
  // ---- the Floor, painted: districts, roads, parks, reservoirs, fields, air plants. U goes round the drum, V down its length
  const big = !COARSE, TW = big ? 4096 : 2048, TH = big ? 2048 : 1024;
  const day = document.createElement('canvas'); day.width = TW; day.height = TH; const g = day.getContext('2d');
  const nite = document.createElement('canvas'); nite.width = TW; nite.height = TH; const n = nite.getContext('2d'); n.fillStyle = '#000'; n.fillRect(0, 0, TW, TH);
  const rr = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(9091); const R_ = (a, b) => a + rr() * (b - a);
  g.fillStyle = '#5c6650'; g.fillRect(0, 0, TW, TH);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${R_(60, 120) | 0},${R_(80, 130) | 0},${R_(50, 90) | 0},.25)`; g.beginPath(); g.ellipse(R_(0, TW), R_(0, TH), R_(20, 160), R_(10, 80), 0, 0, 7); g.fill(); }
  const town = (x, y, w, h, dense, roofs) => { for (let i = 0; i < w * h * dense / 60; i++) { const bx = x + R_(0, w), by = y + R_(0, h), bw = R_(2, 6), bh = R_(2, 7);
      g.fillStyle = roofs[(rr() * roofs.length) | 0]; g.fillRect(bx, by, bw, bh); if (rr() < .55) { n.fillStyle = `rgba(255,${R_(180, 225) | 0},${R_(110, 160) | 0},${R_(.5, 1)})`; n.fillRect(bx + bw / 2, by + bh / 2, 1.4, 1.4); } } };
  const roofsA = ['#8a8580', '#9a6a52', '#6c7378', '#a09a8c', '#5c6468', '#8c5a48'], roofsB = ['#5a5550', '#6a5a4c', '#4c5054', '#787068'];
  for (let i = 0; i < 70; i++) { const w = R_(80, 300), h = R_(60, 260); town(R_(0, TW), R_(0, TH), w, h, R_(2, 4), rr() < .3 ? roofsB : roofsA); }
  for (let i = 0; i < 26; i++) { const x = R_(0, TW), y = R_(0, TH), w = R_(40, 140), h = R_(80, 300); g.fillStyle = '#2e5c66'; g.beginPath(); g.ellipse(x, y, w / 2, h / 2, 0, 0, 7); g.fill(); g.strokeStyle = '#c8c4a8'; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(160,210,230,.25)'; g.beginPath(); g.ellipse(x - w * .1, y - h * .1, w * .3, h * .3, 0, 0, 7); g.fill(); } // reservoirs
  for (let i = 0; i < 40; i++) { const x = R_(0, TW), y = R_(0, TH), w = R_(40, 150), h = R_(40, 150); g.fillStyle = '#4f6a3a'; g.fillRect(x, y, w, h); g.fillStyle = '#3a5230'; for (let k = 0; k < w * h / 40; k++) { g.beginPath(); g.arc(x + R_(0, w), y + R_(0, h), R_(1, 3), 0, 7); g.fill(); } } // parks
  for (let i = 0; i < 30; i++) { const x = R_(0, TW), y = R_(0, TH), w = R_(60, 200), h = R_(100, 300); for (let k = 0; k < w; k += 6) { g.fillStyle = k % 12 ? '#7a8a4a' : '#6a7a3e'; g.fillRect(x + k, y, 6, h); } } // fields
  for (let i = 0; i < 12; i++) { const x = R_(0, TW), y = R_(0, TH); g.fillStyle = '#7a7c7e'; g.fillRect(x, y, 70, 70); g.strokeStyle = '#4a4c4e'; g.lineWidth = 3; for (const [a, b] of [[18, 18], [52, 18], [35, 50]]) { g.beginPath(); g.arc(x + a, y + b, 12, 0, 7); g.stroke(); } n.fillStyle = 'rgba(180,220,255,.7)'; n.fillRect(x + 30, y + 30, 8, 8); } // air plants
  g.strokeStyle = '#8a8478'; n.strokeStyle = 'rgba(255,200,130,.55)';
  for (let k = 0; k < 24; k++) { const x = k / 24 * TW + R_(-10, 10); g.lineWidth = 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + R_(-30, 30), TH); g.stroke(); n.lineWidth = 1.2; n.beginPath(); n.moveTo(x, 0); n.lineTo(x, TH); n.stroke(); } // arterials along the length
  for (let k = 0; k < 40; k++) { const y = k / 40 * TH + R_(-8, 8); g.lineWidth = 2; g.beginPath(); g.moveTo(0, y); g.lineTo(TW, y); g.stroke(); } // ring roads
  for (let k = 0; k < 12; k++) { const x = (k % 4) / 4 * TW, y = (1 - [460, 6800, 13100][k / 4 | 0] / L) * TH; g.fillStyle = '#3a3e42'; g.beginPath(); g.arc(x, TH - y, 14, 0, 7); g.fill(); } // spoke feet
  const mk = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  MER.U = { map: { value: mk(day) }, lit: { value: mk(nite) }, dayK: { value: 1 }, nightK: { value: 0 }, tint: { value: new THREE.Color(1, 1, 1) }, haze: { value: new THREE.Color(0xb8c4c8) }, hazeD: { value: 16000 },
    dayT: { value: .55 }, lag: { value: .07 }, sOff: { value: 0 }, sScale: { value: 1 } };
  const drumMat = (U, extra = {}) => new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, ...extra,
    vertexShader: 'varying vec2 vUv; varying float vD; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.); vD = length(mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform sampler2D map, lit; uniform float dayK, nightK, hazeD, dayT, lag, sOff, sScale; uniform vec3 tint, haze; varying vec2 vUv; varying float vD;
      float hsh(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      void main(){
        // this stretch of the drum's own hour: the evening reaches the aft end a little after the forward cap
        float s = sOff + (1. - vUv.y) * sScale, d = fract(dayT - s * lag);
        float am = smoothstep(.58, .66, d) * (1. - smoothstep(.74, .8, d)), ni = smoothstep(.72, .8, d) * (1. - smoothstep(.95, 1., d)) + (d < .06 ? 1. - smoothstep(0., .06, d) : 0.);
        float on = (ni + am * .3) * 1.35, cell = hsh(floor(vUv * vec2(160., 220.))); float lightsOn = smoothstep(cell - .04, cell + .04, on); // districts come on block by block
        vec3 tn = mix(vec3(1.), vec3(1.15, .82, .58), am);
        vec3 c = texture2D(map, vUv).rgb * tn * (1. - ni * .82) + texture2D(lit, vUv).rgb * lightsOn * 3.2;
        vec3 hz = mix(vec3(.72, .77, .78), vec3(.85, .66, .47), am) * (1. - ni * .85);
        float f = 1. - exp(-vD / hazeD); c = mix(c, hz, f * .78);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  // the whole drum: drawn first, behind everything, so its distance never fights the near ground
  MER.drum = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L, 160, 1, true, Math.PI, Math.PI * 2), drumMat(MER.U, { depthTest: false, depthWrite: false }));
  MER.drum.rotation.x = Math.PI / 2; MER.drum.position.set(0, R - .6, ZC); MER.drum.renderOrder = -20; MER.W.add(MER.drum);
  // the caps: the forward one behind the start, terraced, the Berth Hall lit near the axis; the aft one lost in haze
  const capLit = fwd => { const c = document.createElement('canvas'); c.width = c.height = 512; const q = c.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 512, 512); // night on the cap: windows only
    for (let i = 0; i < 1600; i++) { const a = rr() * 6.28, r = R_(20, 250); q.fillStyle = `rgba(255,${R_(190, 230) | 0},${R_(120, 170) | 0},${R_(.3, .9)})`; q.fillRect(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 1.5, 1.5); }
    if (fwd) { q.fillStyle = '#ffe0a0'; q.beginPath(); q.arc(256, 256, 16, 0, 7); q.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const capTex = fwd => { const c = document.createElement('canvas'); c.width = c.height = 1024; const q = c.getContext('2d'); q.fillStyle = fwd ? '#5a5e62' : '#4a4e52'; q.fillRect(0, 0, 1024, 1024);
    for (let r = 500; r > 30; r -= R_(14, 40)) { q.strokeStyle = `rgba(${rr() < .5 ? '0,0,0' : '255,250,240'},${R_(.08, .2)})`; q.lineWidth = R_(2, 8); q.beginPath(); q.arc(512, 512, r, 0, 7); q.stroke(); }
    for (let i = 0; i < 900; i++) { const a = rr() * 6.28, r = R_(40, 500); q.fillStyle = `rgba(255,${R_(190, 230) | 0},${R_(120, 170) | 0},${R_(.3, .9)})`; q.fillRect(512 + Math.cos(a) * r, 512 + Math.sin(a) * r, 2, 2); }
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; q.fillStyle = '#2a2e32'; q.save(); q.translate(512, 512); q.rotate(a); q.fillRect(-8, 0, 16, 500); q.restore(); }
    if (fwd) { q.fillStyle = '#d8c8a0'; q.beginPath(); q.arc(512, 512, 26, 0, 7); q.fill(); q.strokeStyle = '#ffe0a0'; q.lineWidth = 6; q.beginPath(); q.arc(512, 512, 40, 0, 7); q.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  MER.caps = [];
  for (const [z, fwd] of [[MER.Z0, true], [MER.Z1, false]]) { const U = { ...MER.U, map: { value: capTex(fwd) }, lit: { value: capLit(fwd) }, sOff: { value: fwd ? 0 : 1 }, sScale: { value: 0 } };
    const cap = new THREE.Mesh(new THREE.CircleGeometry(R, 96), drumMat(U, { depthTest: false, depthWrite: false, side: THREE.DoubleSide })); cap.position.set(0, R, z); cap.renderOrder = -19; MER.W.add(cap); MER.caps.push(U); }
  // the near Floor: a finer patch under the promenade, where buildings stand on the curve
  const NT = 2048, near = document.createElement('canvas'); near.width = near.height = NT; const q = near.getContext('2d'), TH0 = .42, NZ0 = 700, NZ1 = -2600;
  q.fillStyle = '#4c5144'; q.fillRect(0, 0, NT, NT);
  for (let i = 0; i < 420; i++) { q.fillStyle = ['#3e5a30', '#5c5850', '#45483e', '#566a3a'][(rr() * 4) | 0]; q.fillRect(R_(0, NT), R_(0, NT), R_(10, 60), R_(10, 60)); }
  for (let i = 0; i < 1400; i++) { q.fillStyle = 'rgba(20,20,18,.55)'; q.fillRect(R_(0, NT), R_(0, NT), R_(4, 12), R_(4, 14)); } // footprints and yards
  q.strokeStyle = '#2c2c2a'; q.lineWidth = 6; for (let k = 0; k < 30; k++) { const x = R_(0, NT); q.beginPath(); q.moveTo(x, 0); q.lineTo(x, NT); q.stroke(); } for (let k = 0; k < 40; k++) { const y = R_(0, NT); q.beginPath(); q.moveTo(0, y); q.lineTo(NT, y); q.stroke(); }
  for (let i = 0; i < 6; i++) { const x = R_(0, NT), y = R_(0, NT); q.fillStyle = '#2e5c66'; q.beginPath(); q.ellipse(x, y, R_(30, 70), R_(50, 120), 0, 0, 7); q.fill(); }
  const nearT = new THREE.CanvasTexture(near); nearT.colorSpace = THREE.SRGBColorSpace; nearT.anisotropy = 8;
  const NU = { ...MER.U, map: { value: nearT }, lit: { value: MER.U.lit.value }, sOff: { value: (MER.Z0 - NZ0) / L }, sScale: { value: (NZ0 - NZ1) / L } };
  const ng = new THREE.CylinderGeometry(R, R, NZ0 - NZ1, 96, 1, true, -TH0, TH0 * 2);
  MER.near = new THREE.Mesh(ng, drumMat(NU)); MER.near.rotation.x = Math.PI / 2; MER.near.position.set(0, R - .3, (NZ0 + NZ1) / 2); MER.near.renderOrder = -2; MER.W.add(MER.near); MER.NU = NU;
  // ---- buildings standing on the curve, near enough to have shape
  const onFloor = (x, z) => { const th = x / R; return [R * Math.sin(th), R - R * Math.cos(th), z, th]; };
  const fms = [1, 2, 3].map(i => facadeTex(i * 131 + 7, .22)), cnt = COARSE ? 2400 : 5200, per = Math.ceil(cnt / 3); MER.facades = [...fms];
  // buildings on the curve, laid out on streets: blocks of four between 12 m streets, so you can look down a street and see it climb
  const bgeo = new THREE.BoxGeometry(1, 1, 1); MER.inst = fms.map(m => { const im = new THREE.InstancedMesh(bgeo, m, per); im.count = 0; im.castShadow = im.receiveShadow = true; MER.W.add(im); return im; });
  const keepOut = (x, z) => (Math.abs(x) < 34 && z > -520) || (x > 0 && x < 440 && z > -345 && z < -160) || (x < -30 && x > -60 && z > -190 && z < -110) || (x > 34 && x < 54);
  const roofs = [], lampsAt = [];
  { const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), lim = COARSE ? 480 : 600;
    for (let gx = -lim; gx <= lim; gx += 44) for (let gz = NZ1 + 60; gz <= NZ0 - 60; gz += 58) {
      lampsAt.push([gx + 22, gz + 29]);
      for (const [ox, oz] of [[-8.5, -12], [8.5, -12], [-8.5, 12], [8.5, 12]]) { const x = gx + ox + R_(-1.5, 1.5), z = gz + oz + R_(-1.5, 1.5); if (keepOut(x, z) || rr() < .1) continue;
        const im = MER.inst[(rr() * 3) | 0]; if (im.count >= per) continue; const [px, py, pz, th] = onFloor(x, z), w = R_(12, 15.5), d = R_(16, 21), h = R_(8, 30) * (Math.abs(x) < 150 ? .75 : 1);
        v.set(px - Math.sin(th) * h / 2, py + Math.cos(th) * h / 2, pz); q4.setFromEuler(e.set(0, 0, th)); m4.compose(v, q4, sc.set(w, h, d)); im.setMatrixAt(im.count++, m4);
        if (rr() < .4) roofs.push([x, z, h, rr() < .5]); } } }
  // rooftops: water tanks on legs, and roof gardens
  { const tg = new THREE.CylinderGeometry(1.6, 1.6, 3, 12), gg = new THREE.BoxGeometry(1, .4, 1), tanks = roofs.filter(r => r[3]), gardens = roofs.filter(r => !r[3]);
    const ti = new THREE.InstancedMesh(tg, mat(TEX.hull, 0x8a7a68, .7, .4), tanks.length), gi = new THREE.InstancedMesh(gg, new THREE.MeshStandardMaterial({ color: 0x4f6a3a, roughness: 1 }), gardens.length), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    tanks.forEach(([x, z, h], k) => { const [px, py, pz, th] = onFloor(x + 2, z - 3), up = h + 2.2; m4.compose(v.set(px - Math.sin(th) * up, py + Math.cos(th) * up, pz), q4.setFromEuler(e.set(0, 0, th)), sc.set(1, 1, 1)); ti.setMatrixAt(k, m4); });
    gardens.forEach(([x, z, h], k) => { const [px, py, pz, th] = onFloor(x, z), up = h + .2; m4.compose(v.set(px - Math.sin(th) * up, py + Math.cos(th) * up, pz), q4.setFromEuler(e.set(0, 0, th)), sc.set(9, 1, 12)); gi.setMatrixAt(k, m4); });
    MER.W.add(ti, gi); }
  // street lamps at the crossings: nothing by day, a grid of light climbing the curve at night
  { const pts = []; for (const [x, z] of lampsAt) { if (keepOut(x, z)) continue; const [px, py, pz, th] = onFloor(x, z); pts.push(px - Math.sin(th) * 6, py + Math.cos(th) * 6, pz); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    MER.streetLamps = new THREE.Points(g, new THREE.PointsMaterial({ map: PUFF_TEX, color: new THREE.Color(2.4, 1.8, 1.1), size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); MER.W.add(MER.streetLamps); }
  // an elevated tram line beside the promenade, over the rooftops, and trams on it
  { const TX = 44, TY = 17, z0 = NZ0 - 80, z1 = NZ1 + 80, segs = [];
    for (let z = z0; z > z1; z -= 32) { segs.push(bakeGeo(new THREE.BoxGeometry(1.6, TY, 1.6), TX, TY / 2, z)); segs.push(bakeGeo(new THREE.BoxGeometry(5, 1.2, 1.6), TX, TY - .6, z)); }
    segs.push(bakeGeo(new THREE.BoxGeometry(6, .7, z0 - z1), TX, TY, (z0 + z1) / 2)); for (const ox of [-1.4, 1.4]) segs.push(bakeGeo(new THREE.BoxGeometry(.25, .25, z0 - z1), TX + ox, TY + .5, (z0 + z1) / 2));
    MER.W.add(new THREE.Mesh(mergeGeos(segs), mat(null, 0x4a4e52, .6, .6)));
    const carM = mat(TEX.hull, 0xb8c0c4, .45, .55), winM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.4, 1) });
    MER.trams = []; for (const [dir, ph] of [[1, 0], [-1, .5]]) { const g = new THREE.Group(); for (let c = 0; c < 3; c++) { box(3, 3.2, 14, carM, 0, 0, c * 14.6, g, 'fit'); box(3.06, .9, 12.6, winM, 0, .5, c * 14.6, g); } g.position.set(TX + dir * 1.4, TY + 2.2, 0); MER.W.add(g); MER.trams.push({ g, dir, ph, z0, z1 }); }
    // and far trams, running the length of the drum on the curve
    for (let k = 0; k < 10; k++) { const th = (k / 10) * Math.PI * 2 + .2, g = new THREE.Group(); for (let c = 0; c < 3; c++) box(4, 4, 18, carM, 0, 0, c * 19, g, 'fit'); box(4.1, 1.4, 54, winM, 0, .4, 19, g); g.rotation.z = th; MER.W.add(g); MER.trams.push({ g, far: true, th, dir: k % 2 ? 1 : -1, ph: k * .13, z0: MER.Z0 - 300, z1: MER.Z1 + 300 }); } }
  // a footbridge arching over Number Six reservoir, following the curve, lamps along it
  { const segs = [], bulbs = []; for (let x = 24; x < 420; x += 8) { const [px, py, pz, th] = onFloor(x, -250), up = 6 + Math.sin((x - 24) / 396 * Math.PI) * 4;
      segs.push(bakeGeo(new THREE.BoxGeometry(8.6, .35, 3.2), px - Math.sin(th) * up, py + Math.cos(th) * up, pz, 0, 0, th));
      for (const oz of [-1.5, 1.5]) segs.push(bakeGeo(new THREE.BoxGeometry(8.6, .12, .12), px - Math.sin(th) * (up + 1.1), py + Math.cos(th) * (up + 1.1), pz + oz, 0, 0, th));
      if ((x - 24) % 40 === 0) { segs.push(bakeGeo(new THREE.BoxGeometry(1.2, up, 1.2), px - Math.sin(th) * up / 2, py + Math.cos(th) * up / 2, pz, 0, 0, th)); bulbs.push(px - Math.sin(th) * (up + 2.2), py + Math.cos(th) * (up + 2.2), pz); } }
    MER.W.add(new THREE.Mesh(mergeGeos(segs), mat(null, 0x8a8478, .7, .3)));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(bulbs, 3));
    MER.bridgeLamps = new THREE.Points(g, new THREE.PointsMaterial({ map: PUFF_TEX, color: new THREE.Color(2.6, 2, 1.2), size: 6, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); MER.W.add(MER.bridgeLamps); }
  // trees in the parks and along the near streets
  { const tg = lumpGeo(2, .25, 3), im = new THREE.InstancedMesh(tg, new THREE.MeshStandardMaterial({ color: 0x4a6a34, roughness: .9 }), COARSE ? 300 : 700), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(); let k = 0;
    while (k < im.count) { const x = R_(-1100, 1100), z = R_(NZ1 + 40, NZ0 - 40); if (Math.abs(x) < 26 && z > -520) continue; if (x > 0 && x < 440 && z > -345 && z < -160) continue; if (x > 34 && x < 54) continue; const [px, py, pz, th] = onFloor(x, z), s = R_(2.5, 6);
      v.set(px + Math.sin(-th) * s, py + Math.cos(th) * s, pz); m4.compose(v, q4.setFromEuler(e.set(0, rr() * 6, th)), sc.set(s, s * 1.2, s)); im.setMatrixAt(k++, m4); } im.castShadow = true; MER.W.add(im); }
  // ---- the axis: the Spine as an open truss, the lightline glowing down its middle
  const lineShader = (k, add) => new THREE.ShaderMaterial({ uniforms: { dayT: MER.U.dayT, lag: MER.U.lag, k: { value: k } }, fog: false, transparent: add, depthWrite: !add, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, side: add ? THREE.DoubleSide : THREE.FrontSide,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float dayT, lag, k; varying vec2 vUv;
      void main(){ float d = fract(dayT - (1. - vUv.y) * lag); float am = smoothstep(.58, .66, d) * (1. - smoothstep(.74, .8, d)), ni = smoothstep(.72, .8, d) * (1. - smoothstep(.95, 1., d)) + (d < .06 ? 1. - smoothstep(0., .06, d) : 0.);
        vec3 c = mix(vec3(1., .97, .9), vec3(1., .62, .26), am) * 3. * (1. - ni * .8) * k; gl_FragColor = vec4(c, ${add ? '.25' : '1.'});
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  MER.lineMat = lineShader(1, false);
  const line = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, L, 16, 1, true), MER.lineMat); line.rotation.x = Math.PI / 2; line.position.set(0, R, ZC); MER.W.add(line);
  MER.glowMat = lineShader(.3, true);
  const glow = new THREE.Mesh(new THREE.CylinderGeometry(40, 40, L, 16, 1, true), MER.glowMat); glow.rotation.x = Math.PI / 2; glow.position.copy(line.position); MER.W.add(glow);
  const spineM = new THREE.MeshStandardMaterial({ color: 0x3a3e44, roughness: .8, metalness: .5, fog: false }), sp = [];
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .4; sp.push(bakeGeo(new THREE.CylinderGeometry(4, 4, L, 6), Math.cos(a) * 55, R + Math.sin(a) * 55, ZC, Math.PI / 2)); }
  for (let z = MER.Z1 + 500; z < MER.Z0; z += 900) sp.push(bakeGeo(new THREE.TorusGeometry(58, 5, 6, 24), 0, R, z));
  MER.W.add(new THREE.Mesh(mergeGeos(sp), spineM));
  // ---- the forward cap, grand: terraces stepping down the cap wall like an amphitheatre, gardens on the shelves and windows
  // in the risers; the old Patience's bridge set into the cap near the axis, its window band the Berth Hall's; a grand stair up
  { const Z0 = MER.Z0, tiers = [[2700, 300], [2420, 250], [2150, 205], [1880, 165], [1620, 130], [1380, 100], [1160, 75]];
    const garden = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const q = c.getContext('2d'), e = document.createElement('canvas'); e.width = 1024; e.height = 128; const qe = e.getContext('2d'); qe.fillStyle = '#000'; qe.fillRect(0, 0, 1024, 128);
      q.fillStyle = '#4c6a3a'; q.fillRect(0, 0, 1024, 128); for (let i = 0; i < 500; i++) { q.fillStyle = ['#3a5a2c', '#6a8a4a', '#8a8070', '#c8c0a8'][(rr() * 4) | 0]; q.fillRect(R_(0, 1024), R_(0, 128), R_(4, 30), R_(3, 18)); }
      for (let i = 0; i < 700; i++) { const x = R_(0, 1024), y = R_(0, 128); qe.fillStyle = `rgba(255,${R_(200, 235) | 0},${R_(140, 180) | 0},${R_(.4, 1)})`; qe.fillRect(x, y, 2, 2); }
      const t = new THREE.CanvasTexture(c), te = new THREE.CanvasTexture(e); t.colorSpace = te.colorSpace = THREE.SRGBColorSpace; t.wrapS = te.wrapS = THREE.RepeatWrapping; t.repeat.set(24, 1); te.repeat.set(24, 1); return new THREE.MeshStandardMaterial({ map: t, emissiveMap: te, emissive: 0xffffff, emissiveIntensity: .2, roughness: .95, side: THREE.BackSide }); })();
    const riserM = facadeTex(991, .3); riserM.side = THREE.DoubleSide; riserM.map.repeat.set(60, 2); riserM.emissiveMap.repeat.set(60, 2); MER.facades.push(garden, riserM);
    let rOut = R; for (const [rIn, depth] of tiers) {
      const shelf = new THREE.Mesh(new THREE.CylinderGeometry(rIn, rIn, depth, 160, 1, true), garden); shelf.rotation.x = Math.PI / 2; shelf.position.set(0, R, Z0 - depth / 2); MER.W.add(shelf);
      const riser = new THREE.Mesh(new THREE.RingGeometry(rIn, rOut, 160, 1), riserM); riser.position.set(0, R, Z0 - depth); riser.rotation.y = Math.PI; MER.W.add(riser);
      // the stair: a flight up this riser, from the shelf below to the shelf above, lamps both sides
      const yA = R - rOut, yB = R - rIn, run = 90, zA = Z0 - depth - run, zB = Z0 - depth; const len = Math.hypot(yB - yA, run), fl = new THREE.Mesh(new THREE.BoxGeometry(34, 3, len), mat(TEX.cobble, 0xd8d0c0, .9, .05));
      fl.position.set(0, (yA + yB) / 2, (zA + zB) / 2); fl.rotation.x = -Math.atan2(yB - yA, run); MER.W.add(fl);
      for (let k = 0; k <= 8; k++) for (const sx of [-18, 18]) MER.capLampPts.push(sx, lerp(yA, yB, k / 8) + 3, lerp(zA, zB, k / 8));
      rOut = rIn; }
    // the old bridge of the Patience, set into the cap above the axis; its window band is the Berth Hall's
    const br = new THREE.Group(); br.position.set(0, R + 650, Z0 - 60); MER.W.add(br);
    br.add(new THREE.Mesh(boxGeo(420, 150, 140, 40, 20), mat(TEX.hull, 0xb8b0a0, .6, .5)));
    const band = new THREE.Mesh(new THREE.BoxGeometry(380, 26, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.9, 1.3) })); band.position.set(0, 18, -71); br.add(band);
    for (const sx of [-180, 180]) { const strut = new THREE.Mesh(new THREE.BoxGeometry(24, 520, 24), mat(null, 0x6a6e72, .6, .5)); strut.position.set(sx, -300, 0); br.add(strut); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(MER.capLampPts, 3));
    MER.capLamps = new THREE.Points(g, new THREE.PointsMaterial({ map: PUFF_TEX, color: new THREE.Color(2.6, 2.1, 1.3), size: 3, sizeAttenuation: false, transparent: true, opacity: .2, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); MER.W.add(MER.capLamps); }
  // ---- clouds: the drum makes its own weather a kilometre up, between you and the far side
  MER.cloudM = [0, 1, 2, 3].map(() => new THREE.SpriteMaterial({ map: PUFF_TEX, color: 0xffffff, transparent: true, opacity: .45, depthWrite: false, fog: true }));
  for (let i = 0; i < (COARSE ? 40 : 70); i++) { const th = R_(0, 6.28), r = R - R_(650, 1500), z = R_(MER.Z1 + 1200, MER.Z0 - 400), cl = new THREE.Group(); cl.position.set(Math.sin(th) * r, R - Math.cos(th) * r, z);
    for (let k = 0; k < 4; k++) { const sp = new THREE.Sprite(MER.cloudM[(rr() * 4) | 0]); sp.scale.set(R_(180, 420), R_(90, 180), 1); sp.position.set(R_(-160, 160), R_(-40, 40), R_(-200, 200)); cl.add(sp); } MER.W.add(cl); }
  // ---- the Spine's work lights: a line of points down the axis that only shows at night
  { const pts = []; for (let z = MER.Z1 + 300; z < MER.Z0 - 200; z += 110) for (let k = 0; k < 3; k++) { const a = k * 2.1 + z * .001; pts.push(Math.cos(a) * 62, R + Math.sin(a) * 62, z); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    MER.work = new THREE.Points(g, new THREE.PointsMaterial({ map: PUFF_TEX, color: new THREE.Color(2.2, 1.7, 1.1), size: 2.4, sizeAttenuation: false, transparent: true, opacity: .2, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); MER.W.add(MER.work); }
  // ---- twelve spokes, Spine to Floor, a lift car riding each
  MER.cars = []; const spk = [], carM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2, 1.4), fog: false });
  for (const z of [-490, -6800, -13100]) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, dx = Math.sin(a), dy = -Math.cos(a); // a=0: straight down to the street end
    spk.push(bakeGeo(new THREE.CylinderGeometry(14, 22, R - 60, 12, 1), dx * (R + 60) / 2, R + dy * (R + 60) / 2, z, 0, 0, a));
    spk.push(bakeGeo(new THREE.CylinderGeometry(26, 36, 18, 20), dx * (R - 9), R + dy * (R - 9), z, 0, 0, a)); // the foot: a lift station
    for (let c = 0; c < 2; c++) { const car = new THREE.Mesh(new THREE.BoxGeometry(10, 14, 10), carM); MER.W.add(car); MER.cars.push({ car, z, a, ph: c * .5 + k * .13 }); } }
  MER.W.add(new THREE.Mesh(mergeGeos(spk), new THREE.MeshStandardMaterial({ color: 0x6a6e72, roughness: .7, metalness: .4 })));
  if (SP) MER.W.position.set(-80, 9 - R, 900); // the axis runs 80 m off the Spine module's window
  if (MF) {
  // ---- the promenade: a street of three-storey blocks with gaps, so the Floor shows rising past the rooftops
  const fm = [4, 5, 6, 7].map(i => facadeTex(i * 53 + 1, .18)); MER.facades.push(...fm); MER.fronts = [];
  for (const s of [-1, 1]) for (let z = 20; z > -440; ) { const w = wr(8, 13), d = wr(9, 16); if (s < 0 && z < -124 && z > -178) { z -= 3; continue; } // the Gardens open off the street here
    if (s > 0 && z < -170 && z > -335) { z -= 3; continue; } // and the reservoir opens on the other side
    if (WRNG() < .3) { z -= wr(10, 20); continue; } // a cross street
    block(s * (14 + d / 2), z - w / 2, d, w, wr(6.5, 11), fm[(WRNG() * 4) | 0]); MER.fronts.push([s, z - w / 2, w]); z -= w + (WRNG() < .35 ? wr(3, 7) : .4); }
  // awnings, lamp posts, benches, planters with trees, laundry across the street
  MER.lamps = []; const lampM = new THREE.MeshBasicMaterial({ color: 0x302820 });
  for (let z = 10; z > -440; z -= 14) for (const s of [-1, 1]) { const x = s * 12.6; box(.14, 4.2, .14, M.beam, x, 2.1, z, level); box(.8, .08, .1, M.beam, x - s * .35, 4.15, z, level);
    const l = new THREE.Mesh(new THREE.SphereGeometry(.18, 10, 8), lampM.clone()); l.position.set(x - s * .7, 4, z); level.add(l); MER.lamps.push(l); }
  for (let z = 3; z > -440; z -= 21) for (const s of [-1, 1]) { if (s > 0 && z < -165 && z > -340) continue; const x = s * 11; box(1.4, .5, 1.4, LEDGE, x, .25, z, level); const t = new THREE.Mesh(lumpGeo(2, .2, z), new THREE.MeshStandardMaterial({ color: 0x4f7038, roughness: .9 })); t.position.set(x, 1.6, z); t.scale.setScalar(1.1); level.add(t); box(.12, 1.2, .12, M.beam, x, .8, z, level); blockers.push({ x0: x - .7, x1: x + .7, z0: z - .7, z1: z + .7, y1: .5 }); }
  MER.lanterns = []; for (let z = -10; z > -430; z -= wr(18, 30)) { const ln = bunting(-13.5, z, 13.5, z - wr(-2, 2), wr(7, 10), [0xe8e0d0, 0x6a8aa8, 0xc8b090, 0x9a5a4a, 0xd8d4c8], true); if (ln) { ln.material = ln.material.clone(); MER.lanterns.push(ln); } }
  // ---- street level, lived in: shopfronts and painted boards, awnings, doorways, benches, kiosks, cracked paving,
  // puddles from the morning rain cycle, laundry strung across between the blocks. Merged by material: a handful of draws.
  { const G_ = { shop: [], sign: [], dark: [], step: [], line: [], crack: [], puddle: [], aw: [[], [], [], [], []], cloth: [[], [], [], []] };
    const face = s => s > 0 ? -Math.PI / 2 : Math.PI / 2;
    const names = ['TEA · NOODLES', 'RIGGER SUPPLY', 'FILTERS & MASKS', 'COLDWATER BATHS', 'LANTERN OIL', 'SECOND-HAND SUITS', 'ROLL STATIONERS', 'SPIN BAKERY', 'GLASS & PLATE', 'DISTRICT CLINIC', 'CORDON · ENLIST', 'KITES & STRING', 'FAN REPAIRS', 'SOUP', 'BARBER', 'HARBOR MAPS'];
    const signTexA = canvasTex(1024, 256, (g, w, h) => { const bg = ['#2a3a44', '#5a2a22', '#2e4a34', '#4a3a1e', '#3a2a44', '#1e2a3a'], fg = ['#e8d9b0', '#f0e6d0', '#ffd88a'];
      names.forEach((n, i) => { const x = (i % 4) * 256, y = ((i / 4) | 0) * 64; g.fillStyle = bg[i % bg.length]; g.fillRect(x + 2, y + 2, 252, 60); g.strokeStyle = 'rgba(255,240,200,.35)'; g.lineWidth = 3; g.strokeRect(x + 7, y + 7, 242, 50);
        g.fillStyle = fg[i % 3]; g.font = `bold ${n.length > 14 ? 22 : 28}px monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, x + 128, y + 33);
        g.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < 40; k++) g.fillRect(x + Math.random() * 250, y + Math.random() * 60, 2, 1); }); }, false);
    const plane = (w, h, x, y, z, ry, u0 = 0, u1 = 1, v0 = 0, v1 = 1) => { const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0)); return bakeGeo(g, x, y, z, 0, ry); };
    for (const [s, zc, w] of MER.fronts) { const x = s * 13.96, ry = face(s);
      G_.shop.push(plane(w - .5, 3.7, x, 1.85, zc, ry, 0, w / 7.2, .1, .92));
      const k = (WRNG() * names.length) | 0, sw = Math.min(w * .7, 6.5); G_.sign.push(plane(sw, sw / 4, x + s * -.03, 4.25, zc, ry, (k % 4) / 4, (k % 4 + 1) / 4, 1 - (((k / 4) | 0) + 1) / 4, 1 - ((k / 4) | 0) / 4));
      const dz = zc + (WRNG() < .5 ? -1 : 1) * (w / 2 - 1.3); G_.dark.push(bakeGeo(new THREE.BoxGeometry(.3, 2.5, 1.3), x - s * .05, 1.25, dz)); G_.step.push(bakeGeo(new THREE.BoxGeometry(.8, .16, 1.8), x - s * .4, .08, dz));
      if (WRNG() < .62) { const aw = G_.aw[(WRNG() * 5) | 0], d = 1.9; aw.push(bakeGeo(new THREE.BoxGeometry(d, .06, w - 1.2), x - s * d / 2 * .94, 3.55, zc, 0, 0, s * .32));
        for (let i = 0; i < Math.floor((w - 1.2) / .7); i++) aw.push(bakeGeo(new THREE.BoxGeometry(.04, .28, .34), x - s * (d - .02) * .94, 3.12, zc - (w - 1.2) / 2 + .35 + i * .7)); } } // a scalloped valance
    // benches between the planters, facing the street; kiosks out on the paving
    for (let z = -7; z > -436; z -= 21) for (const s of [-1, 1]) { if (s < 0 && z < -124 && z > -178 || s > 0 && z < -165 && z > -340 || WRNG() < .3) continue; const x = s * 10.2, r = face(s) + Math.PI;
      G_.step.push(bakeGeo(new THREE.BoxGeometry(1.9, .1, .5), x, .45, z, 0, r + Math.PI / 2)); G_.step.push(bakeGeo(new THREE.BoxGeometry(1.9, .5, .08), x + s * .24, .75, z, 0, r + Math.PI / 2));
      for (const o of [-.8, .8]) G_.dark.push(bakeGeo(new THREE.BoxGeometry(.08, .45, .45), x, .22, z + o)); blockers.push({ x0: x - .3, x1: x + .3, z0: z - 1, z1: z + 1, y1: .5 }); }
    for (const [x, z] of [[-7, -34], [6.5, -96], [-6.8, -228], [7, -300], [-6.5, -362]]) { const c = (WRNG() * 5) | 0;
      G_.step.push(bakeGeo(new THREE.BoxGeometry(1.7, 1.05, 1.3), x, .52, z)); G_.aw[c].push(bakeGeo(new THREE.BoxGeometry(2.3, .1, 1.9), x, 2.45, z, 0, 0, .08));
      for (const [ox, oz] of [[-.8, -.6], [.8, -.6], [-.8, .6], [.8, .6]]) G_.dark.push(bakeGeo(new THREE.BoxGeometry(.06, 1.45, .06), x + ox, 1.75, z + oz));
      const k = (WRNG() * names.length) | 0; for (const ry of [0, Math.PI]) G_.sign.push(plane(1.5, .38, x, 2.18, z + (ry ? -.97 : .97), ry, (k % 4) / 4, (k % 4 + 1) / 4, 1 - (((k / 4) | 0) + 1) / 4, 1 - ((k / 4) | 0) / 4));
      blockers.push({ x0: x - .9, x1: x + .9, z0: z - .7, z1: z + .7 }); }
    // cracks, stains and patching in the paving; puddles that hold the drum overhead
    const crackTex = canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h);
      for (let q = 0; q < 4; q++) { const cx = (q % 2) * 256 + 128, cy = ((q / 2) | 0) * 256 + 128;
        if (q === 3) { const gr = g.createRadialGradient(cx, cy, 10, cx, cy, 120); gr.addColorStop(0, 'rgba(20,16,12,.45)'); gr.addColorStop(1, 'rgba(20,16,12,0)'); g.fillStyle = gr; g.fillRect(cx - 128, cy - 128, 256, 256); continue; }
        if (q === 2) { g.fillStyle = 'rgba(70,66,60,.75)'; g.fillRect(cx - 70, cy - 50, 140, 100); g.strokeStyle = 'rgba(20,18,16,.6)'; g.lineWidth = 3; g.strokeRect(cx - 70, cy - 50, 140, 100); continue; } // a patch
        g.strokeStyle = 'rgba(18,14,12,.8)'; for (let b = 0; b < 3; b++) { let x = cx, y = cy; g.lineWidth = 2.5 - b * .6; g.beginPath(); g.moveTo(x, y); const a = Math.random() * 6.3; for (let i = 0; i < 9; i++) { x += Math.cos(a + (Math.random() - .5) * 1.4) * 13; y += Math.sin(a + (Math.random() - .5) * 1.4) * 13; g.lineTo(x, y); } g.stroke(); } } }, false);
    for (let i = 0; i < (COARSE ? 40 : 80); i++) { const x = wr(-9.5, 9.5), z = wr(-436, 12), q = (WRNG() * 4) | 0, sz = wr(1.2, 2.6);
      G_.crack.push(bakeGeo((() => { const g = new THREE.PlaneGeometry(sz, sz), uv = g.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, ((q % 2) + uv.getX(j)) / 2, ((q < 2 ? 1 : 0) + uv.getY(j)) / 2); return g; })(), x, .012 + i * 1e-5, z, -Math.PI / 2, 0, 0)); }
    for (let i = 0; i < 14; i++) { const g = new THREE.CircleGeometry(1, 20), P = g.attributes.position; for (let j = 1; j < P.count; j++) { const a = Math.atan2(P.getY(j), P.getX(j)), r = 1 + .25 * Math.sin(a * 3 + i) + .12 * Math.sin(a * 7 + i * 2); P.setXY(j, P.getX(j) * r, P.getY(j) * r); }
      G_.puddle.push(bakeGeo(g, wr(-8, 8), .016, wr(-430, 8), -Math.PI / 2, 0, 0, wr(.7, 1.8), wr(.5, 1.1), 1)); }
    // laundry: lines across the street from window to window, shirts and sheets pegged along them, sagging
    for (let z = -16; z > -430; z -= wr(26, 44)) { if (z < -124 && z > -340) continue; const y = wr(5.4, 6.2);
      const n = 22, pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([lerp(-13.9, 13.9, t), y - Math.sin(t * Math.PI) * 1.1, z + Math.sin(t * Math.PI) * .2]); }
      for (let i = 0; i < n; i++) { const [x0, y0, z0] = pts[i], [x1, y1] = pts[i + 1]; G_.line.push(bakeGeo(new THREE.BoxGeometry(Math.hypot(x1 - x0, y1 - y0), .025, .025), (x0 + x1) / 2, (y0 + y1) / 2, z0, 0, 0, Math.atan2(y1 - y0, x1 - x0))); }
      for (let i = 2; i < n - 1; i++) if (WRNG() < .6) { const [x, yy, zz] = pts[i], wdt = wr(.45, 1.1), ht = wr(.55, 1.2); G_.cloth[(WRNG() * 4) | 0].push(bakeGeo(new THREE.PlaneGeometry(wdt, ht), x, yy - ht / 2, zz, wr(-.12, .12), 0, wr(-.05, .05))); } }
    const withUV = list => { const uvs = list.map(g => g.attributes.uv.array.slice()), m = mergeGeos(list), a = new Float32Array(uvs.reduce((s, u) => s + u.length, 0)); let o = 0; for (const u of uvs) { a.set(u, o); o += u.length; } m.setAttribute('uv', new THREE.BufferAttribute(a, 2)); return m; };
    const add = (geos, m, uv) => { if (!geos.length) return null; const mesh = new THREE.Mesh(uv ? withUV(geos) : mergeGeos(geos), m); level.add(mesh); return mesh; };
    const shopM = mat(TEX.shop, 0xffffff, .85, .1); shopM.emissive = new THREE.Color(0xffb060); shopM.emissiveMap = TEX.shop; shopM.emissiveIntensity = .05; MER.facades.push(shopM);
    add(G_.shop, shopM, true); const signM = new THREE.MeshStandardMaterial({ map: signTexA, roughness: .7, emissive: 0xffffff, emissiveMap: signTexA, emissiveIntensity: .1 }); add(G_.sign, signM, true); MER.facades.push(signM);
    add(G_.dark, new THREE.MeshStandardMaterial({ color: 0x15130f, roughness: .9 })); add(G_.step, LEDGE); add(G_.line, M.beam);
    const awC = [0x9a3b2a, 0x2f6a7a, 0xb08a2a, 0x5a3a6a, 0x3a7a4a]; G_.aw.forEach((l, i) => add(l, new THREE.MeshStandardMaterial({ color: awC[i], roughness: .9 })));
    const clC = [0xe8e2d4, 0x7a9ab8, 0xc87a5a, 0xd8c890]; G_.cloth.forEach((l, i) => add(l, new THREE.MeshStandardMaterial({ color: clC[i], roughness: 1, side: THREE.DoubleSide })));
    add(G_.crack, new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, color: 0xb0a898 }), true);
    add(G_.puddle, new THREE.MeshStandardMaterial({ color: 0x2a2c2e, roughness: .04, metalness: .85, envMap: ENV.rt.texture, envMapIntensity: 1.1, transparent: true, opacity: .82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
  }
  // ---- Number Six reservoir, right off the promenade: still water, the Floor rising past it and reflected in it
  { const R = MER.R, t0 = 26 / R, t1 = 420 / R, wz0 = -175, wz1 = -330;
    const wg = new THREE.CylinderGeometry(R - .05, R - .05, wz0 - wz1, 96, 1, true, t0, t1 - t0); const water = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ color: 0x1a4550, roughness: .1, metalness: .45, envMap: ENV.rt.texture, envMapIntensity: .55, side: THREE.BackSide }));
    water.rotation.x = Math.PI / 2; water.position.set(0, R - .3, (wz0 + wz1) / 2); water.renderOrder = -1; MER.W.add(water);
    box(.1, .08, wz0 - wz1, M.beam, 14.1, 1.05, (wz0 + wz1) / 2, level); for (let z = wz1; z <= wz0; z += 6) box(.12, 1.05, .12, M.beam, 14.1, .52, z, level);
    box(12, .3, wz0 - wz1, mat(TEX.cobble, 0xc8c0b0, .9, .05), 20, -.12, (wz0 + wz1) / 2, level, 3); // the stone lip the water laps against
    MER.res = { z0: wz1, z1: wz0 }; }
  // ---- the Floor Gardens: grass, a path, and her statue, bronze, the chin wrong
  { const gx = -24, gz = -150; box(26, .2, 36, M.cobble, -27, -.1, -150, level, 3); const grass = new THREE.Mesh(new THREE.CircleGeometry(15, 40), new THREE.MeshStandardMaterial({ color: 0x5a7a3e, roughness: 1 })); grass.rotation.x = -Math.PI / 2; grass.position.set(gx, .01, gz); level.add(grass);
    box(2.2, 1.6, 2.2, mat(TEX.wall, 0x9a948a, .7, .2), gx, .8, gz, level); blockers.push({ x0: gx - 1.2, x1: gx + 1.2, z0: gz - 1.2, z1: gz + 1.2 });
    const plq = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .5), new THREE.MeshBasicMaterial({ map: signTex('COMMANDER TENDER · THE BEARING, WY 314', '#3a3020', '#d8c080', 512, 96, 28) })); plq.position.set(gx + 1.12, .95, gz); plq.rotation.y = Math.PI / 2; level.add(plq);
    const st = humanoid({ suit: 0x8a6a3a, trim: 0x6a4a28, visor: 0x000000, anime: true, scale: 2.1, kind: 'cordon' }); /* her own figure and her own head, cast in bronze */ st.root.position.set(gx, 1.6, gz); st.root.rotation.y = Math.PI / 2;
    const bronze = new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: .35, metalness: .95, envMap: ENV.rt.texture }); st.root.traverse(o => { if (o.isMesh && !(o.material && o.material.transparent)) o.material = bronze; });
    const P = ZERO(); P.rArm = [-2.7, 0, -.2]; P.rFore[0] = -.2; P.lArm = [-.2, 0, .25]; P.lFore[0] = -.6; P.lLeg[0] = -.25; P.rLeg[0] = .15; P.lKnee[0] = .2; P.head[0] = -.42; // chin up, too far up
    st.pose(P, 99, 1); st.shadow.visible = false; st.root.traverse(o => { if (o.isMesh && o.material && o.material.transparent) o.visible = false; }); MER.statue = st;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; box(1.6, .45, .5, M.beam, gx + Math.cos(a) * 6, .25, gz + Math.sin(a) * 6, level).rotation.y = -a; } }
  ROOMS.gardens = { x0: -40, x1: -14, z0: -168, z1: -132, h: 40, open: true, link: true, floor: 'cobble' }; WALK.push(ROOMS.gardens);
  WALK.push({ ...ROOMS.gardens, x0: -15.5, x1: -12.5 }); // the way in off the street: two floors that only touch at an edge have a wall between them (inWalk keeps a body's width inside each)
  // ---- kids who throw a ball straight up and watch it come down somewhere else
  MER.kids = [humanoid({ suit: 0xc06030, trim: 0x30302a, visor: 0x2a1c10, kind: 'civ', scale: .62 }), humanoid({ suit: 0x3a7a8a, trim: 0x22302a, visor: 0x2a1c10, kind: 'civ', scale: .58 })];
  MER.kidS = [{ x: 2.5, z: -70, yaw: Math.PI / 2, ph: 0, speed: 0 }, { x: 6.3, z: -70, yaw: -Math.PI / 2, ph: 0, speed: 0 }];
  MER.ball = new THREE.Mesh(new THREE.SphereGeometry(.11, 14, 10), new THREE.MeshStandardMaterial({ color: 0xd84a2a, roughness: .5 })); scene.add(MER.ball);
  MER.trail = []; MER.trailLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 60 }, () => new THREE.Vector3())), new THREE.LineBasicMaterial({ color: 0xffd8a0, transparent: true, opacity: .6 })); MER.trailLine.frustumCulled = false; scene.add(MER.trailLine);
  MER.bs = { state: 'hold', t: 1.5, x: 2.6, y: 1, z: -70, vx: 0, vy: 0, vz: 0 };
  for (const [i, k] of MER.kids.entries()) LOOKERS.push(Object.assign(MER.kidS[i], { h: k }));
  // ---- kites in the spin wind, high over the street, strings down to the roofs
  MER.kites = []; const kc = [0xd84a2a, 0xe8c040, 0x3a8ab0, 0xe8e0d0, 0x8a4ab0];
  for (let i = 0; i < 9; i++) { const k = new THREE.Group(); const sail = new THREE.Mesh(new THREE.CircleGeometry(1.4, 4), new THREE.MeshStandardMaterial({ color: kc[i % 5], roughness: .7, side: THREE.DoubleSide })); sail.scale.set(.75, 1.2, 1); k.add(sail);
    const tail = new THREE.Mesh(new THREE.PlaneGeometry(.12, 4), new THREE.MeshBasicMaterial({ color: 0xe8e0d0, side: THREE.DoubleSide })); tail.position.y = -3; k.add(tail); scene.add(k);
    const ax = wr(-60, 60), az = wr(-400, 20), ay = wr(40, 110), str = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xd0d0c8, transparent: true, opacity: .35 })); str.frustumCulled = false; scene.add(str);
    MER.kites.push({ k, str, ax, az, ay, ph: wr(0, 6), anchor: new THREE.Vector3(Math.sign(ax || 1) * wr(16, 26), wr(9, 14), az + wr(-10, 10)) }); }
  // ---- people on the promenade
  const cc = [[0x6b4a32, 0x2a2018], [0x3a4a5a, 0x1a2026], [0x5a5a3a, 0x24241a], [0x6a3a3a, 0x2a1a1a], [0x7a6a4a, 0x2a2420], [0x3a5a4a, 0x1a261e], [0x8a8a80, 0x2a2a28], [0x2a3a6a, 0x1a1a2a]];
  for (let i = 0; i < (COARSE ? 14 : 26); i++) { const s = WRNG() < .5 ? -1 : 1, x0 = s * wr(3, 9), z0 = wr(-420, 10), len = wr(60, 220), z1 = clamp(z0 - len, -430, 10);
    const c = cc[i % cc.length]; walker({ suit: c[0], trim: c[1], visor: 0x2a1c10, scale: wr(.86, 1.02) }, [[x0, z0, wr(0, 3)], [x0 + wr(-2, 2), (z0 + z1) / 2], [x0, z1, wr(1, 4)], [-x0 * .4, (z0 + z1) / 2]], {}); }
}
}
const _cA = new THREE.Color();
function meridianTick(dt) {
  if (!MF && !SP && !LM) return;
  // ---- the day: the lightline full and white, then amber at evening, then dim, then morning
  MER.day = (MER.day + dt / 240 * (keys.KeyT || MER.fast ? 14 : 1)) % 1; MER.U.dayT.value = MER.day;
  const sP = clamp((MER.Z0 - (player.z + (SP ? 900 : 0))) / (MER.Z0 - MER.Z1), 0, 1), d = ((MER.day - sP * MER.U.lag.value) % 1 + 1) % 1;
  const amber = smooth(.58, .66, d) * (1 - smooth(.74, .8, d)), night = smooth(.72, .8, d) * (1 - smooth(.95, 1, d)) + (1 - smooth(0, .06, d)) * (d < .06 ? 1 : 0), dayK = 1 - night * .82;
  const lc = new THREE.Color(1, .97, .9).lerp(new THREE.Color(1, .62, .26), amber).multiplyScalar(3 * (1 - night * .8));

  const tint = new THREE.Color(1, 1, 1).lerp(new THREE.Color(1.15, .82, .58), amber);
  for (const U of [MER.U, MER.NU, ...MER.caps]) { U.dayK.value = dayK; U.nightK.value = night + amber * .3; U.tint.value.copy(tint); U.haze.value.set(0xb8c4c8).lerp(new THREE.Color(0xd8a878), amber).multiplyScalar(1 - night * .85); }
  scene.fog.color.copy(MER.U.haze.value); scene.background.copy(scene.fog.color);
  // night on the Floor: windows, lanterns, the Spine's work lights, the clouds catching the evening
  const lit = clamp(night + amber * .45, 0, 1); MER.lit = lit;
  if (MER.facades) for (const m of MER.facades) m.emissiveIntensity = .12 + lit * 1.25;
  if (MER.lanterns) for (const m of MER.lanterns) m.material.color.setRGB(.25 + lit * 2.6, .2 + lit * 1.6, .12 + lit * .7);
  if (MER.work) { MER.work.material.opacity = .15 + night * .85; MER.work.material.size = 2.2 + night * 1.6; }
  if (MER.streetLamps) MER.streetLamps.material.opacity = lit * .95; if (MER.bridgeLamps) MER.bridgeLamps.material.opacity = lit; if (MER.capLamps) MER.capLamps.material.opacity = .2 + lit * .8;
  if (MER.trams) for (const t of MER.trams) { const span = t.z0 - t.z1, u = ((G.t * (t.far ? 22 : 16) / span + t.ph) % 1 + 1) % 1, z = t.dir > 0 ? t.z1 + u * span : t.z0 - u * span;
    if (t.far) { const r = MER.R - 2; t.g.position.set(Math.sin(t.th) * r, MER.R - Math.cos(t.th) * r, z); } else t.g.position.z = z; }
  if (MER.cloudM) for (const m of MER.cloudM) { m.color.setRGB(1, 1, 1).lerp(_cA.setRGB(1.1, .72, .48), amber).multiplyScalar(1 - night * .8); }
  hemi.intensity = 1.5 * dayK + .25; hemi.color.set(0xfff2dc).lerp(new THREE.Color(0xffb070), amber); keyLight.intensity = 1.25 * dayK; keyLight.color.copy(hemi.color);
  if (MF) for (const l of MER.lamps) l.material.color.setRGB(.19 + (night + amber * .6) * 2.6, .16 + (night + amber * .6) * 1.9, .12 + (night + amber * .6) * 1);
  if (MF && amber > .5 && !MER.seen.evening) { MER.seen.evening = 1; say('The lightline goes amber. Six hundred thousand people decide at once it\'s time to stop.', 'Even the Cordon. Even me, for about a minute.'); }
  // ---- lift cars climbing their spokes, four minutes each way
  for (const c of MER.cars) { const u = (G.t / 480 + c.ph) % 1, k = u < .5 ? u * 2 : 2 - u * 2, r = 70 + (MER.R - 140) * k; c.car.position.set(Math.sin(c.a) * r, MER.R - Math.cos(c.a) * r, c.z); c.car.rotation.z = c.a; }
  if (!MF) return;
  // ---- kites ride the spin wind
  for (const k of MER.kites) { const t = G.t * .3 + k.ph; k.k.position.set(k.ax + Math.sin(t) * 6, k.ay + Math.sin(t * 1.7) * 3, k.az + Math.cos(t * .8) * 4); k.k.rotation.set(.2 * Math.sin(t * 2), Math.sin(t) * .5, .35 * Math.sin(t * 1.3));
    const p = k.str.geometry.attributes.position; p.setXYZ(0, k.anchor.x, k.anchor.y, k.anchor.z); p.setXYZ(1, k.k.position.x, k.k.position.y - .8, k.k.position.z); p.needsUpdate = true; }
  // ---- the ball: thrown straight up, it comes down a few metres spinward. Coriolis: a = -2 w x v, spin about the length
  const B = MER.bs, K = MER.kidS, T = K[0], C = K[1];
  if (B.state === 'hold') { B.t -= dt; B.x = T.x + .15; B.y = 1.05; B.z = T.z; C.x = damp(C.x, B.land ?? T.x + 3.8, 2, dt); if (B.t <= 0) { B.state = 'fly'; B.vx = 0; B.vy = 16; MER.trail.length = 0; } }
  else if (B.state === 'fly') { const w = MER.w; for (let s = 0; s < 4; s++) { const h = dt / 4, ax = 2 * w * B.vy, ay = -G.gravity - 2 * w * B.vx; B.vx += ax * h; B.vy += ay * h; B.x += B.vx * h; B.y += B.vy * h; }
    MER.trail.push(new THREE.Vector3(B.x, B.y, B.z)); if (MER.trail.length > 60) MER.trail.shift(); C.x = damp(C.x, B.x, 1.6, dt);
    if (B.y <= 1 && B.vy < 0) { B.state = 'back'; B.land = B.x; if (Math.hypot(player.x - B.x, player.z - B.z) < 12 && !MER.seen.ball) { MER.seen.ball = 1; merSeen();
      say('Straight up, and it comes down over there. Kids learn it before they can read.', 'The floor moves while the ball\'s in the air. Spin does that. Spin does everything up here.'); } } }
  else if (B.state === 'back') { C.x = damp(C.x, T.x + .7, 1.4, dt); B.x = C.x - .15; B.y = 1.05; if (Math.abs(C.x - T.x - .7) < .2) { B.state = 'hold'; B.t = 1.6; } }
  MER.ball.position.set(B.x, B.y, B.z);
  const tp = MER.trailLine.geometry.attributes.position; for (let i = 0; i < 60; i++) { const v = MER.trail[Math.max(0, i - (60 - MER.trail.length))] || MER.ball.position; tp.setXYZ(i, v.x, v.y, v.z); } tp.needsUpdate = true;
  MER.trailLine.material.opacity = B.state === 'fly' ? .6 : Math.max(0, MER.trailLine.material.opacity - dt * .4);
  for (const [i, h] of MER.kids.entries()) { const s = K[i]; s.speed = damp(s.speed, Math.abs((s.px ?? s.x) - s.x) / Math.max(dt, 1e-3), 6, dt); s.px = s.x; s.ph += dt * strideRate(s.speed);
    s.yaw = i === 0 ? Math.PI / 2 : -Math.PI / 2; h.root.position.set(s.x, 0, s.z); h.root.rotation.y = s.yaw;
    h.pose(poseFor({ state: 'idle', t: G.t + i, phase: s.ph, speed: s.speed, h }), 8, dt); if (B.state === 'fly' || (i === 0 && B.state === 'hold' && B.t < .35)) { h.parts.rArm.rotation.x = -2.6; h.parts.head.rotation.x = -.7; } }
  // ---- places worth seeing
  const near = (x, z, r) => Math.hypot(player.x - x, player.z - z) < r;
  if (!MER.seen.statue && near(-24, -150, 9)) { MER.seen.statue = 1; merSeen(); say('The Floor Gardens. They put me in bronze after the bearing.', 'The chin is wrong. Everyone tells me the chin is wrong, like I did it.', 'Pigeons would be worse. We didn\'t bring pigeons.'); }
  if (!MER.seen.res && player.z < -185 && player.z > -320 && player.x > 9) { MER.seen.res = 1; say('Number Six reservoir. Look across it and the Floor just keeps going up.', 'Until the far shore is a ceiling, and somebody over there is looking across at you.'); }
  if (!MER.seen.spoke && player.z < -415) { MER.seen.spoke = 1; merSeen(); say('Spoke Seven. Four minutes to the Spine, and your stomach gets there first.', 'Up there it\'s zero g, the docks, the foundries, the Cordon. Down here it\'s nine-tenths of what Earth was, and lunch.'); }
}
function merSeen() { const n = ['statue', 'ball', 'spoke'].filter(k => MER.seen[k]).length; objective(n >= 3 ? 'The Floor is yours · watch the lightline go amber' : `Walk the Floor · ${n} of 3 · the Gardens, the kids with the ball, Spoke Seven`); }

if (MF) MH.intro = () => {
  objective('Walk the Floor · 0 of 3 · the Gardens, the kids with the ball, Spoke Seven');
  if (ARRIVE) { say({ spoke: 'Back on the Floor. Your knees remember gravity a second before you do.', stair: 'Up from the gallery. Sky over my head again, if you can call it sky.', cap: 'The tram drops me at the street\'s head. The Floor, rising either side, like always.' }[ARRIVE] || 'The Floor.'); hint('Spoke Seven, the hull stair and the cap tram connect the rest of Meridian', 6); return; }
  say('The Floor. Six hundred thousand people living on the inside of a drum that turns once every two minutes.',
    'Look up. That isn\'t sky. That\'s somebody\'s roof, six kilometres away, upside down, and they think we\'re the ones upside down.',
    'Day off. The Council calls it a day off. I call it a walk where people want photographs.');
  hint(`${KEY.lookUp} at the Floor overhead${COARSE || GP_ON() ? '' : ' · hold T to run the day fast'}`, 7);
};

