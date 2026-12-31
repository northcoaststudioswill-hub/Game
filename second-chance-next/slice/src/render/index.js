/* RENDER: everything that touches a material, a light, a buffer or a shader. Owner: rendering lead.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT (nobody outside this folder makes a THREE material, light, texture or render target)
     render.mat(spec)            a material. spec = { kind, tone: 0..1 grey | color: '#e04a12', keep, glow, lamp, map, cut, double, vertex, scale, rough, shine, metal }
                                   kind   wall brick stone plaster road setts pave roof river iron tin wood paint canvas cloth felt skin leather paper neon plain
                                          glass (seen through)  pane (a window with a room behind it: glow lights the room)  shadow (unseen, throws one)  flat (unlit)
                                          bead (hanging rain: an InstancedMesh of small solids with the brightness of each in instanceColor)  crown (the same for where one lands)
                                   keep   why it keeps its colour tonight: one of KEEP. Leave it out and it will be grey. A sixth reason needs the director
                                   color  without keep it is grey tonight, and this colour before the shot and eleven years ago
                                   glow   light it gives off, 0 up.  lamp: 'id' ties that glow to a lamp, so they go out together
                                   map    a texture from render.picture, laid by uv; with glow it is what glows.  cut: 0..1 leaves out what is clearer than that
                                   vertex true: the geometry has a "color" attribute, multiplied in (shade painted by hand).  scale: pattern this many times bigger
                                 Surfaces are laid on in real metres from the object's own position, so geometry needs no uv, and a merged street needs nothing at all.
                                 The same spec gives the same object. Never change what comes back; ask for another
     render.picture(id, w, h, draw(g, w, h), { repeat })   a texture drawn on a canvas, for signs and labels. The same id gives the same one. Null in Node
     render.addLamp(def)         def = { id, layer, at, aim, angle (degrees from the middle), color, power, range, kind, level }  ->  its number, or -1
                                   also: [{ at, look | aim, cone (across) | angle, reach | range }]  more beams of the same lamp.  pool: { at, r }  a round light straight down
                                   through: [solid ids]  in the minute only: what this witness's light passes through because he is not where he says he is
                                   In the layer "minute" a light has a hard edge, reaches evenly, and is stopped by the boxes of the map, not by what is drawn
     render.setLamp(id, 0..1)    the light, its bounce, its glow and its reflection, all together. Gameplay calls world.setLamp, which calls this
     render.level(id)            { value } the same number, for a shader
     render.clearLamps(layer)
     render.look                 { drain: 0 full colour .. 1 black and white and what is kept (colour leaves from the edges in),  calm: 0 rain-broken road .. 1 a mirror,
                                   mirrorLayer: whose reflection the road shows,  fade: 0 .. 1 black,  exposure }.  Set by flow, minute and world. Saved by nobody
     render.drain(to, seconds)   the shot: colour goes in that long. Effect: "drain 1 4".  "drain 0" gives it back at once
     render.key(figure | null, k)   who has the one light of their own. Nobody asked: Dez, and in a talk whoever the camera is on
     render.edge(figure, k)      an edge of light on somebody, 0 to take it off. Only for a man who has openly turned on you. Four at most
     render.pools(list)          standing water, [{ at: [x,z], r: [rx,rz] }], at most 12. The same list world.wet() answers from
     render.fx(kind, options)    an object to put in a group: rain drops steam flame ring. What each takes is at the top of fx.js
     render.changed()            something that throws a shadow moved without being shown or hidden (one piece inside another). Coming, going, hiding, and a door that swings are noticed without it
     render.reflectors           every pass that draws a reflection adds itself: { name, draw(camera, target) }. checkReflection() tests each of them
     render.checkReflection()    { ok, seen, leaks }: ok is false if one pixel of Dez is in any mirror. seen proves the test could have caught him
     render.warm()               compile everything before it is needed. Called by flow behind the still picture
     render.prepare()            the same for what has arrived since, without stopping anything
     render.stats()              { calls, triangles, passes, programs, textureMB, bufferMB, geometryMB, w, h }
     render.canvas
   Draws last in every frame. In a Node game there is no renderer and every call above still answers.
   Emits: render.ready, render.lost (the graphics card gave up; the page should say so)
   How the picture is made is in README.md beside this. The baker: node tools/bake/light.mjs <map>   (bounced light, one layer for each lamp) */
