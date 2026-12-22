/* profiles, settings, collection, records, credits. node menus.js <outdir> */
const {chromium}=require('playwright');const OUT=process.argv[2]||__dirname;
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[],fails=[];
const ok=(c,m)=>{if(!c)fails.push(m);console.log((c?'ok   ':'FAIL ')+m)};
for(const [nm,w,h] of [['phone',430,932],['desk',1440,900],['land',932,430]]){
 const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1});await ctx.addInitScript(()=>{window.__onboard=1});
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(nm+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(nm+': '+m.text())});
 await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(1200);
 const S=()=>p.evaluate(()=>__ls.G.s),k=async(key,n=1)=>{for(let i=0;i<n;i++){await p.keyboard.press(key);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await p.waitForTimeout(30)}};
 const shot=async s=>{await p.waitForTimeout(350);await p.screenshot({path:`${OUT}/m-${nm}-${s}.png`})};
 ok(await S()==='welcome',nm+' first launch shows welcome');await shot('welcome');
 await k('Enter');ok(await S()==='name',nm+' make profile -> name');
 await p.keyboard.type('will 64');await shot('name');
 ok(await p.evaluate(()=>__ls.G.nm.t)==='WILL 64',nm+' typed name (Z/X are letters here)');
 await k('Backspace');await k('Enter');ok(await S()==='avatar',nm+' name -> avatar');
 await k('ArrowRight',2);await shot('avatar');await k('KeyZ');ok(await S()==='title',nm+' avatar -> title');
 const pf=await p.evaluate(()=>JSON.parse(localStorage.getItem('lightswarm64-profiles')));ok(pf.list[0].name==='WILL 6'&&pf.list.length===1,nm+' profile saved '+pf.list[0].name+' av '+pf.list[0].av);
 await shot('title');
 /* earn something on this profile, then make a second one */
 await p.evaluate(()=>{const s=__ls.SV();s.seeds=777;s.seen=1;s.stat.winsAt={hollow:1};store()});
 const ti=async name=>{await p.evaluate(n=>{__ls.G.mi=TM2.indexOf(n)},name);await k('Enter')};
 await ti('PROFILES');ok(await S()==='profiles',nm+' title -> profiles');
 await k('ArrowDown');await k('Enter');ok(await S()==='name',nm+' + new profile');await p.keyboard.type('ben');await k('Enter');await k('KeyZ');
 ok(await p.evaluate(()=>PF.list.length===2&&curP().name==='BEN'&&__ls.SV().seeds===0),nm+' second profile has a fresh save');
 await ti('PROFILES');await shot('profiles');await k('ArrowUp');await k('Enter');
 ok(await p.evaluate(()=>curP().name==='WILL 6'&&__ls.SV().seeds===777),nm+' switching back loads the first save');
 /* manage: rename + delete BEN */
 await ti('PROFILES');await p.evaluate(()=>{__ls.G.pfi=1});await k('KeyC');ok(await S()==='pmanage',nm+' SUPER key -> manage');await shot('pmanage');
 await p.evaluate(()=>{__ls.G.pmi=1});await k('KeyZ');await p.keyboard.type('X');await k('Enter');ok(await p.evaluate(()=>PF.list[1].name==='BENX'),nm+' rename');
 await p.evaluate(()=>{__ls.G.pmi=3});await k('KeyZ');ok(await S()==='confirm',nm+' delete asks first');await shot('confirm');await k('KeyZ');ok(await p.evaluate(()=>PF.list.length===2),nm+' default answer is NO');
 await p.evaluate(()=>{__ls.G.pmi=3});await k('KeyZ');await k('ArrowRight');await k('KeyZ');ok(await p.evaluate(()=>PF.list.length===1&&!localStorage.getItem('lightswarm-v1:'+'x')&&__ls.G.s==='profiles'),nm+' deleted');
 await p.evaluate(()=>{__ls.G.pfi=0});await k('KeyC');await p.evaluate(()=>{__ls.G.pmi=3});await k('KeyZ');ok(await S()==='pmanage',nm+' cannot delete the last profile');await k('KeyX');await k('KeyX');
 if(await S()==='profiles')await k('Enter');
 /* settings: every tab, change values */
 await ti('SETTINGS');ok(await S()==='settings',nm+' settings');
 for(let t=0;t<5;t++){await shot('set'+t);const n=await p.evaluate(()=>SETS()[__ls.G.st.tab].length);for(let i=0;i<n;i++)await k('ArrowDown');await k('KeyC')}
 await p.evaluate(()=>{__ls.G.st={tab:1,i:0}});await k('ArrowLeft');ok(await p.evaluate(()=>opt('shake')===1),nm+' shake FULL -> LOW');
 await p.evaluate(()=>{__ls.G.st={tab:0,i:0}});await k('ArrowLeft',3);ok(await p.evaluate(()=>__ls.SV().vol===4),nm+' volume down 3');
 await p.evaluate(()=>{__ls.G.st={tab:2,i:0}});await k('ArrowLeft');ok(await p.evaluate(()=>opt('diff')===0),nm+' difficulty CHILL');
 await p.evaluate(()=>{__ls.G.st={tab:1,i:5}});await k('KeyZ');ok(await p.evaluate(()=>opt('fps')===1),nm+' fps on');
 await p.reload();await p.waitForTimeout(1000);ok(await p.evaluate(()=>opt('shake')===1&&opt('diff')===0&&__ls.SV().vol===4&&curP().name==='WILL 6'&&__ls.G.s==='title'),nm+' settings + profile survive reload');
 /* collection, records, credits */
 await ti('COLLECTION');ok(await S()==='codex',nm+' collection');await p.evaluate(()=>{const id=CODEX()[2];__ls.SV().met={[id]:1};__ls.G.cx.i=2});await shot('codex');
 await p.evaluate(()=>{__ls.G.cx.i=Math.max(0,CODEX().indexOf('STONESQUIRE'))});await shot('codex-boss');await k('KeyC');await shot('codex-keepers');ok(await p.evaluate(()=>CODEX().length),nm+' codex size '+await p.evaluate(()=>CODEX().length));await k('KeyX');
 await ti('RECORDS');await shot('records');await k('KeyX');await ti('CREDITS');await shot('credits');await k('KeyX');ok(await S()==='title',nm+' back to title');
 /* settings from pause: field behind, then back to pause */
 await ti('START EXPEDITION');await k('KeyZ');await k('KeyZ');await p.waitForTimeout(2500);await shot('play-fps');await k('Escape');ok(await S()==='pause',nm+' pause');await shot('pause');
 await k('ArrowDown');await k('KeyZ');ok(await S()==='settings',nm+' settings from pause');await shot('set-pause');await k('KeyX');ok(await S()==='pause',nm+' back to pause');await k('Escape');ok(await S()==='play',nm+' resume');
 await ctx.close()}
console.log('ERRORS',errs.length);errs.slice(0,8).forEach(e=>console.log(e));console.log('FAILS',fails.length);await b.close()})();
