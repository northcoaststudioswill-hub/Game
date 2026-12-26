// THE GATE before a push. One command, one browser at a time, a table at the end, exit code 1 if anything is red. (Echo)
//   node tools/gate.mjs            everything           node tools/gate.mjs list          the names of the pieces
//   node tools/gate.mjs keys pads  only these           node tools/gate.mjs from=wind     from this one on
import { spawn } from 'child_process'; import { fileURLToPath } from 'url'; import path from 'path'; import fs from 'fs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), J = (a, b, env = {}) => ['node', ['tools/test-journey.mjs', a, b], env];
const P = [
  ['parse', 'every file parses, no code swallowed by a comment', 'bash', ['tools/check.sh'], {}],
  ['join', 'who sits where, pads that vanish, menus', 'node', ['tools/test-join.mjs'], {}],
  ['words', 'every text at 1080 lines, one person alone, browser closed', 'node', ['tools/test-words.mjs'], {}],
  ['loading', 'the loading page', 'node', ['tools/test-loading.mjs'], {}],
  ['sound', 'every sound, the tune, five bands, the farewell', 'node', ['tools/test-sound.mjs'], {}],
  ['one-pad', 'ONE person, one Xbox controller, empty page to album', 'node', ['tools/test-solo.mjs', 'pad'], { DAY: 40 }],
  ['phone', 'ONE person, a phone sideways, only fingers', 'node', ['tools/test-solo.mjs', 'phone'], { DAY: 40 }],
  ['upright', 'ONE person, a phone upright, only fingers', 'node', ['tools/test-solo.mjs', 'upright'], { DAY: 40 }],
  ['midway', 'a second controller joins, leaves, comes back', 'node', ['tools/test-solo.mjs', 'join'], {}],
  ['keys', 'whole evening, one keyboard, good and clumsy', ...J('good', 'clumsy', { DAY: 90, LOOKS: 14, NAME: 'gate-keys-' })],
  ['pads', 'whole evening, two pads, one vanishes in the air', ...J('clumsy', 'good', { DAY: 90, LOOKS: 14, NAME: 'gate-pads-', PADS: 1 })],
  ['wash', 'The Big Wash, good and good', ...J('good', 'good', { DAY: 60, LOOKS: 12, KIND: 'wash', NAME: 'gate-wash-' })],
  ['wind', 'The Mistral, clumsy and clumsy', ...J('clumsy', 'clumsy', { DAY: 60, LOOKS: 12, KIND: 'wind', NAME: 'gate-wind-' })],
  ['regatta', 'The Regatta, good and a pad put down', ...J('good', 'gone', { DAY: 60, LOOKS: 12, KIND: 'regatta', NAME: 'gate-regatta-' })],
  ['carnival', 'Carnival, two who mash', ...J('mash', 'mash', { DAY: 60, LOOKS: 12, KIND: 'carnival', NAME: 'gate-carnival-' })],
  ['rain', 'After the Rain, clumsy and good', ...J('clumsy', 'good', { DAY: 60, LOOKS: 12, KIND: 'rain', NAME: 'gate-rain-' })],
];
const arg = process.argv.slice(2), from = arg.find(a => a.startsWith('from='))?.slice(5); if (arg[0] === 'list') { P.forEach(q => console.log(q[0].padEnd(10), q[1])); process.exit(0); }
const names = arg.filter(a => !a.includes('=')), unknown = [...names, ...(from ? [from] : [])].filter(n => !P.some(q => q[0] === n)); if (unknown.length) { console.log('no such piece:', unknown.join(', '), '  try: node tools/gate.mjs list'); process.exit(2); }
const run = P.filter((q, i) => names.length ? names.includes(q[0]) : from ? i >= P.findIndex(x => x[0] === from) : true), out = [], logs = '/tmp/deadstick-gate'; fs.mkdirSync(logs, { recursive: true });
for (const [name, what, cmd, args, env] of run) {
  const t0 = Date.now(), r = await new Promise(done => { let text = ''; const c = spawn(cmd, args, { cwd: root, env: { ...process.env, ...env } }), add = d => text += d; c.stdout.on('data', add); c.stderr.on('data', add); const k = setTimeout(() => { text += '\nTIME IS UP after 180 s'; c.kill('SIGTERM'); }, 180000); c.on('close', code => { clearTimeout(k); done({ code, text }); }); });
  const L = r.text.split('\n'), fails = L.filter(l => /^FAIL|FAIL \[|TIME IS UP|Error:/.test(l)), good = L.filter(l => /^ok /.test(l)).length; fs.writeFileSync(`${logs}/${name}.txt`, r.text);
  const row = { name, what, green: r.code === 0 && !fails.length, good, fails, sec: Math.round((Date.now() - t0) / 1000) }; out.push(row); console.log(`${row.green ? 'GREEN' : 'RED  '}  ${name.padEnd(9)} ${String(row.sec).padStart(3)} s`); fails.slice(0, 4).forEach(f => console.log('         ' + f.slice(0, 260)));
}
console.log('\n' + '-'.repeat(86)); for (const q of out) console.log(`${q.green ? 'GREEN' : 'RED  '} | ${q.name.padEnd(9)}| ${q.what.padEnd(58)}| ${q.name === 'parse' ? '      ' : String(q.good).padStart(3) + ' ok'}`);
const red = out.filter(q => !q.green); console.log('-'.repeat(86)); console.log(red.length ? `${red.length} RED: ${red.map(q => q.name).join(', ')}. Full text in ${logs}` : `ALL GREEN, ${out.length} of ${P.length} pieces, ${out.reduce((s, q) => s + q.sec, 0)} s`); console.log('Never proven by this: a real gamepad, two people, a human ear, a real graphics card.'); process.exit(red.length ? 1 : 0);
