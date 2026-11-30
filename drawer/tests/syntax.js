// Quick check that every script in the built game parses (catches a broken edit before a long browser test).
const fs = require('fs'), path = require('path');
const h = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
let bad = 0; [...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); } catch (e) { bad++; console.log('script', i, e.message); } });
console.log(bad ? bad + ' broken script(s)' : 'all scripts parse');
process.exit(bad ? 1 : 0);
