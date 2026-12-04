// Shared mini-viewer used by the asset gallery and animation inspector: renderer + studio + orbit camera.
import * as THREE from 'three';
import { createRenderer, createLighting } from '../render/lighting.js';
import { M } from '../render/materials.js';

export function createViewer(canvas) {
  const renderer = createRenderer(canvas);
  renderer.setScissorTest(false);
  const scene = new THREE.Scene();
  const light = createLighting(renderer, scene);
  light.setTime(10.5);
  scene.fog.near = 60; scene.fog.far = 260;
  // Studio plinth: a glazed ceramic turntable
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(8, 7.6, 0.5, 64), M('ceramic', 'cream')); plinth.position.y = -0.25;
  plinth.receiveShadow = true; scene.add(plinth);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(200, 48), M('stone', 'sage'));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.5; ground.receiveShadow = true; scene.add(ground);
  const cam = new THREE.PerspectiveCamera(40, 1, 0.05, 1000);
  const orbit = { yaw: 0.5, pitch: 0.25, dist: 5, target: new THREE.Vector3(0, 1, 0) };
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (!drag) return; orbit.yaw -= (e.clientX - drag[0]) * 0.008; orbit.pitch = Math.max(-0.2, Math.min(1.4, orbit.pitch + (e.clientY - drag[1]) * 0.006)); drag = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', () => (drag = null));
  canvas.addEventListener('wheel', (e) => { orbit.dist = Math.max(0.6, Math.min(80, orbit.dist * (1 + Math.sign(e.deltaY) * 0.1))); e.preventDefault(); }, { passive: false });
  function render() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.floor(w * renderer.getPixelRatio())) renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
    const cp = Math.cos(orbit.pitch);
    cam.position.set(orbit.target.x + Math.sin(orbit.yaw) * cp * orbit.dist, orbit.target.y + Math.sin(orbit.pitch) * orbit.dist, orbit.target.z + Math.cos(orbit.yaw) * cp * orbit.dist);
    cam.lookAt(orbit.target);
    light.focus(orbit.target.x, 0, orbit.target.z);
    renderer.render(scene, cam);
  }
  return { renderer, scene, cam, orbit, light, render, plinth };
}
