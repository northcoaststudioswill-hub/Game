// Controller navigation for the HTML menus: the D-pad or left stick moves a focus ring between
// whatever can be pressed on the topmost screen, A presses it, B backs out, LB/RB switch tabs.
// Sliders and drop-downs take left/right while focused. Only runs while a controller is in use.
const $ = (id) => document.getElementById(id);
const FOCUSABLE = 'button:not([disabled]), [tabindex]:not([tabindex="-1"]), input, select, .card, .kin-row, .chron[data-do]';

export class PadNav {
  constructor(game) { this.g = game; this.cur = null; }
  // the layer a controller should be driving, or null when the game itself has the controls
  layer() {
    const g = this.g;
    if ($('modal').classList.contains('show')) return $('modal');
    if ($('menu').classList.contains('show')) return $('menu');
    if (g.state === 'play' && !$('build-picker').classList.contains('hidden')) return $('build-picker');
    return null;
  }
  items(layer) {
    return [...layer.querySelectorAll(FOCUSABLE)].filter((el) => {
      if (el.closest('.hidden') || el.type === 'hidden') return false;
      const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
    });
  }
  // returns true when it handled the controller this frame (the game should then ignore A/B)
  update() {
    const input = this.g.input, nav = input.nav;
    const layer = this.layer();
    document.body.classList.toggle('pad', input.device === 'gamepad');
    document.body.classList.toggle('padui', !!layer && input.device === 'gamepad');
    if (!layer || input.device !== 'gamepad') { this.blur(); return false; }
    const list = this.items(layer);
    if (!list.length) return true;
    if (!this.cur || !list.includes(this.cur)) this.set(this.pickStart(layer, list));
    const el = this.cur;
    const adjust = (d) => {
      if (el.tagName === 'INPUT' && el.type === 'range') { const st = +el.step || 1; el.value = Math.min(+el.max, Math.max(+el.min, +el.value + d * st * (+el.max - +el.min > 20 * st ? 2 : 1))); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true; }
      if (el.tagName === 'SELECT') { el.selectedIndex = (el.selectedIndex + d + el.options.length) % el.options.length; el.dispatchEvent(new Event('change', { bubbles: true })); return true; }
      return false;
    };
    for (const d of ['up', 'down', 'left', 'right']) {
      if (!nav.has(d)) continue;
      if ((d === 'left' || d === 'right') && adjust(d === 'left' ? -1 : 1)) continue;
      const nx = this.neighbour(list, el, d); if (nx) { this.set(nx); this.g.audio.event('ui'); }
    }
    if (nav.has('tabPrev') || nav.has('tabNext')) {
      const tabs = [...layer.querySelectorAll('.tabs button, #m-tabs button[data-tab]')].filter((t) => t.offsetParent);
      if (tabs.length) { const i = Math.max(0, tabs.findIndex((t) => t.classList.contains('sel') || t.classList.contains('on'))); const t = tabs[(i + (nav.has('tabNext') ? 1 : -1) + tabs.length) % tabs.length]; t.click(); this.cur = null; this.g.audio.event('ui'); }
    }
    if (nav.has('accept') && el) {
      if (el.tagName === 'INPUT' && (el.type === 'text' || el.type === 'number')) { el.focus(); el.select?.(); }
      else el.click();
      this.g.audio.event('ui');
      if (!document.contains(el)) this.cur = null;
    }
    if (nav.has('cancel')) this.back(layer);
    // A/B/LB/RB belong to the menu this frame, not to the game underneath
    for (const a of ['interact', 'back', 'build', 'designate', 'swap', 'commune', 'zoomIn', 'zoomOut', 'prevTool', 'nextTool']) input.consume(a);
    return true;
  }
  back(layer) {
    const g = this.g;
    if (layer.id === 'modal') g.menu.closeModal();
    else if (layer.id === 'build-picker') g.cancelBuild();
    this.cur = null;
  }
  pickStart(layer, list) {
    return list.find((e) => e.classList.contains('primary')) || list.find((e) => e.classList.contains('sel') && e.classList.contains('card')) ||
      list.find((e) => !e.closest('.panel-head') && !e.closest('.tabs')) || list[0];
  }
  set(el) {
    if (this.cur) this.cur.classList.remove('padfocus');
    this.cur = el; if (!el) return;
    el.classList.add('padfocus');
    try { el.focus({ preventScroll: true }); } catch (e) { /* not focusable */ }
    el.scrollIntoView?.({ block: 'nearest' });
  }
  blur() { if (this.cur) { this.cur.classList.remove('padfocus'); this.cur = null; } }
  // spatial navigation: the nearest item whose centre lies in that direction, favouring straight lines
  neighbour(list, from, dir) {
    const c = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    const a = c(from.getBoundingClientRect());
    let best = null, bd = Infinity;
    for (const el of list) {
      if (el === from) continue;
      const r = el.getBoundingClientRect(), b = c(r);
      const dx = b.x - a.x, dy = b.y - a.y;
      const along = dir === 'up' ? -dy : dir === 'down' ? dy : dir === 'left' ? -dx : dx;
      const across = dir === 'up' || dir === 'down' ? Math.abs(dx) : Math.abs(dy);
      if (along <= 4) continue;
      const score = along + across * 2.2;
      if (score < bd) { bd = score; best = el; }
    }
    return best;
  }
}
