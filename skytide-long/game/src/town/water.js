// THE WATER OF THE TOWN (Otto). The harbour with the sea come home behind it, the canal that fills when the lock keeper is back and runs over its sill into the harbour, the cistern under the market, and every lit window standing upside down in all three.
// Draws and moves only what is wet. Quay, bed, walls and stairs are Moss's; their shape comes out of plan.js (HARBOUR, CANAL, CISTERN).
// For the others:  G.town.water.height(x, z, y) = where the water stands there now, waves included, or null · .full 0..1 how full the canal is · .fill(0 | 1) at once, for tests
//   G.town.windows = [{ id, house, pos: [x, y, z], n: [x, z] or none for a lamp, w, h, color, lit }] whoever builds windows puts the list there; a new list is taken at once, a changed `lit` slides
//   events: 'town:canal' { pos } the lock opens · 'town:swim' { on, pos } · 'town:wade' { pos } a step in the water · 'town:drip' { pos } a drop falls in the cistern
import * as THREE from 'three';
import { U, COMMON } from '../art/shared.js';

const HOLES = 4, DRIPS = 6, FAR = 128, MAPN = 192, REACH = 18, LAND = 2, RUN = 9, RISE = 8, SILL = .45;   // FAR: where the sea of the sky takes over; REACH: metres from the shore the water can tell; RUN m/s the front runs down the dry bed, RISE s until it stands full behind it
const S01 = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const edge = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], k = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * k, z - a[1] - dz * k); };
// metres to the nearest land: positive in the water, negative on land
function shore(P, x, z) { let d = 1e9, odd = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; d = Math.min(d, edge(x, z, a, b)); if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) odd = !odd; } return odd ? -d : d; }
// one set of waves for the picture and for what floats on them
const ampAt = d => .03 + .07 * S01(3, 60, d), swell = (x, z, t, a) => a * (Math.sin(x * .31 + z * .12 + t * .9) + .7 * Math.sin(z * .43 - x * .17 + t * 1.13) + .5 * Math.sin(z * .71 + x * .55 - t * 1.55));
const SWELL = `float swell(vec2 p, float t, float a) { return a * (sin(p.x * .31 + p.y * .12 + t * .9) + .7 * sin(p.y * .43 - p.x * .17 + t * 1.13) + .5 * sin(p.y * .71 + p.x * .55 - t * 1.55)); }
vec2 swellD(vec2 p, float t, float a) { float A = cos(p.x * .31 + p.y * .12 + t * .9), B = .7 * cos(p.y * .43 - p.x * .17 + t * 1.13), C = .5 * cos(p.y * .71 + p.x * .55 - t * 1.55); return a * vec2(A * .31 - B * .17 + C * .55, A * .12 + B * .43 + C * .71); }`;

