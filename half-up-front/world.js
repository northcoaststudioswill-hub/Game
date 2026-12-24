// Half Up Front: the rest of Mistake Bay. Everything past the kerb: the Dome, the sky on strings,
// the town, and the crew filming it. Built once, shared by every business.
'use strict';
const World = (() => {
  const T = THREE, { Kit, G, sign, MAT } = Art;
  const root = new T.Group();

  // ---------- sky ----------
  const skyU = { top: { value: new T.Color() }, mid: { value: new T.Color() }, low: { value: new T.Color() }, night: { value: 0 } };
  const sky = new T.Mesh(new T.SphereGeometry(95, 32, 20), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 p; uniform vec3 top,mid,low; uniform float night;
      float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
      void main(){ float y=p.y; vec3 c=mix(low,mid,smoothstep(-.02,.24,y)); c=mix(c,top,smoothstep(.18,.85,y));
        c*=1.+(h(floor(p.xy*340.))-.5)*.035;
        vec2 g=vec2(atan(p.z,p.x)*24.,y*26.); vec2 id=floor(g); float s=step(.93,h(id))*smoothstep(.16,.02,length(fract(g)-.5-(vec2(h(id+3.),h(id+7.))-.5)*.5)); c+=vec3(1.,.95,.8)*s*night*step(.08,y)*1.8;
        gl_FragColor=vec4(c,1.); }` }));
  root.add(sky);

  // the Dome: temporary since day one
  { const k = [], m = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .34, fog: false, depthWrite: false }), R0 = 62;
    for (let i = 0; i < 12; i++) { const t = new T.Mesh(new T.TorusGeometry(R0, .11, 5, 48, Math.PI), m); t.rotation.y = i * Math.PI / 12; root.add(t); }
    for (let i = 1; i < 6; i++) { const a = i * .24, t = new T.Mesh(new T.TorusGeometry(R0 * Math.cos(a), .11, 5, 72), m); t.rotation.x = Math.PI / 2; t.position.y = R0 * Math.sin(a); root.add(t); }
    const ck = new Kit(), pts = [[0, 0], [.9, -1.8], [-.4, -3.4], [1.3, -5.2], [.3, -7.6], [1.8, -9.6]]; for (let i = 0; i < 5; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], L = Math.hypot(c - a, d - b); ck.add(G.raw(.26, L, .1), '#ffffff', [(a + c) / 2, (b + d) / 2, 0], [0, 0, Math.atan2(c - a, -(d - b))], 1, 'window'); }
    const crack = ck.build(false); crack.position.set(-17, 41, -41); crack.lookAt(0, 0, 0); root.add(crack);
    const st = sign('WORKS ON\nMY MACHINE', '#26262e', '#6dfff0', 7.4, 4.2, { border: 1 }); st.position.set(-16.4, 35, -45); st.lookAt(0, 2, 0); st.rotateZ(.14); root.add(st); }

  // clouds and the sun, on strings, because somebody made them
  const hang = [];
  { const spots = [[-26, 21, -30, 1.5], [9, 25, -38, 1.9], [30, 20, -20, 1.4], [-38, 22, 4, 1.6], [36, 23, 14, 1.5], [-20, 21, 32, 1.5], [16, 24, 36, 1.7]];
    for (const [x, y, z, s] of spots) { const k = new Kit(); [[0, 0, 1.5], [1.6, .4, 1.8], [3.3, 0, 1.4], [1.7, -.4, 1.5], [-1.2, -.2, 1.0], [4.4, -.25, .9]].forEach(([a, b, r]) => k.add(G.ball(r, 18, 12), '#ffffff', [a - 1.6, b, 0], [0, 0, 0], [1, .85, .8], 'lawn')); for (const a of [-1.4, 2]) k.add(G.cyl(.03, .03, 40, 4), '#f4f0e6', [a, 20, 0], [0, 0, 0], 1, 'window');
      const g = k.build(false); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = Math.atan2(-x, -z); g.userData = { x, sp: .15 + Math.random() * .2 }; hang.push(g); root.add(g); } }
  const disc = (c, rays) => { const k = new Kit(); k.add(G.ball(3, 26, 18), c, [0, 0, 0], [0, 0, 0], [1, 1, .4], 'window'); if (rays) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; k.add(G.cone(.7, 2, 4), '#ffb82e', [Math.cos(a) * 4.1, Math.sin(a) * 4.1, 0], [0, 0, a - 1.57], [1, 1, .4], 'window'); } else for (const [x, y, r] of [[-1, .8, .6], [.9, -.5, .8], [.4, 1.4, .4]]) k.add(G.ball(r, 12, 8), '#c8c4e8', [x, y, .95], [0, 0, 0], [1, 1, .3], 'window'); k.add(G.cyl(.05, .05, 50, 4), '#f4f0e6', [0, 28, 0], [0, 0, 0], 1, 'window'); const g = k.build(false); root.add(g); return g; };
  const sunM = disc('#ffd84a', 1), moonM = disc('#f4f2ff', 0);

  // ---------- ground ----------
  const town = new Kit(), glowK = new Kit(), rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), any = a => a[Math.floor(rnd() * a.length)];
  { const g = new T.RingGeometry(1, 64, 60, 14); town.add(g, '#4f8f38', [0, -.03, 0], [-Math.PI / 2, 0, 0], 1, 'lawn'); }
  // Main Street runs along the front, past the cameras
  town.add(G.raw(90, .04, 7), '#5a5f6a', [0, 0, 15.5], [0, 0, 0], 1, 'lawn'); for (let i = -11; i < 12; i++) town.add(G.raw(2, .02, .2), '#ffe07a', [i * 4, .035, 15.5], [0, 0, 0], 1, 'junk');
  for (const z of [11.6, 19.4]) town.add(G.raw(90, .12, 1.2), '#cfc8ba', [0, .03, z], [0, 0, 0], 1, 'lawn');
  town.add(G.raw(27, .05, 5.6), '#b89a74', [0, .0, 8.4], [0, 0, 0], 1, 'lawn');

  const prism = (w, h, d) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; };
  function house(o) {
    const { w = 4.4, h = 3.6, d = 4, c = '#e86a5a', r = '#7a4a3a', two = 0, shop = null } = o, k = new Kit(), H = two ? h * 1.75 : h, trim = '#fbf6ee';
    k.add(G.raw(w, H, d), c, [0, H / 2, 0]).add(G.raw(w + .2, .3, d + .2), '#a89a88', [0, .15, 0]);
    for (let i = 1; i < H / .42; i++) k.add(G.raw(w + .03, .035, d + .03), '#' + new T.Color(c).multiplyScalar(.72).getHexString(), [0, i * .42, 0]);
    if (shop) k.add(G.raw(w + .3, .7, d + .3), r, [0, H + .2, 0]).add(G.raw(w + .5, .16, d + .5), trim, [0, H + .6, 0]);
    else { k.add(prism(w + .9, h * .62, d + .7), r, [0, H, 0]); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const t = (i + .5) / 6; k.add(G.raw(.09, .09, d + .8), '#' + new T.Color(r).multiplyScalar(.7).getHexString(), [s * (w + .9) / 2 * (1 - t), H + h * .62 * t + .04, 0]); } k.add(G.raw(.6, 1.5, .6), '#a8583c', [w * .26, H + h * .5, -d * .2]).add(G.raw(.74, .18, .74), trim, [w * .26, H + h * .5 + .78, -d * .2]); k.add(G.cyl(.34, .34, .08, 16), trim, [0, H + h * .22, d / 2 + .36], [1.57, 0, 0]).add(G.cyl(.25, .25, .1, 16), '#ffe9a0', [0, H + h * .22, d / 2 + .37], [1.57, 0, 0], 1, 'window'); }
    const win = (x, y, zz, ry) => { const q = new Kit(); q.add(G.raw(.98, 1.14, .1), trim, [0, 0, 0]).add(G.raw(.78, .94, .12), rnd() < .72 ? '#ffe9a0' : '#5a7a98', [0, 0, .005], [0, 0, 0], 1, 'window').add(G.raw(.06, .94, .14), trim, [0, 0, .008]).add(G.raw(.78, .06, .14), trim, [0, 0, .008]).add(G.raw(1.1, .1, .26), trim, [0, -.6, .06]); if (rnd() < .5) for (let i = 0; i < 5; i++) q.add(G.ball(.12, 7, 5), any(['#ff7fa8', '#ffe45c', '#e84c3d', '#fff']), [(i - 2) * .2, -.48, .2], [0, 0, 0], 1, 'felt'); k.put(q, [x, y, zz], ry); };
    for (let f = 0; f < (two ? 2 : 1); f++) { const y = 1.75 + f * h * .8; if (shop && !f) continue; win(-w * .3, y, d / 2, 0); win(w * .3, y, d / 2, 0); win(w / 2, y, 0, 1.57); win(-w / 2, y, 0, -1.57); }
    if (shop) { k.add(G.raw(w * .86, 1.7, .1), trim, [0, 1.35, d / 2]).add(G.raw(w * .8, 1.54, .12), '#ffe9a0', [0, 1.35, d / 2 + .01], [0, 0, 0], 1, 'window'); for (let i = 0; i < 8; i++) k.add(G.raw(w / 8, .08, 1.1), i % 2 ? trim : o.awn || '#e84c3d', [(i - 3.5) * w / 8, 2.55, d / 2 + .5], [.42, 0, 0]).add(G.raw(w / 8, .24, .04), i % 2 ? trim : o.awn || '#e84c3d', [(i - 3.5) * w / 8, 2.24, d / 2 + 1.0]); }
    k.add(G.raw(1.06, 2.2, .1), trim, [0, 1.1, d / 2 + .02]).add(G.raw(.86, 2.02, .12), any(['#2f7f8a', '#c0322c', '#4a6ac8', '#e8a020']), [0, 1.04, d / 2 + .03]).add(G.ball(.06, 8, 6), '#ffd23c', [.3, 1.0, d / 2 + .13], [0, 0, 0], 1, 'metal').add(G.raw(1.4, .16, .7), '#cfc8ba', [0, .1, d / 2 + .4]);
    if (!shop) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) k.add(G.ball(.42, 12, 9), any(['#4f9c4a', '#5fb05a', '#458c42']), [s * (1.1 + i * .7), .32, d / 2 + .5], [0, 0, 0], [1, .85, .9], 'felt');
    return k;
  }
  const tree = (s = 1) => { const k = new Kit(); k.add(G.cyl(.2, .32, 1.9, 9), '#8a5a34', [0, .95, 0]); [[0, 2.7, 1.15], [-.75, 2.3, .8], [.75, 2.35, .85], [.1, 3.6, .85], [0, 2.3, .8, .7]].forEach(([a, y, r, z]) => k.add(G.ball(r, 13, 10), any(['#4f9c4a', '#5fb05a', '#458c42', '#74c46a']), [a, y, z || 0], [0, 0, 0], 1, 'lawn')); return k; };
  const lampPost = () => { const k = new Kit(); k.add(G.cyl(.07, .11, 4.6, 8), '#2f3a44', [0, 2.3, 0]).add(G.cyl(.05, .05, 1.0, 6), '#2f3a44', [.4, 4.55, 0], [0, 0, 1.3]).add(G.ball(.24, 12, 8), '#fff0b0', [.85, 4.6, 0], [0, 0, 0], 1, 'glow'); return k; };

  const P = ['#e86a5a', '#f4b83a', '#5a9ad8', '#e88ab0', '#8a7ad0', '#f4e4c0', '#3aa8a0', '#9cc85a', '#f08848'], Rf = ['#7a4a3a', '#4a5470', '#8a3a34', '#5a4a5a', '#3f6a5a'];
  // back row, sides, and across the street
  [[-25, -15], [-18.5, -17], [-12, -18], [-5.4, -18.6], [1.4, -18.6], [23, -16]].forEach(([x, z], i) => town.put(house({ c: P[i], r: Rf[i % 5], two: i % 3 === 1, w: 4.6 + (i % 2) }), [x, 0, z], Math.atan2(-x * .5, -z)));
  [[-23, -7], [-24, 1.5], [24, -8], [24.5, 1]].forEach(([x, z], i) => town.put(house({ c: P[(i * 2 + 5) % 9], r: Rf[(i + 2) % 5], two: i % 2 }), [x, 0, z], Math.atan2(-x, -z * .3)));
  [['TONY\'S', '#c0322c'], ['SPIN CITY', '#2f8fd8'], ['HIGH TIDE', '#3f9c5a'], ['THE GUTTER', '#6a4a8a'], ['VAPE TAX PAWN', '#e8a020'], ['NAILS', '#e86a9a']].forEach(([n, c], i) => { const x = (i - 2.5) * 8; town.put(house({ c: P[(i * 4 + 1) % 9], r: c, shop: 1, awn: c, w: 6.4, h: 3.4, d: 4.4 }), [x, 0, 24.5], Math.PI); const s = sign(n, c, '#fff8ea', 5.2, .95, { border: 1 }); s.position.set(x, 4.62, 21.85); s.rotation.y = Math.PI; root.add(s); });
  // City Hall
  { const k = new Kit(); k.add(G.raw(9, 4.6, 5), '#efe8da', [0, 2.7, 0]).add(G.raw(10.4, .8, 6.6), '#d8d0be', [0, .4, .4]).add(prism(10, 2, 6.2), '#dcd4c2', [0, 5.1, .4]).add(G.cyl(1.3, 1.5, 1.4, 20), '#efe8da', [0, 7.2, 0]).add(G.dome(1.5, 0, .5), '#4aa8a0', [0, 7.9, 0], [0, 0, 0], 1, 'metal').add(G.cyl(.05, .05, 1.8, 6), '#d8dce0', [0, 10, 0]).add(G.raw(1.2, .7, .04), '#b8a8e8', [.62, 10.5, 0], [0, 0, 0], 1, 'felt'); for (let i = 0; i < 6; i++) k.add(G.cyl(.27, .31, 4, 14), '#fffaf0', [(i - 2.5) * 1.6, 2.8, 3]).add(G.raw(.8, .2, .8), '#fffaf0', [(i - 2.5) * 1.6, 4.9, 3]); for (let i = 0; i < 4; i++) k.add(G.raw(5, .2, .5), '#cfc8ba', [0, .7 - i * .2, 3.9 + i * .45]); k.add(G.raw(1.4, 2.6, .1), '#7a4a26', [0, 2.1, 2.55]); town.put(k, [10.5, 0, -20], -.25);
    const s = sign('CITY HALL (AGAIN)', '#26305e', '#f4e8c0', 6.4, .7); s.position.set(9.62, 5.62, -16.35); s.rotation.y = -.25; root.add(s); }
  // the Lucky Dome, striped
  { const k = new Kit(); k.add(G.cyl(4.4, 4.6, 3, 28), '#7a1c3c', [0, 1.5, 0]); for (let i = 0; i < 16; i++) k.add(new T.SphereGeometry(4.7, 4, 10, i / 16 * 6.2832, 6.2832 / 16, 0, Math.PI / 2), i % 2 ? '#e02a3a' : '#fff4dc', [0, 3, 0], [0, 0, 0], [1, .85, 1], 'gloss'); k.add(G.ball(.5, 14, 10), '#ffd23c', [0, 7.2, 0], [0, 0, 0], 1, 'metal'); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; k.add(G.ball(.15, 8, 6), i % 2 ? '#ffe45c' : '#ff8fb0', [Math.cos(a) * 4.72, 3.05, Math.sin(a) * 4.72], [0, 0, 0], 1, 'glow'); } town.put(k, [31, 0, -10]);
    const s = sign('THE LUCKY DOME', '#ffd23c', '#7a1c3c', 6, 1.1, { border: 1, lit: 1 }); s.position.set(26.4, 3.9, -7.4); s.rotation.y = -1.05; root.add(s); }
  // Lantern Hill, with the Data Center humming underneath
  { const k = new Kit(); k.add(G.ball(11, 26, 14), '#5a9a44', [0, -1.6, 0], [0, 0, 0], [1, .72, .8], 'lawn').add(G.cyl(1.2, 1.4, .7, 16), '#a89a88', [0, 6.5, 0]).add(G.cyl(.16, .2, 2.4, 10), '#6a4a2e', [0, 7.9, 0]).add(G.cyl(.75, .6, 1.5, 6), '#ffd85a', [0, 9.7, 0], [0, 0, 0], 1, 'glow').add(G.cone(1.15, 1, 6), '#c0322c', [0, 10.9, 0]).add(G.cyl(.85, .85, .14, 6), '#5a3a26', [0, 8.95, 0]); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; k.add(G.cyl(.05, .05, 1.5, 5), '#5a3a26', [Math.cos(a) * .72, 9.7, Math.sin(a) * .72]); } [[0, 10.2, .3], [.12, 9.8, -.4], [-.05, 9.35, .35]].forEach(([x, y, r]) => k.add(G.raw(.07, .55, .06), '#2a1a10', [x, y, .72], [0, 0, r]));
    k.add(G.raw(4, 2.6, 1.4), '#8a929c', [2, 1.2, 8]).add(G.raw(2.2, 1.9, .2), '#20262e', [2, 1.05, 8.72]); for (let i = 0; i < 12; i++) k.add(G.raw(.13, .08, .04), i % 3 ? '#6dfff0' : '#ff5a4a', [1.15 + (i % 4) * .55, .6 + Math.floor(i / 4) * .45, 8.84], [0, 0, 0], 1, 'glow'); town.put(k, [-34, 0, -24], .9);
    const s = sign('DO NOT PRESS', '#e02a2a', '#fff', 3.4, .6, { border: 1 }); s.position.set(-26.2, 3, -19.9); s.rotation.y = .9; root.add(s); }
  // water tower and the sign everybody knows
  { const k = new Kit(); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.add(G.cyl(.12, .16, 8, 8), '#8a5a4a', [a * 1.3, 4, b * 1.3], [b * .07, 0, -a * .07]); k.add(G.cyl(2.2, 2.2, 3, 24), '#d8e4e8', [0, 9.4, 0], [0, 0, 0], 1, 'gloss').add(G.cone(2.5, 1.4, 24), '#c0322c', [0, 11.6, 0], [0, 0, 0], 1, 'gloss').add(G.torus(2.3, .1, 28), '#8a5a4a', [0, 7.95, 0], [1.57, 0, 0]); town.put(k, [-13.5, 0, -27]); const s = sign('MISTAKE BAY', '#d8e4e8', '#c0322c', 3.6, .9); s.position.set(-13.2, 9.5, -24.7); root.add(s);
    const b = new Kit(); for (const q of [-1, 1]) b.add(G.raw(.3, 5, .3), '#8a5a34', [q * 3, 2.5, 0]); b.add(G.raw(8.4, 3.6, .3), '#8a5a34', [0, 6, 0]); town.put(b, [17.6, 0, -15], -.7); const t = sign('TEMPORARY\nSINCE DAY 1', '#f4f0e6', '#d8262c', 8, 3.2, { border: 1 }); t.position.set(17.49, 6, -14.86); t.rotation.y = -.7; root.add(t); }
  // Trish's Yukon, parked across three spaces and a flower bed. The Drain Daddies van.
  const car = (c, van) => { const k = new Kit(); k.add(G.box(5, 1.3, 2.2, .25), c, [0, 1.05, 0], [0, 0, 0], 1, 'gloss').add(G.box(van ? 4.4 : 3.3, van ? 1.7 : 1.15, 2.05, .25), c, [van ? -.25 : -.3, van ? 2.3 : 2.1, 0], [0, 0, 0], 1, 'gloss').add(G.box(van ? .9 : 2.9, .75, 2.1, .12), '#1a2430', [van ? 1.3 : -.3, van ? 2.45 : 2.15, 0], [0, 0, 0], 1, 'gloss').add(G.box(.12, .8, 1.8, .06), '#1a2430', [van ? 1.98 : 1.36, van ? 2.4 : 2.12, 0], [0, 0, van ? 0 : .2], 1, 'gloss').add(G.box(5.15, .2, 2.26, .08), '#9aa2aa', [0, .55, 0], [0, 0, 0], 1, 'metal'); for (const x of [-1.5, 1.55]) for (const z of [-1.02, 1.02]) k.add(G.cyl(.48, .48, .3, 20), '#1c1c22', [x, .48, z], [1.57, 0, 0]).add(G.cyl(.24, .24, .32, 14), '#d0d6dc', [x, .48, z], [1.57, 0, 0], 1, 'metal'); for (const z of [-.75, .75]) k.add(G.ball(.18, 12, 8), '#fff6c8', [2.5, 1.15, z], [0, 0, 0], [.5, 1, 1], 'glow').add(G.box(.06, .2, .3, .02), '#e02a2a', [-2.5, 1.2, z], [0, 0, 0], 1, 'gloss'); return k; };
  town.put(car('#fbfbf8', 0), [16.4, 0, 7.2], 2.1); for (let i = 0; i < 10; i++) town.add(G.ball(.16, 8, 6), any(['#ff7fa8', '#ffe45c', '#e84c3d']), [15 + rnd() * 4, .2, 9.4 + rnd() * .8], [0, 0, 0], 1, 'felt');
  town.put(car('#20a0a8', 1), [-15.8, 0, 4.4], 1.1); { const s = sign('DRAIN DADDIES\nWE GO DEEP', '#20a0a8', '#fff', 2.5, 1.1); s.position.set(-14.98, 2.35, 5.0); s.rotation.y = 1.1; root.add(s); }
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + rnd() * .2, r = 28 + rnd() * 14; if (Math.sin(a) * r > 11) continue; town.put(tree(), [Math.cos(a) * r, 0, Math.sin(a) * r], rnd() * 6, .8 + rnd() * .8); }
  [[-15, -9.5], [15.5, -10.5], [-9.5, -12], [6.5, -12.2], [-16.5, 9.4]].forEach(([x, z]) => town.put(tree(), [x, 0, z], rnd() * 6, .8 + rnd() * .3)); [[-14, 11.4], [-5, 11.4], [5, 11.4], [14, 11.4], [-12.6, -8.6], [12.6, -8.6]].forEach(([x, z]) => town.put(lampPost(), [x, 0, z], z > 0 ? 1.57 : -1.57));
  for (let i = 0; i < 150; i++) { const a = rnd() * 6.283, r = 12.6 + rnd() * 12, x = Math.cos(a) * r, z = Math.sin(a) * r * .85; if (z > 5.6 || (Math.abs(x) < 11.6 && Math.abs(z) < 6.2)) continue; if (i % 3) for (let j = 0; j < 4; j++) town.add(G.cone(.045, .34, 4), any(['#5f9c38', '#88c454', '#74b04a']), [x + (rnd() - .5) * .3, .15, z + (rnd() - .5) * .3], [(rnd() - .5) * .5, 0, (rnd() - .5) * .5]); else town.add(G.ball(.09, 8, 6), any(['#fff', '#ffe45c', '#ff8fb0', '#b8a0ff']), [x, .24, z], [0, 0, 0], 1, 'felt').add(G.cyl(.012, .012, .24, 4), '#5f9c38', [x, .12, z]); }

  // ---------- the people filming it ----------
  const studio = new T.Group(); root.add(studio);
  const cast = [], sit = (look, x, y, z, ry, extra) => { const p = Art.puppet(look, 0, 1); p.root.position.set(x, y, z); p.root.rotation.y = ry; p.legs.forEach(l => l.rotation.x = -1.4); p.arms.forEach((a, i) => a.rotation.set(-.8, 0, (i ? 1 : -1) * .25)); studio.add(p.root); const a = Object.assign({ p, ry, seed: rnd() * 9 }, extra); cast.push(a); return a; };
  { const k = new Kit(), red = '#c8303a'; // the couch at home, which is also here
    k.add(G.box(5.4, .7, 1.7, .22), red, [0, .55, 9.3], [0, 0, 0], 1, 'felt').add(G.box(5.4, 1.5, .55, .24), red, [0, 1.2, 10.1], [.1, 0, 0], 1, 'felt'); for (const s of [-1, 1]) k.add(G.box(.6, 1.2, 1.8, .24), red, [s * 2.75, .8, 9.35], [0, 0, 0], 1, 'felt'); for (let i = -1; i < 2; i++) k.add(G.box(1.62, .32, 1.4, .13), '#d84450', [i * 1.66, .98, 9.15], [0, 0, 0], 1, 'felt'); k.add(G.box(1.1, .5, .8, .06), '#a8683a', [3.9, .25, 8.4]).add(G.cyl(.32, .24, .5, 14), '#fff4dc', [3.9, .75, 8.4]); for (let i = 0; i < 14; i++) k.add(G.ball(.09, 7, 5), i % 3 ? '#fff0b8' : '#ffe08a', [3.9 + Math.cos(i * 2.4) * .2, 1.02 + (i % 3) * .05, 8.4 + Math.sin(i * 2.4) * .2], [0, 0, 0], 1, 'felt');
    const camK = () => { const c = new Kit(); for (let i = 0; i < 3; i++) { const a = i * 2.094; c.add(G.cyl(.05, .05, 2.0, 8), '#26262e', [Math.cos(a) * .42, .9, Math.sin(a) * .42], [Math.sin(a) * .42, 0, -Math.cos(a) * -.42], 1, 'metal'); } c.add(G.box(.75, .8, 1.35, .08), '#3a3f4a', [0, 2.15, 0], [0, 0, 0], 1, 'gloss').add(G.cyl(.27, .3, .6, 22), '#1a1a20', [0, 2.15, -.9], [1.57, 0, 0], 1, 'gloss').add(G.cyl(.22, .22, .02, 22), '#7ab8ff', [0, 2.15, -1.21], [1.57, 0, 0], 1, 'gloss').add(G.torus(.38, .09, 20), '#26262e', [0, 2.8, .25], [0, 1.57, 0], 1, 'gloss').add(G.torus(.38, .09, 20), '#26262e', [0, 2.8, -.45], [0, 1.57, 0], 1, 'gloss').add(G.ball(.07, 10, 8), '#ff2a2a', [.25, 2.65, -.6], [0, 0, 0], 1, 'glow'); return c; };
    k.put(camK(), [-5.6, 0, 8], -.35).put(camK(), [6.8, 0, 8.2], .4);
    const desk = new Kit(); desk.add(G.box(4.4, 1.25, 1.3, .08), '#26305e', [0, .62, 0]).add(G.box(4.7, .14, 1.6, .05), '#e0b850', [0, 1.3, 0], [0, 0, 0], 1, 'metal'); for (const s of [-1, 1]) desk.add(G.cyl(.03, .03, .5, 8), '#d8dce0', [s * .9, 1.6, -.4], [.4, 0, 0], 1, 'metal').add(G.ball(.1, 12, 8), '#26262e', [s * .9, 1.85, -.5], [0, 0, 0], 1, 'felt').add(G.cyl(.12, .1, .24, 14), s > 0 ? '#e84c3d' : '#fff', [s * 1.6, 1.48, -.1], [0, 0, 0], 1, 'gloss'); desk.add(G.box(4.8, .16, 4, .04), '#6a4a34', [0, -.02, .9]); for (const s of [-1, 1]) desk.add(G.box(.16, 4.3, .16, .03), '#6a4a34', [s * 2.3, 2.1, 2.2]); desk.add(G.box(5, 1.1, .16, .04), '#123a8c', [0, 3.9, 2.2]); k.put(desk, [-11.2, 0, 8.6], -.5);
    studio.add(k.build()); const s = sign('CHANNEL SIX', '#123a8c', '#ffe45c', 4.6, .9, { lit: 1 }); s.position.set(-12.14, 3.9, 10.45); s.rotation.y = Math.PI - .5; studio.add(s);
    const ap = sign('APPLAUSE', '#d8262c', '#fff', 2.6, .7, { border: 1, lit: 1 }); ap.position.set(-3.1, 3.3, 8.3); ap.rotation.y = Math.PI; studio.add(ap); const pk = new Kit(); pk.add(G.cyl(.05, .07, 3.2, 8), '#26262e', [-3.1, 1.6, 8.4], [0, 0, 0], 1, 'metal').add(G.box(2.8, .9, .14, .04), '#26262e', [-3.1, 3.3, 8.4], [0, 0, 0], 1, 'gloss'); studio.add(pk.build());
    sit(Art.LOOKS.trish, -1.66, .62, 9.1, Math.PI, { key: 'trish' }); sit({ skin: '#9fd08a', top: '#f4b83a', legs: '#5a4636', hair: 'mohawk', hairc: '#e85a98', shoe: '#e84c3d', lid: .2 }, 0, .62, 9.1, Math.PI); sit(Art.LOOKS.vern, 1.66, .62, 9.1, Math.PI);
    sit(Art.LOOKS.hal, -10.7, .42, 9.9, Math.PI - .5, { who: 'HAL' }); sit(Art.LOOKS.nigel, -12.4, .42, 9.0, Math.PI - .5, { who: 'NIGEL' }); }
  root.add(town.build(false));

  // reflections for tins, tubs and eyeballs
  let env = null;
  function reflections(gl) {
    const sc = new T.Scene(), add = (g, c, x, y, z, s) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(s), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m); };
    sc.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying float y; void main(){ y=normalize(position).y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying float y; void main(){ vec3 c=mix(vec3(.30,.24,.18),vec3(.62,.72,.82),smoothstep(-.12,.15,y)); c=mix(c,vec3(.32,.55,.9),smoothstep(.1,.9,y)); gl_FragColor=vec4(c,1.); }' })));
    const q = new T.PlaneGeometry(7, 5); add(q, '#fff0d8', -9, 10, 9, 7); add(q, '#cfe4ff', 11, 6, -4, 2.4); add(new T.PlaneGeometry(14, 1), '#ffe8c8', 0, 9, -9, 4);
    const pm = new T.PMREMGenerator(gl); env = pm.fromScene(sc, .03).texture; pm.dispose(); return env;
  }

  // ---------- time of day ----------
  const K = { day: ['#2f8fdc', '#8fd0ee', '#ffe9c4', '#cfe6ee'], dusk: ['#4a3a8a', '#f0806a', '#ffc46a', '#e89a80'], night: ['#0a0c2c', '#241c58', '#5a3a86', '#2c2458'] }, tmp = new T.Color(), tmp2 = new T.Color();
  const blend = (i, t, out) => t < .5 ? out.set(K.day[i]).lerp(tmp2.set(K.dusk[i]), t * 2) : out.set(K.dusk[i]).lerp(tmp2.set(K.night[i]), t * 2 - 1);
  function update(t, tod, dim, booth) {
    blend(0, tod, skyU.top.value); blend(1, tod, skyU.mid.value); blend(2, tod, skyU.low.value); skyU.night.value = Math.max(0, tod * 1.6 - .6); const d = dim < 1 ? .45 : 1; for (const k of ['top', 'mid', 'low']) skyU[k].value.multiplyScalar(d);
    MAT.window.color.setScalar((.72 + tod * .95) * (dim < 1 ? .4 : 1));
    for (const g of hang) { g.position.x = g.userData.x + Math.sin(t * g.userData.sp) * 1.4; g.rotation.z = Math.sin(t * g.userData.sp * 2) * .03; }
    sunM.position.set(-24 + tod * 8, 30 - tod * 34, -34); sunM.lookAt(0, 2, 0); sunM.rotateZ(Math.sin(t * .4) * .06); sunM.visible = tod < .8; moonM.position.set(22, -14 + Math.min(1, tod * 1.25) * 42, -36); moonM.lookAt(0, 2, 0); moonM.visible = tod > .4;
    for (const a of cast) { const q = a.p, talk = booth && a.who && booth.includes(a.who), s = Math.sin(t * 1.4 + a.seed); q.head.rotation.x = talk ? -Math.abs(Math.sin(t * 15)) * .45 : -.03; q.root.rotation.y = a.ry + s * .12; q.body.position.y = Math.abs(Math.sin(t * (talk ? 9 : 2) + a.seed)) * .03; if (q.lids) q.lids.rotation.x = Math.sin(t * .9 + a.seed * 3) > .985 ? 1.4 : q.look.lid; if (q.pupils) q.pupils.position.x = q.px.x + s * .025; if (talk) q.arms[0].rotation.x = -1.2 + Math.sin(t * 8) * .4; }
    return blend(3, tod, tmp).multiplyScalar(d);
  }
  return { root, studio, seats(keys) { for (const a of cast) if (a.key) a.p.root.visible = !keys.includes(a.key); }, update, reflections, sky };
})();
