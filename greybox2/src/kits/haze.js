/* HAZE: low mist that pools in the low ground and thins with height, lit warm where you look toward the sun. Valleys,
   lakes and pits fill with it, hilltops stand clear, and the far side of a basin goes soft. Done inside the materials'
   shaders (the mist is summed along the line from the camera to each pixel, by height), so it costs no extra pass and
   works on phones, with any look, see-through and the post kit. It dims at night with the sun.
   Game file: "haze": true | { "density": 1.5, "height": 4, "base": 0, "color": "#e8d6b4" } (height = metres for the mist
   to thin to a third; base = the height it pools from; terrain lakes and pits sit lower and get thicker mist).
   Kit: haze(values | false), hazeState(). */
GB.module('haze', { needs: ['render'], uses: ['level'] }, (gb) => {
  const cfg = gb.config.haze;
  const O = Object.assign({ density: 1.5, height: 4, base: 0, color: '#e8d6b4' }, typeof cfg === 'object' && cfg ? cfg : {});
  const ST = { on: !!cfg, patched: 0, t: 0, k: 0 };
  const U = { uHzCam: { value: new T.Vector3() }, uHzSun: { value: new T.Vector3(0, 1, 0) }, uHzSunCol: { value: new T.Color(1, 1, 1) },
    uHzCol: { value: new T.Color(O.color) }, uHzK: { value: 0 }, uHzBase: { value: O.base }, uHzFall: { value: 1 / Math.max(0.5, O.height) } };
  const done = new WeakSet();
  const VERT = `#include <project_vertex>
    { vec4 hzW = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
      hzW = instanceMatrix * hzW;
    #endif
      vHzW = (modelMatrix * hzW).xyz; }`;
  const FRAG_HEAD = `uniform vec3 uHzCam, uHzSun, uHzSunCol, uHzCol; uniform float uHzK, uHzBase, uHzFall; varying vec3 vHzW;
    float hzMist(float y) { return exp(-max(y - uHzBase, -2.0) * uHzFall); }`;
  const FRAG = `#include <fog_fragment>
    if (uHzK > 0.001) {
      vec3 hzR = vHzW - uHzCam; float hzD = min(length(hzR), 220.0); vec3 hzRd = hzR / max(length(hzR), 1e-4);
      float hzE = uHzCam.y + hzRd.y * hzD;
      float hzOd = 0.016 * uHzK * hzD * (hzMist(uHzCam.y) + 2.0 * hzMist(mix(uHzCam.y, hzE, 0.5)) + hzMist(hzE)) / 4.0;
      float hzF = (1.0 - exp(-hzOd)) * 0.8;
      float hzSa = max(dot(hzRd, uHzSun), 0.0);
      vec3 hzC = uHzCol * (0.95 + 0.9 * pow(hzSa, 6.0)) * mix(vec3(1.0), uHzSunCol, 0.35 * pow(hzSa, 3.0));
      gl_FragColor.rgb = mix(gl_FragColor.rgb, hzC, hzF);
    }`;
  function patchMat(m) {
    if (!m || done.has(m) || m.isShaderMaterial || m.isSpriteMaterial || m.isPointsMaterial || m.isLineBasicMaterial || m.fog === false) return;
    done.add(m); ST.patched++;
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); for (const k in U) sh.uniforms[k] = U[k];
      sh.vertexShader = 'varying vec3 vHzW;\n' + sh.vertexShader.replace('#include <project_vertex>', VERT);
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', FRAG_HEAD + '\nvoid main() {').replace('#include <fog_fragment>', FRAG); };
    const pk = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : null;
    m.customProgramCacheKey = () => (pk ? pk() : '') + (prev ? prev.toString().length : '') + '|haze';
    m.needsUpdate = true;
  }
  const walk = (o) => { if (o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) for (const m of [].concat(o.material)) patchMat(m); for (const ch of o.children) walk(ch); };
  const { camera, sun } = gb.render;
  gb.phase('ui', (dt) => {
    ST.k += ((ST.on ? O.density : 0) - ST.k) * Math.min(1, dt * 2);   // eases in and out
    if (ST.k < 0.001 && !ST.on) { U.uHzK.value = 0; return; }
    if ((ST.t -= dt) <= 0) { ST.t = 2; walk(gb.render.scene); }
    camera.getWorldPosition(U.uHzCam.value);
    if (sun) { U.uHzSun.value.copy(sun.position).sub(sun.target.position).normalize(); U.uHzSunCol.value.copy(sun.color); }
    const light = sun ? Math.min(1.2, Math.max(0.12, sun.intensity / 1.7)) : 1;
    U.uHzCol.value.set(O.color).multiplyScalar(light);
    U.uHzK.value = ST.k; U.uHzBase.value = O.base; U.uHzFall.value = 1 / Math.max(0.5, O.height);
  });
  return { U, ST, kit: {
    haze: (v) => { if (v === false) { ST.on = false; return; } ST.on = true; if (v && typeof v === 'object') Object.assign(O, v); ST.t = 0; },
    hazeState: () => ({ on: ST.on, k: +ST.k.toFixed(3), patched: ST.patched, density: O.density, height: O.height, base: O.base, color: O.color })
  } };
});
