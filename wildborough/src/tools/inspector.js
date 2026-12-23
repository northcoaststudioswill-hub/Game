// Animation inspection scene (?mode=anim): every locomotion state, action and personality on any character,
// with speed / slope controls, camera presets and a live clipping monitor (limbs vs torso, knees, feet vs ground).
import * as THREE from 'three';
import { createViewer } from './viewer.js';
import { createCharacter, PERSONALITIES } from '../gen/character.js';
import { Animator, ACTIONS } from '../anim/animator.js';
import { PLAYABLE } from '../data/characters.js';
import { NPCS } from '../data/npcs.js';

const STATES = ['idle', 'walk', 'run', 'sprint', 'jump', 'drive', 'ride', 'passenger', 'bench', 'swim', 'climb', 'glide', 'ko'];
export function startInspector(canvas, ui) {
  const v = createViewer(canvas);
  const defs = [...PLAYABLE, ...NPCS.map((n) => ({ ...n.look, name: n.name }))];
  let ch, anim, def = defs[0], state = 'walk', speedMul = 1, slope = 0, pers = null, t = 0, vy = 0, grounded = true, airT = 0;
  const warn = { arm: 0, knee: 0, foot: 0, frames: 0 };
  const marker = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.02, 6, 40), new THREE.MeshBasicMaterial({ color: '#D46A4C' })); marker.rotation.x = Math.PI / 2; v.scene.add(marker);
  ui.innerHTML = `<div class="tool-panel"><h1>Animation Inspector</h1><p class="tool-sub">States, actions, personalities, clipping</p>
    <label>Character <select id="ch">${defs.map((d, i) => `<option value="${i}">${d.name}</option>`).join('')}</select></label>
    <label>Personality <select id="pe"><option value="">(character default)</option>${Object.keys(PERSONALITIES).map((p) => `<option>${p}</option>`).join('')}</select></label>
    <div id="st"></div><div id="ac"></div>
    <label>Speed × <span id="spv">1</span><input id="sp" type="range" min="0" max="2" step="0.05" value="1"></label>
    <label>Ground slope (feet IK) <input id="sl" type="range" min="-0.25" max="0.25" step="0.01" value="0"></label>
    <label>Time scale <input id="ts" type="range" min="0.05" max="1.5" step="0.05" value="1"></label>
    <div><button data-c="front">Front</button><button data-c="side">Side</button><button data-c="back">Back</button><button data-c="face">Face</button><button data-c="feet">Feet</button></div>
    <div class="tool-warn" id="warn"></div></div>`;
  const $ = (s) => ui.querySelector(s);
  $('#st').innerHTML = '<b style="font-size:12px">State</b><br>' + STATES.map((s) => `<button data-s="${s}">${s}</button>`).join('');
  $('#ac').innerHTML = '<b style="font-size:12px">Action</b><br>' + ACTIONS.map((a) => `<button data-a="${a}">${a}</button>`).join('') + '<button data-a="land">land</button><button data-a="stop">stop</button>';
  ui.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.s) { state = b.dataset.s; if (state === 'jump') { vy = 6.4; grounded = false; airT = 0; } refresh(); }
    if (b.dataset.a) { if (b.dataset.a === 'stop') anim.stopAction(anim.action); else if (b.dataset.a === 'land') anim.land(0.9); else anim.play(b.dataset.a, b.dataset.a === 'carry' ? Infinity : 2); }
    if (b.dataset.c) cam(b.dataset.c);
  });
  $('#ch').onchange = (e) => { def = defs[+e.target.value]; build(); };
  $('#pe').onchange = (e) => { pers = e.target.value || null; build(); };
  $('#sp').oninput = (e) => { speedMul = +e.target.value; $('#spv').textContent = speedMul; };
  $('#sl').oninput = (e) => { slope = +e.target.value; };
  let timeScale = 1; $('#ts').oninput = (e) => { timeScale = +e.target.value; };
  function refresh() { for (const b of ui.querySelectorAll('[data-s]')) b.classList.toggle('on', b.dataset.s === state); }
  function cam(k) {
    const o = v.orbit; o.target.set(0, 1, 0); o.dist = 3.6;
    if (k === 'front') { o.yaw = 0; o.pitch = 0.15; } if (k === 'side') { o.yaw = Math.PI / 2; o.pitch = 0.1; } if (k === 'back') { o.yaw = Math.PI; o.pitch = 0.2; }
    if (k === 'face') { o.yaw = 0.2; o.pitch = 0.05; o.dist = 1.2; o.target.set(0, 1.55 * ch.dims.scale || 1.5, 0); }
    if (k === 'feet') { o.yaw = Math.PI / 2; o.pitch = 0.05; o.dist = 1.6; o.target.set(0, 0.2, 0); }
  }
  function build() {
    if (ch) v.scene.remove(ch.root);
    ch = createCharacter({ ...def, animationPersonality: pers || def.animationPersonality });
    anim = new Animator(ch); v.scene.add(ch.root);
    for (const k in warn) warn[k] = 0;
  }
  build(); refresh(); cam('front');
  const wp = (o) => o.getWorldPosition(new THREE.Vector3());
  let last = performance.now();
  let frozen = false; const film = [];
  function loop(now) {
    if (frozen) return;
    const dt = Math.min(0.05, (now - last) / 1000) * timeScale; last = now; t += dt;
    const sp = { idle: 0, walk: 1.6, run: 4.7, sprint: 7.2 }[state];
    const ctx = { speed: (sp ?? 0) * speedMul, grounded: true, vy: 0, turn: 0, state: 'loco' };
    if (state === 'jump') { vy -= 22 * dt; airT += dt; ch.root.position.y = Math.max(0, ch.root.position.y + vy * dt); grounded = ch.root.position.y <= 0 && vy < 0; ctx.grounded = grounded; ctx.vy = vy; if (grounded && airT > 0.2) { anim.land(0.8); vy = 6.4; airT = 0; ch.root.position.y = 0.001; } }
    else ch.root.position.y = 0;
    if (['drive', 'ride', 'passenger', 'bench', 'swim', 'climb', 'glide', 'ko'].includes(state)) { ctx.state = state; ctx.speed = 2 * speedMul; ctx.seatY = 0.5; ctx.steer = Math.sin(t) * 0.6; }
    if (slope) { ctx.groundL = slope; ctx.groundR = -slope; }
    anim.update(dt, ctx);
    // clipping monitor
    warn.frames++;
    const chest = wp(ch.J.chest), r = ch.dims.chestR || 0.17;
    for (const j of ['elL', 'elR', 'wrL', 'wrR']) { const q = wp(ch.J[j]); const d = Math.hypot(q.x - chest.x, q.z - chest.z); if (d < r * 0.75 && q.y < chest.y + 0.3 && q.y > chest.y - 0.35) warn.arm++; }
    if (wp(ch.J.knL).distanceTo(wp(ch.J.knR)) < 0.09) warn.knee++;
    const fl = wp(ch.J.anL).y, fr = wp(ch.J.anR).y; if (ctx.state === 'loco' && grounded && Math.min(fl, fr) < ch.root.position.y - 0.03) warn.foot++;
    marker.position.set(0, 0.01, 0);
    $('#warn').textContent = `Clipping monitor (${warn.frames} frames)\narm↔torso: ${warn.arm}\nknee↔knee: ${warn.knee}\nfoot below ground: ${warn.foot}\naction: ${anim.action || '–'}`;
    v.render(); requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  // Film strip: one whole stride laid out side by side, left to right, so a gait can be judged frame by frame. Takes over from the live view.
  // o: { who, speed, n, yaw (0 = side on), gap, mood, turn, carry }
  function strip(o) {
    frozen = true; if (ch) v.scene.remove(ch.root); for (const r of film.splice(0)) v.scene.remove(r); marker.visible = false; const n = o.n || 8, gap = o.gap || 0.95, def = typeof o.who === 'object' ? o.who : defs[o.who || 0]; let last = null;
    for (let i = 0; i < n; i++) {
      const c = createCharacter(def), an = new Animator(c), ctx = { speed: o.speed, grounded: true, state: 'loco', turn: o.turn || 0, mood: o.mood, carry: o.carry, lookAt: [0, 0] }; if (o.carry) an.play('carry', Infinity); an.blinkT = 9;
      for (let k = 0; k < 90; k++) an.update(1 / 60, ctx); if (o.speed > 0.05) { let g = 0; const want = (i / n + (o.phase || 0)) % 1; while (g++ < 4000) { const was = an.phase; an.update(1 / 240, ctx); if ((was <= want && an.phase > want) || (was > an.phase && want === 0)) break; } }
      const yaw = o.yaw === undefined ? Math.PI / 2 : o.yaw; c.root.rotation.y = yaw; c.root.position.set((i - (n - 1) / 2) * gap, 0, 0); v.scene.add(c.root); film.push(c.root); last = c;
    }
    v.orbit.target.set(0, 0.88, 0); v.orbit.yaw = 0; v.orbit.pitch = o.pitch ?? 0.03; v.cam.fov = 6; v.orbit.dist = o.dist || n * gap * 2.95; v.render(); return last && last.dims;
  }
  window.WB_INSPECTOR = { strip, get anim() { return anim; }, get ch() { return ch; }, warn, setState: (s) => { state = s; refresh(); } };
}
