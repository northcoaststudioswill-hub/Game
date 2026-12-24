// Being Pell, on the page. main.js makes one of these and calls it at a few named moments: build, event, step, hud, floor, chose, again, leave,
// skip, sheet, titled. While `on` is true the fight, the camera, the panels and the music are main.js's own, with a scabbard standing in for
// you. The rules are in pellsim.js and pellrun.js, the words in pelltalk.js, the bodies in pellrig.js, the pictures in pellscenes.js.
import * as THREE from 'three';
import * as PR from './pellrun.js';
import { PellSim, mendPell } from './pellsim.js';
import { DRAWS, FIND, FINDS, FOLD, FOLDS, FAMILY, MENDS, LASTS, KINDS, MODES } from './pelldata.js';
import * as T from './pelltalk.js';
import { PellRig, look } from './pellrig.js';
import { habits, NAME } from './pellslime.js';
import { make } from './pellsound.js';
import { PICS, standing } from './pellscenes.js';
import { PLACES } from './wideground.js';
import { homeground } from './ring.js';
import { MASTERS, FLOORS, DIFFS } from './data.js';
import { INKCOL } from './rigs.js';
import { TAU, clamp } from './gfx.js';
import './pellscore.js';
const $ = (id) => document.getElementById(id),
  { sin, cos, PI, min, max, random } = Math;
const el = (t, c, s) => {
  const e = document.createElement(t);
  if (c) e.className = c;
  if (s != null) e.textContent = s;
  return e;
};
const CSS = `
body[data-pellrun] #tech,body[data-pellrun] #me,body[data-pellrun] #sh-chip{display:none!important}
#plhud{display:none}body[data-pellrun] #plhud{display:flex;align-items:center;gap:10px;min-height:46px}
#plb{position:relative;width:42px;height:42px;background:var(--ink);display:grid;place-items:center;flex:none}
#plb svg{width:34px;height:34px;fill:none;stroke:var(--cream);stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round;opacity:.35}
#plb i{position:absolute;inset:auto 0 0 0;height:100%;background:var(--plc,#ffc93d);opacity:.55;transform-origin:50% 100%;transform:scaleY(var(--t,0))}
#plhud.has #plb svg{opacity:1;position:relative}
#plw b{display:block;background:var(--ink);color:var(--cream);font-weight:700;font-size:15px;padding:3px 10px;width:max-content;max-width:min(44vw,300px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#plhud:not(.has) #plw b{opacity:.72}
#plw u{display:flex;gap:5px;margin-top:4px;text-decoration:none}
#plw u i{width:22px;height:9px;background:var(--ink);display:block;position:relative}#plw u i.f::after{content:'';position:absolute;inset:2px;background:var(--gold)}
#plw em{font-style:normal;font-weight:700;font-size:13px;background:var(--cream);padding:0 8px;margin-left:4px;line-height:19px}
#plw em:empty{display:none}
#plhud.pop #plb{animation:plpop .22s}@keyframes plpop{40%{transform:scale(1.35)}}
#plface{display:none}body[data-pellrun] #plface{display:block;grid-row:1/3;width:42px;height:46px;align-self:start}
body[data-pellrun=tut] #hp{visibility:hidden}
#plhint{position:absolute;left:50%;top:15%;transform:translate(-50%,-10px);background:var(--cream);padding:6px 16px 8px;font-weight:700;font-size:17px;box-shadow:inset 0 0 0 3px var(--ink);opacity:0;transition:.3s;width:max-content;max-width:min(88vw,560px);text-align:center}#plhint.on{opacity:1;transform:translate(-50%,0)}
#plcamp{justify-content:flex-end;align-items:center;background:none}
#plcamp .in{width:min(440px,46vw);display:grid;gap:8px;grid-template-columns:1fr 1fr;max-height:100%;overflow:auto;touch-action:pan-y;padding:4px 10px 10px 4px}
#plcamp h2{background:var(--ink);color:var(--cream);width:max-content;padding:.04em .34em .18em;font-size:clamp(26px,3.6vw,42px)}
#plcamp p{background:var(--cream);padding:8px 14px 10px;font-size:16px;margin:0}
#plcamp h2,#plcamp p,#plcamp .opt.go{grid-column:1/3}#plcamp .opt{min-height:48px}#plcamp .opt[data-new]::before{content:'';position:absolute;right:12px;top:12px;width:13px;height:13px;border-radius:50%;background:var(--red)}
#plcamp .opt{position:relative}
#plbook{align-items:center;justify-content:center;background:color-mix(in srgb,var(--ink) 66%,transparent)}
#plbook .in{width:min(980px,100%);max-height:100%;overflow:auto;touch-action:pan-y;background:var(--cream);padding:20px 24px 24px;display:grid;gap:12px;box-shadow:inset 0 0 0 5px var(--cream),inset 0 0 0 8px var(--ink),8px 8px 0 var(--ink)}
#plbook h2{font-size:clamp(26px,3.8vw,42px)}#plbook h3{font:400 18px Dela,Impact;margin:6px 0 0}
#plbook .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}
#plbook .g button,#plbook .g div{text-align:left;background:#fff;box-shadow:inset 0 0 0 3px var(--ink);padding:9px 13px 11px;display:grid;gap:2px;min-height:48px;font-size:14px;align-content:start}
#plbook .g b{font-size:16px}#plbook .g button[aria-pressed=true]{background:var(--gold)}#plbook .g :disabled{opacity:.55}
#plbook .g .off{opacity:.5;background:none}#plbook .g small{font-size:13px;font-weight:700}
#plbook .g .got{background:#c9f2df}
@media(max-width:760px){body[data-pellrun] :is(#rw,#dr){grid-template-columns:minmax(0,1fr)!important}body[data-pellrun] .pick.pl{grid-template-columns:74px minmax(0,1fr)}#plcamp{align-items:flex-end;justify-content:center;padding:10px 12px calc(14px + env(safe-area-inset-bottom))}#plcamp .in{width:min(480px,100%);max-height:60vh;gap:6px;grid-template-columns:1fr 1fr;padding:0}#plcamp .opt{min-height:46px;padding:9px 14px}#plcamp .opt b{font-size:16px}#plcamp h2,#plcamp p{grid-column:1/3}#plcamp .opt.go{grid-column:1/3}#plcamp .opt span{display:none}#plcamp .opt.go span{display:block}#plbook{padding:10px}#plbook .in{padding:16px 14px}#plbook h2{font-size:23px}#plb{width:40px;height:40px}}
@media(max-height:480px){#plcamp .in{width:min(420px,52vw);gap:6px;grid-template-columns:1fr 1fr}#plcamp h2,#plcamp p,#plcamp .opt.go{grid-column:1/3}#plcamp .opt span{display:none}#plcamp p{font-size:14px;padding:5px 10px}#plcamp h2{font-size:24px}#plbook .in{padding:12px 16px}}
.pick.pl em{background:var(--ink);color:var(--cream);width:max-content;max-width:100%}.pick .kin{display:block;font-size:13px;font-weight:700;margin-top:4px}
.door.pl_stairs,.door.pl_stone,.door.pl_line,.door.pl_box,.door.pl_knock,.door.pl_basket{background:var(--cream)}.door.pl_stairs{--pc:#7fe0cf!important;--ac:#0f8f92}.door.pl_crowd{background:var(--cream);--pc:#5b2a9d!important;--ac:#ff5fa8}.door.pl_crowd svg{stroke:#fff4dc}.door.pl_stone{--pc:#c9c4ff!important;--ac:#7a68f0}.door.pl_line{--pc:#bfe8f2!important;--ac:#fff}.door.pl_box{--pc:#ffb596!important;--ac:#ff5a3c}.door.pl_knock{--pc:#ffc400!important;--ac:#ff5fa8}.door.pl_basket{--pc:#c8f03c!important;--ac:#0f8f92}
`;
export const GLYPHS = {
  pl_stairs: 'M6 42h9v-9h9v-9h9v-9h9V6',
  pl_crowd: 'M8 40V22l8 6 8-14 8 14 8-6v18zM8 34h32',
  pl_stone: 'M6 34h36v8H6zM12 26L36 8l4 5-22 15z',
  pl_line: 'M4 12q20 8 40 0M12 15v18h16V16M34 14v14h-5v6h11V13',
  pl_box: 'M6 18h36v24H6zM6 18l6-10h24l6 10M18 28h12',
  pl_knock: 'M12 4h24v40H12zM30 24h1M18 14h3M24 14h3M30 14h1',
  pl_basket: 'M8 22h32l-5 20H13zM14 22q0-14 10-14t10 14M20 28v8M28 28v8',
  scab: 'M18 6h12l-2 30-4 8-4-8zM16 6h16M19 18h10M19 23h10',
  empty: 'M14 8h20v6H14zM16 14l2 26h12l2-26',
};
const kindGlyph = (k) => {
  const s = DRAWS[k].s.sh.t;
  return k.startsWith('y_') || k === 'reed' || k === 'rush' ? 'M8 42l6-6M11 33l6 6M16 34Q34 28 42 6 40 26 20 38z' : s === 'line' ? 'M6 42L36 12M32 6l10 0 0 10zM10 34l4 4' : s === 'disc' ? 'M24 6v20M12 26h24v14H12zM18 6h12' : 'M8 40L30 18M24 8q18-4 16 16l-10-6z'; // prettier-ignore
};
const NEED = 2; // times the scabbard has been beaten, before it will let anybody see inside

