// What swords look like when they are being used: the shape each of the new five leaves in the air, what it does to whoever is in the
// way, and how each of the eleven puts out the last one in a room. main.js asks swing() before it draws its own crescent. Nothing here
// is gold or red on the ground: those two belong to blows that are coming for you.
import * as THREE from 'three';
import { V, C, G, TAU } from './gfx.js';
import { reach } from './forge.js';
import { RIGS } from './rigs.js';
import { BLADES, ENEMIES } from './data.js';
const { sin, cos, PI, random, min, max } = Math;
let H = null; // { scene, fx, play, cam, you, float, sh, later, still, sim, rig, pay }
const still = [], // the cuts that have not landed yet: { q, m, t }
  UP0 = V(0, 1, 0),
  BL = {
    drowned: 0x7de3ff, needle: 0xffd9a0, penance: 0xff9a5c, pair: 0xff9ad0, wick: 0xffd23d, stub: 0xe8ffd0,
    oar: 0x37e0c0, clapper: 0xffb347, reply: 0xcdb0ff, question: 0xff8a5a, after: 0x8dffd0,
  }; // prettier-ignore
export const INK_OF = BL;
export function mount(h) {
  H = h;
}
export function wipe() {
  still.forEach((s) => gone(s));
  still.length = 0;
  pals.forEach((o) => o.r.dispose());
  pals.clear();
}
const arcPts = (x, y, z, a, r, ang, dir = 1, n = 26, tilt = 0) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n,
      b = a + (u - 0.5) * ang * dir,
      k = typeof r === 'function' ? r(u) : r;
    return [x + sin(b) * k, y + tilt * (u - 0.5), z + cos(b) * k];
  });
// a drawing in the plane of the picture, standing where somebody is. P: [right, up]
function upright(x, y, z, P, w, col, T) {
  const q = H.cam.quaternion,
    R = V(1, 0, 0).applyQuaternion(q),
    U = V(0, 1, 0).applyQuaternion(q),
    F = V(0, 0, 1).applyQuaternion(q),
    m = H.fx.stroke(P.map(([r, u]) => [x + R.x * r + U.x * u, y + R.y * r + U.y * u, z + R.z * r + U.z * u]), w, col, T, F); // prettier-ignore
  m.material.depthTest = false;
  m.renderOrder = 12;
  return m;
}
const drops = (x, z, a, n, sp, col, o = {}) => H.fx.burst(x, o.y ?? 0.8, z, n, a, o.w ?? 1.2, sp, col, { up: 4, s: 0.11, ...o });
const fold = (f, ms) => H.later(f, ms);

