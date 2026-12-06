// UNQUIET: Xbox (standard layout) controller support, and moving focus around menus with it.
export const BTN = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, VIEW: 8, MENU: 9, LS: 10, RS: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
// the stick deadzone is a setting; the remaining travel is rescaled so the stick still reaches full speed
const dead = (x, y) => { const DZ = pad.dz, m = Math.hypot(x, y); if (m < DZ) return [0, 0, 0]; const k = Math.min(1, (m - DZ) / (1 - DZ)) / m; return [x * k, y * k, Math.min(1, (m - DZ) / (1 - DZ))]; };

export const pad = {
  on: false, name: '', dz: .2, strength: 1, lx: 0, ly: 0, lm: 0, rx: 0, ry: 0, rm: 0, cur: new Array(17).fill(0), prev: new Array(17).fill(0), gp: null, used: false,
  rep: { dir: null, t: 0 },
  poll() {
    const list = navigator.getGamepads ? navigator.getGamepads() : []; let gp = null;
    for (const g of list) if (g && g.connected) { gp = g; break; }
    this.gp = gp; this.prev = this.cur.slice();
    if (!gp) { this.on = false; this.cur.fill(0); this.lx = this.ly = this.rx = this.ry = this.lm = this.rm = 0; return; }
    this.on = true; this.name = gp.id;
    for (let i = 0; i < 17; i++) { const b = gp.buttons[i]; this.cur[i] = b ? (b.value > .4 || b.pressed ? 1 : 0) : 0; }
    [this.lx, this.ly, this.lm] = dead(gp.axes[0] || 0, gp.axes[1] || 0); [this.rx, this.ry, this.rm] = dead(gp.axes[2] || 0, gp.axes[3] || 0);
    if (this.cur.some((v, i) => v && !this.prev[i]) || this.lm > .3 || this.rm > .3) this.used = true;
  },
  down(b) { return !!this.cur[b]; },
  hit(b) { return !!this.cur[b] && !this.prev[b]; },
  // a menu direction from the d-pad or left stick, repeating while held
  navDir(dt) {
    let d = null;
    if (this.cur[BTN.UP] || this.ly < -.55) d = 'up'; else if (this.cur[BTN.DOWN] || this.ly > .55) d = 'down';
    else if (this.cur[BTN.LEFT] || this.lx < -.55) d = 'left'; else if (this.cur[BTN.RIGHT] || this.lx > .55) d = 'right';
    if (!d) { this.rep.dir = null; return null; }
    if (d !== this.rep.dir) { this.rep.dir = d; this.rep.t = .38; return d; }
    this.rep.t -= dt; if (this.rep.t <= 0) { this.rep.t = .11; return d; } return null;
  },
  rumble(ms, strong = .5, weak = .5) {
    const a = this.gp && this.gp.vibrationActuator; if (!a || this.strength <= 0) return; strong *= this.strength; weak *= this.strength;
    try { a.playEffect ? a.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak }) : a.pulse && a.pulse(strong, ms); } catch (e) { }
  }
};

// Spatial focus: pick the nearest focusable element in the pressed direction.
const FOCUS = 'button:not(:disabled), .card, input[type=range], textarea, [data-focus]';
export function focusables(root) { return [...root.querySelectorAll(FOCUS)].filter(e => e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden'); }
export function moveFocus(root, dir) {
  const els = focusables(root); if (!els.length) return null;
  const cur = document.activeElement; if (!els.includes(cur)) { els[0].focus(); return els[0]; }
  const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
  let best = null, bs = 1e9;
  for (const e of els) {
    if (e === cur) continue; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, dx = x - ax, dy = y - ay;
    const along = dir === 'up' ? -dy : dir === 'down' ? dy : dir === 'left' ? -dx : dx, side = dir === 'up' || dir === 'down' ? Math.abs(dx) : Math.abs(dy);
    if (along <= 2) continue; const sc = along + side * 2.2; if (sc < bs) { bs = sc; best = e; }
  }
  if (best) { best.focus(); best.scrollIntoView && best.scrollIntoView({ block: 'nearest' }); } return best;
}
