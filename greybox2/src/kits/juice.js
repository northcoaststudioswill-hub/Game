/* JUICE: how hits feel. Hit-stop (the world catches for a few hundredths of a second when a blow lands), a glowing smear
   behind a swung weapon, a combo counter that rewards variety (the same move again counts less; a new one grows the
   multiplier; the chain banks after a quiet moment), and slow motion when the last foe in sight goes down.
   Game file: "juice": { "hitstop": true, "trails": true, "combo": true, "slowmo": true, "trail": "#ffe2a0" } (all on).
   Less motion (kits/access) turns off hit-stop and slow motion.
   Kit: hitStop(secs, scale), slowMo(secs, scale), combo() -> { on, score, mult, names, best, total }, comboAdd(name, pts).
   Events: combo (score, names, mult) when a chain banks. */
GB.module('juice', { needs: ['render', 'character', 'ui'], uses: ['access', 'enemies', 'hero', 'camera'] }, (gb) => {
  const cfg = Object.assign({ hitstop: true, trails: true, combo: true, slowmo: true, trail: '#ffe2a0' }, gb.config.juice || {});
  const TIME = gb.time;
  const calm = () => !!(gb.access && gb.access.A && gb.access.A.lessMotion);
  // ---- time: the strongest slow-down asked for wins; each runs for real seconds
  const SLOW = [];
  function slow(secs, scale) { if (calm()) return; SLOW.push({ t: secs, scale: Math.max(0.01, scale) }); TIME.scale = Math.min(TIME.scale, Math.max(0.01, scale)); }
  gb.phase('ui', () => {
    const raw = TIME.raw || 0;
    for (let i = SLOW.length - 1; i >= 0; i--) { SLOW[i].t -= raw; if (SLOW[i].t <= 0) SLOW.splice(i, 1); }
    TIME.scale = SLOW.length ? Math.min(...SLOW.map((q) => q.scale)) : 1;
  });
  const hitStop = (secs, scale) => slow(secs == null ? 0.06 : secs, scale == null ? 0.04 : scale);
  const slowMo = (secs, scale) => slow(secs == null ? 1.2 : secs, scale == null ? 0.3 : scale);

  // ---- combo: every different move feeds one chain
  const CB = { on: false, base: 0, mult: 0, names: [], counts: {}, clock: 0, best: 0, total: 0 };
  const score = () => Math.round(CB.base * Math.max(1, CB.mult));
  function comboAdd(name, pts) {
    const prior = CB.counts[name] || 0;
    CB.on = true; CB.counts[name] = prior + 1;
    CB.base += Math.round((pts || 10) * Math.max(0.15, 1 - 0.28 * prior));
    CB.mult += Math.max(0, 1 - 0.5 * prior);
    CB.names.push(name); if (CB.names.length > 12) CB.names.shift();
    CB.clock = 2.4; show();
  }
  function bank() {
    const s = score(), names = CB.names.slice(), m = CB.mult;
    CB.total += s; CB.best = Math.max(CB.best, s);
    Object.assign(CB, { on: false, base: 0, mult: 0, names: [], counts: {}, clock: 0 });
    if (names.length >= 3) { gb.emit('combo', s, names, m); gb.ui.toast(names.length + ' hit combo: ' + s); }
    show();
  }
  let el = null;
  function show() {
    if (!cfg.combo) return;
    if (!el) { el = document.createElement('div'); el.className = 'gb-combo'; el.style.cssText = 'position:fixed;right:14px;top:38%;font:800 22px system-ui;color:#fff;text-shadow:0 2px 6px #000a;pointer-events:none;text-align:right;transition:opacity .3s;opacity:0;z-index:5'; document.body.appendChild(el); }
    const n = CB.names.length;
    el.style.opacity = CB.on && n >= 2 ? 1 : 0;
    if (CB.on) el.innerHTML = 'x' + n + ' <span style="font-size:15px;opacity:.85">combo</span><br><span style="font-size:15px">' + score() + (CB.mult > 1.5 ? ' · ×' + CB.mult.toFixed(1) : '') + '</span>';
  }
  gb.phase('react', (dt) => { if (CB.on) { CB.clock -= dt; if (CB.clock <= 0) bank(); } });
  gb.on('died', (c) => { if (gb.hero && c === gb.hero.hero && CB.on) { Object.assign(CB, { on: false, base: 0, mult: 0, names: [], counts: {}, clock: 0 }); show(); } });

  // what move landed this hit
  function moveOf(from) {
    if (!from || !from.state) return typeof from === 'string' ? from : 'hit';
    const a = from.items && from.items.act;
    if (a && a.type === 'swing') return a.kind === 'heavy' ? 'heavy swing' : a.kind === 'bash' ? 'bash' : 'swing ' + ((from.items.combo || 1) % 3 + 1);
    if (a && a.type) return a.type;
    if (!from.state.grounded) return 'air hit';
    return 'kick';
  }
  const isPlayer = (c) => !!(c && c.state && c.player >= 0);
  gb.on('hurt', (c, amount, from) => {
    const mine = isPlayer(from) && c !== from, me = isPlayer(c) && !!(from && from.state);   // hazards and falls do not stop the world
    if (cfg.hitstop && (mine || me)) hitStop(Math.min(0.14, 0.04 + (amount || 5) * 0.004), 0.04);
    if (cfg.combo && mine) comboAdd(moveOf(from), Math.round(amount || 10));
    if (me && CB.on) CB.clock = Math.min(CB.clock, 0.25);   // getting hit ends the chain soon
  });
  gb.on('died', (c, from) => {
    if (!cfg.slowmo || !c || !c.enemy || !gb.enemies) return;
    const left = gb.enemies.ENEMIES.filter((q) => q !== c && !q.off && !(q.enemy && q.enemy.dead) && q.state && gb.hero && q.state.pos.distanceTo(gb.hero.hero.state.pos) < 30);
    if (!left.length) { gb.emit('lastFoe', c); slowMo(1.1, 0.25); if (gb.camera) gb.camera.shake(0.15); }
  });

  // ---- weapon trails: a ribbon between the tip and the middle of whatever is swung
  const TN = 24, TRAILS = new Map();
  const VS = 'attribute float aA; varying float vA; void main(){ vA = aA; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const FS = 'uniform vec3 uCol; varying float vA; void main(){ gl_FragColor = vec4(uCol * vA * 1.1 + vec3(vA * vA * vA) * 0.55, 1.0); }';
  function trailFor(c) {
    let tr = TRAILS.get(c); if (tr) return tr;
    const g = new T.BufferGeometry(), pos = new Float32Array(TN * 6), a = new Float32Array(TN * 2), idx = [];
    for (let i = 0; i < TN - 1; i++) { const p = i * 2; idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); }
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aA', new T.BufferAttribute(a, 1)); g.setIndex(idx);
    const mat = new T.ShaderMaterial({ uniforms: { uCol: { value: new T.Color(cfg.trail).multiplyScalar(1.2) } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: VS, fragmentShader: FS });
    const m = new T.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 4; m.visible = false; gb.render.scene.add(m);
    tr = { m, g, pts: [], k: 0 }; TRAILS.set(c, tr); return tr;
  }
  const vA = new T.Vector3(), vB = new T.Vector3();
  gb.phase('pose', (dt) => {
    if (!cfg.trails) return;
    for (const c of gb.character.ALL) {
      const it = c.items && c.items.hand, a = c.items && c.items.act;
      const swinging = !!(it && a && a.type === 'swing' && it.J && it.def && it.def.tip && it.J[it.def.tip]);
      const tr = swinging || TRAILS.has(c) ? trailFor(c) : null; if (!tr) continue;
      tr.k += ((swinging ? 1 : 0) - tr.k) * Math.min(1, dt * (swinging ? 40 : 9));
      if (swinging) {
        it.J[it.def.tip].getWorldPosition(vA); it.J.grip.getWorldPosition(vB); vB.lerp(vA, 0.45);
        tr.pts.unshift([vA.clone(), vB.clone()]); if (tr.pts.length > TN) tr.pts.length = TN;
      } else if (tr.k < 0.02) { tr.pts.length = 0; tr.m.visible = false; continue; }
      if (!tr.pts.length) continue;
      const P = tr.g.attributes.position.array, A = tr.g.attributes.aA.array;
      for (let i = 0; i < TN; i++) {
        const q = tr.pts[Math.min(i, tr.pts.length - 1)];
        P[i * 6] = q[0].x; P[i * 6 + 1] = q[0].y; P[i * 6 + 2] = q[0].z; P[i * 6 + 3] = q[1].x; P[i * 6 + 4] = q[1].y; P[i * 6 + 5] = q[1].z;
        A[i * 2] = Math.pow(1 - i / (TN - 1), 1.3) * tr.k * 0.75; A[i * 2 + 1] = 0;
      }
      tr.g.attributes.position.needsUpdate = true; tr.g.attributes.aA.needsUpdate = true; tr.m.visible = tr.k > 0.02;
    }
  });
  gb.on('unplace', () => { for (const [c, tr] of TRAILS) if (!gb.character.ALL.includes(c)) { tr.m.removeFromParent(); tr.g.dispose(); TRAILS.delete(c); } });

  return { CB, SLOW, TRAILS, hitStop, slowMo, comboAdd,
    kit: { hitStop, slowMo, comboAdd, combo: () => ({ on: CB.on, score: score(), mult: +CB.mult.toFixed(2), names: CB.names.slice(), best: CB.best, total: CB.total }) } };
});
