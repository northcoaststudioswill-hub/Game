import fs from 'fs';const D='/home/user/Game/factory/teams/team2/';const r=f=>fs.readFileSync(D+'game/src/'+f,'utf8').replace(/^import .*$/mg,'').replace(/^export /mg,'');
fs.writeFileSync(D+'style/target.html',fs.readFileSync(D+'style/target.src.html','utf8').replace('/*BRUSH*/',()=>r('brush.js')).replace('/*GROUND*/',()=>r('ground.js')));
