// Minimal presentation layer: title veil, a single context prompt, one status
// line for the borrowed memory, and a hint card. No menus.

const CSS = `
#ui { position: fixed; inset: 0; pointer-events: none; z-index: 5; color: #f6ead2; }
#ui * { box-sizing: border-box; }
.uw-veil { position: absolute; inset: 0; background: #1b1410; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; transition: opacity 1.6s ease, background 1.6s ease; }
.uw-veil.clear { background: rgba(27,20,16,0); }
.uw-veil.gone { opacity: 0; }
.uw-title { font-size: clamp(26px, 6vw, 58px); letter-spacing: 0.34em; text-indent: 0.34em; font-weight: 400; text-shadow: 0 2px 22px rgba(20,12,6,0.55); }
.uw-sub { font-size: clamp(11px, 1.6vw, 15px); letter-spacing: 0.42em; text-indent: 0.42em; text-transform: uppercase; opacity: 0.8; text-shadow: 0 1px 10px rgba(20,12,6,0.7); }
.uw-rule { width: min(46vw, 420px); height: 1px; background: linear-gradient(90deg, transparent, #f2c56b, transparent); }
.uw-prompt { position: absolute; left: 50%; bottom: max(15vh, 96px); transform: translateX(-50%) translateY(8px); opacity: 0; transition: opacity .25s ease, transform .25s ease;
  padding: 9px 18px 9px 12px; border-radius: 999px; background: rgba(30,21,14,0.62); border: 1px solid rgba(242,197,107,0.5); font-size: 15px; letter-spacing: 0.06em; display: flex; align-items: center; gap: 10px; white-space: nowrap; backdrop-filter: blur(3px); }
.uw-prompt.on { opacity: 1; transform: translateX(-50%); }
.uw-key { min-width: 26px; height: 26px; padding: 0 7px; border-radius: 13px; border: 1px solid #f2c56b; color: #ffe9bd; display: inline-flex; align-items: center; justify-content: center; font: 600 12px/1 ui-sans-serif, system-ui, sans-serif; }
.uw-status { position: absolute; left: 50%; top: max(18px, env(safe-area-inset-top)); transform: translateX(-50%); opacity: 0; transition: opacity .4s ease; text-align: center; font-size: 12px; letter-spacing: 0.3em; text-indent: 0.3em; text-transform: uppercase; text-shadow: 0 1px 8px rgba(20,12,6,0.8); }
.uw-status.on { opacity: 1; }
.uw-bar { margin: 7px auto 0; width: 170px; height: 2px; background: rgba(246,234,210,0.25); }
.uw-bar i { display: block; height: 100%; background: #f2c56b; width: 100%; }
.uw-toast { position: absolute; left: 50%; top: 24%; transform: translateX(-50%); max-width: min(86vw, 560px); text-align: center; opacity: 0; transition: opacity .8s ease; font-size: clamp(15px, 2.2vw, 20px); line-height: 1.5; font-style: italic; text-shadow: 0 1px 14px rgba(20,12,6,0.9), 0 0 3px rgba(20,12,6,0.6); }
.uw-toast.on { opacity: 1; }
.uw-toast b { display: block; font-style: normal; font-weight: 400; font-size: 0.68em; letter-spacing: 0.34em; text-transform: uppercase; margin-bottom: 6px; color: #f2c56b; }
.uw-hints { position: absolute; left: max(16px, env(safe-area-inset-left)); bottom: max(16px, env(safe-area-inset-bottom)); font: 12px/1.7 ui-sans-serif, system-ui, sans-serif; letter-spacing: 0.03em; padding: 10px 14px; border-radius: 10px; background: rgba(30,21,14,0.5); opacity: 0; transition: opacity .6s ease; max-width: 300px; }
.uw-hints.on { opacity: 0.92; }
.uw-hints span { color: #f2c56b; display: inline-block; min-width: 92px; }
.uw-health { position: absolute; left: max(18px, env(safe-area-inset-left)); top: max(18px, env(safe-area-inset-top)); width: 120px; height: 2px; background: rgba(246,234,210,0.22); opacity: 0.75; }
.uw-health i { display: block; height: 100%; background: #f6ead2; }
.uw-corner { position: absolute; right: 0; top: 0; width: 64px; height: 64px; pointer-events: auto; }
`;

