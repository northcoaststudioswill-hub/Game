// GROUT'S DIY: the people at the hidden spots, after the Underground games' crews who build their own
// spots (RESEARCH.md, "more people at the hidden spots"). Under the Bridge was poured by somebody; now you
// meet them. Grout, a raccoon who only works at night, runs a two-person crew out of a cement mixer east of
// the Rivet Road Flyover. Help them and the spot grows, one pour at a time, into the empty ground between
// the flyover and the Deep End fence. A chalk outline on the ground shows where each piece will go.
//   Pour 1, the Quarter (and a pole jam): bring back three bags of cement that fell off the truck: one on
//     the diner roof, one on the flyover's far stub, one at the bottom of the Deep End.
//   Pour 2, the Pyramid (and a flatbar): christen the quarter: bank a 2,500 combo in the DIY.
//   Pour 3, the Spine: the council sent a man with a clipboard. Land the Overpass Gap while he watches.
// Each pour is a short scene and pays bolts; the third names the spot. All of it is saved.
import * as THREE from 'three';
import { Builder } from './builder.js';
import { toon, outline } from './materials.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const DIY = { x0: 58.6, x1: 74.6, z0: 66, z1: 99, grout: [60.2, 91], mixer: [61.6, 95.6] };
export const AREA = { x0: 49.5, x1: 75, z0: 61, z1: 100 };
export const BAGS = [[62, 4.55, 56.5], [54, 5, 64.6], [88, -3.2, 76]];
const GOAL = 2500, PAY = 40;
const G = 'Grout';

