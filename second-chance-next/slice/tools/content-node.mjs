/* what `import content from '#content'` means in Node. The build makes the same object for the page */
import fs from 'node:fs'; import { pathToFileURL } from 'node:url'; import { contentFiles } from './scan.mjs';
const all = {}; for (const c of contentFiles()) (all[c.kind] ??= {})[c.id] = c.file.endsWith('.json') ? parse(c.file) : (await import(pathToFileURL(c.file))).default;
function parse(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { throw new Error(`${f}: ${e.message}`); } }
export default all;