export class PellPlay {
  constructor(c) {
    this.c = c;
    this.on = false;
    this.run = null;
    this.tut = null;
    this.once = {};
    this.DRAWS = DRAWS;
    const s = document.createElement('style');
    s.textContent = CSS;
    document.head.append(s);
    const mk = (id, h) => {
      const p = el('section', 'panel');
      p.id = id;
      p.innerHTML = h;
      document.body.insertBefore(p, $('maw') || null);
    };
    mk('plcamp', '<div class="in"></div>');
    mk('plbook', '<div class="in"></div>');
    const h = el('div');
    h.id = 'plhud';
    h.append(Object.assign(el('div'), { id: 'plb' }), Object.assign(el('div'), { id: 'plw', innerHTML: '<b></b><u></u>' }));
    $('vit').append(h);
    // your face, where the other one's is
    const f = el('span');
    f.innerHTML = '<svg id="plface" viewBox="0 0 48 52" aria-hidden="true"><path d="M12 22h24l-3 27H15z" fill="#6b1846" stroke="#1b0d2b" stroke-width="3"/><path d="M9 17h30v7H9z" fill="#ffc93d" stroke="#1b0d2b" stroke-width="3"/><path d="M12 17Q12 5 24 5t12 12z" fill="#c8f03c" stroke="#1b0d2b" stroke-width="3"/><circle cx="28" cy="13" r="4.4" fill="#fff" stroke="#1b0d2b" stroke-width="2"/><circle cx="28.6" cy="13.4" r="1.9" fill="#1b0d2b"/><circle cx="18" cy="12" r="2.7" fill="#fff" stroke="#1b0d2b" stroke-width="1.6"/><circle cx="18.2" cy="12.2" r="1.1" fill="#1b0d2b"/></svg>'; // prettier-ignore
    $('hp').before(f.firstChild);
    $('hud').append(Object.assign(el('div'), { id: 'plhint' }));
  }
  // ------------------------------------------------------------ what is kept
  get L() {
    return this.led || (this.led = PR.mendLed(this.c.led().pellrun));
  }
  save() {
    this.c.setLed({ pellrun: { ...this.L, run: this.saved || null } });
  }
  // has anybody ever been in there
  get found() {
    return !!this.c.led().pellrun;
  }
  // may they be? The other one has to have sat with it a good while first
  ready() {
    const l = this.c.led();
    return this.found || (((l.pell || {}).n || 0) >= NEED && this.c.has('pellrun'));
  }

  // ------------------------------------------------------------ on the shore: a scabbard, put out to air. There is a light on in it
  build(S) {
    if (!this.ready()) return;
    const P = S.things.find((q) => q.id === 'pell'),
      [x, z] = P
        ? S.plot('pellyou', { in: 'front', at: [P.x + (P.x > 0 ? -1.5 : 1.5), P.z + 0.35], r: 0.45 })
        : S.plot('pellyou', { in: 'front', r: 0.45 });
    const A0 = S.actor('pellyou', x, z, 0.25, (g) => new PellRig(g), 0.78),
      r = A0.rig;
    A0.o.st = 'still';
    r.hollow = 1;
    let n = 0,
      at = -9,
      open = 0;
    S.run.push((t) => {
      if (n && !open && t - at > 2.6) n = 0;
      if (open) Object.assign(A0.o, { st: 'guard', win: 9 });
      if (open) r.hollow = 0;
      if (open && t - open > 1.0) {
        open = 9e9;
        this.enter('shore');
      }
      this.shoreT = t;
    });
    S.solid.push({ x, z, r: 0.45 });
    S.thing({
      id: 'pellrun', x, z, r: 0.45, reach: 1.7, h: 2.5,
      name: () => 'A scabbard, airing',
      desc: () => (n ? ['', 'Once', 'Twice', ''][n] : this.found ? 'The light is on' : 'There is a light on in it. There are three marks on the paint'),
      verb: () => (open ? '' : 'Knock'),
      new: () => !this.found,
      use: () => {
        if (open) return;
        at = this.shoreT || 0;
        n++;
        this.c.A.play('knock');
        r.kick(-1.2);
        r.nudge(0.6 * (n % 2 ? 1 : -1), -0.8);
        if (n >= 3) open = at;
      },
    }); // prettier-ignore
  }

  // ------------------------------------------------------------ in, and out again
  enter(from) {
    this.c.wipe(() => {
      this.c.leaveShore();
      this.begin();
      this.come(from);
    });
  }
  begin() {
    this.on = true;
    this.led = null;
    this.saved = this.L.run;
    this.run = null;
    this.tut = null;
    document.body.dataset.pellrun = 1;
    look.you = habits(this.c.led());
    this.sim0();
    this.c.take(this.sim, this.body(), null);
    this.c.wipeRigs();
    this.names(true);
  }
  sim0() {
    this.sim = new PellSim({ diff: this.c.opt.diff });
    this.sim.clearField();
    PR.outfit(this.sim.p, this.L);
    return this.sim;
  }
  body() {
    const r = new PellRig(this.c.scene);
    r.pl = () => (this.c.stage.on ? null : this.sim.p.pl);
    r.worn = () => this.sim.p.pell;
    r.seams = () => this.sim.plSeams().length > 0;
    r.wearing(this.sim.p.pell);
    this.you = r;
    return r;
  }
  // the body for somebody else's fight, which is being watched
  other(s) {
    look.you = s.pellyou || look.you;
    const r = new PellRig(this.c.scene);
    r.pl = () => (this.c.stage.on ? null : s.p.pl);
    r.worn = () => s.p.pell;
    r.seams = () => s.plSeams().length > 0;
    r.wearing(s.p.pell);
    return (this.you = r);
  }
  // main.js's words for things, put into yours, and put back
  names(on) {
    const W = { 't-gd': ['Parry', 'Catch'], 't-da': ['Dash', 'Hop'], 't-te': ['Art', 'Click'], 't-atk': ['Cut', 'Draw'] };
    for (const k in W) $(k).textContent = W[k][on ? 1 : 0];
    $('ch-eat').querySelector('b').textContent = on ? 'Keep it' : 'Eat';
    $('ch-sp').querySelector('b').textContent = on ? 'Give it back' : 'Spare';
  }
  off() {
    this.unstand();
    this.on = false;
    this.run = this.tut = null;
    delete document.body.dataset.pellrun;
    $('skip').hidden = true;
    $('tip').classList.remove('on');
    this.names(false);
  }
  out() {
    this.save();
    this.off();
    this.c.home({ from: 'ring' });
  }
  // a part of the story, if there is one waiting, and then home
  come(from, how) {
    const L = this.L,
      q = this.page(from, how);
    if (!q) return this.camp(how);
    this.story(q.page, q.name, () => {
      L.told[q.id] = 1;
      if (q.part) L.part = max(L.part, q.part);
      this.save();
      if (q.id === 'weather') return L.taught ? this.set(1) : this.c.wipe(() => this.lesson());
      this.c.wipe(() => this.camp(how));
    });
  }
  page(from, how) {
    const L = this.L,
      P = Object.fromEntries(T.PARTS.map((p, i) => [p.id, { ...p, part: i + 1 }])),
      knocks = Object.keys(L.told).filter((k) => k.startsWith('k_')).length;
    void from;
    if (!L.told.weather) return P.weather;
    if (how && how.end && !L.told['a_' + how.end]) return { id: 'a_' + how.end, name: 'Afterwards', page: T.ENDS[how.end].after };
    if (L.ends.click && L.ends.knock && !L.told.both) return { id: 'both', name: '', page: T.BOTH };
    if (!how) return null;
    const pre = L.won ? 'Before that: ' : '';
    for (const [id, ok] of [['excuse', L.told.wet || L.n >= 1], ['post', L.n >= 2], ['three', knocks >= 3], ['room', L.n >= 4 || L.up >= 5]]) if (!L.told[id] && ok) return { ...P[id], name: pre + P[id].name }; // prettier-ignore
    return null;
  }
  story(page, name, then) {
    const c = this.c;
    this.unstand();
    c.stage.stop();
    c.wipeRigs();
    this.sim.clearField();
    c.stage.start('pell', { pics: page.map((p) => p[0]), chair: this.L.told.post, swords: Object.keys(this.L.met).filter((k) => this.L.met[k].kept).slice(0, 5), who: Object.keys(this.L.met) }); // prettier-ignore
    c.A.music('chapter', 0);
    c.cards(
      page.map((p) => p[1]),
      then,
      name,
    );
  }

