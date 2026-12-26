// The page you read when you come back.
import { G } from './state.js';
import { setPanel } from './player.js';
import { sfx } from './audio.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const clock = (t) => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const long = (ms) => { const m = Math.round(ms / 60e3), h = Math.floor(m / 60), d = Math.floor(h / 24); return d > 1 ? `${d} days` : h > 1 ? `${h} hours` : h === 1 ? 'an hour' : `${m} minutes`; };
const BOSS = { splicer: 'the Splicer', counterweight: 'Counterweight' }, DOOR = { d1: 'the Cradle door', d2: 'the Winch door', d3: 'the Dish door', d4: 'the Bulkhead door', d5: 'the Yard door', g1: 'the Splicer gate' };
const line = (n) => (n.kind === 'death' ? `${n.name} died${n.text ? ': ' + n.text : ''}. Their echo is still fighting.` : n.kind === 'boss' ? `${n.name || 'Somebody'} brought down ${BOSS[n.id] || n.id}.` : n.kind === 'opened' ? `${n.name || 'Somebody'} opened ${DOOR[n.id] || 'a door'}.` : `${n.name} welded ${DOOR[n.id] || 'a door'} shut.`);

export function showReport(r) {
  const host = document.getElementById('panel'); if (!r || !host) return false;
  const b = r.base, page = el('section', 'c-report'); page.setAttribute('role', 'dialog'); page.setAttribute('aria-label', 'While you were away');
  page.append(el('p', 'c-run', `Strip ${clock(r.from)} to ${clock(r.to)}`), el('h2', '', `${long(r.gone)[0].toUpperCase() + long(r.gone).slice(1)} late`));
  let head = 'Nobody has touched your things. You have none yet: a hearth would change that.';
  if (b) head = !b.raids ? `No raids. ${b.dry ? 'The hearth went out.' : 'The hearth is still burning.'}` : `${b.raids === 1 ? 'One raid' : b.raids + ' raids'}. ${b.kills ? `Your sentry stopped ${b.kills}.` : 'Nothing stood in their way.'} ${b.lost ? `You lost ${b.lost === 1 ? 'one piece' : b.lost + ' pieces'}.` : 'Everything is still standing.'}`;
  page.append(el('p', 'c-head', head));
  // the trace: one pen line across the absence, a spike at each entry
  const cv = el('canvas', 'c-trace'); cv.width = 640; cv.height = 84; const g = cv.getContext('2d');
  if (g) {
    const marks = r.log.map((l) => ({ x: (l.at - r.from) / Math.max(1, r.to - r.from) * 620 + 10, big: /Raid|fell|rotted/.test(l.text) }));
    g.strokeStyle = 'rgba(23,21,15,.16)'; g.lineWidth = 1; for (let x = 0; x < 640; x += 16) { g.beginPath(); g.moveTo(x + .5, 0); g.lineTo(x + .5, 84); g.stroke(); }
    g.strokeStyle = '#17150f'; g.lineWidth = 1.6; g.beginPath();
    for (let x = 0; x <= 640; x += 2) { let y = 56 + Math.sin(x * .31) * 1.4 + Math.sin(x * .073) * 2; for (const m of marks) { const d = Math.abs(x - m.x); if (d < 12) y -= Math.cos(d / 12 * 1.57) * (m.big ? 40 : 16) * (x % 4 ? 1 : .35); } x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.fillStyle = '#d8431f'; for (const m of marks) if (m.big) g.fillRect(m.x - 1, 70, 2, 10);
  }
  page.append(cv);
  if (r.log.length) { const ol = el('ol', 'c-log'); for (const l of r.log) { const li = el('li'); li.append(el('time', '', clock(l.at)), el('span', '', l.text)); ol.append(li); } page.append(ol); }
  if (r.news.length) { page.append(el('h3', '', 'Everybody else')); const ul = el('ul', 'c-log'); for (const n of r.news) { const li = el('li'); li.append(el('time', '', clock(n.t)), el('span', '', line(n))); ul.append(li); } page.append(ul); }
  if (r.scrapOut) page.append(el('p', 'c-foot', `${r.scrapOut} of your scrap is still out there, in the hands of ${r.echoes === 1 ? 'one of you' : r.echoes + ' of you'}.`));
  if (b && b.fuel < 6) page.append(el('p', 'c-foot c-red', b.dry ? 'The hearth is out and the walls are rotting. Bring coolant.' : `The hearth has ${Math.floor(b.fuel)} hours left.`));
  const go = el('button', 'c-tear', 'Tear it off');
  const close = () => { removeEventListener('keydown', key, true); page.classList.add('off'); sfx('paper'); setTimeout(() => page.remove(), 260); setPanel(false); };
  const key = (e) => { if (['Enter', 'Escape', 'Space', 'KeyE'].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); close(); } };
  go.onclick = close; page.append(go); host.append(page); setPanel(true); addEventListener('keydown', key, true); go.focus({ preventScroll: true });
  return true;
}
