'use strict';
// Starhaven (3D): the loop. Build the world, put Wren at her door at dusk, wait for BEGIN, then every frame:
// read input, move everyone, let the story look round, move the camera, draw.
(function (S) {
  let last = 0, t = 0, started = false;
  S.test = S.test || {};
  function boot() {
    S.gfx.init(); S.input.init(); S.world.build(); S.cam.init(); S.fx.init();
    S.story.setup();
    const p = S.actors.makePlayer(-8.3, 9.3, -Math.PI / 2); S.cam.snapBehind(); S.cam.yaw = 1.57;
    S.gfx.setHour('dusk'); S.ui.wings(); S.ui.goal('');
    S.cam.orbit(new THREE.Vector3(-4, 2, 4), 26, 11, 0.06, 2.2, 44);   // the title sits over the village, turning slowly
    document.getElementById('start').onclick = start; titleMenu();
    // the menu's Restart this chapter / Chapters / Start over come back through a reload
    let auto = null, openCh = null; try { auto = sessionStorage.getItem('starhaven3d.autostart'); openCh = sessionStorage.getItem('starhaven3d.openChapters'); sessionStorage.removeItem('starhaven3d.autostart'); sessionStorage.removeItem('starhaven3d.openChapters'); } catch (e) {}
    if (openCh) document.getElementById('chapters').hidden = false;
    if (auto) setTimeout(() => auto === 'begin' ? start() : startAt(auto), 300);
    if (new URLSearchParams(location.search).has('fps')) document.getElementById('fps').hidden = false;
    requestAnimationFrame(loop);
  }
  async function start() {
    if (started) return; started = true; S.audio.unlock(); S.ui.title(false);
    document.getElementById('fade').classList.add('on'); await new Promise(r => setTimeout(r, 300));
    S.story.begin();
  }
  S.start = start;
  // start partway through: a chapter from the list, or where you left off
  async function startAt(jump) {
    if (started) return; started = true; S.audio.unlock(); S.ui.title(false);
    document.getElementById('fade').classList.add('on'); await new Promise(r => setTimeout(r, 300));
    S.story.ready = true; S.story[jump]();
  }
  S.startAt = startAt;
  // ---- saving: the furthest part reached, and every part reached, kept in this browser
  const CHAPTERS = [['begin', 'PROLOGUE', 'Hollowmere at dusk'], ['jumpDawn', 'THE DAWNHOLD', 'Above the Horizon'], ['jumpUmbra', 'THE UMBRA', 'The cell, the debt, the Weighing'],
    ['jumpClimb', 'THE CLIMB', 'The broken stair, and the dark'], ['jumpCh1', 'CHAPTER 1 · ASHES', 'Starhaven, the lamps, the roof'], ['jumpAsh', 'INTERLUDE · THE ASH YARD', 'Paint, and the ash that walks']];
  S.save = {
    get() { try { return JSON.parse(localStorage.getItem('starhaven3d.save') || '{}'); } catch (e) { return {}; } },
    reach(id) { try { const s = S.save.get(); s.reached = s.reached || {}; s.reached[id] = 1; s.last = id; localStorage.setItem('starhaven3d.save', JSON.stringify(s)); } catch (e) {} },
  };
  function titleMenu() {
    const s = S.save.get(), cont = document.getElementById('continue'), list = document.getElementById('chapters');
    if (s.last && s.last !== 'begin') { cont.hidden = false; cont.onclick = () => startAt(s.last); }
    list.innerHTML = ''; for (const [id, name, sub] of CHAPTERS) { const b = document.createElement('button'); b.innerHTML = name + '<small>' + sub + '</small>'; if (s.reached && s.reached[id]) b.classList.add('reached'); b.onclick = () => id === 'begin' ? start() : startAt(id); list.appendChild(b); }
    document.getElementById('chapters-btn').onclick = () => { list.hidden = !list.hidden; };
  }
  let fpsN = 0, fpsT = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    let dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now;
    if (!S.test.frozen && !S.paused) step(dt);
    S.gfx.render(); S.gfx.watch(dt);
    fpsN++; fpsT += dt; if (fpsT > 0.5) { const el = document.getElementById('fps'); if (!el.hidden) el.textContent = Math.round(fpsN / fpsT) + ' fps'; fpsN = 0; fpsT = 0; }
  }
  function step(dt) {
    t += dt; S.now = t;
    S.input.frame(dt);
    S.fx.tick(dt); let gdt = dt * S.fx.scale; if (S.actors.hitstop > 0) { S.actors.hitstop -= dt; gdt = dt * 0.15; }
    if (started) {
      S.actors.updatePlayer(gdt); S.actors.updateNpcs(gdt); S.actors.updateWolves(gdt); S.actors.updateArrows(gdt); S.actors.updateStar(gdt); S.ash.tick(gdt);
      S.story.tick(dt);
    } else { S.actors.updateNpcs(dt); S.actors.updatePlayer(0.0001); }
    S.world.tick(dt, t);
    S.cam.update(dt); if (started && S.hud) S.hud.tick();
    S.gfx.skyMat.uniforms.t.value = t;
  }
  S.test.step = (n, d) => { for (let i = 0; i < (n || 1); i++) step(d || 1 / 60); };
  S.test.render = () => S.gfx.render();
  S.test.state = () => { const p = S.actors.player; return { x: p.pos.x, z: p.pos.z, hp: p.hp, step: S.story.step, busy: S.story.busy, state: p.state, wolves: S.actors.wolves.map(w => w.state), star: S.actors.star && S.actors.star.fallen }; };
  window.addEventListener('load', boot);
})(window.SH);
