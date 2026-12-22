// ===== Pass 15 (round 10): stability. Nothing new to see, just fewer ways to freeze. =====
// 1. Each game system runs in its own safety net: a bug in one skips that system for a frame
//    instead of stopping the whole frame (which looks like a frozen game). Errors are kept in
//    window.__ojErr so the test harness still fails on them.
// 2. NaN guard: if a car, the player or the camera ever ends up at "not a number", put them back
//    at the last good spot instead of rendering a blank screen forever.
// 3. Shader fallback: if a phone's GPU can't compile the softer toon look from pass 14, switch
//    that look off and recompile with the plain toon shader so the world never goes invisible.
// 4. Load guard: if the game stays slow even at the lowest resolution step, drop one graphics
//    tier for this session (outlines and draw distance), so a heavy scene doesn't turn into a slideshow.
const ERR15 = { seen: {}, n: 0 };
window.__ojErr = window.__ojErr || [];
function err15(name, e) {
  ERR15.n++;
  if (!ERR15.seen[name]) { ERR15.seen[name] = 1; try { console.error('[odd jobs] ' + name + ' failed:', e); } catch (_) { } }
  if (window.__ojErr.length < 50) window.__ojErr.push(name + ': ' + (e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)));
}
const guard15 = (name, fn) => function () { try { return fn.apply(this, arguments); } catch (e) { err15(name, e); } };
updateProps = guard15('updateProps', updateProps);
updatePeds = guard15('updatePeds', updatePeds);
updateTraffic = guard15('updateTraffic', updateTraffic);
updateCoins = guard15('updateCoins', updateCoins);
updateCollectibles = guard15('updateCollectibles', updateCollectibles);
updateMission = guard15('updateMission', updateMission);
updateHR = guard15('updateHR', updateHR);
updateInteract = guard15('updateInteract', updateInteract);
ambientCast = guard15('ambientCast', ambientCast);
updateCarDamage = guard15('updateCarDamage', updateCarDamage);
updateCarAnim = guard15('updateCarAnim', updateCarAnim);
updateHUD = guard15('updateHUD', updateHUD);
applyTime = guard15('applyTime', applyTime);
musicTick = guard15('musicTick', musicTick);

// --- 2. NaN guard ---
const fin15 = v => typeof v === 'number' && isFinite(v);
const GOOD15 = { car: null, px: 0, pz: 0, cam: new THREE.Vector3(0, 30, 40) };
function carOk15(c) { return c && fin15(c.x) && fin15(c.z) && fin15(c.vx) && fin15(c.vz) && fin15(c.yaw); }
{
  const _drive = driveCar;
  driveCar = function (c, dt, ctl, mods) {
    let imp = 0;
    try { imp = _drive.call(this, c, dt, ctl, mods); } catch (e) { err15('driveCar', e); }
    if (c && c === car) {
      if (carOk15(c)) GOOD15.car = { x: c.x, z: c.z, yaw: c.yaw };
      else {
        const g = GOOD15.car || { x: P.x || 0, z: P.z || 0, yaw: 0 };
        c.x = g.x; c.z = g.z; c.yaw = g.yaw; c.vx = 0; c.vz = 0; c.steer = 0;
        if (!fin15(c.bounce)) c.bounce = 0; if (!fin15(c.bv)) c.bv = 0;
        err15('driveCar NaN (reset)', new Error('car state was not a number'));
      }
    }
    return fin15(imp) ? imp : 0;
  };
  const _foot = updateFoot;
  updateFoot = function (dt, t) {
    try { _foot.call(this, dt, t); } catch (e) { err15('updateFoot', e); }
    if (fin15(P.x) && fin15(P.z)) { GOOD15.px = P.x; GOOD15.pz = P.z; }
    else { P.x = GOOD15.px; P.z = GOOD15.pz; if ('vx' in P) P.vx = 0; if ('vz' in P) P.vz = 0; if ('vy' in P) P.vy = 0; err15('updateFoot NaN (reset)', new Error('player position was not a number')); }
  };
  const _cam = updateCamera;
  updateCamera = function (dt) {
    try { _cam.call(this, dt); } catch (e) { err15('updateCamera', e); }
    const p = camera.position;
    if (fin15(p.x) && fin15(p.y) && fin15(p.z) && fin15(camera.quaternion.x)) GOOD15.cam.copy(p);
    else { p.copy(GOOD15.cam); camera.quaternion.set(0, 0, 0, 1); camera.lookAt(P.x || 0, 1, P.z || 0); err15('updateCamera NaN (reset)', new Error('camera was not a number')); }
  };
}