// ================================================================ the swing
export function swing(v, S) {
  const p = S.p,
    c = v.c,
    fx = H.fx,
    k = p.blade;
  if (v.thrown) return false;
  if (!['oar', 'clapper', 'reply', 'question', 'after'].includes(k)) return false;
  const r = reach(p, c),
    col = BL[k],
    dir = c.flip ? -1 : 1;
  fold(() => {
    if (p.st !== 'atk' && p.st !== 'free') return;
    const { x, z, a } = p;
    if (k === 'oar') {
      if (c.vault) return;
      if (c.thrust) {
        fx.pierce(x + sin(a) * 0.4, 0.9, z + cos(a) * 0.4, a, r - 0.2, col, 0.75, 0.34);
        for (let i = 0; i < 3; i++)
          fold(() => fx.slash(x + sin(a) * (r - 1.6 + i * 0.9), 0.8, z + cos(a) * (r - 1.6 + i * 0.9), a, 1.1, 1.8, 1, 0xbffff0, { w: 0.4, T: 0.24 }), 50 + i * 45); // prettier-ignore
        return;
      }
      // one broad sheet of water, and the ripples it leaves
      fx.slash(x, 0.85, z, a, r + 0.12, c.a * 0.96, dir, col, { w: 1.55, T: 0.36, tilt: -0.3 });
      for (let i = 0; i < 2; i++)
        fold(() => fx.slash(x, 0.12, z, a, r + 0.5 + i * 0.5, c.a * (0.72 - i * 0.14), dir, 0xd8fff4, { w: 0.2, T: 0.36, tilt: 0 }), 70 + i * 70); // prettier-ignore
      for (let i = 0; i < 9; i++) {
        const u = i / 8,
          b = a + (u - 0.5) * c.a * dir,
          t = b + dir * 1.2;
        fold(() => fx.p(x + sin(b) * r, 0.7, z + cos(b) * r, sin(t) * 7, 2.5 + 2 * random(), cos(t) * 7, i % 3 ? col : 0xffffff, 0.12, 0.45, 14), u * 90); // prettier-ignore
      }
    } else if (k === 'clapper') {
      if (c.let) return fx.slash(x, 1.1, z, a, 2.4, 1.3, dir, col, { w: 0.5, T: 0.2 });
      if (c.a > 5) {
        // a ring with a head on it. What is inside the ring is only air
        const hi = min(6, p.wspin);
        fx.stroke(arcPts(x, 1.05, z, a, r * 0.95, 6.2, dir, 40), 0.62, hi > 2 ? 0xffe07a : col, 0.27);
        fx.stroke(arcPts(x, 0.98, z, a, r * 0.62, 5.6, dir, 30), 0.12, 0xfff4dc, 0.2);
        return;
      }
      const ex = x + sin(a) * r * 0.95,
        ez = z + cos(a) * r * 0.95;
      fx.stroke([[x, 3.1, z], [x + sin(a) * r * 0.45, 3.7, z + cos(a) * r * 0.45], [x + sin(a) * r * 0.82, 2.4, z + cos(a) * r * 0.82], [ex, 0.25, ez]], 0.85, col, 0.26, V(cos(a), 0, -sin(a))); // prettier-ignore
      fold(() => {
        fx.ring(ex, ez, 0.2, 1.9, 0.36, 0xffe0a0, 0.55);
        fx.ring(ex, ez, 0.1, 3.0, 0.5, col, 0.2);
        drops(ex, ez, 0, 16, 6, 0xffe9c4, { w: TAU, up: 7, y: 0.15, s: 0.13 });
        H.play('slam');
        H.sh(0.35);
      }, c.act * 700);
    } else if (k === 'reply') {
      if (c.thrust) {
        const n = c.multi || 1;
        for (let i = 0; i < n; i++)
          fold(() => {
            const o = n > 1 ? (i - 1) * 0.16 : 0;
            fx.pierce(p.x + sin(p.a) * 0.6, 1.15 - Math.abs(o), p.z + cos(p.a) * 0.6, p.a + o, r - 0.4, i === n - 1 ? 0xffe07a : col, 0.17, 0.2); // prettier-ignore
          }, i * 58);
        return;
      }
      // two hairlines, close together
      fx.slash(x, 1.12, z, a, r, c.a, dir, col, { w: 0.34, T: 0.2, tilt: 0.5 });
      fx.slash(x, 0.98, z, a, r - 0.34, c.a * 0.86, dir, 0xffffff, { w: 0.13, T: 0.16, tilt: 0.5 });
    } else if (k === 'question') {
      if (c.hook) {
        // out along one side, round the end, and back
        const wide = c.a > 5;
        if (wide)
          return fx.stroke(
            arcPts(x, 0.9, z, a, (u) => r * (1 - 0.72 * u), 8.2, 1, 46),
            0.42,
            col,
            0.32,
          );
        const P = [];
        for (let i = 0; i <= 26; i++) {
          const u = i / 26,
            f = u < 0.55 ? (u / 0.55) * r : r - 0.75 * sin(((u - 0.55) / 0.45) * PI * 0.9) - 0.8 * ((u - 0.55) / 0.45),
            l = u < 0.55 ? -0.35 - 0.7 * sin((u / 0.55) * PI * 0.5) : -1.05 * cos(((u - 0.55) / 0.45) * PI) * (1 - 0.35 * u);
          P.push([x + sin(a) * f + cos(a) * l, 1.0, z + cos(a) * f - sin(a) * l]);
        }
        fx.stroke(P, 0.5, col, 0.26);
      } else if (c.turn)
        fx.stroke(
          arcPts(x, 1.0, z, a, (u) => r * (0.72 + 0.28 * sin(u * PI)), c.a, dir, 28),
          0.62,
          0xffd36b,
          0.24,
        );
      else {
        fx.slash(x, 1.0, z, a, r, c.a, dir, col, { w: 1.1, T: 0.3, tilt: -0.7 });
        fx.pierce(x + sin(a) * r, 0.95, z + cos(a) * r, a + PI, r * 1.15, 0xffe45c, 0.3, 0.24);
      }
    } else if (k === 'after') {
      if (c.call) {
        // put away. A click
        fx.star(H.you().sword.position.x, 1.3, H.you().sword.position.z, 0.7, 0x8dffd0, 0.4, 0.8, H.cam);
        return fx.slash(x, 0.9, z, a, r, c.a, dir, 0x8dffd0, { w: 0.4, T: 0.18, tilt: 0.2 });
      }
    }
  }, c.pre * 800);
  return true;
}
// ================================================================ cuts waiting to land: an outline, and nothing in it yet
const edgeM = (col) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uC: { value: C(col) }, uO: G.uOut, uK: { value: 0 }, uT: G.uT },
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v;uniform vec3 uC,uO;uniform float uK,uT;void main(){float g=min(1.,uK*5.);if(v.x>g)discard;float w=smoothstep(0.,.18,v.x)*smoothstep(1.,.82,v.x);if(abs(v.y-.5)>.5*w)discard;float e=.5*w-abs(v.y-.5);float in1=step(.13,e);if(in1>.5&&fract(v.x*15.-uT*.9)<.78)discard;gl_FragColor=vec4(in1>.5||e>.07?uC:uO,1.);}`, // prettier-ignore
  });
function waiting(q) {
  const c = q.c,
    n = 24,
    P = [],
    U = [],
    I = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    let o, j;
    if (c.line) {
      const x = q.x + sin(q.a) * u * c.line,
        z = q.z + cos(q.a) * u * c.line;
      o = [x + cos(q.a) * 0.45, 0.9, z - sin(q.a) * 0.45];
      j = [x - cos(q.a) * 0.45, 0.9, z + sin(q.a) * 0.45];
    } else {
      const b = q.a + (u - 0.5) * c.a * (c.flip ? -1 : 1),
        y = 1.0 + (c.flip ? -0.35 : 0.35) * (u - 0.5);
      o = [q.x + sin(b) * c.r, y, q.z + cos(b) * c.r];
      j = [q.x + sin(b) * (c.r - 0.72), y + 0.02, q.z + cos(b) * (c.r - 0.72)];
    }
    P.push(...o, ...j);
    U.push(u, 0, u, 1);
    if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  const m = new THREE.Mesh(g, edgeM(0x8dffd0));
  m.frustumCulled = false;
  m.renderOrder = 4.6;
  H.scene.add(m);
  still.push({ q, m, t: 0 });
}
const gone = (s) => (H.scene.remove(s.m), s.m.geometry.dispose(), s.m.material.dispose());
export function draw(dt, S) {
  friends(dt, S);
  for (let i = still.length - 1; i >= 0; i--) {
    const s = still[i];
    s.t += dt;
    s.m.material.uniforms.uK.value = s.t;
    if (!S.wlate.includes(s.q) || s.q.gone) (gone(s), still.splice(i, 1));
  }
  const B = S.wball,
    y = H.you();
  y.wOut = !!B;
  const L = y.wCarry;
  if (B && L && L.bob) {
    L.bob.visible = true;
    L.bob.position.set(B.x, 1, B.z);
    L.bob.rotation.set(PI / 2, S.gt * 22, 0, 'YXZ');
    if (random() < 0.8) H.fx.p(B.x, 1, B.z, 0, 0.5, 0, 0xffd36b, 0.13, 0.28, 0);
  }
}
// ================================================================ what happened
function mine(v, S) {
  const s = v.shape,
    { fx } = H;
  if (v.what === 'wown') {
    if (s.t === 'line') fx.pierce(s.x, 1, s.z, s.a0, s.len, 0xffb0d8, Math.max(0.35, s.w * 0.4), 0.3);
    else if (s.t === 'arc') fx.slash(s.x, 1.05, s.z, s.a0, s.r, min(5.4, s.a), 1, 0xffb0d8, { w: 1.1, T: 0.32 });
    else fx.ring(s.x, s.z, 0.4, s.r * 1.1, 0.35, 0xffb0d8, 0.6);
    H.play('heavy');
  } else if (v.what === 'wplot') {
    // it comes up out of the ground
    if (s.t === 'arc') fx.slash(s.x, 0.4, s.z, s.a0, s.r, min(5.4, s.a), -1, 0x9be04a, { w: 0.7, T: 0.26, tilt: 0 });
    else fx.ring(s.x, s.z, 0.4, s.r, 0.3, 0x9be04a, 0.4);
    for (let i = 0; i < 6; i++) {
      const a = s.t === 'arc' ? s.a0 + (random() - 0.5) * min(5, s.a) : random() * TAU,
        r = s.r * (0.4 + 0.5 * random());
      fx.p(s.x + sin(a) * r, 0.1, s.z + cos(a) * r, 0, 5, 0, i % 2 ? 0x5fcf5a : 0xd8ffb0, 0.13, 0.4, 12);
    }
  } else if (v.what === 'wloud') {
    fx.pierce(s.x, 1.05, s.z, s.a0, s.len, 0xc9a0ff, 1.15, 0.42);
    fx.pierce(s.x, 0.5, s.z, s.a0, s.len, 0xffffff, 0.4, 0.5);
    H.sh(0.5);
    H.play('boom');
  }
}
// somebody you talked round: themselves, in your colours
const pals = new Map(),
  MINE = C(0x9a4af0);
function friends(dt, S) {
  for (const q of S.wpals) {
    let o = pals.get(q.id);
    if (!o) {
      if (!RIGS[q.k]) continue;
      const r = RIGS[q.k](H.scene);
      (r.mats || []).forEach((m) => {
        m.uniforms.uCol.value.lerp(MINE, 0.62);
        m.uniforms.uShade.value.lerp(C(0x3a1090), 0.62);
        m.uniforms.uRim.value.set(0xff9ad0);
      });
      pals.set(q.id, (o = { r, e: { k: q.k, d: ENEMIES[q.k] || {}, y: 0, spawnT: 0, flash: 0, r: 0.6 } }));
    }
    const cut = q.st === 'cut';
    Object.assign(o.e, {
      x: q.x,
      z: q.z,
      a: q.a,
      t: q.st0,
      mv: q.mv,
      st: cut ? (q.st0 < 0.08 ? 'act' : 'rec') : 'idle',
      atk: cut ? { s: { shape: { t: 'arc', r: 2, a: 2.2 }, rec: 0.3 }, str: { steps: [{}] }, i: 0 } : null,
    });
    o.r.update(o.e, dt, 0.34);
    if (random() < 0.06) H.fx.p(q.x, 2.1, q.z, 0, 0.8, 0, 0xff9ad0, 0.1, 0.8, -0.4);
  }
  pals.forEach((o, id) => {
    if (!S.wpals.some((q) => q.id === id)) (o.r.dispose(), pals.delete(id));
  });
}
const turnArrow = (e) => {
  const r = e.r + 0.75;
  H.fx.stroke(arcPts(e.x, 0.35, e.z, random() * TAU, r, 4.6, 1, 30), 0.36, 0xffd36b, 0.34);
};
export function event(v, S) {
  const { fx, play } = H,
    p = S.p,
    e = v.e;
  switch (v.k) {
    case 'wlate':
      return waiting(v.q);
    case 'wland': {
      const q = v.q,
        c = q.c;
      if (c.line) fx.pierce(q.x, 0.95, q.z, q.a, c.line, 0x8dffd0, 0.6, 0.26);
      else {
        fx.slash(q.x, 1.0, q.z, q.a, c.r + 0.1, c.a, c.flip ? -1 : 1, 0x8dffd0, { w: 1.15, T: 0.2, tilt: c.flip ? -0.35 : 0.35 });
        fx.slash(q.x, 1.1, q.z, q.a + 0.12, c.r + 0.3, c.a * 0.8, c.flip ? 1 : -1, 0xffffff, { w: 0.2, T: 0.26, tilt: 0.2 });
      }
      play('swing', { n: 0, w: 'pair' });
      break;
    }
    case 'wcall':
      if (v.n) play('wcall');
      break;
    case 'wreply': {
      // signed, with a flourish
      const P = Array.from({ length: 44 }, (_, i) => {
        const u = i / 43;
        return [-1.5 + 3.1 * u + 0.5 * sin(u * 15), 0.1 + 0.48 * cos(u * 15) * (1 - u * 0.55) - 0.25 * u];
      });
      upright(v.x, 2.3, v.z, P, 0.17, 0xcdb0ff, 0.62);
      fx.star(v.x, 1.25, v.z, 0.9, 0xff2f4e, 0.2, 1.1, H.cam);
      play('wreply');
      H.float('answered', p.x, p.z, 'good');
      break;
    }
    case 'wafter':
      fx.star(e.x, 1.6, e.z, 0.8, 0xffe07a, 0, 0, H.cam);
      break;
    case 'wturn':
      turnArrow(e);
      play('wturn');
      break;
    case 'whook': {
      const a = Math.atan2(p.x - e.x, p.z - e.z),
        d = Math.hypot(p.x - e.x, p.z - e.z);
      fx.pierce(e.x, 1.05, e.z, a, max(0.8, d - 0.5), 0xffe45c, 0.13, 0.22);
      break;
    }
    case 'wfar':
      fx.ring(e.x, e.z, 0.35, 1.5, 0.28, 0xffe0a0, 0.16, 1.15);
      break;
    case 'wclose':
      play('wclose');
      break;
    case 'wbump':
      play('wbump');
      fx.star(v.x, 1, v.z, 0.75, 0xfff4dc, 0, 0, H.cam);
      drops(v.x, v.z, v.a, 8, 7, 0xfff4dc, { w: 2 });
      break;
    case 'wdown':
      if (p.st === 'atk' || p.st === 'free') {
        fx.ring(v.x, v.z, 0.4, 3.1, 0.42, 0x37e0c0, 0.7);
        fx.ring(v.x, v.z, 0.2, 4.0, 0.55, 0xd8fff4, 0.2);
        drops(v.x, v.z, 0, 24, 6.5, 0x37e0c0, { w: TAU, y: 0.15, up: 8, s: 0.15 });
        play('wsplash');
        H.sh(0.4);
        H.you().kick(-8);
      }
      break;
    case 'wlet':
      play('dash');
      break;
    case 'wball':
      play('whit', { w: 'clapper', r: 5 - v.n });
      fx.star(v.x, 1.1, v.z, 0.9, 0xffb347, random(), 0.7, H.cam);
      break;
    case 'wcaught':
      play('ward');
      H.you().kick(2);
      break;
    // ---- things you have grown
    case 'wborrow':
      fx.star(H.you().sword.position.x, 1.4, H.you().sword.position.z, 0.8, 0xffb0d8, 0.3, 0.6, H.cam);
      break;
    case 'mine':
      return mine(v, S);
    case 'wswap':
      fx.stroke(
        [
          [v.x0, 0.6, v.z0],
          [(v.x0 + v.x) / 2 + (v.z - v.z0) * 0.3, 1.5, (v.z0 + v.z) / 2 - (v.x - v.x0) * 0.3],
          [v.x, 0.6, v.z],
        ],
        0.4,
        0x7de3ff,
        0.32,
      );
      fx.stroke(
        [
          [v.x, 0.6, v.z],
          [(v.x0 + v.x) / 2 - (v.z - v.z0) * 0.3, 1.5, (v.z0 + v.z) / 2 + (v.x - v.x0) * 0.3],
          [v.x0, 0.6, v.z0],
        ],
        0.4,
        0xff9ad0,
        0.32,
      );
      play('turn');
      H.float('after you', v.x0, v.z0, 'good');
      break;
    case 'wmeant':
      fx.star(e.x, 1.3, e.z, 1.4, 0xff9ad0, 0, 1, H.cam);
      H.float('that was meant for you', e.x, e.z, 'good');
      play('heavy');
      break;
    case 'wpool':
      drops(v.x, v.z, 0, 14, 4, 0x7de3ff, { w: TAU, up: 6, y: 0.1 });
      fx.ring(v.x, v.z, 0.2, 1.7, 0.4, 0xffffff, 0.2);
      break;
    case 'wspring':
      drops(v.x, v.z, p.da, 26, 9, 0x7de3ff, { w: 1.4, up: 8, s: 0.16 });
      play('wsplash');
      break;
    case 'wplot':
      play('charge');
      fx.ring(v.x, v.z, 0.3, 2.4, 0.4, 0x9be04a, 0.25);
      H.float('yours', v.x, v.z, 'good');
      break;
    case 'wvolley':
      play('parry', { n: v.n });
      fx.star(v.x, 1, v.z, 0.6 + 0.14 * v.n, 0x9fe8ff, 0, 0, H.cam);
      if (v.n > 1) H.float(`${v.n}`, v.x, v.z, 'good');
      break;
    case 'wpacked':
      H.float(`${v.n} saved`, p.x, p.z, 'good');
      play('charge');
      break;
    case 'wmeal':
      play('eat');
      H.float('lunch', p.x, p.z, 'good');
      fx.ring(p.x, p.z, 2.4, 0.4, 0.35, 0xffd9a0, 0.3);
      break;
    case 'wround':
      play('flowers');
      H.float('oh, all right', v.x, v.z, 'good');
      fx.ring(v.x, v.z, 0.3, 1.8, 0.4, 0xff9ad0, 0.3);
      break;
    case 'wpalcut':
      fx.slash(v.x, 0.9, v.z, v.a, 2.0, 2.2, random() < 0.5 ? 1 : -1, 0xc79bff, { w: 0.7, T: 0.24 });
      play('swing', { n: 1 });
      break;
    case 'wwaltz':
      fx.stroke(
        arcPts(v.x, 0.3, v.z, random() * TAU, (u) => 1.5 - 0.7 * u, 9, 1, 40),
        0.26,
        0x8dffd0,
        0.5,
      );
      H.float('and one, two, three', v.x, v.z, 'good');
      break;
    case 'wvowed':
      play('poised');
      fx.ring(p.x, p.z, 2.6, 0.5, 0.25, 0xc9a0ff, 0.25);
      fx.star(H.you().sword.position.x, 1.5, H.you().sword.position.z, 0.7 + 0.2 * v.n, 0xc9a0ff, 0, 0, H.cam);
      break;
    case 'wsaid':
      H.sh(0.2 + 0.1 * v.n);
      play('heavy');
      fx.ring(p.x, p.z, 0.5, 2.2 + v.n * 0.5, 0.3, 0xc9a0ff, 0.4);
      break;
    case 'wending':
      H.float((BLADES[v.whose] || {}).name.replace(/^The /, '').toLowerCase(), p.x, p.z, 'good');
      fx.star(H.you().sword.position.x, 1.5, H.you().sword.position.z, 0.8, BL[v.whose], 0, 0, H.cam);
      break;
    case 'wraw':
      fx.ring(v.x, v.z, 0.5, 8, 0.4, 0xff6a5a, 0.3);
      play('boom');
      break;
    case 'wwhole':
      H.float('on the house', p.x, p.z, 'good');
      break;
    case 'hit':
      return hit(v, S);
  }
}
// ================================================================ the moment it meets somebody
// v.a is the way they are pushed. A sweep also has a way it is going, and what comes off them comes off along it
export const along = (v, p) => (p.c && !p.c.thrust && (v.how === 'cut' || v.how === 'heavy') ? (p.c.flip ? -0.85 : 0.85) : 0);
// the same way, as it looks in the picture: an angle on the screen
const _r = V(),
  _u = V();
export function lineOf(v, p) {
  const cut = v.how === 'cut' || v.how === 'heavy',
    thrust = !cut || !p.c || p.c.thrust,
    t = thrust ? v.a : v.a + PI / 2,
    q = H.cam.quaternion;
  _r.set(1, 0, 0).applyQuaternion(q);
  _u.set(0, 1, 0).applyQuaternion(q);
  // a blow from above comes down across them; the others lie the way the blade was tilted
  const rise = thrust ? 0 : (p.c.heavy ? -0.75 : 0.32) * (p.c.flip ? -1 : 1),
    x = sin(t),
    z = cos(t);
  return Math.atan2(x * _u.x + z * _u.z + rise * _u.y, x * _r.x + z * _r.z + rise * _r.y) + (random() - 0.5) * 0.16;
}
function hit(v, S) {
  if (v.how !== 'cut' && v.how !== 'heavy') return;
  const { fx, play } = H,
    p = S.p,
    e = v.e,
    k = p.blade,
    h = v.how === 'heavy',
    x = v.x - sin(v.a) * e.r * 0.8,
    z = v.z - cos(v.a) * e.r * 0.8;
  // whoever it is leans away from it, and comes back
  const r = H.rig(e);
  if (r && r.lean) {
    const t = v.a + along(v, p) * 0.8,
      n = (h ? 0.34 : 0.2) * (e.master ? 0.6 : 1);
    r.lean.x += sin(t) * n;
    r.lean.z += cos(t) * n;
  }
  switch (k) {
    case 'oar':
      // flat. Nothing is cut; everything is moved
      drops(x, z, v.a + along(v, p), h ? 20 : 11, h ? 11 : 9, 0x9ffbe6, { w: 1.1, up: 5, s: 0.13 });
      fx.ring(x, z, 0.3, h ? 1.9 : 1.2, 0.2, 0xffffff, 0.3, 1.0);
      play('whit', { w: k, h });
      break;
    case 'clapper':
      play('whit', { w: k, h, r: p.wspin });
      break;
    case 'reply':
      play('whit', { w: k, h });
      // three dots
      for (let i = 0; i < 3; i++) fold(() => fx.p(e.x - 0.35 + i * 0.35, 2.3, e.z, 0, 0.5, 0, 0xffe07a, 0.12, 0.34, 0), i * 45);
      break;
    case 'question':
      play('whit', { w: k, h });
      if (h) drops(x, z, v.a + PI, 14, 10, 0xffe45c, { w: 0.6, up: 3, s: 0.1 });
      break;
    case 'after':
      play('whit', { w: k, h });
      H.pay().through(e.x, e.z, v.a + 0.5 * (random() - 0.5) + PI / 2, 4.4, 0x8dffd0, 1.15, 0.24, 0.26);
      break;
  }
}
// ================================================================ the last one in a room, and which sword it was
const SIGN = {
  // a wave gets up behind it
  drowned(v, p, e) {
    const a = v.a;
    H.fx.slash(e.x - sin(a) * 2.4, 0.5, e.z - cos(a) * 2.4, a, 4.4, 2.7, 1, 0x7de3ff, { w: 2.3, T: 0.5, tilt: 0 });
    fold(
      () => H.fx.slash(e.x - sin(a) * 2.4, 1.3, e.z - cos(a) * 2.4, a, 5.3, 2.1, -1, 0xffffff, { w: 0.5, T: 0.42, tilt: 0.3 }),
      60,
    );
    drops(e.x, e.z, a, 30, 12, 0x7de3ff, { w: 1.4, up: 9, s: 0.16, T: 0.8 });
  },
  // one line, right across the world
  needle(v, p, e) {
    const a = Math.atan2(e.x - p.x, e.z - p.z);
    H.fx.pierce(p.x, 1.1, p.z, a, 24, 0xffd9a0, 0.3, 0.55);
    for (let i = 0; i < 4; i++) fold(() => H.fx.ring(e.x + sin(a) * i * 1.9, e.z + cos(a) * i * 1.9, 0.1, 1.1 - i * 0.16, 0.3, 0xffffff, 0.12, 1.1), i * 55); // prettier-ignore
  },
  penance(v, p, e) {
    H.pay().crack(e.x, e.z, 6.4, 0x1b0d2b, 0.9);
    H.fx.ring(e.x, e.z, 0.6, 5.2, 0.42, 0xffc9a8, 0.42);
    for (let i = 0; i < 9; i++) {
      const b = (i / 9) * TAU;
      fold(
        () => drops(e.x + sin(b) * 2.6, e.z + cos(b) * 2.6, b, 4, 3, 0xffe6cc, { up: 11, s: 0.2, y: 0.1, T: 0.7 }),
        40 + i * 14,
      );
    }
    H.sh(0.8);
  },
  // left, and right
  pair(v, p, e) {
    H.pay().through(e.x, e.z, v.a + 0.85, 9, 0xff9ad0, 1.3, 0.5, 0.42);
    fold(() => {
      H.pay().through(e.x, e.z, v.a - 0.85, 9, 0xffffff, 1.1, 0.5, 0.42);
      H.play('swing', { n: 1, w: 'pair' });
    }, 90);
  },
  wick(v, p, e) {
    for (let i = 0; i < 44; i++)
      fold(() => {
        const b = random() * TAU,
          r = random() * 0.8;
        H.fx.p(e.x + sin(b) * r, 0.2, e.z + cos(b) * r, sin(b) * 1.2, 5 + 5 * random(), cos(b) * 1.2, [0xffd23d, 0xff7a3c, 0xffffff][i % 3], 0.3, 0.7, -3); // prettier-ignore
      }, i * 9);
    H.fx.ring(e.x, e.z, 0.3, 3.4, 0.45, 0xff7a3c, 0.3);
  },
  stub(v, p, e) {
    for (let i = 0; i < 11; i++) {
      const b = v.a + ((i - 5) / 5) * 1.3;
      H.fx.pierce(e.x + sin(b) * 0.6, 0.7 + random(), e.z + cos(b) * 0.6, b, 2 + 2.4 * random(), i % 2 ? 0xe8ffd0 : 0xffffff, 0.2, 0.3 + 0.2 * random()); // prettier-ignore
    }
  },
  // it skips. One, two, three, four
  oar(v, p, e) {
    const a = v.a;
    for (let i = 0; i < 4; i++)
      fold(
        () => {
          const d = 1.6 + i * 1.7 - i * i * 0.12,
            x = e.x + sin(a) * d,
            z = e.z + cos(a) * d;
          H.fx.ring(x, z, 0.15, 1.7 - i * 0.28, 0.5, 0x37e0c0, 0.4);
          H.fx.ring(x, z, 0.1, 1.0 - i * 0.18, 0.4, 0xffffff, 0.16);
          drops(x, z, a, 9 - i, 5, 0xbffff0, { w: 2.4, up: 7 - i, y: 0.1, s: 0.13 });
          H.play('wsplash');
        },
        60 + i * 105,
      );
  },
  // rung
  clapper(v, p, e) {
    for (let i = 0; i < 4; i++)
      fold(() => H.fx.ring(e.x, e.z, 0.6, 3 + i * 1.5, 0.6, i % 2 ? 0xfff4dc : 0xffb347, 0.36 - i * 0.06, 0.9), i * 85);
    H.pay().crack(e.x, e.z, 3.4, 0x7a1d49, 0.6);
    H.play('wbell', { n: 0 });
  },
  // yours sincerely
  reply(v, p, e) {
    const P = Array.from({ length: 70 }, (_, i) => {
      const u = i / 69;
      return u < 0.72
        ? [-2.6 + 5.6 * (u / 0.72) + 0.75 * sin((u / 0.72) * 21), 0.25 + 0.85 * cos((u / 0.72) * 21) * (1 - 0.6 * (u / 0.72))]
        : [3.0 - 5.8 * ((u - 0.72) / 0.28), -0.75 - 0.35 * sin(((u - 0.72) / 0.28) * PI)];
    });
    upright(
      e.x,
      1.7,
      e.z,
      P.map(([a, b]) => [a * 0.8, b * 0.8]),
      0.24,
      0xcdb0ff,
      0.95,
    );
    fold(() => {
      H.fx.star(e.x, 1.3, e.z, 1.5, 0xff2f4e, 0, 0, H.cam);
      H.fx.ring(e.x, e.z, 0.4, 1.3, 0.4, 0xff2f4e, 0.3, 1.3);
      H.play('wreply');
    }, 420);
  },
  // drawn large, and the point put on it
  question(v, p, e) {
    const P = Array.from({ length: 34 }, (_, i) => {
      const u = i / 33;
      if (u > 0.74) return [0.05 * sin(u * 9), 0.62 - ((u - 0.74) / 0.26) * 0.95];
      const b = -2.0 + (u / 0.74) * 4.3;
      return [1.05 * sin(b), 1.75 + 1.05 * cos(b)];
    });
    upright(
      e.x + 1.5,
      0.7,
      e.z,
      P.map(([a, b]) => [a * 0.85, b * 0.85]),
      0.55,
      0xff8a5a,
      0.85,
    );
    fold(() => {
      H.fx.star(e.x + 1.5, 0.25, e.z, 0.85, 0xff8a5a, 0, 0, H.cam);
      H.fx.ring(e.x, e.z, 0.2, 2.2, 0.4, 0xffe45c, 0.4);
      H.play('whit', { w: 'question', h: 1 });
      H.sh(0.3);
    }, 300);
  },
  // and all the others arrive
  after(v, p, e) {
    for (let i = 0; i < 6; i++)
      fold(
        () => {
          H.pay().through(e.x + (random() - 0.5) * 1.6, e.z + (random() - 0.5) * 1.2, v.a + i * 1.05, 8, i % 2 ? 0x8dffd0 : 0xffffff, 0.8 + 0.2 * i, 0.3, 0.3); // prettier-ignore
          H.play('whit', { w: 'after' });
        },
        110 + i * 70,
      );
  },
};
export function finish(v, S, e) {
  const f = SIGN[S.p.blade];
  if (f && !S.bare) f(v, S.p, e);
}
void UP0;
void cos;
