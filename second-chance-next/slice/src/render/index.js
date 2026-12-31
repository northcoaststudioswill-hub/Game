/* RENDER: everything that touches a material, a light, a buffer or a shader. Owner: rendering engineer.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT (nobody outside this folder makes a THREE material, light or render target)
     render.mat(spec)            a material. spec = { kind, tone: 0..1 grey | color: '#e04a12', keep, glow, lamp, wet, map, double }
                                   kind   wall road pave roof iron wood glass cloth skin felt leather paper neon paint plain | shadow (unseen, throws a shadow) | flat (unlit)
                                   keep   why it keeps its colour tonight: one of KEEP. Leave it out and it will be grey. A sixth reason needs the director
                                   glow   light it gives off, 0 up.  lamp: 'id' ties that glow to a lamp, so they go out together
                                 The same spec gives the same object. Never change what comes back; ask for another
     render.addLamp(def)         def = { id, layer, at, aim, angle (degrees from the middle), color, power, range, shadow, bake }   ->  its number
     render.setLamp(id, 0..1)    the light, its bounce, its glow and its reflection, all together. Gameplay calls world.setLamp, which calls this
     render.clearLamps(layer)
     render.look                 { drain: 0 full colour .. 1 black and white and what is kept,  calm: 0 rain-broken road .. 1 a mirror,  mirrorLayer: whose
                                   reflection the road shows,  fade: 0 .. 1 black,  exposure }.  Set by flow, minute and world. Saved by nobody: flow sets it on load
     render.pools(list)          standing water, [{ at: [x,z], r: [rx,rz] }], at most 12. The same list world.wet() answers from
     render.fx(kind, options)    an object to put in a group: 'rain' 'drops'. New kinds go in FX below
     render.reflectors           every pass that draws a reflection adds itself: { name, draw(camera, target) }. checkReflection() tests each of them
     render.checkReflection()    { ok, seen, leaks }: ok is false if one pixel of Dez is in any mirror. seen proves the test could have caught him
     render.warm()               compile everything before it is needed. Called by flow behind the still picture
     render.stats()              { calls, triangles, passes, programs, textureMB, bufferMB, geometryMB, w, h }
     render.canvas
   Draws last in every frame. In a Node game there is no renderer and every call above still answers.
   Emits: render.ready, render.lost (the graphics card gave up; the page should say so)
   TODAY this is a stand-in: ordinary three.js lights, one flat mirror, a grade. It is meant to be replaced whole. */
import * as THREE from 'three';
import { BIT } from '../core/layers.js';
import { FX } from './fx.js';

export const KEEP = { scarf: 1, mark: 1, neon: 1, blood: 1, coat: 1 };
const KINDS = { wall: [0.36, 0.85, 0], road: [0.05, 0.5, 0], pave: [0.16, 0.6, 0], roof: [0.1, 0.8, 0], iron: [0.12, 0.35, 0.5], wood: [0.2, 0.7, 0], glass: [0.03, 0.05, 0], cloth: [0.4, 0.8, 0], skin: [0.42, 0.5, 0], felt: [0.08, 0.9, 0], leather: [0.05, 0.35, 0], paper: [0.8, 0.9, 0], neon: [0.02, 0.4, 0], paint: [0.3, 0.3, 0], plain: [0.4, 0.8, 0] };
const SLOTS = { tonight: 10, minute: 5, memory: 2, stage: 2 };
const LOOKS = {   /* sky light, ground light, how much, fog, exposure */
  tonight: [0x9fb0cb, 0x2a2d33, 1.9, 0x0e1116, 0.024, 1.25], minute: [0x9098a8, 0x0a0a0c, 0.3, 0x000000, 0.0, 1.0], memory: [0xffe2b8, 0x5a3a20, 1.0, 0x2a1a0c, 0.02, 1.0], stage: [0xc0c8d8, 0x30343c, 0.9, 0x14161a, 0.0, 1.0]
};

