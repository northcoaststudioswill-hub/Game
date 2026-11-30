#!/usr/bin/env node
// Lift a level out of the stitched game into game/levels/<name>.js.
//   node tools/lift.cjs <src part, relative to prototype/src> <first line> <last line> <name> [keep-wrapper]
// Lines first..last must be one top-level statement: usually `if (FLAG) { ... }`. Its body becomes build(ctx).
// Every game name the body uses is destructured from the context; assignments to the game's lets are rewritten
// to go through the context's setters. The body runs in its own block, so its locals can shadow game names safely.
const fs = require('fs'), path = require('path'), { topNames, acorn, ROOT, SRC } = require('./stitch.cjs');
const [part, a, b, name, mode] = process.argv.slice(2); const APPEND = mode === 'append'; if (!name) { console.log('usage: lift.cjs <part> <first> <last> <name>'); process.exit(1); }
const file = path.join(SRC, part), lines = fs.readFileSync(file, 'utf8').split('\n'), stmt = lines.slice(+a - 1, +b).join('\n');
const top = topNames();
const ast = acorn.parse(stmt, { ecmaVersion: 'latest', sourceType: 'module', ranges: true }), st = ast.body[0];
if (ast.body.length !== 1 || st.type !== 'IfStatement' || st.alternate) throw new Error('expected exactly one `if (FLAG) ...` statement');
// a block body loses its braces; a one-line hook (if (FLAG) MH.update = ...) is kept as it is
// a compound test (if (SP && DOCKED) ...) is kept whole, condition and all; only a bare flag is dropped
const bare = st.test.type === 'Identifier', isBlock = st.consequent.type === 'BlockStatement', body = bare ? st.consequent : st, off = bare && isBlock ? 1 : 0, src = stmt.slice(body.start + off, body.end - off);
// walk: collect identifier reads and the assignments to identifiers (skip property keys and member properties)
const used = new Set(), assigns = [], occ = []; const locals = new Set();
(function walk(n, parent, key) { if (!n || typeof n.type !== 'string') return;
  if (n.type === 'Identifier') { if (!(parent && ((parent.type === 'MemberExpression' && key === 'property' && !parent.computed) || (parent.type === 'Property' && key === 'key' && !parent.computed && !parent.shorthand) || (parent.type === 'MethodDefinition' && key === 'key')))) { used.add(n.name); occ.push({ id: n, shorthand: parent && parent.type === 'Property' && parent.shorthand }); } return; }
  if (n.type === 'VariableDeclarator') { const ids = p => p.type === 'Identifier' ? [p.name] : p.type === 'ObjectPattern' ? p.properties.flatMap(q => ids(q.value || q.argument)) : p.type === 'ArrayPattern' ? p.elements.filter(Boolean).flatMap(ids) : p.type === 'AssignmentPattern' ? ids(p.left) : []; ids(n.id).forEach(x => locals.add(x)); }
  if ((n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression')) { if (n.id) locals.add(n.id.name); for (const q of n.params) if (q.type === 'Identifier') locals.add(q.name); }
  if ((n.type === 'AssignmentExpression' && n.left.type === 'Identifier') || (n.type === 'UpdateExpression' && n.argument.type === 'Identifier')) assigns.push(n.type === 'AssignmentExpression' ? n.left : n.argument);
  for (const k of Object.keys(n)) { const v = n[k]; if (Array.isArray(v)) v.forEach(c => walk(c, n, k)); else if (v && typeof v.type === 'string') walk(v, n, k); } })(body);
// every reference to a game let (read or write, not shadowed locally) goes through ctx, so it's never a stale copy
let out = src; const seen = new Set(); const edits = occ.filter(o => top.get(o.id.name) === true && !locals.has(o.id.name)).filter(o => !seen.has(o.id.start) && seen.add(o.id.start)).sort((x, y) => y.id.start - x.id.start);
for (const { id, shorthand } of edits) { const s0 = id.start - body.start - off; out = out.slice(0, s0) + (shorthand ? `${id.name}: ctx.${id.name}` : 'ctx.' + id.name) + out.slice(s0 + id.name.length); }
const assigned = new Set(edits.map(e => e.id.name));
const names = [...used].filter(n => top.has(n) && !assigned.has(n) && n !== 'THREE').sort();
const needThree = used.has('THREE');
const target = path.join(ROOT, 'game/levels', name + '.js');
const block = `  // from prototype/src/${part}\n  {\n${out.replace(/^\n/, '')}\n  }\n`;
let mod;
if (APPEND) { // add this block after the ones already lifted for the level, and widen the names it takes from ctx
  const prev = fs.readFileSync(target, 'utf8'), m = prev.match(/  const \{ ([^}]*) \} = ctx;/); const all = [...new Set([...m[1].split(', ').filter(Boolean), ...names])].sort();
  mod = prev.replace(m[0], `  const { ${all.join(', ')} } = ctx;`).replace(/\n}\n$/, '\n' + block + '}\n');
  if (needThree && !/from 'three'/.test(mod)) mod = mod.replace(/\n\nexport function/, "\nimport * as THREE from 'three';\n\nexport function"); }
else mod = `// ${name}: a lifted level. Loaded only when the URL names it; reaches the game through ctx.\n` + (needThree ? "import * as THREE from 'three';\n" : '') + `\nexport function build(ctx) {\n  const { ${names.join(', ')} } = ctx;\n${block}}\n`;
fs.mkdirSync(path.join(ROOT, 'game/levels'), { recursive: true }); fs.writeFileSync(target, mod);
lines.splice(+a - 1, +b - +a + 1, `// ${name}: lifted to game/levels/${name}.js (loaded on demand)`); fs.writeFileSync(file, lines.join('\n'));
console.log(`${APPEND ? 'appended to' : 'lifted'} ${name}: ${names.length} names from ctx${edits.length ? `, ${edits.length} reference(s) to game lets via ctx (${[...assigned].join(', ')})` : ''}${needThree ? ', imports three' : ''}`);
