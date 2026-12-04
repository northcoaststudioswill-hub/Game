/**
 * Hand-held props. Each prop is authored in the hand-socket frame:
 * the socket sits at the palm centre; +Y runs from fingertips to wrist,
 * -X (left hand) faces out of the palm. Props are scaled to the hand.
 */
import * as THREE from 'three';

const mat = (c, r = 0.6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const M = {
  leather: mat('#6b3a2a', 0.55), paper: mat('#efe6d0', 0.9), brass: mat('#c9a45c', 0.35, 0.9),
  wood: mat('#8a5a34', 0.7), steel: mat('#a7adb3', 0.35, 0.9), cloth: mat('#7a6a4a', 0.95), twine: mat('#b89a6a', 0.9),
};

export function makeProp(name, side) {
  const g = new THREE.Group();
  g.name = 'prop:' + name;
  const sx = side === 'L' ? 1 : -1;
  if (name === 'book') {
    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.15), M.leather);
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.19, 0.142), M.paper);
    cover.position.set(-sx * 0.035, -0.03, 0.02); pages.position.copy(cover.position); pages.position.x -= sx * 0.001;
    g.add(cover, pages);
    g.rotation.set(0, 0, sx * 0.3);
    g.userData.radius = 0.12;
  } else if (name === 'crate') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.3), M.wood);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.03, 0.31), M.brass);
    box.add(band);
    box.position.set(-sx * 0.2, 0.0, 0.08);
    g.add(box);
    g.userData.radius = 0.25;
  } else if (name === 'wrench') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.009, 0.2, 8), M.steel);
    const jaw = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.008, 6, 12, Math.PI * 1.4), M.steel);
    shaft.rotation.x = Math.PI / 2; shaft.position.set(0, 0, 0.04);
    jaw.position.set(0, 0, 0.15);
    g.add(shaft, jaw);
    g.userData.radius = 0.12;
  } else if (name === 'parcel') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.18), M.cloth);
    const tw = new THREE.Mesh(new THREE.BoxGeometry(0.102, 0.142, 0.012), M.twine);
    box.add(tw);
    box.position.set(-sx * 0.06, -0.02, 0.03);
    g.add(box);
    g.userData.radius = 0.12;
  }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Keeps a character's held props in sync with its animator. */
export class PropRig {
  constructor(char) { this.char = char; this.held = { L: null, R: null }; }
  sync(want) {
    for (const sd of ['L', 'R']) {
      const name = want[sd] || null;
      const cur = this.held[sd];
      if ((cur?.userData.kind || null) === name) continue;
      if (cur) cur.parent?.remove(cur);
      this.held[sd] = null;
      if (name) {
        const p = makeProp(name, sd);
        p.userData.kind = name;
        const sock = this.char.sockets['hand_' + sd];
        const holder = new THREE.Group();
        holder.position.copy(sock.pos);
        holder.add(p);
        holder.userData.kind = name;
        this.char.rig.bones['hand_' + sd].add(holder);
        this.held[sd] = holder;
      }
    }
  }
  clear() { this.sync({ L: null, R: null }); }
}
