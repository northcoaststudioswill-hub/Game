// Everything about a blow that is only there to be seen and heard, in one place: main.js makes one of these, tells it what the rules say
// has happened, and calls it before and after the bodies are moved. The tables are in hitdata.js and hitends.js, the bodies in hitbody.js,
// your own hands in hitsword.js, what is in the air in hitsmear.js, and what is on the floor in hitlitter.js.
import * as THREE from 'three';
import { V, TAU, clamp } from './gfx.js';
import { INKCOL } from './rigs.js';
import { reach } from './forge.js';
import { MAT } from './audio.js';
import { HB, probe, pinTo } from './hitbody.js';
import { KIND, BLOW, STUFF, who, hardness, reason } from './hitdata.js';
import { Litter } from './hitlitter.js';
import { Smears, HANDS } from './hitsmear.js';
import { pick } from './hitsword.js';
import { lastOf, DOWN, FALLS } from './hitends.js';
import { halves } from './batch.js';
import { DUEL } from './hitclash.js';
const { sin, cos, PI, abs, max, min, hypot, atan2, random } = Math;
const wrap = (a) => atan2(sin(a), cos(a));
const _a = V(),
  _b = V(),
  _c = V(),
  _d = V(),
  _w = V(),
  _q = new THREE.Quaternion();
