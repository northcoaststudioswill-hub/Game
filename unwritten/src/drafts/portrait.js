// Portraits: what the Drafts leave on the ground after he has held a pose for them (Ochre's memory).
//
// They draw him the way they were drawn: a proportion scale ticked in heads beside him, a gesture line
// from crown to heel, the head too large, ellipses for the chest and hips, and rings round every limb,
// because that is how a body is built as far as they know (and, as it happens, it is how he is built).
// The more of them drew, and the longer, the further the drawing gets: one that sat for a moment leaves
// a few construction lines; one that sat a long time leaves a figure, a little wrong, with its shadow
// hatched in. It lies on the ground where he stood, and stays for the rest of the session.

import * as THREE from 'three';

const W = 256, H = 384;

/** A drawing of him in Gault's pose, from `amount` (0-1: how far they got), and a seed for its mistakes. */
function draw(amount, seed) {
  const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2;
  const g = cv.getContext('2d'); g.scale(2, 2);
  let s = seed * 9301 + 49297; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const j = (k) => (rnd() - 0.5) * k;
  g.lineCap = 'round'; g.lineJoin = 'round';
  const ink = (a, w) => { g.strokeStyle = `rgba(40,34,30,${Math.min(1, a * 1.3)})`; g.lineWidth = w * 1.5; };
  const line = (pts, a = 0.8, w = 1.6, wob = 1.5) => {
    ink(a, w); g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x + j(wob), y + j(wob)) : g.moveTo(x + j(wob), y + j(wob))));
    g.stroke();
  };
  const ell = (x, y, rx, ry, rot = 0, a = 0.7, w = 1.4, part = 1) => {
    ink(a, w); g.beginPath(); g.ellipse(x + j(2), y + j(2), rx, ry, rot, -0.2, -0.2 + Math.PI * 2 * part); g.stroke();
  };
  // the figure, 9 heads high from y0 to y1 (the head drawn a little large, as they always do)
  const y0 = 34, y1 = 356, hd = (y1 - y0) / 9, cx = 128;
  // proportion scale ticked in heads, at the side
  line([[40, y0], [40, y1]], 0.5, 1.1, 0.6);
  for (let i = 0; i <= 9; i++) line([[34, y0 + i * hd], [46, y0 + i * hd]], 0.5, 1, 0.4);
  // the gesture line: crown, over the standing (left) leg, down to its heel
  line([[cx - 4, y0], [cx + 4, y0 + 2.5 * hd], [cx + 14, y0 + 4.5 * hd], [cx + 18, y1]], 0.55, 1.3, 2);
  if (amount < 0.15) return cv;
  // the pose: pelvis over the left leg (to our right: it faces us), right hand on the hip, head turned
  const P = {
    head: [cx - 2, y0 + hd * 0.62], neck: [cx + 1, y0 + hd * 1.3], shL: [cx + 34, y0 + hd * 1.75], shR: [cx - 30, y0 + hd * 1.6],
    pel: [cx + 10, y0 + hd * 4.0], hipL: [cx + 28, y0 + hd * 4.2], hipR: [cx - 12, y0 + hd * 4.0],
    knL: [cx + 24, y0 + hd * 6.3], ftL: [cx + 20, y1 - 4], knR: [cx - 20, y0 + hd * 6.2], ftR: [cx - 34, y1 - 14],
    elR: [cx - 58, y0 + hd * 3.0], haR: [cx - 18, y0 + hd * 3.9], elL: [cx + 46, y0 + hd * 3.0], haL: [cx + 44, y0 + hd * 4.3],
  };
  // head: too big, an egg with a cross on it, turned
  ell(P.head[0], P.head[1], hd * 0.5, hd * 0.62, 0.15, 0.8, 1.7);
  line([[P.head[0] - hd * 0.42, P.head[1] + 2], [P.head[0] + hd * 0.48, P.head[1] - 4]], 0.45, 1, 1);
  line([[P.head[0] + 10, P.head[1] - hd * 0.6], [P.head[0] + 14, P.head[1] + hd * 0.6]], 0.45, 1, 1);
  // shoulders and hips: the opposed tilts that make the pose
  line([P.shR, P.shL], 0.75, 1.6); line([P.hipR, P.hipL], 0.75, 1.6);
  line([P.neck, [cx + 6, y0 + hd * 2.8], P.pel], 0.6, 1.3);
  ell(cx + 4, y0 + hd * 2.4, 34, hd * 0.85, -0.08, 0.6, 1.3, amount > 0.4 ? 1 : 0.6);   // the chest
  ell(cx + 8, y0 + hd * 4.05, 30, hd * 0.5, 0.12, 0.6, 1.3, amount > 0.4 ? 1 : 0.5);    // the hips
  if (amount < 0.35) return cv;
  // limbs as bones, then rings round them (how they understand a body)
  const limb = (a, b, r0, r1, rings) => {
    line([a, b], 0.7, 1.5);
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
    line([[a[0] + nx * r0, a[1] + ny * r0], [b[0] + nx * r1, b[1] + ny * r1]], 0.55, 1.2, 1.5);
    line([[a[0] - nx * r0, a[1] - ny * r0], [b[0] - nx * r1, b[1] - ny * r1]], 0.55, 1.2, 1.5);
    const n = Math.round(rings * Math.min(1, (amount - 0.3) * 2));
    for (let i = 1; i < n; i++) { const t = i / n, r = r0 + (r1 - r0) * t; ell(a[0] + dx * t, a[1] + dy * t, r, r * 0.32, Math.atan2(ny, nx), 0.4, 1, 1); }
  };
  limb(P.hipL, P.knL, 13, 9, 6); limb(P.knL, P.ftL, 9, 6, 6);
  limb(P.hipR, P.knR, 12, 9, 5); limb(P.knR, P.ftR, 9, 6, 5);
  limb(P.shR, P.elR, 8, 7, 4); limb(P.elR, P.haR, 7, 5, 4);
  limb(P.shL, P.elL, 8, 7, 4); limb(P.elL, P.haL, 7, 5, 4);
  // a mistake, rubbed half out and drawn again: the hip hand, first drawn too low
  if (amount > 0.5) { ink(0.18, 2.5); g.beginPath(); g.moveTo(P.elR[0], P.elR[1]); g.lineTo(P.haR[0] - 6, P.haR[1] + 26); g.stroke(); }
  if (amount < 0.65) return cv;
  // the shadow it casts, hatched in (the Hatchers' part)
  ink(0.32, 1);
  for (let i = 0; i < 28; i++) {
    const x = cx - 30 + i * 4 + j(2), y = y1 + 4 + j(2);
    g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + 10, y + 10); g.stroke();
  }
  for (let i = 0; i < 16; i++) {           // and down the turned side of the body
    const y = y0 + hd * (1.9 + i * 0.32);
    g.beginPath(); g.moveTo(cx - 28 + j(3), y); g.lineTo(cx - 16 + j(3), y + 9); g.stroke();
  }
  // a note in the Makers' script by the head: level strokes, like beds of stone
  ink(0.5, 1.2);
  for (let r = 0; r < 3; r++) { const y = y0 + 6 + r * 9, x = 176; g.beginPath(); g.moveTo(x + j(2), y); g.lineTo(x + 34 + j(10), y + j(1)); g.stroke(); }
  return cv;
}

