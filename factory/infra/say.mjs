// echo "text" | node say.mjs team1 voss    -> appends a timestamped message to that team's chat.md
import fs from 'fs';const [t,n]=process.argv.slice(2);const m=fs.readFileSync(0,'utf8').trim();const f=`/home/user/Game/factory/${/^pivot/.test(t)?"rooms":"teams"}/${t}/chat.md`;
fs.appendFileSync(f,`\n**${n}** ${new Date().toISOString().slice(11,16)}\n${m}\n`);console.log('posted');
