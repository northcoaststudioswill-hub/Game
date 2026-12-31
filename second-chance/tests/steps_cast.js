// Studio line-up: every character in the game on the one skeleton, front and back.
module.exports = async (page, shot) => {
  await page.evaluate(() => {
    const P = SC.pose, G = SC.gfx, r = G.renderer, kinds = ['hero', 'nell', 'otis', 'mags', 'josie', 'ruth', 'clerk', 'mercy', 'boss', 'hollow', 'knifer', 'runner', 'caller', 'bruiser'];
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0x2a3160);
    scene.add(new THREE.AmbientLight(new THREE.Color(0.27, 0.3, 0.5), Math.PI));
    const d = new THREE.DirectionalLight(new THREE.Color(0.8, 0.76, 0.56), Math.PI); d.position.set(2, 3, 3); scene.add(d);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0x1b2145 })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
    const cols = 7, cw = 214, ch = 430, out = document.createElement('canvas'); out.width = cols * cw; out.height = 4 * ch; const g = out.getContext('2d');
    const cam = new THREE.PerspectiveCamera(30, cw / ch, 0.1, 30); cam.position.set(0, 1.2, 5.6); cam.lookAt(0, 1.0, 0);
    const old = new THREE.Vector2(); r.getSize(old); const pr = r.getPixelRatio(); r.setPixelRatio(1); r.setSize(cw, ch, false);
    kinds.forEach((kind, i) => {
      const m = SC.makeHumanoid(kind); if (kind === 'hero') m.setGlow(0xff5a1f, '#ff5a1f'); scene.add(m.group);
      const pose = kind === 'clerk' ? P.clerk(0) : kind === 'mercy' ? P.mercy(0) : kind === 'boss' ? P.guard(0) : ['hollow', 'knifer', 'runner', 'caller', 'bruiser'].indexOf(kind) >= 0 ? P.lurk(1) : P.idle(1);
      [[-0.45, 0], [Math.PI + 0.45, 2]].forEach(v => {
        m.group.rotation.y = v[0]; m.anim.apply(pose, 999, 0.016); r.render(scene, cam);
        const x = (i % cols) * cw, y = (((i / cols) | 0) + v[1]) * ch; g.drawImage(r.domElement, x, y);
        g.fillStyle = '#ffe14a'; g.font = 'bold 15px sans-serif'; g.fillText(kind, x + 6, y + 18);
      });
      scene.remove(m.group);
    });
    r.setPixelRatio(pr); r.setSize(old.x, old.y, false);
    out.style.cssText = 'position:fixed;left:0;top:0;z-index:99999'; out.id = 'sheet'; document.body.appendChild(out);
  });
  await page.waitForTimeout(200);
  await shot('cast');
  console.log('cast sheet');
};
