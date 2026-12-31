// Studio sheets: one character, many poses, drawn side by side on a plain backdrop. For checking the skeleton by eye.
//   POSES="idle,guard" KIND=hero node tests/shot.js <out> 1500 900 tests/steps_poses.js
module.exports = async (page, shot) => {
  const kind = process.env.KIND || 'hero', yaw = +(process.env.YAW || -0.6), sheet = process.env.SHEET || 'a';
  const SHEETS = {
    a: ['idle', 'guard', 'run@0.2', 'run@1.8', 'move:left', 'move:right', 'move:back', 'move:diag', 'attack0', 'attack1', 'attack2', 'hurtF', 'hurtB', 'hurtL', 'inspect', 'climb'],
    b: ['fidgetArm', 'fidgetCollar', 'fidgetRain', 'shrug', 'kneel', 'roll', 'leap', 'slamDown', 'castThrow', 'uppercut', 'lift', 'hurl', 'down', 'mantle', 'present', 'look'],
    d: ['attack0', 'attack1', 'hook', 'attack2', 'knee', 'riser', 'walk', 'talk', 'study', 'hurtGut', 'downFace', 'kip', 'menace0', 'menace1', 'menace2', 'chargeW'],
    e: ['vault@0.15', 'vault@0.5', 'vault@0.8', 'climbUp@0.1', 'climbUp@0.5', 'climbUp@0.8', 'slide', 'sprint', 'attack7@0.12', 'attack7@0.26', 'run@0.5', 'roll', 'knee', 'riser', 'guard', 'idle'],
    c: ['lurk', 'shamble', 'shamble:left', 'swingW', 'swingS', 'lungeS', 'slamW', 'slamS', 'stunned', 'bound', 'hurtF', 'down', 'hatTip', 'aim', 'carried', 'guard']
  };
  const names = (process.env.POSES ? process.env.POSES.split(',') : SHEETS[sheet]);
  await page.evaluate(({ kind, yaw, names }) => {
    const P = SC.pose, G = SC.gfx, r = G.renderer;
    const get = nm => {
      const m = nm.match(/^run@(.*)$/); if (m) return P.run(+m[1] * Math.PI, 1);
      const a = nm.match(/^(vault|climbUp)@(.*)$/); if (a) return P[a[1]](+a[2]);
      const k = nm.match(/^attack(\d)@(.*)$/); if (k) return P.attack(+k[1], +k[2]);
      if (nm === 'slide') return P.slide(0); if (nm === 'sprint') return P.sprint(1.9, 1.3);
      switch (nm) {
        case 'move:left': return P.move(1.9, 1, 0, 1, 1); case 'move:right': return P.move(1.9, 1, 0, -1, 1); case 'move:back': return P.move(1.9, 1, -1, 0, 1); case 'move:diag': return P.move(1.9, 1, 0.7, 0.7, 0);
        case 'attack0': return P.attack(0, 0.16); case 'attack1': return P.attack(1, 0.18); case 'attack2': return P.attack(2, 0.28);
        case 'hurtF': return P.hurtDir(-1, 0); case 'hurtB': return P.hurtDir(1, 0); case 'hurtL': return P.hurtDir(0, 1);
        case 'fidgetArm': return P.fidgetArm(1, 0.5); case 'fidgetCollar': return P.fidgetCollar(1, 0.5); case 'fidgetRain': return P.fidgetRain(1, 0.5); case 'shrug': return P.shrug(0.45);
        case 'roll': return P.roll(0.5); case 'shamble': return P.shamble(1.9, 1, 1); case 'shamble:left': return P.shamble(1.9, 1, 1, 0, 1);
        case 'swingW': return P.swing(-0.05); case 'swingS': return P.swing(1); case 'lungeS': return P.lunge(1); case 'slamW': return P.slam(-0.05); case 'slamS': return P.slam(1);
        case 'hook': return P.attack(4, 0.17); case 'knee': return P.attack(5, 0.2); case 'riser': return P.attack(6, 0.2); case 'walk': return P.walk(1.9, 0.35);
        case 'kip': return P.kip(0.5); case 'menace0': return P.menace(0, 1, 0.45); case 'menace1': return P.menace(1, 1, 0.45); case 'menace2': return P.menace(2, 1, 0.45); case 'chargeW': return P.charge(-0.05);
        case 'look': return P.idle(1);
      }
      return typeof P[nm] === 'function' ? P[nm](1, 1) : P[nm];
    };
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0x2a3160);
    scene.add(new THREE.AmbientLight(new THREE.Color(0.27, 0.3, 0.5), Math.PI));
    const d = new THREE.DirectionalLight(new THREE.Color(0.8, 0.76, 0.56), Math.PI); d.position.set(2, 3, 3); scene.add(d);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0x1b2145 })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
    const cols = 8, rows = Math.ceil(names.length / cols), cw = 187, ch = 440;
    const out = document.createElement('canvas'); out.width = cols * cw; out.height = rows * ch; const g = out.getContext('2d');
    const cam = new THREE.PerspectiveCamera(30, cw / ch, 0.1, 30);
    const old = new THREE.Vector2(); r.getSize(old); const pr = r.getPixelRatio(); r.setPixelRatio(1); r.setSize(cw, ch, false);
    const m = SC.makeHumanoid(kind); if (kind === 'hero') m.setGlow(0xff5a1f, '#ff5a1f'); scene.add(m.group);
    names.forEach((nm, i) => {
      m.group.rotation.y = yaw; m.inner.position.y = 0;
      if (nm === 'look') m.anim.lookAt(3, 2.2, 1, 1);
      const pose = get(nm); m.anim.apply(pose, 999, 0.016); if (nm === 'look') { for (let k = 0; k < 40; k++) { m.anim.lookAt(Math.sin(yaw + 1.1) * 3, 2.4, Math.cos(yaw + 1.1) * 3, 1); m.anim.apply(pose, 30, 0.033); } }
      const h = m.spec.h; cam.position.set(0, 1.15 * h, 5.3 * h); cam.lookAt(0, 0.95 * h, 0);
      r.render(scene, cam); g.drawImage(r.domElement, (i % cols) * cw, ((i / cols) | 0) * ch);
      g.fillStyle = '#ffe14a'; g.font = 'bold 15px sans-serif'; g.fillText(nm, (i % cols) * cw + 6, ((i / cols) | 0) * ch + 18);
    });
    r.setPixelRatio(pr); r.setSize(old.x, old.y, false);
    out.style.cssText = 'position:fixed;left:0;top:0;z-index:99999'; out.id = 'sheet'; document.body.appendChild(out);
  }, { kind, yaw, names });
  await page.waitForTimeout(200);
  await shot('poses-' + kind + '-' + sheet);
  console.log('sheet', kind, sheet);
};
