// What stands in each room. Three rooms and a master's seat per floor, stable for a given room, told in props:
// on the Reed Flats everything stands on one leg; the Abbey is a kitchen that prays; on the Weir there are two of everything;
// in the Deep somebody keeps a light for each thing that came down; at the top there is a table, and one chair.
import * as THREE from 'three';
import { C, TAU } from './gfx.js';
import { Kit, cyl, cone, box, orb, hoop, spun, sword, poly, disc, ribbon } from './kit.js';
const { sin, cos, PI, abs } = Math;
const RX = 11.75,
  RZ = 8.35;
// a point on the rim: 0 is the back of the arena, positive is right
const rim = (a, e = 1.03) => [sin(a) * RX * e, -cos(a) * RZ * e];
const mix = (a, b, k) => C(a).lerp(C(b), k).getHex();

// ------------------------------------------------------------ reusable pieces
const reeds = (k, R, x, z, n, h, c, tip) => {
  for (let i = 0; i < n; i++) {
    const hh = h * (0.55 + R() * 0.6),
      px = x + (R() - 0.5) * 1.5,
      pz = z + (R() - 0.5) * 0.9,
      ph = R() * 6,
      l = (R() - 0.5) * 0.24;
    k.add(cone(4), c, { p: [px, -0.8, pz], s: [0.11, hh, 0.11], r: [0, 0, l], sway: 0.24, ph });
    if (tip && i % 3 === 0)
      k.add(orb(6, 5), tip, {
        p: [px - sin(l) * hh * 0.82, -0.8 + hh * 0.82, pz],
        s: [0.15, 0.42, 0.15],
        r: [0, 0, l],
        sway: 0.24,
        ph,
        base: -0.8,
      });
  }
};
export const PTS = {
  jar: [
    [0, 0],
    [0.42, 0.02],
    [0.5, 0.4],
    [0.34, 0.75],
    [0.4, 0.86],
    [0, 0.86],
  ],
  bowl: [
    [0, 0],
    [0.4, 0.05],
    [0.62, 0.4],
    [0.5, 0.42],
    [0, 0.2],
  ],
  spool: [
    [0, 0],
    [0.5, 0],
    [0.5, 0.12],
    [0.3, 0.18],
    [0.34, 0.4],
    [0.3, 0.62],
    [0.5, 0.68],
    [0.5, 0.8],
    [0, 0.8],
  ],
  pot: [
    [0, 0],
    [0.7, 0.04],
    [1.05, 0.35],
    [1.1, 0.8],
    [0.98, 1.1],
    [1.16, 1.18],
    [1.14, 1.28],
    [0.9, 1.26],
    [0.86, 1.05],
    [0, 1.0],
  ],
};
export const HAT = [
  [0, 1],
  [0.18, 0.72],
  [0.62, 0.3],
  [1.12, 0],
  [1.0, -0.06],
  [0, -0.02],
];
// a hut that stands on one leg
const hut = (k, x, z, h, s, P, r = 0) => {
  const y = h - 0.8,
    w = { sway: 0.05, base: -0.8, ph: x };
  k.add(cyl(0.7, 1, 6), P.prop, { ...w, p: [x, -0.8, z], s: [0.17 * s, h, 0.17 * s] });
  k.add(cyl(1, 0.72, 7), P.prop2, { ...w, p: [x, y, z], s: [0.95 * s, 1.0 * s, 0.95 * s], r: [0, r, 0] });
  k.add(spun('hat', HAT, 8), mix(P.floor, P.prop2, 0.12), { ...w, p: [x, y + 0.95 * s, z], s: [1.4 * s, 1.35 * s, 1.4 * s] });
  k.add(box(), P.win || P.out, {
    ...w,
    glow: P.win ? 1 : 0,
    p: [x + sin(r) * 0.86 * s, y + 0.45 * s, z + cos(r) * 0.86 * s],
    s: [0.42 * s, 0.6 * s, 0.1],
    r: [0, r, 0],
  });
};
const nest = (k, R, x, z, h, s, P, chicks = 3) => {
  const y = h - 0.8,
    st = mix(P.line, P.edge, 0.25);
  k.add(cyl(0.7, 1, 6), P.prop, { p: [x, -0.8, z], s: [0.2 * s, h, 0.2 * s] });
  k.add(
    spun(
      'nest',
      [
        [0, 0],
        [0.75, 0.05],
        [1.15, 0.42],
        [1.2, 0.7],
        [0.95, 0.66],
        [0.6, 0.45],
        [0, 0.4],
      ],
      11,
    ),
    st,
    { p: [x, y, z], s },
  );
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU + R();
    k.add(cone(3), i % 2 ? st : P.line, {
      p: [x + sin(a) * 0.85 * s, y + (0.28 + R() * 0.3) * s, z + cos(a) * 0.85 * s],
      s: [0.07, 0.95 * s, 0.07],
      r: [1.3 * cos(a) + R() * 0.3, 0, -1.3 * sin(a)],
    });
  }
  for (let i = 0; i < chicks; i++) {
    const a = (i - (chicks - 1) / 2) * 0.52 * s,
      hh = (0.95 + R() * 0.45) * s,
      o = { duck: 0.95 * s, sway: 0.5, base: y, ph: i * 2.1 + x };
    k.add(cyl(0.6, 1, 6), 0xffffff, { ...o, p: [x + a, y + 0.2, z + 0.1], s: [0.13 * s, hh, 0.13 * s] });
    k.add(orb(9, 7), 0xffffff, { ...o, p: [x + a, y + 0.2 + hh, z + 0.12], s: 0.25 * s });
    k.add(cone(4), P.prop2, { ...o, p: [x + a, y + 0.18 + hh, z + 0.3 * s], s: [0.09 * s, 0.34 * s, 0.09 * s], r: [1.25, 0, 0] });
    for (const e of [-1, 1])
      k.add(orb(5, 4), P.out, { ...o, p: [x + a + e * 0.13 * s, y + 0.27 + hh, z + 0.12 + 0.19 * s], s: 0.055 * s, glow: 1 });
  }
};
export const lantern = (k, x, y, z, s, P, o = {}) => {
  k.add(
    spun(
      'lan',
      [
        [0, 0.62],
        [0.24, 0.6],
        [0.5, 0.36],
        [0.56, 0],
        [0.5, -0.36],
        [0.24, -0.6],
        [0, -0.62],
      ],
      9,
    ),
    P.lamp || 0xffc93d,
    { p: [x, y, z], s, glow: 1, ...o },
  );
  k.add(cyl(0.6, 1, 7), P.out, { p: [x, y + 0.56 * s, z], s: [0.3 * s, 0.18 * s, 0.3 * s], ...o });
  k.add(cyl(1, 0.6, 7), P.out, { p: [x, y - 0.74 * s, z], s: [0.3 * s, 0.18 * s, 0.3 * s], ...o });
};
// hung from above on a long line, so a shockwave sets it swinging
const hung = (k, x, z, top, y, s, P, f = lantern) => {
  const o = { sway: 0.32, base: top, ph: x * 1.7 };
  k.add(cyl(1, 1, 4), P.out, { p: [x, y, z], s: [0.028, top - y, 0.028], ...o });
  f(k, x, y, z, s, P, o);
};
const pole = (k, x, z, h, w, c, o = {}) => k.add(cyl(0.72, 1, 6), c, { p: [x, -0.8, z], s: [w, h, w], ...o });
const column = (k, x, z, h, s, P, c, broken) => {
  const H = h / s;
  k.add(
    spun(
      'col' + broken + H.toFixed(1),
      broken
        ? [
            [0.85, 0],
            [0.62, 0.5],
            [0.5, H * 0.6],
            [0.55, H],
            [0, H - 0.3],
          ]
        : [
            [0.9, 0],
            [0.62, 0.5],
            [0.48, H * 0.45],
            [0.6, H * 0.8],
            [1.02, H * 0.92],
            [1.1, H],
            [0, H],
          ],
      9,
    ),
    c,
    { p: [x, -0.8, z], s },
  );
};
// a scallop shell standing on its hinge, facing the camera
const scallop = (() => {
  let g;
  return () => {
    if (g) return g;
    const k = new Kit(),
      n = 9;
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n - 0.5) * PI * 0.94;
      k.add(new THREE.ConeGeometry(0.235, 1.12, 5).rotateX(PI).translate(0, 0.56, 0).scale(1, 1, 0.55), 0, { r: [0, 0, -a] });
      k.add(new THREE.SphereGeometry(0.235, 6, 5).scale(1, 0.8, 0.55), 0, { p: [sin(a) * 1.1, cos(a) * 1.1, 0] });
    }
    return (g = k.geo());
  };
})();
const candle = (k, x, z, h, P) => {
  k.add(cyl(0.85, 1, 7), P.prop2, { p: [x, 0, z], s: [0.13, h, 0.13] });
  k.add(cone(5), 0xffc400, { p: [x, h + 0.02, z], s: [0.09, 0.34, 0.09], glow: 1, sway: 1.2, ph: x * 9 });
};
const cocoon = (k, x, y, z, s, P, o = {}) => {
  const c = P.prop2;
  k.add(
    spun(
      'coc',
      [
        [0, 1.25],
        [0.14, 1.05],
        [0.48, 0.5],
        [0.58, 0],
        [0.45, -0.55],
        [0, -1],
      ],
      9,
    ),
    c,
    { p: [x, y, z], s, ...o },
  );
  for (const j of [-0.35, 0.1, 0.52])
    k.add(hoop(0.05, TAU, 10), P.out, { p: [x, y + j * s, z], s: s * (0.57 - abs(j) * 0.16), r: [PI / 2 + 0.25, 0, 0], ...o });
};
const post = (k, x, z, h, P, r = 0) => {
  // a practice post, two arms worn thin
  k.add(cyl(0.9, 1, 7), P.prop, { p: [x, -0.3, z], s: [0.3, h, 0.3], sway: 0.1, ph: x });
  k.add(cyl(0.8, 1, 5), P.prop2, {
    p: [x - 0.1, h * 0.72, z],
    s: [0.1, 1.1, 0.1],
    r: [0.5, r, -1.35],
    sway: 0.1,
    base: 0,
    ph: x,
  });
  k.add(cyl(0.8, 1, 5), P.prop2, { p: [x + 0.1, h * 0.55, z], s: [0.1, 1.0, 0.1], r: [0.5, r, 1.25], sway: 0.1, base: 0, ph: x });
  k.add(cyl(1, 1, 7), P.floor, { p: [x, h * 0.36, z], s: [0.33, 0.24, 0.33], sway: 0.1, base: 0, ph: x });
};
const blade = (k, x, z, s, P, R, c = 0xf6fbff) =>
  k.add(sword(), c, { p: [x, -0.05, z], s, r: [(R() - 0.5) * 0.35, R() * 3, (R() - 0.5) * 0.35], sway: 0.3, ph: x * 3 });