// the three pours: each a Builder of its own, hidden (and its colliders and rails off) until it is poured
export function buildDIY(ctx) {
  const { scene, cw, M } = ctx;
  const pieces = [];
  const start = () => { const B = new Builder(scene, cw); B.railMat = M.pipe; return { B, c0: cw.colliders.length, r0: cw.rails.length }; };
  const end = ({ B, c0, r0 }, foot) => {
    const meshes = B.finish(true);
    const p = { root: B.root, meshes, cols: cw.colliders.slice(c0), rails: cw.rails.slice(r0), foot };
    pieces.push(p); return p;
  };
  const conc = M.concrete, dark = M.concreteDark;
  // 1: a long quarter against the Deep End fence, and a pole jam out of the ground
  {
    const s = start(), B = s.B;
    B.ramp(72.9, 82, 12, 1.6, 0, 1.8, Math.PI / 2, conc, { profile: 'quarter', uv: 3 });
    B.aabb(74.5, 75.0, 0, 1.8, 70, 94, dark, { uv: 2 });
    B.rail([V3(68.2, 0.2, 95.0), V3(70.4, 1.15, 97.4)], { posts: false, r: 0.06, name: 'Pole Jam', mat: M.pipe });
    B.add(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 6), M.pipe, 68.1, -0.1, 94.9);
    end(s, [71.2, 74.6, 70, 94]);
  }
  // 2: a pyramid (four banks round a flat top) and a flatbar
  {
    const s = start(), B = s.B, cx = 66, cz = 81, h = 0.8, t = 1.5, d = 1.2;
    B.aabb(cx - t, cx + t, 0, h, cz - t, cz + t, conc, { uv: 2 });
    B.ramp(cx, cz - t - d, t, d, 0, h, 0, conc, { uv: 2 });
    B.ramp(cx, cz + t + d, t, d, 0, h, Math.PI, conc, { uv: 2 });
    B.ramp(cx - t - d, cz, t, d, 0, h, Math.PI / 2, conc, { uv: 2 });
    B.ramp(cx + t + d, cz, t, d, 0, h, -Math.PI / 2, conc, { uv: 2 });
    B.rail([V3(61, 0.42, 88.5), V3(69, 0.42, 88.5)], { r: 0.05, name: 'DIY Flatbar', mat: M.pipe, postStep: 2 });
    end(s, [cx - t - 2 * d, cx + t + 2 * d, cz - t - 2 * d, cz + t + 2 * d]);
  }
  // 3: a spine: two quarters back to back, its shared lip a rail
  {
    const s = start(), B = s.B, h = 1.4;
    B.ramp(66, 71.5, 6, 1.5, 0, h, Math.PI, conc, { profile: 'quarter', coping: false, uv: 2, tags: { openBack: true } });
    B.ramp(66, 68.5, 6, 1.5, 0, h, 0, conc, { profile: 'quarter', coping: false, uv: 2, tags: { openBack: true } });
    B.rail([V3(60.3, h + 0.04, 70), V3(71.7, h + 0.04, 70)], { posts: false, r: 0.06, name: 'DIY Spine', mat: M.pipe });
    end(s, [60, 72, 67, 73]);
  }
  // the crew's things, always there: the mixer, sacks, a work light, a hand-painted board
  const B = new Builder(scene, cw); B.railMat = M.pipe;
  const [mx, mz] = DIY.mixer;
  const drum = toon(0xe8503a), steel = toon(0x3a4250), sack = toon(0xd8c8a0);
  B.add(new THREE.CylinderGeometry(0.75, 0.5, 1.4, 12).rotateZ(Math.PI / 2 - 0.5), drum, mx, 1.25, mz);
  B.add(new THREE.BoxGeometry(1.6, 0.25, 1.0), steel, mx, 0.45, mz);
  for (const sx of [-0.6, 0.6]) B.add(new THREE.CylinderGeometry(0.25, 0.25, 0.12, 10).rotateZ(Math.PI / 2), M.dark, mx + sx, 0.25, mz + 0.55);
  B.cyl(mx, 0, mz, 0.9, 1.9, null);
  for (const [x, z, y] of [[63.2, 96.4, 0], [63.6, 97.1, 0], [63.4, 96.8, 0.3]]) B.add(new THREE.BoxGeometry(0.7, 0.3, 0.45), sack, x, y + 0.15, z, 0.3);
  B.add(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 6), steel, 59.3, 1.2, 97.5);
  B.add(new THREE.BoxGeometry(0.5, 0.35, 0.2), toon(0xfff2c0), 59.3, 2.45, 97.4);
  const crew = B.finish(true);
  // where the pours go: dashed chalk on the ground until each is poured
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const c = cv.getContext('2d'); c.strokeStyle = 'rgba(245,240,225,0.8)'; c.lineWidth = 5; c.setLineDash([12, 9]); c.strokeRect(6, 6, 116, 116);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const chalkMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const p of pieces) {
    const [a, b, z0, z1] = p.foot;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(b - a, z1 - z0).rotateX(-Math.PI / 2), chalkMat);
    m.position.set((a + b) / 2, 0.03, (z0 + z1) / 2); scene.add(m); p.chalk = m;
  }
  cw.diy = { pieces };
  return pieces.flatMap((p) => p.meshes).concat(crew);
}

