// Headless franchise: draft, three full seasons with playoffs and offseasons, checking the books stay straight.
const fs=require('fs'),vm=require('vm'),path=require('path');
const src=['roster.js','core.js','franchise.js'].map(f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8').replace("'use strict';",'')).join('\n');
const m={exports:{}};vm.runInNewContext(src,{module:m,console,Math});const {FRX,FR_CAP,ROSTER,CHX,FR_AWARDS}=m.exports;
function check(F,where){const seen={};F.teams.forEach(t=>{if((t.gm&&t.roster.length<5)||t.roster.length>6)throw new Error(where+': '+t.n+' has '+t.roster.length);if(t.gm&&t.roster.indexOf(t.gm)<0)throw new Error(where+': '+t.n+' lost its GM');
  t.roster.forEach(id=>{if(seen[id])throw new Error(where+': '+id+' on two sides');seen[id]=1;if(!F.con[id]||F.con[id].yrs<1||F.con[id].yrs>2)throw new Error(where+': bad contract for '+id+' '+JSON.stringify(F.con[id]))})});
 F.fa.forEach(id=>{if(seen[id])throw new Error(where+': '+id+' is a free agent and on a side');seen[id]=1;if(F.con[id])throw new Error(where+': free agent '+id+' has a contract')});if(Object.keys(seen).length!==ROSTER.length)throw new Error(where+': '+Object.keys(seen).length+' players accounted for')}
const N=+process.argv[2]||3,F=FRX.make(2,{inn:7,field:'full'});
while(F.phase==='draft'){const ti=FRX.pickAt(F,F.draft.n);FRX.draftPick(F,FRX.cpuChoice(F,ti))}check(F,'draft');
console.log('drafted. payrolls',F.teams.map(t=>t.s+' '+FRX.pay(F,t)).join(', '),'cap',FR_CAP,'free agents',F.fa.length);
console.log('my side:',F.teams[F.me].roster.map(id=>CHX[id].n+' '+FRX.ovr(F,id)+' ₪'+F.con[id].sal).join(', '));
let skipped=0;
for(let s=0;s<N;s++){const t0=Date.now();
 // a trade and a signing, to exercise them
 const B=F.teams[(F.me+1)%6],mine=F.teams[F.me].roster.filter(id=>id!==F.teams[F.me].gm).sort((a,b)=>FRX.ovr(F,b)-FRX.ovr(F,a))[0],theirs=B.roster.filter(id=>id!==B.gm).sort((a,b)=>FRX.ovr(F,a)-FRX.ovr(F,b))[0];
 const tr=mine&&theirs?FRX.trade(F,B.i,[mine],[theirs]):{msg:'-'};const sg=FRX.sign(F,F.me,F.fa.slice().sort((a,b)=>FRX.ask(F,a)-FRX.ask(F,b))[0],1);check(F,'moves');
 let offers=0;while(F.phase==='season'){if(FRX.asgDue(F))FRX.asgDone(F,null);if(F.offerT){offers++;if(offers%2)FRX.takeOffer(F)}FRX.playDay(F,null);check(F,'day '+F.day)}
 console.log('  lantern game',JSON.stringify(F.asg),'offers',offers,'| aces',F.teams.map(t=>{const id=FRX.lineup(F,t)[0],s=F.stats[id];return CHX[id].n.split(' ').pop()+' '+(s?(s.pr/Math.max(1,s.pg)).toFixed(1):'-')}).join(' '));
 const games=F.teams.reduce((a,t)=>a+t.w+t.l,0),w=F.teams.reduce((a,t)=>a+t.w,0);if(games!==90||w!==45)throw new Error('season totals '+games+' '+w);
 const P=F.po;if(!P.playIn)skipped++;const st=FRX.standings(F);
 console.log('season',F.season,'trade:',tr.msg,'| sign:',sg||'ok','|',st.map(t=>t.s+' '+t.w+'-'+t.l+' ('+(t.rf-t.ra>=0?'+':'')+(t.rf-t.ra)+')').join('  '));
 console.log('  playoffs: gap',P.gap,'rd/g',P.rd2.toFixed(2),P.rd3.toFixed(2),P.playIn?'PLAY-IN':'NO PLAY-IN');
 while(F.phase==='playoffs')FRX.poPlay(F,null);
 if(F.phase!=='off')throw new Error('not in the offseason');const a=F.arch[F.arch.length-1];
 console.log('  champion',F.teams[a.champ].n,'| awards',FR_AWARDS.map(w=>w[0]+':'+(a.aw[w[0]]?CHX[a.aw[w[0]].id].n:'-')).join(' '));
 console.log('  came on / fell off:',F.off.dev.slice(0,3).map(x=>CHX[x.id].n+' +'+x.d).join(', '),'...',F.off.dev.slice(-3).map(x=>CHX[x.id].n+' '+x.d).join(', '),'| my expiring',F.off.exp.length);
 if(F.off.fired.length)console.log('  FIRED:',F.off.fired.map(f=>CHX[f.gm].n+' ('+F.teams[f.t].s+', '+f.why+')').join('; '));if(F.off.me){const id=FRX.replaceGM(F,F.teams[F.me]);console.log('  I was let go. New GM:',CHX[id].n)}
 F.off.exp.slice().forEach((id,i)=>{if(i%3===2||FRX.resign(F,id,2))FRX.letGo(F,id)});while(F.teams[F.me].roster.length<5){const id=F.fa.slice().sort((a,b)=>FRX.ask(F,a)-FRX.ask(F,b))[0];const e=FRX.sign(F,F.me,id,2);if(e)throw new Error('cannot fill: '+e)}
 const why=FRX.canAdvance(F);if(why)throw new Error('cannot advance: '+why);FRX.nextSeason(F);check(F,'next season');console.log('  ('+((Date.now()-t0)/1000).toFixed(1)+'s) payrolls',F.teams.map(t=>FRX.pay(F,t)).join(' '));}
{const b=F.tend[0],n=b.bt.soft+b.bt.aim+b.bt.power;console.log('book on',F.teams[0].s,'pitches',b.p,'mix',JSON.stringify(b.pt),'bunts',JSON.stringify(b.bt),'hits',JSON.stringify(b.bh),'chase',(b.bo/(b.bo+b.to)).toFixed(2),'grid',b.pz.join(','),'style',JSON.stringify(FRX.gmStyle(F,F.teams[0])))}
console.log('coach',JSON.stringify(F.coach));
console.log('records',Object.keys(F.rec).map(k=>k+' '+F.rec[k].v+(F.rec[k].id?' '+CHX[F.rec[k].id].n:'')).join(' | '));
console.log('saved size',JSON.stringify(F).length,'bytes; play-in skipped in',skipped,'of',N,'seasons. OK');
