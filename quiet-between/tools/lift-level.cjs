#!/usr/bin/env node
// Lift every `if (FLAG) ...` block of one level, in source order, into game/levels/<name>.js.
//   node tools/lift-level.cjs <FLAG> <name> <part> [<part> ...]      (parts relative to prototype/src, in manifest order)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { acorn, SRC, ROOT } = require('./stitch.cjs');
const [flag, name, ...parts] = process.argv.slice(2); let first = !fs.existsSync(path.join(ROOT, 'game/levels', name + '.js'));
for (const part of parts) for (;;) {
  const s = fs.readFileSync(path.join(SRC, part), 'utf8'), ast = acorn.parse(s, { ecmaVersion: 'latest', sourceType: 'module', locations: true });
  const st = ast.body.find(x => x.type === 'IfStatement' && !x.alternate && x.test.type === 'Identifier' && x.test.name === flag); if (!st) break;
  const out = execFileSync('node', [path.join(__dirname, 'lift.cjs'), part, String(st.loc.start.line), String(st.loc.end.line), name, ...(first ? [] : ['append'])]).toString().trim();
  console.log(`  ${part}:${st.loc.start.line}  ${out}`); first = false; }
