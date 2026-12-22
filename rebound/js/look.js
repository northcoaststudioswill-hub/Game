// THE LOOK: one shared layer of light and air over every material in the game. It edits three's own shader
// chunks once, before anything compiles, so signs, walls, people and props all get the same treatment:
//   - coloured shadows: the sun's shadow is a tint the art picks (violet, teal, plum), never plain black
//   - drifting cloud shadows, so a still street has moving light
//   - a crisper, slightly toon sun terminator on the world's Lambert materials
//   - air: haze takes the colour of the sky BEHIND the thing you look at (warm toward the sun, cool away from
//     it), and lies thicker near the ground
//   - macro colour drift, so a repeated ground texture doesn't read as a tile
//   - puddles: any material with the LK_WET define shines with the sky where the ground is wet
// js/sky.js owns the values (LOOK) and blends them per district and between dusk and night.
import THREE from './three.js';
import { rng } from './util.js';

const C = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k);

// A tiling noise texture: R soft clouds, G the same from another seed, B round billows, A fine grain.
function noiseTexture(S = 256) {
  const data = new Uint8Array(S * S * 4);
  const layer = (seed, base, oct) => {
    const out = new Float32Array(S * S), r = rng(seed); let amp = 1, tot = 0;
    for (let o = 0, n = base; o < oct; o++, n *= 2, amp *= 0.52) {
      const g = Float32Array.from({ length: n * n }, () => r()); tot += amp;
      for (let y = 0; y < S; y++) { const fy = y / S * n, y0 = Math.floor(fy), v = fy - y0, sv = v * v * (3 - 2 * v), a = (y0 % n) * n, b = ((y0 + 1) % n) * n;
        for (let x = 0; x < S; x++) { const fx = x / S * n, x0 = Math.floor(fx), u = fx - x0, su = u * u * (3 - 2 * u), i0 = x0 % n, i1 = (x0 + 1) % n;
          out[y * S + x] += amp * ((g[a + i0] * (1 - su) + g[a + i1] * su) * (1 - sv) + (g[b + i0] * (1 - su) + g[b + i1] * su) * sv); } }
    }
    let lo = 9, hi = -9; for (const v of out) { if (v < lo) lo = v; if (v > hi) hi = v; }
    return out.map((v) => (v - lo) / (hi - lo));
  };
  // billows: distance to the nearest of a jittered grid of points, wrapped
  const N = 9, r = rng(91), pts = Array.from({ length: N * N }, (_, i) => [(i % N + r()) / N, (Math.floor(i / N) + r()) / N]);
  const A = layer(5, 4, 5), B = layer(17, 4, 5), D = layer(29, 32, 3);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, cx = Math.floor(u * N), cy = Math.floor(v * N); let d = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const p = pts[((cy + j + N) % N) * N + (cx + i + N) % N]; let dx = Math.abs(p[0] - u), dy = Math.abs(p[1] - v); if (dx > 0.5) dx = 1 - dx; if (dy > 0.5) dy = 1 - dy; d = Math.min(d, dx * dx + dy * dy); }
    const i = y * S + x, k = i * 4;
    data[k] = A[i] * 255; data[k + 1] = B[i] * 255; data[k + 2] = Math.max(0, 1 - Math.sqrt(d) * N) * 255; data[k + 3] = D[i] * 255;
  }
  const t = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

// the shared uniforms: every material holds these same objects, so changing one value changes the whole city
export const LOOK = {
  lkZen: { value: C(0x27307f) }, lkMid: { value: C(0xb457a8) }, lkHor: { value: C(0xffa066) }, lkHorB: { value: C(0xe0a0d0) }, lkLow: { value: C(0xc46a6a) },
  lkSunC: { value: C(0xffa040) }, lkSunD: { value: new THREE.Vector3(-0.6, 0.36, -0.5).normalize() },
  lkFog: { value: new THREE.Vector4(60, 330, 0.35, 0.94) },  // near, far, ground haze, most it can hide
  lkShadow: { value: C(0x5a3f8a) }, lkBounce: { value: C(0xff9a70, 0.3) },
  lkMisc: { value: new THREE.Vector4(0, 1, 0.34, 0.3) },     // time, wetness, cloud shadow, macro colour drift
  lkNoise: { value: noiseTexture() },
  // THE GILDING (js/gilding.js): up to four districts under gold paint. lkGz: each one's rectangle (x0, x1, z0, z1).
  // lkGw: where its colour is flooding back from (x, z), how far the flood has got, and how much gold is left (0..1)
  lkGon: { value: 0 }, lkGz: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, lkGw: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) },
};
export const attachLook = (sh) => { for (const k in LOOK) sh.uniforms[k] = LOOK[k]; };