  // ------------------------------------------------------------ at home
  camp(how) {
    const c = this.c,
      L = this.L,
      day = L.n;
    this.unstand();
    c.wipeRigs();
    this.run = null;
    c.setRun(null);
    this.sim0();
    c.take(this.sim, null, null);
    const kept = Object.keys(L.met).filter((k) => L.met[k].kept > 0),
      back = Object.keys(L.met).filter((k) => L.met[k].back > 0);
    c.world.set('tide', 0);
    c.stage.start('pell', { pics: ['camp'], swords: [...(L.rack ? [L.rack] : []), ...(L.ends.click || L.ends.knock ? ['y_drowned'] : []), ...kept].slice(0, 9), gold: L.buttons, have: L.last, cup: back.length > 0, night: day % 2 === 1 }); // prettier-ignore
    c.A.music('plhome', 0);
    this.home = { how, line: how ? T.HOMEFROM[how.how || 'left'][day % 2] : T.WEATHER[day % T.WEATHER.length], kept, back };
    this.menu();
    this.save();
  }
  menu() {
    const c = this.c,
      L = this.L,
      H = this.home,
      box = $('plcamp').firstElementChild,
      b = (id, [t, d], f, o = {}) => {
        const q = el('button', 'opt' + (o.go ? ' go' : ''));
        q.dataset.pl = id;
        if (o.go) q.dataset.first = 1;
        if (o.new) q.dataset.new = 1;
        q.append(el('b', '', t), el('span', '', d));
        q.onclick = () => {
          if (c.panel() !== 'plcamp') return;
          c.A.play('ok');
          f();
        };
        return q;
      };
    const sale = PR.forSale(L).some((l) => PR.canBuy(L, l.id));
    box.replaceChildren(
      el('h2', 'd', T.CAMP.title),
      el('p', '', H.line),
      ...(this.saved
        ? [b('on', T.CAMP.on, () => this.resume(), { go: 1 }), b('up', ['Start again', 'From the bottom.'], () => this.set())]
        : [
            b('up', L.won ? [T.CAMP.up[0], `You have been to the top ${L.won === 1 ? 'once' : L.won === 2 ? 'twice' : `${L.won} times`}. ${Math.floor(L.best / 60)}:${String(L.best % 60).padStart(2, '0')} on your feet, at the quickest.`] : T.CAMP.up, () => this.set(), { go: 1 }), // prettier-ignore
          ]),
      b('basket', T.CAMP.basket, () => this.basket(), { new: sale }),
      b('rack', T.CAMP.rack, () => this.rack(), { new: L.last.hook && !L.rack && Object.keys(L.caught).length > 0 }),
      ...(Object.keys(L.met).length ? [b('post', T.CAMP.post, () => this.posts())] : []),
      b('window', T.CAMP.window, () => this.window()),
      b('out', T.CAMP.out, () => this.out()),
    );
    c.mode('reward');
    c.show('plcamp');
    c.say([T.CAMP.title, H.line].join('. '));
  }
  // a page of a small book. rows: [heading, [node]]
  book(title, rows, note) {
    const box = $('plbook').firstElementChild,
      top = el('div', 'row'),
      back = el('button', 'btn alt', 'Back');
    top.style.cssText = 'justify-content:space-between;align-items:center';
    back.onclick = () => this.shut();
    back.id = 'pl-back';
    top.append(el('h2', '', title), back);
    box.replaceChildren(
      top,
      ...(note ? [el('p', '', note)] : []),
      ...rows.flatMap(([h, L]) => [...(h ? [el('h3', '', h)] : []), wrap(L)]),
    ); // prettier-ignore
    box.scrollTop = 0;
    this.c.show('plbook', '#pl-back');
  }
  shut() {
    if (this.c.panel() !== 'plbook') return false;
    this.c.A.play('ui');
    this.menu();
    return true;
  }
  basket() {
    const L = this.L;
    this.book(
      T.CAMP.basket[0],
      [
        ['', LASTS.filter((l) => L.last[l.id] || !l.after || L.last[l.after]).map((l) => {
          const has = L.last[l.id],
            b = el(has ? 'div' : 'button', has ? 'got' : '');
          b.append(el('b', '', l.name), el('span', '', l.desc), el('small', '', has ? 'Done' : `${l.cost} buttons`));
          if (!has) {
            b.disabled = !PR.canBuy(L, l.id);
            b.dataset.buy = l.id;
            b.onclick = () => {
              if (!PR.buy(L, l.id)) return;
              make(this.c.A, 'plfold');
              this.save();
              this.basket();
            };
          }
          return b;
        })],
      ],
      `You have ${L.buttons} ${L.buttons === 1 ? 'button' : 'buttons'}. ${L.buttons < 3 ? T.CAMP.poor : ''}`,
    ); // prettier-ignore
  }
  rack() {
    const L = this.L,
      hook = L.last.hook,
      row = (K) =>
        K.map((k) => {
          const n = L.caught[k],
            q = DRAWS[k],
            b = el(hook && n ? 'button' : 'div', n ? '' : 'off');
          b.append(el('b', '', n ? q.name : 'Somebody’s'), el('span', '', n ? q.d : 'Never been in here'), ...(n ? [el('small', '', `${q.q.name}. ${q.s.name}. ${q.h.name}`)] : [])); // prettier-ignore
          if (hook && n) {
            b.setAttribute('aria-pressed', String(L.rack === k));
            b.dataset.rack = k;
            b.onclick = () => {
              L.rack = L.rack === k ? null : k;
              this.c.A.play('ok');
              this.save();
              this.rack();
            };
          }
          return b;
        });
    const M = Object.keys(DRAWS).filter((k) => DRAWS[k].m),
      Y = Object.keys(DRAWS).filter((k) => DRAWS[k].y && (L.caught[k] || k === 'y_drowned'));
    this.book(T.CAMP.rack[0], [['The wet one’s', row(Y)], ['Out of anybody’s hands', row(KINDS)], ['The people at the ends of floors', row(M)]], hook ? 'Choose one to hang by the door. It goes with you, and is there at the start of every floor.' : 'Quick, still, and hopping: what each of them does when it comes out.'); // prettier-ignore
  }
  window() {
    const L = this.L,
      again = [...T.PARTS.map((p) => [p.id, p.name, p.page]), ...['click', 'knock'].flatMap((k) => [['e_' + k, T.ENDS[k].name, T.ENDS[k].page], ['a_' + k, 'Afterwards', T.ENDS[k].after]])].filter(([id]) => L.told[id] || (id.startsWith('e_') && L.ends[id.slice(2)])); // prettier-ignore
    this.book(
      'The window',
      [
        ['What you remember', again.map(([id, name, page]) => {
          const b = el('button');
          b.append(el('b', '', name || 'Tonight'), el('span', '', page[0][1]));
          b.dataset.page = id;
          b.onclick = () => this.c.wipe(() => this.story(page, name, () => this.c.wipe(() => this.camp())));
          return b;
        })],
      ],
      `${T.WEATHER[(L.n * 5 + 3) % T.WEATHER.length]} ${T.LODGERS[this.home.kept.length ? (this.home.back.length ? 'both' : 'kept') : this.home.back.length ? 'back' : 'none'].replace('{n}', this.home.kept.length)}`,
    ); // prettier-ignore
  }
  // ------------------------------------------------------------ the post: anybody you have met, for nothing
  posts() {
    const L = this.L;
    this.book(
      T.CAMP.post[0],
      [['', [...Object.keys(L.met), ...(L.told.wet ? ['slimy'] : [])].map((k) => {
        const b = el('button');
        b.append(el('b', '', this.nameOf(k)), el('span', '', k === 'slimy' ? 'It does the slimy one quite well. It has got the arms.' : `It has only heard about ${MASTERS[k].name.replace(/^The /, 'the ')} from you.`));
        b.dataset.post = k;
        b.onclick = () => this.practise(k);
        return b;
      })]],
      'It will be anybody you like. You bring what you have caught before, and whoever falls over, falls over.',
    ); // prettier-ignore
  }
  practise(k) {
    const c = this.c,
      f =
        k === 'slimy'
          ? 4
          : max(
              0,
              PR.SEATS.findIndex((s) => s.includes(k)),
            );
    c.wipe(() => {
      const run = (this.run = PR.newRun(random, { ...c.led(), pellrun: this.L }, c.opt.diff));
      Object.assign(run, { floor: f, drill: k });
      if (k !== 'slimy') run.seats[f] = k;
      // as much of you as there would have been by then
      this.sim = PR.newSim(run, (random() * 1e9) | 0, { pellrun: this.L });
      for (let i = 0; i < f * 3 + 1; i++) PR.take(this.sim, PR.draft(random, this.sim.p.pell, i % 4 === 3, 1)[0].id);
      this.sim.p.hp = this.sim.p.max;
      c.take(this.sim, this.body(), run);
      PR.snap(this.sim, run);
      this.master(k === 'slimy');
    });
  }
  nameOf(k) {
    return k === 'slimy' ? NAME : MASTERS[k] ? MASTERS[k].name : 'Somebody';
  }