export class Portraits {
  constructor(world, scene) {
    this.world = world; this.scene = scene; this.list = []; this.count = 0;
    this.group = new THREE.Group(); this.group.name = 'portraits'; scene.add(this.group);
  }

  /** Lay one down where he stood, facing the way he faced. Keeps the newest three. */
  leave(pos, yaw, amount, seed = Math.random() * 1000) {
    const tex = new THREE.CanvasTexture(draw(amount, Math.floor(seed)));
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: false });
    const geo = new THREE.PlaneGeometry(1.25, 1.9);
    const m = new THREE.Mesh(geo, mat);
    // flat on the ground just in front of where he stood, its foot toward him
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    const x = pos.x + fx * 1.25, z = pos.z + fz * 1.25;
    const y = this.world.collision.groundHeight(x, z, pos.y + 1) + 0.02;
    m.position.set(x, y, z); m.rotation.set(-Math.PI / 2, yaw + Math.PI, 0, 'YXZ');   // its head away from him
    m.renderOrder = 2;
    this.group.add(m);
    const P = { mesh: m, t: 0, amount, pos: m.position };
    this.list.push(P); this.count++;
    while (this.list.length > 3) { const o = this.list.shift(); this.group.remove(o.mesh); o.mesh.geometry.dispose(); o.mesh.material.map.dispose(); o.mesh.material.dispose(); if (o.item) o.item.enabled = false; }
    return P;
  }

  update(dt) { for (const P of this.list) { P.t += dt; P.mesh.material.opacity = Math.min(1, P.t / 1.6) * 0.92; } }
  dispose() { for (const P of this.list) { P.mesh.geometry.dispose(); P.mesh.material.map.dispose(); P.mesh.material.dispose(); } this.scene.remove(this.group); }
}

/** What he sees in it, by how far they got. */
export function portraitText(amount, n) {
  if (amount < 0.35) return 'A line for the height of you, ticked off in heads, and the long curve of how you stood. They had barely begun.';
  if (amount < 0.65) return 'You, more or less: the tilt of the shoulders against the tilt of the hips, and rings drawn round every limb, the way they are drawn. The head is too big.';
  return n > 1
    ? 'Another of you. They are getting better at it: the hand on the hip is in the right place this time, and someone has hatched in your shadow.'
    : 'You, standing the way Gault stood, as near as they could get it. Rings round every limb, the head too big, one hand drawn twice. Someone has hatched in your shadow. They have never had anyone hold still for them before.';
}
