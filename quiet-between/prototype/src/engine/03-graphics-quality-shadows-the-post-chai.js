// ---------------------------------------------------------------- graphics quality, shadows, the post chain
// high: HDR post chain with MSAA and two-pass bloom, key-light shadows, two fixture lights.
// med (the phone default): post chain with one bloom pass, no shadows, one fixture light. low: straight to screen.
let GFXQ = COARSE ? 'med' : 'high';
try { const s = JSON.parse(localStorage.getItem('qb-settings') || '{}'); if (s.gfx) GFXQ = s.gfx; } catch (e) { }
{ const m = /[?&]gfx=(low|med|high)/.exec(location.search); if (m) GFXQ = m[1]; }
if (QB_SAFE) GFXQ = 'low';
renderer.shadowMap.enabled = GFXQ === 'high'; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
keyLight.castShadow = true; keyLight.shadow.mapSize.set(2048, 2048); keyLight.shadow.bias = -.0005; keyLight.shadow.normalBias = .04;
{ const sc = keyLight.shadow.camera; sc.left = -15; sc.right = 15; sc.top = 15; sc.bottom = -15; sc.near = 1; sc.far = 60; }
scene.add(keyLight.target);
const KEY_OFF = new THREE.Vector3(4, 9, 3).normalize().multiplyScalar(26);
// the key light rides along with Tender so its shadow box always covers the fight
function keyFollow() { keyLight.position.set(player.x + KEY_OFF.x, KEY_OFF.y, player.z + KEY_OFF.z); keyLight.target.position.set(player.x, 0, player.z); keyLight.target.updateMatrixWorld(); }
// everything that should throw a shadow: characters, crates, props. Level shells don't (the ceiling would black out the room).
function caster(o) { o.traverse(m => { if (m.isMesh && m.material && !m.material.transparent && (m.material.isMeshStandardMaterial)) { m.castShadow = true; m.receiveShadow = true; } }); return o; }
function shadowPass() { // floors and walls receive, small props cast; run once the level is built and again when the mission adds things
  scene.traverse(m => { if (!m.isMesh || !m.material || !m.material.isMeshStandardMaterial) return; m.receiveShadow = true;
    if (m.castShadow) return; let lv = false; for (let p = m.parent; p; p = p.parent) if (p === level) { lv = true; break; }
    if (lv) return; if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); const r = m.geometry.boundingSphere.radius * Math.max(m.scale.x, m.scale.y, m.scale.z);
    if (r < 14) m.castShadow = true; });
}
function setShadows(on) { renderer.shadowMap.enabled = on; scene.traverse(m => { if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => x.needsUpdate = true); }); if (on) shadowSweep = 0; }

// ---- a phone's texture budget. The game paints its textures on canvases up to 2048 wide; on a phone each is redrawn no wider
// than 512 (256 in safe mode) before it reaches the graphics chip. A texture that already got there has to be thrown away
// first: its storage keeps the size it was made at, and a smaller picture sent to it only fills a corner. ?fulltex keeps full size.
const TEXB = { on: (COARSE || QB_SAFE) && !QS.has('fulltex'), max: QB_SAFE ? 256 : 512, done: new WeakSet(), first: true };
function texBudget(root) {
  if (!TEXB.on || !root) return; const big = new Map(); // by picture: textures cloned from one another share it, and all of them have to let go of it together
  const see = t => { if (!t || !t.isTexture || TEXB.done.has(t)) return; const c = t.image; if (!c) return; TEXB.done.add(t); if (!(c instanceof HTMLCanvasElement) || Math.max(c.width, c.height) <= TEXB.max) return; const l = big.get(t.source); if (l) l.push(t); else big.set(t.source, [t]); };
  root.traverse(o => { if (o.material) for (const m of [].concat(o.material)) if (m) { for (const k in m) if (m[k] && m[k].isTexture) see(m[k]); if (m.uniforms) for (const k in m.uniforms) see(m.uniforms[k].value); } });
  for (const [src, list] of big) { const c = src.data; let w = c.width, h = c.height; while (Math.max(w, h) > TEXB.max) { w >>= 1; h >>= 1; } w = Math.max(1, w); h = Math.max(1, h);
    const s = document.createElement('canvas'); s.width = w; s.height = h; const g = s.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); g.scale(w / c.width, h / c.height); // scaled for whoever paints on it later
    for (const t of list) t.dispose(); src.data = s; for (const t of list) t.needsUpdate = true; }
}

