// The drawn map of the coast: cliff along the top, sand under it, the sea along the bottom, and something coming from the left.
// Held upright it is turned so that the journey goes up the page. It only draws; road.js decides everything it shows.
import * as R from './road.js';
import { PAL } from './world.js';
import { C } from './gfx.js';
const NS = 'http://www.w3.org/2000/svg',
  { sin, cos, PI, max, min, round } = Math;
const el = (t, a = {}, ...k) => {
  const e = document.createElementNS(NS, t);
  for (const q in a) e.setAttribute(q, a[q]);
  e.append(...k);
  return e;
};
const h = (t, c, s) => {
  const e = document.createElement(t);
  if (c) e.className = c;
  if (s != null) e.textContent = s;
  return e;
};
const hex = (n) => '#' + C(n).getHexString();
export const MARKS = {
  someone: 'M24 8a7 7 0 1 0 1 0M10 42q2-18 14-18t14 18zM36 8q6 0 6 5t-5 5',
  flotsam: 'M8 18h32v22H8zM8 26h32M24 18v22M24 18q-10-2-8-8t8 8q0-12 8-8t-8 8',
  deep: 'M6 14h36M12 14v28M36 14v28M24 14v10M18 30q6-8 12 0-6 8-12 0z',
  master: 'M24 4l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1zM24 38v8',
  end: 'M4 28q10-18 20 0t20 0M10 38q7-9 14 0t14 0M17 14a2 2 0 1 0 1 0M31 14a2 2 0 1 0 1 0',
  horse: 'M34 8q-12-6-16 6-1 6 5 11 7 6 1 13-5 5-10 0-3-5 2-7M34 8l8 5-8 3M18 14l-6-3M18 20l-7 0M20 25l-6 4',
  pen: 'M10 26q0-16 14-16t12 14q-3-8-10-7t-7 9zM12 28q-4 14 14 12M30 34l12 8M42 42l-7-1',
  house: 'M8 22L24 8l16 14M12 20v14h24V20M20 34V25h8v9M14 34l-4 9M34 34l4 9M24 34v9',
  wait: 'M12 6h24M12 42h24M15 6q0 12 9 18-9 6-9 18M33 6q0 12-9 18 9 6 9 18M20 38q4-6 8 0',
  sand: 'M12 34q-4-8 2-10t4 8-6 2zM30 20q-4-8 2-10t4 8-6 2zM18 42h2M36 26h2',
  raft: 'M6 30h36l-4 7H10zM24 30V8M24 10q12 4 10 14H24M4 42q5-4 10 0t10 0 10 0 10 0',
  path: 'M10 44q22-6 10-16T36 6M4 44h12M30 6h12',
};
const TIDY = ['Low water', 'Coming in', 'High water', 'Going out'];
export const CSS = `#road{padding:0;background:var(--ink)}#road .in{display:grid;width:100%;height:100%;grid-template-rows:minmax(0,1fr) auto}
#rm-map{position:relative;overflow:hidden;min-height:0}#rm-map svg{position:absolute;inset:0;width:100%;height:100%;display:block}
#rm-map .nd{cursor:pointer}#rm-map .nd circle.b{transition:r .15s}#rm-map .nd:not(.go){cursor:default}
#rm-head{position:absolute;left:clamp(12px,2.4vw,30px);top:clamp(10px,2vw,24px);pointer-events:none;max-width:78%}#rm-head h2{background:var(--ink);color:var(--cream);padding:.05em .34em .16em;font-size:clamp(24px,3.7vw,44px);width:max-content;max-width:100%}#rm-head p{background:var(--cream);width:max-content;max-width:min(560px,100%);padding:4px 13px 5px;font-weight:600;font-size:16px}
#rm-w{position:absolute;right:clamp(12px,2.4vw,30px);top:clamp(10px,2vw,24px);background:var(--ink);color:var(--cream);padding:7px 12px 8px;display:flex;gap:10px;align-items:center;font-weight:700;font-size:15px}#rm-w svg{position:static;width:34px;height:34px}
#rm-kept{position:absolute;right:clamp(12px,2.4vw,30px);bottom:12px;background:var(--cream);padding:4px 12px 5px;font-size:14px;font-weight:600;max-width:min(330px,60%)}
#rm-l{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:12px;padding:14px clamp(12px,2.4vw,30px) 18px;background:var(--ink)}
.way{position:relative;background:var(--cream);min-height:64px;padding:11px 14px 12px 64px;display:grid;align-content:center;gap:1px;transition:transform .12s,background .12s;box-shadow:inset 0 0 0 3px var(--cream),inset 0 0 0 5px var(--ink)}
.way:hover,.way:focus-visible{background:#fff;transform:translateY(-3px)}.way.no,.way.no:hover{background:color-mix(in srgb,var(--cream) 34%,var(--ink));color:var(--cream);transform:none;cursor:default;box-shadow:none}
.way svg{position:absolute;left:11px;top:50%;width:42px;height:42px;margin-top:-21px;fill:none;stroke:currentColor;stroke-width:3.6;stroke-linejoin:round;stroke-linecap:round}.way b{font:400 18px/1.12 Dela,Impact}.way em{font-style:normal;font-weight:700;font-size:15px;line-height:1.25}.way span{font-size:14px;line-height:1.3}.way i{font-style:normal;font-weight:700;font-size:13px;opacity:.8}
.way.wait{background:#bfe6ff}.way.back{background:#ffe2b0}.way.boss{background:var(--gold)}
@media(orientation:portrait){#rm-l{grid-auto-flow:row;grid-auto-columns:auto;gap:8px;padding:10px 12px 14px;max-height:52vh;overflow:auto;touch-action:pan-y}.way{min-height:58px;padding:7px 12px 8px 58px}.way svg{width:38px;height:38px;margin-top:-19px}.way b{font-size:16px}#rm-kept{bottom:8px;font-size:13px}#rm-head p{font-size:15px}#rm-w{top:auto;bottom:8px;right:auto;left:12px;font-size:14px;padding:4px 10px}#rm-w svg{width:26px;height:26px}#rm-head{max-width:92%}}
@media(max-height:480px) and (orientation:landscape){#road .in{grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(0,1.25fr) minmax(280px,1fr)}#rm-l{grid-auto-flow:row;grid-auto-columns:auto;align-content:center;gap:7px;padding:10px 14px 10px 10px;overflow:auto;touch-action:pan-y}.way{min-height:52px;padding:5px 10px 6px 50px}.way svg{width:32px;height:32px;left:9px;margin-top:-16px}.way b{font-size:15px}.way em{font-size:14px}.way span{font-size:13px;line-height:1.2}#rm-head h2{font-size:22px}#rm-head p{font-size:13px;padding:2px 9px 3px}#rm-w{top:auto;bottom:8px;font-size:13px;padding:4px 9px}#rm-w svg{width:24px;height:24px}#rm-kept{right:auto;left:12px;bottom:8px;font-size:13px;max-width:52%}#rm-head{max-width:96%}}
@media(prefers-reduced-motion:reduce){#road *{animation:none!important;transition:none!important}}
@keyframes bob{50%{transform:translateY(-4px)}}#rm-you{animation:bob 1.8s ease-in-out infinite}#rm-it{animation:bob 3.4s ease-in-out infinite}`;

