// Owner: marchetti. Health is a waterline against hull draught marks. Stamina is a mooring line: slack when rested, taut when spent.
import { G, clamp } from './state.js';
const el = document.getElementById('hud');
let water, wave, rope, note;
export function init() {
  let marks = '';
  for (let i = 0; i <= 10; i++) marks += `<path d="M0 ${190 - i * 19}h${i % 5 ? 9 : 20}"/>` + (i % 2 ? '' : `<text x="26" y="${195 - i * 19}">${i}</text>`);
  el.innerHTML = `<svg id="draught" viewBox="0 0 74 190" role="img" aria-label="Health"><g stroke="currentColor" stroke-width="3" opacity=".9">${marks}</g><g fill="none" stroke="var(--amber)"><path id="wave" stroke-width="3"/></g></svg>
  <svg id="line" viewBox="0 0 360 60" role="img" aria-label="Stamina"><path d="M4 2V16M356 2V16" stroke="currentColor" stroke-width="5"/><path id="rope" fill="none" stroke="currentColor" stroke-width="3"/></svg>`;
  el.querySelectorAll('text').forEach((t) => { t.setAttribute('fill', 'currentColor'); t.setAttribute('font-size', '15'); });
  wave = el.querySelector('#wave'); rope = el.querySelector('#rope');
}
export function update() {
  el.hidden = G.mode === 'title'; if (el.hidden) return;
  const p = G.player, y = 190 - clamp(p.hp / p.maxHp) * 190, w = Math.sin(G.t * 2) * 2.5;
  wave.setAttribute('d', `M-8 ${y}q12 ${-5 - w} 24 0t24 0t24 0`);
  const s = p.stam / p.maxStam;
  rope.setAttribute('d', `M4 9Q180 ${9 + clamp(s) * 88} 356 9`);
  rope.setAttribute('stroke', s <= 0 ? 'var(--amber)' : 'currentColor');
}
export function toast(text, secs = 3) {}
export function hint(text) {}
