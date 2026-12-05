// POST: the picture after the scene is drawn. The scene renders into a half-float, multisampled target (so
// lights can be brighter than white), then:
//   1. a soft-knee bright pass and a four-step down/up blur chain make the bloom (neon, lamps, the sun,
//      Moxie's glow, sparks),
//   2. one composite pass adds the bloom, a soft vignette and a light colour grade, then tone-maps (the
//      renderer's ACES) and converts to sRGB.
// Off on Low quality and where the GPU can't render to float targets: then the scene draws straight to the
// canvas, as before.
import * as THREE from 'three';

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const LEVELS = 4;

function pass(frag, uniforms) {
  return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, toneMapped: true });
}

export class Post {
  constructor(renderer, quality) {
    this.r = renderer; this.quality = quality;
    const ext = renderer.extensions;
    this.enabled = quality !== 'low' && renderer.capabilities.isWebGL2 !== false && (ext.has('EXT_color_buffer_float') || ext.has('EXT_color_buffer_half_float'));
    this.strength = 0.55; this.threshold = 1.0; this.vignette = 0.22;
    if (!this.enabled) return;
    const opt = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.scene = new THREE.WebGLRenderTarget(4, 4, { ...opt, depthBuffer: true, samples: quality === 'high' ? 4 : 2 });
    this.down = []; this.up = [];
    for (let i = 0; i < LEVELS; i++) { this.down.push(new THREE.WebGLRenderTarget(2, 2, opt)); if (i < LEVELS - 1) this.up.push(new THREE.WebGLRenderTarget(2, 2, opt)); }
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const tri = new THREE.BufferGeometry();
    tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    this.quad = new THREE.Mesh(tri, null); this.quad.frustumCulled = false;
    // bright pass: keep what's over the threshold (soft knee), 4 taps, clamp fireflies
    this.mBright = pass(`uniform sampler2D tD; uniform vec2 texel; uniform float thr; varying vec2 vUv;
      vec3 pre(vec3 c){ float l = max(c.r, max(c.g, c.b)), knee = 0.5;
        float s = clamp(l - thr + knee, 0.0, 2.0 * knee); s = s * s / (4.0 * knee + 1e-4);
        return min(c * max(s, l - thr) / max(l, 1e-4), vec3(6.0)); }
      void main(){ vec3 c = pre(texture2D(tD, vUv + texel * vec2(-0.5, -0.5)).rgb) + pre(texture2D(tD, vUv + texel * vec2(0.5, -0.5)).rgb)
        + pre(texture2D(tD, vUv + texel * vec2(-0.5, 0.5)).rgb) + pre(texture2D(tD, vUv + texel * vec2(0.5, 0.5)).rgb);
        gl_FragColor = vec4(c * 0.25, 1.0); }`, { tD: { value: null }, texel: { value: new THREE.Vector2() }, thr: { value: 1 } });
    this.mBright.toneMapped = false;
    this.mDown = pass(`uniform sampler2D tD; uniform vec2 texel; varying vec2 vUv;
      void main(){ vec3 c = texture2D(tD, vUv + texel * vec2(-1.0, -1.0)).rgb + texture2D(tD, vUv + texel * vec2(1.0, -1.0)).rgb
        + texture2D(tD, vUv + texel * vec2(-1.0, 1.0)).rgb + texture2D(tD, vUv + texel * vec2(1.0, 1.0)).rgb;
        gl_FragColor = vec4(c * 0.25, 1.0); }`, { tD: { value: null }, texel: { value: new THREE.Vector2() } });
    this.mDown.toneMapped = false;
    this.mUp = pass(`uniform sampler2D tD; uniform sampler2D tAdd; uniform vec2 texel; varying vec2 vUv;
      void main(){ vec3 c = texture2D(tD, vUv + texel * vec2(-1.0, -1.0)).rgb + texture2D(tD, vUv + texel * vec2(1.0, -1.0)).rgb
        + texture2D(tD, vUv + texel * vec2(-1.0, 1.0)).rgb + texture2D(tD, vUv + texel * vec2(1.0, 1.0)).rgb;
        gl_FragColor = vec4(c * 0.25 + texture2D(tAdd, vUv).rgb, 1.0); }`, { tD: { value: null }, tAdd: { value: null }, texel: { value: new THREE.Vector2() } });
    this.mUp.toneMapped = false;
    // composite: bloom, vignette, tone map, a light grade (cool shadows, warm lights, a touch of saturation), sRGB
    this.mOut = pass(`uniform sampler2D tD; uniform sampler2D tBloom; uniform float strength; uniform float vig; varying vec2 vUv;
      void main(){
        vec3 c = texture2D(tD, vUv).rgb + texture2D(tBloom, vUv).rgb * strength;
        vec2 q = (vUv - 0.5) * vec2(1.0, 0.85);
        c *= 1.0 - vig * smoothstep(0.35, 0.8, length(q));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        vec3 g = gl_FragColor.rgb; float l = dot(g, vec3(0.2126, 0.7152, 0.0722));
        g = mix(vec3(l), g, 1.22);
        g = mix(g, g * g * (3.0 - 2.0 * g), 0.12); // a gentle S-curve: deeper shadows, brighter highlights
        g = g * 0.975 + 0.018; // lift the darkest darks so asphalt keeps its texture
        g += (vec3(-0.02, 0.004, 0.04) * (1.0 - l) + vec3(0.03, 0.01, -0.02) * l) * (1.0 - abs(l * 2.0 - 1.0) * 0.5);
        gl_FragColor.rgb = clamp(g, 0.0, 1.0);
        #include <colorspace_fragment>
      }`, { tD: { value: null }, tBloom: { value: null }, strength: { value: 0.55 }, vig: { value: 0.22 } });
  }