import * as THREE from 'three';
import { BIT } from '../core/layers.js';
import { FX } from './fx.js'; import { makeLights } from './lights.js'; import { makeMaterials, KINDS } from './materials.js'; import { makeTextures } from './textures.js'; import { makePost } from './post.js'; import { NOISE, LIGHT, AIR } from './glsl.js';

export const KEEP = { scarf: 1, mark: 1, neon: 1, blood: 1, coat: 1 };
/* what each tier draws with, beside what core/quality.js already says */
const TIER = {
  phone:    { tex: 512,  tile: 352,  dyn: 448,  people: 1, air: 0, steps: 0,  wide: 9,  disc: true,  defs: { TAPS: 3,  MTAPS: 4,  RINGS: 1 } },
  standard: { tex: 1024, tile: 448,  dyn: 512,  people: 2, air: 4, steps: 6,  wide: 10, disc: false, defs: { TAPS: 5,  MTAPS: 8,  RINGS: 2 } },
  high:     { tex: 1024, tile: 896,  dyn: 896,  people: 4, air: 3, steps: 12, wide: 16, disc: false, defs: { TAPS: 10, MTAPS: 13, RINGS: 2 } }
};
/* sky: baked light of the night sky. haze: colour of far away, and how thick. air: light in it. flat: a floor of light where nothing was baked */
const LOOKS = {
  tonight: { cold: 0.16, sky: 0.075, haze: [0.0062, 0.0066, 0.0074], fog: 0.017, air: 0.00125, adapt: 1, flat: 0.026, exposure: 4.0, gi: 3.0, key: 1.0, rain: 1 },
  minute:  { cold: 0.1, sky: 0.02, haze: [0, 0, 0], fog: 0, air: 0, flat: 0.011, exposure: 3.2, gi: 1.5, key: 1.15, rain: 1 },
  memory:  { cold: -0.22, sky: 0.3, haze: [0.02, 0.014, 0.008], fog: 0.01, air: 0.0016, flat: 0.10, exposure: 3.2, gi: 1.6, key: 1.0, rain: 0 },
  stage:   { cold: 0, sky: 0, haze: [0.006, 0.0062, 0.0068], fog: 0.004, air: 0, flat: 0.09, exposure: 3.0, gi: 1.4, key: 0.6, rain: 0 }
};

