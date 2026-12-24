/**
 * What hangs in the Stillness: birds stopped in the air, dust that doesn't fall, and people in the middle of something.
 * Each kind is written once and drawn in one call, and only while there is something still near enough to show it. The
 * shaders themselves leave out whatever the edge hasn't reached (the same map as everything else).
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { randomCitizen } from '../../character/dna.js';
import { Character } from '../../character/character.js';
import { Animator } from '../../animation/animator.js';
import { CLIPS } from '../../animation/clips.js';
import { simplify } from '../crowdlod.js';
import { makeRng } from '../../core/rng.js';
import { airMaterial, OUT } from '../ambience.js';
import { HAZE } from '../look.js';
import { STILL_VERT, UNIFORMS } from './glsl.js';
import { FIGURES } from './places.js';

const HIDE = 'if (!stopped((modelMatrix * vec4(ORIGIN, 1.0)).xz)) transformed = vec3(0.0, -60.0, 0.0);';
/** A material whose things only exist where nothing moves. origin: GLSL for where the thing stands. */
function stillMaterial(o, origin, attr = '') {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, ...o });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, UNIFORMS); sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${attr}${STILL_VERT}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n  ${HIDE.replace('ORIGIN', origin)}`); };
  m.customProgramCacheKey = () => 'still:' + origin; return m;
}

export class Show {
  constructor(still) {
    this.still = still; const G = (this.G = still.G); this.group = new THREE.Group(); this.group.name = 'stillness'; G.world.group.add(this.group);
    this._birds(); this._dust(); this.crowds = []; this.halted = -1;
  }

  /** Pigeons, mid-flap, at the height they had got to. */
  _birds() {
    const r = makeRng(901), pos = [], at = [], N = 130, V = new THREE.Vector3(), q = new THREE.Euler(), M = new THREE.Matrix4();
    for (let i = 0; i < N; i++) {
      const st = i % 4, inStreet = i < 46, d = inStreet ? r.range(20, 45) : 24 + r.next() ** 0.7 * 78, a = r.next() * 6.283, l = r.range(-2.6, 2.6), A = [0, 1, 2, 3][st] * Math.PI / 2;
      let x = inStreet ? Math.cos(A) * d - Math.sin(A) * l : Math.cos(a) * d, z = inStreet ? Math.sin(A) * d + Math.cos(A) * l : Math.sin(a) * d; if (i % 9 && i > 46 && i < 100) { const p = at.slice(-3); x = p[0] + r.range(-3, 3); z = p[2] + r.range(-3, 3); } // small flocks
      const y = inStreet ? r.range(1.6, 7) : r.range(12, 26), up = r.range(-0.5, 1.15), s = r.range(0.9, 1.15) * (inStreet ? 1 : 1.5);
      q.set(r.range(-0.4, 0.25), r.next() * 6.283, r.range(-0.4, 0.4)); M.makeRotationFromEuler(q);
      const wing = (k) => { const w = 0.3 * s, c = Math.cos(up) * w, h = Math.sin(up) * w; return [[0, 0.02, 0.09], [k * c, h, 0.01], [0, 0.02, -0.08], [k * c, h, 0.01], [k * c * 1.75, h * 1.5, -0.09], [0, 0.02, -0.08]]; };
      const tri = [...wing(1), ...wing(-1), [0, 0.03, 0.2 * s], [0.045, 0, 0], [-0.045, 0, 0], [0.045, 0, 0], [0, 0.02, -0.2 * s], [-0.045, 0, 0], [0, 0.03, 0.2 * s], [0, -0.05, 0.02], [0.045, 0, 0], [0, 0.03, 0.2 * s], [-0.045, 0, 0], [0, -0.05, 0.02], [0, 0.02, -0.2 * s], [0.045, 0, 0], [0, -0.05, 0.02], [0, 0.02, -0.2 * s], [0, -0.05, 0.02], [-0.045, 0, 0]];
      for (const p of tri) { V.set(...p).applyMatrix4(M); pos.push(x + V.x, y + V.y, z + V.z); at.push(x, y, z); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aAt', new THREE.Float32BufferAttribute(at, 3)); g.computeVertexNormals();
    const m = (this.birds = new THREE.Mesh(g, stillMaterial({ color: '#2b2c33', side: THREE.DoubleSide }, 'aAt', 'attribute vec3 aAt;'))); m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; this.group.add(m);
  }

  /** Motes, wherever she is; the same ones every time she comes back, because they haven't gone anywhere. */
  _dust() {
    const N = 420, r = makeRng(77), g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('seed', new THREE.InstancedBufferAttribute(Float32Array.from({ length: N * 4 }, () => r.next()), 4)); g.instanceCount = N;
    const m = (this.dust = new THREE.Mesh(g, airMaterial({ uniforms: {}, vertexShader: `attribute vec4 seed; uniform float uPx; varying vec2 vQ; varying float vA; varying vec3 vR; ${STILL_VERT}
      void main() { vec3 S = vec3(22.0, 6.0, 22.0), p = mod(seed.xyz * S - vec3(cameraPosition.x, 0.0, cameraPosition.z), S) + vec3(cameraPosition.x, 0.0, cameraPosition.z) - vec3(11.0, 0.0, 11.0); p.y = 0.15 + seed.y * 5.0;
        vQ = position.xy; vR = p - cameraPosition; float d = length(vR); vec4 mv = viewMatrix * vec4(p, 1.0); float s = max(0.007 + 0.012 * seed.w, d * 1.1 / uPx); mv.xy += position.xy * s;
        vA = stopped(p.xz) ? (1.0 - smoothstep(7.0, 11.0, d)) * smoothstep(0.4, 1.4, d) : 0.0; gl_Position = vA > 0.0 ? projectionMatrix * mv : vec4(2.0, 2.0, 2.0, 1.0); }`,
      fragmentShader: `uniform vec3 uSunCol, uAmbient; varying vec2 vQ; varying float vA; varying vec3 vR; ${HAZE}
      void main() { float r = dot(vQ, vQ); if (r > 1.0) discard; gl_FragColor = vec4(uSunCol * 0.3 + uAmbient * 1.25, vA * 0.5 * (1.0 - r)); ${OUT} }` }))); m.frustumCulled = false; m.renderOrder = 7; m.visible = false; this.group.add(m);
  }

  /** One person nobody knows, stopped in the middle of something, as plain vertices. */
  _figure(arch, clip, t, seed, x, z, yaw) {
    const dna = randomCitizen(90000 + seed * 131, arch), ch = new Character(dna, { lod: 1 }), an = new Animator(ch, { env: { ground: () => ({ y: 0, n: new THREE.Vector3(0, 1, 0) }), seatY: 0.46, surfaceY: 0, targets: {} } });
    if (CLIPS[clip].upper) { an.play('idle', { fade: 0 }); an.setOverlay(clip, 0); an.overlay.t = t; an.overlay.w = 1; } else an.play(clip, { fade: 0, from: t });
    an.update(0.001); ch.group.position.set(x, 0, z); ch.group.rotation.y = yaw; ch.group.updateMatrixWorld(true);
    const g = simplify([ch.meshes[0].geometry], 0.026, { look: true }), src = new THREE.SkinnedMesh(g, ch.meshes[0].material); src.bind(ch.rig.skeleton, ch.meshes[0].bindMatrix); src.updateMatrixWorld(true); ch.rig.skeleton.update();
    const n = g.attributes.position.count, P = new Float32Array(n * 3), v = new THREE.Vector3(), at = new Float32Array(n * 3); for (let i = 0; i < n; i++) { v.fromBufferAttribute(g.attributes.position, i); src.applyBoneTransform(i, v); v.toArray(P, i * 3); at.set([x, 0, z], i * 3); }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(P, 3)); o.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(g.attributes.color.array), 3)); o.setAttribute('aAt', new THREE.BufferAttribute(at, 3)); o.setIndex(g.index); o.computeVertexNormals(); ch.dispose(); return o;
  }
  /** The people in one street: built when the edge first comes near. */
  _crowd(street) {
    const W = this.G.world, geos = [], A = street * Math.PI / 2, c = Math.cos(A), s = Math.sin(A);
    for (const [st, along, lat, yaw, arch, clip, t, seed] of FIGURES) {
      if (st !== street) continue; const x = c * along - s * lat, z = s * along + c * lat;
      geos.push(this._figure(arch, clip, t, seed, x, z, yaw + Math.atan2(-c, -s))); if (W.inWalkable(x, z, 0)) W.obstacles.push({ x, z, r: 0.28, still: true });
    }
    if (!geos.length) return null;
    const m = new THREE.Mesh(mergeGeometries(geos), stillMaterial({ vertexColors: true, side: THREE.DoubleSide }, 'aAt', 'attribute vec3 aAt;')); m.geometry.computeBoundingSphere(); m.matrixAutoUpdate = false; m.receiveShadow = true; m.name = 'stopped people'; this.group.add(m); return m;
  }
  /** Whoever is standing at the edge (walkers.js): the same plaster, wherever they are. */
  walker() {
    const m = new THREE.Mesh(this._figure('outcast', 'guard', 0.5, 57, 0, 0, 0), new THREE.MeshStandardMaterial({ color: '#b3b4ba', roughness: 1, side: THREE.DoubleSide })); m.castShadow = true; m.receiveShadow = true; m.visible = false; m.name = 'walker'; this.group.add(m); return m;
  }

  /** That street's people, now: before something comes up it in a hurry. */
  street(i) { if (this.crowds[i] === undefined) this.crowds[i] = this._crowd(i); }

  update(dt, camera, ctx) {
    const S = this.still, e = S.e, c = camera.position, title = this.G.ui.menu.title;
    this.birds.visible = e < 100; this.dust.visible = !this.G.room && !title && S.near(this.G.player.pos) < 14;
    // one street's people at a time, a day or so before they are needed
    for (let i = 0; i < 4; i++) { if (i === 2) continue; if (this.crowds[i] === undefined && !this.G.high?.surge?.on && e < 58 && this.G.frame % 4 === i && (e < 53 || !this.G.polishing)) this.crowds[i] = this._crowd(i); if (this.crowds[i]) this.crowds[i].visible = e < 49; }
    // machinery out there
    if (Math.abs(this.halted - e) > 0.8) { this.halted = e; for (const L of [this.G.world.movers.list, this.G.world.quarter.movers?.list || []]) for (const m of L) { const b = m.base?.elements; m.halt = !!b && Math.hypot(b[12], b[14]) > 6 && S.field.metres(b[12], b[14]) > e; } }
    void dt; void c; void ctx;
  }
}
