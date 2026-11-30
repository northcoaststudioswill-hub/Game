/* REPLAY: record a run and play it back as a ghost (the "Replay and playtest" card).
     Record (the menu, or F6) starts and stops recording player one: where the body is and how every joint is turned,
       30 times a second (up to 3 minutes). A recording stops by itself if her body changes (a transformation).
     Ghost (F7) plays the last recording as a see-through copy running beside you: race yourself, or compare two
       ways up a wall. It loops until you press Ghost again.
     Watch (F8) is for playtesting: the world holds still and the camera follows the recording from the start, so you
       can see what a player did; the stick scrubs back and forth; Watch again (or Escape) stops.
   Recordings are kept on this device by name (kit.saveRecording / kit.loadRecording); a game can ship one in its game
   file's "ghosts" (kit.recordingData() gives it as data) and play it with kit.ghost(name). */
GB.module('replay', { needs: ['render', 'ui', 'input', 'camera', 'character', 'hero'] }, (gb) => {
  const { scene } = gb.render, game = gb.game;
  const HZ = 30, MAX = HZ * 180;
  const RP = { rec: null, last: null, ghost: null, watch: null };
  const player = () => gb.character.ALL.find((c) => c.player === 0 && !c.off);
  const bodyKey = (c) => (c.creature ? c.creature.id : 'human') + ':' + c.jointList.length;
  // ---- recording: per frame the rig's place and turn, then each joint's quaternion (and the pelvis height)
  function start() {
    const c = player(); if (!c || c.morph) return false;
    RP.rec = { c, key: bodyKey(c), body: JSON.parse(JSON.stringify(c.bodyCfg || {})), colors: c.bodyCfg && c.bodyCfg.colors, names: c.jointList.map((j) => j.name), frames: [], t: 0, acc: 0 };
    gb.ui.toast('Recording'); gb.ui.lit('b-record', true);
    return true;
  }
  function stop(why) {
    const r = RP.rec; if (!r) return null;
    RP.rec = null; gb.ui.lit('b-record', false);
    if (r.frames.length < 3) { gb.ui.toast('Too short to keep'); return null; }
    RP.last = { key: r.key, body: r.body, names: r.names, hz: HZ, frames: r.frames };
    gb.ui.toast('Recorded ' + (r.frames.length / HZ).toFixed(1) + ' s' + (why ? ' (' + why + ')' : ''));
    gb.emit('recorded', RP.last);
    return RP.last;
  }
  function capture(c) {
    const rig = c.rig, f = [rig.position.x, rig.position.y, rig.position.z, rig.quaternion.x, rig.quaternion.y, rig.quaternion.z, rig.quaternion.w];
    const pel = c.nodes.pelvis || c.nodes.spine1; f.push(pel ? pel.position.y : 0);
    for (const j of c.jointList) f.push(j.quaternion.x, j.quaternion.y, j.quaternion.z, j.quaternion.w);
    return f.map((v) => Math.round(v * 1e4) / 1e4);
  }
  gb.phase('ui', (dt) => {
    const r = RP.rec; if (!r) return;
    if (r.c.off || bodyKey(r.c) !== r.key || r.c.morph) { stop('her body changed'); return; }
    r.acc += dt;
    while (r.acc >= 1 / HZ) { r.acc -= 1 / HZ; r.frames.push(capture(r.c)); }
    if (r.frames.length >= MAX) stop('3 minutes');
  });
  // ---- a ghost: a see-through skeleton built from the recording's body, posed frame by frame
  function makeGhostRig(rec) {
    const c = gb.character.make({ name: 'ghost', body: rec.body, colors: rec.body.colors, at: [0, -50, 0], brain: null });
    c.ghost = true; c.off = true;   // not in the world: nothing collides with it, nothing moves it
    c.rig.visible = true;
    c.rig.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.35; o.material.depthWrite = false; } o.userData.noBatch = true; o.castShadow = false; });
    return c;
  }
  function applyFrame(c, rec, fi) {
    const fr = rec.frames[clamp(Math.floor(fi), 0, rec.frames.length - 1)], fr2 = rec.frames[clamp(Math.floor(fi) + 1, 0, rec.frames.length - 1)], k = fi - Math.floor(fi);
    const v = (i) => fr[i] + (fr2[i] - fr[i]) * k;
    c.rig.position.set(v(0), v(1), v(2)); c.rig.quaternion.set(v(3), v(4), v(5), v(6)).normalize();
    const pel = c.nodes.pelvis || c.nodes.spine1; if (pel) pel.position.y = v(7);
    c.jointList.forEach((j, n) => { const b = 8 + n * 4; j.quaternion.set(v(b), v(b + 1), v(b + 2), v(b + 3)).normalize(); });
    return [v(0), v(1), v(2)];
  }
  function ghost(rec) {
    if (RP.ghost) { gb.character.remove(RP.ghost.c); RP.ghost = null; gb.ui.toast('Ghost gone'); return false; }
    rec = typeof rec === 'string' ? load(rec) || (game.ghosts || {})[rec] : rec || RP.last;
    if (!rec) { gb.ui.toast('Record a run first (Record)'); return false; }
    RP.ghost = { c: makeGhostRig(rec), rec, t: 0 };
    gb.ui.toast('Ghost: ' + (rec.frames.length / HZ).toFixed(1) + ' s run');
    return true;
  }
  // Watch: the world holds still; the camera follows the recording; the stick scrubs.
  function watch(on) {
    on = on === undefined ? !RP.watch : !!on;
    if (!on) { if (RP.watch) { gb.character.remove(RP.watch.c); RP.watch = null; gb.freeze('watch', false); } return false; }
    const rec = RP.last; if (!rec) { gb.ui.toast('Record a run first (Record)'); return false; }
    RP.watch = { c: makeGhostRig(rec), rec, t: 0, speed: 1 };
    RP.watch.c.rig.traverse((o) => { if (o.material) o.material.opacity = 0.9; });
    gb.freeze('watch', true); gb.ui.toast('Watching the recording: the stick scrubs, Watch again stops');
    return true;
  }
  const wpos = new T.Vector3();
  gb.phase('pose', (dt) => {   // after everyone else is posed
    if (RP.ghost) { const g = RP.ghost; g.t = (g.t + dt * HZ) % g.rec.frames.length; applyFrame(g.c, g.rec, g.t); }
  });
  gb.phase('camera', (dt) => {   // watching runs while the world is frozen (camera runs then)
    const w = RP.watch; if (!w) return;
    const p = gb.input.one, scrub = p.mx;
    w.t = clamp(w.t + dt * HZ * (Math.abs(scrub) > 0.2 ? scrub * 4 : w.speed), 0, w.rec.frames.length - 1);
    const at = applyFrame(w.c, w.rec, w.t); wpos.set(at[0], at[1], at[2]);
    gb.ui.status('Watching: ' + (w.t / HZ).toFixed(1) + ' / ' + (w.rec.frames.length / HZ).toFixed(1) + ' s');
  });
  gb.camera.focus('watch', () => (RP.watch ? { x: wpos.x, y: wpos.y + 1.2, z: wpos.z } : null), 70);
  // ---- keeping recordings
  const KEY = (name) => 'greybox-rec:' + (game.title || 'game') + ':' + name;
  function save(name) { if (!RP.last) return false; try { localStorage.setItem(KEY(name || 'last'), JSON.stringify(RP.last)); return true; } catch (err) { gb.ui.toast('Too big to keep on this device'); return false; } }
  function load(name) { try { const r = JSON.parse(localStorage.getItem(KEY(name || 'last')) || 'null'); if (r) RP.last = r; return r; } catch (err) { return null; } }
  // ---- controls
  const I = gb.input;
  I.action('record', { keys: ['F6'], hint: 'record a run', players: 'one', touch: { label: 'Record', menu: true } });
  I.action('ghost', { keys: ['F7'], hint: 'race your ghost', players: 'one', touch: { label: 'Ghost', menu: true } });
  I.action('watch', { keys: ['F8'], hint: 'watch the recording', players: 'one', touch: { label: 'Watch', menu: true } });
  I.action('watchStop', { keys: ['Escape'], pad: 1, players: 'one', when: () => !!RP.watch });
  gb.phase('input', () => {
    const p = I.one;
    if (p.pressed('record')) { if (RP.rec) { stop(); save('last'); } else start(); }
    if (p.pressed('ghost')) ghost();
    if (p.pressed('watch') || (RP.watch && p.pressed('watchStop'))) watch();
  });
  return { RP,
    kit: {
      record: (on) => (on === false ? stop() : start()), recording: () => !!RP.rec, recorded: () => (RP.last ? { seconds: RP.last.frames.length / HZ, frames: RP.last.frames.length } : null),
      ghost: (rec) => ghost(rec), ghostOn: () => !!RP.ghost, ghostAt: () => (RP.ghost ? RP.ghost.c.rig.position.clone() : null),
      watch: (on) => watch(on), watching: () => (RP.watch ? RP.watch.t / HZ : null),
      saveRecording: (name) => save(name), loadRecording: (name) => !!load(name), recordingData: () => (RP.last ? JSON.parse(JSON.stringify(RP.last)) : null)
    } };
});