// Grout: a raccoon in overalls with a trowel and a head torch
function groutModel() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const ol = (m, w = 0.025) => { m.add(new THREE.Mesh(m.geometry, outline(w))); return m; };
  const M = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
  const S = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = ol(M(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z)); m.scale.set(sx, sy, sz); return m; };
  const fur = toon(0x7d7a80), pale = toon(0xe6e0d6), mask = toon(0x2a2630), denim = toon(0x3d5a8a), white = toon(0xfff3e0), dark = toon(0x1a1220), lamp = toon(0xfff2a0), trowel = toon(0xb8bcc4);
  body.add(S(0.46, fur, 0, 0.9, 0, 1, 1.15, 0.9));
  body.add(ol(M(new THREE.CylinderGeometry(0.42, 0.46, 0.6, 14, 1, true), denim, 0, 0.75, 0)));
  body.add(M(new THREE.BoxGeometry(0.34, 0.32, 0.05), denim, 0, 1.15, 0.38));
  const head = new THREE.Group(); head.position.set(0, 1.6, 0.04); body.add(head);
  head.add(S(0.32, fur, 0, 0, 0));
  head.add(M(new THREE.BoxGeometry(0.56, 0.13, 0.1), mask, 0, 0.04, 0.26));
  head.add(S(0.15, pale, 0, -0.1, 0.27, 1.1, 0.8, 1));
  head.add(M(new THREE.SphereGeometry(0.05, 8, 6), dark, 0, -0.06, 0.42));
  for (const sx of [-1, 1]) {
    head.add(M(new THREE.SphereGeometry(0.06, 8, 6), white, 0.12 * sx, 0.05, 0.3)); head.add(M(new THREE.SphereGeometry(0.03, 6, 4), dark, 0.12 * sx, 0.05, 0.35));
    head.add(S(0.1, fur, 0.22 * sx, 0.27, 0, 1, 1.2, 0.5));
  }
  head.add(M(new THREE.CylinderGeometry(0.33, 0.33, 0.05, 16), dark, 0, 0.17, 0)); head.add(M(new THREE.CylinderGeometry(0.07, 0.07, 0.07, 10).rotateX(Math.PI / 2), lamp, 0, 0.2, 0.32));
  for (const sx of [-1, 1]) { const arm = ol(M(new THREE.CapsuleGeometry(0.09, 0.38, 4, 8), fur, 0.5 * sx, 0.95, 0.05), 0.02); arm.rotation.z = 0.3 * sx; body.add(arm); body.add(M(new THREE.CapsuleGeometry(0.1, 0.25, 4, 8), denim, 0.18 * sx, 0.28, 0)); }
  const tr = M(new THREE.BoxGeometry(0.22, 0.02, 0.32), trowel, 0.62, 0.65, 0.22); tr.rotation.x = 0.4; body.add(tr);
  // the tail: rings
  for (let i = 0; i < 4; i++) body.add(S(0.13 - i * 0.015, i % 2 ? mask : fur, 0, 0.35 + i * 0.05, -0.45 - i * 0.16));
  return { g, body, head };
}
function bagModel() {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.32, 0.46), toon(0xd8c8a0)); m.position.y = 0.16; g.add(m);
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.1, 0.48), toon(0xe8503a)); band.position.y = 0.2; g.add(band);
  const glow = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.7, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd23f).multiplyScalar(1.5), transparent: true, opacity: 0.7, depthWrite: false }));
  glow.position.y = 0.03; g.add(glow);
  return g;
}

export class Diy {
  constructor(game) {
    this.g = game; this.s = { stage: 0, bags: [], pours: 0, banked: 0 };
    this.pieces = game.world?.diy?.pieces || [];
    const gm = groutModel(); this.grout = gm; gm.g.position.set(DIY.grout[0], 0, DIY.grout[1]); gm.g.rotation.y = -Math.PI / 2 - 0.3; game.scene.add(gm.g);
    this.bags = BAGS.map(([x, y, z]) => { const b = bagModel(); b.position.set(x, y, z); b.visible = false; game.scene.add(b); return b; });
    this.t = 0;
    this.apply();
  }
  get poured() { return this.s.pours; }
  get total() { return 3; }
  serialize() { return { ...this.s, bags: [...this.s.bags] }; }
  load(s) { this.s = { stage: 0, bags: [], pours: 0, banked: 0, ...(s || {}) }; this.s.bags = [...(s?.bags || [])]; this.apply(); }
  // show the pieces that have been poured, with their colliders and rails; the rest stay chalk
  apply() {
    this.pieces.forEach((p, i) => {
      const on = i < this.s.pours;
      p.root.visible = on; if (p.chalk) p.chalk.visible = !on;
      p.cols.forEach((c) => { c.enabled = on; }); p.rails.forEach((r) => { r.enabled = on; });
    });
  }
  inArea(p) { return p.x > AREA.x0 && p.x < AREA.x1 && p.z > AREA.z0 && p.z < AREA.z1 && p.y > -1 && p.y < 4; }

