// Runs one bot body (bots/*.txt) inside the physics harness: node run-bot.js bots/grind-entry.txt [shot.png]
// wraps sim.js with a code file
const fs=require('fs'); const code=fs.readFileSync(process.argv[2],'utf8');
process.argv[2]=JSON.stringify([{name:process.argv[2],code}]);
require(require('path').join(__dirname, 'sim.js'));
