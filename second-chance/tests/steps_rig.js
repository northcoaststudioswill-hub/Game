// Rig check: every pose on every character, no bad numbers; then a turnaround of the new skeleton.
module.exports = async (page, shot) => {
  const ev = f => page.evaluate(f);
  await ev(() => { localStorage.setItem('second-chance-save-v2', JSON.stringify({ v: 1, cp: 'alley', flags: { intro: 1, path: 'ember', e_alley: 1 }, path: 'ember', rank: 1, echoes: 0, time: 0 })); SC.ui.closeMenu(); SC.story.load(); });
  await page.waitForTimeout(1200);
  const rep = await ev(() => {
    const P = SC.pose, out = { joints: SC.JOINTS.length, bones: SC.player.model.mesh.skeleton.bones.length, bad: [], poses: 0, kinds: 0 };
    const call = { run: [1, 1], shamble: [1, 1, 1], attack: [0, 0.1], roll: [0.5], hurt: [1], swing: [0.5], lunge: [0.5], slam: [0.5], lob: [0.5], move: [1, 1, 0, 1, 1], hurtDir: [1, 0], fidgetArm: [1, 0.5], fidgetCollar: [1, 0.5], fidgetRain: [1, 0.5], shrug: [0.5] };
    Object.keys(SC.SPECS).forEach(kind => {
      const m = SC.makeHumanoid(kind); out.kinds++;
      Object.keys(P).forEach(nm => {
        if (nm === 'ATTACK' || nm === 'FIDGETS') return;
        const pose = typeof P[nm] === 'function' ? P[nm].apply(null, call[nm] || [1]) : P[nm];
        m.anim.apply(pose, 999, 0.016); m.anim.apply(pose, 12, 0.033); out.poses++;
        SC.JOINTS.forEach(j => { const r = m.bones[j].rotation; if (!isFinite(r.x + r.y + r.z)) out.bad.push(kind + ':' + nm + ':' + j); });
      });
      const sw = m.mesh.geometry.attributes.skinWeight; let worst = 0;
      for (let i = 0; i < sw.count; i++) worst = Math.max(worst, Math.abs(sw.getX(i) + sw.getY(i) + sw.getZ(i) + sw.getW(i) - 1));
      if (worst > 0.001) out.bad.push(kind + ': weights off by ' + worst);
    });
    return out;
  });
  console.log('RIG', JSON.stringify(rep));
  const look = async (name, dx, dy, dz, ty, fov) => { await ev(`(() => { const p = SC.player; SC.cam.cine(new THREE.Vector3(p.pos.x + ${dx}, ${dy}, p.pos.z + ${dz}), new THREE.Vector3(p.pos.x, ${ty}, p.pos.z), ${fov}); })()`); await page.waitForTimeout(700); await shot(name); };
  await look('r01-front', 0.9, 1.25, -2.9, 1.0, 40);
  await look('r02-back', -0.9, 1.3, 2.9, 1.0, 40);
  await look('r03-side', 3.0, 1.2, 0.2, 1.0, 40);
  await look('r04-face', 0.3, 1.7, -0.85, 1.64, 36);
  await look('r05-hands', 0.75, 1.0, -0.9, 0.95, 36);
  await look('r06-boots', 0.9, 0.35, -1.1, 0.2, 36);
};
