// Renderer, post-processing, fog and the localized light pool.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { GRAPHICS_PRESETS } from '../config.js';
import { BIOMES, biomeAt } from '../terrain/worldgen.js';
import { damp } from '../core/util.js';

export class Renderer {
  constructor(canvas, quality = 'medium') {
    this.canvas = canvas;
    this.quality = quality;
    this.preset = { ...GRAPHICS_PRESETS[quality] };
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: this.preset.antialias, powerPreference: 'high-performance', stencil: false });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.localClippingEnabled = true;
    this.renderer.shadowMap.enabled = this.preset.shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.fogColor = new THREE.Color(0x120d0a);
    this.scene.background = this.fogColor.clone();
    this.scene.fog = new THREE.FogExp2(this.fogColor, 0.032);
    this.camera = new THREE.PerspectiveCamera(62, 1, 0.08, 160);
    this.hemi = new THREE.HemisphereLight(0x5a6c80, 0x2a1a10, 0.55);
    this.scene.add(this.hemi);
    this.ambient = new THREE.AmbientLight(0x30262a, 0.35);
    this.scene.add(this.ambient);
    // fixed-size pool: changing light counts recompiles shaders, so lights are reassigned instead
    this.lightPool = [];
    for (let i = 0; i < 12; i++) {
      const l = new THREE.PointLight(0xffffff, 0, 14, 1.6);
      this.scene.add(l); this.lightPool.push(l);
    }
    // the inhabited creature's own lumen organ: a warm key light that travels with the player
    this.keyLight = new THREE.PointLight(0xffd2a0, 5, 13, 1.5);
    this.keyLight.castShadow = this.preset.shadows;
    this.keyLight.shadow.mapSize.set(512, 512);
    this.keyLight.shadow.bias = -0.004; this.keyLight.shadow.radius = 4;
    this.keyLight.shadow.camera.near = 0.2; this.keyLight.shadow.camera.far = 14;
    this.scene.add(this.keyLight);
    this.anchors = []; // {pos, color, intensity, dist, flicker}
    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(this.renderPass);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.62, 0.5, 0.8);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.time = 0;
    this.stats = { calls: 0, tris: 0, lights: 0 };
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }
  setQuality(q) {
    this.quality = q; this.preset = { ...GRAPHICS_PRESETS[q] };
    this.renderer.shadowMap.enabled = this.preset.shadows;
    this.keyLight.castShadow = this.preset.shadows;
    this.scene.traverse((o) => { if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => { m.needsUpdate = true; }); } });
    this.resize();
  }
  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    const pr = Math.min(window.devicePixelRatio || 1, 2) * this.preset.pixelRatio;
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(pr);
    this.composer.setSize(w, h);
    this.bloom.resolution.set(w * pr * 0.5, h * pr * 0.5);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }
  addAnchor(pos, color, intensity = 6, dist = 12, flicker = 0.1) { const a = { pos: new THREE.Vector3(pos.x, pos.y, pos.z), color: new THREE.Color(color), intensity, dist, flicker, phase: Math.random() * 10 }; this.anchors.push(a); return a; }
  removeAnchor(a) { const i = this.anchors.indexOf(a); if (i >= 0) this.anchors.splice(i, 1); }
  // Assign the pool to the anchors nearest the camera focus.
  updateLights(focus, dt) {
    this.time += dt;
    const max = this.preset.maxLights;
    const sorted = this.anchors
      .map((a) => [a, a.pos.distanceToSquared(focus) / (a.intensity * a.intensity)])
      .sort((x, y) => x[1] - y[1]);
    let n = 0;
    for (let i = 0; i < this.lightPool.length; i++) {
      const l = this.lightPool[i];
      const a = i < max ? sorted[i]?.[0] : null;
      if (!a) { l.intensity = 0; l.visible = false; continue; }
      l.visible = true; n++;
      l.position.copy(a.pos); l.color.copy(a.color); l.distance = a.dist;
      const fl = 1 + Math.sin(this.time * 2.3 + a.phase) * a.flicker * 0.5 + Math.sin(this.time * 7.1 + a.phase * 3) * a.flicker * 0.25;
      l.intensity = a.intensity * fl * (a.mult ?? 1);
    }
    this.stats.lights = n + 1;
  }
  // Fog colour and density follow the biome the camera is in.
  updateAtmosphere(layout, camPos, dt, mode) {
    const b = biomeAt(layout, camPos.x, camPos.y, camPos.z);
    const target = new THREE.Color(BIOMES[b].fog);
    this.fogColor.lerp(target, 1 - Math.exp(-1.5 * dt));
    this.scene.fog.color.copy(this.fogColor);
    this.scene.background.copy(this.fogColor);
    const dens = mode === 'manage' ? 0.004 : (b === 1 ? 0.028 : b === 2 ? 0.036 : 0.03) * (55 / this.preset.viewDist);
    this.scene.fog.density = damp(this.scene.fog.density, dens, 2, dt);
  }
  render() {
    this.renderer.info.autoReset = false; this.renderer.info.reset();
    if (this.preset.bloom) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
    const info = this.renderer.info.render;
    this.stats.calls = info.calls; this.stats.tris = info.triangles;
  }
}
