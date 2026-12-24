// ---------------------------------------------------------------- toon: the whole game in cel shading
// Every lit surface shades in bands instead of a smooth falloff (a patch to Three's physical lighting, so every
// material in the game turns toon without being swapped, and anything that animates a material keeps working).
// Characters add a rim light; the post pass draws ink outlines from depth. Settings: Graphics → Toon (on by default).
const TOON = { on: (() => { try { return localStorage.getItem('qb-toon') !== '0'; } catch (e) { return true; } })() };
if (TOON.on) {
  const C = THREE.ShaderChunk, find = 'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );';
  const band = `float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	dotNL = .12 * smoothstep( .0, .03, dotNL ) + .48 * smoothstep( .3, .33, dotNL ) + .4 * smoothstep( .66, .7, dotNL ); // three tones, crisp`;
  if (C.lights_physical_pars_fragment.includes(find)) C.lights_physical_pars_fragment = C.lights_physical_pars_fragment.replace(find, band);
}
// a rim of light round a character's edge, the anime "pop" against the world
const RIM = { color: new THREE.Color(1, .93, .85), str: { value: TOON.on ? .8 : 0 } };
function rimLight(m) { if (!TOON.on || !m || m.userData.rim) return m; m.userData.rim = true;
  const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { prev && prev.call(m, sh, r); sh.uniforms.rimStr = RIM.str; sh.uniforms.rimCol = { value: RIM.color };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float dull; varying float vDull;').replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvDull = dull;'); // dull: 1 on cloth that hangs loose (09h's coat fronts); nothing else has it, and then it reads as nought
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float rimStr; uniform vec3 rimCol; varying float vDull;')
      .replace('#include <opaque_fragment>', 'float rimF = pow( 1. - saturate( dot( normalize( normal ), normalize( vViewPosition ) ) ), 3. );\n\toutgoingLight += rimCol * smoothstep( .35, .6, rimF ) * rimStr * ( 1. - vDull );\n\t#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'rim2'; m.needsUpdate = true; return m; }
