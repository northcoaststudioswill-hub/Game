/* A bot fights the four Guardians (0-3) and Bottie (4) for real, one level below them, or at the levels you give.
   node tests/bosses.mjs [tries=4] [which, e.g. 0,4] [GOOD,FAIR,POOR] [levels, e.g. 7,10,12,14,16 or -] [tag: seconds between tags, 0 = never]
   Each boss is a line; the last one is for a table. Run bosses separately to keep each run short. */
import {open} from '../tools/lab.mjs';import fs from 'fs';
async function go(o={}){const L=await open('boss-'+process.pid,{w:480,h:300,...o});
 await L.ev(`G.ui.say=async()=>{};G.ui.reveal=async()=>{};G.ui.card=async()=>{};G.ui.choice=async()=>0;G.save.d.flags={lit:1,bonded:1,elder:1};G.story.jump&&G.story.jump('free');G.setMode('play');G.wild.off=true;G.wild.clear();G.sky.setHour&&G.sky.setHour(10);
 for(const s of G.DATA.SPECIES){G.save.d.caught[s.id]=1;G.save.d.seen[s.id]=1}
 window.setup=(sp,lv,x,z,yaw=0,extra=[])=>{G.player.unbond&&G.player.bonded&&G.player.unbond();G.save.d.party=[G.party.make(sp,lv),...extra.map(e=>G.party.make(e,lv))];G.save.d.lead=0;G.emit('lead',G.party.lead);G.player.hp=100;G.player.teleport(x,z,yaw)}`);
 await L.step(5);if(await L.ev('G.mode')!=='play')await L.ev(`G.setMode('play')`);return L}

const N=+process.argv[2]||4,only=process.argv[3]?process.argv[3].split(',').map(Number):[0,1,2,3,4],sk=(process.argv[4]||'GOOD,FAIR,POOR').split(','),lv=process.argv[5]&&process.argv[5]!=='-'?process.argv[5].split(',').map(Number):[],tag=+process.argv[6]||0;
const L=await go({w:200,h:140});await L.ev(fs.readFileSync(new URL('./bot.js',import.meta.url),'utf8')+';0');
await L.ev(`G.ui.toast=()=>{};const T=G.battle.TUNE;window.dmgBy={};G.on('hurt',({n})=>{const b=G.battle.guardian;if(b){const k=b.g.sp+' '+b.at;dmgBy[k]=(dmgBy[k]||0)+n}});return 0`);
const mine=[['CUYAPUP','FERNFANG','DRIZZLET'],['CUYAPUP','FERNFANG','DRIZZLET'],['CUYAPUP','ZIPWIG','MAGMOSS'],['CUYAFLARE','TIDESTAG','FERNHOWL'],['CUYAFLARE','AURICORN','TIDESTAG']];
for(const i of only)for(const s of sk){const rs=[];for(let k=0;k<N;k++){try{rs.push(JSON.parse(await L.ev(`const b=G.battle.C.boss.list[${i}],g=b.g;G.save.d.sigils=${i===4}?G.DATA.GUARDIANS.map(q=>q.sigil):[];G.save.d.flags.bottie=0;G.save.d.flags.tries={};G.save.d.flags.dome=1;b.drop();G.battle.C.boss.on=null;
 setup('${mine[i][0]}',${lv[i]||'g.lv-1'},g.x+1,g.z+11,Math.PI,${JSON.stringify(mine[i].slice(1))});while(G.sprouts.list.length<${i>2?12:8})G.sprouts.add(G.sprouts.list.length%6);for(let k=0;k<20;k++)G.step(1/30);
 G.battle.startGuardian(${i});const ph=[];let last=0,t0=G.time;const p0=G.time;const o=Object.assign({},window.${s},{tag:${tag}});let dead=0;const f=()=>{G.player.dead&&(dead=1);};
 const r=runFight(o,()=>{const w=b.w;if(w&&w.phase!==last){last=w.phase;ph.push((G.time-t0).toFixed(0))}return b.isLit()&&!b.on?'WIN':(G.player.hp<=0||G.player.dead)?'LOSE':!b.on?'OUT':0},420);
 const out={r:r.r,t:r.t,ph:ph.join('/'),php:Math.round(G.player.hp),party:G.party.list.map(b=>Math.round(b.hp/G.party.stats(b).hp*100)).join('/'),thr:r.throws,dg:r.dodges,tg:r.tags,sh:b.w&&Math.round(b.w.shield),hp:b.w&&Math.round(b.w.hp/b.w.maxHp*100),li:b.w&&+b.w.light.toFixed(2)};
 for(let k=0;k<150;k++)G.step(1/30);out.clean=[G.battle.active,!!G.battle.guardian,G.battle.C.T.propCount(),G.player.frozen,G.battle.foes.length].join();G.player.hp=100;return JSON.stringify(out)`)))}catch(e){console.log('ERR',e.message.slice(0,300));break}}
 const w=rs.filter(r=>r.r==='WIN').length;console.log(i,s,'level',lv[i]||'-1','tag',tag||'never','win',w+'/'+rs.length,'mean t',(rs.reduce((x,r)=>x+r.t,0)/rs.length).toFixed(0),'t',rs.map(r=>r.t).join(','));for(const r of rs)console.log('   ',JSON.stringify(r))}
console.log(await L.ev('JSON.stringify(dmgBy)'));console.log(L.errs.slice(0,6));await L.close();
