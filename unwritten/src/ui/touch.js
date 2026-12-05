// Touch controls: a floating move stick under the left thumb, look-drag and
// pinch-zoom everywhere else, and a small cluster of action buttons.

const CSS = `
.tc { position: fixed; inset: 0; z-index: 6; pointer-events: none; font: 600 11px/1 ui-sans-serif, system-ui, sans-serif; letter-spacing: 0.08em; color: #f6ead2; }
.tc-stick { position: absolute; width: 124px; height: 124px; margin: -62px 0 0 -62px; border-radius: 50%; border: 1px solid rgba(246,234,210,0.45); background: rgba(30,21,14,0.18); opacity: 0; transition: opacity .2s; }
.tc-stick.on { opacity: 1; }
.tc-stick.sprint { border-color: #f2c56b; box-shadow: 0 0 0 5px rgba(242,197,107,0.18); }
.tc-nub { position: absolute; left: 50%; top: 50%; width: 52px; height: 52px; margin: -26px 0 0 -26px; border-radius: 50%; background: rgba(246,234,210,0.55); border: 1px solid rgba(255,255,255,0.7); }
.tc-rest { position: absolute; left: calc(max(22px, env(safe-area-inset-left)) + 40px); bottom: calc(max(22px, env(safe-area-inset-bottom)) + 40px); width: 84px; height: 84px; border-radius: 50%; border: 1px dashed rgba(246,234,210,0.3); transition: opacity .3s; }
.tc-btn { position: absolute; border-radius: 50%; border: 1px solid rgba(246,234,210,0.55); background: rgba(30,21,14,0.34); display: flex; align-items: center; justify-content: center; pointer-events: auto; touch-action: none; -webkit-tap-highlight-color: transparent; text-transform: uppercase; }
.tc-btn.down { background: rgba(242,197,107,0.45); border-color: #f2c56b; }
.tc-btn.hidden { opacity: 0; pointer-events: none; }
.tc-btn.glow { border-color: #f2c56b; box-shadow: 0 0 0 4px rgba(242,197,107,0.22); color: #ffe9bd; }
`;

export class TouchControls {
  constructor(input, canvas) {
    this.input = input; this.canvas = canvas;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    const root = this.root = document.createElement('div'); root.className = 'tc'; document.body.appendChild(root);
    root.innerHTML = '<div class="tc-rest"></div><div class="tc-stick"><div class="tc-nub"></div></div>';
    this.stick = root.querySelector('.tc-stick'); this.nub = root.querySelector('.tc-nub'); this.rest = root.querySelector('.tc-rest');
    const R = 'calc(max(18px, env(safe-area-inset-right)) + ', B = 'calc(max(18px, env(safe-area-inset-bottom)) + ';
    const btn = (label, size, right, bottom, down, up) => {
      const b = document.createElement('div'); b.className = 'tc-btn'; b.textContent = label;
      b.style.cssText = `width:${size}px;height:${size}px;right:${R}${right}px);bottom:${B}${bottom}px);`;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); b.classList.add('down'); try { b.setPointerCapture(e.pointerId); } catch (_) { /* */ } input.lastDevice = 'touch'; down(); });
      const end = (e) => { e.preventDefault(); b.classList.remove('down'); if (up) up(); };
      b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
      root.appendChild(b); return b;
    };
    this.bAttack = btn('Strike', 84, 8, 30, () => input.pressAction('attack'));
    this.bJump = btn('Jump', 66, 100, 12, () => { input.pressAction('jump'); input.touch.jumpHeld = true; }, () => { input.touch.jumpHeld = false; });
    this.bDodge = btn('Dodge', 58, 88, 92, () => input.pressAction('dodge'));
    this.bCrouch = btn('Crouch', 50, 10, 128, () => input.pressAction('crouch'));
    this.bInteract = btn('Reach', 62, 150, 150, () => input.pressAction('interact'));
    this.bWave = btn('Wave', 54, 176, 40, () => input.pressAction('wave'));
    this.bArm = btn('Ray', 54, 238, 40, () => input.pressAction('arm'));
    this.bInteract.classList.add('hidden', 'glow');

    this.moveId = null; this.looks = new Map(); this.origin = { x: 0, y: 0 }; this.pinch = 0;
    const RAD = 58;
    canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      input.lastDevice = 'touch';
      try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* */ }
      if (this.moveId === null && e.clientX < innerWidth * 0.42) {
        this.moveId = e.pointerId; this.origin.x = e.clientX; this.origin.y = e.clientY;
        this.stick.style.left = e.clientX + 'px'; this.stick.style.top = e.clientY + 'px'; this.stick.classList.add('on'); this.rest.style.opacity = 0;
        this.nub.style.transform = 'translate(0px, 0px)';
      } else { this.looks.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.pinch = 0; }
    });
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'touch') return;
      if (e.pointerId === this.moveId) {
        let dx = e.clientX - this.origin.x, dy = e.clientY - this.origin.y; const d = Math.hypot(dx, dy);
        // the stick follows the thumb if it travels far, so direction changes stay cheap
        if (d > RAD * 1.75) { const k = (d - RAD * 1.75) / d; this.origin.x += dx * k; this.origin.y += dy * k; dx = e.clientX - this.origin.x; dy = e.clientY - this.origin.y; this.stick.style.left = this.origin.x + 'px'; this.stick.style.top = this.origin.y + 'px'; }
        const m = Math.min(1, d / RAD), nx = d > 0 ? dx / d : 0, ny = d > 0 ? dy / d : 0;
        const live = m < 0.14 ? 0 : (m - 0.14) / 0.86;
        input.touch.moveX = nx * live; input.touch.moveY = -ny * live;
        input.touch.sprint = d > RAD * 1.32; this.stick.classList.toggle('sprint', input.touch.sprint);
        const c = Math.min(d, RAD * 1.2); this.nub.style.transform = `translate(${nx * c}px, ${ny * c}px)`;
      } else if (this.looks.has(e.pointerId)) {
        const p = this.looks.get(e.pointerId);
        if (this.looks.size >= 2) {
          p.x = e.clientX; p.y = e.clientY;
          const [a, b] = [...this.looks.values()], dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (this.pinch) input.touch.zoom -= (dist - this.pinch) * 0.016;
          this.pinch = dist;
        } else {
          input.touch.lookDX += e.clientX - p.x; input.touch.lookDY += e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
        }
      }
    });
    const end = (e) => {
      if (e.pointerId === this.moveId) {
        this.moveId = null; input.touch.moveX = input.touch.moveY = 0; input.touch.sprint = false;
        this.stick.classList.remove('on', 'sprint'); this.rest.style.opacity = 1;
      }
      this.looks.delete(e.pointerId); this.pinch = 0;
    };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  }

  setInteract(on) { this.bInteract.classList.toggle('hidden', !on); }
  setVisible(on) { this.root.style.display = on ? '' : 'none'; }
}
