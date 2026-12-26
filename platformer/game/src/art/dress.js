// Set dressing per level: small scatter on the ground, ships and whales in the sky-sea, light shafts, drifting motes, the dune sea below, the goal beacon.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { U, rng, COMMON } from './shared.js';
import { material } from './materials.js';
import { geo, shipParts, merge, sweep, prop } from './props.js';
import { buildGlass } from './cathedral.js';

const N = { low: .4, medium: .75, high: 1 };
const RECIPES = {
  mesas: { floor: 'sand', ships: 5, whales: 3, scatter: [['grass', 'coral_b', 900, .7, 1.5, { sway: .6, two: 1 }], ['grass', 'coral_c', 420, .6, 1.2, { sway: .6, two: 1 }], ['anemone', 'coral_c', 90, .8, 1.5, { sway: .5 }], ['anemone', 'coral_b', 70, .8, 1.6, { sway: .5 }], ['coral_fan', 'coral_c', 60, .8, 1.5, { sway: .18, two: 1, edge: 1 }], ['coral_branch', 'coral_a', 60, .7, 1.4, { edge: 1 }], ['coral_tube', 'coral_b', 55, .6, 1.1, { edge: 1, two: 1 }], ['shell', 'shell', 90, .7, 1.4, {}], ['starfish', 'coral_a', 70, .7, 1.4, { flat: 1 }]] },
  wrecks: { floor: 'sand', ships: 7, whales: 2, scatter: [['grass', 'coral_b', 700, .7, 1.4, { sway: .6, two: 1 }], ['anemone', 'coral_a', 90, .8, 1.5, { sway: .5 }], ['coral_branch', 'coral_c', 60, .7, 1.4, { edge: 1 }], ['coral_shelf', 'coral_b', 40, .7, 1.2, { edge: 1 }], ['shell', 'shell', 80, .7, 1.4, {}], ['starfish', 'coral_a', 70, .7, 1.4, { flat: 1 }]] },
  cathedral: { floor: 'sand', ships: 2, whales: 3, scatter: [['grass', 'kelp', 720, .9, 2.0, { sway: .6, two: 1 }], ['anemone', 'coral_c', 55, .9, 1.7, { sway: .5 }], ['coral_fan', 'coral_b', 36, .9, 1.8, { sway: .18, two: 1, edge: 1 }], ['coral_tube', 'coral_c', 26, .7, 1.2, { edge: 1, two: 1 }], ['shell', 'shell', 70, .7, 1.3, {}]] },
  hermit: { floor: 'sand', ships: 6, whales: 2, scatter: [['grass', 'coral_c', 400, .7, 1.5, { sway: .6, two: 1 }], ['coral_branch', 'coral_b', 50, .8, 1.8, { edge: 1 }], ['anemone', 'coral_a', 60, .9, 1.6, { sway: .5 }], ['shell', 'shell', 80, .7, 1.4, {}]] },
};
RECIPES.deep = { floor: 'sand', ships: 0, whales: 0, scatter: [['anemone', 'coral_b', 110, .8, 1.8, { sway: .5 }], ['anemone', 'coral_c', 110, .8, 1.8, { sway: .5 }], ['grass', 'coral_b', 420, .7, 1.6, { sway: .6, two: 1 }], ['coral_tube', 'coral_c', 60, .7, 1.4, { edge: 1, two: 1 }], ['coral_fan', 'coral_b', 60, .9, 2, { sway: .18, two: 1, edge: 1 }], ['coral_branch', 'coral_a', 40, .7, 1.5, { edge: 1 }], ['shell', 'shell', 60, .7, 1.4, {}]] };
RECIPES.arena = RECIPES.mesas;

