// Wildlife generator: organic body plans that contrast with the articulated humanoids.
// createCreature({ plan, size, body, belly, accent, glow, seed }) → { root, update(dt, ctx), sockets }
// plans: shellback, strider, deer, floater, lantern, burrower, insect
import * as THREE from 'three';
import { M, glowM } from '../render/materials.js';
import { part, group, sphere, capsule, cyl, torus, cone, dome, lathe } from './geo.js';
import { rng, TAU, clamp, damp } from '../core/util.js';

function eyes(parent, r, y, z, x, color = '#1C2230') {
  for (const s of [-1, 1]) {
    const e = part(parent, sphere(r, 12, 10), M('ink', color), { p: [s * x, y, z], s: [1, 1.1, 0.6], cast: false });
    part(e, sphere(r * 0.3, 6, 5), M('unlit', '#FFFFFF'), { p: [r * 0.3, r * 0.4, r * 0.7], cast: false });
  }
}
/** Generic leg: hip pivot group + two segments + foot. Returns pivot (rotate .x to swing) and knee. */
function leg(parent, p, upper, lower, r, mat, footMat) {
  const hip = group(parent, { p });
  part(hip, capsule(r, upper, 4, 10), mat, { p: [0, -upper / 2, 0] });
  const knee = group(hip, { p: [0, -upper, 0] });
  part(knee, capsule(r * 0.8, lower, 4, 10), mat, { p: [0, -lower / 2, 0] });
  part(knee, sphere(r * 1.15, 12, 8), footMat, { p: [0, -lower - r * 0.4, r * 0.3], s: [1, 0.6, 1.3] });
  return { hip, knee };
}

