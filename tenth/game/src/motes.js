// MOTES (Cleo): everything small that flies: sparks, snow, dust, blades, drops, and the flame's own body. One instanced quad, two draws (light that adds, stuff that is lit).
//   m.add({ p:[x,y,z], v:[x,y,z], c:0xrrggbb, a, s: size m, life, g: fall m/s², drag, grow, stretch: s of its own way it is long, soft: 0 hard disc .. 1 cloud, bounce }) ; m.put(...) the same for one picture only
//   Colours are display colours (the renderer writes them as they are). Stuff is multiplied by the light of the fire, light is not.
export function createMotes(G, { max = 300, light = true } = {}) {
  const T = G.THREE, geo = new T.InstancedBufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
  const at = (n, k) => { const a = new T.InstancedBufferAttribute(new Float32Array(max * k), k); a.setUsage(T.DynamicDrawUsage); geo.setAttribute(n, a); return a; }, P = at('iP', 4), V = at('iV', 4), C = at('iC', 4);
  const N = G.night || {}, mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: light ? T.AdditiveBlending : T.NormalBlending, uniforms: { uL: N.uL || { value: new T.Vector3() }, uR: N.uR || { value: 20 }, uF: N.uF || { value: .3 } },
    vertexShader: `attribute vec4 iP, iV, iC; varying vec2 q; varying vec4 c; varying float so; ${light ? '' : 'uniform vec3 uL; uniform float uR, uF;'}
      void main() { vec4 m = viewMatrix * vec4(iP.xyz, 1.); vec3 w = (viewMatrix * vec4(iV.xyz, 0.)).xyz; float L = length(w.xy), s = iP.w; vec2 d = L > 1e-4 ? w.xy / L : vec2(0., 1.); s = max(s, -m.z * .0011);
        vec2 o = position.x * s * vec2(d.y, -d.x) + position.y * d * (s + L * .5); m.xy += o; q = position.xy; so = iV.w; c = iC;
        ${light ? '' : 'float D = distance(uL, iP.xyz), k = pow(clamp(1. - D / uR, 0., 1.), 1.7); c.rgb *= vec3(.09, .11, .19) + mix(vec3(1.3, .56, .24), vec3(1.15, 1., .82), k) * k * (.6 + .7 * uF);'}
        gl_Position = projectionMatrix * m; }`,
    fragmentShader: 'varying vec2 q; varying vec4 c; varying float so; void main() { float r = length(q); if (r > 1.) discard; float a = mix(smoothstep(1., .72, r), pow(1. - r, 1.6), so); gl_FragColor = vec4(c.rgb * ' + (light ? 'c.a * a, 1.' : '1., c.a * a') + '); }' });
  const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = light ? 6 : 5; G.scene.add(mesh); geo.instanceCount = 0;
  const L = [], once = [], col = new Map(), rgb = c => { let r = col.get(c); if (!r) col.set(c, r = [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255]); return r; };
  const full = o => { const q = { a: 1, s: .1, life: .5, g: 0, drag: 0, grow: 0, stretch: 0, soft: 1, t: 0, wait: 0, bounce: 0, ...o }; q.k = rgb(o.c ?? 0xffffff); q.v = o.v || [0, 0, 0]; return q; };
  return { list: L, mesh,
    add(o) { if (L.length >= max - 40) L.shift(); const q = full(o); L.push(q); return q; }, put(o) { if (once.length < 40) once.push(full(o)); }, clear() { L.length = 0; },
    frame(dt) {
      let n = 0; const w = (q, a, s) => { if (n >= max || a <= .003) return; const i = n * 4; P.array[i] = q.p[0]; P.array[i + 1] = q.p[1]; P.array[i + 2] = q.p[2]; P.array[i + 3] = s; V.array[i] = q.v[0] * q.stretch; V.array[i + 1] = q.v[1] * q.stretch; V.array[i + 2] = q.v[2] * q.stretch; V.array[i + 3] = q.soft; C.array[i] = q.k[0]; C.array[i + 1] = q.k[1]; C.array[i + 2] = q.k[2]; C.array[i + 3] = a; n++; };
      for (let i = L.length; i--;) { const q = L[i]; if (q.wait > 0) { q.wait -= dt; continue; } q.t += dt; if (q.t >= q.life) { L[i] = L[L.length - 1]; L.pop(); continue; }
        const d = Math.exp(-q.drag * dt); q.v[0] *= d; q.v[1] = q.v[1] * d - q.g * dt; q.v[2] *= d; q.p[0] += q.v[0] * dt; q.p[1] += q.v[1] * dt; q.p[2] += q.v[2] * dt;
        if (q.bounce) { const y = G.hill.height(q.p[0], q.p[2]) + q.s * .5; if (q.p[1] < y) { q.p[1] = y; q.v[1] = Math.abs(q.v[1]) * q.bounce; q.v[0] *= .8; q.v[2] *= .8; } }
        const k = q.t / q.life; w(q, q.a * Math.min(1, (1 - k) * (light ? 1.5 : 2.2)) * (light ? 1 : Math.min(1, q.t * 14 + .3)), q.s * (1 + q.grow * k)); }
      for (const q of once) w(q, q.a, q.s); once.length = 0; geo.instanceCount = n; mesh.visible = n > 0; P.needsUpdate = V.needsUpdate = C.needsUpdate = true; } };
}
