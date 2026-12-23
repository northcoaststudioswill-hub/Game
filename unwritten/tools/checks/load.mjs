import { readdirSync } from 'node:fs';
/** Every check in this folder: [{ name, fn }]. */
export async function loadChecks() {
  const dir = new URL('.', import.meta.url), out = [];
  for (const f of readdirSync(dir).sort()) { if (f === 'load.mjs' || !f.endsWith('.mjs')) continue; const m = await import(new URL(f, dir)); out.push({ name: m.name || f.slice(0, -4), fn: m.default }); }
  return out;
}