const PLANS = {
  shellback(root, c, r) { // Mossback
    const body = group(root, { p: [0, 0.75, 0], name: 'body' });
    part(body, dome(1, 0, TAU, 0, Math.PI / 2, 28, 12), M('ceramic', c.body), { s: [1.05, 0.85, 1.35] });
    part(body, torus(1, 0.09, 8, 36), M('ceramic', c.accent), { r: [Math.PI / 2, 0, 0], s: [1.05, 1.35, 1] });
    part(body, sphere(1, 24, 12), M('porcelain', c.belly), { p: [0, -0.02, 0], s: [0.92, 0.32, 1.2] });
    // moss cap + flowers
    part(body, dome(1, 0, TAU, 0, Math.PI * 0.32, 24, 6), M('vegetation', 'fern'), { p: [0, 0.06, 0], s: [0.98, 0.84, 1.3] });
    for (let i = 0; i < 9; i++) {
      const a = r() * TAU, d = Math.sqrt(r()) * 0.75, x = Math.cos(a) * d, z = Math.sin(a) * d * 1.25;
      const y = Math.sqrt(Math.max(0, 1 - d * d)) * 0.86 + 0.05;
      part(body, sphere(0.09, 10, 8), M('ceramic', ['coral', 'butter', 'white', 'lilac'][i % 4]), { p: [x, y, z] });
      part(body, sphere(0.035, 6, 5), M('ceramic', 'mustard'), { p: [x, y + 0.07, z] });
    }
    const head = group(body, { p: [0, 0.18, 1.3], name: 'head' });
    part(head, sphere(0.42, 20, 14), M('porcelain', c.belly), { s: [1, 0.82, 1.1] });
    part(head, sphere(0.2, 12, 10), M('porcelain', c.accent), { p: [0, -0.08, 0.38], s: [1.3, 0.8, 0.8] });
    eyes(head, 0.065, 0.12, 0.33, 0.2);
    for (const s of [-1, 1]) part(head, cone(0.07, 0.2, 10), M('ceramic', c.accent), { p: [s * 0.22, 0.32, 0.05], r: [-0.3, 0, s * -0.3] });
    const legs = [];
    for (const [x, z] of [[0.7, 0.8], [-0.7, 0.8], [0.7, -0.8], [-0.7, -0.8]]) legs.push(leg(body, [x, -0.1, z], 0.28, 0.32, 0.17, M('porcelain', c.belly), M('ceramic', c.accent)));
    part(body, cone(0.15, 0.4, 10), M('ceramic', c.body), { p: [0, 0.05, -1.4], r: [-1.9, 0, 0] });
    return { body, head, legs, gait: 'quad', bodyY: 0.75, stepRate: 1.2, legAmp: 0.35 };
  },
  strider(root, c, r) { // Tidewalker
    const body = group(root, { p: [0, 2.0, 0], name: 'body' });
    part(body, sphere(1, 26, 16), M('enamel', c.body), { s: [1.0, 0.75, 1.55] });
    part(body, sphere(1, 22, 12), M('porcelain', c.belly), { p: [0, -0.22, 0], s: [0.85, 0.5, 1.35] });
    for (let i = 0; i < 4; i++) part(body, sphere(0.3, 14, 8), M('ceramic', c.accent), { p: [0, 0.72 - i * 0.02, -0.3 - i * 0.35 + 0.6], s: [0.25, 1, 0.9] });
    // saddle
    const saddle = group(body, { p: [0, 0.74, 0.25], name: 'saddle' });
    part(saddle, sphere(0.42, 16, 10), M('enamel', 'mustard'), { s: [1, 0.3, 1.25] });
    part(saddle, torus(0.42, 0.04, 6, 24), M('brass'), { r: [Math.PI / 2, 0, 0], s: [1, 1.25, 1] });
    const neck = group(body, { p: [0, 0.35, 1.25], r: [-0.7, 0, 0], name: 'neck' });
    part(neck, capsule(0.28, 1.1, 6, 14), M('enamel', c.body), { p: [0, 0.6, 0] });
    const head = group(neck, { p: [0, 1.3, 0], r: [0.9, 0, 0], name: 'head' });
    part(head, sphere(0.42, 20, 14), M('enamel', c.body), { s: [1, 0.85, 1.35] });
    part(head, sphere(0.28, 14, 10), M('porcelain', c.belly), { p: [0, -0.12, 0.38], s: [1.2, 0.7, 1] });
    eyes(head, 0.07, 0.12, 0.38, 0.25);
    for (const s of [-1, 1]) part(head, sphere(0.3, 12, 8), M('ceramic', c.accent), { p: [s * 0.38, 0.12, -0.1], s: [0.18, 0.9, 1.2], r: [0, s * 0.4, 0] });
    const legs = [];
    for (const [x, z] of [[0.75, 0.9], [-0.75, 0.9], [0.75, -0.9], [-0.75, -0.9]]) legs.push(leg(body, [x, -0.3, z], 0.95, 0.95, 0.16, M('enamel', c.body), M('porcelain', c.belly)));
    part(body, capsule(0.18, 0.8, 4, 10), M('enamel', c.body), { p: [0, 0.0, -1.7], r: [-1.2, 0, 0] });
    return { body, head, neck, legs, gait: 'quad', bodyY: 2.0, stepRate: 0.7, legAmp: 0.45, seat: saddle };
  },
  deer(root, c, r) { // Glasshorn
    const body = group(root, { p: [0, 1.0, 0], name: 'body' });
    part(body, capsule(0.32, 0.7, 8, 16), M('enamel', c.body), { r: [Math.PI / 2, 0, 0] });
    part(body, sphere(0.3, 14, 10), M('porcelain', c.belly), { p: [0, -0.1, 0.1], s: [0.9, 0.6, 1.8] });
    const neck = group(body, { p: [0, 0.2, 0.5], r: [-0.55, 0, 0], name: 'neck' });
    part(neck, capsule(0.13, 0.45, 4, 12), M('enamel', c.body), { p: [0, 0.28, 0] });
    const head = group(neck, { p: [0, 0.6, 0], r: [0.75, 0, 0], name: 'head' });
    part(head, sphere(0.2, 16, 12), M('enamel', c.body), { s: [0.9, 0.85, 1.4] });
    part(head, sphere(0.1, 10, 8), M('porcelain', c.belly), { p: [0, -0.06, 0.24], s: [1, 0.8, 1.1] });
    eyes(head, 0.04, 0.06, 0.15, 0.12);
    const horns = group(head, { p: [0, 0.14, -0.02], name: 'horns' });
    const hm = glowM(c.glow, 'horn');
    for (const s of [-1, 1]) {
      part(horns, cone(0.05, 0.5, 6), hm, { p: [s * 0.1, 0.22, -0.05], r: [-0.4, 0, s * -0.35] });
      part(horns, cone(0.035, 0.28, 6), hm, { p: [s * 0.2, 0.25, 0.04], r: [0.2, 0, s * -0.9] });
      part(head, sphere(0.06, 8, 6), M('enamel', c.accent), { p: [s * 0.15, 0.1, -0.08], s: [0.5, 1.4, 0.8] });
    }
    const legs = [];
    for (const [x, z] of [[0.18, 0.42], [-0.18, 0.42], [0.18, -0.42], [-0.18, -0.42]]) legs.push(leg(body, [x, -0.12, z], 0.45, 0.45, 0.065, M('enamel', c.body), M('darkMetal', '#4A3E48')));
    part(body, sphere(0.12, 10, 8), M('ceramic', c.accent), { p: [0, 0.12, -0.62] });
    return { body, head, neck, legs, horns, gait: 'quad', bodyY: 1.0, stepRate: 1.8, legAmp: 0.5 };
  },
  floater(root, c, r) { // Driftwing
    const body = group(root, { p: [0, 0, 0], name: 'body' });
    part(body, dome(0.55, 0, TAU, 0, Math.PI * 0.55, 24, 10), M('frosted', c.body), { s: [1, 0.9, 1] }).material.side = THREE.DoubleSide;
    part(body, sphere(0.22, 14, 10), glowM(c.glow, 'drift'), { p: [0, 0.1, 0] });
    part(body, torus(0.5, 0.05, 6, 30), M('ceramic', c.accent), { p: [0, 0.03, 0], r: [Math.PI / 2, 0, 0] });
    const ribbons = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU, chain = [];
      let parent = group(body, { p: [Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32] });
      for (let k = 0; k < 4; k++) {
        part(parent, capsule(0.045 - k * 0.007, 0.22, 3, 8), M('ceramic', k % 2 ? c.accent : c.belly), { p: [0, -0.15, 0] });
        const nx = group(parent, { p: [0, -0.3, 0] }); chain.push(parent); parent = nx;
      }
      ribbons.push(chain);
    }
    const fins = [];
    for (const s of [-1, 1]) { const f = group(body, { p: [s * 0.5, 0.15, 0] }); part(f, sphere(0.4, 14, 8), M('frosted', c.belly), { p: [s * 0.32, 0, 0], s: [1, 0.08, 0.6] }); fins.push(f); }
    eyes(body, 0.05, 0.2, 0.45, 0.16);
    return { body, ribbons, fins, gait: 'float', bodyY: 0 };
  },
  lantern(root, c, r) {
    const body = group(root, { name: 'body' });
    part(body, sphere(0.18, 16, 12), M('enamel', c.body), { s: [1, 0.95, 1.1] });
    part(body, sphere(0.14, 14, 10), glowM(c.glow, 'lantern'), { p: [0, -0.07, 0.04] });
    const ant = group(body, { p: [0, 0.16, 0.05] });
    part(ant, cyl(0.01, 0.01, 0.16, 6), M('darkMetal'), { p: [0, 0.08, 0], r: [0.3, 0, 0] });
    part(ant, sphere(0.04, 8, 6), glowM(c.glow, 'lantern'), { p: [0, 0.16, 0.05] });
    const fins = [];
    for (const s of [-1, 1]) { const f = group(body, { p: [s * 0.15, 0.06, -0.02] }); part(f, sphere(0.14, 10, 6), M('frosted', c.accent), { p: [s * 0.12, 0, 0], s: [1, 0.08, 0.55] }); fins.push(f); }
    eyes(body, 0.035, 0.05, 0.16, 0.07);
    return { body, fins, gait: 'flutter', bodyY: 0 };
  },
  burrower(root, c, r) { // Burrowling
    const body = group(root, { p: [0, 0.28, 0], name: 'body' });
    part(body, sphere(0.28, 18, 14), M('porcelain', c.body), { s: [1, 0.92, 1.15] });
    part(body, sphere(0.2, 14, 10), M('porcelain', c.belly), { p: [0, -0.07, 0.12], s: [1, 0.85, 0.9] });
    const head = group(body, { p: [0, 0.16, 0.22], name: 'head' });
    part(head, sphere(0.17, 14, 10), M('porcelain', c.body));
    part(head, sphere(0.04, 8, 6), M('ceramic', 'rose'), { p: [0, -0.02, 0.17] });
    eyes(head, 0.04, 0.05, 0.13, 0.08);
    const ears = [];
    for (const s of [-1, 1]) { const e = group(head, { p: [s * 0.1, 0.12, -0.02] }); part(e, capsule(0.055, 0.18, 4, 8), M('porcelain', c.accent), { p: [0, 0.12, 0], s: [1, 1, 0.45] }); ears.push(e); }
    const legs = [];
    for (const [x, z, front] of [[0.16, 0.14, 1], [-0.16, 0.14, 1], [0.16, -0.12, 0], [-0.16, -0.12, 0]]) {
      const l = leg(body, [x, -0.14, z], 0.08, 0.06, 0.05, M('porcelain', c.body), front ? M('brass') : M('porcelain', c.accent)); legs.push(l);
    }
    part(body, sphere(0.07, 8, 6), M('porcelain', c.accent), { p: [0, 0.02, -0.32] });
    return { body, head, legs, ears, gait: 'hop', bodyY: 0.28, stepRate: 3, legAmp: 0.6 };
  },
  insect(root, c, r) { // Rustmite
    const body = group(root, { p: [0, 0.35, 0], name: 'body' });
    for (let i = 0; i < 3; i++) part(body, sphere(0.2 - i * 0.03, 14, 10), M(i ? 'darkMetal' : 'enamel', i ? '#3B3236' : c.body), { p: [0, 0.03 * i, -i * 0.28], s: [1, 0.8, 1.1] });
    const head = group(body, { p: [0, 0.05, 0.24], name: 'head' });
    part(head, sphere(0.13, 12, 10), M('enamel', c.body));
    part(head, sphere(0.06, 10, 8), glowM(c.glow, 'mite'), { p: [0, 0.03, 0.11], s: [1.4, 0.7, 0.6] });
    const legs = [];
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
      const h = group(body, { p: [s * 0.14, -0.03, 0.05 - i * 0.24], r: [0, 0, s * 1.0] });
      part(h, capsule(0.025, 0.3, 3, 6), M('darkMetal', '#4A3E40'), { p: [0, -0.17, 0] });
      legs.push({ hip: h, knee: h });
    }
    return { body, head, legs, gait: 'insect', bodyY: 0.35, stepRate: 4, legAmp: 0.4 };
  },
};

