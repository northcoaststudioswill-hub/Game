/* HUD: what a game shows on screen, styled once and reused. Each part appears only when the game uses it:
     health bars        each player's, under the corner panel (with kits/health on); a small bar over anyone hurt lately
     damage numbers     float up from whoever was hurt ("-8"), and heals in green
     minimap            a radar of the level round player one, turning with the camera: walls, players, others, the
                        objective ("hud": { "minimap": true } in the game file, or kit.hudMinimap(true))
     objective arrow    points at a place on the screen edge when it is off screen, with the distance (kit.hudObjective)
     counters           a labelled number in the corner panel: coins, keys, score (kit.hudCounter('coins', 'Coins', 12))
   "hud": { "health": true, "minimap": false, "damageNumbers": true, "enemyBars": true, "accent": "#ffb020" } turns parts
   off or on and sets the accent colour. Missions' waypoints are drawn by kits/missions; the minimap shows them too. */
GB.module('hud', { needs: ['ui', 'render', 'character', 'level', 'camera', 'hero'], uses: ['health', 'missions'] }, (gb) => {
  const { camera } = gb.render, L = gb.level;
  const CFG = Object.assign({ health: true, minimap: false, damageNumbers: true, enemyBars: true, accent: '#ffb020' }, gb.config.hud || {});
  const css = document.createElement('style');
  css.textContent = `
  #hud { position: fixed; left: max(12px, env(safe-area-inset-left, 0px)); top: calc(10px + env(safe-area-inset-top, 0px)); z-index: 4; pointer-events: none; display: flex; flex-direction: column; gap: 6px; font: 600 12px system-ui, sans-serif; color: #eef1f4; }
  #hud .bar { width: 180px; height: 12px; border-radius: 6px; background: rgba(20,24,29,.7); border: 1px solid rgba(255,255,255,.18); overflow: hidden; position: relative; }
  #hud .bar i { position: absolute; inset: 0 auto 0 0; background: linear-gradient(90deg, #ff5a52, ${CFG.accent}); transition: width .15s; }
  #hud .bar b { position: absolute; inset: 0; text-align: center; font-size: 9px; line-height: 12px; text-shadow: 0 1px 2px #000; }
  #hud .row { display: flex; gap: 6px; align-items: center; } #hud .tag { font-size: 10px; opacity: .85; width: 18px; }
  #hud .counter { background: rgba(20,24,29,.7); border-radius: 6px; padding: 2px 8px; width: max-content; } #hud .counter em { color: ${CFG.accent}; font-style: normal; }
  #hud canvas { border-radius: 50%; background: rgba(20,24,29,.6); border: 1px solid rgba(255,255,255,.2); }
  .hudnum { position: fixed; left: 0; top: 0; font: 800 15px system-ui, sans-serif; color: #fff; text-shadow: 0 1px 3px #000, 0 0 2px #000; pointer-events: none; z-index: 5; will-change: transform; }
  .hudnum.heal { color: #6fe08a; } .hudnum.big { font-size: 19px; color: ${CFG.accent}; }
  .hudfoe { position: fixed; left: 0; top: 0; width: 42px; height: 5px; margin-left: -21px; background: rgba(20,24,29,.75); border-radius: 3px; overflow: hidden; pointer-events: none; z-index: 5; }
  .hudfoe i { display: block; height: 100%; background: #ff5a52; }
  #hudarrow { position: fixed; left: 0; top: 0; transform: translate(-50%, -50%); pointer-events: none; z-index: 5; display: none; text-align: center; font: 700 11px system-ui, sans-serif; color: #fff; text-shadow: 0 1px 2px #000; }
  #hudarrow span { display: block; width: 0; height: 0; margin: 0 auto 2px; border-left: 9px solid transparent; border-right: 9px solid transparent; border-bottom: 16px solid ${CFG.accent}; }
  body.editing #hud, body.scene #hud { display: none; }
  @media (max-width: 600px) { body.touch #hud { top: calc(56px + env(safe-area-inset-top, 0px)); } #hud .bar { width: 130px; } }`;
  document.head.appendChild(css);
  const root = document.createElement('div'); root.id = 'hud'; document.body.appendChild(root);
  // the corner panel sits above: the HUD goes under it
  const place = () => { const info = document.getElementById('info'); if (info && innerWidth > 600) root.style.top = (info.getBoundingClientRect().bottom + 6) + 'px'; };
  // ---- health bars
  const bars = new Map();
  const healthOn = () => CFG.health && gb.kit.health && gb.modules.health;
  function updateBars() {
    if (!healthOn()) { for (const [, b] of bars) b.el.remove(); bars.clear(); return; }
    const players = gb.character.ALL.filter((c) => c.player >= 0 && !c.ghost);
    for (const [c, b] of bars) if (!players.includes(c)) { b.el.remove(); bars.delete(c); }
    players.sort((a, b) => a.player - b.player).forEach((c) => {
      let b = bars.get(c);
      if (!b) { const el = document.createElement('div'); el.className = 'row'; el.innerHTML = '<span class="tag">P' + (c.player + 1) + '</span><div class="bar"><i></i><b></b></div>'; root.prepend(el); b = { el, fill: el.querySelector('i'), text: el.querySelector('b'), key: '' }; bars.set(c, b); }
      const H = gb.kit.health(c), key = H.hp + '/' + H.max + H.dead;
      if (key !== b.key) { b.key = key; b.fill.style.width = (100 * H.hp / H.max).toFixed(1) + '%'; b.text.textContent = H.dead ? 'down' : Math.ceil(H.hp) + ' / ' + H.max; }
      b.el.querySelector('.tag').style.display = players.length > 1 ? '' : 'none';
    });
  }
  // ---- damage numbers and bars over the hurt
  const NUMS = [], FOES = new Map(), tmp = new T.Vector3();
  const headOf = (c) => { const b = c.riding ? c.riding.creature : c.state; return tmp.set(b.pos.x, (b.visY !== undefined ? b.visY : b.pos.y) + (c.creature ? c.creature.cfg.height + 0.3 : 1.95 * (c.K || 1)), b.pos.z); };
  const toScreen = (v) => { const p = v.clone().project(camera); return p.z < 1 ? [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight] : null; };
  function number(c, text, kind) {
    if (!CFG.damageNumbers) return;
    const el = document.createElement('div'); el.className = 'hudnum' + (kind ? ' ' + kind : ''); el.textContent = text; document.body.appendChild(el);
    NUMS.push({ el, at: headOf(c).clone().add(new T.Vector3((Math.random() - 0.5) * 0.4, 0, (Math.random() - 0.5) * 0.4)), t: 0 });
  }
  gb.on('hurt', (c, amount) => {
    if (amount < 0.5) return;   // steady harm (fire) shows as a bar, not a cloud of numbers
    number(c, '-' + Math.round(amount), amount >= 20 ? 'big' : '');
    if (c.player < 0 && CFG.enemyBars) FOES.set(c, Object.assign(FOES.get(c) || {}, { t: 0 }));
  });
  gb.on('healed', (c, amount) => { if (amount >= 1) number(c, '+' + Math.round(amount), 'heal'); });
  function updateFloaters(dt) {
    for (let i = NUMS.length - 1; i >= 0; i--) {
      const n = NUMS[i]; n.t += dt; n.at.y += dt * 0.8;
      const s = toScreen(n.at);
      if (n.t > 1.1 || !s) { n.el.remove(); NUMS.splice(i, 1); continue; }
      n.el.style.opacity = String(Math.min(1, 2.2 - n.t * 2)); n.el.style.transform = 'translate(' + s[0].toFixed(0) + 'px,' + s[1].toFixed(0) + 'px) translate(-50%,-50%)';
    }
    for (const [c, f] of FOES) {
      f.t += dt;
      const H = healthOn() && !c.off ? gb.kit.health(c) : null, s = H && !H.dead && f.t < 4 ? toScreen(headOf(c)) : null;
      if (!f.el) { f.el = document.createElement('div'); f.el.className = 'hudfoe'; f.el.innerHTML = '<i></i>'; document.body.appendChild(f.el); }
      if (!s) { if (!H || H.dead || f.t >= 4 || c.off) { f.el.remove(); FOES.delete(c); } else f.el.style.display = 'none'; continue; }
      f.el.style.display = ''; f.el.firstChild.style.width = (100 * H.hp / H.max).toFixed(0) + '%';
      f.el.style.transform = 'translate(' + s[0].toFixed(0) + 'px,' + (s[1] - 8).toFixed(0) + 'px)';
    }
  }
  // ---- counters
  const COUNTERS = new Map();
  function counter(id, label, value) {
    let k = COUNTERS.get(id);
    if (value === null) { if (k) { k.el.remove(); COUNTERS.delete(id); } return; }
    if (!k) { const el = document.createElement('div'); el.className = 'counter'; root.appendChild(el); k = { el }; COUNTERS.set(id, k); }
    k.label = label; k.value = value; k.el.innerHTML = label + ' <em>' + value + '</em>';
    return value;
  }
  // ---- the objective arrow (a place a game points at), and the minimap
  let objective = null;
  const KEEPOUT = { right: 0, top: 0, bottom: 0 };
  const arrow = document.createElement('div'); arrow.id = 'hudarrow'; arrow.innerHTML = '<span></span><b></b>'; document.body.appendChild(arrow);
  function updateArrow() {
    const h = gb.character.ALL.find((c) => c.player === 0);
    if (!objective || !h) { arrow.style.display = 'none'; return; }
    const v = new T.Vector3(objective.at[0], (objective.at[1] || 0) + 1.5, objective.at[2]).project(camera);
    const on = v.z < 1 && Math.abs(v.x) < 0.92 && Math.abs(v.y) < 0.88;
    let x = v.x, y = v.y; if (v.z > 1) { x = -x; y = -y; }
    const k = Math.max(Math.abs(x) / 0.9, Math.abs(y) / 0.85, 1); x /= k; y /= k;
    arrow.style.display = 'block';
    const px = (x + 1) / 2 * innerWidth, py = (1 - y) / 2 * innerHeight, K = KEEPOUT;   // clear of a panel on the screen's edge (kits/sidepanel)
    arrow.style.left = (!on && K.right && py > K.top && py < K.bottom ? Math.max(px, K.right + 30) : px).toFixed(0) + 'px'; arrow.style.top = ((1 - y) / 2 * innerHeight).toFixed(0) + 'px';
    arrow.firstChild.style.transform = on ? 'rotate(180deg)' : 'rotate(' + (Math.atan2(x, y) * 180 / Math.PI).toFixed(0) + 'deg)';
    const p = h.state.pos;
    arrow.lastChild.textContent = (objective.label ? objective.label + ' · ' : '') + Math.round(Math.hypot(p.x - objective.at[0], p.z - objective.at[2])) + ' m';
  }
  const map = { on: !!CFG.minimap, cv: null, range: 40, size: 120 };
  function updateMinimap() {
    if (!map.on) { if (map.cv) { map.cv.remove(); map.cv = null; } return; }
    if (!map.cv) { map.cv = document.createElement('canvas'); map.cv.width = map.cv.height = map.size * 2; map.cv.style.width = map.cv.style.height = map.size + 'px'; root.appendChild(map.cv); }
    const g = map.cv.getContext('2d'), S = map.size * 2, h = gb.character.ALL.find((c) => c.player === 0); if (!h) return;
    const p = h.riding ? h.riding.creature.pos : h.state.pos, yaw = gb.camera.cam.yaw, k = S / 2 / map.range;
    g.clearRect(0, 0, S, S); g.save(); g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 2, 0, Math.PI * 2); g.clip();
    g.translate(S / 2, S / 2); g.rotate(yaw - Math.PI);   // up on the map is where the camera looks
    const at = (x, z) => [(x - p.x) * k, (z - p.z) * k];
    g.fillStyle = 'rgba(190,196,204,.55)';
    for (const s of L.solids) {
      if (s.y1 - s.y0 < 0.6 || s.y1 < p.y - 6 || s.y0 > p.y + 6 || s.vehicle) continue;
      const [x0, z0] = at(s.x0, s.z0), [x1, z1] = at(s.x1, s.z1);
      if (Math.max(Math.abs(x0), Math.abs(x1), Math.abs(z0), Math.abs(z1)) > S) continue;
      g.fillRect(x0, z0, x1 - x0, z1 - z0);
    }
    g.fillStyle = 'rgba(63,143,181,.55)';
    for (const q of L.POOLS) { const [x0, z0] = at(q.x0, q.z0), [x1, z1] = at(q.x1, q.z1); g.fillRect(x0, z0, x1 - x0, z1 - z0); }
    const dot = (x, z, r, col) => { const [a, b] = at(x, z); g.fillStyle = col; g.beginPath(); g.arc(a, b, r, 0, Math.PI * 2); g.fill(); };
    for (const c of gb.character.ALL) {
      if (c.off || c.ghost || !c.state || c === h) continue;
      const b = c.riding ? c.riding.creature.pos : c.state.pos;
      const foe = c.crewMember || c.enemy, dead = healthOn() && gb.kit.health(c).dead;
      if (!dead) dot(b.x, b.z, c.player >= 0 ? 5 : 3.5, c.player >= 0 ? '#3d95ff' : foe ? '#ff5a52' : '#d8dde3');
    }
    const goal = objective ? objective.at : (gb.missions && gb.missions.MISSIONS.active && (() => { const m = gb.missions.MISSIONS.active, g2 = m.steps[m.step] && m.steps[m.step].goal; return g2 && (g2.reach || g2.at); })());
    if (goal) { const [a, b] = at(goal[0], goal[2]), d = Math.hypot(a, b), lim = S / 2 - 10, f = d > lim ? lim / d : 1; g.fillStyle = CFG.accent; g.beginPath(); g.arc(a * f, b * f, 6, 0, Math.PI * 2); g.fill(); }
    g.restore();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(S / 2, S / 2 - 9); g.lineTo(S / 2 - 6, S / 2 + 6); g.lineTo(S / 2 + 6, S / 2 + 6); g.closePath(); g.fill();   // you, facing up
  }
  gb.phase('ui', (dt) => { place(); updateBars(); updateFloaters(dt); updateArrow(); updateMinimap(); });
  return { KEEPOUT, counter, number, objective: () => objective,
    kit: {
      hudCounter: (id, label, value) => counter(id, label, value), hudObjective: (at, label) => { objective = at ? { at, label } : null; },
      hudMinimap: (on, range) => { map.on = on === undefined ? !map.on : !!on; if (range) map.range = range; return map.on; }, hudNumber: (c, text) => number(c || gb.hero.hero, text)
    } };
});
