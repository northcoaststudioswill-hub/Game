// A pale see-through Tolly that replays a best run (Pip). One draw call, no rope, no FX. ghost() -> {object, set({pos,yaw,state,stateTime,vel,grounded}), dispose()}
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, damp, sph } from './build.js';
let geo = null; const PI = Math.PI;
function strip(g, x, y, z, leg) { g = g.index ? g.toNonIndexed() : g.clone(); g.translate(x, y, z); const n = g.attributes.position.count, o = new THREE.BufferGeometry(); o.setAttribute('position', g.attributes.position); o.setAttribute('normal', g.attributes.normal); o.setAttribute('leg', new THREE.BufferAttribute(new Float32Array(n).fill(leg), 1)); return o; }
export function makeGhost(G) {
  const k = G.chars.tolly.geos; geo ??= mergeGeometries([strip(k.bg, 0, .42, 0, 0), strip(k.trimG, 0, .42, 0, 0), strip(k.bootG[0], -.2, .47, 0, -1), strip(k.bootG[1], .2, .47, 0, 1), ...[-1, 1].map(s => strip(sph(.07, 10, 8), s * .135, .64, .43, 2))]);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { sw: { value: new THREE.Vector2() }, a: { value: 1 }, c: { value: new THREE.Color(0x35bfc4) } }, vertexShader: `attribute float leg; uniform vec2 sw; varying vec3 n,v; varying float l; void main(){ vec3 p=position; vec3 q=normal; l=leg; if(abs(leg)==1.){ float r=leg<0.?sw.x:sw.y,c=cos(r),s=sin(r); p.y-=.47; p.yz=mat2(c,s,-s,c)*p.yz; p.y+=.47; } vec4 m=modelViewMatrix*vec4(p,1.); n=normalMatrix*q; v=-m.xyz; gl_Position=projectionMatrix*m; }`,
    fragmentShader: `uniform float a; uniform vec3 c; varying vec3 n,v; varying float l; void main(){ float f=1.-abs(dot(normalize(n),normalize(v))); float e=step(1.5,l); gl_FragColor=vec4(mix(c*(.75+f*.6),vec3(1.,.95,.75),e),a*max(e*.95,.24+.66*f*f));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const object = new THREE.Group(), body = new THREE.Group(), m = new THREE.Mesh(geo, mat); m.position.y = -.88; m.renderOrder = 12; body.add(m); object.add(body); let ph = 0, pitch = 0, last = 0, str = 1;
  return { object, set(o) {
    const now = G.time.t, dt = clamp(now - last, 0, .05); last = now; object.position.copy(o.pos); object.rotation.y = o.yaw || 0; const v = o.vel || { x: 0, y: 0, z: 0 }, sp = Math.hypot(v.x, v.z), r = clamp(sp / 9), T = o.stateTime || 0; let p = 0, s = 1, a = 0, b = 0, spin = 0, c = .88;
    if (o.grounded && sp > .5) { ph += dt * (5.2 + sp * 1.12); a = Math.sin(ph) * (.35 + r * .75); b = -a; p = .06 + r * .27; c += Math.abs(Math.cos(ph)) * .1 * r; } else if (!o.grounded) { a = v.y > 0 ? -.7 : Math.sin(now * 15) * .4; b = v.y > 0 ? .5 : -a; p = clamp(r * .2 + v.y * .015, -.3, .5); }
    if (o.state === 'zip') { p = Math.acos(clamp(v.y / (Math.hypot(sp, v.y) || 1), -1, 1)); s = 1.4; a = b = .15; } else if (o.state === 'longjump') { p = 1; a = b = .6; } else if (o.state === 'slam') { s = 1.25; a = b = -.4; } else if (o.state === 'slide') { p = -1; a = b = -.5; c = .6; } else if (o.state === 'flutter') spin = Math.min(1, T / .42) * 2 * PI;
    pitch = damp(pitch, p, 22, dt); str = damp(str, s, 25, dt); body.position.y = c; body.rotation.set(pitch, spin, 0, 'YXZ'); body.scale.set(1 / Math.sqrt(str), str, 1 / Math.sqrt(str)); mat.uniforms.sw.value.set(a, b); mat.uniforms.a.value = clamp((G.player.pos.distanceTo(o.pos) - .8) / 2.5, .12, 1);
  }, dispose() { mat.dispose(); } };
}