// the ones who have something about them that a blade can part. Hair, strings, ribbons: never a leg, and never what holds a sword
const SNIP = {
  thread: (r) => [r.st, [5, 6, 0, 2, 4]], half: (r) => [r.st, [5, 6, 1, 3]], nurse: (r) => [r.tn, [1, 3]], jelly: (r) => [r.tn, [1, 4, 2]], pell: (r) => [r.cord, [0, 1]],
  eel: (r) => [r.fins, [0, 1]], stitch: (r) => [r.th, [0]], kite: (r) => [r.tl, [0]], horse: (r) => [r.mn, [6, 2, 4]], grower: (r) => [r.hr, [1, 5, 3]], tock: (r) => [r.hr, [0, 2]],
  nettle: (r) => [r.sc, [0, 1]], plank: (r) => [r.tape, [0]], clock: (r) => [r.sp, [0]], bunting: (r) => [r.rope, [0, 1]], hat: (r) => [r.sc, [0, 2]], lamp: (r) => [r.tn, [1]],
}; // prettier-ignore
export class Hits {
  // c: { scene, fx, cam, world, A, pay, you(), sim(), rig(e), still(), later(f, ms), sh(v), off(x, z), tut(), eye() }
  constructor(c) {
    Object.assign(this, c);
    this.lit = HB.lit = new Litter(c.scene, {
      land: (s, hard) => this.landed(s, hard),
      off: (x, z) => this.off(x, z),
      splash: (x, z) => {
        this.fx.ring(x, z, 0.1, 0.9, 0.4, 0xffffff, 0.12);
        this.A.play('hitplop');
      },
    });
    this.smears = new Smears(c.scene);
    HB.mat = MAT;
    this.at = V(); // where the blade met whoever it was
    this.met = false;
    this.lastParry = -9;
    this.t = 0;
    this.row = 0;
    this.q = [];
  }
  warmed(g) {
    this.lit.warmed(g);
    this.smears.warmed(g);
    halves(g);
    // a crack in the floor, and the light on a blade: the two plain ones that used to be built the first time anybody saw one
    for (const o of [
      { side: THREE.DoubleSide, depthWrite: false },
      { transparent: true, depthTest: false },
    ])
      for (const geo of [
        new THREE.PlaneGeometry(0.01, 0.01),
        new THREE.ShapeGeometry(
          new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.01, 0), new THREE.Vector2(0, 0.01)]),
        ),
      ])
        // prettier-ignore
        g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, ...o })));
  }
  clear() {
    this.lit.clear();
    this.smears.clear();
    this.q.length = 0;
    this.lastParry = -9;
    this.unlock();
    HB.foe = null;
  }
  body(e) {
    const r = this.rig(e);
    return r && (r.q || r);
  }
  soon(f, s) {
    this.q.push({ t: this.t + s, f });
  }
  // ---- before anybody is moved
  before(dt, on) {
    const S = this.sim(),
      p = S.p;
    this.t += dt;
    for (let i = 0; i < this.q.length; i++) if (this.q[i].t <= this.t) this.q.splice(i--, 1)[0].f();
    HB.calm = this.still() ? 1 : 0;
    HB.slow = on && S.stop > 0 ? 0.13 : on && S.hitduel ? 0.5 : 1;
    HB.you = on ? p : null;
    HB.still = on ? 0 : 1;
    // who you are keeping an eye on: whoever is about to do something, and after that whoever is nearest
    let b = null,
      bs = 1e9;
    if (on)
      for (const e of S.enemies) {
        if (e.st === 'dead' || e.st === 'kneel' || e.off) continue;
        const s = hypot(e.x - p.x, e.z - p.z) - (e.atk ? 5 : 0);
        if (s < bs) ((bs = s), (b = e));
      }
    const T = this.eye && this.eye(); // somebody is being pointed at
    HB.foe = on && T && S.enemies.includes(T) && !b?.atk ? T : b;
  }
  after(dt) {
    this.lit.update(dt, this.you());
    this.smears.update(dt, HB.slow);
    const L = this.lock;
    if (L) this.locked(L, dt);
  }
  landed(s, hard) {
    this.A.play('hitland', { m: s.mat, n: min(1, hard / 7), x: s.p.x - (this.focus ? this.focus().x : 0) });
  }
  // ---- what is in the air
  dust(x, z, n, sp) {
    this.fx.burst(x, 0.15, z, n, 0, TAU, sp, 0xfff4dc, { up: 4, s: 0.13, T: 0.45 });
  }
  wet(x, z, a, n) {
    this.fx.burst(x, 0.7, z, n, a, 1.3, 9, 0x9ffbe6, { up: 6, s: 0.13 });
  }
  dots(x, z, col) {
    for (let i = 0; i < 3; i++) this.later(() => this.fx.p(x - 0.35 + i * 0.35, 2.2, z, 0, 0.4, 0, col, 0.14, 0.45, 0), i * 70);
  }
  embers(x, z, n) {
    for (let i = 0; i < n; i++)
      this.later(() => {
        const a = random() * TAU;
        this.fx.p(
          x + sin(a) * 0.5,
          0.2 + random(),
          z + cos(a) * 0.5,
          sin(a),
          3 + 3 * random(),
          cos(a),
          [0xffd23d, 0xff7a3c, 0xffffff][i % 3],
          0.18,
          0.55,
          -2,
        );
      }, i * 14);
  }
  trail(x, z, a, c0, c1) {
    for (let i = 0; i < 8; i++)
      this.later(() => {
        const d = i * 0.55;
        this.fx.p(x + sin(a) * d, 1 + 0.9 * sin((i / 8) * PI), z + cos(a) * d, 0, 1, 0, i % 2 ? c0 : c1, 0.2, 0.4, 4);
      }, i * 32);
  }
  curl(x, z, col) {
    const P = Array.from({ length: 34 }, (_, i) => {
      const u = i / 33,
        b = u * 8,
        r = 0.4 + 1.2 * u;
      return [x + sin(b) * r, 1.2 - 0.6 * u, z + cos(b) * r];
    });
    this.fx.stroke(P, 0.34, col, 0.4);
  }
  // ================================================================ told what happened
  event(v) {
    const f = this['on_' + v.k];
    if (f) f.call(this, v, this.sim().p, v.e);
  }
  // says whether it has drawn what the blade leaves
  swing(v) {
    const p = this.sim().p,
      c = v.c,
      bl = p.blade,
      of = this.you().hitHand;
    if (!of || v.thrown || this.sim().bare) return false;
    // somebody small, in front of something heavy
    if (c.heavy)
      for (const e of this.sim().enemies) {
        if (e.st !== 'idle' || e.master) continue;
        const a = atan2(e.x - p.x, e.z - p.z),
          r = this.body(e);
        if (hypot(e.x - p.x, e.z - p.z) < 4 && abs(wrap(a - p.a)) < 1 && r && r.hitRe) r.hitRe.shove(a, 0.14);
      }
    if (c.thrust || c.hook || c.vault || c.call || c.let || c.breath || (bl === 'clapper' && !c.rip) || p.fus.big === 2)
      return false;
    const B = pick(bl, c, p.combo);
    if (!B || !['sweep', 'chop', 'spin'].includes(B.go)) return false;
    const H = HANDS[bl] || HANDS.drowned,
      r = reach(p, c),
      hv = !!c.heavy;
    // the rules have not moved on to this blow yet as far as the hand knows: its number is the next one
    of.id++;
    of.c = null;
    of.t = 0;
    of.u = 0;
    const id = of.id + 1,
      go = (o) => {
        const s = this.smears.draw(of, p, B, c, o.far || r, { ...H, heavy: hv, ...o });
        s.id = id;
      };
    if (c.late) {
      go({ w: 0.2, c: 0xd8fff0, c2: 0x8dffd0 });
      return false;
    }
    go({});
    if (B.two === 2 && B.go !== 'spin') go({ flip: c.flip ? 0 : 1, c: 0xffffff, c2: 0xd8b0ff, late: 0.04 });
    if (hv && B.go !== 'chop') go({ far: r + 0.38, w: 0.2, k: 0, c: 0xffffff, c2: 0xffffff, late: 0.07 });
    if (hv && bl !== 'oar') this.soon(() => p.st === 'atk' && this.heavyDown(p, bl, r), c.pre + c.act);
    if (bl === 'oar' || bl === 'reply' || bl === 'question') return false; // widefx.js has more to say about those
    return true;
  }
  // the end of a big one is on the floor
  heavyDown(p, bl, r) {
    if (this.still()) return;
    const f = p.c && p.c.flip ? -1 : 1,
      a = p.a + f * 1.05,
      x = p.x + sin(a) * r * 0.62,
      z = p.z + cos(a) * r * 0.62;
    if (bl === 'penance') {
      this.fx.burst(x, 0.1, z, 10, a, 2.4, 5, 0xfff4dc, { up: 5, s: 0.13, T: 0.4 });
      this.fx.ring(x, z, 0.15, 1.1, 0.28, 0xffc9a8, 0.3);
      this.A.play('hitland', { m: 'stone', n: 1 });
    } else if (bl === 'drowned') this.fx.burst(x, 0.15, z, 7, a, 1.6, 4, 0x7de3ff, { up: 4, s: 0.1, T: 0.4, spl: 0 });
    else if (bl === 'stub') this.dust(p.x + sin(p.a) * 1.5, p.z + cos(p.a) * 1.5, 7, 4);
  }
  // ---- a blade, in somebody
  on_hit(v, p, e) {
    this.met = false;
    this.by = v.how; // what the last thing to touch anybody was
    if (!e || v.how === 'ink') return;
    const b = this.body(e),
      sword = v.how === 'cut' || v.how === 'heavy',
      kind = sword ? KIND[p.blade] || 'edge' : v.how === 'tech' ? 'blunt' : 'point',
      c = sword ? p.c : null,
      hard = hardness(v, c),
      W = who(e.k, e.d, MAT[e.k]),
      S = STUFF[W.m] || STUFF.flesh,
      B = BLOW[kind],
      side = c && !c.thrust && c.a ? (c.flip ? -1 : 1) : p.combo % 2 ? 1 : -1,
      a = v.a;
    if (!b) return;
    const re = b.hitRe;
    if (re && re.w) re.blow(a, side, hard, kind);
    else if (b.goo && b.hitRe) b.hitRe.shove(a, hard * 0.7);
    // where on them. A blow that falls lands high, one that comes up lands low, and no two in the same place
    const how = c && sword ? pick(p.blade, c, p.combo) : null,
      rise = how && how.y ? (how.y[2] - how.y[0]) * 0.8 : 0,
      y0 = clamp(W.tall * (0.72 + (random() - 0.5) * 0.95) + (e.y || 0), 0.3, 2.9);
    let at = null;
    if (b.bt)
      for (const y of [y0, W.tall * 0.75, W.tall * 0.45, W.tall * 1.1]) {
        const off = (random() - 0.5) * 0.5 * (e.r || 0.5);
        at = probe(b, _a.set(e.x - sin(a) * 4 + cos(a) * off, y, e.z - cos(a) * 4 - sin(a) * off), _b.set(sin(a), 0, cos(a)));
        if (at) break;
      }
    if (at) {
      this.at.copy(at.w);
      this.met = true;
      v.y = at.w.y;
    } else this.at.set(e.x - sin(a) * e.r, y0, e.z - cos(a) * e.r);
    const n = this.at;
    if (re && re.w && !this.still()) this.bits(re, e, n, a + side * 0.6 * B.turn, hard, S, kind, at);
    if (at && re && re.mark && v.dmg > 0) {
      _c.set(cos(a) * side, rise, -sin(a) * side).normalize();
      if (kind === 'point' || kind === 'blunt') _c.set(cos(a), (random() - 0.5) * 1.4, -sin(a)).normalize();
      const k =
          kind === 'burn'
            ? 5
            : kind === 'point'
              ? 4
              : S.crack
                ? 2
                : S.tear && kind !== 'blunt'
                  ? 6
                  : B.mark === 2
                    ? 1
                    : B.mark === 6
                      ? 1
                      : B.mark,
        R = min(0.95, B.long * (hard > 0.55 ? 1.15 : 0.8) * clamp(W.tall / 1.15, 0.7, 1.45));
      re.mark(pinTo(at, _c, _d.set(sin(a), 0, cos(a))), k, k === 2 ? max(0.4, R) : R);
    }
    if (sword) this.touch(kind, p, e, n, a, side, hard, S);
    // and it is heard: whatever they are made of gives way a little more each time
    if (sword)
      this.A.play('hitbody', { m: W.m, s: kind, n: hard, low: 1 - clamp(e.hp / e.max, 0, 1), at: kind === 'late' ? 0 : 0.004 });
  }
  // what comes off
  bits(re, e, n, a, hard, S, kind, at) {
    const due = re.rig.g ? re.due(e) : 0;
    let off = 0;
    for (let i = 0; i < min(2, due); i++) if (re.shed(n.x, n.y, n.z, a + (random() - 0.5), 2.4 + 3.4 * hard)) off++;
    // nothing loose about them: then it is a piece out of the thing itself
    const gone = e.max ? 1 - clamp(e.hp / e.max, 0, 1) : 0;
    if (
      !off &&
      at &&
      (re.pool || re.loosen()).length < 4 &&
      !['jelly', 'flesh', 'puff', 'string', 'paper'].includes(re.w.m) &&
      (re.holes || 0) < Math.floor(gone * (e.master ? 5 : 2.6))
    ) {
      re.holes = (re.holes || 0) + 1;
      _c.set(cos(a), random() - 0.5, -sin(a)).normalize();
      re.mark(pinTo(at, _c, _d.set(sin(a), 0, cos(a))), 7, 0.42 * clamp(re.w.tall / 1.1, 0.8, 1.5));
      for (let i = 0; i < 2; i++) re.crumb(n, a, 3, 1.3);
      off = 1;
    }
    if (off) this.A.play('hitoff', { m: re.w.m });
    const dry = S.crack || S.tear || re.w.m === 'reed' || re.w.m === 'puff';
    let k = hard > 0.55 ? (dry ? 2 : 1) : random() < (dry ? 0.2 : 0.06) ? 1 : 0;
    if (kind === 'chip') k++;
    while (k-- > 0) re.crumb(n, a, 2 + 3 * hard, 0.7 + 0.5 * hard);
    const s = SNIP[e.k];
    if (s && e.max && (kind === 'edge' || kind === 'late' || kind === 'hook' || hard > 0.6)) {
      // a string goes at every fifth of them
      const gone = 1 - clamp(e.hp / e.max, 0, 1),
        r = re.rig,
        [str, L] = s(r);
      if (str && str.part) {
        const want = min(L.length, Math.floor(gone * (L.length + 1)));
        while ((r.hitSnip || 0) < want) {
          const i = L[r.hitSnip || 0];
          r.hitSnip = (r.hitSnip || 0) + 1;
          str.part(i, 0.35 + 0.25 * random());
          re.crumb(n, a, 2, 1.2, str.mesh.material.uniforms.uCol.value, str.mesh.material.uniforms.uShade.value);
          this.A.play('hitsnip');
        }
      }
    }
  }
  // each kind of blow says something of its own as it goes in, on top of what main.js does for all of them
  touch(kind, p, e, n, a, side, hard) {
    const { fx } = this,
      hv = hard > 0.55,
      s = sin(a),
      c = cos(a),
      col = INKCOL[e.k] ?? 0xff3b2f;
    if (kind === 'edge') {
      // it opens along the cut
      const b = a + side * 1.15;
      fx.burst(n.x, n.y, n.z, hv ? 9 : 5, b, 0.5, hv ? 13 : 9, col, { up: 2, s: 0.1, spl: 1, T: 0.45 });
      if (p.blade === 'drowned') fx.burst(n.x, n.y, n.z, hv ? 10 : 4, b, 0.8, 9, 0x7de3ff, { up: 5, s: 0.09 });
    } else if (kind === 'point') {
      // out at the back
      fx.pierce(n.x + s * 0.2, n.y, n.z + c * 0.2, a, (hv ? 2.6 : 1.7) + e.r, col, hv ? 0.32 : 0.2, 0.2);
      fx.burst(e.x + s * e.r, n.y, e.z + c * e.r, hv ? 9 : 5, a, 0.35, hv ? 15 : 11, col, { up: 1.5, s: 0.09, spl: 1 });
    } else if (kind === 'blunt') {
      if (p.blade === 'penance') {
        fx.ring(e.x, e.z, 0.4, hv ? 2.4 : 1.6, 0.26, 0xffc9a8, 0.3);
        fx.burst(e.x, 0.1, e.z, 10, 0, TAU, 5, 0xfff4dc, { up: 3, s: 0.11, T: 0.35 });
        if (hv && e.hp > 0) this.pay.crack(e.x, e.z, 1.5, 0x1b0d2b, 0.34);
      }
    } else if (kind === 'burn') {
      for (let i = 0; i < (hv ? 10 : 6); i++)
        this.later(() => {
          if (e.st === 'dead') return;
          fx.p(
            e.x + (random() - 0.5) * e.r * 1.4,
            n.y + random() * 0.3,
            e.z + (random() - 0.5) * e.r * 1.4,
            0,
            2.6,
            0,
            i % 3 ? 0xff7a3c : 0xffd23d,
            0.15,
            0.4,
            -1,
          );
        }, i * 45);
    } else if (kind === 'chip') fx.burst(n.x, n.y, n.z, hv ? 10 : 6, a + PI, 2.2, 7, 0xe8ffd0, { up: 4, s: 0.1 });
    else if (kind === 'hook') {
      fx.burst(n.x, n.y, n.z, hv ? 12 : 6, a + PI, 0.6, hv ? 11 : 8, col, { up: 3, s: 0.1, spl: 1 });
    } else if (kind === 'late') {
      // both edges of it, a hand apart
      const b = a + PI / 2;
      for (const k of [-0.12, 0.12])
        fx.pierce(n.x - sin(b) * 1.1 + s * k, n.y, n.z - cos(b) * 1.1 + c * k, b, 2.2, k > 0 ? 0xffffff : 0x8dffd0, 0.12, 0.22);
    }
  }
  // ================================================================ two blades
  // where they cross, near enough: the nearest the two of them come to each other. Null if there is only one
  cross(e, out) {
    const A = this.you().sword,
      b = e && this.body(e),
      B = b && b.sword;
    if (!A || !B || !B.children.length || !B.visible) return null;
    const la = 1.7,
      lb = 1.7;
    _a.set(0, 1, 0).applyQuaternion(A.quaternion);
    _b.set(0, 1, 0).applyQuaternion(B.quaternion);
    _c.subVectors(A.position, B.position);
    const k = _a.dot(_b),
      d = _a.dot(_c),
      f = _b.dot(_c),
      m = 1 - k * k;
    let s = m > 1e-4 ? clamp((k * f - d) / m, 0.25, la) : la / 2;
    const t = clamp(k * s + f, 0.25, lb);
    s = clamp(k * t - d, 0.25, la);
    _c.copy(A.position).addScaledVector(_a, s);
    _d.copy(B.position).addScaledVector(_b, t);
    return out.lerpVectors(_c, _d, 0.5);
  }
  on_parry(v, p) {
    const S = this.sim(),
      e = S.foe && S.foe.st ? S.foe : null,
      a = v.a,
      n = p.streak,
      neat = p.t < 0.075, // as near as nothing to the moment
      y = this.you(),
      hs = y.hitHand,
      W = e && who(e.k, e.d, MAT[e.k]);
    this.lastParry = S.t;
    v.y = 1.1;
    if (e && this.cross(e, _w)) {
      // no further off than where the two of you could reach
      const d = hypot(_w.x - v.x, _w.z - v.z);
      _d.set(v.x, 1.1, v.z);
      _w.lerp(_d, d > 1 ? 1 - 1 / d : 0.15);
      v.x = _w.x;
      v.z = _w.z;
      v.y = clamp(_w.y, 0.7, 1.9);
    }
    if (hs) {
      // the first from one side, the next from the other, and a little higher each time
      hs.bow = { how: 'parry', t: 0, T: neat ? 0.44 : 0.36, s: n % 2 ? 1 : -1, n: min(6, n), neat, x: v.x, y: v.y, z: v.z };
      y.hitRe.shove(a + PI, 0.5 + 0.03 * min(8, n));
      hs.duck = 0;
    }
    const b = e && this.body(e);
    if (b && b.hitRe && b.hitRe.w) {
      const k = (neat ? 1.25 : 0.95) * (1 - 0.55 * W.w);
      b.hitRe.shove(a, k, W.w < 0.5 ? 1.6 : 0);
      b.hitRe.twv += (n % 2 ? 1 : -1) * 9 * k;
      b.hitRe.armv.y += 11 * k;
      b.hitRe.armv.z -= 9 * k;
      b.kick && b.kick(-3);
    }
    const { fx } = this,
      q = a + PI / 2;
    // the sparks go along both blades
    for (const k of [1, -1]) {
      const g = q * k + a * (1 - k) * 0.5 + (n % 2 ? 0.35 : -0.35);
      fx.burst(v.x, v.y, v.z, neat ? 9 : 5, g, 0.3, neat ? 15 : 11, k > 0 ? 0xffffff : 0xffe45c, {
        up: 2.5,
        s: 0.07,
        T: 0.3,
        g: 10,
      });
    }
    if (neat) {
      // the two blades, drawn in the air for a moment by the light off them
      fx.pierce(v.x - sin(q + 0.5) * 1.5, v.y, v.z - cos(q + 0.5) * 1.5, q + 0.5, 3, 0xffffff, 0.16, 0.26);
      fx.pierce(v.x - sin(q - 0.5) * 1.5, v.y, v.z - cos(q - 0.5) * 1.5, q - 0.5, 3, 0xffe45c, 0.16, 0.26);
      fx.ring(v.x, v.z, 0.15, 1.35, 0.22, 0xffffff, 0.1, v.y);
      this.A.play('hitneat', { n });
    }
    // a row of them builds: each one leaves a little more in the air, and the floor starts to notice
    if (n > 1 && !this.still()) {
      const m = min(n, 9);
      for (let i = 0; i < m; i++)
        this.later(() => {
          const g = a + (i - (m - 1) / 2) * 0.34;
          fx.p(
            v.x + sin(g) * 0.3,
            v.y,
            v.z + cos(g) * 0.3,
            sin(g) * 7,
            3 + 0.4 * m,
            cos(g) * 7,
            n >= 5 ? 0xfff4dc : 0xffc400,
            0.1,
            0.4,
            7,
          );
        }, i * 10);
      if (n >= 4) fx.burst(p.x, 0.08, p.z, m, a + PI, 1.6, 4, 0xfff4dc, { up: 2, s: 0.1, T: 0.35 });
    }
  }
  // ================================================================ two heavy ones that meet (hitclash.js)
  // the rules hold everybody still. Here the two of them lean on each other, and a ring closes on the place where it is happening
  on_hitlock(v, p, e) {
    const P = V(v.x, 1.15, v.z),
      hs = this.you().hitHand,
      b = this.body(e);
    if (this.cross(e, _w)) P.lerp(_w, hypot(_w.x - v.x, _w.z - v.z) < 1.2 ? 0.8 : 0);
    P.y = clamp(P.y, 0.9, 1.7);
    const ring = (r, w, col) => {
      const m = this.fx.ring(P.x, P.z, r, 3, 9, col, w, P.y);
      m.userData.live = 1;
      m.renderOrder = 13;
      return m;
    };
    this.unlock();
    this.lock = { e, b, P, t: 0, a: v.a, near: ring(0.5, 0.06, 0xffe45c), far: ring(3, 0.1, 0xffffff) };
    if (hs) hs.bow = { how: 'lock', t: 0, T: 9, x: P.x, y: P.y, z: P.z };
    this.A.play('hitlock');
    this.fx.star(P.x, P.y, P.z, 1.7, 0xfff4dc, 0, 0, this.cam);
    this.pay.pull = { x: P.x, z: P.z, t: 0, T: DUEL.T + 0.35, k: 0.3 };
    this.told = (this.told || 0) + 1;
    if (this.told < 4) this.float('cut, as it closes', p.x, p.z, 'good');
  }
  locked(L, dt) {
    const S = this.sim(),
      D = S.hitduel;
    if (!D) return this.unlock();
    const u = D.t / DUEL.at,
      p = S.p,
      k = this.still() ? 0 : 1,
      s = sin(D.t * 52) * 0.5 + sin(D.t * 31) * 0.5;
    L.t += dt;
    // it closes evenly, so that it can be judged, and goes on through
    L.far.material.uniforms.uR.value = max(0.05, 0.5 + 2.4 * (1 - u));
    L.far.material.uniforms.uC.value.set(abs(D.t - DUEL.at) <= DUEL.win ? 0xffc400 : 0xffffff);
    L.near.material.uniforms.uW.value = 0.06 + 0.03 * k * sin(D.t * 40);
    const push = 0.16 * k * s;
    if (L.b && L.b.hitRe) L.b.hitRe.fix.set(-sin(L.a) * (0.16 - push), 0, -cos(L.a) * (0.16 - push));
    this.you().hitRe.fix.set(sin(L.a) * (0.16 + push), 0, cos(L.a) * (0.16 + push));
    if (k && random() < 0.8) {
      const g = L.a + PI / 2 + (random() < 0.5 ? PI : 0) + (random() - 0.5);
      this.fx.p(
        L.P.x,
        L.P.y,
        L.P.z,
        sin(g) * 6,
        3 * random() + 1,
        cos(g) * 6,
        random() < 0.5 ? 0xffffff : 0xffe45c,
        0.08,
        0.3,
        9,
      );
      if (random() < 0.4)
        this.fx.p(p.x - sin(L.a) * 0.5, 0.08, p.z - cos(L.a) * 0.5, -sin(L.a) * 3, 1.5, -cos(L.a) * 3, 0xfff4dc, 0.1, 0.3, 8);
    }
  }
  unlock() {
    if (!this.lock) return;
    this.lock.near.userData.dead = this.lock.far.userData.dead = 1;
    this.lock = null;
    const hs = this.you() && this.you().hitHand;
    if (hs && hs.bow && hs.bow.how === 'lock') hs.bow = null;
  }
  on_hitdone(v, p, e) {
    const P = this.lock ? this.lock.P : _w.set(p.x, 1.1, p.z),
      b = this.body(e),
      y = this.you(),
      a = v.a;
    if (v.how) {
      this.fx.burst(P.x, P.y, P.z, v.won ? 24 : 8, 0, TAU, v.won ? 11 : 6, v.won ? 0xffe45c : 0xffffff, {
        up: 4,
        s: 0.09,
        T: 0.4,
      });
      this.A.play(v.won ? 'hitwon' : 'hitlost');
    }
    if (v.won) {
      const q = a + PI / 2;
      this.fx.star(P.x, P.y, P.z, 2.1, 0xffc400, 0, 0, this.cam);
      this.fx.ring(P.x, P.z, 0.4, 3.4, 0.36, 0xfff4dc, 0.16, P.y);
      this.pay.through(P.x, P.z, q, 9, 0xffffff, P.y, 0.4, 0.34);
      this.sh(0.35);
      if (b && b.hitRe && b.hitRe.w) {
        b.hitRe.shove(a, 1.3 * (1 - 0.4 * b.hitRe.w.w), 1.4 * (1 - b.hitRe.w.w));
        b.hitRe.armv.y += 12;
        b.hitRe.armv.z -= 9;
      }
      y.hitRe.shove(a + PI, 0.6);
      this.float('neither', p.x, p.z, 'good');
    }
    this.unlock();
    if (v.won && y.hitHand) y.hitHand.bow = { how: 'parry', t: 0.1, T: 0.5, s: 1, n: 4, neat: 1, x: P.x, y: P.y, z: P.z };
  }
  // held up too soon: it stops it, and it costs you a step. Again, and it is nearly out of your hand
  on_block(v, p) {
    const y = this.you(),
      hs = y.hitHand,
      S = this.sim(),
      e = S.foe && S.foe.st ? S.foe : null;
    if (!hs) return;
    hs.duck = min(1, hs.duck + 0.38);
    y.hitRe.shove(v.a + PI, 0.7 + hs.duck * 0.6);
    const b = e && this.body(e);
    if (b && b.hitRe && b.hitRe.w) b.hitRe.shove(v.a, 0.25 * (1 - 0.6 * b.hitRe.w.w));
    _w.set(p.x + sin(v.a) * 0.8, 1.0 - 0.3 * hs.duck, p.z + cos(v.a) * 0.8);
    if (e) this.cross(e, _w);
    const s = hs.duck > 0.7 ? 1 : 0;
    this.fx.star(_w.x, clamp(_w.y, 0.6, 1.6), _w.z, 0.55 + 0.2 * s, 0xfff4dc, 0, 0, this.cam);
    this.fx.burst(p.x + sin(v.a) * 0.4, 0.06, p.z + cos(v.a) * 0.4, 5 + 5 * s, v.a + PI, 0.9, 5, 0xfff4dc, {
      up: 1.5,
      s: 0.09,
      T: 0.3,
    });
    if (s) {
      // it gives: the blade is knocked right across you
      hs.bow = { how: 'give', t: 0, T: 0.42, s: random() < 0.5 ? 1 : -1 };
      this.A.play('hitgive');
      y.kick(-5);
    }
  }
  on_hurt(v, p) {
    const S = this.sim(),
      e = S.foe && S.foe.st ? S.foe : null,
      y = this.you(),
      a = (v.a ?? p.a) + PI,
      s = e && e.atk && e.atk.s && e.atk.s.flip ? -1 : 1,
      k = clamp((v.d || 10) / 28, 0.35, 1);
    if (y.hitRe) {
      y.hitRe.shove(a, 0.9 * k);
      y.hitRe.twv += s * 16 * k;
      y.hitRe.tw += s * 0.35 * k;
      y.hitHand.bow = null;
      y.hitHand.duck = 0;
    }
    if (e) {
      const b = this.body(e);
      this.soon(() => b && b.hitRe && e.st !== 'dead' && (b.hitRe.glee = 0), 0.3);
    }
  }
  // ================================================================ when they can no longer stand
  on_break(v, p, e) {
    const b = this.body(e),
      re = b && b.hitRe;
    if (!re || !re.w || !re.mark) return;
    const S = re.s,
      a = atan2(e.x - p.x, e.z - p.z),
      big = e.master || e.elite;
    re.shove(a, 0.8);
    this.A.play('hitdown', { m: re.w.m, n: big ? 1 : 0.6 });
    if (this.still()) return;
    _a.set(e.x, re.w.tall * 0.9, e.z);
    for (let i = 0; i < (big ? 5 : 3); i++) re.crumb(_a, (i / 5) * TAU + random(), 3 + random() * 2, big ? 1.25 : 0.9);
    if (big)
      for (let i = 0; i < 2 && re.lost.length < (re.pool || re.loosen()).length * 0.6; i++)
        re.shed(e.x, re.w.tall * (0.6 + random()), e.z, a + (random() - 0.5) * 3, 4);
    // it shows on them
    if (S.crack)
      for (let i = 0; i < (big ? 3 : 2); i++) {
        const g = a + PI + (i - 1) * 0.7,
          at = probe(b, _a.set(e.x + sin(g) * 4, re.w.tall * (0.5 + 0.35 * i), e.z + cos(g) * 4), _b.set(-sin(g), 0, -cos(g)));
        if (at)
          re.mark(pinTo(at, _c.set(cos(g), 0.8 - i * 0.7, -sin(g)).normalize(), _b), 2, 0.8 * clamp(re.w.tall / 1.2, 0.8, 1.4));
      }
  }
  on_phase(v, p, e) {
    const b = this.body(e);
    if (!b || !b.hitRe || !b.hitRe.shed || this.still()) return;
    for (let i = 0; i < 2; i++)
      this.soon(() => b.hitRe.due(e) >= 0 && b.hitRe.shed(e.x, b.hitRe.w.tall * 1.2, e.z, random() * TAU, 5), 0.45 + i * 0.07);
  }
  // ---- the last blow on somebody small
  on_kill(v, p, e) {
    const b = this.body(e),
      re = b && b.hitRe;
    if (!re || !re.die) return;
    if (!re.w) re.know(e);
    const S = this.sim(),
      a = v.a,
      sword = !e.ate && (this.by === 'cut' || this.by === 'heavy'), // some of them land when you have stopped
      last = !this.tut() && S.state === 'fight' && !S.waves.length && !S.enemies.some((q) => q !== e && q.st !== 'dead'),
      why = reason({
        last,
        edge: this.off(e.x + sin(a) * 3.2, e.z + cos(a) * 3.2),
        parry: S.t - this.lastParry < 1.1,
        back: abs(wrap(e.a - a)) < 0.9,
      }),
      F = sword ? lastOf(p.blade, why) : { how: 'fall' },
      col = INKCOL[e.k] ?? 0xff3b2f,
      side = re.side || 1;
    this.why = why;
    let how = F.how;
    // nothing to cut in two, or somebody asked for less
    if (how === 'half' && (!b.bt || b.goo || this.still())) how = 'fall';
    if (e.ate) how = 'fall';
    re.die(how, a, side, {
      slant: F.slant ?? 0.45,
      high: F.high != null && how !== 'half' ? F.high : undefined,
      far: F.far,
      spin: F.spin,
      late: e.ate || !sword ? 0 : F.late || 0,
      wet0: why === 'edge',
      puddle: (x, z) => {
        this.fx.splat(x, z, 1.0, col);
        this.fx.ring(x, z, 0.2, 1.3, 0.3, col, 0.2);
      },
      land: (x, z) => {
        if (this.off(x, z)) {
          this.fx.ring(x, z, 0.2, 2.2, 0.5, 0xffffff, 0.3);
          this.fx.burst(x, 0.2, z, 14, 0, TAU, 4, 0x9fe8ff, { up: 8, s: 0.16, T: 0.6 });
          this.A.play('wsplash');
        } else {
          this.fx.splat(x, z, 1.1, col);
          this.dust(x, z, 8, 4);
        }
      },
      fire: (x, z, k, h) => {
        if (random() < 0.8)
          this.fx.p(
            x + (random() - 0.5) * 0.9,
            h * (1 - k) * random() + 0.1,
            z + (random() - 0.5) * 0.9,
            0,
            3.4,
            0,
            random() < 0.5 ? 0xff7a3c : 0xffd23d,
            0.2,
            0.42,
            -2,
          );
      },
      snap: () => how === 'half' && this.A.play('hithalf', { m: re.w.m }),
    });
    if (e.ate) return;
    if (!this.still()) {
      // their sword, and some of the rest, is there until you leave the room
      const n = _a.set(e.x, re.w.tall * 0.8, e.z);
      this.soon(() => re.drop(a, 2.6), F.late || 0);
      for (let i = 0; i < 2; i++) re.crumb(n, a, 3.4, 1.1);
      const left = (re.pool || re.loosen()).length - re.lost.length;
      for (let i = 0; i < min(2, left); i++) re.shed(n.x, n.y, n.z, a, 3.8);
    }
    if (!sword) return;
    if (F.f && !this.still()) F.f(this, a, e.x, e.z, side, col);
    const hs = this.you().hitHand;
    if (hs && F.bow) this.soon(() => (hs.bow = { how: F.bow, t: 0, T: last ? 0.95 : 0.55, over: 1 }), last ? 0.16 : 0.1);
    this.A.play('hitend', { w: p.blade, why, m: re.w.m, at: F.late || 0 });
  }
  // the last blow on somebody with a name
  on_kneel(v, p, e) {
    const b = this.body(e),
      re = b && b.hitRe;
    if (!re) return;
    if (!re.w) re.know(e);
    const a = atan2(e.x - p.x, e.z - p.z);
    re.fall = DOWN[e.k] || DOWN.nobody;
    re.fallS = re.side || 1;
    re.shove(a, 0.7);
    this.A.play('hitdown', { m: re.w.m, n: 1 });
    if (this.still() || !re.shed) return;
    (FALLS[e.k] || [[0.1, 2]]).forEach(([t, n]) =>
      this.soon(() => {
        if (e.st !== 'kneel') return;
        for (let i = 0; i < n; i++) {
          _a.set(e.x, re.w.tall * (0.6 + 0.5 * random()), e.z);
          const g = random() * TAU;
          if (!re.shed(_a.x + sin(g) * e.r, _a.y, _a.z + cos(g) * e.r, g, 4)) re.crumb(_a, g, 4, 1.4);
          else re.crumb(_a, g + 1, 3, 1.1);
        }
        this.A.play('hitoff', { m: re.w.m });
      }, t),
    );
  }
}
void _q;
void PI;