const glyph = (d) => {
  const s = el('svg', { viewBox: '0 0 48 48' });
  s.append(el('path', { d }));
  return s;
};
export class RoadMap {
  // o: { glyph(id) -> path, icon(kind) }
  constructor(o) {
    this.o = o;
    const p = document.createElement('section');
    p.className = 'panel';
    p.id = 'road';
    p.innerHTML =
      '<div class="in"><div id="rm-map"><div id="rm-head"><h2></h2><p></p></div><div id="rm-w"><i></i><span></span></div><div id="rm-kept"></div></div><div id="rm-l"></div></div>';
    document.body.insertBefore(p, document.getElementById('maw'));
    this.box = p.querySelector('#rm-map');
    this.list = p.querySelector('#rm-l');
    this.svg = null;
    addEventListener('resize', () => p.classList.contains('on') && this.Q && this.draw(this.Q, true));
  }
  // where a place is on the paper, in pixels
  at(n) {
    const u = (n.c + n.w * 0.7) * this.S,
      v = (this.up ? [0.21, 0.47, 0.76] : [0.27, 0.51, 0.77])[n.lane] * this.H + n.h * this.H * 0.09;
    return this.up ? [v, -u] : [u, v];
  }
  mark(n) {
    return MARKS[n.kind === 'master' ? n.who : n.kind === 'start' ? 'raft' : n.kind] || this.o.path(n.kind) || MARKS.end;
  }
  // Q: { R, run, line, pick(id), wait() }
  draw(Q, again) {
    this.Q = Q;
    const { R: J } = Q,
      M = R.chart(J),
      me = R.node(J),
      w = R.water(J),
      W = this.box.clientWidth || innerWidth,
      Hh = this.box.clientHeight || innerHeight * 0.6;
    this.up = Hh > W * 0.86;
    this.H = this.up ? W : Hh;
    const long = this.up ? Hh : W;
    this.S = this.up ? max(74, min(112, long / 4.4)) : max(92, min(176, long / 7.4));
    const S = this.S,
      H = this.H,
      ways = R.ways(J),
      open = new Map(ways.map((q) => [q.to.id, q]));
    const s = el('svg', { viewBox: `0 0 ${W} ${Hh}`, 'aria-hidden': 'true' }),
      g = el('g');
    s.append(g);
    // along the paper first, then turned if it is to be read upwards
    const P = (u, v) => (this.up ? `${v.toFixed(1)} ${(-u).toFixed(1)}` : `${u.toFixed(1)} ${v.toFixed(1)}`),
      rnd = R.rng(J.seed + 5),
      N = R.ENDCOL + 3,
      wob = (k, a, f) =>
        Array.from(
          { length: N * 4 + 9 },
          (_, i) => a * sin(i * 0.9 + k) + a * 0.7 * sin(i * 0.37 + k * 2) + (rnd() - 0.5) * a * 0.8 + f,
        );
    const curve = (L, from = 0, to = L.length - 1) => {
      let d = '';
      for (let i = from; i <= to; i++) d += (i === from ? 'M' : 'L') + P((i / 4 - 2) * S, L[i]);
      return d;
    };
    const top = wob(1, H * 0.018, H * (this.up ? 0.315 : 0.37)),
      foot = top.map((v, i) => v + H * (0.05 + 0.014 * sin(i * 1.3))),
      shore = wob(4, H * 0.026, H * (this.up ? [0.67, 0.6, 0.5, 0.6] : [0.69, 0.63, 0.54, 0.63])[w]), // how much sand there is today
      low = wob(4, H * 0.026, H * (this.up ? 0.67 : 0.69));
    const down = (L) =>
      curve(L) +
      'L' +
      P(N * S + 400, L[L.length - 1]) +
      'L' +
      P(N * S + 400, -300) +
      'L' +
      P(-2 * S - 300, -300) +
      'L' +
      P(-2 * S - 300, L[0]) +
      'Z';
    const sea = hex(0x1c55b8),
      ink = '#1b0d2b',
      cream = '#fff4dc';
    g.append(el('rect', { x: -4000, y: -6000, width: 9000, height: 12000, fill: sea }));
    // the sea, ruled
    for (let i = 0; i < 9; i++) {
      const y = H * (0.6 + i * 0.055),
        L = Array.from({ length: N * 4 + 9 }, (_, j) => y + H * 0.012 * sin(j * 1.1 + i * 2) + H * 0.008 * sin(j * 0.45 + i));
      g.append(
        el('path', {
          d: curve(L),
          fill: 'none',
          stroke: i % 3 ? '#3f7fe0' : '#8fc4ff',
          'stroke-width': i % 3 ? 2 : 2.6,
          'stroke-dasharray': `${40 + i * 9} ${18 + ((i * 13) % 40)}`,
          opacity: 0.8,
        }),
      );
    }
    // sand that is there at low water and not at high
    g.append(
      el('path', { d: down(low), fill: '#4f8fe6' }),
      el('path', {
        d: curve(low),
        fill: 'none',
        stroke: '#8fc4ff',
        'stroke-width': 3,
        'stroke-dasharray': '3 9',
        'stroke-linecap': 'round',
      }),
    );
    g.append(
      el('path', { d: down(shore), fill: '#ffe9b8', stroke: cream, 'stroke-width': 9 }),
      el('path', { d: curve(shore), fill: 'none', stroke: ink, 'stroke-width': 3 }),
    );
    // the cliff, inked in whatever each stretch is made of
    g.append(el('path', { d: down(foot), fill: '#c97a5a', stroke: ink, 'stroke-width': 3 }));
    const defs = el('defs');
    s.prepend(defs);
    for (let i = 0; i < R.LEGS; i++) {
      const a = i ? (4 * i + 0.5 + 2) * 4 : 0,
        b = i < R.LEGS - 1 ? (4 * (i + 1) + 0.5 + 2) * 4 : top.length - 1,
        col = hex(PAL[J.order[i]].floor),
        d =
          curve(top, a, b) +
          'L' +
          P((b / 4 - 2) * S + (i === 2 ? 400 : 0), -300) +
          'L' +
          P((a / 4 - 2) * S - (i ? 0 : 400), -300) +
          'Z';
      g.append(el('path', { d, fill: col }));
      const id = 'dt' + i,
        pt = el('pattern', { id, width: 9, height: 9, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
      pt.append(el('circle', { cx: 4, cy: 4, r: 1.7, fill: hex(PAL[J.order[i]].line) }));
      defs.append(pt);
      g.append(el('path', { d, fill: `url(#${id})` }));
      if (i)
        g.append(
          el('path', {
            d: 'M' + P((a / 4 - 2) * S, top[a]) + 'L' + P((a / 4 - 2) * S, -300),
            stroke: ink,
            'stroke-width': 3,
            'stroke-dasharray': '10 8',
          }),
        );
    }
    g.append(el('path', { d: curve(top), fill: 'none', stroke: ink, 'stroke-width': 4 }));
    for (let i = 2; i < top.length - 2; i += 1) {
      const u = (i / 4 - 2) * S;
      g.append(
        el('path', { d: 'M' + P(u, top[i] + 5) + 'L' + P(u + 3, foot[i] - 5), stroke: ink, 'stroke-width': 2, opacity: 0.45 }),
      );
    }
    // each stretch has its landmark, out where there is room for it
    for (let i = 0; i < R.LEGS; i++) this.landmark(g, J.order[i], (4 * i + 4) * S, H, S, P);
    for (const n of M.N) if (n.lane === 2 && (n.region === 'deck' || n.region === 'back')) this.small(g, n);
    // ways
    for (const e of M.E) {
      const [x0, y0] = this.at(M.N[e.a]),
        [x1, y1] = this.at(M.N[e.b]),
        hot = e.a === me.id || e.b === me.id,
        q = hot && open.get(e.a === me.id ? e.b : e.a),
        been = J.path.some((p, i) => i && ((J.path[i - 1] === e.a && p === e.b) || (J.path[i - 1] === e.b && p === e.a))),
        bx = (x0 + x1) / 2 + (this.up ? (e.way === 'raft' ? 16 : e.way === 'path' ? -14 : 0) : 0),
        by = (y0 + y1) / 2 + (this.up ? 0 : e.way === 'raft' ? 16 : e.way === 'path' ? -14 : 0),
        d = `M${x0} ${y0}Q${bx} ${by} ${x1} ${y1}`,
        go = q && !q.no;
      const st = { sand: ['2 13', 6.5], raft: ['15 10', 4.5], path: ['none', 4] }[e.way];
      if (go)
        g.append(
          el('path', { d, fill: 'none', stroke: '#ffc400', 'stroke-width': 13, 'stroke-linecap': 'round', opacity: 0.85 }),
        );
      g.append(
        el('path', {
          d,
          fill: 'none',
          stroke: been ? '#ff3b2f' : ink,
          'stroke-width': st[1] * (hot || been ? 1 : 0.72),
          'stroke-dasharray': st[0],
          'stroke-linecap': 'round',
          opacity: hot || been ? 1 : 0.5,
        }),
      );
    }
    // places
    const rr = this.up ? 19 : 22;
    for (const n of M.N) {
      if (n.kind === 'start' && n.id !== me.id) continue;
      const [x, y] = this.at(n),
        q = open.get(n.id),
        go = q && !q.no,
        done = J.done[n.id],
        big = n.kind === 'master' || n.kind === 'end',
        r = big ? rr * 1.35 : rr,
        near = Math.abs(n.c - me.c) <= 2.2,
        k = el('g', { class: 'nd' + (go ? ' go' : ''), transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` });
      k.append(
        el('circle', { r: r + 4, fill: ink, transform: 'translate(3 4)', opacity: 0.35 }),
        el('circle', {
          class: 'b',
          r,
          fill: done ? '#c9b48c' : big ? '#ffc400' : go ? '#ffffff' : cream,
          stroke: ink,
          'stroke-width': go ? 5 : 3.4,
        }),
      );
      if (go) k.prepend(el('circle', { r: r + 9, fill: '#ffc400' }));
      const c = r / 24;
      // who is there is only something you know once you are close
      const known = big || near || done;
      k.append(
        el('path', {
          d: known ? this.mark(n) : 'M17 18q0-8 7-8t7 7q0 5-7 8v5M24 37v1',
          transform: `translate(${-24 * c * 0.78} ${-24 * c * 0.78}) scale(${c * 0.78})`,
          fill: 'none',
          stroke: ink,
          'stroke-width': 4.6,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          opacity: done ? 0.4 : 1,
        }),
      );
      if (done)
        k.append(
          el('path', {
            d: `M${-r * 0.5} 0L${-r * 0.1} ${r * 0.42}L${r * 0.6} ${-r * 0.5}`,
            fill: 'none',
            stroke: '#ff3b2f',
            'stroke-width': 6,
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
          }),
        );
      if (n.only != null && !done) k.append(this.tide(n.only === w, r));
      if (go) k.addEventListener('click', () => Q.pick(n.id));
      g.append(k);
    }
    // you
    {
      const [x, y] = this.at(me),
        o = el('g', { transform: `translate(${x} ${y - rr * 1.55})` }),
        b = el('g', { id: 'rm-you' });
      b.append(
        el('path', {
          d: 'M-15 0Q-18-26 0-30 18-26 15 0q4 10 9 13-7 2-11-3-1 8-6 12-5-4-4-11-2 8-6 11-4-5-3-12-4 7-10 5 5-6 1-15z',
          fill: '#5b2a9d',
          stroke: ink,
          'stroke-width': 3.4,
          'stroke-linejoin': 'round',
        }),
        el('circle', { cx: -6, cy: -11, r: 4.4, fill: '#e9ff4d', stroke: ink, 'stroke-width': 2 }),
        el('circle', { cx: 7, cy: -11, r: 4.4, fill: '#e9ff4d', stroke: ink, 'stroke-width': 2 }),
        el('path', { d: 'M-13 0Q0 7 13 0l2 6Q0 13-15 6z', fill: '#ff3b2f', stroke: ink, 'stroke-width': 2.4 }),
      );
      o.append(b);
      g.append(o);
    }
    // and it
    this.it = el('g');
    this.wave(this.it, H, S, P);
    g.append(this.it);
    this.g = g;
    if (this.svg) this.svg.remove();
    this.svg = s;
    this.box.prepend(s);
    this.long = long;
    this.max = (N - 1.6) * S;
    const cam = this.cam(me.c);
    if (!again || this.x == null) {
      this.x = this.x == null || this.seed !== J.seed ? cam : this.x;
      this.sx = this.sx == null || this.seed !== J.seed ? J.sea - 1 : this.sx;
    } else this.x = cam;
    this.seed = J.seed;
    this.to = cam;
    this.sea = J.sea;
    this.place();
    this.words(Q, ways, w);
  }
  cam(c) {
    // a little of where you have been, and more of where you might go
    const lead = this.long * (this.up ? 0.3 : 0.34);
    return min(this.max - this.long, max(-this.S * 1.4, c * this.S - lead));
  }
  place() {
    this.g.setAttribute(
      'transform',
      this.up ? `translate(0 ${(this.long + this.x).toFixed(1)})` : `translate(${(-this.x).toFixed(1)} 0)`,
    );
    const u = this.sx * this.S;
    this.it.setAttribute('transform', this.up ? `translate(0 ${(-u).toFixed(1)})` : `translate(${u.toFixed(1)} 0)`);
  }
  update(dt, still) {
    if (!this.g) return;
    const k = still ? 1 : 1 - Math.exp(-3.4 * dt),
      j = still ? 1 : 1 - Math.exp(-2.2 * dt);
    if (Math.abs(this.x - this.to) + Math.abs(this.sx - this.sea) < 0.01) return;
    this.x += (this.to - this.x) * k;
    this.sx += (this.sea - this.sx) * j;
    this.place();
  }
  tide(ok, r) {
    const g = el('g', { transform: `translate(${r * 0.85} ${r * 0.75})` });
    g.append(el('circle', { r: 10, fill: ok ? '#ffc400' : '#1b0d2b', stroke: '#1b0d2b', 'stroke-width': 2.5 }), el('path', { d: 'M-6-2q3-3 6 0t6 0M-6 4q3-3 6 0t6 0', fill: 'none', stroke: ok ? '#1b0d2b' : '#7de3ff', 'stroke-width': 2.4, 'stroke-linecap': 'round' })); // prettier-ignore
    return g;
  }
  // it fills everything behind it, and it has a face
  wave(g, H, S, P) {
    const n = 26,
      L = [];
    let d = 'M' + P(-60 * S, -400);
    for (let i = 0; i <= n; i++) {
      const v = -H * 0.12 + (H * 1.24 * i) / n,
        u = 0.32 * S * (0.7 * sin(i * 0.62 + 0.6) + 0.35 * sin(i * 1.7)) - 0.35 * S + 0.42 * S * sin((i / n) * PI);
      L.push([u, v]);
      d += 'L' + P(u, v);
    }
    d += 'L' + P(-60 * S, H + 400) + 'Z';
    g.append(el('path', { d, fill: '#fff4dc', stroke: '#1b0d2b', 'stroke-width': 4 }));
    const inner = (k, c, o) => {
      let q = 'M' + P(-60 * S, -400);
      L.forEach(([u, v], i) => (q += 'L' + P(u - k - 6 * sin(i * 2.3), v)));
      g.append(el('path', { d: q + 'L' + P(-60 * S, H + 400) + 'Z', fill: c, opacity: o || 1 }));
    };
    inner(15, '#6fe0cf');
    inner(30, '#1fa7b8');
    inner(62, '#1668a8');
    inner(130, '#143c80');
    const [ex, ey] = this.up ? [H * 0.5, 0.42 * S] : [-0.42 * S, H * 0.5],
      f = el('g', { id: 'rm-it' });
    for (const k of [-1, 1]) {
      const x = ex + (this.up ? k * 26 : 4 * k),
        y = ey + (this.up ? 0 : k * 24);
      f.append(
        el('ellipse', { cx: x, cy: y, rx: 15, ry: 16, fill: '#e9ff4d', stroke: '#1b0d2b', 'stroke-width': 3.6 }),
        el('circle', { cx: x + (this.up ? 0 : 5), cy: y - (this.up ? 5 : 0), r: 6, fill: '#0d1840' }),
        el('circle', { cx: x + (this.up ? 3 : 8), cy: y - (this.up ? 8 : 3), r: 2.2, fill: '#fff' }),
      );
    }
    g.append(f);
  }
  landmark(g, id, u, H, S, P) {
    const ink = '#1b0d2b',
      A = PAL[id],
      T = (u0, v0, k, kids) => {
        const [x, y] = this.up ? [v0, -u0] : [u0, v0],
          q = el('g', { transform: `translate(${x} ${y}) scale(${k})` });
        q.append(...kids);
        g.append(q);
      },
      p = (d, f, o = {}) =>
        el('path', { d, fill: f, stroke: ink, 'stroke-width': 3.2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...o });
    void P;
    const k = this.up ? 0.62 : 0.86;
    if (id === 'spit') {
      const L = [p('M-120 18L120 6L126 22L-118 36z', hex(A.floor))];
      for (let i = 0; i < 9; i++)
        L.push(
          p(`M${-108 + i * 27} ${20 - i * 1.4}v${-26 - (i % 3) * 5}`, 'none', {
            stroke: i % 3 ? hex(A.prop) : hex(A.prop2),
            'stroke-width': 6,
          }),
        );
      T(u + S * 0.1, H * 0.87, k, L);
    } else if (id === 'ring')
      T(u + S * 0.05, H * 0.87, k, [
        el('ellipse', { rx: 88, ry: 36, cy: 8, fill: '#fff6e6', stroke: ink, 'stroke-width': 3.2 }),
        el('ellipse', { rx: 84, ry: 32, fill: hex(A.floor), stroke: ink, 'stroke-width': 3.2 }),
        el('ellipse', { rx: 32, ry: 12, fill: ink }),
        p('M-4-2q-10-26 0-40 10 14 4 40M4-4q14-18 20-20-4 12-14 22', '#ffffff', { 'stroke-width': 2.4 }),
      ]);
    else
      T(u + S * 0.05, H * 0.87, k, [
        el('ellipse', { rx: 80, ry: 26, cy: 10, fill: hex(A.edge), stroke: ink, 'stroke-width': 3.2 }),
        el('ellipse', { rx: 80, ry: 24, fill: hex(A.floor), stroke: ink, 'stroke-width': 3.2 }),
        p('M-16-2L-26-22M16-2L26-22M0-4V-22', 'none', { stroke: '#2f3f8a', 'stroke-width': 6 }),
        p('M-24-50h48v30h-48z', '#9fe0c8'),
        p('M-32-48L0-78 32-48z', '#ff5a4a'),
        el('rect', { x: -14, y: -44, width: 10, height: 12, fill: '#ffd23d', stroke: ink, 'stroke-width': 2 }),
        el('rect', { x: 5, y: -44, width: 10, height: 12, fill: '#ffd23d', stroke: ink, 'stroke-width': 2 }),
      ]);
  }
  small(g, n) {
    const [x, y] = this.at(n),
      ink = '#1b0d2b',
      k = this.up ? 0.62 : 0.8,
      q = el('g', { transform: `translate(${x} ${y + (this.up ? 26 : 34)}) scale(${k})` }),
      p = (d, f) => el('path', { d, fill: f, stroke: ink, 'stroke-width': 3, 'stroke-linejoin': 'round' });
    if (n.region === 'back')
      q.append(p('M-74 14Q-60-30-6-30 44-30 62 0 74-4 82-22 90-10 104-16 100 8 80 12 66 22 40 20L-60 22z', hex(PAL.back.floor)), el('circle', { cx: -50, cy: 0, r: 3.4, fill: ink })); // prettier-ignore
    else q.append(p('M-66-4L70-12 54 20H-46z', hex(PAL.deck.floor)), p('M-6-8L2-66M2-62Q40-46 34-16L0-14', '#fff1d8')); // prettier-ignore
    g.append(q);
  }
  words(Q, ways, w) {
    const { R: J } = Q,
      me = R.node(J),
      $ = (s) => this.box.parentNode.querySelector(s);
    $('#rm-head h2').textContent = me.kind === 'start' ? 'Along' : me.name;
    $('#rm-head p').textContent = Q.line || '';
    const g = $('#rm-w');
    g.firstChild.replaceChildren(this.dial(w));
    g.lastChild.textContent = TIDY[w];
    const k = $('#rm-kept');
    k.hidden = !J.kept.length;
    if (J.kept.length)
      k.textContent = `It is looking after ${J.kept.length === 1 ? 'something' : J.kept.length + ' things'} of yours`;
    const L = [],
      card = (cls, d, b, em, sp, i, f) => {
        const q = h('button', 'way ' + cls);
        q.append(glyph(d), h('b', '', b));
        if (em) q.append(h('em', '', em));
        if (sp) q.append(h('span', '', sp));
        if (i) q.append(h('i', '', i));
        if (f) q.onclick = f;
        else q.setAttribute('aria-disabled', 'true');
        L.push(q);
        return q;
      };
    const T = (q) => {
      const K = R.KINDS[q.to.kind],
        done = J.done[q.to.id];
      const what = done
        ? 'You have been here'
        : q.to.kind === 'master'
          ? 'Somebody is waiting'
          : q.to.kind === 'end'
            ? K.name
            : `${K.name}. ${K.gives}`;
      const how = q.no || R.WAYS[q.way].name + (q.cost > 1 ? '. It takes twice as long' : '');
      return card(q.no ? 'no' : q.back ? 'back' : ['master', 'end'].includes(q.to.kind) ? 'boss' : '', this.mark(q.to), q.to.name, what, how, '', q.no ? null : () => Q.pick(q.to.id)); // prettier-ignore
    };
    const on = ways.filter((q) => !q.back),
      bk = ways.filter((q) => q.back && !J.done[q.to.id] && q.to.kind !== 'start' && !q.no);
    on.forEach(T);
    bk.slice(0, 1).forEach(T);
    if (me.kind !== 'start' || on.some((q) => q.no))
      card('wait', MARKS.wait, 'Wait for the water', `${TIDY[(w + 1) % 4]} next`, 'It comes a little closer', '', Q.wait);
    const first = L.find((q) => !q.classList.contains('no'));
    if (first) first.dataset.first = 1;
    this.list.replaceChildren(...L);
  }
  dial(w) {
    const s = el('svg', { viewBox: '0 0 48 48' }),
      y = [34, 24, 14, 24][w];
    s.append(el('circle', { cx: 24, cy: 24, r: 21, fill: '#ffe9b8' }));
    const c = el('clipPath', { id: 'dl' });
    c.append(el('circle', { cx: 24, cy: 24, r: 21 }));
    s.append(c, el('path', { d: `M0 ${y}q6-5 12 0t12 0 12 0 12 0V48H0z`, fill: '#23b7c9', 'clip-path': 'url(#dl)' }));
    if (w % 2) s.append(el('path', { d: w === 1 ? 'M24 38V26M19 31l5-6 5 6' : 'M24 27v12M19 34l5 6 5-6', fill: 'none', stroke: '#1b0d2b', 'stroke-width': 3.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })); // prettier-ignore
    s.append(el('circle', { cx: 24, cy: 24, r: 21, fill: 'none', stroke: '#fff4dc', 'stroke-width': 3 }));
    return s;
  }
}
void cos;
void round;
