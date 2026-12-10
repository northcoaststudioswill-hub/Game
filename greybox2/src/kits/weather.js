/* WEATHER: a sky that moves through the day, and rain, storms, fog and snow.

   Game file (either part on its own):
     "daynight": { "hour": 9, "dayMinutes": 12, "run": true }   the clock starts at 9:00 and a whole day takes 12 minutes
     "weather":  { "now": "clear", "change": true, "kinds": ["clear", "cloudy", "rain", "fog"], "every": [120, 300] }
   Day and night: the sky's colour, the sun's height, colour and strength, the soft light and the fog follow the hour;
   at night glows switch on ({ "type": "glow", "at": [x, y, z], "color": "#ffcf8a", "radius": 10 }, lamps, windows).
   Shops with "hours": [8, 20] close outside them; enemies with "time": "night" (or "day") only come out then.
   Weather: clear, cloudy (dimmer, greyer), rain (falling drops around the camera and its sound), storm (rain, dark,
   lightning and thunder), fog (the far fades out), snow (slow flakes). With "change" it moves between the kinds every
   few minutes, easing from one to the next. A trigger can do { "weather": "storm" } or { "hour": 21 }.
   kit.hour(), kit.setHour(h), kit.isNight(), kit.timeSpeed(k), kit.setWeather(kind), kit.weather(). Events: 'night', 'day', 'weather' (kind). */
