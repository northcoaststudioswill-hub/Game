'use strict';
/* GODMODE.EXE: drawing the new tools' lasting effects (0.9): fires, falling meteors, the comet,
   the eclipse, the marker on the first person of a pair, and signs of fever and madness. */

const GR = { ready: false, fires: new Map(), S: null, ecl: 0 };
const _up = new THREE.Vector3(0, 1, 0), _gd = new THREE.Vector3(), _dk = new THREE.Color('#04050d');
const _cr = new THREE.Vector3(), _cu = new THREE.Vector3(), _cf = new THREE.Vector3();

function initGodRender() {
  GR.flameG = merge([P(cone(0.42, 1.3, 5), '#ff7a2a', 0, 0.65, 0), P(cone(0.28, 1.0, 5), '#ffb23d', 0.12, 0.55, 0.05), P(cone(0.16, 0.7, 4), '#ffe36e', -0.05, 0.4, -0.05)]);
  GR.meteorG = merge([P(ico(0.9, 0), '#ffe0a0'), P(cone(0.75, 6, 6), '#ff7a2a', 0, 3.2, 0), P(cone(0.4, 4, 5), '#ffd27a', 0, 2.2, 0)]);
  GR.meteors = [];
  for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(GR.meteorG, R.matGlow); m.visible = false; m.frustumCulled = false; R.scene.add(m); GR.meteors.push(m); }
  const tailM = new THREE.MeshBasicMaterial({ color: '#bfefff', transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false });
  GR.comet = new THREE.Group();
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, depthWrite: false }));
  const tail = new THREE.Mesh(new THREE.ConeGeometry(2.2, 48, 8, 1, true), tailM); tail.position.y = 24;
  GR.comet.add(head, tail); GR.comet.visible = false; GR.comet.traverse(o => { o.frustumCulled = false; o.renderOrder = 30; });
  R.scene.add(GR.comet);
  GR.pick = new THREE.Mesh(R.geo.ring, new THREE.MeshBasicMaterial({ color: '#ff5fd2', transparent: true, opacity: 0.95, depthWrite: false, depthTest: false }));
  GR.pick.visible = false; GR.pick.renderOrder = 13; R.scene.add(GR.pick);
  GR.ready = true;
}

function syncGod(S, dt) {
  if (!GR.ready) initGodRender();
  if (GR.S !== S) { GR.fires.forEach(m => R.scene.remove(m)); GR.fires.clear(); GR.S = S; GR.ecl = S.eclipseT > 0 ? 1 : 0; }
  const W = S.world, t = R.time;

  // fires
  const seen = new Set();
  for (const f of S.fires || []) {
    if (f.t <= 0) continue;
    seen.add(f.id);
    let m = GR.fires.get(f.id);
    if (!m) {
      m = new THREE.Mesh(GR.flameG, R.matGlow); m.frustumCulled = false;
      m.position.set(f.x, groundY(W, f.x, f.z) + (f.b ? 0.5 : 0.25), f.z); m.scale.setScalar(0.01);
      R.scene.add(m); GR.fires.set(f.id, m);
    }
    const k = Math.min(1, f.t / 4) * (f.b ? 1.7 : 1.15), fl = 1 + Math.sin(t * 13 + f.id) * 0.15;
    m.scale.set(k * fl, k * (1 + Math.sin(t * 9 + f.id * 2) * 0.25), k * fl);
    m.rotation.y = t * 2 + f.id;
    if (Math.random() < dt * (R.lowFx ? 3 : 8)) fxSpark(f.x, m.position.y + 1.1 * k, f.z, Math.random() < 0.55 ? '#ff9d3c' : '#6a6a7a', 1, 0.5, 2.6, 0.4, 1.3);
  }
  GR.fires.forEach((m, id) => { if (!seen.has(id)) { R.scene.remove(m); GR.fires.delete(id); } });

  // meteors on their way down
  const ms = S.meteors || [];
  for (let i = 0; i < GR.meteors.length; i++) {
    const mm = GR.meteors[i], m = ms[i];
    if (!m) { mm.visible = false; continue; }
    const gy = groundY(W, m.x, m.z), h = Math.max(0, m.t) / 1.4;
    mm.visible = true;
    mm.position.set(m.x + h * 16, gy + 0.5 + h * 50, m.z + h * 7);
    mm.quaternion.setFromUnitVectors(_up, _gd.set(16, 50, 7).normalize());
    if (Math.random() < 0.8) fxSpark(mm.position.x, mm.position.y, mm.position.z, '#ffb23d', 2, 0.6, 1, 0, 0.6);
  }

  // the comet crosses the sky while it lasts
  if (S.cometT > 0) {
    if (R.cometT0 === undefined || R.cometT0 === null || t - R.cometT0 > 14) R.cometT0 = t - (12 - S.cometT);
    const p = clamp((t - R.cometT0) / 12, 0, 1);
    GR.comet.visible = true;
    // it crosses the top of whatever the camera is looking at, far away, left to right
    const cam = R.camera, D = 220, hh = Math.tan(cam.fov * Math.PI / 360) * D, ww = hh * cam.aspect;
    _cr.setFromMatrixColumn(cam.matrixWorld, 0); _cu.setFromMatrixColumn(cam.matrixWorld, 1); _cf.setFromMatrixColumn(cam.matrixWorld, 2).negate();
    const sx = lerp(-1.3, 1.3, p) * ww, sy = (0.3 + Math.sin(p * Math.PI) * 0.1) * hh;
    GR.comet.position.copy(cam.position).addScaledVector(_cf, D).addScaledVector(_cr, sx).addScaledVector(_cu, sy);
    _gd.copy(_cr).multiplyScalar(-1).addScaledVector(_cu, 0.25).normalize();
    GR.comet.quaternion.setFromUnitVectors(_up, _gd);
    GR.comet.scale.setScalar(hh / 60);
  } else { GR.comet.visible = false; R.cometT0 = null; }

  // eclipse: the light drains out of the world
  GR.ecl = lerp(GR.ecl, S.eclipseT > 0 ? 1 : 0, Math.min(1, dt * 1.3));
  if (GR.ecl > 0.01) {
    const e = GR.ecl;
    R.sun.intensity *= 1 - 0.92 * e; R.hemi.intensity *= 1 - 0.78 * e;
    if (R.fogMat) R.fogMat.color.lerp(_dk, 0.8 * e);
    R.skyU.top.value.lerp(_dk, 0.9 * e); R.skyU.bot.value.lerp(_dk.set('#2a0f2e'), 0.75 * e); _dk.set('#04050d');
    R.stars.material.opacity = Math.max(R.stars.material.opacity, e * 0.95);
    R.fireLight.intensity = Math.max(R.fireLight.intensity, 26 * e);
  }

  // the first person of a pair, while you choose the second
  const po = R.pickId ? R.cit.get(R.pickId) : null;
  if (po) {
    GR.pick.visible = true;
    GR.pick.position.set(po.x, po.g.position.y + 0.12, po.z);
    GR.pick.scale.setScalar(0.95 + Math.sin(t * 7) * 0.1);
  } else GR.pick.visible = false;

  // fever and madness show
  if (Math.random() < dt * 4) for (const c of S.citizens) {
    if (!(c.sick > 0) && !(c.madT > 0)) continue;
    const o = R.cit.get(c.id);
    if (!o || Math.random() > 0.35) continue;
    fxSpark(o.x, o.g.position.y + 1.5, o.z, c.sick > 0 ? '#9be05a' : '#ff5fd2', 1, 0.4, 0.8, 0.3, 1.1);
  }
}
