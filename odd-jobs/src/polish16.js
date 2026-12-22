// ===== Pass 16 (round 10): detail what was still plain. No new content. =====
// Walls were one flat colour, so blocks read as painted boxes. Now:
//  - houses (pitched roofs) get horizontal siding boards with a shadow under each board
//  - flat-roofed blocks get brick courses with staggered joints and a little colour variation per brick
//  - both fade out with distance so far walls don't shimmer
//  - windows get a glass look: sky-tinted at the top, a diagonal shine, and a cross of glazing bars
//    that stays dark when the windows light up at night
// All of it lives in the shaders: no extra shapes, so it costs the phone almost nothing.
const P16 = { walls: 0, wallMats: 0, win: false, winOff: false };
const WALLM16 = {};
function wallMat16(color, def) {
  const k = def + ':' + color;
  if (!WALLM16[k]) { const m = M(color).clone(); m.defines = Object.assign({}, m.defines || {}, { [def]: '' }); WALLM16[k] = m; P16.wallMats++; }
  return WALLM16[k];
}
const TOON16_FS_COLOR = [
  '',
  '#if defined( SIDING16 ) || defined( BRICK16 )',
  '\t{ float far16 = 1.0 - smoothstep( 22.0, 55.0, length( vViewPosition ) );',
  '\t  float u16 = vW14.x + vW14.z, y16 = vW14.y;',
  '#ifdef SIDING16',
  '\t  float b16 = fract( y16 / 0.42 ); float fw16 = fwidth( y16 / 0.42 ) * 1.5 + 0.001;',
  '\t  float lip16 = 1.0 - smoothstep( 0.0, max( fw16, 0.16 ), b16 );',
  '\t  diffuseColor.rgb *= 1.0 - far16 * ( 0.13 * lip16 + 0.04 * ( 1.0 - b16 ) );',
  '#else',
  '\t  float row16 = floor( y16 / 0.44 ); float uu16 = u16 / 0.98 + mod( row16, 2.0 ) * 0.5;',
  '\t  float fy16 = fract( y16 / 0.44 ), fx16 = fract( uu16 );',
  '\t  float wy16 = fwidth( y16 / 0.44 ) * 1.5 + 0.001, wx16 = fwidth( uu16 ) * 1.5 + 0.001;',
  '\t  float mort16 = max( 1.0 - smoothstep( 0.0, max( wy16, 0.06 ), min( fy16, 1.0 - fy16 ) ), 1.0 - smoothstep( 0.0, max( wx16, 0.03 ), min( fx16, 1.0 - fx16 ) ) );',
  '\t  float tint16 = h14( vec2( floor( uu16 ), row16 ) ) - 0.5;',
  '\t  diffuseColor.rgb *= 1.0 + far16 * ( tint16 * 0.09 - mort16 * 0.14 );',
  '#endif',
  '\t}',
  '#endif',
  ''].join('\n');
{
  const _patch14 = patchToon14;
  patchToon14 = function (sh) {
    _patch14(sh);
    if (sh.fragmentShader.indexOf('SIDING16') < 0) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>' + TOON16_FS_COLOR);
  };
}
{
  const _bld = building;
  building = function (x, z, w, d, h, wall, roof, o = {}) {
    const g = _bld(x, z, w, d, h, wall, roof, o);
    P16.calls = (P16.calls || 0) + 1;
    try {
      const wm = g.children[0];
      if (!(wm && wm.isMesh && typeof wall === 'number' && wm.material === M(wall) && Math.abs(wm.scale.y - h) < 0.01)) P16.miss = (P16.miss || 0) + 1;
      if (wm && wm.isMesh && typeof wall === 'number' && wm.material === M(wall) && Math.abs(wm.scale.y - h) < 0.01) {
        wm.material = wallMat16(wall, o.pitched ? 'SIDING16' : 'BRICK16'); P16.walls++;
      }
    } catch (e) { }
    return g;
  };
}
// windows: glass instead of flat paint
const WIN16_VS_HEAD = 'varying vec3 vLP16;\n';
const WIN16_FS = [
  '\t{ vec2 p16 = vLP16.xy;',
  '\t  float bx16 = 1.0 - smoothstep( 0.018, 0.04, abs( p16.x ) ), by16 = 1.0 - smoothstep( 0.022, 0.048, abs( p16.y + 0.04 ) );',
  '\t  float bar16 = max( bx16, by16 ) * step( 0.45, abs( vLP16.z ) );',
  '\t  float sky16 = smoothstep( -0.5, 0.5, p16.y );',
  '\t  float shine16 = ( 1.0 - smoothstep( 0.0, 0.07, abs( fract( ( p16.x + p16.y ) * 1.1 + 0.3 ) - 0.5 ) - 0.05 ) ) * 0.55;',
  '\t  outgoingLight = mix( outgoingLight, outgoingLight + vec3( 0.16, 0.22, 0.3 ), sky16 * 0.7 ) + vec3( shine16 * 0.22 );',
  '\t  outgoingLight = mix( outgoingLight, vec3( 0.12, 0.11, 0.13 ), bar16 * 0.9 ); }',
  '\t#include <opaque_fragment>'].join('\n');
function patchWin16(sh) {
  if (sh.vertexShader.indexOf('vLP16') >= 0) return;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + WIN16_VS_HEAD).replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvLP16 = position;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLP16;').replace('#include <opaque_fragment>', WIN16_FS);
}
for (const m of [WIN_MAT, WIN_DARK12]) { m.onBeforeCompile = patchWin16; m.customProgramCacheKey = () => 'win16'; m.needsUpdate = true; }
P16.win = true;
function winOff16() {
  if (P16.winOff) return; P16.winOff = true;
  for (const m of [WIN_MAT, WIN_DARK12]) { m.onBeforeCompile = function () { }; m.customProgramCacheKey = () => 'win16off'; m.needsUpdate = true; }
}
window.__oj16 = { patchToon: sh => patchToon14(sh), P16, WALLM16, TOON16_FS_COLOR, patchWin16, winOff16 };
window.__oj16lam = { vs: THREE.ShaderLib.lambert.vertexShader, fs: THREE.ShaderLib.lambert.fragmentShader };
