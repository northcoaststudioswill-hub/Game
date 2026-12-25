// base(x, z) of the plain for node tools, without a browser
import { register } from 'module'; import { pathToFileURL } from 'url'; import path from 'path'; import { fileURLToPath } from 'url';
const v = path.join(path.dirname(fileURLToPath(import.meta.url)), '../game/vendor');
register('data:text/javascript,' + encodeURIComponent(`export function resolve(s, c, n) { const V = ${JSON.stringify(pathToFileURL(v).href)}; if (s === 'three') return { url: V + '/three.module.js', shortCircuit: true }; if (s.startsWith('three/addons/')) return { url: V + '/jsm/' + s.slice(13), shortCircuit: true }; return n(s, c); }`));
export const { base } = await import('../game/src/world/plain.js');
