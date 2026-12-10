/* TOON: a cel-shaded cartoon look. Every lit material's light is cut into a few flat bands (with a bright rim on the
   lit edge), the screen gets ink lines on the edges (the post kit), and big hits flash an impact frame: a couple of
   frames of inverted two-tone ink (post kit postImpact). Works with the textured and glazed looks and the other kits that
   patch materials (seethru, haze, psx, glaze): the bands go in just before tone mapping, after everyone else.
   Game file: "toon": true | { "bands": 3, "ink": 0.32, "rim": 0.35, "impact": true, "sat": 1.15 }. Off unless a game asks
   (the prompter turns it on for anime, cartoon, cel-shaded, manga, comic book).
   Impact frames come on a hit of `impact.hit` (20) or more, a boss hit, a boss down, the last foe and her own heavy falls.
   Kit: toon(on | values), toonState(), impactFrame(secs). Event: impactFrame. */
GB.module('toon', { needs: ['render'], uses: ['post', 'hero'] }, (gb) => {
  const cfg = gb.config.toon;
  const O = Object.assign({ bands: 3, ink: 0.32, rim: 0.35, impact: true, sat: 1.15, hit: 20 }, typeof cfg === 'object' && cfg ? cfg : {});
  const ST = { on: !!cfg, patched: 0, t: 0, frames: 0, last: -9, clock: 0 };
  const U = { uToon: { value: 0 }, uToonBands: { value: O.bands }, uToonRim: { value: O.rim } };
  const done = new WeakSet();
  // the light this pixel got = its colour over its own albedo; cut into bands; a thin rim where the lit side turns away
  const BAND = `
    if (uToon > 0.0) {
      vec3 tAlb = max(diffuseColor.rgb, vec3(0.02));
      float tL = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114)) / max(dot(tAlb, vec3(0.299, 0.587, 0.114)), 0.02);
      float tq = tL < 0.12 ? 0.3 : (uToonBands > 2.5 ? (tL < 0.45 ? 0.55 : (tL < 0.85 ? 0.82 : 1.05)) : (tL < 0.5 ? 0.55 : 1.0));
      if (tL > 1.6) tq = tL;   // glows and lamps stay bright
      vec3 tC = gl_FragColor.rgb * (tq / max(tL, 0.02));
      vec3 tV = normalize(vViewPosition), tN = normalize(normal);
      float tR = pow(1.0 - abs(dot(tN, -tV)), 3.0);
      tC += tAlb * step(0.55, tR) * uToonRim * step(0.4, tL);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, tC, uToon);
    }
    #include <tonemapping_fragment>`;
  function patchMat(m) {
    if (!m || done.has(m) || m.isShaderMaterial || m.isSpriteMaterial || m.isPointsMaterial || m.isLineBasicMaterial || m.isMeshBasicMaterial) return;
    if (!(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial)) return;
    done.add(m); ST.patched++;
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      Object.assign(sh.uniforms, U);
      if (sh.fragmentShader.includes('#include <tonemapping_fragment>') && sh.fragmentShader.includes('vViewPosition'))
        sh.fragmentShader = 'uniform float uToon, uToonBands, uToonRim;\n' + sh.fragmentShader.replace('#include <tonemapping_fragment>', BAND);
    };
    const pk = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : null;
    m.customProgramCacheKey = () => (pk ? pk() : '') + (prev ? prev.toString().length : '') + '|toon';
    m.needsUpdate = true;
  }
  const walk = (o) => { if (o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) for (const m of [].concat(o.material)) patchMat(m); for (const ch of o.children) walk(ch); };
  // ink on the edges and a little more colour: only when the game has not asked for its own screen look
  let inked = false;
  function ink(on) {
    const P = gb.post; if (!P || !gb.kit.post) return;
    if (on && !gb.config.post) { gb.kit.postNow({ edge: O.ink, sat: O.sat, contrast: 1.05 }); inked = true; }
    else if (!on && inked) { gb.kit.postNow({ edge: 0, sat: 1, contrast: 1 }); inked = false; }
  }
  gb.phase('ui', (dt) => {
    ST.clock += dt;
    U.uToon.value = ST.on ? 1 : 0;
    if (!ST.on) return;
    if ((ST.t -= dt) <= 0) { ST.t = 2; walk(gb.render.scene); }
  });
  gb.on('started', () => { if (ST.on) { walk(gb.render.scene); ink(true); } });
  if (ST.on) setTimeout(() => { if (ST.on && !inked) ink(true); }, 0);
  // impact frames
  function impactFrame(secs) {
    const t = ST.clock;
    if (t - ST.last < 0.5) return false;   // not every hit in a flurry
    ST.last = t; ST.frames++;
    if (gb.kit.postImpact) gb.kit.postImpact(secs || 0.07);
    gb.emit('impactFrame');
    return true;
  }
  const isHero = (c) => gb.hero && c === gb.hero.hero;
  const isBoss = (c) => !!(c && (c.turfBoss || (c.enemy && (c.enemy.boss || (c.enemy.K && c.enemy.K.health >= 80)))));
  gb.on('hurt', (c, amount, from) => {
    if (!ST.on || !O.impact) return;
    if ((amount || 0) >= O.hit || (isBoss(c) && isHero(from)) || (isHero(c) && isBoss(from))) impactFrame();
  });
  gb.on('died', (c) => { if (ST.on && O.impact && isBoss(c)) impactFrame(0.12); });
  gb.on('lastFoe', () => { if (ST.on && O.impact) impactFrame(0.1); });
  gb.on('landed', (c, impact) => { if (ST.on && O.impact && isHero(c) && impact > 14) impactFrame(); });
  return { U, ST, kit: {
    toon: (v) => { if (v && typeof v === 'object') Object.assign(O, v); ST.on = v !== false; U.uToonBands.value = O.bands; U.uToonRim.value = O.rim; ST.t = 0; if (ST.on) walk(gb.render.scene); ink(ST.on); return ST.on; },
    toonState: () => ({ on: ST.on, patched: ST.patched, impacts: ST.frames, bands: O.bands, inked }),
    impactFrame: (secs) => impactFrame(secs)
  } };
});