// the sky's colour in a direction (no clouds): the dome, the haze and the puddles all read this
export const SKY_GLSL = `
  uniform vec3 lkZen, lkMid, lkHor, lkHorB, lkLow, lkSunC, lkSunD, lkShadow, lkBounce; uniform vec4 lkFog, lkMisc; uniform sampler2D lkNoise;
  vec3 lookSky(vec3 d){
    float y = d.y, s = max(dot(d, lkSunD), 0.0);
    vec3 hz = mix(lkHorB, lkHor, smoothstep(-0.55, 0.85, dot(d.xz, lkSunD.xz) / max(length(d.xz) * length(lkSunD.xz), 1e-3))); // warm round the sun, cooler behind you
    vec3 c = y > 0.0 ? mix(hz, mix(lkMid, lkZen, smoothstep(0.18, 0.75, y)), smoothstep(0.0, 0.30, y)) : mix(hz, lkLow, smoothstep(0.0, -0.25, y));
    float s2 = s * s, s6 = s2 * s2 * s2;
    return c + lkSunC * (s6 * 0.22 + s6 * s6 * s6 * s6 * 0.38);
  }`;

const K = THREE.ShaderChunk;
const must = (chunk, a, b) => { if (!K[chunk].includes(a)) throw new Error('look.js: three\'s ' + chunk + ' changed'); K[chunk] = K[chunk].replace(a, b); };

K.fog_pars_vertex = `#ifdef USE_FOG
  varying vec3 vLkRel;
#endif
#ifdef LK_LEAF
  uniform vec4 lkMisc; varying float vLkTip;
#endif`;
// leaves and grass sway; the higher off its own root (or the ground), the more
must('begin_vertex', 'vec3 transformed = vec3( position );', `vec3 transformed = vec3( position );
#ifdef LK_LEAF
  #ifdef USE_INSTANCING
    float lkP = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.4, lkH = position.y; vLkTip = clamp( position.y * 1.6, 0.0, 1.0 );
  #else
    float lkP = position.x * 0.5 + position.z * 0.4, lkH = clamp( position.y * 0.06, 0.0, 0.5 ); vLkTip = normal.y * 0.5 + 0.5;
  #endif
  transformed.xz += vec2( sin( lkMisc.x * 1.7 + lkP ) + 0.5 * sin( lkMisc.x * 3.1 + lkP * 2.3 ), cos( lkMisc.x * 1.3 + lkP ) ) * lkH * 0.13;
#endif`);
// the vector from the camera to this point, in world axes (viewMatrix is a rotation, so its transpose undoes it)
K.fog_vertex = '#ifdef USE_FOG\n vLkRel = mvPosition.xyz * mat3(viewMatrix);\n#endif';
K.fog_pars_fragment = `#ifdef USE_FOG
  varying vec3 vLkRel; uniform vec3 fogColor;
  #ifdef LK_LEAF
    varying float vLkTip;
  #endif
  ${SKY_GLSL}
  uniform float lkGon; uniform vec4 lkGz[4]; uniform vec4 lkGw[4];
  // gold paint: the picture's light and dark kept, its colours gone. It wears through in patches as it's skated off
  vec3 lkGild(vec3 col){
    vec3 p = cameraPosition + vLkRel;
    for (int i = 0; i < 4; i++) {
      vec4 w = lkGw[i], r = lkGz[i]; if (w.w <= 0.001 || p.x < r.x || p.x > r.y || p.z < r.z || p.z > r.w) continue;
      vec4 n = texture2D(lkNoise, p.xz * 0.027 + p.y * vec2(0.041, 0.023));
      float m = smoothstep(w.z, w.z + 1.4, distance(p.xz, w.xy) + (n.g - 0.5) * 9.0) * (1.0 - smoothstep(w.w * 1.06 - 0.03, w.w * 1.06 + 0.01, n.r));
      // polished gold: brown-red in the shade, true orange-yellow in the light, white-hot on the highlights
      float l = dot(col, vec3(0.32, 0.53, 0.15)); vec3 g = mix(vec3(0.17, 0.045, 0.012), vec3(0.86, 0.33, 0.035), smoothstep(0.0, 0.34, l)); g = mix(g, vec3(1.42, 0.80, 0.13), smoothstep(0.22, 0.72, l)); g = mix(g, vec3(1.9, 1.5, 0.75), smoothstep(0.7, 1.3, l));
      g += vec3(0.22, 0.16, 0.05) * smoothstep(0.62, 0.70, fract(p.x * 0.035 + p.z * 0.05 + p.y * 0.06 - lkMisc.x * 0.09)) * smoothstep(0.86, 0.72, fract(p.x * 0.035 + p.z * 0.05 + p.y * 0.06 - lkMisc.x * 0.09)); // a slow sheen
      return mix(col, g, m) + vec3(1.5, 1.1, 0.45) * m * (1.0 - m) * 2.2;
    }
    return col;
  }
  vec3 lkAir(vec3 col){
    float d = length(vLkRel); vec3 dir = vLkRel / max(d, 1e-3); float wy = cameraPosition.y + vLkRel.y;
    float f = smoothstep(lkFog.x, lkFog.y, d); f = f * (2.0 - f);
    f = max(f, lkFog.z * (1.0 - exp(-max(d - 30.0, 0.0) / 150.0)) * exp(-max(wy, 0.0) / 11.0));
    return mix(col, lookSky(normalize(vec3(dir.x, max(dir.y, 0.0) * 0.8, dir.z))), min(f, lkFog.w));
  }
#endif`;
K.fog_fragment = ''; // done in opaque_fragment, before tone mapping, so it is the same on every quality setting