const POST = { on: GFXQ !== 'low', grade: new THREE.Color(1, 1, 1), sat: 1, vig: .45, grain: .045, str: .75, hurt: 0, sz: new THREE.Vector2() };
const PVS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const postMat = (frag, uniforms) => new THREE.ShaderMaterial({ uniforms, vertexShader: PVS, fragmentShader: frag, depthTest: false, depthWrite: false });
function postInit() {
  const hf = THREE.HalfFloatType;
  POST.rt = new THREE.WebGLRenderTarget(4, 4, { type: hf, samples: GFXQ === 'high' && !HU ? 4 : 0 }); // the gallery's ports to open space resolve badly with MSAA
  POST.rt.depthTexture = new THREE.DepthTexture(4, 4); POST.rt.depthTexture.type = THREE.UnsignedIntType;
  POST.c = new THREE.WebGLRenderTarget(4, 4, { type: hf, depthBuffer: false }); POST.d = new THREE.WebGLRenderTarget(4, 4, { type: hf, depthBuffer: false });
  POST.a = new THREE.WebGLRenderTarget(4, 4, { type: hf, depthBuffer: false }); POST.b = new THREE.WebGLRenderTarget(4, 4, { type: hf, depthBuffer: false });
  POST.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); POST.scene = new THREE.Scene();
  POST.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); POST.quad.frustumCulled = false; POST.scene.add(POST.quad);
  // bright pass: four taps while downsampling so a thin strip light doesn't shimmer
  POST.bright = postMat(`uniform sampler2D t; uniform vec2 px; uniform float th; varying vec2 vUv;
    void main(){ vec3 c = (texture2D(t, vUv + px * vec2(-1., -1.)).rgb + texture2D(t, vUv + px * vec2(1., -1.)).rgb + texture2D(t, vUv + px * vec2(-1., 1.)).rgb + texture2D(t, vUv + px * vec2(1., 1.)).rgb) * .25;
      if (any(isnan(c)) || any(isinf(c))) c = vec3(0.); c = min(c, vec3(4.)); // no single pixel gets to light up the room through the bloom
      float m = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(th, th + .55, m), 1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: .78 } });
  POST.blur = postMat(`uniform sampler2D t; uniform vec2 d; varying vec2 vUv;
    void main(){ vec3 c = texture2D(t, vUv).rgb * .227027;
      c += (texture2D(t, vUv + d).rgb + texture2D(t, vUv - d).rgb) * .1945946; c += (texture2D(t, vUv + d * 2.).rgb + texture2D(t, vUv - d * 2.).rgb) * .1216216;
      c += (texture2D(t, vUv + d * 3.).rgb + texture2D(t, vUv - d * 3.).rgb) * .054054; c += (texture2D(t, vUv + d * 4.).rgb + texture2D(t, vUv - d * 4.).rgb) * .016216;
      gl_FragColor = vec4(c, 1.); }`, { t: { value: null }, d: { value: new THREE.Vector2() } });
  // composite: bloom, location grade, hurt warp and fringing, acid at the edges, low-health drain, vignette, grain
  POST.comp = postMat(`#include <packing>
    uniform sampler2D t, bl, sc, dep, drops; uniform float rain, aspect; uniform vec2 opx; uniform float ink; uniform float focus, dof, near, far, skyKeep; uniform float time, str, hurt, acid, low, sat, vig, grain, bloomOn, tone; uniform vec3 grade; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec2 uv = vUv, cc = uv - .5; float r2 = dot(cc, cc);
      uv += vec2(sin(uv.y * 23. + time * 9.), cos(uv.x * 19. + time * 7.)) * (.0035 * hurt + .002 * acid) * smoothstep(.02, .3, r2);
      if (rain > .01) { vec2 du = vec2(uv.x * aspect, uv.y) * 1.6 + vec2(0., time * .012); vec4 dr = texture2D(drops, du), dr2 = texture2D(drops, du * .7 + vec2(.37, time * .02));
        vec2 off = (dr.rg - .5) * dr.a + (dr2.rg - .5) * dr2.a * .8; uv += off * .03 * rain; }
      float ab = .0007 + hurt * .01 + acid * .004;
      vec3 col = vec3(texture2D(t, uv + cc * ab).r, texture2D(t, uv).g, texture2D(t, uv - cc * ab).b);
      if (any(isnan(col)) || any(isinf(col))) col = vec3(0.);
      // depth of field: things well beyond her soften; the sky through a window stays sharp
      float dz = texture2D(dep, uv).x, z = -perspectiveDepthToViewZ(dz, near, far);
      float coc = smoothstep(focus * 1.4 + 3., focus * 1.4 + 22., z) * dof; if (dz > .99999 && skyKeep > .5) coc = 0.;
      vec3 sb = texture2D(sc, uv).rgb; if (any(isnan(sb)) || any(isinf(sb))) sb = col; col = mix(col, sb, coc);
      // ink: an outline wherever depth jumps (the edge of a figure against the room, a crate against the floor)
      if (ink > .01 && dz < .99999) { float zl = -perspectiveDepthToViewZ(texture2D(dep, uv - vec2(opx.x, 0.)).x, near, far), zr = -perspectiveDepthToViewZ(texture2D(dep, uv + vec2(opx.x, 0.)).x, near, far);
        float zu = -perspectiveDepthToViewZ(texture2D(dep, uv + vec2(0., opx.y)).x, near, far), zd = -perspectiveDepthToViewZ(texture2D(dep, uv - vec2(0., opx.y)).x, near, far);
        float e = max(max(abs(zl - z), abs(zr - z)), max(abs(zu - z), abs(zd - z))) / max(z, .5);
        col = mix(col, vec3(.05, .04, .045), smoothstep(.02, .055, e) * ink * .9 * (1. - smoothstep(60., 180., z))); }
      col += texture2D(bl, uv).rgb * str * bloomOn;
      col *= grade;
      { float l0 = dot(col, vec3(.2126, .7152, .0722)); col *= mix(vec3(1.), mix(vec3(.86, .97, 1.12), vec3(1.09, 1.0, .86), smoothstep(.06, .55, l0)), tone); } // the signature split: cool shadows, warm lights
      float l = dot(col, vec3(.2126, .7152, .0722));
      col = mix(vec3(l), col, sat * (1. - low * .7));
      col = mix(col, col * vec3(1.15, 1.3, .35) + vec3(.02, .03, 0.), acid * smoothstep(.04, .32, r2));
      col = mix(col, col * vec3(1.5, .55, .5), hurt * .5 * smoothstep(.06, .4, r2));
      col *= 1. - vig * smoothstep(.12, .6, r2);
      col += (h(uv * vec2(913.1, 557.3) + fract(time * 7.31)) - .5) * grain * (sqrt(max(l, 0.)) * .6 + .02);
      gl_FragColor = vec4(max(col, 0.), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`, { t: { value: null }, bl: { value: null }, opx: { value: new THREE.Vector2(1 / 1280, 1 / 720) }, ink: { value: TOON.on ? 1 : 0 }, time: { value: 0 }, str: { value: .75 }, hurt: { value: 0 }, acid: { value: 0 }, low: { value: 0 }, sat: { value: 1 }, tone: { value: .75 }, vig: { value: .45 }, grain: { value: .045 }, bloomOn: { value: 1 }, grade: { value: POST.grade }, sc: { value: null }, dep: { value: null }, drops: { value: null }, rain: { value: 0 }, aspect: { value: 1 }, focus: { value: 4 }, dof: { value: 0 }, near: { value: .08 }, far: { value: 4000 }, skyKeep: { value: 0 } });
  POST.comp.toneMapped = true;
  postResize();
}
function postResize() {
  if (!POST.rt) return; renderer.getDrawingBufferSize(POST.sz); const w = Math.max(4, POST.sz.x | 0), h = Math.max(4, POST.sz.y | 0);
  POST.rt.setSize(w, h); const bw = Math.max(2, w >> 2), bh = Math.max(2, h >> 2); POST.a.setSize(bw, bh); POST.b.setSize(bw, bh); POST.c.setSize(bw, bh); POST.d.setSize(bw, bh); POST.bw = bw; POST.bh = bh; POST.w = w; POST.h = h;
}
addEventListener('resize', postResize);
const _pf = new THREE.Vector3();
let TITLE_VIEW = null; // set by game/systems/title-view.js: Meridian from space, drawn while the title is up
function present() {
  if (TEXB.first && !G.levelLoading) { TEXB.first = false; texBudget(scene); } // before anything is sent
  if (TITLE_VIEW && G.phase === 'title' && !$('title').hidden && TITLE_VIEW()) return;
  if (renderer.shadowMap.enabled) { keyFollow(); renderer.shadowMap.needsUpdate = true; }
  if (!POST.on) { renderer.setRenderTarget(null); renderer.render(scene, camera); return; }
  if (!POST.rt) postInit();
  const q = POST.quad, U = POST.comp.uniforms;
  renderer.setRenderTarget(POST.rt); renderer.render(scene, camera);
  q.material = POST.bright; POST.bright.uniforms.t.value = POST.rt.texture; POST.bright.uniforms.px.value.set(1 / POST.w, 1 / POST.h);
  POST.bright.uniforms.th.value = -10; renderer.setRenderTarget(POST.c); renderer.render(POST.scene, POST.cam); // a quarter-size copy of the whole frame
  { q.material = POST.blur; const B = POST.blur.uniforms; B.t.value = POST.c.texture; B.d.value.set(1.4 / POST.bw, 0); renderer.setRenderTarget(POST.d); renderer.render(POST.scene, POST.cam);
    B.t.value = POST.d.texture; B.d.value.set(0, 1.4 / POST.bh); renderer.setRenderTarget(POST.c); renderer.render(POST.scene, POST.cam); q.material = POST.bright; }
  POST.bright.uniforms.th.value = .78;
  renderer.setRenderTarget(POST.a); renderer.render(POST.scene, POST.cam);
  q.material = POST.blur; const B = POST.blur.uniforms;
  for (const s of GFXQ === 'high' ? [1, 2.2] : [1.6]) {
    B.t.value = POST.a.texture; B.d.value.set(s / POST.bw, 0); renderer.setRenderTarget(POST.b); renderer.render(POST.scene, POST.cam);
    B.t.value = POST.b.texture; B.d.value.set(0, s / POST.bh); renderer.setRenderTarget(POST.a); renderer.render(POST.scene, POST.cam);
  }
  const since = G.t - player.lastHurt;
  POST.hurt = Math.max(POST.hurt * .9, since < 1.2 ? Math.exp(-since * 2.6) * (.55 + (100 - player.hp) / 160) : 0);
  U.t.value = POST.rt.texture; U.bl.value = POST.a.texture; U.time.value = G.t; U.hurt.value = Math.min(1, POST.hurt);
  U.acid.value = Math.min(1, ((player.h.reg && player.h.reg.acid) || 0) * 2.2 + (G.inAcid ? .5 : 0)); U.low.value = G.phase === 'play' ? clamp((38 - player.hp) / 38, 0, 1) : 0;
  U.sat.value = POST.sat; U.vig.value = POST.vig; U.grain.value = POST.grain; U.str.value = POST.str; U.ink.value = TOON.on ? POST.ink ?? 1 : 0;
  U.drops.value = typeof DROPS !== 'undefined' ? DROPS : null; U.rain.value = POST.rain || 0; U.aspect.value = POST.w / POST.h;
  U.opx.value.set(1 / Math.max(1, POST.rt.width), 1 / Math.max(1, POST.rt.height)); U.sc.value = POST.c.texture; U.dep.value = POST.rt.depthTexture; U.near.value = camera.near; U.far.value = camera.far; U.skyKeep.value = (typeof SPACE !== 'undefined' && SPACE.on) || HU || SP ? 1 : 0;
  U.focus.value = camera.position.distanceTo(_pf.set(player.x, 1.2, player.z)); U.dof.value = G.phase === 'title' ? .5 : .45 + .5 * (typeof CAMF !== 'undefined' ? CAMF.cut : 0);
  q.material = POST.comp; renderer.setRenderTarget(null); renderer.render(POST.scene, POST.cam);
}
// each place gets its own grade: Meridian steel, the Ox's sodium and rust, Harbor's sick yellow, the tug's tired warmth
if (HB) { POST.grade.setRGB(1.04, .98, .8); POST.sat = .97; POST.grain = .055; POST.vig = .5; }
else if (OX) { POST.grade.setRGB(1.02, .99, .97); POST.sat = 1.05; }
else if (TG) { POST.grade.setRGB(1.01, 1, .98); POST.sat = .98; }
else if (MW) { POST.grade.setRGB(1.03, .97, .95); POST.sat = 1.08; POST.vig = .5; }
else if (MF || LM) { POST.grade.setRGB(1.03, 1.0, .95); POST.sat = 1.02; POST.vig = .4; }
else if (SP) { POST.grade.setRGB(.98, 1.0, 1.04); POST.sat = 1.0; POST.vig = .42; }
else if (HU) { POST.grade.setRGB(1.0, .99, .98); POST.sat = .98; POST.vig = .5; }
else if (VA) { POST.grade.setRGB(.95, 1.0, 1.06); POST.sat = .85; POST.vig = .5; }
else { POST.grade.setRGB(.97, 1.0, 1.05); POST.sat = .92; } // Meridian interiors: the Berth Hall, the Vaults