export const boat = (k, x, y, z, s, r, c, P) => {
  const n = 8,
    p = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    p.push([(u - 0.5) * 3.4, 0.55 * Math.pow(abs(u - 0.5) * 2, 2.4)]);
  }
  for (let i = 0; i < n; i++) {
    const [x0, y0] = p[i],
      [x1, y1] = p[i + 1],
      w = 0.62 * Math.sqrt(Math.max(0.06, 1 - Math.pow((x0 + x1) / 3.4, 2)));
    k.add(box(), i % 2 ? c : mix(c, P.out, 0.14), {
      p: [x + ((x0 + x1) / 2) * s * cos(r), y + ((y0 + y1) / 2) * s, z - ((x0 + x1) / 2) * s * sin(r)],
      s: [0.46 * s, 0.4 * s, w * 2 * s],
      r: [0, r, Math.atan2(y1 - y0, x1 - x0)],
    });
  }
};
// ------------------------------------------------------------ skyline pieces (flat colour, no ink)
// The stair you are climbing. It is in every sky; there is less of it each time.
export const stairway = (f, x, y, z, s, col, col2, tiers = 5) => {
  let w = 1 + tiers * 0.62,
    h = y;
  for (let i = 0; i < tiers; i++) {
    const o = (i % 2 ? 1 : -1) * 0.32;
    f.add(
      poly([
        [-w, 0],
        [w, 0],
        [w * 0.86, 1.25],
        [-w * 0.86, 1.25],
      ]),
      i % 2 ? col2 : col,
      { p: [x + o * s, h, z + i * 0.05], s: [s, s, 1], haze: -0.9 },
    );
    for (let j = 0; j < 6; j++)
      f.add(
        poly([
          [0, 0],
          [0.34, 0],
          [0.34, 0.2],
          [0, 0.2],
        ]),
        i % 2 ? col : col2,
        {
          p: [x + (o + (i % 2 ? 1 : -1) * (w * 0.55 - j * 0.3)) * s, h + j * 0.2 * s, z + i * 0.05 + 0.03],
          s: [s, s, 1],
          haze: -0.9,
        },
      );
    h += 1.25 * s;
    w -= 0.62;
  }
  f.add(
    poly([
      [-0.3, 0],
      [0.3, 0],
      [0.3, 0.42],
      [0.16, 0.42],
      [0.16, 1.3],
      [-0.3, 1.45],
    ]),
    col,
    { p: [x - 0.1 * s, h, z + 0.4], s: [s, s, 1], haze: -0.9 },
  );
};
const hills = (f, R, z, h, col, w = 9) => {
  for (let x = -62; x < 62; x += w * (0.7 + R() * 0.5)) {
    const hh = h * (0.45 + R() * 0.75);
    f.add(
      poly([
        [-w, 0],
        [-w * 0.3, hh * 1.7, w * 0.15, hh],
        [w * 0.55, hh * 0.3, w, 0],
      ]),
      col,
      { p: [x, -1, z + R()], haze: h * 0.35 },
    );
  }
};
const strokes = (f, R, z, n, h, w, col, spread = 50, tip) => {
  for (let i = 0; i < n; i++) {
    const x = (R() - 0.5) * 2 * spread,
      hh = h * (0.5 + R() * 0.7),
      l = (R() - 0.5) * hh * 0.24;
    f.add(
      poly([
        [-w, 0],
        [l, hh],
        [w, 0],
      ]),
      col,
      { p: [x, -1, z + R() * 2], haze: 0.8, sway: 0.12, ph: R() * 6 },
    );
    if (tip && i % 3 === 0)
      f.add(disc(10), tip, {
        p: [x + l * 0.86, -1 + hh * 0.86, z + 2.1],
        s: [w * 1.7, w * 5, 1],
        haze: -1,
        sway: 0.12,
        base: -1,
      });
  }
};
const farHut = (f, x, z, h, s, col, col2) => {
  f.add(
    poly([
      [-0.09, 0],
      [0.09, 0],
      [0.07, h],
      [-0.07, h],
    ]),
    col,
    { p: [x, -1, z], s: [s, 1, 1], haze: 0.6 },
  );
  f.add(
    poly([
      [-0.62, 0],
      [0.62, 0],
      [0.86, 0.9],
      [-0.86, 0.9],
    ]),
    col,
    { p: [x, h - 1, z], s: [s, s, 1], haze: -1 },
  );
  f.add(
    poly([
      [-1.5, 0],
      [0, 0.35, 0, 1.5],
      [0, 0.35, 1.5, 0],
    ]),
    col2,
    { p: [x, h - 1 + 0.86 * s, z + 0.05], s: [s, s, 1], haze: -1 },
  );
};
const spiral = (r0, turns, w, n = 90) => {
  const p = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      a = u * turns * TAU,
      r = r0 * Math.exp(-u * turns * 0.62);
    p.push([cos(a) * r, sin(a) * r]);
  }
  return ribbon(p, w, w * 0.12);
};
// a mover: a flat silhouette with its own path, slow and far away
const mover = (W, f, fn) => {
  const k = new Kit();
  f(k);
  const o = k.flat();
  W.g.add(o);
  W.movers.push({ o, fn });
};

// ------------------------------------------------------------ floor art. v is metres on the floor; set p (printed line), s (overprinted shadow), hl (bare paper)
export const GLSL = `float L(float d,float w){return 1.-smoothstep(w,w+fwidth(d),abs(d));}
float F(float d){return 1.-smoothstep(0.,fwidth(d),d);}
float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
vec2 rot(vec2 p,float a){return mat2(cos(a),-sin(a),sin(a),cos(a))*p;}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
float foot(vec2 p){return min(min(seg(p,vec2(0.,-.25),vec2(0.,.62)),seg(p,vec2(0.),vec2(.42,.45))),seg(p,vec2(0.),vec2(-.42,.45)))-.055;}
float TA=6.28318;`;
const CONTOUR = `float r=length(v*vec2(1.,1.35)+vec2(0.,1.));p=L(fract(r*.62+.12*sin(v.x*.8))-.5,.03);p*=step(.12,fract(atan(v.x,v.y+.7)*2.2+floor(r*.62)*.37));`;
const SCALE = `vec2 q=v*.72;q.x+=mod(floor(q.y),2.)*.5;vec2 k=fract(q)-vec2(.5,0.);p=max(L(length(k)-.5,.03),L(length(k)-.3,.02));`;