export function createDress(G) {
  const _ax = new THREE.Vector3(), root = new THREE.Group(); root.name = 'dress'; G.scene.add(root);
  let chunks = [], whales = [], shafts = null, motes = null, beacon = null, surface = null, bob = [];
  const shaftGeo = new THREE.PlaneGeometry(1, 1, 1, 6).translate(0, -.5, 0), dummy = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), n = new THREE.Vector3(), q = new THREE.Quaternion();
  const shaftMat = new THREE.ShaderMaterial({
    uniforms: { ...U, uCol: { value: new THREE.Color() }, uA: { value: .13 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    vertexShader: `varying vec2 vU; varying float vF, vS; uniform vec3 skSun; void main() { vU = uv; vec3 b = instanceMatrix[3].xyz; float w = instanceMatrix[0].x, l = instanceMatrix[1].y; vS = instanceMatrix[2].z;
      vec3 ax = normalize(vec3(skSun.x, max(skSun.y, .85), skSun.z)), p = b + ax * position.y * l; vec3 s = normalize(cross(ax, cameraPosition - b)); p += s * position.x * w * (1.15 - .5 * uv.y); vF = smoothstep(18., 60., distance(cameraPosition.xz, b.xz + ax.xz * position.y * l)); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `varying vec2 vU; varying float vF, vS; uniform vec3 uCol; uniform float uA, skTime; uniform sampler2D skNoise; void main() { float x = (vU.x - .5) * 2., e = 1. - x * x; e *= e * e; float r = texture2D(skNoise, vec2(x * .16 + vS, skTime * .02 + vS * 3.)).r; r = smoothstep(.38, .72, r); float a = e * r * vF * smoothstep(.12, .8, vU.y) * (1.1 - vU.y * .2);
      gl_FragColor = vec4(uCol * a * uA, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  const beaconMat = new THREE.ShaderMaterial({ uniforms: { ...U, uCol: { value: new THREE.Color('#ffe9b0') } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    vertexShader: `varying vec2 vU; varying vec3 vN, vW; void main() { vU = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec2 vU; varying vec3 vN, vW; uniform vec3 uCol; uniform float skTime; uniform sampler2D skNoise; void main() { vec3 v = normalize(cameraPosition - vW); float f = pow(abs(dot(vN, normalize(vec3(v.x, 0., v.z)))), 2.2), d = distance(cameraPosition.xz, vW.xz); float r = texture2D(skNoise, vec2(vU.x * .8, vU.y * .12 + skTime * .015)).r; float a = f * (.45 + r) * smoothstep(0., .25, vU.y) * smoothstep(35., 110., d) * .22; gl_FragColor = vec4(uCol * a, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  const whaleMat = new THREE.ShaderMaterial({ uniforms: { ...U, uCol: { value: new THREE.Color() }, uSea: { value: new THREE.Color() }, fogColor: { value: new THREE.Color() }, fogNear: { value: 1 }, fogFar: { value: 1 } }, transparent: true, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vN, vW; uniform float skTime; attribute float dummy; void main() { vec3 p = position; float ph = modelMatrix[3].x * .05; float k = smoothstep(4., -10., p.z); p.y += sin(skTime * .9 + ph + p.z * .28) * k * 1.5; float w = smoothstep(2.4, 6., abs(p.x)) * step(0., p.z); p.y += sin(skTime * .7 + ph) * w * 1.1; vec4 W = modelMatrix * vec4(p, 1.); vW = W.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * W; }`,
    fragmentShader: `varying vec3 vN, vW; uniform vec3 uCol, uSea; ${COMMON} void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vW); float below = smoothstep(4., -3., vW.y - skCauP.w); vec3 c = mix(uCol, mix(uCol * 1.8, uSea * .75, .5 - .5 * n.y), .6) ; c += skHorSun * pow(1. - abs(dot(n, v)), 3.) * .25 * below + uSea * skCaustic(vW) * .12; float d = distance(vW, cameraPosition); float f = 1. - exp(-max(0., d - 120.) * .0014); float a = mix(.62, .97, below); gl_FragColor = vec4(mix(c, skHaze(vec3(-v.x, .03, -v.z)), f), a * (1. - f * .5));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  const surfMat = new THREE.ShaderMaterial({ uniforms: { ...U, uSea: { value: new THREE.Color() }, uBright: { value: new THREE.Color() } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    vertexShader: `varying vec3 vW; uniform float skTime; void main() { vec4 w = modelMatrix * vec4(position, 1.); w.y += sin(w.x * .21 + skTime) * .25 + sin(w.z * .17 + skTime * 1.3) * .25; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vW; uniform vec3 uSea, uBright; ${COMMON} void main() { float d = distance(vW.xz, cameraPosition.xz); vec2 p = vW.xz * .05; float c = min(texture2D(skCau, p + skTime * .02).r, texture2D(skCau, p.yx * 1.2 - skTime * .017).r) * 4.; vec3 v = normalize(cameraPosition - vW); float fr = pow(1. - abs(v.y), 3.); float a = (.16 + fr * .55 + c * c * .3) * (1. - smoothstep(60., 190., d)); gl_FragColor = vec4(uSea * .9 + uBright * c * c * .5, clamp(a, 0., .95));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });

  const colMat = new THREE.ShaderMaterial({ uniforms: { ...U, uT: { value: 0 }, uSea: surfMat.uniforms.uSea, uBright: surfMat.uniforms.uBright }, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    vertexShader: `varying vec2 vU; varying vec3 vN, vW; varying float vTip; uniform float uT, skTime; void main() { vU = uv; vec3 b = instanceMatrix[3].xyz; float w = instanceMatrix[0].x, l = instanceMatrix[1].y, delay = instanceMatrix[2].z; float fall = clamp((uT - delay) / .55, 0., 1.); fall *= fall; float s = 1. - uv.y; float R = w * (1. + .5 * pow(s, 8.) + .6 * pow(uv.y, 10.) + .08 * sin(s * 40. - skTime * 14. + b.x)); vTip = step(delay, uT) * (1. - smoothstep(delay + 2.2, delay + 3.4, uT)); R *= .3 + .7 * vTip; vec3 p = vec3(position.x * R, -s * l * fall, position.z * R) + b; vW = p; vN = vec3(position.x, 0., position.z); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `varying vec2 vU; varying vec3 vN, vW; varying float vTip; uniform vec3 uSea, uBright; ${COMMON} void main() { if (vTip < .02) discard; float a = texture2D(skNoise, vec2(vU.y * .55 + skTime * .55, vU.x * 1.)).g, b = texture2D(skNoise, vec2(vU.y * 1.1 + skTime * .9, vU.x * 2. + .3)).g; vec3 v = normalize(cameraPosition - vW); float f = 1. - abs(dot(normalize(vN), v)); float foam = smoothstep(.5, .78, a * .6 + b * .45 + f * .22 + smoothstep(.12, 0., vU.y) * .5); vec3 c = mix(uSea * 1.1, uBright * 1.3, foam) + skSunCol * pow(f, 3.) * .35; gl_FragColor = vec4(c, clamp(.42 + foam * .5 + f * .2, 0., 1.) * vTip);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  let cols = null, fish = null, pool = null; const waterMat = new THREE.ShaderMaterial({ uniforms: { ...U, uSea: surfMat.uniforms.uSea, uBright: surfMat.uniforms.uBright, uDeep: { value: new THREE.Color() } }, side: THREE.DoubleSide, transparent: true, fog: false, vertexShader: surfMat.vertexShader,
    fragmentShader: `varying vec3 vW; uniform vec3 uSea, uBright, uDeep; ${COMMON} void main() { vec2 p = vW.xz * .06; float n = texture2D(skNoise, p * .7 + skTime * .03).r; float c = min(texture2D(skCau, p + n * .1 + skTime * .03).r, texture2D(skCau, p.yx * 1.2 - skTime * .025).r) * 4.2; vec3 v = normalize(cameraPosition - vW); float fr = pow(1. - abs(v.y), 3.); vec3 col = mix(uDeep, uSea, .35 + n * .6) + uBright * (c * c * .45 + smoothstep(.62, .75, n) * .25); col = mix(col, skHaze(vec3(-v.x, .05, -v.z)), clamp(fr * .5 + skFogAmt(vW) * .8, 0., 1.)); gl_FragColor = vec4(col, .9);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  function motesFor(count) { const g = new THREE.BufferGeometry(), p = new Float32Array(count * 3), r = rng(5); for (let i = 0; i < count * 3; i++) p[i] = r(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.ShaderMaterial({ uniforms: { ...U, uH: { value: 700 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      vertexShader: `uniform float skTime, uH; varying float vA; void main() { vec3 b = vec3(46., 24., 46.), o = cameraPosition - b * .5; vec3 w = position * b + vec3(sin(skTime * .2 + position.y * 40.), -skTime * .35, cos(skTime * .17 + position.x * 40.)) * vec3(1.2, 1., 1.2); w = o + mod(w - o, b); vec4 v = viewMatrix * vec4(w, 1.); float d = -v.z; vA = smoothstep(1., 5., d) * smoothstep(25., 12., d) * (.35 + .65 * pow(.5 + .5 * sin(skTime * (.6 + position.z) + position.x * 90.), 3.)); gl_PointSize = clamp(uH * (.012 + .02 * fract(position.x * 71.)) / max(d, .5), 1., 9.); gl_Position = projectionMatrix * v; }`,
      fragmentShader: `varying float vA; uniform vec3 skSunCol; void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(skSunCol * vA * smoothstep(.5, .1, d) * .7, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }` });
    const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 9; return o; }

  const api = {
    warmList() { const b = new THREE.BoxGeometry(.01, .01, .01), m = [colMat, waterMat, surfMat, whaleMat, beaconMat].map(x => x === colMat ? new THREE.InstancedMesh(b, x, 1) : new THREE.Mesh(b, x)); m.push(...buildGlass().children); return m; },
    clear() { for (const c of [...root.children]) { root.remove(c); if (c.isInstancedMesh) c.dispose(); c.traverse(o => o.geometry?.dispose()); } chunks = []; whales = []; bob = []; shafts = beacon = surface = cols = fish = pool = null; },
    water(y) { if (y == null) { if (pool) pool.visible = false; return; } if (!pool) { pool = new THREE.Mesh(surface.geometry, waterMat); pool.scale.set(1.6, 1, 1.6); pool.renderOrder = 4; root.add(pool); } pool.visible = true; pool.position.y = y; },
    columns(pos, top) {
      const n = 13, r = rng(4); colMat.uniforms.uT.value = 0; cols = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 20, 24, true), colMat, n); cols.frustumCulled = false; cols.renderOrder = 7; cols.userData.hits = [];
      for (let i = 0; i < n; i++) { const a = i * 2.399 + .4, d = i ? 24 + (i % 4) * 9 : 0, w = i ? 1.6 + r() * 2.2 : 5, x = pos.x + Math.cos(a) * d, z = pos.z + Math.sin(a) * d, delay = i ? .5 + i * .24 : .15; dummy.position.set(x, top, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(w, top - pos.y + 6, delay); dummy.updateMatrix(); cols.setMatrixAt(i, dummy.matrix); cols.userData.hits.push([delay + .5, new THREE.Vector3(x, pos.y, z), w]); } root.add(cols);
      const fg = new THREE.ConeGeometry(.16, .8, 5).rotateX(Math.PI / 2).scale(.5, 1.2, 1), tail = new THREE.ConeGeometry(.2, .3, 4).rotateX(-Math.PI / 2).scale(.25, 1.2, 1).translate(0, 0, -.5), m = 260; fish = new THREE.InstancedMesh(mergeGeometries([fg, tail]), new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#ff9a6a', emissiveIntensity: .35, fog: true }), m); fish.userData.f = Array.from({ length: m }, (_, i) => { const s = i % 5; return [r() * .9 + s * 1.3, 13 + s * 5 + r() * 5, 5 + s * 3.5 + r() * 4, .32 + r() * .06, r() * 6, .8 + r() * .8]; }); fish.position.copy(pos); fish.frustumCulled = false; fish.visible = false; root.add(fish); for (let i = 0; i < m; i++) fish.setColorAt(i, new THREE.Color(['#ff9d7a', '#ffe08a', '#7af0d8', '#f7a0d0', '#fff2dc'][i % 5]));
    },
    beacon(pos) { api._goal = pos.clone ? pos.clone() : new THREE.Vector3(...pos); },
    build(level, M) {
      const goal = api._goal; api._goal = null; api.clear(); const R = RECIPES[level.mood] || RECIPES[level.id] || RECIPES.mesas, k = N[G.quality] ?? 1, r = rng(level.id.length * 97 + 5), sea = U.skCauP.value.w;
      const box = new THREE.Box3(); for (const c of level.colliders) { if (!c.geometry.boundingBox) c.geometry.computeBoundingBox(); box.union(c.geometry.boundingBox.clone().applyMatrix4(c.matrixWorld)); }
      const cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2, sx = box.max.x - box.min.x, sz = box.max.z - box.min.z;
      scatter(level, R, k, r, box); U.skGlassOn.value = level.id === 'cathedral' ? 1 : 0; if (level.id === 'cathedral') { root.add(buildGlass(level.windows)); banners(level); facade(r); } if (level.id === 'hermit') root.add(city(r));
      // the dune sea the whole country stands in
      if (!level.noFloor) { const g = new THREE.PlaneGeometry(1600, 1600, 64, 64).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, Math.sin(x * .021 + Math.sin(z * .013) * 2) * 7 + Math.sin(z * .034 + x * .011) * 4); } g.computeVertexNormals(); const f = new THREE.Mesh(g, material(R.floor)); f.position.set(cx, Math.min(level.killY ?? -20, box.min.y + 4) - 16, cz); f.receiveShadow = false; f.name = 'dunesea'; root.add(f); }
      // ships still afloat on a sea that fell upward: they hang keel-up, masts down
      const spots = []; for (let i = 0; i < R.ships; i++) { const L = 34 + r() * 22, a = i / R.ships * 6.283 + r() * .7, d = Math.max(sx, sz) * .32 + 30 + r() * 70; spots.push([cx + Math.cos(a) * d, cz + Math.sin(a) * d, L, r() * 6.28, i]); }
      const sp = level.spawn.pos, gl = goal || new THREE.Vector3(cx, 0, cz), dx = gl.x - sp.x, dz = gl.z - sp.z; [[.42, 34, 46, .9], [.8, -58, 54, 2.2], [.22, -46, 34, .3]].forEach(([f, side, L, yaw], i) => { if (!spots[i]) return; const l = Math.hypot(dx, dz) || 1; spots[i] = [sp.x + dx * f - dz / l * side, sp.z + dz * f + dx / l * side, L, yaw + Math.atan2(dx, dz), i]; });
      for (const [x, z, L, yaw, i] of spots) { const s = shipParts(30, 3 + i % 2, .05, 2 + i % 2), g = new THREE.Group(); for (const [ge, m] of [[s.hull, material('wood')], [s.frame, material('wood_dark')], [s.sail, material('shell', { side: THREE.DoubleSide })]]) { const o = m.side === THREE.DoubleSide ? new THREE.InstancedMesh(ge, m, 1) : new THREE.Mesh(ge, m); if (o.isInstancedMesh) o.setMatrixAt(0, new THREE.Matrix4()); g.add(o); } g.scale.setScalar(L / 30); g.position.set(x, sea + .5, z); g.rotation.set(Math.PI + (r() - .5) * .16, yaw, (r() - .5) * .2); root.add(g); bob.push({ g, y: sea - 1.2, p: r() * 6, rx: g.rotation.x, rz: g.rotation.z }); }
      whaleMat.uniforms.uCol.value.set(M.whale); whaleMat.uniforms.uSea.value.set(M.sea);
      for (let i = 0; i < R.whales; i++) { const o = new THREE.Mesh(geo('whale'), whaleMat); o.name = 'whale'; o.renderOrder = 6; o.frustumCulled = false; const s = 1.6 + r() * 1.6; o.scale.setScalar(s); root.add(o); whales.push({ o, s, R: 60 + i * 46 + r() * 20, a: r() * 6.28, v: (.028 + r() * .016) * (i % 2 ? -1 : 1), y: sea + 3 + i * 2, cx: sp.x + dx * .5, cz: sp.z + dz * .5, dive: 14 + i * 9 }); }
      const ww = Math.max(sx, 170), wd = Math.max(sz, 170), ns = M.dark ? 1 : Math.max(4, Math.round(Math.min(20, ww * wd / 2600) * k * (G.quality === 'low' ? .6 : 1))); shafts = new THREE.InstancedMesh(shaftGeo, shaftMat, ns); shaftMat.uniforms.uCol.value.set(M.shafts); shafts.frustumCulled = false; shafts.renderOrder = 8; for (let i = 0; i < ns; i++) { const x = cx + (r() - .5) * ww, z = cz + (r() - .5) * wd, S = _ax.copy(U.skSun.value).setY(Math.max(U.skSun.value.y, .85)).normalize(); dummy.position.set(x + S.x / S.y * sea, sea, z + S.z / S.y * sea); dummy.rotation.set(0, 0, 0); dummy.scale.set((5 + r() * 12) * (M.shaftW || 1), sea / S.y * (.9 + r() * .3), r() * 10); dummy.updateMatrix(); shafts.setMatrixAt(i, dummy.matrix); } shafts.count = M.dark ? 0 : ns; root.add(shafts);
      motes = motesFor(Math.round(420 * k)); motes.material.uniforms.uH.value = innerHeight; root.add(motes);
      surface = new THREE.Mesh(new THREE.PlaneGeometry(420, 420, 60, 60).rotateX(-Math.PI / 2), surfMat); surface.renderOrder = 7; surface.visible = false; surfMat.uniforms.uSea.value.set(M.sea); surfMat.uniforms.uBright.value.set(M.bright); root.add(surface);
      if (goal) { const h = sea - goal.y, c = new THREE.CylinderGeometry(15, 7, h, 28, 1, true).translate(0, h / 2, 0); beacon = new THREE.Mesh(c, beaconMat); beaconMat.uniforms.uCol.value.set(M.shafts); beacon.position.copy(goal); beacon.renderOrder = 8; root.add(beacon); }
      root.updateMatrixWorld(true);
    },
    frame(dt, dtReal) {
      const t = G.time.t, sea = U.skCauP.value.w; whaleMat.uniforms.uSea.value.copy(G.art.skyU.uSea.value); surfMat.uniforms.uSea.value.copy(G.art.skyU.uSea.value); surfMat.uniforms.uBright.value.copy(G.art.skyU.uBright.value); waterMat.uniforms.uDeep.value.copy(G.art.skyU.uDeep.value);
      if (cols) { const T = colMat.uniforms.uT.value += dtReal; cols.visible = T < 7; for (const h of cols.userData.hits) if (h[0] < T) { h[0] = 99; G.fx?.burst?.('splash', h[1], { scale: 1 + h[2] * .5 }); G.cam?.shake?.(.15 + h[2] * .05, .25); }
        fish.visible = sea < G.camera.position.y; if (fish.visible) { fish.userData.f.forEach((f, i) => { const a = f[0] + T * f[3], y = f[2] + Math.sin(T * .8 + f[4]) * .8; dummy.position.set(Math.cos(a) * f[1], y, Math.sin(a) * f[1]); dummy.rotation.set(0, -a + Math.sin(T * 9 + f[4]) * .18, 0); dummy.scale.setScalar(f[5]); dummy.updateMatrix(); fish.setMatrixAt(i, dummy.matrix); }); fish.instanceMatrix.needsUpdate = true; } }
      if (!whales.length && !bob.length) return;
      for (const w of whales) { w.a += w.v * dt; const o = w.o, d = Math.sin(t * .11 + w.dive); o.position.set(w.cx + Math.cos(w.a) * w.R, sea + 2.5 * w.s - Math.max(0, d - .35) * 6.5 * w.s, w.cz + Math.sin(w.a) * w.R); o.rotation.set(-Math.cos(t * .11 + w.dive) * .10 * (d > .2 ? 1 : 0), -w.a + (w.v > 0 ? 0 : Math.PI), Math.PI, 'YXZ');
        const T4 = U.skTide.value; if (T4.z > .8 || w.k) { w.k = Math.min(1, Math.max(0, (w.k || 0) + (T4.z > .8 ? dt / 3.5 : -dt))); const e = w.k * w.k * (3 - 2 * w.k); o.position.y = o.position.y * (1 - e) + (T4.x - 1.4 * w.s + Math.sin(t * .5 + w.dive) * 1.6 * w.s) * e; o.rotation.z = Math.PI * (1 - e); o.rotation.x = Math.cos(t * .5 + w.dive) * -.16 * e; } }
      if (G.game?.state === 'title' && whales[0]) { // on the title a whale crosses low over the arch, in front of the bright eye
        const w = whales[0], k = ((t + 6) % 46) / 46, sp = G.game.level.spawn.pos; w.o.position.set(sp.x + 75 - k * 150, sea + 1.5 - Math.sin(k * Math.PI) * 9, sp.z - 78); w.o.rotation.set(Math.cos(k * Math.PI) * .12, -Math.PI / 2, Math.PI, 'YXZ'); w.o.scale.setScalar(2.7); } else if (whales[0]) whales[0].o.scale.setScalar(whales[0].s);
      const T4 = U.skTide.value, gl = G.art.skyU.uGoal.value, hole = T4.z > .001 ? 46 * T4.z + 1500 * T4.z ** 4 : 0;
      for (const b of bob) { // where the sea overhead is gone, its ships come down, turn over and float beside you (HIGH TIDE)
        const home = hole && Math.hypot(b.g.position.x - gl.x, b.g.position.z - gl.z) < hole ? 1 : 0; b.k = Math.min(1, Math.max(0, (b.k || 0) + (home ? dt / 5 : -dt / 2.5))); const k = b.k, e = k * k * (3 - 2 * k), f = k * k;
        b.g.position.y = (sea - 1.2) * (1 - f) + (T4.x + .9) * f + Math.sin(t * .5 + b.p) * .7; b.g.rotation.x = b.rx * (1 - e) + Math.sin(t * .37 + b.p) * .035; b.g.rotation.z = b.rz + Math.sin(t * .43 + b.p) * .045; }
      const c = G.camera.position; if (surface) { surface.visible = U.skTide.value.z < .6 && c.y > sea - 12 && c.y < G.art.skyU.uAir.value; surface.position.set(Math.round(c.x / 7) * 7, sea, Math.round(c.z / 7) * 7); } if (shafts) shafts.visible = c.y < sea; if (beacon) beacon.visible = c.y < sea;
    },
    cull(cam) { for (const c of chunks) c.o.visible = Math.hypot(Math.max(0, Math.abs(c.x - cam.position.x) - 25), Math.max(0, Math.abs(c.z - cam.position.z) - 25)) < c.far; },
  };

  // the outside of the cathedral: pilasters, string courses, a carved cornice, blind niches and creepers. Shallow relief, no collision needed.
  function facade(r) {
    const st = [], dk = [], b = (l, w, h, d, x, y, z) => l.push(new THREE.BoxGeometry(w, h, d).translate(x, y, z)), F = 27.35, M4 = new THREE.Matrix4();
    for (const x of [-15.2, -8.6, 8.6, 15.2]) { b(st, 1.5, 27, .7, x, 17.5, F); b(st, 2.1, 1, 1, x, 4.6, F); b(st, 2.1, .8, 1, x, 31.2, F); st.push(new THREE.ConeGeometry(.95, 3.4, 4).rotateY(Math.PI / 4).translate(x, 33.2, F)); }
    for (const y of [15.6, 32]) for (const s of [-1, 1]) b(st, 7.2, .7, .8, s * 12, y, F); for (let i = 0; i < 9; i++) { const x = -8 + i * 2; if (Math.abs(x) > 1) { b(st, 1.1, .5, .6, x, 34.4 + (8 - Math.abs(x)) * .55, F); } }
    for (const s of [-1, 1]) for (const y of [6.2]) { const x = s * 12; b(dk, 3.4, 6.4, .25, x, y + 3.2, F - .1); b(st, .5, 7, .7, x - 2, y + 3.4, F); b(st, .5, 7, .7, x + 2, y + 3.4, F); st.push(new THREE.CylinderGeometry(2.25, 2.25, .7, 3, 1).rotateX(Math.PI / 2).rotateZ(Math.PI).scale(1, .7, 1).translate(x, y + 7.8, F));
      st.push(new THREE.CylinderGeometry(.5, .85, 3.6, 9).translate(x, y + 2.2, F + .1), new THREE.SphereGeometry(.42, 10, 8).translate(x, y + 4.4, F + .1), new THREE.CylinderGeometry(.3, .72, .62, 10).translate(x, y + 4.75, F + .1)); }   // two worn saints with bells for hats
    // side walls of the nave: buttress strips between the windows and a course under the sills
    for (const s of [-1, 1]) { b(st, .5, .6, 82, s * 14.95, 11.4, -15); b(st, .5, .6, 82, s * 14.95, 26.6, -15); for (let i = 0; i < 9; i++) b(st, .7, 24, 1.3, s * 15.05, 14.5, 22 - i * 10); }
    const a = new THREE.Mesh(merge(st), material('stone_trim')), d = new THREE.Mesh(merge(dk), material('stone')); a.castShadow = true; a.receiveShadow = d.receiveShadow = true; root.add(a, d);
    // creepers: curtains of leaves hanging flat on a wall
    const V = (x, y, z) => new THREE.Vector3(x, y, z), curtain = seed => { const q = rng(seed), P = [], N = []; for (let k = 0; k < 6; k++) { let x = (q() - .5) * 3.4, y = 0; const len = 5 + q() * 8; while (y > -len) { const z = .12 + q() * .22, w = .26 + q() * .3, h = .42 + q() * .35, t = (q() - .5) * .9, c = Math.cos(t), s = Math.sin(t), v = [[0, .1], [-w, -h * .45], [0, -h * 1.35], [w, -h * .45]].map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]); P.push(...v[0], z, ...v[1], z * .5, ...v[2], z + .1, ...v[0], z, ...v[2], z + .1, ...v[3], z * .5); for (let i = 0; i < 6; i++) N.push((i % 3 - 1) * .3, .35, .9); y -= .3 + q() * .14; x += (q() - .5) * .3; } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g; };
    const at = [[-17.2, 33, 27.4, 0, 1.3], [-10.4, 33.5, 27.6, 0, .9], [6.8, 40, 27.4, 0, .8], [13.5, 31.5, 27.8, 0, 1.1], [18.4, 41, 28.6, 0, 1.5], [-19.6, 39, 28.6, 0, 1.4], [-3, 44.5, 27.4, 0, .8], [-25, 11.4, 50.9, 0, .8], [-14, 11.8, 50.9, 0, .75], [11, 11.6, 50.9, 0, .8], [24, 11.4, 50.9, 0, .85], [-27, 8.8, 80.9, 0, .6], [-13, 9, 80.9, 0, .6], [12, 9, 80.9, 0, .6], [29, 8.6, 80.9, 0, .6]];
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) at.push([s * 15, 28 + r() * 2.5, 18 - i * 11 - r() * 4, s * Math.PI / 2, .9 + r() * .5]); for (let i = 0; i < 6; i++) at.push([(r() - .5) * 20, 40 + i * 7, -56, 0, 1.3 + r() * .6]);
    for (const v of [0, 1]) { const mine = at.filter((_, i) => i % 2 === v), im = new THREE.InstancedMesh(curtain(5 + v), material('kelp', { side: THREE.DoubleSide, color: '#a9c9b4' }), mine.length); mine.forEach(([x, y, z, ry, s], i) => { dummy.position.set(x, y, z); dummy.rotation.set(0, ry, 0); dummy.scale.set(s, s, 1); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); }); im.receiveShadow = true; im.computeBoundingSphere(); root.add(im); }
  }
  // cloth painted in code: weave, a double hem of gold, a bell with rays, water stains from below (Rae)
  const cloths = {}; function cloth(c) { if (cloths[c]) return cloths[c]; const W = 256, H = 640, k = document.createElement('canvas'); k.width = W; k.height = H; const x = k.getContext('2d'); if (!x) return material('shell', { side: THREE.DoubleSide, color: c }); const q = rng(c.charCodeAt(1) * 7 + c.charCodeAt(3)), gold = '#f3cf7c', dark = 'rgba(22,12,48,'; x.fillStyle = c; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? dark + '.16)' : 'rgba(255,240,214,.10)'; x.fillRect(38 + i * 36, 0, 36, H); }
    x.strokeStyle = gold; x.lineWidth = 9; x.strokeRect(17, 17, W - 34, H + 40); x.lineWidth = 3; x.strokeRect(31, 31, W - 62, H + 40);
    x.save(); x.translate(W / 2, 226); x.strokeStyle = gold; x.lineWidth = 6; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, r = i % 2 ? 74 : 90; x.beginPath(); x.moveTo(Math.cos(a) * 62, Math.sin(a) * 62); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); x.stroke(); }
    x.fillStyle = gold; x.beginPath(); x.moveTo(-10, -46); x.quadraticCurveTo(0, -58, 10, -46); x.bezierCurveTo(32, -36, 26, 8, 46, 28); x.lineTo(-46, 28); x.bezierCurveTo(-26, 8, -32, -36, -10, -46); x.fill(); x.beginPath(); x.arc(0, 38, 10, 0, 7); x.fill(); x.restore();
    x.fillStyle = gold; for (let r = 0; r < 3; r++) { x.beginPath(); for (let i = 0; i <= 40; i++) { const X = 44 + i / 40 * (W - 88), Y = 372 + r * 34 + Math.sin(i / 40 * 6.2832 * 3 + r) * 8; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.lineWidth = 5; x.strokeStyle = gold; x.stroke(); }
    const g = x.createLinearGradient(0, H, 0, H * .35); g.addColorStop(0, dark + '.62)'); g.addColorStop(1, dark + '0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { x.fillStyle = q() < .5 ? dark + '.10)' : 'rgba(150,235,205,.09)'; x.beginPath(); x.ellipse(q() * W, q() ** .6 * H, 6 + q() * 34, 10 + q() * 60, 0, 0, 7); x.fill(); } for (let y = 0; y < H; y += 3) { x.fillStyle = dark + (.03 + q() * .05) + ')'; x.fillRect(0, y, W, 1); }
    const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return cloths[c] = new THREE.MeshLambertMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .34, side: THREE.DoubleSide }); }
  // torn choir banners inside the tower, so the shaft has colour and you can judge your height
  function banners(level) {
    for (const l of level._lamps || []) l.off(); level._lamps = [[0, 13, -70], [0, 27, -70], [0, 41, -70], [0, 56, -70], [0, 72, -70], [0, 15, 8], [-6, 15, -16], [3, 14, -42]].map((p, i) => G.art.light(p, i < 5 ? 19 : 15, Infinity, '#ffb163', i < 5 ? .3 : .16));   // candle warmth against the blue stone
    const Z = -70, cols = ['#4fb8a6', '#a878c4', '#eab865'], D = THREE.DoubleSide;
    [[-11.8, 33, Z, 1], [-11.8, 52, Z, 1], [-11.8, 72, Z, 1], [11.8, 30, Z, -1], [11.8, 48, Z, -1], [0, 41, -58.2, 0], [0, 62, -58.2, 0], [0, 28, -81.8, 2], [0, 47, -81.8, 2]].forEach(([x, y, z, f], i) => { const m = prop('sail', { w: 4.6, h: 12, seed: 1 + i % 3, torn: .28 }).children[0]; m.material = cloth(cols[i % 3]); { const P = m.geometry.attributes.position, uv = new Float32Array(P.count * 2); m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; for (let j = 0; j < P.count; j++) { uv[j * 2] = (P.getX(j) - b.min.x) / (b.max.x - b.min.x); uv[j * 2 + 1] = (P.getY(j) - b.min.y) / (b.max.y - b.min.y); } m.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); } m.castShadow = false; m.scale.z = .45; m.position.set(x, y, z); m.rotation.y = f === 1 ? Math.PI / 2 : f === -1 ? -Math.PI / 2 : f === 2 ? 0 : Math.PI; root.add(m); });
  }
  // the drowned city round the Hermit's square: towers, domes, an aqueduct, half-buried bells, and the tower the great bell fell from
  function city(r) {
    const g = new THREE.Group(), B = -44, box = (w, h, d, x, y, z, ry = 0) => new THREE.BoxGeometry(w, h, d).rotateY(ry).translate(x, y + h / 2, z), inst = (ge, mat, list) => { const m = new THREE.InstancedMesh(ge, material(mat), list.length); list.forEach(([x, y, z, s, ry, tilt = 0, sy = 1], i) => { dummy.position.set(x, y, z); dummy.rotation.set(tilt, ry, tilt * .6); dummy.scale.set(s, s * sy, s); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }); m.computeBoundingSphere(); m.frustumCulled = false; g.add(m); };
    const cone = (R, h, n, x, y, z) => new THREE.ConeGeometry(R, h, n).translate(x, y + h / 2, z), lat = (p, n = 16) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), n);
    const spire = merge([box(9, 34, 9, 0, 0, 0), box(10.4, 1.4, 10.4, 0, 21, 0), box(7, 12, 7, 0, 34, 0), box(8.2, 1.2, 8.2, 0, 45, 0), cone(5, 17, 6, 0, 46, 0), ...[0, 1, 2, 3].flatMap(i => { const a = i * Math.PI / 2 + Math.PI / 4; return [box(1.8, 44, 1.8, Math.cos(a) * 6, 0, Math.sin(a) * 6), cone(1.4, 5, 5, Math.cos(a) * 6, 44, Math.sin(a) * 6)]; })]);
    const dome = merge([box(22, 16, 18, 0, 0, 0), box(23.4, 1.2, 19.4, 0, 15.6, 0), new THREE.CylinderGeometry(7.4, 7.8, 8, 16).translate(0, 21, 0), lat([[8, 25], [8, 26], [7.4, 29], [5.6, 32.4], [3, 34.6], [1, 35.4], [1, 38], [0, 39.5]]), ...Array.from({ length: 8 }, (_, i) => box(1, 15, 1, -10 + i * 2.86, 0, 9.6))]);
    const slab = merge([box(11, 24, 10, 0, 0, 0), box(7, 5, 10, -2, 24, 0), box(4, 4, 10, -3.5, 29, 0), box(12, 1, 11, 0, 11, 0), box(12, 1, 11, 0, 18, 0)]);
    const bell = lat([[0, 12], [1.6, 12], [3.4, 11.2], [4.4, 9.4], [4.8, 6], [5.6, 2.6], [7.2, 0], [6.6, 0], [4.9, 2.8], [4.1, 6.2], [3.6, 9.2], [0, 10.6]], 28);
    const aq = merge(Array.from({ length: 7 }, (_, i) => i).flatMap(i => [box(2.4, 34, 4, i * 11, 0, 0), ...(i < 6 && i !== 3 ? [box(11, 3, 4.4, i * 11 + 5.5, 34, 0), ...[0, 1, 2, 3, 4].map(k => { const a = (k + .5) / 5 * Math.PI; return new THREE.BoxGeometry(3.2, 1.8, 4).rotateZ(a - Math.PI / 2).translate(i * 11 + 5.5 + Math.cos(a) * 4.6, 29.6 + Math.sin(a) * 4.2, 0); })] : [])]));
    const at = (a, d) => [Math.sin(a) * d, -Math.cos(a) * d], ring = (n, d0, d1, f) => Array.from({ length: n }, (_, i) => { const a = (i + r() * .7) / n * 6.283, d = d0 + r() * (d1 - d0), [x, z] = at(a, d); return f(x, z, a, i); });
    const front = (x, z) => z < -40 && Math.abs(x) < 26;
    inst(spire, 'stone', ring(9, 78, 150, (x, z, a) => [x, B, z, .85 + r() * .5, r() * 3, (r() - .5) * .16, .8 + r() * .5]).filter(p => !front(p[0], p[2]))); inst(dome, 'stone', ring(6, 80, 130, (x, z, a) => [x, B, z, .9 + r() * .5, -a, (r() - .5) * .08, 1.05]).filter(p => !front(p[0], p[2])));
    inst(slab, 'stone', ring(26, 62, 165, (x, z) => [x, B, z, .7 + r() * .7, r() * 3, (r() - .5) * .2, .8 + r() * .7]).filter(p => !front(p[0], p[2]))); inst(aq, 'stone_trim', [[-118, B - 1, -52, 1, .9], [54, B - 2, -112, 1.1, -.35, .02]]);
    inst(bell, 'metal_rust', [[-50, -20, -34, 1.5, .4, 1.1], [58, -24, -22, 1.8, 2, -.8], [44, -22, 44, 1.3, 1, 1.9], [-58, -26, 38, 1.7, 3, .5]]);
    // the broken bell tower, dead ahead behind the Hermit: open belfry, snapped beams, light through it
    const H = 58, W = 11, L = []; for (const [x, z] of [[-W, -W], [W, -W], [-W, W], [W, W]]) L.push(box(4, H + (x > 0 ? (z > 0 ? -9 : 7) : 16), 4, x, 0, z)); L.push(box(26, 1.6, 26, 0, H * .52, 0), box(26, 1.6, 26, 0, H * .78, 0)); for (const z of [-W, W]) L.push(box(2 * W, H * .5, 2, 0, 0, z)); for (const x of [-W, W]) L.push(box(2, H * .5, 2 * W, x, 0, 0)); for (let i = 0; i < 6; i++) L.push(box(3 + r() * 3, 3 + r() * 6, 2, -W + 3 + i * 3.4, H * .5, -W)); L.push(cone(3, 11, 5, -W, H + 16, -W), cone(3, 11, 5, -W, H + 16, W), new THREE.BoxGeometry(1.4, 1.4, 17).rotateX(.5).translate(-W + 1, H + 10, 0), new THREE.BoxGeometry(15, 1.2, 1.2).rotateZ(-.45).translate(-W + 7, H + 12, -W));
    inst(merge(L), 'stone_trim', [[8, B, -104, 1.15, .28, .05]]); return g;
  }

  // drop scatter on upward faces of the real colliders, in chunks so far ones can be skipped
  function scatter(level, R, k, r, box) {
    if (!G.physics.raycast) return; const CELL = 48, cells = new Map(), keep = []; const v = p => p.isVector3 ? p : new THREE.Vector3(...p);
    for (const e of level.entities || []) if (e.pos) keep.push([v(e.pos), 2.6]); keep.push([level.spawn.pos, 4]); for (const p of level.pearls || []) { const w = p.pos || p; if (w && (w.isVector3 || Array.isArray(w))) keep.push([v(w), 1.3]); }
    const down = new THREE.Vector3(0, -1, 0), o = new THREE.Vector3(), area = (box.max.x - box.min.x) * (box.max.z - box.min.z), dens = Math.min(2.2, Math.max(.25, area / 40000)), noise = (x, z) => Math.sin(x * .11 + Math.sin(z * .07) * 2) + Math.sin(z * .13 + Math.sin(x * .05) * 2);
    R.scatter.forEach(([name, mat, count, s0, s1, op], idx) => {
      const want = Math.round(count * k * dens); let clump = null, left = 0; const clr = level.arena || (level.id === 'hermit' ? { x: 0, z: 0, r: 27 } : null);
      for (let i = 0, tries = 0; i < want && tries < want * 4; tries++) {
        if (left <= 0) { clump = [box.min.x + r() * (box.max.x - box.min.x), box.min.z + r() * (box.max.z - box.min.z)]; left = op.edge ? 1 + r() * 3 : 4 + r() * 9; } left--;
        const x = clump[0] + (r() + r() - 1) * (op.edge ? 5 : 3.4), z = clump[1] + (r() + r() - 1) * (op.edge ? 5 : 3.4); if (clr && Math.hypot(x - clr.x, z - clr.z) < clr.r) { left = 0; continue; } o.set(x, Math.min(box.max.y + 2, U.skCauP.value.w - 4), z);
        let h = G.physics.raycast(o, down, 300); if (!h || h.normal.y < (op.edge ? .7 : .8) || h.mover || h.mesh?.userData.hazard) { left = 0; continue; }
        if (keep.some(([p, d]) => Math.abs(p.y - h.point.y) < 6 && Math.hypot(p.x - x, p.z - z) < d * (op.edge ? 1.7 : 1))) continue;
        const s = s0 + r() * (s1 - s0), key = idx + '|' + Math.floor(x / CELL) + ',' + Math.floor(z / CELL); let c = cells.get(key); if (!c) cells.set(key, c = { name, mat, op, x: (Math.floor(x / CELL) + .5) * CELL, z: (Math.floor(z / CELL) + .5) * CELL, m: [], seed: 1 + (Math.abs(Math.floor(x / CELL) * 3 + Math.floor(z / CELL))) % 2 });
        n.copy(h.normal); q.setFromUnitVectors(up, n.lerp(up, op.flat ? 0 : .5).normalize()); dummy.position.copy(h.point); dummy.position.y -= .03; dummy.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(up, r() * 6.283)); dummy.scale.setScalar(s); dummy.updateMatrix(); if (!(level.id === 'mesas' && Math.hypot(x - level.spawn.pos.x + 1.3, z - level.spawn.pos.z - 5.3) < 4.5)) c.m.push(dummy.matrix.clone()); /* nothing before the lens of the title (Bo); after the dice, so all the others stay where they are */ i++;
      }
    });
    for (const c of cells.values()) { const small = c.name === 'grass' || c.name === 'shell' || c.name === 'starfish', opts = {}; if (c.op.sway) opts.sway = c.op.sway; opts.side = THREE.DoubleSide; const far = opts.fade = Math.round((small ? 43 : 76) * ({ high: 1, medium: .86 }[G.quality] || .7)); const im = new THREE.InstancedMesh(geo(c.name, c.seed), material(c.mat, opts), c.m.length); c.m.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = !small && G.quality !== 'low'; im.receiveShadow = true; im.computeBoundingSphere(); root.add(im); chunks.push({ o: im, x: c.x, z: c.z, far }); }
  }
  return api;
}
