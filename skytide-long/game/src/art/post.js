// HDR target, dual-filter bloom, sun shafts, grade and vignette. "low" keeps the same HDR target and grade, so colours match, but skips bloom and shafts.
import * as THREE from 'three';
import { U, GRADE } from './shared.js';
const VS = `varying vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
export function createPost(r, quality) {
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const mesh = new THREE.Mesh(tri), cam = new THREE.Camera(); mesh.frustumCulled = false;
  const mk = (fs, uniforms, o = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false, fog: false, toneMapped: false, ...o });
  const src = { value: null }, px = { value: new THREE.Vector2() };
  const down = mk(`varying vec2 vUv; uniform sampler2D t; uniform highp sampler2D d; uniform vec2 px, nf; uniform float first, deep;   // alpha carries how much of the glow comes from far away: only that may throw shafts of sun, else his own bell is smeared over his face; and a thing close to the lens glows less, so engraving and boots stay to be read (Rae)
    vec4 s(vec2 o) { vec4 c = min(texture2D(t, vUv + o * px), vec4(12.)); if (first > .5) { float l = max(c.r, max(c.g, c.b)), k = smoothstep(.82, 1.9, l); c = vec4(c.rgb * k, l * k); } return c; }
    void main() { vec4 c = s(vec2(0.)) * 4. + s(vec2(-1.)) + s(vec2(1.)) + s(vec2(-1., 1.)) + s(vec2(1., -1.)); if (first > .5 && deep > .5) { float z = nf.x * nf.y / (nf.y - texture2D(d, vUv).r * (nf.y - nf.x)); c.a *= smoothstep(40., 75., z); c.rgb *= mix(.28, 1., smoothstep(3., 7.5, z)); } gl_FragColor = c / 8.; }`, { t: src, d: { value: null }, nf: { value: new THREE.Vector2(.1, 900) }, deep: { value: 0 }, px, first: { value: 0 } });
  const up = mk(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px;
    void main() { vec4 c = texture2D(t, vUv + px * vec2(-2., 0.)) + texture2D(t, vUv + px * vec2(2., 0.)) + texture2D(t, vUv + px * vec2(0., 2.)) + texture2D(t, vUv + px * vec2(0., -2.));
    c += 2. * (texture2D(t, vUv + px) + texture2D(t, vUv - px) + texture2D(t, vUv + px * vec2(-1., 1.)) + texture2D(t, vUv + px * vec2(1., -1.))); gl_FragColor = c / 12.; }`, { t: src, px }, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, transparent: true });
  const cu = { t: { value: null }, b: { value: null }, uSun: { value: new THREE.Vector3() }, bloom: { value: .5 }, expo: { value: 1 }, flash: { value: 0 }, skGradeLo: U.skGradeLo, skGradeHi: U.skGradeHi, skSat: U.skSat, skSunCol: U.skSunCol, asp: { value: 1 } };
  const comp = mk(`varying vec2 vUv; uniform sampler2D t, b, ao; uniform vec3 uSun, skSunCol; uniform float bloom, expo, flash, asp; ${GRADE}
    void main() { vec3 c = texture2D(t, vUv).rgb; 
    #ifdef GLOW
    c *= mix(vec3(1.), mix(vec3(.16, .10, .24), vec3(1.), pow(texture2D(ao, vUv).r, 1.6)), 1. - smoothstep(3., 8., max(c.r, max(c.g, c.b))));
    c += texture2D(b, vUv).rgb * bloom;
    if (uSun.z > .01) { vec2 d = (uSun.xy - vUv) * .075, p = vUv; vec3 s = vec3(0.); float w = 1.; for (int i = 0; i < 12; i++) { p += d; vec4 g = texture2D(b, p); s += g.rgb * w * min(1., g.a / max(max(g.r, max(g.g, g.b)), 1e-3)); w *= .9; } c += s * uSun.z * .035 * skSunCol; }
    #endif
    vec2 q = (vUv - .5) * vec2(mix(1., asp, .35), 1.); float v = dot(q, q); c *= 1. - v * .55; c = mix(c, c * vec3(.86, .92, 1.12), smoothstep(.12, .6, v) * .6);
    c = skTone(c * expo + flash * vec3(1., .92, .7)); 
    vec3 lo = c * 12.92, hi = 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055; c = mix(lo, hi, step(.0031308, c));
    c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.; gl_FragColor = vec4(c, 1.); }`, cu, { defines: { GLOW: 1 } });
  // Shade where things meet (Rae): a dark foot under all that stands on the ground, edges on ledges, depth in walls. Read back from the depth of the finished picture at half size,
  // smoothed without crossing an edge, and laid under the haze by distance. Medium and high only; the scaler switches it off before it gives up much sharpness.
  const au = { d: { value: null }, px: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2(.1, 900) }, tn: { value: new THREE.Vector2(1, 1) }, amt: { value: 13 } };
  const LIN = 'uniform vec2 nf; float lin(float z) { return nf.x * nf.y / (nf.y - z * (nf.y - nf.x)); }';
  const shade = mk(`varying vec2 vUv; uniform highp sampler2D d; uniform vec2 px, tn; uniform float amt; ${LIN}
    vec3 P(vec2 u) { float z = lin(texture2D(d, u).r); return vec3((u * 2. - 1.) * tn * z, -z); }
    void main() { vec2 uv = (floor(gl_FragCoord.xy) * 2. + .5) * px; float raw = texture2D(d, uv).r; vec3 p = P(uv); float z = -p.z; if (raw >= .99999 || z > 95.) { gl_FragColor = vec4(1., min(z, 6e4), 0., 1.); return; }
      vec3 r = P(uv + vec2(px.x, 0.)) - p, l = p - P(uv - vec2(px.x, 0.)), t = P(uv + vec2(0., px.y)) - p, b = p - P(uv - vec2(0., px.y));
      if (max(min(abs(r.z), abs(l.z)), min(abs(t.z), abs(b.z))) > .06 + z * .035) { gl_FragColor = vec4(1., z, 0., 1.); return; }   // a lone point of something half dissolved has no surface, so no shade: else the rim of the hole round Tolly looks burnt (Rae)
      vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b));
      float R = min(4., 1.2 + z * .045); float rad = min(R / (z * 2. * tn.y), .16); vec2 q = floor(mod(gl_FragCoord.xy, 4.)); float a0 = fract((q.x * 4. + q.y) * .4375 + q.y * .13) * 6.2832, o = 0.;
      for (int i = 0; i < TAPS; i++) { float k = (float(i) + .5 + fract(a0 * 3.7) * .5) / float(TAPS), a = a0 + float(i) * 2.39996; vec2 u = uv + vec2(cos(a) * tn.y / tn.x, sin(a)) * rad * k; u = (floor(u / px) + .5) * px; vec3 v = P(u) - p; float vv = dot(v, v), f = max(0., 1. - vv / (R * R)); o += f * f * max(0., dot(v, n) - .012 * z * .25 - .02) / (vv + .02) * k; }
      float ao = clamp(1. - amt * o / float(TAPS), 0., 1.); gl_FragColor = vec4(mix(ao, 1., smoothstep(45., 95., z)), z, 0., 1.); }`, au, { defines: { TAPS: 11 } });
  const bu = { t: { value: null }, px: { value: new THREE.Vector2() } };
  const soft = mk(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; void main() { float z = texture2D(t, vUv).g, s = 0., w = 0.; for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) { vec2 c = texture2D(t, vUv + (vec2(float(x), float(y)) - 1.5) * px).rg; float k = max(1e-3, 1. - abs(c.g - z) / (.04 * z + .1)); s += c.r * k; w += k; } gl_FragColor = vec4(s / w, z, 0., 1.); }`, bu);
  const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true; cu.ao = { value: white }; let aoA = null, aoB = null;
  let rt, mips = [], ready = false;
  const draw = (m, target) => { mesh.material = m; r.setRenderTarget(target); r.render(mesh, cam); };
  return {
    passes() { return (mips.length ? [[down, mips[0]], [up, mips[0]], ...(aoA ? [[shade, aoA], [soft, aoB]] : []), [comp, null]] : [[comp, null]]).map(([m, t]) => [Object.assign(new THREE.Mesh(tri, m), { frustumCulled: false }), t]); },
    cu, au, shadeOn: true, get target() { return rt; },
    resize(w, h, samples, glow = true, taps = 11) {
      if (!!comp.defines.GLOW !== glow) { if (glow) comp.defines.GLOW = 1; else delete comp.defines.GLOW; comp.needsUpdate = true; }
      rt?.depthTexture?.dispose(); rt?.dispose(); mips.forEach(m => m.dispose()); mips = []; aoA?.dispose(); aoB?.dispose(); aoA = aoB = null; cu.ao.value = white;
      rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples, depthBuffer: true }); cu.asp.value = w / h;
      if (glow && taps) { rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); const o = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, a = Math.max(1, w >> 1), b = Math.max(1, h >> 1); aoA = new THREE.WebGLRenderTarget(a, b, o); aoB = new THREE.WebGLRenderTarget(a, b, o); au.px.value.set(1 / w, 1 / h); bu.px.value.set(1 / a, 1 / b); if (shade.defines.TAPS !== taps) { shade.defines.TAPS = taps; shade.needsUpdate = true; } }
      let a = w, b = h; for (let i = 0; glow && i < 6 && Math.min(a, b) > 12; i++) { a = Math.max(1, a >> 1); b = Math.max(1, b >> 1); mips.push(new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, depthBuffer: false })); } ready = true;
    },
    render(scene, camera) {
      if (!ready) return; const tm = r.toneMapping, ac = r.autoClear; r.toneMapping = THREE.NoToneMapping;
      r.setRenderTarget(rt); r.render(scene, camera); const info = { calls: r.info.render.calls, triangles: r.info.render.triangles };
      r.autoClear = false; let from = rt;
      if (aoA && this.shadeOn) { au.d.value = rt.depthTexture; au.nf.value.set(camera.near, camera.far); const tn = Math.tan(camera.fov * Math.PI / 360); au.tn.value.set(tn * camera.aspect, tn); draw(shade, aoA); bu.t.value = aoA.texture; draw(soft, aoB); cu.ao.value = aoB.texture; } else cu.ao.value = white;
      for (let i = 0; i < mips.length; i++) { src.value = from.texture; px.value.set(1 / from.width, 1 / from.height); down.uniforms.first.value = i === 0 ? 1 : 0; if (i === 0) { const D = rt.depthTexture; down.uniforms.deep.value = D ? 1 : 0; down.uniforms.d.value = D || white; down.uniforms.nf.value.set(camera.near, camera.far); } draw(down, mips[i]); from = mips[i]; }
      for (let i = mips.length - 1; i > 0; i--) { src.value = mips[i].texture; px.value.set(.5 / mips[i].width, .5 / mips[i].height); draw(up, mips[i - 1]); }
      cu.t.value = rt.texture; cu.b.value = mips[0]?.texture || null; draw(comp, null); r.toneMapping = tm; r.autoClear = ac; this.info = info;
    },
  };
}
