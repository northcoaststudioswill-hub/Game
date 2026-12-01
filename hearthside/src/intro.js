/* =====================================================================
   THE OPENING: a tour of the street as it is now, shot by shot, in the
   same live 3D and captions as the Sprouts TV cutscenes.
   ===================================================================== */
let introBeep=-1;
const DOGROW=t=>DOGS.slice(1).forEach((d,i)=>{const x=16+i*.95,z=-2.6+(i%2)*.4,slow=d.id==='diesel',lazy=d.id==='cheech';
 c3Dog(slow?x-1.2+Math.min(1.2,t*.15):x,z,lazy?-.4:.2+Math.sin(t*2+i)*.4,{col:d.col,col2:d.col2,band:d.band,s:d.s,sit:lazy||d.id==='prince',up:d.id==='prince'?.45:lazy?-.3:.15,walk:slow?t*.35:0})});
CUTS.opening=()=>[
 {cap:['',"Hearthside Street. One Lantern, one block, the whole crew."],env:'dawn',titleCard:1,cam:t=>[-36+t*4.6,8.5,13,-30+t*4.6,1,-6,52]},
 {cap:['ERIN',"Morning, Will. Coffee's on. Louie already had his."],env:'dawn',cam:t=>[3.4+Math.sin(t*.3)*.4,1.8,.4,2.3,1.05,-4.4,44],stage:t=>{c3Person(2,-4.5,0,Object.assign({},C3ERIN,{up:.1}));c3Dog(3,-4,-.4,{sit:1,up:.35,band:DOGS[0].band})}},
 {cap:['',"Louie has opinions about you. He'll be sharing them."],env:'dawn',cam:t=>[3.4-t*.04,1.05,-1.5,3.1,.72,-4,42],stage:t=>{c3Dog(3.1,-4,0,{sit:1,up:.35+Math.sin(t*.8)*.05,band:DOGS[0].band})}},
 {cap:['',"Will makes games. Lately, also a meme coin. It's going great. It's going fine."],sc:'in:home',cam:t=>[8+t*.05,1.7,2.9,6.4,1.1,.6,44],stage:deskStage},
 {cap:['MARCUS',"BRO. Six dogs, one truck. I supervise."],env:'day',noTruck:1,cam:t=>[20.6-t*.15,1.6,1.4,19.4,1,-4.2,50],stage:t=>{drawTruck(TRUCK[0],TRUCK[1],0,false,0);c3Person(18.6,-4.4,.3,Object.assign({},C3MARC,{arm:Math.sin(t*3)*.4+.6}));DOGROW(t)}},
 {cap:['',"PRINCE, who allows it. CHEECH, who is very relaxed. DIESEL, who is on his way."],env:'day',noTruck:1,cam:t=>[19+t*.25,.9,1.2,19.5,.5,-2.4,44],stage:t=>{drawTruck(TRUCK[0],TRUCK[1],0,false,0);c3Person(18.6,-4.4,.3,Object.assign({},C3MARC));DOGROW(t)}},
 {cap:['',"Marcus is a plumber with a lot of business ideas. Mostly he FaceTimes. You'll mostly listen."],env:'day',noTruck:1,cam:t=>[TRUCK[0]+3.2,1.6,-1.2,TRUCK[0]-.8,1.2,-4.6,44],stage:t=>{drawTruck(TRUCK[0],TRUCK[1],0,false,0);c3Person(TRUCK[0]-1.5,-3.9,.5,Object.assign({},C3MARC,{arm:1.2,up:.15}));c3Glow(TRUCK[0]-1.25,1.45,-3.55,.18,'#80c8ff',.8)}},
 {cap:['DEREK',"I drive the van. That's my whole part."],env:'day',cam:t=>[VAN[0]+2.6-t*.1,1.6,VAN[1]+5.6,VAN[0]-.6,1,VAN[1]+.5,46],van:2},
 {cap:['SAV',"Yo. You good? For real? ...I'm Sav. I sell houses. I make music on the side. That's the whole thing about me."],env:'day',cam:t=>[-28.6+t*.1,1.7,1.6,-30.6,1.05,-3,44],stage:t=>{c3Person(-30.4,-2.9,.2,Object.assign({},LOOK.SAV,{arm:.25,up:.08}))}},
 {cap:['',"Ranger lives by the woods. Thornback sleeps by the Lantern. Nobody remembers who asked him to."],env:'gold',cam:t=>[5.4-t*.2,3,16.4,5,1.3,10,52],stage:t=>{c3Person(LANTERN[0]+.2,11.4,2.6,Object.assign({},C3RANG,{up:.1}))}},
 {cap:['MAMA',"I DID NOT SEE YOU!!"],env:'day',cam:t=>[0,2.2,6.4,6,1.1,1,50],stage:t=>{const k=smooth(0,4,t);drawYukon(lerp(17,3.4,k),1,1.5708,k<1);const b=(t*1.8)|0;if(k<1&&b!==introBeep){introBeep=b;snd(1250,.2,0,'square',.03)}}},
 {cap:['',"Mama and Ruby come by sometimes. Mama has been up since four. Ruby says NO NAP. Louie hides."],env:'day',cam:t=>[.2,1.4,5.6,2.4,.8,2.6,46],stage:t=>{drawYukon(3.4,1,1.5708,false);c3Person(1.4,2.7,.3,Object.assign({},LOOK.MAMA,{up:.05}));
  c3Person(2.5+Math.sin(t*2.4)*.5,3.3,Math.cos(t*2.4)>0?1.5708:-1.5708,Object.assign({},LOOK.RUBY,{walk:t,arm:Math.abs(Math.sin(t*5))}));c3Dog(4.6,3.9,-2.4,{sit:1,up:-.2,band:DOGS[0].band})}},
 {cap:['MARCUS',"And when it's late, bro... see one, send one."],env:'night',cam:t=>[VAN[0]+3.2-t*.08,2,VAN[1]+6.6,VAN[0]-.6,1,VAN[1]+.8,40],van:1,rip:.9,vanHit:.6},
 {cap:['ERIN',"Show them the light, Will. Welcome home."],env:'dusk',cam:t=>{const a=1.3+t*.06;return[LANTERN[0]+Math.cos(a)*9,3.4,LANTERN[1]+Math.sin(a)*9,LANTERN[0],2.2,LANTERN[1],52]},
  stage:t=>{c3Person(LANTERN[0]-.9,LANTERN[1]+2.4,2.8,Object.assign({},WILL_LOOK,{up:.3}));c3Person(LANTERN[0]+.6,LANTERN[1]+2.5,3.5,Object.assign({},C3ERIN,{up:.3}));c3Dog(LANTERN[0]-.1,LANTERN[1]+3.2,3.14,{sit:1,up:.3,band:DOGS[0].band});
   for(let k=0;k<8;k++){const a=k*.8+.4,rr=3.6+(k%3)*.5;c3Sprout(LANTERN[0]+Math.cos(a)*rr,LANTERN[1]+Math.sin(a)*rr*.7,k,{ang:Math.atan2(-Math.cos(a),-Math.sin(a)),hop:Math.abs(Math.sin(t*5+k*1.3))*.15})}}}];
/* the name over the first shot, Sprouts TV style */
function introTitle(t){if(t>4.5)return;const al=t<.6?t/.6:t>3.6?Math.max(0,(4.5-t)/.9):1;g.globalAlpha=al;const T='HEARTHSIDE',sc=1.4,wT=tw(T,5)*sc;let cx=Math.round((W-wT)/2);
 for(let i=0;i<T.length;i++){const k=Math.max(0,Math.min(1,(t-.2-i*.08)/.35)),y=Math.round(-40+(H*.16+40)*k);if(k>0){g.save();g.translate(cx,y);g.scale(sc,sc);text(T[i],1.5,1.5,5,'#281408',null);text(T[i],0,0,5,'#f8e060','#783010');g.restore()}cx+=tw(T[i],5)*sc}
 if(t>1.4)ctext('A SPROUTS TV STORY',Math.round(H*.16)+42,2,'#fff8e0','#181020');g.globalAlpha=1;}
