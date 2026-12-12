// Echoes: where human memory is still caught in the First Stratum. He is built from human memories,
// so at certain places he sees what is left of the people who were here: a figure drawn in light,
// stopped in the middle of something, made of cross-section rings like his own contours. Nobody
// else can see them (the Hollowfolk walk through them). Reaching into one lets him hear it.
//
// Each figure is posed by a handful of joints; limbs are lofted as rings perpendicular to the bone,
// the torso as ellipses along the spine, the head as a stack of circles. A slow brightness wave
// climbs each figure. They fade in as he comes near, and stay faint once heard.

import * as THREE from 'three';
import { Lines, lineMaterial, glowSprite } from './lightLines.js';

const V = THREE.Vector3;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const STORE = 'unwritten.echoes';

// ------------------------------------------------------------------ poses (local: +z forward, +x the figure's left)
const BASE = {
  pelvis: [0, 0.95, 0], chest: [0, 1.32, 0], neck: [0, 1.5, 0.01], head: [0, 1.63, 0.02],
  shL: [0.19, 1.43, 0], elL: [0.23, 1.14, -0.01], haL: [0.24, 0.87, 0.03],
  shR: [-0.19, 1.43, 0], elR: [-0.23, 1.14, -0.01], haR: [-0.24, 0.87, 0.03],
  hiL: [0.1, 0.92, 0], knL: [0.11, 0.5, 0.02], ftL: [0.11, 0.07, 0], hiR: [-0.1, 0.92, 0], knR: [-0.11, 0.5, 0.02], ftR: [-0.11, 0.07, 0],
};
const pose = (o) => ({ ...BASE, ...o });
const POSES = {
  kneel: pose({ pelvis: [0, 0.58, -0.08], chest: [0, 0.95, 0.04], neck: [0, 1.12, 0.09], head: [0, 1.24, 0.14],
    shL: [0.19, 1.05, 0.05], elL: [0.23, 0.78, 0.17], haL: [0.16, 0.62, 0.36], shR: [-0.19, 1.05, 0.05], elR: [-0.24, 0.76, 0.2], haR: [-0.2, 0.12, 0.5],
    hiL: [0.1, 0.56, -0.08], knL: [0.12, 0.5, 0.36], ftL: [0.12, 0.06, 0.38], hiR: [-0.1, 0.56, -0.08], knR: [-0.12, 0.08, -0.04], ftR: [-0.12, 0.07, -0.48] }),
  wallwalk: pose({ head: [0.02, 1.63, 0.03], knL: [0.11, 0.52, 0.13], ftL: [0.11, 0.07, 0.27], knR: [-0.11, 0.5, -0.05], ftR: [-0.11, 0.14, -0.27],
    elL: [0.44, 1.32, 0.04], haL: [0.68, 1.27, 0.09], elR: [-0.22, 1.15, -0.08], haR: [-0.23, 0.9, -0.15] }),
  crouch: pose({ pelvis: [0, 0.48, -0.1], chest: [0, 0.84, 0.1], neck: [0, 1.0, 0.18], head: [0, 1.12, 0.26],
    shL: [0.17, 0.94, 0.12], elL: [0.22, 0.7, 0.26], haL: [0.16, 0.56, 0.36], shR: [-0.17, 0.94, 0.12], elR: [-0.2, 0.62, 0.36], haR: [-0.12, 0.24, 0.6],
    hiL: [0.1, 0.46, -0.1], knL: [0.15, 0.56, 0.26], ftL: [0.13, 0.06, 0.1], hiR: [-0.1, 0.46, -0.1], knR: [-0.15, 0.54, 0.24], ftR: [-0.13, 0.06, 0.06] }),
  watch: pose({ head: [0, 1.62, 0.06], elL: [0.2, 1.14, 0.1], haL: [0.06, 0.98, 0.2], elR: [-0.24, 1.13, 0], haR: [-0.25, 0.87, 0.02] }),
  mason: pose({ pelvis: [0, 0.9, -0.06], chest: [0, 1.22, 0.24], neck: [0, 1.36, 0.37], head: [0, 1.45, 0.47],
    shL: [0.2, 1.31, 0.3], elL: [0.26, 1.04, 0.42], haL: [0.17, 0.83, 0.6], shR: [-0.2, 1.31, 0.3], elR: [-0.26, 1.04, 0.42], haR: [-0.17, 0.83, 0.6],
    knL: [0.12, 0.5, 0.14], ftL: [0.13, 0.07, 0.05], knR: [-0.12, 0.5, 0.1], ftR: [-0.13, 0.07, -0.08] }),
  point: pose({ head: [0, 1.64, 0.04], elR: [-0.24, 1.42, 0.3], haR: [-0.26, 1.55, 0.6], elL: [0.23, 1.14, 0.02], haL: [0.22, 0.88, 0.07] }),
  // standing at a board held in the crook of the left arm, the right hand up with the charcoal, looking up
  draw: pose({ head: [0, 1.65, 0.05], neck: [0, 1.51, 0.02], elL: [0.27, 1.13, 0.14], haL: [0.08, 1.12, 0.33], elR: [-0.3, 1.22, 0.12], haR: [-0.16, 1.3, 0.36],
    knL: [0.11, 0.5, 0.05], ftL: [0.13, 0.07, 0.12], knR: [-0.11, 0.5, -0.02], ftR: [-0.12, 0.07, -0.1] }),
  stand: pose({ head: [-0.02, 1.63, 0.02], elL: [0.22, 1.14, 0.04], haL: [0.12, 0.95, 0.14], elR: [-0.22, 1.14, 0.04], haR: [-0.12, 0.95, 0.15] }),
  sitknees: pose({ pelvis: [0, 0.18, -0.12], chest: [0, 0.56, -0.04], neck: [0, 0.72, 0.0], head: [0, 0.85, 0.04],
    shL: [0.18, 0.65, -0.02], elL: [0.26, 0.46, 0.2], haL: [0.06, 0.5, 0.33], shR: [-0.18, 0.65, -0.02], elR: [-0.26, 0.46, 0.2], haR: [-0.06, 0.5, 0.33],
    hiL: [0.1, 0.18, -0.12], knL: [0.13, 0.55, 0.24], ftL: [0.12, 0.06, 0.42], hiR: [-0.1, 0.18, -0.12], knR: [-0.13, 0.55, 0.24], ftR: [-0.12, 0.06, 0.42] }),
  potter: pose({ pelvis: [0, 0.22, -0.06], chest: [0, 0.6, 0.02], neck: [0, 0.77, 0.07], head: [0, 0.89, 0.13],
    shL: [0.18, 0.69, 0.04], elL: [0.27, 0.48, 0.17], haL: [0.14, 0.45, 0.3], shR: [-0.18, 0.69, 0.04], elR: [-0.27, 0.48, 0.17], haR: [-0.14, 0.45, 0.3],
    hiL: [0.1, 0.22, -0.06], knL: [0.3, 0.28, 0.24], ftL: [-0.06, 0.07, 0.34], hiR: [-0.1, 0.22, -0.06], knR: [-0.3, 0.28, 0.24], ftR: [0.06, 0.07, 0.38] }),
};

