// GPU rain: a fixed set of streaks that wrap around whatever the current view is looking at.
// All motion happens in the vertex shader, so it costs one draw call and no per-frame CPU work.
import * as THREE from 'three';

export function createRain(scene, count = 2600) {
  const BOX = [44, 26, 44];
  const pos = new Float32Array(count * 2 * 3), tip = new Float32Array(count * 2), seed = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const x = Math.random() * BOX[0], y = Math.random() * BOX[1], z = Math.random() * BOX[2], s = Math.random();
    for (let k = 0; k < 2; k++) { const j = i * 2 + k; pos.set([x, y, z], j * 3); tip[j] = k; seed[j] = s; }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('tip', new THREE.BufferAttribute(tip, 1));
  geo.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const U = { time: { value: 0 }, center: { value: new THREE.Vector3() }, amount: { value: 0 }, box: { value: new THREE.Vector3(...BOX) }, wind: { value: new THREE.Vector2(1.2, 0.6) }, night: { value: 0 }, snow: { value: 0 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, fog: false,
    vertexShader: `attribute float tip; attribute float seed; uniform float time, amount, snow; uniform vec3 center, box; uniform vec2 wind; varying float vA; varying float vS;
      void main(){
        float speed = mix(17.0 + seed * 6.0, 1.6 + seed * 1.2, snow);
        vec3 p = position;
        p.y = mod(p.y - time * speed, box.y);
        vec2 sw = snow * vec2(sin(time * 0.9 + seed * 40.0), cos(time * 0.7 + seed * 23.0)) * 0.8;
        p.x = mod(p.x + time * wind.x * (1.0 - snow * 0.6) + sw.x - center.x, box.x) + center.x - box.x * 0.5;
        p.z = mod(p.z + time * wind.y * (1.0 - snow * 0.6) + sw.y - center.z, box.z) + center.z - box.z * 0.5;
        p.y += center.y - box.y * 0.35;
        vec3 v = normalize(vec3(wind.x, -speed, wind.y));
        p -= v * tip * mix(0.55 + seed * 0.35, 0.07, snow); vS = snow;
        // thin out by amount: drop streaks whose seed is above the current intensity
        vA = step(seed, amount) * mix(1.0 - tip * 0.85, 1.0, snow);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `uniform float night; varying float vA; varying float vS; void main(){ if (vA < 0.01) discard; vec3 c = mix(vec3(0.86,0.9,0.96), vec3(0.45,0.52,0.7), night); c = mix(c, mix(vec3(1.0), vec3(0.7,0.76,0.9), night), vS); gl_FragColor = vec4(c, mix(vA * 0.42, 0.95, vS)); }`,
  });
  // snow: the same drops drawn as soft round flakes that drift and sway
  const fmat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, fog: false,
    vertexShader: mat.vertexShader.replace('gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);', 'vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = (0.05 + seed * 0.05) * 720.0 / -mv.z; vA *= step(tip, 0.5);'),
    fragmentShader: `uniform float night; varying float vA; void main(){ if (vA < 0.01) discard; float r = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.2, r); vec3 c = mix(vec3(1.0), vec3(0.72, 0.78, 0.92), night); gl_FragColor = vec4(c, a * vA * 0.9); }`,
  });
  const flakes = new THREE.Points(geo, fmat); flakes.frustumCulled = false; flakes.renderOrder = 5; flakes.visible = false; scene.add(flakes);
  const mesh = new THREE.LineSegments(geo, mat);
  mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.visible = false; scene.add(mesh);
  return {
    mesh, U,
    /** Call per viewport before rendering. */
    place(cam, amount, outdoors, night, snow = 0) {
      U.snow.value = snow;
      const on = outdoors && amount > 0.02;
      mesh.visible = on && snow < 0.5; flakes.visible = on && snow >= 0.5;
      if (!on) return;
      U.amount.value = amount; U.night.value = night;
      const f = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
      U.center.value.set(cam.position.x + f.x * 14, cam.position.y, cam.position.z + f.z * 14);
    },
    update(dt) { U.time.value = (U.time.value + dt) % 1000; },
  };
}