  talk() {
    const g = this.g, st = this.s.stage;
    if (st === 0) {
      g.dialog([
        [G, 'Shh. Keep it down. Pouring concrete on council land is a night job, and it\'s nearly night.'],
        [G, 'Grout. That\'s me. Under the Bridge? Ours. Every bit of it. Poured by hand, a bucket at a time.'],
        [G, 'See the chalk? That\'s where the next bits go. Problem is, the truck hit a pothole on Rivet Road and we lost three bags of cement.'],
        [G, 'One went up on the diner roof. One\'s on the far end of the flyover, past the gap. And one rolled all the way into the Deep End.'],
        [G, 'Bring them back and I\'ll pour you a quarter pipe. A good one.'],
      ], () => { this.s.stage = 1; g.hud.toast('Find three bags of cement: the diner roof, the flyover stub, the bottom of the Deep End', 'good'); g.save?.(); }, 'On it!');
      return;
    }
    if (st === 1) {
      if (this.s.bags.length >= BAGS.length) { this.pour(1); return; }
      g.dialog([[G, `${this.s.bags.length} of 3 bags. The diner roof, the far stub of the flyover, the bottom of the Deep End. Shouldn't take a ball long.`]]);
      return;
    }
    const nag = {
      2: `Christen it. Bank a ${GOAL.toLocaleString()} combo here at the DIY and I'll know it was worth the cement.`,
      3: 'The council\'s man is up there with his clipboard. Land the Overpass Gap in front of him. If it\'s a skate spot, it\'s not a road, and they can\'t pave it.',
      4: 'Grout\'s DIY. Est. tonight. Come back any time. Bring cement.',
    }[st];
    if (nag) g.dialog([[G, nag]]);
  }

  // a pour: the piece appears in a short scene with a puff of dust, and the next ask
  pour(n) {
    const g = this.g, P = g.player, p = this.pieces[n - 1];
    this.s.pours = n; this.s.stage = n + 1; this.apply();
    const [a, b, z0, z1] = p?.foot || [60, 72, 70, 90], c = V3((a + b) / 2, 0.6, (z0 + z1) / 2);
    for (let i = 0; i < 4; i++) g.fx?.burst?.(c.clone().add(V3((Math.random() - 0.5) * (b - a), 0.4, (Math.random() - 0.5) * (z1 - z0))), 0xd8d0c0, 14, 3);
    g.addBolts?.(PAY, c.clone()); g.audio?.bigCollect?.(); g.input?.rumble?.(0.3, 0.4, 200);
    const lines = {
      1: [[G, 'Cement, cement, cement. Lovely. Stand back.'], [G, 'There. A quarter you could set your watch by. Now christen it.']],
      2: [[G, 'Ha! That\'s a christening. Pyramid next, and a flatbar while the mixer\'s still turning.'], [G, 'One more thing. The council sent a man with a clipboard. He\'s up on the flyover. Show him what a gap is for.']],
      3: [[G, 'He wrote down "skate spot". On council paper. That\'s official, that is.'], [G, 'Last pour: a spine, right across the end. Grout\'s DIY. Est. tonight.']],
    }[n];
    const eye = V3(c.x - 9, 5.5, c.z + 6), look = c.clone();
    P.vel.set(0, 0, 0);
    g.cine.play({
      lines, skipLabel: 'Skip', lastLabel: n === 3 ? 'Sick.' : 'On it!',
      camera: (dt, i, t) => g.cine.glide([eye, look, eye.clone().add(V3(2, -1.2, -2)), look, 6], t, 6),
      onDone: () => {
        g.camRig.snap(P);
        if (n === 1) g.hud.toast(`Pour 1 of 3: Grout's Quarter (+${PAY} bolts). Next: bank a ${GOAL.toLocaleString()} combo at the DIY`, 'good');
        if (n === 2) g.hud.toast(`Pour 2 of 3: the Pyramid (+${PAY} bolts). Next: land the Overpass Gap`, 'good');
        if (n === 3) { g.celebrate?.(); g.hud.toast(`Pour 3 of 3: the Spine (+${PAY} bolts). Grout's DIY is finished.`, 'good'); }
        g.save?.();
      },
    });
  }
  onBank(score) {
    if (this.s.stage !== 2 || score < GOAL || !this.inArea(this.g.player.pos)) return;
    this.s.banked = Math.round(score); this.pour(2);
  }
  onGap(id) { if (this.s.stage === 3 && id === 'overpass') this.pour(3); }

