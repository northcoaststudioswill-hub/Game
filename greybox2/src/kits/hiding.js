/* HIDING: places to hide from enemies. Tall grass is a thing:

     { "type": "tallgrass", "area": [x0, z0, x1, z1], "height": 1.1, "color": "#79a848" }

   Crouched in tall grass you are hard to see (an enemy has to be within about 2 m); standing still in it helps a
   little, walking through it less. At night (kits/weather) everyone is harder to see, unless they stand near a lit
   glow. Enemies (kits/enemies) and guards read gb.hiding.hidden(c): 0 = in plain sight, 0.9 = nearly invisible; it
   shortens how far they see you and slows their noticing meter. A small "Hidden" eye shows on screen while you are
   well hidden and there are enemies about. The grass sways and parts round anyone walking through it.
   Kit: kit.tallGrass(x0, z0, x1, z1, height), kit.hidden(c) -> 0..1, kit.inGrass(x, z). */
GB.module('hiding', { needs: ['level', 'render', 'character', 'ui'], uses: ['hero'] }, (gb) => {
  const L = gb.level, { scene } = gb.render;
  const PATCHES = [], FACTORS = [];
  const blade = new T.ConeGeometry(0.05, 1, 3, 1, true); blade.translate(0, 0.5, 0);
  const tmpM = new T.Matrix4(), tmpQ = new T.Quaternion(), tmpS = new T.Vector3(), tmpP = new T.Vector3(), tmpE = new T.Euler();
  let seed = 1;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  function makeGrass(s) {
    const [x0, z0, x1, z1] = s.area || [-2, -2, 2, 2], h = s.height || 1.1;
    const area = Math.max(0.5, (x1 - x0) * (z1 - z0)), n = Math.min(4000, Math.round(area * 14));
    const mat = new T.MeshLambertMaterial({ color: new T.Color(s.color || '#79a848'), side: T.DoubleSide, emissive: new T.Color(s.color || '#79a848').multiplyScalar(0.18) });
    const mesh = new T.InstancedMesh(blade, mat, n);
    mesh.userData.noBatch = true; mesh.castShadow = false; mesh.receiveShadow = true;
    seed = Math.abs(Math.round(x0 * 73 + z0 * 131 + x1 * 7)) % 2147483646 + 1;
    const blades = [];
    for (let i = 0; i < n; i++) {
      const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0), y = L.base(x, z);
      const bh = h * (0.6 + rnd() * 0.6), lean = (rnd() - 0.5) * 0.5, yaw = rnd() * Math.PI * 2;
      blades.push({ x, y: y < -50 ? 0 : y, z, h: bh, lean, yaw, bend: 0, bx: 0, bz: 0, ph: rnd() * 6.28 });
    }
    const col = new T.Color();
    for (let i = 0; i < n; i++) { col.set(s.color || '#79a848').offsetHSL((rnd() - 0.5) * 0.04, 0, (rnd() - 0.5) * 0.12); mesh.setColorAt(i, col); }
    const P = { spec: s, x0, z0, x1, z1, h, mesh, blades, mat };
    pose(P, 0);
    scene.add(mesh);
    PATCHES.push(P);
    return P;
  }
  // Each blade: its own lean, a breeze, and bent away from anyone close.
  function pose(P, t) {
    const B = P.blades;
    for (let i = 0; i < B.length; i++) {
      const b = B[i], sway = 0.08 * Math.sin(t * 1.7 + b.ph + b.x * 0.3);
      tmpE.set(b.lean + sway + b.bz, b.yaw, b.bx, 'YXZ'); tmpQ.setFromEuler(tmpE);
      tmpS.set(1, b.h, 1); tmpP.set(b.x, b.y, b.z);
      tmpM.compose(tmpP, tmpQ, tmpS); P.mesh.setMatrixAt(i, tmpM);
    }
    P.mesh.instanceMatrix.needsUpdate = true;
  }
  const inPatch = (P, x, z, pad) => x > P.x0 - (pad || 0) && x < P.x1 + (pad || 0) && z > P.z0 - (pad || 0) && z < P.z1 + (pad || 0);
  const grassAt = (x, z) => PATCHES.find((P) => inPatch(P, x, z)) || null;
  gb.phase('pose', (dt, t) => {
    if (!PATCHES.length) return;
    const near = gb.character.ALL.filter((c) => !c.off && c.state);
    for (const P of PATCHES) {
      const who = near.filter((c) => inPatch(P, c.state.pos.x, c.state.pos.z, 1));
      P.settle = who.length ? 1 : Math.max(0, (P.settle || 0) - dt);
      if (P.settle > 0) for (const b of P.blades) {
        let bx = 0, bz = 0;
        for (const c of who) {
          const dx = b.x - c.state.pos.x, dz = b.z - c.state.pos.z, d = Math.hypot(dx, dz);
          if (d < 0.7 && d > 0.001) { const k = (0.7 - d) / 0.7 * 1.1; bx -= dx / d * k; bz += dz / d * k; }
        }
        b.bx += (bx - b.bx) * Math.min(1, dt * 8); b.bz += (bz - b.bz) * Math.min(1, dt * 8);
      }
      // far off and nobody in it: only the breeze, a few times a second
      if (P.settle > 0 || (P.tick = (P.tick || 0) + dt) > 0.12) { P.tick = 0; pose(P, t); }
    }
  });
  // How well hidden a character is (0..1).
  function hidden(c) {
    if (!c || !c.state) return 0;
    const P = c.state, g = grassAt(P.pos.x, P.pos.z);
    let h = 0;
    if (g) {
      const moving = Math.hypot(P.vel.x, P.vel.z) > 0.6;
      h = P.crouch || P.swim ? 0.85 : moving ? 0.3 : 0.5;
      if (c.creature) h = c.creature.cfg.height < g.h * 0.9 ? 0.85 : 0.3;
    }
    for (const f of FACTORS) h = 1 - (1 - h) * (1 - clamp(f(c) || 0, 0, 1));   // the dark (kits/weather) and the like
    return Math.min(0.9, h);
  }
  // The eye: shown while she is well hidden and there is anyone to hide from.
  const eye = document.createElement('div');
  eye.id = 'gbHidden';
  eye.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 56px);transform:translateX(-50%);padding:4px 10px;border-radius:12px;background:rgba(20,24,29,.65);color:#cfe8b0;font:700 12px system-ui,sans-serif;pointer-events:none;display:none;z-index:5';
  eye.textContent = '◉ Hidden';
  document.body.appendChild(eye);
  gb.phase('ui', () => {
    const h = gb.hero && gb.hero.hero, foes = gb.character.ALL.some((e) => !e.off && ((e.enemy && !e.enemy.dead) || e.crewMember));
    const v = foes && h ? hidden(h) : 0;
    eye.style.display = v >= 0.5 ? '' : 'none';
    eye.style.opacity = v >= 0.8 ? '1' : '0.7';
  });
  gb.thing('tallgrass', { label: 'Tall grass', place: (s) => makeGrass(s),
    remove: (P) => { const i = PATCHES.indexOf(P); if (i >= 0) PATCHES.splice(i, 1); gb.render.dispose(P.mesh); } });
  // terrain came in later: the blades sit on it
  gb.on('terrain', () => { for (const P of PATCHES) { for (const b of P.blades) { const y = L.base(b.x, b.z); b.y = y < -50 ? 0 : y; } pose(P, 0); } });
  return { PATCHES, FACTORS, hidden, grassAt, addFactor: (fn) => FACTORS.push(fn),
    kit: {
      tallGrass: (x0, z0, x1, z1, height) => gb.kit.place({ type: 'tallgrass', area: [x0, z0, x1, z1], height }),
      hidden: (c) => Math.round(hidden(c || (gb.hero && gb.hero.hero)) * 100) / 100,
      inGrass: (x, z) => !!grassAt(x, z)
    } };
});
