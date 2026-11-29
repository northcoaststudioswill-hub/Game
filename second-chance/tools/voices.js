// Writes the voice script for the cinematics: every line, by ID, who says it, and when it is used.
//   node second-chance/tools/voices.js        (writes second-chance/voices/SCRIPT.md and voices/lines.json)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const root = path.resolve(__dirname, '..'), out = path.join(root, 'voices');
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage(); await page.goto('file://' + path.join(root, 'index.html')); await page.waitForTimeout(1200);
  const scenes = await page.evaluate(() => { SC.flags = SC.flags || {}; return SC.cine.script(); });
  await browser.close();
  const lines = [], md = ['# Second Chance: the voice script', '',
    'Every line in the cinematics, by ID. Record a line, name the file after its ID (`fri.open.01.mp3`, or .ogg, .wav, .m4a),',
    'put it in this folder, and run `python3 second-chance/tools/voices_manifest.py`. The game plays the recording instead of',
    'the murmur and the reading-pace timing, and holds the shot for as long as the recording runs. Lines without a recording',
    'keep working as they do now.', '',
    '`vo` lines are Dez narrating, close to the mic, wry, unhurried: a man telling you about the worst week of his life as',
    'if it happened to a friend. Lines marked "when" are only used in some playthroughs (the condition is in the game\'s terms).', ''];
  let n = 0;
  for (const s of scenes) {
    md.push('## ' + s.title + ' (`' + s.id + '`)', '');
    s.shots.forEach((sh, i) => {
      md.push('*Shot ' + (i + 1) + (sh.card ? ': ' + sh.card.replace(/\s+/g, ' ') : '') + '*', '', '| ID | Who | Line | When |', '|---|---|---|---|');
      sh.lines.forEach(l => { n++; lines.push(Object.assign({ scene: s.id }, l)); md.push('| `' + l.id + '` | ' + l.name + ' | ' + l.text.replace(/\|/g, '\\|') + ' | ' + (l.when ? '`' + l.when.replace(/\|/g, '\\|') + '`' : '') + ' |'); });
      md.push('');
    });
  }
  md.push('', n + ' lines in ' + scenes.length + ' scenes.');
  fs.writeFileSync(path.join(out, 'SCRIPT.md'), md.join('\n') + '\n'); fs.writeFileSync(path.join(out, 'lines.json'), JSON.stringify(lines, null, 1) + '\n');
  console.log('wrote voices/SCRIPT.md and voices/lines.json: ' + n + ' lines in ' + scenes.length + ' scenes');
})();