  // ------------------------------------------------------------ up
  set(now) {
    const c = this.c;
    if (!this.L.taught && !this.saved) return void c.wipe(() => this.lesson());
    const go = () => {
      if (this.saved) this.settle(this.saved, 'left');
      this.run = PR.newRun(random, { ...c.led(), pellrun: this.L }, c.opt.diff);
      this.sim = PR.newSim(this.run, (random() * 1e9) | 0, { ...c.led(), pellrun: this.L });
      look.you = this.run.you;
      const pk = this.sim.p.pell.last.pocket ? PR.draft(random, this.sim.p.pell, !!this.sim.p.pell.last.pocket2, 1)[0] : null;
      if (pk) PR.take(this.sim, pk.id);
      c.take(this.sim, this.body(), this.run);
      this.floor();
      if (pk) c.later(() => this.run && c.banner(pk.name, 'It was in the pocket'), 3200);
    };
    now ? go() : c.wipe(go);
  }
  resume() {
    this.c.wipe(() => {
      this.run = this.saved;
      this.load();
      this.floor();
    });
  }
  load() {
    const run = this.run;
    this.sim = PR.newSim(run, (random() * 1e9) | 0, { ...this.c.led(), pellrun: this.L });
    look.you = run.you;
    this.c.take(this.sim, this.body(), run);
    PR.ease(this.sim, run.fell, this.c.opt.parry);
  }
  snap() {
    if (!this.run || this.run.drill) return;
    PR.snap(this.sim, this.run);
    this.saved = JSON.parse(JSON.stringify(this.run));
    this.save();
  }
  worldFor(master, land) {
    const c = this.c,
      f = this.run.floor;
    if (land) c.world.set(land, 1, master);
    else if (master) {
      const seat =
        f < 4 ? ['reed toad', 'abbot cook', 'thread puppet', 'lamp moth'][f].split(' ').includes(master) : master === 'first';
      f === 4 && master === 'joiner'
        ? c.world.set('stair', 0, null)
        : c.world.set(FLOORS[f].id, seat ? 3 : f + 2, seat ? master : null);
    } else c.world.set(FLOORS[f].id, this.run.room, null, c.under(this.sim));
  }
  // the bottom of a floor. Also where main.js comes back to after the walk up
  floor() {
    const c = this.c,
      run = this.run,
      f = run.floor;
    c.stage.stop();
    c.cine(null);
    c.wipeRigs();
    if (!run.room) {
      c.A.sting('floor');
      c.banner(T.FLOORNAME[f], f < 4 ? T.WAY[run.way[f]][0] : 'There is only one more');
    }
    if (run.room >= PR.rooms(run)) return this.master(run.floor === PR.TOP && run.room > PR.rooms(run));
    this.room();
  }
  room() {
    const c = this.c,
      run = this.run,
      f = run.floor;
    this.unstand();
    c.cine(null);
    c.wipeRigs();
    this.snap();
    if (f === PR.TOP) return this.landing();
    if (!PR.fights(run.door)) return this.quiet(run.door);
    const { ground } = PR.enter(this.sim, run, random);
    this.worldFor(null);
    c.lit(this.sim);
    c.dress(this.sim);
    if (run.way[f] && !run.fell) this.puddles();
    if (!run.room && !run.fell && (this.L.told['way' + run.way[f]] || 0) < 1) {
      this.L.told['way' + run.way[f]] = 1;
      c.later(() => this.run === run && c.getMode() === 'fight' && c.banner(...T.WAY[run.way[f]]), 3400);
    }
    this.fight();
    c.A.music(FLOORS[f].id, 1);
    if (ground && !this.L.told['g_' + ground]) {
      this.L.told['g_' + ground] = 1;
      const s = PLACES[ground].say;
      if (run.room)
        c.later(
          () =>
            this.run === run &&
            c.banner(s[0], s[1].replace(/A dash/, 'A hop').replace(/You are from there/, 'You are not from there')),
          1500,
        );
    }
    this.tips();
  }
  // it has been through here before you
  puddles() {
    const fx = this.c.fx,
      a = random() * TAU;
    for (let i = 0; i < 13; i++) {
      const u = (i / 12) * 2 - 1,
        x = u * 8 * cos(a) + 1.1 * sin(u * 4),
        z = u * 5.4 * sin(a) + 0.8 * cos(u * 5);
      for (let j = 0; j < 3; j++)
        fx.splat(x + (random() - 0.5) * 1.1, z + (random() - 0.5) * 0.9, 0.12 + 0.14 * random(), 0x7a3bd0);
    }
  }
  fight() {
    const c = this.c;
    c.mode('fight');
    c.show(null);
    c.pan();
  }
  // a line at the bottom, the first time that something might be of use
  tips() {
    const s = this.sim;
    void s;
    this.tipAt = {};
  }
  tell(k) {
    const L = this.L;
    if (this.tut || this.sim.t < 3.5 || L.told['h_' + k] || this.hinted > this.run.time || $('ban').classList.contains('on'))
      return;
    L.told['h_' + k] = 1;
    this.hinted = this.run.time + 9;
    this.hintT = 4.5;
    $('plhint').textContent = T.HINT[k];
    $('plhint').classList.add('on');
    this.c.say(T.HINT[k]);
  }
  master(last) {
    const c = this.c,
      run = this.run;
    this.unstand();
    c.wipeRigs();
    this.snap();
    const e = PR.enterMaster(this.sim, run, last),
      k = e.k,
      land = homeground({ foes: [k] });
    e.a = 0;
    if (!this.sim.A.id) this.sim.p.z = 4.4;
    this.worldFor(last ? 'first' : k, land);
    if (last) c.world.set('stair', 0, null);
    c.lit(this.sim);
    c.dress(this.sim);
    run.unhurt = this.sim.stats.hurt;
    if (last) {
      this.L.told.wet = 1;
      c.A.music('pelllast', 2);
      // somebody has come up to see how you are getting on. It has already happened to its health (pellrun.js)
      const k0 = this.sim.p.pell.last.visitors && run.spared[run.spared.length - 1];
      if (k0 && !run.drill)
        c.later(() => {
          if (this.run !== run || c.getMode() !== 'fight') return;
          c.fx.slash(e.x, 1.4, e.z, 0.6, 3.2, 2.8, 1, INKCOL[k0] ?? 0xffffff, { w: 1.4, T: 0.4 });
          c.A.play('ally');
          c.sh(0.4);
          c.banner(MASTERS[k0].name, 'Was passing');
        }, 6500);
      return c.intro(
        e,
        NAME,
        run.drill ? 'It is only the post' : 'All of it, this time',
        run.drill ? [T.WET.meet[0].intro[0]] : run.fell ? T.WET.lastfell : T.WET.last,
      );
    }
    const M = T.FOLK[k],
      met = this.L.met[k],
      ate = (c.led().m || {})[k] || {};
    c.A.music(k, 0);
    c.intro(e, MASTERS[k].name, MASTERS[k].epithet, run.drill ? ['It is only the post.'] : run.fell ? [M.again[run.fell % 2]] : met ? (met.n === 1 && ate.ate > (ate.spared || 0) && M.bit ? [M.again[0], M.bit] : M.again) : M.hi); // prettier-ignore
  }
  guest(e) {
    const c = this.c,
      run = this.run,
      n = this.L.told.wets || 0,
      M = T.WET.meet[this.wetN()] || T.WET.after[this.wetN() % T.WET.after.length];
    void n;
    this.L.told.wet = 1;
    c.A.play('guest');
    c.intro(e, NAME, e.d.epithet, run.fell ? [T.WET.again[(run.fell - 1) % 3]] : M.intro);
    c.A.music('pell', 2);
  }
  wetN() {
    return this.L.wets || 0;
  }
  // ------------------------------------------------------------ over
  cleared() {
    const c = this.c,
      run = this.run;
    c.A.sting('win');
    c.mode('wait');
    const P = this.parting;
    this.parting = null;
    if (P)
      return c.later(
        () => c.getMode() === 'wait' && c.cards(P, () => this.prize(1), NAME),
        600,
      );
    c.later(() => c.getMode() === 'wait' && this.run === run && this.prize(), 700);
  } // prettier-ignore
  prize(wet) {
    const run = this.run;
    PR.rest(this.sim);
    if (wet) {
      run.buttons++;
      return this.pick(true, 'It has dropped something', () => this.next());
    }
    if (run.door === 'pl_stone') {
      this.sim.p.whet++;
      this.c.A.play('charge');
      this.c.banner('Everything you draw is 12% harder', '');
      this.c.mode('reward');
      return this.c.later(() => this.c.getMode() === 'reward' && this.next(), 1100);
    }
    const deep = run.door === 'pl_crowd';
    if (deep) run.buttons++;
    this.pick(deep, deep ? 'Something rather good' : 'Something useful', () => this.next());
  }
  // three things on a stair, and you have room for one
  pick(deep, title, then, not = []) {
    const c = this.c,
      run = this.run,
      q = this.sim.p.pell,
      L = PR.draft(random, q, deep, 3, not);
    if (!L.length) return then();
    c.sit();
    c.mode('reward');
    $('rw-t').textContent = title;
    if ($('rw-s')) $('rw-s').hidden = true;
    $('reward').classList.toggle('deep', !!deep);
    $('reward').firstElementChild.classList.remove('duo');
    $('rw').replaceChildren(
      ...L.map((f, i) => {
        const b = el('button', 'pick pl'),
          kin = FOLDS.filter((z) => z.of.includes(f.id) && !q.fold[z.id]),
          half = kin.find((z) => q.has[z.of.find((k) => k !== f.id)]);
        if (!i) b.dataset.first = 1;
        b.dataset.find = f.id;
        b.append(svg(f.g), el('b', '', f.name), el('em', '', FAMILY[f.f].name), el('span', '', f.desc));
        if (half) b.querySelector('span').append(Object.assign(el('i', 'kin', `Folds with ${low(FIND[half.of.find((k) => k !== f.id)].name)} into ${half.name}`), {}));
        b.onclick = () => {
          if (c.panel() !== 'reward') return;
          c.A.play('ok');
          this.gain(f.id, then);
        };
        return b;
      }),
    ); // prettier-ignore
    const old = $('pl-look');
    if (old) old.remove();
    if (q.last.look && !run.looked && !run.drill) {
      const b = el('button', 'btn alt', 'What else is there?');
      b.id = 'pl-look';
      b.onclick = () => {
        run.looked = 1;
        this.pick(deep, title, then, [...not, ...L.map((f) => f.id)]);
      };
      $('reward').firstElementChild.append(b);
    }
    c.show('reward');
    c.A.music(FLOORS[min(4, run.floor)].id, 0);
  }
  gain(id, then) {
    const c = this.c,
      f = PR.take(this.sim, id);
    const l = $('pl-look');
    if (l) l.remove();
    c.show(null);
    c.mode('grow');
    this.sim.p.a = 0.2;
    c.cine({ k: 'grow' });
    make(c.A, 'plfind');
    this.you.kick(5);
    const p = this.sim.p;
    c.fx.burst(p.x, 1.2, p.z, 16, 0, TAU, 5, 0xffc93d, { up: 5, s: 0.1, T: 0.6 });
    c.banner(FIND[id].name, FIND[id].desc);
    c.later(
      () => {
        if (c.getMode() !== 'grow') return;
        const on = () => (c.cine(null), c.mode('reward'), then());
        if (!f) return on();
        // two of them have found each other
        make(c.A, 'plfold');
        c.A.sting('chain2');
        this.you.kick(9);
        c.fx.ring(p.x, p.z, 0.3, 3.2, 0.5, 0xffc93d, 0.5);
        c.fx.burst(p.x, 1.4, p.z, 30, 0, TAU, 7, 0xc8f03c, { up: 6, s: 0.13, T: 0.9 });
        c.cards([`${FIND[f.of[0]].name}, and ${low(FIND[f.of[1]].name)}. You fold one into the other, and it goes in as if it had always been in there.`, f.desc], on, f.name);
      },
      1150,
    ); // prettier-ignore
  }
  next() {
    const run = this.run;
    if (run.drill) return this.back('left');
    run.room++;
    run.fell = 0;
    this.sim.mercy = 1;
    run.room < PR.rooms(run) ? this.doors() : ((run.door = 'pl_stairs'), this.c.wipe(() => this.floorOr()));
  }
  floorOr() {
    this.run.room >= PR.rooms(this.run)
      ? this.master(this.run.floor === PR.TOP && this.run.room > PR.rooms(this.run))
      : this.room();
  }
  doors() {
    const c = this.c,
      run = this.run,
      O = PR.offers(random, run, this.sim);
    c.mode('reward');
    c.sit();
    $('dr').replaceChildren(
      ...O.map((k, i) => {
        const D = PR.DOORS[k],
          b = el('button', 'pick door ' + k),
          wet = PR.isPrints({ ...run, door: k });
        if (!i) b.dataset.first = 1;
        b.dataset.door = k;
        b.append(svg(GLYPHS[k]), el('b', '', D.name), el('em', '', D.gives), el('span', '', wet ? 'There is somebody on them. The handrail is wet.' : D.desc)); // prettier-ignore
        b.onclick = () => {
          if (c.panel() !== 'doors') return;
          c.A.play('ok');
          run.door = k;
          this.snap();
          c.wipe(() => this.room());
        };
        return b;
      }),
    );
    $('dr-t').textContent = run.room === PR.rooms(run) - 1 ? 'One more, and then whoever it is' : 'Which way?';
    c.show('doors');
  }
  // ------------------------------------------------------------ rooms where nobody fights
  quiet(k) {
    const c = this.c,
      run = this.run,
      s = this.sim,
      f = FLOORS[run.floor].id,
      on = () => {
        run.room++;
        run.door = 'pl_stairs';
        run.fell = 0;
        run.room < PR.rooms(run) ? this.doors() : c.wipe(() => this.floorOr());
      };
    s.clearField();
    PR.ground(s, null);
    s.p.x = -1;
    this.worldFor(null);
    s.p.a = 0.5;
    this.stand(k, 0.6, -0.4);
    c.cine({ k: 'beach' });
    c.A.music(f, 0);
    c.mode('cards');
    if (k === 'pl_line') {
      run.lined = 1;
      s.heal(s.p.max * 0.65);
      return c.cards(T.QUIET.pl_line, on, 'A washing line');
    }
    if (k === 'pl_box') {
      run.boxed = 1;
      return c.cards(T.QUIET.pl_box, () => {
        const A = Object.keys(DRAWS).filter((q) => !DRAWS[q].y),
          L = [];
        while (L.length < 3) {
          const q = A[(random() * A.length) | 0];
          if (!L.includes(q)) L.push(q);
        }
        c.sit();
        c.mode('reward');
        $('rw-t').textContent = 'Nobody has come back for these';
        $('reward').classList.remove('deep');
        $('rw').replaceChildren(...L.map((q, i) => {
          const b = el('button', 'pick pl'),
            D = DRAWS[q];
          if (!i) b.dataset.first = 1;
          b.append(svg(kindGlyph(q)), el('b', '', D.name), el('em', '', 'For three rooms'), el('span', '', `${D.d} It is there at the start of every room, with two cuts in it.`));
          b.onclick = () => {
            if (c.panel() !== 'reward') return;
            c.A.play('ok');
            s.p.pell.lend = q;
            run.lend = 4;
            this.caught(q);
            on();
          };
          return b;
        }));
        c.show('reward');
      }, 'Lost property');
    }
    if (k === 'pl_basket') {
      run.mended = 1;
      return c.cards(T.QUIET.pl_basket, () => {
        const L = PR.halves(s.p.pell);
        if (!L.length) return on();
        c.sit();
        c.mode('reward');
        $('rw-t').textContent = 'What goes with what?';
        $('reward').classList.remove('deep');
        $('rw').replaceChildren(...L.slice(0, 3).map((id, i) => {
          const b = el('button', 'pick pl'),
            z = FOLDS.find((q) => q.of.includes(id) && s.p.pell.has[q.of.find((o) => o !== id)]);
          if (!i) b.dataset.first = 1;
          b.append(svg(FIND[id].g), el('b', '', z.name), el('em', '', `With ${low(FIND[z.of.find((o) => o !== id)].name)}`), el('span', '', `${FIND[id].desc} And together: ${z.desc}`));
          b.onclick = () => {
            if (c.panel() !== 'reward') return;
            c.A.play('ok');
            this.gain(id, on);
          };
          return b;
        }));
        c.show('reward');
      }, 'A mending basket');
    }
    this.knock(on);
  } // prettier-ignore
  knock(on) {
    const c = this.c,
      run = this.run,
      s = this.sim,
      left = PR.MEETS.filter((k) => !run.met.includes(k) && !this.L.told['m_' + k]),
      any = left.length ? left : PR.MEETS.filter((k) => !run.met.includes(k)),
      id = this.force || any[(random() * any.length) | 0],
      M = T.MEET[id];
    this.force = null;
    run.knocked = 1;
    run.met.push(id);
    this.L.told['m_' + id] = 1;
    Object.assign(s.p, { x: -1.5, z: 1.1, a: PI / 2 - 0.4 });
    c.npc(M.k ? [{ k: M.k, x: 1.5, z: 0.6, a: -PI / 2 + 0.7 }, ...(M.n ? [{ k: M.k, x: 4.0, z: 0.1, a: -PI / 2 + 0.3 }] : [])] : [], { name: M.name }); // prettier-ignore
    this.stand(id, 1.4, 0.2);
    c.cine({ k: 'kneel', e: { x: 1.4, z: 0.6, k: 'npc' } });
    c.mode('choice');
    c.A.play('knock');
    c.ask(M.name, M.text, M.opts, (o) => {
      c.A.play('ok');
      const r = PR.resolve(s, run, o.fx, random),
        L = [o.then];
      if (r && r.blade) (this.caught(r.blade), L.push(`${DRAWS[r.blade].name}. ${DRAWS[r.blade].d}`));
      if (r && r.find) L.push(`${FIND[r.find].name}. ${FIND[r.find].desc}`);
      if (r && r.fold) L.push(`And it folds: ${FOLD[r.fold].name}. ${FOLD[r.fold].desc}`);
      c.cards(L, () => (c.endMeet(), on()), M.name);
    });
  }
  // something that is standing about here, until it is not
  stand(id, x, z) {
    this.unstand();
    const m = standing(id);
    if (!m) return;
    m.position.set(x, 0, z);
    this.c.scene.add(m);
    this.prop = m;
  }
  unstand() {
    if (!this.prop) return;
    this.c.scene.remove(this.prop);
    this.prop.traverse((o) => o.geometry && o.geometry.dispose());
    this.prop = null;
  }
  landing() {
    const c = this.c,
      run = this.run;
    c.world.set('stair', 0, null);
    PR.ground(this.sim, null);
    this.sim.clearField();
    PR.newFloor(this.sim, run);
    this.sim.p.x = -1;
    this.sim.heal(999);
    c.cine({ k: 'beach' });
    c.A.music('stair', 0);
    c.mode('cards');
    c.cards(T.LANDING, () => ((run.room = 1), this.snap(), c.wipe(() => this.master(false))), 'The last landing');
  }

