// STUB by Leader. Vera replaces this. Keep the API in ARCHITECTURE.md.
import * as THREE from 'three';
export default function create(G) {
  const r = G.renderer = new THREE.WebGLRenderer({ canvas: G.canvas, antialias: G.quality !== 'low' });
  r.shadowMap.enabled = true; const sun = new THREE.DirectionalLight(0xfff0d0, 3); sun.position.set(30, 60, 20); G.scene.add(sun, new THREE.HemisphereLight(0x9ff0e0, 0xc08040, 1.5)); G.scene.background = new THREE.Color(0x2f9c8f); G.scene.fog = new THREE.Fog(0x2f9c8f, 60, 300);
  const C = { sand: 0xe8b04a, rock: 0xb5673f, coral_a: 0xd9764a, coral_b: 0x1f8f8a, coral_c: 0xf0d9a8, wood: 0x8a5a3a, wood_dark: 0x4d3226, metal_rust: 0x8d4a2c, brass: 0xc9962f, stone: 0x9a8f86, stone_trim: 0xd8cdb8, kelp: 0x2d6b3c, rope: 0xc7a46b, shell: 0xf1ddc8, bone: 0xefe6d2 }, cache = {};
  return {
    material(n) { return cache[n] ??= new THREE.MeshStandardMaterial({ color: C[n] ?? 0xff00ff, roughness: .85, flatShading: true }); },
    prop() { return new THREE.Group(); }, mood() { }, dress() { }, pulse() { },
    resize(w, h) { r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.setSize(w, h, false); }, render() { r.render(G.scene, G.camera); },
  };
}
