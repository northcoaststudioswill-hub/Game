// Node module hooks for the headless co-op playtest: 'three' becomes the real three.js with a stand-in renderer, and the
// game's plain .js files load as ES modules.
const here = new URL('./', import.meta.url).href, root = new URL('../../', import.meta.url).href;
export async function resolve(spec, ctx, next) {
  if (spec === 'three') return { url: here + 'three-headless.mjs', shortCircuit: true, format: 'module' };
  if (spec === 'three-real') return { url: root + 'vendor/three.js', shortCircuit: true, format: 'module' };
  return next(spec, ctx);
}
export async function load(url, ctx, next) { if (url.startsWith(root)) return { ...(await next(url, ctx)), format: 'module' }; return next(url, ctx); }
