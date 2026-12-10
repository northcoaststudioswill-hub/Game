// Underground Syndicate — 3D character miniatures (built from primitives, animated procedurally) + UI icons
(function () {
  const G = window.G, T = THREE, gfx = G.gfx;

  const BASE = G.MODEL_BASE = {
    fighter: { armor: 0x8a909c, armor2: 0x4a4e58, trim: 0xb09a5a, cloth: 0x8a1c22, legs: 0x565a66, hair: 0x3a2a20, weapon: 0xdfe6ee },
    rogue: { armor: 0x4a4454, armor2: 0x2c2834, trim: 0x8a7240, cloth: 0x3a3048, legs: 0x3a3642, hair: 0x1a1a1a, weapon: 0xd0d8e2 },
    sorcerer: { armor: 0x8a1c24, armor2: 0x4f1016, trim: 0xe0a844, cloth: 0xa0222a, legs: 0x3a1216, hair: 0x5a1418, weapon: 0xff8a3c },
    cleric: { armor: 0x777480, armor2: 0x45424c, trim: 0xe8c860, cloth: 0xe2dcc8, legs: 0x34323a, hair: 0xd8d2c2, weapon: 0xf0d880 },
    druid: { armor: 0x4a5a34, armor2: 0x2e3a22, trim: 0xc8b070, cloth: 0x5a6e3a, legs: 0x3a3226, hair: 0x6a5a3a, weapon: 0x8a6a3a },
    warlock: { armor: 0x2a1e3a, armor2: 0x181024, trim: 0x8aff9a, cloth: 0x32204a, legs: 0x1a1422, hair: 0x1a1420, weapon: 0xb070ff }
  };
  const TRIM = [null, 0xd0d8e4, 0xffd36b], WGLOW = [0x000000, 0x2a9ab8, 0xb8862a], WCOL = [null, 0x8fe8ff, 0xffd36b];
  const hex = v => typeof v === 'string' ? parseInt(v.slice(1), 16) : v;

  // A figure is built from dozens of small boxes. Pieces that hang off the same joint and share a material never move
  // against each other, so they are welded into one mesh: the same look and the same animation for far fewer draw calls.
  const _m4 = new T.Matrix4(), _n3 = new T.Matrix3(), _v = new T.Vector3();
  function slim(root) {
    const groups = []; root.traverse(o => { if (o.children && o.children.length > 1) groups.push(o); });
    groups.forEach(g => { const by = new Map();
      g.children.forEach(c => { if (!c.isMesh || c.children.length || c.userData.keep || !c.visible || Array.isArray(c.material) || c.material.transparent || c.material.map || c.material.blending !== T.NormalBlending || !c.geometry.attributes.normal) return; const k = c.material.uuid; (by.get(k) || by.set(k, []).get(k)).push(c); });
      by.forEach(list => { if (list.length < 2) return; let n = 0; const parts = list.map(c => { c.updateMatrix(); const ge = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry; n += ge.attributes.position.count; return [c, ge]; });
        const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0, shadow = false;
        parts.forEach(([c, ge]) => { _m4.copy(c.matrix); _n3.getNormalMatrix(_m4); const p = ge.attributes.position, q = ge.attributes.normal; shadow = shadow || c.castShadow;
          for (let i = 0; i < p.count; i++, o += 3) { _v.fromBufferAttribute(p, i).applyMatrix4(_m4); pos[o] = _v.x; pos[o + 1] = _v.y; pos[o + 2] = _v.z; _v.fromBufferAttribute(q, i).applyMatrix3(_n3).normalize(); nor[o] = _v.x; nor[o + 1] = _v.y; nor[o + 2] = _v.z; }
          g.remove(c); if (ge !== c.geometry) ge.dispose(); });
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); const mm = new T.Mesh(geo, list[0].material); mm.castShadow = shadow; mm.receiveShadow = list[0].receiveShadow; g.add(mm); }); });
  }
  // sorcerers' rings: drawn once per design, laid on the sand under the hover
  const RINGTEX = {};
  const ringTex = (id) => { if (RINGTEX[id]) return RINGTEX[id]; const R = (G.RINGS || {})[id]; if (!R) return null; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), C = 128; x.translate(C, C); x.lineCap = 'round';
    const circ = (r, w, col, a) => { x.globalAlpha = a == null ? 1 : a; x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.arc(0, 0, r, 0, 6.2832); x.stroke(); x.globalAlpha = 1; };
    const poly = (n, r, col, w, rot, skip) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); for (let i = 0; i <= n; i++) { const a = rot + (i * (skip || 1)) * 6.2832 / n, px = Math.cos(a) * r, py = Math.sin(a) * r; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); };
    const ticks = (n, r0, r1, col, w) => { x.strokeStyle = col; x.lineWidth = w; for (let i = 0; i < n; i++) { const a = i * 6.2832 / n; x.beginPath(); x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); x.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); x.stroke(); } };
    const dots = (n, r, rad, col) => { x.fillStyle = col; for (let i = 0; i < n; i++) { const a = i * 6.2832 / n; x.beginPath(); x.arc(Math.cos(a) * r, Math.sin(a) * r, rad, 0, 6.2832); x.fill(); } };
    const [a, b2] = R.col; x.shadowColor = a; x.shadowBlur = 14; { const g = x.createRadialGradient(0, 0, 60, 0, 0, 124); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.75, a + '30'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 124, 0, 6.2832); x.fill(); }
    if (id === 'cinder') { circ(112, 6, a); ticks(16, 92, 104, b2, 4); dots(16, 82, 3, a); }
    else if (id === 'glass') { circ(114, 4, a); circ(96, 3, b2, 0.8); for (let i = 0; i < 6; i++) { x.save(); x.rotate(i * 1.0472); x.fillStyle = a; x.beginPath(); x.moveTo(0, -112); x.lineTo(8, -96); x.lineTo(0, -80); x.lineTo(-8, -96); x.closePath(); x.fill(); x.restore(); } }
    else if (id === 'hourmark') { circ(114, 5, a); poly(3, 104, b2, 4, -1.5708); poly(3, 104, a, 2, 1.5708); dots(6, 104, 6, b2); circ(30, 3, a); }
    else if (id === 'storm') { circ(116, 4, a); x.strokeStyle = b2; x.lineWidth = 4; x.beginPath(); for (let i = 0; i <= 36; i++) { const an = i * 6.2832 / 36, rr = i % 2 ? 84 : 104; i ? x.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : x.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); } x.stroke(); dots(6, 64, 5, a); circ(40, 2, b2); }
    else if (id === 'ash') { for (let i = 0; i < 12; i++) { x.strokeStyle = i % 2 ? b2 : a; x.lineWidth = 6; x.beginPath(); x.arc(0, 0, 110, i * 0.5236 + 0.08, i * 0.5236 + 0.44); x.stroke(); } ticks(12, 84, 96, b2, 3); circ(70, 2, a, 0.7); }
    else if (id === 'line') { circ(116, 3, a); circ(88, 3, a); for (let i = 0; i < 40; i++) { const an = i * 6.2832 / 40, h = 4 + ((i * 37) % 9); x.strokeStyle = b2; x.lineWidth = 2.5; x.beginPath(); x.moveTo(Math.cos(an) * (100 - h), Math.sin(an) * (100 - h)); x.lineTo(Math.cos(an + 0.05) * (100 + h), Math.sin(an + 0.05) * (100 + h)); x.stroke(); } }
    else if (id === 'teeth') { circ(116, 6, a); x.fillStyle = b2; for (let i = 0; i < 24; i++) { x.save(); x.rotate(i * 0.2618); x.beginPath(); x.moveTo(-7, -112); x.lineTo(7, -112); x.lineTo(0, -88); x.closePath(); x.fill(); x.restore(); } circ(60, 3, a, 0.8); }
    else if (id === 'seal') { circ(116, 5, a); circ(104, 2, b2); poly(5, 100, b2, 3.5, -1.5708, 2); circ(42, 3, a); dots(5, 100, 6, a); }
    else if (id === 'unspoken') { circ(118, 4, a); circ(100, 2, b2); poly(7, 96, b2, 2.5, 0, 3); poly(7, 60, a, 2, 0.45, 2); ticks(28, 106, 116, a, 2); dots(7, 78, 4, b2); circ(26, 3, a); }
    else if (id === 'wyrm') { circ(116, 6, a); circ(98, 2, b2); for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * 0.7854); x.strokeStyle = b2; x.lineWidth = 4; x.beginPath(); x.moveTo(-14, -84); x.quadraticCurveTo(0, -60, 14, -84); x.stroke(); x.fillStyle = a; x.beginPath(); x.moveTo(0, -108); x.lineTo(5, -96); x.lineTo(-5, -96); x.fill(); x.restore(); } dots(8, 70, 4, a); }
    else if (id === 'pale') { circ(118, 4, a); circ(104, 2, b2); circ(64, 3, a); poly(12, 100, b2, 2.5, 0, 5); poly(6, 64, a, 2, 0.5236); ticks(24, 108, 116, b2, 2); dots(12, 82, 3.5, a); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return (RINGTEX[id] = t); };
  G.makeChar = function (look) {
    if (look.beast && G.makeBeast) { const b = G.makeBeast(look.beast.kind, look.beast.col); if (look.beast.dress) { try { look.beast.dress(b); } catch (e) { } } b.root.scale.setScalar((look.scale || 1) * 0.92); return b; }
    if (look.egg && G.EGGS && G.EGGS[look.egg]) look = Object.assign({}, look, { cls: G.EGGS[look.egg].frame });
    const rcls = look.cls, cls = ({ druid: 'cleric', warlock: 'sorcerer' })[rcls] || rcls, race = G.RACES[look.race], g = look.gear || {};      // new callings wear an older one's frame
    const P = Object.assign({}, BASE[rcls]); if (look.race === 'drow') P.hair = 0xe8e8f0;
    if (look.tint) Object.keys(look.tint).forEach(k => P[k] = hex(look.tint[k]));
    const cos = look.cos || {}, wsk = cos.weapon && G.WSKIN && G.WSKIN[cos.weapon];
    if (cos.dye && G.DYES && G.DYES[cos.dye]) Object.assign(P, G.DYES[cos.dye]);
    if (wsk) P.weapon = wsk.color;
    if (TRIM[g.armor]) P.trim = TRIM[g.armor];
    const mats = [], soft = !!(look.civ && look.civ.round);      // a guest drawn round and smooth, nothing like the pit's cut-stone people
    const M = (color, shiny, emissive) => {
      const m = soft ? new T.MeshLambertMaterial({ color }) : shiny ? new T.MeshPhongMaterial({ color, flatShading: true, shininess: 60, specular: 0x666666 }) : new T.MeshLambertMaterial({ color, flatShading: true });
      m.emissive = new T.Color(emissive || 0); m.userData.e = m.emissive.clone(); mats.push(m); return m;
    };
    const m = { skin: M(hex(look.skin || race.skin)), armor: M(P.armor, true), armor2: M(P.armor2, true), trim: M(P.trim, true), cloth: M(P.cloth), legs: M(P.legs), hair: M(P.hair), dark: M(0x15131a), weapon: M(P.weapon, true, wsk ? wsk.e : WGLOW[g.weapon || 0]) };
    const ball = new T.SphereGeometry(0.5, 14, 10), box = soft ? (w, h, d, mat, x, y, z, parent) => { const q = new T.Mesh(ball, mat); q.scale.set(w * 1.3, h * 1.3, d * 1.3); q.position.set(x || 0, y || 0, z || 0); q.castShadow = true; if (parent) parent.add(q); return q; } : gfx.box, mesh = gfx.mesh;
    const root = new T.Group(), body = new T.Group(); root.add(body);
    const civ = look.civ || null, gc = civ ? 'civ' : cls, cm = civ ? { arm: M(hex(civ.arm)), fore: M(hex(civ.fore)), shin: M(hex(civ.shin)), shoe: M(hex(civ.shoe)) } : null;
    const hover = (rcls === 'sorcerer' || rcls === 'warlock') && !!(look.ring && (G.RINGS || {})[look.ring]), robed = hover && gc === 'sorcerer' && rcls !== 'warlock'; let hovY = 0;       // only a sorcerer floating on a ring keeps the robe; anyone who walks (druid, cleric, a sorcerer off the ring) wears trousers like the warlock
          // they float on a ring; without one they walk like anybody
    const w = (civ && civ.w) || { fighter: 0.74, rogue: 0.54, sorcerer: 0.56, cleric: 0.66 }[cls];
    const glows = [];

    // legs
    const pelvis = new T.Group(); body.add(pelvis); const legL = new T.Group(), legR = new T.Group(); legL.position.set(0.17, 0.62, 0); legR.position.set(-0.17, 0.62, 0); pelvis.add(legL, legR);
    const legMat = robed ? m.dark : m.legs;
    [legL, legR].forEach(l => { box(0.25, 0.32, 0.29, legMat, 0, -0.15, 0, l);                                  // thigh
      const sh = new T.Group(); sh.position.y = -0.3; l.add(sh); l.userData.shin = sh;                            // the knee
      mesh(new T.SphereGeometry(0.125, 6, 5), civ ? cm.shin : gc === 'fighter' ? m.armor2 : legMat, 0, 0, 0.03, sh);            // kneecap
      box(0.21, 0.24, 0.25, civ ? cm.shin : legMat, 0, -0.13, 0, sh);                                                           // shin
      box(0.26, 0.1, 0.3, civ ? (civ.boot ? cm.shoe : cm.shin) : m.dark, 0, -0.2, 0.01, sh); const an = new T.Group(); an.position.y = -0.24; sh.add(an); l.userData.ankle = an;        // boot shaft, then the ankle
      box(0.27, 0.13, 0.4, civ ? cm.shoe : m.dark, 0, -0.035, 0.06, an); box(0.25, 0.09, 0.12, civ ? cm.shoe : m.armor2, 0, -0.03, 0.23, an); box(0.29, 0.035, 0.43, m.dark, 0, -0.095, 0.055, an); });   // foot, toe cap, sole   // toe cap, sole
    // torso
    const torso = new T.Group(); torso.position.y = 0.6; body.add(torso);
    box(w, 0.38, 0.44, m.armor, 0, 0.47, 0, torso); box(w * 0.84, 0.3, 0.38, m.armor, 0, 0.16, 0, torso);       // chest, then a waist
    box(w * 0.86 + 0.03, 0.11, 0.42, m.armor2, 0, 0.06, 0, torso); box(0.13, 0.13, 0.04, m.trim, 0, 0.06, 0.215, torso);   // belt and buckle
    box(w * 0.82, 0.2, 0.36, robed ? m.cloth : m.legs, 0, -0.06, 0, torso);                                     // hips, so the legs join something
    mesh(new T.CylinderGeometry(0.1, 0.12, 0.14, 7), m.skin, 0, 0.7, 0, torso);                                  // neck
    [-1, 1].forEach(sd => mesh(new T.SphereGeometry(0.13, 6, 5), civ ? cm.arm : gc === 'sorcerer' ? m.cloth : m.armor2, sd * (w / 2 + 0.08), 0.57, 0, torso));   // shoulder joints
    let robe = null;
    if (robed) { robe = mesh(new T.CylinderGeometry(w * 0.52, 0.56, 0.66, 8), m.cloth, 0, -0.27, 0, torso); mesh(new T.CylinderGeometry(0.57, 0.57, 0.06, 8), m.trim, 0, -0.58, 0, torso); }
    if (gc === 'fighter') { const e = box(0.2, 0.2, 0.05, m.trim, 0, 0.4, 0.22, torso); e.rotation.z = Math.PI / 4; }
    if (gc === 'rogue') { const s = box(0.1, 0.8, 0.05, m.trim, 0, 0.34, 0.22, torso); s.rotation.z = 0.7; }
    if (gc === 'sorcerer') { box(0.3, 0.1, 0.46, m.trim, 0, 0.62, 0, torso); box(0.08, 0.5, 0.05, m.trim, 0, 0.3, 0.22, torso); }
    if (gc === 'cleric') { box(0.28, 0.95, 0.46, m.cloth, 0, 0.16, 0.005, torso); const sun = mesh(new T.SphereGeometry(0.09, 8, 6), m.trim, 0, 0.42, 0.23, torso); sun.scale.z = 0.4; }
    if (gc === 'fighter' || gc === 'cleric') [-1, 1].forEach(sd => { const p = mesh(new T.SphereGeometry(0.21, 7, 5), m.trim, sd * (w / 2 + 0.04), 0.64, 0, torso); p.scale.y = 0.7; });
    // cape / cloak
    let cape = null;  
    if (gc === 'fighter' || gc === 'rogue') { cape = new T.Group(); cape.position.set(0, 0.62, -0.23); torso.add(cape); box(w * 0.86, gc === 'fighter' ? 0.95 : 0.6, 0.05, m.cloth, 0, gc === 'fighter' ? -0.47 : -0.3, 0, cape); cape.rotation.x = 0.16; }
    // head
    const head = new T.Group(); head.position.set(0, 0.92, 0); torso.add(head);
    mesh(new T.SphereGeometry(0.26, 9, 7), m.skin, 0, 0, 0, head);
    const gather = (par, n, name) => { const g = new T.Group(); g.name = name; const kids = par.children.slice(n); kids.forEach(k => g.add(k)); par.add(g); return g; };       // parts added since n become one group, so the Workshop can move a whole face, hood or hat
    const _f0 = head.children.length;
    { const white = new T.MeshLambertMaterial({ color: 0xe9e4d8 }), eyeC = { elf: 0x3aa06a, tiefling: 0xffb020, halforc: 0x8a2a1a, dwarf: 0x4a3a2a, drow: 0xff3a4a }[look.race] || 0x2a3a5a, iris = new T.MeshBasicMaterial({ color: look.race === 'tiefling' || look.race === 'drow' ? eyeC : 0x15131a });
      [-1, 1].forEach(sd => { box(0.085, 0.062, 0.03, white, sd * 0.1, 0.035, 0.232, head).castShadow = false; box(0.042, 0.052, 0.02, iris, sd * 0.095, 0.033, 0.25, head).castShadow = false;
        const br = box(0.11, 0.028, 0.04, m.hair, sd * 0.1, 0.09, 0.238, head); br.rotation.z = -sd * 0.16; br.castShadow = false;
        mesh(new T.SphereGeometry(0.055, 5, 4), m.skin, sd * 0.255, 0.0, 0.0, head).scale.set(0.5, 1, 0.8); });                        // ears
      box(0.05, 0.075, 0.06, m.skin, 0, -0.025, 0.262, head).castShadow = false;                                                      // nose
      box(0.1, 0.016, 0.02, m.dark, 0, -0.105, 0.24, head).castShadow = false;                                                        // mouth
      box(0.2, 0.1, 0.16, m.skin, 0, -0.19, 0.11, head).castShadow = false; }                                                         // jaw
    const faceG = gather(head, _f0, 'face');
    const cap = (mat, r) => mesh(new T.SphereGeometry(r || 0.3, 9, 5, 0, Math.PI * 2, 0, Math.PI * 0.55), mat, 0, 0.01, 0, head);
    const _g0 = head.children.length;
    if (civ) { if (civ.hair !== 'none') cap(m.hair, 0.29); if (civ.hair === 'long') { box(0.44, 0.6, 0.13, m.hair, 0, -0.22, -0.2, head); [-1, 1].forEach(sd => box(0.08, 0.4, 0.2, m.hair, sd * 0.25, -0.16, -0.06, head)); } else if (civ.hair === 'short') box(0.42, 0.2, 0.1, m.hair, 0, -0.04, -0.22, head); }
    if (gc === 'fighter') { cap(m.armor, 0.31); box(0.06, 0.26, 0.06, m.armor, 0, 0, 0.28, head); box(0.07, 0.24, 0.36, m.cloth, 0, 0.38, -0.04, head); }
    if (gc === 'rogue') { cap(m.cloth, 0.31); box(0.46, 0.44, 0.14, m.cloth, 0, -0.08, -0.22, head); box(0.4, 0.15, 0.1, m.armor2, 0, -0.12, 0.2, head); const tip = mesh(new T.ConeGeometry(0.12, 0.3, 5), m.cloth, 0, 0.3, -0.12, head); tip.rotation.x = -0.9; }
    if (rcls === 'warlock') { mesh(new T.SphereGeometry(0.34, 9, 6, 0, Math.PI * 2, 0, Math.PI * 0.62), m.cloth, 0, 0.02, -0.04, head).rotation.x = -0.3; box(0.5, 0.5, 0.14, m.cloth, 0, -0.12, -0.24, head); mesh(new T.ConeGeometry(0.1, 0.3, 5), m.cloth, 0, 0.3, -0.2, head).rotation.x = -1.1; [-1, 1].forEach(sd => { const e = new T.Mesh(new T.SphereGeometry(0.03, 5, 4), new T.MeshBasicMaterial({ color: 0x8aff9a })); e.position.set(sd * 0.095, 0.033, 0.262); head.add(e); }); }
    else if (gc === 'sorcerer') { cap(m.hair, 0.29); box(0.42, 0.55, 0.12, m.hair, 0, -0.2, -0.22, head); for (let i = 0; i < 5; i++) { const a = -1 + i * 0.5; mesh(new T.ConeGeometry(0.045, i === 2 ? 0.26 : 0.18, 4), m.trim, Math.sin(a) * 0.24, 0.3, Math.cos(a) * 0.2, head); } }
    if (gc === 'cleric') {
      cap(m.cloth, 0.31); box(0.46, 0.46, 0.14, m.cloth, 0, -0.1, -0.22, head);
      if (rcls === 'druid') { [-1, 1].forEach(sd => { const a = new T.Group(); a.position.set(sd * 0.16, 0.26, 0); a.rotation.z = -sd * 0.5; head.add(a); const horn = new T.MeshLambertMaterial({ color: 0xd8c8a0, flatShading: true }); mesh(new T.CylinderGeometry(0.022, 0.035, 0.34, 5), horn, 0, 0.16, 0, a); const t1 = mesh(new T.CylinderGeometry(0.015, 0.022, 0.18, 4), horn, sd * 0.06, 0.24, 0, a); t1.rotation.z = -sd * 0.8; const t2 = mesh(new T.CylinderGeometry(0.015, 0.02, 0.14, 4), horn, -sd * 0.04, 0.3, 0.03, a); t2.rotation.z = sd * 0.6; }); const leaf = new T.MeshLambertMaterial({ color: 0x4f7a34, flatShading: true }); [-1, 1].forEach(sd => [0, 1, 2].forEach(k => { const l = mesh(new T.ConeGeometry(0.11, 0.26, 4), leaf, sd * (w / 2 + 0.02 + k * 0.05), 0.68 - k * 0.05, (k - 1) * 0.12, torso); l.rotation.z = sd * (1.2 + k * 0.2); })); }
      else {
      const halo = new T.Mesh(new T.TorusGeometry(0.27, 0.03, 6, 18), new T.MeshBasicMaterial({ color: 0xffe08a })); halo.rotation.x = Math.PI / 2; halo.position.y = 0.48; head.add(halo);
      glows.push(gfx.glow(0xffc860, 1.1, 0, 0.48, 0, head, 0.45));
      }
    }
    const gearG = gather(head, _g0, 'gear');
    if (look.race === 'elf' || look.race === 'drow') [-1, 1].forEach(sd => { const e = mesh(new T.ConeGeometry(0.06, 0.26, 4), m.skin, sd * 0.27, 0.06, -0.02, head); e.rotation.z = -sd * 0.9; });
    if (look.race === 'tiefling') [-1, 1].forEach(sd => { const e = mesh(new T.ConeGeometry(0.07, 0.38, 5), m.dark, sd * 0.17, 0.3, 0.06, head); e.rotation.x = -0.6; e.rotation.z = -sd * 0.35; });
    if (look.race === 'halforc') [-1, 1].forEach(sd => mesh(new T.ConeGeometry(0.035, 0.12, 4), new T.MeshLambertMaterial({ color: 0xf2ead8 }), sd * 0.09, -0.12, 0.23, head));
    if (look.race === 'dwarf') box(0.34, 0.32, 0.16, m.hair, 0, -0.24, 0.17, head);

    // arms: model faces +Z, weapon hand is on -X
    const armR = new T.Group(), armL = new T.Group(); armR.position.set(-(w / 2 + 0.11), 0.56, 0); armL.position.set(w / 2 + 0.11, 0.56, 0); torso.add(armR, armL);
    const sleeve = civ ? cm.arm : gc === 'sorcerer' ? m.cloth : m.armor2, cuff = civ ? cm.fore : sleeve;
    [armR, armL].forEach((a, i) => { box(0.2, 0.28, 0.22, sleeve, 0, -0.12, 0, a);                                 // upper arm
      const f = new T.Group(); f.position.y = -0.27; a.add(f); a.userData.fore = f;                                 // the elbow
      mesh(new T.SphereGeometry(0.105, 6, 5), cuff, 0, 0, -0.01, f);
      box(0.18, 0.24, 0.2, cuff, 0, -0.11, 0, f);                                                                // forearm
      if (gc === 'fighter' || gc === 'cleric') box(0.215, 0.1, 0.235, m.trim, 0, -0.17, 0, f);                   // gauntlet cuff
      else if (gc === 'rogue') box(0.2, 0.14, 0.22, m.dark, 0, -0.14, 0, f);                                      // wrapped wrists
      box(0.13, 0.12, 0.16, gc === 'fighter' ? m.armor2 : m.skin, 0, -0.27, 0.01, f); box(0.05, 0.06, 0.08, gc === 'fighter' ? m.armor2 : m.skin, (i ? -1 : 1) * 0.075, -0.25, 0.05, f); });   // palm and thumb
    const foreR = armR.userData.fore, foreL = armL.userData.fore;
    const hand = (arm) => { const h = new T.Group(); h.position.y = -0.25; arm.userData.fore.add(h); return h; };
    const hR = hand(armR), hL = hand(armL);
    const blade = (h, len) => { box(0.09, 0.04, len, m.weapon, 0, 0, len / 2 + 0.1, h); box(0.3, 0.07, 0.07, m.trim, 0, 0, 0.1, h); if (g.weapon || wsk) glows.push(gfx.glow(wsk ? wsk.glow : WCOL[g.weapon], 0.7, 0, 0, len * 0.6, h, 0.55)); };
    const arm = look.arm ? String(look.arm).split('_')[1] : '', wglow = (z, hh) => { if (g.weapon || wsk) glows.push(gfx.glow(wsk ? wsk.glow : WCOL[g.weapon], 0.7, 0, 0, z, hh, 0.55)); };
    const wc = civ ? 'none' : ({ axe: 'fighter', halberd: 'fighter', hammer: 'fighter', spear: 'fighter', rapier: 'rogue', chain: 'rogue', axes: 'rogue', flail: 'cleric', staff: 'cleric', pick: 'cleric' })[arm] || cls;      // any frame can carry any shape of weapon
    const shaft = (hh, len, z0) => { const s = mesh(new T.CylinderGeometry(0.035, 0.035, len, 5), m.dark, 0, 0, (z0 || 0) + len / 2, hh); s.rotation.x = Math.PI / 2; return s; };
    if (wc === 'fighter' && arm === 'axe') { shaft(hR, 1.25, -0.15); box(0.05, 0.42, 0.34, m.weapon, 0, 0.14, 0.95, hR); box(0.05, 0.2, 0.2, m.weapon, 0, -0.12, 0.95, hR); box(0.08, 0.1, 0.12, m.trim, 0, 0, 0.95, hR); wglow(0.95, hR); }
    else if (wc === 'fighter' && arm === 'halberd') { shaft(hR, 2.0, -0.55); box(0.05, 0.42, 0.3, m.weapon, 0, 0.15, 1.22, hR); box(0.05, 0.14, 0.18, m.weapon, 0, -0.1, 1.2, hR); const tp = mesh(new T.ConeGeometry(0.06, 0.34, 4), m.weapon, 0, 0, 1.6, hR); tp.rotation.x = Math.PI / 2; box(0.1, 0.1, 0.12, m.trim, 0, 0, 1.2, hR); wglow(1.3, hR); }
    else if (wc === 'fighter' && arm === 'hammer') { shaft(hR, 1.1, -0.1); box(0.24, 0.24, 0.4, m.weapon, 0, 0, 0.95, hR); box(0.27, 0.27, 0.08, m.trim, 0, 0, 0.78, hR); box(0.27, 0.27, 0.08, m.trim, 0, 0, 1.12, hR); wglow(0.95, hR); }
    else if (wc === 'fighter' && arm === 'spear') {
      shaft(hR, 1.9, -0.5); const tip = mesh(new T.ConeGeometry(0.08, 0.36, 4), m.weapon, 0, 0, 1.56, hR); tip.rotation.x = Math.PI / 2; box(0.16, 0.05, 0.05, m.trim, 0, 0, 1.36, hR); wglow(1.5, hR);
      const sh = mesh(new T.CylinderGeometry(0.4, 0.4, 0.07, 6), m.armor2, 0.1, -0.05, 0.12, foreL); sh.rotation.z = Math.PI / 2; sh.scale.z = 0.85;
    }
    else if (wc === 'fighter') {
      blade(hR, 1.0);
      const sh = mesh(new T.CylinderGeometry(0.4, 0.4, 0.07, 6), m.armor2, 0.1, -0.05, 0.12, foreL); sh.rotation.z = Math.PI / 2; sh.scale.z = 0.85;
      const boss = mesh(new T.CylinderGeometry(0.16, 0.16, 0.1, 6), m.trim, 0.14, -0.05, 0.12, foreL); boss.rotation.z = Math.PI / 2;
    }
    if (wc === 'rogue' && arm === 'rapier') { box(0.04, 0.03, 1.0, m.weapon, 0, 0, 0.6, hR); const cup = mesh(new T.SphereGeometry(0.1, 7, 5, 0, 6.28, 0, 1.6), m.trim, 0, 0, 0.12, hR); cup.rotation.x = Math.PI / 2; wglow(0.7, hR); blade(hL, 0.32); }
    else if (wc === 'rogue' && arm === 'chain') { for (let i = 0; i < 8; i++) box(0.05, 0.05, 0.09, m.dark, Math.sin(i * 1.3) * 0.04, -i * 0.02, 0.15 + i * 0.13, hR); mesh(new T.IcosahedronGeometry(0.12, 0), m.weapon, 0, -0.16, 1.22, hR); wglow(1.2, hR); blade(hL, 0.32); }
    else if (wc === 'rogue' && arm === 'axes') [hR, hL].forEach(hh => { shaft(hh, 0.5, -0.05); box(0.04, 0.24, 0.2, m.weapon, 0, 0.1, 0.4, hh); box(0.06, 0.07, 0.1, m.trim, 0, 0, 0.4, hh); wglow(0.4, hh); });
    else if (wc === 'rogue') { blade(hR, 0.5); blade(hL, 0.5); }
    if (wc === 'cleric' && arm === 'flail') { shaft(hR, 0.55, 0); [0.62, 0.72, 0.82].forEach((z, i) => box(0.04, 0.04, 0.07, m.dark, 0, -i * 0.05, z, hR)); mesh(new T.IcosahedronGeometry(0.16, 0), M(P.weapon, true, 0x7a5a10), 0, -0.2, 0.95, hR); for (let i = 0; i < 6; i++) { const sp = mesh(new T.ConeGeometry(0.035, 0.12, 4), m.trim, Math.cos(i) * 0.15, -0.2 + Math.sin(i * 2.1) * 0.15, 0.95 + Math.sin(i) * 0.15, hR); sp.rotation.set(i, i * 2, 0); } glows.push(gfx.glow((wsk && wsk.glow) || WCOL[g.weapon] || 0xffd060, 0.9, 0, -0.2, 0.95, hR, 0.55)); }
    else if (wc === 'cleric' && arm === 'staff') { shaft(hR, 1.9, -0.7); const rg = mesh(new T.TorusGeometry(0.1, 0.025, 5, 10), m.trim, 0, 0, 1.12, hR); mesh(new T.OctahedronGeometry(0.13, 0), M(P.weapon, true, 0x7a5a10), 0, 0, 1.3, hR); glows.push(gfx.glow((wsk && wsk.glow) || WCOL[g.weapon] || 0xffd060, 0.9, 0, 0, 1.3, hR, 0.55)); }
    else if (wc === 'cleric' && arm === 'pick') { shaft(hR, 0.95, -0.05); box(0.07, 0.56, 0.08, M(P.weapon, true, 0x7a5a10), 0, 0.06, 0.82, hR); const pt = mesh(new T.ConeGeometry(0.05, 0.22, 4), M(P.weapon, true, 0x7a5a10), 0, 0.44, 0.82, hR); box(0.12, 0.12, 0.12, m.trim, 0, 0, 0.82, hR); glows.push(gfx.glow((wsk && wsk.glow) || WCOL[g.weapon] || 0xffd060, 0.8, 0, 0.2, 0.82, hR, 0.5)); }
    else if (wc === 'cleric') {
      const hd = mesh(new T.CylinderGeometry(0.035, 0.035, 0.8, 5), m.dark, 0, 0, 0.35, hR); hd.rotation.x = Math.PI / 2;
      mesh(new T.IcosahedronGeometry(0.17, 0), M(P.weapon, true, 0x7a5a10), 0, 0, 0.78, hR);
      glows.push(gfx.glow((wsk && wsk.glow) || WCOL[g.weapon] || 0xffd060, 1.0, 0, 0, 0.78, hR, 0.6));
    }
    let orbs = null;
    if (gc === 'sorcerer') {
      const oc = (wsk && wsk.glow) || WCOL[g.weapon] || (arm === 'frost' ? 0x9fe0ff : arm === 'spark' ? 0xfff070 : arm === 'acid' ? 0x9be35a : 0xff8a3c);
      orbs = [hR, hL].map(h => { const o = new T.Mesh(new T.SphereGeometry(0.1, 8, 6), new T.MeshBasicMaterial({ color: 0xfff0c0 })); o.position.z = 0.08; h.add(o); const gl = gfx.glow(oc, 0.9, 0, 0, 0.08, h, 0.9); glows.push(gl); return gl; });
    }
    const castGlow = gfx.glow(0xffffff, 0.1, 0, 0, 0.2, hR, 0);

    // ---- outfit upgrades: armour tiers add real plates, not just a trim colour
    if (g.armor >= 1) {
      [armR, armL].forEach(a => { box(0.23, 0.18, 0.25, m.trim, 0, -0.1, 0, a.userData.fore); box(0.25, 0.05, 0.27, m.armor, 0, -0.2, 0, a); });
      [legL, legR].forEach(l => { box(0.28, 0.17, 0.33, m.trim, 0, -0.16, 0.02, l); box(0.25, 0.16, 0.29, m.trim, 0, -0.12, 0.02, l.userData.shin); });
      box(w * 0.74, 0.07, 0.05, m.trim, 0, 0.56, 0.22, torso); box(w * 0.5, 0.07, 0.05, m.trim, 0, 0.22, 0.22, torso); box(w * 0.74, 0.07, 0.05, m.trim, 0, 0.4, -0.22, torso);
    }
    if (g.armor >= 2) {
      [-1, 1].forEach(sd => { const sp = mesh(new T.ConeGeometry(0.07, 0.32, 4), m.trim, sd * (w / 2 + 0.1), 0.88, 0, torso); sp.rotation.z = -sd * 0.5; box(0.06, 0.5, 0.05, m.trim, sd * w * 0.3, 0.34, 0.225, torso); });
      const gem = new T.Mesh(new T.OctahedronGeometry(0.09), new T.MeshBasicMaterial({ color: 0xff5a4a })); gem.position.set(0, 0.44, 0.26); torso.add(gem); glows.push(gfx.glow(0xff5a4a, 0.5, 0, 0.44, 0.3, torso, 0.6));
      box(0.22, 0.5, 0.04, m.trim, 0, -0.2, 0.24, torso); box(w + 0.08, 0.06, 0.48, m.trim, 0, 0.0, 0, torso);
    }
    if (g.weapon >= 1 && (cls === 'fighter' || cls === 'rogue')) { box(0.36, 0.05, 0.1, m.trim, 0, 0, 0.14, hR); mesh(new T.SphereGeometry(0.06, 6, 5), m.trim, 0, 0, -0.06, hR); }
    if (g.weapon >= 2) { const gm = new T.Mesh(new T.OctahedronGeometry(0.075), new T.MeshBasicMaterial({ color: 0x6ad0ff })); gm.position.set(0, 0.03, cls === 'cleric' ? 0.56 : 0.1); hR.add(gm); glows.push(gfx.glow(0x6ad0ff, 0.45, 0, 0.03, cls === 'cleric' ? 0.56 : 0.1, hR, 0.7)); }
    // ---- cosmetics bought from the Tailor
    const bone = () => M(0xe8dfc8), gold = () => M(0xf0c95a, true, 0x4a3406);
    const _h0 = head.children.length, _t0 = torso.children.length;
    if (cos.head === 'horned') [-1, 1].forEach(sd => { const a = mesh(new T.ConeGeometry(0.09, 0.42, 5), bone(), sd * 0.3, 0.2, 0, head); a.rotation.z = -sd * 1.0; const b = mesh(new T.ConeGeometry(0.06, 0.34, 5), bone(), sd * 0.5, 0.42, 0, head); b.rotation.z = -sd * 0.25; });
    if (cos.head === 'plague') { const bk = mesh(new T.ConeGeometry(0.11, 0.5, 5), M(0x2a2420), 0, -0.06, 0.42, head); bk.rotation.x = Math.PI / 2; [-1, 1].forEach(sd => { const e = new T.Mesh(new T.SphereGeometry(0.065, 8, 6), new T.MeshBasicMaterial({ color: 0x9fe8ff })); e.position.set(sd * 0.11, 0.05, 0.23); head.add(e); }); mesh(new T.CylinderGeometry(0.36, 0.36, 0.04, 10), M(0x1c1814), 0, 0.2, 0, head); mesh(new T.CylinderGeometry(0.2, 0.22, 0.2, 8), M(0x1c1814), 0, 0.3, 0, head); }
    if (cos.head === 'skull') { const sk = mesh(new T.SphereGeometry(0.29, 9, 7, 0, Math.PI), bone(), 0, 0.02, 0.02, head); box(0.09, 0.09, 0.05, m.dark, 0.1, 0.05, 0.27, head); box(0.09, 0.09, 0.05, m.dark, -0.1, 0.05, 0.27, head); for (let i = -2; i <= 2; i++) box(0.035, 0.07, 0.03, bone(), i * 0.05, -0.2, 0.24, head); }
    if (cos.head === 'laurel') { const gm = gold(); for (let i = 0; i < 12; i++) { const a = 0.5 + i * 0.47; if (a > 2.6 && a < 3.7) continue; const lf = mesh(new T.ConeGeometry(0.05, 0.16, 3), gm, Math.sin(a) * 0.3, 0.14, Math.cos(a) * 0.3, head); lf.rotation.set(0.6 * Math.cos(a), 0, -0.6 * Math.sin(a)); } }
    if (cos.head === 'crown') { const gm = gold(); mesh(new T.CylinderGeometry(0.27, 0.25, 0.12, 8, 1, true), gm, 0, 0.3, 0, head).material.side = T.DoubleSide; for (let i = 0; i < 6; i++) mesh(new T.ConeGeometry(0.05, 0.18, 4), gm, Math.cos(i * 1.047) * 0.26, 0.44, Math.sin(i * 1.047) * 0.26, head); const j = new T.Mesh(new T.OctahedronGeometry(0.05), new T.MeshBasicMaterial({ color: 0xc22a22 })); j.position.set(0, 0.31, 0.27); head.add(j); }
    if (cos.back === 'pack') { const br = mesh(new T.CylinderGeometry(0.14, 0.14, 0.6, 7), M(0x6a5a40), 0, 0.5, -0.32, torso); br.rotation.z = Math.PI / 2; box(0.16, 0.5, 0.14, M(0x4a3020), 0.2, 0.3, -0.3, torso).rotation.z = -0.3; for (let i = 0; i < 3; i++) mesh(new T.CylinderGeometry(0.012, 0.012, 0.3, 3), bone(), 0.26 + i * 0.03, 0.62, -0.3, torso).rotation.z = -0.3; }
    if (cos.back === 'greatcloak') { const gcl = new T.Group(); gcl.position.set(0, 0.64, -0.24); torso.add(gcl); box(w * 1.25, 1.25, 0.07, m.cloth, 0, -0.6, 0, gcl); box(w * 1.35, 0.2, 0.3, M(0x8a7a66), 0, 0.0, 0.1, gcl); gcl.rotation.x = 0.14; if (!cape) cape = gcl; else cape.visible = false, cape = gcl; }
    if (cos.back === 'banner') { mesh(new T.CylinderGeometry(0.03, 0.03, 1.9, 5), m.dark, 0, 1.1, -0.28, torso); box(0.5, 0.04, 0.04, m.dark, 0.2, 2.0, -0.28, torso); const bn = new T.Mesh(new T.PlaneGeometry(0.5, 0.95), new T.MeshLambertMaterial({ map: gfx.bannerTex('#' + P.cloth.toString(16).padStart(6, '0'), '#d9a93c'), transparent: true, alphaTest: 0.5, side: T.DoubleSide })); bn.position.set(0.22, 1.5, -0.28); torso.add(bn); }
    if (cos.back === 'wings') [-1, 1].forEach(sd => { const wg = new T.Group(); wg.position.set(sd * 0.12, 0.5, -0.24); wg.rotation.y = sd * 0.5; torso.add(wg); for (let i = 0; i < 5; i++) { const f = box(0.16, 0.75 - i * 0.07, 0.03, M(0x16141c), sd * (0.16 + i * 0.15), 0.12 - i * 0.05, -i * 0.02, wg); f.rotation.z = -sd * (0.5 + i * 0.22); } });
    if (cos.head === 'widehat') { mesh(new T.CylinderGeometry(0.52, 0.52, 0.04, 12), m.dark, 0, 0.24, 0, head); mesh(new T.CylinderGeometry(0.24, 0.28, 0.22, 10), m.dark, 0, 0.36, 0, head); box(0.5, 0.05, 0.02, m.trim, 0, 0.28, 0.27, head); const fe = mesh(new T.ConeGeometry(0.05, 0.6, 4), M(0xc22a22), -0.28, 0.5, -0.1, head); fe.rotation.set(0.5, 0, 0.7); }
    if (cos.head === 'jester') [[-0.26, 0.9, 0x7a1c22], [0, 0, 0xd9a93c], [0.26, -0.9, 0x245a44]].forEach(q => { const pt = mesh(new T.ConeGeometry(0.13, 0.5, 5), M(q[2]), q[0], 0.38, 0, head); pt.rotation.z = q[1] * 0.7; const bl = new T.Mesh(new T.SphereGeometry(0.06, 6, 5), new T.MeshBasicMaterial({ color: 0xffd36b })); bl.position.set(q[0] * 1.9, 0.52 - Math.abs(q[1]) * 0.12, 0); head.add(bl); });
    if (cos.head === 'antlers') [-1, 1].forEach(sd => { const bn = bone(), st = mesh(new T.CylinderGeometry(0.035, 0.05, 0.6, 5), bn, sd * 0.24, 0.5, 0, head); st.rotation.z = -sd * 0.5; [[0.36, 0.62, 0.9], [0.44, 0.8, 0.3], [0.3, 0.86, -0.4]].forEach(q => { const t = mesh(new T.ConeGeometry(0.03, 0.26, 4), bn, sd * q[0], q[1], 0, head); t.rotation.z = -sd * q[2]; }); });
    if (cos.head === 'thorns') { const ir = M(0x1c1a20, true); const rg = mesh(new T.TorusGeometry(0.29, 0.035, 5, 14), ir, 0, 0.2, 0, head); rg.rotation.x = Math.PI / 2; for (let i = 0; i < 10; i++) { const a = i * 0.628, sp = mesh(new T.ConeGeometry(0.03, 0.2, 4), ir, Math.cos(a) * 0.3, 0.26, Math.sin(a) * 0.3, head); sp.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); } }
    if (cos.head === 'lucky') { const gm = M(0x8aff9a, true, 0x1a6a2a); for (let i = 0; i < 12; i++) { const a = 0.5 + i * 0.47; if (a > 2.6 && a < 3.7) continue; const lf = mesh(new T.ConeGeometry(0.05, 0.16, 3), gm, Math.sin(a) * 0.3, 0.14, Math.cos(a) * 0.3, head); lf.rotation.set(0.6 * Math.cos(a), 0, -0.6 * Math.sin(a)); } glows.push(gfx.glow(0x8aff9a, 0.9, 0, 0.2, 0, head, 0.35)); }
    if (cos.back === 'greatsword') { const gs = new T.Group(); gs.position.set(0, 0.5, -0.3); gs.rotation.z = 0.6; torso.add(gs); box(0.13, 1.5, 0.04, M(0xcfd8e0, true), 0, 0.2, 0, gs); box(0.46, 0.08, 0.08, m.trim, 0, -0.52, 0, gs); box(0.08, 0.3, 0.07, m.dark, 0, -0.7, 0, gs); }
    if (cos.back === 'lanternpole') { mesh(new T.CylinderGeometry(0.03, 0.03, 2.1, 5), m.dark, -0.2, 1.2, -0.28, torso); box(0.4, 0.04, 0.04, m.dark, 0, 2.2, -0.28, torso); const lb = new T.Mesh(new T.BoxGeometry(0.2, 0.26, 0.2), new T.MeshBasicMaterial({ color: 0xfff0c8 })); lb.position.set(0.2, 2.02, -0.28); torso.add(lb); glows.push(gfx.glow(0xffb060, 1.6, 0.2, 2.0, -0.28, torso, 0.7)); }
    if (cos.back === 'skullrack') [-0.28, 0, 0.28].forEach((x, i) => { mesh(new T.CylinderGeometry(0.025, 0.025, 0.9 + (i === 1 ? 0.25 : 0), 4), m.dark, x, 1.0 + (i === 1 ? 0.12 : 0), -0.28, torso); const sk = mesh(new T.SphereGeometry(0.13, 7, 5), bone(), x, 1.5 + (i === 1 ? 0.25 : 0), -0.28, torso); sk.scale.set(1, 0.9, 1.1); box(0.05, 0.05, 0.03, m.dark, x - 0.05, 1.52 + (i === 1 ? 0.25 : 0), -0.16, torso); box(0.05, 0.05, 0.03, m.dark, x + 0.05, 1.52 + (i === 1 ? 0.25 : 0), -0.16, torso); });
    if (cos.head === 'exechood') { const hm = M(0x0c0a0c); hm.side = T.DoubleSide; const hd = mesh(new T.SphereGeometry(0.37, 9, 7, Math.PI / 2 + 0.3, Math.PI * 2 - 0.6, 0, 2.2), hm, 0, 0.02, -0.02, head); hd.scale.set(1, 1.1, 1.1); const tp = mesh(new T.ConeGeometry(0.2, 0.5, 5), hm, 0, 0.5, -0.05, head); tp.rotation.x = -0.25; [-0.09, 0.09].forEach(x => { const ey = new T.Mesh(new T.SphereGeometry(0.035, 5, 4), new T.MeshBasicMaterial({ color: 0xff4030 })); ey.position.set(x, 0.03, 0.3); head.add(ey); }); }
    if (cos.back === 'pennants') [-0.22, 0.22].forEach((x, i) => { mesh(new T.CylinderGeometry(0.02, 0.02, 1.6, 4), m.dark, x, 1.1, -0.28, torso); const fl = new T.Mesh(new T.PlaneGeometry(0.5, 0.32), new T.MeshLambertMaterial({ color: i ? 0xd9a93c : 0x7a1c22, side: T.DoubleSide })); fl.position.set(x + (i ? 0.25 : -0.25), 1.72, -0.28); torso.add(fl); });
    if (cos.head === 'vossband') { const bd = mesh(new T.CylinderGeometry(0.3, 0.3, 0.1, 10, 1, true), M(0x1a8a9a), 0, 0.12, 0, head); bd.material.side = T.DoubleSide; mesh(new T.TorusGeometry(0.07, 0.02, 4, 8), M(0xf0c95a, true), 0, 0.12, 0.31, head); box(0.08, 0.3, 0.02, M(0x1a8a9a), -0.1, -0.02, -0.3, head).rotation.z = 0.2; }
    if (cos.head === 'hood') { const hm = M(0x2a2428); hm.side = T.DoubleSide; const hd = mesh(new T.SphereGeometry(0.37, 9, 7, Math.PI / 2 + 0.75, Math.PI * 2 - 1.5, 0, 2.0), hm, 0, 0.02, -0.03, head); hd.scale.set(1, 1.08, 1.12); const tp = mesh(new T.ConeGeometry(0.16, 0.36, 5), hm, 0, 0.26, -0.3, head); tp.rotation.x = -1.9; }
    if (cos.head === 'mohawk') for (let i = -3; i <= 3; i++) { const a = Math.abs(i), sp = box(0.07, 0.3 - a * 0.045, 0.1, M(0xff3a8a, false, 0x5a0a2a), 0, 0.36 - a * a * 0.022, i * 0.09 - 0.02, head); sp.rotation.x = i * 0.16; }
    if (cos.head === 'candles') { const rg = mesh(new T.TorusGeometry(0.3, 0.03, 5, 12), M(0x1c1a20, true), 0, 0.2, 0, head); rg.rotation.x = Math.PI / 2; for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.5, cx = Math.cos(a) * 0.3, cz = Math.sin(a) * 0.3, ch = 0.12 + (i % 3) * 0.04; mesh(new T.CylinderGeometry(0.03, 0.035, ch, 5), M(0xefe6cc), cx, 0.22 + ch / 2, cz, head); const fl = new T.Mesh(new T.SphereGeometry(0.03, 5, 4), new T.MeshBasicMaterial({ color: 0xffd080 })); fl.position.set(cx, 0.26 + ch, cz); fl.scale.y = 1.6; head.add(fl); } glows.push(gfx.glow(0xffb060, 1.1, 0, 0.42, 0, head, 0.45)); }
    if (cos.head === 'dicecrown') { const gm = M(0xf0c95a, true, 0x6a4a08); const rg = mesh(new T.CylinderGeometry(0.3, 0.29, 0.12, 10, 1, true), gm, 0, 0.22, 0, head); rg.material.side = T.DoubleSide; for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.78, d = new T.Mesh(new T.BoxGeometry(0.13, 0.13, 0.13), new T.MeshBasicMaterial({ color: 0x9af6ff, transparent: true, opacity: 0.85 })); d.position.set(Math.cos(a) * 0.3, 0.38, Math.sin(a) * 0.3); d.rotation.set(0.6, a, 0.6); head.add(d); } glows.push(gfx.glow(0x6af0ff, 1.0, 0, 0.4, 0, head, 0.4)); }
    if (cos.back === 'quiver') { const qv = new T.Group(); qv.position.set(0.1, 0.45, -0.3); qv.rotation.z = -0.45; torso.add(qv); mesh(new T.CylinderGeometry(0.11, 0.09, 0.7, 6), M(0x4a2e1a), 0, 0, 0, qv); mesh(new T.CylinderGeometry(0.115, 0.115, 0.05, 6), m.trim, 0, 0.3, 0, qv); [-0.05, 0.02, 0.06].forEach((x, i) => { mesh(new T.CylinderGeometry(0.015, 0.015, 0.7, 4), M(0x8a6a4a), x, 0.55, (i - 1) * 0.04, qv); mesh(new T.ConeGeometry(0.035, 0.12, 4), M(0xcfd8e0, true), x, 0.95, (i - 1) * 0.04, qv); }); }
    if (cos.back === 'ratcage') { const cg = new T.Group(); cg.position.set(0, 0.5, -0.38); torso.add(cg); const ir = M(0x1c1a20, true); box(0.36, 0.03, 0.26, ir, 0, 0.17, 0, cg); box(0.36, 0.03, 0.26, ir, 0, -0.17, 0, cg); for (let i = 0; i < 5; i++) { mesh(new T.CylinderGeometry(0.012, 0.012, 0.34, 4), ir, -0.17 + i * 0.085, 0, -0.12, cg); if (i % 4 === 0) mesh(new T.CylinderGeometry(0.012, 0.012, 0.34, 4), ir, -0.17 + i * 0.085, 0, 0.12, cg); } const rt = mesh(new T.SphereGeometry(0.07, 6, 4), M(0x5a5052), 0, -0.1, 0, cg); rt.scale.set(1.5, 0.9, 1); mesh(new T.SphereGeometry(0.04, 5, 4), M(0x5a5052), 0.11, -0.08, 0, cg); box(0.14, 0.012, 0.012, M(0xc08a8a), -0.16, -0.12, 0, cg); }
    if (cos.back === 'moneybag') { const sk = mesh(new T.SphereGeometry(0.3, 8, 6), M(0x6a5236), 0, 0.42, -0.4, torso); sk.scale.set(1, 1.15, 0.85); mesh(new T.CylinderGeometry(0.1, 0.16, 0.14, 7), M(0x6a5236), 0, 0.78, -0.4, torso); mesh(new T.TorusGeometry(0.11, 0.02, 4, 8), m.trim, 0, 0.74, -0.4, torso).rotation.x = Math.PI / 2; [[-0.06, 0.88, -0.38], [0.05, 0.86, -0.42], [0.0, 0.9, -0.44], [0.2, 0.3, -0.62]].forEach(q => mesh(new T.CylinderGeometry(0.05, 0.05, 0.02, 7), M(0xf0c95a, true, 0x6a4a08), q[0], q[1], q[2], torso).rotation.x = q[0] * 6); }
    const hatG = gather(head, _h0, 'hat'), backG = gather(torso, _t0, 'back');
    let auraM = null;
    if (cos.aura) { const ac = (G.COSMETICS.find(x => x.id === cos.aura) || {}).color || 0xffffff; glows.push(gfx.glow(ac, 2.4, 0, 0.15, 0, root, 0.3)); auraM = [0, 1, 2, 3].map(() => { const s = gfx.glow(ac, 0.3, 0, 0.5, 0, root, 0.9); glows.push(s); return s; }); }
    // what you wear changes your outline, not only your colours
    const _k0 = head.children.length;
    if (G.kitModel && look.kit) G.kitModel(look.kit, { torso, head, armL, armR, foreL, foreR, legL, legR, m, w, cls, box, mesh, M, robed });
    if (head.children.length > _k0) head.children.slice(_k0).forEach(k => gearG.add(k));       // an armour set's helmet moves with the class headgear
    if (look.race === 'tiefling' && look.kit !== 'ashcloak') { let par = torso, y = 0.02, z = -0.22; for (let i = 0; i < 5; i++) { const sg = new T.Group(); sg.position.set(0, y, z); sg.rotation.x = i ? 0.42 : 0.9; par.add(sg); box(0.09 - i * 0.012, 0.09 - i * 0.012, 0.24, m.skin, 0, 0, -0.1, sg); par = sg; y = 0; z = -0.22; } mesh(new T.ConeGeometry(0.07, 0.16, 4), m.dark, 0, 0, -0.26, par).rotation.x = -Math.PI / 2; }
    if (look.adj) { const A = look.adj, fit = (g, a) => { if (!g || !a) return; g.position.y += a.y || 0; g.position.z += a.z || 0; if (a.s) g.scale.multiplyScalar(a.s); if (a.t) g.rotation.x += a.t; if (a.hide) g.visible = false; };
      fit(faceG, A.face); fit(gearG, A.gear); fit(hatG, A.hat); fit(backG, A.back); if (A.head && A.head.s) head.scale.multiplyScalar(A.head.s); }       // the Workshop's fit sliders
    const sc = (look.scale || 1) * race.scale, wide = { dwarf: 1.16, halforc: 1.09, elf: 0.93, drow: 0.94 }[look.race] || 1;
    root.scale.set(sc * wide, sc, sc * (look.race === 'elf' ? 0.96 : wide));
    root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });

    let lastAlpha = 1;
    const C = { root, body, mats, height: 1.9 * sc };
    // dismemberment: detach a limb (the caller throws it) and leave a wet stump where it was
    if (civ && civ.head) { head.scale.setScalar(civ.head); head.position.y += 0.2 * (civ.head - 1); }
    if (look.egg && G.EGG_MODEL) { try { G.EGG_MODEL(look.egg, { head, torso, body, root, hR, hL, foreL, foreR, armL, armR, legL, legR, w }); } catch (e) { } }
    C.limbs = { armL, armR, legL, legR, head, foreL: armL.userData.fore, foreR: armR.userData.fore, shinL: legL.userData.shin, shinR: legR.userData.shin, handL: hL, handR: hR }; C.wHand = hR;
    C.sever = function (part) { const g = C.limbs[part]; if (!g || !g.parent || g.userData.gone) return null; g.userData.gone = 1; const st = new T.Mesh(new T.SphereGeometry(part === 'head' ? 0.15 : 0.11, 6, 5), new T.MeshLambertMaterial({ color: 0x7a0a0a, flatShading: true })); st.position.copy(g.position); st.scale.y = 0.55; g.parent.add(st); const bn = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.1, 5), new T.MeshLambertMaterial({ color: 0xe6dcc4 })); bn.position.copy(g.position); bn.position.y -= 0.04; g.parent.add(bn); return g; };
    // Joint targets are computed per state, then eased toward, so stances blend instead of snapping.
    let cur = {}, dtp = 1 / 60, lastPT = null, fresh = 0, idle0 = 0, twR = 0, twL = 0;
    const CAP = { arx: 30, arz: 30, alx: 30, alz: 30, ll: 22, lr: 22, bx: 12, bz: 10, ty: 16, tz: 12, hx: 14, hz: 14, by: 4.5, bpz: 4.5, kl: 26, kr: 26, er: 30, el: 30, cape: 20, py: 30, wr: 26, wl: 26, nk: 18 };
    const J = (k, v, s) => { if (cur[k] == null) return (cur[k] = v); const a = 1 - Math.pow(1 - Math.min(0.999, s), dtp * 60), m = (CAP[k] || 30) * dtp; let d = (v - cur[k]) * a; if (d > m) d = m; else if (d < -m) d = -m; return (cur[k] += d); };
    const mix = G.lerp, eo = x => 1 - Math.pow(1 - x, 3), ei = x => x * x;
    const restL = cls === 'fighter' ? -0.9 : cls === 'rogue' || cls === 'sorcerer' ? -0.5 : 0.05;
    const FAM = { axe: 'heavy', hammer: 'heavy', pick: 'heavy', spear: 'pole', halberd: 'pole', staff: 'pole', rapier: 'fence', axes: 'dual', chain: 'swing', flail: 'swing', frost: 'orb', spark: 'orb', acid: 'orb' }[arm] || (cls === 'rogue' ? 'dual' : cls === 'sorcerer' ? 'orb' : '');
    let side = 1, prevHurt = 0, spinNow = 0;
    // pose: {moving, walk, act:'idle|swing|cast|stun|dodge|ko', prog, step (combo step), hurt, guard, flash, alpha, t, glow}
    C.pose = function (p) {
      const t = p.t || 0, act = p.act || 'idle', mv = p.moving && act !== 'ko' && act !== 'dodge';
      for (const k in C.limbs) { const L = C.limbs[k]; if (k !== 'head') { L.rotation.y = 0; L.rotation.z = 0; } }       // the pose sets only the swing of legs, shins, forearms and hands; the side and twist start from zero every frame, or a sprawl, flinch or finisher bend adds itself again each frame and the joint winds round
      if (fresh === 1) { cur = {}; fresh = 2; }       // a figure posed once (a portrait, a stall-keeper) takes its pose outright
      dtp = lastPT == null || t <= lastPT || t - lastPT > 0.2 ? 1 / 60 : Math.max(1 / 240, t - lastPT); lastPT = t;
      const sw = mv ? Math.sin(p.walk) : 0, k = Math.max(0, Math.min(1, p.prog || 0));
      const q = { by: Math.sin(t * 2.4) * 0.015, bx: 0.06, bz: Math.sin(t * 1.2) * 0.02, bpz: 0, ll: 0.05, lr: -0.05, ty: Math.sin(t * 1.2) * 0.04, tz: 0, hx: 0, hz: 0,
        arx: -0.45 + Math.sin(t * 2.4) * 0.04, arz: 0, alx: restL + Math.sin(t * 2.4 + 1) * 0.03, alz: 0, cape: 0.16 + Math.sin(t * 2) * 0.04 };
      let snap = 0.28;
      if (mv) { const sd = Math.max(0.7, Math.min(1.35, p.stride || 1)); q.by = Math.abs(Math.cos(p.walk)) * 0.05 - 0.018; q.bx = 0.085; q.ll = sw * 0.8 * sd; q.lr = -sw * 0.8 * sd; q.ty = sw * 0.16; q.arx += -sw * 0.38; q.alx += sw * 0.38; q.cape = 0.52 + sw * 0.1; q.hx = -0.06; snap = 0.5;
        const mf = p.mf == null ? 1 : p.mf, ms = p.ms || 0;
        if (mf < -0.3) { const b = Math.min(1, -mf); q.bx = mix(0.2, -0.04, b); q.ll *= mix(1, 0.5, b); q.lr *= mix(1, 0.5, b); q.by = Math.abs(Math.cos(p.walk)) * 0.05 - 0.05; q.hx = 0.04; q.cape = 0.2; }       // giving ground: short steps, weight back
        if (Math.abs(ms) > 0.35) { const a = Math.min(1, Math.abs(ms)); q.bz += ms * 0.13; q.tz -= ms * 0.08; q.ll *= mix(1, 0.62, a); q.lr *= mix(1, 0.62, a); q.by -= 0.03 * a; q.bx = mix(q.bx, 0.12, a); }       // circling: a crouched side-step
      }
      if (act === 'swing') {
        snap = k < 0.07 || k > 0.9 ? 0.45 : 1; const thrustMv = p.mv === 'drive' || p.mv === 'riposte' || p.mv === 'backstab', famAnim = !p.mv && (FAM === 'heavy' || FAM === 'swing' || FAM === 'dual' || arm === 'halberd' || arm === 'staff'), step = (p.chg && (thrustMv || p.mv === 'spin' || p.mv === 'rise' || p.mv === 'lowcut' || p.mv === 'bash')) ? 0 : (p.sty === 2 && !famAnim) || p.mv === 'smite' || p.mv === 'chop' ? 2 : (p.step || 0), w = Math.min(1, k / 0.5), r = Math.max(0, (k - 0.5) / 0.5);
        const rb = Math.max(0, (r - 0.3) / 0.7), cock = eo(Math.min(1, w / 0.6)), hit = ei(Math.max(0, (w - 0.6) / 0.4)), back = rb * rb * (3 - 2 * rb), amp = p.wt ? Math.max(0.5, Math.min(1, p.wt / 0.24)) : 1;
        const seq = (ready, cocked, struck) => k < 0.5 ? mix(mix(ready, ready + (cocked - ready) * amp, cock), struck, hit) : mix(struck, ready, back);
        if (step === 0) { q.arx = seq(-0.45, -2.6, 0.3); q.arz = seq(0, -0.5, 0.5); q.ty = seq(0, 0.6, -0.65); q.bx = seq(0.06, -0.06, 0.3); }
        else if (step === 1) { q.arx = seq(-0.45, -1.35, -1.15); q.arz = seq(0, 1.0, -1.2); q.ty = seq(0, -0.75, 0.8); q.bx = seq(0.06, 0.06, 0.22); }
        else { q.arx = seq(-0.45, -3.05, 0.5); q.alx = seq(restL, -2.9, 0.4); q.bx = seq(0.06, -0.3, 0.5); q.by = k < 0.5 ? Math.sin(w * Math.PI) * 0.42 : 0; q.ll = q.lr = k < 0.5 ? Math.sin(w * Math.PI) * 0.7 : 0; q.hx = seq(0, -0.3, 0.2); }
        if (p.sty === 1 && step < 2) { q.arx = seq(-0.45, 0.35, -1.62); q.arz = seq(0, 0.25, 0); q.ty = seq(0, 0.7, -0.45); q.bx = seq(0.06, -0.05, 0.34); q.ll = seq(0.05, -0.2, 0.55); q.lr = seq(-0.05, 0.2, -0.45); if (FAM === 'pole') { q.alx = seq(restL, -0.5, -1.4); q.alz = seq(0, -0.35, -0.25); } }       // a thrust, for anything with a point
        if (step < 2 && p.sty !== 1) { q.ll = seq(0.05, -0.28, 0.5); q.lr = seq(-0.05, 0.3, -0.42); q.by = -0.07 * (k < 0.5 ? cock : 1 - back); q.hx = seq(0, -0.12, 0.16); }      // weight goes back, then through the lead leg
        if (p.sty === 3) { q.arx = seq(-0.45, -1.5, -1.42); q.arz = seq(0, 1.5, -1.6); q.alx = seq(restL, -1.3, -1.15); q.alz = seq(0, 0.9, -0.9); q.ty = seq(0, -1.15, 1.25); q.bx = seq(0.06, 0.12, 0.32); q.by = -0.12 * (k < 0.5 ? cock : 1 - back); q.ll = seq(0.05, 0.38, -0.3); q.lr = seq(-0.05, -0.42, 0.52); q.hx = seq(0, 0.1, 0.05); }      // a full sweep: the whole body turns through it
        if (k >= 0.5) { const sg = Math.sin(r * Math.PI); q.by -= sg * 0.05; q.bx += sg * 0.08; q.hx += sg * 0.1; }      // the blow lands and the weight has to come back
        q.bpz = seq(0, -0.1, 0.24); q.cape = 0.3 + hit * 0.5;
        if ((cls === 'rogue' || FAM === 'dual') && step < 2 && !p.mv) { if (step === 1) { const ax = q.arx, az = q.arz; q.arx = seq(-0.45, -0.9, -0.7); q.arz = seq(0, -0.3, 0.2); q.alx = ax; q.alz = -az; }       // two blades: the second cut comes off the other hand
          else { q.alx = seq(restL, -0.9, -0.75); q.alz = seq(0, 0.3, -0.2); } }
        // ---- every family of weapon moves its own way
        if (!p.mv && step < 2) {
          if (FAM === 'heavy') { if (step === 0) { q.arx = seq(-0.45, -2.85, 0.15); q.arz = seq(-0.3, -0.95, 0.75); q.alx = seq(-1.45, -2.6, 0.0); q.alz = seq(0.5, -0.2, 0.3); q.ty = seq(0.45, 1.05, -0.95); q.bx = seq(0.1, -0.2, 0.5); q.by = seq(0, 0.06, -0.2); q.ll = seq(0.05, -0.35, 0.7); q.lr = seq(-0.05, 0.35, -0.6); q.hx = seq(0, -0.25, 0.3); }       // hauled off the shoulder and through, the whole back in it
            else { q.arx = seq(-0.45, 0.45, -2.3); q.arz = seq(0, 0.95, -0.5); q.alx = seq(-1.45, 0.2, -2.0); q.alz = seq(0.5, 0.6, -0.1); q.ty = seq(0, -1.0, 0.75); q.bx = seq(0.1, 0.5, -0.2); q.by = seq(0, -0.2, 0.1); q.ll = seq(0.05, 0.5, -0.2); q.lr = seq(-0.05, -0.5, 0.3); q.hx = seq(0, 0.25, -0.3); } }       // and dragged back up the other way
          else if (arm === 'halberd') { const sd = step ? -1 : 1; q.arx = seq(-1.15, -1.35, -1.2); q.arz = seq(0.1, 1.5 * sd, -1.45 * sd); q.alx = seq(-1.0, -1.2, -1.15); q.alz = seq(-0.5, 1.0 * sd, -1.0 * sd); q.ty = seq(0.55, -1.15 * sd, 1.15 * sd); q.bx = seq(0.2, 0.15, 0.36); q.by = -0.14 * (k < 0.5 ? cock : 1 - back); q.ll = seq(0.05, 0.42, -0.3); q.lr = seq(-0.05, -0.45, 0.5); }       // a long hooking sweep at arm's length
          else if (arm === 'staff' && FAM === 'pole') { if (step === 0) { q.arx = seq(-1.15, -2.1, -0.5); q.arz = seq(0.1, -0.4, 0.5); q.alx = seq(-1.0, -0.3, -1.75); q.alz = seq(-0.5, 0.2, -0.5); q.ty = seq(0.55, 0.85, -0.8); q.bx = seq(0.2, 0.0, 0.3); }
            else { q.arx = seq(-1.15, -0.3, -1.85); q.arz = seq(0.1, 0.6, -0.4); q.alx = seq(-1.0, -2.0, -0.4); q.alz = seq(-0.5, -0.2, 0.4); q.ty = seq(0.55, -0.85, 0.8); q.bx = seq(0.2, 0.0, 0.3); } q.ll = seq(0.05, -0.2, 0.45); q.lr = seq(-0.05, 0.2, -0.4); }       // one end, then the other: the staff never stops turning
          else if (FAM === 'fence') { q.alx = 0.85; q.alz = 0.25; if (step === 1) { q.arx = seq(-1.5, -1.75, -1.25); q.arz = seq(0, -0.75, 0.65); q.ty = seq(0.75, 0.95, 0.35); q.bx = seq(0.05, 0.0, 0.2); } else { q.ll = seq(0.32, -0.1, 1.05); q.lr = seq(-0.36, 0.1, -0.9); q.by = seq(-0.04, 0, -0.2); q.ty = seq(0.75, 0.95, 0.25); q.bpz = seq(0, -0.12, 0.4); } }       // side-on, off hand behind: a full lunge, then a flick of the wrist
        }
        if (!p.mv && step < 2) {       // and within a family, each weapon has its own hand
          if (arm === 'pick') { if (step === 0) { q.arx = seq(-0.45, -2.95, -0.85); q.arz = seq(0, -0.15, 0.1); q.alx = seq(restL, -0.9, -0.2); q.alz = seq(0, 0.3, 0); q.ty = seq(0, 0.45, -0.5); q.bx = seq(0.06, -0.18, 0.45); q.by = seq(0, 0.04, -0.12); q.hx = seq(0, -0.2, 0.25); }       // a one-handed overhand peck, point first
            else { q.arx = seq(-0.45, -0.15, -2.45); q.arz = seq(0, 0.75, -0.3); q.alx = seq(restL, -0.3, -0.9); q.alz = 0; q.ty = seq(0, -0.65, 0.5); q.bx = seq(0.06, 0.32, -0.12); q.by = seq(0, -0.12, 0.05); } }       // then ripped back up and out
          else if (cls === 'druid' && arm === 'axes') { if (step === 0) { q.arx = seq(-1.1, -1.5, -1.3); q.arz = seq(0.35, -1.45, 0.95); q.alx = seq(-1.1, -1.5, -1.3); q.alz = seq(-0.35, 1.45, -0.95); q.ty = 0; q.bx = seq(0.24, 0.02, 0.42); q.by = seq(-0.04, 0, -0.14); }       // sickles: arms thrown wide and hooked in together, like reaping
            else { q.arx = seq(-1.1, -0.15, -2.35); q.arz = seq(0.35, 0.4, -0.2); q.alx = seq(-1.1, -2.35, -0.25); q.alz = seq(-0.35, 0.2, -0.4); q.ty = seq(0, -0.55, 0.55); q.bx = seq(0.24, 0.3, 0.05); } }       // one rakes up as the other comes down
          else if (cls === 'rogue' && (arm === 'basic' || !arm)) { if (step === 0) { q.arx = seq(-1.1, -0.5, -1.68); q.arz = 0.1; q.alx = -1.25; q.alz = -0.35; q.ty = seq(0, 0.55, -0.42); q.bx = seq(0.24, 0.16, 0.34); q.bpz = seq(0, -0.06, 0.24); }       // daggers: a short jab from the hip
            else { q.arx = -1.0; q.arz = 0.3; q.alx = seq(-1.1, -1.65, -1.2); q.alz = seq(-0.35, -1.15, 0.95); q.ty = seq(0, -0.75, 0.62); q.bx = seq(0.24, 0.2, 0.36); } }       // and the off hand opens them up backhanded
          else if (arm === 'chain') { q.arx = seq(-0.55, -3.0, -1.5); q.arz = seq(0.3, -0.35, 0); q.alx = seq(restL, -0.7, 0.35); q.alz = 0; q.ty = seq(0.3, 0.55, -0.42); q.bx = seq(0.06, -0.28, 0.42); q.by = seq(0, 0.05, -0.1); q.ll = seq(0.05, -0.3, 0.6); q.lr = seq(-0.05, 0.3, -0.5); q.hx = seq(0, -0.2, 0.2); }       // cracked like a whip: up and back, then snapped out straight
        }
        if (!p.mv && step === 2 && !p.chg) {       // the third blow of a combo is the weapon's own flourish, not everybody's jump-chop
          if (FAM === 'dual' || (cls === 'rogue' && (arm === 'basic' || !arm))) { q.by = k < 0.5 ? Math.sin(w * Math.PI) * 0.2 : 0; q.ll = q.lr = k < 0.5 ? Math.sin(w * Math.PI) * 0.35 : 0; q.arx = seq(-1.1, -1.7, -1.2); q.arz = seq(0.35, -1.55, 1.35); q.alx = seq(-1.1, -1.7, -1.2); q.alz = seq(-0.35, 1.55, -1.35); q.bx = seq(0.2, -0.12, 0.5); q.hx = seq(0, -0.2, 0.2); q.ty = 0; }       // both blades out wide, then crossed through the target
          else if (FAM === 'fence') { q.by = 0; q.arx = seq(-1.5, -1.0, -1.62); q.arz = 0; q.alx = 0.95; q.alz = 0.3; q.ty = seq(0.75, 0.95, 0.1); q.bx = seq(0.05, 0.1, 0.78); q.ll = seq(0.3, -0.3, 1.25); q.lr = seq(-0.36, 0.2, -1.1); q.bpz = seq(0, -0.15, 0.62); q.hx = seq(0, 0, -0.62); }       // the flèche: everything thrown down the line of the blade
          else if (FAM === 'heavy') { q.by = k < 0.5 ? Math.sin(w * Math.PI) * 0.3 : -0.14 * (1 - back); q.arx = seq(-0.45, -3.25, 0.5); q.arz = 0; q.alx = seq(-1.45, -3.2, 0.5); q.alz = seq(0.5, 0.25, 0.1); q.ty = 0; q.bx = seq(0.1, -0.32, 0.5); q.hx = seq(0, -0.3, 0.25); q.ll = seq(0.05, 0.2, 0.6); q.lr = seq(-0.05, -0.2, -0.5); }       // both hands, right over the top, and the whole body follows it into the sand
          else if (FAM === 'swing') { const tw = k < 0.5 ? cock * 12.56 : 0; q.spin = k < 0.5 ? tw : null; q.arx = seq(-0.45, -2.2, -1.0); q.arz = seq(0.3, -1.5, 1.4); q.alx = seq(restL, -1.2, -0.3); q.alz = seq(0, 0.9, 0.2); q.bx = seq(0.06, -0.1, 0.2); q.by = seq(0, 0.05, -0.06); }       // twice round the head with the whole body turning under it, then let go at them
          else if (arm === 'staff') { q.arx = seq(-1.15, -2.9, 0.1); q.arz = seq(0.1, -0.3, 0.2); q.alx = seq(-1.0, -2.7, 0.0); q.alz = seq(-0.5, 0.2, 0.3); q.ty = seq(0.55, -0.5, 0.5); q.bx = seq(0.2, -0.2, 0.42); q.by = seq(0, 0.06, -0.1); q.ll = seq(0.05, -0.3, 0.7); q.lr = seq(-0.05, 0.3, -0.6); }       // the butt comes up under the chin, then the head of the staff comes down on the crown
          else if (arm === 'halberd') { q.by = -0.1 * (k < 0.5 ? cock : 1 - back); q.arx = seq(-0.45, -1.25, -1.05); q.arz = seq(0.3, 1.7, -1.5); q.alx = seq(-1.0, -1.3, -1.1); q.alz = seq(-0.5, 1.3, -1.4); q.ty = seq(0.2, -1.1, 1.1); q.bx = seq(0.1, 0.2, 0.35); q.ll = seq(0.05, 0.3, -0.2); q.lr = seq(-0.05, -0.4, 0.5); }
          else if (cls === 'fighter' && (arm === 'basic' || !arm)) { q.spin = k < 0.5 ? -cock * 6.283 : null; q.arx = seq(-0.45, -1.6, -1.3); q.arz = seq(0, -1.4, 1.3); q.alx = seq(-1.2, -0.6, -1.0); q.alz = seq(0, 0.6, 0.2); q.bx = seq(0.06, 0.05, 0.35); q.by = -0.05 * (k < 0.5 ? cock : 1 - back); q.ll = seq(0.05, 0.25, 0.45); q.lr = seq(-0.05, -0.25, -0.35); }
          else if (cls === 'cleric' && (arm === 'basic' || !arm)) { q.by = k < 0.5 ? Math.sin(w * Math.PI) * 0.42 : -0.12 * (1 - back); q.arx = seq(-0.45, -3.1, 0.35); q.arz = seq(0, -0.3, 0.1); q.alx = seq(-0.4, -2.2, 0.2); q.alz = seq(0, 0.5, 0.3); q.bx = seq(0.06, -0.35, 0.6); q.hx = seq(0, -0.3, 0.3); q.ll = q.lr = k < 0.5 ? -Math.sin(w * Math.PI) * 0.5 : 0; }
          else if (arm === 'spear') { q.arx = seq(-0.45, -2.95, -0.85); q.alx = seq(restL, -2.75, -1.05); q.alz = seq(0, -0.3, -0.2); q.bx = seq(0.06, -0.22, 0.62); q.hx = seq(0, -0.3, 0.3); }       // up off the ground and driven down point-first
        }
        if (FAM === 'swing' && step < 2 && !p.mv && p.sty !== 1) { const wh = k < 0.5 ? cock : 1; q.arx = seq(-0.45, -2.55, -0.75); q.arz = seq(0.3, step ? 1.3 : -1.3, step ? -1.2 : 1.2) + Math.sin(k * 14) * 0.25 * (k < 0.3 ? 1 : 0); q.ty = seq(0, step ? -0.9 : 0.9, step ? 0.8 : -0.8); q.bx = seq(0.06, -0.14, 0.28); q.hx = seq(0, -0.2, 0.1); q.alx = seq(restL, -0.6, -0.2); q.alz = seq(0, 0.5, 0.2); }       // a flail or chain is whirled up over the head and brought round, not chopped
        // ---- every weapon its own hand: the blows that used to borrow somebody else's
        if (!p.mv && step < 2 && !p.hv && !p.chg) {
          if (cls === 'fighter' && (arm === 'basic' || !arm)) {
            if (step === 0) { q.arx = seq(-0.45, -2.45, -0.25); q.arz = seq(0, -0.95, 0.85); q.alx = seq(-1.2, -1.35, -1.05); q.alz = seq(0, 0.35, 0.55); q.ty = seq(0, 0.7, -0.75); q.bx = seq(0.06, -0.08, 0.32); q.hx = seq(0, -0.18, 0.18); }       // longsword: a diagonal cut, high right to low left, shield kept up
            else { q.arx = seq(-0.45, -0.55, -2.0); q.arz = seq(0, 1.35, -0.85); q.alx = seq(-1.2, -1.55, -0.6); q.alz = seq(0, -0.5, 0.45); q.ty = seq(0, -0.85, 0.75); q.bx = seq(0.06, 0.1, 0.22); q.by = seq(0, -0.08, 0.02); q.hx = seq(0, 0.1, -0.15); } }       // and back the other way, rising, as the shield swings clear
          else if (cls === 'cleric' && (arm === 'basic' || !arm)) {
            if (step === 0) { q.arx = seq(-0.45, -3.0, -0.6); q.arz = seq(0, 0.35, -0.2); q.alx = seq(restL, -1.4, -0.8); q.alz = seq(0, -0.4, -0.2); q.ty = seq(0, 0.5, -0.45); q.bx = seq(0.06, -0.16, 0.42); q.by = seq(0, 0.04, -0.12); q.hx = seq(0, -0.25, 0.28); }       // mace: brought down over the top like a verdict
            else { q.arx = seq(-0.45, -1.2, -1.35); q.arz = seq(0, 1.55, -1.45); q.alx = seq(restL, -0.3, -1.1); q.alz = seq(0, 0.4, -0.3); q.ty = seq(0, -1.05, 1.0); q.bx = seq(0.06, 0.04, 0.3); q.by = seq(0, -0.1, -0.06); } }       // then a flat backhand into the ribs, the whole torso behind it
          else if (arm === 'hammer') {
            if (step === 0) { q.arx = seq(-1.0, -3.15, 0.25); q.arz = seq(-0.2, -0.1, 0.1); q.alx = seq(-1.3, -3.05, 0.2); q.alz = seq(0.4, 0.15, 0.05); q.ty = seq(0.3, 0.1, 0); q.bx = seq(0.1, -0.3, 0.52); q.by = seq(0, 0.08, -0.24); q.hx = seq(0, -0.35, 0.35); q.ll = seq(0.05, -0.2, 0.55); q.lr = seq(-0.05, 0.2, -0.5); }       // warhammer: straight up and straight down, the knees going with it
            else { q.arx = seq(-1.0, 0.55, -2.55); q.arz = seq(-0.2, 0.45, -0.25); q.alx = seq(-1.3, 0.35, -2.3); q.alz = seq(0.4, 0.5, 0.1); q.ty = seq(0.3, 0.75, -0.6); q.bx = seq(0.1, 0.5, -0.22); q.by = seq(0, -0.24, 0.06); q.hx = seq(0, 0.3, -0.35); q.ll = seq(0.05, 0.45, -0.15); q.lr = seq(-0.05, -0.45, 0.25); } }       // then hauled up from the floor under the chin
          else if (arm === 'flail' && step === 1) { const tw = k < 0.5 ? Math.sin(k * 30) * 0.3 * cock : 0; q.arx = seq(-0.45, 0.45, -2.75) + tw; q.arz = seq(0.3, 0.6, -0.45); q.alx = seq(restL, -1.0, -0.4); q.alz = seq(0, 0.3, 0.2); q.ty = seq(0, 0.8, -0.65); q.bx = seq(0.06, 0.35, -0.1); q.by = seq(0, -0.16, 0.04); q.hx = seq(0, 0.2, -0.25); q.spin = null; }       // flail: the second comes underhand, the head whirling up out of the dirt
          else if (arm === 'axes' && cls === 'rogue') { const R = step === 0;       // hand axes: hatchet chops off alternate hands, hacked down from above the ear
            q.arx = R ? seq(-1.1, -2.85, -0.55) : -1.0; q.arz = R ? seq(0.35, -0.2, 0.3) : 0.3; q.alx = R ? -1.15 : seq(-1.1, -2.85, -0.55); q.alz = R ? -0.3 : seq(-0.35, 0.2, -0.3); q.ty = seq(0, R ? 0.6 : -0.6, R ? -0.5 : 0.5); q.bx = seq(0.24, -0.05, 0.46); q.by = seq(0, 0.03, -0.12); q.hx = seq(0, -0.2, 0.22); }
          else if (arm === 'spear' && step === 1) { q.arx = seq(-1.15, -1.3, -1.25); q.arz = seq(0.1, 1.45, -1.25); q.alx = seq(-1.0, -1.15, -1.2); q.alz = seq(-0.5, 0.95, -0.95); q.ty = seq(0.5, -1.15, 1.05); q.bx = seq(0.15, 0.12, 0.34); q.by = seq(0, -0.12, -0.08); q.ll = seq(0.05, 0.35, -0.25); q.lr = seq(-0.05, -0.4, 0.45); }       // spear: after the thrust, the shaft swept flat across to clear the space
        }
        // ---- the heavy blow (and the charge before it): each weapon puts its whole weight in its own way
        if ((p.hv || p.chg) && !p.mv && FAM !== 'orb' && cls !== 'sorcerer') { const dn = k < 0.5 ? 0 : 1 - back, up = k < 0.5 ? cock : 0, quake = p.chg ? Math.sin(t * 38) * 0.03 : 0;
          q.spin = null;
          if (arm === 'spear' || FAM === 'pole') { q.arx = seq(-1.15, 0.5, -1.6) + quake; q.arz = seq(0.1, 0.25, 0); q.alx = seq(-1.0, -0.6, -1.5); q.alz = seq(-0.5, -0.4, -0.15); q.ty = seq(0.5, 1.0, -0.35); q.bx = seq(0.15, -0.05, 0.62); q.by = seq(0, -0.18, -0.28); q.bpz = seq(0, -0.18, 0.5); q.ll = seq(0.05, -0.5, 1.15); q.lr = seq(-0.05, 0.45, -1.0); q.hx = seq(0, 0.05, -0.4); }       // a full lunge down the shaft, front knee nearly on the sand
          else if (arm === 'hammer') { q.arx = seq(-1.0, -3.2, 0.45) + quake; q.arz = 0; q.alx = seq(-1.3, -3.15, 0.4) + quake; q.alz = seq(0.4, 0.1, 0); q.ty = 0; q.bx = seq(0.1, -0.4, 0.95); q.by = 0.36 * Math.sin(Math.min(1, w) * Math.PI) * (k < 0.5 ? 1 : 0) - 0.34 * dn; q.hx = seq(0, -0.4, 0.45); q.ll = k < 0.5 ? 0.6 * up : seq(0, 0, -1.25); q.lr = k < 0.5 ? 0.6 * up : seq(0, 0, 0.45); }       // up off both feet and down onto one knee with it
          else if (FAM === 'heavy' || arm === 'pick') { q.arx = seq(-0.45, -3.0, 0.3) + quake; q.arz = seq(-0.3, -1.1, 0.9); q.alx = seq(-1.45, -2.8, 0.15); q.alz = seq(0.5, -0.3, 0.45); q.ty = seq(0.45, 1.3, -1.2); q.bx = seq(0.1, -0.3, 0.7); q.by = seq(0, 0.06, -0.3); q.ll = seq(0.05, -0.45, 0.9); q.lr = seq(-0.05, 0.45, -0.8); q.hx = seq(0, -0.3, 0.4); }       // wound right round behind the back and brought across the whole body
          else if (FAM === 'fence') { q.arx = seq(-1.5, -0.9, -1.62) + quake; q.arz = 0; q.alx = seq(0.85, 0.5, 1.05); q.alz = 0.3; q.ty = seq(0.75, 1.1, 0.05); q.bx = seq(0.05, -0.12, 0.85); q.by = seq(-0.04, -0.22, -0.3); q.bpz = seq(0, -0.25, 0.7); q.ll = seq(0.32, -0.55, 1.35); q.lr = seq(-0.36, 0.45, -1.2); q.hx = seq(0, 0.1, -0.7); }       // coiled back on the rear leg and sprung the whole length of the blade
          else if (arm === 'axes' && cls === 'rogue') { q.arx = seq(-1.1, -3.1, -0.2) + quake; q.arz = seq(0.35, -0.3, 0.35); q.alx = seq(-1.1, -3.1, -0.2) + quake; q.alz = seq(-0.35, 0.3, -0.35); q.ty = 0; q.bx = seq(0.24, -0.3, 0.7); q.by = k < 0.5 ? 0.3 * Math.sin(w * Math.PI) : -0.2 * dn; q.ll = q.lr = k < 0.5 ? 0.6 * Math.sin(w * Math.PI) : 0; q.hx = seq(0, -0.35, 0.35); }       // a leap and both hatchets down together
          else if (cls === 'rogue') { q.arx = seq(-1.1, 0.3, -1.65) + quake; q.arz = seq(0.1, 0.2, 0.15); q.alx = seq(-1.1, 0.3, -1.6) + quake; q.alz = seq(-0.1, -0.2, -0.15); q.ty = seq(0, 0.3, -0.1); q.bx = seq(0.24, 0.35, 0.8); q.by = seq(0, -0.28, -0.22); q.bpz = seq(0, -0.1, 0.55); q.ll = seq(0.05, -0.4, 1.05); q.lr = seq(-0.05, 0.35, -0.9); q.hx = seq(0, 0.2, -0.3); }       // daggers: low, both points driven up under the ribs
          else if (FAM === 'swing') { const whirl = k < 0.5 ? (p.chg ? t * 14 : cock * 12.56) : 0; q.arx = seq(-0.45, -2.9, 0.1) + Math.sin(whirl) * 0.35 * (k < 0.5 ? 1 : 0); q.arz = seq(0.3, -0.4, 0.2) + Math.cos(whirl) * 0.35 * (k < 0.5 ? 1 : 0); q.alx = seq(restL, -1.2, -0.5); q.alz = seq(0, 0.5, 0.3); q.ty = seq(0, 0.6, -0.7); q.bx = seq(0.06, -0.25, 0.65); q.by = seq(0, 0.05, -0.24); q.ll = seq(0.05, -0.3, 0.8); q.lr = seq(-0.05, 0.3, -0.7); q.hx = seq(0, -0.25, 0.35); }       // whirled overhead until it sings, then down
          else if (cls === 'cleric') { q.arx = seq(-0.45, -3.2, 0.3) + quake; q.arz = 0; q.alx = seq(restL, -3.0, 0.2) + quake; q.alz = seq(0, 0.25, 0.1); q.ty = 0; q.bx = seq(0.06, -0.4, 0.75); q.by = k < 0.5 ? 0.2 * up : -0.28 * dn; q.hx = seq(0, -0.4, 0.4); q.ll = seq(0.05, -0.2, 0.75); q.lr = seq(-0.05, 0.2, -0.6); }       // the mace in both hands, a judgement from overhead
          else { q.arx = seq(-0.45, -3.15, 0.2) + quake; q.arz = seq(0, -0.2, 0.15); q.alx = seq(-1.2, -3.0, 0.15) + quake; q.alz = seq(0, 0.2, 0.15); q.ty = seq(0, 0.25, -0.2); q.bx = seq(0.06, -0.35, 0.75); q.by = k < 0.5 ? 0.18 * up : -0.3 * dn; q.hx = seq(0, -0.35, 0.4); q.ll = seq(0.05, -0.35, 0.85); q.lr = seq(-0.05, 0.3, -0.7); }       // the longsword: both hands on the grip, over the top, all the way down
        }
        // ---- signature moves: each named technique has its own shape
        const m = p.mv, ld = k < 0.5 ? cock : 1 - back;
        if (m === 'bash') { q.alx = seq(restL, -0.5, -1.6); q.alz = seq(0, 0.6, -0.45); q.arx = seq(-0.45, 0.1, 0.2); q.arz = seq(0, -0.2, -0.3); q.ty = seq(0, -0.7, 0.85); q.bx = seq(0.06, -0.08, 0.42); q.bpz = seq(0, -0.14, 0.36); q.ll = seq(0.05, -0.3, 0.75); q.lr = seq(-0.05, 0.3, -0.65); q.by = -0.1 * ld; q.hx = seq(0, 0.1, 0.2); }
        else if (m === 'spin') { const su = Math.max(0, Math.min(1, (k - 0.12) / 0.66)); q.spin = k < 0.12 ? -0.5 * (k / 0.12) : -0.5 + 6.7832 * (su * su * (3 - 2 * su)); q.arx = -1.5; q.arz = seq(0, 0.5, -0.2); q.alx = cls === 'rogue' ? -1.5 : seq(restL, -1.2, -1.3); q.alz = cls === 'rogue' ? 0.9 : 0; q.ty = seq(0, -0.5, 0.3); q.by = -0.14 * ld; q.bx = seq(0.06, 0.1, 0.2); q.ll = seq(0.05, 0.4, 0.45); q.lr = seq(-0.05, -0.4, -0.5); q.hx = 0; q.cape = 0.9; }
        else if (m === 'smite') { if (k < 0.5) q.by = Math.sin(w * Math.PI) * 0.6; else { const hold = 1 - back; q.by = -0.3 * hold; q.ll = -1.2 * hold; q.lr = 0.5 * hold; q.bx = 0.06 + 0.5 * hold; } }
        else if (m === 'backstab') { q.arx = seq(-0.45, -2.95, -0.55); q.arz = seq(0, -0.35, 0.25); q.alx = seq(restL, -1.5, -0.8); q.alz = seq(0, 0.4, -0.6); q.ty = seq(0, 0.55, -0.5); q.bx = seq(0.06, -0.12, 0.6); q.by = seq(0, 0.08, -0.18); q.ll = seq(0.05, -0.35, 0.85); q.lr = seq(-0.05, 0.3, -0.7); q.hx = seq(0, -0.2, 0.25); q.bpz = seq(0, -0.1, 0.3); }
        else if (m === 'lowcut') { q.by = seq(0, -0.2, -0.26); q.bx = seq(0.06, 0.3, 0.5); q.arx = seq(-0.45, -0.55, -0.95); q.arz = seq(0, 1.35, -1.35); q.ty = seq(0, -0.95, 0.95); q.ll = seq(0.05, 0.5, 0.6); q.lr = seq(-0.05, -0.5, -0.6); q.hx = seq(0, -0.3, -0.35); if (cls === 'rogue') { q.alx = q.arx + 0.3; q.alz = -q.arz * 0.7; } }
        else if (m === 'riposte') { q.arx = seq(-0.45, -0.9, -1.62); q.arz = 0; q.alx = seq(restL, -2.3, -2.5); q.alz = seq(0, 0.5, 0.6); q.ty = seq(0, 0.9, -0.75); q.bx = seq(0.06, -0.1, 0.25); q.ll = seq(0.05, -0.1, 0.7); q.lr = seq(-0.05, 0.1, -0.6); q.by = seq(0, 0, -0.12); q.bpz = seq(0, -0.05, 0.3); q.hx = 0; }
        else if (m === 'drive' && FAM === 'pole') { q.arx = seq(-0.45, 0.45, -1.55); q.arz = seq(0, 0.2, 0); q.alx = seq(restL, -0.75, -1.45); q.alz = seq(0, -0.4, -0.2); q.ty = seq(0, 0.95, -0.5); q.bx = seq(0.06, 0.05, 0.55); q.by = seq(0, -0.12, -0.2); q.ll = seq(0.05, -0.45, 1.0); q.lr = seq(-0.05, 0.4, -0.85); q.bpz = seq(0, -0.22, 0.44); q.hx = seq(0, -0.05, -0.4);
          if (k >= 0.5) { const bf0 = Math.min(1, r / 0.5), bf = bf0 * bf0 * (3 - 2 * bf0); q.bx = mix(0.55, 0.06, bf); q.by = mix(-0.2, 0, bf); q.ll = mix(1.0, 0.05, bf); q.lr = mix(-0.85, -0.05, bf); q.bpz = mix(0.44, 0, bf); q.hx = mix(-0.4, 0, bf); q.ty = mix(-0.5, 0, Math.max(bf, back)); } }
        else if (m === 'drive') { q.arx = seq(-0.45, -0.2, -1.6); q.arz = 0; q.alx = seq(restL, -0.6, -1.45); q.alz = seq(0, -0.3, -0.25); q.ty = seq(0, 0.85, -0.55); q.bx = seq(0.06, -0.1, 0.62); q.by = seq(0, -0.05, -0.2); q.ll = seq(0.05, -0.4, 1.0); q.lr = seq(-0.05, 0.35, -0.85); q.bpz = seq(0, -0.2, 0.42); q.hx = seq(0, 0, -0.45); }
        else if (m === 'rise') { q.arx = seq(-0.45, 0.5, -2.9); q.arz = seq(0, 0.7, -0.2); q.ty = seq(0, -0.8, 0.7); q.bx = seq(0.06, 0.45, -0.25); q.by = k < 0.5 ? mix(-0.22 * cock, 0.3, hit) : 0.3 * (1 - back); q.ll = seq(0.05, 0.5, -0.3); q.lr = seq(-0.05, -0.5, 0.2); q.hx = seq(0, 0.2, -0.35); q.alx = seq(restL, -0.3, -1.0); }
      } else if (act === 'cast') {
        snap = 0.6; q.arx = cls === 'cleric' ? mix(-1.4, -2.8, eo(k)) : -1.5 - k * 0.4; q.alx = cls === 'cleric' ? -0.4 : -1.5 - k * 0.4; q.arz = -0.25; q.alz = 0.25; q.bx = -0.1 - k * 0.08; q.by += k * 0.06; q.hx = -0.15 * k; q.cape = 0.3 + k * 0.4;
        const cs = p.cs;
        if (cs === 'nova') { q.by = -0.2 * k; q.arx = -1.25; q.arz = 0.95 * k; q.alx = -1.25; q.alz = -0.95 * k; q.hx = 0.35 * k; q.bx = 0.2 * k; }
        else if (cs === 'call') { q.arx = mix(-1.4, -3.05, eo(k)); q.arz = -0.12; q.alx = restL; q.alz = 0; q.hx = -0.4 * k; q.bx = -0.14 * k; q.by += 0.05 * k; }
        else if (cs === 'bless') { q.arx = -0.75; q.arz = -0.8 * k; q.alx = -0.75; q.alz = 0.8 * k; q.hx = -0.45 * k; q.bx = -0.12 * k; q.by += 0.05 * k; }
        else if (cs === 'cone') { q.arx = -0.7; q.arz = 0.55; q.alx = -0.95; q.alz = -0.75; q.ty = 0.55 * k; q.bx = 0.1; q.by -= 0.06 * k; }
        else if (cs === 'breath') { q.bx = -0.42 * k; q.arx = 0.55 * k; q.alx = 0.55 * k; q.arz = -0.3 * k; q.alz = 0.3 * k; q.hx = -0.5 * k; }
        else if (cs === 'plant') { q.by = -0.3 * k; q.bx = 0.5 * k; q.ll = -1.2 * k; q.lr = 0.45 * k; q.arx = mix(-0.45, -2.4, k); q.arz = 0; q.alx = 0.2; q.alz = 0; q.hx = 0.2 * k; }
        else if (cs === 'throw') { q.arx = mix(-0.45, -1.9, k); q.arz = 1.2 * k; q.ty = -0.8 * k; q.alx = -1.1; q.alz = -0.3; q.bx = -0.05; }
        else if (cs === 'steel') { q.arx = -1.9; q.arz = 0.8 * k; q.alx = -1.9; q.alz = -0.8 * k; q.by -= 0.1 * k; q.hx = 0.3 * k; q.bx = 0.12 * k; }
        if (cs === 'push') { q.arx = -1.1; q.alx = -1.1; q.arz = 0.35 * k; q.alz = -0.35 * k; q.bx = -0.12 * k; q.bpz = -0.1 * k; q.hx = 0.1 * k; }
        else if (cs === 'snap') { q.arx = mix(-0.45, 0.25, k); q.arz = -0.35 * k; q.alx = restL; q.alz = 0; q.ty = 0.55 * k; q.bx = 0.02; q.hx = 0; }
        else if (cs === 'lob') { q.arx = mix(-0.45, 0.95, k); q.arz = 0.15 * k; q.alx = -0.9; q.alz = -0.3; q.ty = 0.45 * k; q.by -= 0.12 * k; q.bx = 0.22 * k; q.hx = -0.1 * k; }
        else if (cs === 'point') { q.arx = mix(-0.9, -2.3, eo(k)); q.arz = 0.15; q.alx = mix(-0.9, -2.0, eo(k)); q.alz = -0.25; q.bx = -0.14 * k; q.by += 0.05 * k; q.hx = -0.2 * k; }
        else if (cs === 'claw') { q.arx = -1.4; q.arz = 0.55 * k; q.alx = -0.75; q.alz = -0.6; q.hx = 0.3 * k; q.bx = 0.18 * k; q.ty = 0.3 * k; q.by -= 0.05 * k; }
      } else if (act === 'release') { snap = k > 0.85 ? 0.4 : 0.9; const r = 1 - k; q.arx = mix(-0.45, -1.75, r); q.arz = 0.15 * r; q.alx = mix(restL, -0.2, r); q.ty = -0.5 * r; q.bx = 0.06 + 0.3 * r; q.bpz = 0.18 * r; q.ll = 0.35 * r; q.lr = -0.3 * r; q.cape = 0.3 + 0.5 * r;
        const cs = p.cs;
        if (cs === 'nova') { q.arx = mix(-0.45, -2.3, r); q.arz = -1.25 * r; q.alx = mix(restL, -2.3, r); q.alz = 1.25 * r; q.by = 0.14 * r; q.bx = 0.06 - 0.3 * r; q.hx = -0.45 * r; q.ty = 0; q.ll = 0.3 * r; q.lr = -0.3 * r; q.bpz = 0; }
        else if (cs === 'call') { q.arx = mix(-0.45, -1.0, r); q.arz = 0; q.bx = 0.06 + 0.4 * r; q.by = -0.08 * r; q.ll = 0.45 * r; q.lr = -0.35 * r; q.hx = 0.2 * r; q.ty = -0.3 * r; }
        else if (cs === 'bless') { q.arx = mix(-0.45, -1.3, r); q.arz = -1.0 * r; q.alx = mix(restL, -1.3, r); q.alz = 1.0 * r; q.by = 0.1 * r; q.hx = -0.5 * r; q.bx = -0.1 * r; q.ty = 0; q.ll = 0.05; q.lr = -0.05; q.bpz = 0; }
        else if (cs === 'cone') { q.arx = mix(-0.45, -1.55, r); q.alx = mix(restL, -1.55, r); q.arz = 0.22 * r; q.alz = -0.22 * r; q.ty = -0.1 * r; q.bx = 0.06 + 0.3 * r; q.bpz = 0.16 * r; q.ll = 0.5 * r; q.lr = -0.45 * r; }
        else if (cs === 'breath') { q.bx = 0.06 + 0.36 * r; q.hx = 0.12 * r; q.bpz = 0.14 * r; q.arx = mix(-0.45, 0.8, r); q.alx = mix(restL, 0.8, r); q.arz = -0.4 * r; q.alz = 0.4 * r; q.ll = 0.45 * r; q.lr = -0.4 * r; q.ty = 0; }
        else if (cs === 'plant') { q.by = -0.32 * r; q.bx = 0.06 + 0.55 * r; q.ll = mix(0.05, -1.25, r); q.lr = mix(-0.05, 0.5, r); q.arx = mix(-0.45, -0.6, r); q.arz = 0; q.ty = 0; q.hx = 0.3 * r; q.bpz = 0; }
        else if (cs === 'throw') { q.arx = mix(-0.45, -1.5, r); q.arz = -1.1 * r; q.ty = 0.8 * r; q.bx = 0.06 + 0.25 * r; q.ll = 0.4 * r; q.lr = -0.35 * r; }
        else if (cs === 'steel') { q.arx = mix(-0.45, -1.6, r); q.arz = -1.3 * r; q.alx = mix(restL, -1.6, r); q.alz = 1.3 * r; q.by = 0.05 * r; q.hx = -0.3 * r; q.bx = -0.15 * r; q.ty = 0; q.bpz = 0; q.ll = 0.3 * r; q.lr = -0.3 * r; }
        if (cs === 'push') { q.arx = mix(-0.45, -1.6, r); q.alx = mix(restL, -1.6, r); q.arz = 0.1 * r; q.alz = -0.1 * r; q.ty = 0; q.bx = 0.06 + 0.38 * r; q.bpz = 0.22 * r; q.ll = 0.55 * r; q.lr = -0.5 * r; q.hx = -0.15 * r; }
        else if (cs === 'snap') { q.arx = mix(-0.45, -1.5, r); q.arz = 0; q.alx = restL; q.ty = -0.65 * r; q.bx = 0.04; q.bpz = 0.05 * r; q.ll = 0.12 * r; q.lr = -0.12 * r; q.hx = 0; }
        else if (cs === 'lob') { q.arx = mix(-0.45, -2.7, r); q.arz = -0.1 * r; q.alx = mix(restL, -0.5, r); q.ty = -0.35 * r; q.bx = 0.06 - 0.22 * r; q.by = 0.1 * r; q.ll = 0.3 * r; q.lr = -0.25 * r; q.hx = -0.3 * r; q.bpz = 0; }
        else if (cs === 'point') { q.arx = mix(-0.45, -1.55, r); q.arz = 0.1 * r; q.alx = mix(restL, -1.35, r); q.alz = -0.3 * r; q.ty = -0.15 * r; q.bx = 0.06 + 0.28 * r; q.bpz = 0.15 * r; q.ll = 0.45 * r; q.lr = -0.4 * r; }
        else if (cs === 'claw') { q.arx = mix(-0.45, -1.75, r); q.arz = -0.25 * r; q.alx = mix(restL, -0.75, r); q.alz = -0.6 * r; q.ty = -0.45 * r; q.bx = 0.06 + 0.22 * r; q.hx = -0.25 * r; q.ll = 0.35 * r; q.lr = -0.3 * r; q.bpz = 0.1 * r; }
      } else if (act === 'tear') { snap = 1; const a1 = Math.min(1, k / 0.35), a2 = Math.max(0, Math.min(1, (k - 0.35) / 0.5)), sh = Math.sin(k * 60) * 0.04 * (a2 < 1 ? a1 : 0); q.arx = -1.45 + sh; q.alx = -1.45 - sh; q.arz = mix(0.25, -1.35, a2 * a2); q.alz = mix(-0.25, 1.35, a2 * a2); q.bx = mix(0.3, -0.2, a2); q.by = mix(-0.12, 0.04, a2); q.ll = 0.5; q.lr = -0.55; q.hx = mix(0.1, -0.4, a2); q.ty = 0; q.bpz = mix(0.1, -0.06, a2);       // both hands in, then apart
      } else if (act === 'kick') { snap = 1; const kk = Math.sin(Math.min(1, k * 1.25) * Math.PI); q.ll = -1.45 * kk; q.lr = 0.25 * kk; q.bx = -0.38 * kk; q.by = 0.03 * kk; q.arx = 0.5 * kk; q.arz = -0.5 * kk; q.alx = 0.4 * kk; q.alz = 0.5 * kk; q.hx = 0.15 * kk; q.bpz = 0.1 * kk;
      } else if (act === 'stomp') { snap = 1; const up = k < 0.62 ? Math.sin(k / 0.62 * Math.PI / 2) : 0, dn = k >= 0.62 ? 1 : 0; q.ll = -1.3 * up - 0.15 * dn; q.bx = -0.15 * up + 0.42 * dn; q.by = 0.08 * up - 0.14 * dn; q.arx = -1.2 * up + 0.3 * dn; q.alx = -1.0 * up + 0.3 * dn; q.hx = -0.2 * up + 0.4 * dn;
      } else if (act === 'hoist') { snap = 0.5; q.arx = -3.05; q.arz = -0.1; q.alx = -2.7; q.alz = 0.35; q.bx = -0.22; q.hx = -0.45; q.ll = 0.25; q.lr = -0.3; q.by = -0.03;
      } else if (act === 'lunge') { snap = 1; q.bx = 0.6; q.arx = -1.6; q.arz = 0.1; q.alx = 0.6; q.ll = 0.9; q.lr = -0.8; q.by = -0.08; q.hx = -0.45; q.cape = 0.9;
      } else if (act === 'parry') { snap = 1; q.arx = -1.9; q.arz = 1.1; q.alx = -1.2; q.alz = -0.6; q.ty = 0.5; q.bx = -0.05; q.by = -0.06; q.ll = 0.25; q.lr = -0.3;
      } else if (act === 'cheer') { snap = 0.4; const b = Math.abs(Math.sin(t * 5)); q.arx = -2.9 + b * 0.3; q.arz = -0.35; q.alx = -2.7 + b * 0.4; q.alz = 0.4; q.by = b * 0.12; q.bx = -0.12; q.hx = -0.3; q.cape = 0.3 + b * 0.3;
        if (rcls === 'rogue') { q.arx = -0.2; q.arz = 1.2; q.alx = 0.7; q.alz = 0; q.bx = 0.55 + b * 0.05; q.hx = 0.3; q.by = -0.04; q.ll = 0.3; q.lr = -0.2; }                      // a bow, with a flourish
        else if (rcls === 'sorcerer') { q.arx = -1.9 + b * 0.2; q.arz = -1.0; q.alx = -1.9 + b * 0.2; q.alz = 1.0; q.bx = -0.2; q.hx = -0.35; }                                       // arms wide, palms up
        else if (rcls === 'cleric') { q.arx = -3.0; q.arz = 0; q.alx = -1.3; q.alz = -0.5; q.bx = 0.05; q.hx = -0.5; q.by = b * 0.03; }                                                // weapon to the roof, hand on heart
        else if (rcls === 'druid') { q.bx = -0.35; q.hx = -0.8; q.arx = 0.3; q.arz = -0.5; q.alx = 0.3; q.alz = 0.5; q.by = b * 0.05; }                                               // head back, howling
        else if (rcls === 'warlock') { q.arx = -2.7; q.arz = -0.1; q.alx = 0.2; q.alz = 0; q.bx = -0.05; q.hx = 0.2; q.by = 0.02 + b * 0.02; q.tz = 0.05; }                          // one hand raised, head bowed
      } else if (act === 'salute') { snap = 0.3; q.arx = -2.2 + Math.sin(t * 3) * 0.08; q.arz = -0.2; q.ty = -0.2; q.bx = 0; q.hx = -0.1;
      } else if (act === 'kneel') { snap = 0.3; q.by = -0.44; q.ll = -1.5; q.lr = 0.4; q.bx = 0.5 + Math.sin(t * 4) * 0.03; q.hx = 0.45; q.arx = 0.25; q.alx = -0.35; q.tz = Math.sin(t * 3) * 0.05; q.cape = 0.5;
      } else if (act === 'sit') { q.ll = q.lr = -1.5; q.by = -0.3; q.bx = -0.06; q.arx = -0.75; q.alx = -0.75; snap = 0.4;
      } else if (act === 'dodge') { snap = 1; const s2 = Math.sin(k * Math.PI); const dd = p.dd || 0, fw = Math.cos(dd), sdw = Math.sin(dd); q.bx = (0.12 + 0.42 * fw) * s2; q.bz = (0.1 + 0.42 * sdw) * s2; q.by = -0.2 * s2; q.ll = (0.55 + 0.4 * fw) * s2; q.lr = (-0.45 - 0.3 * fw) * s2; q.arx = -0.9 - 0.4 * s2; q.alx = 0.4 * s2; q.tz = -0.2 * sdw * s2; q.hx = -0.15 * fw * s2; q.cape = 0.7;       // weight drops, one long step, no tumbling
      } else if (act === 'ko') { snap = 1; const f = Math.min(1, (p.prog || 0) * 2.2), e = eo(f); q.bx = -1.5 * e; q.bz = 0; q.bpz = 0; q.by = 0.2 * e + Math.sin(f * Math.PI) * 0.25; q.ll = -0.1 * e; q.lr = -0.2 * e; q.arx = -2.6 * e; q.arz = -0.5 * e; q.alx = -2.4 * e; q.alz = 0.6 * e; q.hx = -0.3 * e; q.hz = 0; q.ty = 0; q.tz = 0;
      } else if (act === 'stun') { q.hz = Math.sin(t * 9) * 0.3; q.tz = Math.sin(t * 7) * 0.12; q.arx = 0.1; q.alx = 0.1; q.bx = 0.28; q.by = -0.04; }
      if (p.ready && act === 'idle') { q.by -= 0.05; q.bx = 0.14; q.arx = -0.95 + Math.sin(t * 2.4) * 0.05; q.arz = 0.2; q.alx = (cls === 'fighter' ? -1.2 : restL - 0.45) + Math.sin(t * 2.4 + 1) * 0.04; q.ty = 0.25; if (!mv) { q.ll = 0.18; q.lr = -0.22; } }
      if (p.ready && act === 'idle' && !p.guard) { const br = Math.sin(t * 2.4) * 0.04;
        if (FAM === 'heavy') { q.arx = -2.05 + br; q.arz = -0.3; q.alx = -1.45 + br; q.alz = 0.5; q.ty = 0.45; q.bx = 0.1; }                         // carried high on the shoulder
        else if (FAM === 'pole') { q.arx = -1.15 + br; q.arz = 0.1; q.alx = -1.0 + br; q.alz = -0.5; q.ty = 0.55; q.bx = 0.2; q.by -= 0.03; }        // point low and forward
        else if (FAM === 'fence') { q.arx = -1.5 + br * 0.5; q.arz = 0; q.alx = 0.75; q.alz = 0.2; q.ty = 0.75; q.bx = 0.05; q.by -= 0.04; if (!mv) { q.ll = 0.32; q.lr = -0.36; } }      // side-on, off hand behind
        else if (FAM === 'dual') { q.arx = -1.1 + br; q.arz = 0.35; q.alx = -1.1 - br; q.alz = -0.35; q.bx = 0.24; q.by -= 0.04; }
        else if (FAM === 'swing') { q.arx = -0.55 + Math.sin(t * 3.4) * 0.28; q.arz = 0.3 + Math.cos(t * 3.4) * 0.12; q.ty = 0.3; }               // the head never stops moving
        else if (FAM === 'orb') { q.arx = -1.05 + br; q.arz = -0.3; q.alx = -1.05 - br; q.alz = 0.3; q.by += Math.sin(t * 1.6) * 0.012; }
      }
      q.eR = q.eL = q.fl = q.kn = q.fbx = null; twR = twL = 0;
      if (act !== 'idle' || mv || p.guard || !p.ready || p.hurt > 0) idle0 = t; else if (t - idle0 > 2.6 && !look.civ) { const u5 = (t - idle0 - 2.6) % 7.5; if (u5 < 1.2) { const w5 = u5 / 1.2, s5 = Math.sin(w5 * Math.PI);
        if (FAM === 'heavy') { q.arx = -2.05 - s5 * 0.7; q.bz = s5 * 0.08; q.hz = -s5 * 0.15; } else if (FAM === 'dual' || cls === 'rogue') { twR = w5 * 12.566; twL = -w5 * 12.566; q.arx = -1.25; q.alx = -1.25; } else if (FAM === 'pole') { twR = w5 * 6.283; q.arx = -1.3 - s5 * 0.3; q.ty = 0.55 + s5 * 0.4; } else if (FAM === 'orb' || cls === 'sorcerer') { q.arx = -0.9 - s5 * 1.4; q.alx = -0.9 - Math.sin(w5 * Math.PI + 1.6) * 1.0; q.hx = -s5 * 0.25; } else if (FAM === 'swing') { q.arx = -2.4; } else { twR = w5 * 6.283; q.arx = -1.0 - s5 * 0.5; q.arz = 0.5 * s5; q.hx = 0.2 * s5; } } }
      if (p.ready && act === 'idle' && !p.guard && !(p.hurt > 0) && p.stn && G.STANCE_POSE) { const sf = G.STANCE_POSE[hover ? 'f' : 'g'][p.stn[hover ? 1 : 0]]; if (sf) sf(q, t, mv, robe); }
      if (look.egg && G.EGG_POSE && !(p.hurt > 0)) { try { G.EGG_POSE(look.egg, q, p, act, mv, t); } catch (e) { } }
      if (p.tired && (act === 'idle' || act === 'cheer')) { q.bx += 0.2 + Math.sin(t * 5) * 0.04; q.hx = 0.25; q.by -= 0.04 + Math.abs(Math.sin(t * 2.5)) * 0.02; q.arx += 0.3; }
      if (p.wounded && (act === 'idle') && !p.guard) { q.alx = -0.95; q.alz = -0.75; q.bx += 0.14; q.bz += 0.07; q.hx = 0.12; q.by -= 0.03; if (mv) { q.lr *= 0.55; q.by += Math.abs(Math.sin(p.walk)) * 0.05; } }      // a hand pressed to the wound, and a limp
      if (p.crawl && act !== 'ko') { const c = Math.sin(mv ? p.walk * 1.3 : t * 1.4), reach = act === 'swing' ? Math.sin(k * Math.PI) : 0; q.bx = 1.36; q.by = 0.1; q.bpz = -0.45; q.bz = c * 0.07; q.tz = c * 0.1; q.hx = -1.05; q.arx = -2.55 + c * 0.75 - reach * 0.5; q.alx = -2.55 - c * 0.75; q.arz = 0.25; q.alz = -0.25; q.ll = 0.12; q.lr = -0.08; q.cape = 0.05; snap = 0.5; }      // on the belly, hauling forward on the arms
      if (p.hop) { q.bz += 0.16; q.tz -= 0.1; q.by += mv ? Math.abs(Math.sin(p.walk)) * 0.14 : Math.abs(Math.sin(t * 3)) * 0.02; q.lr = mv ? Math.sin(p.walk * 2) * 0.4 : 0; q.arx -= 0.3; }
      if (p.guard && act !== 'ko' && act !== 'dodge') { q.bx = 0.14; q.by = -0.05; snap = 0.5;
        if (FAM === 'pole') { q.arx = -1.5; q.arz = -0.55; q.alx = -1.5; q.alz = 0.55; q.by = -0.08; }                       // the shaft held across, both hands
        else if (FAM === 'fence') { q.arx = -1.75; q.arz = 0.95; q.alx = 0.85; q.alz = 0.25; q.ty = 0.6; }                  // blade across the body, off hand back
        else if (FAM === 'dual' || cls === 'rogue') { q.arx = -1.55; q.arz = 0.75; q.alx = -1.55; q.alz = -0.75; q.by = -0.1; }       // crossed in front of the face
        else if (FAM === 'heavy') { q.arx = -1.25; q.arz = 0.65; q.alx = -1.35; q.alz = -0.3; q.by = -0.12; q.bx = 0.2; }   // the haft across the chest, set low
        else if (FAM === 'orb') { q.arx = -1.5; q.arz = 0.12; q.alx = -1.5; q.alz = -0.12; q.bx = 0.02; }                   // both palms out, warding
        else { q.alx = -1.55; q.alz = -0.55; q.arx = -1.25; q.arz = 0.45; } }
      if (p.hurt > 0 && !(prevHurt > 0)) side = p.hs ? p.hs : -side; prevHurt = p.hurt || 0;
      if (act === 'ko') { /* the dead do not flinch */ }
      else if (p.hurt > 0 && p.guard) { const h = Math.min(1, p.hurt / 0.28); q.bx -= 0.16 * h; q.by -= 0.1 * h; q.bpz -= 0.16 * h; q.alx += 0.3 * h; q.arx += 0.2 * h; q.tz += 0.08 * h * side; q.ll = 0.3; q.lr = -0.4; snap = Math.max(snap, 0.7); }      // caught on the guard: driven back, not opened up
      else if (p.hurt > 0) { const h = Math.min(1, p.hurt / 0.28), big = p.hbig ? 1.25 : 1, fb = p.hb ? -1 : 1;       // the body goes the way the blow sent it: back from a hit in front, pitched forward from one behind, and twisted off the side it landed on
        q.tz += side * 0.3 * h * big; q.hz = side * 0.28 * h * big; q.ty += -side * 0.32 * h * big; q.bx -= (fb > 0 ? 0.5 : 0.34) * h * big * fb; q.hx = -0.45 * h * fb; q.by -= 0.06 * h * big; q.bpz -= 0.12 * h * big * fb; q.ll += 0.25 * h * fb; q.lr -= 0.35 * h * fb; q.arx += 0.55 * h; q.alx += 0.65 * h; if (side > 0) q.arz -= 0.5 * h * big; else q.alz += 0.5 * h * big; snap = Math.max(snap, 0.7); }
      if (act !== 'ko' && p.hurt > 0 && !p.guard && !hover && !p.crawl) { const T0 = p.hbig ? 0.42 : 0.28, h = Math.min(1, p.hurt / 0.28), u = 1 - Math.min(1, p.hurt / T0);       // and where it landed: a blow to the head, the gut or the legs each looks like it
        if (p.hzn === 'high') { q.hx -= 0.3 * h; q.by -= 0.06 * h; q.arx += 0.35 * h; q.alx += 0.35 * h; q.ll += 0.15 * h; q.lr += 0.2 * h; }       // the head snapped back and the knees giving
        else if (p.hzn === 'gut') { q.bx = 0.55 * h + q.bx * (1 - h); q.hx = 0.4 * h; q.arx = -0.85 * h + q.arx * (1 - h); q.arz = 0.55 * h; q.alx = -0.85 * h + q.alx * (1 - h); q.alz = -0.55 * h; q.by -= 0.05 * h; q.bpz -= 0.1 * h; }       // folded round it, both arms in
        else if (p.hzn === 'low') { q.ll = -0.85 * h + q.ll * (1 - h); q.lr = 0.15 * h; q.by -= 0.14 * h; q.bx += 0.22 * h; q.tz += side * 0.16 * h; }       // a leg goes out from under them
        if (p.hbig) { const stp = Math.sin(u * Math.PI * 2) * (1 - u); q.ll += 0.45 * stp; q.lr -= 0.45 * stp; q.by -= 0.05 * Math.abs(stp); }       // a heavy one sends them stumbling back a step or two
        if (p.hcr && p.hzn !== 'gut') q.ty += -side * 0.55 * h; }       // a critical blow turns them half round
      body.position.y = J('by', q.by, snap); body.position.z = J('bpz', q.bpz, snap); if (q.spin != null) spinNow = q.spin; else if (spinNow) { spinNow = Math.atan2(Math.sin(spinNow), Math.cos(spinNow)) * 0.55; if (Math.abs(spinNow) < 0.02) spinNow = 0; }
      if (hover && act !== 'ko' && act !== 'kneel' && act !== 'sit' && !p.crawl) { q.bx = q.fbx || 0; q.bz = 0; q.bpz *= 0.4; q.tz *= 0.4; if (act === 'dodge') q.by = 0; }
      body.rotation.set(J('bx', q.bx, snap), spinNow, J('bz', q.bz, snap));
      if ((robe || hover) && act !== 'kneel' && act !== 'sit' && act !== 'ko' && !p.crawl) { if (hover) { q.ll = 0.1 + q.ll * 0.08; q.lr = -0.12 + q.lr * 0.08; } else { const L = act === 'dodge' ? 0.34 : 0.26; q.ll = Math.max(-L, Math.min(L, q.ll * 0.55)); q.lr = Math.max(-L, Math.min(L, q.lr * 0.55)); } }       // a robe hides the stride, it does not let the shins through it
      if (hover && q.fl) { q.ll = q.fl[0]; q.lr = q.fl[1]; }
      legL.rotation.x = J('ll', q.ll, snap); legR.rotation.x = J('lr', q.lr, snap);
      pelvis.rotation.y = J('py', act === 'ko' || act === 'sit' ? 0 : Math.max(-0.7, Math.min(0.7, (q.ty || 0) * 0.55 - (mv ? sw * 0.13 : 0))), Math.max(snap, 0.45));
      torso.rotation.set(0, J('ty', q.ty, snap), J('tz', q.tz, snap)); head.rotation.set(J('hx', q.hx, snap), J('nk', act === 'ko' || act === 'sit' || act === 'cheer' ? -cur.ty * 0.5 : -cur.ty * 0.92, 0.5), J('hz', q.hz, snap));
      armR.rotation.set(J('arx', q.arx, snap), 0, J('arz', q.arz, snap)); armL.rotation.set(J('alx', q.alx, snap), 0, J('alz', q.alz, snap));
      { let wr = 0, wl = 0; const thr = p.mv === 'drive' || p.mv === 'riposte' || p.mv === 'backstab';       // wrists: cock before the blow, snap through it, tip the point up on guard
        if (act === 'swing' && !thr && FAM !== 'orb') { const cw = Math.min(1, k / 0.5); wr = k < 0.5 ? (cw < 0.75 ? -0.55 * (cw / 0.75) : -0.55 + 0.9 * ((cw - 0.75) / 0.25)) : 0.35 * (1 - Math.min(1, (k - 0.5) / 0.5)); }
        else if (p.guard && act !== 'ko' && act !== 'dodge') wr = FAM === 'fence' || FAM === 'pole' ? 0 : -0.3;
        else if (act === 'idle' && mv) wr = sw * 0.22;
        else if (act === 'cast') wr = -0.35 * Math.min(1, k * 2); else if (act === 'release') wr = 0.25 * (1 - k);
        if (act === 'idle' && mv) wl = -sw * 0.2;
        hR.rotation.x = J('wr', wr, 0.5) + twR; hL.rotation.x = J('wl', wl, 0.45) + twL; }
      if (cape) cape.rotation.x = J('cape', q.cape, 0.2);
      if (robe) robe.rotation.z = mv && !hover ? sw * 0.08 : 0;
      root.rotation.z = 0; root.rotation.x = 0; { const flo = hover && act !== 'ko' && act !== 'kneel' && act !== 'sit' && !p.crawl; hovY += ((flo ? 0.16 + Math.sin(t * 2.1) * 0.035 : 0) - hovY) * Math.min(1, dtp * 6); root.position.y = (p.y || 0) + hovY; if (C.ring) { C.ring.position.y = 0.08 - hovY; const want = act === 'ko' || act === 'sit' || act === 'kneel' || p.crawl || (p.y || 0) > 0.05 ? 0 : Math.max(0, Math.min(1, p.rf == null ? 1 : p.rf)); C.ringK = (C.ringK == null ? want : C.ringK) + (want - (C.ringK == null ? want : C.ringK)) * Math.min(1, dtp * 8); C.ring.visible = C.ringK > 0.3; C.ring.scale.setScalar(Math.max(0.3, C.ringK)); C.ring.children.forEach(pl => { pl.rotation.z = t * 0.35 * pl.userData.dir; pl.material.opacity = (pl.userData.dir < 0 ? 0.7 : 1) * Math.min(1, (C.ringK - 0.3) / 0.25); }); } }
      if (act === 'ko') { if (!q.kn) q.kn = [0.25, 0.5]; if (q.eR == null) q.eR = 0.3; if (q.eL == null) q.eL = 0.5; }       // the fallen knees and elbows ease into place like every other joint, instead of snapping there in one frame
      { const crouch = Math.max(0, Math.min(1, -cur.by * 3.2)), sitting = act === 'sit' || act === 'kneel';
        if (!sitting && act !== 'dodge') { legL.rotation.x -= crouch * 0.42; legR.rotation.x -= crouch * 0.42; }
        const knee = l => hover && !robe && !sitting && act !== 'ko' && act !== 'kneel' && !p.crawl ? (l > 0 ? 0.55 : 0.25) : robe && !sitting && act !== 'ko' ? Math.max(0, Math.min(0.35, Math.abs(l) * 0.4 + crouch * 0.4)) : Math.max(0, Math.min(1.75, Math.max(0, l) * 0.95 + Math.max(0, -l) * 0.3 + Math.max(0, -l - 0.9) * 2.0 + (sitting ? 0 : crouch * 0.85)));
        legL.userData.shin.rotation.x = J('kl', q.kn ? q.kn[0] : knee(legL.rotation.x), 0.6); legR.userData.shin.rotation.x = J('kr', q.kn ? q.kn[1] : knee(legR.rotation.x), 0.6);
        { const flat = act !== 'ko' && !p.crawl, bxa = body.rotation.x; [legL, legR].forEach(l => { const an = l.userData.ankle; if (!an) return; an.rotation.x = flat ? Math.max(-0.9, Math.min(0.75, -(bxa + l.rotation.x + l.userData.shin.rotation.x))) : 0; }); }
        let eR = 0.28, eL = 0.28;
        if (act === 'swing') { eR = k < 0.5 ? mix(1.0, 0.04, Math.pow(Math.min(1, k / 0.5), 3)) : mix(0.04, 0.45, (k - 0.5) / 0.5); eL = p.sty === 2 || p.sty === 3 || cls === 'rogue' ? eR : 0.7; }
        else if (act === 'cast') { eR = eL = 0.55 - k * 0.3; } else if (act === 'release') { eR = 0.1; eL = 0.5; }
        else if (act === 'parry') { eR = 1.0; eL = 1.1; } else if (act === 'lunge') { eR = 0.05; eL = 0.6; }
        else if (act === 'cheer' || act === 'salute') { eR = 0.35; eL = 0.35; } else if (act === 'kneel' || act === 'stun') { eR = eL = 0.5; } else if (act === 'sit') { eR = eL = 0.9; }
        else if (p.guard) { eR = 0.9; eL = 1.15; }
        else if (p.ready) { eR = FAM === 'fence' ? 0.25 : FAM === 'heavy' ? 0.95 : 0.75; eL = FAM === 'fence' ? 0.9 : 0.8; }
        else if (mv) { eR = 0.35 + Math.max(0, sw) * 0.3; eL = 0.35 + Math.max(0, -sw) * 0.3; }
        if (q.eR != null) eR = q.eR; if (q.eL != null) eL = q.eL;
        if (p.hurt > 0) { eR += 0.3; eL += 0.3; }
        foreR.rotation.x = -J('er', eR, Math.max(0.35, snap)); foreL.rotation.x = -J('el', eL, Math.max(0.35, snap)); }
      if (act === 'kick') legL.userData.shin.rotation.x = 0.15;
      if (C.fl) { C.fl.t -= dtp; if (C.fl.t <= 0 || (act === 'ko' && !C.fl.ko)) C.fl = null; else { const u = C.fl.t / C.fl.T, w = u > 0.7 ? (1 - u) / 0.3 : u / 0.7; for (const k2 in C.fl.j) { const L = C.limbs[k2], b = C.fl.j[k2]; if (L && !L.userData.gone) { L.rotation.x += b[0] * w; L.rotation.z += (b[1] || 0) * w; } } } }       // a heavy blow snaps the head round and throws the hands, then it settles
      if (act === 'ko' && !C.brk) { if (!C.spr) { const R = () => Math.random() * 2 - 1; C.spr = { armL: [R() * 0.9, R() * 0.7], armR: [R() * 0.9, R() * 0.7], foreL: [-Math.random() * 1.2, 0], foreR: [-Math.random() * 1.2, 0], handL: [R() * 0.8, R() * 0.6], handR: [R() * 0.8, R() * 0.6], legL: [-Math.random() * 0.4, R() * 0.35], legR: [-Math.random() * 0.4, R() * 0.35], shinL: [Math.random() * 0.9, 0], shinR: [Math.random() * 0.9, 0], head: [R() * 0.4, R() * 0.5] }; } const kk = Math.min(1, (C.sprT = (C.sprT || 0) + dtp) / 0.35); for (const k3 in C.spr) { const L = C.limbs[k3]; if (L && !L.userData.gone) { L.rotation.x += C.spr[k3][0] * kk; L.rotation.z += C.spr[k3][1] * kk; } } } else if (act !== 'ko' && C.spr) { C.spr = null; C.sprT = 0; }
      // a finisher can bend any joint past where it should go; the bend follows its target in a few hundredths of a second, so a bend
      // that is dropped (the victim let go, the blow landed) falls away instead of snapping back in one frame
      if (C.brk || C.brkS) { const S2 = C.brkS = C.brkS || {}, B2 = C.brk || {}, a2 = Math.min(1, dtp * 20); let any = false;
        for (const k2 in B2) if (!S2[k2]) S2[k2] = [0, 0, 0];
        for (const k2 in S2) { const tg = B2[k2] || [0, 0, 0], c2 = S2[k2]; for (let i = 0; i < 3; i++) c2[i] += ((tg[i] || 0) - c2[i]) * a2; if (!B2[k2] && Math.abs(c2[0]) + Math.abs(c2[1]) + Math.abs(c2[2]) < 0.01) { delete S2[k2]; continue; } any = true;
          const L = C.limbs[k2]; if (L && !L.userData.gone) { L.rotation.x += c2[0]; L.rotation.y += c2[2]; L.rotation.z += c2[1]; } }
        if (!any && !C.brk) C.brkS = null; }
      // sorcerer flames + cast glow
      const fl = 0.85 + Math.sin(t * 17) * 0.12;
      if (orbs) orbs.forEach(o => o.scale.setScalar((act === 'cast' ? 1.2 + k * 0.9 : 0.9) * fl));
      if (act === 'cast' && p.glow) { castGlow.material.color.set(p.glow); castGlow.material.opacity = 0.9; castGlow.scale.setScalar(0.6 + k * 1.4); } else castGlow.material.opacity = 0;
      if (auraM) auraM.forEach((s, i) => { const a = t * 1.5 + i * 1.57; s.position.set(Math.cos(a) * 0.6, 0.35 + i * 0.38 + Math.sin(t * 2 + i) * 0.15, Math.sin(a) * 0.6); });
      // flash + stealth
      const fl2 = p.flash > 0;
      const fk = fl2 ? Math.min(1, p.flash / 0.09) : 0, fw = fk * fk; for (const mt of mats) { if (fl2) { const e0 = mt.userData.e; mt.emissive.setRGB(e0.r + 0.085 * fk + 0.3 * fw, e0.g + 0.06 * fk + 0.29 * fw, e0.b + 0.04 * fk + 0.27 * fw); } else mt.emissive.copy(mt.userData.e); }       // a hit lights them up without wiping them out
      const a = p.alpha == null ? 1 : p.alpha;
      if (a !== lastAlpha) { lastAlpha = a; for (const mt of mats) { mt.transparent = a < 1; mt.opacity = a; mt.needsUpdate = true; } glows.forEach(gl => gl.visible = a > 0.5); root.traverse(o => { if (o.isMesh) o.castShadow = a > 0.5; }); }
    };
    if (robe) robe.userData.keep = 1;
    let ringM = null; if (look.ring && hover && ringTex(look.ring)) { const R = G.RINGS[look.ring]; ringM = new T.Group(); [[2.5, 0], [1.75, 1]].slice(0, R.layers || 1).forEach(q => { const pl = new T.Mesh(new T.PlaneGeometry(q[0], q[0]), new T.MeshBasicMaterial({ map: ringTex(look.ring), transparent: true, depthWrite: false, opacity: q[1] ? 0.7 : 1 })); pl.rotation.x = -Math.PI / 2; pl.renderOrder = 6; pl.userData.keep = 1; pl.userData.dir = q[1] ? -1.6 : 1; ringM.add(pl); }); ringM.position.y = 0.08; root.add(ringM); C.ring = ringM; }
    if (!G.noSlim) slim(root);
    C.pose({ t: 0, act: 'idle' }); fresh = 1;
    return C;
  };

  // ------------------------------------------------------------ portraits (rendered once, cached as images)
  let pr = null, pscene, pcam; const pcache = {};
  G.portrait = function (look, size, full) {
    full = full === 'full';
    const key = JSON.stringify([look.cls, look.race, look.tint, look.gear, look.cos, look.skin, look.arm, look.kit, full]);
    const img = document.createElement('img'); img.className = 'portrait'; img.style.width = img.style.height = (size / 16) + 'rem'; img.alt = '';
    if (!pcache[key]) {
      try {
        if (!pr) {
          pr = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); pr.setSize(160, 160, false); pr.toneMapping = T.ACESFilmicToneMapping; pr.toneMappingExposure = 1.3;
          pscene = new T.Scene(); pscene.add(new T.HemisphereLight(0x8a80a8, 0x2a1c14, 1.3));
          const d = new T.DirectionalLight(0xffd8b0, 2.2); d.position.set(-3, 5, 4); pscene.add(d);
          pcam = new T.OrthographicCamera(-0.62, 0.62, 0.62, -0.62, 0.1, 50); pcam.position.set(3, 3.1, 4.2); pcam.lookAt(0, 1.32, 0);
        }
        const c = G.makeChar(Object.assign({}, look, { scale: 1 })); const k = 1 / G.RACES[look.race].scale; c.root.scale.multiplyScalar(k);
        { const r = full ? 1.02 : 0.62; pcam.left = pcam.bottom = -r; pcam.right = pcam.top = r; pcam.updateProjectionMatrix(); pcam.position.set(full ? 4.4 : 3, full ? 2.9 : 3.1, 4.2); pcam.lookAt(0, full ? 0.98 : 1.32, 0); if (full) c.pose({ t: 0, act: 'idle', ready: 1 }); }
        if (c.beast) c.root.position.y = full ? 0.3 : 0.78; pscene.add(c.root); pr.render(pscene, pcam); pcache[key] = pr.domElement.toDataURL('image/png'); pscene.remove(c.root);
      } catch (e) { pcache[key] = ''; }
    }
    if (pcache[key]) img.src = pcache[key];
    return img;
  };

  // ------------------------------------------------------------ ability icons (inline SVG)
  const ICON = {
    sword: '<path d="M19 3l2 2-10 10-2 0 0-2zM6 14l4 4-2 2-1-1-3 3-1-1 3-3-1-1z"/>',
    arrow: '<path d="M3 12l12-2 0-4 7 6-7 6 0-4z"/>',
    burst: '<path d="M12 2l2 6 6-3-3 6 6 2-6 2 3 6-6-3-2 6-2-6-6 3 3-6-6-2 6-2-3-6 6 3z"/>',
    dash: '<path d="M2 7h10l-2-3h4l6 8-6 8h-4l2-3H2l2-5z"/>',
    shield: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>',
    cross: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
    up: '<path d="M12 2l8 9h-5v4H9v-4H4zM9 17h6v2H9zM9 20h6v2H9z"/>',
    potion: '<path d="M9 2h6v2h-1v4l5 9c1 2 0 5-3 5H8c-3 0-4-3-3-5l5-9V4H9z"/>'
  };
  G.icon = (ab) => {
    const k = ab === 'potion' ? 'potion' : (ab.icon || (ab.type === 'melee' ? 'sword' : ab.type === 'proj' ? 'arrow' : 'burst'));
    return '<svg viewBox="0 0 24 24" fill="' + (ab === 'potion' ? '#ff6a7a' : ab.color) + '">' + ICON[k] + '</svg>';
  };
})();
