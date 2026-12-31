/* RENDER: after the street is drawn. Light in the air, marched along each lamp's own reach (standard and high); glow; then the print. */
import * as THREE from 'three';
import { NOISE, LIGHT, NL } from './glsl.js';
const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', HF = THREE.HalfFloatType;
const pass = (fs, uniforms, o) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: VS, fragmentShader: 'precision highp float; varying vec2 u;\n' + fs, uniforms, ...o });
export function makePost(U, quad) {
  const v2 = () => ({ value: new THREE.Vector2(1, 1) }), t = () => ({ value: null });
  /* light in the air: where a lamp's reach crosses the line of sight, a few looks, closest together near the lamp. Rain falls through it in curtains */
  const air = pass(`${NOISE} ${LIGHT} uniform sampler2D tDep; uniform mat4 iVP; uniform vec3 eye; uniform float dens, uGrey;
    void main(){ float d = texture2D(tDep, u).r; vec4 q = iVP * vec4(u * 2. - 1., d * 2. - 1., 1.); vec3 P = q.xyz / q.w, v = P - eye; float len = min(length(v), 60.); v = normalize(v); vec2 px = floor(gl_FragCoord.xy); float j = (mod(px.x, 4.) + mod(px.y, 4.) * 4. + .5) / 16.; j = fract(j * 7. + .5 * mod(px.x + px.y, 2.) * .125); vec3 W = vec3(0.), K = vec3(0.);
      for (int i = 0; i < ${NL}; i++) { if (i >= uLN) break; if (uLS[i].z > .5) continue; vec3 o = uLP[i].xyz - eye; float b = dot(o, v), h2 = dot(o, o) - b * b, R = uLP[i].w; if (h2 >= R * R) continue; float half_ = sqrt(R * R - h2), t0 = max(b - half_, .05), t1 = min(b + half_, len); if (t1 <= t0) continue; float h = sqrt(max(h2, .01)), a0 = atan((t0 - b) / h), a1 = atan((t1 - b) / h); float s = 0.;
        for (int k = 0; k < STEPS; k++) { float a = mix(a0, a1, (float(k) + j) / float(STEPS)), t = b + h * tan(a); vec3 p = eye + v * t, L; float r, e = lampK(i, p, L, r); if (e <= 0.) continue; float mist = .55 + .55 * vn3(p * vec3(.7, 1.1, .7) + vec3(uTime * .16, uTime * .05, 0.)), sheet = vn2(vec2(dot(p.xz, vec2(.8, .6)) * 5., p.y * .55 + uTime * 5.5)); mist += uRain * smoothstep(.45, .95, sheet) * 1.1; mist *= mix(1.35, .8, smoothstep(0., 3.5, p.y)); float c = dot(L, v), ph = .55 + 1.5 * pow(max(c, 0.), 6.) + .35 * c * c; s += e * (r * r + .9) * smoothstep(0., .5, r) * shadow1(i, p) * mist * ph; }
        vec3 e = uLC[i].rgb * s / float(STEPS) * (a1 - a0) / h; if (uLC[i].w > .5) K += e; else W += e; }
      float l = lum(W), k = lum(K); W = mix(W, vec3(l), uGrey); gl_FragColor = vec4((W + K) * dens, k / max(l + k, 1e-5)); }`, { ...U, tDep: t(), iVP: { value: new THREE.Matrix4() }, eye: { value: new THREE.Vector3() }, dens: { value: 0.0016 } }, { defines: { STEPS: 6, TAPS: 1 } });
  /* the pattern repeats every four by four, so averaging four by four removes all of it. Nothing is averaged across an edge in depth */
  const calm = pass(`uniform sampler2D t, tDep; uniform vec2 px; uniform vec2 nf; float z(vec2 p){ float d = texture2D(tDep, p).r; return nf.x * nf.y / (nf.y - d * (nf.y - nf.x)); } void main(){ float c = z(u), w = 0.; vec4 s = vec4(0.); for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) { vec2 p = u + (vec2(x, y) - 1.5) * px; float k = 1. / (1. + 6. * abs(z(p) - c) / c); s += texture2D(t, p) * k; w += k; } gl_FragColor = s / w; }`, { t: t(), tDep: t(), px: v2(), nf: v2() });
  /* glow: a quarter size, then a wide soft spread at an eighth, both ways */
  const small = pass(`uniform sampler2D t, tAir; uniform vec2 px; uniform float hasAir; void main(){ vec4 c = vec4(0.); float n = 0.; for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) { vec4 q = texture2D(t, u + (vec2(x, y) * 2. - 1.) * px); float k = 1. / (1. + max(q.r, max(q.g, q.b)) * .12); c += q * k; n += k; } c /= n; if (hasAir > .5) c.rgb += texture2D(tAir, u).rgb; c.rgb = min(c.rgb, vec3(24.)); gl_FragColor = vec4(c.rgb, 1.); }`, { t: t(), tAir: t(), px: v2(), hasAir: { value: 0 } });
  const wide = pass(`uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = vec3(0.); float n = 0.;
#ifdef DISC
    for (int i = 0; i < 24; i++) { float f = (float(i) + .5) / 24., a = float(i) * 2.39996, k = exp(-f * 2.6); c += textureLod(t, u + vec2(cos(a), sin(a)) * f * vec2(d.x, d.x * 1.78) * 14., 0.).rgb * k; n += k; } gl_FragColor = vec4(c / n, 1.); return;
#endif
    for (int i = -WIDE; i <= WIDE; i++) { float f = float(i) / float(WIDE), k = exp(-abs(f) * 3.6) * (1. - f * f); c += texture2D(t, u + d * (float(i) * 1.35 + .5 * sign(float(i)))).rgb * k; n += k; } gl_FragColor = vec4(c / n, 1.); }`, { t: t(), d: v2() }, { defines: { WIDE: 9 } });
  /* the print. The curve is on the brightest channel and the colour follows it, so nothing burns to another hue. "drain" takes colour from the edges in, over
     as long as it is given, and leaves what is kept. Grain sits in the greys, not in the black or the white */
  const film = pass(`${NOISE} varying float vE; uniform sampler2D t, tAir, tA, tB; uniform vec2 res; uniform float drain, fade, exposure, grain, time, hasAir, uGrey, glow, vig, bright;
    float curve(float x){ x *= .98; if (x > .55) x = .55 + .85 * log(1. + (x - .55) / .85); /* white is a long way off, so there is still a face in a bright light */ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
    void main(){ vec4 s = texture2D(t, u); vec3 c = max(s.rgb, 0.); float keep = s.a; if (hasAir > .5) { vec4 a = texture2D(tAir, u); float la = lum(a.rgb), lc = lum(c); keep = mix(keep, a.a, la / max(la + lc, 1e-5)); c += a.rgb; }
      vec2 r = 1.2 / vec2(textureSize(tA, 0)); vec3 g = (texture2D(tA, u + r * vec2(1., .4)).rgb + texture2D(tA, u + r * vec2(-.4, 1.)).rgb + texture2D(tA, u + r * vec2(-1., -.4)).rgb + texture2D(tA, u + r * vec2(.4, -1.)).rgb) * .25, wd = texture2D(tB, u).rgb; c = c * (1. - .10 * glow) + g * .055 * glow + wd * .085 * glow; c *= exposure * vE;
      vec2 q = u - .5; q.x *= res.x / res.y * .62; float ed = length(q) * 1.35; c *= mix(1., 1. - .72 * smoothstep(.32, 1.05, ed), vig);
      float top = max(c.r, max(c.g, c.b)), k = top > 1e-4 ? curve(top) / top : 1.; vec3 col = c * k; float over = smoothstep(2.2, 14., top); col = mix(col, vec3(lum(col) * .25 + .75 * max(col.r, max(col.g, col.b))), over * .85);
      float l = curve(lum(c) * 1.05); vec3 grey = vec3(l);
      float m = smoothstep(0., .16, drain * 1.36 - (1. - ed) + (vn2(u * res / res.y * vec2(5., 5.)) - .5) * .22 * smoothstep(0., .2, drain) - .16 * step(drain, 0.)); m = drain >= .999 ? 1. : m; m *= 1. - uGrey;
      vec3 o = mix(col, grey, m * (1. - clamp(keep, 0., 1.)));
      float y = lum(o); o = mix(o, o * o * (3. - 2. * o), .34); o *= mix(vec3(1.), mix(vec3(.93, .985, 1.09), vec3(1.025, 1., .955), smoothstep(.02, .55, y)), max(uGrey, m)); o = pow(max(o, 0.), vec3(1. / 2.2)); o = o * .985 + .0065; o = clamp((o * bright - .5) * (1. - (bright - 1.) * .16) + .5, 0., 1.);
      float n = h21(floor(gl_FragCoord.xy) + fract(time * 7.13) * 311.) + h21(floor(gl_FragCoord.xy) + fract(time * 3.71) * 173. + 57.) - 1.; float yy = lum(o); o += n * .034 * grain * (.35 + 2.6 * yy * (1. - yy)); o += (h21(gl_FragCoord.xy + 3.) - .5) / 255.; gl_FragColor = vec4(o * (1. - fade), 1.); }`,
    { t: t(), tAir: t(), tA: t(), tB: t(), res: v2(), drain: { value: 1 }, fade: { value: 0 }, exposure: { value: 1 }, grain: { value: 1 }, time: { value: 0 }, hasAir: { value: 0 }, uGrey: U.uGrey, glow: { value: 1 }, vig: { value: 1 }, bright: { value: 1 }, adapt: { value: 0 } });
  /* the eye opens and shuts a little, on the average of the wide glow: a man under a lamp is not burnt out, and an alley is not a hole */
  film.vertexShader = 'varying vec2 u; varying float vE; uniform sampler2D tB; uniform float adapt, exposure; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); float s = 0.; for (int y = 0; y < 4; y++) for (int x = 0; x < 6; x++) { vec3 c = textureLod(tB, vec2((float(x) + 1.) / 7., (float(y) + 1.) / 5.), 0.).rgb; s += log(dot(c, vec3(.2126, .7152, .0722)) * exposure + .004); } s = exp(s / 24.); vE = mix(1., clamp(pow(.085 / s, .46), .45, 1.24), adapt); }';
  const rt = (w, h, o) => new THREE.WebGLRenderTarget(Math.max(2, Math.round(w)), Math.max(2, Math.round(h)), { type: HF, depthBuffer: false, ...o }); let R = null, cfg = null;
  const P = { air, calm, small, wide, film,
    size(w, h, c) { P.drop(); cfg = c; R = { a: rt(w / 4, h / 4), b: rt(w / 8, h / 8), c: rt(w / 8, h / 8) }; if (c.air) { R.air = rt(w / c.air, h / c.air); R.air2 = rt(w / c.air, h / c.air); } film.uniforms.res.value.set(w, h); if (air.defines.STEPS !== (c.steps || 6)) { air.defines.STEPS = c.steps || 6; air.needsUpdate = true; } if (wide.defines.WIDE !== c.wide || !!wide.defines.DISC !== !!c.disc) { wide.defines.WIDE = c.wide; if (c.disc) wide.defines.DISC = 1; else delete wide.defines.DISC; wide.needsUpdate = true; } },
    drop() { if (R) for (const k in R) R[k].dispose(); R = null; }, bytes: () => { let s = 0; if (R) for (const k in R) s += R[k].width * R[k].height * 8; return s; },
    /* returns how many passes it took */
    run(hdr, cam, airOn, density) {
      let n = 0; const F = film.uniforms; F.t.value = hdr.texture; F.hasAir.value = small.uniforms.hasAir.value = airOn && R.air ? 1 : 0;
      if (airOn && R.air) { const a = air.uniforms; a.tDep.value = hdr.depthTexture; a.iVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert(); a.eye.value.copy(cam.position); a.dens.value = density; quad(air, R.air2); const c = calm.uniforms; c.t.value = R.air2.texture; c.tDep.value = hdr.depthTexture; c.px.value.set(1 / R.air.width, 1 / R.air.height); c.nf.value.set(cam.near, cam.far); quad(calm, R.air); n += 2; F.tAir.value = small.uniforms.tAir.value = R.air.texture; }
      small.uniforms.t.value = hdr.texture; small.uniforms.px.value.set(1 / hdr.width, 1 / hdr.height); quad(small, R.a); const w = wide.uniforms; w.t.value = R.a.texture; w.d.value.set(1 / R.b.width, 0); quad(wide, cfg.disc ? R.c : R.b); if (!cfg.disc) { n++; w.t.value = R.b.texture; w.d.value.set(0, 1 / R.b.height); quad(wide, R.c); } F.tA.value = R.a.texture; F.tB.value = R.c.texture; quad(film, null); return n + 3;
    }
  };
  return P;
}