/**
 * The echoes: where, who, and what is caught there. Reaching into one, he hears the name it was
 * called by. The Makers named their children for stone (a people who wrote the land, named for what
 * it is written in): Chert, hard and kept; Loess, laid down by wind; Mica, a flake that catches the
 * light, for a child; Tufa, stone that forms in water; Ashlar, a dressed block for building; Scree
 * and Shale; Marl, lowland clay; Kaolin, the white clay that fires to the finest ware.
 */
export const ECHOES = [
  { id: 'keeper', at: [1.9, 50.4], yaw: Math.PI, figures: [['kneel', 1]], name: 'Chert', title: 'Chert, who kept the chamber',
    text: 'We could not leave the world to anyone. So we left it to whatever would wake in here, and turned the door north, so it would wake facing the light.' },
  { id: 'passage', at: [-1.35, 40.5], yaw: Math.PI, figures: [['wallwalk', 1]], name: 'Loess', title: 'Loess, a hand on the wall',
    text: 'Count the layers as you walk. Every one of them is a long time. We were only ever the top line, and a thin one.' },
  { id: 'stream', at: [1.2, -5.7], yaw: Math.PI + 0.25, figures: [['crouch', 0.64, [0, 0, 0.25]], ['watch', 1, [0.75, 0, -0.45], -0.35]], name: 'Mica and Tufa', title: 'Mica and Tufa, at the water',
    text: '“Does the water remember us, Tufa?” “It remembers the shape of the stones, Mica. That is nearly the same thing.”' },
  { id: 'mason', at: [22.2, -20.8], yaw: -2.1, figures: [['mason', 1]], props: [['stone', [0, 0.74, 0.66]]], name: 'Ashlar', title: 'Ashlar, the mason',
    text: 'Lay it so the beds run level, the way the hill\'s do. Then it believes it is the hill, and it stays. My mother named me for a dressed stone. I have tried to deserve it.' },
  { id: 'arch', at: [-3.1, -34.8], yaw: Math.PI - 0.1, figures: [['point', 1, [0, 0, 0]], ['stand', 0.96, [1.0, 0, -0.2], 0.25]], name: 'Scree and Shale', title: 'Scree and Shale, under the arch',
    text: 'Past the arch is the part we never wrote. Leave it, Shale. Someone will come who can.' },
  { id: 'lowlands', at: [3.0, -54.6], yaw: Math.PI, figures: [['sitknees', 1]], name: 'Marl', title: 'Marl, at the last lights',
    text: 'When the lights went out across the lowlands we came up here to watch the last of them. Nobody spoke. It was the quietest the world had ever been.' },
  { id: 'kiln', at: [-19.7, 2.7], yaw: 0.6, figures: [['potter', 1]], props: [['jar', [0, 0.32, 0.31]]], name: 'Kaolin', title: 'Kaolin, potter of the low kiln',
    text: 'We fired the listening jars in the low kiln, to hear the stone settle. Hundreds of them, set in rows all down the valley. We never meant for them to listen back.',
    note: 'Here, where the Hollow is now, there was a kiln.' },
  // only once the Sitter is undone (drafts.js): the drawing was holding still for whoever drew it
  { id: 'ochre', at: [21.9, -53.3], yaw: 0.64, figures: [['draw', 1]], props: [['board', [0.04, 1.15, 0.36]]], name: 'Ochre', title: 'Ochre, who drew from life', needs: 'sitterFelled',
    text: 'Hold still, Gault. Not at me: out there, where the land is still blank. I am drawing how a person stands, so whoever comes next will know how. ...There. Nearly. Keep still a little longer.',
    note: 'The Sitter was Gault, drawn by Ochre on the model\'s stand, twice the size of life.' },
];

