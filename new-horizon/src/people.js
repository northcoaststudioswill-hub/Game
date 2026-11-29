/*
  New Horizon character builder, shared by the opening and the flood test.
  NH_PEOPLE.make(look, scale) -> parts { root, fig, legL, legR, kneeL, kneeR, armL, armR, elbowL, elbowR, head, face, ring, blink }
  NH_PEOPLE.express(parts, kind, dt)   kind: calm | worried | fear | relief | smile | laugh
  NH_PEOPLE.bend(parts, walk, phase, opts)   knees and elbows follow the walk; opts.sit, opts.swim
  look: cloth, skin, hair, pants, style (coat | gown | work | suit), hairStyle (short | bun | long | curly | wavy | bald | crop),
        accent (shawl/blanket colour), blanket, bag, child, beard, eye
*/
(function (root) {
  var T = root.THREE;
  var cache = {};
  function mat(c, o) { var k = c + JSON.stringify(o || {}); if (!cache[k]) cache[k] = new T.MeshLambertMaterial(Object.assign({ color: c }, o || {})); return cache[k]; }
  function lathe(pts, seg) { return new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), seg || 14); }
  var G = {
    thigh: new T.CapsuleGeometry(0.066, 0.2, 3, 8), shin: new T.CapsuleGeometry(0.054, 0.2, 3, 8), shoe: new T.BoxGeometry(0.085, 0.055, 0.17),
    upper: new T.CapsuleGeometry(0.046, 0.17, 3, 8), fore: new T.CapsuleGeometry(0.04, 0.16, 3, 8), hand: new T.SphereGeometry(0.042, 8, 6),
    joint: new T.SphereGeometry(0.056, 10, 8), pelvis: new T.CylinderGeometry(0.12, 0.13, 0.12, 14),
    torso: lathe([[0.001, 0.72], [0.12, 0.73], [0.128, 0.8], [0.122, 0.86], [0.148, 0.95], [0.165, 1.02], [0.14, 1.07], [0.06, 1.1], [0.001, 1.105]], 16),
    neck: new T.CylinderGeometry(0.042, 0.048, 0.09, 10),
    skull: new T.SphereGeometry(0.104, 18, 14), jaw: new T.SphereGeometry(0.086, 14, 10), ear: new T.SphereGeometry(0.022, 8, 6),
    nose: new T.ConeGeometry(0.018, 0.05, 6), white: new T.SphereGeometry(0.022, 10, 8), iris: new T.SphereGeometry(0.0125, 8, 6),
    brow: new T.BoxGeometry(0.046, 0.011, 0.012), lip: new T.BoxGeometry(0.044, 0.011, 0.012),
    cap: new T.SphereGeometry(0.112, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), capShort: new T.SphereGeometry(0.11, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.42),
    bun: new T.SphereGeometry(0.055, 10, 8), curl: new T.SphereGeometry(0.04, 8, 6), strand: new T.CapsuleGeometry(0.03, 0.18, 3, 6),
    longBack: lathe([[0.001, -0.22], [0.07, -0.2], [0.1, -0.08], [0.112, 0.04], [0.09, 0.09], [0.001, 0.1]], 14),
    beard: new T.SphereGeometry(0.078, 12, 8, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55),
    gown: lathe([[0.125, 0.8], [0.15, 0.66], [0.2, 0.44], [0.27, 0.2], [0.33, 0.015]], 22),
    coatTail: lathe([[0.13, 0.79], [0.15, 0.7], [0.18, 0.55], [0.2, 0.4]], 16), lapel: new T.BoxGeometry(0.03, 0.17, 0.012),
    sash: new T.TorusGeometry(0.128, 0.018, 6, 20), belt: new T.TorusGeometry(0.124, 0.014, 6, 20),
    shawl: lathe([[0.07, 1.1], [0.15, 1.07], [0.21, 0.98], [0.23, 0.9]], 18), blanket: lathe([[0.06, 1.12], [0.17, 1.08], [0.25, 0.92], [0.27, 0.62]], 18),
    pack: new T.BoxGeometry(0.2, 0.25, 0.1), strap: new T.BoxGeometry(0.025, 0.26, 0.012), button: new T.SphereGeometry(0.009, 6, 4),
    ring: new T.RingGeometry(0.3, 0.38, 28)
  };
  var EYEW = new T.MeshBasicMaterial({ color: 0xEDE6DA });
  function shade(c, k) { var col = new T.Color(c); col.multiplyScalar(k); return col.getHex(); }

  function make(o, scale) {
    var g = new T.Group(), fig = g;
    var cloth = mat(o.cloth), skin = mat(o.skin), hairM = mat(o.hair), pants = mat(o.pants || 0x2B2620);
    var shoeM = mat(o.shoe || 0x1A1410), dbl = function (c) { return mat(c, { side: T.DoubleSide }); };
    function add(geo, m, x, y, z, par, sh) { var mm = new T.Mesh(geo, m); mm.position.set(x, y, z || 0); mm.castShadow = sh !== false; (par || g).add(mm); return mm; }
    function pivot(x, y, z, par) { var p = new T.Group(); p.position.set(x, y, z || 0); (par || g).add(p); return p; }
    var gown = o.style === 'gown';
    // legs: hip pivot -> thigh -> knee pivot -> shin -> shoe
    function leg(side) {
      var hip = pivot(side * 0.074, 0.66, 0);
      add(G.thigh, pants, 0, -0.15, 0, hip);
      var knee = pivot(0, -0.3, 0, hip);
      add(G.shin, gown ? skin : pants, 0, -0.14, 0, knee);
      add(G.shoe, shoeM, 0, -0.305, 0.03, knee);
      return [hip, knee];
    }
    var L = leg(-1), Rg = leg(1);
    add(G.pelvis, gown ? cloth : pants, 0, 0.7, 0);
    var torso = add(G.torso, cloth, 0, 0, 0); torso.scale.set(1, 1, 0.74);
    // arms: shoulder pivot -> upper -> elbow pivot -> forearm -> hand
    var sleeve = gown ? skin : cloth;
    function arm(side) {
      add(G.joint, sleeve, side * 0.165, 1.035, 0);
      var sh = pivot(side * 0.18, 1.03, 0);
      add(G.upper, sleeve, 0, -0.125, 0, sh);
      var el = pivot(0, -0.255, 0, sh); el.rotation.x = -0.15;
      add(G.fore, o.style === 'work' ? skin : sleeve, 0, -0.115, 0, el);
      add(G.hand, skin, 0, -0.245, 0.005, el);
      return [sh, el];
    }
    var AL = arm(-1), AR = arm(1);
    add(G.neck, skin, 0, 1.115, 0);
    // head
    var head = pivot(0, 1.215, 0);
    var sk = add(G.skull, skin, 0, 0, 0, head); sk.scale.set(0.96, 1.1, 1);
    var jw = add(G.jaw, skin, 0, -0.048, 0.012, head); jw.scale.set(o.child ? 0.9 : 1, 0.78, 0.95);
    add(G.ear, skin, -0.1, -0.005, 0, head); add(G.ear, skin, 0.1, -0.005, 0, head);
    var nose = add(G.nose, mat(shade(o.skin, 0.95)), 0, -0.018, 0.105, head, false); nose.rotation.x = Math.PI / 2 + 0.35;
    var irisM = mat(o.eye || 0x2A1A10);
    var face = {
      wL: add(G.white, EYEW, -0.038, 0.012, 0.086, head, false), wR: add(G.white, EYEW, 0.038, 0.012, 0.086, head, false),
      eL: add(G.iris, irisM, -0.038, 0.012, 0.104, head, false), eR: add(G.iris, irisM, 0.038, 0.012, 0.104, head, false),
      bL: add(G.brow, hairM, -0.04, 0.046, 0.098, head, false), bR: add(G.brow, hairM, 0.04, 0.046, 0.098, head, false),
      m: add(G.lip, mat(shade(o.skin, 0.62)), 0, -0.062, 0.093, head, false), lo: add(G.lip, mat(shade(o.skin, 0.72)), 0, -0.073, 0.09, head, false)
    };
    [face.wL, face.wR].forEach(function (w) { w.scale.set(1.15, 0.8, 0.6); });
    face.lo.scale.set(0.8, 1, 1);
    // hair
    var hs = o.hairStyle || 'short';
    if (hs !== 'bald') {
      var cap = add(hs === 'crop' || hs === 'short' ? G.capShort : G.cap, hairM, 0, 0.012, -0.008, head); cap.rotation.x = -0.32; cap.scale.set(1, 1.08, 1.04);
    }
    if (hs === 'bun') add(G.bun, hairM, 0, 0.065, -0.1, head);
    if (hs === 'long' || hs === 'wavy') { add(G.longBack, hairM, 0, -0.02, -0.03, head).scale.set(1, 1, 0.9); add(G.strand, hairM, -0.095, -0.09, 0.03, head); add(G.strand, hairM, 0.095, -0.09, 0.03, head); }
    if (hs === 'wavy') for (var w = 0; w < 6; w++) add(G.curl, hairM, (w % 3 - 1) * 0.07, -0.17 - Math.floor(w / 3) * 0.05, -0.08, head);
    if (hs === 'curly') for (var c = 0; c < 14; c++) { var an = c / 14 * Math.PI * 2; add(G.curl, hairM, Math.cos(an) * 0.09, 0.05 + Math.sin(c * 1.7) * 0.03, Math.sin(an) * 0.09 - 0.01, head); }
    if (o.beard) add(G.beard, hairM, 0, -0.03, 0.02, head);
    // clothing
    if (gown) { add(G.gown, dbl(o.cloth), 0, 0, 0); add(G.sash, mat(o.accentSash || 0xC79A3E), 0, 0.8, 0).rotation.x = Math.PI / 2; }
    else add(G.belt, mat(0x2A1E14), 0, 0.765, 0).rotation.x = Math.PI / 2;
    if (o.style === 'coat' || o.style === 'suit') {
      add(G.coatTail, dbl(o.cloth), 0, 0, 0).scale.set(1, 1, 0.82);
      var lapM = mat(shade(o.cloth, 0.7));
      var l1 = add(G.lapel, lapM, -0.045, 0.97, 0.11, g, false); l1.rotation.z = -0.35; var l2 = add(G.lapel, lapM, 0.045, 0.97, 0.11, g, false); l2.rotation.z = 0.35;
      for (var b = 0; b < 3; b++) add(G.button, mat(0xC79A3E), 0, 0.92 - b * 0.06, 0.112, g, false);
      if (o.style === 'suit') add(new T.BoxGeometry(0.03, 0.14, 0.01), mat(o.tie || 0x2A3A6A), 0, 0.98, 0.116, g, false);
    }
    if (o.accent) add(o.blanket ? G.blanket : G.shawl, dbl(o.accent), 0, 0, 0).scale.set(1, 1, 0.85);
    if (o.bag) { add(G.pack, mat(0x5A4430), 0, 0.88, -0.14); add(G.strap, mat(0x3A2A1A), -0.08, 0.93, 0.1, g, false); add(G.strap, mat(0x3A2A1A), 0.08, 0.93, 0.1, g, false); }
    if (o.child) head.scale.setScalar(1.22);
    g.scale.setScalar(scale || 1);
    var rootG = new T.Group(); rootG.add(g);
    var ring = null;
    if (o.ring !== false) { ring = new T.Mesh(G.ring, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; rootG.add(ring); }
    return { root: rootG, fig: fig, ring: ring, legL: L[0], kneeL: L[1], legR: Rg[0], kneeR: Rg[1], armL: AL[0], elbowL: AL[1], armR: AR[0], elbowR: AR[1], head: head, face: face, blink: Math.random() * 4 };
  }

  function express(m, kind, dt) {
    var f = m.face, bl = 0.04, by = 0.046, mx = 1, my = 1, lo = 1, ey = 1, mY = -0.062;
    if (kind === 'fear') { bl = 0.36; by = 0.058; mx = 0.75; my = 3.2; lo = 2.6; ey = 1.35; mY = -0.066; }
    else if (kind === 'worried') { bl = 0.24; mx = 0.85; my = 1.4; }
    else if (kind === 'relief') { bl = -0.06; mx = 1.35; mY = -0.058; }
    else if (kind === 'smile') { bl = -0.08; mx = 1.45; mY = -0.057; }
    else if (kind === 'laugh') { bl = -0.12; mx = 1.3; my = 2.2; lo = 2.4; mY = -0.06; }
    f.bL.rotation.z = bl; f.bR.rotation.z = -bl; f.bL.position.y = f.bR.position.y = by;
    f.m.scale.set(mx, my, 1); f.m.position.y = mY; f.lo.scale.set(mx * 0.8, lo, 1); f.lo.position.y = mY - 0.011 - (lo - 1) * 0.004;
    m.blink -= dt || 0; var b = m.blink < 0.12 ? 0.12 : ey; if (m.blink < 0) m.blink = 2.5 + Math.random() * 3;
    f.wL.scale.y = f.wR.scale.y = 0.8 * b; f.eL.scale.y = f.eR.scale.y = b;
  }

  function bend(m, walk, phase, o) {
    o = o || {};
    if (o.sit) { m.kneeL.rotation.x = m.kneeR.rotation.x = 1.45; }
    else if (o.swim) { m.kneeL.rotation.x = 0.5 + Math.sin(phase * 2) * 0.3; m.kneeR.rotation.x = 0.5 - Math.sin(phase * 2) * 0.3; }
    else { m.kneeL.rotation.x = Math.max(0, Math.sin(phase + 1.2)) * 1.0 * walk + 0.04; m.kneeR.rotation.x = Math.max(0, Math.sin(phase + 1.2 + Math.PI)) * 1.0 * walk + 0.04; }
    var eb = o.elbow != null ? o.elbow : -0.18 - walk * 0.35;
    m.elbowL.rotation.x = eb; m.elbowR.rotation.x = eb;
  }

  var SKIN = [0xE0B896, 0xC68E64, 0x8D5A3B, 0xF0CFAE, 0xA8714C, 0x6E4630];
  // roster entry -> builder look, with defaults by group so the whole ship dresses consistently
  function fromRoster(r) {
    var L = r.look || {}, o = { cloth: L.cloth, skin: SKIN[L.skin || 0], hair: L.hair, style: L.style, hairStyle: L.hairStyle, accent: L.accent, pants: L.pants, bag: L.bag, child: !!L.child, beard: L.beard, tie: L.tie, eye: L.eye };
    if (!o.hairStyle) { var h = 0; for (var i = 0; i < r.id.length; i++) h = (h * 31 + r.id.charCodeAt(i)) % 997; o.hairStyle = ['short', 'crop', 'short', 'curly'][h % 4]; }
    if (r.group === 'sponsor' && o.style !== 'gown' && !o.child) o.style = 'suit';
    if (r.group === 'worker' && !o.style) o.style = 'work';
    if (r.group === 'refugee' && o.accent) o.blanket = true;
    if (r.group === 'crew' && !o.style) o.style = 'work';
    return o;
  }
  root.NH_PEOPLE = { make: make, express: express, bend: bend, fromRoster: fromRoster, SKIN: SKIN };
})(typeof window !== 'undefined' ? window : this);
