// The title screen's backdrop: Meridian from space. A drum twenty kilometres long and six across, made of the six
// voyage hulls joined end to end, turning once every 116 seconds. Harbor fills the bottom of the view, blue and white
// and poisonous. The Berth Hall's great round window glows in the forward cap; the Listening's forty dishes trail
// past the aft cap; the Litter drifts behind. Drawn straight to the screen with no post chain, so it's cheap on phones.
import * as THREE from 'three';

const SPIN = (Math.PI * 2) / 116; // radians a second: once every 116 s, as on Meridian
const R = 30, LEN = 100;          // the drum: 6 km across, 20 km long (1 unit = 100 m)

function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const rand = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(318);

// the hull, unrolled: u runs round the drum, v along it. Six bands for six ships, each its own age of plate,
// patched over three generations, with hull ports in rows and the spoke-foot lights.
function hullMaps() {
  const W = 2048, H = 1024, tones = ['#77736a', '#6a6f72', '#7d7566', '#686660', '#72706b', '#7a7468'];
  const glow = document.createElement('canvas'); glow.width = W; glow.height = H; const g = glow.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const map = canvas(W, H, (x) => {
    for (let s = 0; s < 6; s++) { const y0 = s * H / 6, h = H / 6; x.fillStyle = tones[s]; x.fillRect(0, y0, W, h);
      // plates, then patches over the plates, then patches over the patches
      for (let gen = 0; gen < 3; gen++) for (let i = 0; i < 260 - gen * 70; i++) { const pw = 20 + rand() * (90 - gen * 20), ph = 10 + rand() * (40 - gen * 8), px = rand() * W, py = y0 + rand() * (h - ph);
        const l = (rand() - .5) * (gen === 2 ? 46 : 26); x.fillStyle = `rgba(${l > 0 ? '255,245,225' : '20,18,15'},${Math.abs(l) / 255 * 2.2})`; x.fillRect(px, py, pw, ph);
        x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = 1; x.strokeRect(px + .5, py + .5, pw, ph); }
      // where two ships were welded together: a heavy ring frame
      x.fillStyle = '#3c3a36'; x.fillRect(0, y0, W, 9); x.fillStyle = 'rgba(255,240,210,.18)'; x.fillRect(0, y0 + 9, W, 2);
      // rust and scorch from three hundred years of Litter
      for (let i = 0; i < 40; i++) { const r = 8 + rand() * 40, cx = rand() * W, cy = y0 + rand() * h, gr = x.createRadialGradient(cx, cy, 0, cx, cy, r);
        gr.addColorStop(0, rand() < .5 ? 'rgba(110,60,35,.35)' : 'rgba(25,22,20,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
      // hull ports: a few rows per ship, warm where someone has a light on
      for (let row = 0; row < 3; row++) { const py = y0 + h * (.25 + row * .25); for (let px = 0; px < W; px += 6 + rand() * 10) { if (rand() < .35) continue;
        x.fillStyle = '#1b1d20'; x.fillRect(px, py, 3, 3); if (rand() < .55) { g.fillStyle = rand() < .8 ? '#ffb85a' : '#d8f0ff'; g.globalAlpha = .5 + rand() * .5; g.fillRect(px, py, 3, 3); } } }
      // twelve spokes meet the hull in each ring: a lit collar at each
      for (let k = 0; k < 12; k++) { const px = (k + .5) * W / 12; g.globalAlpha = 1; g.fillStyle = '#ffcf7a'; g.fillRect(px - 2, y0 + 3, 4, 3); }
    }
  });
  const em = new THREE.CanvasTexture(glow); em.colorSpace = THREE.SRGBColorSpace; return { map, em };
}

// Harbor: sterile ocean, white cloud, a storm wall crossing the sea, the yellow-grey of the poison air at the limb
function harborMap() {
  return canvas(2048, 1024, (x, W, H) => {
    const sea = x.createLinearGradient(0, 0, 0, H); sea.addColorStop(0, '#c9d6de'); sea.addColorStop(.1, '#3c6f9a'); sea.addColorStop(.5, '#1f4f80'); sea.addColorStop(.9, '#3c6f9a'); sea.addColorStop(1, '#c9d6de');
    x.fillStyle = sea; x.fillRect(0, 0, W, H);
    // one ruined coast: where the Landing was
    x.fillStyle = '#7d7a62'; x.beginPath(); x.moveTo(1180, 380); for (let a = 0; a < 40; a++) x.lineTo(1180 + a * 9 + rand() * 18, 380 + Math.sin(a * .7) * 30 + rand() * 30); x.lineTo(1560, 560); x.lineTo(1180, 520); x.fill();
    // cloud bands and storm walls
    for (let i = 0; i < 700; i++) { const cx = rand() * W, cy = H * (.08 + rand() * .84), r = 10 + rand() * 70; const gr = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      const band = Math.abs(Math.sin(cy / H * Math.PI * 3.2)); gr.addColorStop(0, `rgba(236,240,244,${.08 + band * .3})`); gr.addColorStop(1, 'rgba(236,240,244,0)'); x.fillStyle = gr; x.beginPath(); x.ellipse(cx, cy, r * 2.6, r * .7, 0, 0, 7); x.fill(); }
    x.fillStyle = 'rgba(230,226,196,.55)'; for (let i = 0; i < 60; i++) { const cy = 610 + i * 1.2, cx = 300 + i * 14; x.beginPath(); x.ellipse(cx, cy, 120, 22, -.3, 0, 7); x.fill(); } // a storm wall
  });
}

export function start(ctx) {
  const { G, renderer, COARSE } = ctx;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x020306);
  const cam = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, 1, 40000);
  const sun = new THREE.DirectionalLight(0xfff2dc, 3.2); sun.position.set(-300, 220, 260); scene.add(sun);
  scene.add(new THREE.HemisphereLight(0x5a7fa8, 0x1a1410, .35));
  const shine = new THREE.DirectionalLight(0x6f95c8, .9); shine.position.set(60, -400, 120); scene.add(shine); // Harbor's blue light from below

  // stars
  { const n = COARSE ? 1400 : 2600, p = new Float32Array(n * 3), c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const v = new THREE.Vector3(rand() - .5, rand() - .5, rand() - .5).normalize().multiplyScalar(20000); p.set([v.x, v.y, v.z], i * 3); const b = .4 + rand() * .6; c.set([b, b * (.9 + rand() * .1), b * (.85 + rand() * .15)], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, fog: false }))); }

  // Harbor, huge and below, with a thin poison-yellow limb
  const PR = 3200, planet = new THREE.Mesh(new THREE.SphereGeometry(PR, 96, 64), new THREE.MeshStandardMaterial({ map: harborMap(), roughness: .85, metalness: 0 }));
  planet.position.set(0, -PR - 180, -500); planet.rotation.set(-1.355, .6, 0); scene.add(planet); // the equator tipped up toward us: open sea, cloud bands, the storm wall
  const limb = new THREE.Mesh(new THREE.SphereGeometry(PR * 1.008, 96, 64), new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 w = modelViewMatrix * vec4(position,1.); n = normalize(normalMatrix*normal); v = normalize(-w.xyz); gl_Position = projectionMatrix*w; }',
    fragmentShader: 'varying vec3 n; varying vec3 v; void main(){ float f = pow(1. - abs(dot(n, v)), 3.); gl_FragColor = vec4(vec3(.45,.62,.9)*f*.9 + vec3(.2,.17,.05)*f*f, f); }' }));
  limb.position.copy(planet.position); scene.add(limb);

  // Meridian
  const M = new THREE.Group(); M.position.set(0, 40, 0); M.rotation.set(.1, -.38, .2); scene.add(M);
  const drum = new THREE.Group(); M.add(drum); // this is the part that turns
  const { map, em } = hullMaps();
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(R, R, LEN, 96, 1, true), new THREE.MeshStandardMaterial({ map, emissiveMap: em, emissive: new THREE.Color(1.6, 1.25, .8), roughness: .7, metalness: .45 }));
  hull.rotation.z = Math.PI / 2; drum.add(hull);
  // weld rings between the six ships, standing proud of the hull
  const ringM = new THREE.MeshStandardMaterial({ color: 0x4a4740, roughness: .6, metalness: .6 });
  for (let s = 0; s <= 6; s++) { const r = new THREE.Mesh(new THREE.TorusGeometry(R + .5, s % 6 ? .55 : 1.1, 8, 96), ringM); r.rotation.y = Math.PI / 2; r.position.x = -LEN / 2 + s * LEN / 6; drum.add(r); }
  // end caps: the forward cap holds the Berth Hall's great window (the still view of Harbor, for the rich)
  const capTex = canvas(512, 512, (x, W) => { x.fillStyle = '#5d5a53'; x.fillRect(0, 0, W, W); for (let i = 0; i < 24; i++) { x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 2; x.beginPath(); x.arc(W / 2, W / 2, 30 + i * 10, 0, 7); x.stroke(); }
    for (let k = 0; k < 12; k++) { x.save(); x.translate(W / 2, W / 2); x.rotate(k * Math.PI / 6); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(-4, 40, 8, 210); x.restore(); } });
  for (const side of [-1, 1]) { const cap = new THREE.Mesh(new THREE.CircleGeometry(R, 96), new THREE.MeshStandardMaterial({ map: capTex, emissiveMap: capTex, emissive: new THREE.Color(.16, .15, .14), roughness: .8, metalness: .4 })); /* a little light off the planet, so the plates read in shadow */ cap.rotation.y = side * Math.PI / 2; cap.position.x = side * LEN / 2; drum.add(cap); }
  // the window: warm light behind old glass, held by a ring and twelve mullions (the Council's still view of Harbor)
  const winTex = canvas(512, 512, (x, W) => { const g = x.createRadialGradient(W / 2, W * .58, 10, W / 2, W / 2, W / 2); g.addColorStop(0, '#fff1cf'); g.addColorStop(.55, '#f2b866'); g.addColorStop(1, '#9a5a2a');
    x.fillStyle = g; x.fillRect(0, 0, W, W); x.strokeStyle = '#2a2420'; x.lineWidth = 10; x.beginPath(); x.arc(W / 2, W / 2, W * .3, 0, 7); x.stroke();
    for (let k = 0; k < 12; k++) { x.save(); x.translate(W / 2, W / 2); x.rotate(k * Math.PI / 6); x.fillStyle = '#2a2420'; x.fillRect(-4, W * .1, 8, W * .42); x.restore(); }
    x.fillStyle = '#2a2420'; x.beginPath(); x.arc(W / 2, W / 2, W * .1, 0, 7); x.fill();
    for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(40,28,20,.55)'; x.fillRect(W * (.32 + i * .04), W * .74, 5, 12 + (i % 3) * 3); } }); // a few people at the glass
  const win = new THREE.Mesh(new THREE.CircleGeometry(7, 64), new THREE.MeshBasicMaterial({ map: winTex })); win.rotation.y = Math.PI / 2; win.position.set(LEN / 2 + .05, 11, 0); drum.add(win);
  const winRim = new THREE.Mesh(new THREE.TorusGeometry(7.2, .6, 8, 64), ringM); winRim.rotation.y = Math.PI / 2; winRim.position.copy(win.position); drum.add(winRim);
  // the Spine: the zero-g axis, out through both caps. It doesn't turn with the drum on the outside (docks hold still)
  const spineM = new THREE.MeshStandardMaterial({ color: 0x8a857a, roughness: .5, metalness: .7 });
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, LEN + 34, 24), spineM); spine.rotation.z = Math.PI / 2; M.add(spine);
  const dock = new THREE.Mesh(new THREE.TorusGeometry(6, .7, 10, 40), spineM); dock.rotation.y = Math.PI / 2; dock.position.x = LEN / 2 + 13; M.add(dock);
  const beacons = []; for (const [x, c] of [[LEN / 2 + 16.5, 0xff4a3a], [LEN / 2 + 9, 0xffd27a], [-LEN / 2 - 16, 0xffd27a]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(.6, 10, 8), new THREE.MeshBasicMaterial({ color: c })); b.position.x = x; M.add(b); beacons.push(b); }
  // the Listening: forty dishes on booms past the aft cap. One is missing (Chapter One).
  const dishM = new THREE.MeshStandardMaterial({ color: 0xd8d4c8, roughness: .4, metalness: .5, side: THREE.DoubleSide }), boomM = new THREE.MeshStandardMaterial({ color: 0x55524c, roughness: .6, metalness: .6 });
  const listen = new THREE.Group(); listen.position.x = -LEN / 2 - 18; M.add(listen);
  for (let i = 0; i < 40; i++) { if (i === 23) continue; const a = i / 40 * Math.PI * 2, ring = i % 2 ? 9 : 14, bx = -(i % 2) * 5;
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, ring, 5), boomM); boom.position.set(bx, Math.cos(a) * ring / 2, Math.sin(a) * ring / 2); boom.rotation.x = a; listen.add(boom);
    const d = new THREE.Mesh(new THREE.SphereGeometry(1.6, 12, 6, 0, Math.PI * 2, 0, .7), dishM); d.position.set(bx - .6, Math.cos(a) * ring, Math.sin(a) * ring); d.rotation.z = Math.PI / 2; listen.add(d); }
  // the Litter, trailing behind
  { const n = 500, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([-LEN / 2 - 40 - rand() * 400, (rand() - .5) * 60 * (1 + rand()), (rand() - .5) * 90], i * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); M.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 1.2, sizeAttenuation: false, color: 0x8c8678 }))); }

  // ---- the opening: a short flight round Meridian before the title shows (once a session; any button, key or tap skips).
  // Three shots: along the turning hull; round to the forward cap and the Berth Hall's window; back and up until Harbor
  // fills the bottom of the frame, settling into the title's own drift. Positions are in Meridian's frame (x along the drum).
  const CINE = window.QB_CINE = { on: false, t: 0, len: 11.6 };
  const SHOTS = [
    { t0: 0, t1: 4.2, p0: [40, 41, 27], p1: [-8, 38, 31], q0: [-22, 20, -4], q1: [-62, 16, -6] },
    { t0: 4.2, t1: 7.8, p0: [112, 40, 62], p1: [96, 30, 44], q0: [44, 0, 0], q1: [48, 3, 0] },
    { t0: 7.8, t1: 11.6, p0: [74, 34, 74], p1: null, q0: [22, 0, 0], q1: null }];
  const LINES = [[.6, 4, 'Meridian. Six hundred thousand people, in six old ships welded end to end.'],
    [4.5, 7.6, 'They crossed ten light-years to live on the world below her.'],
    [8.1, 11.3, 'They gave up on it nearly three hundred years ago. It\'s called Harbor.']];
  const ease = k => k * k * (3 - 2 * k), V = (a) => M.localToWorld(new THREE.Vector3(...a)), _p = new THREE.Vector3(), _q = new THREE.Vector3();
  let capEl = null, barsEl = null, skipEl = null, fadeEl = null;
  function cineEnd() { if (!CINE.on) return; CINE.on = false; if (REC) REC.hush(.4); if (tapEl) tapEl.remove(); document.documentElement.classList.remove('cine');
    for (const el of [capEl, barsEl, skipEl]) el && el.remove(); if (fadeEl) { fadeEl.style.opacity = 0; setTimeout(() => fadeEl && fadeEl.remove(), 900); } }
  CINE.skip = cineEnd;
  // no browser lets a page make a sound before it's been touched, and this has a voice in it: so it waits to be touched, once
  const REC = window.QB_REC; let tapEl = null, wait = false; const spoken = new Set();
  const fit = () => { let t0 = 0; SHOTS.forEach((s, i) => { const d = REC ? REC.dur(LINES[i][2]) : 0, len = Math.max(s.t1 - s.t0, d ? d + 1.3 : 0); s.t0 = t0; s.t1 = t0 += len; if (d) { LINES[i][0] = s.t0 + .5; LINES[i][1] = s.t1 - .35; } }); CINE.len = t0; };
  const begin = () => { if (!wait) return; wait = false; CINE.t = 0; tapEl.classList.add('off'); setTimeout(() => tapEl.remove(), 1000); };
  const q = new URLSearchParams(location.search); let seen = false; try { seen = !!sessionStorage.getItem('qb-cine'); } catch (e) { }
  if (!seen && !q.has('nocine') && !q.has('auto') /* straight into the level: nothing may wait in front of it */ && G.phase === 'title') {
    CINE.on = true; try { sessionStorage.setItem('qb-cine', '1'); } catch (e) { }
    document.documentElement.classList.add('cine');
    const mk = (id, html) => { const el = document.createElement('div'); el.id = id; el.innerHTML = html; document.body.appendChild(el); return el; };
    barsEl = mk('cineBars', '<i></i><i></i>'); capEl = mk('cineCap', ''); skipEl = mk('cineSkip', matchMedia('(pointer: coarse)').matches ? 'Tap to skip' : 'Any button · skip'); fadeEl = mk('cineFade', '');
    // any key, click or tap skips; it doesn't also press whatever the title has focused
    if (REC && !REC.running()) REC.ready.then(j => { if (!j || !CINE.on || !REC.has(LINES[0][2])) return; for (const l of LINES) REC.prep('', l[2]); fit(); wait = true; tapEl = mk('cineTap', '<span>Tap to begin</span><small>Best with sound on</small>'); });
    const eat = e => { if (!CINE.on) return; if (wait) { e.preventDefault(); e.stopImmediatePropagation(); REC.wake(); for (const l of LINES) REC.prep('', l[2]); begin(); return; } e.preventDefault(); e.stopImmediatePropagation(); cineEnd(); };
    addEventListener('keydown', eat, { capture: true }); addEventListener('pointerdown', eat, { capture: true });
    addEventListener('gamepadconnected', () => CINE.on && !wait && cineEnd());
  } else document.documentElement.classList.remove('cine');

  // the drawing: while the title is up, this scene replaces the level's
  let t = 0, last = performance.now(), dive = null;
  ctx.TITLE_VIEW = () => {
    const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now; t += dt;
    drum.rotation.x += SPIN * dt; // the hull turns about the axis; the Spine and docks stay put
    beacons[0].visible = (t % 1.6) < .2;
    // a slow drift around her, never quite still
    const a = .12 + Math.sin(t * .03) * .1, wide = innerWidth / innerHeight < 1 ? 1.75 : 1;
    cam.position.set(Math.sin(a) * 260 * wide, 95 + Math.sin(t * .05) * 6, Math.cos(a) * 260 * wide);
    cam.lookAt(0, -10 * wide, 0);
    if (CINE.on) { // the opening flight, ending exactly where the drift above begins
      if (wait) CINE.t = 0; else CINE.t += dt; const ct = CINE.t, S = SHOTS.find(s => ct < s.t1) || SHOTS[2], k = ease(Math.min(1, Math.max(0, (ct - S.t0) / (S.t1 - S.t0))));
      if (S.p1) { _p.copy(V(S.p0)).lerp(V(S.p1), k); _q.copy(V(S.q0)).lerp(V(S.q1), k); }
      else { _p.copy(V(S.p0)).lerp(cam.position, k); _q.copy(V(S.q0)).lerp(new THREE.Vector3(0, -10 * wide, 0), k); }
      if (wide > 1) _p.sub(_q).multiplyScalar(wide).add(_q); // a phone held upright sees less side to side: stand further off
      cam.position.copy(_p); cam.lookAt(_q);
      // a quick dip to black at each cut
      const cut = SHOTS.slice(1).reduce((m, s) => Math.min(m, Math.abs(ct - s.t0)), 9); fadeEl.style.opacity = cut < .35 ? 1 - cut / .35 : ct < .6 ? 1 - ct / .6 : 0;
      const line = LINES.find(([a0, a1]) => ct > a0 && ct < a1); if (line && REC && !wait && !spoken.has(line[2])) { spoken.add(line[2]); REC.speak('', line[2]); } capEl.textContent = line ? line[2] : ''; capEl.classList.toggle('on', !!line);
      skipEl.classList.toggle('on', ct > .8);
      if (ct >= CINE.len) cineEnd();
    }
    if (dive) { // Play, for somebody who has never played: straight down through the cloud and into the fight
      dive.t += dt; const k = Math.min(1, dive.t / 1.25), c = planet.getWorldPosition(new THREE.Vector3()), r = (planet.geometry.parameters.radius || 1) * planet.getWorldScale(_q).x, d = cam.position.clone().sub(c), alt = d.length() - r;
      cam.position.copy(c).addScaledVector(d.normalize(), r + alt * (1 - .97 * k * k * k)); _q.set(0, -10 * wide, 0).lerp(c, Math.min(1, k * 1.6)); cam.lookAt(_q); cam.rotateZ(k * k * .5); dive.el.style.opacity = Math.max(0, (k - .45) / .5);
      if (k >= 1) { const D = dive; dive = null; D.done(); D.el.style.transition = 'opacity .5s'; requestAnimationFrame(() => requestAnimationFrame(() => { D.el.style.opacity = 0; })); setTimeout(() => D.el.remove(), 900); return true; } }
    cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
    renderer.setRenderTarget(null); renderer.render(scene, cam);
    return true;
  };
  document.documentElement.classList.add('title-space');
  window.QB_TITLE = { scene, cam, planet, M, dive(done) { if (dive) return; const el = document.createElement('div'); el.id = 'dive'; document.body.appendChild(el); dive = { t: 0, done, el }; } }; // for scripted checks
}
