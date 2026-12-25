// Two translations: sounds you can see, and ground marks you can hear.
import * as A from './audio.js';
const $ = (id) => document.getElementById(id);
let O,
  caps = null,
  cue = [],
  told = new WeakSet(),
  inn = new WeakSet();
// only what a listener learns something from. Everything else would be noise on the page too.
const WORDS = {
  glint: 'A bright ping',
  red: 'A low rasp',
  charge: 'An art is ready',
  empty: 'Nothing left to spend',
  break: 'A stance gives',
  gong: 'A bell',
  boom: 'A thud',
  heal: 'You close up a little',
  ward: 'It is turned aside',
  block: 'A dull knock',
  slip: 'You slip past',
  hurt: 'That was you',
  kill: 'One fewer',
  guest: 'Somebody comes in',
  left: 'Somebody goes',
  hands: 'Hands, from above',
  hand: 'Something very large, coming down',
  feint: 'Nothing. It was nothing',
  burst: 'A pop',
  near: 'All three of your hearts',
  last: 'Then it is quiet',
  poised: 'You are standing very still',
  bow: 'Polite applause',
};
const side = (x) => (x < -2.5 ? ', left' : x > 2.5 ? ', right' : '');
export function init(opt) {
  O = opt;
  caps = document.createElement('div');
  caps.id = 'caps';
  caps.setAttribute('aria-hidden', 'true');
  $('hud').append(caps);
  A.onSound((k, o, x) => {
    if (!O.see || !WORDS[k]) return;
    const w = WORDS[k] + (k === 'glint' || k === 'red' ? side(o.x ?? x) : ''),
      l = caps.lastElementChild;
    let p = l && l.dataset.w === w ? l : null;
    if (p) p.textContent = `${w} (${(p.dataset.n = +p.dataset.n + 1)})`;
    else {
      p = document.createElement('p');
      p.textContent = p.dataset.w = w;
      p.dataset.n = 1;
      p.className = k;
      caps.append(p);
      while (caps.children.length > 4) caps.firstElementChild.remove();
    }
    p.dataset.t = performance.now();
  });
}
// an arrow round you, pointing at whoever just glinted: a round gold drop, or a red triangle
export function warn(e, red, T) {
  if (!O.see) return;
  let c = cue.find((q) => q.t <= 0);
  if (!c) {
    if (cue.length > 5) return;
    c = { el: document.createElement('div') };
    c.el.append(document.createElement('i'));
    c.el.setAttribute('aria-hidden', 'true');
    $('floats').append(c.el);
    cue.push(c);
  }
  c.t = T;
  c.e = e;
  c.el.className = 'cue on' + (red ? ' red' : '');
}
export function frame(dt, sim, proj) {
  for (const c of cue)
    if (c.t > 0) {
      c.t -= dt;
      const p = sim.p,
        q = proj(p.x, 1, p.z),
        r = proj(c.e.x, 1, c.e.z);
      c.el.style.transform = `translate(${q[0]}px,${q[1]}px)`;
      c.el.firstChild.style.transform = `rotate(${Math.atan2(r[0] - q[0], q[1] - r[1])}rad)`;
      if (c.t <= 0) c.el.className = 'cue';
    }
  if (caps && caps.firstElementChild && performance.now() - caps.firstElementChild.dataset.t > 1600)
    caps.firstElementChild.remove();
}
// every mark and everything on its way to you: see(which, how long until it lands, red, are you in it). near: how soon counts as soon, for what
// has no mark. Called by whoever says it aloud (listen) and whoever says it to your hands (padfeel.js), so that they cannot disagree
export function marks(sim, near, see) {
  const p = sim.p;
  for (const e of sim.enemies)
    if (e.st === 'glint' && e.atk && e.atk.shape)
      see(e.atk.shape, sim.glint - e.t, !!e.atk.s.red, sim.inShape(e.atk.shape, p.x, p.z, p.r));
  for (const q of sim.after) see(q, q.T - q.t, q.red, sim.inShape(q.shape, p.x, p.z, p.r));
  for (const z of sim.zones) see(z, z.T - z.t, true, Math.hypot(p.x - z.x, p.z - z.z) < z.r + p.r * 0.4);
  for (const r of sim.rings) {
    const d = Math.hypot(p.x - r.x, p.z - r.z) - r.R;
    if (d > 0) see(r, d / r.v, r.red, d / r.v < near(r.red) + 0.02 && r.R + d < r.max);
  }
  for (const s of sim.shots)
    if (!s.own) {
      const d = Math.hypot(p.x - s.x, p.z - s.z) - p.r - s.r,
        a = Math.atan2(p.x - s.x, p.z - s.z) - s.a;
      if (d / s.v < near(false) + 0.02 && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.6) see(s, d / s.v, false, true);
    }
}
// called once per simulation step
const LEAD = 0.1;
export function listen(sim) {
  if (!O.hear) return;
  marks(sim, () => LEAD, (key, left, red, inside) => {
    if (inside && left > 0.16 && !inn.has(key)) {
      inn.add(key);
      A.play('inside', { x: 0 });
    }
    if (left <= LEAD && !told.has(key)) {
      told.add(key);
      if (inside) A.play('count', { red, x: 0 });
    }
  }); // prettier-ignore
}
export function clear() {
  cue.forEach((c) => {
    c.t = 0;
    c.el.className = 'cue';
  });
  caps && caps.replaceChildren();
}
