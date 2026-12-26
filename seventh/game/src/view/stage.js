// THE STAGE (Rae): puts together what others make and decides nothing. room.js = place and light, faces/cast.js = bear and four (Bo), answers.js = gold, things, puffs (Cleo). The rings under the feet are Ada's.
import * as THREE from 'three';
import { T } from '../sim/rule.js';
import { COLOUR } from '../hands/seats.js';
import { createCast } from '../faces/cast.js';
import createRoom from './room.js';
import createAnswers from './answers.js';
export default async function create(G) {
  const r = G.renderer = new THREE.WebGLRenderer({ canvas: G.canvas, antialias: true, powerPreference: 'high-performance' }), sc = G.scene; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const room = await createRoom(G), cast = createCast(THREE, sc, () => G.S), extra = await createAnswers(G);
  // a ring in the colour of the seat under everybody, thick and beating for whoever is held by a hand: in a crowd one looks for one's feet
  const rings = COLOUR.map(c => { const m = new THREE.Mesh(new THREE.RingGeometry(.5, .64, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); sc.add(m); return m; }), bump = COLOUR.map(() => 0); G.events.on('seat:take', e => { bump[e.i] = 1; });
  return {
    room, cast, extra, step() { cast.events(G.S.ev); },
    frame(dt, real) {
      const S = G.S, d = G.paused ? 0 : dt; room.frame(d, real); cast.frame(G.time.t, d, G.camera); extra?.frame?.(d, real);
      S.P.forEach((q, i) => { bump[i] = Math.max(0, bump[i] - real * 1.2); const h = !!G.seats.list[i].device, o = rings[i]; o.visible = !q.hat; o.position.set(q.x, .03, q.z); o.scale.setScalar((h ? 1.2 + Math.sin(S.t * 5) * .06 : .85) + bump[i] * 1.6); o.material.opacity = h ? 1 : .45; });
    },
    resize(w, h) { const px = { low: .7e6, medium: 1.5e6, high: 3.6e6 }[G.quality] || 1.5e6; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(px / (w * h)))) * (G.keep || 1)); r.setSize(w, h, false); },
    draw() { r.render(sc, G.camera); },
  };
}
