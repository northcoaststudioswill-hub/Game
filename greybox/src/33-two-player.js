  /* ---------------------------------------------------------------- TWO PLAYERS
     A second hero on a second controller, sharing one camera. Turn it on with Menu > 2 Players, kit.twoPlayer(true),
     or `players: 2` in the config. With two controllers, the second one plays; with one, she plays on keyboard and mouse
     and the controller is player two. Player two has the same body and moves (run, jump, climb, vault, hang, wall-run,
     poles, bars, swimming, rolls and kicks), drawn in other colours; powers, beast forms and items stay with player one.
     The camera frames both and pulls back as they spread out; too far apart, player two is brought back. */
  const TWO = { on: false, inP2: false, padIndex: -1, prev: [], ctx: null, input: null, label: null };
  const P2_COLORS = { spine: 0x2ec4b6, left: 0xb36bff, right: 0xffd166, bone: 0xf2f3f5, skull: 0xe0e6ea };
  function twoPlayer(on) {
    on = on === undefined ? !TWO.on : !!on;
    if (on === TWO.on) return TWO.on;
    if (on) {
      const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter((g) => g && g.connected) : [];
      const p2pad = pads.length >= 2 ? pads[1] : pads.length === 1 && device !== 'pad' ? pads[0] : pads[1] || null;
      TWO.padIndex = p2pad ? p2pad.index : -1;
      if (!TWO.ctx) {   // build player two the first time: a skeleton, a body state, an animation state
        const r = buildHeroRig(P2_COLORS);
        TWO.ctx = { P: newPlayer(), anim: newAnim(), rig: r.rig, nodes: r.nodes, jointList: r.jointList, solePoints: r.solePoints };
        TWO.input = Object.fromEntries(Object.entries(input).map(([k, v]) => [k, typeof v === 'number' ? 0 : typeof v === 'boolean' ? false : v]));
        const el = document.createElement('div');
        el.style.cssText = 'position:fixed;left:0;top:0;transform:translate(-50%,-100%);font:800 12px system-ui,sans-serif;color:#2ec4b6;text-shadow:0 0 3px #000;pointer-events:none;z-index:5';
        el.textContent = 'P2'; document.body.appendChild(el); TWO.label = el;
      }
      const c = TWO.ctx;
      c.P.pos.set(P.pos.x + Math.cos(P.yaw) * 1.2, P.pos.y, P.pos.z - Math.sin(P.yaw) * 1.2); c.P.visY = c.P.pos.y; c.P.yaw = P.yaw;
      c.rig.visible = true; TWO.label.style.display = 'block';
      TWO.on = true;
      toast(TWO.padIndex >= 0 ? 'Player two: controller ' + (TWO.padIndex + 1) : 'Player two needs a controller (connect one and press a button)');
    } else {
      TWO.on = false;
      if (TWO.ctx) { TWO.ctx.rig.visible = false; TWO.label.style.display = 'none'; }
      toast('One player');
    }
    if ($('b2P')) $('b2P').classList.toggle('on', TWO.on);
    return TWO.on;
  }
  // Run fn as player two: player two's state, skeleton and controller stand in for hers, then everything is put back.
  function asP2(fn) {
    const c = TWO.ctx, save = { P, anim, rig, nodes, jointList, solePoints, riding, rd: RD.on, shiftK: Object.assign({}, SHIFT.k), stride: STRETCH.stride, invuln: LOCK.invuln };
    const inputSave = Object.assign({}, input);
    P = c.P; anim = c.anim; rig = c.rig; nodes = c.nodes; jointList = c.jointList; solePoints = c.solePoints;
    riding = false; RD.on = false; for (const k in SHIFT.k) SHIFT.k[k] = 0; STRETCH.stride = 1; LOCK.invuln = 0;
    Object.assign(input, TWO.input);
    TWO.inP2 = true;
    try { fn(); }
    finally {
      TWO.inP2 = false;
      P = save.P; anim = save.anim; rig = save.rig; nodes = save.nodes; jointList = save.jointList; solePoints = save.solePoints;
      riding = save.riding; RD.on = save.rd; Object.assign(SHIFT.k, save.shiftK); STRETCH.stride = save.stride; LOCK.invuln = save.invuln;
      Object.assign(input, inputSave);
    }
  }
  // Player two's controller, read the way hers is: stick moves (relative to the shared camera), A jump, B crouch,
  // RT sprint, RB roll, X kick, d-pad emotes.
  function readP2() {
    const I = TWO.input;
    for (const k in I) if (typeof I[k] === 'boolean') I[k] = false;
    I.mx = I.my = 0; I.emote = false;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = pads && TWO.padIndex >= 0 ? pads[TWO.padIndex] : null;
    if (!gp || !gp.connected) {   // grab the first controller that isn't hers once one appears
      for (const g of pads || []) if (g && g.connected && g.buttons.some((b) => b.pressed) && (device !== 'pad' || g.index !== padInUse())) TWO.padIndex = g.index;
      return;
    }
    const b = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5));
    const edge = (i) => { const now = b(i), was = TWO.prev[i]; TWO.prev[i] = now; return now && !was; };
    const dz = (v) => Math.abs(v) < 0.15 ? 0 : v;
    let mx = dz(gp.axes[0] || 0), my = -dz(gp.axes[1] || 0);
    const len = Math.hypot(mx, my); if (len > 1) { mx /= len; my /= len; }
    I.mx = mx; I.my = my;
    I.sprint = b(7); I.up = b(0); I.down = b(1);
    I.jump = edge(0); I.crouch = edge(1); I.roll = edge(5); I.kick = edge(2);
    if (edge(12)) I.emote = 0; if (edge(15)) I.emote = 1; if (edge(13)) I.emote = 2; if (edge(14)) I.emote = 3;
  }
  const padInUse = () => { const pads = navigator.getGamepads ? navigator.getGamepads() : []; for (const g of pads || []) if (g && g.connected && g.index !== TWO.padIndex) return g.index; return -1; };
  function updateP2(dt) {
    if (!TWO.on) return;
    readP2();
    asP2(() => updatePlayer(dt));
    const a = P.form !== 'human' && P.formCr ? P.formCr.pos : P.pos, b = TWO.ctx.P.pos;
    const d = Math.hypot(a.x - b.x, a.z - b.z);
    if (d > 28 || b.y < -20) {   // too far for one camera: bring player two back beside her
      b.set(a.x - Math.sin(P.yaw) * 1.5, a.y + 0.5, a.z - Math.cos(P.yaw) * 1.5); TWO.ctx.P.vel.set(0, 0, 0); TWO.ctx.P.visY = b.y;
      toast('Player two caught up');
    } else if (d < 0.6 && d > 1e-3 && Math.abs(a.y - b.y) < 1.5) {   // they don't walk through each other
      const push = (0.6 - d) / 2, nx = (b.x - a.x) / d, nz = (b.z - a.z) / d;
      b.x += nx * push; b.z += nz * push; if (P.form === 'human') { P.pos.x -= nx * push; P.pos.z -= nz * push; }
    }
  }
  function poseP2(dt, t) {
    if (!TWO.on) return;
    asP2(() => { pose(dt, t); shoulderRhythm(); });
    const v = new T.Vector3(TWO.ctx.P.pos.x, TWO.ctx.P.visY + 2.05 * HERO_K, TWO.ctx.P.pos.z).project(camera);
    TWO.label.style.display = v.z < 1 ? 'block' : 'none';
    TWO.label.style.left = ((v.x + 1) / 2 * innerWidth).toFixed(0) + 'px'; TWO.label.style.top = ((1 - v.y) / 2 * innerHeight).toFixed(0) + 'px';
  }
  // The shared camera: aimed between them, far enough back to see both.
  function twoCamera(tx, ty, tz) {
    if (!TWO.on || ctrl !== 'human') return null;
    const b = TWO.ctx.P, d = Math.hypot(tx - b.pos.x, tz - b.pos.z);
    return { x: (tx + b.pos.x) / 2, y: (ty + b.visY + 1.2) / 2, z: (tz + b.pos.z) / 2, dist: Math.max(cam.dist, 3 + d * 0.85) };
  }
  (function twoButton() {
    const tools = $('tools');
    if (!tools) return;
    const btn = document.createElement('button'); btn.id = 'b2P'; btn.type = 'button'; btn.textContent = '2 Players';
    tools.insertBefore(btn, $('bQuality') || $('bReset') || null);
    tap('b2P', () => twoPlayer());
  })();
