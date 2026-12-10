/* PSX: the wobble of an old 32-bit console. Every vertex is snapped to a coarse screen grid, so polygons jitter and swim
   a little as things move, and far textures lose perspective a touch. Works with any look; pair it with the post
   kit's "retro" look (low resolution and a 15-bit dither) for the whole effect. Off unless a game asks.
   Game file: "psx": true | { "res": 240, "jitter": 1 } (res = grid rows; smaller is wobblier). Kit: psx(on, res), psxState(). */
GB.module('psx', { needs: ['render'] }, (gb) => {
  const cfg = gb.config.psx;
  const O = Object.assign({ res: 240, jitter: 1 }, typeof cfg === 'object' && cfg ? cfg : {});
  const ST = { on: !!cfg, res: O.res, patched: 0, t: 0 };
  const U = { uPsxSnap: { value: new T.Vector2(0, 0) } };
  const done = new WeakSet();
  const SNAP = `#include <project_vertex>
    if (uPsxSnap.y > 0.0) { gl_Position.xy = floor(gl_Position.xy / gl_Position.w * uPsxSnap + 0.5) / uPsxSnap * gl_Position.w; }`;
  function patchMat(m) {
    if (!m || done.has(m) || m.isShaderMaterial || m.isSpriteMaterial || m.isPointsMaterial || m.isLineBasicMaterial) return;
    done.add(m); ST.patched++;
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); sh.uniforms.uPsxSnap = U.uPsxSnap;
      sh.vertexShader = 'uniform vec2 uPsxSnap;\n' + sh.vertexShader.replace('#include <project_vertex>', SNAP); };
    const pk = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : null;
    m.customProgramCacheKey = () => (pk ? pk() : '') + (prev ? prev.toString().length : '') + '|psx';
    m.needsUpdate = true;
  }
  const walk = (o) => { if (o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) for (const m of [].concat(o.material)) patchMat(m); for (const ch of o.children) walk(ch); };
  const vB = new T.Vector2();
  function update(dt) {
    if (!ST.on) { U.uPsxSnap.value.set(0, 0); return; }
    if ((ST.t -= dt) <= 0) { ST.t = 2; walk(gb.render.scene); }   // things placed later get it too
    gb.render.renderer.getDrawingBufferSize(vB);
    const rows = Math.max(40, ST.res / Math.max(0.25, O.jitter)) / 2;   // clip space spans 2, so half the rows per unit
    U.uPsxSnap.value.set(rows * (vB.x / Math.max(1, vB.y)), rows);
  }
  gb.phase('ui', (dt) => update(dt));
  return { U, ST, kit: {
    psx: (on, res) => { ST.on = on !== false; if (res) ST.res = res; ST.t = 0; update(0); },
    psxState: () => ({ on: ST.on, res: ST.res, patched: ST.patched, snap: U.uPsxSnap.value.toArray().map((v) => +v.toFixed(1)) })
  } };
});
