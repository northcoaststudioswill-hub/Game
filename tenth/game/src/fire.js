// THE FIRE IN HIS HAND (Cleo). A body and not a lamp: it stands when he stands, lies back in the wind when he runs, gutters when he misses, is a coal when he falls.
// And the line behind him: every push leaves an ember where his foot was. Who looks back sees his own leaps written on the mountain; gold is a foot that met it, dull red one that nearly did.
import { createMotes } from './motes.js';
export default function create(G) {
  const T = G.THREE, big = G.quality === 'low' ? 200 : G.quality === 'medium' ? 320 : 460, glow = G.glow = createMotes(G, { max: big, light: true }), stuff = G.stuff = createMotes(G, { max: big, light: false }), R = (a, b) => a + Math.random() * (b - a);
  const N = 11, body = Array.from({ length: N }, () => new T.Vector3()), hand = new T.Vector3(), before = new T.Vector3(); let t = 0, set = false, heat = .3, flare = 0, gutter = 0, drop = 0;
  // the embers he leaves, 420 of them, one draw; they breathe, and never get smaller than a point of light
  const M = 420, eg = new T.BufferGeometry(), eP = new Float32Array(M * 3), eD = new Float32Array(M * 3), aP = new T.BufferAttribute(eP, 3), aD = new T.BufferAttribute(eD, 3); eg.setAttribute('position', aP); eg.setAttribute('d', aD); eg.setDrawRange(0, 0); let en = 0, ec = 0; const eu = { t: { value: 0 }, h: { value: 1 } };
  const em = new T.Points(eg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: eu, vertexShader: `attribute vec3 d; uniform float t, h; varying vec3 c; void main() { vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; float age = t - d.x, b = .75 + .25 * sin(t * (1.3 + d.z) + d.x * 9.), k = .22 + .78 * exp(-age * .22);
      c = mix(vec3(.85, .20, .06), vec3(1., .72, .30), d.y) * b * k; gl_PointSize = clamp(h * (.10 + .16 * d.y) * (1. + 1.4 * exp(-age * 3.)) / -m.z, 1.6 + d.y, 40.); }`, fragmentShader: 'varying vec3 c; void main() { float r = length(gl_PointCoord - .5) * 2.; if (r > 1.) discard; gl_FragColor = vec4(c * (pow(1. - r, 2.) * .8 + smoothstep(.42, .2, r)), 1.); }' })); em.frustumCulled = false; em.renderOrder = 4; G.scene.add(em);
  function ember(x, y, z, q) { const i = ec * 3; eP[i] = x; eP[i + 1] = y + .06; eP[i + 2] = z; eD[i] = eu.t.value; eD[i + 1] = q; eD[i + 2] = Math.random(); ec = (ec + 1) % M; en = Math.min(M, en + 1); eg.setDrawRange(0, en); aP.needsUpdate = aD.needsUpdate = true; }
  G.events.on('push', e => { const q = e.q; ember(e.x, e.y, e.z, q > .97 ? 1 : q * .55); flare = Math.max(flare, q); if (q > .97) for (let i = 0; i < 6; i++) spark(1); });
  G.events.on('miss', () => { gutter = 1; for (let i = 0; i < 5; i++) stuff.add({ p: hand.toArray(), v: [R(-.6, .6), R(.6, 1.6), R(-.6, .6)], c: 0x6b6470, a: .4, s: .16, life: .7, grow: 1.8, drag: 1.5 }); });
  G.events.on('fall', () => { gutter = 2.2; for (let i = 0; i < 26; i++) spark(3); }); G.events.on('up', () => { flare = 1.3; gutter = 0; });
  function spark(k = 1) { const F = G.run; glow.add({ p: [hand.x + R(-.08, .08), hand.y + R(0, .3), hand.z + R(-.08, .08)], v: [F.vx * .45 + R(-1, 1) * k, R(.6, 2.6) * (.6 + k * .5), F.vz * .45 + R(-1, 1) * k], c: Math.random() < .5 ? 0xffb347 : 0xff7a2a, a: 1, s: R(.018, .04), life: R(.4, 1.1), g: 2.6, drag: 1.2, stretch: .03, soft: .3 }); }
  return { ember, glow, stuff, get heat() { return heat; },
    clear() { en = ec = 0; eg.setDrawRange(0, 0); glow.clear(); stuff.clear(); set = false; },
    frame(dt, real) {
      const F = G.run; t += real; eu.t.value += dt; eu.h.value = G.canvas.height / (2 * Math.tan(G.camera.fov * Math.PI / 360));
      if (G.flame) { G.flame.updateWorldMatrix(true, false); hand.setFromMatrixPosition(G.flame.matrixWorld); G.flame.visible = false; } else hand.set(F.x, F.y + 2, F.z);
      if (!set || before.distanceTo(hand) > 12) { for (const b of body) b.copy(hand); set = true; } before.copy(hand);
      flare *= Math.exp(-5 * dt); gutter = Math.max(0, gutter - dt * (F.down > 0 ? .4 : 2.6)); const want = (F.down > 0 ? .06 : .16 + F.fire * .84) * (1 - Math.min(.85, gutter * .7)) + flare * .22; heat += (want - heat) * (1 - Math.exp(-(want < heat ? 14 : 9) * dt));
      // the body: a chain of eleven soft drops; each wants to stand a little over the one below it, and the wind of his run draws it out
      const rise = (.075 + heat * .115), wind = 1 - Math.exp(-(30 + 34 * (1 - heat)) * dt), gust = Math.sin(t * 17) * .5 + Math.sin(t * 29.3) * .5; body[0].copy(hand);
      for (let i = 1; i < N; i++) { const b = body[i], a = body[i - 1], w = i / N, sx = Math.sin(t * 11 + i * .9) * .03 * w * (1 + heat), sz = Math.cos(t * 13.7 + i * 1.1) * .03 * w * (1 + heat); if (dt > 0) { b.x += (a.x + sx - b.x) * wind; b.y += (a.y + rise * (1 + gust * .18 * w) - b.y) * wind; b.z += (a.z + sz - b.z) * wind; } const lx = b.x - a.x, ly = b.y - a.y, lz = b.z - a.z, l = Math.hypot(lx, ly, lz), m = .11 + heat * .24; if (l > m) { const k = m / l; b.set(a.x + lx * k, a.y + ly * k, a.z + lz * k); } }
      const s0 = .085 + heat * .15; for (let i = N; i--;) { const w = i / (N - 1), b = body[i], s = s0 * (w < .22 ? .72 + w * 1.6 : 1.12 * (1 - (w - .22) / .9)); glow.put({ p: [b.x, b.y, b.z], c: w < .3 ? 0xffc05a : w < .62 ? 0xff8a2e : 0xd8401a, a: (.62 - w * .34) * (.92 + gust * .08), s: Math.max(.02, s) * 1.35, soft: .8 }); if (w < .5) glow.put({ p: [b.x, b.y, b.z], c: 0xfff0c4, a: .55 * (1 - w), s: s * .62, soft: .6 }); }
      glow.put({ p: [hand.x, hand.y + .2, hand.z], c: 0xff7a26, a: .10 + heat * .13 + flare * .10, s: .7 + heat * 1.5, soft: 1 });
      // what flies off it: the faster, the more; that is the tail one sees from the side
      drop += dt * (1.5 + heat * 9 + F.speed * heat * 1.1) * (G.quality === 'low' ? .5 : 1); while (drop > 1) { drop--; const b = body[3 + (Math.random() * 6 | 0)]; glow.add({ p: [b.x, b.y, b.z], v: [F.vx * R(.05, .3) + R(-.5, .5), R(.3, 1.7), F.vz * R(.05, .3) + R(-.5, .5)], c: Math.random() < .4 ? 0xffc05a : 0xff6a22, a: .95, s: R(.014, .034), life: R(.5, 1.5), g: -.5, drag: 1.1, stretch: .02, soft: .3 }); }
      stuff.frame(dt); glow.frame(dt);
    } };
}