GB.module('weather', { needs: ['render', 'camera', 'sound'], uses: ['missions', 'enemies', 'hiding'] }, (gb) => {
  const { scene, sun, hemi, sky, camera } = gb.render, SFX = gb.sound.SFX;
  const DN = gb.config.daynight || null, WC = gb.config.weather || null;
  const W = { hour: DN ? (DN.hour !== undefined ? DN.hour : 9) : 12, run: !!DN && DN.run !== false, perDay: ((DN && DN.dayMinutes) || 12) * 60, speed: 1,
    kind: (WC && WC.now) || 'clear', mix: 1, from: null, next: 0, night: null, flash: 0, thunderT: 0 };
  const C = (h) => new T.Color(h);
  // the sky through the day: hour -> sky colour, sun strength and colour, soft light
  const KEYS = [[0, '#0d1424', 0.08, '#6f86c8', 0.28], [5, '#1b2236', 0.12, '#7d8fc4', 0.32], [6.5, '#d39a7c', 0.7, '#ffb27a', 0.7], [8, '#a9b7c6', 1.4, '#fff1dc', 1.0],
    [12, '#aab4be', 1.7, '#ffffff', 1.1], [17, '#adb2b5', 1.45, '#fff0d8', 1.0], [19, '#c97f62', 0.75, '#ff9a5e', 0.7], [20.5, '#2a2a44', 0.2, '#8c86c8', 0.38], [24, '#0d1424', 0.08, '#6f86c8', 0.28]];
  function atHour(h) {
    let a = KEYS[0], b = KEYS[KEYS.length - 1];
    for (let i = 0; i < KEYS.length - 1; i++) if (h >= KEYS[i][0] && h <= KEYS[i + 1][0]) { a = KEYS[i]; b = KEYS[i + 1]; break; }
    const t = (h - a[0]) / ((b[0] - a[0]) || 1);
    return { sky: C(a[1]).lerp(C(b[1]), t), sun: a[2] + (b[2] - a[2]) * t, sunCol: C(a[3]).lerp(C(b[3]), t), hemi: a[4] + (b[4] - a[4]) * t };
  }
  // what each weather does to the light, the fog and the falling things
  const KIND = {
    clear: { light: 1, grey: 0, fogNear: 40, fogFar: 150, rain: 0, snow: 0 },
    cloudy: { light: 0.65, grey: 0.45, fogNear: 34, fogFar: 120, rain: 0, snow: 0 },
    rain: { light: 0.5, grey: 0.6, fogNear: 22, fogFar: 90, rain: 1, snow: 0 },
    storm: { light: 0.32, grey: 0.75, fogNear: 16, fogFar: 70, rain: 1.6, snow: 0, lightning: true },
    fog: { light: 0.7, grey: 0.7, fogNear: 4, fogFar: 32, rain: 0, snow: 0 },
    snow: { light: 0.8, grey: 0.55, fogNear: 20, fogFar: 85, rain: 0, snow: 1 }
  };
  const blend = () => { const to = KIND[W.kind] || KIND.clear, fr = KIND[W.from] || to, k = W.mix, o = {}; for (const key of Object.keys(to)) o[key] = typeof to[key] === 'number' ? fr[key] + (to[key] - fr[key]) * k : to[key]; return o; };
  // ---- falling things: drops and flakes around the camera
  const N = 1400, rainGeo = new T.BufferGeometry(), rainPos = new Float32Array(N * 6);
  rainGeo.setAttribute('position', new T.BufferAttribute(rainPos, 3));
  const rain = new T.LineSegments(rainGeo, new T.LineBasicMaterial({ color: 0xc8d4e2, transparent: true, opacity: 0.5 }));
  const snowGeo = new T.BufferGeometry(), snowPos = new Float32Array(N * 3);
  snowGeo.setAttribute('position', new T.BufferAttribute(snowPos, 3));
  const snow = new T.Points(snowGeo, new T.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0.9 }));
  for (const o of [rain, snow]) { o.frustumCulled = false; o.visible = false; o.userData.noBatch = o.userData.dynamic = true; scene.add(o); }
  const drops = []; for (let i = 0; i < N; i++) drops.push({ x: (Math.random() - 0.5) * 40, y: Math.random() * 20, z: (Math.random() - 0.5) * 40, s: 0.6 + Math.random() * 0.4 });
  // rain sound: a noise bed
  let rainSound = null;
  function rainBed(level) {
    if (!SFX.ctx || SFX.ctx.state !== 'running' || !SFX.noise) return;
    if (!rainSound) { const src = SFX.ctx.createBufferSource(), f = SFX.ctx.createBiquadFilter(), g = SFX.ctx.createGain(); src.buffer = SFX.noise; src.loop = true; f.type = 'highpass'; f.frequency.value = 1400; g.gain.value = 0; src.connect(f); f.connect(g); g.connect(SFX.master); src.start(); rainSound = g; }
    rainSound.gain.value = SFX.on ? Math.min(0.09, level * 0.06) : 0;
  }
  // ---- glows: lights that come on at night
  const GLOWS = [];
  function glow(s) {
    const [x, y, z] = s.at || [0, 3, 0], col = C(s.color || '#ffcf8a');
    const light = new T.PointLight(col, 0, s.radius || 10, 1.6); light.position.set(x, y, z);
    const bulb = new T.Mesh(new T.SphereGeometry(s.size || 0.18, 10, 8), new T.MeshBasicMaterial({ color: col }));
    bulb.position.copy(light.position); bulb.userData.noBatch = true;
    scene.add(light, bulb);
    const G = { light, bulb, power: s.power || 1.6, spec: s };
    GLOWS.push(G);
    return G;
  }
  gb.thing('glow', { label: 'Night light', place: (s) => glow(s), remove: (G) => { const i = GLOWS.indexOf(G); if (i >= 0) GLOWS.splice(i, 1); gb.render.dispose(G.light); gb.render.dispose(G.bulb); } });
  // the sun moves with the hour: low in the east in the morning, high at noon, low in the west in the evening
  const baseSunAt = gb.render.sunAt;
  if (DN) gb.render.sunAt = (x, y, z) => {
    const a = (W.hour - 6) / 12 * Math.PI, up = Math.max(0.25, Math.sin(a)), side = Math.cos(a);
    if (W.hour < 6 || W.hour > 18) { baseSunAt(x, y, z); sun.position.set(x - 6, y + 14, z + 8); return; }   // the moon, from the other side
    sun.position.set(x + side * 16, y + 4 + up * 14, z - 7); sun.target.position.set(x, y - 1, z);
  };
  const setWeather = (k) => { if (!KIND[k] || k === W.kind) return; W.from = W.kind; W.kind = k; W.mix = 0; gb.emit('weather', k); };
  const nightNow = () => W.hour < 6 || W.hour >= 20;
  // The dark hides people (kits/hiding), unless they stand in the light of a glow; fog and storms hide a little too.
  if (gb.hiding) gb.hiding.addFactor((c) => {
    let k = W.kind === 'fog' ? 0.3 : W.kind === 'storm' ? 0.2 : 0;
    if (nightNow() && !GLOWS.some((q) => q.light.intensity > 0.05 && q.light.position.distanceTo(c.state.pos) < (q.spec.radius || 10) * 0.6)) k = 1 - (1 - k) * 0.55;
    return k;
  });
  gb.phase('ui', (dt) => {
    if (!DN && !WC) return;
    if (W.run && !gb.frozen) W.hour = (W.hour + dt * 24 / W.perDay * W.speed) % 24;
    const n = nightNow();
    if (n !== W.night) { const first = W.night === null; W.night = n; if (!first) gb.emit(n ? 'night' : 'day'); }
    // weather changes by itself
    if (WC && WC.change) {
      if (W.next <= 0) { const ev = WC.every || [120, 300]; W.next = ev[0] + Math.random() * (ev[1] - ev[0]); }
      if ((W.next -= dt) <= 0) { const kinds = (WC.kinds || ['clear', 'cloudy', 'rain', 'fog']).filter((q) => q !== W.kind); setWeather(kinds[Math.floor(Math.random() * kinds.length)]); }
    }
    W.mix = Math.min(1, W.mix + dt / 8);
    const D = DN ? atHour(W.hour) : { sky: C(gb.render.SKY), sun: 1.7, sunCol: C('#ffffff'), hemi: 1.1 }, K = blend();
    const grey = C('#8d949b');
    const skyCol = D.sky.clone().lerp(grey.clone().multiplyScalar(Math.max(0.15, D.sun / 1.7)), K.grey);
    if (W.flash > 0) { W.flash -= dt; skyCol.lerp(C('#e8eeff'), Math.max(0, W.flash) * 2); }
    sky.air.copy(skyCol); sky.fog.color.copy(skyCol); sky.fog.near = K.fogNear; sky.fog.far = K.fogFar;
    sun.intensity = D.sun * K.light * (W.flash > 0 ? 2.5 : 1); sun.color.copy(D.sunCol);
    hemi.intensity = D.hemi * (0.55 + 0.45 * K.light) + (W.flash > 0 ? 1.5 : 0);
    // lightning and thunder
    if (K.lightning && W.mix > 0.5 && (W.thunderT -= dt) <= 0) { W.thunderT = 6 + Math.random() * 12; W.flash = 0.35; setTimeout(() => gb.sound.sfx('thunk', 1.4), 600 + Math.random() * 1500); }
    // glows at night (and in a dark storm)
    const dark = Math.max(0, Math.min(1, (0.9 - D.sun * K.light) / 0.6));
    for (const G of GLOWS) { G.light.intensity = G.power * dark; G.bulb.visible = dark > 0.1; }
    // night and day creatures
    if (gb.enemies) for (const c of gb.enemies.ENEMIES) {
      const t = c.enemy && c.enemy.time; if (!t || c.enemy.dead) continue;
      const out = (t === 'night') === n;
      if (out === !!c.off) { c.off = !out; if (c.rig) c.rig.visible = out; }
    }
    // falling things
    const cp = camera.position, r = K.rain * (W.kind === 'rain' || W.kind === 'storm' ? W.mix : 1 - W.mix), s = K.snow;
    rain.visible = r > 0.05; snow.visible = s > 0.05;
    if (rain.visible) {
      rain.material.opacity = Math.min(0.6, 0.25 + r * 0.25);
      const fall = 18 * dt, count = Math.floor(N * Math.min(1, r));
      for (let i = 0; i < N; i++) {
        const d = drops[i]; d.y -= fall * d.s * 1.4;
        if (d.y < -2) { d.y = 16 + Math.random() * 4; d.x = (Math.random() - 0.5) * 40; d.z = (Math.random() - 0.5) * 40; }
        const x = cp.x + d.x, y = cp.y - 6 + d.y, z = cp.z + d.z, j = i * 6, on = i < count ? 1 : 0;
        rainPos[j] = x; rainPos[j + 1] = y * on - 999 * (1 - on); rainPos[j + 2] = z; rainPos[j + 3] = x + 0.05; rainPos[j + 4] = (y + 0.55) * on - 999 * (1 - on); rainPos[j + 5] = z;
      }
      rainGeo.attributes.position.needsUpdate = true;
    }
    if (snow.visible) {
      for (let i = 0; i < N; i++) {
        const d = drops[i]; d.y -= dt * 1.4 * d.s; d.x += Math.sin(W.hour * 40 + i) * dt * 0.3;
        if (d.y < -2) { d.y = 16; d.x = (Math.random() - 0.5) * 40; d.z = (Math.random() - 0.5) * 40; }
        snowPos[i * 3] = cp.x + d.x; snowPos[i * 3 + 1] = cp.y - 6 + d.y; snowPos[i * 3 + 2] = cp.z + d.z;
      }
      snowGeo.attributes.position.needsUpdate = true;
    }
    rainBed(rain.visible ? r : 0);
  });
  if (gb.missions) { gb.missions.action('weather', (a) => setWeather(a.weather)); gb.missions.action('hour', (a) => { W.hour = ((+a.hour % 24) + 24) % 24; }); }
  return { W, KIND, GLOWS, atHour,
    kit: {
      hour: () => Math.round(W.hour * 100) / 100, setHour: (h) => { W.hour = ((+h % 24) + 24) % 24; return W.hour; }, isNight: () => nightNow(),
      timeSpeed: (k) => { if (k !== undefined) W.speed = Math.max(0, k); return W.speed; },
      setWeather: (k, now) => { setWeather(k); if (now) W.mix = 1; return W.kind; }, weather: () => ({ kind: W.kind, settled: W.mix >= 1, hour: Math.round(W.hour * 10) / 10, night: nightNow() })
    } };
});
