// Pet generator: cats and dogs as glazed porcelain figurines – smooth enamel coats, big glossy eyes with
// catch-lights, blush cheeks, little brass ball joints at shoulders and hips, and a brass collar with a tag.
// createPet({ kind: 'cat'|'dog', coat, belly, accent, collar, pattern, ears, tail, size, seed })
//   → { root, update(dt, ctx), parts, cfg }   ctx: { speed, state: idle|walk|sit|lie|sleep|happy|dig|groom|beg|bark|eat, look }
import * as THREE from 'three';
import { M } from '../render/materials.js';
import { part, group, sphere, capsule, cyl, torus, cone, lathe } from './geo.js';
import { rng, TAU, clamp, damp } from '../core/util.js';

export const CAT_COATS = [['ink', 'white'], ['charcoal', 'bone'], ['honey', 'cream'], ['cream', 'white'], ['slate', 'bone'], ['white', 'white'], ['clay', 'cream'], ['bone', 'white']];
export const DOG_COATS = [['honey', 'cream'], ['cream', 'white'], ['clay', 'bone'], ['charcoal', 'cream'], ['rust', 'cream'], ['bone', 'white'], ['ink', 'honey'], ['sand', 'white']];
export const COLLARS = ['terracotta', 'teal', 'mustard', 'plum', 'coral', 'midnight', 'moss', 'rose'];

/** A random but pleasing look for a cat or dog. */
export function petLook(kind, seed) {
  const r = rng(seed), pk = (a) => a[Math.floor(r() * a.length)];
  const [coat, belly] = pk(kind === 'cat' ? CAT_COATS : DOG_COATS);
  return {
    kind, coat, belly, accent: pk(kind === 'cat' ? ['charcoal', 'clay', 'honey', 'ink', 'cream'] : ['charcoal', 'rust', 'cream', 'clay', 'ink']), collar: pk(COLLARS),
    pattern: pk(['solid', 'socks', 'patch', kind === 'cat' ? 'tabby' : 'mask', 'socks']), ears: kind === 'cat' ? pk(['pointy', 'pointy', 'tufted']) : pk(['floppy', 'perky', 'floppy', 'fold']),
    tail: kind === 'cat' ? pk(['long', 'long', 'plume']) : pk(['wag', 'curl', 'stub', 'wag']), size: kind === 'cat' ? 0.9 + r() * 0.2 : 0.9 + r() * 0.45, seed,
  };
}

const eye = (parent, r, x, y, z, color = '#1C2230') => {
  const lid = group(parent, { p: [x, y, z] });
  part(lid, sphere(r, 14, 12), M('porcelain', 'white'), { s: [1, 1.05, 0.55] });
  part(lid, sphere(r * 0.78, 14, 12), M('ink', color), { p: [0, -r * 0.04, r * 0.18], s: [1, 1.08, 0.55] });
  part(lid, sphere(r * 0.24, 8, 6), M('unlit', '#FFFFFF'), { p: [r * 0.28, r * 0.32, r * 0.5], cast: false });
  part(lid, sphere(r * 0.11, 6, 5), M('unlit', '#FFFFFF'), { p: [-r * 0.22, -r * 0.25, r * 0.52], cast: false });
  return lid;
};