const HINTS = {
  keyboard: [['WASD', 'move'], ['Mouse', 'look · wheel zoom'], ['Shift', 'sprint'], ['Space', 'jump · climb'], ['Q / RMB', 'dodge'], ['C', 'crouch'], ['LMB / J', 'strike (x3)'], ['E', 'interact'], ['X', 'walk'], ['R', 'become a wave · again to return'], ['G', 'ray arm · strike fires'], ['L', 'laboratory'], ['H', 'hide this']],
  gamepad: [['L stick', 'move'], ['R stick', 'look'], ['LB / L3', 'sprint'], ['A', 'jump · climb'], ['B', 'dodge'], ['R3', 'crouch'], ['X / RT', 'strike (x3)'], ['Y', 'interact'], ['Back / ◀', 'become a wave'], ['▶', 'ray arm · strike fires'], ['D-pad', 'zoom']],
  touch: [['Left thumb', 'move — push past the ring to sprint'], ['Right thumb', 'look · pinch to zoom'], ['Buttons', 'strike, jump, dodge, crouch'], ['Wave', 'become light · tap again to return'], ['Ray', 'ray arm · Strike fires'], ['Top-right ×3', 'laboratory']],
};

export class Hud {
  constructor(root) {
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    this.root = root;
    root.innerHTML = `
      <div class="uw-health"><i></i></div>
      <div class="uw-status"><div class="uw-status-name"></div><div class="uw-bar"><i></i></div></div>
      <div class="uw-toast"></div>
      <div class="uw-prompt"><span class="uw-key">E</span><span class="uw-prompt-text"></span></div>
      <div class="uw-hints"></div>
      <div class="uw-corner"></div>
      <div class="uw-veil"><div class="uw-title">THE UNWRITTEN</div><div class="uw-rule"></div><div class="uw-sub">reconstructing</div></div>`;
    const $ = (s) => root.querySelector(s);
    this.veil = $('.uw-veil'); this.sub = $('.uw-sub'); this.prompt = $('.uw-prompt'); this.promptText = $('.uw-prompt-text'); this.key = $('.uw-key');
    this.status = $('.uw-status'); this.statusName = $('.uw-status-name'); this.bar = $('.uw-bar i'); this.toastEl = $('.uw-toast'); this.hints = $('.uw-hints');
    this.health = $('.uw-health i'); this.corner = $('.uw-corner');
    this.device = ''; this.hintsOn = false; this._toastT = 0; this._promptOn = false;
  }

  /** Title card over the live scene, then gone. */
  reveal() {
    this.sub.textContent = 'Genesis Build 001 · The First Stratum';
    this.veil.classList.add('clear');
    setTimeout(() => this.veil.classList.add('gone'), 3600);
    setTimeout(() => { this.veil.style.display = 'none'; }, 5400);
  }

  setDevice(d) {
    if (d === this.device) return; this.device = d;
    this.key.textContent = d === 'gamepad' ? 'Y' : d === 'touch' ? '●' : 'E';
    this.hints.innerHTML = (HINTS[d] || HINTS.keyboard).map(([k, v]) => `<div><span>${k}</span>${v}</div>`).join('');
  }
  showHints(on) { this.hintsOn = on; this.hints.classList.toggle('on', on); }

  setPrompt(text) {
    const on = !!text;
    if (on) this.promptText.textContent = text;
    if (on !== this._promptOn) { this._promptOn = on; this.prompt.classList.toggle('on', on); }
  }
  setStatus(name, frac) {
    const on = !!name; this.status.classList.toggle('on', on);
    if (on) { this.statusName.textContent = name; this.bar.style.width = `${Math.max(0, Math.min(1, frac)) * 100}%`; }
  }
  setHealth(frac) { this.health.style.width = `${Math.max(0, Math.min(1, frac)) * 100}%`; }
  toast(title, text, seconds = 6) {
    this.toastEl.innerHTML = `<b>${title}</b>${text}`; this.toastEl.classList.add('on');
    clearTimeout(this._toastT); this._toastT = setTimeout(() => this.toastEl.classList.remove('on'), seconds * 1000);
  }
}