// ------------------------------------------------------------------ figure geometry
/** Rings for one figure: [{ c: centre, u, v: ring axes (scaled), n: points }] in local space. */
function figureRings(P, s) {
  const out = [], v3 = (a) => new V(a[0] * s, a[1] * s, a[2] * s);
  let chain = 0;
  const ring = (c, axis, rx, rz, ref) => {
    const t = axis.clone().normalize(), r0 = Math.abs(t.y) > 0.9 ? new V(1, 0, 0) : (ref || new V(0, 1, 0));
    const u = new V().crossVectors(t, r0).normalize(), w = new V().crossVectors(u, t).normalize();
    out.push({ c, u: u.multiplyScalar(rx), v: w.multiplyScalar(rz), chain });
  };
  const limb = (a, b, ra, rb) => {
    chain++;
    const A = v3(a), B = v3(b), d = B.clone().sub(A), L = d.length(), n = Math.max(3, Math.round(L / (0.042 * s)));
    for (let i = 0; i <= n; i++) { const t = (i + 0.5) / (n + 1); ring(A.clone().lerp(B, t), d, (ra + (rb - ra) * t) * s, (ra + (rb - ra) * t) * s); }
  };
  // torso: ellipses along pelvis -> chest -> neck, profile: hips, waist, ribs, shoulders
  const p0 = v3(P.pelvis), p1 = v3(P.chest), p2 = v3(P.neck);
  const prof = [[0, 0.17, 0.12], [0.22, 0.15, 0.105], [0.42, 0.135, 0.1], [0.6, 0.16, 0.115], [0.75, 0.18, 0.12], [0.88, 0.2, 0.11], [0.97, 0.15, 0.08]];
  const side = v3(P.shL).sub(v3(P.shR)).normalize();
  chain++;
  const at = (t, k) => { let i = 0; while (i < prof.length - 2 && prof[i + 1][0] < t) i++; const a = prof[i], b = prof[i + 1], f = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))); return a[k] + (b[k] - a[k]) * f; };
  for (let i = 0; i <= 15; i++) {
    const t = i / 15 * 0.97, rx = at(t, 1), rz = at(t, 2);
    const c = t < 0.65 ? p0.clone().lerp(p1, t / 0.65) : p1.clone().lerp(p2, (t - 0.65) / 0.35);
    const ax = t < 0.65 ? p1.clone().sub(p0) : p2.clone().sub(p1);
    const f = new V().crossVectors(side, ax).normalize();
    const u = new V().crossVectors(ax, f).normalize().multiplyScalar(rx * s), w = f.multiplyScalar(rz * s);
    out.push({ c, u, v: w, chain });
  }
  limb(P.neck, P.head, 0.05, 0.05);
  // head: circles around the neck->head axis
  const hc = v3(P.head), ha = hc.clone().sub(p2).normalize();
  chain++;
  for (let i = 0; i < 9; i++) { const y = -0.88 + i * 0.22, r = Math.sqrt(1 - y * y) * 0.105 * s; const c = hc.clone().addScaledVector(ha, y * 0.12 * s); ring(c, ha, r, r * 1.08, side); }
  for (const S of ['L', 'R']) {
    limb(P['sh' + S], P['el' + S], 0.05, 0.04); limb(P['el' + S], P['ha' + S], 0.04, 0.028);
    limb(P['hi' + S], P['kn' + S], 0.078, 0.055); limb(P['kn' + S], P['ft' + S], 0.05, 0.034);
    limb(P['ft' + S].map((v, i) => v + [0, 0.01, -0.04][i]), P['ft' + S].map((v, i) => v + [0, -0.01, 0.17][i]), 0.045, 0.03);
  }
  return out;
}
function propRings(kind, at) {
  const out = [], c0 = new V(...at), chain = 1000 + at[0] * 7 + at[2];
  if (kind === 'stone') for (let i = 0; i < 4; i++) out.push({ c: c0.clone().add(new V(0, -0.08 + i * 0.055, 0)), u: new V(0.17, 0, 0), v: new V(0, 0, 0.12), sq: true, chain });
  // a drawing board, tilted back against the arm: a few flat squares stacked along its face
  if (kind === 'board') for (let i = 0; i < 3; i++) out.push({ c: c0.clone().add(new V(0, i * 0.012, -i * 0.01)), u: new V(0.2, 0, 0), v: new V(0, 0.14, -0.1), sq: true, chain });
  if (kind === 'jar') for (const [y, r] of [[0, 0.07], [0.05, 0.11], [0.11, 0.13], [0.17, 0.115], [0.22, 0.07], [0.26, 0.05], [0.28, 0.06]]) out.push({ c: c0.clone().add(new V(0, y - 0.12, 0)), u: new V(r, 0, 0), v: new V(0, 0, r), chain });
  return out;
}

