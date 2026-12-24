// ================================================================ MERIDIAN · THE FLOOR (#meridian)
// The drum from the inside: a promenade that runs along the axis, so the street is flat while the Floor rises on
// both sides and closes overhead six kilometres up. 20 km long, 6 km across, a turn every 116 seconds, 0.9 g.
// The lightline down the axis goes amber every evening. Twelve spokes. The forward cap behind you, the aft cap
// lost in the haze. Thrown balls curve. Laundry across the street, kites in the spin wind, her statue's chin wrong.
const MER = { R: 3000, Z0: 3900, Z1: -16100, w: Math.PI * 2 / 116, seen: {}, day: .55, capLampPts: [] };
if (MF || SP || LM || MW || ST) { // Struck: the Floor, seen from the lift as it leaves
  MER.W = new THREE.Group(); scene.add(MER.W); // the drum and its axis, movable: the Floor walks it from below, the Spine floats at its middle
  const R = MER.R, L = MER.Z0 - MER.Z1, ZC = (MER.Z0 + MER.Z1) / 2;
  camera.far = 26000; camera.near = .25; camera.updateProjectionMatrix();
  scene.background.set(0x9ab0c0); scene.fog = new THREE.Fog(0xb8c4c8, 200, 12000);
  hemi.color.set(0xfff2dc); hemi.groundColor.set(0x6a6658); hemi.intensity = 1.5; keyLight.color.set(0xfff0d8); keyLight.intensity = 1.25;
  if (MF || LM) document.body.classList.add('bright');
  if (LM) { KEY_OFF.set(-.45, .85, .4).normalize().multiplyScalar(27); hemi.groundColor.set(0xa8977a); }
  if (MF) { KEY_OFF.set(-.62, .8, .34).normalize().multiplyScalar(27); hemi.groundColor.set(0xa8977a); player.x = 0; player.z = 6; player.yaw = Math.PI; G.checkpoint = { x: 0, z: 4 }; }
  // ---- the Floor, painted: districts, roads, parks, reservoirs, fields, air plants. U goes round the drum, V down its length
  const big = !COARSE, TW = big ? 4096 : 2048, TH = big ? 2048 : 1024;
  const day = document.createElement('canvas'); day.width = TW; day.height = TH; const g = day.getContext('2d');
  const nite = document.createElement('canvas'); nite.width = TW; nite.height = TH; const n = nite.getContext('2d'); n.fillStyle = '#000'; n.fillRect(0, 0, TW, TH);
  const rr = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(9091); const R_ = (a, b) => a + rr() * (b - a);
  // a patchwork: about four hundred metres to a patch, streets between, towns run together into districts
  g.fillStyle = '#8a8468'; g.fillRect(0, 0, TW, TH); { const NX_ = 44, NY = 50, cw = TW / NX_, ch = TH / NY, sx = TW / 4096, val = (i, j, k) => { const f = (a, b) => { const v = Math.sin(a * 12.99 + b * 78.2 + k * 37.7) * 43758.5; return v - Math.floor(v); }; return f((i / 3) | 0, (j / 3) | 0) * .6 + f(i, j) * .4; };
    const ROOF = [['#c87850', '#d89468', '#b86444', '#e0b088', '#a85c40'], ['#d8cbb0', '#c8b898', '#e8dcc4', '#b0a48c'], ['#7e94a0', '#9aacb0', '#68808e', '#b8c4c4']];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX_; i++) { const x = i * cw + R_(1, 3) * sx, y = j * ch + R_(.6, 1.6) * sx, w = cw - R_(3, 7) * sx, h = ch - R_(2, 4) * sx, v = val(i, j, 1), roofs = ROOF[(val(i, j, 5) * 3) | 0];
      if (v < .5) { g.fillStyle = '#9c8f74'; g.fillRect(x, y, w, h); for (let b = 1; b < h - 3 * sx; b += 5 * sx) for (let a = 1; a < w - 4 * sx; a += R_(5, 9) * sx) { if (rr() < .1) { g.fillStyle = '#5f8a42'; g.fillRect(x + a, y + b, 5 * sx, 3.6 * sx); continue; } g.fillStyle = roofs[(rr() * roofs.length) | 0]; const rw = R_(3, 6) * sx; g.fillRect(x + a, y + b, rw, 3.6 * sx); g.fillStyle = 'rgba(40,24,14,.35)'; g.fillRect(x + a, y + b + 2.4 * sx, rw, 1.2 * sx); if (rr() < .42) { n.fillStyle = `rgba(255,${R_(180, 225) | 0},${R_(110, 160) | 0},${R_(.5, 1)})`; n.fillRect(x + a + 1, y + b + 1, 1.4, 1.4); } } }
      else if (v < .68) { g.fillStyle = ['#5c8a40', '#6a9848', '#4c7c3c'][(rr() * 3) | 0]; g.fillRect(x, y, w, h); for (let k = 0; k < 90; k++) { g.fillStyle = rr() < .5 ? '#3c6a30' : '#7ea850'; g.beginPath(); g.arc(x + R_(0, w), y + R_(0, h), R_(1, 3.4) * sx, 0, 7); g.fill(); } g.strokeStyle = '#d8c8a0'; g.lineWidth = 1.2 * sx; g.beginPath(); g.moveTo(x, y + R_(0, h)); g.quadraticCurveTo(x + w / 2, y + R_(0, h), x + w, y + R_(0, h)); g.stroke(); }
      else if (v < .8) { for (let k = 0; k < w; k += 5 * sx) { g.fillStyle = ['#c8b25a', '#a8b060', '#d8c878', '#8aa050'][((k / 5 / sx) + i) % 4 | 0]; g.fillRect(x + k, y, 5 * sx, h); } }
      else if (v < .93) { g.fillStyle = '#e4dab8'; g.fillRect(x, y, w, h); g.fillStyle = '#3c94a4'; g.beginPath(); g.roundRect(x + 2 * sx, y + 1.5 * sx, w - 4 * sx, h - 3 * sx, 10 * sx); g.fill(); g.fillStyle = 'rgba(190,236,240,.4)'; g.beginPath(); g.ellipse(x + w * .4, y + h * .4, w * .28, h * .2, .3, 0, 7); g.fill(); }
      else { g.fillStyle = '#b4b6b0'; g.fillRect(x, y, w, h); g.strokeStyle = '#7c8080'; g.lineWidth = 2 * sx; for (const [a, b] of [[.25, .5], [.55, .5], [.82, .5]]) { g.beginPath(); g.arc(x + w * a, y + h * b, h * .28, 0, 7); g.stroke(); } n.fillStyle = 'rgba(180,220,255,.7)'; n.fillRect(x + w / 2, y + h / 2, 5, 5); } }
    g.fillStyle = '#e8dcc0'; for (let k = 0; k < 11; k++) g.fillRect(k * 4 * cw - 1.6 * sx, 0, 3.2 * sx, TH); for (let k = 0; k < 10; k++) g.fillRect(0, k * 5 * ch - 1 * sx, TW, 2 * sx); n.fillStyle = 'rgba(255,200,130,.55)'; for (let k = 0; k < 11; k++) n.fillRect(k * 4 * cw, 0, 1.3, TH); }
  for (let k = 0; k < 12; k++) { const x = (k % 4) / 4 * TW, y = (1 - [460, 6800, 13100][k / 4 | 0] / L) * TH; g.fillStyle = '#3a3e42'; g.beginPath(); g.arc(x, TH - y, 14, 0, 7); g.fill(); } // spoke feet
  const mk = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  MER.U = { map: { value: mk(day) }, lit: { value: mk(nite) }, dayK: { value: 1 }, nightK: { value: 0 }, tint: { value: new THREE.Color(1, 1, 1) }, haze: { value: new THREE.Color(0xb8c4c8) }, hazeD: { value: 15000 },
    dayT: { value: .55 }, lag: { value: .07 }, sOff: { value: 0 }, sScale: { value: 1 }, wave: { value: MW ? 0 : -1 } }; // wave: Midwatch's lanterns, going down the drum from hand to hand
  const drumMat = (U, extra = {}) => new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, ...extra,
    vertexShader: 'varying vec2 vUv; varying float vD; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.); vD = length(mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform sampler2D map, lit; uniform float dayK, nightK, hazeD, dayT, lag, sOff, sScale, wave; uniform vec3 tint, haze; varying vec2 vUv; varying float vD;
      float hsh(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      void main(){
        // this stretch of the drum's own hour: the evening reaches the aft end a little after the forward cap
        float s = sOff + (1. - vUv.y) * sScale, d = fract(dayT - s * lag);
        float am = smoothstep(.58, .66, d) * (1. - smoothstep(.74, .8, d)), ni = smoothstep(.72, .8, d) * (1. - smoothstep(.95, 1., d)) + (d < .06 ? 1. - smoothstep(0., .06, d) : 0.);
        float on = (ni + am * .3) * 1.35, cell = hsh(floor(vUv * vec2(160., 220.))); float lightsOn = smoothstep(cell - .04, cell + .04, on); // districts come on block by block
        vec3 tn = mix(vec3(1.), vec3(1.15, .82, .58), am);
        vec3 c = texture2D(map, vUv).rgb * vec3(.8, .82, .78) * tn * (1. - ni * .92) + texture2D(lit, vUv).rgb * lightsOn * 3.2;
        if (wave >= 0.) { float q = wave * 9000.; c *= .55; float up = 1. - smoothstep(q * .8, q + 1., vD); c += (texture2D(lit, vUv * vec2(1., .5) + .37).rgb * vec3(1.5, .8, .3) + texture2D(lit, vUv * vec2(.5, .8) + .11).rgb * vec3(1.6, .72, .24)) * 9. * up + vec3(.05, .026, .01) * up; }        vec3 hz = mix(vec3(.24, .38, .50), vec3(.60, .38, .22), am) * (1. - ni * .85);
        float f = 1. - exp(-vD / hazeD); c = mix(c, hz, f * .82);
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
  { const mx = x => (x / R / TH0 * .5 + .5) * NT, mz = z => (NZ0 - z) / (NZ0 - NZ1) * NT, px = NT / (2 * TH0 * R); q.fillStyle = '#7d9a52'; q.fillRect(0, 0, NT, NT); for (let i = 0; i < 2600; i++) { q.fillStyle = ['rgba(70,104,44,.35)', 'rgba(160,176,96,.3)', 'rgba(196,170,120,.35)'][(rr() * 3) | 0]; q.beginPath(); q.ellipse(R_(0, NT), R_(0, NT), R_(3, 26), R_(3, 20), 0, 0, 7); q.fill(); }
    for (let gx = -1254; gx <= 1254; gx += 44) { q.fillStyle = '#cbbd9e'; q.fillRect(mx(gx - 5), 0, 10 * px, NT); if (Math.abs(gx) > 640) for (let z = NZ0; z > NZ1; z -= 20) { q.fillStyle = ['#c87850', '#d89468', '#d8cbb0', '#8a9ca4', '#b86444'][(rr() * 5) | 0]; if (rr() < .8) q.fillRect(mx(gx + 7), mz(z), 14 * px, 9); if (rr() < .8) q.fillRect(mx(gx + 24), mz(z), 14 * px, 9); } } q.fillStyle = '#cbbd9e'; for (let z = NZ1 + 31; z < NZ0; z += 58) q.fillRect(0, mz(z) - 3, NT, 6); }
  const nearT = new THREE.CanvasTexture(near); nearT.colorSpace = THREE.SRGBColorSpace; nearT.anisotropy = 8;
  const NU = { ...MER.U, map: { value: nearT }, lit: { value: MER.U.lit.value }, sOff: { value: (MER.Z0 - NZ0) / L }, sScale: { value: (NZ0 - NZ1) / L } };
  const ng = new THREE.CylinderGeometry(R, R, NZ0 - NZ1, 96, 1, true, -TH0, TH0 * 2);
  MER.near = new THREE.Mesh(ng, drumMat(NU)); MER.near.rotation.x = Math.PI / 2; MER.near.position.set(0, R - .3, (NZ0 + NZ1) / 2); MER.near.renderOrder = -2; MER.W.add(MER.near); MER.NU = NU;
  // ---- buildings standing on the curve, near enough to have shape
  // what a house looks like from the next street and beyond: plaster, shuttered windows, a shop along the bottom; and its roof
  function houseTex(seed) { const q0 = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(seed), W = 512, H = 512, e = document.createElement('canvas'); e.width = W; e.height = H; const ge = e.getContext('2d'); ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H);
    const t = canvasTex(W, H, g => { g.fillStyle = '#e2dccf'; g.fillRect(0, 0, W, H); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${q0() < .5 ? '70,56,40' : '255,252,240'},.05)`; g.beginPath(); g.ellipse(q0() * W, q0() * H, 8 + q0() * 40, 5 + q0() * 20, 0, 0, 7); g.fill(); } const sh = ['#5c8a84', '#9a5442', '#5a7494', '#7a8c5a'][seed % 4];
      for (let f = 0; f < 4; f++) { const y = f * 118 + 18; g.fillStyle = 'rgba(90,74,54,.35)'; g.fillRect(0, y + 104, W, 5); g.fillStyle = 'rgba(255,252,240,.6)'; g.fillRect(0, y + 100, W, 4); for (let k = 0; k < 5; k++) { const x = 22 + k * 100; g.fillStyle = '#f6f0e2'; g.fillRect(x - 4, y - 4, 56, 82); g.fillStyle = q0() < .5 ? '#3a4a54' : '#54686f'; g.fillRect(x, y, 48, 72); g.fillStyle = 'rgba(200,222,228,.35)'; g.fillRect(x, y, 48, 24); g.fillStyle = '#f6f0e2'; g.fillRect(x + 22, y, 4, 72); g.fillRect(x, y + 26, 48, 3); g.fillStyle = sh; g.fillRect(x - 22, y - 2, 17, 76); g.fillRect(x + 53, y - 2, 17, 76); g.fillStyle = 'rgba(60,46,30,.35)'; g.fillRect(x - 6, y + 78, 60, 5); if (q0() < .5) { ge.fillStyle = q0() < .85 ? '#ffc070' : '#c8e0ff'; ge.fillRect(x, y, 48, 72); ge.fillStyle = '#000'; ge.fillRect(x + 22, y, 4, 72); } } }
      g.fillStyle = 'rgba(60,44,28,.45)'; g.fillRect(0, H - 26, W, 26); }); const te = new THREE.CanvasTexture(e); te.colorSpace = THREE.SRGBColorSpace; te.wrapS = te.wrapT = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: te, emissiveIntensity: .1, roughness: .95 }); }
  function houseRoof() { return new THREE.MeshStandardMaterial({ roughness: .95, map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c0714e'; g.fillRect(0, 0, w, h); for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const v = rr() * 40 - 20; g.fillStyle = `rgb(${190 + v | 0},${112 + v | 0},${80 + v | 0})`; g.fillRect(i * 8 + (j % 2) * 4, j * 8, 7, 7); } g.fillStyle = 'rgba(60,30,20,.4)'; g.fillRect(0, h / 2 - 3, w, 6); g.fillStyle = 'rgba(255,220,190,.35)'; g.fillRect(0, 0, w, h / 2); }) }); }
  const onFloor = (x, z) => { const th = x / R; return [R * Math.sin(th), R - R * Math.cos(th), z, th]; };
  const fms = [1, 2, 3].map(i => houseTex(i * 131 + 7)), roofM = houseRoof(), cnt = COARSE ? 2400 : 5200, per = Math.ceil(cnt / 3); MER.facades = [...fms];
  // buildings on the curve, laid out on streets: blocks of four between 12 m streets, so you can look down a street and see it climb
  const bgeo = new THREE.BoxGeometry(1, 1, 1); { const a = Array.from(bgeo.index.array), f = i => a.slice(i * 6, i * 6 + 6); bgeo.setIndex([...f(0), ...f(1), ...f(4), ...f(5), ...f(2), ...f(3)]); bgeo.clearGroups(); bgeo.addGroup(0, 24, 0); bgeo.addGroup(24, 12, 1); } const tint = new THREE.Color(), HUES = [0xf0e0bc, 0xe0a47a, 0xd8c69a, 0xc4d2ba, 0xe6c8b0, 0xb0c6cc, 0xeccd8c, 0xd08c6c, 0xf4ecd8]; MER.inst = fms.map(m => { const im = new THREE.InstancedMesh(bgeo, [m, roofM], per); im.count = 0; MER.W.add(im); return im; });
  const keepOut = (x, z) => (Math.abs(x) < 34 && z > -520) || (x > 0 && x < 440 && z > -345 && z < -160) || (x < -30 && x > -60 && z > -190 && z < -110) || (x > 34 && x < 54);
  const roofs = [], lampsAt = [];
  { const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), lim = COARSE ? 484 : 616;
    for (let gx = -lim; gx <= lim; gx += 44) for (let gz = NZ1 + 60; gz <= NZ0 - 60; gz += 58) {
      lampsAt.push([gx + 22, gz + 29]);
      for (const [ox, oz] of [[-8.5, -12], [8.5, -12], [-8.5, 12], [8.5, 12]]) { const x = gx + ox + R_(-1.5, 1.5), z = gz + oz + R_(-1.5, 1.5); if (keepOut(x, z) || rr() < .1) continue;
        const im = MER.inst[(rr() * 3) | 0]; if (im.count >= per) continue; const [px, py, pz, th] = onFloor(x, z), w = R_(12, 15.5), d = R_(16, 21), h = R_(8, 30) * (Math.abs(x) < 150 ? .75 : 1);
        v.set(px - Math.sin(th) * h / 2, py + Math.cos(th) * h / 2, pz); q4.setFromEuler(e.set(0, 0, th)); m4.compose(v, q4, sc.set(w, h, d)); im.setMatrixAt(im.count, m4); im.setColorAt(im.count++, tint.set(HUES[(rr() * 9) | 0]).multiplyScalar(R_(.85, 1.05)));
        if (rr() < .4) roofs.push([x, z, h, rr() < .5]); } } }
  // rooftops: water tanks on legs, and roof gardens
  { const tg = new THREE.CylinderGeometry(1.6, 1.6, 3, 12), gg = new THREE.BoxGeometry(1, .4, 1), tanks = roofs.filter(r => r[3]), gardens = roofs.filter(r => !r[3]);
    const ti = new THREE.InstancedMesh(tg, mat(TEX.hull, 0xb0a48e, .8, .1), tanks.length), gi = new THREE.InstancedMesh(gg, new THREE.MeshStandardMaterial({ color: 0x4f6a3a, roughness: 1 }), gardens.length), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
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
    MER.W.add(new THREE.Mesh(mergeGeos(segs), mat(null, 0xcfc6b0, .9, 0)));
    const carM = mat(TEX.hull, 0xb8c0c4, .45, .55), winM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.4, 1) });
    MER.trams = []; for (const [dir, ph] of [[1, 0], [-1, .5]]) { const g = new THREE.Group(); for (let c = 0; c < 3; c++) { box(3, 3.2, 14, carM, 0, 0, c * 14.6, g, 'fit'); box(3.06, .9, 12.6, winM, 0, .5, c * 14.6, g); } g.position.set(TX + dir * 1.4, TY + 2.2, 0); MER.W.add(g); MER.trams.push({ g, dir, ph, z0, z1 }); }
    // and far trams, running the length of the drum on the curve
    for (let k = 0; k < 10; k++) { const th = (k / 10) * Math.PI * 2 + .2, g = new THREE.Group(); for (let c = 0; c < 3; c++) box(4, 4, 18, carM, 0, 0, c * 19, g, 'fit'); box(4.1, 1.4, 54, winM, 0, .4, 19, g); g.rotation.z = th; MER.W.add(g); MER.trams.push({ g, far: true, th, dir: k % 2 ? 1 : -1, ph: k * .13, z0: MER.Z0 - 300, z1: MER.Z1 + 300 }); } }
  // a footbridge arching over Number Six reservoir, following the curve, lamps along it
  { const segs = [], bulbs = []; for (let x = 24; x < 420; x += 8) { const [px, py, pz, th] = onFloor(x, -250), up = 6 + Math.sin((x - 24) / 396 * Math.PI) * 4;
      segs.push(bakeGeo(new THREE.BoxGeometry(8.6, .35, 3.2), px - Math.sin(th) * up, py + Math.cos(th) * up, pz, 0, 0, th));
      for (const oz of [-1.5, 1.5]) segs.push(bakeGeo(new THREE.BoxGeometry(8.6, .12, .12), px - Math.sin(th) * (up + 1.1), py + Math.cos(th) * (up + 1.1), pz + oz, 0, 0, th));
      if ((x - 24) % 40 === 0) { segs.push(bakeGeo(new THREE.BoxGeometry(1.2, up, 1.2), px - Math.sin(th) * up / 2, py + Math.cos(th) * up / 2, pz, 0, 0, th)); bulbs.push(px - Math.sin(th) * (up + 2.2), py + Math.cos(th) * (up + 2.2), pz); } }
    MER.W.add(new THREE.Mesh(mergeGeos(segs), mat(null, 0xd8ccb2, .9, 0)));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(bulbs, 3));
    MER.bridgeLamps = new THREE.Points(g, new THREE.PointsMaterial({ map: PUFF_TEX, color: new THREE.Color(2.6, 2, 1.2), size: 6, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); MER.W.add(MER.bridgeLamps); }
  // trees in the parks and along the near streets
  { const tg = lumpGeo(COARSE ? 1 : 2, .25, 3), im = new THREE.InstancedMesh(tg, new THREE.MeshStandardMaterial({ color: 0x4a6a34, roughness: .9 }), COARSE ? 300 : 700), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(); let k = 0;
    while (k < im.count) { const x = R_(-1100, 1100), z = R_(NZ1 + 40, NZ0 - 40); if (Math.abs(x) < 26 && z > -520) continue; if (x > 0 && x < 440 && z > -345 && z < -160) continue; if (x > 34 && x < 54) continue; const [px, py, pz, th] = onFloor(x, z), s = R_(2.5, 6);
      v.set(px + Math.sin(-th) * s, py + Math.cos(th) * s, pz); m4.compose(v, q4.setFromEuler(e.set(0, rr() * 6, th)), sc.set(s, s * 1.2, s)); im.setMatrixAt(k++, m4); } MER.W.add(im); }
  // ---- the axis: the Spine as an open truss, the lightline glowing down its middle
  const lineShader = (k, add) => new THREE.ShaderMaterial({ uniforms: { dayT: MER.U.dayT, lag: MER.U.lag, k: { value: k } }, fog: false, transparent: add, depthWrite: !add, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, side: add ? THREE.DoubleSide : THREE.FrontSide,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float dayT, lag, k; varying vec2 vUv;
      void main(){ float d = fract(dayT - (1. - vUv.y) * lag); float am = smoothstep(.58, .66, d) * (1. - smoothstep(.74, .8, d)), ni = smoothstep(.72, .8, d) * (1. - smoothstep(.95, 1., d)) + (d < .06 ? 1. - smoothstep(0., .06, d) : 0.);
        vec3 c = mix(vec3(1., .97, .9), vec3(1., .62, .26), am) * 3. * (1. - ni * ${MW ? '.985' : '.8'}) * k; gl_FragColor = vec4(c, ${add ? '.25' : '1.'});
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
  MER.cloudM = [0, 1, 2, 3].map(() => new THREE.SpriteMaterial({ map: PUFF_TEX, color: 0xffffff, transparent: true, opacity: .16, depthWrite: false, fog: false }));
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
  { const K0 = makeStreet({ seed: 31 }), t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#c9cdca'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,250,.18)' : 'rgba(30,40,46,.12)'; g.fillRect(i * 64, 0, 64, h); g.fillStyle = 'rgba(30,36,40,.5)'; g.fillRect(i * 64, 0, 3, h); } for (let j = 0; j < 4; j++) { g.fillStyle = 'rgba(30,36,40,.55)'; g.fillRect(0, j * 128, w, 5); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, j * 128 + 5, w, 3); } g.fillStyle = '#5a7078'; g.fillRect(200, 0, 40, h); g.fillStyle = '#ffd890'; for (let j = 0; j < 8; j++) g.fillRect(208, j * 64 + 14, 24, 34); }), mm = new THREE.MeshStandardMaterial({ map: t, roughness: .75, metalness: .15, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .05 }); spk.forEach((g, i) => { const U = g.attributes.uv; if (!U) return; for (let j = 0; j < U.count; j++) U.setXY(j, U.getX(j) * 4, U.getY(j) * (i % 2 ? 1 : 80)); }); MER.W.add(new THREE.Mesh(K0.merge(spk), mm)); }
  if (SP) MER.W.position.set(-80, 9 - R, 900); // the axis runs 80 m off the Spine module's window
  if (MF) {
  // ---- the promenade: a street of three-storey blocks with gaps, so the Floor shows rising past the rooftops
  MER.fronts = []; const K = MER.K = makeStreet(), lin = K.lin; MER.facades.push(...K.night);
  for (const s of [-1, 1]) for (let z = 20; z > -440; ) { const w = wr(8, 13), d = wr(9, 16); if (s < 0 && z < -124 && z > -178) { z -= 3; continue; } // the Gardens open off the street here
    if (s > 0 && z < -170 && z > -335) { z -= 3; continue; } // and the reservoir opens on the other side
    if (WRNG() < .3) { z -= wr(10, 20); continue; } // a cross street
    K.house({ s, z: z - w / 2, w, d, h: wr(7.5, 12.5) }); MER.fronts.push([s, z - w / 2, w]); z -= w + (WRNG() < .35 ? wr(3, 7) : .4); }
  // ---- underfoot: fans of setts down the middle, flags along the shops, a kerb and a gutter between them
  { const wallAt = (x, z) => K.fronts.some(f => f.s === Math.sign(x) && Math.abs(z - f.z) < f.w / 2 + .3), dark = (x, z) => { const a = Math.abs(x); let k = a > 12.4 && wallAt(x, z) ? lerp(1, .55, clamp((a - 12.4) / 1.6, 0, 1)) : 1; const t = Math.abs(((z - 3) % 21 + 31.5) % 21 - 10.5), d = Math.hypot(a - 11, t); if (d < 2.4) k *= .62 + .38 * d / 2.4; return k * (.94 + .06 * Math.sin(x * .7) * Math.sin(z * .31)); };
    K.ground('sett', -8.4, 8.4, -441, 31, .006, 6, [.62, .585, .53], (x, z) => .92 + .08 * Math.cos(x * .5), 2.1); for (const s of [-1, 1]) { K.ground('flag', s > 0 ? 8.6 : -14.1, s > 0 ? 14.1 : -8.6, -441, 31, .008, 4, [.72, .68, .62], dark); K.box('stone', lin('#efe6d2'), s * 8.3, s * 8.62, .0, .03, -441, 31, { flat: 1 }); }
    for (let z = 24; z > -441; z -= 115) for (const s of [-1, 1]) for (const [a, b] of s > 0 ? [[Math.max(-441, z - 115), Math.min(z, -330)], [Math.max(z - 115, -175), z]] : [[Math.max(-441, z - 115), z]]) if (b > a) K.ground('flag', s > 0 ? 14 : -34, s > 0 ? 34 : -14, a, b, -.03, 4, [.72, .69, .63], null, 10); // and none of it laid over the reservoir
    for (let z = 18; z > -440; z -= 24) { K.box('stone', lin('#f4ecd8'), -8.3, 8.3, .004, .012, z - .22, z + .22, { flat: 1 }); K.put('stone', K.at(new THREE.RingGeometry(1.5, 1.85, 40).rotateX(-Math.PI / 2), 0, .013, z - 12), lin('#f4ecd8'), { flat: 1 }); K.put('iron', K.at(new THREE.RingGeometry(1.36, 1.46, 40).rotateX(-Math.PI / 2), 0, .013, z - 12), [.5, .32, .12], { flat: 1 }); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) K.box('iron', [.03, .03, .03], s * 8.06, s * 8.3, .008, .014, z + 5 + i * .09, z + 5.05 + i * .09, { flat: 1 }); } }
  // ---- lamps, trees in stone tubs, benches
  for (let z = 10; z > -440; z -= 14) for (const s of [-1, 1]) K.lampPost(s * 12.6, z, s);
  for (let z = 3; z > -440; z -= 21) for (const s of [-1, 1]) { if (s > 0 && z < -165 && z > -340) continue; const x = s * 11; K.box('stone', lin('#e4d9c0'), x - .7, x + .7, 0, .5, z - .7, z + .7, { tile: 1.6 }); K.box('stone', lin('#f2ead6'), x - .77, x + .77, .44, .54, z - .77, z + .77, { tile: 1.6 }); for (let i = 0; i < 7; i++) K.leafBall(x + K.R(-.5, .5), .6, z + K.R(-.5, .5), K.R(.16, .28), i % 3 ? K.pick(K.GREEN) : lin(K.pick(['#e8604a', '#f0c040', '#e890a8']))); K.tree(x, z, K.R(1.0, 1.22), K.R() < .16, .4); blockers.push({ x0: x - .7, x1: x + .7, z0: z - .7, z1: z + .7, y1: .5 }); }
  // trees down the lanes and behind the houses
  for (let i = 0; i < (COARSE ? 14 : 34); i++) { const s = i % 2 ? 1 : -1, z = wr(-435, 15), x = s * wr(19, 32); if (K.fronts.some(f => f.s === s && Math.abs(z - f.z) < f.w / 2 + 1.5) || (s < 0 && z < -124 && z > -178) || (s > 0 && z < -160 && z > -345)) continue; K.tree(x, z, wr(1.2, 1.9)); }
  MER.lanterns = []; for (let z = -10; z > -430; z -= wr(18, 30)) { const ln = bunting(-13.5, z, 13.5, z - wr(-2, 2), wr(7, 10), [0xe8e0d0, 0x6a8aa8, 0xc8b090, 0x9a5a4a, 0xd8d4c8], true); if (ln) { ln.material = ln.material.clone(); MER.lanterns.push(ln); } }
  // ---- street level, lived in: shopfronts and painted boards, awnings, doorways, benches, kiosks, cracked paving,
  // puddles from the morning rain cycle, laundry strung across between the blocks. Merged by material: a handful of draws.
  { const G_ = { line: [], puddle: [], cloth: [[], [], [], []] };
    for (let z = -7; z > -436; z -= 21) for (const s of [-1, 1]) { if (s < 0 && z < -124 && z > -178 || s > 0 && z < -165 && z > -340 || WRNG() < .3) continue; const x = s * 10.2; K.bench(x, z, s > 0 ? -Math.PI / 2 : Math.PI / 2); blockers.push({ x0: x - .3, x1: x + .3, z0: z - 1, z1: z + 1, y1: .5 }); }
    // stalls out on the paving: a counter of what they sell, a striped roof
    for (const [i, [x, z]] of [[-7, -34], [6.5, -96], [-6.8, -228], [7, -300], [-6.5, -362]].entries()) { const c = lin(['#d8543a', '#3a8a94', '#e0a834', '#4c9060', '#7a5a94'][i]).map(v => v * 1.6), wd = lin('#9a7248'); K.box('wood', wd, x - .85, x + .85, 0, .95, z - .65, z + .65); K.box('wood', lin('#d8c49a'), x - .95, x + .95, .95, 1.03, z - .75, z + .75); for (let q = 0; q < 5; q++) K.box('wood', wd.map(v => v * .7), x - .8 + q * .34, x - .56 + q * .34, .12, .82, z - .68, z + .68);
      for (const [ox, oz] of [[-.88, -.68], [.88, -.68], [-.88, .68], [.88, .68]]) K.box('wood', wd, x + ox - .035, x + ox + .035, 0, 2.5, z + oz - .035, z + oz + .035); for (const e of [-1, 1]) { const g = new THREE.PlaneGeometry(2.5, 1.25); const U = g.attributes.uv, P = g.attributes.position; for (let j = 0; j < 4; j++) U.setXY(j, P.getX(j) / .7, 0); K.put('cloth', K.at(g, x, 2.72, z + e * .52, -Math.PI / 2 + e * .5), c, { flat: 1 }); const h = new THREE.PlaneGeometry(2.5, .26); for (let j = 0; j < 4; j++) h.attributes.uv.setXY(j, h.attributes.position.getX(j) / .7, 0); K.put('cloth', K.at(h, x, 2.3, z + e * 1.07), c.map(v => v * .8), { flat: 1 }); }
      for (let q = 0; q < 26; q++) { const a = K.R(-.8, .8), b = K.R(-.6, .6); if (i % 2) K.put('wood', K.at(new THREE.CylinderGeometry(.07, .08, K.R(.12, .3), 8), x + a, 1.14, z + b), lin(K.pick(['#d8a040', '#8ab0b0', '#c8583a', '#e8dcc0', '#5a7a9a'])), { flat: 1 }); else K.put('wood', K.at(new THREE.IcosahedronGeometry(K.R(.06, .1), 1), x + a, 1.09 + K.R(0, .08), z + b), lin(K.pick(['#d8632c', '#e0b030', '#8aa83c', '#c43c2c', '#a8486a'])), { flat: 1 }); }
      const k = (i * 5 + 3) % 16; for (const ry of [0, Math.PI]) K.quad('sign', 1.5, .375, x, 2.02, z + (ry ? -.72 : .72), ry, [(k % 4) / 4, (k % 4 + 1) / 4, 1 - ((k / 4 | 0) + 1) / 4, 1 - (k / 4 | 0) / 4], undefined, { flat: 1 }); blockers.push({ x0: x - .9, x1: x + .9, z0: z - .7, z1: z + .7 }); }
    for (let i = 0; i < 10; i++) { const g = new THREE.CircleGeometry(1, 20), P = g.attributes.position; for (let j = 1; j < P.count; j++) { const a = Math.atan2(P.getY(j), P.getX(j)), r = 1 + .25 * Math.sin(a * 3 + i) + .12 * Math.sin(a * 7 + i * 2); P.setXY(j, P.getX(j) * r, P.getY(j) * r); }
      G_.puddle.push(bakeGeo(g, (i % 2 ? 1 : -1) * wr(5, 8), .016, wr(-430, 8), -Math.PI / 2, 0, 0, wr(.5, 1.1), wr(.35, .7), 1)); }
    // laundry: lines across the street from window to window, shirts and sheets pegged along them, sagging
    for (let z = -16; z > -430; z -= wr(26, 44)) { if (z < -124 && z > -340) continue; const y = wr(5.4, 6.2);
      const n = 22, pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([lerp(-13.9, 13.9, t), y - Math.sin(t * Math.PI) * 1.1, z + Math.sin(t * Math.PI) * .2]); }
      for (let i = 0; i < n; i++) { const [x0, y0, z0] = pts[i], [x1, y1] = pts[i + 1]; G_.line.push(bakeGeo(new THREE.BoxGeometry(Math.hypot(x1 - x0, y1 - y0), .025, .025), (x0 + x1) / 2, (y0 + y1) / 2, z0, 0, 0, Math.atan2(y1 - y0, x1 - x0))); }
      for (let i = 2; i < n - 1; i++) if (WRNG() < .6) { const [x, yy, zz] = pts[i], wdt = wr(.45, 1.1), ht = wr(.55, 1.2); G_.cloth[(WRNG() * 4) | 0].push(bakeGeo(new THREE.PlaneGeometry(wdt, ht), x, yy - ht / 2, zz, wr(-.12, .12), 0, wr(-.05, .05))); } }
    const add = (geos, m) => { if (!geos.length) return null; const mesh = new THREE.Mesh(mergeGeos(geos), m); level.add(mesh); return mesh; };
    add(G_.line, M.beam);
    const clC = [0xe8e2d4, 0x7a9ab8, 0xc87a5a, 0xd8c890]; MER.air = { value: 0 }; G_.cloth.forEach((l, i) => { const m = new THREE.MeshStandardMaterial({ color: clC[i], roughness: 1, side: THREE.DoubleSide }); // pegged at the top, so it's the hem that moves: the spin wind, always from the same side
      m.onBeforeCompile = s => { s.uniforms.air = MER.air; s.vertexShader = 'uniform float air;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat hang = clamp(6.1 - position.y, 0., 2.4), gust = .6 + .4 * sin(air * .37 + position.z * .05); transformed.z += hang * hang * gust * (.035 + .05 * sin(air * 1.9 + position.x * .8 + position.z)); transformed.x += hang * gust * .02 * sin(air * 2.7 + position.x * 2.1);'); }; add(l, m); });
    add(G_.puddle, new THREE.MeshStandardMaterial({ color: 0x4a4e50, roughness: .05, metalness: .8, envMap: ENV.rt.texture, envMapIntensity: 1.1, transparent: true, opacity: .82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
  }
  // ---- Number Six reservoir, right off the promenade: still water, the Floor rising past it and reflected in it
  { const R = MER.R, t0 = 20.9 / R, t1 = 420 / R, wz0 = -175, wz1 = -330;
    const wg = new THREE.CylinderGeometry(R - .05, R - .05, wz0 - wz1, 96, 1, true, t0, t1 - t0); const water = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ color: 0x1f6f80, roughness: .07, metalness: .35, envMap: ENV.rt.texture, envMapIntensity: .7, side: THREE.BackSide }));
    water.rotation.x = Math.PI / 2; water.position.set(0, R - .3, (wz0 + wz1) / 2); water.renderOrder = -1; MER.W.add(water);
    // a stone rail with turned posts, a lip the water laps against, steps down to it, and boats
    { const pale = lin('#ece2cc'); for (let z = wz1; z < wz0; z += 6) { K.box('stone', pale, 13.9, 14.32, 0, 1.12, z - .21, z + .21, { tile: 1.6 }); K.box('stone', pale, 13.84, 14.38, 1.12, 1.2, z - .27, z + .27); for (let q = 1; q < 11; q++) { const g = new THREE.LatheGeometry([[.05, 0], [.085, .08], [.05, .16], [.09, .42], [.045, .66], [.07, .74]].map(p => new THREE.Vector2(...p)), 6); K.put('stone', K.at(g, 14.1, .16, z + .21 + q * .507), pale); } K.box('stone', pale, 13.94, 14.26, 0, .16, z, z + 6); K.box('stone', pale, 13.9, 14.3, .9, 1.02, z, z + 6); }
      for (let i = 0; i < 4; i++) K.box('stone', pale, 14.3 + i * 2.6, 14.3 + i * 2.6 + 2.62, -.4, .02 - i * .1, wz1, wz0, { tile: 3 }); // down in steps, the last of them under water
      for (const [x, z, a, c] of [[30, -205, .5, '#b8482e'], [33, -236, -.3, '#3a7a8a'], [29.5, -262, 1.2, '#e0c890'], [36, -290, .2, '#4c7a4a'], [31, -312, -.6, '#c88a3a']]) { const y = MER.R - Math.sqrt(MER.R ** 2 - x * x) - .28, g = new THREE.SphereGeometry(1, 14, 6, 0, 6.29, Math.PI / 2, Math.PI / 2); g.scale(.7, .55, 2.2); K.put('wood', K.at(g, x, y + .45, z, 0, a), lin(c), { flat: 1 }); const r = new THREE.TorusGeometry(1, .06, 5, 24).rotateX(Math.PI / 2); r.scale(.72, 1, 2.24); K.put('wood', K.at(r, x, y + .46, z, 0, a), lin('#e8d8b0'), { flat: 1 }); for (const q of [-.8, .5]) K.put('wood', K.at(boxGeo(1.2, .05, .3, 1, 0), x + Math.sin(a) * q, y + .34, z + Math.cos(a) * q, 0, a), lin('#a07a4c'), { flat: 1 }); } }
    MER.res = { z0: wz1, z1: wz0 }; }
  // ---- the Floor Gardens: grass, a path, and her statue, bronze, the chin wrong
  { const gx = -24, gz = -150, pale = lin('#ece2cc'), grassT = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#7f9c4c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? 'rgba(190,210,120,.2)' : 'rgba(40,70,20,.16)'; g.fillRect(i * w / 8, 0, w / 8, h); } for (let i = 0; i < 26000; i++) { g.strokeStyle = `rgba(${K.R() < .5 ? '40,66,20' : '196,214,120'},${K.R(.1, .4)})`; g.lineWidth = 1; const x = K.R(0, w), y = K.R(0, h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + K.R(-3, 3), y - K.R(3, 9)); g.stroke(); } for (let i = 0; i < 260; i++) { g.fillStyle = K.pick(['#f4f0e0', '#f0d860', '#e8b0c0']); g.fillRect(K.R(0, w), K.R(0, h), 3, 3); } }, false);
    // gravel all round, four lawns between paths that meet at her feet, hedges, beds, and trees behind
    K.ground('flag', -40.5, -14, -169, -131, .005, 3.2, [.86, .76, .58], (x, z) => .9 + .1 * Math.sin(x * 1.3) * Math.sin(z), 2);
    const lawnM = new THREE.MeshStandardMaterial({ map: grassT, roughness: 1 }), lawns = []; for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2, g = new THREE.RingGeometry(4.6, 14, 28, 5, a + .17, Math.PI / 2 - .34).rotateX(-Math.PI / 2), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / 28 + .5, P.getZ(i) / 28 + .5); lawns.push(K.at(g, gx, .03, gz)); for (const [r, n] of [[14.1, 26], [4.5, 9]]) for (let i = 0; i < n; i++) { const b = -(a + .17 + (i + .5) / n * (Math.PI / 2 - .34)); K.put('stone', K.at(boxGeo(.14, .1, r * 1.23 / n, 1, .01), gx + Math.cos(b) * r, .05, gz + Math.sin(b) * r, 0, -b), pale); }
      const m = -(a + Math.PI / 4); for (let i = 0; i < (COARSE ? 16 : 30); i++) { const b = m + K.R(-.34, .34), r = K.R(10.2, 12.4); K.leafBall(gx + Math.cos(b) * r, .16, gz + Math.sin(b) * r, K.R(.2, .36), i % 4 ? lin(K.pick([['#e8604a', '#f07850'], ['#f0c040', '#f4e0a0'], ['#e890a8', '#c86a94'], ['#8a78c8', '#c8c0e8']][q])) : K.pick(K.GREEN)); } }
    { const g = new THREE.Mesh(K.merge(lawns), lawnM); g.receiveShadow = true; level.add(g); }
    for (let z = -167; z <= -133; z += .8) K.leafBall(-39.6, .55, z, .62, K.GREEN[(-z | 0) % 5], { sq: 1.1 }); for (const z of [-167.6, -132.4]) for (let x = -39; x < -17; x += .8) K.leafBall(x, .5, z, .6, K.GREEN[(-x | 0) % 5], { sq: 1.05 });
    for (const [x, z, k, bl] of [[-37, -163, 1.7, 0], [-37.4, -152, 1.5, 1], [-37, -141, 1.8, 0], [-30, -164.6, 1.5, 1], [-29, -135.4, 1.6, 0], [-18.6, -164.4, 1.3, 1], [-18.8, -135.6, 1.35, 1]]) { K.tree(x, z, k, !!bl); blockers.push({ x0: x - .3, x1: x + .3, z0: z - .3, z1: z + .3 }); }
    // the plinth: three steps, a die with a moulding top and bottom; and the Council's afternoon: chairs, a strip of carpet, a camera on legs
    for (const [r, y0, y1] of [[1.95, 0, .16], [1.55, .16, .32]]) K.box('stone', pale, gx - r, gx + r, y0, y1, gz - r, gz + r, { tile: 2 }); K.box('stone', pale, gx - 1.1, gx + 1.1, .32, 1.5, gz - 1.1, gz + 1.1, { tile: 2 }); for (const [y, r] of [[.32, 1.22], [1.42, 1.24]]) K.box('stone', pale, gx - r, gx + r, y, y + .14, gz - r, gz + r, { tile: 2 }); for (const [a, b] of [[-1.7, -1.7], [1.7, -1.7], [-1.7, 1.7], [1.7, 1.7]]) K.pot(gx + a, .16, gz + b, .22, true);
    blockers.push({ x0: gx - 1.2, x1: gx + 1.2, z0: gz - 1.2, z1: gz + 1.2 });
    if (MED) { K.box('cloth', [.42, .06, .05], gx + 2.2, -14.4, .035, .045, gz - .9, gz + .9, { flat: 1 }); for (const x of [-22.5, -20.5, -16.5]) for (const e of [-1, 1]) { K.put('iron', K.at(new THREE.CylinderGeometry(.03, .1, .95, 8), x, .47, gz + e * 1.25), [.6, .42, .16]); K.put('iron', K.at(new THREE.SphereGeometry(.06, 8, 6), x, .97, gz + e * 1.25), [.6, .42, .16]); }
      for (let r = 0; r < 3; r++) for (let q = 0; q < 5; q++) { const x = -20.4 + r * 1.1, z = gz + 5.2 + q * .8, c = lin('#e8dcc0'); K.box('wood', c, x - .2, x + .2, .42, .46, z - .2, z + .2); K.box('wood', c, x + .17, x + .2, .46, .92, z - .2, z + .2); for (const [a, b] of [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]]) K.box('iron', [.06, .06, .06], x + a - .012, x + a + .012, 0, .42, z + b - .012, z + b + .012); } blockers.push({ x0: -20.7, x1: -17.9, z0: gz + 5, z1: gz + 8.7, y1: .95 });
      const c = [-15.9, -147.6]; for (let i = 0; i < 3; i++) { const a = i * 2.1 + .4; K.put('wood', K.at(new THREE.CylinderGeometry(.02, .025, 1.5, 6), c[0] + Math.cos(a) * .24, .7, c[1] + Math.sin(a) * .24, -Math.sin(a) * .32, 0, Math.cos(a) * .32), lin('#a07a4c')); } K.box('iron', [.05, .05, .055], c[0] - .22, c[0] + .16, 1.4, 1.7, c[1] - .15, c[1] + .15); K.put('iron', K.at(new THREE.CylinderGeometry(.08, .09, .16, 12), c[0] - .29, 1.55, c[1], 0, 0, Math.PI / 2), [.5, .36, .14]); }
    const plq = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .5), new THREE.MeshBasicMaterial({ map: signTex('COMMANDER TENDER · THE BEARING, WY 314', '#3a3020', '#d8c080', 512, 96, 28) })); plq.position.set(gx + 1.12, .95, gz); plq.rotation.y = Math.PI / 2; level.add(plq);
    const st = humanoid({ suit: 0x8a6a3a, trim: 0x6a4a28, visor: 0x000000, anime: true, scale: 2.1, kind: 'cordon' }); /* her own figure and her own head, cast in bronze */ st.root.position.set(gx, 1.6, gz); st.root.rotation.y = Math.PI / 2;
    const bronze = new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: .35, metalness: .95, envMap: ENV.rt.texture }); st.root.traverse(o => { if (o.isMesh && !(o.material && o.material.transparent)) o.material = bronze; });
    const P = ZERO(); P.rArm = [-2.7, 0, -.2]; P.rFore[0] = -.2; P.lArm = [-.2, 0, .25]; P.lFore[0] = -.6; P.lLeg[0] = -.25; P.rLeg[0] = .15; P.lKnee[0] = .2; P.head[0] = -.42; // chin up, too far up
    st.pose(P, 99, 1); st.shadow.visible = false; st.root.traverse(o => { if (o.isMesh && o.material && o.material.transparent) o.visible = false; }); MER.statue = st;
    for (const [x, z, r] of [[-28.5, -148.4, .9], [-28.5, -151.6, 2.2], [-22.4, -145.4, 0], [-25.6, -154.6, 3.14]]) K.bench(x, z, r);
    st.root.position.y = 1.56; }
  ROOMS.gardens = { x0: -40, x1: -14, z0: -168, z1: -132, h: 40, open: true, link: true, floor: 'cobble' }; WALK.push(ROOMS.gardens);
  WALK.push({ ...ROOMS.gardens, x0: -15.5, x1: -12.5 }); // the way in off the street: two floors that only touch at an edge have a wall between them (inWalk keeps a body's width inside each)
  // ---- Spoke Seven's station: three arches across the end of the street, bronze lift doors, a clock that keeps ship's time
  { const z = -441.5, pale = lin('#e8dcc2'), sh = new THREE.Shape([[-17, 0], [17, 0], [17, 11], [-17, 11]].map(p => new THREE.Vector2(...p))); for (const [cx, r] of [[-9, 2.6], [0, 3.4], [9, 2.6]]) { const h = new THREE.Path(); h.moveTo(cx - r, .01); h.lineTo(cx - r, 4.2); h.absarc(cx, 4.2, r, Math.PI, 0, true); h.lineTo(cx + r, .01); sh.holes.push(h); }
    const g = new THREE.ExtrudeGeometry(sh, { depth: 1.6, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 1, curveSegments: 18 }), U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) / 4, U.getY(i) / 4); K.put('stone', K.at(g, 0, 0, z - 1.6), pale); K.box('stone', pale, -17.4, 17.4, 11, 11.6, z - 2, z + .5); K.box('stone', pale, -17.2, 17.2, 10.2, 10.45, z - 1.8, z + .28); for (const x of [-15.2, -12.9, -5.2, 5.2, 12.9, 15.2]) { K.box('stone', pale, x - .55, x + .55, 0, 10.2, z, z + .32); K.box('stone', pale, x - .75, x + .75, 0, .9, z, z + .5); K.box('stone', pale, x - .72, x + .72, 9.5, 10.2, z, z + .5); }
    K.box('wall', lin('#6a5a48'), -13, 13, 0, 9, z - 3.4, z - 3); for (const [cx, r] of [[-9, 2.6], [0, 3.4], [9, 2.6]]) { for (const e of [-1, 1]) { K.box('iron', [.42, .27, .1], cx + e * .04, cx + e * (r - .1), .05, 4.4, z - 2.1, z - 1.95); for (let q = 0; q < 4; q++) K.box('iron', [.62, .42, .17], cx + e * .3, cx + e * (r - .4), .4 + q * 1, 1.2 + q * 1, z - 1.95, z - 1.9); } K.put('win', K.at(new THREE.CircleGeometry(r - .1, 20, 0, Math.PI), cx, 4.45, z - 1.95), undefined, { flat: 1 }); for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; K.put('iron', K.at(boxGeo(r, .07, .07, 1, 0), r / 2, 0, 0).applyMatrix4(new THREE.Matrix4().makeRotationZ(a).setPosition(cx, 4.42, z - 1.9)), [.5, .33, .13]); } }
    const t = canvasTex(1024, 160, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#4a3c28'; g.font = '700 118px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SPOKE SEVEN', w / 2, h / 2 + 4); }, false), sg = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 1.5), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .8 })); sg.position.set(0, 9.3, z + .1); level.add(sg);
    for (let i = 0; i < 2; i++) K.box('stone', pale, -13 + i * .4, 13 - i * .4, .0, .02 + i * .01, z, z + 2 - i * .5, { flat: 1 }); }
  // everything carved so far goes to the card
  MER.street = K.flush(level); { const g = K.merge(K.globes), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x302820 })); level.add(m); MER.lamps = [m]; }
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
  if (!MF && !SP && !LM && !MW && !ST || ST && !MER.W.visible || MER.off) return; if (MW) MER.day = MER.at ?? .88; // Midwatch: always the middle of the night
  // ---- the day: the lightline full and white, then amber at evening, then dim, then morning
  MER.day = (MER.day + dt / 240 * (keys.KeyT || MER.fast ? 14 : 1)) % 1; MER.U.dayT.value = MER.day;
  const sP = clamp((MER.Z0 - (player.z + (SP ? 900 : 0))) / (MER.Z0 - MER.Z1), 0, 1), d = ((MER.day - sP * MER.U.lag.value) % 1 + 1) % 1;
  const amber = smooth(.58, .66, d) * (1 - smooth(.74, .8, d)), night = smooth(.72, .8, d) * (1 - smooth(.95, 1, d)) + (1 - smooth(0, .06, d)) * (d < .06 ? 1 : 0), dayK = 1 - night * .82;
  const lc = new THREE.Color(1, .97, .9).lerp(new THREE.Color(1, .62, .26), amber).multiplyScalar(3 * (1 - night * .8));

  const tint = new THREE.Color(1, 1, 1).lerp(new THREE.Color(1.15, .82, .58), amber);
  for (const U of [MER.U, MER.NU, ...MER.caps]) { U.dayK.value = dayK; U.nightK.value = night + amber * .3; U.tint.value.copy(tint); U.haze.value.set(0x9cb8c8).lerp(new THREE.Color(0xd8a878), amber).multiplyScalar(1 - night * .85); }
  scene.fog.color.copy(MER.U.haze.value); scene.background.copy(scene.fog.color);
  // night on the Floor: windows, lanterns, the Spine's work lights, the clouds catching the evening
  const lit = clamp(night + amber * .45, 0, 1); MER.lit = lit;
  if (MER.facades) for (const m of MER.facades) m.emissiveIntensity = .12 + lit * 1.25;
  if (MER.lanterns) for (const m of MER.lanterns) m.material.color.setRGB(.25 + lit * 2.6, .2 + lit * 1.6, .12 + lit * .7);
  if (MER.work) { MER.work.material.opacity = .15 + night * .85; MER.work.material.size = 2.2 + night * 1.6; }
  if (MER.streetLamps) MER.streetLamps.material.opacity = lit * .95 * (MER.hush ?? 1); if (MER.bridgeLamps) MER.bridgeLamps.material.opacity = lit; if (MER.capLamps) MER.capLamps.material.opacity = .2 + lit * .8;
  if (MER.trams) for (const t of MER.trams) { const span = t.z0 - t.z1, u = ((G.t * (t.far ? 22 : 16) / span + t.ph) % 1 + 1) % 1, z = t.dir > 0 ? t.z1 + u * span : t.z0 - u * span;
    if (t.far) { const r = MER.R - 2; t.g.position.set(Math.sin(t.th) * r, MER.R - Math.cos(t.th) * r, z); } else t.g.position.z = z; }
  if (MER.cloudM) for (const m of MER.cloudM) { m.color.setRGB(1, 1, 1).lerp(_cA.setRGB(1.1, .72, .48), amber).multiplyScalar(1 - night * .8); }
  if (!MW && !ST || MER.at) hemi.intensity = (MF || LM || MER.at ? 1.05 : 1.5) * dayK + .25, hemi.color.set(MF || LM || MER.at ? 0xe4eef2 : 0xfff2dc).lerp(new THREE.Color(0xffb070), amber), keyLight.intensity = (MF || LM || MER.at ? 2.7 : 1.25) * dayK, keyLight.color.set(0xfff0d4).lerp(_cA.set(0xffa860), amber);
  if (MER.lamps) for (const l of MER.lamps) l.material.color.setRGB(.19 + (night + amber * .6) * 2.6, .16 + (night + amber * .6) * 1.9, .12 + (night + amber * .6) * 1);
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

