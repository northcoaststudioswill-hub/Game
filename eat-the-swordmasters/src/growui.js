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
.pick.fuses{background:#fff;box-shadow:inset 0 0 0 5px var(--gold),inset 0 0 0 7px var(--ink),7px 7px 0 var(--ink)}
.pick.fuses .kin{border:0;background:var(--gold);padding:7px 9px;margin:auto 8px 0!important}
.pick.fuses .kin i{display:block;font-style:normal;margin-top:2px}
#reward .in.duo #rw{grid-template-columns:repeat(2,minmax(0,1fr));max-width:720px}
#rw-s{color:var(--cream);font-size:16px;margin-top:-14px}
#fuse{align-items:flex-end;justify-content:center;pointer-events:none}#fuse .in{pointer-events:auto;position:relative;background:var(--cream);width:min(680px,100%);padding:20px 26px 20px;display:grid;grid-template-columns:108px 1fr;column-gap:22px;row-gap:5px;align-items:center;box-shadow:inset 0 0 0 5px var(--gold),inset 0 0 0 8px var(--ink),8px 8px 0 var(--ink);animation:deal .4s cubic-bezier(.2,1.3,.4,1) both}
#fuse svg{width:108px;height:108px;grid-row:1/5;fill:none;stroke:var(--ink);stroke-width:4;stroke-linejoin:round;stroke-linecap:round;background:radial-gradient(circle,#fff4dc 2.1px,transparent 2.6px) 0 0/7px 7px,var(--fc);border:4px solid var(--ink);animation:fz .5s .1s cubic-bezier(.2,1.6,.4,1) both}
#fuse svg .mis{stroke:#fff;transform:translate(1.8px,1.5px)}#fuse h2{font-size:clamp(26px,4vw,40px)}#fuse p{font-size:17px}#fuse .btn{justify-self:start;margin-top:8px;min-height:44px}
@keyframes fz{from{transform:scale(.2) rotate(-25deg)}}
.dots{display:flex;gap:5px;margin:0 8px}.dots i{width:13px;height:13px;border:3px solid var(--ink);border-radius:50%}.dots i.on{background:var(--gold)}
#bl-g{grid-template-columns:repeat(3,minmax(0,1fr))}#blades{overflow:auto}#blades .in{margin:auto}.bw{display:flex;flex-direction:column;gap:9px}.bw .blade{flex:1;width:100%}.blade .teach{font-size:14px;margin-top:auto;padding-top:6px}
.formb{min-height:44px;background:var(--cream);box-shadow:inset 0 0 0 3px var(--ink);padding:7px 12px;font-weight:700;font-size:15px}.formb[aria-pressed=true]{background:var(--gold)}
#pz .sw{display:grid;gap:4px;padding-bottom:9px;border-bottom:3px solid var(--ink)}#pz .sw .dots{margin:2px 0}#pz .gr b::before{content:'';display:inline-block;width:11px;height:11px;background:var(--fc);border:2px solid var(--ink);margin-right:7px}
.bw:nth-child(3n+2) .pick{--pc:#ffd36b;--ac:#ff5fa8}.bw:nth-child(3n) .pick{--pc:#ff9f86;--ac:#fff4dc}.blade.pick.pick{gap:5px;animation:none;min-height:0}
@media(min-width:761px){#blades h2{font-size:38px}#blades .in{gap:14px}.blade.pick svg,.blade.pick:nth-child(n) svg{height:58px;padding:5px 0}.blade.pick.pick>span{font-size:15px;line-height:1.35}}
@media(max-width:760px){#bl-g{grid-template-columns:1fr}.kin,.dots{grid-column:2}.pick svg,.pick:nth-child(n) svg{grid-row:1/6}.kin{margin-top:2px!important}.dots{margin:0 6px}#fuse{padding:12px}#fuse .in{grid-template-columns:76px 1fr;padding:16px 18px;column-gap:14px}#fuse svg{width:76px;height:76px}#fuse p{font-size:16px}#reward .in{max-height:100%;overflow:auto;touch-action:pan-y;padding:0 8px 8px 0}body[data-panel=reward] #hud,body[data-panel=blades] #hud{opacity:0}}
@media(max-width:559px){#reward .in.duo #rw{grid-template-columns:1fr}}
@media(max-height:480px){body[data-panel=reward] #hud,body[data-panel=blades] #hud{opacity:0}#rw-s{margin-top:-6px}.kin{padding-top:4px}#fuse{padding:8px}#fuse .in{padding:12px 18px;grid-template-columns:76px 1fr auto}#fuse svg{width:70px;height:70px}#fuse .btn{grid-column:3;grid-row:1/5;margin:0}#fuse p{font-size:15px;line-height:1.3}#reward{padding:10px 18px}#reward h2{font-size:26px}}
@media(max-height:480px) and (min-width:560px){#rw{grid-template-columns:repeat(3,minmax(0,1fr))}#reward .pick{display:flex;flex-direction:column;padding:8px 6px 10px}#reward .pick svg,#reward .pick:nth-child(n) svg{width:100%;height:40px;min-height:0;padding:4px 0;border-right:0;border-bottom:3px solid var(--ink)}#reward .pick b{font-size:16px}#reward .pick>span{font-size:13.5px;line-height:1.28}.kin,.kin b{font-size:13px!important;line-height:1.25!important}.sty{display:none}.pick.fuses .kin{padding:4px 7px}#bl-g{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){#fuse .in,#fuse svg{animation:none}}`;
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
    s.append('With ', el('b', '', k.with), ' it becomes ', el('b', '', k.f.name), el('i', '', k.f.desc));
    L.push(s);
  } else if (k.goes) {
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
  $('fu-of').textContent =
    `${f.of.map((m) => F.mutation(m).name).join(' and ')}, grown together.${first ? ' You have never had this before.' : ''}`;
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

const dots = (lv) => {
  const d = el('div', 'dots');
  d.setAttribute('role', 'img');
  d.setAttribute('aria-label', `${lv} of 3 learned`);
  for (let i = 0; i < 3; i++) d.append(el('i', i < lv ? 'on' : ''));
  return d;
};
// under a sword on the card you pick it from. Returns the card in a wrapper, with a choice of form once it has two
export function bladeCard(b, k, has) {
  const w = el('div', 'bw'),
    q = has && H.teaches() && F.mastery(H.led().mast, k);
  w.append(b);
  if (!q) return w;
  b.append(dots(q.lv), el('span', 'teach', F.tell(H.led().mast, k)));
  if (q.second) w.append(formB(k));
  return w;
}
function formB(k) {
  const b = el('button', 'formb'),
    f = () => {
      const q = F.mastery(H.led().mast, k);
      b.setAttribute('aria-pressed', String(!!q.form));
      b.textContent = q.form ? `Second form: ${q.second.name}` : 'First form';
      b.title = q.second.desc;
    };
  b.onclick = () => {
    const m = structuredClone(H.led().mast || {});
    m[k].form = m[k].form ? 0 : 1;
    H.setLed({ mast: m });
    H.play('ui');
    H.armed(k);
    f();
  };
  f();
  return b;
}
const row = (name, desc, c, col) => {
  const d = el('div', c);
  if (col != null) d.style.setProperty('--fc', '#' + col.toString(16).padStart(6, '0'));
  d.append(el('b', '', name), el('span', '', desc));
  return d;
};
// the pause sheet: your sword and what it knows, then what you have become, then the rest
export function sheet(p, teach = true) {
  const L = [],
    B = BLADES[p.blade],
    q = teach && F.mastery(H.led().mast, p.blade),
    s = row(B.name, (q && q.form ? q.second.desc : B.desc) + (p.whet ? ` Sharpened ${p.whet} ${p.whet === 1 ? 'time' : 'times'}.` : ''), 'sw'); // prettier-ignore
  if (q) {
    s.append(dots(q.lv));
    q.known.forEach((m) => s.append(row(m.name, m.desc)));
    if (q.next) s.append(row('Next', F.tell(H.led().mast, p.blade).replace(/^It has taught you [^.]*\. /, '')));
    if (q.second) s.append(row(q.second.name, q.second.desc), formB(p.blade));
  }
  L.push(s);
  for (const f of F.FUSIONS)
    if (p.fus[f.id]) L.push(row(f.name, `${f.desc} (${f.of.map((m) => F.mutation(m).name).join(', ')})`, 'gr', f.col));
  return L;
}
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
export const mutRows = (p, kin = true) =>
  [...MUTATIONS, ...DEEP]
    .filter((m) => p.mut[m.id])
    .map((m) => {
      const k = !kin || F.spent(p, m.id) ? '' : F.kinship({ ...p, mut: { ...p.mut, [m.id]: 0 } }, m.id).goes;
      return row(m.name, m.desc + (k ? ` Would go with ${k}.` : ''));
    });
// what the larder says about all this
export function shelves() {
  const d = deeds(),
    n = { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five' },
    got = F.FUSIONS.filter((f) => D.get(d, 'fuse_' + f.id)),
    left = Object.keys(F.STYLES)
      .map((s) => [s, F.FUSIONS.filter((f) => f.style === s && !got.includes(f)).length])
      .filter(([, c]) => c),
    du = F.DUETS.filter((q) => D.get(d, 'duet_' + q.id));
  return {
    grown: [
      `What you have grown into: ${got.length} of ${F.FUSIONS.length}`,
      [
        ...got.map((f) => [f.name, `${f.of.map((m) => F.mutation(m).name).join(' and ')}. ${f.desc}`, 1]),
        ...left.map(([s, c]) => [`${n[c] || c} more`, F.STYLES[s].toLowerCase(), 0]),
      ],
    ],
    duets: [
      'One art after another',
      [
        ...du.map((q) => [q.name, `${q.of.map((k) => TECHS[k].name).join(' and ')}. ${q.desc}`, 1]),
        ...(du.length < F.DUETS.length ? [[`${F.DUETS.length - du.length} more`, du.length ? 'some arts know each other' : 'nobody has mentioned it', 0]] : []), // prettier-ignore
      ],
    ],
  };
}