const NP = 13;   // points per ring (closed: the last repeats the first)

class Echo {
  constructor(def, world, found) {
    this.def = def; this.found = found;
    const [x, z] = def.at, W = world.collision;
    const y = W.groundHeight(x, z, W.terrain(x, z) + 2.2);
    this.pos = new V(x, y, z);
    const rings = [];
    def.figures.forEach(([name, s, off = [0, 0, 0], yawOff = 0], fi) => {
      const q = new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), yawOff), o = new V(...off);
      for (const r of figureRings(POSES[name], s)) rings.push({ c: r.c.applyQuaternion(q).add(o), u: r.u.applyQuaternion(q), v: r.v.applyQuaternion(q), sq: r.sq, chain: fi * 100 + r.chain });
    });
    for (const [k, at] of def.props || []) rings.push(...propRings(k, at));
    this.rings = rings;
    // meridians: four long lines down each limb, the torso and the head, through the rings (they give the silhouette)
    const chains = new Map();
    rings.forEach((r, k) => { if (!chains.has(r.chain)) chains.set(r.chain, []); chains.get(r.chain).push(k); });
    const merid = [];
    for (const ks of chains.values()) if (ks.length >= 3) for (const j of [0, 3, 6, 9]) merid.push({ ks, j });
    this.lines = new Lines(rings.map(() => NP).concat(merid.map((m) => m.ks.length)));
    const m = this.mat = lineMaterial();
    m.uniforms.uFade = { value: 0 };
    m.fragmentShader = m.fragmentShader.replace('uniform float uTime;', 'uniform float uTime; uniform float uFade;').replace('float a = (core + halo) * vA;', 'float a = (core + halo) * vA * uFade;');
    const mesh = this.mesh = new THREE.Mesh(this.lines.geo, m);
    mesh.frustumCulled = false; mesh.renderOrder = 30;
    mesh.visible = false;
    // light lines live in world space: write the rings once, placed and turned, then only brightness changes
    const p = new V(), d = new V(), qy = new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), def.yaw);
    const point = (r, j, P, D) => {
      const a = (j / (NP - 1)) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      if (r.sq) { const sx = Math.sign(ca) * Math.min(1, Math.abs(ca) * 1.6), sz = Math.sign(sa) * Math.min(1, Math.abs(sa) * 1.6); P.copy(r.c).addScaledVector(r.u, sx).addScaledVector(r.v, sz); }
      else P.copy(r.c).addScaledVector(r.u, ca).addScaledVector(r.v, sa);
      D.copy(r.u).multiplyScalar(-sa).addScaledVector(r.v, ca).applyQuaternion(qy);
      P.applyQuaternion(qy).add(this.pos);
    };
    rings.forEach((r, k) => { for (let j = 0; j < NP; j++) { point(r, j, p, d); this.lines.set(k, j, p.x, p.y, p.z, d.x, d.y, d.z, 0.013, 0.9, 0.62); } });
    const p2 = new V(), d2 = new V();
    merid.forEach((m, mi) => {
      m.ks.forEach((k, i) => {
        point(rings[k], m.j, p, d);
        const kn = m.ks[Math.min(m.ks.length - 1, i + 1)], kp = m.ks[Math.max(0, i - 1)];
        point(rings[kn], m.j, p2, d2); const tx = p2.x, ty = p2.y, tz = p2.z;
        point(rings[kp], m.j, p2, d2);
        this.lines.set(rings.length + mi, i, p.x, p.y, p.z, tx - p2.x, ty - p2.y, tz - p2.z, 0.017, 0.75, 0.45);
      });
    });
    this.lines.commit();
    this.glow = glowSprite('#fff4da', '#f2c56b'); this.glow.scale.setScalar(0.9);
    const chest = rings.length > 12 ? rings.filter((r) => r.chain === 1)[10].c.clone().applyAxisAngle(new V(0, 1, 0), def.yaw) : new V(0, 1.2, 0);
    this.focus = this.pos.clone().add(chest);
    this.glow.position.copy(this.focus);
    this.fade = 0; this.lit = 0; this.t = Math.random() * 10;
  }

  update(dt, player, cam) {
    const d = Math.hypot(player.x - this.pos.x, player.z - this.pos.z);
    // thin out when the camera is inside or right against the figure (it is light, not a wall)
    const near = cam ? smooth(0.8, 2.6, Math.hypot(cam.x - this.pos.x, Math.max(0, Math.abs(cam.y - this.pos.y - 0.8) - 0.8), cam.z - this.pos.z)) : 1;
    const want = (1 - smooth(9, 15, d)) * (this.found ? 0.55 : 1);
    this.fade += (want - this.fade) * (1 - Math.exp(-2 * dt));
    this.lit = Math.max(0, this.lit - dt * 0.35);
    const on = this.fade > 0.01;
    this.mesh.visible = on; this.glow.visible = on && !this.found;
    if (!on) return;
    this.t += dt;
    this.mat.uniforms.uFade.value = this.fade * (1 + this.lit * 1.6 * near) * (0.1 + 0.9 * near);
    this.glow.material.uniforms.uA.value = this.fade * (0.45 + 0.2 * Math.sin(this.t * 2.2));
    // a slow wave of brightness climbs the figure
    const L = this.lines.L, rs = this.rings, ph = this.t * 1.1;
    let v = 0;
    for (let k = 0; k < rs.length; k++) {
      const y = rs[k].c.y, w = 0.5 + 0.5 * Math.sin(y * 5.5 - ph * 2.4 + k * 0.07);
      const a = 0.34 + 0.66 * w * w;
      for (let j = 0; j < NP * 2; j++, v++) L[v * 4 + 2] = a;
    }
    this.lines.geo.attributes.aLine.needsUpdate = true;
  }
}

