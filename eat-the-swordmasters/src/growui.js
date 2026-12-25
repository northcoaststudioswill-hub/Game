// The pages for what grows: cards that say what they would become, the moment two things fuse, arts that are ready to change,
// swords that remember, and what the larder keeps of it. main.js hands over what it needs in init().
import * as F from './forge.js';
import { BLADES, TECHS, MUTATIONS, DEEP } from './data.js';
import * as D from './deeds.js';
let H;
const el = (t, c, s) => {
  const e = document.createElement(t);
  if (c) e.className = c;
  if (s != null) e.textContent = s;
  return e;
};
export const GLY = {
  answer: 'M6 34q10-22 26-20M26 6l10 8-10 8M12 42l8-8M40 26v16h-14',
  root: 'M24 6v18M24 24q-14 2-16 18M24 24q14 2 16 18M24 24v18M16 32l-10-2M32 32l10-2',
  crust: 'M8 40q0-26 16-26t16 26zM18 40q0-14 6-14t6 14M14 18L10 8M24 14V4M34 18l4-10',
  gaff: 'M10 6v22a10 10 0 0 0 20 0v-6l-6 6M30 22l6 5M10 6h8M38 38l4 4',
  sac: 'M16 8h16M20 8q0 8-6 14-8 16 10 20 18-4 10-20-6-6-6-14M16 30q8 5 16 0',
  rote: 'M8 10h20M8 20h32M8 30h20M8 40h32M36 6l5 5-5 5',
  spit: 'M6 24q8-14 16 0-8 14-16 0zM26 24h4M34 24l10-5v10zM26 14l6-5M26 34l6 5',
  spite: 'M24 24l0-18M24 24l16-9M24 24l16 9M24 24v18M24 24L8 33M24 24L8 15M24 18a6 6 0 1 0 1 0',
  brood: 'M14 40q-8-8 0-16 8 8 0 16zM34 40q-8-8 0-16 8 8 0 16zM24 24q-9-9 0-18 9 9 0 18z',
  doting: 'M24 42Q6 28 10 16q6-10 14 0 8-10 14 0 4 12-14 26zM20 24a4 5 0 1 0 8 0 4 5 0 1 0-8 0',
  slack: 'M4 24h40M8 14h8M32 14h8M8 34h8M32 34h8M24 10a4 4 0 1 0 1 0M24 32a4 4 0 1 0 1 0',
  homesick: 'M38 12a16 16 0 1 0 2 18M38 12l2-8M38 12h-9M18 28l6-6 6 6v7H18z',
  famine: 'M24 6q-12 4-12 18t12 18q12-4 12-18T24 6zM16 18h16M15 25h18M17 32h14',
  queen: 'M24 4a6 6 0 1 0 1 0M24 16a7 7 0 1 0 1 0M24 28a8 8 0 1 0 1 0M12 40l-6 4M36 40l6 4',
  b_stub: 'M8 42l7-7M10 31l8 8M16 34l10-12 4 4-10 12zM29 18l3-3M34 12l3-3M39 7l3-3',
  b_oar: 'M7 43L29 19M29 19q-4-7 3-12 8-4 11 0 3 4-1 11-6 7-13 1M6 38l5 5',
  b_clapper: 'M7 41q2-12 12-16 8-3 10-9M29 16l5-5M25 13q0-9 9-9 10 1 9 11-2 8-10 7-8-1-8-9M4 38l7 6',
  b_reply: 'M5 43L41 7l-3 11L18 36M10 30l8 8M22 6h18v0M4 14h18v13H4zM4 14l9 7 9-7',
  b_question: 'M14 17q0-12 12-12t12 11q0 8-9 11-4 2-4 7M25 41a2 2 0 1 0 1 0',
  b_after: 'M7 42l6-6M10 33l6 6M15 34Q30 27 37 7M22 40Q37 33 44 13M33 12l4-5M40 18l4-5',
  cut: 'M10 38Q8 12 36 8 18 20 20 40z',
  reed: 'M6 42L42 6M30 6h12v12M10 26l8 0M22 38v-8',
  toad: 'M6 38q18-44 36 0M24 40V24M18 34l6 6 6-6',
  abbot: 'M24 6q12 2 12 24l5 6H7l5-6Q12 8 24 6zM20 40a4 4 0 0 0 8 0',
  thread: 'M12 40V20a6 8 0 1 1 10 0M26 40V24a6 8 0 1 1 12 0v16M12 30h26',
  cook: 'M8 22h32l-3 20H11zM16 14q-4-4 0-10M24 14q-4-4 0-10M32 14q-4-4 0-10',
  puppet: 'M10 8h28M24 4v8M12 8l4 22M36 8l-4 22M24 12v14M16 30h16v10H16z',
  lamp: 'M16 16h16l4 18H12zM18 16q6-14 12 0M24 22v7M20 40h8',
  horse: 'M34 8q-12-6-16 6-1 6 5 11 7 6 1 13-5 5-10 0-3-5 2-7M34 8l8 5-8 3M18 14l-6-3M18 20l-7 0M20 25l-6 4',
  pen: 'M10 26q0-16 14-16t12 14q-3-8-10-7t-7 9zM12 28q-4 14 14 12M30 34l12 8M42 42l-7-1',
  house: 'M8 22L24 8l16 14M12 20v14h24V20M20 34V25h8v9M14 34l-4 9M34 34l4 9M24 34v9',
  clay: 'M14 41q-9-12 2-20 4-4 1-11h14q-3 7 1 11 11 8 2 20zM15 27h18',
  clock: 'M24 9a16 16 0 1 0 .1 0M24 15v10l7 5M18 4h12',
  grower: 'M24 42V22M24 27Q10 27 10 12q14 0 14 15M24 22Q24 9 38 7q0 15-14 15M14 42h20',
  onion: 'M24 4q0 8-8 14-12 10 0 20 8 6 16 0 12-10 0-20-8-6-8-14zM24 15q-8 13 0 25M24 15q8 13 0 25',
  joiner: 'M5 13h25v22H5zM30 19h13v10H30M13 13v22M22 13v22',
  moth: 'M24 14v24M24 18Q8 2 6 20t18 10M24 18q16-16 18 2T24 30M20 8l4 6 4-6',
};
import { GLYPHS } from './widegrow.js';
Object.assign(GLY, GLYPHS);
const NS = 'http://www.w3.org/2000/svg';
// both drawings in one, one behind the other
export function both(a, b) {
  const s = H.glyph(a),
    q = H.glyph(b),
    mk = (from, tr) => {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('transform', tr);
      g.append(...from.childNodes);
      return g;
    };
  const A = mk(s, 'translate(-1 -2) scale(.72)'),
    B = mk(q, 'translate(15 14) scale(.72)');
  s.replaceChildren(A, B);
  s.classList.add('two');
  return s;
}
const CSS = `
.kin{display:block;font-size:14px!important;line-height:1.35;margin-top:auto!important;padding-top:7px;border-top:2px dashed color-mix(in srgb,var(--ink) 38%,transparent)}
.kin b{display:inline!important;font:700 14px/1.35 Familjen,system-ui,sans-serif!important}
@media(max-width:760px){.kin{grid-column:2}.kin{margin-top:2px!important}body[data-panel=reward] #hud{opacity:0}}
@media(max-height:480px){body[data-panel=reward] #hud{opacity:0}.kin{padding-top:4px}}
@media(max-height:480px) and (min-width:560px){.kin,.kin b{font-size:13px!important;line-height:1.25!important}}`;
export function init(h) {
  H = h;
  const st = el('style');
  st.textContent = CSS;
  document.head.append(st);
  const s = el('section', 'panel');
  s.id = 'fuse';
  s.innerHTML = '<div class="in"><h2 id="fu-n"></h2><p id="fu-of"></p><p id="fu-d"></p><button class="btn" id="fu-b" data-first>Good</button></div>'; // prettier-ignore
  document.getElementById('reward').after(s);
  const q = el('p');
  q.id = 'rw-s';
  document.getElementById('rw-t').after(q);
  q.hidden = true;
}
const deeds = () => D.fold(H.led().deeds || {}, (H.run() && H.run().deeds) || {});
export const seen = (k) => D.get(deeds(), k);
// for a tie between two fusions: whichever you have seen less of
export const history = () => {
  const d = deeds();
  return Object.fromEntries(F.FUSIONS.map((f) => [f.id, D.get(d, 'fuse_' + f.id)]));
};
// what goes on a mutation card under its description
export function dress(b, p, m) {
  const k = F.kinship(p, m.id);
  const L = [];
  if (k.f) {
    b.classList.add('fuses');
    const s = el('span', 'kin');
    s.append('With ', el('b', '', k.with), ' it becomes ', el('b', '', k.f.name), '. ', el('i', '', k.f.desc));
    L.push(s);
  } else if (k.goes && Object.keys(p.mut).length < 4) {
    // after that there is enough of you to be getting on with
    const s = el('span', 'kin');
    s.append('Would go with ' + k.goes);
    L.push(s);
  }
  b.append(...L);
}
// the moment itself. f: the fusion. then: carry on
export function reveal(f, then) {
  const $ = (id) => document.getElementById(id),
    first = !seen('fuse_' + f.id),
    b = $('fuse').firstElementChild;
  D.add(H.run().deeds, 'fuse_' + f.id);
  b.querySelector('svg')?.remove();
  b.prepend(both(...f.of));
  b.style.setProperty('--fc', '#' + f.col.toString(16).padStart(6, '0'));
  $('fu-n').textContent = f.name;
  $('fu-of').textContent = `${f.of.map((m) => F.mutation(m).name).join(' and ')}, grown together.${first ? ' New.' : ''}`;
  $('fu-d').textContent = f.desc;
  $('fu-b').onclick = () => {
    if (H.panel() !== 'fuse') return;
    H.play('ok');
    then();
  };
  H.show('fuse');
}
// shows any number of them, one after another
export const reveals = (L, then) => (L.length ? H.fused(L[0], () => reveals(L.slice(1), then)) : then());

