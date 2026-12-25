// HDR target, dual-filter bloom, sun shafts, grade and vignette. "low" keeps the same HDR target and grade, so colours match, but skips bloom and shafts.
import * as THREE from 'three';
import { U, GRADE } from './shared.js';
const VS = `varying vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
export function createPost(r, quality) {
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const mesh = new THREE.Mesh(tri), cam = new THREE.Camera(); mesh.frustumCulled = false;
  const mk = (fs, uniforms, o = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false, fog: false, toneMapped: false, ...o });
  const src = { value: null }, px = { value: new THREE.Vector2() };
  const down = mk(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float first;
    vec3 s(vec2 o) { vec3 c = min(texture2D(t, vUv + o * px).rgb, vec3(12.)); if (first > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.82, 1.9, l); } return c; }
    void main() { vec3 c = s(vec2(0.)) * 4. + s(vec2(-1.)) + s(vec2(1.)) + s(vec2(-1., 1.)) + s(vec2(1., -1.)); gl_FragColor = vec4(c / 8., 1.); }`, { t: src, px, first: { value: 0 } });
  const up = mk(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px;
    void main() { vec3 c = vec3(0.); c += texture2D(t, vUv + px * vec2(-2., 0.)).rgb + texture2D(t, vUv + px * vec2(2., 0.)).rgb + texture2D(t, vUv + px * vec2(0., 2.)).rgb + texture2D(t, vUv + px * vec2(0., -2.)).rgb;
    c += 2. * (texture2D(t, vUv + px).rgb + texture2D(t, vUv - px).rgb + texture2D(t, vUv + px * vec2(-1., 1.)).rgb + texture2D(t, vUv + px * vec2(1., -1.)).rgb); gl_FragColor = vec4(c / 12., 1.); }`, { t: src, px }, { blending: THREE.AdditiveBlending, transparent: true });
  const cu = { t: { value: null }, b: { value: null }, uSun: { value: new THREE.Vector3() }, bloom: { value: .5 }, expo: { value: 1 }, flash: { value: 0 }, skGradeLo: U.skGradeLo, skGradeHi: U.skGradeHi, skSat: U.skSat, skSunCol: U.skSunCol, asp: { value: 1 } };
  const comp = mk(`varying vec2 vUv; uniform sampler2D t, b; uniform vec3 uSun, skSunCol; uniform float bloom, expo, flash, asp; ${GRADE}
    void main() { vec3 c = texture2D(t, vUv).rgb; 
    #ifdef GLOW
    c += texture2D(b, vUv).rgb * bloom;
    if (uSun.z > .01) { vec2 d = (uSun.xy - vUv) * .075, p = vUv; vec3 s = vec3(0.); float w = 1.; for (int i = 0; i < 12; i++) { p += d; s += texture2D(b, p).rgb * w; w *= .9; } c += s * uSun.z * .035 * skSunCol; }
    #endif
    vec2 q = (vUv - .5) * vec2(mix(1., asp, .35), 1.); float v = dot(q, q); c *= 1. - v * .55; c = mix(c, c * vec3(.86, .92, 1.12), smoothstep(.12, .6, v) * .6);
    c = skTone(c * expo + flash * vec3(1., .92, .7)); 
    vec3 lo = c * 12.92, hi = 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055; c = mix(lo, hi, step(.0031308, c));
    c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.; gl_FragColor = vec4(c, 1.); }`, cu, { defines: { GLOW: 1 } });
  let rt, mips = [], ready = false;
  const draw = (m, target) => { mesh.material = m; r.setRenderTarget(target); r.render(mesh, cam); };
  return {
    passes() { return (mips.length ? [[down, mips[0]], [up, mips[0]], [comp, null]] : [[comp, null]]).map(([m, t]) => [Object.assign(new THREE.Mesh(tri, m), { frustumCulled: false }), t]); },
    cu, get target() { return rt; },
    resize(w, h, samples, glow = true) {
      if (!!comp.defines.GLOW !== glow) { if (glow) comp.defines.GLOW = 1; else delete comp.defines.GLOW; comp.needsUpdate = true; }
      rt?.dispose(); mips.forEach(m => m.dispose()); mips = [];
      rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples, depthBuffer: true }); cu.asp.value = w / h;
      let a = w, b = h; for (let i = 0; glow && i < 6 && Math.min(a, b) > 12; i++) { a = Math.max(1, a >> 1); b = Math.max(1, b >> 1); mips.push(new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, depthBuffer: false })); } ready = true;
    },
    render(scene, camera) {
      if (!ready) return; const tm = r.toneMapping, ac = r.autoClear; r.toneMapping = THREE.NoToneMapping;
      r.setRenderTarget(rt); r.render(scene, camera); const info = { calls: r.info.render.calls, triangles: r.info.render.triangles };
      r.autoClear = false; let from = rt;
      for (let i = 0; i < mips.length; i++) { src.value = from.texture; px.value.set(1 / from.width, 1 / from.height); down.uniforms.first.value = i === 0 ? 1 : 0; draw(down, mips[i]); from = mips[i]; }
      for (let i = mips.length - 1; i > 0; i--) { src.value = mips[i].texture; px.value.set(.5 / mips[i].width, .5 / mips[i].height); draw(up, mips[i - 1]); }
      cu.t.value = rt.texture; cu.b.value = mips[0]?.texture || null; draw(comp, null); r.toneMapping = tm; r.autoClear = ac; this.info = info;
    },
  };
}
