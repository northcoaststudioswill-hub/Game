// ===== Pass 18 (round 12): cars look painted, not plastic. No new content. =====
// Car bodies were the same flat toon colour as a wall. Now:
//  - body paint reflects a simple sky-over-ground split with a crisp horizon line and a soft highlight stripe,
//    so cars read as glossy metal and their shape shows as they turn
//  - car windows reflect the sky the same way, stronger, instead of being dark painted panels
//  - bumpers and hubs get a cool chrome-ish reflection
// Shader-only: cloned materials per colour, no extra shapes.
const P18 = { paint: 0, glass: 0, chrome: 0 };
const MAT18 = {};
function mat18(color, def) {
  const k = def + ':' + color;
  if (!MAT18[k]) { const m = M(color).clone(); m.defines = Object.assign({}, m.defines || {}, { [def]: '' }); MAT18[k] = m; }
  return MAT18[k];
}
const GLASS18_COLS = [0x223040, 0x222833, 0x2a3444];
const CHROME18_COLS = [0x2a2a30, 0xc8c8cc];
const TOON18_FS_OPAQUE = [
  '#if defined( PAINT18 ) || defined( GLASS18 ) || defined( CHROME18 )',
  '\t{ vec3 v18 = normalize( vViewPosition ); vec3 r18 = inverseTransformDirection( reflect( -v18, normal ), viewMatrix );',
  '\t  float sky18 = smoothstep( -0.03, 0.03, r18.y );',
  '\t  float stripe18 = 1.0 - smoothstep( 0.0, 0.05, abs( r18.y - 0.32 ) );',
  '\t  float fres18 = pow( 1.0 - clamp( dot( v18, normal ), 0.0, 1.0 ), 3.0 );',
  '#ifdef PAINT18',
  '\t  outgoingLight *= 0.9 + 0.16 * sky18;',
  '\t  outgoingLight += vec3( 0.2, 0.22, 0.25 ) * stripe18 * 0.7 + vec3( 0.55, 0.65, 0.8 ) * fres18 * sky18 * 0.18;',
  '#endif',
  '#ifdef GLASS18',
  '\t  outgoingLight = mix( outgoingLight, vec3( 0.42, 0.56, 0.72 ), sky18 * ( 0.35 + 0.35 * fres18 ) );',
  '\t  outgoingLight += vec3( 0.32 ) * stripe18;',
  '#endif',
  '#ifdef CHROME18',
  '\t  outgoingLight = mix( outgoingLight, mix( vec3( 0.28, 0.25, 0.22 ), vec3( 0.75, 0.82, 0.9 ), sky18 ), 0.35 ) + vec3( 0.25 ) * stripe18;',
  '#endif',
  '\t}',
  '#endif',
  '\t#include <opaque_fragment>'].join('\n');
{
  const _patch = patchToon14;
  patchToon14 = function (sh) {
    _patch(sh);
    if (sh.fragmentShader.indexOf('PAINT18') < 0) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', TOON18_FS_OPAQUE);
  };
}
{
  const _bcm = buildCarMesh;
  buildCarMesh = function (otype, color) {
    const g = _bcm(otype, color);
    try {
      const c = color ?? (VEH[otype] && VEH[otype].col), body = g.userData.body || g;
      const swap = o => {
        if (!o.isMesh || Array.isArray(o.material) || !o.material.isMeshToonMaterial || o.userData.isOutline) return;
        const m = o.material;
        if (typeof c === 'number' && m === M(c)) { o.material = mat18(c, 'PAINT18'); P18.paint++; }
        else if (GLASS18_COLS.some(k => m === M(k))) { o.material = mat18(m.color.getHex(), 'GLASS18'); P18.glass++; }
        else if (CHROME18_COLS.some(k => m === M(k))) { o.material = mat18(m.color.getHex(), 'CHROME18'); P18.chrome++; }
      };
      body.traverse(swap);
      if (g.userData.wheels) g.userData.wheels.forEach(w => w.traverse && w.traverse(swap));
    } catch (e) { }
    return g;
  };
}
// a repaint at the wash keeps the glossy paint
{
  const _rp = repaint10;
  repaint10 = function (c, hex) {
    _rp(c, hex);
    try { c.mesh.userData.body.traverse(o => { if (o.isMesh && o.material === M(hex)) o.material = mat18(hex, 'PAINT18'); }); } catch (e) { }
  };
}
window.__oj18 = { P18, MAT18, TOON18_FS_OPAQUE };
