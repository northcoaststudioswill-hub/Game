// THE GATE before a push. Builds the one-file game and runs everything against THAT file, one browser at a time; a table at the end, exit code 1 if anything is red. (Echo)
//   node tools/gate.mjs            everything           node tools/gate.mjs tree      against the tree, not the file
//   node tools/gate.mjs pad thumb  only these           node tools/gate.mjs list      the names
import { spawn, spawnSync } from 'child_process'; import { fileURLToPath } from 'url'; import path from 'path'; import fs from 'fs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = process.env.OUT || '/tmp/claude-0/s/813070407506/scratchpad/fifth/gate-dead-stick.html', H = w => ['node', ['tools/test-hands.mjs', w]], P = [
  ['parse', 'every file parses', 'bash', ['tools/check.sh']],
  ['loading', 'the loading page', 'node', ['tools/test-loading.mjs']],
  ['sound', 'every sound, the hush, the roar', 'node', ['tools/test-sound.mjs']],
  ['pad', 'a morning to the next, Xbox controller', ...H('pad')], ['keys', 'the same, keyboard', ...H('keys')], ['mouse', 'the same, mouse', ...H('mouse')], ['thumb', 'the same, phone sideways', ...H('thumb')], ['upright', 'the same, phone upright', ...H('upright')],
  ['letter', 'a flight in a link, from hand to hand', 'node', ['tools/test-letter.mjs']], ['letter-up', 'the same, upright', 'node', ['tools/test-letter.mjs', 'up']],
  ['honest', 'the number is true', 'node', ['tools/test-honest.mjs']],
  ['good', 'a whole crossing, title to map, good hand', 'node', ['tools/crossing.mjs', 'gate-good', 'good', '60']],
  ['learner', 'a whole crossing, a hand that learns', 'node', ['tools/crossing.mjs', 'gate-learner', 'learner', '60']],
  ['clumsy', 'a whole crossing, clumsy hand', 'node', ['tools/crossing.mjs', 'gate-clumsy', 'clumsy', '60']],
]; const TREE = new Set(['parse', 'loading', 'honest']), args = process.argv.slice(2), tree = args.includes('tree'), names = args.filter(a => a !== 'tree'), bad = names.find(n => n !== 'list' && !P.some(p => p[0] === n)); if (bad) { console.log('no piece named', bad); process.exit(2); } if (names[0] === 'list') { console.log(P.map(p => p[0].padEnd(10) + p[1]).join('\n')); process.exit(0); }
if (!tree) { const b = spawnSync('node', ['tools/build-single.mjs', OUT], { cwd: root, encoding: 'utf8', env: { ...process.env, ESBUILD: process.env.ESBUILD || '/tmp/claude-0/s/813070407506/scratchpad/npm/node_modules/esbuild' } }); console.log(b.stdout.trim(), b.stderr.trim().slice(0, 300)); if (b.status) process.exit(1); }
const R = []; for (const [n, what, cmd, a] of P.filter(p => !names.length || names.includes(p[0]))) { const t0 = Date.now(), env = { ...process.env, LEAN: '1' }; if (!tree && !TREE.has(n)) env.ONE = OUT; let out = ''; const code = await new Promise(r => { const c = spawn(cmd, a, { cwd: root, env }), k = setTimeout(() => c.kill(), 720000); c.stdout.on('data', d => out += d); c.stderr.on('data', d => out += d); c.on('close', q => { clearTimeout(k); r(q ?? 9); }); });
  const crossed = /crossing/.test(a[0]), fine = code === 0 && !/FAIL |pageerror|NOT IN THE FILE/.test(out) && (!crossed || (/errors \[\]/.test(out) && /crossed \d+/.test(out))), why = fine ? (crossed ? `${out.match(/crossed (\d+)/)[1]} days` : '') : out.split('\n').filter(l => /FAIL|rror|NOT IN|not |crossed/.test(l)).slice(0, 4).join(' | ').slice(0, 420) || out.slice(-300); R.push([n, fine]); console.log((fine ? 'green ' : 'RED   ') + n.padEnd(10) + String(Math.round((Date.now() - t0) / 1000)).padStart(4) + ' s  ' + what + (why ? '   ' + why : '')); }
const red = R.filter(r => !r[1]).map(r => r[0]); console.log(red.length ? 'THE GATE IS SHUT: ' + red.join(', ') : 'THE GATE IS OPEN, ' + R.length + ' of ' + R.length); process.exit(red.length ? 1 : 0);
