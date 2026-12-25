// Half Up Front: fire, steam, water, soft shadows, stuffed letters and the tools in people's hands.
'use strict';
const FX = (() => {
  const T = THREE, { Kit, G, MAT } = Art, clock = { value: 0 };
  const N2 = 'float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);} float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){return n2(p)*.55+n2(p*2.1+3.)*.3+n2(p*4.3+9.)*.15;}';

  // ---------- fire: crossed sheets that burn, not cones ----------
  const fireGeo = (() => { const g = new T.PlaneGeometry(2.0, 2.3, 1, 1); g.translate(0, .95, 0); return g; })();
  const fireMat = seed => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, premultipliedAlpha: true, uniforms: { t: clock, s: { value: seed } },
    vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform float t,s; ${N2}
      void main(){ vec2 p=vec2(u.x*2.-1.,u.y); float q=fb(vec2(p.x*2.6+s,p.y*2.4-t*2.3)); p.x+=(q-.5)*.75*p.y; float tongues=fb(vec2(p.x*4.+s*2.,p.y*1.3-t*1.7));
        float f=(1.-abs(p.x)*1.25)*(1.05-p.y)+tongues*.8-.4-p.y*.3; f*=smoothstep(0.,.09,u.y); float a=smoothstep(.02,.32,f); vec3 c=mix(vec3(1.5,.09,.0),vec3(2.4,.5,.02),smoothstep(.06,.3,f)); c=mix(c,vec3(2.9,1.5,.18),smoothstep(.3,.62,f)); c=mix(c,vec3(3.2,2.5,1.),smoothstep(.62,.95,f)); gl_FragColor=vec4(c*a,a*.94); }` });
  const fireMats = [0, 3.7, 8.1].map(fireMat);
  function flame() { const g = new T.Group(); for (let i = 0; i < 3; i++) { const m = new T.Mesh(fireGeo, fireMats[i]); m.rotation.y = i * 1.047; m.renderOrder = 5; g.add(m); } return g; }

  // ---------- smoke, steam and dust: soft puffs that always face whoever is looking ----------
  const N = 130, P = [], geo = new T.InstancedBufferGeometry(); let next = 0;
  { const q = new T.PlaneGeometry(1, 1); geo.index = q.index; geo.setAttribute('position', q.attributes.position); geo.setAttribute('uv', q.attributes.uv); }
  const aP = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3), aD = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4), aC = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3); for (const a of [aP, aD, aC]) a.setUsage(T.DynamicDrawUsage);
  geo.setAttribute('aP', aP); geo.setAttribute('aD', aD); geo.setAttribute('aC', aC); geo.instanceCount = N;
  const light = { value: 1 }, puffM = new T.Mesh(geo, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: clock, k: light },
    vertexShader: 'attribute vec3 aP,aC; attribute vec4 aD; varying vec2 u; varying vec4 d; varying vec3 c; void main(){ u=uv; d=aD; c=aC; vec4 m=viewMatrix*vec4(aP,1.); float s=sin(aD.z),o=cos(aD.z); m.xy+=mat2(o,-s,s,o)*position.xy*aD.x; gl_Position=projectionMatrix*m; }',
    fragmentShader: `varying vec2 u; varying vec4 d; varying vec3 c; uniform float k; ${N2} void main(){ vec2 p=u*2.-1.; float r=length(p),q=fb(u*3.2+d.w*9.); float a=smoothstep(1.,.15,r+(q-.5)*.85)*d.y; if(a<.004) discard; gl_FragColor=vec4(c*k*(.8+q*.45),a); }` }));
  puffM.frustumCulled = false; puffM.renderOrder = 4; for (let i = 0; i < N; i++) P.push({ l: 0 });
  function puff(x, y, z, o = {}) { const p = P[next]; next = (next + 1) % N; Object.assign(p, { x, y, z, vx: 0, vy: .7, vz: 0, s0: .35, s1: 1.1, a: .4, l: 1.6, c: '#ffffff', r: Math.random() * 6, w: Math.random() }, o); p.L = p.l; p.col = new T.Color(p.c); }
  const R = (a, b) => a + Math.random() * (b - a);
  const steam = (x, y, z) => puff(x + R(-.5, .5), y, z + R(-.5, .5), { vx: R(-.1, .1), vy: R(.45, .8), s0: .3, s1: 1.15, a: .3, l: R(1.4, 2.3) });
  const smoke = (x, y, z, big = 1) => puff(x + R(-.3, .3), y, z + R(-.2, .2), { vx: R(-.2, .2), vy: R(1, 1.7), s0: .3 * big, s1: 1.5 * big, a: .42, l: R(1.2, 2), c: ['#3a3640', '#54505c', '#6a6670'][Math.floor(Math.random() * 3)] });
  const dust = (x, z, n = 8, pow = 2, c = '#d8c4a4') => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R(0, .5); puff(x + Math.cos(a) * .4, .25, z + Math.sin(a) * .3, { vx: Math.cos(a) * pow * R(.6, 1.1), vz: Math.sin(a) * pow * R(.6, 1.1), vy: R(.2, .6), s0: .4, s1: 1.3, a: .42, l: R(.6, 1.1), c }); } };
  function update(dt, time, lit) {
    clock.value = time; light.value = lit;
    for (let i = 0; i < N; i++) { const p = P[i]; if (p.l > 0) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= .97; p.vz *= .97; const k = 1 - Math.max(0, p.l) / p.L; aP.setXYZ(i, p.x, p.y, p.z); aD.setXYZW(i, p.s0 + (p.s1 - p.s0) * Math.sqrt(k), p.a * Math.min(1, k * 6) * (1 - k), p.r + k * .7, p.w); aC.setXYZ(i, p.col.r, p.col.g, p.col.b); } else aD.setXYZW(i, 0, 0, 0, 0); }
    aP.needsUpdate = aD.needsUpdate = aC.needsUpdate = true;
  }

  // ---------- soft contact shadows ----------
  const aoTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(.45, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const aoMat = new T.MeshBasicMaterial({ map: aoTex, color: '#1a0f22', transparent: true, depthWrite: false, opacity: .62, polygonOffset: true, polygonOffsetFactor: -2 }), aoGeo = new T.PlaneGeometry(1, 1);
  function blob(w, d, y = .02) { const m = new T.Mesh(aoGeo, aoMat); m.rotation.x = -Math.PI / 2; m.scale.set(w, d, 1); m.position.y = y; m.renderOrder = 1; return m; }

  // ---------- stuffed letters ----------
  const glyph = {}, back = {};
  function welded(g) { // share corners so light rolls over the edges like a cushion
    const p = g.attributes.position, n = p.count, key = new Map(), id = new Uint32Array(n), acc = []; const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
    for (let i = 0; i < n; i++) { const k = Math.round(p.getX(i) * 2e3) + ',' + Math.round(p.getY(i) * 2e3) + ',' + Math.round(p.getZ(i) * 2e3); let q = key.get(k); if (q === undefined) { q = acc.length / 3; key.set(k, q); acc.push(0, 0, 0); } id[i] = q; }
    for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c); const l = Math.pow(b.length(), .35) || 1; b.normalize().multiplyScalar(l); for (let j = 0; j < 3; j++) { const q = id[i + j] * 3; acc[q] += b.x; acc[q + 1] += b.y; acc[q + 2] += b.z; } }
    const N = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const q = id[i] * 3, l = Math.hypot(acc[q], acc[q + 1], acc[q + 2]) || 1; N[i * 3] = acc[q] / l; N[i * 3 + 1] = acc[q + 1] / l; N[i * 3 + 2] = acc[q + 2] / l; }
    const o = new T.BufferGeometry(); o.setAttribute('position', p); o.setAttribute('normal', new T.BufferAttribute(N, 3)); return o;
  }
  function shapes(ch) {
    const sp = new T.ShapePath(); let X = 0, Y = 0;
    for (const [, c, v] of GLYPHS[ch][1].matchAll(/([MLQCZ])([^MLQCZ]*)/g)) { const n = v.trim() ? v.trim().split(/ +/).map(q => +q / 1000) : []; if (c === 'M') sp.moveTo(n[0], n[1]); else if (c === 'L') { if (Math.hypot(n[0] - X, n[1] - Y) > .002) sp.lineTo(n[0], n[1]); } else if (c === 'Q') sp.quadraticCurveTo(...n); else if (c === 'C') sp.bezierCurveTo(...n); if (n.length) { X = n[n.length - 2]; Y = n[n.length - 1]; } }
    return sp.toShapes();
  }
  function letter(ch) { return glyph[ch] || (glyph[ch] = welded(new T.ExtrudeGeometry(shapes(ch), { depth: .1, curveSegments: 5, bevelEnabled: true, bevelThickness: .075, bevelSize: .028, bevelOffset: -.012, bevelSegments: 4 }))); }
  function backing(ch) { return back[ch] || (back[ch] = welded(new T.ExtrudeGeometry(shapes(ch), { depth: .03, curveSegments: 4, bevelEnabled: true, bevelThickness: .02, bevelSize: .07, bevelSegments: 2 }))); }
  const width = (s, gap = 0) => [...s].reduce((w, c) => w + (GLYPHS[c] ? GLYPHS[c][0] / 1000 + gap : .3), 0);
  // text as one mesh, centred on x and y. pass each:true to get one group per letter, so they can swing
  function letters(text, colors, size, o = {}) {
    const out = new T.Group(), W = width(text, o.gap || 0) * size; let x = -W / 2, i = 0; const all = new Kit();
    for (const ch of text) {
      if (!GLYPHS[ch]) { x += .3 * size; continue; } const w = GLYPHS[ch][0] / 1000 * size, k = o.each ? new Kit() : all, cx = x + w / 2, ox = o.each ? -w / 2 : x, r = o.wob ? Math.sin(i * 2.7) * o.wob : 0;
      if (o.back) k.add(backing(ch), o.back, [ox, -.36 * size, -.06 * size], [0, 0, r], size, 'stuff'); k.add(letter(ch), colors[i % colors.length], [ox, -.36 * size, 0], [0, 0, r], size, 'stuff');
      if (o.each) { const g = k.build(o.shadow !== false, o.fuzz); g.position.x = cx; g.userData.i = i; out.add(g); } x += w + (o.gap || 0) * size; i++;
    }
    if (!o.each) out.add(all.build(o.shadow !== false, o.fuzz)); out.userData.w = W; return out;
  }

  // ---------- feelings: small stuffed things that float up ----------
  const heart = (() => { const s = new T.Shape(); s.moveTo(0, -.42); s.bezierCurveTo(-.2, -.22, -.52, -.02, -.5, .22); s.bezierCurveTo(-.48, .48, -.12, .5, 0, .24); s.bezierCurveTo(.12, .5, .48, .48, .5, .22); s.bezierCurveTo(.52, -.02, .2, -.22, 0, -.42); return welded(new T.ExtrudeGeometry(s, { depth: .1, curveSegments: 8, bevelEnabled: true, bevelThickness: .09, bevelSize: .05, bevelSegments: 4 })); })();
  const FEEL = { heart: () => { const k = new Kit(); k.add(heart, '#ff4a78', [0, 0, 0], [0, 0, 0], .62, 'stuff'); return k.build(false); }, cash: () => letters('$', ['#5fc86a'], .85, { shadow: false }), mad: () => letters('!', ['#e8322c'], 1, { shadow: false }), huh: () => letters('?', ['#8a5aff'], .85, { shadow: false }) }, pops = [], root = new T.Group();
  function feel(kind, x, y, z) { let p = pops.find(p => p.t <= 0 && p.kind === kind); if (!p) { if (pops.length > 26) return; p = { kind, m: FEEL[kind]() }; p.m.traverse(o => { if (o.userData.fur != null) o.visible = o.userData.fur % 2 === 1; }); root.add(p.m); pops.push(p); } Object.assign(p, { t: 1.5, x: x + R(-.25, .25), y, z, s: R(-.4, .4), r: R(0, 6) }); p.m.visible = true; }
  function feelings(dt) { for (const p of pops) if (p.t > 0) { p.t -= dt; const k = 1 - p.t / 1.5; p.m.position.set(p.x + Math.sin(k * 7 + p.r) * .14, p.y + Math.sqrt(k) * 1.25, p.z); p.m.rotation.y = Math.sin(k * 6 + p.r) * .8; p.m.rotation.z = p.s; p.m.scale.setScalar(Math.max(.001, Math.min(1, k * 8) * Math.min(1, p.t * 3) * .8)); if (p.t <= 0) p.m.visible = false; } }

  const waves = [], waveG = new T.TorusGeometry(1, .06, 8, 56); waveG.rotateX(Math.PI / 2);
  function wave(x, z, color, size = 7) { let w = waves.find(w => w.t <= 0); if (!w) { w = { m: new T.Mesh(waveG, new T.MeshBasicMaterial({ transparent: true, depthWrite: false })) }; root.add(w.m); waves.push(w); } w.t = 1; w.size = size; w.m.material.color.set(color).multiplyScalar(1.8); w.m.position.set(x, .25, z); w.m.visible = true; }
  const waving = dt => { for (const w of waves) if (w.t > 0) { w.t -= dt * 1.7; const k = 1 - w.t; w.m.scale.set(.3 + Math.sqrt(k) * w.size, 1 + k * 5, .3 + Math.sqrt(k) * w.size); w.m.material.opacity = Math.max(0, w.t) * .9; if (w.t <= 0) w.m.visible = false; } };

  // ---------- rain, from the leak ----------
  const rain = (() => { const n = 1500, P = new Float32Array(n * 6), E = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = R(-17, 17), y = R(0, 13), z = R(-11, 14); for (let j = 0; j < 2; j++) { P.set([x, y, z], i * 6 + j * 3); E[i * 2 + j] = j; } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('e', new T.BufferAttribute(E, 1));
    const m = new T.LineSegments(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: clock }, vertexShader: 'attribute float e; uniform float t; varying float a; void main(){ vec3 p=position; p.y=mod(p.y-t*(15.+fract(p.x*7.)*4.),13.)+e*1.05; p.x+=e*.1; a=mix(.85,.12,e); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }', fragmentShader: 'varying float a; void main(){ gl_FragColor=vec4(.82*1.3,.93*1.3,1.3,a); }' })); m.frustumCulled = false; m.visible = false; root.add(m); return m; })();

  // the arrow that says HERE
  const arrow = (() => { const s = new T.Shape(); s.moveTo(0, -.62); s.lineTo(.5, -.02); s.lineTo(.2, -.02); s.lineTo(.2, .55); s.lineTo(-.2, .55); s.lineTo(-.2, -.02); s.lineTo(-.5, -.02); s.closePath(); const o = { depth: .16, curveSegments: 2, bevelEnabled: true, bevelThickness: .08, bevelSize: .05, bevelSegments: 4 }, k = new Kit(); k.add(welded(new T.ExtrudeGeometry(s, Object.assign({}, o, { depth: .05, bevelSize: .12 }))), '#2a1a3a', [0, 0, -.1], [0, 0, 0], 1, 'stuff').add(welded(new T.ExtrudeGeometry(s, o)), '#ffd24a', [0, 0, -.04], [0, 0, 0], 1, 'stuff'); const g = k.build(false); g.visible = false; root.add(g); return g; })();

  // ---------- hats ----------
  const hatBox = {};
  function hat(id) {
    const H = HATS[id], g = new T.Group(); if (H.alive) { const p = Art.goat(); p.root.scale.setScalar(.62); p.root.position.y = -.04; const turn = new T.Group(); turn.rotation.y = .75; turn.add(p.root); g.add(turn); g.userData.alive = p.root; p.root.traverse(o => { if (o.userData.fur != null) o.visible = o.userData.fur % 2 === 1; }); return g; }
    if (!hatBox[id]) { const k = new Kit(); H.draw(k, G); const o = { base: k.build() }; if (H.top) { const t = new Kit(); H.top(t, G); o.top = t.build(); } hatBox[id] = o; } g.add(hatBox[id].base.clone()); if (hatBox[id].top) { const t = hatBox[id].top.clone(); t.position.y = H.topY; g.add(t); g.userData.spin = t; } return g;
  }

  // ---------- tools, so work looks like work ----------
  const TOOLS = {
    tape() { const k = new Kit(); k.add(G.torus(.13, .055, 22), '#c2c0ba', [0, -.02, .08], [0, 1.57, 0], 1, 'gloss').add(G.torus(.085, .02, 18), '#b88a54', [0, -.02, .08], [0, 1.57, 0], [1, 1, 3]).add(G.box(.09, .24, .012, .004), '#d0cec8', [0, -.2, .2], [.35, 0, 0], 1, 'gloss'); return k.build(); },
    mop() { const k = new Kit(); k.add(G.cyl(.028, .028, 1.5, 10), '#d8a45c', [0, -.25, .1], [0, 0, 0]).add(G.box(.36, .07, .12, .03), '#e2453a', [0, -.98, .1], [0, 0, 0], 1, 'gloss'); for (let i = 0; i < 11; i++) k.add(G.cap(.036, .2), i % 2 ? '#fffaf0' : '#e8e2d4', [(i - 5) * .036, -1.12, .1 + (i % 3 - 1) * .05], [(i % 3 - 1) * .3, 0, (i - 5) * .07], 1, 'plush'); return k.build(); },
    broom() { const k = new Kit(); k.add(G.cyl(.028, .028, 1.4, 10), '#2f9c8a', [0, -.2, .1], [0, 0, 0], 1, 'gloss'); for (let i = 0; i < 13; i++) k.add(G.cone(.04, .42, 6), i % 2 ? '#e8b83a' : '#d8a22c', [(i - 6) * .034, -1.0, .1], [3.14, 0, (i - 6) * -.05]); k.add(G.box(.4, .08, .12, .03), '#e2453a', [0, -.82, .1]); return k.build(); },
    foam() { const k = new Kit(); k.add(G.cyl(.12, .12, .46, 18), '#e02a2a', [0, -.12, .12], [1.2, 0, 0], 1, 'gloss').add(G.cyl(.05, .05, .1, 10), '#26262e', [0, -.02, -.12], [1.2, 0, 0], 1, 'gloss').add(G.cone(.07, .2, 12), '#26262e', [.02, -.16, .42], [1.6, 0, 0], 1, 'gloss'); return k.build(); }
  }, made = {};
  const tool = n => { if (!made[n]) made[n] = TOOLS[n](); return made[n].clone(); };

  return { arrow, hat, root, wave, waving, rain, feel, feelings, flame, smokeMesh: puffM, puff, steam, smoke, dust, update, blob, letters, width, tool, clock };
})();