export function install(game) {
  const { bus, scene, layers, quality } = game, v2 = () => ({ value: new THREE.Vector2(1, 1) }), v3 = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) }), v4 = () => ({ value: new THREE.Vector4() }), many = n => ({ value: Array.from({ length: n }, () => new THREE.Vector4()) }), t = () => ({ value: null }), f = x => ({ value: x });
  /* one set of numbers, shared by every shader there is */
  const U = { uLP: many(8), uLD: many(8), uLC: many(8), uLS: many(8), uLT: many(8), uLM: { value: Array.from({ length: 8 }, () => new THREE.Matrix4()) }, uLN: f(0), tShS: t(), tShD: t(), uSh: v4(), tGI: t(), tSDF: t(), uGi0: v4(), uGi1: v4(), uSd0: v4(), uSd1: v4(), tCover: t(), uCov: v4(), uCov2: v4(), uTime: f(0), uRain: f(1),
    tMir: t(), uFog: v3(0.02), uHaze: v3(), uKept: v3(1, 0.05, 0.03), uGiT: v3(1, 1, 1), uGrey: f(1), uMir: f(0), uAir: f(0), uGiK: f(1), uRef: f(0), uSpec: f(1), uMirK: f(1), uRes: v2(), uPools: many(12), uCalm: v4(), uOc: many(8), uKey: v4(), uKeyL: v4(), uRim: many(4), uPx: f(0.001) };
  const look = { drain: 1, calm: 0, mirrorLayer: null, fade: 0, exposure: 1 }, pics = new Map(), edges = []; let keyOn = null, keyK = 1, talkOn = null, going = null, bakedFor = null; scene.fog = new THREE.FogExp2(0x0b0d11, 0.02);
  const A = {
    KEEP, KINDS: Object.keys(KINDS), mat: null, look, reflectors: [], canvas: null, uniforms: U,
    picture(id, w, h, draw, o = {}) { if (game.headless) return null; let p = pics.get(id); if (p) return p; const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); p = new THREE.CanvasTexture(c); p.colorSpace = THREE.NoColorSpace; p.anisotropy = quality.cfg.aniso; if (o.repeat) p.wrapS = p.wrapT = THREE.RepeatWrapping; pics.set(id, p); return p; },
    drain(to = 1, seconds = 0) { if (seconds > 0) going = { from: look.drain, to, t: game.t, over: seconds }; else { going = null; look.drain = to; } },
    key(fig, k = 1) { keyOn = fig || null; keyK = k; }, edge(fig, k) { const i = edges.findIndex(e => e.fig === fig); if (i >= 0) { if (k > 0) edges[i].k = k; else edges.splice(i, 1); } else if (k > 0) { if (edges.length > 3) edges.shift(); edges.push({ fig, k }); } },
    pools(list) { if (list.length > 12) console.warn('only 12 pools of standing water are drawn'); for (let i = 0; i < 12; i++) { const p = list[i]; if (p) U.uPools.value[i].set(p.at[0], p.at[1], p.r[0], p.r[1]); else U.uPools.value[i].set(0, 0, 0, 0); } },
    fx: (kind, o = {}) => { if (!FX[kind]) throw new Error(`no effect called "${kind}". There are: ${Object.keys(FX).join(' ')}`); return FX[kind](game, U, o); },
    checkReflection: () => ({ ok: true, seen: false, leaks: 0, why: 'no picture here' }), warm: async () => {}, prepare: async () => {}, stats: () => null, frame() { step(); },
    reset() { Object.assign(look, { drain: 1, calm: 0, mirrorLayer: null, fade: 0, exposure: 1 }); going = null; keyOn = talkOn = null; keyK = 1; edges.length = 0; }
  };
  const step = () => { if (going) { const k = Math.min(1, (game.t - going.t) / going.over); look.drain = going.from + (going.to - going.from) * k; if (k >= 1) going = null; } };
  /* ---------- the graphics card, if there is one */
  let gl = null, canvas = null; const quadScene = new THREE.Scene(), quadCam = new THREE.Camera(), tri = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)).setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2))); tri.frustumCulled = false; quadScene.add(tri); quadScene.matrixWorldAutoUpdate = false;
  const quad = (m, to, slice = 0) => { tri.material = m; gl.setRenderTarget(to, slice); const a = gl.autoClear; gl.autoClear = false; gl.render(quadScene, quadCam); gl.autoClear = a; };
  if (!game.headless) {
    canvas = A.canvas = document.createElement('canvas'); gl = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!game.params.keep });
    gl.setPixelRatio(1); gl.info.autoReset = false; gl.autoClear = true; gl.shadowMap.enabled = false; gl.toneMapping = THREE.NoToneMapping; gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.setClearColor(0, 1); gl.extensions.get('EXT_color_buffer_float'); gl.extensions.get('EXT_color_buffer_half_float'); gl.extensions.get('OES_texture_float_linear');
  }
  const lights = makeLights(game, gl, quad, U), M = makeMaterials(U, lights, KEEP); A.mat = M.mat; A.level = lights.level; A.addLamp = d => lights.add(d); A.setLamp = (id, k) => lights.set(id, k); A.clearLamps = l => lights.clear(l); A.changed = () => lights.dirty();
  bus.on('layer', id => { look.drain = id === 'memory' || id === 'stage' ? 0 : 1; going = null; });
  bus.on('talk.line', l => { const p = l.cam && game.people && game.people.get && game.people.get(l.cam); if (p) talkOn = p; else if (l.cam) talkOn = null; }); bus.on('talk.end', () => { talkOn = null; });
  game.rules.effect('drain', ['?', '?'], (to, s) => A.drain(to === undefined ? 1 : +to, +(s || 0)));
  /* the light that was baked for this map. Until it has come, and if it never does, the lamps still shine */
  bus.on('world.loaded', id => { if (game.headless || bakedFor === id) return; bakedFor = id; lights.baked(null); const a = game.assets, names = [`render/boot/${id}_light.json`, `render/boot/${id}_light.png`], early = names.every(n => a.manifest[n]); if (!early) return; const put = () => { if (bakedFor === id) lights.baked(a.get(names[0]), a.get(names[1])); }; if (names.every(a.has)) put(); else a.load(names).then(put, () => {}); });
  if (game.headless) return A;

  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); bus.emit('render.lost'); });
  const none = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); none.needsUpdate = true; const far3 = new THREE.Data3DTexture(new Uint8Array([255]), 1, 1, 1); far3.format = THREE.RedFormat; far3.needsUpdate = true; U.tSDF.value = far3; U.tMir.value = U.tCover.value = none; U.uCov.value.set(1e6, 1e6, 1, 1);
  const post = makePost(U, quad); let hdr = null, mir = null, W = 0, H = 0, cfg = TIER[quality.tier], tex = null, passes = 0; const sz = { w: 0, h: 0 }, mcam = new THREE.PerspectiveCamera(), v = new THREE.Vector3(), eye = game.cam.three, last = { calls: 0, triangles: 0, passes: 0, shadow: 0, mirror: 0 }; eye.layers.enable(BIT.NO_MIRROR); mcam.layers.enable(BIT.MIRROR_ONLY);
  /* the sky: a lid of cloud with the city's light under it */
  const sky = new THREE.Mesh(new THREE.SphereGeometry(110, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...U, k: f(1) }, defines: { TAPS: 1 }, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + position, 1.); }', fragmentShader: `${NOISE} ${LIGHT} ${AIR} uniform float k, uAir, uGrey; uniform vec3 uHaze; varying vec3 vD; void main(){ vec3 d = normalize(vD); float y = abs(d.y); vec2 q = d.xz / (y + .20); float c = vn2(q * 1.3 + uTime * .010) * .55 + vn2(q * 3.4 + uTime * .017) * .28 + vn2(q * 8.) * .17, river = pow(max(d.x, 0.), 3.); float low = exp(-y * 4.2); vec3 s = vec3(.0030, .0033, .0040) + vec3(.030, .031, .034) * low * (.72 + .55 * river) * (.62 + .75 * smoothstep(.25, .8, c)) + vec3(.0095, .0105, .0125) * smoothstep(.40, .85, c) * (1. - low); s = mix(s * mix(vec3(.42, .72, 1.5), vec3(1.7, .95, .55), low * .75), s, uGrey) * step(1e-5, uHaze.x); s *= k; vec3 W = s, K = vec3(0.); if (uAir > 0.) airglow(cameraPosition, cameraPosition + d * 60., W, K, uAir); gl_FragColor = vec4(mix(W, vec3(lum(W)), uGrey) + K, lum(K) / max(lum(W) + lum(K), 1e-5)); }` })); sky.frustumCulled = false; sky.renderOrder = -10; sky.name = 'sky'; scene.add(sky); scene.background = null;

  function tier() { cfg = TIER[quality.tier]; lights.tier(cfg.tile, cfg.dyn, cfg.people); M.tier(cfg.defs); if (!tex || tex.size !== cfg.tex) { if (tex) for (const k in tex) if (tex[k].rt) tex[k].rt.dispose(); tex = makeTextures(gl, quad, cfg.tex, quality.cfg.aniso); Object.defineProperty(tex, 'size', { value: cfg.tex, enumerable: false }); M.textures(tex); } drop(); }
  function drop() { if (hdr) { hdr.dispose(); if (hdr.depthTexture) hdr.depthTexture.dispose(); mir.dispose(); } hdr = mir = null; W = 0; }
  tier();
  function resize() {
    const r = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(2, Math.round((canvas.clientWidth || innerWidth) * r)), h = Math.max(2, Math.round((canvas.clientHeight || innerHeight) * r)); quality.size(w, h, sz); if (sz.w === W && sz.h === H && hdr) return; drop(); W = sz.w; H = sz.h; gl.setSize(W, H, false); eye.aspect = w / h; eye.updateProjectionMatrix();
    hdr = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: quality.cfg.samples }); if (cfg.air) hdr.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); const k = quality.cfg.mirror; mir = new THREE.WebGLRenderTarget(Math.round(W * k), Math.round(H * k), { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); U.uRes.value.set(W, H); post.size(W, H, cfg);
  }
  /* ---------- which look, and who matters */
  let L = LOOKS.tonight; const mood = (id, set) => { L = LOOKS[id]; U.uGrey.value = look.drain >= 1 ? 1 : Math.max(0, (look.drain - 0.86) / 0.14) ** 2; const c = 1 - U.uGrey.value; U.uHaze.value.set(L.haze[0] * (1 + 0.5 * c), L.haze[1], L.haze[2] * (1 + 0.7 * c)); U.uFog.value.x = scene.fog.density / 0.02 * L.fog; U.uGiT.value.set(1 - L.cold * c, 1, 1 + L.cold * 1.5 * c); U.uGiK.value = L.gi; U.uRain.value = L.rain; sky.material.uniforms.k.value = L.haze[0] ? 1 : 0; lights.update(set, eye.position, U.uGrey.value); passesOnce += lights.volume(set, L.sky, L.flat); lights.apply(set); };
  let passesOnce = 0, crowd = [], crowdN = -1, side = 1, kx = 0, ky = 0, kz = 0, kw = 0, who = null, lastT = 0; const at = new THREE.Vector3(), focus = new THREE.Vector3();
  function people(set) {
    const g = layers.groups[layers.now]; let n = 0; if (!g) return; for (let i = 0; i < g.children.length; i++) n = (n * 31 + g.children[i].id) % 1e9; if (n !== crowdN) { crowdN = n; crowd = game.people && game.people.all ? game.people.all() : []; }
    let k = 0; for (let i = 0; i < crowd.length && k < 8; i++) { const r = crowd[i].root; if (!r.visible || r.parent !== g) continue; if (r.position.distanceToSquared(eye.position) < 400) U.uOc.value[k++].set(r.position.x, r.position.y, r.position.z, 1); } for (; k < 8; k++) U.uOc.value[k].w = 0;
    for (let i = 0; i < 4; i++) { const e = edges[i], q = U.uRim.value[i]; if (e && e.fig.root) q.set(e.fig.root.position.x, e.fig.root.position.y + 0.9, e.fig.root.position.z, e.k * 0.5); else q.w = 0; }
    /* the key: a third of the way round from the lens, high, on whichever side the nearest lamp already is. It crosses over, it does not jump */
    const dez = game.player && game.player.figure, fig = keyOn || talkOn || dez, dt = Math.min(0.1, Math.max(0, game.t - lastT)); lastT = game.t; if (dez) focus.copy(dez.root.position); if (fig !== who) { kw -= dt * 5; if (kw <= 0 || !who || dt === 0) { who = fig; kw = 0; } } else kw = Math.min(1, dt === 0 ? 1 : kw + dt * 3); if (!who || !who.root) { U.uKey.value.w = 0; return; }
    const p = who.root.position; U.uKey.value.set(p.x, p.y + 0.95, p.z, kw * keyK * L.key * (who === dez ? 0.36 : 0.55)); let sx = 0, sum = 0; v.set(eye.position.x - p.x, 0, eye.position.z - p.z).normalize(); const rx = v.z, rz = -v.x; for (let i = 0; i < set.n; i++) { const q = set.P[i], c = set.C[i], dx = q.x - p.x, dz = q.z - p.z, d2 = dx * dx + dz * dz + 4; if (d2 > q.w * q.w * 1.5) continue; const m = c.y / d2; sx += (dx * rx + dz * rz) / Math.sqrt(d2) * m; sum += m; }
    const s = sx > 0.02 * sum ? 1 : sx < -0.02 * sum ? -1 : side; side += (s - side) * Math.min(1, dt * 2 || 1); at.set(v.x * 0.55 + rx * side * 0.95, 0.85, v.z * 0.55 + rz * side * 0.95).normalize(); U.uKeyL.value.set(at.x, at.y, at.z, Math.min(1, 0.30 + sum * 0.10) / (1 + sum * 0.45));
  }

  /* ---------- the road is flat and at height 0, and the camera never tilts: look from under the ground, upside down. A little wider than the picture,
     so a ripple at the edge has something to bend */
  function drawMirror(cam, target) {
    cam.getWorldDirection(v); mcam.position.set(cam.position.x, -cam.position.y, cam.position.z); mcam.up.set(0, 1, 0); mcam.lookAt(cam.position.x + v.x, -cam.position.y - v.y, cam.position.z + v.z); mcam.projectionMatrix.copy(cam.projectionMatrix); const e = mcam.projectionMatrix.elements; e[0] /= 1.2; e[5] /= 1.2; mcam.projectionMatrixInverse.copy(mcam.projectionMatrix).invert(); mcam.near = cam.near; mcam.far = cam.far; mcam.updateMatrixWorld();
    const now = layers.now, other = look.mirrorLayer && look.mirrorLayer !== now ? look.mirrorLayer : null; if (other) { layers.show(other); lights.shadows(lights.sets[other], focus, false); mood(other, lights.sets[other]); } const key = U.uKey.value.w; if (other) U.uKey.value.w = 0; const tm = U.tMir.value; U.tMir.value = none; U.uMir.value = 1; U.uRef.value = 0; U.uAir.value = L.air * 0.8; gl.setRenderTarget(target); gl.render(scene, mcam); U.uMir.value = 0; U.tMir.value = tm; U.uKey.value.w = key; if (other) { layers.show(now); mood(now, lights.sets[now]); }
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
  /* everything a player could meet in the first quarter of an hour, once, behind the still picture: also what is not in the street yet */
  let warmed = null; A.warm = async () => {
    if (!warmed) { warmed = new THREE.Group(); warmed.name = 'render.warm'; const g = new THREE.BoxGeometry(0.01, 0.01, 0.01); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(72).fill(1), 3)); for (const k of ['bead', 'crown']) { const o = new THREE.InstancedMesh(g, M.mat({ kind: k }), 1); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3), 3); warmed.add(o); } for (const m of [{ kind: 'flat', tone: 1 }, { kind: 'cloth' }, { kind: 'cloth', double: true }, { kind: 'cloth', vertex: true }, { kind: 'stone' }, { kind: 'stone', vertex: true }, { kind: 'road' }, { kind: 'glass' }, { kind: 'neon', glow: 1 }]) warmed.add(new THREE.Mesh(g, M.mat(m))); warmed.position.y = -50; scene.add(warmed); }
    const now = layers.now || 'tonight'; warmed.visible = true; for (const l of ['tonight', 'minute']) { layers.show(l); if (gl.extensions.has('KHR_parallel_shader_compile')) await gl.compileAsync(scene, eye).catch(() => {}); else gl.compile(scene, eye); } layers.show(now); warmed.visible = false;
  };
  /* the same for whatever has come since, while the game is running. Only where a browser can do it on the side */
  A.prepare = async () => { if (gl.extensions.has('KHR_parallel_shader_compile')) await gl.compileAsync(scene, eye).catch(() => {}); };
  A.stats = () => {
    let tb = 0, geo = 0; const g = new Set(), seen = new Set(); for (const k in tex) tb += tex[k].userData.bytes || 0; for (const p of pics.values()) tb += p.image.width * p.image.height * 4 * 1.34; tb += lights.extra();
    scene.traverse(o => { if (o.geometry && !g.has(o.geometry)) { g.add(o.geometry); for (const n in o.geometry.attributes) geo += o.geometry.attributes[n].array.byteLength; if (o.geometry.index) geo += o.geometry.index.array.byteLength; } }); seen.clear();
    const s = Math.max(1, quality.cfg.samples), mb = n => +(n / 1048576).toFixed(1); return { w: W, h: H, calls: last.calls, triangles: last.triangles, passes: last.passes, inShadows: last.shadow, inMirror: last.mirror, programs: gl.info.programs.length, textureMB: mb(tb), bufferMB: mb(W * H * ((s > 1 ? s * 12 : 4) + 8 + (cfg.air ? 4 : 0) + 4) + mir.width * mir.height * (8 * 1.34 + 4) + lights.bytes() + post.bytes()), geometryMB: mb(geo) };
  };
  const slow = { value: 0 };
  A.frame = () => {
    step(); resize(); gl.info.reset(); passes = 0; passesOnce = 0; const now = layers.now || 'stage', set = lights.sets[now], F = post.film.uniforms, calm = look.calm; U.uTime.value = game.wt % 3600; U.uPx.value = 2 * Math.tan(eye.fov * Math.PI / 360) / H; slow.value = game.worldScale; F.drain.value = look.drain; F.fade.value = look.fade; F.grain.value = game.settings.v.grain ? 1 : 0; F.time.value = game.t % 10; F.bright.value = game.settings.v.bright; F.adapt.value = LOOKS[now].adapt || 0;
    if (look.fade < 1) {
      lights.place(); passes += lights.shadows(set, focus, true); last.shadow = gl.info.render.calls; mood(now, set); people(set); F.exposure.value = look.exposure * L.exposure; U.uCalm.value.set(focus.x, focus.z, 0.6 + 26 * calm * calm, Math.min(1, calm * 2.2)); /* it goes dark as it turns from tonight's reflection to that minute's, and comes up brighter than life */ U.uMirK.value = calm > 0 ? (look.mirrorLayer ? Math.min(1, Math.max(0.05, (calm - 0.27) / 0.4)) * 2.1 : Math.max(0.05, 1 - calm / 0.28)) : 1; const wet = layers.groups.street.visible; if (wet) { drawMirror(eye, mir); passes++; } last.mirror = gl.info.render.calls - last.shadow;
      U.tMir.value = wet ? mir.texture : none; U.uRef.value = wet ? 1 : 0; U.uAir.value = cfg.air ? 0 : L.air; gl.setRenderTarget(hdr); gl.render(scene, eye); passes++;
      passes += post.run(hdr, eye, cfg.air > 0 && L.air > 0, L.air * (game.mode.is('fight') ? 0.7 : 1));
    } else { F.t.value = none; F.hasAir.value = 0; F.tA.value = F.tB.value = none; quad(post.film, null); passes++; }
    last.calls = gl.info.render.calls; last.triangles = gl.info.render.triangles; last.passes = passes;
  };
  bus.on('quality.tier', tier); bus.emit('render.ready');
  return A;
}
