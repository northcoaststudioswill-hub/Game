// THE FIRST FORTY SECONDS (Esme). No menu, no word. A hand, close, and something at the other end of the line that pulls. The stick is alive from the first picture.
//   Stand still, and she tugs. One step, and the lens lets you go: the further you have run, the wider it stands. In the first hollow where you are fast enough your fingers close BY THEMSELVES for one breath,
//   and open again exactly when they should: that is the whole lesson, done with your own hand. From then on only the button is shown, pressed at the right moment, until you have done it yourself.
import * as THREE from 'three';
export const F = { wide: 26, tug: 2.3, fast: 10, late: 24 };
export default G => {
  const cl = (v, a, b) => Math.min(b, Math.max(a, v)), ease = k => k * k * (3 - 2 * k), P = new THREE.Vector3(), Lk = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), m = new THREE.Matrix4(), U = new THREE.Vector3(0, 1, 0);
  let on = false, k = 0, ran = 0, t = 0, tug = 1.2, tugs = 0, own = 0, breath = 0, taught = 0, show = 0, shown = 0, prev = false, held = 0, last = null; const A = { get on() { return on; }, get close() { return k; }, get taught() { return taught; }, get own() { return own; } };
  // the one button, as it lies under the thumb: a ring that is pushed down when it is time
  const el = document.createElement('div'); el.innerHTML = '<i></i><b></b>'; el.style.cssText = 'position:fixed;left:50%;bottom:max(10px,2.5vh);width:84px;height:84px;margin-left:-42px;opacity:0;pointer-events:none;transition:opacity .25s'; const ring = el.children[0], cap = el.children[1]; ring.style.cssText = 'position:absolute;inset:0;border:3px solid #fff8;border-radius:50%'; cap.style.cssText = 'position:absolute;inset:9px;border-radius:50%;background:#fffe;color:#1d2230;display:grid;place-items:center;font:800 30px/1 system-ui,sans-serif;transition:transform .12s,background .12s'; (G.uiRoot || document.body).appendChild(el);
  const face = () => { const d = G.input?.kind; cap.textContent = d === 'pad' ? 'A' : ''; const bar = d === 'kb'; cap.style.borderRadius = bar ? '10px' : '50%'; cap.style.inset = bar ? '30px 4px' : '9px'; ring.style.display = bar ? 'none' : 'block'; const g = d === 'touch', px = v => v + 'px';   /* on glass exactly over HANA's own hold mark; else beside him, never upon him */
    el.style.left = g ? 'auto' : '64%'; el.style.marginLeft = g ? '0' : px(-42); el.style.right = g ? 'calc(max(26px, env(safe-area-inset-right)) + 9px)' : 'auto'; el.style.bottom = g ? 'calc(max(26px, env(safe-area-inset-bottom)) + 9px)' : 'max(12px, 6vh)'; };
  // is this the place? on her feet, fast enough, and the land in front begins to rise
  const hollow = (S, need) => { const B = S.body, p = B.p, v = B.v, sp = Math.hypot(v.x, v.z); if (!B.ground || B.tumble > 0 || sp < need) return false; const h = S.land.height, at = d => h(p.x + v.x / sp * d, p.z + v.z / sp * d), s0 = at(1.5) - at(0), s1 = at(6) - at(4.5); return s1 > s0 + .05 && s1 > -.12; };
  const before = dt => { const S = G.S, I = G.input; if (!S || G.state === 'paused') return; const B = S.body, press = I.up.down; if (!on) return; t += dt; const sp = Math.hypot(B.v.x, B.v.z); if (B.ground || S.her?.planted) ran += sp * dt;
    if (breath > 0) prev = false; else { if (press && !prev && S.t > .2) own++; prev = press; }   /* my own hand is not his (FINN) */ const up = Math.atan2(B.v.y, sp), when = S.moment?.t ?? S.best?.t ?? null;
    // she pulls at you while you stand there
    if (sp < .6 && !press) { if ((tug -= dt) <= 0) { tug = F.tug * (tugs % 3 === 2 ? 1.6 : 1); tugs++; G.events.emit('tug', { n: tugs }); I.rumble?.(.35, .08); } } else tug = Math.max(tug, .8);
    // one breath long your fingers close by themselves
    if (!taught && !own && hollow(S, F.fast)) { taught = 1; breath = dt; G.events.emit('breath', { on: true }); I.rumble?.(.5, .15); }
    if (breath > 0) { breath += dt; I.up.down = true; const full = breath > .25 && (when !== null ? when <= .04 : up > .6); if (full || breath > 1.7 || (breath > .5 && B.ground)) { breath = 0; I.up.down = false; I.up.released = true; taught = 2; G.events.emit('breath', { on: false }); I.rumble?.(.7, .12); } }
    // afterwards the button only shows itself, down when it is time and up when it is time
    const want = breath > 0 ? 2 : taught === 2 && own < 2 && shown < 5 ? (S.her?.planted && press ? (when !== null && when <= .06 ? 1 : 2) : hollow(S, F.fast - 1) ? 2 : 0) : 0; if (want === 2 && show !== 2) shown++; show = want;
    if (own >= 3 && k < .01 || t > 150) on = false; };
  const start = () => { if (G.params.has('nofirst') || A.done) return; A.done = true; on = true; k = 1; ran = t = own = breath = taught = held = shown = 0; last = null; };
  Object.assign(A, { begin() { A.done = false; start(); }, ready() { const pl = G.play; if (pl?.step) { const s = pl.step.bind(pl); pl.step = dt => { before(dt); s(dt); }; } start(); },
    frame(dt, real) {
      const S = G.S; if (!S) return; el.style.opacity = on && show ? 1 : 0; if (on && show) { face(); cap.style.transform = show === 2 ? 'scale(.82)' : 'scale(1.12)'; cap.style.background = show === 2 ? '#ff5a3cf0' : '#fffe'; }
      if (!on && k <= 0) return; const B = S.body, want = on ? 1 - ease(cl(ran / F.wide, 0, 1)) : 0; k += (want - k) * (1 - Math.exp(-3 * real)); if (k < .004) { k = 0; return; }
      // close behind the shoulder, low, so that hand, line and she are one picture
      const C = G.camera, y = B.face ?? Math.PI, fx = Math.sin(y), fz = Math.cos(y), H = S.her?.p, w = ease(cl(k, 0, 1)); a.set(B.p.x - fx * 2.1 + fz * .75, B.p.y + 1.18, B.p.z - fz * 2.1 - fx * .75); const g = S.land.height(a.x, a.z) + .35; if (a.y < g) a.y = g;
      b.set(B.p.x + fx * 9, B.p.y + 1.2, B.p.z + fz * 9); if (H) { const dx = H.x - B.p.x, dz = H.z - B.p.z, d = Math.hypot(dx, dz) || 1, f = (dx * fx + dz * fz) / d; if (f > -.2) b.lerp(P.set(H.x, H.y, H.z), .4); }
      P.copy(C.position).lerp(a, w); q.setFromRotationMatrix(m.lookAt(P, b, U)); C.position.copy(P); C.quaternion.slerp(q, w); C.updateMatrixWorld();
    } }); return A;
};
