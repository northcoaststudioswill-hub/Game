// The page you read when you come back.
import { on } from './state.js';
import { setPanel } from './player.js';
import { sfx } from './audio.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const clock = (t) => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const long = (ms) => { const m = Math.round(ms / 60e3), h = Math.floor(m / 60), d = Math.floor(h / 24); return d > 1 ? `${d} days` : h > 1 ? `${h} hours` : h === 1 ? 'an hour' : `${m} minutes`; };
const BOSS = { splicer: 'the Splicer', counterweight: 'Counterweight' }, DOOR = { d1: 'the Cradle door', d2: 'the Winch door', d3: 'the Dish door', d4: 'the Bulkhead door', d5: 'the Yard door', g1: 'the Splicer gate' };
const line = (n) => (n.kind === 'gift' ? `${n.name} sheltered at your reactor and left ${n.n} coolant.` : n.kind === 'death' ? `${n.name} died${n.text ? ': ' + n.text : ''}. Their echo is still fighting.` : n.kind === 'boss' ? `${n.name || 'Somebody'} brought down ${BOSS[n.id] || n.id}.` : n.kind === 'opened' ? `${n.name || 'Somebody'} opened ${DOOR[n.id] || 'a door'}.` : `${n.name} welded ${DOOR[n.id] || 'a door'} shut.`);

let news = null;                                         // the open report's list of other people; the network may answer after the page is up
function fill(list) { news.replaceChildren(); if (!list?.length) return; news.append(el('h3', '', 'Other people on the moon')); const ul = el('ul', 'c-log'); for (const n of list) { const li = el('li'); li.append(el('time', '', clock(n.t)), el('span', '', line(n))); ul.append(li); } news.append(ul); }
on('store:news', (list) => { if (news?.isConnected) fill(list); });

export function showReport(r) {
  const host = document.getElementById('panel'); if (!r || !host) return false;
  const b = r.base, page = el('section', 'c-report'); page.setAttribute('role', 'dialog'); page.setAttribute('aria-label', 'While you were away');
  page.append(el('p', 'c-run', `Station log, ${clock(r.from)} to ${clock(r.to)}`), el('h2', '', `${long(r.gone)[0].toUpperCase() + long(r.gone).slice(1)} late`));
  let head = 'You hold no site yet. Build a reactor and this log will have something to say.';
  if (b) head = !b.raids ? `No raids. ${b.dry ? 'The reactor went cold.' : 'The reactor is still running.'}` : `${b.raids === 1 ? 'One raid' : b.raids + ' raids'}. ${b.kills ? `Your sentry stopped ${b.kills}.` : 'No sentry answered.'} ${b.lost ? `You lost ${b.lost === 1 ? 'one piece' : b.lost + ' pieces'}.` : 'Everything is still standing.'}`;
  page.append(el('p', 'c-head', head));
  // the trace: one pen line across the absence, a spike at each entry
  const cv = el('canvas', 'c-trace'); cv.width = 640; cv.height = 84; const g = cv.getContext('2d');
  if (g) {
    const marks = r.log.map((l) => ({ x: (l.at - r.from) / Math.max(1, r.to - r.from) * 620 + 10, big: /Raid|lost|failed/.test(l.text) }));
    g.strokeStyle = 'rgba(38,120,104,.25)'; g.lineWidth = 1; for (let x = 0; x < 640; x += 16) { g.beginPath(); g.moveTo(x + .5, 0); g.lineTo(x + .5, 84); g.stroke(); }
    g.strokeStyle = '#101417'; g.lineWidth = 1.6; g.beginPath();
    for (let x = 0; x <= 640; x += 2) { let y = 56 + Math.sin(x * .31) * 1.4 + Math.sin(x * .073) * 2; for (const m of marks) { const d = Math.abs(x - m.x); if (d < 12) y -= Math.cos(d / 12 * 1.57) * (m.big ? 40 : 16) * (x % 4 ? 1 : .35); } x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.fillStyle = '#d8431f'; for (const m of marks) if (m.big) g.fillRect(m.x - 1, 70, 2, 10);
  }
  page.append(cv);
  if (r.log.length) { const ol = el('ol', 'c-log'); for (const l of r.log) { const li = el('li'); li.append(el('time', '', clock(l.at)), el('span', '', l.text)); ol.append(li); } page.append(ol); }
  news = el('div'); fill(r.news); page.append(news);
  if (r.scrapOut) page.append(el('p', 'c-foot', `${r.scrapOut} of your scrap is still out there, in the hands of ${r.echoes === 1 ? 'one of you' : r.echoes + ' of you'}.`));
  if (b && b.fuel < 6) page.append(el('p', 'c-foot c-red', b.dry ? 'Reactor cold, site failing. Bring coolant.' : `Reactor fuel for ${Math.floor(b.fuel)} more hours.`));
  const go = el('button', 'c-tear', 'Tear it off');
  const close = () => { removeEventListener('keydown', key, true); page.classList.add('off'); sfx('paper'); setTimeout(() => page.remove(), 260); setPanel(false); };
  const key = (e) => { if (['Enter', 'Escape', 'Space', 'KeyE'].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); close(); } };
  go.onclick = close; page.append(go); host.append(page); setPanel(true); addEventListener('keydown', key, true); go.focus({ preventScroll: true });
  return true;
}