// ------------------------------------------------------------ the rooms
const tide = {
  wx: 'fluff',
  wxc: 0xffffff,
  sun: [4, 9, 13],
  floor: CONTOUR,
  build(k, f, R, P, W) {
    stairway(f, -24, 0.4, -52, 2.5, mix(P.fog, P.prop, 0.16), mix(P.fog, P.prop, 0.24));
    hills(f, R, -46, 2.4, mix(P.fog, P.prop, 0.3), 11);
    strokes(f, R, -36, 30, 5, 0.1, mix(P.fog, P.prop, 0.5), 44);
    for (const [x, z, n, h] of [
      [-11.5, -9.6, 9, 2.6],
      [-6.4, -11.6, 6, 2],
      [9.4, -10.4, 7, 1.9],
      [17, -7, 7, 3.4],
      [5.6, -13, 7, 3.6],
      [-15, -5, 8, 4],
      [16.5, -2, 6, 3.4],
    ])
      reeds(k, R, x, z, n, h, P.prop, P.prop2);
    boat(k, -9.6, -0.35, -9.6, 1.05, 0.35, P.prop2, P);
    blade(k, 7.4, -7.4, 1, P, R);
    for (const a of [-0.9, -0.62, 0.42, 1.06])
      k.add(scallop(), P.floor, { p: [rim(a)[0], -0.05, rim(a)[1]], s: 0.42, r: [-0.7, a, R() - 0.5] });
    W.perch = [
      [-9.7, 0.15, -9.5],
      [-9, 0.1, -9.6],
      [-8.4, 0.12, -9.6],
      [6.1, -0.02, -7.8],
      [5.2, -0.02, -8.1],
      [-3.4, 0, -8.3],
    ];
    mover(
      W,
      (q) =>
        q.add(
          poly([
            [-1.6, 0.4],
            [-0.8, -0.15, 0.9, 0],
            [1.7, 0.45],
            [0.5, 0.22],
            [0.42, 2.1],
            [0.3, 2.1],
            [0.3, 0.2],
          ]),
          mix(P.fog, P.prop, 0.6),
          { haze: -1 },
        ),
      (o, t) => o.position.set(((t * 0.35) % 70) - 35, -0.75 + 0.08 * sin(t), -34),
    );
  },
};
const REED = [
  {
    // a village where every house stands on one leg
    wx: 'fluff',
    wxc: 0xffffff,
    fg: 'reed',
    sun: [-11, 8, 11],
    floor: `float r=length(v*vec2(1.,1.4)),a=atan(v.x,v.y*1.4)/TA;vec2 g=vec2(fract(a*24.)-.5,0.);float id=floor(a*24.);g.x*=r*TA/24.;g.y=r-5.8-.22*mod(id,2.);p=F(foot(rot(g,1.571)*1.25));
r=length(v*vec2(1.,1.4)-vec2(0.,.0));p=max(p,L(r-7.6-.25*sin(a*TA*3.),.035)*step(.2,fract(a*31.)));p=max(p,L(r-3.7-.15*sin(a*TA*4.),.03)*step(.3,fract(a*17.)));p=max(p,L(fract(r*.5)-.5,.015)*step(8.5,r)*step(.4,fract(a*13.+floor(r*.5)*.4)));`,
    build(k, f, R, P, W) {
      stairway(f, 22, 0, -54, 2.9, mix(P.fog, P.prop, 0.15), mix(P.fog, P.prop, 0.22));
      for (const [x, h, s] of [
        [-27, 7, 1.9],
        [-17.5, 5, 1.4],
        [-6, 9, 2.2],
        [4, 5.4, 1.5],
        [14, 7.6, 1.8],
        [30, 6, 2],
      ])
        farHut(f, x, -40 - s, h, s, mix(P.fog, P.prop, 0.42), mix(P.fog, P.prop2, 0.6));
      strokes(f, R, -34, 34, 4.4, 0.1, mix(P.fog, P.prop, 0.58), 42);
      hut(k, -9.4, -11.2, 3.0, 1.15, P, 0.3);
      hut(k, -4.6, -13.6, 4.3, 1.0, P, 0.1);
      hut(k, 6.2, -12.4, 3.4, 1.25, P, -0.2);
      hut(k, 12.6, -9.4, 2.7, 1.0, P, -0.6);
      hut(k, -15.6, -5.4, 3.0, 1.1, P, 0.9);
      k.add(box(), P.prop, { p: [-7, 1.7, -12.4], s: [4.2, 0.09, 0.42], r: [0, 0.5, 0.2] });
      for (const [x, z, n, h] of [
        [1, -11.4, 9, 2.8],
        [-12.6, -8.4, 7, 3.2],
        [9.6, -10, 6, 2.6],
        [15.4, -5, 8, 3.4],
        [-2, -9.8, 5, 1.8],
      ])
        reeds(k, R, x, z, n, h, P.prop, P.prop2);
      for (let i = 0; i < 7; i++)
        k.add(cone(4), P.prop, {
          p: [...[rim(-1.2 + i * 0.09)[0], 0], rim(-1.2 + i * 0.09)[1]],
          s: [0.08, 0.8 + R() * 0.7, 0.08],
          sway: 0.7,
        });
      W.perch = [
        [1.6, 0, -8.5],
        [2.4, 0, -8.4],
        [3.3, 0, -8.35],
        [-6.1, 1.75, -12.2],
        [-7.4, 1.5, -12.6],
        [-6.4, 0, -7.6],
        [8.4, 0, -6.4],
      ];
    },
  },
  {
    // nests, and what is in them
    pal: { fog: 0xffe3a0, floor: 0xfff3d2, line: 0xf3cd86, sun: 0xff5a3c },
    wx: 'fluff',
    wxc: 0xff8f6a,
    fg: 'reed',
    sun: [10, 7, 9],
    floor: `float r=length(v*vec2(1.,1.4)),a=atan(v.x,v.y*1.4)/TA,w=1.25,b=floor(r/w),q=fract(r/w),n=6.+b*7.;p=L(fract(a*n+(mod(b,2.)<1.?q:-q)*.8)-.5,.055)*step(.09,q)*step(q,.91)*step(.18,hh(vec2(b,floor(a*n))));p*=.6;p=max(p,L(r-1.75,.05));`,
    build(k, f, R, P, W) {
      stairway(f, -20, 0, -54, 2.9, mix(P.fog, P.edge, 0.2), mix(P.fog, P.edge, 0.3));
      for (let i = 0; i < 9; i++) {
        const x = -34 + i * 8.6 + R() * 3,
          h = 4 + R() * 6,
          s = 1 + R() * 0.8,
          c = mix(P.fog, P.prop, 0.4 + 0.2 * (i % 2)),
          z = -42 + (i % 2) * 5;
        f.add(
          poly([
            [-0.12, 0],
            [0.12, 0],
            [0.08, h],
            [-0.08, h],
          ]),
          c,
          { p: [x, -1, z], haze: 0.6 },
        );
        f.add(
          poly([
            [-0.8, 0],
            [0.8, 0],
            [1.4, 0.8],
            [-1.4, 0.8],
          ]),
          c,
          { p: [x, h - 1, z + 0.1], s: [s, s, 1], haze: -1 },
        );
        f.add(
          poly([
            [-0.1, 0],
            [0.1, 0],
            [0.08, 0.7],
            [0.5, 0.95],
            [0.1, 1.15],
            [-0.2, 0.9],
          ]),
          c,
          { p: [x, h - 1 + 0.8 * s, z + 0.1], s: [s, s, 1], haze: -1, duck: 1 },
        );
      }
      strokes(f, R, -34, 26, 3.6, 0.1, mix(P.fog, P.prop, 0.62), 42);
      nest(k, R, -8.8, -11, 2.2, 1.5, P, 3);
      nest(k, R, 1.2, -12.6, 3.2, 1.25, P, 2);
      nest(k, R, 9.6, -10.6, 1.9, 1.35, P, 3);
      nest(k, R, -14.6, -5.6, 2.4, 1.2, P, 2);
      nest(k, R, 15.2, -4.4, 2.2, 1.1, P, 1);
      for (const [x, z, n, h] of [
        [-4, -10.4, 7, 2.3],
        [5.4, -10.4, 7, 2.6],
        [-12, -8.6, 6, 2.8],
        [12.8, -8, 6, 3],
      ])
        reeds(k, R, x, z, n, h, P.prop, P.prop2);
      for (let i = 0; i < 26; i++) {
        const [x, z] = rim(-1.7 + R() * 3.4, 1 + R() * 0.03);
        k.add(cone(3), R() < 0.5 ? P.line : mix(P.line, P.edge, 0.4), {
          p: [x, 0.05, z],
          s: [0.05, 1.1, 0.05],
          r: [PI / 2, R() * 6, 0],
        });
      }
      W.perch = [];
    },
  },
  {
    // the practice yard, in the rain she likes best
    pal: { fog: 0x5cc4bb, sun: 0xfff0c9, water: 0x128a86, wave: 0x5fd6c0, line: 0xeac78a },
    wx: 'rain',
    wxc: 0x0b3b46,
    fg: 'reed',
    sun: [7, 8, 7],
    floor: `p=L(fract(v.y*.55+.22*sin(v.x*.55+floor(v.y*.55)*2.)+.1*sin(v.x*1.7))-.5,.03)*step(.25,fract(v.x*.13+floor(v.y*.55)*.41));
for(int i=0;i<3;i++){float k=float(i);vec2 c=floor(v/2.1+k*.37),g=fract(v/2.1+k*.37)-.5-.4*(vec2(hh(c+k),hh(c+k+7.))-.5);float u=fract(uT*.9+hh(c+k*3.));p=max(p,L(length(g*vec2(1.,1.2))-.26*u,.012)*step(.55,hh(c+floor(uT*.9+hh(c+k*3.))))*(1.-u));}
p=max(p,F(seg(v,vec2(-7.6,2.),vec2(-3.4,3.6))-.05));p=max(p,F(seg(v,vec2(-6.6,1.2),vec2(-2.8,2.9))-.035));p=max(p,F(seg(v,vec2(4.4,-3.6),vec2(7.9,-1.1))-.05));p=max(p,F(seg(v,vec2(6.8,3.6),vec2(3.2,4.7))-.04));`,
    build(k, f, R, P, W) {
      stairway(f, 2, 0, -56, 3.1, mix(P.fog, P.prop, 0.2), mix(P.fog, P.prop, 0.3));
      hills(f, R, -46, 3, mix(P.fog, P.prop, 0.35), 10);
      strokes(f, R, -34, 46, 5.4, 0.12, mix(P.fog, P.prop, 0.6), 42);
      for (const [x, z, h, r] of [
        [-10.4, -9.2, 3, 0.2],
        [-6.2, -10.4, 3.3, 0],
        [-1.8, -10.9, 3.1, 0.3],
        [2.8, -10.8, 3.4, -0.2],
        [7.4, -10, 3, 0.1],
        [11.6, -8.2, 3.2, -0.3],
      ])
        post(k, x, z, h, P, r);
      for (const x of [-4, 5]) blade(k, x, -8.5, 0.95, P, R);
      boat(k, 14.4, -0.4, -5, 1.2, -1.1, P.prop2, P);
      for (const [x, z, n, h] of [
        [-13.6, -7.4, 9, 4],
        [0.6, -13.4, 9, 3.4],
        [13.4, -10.6, 9, 3.8],
        [-16, -2, 8, 3.4],
      ])
        reeds(k, R, x, z, n, h, P.prop);
      W.perch = [];
    },
  },
];
const REEDM = {
  // her post, worn flat by one foot, and a sword for everyone she taught. There is a gap.
  wx: 'fluff',
  wxc: 0xffffff,
  fg: 'reed',
  sun: [4.5, 9.5, 14.5],
  floor: `float r=length(v*vec2(1.,1.25)),a=atan(v.x,v.y*1.25)/TA;p=F(foot((v*vec2(1.,-1.)+vec2(0.,-.1))/2.5)*2.5);p=max(p,L(fract(r*.72)-.5,.03+.01*sin(a*TA*2.))*step(2.8,r)*step(.1,fract(a*3.+floor(r*.72)*.37)));`,
  build(k, f, R, P, W) {
    stairway(f, -23, 0, -52, 3, mix(P.fog, P.prop, 0.16), mix(P.fog, P.prop, 0.24));
    strokes(f, R, -38, 40, 6.5, 0.12, mix(P.fog, P.prop, 0.4), 44, mix(P.fog, P.prop2, 0.6));
    pole(k, 0.4, -14.5, 7.4, 0.9, P.prop);
    k.add(cyl(1, 1.05, 9), P.floor, { p: [0.4, 6.6, -14.5], s: [1, 0.3, 1] });
    for (let i = 0; i < 25; i++) {
      const a = -1.62 + (i / 24) * 3.24;
      if (i === 15) continue; // yours
      const [x, z] = rim(a, 1.0 + R() * 0.02);
      blade(k, x, z, 0.85 + R() * 0.35, P, R, i % 4 ? 0xf6fbff : 0xffe9c9);
    }
    k.add(orb(8, 5), P.line, {
      p: [...[rim(-1.62 + (15 / 24) * 3.24)[0], 0.0], rim(-1.62 + (15 / 24) * 3.24)[1]],
      s: [0.4, 0.12, 0.3],
    });
    for (const [x, z, n, h] of [
      [-10, -11.6, 9, 4],
      [-4.6, -12.6, 8, 3.2],
      [7, -12.4, 9, 3.8],
      [13.6, -8.6, 8, 4],
      [-15, -6, 8, 4],
    ])
      reeds(k, R, x, z, n, h, P.prop, P.prop2);
    W.perch = [[0.2, 6.9, -14.4]];
    mover(
      W,
      (q) => {
        // somebody very tall, walking a long way off
        const c = mix(P.fog, P.prop, 0.36);
        q.add(
          ribbon(
            [
              [-1, 0],
              [-0.7, 4.5],
              [0, 7],
            ],
            0.18,
          ),
          c,
          { haze: 0.8 },
        );
        q.add(
          ribbon(
            [
              [1.4, 0],
              [0.8, 4],
              [0.2, 7],
            ],
            0.18,
          ),
          c,
          { haze: 0.8 },
        );
        q.add(
          poly([
            [-1.6, 7.4],
            [-0.4, 6.2, 1.3, 7],
            [2, 8.4, 1.8, 10.2],
            [3, 10.4],
            [1.7, 10.8],
            [1.3, 10.4],
            [1.3, 8.6, 0.2, 8.3],
            [-0.8, 8.4, -1.6, 7.4],
          ]),
          c,
          { haze: -1 },
        );
      },
      (o, t) => o.position.set(18 - ((t * 0.22) % 60), -1 + 0.1 * abs(sin(t * 0.8)), -44),
    );
  },
};
const ABBEY = [
  {
    // the nave
    wx: 'rise',
    wxc: 0xfff1cf,
    fg: 'shell',
    sun: [0, 10, 12],
    water: 1,
    floor:
      SCALE +
      `p*=.75;vec2 c=rot(v-vec2(2.,.6),.12)*vec2(1.,1.25);float r=length(c),a=atan(c.x,c.y)/TA;float m=F(r-5.4)*(1.-L(r-1.5,.09))*(1.-L(r-3.6,.09))*step(.55/max(r,.1)*.16,abs(fract(a*12.)-.5)*1.);hl=m*.55;`,
    build(k, f, R, P, W) {
      stairway(f, -23, 0, -54, 3.1, mix(P.fog, P.prop, 0.2), mix(P.fog, P.prop, 0.3), 4);
      for (let i = 0; i < 7; i++) {
        const x = -33 + i * 11;
        f.add(
          poly([
            [-3.6, 0],
            [-3.6, 7],
            [-3.4, 11.5, 0, 12],
            [3.4, 11.5, 3.6, 7],
            [3.6, 0],
            [2.6, 0],
            [2.6, 7],
            [2.5, 10.4, 0, 10.8],
            [-2.5, 10.4, -2.6, 7],
            [-2.6, 0],
          ]),
          mix(P.fog, P.prop, 0.42),
          { p: [x, -1, -40 - (i % 2)], haze: 2 },
        );
      }
      for (let i = 0; i < 6; i++) {
        const x = -12.5 + i * 5;
        column(k, x, -11.6 - 2 * cos(x * 0.12), 7.4, 1.05, P, i % 2 ? P.prop : P.prop2);
        if (i < 5) k.add(hoop(0.09, PI, 14), P.prop, { p: [x + 2.5, 6.0, -11.8 - 2 * cos((x + 2.5) * 0.12)], s: [2.5, 2.6, 3] });
      }
      for (const [x, z] of [
        [-15.6, -4],
        [15.6, -4],
      ])
        column(k, x, z, 6, 1.1, P, P.prop2);
      for (let i = 0; i < 17; i++) {
        const a = -1.75 + (i / 16) * 3.5,
          [x, z] = rim(a, 1.0);
        if (i % 4 === 2) k.add(scallop(), P.prop2, { p: [x, 0, z], s: 0.6, r: [-0.25, -a * 0.5, 0] });
        else candle(k, x, z, 0.3 + R() * 0.45, P);
      }
      W.perch = [];
    },
  },
  {
    // the kitchen. Somebody is always cooking for more people than there are
    pal: { fog: 0xffd98a, floor: 0xffe3cf, line: 0xf7b59d, sun: 0xff6a4a },
    wx: 'rise',
    wxc: 0xffffff,
    fg: 'ladle',
    sun: [-9, 8, 8],
    water: 1,
    floor: `vec2 q=rot(v,.785)*.62;p=.55*step(.5,mod(floor(q.x)+floor(q.y),2.));vec2 b=v-vec2(-5.2,2.6);float w=length(b*vec2(1.,1.5))-1.5-.3*sin(atan(b.x,b.y)*5.)-.15*sin(atan(b.x,b.y)*9.+1.);hl=F(w)*.9;b=v-vec2(6.4,-2.6);w=length(b*vec2(1.2,1.2))-.8-.2*sin(atan(b.x,b.y)*4.+2.);hl=max(hl,F(w)*.9);hl=max(hl,.8*step(.94,hh(floor(v*7.)))*F(length(v-vec2(-5.,2.4))-3.4)*F(length(fract(v*7.)-.5)-.35));`,
    build(k, f, R, P, W) {
      stairway(f, 25, 0, -54, 3, mix(P.fog, P.prop, 0.2), mix(P.fog, P.prop, 0.3), 4);
      for (let i = 0; i < 8; i++) {
        const x = -35 + i * 10 + R() * 3,
          h = 7 + R() * 7;
        f.add(
          poly([
            [-1.6, 0],
            [1.6, 0],
            [1.1, h],
            [1.5, h + 0.6],
            [-1.5, h + 0.6],
            [-1.1, h],
          ]),
          mix(P.fog, P.prop, 0.34 + 0.12 * (i % 2)),
          { p: [x, -1, -44 + (i % 3)], haze: 1.6 },
        );
      }
      for (const [x, z, s] of [
        [-9.4, -10.6, 1.7],
        [-3.8, -11.8, 1.25],
        [9.8, -10.4, 1.9],
        [-14.8, -4.6, 1.3],
      ]) {
        k.add(spun('pot', PTS.pot, 12), x === -3.8 ? P.prop2 : 0x3b57b0, { p: [x, -0.4, z], s });
        k.add(disc(14), P.prop2, { p: [x, -0.4 + 1.08 * s, z], s: 0.88 * s, r: [-PI / 2, 0, 0], glow: 1 });
        for (const e of [-1, 1])
          k.add(hoop(0.16, TAU, 8), P.out, { p: [x + e * 1.2 * s, 0.6 * s, z], s: 0.24 * s, r: [PI / 2, 0, 0] });
        W.steam.push([x, 1.1 * s, z, s]);
      }
      k.add(box(), P.prop, { p: [3.2, 0.95, -11.4], s: [6.6, 0.22, 1.7] });
      for (const x of [0.4, 6]) k.add(box(), P.prop, { p: [x, 0.1, -11.4], s: [0.3, 1.7, 1.4] });
      for (let i = 0; i < 7; i++)
        k.add(spun('bowl', PTS.bowl, 12), i % 2 ? P.floor : 0xff6f4e, {
          p: [0.5 + i * 0.9, 1.06, -11.2 + 0.3 * (i % 2)],
          s: 0.62,
        });
      for (let i = 0; i < 6; i++) {
        // fish on a line
        const x = -7.6 + i * 1.5;
        hung(k, x, -13, 7, 3.2 + 0.4 * (i % 2), 0.9, P, (k2, X, Y, Z, s, P2, o) => {
          k2.add(orb(8, 6), i % 2 ? P.prop2 : 0xff8f6a, { ...o, p: [X, Y - 0.6, Z], s: [0.26, 0.72, 0.13] });
          k2.add(cone(4), P.prop, { ...o, p: [X, Y - 1.62, Z], s: [0.3, 0.42, 0.08] });
        });
      }
      k.add(cyl(1, 1, 5), P.prop, { p: [-8.8, 6.95, -13], s: [0.11, 10.4, 0.11], r: [0, 0, -PI / 2] });
      for (const x of [-8.4, 1.2]) pole(k, x, -13, 8.2, 0.2, P.prop);
      for (const a of [-0.15, 0.95, -1.5, 1.5]) {
        const [x, z] = rim(a);
        k.add(spun('jar', PTS.jar, 12), a > 0 ? P.prop2 : P.prop, { p: [x, 0, z], s: 0.9 });
        k.add(spun('jar', PTS.jar, 12), P.floor, { p: [x + 0.75, 0, z + 0.1], s: 0.6 });
      }
      W.perch = [];
    },
  },
  {
    // the wall that takes the sea every day
    pal: { fog: 0xff9d86, water: 0xc93f52, wave: 0xffc7a0, sun: 0xfff0c0 },
    wx: 'spray',
    wxc: 0xfff4e4,
    fg: 'shell',
    sun: [12, 7, 7],
    water: 1,
    surge: 1,
    floor: `vec2 q=v/vec2(3.4,2.5);q.x+=.5*mod(floor(q.y),2.)+.12*sin(q.y*3.);vec2 g=abs(fract(q)-.5);p=max(L(g.x-.5,.014),L(g.y-.5,.017));float c=min(seg(v,vec2(-3.,-9.),vec2(-1.4,-4.2)),min(seg(v,vec2(-1.4,-4.2),vec2(-3.1,-1.6)),seg(v,vec2(-1.4,-4.2),vec2(1.6,-2.2))));c=min(c,min(seg(v,vec2(1.6,-2.2),vec2(2.,.6)),seg(v,vec2(1.6,-2.2),vec2(5.8,-1.7))));c=min(c,min(seg(v,vec2(5.8,-1.7),vec2(8.4,-4.6)),seg(v,vec2(-3.1,-1.6),vec2(-6.6,-.9))));c=min(c,seg(v,vec2(2.,.6),vec2(.4,3.)));p=max(p,F(c-.08));hl=F(c-.035);float t=step(.8,hh(floor(q)));s=.3*t;`,
    build(k, f, R, P, W) {
      stairway(f, -8, 0, -56, 3.1, mix(P.fog, P.prop, 0.2), mix(P.fog, P.prop, 0.3), 4);
      for (let i = 0; i < 9; i++)
        f.add(
          poly([
            [-2.2, 0],
            [2, 0],
            [1.9, 3 + R() * 5],
            [0.6, 4 + R() * 4],
            [-0.4, 3 + R() * 3],
            [-2, 5 + R() * 4],
          ]),
          mix(P.fog, P.prop, 0.44),
          { p: [-34 + i * 8.6, -1, -42], haze: 1.5 },
        );
      for (const [x, z, h] of [
        [-12.4, -9, 3.4],
        [-8.4, -11, 5.2],
        [-3.4, -12, 2.4],
        [6.6, -12, 4.4],
        [11.4, -10, 2.2],
        [15, -5.6, 4.2],
        [-15.8, -4, 2.6],
      ])
        column(k, x, z, h, 1.15, P, (x | 0) % 2 ? P.prop : P.prop2, true);
      k.add(cyl(0.9, 1, 9), P.prop2, { p: [0.4, -0.1, -10.2], s: [0.62, 4.2, 0.62], r: [0, 0.25, -1.45] });
      for (let i = 0; i < 16; i++) {
        const [x, z] = rim(-1.8 + R() * 3.6, 1.01 + R() * 0.05);
        k.add(orb(6, 4), i % 3 ? P.prop2 : P.prop, {
          p: [x, 0, z],
          s: [0.35 + R() * 0.4, 0.25 + R() * 0.3, 0.3 + R() * 0.3],
          r: [0, R() * 3, 0],
        });
      }
      W.perch = [
        [-0.8, 0.95, -10.3],
        [0.3, 0.9, -10.3],
        [1.4, 0.85, -10.25],
        [2.4, 0.7, -10.3],
      ];
      // waves big enough to have opinions
      for (let i = 0; i < 3; i++)
        mover(
          W,
          (q) => {
            for (let j = -5; j < 6; j++) {
              q.add(
                poly([
                  [-3.4, -4],
                  [-3.2, 0.6, 0, 1.2],
                  [1.6, 1.5, 1.9, 0.4],
                  [1.2, 0.9, 0.7, 0],
                  [0.8, -1.6, 3.4, -2.2],
                  [3.4, -4],
                ]),
                i % 2 ? P.water : mix(P.water, P.prop, 0.5),
                { p: [j * 6.2, 0, 0], haze: -9 },
              );
              q.add(
                ribbon(
                  [
                    [-2.6, -0.5],
                    [-1.4, 0.9],
                    [0, 1.15],
                    [1.5, 1.2],
                    [1.8, 0.5],
                  ],
                  0.34,
                  0.1,
                ),
                P.wave,
                { p: [j * 6.2, 0, 0.05], haze: -9 },
              );
            }
          },
          (o, t) =>
            o.position.set(
              ((t * (0.7 - i * 0.14) + i * 2.3) % 6.2) - 3.1,
              -0.4 + i * 0.9 + 0.5 * sin(t * 0.7 + i * 1.8) + (i ? 0 : W.surge * 0.7),
              -17 - i * 6,
            ),
        );
    },
  },
];
const ABBEYM = {
  wx: 'rise',
  wxc: 0xfff1cf,
  fg: 'shell',
  sun: [5, 11, 14],
  water: 1,
  floor: `vec2 c=v*vec2(1.,1.3)+vec2(.6,.2);float r=length(c),a=atan(c.x,c.y)/TA,q=log(max(r,.05))*1.25+a;float n=fract(q);p=L(n-.5,.02+.008*r*.3);float k=floor(q-.5);float ra=(k+fract(q-.5)-a);p=max(p,L(fract((a+k)*13.+n*.35*3.)-.5,.03)*step(.9,r));p*=.9;s=.0;`,
  build(k, f, R, P, W, m) {
    stairway(f, -24, 0, -54, 3.1, mix(P.fog, P.prop, 0.2), mix(P.fog, P.prop, 0.3), 4);
    if (m === 'cook') {
      // one pot, big enough for the parish
      f.add(
        poly([
          [-9, 0],
          [-13, 3, -12, 9],
          [12, 9],
          [13, 3, 9, 0],
        ]),
        mix(P.fog, P.prop, 0.62),
        { p: [5, -1, -40], haze: 1 },
      );
      f.add(
        poly([
          [-13.4, 0],
          [13.4, 0],
          [13, 1.4],
          [-13, 1.4],
        ]),
        mix(P.fog, P.prop, 0.75),
        { p: [5, 7.8, -39.9], haze: -9 },
      );
      f.add(
        ribbon(
          [
            [8, 8],
            [15, 21],
            [17.5, 21.5],
            [18, 19.8],
          ],
          0.9,
        ),
        mix(P.fog, P.prop, 0.75),
        { p: [2, -1, -39.8], haze: -9 },
      );
      W.steam.push([-1, 9, -38, 3], [10, 9, -38, 3.6]);
      for (const [x, z, s] of [
        [-9.6, -10.4, 1.7],
        [11, -10, 1.6],
      ]) {
        k.add(spun('pot', PTS.pot, 12), 0x3b57b0, { p: [x, -0.4, z], s });
        W.steam.push([x, 1.1 * s, z, s]);
      }
    } else {
      f.add(disc(44), mix(P.fog, P.prop, 0.5), { p: [5, 4.6, -40], s: [11.4, 9.6, 1], haze: 0 });
      f.add(spiral(11.4, 2.6, 1.5), mix(P.fog, P.prop, 0.85), { p: [5, 4.6, -39.8], s: [1, 0.85, 1], haze: 0 });
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * PI * 1.5 - 0.2;
        f.add(
          ribbon(
            [
              [cos(a) * 7, sin(a) * 6],
              [cos(a + 0.16) * 9.2, sin(a + 0.16) * 7.8],
              [cos(a + 0.14) * 11.2, sin(a + 0.14) * 9.4],
            ],
            0.2,
          ),
          mix(P.fog, P.prop, 0.78),
          { p: [5, 4.6, -39.7], haze: 0 },
        );
      }
    }
    for (const x of [-13, -8.4, 8.8, 13.4]) column(k, x, -11.4, 9, 1.35, P, abs(x) > 10 ? P.prop : P.prop2);
    for (const [x, y] of [
      [-10.7, 4.6],
      [11.1, 4.6],
      [-5.4, 5.6],
      [5.8, 5.6],
    ])
      hung(k, x, -11, 11, y, 1, P, (k2, X, Y, Z, s, P2, o) => {
        k2.add(
          spun(
            'bellx',
            [
              [0, 1],
              [0.3, 0.94],
              [0.5, 0.5],
              [0.62, 0.1],
              [0.85, -0.12],
              [0.7, -0.12],
              [0, 0],
            ],
            12,
          ),
          0xffc400,
          { ...o, p: [X, Y - 0.9, Z], s: 1.05 },
        );
        k2.add(orb(6, 5), P.out, { ...o, p: [X, Y - 1.05, Z], s: 0.2 });
      });
    for (let i = 0; i < 19; i++) {
      const a = -1.75 + (i / 18) * 3.5,
        [x, z] = rim(a, 1.0);
      if (i % 3 === 0) k.add(scallop(), i % 2 ? P.prop2 : 0xffb65c, { p: [x, 0, z], s: 0.78, r: [-0.2, -a * 0.5, 0] });
      else candle(k, x, z, 0.35 + R() * 0.7, P);
    }
    W.perch = [];
  },
};
const thr = (k, a, b, c, w = 0.022) => {
  // a taut line between two points, with a nervous phase so shocks run along it
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
    l = d.length(),
    q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()),
    e = new THREE.Euler().setFromQuaternion(q),
    g = new THREE.CylinderGeometry(w, w, 1, 3, 6),
    P = g.attributes.position;
  const t = new Kit();
  t.add(g, c, {
    p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
    r: [e.x, e.y, e.z],
    s: [1, l, 1],
    ph: 60 + a[0] * 3,
  });
  for (let i = 0; i < P.count; i++) t.S[i * 4] = 0.2 * (1 - 4 * P.getY(i) * P.getY(i)) + 1e-4;
  const n = k.P.length / 3;
  for (const f of ['P', 'N', 'K', 'S']) for (const v of t[f]) k[f].push(v);
  for (const i of t.I) k.I.push(i + n);
};
const WEIR = [
  {
    // the loom
    wx: 'lint',
    wxc: 0xff7fb4,
    fg: 'thread',
    sun: [8, 10, 9],
    water: 2,
    floor: `p=max(L(fract((v.x+v.y*.6)*.5)-.5,.018),L(fract((v.x-v.y*.6)*.5)-.5,.018));p=max(p,step(length(fract(vec2(v.x+v.y*.6,v.x-v.y*.6)*.5)-.5),.09));`,
    build(k, f, R, P, W) {
      stairway(f, -20, 0, -54, 3.4, mix(P.fog, P.prop, 0.25), mix(P.fog, P.prop, 0.36), 3);
      const c = mix(P.fog, P.prop, 0.42);
      for (let i = 0; i < 5; i++) {
        const x = -30 + i * 15;
        f.add(
          poly([
            [-6, 0],
            [-5.4, 0],
            [-5.4, 15],
            [5.4, 15],
            [5.4, 0],
            [6, 0],
            [6, 16.4],
            [-6, 16.4],
          ]),
          c,
          { p: [x, -1, -42 - (i % 2) * 2], haze: 2 },
        );
        for (let j = 0; j < 12; j++)
          f.add(
            poly([
              [0, 1],
              [0.09, 1],
              [0.09, 15],
              [0, 15],
            ]),
            c,
            { p: [x - 4.8 + j * 0.86, -1, -42.1], haze: 2 },
          );
      }
      for (const [x, z, w, h] of [
        [-8.6, -11.4, 3.4, 6],
        [1.4, -12.8, 3.6, 7],
        [10.8, -10.8, 3, 5.6],
      ]) {
        for (const e of [-1, 1]) pole(k, x + e * w, z, h + 0.8, 0.2, P.prop);
        for (const y of [0.4, h - 0.6])
          k.add(cyl(1, 1, 6), P.prop2, { p: [x - w - 0.3, y, z], s: [0.14, w * 2 + 0.6, 0.14], r: [0, 0, -PI / 2] });
        for (let i = 0; i < 13; i++)
          thr(
            k,
            [x - w + 0.3 + (i * (w * 2 - 0.6)) / 12, 0.4, z],
            [x - w + 0.3 + (i * (w * 2 - 0.6)) / 12, h - 0.6, z],
            i % 2 ? P.prop2 : 0xffffff,
            0.024,
          );
        k.add(box(), P.prop2, { p: [x, 0.95, z + 0.05], s: [w * 1.75, 0.9, 0.06] });
        k.add(box(), P.floor, { p: [x, 1.15, z + 0.08], s: [w * 1.75, 0.14, 0.07] });
        k.add(box(), P.prop, { p: [x, 0.72, z + 0.08], s: [w * 1.75, 0.1, 0.07] });
      }
      const sp = spun('spool', PTS.spool, 12);
      for (const a of [-1.25, -1.12, -0.42, 0.36, 0.5, 1.1, 1.35])
        k.add(sp, a > 0.4 ? 0xffffff : P.prop2, { p: [rim(a)[0], 0, rim(a)[1]], s: 0.75 + R() * 0.4 });
      W.perch = [
        [-8.6, 5.8, -11.3],
        [-7, 5.8, -11.3],
        [0.4, 6.8, -12.7],
        [9.8, 5.4, -10.7],
      ];
    },
  },
  {
    // the nursery: they come in pairs
    pal: { fog: 0xff9ac4, sun: 0xfff2fa, prop: 0x4a2a9a },
    wx: 'lint',
    wxc: 0xffffff,
    fg: 'thread',
    sun: [-7, 9, 6.5, 7],
    water: 2,
    floor: `vec2 q=vec2(abs(v.x)-4.7,v.y*1.18);float r=length(q),a=atan(q.x*sign(v.x)*1.,q.y)/TA;p=L(fract(r*.78-a*sign(v.x))-.5,.026)*F(r-4.1)*step(.35,r);p=max(p,L(r-4.35,.05));p=max(p,L(v.x,.03)*step(.4,fract(v.y*1.3)));s=.0;p=max(p,F(r-.3));`,
    build(k, f, R, P, W) {
      stairway(f, 0, 0, -56, 3.4, mix(P.fog, P.prop, 0.2), mix(P.fog, P.prop, 0.3), 3);
      for (let i = 0; i < 6; i++)
        for (const e of [-1, 1]) {
          const x = e * (8 + i * 5.4),
            y = 4 + ((i * 3.7) % 5),
            c = mix(P.fog, P.prop, 0.36);
          f.add(
            poly([
              [-0.05, 0],
              [0.05, 0],
              [0.05, 24],
              [-0.05, 24],
            ]),
            c,
            { p: [x, y, -40], haze: -9 },
          );
          f.add(
            poly([
              [0, 3],
              [1.5, 1.6, 1.2, -0.6],
              [0.8, -2.4, 0, -2.6],
              [-0.8, -2.4, -1.2, -0.6],
              [-1.5, 1.6, 0, 3],
            ]),
            c,
            { p: [x, y, -40], haze: -9 },
          );
        }
      for (const [x, z, y, s] of [
        [2.2, -10.6, 2.2, 0.95],
        [6.6, -11, 1.5, 1.15],
        [11, -9.2, 2.4, 0.9],
        [14.8, -5, 1.8, 0.95],
      ])
        for (const e of [-1, 1]) {
          hung(k, x * e, z, 12, y + 1, s, P, cocoon);
          k.add(cyl(1, 1, 4), P.out, { p: [x * e, y + 1, z], s: [0.03, 1.25 * s, 0.03], sway: 0.32, base: 12, ph: x * e * 1.7 });
        }
      for (const e of [-1, 1]) {
        pole(k, e * 9, -13.6, 10, 0.34, P.prop);
        for (const a of [0.34, 0.5, 1.02, 1.2, 1.36])
          k.add(orb(8, 6), a % 0.5 > 0.1 ? P.prop2 : 0xffffff, {
            p: [rim(a * e)[0], 0.14, rim(a * e)[1]],
            s: [0.27, 0.38, 0.27],
          });
      }
      W.perch = [];
    },
  },
  {
    // the nets, and the swords that got caught in them
    pal: { fog: 0x6a58e0, sun: 0xff7fb4, water: 0x2c1e88, floor: 0xc3bdff },
    wx: 'lint',
    wxc: 0xb8b0ff,
    fg: 'thread',
    sun: [11, 8, 8],
    water: 2,
    floor: `vec2 q=v+.5*vec2(sin(v.y*.6),sin(v.x*.5+1.));q=rot(q,.785)*.42;vec2 g=abs(fract(q)-.5);float d=.5-max(g.x,g.y);p=L(d,.018);p=max(p,F(length(g-.5)-.075));p*=step(.16,hh(floor(q+.0)));vec2 b=v-vec2(5.,2.5);s=.0;`,
    build(k, f, R, P, W) {
      stairway(f, -21, 0, -54, 3.4, mix(P.fog, P.prop, 0.35), mix(P.fog, P.prop, 0.5), 3);
      strokes(f, R, -40, 26, 13, 0.16, mix(P.fog, P.prop, 0.6), 44);
      const ps = [
        [-14.6, -7],
        [-9.6, -10.4],
        [-3.6, -11.8],
        [2.6, -11.8],
        [8.6, -10.8],
        [14.2, -7.4],
      ];
      for (const [x, z] of ps) pole(k, x, z, 6.6, 0.22, P.prop, { r: [0, 0, (R() - 0.5) * 0.14] });
      for (let i = 0; i < 5; i++) {
        const [x0, z0] = ps[i],
          [x1, z1] = ps[i + 1],
          at = (u, w) => [x0 + (x1 - x0) * u, 5.3 - w * 4.6 - 4 * u * (1 - u) * (1 - w * 0.5) * 1.3, z0 + (z1 - z0) * u];
        for (let j = 0; j <= 4; j++) for (let n = 0; n < 5; n++) thr(k, at(n / 5, j / 4), at((n + 1) / 5, j / 4), P.prop2, 0.026);
        for (let n = 1; n < 5; n++)
          for (let j = 0; j < 4; j++) thr(k, at(n / 5, j / 4), at(n / 5 + (j % 2 ? 0.05 : -0.05), (j + 1) / 4), P.prop2, 0.026);
        if (i !== 2) k.add(sword(), 0xf6fbff, { p: [...at(0.5, 0.42)], s: 1.35, r: [0.2, 0.3, 1 + i], sway: 0.2 });
        else k.add(orb(9, 7), 0xffa51f, { p: [...at(0.5, 0.5)], s: [0.6, 0.5, 0.4], sway: 0.2 });
      }
      for (const a of [-1.3, -0.7, 0.2, 0.75, 1.3])
        k.add(orb(8, 6), P.prop2, { p: [rim(a)[0], 0.18, rim(a)[1]], s: 0.3 + R() * 0.12 });
      W.perch = [
        [-12, 2.6, -8.6],
        [-0.6, 3, -11.7],
        [5.6, 2.9, -11.2],
        [11.4, 2.7, -9],
      ];
    },
  },
];
const WEIRM = {
  // everything on one side is also on the other
  wx: 'lint',
  wxc: 0xffffff,
  fg: 'thread',
  sun: [8.5, 10, 7, 8.5],
  water: 2,
  floor: `float a=atan(v.y,13.6-abs(v.x));p=L(fract(a*9.+.0)-.5,.028)*step(.0,abs(v.x));p=max(p,L(v.x,.045));float z=fract(v.y*1.15)-.5;p=max(p,F(max(abs(v.x)-.34,abs(z-v.x*.5)-.05)));float r=length(v*vec2(1.,1.35));p=max(p,L(r-6.2,.04));s=.4*step(0.,v.x)*step(r,6.2)*step(fract(a*4.5+.25),.5)+.4*step(v.x,0.)*step(r,6.2)*step(.5,fract(a*4.5+.25));s*=.5;`,
  build(k, f, R, P, W, m) {
    stairway(f, 0, 0, -56, 3.4, mix(P.fog, P.prop, 0.25), mix(P.fog, P.prop, 0.36), 3);
    const c = mix(P.fog, P.prop, 0.6);
    for (const e of [-1, 1]) {
      f.add(
        poly([
          [0, 0],
          [2.4, 0],
          [2.4, 9],
          [2.9, 13],
          [2.2, 13],
          [1.6, 7],
          [0, 7],
        ]),
        c,
        { p: [e * 11, -1, -40], s: [e * 1.35, 1.35, 1], haze: 2 },
      );
      for (let i = 0; i < 7; i++)
        f.add(
          poly([
            [0, 0],
            [0.1, 0],
            [0.1, 40],
            [0, 40],
          ]),
          mix(P.fog, P.prop2, 0.5),
          { p: [e * (13 + i * 0.6), 5 + i, -40.2], r: [0, 0, e * 0.2], haze: -9 },
        );
    }
    for (const e of [-1, 1]) {
      // curtains
      for (let i = 0; i < 6; i++)
        k.add(cyl(0.7, 1, 7), i % 2 ? P.prop2 : mix(P.prop2, P.out, 0.18), {
          p: [e * (10.4 + i * 0.85), -0.8, -11.4 + i * 0.95],
          s: [0.6, 11, 0.5],
          sway: 0.07,
          ph: i + 0.5,
        });
      // a chair each, turned away
      k.add(box(), P.prop, { p: [e * 5.4, 1.0, -10.6], s: [1.3, 0.2, 1.3] });
      k.add(box(), P.prop, { p: [e * 4.8, 2.1, -10.6], s: [0.2, 2.4, 1.3] });
      for (const a of [-0.5, 0.5])
        for (const b of [-0.5, 0.5]) k.add(cyl(1, 1, 5), P.prop, { p: [e * 5.4 + a, -0.8, -10.6 + b], s: [0.09, 1.8, 0.09] });
      for (let i = 0; i < 9; i++)
        thr(
          k,
          [e * 5.4 + (i - 4) * 0.16, i % 2 ? 1.1 : 2.4, -10.7],
          [e * (2 + i * 1.4), 13, -13],
          i % 3 ? P.prop2 : 0xffffff,
          0.022,
        );
      for (const a of [0.35, 0.62, 0.95, 1.3])
        k.add(spun('spool', PTS.spool, 12), a > 0.7 ? 0xffffff : P.prop2, { p: [rim(a * e)[0], 0, rim(a * e)[1]], s: 0.9 });
    }
    W.perch = [];
  },
};
const lampost = (k, x, z, h, s, P) => {
  const o = { sway: 0.1, ph: x, base: -0.8 };
  k.add(cyl(0.6, 1, 6), P.prop, { ...o, p: [x, -0.8, z], s: [0.17, h, 0.17] });
  k.add(hoop(0.09, PI * 0.9, 9), P.prop, { ...o, p: [x + 0.42, h - 0.85, z], s: [0.45, 0.5, 0.6] });
  lantern(k, x + 0.86, h - 1.5, z, s, P, { sway: 0.26, ph: x, base: h });
};
const DEEP = [
  {
    // a street of lamps
    wx: 'rise',
    wxc: 0x7fe0d0,
    fg: 'lamp',
    sun: [-12, 9, 6],
    water: 3,
    floor: `float r=length(v*vec2(1.,1.4));p=max(L(fract(r*.4)-.5,.02),L(fract(atan(v.x,v.y*1.4)*.159155*12.)-.5,.03/max(r*.3,.4))*step(3.,r));`,
    build(k, f, R, P, W) {
      stairway(f, 17, 0, -54, 3.9, mix(P.fog, P.wave, 0.45), mix(P.fog, P.wave, 0.7), 2);
      for (let i = 0; i < 16; i++) {
        const x = -40 + i * 5.4,
          h = 3 + R() * 7,
          c = mix(P.fog, P.wave, 0.35);
        f.add(
          poly([
            [-2, 0],
            [2, 0],
            [2, h],
            [0, h + 1.6],
            [-2, h],
          ]),
          c,
          { p: [x, -1, -44 - (i % 2)], haze: 0 },
        );
        for (let j = 0; j < 3; j++)
          if (R() < 0.6) f.add(disc(8), P.sun, { p: [x - 1 + j, h * (0.3 + R() * 0.5) - 1, -43.6], s: 0.24, haze: -9 });
      }
      for (const [x, z, h, s] of [
        [-12.4, -8, 4.4, 1.1],
        [-8, -10.2, 5, 1.2],
        [-3, -11.4, 5.4, 1.2],
        [2.4, -11.4, 5.4, 1.2],
        [7.6, -10.4, 5, 1.2],
        [12, -8, 4.4, 1.1],
        [-16, -3.4, 4.2, 1.1],
        [15.4, -3.4, 4.2, 1.1],
        [-5.6, -15, 6.4, 1.1],
        [5, -15, 6.4, 1.1],
      ])
        lampost(k, x, z, h, s, P);
      for (const a of [-1.5, -0.95, -0.2, 0.3, 0.8, 1.5]) lantern(k, rim(a)[0], 0.42, rim(a)[1], 0.55, P);
      W.perch = [];
    },
  },
  {
    // something enormous came down here, and was given a light
    pal: { fog: 0x14586a, floor: 0x1b6a78, line: 0x47b7b1 },
    wx: 'ash',
    wxc: 0xcfeee2,
    fg: 'lamp',
    sun: [10, 10, 5],
    water: 3,
    floor: `p=L(fract(v.y*.62+.2*sin(v.x*.7+floor(v.y*.62)))-.5,.025)*step(.3,fract(v.x*.11+floor(v.y*.62)*.37));float x=v.x+.045*v.y*v.y-1.2;s=.5*step(.7,fract(x*.27))*smoothstep(9.,5.,abs(v.x-1.))*step(v.y,4.4-abs(v.x)*.2);`,
    build(k, f, R, P, W) {
      stairway(f, -20, 0, -54, 3.9, mix(P.fog, P.wave, 0.4), mix(P.fog, P.wave, 0.65), 2);
      hills(f, R, -46, 5, mix(P.fog, P.prop, 0.4), 12);
      const bone = 0xd9efe0;
      for (let i = 0; i < 8; i++) {
        const x = -11.2 + i * 3.3,
          h = 5.6 - abs(i - 3.2) * 0.62;
        // ribs, curling over from behind
        for (let j = 0; j < 6; j++) {
          const u0 = (j / 6) * 1.75,
            u1 = ((j + 1) / 6) * 1.75,
            y0 = sin(u0) * h - 0.8,
            y1 = sin(u1) * h - 0.8,
            z0 = -11.9 + (1 - cos(u0)) * 2 * (h / 5),
            z1 = -11.9 + (1 - cos(u1)) * 2 * (h / 5);
          k.add(cyl(0.9, 1, 6), bone, {
            p: [x, y0, z0],
            s: [0.36 - j * 0.04, Math.hypot(y1 - y0, z1 - z0) * 1.08, 0.42 - j * 0.045],
            r: [Math.atan2(z1 - z0, y1 - y0), 0, 0],
          });
        }
        if (i % 2) hung(k, x + 1.6, -11.6, 5.2, 2.6, 0.85, P);
      }
      // the skull, at rest
      k.add(orb(12, 8), bone, { p: [14.6, 0.2, -7.2], s: [2.4, 1.6, 1.8], r: [0, -0.5, 0] });
      k.add(cone(8), bone, { p: [13.2, -0.1, -5.6], s: [1.1, 3.2, 0.9], r: [PI / 2 - 0.1, 0.5, 0], base: 0 });
      k.add(orb(8, 6), P.out, { p: [13.9, 0.8, -5.8], s: [0.42, 0.42, 0.3], glow: 1 });
      lantern(k, 13.9, 0.75, -5.6, 0.3, P);
      for (let i = 0; i < 12; i++) {
        const [x, z] = rim(-1.8 + R() * 3.6, 1.02 + R() * 0.03);
        k.add(orb(6, 4), i % 3 ? P.prop : bone, { p: [x, 0, z], s: [0.3 + R() * 0.3, 0.2 + R() * 0.2, 0.3], r: [0, R() * 3, 0] });
      }
      W.perch = [];
    },
  },
  {
    // one adrift for each of them
    pal: { fog: 0x0b3350, water: 0x081f3c, sun: 0xff7a3c },
    wx: 'rise',
    wxc: 0xffc93d,
    fg: 'lamp',
    sun: [6, 7, 5],
    water: 3,
    floor: `float d=min(length((v-vec2(-5.5,-2.4))*vec2(1.,1.2)),min(length((v-vec2(4.6,-3.2))*vec2(1.,1.2)),min(length((v-vec2(-1.2,4.2))*vec2(1.,1.2)),length((v-vec2(8.6,2.6))*vec2(1.,1.2)))));p=L(fract(d*.62-uT*.05)-.5,.024);p*=smoothstep(7.,2.,d);s=0.;`,
    build(k, f, R, P, W) {
      stairway(f, -14, 0, -54, 3.9, mix(P.fog, P.wave, 0.5), mix(P.fog, P.wave, 0.8), 2);
      hills(f, R, -48, 4, mix(P.fog, P.wave, 0.3), 12);
      for (let i = 0; i < 70; i++)
        f.add(disc(8), i % 5 ? P.sun : 0xffc93d, {
          p: [(R() - 0.5) * 90, -0.6 + R() * R() * 6 - i * 0.004, -28 - R() * 16],
          s: 0.1 + R() * 0.16,
          haze: -9,
          sway: 0,
          ph: R(),
        });
      const raft = (x, z, s) => {
        k.add(cyl(1, 0.8, 8), P.prop2, { p: [x, -0.72, z], s: [0.62 * s, 0.16, 0.62 * s] });
        lantern(k, x, -0.55 + 0.62 * s, z, 0.78 * s, P, { sway: 0.4, base: -0.7, ph: x * 3 });
      };
      for (const [x, z, s] of [
        [-11.4, -9.4, 1],
        [-8.6, -10.6, 0.75],
        [-6.8, -9.6, 1.1],
        [-3.4, -11.6, 0.9],
        [-0.8, -10.2, 0.7],
        [1.8, -11, 1.15],
        [4.4, -9.9, 0.8],
        [6.8, -10.8, 1],
        [9.6, -9, 0.75],
        [11.8, -9.8, 1.1],
        [14.2, -5.4, 0.9],
        [-14.4, -4.6, 0.9],
        [-16.4, -1, 1],
        [16.6, -1.6, 0.8],
        [-13, -12.6, 0.8],
        [3, -14, 0.9],
      ])
        raft(x, z, s);
      for (let i = 0; i < 5; i++)
        k.add(box(), i % 2 ? P.prop : mix(P.prop, P.wave, 0.25), {
          p: [-4.6 + i * 0.06, -0.1 - i * 0.03, -8.9 - i * 0.62],
          s: [1.7, 0.12, 0.54],
        });
      boat(k, -2.2, -0.62, -10, 1, 0.2, P.wave, P);
      W.perch = [];
    },
  },
];
const DEEPM = {
  // whose light it is
  wx: 'rise',
  wxc: 0xffc93d,
  fg: 'lamp',
  sun: [6.4, 13.5, 4.6],
  water: 3,
  floor: `vec2 c=v*vec2(1.,1.35);float r=length(c),a=atan(c.x,c.y)/TA;p=L(r-1.9,.05);p=max(p,L(fract(a*36.+.12*sin(r*2.))-.5,.05)*step(2.3+.6*hh(vec2(floor(a*36.),1.)),r)*step(r,6.4-1.2*hh(vec2(floor(a*36.),2.))));p=max(p,L(r-7.1,.05));p=max(p,L(r-9.6,.03)*step(.3,fract(a*20.)));s=.5*F(r-1.9);`,
  build(k, f, R, P, W) {
    stairway(f, -25, 0, -56, 3.9, mix(P.fog, P.wave, 0.45), mix(P.fog, P.wave, 0.7), 2);
    // the angler: a hill with teeth. The sun hangs from its brow
    const c = mix(P.out, P.fog, 0.22),
      z = -42;
    f.add(
      poly([
        [-24, 0],
        [-25, 9, -16, 13.5],
        [-6, 18.5, 5, 14],
        [9, 12.4, 10, 9.6],
        [2, 7.5, -5, 6.4],
        [1, 4.5, 11, 3.6],
        [9, 1, 6, 0],
      ]),
      c,
      { p: [2, -1, z], haze: -9 },
    );
    f.add(
      ribbon(
        [
          [-3, 15.5],
          [-1.5, 21.5],
          [3.4, 22.6],
          [6.4, 19.6],
          [6.2, 16],
        ],
        1,
        0.26,
      ),
      c,
      { p: [2, -1, z], haze: -9 },
    );
    for (let i = 0; i < 9; i++) {
      f.add(
        poly([
          [-0.62, 0],
          [0.62, 0],
          [0.12, -2.3 - 0.8 * (i % 2)],
        ]),
        0xe9fff2,
        { p: [-0.6 + i * 1.32, 6.0 + i * 0.36, z + 0.2], haze: -9 },
      );
      if (i < 8)
        f.add(
          poly([
            [-0.55, 0],
            [0.55, 0],
            [0.05, 1.6 + 0.7 * (i % 2)],
          ]),
          0xe9fff2,
          { p: [1 + i * 1.32, 4.5 - i * 0.24, z + 0.25], haze: -9 },
        );
    }
    f.add(disc(24), P.sun, { p: [-1.4, 10.6, z + 0.2], s: 1.5, haze: -9 });
    f.add(disc(20), P.out, { p: [-0.9, 10.5, z + 0.3], s: 0.72, haze: -9 });
    for (const [x, zz, h, s] of [
      [-12, -8.4, 4.4, 1.1],
      [-7.4, -10.6, 5, 1.2],
      [8.4, -10.4, 5, 1.2],
      [12.6, -8, 4.4, 1.1],
      [-16, -3.4, 4, 1.1],
      [15.8, -3.4, 4, 1.1],
    ])
      lampost(k, x, zz, h, s, P);
    for (let i = 0; i < 13; i++) lantern(k, rim(-1.8 + i * 0.3)[0], 0.4, rim(-1.8 + i * 0.3)[1], 0.5, P);
    W.perch = [];
  },
};
const STAIR = {
  wx: 'ash',
  wxc: 0x8f0f2c,
  fg: 'sword',
  sun: [4, 10.5, 13],
  water: 4,
  mouth: 1,
  floor: `float r=length(v*vec2(1.,1.4));float an=atan(v.x,v.y*1.4);p=L(fract(r*.33+an*.159155)-.5,.022);p=max(p,step(length(v*vec2(1.,1.4)),1.1));`,
  build(k, f, R, P, W) {
    // the whole climb, seen from above
    for (const [x, z, s, c] of [
      [-26, -50, 1.7, 0.3],
      [27, -52, 2, 0.25],
      [-14, -56, 1.2, 0.2],
    ])
      stairway(f, x, -3, z, s, mix(P.fog, P.prop, c), mix(P.fog, P.prop, c + 0.12), 4);
    for (let i = 0; i < 26; i++) {
      const x = (R() - 0.5) * 84,
        s = 2 + R() * 4,
        c = mix(P.fog, P.prop, 0.35 + R() * 0.3);
      if (x > -9 && x < 17) continue;
      f.add(
        poly([
          [-0.24, 0],
          [0.24, 0],
          [0.24, 3],
          [0.36, 3],
          [0.36, 3.3],
          [0.14, 3.3],
          [0.14, 4.3],
          [-0.14, 4.3],
          [-0.14, 3.3],
          [-0.36, 3.3],
          [-0.36, 3],
          [-0.24, 3],
        ]),
        c,
        { p: [x, -1.6, -38 - R() * 6], s: [s * 0.8, s, 1], r: [0, 0, (R() - 0.5) * 0.5], haze: 0.6 },
      );
    }
    for (let i = 0; i < 6; i++)
      k.add(box(), i % 2 ? P.prop : P.prop2, { p: [0, -0.62 + i * 0.62, -10.2 - i * 1.25], s: [12.6 - i * 1.5, 0.66, 1.9] });
    // the chair, still warm
    const y = 2.9,
      z = -17;
    k.add(box(), P.prop, { p: [0, y + 1, z], s: [2.2, 0.3, 1.8] });
    k.add(box(), P.prop, { p: [0, y + 2.9, z - 0.8], s: [2.2, 4, 0.26] });
    for (const e of [-1, 1]) {
      k.add(cone(4), P.prop, { p: [e * 0.95, y + 4.8, z - 0.8], s: [0.24, 1.4, 0.24] });
      k.add(box(), P.prop, { p: [e * 1.0, y + 1.7, z], s: [0.2, 0.2, 1.8] });
      for (const b of [-0.7, 0.7]) k.add(box(), P.prop, { p: [e * 0.95, y + 0.3, z + b], s: [0.2, 1.5, 0.2] });
    }
    k.add(orb(10, 5), 0xf0344a, { p: [0, y + 1.22, z], s: [0.9, 0.16, 0.7] });
    // everyone who came up before you
    for (let i = 0; i < 34; i++) {
      const a = (i % 2 ? 1 : -1) * (0.62 + R() * 1.2),
        [x, zz] = rim(a, 1.0 + R() * R() * 0.3);
      blade(k, x, zz, 0.9 + R() * 0.75, P, R, i % 4 ? 0xfff7ee : P.prop);
    }
    // five plates, all clean
    for (let i = 0; i < 5; i++) {
      const [x, zz] = rim((i - 2) * 0.19, 1.0);
      k.add(spun('bowl', PTS.bowl, 12), i % 2 ? 0xffffff : 0xffd6cf, { p: [x, 0, zz + 0.05], s: [0.8, 0.5, 0.8] });
    }
    W.perch = [
      [-3.4, 0.35, -10],
      [3.6, 0.35, -10],
      [-2.6, 1.6, -12.6],
      [-1, 7.0, -17.7],
      [2.4, 2.2, -13.8],
    ];
  },
};
export const ROOMSET = { tide: [tide], reeds: REED, abbey: ABBEY, weir: WEIR, deep: DEEP, stair: [STAIR] };
export const SEAT = { reeds: REEDM, abbey: ABBEYM, weir: WEIRM, deep: DEEPM, stair: STAIR };
