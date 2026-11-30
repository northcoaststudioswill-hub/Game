/* POSE MODE (from greybox v22): P (or hold View) freezes the world. Pick any joint of any character, people and
   creatures alike (tap or click it, or step through), and turn it on X, Y and Z. Save keeps it: a person's pose plays
   as emote 9 ("My pose") and goes into the game file's poses; Copy gives the JSON. J shows the hero's joint names.
     Keys: [ ] joint · Tab next character · WASD turn X / Y · Q E turn Z (Shift: fine) · Backspace reset joint · P / Esc done
     Controller: d-pad left / right joint · d-pad up next character · stick turns X / Y · LB RB turn Z · A reset · B done */
GB.module('posemode', { needs: ['character', 'input', 'ui', 'camera', 'render'] }, (gb) => {
  const I = gb.input, PM = { on: false, ci: 0, idx: 0, held: { x: 0, y: 0, z: 0 } };
  const chars = () => gb.character.ALL.filter((c) => !c.off && c.jointList && c.jointList.length);
  const sel = () => { const cs = chars(), c = cs[PM.ci % cs.length]; return c ? { c, j: c.jointList[PM.idx % c.jointList.length] } : null; };
  const selMat = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.55 });
  let selBall = null;
  function highlight(on) {
    if (selBall) { selBall.material = selBall.userData.mat; selBall.scale.setScalar(selBall.userData.r); selBall = null; }
    const s = on && sel(); if (!s) return;
    const b = s.j.children.find((o) => o.isMesh);
    if (!b) return;
    b.userData.mat = b.material; b.userData.r = b.scale.x; b.material = selMat; b.scale.setScalar(b.userData.r * 1.9); selBall = b;
  }
  function select(ci, idx) {
    const cs = chars(); if (!cs.length) return;
    PM.ci = ((ci % cs.length) + cs.length) % cs.length;
    const n = cs[PM.ci].jointList.length;
    PM.idx = ((idx % n) + n) % n;
    highlight(true); render();
  }
  const panel = gb.ui.sheet('poseSheet', 'Pose mode', () => render(), { side: true });
  const deg = (v) => Math.round(v * 180 / Math.PI) + '°';
  function render() {
    const s = sel(); if (!s) return;
    const r = s.j.rotation, who = s.c === gb.character.ALL[0] ? 'Hero' : s.c.name;
    panel.body.innerHTML = '<div class="row"><button type="button" data-a="char">' + who + '</button><button type="button" data-a="prev">‹</button><b style="flex:1;text-align:center;color:var(--accent);font-family:var(--mono)">' + s.j.name + '</b><button type="button" data-a="next">›</button></div>' +
      ['x', 'y', 'z'].map((ax) => '<div class="row"><b style="width:16px">' + ax.toUpperCase() + '</b><button type="button" data-axis="' + ax + '" data-dir="-1">−</button><output style="flex:1;text-align:center">' + deg(r[ax]) + '</output><button type="button" data-axis="' + ax + '" data-dir="1">+</button></div>').join('') +
      '<div class="row"><button type="button" data-a="resetJ">Reset joint</button><button type="button" data-a="resetAll">Reset all</button><button type="button" data-a="mirror">Mirror L→R</button></div>' +
      '<div class="row"><button type="button" data-a="save">Save as my pose</button><button type="button" data-a="copy">Copy JSON</button></div><textarea data-json hidden readonly aria-label="Pose JSON"></textarea>' +
      '<p class="note">Tap a joint to pick it. WASD / stick turn it, Q E / LB RB on Z, [ ] / d-pad step through.</p>';
  }
  function toggle(on) {
    PM.on = on === undefined ? !PM.on : on;
    gb.freeze('pose', PM.on);
    gb.ui.lit('bPose', PM.on);
    if (PM.on) { panel.open(); I.pointerLock.want = false; if (document.exitPointerLock && document.pointerLockElement) document.exitPointerLock(); select(PM.ci, PM.idx); }
    else { panel.close(); highlight(false); I.pointerLock.want = true; }
  }
  gb.on('sheet', (id, open) => { if (id === 'poseSheet' && !open && PM.on) toggle(false); });
  function poseData(c) {
    const data = {};
    for (const j of c.jointList) { const r = j.rotation; if (Math.abs(r.x) + Math.abs(r.y) + Math.abs(r.z) > 1e-4) data[j.name] = [r.x, r.y, r.z].map((v) => +v.toFixed(4)); }
    return data;
  }
  panel.body.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const s = sel(); if (!s) return;
    const a = b.dataset.a;
    if (a === 'prev') select(PM.ci, PM.idx - 1);
    if (a === 'next') select(PM.ci, PM.idx + 1);
    if (a === 'char') select(PM.ci + 1, 0);
    if (a === 'resetJ') { s.j.rotation.set(0, 0, 0); render(); }
    if (a === 'resetAll') { for (const j of s.c.jointList) j.rotation.set(0, 0, 0); render(); }
    if (a === 'mirror') {   // every left joint onto its right twin, mirrored
      const by = {}; for (const j of s.c.jointList) by[j.name] = j;
      for (const j of s.c.jointList) { const tw = /L$/.test(j.name) && by[j.name.slice(0, -1) + 'R']; if (tw) tw.rotation.set(j.rotation.x, -j.rotation.y, -j.rotation.z); }
      gb.ui.toast('Mirrored left to right');
    }
    if (a === 'save') {
      const data = poseData(s.c), key = s.c.creature ? s.c.creature.id : 'human';
      gb.character.SAVED[key] = data;
      try { localStorage.setItem('greybox-pose-' + key, JSON.stringify(data)); } catch (err) { /* this visit only */ }
      (gb.game.poses = gb.game.poses || {})[key] = data;
      gb.ui.toast(key === 'human' ? 'Saved: press 9 to strike it' : 'Saved');
    }
    if (a === 'copy') {
      const json = JSON.stringify({ character: s.c.creature ? s.c.creature.id : 'human', rotations: poseData(s.c) }), ta = panel.body.querySelector('[data-json]');
      ta.hidden = false; ta.value = json; ta.select();
      try { navigator.clipboard.writeText(json).then(() => gb.ui.toast('Pose JSON copied')); } catch (err) { /* selected */ }
    }
  });
  panel.body.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-axis]'); if (b) { e.preventDefault(); PM.held[b.dataset.axis] = +b.dataset.dir; } });
  window.addEventListener('pointerup', () => { PM.held.x = PM.held.y = PM.held.z = 0; });
  // Tap or click a joint to pick it.
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  let down = null;
  gb.on('pointerdown', (e) => { if (PM.on) down = { x: e.clientX, y: e.clientY }; });
  gb.on('pointerup', (e) => {
    if (!PM.on || !down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { down = null; return; }
    down = null;
    ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, gb.render.camera);
    let best = null;
    chars().forEach((c, ci) => c.jointList.forEach((j, idx) => { const m = j.children.find((o) => o.isMesh); const h = m && ray.intersectObject(m, false)[0]; if (h && (!best || h.distance < best.d)) best = { d: h.distance, ci, idx }; }));
    if (best) select(best.ci, best.idx);
  });
  // Controls while posing (player one only).
  I.action('pose', { keys: ['KeyP'], padHold: 8, players: 'one', hint: 'pose mode' });
  gb.on('started', () => { for (const [k, v] of Object.entries(gb.game.poses || {})) gb.character.SAVED[k] = v; });   // poses saved in the game file
  const on = () => PM.on;
  for (const [n, k, pad] of [['posePrev', 'BracketLeft', 14], ['poseNext', 'BracketRight', 15], ['poseChar', 'Tab', 12], ['poseReset', 'Backspace', 0], ['poseDone', 'Escape', 1]]) I.action(n, { keys: [k], pad, players: 'one', when: on });
  I.action('poseZp', { keys: ['KeyE'], pad: 5, held: true, players: 'one', when: on });
  I.action('poseZm', { keys: ['KeyQ'], pad: 4, priority: 2, held: true, players: 'one', when: on });
  I.action('poseFine', { keys: ['ShiftLeft', 'ShiftRight'], held: true, players: 'one', when: on });
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  gb.phase('ui', (dt) => {
    const p = I.one;
    if (p.pressed('pose')) toggle();
    if (!PM.on) return;
    if (p.pressed('posePrev')) select(PM.ci, PM.idx - 1);
    if (p.pressed('poseNext')) select(PM.ci, PM.idx + 1);
    if (p.pressed('poseChar')) select(PM.ci + 1, 0);
    if (p.pressed('poseDone')) { toggle(false); return; }
    const s = sel(); if (!s) return;
    if (p.pressed('poseReset')) s.j.rotation.set(0, 0, 0);
    const rate = (p.held('poseFine') ? 0.35 : 1.4) * dt, r = s.j.rotation;
    const dx = p.my + PM.held.x, dy = p.mx + PM.held.y, dzz = (p.held('poseZp') ? 1 : 0) - (p.held('poseZm') ? 1 : 0) + PM.held.z;
    if (dx || dy || dzz) {
      r.x = wrap(r.x + rate * dx); r.y = wrap(r.y + rate * dy); r.z = wrap(r.z + rate * dzz);
      const outs = panel.body.querySelectorAll('output'); if (outs.length === 3) ['x', 'y', 'z'].forEach((ax, i) => { outs[i].textContent = deg(r[ax]); });
    }
  });
  // The camera orbits the picked joint.
  const jp = new T.Vector3();
  gb.camera.focus('pose', () => { if (!PM.on) return null; const s = sel(); if (!s) return null; s.j.getWorldPosition(jp); return { x: jp.x, y: jp.y, z: jp.z, dist: 1.4 + 1.6 * (s.c.K || 1), follow: 20, followY: 20 }; }, 80);

  // Joint names over the hero (J).
  let labels = null;
  I.action('jointNames', { keys: ['KeyJ'], players: 'one', hint: 'joint names', touch: { label: 'Joint names', menu: true } });
  gb.phase('ui', () => {
    if (I.one.pressed('jointNames')) {
      if (labels) { for (const l of labels) l.label.remove(); labels = null; gb.ui.lit('b-jointNames', false); }
      else { const h = gb.character.ALL[0]; labels = h.jointList.filter((j) => !/^(index|middle|ring|pinky|thumb|toe)/.test(j.name)).map((j) => ({ j, label: gb.ui.label(j.name) })); gb.ui.lit('b-jointNames', true); }
    }
    if (labels) for (const l of labels) l.label.at(l.j.getWorldPosition(jp), gb.render.camera);
  });
  gb.ui.button('bPose', 'Pose mode', () => toggle());
  return { PM, toggle, select, poseData, kit: { poseMode: (v) => toggle(v), posing: () => PM.on } };
});
