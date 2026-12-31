/* The scene graph. One THREE.Scene with these groups under it; a layer is which of them are lit up:
     street    what does not change between tonight and that minute: walls, road, furniture
     tonight   people, rain, neon, traffic, anything that is only true now
     minute    hanging drops, posed people, witness lights
     memory    eleven years ago, its own place altogether
     stage     an empty floor for rooms and tests
   And three bits on every object (object.layers): MAIN is seen by the eye and by mirrors, NO_MIRROR only by the eye (Dez, always),
   MIRROR_ONLY only by mirrors. Use game.layers.bit(root, name): it sets children too, and call it again after adding children.
   To throw a shadow and not be seen, use the material kind "shadow" instead. */
import * as THREE from 'three';
export const LAYERS = { tonight: ['street', 'tonight'], minute: ['street', 'minute'], memory: ['memory'], stage: ['stage'] };
export const BIT = { MAIN: 0, NO_MIRROR: 1, MIRROR_ONLY: 2 };
export function makeLayers(bus) {
  const scene = new THREE.Scene(), groups = {}; 
  for (const n of ['street', 'tonight', 'minute', 'memory', 'stage']) { const g = groups[n] = new THREE.Group(); g.name = n; g.visible = false; scene.add(g); }
  const L = {
    scene, groups, now: '',
    show(id) { const l = LAYERS[id]; for (const n in groups) groups[n].visible = l.includes(n); },
    set(id) { if (!LAYERS[id]) throw new Error('no layer ' + id); const was = L.now; L.now = id; L.show(id); if (was !== id) bus.emit('layer', id, was); },
    bit(root, name) { const b = BIT[name]; root.userData.bit = name; root.traverse(o => o.layers.set(b)); }
  };
  return L;
}
