/* WINTER: cold-weather touches. Northern lights ripple across the night sky in cold places, and breath shows as a
   little cloud in front of every face when it is cold (snow falling, a snowy or tundra biome, or "cold": true).
   Game file: "winter": { "aurora": "auto" | true | false, "breath": "auto" | true | false, "colors": ["#3dffa8", "#7a5cff"] }.
   The aurora is one sky ribbon drawn with a shader (no textures); breath goes through kits/particles.
   Kit: aurora(on), cold() -> bool. */
GB.module('winter', { needs: ['render', 'character'], uses: ['weather', 'particles', 'hero'] }, (gb) => {
  const cfg = Object.assign({ aurora: 'auto', breath: 'auto', colors: ['#3dffa8', '#7a5cff'] }, gb.config.winter || {});
  function cold() {
    if (gb.config.cold) return true;
    const W = gb.weather && gb.weather.W; if (W && W.kind === 'snow') return true;
    const tr = gb.config.terrain, biome = (gb.config.generate && gb.config.generate.biome) || (tr && tr.biome);
    return biome === 'snowy' || biome === 'tundra';
  }
  // ---- the aurora: a tall curtain bent round the sky, far away, drawn additively
  const U = { uT: { value: 0 }, uA: { value: new T.Color(cfg.colors[0]) }, uB: { value: new T.Color(cfg.colors[1]) }, uK: { value: 0 } };
  const geo = new T.CylinderGeometry(200, 200, 80, 128, 1, true, -1.8, 3.6);
  const mat = new T.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; p.y += sin(uv.x * 9.0) * 6.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: `uniform float uT, uK; uniform vec3 uA, uB; varying vec2 vUv;
      float n(float x){ return sin(x) * 0.5 + sin(x * 2.3 + 1.7) * 0.3 + sin(x * 5.1 + 0.4) * 0.2; }
      void main(){
        float x = vUv.x * 18.0, y = vUv.y;
        float wave = n(x + uT * 0.35) * 0.12 + n(x * 0.5 - uT * 0.2) * 0.1;
        float band = smoothstep(0.0, 0.25, y + wave) * (1.0 - smoothstep(0.35, 1.0, y + wave));
        float rays = 0.55 + 0.45 * sin(x * 7.0 + n(x * 3.0 + uT) * 3.0 + uT * 0.8);
        float edge = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
        vec3 col = mix(uA, uB, smoothstep(0.25, 0.9, y + wave * 0.5));
        float a = band * rays * edge * uK * 0.55;
        gl_FragColor = vec4(col * a, a);
        #include <colorspace_fragment>
      }`
  });
  const mesh = new T.Mesh(geo, mat); mesh.position.y = 75; mesh.rotation.y = Math.PI;   // the northern half of the sky (-z) mesh.frustumCulled = false; mesh.renderOrder = -1; mesh.visible = false;
  mesh.userData.noCut = true; gb.render.scene.add(mesh);
  let forced = null;
  // ---- breath
  const BR = new Map();
  const head = new T.Vector3(), fwd = new T.Vector3();
  gb.phase('ui', (dt, t) => {   // the sky (runs while frozen too, so it keeps moving under menus)
    const night = gb.weather && gb.weather.W ? !!gb.weather.W.night : false;
    const want = forced != null ? forced : cfg.aurora === true ? 1 : cfg.aurora === false ? 0 : (night && cold()) ? 1 : 0;
    U.uK.value += (want - U.uK.value) * Math.min(1, dt * 0.6); U.uT.value = t;
    mesh.visible = U.uK.value > 0.01;
    const cam = gb.render.camera.position; mesh.position.x = cam.x; mesh.position.z = cam.z;
  });
  gb.phase('react', (dt) => {
    const on = cfg.breath === true || (cfg.breath === 'auto' && cold()); if (!on || !gb.particles) return;
    const cam = gb.render.camera.position;
    for (const c of gb.character.ALL) {
      if (c.off || !c.nodes || !c.nodes.head || !c.state || c.creature && !c.creature.cfg) continue;
      if (c.state.pos.distanceTo(cam) > 25) continue;
      let k = BR.get(c); if (k == null) k = Math.random() * 3;
      const run = c.state.vel ? Math.hypot(c.state.vel.x, c.state.vel.z) : 0;
      k -= dt * (1 + Math.min(2, run / 3)); BR.set(c, k);   // faster breaths when running
      if (k > 0) continue; BR.set(c, 2.4 + Math.random() * 0.8);
      c.nodes.head.getWorldPosition(head); fwd.set(Math.sin(c.state.yaw), 0, Math.cos(c.state.yaw));
      const sz = c.K || 1;
      gb.particles.emit('steam', head.x + fwd.x * 0.16 * sz, head.y - 0.04 * sz, head.z + fwd.z * 0.16 * sz, 3, { scale: 0.35 * sz, vx: fwd.x * 0.5, vz: fwd.z * 0.5, alpha: 0.28 });
    }
  });
  gb.on('characterGone', (c) => BR.delete(c));
  return { cold, mesh, kit: { aurora: (on) => { forced = on == null ? null : on ? 1 : 0; return U.uK.value; }, cold: () => cold() } };
});