export function createPet(cfg) {
  const c = Object.assign({ kind: 'dog', coat: 'honey', belly: 'cream', accent: 'charcoal', collar: 'terracotta', pattern: 'solid', ears: 'floppy', tail: 'wag', size: 1, seed: 1 }, cfg);
  const cat = c.kind === 'cat';
  const root = new THREE.Group(); root.name = c.kind;
  const inner = group(root, { s: c.size * (cat ? 0.85 : 1) });
  const coat = M('enamel', c.coat), belly = M('porcelain', c.belly), acc = M('enamel', c.accent), brass = M('brass');
  const legH = cat ? 0.2 : 0.24, bodyY = legH + (cat ? 0.12 : 0.15);
  const body = group(inner, { p: [0, bodyY, 0], name: 'body' });
  const bl = cat ? 0.34 : 0.36, br = cat ? 0.13 : 0.155;
  part(body, capsule(br, bl, 8, 18), coat, { r: [Math.PI / 2, 0, 0], s: [1, 1, cat ? 0.95 : 1.05] });
  part(body, capsule(br * 0.86, bl * 0.86, 6, 14), belly, { p: [0, -br * 0.28, 0.02], r: [Math.PI / 2, 0, 0], s: [0.86, 1, 0.8] });
  if (c.pattern === 'patch') part(body, sphere(br * 0.75, 14, 10), acc, { p: [br * 0.4, br * 0.55, -0.05], s: [1, 0.55, 1.3] });
  if (c.pattern === 'tabby') for (let i = 0; i < 4; i++) part(body, torus(br * 1.01, 0.012, 4, 18, Math.PI), acc, { p: [0, 0, -0.18 + i * 0.12], r: [0, Math.PI / 2, 0] });
  // chest ruff and collar
  part(body, sphere(br * 0.95, 14, 10), belly, { p: [0, 0.02, bl * 0.5 + br * 0.15], s: [0.95, 1.05, 0.8] });
  const neck = group(body, { p: [0, br * 0.55, bl * 0.5 + br * 0.3], name: 'neck' });
  part(neck, torus(br * 0.7, 0.028, 8, 20), M('enamel', c.collar), { r: [Math.PI / 2 - 0.5, 0, 0] });
  part(neck, cyl(0.035, 0.035, 0.012, 14), brass, { p: [0, -br * 0.62, br * 0.38], r: [Math.PI / 2 - 0.4, 0, 0] });
  // head
  const hr = cat ? 0.15 : 0.16;
  const head = group(neck, { p: [0, br * 0.85, br * 0.35], name: 'head' });
  part(head, sphere(hr, 20, 16), coat, { s: cat ? [1.08, 0.94, 0.98] : [1, 0.96, 1.02] });
  if (c.pattern === 'mask') part(head, sphere(hr * 1.01, 18, 14, 0), acc, { p: [0, hr * 0.08, -hr * 0.05], s: [1.0, 0.7, 0.95] });
  // muzzle: dogs get a proper snout, cats a soft pad
  if (cat) {
    for (const s of [-1, 1]) part(head, sphere(hr * 0.3, 12, 10), belly, { p: [s * hr * 0.2, -hr * 0.3, hr * 0.78], s: [1, 0.8, 0.8] });
    part(head, sphere(hr * 0.12, 10, 8), M('ceramic', 'rose'), { p: [0, -hr * 0.12, hr * 0.98], s: [1.3, 0.8, 0.8] });
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) part(head, cyl(0.004, 0.004, hr * 0.9, 4), M('ceramic', 'cream'), { p: [s * hr * 0.62, -hr * 0.28 + k * 0.03, hr * 0.7], r: [0, 0, Math.PI / 2 + s * (0.12 - k * 0.2)] });
  } else {
    part(head, capsule(hr * 0.42, hr * 0.5, 6, 14), belly, { p: [0, -hr * 0.3, hr * 0.85], r: [Math.PI / 2, 0, 0], s: [1.1, 1, 0.85] });
    part(head, sphere(hr * 0.2, 12, 10), M('ink'), { p: [0, -hr * 0.12, hr * 1.4], s: [1.3, 0.9, 0.9] });
    const tongue = part(head, sphere(hr * 0.16, 10, 8), M('ceramic', 'rose'), { p: [0, -hr * 0.62, hr * 1.12], s: [0.9, 0.4, 1.2] }); tongue.visible = false; head.userData.tongue = tongue;
  }
  // eyes + cheeks
  const eyes = [];
  for (const s of [-1, 1]) {
    eyes.push(eye(head, hr * (cat ? 0.3 : 0.27), s * hr * (cat ? 0.42 : 0.4), hr * 0.14, hr * 0.8, cat ? (c.coat === 'ink' || c.coat === 'charcoal' ? '#3E6A3A' : '#2E4A5E') : '#2A1E18'));
    part(head, sphere(hr * 0.15, 10, 8), M('ceramic', 'blush'), { p: [s * hr * 0.62, -hr * 0.22, hr * 0.66], s: [1, 0.6, 0.4], cast: false });
  }
  // ears
  const ears = [];
  for (const s of [-1, 1]) {
    if (cat) {
      const e = group(head, { p: [s * hr * 0.55, hr * 0.72, -hr * 0.05], r: [0, 0, s * -0.3] });
      part(e, cone(hr * 0.36, hr * 0.7, 4), coat, { p: [0, hr * 0.3, 0], r: [0, Math.PI / 4, 0], s: [1, 1, 0.55] });
      part(e, cone(hr * 0.22, hr * 0.45, 4), M('ceramic', 'blush'), { p: [0, hr * 0.26, hr * 0.07], r: [0, Math.PI / 4, 0], s: [1, 1, 0.3] });
      if (c.ears === 'tufted') part(e, cone(hr * 0.06, hr * 0.3, 5), acc, { p: [0, hr * 0.75, 0] });
      ears.push(e);
    } else {
      const floppy = c.ears === 'floppy' || c.ears === 'fold';
      const e = group(head, { p: [s * hr * 0.7, hr * (floppy ? 0.5 : 0.65), -hr * 0.1], r: floppy ? [0, 0, s * (c.ears === 'fold' ? 2.2 : 2.7)] : [0, 0, s * -0.25] });
      part(e, sphere(hr * 0.42, 12, 10), c.pattern === 'solid' ? coat : acc, { p: [0, hr * 0.38, 0], s: [0.7, 1.15, 0.3] });
      ears.push(e);
    }
  }
  // legs: brass ball joint at the shoulder/hip, tapered leg, porcelain paw
  const legs = [];
  const socks = c.pattern === 'socks';
  for (const [x, z, front] of [[1, 1, 1], [-1, 1, 1], [1, -1, 0], [-1, -1, 0]]) {
    const hip = group(body, { p: [x * br * 0.62, -br * 0.35, z * bl * 0.42] });
    part(hip, sphere(br * 0.36, 10, 8), brass, { s: [0.7, 0.7, 0.7] });
    const lr = cat ? 0.042 : 0.05;
    part(hip, lathe([[lr * 0.75, -legH], [lr * 0.85, -legH * 0.5], [lr * 1.15, -0.02], [lr * 0.9, 0.04]], 10, 'petleg' + lr + legH), coat);
    part(hip, sphere(lr * 1.3, 10, 8), socks ? belly : coat, { p: [0, -legH, lr * 0.35], s: [1, 0.7, 1.3] });
    legs.push({ hip, front });
  }
  // tail
  const tail = [];
  let tp = group(body, { p: [0, br * 0.4, -bl * 0.5 - br * 0.55], r: [cat ? -0.5 : -0.9, 0, 0] });
  const segs = c.tail === 'stub' ? 1 : cat ? 5 : c.tail === 'curl' ? 4 : 3;
  for (let i = 0; i < segs; i++) {
    const tr = (cat ? 0.03 : 0.04) * (c.tail === 'plume' ? 1.5 - i * 0.08 : 1 - i * 0.12), L = cat ? 0.075 : 0.07;
    part(tp, capsule(tr, L, 4, 8), i === segs - 1 && c.pattern !== 'solid' ? belly : coat, { p: [0, L / 2 + tr * 0.5, 0] });
    tail.push(tp);
    tp = group(tp, { p: [0, L + tr * 0.8, 0], r: [c.tail === 'curl' ? -0.6 : cat ? 0.15 : 0.1, 0, 0] });
  }
  inner.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  const st = { t: rng(c.seed)() * 10, phase: 0, blink: 2, sit: 0, lie: 0, wag: 0, dig: 0 };
  function update(dt, ctx = {}) {
    st.t += dt; const t = st.t, v = ctx.speed || 0, s = ctx.state || (v > 0.15 ? 'walk' : 'idle');
    const gait = clamp(v / 2.5, 0, 1);
    st.phase += dt * (v > 0.05 ? (cat ? 2.2 : 2.0) * (0.7 + v * 0.42) : 0);
    st.sit = damp(st.sit, s === 'sit' || s === 'beg' || s === 'groom' || s === 'bark' ? 1 : 0, 6, dt);
    st.lie = damp(st.lie, s === 'lie' || s === 'sleep' ? 1 : 0, 4, dt);
    st.dig = damp(st.dig, s === 'dig' || s === 'eat' ? 1 : 0, 6, dt);
    const happy = s === 'happy' || s === 'beg';
    st.wag = damp(st.wag, happy ? 1 : s === 'sleep' ? 0 : 0.35 + gait * 0.4, 4, dt);
    const bob = Math.abs(Math.sin(st.phase * Math.PI)) * 0.025 * gait + (happy ? Math.abs(Math.sin(t * 8)) * 0.04 : 0);
    // body: sitting tips the rear down, lying lowers everything, digging pitches the nose down
    body.position.y = bodyY + bob - st.lie * bodyY * 0.62 - st.sit * bodyY * 0.18 + Math.sin(t * (s === 'sleep' ? 1.4 : 2.4)) * 0.004;
    body.rotation.x = -st.sit * 0.55 + st.dig * 0.35 + (s === 'beg' ? -0.25 : 0);
    body.position.z = -st.sit * 0.06;
    body.rotation.z = Math.sin(st.phase * Math.PI) * 0.04 * gait;
    legs.forEach((l, i) => {
      const off = [0, Math.PI, Math.PI, 0][i];
      const sw = Math.sin(st.phase * Math.PI + off) * 0.75 * gait;
      let rx = sw;
      if (l.front) rx += st.sit * 0.55 - st.lie * 1.25 + (s === 'beg' ? -0.9 + Math.sin(t * 7 + i) * 0.2 : 0) + (s === 'dig' ? Math.sin(t * 16 + i * 3) * 0.7 : 0) + (s === 'groom' && i === 0 ? -1.2 + Math.sin(t * 5) * 0.2 : 0);
      else rx += st.sit * 1.35 + st.lie * 1.35;
      l.hip.rotation.x = rx;
    });
    // head: looks around, tracks ctx.look, tucks in to sleep, bobs to groom
    const lookY = clamp(ctx.look || 0, -1.1, 1.1);
    head.rotation.y = damp(head.rotation.y, lookY + Math.sin(t * 0.6) * 0.18 * (1 - st.lie), 5, dt);
    head.rotation.x = st.sit * 0.45 - st.dig * 0.5 + (s === 'sleep' ? 0.55 : 0) + (s === 'groom' ? 0.6 + Math.sin(t * 6) * 0.15 : 0) + (s === 'bark' ? -0.3 + Math.abs(Math.sin(t * 12)) * 0.2 : 0) + Math.sin(t * 1.3) * 0.04;
    head.rotation.z = happy ? Math.sin(t * 3) * 0.15 : (ctx.tilt || 0);
    neck.rotation.x = -st.lie * 0.3;
    if (head.userData.tongue) head.userData.tongue.visible = happy || gait > 0.8 || s === 'bark';
    // tail: dogs wag side to side, cats sway slowly and curl up the tip
    tail.forEach((seg, i) => {
      if (cat) { seg.rotation.z = Math.sin(t * 1.6 - i * 0.6) * (0.18 + st.wag * 0.25); if (i) seg.rotation.x = 0.15 + (s === 'walk' ? -0.05 : 0.1) + st.lie * 0.3; }
      else seg.rotation.z = Math.sin(t * (6 + st.wag * 10) - i * 0.4) * (0.15 + st.wag * 0.5);
    });
    if (cat && tail[0]) tail[0].rotation.x = -0.5 - gait * 0.6 + st.lie * 1.2 - (happy ? 0.6 : 0);
    // ears flick, eyes blink (and close to sleep)
    ears.forEach((e, i) => { if (cat || c.ears === 'perky') e.rotation.x = Math.max(0, Math.sin(t * 0.9 + i * 2) - 0.92) * 4 * 0.5 + (s === 'bark' ? -0.3 : 0); });
    st.blink -= dt; if (st.blink < -0.12) st.blink = 2 + Math.random() * 3;
    const closed = s === 'sleep' ? 0.08 : st.blink < 0 ? 0.15 : happy && cat ? 0.45 : 1;
    for (const e of eyes) e.scale.y = damp(e.scale.y, closed, 18, dt);
  }
  return { root, update, parts: { body, head, legs, tail }, cfg: c, height: (bodyY + hr * 2) * c.size };
}