// every frame, before drawing: any car (yours or traffic) at NaN goes back to its last good spot
function fixCar15(c) {
  if (carOk15(c)) { const g = c._g15 || (c._g15 = {}); g.x = c.x; g.z = c.z; g.yaw = c.yaw; return; }
  const g = c._g15 || { x: fin15(P.x) ? P.x : 0, z: fin15(P.z) ? P.z : 0, yaw: 0 };
  c.x = g.x; c.z = g.z; c.yaw = g.yaw; c.vx = 0; c.vz = 0; c.steer = 0;
  if (!fin15(c.bounce)) c.bounce = 0; if (!fin15(c.bv)) c.bv = 0;
  if (c.mesh) { c.mesh.position.set(c.x, c.mesh.position.y || 0, c.z); if (!fin15(c.mesh.position.y)) c.mesh.position.y = 0; c.mesh.rotation.y = c.yaw; }
  err15('car NaN (reset)', new Error('a car position was not a number'));
}
function sane15() {
  if (typeof car !== 'undefined' && car) fixCar15(car);
  if (typeof TRAFFIC !== 'undefined') for (const t of TRAFFIC) if (t && 'vx' in t) fixCar15(t);
}

// --- 3. Shader fallback for pass 14's toon patch ---
const SH15 = { checks: 0, off: false, frames: 0 };
function toonOff15() {
  if (SH15.off) return; SH15.off = true;
  try {
    THREE.MeshToonMaterial.prototype.onBeforeCompile = function () { };
    THREE.MeshToonMaterial.prototype.customProgramCacheKey = function () { return 'toon14off'; };
    scene.traverse(o => { const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; ms.forEach(m => { if (m.isMeshToonMaterial) m.needsUpdate = true; }); });
  } catch (e) { err15('toonOff15', e); }
}
function shaderCheck15() {
  const progs = renderer.info && renderer.info.programs; if (!progs || !progs.length) return;
  for (const p of progs) {
    const d = p.diagnostics;
    if (d && d.runnable === false && /lambert/i.test(p.name || '') && typeof winOff16 === 'function' && !P16.winOff) { try { console.warn('[odd jobs] glass window shading did not compile; using plain windows'); } catch (_) { } winOff16(); }
    if (d && d.runnable === false && /toon/i.test(p.name || '') && !SH15.off) { try { console.warn('[odd jobs] soft toon shading did not compile on this device; using the plain look'); } catch (_) { } toonOff15(); return; }
  }
}
{
  const _render = renderer.render.bind(renderer);
  renderer.render = function (s, c) {
    try { sane15(); } catch (e) { }
    _render(s, c);
    SH15.frames++;
    // check the first few seconds of play and then now and then (new materials compile when new areas load)
    if (!SH15.off && (SH15.frames < 240 ? SH15.frames % 30 === 0 : SH15.frames % 600 === 0)) { try { shaderCheck15(); } catch (e) { } }
  };
}

// --- 4. Load guard: one tier down for this session if resolution scaling alone can't keep up ---
const LOAD15 = { last: 0, acc: 0, n: 0, slow: 0, dropped: 0 };
function loadTick15(now) {
  requestAnimationFrame(loadTick15);
  if (!LOAD15.last) { LOAD15.last = now; return; }
  const dt = now - LOAD15.last; LOAD15.last = now;
  if (document.hidden || dt > 250 || typeof mode === 'undefined' || mode !== 'play') return;
  LOAD15.acc += dt; LOAD15.n++;
  if (LOAD15.acc < 3000) return;
  const avg = LOAD15.acc / LOAD15.n; LOAD15.acc = 0; LOAD15.n = 0;
  if (avg > 45 && typeof PERF !== 'undefined' && PERF.scale <= 0.61 && settings.quality > 0 && LOAD15.dropped < 2) {
    if (++LOAD15.slow >= 2) { LOAD15.slow = 0; LOAD15.dropped++; settings.quality--; applyQuality(); }
  } else LOAD15.slow = 0;
}
requestAnimationFrame(loadTick15);
window.__oj15 = { ERR15, GOOD15, SH15, LOAD15, toonOff15, shaderCheck15, angWrap, AU, get mode() { return mode; } };
// a line from a speaker id that isn't in the cast shows the id as the name instead of throwing mid-conversation
{
  const _lo = lineOf;
  lineOf = function (who) { const c = _lo(who); if (c && c.name !== undefined) return c; return { name: typeof who === 'string' ? who.toUpperCase() : '', col: '#ffd040' }; };
}
