// The light of the hours (Ada's first version, Vera's later). One set of uniforms for every shader: put `...LIGHT` into your uniforms and LIGHT_GLSL into your fragment shader, then: col = tone(mix(lit(albedo, normal, shade), skyAt(viewDir), fog)).
import * as THREE from 'three';
export const SUN = new THREE.Vector3(-.78, .36, .42).normalize();
const C = (r, g, b) => new THREE.Color(r, g, b);
//        t       sun colour        shade colour      horizon          band above       zenith           fog metres
const K = [[-.02, C(1.5, .80, .42), C(.34, .36, .60), C(1., .62, .40), C(.80, .46, .48), C(.24, .32, .60), 420], [.10, C(2.15, 1.55, .92), C(.34, .43, .66), C(1., .84, .60), C(.72, .72, .70), C(.24, .44, .74), 620], [.40, C(1.72, 1.44, 1.06), C(.36, .50, .74), C(.86, .90, .88), C(.52, .72, .86), C(.16, .42, .78), 900], [.72, C(2.2, 1.48, .74), C(.32, .41, .68), C(1., .72, .38), C(.92, .50, .34), C(.22, .36, .62), 620], [.90, C(1.7, .72, .34), C(.28, .30, .58), C(1., .46, .24), C(.62, .28, .38), C(.13, .17, .40), 480], [1.0, C(.30, .40, .74), C(.13, .17, .34), C(.17, .22, .42), C(.09, .12, .28), C(.03, .05, .14), 900], [1.12, C(.34, .46, .84), C(.13, .18, .36), C(.19, .25, .46), C(.09, .13, .30), C(.03, .05, .14), 900], [1.17, C(1.2, .66, .44), C(.28, .30, .54), C(.92, .54, .40), C(.60, .38, .46), C(.18, .24, .50), 420]];
export const LIGHT = { uSun: { value: SUN }, uKey: { value: C(1, 1, 1) }, uFill: { value: C(1, 1, 1) }, uHor: { value: C(1, 1, 1) }, uMid: { value: C(1, 1, 1) }, uZen: { value: C(1, 1, 1) }, uFog: { value: 400 }, uNight: { value: 0 } };
export const LIGHT_GLSL = `uniform vec3 uSun,uKey,uFill,uHor,uMid,uZen; uniform float uFog,uNight;
vec3 skyAt(vec3 d){ float h=max(d.y,0.); vec3 c=mix(uHor,uMid,smoothstep(0.,.14,h)); c=mix(c,uZen,smoothstep(.10,.60,h)); float s=max(dot(d,uSun),0.); return c+uKey*(pow(s,260.)*1.1+pow(s,9.)*.13); }
vec3 lit(vec3 c,vec3 n,float sh){ return c*(uKey*max(dot(n,uSun),0.)*sh+uFill*(.6+.4*n.y)); }
vec3 tone(vec3 c){ return pow(c/(1.+c*.18),vec3(1./2.2)); }
float fogAt(float d){ return .9*(1.-exp(-pow(d/(uFog*4.2),1.35))); }`;
export const isWorld = q => q;
export function setHour(t, lights) {
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = THREE.MathUtils.smoothstep(t, a[0], b[0]), U = LIGHT; U.uKey.value.lerpColors(a[1], b[1], k); U.uFill.value.lerpColors(a[2], b[2], k); U.uHor.value.lerpColors(a[3], b[3], k); U.uMid.value.lerpColors(a[4], b[4], k); U.uZen.value.lerpColors(a[5], b[5], k); U.uFog.value = a[6] + (b[6] - a[6]) * k; U.uNight.value = THREE.MathUtils.smoothstep(t, .92, 1) * (1 - THREE.MathUtils.smoothstep(t, 1.11, 1.17));
  // rises in the east (+x), over the south (+z), sets in the west; at night the moon takes over, high
  const n = U.uNight.value, u = t > 1.05 ? t - 1.16 : t, A = Math.PI * Math.min(1, Math.max(0, (u + .02) / 1.0)), el = .16 + Math.sin(A) * .62; SUN.set(Math.cos(A) * .95 * (1 - n) + .4 * n, el * (1 - n) + .8 * n, .42 * (1 - n) - .45 * n).normalize();
  if (lights) { lights.sun.position.copy(SUN).multiplyScalar(50); const m = Math.max(.001, U.uKey.value.r, U.uKey.value.g, U.uKey.value.b); lights.sun.color.copy(U.uKey.value).multiplyScalar(1 / m); lights.sun.intensity = m * 1.45; const f = Math.max(U.uFill.value.r, U.uFill.value.g, U.uFill.value.b); lights.sky.color.copy(U.uFill.value).multiplyScalar(1 / f); lights.sky.intensity = f * 3.2; }
}
