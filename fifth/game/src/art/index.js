// STUB by Leader. Vera replaces this.
import * as THREE from 'three';
export default function create(G) {
  const r = G.renderer = new THREE.WebGLRenderer({ canvas: G.canvas, antialias: true }); r.toneMapping = THREE.ACESFilmicToneMapping; const sun = new THREE.DirectionalLight(0xffdfae, 4), hemi = new THREE.HemisphereLight(0x9cc4ee, 0x5b4a2a, 1.1); G.scene.add(sun, sun.target, hemi); G.scene.background = new THREE.Color(0xa9c6df); G.scene.fog = new THREE.Fog(0xa9c6df, 900, 3600); const cache = {}, C = { grass: 0xb9a24a, wood: 0x7a5232, cloth: 0xe9dcc0, metal: 0x9aa3a8 };
  return { material(n) { return cache[n] ??= new THREE.MeshStandardMaterial({ color: C[n] ?? 0xff00ff, roughness: .95 }); }, prop() { return new THREE.Group(); }, sun() { }, async compile() { }, resize(w, h) { r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.setSize(w, h, false); }, frame() { const a = .25 + G.game.sun * 2.6, p = G.flight.pos; sun.position.set(p.x + Math.cos(a) * 300, p.y + Math.sin(a) * 200 + 60, p.z - 200); sun.target.position.copy(p); }, render() { r.render(G.scene, G.camera); } };
}
