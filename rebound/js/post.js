// POST: the picture after the scene is drawn. The scene renders into a half-float, multisampled target (so
// lights can be brighter than white) with its depth kept, then:
//   1. High: soft contact shade (ambient occlusion) from the depth, at half size, blurred without crossing edges;
//      sun shafts, a quarter-size march toward the sun through the gaps between buildings,
//   2. a soft-knee bright pass and a five-step down/up blur chain make the bloom,
//      in scenes and close talk, a soft-focus copy of the picture for whatever the lens isn't focused on,
//   3. one composite adds it all, draws thin ink lines where a near thing overlaps a far one, stretches the
//      edges of the view at speed, then tone-maps (the renderer's Neutral curve: colours stay clean, only
//      highlights roll off), grades and converts to sRGB.
// Off on Low quality and where the GPU can't render to float targets: then the scene draws straight to the
// canvas. Medium keeps the bloom and the speed effect and skips everything that needs the depth.
import THREE from './three.js';
import { LOOK } from './look.js';

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const LEVELS = 5;
// how soft the lens leaves something z metres away when it's focused at foc.x (foc.y: how much of the effect to use)
const COC = 'float coc(float z, vec2 foc){ return clamp((abs(z - foc.x) - foc.x * 0.2 - 0.25) / max(z, 0.1) * 2.1, 0.0, 1.0) * foc.y; }';

function pass(frag, uniforms) {
  return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, toneMapped: true });
}