  update(dt) {
    const g = this.g, P = g.player; this.t += dt;
    // Grout: a little sway, and he turns to watch Kip when he's close
    const gm = this.grout, d = Math.hypot(P.pos.x - DIY.grout[0], P.pos.z - DIY.grout[1]);
    gm.body.rotation.z = Math.sin(this.t * 1.6) * 0.04;
    if (d < 9) {
      const want = Math.atan2(P.pos.x - DIY.grout[0], P.pos.z - DIY.grout[1]);
      let diff = want - gm.g.rotation.y; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      gm.g.rotation.y += Math.max(-dt * 3, Math.min(dt * 3, diff));
    }
    // the bags
    const hunting = this.s.stage === 1;
    this.bags.forEach((b, i) => {
      b.visible = hunting && !this.s.bags.includes(i);
      if (!b.visible) return;
      b.children[2].scale.setScalar(1 + Math.sin(this.t * 4 + i) * 0.12);
      if (b.position.distanceTo(V3(P.pos.x, P.pos.y - 0.4, P.pos.z)) < 1.6 && !g.cine?.on) {
        this.s.bags.push(i); g.audio?.collect?.(6 + i); g.fx?.burst?.(b.position.clone().add(V3(0, 0.4, 0)), 0xd8c8a0, 12, 3);
        g.hud.toast(this.s.bags.length < BAGS.length ? `Cement bag ${this.s.bags.length}/3` : 'All three bags! Take them back to Grout, east of the flyover.', 'good');
        g.save?.();
      }
    });
    if (g.cine?.on || g.dlg || g.state !== 'play') return;
    if (d < 2.6 && Math.abs(P.pos.y) < 1.5) g.prompt(true, this.s.stage === 1 && this.s.bags.length >= BAGS.length ? 'Give Grout the cement' : 'Talk to Grout', () => this.talk());
  }
  // the objective tracker shows this when nothing in the story is more pressing
  objective() {
    const st = this.s.stage;
    if (st === 1) { const i = BAGS.findIndex((_, k) => !this.s.bags.includes(k)); return i < 0 ? { text: 'Take the cement back to Grout (east of the flyover)', at: V3(DIY.grout[0], 2.4, DIY.grout[1]) } : { text: `Find Grout's cement (${this.s.bags.length}/3)`, at: V3(...BAGS[i]).add(V3(0, 1.2, 0)) }; }
    return null;
  }
  render() {
    const el = document.querySelector('#diyList'); if (!el) return;
    const rows = [['Pour 1: Grout\'s Quarter', 'three bags of cement'], ['Pour 2: the Pyramid', `a ${GOAL.toLocaleString()} combo at the DIY`], ['Pour 3: the Spine', 'the Overpass Gap, for the council']];
    el.innerHTML = rows.map(([n, how], i) => `<li class="${i < this.s.pours ? 'done' : ''}"><i>${i < this.s.pours ? '✔' : ''}</i><span>${n} <small>(${how})</small></span><b>${PAY}</b></li>`).join('');
    const c = document.querySelector('#diyCount'); if (c) c.textContent = `${this.s.pours}/3`;
  }
}
