'use strict';
// Starhaven (3D): the cast. One walking figure, built from toon-shaded volumes on a joint tree and inked, dressed
// per person from a look, and animated in code: breathing and weight shifts at rest, a walk that becomes a run,
// a dagger combo, a dodge roll, the bow drawn to her cheek, gestures while talking. Same approach as Erin's rig in
// the North Coast Kit (joints you can pose, a procedural layer on top), built for someone who walks.
// The figure faces +Z with its feet at the origin.
(function (S) {
  const R = S.rig = {};
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---- who looks like what
  R.LOOKS = {
    wren:   { h: 1.66, build: 0.25, skin: '#f6dcc6', hair: '#d8632f', hairD: '#9a3e22', eye: '#3a5a2a', top: '#2f8f7a', topD: '#1f6656', trim: '#e8c070', legs: '#3b3150', boots: '#6a4430',
              belt: '#7a5632', cloak: '#2c3d74', style: 'braid', freckles: true, tunic: 0.22, daggers: true, bow: true, bracer: true },
    nessa:  { h: 1.6, build: 0.2, skin: '#f0d4c0', hair: '#2a1a14', hairD: '#140c08', eye: '#2a1a14', top: '#5a5a6a', topD: '#3e3e4c', trim: '#8a8a9a', legs: '#3a3440', boots: '#4a3428',
              belt: '#5a4430', style: 'long', skirt: 0.55, shawl: '#6a4a5a' },
    lissa:  { h: 1.32, build: 0.1, skin: '#f0d4c0', hair: '#b8864a', hairD: '#7a5428', eye: '#3a2a1a', top: '#4a7a4a', topD: '#355a35', trim: '#c8e0a0', legs: '#3a3440', boots: '#5a3e2a',
              belt: '#6a4a2a', style: 'braids2', skirt: 0.5, head: 1.12, basket: true },
    corvin: { h: 1.72, build: 0.85, skin: '#e8c8a8', hair: '#6a5a4a', hairD: '#4a3e32', eye: '#3a2a1a', top: '#5a4a2a', topD: '#3e3220', trim: '#c8a050', legs: '#3a3020', boots: '#2a2018',
              belt: '#3a2a18', style: 'bald', skirt: 0.7, glasses: true, beard: '#6a5a4a', scales: true },
    rowan:  { h: 1.96, build: 0.55, skin: '#f2d8b8', hair: '#e8c070', hairD: '#b08a40', eye: '#4ac06a', top: '#b07a34', topD: '#7a5222', trim: '#fff0c0', legs: '#4a3420', boots: '#3a2a14',
              belt: '#e8c070', cloak: '#f4e8c8', style: 'swept', crown: true, tunic: 0.42, glowCol: '#ffe9a8' },
    folk1:  { h: 1.7, build: 0.6, skin: '#e8c0a0', hair: '#5a3a28', hairD: '#3a2418', eye: '#2a1a10', top: '#6a4a3a', topD: '#4a3428', trim: '#a88a5a', legs: '#3a3030', boots: '#2a2018', belt: '#3a2a1a', style: 'short', beard: '#5a3a28', hood: '#5a4a40' },
    folk2:  { h: 1.58, build: 0.35, skin: '#f0d0b8', hair: '#8a8a8a', hairD: '#5a5a5a', eye: '#2a2a2a', top: '#7a5a6a', topD: '#5a3e4c', trim: '#c8b0a0', legs: '#3a3440', boots: '#3a2a20', belt: '#4a3428', style: 'bun', skirt: 0.62, shawl: '#4a5a6a' },
    folk3:  { h: 1.76, build: 0.5, skin: '#c89878', hair: '#2a2420', hairD: '#141010', eye: '#2a1a10', top: '#3a5a6a', topD: '#28404c', trim: '#a8b8c0', legs: '#2e2a30', boots: '#2a2018', belt: '#3a2a1a', style: 'short', hood: '#3a4a5a' },
    folk4:  { h: 1.2, build: 0.15, skin: '#f0d4c0', hair: '#c87a3a', hairD: '#8a4a20', eye: '#2a3a2a', top: '#8a6a3a', topD: '#6a4e28', trim: '#e8d0a0', legs: '#3a3030', boots: '#4a3020', belt: '#5a3e24', style: 'short', head: 1.15 },
  };

  // ---- building blocks
  function cap(r, len, col, o) { const m = S.gfx.mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len), 4, 10), col, o); return m; }
  function ball(r, col, o) { return S.gfx.mesh(new THREE.SphereGeometry(r, 16, 12), col, o); }
  function lathe(pts, col, o) { return S.gfx.mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 16), col, o); }
  function joint(parent, x, y, z) { const j = new THREE.Group(); j.position.set(x, y, z); parent.add(j); return j; }
  // a limb segment hanging down -Y from its joint
  function seg(j, r0, r1, len, col, o) {
    const m = S.gfx.mesh(new THREE.CylinderGeometry(r1, r0, len, 10, 1), col, o); m.position.y = -len / 2; j.add(m);
    const e = ball(r1 * 1.0, col, { ink: false }); e.position.y = -len; j.add(e); return m;
  }

  R.build = function (id, over) {
    const L = Object.assign({}, R.LOOKS[id], over || {}), H = L.h, B = L.build;
    const root = new THREE.Group(), J = {};
    const legLen = H * 0.47, thigh = legLen * 0.5, shin = legLen * 0.46, torsoLen = H * 0.29, headR = H * 0.072 * (L.head || 1);
    const hipW = H * (0.07 + B * 0.025), shW = H * (0.11 + B * 0.04), limbR = H * (0.032 + B * 0.012), armR = H * (0.026 + B * 0.01);
    // the body joints
    J.body = joint(root, 0, 0, 0);                          // whole-body offsets (bob, roll, lean)
    J.hips = joint(J.body, 0, legLen, 0);
    J.spine = joint(J.hips, 0, 0, 0);
    J.chest = joint(J.spine, 0, torsoLen * 0.55, 0);
    J.neck = joint(J.chest, 0, torsoLen * 0.47, 0);
    J.head = joint(J.neck, 0, H * 0.045, 0);
    // torso: a lathe from hip to shoulder, flattened front to back
    const waist = hipW * 0.82, torso = lathe([[0, -0.02], [hipW * 1.05, 0], [hipW * 1.12, torsoLen * 0.12], [waist, torsoLen * 0.42], [shW * 0.82, torsoLen * 0.78], [shW * 0.86, torsoLen * 0.9], [shW * 0.5, torsoLen * 1.0], [0, torsoLen * 1.02]], L.top);
    torso.scale.z = 0.66; J.spine.add(torso);
    // a belt
    { const b = S.gfx.mesh(new THREE.CylinderGeometry(hipW * 1.1, hipW * 1.12, H * 0.035, 16, 1, true), L.belt, { ink: false }); b.scale.z = 0.7; b.position.y = torsoLen * 0.06; J.spine.add(b); }
    // a tunic hem or a long skirt, hung from the hips so it can swing with the legs
    if (L.tunic || L.skirt) {
      const len = L.skirt ? legLen * L.skirt * 1.6 : legLen * L.tunic * 1.4, flare = L.skirt ? 1.55 : 1.3;
      J.skirt = joint(J.hips, 0, torsoLen * 0.02, 0);
      const s = lathe([[hipW * 1.12, 0], [hipW * (1.12 + (flare - 1) * 0.6), -len * 0.5], [hipW * flare, -len], [hipW * flare * 0.98, -len - 0.01], [0, -len]], L.skirt ? L.top : L.topD);
      s.scale.z = 0.8; J.skirt.add(s);
      if (L.trim) { const t = S.gfx.mesh(new THREE.TorusGeometry(hipW * flare, H * 0.008, 4, 20), L.trim, { ink: false }); t.rotation.x = Math.PI / 2; t.scale.y = 0.8; t.position.y = -len + 0.01; J.skirt.add(t); }
    }
    // legs: hip > knee > ankle
    for (const sd of [-1, 1]) {
      const n = sd < 0 ? 'R' : 'L';
      const hip = J['hip' + n] = joint(J.hips, sd * hipW * 0.55, 0, 0);
      const hb = ball(limbR * 1.2, L.legs, { ink: false }); hip.add(hb);
      seg(hip, limbR * 1.15, limbR * 0.9, thigh, L.legs);
      const knee = J['knee' + n] = joint(hip, 0, -thigh, 0);
      seg(knee, limbR * 0.9, limbR * 0.72, shin, L.legs);
      const ank = J['ank' + n] = joint(knee, 0, -shin, 0);
      const boot = S.gfx.mesh(new THREE.CylinderGeometry(limbR * 0.95, limbR * 1.05, shin * 0.48, 10), L.boots); boot.position.y = shin * 0.2; ank.add(boot);
      const foot = S.gfx.mesh(new THREE.BoxGeometry(limbR * 1.8, limbR * 1.1, limbR * 3.6), L.boots); foot.position.set(0, -limbR * 0.15, limbR * 0.9); ank.add(foot);
    }
    // arms: shoulder > elbow > wrist
    const upper = H * 0.17, fore = H * 0.15;
    for (const sd of [-1, 1]) {
      const n = sd < 0 ? 'R' : 'L';
      const sh = J['sh' + n] = joint(J.chest, sd * shW * 0.98, torsoLen * 0.36, 0);
      const sb = ball(armR * 1.35, L.top, { ink: false }); sb.scale.set(1, 0.9, 1); sh.add(sb);   // a rounded shoulder, not the flat top of a tube
      seg(sh, armR * 1.15, armR * 0.95, upper, L.top);
      const el = J['el' + n] = joint(sh, 0, -upper, 0);
      seg(el, armR * 0.95, armR * 0.75, fore, L.bracer ? '#6a4430' : L.top);
      const wr = J['wr' + n] = joint(el, 0, -fore, 0);
      const hand = ball(armR * 1.1, L.skin); hand.scale.set(0.9, 1.25, 0.8); hand.position.y = -armR * 0.7; wr.add(hand);
      J['grip' + n] = joint(wr, 0, -armR * 1.2, armR * 0.2);
    }
    // a cloak: hung from the shoulders, behind, in two panels that lift and sway
    if (L.cloak) {
      J.cloak = joint(J.chest, 0, torsoLen * 0.42, -H * 0.06);
      const w = shW * 2.1, len = H * (id === 'rowan' ? 0.62 : 0.5), g = new THREE.PlaneGeometry(w, len, 4, 6); g.translate(0, -len / 2, 0);
      const pos = g.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setZ(i, -Math.abs(x) * 0.35 - Math.pow(-y / len, 1.6) * 0.06); pos.setX(i, x * (1 + (-y / len) * 0.35)); }
      g.computeVertexNormals();
      const c = S.gfx.mesh(g, L.cloak, { side: THREE.DoubleSide }); J.cloak.add(c); J.cloakMesh = c;
    }
    if (L.shawl) { const s = S.gfx.mesh(new THREE.TorusGeometry(shW * 0.78, H * 0.028, 6, 16), L.shawl); s.rotation.x = Math.PI / 2; s.scale.set(1, 0.72, 1); s.position.y = torsoLen * 0.86; J.spine.add(s); }
    if (L.hood) { const h = S.gfx.mesh(new THREE.TorusGeometry(shW * 0.7, H * 0.035, 6, 14, Math.PI), L.hood); h.rotation.x = Math.PI / 2 + 0.3; h.rotation.z = Math.PI; h.position.set(0, torsoLen * 0.95, -H * 0.03); J.spine.add(h); }

    // ---- the head
    const headM = ball(headR, L.skin); headM.scale.set(0.92, 1.02, 0.96); headM.position.y = headR * 0.95; J.head.add(headM);
    const neckM = cap(H * 0.024 * (1 + B * 0.4), H * 0.03, L.skin, { ink: false }); neckM.position.y = -H * 0.01; J.neck.add(neckM);
    const face = J.face = joint(J.head, 0, headR * 0.95, 0);
    // eyes: an almond of white, an iris, a catchlight, and a lid line over it
    J.eyes = [];
    for (const sd of [-1, 1]) {
      const e = new THREE.Group(); e.position.set(sd * headR * 0.36, headR * 0.06, headR * 0.86); face.add(e);
      const white = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.17, 10, 8), S.gfx.glow('#f8f4ec')); white.scale.set(1.1, 0.8, 0.4); e.add(white);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.12, 10, 8), S.gfx.glow(L.eye)); iris.scale.set(0.85, 1, 0.4); iris.position.z = headR * 0.03; e.add(iris);
      const spark = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.035, 6, 4), S.gfx.glow('#ffffff')); spark.position.set(sd * -headR * 0.03, headR * 0.04, headR * 0.075); e.add(spark);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(headR * 0.42, headR * 0.06, headR * 0.06), S.gfx.glow('#2a1414')); lid.position.set(0, headR * 0.12, headR * 0.03); lid.rotation.z = sd * 0.12; e.add(lid);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(headR * 0.4, headR * 0.07, headR * 0.06), S.gfx.glow(L.hairD)); brow.position.set(0, headR * 0.32, headR * 0.02); brow.rotation.z = sd * 0.08; e.add(brow);
      J.eyes.push({ g: e, white, iris, lid, brow });
    }
    { const nose = ball(headR * 0.1, S.shade(L.skin, 0.94), { ink: false }); nose.position.set(0, -headR * 0.12, headR * 0.96); face.add(nose); }
    J.mouth = new THREE.Mesh(new THREE.BoxGeometry(headR * 0.3, headR * 0.05, headR * 0.05), S.gfx.glow('#7a3a34')); J.mouth.position.set(0, -headR * 0.42, headR * 0.86); face.add(J.mouth);
    if (L.freckles) for (let i = 0; i < 8; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.022, 4, 3), S.gfx.glow('#c8785a')); const sd = i % 2 ? 1 : -1, k = (i >> 1) / 4; f.position.set(sd * headR * (0.2 + k * 0.3), -headR * (0.12 + (i % 3) * 0.05), headR * (0.9 - k * 0.12)); face.add(f); }
    { const blush = S.gfx.glow('#f0a090', 0.45); for (const sd of [-1, 1]) { const b = new THREE.Mesh(new THREE.CircleGeometry(headR * 0.13, 10), blush); b.position.set(sd * headR * 0.5, -headR * 0.22, headR * 0.82); b.rotation.y = sd * 0.5; face.add(b); } }
    if (L.glasses) { const gm = S.gfx.glow('#c8a050'); for (const sd of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(headR * 0.2, headR * 0.03, 4, 14), gm); r.position.set(sd * headR * 0.36, headR * 0.05, headR * 0.98); face.add(r); } }
    if (L.beard) { const b = S.gfx.mesh(new THREE.SphereGeometry(headR * 0.62, 12, 8, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), L.beard); b.position.set(0, -headR * 0.18, headR * 0.12); b.scale.set(1.05, 1.05, 1.1); face.add(b); }
    // hair
    hair(J, L, headR, H);
    if (L.crown) {   // Rowan's crown: antlers of morning, gold that gives off its own light
      const gm = S.gfx.glow('#ffe9a8');
      for (const sd of [-1, 1]) { const a = new THREE.Group(); a.position.set(sd * headR * 0.55, headR * 1.7, -headR * 0.1); a.rotation.z = sd * -0.5; J.head.add(a);
        const main = new THREE.Mesh(new THREE.CylinderGeometry(headR * 0.05, headR * 0.09, headR * 1.3, 6), gm); main.position.y = headR * 0.6; a.add(main);
        for (const [y, ang, l] of [[0.5, 0.9, 0.55], [0.9, -0.7, 0.45], [1.15, 0.6, 0.35]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(headR * 0.03, headR * 0.05, headR * l, 5), gm); t.position.set(sd * Math.sin(ang) * headR * l * 0.5, headR * y + Math.cos(ang) * headR * l * 0.5, 0); t.rotation.z = -sd * ang; a.add(t); } }
      const halo = S.gfx.glowSprite('#ffe9a8', H * 0.9, 0.35); halo.position.y = headR * 1.6; J.head.add(halo);
    }
    // what they carry
    if (L.daggers) { J.daggers = []; for (const n of ['R', 'L']) { const d = dagger(H); J.daggers.push(d); J['grip' + n].add(d); } }
    if (L.bow) { J.bowM = bow(H); J.bowBack = joint(J.spine, 0, torsoLen * 0.62, -H * 0.075); J.bowBack.add(J.bowM); J.bowM.rotation.set(0, 0, 0.5); }
    if (L.basket) { const b = S.gfx.mesh(new THREE.CylinderGeometry(H * 0.08, H * 0.06, H * 0.07, 10, 1, true), '#a8804a', { side: THREE.DoubleSide }); b.position.y = -H * 0.05; J.gripL.add(b); }
    if (L.scales) { const s = new THREE.Group(); s.position.set(hipW * 1.1, torsoLen * 0.02, hipW * 0.3); J.spine.add(s); const bm = S.gfx.mesh(new THREE.BoxGeometry(H * 0.12, H * 0.006, H * 0.006), '#c8a050', { ink: false }); s.add(bm); for (const sd of [-1, 1]) { const p = S.gfx.mesh(new THREE.CylinderGeometry(H * 0.03, H * 0.02, H * 0.008, 10), '#c8a050', { ink: false }); p.position.set(sd * H * 0.055, -H * 0.05, 0); s.add(p); } }
    // a soft shadow at her feet
    const sh = S.gfx.blob(H * 0.22); sh.position.y = 0.02; root.add(sh); J.blob = sh;
    if (L.glowCol) { const gl = S.gfx.glowSprite(L.glowCol, H * 2.2, 0.28); gl.position.y = H * 0.55; root.add(gl); }

    const st = { ph: 0, t: Math.random() * 10, cur: {}, look: 0, blink: 0, braid: [] };
    const fig = { id, group: root, J, L, H, st, anim: { speed: 0, mode: 'idle', k: 0 } };
    fig.update = (dt, a) => animate(fig, dt, a || fig.anim);
    return fig;
  };

  function dagger(H) {   // a hunting knife Below: plain steel, a leather grip
    const g = new THREE.Group();
    const blade = S.gfx.mesh(new THREE.BoxGeometry(H * 0.014, H * 0.11, H * 0.004), '#e8f0f8', { inkW: 0.6 }); blade.position.y = -H * 0.07; g.add(blade);
    const tip = S.gfx.mesh(new THREE.ConeGeometry(H * 0.009, H * 0.025, 4), '#e8f0f8', { ink: false }); tip.position.y = -H * 0.137; tip.rotation.x = Math.PI; g.add(tip);
    const guard = S.gfx.mesh(new THREE.BoxGeometry(H * 0.04, H * 0.008, H * 0.012), '#b8a070', { ink: false }); guard.position.y = -H * 0.012; g.add(guard);
    const grip = S.gfx.mesh(new THREE.CylinderGeometry(H * 0.009, H * 0.009, H * 0.04, 6), '#5a3a24', { ink: false }); grip.position.y = H * 0.008; g.add(grip);
    return g;
  }
  function bow(H) {   // her father's recurve: two limbs and a string
    const g = new THREE.Group(), r = H * 0.42;
    const limb = S.gfx.mesh(new THREE.TorusGeometry(r, H * 0.011, 5, 24, Math.PI * 0.72), '#8a5a2a', { inkW: 0.7 }); limb.rotation.z = Math.PI / 2 + Math.PI * 0.14 - Math.PI * 0.36 + Math.PI * 0.36; limb.rotation.z = -Math.PI * 0.36; limb.position.x = -r * 0.75; g.add(limb);
    const s0 = V(-r * 0.75 + Math.cos(-Math.PI * 0.36) * r, Math.sin(-Math.PI * 0.36) * r, 0), s1 = V(-r * 0.75 + Math.cos(Math.PI * 0.36) * r, Math.sin(Math.PI * 0.36) * r, 0);
    const sg = new THREE.BufferGeometry().setFromPoints([s0, V(s0.x, 0, 0), s1]); const str = new THREE.Line(sg, new THREE.LineBasicMaterial({ color: '#e8e0c8' })); g.add(str); g.userData.str = str; g.userData.s0 = s0; g.userData.s1 = s1;
    return g;
  }
  R.setBowDraw = function (fig, k) { const b = fig.J.bowM; if (!b) return; const u = b.userData, p = u.str.geometry.attributes.position; p.setX(1, u.s0.x - k * fig.H * 0.32); p.needsUpdate = true; };

  function hair(J, L, r, H) {
    const hc = L.hair, hd = L.hairD;
    if (L.style === 'bald') { const fr = S.gfx.mesh(new THREE.SphereGeometry(r * 1.03, 14, 10, Math.PI * 0.15, Math.PI * 0.7, Math.PI * 0.42, Math.PI * 0.3), hc); fr.rotation.y = Math.PI; fr.position.y = r * 0.95; J.head.add(fr); return; }
    // the crown of the head: a cap a little larger than the skull, open over the face
    // the crown: a cap over the top of the skull, tipped back so its front edge sits at the hairline above the brow
    const capM = S.gfx.mesh(new THREE.SphereGeometry(r * 1.08, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), hc);
    capM.position.set(0, r * 0.98, -r * 0.04); capM.rotation.x = -0.42; J.head.add(capM);
    // the back of the head, behind the ears and down to the nape (phi from +X round the back to -X)
    const back = S.gfx.mesh(new THREE.SphereGeometry(r * 1.07, 16, 12, Math.PI, Math.PI, 0, Math.PI * 0.74), hd, { ink: false }); back.position.y = r * 0.96; J.head.add(back);
    // the sides, over the ears
    for (const sd of [-1, 1]) { const s = ball(r * 0.42, hc, { ink: false }); s.scale.set(0.55, 1.1, 0.95); s.position.set(sd * r * 0.88, r * 1.02, -r * 0.12); J.head.add(s); }
    // a fringe of locks across the brow
    for (let i = -2; i <= 2; i++) { if (L.style === 'short' && Math.abs(i) > 1) continue; const l = cap(r * 0.16, r * 0.35, hc, { ink: false }); l.position.set(i * r * 0.28, r * 1.48 - Math.abs(i) * r * 0.06, r * 0.78); l.rotation.set(0.5, 0, i * 0.25 + (L.style === 'swept' ? 0.5 : 0)); J.head.add(l); }
    if (L.style === 'braid') {   // Wren: a plait swinging behind her, tied with a gold ribbon
      J.braid = []; let p = J.head; let y0 = r * 0.7, z0 = -r * 0.92;
      for (let i = 0; i < 7; i++) { const j = joint(p, 0, i ? -r * 0.36 : y0, i ? 0 : z0); const b = ball(r * (0.24 - i * 0.016), i % 2 ? hc : hd); b.scale.set(1, 1.25, 0.9); b.position.y = -r * 0.18; j.add(b); J.braid.push(j); p = j; }
      const rib = S.gfx.mesh(new THREE.TorusGeometry(r * 0.12, r * 0.04, 4, 8), '#ffd27a', { ink: false }); rib.position.y = -r * 0.36; p.add(rib);
    } else if (L.style === 'braids2') { for (const sd of [-1, 1]) { let p = joint(J.head, sd * r * 0.78, r * 0.6, -r * 0.2); for (let i = 0; i < 4; i++) { const b = ball(r * 0.17, i % 2 ? hc : hd); b.position.y = -r * 0.26 * i; p.add(b); } } }
    else if (L.style === 'long') { const m = S.gfx.mesh(new THREE.CylinderGeometry(r * 0.95, r * 1.1, r * 2.4, 12, 1, true, Math.PI * 0.6, Math.PI * 0.8), hc, { side: THREE.DoubleSide }); m.position.set(0, r * 0.1, -r * 0.08); m.rotation.y = Math.PI; J.head.add(m); }
    else if (L.style === 'bun') { const b = ball(r * 0.42, hc); b.position.set(0, r * 1.75, -r * 0.55); J.head.add(b); }
    else if (L.style === 'swept') { for (let i = 0; i < 5; i++) { const l = cap(r * 0.18, r * 0.7, i % 2 ? hc : hd, { ink: false }); l.position.set((i - 2) * r * 0.34, r * 1.35, -r * 0.55); l.rotation.x = -1.0; J.head.add(l); } }
  }

  // ---------------------------------------------------------------- animation
  // Targets are worked out fresh each frame from what the figure is doing, then every joint eases toward its
  // target, so nobody ever snaps between poses.
  const ZERO = [0, 0, 0];
  function animate(fig, dt, a) {
    const J = fig.J, st = fig.st, H = fig.H; st.t += dt;
    const T = {};   // joint -> [x, y, z]
    const set = (n, x, y, z) => { T[n] = [x || 0, y || 0, z || 0]; };
    let bob = 0, lean = 0, roll = 0, lift = 0;
    const sp = a.speed || 0, run = S.clamp((sp - S.T.walk) / (S.T.run - S.T.walk), 0, 1), moving = sp > 0.15;
    if (moving) st.ph += dt * sp / (H * (0.62 + run * 0.28)) * Math.PI;
    const s = Math.sin(st.ph), c = Math.cos(st.ph);
    // ---- the base: at rest, or walking into a run
    if (moving) {
      const A = 0.42 + run * 0.5, sw = Math.min(1, sp / S.T.walk);
      const leg = (sn, cs) => [-sn * A * sw, 0, 0];
      set('hipR', ...leg(s, c)); set('hipL', ...leg(-s, -c));
      set('kneeR', 0.15 + Math.max(0, c) * (0.6 + run * 0.8) * sw); set('kneeL', 0.15 + Math.max(0, -c) * (0.6 + run * 0.8) * sw);
      set('ankR', -0.1 + Math.max(0, -s) * 0.3); set('ankL', -0.1 + Math.max(0, s) * 0.3);
      set('shR', s * (0.45 + run * 0.5), 0, -0.1); set('shL', -s * (0.45 + run * 0.5), 0, 0.1);
      set('elR', -0.35 - run * 0.9); set('elL', -0.35 - run * 0.9);
      set('spine', 0.04 + run * 0.12, s * 0.1 * sw); set('neck', -run * 0.08, -s * 0.06);
      bob = Math.abs(c) * (0.025 + run * 0.04) * H; lean = run * 0.08;
      if (fig.isPlayer && Math.sign(s) !== Math.sign(st.lastS || 0)) S.audio.sfx('step'); st.lastS = s;
    } else {
      const b = Math.sin(st.t * 1.9), sway = Math.sin(st.t * 0.55);
      set('hipR', 0.02, 0, -0.04 + sway * 0.02); set('hipL', -0.03, 0, 0.04 + sway * 0.02); set('kneeR', 0.06); set('kneeL', 0.1 + Math.max(0, sway) * 0.1);
      set('shR', 0.06 + b * 0.02, 0, -0.12); set('shL', 0.04 - b * 0.02, 0, 0.12); set('elR', -0.25); set('elL', -0.2);
      set('spine', b * 0.012, sway * 0.04, sway * 0.02); set('neck', Math.sin(st.t * 0.3) * 0.05, Math.sin(st.t * 0.23) * 0.35 * (a.glance == null ? 1 : a.glance));
      bob = (b * 0.004) * H;
    }
    // ---- what she is doing, laid on top
    const m = a.mode, k = a.k || 0;
    if (m === 'attack') {   // a cut: wind-up, the cut, the follow-through. Odd cuts come from the right, even from the left
      const side = (a.combo || 0) % 2 ? -1 : 1, u = k < 0.3 ? k / 0.3 : 1, v = k < 0.3 ? 0 : S.smooth(S.clamp((k - 0.3) / 0.35, 0, 1));
      const n = side > 0 ? 'R' : 'L', o = side > 0 ? 'L' : 'R';
      set('sh' + n, -1.2 - u * 0.6 + v * 2.1, side * (0.4 - v * 1.4), side * -(0.3 + u * 0.6 - v * 0.9)); set('el' + n, -1.2 + v * 1.0);
      set('sh' + o, 0.4, 0, side * 0.5); set('el' + o, -1.4);
      set('spine', 0.1, side * (0.5 * u - v * 1.1), 0); lean = 0.12; set('hipR', -0.4, 0, 0); set('kneeR', 0.5); set('hipL', 0.3); set('kneeL', 0.25);
      if (a.combo === 2) { set('shR', -2.6 + v * 2.4, 0, -0.2); set('shL', -2.6 + v * 2.4, 0, 0.2); set('elR', -0.3); set('elL', -0.3); set('spine', -0.2 + v * 0.5, 0, 0); }
    } else if (m === 'roll') {
      roll = k * Math.PI * 2; lift = Math.sin(k * Math.PI) * 0.12 * H;
      set('hipR', -1.9); set('hipL', -1.8); set('kneeR', 2.2); set('kneeL', 2.1); set('shR', -1.2); set('shL', -1.2); set('elR', -1.6); set('elL', -1.6); set('spine', 0.6); set('neck', 0.5);
    } else if (m === 'bow') {   // the bow arm straight out; the string hand drawn back to her cheek
      const p = a.aimPitch || 0, d = S.clamp(k, 0, 1);
      set('shL', -1.55 - p, 0, 0.05); set('elL', 0); set('shR', -1.45 - p, 0.1, -0.9 * d - 0.2); set('elR', -2.2 * d - 0.3, 0, 0);
      set('spine', 0, -0.55, 0); set('neck', p * 0.5, 0.5, 0); set('hipR', -0.25); set('hipL', 0.25); set('kneeL', 0.15);
    } else if (m === 'talk') {   // a hand that comes up as they speak, and a nod
      const g = Math.sin(st.t * 3.1) * 0.5 + 0.5;
      set('shR', -0.5 - g * 0.35, 0, -0.25); set('elR', -1.1 - g * 0.3); set('neck', Math.sin(st.t * 4.2) * 0.06, 0, 0);
    } else if (m === 'hurt') { set('spine', -0.35); set('neck', -0.3); set('shR', -0.6, 0, -0.6); set('shL', -0.6, 0, 0.6); lean = -0.15; }
    else if (m === 'kneel') { set('hipR', -1.4); set('kneeR', 1.5); set('hipL', -0.2); set('kneeL', 2.4); set('ankL', 0.9); set('spine', 0.25); set('neck', 0.3); bob = -H * 0.24; }
    else if (m === 'look-up') { set('neck', -0.55); set('spine', -0.1); }
    else if (m === 'arms-out') { set('shR', -0.4, 0, -1.1); set('shL', -0.4, 0, 1.1); set('elR', -0.3); set('elL', -0.3); set('neck', -0.2); }
    else if (m === 'hold-hand') { set('shR', -1.1, 0, -0.1); set('elR', -0.9); set('wrR', 1.2); set('neck', 0.5, 0.15); }   // looking at her own palm
    else if (m === 'cheer') { const g = Math.abs(Math.sin(st.t * 6)); set('shR', -2.8, 0, -0.3); set('elR', -0.3 - g * 0.4); bob = g * 0.04 * H; }

    // ---- ease every joint toward its target
    const ease = 1 - Math.exp(-(m === 'attack' || m === 'roll' ? 30 : 14) * dt);
    for (const n of ['hipR', 'hipL', 'kneeR', 'kneeL', 'ankR', 'ankL', 'shR', 'shL', 'elR', 'elL', 'wrR', 'wrL', 'spine', 'neck']) {
      const j = J[n]; if (!j) continue; const t = T[n] || ZERO, r = j.rotation;
      r.x += (t[0] - r.x) * ease; r.y += (t[1] - r.y) * ease; r.z += (t[2] - r.z) * ease;
    }
    J.body.position.y = S.damp(J.body.position.y, bob + lift, 20, dt);
    J.body.rotation.x = m === 'roll' ? roll : S.damp(J.body.rotation.x, lean, 10, dt);
    // the skirt or tunic follows the legs a little and lifts with speed
    if (J.skirt) { J.skirt.rotation.x = S.damp(J.skirt.rotation.x, -sp * 0.03 - (J.hipR.rotation.x + J.hipL.rotation.x) * 0.25, 8, dt); J.skirt.rotation.z = (J.hipR.rotation.x - J.hipL.rotation.x) * 0.06; }
    if (J.cloak) J.cloak.rotation.x = S.damp(J.cloak.rotation.x, -0.08 - sp * 0.09 - (m === 'roll' ? 0.6 : 0) + Math.sin(st.t * 2.3) * 0.03, 6, dt);
    // the braid: each link lags behind the one above it, swinging back as she moves
    if (J.braid) { const sw = -0.25 - sp * 0.1, wob = Math.sin(st.ph * 0.5 + st.t) * 0.12 * Math.min(1, sp); J.braid.forEach((j, i) => { j.rotation.x = S.damp(j.rotation.x, (i ? 0.12 : sw) + (i ? 0 : -lean), 9 - i, dt); j.rotation.z = S.damp(j.rotation.z, wob * (i + 1) * 0.3, 6, dt); }); }
    // a blink every few seconds; a mouth that moves when they speak
    st.blink -= dt; if (st.blink < -0.12) st.blink = 2 + Math.random() * 3.5;
    const shut = st.blink < 0; for (const e of J.eyes) { e.white.scale.y = shut ? 0.08 : 0.8; e.iris.visible = !shut; }
    J.mouth.scale.y = a.mode === 'talk' && a.speaking ? 1 + Math.abs(Math.sin(st.t * 14)) * 3 : 1;
    // the daggers: in hand when she is fighting, at her hips otherwise
    if (J.daggers) { const out = m === 'attack' || a.armed; J.daggers.forEach((d, i) => { d.visible = out; d.rotation.x = out ? (m === 'attack' ? 1.4 : 0.9) : 0; }); }
    if (J.bowM) {
      const inHand = m === 'bow';
      if (inHand && J.bowM.parent !== J.gripL) { J.gripL.add(J.bowM); J.bowM.position.set(0, 0, 0); J.bowM.rotation.set(Math.PI / 2, 0, -Math.PI / 2); }
      if (!inHand && J.bowM.parent !== J.bowBack) { J.bowBack.add(J.bowM); J.bowM.position.set(0, 0, 0); J.bowM.rotation.set(0, Math.PI / 2, 0.5); }
      R.setBowDraw(fig, inHand ? S.clamp(k, 0, 1) : 0);
    }
  }
})(window.SH);
