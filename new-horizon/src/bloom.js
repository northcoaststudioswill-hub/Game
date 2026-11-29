/*
  New Horizon bloom: a soft glow bleeding from lamps, candles, lightning, the dome and the lit hull.
  three.js r149's core build has no post-processing, so this is a small one of its own:
  scene -> half-float target (r149 tone-maps into targets, linear encoding) -> bright pass at 1/4 size -> two blur passes ->
  composite (screen-blended glow) -> sRGB output.
  NH_BLOOM.render(renderer, scene, camera) replaces renderer.render; NH_BLOOM.enabled = false falls back.
*/
(function (root) {
  var T = root.THREE;
  var B = { enabled: true, strength: 0.9, threshold: 0.62, ready: false };
  var rtScene, rtA, rtB, quadScene, quadCam, quad, matBright, matBlur, matComp, w = 0, h = 0;
  var VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  function init(renderer) {
    var type = renderer.capabilities.isWebGL2 ? T.HalfFloatType : T.UnsignedByteType;
    rtScene = new T.WebGLRenderTarget(4, 4, { type: type, depthBuffer: true, samples: renderer.capabilities.isWebGL2 ? 4 : 0 });
    rtA = new T.WebGLRenderTarget(4, 4, { type: type, depthBuffer: false }); rtB = rtA.clone();
    matBright = new T.ShaderMaterial({ uniforms: { tex: { value: null }, th: { value: B.threshold } }, vertexShader: VS, depthTest: false, depthWrite: false, toneMapped: false,
      fragmentShader: 'uniform sampler2D tex; uniform float th; varying vec2 vUv; void main() { vec3 c = texture2D(tex, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(th, th + 0.6, l), 1.0); }' });
    matBlur = new T.ShaderMaterial({ uniforms: { tex: { value: null }, dir: { value: new T.Vector2(1, 0) } }, vertexShader: VS, depthTest: false, depthWrite: false, toneMapped: false,
      fragmentShader: 'uniform sampler2D tex; uniform vec2 dir; varying vec2 vUv; void main() { vec3 c = texture2D(tex, vUv).rgb * 0.227; c += texture2D(tex, vUv + dir * 1.385).rgb * 0.316; c += texture2D(tex, vUv - dir * 1.385).rgb * 0.316; c += texture2D(tex, vUv + dir * 3.23).rgb * 0.07; c += texture2D(tex, vUv - dir * 3.23).rgb * 0.07; gl_FragColor = vec4(c, 1.0); }' });
    matComp = new T.ShaderMaterial({ uniforms: { tex: { value: null }, glow: { value: null }, k: { value: B.strength } }, vertexShader: VS, depthTest: false, depthWrite: false, toneMapped: false,
      fragmentShader: 'uniform sampler2D tex; uniform sampler2D glow; uniform float k; varying vec2 vUv; void main() { vec3 g = texture2D(glow, vUv).rgb * k; vec3 c = texture2D(tex, vUv).rgb; c = c + g - c * g * 0.5; gl_FragColor = vec4(c, 1.0);\n#include <encodings_fragment>\n}' });
    quad = new T.Mesh(new T.PlaneGeometry(2, 2), matComp); quad.frustumCulled = false; quadScene = new T.Scene(); quadScene.add(quad); quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    B.ready = true;
  }
  function size(renderer) {
    var v = renderer.getDrawingBufferSize(new T.Vector2()); if (v.x === w && v.y === h) return; w = v.x; h = v.y;
    rtScene.setSize(w, h); rtA.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2)); rtB.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2));
  }
  function pass(renderer, mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(quadScene, quadCam); }
  B.render = function (renderer, scene, camera) {
    if (!B.enabled) { renderer.render(scene, camera); return; }
    try { if (!B.ready) init(renderer); size(renderer); } catch (e) { B.enabled = false; renderer.render(scene, camera); return; }
    renderer.setRenderTarget(rtScene); renderer.render(scene, camera);
    matBright.uniforms.tex.value = rtScene.texture; matBright.uniforms.th.value = B.threshold; pass(renderer, matBright, rtA);
    for (var i = 0; i < 2; i++) {
      matBlur.uniforms.tex.value = rtA.texture; matBlur.uniforms.dir.value.set((1 + i) / rtA.width, 0); pass(renderer, matBlur, rtB);
      matBlur.uniforms.tex.value = rtB.texture; matBlur.uniforms.dir.value.set(0, (1 + i) / rtA.height); pass(renderer, matBlur, rtA);
    }
    matComp.uniforms.tex.value = rtScene.texture; matComp.uniforms.glow.value = rtA.texture; matComp.uniforms.k.value = B.strength; pass(renderer, matComp, null);
  };
  root.NH_BLOOM = B;
})(typeof window !== 'undefined' ? window : this);
