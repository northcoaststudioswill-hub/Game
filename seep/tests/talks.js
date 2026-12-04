/* THE SEEP: every talk script reaches an end. Prints '<n> talks; bad: []'. Run: node tests/talks.js */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
const p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>errs.push('PE '+e.message));await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(1000);
await p.evaluate(()=>{SEATS=[{dev:'kb',prof:0}];SCR=null;newRun('erin');MODE='explore';for(const f of['intro','act2','act3','act4'])setF(f);for(const id of Object.keys(HEROES))if(!G.roster[id])try{joinRoster(id)}catch(e){};enterArea('hearth',0,60);G.pend=[];DLG=null;MODE='explore'});
const ks=await p.evaluate(()=>Object.keys(TALK).filter(k=>/^(slip_|cart_|stair_loop|bt_|note|lamp_1|oracle_pre|led|sliver|mbay_post|slip_mbay)/.test(k)));const bad=[];
for(const k of ks){await p.evaluate(k=>{DLG=null;MODE='explore';runTalk(k)},k);let n=0;for(;n<80;n++){const m=await p.evaluate(()=>{if(MODE!=='dialog')return 0;if(DLG&&DLG.line)DLG.ch=999;return 1});if(!m)break;await p.keyboard.press('Enter');await p.waitForTimeout(60)}
 const e=await p.evaluate(()=>window.__err);if(n>=80||e)bad.push(k+':'+n+':'+e);await p.evaluate(()=>{NPCS=NPCS.filter(a=>!(a.npc&&a.npc.id==='gs'))})}
console.log(ks.length,'talks; bad:',JSON.stringify(bad),errs.join('\n'));await b.close()})();