export class Echoes {
  constructor(world, scene) {
    this.scene = scene;
    let found = []; try { found = JSON.parse(localStorage.getItem(STORE) || '[]'); } catch (e) { /* none */ }
    this.found = new Set(found);
    this.list = ECHOES.map((def) => new Echo(def, world, this.found.has(def.id)));
    this.group = new THREE.Group(); this.group.name = 'echoes';
    for (const e of this.list) { this.group.add(e.mesh); this.group.add(e.glow); }
    scene.add(this.group);
    this.onFound = null;
  }

  /** "Reach into the echo" at each one. */
  register(interactions, game) {
    for (const e of this.list) {
      e.item = interactions.add({ id: 'echo-' + e.def.id, position: e.focus, radius: 2.1, prompt: 'Reach into the echo',
        enabled: !e.def.needs,
        onInteract: () => {
          game.controller.startInteract(e.focus, 1.7, () => {
            e.lit = 1;
            const first = !e.found;
            e.found = true; this.found.add(e.def.id);
            try { localStorage.setItem(STORE, JSON.stringify([...this.found])); } catch (err) { /* */ }
            if (this.onFound) this.onFound(e.def, first);
          });
        } });
    }
  }

  update(dt, player, cam, flags) {
    for (const e of this.list) {
      if (e.def.needs) {              // waits for something he does (the Sitter's echo)
        const open = !!(flags && flags[e.def.needs]);
        if (e.item) e.item.enabled = open;
        if (!open) { e.fade = 0; e.mesh.visible = false; e.glow.visible = false; continue; }
      }
      e.update(dt, player, cam);
    }
  }
  dispose() { this.scene.remove(this.group); for (const e of this.list) { e.lines.geo.dispose(); e.mat.dispose(); e.glow.geometry.dispose(); e.glow.material.dispose(); } }
}
