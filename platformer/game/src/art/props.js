import * as THREE from 'three';
export const PROPS = {};
export function prop(name, opts) { const f = PROPS[name]; return f ? f(opts || {}) : new THREE.Group(); }
