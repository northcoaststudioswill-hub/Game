// UNQUIET: the look. One post pass over the whole frame.
// Bloom that only lifts coloured light (teal fire, lamp glow, glints) and leaves white porcelain alone,
// a per-place grade (shadows lean toward the district's sky, highlights warm), a soft vignette,
// and a little colour fringing when something big lands.
import * as THREE from './three.module.min.js';

const QUAD_V = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

// bright, coloured parts only: luminance over a soft knee, weighted by how saturated the colour is
const PICK_F = `uniform sampler2D tSrc; uniform float uThr; varying vec2 vUv;
void main(){ vec3 c = texture2D(tSrc, vUv).rgb; float l = dot(c, vec3(.3,.59,.11));
 float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), sat = mx > 0. ? (mx - mn) / mx : 0.;
 float k = smoothstep(uThr, uThr + .25, l) * (.25 + sat * 1.4);
 gl_FragColor = vec4(c * k, 1.); }`;

// nine-tap gaussian, one direction at a time
const BLUR_F = `uniform sampler2D tSrc; uniform vec2 uDir; varying vec2 vUv;
void main(){ vec3 s = texture2D(tSrc, vUv).rgb * .227;
 s += texture2D(tSrc, vUv + uDir * 1.385).rgb * .316; s += texture2D(tSrc, vUv - uDir * 1.385).rgb * .316;
 s += texture2D(tSrc, vUv + uDir * 3.231).rgb * .07; s += texture2D(tSrc, vUv - uDir * 3.231).rgb * .07;
 gl_FragColor = vec4(s, 1.); }`;

const COMP_F = `uniform sampler2D tSrc, tBloom, tBloom2; uniform float uBloom, uVig, uAb, uSat, uCon, uTime;
uniform vec3 uShadow, uHigh; varying vec2 vUv;
void main(){
 vec2 d = vUv - .5; float r = dot(d, d);
 // colour fringing on impact: the channels part a little toward the edges
 vec2 o = d * uAb * (.4 + r * 2.);
 vec3 c = vec3(texture2D(tSrc, vUv + o).r, texture2D(tSrc, vUv).g, texture2D(tSrc, vUv - o).b);
 c += (texture2D(tBloom, vUv).rgb * .65 + texture2D(tBloom2, vUv).rgb * .55) * uBloom;
 // grade: shadows toward the place's own colour, highlights a touch warm
 float l = dot(c, vec3(.3,.59,.11));
 c = mix(c, c * uShadow * 2.2, (1. - smoothstep(.0, .45, l)) * .45);
 c = mix(c, c * uHigh, smoothstep(.45, 1., l) * .5);
 c = mix(vec3(l), c, uSat);
 c = (c - .5) * uCon + .5;
 // vignette: the edges fall away into the dark
 c *= 1. - smoothstep(.18, .75, r * 1.6) * uVig;
 gl_FragColor = vec4(clamp(c, 0., 1.), 1.);
}`;

export function makePost(renderer) {
  const isGL2 = renderer.capabilities.isWebGL2;
  const rt = (w, h, s) => new THREE.WebGLRenderTarget(w, h, { samples: s || 0, depthBuffer: !!s, type: THREE.UnsignedByteType });
  let main = rt(4, 4, isGL2 ? 4 : 0), a = rt(4, 4), b = rt(4, 4), c = rt(4, 4), e = rt(4, 4);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), geo = new THREE.PlaneGeometry(2, 2);
  const mat = (f, u) => new THREE.ShaderMaterial({ vertexShader: QUAD_V, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false });
  const pick = mat(PICK_F, { tSrc: { value: null }, uThr: { value: .55 } });
  const blur = mat(BLUR_F, { tSrc: { value: null }, uDir: { value: new THREE.Vector2() } });
  const U = {
    tSrc: { value: null }, tBloom: { value: null }, tBloom2: { value: null }, uBloom: { value: .9 }, uVig: { value: .55 }, uAb: { value: 0 },
    uSat: { value: 1.06 }, uCon: { value: 1.05 }, uTime: { value: 0 }, uShadow: { value: new THREE.Color(.5, .5, .5) }, uHigh: { value: new THREE.Color(1.04, 1, .95) }
  };
  const comp = mat(COMP_F, U), quad = new THREE.Mesh(geo, comp), sc = new THREE.Scene(); quad.frustumCulled = false; sc.add(quad);
  let W = 4, H = 4;
  const pass = (m, target) => { quad.material = m; renderer.setRenderTarget(target); renderer.render(sc, cam); };
  function blurInto(src, tmp, dst, w, h, k) {
    blur.uniforms.tSrc.value = src.texture; blur.uniforms.uDir.value.set(k / w, 0); pass(blur, tmp);
    blur.uniforms.tSrc.value = tmp.texture; blur.uniforms.uDir.value.set(0, k / h); pass(blur, dst);
  }
  return {
    U,
    resize(w, h) {
      W = Math.max(4, w | 0); H = Math.max(4, h | 0); main.setSize(W, H);
      const hw = Math.max(2, W >> 2), hh = Math.max(2, H >> 2); a.setSize(hw, hh); b.setSize(hw, hh);
      c.setSize(Math.max(2, W >> 3), Math.max(2, H >> 3)); e.setSize(Math.max(2, W >> 3), Math.max(2, H >> 3));
    },
    render(scene, camera) {
      renderer.setRenderTarget(main); renderer.render(scene, camera);
      // bloom at a quarter and an eighth of the size: a tight glow and a wide one
      pick.uniforms.tSrc.value = main.texture; pass(pick, a);
      blurInto(a, b, a, W >> 2, H >> 2, 1.2);
      blur.uniforms.tSrc.value = a.texture; blur.uniforms.uDir.value.set(1 / (W >> 3), 0); pass(blur, e);
      blur.uniforms.tSrc.value = e.texture; blur.uniforms.uDir.value.set(0, 2.2 / (H >> 3)); pass(blur, c);
      blur.uniforms.tSrc.value = c.texture; blur.uniforms.uDir.value.set(2.2 / (W >> 3), 0); pass(blur, e);
      U.tSrc.value = main.texture; U.tBloom.value = a.texture; U.tBloom2.value = e.texture; quad.material = comp;
      renderer.setRenderTarget(null); renderer.render(sc, cam);
    }
  };
}
