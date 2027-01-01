/* Runs every test, a few at a time, and once more alone those that fail. About an hour and a half on four processors.
   node tools/all-tests.mjs [at a time, 3] [part of a name]     one log each in .tmp/all/, the list in .tmp/all/sum.txt */
import fs from 'fs';import path from 'path';import {spawn} from 'child_process';import {fileURLToPath} from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),O=path.join(root,'.tmp/all'),n=+process.argv[2]||3,only=process.argv[3]||'';fs.mkdirSync(O,{recursive:true});
const helper=/^(bot|zz-.*|r5-hands)\.mjs$/,parts={'story.mjs':['early','mid','late'],'r8-road.mjs':['fast','slow'],'bosses.mjs':['2 0 FAIR','2 1 FAIR','2 2 FAIR','2 3 FAIR','2 4 FAIR']};
const list=fs.readdirSync(path.join(root,'tests')).filter(f=>f.endsWith('.mjs')&&!helper.test(f)).flatMap(f=>(parts[f]||['']).map(p=>(f+' '+p).trim())).filter(t=>t.includes(only));
const sum=path.join(O,'sum.txt'),say=t=>{console.log(t);fs.appendFileSync(sum,t+'\n')};fs.writeFileSync(sum,'');
const one=t=>new Promise(done=>{const a=t.split(' '),at=Date.now(),log=fs.openSync(path.join(O,t.replace(/[ /]/g,'_')+'.log'),'w'),c=spawn(process.execPath,['tests/'+a[0],...a.slice(1)],{cwd:root,stdio:['ignore',log,log]}),k=setTimeout(()=>c.kill('SIGKILL'),11e5);
 c.on('close',code=>{clearTimeout(k);fs.closeSync(log);say((code===0?'ok    ':'FAILS ')+t+'  '+((Date.now()-at)/1000|0)+' s');done(code===0?null:t)})});
const run=async(L,k)=>{const q=[...L],bad=[];await Promise.all(Array.from({length:k},async()=>{while(q.length){const b=await one(q.shift());if(b)bad.push(b)}}));return bad};
const bad=await run(list,n);let still=[];if(bad.length){say('--- again, one at a time');still=await run(bad,1)}say(still.length?'STILL FAILING: '+still.join(', '):'ALL OK');process.exit(still.length?1:0);