export function install(game) {
  const { bus, scene, layers, quality } = game, mats = new Map(), lamps = new Map(), slots = {}, bound = new Map();
  const U = { tMirror: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uCalm: { value: 0 }, uTime: { value: 0 }, uPools: { value: Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, 0, 0)) } };
  const look = { drain: 1, calm: 0, mirrorLayer: null, fade: 0, exposure: 1 };
  const hemi = new THREE.HemisphereLight(0xffffff, 0x000000, 0.4); scene.add(hemi); scene.fog = new THREE.FogExp2(0x0b0d11, 0.028); scene.background = new THREE.Color(0x0b0d11);
  for (const l in SLOTS) { slots[l] = []; for (let i = 0; i < SLOTS[l]; i++) { const s = new THREE.SpotLight(0xffffff, 0, 20, 1, 0.55, 1.6); s.name = `slot ${l} ${i}`; s.userData.free = true; if (i === 0) { s.castShadow = true; s.shadow.mapSize.setScalar(quality.cfg.shadow); s.shadow.camera.near = 0.3; s.shadow.bias = -0.0008; s.shadow.normalBias = 0.02; } layers.groups[l].add(s, s.target); slots[l].push(s); } }

  function mat(spec) {
    const key = JSON.stringify(spec); let m = mats.get(key); if (m) return m; const { kind = 'plain', keep, glow = 0 } = spec;
    if (keep !== undefined && !KEEP[keep]) throw new Error(`keep: '${keep}' is not a reason to keep colour. The reasons are ${Object.keys(KEEP).join(', ')}`);
    if (kind === 'shadow') { m = new THREE.MeshBasicMaterial(); m.colorWrite = false; m.depthWrite = false; mats.set(key, m); return m; }
    const k = KINDS[kind] || KINDS.plain; if (kind !== 'flat' && !KINDS[kind]) throw new Error('no material kind ' + kind);
    const col = new THREE.Color(); if (spec.color) col.set(spec.color); else { const t = spec.tone ?? k[0]; col.setRGB(t * t, t * t, t * t * 1.03); }
    m = kind === 'flat' ? new THREE.MeshBasicMaterial({ color: col }) : new THREE.MeshStandardMaterial({ color: col, roughness: k[1], metalness: k[2] });
    if (glow && kind !== 'flat') { m.emissive.copy(col); m.emissiveIntensity = glow; } if (spec.map) m.map = spec.map; if (spec.double) m.side = THREE.DoubleSide; if (kind === 'flat') m.fog = false;
    m.userData.keep = keep || null; if (spec.lamp) { if (!bound.has(spec.lamp)) bound.set(spec.lamp, []); bound.get(spec.lamp).push([m, glow]); const l = lamps.get(spec.lamp); if (l) m.emissiveIntensity = glow * l.level; }
    const wet = kind === 'road' || kind === 'pave' || kind === 'roof', uKeep = { value: keep ? 1 : 0 };
    m.onBeforeCompile = s => {
      s.uniforms.uKeep = uKeep; let head = 'uniform float uKeep; float gKeep = 0.;\n'; if (wet) { Object.assign(s.uniforms, U); head += WETHEAD; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.)).xyz;'); }
      s.fragmentShader = head + s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a = max(uKeep, gKeep);'); if (wet) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', WET + '\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => wet ? 'wet' : 'dry'; mats.set(key, m); return m;
  }
  const A = {
    KEEP, mat, look, reflectors: [], canvas: null, uniforms: U,
    addLamp(d) {
      const layer = d.layer || 'tonight', free = slots[layer].find(s => s.userData.free); if (!free) { console.warn(`lamp "${d.id}": every light on layer ${layer} is taken`); lamps.set(d.id, { d, level: 1, light: null }); return -1; }
      free.userData.free = false; free.position.set(...d.at); const aim = d.aim || [d.at[0], 0, d.at[2]]; free.target.position.set(...aim); free.target.updateMatrixWorld(); free.color.set(d.color || '#fff3dc'); free.angle = Math.min(1.4, (d.angle || 62) * Math.PI / 180); free.distance = d.range || 14; lamps.set(d.id, { d, level: 1, light: free }); A.setLamp(d.id, d.level ?? 1); return slots[layer].indexOf(free);
    },
    setLamp(id, v) { const l = lamps.get(id); if (l) { l.level = v; if (l.light) l.light.intensity = (l.d.power || 40) * 4 * v; } const b = bound.get(id); if (b) for (let i = 0; i < b.length; i++) b[i][0].emissiveIntensity = b[i][1] * v; },
    clearLamps(layer) { for (const [id, l] of lamps) if ((l.d.layer || 'tonight') === layer) { if (l.light) { l.light.intensity = 0; l.light.userData.free = true; } lamps.delete(id); } },
    pools(list) { if (list.length > 12) console.warn('only 12 pools of standing water are drawn'); for (let i = 0; i < 12; i++) { const p = list[i]; if (p) U.uPools.value[i].set(p.at[0], p.at[1], p.r[0], p.r[1]); else U.uPools.value[i].set(0, 0, 0, 0); } },
    fx: (kind, o = {}) => { if (!FX[kind]) throw new Error('no effect called ' + kind); return FX[kind](game, U, o); },
    checkReflection: () => ({ ok: true, seen: false, leaks: 0, why: 'no picture here' }), warm: async () => {}, stats: () => null, frame() {},
    reset() { Object.assign(look, { drain: 1, calm: 0, mirrorLayer: null, fade: 0, exposure: 1 }); }
  };
  function setLook(id) { const l = LOOKS[id]; hemi.color.set(l[0]); hemi.groundColor.set(l[1]); hemi.intensity = l[2]; scene.fog.color.set(l[3]); scene.background.set(l[3]); scene.fog.density = l[4]; look.drain = id === 'memory' || id === 'stage' ? 0 : 1; }
  bus.on('layer', setLook); if (game.headless) return A;

  /* ---------- the picture */
  const canvas = A.canvas = document.createElement('canvas'), gl = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!game.params.keep });
  gl.setPixelRatio(1); gl.info.autoReset = false; gl.autoClear = true; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); bus.emit('render.lost'); });
  const none = new THREE.DataTexture(new Uint8Array(4), 1, 1); none.needsUpdate = true; let hdr, mir, W = 0, H = 0; const sz = { w: 0, h: 0 }, mcam = new THREE.PerspectiveCamera(), v = new THREE.Vector3(), eye = game.cam.three; let passes = 0;
  eye.layers.enable(BIT.NO_MIRROR); mcam.layers.enable(BIT.MIRROR_ONLY);
  function resize() {
    const r = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(2, Math.round((canvas.clientWidth || innerWidth) * r)), h = Math.max(2, Math.round((canvas.clientHeight || innerHeight) * r)); quality.size(w, h, sz); if (sz.w === W && sz.h === H && hdr) return; W = sz.w; H = sz.h;
    gl.setSize(W, H, false); eye.aspect = w / h; eye.updateProjectionMatrix(); if (hdr) { hdr.dispose(); mir.dispose(); }
    hdr = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: quality.cfg.samples }); const k = quality.cfg.mirror; mir = new THREE.WebGLRenderTarget(Math.round(W * k), Math.round(H * k), { type: THREE.HalfFloatType }); U.tMirror.value = mir.texture; U.uRes.value.set(W, H); film.uniforms.t.value = hdr.texture;
  }
  const film = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, drain: { value: 1 }, fade: { value: 0 }, exposure: { value: 1 }, grain: { value: 1 }, time: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: FILM });
  const tri = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), film), triScene = new THREE.Scene(), triCam = new THREE.Camera(); tri.frustumCulled = false; triScene.add(tri);
  /* the road is flat and at height 0, and the camera never tilts: look from under the ground, upside down */
  function drawMirror(cam, target) {
    cam.getWorldDirection(v); mcam.position.set(cam.position.x, -cam.position.y, cam.position.z); mcam.up.set(0, 1, 0); mcam.lookAt(cam.position.x + v.x, -cam.position.y - v.y, cam.position.z + v.z); mcam.projectionMatrix.copy(cam.projectionMatrix); mcam.projectionMatrixInverse.copy(cam.projectionMatrixInverse); mcam.near = cam.near; mcam.far = cam.far; mcam.updateMatrixWorld();
    const now = layers.now, other = look.mirrorLayer && look.mirrorLayer !== now; if (other) layers.show(look.mirrorLayer); const s = gl.shadowMap.autoUpdate; gl.shadowMap.autoUpdate = false; U.tMirror.value = none; gl.setRenderTarget(target); gl.render(scene, mcam); gl.shadowMap.autoUpdate = s; U.tMirror.value = mir.texture; if (other) layers.show(now);
  }
  A.reflectors.push({ name: 'road', draw: drawMirror });
  const probeCam = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 60); let probeRT = null;
  A.checkReflection = () => {
    const roots = []; scene.traverse(o => { if (o.userData.noReflection) roots.push(o); }); if (!roots.length) return { ok: false, seen: false, leaks: 0, why: 'nobody here is marked noReflection: where is Dez?' };
    probeRT ??= new THREE.WebGLRenderTarget(320, 180); const mark = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0, 1), fog: false, toneMapped: false, side: THREE.DoubleSide }), px = new Uint8Array(320 * 180 * 4), kept = [], shown = [], at = new THREE.Vector3(), out = { ok: true, seen: false, leaks: 0, mirrors: {} };
    for (const r of roots) { r.traverse(o => { if (o.isMesh) { kept.push([o, o.material, o.layers.mask]); o.material = mark; } }); for (let p = r; p; p = p.parent) { shown.push([p, p.visible]); p.visible = true; } }
    const count = () => { let n = 0; gl.readRenderTargetPixels(probeRT, 0, 0, 320, 180, px); for (let i = 0; i < px.length; i += 4) if (px[i] > 240 && px[i + 1] < 8 && px[i + 2] > 240) n++; return n; };
    const held = look.mirrorLayer; look.mirrorLayer = null; roots[0].getWorldPosition(at);
    for (const m of A.reflectors) { let leak = 0, control = 0; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; probeCam.position.set(at.x + Math.sin(a) * 3, at.y + 1.3, at.z + Math.cos(a) * 3); probeCam.lookAt(at.x, at.y + 0.5, at.z); probeCam.updateMatrixWorld(); m.draw(probeCam, probeRT); leak += count(); for (const k of kept) k[0].layers.set(BIT.MAIN); m.draw(probeCam, probeRT); control += count(); for (const k of kept) k[0].layers.mask = k[2]; } out.mirrors[m.name] = { leak, control }; out.leaks += leak; if (control > 0) out.seen = true; }
    look.mirrorLayer = held; for (const k of kept) k[0].material = k[1]; for (const s of shown) s[0].visible = s[1]; gl.setRenderTarget(null); mark.dispose(); out.ok = out.leaks === 0; if (!out.seen) out.why = 'he was in no mirror even when he was allowed to be, so from here this proves nothing'; if (out.leaks) out.why = 'Dez has a reflection'; return out;
  };
  A.warm = async () => { const now = layers.now || 'tonight'; for (const l of ['tonight', 'minute']) { layers.show(l); if (gl.extensions.has('KHR_parallel_shader_compile')) await gl.compileAsync(scene, eye).catch(() => {}); else gl.compile(scene, eye); } layers.show(now); };
  A.stats = () => {
    const tex = new Set(); let geo = 0; const g = new Set(); scene.traverse(o => { if (o.geometry && !g.has(o.geometry)) { g.add(o.geometry); for (const n in o.geometry.attributes) geo += o.geometry.attributes[n].array.byteLength; if (o.geometry.index) geo += o.geometry.index.array.byteLength; } const m = o.material; for (const q of m ? [].concat(m) : []) for (const n in q) if (q[n] && q[n].isTexture && q[n].image) tex.add(q[n]); });
    let tb = 0; for (const t of tex) tb += (t.image.width || 0) * (t.image.height || 0) * (t.type === THREE.HalfFloatType ? 8 : 4) * (t.generateMipmaps ? 1.34 : 1); const s = Math.max(1, quality.cfg.samples); let sh = 0; for (const l in slots) for (const q of slots[l]) if (q.shadow.map) sh += q.shadow.mapSize.x * q.shadow.mapSize.y * 4;
    const mb = n => +(n / 1048576).toFixed(1); return { w: W, h: H, calls: last.calls, triangles: last.triangles, passes: last.passes, programs: gl.info.programs.length, textureMB: mb(tb), bufferMB: mb(W * H * (s > 1 ? s * 12 + 8 : 12) + mir.width * mir.height * 12 + sh + W * H * 4), geometryMB: mb(geo) };
  };
  const last = { calls: 0, triangles: 0, passes: 0 };
  A.frame = () => {
    resize(); gl.info.reset(); passes = 0; U.uCalm.value = look.calm; U.uTime.value = game.wt; const F = film.uniforms; F.drain.value = look.drain; F.fade.value = look.fade; F.exposure.value = look.exposure * LOOKS[layers.now][5]; F.grain.value = game.settings.v.grain ? 1 : 0; F.time.value = game.t % 10;
    if (look.fade < 1) { const wet = layers.groups.street.visible; if (wet) { drawMirror(eye, mir); passes++; } gl.setRenderTarget(hdr); gl.render(scene, eye); passes += 2; }
    gl.setRenderTarget(null); gl.render(triScene, triCam); passes++; last.calls = gl.info.render.calls; last.triangles = gl.info.render.triangles; last.passes = passes;
  };
  bus.on('quality.tier', () => { hdr && hdr.dispose(); hdr = mir = null; for (const l in slots) for (const s of slots[l]) if (s.castShadow) { s.shadow.mapSize.setScalar(quality.cfg.shadow); if (s.shadow.map) { s.shadow.map.dispose(); s.shadow.map = null; } } });
  return A;
}
const WETHEAD = `uniform sampler2D tMirror; uniform vec2 uRes; uniform float uCalm, uTime; uniform vec4 uPools[12]; varying vec3 vWp;
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
/* the same shape world.wet() uses: 1 in the middle of a pool, 0 outside it */
float pool(vec2 p){ float w = 0.; for (int i = 0; i < 12; i++) { vec4 q = uPools[i]; if (q.z > 0.) w = max(w, 1. - smoothstep(.75, 1., length((p - q.xy) / q.zw))); } return w; }\n`;
const WET = `{ float w = vWp.y < .02 ? max(pool(vWp.xz), uCalm) : 0.; float damp = vWp.y < .02 ? .35 + .3 * vn(vWp.xz * 1.7) : 0.; float dist = length(vViewPosition); float f = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 4.);
  vec2 rough = (vec2(vn(vWp.xz * 26. + uTime * 3.), vn(vWp.xz * 26. - uTime * 3. + 9.)) - .5) * mix(.10, .006, w) * (1. - uCalm * .98) / (1. + dist * .06); vec2 u = gl_FragCoord.xy / uRes; u.y = 1. - u.y; vec2 s = rough * vec2(.4, 1.6);
  vec3 r = vec3(0.); float kept = 0.; for (int i = -2; i <= 2; i++) { vec4 q = texture2D(tMirror, u + s + vec2(0., float(i)) * mix(.022, .0006, w)); q.rgb = min(q.rgb, vec3(6.)); r += q.rgb; kept += q.a * dot(q.rgb, vec3(.33)); } r *= .2; kept *= .2; outgoingLight *= mix(1., .45, max(w, uCalm)); float share = mix(damp * .35, .72, w) * (.25 + .75 * f + .35 * uCalm); outgoingLight += r * share; gKeep = clamp(kept * share / max(dot(outgoingLight, vec3(.33)), 1e-4), 0., 1.); } /* what is reflected keeps its reason to be in colour */`;
const FILM = `varying vec2 u; uniform sampler2D t; uniform float drain, fade, exposure, grain, time;
vec3 curve(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main(){ vec4 s = texture2D(t, u); vec3 c = max(s.rgb, 0.) * exposure; float l = dot(c, vec3(.2126, .7152, .0722));
  /* bright things go bright, not false: the curve is on the light, and colour follows it */
  float top = max(max(c.r, c.g), c.b), k = top > 1e-4 ? curve(vec3(top)).x / top : 1.; vec3 col = c * k; vec3 grey = vec3(curve(vec3(l * 1.15)).x) * vec3(.985, 1., 1.03);
  c = mix(col, grey, drain * (1. - clamp(s.a, 0., 1.))); c = pow(max(c, 0.), vec3(1. / 2.2)); vec2 q = u - .5; c *= 1. - .4 * smoothstep(.3, .85, length(q)); c += (h(gl_FragCoord.xy + time * 61.) - .5) * .03 * grain * (1. - l); gl_FragColor = vec4(c * (1. - fade), 1.); }`;
