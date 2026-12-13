// Wayposts: ancient travel stones around the valley. Wake one by visiting it; travel between any you've woken.
import * as THREE from 'three';
import { M, glowM } from '../render/materials.js';
import { part, roundedBox, cyl, sphere, torus, lathe } from '../gen/geo.js';

export const WAYPOSTS = {
  brightwater: { name: 'Brightwater', x: 100, z: 44 },
  plaza: { name: 'Town plaza', x: 18, z: 2 },
  pier: { name: 'Harbour pier', x: 22, z: 100 },
  meadow: { name: 'Western meadow', x: -110, z: 36 },
  cliffs: { name: 'North cliffs', x: -40, z: -122 },
  ruins: { name: 'Northern ruins', x: -112, z: -160 },
  forest: { name: 'East forest', x: 136, z: -36 },
  coast: { name: 'South-west coast', x: -68, z: 113 },
};
export class Wayposts {
  constructor(game) {
    this.game = game; this.posts = {};
    const H = game.world.height;
    for (const [id, w] of Object.entries(WAYPOSTS)) {
      const g = new THREE.Group(), y = H(w.x, w.z);
      part(g, roundedBox(1.6, 0.4, 1.6, 0.15), M('stone', 'stone'), { p: [0, 0.2, 0] });
      part(g, lathe([[0.45, 0], [0.38, 1.6], [0.25, 2.3], [0.001, 2.45]], 6, 'waypost'), M('stone', 'midnight'), { p: [0, 0.4, 0] });
      part(g, torus(0.5, 0.06, 8, 24), M('brass'), { p: [0, 2.0, 0], r: [Math.PI / 2, 0, 0] });
      const orb = part(g, sphere(0.2, 14, 10), M('ceramic', 'stone'), { p: [0, 3.0, 0] });
      const lit = part(g, sphere(0.22, 14, 10), glowM('glow', 'waypost'), { p: [0, 3.0, 0] }); lit.visible = false;
      g.position.set(w.x, y - 0.05, w.z); game.scene.add(g);
      game.world.col.add({ type: 'circle', x: w.x, z: w.z, r: 0.75, y0: y - 1, y1: y + 2.6 });
      this.posts[id] = { g, orb, lit, y };
      game.interactions.add({ id: 'wp_' + id, pos: { x: w.x, y: y + 1, z: w.z }, r: 2.6, prio: 0.8,
        label: () => (this.on(id) ? `Waypost: travel from ${w.name}` : `Wake the ${w.name} waypost`), act: (p) => (this.on(id) ? this.menu(p, id) : this.wake(p, id)) });
    }
  }
  get W() { const st = this.game.state; return st.wayposts || (st.wayposts = {}); }
  on(id) { return !!this.W[id]; }
  load() { for (const id of Object.keys(this.posts)) this.show(id); }
  show(id) { const o = this.posts[id]; o.lit.visible = this.on(id); o.orb.visible = !this.on(id); }
  wake(p, id) {
    const g = this.game;
    this.W[id] = true; this.show(id);
    p.anim.play('interact', 0.6); g.audio.sfx('pulse', p.pos); g.tools.ring({ pos: new THREE.Vector3(WAYPOSTS[id].x, this.posts[id].y + 1, WAYPOSTS[id].z) }, '#9FF3E4', 6);
    const n = Object.keys(this.W).length;
    g.toast(null, `✦ ${WAYPOSTS[id].name} waypost awake (${n}/${Object.keys(WAYPOSTS).length}). Travel between woken wayposts.`, 'big');
    p.rec.journal.unshift({ day: g.state.day, text: `Woke the ${WAYPOSTS[id].name} waypost.` });
  }
  menu(p, from) {
    const g = this.game;
    const o = Object.entries(WAYPOSTS).filter(([id]) => id !== from).map(([id, w]) => ({ label: this.on(id) ? `✦ ${w.name}` : `<s>${w.name}</s> – not yet woken`, disabled: !this.on(id), fn: () => { g.dialogue.close(p); this.travel(p, id); } }));
    o.push({ label: 'Stay here', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: 'Waypost', sub: WAYPOSTS[from].name, text: 'The stone hums. Where to?', sel: 0, options: o };
  }
  travel(p, to) {
    const g = this.game, w = WAYPOSTS[to], o = this.posts[to];
    if (p.mode === 'vehicle' || p.carry) { g.toast(p, 'Leave vehicles and cargo behind to travel by waypost.'); return; }
    g.tools.ring(p, '#9FF3E4', 5); g.tools.flash(p); g.audio.sfx('whoosh', p.pos);
    if (g.together) g.together.travelling(p, w.x + 2.2, o.y + 0.3, w.z + 2.2);
    p.teleport(w.x + 2.2, o.y + 0.3, w.z + 2.2, 'world', Math.PI * 1.25);
    g.tools.ring(p, '#9FF3E4', 5);
    const comp = g.wildlife.companions && g.wildlife.companions[p.slot]; if (comp) comp.pos.set(w.x + 3.5, o.y, w.z + 2);
    g.toast(p, `✦ ${w.name}`);
  }
}
