/* Plays the real build with real key presses, frame-stepped, and checks the whole loop:
   missions at home -> out the gate -> search -> fight -> get home -> turn in -> learn a skill -> decorate
   -> get knocked out -> night. usage: node test/play.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;
 pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});pg.on('pageerror',e=>errs.push('PAGEERROR '+e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForTimeout(500);
 const ok=(c,msg)=>{console.log((c?'  ok  ':'  FAIL ')+msg);if(!c)fails++};
 await pg.evaluate(()=>{window.__hold=true;const o=__oc,K=o.KEYS,F=o.OCF;localStorage.clear();F.reset();
  window.T={
   step:n=>o.step(1/60,n||1),
   tap:(code,n)=>{K[code]=true;o.step(1/60,2);K[code]=false;o.step(1/60,n||4)},
   keys:(dx,dy)=>{K.KeyA=dx<-.3;K.KeyD=dx>.3;K.KeyW=dy<-.3;K.KeyS=dy>.3},
   walk:(x,y,r,max)=>{for(let i=0;i<(max||900);i++){const dx=x-o.C.x,dy=y-o.C.y;if(Math.hypot(dx,dy)<(r||6)){T.keys(0,0);return true}T.keys(dx,dy);o.step(1/60,1)}T.keys(0,0);return false},
   talkAll:()=>{let g=0;while(state==='talk'&&g++<40)T.tap('KeyZ',10)}}});
 const ev=f=>pg.evaluate(f),st=()=>pg.evaluate(()=>__oc.OCF.state());
 console.log('HOME');
 await ev(()=>{state='title';T.tap('KeyZ');T.tap('KeyZ');});ok((await st()).state==='cat','first start: title, the menu, NEW CAT -> the cat screen');
 const cs=await ev(()=>{T.tap('KeyZ');document.getElementById('catname').value='Mochi';document.getElementById('catname').dispatchEvent(new Event('input'));document.getElementById('catname').blur();
  T.tap('KeyS');T.tap('KeyD');T.tap('KeyD');T.tap('KeyS');T.tap('KeyD');T.tap('KeyS');T.tap('KeyD');T.tap('KeyS');T.tap('KeyZ');return{state,cat:__oc.SV().cat}});
 ok(cs.state==='home'&&cs.cat.name==='MOCHI'&&cs.cat.coat===2&&cs.cat.collar===1&&cs.cat.girl===true,'named her, picked a coat and collar: '+JSON.stringify(cs.cat));
 const ln=await ev(()=>{__oc.OCF.talk('WILL');const p=talkPages.join(' ');state='home';return p});ok(/There she goes/.test(ln),'Will says: '+ln.slice(0,40));
 await ev(()=>{T.walk(132,84,8);T.tap('KeyZ')});ok((await st()).state==='talk','walk to Will, A talks');
 await ev(()=>T.talkAll());let s=await st();ok(s.state==='home'&&s.m.WILL==='0g:0','Will gives COME HOME ('+s.m.WILL+')');
 await ev(()=>{for(const w of['ERIN','LOUIE','MARCUS','CROW']){__oc.OCF.talk(w);T.talkAll()}});s=await st();ok(['WILL','ERIN','LOUIE','MARCUS','CROW'].every(w=>s.m[w].includes('g'))&&s.m.OPIE==='0:0','all five missions given, nobody under the porch yet '+JSON.stringify(s.m));
 await ev(()=>{T.walk(160,240,8);T.tap('KeyZ')});ok((await st()).state==='deploy','walk to the gate -> head out screen');
 console.log('OUTSIDE');
 await ev(()=>{T.tap('KeyZ')});s=await st();ok(s.state==='raid'&&s.run.foes>30,'raid starts, '+s.run.foes+' animals out');
 /* the trash can by Marcus's house */
 const can=await ev(()=>{const c=CITY.spots.can;return{x:c.x,y:c.y,id:c.id}});
 await ev(()=>{__oc.OCF.clear()});
 const reached=await pg.evaluate(c=>{const s=[[0,26],[26,0],[-26,0],[0,-26]].map(o=>[c.x+o[0],c.y+o[1]]).find(p=>!mapBlocked(CITY,p[0],p[1],6));__oc.OCF.tp(s[0],s[1]);return T.walk(c.x,c.y,15,400)},can);ok(reached,'walked to a trash can at '+can.x+','+can.y);
 await ev(()=>{__oc.KEYS.KeyZ=true;T.step(120);__oc.KEYS.KeyZ=false;T.step(60)});s=await st();ok(s.run.pack.length>0,'held A to search: carrying '+JSON.stringify(s.run.pack));
 /* fight a squirrel, then an alley cat */
 await ev(()=>{__oc.OCF.foe('alleycat',__oc.C.x+30,__oc.C.y-20,{al:true,aw:1})});
 const fight=await ev(()=>{let n=0;const hp0=__oc.C.hp;while(__oc.RUN().foes.length&&n++<1500&&!__oc.C.down){const e=__oc.RUN().foes[0];const d=Math.hypot(e.x-__oc.C.x,e.y-__oc.C.y);
   if(e.st==='wind'&&n%2)__oc.KEYS.ShiftLeft=true;else __oc.KEYS.ShiftLeft=false;T.keys(e.x-__oc.C.x,e.y-__oc.C.y);__oc.KEYS.KeyZ=d<26&&n%6<2;T.step(1)}
  __oc.KEYS.KeyZ=false;__oc.KEYS.ShiftLeft=false;T.keys(0,0);return{frames:n,lost:hp0-__oc.C.hp,down:__oc.C.down}});
 s=await st();ok(s.run.kills===1&&!fight.down,'beat an alley cat in '+(fight.frames/60).toFixed(1)+'s, lost '+fight.lost+' hp');
 await ev(()=>T.step(60));
 /* go home */
 const home=await ev(()=>{const y=__oc.C.y;__oc.OCF.tp(CITY.home.x+30,CITY.home.y+40);__oc.RUN().leftHome=true;T.walk(CITY.home.x,CITY.home.y,6);T.step(60*5);return state});
 s=await st();ok(home==='win','stood on HOME -> extracted ('+home+'), stash '+JSON.stringify(s.stash));
 ok(s.m.WILL==='0g:1','COME HOME counted');
 await ev(()=>{T.step(50);T.tap('KeyZ')});ok((await st()).state==='home','A -> back in the yard');
 await ev(()=>{__oc.OCF.talk('WILL');T.talkAll()});s=await st();ok(s.m.WILL.startsWith('1')&&(await ev(()=>!!__oc.SV().deco.owned.bed)),'Will pays out: mission 2 next, bed owned');
 console.log('SKILLS / YARD');
 await ev(()=>{__oc.OCF.lvl(3);T.walk(92,70,8);T.tap('KeyZ')});ok((await st()).state==='tree','scratching post opens the tree');
 await ev(()=>{T.tap('KeyZ');T.tap('KeyS');T.tap('KeyZ')});s=await st();ok(s.skills.includes('sharp')&&s.skills.includes('pstrike')&&s.pts===0,'bought SHARP CLAWS then POUNCE STRIKE, points left '+s.pts);
 await ev(()=>{T.tap('KeyS');T.tap('KeyZ')});s=await st();ok(!s.skills.includes('hiss'),'cannot buy without points');
 await ev(()=>{T.tap('KeyX');__oc.OCF.open('decor');uiSel=DECOR.findIndex(d=>d.id==='bed');T.tap('KeyZ')});ok((await st()).state==='place','toy box: pick the bed -> placing');
 await ev(()=>{T.walk(200,160,6);T.tap('KeyZ')});const placed=await ev(()=>__oc.SV().deco.placed.length);ok(placed===1,'bed placed in the yard');
 console.log('KNOCKOUT / NIGHT');
 await ev(()=>{state='home';__oc.OCF.go();__oc.OCF.clear();__oc.OCF.pack('tuna');__oc.OCF.pack('spoon');__oc.OCF.foe('dog',__oc.C.x+40,__oc.C.y-10,{al:true,aw:1,pers:'guard'});T.step(60*14)});
 s=await st();ok(s.state==='over'&&!s.stash.spoon,'the dog wins if you stand still: knocked out, spoon not in stash');
 await ev(()=>{T.tap('KeyZ')});ok((await st()).state==='home','wake up at home');
 await ev(()=>{__oc.OCF.go();__oc.OCF.clear();__oc.OCF.time(271);__oc.OCF.tp(CITY.home.x-300,CITY.home.y+60);T.step(60*40)});s=await st();ok(s.run&&s.run.foes>=2,'night: '+(s.run?s.run.foes:0)+' raccoons climbed out and are hunting');
 console.log('THE PORCH / FAVORS');
 const op=await ev(()=>{state='home';__oc.OCF.go();__oc.OCF.clear();__oc.OCF.time(300);__oc.RUN().leftHome=true;__oc.OCF.tp(CITY.home.x,CITY.home.y);T.step(60*5);const won=state;T.step(50);T.tap('KeyZ');
  const there=homeTargets().some(t=>t.who==='OPIE'),name=mis('OPIE').n;__oc.OCF.talk('OPIE');T.talkAll();return{won,there,name,m:__oc.SV().m.OPIE}});
 ok(op.won==='win'&&op.there&&op.m.given,'home after dark: an opossum moved in under the porch and asked for '+op.name);
 const fv=await ev(()=>{const S=__oc.SV();S.m.WILL.ix=3;S.m.WILL.given=false;const m=mis('WILL');__oc.OCF.talk('WILL');T.talkAll();__oc.OCF.give(m.it,m.num);const xp=S.xp+S.lvl*1000;__oc.OCF.talk('WILL');T.talkAll();
  return{fav:m.fav,it:m.it,num:m.num,ix:S.m.WILL.ix,more:!!mis('WILL'),gained:(S.xp+S.lvl*1000)>xp}});
 ok(fv.fav&&fv.ix===4&&fv.more&&fv.gained,'after his three missions Will asks favors: '+fv.num+' '+fv.it+', paid, and there is another');
 /* soak: mash everything for two minutes of game time */
 const soak=await ev(()=>{__oc.OCF.learn('hiss');__oc.OCF.learn('trap');__oc.OCF.give('rope',4);state='home';__oc.OCF.go();const keys=['KeyZ','KeyX','KeyC','KeyV','ShiftLeft','KeyW','KeyA','KeyS','KeyD'];let trips=0;
  for(let i=0;i<60*150;i++){if(i%20===0)for(const k of keys)__oc.KEYS[k]=Math.random()<.4;T.step(1);if(state==='over'||state==='win'){__oc.KEYS.KeyZ=true;T.step(60);__oc.KEYS.KeyZ=false;T.step(2);trips++;__oc.OCF.go()}}
  for(const k of keys)__oc.KEYS[k]=false;return{trips,state}});
 ok(true,'soak: 150s of button mashing, '+soak.trips+' trips ended, state '+soak.state);
 console.log(errs.length?'ERRORS:\n'+[...new Set(errs)].slice(0,12).join('\n'):'no console errors');
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails||errs.length?1:0)})();
