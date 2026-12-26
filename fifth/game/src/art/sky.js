// The sky: air that is dark above and bright below, the sun in it, clouds with a lit side and a dark belly. (Vera)
import * as THREE from 'three';
import { U, PARS } from './light.js';
export function createSky(STEPS = 6) {
  const u = { ...U, uZenith: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() }, uPaint: { value: 1 } };
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
    vertexShader: /* glsl */`
varying vec3 d;
void main() {
  d = position;
  vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.);
  gl_Position = p.xyww;
}`,
    fragmentShader: /* glsl */`
varying vec3 d;
${PARS}
uniform vec3 uZenith, uHorizon;
uniform float uPaint;
float star(vec3 n) {
  vec3 q = n * 210.;
  vec3 i = floor(q), f = fract(q) - .5;
  float h = fract(sin(dot(i, vec3(12.98, 78.23, 37.71))) * 43758.5);
  return step(.988, h) * smoothstep(.34, .06, length(f)) * (.4 + .6 * fract(h * 91.7));
}
void main() {
  vec3 n = normalize(d);
  float e = max(n.y, 0.), s = max(dot(n, uSun), 0.), low = 1. - smoothstep(.0, .5, uSun.y);
  vec3 c = mix(uHorizon, uZenith, 1. - pow(1. - e, 2.6));
  c = mix(c, uZenith * .55, smoothstep(.35, 1., e) * .6);
  vec3 hot = uSunC / 5.6;
  c += hot * (pow(s, 7.) * .16 * (1. + low) + pow(s, 60.) * .35);
  if (uDeck.y > .01 && cameraPosition.y > uDeck.x) c = mix(c, mix(vec3(.30, .47, .72), vec3(.030, .10, .30), pow(e, .5)) + hot * (pow(s, 9.) * .18), uDeck.y);      // above the clouds the air is clean
  c = mix(c, mix(RIM * 1.1, vec3(.0006, .0010, .0026), pow(smoothstep(-.01, .24, n.y), .55)), uBlack);
  c += vec3(star(n)) * max(uBlack * 2.6, uNight * .55 * smoothstep(.02, .3, n.y));
  c += hot * smoothstep(.99955, .99985, dot(n, uSun)) * 14. + hot * uBlack * pow(s, 900.) * 1.2;
  if (uStorm.x < 9e5 && n.y < .4) { // rain hangs from the storm in slanting curtains
    float az = atan(n.x, -n.z), cur = smoothstep(.44, .66, texture2D(uNoise, vec2(az * .9 + n.y * .35, .31)).r * .7 + texture2D(uNoise, vec2(az * 4.7 + n.y * 1.6 + uTime * .002, n.y * .5)).g * .3) * smoothstep(.34, .0, n.y);
    c = mix(c, uAirC * .9 + vec3(.010, .014, .016) + vec3(.4, .45, .6) * uStorm.w * .5, cur * .82);
  }
  // clouds live on a sheet at one height, so their shadows lie where they should
  // They have a body: we climb through it in a few steps, the dark flat floor first, the lit heads last
  float dy = uCloudY - cameraPosition.y, ny = abs(n.y) < 1e-4 ? 1e-4 : n.y, t = dy / ny;
  if (uPaint > .5 && uDeck.y < .99 && t > 0. && t < 90000.) {
    vec2 to = normalize(uSun.xz);
    float full = 0., tall = min(760., min(t * .10, abs(ny) * 1900.)) * sign(ny);
    vec3 q = vec3(0.), belly = (mix(uSkyLow, uSkyUp, .55) * .30 + hot * .05), head = hot * 1.15 + uSkyUp * .32;
    if (dy < 0.) belly = hot * .8 + uSkyUp * .3;
    float was = 0., was2 = -1., hh = -1., most = 0.;
    vec2 at = cameraPosition.xz + n.xz * t;
    for (int i = 0; i < ${STEPS}; i++) { // the first place where the ray enters, found between two steps
      float h = float(i) / float(${STEPS});
      vec2 p = cameraPosition.xz + n.xz * (dy + tall * h) / ny;
      float k = cloudAt(p) - h * .92;
      most = max(most, k);
      if (i > 1 && was >= was2 && was >= k) { float e = was2 - 2. * was + k; if (e < -1e-5) most = max(most, was - .125 * (was2 - k) * (was2 - k) / e); }      // the true top lies between the steps
      if (hh < 0. && k > 0.) { float f = i == 0 ? 0. : was / (was - k); hh = max(0., h - (1. - f) / float(${STEPS})); at = cameraPosition.xz + n.xz * (dy + tall * hh) / ny; }
      was2 = was;
      was = k;
    }
    if (hh >= 0.) {
      vec4 fine = texture2D(uNoise, at / 610.);
      float side = clamp(.5 + (cloudAt(at) - cloudAt(at + to * 260.)) * 1.6, 0., 1.);
      full = smoothstep(.0, .22, most + (fine.r - .5) * .10);
      q = mix(belly, head, clamp(hh * 1.15 + side * .75 - .34 + (fine.g - .5) * .35 + (1. - full) * .35, 0., 1.));
      float st = smoothstep(-300., 500., at.y - uStorm.x) * (1. - smoothstep(4200., 6000., at.y - uStorm.x));      // the thunderstorm: slate above, a green bruise at its edge
      if (st > .001) {
        float roll = texture2D(uNoise, at / 2100. + uTime * .002).r, tear = texture2D(uNoise, at / vec2(900., 330.)).g;
        vec3 slate = mix(vec3(.030, .038, .050), vec3(.120, .138, .148), roll * .7 + tear * .4) * (uSkyLow + .35);
        slate = mix(slate, uSkyLow * vec3(.30, .38, .26), smoothstep(700., 0., abs(at.y - uStorm.x)) * .55);
        q = mix(q, slate + vec3(.55, .62, .85) * uStorm.w * smoothstep(.35, .75, roll), st);
      }
    }
    if (full > .004) {
      q += hot * pow(s, 10.) * (1. - full) * 1.3;
      c = mix(c, mix(q, uHorizon, smoothstep(9000., 46000., t) * .8), full * (1. - smoothstep(30000., 80000., t)) * (1. - uDeck.y) * (1. - uBlack));
    }
  }
  if (uDeck.y > .01) {
    if (cameraPosition.y > uDeck.x) { if (n.y < 0.) c = mix(c, deckSea(n), uDeck.y); }
    else { // from below: the ceiling closes, bright where the sun stands behind it
      float t2 = (uDeck.x - cameraPosition.y) / max(n.y, .002), roll = texture2D(uNoise, (cameraPosition.xz + n.xz * t2 + uCloud.xy) / 2600.).r;
      c = mix(c, mix(whiteout() * (.55 + .5 * roll) + hot * pow(s, 9.) * .35, mix(uHorizon, whiteout(), .75) * .85, smoothstep(6000., 40000., t2)), uDeck.y * smoothstep(-.02, .05, n.y));
    }
    c = mix(c, whiteout() * (1. + .15 * pow(s, 4.)), uDeck.z);
  }
  gl_FragColor = vec4(tone(c), 1.);
  #include <colorspace_fragment>
}`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), m);
  mesh.frustumCulled = false;
  mesh.renderOrder = 10;      // last of the solid things: only where nothing else is
  mesh.name = 'sky';
  return { mesh, u };
}
