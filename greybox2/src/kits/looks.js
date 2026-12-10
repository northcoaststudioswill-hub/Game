/* LOOKS: a smooth body made from a few numbers, worn over a greybox skeleton. Every joint still drives it, so all the
   moves, emotes, ragdolls and stretches work as before. A look is plain data, so it lives in the game file and travels
   between games:

     "hero": { "body": "man", ..., "look": { ... } }   ·   "cast": { "docker": { ..., "look": { ... } } }

   A look has layers, as a character artist works: the skeleton's proportions (body, height, headsTall, legs, arms,
   shoulders, hips), the masses (build, muscle, fat, shape: round | square | triangle, and parts: neck, chest, belly,
   waist, thighs, calves, upperArms, forearms, hands, feet), the face (jaw, chin, cheeks, brow, eyes, eyeSpacing, nose,
   noseWidth, mouth, lips, ears, eyeColor, expression), hair (style, color, beard), clothes (top, bottom, shoes, sleeves),
   colours (skin, top, under, bottom, shoes) and style (shading: toon | smooth, outline). Missing values take defaults.
   kit.applyLook(c, look) puts one on (and reshapes the skeleton to match), kit.look(c), kit.defaultLook(),
   kit.lookDesign(look) -> a cast design, kit.skinView('skin' | 'skeleton' | 'both') (also the minus key). The brief reader and the
   library are below the body. */
