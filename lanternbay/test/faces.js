/* Faces and model sheets.  node test/faces.js [out dir] [faces|models|all]
   faces: one row of fighters per named face.  models: everyone from the front, side and back in a few states, to look for clipping. */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(900);
const out=process.argv[2]||'/tmp/lanternbay-faces',what=process.argv[3]||'all';require('fs').mkdirSync(out,{recursive:true});
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
const info=await p.evaluate(()=>({ids:Object.keys(__lb.CHX),per:Object.values(__lb.CHX).map(c=>c.per),fx:Object.keys(FX)}));
ok(info.per.every(x=>x),'everyone has a temperament ('+info.ids.length+' fighters)');
if(what!=='models'){const cast=['will','bibi','mama','gasguy','bottie','louie','merv','algo'];
 for(const fx of info.fx){await p.evaluate(a=>__lb.lineup(a[0],'hall',{yaw:.2,eye:[0,17,92],tgt:[0,13,0],f:{fx:a[1],nowpn:1}}),[cast,fx]);await p.waitForTimeout(350);await p.screenshot({path:out+'/face_'+fx+'.png',clip:{x:0,y:190,width:1280,height:300}})}}
if(what!=='faces'){const ids=info.ids;
 for(let g=0;g*6<ids.length;g++){const six=ids.slice(g*6,g*6+6);
  for(const[nm,o]of[['front',{yaw:.3}],['side',{yaw:1.5708}],['back',{yaw:3.3}],['guard',{yaw:.9,f:{guard:true}}],['down',{yaw:.6,s:'down',t:1}],['win',{yaw:.2,s:'win',t:1}]]){
   await p.evaluate(a=>__lb.lineup(a[0],'hall',Object.assign({eye:[0,22,84],tgt:[0,10,0]},a[1])),[six,o]);await p.waitForTimeout(nm==='front'?700:450);await p.screenshot({path:out+'/m'+g+'_'+nm+'.png',clip:{x:0,y:130,width:1280,height:420}})}}}
/* every fighter's win, taunt, lose and walk-in pose works out to real numbers, and the temperaments that have their own use them */
const pose=await p.evaluate(()=>{let bad=[],own=0;for(const id in __lb.CHX)for(const st of['win','taunt','lose','intro','idle'])for(const T of[.1,.5,1.2]){const f={id:'T',ch:__lb.CHX[id],st,t:T,x:0,z:0,yaw:0},S={t:3.3+T,seed:1,sp:0,ph:0},P=fPose(f,S);
  if(Object.values(P).some(v=>!isFinite(v)))bad.push(id+':'+st);if(st!=='intro'&&st!=='idle'&&T===.5&&persPose({},f,S,st,T))own++}return{bad,own}});
ok(pose.bad.length===0&&pose.own>=40,'poses: no bad numbers across 44 fighters x 5 states; '+pose.own+' win, taunt and lose poses come from temperament '+pose.bad.slice(0,4).join());
/* in a fight: the right face at the right moment */
const live=await p.evaluate(()=>{const L=__lb,r={};window.__hold=1;L.fight('will','bibi','hall',{mode:'cpu',skip:1});const[a,v]=L.FT.f;a.ctl={type:'dummy',mode:0};v.ctl={type:'dummy',mode:0};a.x=-6;v.x=6;L.step(1/60,5);
 const S=f=>L.ANIM.get(f.id)||{t:0,seed:0},nm=f=>faceName(f,S(f),f===a?v:a);
 r.idle=[nm(a),nm(v)];resolveHit(a,v,{d:8,lv:'M',push:40},{x:a.x,z:a.z,melee:true});r.hit=[nm(a),nm(v),v.st];L.step(1/60,36);r.after=[nm(a),nm(v),v.st];L.step(1/60,90);r.later=[nm(a),nm(v)];
 v.st='super';v.t=.2;r.sup=nm(a);v.st='idle';a.hp=10;r.low=nm(a);a.hp=a.max;v.st='stag';r.stag=nm(v);v.st='ko';v.hp=0;r.ko=[nm(a),nm(v)];window.__hold=0;return r});
console.log('  '+JSON.stringify(live));
ok(live.idle[0]==='calm'&&live.hit[1]==='hurt'&&live.hit[0]==='happy','Will lands one: he grins, Bibi winces');
ok(live.after[1]==='mad'&&live.later[1]==='calm'&&live.later[0]==='calm','Bibi glares for a second after, then both settle');
ok(live.sup==='shock'&&live.low==='worry'&&live.stag==='dizzy'&&live.ko[1]==='ko'&&live.ko[0]==='happy','shock at a super, sweat at low health, stars when staggered, X eyes on a KO');
ok(errs.length===0,'no page errors'+(errs.length?': '+errs.slice(0,3).join(' || '):''));await b.close()})();