  // w, h in device pixels
  setSize(w, h) {
    if (!this.enabled) return;
    w = Math.max(4, Math.floor(w)); h = Math.max(4, Math.floor(h));
    this.scene.setSize(w, h);
    let dw = w, dh = h;
    for (let i = 0; i < LEVELS; i++) { dw = Math.max(2, dw >> 1); dh = Math.max(2, dh >> 1); this.down[i].setSize(dw, dh); if (this.up[i]) this.up[i].setSize(dw, dh); }
  }
  blit(mat, target) { this.quad.material = mat; this.r.setRenderTarget(target); this.r.render(this.quad, this.cam); }

  render(scene, camera) {
    const r = this.r;
    if (!this.enabled) { r.render(scene, camera); return; }
    r.setRenderTarget(this.scene); r.render(scene, camera);
    const shadows = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    // down
    let src = this.scene;
    this.mBright.uniforms.thr.value = this.threshold;
    for (let i = 0; i < LEVELS; i++) {
      const m = i === 0 ? this.mBright : this.mDown;
      m.uniforms.tD.value = src.texture; m.uniforms.texel.value.set(1 / src.width, 1 / src.height);
      this.blit(m, this.down[i]); src = this.down[i];
    }
    // up: each level adds the blurred level below it
    let low = this.down[LEVELS - 1];
    for (let i = LEVELS - 2; i >= 0; i--) {
      this.mUp.uniforms.tD.value = low.texture; this.mUp.uniforms.tAdd.value = this.down[i].texture; this.mUp.uniforms.texel.value.set(1 / low.width, 1 / low.height);
      this.blit(this.mUp, this.up[i]); low = this.up[i];
    }
    this.mOut.uniforms.tD.value = this.scene.texture; this.mOut.uniforms.tBloom.value = low.texture;
    this.mOut.uniforms.strength.value = this.strength / (LEVELS - 1); this.mOut.uniforms.vig.value = this.vignette;
    this.blit(this.mOut, null);
    r.shadowMap.autoUpdate = shadows;
  }
}
