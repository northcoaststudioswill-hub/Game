// ===== Pass 17 (round 11): detail roofs and sidewalks. No new content. =====
// Roofs and pavements were still flat single-colour slabs.
//  - pitched roofs get rows of staggered shingles with a shadow line under each row
//  - flat roofs get a gravel-and-tar look: speckle, a few darker patches and faint seams
//  - sidewalks get square paving slabs with joints and a slight shade change slab to slab
// Shader-only like pass 16, and faded out with distance, so it adds no shapes.
const P17 = { roofs: 0, walk: false };
const MAT17 = {};
function mat17(base, def, key) {
  const k = def + ':' + key;
  if (!MAT17[k]) { const m = base.clone(); m.defines = Object.assign({}, m.defines || {}, { [def]: '' }); MAT17[k] = m; }
  return MAT17[k];
}
const TOON17_FS_COLOR = [
  '',
  '#if defined( SHINGLE17 ) || defined( ROOFFLAT17 ) || defined( PAVE17 )',
  '\t{ float far17 = 1.0 - smoothstep( 24.0, 70.0, length( vViewPosition ) );',
  '#ifdef SHINGLE17',
  '\t  float y17 = vW14.y / 0.34; float row17 = floor( y17 ); float u17 = ( vW14.x + vW14.z ) / 0.62 + mod( row17, 2.0 ) * 0.5;',
  '\t  float fy17 = fract( y17 ), fx17 = fract( u17 );',
  '\t  float ly17 = 1.0 - smoothstep( 0.0, max( fwidth( y17 ) * 1.5, 0.18 ), fy17 );',
  '\t  float lx17 = 1.0 - smoothstep( 0.0, max( fwidth( u17 ) * 1.5, 0.05 ), min( fx17, 1.0 - fx17 ) );',
  '\t  float t17 = h14( vec2( floor( u17 ), row17 ) ) - 0.5;',
  '\t  diffuseColor.rgb *= 1.0 + far17 * ( t17 * 0.12 - ly17 * 0.2 - lx17 * 0.08 + ( fy17 - 0.5 ) * 0.06 );',
  '#endif',
  '#ifdef ROOFFLAT17',
  '\t  vec2 q17 = vW14.xz;',
  '\t  float sp17 = h14( floor( q17 * 9.0 ) ) - 0.5; float pa17 = smoothstep( 0.55, 0.8, n14( q17 * 0.35 + 3.0 ) );',
  '\t  vec2 s17 = fract( q17 / 3.0 ); vec2 ws17 = max( fwidth( q17 / 3.0 ) * 1.5, vec2( 0.012 ) );',
  '\t  float seam17 = max( 1.0 - smoothstep( 0.0, ws17.x, min( s17.x, 1.0 - s17.x ) ), 1.0 - smoothstep( 0.0, ws17.y, min( s17.y, 1.0 - s17.y ) ) );',
  '\t  diffuseColor.rgb *= 1.0 + far17 * ( sp17 * 0.1 - pa17 * 0.12 - seam17 * 0.08 );',
  '#endif',
  '#ifdef PAVE17',
  '\t  vec2 p17 = vW14.xz / 1.5; vec2 f17 = fract( p17 ); vec2 w17 = max( fwidth( p17 ) * 1.5, vec2( 0.025 ) );',
  '\t  float j17 = max( 1.0 - smoothstep( 0.0, w17.x, min( f17.x, 1.0 - f17.x ) ), 1.0 - smoothstep( 0.0, w17.y, min( f17.y, 1.0 - f17.y ) ) );',
  '\t  float c17 = h14( floor( p17 ) + 7.0 ) - 0.5;',
  '\t  diffuseColor.rgb *= 1.0 + far17 * ( c17 * 0.07 - j17 * 0.16 ) + ( n14( vW14.xz * 0.6 ) - 0.5 ) * 0.05;',
  '#endif',
  '\t}',
  '#endif',
  ''].join('\n');
{
  const _patch = patchToon14;
  patchToon14 = function (sh) {
    _patch(sh);
    if (sh.fragmentShader.indexOf('SHINGLE17') < 0) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>' + TOON17_FS_COLOR);
  };
}
{
  const _bld = building;
  building = function (x, z, w, d, h, wall, roof, o = {}) {
    const g = _bld(x, z, w, d, h, wall, roof, o);
    try {
      const r = g.children[1];
      if (r && r.isMesh && typeof roof === 'number' && r.material === M(roof)) { r.material = mat17(M(roof), o.pitched ? 'SHINGLE17' : 'ROOFFLAT17', roof); P17.roofs++; }
    } catch (e) { }
    return g;
  };
}
{
  // the sidewalk slabs are one instanced mesh made by pass 12 with the shared trim material; give that one mesh its own copy
  const _bp12 = buildPolish12;
  buildPolish12 = function () {
    _bp12.apply(this, arguments);
    try {
      world.traverse(o => {
        if (P17.walk || !o.isInstancedMesh || o.material !== TRIM12 || o.count !== P12.walks || o.castShadow) return;
        o.material = mat17(TRIM12, 'PAVE17', 'walk'); P17.walk = true;
      });
    } catch (e) { }
  };
}
window.__oj17 = { P17, MAT17, TOON17_FS_COLOR };
