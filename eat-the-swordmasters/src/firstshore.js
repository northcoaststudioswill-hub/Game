// Finding your way about the shore: whoever matters today has a gold mark, which stays at the edge of the picture when they are out of it,
// and there is a list of everybody and everything. Press a name, or a mark, and you walk there by yourself.
import { QUARTERS, quarterOf } from './firstplots.js';
import * as I from './input.js';
const $ = (id) => document.getElementById(id),
  el = (t, c, s) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (s != null) e.textContent = s;
    return e;
  },
  { hypot, atan2, max, min, abs, sin } = Math,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const CSS = `
#sh-marks i{margin:0;translate:-50% -100%;transition:opacity .2s}#sh-marks i.dim{width:17px;height:17px;border-width:3px;border-radius:50%}#sh-marks i.dim u{display:none}#sh-marks i.away{display:none}
#sh-marks i.main{display:flex;background:var(--gold);width:52px;height:30px;border-radius:15px;pointer-events:auto;cursor:pointer}#sh-marks i.main::before{content:'';position:absolute;inset:-10px}
#sh-marks i.main.off{translate:-50% -50%;width:44px;height:44px;border-radius:50%}#sh-marks i.main.off u{display:none}#sh-marks i.main.off::after{content:'';width:0;height:0;border:9px solid transparent;border-left:14px solid var(--ink);border-right:0;transform:rotate(var(--a,0rad))}
#sh-up{pointer-events:auto;cursor:pointer;min-height:44px}
#sh-go{left:auto!important;right:clamp(14px,2.6vw,34px);top:clamp(14px,2.4vw,30px)!important;pointer-events:auto;background:var(--cream);font-weight:700;font-size:16px;min-height:44px;padding:8px 14px;box-shadow:0 0 0 2.5px var(--ink);display:flex;gap:9px;align-items:center}#sh-go kbd{font:700 13px Familjen,sans-serif;background:var(--ink);color:var(--cream);padding:1px 7px}#sh-go kbd:empty{display:none}#sh-go.off{visibility:hidden}
#shore:has(#sh-go:not([hidden])) #sh-gift{top:calc(clamp(14px,2.4vw,30px) + 56px)!important}
body[data-dev=touch] #sh-go{right:74px;top:12px!important;min-height:48px;padding:8px 12px}@media(orientation:portrait) and (max-width:760px){body[data-dev=touch] #sh-go{right:14px;top:70px!important}}
body[data-place=shore] #mk{top:auto;bottom:max(20px,env(safe-area-inset-bottom));transform:translate(-50%,140%)}body[data-place=shore] #mk.on{transform:translate(-50%,0)}body[data-place=shore][data-dev=touch] #mk{left:14px;transform:translateY(140%);max-width:calc(100vw - 150px)}body[data-place=shore][data-dev=touch] #mk.on{transform:none}
#goto{background:var(--scrim);align-items:center;justify-content:center}#goto .sheet{width:min(760px,100%);padding-top:0}#goto .top{position:sticky;top:0;z-index:2;background:var(--cream);display:flex;justify-content:space-between;align-items:center;padding:20px 0 8px;gap:10px}
#goto h3{margin:10px 0 6px}#goto .gl{display:flex;flex-wrap:wrap;gap:7px}#goto .gl button{background:#fff;box-shadow:inset 0 0 0 2.5px var(--ink);min-height:44px;padding:6px 13px;font-weight:600;font-size:16px;display:flex;align-items:center;gap:8px}#goto .gl button:is(:hover,:focus-visible){background:var(--gold)}
#goto .gl button.main{background:var(--gold)}#goto .gl button.new::before{content:'';width:9px;height:9px;border-radius:50%;background:var(--red);flex:none}
@media(max-height:480px){#goto .top{padding:12px 0 6px}#goto h3{margin:6px 0 4px}#sh-go{font-size:15px}}
`;
export class About {
  // c: { shore, show, panel, A, still }
  constructor(c) {
    this.c = c;
    document.head.append(el('style', '', CSS));
    const P = el('section', 'panel'),
      sh = el('div', 'sheet'),
      top = el('div', 'top'),
      back = el('button', 'btn', 'Back');
    P.id = 'goto';
    P.setAttribute('role', 'dialog');
    P.setAttribute('aria-label', 'Go to');
    back.id = 'goto-b';
    back.onclick = () => (c.A.play('ui'), c.show(null));
    top.append(el('h2', '', 'Go to'), back);
    this.list = el('div');
    sh.append(top, this.list);
    P.append(sh);
    document.body.append(P);
    const b = (this.b = el('button'));
    b.id = 'sh-go';
    b.hidden = true;
    b.append(el('span', '', 'Go to'), el('kbd'));
    b.onclick = () => (c.A.start(), this.open(), b.blur());
    $('shore').append(b);
    $('sh-up').onclick = () => this.walk({ id: 'stair', ...this.stair() });
    // and first in the menu on the shore, for whoever looks there
    const m = el('button', 'btn alt', 'Go to');
    m.id = 'sm-go';
    m.onclick = () => (c.A.play('ok'), this.open());
    const row = $('sm-back');
    if (row) row.after(m);
  }
  get S() {
    return this.c.shore();
  }
  stair() {
    const [x, z] = this.S.L.stair;
    return { x, z: z - 1 };
  }
  // the one thing worth doing today: what is written in the sand, or two people who are waiting for you to listen
  get main() {
    const S = this.S,
      q = S.story && S.story.slip && S.story.q;
    if (q && q.at && q.at !== 'stair' && S.things.some((t) => t.id === q.at)) return q.at;
    return S.act && !S.act.done ? S.act.m.who[0] : null;
  }
  // everything there is to walk to, by quarter. The swords are one thing, and so are the ways of setting out
  rows() {
    const S = this.S,
      tall = S.tall ? 'tall' : 'wide',
      by = {};
    let sword = 0,
      way = 0;
    for (const t of S.things) {
      let name = t.name();
      if (t.id.startsWith('blade_')) {
        if (sword++) continue;
        name = 'Your swords';
      } else if (t.id.startsWith('way_')) {
        if (way++) continue;
        name = 'How to set out';
      } else if (t.id === 'tide') name = `The tide: ${name.toLowerCase()}`;
      else if (t.id === 'sand') name = 'The writing in the sand';
      const near = Object.entries(QUARTERS).map(([k, q]) => [hypot(q[tall][0] - t.x, q[tall][1] - t.z), k]).sort((a, b) => a[0] - b[0])[0][1],
        k = quarterOf(t.id) || near;
      (by[k] ||= []).push({ t, name: name[0].toUpperCase() + name.slice(1), nu: !!(t.new && t.new()) });
    }
    return Object.keys(QUARTERS)
      .filter((k) => by[k])
      .map((k) => [QUARTERS[k].name, by[k].sort((a, b) => !!b.t.talk - !!a.t.talk)]);
  } // prettier-ignore
  // worth having once there is more than you can see from where you are standing
  get useful() {
    return this.S.things.filter((t) => !/^(blade_|way_)/.test(t.id)).length + this.S.late.length > 7;
  }
  open() {
    while (this.S.late.length) this.S.tardy(); // everybody, by the time there is a list of them
    const main = this.main,
      btn = (n, t, c = '') => {
        const b = el('button', c, n);
        b.onclick = () => (this.c.A.play('ok'), this.c.show(null), this.walk(t));
        return b;
      };
    this.list.replaceChildren(
      ...this.rows().flatMap(([name, L], i) => {
        const g = el('div', 'gl');
        if (!i) g.append(btn('Up the stair', { id: 'stair', ...this.stair() }));
        g.append(...L.map(({ t, name, nu }) => btn(name, t, t.id === main ? 'main' : nu ? 'new' : '')));
        return [el('h3', '', name), g];
      }),
    );
    this.list.firstElementChild.nextElementSibling.firstElementChild.dataset.first = 1;
    this.c.show('goto');
    this.list.parentElement.scrollTop = 0;
  }
  walk(t) {
    const S = this.S;
    if (!S.on) return;
    S.goal = { t, x: t.x, z: t.z, n: 0 };
    S.hold = 0;
  }
  // every frame. dots: what shore.js made, one for each person or thing that can have something new
  marks(dots, open) {
    const S = this.S,
      p = S.sim().p,
      W = innerWidth,
      H = innerHeight,
      put = [],
      b = this.b;
    // who matters, and whether there is a list worth having, does not change from one frame to the next
    if (!(this.beat = ((this.beat || 0) + 1) % 10) || this.on !== dots) {
      this.on = dots;
      this.top = this.main;
      const use = this.useful,
        key = I.device === 'kb' ? 'Tab' : I.device === 'pad' ? I.LABEL.pad.swap : '';
      if (b.hidden === use) b.hidden = !use;
      if (b.lastChild.textContent !== key) b.lastChild.textContent = key;
    }
    if (this.shut !== !!open) b.classList.toggle('off', (this.shut = !!open));
    if (open) return;
    const main = this.top;
    for (const { t, d } of dots) {
      const top = t.id === main;
      if (!top && !d.classList.contains('on')) continue;
      const q = S.proj(t.x, t.h, t.z),
        off = q[0] < 24 || q[0] > W - 24 || q[1] < 30 || q[1] > H - 10;
      const c = top ? (off ? 'on main off' : 'on main') : off ? 'on away' : hypot(t.x - p.x, t.z - p.z) > 6 ? 'on dim' : 'on';
      if (d.className !== c) d.className = c;
      if (!top && off) continue;
      if (top && off) {
        // at the edge of the picture, pointing the way
        const cx = W / 2,
          cy = H / 2,
          a = atan2(q[1] - cy, q[0] - cx);
        q[0] = clamp(q[0], 40, W - 40);
        q[1] = clamp(q[1], 120, H - (I.device === 'touch' ? 170 : 60));
        d.style.setProperty('--a', a + 'rad');
        d.onclick = () => this.walk(t);
      } else {
        if (top) d.onclick = () => this.walk(t);
        for (const o of put) if (abs(q[0] - o[0]) < 46 && abs(q[1] - o[1]) < 27) q[1] = o[1] - 29;
        q[1] += top ? -4 + 4 * sin(S.clock0 * 4) : 0;
      }
      put.push(q);
      d.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`;
    }
    // and the way up, always in the picture, and never behind what is written in the corners
    const [x, z] = S.L.stair,
      a = S.proj(x, 2.95, z + 0.45),
      u = $('sh-up'),
      off = a[1] < 40 || a[0] < 20 || a[0] > W - 20,
      ux = clamp(a[0], 40, W - 40);
    let uy = min(H - 200, max(off ? (S.tall ? 178 : 112) : 74, a[1]));
    if (this.beat === 1 || !this.boxes) this.boxes = ['sh-sand', 'sh-go', 't-pause'].map((id) => $(id)).filter((e) => e && e.offsetParent && !e.hidden).map((e) => e.getBoundingClientRect()); // prettier-ignore
    for (const q of this.boxes) if (ux + 34 > q.left && ux - 34 < q.right && uy - 66 < q.bottom) uy = q.bottom + 72;
    u.style.transform = `translate(${ux.toFixed(1)}px,${(uy + 4 * sin(S.clock0 * 3)).toFixed(1)}px)`;
  }
}
