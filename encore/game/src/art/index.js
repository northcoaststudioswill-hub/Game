// STUB by Leader. Vera replaces this.
import * as THREE from 'three';
export default function create(G) {
  const r = G.renderer = new THREE.WebGLRenderer({ canvas: G.canvas, antialias: true }); r.shadowMap.enabled = true;
  const sun = new THREE.DirectionalLight(0xffe2a8, 3); sun.position.set(60, 50, 30); G.scene.add(sun, new THREE.HemisphereLight(0xfff4dc, 0x7a4a30, 1.4)); G.scene.background = new THREE.Color(0xf4e2b8);
  const C = { wood: 0x5a2f1c, wood_light: 0x9a5f35, marble: 0xe9e2d2, carpet: 0xc22a22, brass: 0xc9962f, plaster: 0xf2e8d2, china: 0xf6f4ee, cobalt: 0x1f3fae, glass: 0xcfe6ea, grass: 0x4f8f3a, terracotta: 0xc4643a, iron: 0x3c4a4a }, cache = {};
  return { material(n) { return cache[n] ??= new THREE.MeshStandardMaterial({ color: C[n] ?? 0xff00ff, roughness: .8 }); }, prop() { return new THREE.Group(); }, mood() { }, paint() { }, async compile() { }, resize(w, h) { r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.setSize(w, h, false); }, render() { r.render(G.scene, G.camera); } };
}
