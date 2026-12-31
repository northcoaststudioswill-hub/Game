// Two things the sea does with a place, shared by tide/mesas.js and tide/cathedral.js (Ivo).
// GATES: an arch you sail through rings like a bell as tall as a house and lifts the sea. A curtain of light hangs in it while it is awake.
// VENTS: under the water the old vents still breathe. First bubbles and a glow, then a dome: whoever sits on it and jumps flies up to the gongs.
import * as THREE from 'three';
import { height } from './waves.js';
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, REST = 14, EVERY = 6.4, SWELL = 1.5, GOLD = 0xffd27a;
const VS = 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const FS = 'varying vec2 u; uniform vec3 c; uniform float a,t,f; float r(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } void main(){ float x=abs(u.x*2.-1.), e=1.-x*x*x*x, s=.55+.45*sin(u.x*38.+sin(u.y*5.+t*1.3)*1.6+t*.7); vec2 q=vec2(u.x*22.,u.y*9.-t*.8), i=floor(q); float m=smoothstep(.34,0.,length(fract(q)-.5))*step(.86,r(i)); float v=smoothstep(1.,.25,u.y)*smoothstep(0.,.05,u.y); gl_FragColor=vec4(c*((.16+.26*s)*v*e+m*e*v*.9+smoothstep(.12,0.,u.y)*e*.35+f*e*.22*(.4+s))*a,1.); }';
export function gates(G, list) {
  const V = THREE.Vector3, root = new THREE.Group(), p = new V(), items = list.map(d => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(GOLD) }, a: { value: 0 }, t: { value: 0 }, f: { value: 0 } }, vertexShader: VS, fragmentShader: FS })); m.position.set(d.x, 0, d.z); m.rotation.y = d.yaw; m.visible = false; m.renderOrder = 9; root.add(m); return { ...d, m, rest: 0, side: 0, k: 0, f: 0, target: { kind: 'gong', pos: new V(d.x, 0, d.z), gate: true } }; }); G.scene.add(root);
  const api = { items, ring: null, passed: 0, frame(dt, real, st) {
    api.ring = null; const P = G.player.pos; for (const g of items) {
      const open = st.level > g.y0 + 1.2 && st.level < g.y1 - 2.6, dx = P.x - g.x, dz = P.z - g.z, nx = Math.sin(g.yaw), nz = Math.cos(g.yaw), n = dx * nx + dz * nz, l = Math.abs(dx * nz - dz * nx), side = Math.sign(n); g.rest -= dt; g.f = Math.max(0, g.f - dt * 1.4);
      if (open && g.side && side !== g.side && l < g.w && Math.abs(n) < 6 && P.y < g.y1 && g.rest <= 0 && !G.tide?.over) { g.rest = REST; g.f = 1; api.passed++; const y = height(st, g.x, g.z); g.target.pos.set(P.x, y + 1.5, P.z); G.player.chain++; G.game.stats.bestChain = Math.max(G.game.stats.bestChain, G.player.chain); G.events.emit('ring', { pos: g.target.pos.clone(), radius: 9, power: 1, chain: G.player.chain, kind: 'gate', target: g.target, dir: p.set(nx * side, 0, nz * side).clone() }); G.art.pulse?.(g.target.pos, 60, .8); G.events.emit('tide:gate', { x: g.x, z: g.z }); for (const s of [-1, 1]) G.fx.burst('splash', p.set(g.x + nz * s * g.w * .7, y, g.z - nx * s * g.w * .7).clone(), { scale: 1.8 }); }
      g.side = side || g.side; const want = open && g.rest <= 0 ? 1 : 0; g.k += (want - g.k) * Math.min(1, dt * 3); g.m.visible = g.k > .02 || g.f > .02; if (g.m.visible) { const y = st.level - .6, U = g.m.material.uniforms; g.m.position.y = y; g.m.scale.set(g.w * 2, Math.max(3, Math.min(g.y1 - y, 12)), 1); U.a.value = Math.max(g.k, g.f); U.f.value = g.f; U.t.value = st.t; } }
  }, stop() { G.scene.remove(root); for (const g of items) { g.m.geometry.dispose(); g.m.material.dispose(); } } }; return api;
}
export function vents(G, list) {
  const V = THREE.Vector3, p = new V(), items = list.map(([x, z, floor], i) => ({ x, z, floor, t: (i * 2.3) % EVERY, bub: 0, lamp: false })), api = { items, ring: null, blown: 0, frame(dt, real, st) {
    api.ring = null; if (dt <= 0 || G.tide?.over) return; const P = G.player.pos; for (const v of items) {
      if (st.level < v.floor + 1.5) continue; const d = Math.hypot(P.x - v.x, P.z - v.z); if (d > 70) continue; v.t += dt; const left = EVERY - v.t;
      if (left < SWELL) { v.bub -= dt; if (v.bub <= 0) { v.bub = .12; const a = Math.random() * 6.28, r = Math.random() * 2.2; p.set(v.x + Math.cos(a) * r, 0, v.z + Math.sin(a) * r); p.y = height(st, p.x, p.z) + .1; G.fx.burst('bubbles', p.clone(), { n: 7 }); } if (!v.lamp) { v.lamp = true; G.art.light?.(new V(v.x, st.level - 1, v.z), 11, SWELL + .5, '#bff6ff', .8); if (d < 30) G.audio.sfx?.('vent', { pos: p.set(v.x, st.level, v.z), gain: .35, rate: .6 }); } }
      if (left <= 0 && !api.ring) { v.t = 0; v.lamp = false; api.blown++; const y = height(st, v.x, v.z); api.ring = { x: v.x, z: v.z, a: 3.3 }; G.fx.burst('column', p.set(v.x, y - 1, v.z).clone(), { height: 9, radius: 1.5 }); G.fx.burst('splash', p.set(v.x, y, v.z).clone(), { scale: 2.2 }); if (d < 40) G.audio.sfx?.('vent', { pos: p }); G.events.emit('tide:vent', { x: v.x, z: v.z, near: d < 5 }); } }
  }, stop() { } }; return api;
}
// both together, in the shape tide.js wants: { frame, stop, ring }
export function together(...parts) { const api = { ring: null, parts, frame(dt, real, st) { api.ring = null; for (const q of parts) { q.frame(dt, real, st); if (q.ring && !api.ring) api.ring = q.ring; } }, stop() { for (const q of parts) q.stop(); } }; return api; }
