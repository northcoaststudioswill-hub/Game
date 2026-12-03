/* TRAINING extras and the endings: trial HUD, pause menu, frame data, recording the dummy, and every ending drawn once. */
const {chromium}=require('playwright');const path=require('path');
const out='/tmp/lanternbay-shots';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
const K=async(k,w)=>{await p.keyboard.down(k);await p.waitForTimeout(90);await p.keyboard.up(k);await p.waitForTimeout(w||300)};
const shot=n=>p.screenshot({path:out+'/tr_'+n+'.png'});
await p.evaluate(()=>{const L=__lb;L.fight('kael','edric','cinder',{mode:'train',skip:1})});await p.waitForTimeout(600);
await K('Enter',400);await shot('pause');console.log('pause items:',await p.evaluate(()=>pauseItems().map(x=>x[0]).join(' | ')));
for(let i=0;i<4;i++)await K('s',150);await K('d',300);console.log('trial on:',await p.evaluate(()=>JSON.stringify(FT.trial)+' '+pauseItems().map(x=>x[0]).pop()));await K('Enter',500);await shot('trial');
await K('Enter',300);await K('s',150);await K('k',400);await shot('movelist');await K('j',400);await shot('framedata');await K('k',300);
await K('s',150);await K('s',150);await K('k',300);console.log('recording:',await p.evaluate(()=>!!FT.tape+' mode '+FT.f[1].ctl.mode));
await p.keyboard.down('d');await p.waitForTimeout(700);await p.keyboard.up('d');for(let i=0;i<6;i++){await K('j',200)}await shot('recording');await p.waitForTimeout(5200);
console.log('playback:',await p.evaluate(()=>{const c=FT.f[1].ctl;return 'mode '+c.mode+' frames '+(c.tape&&c.tape.length)+' presses '+(c.tape||[]).filter(i=>i.x).length+' dummy state '+FT.f[1].st}));await p.waitForTimeout(1500);await shot('playback');
console.log('dummy moved while playing back:',await p.evaluate(()=>{const x0=FT.f[1].x;return new Promise(r=>setTimeout(()=>r(Math.abs(FT.f[1].x-x0)>1||FT.f[1].st!=='idle'),1500))}));
/* endings */
const ids=await p.evaluate(()=>__lb.CH.concat(BOSS).map(c=>c.id));const bad=[];
for(const id of ids){const r=await p.evaluate(id=>{const L=__lb;G.mode='arcade';G.p[0].ch=CHX[id];G.arc={list:['x'],i:1,lvl:1};go('ending');G.t=30;const E=END[id];return{has:!!E,lines:E?wrapPx(E[1],VW-56,2).length:0}},id);
 await p.waitForTimeout(120);if(!r.has||r.lines>9)bad.push(id+' '+JSON.stringify(r));if(['will','bibi','ruby','vexa','mort','byron'].includes(id)){await p.waitForTimeout(250);await shot('end_'+id)}}
console.log('endings drawn:',ids.length,'problems:',bad.join(', ')||'none');
console.log('ERR',errs.join('\n---\n'));await b.close()})();
