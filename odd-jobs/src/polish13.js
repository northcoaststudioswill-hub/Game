// ===== polish13.js (round 8): still no new content. Traffic that yields to walkers, brake lights, exhaust,
// and a lake that moves (ripple bands and shore foam). =====
const P13 = { yields: 0, puffT: 0, lakeT: { value: 0 }, lake: false };
// traffic gives way to anyone walking in its lane (the player on foot and neighbors crossing), but not forever
const _ad13 = aiDrive;
aiDrive = function (c, tx, tz, tsp, dt, mods) {
  if (tsp > 0 && TRAFFIC.indexOf(c) >= 0) {
    const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw); let block = false;
    const test = (x, z) => { const rx = x - c.x, rz = z - c.z, ahead = rx * fx + rz * fz, side = Math.abs(rx * fz - rz * fx); return ahead > 1.5 && ahead < 11 && side < 2.3; };
    if (P.onFoot && test(P.x, P.z)) block = true;
    if (!block) for (const p of PEDS) { if (p.down > 0 || p.fly || !p.rig.root.visible) continue; if (Math.abs(p.x - c.x) > 12 || Math.abs(p.z - c.z) > 12) continue; if (test(p.x, p.z)) { block = true; break; } }
    if (block) { c.wait13 = (c.wait13 || 0) + dt; if (c.wait13 < 4) { tsp = 0; if (c.wait13 < dt * 1.5) P13.yields++; } }
    else c.wait13 = 0;
  }
  return _ad13(c, tx, tz, tsp, dt, mods);
};
// every car gets its own tail-light material so brake lights glow when that car slows
const _bcm13 = buildCarMesh;
buildCarMesh = function (otype, color) {
  const g = _bcm13(otype, color); let mat = null;
  g.userData.body.traverse(o => { if (o.isMesh && o.material === TAIL_MAT) { if (!mat) mat = TAIL_MAT.clone(); o.material = mat; } });
  g.userData.tail13 = mat; return g;
};
const _dc13 = driveCar;
driveCar = function (c, dt, ctl, mods) {
  const imp = _dc13(c, dt, ctl, mods), m = c.mesh && c.mesh.userData.tail13;
  if (m && ctl) { const vF = c.vx * Math.sin(c.yaw) + c.vz * Math.cos(c.yaw), braking = (ctl.brake > 0.1 && vF > 0.5) || ctl.hand; m.emissiveIntensity = lerp(m.emissiveIntensity, braking ? 1.8 : 0.4, Math.min(1, dt * 12)); }
  if (c === car && ctl && ctl.throttle > 0 && !c.dead5 && !(c.air > 0.05)) {
    const sp = Math.hypot(c.vx, c.vz); P13.puffT -= dt;
    if (sp < 9 && P13.puffT <= 0 && typeof smokePuff === 'function') { P13.puffT = 0.16; const back = -(c.r || 2) * 1.05; smokePuff(c.x + Math.sin(c.yaw) * back + Math.cos(c.yaw) * 0.5, 0.55, c.z + Math.cos(c.yaw) * back - Math.sin(c.yaw) * 0.5, 0x9a9a9a); }
  }
  return imp;
};
// the lake: moving ripple bands and a foam line along the shore, painted in the existing material's shader
function lake13() {
  const lake = world.children.find(o => o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters && o.geometry.parameters.width === 240 && o.geometry.parameters.height === 60);
  if (!lake) return; const mat = lake.material; P13.lake = true;
  mat.onBeforeCompile = sh => {
    sh.uniforms.uT13 = P13.lakeT;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp13;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp13 = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT13;\nvarying vec3 vWp13;').replace('#include <color_fragment>',
      '#include <color_fragment>\n{ vec2 p = vWp13.xz; float w = sin(p.x * 0.21 + sin(p.y * 0.33 + uT13 * 0.7) * 1.6 + uT13 * 0.5) * sin(p.y * 0.47 - uT13 * 0.4 + p.x * 0.05);\n float band = smoothstep(0.80, 0.9, w);\n float ex = min(p.x - 91.0, 331.0 - p.x); float ez = min(p.y + 240.0, -180.0 - p.y);\n float e = min(ex, ez) + sin(p.x * 0.6 + uT13 * 1.3) * 0.5;\n float foam = 1.0 - smoothstep(0.4, 2.6, e);\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.85, 1.0), band * 0.55);\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.98, 1.0), foam * 0.85); }');
  };
  mat.customProgramCacheKey = () => 'lake13'; mat.needsUpdate = true;
}
const _bw13 = buildWorld; buildWorld = function () { _bw13(); try { lake13(); } catch (e) { console.error('lake13', e); } };
const _uc13 = updateCamera; updateCamera = function (dt) { _uc13(dt); P13.lakeT.value += dt; };
window.__oj13 = { P13 };