  // ------------------------------------------------------------ somebody has gone down on one knee
  kneeled(e) {
    const c = this.c,
      run = this.run,
      k = e.k;
    c.mode('wait');
    c.slow(0.25, 0.9);
    if (run.drill) return c.later(() => this.back('left'), 1700);
    if (k === 'slimy') return c.later(() => c.wipe(() => this.won()), 2300);
    c.A.music(k, 0);
    c.later(() => {
      const p = this.sim.p,
        M = T.FOLK[k],
        met = this.L.met[k];
      c.cine({ k: 'kneel', e });
      e.x = clamp(e.x, -5, 6);
      e.z = clamp(e.z, -4, 3);
      c.seat(e);
      Object.assign(p, { x: e.x - 2.3 - e.r, z: e.z + 0.5, a: PI / 2, st: 'free' });
      e.a = -0.5;
      c.mode('choice');
      const told = this.L.told['k_' + k],
        L = told ? `“${M.down}”` : `“${M.down}” ${''}`;
      void met;
      $('ch-n').textContent = MASTERS[k].name;
      $('ch-l').textContent = L;
      $('ch-eat-d').textContent = `${DRAWS[k].name} stays in here with you. Empty, plant your foot, and out it comes. You have a little less room to catch in.`;
      $('ch-sp-d').textContent = `Handle first. It mends half of you, and they do something for you. ${MENDS[k].name}: ${MENDS[k].desc}`;
      c.payDone();
      c.seeAgain();
      c.show('choice', '#ch-sp');
      c.tell($('ch-l'), k, L);
    }, 1850); // prettier-ignore
  }
  chose(keep) {
    const c = this.c,
      run = this.run;
    if (c.getMode() !== 'choice') return;
    const e = c.getCine().e,
      k = e.k,
      M = T.FOLK[k],
      L = this.L,
      nu = !L.told['k_' + k];
    c.mode('wait');
    c.show(null);
    if (keep) PR.keep(this.sim, run, k);
    else PR.giveBack(this.sim, run, k);
    L.met[k] = L.met[k] || { n: 0, kept: 0, back: 0 };
    L.met[k].n++;
    this.caught(k);
    if (nu) L.told['k_' + k] = 1;
    c.A.sting(keep ? 'chain2' : 'spare');
    if (keep) {
      make(c.A, 'plin');
      this.you.caught(k, 1.2);
    }
    const after = () => {
      run.floor++;
      run.room = 0;
      run.fell = 0;
      run.door = 'pl_stairs';
      this.sim.mercy = 1;
      if (run.floor > PR.TOP) {
        // the one in the chair was only in the way
        run.floor = PR.TOP;
        run.room = PR.rooms(run) + 1;
        this.sim.heal(999);
        this.snap();
        return c.wipe(() => this.master(true));
      }
      PR.rest(this.sim);
      this.snap();
      c.climb(FLOORS[run.floor - 1].id, FLOORS[run.floor].id);
    };
    c.later(() => {
      c.wipe(() => {
        c.stage.start(keep ? 'grown' : 'shore', keep ? { k } : { e });
        c.cards([keep ? M.keep : M.back, ...(nu ? [`“${strip(M.knock)}”`] : [])], after, keep ? DRAWS[k].name : MENDS[k].name, null);
      });
    }, 700);
  } // prettier-ignore

