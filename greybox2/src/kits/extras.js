/* EXTRAS: the bones a character design has beyond Greybox's own skeletons (from the owner's other games): wings, a
   tail, ears, long hair, a cape, horns, antennae. Each is built onto the nearest joint and moves on its own:
   wings fold at rest, spread and beat when the character is in the air; tails, hair and capes swing behind and trail
   with speed; ears and antennae bob.

     a design (cast, character, hero) may say:
     "extras": { "wings": { "kind": "feather" | "membrane" | "insect" | "fairy", "span": 1.6, "color": "#fff" },
                 "tail": { "kind": "fluffy" | "thin" | "reptile" | "curled", "length": 0.8, "color": "#c84" },
                 "ears": { "kind": "pointed" | "animal" | "long" | "round", "length": 0.12, "color": "#..." },
                 "hair": { "kind": "ponytail" | "braids" | "long" | "dreads", "length": 0.5, "count": 1, "color": "#..." },
                 "cape": { "length": 1, "width": 0.6, "color": "#..." },
                 "horns": { "length": 0.2, "color": "#..." }, "antennae": { "length": 0.25, "color": "#..." } }
   Sizes are metres. People and creatures both take them. kit.extras(c) lists a character's, kit.setExtras(c, extras). */
GB.module('extras', { needs: ['character', 'render'], uses: ['hero', 'cloth'] }, (gb) => {
  const T = THREE, ON = new Map();   // character -> { parts: [{ node, obj, kind, chain? }], cfg }
  const col = (c, d) => new T.Color(typeof c === 'string' ? c : d || '#8a7a6a');
  const matOf = (c, opts) => new T.MeshStandardMaterial(Object.assign({ color: col(c), roughness: 0.8, side: T.DoubleSide }, opts || {}));
  const pick = (N, names) => { for (const n of names) if (N[n]) return N[n]; return null; };
  function wingShape(kind, span) {   // one wing in its own frame: root at 0, reaching out along +x
    const s = new T.Shape();
    if (kind === 'insect' || kind === 'fairy') { s.ellipse(span * 0.25, 0, span * 0.25, span * 0.13, 0, Math.PI * 2); return s; }
    if (kind === 'membrane') { s.moveTo(0, 0); s.lineTo(span * 0.5, span * 0.18); s.lineTo(span * 0.42, -span * 0.02); s.lineTo(span * 0.32, -span * 0.12); s.lineTo(span * 0.2, -span * 0.06); s.lineTo(span * 0.1, -span * 0.16); s.lineTo(0, -span * 0.05); return s; }
    s.moveTo(0, 0); s.lineTo(span * 0.18, span * 0.12); s.lineTo(span * 0.5, span * 0.06); s.lineTo(span * 0.46, -span * 0.04); s.lineTo(span * 0.36, -span * 0.1); s.lineTo(span * 0.22, -span * 0.14); s.lineTo(0, -span * 0.08); return s;   // feather
  }
  function chain(parent, n, len, thick, mat, dir, taper) {   // a jointed chain of short pieces, first one under parent
    const out = []; let at = parent;
    for (let i = 0; i < n; i++) {
      const piece = new T.Group(), r = thick * (taper ? 1 - (i / n) * 0.7 : 1);
      const m = new T.Mesh(new T.CylinderGeometry(r * 0.85, r, len, 7), mat); m.position.y = -len / 2; m.castShadow = true; piece.add(m);
      if (i === 0) piece.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), dir.clone().normalize());
      else piece.position.y = -len;
      at.add(piece); out.push(piece); at = piece;
    }
    return out;
  }
  function attach(c) {
    detach(c);
    const X = c.bodyCfg && c.bodyCfg.extras; if (!X || !c.nodes) { c.noExtras = true; return; }
    const N = c.nodes, u = 1 / (c.scale || 1), parts = [], creature = !!c.creature;
    const back = creature ? pick(N, ['spine3', 'spine2', 'spine1', 'pelvis']) : pick(N, ['spine4', 'spine3']);
    const head = pick(N, ['head']), hip = pick(N, ['pelvis']), add = (node, obj, kind, extra) => { if (!node) return; node.add(obj); parts.push(Object.assign({ node, obj, kind }, extra || {})); };
    if (X.wings && back) {
      const W = X.wings, span = (W.span || 1.4) * u, see = W.kind === 'insect' || W.kind === 'fairy', m = matOf(W.color || (see ? '#cfe8ff' : '#e8e2d6'), see ? { transparent: true, opacity: 0.55, roughness: 0.3 } : {});
      for (const s of [1, -1]) {
        const g = new T.Group(), w = new T.Mesh(new T.ShapeGeometry(wingShape(W.kind, span)), m); w.castShadow = !see;
        if (s < 0) w.scale.x = -1;
        g.add(w); g.position.set(s * 0.04 * u, 0.06 * u, (creature ? 0 : -0.07) * u);
        if (see) { const w2 = w.clone(); w2.scale.set(s < 0 ? -0.75 : 0.75, 0.75, 1); w2.position.y = -0.1 * u; g.add(w2); }
        add(back, g, 'wing', { side: s, see });
      }
    }
    if (X.tail && hip) {
      const Tl = X.tail, len = (Tl.length || 0.6) * u, n = Tl.kind === 'thin' ? 8 : 6, thick = (Tl.kind === 'fluffy' ? 0.06 : Tl.kind === 'reptile' ? 0.05 : 0.02) * u;
      const root = new T.Group(); root.position.set(0, 0, (creature ? -0.06 : -0.08) * u); add(hip, root, 'tail');
      parts[parts.length - 1].chain = chain(root, n, len / n, thick, matOf(Tl.color || '#8a6a4a'), new T.Vector3(0, creature ? 0.3 : -0.4, -1), Tl.kind !== 'fluffy');
      parts[parts.length - 1].curl = Tl.kind === 'curled' ? 0.35 : 0;
    }
    if (X.ears && head) {
      const E = X.ears, L = (E.length || 0.1) * u, m = matOf(E.color || '#d8b8a0');
      for (const s of [1, -1]) {
        const ear = new T.Mesh(E.kind === 'round' ? new T.SphereGeometry(L * 0.45, 10, 8) : new T.ConeGeometry(L * (E.kind === 'long' ? 0.18 : 0.3), L, 8), m);
        const g = new T.Group(); g.add(ear); ear.position.y = L / 2;
        if (E.kind === 'pointed') { g.position.set(s * 0.07 * u, 0.1 * u, 0); g.rotation.set(-0.2, 0, -s * 1.25); }
        else if (E.kind === 'long') { g.position.set(s * 0.05 * u, 0.17 * u, -0.02 * u); g.rotation.set(-0.5, 0, -s * 0.25); }
        else { g.position.set(s * 0.06 * u, 0.17 * u, 0); g.rotation.set(0, 0, -s * 0.35); }
        add(head, g, 'ear', { side: s, base: g.rotation.clone() });
      }
    }
    if (X.horns && head) for (const s of [1, -1]) { const L = (X.horns.length || 0.15) * u, h = new T.Mesh(new T.ConeGeometry(L * 0.22, L, 8), matOf(X.horns.color || '#e9e1cf')); const g = new T.Group(); h.position.y = L / 2; g.add(h); g.position.set(s * 0.05 * u, 0.16 * u, 0.03 * u); g.rotation.set(0.5, 0, -s * 0.4); add(head, g, 'horn'); }
    if (X.antennae && head) for (const s of [1, -1]) { const L = (X.antennae.length || 0.2) * u, m = matOf(X.antennae.color || '#3a3a3a'), g = new T.Group(), st = new T.Mesh(new T.CylinderGeometry(0.006 * u, 0.008 * u, L, 5), m), tip = new T.Mesh(new T.SphereGeometry(0.02 * u, 8, 6), m); st.position.y = L / 2; tip.position.y = L; g.add(st, tip); g.position.set(s * 0.04 * u, 0.18 * u, 0.04 * u); g.rotation.set(0.3, 0, -s * 0.35); add(head, g, 'antenna', { side: s, base: g.rotation.clone() }); }
    if (X.hair && head) {
      const Hh = X.hair, n = Math.max(1, Math.min(12, Hh.count || (Hh.kind === 'dreads' ? 8 : Hh.kind === 'braids' ? 2 : 1))), len = (Hh.length || 0.4) * u, m = matOf(Hh.color || '#3a2a20');
      for (let i = 0; i < n; i++) {
        const a = n === 1 ? 0 : (i / (n - 1) - 0.5) * (Hh.kind === 'braids' ? 2.2 : 2.6), root = new T.Group();
        root.position.set(Math.sin(a) * 0.08 * u, (Hh.kind === 'ponytail' ? 0.15 : 0.1) * u, -Math.cos(a) * 0.08 * u);
        const p = { node: head, obj: root, kind: 'hair' }; head.add(root); parts.push(p);
        p.chain = chain(root, 4, len / 4, (Hh.kind === 'long' ? 0.035 : 0.018) * u, m, new T.Vector3(Math.sin(a) * 0.3, -1, -0.5), true);
      }
    }
    if (X.cape && back && !gb.cloth) {   // kits/cloth draws real cloth when it is on
      const Cp = X.cape, L = (Cp.length || 0.9) * u, Wd = (Cp.width || 0.55) * u, g = new T.Group(), m = new T.Mesh(new T.PlaneGeometry(Wd, L, 1, 4), matOf(Cp.color || '#7a2a2a'));
      m.position.y = -L / 2; m.castShadow = true; g.add(m); g.position.set(0, 0.08 * u, -0.1 * u); add(back, g, 'cape');
    }
    ON.set(c, { parts, cfg: X });
  }
  function detach(c) { const S = ON.get(c); if (!S) return; for (const p of S.parts) { p.node.remove(p.obj); gb.render.dispose(p.obj); } ON.delete(c); }
  gb.on('rebuild', (c) => attach(c));
  gb.on('characterGone', (c) => detach(c));
  // ---- motion: after the pose, before the picture
  gb.phase('camera', (dt, t) => {
    for (const c of gb.character.ALL) if (!ON.has(c) && c.nodes && c.bodyCfg && c.bodyCfg.extras && !c.noExtras) attach(c);   // new characters with extras
    for (const [c, S] of ON) {
      if (c.off || !c.state) continue;
      const P = c.state, v = P.vel ? Math.hypot(P.vel.x, P.vel.z) : 0, air = c.creature ? !c.creature.grounded : !P.grounded, k = Math.min(1, v / 6);
      for (const p of S.parts) {
        if (p.kind === 'wing') {
          const beat = air ? Math.sin(t * (p.see ? 30 : 9)) * (p.see ? 0.6 : 0.9) : Math.sin(t * 1.4) * 0.05;
          const open = air ? 0.15 : p.see ? 0.6 : 1.15;   // folded back at rest, spread in the air
          p.obj.rotation.set(0, -p.side * open, p.side * (beat + (air ? 0.2 : -0.35)));
        } else if (p.kind === 'tail' && p.chain) {
          p.chain.forEach((q, i) => { q.rotation.x = (i ? 0.12 + p.curl : 0) + (i ? k * -0.06 : 0); q.rotation.z = Math.sin(t * (2 + k * 6) - i * 0.6) * (0.12 + 0.15 * (1 - k)); });
        } else if (p.kind === 'hair' && p.chain) {
          p.chain.forEach((q, i) => { if (!i) return; q.rotation.x = -k * 0.25 + Math.sin(t * 3 - i) * 0.04; q.rotation.z = Math.sin(t * 2.2 - i * 0.7) * 0.06; });
        } else if (p.kind === 'cape') {
          p.obj.rotation.x = -0.12 - k * 0.9 - (air ? 0.4 : 0) + Math.sin(t * 4) * 0.04 * (0.3 + k);
        } else if ((p.kind === 'ear' || p.kind === 'antenna') && p.base) {
          p.obj.rotation.x = p.base.x + Math.sin(t * 2.4 + p.side) * 0.06 + (air ? -0.2 : 0);
        }
      }
    }
  });
  return { ON, attach, detach,
    kit: { extras: (c) => { const S = ON.get(c || gb.hero.hero); return S ? S.parts.map((p) => p.kind) : []; },
      setExtras: (c, X) => { c = c || gb.hero.hero; c.bodyCfg = Object.assign({}, c.bodyCfg, { extras: X }); attach(c); return Object.keys(X || {}); } } };
});
