// The one number on this boat that matters: how long, and how far. Owner: fitzgerald.
// Reads G.trip (voyage.js). Calm at sea, amber when you ought to start walking, red when you ought to be running.
import { G, W, on, emit } from './state.js';
import { toast, menu, mark, report } from './hud.js';
import { crossing, ranking } from './away.js';
import * as people from './people.js';
import * as base from './base.js';
let V = {}; import('./voyage.js').then((m) => { V = m; }).catch(() => {});
import { aboard } from './rope.js';
let el, a, b, c, edge, curtain, news = null, first = true;
export const PLACE = { fair: 'Funfair', caravans: 'Caravans', yard: 'Freight yard', hotel: 'Grand Hotel' };
const mk = (t, k, p) => { const e = document.createElement(t); if (k) e.className = k; p.append(e); return e; };
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const list = (n) => (n.length < 2 ? n[0] || '' : `${n.slice(0, -1).join(', ')} and ${n.at(-1)}`);
export function init() {
  if (el) return; const st = document.createElement('style');
  st.textContent = `#trip{position:fixed;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);z-index:4;pointer-events:none;display:none;align-items:center;gap:14px;padding:5px 18px 7px;background:#14303a;color:#f2ead6;border-radius:4px;box-shadow:inset 0 0 0 2px #f2ead633,0 5px 12px #0008;font:600 19px/1.05 "Barlow Condensed","Arial Narrow",sans-serif}
#trip.on{display:flex}#trip b{font:400 34px/1 "Saira Stencil One","Arial Black",sans-serif;font-variant-numeric:tabular-nums;letter-spacing:.01em}#trip span{display:block}#trip i{font-style:normal;display:block;font-size:16px;opacity:.85}
#trip.warn{background:#efb23a;color:#14303a}#trip.run{background:#d2431f;color:#fff}#trip.run b{animation:tick .5s steps(2) infinite}@keyframes tick{50%{opacity:.55}}
#shout{position:fixed;left:50%;top:auto;bottom:150px;transform:translateX(-50%);z-index:4;pointer-events:none;font:400 clamp(38px,5vw,64px)/.9 "Saira Stencil One","Arial Black",sans-serif;color:#fff;text-shadow:0 5px 0 #14303a,0 0 50px #14303a88;opacity:0;transition:opacity .25s;text-align:center;white-space:nowrap}#shout.on{opacity:1}
#hud.tripped #goal{top:calc(max(10px,env(safe-area-inset-top)) + 58px)}#hud.tripped #bossbar{top:calc(max(10px,env(safe-area-inset-top)) + 62px)}.phone #trip{top:calc(max(12px,env(safe-area-inset-top)) + 86px);left:8px;transform:none}.phone #goal{top:calc(max(12px,env(safe-area-inset-top)) + 144px)!important}`;
  document.head.append(st); el = mk('div', '', document.body); el.id = 'trip'; el.setAttribute('role', 'timer'); b = mk('b', '', el); const w = mk('div', '', el); a = mk('span', '', w); c = mk('i', '', w); edge = mk('div', '', document.body); edge.id = 'shout'; document.getElementById('hud')?.classList.add('tripped');
  on('left', ({ missed = [] }) => { const n = missed.filter((m) => m.kind === 'bot').map((m) => m.name), me = missed.includes(G.player); if (me) toast('They went without you', 6); else if (n.length) toast(`Left behind: ${list(n)}. ${n.length > 1 ? 'Their doors hang' : 'That door hangs'} open`, 7); else if (!first) toast('Everybody made it', 4); first = false; });
  on('horn', ({ by }) => { if (by && by !== G.player) toast(`${by.name} pulled the horn`, 6); });
  on('captainOverboard', () => toast('The Captain has left the ship', 7));
  on('bossDied', ({ id }) => { if (id === 'captain') setTimeout(() => toast('The horn is anybody\'s now. Everybody heard', 6), 2600); });
  on('rope', ({ actor, by }) => { if (actor === G.player) toast(`${by.name} threw you a rope`, 6); });
  on('docked', ({ place }) => { if (!first) toast(`${PLACE[place] || 'Land'}. Two minutes`, 4); });
  const last = ({ rank } = {}) => { rank = rank?.length ? rank : ranking(W, [G.player, ...G.bots].filter((q) => q && aboard(q) && !q.left)); emit('ranked', { rank }); menu({ title: 'Last stop', note: 'Whoever is aboard walks off with what is in their cabin.', items: rank.slice(0, 8).map((r, i) => ({ t: `${i + 1}. ${r.name || r.actor?.name || 'You'}`, c: String(Math.round(r.score ?? r.worth ?? 0)), run: () => false })), close: 'Sail again' }); };
  on('season', last); on('lastStop', last);
  curtain = mk('div', '', document.body); curtain.style.cssText = 'position:fixed;inset:0;background:#060c14;opacity:0;pointer-events:none;transition:opacity .7s;z-index:3';
  on('arriving', () => { curtain.style.opacity = 0; }); on('docked', () => { curtain.style.opacity = 0; if (news && G.mode === 'play') { const p = G.player; p.hidden = true; for (const e of G.enemies) if (e.foe === p) e.foe = null; report({ title: 'It came back for you', lines: news.map((l) => ({ when: '', what: l.s, bad: l.bad })), close: 'Get aboard' }, () => { p.hidden = false; }); } news = null; });
}
/** Left on the sand with nothing to do but wait: skip it, and hear what they did to your cabin meanwhile. */
export const canWait = () => { const T = G.trip, p = G.player; return T?.phase === 'sea' && !aboard(p) && T.gap > 60 && T.left > 6 && !G.enemies.some((e) => !e.dead && !e.hidden && e.team !== p.team && (e.kind !== 'bot' || e.foe === p) && Math.hypot(e.x - p.x, e.z - p.z) < 9); };
export function wait() {
  if (!canWait() || news) return 'Not now'; news = crossing(W, G.player, G.bots.filter((q) => aboard(q) && !q.dead), people, base.collapse, Math.round(G.t)); curtain.style.opacity = 1; setTimeout(() => V.skip?.(0.1), 800); return true;
}
/** Seconds you need from here to the ramp at a run. */
const runTime = (p) => (Math.hypot(p.x * 0.7, Math.max(0, -p.z - 9)) + 4) / 6.2;
let was = '', wasOn = null;
export function update() {
  const T = G.trip, p = G.player; if (!el) return; const live = !!T && !!p && (G.mode === 'play' || G.mode === 'menu'); el.classList.toggle('on', live); if (!live) { edge.classList.remove('on'); return; }
  const on = aboard(p); if (on !== wasOn) { if (on && ['horn', 'leaving'].includes(T.phase) && !p.dead) { const near = G.bots.filter((q) => aboard(q) && !q.dead).sort((q, r) => Math.hypot(q.x - p.x, q.z - p.z) - Math.hypot(r.x - p.x, r.z - p.z))[0]; if (near) setTimeout(() => people.speak(near, 'aboard'), 900); } wasOn = on; }
  const far = Math.max(0, Math.round(Math.hypot(p.x * 0.7, Math.max(0, -p.z - 9)))), left = Math.max(0, T.left || 0); let n = mmss(left), l1 = '', l2 = '', cls = '';
  if (T.phase === 'docked') {
    const clocked = T.captain !== false, spare = left + (clocked ? 20 : 0) - runTime(p); l1 = clocked ? 'to the horn' : left > 85 ? 'until anybody can pull the horn' : 'at most. The cord is anybody\'s'; if (!clocked && left > 85) n = mmss(left - 85);
    l2 = on ? PLACE[T.place] || '' : `${far} m to the ramp`; if (!on) cls = spare < 6 ? 'run' : spare < 16 ? 'warn' : '';
  } else if (T.phase === 'horn' || T.phase === 'leaving') { l1 = on ? 'Aboard' : T.phase === 'horn' ? 'Last call' : 'The ramp is up'; l2 = on ? (T.by ? `${T.by.name || 'You'} pulled it` : 'Ramp is closing') : `${far} m to the ramp`; cls = on ? '' : 'run'; if (T.phase === 'leaving') n = on ? 'Off' : 'Gone'; if (T.apart && !on) { l1 = 'They went without you'; l2 = 'It comes back for you'; } }
  else if (on) { l1 = 'to the next stop'; l2 = `Stop ${(T.stop ?? 0) + 2 > 8 ? 8 : (T.stop ?? 0) + 2} of 8`; }
  else { l1 = 'until it comes back'; l2 = 'Stay near the light'; cls = 'warn'; }
  const sig = n + l1 + l2 + cls; if (sig !== was) { was = sig; b.textContent = n; a.textContent = l1; c.textContent = l2; el.className = 'on ' + cls; }
  const shout = !on && T.phase === 'horn' ? 'RUN' : ''; if (shout && edge.textContent !== shout) edge.textContent = shout; edge.classList.toggle('on', !!shout && (G.t < 1.6 || (T.total - T.left) < 1.6));
  if (!on && !T.apart) mark('ramp', 0, 4.5, -4, 'Ramp'); else mark('ramp');
}
