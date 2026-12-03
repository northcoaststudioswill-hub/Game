/* COMBO TRIALS: a script plays every candidate string for every fighter against a standing dummy and keeps the ones that are real combos.
   node test/trials.js          checks the baked table: every trial in the game must still be completable
   node test/trials.js bake     finds them afresh and rewrites the TRB line in src/trials.js (then run build.py) */
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');const bake=process.argv[2]==='bake';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:320,height:180}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
const ids=await p.evaluate(()=>__lb.CH.concat(BOSS).map(c=>c.id));const TRB={};let total=0,bad=[];
for(const id of ids){const r=await p.evaluate(([id,bake])=>{const L=__lb,c=CHX[id],C=bake?trialCands(c):trialsOf(c).slice(),ok=[];window.__hold=1;
  const tryOne=S=>{L.fight(id,id==='will'?'zeke':'will','hearth',{mode:'train',skip:1});c._tr=[S];trialSet(0);const f=FT.f[0];let seen=0;
   f.ctl={type:'script',fn(f,o){const T=FT.trial,I=NOIN();if(!T||T.done>0)return I;f.meter=100;const key=S[T.k],m=key==='SU'?f.ch.MV.x1:f.ch.MV[key],dx=o.x-f.x,dz=o.z-f.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;
     if(T.k===0&&d>reachOf(f,m)*.7&&f.st==='idle'){I.wx=ux;I.wz=uz;return I}seen++;if(seen%2)return I;
     if(key==='SU'){I.su=true;return I}const dir=/\d/.test(key[1])?'':key[0],btn=dir?key[1]:key[0];if(dir==='f'){I.wx=ux;I.wz=uz}else if(dir==='b'){I.wx=-ux;I.wz=-uz}else if(dir==='d')I.dn=true;I[btn]=true;return I}};
   for(let n=0;n<60*7;n++){L.step(1/60,1);if(FT.trial&&FT.trial.done>0)return true}return false};
  const keep=c._tr;C.forEach((S,i)=>{if(tryOne(S))ok.push(i)});c._tr=bake?null:keep;return{ok,n:C.length,C:C.map(s=>s.join(' '))}},[id,bake]);
 if(bake){const C=r.C,pass=r.ok,has=(i,s)=>C[i].includes(s),len=i=>C[i].split(' ').length,pickd=[],add=i=>{if(i!==undefined&&!pickd.includes(i)&&pickd.length<5)pickd.push(i)};
  add(pass.find(i=>len(i)===2&&!has(i,'SU')));add(pass.find(i=>len(i)===3&&!has(i,'SU')&&C[i]!=='x1 x2 x3')||pass.find(i=>len(i)===3&&!has(i,'SU')));
  add(pass.filter(i=>!has(i,'SU')&&!/^(x1|y1|b1)/.test(C[i])).sort((a,b)=>len(b)-len(a))[0]);add(pass.filter(i=>!has(i,'SU')).sort((a,b)=>len(b)-len(a))[0]);add(pass.filter(i=>has(i,'SU')).sort((a,b)=>len(b)-len(a))[0]);
  for(const i of pass)if(pickd.length<3)add(i);pickd.sort((a,b)=>len(a)-len(b)||(has(a,'SU')?1:0)-(has(b,'SU')?1:0));TRB[id]=pickd.join(',');total+=pickd.length;
  console.log(id.padEnd(8),pass.length+'/'+r.n+' real combos; trials:',pickd.map(i=>C[i]).join(' | '))}
 else{total+=r.n;if(r.ok.length!==r.n)bad.push(id+': '+r.C.filter((s,i)=>!r.ok.includes(i)).join(' | '));console.log(id.padEnd(8),r.ok.length+'/'+r.n+' trials completed by the script')}}
if(bake){const f=path.resolve(__dirname,'../src/trials.js'),s=fs.readFileSync(f,'utf8').replace(/\/\*@TRB\*\/.*\n/,'/*@TRB*/const TRB='+JSON.stringify(TRB)+';\n');fs.writeFileSync(f,s);console.log('baked',total,'trials')}
else console.log(total,'trials;',bad.length?'NOT COMPLETABLE:\n'+bad.join('\n'):'all completable');
if(!bake&&bad.length)process.exitCode=1;
console.log('ERR',errs.slice(0,5).join('\n---\n'));await b.close()})();
