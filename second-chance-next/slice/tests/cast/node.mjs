/* the cast in Node: the game headless, the bodies loaded, no picture */
import { castCopy } from './copy.mjs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
export async function castGame(name = 'node') { const d = castCopy(name), at = f => pathToFileURL(path.join(d, f)).href, { boot } = await import(at('tests/lib/boot.mjs')), { castLoad, CAST } = await import(at('src/people/cast/index.js')), SCN = boot('stub'), g = SCN.game; await castLoad(g); return { SCN, g, CAST, outline: await import(at('src/people/outline.js')) }; }
