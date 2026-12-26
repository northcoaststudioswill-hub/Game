// Night, light, colour (Vera). One rule: the town is dark blue, only four things are bright: thieves, ladder, gold, and whoever is in trouble. ?light=0 switches it all off.
import * as THREE from 'three';
export default G => {
  if (G.params.get('light') === '0') return null;
  const s = G.scene, P = G.P, Z = P.wall, root = new THREE.Group(), clamp = THREE.MathUtils.clamp, C = new THREE.Color(), M4 = new THREE.Matrix4(), QI = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(); root.name = 'light'; s.add(root);
  // a soft round light and a glint, both painted once
  const paint = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); f(x, n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const soft = paint(128, (x, n) => { const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.42)'); g.addColorStop(.7, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); });
  const star = paint(128, (x, n) => { const h = n / 2; for (const [w, l] of [[9, 62], [62, 9]]) { x.save(); x.translate(h, h); x.scale(w / 62, l / 62); const g = x.createRadialGradient(0, 0, 0, 0, 0, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-62, -62, 124, 124); x.restore(); } });
  const add = (map, o = 1) => new THREE.MeshBasicMaterial({ map, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), quad = new THREE.PlaneGeometry(1, 1);
  const many = (mat, n) => { const m = new THREE.InstancedMesh(quad, mat, n); m.frustumCulled = false; m.count = 0; m.setColorAt(0, C.set(0xffffff)); root.add(m); return m; };
  const calls = many(add(soft), 60), floor = many(add(soft), 60), glint = many(add(star), 60), halo = new THREE.Mesh(quad, add(soft, 0)); halo.frustumCulled = false; root.add(halo);
  floor.renderOrder = 2; glint.renderOrder = 8;
  // the moon: one big disc behind the roofs, and the light comes from where it stands
  const moon = new THREE.Mesh(new THREE.CircleGeometry(7.2, 48), new THREE.MeshBasicMaterial({ color: 0xfff3cf, fog: false })), glow = new THREE.Mesh(quad, add(soft, .5)); glow.material.color.set(0x9fb2ff); glow.scale.setScalar(46); moon.renderOrder = -2; glow.renderOrder = -1; root.add(glow, moon);
  s.background = new THREE.Color(0x141a3c); s.fog = new THREE.Fog(0x1b2350, 34, 120);
  // the edge of the picture falls away; it closes in when somebody is in trouble
  const rim = document.createElement('div'); rim.style.cssText = 'position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,rgba(6,8,30,0) 48%,rgba(6,8,30,.62) 100%);opacity:.8'; G.canvas.after(rim);
  let hemi = null, stone = [], wood = [], seen = new Set(), need = 0, fear = 0; const cold = new THREE.Color(0x9aa6d8), night = new THREE.Color(0x4a5490);
  function look() { // whatever the others hang into the scene: the still town is darkened, the ladder gets its own light
    s.traverse(o => { if (o.isHemisphereLight) hemi = o; const m = o.material; if (!m || seen.has(m)) return; seen.add(m); if (m.isMeshStandardMaterial && !m.emissiveIntensity * 0 && o.receiveShadow && !G.ladder?.getObjectById(o.id)) stone.push([m, m.color.clone()]); });
    G.ladder?.traverse(o => { if (o.material && !wood.includes(o.material)) { wood.push(o.material); o.material.color.set(0xffd890); o.material.emissive.set(0xffc060); o.material.emissiveIntensity = .55; o.receiveShadow = false; } });
  }
  const put = (m, i, x, y, z, w, h, hex, k, q = QI) => { m.setMatrixAt(i, M4.compose(V.set(x, y, z), q, SC.set(w, h, 1))); m.setColorAt(i, C.set(hex).multiplyScalar(k)); }, done = (m, n) => { m.count = n; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }, flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  return { frame(dt, real) {
    const S = G.S, L = S.lad, t = S.t, cam = G.camera; if (--need < 0) { need = 40; look(); }
    // fear: how near it is to going down. Slow to rise, slower to leave
    const up = S.seats.find(q => q.st === 'fly') || S.seats.find(q => q.st === 'climb'), lean = Math.hypot(...L.a), want = L.lost || up?.st === 'fly' ? 1 : up ? clamp((lean - .22) / .34, 0, 1) : 0; fear += (want - fear) * (1 - Math.exp(-(want > fear ? 7 : 2.4) * real));
    if (hemi) { hemi.color.set(0x8c9cf0); hemi.groundColor.set(0x2a2440); hemi.intensity = 1.02 - fear * .34; } if (G.moon) { G.moon.color.set(0xd6dcff); G.moon.intensity = 2.0 - fear * .85; }
    for (const [m, c] of stone) m.color.copy(c).multiply(C.copy(cold).lerp(night, fear)); for (const m of wood) m.emissiveIntensity = .5 + fear * .3;
    rim.style.opacity = (.7 + fear * .3).toFixed(2);
    // gold calls: its light lies on the wall round the window, the dearer the wider
    let n = 0; for (const w of S.windows) { if (n >= 60 || !(w.gold > 0 || w.lit)) continue; const k = w.lit ? .5 : .34 + Math.min(4, w.gold) * .07 + Math.sin(t * 2.1 + w.x) * .03; put(calls, n++, w.x, w.y - .1, Z + .32, 5.4, 6, w.lit ? 0xffe6b0 : 0xff9a2a, k * (1 - fear * .5)); } done(calls, n);
    // the coin, the cause of everything: a pool of light on the stones and a glint that jumps
    n = 0; let g = 0; for (const c of S.coins) { if (n >= 60) break; const low = c.y < .4; if (low) put(floor, n, c.x, .05, c.z, 2.6, 2.6, 0xffa524, .42 + .14 * Math.sin(t * 7 + n), flat); else put(floor, n, c.x, c.y, c.z - .15, 1.5, 1.5, 0xffa524, .28); n++; const b = Math.max(0, Math.sin(t * 4.4 + c.x * 3)) ** 5, w = .55 + b * .75; put(glint, g++, c.x + .12, c.y + .3, c.z + .2, w, w, 0xfff0b0, .12 + b * .6); } done(floor, n); done(glint, g);
    // whoever is in trouble stands before a light, everything else goes dark
    if (up) { halo.position.set(up.x, up.y + .6, Math.min(up.z, 0) - 1.1); const r = 7 + fear * 3; halo.scale.set(r, r, 1); halo.material.color.set(0xffdf9a).lerp(C.set(0xff7a4a), up.st === 'climb' ? fear * .6 : .25); } halo.material.opacity += ((up ? .13 + fear * .42 : 0) - halo.material.opacity) * (1 - Math.exp(-6 * real)); halo.visible = halo.material.opacity > .01;
    // the moon keeps its place in the picture, a little slower than the houses
    moon.position.set(cam.position.x * .82 + 9, 25 + cam.position.y * .35, -46); glow.position.copy(moon.position).setZ(-47); moon.scale.setScalar(1);
  } };
};
