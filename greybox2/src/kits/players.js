/* PLAYERS: up to four on one screen. Player one is the keyboard, mouse, touch and the first controller. Any other
   controller joins by pressing Menu (or the Players button adds one); each new player is a full character with the
   hero's moves, made from the game file's cast (or the hero's body in their own colours). On their controller: View
   changes their character, holding Menu leaves. The camera frames everyone and pulls back as they spread out;
   someone too far away is brought back beside player one. */
GB.module('players', { needs: ['character', 'input', 'camera', 'ui', 'hero', 'motion', 'render'], uses: ['cast'] }, (gb) => {
  const I = gb.input, MAX = 4;
  const SLOT_COLORS = [null,
    { spine: 0x2ec4b6, left: 0xb36bff, right: 0xffd166 },
    { spine: 0xff6fb5, left: 0x7cd65a, right: 0x5ad1ff },
    { spine: 0xf4f1ea, left: 0xff8a3d, right: 0x8f7bff }];
  const TAG = ['', '#2ec4b6', '#ff6fb5', '#f4f1ea'];
  const slots = [null, null, null, null];   // the character of each joined player (slot 0 is the hero)
  const labels = [];
  const TETHER = { far: 28, shared: true };   // kits/splitview widens this and takes the camera over while the screen is split
  const designs = () => {   // what a player can be: the cast's designs, then the hero's body
    const cast = (gb.config.cast) || {};
    return Object.keys(cast).map((id) => ({ id, cfg: cast[id] })).concat([{ id: null, cfg: gb.config.hero || {} }]);
  };
  function bodyFor(slot, pick) {
    const list = designs(), d = list[pick % list.length];
    const cfg = Object.assign({}, d.cfg);
    cfg.colors = Object.assign({}, d.cfg.colors || {}, d.id ? {} : SLOT_COLORS[slot]);
    return { cfg, id: d.id };
  }
  function join(slot, padIndex) {
    if (slots[slot] || slot < 1 || slot >= MAX) return null;
    const h = gb.hero.hero.state, a = (slot - 1) * 2.1 - 2.1 + 1.2, fx = Math.cos(h.yaw), fz = -Math.sin(h.yaw);
    const b = bodyFor(slot, slot - 1);
    I.join(slot, padIndex);
    const c = gb.character.make({ name: 'player ' + (slot + 1), body: b.cfg, colors: b.cfg.colors, brain: gb.character.playerBrain(slot), player: slot,
      at: [h.pos.x + fx * a, h.pos.y + 0.2, h.pos.z + fz * a], yaw: h.yaw });
    if (b.cfg.movement) c.spec.body.movement = b.cfg.movement;
    c.pick = slot - 1; c.design = b.id;
    slots[slot] = c;
    labels[slot] = gb.ui.label('P' + (slot + 1), 'font:800 12px system-ui,sans-serif;background:none;color:' + TAG[slot] + ';text-shadow:0 0 3px #000');
    gb.ui.toast('Player ' + (slot + 1) + ' joined' + (padIndex >= 0 ? ' (controller ' + (padIndex + 1) + ')' : ''));
    gb.emit('playerJoined', slot, c);
    refresh();
    return c;
  }
  function leave(slot) {
    const c = slots[slot];
    if (!c) return;
    gb.character.remove(c); slots[slot] = null;
    labels[slot].remove(); labels[slot] = null;
    I.leave(slot);
    gb.ui.toast('Player ' + (slot + 1) + ' left');
    gb.emit('playerLeft', slot);
    refresh();
  }
  const count = () => 1 + slots.filter(Boolean).length;
  const freeSlot = () => { for (let i = 1; i < MAX; i++) if (!slots[i]) return i; return -1; };
  const usedPads = () => new Set(I.players.filter((p) => p.active && p.padIndex >= 0).map((p) => p.padIndex));
  // The Players button: add a player on a free controller (if player one is on the keyboard, the controller she isn't
  // using counts), or say what is needed.
  function addPlayer() {
    const slot = freeSlot();
    if (slot < 0) { gb.ui.toast('Four players already'); return; }
    const pads = [...I.gamepads()].filter((g) => g && g.connected), used = usedPads();
    let pad = pads.find((g) => !used.has(g.index));
    if (!pad && I.device !== 'pad') pad = pads.find((g) => g.index === I.one.padIndex);   // player one is on the keyboard: take hers
    if (!pad) { gb.ui.toast('Connect another controller, then press its Menu button'); return; }
    if (pad.index === I.one.padIndex) I.one.padIndex = -2;   // player one keeps the keyboard
    join(slot, pad.index);
  }
  function refresh() { gb.ui.button('bPlayers', count() > 1 ? 'Players: ' + count() : 'Add player'); }
  gb.ui.button('bPlayers', 'Add player', addPlayer);

  // A controller nobody has pressing Menu (Start) joins.
  const prevMenu = {};
  gb.phase('input', () => {
    const used = usedPads();
    for (const g of I.gamepads()) {
      if (!g || !g.connected) continue;
      const menu = !!(g.buttons[9] && g.buttons[9].pressed), was = prevMenu[g.index];
      prevMenu[g.index] = menu;
      if (menu && !was && !used.has(g.index) && freeSlot() > 0) join(freeSlot(), g.index);
    }
  });
  // Their own controls: View changes character, holding Menu leaves.
  I.action('nextLook', { pad: 8, when: (p) => p.index > 0 });
  I.action('leave', { padHold: 9, when: (p) => p.index > 0 });
  gb.phase('think', () => {
    for (let i = 1; i < MAX; i++) {
      const c = slots[i]; if (!c) continue;
      const p = I.player(i);
      if (p.pressed('leave')) { leave(i); continue; }
      if (p.pressed('nextLook')) {
        c.pick = (c.pick + 1) % designs().length;
        const b = bodyFor(i, c.pick);
        gb.character.rebuild(c, b.cfg, b.cfg.colors); c.design = b.id;
        gb.ui.toast('Player ' + (i + 1) + ': ' + (b.cfg.name || b.id || 'hero body'));
      }
    }
  });
  // Keep everyone in one view: someone too far away comes back beside player one.
  gb.phase('physics', () => {
    const h = gb.hero.hero.state;
    for (let i = 1; i < MAX; i++) {
      const c = slots[i]; if (!c) continue;
      const P = c.state;
      if (Math.hypot(P.pos.x - h.pos.x, P.pos.z - h.pos.z) > TETHER.far || P.pos.y < -20) {
        gb.motion.teleport(c, h.pos.x - Math.sin(h.yaw) * 1.5, h.pos.y + 0.5, h.pos.z - Math.cos(h.yaw) * 1.5);
        gb.ui.toast('Player ' + (i + 1) + ' caught up');
      }
    }
  });
  // The shared camera: aimed at the middle of everyone, far enough back to see them all.
  gb.camera.focus('players', () => {
    if (count() < 2 || !TETHER.shared) return null;
    const all = [gb.hero.hero].concat(slots.filter(Boolean));
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, y = 0;
    for (const c of all) { const P = c.state; x0 = Math.min(x0, P.pos.x); x1 = Math.max(x1, P.pos.x); z0 = Math.min(z0, P.pos.z); z1 = Math.max(z1, P.pos.z); y += P.visY + 1.2 * c.K; }
    const spread = Math.hypot(x1 - x0, z1 - z0);
    return { x: (x0 + x1) / 2, y: y / all.length, z: (z0 + z1) / 2, dist: Math.max(gb.camera.cam.dist, 3 + spread * 0.85) };
  }, 10);
  const head = new T.Vector3();
  gb.phase('ui', () => {
    for (let i = 1; i < MAX; i++) {
      const c = slots[i], L = labels[i]; if (!c || !L) continue;
      L.el.style.display = TETHER.shared ? '' : 'none';
      c.nodes.head.getWorldPosition(head); head.y += 0.4 * c.K;
      L.at(head, gb.render.camera);
      L.el.style.transform += ' translate(-50%,-100%)';
    }
  });
  return { slots, join, leave, count, addPlayer, TETHER,
    kit: { players: () => count(), addPlayer: (padIndex) => { const s = freeSlot(); return s > 0 ? join(s, padIndex === undefined ? -1 : padIndex) : null; }, removePlayer: (n) => leave(n - 1), playerChar: (n) => n === 1 ? gb.hero.hero : slots[n - 1] } };
});