  // ------------------------------------------------------------ the top, and what was on it
  won() {
    const c = this.c,
      L = this.L,
      P = T.PARTS[5];
    this.story(P.page, P.name, () => {
      L.told.outside = 1;
      L.part = max(L.part, 6);
      c.stage.start('pell', { pics: ['top'] });
      c.mode('choice');
      c.A.music('her', 0);
      const C0 = T.CHOICE;
      c.ask(C0.name, [C0.line], [{ t: C0.click[0], d: C0.click[1], end: 'click' }, { t: C0.knock[0], d: C0.knock[1], end: 'knock' }], (o) => {
        c.A.play('ok');
        c.wipe(() => this.ending(o.end));
      });
    });
  } // prettier-ignore
  ending(end) {
    const c = this.c,
      E = T.ENDS[end],
      run = this.run;
    this.L.ends[end] = 1;
    this.caught('y_' + run.you.blade);
    this.caught('y_drowned');
    const got = this.settle(run, 'won');
    this.save();
    this.story(E.page, E.name, () => {
      c.mode('end');
      this.last = { how: 'won', got, end, run };
      const n = Object.keys(this.L.ends).filter((k) => ['click', 'knock'].includes(k)).length;
      c.held().end({ title: E.name, facts: [[run.eaten.length, 'kept'], [run.spared.length, 'given back']], lines: [], found: [n, 2], go: 'Home', then: () => this.home0() }); // prettier-ignore
    });
    c.A.music('lull', 0);
    this.ended = 1;
  }
  settle(run, how) {
    const { L, got } = PR.settle(this.L, run, how);
    this.led = L;
    this.saved = null;
    return got;
  }
  // main.js: 'Back to the water'
  home0() {
    if (!this.ended) return false;
    this.ended = 0;
    this.run = null;
    const how = this.last,
      then = () => this.c.wipe(() => (this.c.stage.stop(), this.come('end', how)));
    this.went(how.run, how.got, 'won', then);
    return true;
  }
  // down again. how: 'left', and it keeps, or 'fell', and that is that
  back(how) {
    const c = this.c,
      run = this.run;
    c.freeze(false);
    if (this.tut) return (this.untut(), c.wipe(() => this.camp()));
    let got = null;
    if (run && !run.drill && how === 'fell') {
      run.by = this.sim.foe ? this.sim.foe.k : null;
      got = this.settle(run, 'fell');
    }
    this.save();
    const then = () =>
      c.wipe(() => {
        this.run = null;
        c.stage.stop();
        run && run.drill ? this.camp() : this.come('stair', { how, got });
      });
    if (got) return this.went(run, got, how, then);
    then();
  }
  // how a climb went, in the words of somebody who keeps things
  went(run, got, how, then) {
    const m = Math.floor(run.time / 60),
      s = Math.floor(run.time % 60),
      p = this.sim.p.pell;
    let gone = 0;
    this.c.mode('end');
    this.c.held().open({
      name: how === 'won' ? 'All the way up' : 'You came down',
      sub: T.FLOORNAME[run.floor],
      field: 'rose',
      strip: this.c.held().strip({ f: run.floor, r: Math.min(run.room, PR.rooms(run)), n: PR.rooms(run), all: 5, rooms: (f) => PR.ROOMS[f], sub: T.FLOORNAME[run.floor] }), // prettier-ignore
      big: [[got.buttons, got.buttons === 1 ? 'button' : 'buttons', got.buttons ? 'They go in the tin' : ''], [run.eaten.length, 'kept'], [run.spared.length, 'given back']], // prettier-ignore
      news: got.blades.slice(0, 4).map((k) => ({ head: 'Never been in there before', name: DRAWS[k] ? DRAWS[k].name : 'Somebody’s', more: DRAWS[k] ? DRAWS[k].d : '', svg: this.c.held().mark(kindGlyph(k)) })), // prettier-ignore
      rest: [['The climb', [['Time', `${m}:${String(s).padStart(2, '0')}`], ['Falls', run.deaths], ['Caught', Object.values(run.caught || {}).reduce((a, b) => a + b, 0)], ['Found', Object.keys(p.has).length], ['Folded together', Object.keys(p.fold).length]].filter(([, n]) => n !== 0)]], // prettier-ignore
      go: [['on', 'Home', () => gone++ || then(), { id: 'b-on' }]],
    });
  }
  // ------------------------------------------------------------ falling over
  died() {
    const c = this.c,
      run = this.run;
    c.mode('dead');
    if (run.drill) return c.later(() => this.back('left'), 1500);
    this.fell1();
    c.slow(0.3, 1);
    c.A.sting('death');
    c.later(() => {
      if (c.getMode() !== 'dead') return;
      const s = this.sim.stats,
        w = ['gold', 'red', 'early'].sort((a, b) => s[b] - s[a])[0],
        L = document.body.dataset.dev === 'touch' ? { guard: 'Catch', dash: 'Hop' } : c.label(),
        easy = run.fell >= 3 && run.diff !== 'tide',
        why = easy ? 'It could be gentler. Nobody up there would know.' : run.fell > 1 && s[w] ? T.FELLAT[w].replace('{guard}', L.guard).replace('{dash}', L.dash) : T.FELL[(run.deaths - 1) % 3]; // prettier-ignore
      c.held().fell({ who: this.sim.foe ? this.sim.foe.k : null, pell: 1, n: run.deaths, sub: 'Over you go', easy, why });
    }, 1200);
  }
  fell1() {
    const run = this.run;
    run.deaths++;
    run.fell++;
    this.saved = { ...this.saved, deaths: run.deaths, fell: run.fell };
    this.save();
  }
  // the same room from its door, because you asked
  restart() {
    this.fell1();
    this.again();
  }
  again() {
    const run = this.run;
    if (!run || !run.p) return;
    run.p.hp = run.p.max;
    this.load();
    this.c.wipe(() => {
      this.c.cine(null);
      this.c.wipeRigs();
      this.floorOr();
    });
  }

  // ------------------------------------------------------------ the first minute
  lesson() {
    const c = this.c;
    c.stage.stop();
    c.cine(null);
    c.wipeRigs();
    this.run = PR.newRun(random, { ...c.led(), pellrun: this.L }, c.opt.diff);
    this.run.drill = 1;
    this.sim = PR.newSim(this.run, 7, { pellrun: this.L });
    c.take(this.sim, this.body(), this.run);
    c.world.set('tide', 1);
    this.sim.clearField();
    this.sim.state = 'tut';
    this.tut = { i: -1, n: 0, t: 0, ok: 0 };
    document.body.dataset.pellrun = 'tut';
    this.fight();
    $('skip').hidden = false;
    $('skip').textContent = 'Skip lesson';
    c.A.music('tide', 1);
    this.step1();
  }
  dummy(steps, cd = [0.5, 0.9]) {
    const s = this.sim;
    let e = s.enemies.find((q) => q.st !== 'dead');
    if (!e) {
      e = s.spawn('skit', 0, -2.4);
      e.hp = e.max = 1e5;
      e.dmgK = 0.3;
    }
    e.d = { ...e.d, strings: steps ? [{ range: 6, steps }] : [{ range: 0, steps: [] }], cd };
    e.cool = 0.7;
    e.post = 0;
    e.postMax = 1e9;
    return e;
  }
  step1() {
    const t = this.tut,
      s = this.sim,
      id = (T.LESSON[++t.i] || {}).id,
      cut = { pre: 0.35, shape: { t: 'arc', r: 2.5, a: 2 }, dmg: 8, lunge: 2.2, rec: 0.9 };
    t.t = t.ok = t.n = 0;
    t.id = id;
    $('tip').classList.remove('done');
    s.diff = { ...DIFFS[this.run.diff], glint: 1.6, parry: 1.7 };
    if (id === 'catch') this.dummy([cut]);
    if (id === 'draw' || id === 'still') {
      this.dummy(null);
      if (!s.p.pl.b) s.plPut('rush', 2);
    }
    if (id === 'click') {
      const e = this.dummy(null);
      s.plSeam(e, 40);
      e.plT = s.gt + 99;
    }
    if (id === 'hop') this.dummy([{ pre: 0.5, shape: { t: 'disc', r: 2.7 }, red: 1, dmg: 8, rec: 1 }]);
    if (!id) return this.taught();
    this.c.A.play(t.i ? 'charge' : 'ui');
  }
  taught() {
    const c = this.c;
    this.untut();
    this.L.taught = 1;
    this.save();
    c.A.play('win');
    c.mode('wait');
    c.wipe(() => this.set(1));
  }
  untut() {
    this.tut = null;
    document.body.dataset.pellrun = 1;
    $('skip').hidden = true;
    $('tip').classList.remove('on');
  }
  skip() {
    if (!this.on) return false;
    if (this.tut) this.taught();
    return true;
  }
  tutTick() {
    const t = this.tut,
      s = this.sim,
      p = s.p,
      id = t.id,
      q = p.pl,
      need = { move: 2.2, catch: 2, draw: 1, still: 1, click: 1, hop: 1 }[id];
    t.t += 1 / 60;
    if (p.hp < 40) p.hp = 40;
    if (id === 'move') t.n += Math.hypot(p.vx, p.vz) / 60 / 2.2;
    // whatever it needs, it has
    if ((id === 'draw' || id === 'still') && !q.b && p.st === 'free' && t.n < need) s.plPut('rush', id === 'still' ? 1 : 2);
    if (q.b && t.i > 1) q.b.t = max(q.b.t, 4);
    $('tip').style.setProperty('--n', clamp(t.n / need, 0, 1));
    if (t.n >= need) {
      if (!t.ok) {
        t.ok = t.t;
        $('tip').classList.add('done');
        this.c.A.play('ok');
      } else if (t.t - t.ok > 0.6) return this.step1();
    }
    const D = T.LESSON[t.i];
    if (!D) return;
    const L = this.c.label(),
      k = { move: 'move', catch: 'guard', draw: 'atk', still: 'atk', click: 'tech', hop: 'dash' }[id],
      touch = document.body.dataset.dev === 'touch',
      w = touch && k !== 'move' ? { guard: 'Catch', atk: 'Draw', tech: 'Click', dash: 'Hop' }[k] : L[k];
    if ($('tip-t').textContent !== D.t) this.c.say(`${D.t}. ${w}`);
    $('tip-k').textContent = id === 'still' ? `Hold ${w}` : w;
    $('tip-t').textContent = D.t;
    $('tip').classList.add('on');
  }

  // ------------------------------------------------------------ every step, while it is your fight
  step() {
    if (!this.on || this.c.watching()) return;
    const s = this.sim,
      p = s.p,
      q = p.pl;
    if (this.tut) return this.tutTick();
    if (!this.run || this.c.getMode() !== 'fight') return;
    this.run.time += 1 / 60;
    // one line, once ever, when it is some use
    const T0 = s.target();
    if (!q.b && s.t > 6 && this.run.floor + this.run.room > 0 && T0) this.tell('lash');
    if (s.enemies.some((e) => e.st === 'broken')) this.tell('undo');
    if (q.b && q.b.n > 1) this.tell('more');
    if (this.L.told.h_undo && s.plSeams().length > 0 && q.cutT < 0.3) this.tell('clean');
    if (p.pell.kept.length && !q.b) this.tell('kept');
    if (this.L.n > 0 && !q.b && s.t > 20) this.tell('knock');
    if (this.L.n > 0 && q.b && T0 && Math.hypot(T0.x - p.x, T0.z - p.z) > 6) this.tell('spit');
    if (this.L.n > 0 && this.run.floor > 0) this.tell('first');
  }
  caught(k) {
    if (!k || !this.run) return;
    this.run.caught[k] = (this.run.caught[k] || 0) + 1;
  }