must('opaque_fragment', 'gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `
#if defined( LK_WET ) && defined( USE_FOG )
{
  vec3 wp = cameraPosition + vLkRel, wn = inverseTransformDirection( normal, viewMatrix );
  float n = texture2D( lkNoise, wp.xz * 0.034 ).r * 0.72 + texture2D( lkNoise, wp.zx * 0.085 ).g * 0.28;
  float th = mix( 0.95, 0.655, lkMisc.y ), flat_ = smoothstep( 0.985, 0.998, wn.y );
  float damp_ = smoothstep( th - 0.16, th, n ) * flat_ * step( 0.01, lkMisc.y ), pud = smoothstep( th, th + 0.035, n ) * flat_ * step( 0.01, lkMisc.y );
  if ( damp_ > 0.001 ) {
    vec3 vd = normalize( -vLkRel );
    vec2 rip = ( texture2D( lkNoise, wp.xz * 0.35 + lkMisc.x * 0.02 ).ra - 0.5 ) * 0.05;
    vec3 R = reflect( -vd, normalize( vec3( rip.x, 1.0, rip.y ) ) );
    float fr = 1.0 - max( vd.y, 0.0 ); fr = mix( 0.20, 0.90, fr * fr * fr );
    vec3 sk = lookSky( R ); // streets are walled in: near the horizon a puddle mirrors dark fronts, not sky
    sk = mix( lkShadow * 0.22, sk, smoothstep( 0.02, 0.24, R.y ) );
    float g = max( dot( R, lkSunD ), 0.0 ); sk += lkSunC * pow( g, 220.0 ) * 2.5;
    sk = mix( vec3( dot( sk, vec3( 0.3, 0.5, 0.2 ) ) ), sk, 0.8 ) * 0.92; // a little greyer and darker than the sky it mirrors, or it reads as paint
    float lip = smoothstep( th, th + 0.012, n ) * ( 1.0 - smoothstep( th + 0.012, th + 0.03, n ) ); fr = max( fr, lip * 0.45 ); sk += lip * lkHor * 0.25; // a bright lip where the water meets the street
    outgoingLight *= 1.0 - 0.34 * damp_;
    outgoingLight = mix( outgoingLight, sk, pud * fr );
  }
}
#endif
#if defined( USE_FOG ) && !defined( LK_KEEP )
  if ( lkGon > 0.5 ) outgoingLight = lkGild( outgoingLight );
#endif
#ifdef USE_FOG
  outgoingLight = lkAir( outgoingLight );
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`);

// the sun's shadow is a colour, and clouds drift across the sunlight
must('lights_fragment_begin', 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;', `
  #ifdef USE_FOG
  {
    float lkS = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
    vec3 lkW = cameraPosition + vLkRel; vec2 lkQ = lkW.xz - lkSunD.xz * ( lkW.y / max( lkSunD.y, 0.2 ) );
    float lkCl = texture2D( lkNoise, lkQ * 0.0045 + vec2( lkMisc.x * 0.0035, lkMisc.x * 0.002 ) ).r;
    lkS *= 1.0 - lkMisc.z * smoothstep( 0.5, 0.72, lkCl );
    directLight.color *= mix( lkShadow, vec3( 1.0 ), lkS );
  }
  #else
    directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
  #endif`);
// a cleaner step from light to shade on the world, halfway to toon
must('lights_lambert_pars_fragment', 'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );', 'float lkD = dot( geometryNormal, directLight.direction ); float dotNL = mix( saturate( lkD ), smoothstep( 0.0, 0.5, lkD ), 0.55 );');
// light thrown back off the ground and the walls across the street: warms what faces sideways and down
must('lights_pars_begin', 'vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );', `vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
  #ifdef USE_FOG
    irradiance += lkBounce * ( 1.0 - hemiDiffuseWeight * hemiDiffuseWeight );
  #endif`);
must('color_fragment', '#if defined( USE_COLOR_ALPHA )', `#ifdef LK_LEAF
  diffuseColor.rgb *= mix( vec3( 0.52, 0.66, 0.78 ), vec3( 1.16, 1.12, 0.86 ), vLkTip ); // cool and dark below, warm on top
#endif
#if defined( USE_COLOR_ALPHA )`);
must('map_fragment', 'diffuseColor *= sampledDiffuseColor;', `diffuseColor *= sampledDiffuseColor;
  #if defined( LAMBERT ) && defined( USE_FOG )
  { vec3 lkM = cameraPosition + vLkRel; vec2 lkA = lkM.xz + lkM.y * vec2( 0.37, 0.61 );
    vec4 lkN = texture2D( lkNoise, lkA * 0.019 ); float lkV = lkN.r - 0.5; // one tap: this runs on every textured pixel
    diffuseColor.rgb *= ( 1.0 + lkV * lkMisc.w * 1.6 ) * mix( vec3( 1.05, 1.0, 0.94 ), vec3( 0.95, 1.0, 1.07 ), lkN.g ); }
  #endif`);

// Low quality: keep the colours (sky haze, tinted shadows, bounce light), drop what costs a texture read per pixel
// (cloud shadows, colour drift, puddles). Called before anything compiles.
export function leanLook() {
  const cut = (chunk, from, to, put = '') => { const s = K[chunk], i = s.indexOf(from), j = s.indexOf(to, i); if (i < 0 || j < 0) throw new Error('look.js: leanLook ' + chunk); K[chunk] = s.slice(0, i) + put + s.slice(j + to.length); };
  cut('lights_fragment_begin', 'vec3 lkW = cameraPosition', 'smoothstep( 0.5, 0.72, lkCl );');
  cut('map_fragment', '#if defined( LAMBERT ) && defined( USE_FOG )', '#endif');
  K.opaque_fragment = K.opaque_fragment.replace('#if defined( LK_WET ) && defined( USE_FOG )', '#if 0');
}

// every material that doesn't set its own onBeforeCompile gets the uniforms here; the few that do (the toon
// rim, outlines, Moxie) call attachLook themselves
THREE.Material.prototype.onBeforeCompile = function lookCompile(sh) { attachLook(sh); };
