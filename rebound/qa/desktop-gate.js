// Desktop + Xbox controller start-up (no keyboard/mouse input is sent):
// gate without a controller, the waking press only wakes, New Game's reload asks for "any button"
// with the world frozen, and that press doesn't leak into the game.
const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const W=+(process.env.W||1366), H=+(process.env.H||768);
 const p=await b.newPage({viewport:{width:W,height:H}}); await require('./cdn.js')(p);
 p.on('pageerror',e=>console.log('PAGEERROR',e.message));
 await p.addInitScript(()=>{ window.__pads=[null,null,null,null]; navigator.getGamepads=()=>window.__pads; });
 const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
 const plug=()=>p.evaluate(()=>{ const pad={id:'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e)',index:0,connected:true,mapping:'standard',timestamp:1,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),vibrationActuator:{playEffect:()=>Promise.resolve('complete')}}; window.__pads[0]=pad; window.__pad=pad; });
 const press=async(i)=>{ await p.evaluate(i=>{window.__pad.buttons[i].pressed=true;window.__pad.buttons[i].value=1;},i); await p.waitForTimeout(150); await p.evaluate(i=>{window.__pad.buttons[i].pressed=false;window.__pad.buttons[i].value=0;},i).catch(()=>{}); await p.waitForTimeout(250); };
 const gated=()=>p.evaluate(()=>document.body.classList.contains('gated'));
 await p.goto('http://localhost:8123/index.html'); await p.waitForTimeout(3500);
 ok(await gated() && /Grab a controller/i.test(await p.textContent('#gate h1')), 'no controller: the "Grab a controller" gate is up');
 await plug(); await press(0); // browsers reveal a pad on its first press
 ok(!(await gated()) && await p.evaluate(()=>game.state==='menu'), 'first press clears the gate and stays on the title menu (it only wakes the pad)');
 await press(0); await p.waitForTimeout(3500); // New Game -> reload with #new; the pad is hidden again
 ok(await gated() && /Press any button/i.test(await p.textContent('#gate h1')), 'after New Game reload: "Press any button", not "Grab a controller"');
 const t0=await p.evaluate(()=>game.playTime); await p.waitForTimeout(800); const t1=await p.evaluate(()=>game.playTime);
 ok(t1===t0, 'the world is frozen while the gate is up');
 await plug(); const y0=await p.evaluate(()=>game.player.pos.y); await press(0); await p.waitForTimeout(400);
 const s=await p.evaluate(()=>({g:document.body.classList.contains('gated'), dlg:document.body.classList.contains('dlg-open'), vy:game.player.vel.y, y:game.player.pos.y, combo:game.combo.list.join(',')}));
 ok(!s.g && s.dlg && !/Jump/.test(s.combo), `the waking press neither jumps nor skips the intro (dialogue open ${s.dlg}, combo "${s.combo}")`);
 await press(0); await p.waitForTimeout(300);
 ok(await p.evaluate(()=>document.querySelector('#dText').textContent.length>0), 'the next A press advances the intro dialogue');
 // a viewer or in-app browser that ignores the reload: New Game must still start, in place
 await p.goto('about:blank'); await p.goto('http://localhost:8123/index.html'); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ localStorage.clear(); sessionStorage.clear(); }); await p.reload(); await p.waitForTimeout(3000); // title screen, no save
 await plug(); await press(0); await p.evaluate(()=>{ game._reload=()=>{}; });
 await press(0); await p.waitForTimeout(1500); const early=await p.evaluate(()=>game.state);
 await p.waitForTimeout(3200);
 const f=await p.evaluate(()=>({st:game.state, dlg:document.body.classList.contains('dlg-open'), menu:document.querySelector('#menu').classList.contains('on')}));
 ok(early==='menu' && f.st==='play' && f.dlg && !f.menu, `New Game with the reload ignored still starts after a moment (state ${early} -> ${f.st}, intro open ${f.dlg})`);
 await b.close();
})();