  // ------------------------------------------------------------ what happens. True: main.js need not do anything about it
  event(v) {
    const c = this.c,
      { fx, A } = c,
      seen = c.watching(), // it has all happened before: only what it looks like
      s = c.sim(),
      p = s.p,
      e = v.e,
      y = this.you,
      col = v.b && DRAWS[v.b] ? DRAWS[v.b].col : 0xffc93d,
      sh = v.sh,
      burst = (x, z, n, k = 0xffc93d, o = {}) => fx.burst(x, 1.1, z, n, 0, TAU, o.v || 7, k, { up: 4, s: 0.1, T: 0.45, ...o });
    c.from((v.x ?? (e ? e.x : p.x)) - c.focus.x);
    if (seen) c.ring(v);
    switch (v.k) {
      case 'guard':
        make(A, 'plopen');
        return true;
      case 'parry': {
        // in it goes
        if (!seen) this.caught(v.b);
        A.play('parry', { n: p.streak, w: 'drowned' });
        make(A, 'plin');
        if (p.streak > 2 && p.streak % 5 === 3) A.sting('chain');
        y.caught(v.b, v.a);
        const k = DRAWS[v.b].col;
        fx.star(v.x, 1.25, v.z, 1.35, 0xffc400, 0, 0, c.cam);
        fx.ring(v.x, v.z, 1.9, 0.25, 0.26, 0xffffff, 0.3, 1);
        burst(v.x, v.z, 14, k, { v: 9 });
        for (let i = 0; i < 10; i++) {
          // everything for a yard round is on its way in after it
          const a = v.a + (random() - 0.5) * 1.6,
            r = 1.6 + random();
          fx.p(
            p.x + sin(a) * r,
            1.2 + random() * 0.8,
            p.z + cos(a) * r,
            -sin(a) * r * 6,
            1,
            -cos(a) * r * 6,
            0xffffff,
            0.07,
            0.17,
            0,
          );
        }
        c.sh(0.32);
        c.nudge(v.a, -0.25);
        c.rumble(0.8, 0.6, 90);
        c.dab(v);
        if (this.tut && this.tut.id === 'catch') this.tut.n++;
        this.pop();
        return true;
      }
      case 'plblade':
        this.pop();
        return true;
      case 'plgone':
        if (v.why === 'home') {
          make(A, 'plgone');
          c.float('gone home', p.x, p.z, 'dim');
          burst(p.x, p.z, 6, col, { up: 7 });
        }
        if (v.why === 'knocked') (burst(p.x, p.z, 10, col, { up: 6 }), c.float('dropped it', p.x, p.z, 'dim'));
        return true;
      case 'plfull':
        make(A, 'plfull');
        fx.ring(p.x, p.z, 1.5, 0.35, 0.22, 0xffffff, 0.16, 0.9);
        y.kick(1.6);
        return true;
      case 'pldraw':
        this.draws(v, p);
        if (this.tut && (this.tut.id === 'draw' || (this.tut.id === 'still' && v.mode === 's'))) this.tut.n++;
        return true;
      case 'plpass':
        make(A, 'plpass');
        this.stroke(sh, col, v.i % 2 ? -1 : 1, 1);
        return true;
      case 'pllate':
        make(A, 'pllate');
        this.stroke(sh, 0xffffff, -1, 0.9);
        fx.burst(sh.x, 1, sh.z, 8, sh.a0 || 0, 2, 7, col, { s: 0.09, T: 0.3 });
        return true;
      case 'pllash':
        make(A, 'pllash');
        c.later(() => fx.stroke(Array.from({ length: 12 }, (_, i) => [p.x + sin(v.a + (v.flip ? 1 : -1) * 0.5 * (1 - i / 11)) * (0.6 + (v.r * i) / 11), 1.05 + 0.25 * sin((i / 11) * PI), p.z + cos(v.a + (v.flip ? 1 : -1) * 0.5 * (1 - i / 11)) * (0.6 + (v.r * i) / 11)]), 0.3, 0xff3b2f, 0.18), 70); // prettier-ignore
        return true;
      case 'plshove':
        make(A, 'plshove');
        fx.burst(p.x, 0.2, p.z, 8, v.a + PI, 1, 5, 0xfff1d8, { s: 0.12, up: 2 });
        return true;
      case 'plclick': {
        make(A, v.clean ? 'plclean' : 'plclick');
        y.kick(v.clean ? 5 : 3);
        const L = s.enemies.filter((q) => v.L.includes(q.id));
        for (const q of L) {
          // drawn tight, from there to here
          fx.stroke([[p.x, 1.6, p.z], [(p.x + q.x) / 2, 1.5, (p.z + q.z) / 2], [q.x, 1.1, q.z]], v.clean ? 0.16 : 0.09, v.clean ? 0xffffff : 0x7de3ff, 0.26); // prettier-ignore
          fx.star(q.x, 1.3, q.z, v.clean ? 1.25 : 0.85, v.clean ? 0xffc400 : 0x7de3ff, random() * 3, v.clean ? 1.1 : 0.6, c.cam);
          fx.burst(q.x, 1.1, q.z, v.clean ? 14 : 7, 0, TAU, 8, 0xffffff, { s: 0.07, T: 0.3, g: 5 });
        }
        if (v.clean) {
          c.float('click', p.x, p.z, 'good');
          fx.ring(p.x, p.z, 0.3, 2.6, 0.3, 0xffffff, 0.3, 1);
          c.sh(0.4);
          c.slow(0.4, 0.14);
          c.rumble(1, 0.7, 90);
        } else c.sh(0.2);
        if (this.tut && this.tut.id === 'click') this.tut.n++;
        return true;
      }
      case 'plspit':
        make(A, 'plspit');
        fx.burst(p.x + sin(v.a), 1.2, p.z + cos(v.a), 12, v.a, 0.9, 10, col, { s: 0.11, T: 0.3 });
        y.nudge(0, -6);
        y.kick(-3);
        return true;
      case 'plknock':
        make(A, 'plknock');
        [0, 0.17, 0.34].forEach((t, i) => c.later(() => (fx.ring(p.x, p.z, 0.4, 3 + i * 2.4, 0.34, 0xfff1d8, 0.12), y.kick(-1.2)), t * 1000)); // prettier-ignore
        for (const q of s.enemies) if (q.plAsk) c.float('?', q.x, q.z, '');
        return true;
      case 'plfirst':
        make(A, 'plfirst');
        c.float('first', e.x, e.z, 'good');
        fx.star(e.x, 1.6, e.z, 1.7, 0xffffff, v.a, 1.4, c.cam);
        fx.ring(e.x, e.z, 0.4, 3, 0.35, 0xffc400, 0.4, 0.9);
        c.sh(0.55);
        c.slow(0.25, 0.22);
        c.rumble(1, 1, 130);
        return true;
      case 'plstomp':
        make(A, 'plstomp');
        fx.burst(v.x, 0.9, v.z, 14, 0, TAU, 6, INKCOL[e.k] ?? 0xffffff, { up: 5, s: 0.12, spl: 1 });
        fx.star(v.x, 1.5, v.z, 0.9, 0xffc400, 0, 0, c.cam);
        c.sh(0.25);
        return true;
      case 'plland':
        make(A, 'plland');
        fx.burst(v.x, 0.12, v.z, 7, 0, TAU, 4, 0xfff1d8, { up: 1.5, s: 0.1, T: 0.35 });
        return true;
      case 'plstep':
        A.play('step', { x: p.x - c.focus.x });
        if (random() < 0.5) fx.p(v.x, 0.1, v.z, (random() - 0.5) * 2, 1, (random() - 0.5) * 2, 0xfff1d8, 0.09, 0.3, 4);
        return true;
      case 'plmat':
        A.play('boom');
        fx.ring(v.x, v.z, 0.4, 2.8, 0.3, 0xffb596, 0.45);
        c.sh(0.2);
        return true;
      case 'plnote':
        make(A, 'plnote');
        fx.ring(v.x, v.z, 0.4, 3.6, 0.35, 0x7de3ff, 0.4);
        return true;
      case 'plhum':
        fx.ring(p.x, p.z, 0.5, 3.8, 0.5, 0xffc93d, 0.08);
        return true;
      case 'plcoat':
        A.play('ward');
        c.float('on the coat', p.x, p.z, 'good');
        burst(p.x, p.z, 12, 0xc9a0ff);
        return true;
      case 'plchair':
        A.play('gong');
        c.banner(MENDS.first.name, 'You sit down on it instead');
        return true;
      case 'plbutton':
        A.play('ward');
        c.banner('Ping', 'It was only a button');
        burst(p.x, p.z, 20, 0xffffff, { up: 8 });
        return true;
      case 'plpinch':
        c.float('mine', e.x, e.z, 'good');
        return true;
      case 'plstitch':
        fx.stroke([[v.a.x, 1.1, v.a.z], [(v.a.x + v.b.x) / 2, 1.7, (v.a.z + v.b.z) / 2], [v.b.x, 1.1, v.b.z]], 0.08, 0x7de3ff, 0.35); // prettier-ignore
        return true;
      case 'plturned':
        c.float('turned aside', e.x, e.z, 'dim');
        if (!seen) this.tell('raise');
        return true;
      case 'plraise':
      case 'plaside':
        if (v.k === 'plaside') (A.play('dash'), fx.burst(e.x, 0.3, e.z, 9, 0, TAU, 5, 0x5b2a9d, { spl: 1, s: 0.14, up: 2 }));
        return true;
      case 'dash':
        A.play('dash');
        A.play('khop');
        fx.burst(v.x, 0.15, v.z, 10, v.a + PI, 1.6, 5, 0xfff1d8, { s: 0.12, up: 2, T: 0.35 });
        return true;
      case 'slip':
        A.play('slip');
        c.float('over', p.x, p.z, 'good');
        c.slow(0.45, 0.12);
        if (this.tut && this.tut.id === 'hop') this.tut.n++;
        return true;
      case 'hit': {
        const big = v.how === 'tech',
          k = big && p.pl.out ? DRAWS[p.pl.out.k].col : 0xffffff;
        c.jolt(v);
        c.pay(v);
        if (v.how === 'cut') A.play('hit', { k: e.k, w: 'question', n: p.pl.lash % 2 });
        else if (v.how !== 'ink') A.play(big ? 'heavy' : 'hit', { k: e.k, w: p.pl.out && p.pl.out.k === 'heavy' ? 'penance' : 'drowned' });
        fx.burst(v.x, 1.0, v.z, big ? 16 : 6, v.a, 1.7, big ? 11 : 6, INKCOL[e.k] ?? 0xffffff, { spl: 1, s: big ? 0.15 : 0.09, up: 4 });
        if (v.how !== 'ink') fx.star(v.x - sin(v.a) * e.r, 1.25, v.z - cos(v.a) * e.r, big ? 1.2 : 0.6, big ? k : 0xffffff, v.a, big ? 1.2 : 0.5, c.cam);
        c.sh(big ? 0.34 : 0.1);
        c.rigKick(e, big ? -5 : -2);
        c.nudge(v.a, big ? 0.4 : 0.1);
        if (big) c.rumble(0.3, 0.5, 60);
        return true;
      } // prettier-ignore
      case 'hurt':
        A.play('hurt');
        A.play('knock');
        fx.burst(p.x, 1, p.z, 12, v.a + PI, 2.2, 7, 0x8a2250, { s: 0.11 });
        fx.burst(p.x, 1.6, p.z, 6, v.a + PI, 2, 5, 0xc8f03c, { spl: 1, s: 0.1 });
        c.sh(0.55);
        y.kick(-5);
        y.nudge(4 * sin(v.a - p.a), -9);
        c.ouch();
        c.rumble(1, 0.4, 160);
        return true;
      case 'block':
        A.play('block');
        A.play('knock');
        c.sh(0.18);
        y.nudge(0, -4);
        c.float('shut', p.x, p.z, 'dim');
        return true;
      case 'eat':
        A.play('reel');
        return true;
      case 'bite':
        // and that is theirs, and now it is yours, and they are done up to the neck
        make(A, 'plfold');
        fx.burst(e.x, 1.1, e.z, 22, 0, TAU, 7, 0xff3b2f, { s: 0.1, up: 6, T: 0.6 });
        fx.star(e.x, 1.4, e.z, 1.2, 0xffc400, 0, 0, c.cam);
        c.float('undone', e.x, e.z, 'good');
        c.sh(0.4);
        y.kick(6);
        c.rumble(1, 1, 120);
        this.pop();
        return true;
      case 'kill':
        A.play('kill', { k: e.k });
        A.play('puffed');
        fx.burst(e.x, 1, e.z, 16, 0, TAU, 7, INKCOL[e.k] ?? 0xffffff, { s: 0.13, up: 6 });
        fx.burst(e.x, 0.2, e.z, 9, 0, TAU, 4, 0xfff1d8, { s: 0.14, up: 2 });
        return true;
      case 'selfcut':
        fx.slash(v.x, 1.05, v.z, v.a, 2.3, 2.4, 1, 0xff4f8b, { T: 0.24 });
        A.play('swing', { n: 1 });
        return true;
      case 'heal':
        if (v.n > 1) (A.play('heal'), c.float('+' + v.n, p.x, p.z, 'good'));
        return true;
      case 'empty':
        A.play('empty');
        return true;
      case 'charge':
      case 'swing':
        return true;
      case 'spawn':
      case 'guest':
        if (v.k === 'guest') return (seen || this.guest(e), true);
        return false;
      case 'left':
        A.play('left');
        burst(e.x, e.z, 20, INKCOL[e.k] ?? 0xffffff, { up: 5 });
        fx.splat(e.x, e.z, 0.8, 0x7a3bd0);
        if (!seen) {
          const M = T.WET.meet[this.wetN()] || T.WET.after[this.wetN() % T.WET.after.length];
          this.parting = M.left;
          this.L.wets = this.wetN() + 1;
          this.run.prints = this.run.prints.map((q) => (q[0] === this.run.floor ? [...q.slice(0, 2), 1] : q));
          this.run.beat++;
        }
        return true;
      case 'clear':
        if (seen) return true;
        c.ring(v);
        this.cleared();
        return true;
      case 'kneel':
        if (!seen) c.ring(v);
        A.play('break');
        fx.ring(e.x, e.z, 0.4, 7, 0.9, 0xffffff, 0.9);
        c.sh(0.8);
        c.clearMarks();
        c.jolt(v);
        c.pay(v);
        if (!seen) this.kneeled(e);
        return true;
      case 'dead':
        if (!seen) c.ring(v);
        A.play('break');
        fx.burst(p.x, 0.8, p.z, 26, 0, TAU, 7, 0x8a2250, { s: 0.13, up: 6 });
        fx.burst(p.x, 1.2, p.z, 14, 0, TAU, 5, 0xffc93d, { s: 0.1, up: 7 });
        if (!seen) this.died();
        return true;
    }
    return v.k.startsWith('pl');
  }
  // the picture a cut leaves. sh: the very shape that it cut
  stroke(sh, col, dir = 1, big = 1) {
    const fx = this.c.fx;
    if (sh.t === 'arc') fx.slash(sh.x, 1.05, sh.z, sh.a0, sh.r, min(6, sh.a), dir, col, { w: 1.25 * big, T: 0.34, tilt: 0.3 * dir });
    else if (sh.t === 'line') {
      fx.pierce(sh.x + sin(sh.a0) * 0.3, 1.05, sh.z + cos(sh.a0) * 0.3, sh.a0, sh.len, col, min(1.25, sh.w * 0.62), 0.3);
      fx.stroke([0, 0.33, 0.66, 1].map((u) => [sh.x + sin(sh.a0) * sh.len * u, 0.35, sh.z + cos(sh.a0) * sh.len * u]), sh.w, col, 0.22);
    } else {
      fx.slash(sh.x, 0.9, sh.z, sh.a0 || 0, sh.r, 5.9, dir, col, { w: 1.1 * big, T: 0.36, tilt: 0.12 });
      fx.ring(sh.x, sh.z, 0.3, sh.r * 1.05, 0.3, col, 0.4);
    }
  } // prettier-ignore
  draws(v, p) {
    const c = this.c,
      { fx, A } = c,
      D = DRAWS[v.b],
      m = D[v.mode],
      s = v.mode === 's';
    make(A, s ? 'plbig' : 'plquick');
    if (DRAWS[v.b].y || DRAWS[v.b].m) A.play('swing', { n: s ? 2 : 0, w: v.b.startsWith('y_') ? v.b.slice(2) : 'penance' });
    this.you.kick(s ? 4 : 2);
    this.said = { t: 1.5, s: m.name };
    this.pop();
    c.later(() => {
      if (p.st !== 'atk') return;
      const o = p.pl.out,
        at = (o && o.at) || v.sh;
      this.stroke(at, D.col, 1, s ? 1.2 + 0.2 * (v.n - 1) : 0.9);
      if (m.back) this.stroke({ ...at, a0: at.a0 + PI }, 0xffffff, -1, 0.9);
      if (m.ring) fx.ring(at.x, at.z, 0.4, m.ring.max, 0.62, D.col, 0.55, 0.9);
      if (m.bed) this.bed(at, m.bed, D.col);
      if (v.go) fx.burst(p.x, 0.2, p.z, 12, v.a + PI, 0.8, 8, 0xfff1d8, { s: 0.12, up: 2 });
      if (s) {
        c.sh(0.3 + 0.08 * v.n);
        if (at.t === 'disc') (A.play('slam'), fx.burst(at.x, 0.2, at.z, 20, 0, TAU, 7, 0xfff1d8, { up: 5, s: 0.13 }));
      }
    }, 62);
  }
  bed(at, b, col) {
    const fx = this.c.fx,
      n = Math.round(b.t / 0.12);
    for (let i = 0; i < n; i++) this.c.later(() => {
      const a = random() * TAU,
        r = b.r * Math.sqrt(random());
      fx.p(at.x + sin(a) * r, 0.15, at.z + cos(a) * r, 0, 2.6, 0, i % 3 ? col : 0xffffff, 0.16, 0.5, 0);
      if (!(i % 4)) fx.ring(at.x, at.z, b.r * 0.9, b.r, 0.5, col, 0.08);
    }, i * 120);
  } // prettier-ignore
  pop() {
    const h = $('plhud');
    h.classList.remove('pop');
    void h.offsetWidth;
    h.classList.add('pop');
  }

