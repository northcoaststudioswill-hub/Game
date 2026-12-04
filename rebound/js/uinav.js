// Controller-first menu navigation. The topmost open layer (settings/controls
// panel > pause > title) owns focus; D-pad / left stick move between items,
// left/right adjust sliders, selects and toggles, A activates, B goes back.
// A big, unmistakable focus ring makes it readable from across the room.

const FOCUSABLE = 'button:not([disabled]):not(.close), input, select, [data-nav]';

export class UINav {
  constructor(game) {
    this.g = game;
    this.cur = null;
    game.input.onUI((u, repeat) => this.on(u, repeat));
    // mouse users get normal hover behaviour; the ring returns on the next pad/key nav
    addEventListener('mousemove', () => { if (this.cur && this.g.input.device !== 'pad') this.cur.classList.remove('nav-focus'); });
  }
  layer() {
    const subs = [...document.querySelectorAll('.sub.on')];
    if (subs.length) return subs[subs.length - 1];
    if (document.querySelector('#pause.on')) return document.querySelector('#pause');
    if (document.querySelector('#menu.on')) return document.querySelector('#menu');
    return null;
  }
  items(root) { return [...root.querySelectorAll(FOCUSABLE)].filter((e) => e.offsetParent !== null && !e.closest('.hidden')); }
  // Called whenever a layer opens or changes: focus its first (or remembered) item.
  refresh(prefer) {
    const root = this.layer(); if (!root) { this.set(null); return; }
    const list = this.items(root);
    const want = (prefer && root.querySelector(prefer)) || (this.cur && list.includes(this.cur) ? this.cur : null) || list[0] || null;
    this.set(want);
  }
  set(el) {
    if (this.cur && this.cur !== el) this.cur.classList.remove('nav-focus');
    this.cur = el;
    if (!el) return;
    el.classList.add('nav-focus');
    try { el.focus({ preventScroll: true }); } catch (_) { /* not focusable */ }
    el.scrollIntoView?.({ block: 'nearest' });
  }
  move(dir) {
    const root = this.layer(); if (!root) return;
    const list = this.items(root);
    if (!list.length) { // read-only panel (controls table): scroll it
      if (dir === 'up' || dir === 'down') root.scrollBy({ top: dir === 'down' ? 90 : -90, behavior: 'smooth' });
      return;
    }
    if (!this.cur || !list.includes(this.cur)) { this.set(list[0]); return; }
    // menus and panels are vertical lists: up/down follow reading order (never skips small items)
    if (dir === 'up' || dir === 'down') {
      const i = list.indexOf(this.cur);
      const row = (e) => Math.round(e.getBoundingClientRect().top / 12);
      let j = i;
      do { j = (j + (dir === 'down' ? 1 : -1) + list.length) % list.length; } while (j !== i && row(list[j]) === row(this.cur) && list.length > 1 && this.cur.classList.contains('sw') && list[j].classList.contains('sw'));
      this.set(list[j]); this.g.audio.uiMove?.(); return;
    }
    // spatial pick: nearest item in the pressed direction, favouring straight lines
    const r0 = this.cur.getBoundingClientRect();
    const c0 = { x: r0.left + r0.width / 2, y: r0.top + r0.height / 2 };
    const v = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir];
    let best = null, bestS = Infinity;
    for (const e of list) {
      if (e === this.cur) continue;
      const r = e.getBoundingClientRect();
      const dx = r.left + r.width / 2 - c0.x, dy = r.top + r.height / 2 - c0.y;
      const along = dx * v[0] + dy * v[1];
      if (along <= 4) continue;
      const side = Math.abs(dx * v[1]) + Math.abs(dy * v[0]);
      const s = along + side * 2.5;
      if (s < bestS) { bestS = s; best = e; }
    }
    if (!best && (dir === 'up' || dir === 'down')) { // wrap vertically
      const i = list.indexOf(this.cur);
      best = list[(i + (dir === 'down' ? 1 : -1) + list.length) % list.length];
    }
    if (best) { this.set(best); this.g.audio.uiMove?.(); }
  }
  adjust(el, sign) {
    if (el.type === 'range') {
      const step = +el.step || 0.05, min = +el.min, max = +el.max;
      el.value = Math.min(max, Math.max(min, +el.value + step * sign * (max - min > 1.5 ? 2 : 1)));
      el.dispatchEvent(new Event('input', { bubbles: true })); this.g.audio.uiMove?.();
      return true;
    }
    if (el.tagName === 'SELECT') {
      const n = el.options.length; el.selectedIndex = (el.selectedIndex + sign + n) % n;
      el.dispatchEvent(new Event('change', { bubbles: true })); this.g.audio.uiMove?.();
      return true;
    }
    if (el.type === 'checkbox') {
      el.checked = sign > 0; el.dispatchEvent(new Event('change', { bubbles: true })); this.g.audio.uiMove?.();
      return true;
    }
    return false;
  }
  on(u, repeat) {
    const root = this.layer();
    if (!root) return;
    if (this.g.input.device === 'pad' && this.cur && !this.cur.classList.contains('nav-focus')) this.cur.classList.add('nav-focus');
    const el = this.cur && root.contains(this.cur) ? this.cur : null;
    if (u === 'left' || u === 'right') {
      if (el && this.adjust(el, u === 'right' ? 1 : -1)) return;
      this.move(u); return;
    }
    if (u === 'up' || u === 'down') { this.move(u); return; }
    if (repeat) return;
    if (u === 'ok' || (u === 'start' && root.id === 'menu')) {
      if (!el) { this.refresh(); return; }
      if (el.type === 'checkbox') { el.checked = !el.checked; el.dispatchEvent(new Event('change', { bubbles: true })); this.g.audio.ui(); return; }
      if (el.type === 'range' || el.tagName === 'SELECT') { this.adjust(el, 1); return; }
      el.click();
      return;
    }
    if (u === 'back') {
      if (root.classList.contains('sub')) { root.querySelector('.close')?.click(); return; }
      if (root.id === 'pause') { this.g.pause(false); return; }
    }
    if ((u === 'tabL' || u === 'tabR') && root.id === 'sub-style') {
      // bumpers flip through hoodie colours
      const sw = [...root.querySelectorAll('.sw:not([disabled])')];
      const i = sw.findIndex((b) => b.classList.contains('on'));
      const nx = sw[(i + (u === 'tabR' ? 1 : -1) + sw.length) % sw.length];
      nx?.click();
    }
  }
}
