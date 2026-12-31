// THE VERY BEGINNING (Gil; the story is PIP's, the words NOOR's). Two sit in the bell. In the end he sits under it alone.
//   1 the wave, his to steer (ride.open): SHE sits behind, he in front. It is HER bell, upside down it is the boat, and neither of them has it on
//   2 the street: she rings, the tower answers · the crab · they look up · the sea falls up. That is 1.0's prologue (chars/story.js); it runs on underneath to the frame, here is only laid over it what is new
//   3 he has no bell, he is light, the sea takes him; she still has him by the hand, because she is heavy. She looks at him, takes her bell off and puts it over him. ONE SEES THAT FROM HIS EYES: her face, and the rim comes down
//   4 dark. 'Keep it warm. I'll call you.' · and then 1.0's little bell on dry sand: two eyes, two boots, too big for him, no sea, nobody
// export default granny(G, done, { wave: true }). The Mesas must be loaded. Any button held, Esc or Menu ends it at once (input.skip); on the wave, which one steers, only Menu. done() is called once, black still closed over the next picture.
import * as THREE from 'three';
import { createGranny } from '../chars/granny.js';
import { createBubble } from '../town/bubble.js';
import { pose, STAND } from './acting.js';
import { GRANNY } from '../story/words.js';
const PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = k => { k = clamp(k); return k * k * (3 - 2 * k); }, seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k, bump = (t, a, b) => Math.sin(seg(t, a, b) * PI), back = k => { k = clamp(k); return 1 + 2.6 * (k - 1) ** 3 + 1.6 * (k - 1) ** 2; }, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lines2 = s => String(s).match(/[^.!?]+[.!?]+/g)?.map(x => x.trim()) || [s], WORDS = { lean: [GRANNY.lean], warm: lines2(GRANNY.warm) }, O = V(1400, 0, 0), FLOOR = .08, HE = [1.4, 9], SHE = [.02, 8.85];
// seconds of 1.0's prologue that belong to this file. Its clock runs slower from HOLD on, so that there is room for her
const HOLD = 8.75, DRY = 11.3;
// seconds of the new piece, counted from HOLD
const K = { look: 1.0, off: 1.75, eyes: 2.35, shut: 3.35, dark: 4.75, warm: 5.3, call: 6.7, end: 8.55 };
export default async function granny(G, done, { wave = true, words = null } = {}) {
  let W = { ...WORDS, ...words }; const T = () => G.chars.tolly, S = G.chars.story, she = createGranny(G), over = []; let ended = false;
  const say = (step, o = {}) => G.events.emit('granny', { step, ...o }), layer = f => { const e = G.addEntity({ frame: (dt, real) => f(Math.min(real || dt, .05)), dispose() { } }); over.push(e); return () => G.removeEntity(e); };
  try {
    if (wave && G.ride?.open) { await G.seam?.close(260); const r = G.ride.open(), stop = two(G, she, W, layer, say); G.seam?.cover(420); await r; await G.seam?.close(280); stop(); }
    /* the state stays as it is, as in 1.0: the menu knows from it what comes next (HANA) */ const pr = S.prologue(), stop = street(G, she, W, layer, say); G.seam?.cover(200); await pr; stop();
    if (G.ride?.opened) { const c = G.game.checkpoint; G.player.teleport(c.pos, c.yaw); G.cam?.snap?.(); }
  } catch (e) { console.error('granny', e); } finally { for (const e of over) G.removeEntity(e); she.dispose?.(); she.group.removeFromParent(); if (T()) T().story = null; if (!ended) { ended = true; say('end'); done?.(); } }
}
// ---- on the wave
function two(G, she, W, layer, say) {
  const T = G.chars.tolly, kid = T.parts.kid, body = T.parts.bell.parent, bubble = createBubble(G), who = { pos: V(), top: 1.2 }; let t = 0, told = 0; body.add(she.group); she.wear(0); she.pose('lean').snap();
  const stop = layer(dt => { t += dt; const B = T.boat; if (!B) return; T.rope.visible = T.clapper.visible = false;
    // he sits in front, she behind; both lean with the wave, she a little earlier, for she knows it
    kid.position.x += .40; kid.position.y += .16; kid.position.z += .30; const g = she.group; g.position.set(-.26, -.06 + Math.sin(t * 2.6) * .02, -.26);      /* a little beside one another, or from behind she hides him */ g.rotation.set(0, 0, -(B.roll || 0) * .25); g.scale.setScalar(.92); const up = B.up ? 1 : 0;
    she.look((B.lookX || 0) * 12, .2); she.pose(up ? 'wave' : 'lean'); she.frame(dt);
    if (t > .7 && !told) { told = 1; g.getWorldPosition(who.pos); bubble.open(who, W.lean, null); say('lean', { lines: W.lean }); } if (told) { g.getWorldPosition(who.pos); if (t > 3.4 && told < 2) { told = 2; bubble.close(); } } bubble.frame(dt); });
  return () => { stop(); bubble.close(); bubble.dispose?.(); T.rope.visible = T.clapper.visible = true; she.group.removeFromParent(); she.group.scale.setScalar(1); she.group.rotation.set(0, 0, 0); };
}
// ---- the street, the sea, the bell
function street(G, she, W, layer, say) {
  const S = G.chars.story, T = G.chars.tolly, P = G.player, C = G.camera, g = she.group, eye = V(), look = V(), h1 = V(), h2 = V(), once = {}, at = (k, f) => { if (!once[k]) { once[k] = 1; f(); } }; G.scene.add(g); she.wear(1); g.rotation.set(0, 0, 0); she.pose('stand').snap(); const glad = she.head?.children[0]?.material?.uniforms?.uHappy;
  // the inside of the bell, seen from his eyes: dark, and nothing shines through
  const inside = new THREE.Mesh(new THREE.SphereGeometry(.70, 24, 14, 0, PI * 2, 0, PI * .62).scale(1, 1.25, 1), new THREE.MeshBasicMaterial({ color: 0x0d0a14, side: THREE.BackSide, fog: false })), rim = new THREE.Mesh(new THREE.TorusGeometry(.665, .05, 8, 40).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: 0x6a4312, fog: false })); inside.visible = rim.visible = false; G.scene.add(inside, rim);
  const dark = document.createElement('div'); dark.style.cssText = 'position:fixed;inset:0;background:#07060c;opacity:0;pointer-events:none;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.35em;color:#ffe9bd;font:600 clamp(24px,4.4vw,46px)/1.25 Gabarito,"Trebuchet MS",sans-serif;text-align:center;padding:0 7vw'; const lines = W.warm.map(s => { const p = document.createElement('div'); p.textContent = s; p.style.cssText = 'opacity:0;transition:opacity .45s ease'; dark.append?.(p); return p; }); document.body.appendChild(dark);
  const cut = (pos, to, fov) => { eye.set(...pos).add(O); look.set(...to).add(O); C.position.copy(eye); C.up.set(0, 1, 0); C.lookAt(look); if (C.aspect < 1.25) fov = Math.min(84, 2 * Math.atan(Math.tan(fov * PI / 360) * Math.max(1, .98 / C.aspect)) * 180 / PI); if (Math.abs(C.fov - fov) > .01) { C.fov = fov; C.updateProjectionMatrix(); } }, mix = (A, B, k) => A.map((v, i) => lerp(v, B[i], k));
  let n = -1, last = 0;      // n = seconds of the new piece, -1 before it
  const stop = layer(dt => {
    const L = S.live; if (!L) return; let t = L.t; const tall = C.aspect < 1;
    if (t >= HOLD && t < DRY) { if (n < 0) { n = 0; last = HOLD; } n += dt; t = lerp(HOLD, DRY - .01, clamp(n / K.end) * .985); if (n >= K.end) t = DRY + .001; S._seek(t); }
    if (t >= DRY || t > 15) { if (g.visible) { T.show(true); g.visible = inside.visible = rim.visible = false; dark.style.transition = 'opacity .7s ease'; dark.style.opacity = '0'; T.story = null; } return; }
    // ---- where they are and what they do
    const Q = pose(); Q.bare = 1; Q.rope = .9; let hold = 0, float = 0, sway = 0, hands = null; const s = { look: 0, lookX: 0, happy: 0, hands: null, roll: 0, pitch: 0, y: 0 }; T.show(true);
    if (t < 4.6) { // she rings, high up it answers, and he cannot stand still for joy
      const hop = bump(t, .45, .85), joy = t > 1.45 && t < 3.1 ? Math.abs(Math.sin((t - 1.45) * 5.7)) : 0, down = ss(seg(t, 2.9, 3.3)); s.y = hop * .34; s.roll = Math.sin(seg(t, .8, 1.3) * PI * 4) * .08 * (1 - seg(t, .8, 1.3)); s.lookX = .10 * down; s.happy = t > 1.5 ? 1 : 0; Q.y = STAND + joy * .42; Q.sq = 1 + joy * .08; Q.happy = joy > 0 ? 1 : 0; Q.look = .07; Q.lookX = -.07 * down; Q.kick = joy > .1 ? Math.sin(t * 24) * .3 : 0; if (joy > .05) Q.mitts = [[-.66, 1.15, .12], [.66, 1.15, .12]]; P.yaw = PI + .1 * down;
      if (t > .85) at('ring', () => { say('ring'); h1.copy(g.position).y += 1.2; G.fx?.ringWave?.(h1.clone(), 5, 0xffe7a0, { life: .8 }); }); g.rotation.y = PI - .5 * down; if (hop > 0) s.hands = null;
    } else if (t < HOLD) { // up there something is wrong. He moves close to her
      const u = ss(seg(t, 5.7, 6.35)); P.yaw = .12 * u + (1 - u) * PI; g.rotation.y = PI * (1 - u) + .05; if (t >= 6.25) { P.yaw = .12; g.rotation.y = .10; } Q.look = .085; Q.wide = 1.38; Q.roll = t < 7 ? Math.sin(t * 46) * .016 : 0; Q.pitch = -.2; s.look = .10; s.pitch = -.16; const lift = ss(seg(t, 7.05, 8.6)); float = lift * .95; sway = lift; hold = ss(seg(t, 6.7, 7.05));
    } else { // THE NEW PIECE
      P.yaw = .12 - 1.35 * ss(seg(n, .2, .8)); g.rotation.y = .10 + 1.35 * ss(seg(n, K.look - .3, K.look + .2)); float = .95 + Math.sin(n * 2.6) * .06; sway = 1; hold = 1 - ss(seg(n, K.off - .1, K.off + .15)); Q.look = -.02; Q.wide = 1.4; s.look = lerp(.10, -.03, ss(seg(n, K.look - .3, K.look))); s.pitch = -.16 * (1 - ss(seg(n, K.look - .3, K.look))); /* the last thing he sees are her eyes, and they are open */ s.happy = 0;
      s.y = .10 * ss(seg(n, K.off + .3, K.eyes + .6)); if (n > K.off) at('off', () => say('off'));
      she.wear(n < K.eyes ? 1 : 0);
    }
    g.visible = true; g.position.set(O.x + SHE[0], FLOOR, O.z + SHE[1]); 
    // hand in hand: she stands like a rock, he hangs from her hand like a balloon
    Q.y = (Q.y ?? STAND) + float; if (sway) { Q.roll = -.42 * sway + Math.sin((n > 0 ? n + 1.7 : t - 7) * 2.1) * .09 * sway; Q.boots = Q.boots2 = 1; Q.kick = Math.sin((t + Math.max(0, n)) * 7) * .30 * sway; }
    if (hold > .02) { Q.mitts = [[-lerp(.5, .72, hold), lerp(.6, .40 - float * .02, hold), .16], [lerp(.5, .74, sway), lerp(.6, 1.05, sway), .1]]; }
    she.pose(t > .35 && t < 1.0 ? 'grab' : t < 7.1 ? 'stand' : t < HOLD || n < K.off - .25 ? 'hold' : n < K.off ? 'grab' : 'lift'); she.look(s.lookX / .07, s.look / .07); g.rotation.x = s.pitch; g.rotation.z = s.roll; g.position.y += s.y; she.frame(dt); if (glad) glad.value = s.happy; T.story = Q; T.catchUp?.(false); T.rope.visible = T.clapper.visible = false;      // it hangs on her bell
    // ---- the lens, only where it is new
    if (t < 4.2) { const u = ss(t / 4.6); cut(mix([1.15, 1.35, 13.9], [.95, 1.75, 15.6], u), mix([.45, 2.6, 0], [.3, 7.4, -40], u), 47); }      // THE PICTURE that comes back after the Hermit, with one place empty (cine/gift.js)
    else if (t >= 6.25 && t < 7.22) { const u = seg(t, 6.25, 7.22); cut([.85 + u * .06, .75, 13.1 - u * .2], [.70, 1.30 + u * .12, 9], tall ? 38 : 36); }
    else if (n >= 0 && n < K.eyes) { const u = ss(seg(n, 0, K.eyes)); cut(mix([2.3, 1.2, 14.0], [1.9, 1.5, 12.9], u), mix([.75, 1.6, 9], [.70, 1.85, 9], u), 44); }
    else if (n >= K.eyes) { // from his eyes: she has the bell over him; the rim comes down before her face
      const u = seg(n, K.shut, K.dark), d = u * u * (3 - 2 * u), hx = HE[0] - .22, hy = 1.62, hz = HE[1] + .02, b = Math.sin(n * 2.4) * .03; T.show(false); cut([hx, hy + b, hz], [hx - 2, hy + .10, hz], tall ? 58 : 50);
      /* her FACE has its place in the picture, body and arms follow it: she bends towards him, and in the end the sea already lifts her a little */ g.rotation.set(0, PI / 2, 0); g.updateMatrixWorld(true); she.head.getWorldPosition(h1); g.position.x += O.x + hx - lerp(1.62, 1.18, ss(seg(n, K.eyes, K.shut + .2))) - h1.x; g.position.y += hy + .02 + .12 * ss(seg(n, K.shut, K.dark)) - h1.y; g.position.z += O.z + hz - h1.z; g.updateMatrixWorld(true);
      const y = hy + b + lerp(.62, -.52, d) + (1 - ss(seg(n, K.eyes, K.eyes + .5))) * .5; inside.visible = rim.visible = true; inside.position.set(O.x + hx, y, O.z + hz); rim.position.set(O.x + hx, y - .30, O.z + hz); if (u > .55) at('shut', () => say('shut'));
    }
    dark.style.opacity = String(ss(seg(n, K.dark - .28, K.dark - .02))); if (n > K.warm) at('w0', () => { lines[0].style.opacity = '1'; say('warm', { lines: [W.warm[0]], i: 0 }); }); if (n > K.call) at('w1', () => { if (lines[1]) lines[1].style.opacity = '1'; say('warm', { lines: [W.warm[1]], i: 1 }); }); if (n > K.end - .45) for (const p of lines) p.style.opacity = '0';
  });
  return () => { stop(); G.scene.remove(inside, rim); for (const m of [inside, rim]) { m.geometry.dispose(); m.material.dispose(); } dark.remove?.(); g.removeFromParent(); };
}