export default function water(K, G, P) {
  const H = P.HARBOUR, C = P.CANAL, B = P.CISTERN, bz = P.BOUNDS.z1 + 1.5, bx = P.BOUNDS.x1, cx = (C.line[0][0] + C.line[1][0]) / 2, half = C.width / 2, z0 = C.line[0][1], len = bz - z0, deep = C.full - C.floor;
  const land = [[-190, -190], [190, -190], [190, 200], [bx + 3, 200], [bx + 1, bz], [45, bz], [44, 54.8], [34, 54.8], [33, bz], [-bx - 1, bz], [-bx - 3, 200], [-190, 200]];   // quay, slip of the shipyard, cliffs on both sides
  const box = [B.x0 + 1, B.z0 + 1, B.x1 - 1, B.z1 - 1], gap = [B.x1 - 1.1, B.door[2] - B.door[3] / 2, cx - half, B.door[2] + B.door[3] / 2], holes = [B.well, ...B.grates.map(g => [...g, .8])].slice(0, HOLES), inside = (b, x, z) => x > b[0] && x < b[2] && z > b[1] && z < b[3];
  let live = null, t = 0, pour = -1, night = null;                              // pour: seconds since the lock was opened, -1 dry
  const stand = s => pour < 0 ? 0 : S01(0, RISE, pour - s / RUN) * (deep - (C.full - SILL) * S01(len - 7, len, s)), vault = () => B.water + (C.full - B.water) * S01(0, RISE, pour - (B.door[2] - z0) / RUN) * (pour < 0 ? 0 : 1);   // the cistern is joined to the canal and rises with it
  const W = {
    height(x, z, y = 1e9) {
      if (y < B.ceil && (inside(box, x, z) || inside(gap, x, z))) return vault();
      if (Math.abs(x - cx) < half && z > z0 && z < bz) { const h = stand(z - z0); return h > .05 ? C.floor + h : null; }
      const d = shore(land, x, z); return d > 0 ? H.water + swell(x, z, t, ampAt(d)) : null;
    },
    get full() { return pour < 0 ? 0 : S01(0, RISE, pour - len / RUN); }, fill(k = 1) { pour = k === 0 ? -1 : k === 1 ? 1e4 : 0; return W; }, set night(v) { night = v; },
  };
  // as long as nobody has built windows: two on every storey of every front
  const invent = () => P.HOUSES.flatMap(h => { const l = []; for (let s = 0; s < (h.storeys || 1); s++) for (const q of [-.25, .25]) { const o = P.local(h, q * h.w, 1.7 + s * 2.9, h.d / 2 + .05), p = o.toArray ? o.toArray() : Array.isArray(o) ? o : [o.x, o.y, o.z]; l.push({ id: h.id, pos: p, n: [Math.sin(h.ry), Math.cos(h.ry)], w: .9, h: 1.2, lit: !h.dark }); } return l; });

  function build() {
    const low = G.quality === 'low', group = new THREE.Group(), junk = []; group.name = 'townwater'; const v4 = (n, ...a) => ({ value: Array.from({ length: n }, () => new THREE.Vector4(...a)) });
    const un = { ...U, uT: { value: 0 }, uSea: { value: new THREE.Color() }, uDeep: { value: new THREE.Color() }, uBright: { value: new THREE.Color() }, uNight: { value: 1 }, uMap: { value: null }, uBox: { value: new THREE.Vector4(0, 0, 1, 1) }, uCeil: { value: B.ceil }, uVault: { value: 0 }, uPour: { value: -1 }, uStand: { value: 0 }, uHole: v4(HOLES, 0, 0, 0, 0), uDrip: v4(DRIPS, 0, 0, 99, 0), uHero: { value: new THREE.Vector4(0, -99, 0, 0) } }; holes.forEach((h, i) => un.uHole.value[i].set(h[0], h[1], h[2], 0));
    const mesh = (geo, mat, order = 4, o = new THREE.Mesh(geo, mat)) => { junk.push(geo, mat); o.renderOrder = order; o.frustumCulled = false; group.add(o); return o; }, geom = (p, a, i) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); if (a) g.setAttribute('aW', new THREE.Float32BufferAttribute(a, 3)); g.setIndex(i); return g; };
    // aW: harbour (metres to land, height of its waves, metres from the middle) · canal (metres along, -1..1 across, metres over the sill)
    const wet = (def, vert) => new THREE.ShaderMaterial({ uniforms: un, side: THREE.DoubleSide, transparent: true, fog: false, defines: { [def]: 1, BANK: def === 'CANAL' ? '.55' : '1.0', ...(low ? { SK_LOW: 1 } : {}) },
      vertexShader: `attribute vec3 aW; varying vec3 vW, vA; varying vec2 vN; uniform float uT, uPour, uVault; ${SWELL} void main() { vec4 w = modelMatrix * vec4(position, 1.); vA = aW; vN = vec2(0.); ${vert} vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec3 vW, vA; varying vec2 vN; uniform sampler2D uMap, skSlope; uniform vec4 uBox, uHero, uHole[${HOLES}], uDrip[${DRIPS}]; uniform vec3 uSea, uDeep, uBright; uniform float uT, uStand, uCeil; ${COMMON}
void main() {
  vec3 to = cameraPosition - vW; float dist = length(to), near = 1. - smoothstep(24., 110., dist); vec3 v = to / dist; vec2 p = vW.xz;
#ifdef CANAL
  float full = vN.x, over = vN.y, side = abs(vA.y); if (full < .03 && (over > .01 || abs(vA.y - .35 * sin(vA.x * .31)) > .13 + .08 * sin(vA.x * .8) + .05 * sin(vA.x * 2.1 + 1.))) discard;   // before the lock keeper is back: a thread of water winding down the dry bed
  p = vec2(vA.y * ${half.toFixed(2)}, vA.x - uT * mix(.8, .45, full)); float sd = full < .03 ? .5 : (1. - side) * ${half.toFixed(2)}, head = smoothstep(.02, .08, full) * smoothstep(.75, .05, full), lip = smoothstep(${(len - 5).toFixed(1)}, ${len.toFixed(1)}, vA.x) * step(.03, full);
#endif
#ifdef CISTERN
  float sd = 9.;
#endif
#ifdef HARBOUR
  float sd = texture2D(uMap, (vW.xz - uBox.xy) / uBox.zw).r * ${(REACH + LAND).toFixed(1)} - ${LAND.toFixed(1)};
#endif
  vec2 rip = texture2D(skSlope, p * .061 + uT * vec2(.011, .007)).xy - .5;
#ifdef SK_LOW
  rip *= 1.4;
#else
  rip += (texture2D(skSlope, p.yx * .137 - uT * vec2(.019, .013)).xy - .5) * .7;
#endif
#ifdef CISTERN
  rip *= .30; float rings = 0.; for (int i = 0; i < ${DRIPS}; i++) { vec4 d = uDrip[i]; if (d.z > 5.) continue; vec2 e = vW.xz - d.xy; float l = length(e), f = d.z * 1.7 - l, w = exp(-f * f * 5.) * exp(-d.z * .8) + .5 * exp(-(f - .55) * (f - .55) * 9.) * exp(-d.z * .9); rip += e / max(l, .05) * w * 1.6; rings += w; }
#endif
  { vec2 e = vW.xz - uHero.xz; float l = length(e), w = uHero.w * exp(-l * .6) * step(abs(vW.y - uHero.y), 3.); rip += e / max(l, .1) * sin(l * 5. - uT * 8.) * w * .9; }   // rings round him while he wades or swims
  vec2 sw = vec2(0.);
#ifdef HARBOUR
  sw = vN;
#endif
  vec3 n = normalize(vec3(-sw.x * 1.6 - rip.x * .5, 1., -sw.y * 1.6 - rip.y * .5)); float ndv = clamp(abs(dot(n, v)), 0., 1.), fr = pow(1. - ndv, 3.4); vec3 rf = reflect(-v, n); rf.y = abs(rf.y);
  vec4 cl = texture2D(skNoise, p * .021 + uT * .005); float foam = 0.; vec3 c;
#ifdef SK_LOW
  float net = texture2D(skCau, p * .075 + rip * .12 + uT * .011).r * 2.56;
#else
  float net = min(texture2D(skCau, p * .075 + rip * .10 + uT * .011).r, texture2D(skCau, p.yx * .087 - rip * .08 - uT * .009).r) * 4.;
#endif
#ifdef CISTERN
  // green light through the well and the grates: it lies on the water where it falls, it stands in it mirrored, and between them it is dark
  float pool = 0., eye = 0.; vec3 up = normalize(vec3(rf.x, max(rf.y, .06), rf.z)); vec2 hit = vW.xz + up.xz / up.y * (uCeil - vW.y);
  for (int i = 0; i < ${HOLES}; i++) { vec4 h = uHole[i]; if (h.z <= 0.) continue; float l = distance(vW.xz, h.xy); pool += exp(-l * l / (h.z * h.z * 5.)) * min(1., h.z * .55); eye += smoothstep(h.z * 1.08, h.z * .72, distance(hit, h.xy)); }
  vec3 green = mix(uSea, vec3(.30, 1., .66), .6); c = mix(vec3(.010, .055, .085), uDeep * .30, .4) + green * (.04 + .08 * cl.r) + green * pool * (.34 + .22 * net * net);
  c = mix(c, vec3(.62, 1.25, .86) + uBright * .25, clamp(eye, 0., 1.) * (.30 + .62 * fr)); c += green * net * net * .045 + vec3(.6, 1., .8) * rings * .20;
#else
  float tilt = dot(n.xz, normalize(skSun.xz)) * .5 + .5, thin = clamp(.18 + (cl.r - .5) * 1.1 + (tilt - .5) * 1.1, 0., 1.), shoal = exp(-max(sd, 0.) * .30);
  c = mix(uDeep, uSea, thin * .9 + shoal * .40) * 1.08; c = mix(c, uDeep * .8, smoothstep(6., 17., sd) * smoothstep(.35, .7, cl.r * .5 + texture2D(skNoise, p * .0055).r * .5) * .45);
  vec3 mir = skHaze(normalize(vec3(rf.x, rf.y * .6, rf.z))); c = mix(c, mix(mir, mir * uSea * 2.2, .42), clamp(.03 + fr * .44, 0., .46)); c += uBright * net * net * (.05 + .12 * shoal) * (.3 + .7 * near);
  // the low sun: a road of broken gold to the quay, never one white patch
  float sp = max(dot(rf, normalize(skSun)), 0.), gr = smoothstep(.50, .78, texture2D(skNoise, p * .035 + rip * .05 + uT * vec2(.002, .0014)).a); c += skSunCol * (pow(sp, 26.) * (.10 + gr * .75) + pow(sp, 160.) * (.2 + min(net * net, 2.) * .4));
  float ln = abs(texture2D(skNoise, vec2(p.x * .031 + p.y * .012, p.y * .045 - p.x * .01) + rip * .05 + uT * vec2(.004, .006)).r - .5) * 2., line = smoothstep(.050, .012, ln) * (.16 + .34 * thin) * near * smoothstep(.40, .62, cl.r);
  float g = texture2D(skNoise, p * .13 + rip * .06 + uT * .01).r, breathe = sin(uT * 1.1 + cl.r * 9.) * .5 + .5;
  foam = smoothstep(.60, .74, g * .55 + smoothstep(BANK + .5 * breathe, .0, sd) * .55) * .9 + smoothstep(.10, .02, abs(sd - 1.7 - 1.0 * breathe - g)) * smoothstep(.45, .6, cl.r) * .45; foam = max(foam, line);
#ifdef HARBOUR
  { vec2 e = vW.xz - vec2(${cx.toFixed(2)}, ${(bz + .9).toFixed(2)}); float l = length(vec2(max(abs(e.x) - 2.6, 0.), e.y)), q = texture2D(skNoise, vec2(p.x * .16, p.y * .09 - uT * .10)).r; foam = max(foam, uStand * smoothstep(.36, .62, q * .55 + smoothstep(3.4, .2, l) * .55)); }   // where the canal falls in
#endif
#ifdef CANAL
  foam = max(foam * smoothstep(.02, .2, full), head * smoothstep(.40, .66, g * .8 + head * .22)); float str = texture2D(skNoise, vec2(vA.y * 1.3, vA.x * .05 - uT * .16)).r; foam = max(foam, lip * smoothstep(.60, .42, str) * (.35 + .65 * smoothstep(0., .4, over))); c = mix(c, uSea * 1.15 + uBright * .1, .25 + .35 * lip);
#endif
#endif
  c = mix(c, mix(uSea, vec3(1.02, 1., .98), .82) * (.55 + .5 * clamp(skSunCol, 0., 1.)), clamp(foam, 0., 1.) * .9);
  float a = 1.;
#ifdef HARBOUR
  a = clamp(.80 + fr * .18 + foam, 0., 1.) * smoothstep(${FAR.toFixed(1)}, ${(FAR - 52).toFixed(1)}, vA.z); c = mix(c, skHaze(-v), skFogAmt(vW));
#endif
#ifdef CANAL
  a = clamp(mix(.55, .88, smoothstep(.1, 1., full)) + fr * .2 + foam, 0., 1.); c = mix(c, skHaze(-v), skFogAmt(vW));
#endif
  gl_FragColor = vec4(c, a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });

    { // THE HARBOUR: rings of points round the middle of the quay; what lies well inside the land is left out
      const m = REACH + 4, x0 = -bx - 8, w = 2 * -x0, y0 = 50, d = 150, px = new Uint8Array(MAPN * MAPN * 4); for (let j = 0, o = 0; j < MAPN; j++) for (let i = 0; i < MAPN; i++, o += 4) { px[o] = px[o + 1] = px[o + 2] = Math.round(255 * Math.min(1, Math.max(0, (shore(land, x0 + (i + .5) / MAPN * w, y0 + (j + .5) / MAPN * d) + LAND) / (REACH + LAND)))); px[o + 3] = 255; }
      const map = new THREE.DataTexture(px, MAPN, MAPN); map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true; junk.push(map); un.uMap.value = map; un.uBox.value.set(x0, y0, w, d);
      const NA = low ? 64 : 96, NR = low ? 30 : 44, P = [], A = [], I = [], hold = []; for (let i = 0; i <= NR; i++) { const r = FAR * Math.pow(i / NR, 1.35); for (let j = 0; j < NA; j++) { const a = j / NA * Math.PI * 2, x = Math.cos(a) * r, z = bz + Math.sin(a) * r, s = shore(land, x, z); P.push(x, H.water, z); A.push(s, ampAt(Math.max(0, s)), r); hold.push(s < -9); } }
      for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const n = (j + 1) % NA, k = i * NA, q = [k + j, k + n, k + NA + n, k + NA + j]; if (!q.every(x => hold[x])) I.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
      mesh(geom(P, A, I), wet('HARBOUR', 'w.y += swell(w.xz, uT, aW.y); vN = swellD(w.xz, uT, aW.y);')).name = 'harbour';
    }
    { // THE CANAL: a ribbon a hand's breadth into both walls, and the skin of water that falls over the sill
      const P = [], A = [], I = [], X = 4, n = Math.round(len / 2), rows = []; for (let i = 0; i <= n; i++) rows.push([len * i / n, 0]); for (const o of [.25, .5, .75, 1, 1.2]) rows.push([len, o]);
      rows.forEach(([s, o], i) => { for (let k = 0; k <= X; k++) { const q = k / X * 2 - 1; P.push(cx + q * (half + .12), C.floor, z0 + s + o); A.push(s + o, q, o); if (i && k) { const e = i * (X + 1) + k; I.push(e - X - 2, e - X - 1, e, e - X - 2, e, e - 1); } } });
      mesh(geom(P, A, I), wet('CANAL', `float s = min(aW.x, ${len.toFixed(2)}), k = uPour < 0. ? 0. : clamp((uPour - s / ${RUN.toFixed(1)}) / ${RISE.toFixed(1)}, 0., 1.); k = k * k * (3. - 2. * k); vN = vec2(k, aW.z); w.y += mix(.05, ${deep.toFixed(2)} - ${(C.full - SILL).toFixed(2)} * smoothstep(${(len - 7).toFixed(2)}, ${len.toFixed(2)}, s), k) + sin(s * 1.7 - uT * 4.) * .10 * smoothstep(0., .1, k) * smoothstep(.7, .2, k) - aW.z * aW.z * .55;`)).name = 'canal';
    }
    // THE CISTERN hangs in one group that is only drawn when the lens is down there
    const cave = new THREE.Group(), falls = [], into = o => (cave.add(o), o); group.add(cave); const add = { uniforms: un, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }, [x0, y0, x1, y1] = box;
    { const P = [], I = []; for (const [a, b, c, d] of [box, gap]) { const o = P.length / 3; P.push(a - .1, 0, b - .1, c + .1, 0, b - .1, c + .1, 0, d + .1, a - .1, 0, d + .1); I.push(o, o + 2, o + 1, o, o + 3, o + 2); } into(mesh(geom(P, new Float32Array(24), I), wet('CISTERN', 'w.y = uVault;'))).name = 'cistern';
      // the net of light the water throws up on walls and vault: a skin a hand's breadth before them
      const sP = [], sI = [], quad = (...q) => { const o = sP.length / 3; q.forEach(v => sP.push(...v)); sI.push(o, o + 1, o + 2, o, o + 2, o + 3); }, e = .1, a = B.floor, b = B.ceil - e; for (const x of [x0 + e, x1 - e]) quad([x, a, y0], [x, a, y1], [x, b, y1], [x, b, y0]); for (const z of [y0 + e, y1 - e]) quad([x0, a, z], [x1, a, z], [x1, b, z], [x0, b, z]); quad([x0, b, y0], [x1, b, y0], [x1, b, y1], [x0, b, y1]);
      into(mesh(geom(sP, null, sI), new THREE.ShaderMaterial({ ...add, vertexShader: 'varying vec3 w; void main() { w = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 w; uniform sampler2D skCau; uniform float uT, uVault, uCeil; uniform vec4 uHole[${HOLES}]; void main() { if (w.y < uVault) discard; vec2 p = vec2(w.x + w.z, w.y * .8 + (w.x - w.z) * .25); float a = min(texture2D(skCau, p * .07 + uT * vec2(.010, .016)).r, texture2D(skCau, p * .061 - uT * vec2(.012, -.007) + .37).r) * 4.2, h = 0., over = 0.; for (int i = 0; i < ${HOLES}; i++) if (uHole[i].z > 0.) { float l = distance(w.xz, uHole[i].xy); h += exp(-l * .16) * min(1., uHole[i].z * .6); if (w.y > uCeil - .3) over = max(over, step(l, uHole[i].z)); } a = a * a * (.10 + .9 * h) * mix(1., .4, smoothstep(uVault, uCeil, w.y)) * (1. - over); gl_FragColor = vec4(vec3(.20, .95, .62) * a * .30, 1.); }` }), 5));
      const cP = [], cA = [], cI = [], N = 14; for (const [x, z, r] of holes) { const o = cP.length / 3; for (let i = 0; i <= N; i++) { const q = i / N * Math.PI * 2, c = Math.cos(q), s = Math.sin(q); cP.push(x + c * r * .96, B.top - .1, z + s * r * .96, x + c * r * 1.3, B.floor, z + s * r * 1.3); cA.push(c, 1, s, c, 0, s); if (i) cI.push(o + i * 2 - 2, o + i * 2 - 1, o + i * 2 + 1, o + i * 2 - 2, o + i * 2 + 1, o + i * 2); } }
      into(mesh(geom(cP, cA, cI), new THREE.ShaderMaterial({ ...add, vertexShader: 'attribute vec3 aW; varying vec3 a, w; void main() { a = aW; w = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 a, w; uniform float uT; uniform sampler2D skNoise; void main() { vec3 v = normalize(cameraPosition - w); float r = abs(dot(normalize(vec3(a.x, 0., a.z)), normalize(vec3(v.x, 0., v.z) + 1e-4))), m = texture2D(skNoise, vec2(atan(a.z, a.x) * .4 + uT * .008, .3)).r; gl_FragColor = vec4(vec3(.42, 1., .70) * r * r * (.2 + .8 * a.y) * (.35 + m) * .24 * smoothstep(1., 5., distance(cameraPosition, w)), 1.); }' }), 6)); }
    { const s = holes.map(([x, z, r]) => [x + r * .8, z + r * .3]); let q = 7; while (s.length < DRIPS) { q = (q * 73 + 19) % 997; s.push([x0 + 1 + (x1 - x0 - 2) * q / 997, y0 + 1 + (y1 - y0 - 2) * (q * 31 % 997) / 997]); } s.forEach(([x, z], i) => falls.push({ x, z, wait: 1 + i * 1.3, v: 0, y: B.ceil, every: 3.2 + i * 1.7 })); }
    const dg = new THREE.OctahedronGeometry(.06).scale(1, 2.4, 1), dm = new THREE.MeshBasicMaterial({ color: '#c8ffe4', fog: false }), drops = into(mesh(dg, dm, 6, new THREE.InstancedMesh(dg, dm, DRIPS))), m4 = new THREE.Matrix4();

    // THE SPRING IN THE WELL, one draw call: a low round mound of living water that swells, breaks and runs outward in the ring, a few thin streaks and drops above it. It shows that something comes up there; what throws him is the vent below (world/props.js), whose tube ends under the vault now
    { const [wx, wz, wr] = B.well, RR = wr - .04, A = [], I = [], P = [], NR = low ? 9 : 13, NA = low ? 24 : 36; let q = 11; const rnd = () => (q = (q * 73 + 41) % 1009) / 1009;
      for (let i = 0; i <= NR; i++) for (let j = 0; j < NA; j++) { const a = j / NA * Math.PI * 2, d = RR * Math.pow(i / NR, .85); P.push(Math.cos(a) * d, 0, Math.sin(a) * d); A.push(0, 0, 0, 0); if (i < NR) { const n = (j + 1) % NA, k = i * NA; I.push(k + j, k + NA + n, k + NA + j, k + j, k + n, k + NA + n); } }
      for (const [kind, n] of [[1, 11], [2, 26]]) for (let i = 0; i < n; i++) { const o = P.length / 3, a = rnd() * 6.283, d = Math.sqrt(rnd()) * (kind < 2 ? .52 : .30) * RR, s = rnd() + i; for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(Math.cos(a) * d, 0, Math.sin(a) * d); A.push(kind, u, v, s); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.4, 0), 3.6);
      const m = mesh(g, new THREE.ShaderMaterial({ uniforms: un, transparent: true, depthWrite: false, fog: false,
        vertexShader: `attribute vec4 aS; varying vec4 vS; varying vec3 vW, vN; varying vec2 vP; varying float vH, vA; uniform float uT;
float h1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
float mound(vec2 p) { float d = length(p) / ${RR.toFixed(2)}, y = .60 * pow(max(0., 1. - d * d * d), .85); for (int i = 0; i < 5; i++) { float f = float(i), T = uT * (.62 + f * .11) + f * .37, n = floor(T), k = fract(T), a = h1(n + f * 17.) * 6.283; vec2 e = p - vec2(cos(a), sin(a)) * ${(RR * .44).toFixed(2)} * (.1 + 1.0 * h1(n * 1.7 + f)); y += .21 * sin(3.1416 * sqrt(k)) * exp(-dot(e, e) * 1.7); } return y + .045 * sin(d * 13. - uT * 6.5) * smoothstep(.15, .6, d); }
void main() { vS = aS; vec2 p = position.xz; vP = p; vN = vec3(0., 1., 0.); vA = 1.; vec3 w = (modelMatrix * vec4(0., 0., 0., 1.)).xyz;
  if (aS.x < .5) { float y = mound(p), e = .12; vH = y; vN = normalize(vec3(y - mound(p + vec2(e, 0.)), e, y - mound(p + vec2(0., e)))); w += vec3(p.x, y, p.y); }
  else { float r = h1(aS.w), k = fract(uT * (aS.x < 1.5 ? .85 + .5 * r : .62 + .4 * r) + r * 7.); vec3 c; float half_, len; vec2 dir = normalize(p + 1e-3);
    if (aS.x < 1.5) { c = vec3(p.x, .75 + 2.5 * (1. - (1. - k) * (1. - k)), p.y) + vec3(dir.x, 0., dir.y) * k * .25; half_ = .05 + .05 * r; len = (.75 + .8 * r) * (1. - .55 * k); vA = smoothstep(0., .12, k) * (1. - k) * (1. - k); }
    else { float t = k * 1.15; c = vec3(p.x, .55, p.y) + vec3(dir.x * (.5 + 1.3 * r) * t, (4.2 + 3.6 * h1(aS.w + 3.)) * t - 6.6 * t * t, dir.y * (.5 + 1.3 * r) * t); half_ = .035 + .05 * h1(aS.w + 9.); len = half_ * 2.; vA = smoothstep(0., .06, k) * smoothstep(1., .72, k) * smoothstep(${(RR + .1).toFixed(2)}, ${(RR - .25).toFixed(2)}, length(c.xz)); }
    w += c; vec3 f = normalize(cameraPosition - w), rt = normalize(vec3(f.z, 0., -f.x)), up = aS.x < 1.5 ? vec3(0., 1., 0.) : cross(f, rt); w += rt * aS.y * half_ + up * (aS.z - .5) * len; vH = 1.; }
  vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
        fragmentShader: `varying vec4 vS; varying vec3 vW, vN; varying vec2 vP; varying float vH, vA; uniform float uT; uniform vec3 uSea, uDeep, uBright; ${COMMON}
void main() { vec3 white = mix(uSea, vec3(1.02, 1., .98), .84) * (.58 + .5 * clamp(skSunCol, 0., 1.)), c; float a;
  if (vS.x > .5) { a = vA * (vS.x < 1.5 ? smoothstep(1., .1, abs(vS.y)) * smoothstep(0., .35, vS.z) * smoothstep(1., .55, vS.z) * .62 : smoothstep(1., .55, length(vec2(vS.y, vS.z * 2. - 1.))) * .9); if (a < .03) discard; c = white; }
  else { vec3 v = normalize(cameraPosition - vW), n = normalize(vN); float d = length(vP), fr = pow(1. - clamp(abs(dot(n, v)), 0., 1.), 3.), k0 = fract(uT * .7), k1 = fract(uT * .7 + .5); vec2 o = vP / max(d, .25);   // it runs outward: two nets that take turns, so that nothing ever jumps
    float g = mix(texture2D(skNoise, vP * .19 - o * k0 * .16).r, texture2D(skNoise, vP * .19 + .37 - o * k1 * .16).r, abs(k0 * 2. - 1.)), crest = smoothstep(.72, 1.05, vH), rim = smoothstep(${(RR - .55).toFixed(2)}, ${RR.toFixed(2)}, d);
    vec3 rf = reflect(-v, n); rf.y = abs(rf.y); c = mix(mix(uSea, uDeep, .38), uSea * 1.18 + uBright * .16, clamp(-.05 + vH * .62 + n.x * skSun.x * .7 + n.z * skSun.z * .7, 0., 1.)); c = mix(c, skHaze(rf), .10 + .42 * fr); c += skSunCol * pow(max(dot(rf, normalize(skSun)), 0.), 40.) * .5;
    float net = texture2D(skCau, vP * .13 - o * k0 * .10).r * abs(k0 * 2. - 1.) + texture2D(skCau, vP * .13 + .4 - o * k1 * .10).r * (1. - abs(k0 * 2. - 1.)), foam = smoothstep(.56, .68, g + crest * .07 + rim * .15) * (.5 + .3 * crest + .4 * rim) + smoothstep(.34, .62, net * 1.5) * .38; c = mix(c, white, clamp(foam, 0., .9)); a = .93; }
  c = mix(c, skHaze(normalize(vW - cameraPosition)), skFogAmt(vW)); gl_FragColor = vec4(c, a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }), 7); m.position.set(wx, B.top + .52, wz); m.frustumCulled = true; m.name = 'spring'; }
    let tube; const vent = () => { tube = null; for (const e of G.entities) if (e.object && Math.hypot(e.object.position.x - B.well[0], e.object.position.z - B.well[1]) < .5) e.object.traverse(o => { if (o.material?.uniforms?.k && o.material.uniforms.t) { tube = o; o.geometry.scale(1, (B.ceil + .7 - e.object.position.y) / (o.geometry.parameters?.height || 11), 1); } }); };

    // EVERY LIT WINDOW IN THE WATER, one draw call: where the look from the lens to the mirrored window goes through the surface, a stripe is laid on it. What stands before it hides it, as with any real thing
    let glow = null, lamp = [], list = null, dim = 0, was = [0, 0, new THREE.Color()], put = [-1, -1]; const GREEN = new THREE.Color('#2f9a86'); const planes = [[H.water, -200, bz - 6, 200, 300, 0], [C.full, cx - half, z0, cx + half, bz - 4, 1]], drop = () => { if (glow) { glow.removeFromParent(); glow.geometry.dispose(); glow.material.dispose(); glow = null; } };
    const place = l => { drop(); lamp = []; if (!l.length) return; list = l; const at = q => q.pos.toArray ? q.pos.toArray() : q.pos, pos = [], nor = [], col = [], pl = [], bb = [], c = new THREE.Color(), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const q of l) at(q).forEach((v, i) => { lo[i] = Math.min(lo[i], v); hi[i] = Math.max(hi[i], v); });
      const seen = new Set(), push = (q, p, n, w, h, b) => { pos.push(...p, w); nor.push(n[0], n[1], h, b[5]); c.set(q.color || '#ffc46a'); col.push(c.r, c.g, c.b); pl.push(b[0]); bb.push(b[1], b[2], b[3], b[4]); lamp.push({ q, k: q.lit === false ? 0 : 1 }); };
      for (const q of l) { const p = at(q), n = q.n || [0, 0], w = q.w || .9, h = q.h || 1.2; push(q, p, n, w, h, planes[0]); if (p[1] > C.full + .4 && Math.abs(p[0] - cx) < 24) push(q, p, n, w, h, planes[1]);
        // THE ECHO: the whole town, drawn together, stands in the black water under it, though no window looks down there. One light for every house; whoever comes home, one more
        const home = q.house ?? q.id; if (!q.n || seen.has(home)) continue; seen.add(home); const all = l.filter(e => (e.house ?? e.id) === home), any = { color: '#ffc46a', get lit() { return all.some(e => e.lit !== false); } };
        const f = (i, a, b) => a + (p[i] - lo[i]) / (hi[i] - lo[i] || 1) * (b - a); push(any, [f(0, x0 + 1, x1 - 1), B.ceil + 1 + f(1, 0, 7), f(2, y0 + 1, y1 - 1)], [0, 0], .26, .42, [-9, ...box, 2]); }
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const [k, a, n] of [['iP', pos, 4], ['iN', nor, 4], ['iC', col, 3], ['iY', pl, 1], ['iB', bb, 4], ['iL', lamp.map(q => q.k), 1]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a), n)); g.instanceCount = lamp.length;
      glow = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...add,
        vertexShader: `attribute vec4 iP, iN, iB; attribute vec3 iC; attribute float iY, iL; varying vec3 vC, vW; varying vec2 vU; varying vec4 vB; varying float vK; uniform float uNight, uStand, uVault;
void main() { vU = position.xy; vB = iB; vK = iN.w; vec3 c = cameraPosition; bool cave = iN.w > 1.5; float Y = cave ? uVault : iY, far = distance(c.xz, iP.xz), eye = c.y - Y, up = iP.y - Y;
  float reach = (1.1 + 2.6 * clamp(far / 60., 0., 1.)) * (vK < .5 ? 1. + 1.2 * uNight * uNight : 1.), y = max(up + (.5 - position.y) * iN.z * reach * (1. + up * .12), .05), k = clamp(eye / (eye + y), 0., 1.);   // the rougher and the further, the longer the stripe
  vec3 h = mix(c, vec3(iP.x, Y - y, iP.z), k); vec2 d = normalize(iP.xz - c.xz + 1e-4); h.xz += vec2(-d.y, d.x) * position.x * iP.w * .72 * k;
  float face = dot(iN.xy, iN.xy) < .01 ? 1. : smoothstep(-.05, .35, dot(iN.xy, -d)), body = vK > .5 && !cave ? smoothstep(.75, 1., uStand) : 1.; vC = pow(iC, vec3(.62)) * sqrt(iL * face * body * (cave ? 1. : uNight) * step(.05, eye) * (.55 + .45 * smoothstep(0., .5, far / (far + eye * 2.)))); vW = h;
  h += normalize(c - h) * .35; gl_Position = projectionMatrix * viewMatrix * vec4(h, 1.); if (iL < .01 || body < .01 || (cave && c.y > ${B.ceil.toFixed(1)})) gl_Position = vec4(2., 2., 2., 1.); }`,
        fragmentShader: `varying vec3 vC, vW; varying vec2 vU; varying vec4 vB; varying float vK; uniform sampler2D skNoise, uMap; uniform vec4 uBox; uniform float uT; void main() { if (vW.x < vB.x || vW.z < vB.y || vW.x > vB.z || vW.z > vB.w || (vK < .5 && texture2D(uMap, (vW.xz - uBox.xy) / uBox.zw).r < ${(LAND / (REACH + LAND) - .012).toFixed(3)})) discard;
  float a = texture2D(skNoise, vec2(vW.x * .05 + vW.z * .03, vW.z * .16 - vW.x * .05) + uT * vec2(.013, .031)).r, x = abs(vU.x + (a - .5) * 1.5), s = smoothstep(1., .25, x) * smoothstep(0., .18, vU.y) * smoothstep(1., .55, vU.y) * smoothstep(.36, .60, a + .16 * (1. - abs(vU.y * 2. - 1.))); gl_FragColor = vec4(vC * vC.rgb * s * (vK > 1.5 ? 1.05 : vK > .5 ? .50 : .62), 1.);   // many stripes lie over each other: gold, never white
#include <colorspace_fragment>
}` })); glow.renderOrder = 5; glow.frustumCulled = false; group.add(glow); };
    return { group, un, dispose() { if (dim) { G.art.sun.intensity = was[0]; G.art.hemi.intensity = was[1]; G.art.hemi.color.copy(was[2]); } junk.forEach(o => o.dispose?.()); drop(); },
      frame(dt) {
        const S = G.art.skyU, P = G.player, c = G.camera.position, want = G.town?.windows || list || invent(); if (want !== list) place(want); un.uT.value = t; if (S) { un.uSea.value.copy(S.uSea.value); un.uDeep.value.copy(S.uDeep.value).lerp(S.uSea.value, .08); un.uBright.value.copy(S.uBright.value); }
        un.uPour.value = pour; un.uStand.value = W.full; un.uVault.value = vault(); un.uNight.value = night ?? 1 - .78 * S01(.34, .60, U.skSun.value.y);   // the lower the sun, the brighter the windows in the water
        const h = un.uHero.value; h.set(P.pos.x, P.pos.y + 1, P.pos.z, h.w + ((swimming || wading ? 1 : 0) - h.w) * Math.min(1, dt * 4));
        if (glow) { let any = false; const L = glow.geometry.attributes.iL; lamp.forEach((q, i) => { const to = q.q.lit === false ? 0 : 1; if (q.k !== to) { q.k += Math.sign(to - q.k) * Math.min(Math.abs(to - q.k), dt / 2); L.array[i] = q.k; any = true; } }); if (any) L.needsUpdate = true; }
        { // down there it is dark: sun and sky are turned down while the lens stands under the vault, and come back outside
          const { sun, hemi } = G.art, to = c.y < B.ceil + .2 && inside([box[0] - .5, box[1] - .5, gap[2], box[3] + .5], c.x, c.z) ? 1 : 0; if (sun && hemi && (dim > .001 || to)) { if (sun.intensity !== put[0]) was[0] = sun.intensity; if (hemi.intensity !== put[1]) { was[1] = hemi.intensity; was[2].copy(hemi.color); } dim += (to - dim) * Math.min(1, dt * 3.2); if (!to && dim < .004) dim = 0; put = [was[0] * (1 - .80 * dim), was[1] * (1 - .58 * dim)]; sun.intensity = put[0]; hemi.intensity = put[1]; hemi.color.copy(was[2]).lerp(GREEN, .55 * dim); } }
        if (tube === undefined) vent(); if (tube) tube.visible = c.y < B.top + .2;
        cave.visible = c.y < B.ceil + 4 && c.x > x0 - 8 && c.x < x1 + 14 && c.z > y0 - 12 && c.z < y1 + 12; if (!cave.visible) return; const lie = vault();
        falls.forEach((f, i) => { const u = un.uDrip.value[i]; u.z += dt; if ((f.wait -= dt) <= 0) { f.v += 14 * dt; f.y -= f.v * dt; if (f.y < lie) { u.set(f.x, f.z, 0, 0); f.y = B.ceil; f.v = 0; f.wait = f.every; G.events.emit('town:drip', { pos: new THREE.Vector3(f.x, lie, f.z) }); } } m4.makeTranslation(f.x, f.wait > 0 ? 60 : f.y, f.z); drops.setMatrixAt(i, m4); }); drops.instanceMatrix.needsUpdate = true;
      } };
  }

  // HE FALLS IN AND IT COSTS NOTHING. In the harbour he wades; in the full canal he floats with his head out, swims, and a press of the jump button is a real jump; pressing on against a wall lifts him onto it; on a stair he walks out
  let swimming = false, wading = false, push = 0, stepped = 0; const last = new THREE.Vector3(), splash = (x, y, z, scale) => G.fx?.burst?.('splash', new THREE.Vector3(x, y, z), { scale });
  function swim(dt) {
    const P = G.player, st = P.state, free = ['cine', 'dead', 'zip', 'ring', 'boat'].includes(st) || G.game.state !== 'playing'; if (swimming && st !== 'swim') { swimming = false; P.setSwim(false); P.state = st; }   // a vent, a blow or a scene has taken him out of the water
    if (free) { wading = false; return; }
    const y = W.height(P.pos.x, P.pos.z, P.pos.y + 1.2), d = y == null ? -1 : y - P.pos.y, was = wading; wading = d > .12 && !swimming; stepped -= dt;
    if (wading && !was && P.vel.y < -4) { splash(P.pos.x, y, P.pos.z, Math.min(1.7, .5 + Math.abs(P.vel.y) / 20)); G.audio?.sfx?.('splash', { gain: Math.min(.9, .2 + Math.abs(P.vel.y) / 34) }); }
    if (wading && P.grounded && stepped < 0 && Math.hypot(P.vel.x, P.vel.z) > 3) { stepped = .23; splash(P.pos.x, y, P.pos.z, .32); G.events.emit('town:wade', { pos: P.pos }); }
    if (!swimming) { if (d > 1.0 && P.vel.y < 4 && d < 14) { swimming = true; wading = false; push = 0; const v = P.vel.y; P.setSwim(true); P.vel.y = Math.max(v * .35, -5); splash(P.pos.x, y, P.pos.z, Math.min(2, .8 + Math.abs(v) / 18)); G.audio?.sfx?.('splash', { gain: Math.min(1, .35 + Math.abs(v) / 30) }); G.events.emit('town:swim', { on: true, pos: P.pos }); last.copy(P.pos); } return; }
    const out = v => { swimming = false; P.setSwim(false); if (v) { P.vel.y = v; splash(P.pos.x, y ?? P.pos.y, P.pos.z, .8); } G.events.emit('town:swim', { on: false, pos: P.pos }); };
    if (d < .2) return out(0); if (d < .54 && G.physics.groundAt(P.pos.x, P.pos.y + .5, P.pos.z, .75)) return out(0); if (P.vel.y > 5 && d < 1.9) return out(14.8);
    if (!G.input.slam.down && P.vel.y < 4) { const e = Math.max(-1.5, Math.min(1.5, d - .60)); P.vel.y += (e * 26 - P.vel.y * 4.5 + 6.5) * dt; }
    const went = Math.hypot(P.pos.x - last.x, P.pos.z - last.z) / dt; last.copy(P.pos); const I = G.input.move, mag = Math.hypot(I.x, I.y); if (Math.abs(P.pos.x - cx) < half) { const s = P.pos.z - z0; P.pos.z += dt * W.full * (mag > .3 ? .2 : 1.2) + dt * W.full * 3.5 * S01(len - 9, len, s); }   // the canal carries him down and over the sill, but lets him go where he wants
    push = mag > .5 && went < 2 ? push + dt : 0;
    if (push > .25) { // he presses on against a wall: a low one he climbs, for a high one the water gives him a lift after a second
      const high = push > .9, up = high ? 9.2 : 4.4, fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), g = G.physics.groundAt(P.pos.x + fx * 1.2, y + up, P.pos.z + fz * 1.2, up + .4), h = g ? g.point.y - P.pos.y : 0;
      if (g && g.point.y > y - .5 && !G.physics.raycast(last.clone().setY(P.pos.y + 1.6), new THREE.Vector3(0, 1, 0), h + .5)) { if (high) G.fx?.burst?.('column', new THREE.Vector3(P.pos.x, y, P.pos.z), { scale: 1 }); out(Math.sqrt(2 * 42 * (h + .6))); P.vel.x = fx * 4; P.vel.z = fz * 4; push = 0; } }
  }
  G.spawners.townwater = () => { live = build(); if (G.town) G.town.water = W; if (G.town?.k('lock') >= 1) pour = 1e4; return { object: live.group,
    step(dt) { t += dt; if (pour >= 0) pour += dt; swim(dt); }, dispose() { live?.dispose(); live = null; swimming = false; if (G.town?.water === W) delete G.town.water; },
    frame(dt) { if (pour < 0 && G.town?.k('lock') > 0) { pour = 0; G.events.emit('town:canal', { pos: new THREE.Vector3(cx, C.full, z0) }); } live?.frame(dt); } }; };
  K.entity({ type: 'townwater', pos: [cx, 0, z0] });
}
