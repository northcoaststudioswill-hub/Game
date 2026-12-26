// STUB by Leader. Vera replaces this.
import * as THREE from 'three';
export default function create(G) {
  const r = G.renderer = new THREE.WebGLRenderer({ canvas: G.canvas, antialias: true }); r.shadowMap.enabled = true; const sun = new THREE.DirectionalLight(0xfff2cc, 3); sun.position.set(40, 80, 30); G.scene.add(sun, new THREE.HemisphereLight(0xbfe4ff, 0x3355cc, 1.4)); G.scene.background = new THREE.Color(0x8fd3ee); const cache = {}, C = { wall: 0xfdf6e3, roof: 0xf08a5d, stone: 0xf3dfb0, wood: 0xc98a4b, cloth: 0xf6c945, green: 0x7cc6a0, water: 0x2b7fc4, metal: 0xe9e4d6, glass: 0xcdeef5 };
  return { material(n) { return cache[n] ??= new THREE.MeshStandardMaterial({ color: C[n] ?? 0xff00ff, roughness: .9 }); }, prop() { return new THREE.Group(); }, sun() { }, async compile() { }, resize(w, h) { r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.setSize(w, h, false); }, render() { r.render(G.scene, G.camera); } };
}
