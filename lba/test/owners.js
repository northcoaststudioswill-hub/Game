// Headless: a league with two owners. Both draft, the days are played in two sittings (one owner, then the other), they meet each other,
// the playoffs and the offseason are worked through for both, and the books are checked every step. usage: node test/owners.js [seasons]
const fs=require('fs'),vm=require('vm'),path=require('path');
const src=['roster.js','core.js','franchise.js'].map(f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8').replace("'use strict';",'')).join('\n');
const m={exports:{}};vm.runInNewContext(src,{module:m,console,Math});const {FRX,FR_CAP,ROSTER,CHX}=m.exports;
const N=+process.argv[2]||3,F=FRX.make(1,{inn:3,field:'solo',me2:4}),P1=1,P2=4;const bad=[];const note=s=>{if(bad.indexOf(s)<0)bad.push(s)};
const teamOf=k=>k===0?(F.owner?F.me2:F.me):(F.owner?F.me:F.me2),coachOf=k=>k===0?(F.owner?F.coach2:F.coach):(F.owner?F.coach:F.coach2);
function check(where){const seen={};F.teams.forEach(t=>{if((t.gm&&t.roster.length<5)||t.roster.length>6)note(where+': '+t.n+' has '+t.roster.length);t.roster.forEach(id=>{if(seen[id])note(where+': '+id+' on two sides');seen[id]=1})});F.fa.forEach(id=>{if(seen[id])note(where+': '+id+' free and signed');seen[id]=1});if(Object.keys(seen).length!==ROSTER.length)note(where+': '+Object.keys(seen).length+' accounted for');
 if(teamOf(0)!==P1||teamOf(1)!==P2)note(where+': the owners changed sides');
 [0,1].forEach(k=>{const C=coachOf(k);let w=0,l=0;C.stints.forEach(s=>{w+=s.w;l+=s.l});if(w!==C.w||l!==C.l)note(where+': player '+(k+1)+' stints do not add up to the book')})}
let humanPicks=[0,0];while(F.phase==='draft'){const ti=FRX.pickAt(F,F.draft.n);if(F.me2!=null&&ti===F.me2)FRX.swapOwner(F);if(ti===F.me)humanPicks[F.owner]++;FRX.draftPick(F,FRX.cpuChoice(F,ti))}check('draft');
if(humanPicks[0]!==5||humanPicks[1]!==5)note('draft: each owner should have made five picks, made '+humanPicks);
if(coachOf(0).stints.length!==1||coachOf(1).stints.length!==1)note('draft: each owner should have one GM stint');
let met=0,sittings=0;
for(let s=0;s<N;s++){const w0=[coachOf(0).w+coachOf(0).l,coachOf(1).w+coachOf(1).l];
 while(F.phase==='season'){if(FRX.asgDue(F))FRX.asgDone(F,null);const d=F.day,g=F.sched[d],vs=g.some(mm=>FRX.hum(F,mm[0])&&FRX.hum(F,mm[1]));if(vs)met++;
  // player one's sitting
  if(F.owner)FRX.swapOwner(F);if(FRX.played(F))note('day '+d+': player one already played');const turned=FRX.playDay(F,null);sittings++;
  if(vs){if(!turned)note('day '+d+': they met and the day did not turn over')}else{if(turned)note('day '+d+': the day turned over before player two played');if(F.day!==d)note('day '+d+' moved on early');
   if(!FRX.played(F))note('day '+d+': player one not marked as played');FRX.swapOwner(F);if(FRX.played(F))note('day '+d+': player two marked as played before playing');if(!FRX.playDay(F,null))note('day '+d+': did not turn over after both');sittings++}
  if(F.phase==='season'||F.phase==='playoffs')F.teams.forEach(t=>{if(t.w+t.l!==F.day)note('after day '+d+': '+t.n+' has played '+(t.w+t.l)+' of '+F.day)});check('day '+d)}
 const games=F.teams.reduce((a,t)=>a+t.w+t.l,0);if(games!==90)note('season total '+games);
 [0,1].forEach(k=>{const C=coachOf(k),t=F.teams[teamOf(k)];if(C.w+C.l-w0[k]!==15)note('season '+F.season+': player '+(k+1)+' credited with '+(C.w+C.l-w0[k])+' games');const st=C.stints[C.stints.length-1];if(!st.fired&&st.from===F.season&&(st.w!==t.w||st.l!==t.l))note('season '+F.season+': player '+(k+1)+' stint '+st.w+'-'+st.l+' but the side went '+t.w+'-'+t.l)});
 while(F.phase==='playoffs')FRX.poPlay(F,null);if(F.phase!=='off')note('not in the offseason');
 // the offseason, for each of them in turn
 for(let k=0;k<2;k++){if((F.owner||0)!==k)FRX.swapOwner(F);const me=F.teams[F.me];if(F.off.me&&!me.gm)FRX.replaceGM(F,me);F.off.exp.slice().forEach((id,i)=>{if(i%3===2||FRX.resign(F,id,2))FRX.letGo(F,id)});let gd=0;while(me.roster.length<5&&gd++<10){const id=F.fa.slice().sort((a,b)=>FRX.ask(F,a)-FRX.ask(F,b))[0];FRX.sign(F,F.me,id,2)}}
 const why=FRX.canAdvance(F);if(why)note('cannot advance: '+why);else FRX.nextSeason(F);check('season '+(s+1)+' end')}
// a trade between the two of them: offered by one, answered by the other
{if(F.owner)FRX.swapOwner(F);const A=F.teams[F.me],B=F.teams[F.me2],g=A.roster.filter(id=>id!==A.gm).sort((x,y)=>F.con[x].sal-F.con[y].sal)[0],t=B.roster.filter(id=>id!==B.gm).sort((x,y)=>F.con[x].sal-F.con[y].sal)[0];
 const r=FRX.trade(F,F.me2,[g],[t]);if(!r.ok){console.log('  (offer not possible this time: '+r.msg+')')}else{if(!F.prop||F.prop.from!==0)note('the offer was not put on the other desk');if(A.roster.indexOf(g)<0)note('the trade happened before it was answered');
  FRX.swapOwner(F);const res=FRX.answerProp(F,true);if(res!=='DONE')note('the answer did not go through: '+res);else{if(F.teams[P1].roster.indexOf(t)<0||F.teams[P2].roster.indexOf(g)<0)note('the two players did not change sides');if(F.prop)note('the offer is still on the desk')}check('owner trade')}}
console.log(`${N} seasons, two owners (${F.teams[P1].n} and ${F.teams[P2].n}). They met ${met} times; ${sittings} sittings.`);
console.log('player one',JSON.stringify({w:coachOf(0).w,l:coachOf(0).l,fired:coachOf(0).fired,titles:coachOf(0).titles,stints:coachOf(0).stints.length}),'player two',JSON.stringify({w:coachOf(1).w,l:coachOf(1).l,fired:coachOf(1).fired,titles:coachOf(1).titles,stints:coachOf(1).stints.length}));
// and a one-owner league must be untouched by all this
{const G1=FRX.make(2,{inn:3});while(G1.phase==='draft')FRX.draftPick(G1,FRX.cpuChoice(G1,FRX.pickAt(G1,G1.draft.n)));let n=0;while(G1.phase==='season'&&n++<40){if(FRX.asgDue(G1))FRX.asgDone(G1,null);if(!FRX.playDay(G1,null))note('one owner: a day did not turn over')}if(G1.coach.w+G1.coach.l!==15)note('one owner: '+(G1.coach.w+G1.coach.l)+' games credited')}
if(bad.length){console.log('FAILED');bad.slice(0,12).forEach(b=>console.log('  '+b));process.exit(1)}console.log('OK');
