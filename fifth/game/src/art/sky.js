// The sky: air that is dark above and bright below, the sun in it, clouds with a lit side and a dark belly. (Vera)
import * as THREE from 'three';
import { U, PARS } from './light.js';
export function createSky() {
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
  // clouds live on a sheet at one height, so their shadows lie where they should
  float dy = uCloudY - cameraPosition.y, t = dy / (abs(n.y) < 1e-4 ? 1e-4 : n.y);
  if (uPaint > .5 && uDeck.y < .99 && t > 0. && t < 90000.) {
    vec2 p = cameraPosition.xz + n.xz * t;
    float k = cloudAt(p);
    if (k > .004) {
      float toSun = cloudAt(p + normalize(uSun.xz) * 420.), thick = k * k;
      vec3 rim = hot * 1.55 + uSkyUp * .25, belly = mix(uSkyLow, uSkyUp, .55) * .42;
      if (dy < 0.) { rim = hot * 1.7; belly = hot * .9 + uSkyUp * .3; }
      vec3 q = mix(rim, belly, clamp(thick * .75 + toSun * .35 - .1, 0., 1.));
      float st = smoothstep(-300., 500., p.y - uStorm.x) * (1. - smoothstep(4200., 6000., p.y - uStorm.x));      // the thunderstorm: slate above, a green bruise at its edge
      if (st > .001) {
        float roll = texture2D(uNoise, p / 2100. + uTime * .002).r, tear = texture2D(uNoise, p / vec2(900., 330.)).g;
        vec3 slate = mix(vec3(.020, .026, .036), vec3(.085, .100, .108), roll * .7 + tear * .4) * (uSkyLow + .35);
        slate = mix(slate, uSkyLow * vec3(.30, .38, .26), smoothstep(700., 0., abs(p.y - uStorm.x)) * .55);
        slate += vec3(.55, .62, .85) * uStorm.w * smoothstep(.35, .75, roll);
        q = mix(q, slate, st);
        k = max(k, st);
      }
      q += hot * pow(s, 10.) * (1. - thick) * 1.3;
      c = mix(c, mix(q, uHorizon, smoothstep(9000., 42000., t) * .8), smoothstep(0., .35, k) * (1. - smoothstep(30000., 80000., t)) * (1. - uDeck.y) * (1. - uBlack));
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
