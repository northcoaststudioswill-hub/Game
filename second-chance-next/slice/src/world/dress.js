/* WORLD: the street's shapes put into the scene: joined by what they are made of and by part of town, with the pieces that move kept apart.
   Only when there is a picture: a Node game walks the same street without it. */
import * as THREE from 'three';
import { makeStreet, CLOCK } from './street/index.js';

const WARM = '#fff1d8';
/* what a kind of mine is to the renderer, best first: the first one it has is used */
const AS = {
  setts: [{ kind: 'setts' }, { kind: 'road' }], stone: [{ kind: 'stone' }, { kind: 'plain' }], tin: [{ kind: 'tin' }, { kind: 'iron' }], cloth: [{ kind: 'canvas' }, { kind: 'cloth' }], felt: [{ kind: 'canvas' }, { kind: 'felt' }], pane: [{ kind: 'pane' }, { kind: 'glass' }], damp: [{ kind: 'plain', rough: 0.1, shine: 0.07 }], river: [{ kind: 'river' }, { kind: 'road' }], rail: [{ kind: 'iron', rough: 0.75, shine: 0.07 }], wire: [{ kind: 'plain', rough: 1, shine: 0 }]
};
/* how a grey of mine sits beside the others once rain, sky and bounced light have been at it. One place to put the street in tune */
const TUNE = { iron: 0.7, stone: 0.78, wood: 0.8, paint: 0.88, tin: 0.76, roof: 1.12, cloth: 0.85, plain: 0.85 };
export function dress(game, map, groups) {
  const { render, layers, quality } = game, S = makeStreet(map), parts = [], moving = {}, found = {};
  const mat = p => {
    const [m, id] = p.moves.split(':'), lamp = m === 'lamp' ? id : m === 'neon' && id !== 'meridian' ? id : undefined;
    if (p.kind === 'glow') return render.mat(m === 'neon' ? { kind: 'neon', color: '#ff2410', keep: 'neon', glow: (id === 'meridian' ? 2.2 : 4) * p.tone, lamp } : { kind: 'neon', color: WARM, glow: 7 * p.tone * p.tone, lamp });
    if (p.kind === 'lit') return render.mat({ kind: 'flat', tone: 0.3 + p.tone * 0.5 }); if (p.kind === 'far') return render.mat({ kind: 'flat', tone: p.tone }); if (p.kind === 'room') return pick('room', [{ kind: 'pane', color: WARM, glow: p.tone * p.tone * 3 }, { kind: 'neon', color: WARM, glow: p.tone * p.tone }]);
    const m2 = pick(p.kind, (AS[p.kind] || [{ kind: p.kind }]).map(s => ({ ...s, tone: 1, vertex: true }))); if (!m2.vertexColors) { m2.vertexColors = true; m2.needsUpdate = true; } return m2;
  };
  const pick = (k, list) => { if (found[k] !== undefined && k !== 'room') return render.mat(list[found[k]]); for (let i = 0; i < list.length; i++) try { const q = render.mat(list[i]); found[k] = i; return q; } catch (e) { if (i === list.length - 1) throw e; } };
  for (const p of S.parts) {
    const k = p.chunk === 'inside' ? 1 : TUNE[p.kind]; if (k) for (let i = 0; i < p.color.length; i++) p.color[i] *= k * k;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p.position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(p.normal, 3)); g.setAttribute('color', new THREE.BufferAttribute(p.color, 3)); g.setIndex(new THREE.BufferAttribute(p.position.length / 3 < 65536 ? new Uint16Array(p.index) : p.index, 1)); g.computeBoundingSphere(); g.computeBoundingBox();
    const o = new THREE.Mesh(g, mat(p)); o.name = `street.${p.chunk}.${p.kind}${p.moves ? '.' + p.moves : ''}`; const shines = p.kind === 'glow' || p.kind === 'lit' || p.kind === 'room', solid = p.group === 'street' || p.moves.startsWith('thing:'); o.castShadow = solid && !shines && p.kind !== 'road' && p.kind !== 'setts' && p.kind !== 'damp' && p.kind !== 'glass'; o.receiveShadow = !shines; o.matrixAutoUpdate = false; o.userData.lod = p.lod; groups[p.group].add(o); parts.push(o);
    /* fine work is for the eye, not for its reflection */
    if (p.lod || p.chunk === 'inside' || p.chunk === 'things') layers.bit(o, 'NO_MIRROR'); if (p.moves) (moving[p.moves] ??= []).push(o);
  }
  /* a leaf turns on its hinge: its points are moved so that the hinge is where it turns */
  for (const d of map.doors || []) { const L = moving['door:' + d.id]; if (L && d.hinge) for (const o of L) { o.geometry.translate(-d.hinge[0], -d.hinge[1], -d.hinge[2]); o.position.set(...d.hinge); o.updateMatrix(); } }
  /* hands for the clock: one pair for tonight, that goes; one for that minute, that does not */
  const hands = (group, h, min) => { const out = [], m = render.mat({ kind: 'paint', tone: 0.05 }); for (const s of [-1, 1]) for (const [len, w, turn] of [[0.2, 0.034, h], [0.32, 0.022, min]]) { const g = new THREE.BoxGeometry(w, len + 0.06, 0.006); g.translate(0, len / 2 - 0.03, 0); const pivot = new THREE.Group(), o = new THREE.Mesh(g, m); pivot.position.set(CLOCK.x + s * (0.142 + (len > 0.3 ? 0.006 : 0)), CLOCK.y, CLOCK.z); pivot.rotation.y = s * Math.PI / 2; pivot.add(o); o.rotation.z = -turn; group.add(pivot); out.push(o); } return out; };
  const go = hands(groups.tonight, 0, 0), stopped = new THREE.Group(); stopped.name = 'world.minute'; hands(stopped, (11 + 47 / 60) / 12 * Math.PI * 2, 47 / 60 * Math.PI * 2);
  const tier = () => { const fine = quality.tier !== 'phone'; for (let i = 0; i < parts.length; i++) if (parts[i].userData.lod) parts[i].visible = fine; }; tier();
  return {
    S, stopped, moving, tier,
    clock(minutes) { const h = -(minutes / 60 % 12) / 12 * Math.PI * 2, q = -(minutes % 60) / 60 * Math.PI * 2; for (let i = 0; i < go.length; i++) go[i].rotation.z = i % 2 ? q : h; },
    door(id, open) { const L = moving['door:' + id]; if (L) for (let i = 0; i < L.length; i++) { L[i].rotation.y = -open * 1.85; L[i].updateMatrix(); } },
    ladder(id, up) { const L = moving['ladder:' + id]; if (L) for (let i = 0; i < L.length; i++) { L[i].position.y = up * 3.05; L[i].updateMatrix(); } },
    prop(id, on) { const L = moving['thing:' + id]; if (L) for (let i = 0; i < L.length; i++) L[i].visible = on; return !!L; }
  };
}
