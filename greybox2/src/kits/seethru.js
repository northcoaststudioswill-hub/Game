/* SEETHRU: whatever stands between the camera and her gets a soft, dithered window cut through it around her, so walls,
   roofs, trees and pillars never hide her (the trick from cosy third-person games). Done in the shaders of the world's
   solid materials, so it works on merged (batched) and instanced meshes too. Floors at her feet, characters, see-through
   and glowing things are never cut, and anything right against the lens dithers away too.
   Game file: "seeThrough": false turns it off. Kit: seeThrough(on), seeThroughState(). */
GB.module('seethru', { needs: ['render', 'hero'], uses: ['post', 'character'] }, (gb) => {
  const on0 = gb.config.seeThrough !== false;
  const { renderer, scene, camera } = gb.render;
  const U = { uHole: { value: new T.Vector4(0, 0, 0, 0) }, uFoot: { value: -999 } };   // hole x, y (pixels), radius (pixels), depth; her feet
  const done = new WeakSet();
  const FRAG = `uniform vec4 uHole; uniform float uFoot; varying float vStY;
    float stDither(vec2 p) { vec2 q = mod(floor(p), 4.0); int i = int(q.x) + int(q.y) * 4;
      float m[16]; m[0]=0.;m[1]=8.;m[2]=2.;m[3]=10.;m[4]=12.;m[5]=4.;m[6]=14.;m[7]=6.;m[8]=3.;m[9]=11.;m[10]=1.;m[11]=9.;m[12]=15.;m[13]=7.;m[14]=13.;m[15]=5.;
      for (int k = 0; k < 16; k++) if (k == i) return (m[k] + 0.5) / 16.0; return 0.5; }`;
  const CUT = `
    if (uHole.z > 0.0 && vStY > uFoot && gl_FragCoord.z < uHole.w) { float d = length(gl_FragCoord.xy - uHole.xy) / uHole.z; if (smoothstep(0.55, 1.0, d) < stDither(gl_FragCoord.xy)) discard; }
    if (uHole.z > 0.0 && vStY > uFoot) { float vd = 1.0 / gl_FragCoord.w; if (vd < 1.6 && smoothstep(0.7, 1.6, vd) < stDither(gl_FragCoord.xy + 1.0)) discard; }`;
  let count = 0;
  function patchMat(m) {
    if (!m || done.has(m) || m.isShaderMaterial || m.isSpriteMaterial || m.isPointsMaterial || m.isLineBasicMaterial || m.transparent || m.blending === T.AdditiveBlending) return;
    done.add(m); count++;
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); sh.uniforms.uHole = U.uHole; sh.uniforms.uFoot = U.uFoot;
      sh.vertexShader = 'varying float vStY;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 stW = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n stW = instanceMatrix * stW;\n#endif\n vStY = (modelMatrix * stW).y; }');
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', FRAG + '\nvoid main() {' + CUT); };
    const pk = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : null;
    m.customProgramCacheKey = () => (pk ? pk() : '') + (prev ? prev.toString().length : '') + '|seethru';
    m.needsUpdate = true;
  }
  // characters keep whole; everything else solid gets the patch (again every so often, for things placed later)
  function patch() {
    const skip = new Set(); if (gb.character) for (const c of gb.character.ALL) if (c.rig) skip.add(c.rig);
    const walk = (o) => { if (skip.has(o) || (o.userData && o.userData.noCut)) return; if (o.isMesh || o.isInstancedMesh) for (const m of [].concat(o.material)) patchMat(m); for (const ch of o.children) walk(ch); };
    walk(scene);
  }
  const ST = { on: on0, t: 0 };
  const vH = new T.Vector3(), vB = new T.Vector2();
  gb.render.beforeDraw(() => {
    if (!ST.on) { U.uHole.value.z = 0; return; }
    ST.t -= 1 / 60; if (ST.t <= 0) { ST.t = 2; patch(); }
    const h = gb.hero.hero; if (!h) { U.uHole.value.z = 0; return; }
    const P = h.state.pos; U.uFoot.value = P.y + 0.45;
    camera.updateMatrixWorld(); vH.set(P.x, P.y + 1.1, P.z).project(camera);
    if (vH.z > 1 || vH.z < -1) { U.uHole.value.z = 0; return; }
    renderer.getDrawingBufferSize(vB);
    const sz = gb.post && gb.post.size ? gb.post.size() : null, W = sz ? sz[0] : vB.x, H = sz ? sz[1] : vB.y;   // the post kit draws the scene into its own target
    const d = camera.position.distanceTo(P);
    U.uHole.value.set((vH.x * 0.5 + 0.5) * W, (vH.y * 0.5 + 0.5) * H, H * Math.min(0.26, Math.max(0.11, 2.8 / Math.max(d, 1))), vH.z * 0.5 + 0.5 - 0.0004);
  });
  return { U, ST, patch, kit: { seeThrough: (v) => { ST.on = v !== false; ST.t = 0; }, seeThroughState: () => ({ on: ST.on, patched: count, hole: U.uHole.value.toArray().map((v) => +v.toFixed(3)) }) } };
});
