// One picture, one pass: ink outlines from depth and the alpha key, colours printed a hair out of register, paper grain.
import * as THREE from 'three';
export function createPost(r) {
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const u = { t: { value: null }, d: { value: null }, px: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2(.1, 900) }, ink: { value: new THREE.Color('#1d1220') }, cream: { value: new THREE.Color('#f3e6c8') }, w: { value: 1 }, reg: { value: 1 }, flash: { value: new THREE.Vector4(1, 1, 1, 0) }, vig: { value: .16 }, ramp: { value: 0 }, beat: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, fog: false, vertexShader: 'varying vec2 v; void main() { v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D t, d; uniform vec2 px, nf; uniform vec3 ink, cream; uniform vec4 flash; uniform float w, reg, vig, ramp, beat;
    float Z(float x) { float n = x * 2. - 1.; return 2. * nf.x * nf.y / (nf.y + nf.x - n * (nf.y - nf.x)); }
    float h21(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec2 jt = (vec2(h21(vec2(beat, 1.)), h21(vec2(beat, 7.))) - .5) * ramp; vec2 o = px * w * (1. + .5 * ramp); vec4 c = texture2D(t, v); float d0 = texture2D(d, v).r, z = Z(d0);
      vec2 e[4]; e[0] = vec2(o.x, 0.); e[1] = vec2(0., o.y); e[2] = o * .72; e[3] = vec2(o.x, -o.y) * .72; float ed = 0., ek = 0., zn = z, la = c.a;
      for (int i = 0; i < 4; i++) { float a = texture2D(d, v + e[i]).r, b = texture2D(d, v - e[i]).r; ed = max(ed, abs(a + b - 2. * d0) * z); zn = min(zn, Z(min(a, b))); if (i < 2) { float p = texture2D(t, v + e[i]).a, q = texture2D(t, v - e[i]).a; la = min(la, min(p, q)); ek = max(ek, abs(p - q)); } }
      float far = 1. - smoothstep(14., 60., zn); float l1 = smoothstep(.0018, .0040, ed / nf.x * .1), l2 = smoothstep(.055, .10, ek) * (1. - smoothstep(9., 26., zn));
      float gap = (z - zn) / zn, outer = smoothstep(.004, .02, gap);                    // far away the line lives only outside a shape, so small things keep their colour
      l1 *= mix(outer, 1., 1. - smoothstep(5., 12., zn)) * max(1. - smoothstep(9., 24., zn), .18 + .5 * smoothstep(.15, .5, gap)); l2 *= 1. - smoothstep(6., 15., zn);
      float line = max(l1, l2 * .85) * step(.012, la); if (d0 >= .99999) line *= far;
      vec3 a = texture2D(t, v + px * reg * (vec2(.9, -.6) * (1. + 1.7 * ramp) + jt * 2.6)).rgb; a = mix(c.rgb, vec3(a.r, c.g, mix(c.b, texture2D(t, v - px * reg * (vec2(1.5, .6) + jt * 2.)).b, ramp)), .8);                     // warm plate slightly out of register
      vec3 lc = ink; vec3 col = mix(a, lc, line);
      vec2 g = floor(gl_FragCoord.xy / max(1., w)); float gr = h21(g) * .6 + h21(floor(g * .5) + 9.) * .4; col *= .972 + .05 * gr; { float L = dot(col, vec3(.3, .6, .1)); col = mix(vec3(L), col, 1. + .34 * ramp) * (1. + .06 * ramp); col = max(col, 0.); } vec2 q = v - .5; col *= 1. - vig * dot(q, q) * 1.6; col = mix(col, flash.rgb, flash.a);
      vec3 lo = col * 12.92, hi = 1.055 * pow(max(col, 1e-5), vec3(1. / 2.4)) - .055; gl_FragColor = vec4(mix(lo, hi, step(.0031308, col)), 1.); }` });
  const mesh = new THREE.Mesh(tri, m), cam = new THREE.Camera(); mesh.frustumCulled = false; let rt = null; const scene = new THREE.Scene(); scene.add(mesh);
  return { u, get target() { return rt; }, pass: mesh, info: { calls: 0, triangles: 0 },
    resize(W, H, samples) { rt?.depthTexture?.dispose(); rt?.dispose(); rt = new THREE.WebGLRenderTarget(W, H, { samples, colorSpace: THREE.SRGBColorSpace, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) }); rt.texture.generateMipmaps = false; u.px.value.set(1 / W, 1 / H); u.w.value = Math.max(1, H / 760); u.reg.value = Math.max(.6, Math.min(W, H) / 760); },
    render(s, c) { r.setRenderTarget(rt); r.render(s, c); this.info = { calls: r.info.render.calls, triangles: r.info.render.triangles }; u.nf.value.set(c.near, c.far); u.t.value = rt.texture; u.d.value = rt.depthTexture; r.setRenderTarget(null); r.render(scene, cam); } };
}
