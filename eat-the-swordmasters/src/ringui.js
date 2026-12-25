// Every panel and strip that belongs to the ring. ringside.js decides; this draws. The styles are here too, so index.html stays small.
import * as I from './input.js';
import { live } from './sofa.js';
import { can, give } from './files.js';
import { MASTERS, BLADES, TECHS, LESSONS, ENEMIES, HUNTER } from './data.js';
import { INKCOL, RIGS } from './rigs.js';
import { phrase, match, fusesOf } from './ring.js';
import { TRIAL, shelf, startOf } from './trials.js';
import { ODDS, giftName, giftDesc, isMaster } from './table.js';
import { pack, unpack } from './replay.js';
import { PAPERS, BORDERS, SHAPES, copyText, copyPicture } from './album.js';
import { nameOf } from './ringside.js';
import { GLY } from './growui.js';
import { spare } from './menu.js';
import { Places } from './frontplaces.js';
import { them, face } from './menuheld.js';
const NS = 'http://www.w3.org/2000/svg',
  $ = (id) => document.getElementById(id),
  hex = (n) => '#' + (n >>> 0).toString(16).padStart(6, '0'),
  cap = (s) => s[0].toUpperCase() + s.slice(1);
export const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
export const el = (t, c, s) => {
  const e = document.createElement(t);
  if (c) e.className = c;
  if (s != null) e.textContent = s;
  return e;
};
const ICON = {
  play: 'M12 6l28 18-28 18z', pause: 'M12 7h8v34h-8zM28 7h8v34h-8z', back: 'M32 8L16 24l16 16zM12 8v32', on: 'M16 8l16 16-16 16zM36 8v32',
  photo: 'M6 14h10l4-6h8l4 6h10v26H6zM24 19a8 8 0 1 0 .1 0',
  reed: 'M10 44V26q0-10 8-14l4-8 2 8q10 4 8 16l-6 8v8M24 14l18 4-18 2M20 14h1', toad: 'M6 36q-2-16 8-20 0-8 6-6 4 0 4 5 0-5 4-5 6-2 6 6 10 4 8 20zM12 28q12 8 24 0M18 15h1M30 15h1',
  abbot: 'M24 42C6 42 6 14 24 6c18 8 18 36 0 36zM24 6v36M14 14l6 26M34 14l-6 26', cook: 'M8 20h32l-3 20H11zM4 20h40M16 14q-4-4 0-8M24 14q-4-4 0-8M32 14q-4-4 0-8',
  thread: 'M16 6a6 6 0 1 0 .1 0M32 6a6 6 0 1 1-.1 0M8 42q0-20 8-22t8 22q0-22 8-22t8 22', puppet: 'M24 16a6 6 0 1 0 .1 0M14 30h20v12H14zM10 4l8 26M38 4l-8 26M24 2v12',
  lamp: 'M16 14h16l4 8-4 18H16l-4-18zM24 4v10M24 20q6 6 0 14-6-8 0-14z', moth: 'M24 10v32M24 18Q10 2 4 14t18 14M24 18Q38 2 44 14T26 28M24 30q-12 0-14 10M24 30q12 0 14 10M20 8l-4-6M28 8l4-6',
  first: 'M12 44V6h6v20h14v18M18 34h14M12 6l6-4', pell: 'M8 42L34 14M12 44l26-28M30 10l10 10M36 6l6 6', hat: 'M4 36h40M12 36V14h24v22',
}; // prettier-ignore
export function icon(k) {
  const s = document.createElementNS(NS, 'svg'),
    p = document.createElementNS(NS, 'path');
  s.setAttribute('viewBox', '0 0 48 48');
  s.setAttribute('aria-hidden', 'true');
  p.setAttribute('d', ICON[k] || GLY[k] || ICON.hat);
  s.append(p);
  return s;
}
const PIP = { gold: 'a blow you can parry', red: 'a red one', feint: 'a pretend one', shot: 'something thrown', wave: 'a ring', zone: 'red marks on the ground' }; // prettier-ignore
export const pips = (L) => {
  const b = el('span', 'phr');
  L.forEach((k) => b.append(el('i', k)));
  b.setAttribute('aria-label', L.map((k) => PIP[k]).join(', then '));
  return b;
};
const marks = (L) => {
  const b = el('span', 'mks');
  L.forEach((v) => b.append(el('i', v ? 'on' : '')));
  b.setAttribute('aria-label', `${L.filter(Boolean).length} of 3 marks`);
  return b;
};
const CSS = `
.phr{display:inline-flex;gap:5px;align-items:center;vertical-align:middle}.phr i{width:16px;height:16px;border-radius:50%;background:var(--gold);border:3px solid var(--ink);flex:none}.phr .red{border-radius:0;background:var(--red);rotate:45deg;scale:.86;margin:0 2px}.phr .feint{background:none;border-style:dashed}.phr .shot{width:11px;height:11px}.phr .wave{background:none;border-color:#d89400;box-shadow:inset 0 0 0 3px var(--cream),0 0 0 2px var(--ink)}.phr .zone{border-radius:0;background:var(--red);height:9px;width:18px;border-width:2px}

.mks{display:inline-flex;gap:4px}.mks i{width:15px;height:15px;border:3px solid var(--ink);rotate:45deg;background:#fff}.mks .on{background:var(--gold)}
#tape{opacity:.999;position:fixed;z-index:21;left:50%;transform:translateX(-50%);bottom:clamp(8px,2vh,18px);width:min(900px,calc(100vw - 20px));background:var(--ink);color:var(--cream);padding:9px 14px 11px;display:grid;gap:5px}#tape .tp-n{position:absolute;left:0;bottom:100%;background:var(--cream);color:var(--ink);font-size:20px;padding:4px 14px 8px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tape.peek{width:auto;display:flex;align-items:center;gap:14px;background:none;padding:0;left:auto;right:20px;transform:none}#tape.peek .tp-n{position:static}#tape.peek .tpb{background:var(--ink);padding:0 18px}
.tp-r{display:flex;align-items:center;gap:4px;flex-wrap:wrap}.tpb{min-height:44px;min-width:44px;padding:0 11px;font-weight:700;font-size:15px;display:inline-flex;align-items:center;gap:8px;justify-content:center;color:var(--cream)}.tpb:hover,.tpb:focus-visible{background:var(--red)}.tpb svg{width:22px;height:22px;fill:currentColor;stroke:currentColor;stroke-width:3;stroke-linejoin:round}.tp-t{margin-left:auto;font-weight:700;font-size:15px;font-variant-numeric:tabular-nums;padding:0 8px}
.tp-l{position:relative;height:30px}.tp-l input{position:absolute;inset:0;width:100%;height:30px;margin:0;accent-color:var(--gold);cursor:pointer;opacity:1;background:none;-webkit-appearance:none;appearance:none}.tp-l input::-webkit-slider-runnable-track{height:6px;background:color-mix(in srgb,var(--cream) 38%,transparent)}.tp-l input::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:28px;margin-top:-11px;background:var(--cream);border:0;border-radius:0}.tp-l input::-moz-range-track{height:6px;background:color-mix(in srgb,var(--cream) 38%,transparent)}.tp-l input::-moz-range-thumb{width:14px;height:28px;background:var(--cream);border:0;border-radius:0}.tp-k{position:absolute;left:7px;right:7px;top:0;bottom:0}.tp-k i{position:absolute;width:3px;margin-left:-1px;bottom:19px;height:7px;background:var(--gold)}.tp-k .hurt{background:var(--red);bottom:auto;top:19px;height:7px}.tp-k .slip{background:#7de3ff}.tp-k .break,.tp-k .kneel,.tp-k .dead,.tp-k .phase{height:11px;width:5px;background:#fff}
body[data-tape] :is(.tb,#t-pause,#boss,#free,#nub,#prog){visibility:hidden}body[data-tape=on] #ban,body[data-panel=ph] #tape{display:none}body[data-tape]:not([data-view=fight]) :is(#hud,#floats,#chain){visibility:hidden}
body[data-drill] :is(#boss,#prog,#vit,#t-pause){visibility:hidden}
.bub{position:fixed;z-index:9;left:0;top:0;pointer-events:none;background:var(--cream);border:4px solid var(--ink);padding:7px 14px 9px;font-weight:650;font-size:17px;line-height:1.2;max-width:min(270px,60vw);animation:pop .16s cubic-bezier(.2,1.6,.5,1)}
#toast{position:fixed;z-index:46;left:50%;top:clamp(12px,8vh,70px);transform:translateX(-50%);background:var(--gold);color:var(--ink);padding:10px 18px 12px;font-weight:650;font-size:16.5px;line-height:1.3;max-width:min(560px,calc(100vw - 24px));box-shadow:inset 0 0 0 3px var(--gold),inset 0 0 0 5px var(--ink)}
#duo{position:fixed;z-index:10;left:0;right:0;top:clamp(12px,2.4vw,24px);display:flex;justify-content:space-between;padding:0 clamp(12px,2.4vw,30px);pointer-events:none}#duo div{width:min(400px,40vw);display:grid;gap:5px}#duo i,#duo u{display:block;height:24px;background:var(--ink);padding:4px;position:relative}#duo i::after{content:'';display:block;height:100%;background:#7a3bd0;width:calc(100%*var(--v,1))}#duo .dh1 i::after{background:#23c7c0;margin-left:auto}#duo u{height:13px;width:70%;padding:3px}#duo u::after{content:'';display:block;height:100%;background:var(--gold);width:calc(100%*var(--v,0))}#duo .dh1 u{margin-left:auto}#duo .dh1 u::after{margin-left:auto}#duo span{display:flex;gap:6px}#duo .dh1 span{justify-content:flex-end}#duo em{width:17px;height:17px;border:4px solid var(--ink);border-radius:50%;background:var(--cream)}#duo em.on{background:var(--red)}body[data-two] :is(#ouch,#vit,#boss,#prog){visibility:hidden}
#gst{position:absolute;bottom:0;height:100%;width:4px;background:#fff;top:0}
@media(max-width:760px){#tape{padding:7px 8px 8px}.tpb{padding:0 9px;font-size:14.5px}.tp-t{font-size:13.5px;padding:0 4px}}
@media(max-height:480px){#tape .tp-n{font-size:16px}}
@media(prefers-reduced-motion:reduce){.bub{animation:none}}
`;
export class Panels {
  constructor(R) {
    this.R = R;
    const s = el('style');
    s.textContent = CSS;
    document.head.append(s);
    const p = el('section', 'panel');
    p.id = 'ph';
    p.innerHTML = '<div class="in"><div class="st"></div><div class="opts"></div></div>';
    document.body.append(p);
    this.tab = 'duel';
    this.pick = { foes: [], blade: null, techs: null, mut: null, lesson: {}, hard: 1, rude: 0 };
    this.seen = {};
  }
  get c() {
    return this.R.c;
  }
  q(id, s) {
    return $(id).querySelector(s);
  }
  btn(c, t, f, o = {}) {
    const b = el('button', c, t);
    b.onclick = (e) => {
      this.c.A.play(o.snd || 'ui');
      f(e);
    };
    if (o.on != null) b.setAttribute('aria-pressed', !!o.on);
    if (o.first) b.dataset.first = 1;
    return b;
  }
  // ------------------------------------------------------------ the ring itself. `rg`, `bk` and `rt` are pages like any other (menu.js)
  get m() {
    return this.c.menu();
  }
  // once, the first time one of them is wanted
  add() {
    const m = this.m;
    if (m.S.rg) return;
    this.places = new Places(m, { still: this.c.still });
    const out = () => this.places.out(),
      page = (id, f) => (box, tab, a) => {
        const b = el('div', 'lastring');
        b.id = id;
        box.append(b);
        f(b, tab, a);
      };
    m.add('rg', {
      name: 'The ring',
      tabs: () => [['duel', 'Duel'], ['trials', 'Trials'], ['table', 'The long table'], ['two', 'Two people']].filter(([k]) => k === 'duel' || this.R.has(k)).map(([id, name]) => ({ id, name })),
      field: 'sun', leaf: (tab) => (tab === 'table' ? spare() : 'half'), out, view: (k, tab) => this['view_' + tab](k),
      body: page('rg', (b, tab) => {
        this.tab = tab;
        this.R.via = tab === 'table' ? 'longtable' : 'ring';
        this['tab_' + tab](b);
      }),
    }); // prettier-ignore
    m.add('bk', { name: 'The book of fights', sub: () => (this.R.book.fights.length ? `${this.R.book.fights.length} kept` : ''), field: 'sea', out, view: (k) => this.view_book(k), body: page('bk', (b) => this.pages(b)) }); // prettier-ignore
    m.add('rt', {
      name: (T) => (T.n ? `Course ${T.n + 1}` : 'Sit down'),
      sub: (t, T) => `${T.p.hp} of ${T.p.max} health`,
      field: 'gold', hold: 1, esc: 'Leave the table for now', out,
      back: () => (this.R.leave(), true),
      view: (k, t, T) => this.view_course(k, T),
      body: page('rt', (b, t, T) => this.course(b, T)),
    }); // prettier-ignore
  }
  open(tab) {
    const R = this.R,
      g = R.g;
    if (!R.met().length) return;
    if (tab === 'drill') return R.yard.open(this.pick.foes[0]);
    if (tab) this.tab = tab;
    else if (R.isNew && ['trials', 'table', 'two'].includes(R.isNew)) this.tab = R.isNew;
    R.isNew = null;
    if (!this.pick.foes.length) this.pick.foes = [g.pref.foe && R.met().includes(g.pref.foe) ? g.pref.foe : R.met()[0]].filter(Boolean); // prettier-ignore
    this.add();
    const to = this.tab === 'duel' || R.has(this.tab) ? this.tab : 'duel';
    this.m.on && this.m.top.id === 'rg' ? this.m.to(to) : this.m.open('rg', null, to);
  }
  shut() {
    this.c.show(null);
  }
  // redraw without losing your place
  redo(f) {
    f();
    this.m.draw();
    this.m.seen(document.activeElement);
  }
  body() {
    const F = this.R.found(),
      P = this.pick;
    if (!F.blades.includes(P.blade)) P.blade = this.c.led().blade;
    P.techs = (P.techs || F.techs).filter((k) => F.techs.includes(k));
    if (!P.techs.includes('cut')) P.techs.unshift('cut');
    P.mut = Object.fromEntries(Object.keys(P.mut || {}).filter((k) => F.muts.some((m) => m.id === k)).map((k) => [k, 1])); // prettier-ignore
    P.lesson = Object.fromEntries(Object.keys(P.lesson || {}).filter((k) => F.lessons.includes(k)).map((k) => [k, 1])); // prettier-ignore
    const m = (this.c.led().mast || {})[P.blade] || {};
    return { blade: P.blade, know: m.lv || 0, form: m.form || 0, techs: P.techs.slice(), tech: P.techs[P.techs.length - 1], mut: { ...P.mut }, lesson: { ...P.lesson }, fork: { ...P.fork } }; // prettier-ignore
  }
  // some names, any of which may be on. id: what they are called among themselves, for the keys
  chips(id, L, on, f, c = 'setnames') {
    const g = el('div', c);
    for (const [k, n, d] of L) {
      const b = this.m.bind(el('button', '', n), id + k, () => this.redo(() => ((this.tellK = d), f(k))), { on: on(k) });
      if (d) b.title = d;
      g.append(b);
    }
    return g;
  }
  swords(id, F, on, f) {
    return this.chips(id, F.map((k) => [k, BLADES[k].name.replace(/^The /, ''), BLADES[k].desc]), on, f); // prettier-ignore
  }
  sec(t, ...k) {
    const s = el('section');
    s.append(this.m.h(t), ...k.filter(Boolean));
    return s;
  }
  // along the bottom of the page, where a thumb is: go, and what there is to say about it
  foot(B, say, ...W) {
    const w = this.m.words(...W),
      p = el('p', 'mnote', say);
    w.classList.add('heldbig', 'laststay');
    p.setAttribute('aria-live', 'polite');
    if (say) w.append(p);
    B.append(w);
  }
  go(t, f, o) {
    return this.m.word('go', t, f, { first: 1, id: 'rg-go', ...o });
  }
  tab_duel(B) {
    const R = this.R,
      P = this.pick,
      F = R.found(),
      p = this.body(),
      m = this.m,
      n = Object.keys(P.mut).length,
      many = P.foes.length,
      f = fusesOf(P.mut),
      h = match(p),
      flip = (o) => (k) => (o[k] ? delete o[k] : (o[k] = 1));
    const T = m.tiles(
      ...R.met().map((k) => {
        const b = m.tile('w_' + k, nameOf(k), icon(k), () => this.redo(() => {
          const i = P.foes.indexOf(k);
          i < 0 ? P.foes.push(k) : P.foes.splice(i, 1);
          if (P.foes.length > 4) P.foes.shift();
        }), { on: P.foes.includes(k) }); // prettier-ignore
        b.style.setProperty('--fc', hex(INKCOL[k] ?? 0xffc400));
        b.classList.add('col');
        if (!R.spared(k)) b.title = 'from memory';
        return b;
      }),
    );
    B.append(
      this.sec('Who', T, many > 1 ? el('p', 'mnote', 'All of them, at once.') : null),
      this.sec('How', this.chips('h_', [[0, 'Gently'], [1, 'Properly'], [2, 'All the way']], (k) => P.hard === k, (k) => (P.hard = k), 'setseg'),
        many > 1 ? this.chips('r_', [[0, 'They take turns'], [1, 'Nobody waits']], (k) => P.rude === k, (k) => (P.rude = k), 'setseg') : null),
      this.sec('Your sword', this.swords('b_', F.blades, (k) => P.blade === k, (k) => (P.blade = k))),
      F.techs.length > 1 ? this.sec('Your arts', this.chips('t_', F.techs.map((k) => [k, TECHS[k].name, TECHS[k].desc]), (k) => P.techs.includes(k), (k) => {
        if (k === 'cut') return;
        P.techs = P.techs.includes(k) ? P.techs.filter((q) => q !== k) : [...P.techs, k];
      })) : '',
      F.lessons.length ? this.sec('What you were taught', this.chips('l_', F.lessons.map((k) => [k, LESSONS[k].name, LESSONS[k].desc]), (k) => P.lesson[k], flip(P.lesson))) : '',
      F.muts.length ? this.sec('What you have grown', this.chips('m_', F.muts.map((q) => [q.id, q.name, q.desc]), (k) => P.mut[k], flip(P.mut))) : el('p', 'mnote', 'What you grow on the stair can be worn here too, once you have grown it.'),
      m.line(m.btn('yard', 'Practice', () => R.yard.open(P.foes[0]), { c: 'setalt' })),
    ); // prettier-ignore
    const say = !many ? 'Pick somebody.' : this.tellK && this.tellK.length ? this.tellK : `${n ? `${n} grown${f ? `, ${f} of them grown together` : ''}. ` : ''}${h > 0.2 ? 'They will bring as much as you do.' : 'One sword each, and nothing else.'}`; // prettier-ignore
    this.tellK = null;
    this.foot(B, say, this.go('Step in', () => {
      R.set({ pref: { ...R.g.pref, foe: P.foes[0] } });
      R.duel({ foes: P.foes.slice(), p, hard: P.hard, rude: P.rude });
    }, { no: !many })); // prettier-ignore
  }
  // the two of you in the ring, or whoever you are pointing at
  view_duel(k) {
    const P = this.pick,
      w = k && k.startsWith('w_') && k.slice(2);
    if (w && RIGS[w] && !P.foes.includes(w)) return them(w);
    const f = w && P.foes.includes(w) ? w : P.foes[0];
    return { ...this.places.view('duel', RIGS[f] ? f : null), blade: P.blade, key: 'duel' + P.blade };
  }
  // everything they know that can be asked for by itself
  list(k) {
    const d = k === 'pell' ? HUNTER : MASTERS[k] || ENEMIES[k];
    return d.strings.map((s, i) => ({ s, i })).filter(({ s }) => !s.c && !s.opener && !s.steps.some((q) => q.light && !q.shape && s.steps.length === 1)); // prettier-ignore
  }
  tab_trials(B) {
    const R = this.R,
      m = this.m,
      S = shelf(R.g.got, R.met()),
      all = S.flatMap((r) => r.L),
      cur = this.tri && all.find((q) => q.t.id === this.tri && q.open) ? this.tri : (all.find((q) => q.open && !q.marks[0]) || S[0].L[0]).t.id, // prettier-ignore
      box = el('div', 'lasttris'),
      say = el('div', 'lastsay stay'),
      G = el('div', 'lasttide');
    this.tri = cur;
    for (const r of S) {
      if (!r.open) {
        const prev = S[S.indexOf(r) - 1];
        if (prev.open) box.append(this.sec(r.name, el('p', 'mnote', prev.left === 1 ? `One more from ${prev.name} and this is hung up.` : `${cap(['no', 'one', 'two', 'three'][prev.left])} more from ${prev.name} and this is hung up.`))); // prettier-ignore
        continue;
      }
      box.append(
        this.sec(
          r.name,
          m.rows(
            ...r.L.map(({ t, marks: mk, open, who }) => {
              const b = m.row('t_' + t.id, t.name, open ? '' : `Needs ${who.map((k) => (R.met().includes(k) ? '' : 'somebody you have not met')).filter((v, i, A) => v && A.indexOf(v) === i)[0] || ''}`, open ? marks(mk) : null, () => this.redo(() => (this.tri = t.id)), { on: t.id === cur, no: !open }); // prettier-ignore
              b.disabled = !open;
              return b;
            }),
          ),
        ),
      );
    }
    const t = TRIAL[cur],
      got = R.g.got[cur] || [0, 0, 0],
      best = R.book.best[cur],
      ml = el('div', 'lastmarks');
    t.marks.forEach((k, i) => {
      const p = el('p');
      p.append(marks([got[i]]), k[0]);
      ml.append(p);
    });
    say.append(
      el('b', '', t.name),
      el('p', '', t.say),
      ml,
      m.line(
        this.go('Step in', () => R.trial(cur)),
        best && this.chips('g', [['', 'With your best']], () => R.g.pref.ghost !== 0, () => R.set({ pref: { ...R.g.pref, ghost: R.g.pref.ghost === 0 ? 1 : 0 } })),
      ),
    ); // prettier-ignore
    G.append(box, say);
    B.append(G);
  }
  view_trials() {
    const k = whoIn(startOf(this.tri || 'five'));
    return k ? them(k) : this.places.view('trials');
  }
  tab_table(B) {
    const R = this.R,
      T = R.meal,
      t = R.g.table,
      F = R.found(),
      P = this.pick,
      m = this.m;
    if (!F.blades.includes(P.blade)) P.blade = this.c.led().blade;
    B.append(el('p', 'lead', 'It goes on until you cannot get up. Every course somebody new sits down, and something about the table is not quite right.')); // prettier-ignore
    B.append(
      t.best
        ? m.facts(m.fact(t.best, `${t.best === 1 ? 'course' : 'courses'}, with ${(BLADES[t.blade] || BLADES.drowned).name}`), t.last != null && t.last !== t.best && m.fact(t.last, 'last time')) // prettier-ignore
        : this.sec('Your best', el('p', '', 'Nobody has laid you a place yet.')),
    );
    if (T) {
      B.append(this.sec('Where you were', el('p', '', `${T.n} ${T.n === 1 ? 'course' : 'courses'} in, ${T.p.hp} of ${T.p.max} health. Your chair has been kept.`))); // prettier-ignore
      this.foot(B, '', this.go('Go back in', () => R.c.wipe(() => R.cards(T))), m.word('leave', 'Leave it', () => this.redo(() => R.set({ table: { ...t, at: null, best: Math.max(t.best || 0, T.n), blade: T.n > (t.best || 0) ? T.p.blade : t.blade } })), { c: 'setsmall' })); // prettier-ignore
    } else {
      B.append(this.sec('Bring one sword', this.swords('b_', F.blades, (k) => P.blade === k, (k) => (P.blade = k)))); // prettier-ignore
      this.foot(
        B,
        'You start with one cut. Everything else is on the table.',
        this.go('Sit down', () => R.sitDown(P.blade)),
      );
    }
  }
  view_table() {
    const b = this.pick.blade || this.c.led().blade;
    return { ...this.places.view('table'), blade: b, key: 'table' + b };
  }
  tab_two(B) {
    this.R.duo.setup(B, this);
  }
  view_two() {
    const v = this.places.view('two'),
      [a, b] = this.R.duo.blade;
    if (b && v.set.twin.bl !== b) v.set.twin.setBlade(b);
    return a ? { ...v, blade: a, key: 'two' + a } : v;
  }
  // ------------------------------------------------------------ the long table, between courses
  table(T) {
    this.add();
    this.m.open('rt', T);
  }
  course(B, T) {
    const n = T.n + 1,
      odd = T.odd.map((q) => ODDS[q[0]].name.toLowerCase()),
      L = el('div', 'mslabs'),
      what = (c, t, b, d) => {
        const e = el('div', 'lastgift ' + c);
        e.append(el('i', '', t), el('strong', '', b), el('span', '', d));
        return e;
      };
    L.id = 'rtc';
    if (odd.length || T.gone) B.append(el('p', 'mnote', [odd.length && `Still true: ${odd.join(', ')}`, T.gone && `Cleared away: ${ODDS[T.gone].name.toLowerCase()}`].filter(Boolean).join('. ') + '.')); // prettier-ignore
    T.cards.forEach((cd, i) => {
      const flat = [...new Set(cd.foes.flat())],
        M = flat.filter((k) => MASTERS[k] || k === 'pell'),
        o = ODDS[cd.odd],
        count = cd.foes.length,
        who = M.length ? M.map(nameOf).join(' and ') : [...new Set(flat.map((k) => (ENEMIES[k.split(/[:^]/)[0]] || { name: 'Something' }).name))].join(', '), // prettier-ignore
        b = this.m.slab(
          'c' + i, M[0] ? icon(M[0]) : face(flat[0].split(/[:^]/)[0]), who,
          [
            !M.length || !isMaster(n) ? (count === 1 ? 'All at once.' : `In ${['', 'one', 'two', 'three', 'four'][count]} lots${flat.some((k) => /:/.test(k)) ? ', and one of them wears a crown' : ''}.`) : null,
            o.id !== 'none' && what('odd', o.once ? 'This course' : 'From now on', o.name, o.desc),
            what('', 'You get', giftName(cd.gift), giftDesc(cd.gift)),
          ],
          () => this.m.on && this.R.takeCard(T, i),
          { first: !i, snd: 'ok', col: hex(INKCOL[M[0]] ?? [0x7fe0cf, 0xffd36b, 0xff9f86][i % 3]) },
        ); // prettier-ignore
      b.classList.add('crs');
      L.append(b);
    });
    B.append(L);
  }
  // whoever would be sitting down opposite
  view_course(k, T) {
    const v = this.places.view('table'),
      cd = T.cards[k && k[0] === 'c' ? +k[1] : 0] || T.cards[0],
      L = [...new Set(cd.foes.flat().map((q) => q.split(/[:^]/)[0]))].filter((q) => RIGS[q]).slice(0, 3);
    v.set.with(L.map((q, i) => [q, ...[[1.9, 0.9, -1.1], [-1.5, -2.4, 0.7], [2.6, -2.2, -0.9]][i]]), this.m.stand.scene); // prettier-ignore
    return { ...v, blade: T.p.blade, wide: 5.4, key: 'table' + T.p.blade };
  }
  // ------------------------------------------------------------ how it went
  // the page is the same one a hunt gets (menuover.js), with whoever is left standing in the clear part of it
  result(o) {
    const R = this.R,
      { f, r } = o;
    const name = o.table ? (o.table.rec && o.table.n ? 'Your longest yet' : 'You got down') : f.k === 'trial' ? f.name : f.k === 'try' ? (o.won ? (o.beat ? 'Better than they did' : 'You did it too') : 'Not this time') : o.won ? 'Yours' : 'Theirs'; // prettier-ignore
    let lead = o.line || '',
      who = o.line ? o.who : null;
    if (o.table) lead = `${cap(num(o.table.n))} ${o.table.n === 1 ? 'course' : 'courses'}.${!o.table.rec ? ` Your best is ${o.table.was}.` : o.table.was ? ` It was ${o.table.was}.` : ''} Somebody puts a cloth over the rest.`; // prettier-ignore
    if (f.k === 'trial' && !o.won) ((lead = R.c.sim().why === 'late' ? 'Too long.' : R.c.sim().why === 'short' ? 'They went down, but not the way it asks.' : f.sub), (who = null)); // prettier-ignore
    const big = [[mmss(r.t), 'on the clock', o.best ? 'Your best so far. It will be there next time, making every move' : '']];
    if (o.table) big.unshift([o.table.n, o.table.n === 1 ? 'course' : 'courses']);
    big.push([r.hurt ? Math.round(r.hurt) : 'Never', r.hurt ? 'hurt for' : 'hurt']);
    if (r.streak > 2) big.push([r.streak, 'parries in a row']);
    else if (r.parry) big.push([r.parry, r.parry === 1 ? 'parry' : 'parries']);
    if (f.k === 'try' && f.best) big.push([mmss(f.best.r.t / 60), 'is what they took', f.best.r.hurt ? `And were hurt for ${f.best.r.hurt}` : 'And were never hurt']); // prettier-ignore
    const go = [],
      more = [],
      nx = f.k === 'trial' && o.won ? R.nextTrial(f.id) : null;
    if (nx) go.push(['next', `Next: ${nx.name}`, () => R.trial(nx.id)]);
    if (o.table) go.push(['again', 'Sit down again', () => R.sitDown(o.table.T.p.blade)]);
    else go.push(['again', 'Again', () => R.again(), { quick: 1 }]);
    if (f.k === 'duel') more.push(['other', 'Somebody else, or another sword', () => ((R.reopen = 'duel'), R.leave())]);
    if (o.d && R.has('book')) {
      more.push(['watch', 'Watch it', () => R.watch(o.d, { name: f.name, back: () => (R.on = f, R.c.wipe(() => R.leave())) })]); // prettier-ignore
      more.push(['keep', 'Keep it', () => {
        const b = document.querySelector('#mn-b [data-k=keep]');
        b.disabled = true;
        b.textContent = R.album && keepIt(R, o.d, f.name) ? 'In the book' : 'Until you leave';
      }]); // prettier-ignore
    }
    go.push(['back', 'Back', () => R.leave()]);
    this.c.went({ name, sub: o.more || (f.k === 'duel' ? f.name : f.k === 'trial' ? 'A trial' : ''), lead, who, world: 1, big: big.slice(0, 4), marks: o.marks && o.marks.map((q) => [q.t, q.on, q.nu]), go, more, back: () => R.leave() }); // prettier-ignore
    const ln = document.querySelector('#mn-b .heldsaid');
    if (who && ln) this.c.tale.tell([{ el: ln, who, text: ln.textContent, wait: 0.25 }], () => 0);
  }
  two(o) {
    this.c.went({
      name: o.head, sub: o.score, lead: o.line, world: 1, back: () => this.R.leave(),
      go: [['again', 'Again', o.again, { quick: 1 }], ['swords', 'Different swords', () => (this.R.leave(), (this.R.reopen = 'two'))], ['back', 'Back', () => this.R.leave()]],
    }); // prettier-ignore
  }
  // ------------------------------------------------------------ the book
  openBook(msg) {
    this.R.via = 'fights';
    this.add();
    this.m.on && this.m.top.id === 'bk' ? this.m.draw() : this.m.open('bk');
    if (msg) this.tell(msg);
  }
  view_book(k) {
    const f = k && /^[fr]\d/.test(k) && this.R.book[k[0] === 'f' ? 'fights' : 'recent'][parseInt(k.slice(1), 10)],
      q = f && unpack(f.code),
      w = q && !q.sorry && whoIn(q.s);
    return w ? them(w) : this.places.view('book');
  }
  pages(B) {
    const R = this.R,
      K = R.book,
      m = this.m,
      sb = (k, t, f) => m.btn(k, t, f, { c: 'setalt' });
    const row = (f, i, kept) => {
      const d = el('div', 'lastfgt'),
        id = (kept ? 'f' : 'r') + i,
        L = el('div');
      L.append(el('b', '', f.name), el('span', '', `${f.won ? 'Won' : 'Lost'}, ${mmss((f.t || 0) / 60)}, ${f.hurt ? `hurt for ${f.hurt}` : 'never hurt'}`)); // prettier-ignore
      const use = (g) => () => {
        const q = unpack(f.code);
        q.sorry ? this.tell(q.sorry, 1) : g(q);
      };
      d.append(
        L,
        m.line(
          sb(id + 'w', 'Watch', use((q) => R.watch(q, { name: f.name }))),
          sb(id + 't', 'Try it', use((q) => R.attempt(q, f.name))),
          sb(id + 'c', 'Copy', async () => {
            const ok = await copyText(f.code);
            if (ok) return this.tell(`Copied. ${f.code.length} letters. Whoever pastes it into their book can watch this, or try it.`);
            ta.value = f.code;
            ta.focus();
            ta.select();
            this.tell('It would not copy by itself. It is all in the box now: copy it from there.');
          }),
          can() &&
            sb(id + 'f', 'Save a file', async () =>
              this.tell((await give('eat-the-swordmasters-fight.txt', f.code, 'Copy it instead: it is the same thing.')) || 'You have it. Paste what is in it into any book.'),
            ),
          kept
            ? sb(id + 'k', 'Tear out', () => (K.fights.splice(K.fights.indexOf(f), 1), R.keep(), this.openBook()))
            : sb(id + 'k', 'Keep', () => (K.recent.splice(K.recent.indexOf(f), 1), K.fights.unshift(f), (K.fights.length = Math.min(K.fights.length, 30)), R.keep(), this.openBook())),
        ),
      ); // prettier-ignore
      return d;
    };
    const none = (t) => el('p', '', t);
    const code = el('div', 'lastcode'),
      ta = el('textarea');
    ta.placeholder = 'Paste a fight here';
    ta.setAttribute('aria-label', 'Paste a fight here');
    ta.spellcheck = false;
    ta.onkeydown = (e) => e.code !== 'Escape' && e.stopPropagation(); // letters here are letters
    const read = (g) => () => {
      const q = unpack(ta.value);
      if (q.sorry) return this.tell(q.sorry, 1);
      g(q);
    };
    code.append(
      ta,
      m.btn('watch', 'Watch it', read((q) => R.watch(q, { name: titleOf(q) }))),
      m.btn('beat', 'Try to beat it', read((q) => R.attempt(q, titleOf(q)))),
    ); // prettier-ignore
    this.ms = el('p', 'msg');
    this.ms.setAttribute('role', 'status');
    B.append(
      this.sec('Kept', ...(K.fights.length ? K.fights.map((f, i) => row(f, i, 1)) : [none('Nothing yet. Anything below can be kept.')])), // prettier-ignore
      this.sec('Lately', ...(K.recent.length ? K.recent.map((f, i) => row(f, i, 0)) : [none('The next fight you have will be written down here.')])), // prettier-ignore
      ...(K.pics.length ? [this.sec('Pictures', this.thumbs(K))] : []),
      this.sec('Somebody else’s', code, this.ms),
      el('p', 'mnote', 'A fight is kept as what was pressed, so it is short enough to send. If the rules change later, old ones may stop agreeing with themselves. You will be told.'), // prettier-ignore
    );
  }
  thumbs(K) {
    const g = el('div', 'lastpics');
    K.pics.forEach((p, i) => {
      const f = el('figure'),
        im = new Image();
      im.src = p.src;
      im.alt = p.title || 'A picture';
      f.append(im, this.m.btn('p' + i, 'Take down', () => (K.pics.splice(K.pics.indexOf(p), 1), this.R.keep(), this.R.c.shore().build(), this.openBook()), { c: 'setalt' })); // prettier-ignore
      g.append(f);
    });
    return g;
  }
  tell(t, bad) {
    if (!this.ms) return this.toast(t);
    this.ms.className = 'msg' + (bad ? ' bad' : '');
    this.ms.textContent = t;
    this.ms.scrollIntoView({ block: 'nearest' });
    this.c.say(t);
  }
  sorry(t) {
    this.m.on && this.m.top.id === 'bk' ? this.tell(t, 1) : this.toast(t);
  }
  toast(t) {
    let e = $('toast');
    if (e) e.remove();
    e = el('div', '', t);
    e.id = 'toast';
    e.setAttribute('role', 'status');
    document.body.append(e);
    clearTimeout(this.tt);
    this.tt = setTimeout(() => e.remove(), 4200);
  }
  // ------------------------------------------------------------ in a fight
  clear() {
    for (const k of ['coach', 'dril', 'gst']) {
      const e = $(k);
      if (e) e.remove();
    }
    (this.bubs || []).forEach((b) => b.e.remove());
    this.bubs = [];
    delete document.body.dataset.drill;
  }
  bubble(who, text, T = 1.7) {
    if (!who || !text) return;
    this.bubs = this.bubs || [];
    const old = this.bubs.find((b) => b.who === who);
    if (old) (old.e.remove(), this.bubs.splice(this.bubs.indexOf(old), 1));
    const e = el('div', 'bub', text);
    document.body.append(e);
    this.bubs.push({ e, who, T });
  }
  frame(dt) {
    const f = this.R.on;
    if (f && f.k === 'drill') this.R.yard.frame();
    if (f && f.ghost) {
      let g = $('gst');
      const e = f.ghost.hp(),
        bar = $('boss-f');
      if (!g && bar) {
        g = el('div');
        g.id = 'gst';
        bar.parentElement.style.position = bar.parentElement.style.position || 'relative';
        bar.parentElement.append(g);
      }
      if (g) g.style.left = `${(e ? Math.max(0, e.hp / e.max) : 0) * 100}%`;
    }
    const B = this.bubs || [],
      bar = $('dril'),
      top = B.length && bar ? bar.getBoundingClientRect().bottom + 6 : 6; // under what is written along the top
    for (let i = B.length - 1; i >= 0; i--) {
      const b = B[i];
      if ((b.T -= dt) <= 0 || b.who.st === 'dead') {
        b.e.remove();
        B.splice(i, 1);
        continue;
      }
      const p = this.c.proj(b.who.x, 3.7, b.who.z),
        w = b.e.offsetWidth,
        h = b.e.offsetHeight;
      b.e.style.transform = `translate(${Math.max(6, Math.min(innerWidth - w - 6, p[0] - w / 2))}px,${Math.max(top, p[1] - h)}px)`;
    }
  }
  // ------------------------------------------------------------ composing a picture
  photo(A) {
    const st = this.q('ph', '.st'),
      O = this.q('ph', '.opts'),
      cv = el('canvas');
    this.pcv = cv;
    this.A = A;
    st.replaceChildren(cv);
    const o = A.o,
      ch = () => ((A.dirty = 1), draw());
    const sw = el('div', 'sw');
    const draw = () => {
      sw.replaceChildren(
        ...PAPERS.map((p) => {
          const b = this.btn('', null, () => ((o.paper = p.id), ch()), { on: o.paper === p.id });
          b.setAttribute('aria-label', p.name);
          b.title = p.name;
          (p.L ? [...p.L, p.spot] : [0xfff0c9, 0x18b0a4, 0x5b2a9d, 0xff3b2f]).forEach((c) => {
            const i = el('i');
            i.style.background = hex(c);
            b.append(i);
          });
          return b;
        }),
      );
      const seg = (L, k) => {
        const g = el('div', 'setnames');
        L.forEach((s) => g.append(this.btn('', s.name, () => ((o[k] = s.id), ch()), { on: o[k] === s.id })));
        return g;
      };
      bd.replaceChildren(el('h3', '', 'Edge'), seg(BORDERS, 'border'));
      sh.replaceChildren(el('h3', '', 'Shape'), seg(SHAPES, 'shape'));
    };
    const pa = el('div'),
      bd = el('div'),
      sh = el('div'),
      tt = el('div'),
      mv = el('div'),
      inp = el('input');
    pa.append(el('h3', '', 'Paper and ink'), sw);
    Object.assign(inp, { type: 'text', maxLength: 34, value: o.title, placeholder: 'No title' });
    inp.setAttribute('aria-label', 'Title');
    inp.oninput = () => ((o.title = inp.value), (A.dirty = 1));
    tt.append(el('h3', '', 'Title'), inp);
    const mr = el('div', 'setnames'),
      tilt = (d) => A.move({ roll: Math.round((A.k.roll + d) * 100) / 100 });
    const ib = (t, n, f) => {
      const b = this.btn('', t, f);
      b.setAttribute('aria-label', n);
      return b;
    };
    mr.append(
      ib('‹ Before', 'One step back', () => A.step(-1)), ib('After ›', 'One step on', () => A.step(1)),
      ib('Nearer', 'Nearer', () => A.move({ zoom: 0.88 })), ib('Further', 'Further', () => A.move({ zoom: 1.14 })),
      ib('Tilt left', 'Tilt left', () => tilt(-0.05)), ib('Tilt right', 'Tilt right', () => tilt(0.05)),
      ib('Start over', 'Start over', () => (Object.assign(A.k, A.home), (A.dirty = 1))),
    ); // prettier-ignore
    mv.append(el('h3', '', 'The moment'), mr, live(el('p', 'mnote'), () => ({ touch: 'Drag to walk round it. Two fingers to slide and come closer.', kb: 'Drag to walk round it, right drag to slide, wheel to come closer.', pad: `${I.picOf(I.feel.stick ? 17 : 18)} to walk round it, and with ${I.picOf(4)} held, to slide. ${I.picOf(7)} comes closer and ${I.picOf(6)} goes back.` })[this.c.device()])); // prettier-ignore
    const row = el('div', 'mline');
    row.append(
      this.btn('mbtn', 'Print it', () => this.printed(), { first: 1, snd: 'ok' }),
      this.btn('mbtn setalt', 'Back', () => A.close()),
    );
    O.replaceChildren(el('h2', 'd', 'Make a picture'), row, mv, pa, bd, sh, tt);
    O.scrollTop = 0;
    draw();
    // walking about in it
    const P = new Map();
    let pinch = 0;
    st.onpointerdown = (e) => {
      if (A.shot) return;
      I.holdOn(st, e.pointerId);
      P.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button });
    };
    st.onpointermove = (e) => {
      const a = P.get(e.pointerId);
      if (!a || A.shot) return;
      const dx = e.clientX - a.x,
        dy = e.clientY - a.y;
      a.x = e.clientX;
      a.y = e.clientY;
      if (P.size > 1) {
        const [u, v] = [...P.values()],
          l = Math.hypot(u.x - v.x, u.y - v.y);
        if (pinch) A.move({ zoom: pinch / l });
        pinch = l;
        A.move({ slide: [dx / 2, dy / 2] });
      } else A.move(a.b === 2 || e.shiftKey ? { slide: [dx, dy] } : { turn: [dx, dy] });
    };
    st.onpointerup = st.onpointercancel = (e) => (P.delete(e.pointerId), (pinch = 0));
    st.onwheel = (e) => !A.shot && A.move({ zoom: Math.exp(e.deltaY * 0.001) });
    st.oncontextmenu = (e) => {
      // the finished one keeps the browser's own menu, which is how it is kept
      if (!A.shot) e.preventDefault();
      e.stopPropagation();
    };
    const go = () => A.on && (A.preview(cv), (this.pt = 1));
    this.pgo = go;
  }
  photoFrame() {
    if (this.pgo) this.pgo();
  }
  printed() {
    const A = this.A,
      s = A.take(),
      st = this.q('ph', '.st'),
      O = this.q('ph', '.opts'),
      im = new Image();
    im.src = s.src;
    im.alt = s.title || 'A picture of a fight';
    st.replaceChildren(im);
    const ms = live(el('p', 'say'), () =>
      ({ touch: 'Press and hold the picture to keep it.', kb: 'Right click the picture to save it or copy it.', pad: 'Hang it up and it will be on the shore. To save it as a file takes a mouse.' })[this.c.device()]); // prettier-ignore
    const hang = this.btn('mbtn', 'Hang it up', () => {
      delete ms.dataset.paf;
      const ok = A.hang();
      hang.disabled = true;
      hang.textContent = ok ? 'On the line' : 'Until you leave';
      ms.textContent = ok ? 'There is a small one on the line now, down on the shore.' : 'It is on the line, but this page cannot keep things once it is closed.';
    }, { first: 1, snd: 'ok' }); // prettier-ignore
    const cp = this.btn('mbtn setalt', 'Copy it', async () => {
      const r = await copyPicture(s.cv, s.src);
      delete ms.dataset.paf;
      ms.textContent = r === 'yes' ? 'Copied. Paste it anywhere.' : r === 'page' ? 'Copied, the old way. It will paste into a letter or a document, but not into everything. If it does not, use the picture itself.' : 'It would not copy. Hold or right click the picture itself, and keep it from there.'; // prettier-ignore
    });
    const sv =
      can() &&
      this.btn('mbtn setalt', 'Save it', async () => {
        const b = Uint8Array.from(atob(s.src.split(',')[1]), (q) => q.charCodeAt(0)),
          r = await give(
            'eat-the-swordmasters.png',
            new Blob([b], { type: 'image/png' }),
            'Copy it, or hold or right click the picture itself.',
          );
        ms.textContent = r === '' ? 'You have it.' : r || 'Hold or right click the picture itself, and keep it from there.';
      });
    const row = el('div', 'mline');
    row.append(
      hang,
      ...(sv ? [sv] : []),
      cp,
      this.btn('mbtn setalt', 'Change it', () => this.photoBack()),
    );
    O.replaceChildren(
      el('h2', 'd', s.title || 'Printed'),
      ms,
      row,
      el('p', 'mnote', sv ? 'The picture is the real thing, full size.' : 'This page is not allowed to hand you a file, so there is no save button. The picture is the real thing, full size.'), // prettier-ignore
      this.btn('mbtn setalt', 'Done', () => ((A.shot = null), A.close())),
    );
    this.c.A.play('charge');
    this.c.say('Printed');
  }
  photoBack() {
    this.A.shot = null;
    this.A.dirty = 1;
    this.photo(this.A);
  }
}
export function keepIt(R, d, name) {
  const B = R.book;
  const code = pack(d);
  if (B.fights.some((f) => f.code === code)) return true;
  B.fights.unshift({ name, code, won: d.r.won, t: d.r.t, hurt: d.r.hurt });
  B.fights.length = Math.min(B.fights.length, 30);
  return R.keep();
}
// somebody with a name who is in it, if there is anybody
const whoIn = (s) =>
  (s.k === 'r' ? s.foes.flat().map((q) => q.split(/[:^]/)[0]) : [s.a[0]]).find((k) => (MASTERS[k] || k === 'pell') && RIGS[k]);
export function titleOf(d) {
  const s = d.s;
  if (s.k === 'm') return MASTERS[s.a[0]] ? MASTERS[s.a[0]].name : 'Nobody';
  if (s.k === 'w') return 'A room on the stair';
  if (s.id && TRIAL[s.id]) return TRIAL[s.id].name;
  const M = s.foes.flat().filter((k) => MASTERS[k] || k === 'pell');
  return s.tw && s.tw.deep ? `The long table, course ${s.tw.deep}` : M.length ? M.map(nameOf).join(', ') : 'A fight';
}
const num = (n) => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n); // prettier-ignore