GB.module('looks', { needs: ['render', 'character', 'rig', 'hero', 'ui', 'input'], uses: ['cast'] }, (gb) => {
  const { scene } = gb.render, V = (x, y, z) => new T.Vector3(x, y, z);
  const DEFAULT = {
    v: 1, name: 'Character', body: 'woman', height: 1.7, headsTall: 7.5, legs: 1, arms: 1, shoulders: 1, hips: 1,
    build: 0.5, muscle: 0.35, fat: 0.3, shape: 'round',
    parts: { neck: 1, chest: 1, belly: 1, waist: 1, thighs: 1, calves: 1, upperArms: 1, forearms: 1, hands: 1, feet: 1 },
    face: { jaw: 1, chin: 1, cheeks: 1, brow: 1, eyes: 1, eyeSpacing: 1, nose: 1, noseWidth: 1, mouth: 1, lips: 1, ears: 1, eyeColor: '#4a3426', expression: 'calm' },
    hair: { style: 'short', color: '#3b2a20', beard: 'none' },
    clothes: { top: 'tee', bottom: 'pants', shoes: 'shoes', sleeves: 'short' },
    colors: { skin: '#c8956c', top: '#3d6fb0', under: '#e9e4da', bottom: '#2f3540', shoes: '#2a211c' },
    style: { shading: 'toon', outline: true }, motion: 'normal'
  };
  const HAIR = ['bald', 'buzz', 'short', 'long', 'bun', 'ponytail', 'spiky', 'curly', 'afro', 'mohawk'];
  const BEARDS = ['none', 'stubble', 'goatee', 'mustache', 'full'];
  const TOPS = ['none', 'tank', 'tee', 'shirt', 'hoodie', 'jacket', 'coat', 'dress'];
  const BOTTOMS = ['none', 'shorts', 'pants', 'skirt'];
  const SHOES = ['none', 'shoes', 'boots'];
  const SLEEVES = ['none', 'short', 'rolled', 'long'];
  const SHAPES = ['round', 'square', 'triangle'];
  const clone = (o) => JSON.parse(JSON.stringify(o));
  function full(look) {   // a complete look: the defaults with this one on top, one level deep
    const L = Object.assign(clone(DEFAULT), look ? clone(look) : {});
    for (const k of ['parts', 'face', 'hair', 'clothes', 'colors', 'style']) L[k] = Object.assign({}, DEFAULT[k], (look && look[k]) || {});
    return L;
  }
  const num = (v, lo, hi) => Math.max(lo, Math.min(hi, +v || 0));

  // ---- the skeleton for a look: its proportions; the head's size solved from heads tall
  function rigCfg(look) {
    const L = full(look), base = gb.rig.BODIES[L.body] ? L.body : 'woman', B = gb.rig.BODIES[base];
    const cfg = { body: base, height: num(L.height, 0.6, 2.6), build: num(L.build, 0, 1), shoulder: B.shoulder * num(L.shoulders, 0.6, 1.6),
      pelvisSide: B.pelvisSide * num(L.hips, 0.6, 1.6), hipX: B.hipX * num(L.hips, 0.6, 1.6), armK: B.armK * num(L.arms, 0.75, 1.3),
      spineK: B.spineK / Math.pow(num(L.legs, 0.7, 1.4), 1.3), movement: L.motion || B.movement, headK: 1 };
    const want = cfg.height / num(L.headsTall, 2.5, 10);
    for (let i = 0; i < 5; i++) { const s = gb.rig.humanoid(cfg).scale; cfg.headK = num(want / (0.235 * s), 0.6, 2.2); }
    return cfg;
  }

  // ---- building the mesh: tubes of rings along joint chains, each vertex weighted to the joints that move it
  function Builder(rest) {
    const B = { pos: [], col: [], si: [], sw: [], idx: [], ol: [], bones: [], boneIx: {} };
    B.bone = (n) => (B.boneIx[n] !== undefined ? B.boneIx[n] : (B.bones.push(n), (B.boneIx[n] = B.bones.length - 1)));
    B.vert = (p, color, weights, outline) => {
      B.pos.push(p.x, p.y, p.z); B.col.push(color.r, color.g, color.b);
      let ws = weights.filter((w) => w[1] > 0.001 && rest[w[0]]); if (!ws.length) ws = [[weights[0][0], 1]];
      ws.sort((a, b) => b[1] - a[1]); ws = ws.slice(0, 4);
      const tot = ws.reduce((t, w) => t + w[1], 0);
      for (let i = 0; i < 4; i++) { B.si.push(ws[i] ? B.bone(ws[i][0]) : 0); B.sw.push(ws[i] ? ws[i][1] / tot : 0); }
      B.ol.push(outline ? 1 : 0);
      return B.pos.length / 3 - 1;
    };
    B.tri = (a, b, c) => B.idx.push(a, b, c);
    return B;
  }
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // stations: [[k, rx, rzF, rzB, dz?, dx?], ...] keyed by position along the chain (segment index + t); smooth between
  const pad6 = (q) => [q[0], q[1], q[2], q[3], q[4] || 0, q[5] || 0];
  function station(S0, k) {
    const S = S0.map(pad6);
    if (k <= S[0][0]) return S[0];
    for (let i = 0; i < S.length - 1; i++) {
      const a = S[i], b = S[i + 1];
      if (k <= b[0]) { const t = (k - a[0]) / (b[0] - a[0] || 1), u = (1 - Math.cos(t * Math.PI)) / 2; return a.map((v, j) => (j === 0 ? k : (v || 0) + ((b[j] || 0) - (v || 0)) * u)); }
    }
    return S[S.length - 1];
  }
  /* A tube along points P (rest, rig space) with segment i driven by joint nodes[i]. opts: stations, segs, front (the
     cross-section's "front" direction), n (superellipse power), color(k, front, side, p) -> THREE.Color, caps
     ('round' at either end), extra(k, p, w) to add weights, keep(k, f, s) to drop faces, inflate(k, f, s) -> radius
     factor, ds (ring spacing), outline. Returns the rings for anyone placing things on the surface. */
  function tube(Bd, P, nodes, o) {
    const segs = o.segs || 16, front = o.front || V(0, 0, 1), n = o.n || 2.2;
    const lens = []; let L = 0;
    for (let i = 0; i < P.length - 1; i++) { const l = P[i].distanceTo(P[i + 1]); lens.push(l); L += l; }
    const ds = o.ds || 0.012, rings = [];
    const at = (s) => { let i = 0; while (i < lens.length - 1 && s > lens[i]) { s -= lens[i]; i++; } return { i, t: Math.min(1, s / (lens[i] || 1)) }; };
    const weightsAt = (i, t) => {
      const w = [[nodes[i], 1]];
      if (t > 0.72 && nodes[i + 1]) { const k = (t - 0.72) / 0.28 * 0.5; w[0][1] = 1 - k; w.push([nodes[i + 1], k]); }
      else if (t > 0.72 && o.endNode) { const k = (t - 0.72) / 0.28 * 0.5; w[0][1] = 1 - k; w.push([o.endNode, k]); }
      if (t < 0.28 && i > 0) { const k = (0.28 - t) / 0.28 * 0.5; w[0][1] = 1 - k; w.push([nodes[i - 1], k]); }
      return w;
    };
    const dirAt = (i, t) => {   // smoothed along the chain, so a ring turns gradually through a bent joint
      const d = P[i + 1].clone().sub(P[i]).normalize();
      if (t < 0.25 && i > 0) d.lerp(P[i].clone().sub(P[i - 1]).normalize(), (0.25 - t) / 0.5).normalize();
      if (t > 0.75 && i < P.length - 2) d.lerp(P[i + 2].clone().sub(P[i + 1]).normalize(), (t - 0.75) / 0.5).normalize();
      return d;
    };
    const ringAt = (s, scale, push) => {
      const { i, t } = at(s), k = i + t, c = P[i].clone().lerp(P[i + 1], t), T0 = dirAt(i, t);
      const F = front.clone().sub(T0.clone().multiplyScalar(front.dot(T0))).normalize(), Sd = new T.Vector3().crossVectors(T0, F).normalize();   // one handedness for every tube, so all face outward
      const st = station(o.stations, k), w = weightsAt(i, t), out = [];
      for (let j = 0; j < segs; j++) {
        const a = j / segs * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 2 / n), sz = Math.sign(sa) * Math.pow(Math.abs(sa), 2 / n);
        const inf = o.inflate ? o.inflate(k, sa, ca) : 1;
        const rx = st[1] * scale * inf, rz = (sa >= 0 ? st[2] : st[3]) * scale * inf;
        const p = c.clone().addScaledVector(Sd, sx * rx + (st[5] || 0)).addScaledVector(F, sz * rz + (st[4] || 0)).addScaledVector(T0, push || 0);
        const ww = w.map((q) => q.slice()); if (o.extra) o.extra(k, p, ww);
        out.push(Bd.vert(p, o.color(k, sa, ca, p), ww, o.outline !== false));
      }
      return { k, ids: out, c, st };
    };
    const capRings = (s, sign) => { const r = []; for (let q = 1; q <= 4; q++) { const a = q / 5 * Math.PI / 2, st = station(o.stations, at(s).i + at(s).t); r.push(ringAt(s, Math.cos(a), sign * Math.sin(a) * Math.min(st[1], st[2]) * (o.capK || 0.9))); } return r; };
    if (o.caps && o.caps[0] === 'round') rings.push(...capRings(0, -1).reverse());
    const n0 = Math.max(2, Math.ceil(L / ds));
    for (let q = 0; q <= n0; q++) rings.push(ringAt(q / n0 * L * 0.9999, 1, 0));
    if (o.caps && o.caps[1] === 'round') rings.push(...capRings(L * 0.9999, 1));
    for (let r = 0; r < rings.length - 1; r++) {
      const A = rings[r].ids, Bq = rings[r + 1].ids;
      for (let j = 0; j < segs; j++) {
        const j2 = (j + 1) % segs;
        if (o.keep) { const a = (j + 0.5) / segs * Math.PI * 2; if (!o.keep((rings[r].k + rings[r + 1].k) / 2, Math.sin(a), Math.cos(a))) continue; }
        Bd.tri(A[j], Bq[j], A[j2]); Bd.tri(A[j2], Bq[j], Bq[j2]);
      }
    }
    const close = (ring, pt, flip) => { const ids = ring.ids, c = Bd.vert(pt, o.color(ring.k, 0, 1, pt), [[nodes[Math.min(nodes.length - 1, Math.floor(ring.k))], 1]], o.outline !== false); for (let j = 0; j < segs; j++) { const j2 = (j + 1) % segs; if (flip) Bd.tri(ids[j], ids[j2], c); else Bd.tri(ids[j2], ids[j], c); } };
    if (o.caps) {
      const f = rings[0], l = rings[rings.length - 1];
      if (o.caps[0]) close(f, f.c.clone().addScaledVector(dirAt(0, 0), o.caps[0] === 'round' ? -Math.min(f.st[1], f.st[2]) * 0.9 * 0.05 : 0), false);
      if (o.caps[1]) close(l, l.c.clone(), true);
    }
    return rings;
  }
  // a small ellipsoid (eyes, nose, ears, brows, buns), all on one joint
  function blob(Bd, c, r, color, node, opts) {
    opts = opts || {};
    const seg = opts.seg || 10, ring = opts.ring || 7, q = opts.q || new T.Quaternion(), ids = [];
    for (let i = 0; i <= ring; i++) {
      const th = i / ring * Math.PI, row = [];
      for (let j = 0; j < seg; j++) {
        const ph = j / seg * Math.PI * 2;
        const p = V(Math.sin(th) * Math.cos(ph) * r[0], Math.cos(th) * r[1], Math.sin(th) * Math.sin(ph) * r[2]).applyQuaternion(q).add(c);
        row.push(Bd.vert(p, color, typeof node === 'string' ? [[node, 1]] : node, !!opts.outline));
      }
      ids.push(row);
    }
    for (let i = 0; i < ring; i++) for (let j = 0; j < seg; j++) { const j2 = (j + 1) % seg; Bd.tri(ids[i][j], ids[i][j2], ids[i + 1][j]); Bd.tri(ids[i][j2], ids[i + 1][j2], ids[i + 1][j]); }
  }

  // ---- the body
  const COL = (h) => new T.Color(h);
  function bodyGeometry(c, look) {
    const L = full(look), spec = c.spec, Hb = spec.body, W = spec.W, hK = spec.headK || 1, defs = spec.defs;
    const rest = {}; for (const d of defs) rest[d.name] = V(...d.p).add(d.parent ? rest[d.parent] : V(0, 0, 0));
    const Bd = Builder(rest), R = (n) => rest[n].clone();
    const Pp = L.parts, F = L.face, Cl = L.clothes, Cc = L.colors, woman = Hb.body === 'woman' || (Hb.body === 'child' && L.body === 'woman');
    const fat = num(L.fat, 0, 1), mus = num(L.muscle, 0, 1), girth = 0.86 + 0.28 * num(L.build, 0, 1);
    const nPow = { round: 2.15, square: 3.1, triangle: 2.5 }[L.shape] || 2.2;
    const tri = L.shape === 'triangle' ? 1 : 0, sq = L.shape === 'square' ? 1 : 0;
    const skin = COL(Cc.skin), top = COL(Cc.top), under = COL(Cc.under), bottom = COL(Cc.bottom), shoes = COL(Cc.shoes), hairC = COL(L.hair.color);
    const topOn = Cl.top !== 'none', open = ['jacket', 'coat', 'hoodie'].includes(Cl.top) && Cl.top !== 'hoodie' ? 1 : 0;
    const sleeve = Cl.top === 'none' || Cl.top === 'tank' ? 'none' : (['jacket', 'coat', 'hoodie'].includes(Cl.top) && Cl.sleeves === 'short' ? 'long' : Cl.sleeves);
    const dress = Cl.top === 'dress', bottomOn = Cl.bottom !== 'none' && !dress;
    const waistY = rest.spine1.y - 0.02;
    // torso: crotch to the base of the neck
    const shX = rest.shoulderL.x, hipW = (Hb.pelvisSide + Hb.hipX) * W + 0.068 + 0.025 * fat;
    const waistW = hipW * (woman ? 0.72 : 0.82) * (1 + 0.22 * fat - 0.08 * mus) * Pp.waist, chestW = (woman ? 0.142 : 0.158) * Math.sqrt(girth) * (1 + 0.08 * mus + 0.06 * fat) * (1 + 0.08 * tri) * Math.sqrt(Pp.chest), chestD = Math.pow(Pp.chest, 0.8) * Math.sqrt(girth);
    const belly = 0.075 * girth * (1 + 0.6 * fat) * Pp.belly, bust = woman ? 0.022 : 0;
    const tP = [R('pelvis').add(V(0, -0.1, -0.005)), R('pelvis'), R('spine1'), R('spine2'), R('spine3'), R('spine4'), R('neck')];
    const tS = [
      [0, hipW * 0.72, 0.07, 0.078], [1, hipW, 0.08, 0.1 * (1 + 0.3 * fat), 0, 0], [1.5, hipW * 0.97, 0.078 + 0.01 * fat, 0.088],
      [2, waistW, belly, 0.074], [3, chestW * 0.95, (0.088 + 0.01 * mus + 0.012 * fat) * chestD, 0.082 * Math.sqrt(chestD)], [3.9, chestW, (0.097 + 0.012 * mus) * chestD + bust, 0.086 * Math.sqrt(chestD), bust * 0.4],
      [4.6, Math.max(chestW, shX - 0.03), 0.085 + bust * 0.5, 0.085], [5.2, shX - 0.045 + 0.008 * mus, 0.066, 0.076], [5.5, shX - 0.08, 0.056, 0.066], [5.78, 0.1 + 0.02 * mus, 0.05, 0.06], [6, 0.052 * Pp.neck * (1 + 0.25 * mus), 0.045, 0.05]];
    const torsoColor = (k, f, s, p) => {
      const y = p.y, upper = y > waistY;
      if (dress) return (f > 0.3 && Math.abs(p.x) < 0.05 && k > 5.2) ? skin : top;
      if (upper && topOn) {
        if (Cl.top === 'tank' && k > 4.7 && Math.abs(p.x) > 0.085) return skin;
        if (k > 5.55 && Cl.top !== 'hoodie' && Cl.top !== 'coat' && f > 0.2 && Math.abs(p.x) < 0.045 + 0.02 * open) return open ? under : skin;
        if (open && f > 0.25 && Math.abs(p.x) < 0.035 + 0.01 * (k - 2)) return under;
        return top;
      }
      if (!upper && bottomOn) return bottom;
      if (!upper && topOn && (Cl.top === 'coat')) return top;
      return upper ? skin : (bottomOn ? bottom : skin);
    };
    const clothInflate = (on, k) => (on ? (k ? k : 1.035) : 1);
    tube(Bd, tP, ['pelvis', 'pelvis', 'spine1', 'spine2', 'spine3', 'spine4'], {
      stations: tS, segs: 30, n: nPow, caps: [true, false], color: torsoColor,
      inflate: (k) => clothInflate((k > 2 && topOn) || (k <= 2 && (bottomOn || dress)), Cl.top === 'coat' || Cl.top === 'jacket' ? (k > 2 ? 1.06 : 1.03) : 1.03),
      extra: (k, p, w) => {   // the top of the shoulders rides the collar bones
        const side = p.x > 0 ? 'L' : 'R', f = sstep(0.06, shX, Math.abs(p.x)) * sstep(4.3, 5.2, k) * 0.75;
        if (f > 0) { for (const q of w) q[1] *= 1 - f; w.push(['clavicle' + side, f * 0.6], ['scapula' + side, f * 0.4]); }
      } });
    // neck
    tube(Bd, [R('neck').add(V(0, -0.05, -0.005)), R('neck'), R('head').add(V(0, 0.04 * hK, 0))], ['spine4', 'neck'], {
      stations: [[0, 0.055 * Pp.neck * (1 + 0.3 * mus), 0.05, 0.055], [1, 0.047 * Pp.neck * (1 + 0.3 * mus), 0.045, 0.048], [2, 0.044 * Pp.neck, 0.045, 0.045]],
      segs: 16, color: (k, f, s, p) => (Cl.top === 'hoodie' && k < 0.6 ? top : skin), endNode: 'head' });
    // arms, hands and fingers
    for (const [S, sgn] of [['L', 1], ['R', -1]]) {
      const ua = Pp.upperArms * girth * (1 + 0.28 * mus + 0.18 * fat), fa = Pp.forearms * girth * (1 + 0.22 * mus + 0.08 * fat), delt = 0.9 + 0.3 * mus + 0.12 * tri + 0.08 * sq;
      const aP = [R('shoulder' + S).add(V(-sgn * 0.06, -0.012, 0)), R('shoulder' + S), R('elbow' + S), R('forearm' + S), R('wrist' + S)];
      const sleeveK = { none: -1, short: 1.45, rolled: 1.97, long: 3.9 }[sleeve];
      tube(Bd, aP, ['scapula' + S, 'shoulder' + S, 'elbow' + S, 'forearm' + S], {
        stations: [[0, 0.046 * delt, 0.05 * delt, 0.05 * delt], [1, 0.05 * delt, 0.052 * delt, 0.052 * delt], [1.35, 0.043 * ua, 0.046 * ua, 0.045 * ua], [1.88, 0.034, 0.034, 0.036],
          [2.2, 0.036 * fa, 0.035 * fa, 0.034 * fa], [3, 0.028 * fa, 0.026 * fa, 0.026 * fa], [4, 0.018, 0.027, 0.025]],
        segs: 14, n: 2.2, caps: [true, false], endNode: 'wrist' + S,
        color: (k) => (k < sleeveK ? top : skin), inflate: (k) => clothInflate(k < sleeveK, ['jacket', 'coat'].includes(Cl.top) ? 1.08 : 1.04) });
      const hk = Pp.hands;
      const knuck = R('middle1' + S);
      tube(Bd, [R('wrist' + S), R('hand' + S), knuck], ['wrist' + S, 'hand' + S], {
        stations: [[0, 0.017 * hk, 0.026 * hk, 0.025 * hk], [1, 0.02 * hk, 0.041 * hk, 0.04 * hk], [2, 0.016 * hk, 0.044 * hk, 0.043 * hk]],
        segs: 12, n: 2.6, caps: [false, 'round'], color: () => skin, endNode: 'middle1' + S });
      for (const f of ['index', 'middle', 'ring', 'pinky', 'thumb']) {
        const th = f === 'thumb', r0 = (th ? 0.012 : 0.0095) * hk;
        const fP = [R(f + '1' + S).add(th ? V(0, 0.008, -0.008) : V(0, 0.012, 0)), R(f + '2' + S), R(f + '3' + S), R(f + 'Tip' + S)];
        tube(Bd, fP, [f + '1' + S, f + '2' + S, f + '3' + S], { stations: [[0, r0, r0, r0], [3, r0 * 0.78, r0 * 0.78, r0 * 0.78]], segs: 7, ds: 0.008, caps: [false, 'round'], color: () => skin, outline: false });
      }
      // legs and feet
      const th = Pp.thighs * girth * (1 + 0.2 * mus + 0.3 * fat) * (woman ? 1.06 : 1), cf = Pp.calves * girth * (1 + 0.25 * mus + 0.12 * fat);
      const lP = [R('hip' + S).add(V(-sgn * 0.012, 0.075, 0)), R('hip' + S), R('knee' + S), R('ankle' + S)];
      const pantK = !bottomOn ? -1 : { shorts: 1.55, pants: 3.2, skirt: -1 }[Cl.bottom], bootK = Cl.shoes === 'boots' ? 2.5 : 9;
      tube(Bd, lP, ['pelvis', 'hip' + S, 'knee' + S], {
        stations: [[0, 0.082 * th, 0.085 * th, 0.09 * th], [1, 0.085 * th, 0.085 * th, 0.092 * th], [1.5, 0.068 * th, 0.07 * th, 0.072 * th], [1.92, 0.05, 0.052, 0.05],
          [2, 0.047, 0.05, 0.047], [2.3, 0.05 * cf, 0.045 * cf, 0.062 * cf, -0.006], [2.82, 0.032, 0.033, 0.035], [3, 0.029, 0.031, 0.031]],
        segs: 16, n: 2.15, caps: [false, 'round'], endNode: 'ankle' + S,
        color: (k) => (k >= bootK ? shoes : k < pantK ? bottom : (k < 1.3 && (dress || Cl.bottom === 'skirt')) ? (dress ? top : bottom) : skin), inflate: (k) => (k >= bootK ? 1.12 : clothInflate(k < pantK, 1.04)),
        extra: (k, p, w) => { if (k < 0.6) { const f = (0.6 - k) / 0.6 * 0.5; for (const q of w) q[1] *= 1 - f; w.push(['pelvis', f]); } } });
      const fk = Pp.feet, shoeK = Cl.shoes === 'none' ? 1 : 1.12, footC = Cl.shoes === 'none' ? skin : shoes;
      const fP = [R('heel' + S).add(V(0, 0.022, -0.012)), R('ankle' + S).add(V(0, -0.045, 0.03)), R('foot' + S).add(V(0, 0.003, 0)), R('foot' + S).add(V(0, -0.002, 0.07 * fk))];
      tube(Bd, fP, ['ankle' + S, 'ankle' + S, 'foot' + S], {
        stations: [[0, 0.03 * fk * shoeK, 0.032 * shoeK, 0.026], [1, 0.036 * fk * shoeK, 0.042 * shoeK, 0.028], [2, 0.043 * fk * shoeK, 0.024 * shoeK, 0.026], [3, 0.036 * fk * shoeK, 0.018 * shoeK, 0.024]],
        segs: 14, n: 2.6, front: V(0, 1, 0), caps: ['round', 'round'], color: () => footC });
    }
    // skirts and coat tails: an open cone from the waist that follows the hips
    if (Cl.bottom === 'skirt' || dress || Cl.top === 'coat') {
      const len = Cl.top === 'coat' && !dress && Cl.bottom !== 'skirt' ? 0.33 : 0.42, col = Cl.bottom === 'skirt' && !dress ? bottom : top;
      tube(Bd, [V(0, waistY, rest.pelvis.z), V(0, rest.pelvis.y - len, rest.pelvis.z - 0.01)], ['pelvis'], {
        stations: [[0, waistW * 1.07, belly * 1.06, 0.08], [0.3, hipW * 1.12 + 0.01, 0.1, 0.12], [0.6, hipW * 1.18 + 0.03, 0.12, 0.14], [1, hipW * 1.28 + 0.05, 0.15, 0.16]], segs: 22, color: () => col,
        keep: Cl.top === 'coat' && !dress ? (k, f, s) => !(f > 0.9 && k > 0.4) : null,
        extra: (k, p, w) => { const side = p.x > 0 ? 'L' : 'R', f = sstep(0.2, 1, k) * sstep(0, 0.12, Math.abs(p.x)) * 0.6; if (f > 0) { w[0][1] = 1 - f; w.push(['hip' + side, f]); } } });
    }
    if (Cl.top === 'hoodie') blob(Bd, R('neck').add(V(0, 0.0, -0.075)), [0.085, 0.06, 0.045], top, [['spine4', 0.7], ['neck', 0.3]], { outline: true });
    headGeometry(Bd, R, L, hK, { skin, hairC });
    return Bd;
  }
  // ---- the head: an egg along the face, with features placed on its surface
  function headGeometry(Bd, R, L, hK, C) {
    const F = L.face, base = R('head'), len = 0.235 * hK, jaw = num(F.jaw, 0.6, 1.5), chin = num(F.chin, 0.6, 1.5), ch = num(F.cheeks, 0.6, 1.5);
    const crown = base.clone().add(V(0, 0.2 * hK, -0.005)), chinP = base.clone().add(V(0, -0.035 * hK - 0.012 * (chin - 1), 0.03 * hK + 0.01 * (chin - 1)));
    const S = [[0, 0.036 * jaw * hK, 0.03 * hK, 0.03 * hK, 0.004], [0.17, 0.06 * jaw * hK, 0.074 * hK, 0.052 * hK, 0.016 * hK], [0.38, 0.071 * ch * hK, 0.088 * hK, 0.08 * hK, 0.006 * hK],
      [0.62, 0.075 * hK, 0.09 * hK, 0.1 * hK, -0.008 * hK], [0.82, 0.068 * hK, 0.074 * hK, 0.09 * hK, -0.012 * hK], [0.93, 0.052 * hK, 0.054 * hK, 0.068 * hK, -0.012 * hK], [1, 0.022 * hK, 0.022 * hK, 0.026 * hK, -0.01 * hK]];
    const axis = crown.clone().sub(chinP), up = axis.clone().normalize();
    const H = [chinP, crown], stubble = L.hair.beard === 'stubble' ? C.skin.clone().lerp(C.hairC, 0.35) : null;
    tube(Bd, H, ['head'], { stations: S, segs: 24, n: 2.1, caps: ['round', 'round'], capK: 0.6,
      color: (k, f, s) => (stubble && k < 0.3 && f > -0.2 ? stubble : L.hair.style === 'buzz' && hairCovers(k, f, 0.04) ? C.skin.clone().lerp(C.hairC, 0.75) : C.skin) });
    const surf = (u, x, out) => {   // a point on the face at height u (0 chin, 1 crown), x across, pushed out by `out`
      const st = station(S, u), c = chinP.clone().addScaledVector(axis, u);
      const xr = Math.max(-0.98, Math.min(0.98, x / st[1])), z = st[2] * Math.sqrt(1 - xr * xr) + (st[4] || 0);
      return c.add(V(x, 0, z + (out || 0)));
    };
    const eyes = num(F.eyes, 0.6, 1.6), sp = num(F.eyeSpacing, 0.7, 1.4), eyeU = 0.48, white = COL('#f4f1ea'), iris = COL(F.eyeColor || '#4a3426');
    const browC = C.hairC.clone().lerp(COL('#000000'), 0.2), expr = F.expression || 'calm';
    for (const s of [1, -1]) {
      const ex = s * 0.032 * sp * hK, e = surf(eyeU, ex, -0.0075 * hK), r = 0.0135 * eyes * hK;
      blob(Bd, e, [r, r * (expr === 'tired' ? 0.62 : 0.9), r * 0.85], white, 'head', { seg: 10, ring: 6 });
      blob(Bd, e.clone().add(V(0, 0, r * 0.66)), [r * 0.55, r * 0.58, r * 0.32], iris, 'head', { seg: 8, ring: 5 });
      const tilt = { angry: -0.35, sad: 0.35, worried: 0.3, happy: 0.1 }[expr] || 0;
      const b = surf(eyeU + 0.085 + 0.02 * (num(F.brow, 0.5, 1.6) - 1), s * 0.033 * sp * hK, 0.002);
      blob(Bd, b, [0.019 * hK, 0.0045 * hK * num(F.brow, 0.6, 1.8), 0.008 * hK], browC, 'head', { seg: 8, ring: 4, q: new T.Quaternion().setFromAxisAngle(V(0, 0, 1), s * tilt) });
      const ear = surf(0.45, s * (station(S, 0.45)[1] - 0.003 * hK), 0);
      ear.z = base.z - 0.005;
      blob(Bd, ear, [0.008 * hK, 0.026 * num(F.ears, 0.6, 1.6) * hK, 0.017 * num(F.ears, 0.6, 1.6) * hK], C.skin.clone().multiplyScalar(0.94), 'head', { seg: 8, ring: 6, outline: true });
    }
    if (F.brow > 1.15) blob(Bd, surf(eyeU + 0.075, 0, -0.002), [0.055 * hK, 0.012 * hK, 0.014 * hK], C.skin, 'head', { seg: 10, ring: 5 });   // a heavy brow ridge
    const nz = num(F.nose, 0.5, 1.8), nw = num(F.noseWidth, 0.5, 1.8);
    blob(Bd, surf(0.4, 0, -0.004), [0.011 * nw * hK, 0.023 * nz * hK, 0.013 * nz * hK], C.skin.clone().multiplyScalar(0.96), 'head', { seg: 10, ring: 7, q: new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -0.2), outline: true });
    for (const s of [1, -1]) blob(Bd, surf(0.335, s * 0.01 * nw * hK, -0.003), [0.008 * nw * hK, 0.007 * hK, 0.008 * hK], C.skin.clone().multiplyScalar(0.96), 'head', { seg: 8, ring: 5 });   // the nostrils' wings
    const mw = num(F.mouth, 0.6, 1.6), lips = C.skin.clone().lerp(COL('#8e3a40'), 0.6), smile = { happy: 0.18, sad: -0.15, angry: -0.05 }[expr] || 0;
    for (const s of [1, -1]) blob(Bd, surf(0.235 + smile * 0.04, s * 0.011 * mw * hK, -0.001), [0.015 * mw * hK, 0.0058 * num(F.lips, 0.5, 1.8) * hK, 0.0085 * hK], lips, 'head',
      { seg: 8, ring: 4, q: new T.Quaternion().setFromAxisAngle(V(0, 0, 1), s * smile) });
    hairGeometry(Bd, chinP, axis, S, L, hK, C.hairC, surf);
  }
  // where hair grows: down to the nape at the back, a hairline at the front, above the ears at the sides
  const hairCovers = (u, f, lower) => u > 0.27 + 0.42 * Math.pow((f + 1) / 2, 1.3) - (lower || 0);
  function hairGeometry(Bd, chinP, axis, S, L, hK, hairC, surf) {
    const st = L.hair.style, BIG = { short: 1.07, long: 1.07, bun: 1.06, ponytail: 1.06, spiky: 1.07, curly: 1.22, afro: 1.42, mohawk: 1.0 }[st];
    const node = 'head', crown = chinP.clone().add(axis);
    if (BIG) {
      const Sx = S.map((q) => [q[0], q[1] * BIG, q[2] * BIG, q[3] * BIG * (st === 'afro' ? 1.05 : 1), q[4]]);
      const keep = st === 'mohawk' ? (k, f, s) => k > 0.35 && Math.abs(s) < 0.22 && f < 0.6
        : st === 'afro' || st === 'curly' ? (k, f) => hairCovers(k, f, 0.05) : (k, f) => hairCovers(k, f, -0.01);
      const mohawk = st === 'mohawk';
      tube(Bd, [chinP.clone().addScaledVector(axis, 0.22), crown.clone().addScaledVector(axis, mohawk ? 0.04 : 0)], [node], {
        stations: Sx.filter((q) => q[0] >= 0.17).map((q) => [(q[0] - 0.22) / 0.78, q[1] * (mohawk ? 1.1 : 1), q[2] * (mohawk ? 1.16 : 1), q[3] * (mohawk ? 1.18 : 1), q[4]]),
        segs: 36, n: st === 'afro' ? 2 : 2.15, caps: [false, 'round'], capK: 0.6, color: () => hairC, keep: (k, f, s) => keep(0.22 + k * 0.78, f, s) });
      if (st === 'short' || st === 'spiky') blob(Bd, surf(0.74, 0, 0.004), [0.06 * hK, 0.022 * hK, 0.02 * hK], hairC, node, { seg: 10, ring: 5, outline: true });   // a fringe
    }
    const back = (u, out) => { const c = chinP.clone().addScaledVector(axis, u), s2 = station(S, u); return c.add(V(0, 0, -(s2[3] - (s2[4] || 0)) - (out || 0))); };
    if (st === 'bun') blob(Bd, back(0.82, 0.03 * hK), [0.04 * hK, 0.04 * hK, 0.04 * hK], hairC, node, { seg: 12, ring: 8, outline: true });
    if (st === 'spiky') for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2, base = chinP.clone().addScaledVector(axis, 0.86).add(V(Math.cos(a) * 0.045 * hK, 0, Math.sin(a) * 0.05 * hK - 0.01));
      const tip = base.clone().add(V(Math.cos(a) * 0.04, 0.05 * hK, Math.sin(a) * 0.04 - 0.01));
      tube(Bd, [base, tip], [node], { stations: [[0, 0.022 * hK, 0.022 * hK, 0.022 * hK], [1, 0.003, 0.003, 0.003]], segs: 6, color: () => hairC, caps: [false, true] });
    }
    if (st === 'long' || st === 'ponytail') {
      const tail = st === 'ponytail', top = back(tail ? 0.66 : 0.6, tail ? 0.025 : 0.0), end = top.clone().add(V(0, -(tail ? 0.26 : 0.3) * hK, tail ? -0.03 : -0.015));
      tube(Bd, [top, top.clone().lerp(end, 0.5), end], [node, node], {
        stations: tail ? [[0, 0.025 * hK, 0.025 * hK, 0.025 * hK], [1, 0.022 * hK, 0.02 * hK, 0.02 * hK], [2, 0.006, 0.006, 0.006]]
          : [[0, 0.085 * hK, 0.035 * hK, 0.035 * hK], [1, 0.09 * hK, 0.028 * hK, 0.028 * hK], [2, 0.078 * hK, 0.014 * hK, 0.014 * hK]],
        segs: 14, caps: [true, 'round'], color: () => hairC,
        extra: (k, p, w) => { const f = sstep(0.3, 2, k) * 0.6; w[0][1] = 1 - f; w.push(['spine4', f]); } });
    }
    const bd = L.hair.beard;
    if (bd === 'full' || bd === 'goatee') {
      const wide = bd === 'full';
      tube(Bd, [chinP.clone().addScaledVector(axis, -0.02), chinP.clone().addScaledVector(axis, wide ? 0.33 : 0.2)], [node], {
        stations: S.filter((q) => q[0] <= 0.38).map((q) => [q[0] / 0.38, q[1] * 1.08, q[2] * 1.1, q[3] * 1.05, q[4]]), segs: 22, n: 2.1, caps: ['round', false], color: () => hairC,
        keep: (k, f, s) => (wide ? f > -0.35 : f > 0.55 && Math.abs(s) < 0.3) && !(k > 0.55 && Math.abs(s) < 0.35 && f > 0.6 && k < 0.75) });
    }
    if (bd === 'mustache' || bd === 'full' || bd === 'goatee') blob(Bd, surf(0.29, 0, 0.003), [0.026 * hK, 0.007 * hK, 0.01 * hK], hairC, node, { seg: 10, ring: 5 });
  }

  // ---- putting it on a character
  const toonRamp = (() => { const d = new Uint8Array([90, 170, 255]); const t = new T.DataTexture(d, 3, 1, T.RedFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
  const SKINS = new Map();   // character -> { mesh, line, look }
  const LK = { view: 'skin' };
  function greyMeshes(c) {
    const out = [];
    (function collect(o) { if (o.userData.shift || o.userData.skinPart) return; if (o.isMesh) out.push(o); for (const k of o.children) collect(k); })(c.rig);
    return out;
  }
  function makeSkin(c, look) {
    dropSkin(c);
    if (c.creature || !c.spec || !c.spec.defs) return null;
    const L = full(look), Bd = bodyGeometry(c, L), geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(Bd.pos, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(Bd.col, 3));
    geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(Bd.si, 4));
    geo.setAttribute('skinWeight', new T.Float32BufferAttribute(Bd.sw, 4));
    geo.setIndex(Bd.idx); geo.computeVertexNormals();
    const rest = {}; for (const d of c.spec.defs) rest[d.name] = V(...d.p).add(d.parent ? rest[d.parent] : V(0, 0, 0));
    const bones = Bd.bones.map((n) => c.nodes[n]), inv = Bd.bones.map((n) => new T.Matrix4().makeTranslation(-rest[n].x, -rest[n].y, -rest[n].z));
    // the rig holds its scale: rest positions are in the rig's own units, so bind against the rig's world at rest
    const skel = new T.Skeleton(bones, inv);
    const mat = L.style.shading === 'smooth' ? new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 }) : new T.MeshToonMaterial({ vertexColors: true, gradientMap: toonRamp });
    const mesh = new T.SkinnedMesh(geo, mat);
    mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true;
    mesh.userData.noBatch = mesh.userData.dynamic = true; mesh.name = 'skin:' + c.name;
    mesh.bind(skel, new T.Matrix4());
    scene.add(mesh);
    let line = null;
    if (L.style.outline !== false) {   // an ink outline: the same body pushed out along its normals, drawn inside out
      const n = geo.getAttribute('normal'), p = geo.getAttribute('position'), op = new Float32Array(p.array.length), th = 0.0055;
      for (let i = 0; i < p.count; i++) { const k = Bd.ol[i] ? th : 0; op[i * 3] = p.getX(i) + n.getX(i) * k; op[i * 3 + 1] = p.getY(i) + n.getY(i) * k; op[i * 3 + 2] = p.getZ(i) + n.getZ(i) * k; }
      const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(op, 3));
      lg.setAttribute('skinIndex', geo.getAttribute('skinIndex')); lg.setAttribute('skinWeight', geo.getAttribute('skinWeight'));
      const keep = []; for (let i = 0; i < Bd.idx.length; i += 3) if (Bd.ol[Bd.idx[i]] && Bd.ol[Bd.idx[i + 1]] && Bd.ol[Bd.idx[i + 2]]) keep.push(Bd.idx[i], Bd.idx[i + 1], Bd.idx[i + 2]);
      lg.setIndex(keep);
      line = new T.SkinnedMesh(lg, new T.MeshBasicMaterial({ color: 0x17191c, side: T.BackSide }));
      line.frustumCulled = false; line.userData.noBatch = line.userData.dynamic = true;
      line.bind(skel, new T.Matrix4()); scene.add(line);
    }
    const S = { mesh, line, look: L, rig: c.rig, grey: greyMeshes(c), verts: Bd.pos.length / 3 };
    SKINS.set(c, S);
    return S;
  }
  function dropSkin(c) {
    const S = SKINS.get(c); if (!S) return;
    gb.render.dispose(S.mesh); if (S.line) gb.render.dispose(S.line);
    for (const m of S.grey) m.visible = true;
    SKINS.delete(c);
  }
  const lookOf = (c) => (c && c.bodyCfg && c.bodyCfg.look) || null;
  gb.on('character', (c) => { if (lookOf(c)) makeSkin(c, lookOf(c)); });
  gb.on('rebuild', (c) => { if (lookOf(c)) makeSkin(c, lookOf(c)); else dropSkin(c); });
  gb.on('characterGone', (c) => dropSkin(c));
  gb.phase('pose', () => {
    for (const [c, S] of SKINS) {
      if (S.rig !== c.rig) { makeSkin(c, S.look); continue; }
      const on = !c.off && !c.morph && c.rig.visible && !c.creature;
      S.mesh.visible = on && LK.view !== 'skeleton'; if (S.line) S.line.visible = S.mesh.visible;
      const showGrey = LK.view !== 'skin' || !on;
      for (const m of S.grey) if (!m.userData.swapped) m.visible = showGrey;
    }
  });
  function applyLook(c, look) {
    c = c || gb.hero.hero;
    const L = full(look), cfg = Object.assign({}, c.bodyCfg, rigCfg(L), { look: L, colors: c.bodyCfg && c.bodyCfg.colors });
    gb.character.rebuild(c, cfg, cfg.colors);
    if (c === gb.hero.hero && gb.game.hero) gb.game.hero.look = L;
    return c;
  }
  function setView(v) {
    LK.view = v || { skin: 'skeleton', skeleton: 'both', both: 'skin' }[LK.view];
    gb.ui.toast('View: ' + LK.view);
    return LK.view;
  }
  gb.input.action('skinView', { keys: ['Minus'], hint: 'skin / skeleton view', players: 'one', when: () => SKINS.size > 0 });
  gb.phase('input', () => { if (gb.input.one.pressed('skinView')) setView(); });
  return { DEFAULT, full, rigCfg, makeSkin, dropSkin, applyLook, SKINS, LK, HAIR, BEARDS, TOPS, BOTTOMS, SHOES, SLEEVES, SHAPES,
    kit: {
      applyLook: (c, look) => applyLook(c, look), look: (c) => clone(lookOf(c || gb.hero.hero) || null), defaultLook: () => clone(DEFAULT),
      lookDesign: (look) => { const L = full(look); return Object.assign(rigCfg(L), { name: L.name, look: L }); },
      removeLook: (c) => { c = c || gb.hero.hero; const cfg = Object.assign({}, c.bodyCfg); delete cfg.look; gb.character.rebuild(c, cfg, cfg.colors); },
      skinView: (v) => setView(v), skinStats: (c) => { const S = SKINS.get(c || gb.hero.hero); return S ? { verts: S.mesh.geometry.getAttribute('position').count, bones: S.mesh.skeleton.bones.length, outline: !!S.line } : null }
    } };
});