// between the first form of a sword and the second
export function turnForm(k) {
  const m = structuredClone(H.led().mast || {});
  m[k].form = m[k].form ? 0 : 1;
  H.setLed({ mast: m });
  H.play('ui');
  H.armed(k);
}
const row = (name, desc, c, col) => {
  const d = el('div', c);
  if (col != null) d.style.setProperty('--fc', '#' + col.toString(16).padStart(6, '0'));
  d.append(el('b', '', name), el('span', '', desc));
  return d;
};
export function artRow(p, k, forks = true) {
  const f = F.forkOf(p, k),
    n = F.RIPE - ((p.fed || {})[k] || 0),
    o = p.techs.find((q) => F.duetOf(k, q)),
    d = o && F.duetOf(k, o);
  return row(
    F.artName(p, k),
    (f ? f.desc : TECHS[k].desc + (forks && F.FORKS[k] ? (n > 0 ? ` Use it ${n} more ${n === 1 ? 'time' : 'times'} and it will change.` : ' It is about to change.') : '')) + // prettier-ignore
      (d && forks ? (seen('duet_' + d.id) ? ` Straight after ${TECHS[o].name}: ${d.name}.` : ` It hums whenever you think of ${TECHS[o].name}.`) : ''), // prettier-ignore
  );
}
