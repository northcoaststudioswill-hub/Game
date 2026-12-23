// what the sculpted bodies depend on: the code that sculpts them, without its comments. Used by build.mjs and tools/bake.mjs
import { transformSync } from 'esbuild';
import { readFileSync } from 'fs';
import { createHash } from 'crypto';
const FILES = ['core/sdf', 'char/skeleton', 'char/anatomy', 'char/face', 'char/gear', 'char/hair', 'char/builder', 'char/pack'];
const at = new URL('../', import.meta.url);
export const shape = () => { const h = createHash('sha1'); for (const f of FILES) h.update(transformSync(readFileSync(new URL('src/' + f + '.js', at), 'utf8'), { minify: true, legalComments: 'none' }).code); return h.digest('hex').slice(0, 6); };
export const bodies = () => { try { const m = JSON.parse(readFileSync(new URL('bodies/list.json', at), 'utf8')); return m.shape === shape() ? m.files : null; } catch { return null; } };
