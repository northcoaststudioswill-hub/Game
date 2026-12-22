/**
 * What a frame costs, for a fixed set of views at each quality level, so passes can be compared.
 *   node tools/perf.cjs [levels=high,balanced,low] [views=all] [--minute] [--json file]
 *
 * Measured exactly: draws, triangles (shadow passes included), textures and geometry memory, texture reads
 *   per pixel (every fragment shader is rewritten to count its own reads, so branches and loops are honest),
 *   how many layers are shaded per pixel, CPU time per system and garbage per frame (V8's allocation sampler).
 * NOT a frame rate: the machine that runs this has no graphics card. "soft ms" is the software renderer's time for
 *   the same picture; use it only to compare two versions on the same machine, with nothing else running.
 * DETAIL=1 adds the reads of each post pass and which materials the scene's reads go to.
 * --minute plays a scripted minute at the first level given and lists the long frames (work inside one tick).
 */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const args = process.argv.slice(2), opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null; }, flag = (k) => { const i = args.indexOf(k); return i >= 0 && !!args.splice(i, 1); };
const json = opt('--json'), minute = flag('--minute'), noCpu = flag('--no-cpu');
const levels = (args[0] || 'high,balanced,low').split(','), only = args[1] && args[1] !== 'all' ? args[1].split(',') : null;
const PAGE = 'file://' + path.resolve(__dirname, '..', process.env.PAGE || 'game.html');
// name: [day, hour, x, z, yaw, pitch, dist, chat?]
const VIEWS = {
  plaza: [3, 10, 3, 13, 0.25, 0.16, 5], overlook: [3, 10, 3, 13, 2.4, 0.6, 9], street: [3, 10, 22, 0, 1.4, 0.1, 4.6],
  talk: [3, 10, 3, 13, 0.25, 0.16, 5, 1], night: [3, 21.6, 3, 13, 0.25, 0.16, 5], rain: ['rain', 0, 3, 13, 0.25, 0.16, 5],
  quay: [26, 10, -78, -1.5, 0.3, 0.16, 5], lane: [26, 10, -80, -13, 1.75, 0.12, 5], foot: [26, 10, -59, 3, 2.2, 0.2, 6], quaynight: [26, 21.6, -88, 2, -0.9, 0.2, 7], // over the canal, bridge down
  tavern: [12, 20.5, 'tavern'], attic: [12, 11, 'home'], window: [12, 17, 'home', 0, Math.PI], // looking out of her window, which shows a picture of the plaza
};
/* runs in the page before anything else */
function inject() {
  // frames on demand
  const raf = window.requestAnimationFrame.bind(window); let cb = null; window.__manual = false; window.__clock = 0;
  window.requestAnimationFrame = (f) => { if (!window.__done || !window.__manual) return raf((t) => { cb = f; f(window.__manual ? window.__clock : t); }); cb = f; return 1; };
  window.__step = (n = 1, ms = 1000 / 60) => { for (let i = 0; i < n; i++) { window.__clock += ms; const f = cb; f(window.__clock); } };
  window.__take = () => { window.__manual = true; window.__clock = performance.now(); return new Promise((r) => setTimeout(r, 400)); };
  // CPU and garbage are measured with the draw calls swallowed: the software renderer would only get in the way
  for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const d = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (!window.__nodraw) d.apply(this, a); }; }
  // fragment shaders that can report how many texture reads they made
  const P = WebGL2RenderingContext.prototype, src = P.shaderSource;
  const FN = ['sampler2D', 'sampler2DArray', 'samplerCube'].map((s) => { const c = s === 'sampler2D' ? 'vec2' : 'vec3'; return `vec4 T_(highp ${s} s, ${c} u){gT_+=1.0;return texture(s,u);} vec4 T_(highp ${s} s, ${c} u, float b){gT_+=1.0;return texture(s,u,b);} vec4 TL_(highp ${s} s, ${c} u, float l){gT_+=1.0;return textureLod(s,u,l);} vec4 TG_(highp ${s} s, ${c} u, ${s === 'samplerCube' ? 'vec3 x, vec3 y' : 'vec2 x, vec2 y'}){gT_+=1.0;return textureGrad(s,u,x,y);}`; }).join('\n')
    + '\nfloat T_(highp sampler2DShadow s, vec3 u){gT_+=1.0;return texture(s,u);} float T_(highp samplerCubeShadow s, vec4 u){gT_+=1.0;return texture(s,u);} float T_(highp sampler2DArrayShadow s, vec4 u){gT_+=1.0;return texture(s,u);}';
  P.shaderSource = function (sh, s) {
    if (window.__countable && this.getShaderParameter(sh, this.SHADER_TYPE) === this.FRAGMENT_SHADER && /pc_fragColor/.test(s) && !/packDepthToRGBA\(\s*fragCoordZ|gl_FragColor = packDepth/.test(s.slice(s.lastIndexOf('void main')))) {
      s = s.replace(/#define texture2D texture\n/g, '').replace(/#define textureCube texture\n/g, '').replace(/#define texture2DLodEXT textureLod\n|#define texture2DGradEXT textureGrad\n|#define textureCubeLodEXT textureLod\n|#define textureCubeGradEXT textureGrad\n/g, '')
        .replace(/\b(texture2DLodEXT|textureCubeLodEXT|textureLod)\s*\(/g, 'TL_(').replace(/\b(texture2DGradEXT|textureCubeGradEXT|textureGrad)\s*\(/g, 'TG_(').replace(/\b(texture2D|textureCube|texture)\s*\(/g, 'T_(');
      const pos = Math.max(0, s.indexOf('layout(location = 0) out highp vec4 pc_fragColor;'));
      s = s.slice(0, pos) + 'precision highp float; precision highp int; precision highp sampler2DShadow; precision highp samplerCubeShadow; precision highp sampler2DArrayShadow; precision highp sampler2DArray;\nfloat gT_ = 0.0; uniform float uCount_;\n' + FN + '\n' + s.slice(pos);
      const end = s.lastIndexOf('}'); s = s.slice(0, end) + '\n if (uCount_ > 0.5) pc_fragColor = vec4(1.0, gT_, 0.0, 1.0);\n}';
    }
    return src.call(this, sh, s);
  };
}
/* helpers inside the page */
function lib() {
  const { G, THREE } = __api, r = G.renderer, gl = r.getContext(), P = window.__perf = {};
  document.querySelectorAll('#toast,#debug').forEach((e) => (e.style.visibility = 'hidden'));
  P.view = async (v) => {
    const [day, h, x, z, yaw, pitch, dist, chat] = v;
    if (day === 'rain') { for (let d = 3; d < 84; d++) { const s = G.weather._spell(d); if (s) { G.day = d; G.hour = s[0] + 1.6; break; } } __api.startDay(false); }
    else { G.hour = h; if (G.day !== day) G.day = day; __api.startDay(false); }
    G.post.render = () => {}; // only the last frames are drawn
    let q = Math.random; let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    __step(90); const room = typeof x === 'string' && G.rooms[x]; if (typeof x === 'string' && !room) throw new Error('no such room'); if (room) { G.rooms.put(room); if (yaw) G.cam.yaw = yaw; __step(150); Math.random = q; delete G.post.render; __step(12); return; }
    if (x < -46) { G.campaign._set({ id: 'x' }, { bridge: 'down' }); G.low.sync(); for (const c of G.low.people) c.placeForHour(G.hour); }
    G.player.body.pos.set(x, 0, z); G.cam.yaw = yaw; G.cam.pitch = pitch; G.cam.dist = dist; G.cam.cur = null;
    if (chat) { const c = G.citizens.filter((c) => c.awake && !c.busy && c.state !== 'rundown').sort((a, b) => a.pos.distanceTo(G.player.pos) - b.pos.distanceTo(G.player.pos))[0]; G.player.body.pos.copy(c.pos).x += 1.1; __api.openChat(c); }
    __step(150); Math.random = q; delete G.post.render; __step(2);
  };
  P.leave = () => { if (G.dialog) { document.querySelector('#dlgOpts')?.lastChild?.click(); G.dialog = null; G.player.state = 'free'; for (const c of G.citizens) if (c.chatWith) c.endChat(); } };
  const mats = () => { const S = new Set(); G.scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => S.add(m)); }); return S; };
  const setCount = (on) => { for (const p of r.info.programs) { const l = gl.getUniformLocation(p.program, 'uCount_'); if (l) { gl.useProgram(p.program); gl.uniform1f(l, on ? 1 : 0); } } r.resetState(); };
  const avg = (t) => { const w = t.width, h = t.height, a = new Float32Array(w * h * 4); r.readRenderTargetPixels(t, 0, 0, w, h, a); let x = 0, y = 0; for (let i = 0; i < a.length; i += 4) { x += a[i]; y += a[i + 1]; } return [x / (w * h), y / (w * h)]; };
  const rt = (w, h) => new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, depthBuffer: true });
  P.count = (detail) => { // layers and texture reads, scene then each post pass
    const post = G.post, V = r.getDrawingBufferSize(new THREE.Vector2()), out = { passes: {} }, auto = r.shadowMap.autoUpdate;
    out.draws = out.tris = 0; const N = G.rooms?.shown ? 15 : 4, shot = () => { const p = G.post.render; G.post.render = function (...a) { p.apply(this, a); out.draws += r.info.render.calls / N; out.tris += r.info.render.triangles / N; }; const V = G.rooms?.view, take = V?.take; let extra = 0; if (take) V.take = function (...a) { r.info.autoReset = false; r.info.reset(); take.apply(this, a); extra++; out.view = [r.info.render.calls, r.info.render.triangles]; }; __step(N); if (take) { delete V.take; out.views = extra / N; } delete G.post.render; }; shot(); // four real frames: shadow maps may take turns
    { const ry = r.shadowMap.enabled; r.info.reset(); r.shadowMap.autoUpdate = false; const h = G.world.heart.light.shadow, n = h.needsUpdate, sn = G.sky.sun.shadow.needsUpdate; h.needsUpdate = false; G.sky.sun.shadow.needsUpdate = false; r.setRenderTarget(post.t ? post.t.scene : null); r.render(G.scene, G.camera); out.sceneDraws = r.info.render.calls; out.sceneTris = r.info.render.triangles; r.setRenderTarget(null); h.needsUpdate = n; G.sky.sun.shadow.needsUpdate = sn; r.shadowMap.enabled = ry; }
    r.shadowMap.autoUpdate = false;
    const keep = [...mats()].map((m) => [m, m.blending, m.blendSrc, m.blendDst, m.blendEquation, m.blendSrcAlpha, m.blendDstAlpha, m.alphaToCoverage, m.premultipliedAlpha]);
    // the programs must be the ones the frame uses: warm the count target's variants first, then count
    const T = rt(V.x, V.y); T.texture.colorSpace = post.q.on ? '' : r.outputColorSpace; const old = r.getClearColor(new THREE.Color()), oa = r.getClearAlpha();
    for (const [m] of keep) { m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneFactor; m.blendEquation = THREE.AddEquation; m.blendSrcAlpha = m.blendDstAlpha = null; m.alphaToCoverage = false; }
    r.setClearColor(0, 0); r.setRenderTarget(T); r.render(G.scene, G.camera); setCount(true); r.setRenderTarget(T); r.clear(); r.render(G.scene, G.camera);
    [out.layers, out.reads] = avg(T);
    if (detail) { // which materials the work goes to
      const kind = (m) => (/^onBeforeCompile|^\s*$/.test(m.customProgramCacheKey()) || m.customProgramCacheKey().length > 40 ? m.type.replace('Mesh', '').replace('Material', '') + (m.normalMap ? '+n' : '') + (m.uniforms ? ':' + (m.fragmentShader.length) : '') : m.customProgramCacheKey()), K = {};
      for (const [m] of keep) (K[kind(m)] ||= []).push(m); out.kinds = {};
      for (const [k, list] of Object.entries(K)) { for (const [m] of keep) m.colorWrite = list.includes(m); r.setRenderTarget(T); r.clear(); r.render(G.scene, G.camera); const [l, n] = avg(T); if (l > 0.004) out.kinds[k] = `${l.toFixed(3)} x ${(n / l).toFixed(1)}`; }
      for (const [m] of keep) m.colorWrite = true;
    }
    setCount(false);
    for (const [m, ...k] of keep) [m.blending, m.blendSrc, m.blendDst, m.blendEquation, m.blendSrcAlpha, m.blendDstAlpha, m.alphaToCoverage, m.premultipliedAlpha] = k;
    r.setClearColor(old, oa); T.dispose();
    const px = V.x * V.y; out.postReads = 0;
    if (post.t) {
      const pass = post._pass.bind(post); post._pass = (mat, target, source) => {
        pass(mat, target, source); const w = target ? target.width : V.x, h = target ? target.height : V.y, C = rt(w, h); C.texture.colorSpace = target ? '' : r.outputColorSpace; r.setRenderTarget(C); r.render(post.view, post.cam); setCount(true); r.setRenderTarget(C); r.render(post.view, post.cam); const [, n] = avg(C); setCount(false); C.dispose();
        out.passes[mat.name] = +(((out.passes[mat.name] || 0) + n * w * h / px)).toFixed(3); out.postReads += n * w * h / px; r.setRenderTarget(target);
      };
      post.render(G.sky, { talk: G.ui.talkcam.on?.plan ? 1 : 0 }); post._pass = pass; delete post._pass;
    }
    r.shadowMap.autoUpdate = auto; r.setRenderTarget(null); __step(1);
    const mem = r.info.memory; out.textures = mem.textures; out.geometries = mem.geometries; return out;
  };
  P.soft = (n = 5) => { const T = [], px = new Uint8Array(4); for (let i = 0; i < n; i++) { __step(1); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t = performance.now(); G.post.render(G.sky, { talk: G.ui.talkcam.on?.plan ? 1 : 0 }); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); T.push(performance.now() - t); } return T.sort((a, b) => a - b)[0]; };
  P.memory = () => { // bytes in buffers, and in pictures (mip levels included)
    const seen = new Set(); let g = 0, t = 0, tris = {}; const tex = new Set();
    const addT = (x) => { if (x?.isTexture && !tex.has(x)) { tex.add(x); const im = x.image; if (!im?.width) return; const b = x.type === THREE.HalfFloatType ? 8 : x.type === THREE.FloatType ? 16 : x.format === THREE.RedFormat ? 1 : 4; t += im.width * im.height * (im.depth || 1) * b * (x.generateMipmaps ? 1.333 : 1); } };
    G.scene.traverse((o) => { if (o.geometry) for (const a of [...Object.values(o.geometry.attributes), o.geometry.index]) { const arr = a?.array || a?.data?.array; if (arr && !seen.has(arr)) { seen.add(arr); g += arr.byteLength; } } if (o.material) for (const m of [].concat(o.material)) { for (const v of Object.values(m)) addT(v); for (const v of Object.values(m.uniforms || {})) addT(v?.value); const u = r.properties.get(m).uniforms; for (const v of Object.values(u || {})) addT(v?.value); } });
    let targets = 0; const s = G.sky.sun.shadow; if (G.renderer.shadowMap.enabled) for (const q of [s, G.world.heart.light.shadow]) if (q.map) targets += q.map.width * q.map.height * (q.map.depth || 1) * (q.isPointLightShadow ? 6 : 1) * 4;
    if (G.post.t) for (const x of Object.values(G.post.t)) { const b = x.texture?.type === THREE.HalfFloatType ? 8 : 4; targets += x.width * x.height * (b * (1 + (x.samples || 0)) + (x.depthBuffer ? 4 * (1 + (x.samples || 0)) : 0)); }
    return { geometryMB: g / 1e6, textureMB: t / 1e6, targetMB: targets / 1e6 };
  };
  P.near = () => G.bodies.filter((b) => b.body.isNear && b.awake !== false).map((b) => { let n = 0; for (const m of b.body.char.meshes) if (m.visible) n += (m.geometry.index?.count || m.geometry.attributes.position.count) / 3; return Math.round(n / 100) / 10; });
  // CPU: time inside each system, by wrapping its methods
  P.cpu = (frames) => {
    const T = {}, un = []; const wrap = (o, k, name) => { if (!o?.[k]) return; const own = Object.hasOwn(o, k), f = o[k]; o[k] = function (...a) { const t = performance.now(); try { return f.apply(this, a); } finally { T[name] = (T[name] || 0) + performance.now() - t; } }; un.push(() => (own ? (o[k] = f) : delete o[k])); };
    for (const [k, n] of [['world', 'city'], ['sky', 'sky'], ['air', 'air'], ['weather', 'weather'], ['events', 'game'], ['errands', 'game'], ['projects', 'game'], ['stories', 'game'], ['campaign', 'game'], ['action', 'game'], ['courier', 'game'], ['guide', 'interface'], ['sound', 'sound'], ['cam', 'camera']]) wrap(G[k], 'update', n);
    wrap(G.ui, 'frame', 'interface'); wrap(G.ui, 'after', 'interface'); wrap(G.ui.hud, 'draw', 'interface'); wrap(G.post, 'render', 'submit');
    const A = G.player.body.anim.constructor.prototype, C = G.citizens[0].constructor.prototype; wrap(A, 'update', 'animation'); wrap(C, 'update', 'citizens');
    const t0 = performance.now(), ms = []; for (let i = 0; i < frames; i++) { const t = performance.now(); __step(1); ms.push(performance.now() - t); }
    const all = performance.now() - t0; un.forEach((f) => f()); for (const k in T) T[k] /= frames; ms.sort((a, b) => a - b);
    return { total: all / frames, p99: ms[Math.floor(frames * 0.99)], ...T };
  };
}
(async () => {
  const browser = await chromium.launch({ args: ['--js-flags=--expose-gc', '--enable-precise-memory-info'] }), out = {};
  const f = (x, n = 1) => (x === undefined ? '-' : Number(x).toFixed(n));
  const open = async (level, count, w = 640, h = 400, extra = '') => {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    page.on('pageerror', (e) => console.log('PAGEERROR', e.message)); if (process.env.V) page.on('console', (m) => console.log(m.text().slice(0, 600)));
    await page.addInitScript(inject); await page.addInitScript(`window.__countable = ${!!count}`);
    const t = Date.now(); await page.goto(PAGE + `?new&debug&day=3&h=10&quality=${level}${extra}`); await page.waitForFunction('window.__done === true', null, { timeout: 240000 });
    page.loadMs = Date.now() - t; await page.evaluate(lib); await page.evaluate('__take()'); return page;
  };
  if (minute) {
    const level = levels[0], page = await open(level, false, 480, 300);
    const cdp = await page.context().newCDPSession(page); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start');
    const R = await page.evaluate(async () => {
      const { G } = __api; const T = [], gl = G.renderer.getContext(), px = new Uint8Array(4), pt = (a, r) => [Math.cos(a) * r, Math.sin(a) * r]; let a = 0; __api.startDay(false); window.__nodraw = true;
      for (let i = 0; i < 3600; i++) { // a walk round the plaza and out into a street, the clock at four times its pace, one talk, rain, dusk
        a = i / 3600 * Math.PI * 4; const out = i > 2400 && i < 3000 ? 14 + 16 * Math.sin((i - 2400) / 600 * Math.PI) : 9 + 3 * Math.sin(i / 200), [x, z] = i > 2400 && i < 3000 ? [out, 1] : pt(a, out);
        if (!G.dialog) { G.player.body.pos.x += (x - G.player.body.pos.x) * 0.05; G.player.body.pos.z += (z - G.player.body.pos.z) * 0.05; } G.cam.yaw = a * 1.7; G.speed = 4;
        if (i === 900) { const c = G.citizens.filter((c) => c.awake && c.state !== 'rundown').sort((p, q) => p.pos.distanceTo(G.player.pos) - q.pos.distanceTo(G.player.pos))[0]; G.player.body.pos.copy(c.pos).x += 1.1; __api.openChat(c); }
        if (i === 1150) { G.dialog = null; for (const c of G.citizens) if (c.chatWith) c.endChat(); G.player.state = 'free'; document.querySelector('#dialog').hidden = true; }
        if (i === 1300) G.weather.window = [G.hour, G.hour + 1.5]; if (i === 3000) G.hour = 18.6;
        const t = performance.now(); __step(1); T.push([performance.now() - t, i]); if (i % 4 === 0) { await new Promise((r) => setTimeout(r)); }
      }
      T.sort((p, q) => q[0] - p[0]); const s = (q) => T[Math.floor(T.length * q)][0];
      return { over50: T.filter((t) => t[0] > 50).length, over16: T.filter((t) => t[0] > 16.7).length, over8: T.filter((t) => t[0] > 8).length, median: s(0.5), p1: s(0.01), worst: T.slice(0, 12).map(([ms, i]) => [+ms.toFixed(1), i]), programs: G.renderer.info.programs.length };
    });
    const { profile } = await cdp.send('Profiler.stop'); if (json) fs.writeFileSync(json, JSON.stringify(profile));
    console.log(`scripted minute (${level}): tick median ${f(R.median, 2)} ms, slowest 1% ${f(R.p1, 1)} ms, over 8 ms ${R.over8}, over 16.7 ms ${R.over16}, over 50 ms ${R.over50}\n  worst [ms, frame]: ${JSON.stringify(R.worst)}`);
    await browser.close(); return;
  }
  console.log('view      level     draws  tris K (scene)   layers  reads/px scene+post   soft ms   near citizens K   (640x400)');
  for (const level of levels) {
    let page = await open(level, true); out[level] = { load: page.loadMs };
    for (const [name, v] of Object.entries(VIEWS)) {
      if (only && !only.includes(name)) continue;
      await page.evaluate((v) => __perf.view(v), v); const c = await page.evaluate((d) => __perf.count(d), !!process.env.DETAIL); c.near = await page.evaluate('__perf.near()'); c.soft = await page.evaluate('__perf.soft()'); await page.evaluate('__perf.leave()');
      out[level][name] = c;
      console.log(`${name.padEnd(9)} ${level.padEnd(9)} ${String(Math.round(c.draws)).padStart(4)}  ${f(c.tris / 1e3, 0).padStart(5)} (${f(c.sceneTris / 1e3, 0).padStart(4)})     ${f(c.layers, 2)}    ${f(c.reads)} + ${f(c.postReads)}`.padEnd(80) + `${f(c.soft, 0).padStart(5)}     ${c.near.join(' ')}${c.view ? `   + window picture ${c.view[0]} draws, ${f(c.view[1] / 1e3, 0)}K, every ${f(1 / c.views, 0)} frames` : ''}`);
      if (process.env.DETAIL) console.log('    ' + JSON.stringify(c.passes) + '\n    layers x reads each: ' + JSON.stringify(c.kinds));
    }
    const m = (out[level].memory = await page.evaluate('__perf.memory()')); console.log(`memory    ${level.padEnd(9)} geometry ${f(m.geometryMB)} MB, textures ${f(m.textureMB)} MB, render targets ${f(m.targetMB)} MB at 640x400`);
    await page.close();
    if (noCpu) continue;
    page = await open(level, false, 480, 300); await page.evaluate((v) => __perf.view(v), VIEWS.plaza); await page.evaluate('window.__nodraw = true; __perf.cpu(120)');
    const c = (out[level].cpu = await page.evaluate('__perf.cpu(600)'));
    console.log(`cpu ms    ${level.padEnd(9)} ` + Object.entries(c).map(([k, v]) => `${k} ${f(v, 2)}`).join(', '));
    const cdp = await page.context().newCDPSession(page); await cdp.send('HeapProfiler.enable');
    await cdp.send('HeapProfiler.startSampling', { samplingInterval: 512, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
    await page.evaluate('__step(300)'); const { profile } = await cdp.send('HeapProfiler.stopSampling'); const by = {}; let sum = 0;
    (function walk(n) { const k = `${n.callFrame.functionName || '?'}:${n.callFrame.lineNumber}`; by[k] = (by[k] || 0) + n.selfSize; sum += n.selfSize; n.children.forEach(walk); })(profile.head);
    out[level].garbageKB = sum / 300 / 1024; console.log(`garbage   ${level.padEnd(9)} ${f(sum / 300 / 1024)} KB a frame; most: ${Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${k} ${f(v / 300 / 1024)}`).join(', ')}`);
    await page.close();
  }
  if (json) fs.writeFileSync(json, JSON.stringify(out, null, 1));
  await browser.close();
})();
