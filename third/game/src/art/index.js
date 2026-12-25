// STUB by Leader. Vera replaces this.
import * as THREE from 'three';
export default function create(G) {
  const r = G.renderer = new THREE.WebGLRenderer({ canvas: G.canvas, antialias: true }); r.shadowMap.enabled = true; const sun = new THREE.DirectionalLight(0xff7a4a, 3); sun.position.set(-60, 14, -80); G.scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x998888, 1.2)); G.scene.background = new THREE.Color(0xd9cfc6);
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf2efe9 })); G.scene.add(plane); const cache = {}, C = { salt: 0xf2efe9, red: 0xc01f1a, black: 0x141214, wood: 0x2a2422, iron: 0x3a3535, rock: 0xbdb5ad };
  return { material(n) { return cache[n] ??= new THREE.MeshStandardMaterial({ color: C[n] ?? 0xff00ff, roughness: .9 }); }, prop() { return new THREE.Group(); }, sun() { }, async compile() { }, resize(w, h) { r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.setSize(w, h, false); }, render() { r.render(G.scene, G.camera); } };
}