export function createCreature(cfg) {
  const c = Object.assign({ plan: 'shellback', size: 1, body: 'moss', belly: 'ivory', accent: 'terracotta', glow: 'glow', seed: 1 }, cfg);
  const r = rng(c.seed);
  const root = new THREE.Group(); root.name = c.plan;
  const inner = group(root, { s: c.size });
  const P = PLANS[c.plan](inner, c, r);
  inner.traverse((o) => { if (o.isMesh) { o.castShadow = c.plan !== 'lantern'; o.receiveShadow = true; } });
  const st = { t: r() * 10, phase: 0, mood: 0 };
  function update(dt, ctx = {}) {
    st.t += dt; const t = st.t;
    const v = ctx.speed || 0, state = ctx.state || (v > 0.1 ? 'walk' : 'idle');
    if (P.gait === 'quad' || P.gait === 'hop' || P.gait === 'insect') {
      st.phase += dt * (v > 0.05 ? P.stepRate * (0.6 + v * 0.35) : 0);
      const amp = clamp(v * 0.5, 0, 1) * P.legAmp;
      P.legs.forEach((l, i) => {
        const off = P.gait === 'insect' ? (i % 2) * Math.PI + Math.floor(i / 2) * 0.6 : P.gait === 'hop' ? (i < 2 ? 0 : Math.PI * 0.4) : [0, Math.PI, Math.PI, 0][i];
        const s = Math.sin(st.phase * TAU * 0.5 + off);
        l.hip.rotation.x = s * amp; if (l.knee !== l.hip) l.knee.rotation.x = Math.max(0, -Math.cos(st.phase * TAU * 0.5 + off)) * amp * 0.9;
      });
      let bob = Math.abs(Math.sin(st.phase * TAU * 0.5)) * 0.03 * (P.gait === 'hop' ? 4 : 1) * clamp(v, 0, 1);
      if (state === 'idle' || state === 'sleep') bob = Math.sin(t * 1.5) * 0.008;
      P.body.position.y = P.bodyY + bob - (state === 'sleep' ? P.bodyY * 0.35 : 0) - (state === 'eat' ? 0.02 : 0);
      P.body.rotation.z = Math.sin(st.phase * TAU * 0.5) * 0.03 * clamp(v, 0, 1);
      P.body.rotation.x = state === 'dig' ? 0.35 + Math.sin(t * 18) * 0.06 : state === 'happy' ? -0.15 : 0;
      if (P.head) {
        const look = ctx.look || 0;
        P.head.rotation.y = damp(P.head.rotation.y, look + Math.sin(t * 0.7) * 0.15, 4, dt);
        if (P.neck) {
          P.neck.rotation.x = (state === 'eat' ? 1.35 : 0.3) + Math.sin(t * 0.9) * 0.04 + (ctx.alert ? -0.25 : 0);
          P.head.rotation.x = (state === 'eat' ? 0.25 + Math.sin(t * 6) * 0.08 : state === 'sleep' ? 0.3 : -0.25 + Math.sin(t * 1.1) * 0.05);
        } else P.head.rotation.x = state === 'eat' ? 0.5 + Math.sin(t * 6) * 0.08 : state === 'sleep' ? 0.3 : Math.sin(t * 1.1) * 0.05;
      }
      if (P.ears) for (const [i, e] of P.ears.entries()) e.rotation.z = (i ? -1 : 1) * (0.25 + Math.sin(t * 3 + i) * 0.1) + (state === 'happy' ? 0 : 0);
      if (state === 'happy') P.body.position.y += Math.abs(Math.sin(t * 9)) * 0.08;
      if (P.horns) P.horns.scale.setScalar(1 + (ctx.resonate ? Math.sin(t * 20) * 0.05 : 0));
    } else if (P.gait === 'float') {
      P.body.position.y = Math.sin(t * 1.2) * 0.12;
      const pulse = Math.sin(t * 2.4);
      P.body.scale.set(1 + pulse * 0.05, 1 - pulse * 0.06, 1 + pulse * 0.05);
      for (const [i, f] of P.fins.entries()) f.rotation.z = (i ? -1 : 1) * (Math.sin(t * 2.4) * 0.35);
      for (const [i, ch] of P.ribbons.entries()) ch.forEach((seg, k) => { seg.rotation.x = Math.sin(t * 2 - k * 0.8 + i) * 0.18 + clamp(v * 0.15, 0, 0.6); seg.rotation.z = Math.cos(t * 1.6 - k * 0.7 + i * 2) * 0.12; });
      P.body.rotation.x = clamp(v * 0.12, 0, 0.4);
    } else if (P.gait === 'flutter') {
      P.body.position.y = Math.sin(t * 3.1) * 0.06;
      for (const [i, f] of P.fins.entries()) f.rotation.z = (i ? -1 : 1) * Math.sin(t * 24) * 0.6;
      P.body.rotation.z = Math.sin(t * 1.3) * 0.15;
    }
  }
  return { root, update, parts: P, cfg: c };
}
