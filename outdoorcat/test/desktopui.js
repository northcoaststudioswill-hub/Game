/* The menus on a desktop screen: at common window sizes every screen keeps its text inside its panel and on screen,
   no line of text lands on another, and the HUD out walking is the small desktop one while menus keep theirs.
   usage: node test/desktopui.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let fails=0;const errs=[];
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
 for(const [w,h] of [[1366,768],[1920,1080],[2560,1440]]){
  const pg=await br.newPage({viewport:{width:w,height:h}});pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc,null,{timeout:120000});
  const r=await pg.evaluate(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();SV.cat={name:'MOCHI',coat:0,collar:0};SV.tutDone=1;SV.stats.trips=5;SV.stats.home=3;SV.introSeen=1;SV.lvl=4;
   for(const k of Object.keys(ITEMS).slice(0,12))__oc.OCF.give(k,3);__oc.OCF.home();
   const X=hx,T=X.getTransform.bind(X);let R=null;const ft=X.fillText;
   X.fillText=function(s,x,y){if(R&&String(s).trim()){const m=T(),k=1/hudS,wd=X.measureText(s).width,al=X.textAlign,bl=X.textBaseline,hh=(+((/([\d.]+)px/.exec(X.font)||[])[1])||9)*.72;
     const x0=al==='center'?x-wd/2:al==='right'?x-wd:x,y0=bl==='top'?y:bl==='bottom'?y-hh:bl==='middle'?y-hh/2:y-hh;
     R.push({s:String(s),x0:(m.a*x0+m.e)*k,y0:(m.d*y0+m.f)*k,x1:(m.a*(x0+wd)+m.e)*k,y1:(m.d*(y0+hh)+m.f)*k})}return ft.apply(this,arguments)};
   const out={};
   const scr={menu:()=>{uiSel=0;state='menu'},settings:()=>{uiSel=0;state='settings'},keys:()=>{keySel=0;state='keys'},cat:()=>catOpen(false),
    tree:()=>__oc.OCF.open('tree'),stash:()=>__oc.OCF.open('stash'),decor:()=>__oc.OCF.open('decor'),deploy:()=>__oc.OCF.open('deploy'),market:()=>__oc.OCF.open('market'),
    pause:()=>{__oc.OCF.home();TODAY='quiet';__oc.OCF.go();__oc.OCF.clear();pauseFrom='raid';uiSel=0;state='pause'}};
   const shellS=new Set(['settings','keys','tree','stash','decor','deploy','market','pause']);
   for(const n in scr){try{scr[n]()}catch(e){out[n]={err:e.message};continue}for(let i=0;i<3;i++)drawHud();uiFade=0;R=[];drawHud();const L=R;R=null;
    const bad=[];for(const t of L){if(t.x0<-1||t.x1>VW+1||t.y0<-1||t.y1>VH+1)bad.push('off screen: '+t.s);
     if(shellS.has(n)&&n!=='pause'&&(t.x0<PX-1||t.x1>PX+301||t.y1>VH-8))bad.push('outside the panel: '+t.s)}
    for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.s===b.s&&Math.abs(a.x0-b.x0)<2&&Math.abs(a.y0-b.y0)<2)continue;
     const ix=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0),iy=Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0);if(ix>2&&iy>2)bad.push('"'+a.s+'" on "'+b.s+'"')}
    out[n]={n:L.length,bad,VH:Math.round(VH)}}
   state='home';__oc.OCF.home();for(let i=0;i<2;i++)drawHud();out.homeVH=Math.round(VH);return out});
  const sz=w+'x'+h;for(const n of Object.keys(r)){if(n==='homeVH')continue;const o=r[n];
   ok(!o.err&&o.n>3&&o.bad.length===0,sz+' '+n+': '+(o.err?o.err:o.n+' lines of text, all inside and none on another'+(o.bad.length?' : '+o.bad.slice(0,3).join(' | '):'')))}
  ok(r.menu.VH===300&&(h<800||r.homeVH>300),sz+': menus keep their size ('+r.menu.VH+' units tall), out walking the HUD is the smaller desktop one ('+r.homeVH+')');
  await pg.close()}
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