  // ------------------------------------------------------------ what is on the screen while you fight
  hud() {
    if (!this.on || !this.run || this.c.watching()) return;
    const s = this.sim,
      p = s.p,
      q = p.pl,
      b = q.b,
      h = $('plhud'),
      c = this.c,
      touch = document.body.dataset.dev === 'touch',
      seams = s.plSeams().length,
      broke = s.enemies.find((e) => e.st === 'broken' && !e.bit && Math.hypot(e.x - p.x, e.z - p.z) < 3.6 + e.r),
      kept = !b && s.plKept(),
      tw = seams ? 'click' : b ? 'spit' : 'knock',
      aw = broke ? 'undo' : b || kept ? 'atk' : 'lash';
    if (this.said && (this.said.t -= 1 / 30) <= 0) this.said = null;
    if (this.hintT > 0 && (this.hintT -= 1 / 30) <= 0) $('plhint').classList.remove('on');
    h.style.setProperty('--t', b ? clamp(b.t / s.plHold, 0, 1) : 0);
    const D = b && DRAWS[b.k],
      key = [
        b && b.k,
        b && b.n,
        q.under && q.under.k,
        s.plEdges,
        this.said && this.said.s,
        seams,
        tw,
        aw,
        touch,
        kept,
        p.pell.button,
      ].join();
    if (key !== this.hk) {
      this.hk = key;
      h.classList.toggle('has', !!b);
      h.style.setProperty('--plc', b ? '#' + D.col.toString(16).padStart(6, '0') : '#ffc93d');
      $('plb').replaceChildren(el('i'), svg(b ? kindGlyph(b.k) : GLYPHS.empty));
      const w = $('plw');
      w.children[0].textContent = this.said ? this.said.s : b ? D.name : kept ? DRAWS[kept].name + ', kept' : 'Empty';
      w.children[1].replaceChildren(
        ...Array.from({ length: s.plEdges }, (_, i) => el('i', b && i < b.n ? 'f' : '')),
        el('em', '', seams ? (touch ? `${seams} open` : `${c.label().tech}: click`) : q.under ? 'and one under' : ''),
      );
      if (touch) {
        $('t-atk').textContent = { undo: 'Undo', atk: 'Draw', lash: 'Strap' }[aw];
        $('t-te').textContent = { click: 'Click', spit: 'Spit', knock: 'Knock' }[tw];
      }
      $('t-atk').classList.toggle('eat', !!broke);
      $('t-te').classList.toggle('dry', tw === 'knock' && q.knock > 0);
    }
  }
  word(e) {
    void e;
    return this.on ? 'UNDO' : '';
  }
  dots() {
    const r = this.run;
    if (!r || r.drill || r.floor === PR.TOP) return [];
    return Array.from({ length: PR.rooms(r) + 1 }, (_, i) =>
      el('i', (i < r.room ? 'done' : i === r.room ? 'now' : '') + (i === PR.rooms(r) ? ' m' : '')),
    );
  }
  // what you have, on the pause sheet
  // the front of the game, for somebody who has found this
  titled(row) {
    if (this.on) this.off();
    let b = $('b-pell');
    if (!b) {
      b = el('button', 'btn alt');
      b.id = 'b-pell';
      b.append('The other one', el('small', '', ''));
      b.onclick = () => {
        this.c.A.start();
        this.c.A.play('knock');
        this.enter('title');
      };
      row.append(b);
    }
    b.hidden = !this.found;
    if (!this.found) return;
    this.led = null;
    const r = this.L.run;
    b.querySelector('small').textContent = r ? `${T.FLOORNAME[r.floor]}` : 'Is at home';
  }
}
const low = (s) => s[0].toLowerCase() + s.slice(1),
  strip = (s) => s,
  wrap = (L) => {
    const g = el('div', 'g');
    g.append(...L);
    return g;
  };
function svg(d) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
    p = document.createElementNS(s.namespaceURI, 'path');
  s.setAttribute('viewBox', '0 0 48 48');
  p.setAttribute('d', d);
  const m = p.cloneNode();
  m.setAttribute('class', 'mis');
  s.append(m, p);
  return s;
}
void THREE;
void FINDS;
void PICS;
void mendPell;
