// Stained glass for the Kelp Cathedral: panes, the coloured light they throw, and the shafts between. Numbers match world/levels/cathedral.js (Knox).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { U, COMMON } from './shared.js';

const EAST_X = 13;   // windows on planes at x >= this face the sun
function lancet(w, h) { const s = new THREE.Shape(), a = w / 2, sp = h - w * .8; s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, sp); s.quadraticCurveTo(a, sp + w * .5, 0, h); s.quadraticCurveTo(-a, sp + w * .5, -a, sp); return s; }
// windows: level.windows = [{pos: centre, w, h, round, yaw}] (yaw 0 = wall facing z, +-90 degrees = wall facing x)
export function buildGlass(windows = []) {
  const g = [], tag = (geo, broken) => {  geo.deleteAttribute('uv'); geo.setAttribute('aB', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count).fill(broken), 1)); g.push(geo.index ? geo.toNonIndexed() : geo); };
  const all = windows.filter(w => !w.round && w.pos.y > 14 && !(w.pos.x < -13.5 && Math.abs(w.pos.z + 13) < 1)).map(w => ({ x: w.pos.x, y: w.pos.y - w.h / 2, z: w.pos.z, w: w.w, h: w.h, side: Math.abs(Math.sin(w.yaw)) > .5 }));   // the west window at z -13 is a way out
  all.forEach((w, i) => tag(new THREE.ShapeGeometry(lancet(w.w, w.h), 8).rotateY(w.side ? Math.PI / 2 : 0).translate(w.x, w.y, w.z), [0, .2, 0, .3, .1, 0, .22][i % 7]));
  tag(new THREE.RingGeometry(1.5, 5.3, 40, 2, .15, Math.PI - .3).translate(0, 25, 26), .12);   // the rose keeps its upper half; the way in stays open below
  const panes = new THREE.Mesh(mergeGeometries(g), new THREE.ShaderMaterial({
    uniforms: { ...U }, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false,
    vertexShader: `attribute float aB; varying vec3 vW; varying float vB, vNz; void main() { vB = aB; vNz = normal.z; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vW; varying float vB, vNz; ${COMMON}
      void main() { bool rose = vW.z > 25.5 && abs(vW.x) < 7., flat_ = abs(vNz) > .5; vec4 g = rose ? skRose(vW.xy - vec2(0., 25.)) : skPane(vec2(flat_ ? vW.x : vW.z, vW.y)); float hole = texture2D(skNoise, vec2(vW.y, vW.z + vW.x) * .09).r; if (hole < vB * .75 + .12 && vB > .01) discard;
        vec3 v = normalize(vW - cameraPosition); float back = .5 + .9 * pow(max(dot(v, skSun), 0.), 2.) + .35 * skCaustic(vec3(vW.z * 1.5, vW.y, vW.y * 1.5)); vec3 c = g.rgb * back * mix(.12, 1.25, g.a);
        float f = skFogAmt(vW); gl_FragColor = vec4(mix(c, skHaze(v), f), mix(1., .86, g.a));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  panes.renderOrder = 3; panes.name = 'glass';
  // light shafts: thin vertical sheets leaving each east window along the sun
  const S = U.skSun.value, P = [], F = [], add = (x, z, y, w, h, len) => { const n = 2; for (let k = 0; k < n; k++) { const zz = z + ((k + .5) / n - .5) * w * .92, hh = h - Math.abs((k + .5) / n - .5) * w * .9, d = [-S.x * len, -S.y * len, -S.z * len], a = [x, y, zz], b = [x, y + hh, zz], c = [x + d[0], y + hh + d[1], zz + d[2]], e = [x + d[0], y + d[1], zz + d[2]]; for (const [p, f, q] of [[a, 0, 0], [e, 1, 0], [c, 1, 1], [a, 0, 0], [c, 1, 1], [b, 0, 1]]) { P.push(...p); F.push(f, q); } } };
  for (const w of all) if (w.side && w.x >= EAST_X - .1) add(w.x - .6, w.z, w.y, w.w, w.h, 27);
  if (!P.length) { P.push(0, -999, 0, 0, -999, 0, 0, -999, 0); F.push(0, 0, 0, 0, 0, 0); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bg.setAttribute('aF', new THREE.Float32BufferAttribute(F, 2));
  const beams = new THREE.Mesh(bg, new THREE.ShaderMaterial({
    uniforms: { ...U }, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec2 aF; varying vec3 vW; varying vec2 vF; void main() { vF = aF; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vW; varying vec2 vF; ${COMMON}
      void main() { vec3 g = skHue(fract(vW.z * .31 + vF.y * 2.3 + sin(vF.y * 9. + vW.z) * .1)); vec3 v = normalize(cameraPosition - vW); vec3 n = normalize(cross(skSun, vec3(0., 1., 0.))); float face = smoothstep(.05, .5, abs(dot(v, n)));
        float dust = texture2D(skNoise, vec2(vF.x * .5 + skTime * .006, vW.y * .05 - skTime * .008)).r; float a = (1. - vF.x) * smoothstep(0., .06, vF.x) * smoothstep(0., .12, vF.y) * smoothstep(1., .88, vF.y) * face * (.4 + 1.2 * dust) * smoothstep(9., 24., distance(vW, cameraPosition));
        gl_FragColor = vec4(min(g, vec3(1.4)) * a * .034, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  beams.renderOrder = 8; beams.name = 'glassbeams'; const root = new THREE.Group(); root.add(panes, beams); return root;
}