export class Post {
  constructor(renderer, quality) {
    this.r = renderer; this.quality = quality;
    const ext = renderer.extensions;
    this.enabled = quality !== 'low' && renderer.capabilities.isWebGL2 !== false && (ext.has('EXT_color_buffer_float') || ext.has('EXT_color_buffer_half_float'));
    this.strength = 0.6; this.threshold = 1.0; this.vignette = 0.16;
    this.speed = 0; this.rush = 0; // set by the game each frame: 0..1 how fast Kip is moving, and a burst on top
    this.foc = 5; this.dof = 0; // the lens (js/cine.js): how far away it's focused, and how soft everything else gets
    this.shafts = 0.55; this.lite = false; // the frame rate fell: skip the depth effects first, before lowering the resolution
    if (!this.enabled) return;
    const opt = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.deep = quality === 'high'; // depth effects
    this.scene = new THREE.WebGLRenderTarget(4, 4, { ...opt, depthBuffer: true, samples: quality === 'high' ? 4 : 2, ...(this.deep ? { depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) } : {}) });
    if (this.deep) { this.ao = new THREE.WebGLRenderTarget(2, 2, opt); this.ao2 = new THREE.WebGLRenderTarget(2, 2, opt); this.rays = new THREE.WebGLRenderTarget(2, 2, opt); this.soft = new THREE.WebGLRenderTarget(2, 2, opt); this.soft2 = new THREE.WebGLRenderTarget(2, 2, opt); }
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
    if (this.deep) {
      const depthU = { tZ: { value: null }, nf: { value: new THREE.Vector2(0.1, 600) }, px: { value: new THREE.Vector2() }, tanF: { value: new THREE.Vector2() } };
      const Z = `uniform sampler2D tZ; uniform vec2 nf, px, tanF; varying vec2 vUv;
        float lin(vec2 u){ float z = texture2D(tZ, u).r * 2.0 - 1.0; return 2.0 * nf.x * nf.y / (nf.y + nf.x - z * (nf.y - nf.x)); }
        vec3 at(vec2 u){ float z = lin(u); return vec3((u * 2.0 - 1.0) * tanF * z, -z); }`;
      // contact shade: ten taps on a spiral round each point, how much of the hemisphere over it is filled
      this.mAO = pass(`${Z}
        void main(){ vec3 p = at(vUv); float z = -p.z; if (z > 95.0) { gl_FragColor = vec4(1.0, z, 0.0, 1.0); return; }
          vec3 r = at(vUv + vec2(px.x, 0.0)) - p, l = p - at(vUv - vec2(px.x, 0.0)), u = at(vUv + vec2(0.0, px.y)) - p, d = p - at(vUv - vec2(0.0, px.y));
          vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(d.z) ? u : d));
          float a = 6.2831853 * fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))), occ = 0.0;
          float R = 0.95; vec2 s = min(vec2(R / z) / tanF * 0.5, vec2(0.16));
          for (int i = 0; i < 10; i++) { float k = (float(i) + 0.6) / 10.0; a += 2.3999632; vec3 v = at(vUv + vec2(cos(a), sin(a)) * s * sqrt(k)) - p; float dd = dot(v, v);
            occ += max(dot(v, n) - 0.012 * z * 0.25 - 0.02, 0.0) / (dd + 0.05) * max(0.0, 1.0 - dd / (R * R * 1.6)); }
          float ao = clamp(1.0 - occ * 0.30, 0.0, 1.0);
          gl_FragColor = vec4(mix(ao, 1.0, smoothstep(45.0, 95.0, z)), z, 0.0, 1.0); }`, { ...depthU });
      this.mBlur = pass(`uniform sampler2D tD; uniform vec2 px; varying vec2 vUv;
        void main(){ vec2 c = texture2D(tD, vUv).rg; float s = 0.0, w = 0.0;
          for (int y = -1; y <= 2; y++) for (int x = -1; x <= 2; x++) { vec2 q = texture2D(tD, vUv + (vec2(x, y) - 0.5) * px).rg; float k = max(0.0, 1.0 - abs(q.g - c.g) / (0.05 * c.g + 0.15)) + 1e-3; s += q.r * k; w += k; }
          gl_FragColor = vec4(s / w, c.g, 0.0, 1.0); }`, { tD: { value: null }, px: depthU.px });
      this.mRays = pass(`uniform sampler2D tZ; uniform vec3 sun; uniform float asp; varying vec2 vUv;
        void main(){ vec2 d = sun.xy - vUv; float far = length(d * vec2(asp, 1.0)), j = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))), s = 0.0;
          for (int i = 0; i < 16; i++) { vec2 q = vUv + d * ((float(i) + j) / 16.0) * 0.92; s += step(0.99999, texture2D(tZ, clamp(q, 0.001, 0.999)).r) * step(abs(q.x - 0.5), 0.52) * step(abs(q.y - 0.5), 0.6); }
          s /= 16.0; gl_FragColor = vec4(vec3(s * s * sun.z * exp(-far * 1.9)), 1.0); }`, { tZ: depthU.tZ, sun: { value: new THREE.Vector3() }, asp: { value: 1.7 } });
      // soft focus: the picture at half size with how soft each spot is beside it, then a round blur that never picks up
      // what's in focus (so a sharp face has no glow round it)
      const F = { foc: { value: new THREE.Vector2(5, 0) } }; this.focU = F.foc;
      this.mSoft = pass(`uniform sampler2D tD; uniform vec2 foc; ${Z} ${COC}
        void main(){ vec3 c = vec3(0.0); for (int i = 0; i < 4; i++) c += min(texture2D(tD, vUv + px * vec2(i < 2 ? -0.25 : 0.25, (i == 0 || i == 2) ? -0.25 : 0.25)).rgb, vec3(4.0));
          gl_FragColor = vec4(c * 0.25, coc(lin(vUv), foc)); }`, { ...depthU, ...F, tD: { value: null } });
      this.mSoft2 = pass(`uniform sampler2D tD; uniform float asp; varying vec2 vUv;
        void main(){ vec4 o = texture2D(tD, vUv); vec3 c = o.rgb * 0.02; float w = 0.02, a = 0.0;
          for (int i = 0; i < 26; i++) { a += 2.3999632; float r = sqrt((float(i) + 0.5) / 26.0) * 0.0135 * max(o.a, 0.25); vec4 s = texture2D(tD, vUv + vec2(cos(a) / asp, sin(a)) * r); float k = s.a * s.a + 0.0005; c += s.rgb * k; w += k; }
          gl_FragColor = vec4(c / w, 1.0); }`, { tD: { value: null }, asp: { value: 1.7 } });
      this.depthU = depthU;
      for (const m of [this.mAO, this.mBlur, this.mRays, this.mSoft, this.mSoft2]) m.toneMapped = false;
    }
    this.mOut = pass(`uniform sampler2D tD, tBloom, tAO, tRays, tZ, tSoft, lkNoise; uniform float strength, vig, spd, rush, time, deep; uniform vec2 px, nf, foc; uniform vec3 sunC, ink; varying vec2 vUv;
      float w(vec2 u){ float z = texture2D(tZ, u).r * 2.0 - 1.0; return (nf.y + nf.x - z * (nf.y - nf.x)); } // 1/depth, up to a scale: flat surfaces are straight lines in it
      ${COC}
      void main(){
        vec2 q = vUv - 0.5; float rr = dot(q, q) * 2.0; vec3 c;
        // speed: the edges of the view smear outward, with a little colour split; the middle stays sharp
        if (spd > 0.01) { float k = spd * rr * 0.085; c = vec3(0.0); float tot = 0.0;
          for (int i = 0; i < 5; i++) { float t = float(i) / 4.0, g = 1.0 - t * 0.55; vec2 u = 0.5 + q * (1.0 - k * t); c += vec3(texture2D(tD, u + q * k * 0.06).r, texture2D(tD, u).g, texture2D(tD, u - q * k * 0.06).b) * g; tot += g; } c /= tot;
        } else c = texture2D(tD, vUv).rgb;
        if (deep > 0.5) {
          float bl = 0.0; if (foc.y > 0.01) { bl = coc(2.0 * nf.x * nf.y / w(vUv), foc); c = mix(c, texture2D(tSoft, vUv).rgb, smoothstep(0.04, 0.5, bl)); }
          float ao = mix(texture2D(tAO, vUv).r, 1.0, bl * 0.7); c *= mix(ink * 0.9 + 0.12, vec3(1.0), ao);
          float o = w(vUv), l = (w(vUv + vec2(px.x, 0.0)) + w(vUv - vec2(px.x, 0.0)) + w(vUv + vec2(0.0, px.y)) + w(vUv - vec2(0.0, px.y)) - 4.0 * o) / o, z = 2.0 * nf.x * nf.y / o;
          float e = smoothstep(0.05, 0.22, -l) * (1.0 - smoothstep(18.0, 60.0, z));
          c *= mix(vec3(1.0), ink * 0.55, e * 0.78 * (1.0 - bl));
          c += sunC * texture2D(tRays, vUv).r;
        }
        c += texture2D(tBloom, vUv).rgb * strength;
        // speed lines: thin streaks from the rim toward the middle, only at a real rush
        if (rush > 0.01) { float a = atan(q.y, q.x * 1.3) / 6.2831853; float n = texture2D(lkNoise, vec2(a * 9.0, floor(time * 14.0) * 0.137)).a * texture2D(lkNoise, vec2(a * 23.0, floor(time * 14.0) * 0.311)).a;
          c = mix(c, vec3(1.25), smoothstep(0.36, 0.56, n) * smoothstep(0.30, 0.95, rr + n * 0.25) * rush * 0.55); }
        c *= mix(vec3(1.0), ink * 0.8 + 0.2, vig * 2.2 * smoothstep(0.35, 1.0, rr));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        vec3 g = clamp(gl_FragColor.rgb, 0.0, 1.0); float lu = dot(g, vec3(0.2126, 0.7152, 0.0722));
        g = mix(vec3(lu), g, 1.07);
        g = mix(g, g * g * (3.0 - 2.0 * g), 0.16); // a gentle S-curve
        gl_FragColor.rgb = clamp(g, 0.0, 1.0);
        #include <colorspace_fragment>
      }`, { tD: { value: null }, tBloom: { value: null }, tAO: { value: null }, tRays: { value: null }, tZ: { value: null }, tSoft: { value: null }, foc: this.focU || { value: new THREE.Vector2(5, 0) }, lkNoise: LOOK.lkNoise, strength: { value: 0.55 }, vig: { value: 0.2 }, spd: { value: 0 }, rush: { value: 0 }, time: { value: 0 }, deep: { value: 0 },
      px: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2(0.1, 600) }, sunC: { value: new THREE.Color() }, ink: { value: new THREE.Color() } });
    this._s = new THREE.Vector3(); this._f = new THREE.Vector3();
  }

  // w, h in device pixels
  setSize(w, h) {
    if (!this.enabled) return;
    w = Math.max(4, Math.floor(w)); h = Math.max(4, Math.floor(h));
    this.scene.setSize(w, h);
    if (this.deep) { const a = w >> 1, b = h >> 1; this.ao.setSize(a, b); this.ao2.setSize(a, b); this.rays.setSize(w >> 2, h >> 2); this.soft.setSize(a, b); this.soft2.setSize(a, b); }
    let dw = w, dh = h;
    for (let i = 0; i < LEVELS; i++) { dw = Math.max(2, dw >> 1); dh = Math.max(2, dh >> 1); this.down[i].setSize(dw, dh); if (this.up[i]) this.up[i].setSize(dw, dh); }
  }
  blit(mat, target) { this.quad.material = mat; this.r.setRenderTarget(target); this.r.render(this.quad, this.cam); }

  render(scene, camera) {
    const r = this.r;
    if (!this.enabled) { r.render(scene, camera); return; }
    r.setRenderTarget(this.scene); r.render(scene, camera);
    const shadows = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    const O = this.mOut.uniforms, deep = this.deep && !this.lite;
    O.deep.value = deep ? 1 : 0; O.spd.value = this.speed; O.rush.value = this.rush; O.time.value = LOOK.lkMisc.value.x;
    O.ink.value.copy(LOOK.lkShadow.value); O.sunC.value.copy(LOOK.lkSunC.value);
    if (deep) {
      const U = this.depthU, t = Math.tan(camera.fov * Math.PI / 360) / (camera.zoom || 1); U.tZ.value = O.tZ.value = this.scene.depthTexture;
      U.nf.value.set(camera.near, camera.far); O.nf.value.copy(U.nf.value); U.tanF.value.set(t * camera.aspect, t); U.px.value.set(1 / this.ao.width, 1 / this.ao.height);
      this.blit(this.mAO, this.ao); this.mBlur.uniforms.tD.value = this.ao.texture; this.blit(this.mBlur, this.ao2);
      this.focU.value.set(this.foc, this.dof);
      if (this.dof > 0.01) { this.mSoft.uniforms.tD.value = this.scene.texture; this.blit(this.mSoft, this.soft); this.mSoft2.uniforms.tD.value = this.soft.texture; this.mSoft2.uniforms.asp.value = camera.aspect; this.blit(this.mSoft2, this.soft2); O.tSoft.value = this.soft2.texture; }
      // where the sun is on screen; the shafts fade out as it leaves the view, and there are none at night
      const s = this._s.copy(LOOK.lkSunD.value), front = s.dot(camera.getWorldDirection(this._f)); s.multiplyScalar(100).add(camera.position).project(camera);
      const out = Math.max(Math.abs(s.x), Math.abs(s.y)), k = front > 0.05 ? Math.max(0, 1 - Math.max(0, out - 0.8) / 0.9) * this.shafts : 0;
      this.mRays.uniforms.sun.value.set(s.x * 0.5 + 0.5, s.y * 0.5 + 0.5, k); this.mRays.uniforms.asp.value = camera.aspect;
      if (k > 0.01) this.blit(this.mRays, this.rays); else { r.setRenderTarget(this.rays); r.clear(); }
      O.tAO.value = this.ao2.texture; O.tRays.value = this.rays.texture; const th = Math.max(1, this.scene.height / 900); O.px.value.set(th / this.scene.width, th / this.scene.height);
    }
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
