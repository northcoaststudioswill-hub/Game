// THE STEPS OF THE EVENING (Moss). In the mist one sees only what is near, so an edge has to say 'edge': a dry wall of flat stones along every brim, with gaps where it has fallen. Only on the way with steps, only to be seen: no number of the ground knows about it.
// One draw call. Colours and air are VERA's (G.look.U), so it lies in the same hour and the same mist as everything else.
import * as THREE from 'three'; import * as L from '../land/land.js';
const AIR = `uniform vec3 uSun,uDir,uAir,uAirS,uGlow; uniform float uFar;
vec3 foot(vec3 n){ vec3 h=normalize(vec3(n.x,0.,n.z)); float s=max(0.,dot(h,normalize(vec3(uDir.x,0.,uDir.z)))), a=acos(clamp(dot(h,uDir),-1.,1.)); return mix(uAir,uAirS,s*s*s)+uGlow*(.30*exp(-a*3.6)+.20*exp(-a*14.)); }
vec3 airy(vec3 c, vec3 p, float far){ vec3 v=p-cameraPosition; float d=length(v); return mix(c, foot(v/d), 1.-exp(-pow(d/far,1.35))); }`;
export default G => {
  const U = G.look?.U; if (!U) return null; const lo = G.quality === 'low', MAX = 2200, q = new THREE.Quaternion(), e = new THREE.Euler(), m = new THREE.Matrix4(), p = new THREE.Vector3(), z3 = new THREE.Vector3();
  // one stone: a flat block, its corners knocked about once, so that no edge is quite straight
  const box = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), P = box.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), h = Math.sin(x * 12.9 + y * 78.2 + z * 37.7) * 43758.5; P.setXYZ(i, x * (.86 + .14 * (h - Math.floor(h))), y, z * (.80 + .2 * ((h * 7) % 1 + 1) % 1)); } box.computeVertexNormals();
  const wall = new THREE.InstancedMesh(box, new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 p,n; varying float k; void main(){ vec4 w=instanceMatrix*vec4(position,1.); p=w.xyz; n=mat3(instanceMatrix)*normal; k=fract(instanceMatrix[3].x*3.7+instanceMatrix[3].z*1.3); gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `varying vec3 p,n; varying float k; uniform vec3 uLit,uMid,uShade,uDeep,uRim;${AIR}
void main(){ vec3 N=normalize(n); float s=dot(N,uSun); vec3 c=mix(mix(uDeep,uShade,.55+.4*k),mix(uMid,uRim,.45+.3*k),smoothstep(.05,.6,s)); gl_FragColor=vec4(airy(c,p,uFar*1.25),1.); }` }), MAX); wall.frustumCulled = false;
  wall.visible = false; G.scene.add(wall);
  let laid = -1; function lay() { const on = (L.LAND.lean || 0) > .4; wall.visible = on; if (!on || laid === L.way + 9 * L.flip) return; laid = L.way + 9 * L.flip; let n = 0;
    const h = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
    for (let k = 0; k < L.LAND.last; k++) { // the wall: stone by stone along the brim, two high in places; it has fallen where the noise says so
      for (let x = -190; x < 190 && n < MAX - 2;) { const w = (lo ? 2.1 : 1.5) + h(x, k) * 1.1, gone = Math.sin(x * .071 + k * 2.3) + .6 * Math.sin(x * .19 + k) > .95; if (!gone) { const z = L.brim(x + w / 2, k), z1 = L.brim(x + w, k), t = .42 + .3 * h(k, x), y = L.height(x + w / 2, z); if (Math.abs(z1 - z) < 3 && !L.STONES.some(s => Math.hypot(s.x - x, s.z - z) < s.r + 2)) { e.set((h(x, 3) - .5) * .14, Math.atan2(-(z1 - z), w / 2), Math.atan2(L.height(x + w, z1) - y, w / 2) + (h(x, 5) - .5) * .1, 'YXZ'); wall.setMatrixAt(n++, m.compose(p.set(x + w / 2, y + t * .28, z), q.setFromEuler(e), z3.set(w * .96, t, .8 + h(x, 9) * .5))); if (h(x, 11) > .45) { e.y += (h(x, 13) - .5) * .3; wall.setMatrixAt(n++, m.compose(p.set(x + w * (.35 + .3 * h(x, 15)), y + t * .72 + .1, z + (h(x, 17) - .5) * .2), q.setFromEuler(e), z3.set(w * .62, .26, .62))); } } } x += w; } }
    wall.count = n; wall.instanceMatrix.needsUpdate = true; }
  G.events.on('again', lay); lay(); return { wall, get count() { return wall.count; } };
};
