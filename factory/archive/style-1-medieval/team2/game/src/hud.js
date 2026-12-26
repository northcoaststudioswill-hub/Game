// HUD, panels, prompts, day-two report. Owner: Fitzgerald. Stand-in by Doyle.
import { G } from './state.js'; let el;
export function initHud() { el = document.createElement('div'); el.style.cssText = 'position:absolute;left:14px;top:14px;color:#d8412f;font:700 14px sans-serif'; document.getElementById('hud').append(el); }
export function updateHud(dt) { const p = G.player; const s = p ? `life ${Math.ceil(p.hp)}  wind ${Math.ceil(p.stam)}  burn ${Math.round(p.burn * 100)}  glass ${G.save.glass}` : ''; if (el.textContent !== s) el.textContent = s; }
