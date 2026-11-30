// split game.js at top-level section-header comments that sit between top-level statements (acorn-verified)
const fs = require('fs'), path = require('path'), acorn = require('acorn');
const dir = process.argv[2], src = fs.readFileSync(path.join(dir, 'game.js'), 'utf8');
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module', locations: true });
const lines = src.split('\n'), lineStart = [0]; for (let i = 0; i < src.length; i++) if (src[i] === '\n') lineStart.push(i + 1);
// a line is a legal cut if no top-level statement spans it
const inside = new Uint8Array(lines.length + 1); for (const st of ast.body) for (let l = st.loc.start.line; l <= st.loc.end.line; l++) if (l > st.loc.start.line) inside[l] = 1;
const cuts = [1], heads = { 1: 'core' };
lines.forEach((l, i) => { const ln = i + 1; if (ln > 1 && !inside[ln] && /^\/\/ (=|-){20,} /.test(l)) { // also skip if a statement starts on this line (it's a comment line, so none)
  cuts.push(ln); heads[ln] = l.replace(/^\/\/ [=-]+ /, ''); } });
const LEVEL = /CHAPTER|DROP ·|SECOND OPINION|TERRAFORMING|THE LANDING|CONTRACTS|MERIDIAN|LOWMARKET|INTERLUDE|MEDALS|PROMENADE|ORBIT|OUTWORKS DEPOT|LEAGUE ON|backdrop|level: the patient ox|fletcher|the spine|port gallery|structure and the vaults/i;
const ENGINE = /audio|procedural textures|post chain|characters|ragdolls|input|camera|main loop|^flow|graphics tick|world tick|game state|basics|combat helpers|player actions|update:|faces and helmets|faces that move|fight visuals/i;
const parts = []; cuts.push(lines.length + 1);
fs.rmSync(path.join(dir, 'src'), { recursive: true, force: true });
for (let k = 0; k < cuts.length - 1; k++) { const a = cuts[k], b = cuts[k + 1], h = heads[a];
  const slug = h.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 38) || 'part';
  const folder = k === 0 ? 'engine' : LEVEL.test(h) && !/tick|ui and ux/i.test(h) ? 'levels' : ENGINE.test(h) ? 'engine' : 'systems';
  const name = `${folder}/${String(k).padStart(2, '0')}-${slug}.js`; parts.push(name);
  fs.mkdirSync(path.join(dir, 'src', folder), { recursive: true });
  fs.writeFileSync(path.join(dir, 'src', name), lines.slice(a - 1, b - 1).join('\n') + (b <= lines.length ? '\n' : '')); }
fs.writeFileSync(path.join(dir, 'src', 'manifest.json'), JSON.stringify(parts, null, 1) + '\n');
const back = parts.map(p => fs.readFileSync(path.join(dir, 'src', p), 'utf8')).join('');
console.log(parts.length, 'parts · identical:', back === src);
