// only the second window, patiently
import fs from 'fs'; const src = fs.readFileSync(new URL('./saves.mjs', import.meta.url), 'utf8');
const a = src.indexOf("  await E(() => { const o = __off; o.mods.house.board"), b = src.indexOf("  const two = await mk"); const f = await import('data:text/javascript,' + encodeURIComponent(src.slice(0, a) + src.slice(b))); export default f.default;
