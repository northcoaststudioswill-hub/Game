/* Who is where, and what they do with their hands there. Tables only: life.js reads them. docs/LIVING.md B1, B2, B4, B5.
   PLACES key -> [x,z,yaw,{h: hips this high (a seat), near: [x,z] where you stand before you sit, deck: 1 the floor is a deck, lift, act}]
   DAYS id -> c => [[hour, key, act, opts],...]  from hour 0 on. key: a place, 'in:<house>' (gone in), 'on:<track>' (a line walked by the clock, then opts.then), 'away', or a function (c) => [x,z,yaw].
     opts: item · v speed · put 1: a long way, so once nobody looks they are simply there · cyc [[key|0,act,seconds,item],...] round and round · then [key,act,opts] when the track is done
   c: {day, odd, n Sigils, q number of the quest step, ended, dome (still up), shut (and nobody gets in), cot [x,z] the cottage door or null, sd first day of the step 'stone', rd Ranger's day of four, gas, scout, seat(id), tub (the ask is done: evenings in it), D save.d.life} */
import {HOUSES} from './town-models.js';import {lazy,pool,nap,angler} from './life-river.js';import {heightAt} from '../core/height.js';
const PI=Math.PI,to=(x,z,a,b)=>Math.atan2(a-x,b-z);
export const QUESTS=['wake','berries','starter','meadow','first','bond','home','plot','town','stone','sigils','king','bottie','end','free'];
/* seats round a middle: name, angle, radius, height, how far in front you stand first */
const ring=(cx,cz,a,r,h,f)=>{const x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;return[x,z,a+PI,{h,near:[cx+Math.sin(a)*(r+f),cz+Math.cos(a)*(r+f)]}]};
/* a point beside something that stands turned: its own x and z, and where to look (0: the way it faces) */
const by=([X,Z,Y],x,z,f=0,o)=>[X+x*Math.cos(Y)+z*Math.sin(Y),Z-x*Math.sin(Y)+z*Math.cos(Y),Y+f,o],near=(P,x,z)=>by(P,x,z).slice(0,2);
const VAN=[266.6,61.2,2.62],CAMP1=[118,145,.4],CAMP2=[67,-32,-.9],YUK=[-337.5,-22.5,-.52],COURT=[177.2,-262.4,1.2];
export const PLACES={
 /* Sunkeep */
 stand:[9,-34,-PI/2],mugs:[15.2,-48.6,2.45],bed1:[16.5,-37.4,PI/2],bed2:[20.2,-40.9,0],bed3:[20.5,-36.6,-PI/2],avenue1:[5.7,-34.75,-PI/2],avenue2:[-5.6,-32.6,2.6],moon:[8.3,-29.6,2.29],
 fireA:[...ring(13.2,-22,-2.2,2.92,.57,1.23)],fireB:[...ring(13.2,-22,2.2,2.92,.57,1.23)],fireC:[...ring(13.2,-22,.75,2.92,.57,1.23)],fireD:[...ring(13.2,-22,-.75,2.92,.57,1.23)],firebed:[9.2,-26,.9],
 chair:[16.6,-50.36,-.7,{h:.54,near:[15.6,-49.3]}],parsley:[18.4,-40.52,.06],pipes:[15.2,-49.2,2.4],lunch:[7.2,-35.6,PI/2],loaf:[7.3,-33,2.2],tea:[7.2,-37.2,PI/2],eastgate:[52,-60,-1.6],
 /* Lantern Town */
 rocker:[-182.7,75.95,0,{h:.55,deck:1,near:[-182.7,78.5]}],count:[-188,78,.35],benchA:ring(-186,102,.95,7.5,.56,-1.1),benchB:ring(-186,102,2.35,7.5,.56,-1.1),benchC:ring(-186,102,3.95,7.5,.56,-1.1),benchD:ring(-186,102,5.35,7.5,.56,-1.1),
 stall:[-178,90,0,{lift:.45}],story:[-189.6,98.4,to(-189.6,98.4,-191.5,96.7)],chalk:[-188.2,95.4,2.6],
 lodge:[-206.4,97.4,PI/2],post:[-200,96,PI/2],chop:[-212.4,105.6,to(-212.4,105.6,-213.6,106.2)],
 oven:[-173.4,77,0],counter:[-169.2,76.7,0],front:[-169.2,78.9,PI],doorstep:[-173.4,76.2,0,{h:.22,near:[-173.4,77.2]}],tray:[-169.2,78.6,PI],
 wick:[-201.2,113.8,to(-201.2,113.8,-203.8,116)],hatline:[-163.2,103.6,2.9],hatstep:[-166.17,109.61,-1.22,{h:.22,near:[-167.1,109.95]}],hatwait:[-169.4,110.6,-1.9],
 gymfloor:[-165,87.5,-1.6],gymstare:[-167,79.6,to(-167,79.6,-169.2,77.7)],sale:[-164.4,96.6,to(-164.4,96.6,-163.3,97.6)],door:[-162.6,94.9,PI/2-.12],
 /* the Shore */
 mama:[-330,-15,.4],shells:[-333,-12.6,2],shade:[-330.5,-18.03,.4,{h:.07,near:[-329.7,-16.6]}],yukon:by(YUK,0,-3.3),surf1:[-336,-5,-1.7],surf2:[-340,-24,-1.5],shoreRock:[-314.6,-31.4,-1.4],
 /* the woods, the Hollow road, the Meadow */
 woods:[10,215,-PI/2],stump:[13.5,212.7,-1.5,{h:.56,near:[12.3,212.7]}],signpost:[13.5,215.8,-PI/2,{h:.06,near:[12.3,215.8]}],signask:[12.3,215.6,to(12.3,215.6,13.8,215.8)],
 camp1:by(CAMP1,.75,1.35,-2.7),bed1h:by(CAMP1,1.55,.05,-PI/2,{set:1,near:near(CAMP1,1.2,1.6)}),camp2:by(CAMP2,.75,1.35,-2.7),bed2e:by(CAMP2,1.55,.05,-PI/2,{set:1,near:near(CAMP2,1.2,1.6)}),tent:[17.3,158.5,-.84],
 van:[262,62,-1],vanside:[263.4,64,2.29],sill0:by(VAN,1.17,-1.12,PI/2,{h:.55,near:near(VAN,3.1,-.6)}),sill1:by(VAN,1.17,-2.08,PI/2,{h:.55,near:near(VAN,3.4,-2.1)}),bonnet:by(VAN,0,3.45,PI),under:by(VAN,.62,.2,PI/2,{set:1,near:near(VAN,2.6,.2)}),grill:by(VAN,1.5,-5.5,-.72),lake:[229.05,117,-PI/2],
 /* the Rocky River (life-river.js) */
 pool:[-78.35,-62.6,-PI/2],carpool:[-78.1,-65.3,-1.6],poolshade:[-75.7,-64.2,-1.2,{h:.07,near:[-74.6,-63.4]}],peg1:[-77.1,-61.4,-1.75],peg2:[-76.5,-57.6,-1.5],peg3:[-76.8,-53.6,-1.3],
 /* the Gloom */
 throne:[178,-262,1.2],speech:[178.5,-261.2,to(178.5,-261.2,181,-260.2)],guard:[179.2,-257.4,1.2],helmet1:by(COURT,1.15,.66,.25,{h:.28,near:near(COURT,1.2,1.7)}),helmet2:by(COURT,-1.2,.66,-.2,{h:.28,near:near(COURT,-1.25,1.7)})};
for(const k of['fireA','fireB','fireC','fireD'])PLACES[k][3].near={fireA:[9.9,-24.4],fireB:[16.5,-24.4],fireC:[16.5,-19.6],fireD:[9.9,-19.6]}[k];
/* supper: twelve chairs. table11 is the empty one at the west end, for Will (docs/LIVING.md B4) */
export const TABLE=[-186,109.4];for(let i=0;i<12;i++){const n=i<5,x=i<10?-2.3+(i%5)*1.15:i===10?3.55:-3.55,z=i<10?(n?-.98:.98):0;PLACES['table'+i]=[TABLE[0]+x,TABLE[1]+z,i<10?(n?0:PI):i===10?-PI/2:PI/2,{h:.48,near:[TABLE[0]+x*(i<10?1:1.22),TABLE[1]+z*(i<10?1.75:1)]}]}
export const SEATS=['fireA','fireB','fireC','fireD','benchA','benchB','benchC','benchD',...Array.from({length:12},(_,i)=>'table'+i),'sill0','sill1'];
/* the front doors */
export const DOORS={};for(const h of HOUSES){const s=Math.sin(h.yaw),c=Math.cos(h.yaw),w=h.d/2+(h.porch?h.porch+.8:.85);DOORS[h.id]=[h.x+w*s,h.z+w*c,h.yaw+PI,h.porch?[h.x+(h.d/2+.4)*s,h.z+(h.d/2+.4)*c]:[h.x+(h.d/2+.35)*s,h.z+(h.d/2+.35)*c]]}
/* scouting: something is always near where Scout lies */
export const NOTES=[[14.5,151,1.55],[-306,-30.5,-1.9],[299,-28,2.6]];
/* flat out on the warm rock: x, z, and how high its top is over the ground there (terrain-rocky.js, SOFA) */
const WARM=[-75.7,-70.15],warm=()=>{const s=typeof window!=='undefined'&&window.G&&window.G.world.rocky,y=s&&s.sofa&&s.sofa.y;return[WARM[0],WARM[1],PI*.5,{set:1,lift:y?y-heightAt(...WARM):1.2,near:[-73.2,-70.4]},'warmrock']};
/* one bad view a day, if you have been there */
export const VIEWS=[['MEADOW',84,103,-1.3],['TOWN',0,0,0,'benchB'],['SHORE',-371,-68,-1.7],['SQUIRE',1,247,.35],['BASE',12,40,-2.98],['WASTES',301,22,2.1]];
/* when it rains: [key, act, item]. null: they stay out in it */
export const RAIN={ERIN:c=>['awning','sip','mug'],MARCUS:c=>['awning2',''],ELDER:c=>['rocker','rock'],PIP:c=>['stall','serve'],RANGER:null,KISS:null,DEREK:c=>['sill0','sip','mug'],MAMA:c=>['mama','soak'],RUBY:c=>['in:yukon',''],BIBI:null,GUARD:null,GVIR:null,SCOUT:c=>['in:tent',''],BAKER:c=>['eaves','carry','tray'],LAMPER:null,HATS:c=>['in:sprout',''],GYM:c=>['in:gym',''],SAV:c=>['saleroof','umbrella','sign'],GASGUY:null};
PLACES.saleroof=[-165.2,97.4,-1.1];PLACES.awning=[13.1,-34.6,-PI/2];PLACES.awning2=[13.1,-33.1,-PI/2];PLACES.eaves=[-171.2,76.6,0];
const HOME={ERIN:'',MARCUS:'chair',ELDER:'in:elder',PIP:'in:round',RANGER:'in:ranger',BAKER:'in:baker',LAMPER:'in:west',HATS:'in:sprout',GYM:'in:gym',SAV:'away'};
export const HOUSE_OF=id=>HOME[id]&&HOME[id].startsWith('in:')?HOME[id].slice(3):null;
const supper=(c,id,B,home)=>{/* the evening block becomes the table */const k=c.seat&&c.seat(id);if(!k)return B;const out=[],late0=id==='LAMPER'?20.15:0;for(const b of B)if(b[0]<18.6)out.push(b);const far=id==='DEREK'||id==='MARCUS'||id==='MAMA'||id==='RUBY'||id==='ERIN'||id==='KISS'||id==='GASGUY'||id==='BIBI'||id==='GUARD'||id==='GVIR'?1:0;out.push([late0||(far?18.6:18.9),'table'+k,'sip',{cyc:[[0,'sip',9,'sandwich'],[0,'talk',3],[0,'sip',7,'mug'],[0,'laugh',2.5]],put:far}]);const late=B.filter(b=>b[0]>21.6);out.push([21.5,...(late.length&&late[0][0]<21.9?late.shift().slice(1):home)]);return out.concat(late)};
/* Erin's two blocks: your six newest beds and plots, one after the other, and her own old ones while you have none. home/garden.js answers these places. She digs or waters, then she points at it, or wipes her forehead */
const round=k=>{const L=[];for(let i=0;i<6;i++)L.push(i%2?[k+i,'water',17,'can']:[k+i,'tend',18],[k+i,i%3===2?'wipe':'point',i%3===2?2:2.6]);return L};
/* ---- the day of each ---- */
export const DAYS={
 ERIN:c=>{const bed=c.cot?['in:cottage','']:['firebed','sleep'];return supper(c,'ERIN',[[0,...bed],[6,'stand','sip',{item:'mugs'}],[6.7,'mugs','sip',{item:'mugs',arrive:'give'}],[7.5,'bedg0','tend',{cyc:round('bedg')}],
   [11.5,'stand','serve'],[14,'avenueg0','tend',{cyc:round('avenueg'),arrive:'plant'}],[17,'moon','sit'],[18.6,'fireA','sip',{item:'mug'}],[22.5,...bed]],[...bed,{put:1}])},
 MARCUS:c=>{const st=c.q>=9,away=st&&!c.odd,was=st&&c.odd&&c.sd<c.day,B=was?[[0,'in:van',''],[8.4,'eastgate','',{put:1}],[9.6,'pipes','chop',{item:'pipe'}]]:[[0,'chair','doze'],[9,'parsley','pee'],[9.25,'pipes','chop',{item:'pipe'}]];
  if(away){B.pop();B.push([9.5,'vanside','point',{put:1,cyc:[[0,'',9],[0,'point',3],[0,'kickit',2],[0,'',7],[0,'laugh',2]]}],[18.5,c.tub?'tub1':'sill1',c.tub?'':'sip',{cyc:c.tub?[[0,'',14],[0,'laugh',2.5]]:[[0,'sip',12,'mug'],[0,'laugh',3],[0,'dab',2]]}],[26,'in:van',''])}
  else{B.push([12,'lunch','sip',{item:'sandwich'}],[13.5,c=>c.site()||PLACES.loaf,'',{cyc:[[0,'',8],[0,'point',2.6],[0,'lean',12],[0,'point',2.6]]}]);if(lazy(c))B.push([14.1,'peg1','point',{put:1,cyc:[['peg1','point',3],['peg2','write',8,'book'],['peg2','',3],['peg3','kickit',2.4],['peg3','point',3],['peg1','write',7,'book'],['peg1','laugh',2.5],['peg1','lean',6]]}],[16.2,'loaf','lean',{put:1}]);if(c.odd)B.push([16.4,'on:dogs','leash',{v:2.5,item:'lead',then:['fireD','lean',{}]}]);else B.push([17,'loaf','lean']);B.push([c.odd?18.75:18.6,'fireD','sip',{item:'mug',cyc:[[0,'sip',14,'mug'],[0,'talk',3],[0,'laugh',2],[0,'',5]]}],[23.5,'chair','doze'])}
  const S=supper(c,'MARCUS',B,away?['in:van','',{put:1}]:['chair','doze',{put:1}]);return S.map(b=>b[0]===26?[23.95,b[1],b[2],b[3]]:b)},
 ELDER:c=>supper(c,'ELDER',[[0,'in:elder',''],[6.5,'rocker','rock',{cyc:[[0,'rock',14],[0,'sip',9,'mug']]}],[9,'count','count'],[12,'rocker','doze'],[14,'benchC','talk',{cyc:[[0,'talk',4],[0,'',2],[0,'laugh',2],[0,'talk',5]]}],[17,'count','straighten',{cyc:[[0,'straighten',2],[0,'',14]]}],[19.5,'rocker','rock'],[21.5,'in:elder','']],['in:elder','']),
 PIP:c=>supper(c,'PIP',[[0,'in:round',''],[6.5,'stall','serve'],[14,'story','sit',{ground:1}],[15.5,'stall','serve'],[20,'chalk','tend'],[21,'in:round','']],['in:round','']),
 RANGER:c=>{const home=[21.5,'in:ranger',''],B=[
   [[0,'in:ranger',''],[6.5,'post','sip',{item:'mug'}],[7,'on:shoreOut','',{then:['shoreRock','sip',{item:'mug'}]}],[11.2,'on:shoreBack','',{then:['post','salute',{}]}],[17,'chop','chop',{item:'axe'}],[18.5,'benchC','sip',{item:'mug'}],home],
   [[0,'in:ranger',''],[6.5,'post','sip',{item:'mug'}],[7.4,'on:toCamp1','',{then:['camp1','sip',{item:'mug'}]}],[18,'camp1','sit',{item:'mug'}],[21.5,'bed1h','sleep']],
   [[0,'bed1h','sleep'],[6,'camp1','sip',{item:'mug'}],[6.6,'on:toTea','',{then:['tea','sip',{item:'mug'}]}],[12,'on:toCamp2','',{then:['camp2','sip',{item:'mug'}]}],[18,'camp2','sit',{item:'mug'}],[21.5,'bed2e','sleep']],
   [[0,'bed2e','sleep'],[6,'camp2','sip',{item:'mug'}],[6.6,'on:toLodge','',{then:['post','salute',{}]}],[17,'chop','chop',{item:'axe'}],[18.5,'benchC','sip',{item:'mug'}],home]][c.rd];return c.rd%3?B:supper(c,'RANGER',B,['in:ranger',''])},
 /* the rose is part of him: nothing else in his hands */
 KISS:c=>supper(c,'KISS',[[0,'signpost','doze'],[7,'woods',''],[19,'stump','',{cyc:[[0,'',11],[0,'offer',3.4],[0,'droop',2]]}],[22,'signpost','doze']],['signpost','doze',{put:1}]),
 DEREK:c=>supper(c,'DEREK',[[0,'sill0','sip',{cyc:[[0,'sip',11,'mug'],[0,'torch',3,'torch'],[0,'laugh',2],[0,'',5]]}],[2,'in:van',''],[5.5,'van','stretch',{cyc:[[0,'stretch',4],[0,'',3],[0,'kickit',2],[0,'',5]]}],[6.5,angler(c)?'pool':'lake','fish',{item:'pipe',put:angler(c)?1:0}],[9,'bonnet','engine',{put:angler(c)?1:0,cyc:[[0,'engine',11,'pipe'],[0,'wipe',1.7],[0,'knead',9],[0,'kickit',1],[0,'',3]]}],[12,'sill0','sip',{item:'sandwich'}],[13,c.odd?'under':'van',c.odd?'under':'',{item:c.odd?'pipe':null,cyc:c.odd?null:[[0,'',10],[0,'kickit',2],[0,'chop',12,'pipe'],[0,'wipe',2]]}],
   [17,c.n>1?'grill':'van',c.n>1?'serve':'',{}],[18.5,c.tub?'tub0':'sill0',c.tub?'':'sip',{cyc:c.tub?[[0,'',12],[0,'sip',8,'mug']]:[[0,'sip',11,'mug'],[0,'torch',3,'torch'],[0,'laugh',2],[0,'',5]]}]],['sill0','sip',{put:1,item:'mug'}]),
 MAMA:c=>supper(c,'MAMA',[[0,'in:yukon',''],[4,'surf1','carry',{baby:1,cyc:[['surf1','',4],['surf2','',4]],v:.9}],[6,'mama','sip',{item:'mug',baby:1}],...(pool(c)?[[10,'poolshade','doze',{put:1}],[12,'shade','doze',{baby:1,put:1}]]:[[10,'shells','tend'],[12,'shade','doze',{baby:1}]]),[14.5,'mama','',{cyc:[[0,'',9],[0,'point',2.6],[0,'wipe',2],[0,'sip',8,'mug']]}],[18,'yukon','carry',{baby:1,cyc:[['yukon','carry',9,'crate'],['shade','tend',6],['yukon','carry',7,'bag']]}],[20,'in:yukon','']],['in:yukon','',{put:1}]),
 RUBY:c=>supper(c,'RUBY',[[0,'in:yukon',''],[4,'carried',''],[10,pool(c)?'carpool':'play','',{item:'toycar',put:pool(c)?1:0}],[12,'carried','',{put:1}],[14.5,'play','',{item:'toycar'}],[18,'carried',''],[20,'in:yukon','']],['in:yukon','',{put:1}]),
 BIBI:c=>c.auri?[[0,'throne','']]:supper(c,'BIBI',[[0,'throne','chart'],[21,'speech','talk',{cyc:[[0,'talk',6],[0,'',2],[0,'point',2.6]]}],[23,'throne','chart']],['throne','chart',{put:1}]),
 /* while nobody gets in, both stand outside the shut gate. Once it opens the King's Servant stands behind the King at night. When the dome is gone Ben Gvir still guards the gate, by day */
 GUARD:c=>c.dome?c.shut?[[0,'gate2','',{put:1}]]:[[0,'guard','',{put:1}],[6,'gate2','',{put:1}],[20,'guard','',{put:1}]]:supper(c,'GUARD',[[0,'helmet1','',{put:1}]],['helmet1','',{put:1}]),
 GVIR:c=>c.dome?[[0,'gate','',{put:1,item:'megaphone'}]]:supper(c,'GVIR',[[0,'helmet2','',{put:1}],[8,'gate','',{put:1,item:'megaphone'}],[18,'helmet2','',{put:1}]],['helmet2','',{put:1}]),
 SCOUT:c=>c.q<6?[[0,'away','']]:[[0,'in:tent',''],[6,c=>c.scout,'lie',{item:'book',put:1}],[18.3,'tent','write',{item:'book',put:1}],[22,'in:tent','']],
 BAKER:c=>supper(c,'BAKER',[[0,'in:baker',''],[6,'oven','carry',{cyc:[['oven','carry',5,'tray'],['front','serve',4]]}],[7,'counter','knead'],[12,'on:square','carry',{v:.9,item:'tray',then:['counter','knead',{}]}],[13,'doorstep','doze'],[15,'counter','knead'],[17.5,'counter','lean'],[18.6,'in:baker','']],['in:baker','']),
 LAMPER:c=>supper(c,'LAMPER',[[0,'in:west',''],[6,'on:lampsOff','',{item:'pole',then:['in:west','',{}]}],[12,'benchA','doze'],[16,'wick','polish'],[17.4,'on:lampsOn','',{item:'pole',then:['benchA','sip',{item:'mug'}]}],[20.2,'benchA','sip',{item:'mug'}],[23,'in:west','']],['benchA','sip',{item:'mug'}]),
 HATS:c=>c.n<1?[[0,'in:sprout','']]:supper(c,'HATS',[[0,'in:sprout',''],[8,'hatline','straighten',{cyc:[[0,'straighten',2.4],[0,'',1.2]]}],[9.5,'hatstep','knit',{item:'needles'}],[13,'hatwait','knit',{item:'needles'}],[17,'hatstep','knit',{item:'needles'}],[19.5,'in:sprout','']],['in:sprout','']),
 GYM:c=>c.n<2?[[0,'away',''],[7,'on:shoreRun','',{v:4.2,loop:1,then:['away','',{}]}],...(nap(c)?[[10,warm,'sleep',{put:1}],[15.6,'away','']]:[[10,'away','',{run:1}]]),[16,'on:shoreRun','',{v:4.2,loop:1}],[19,'away','',{run:1}]]:supper(c,'GYM',[[0,'in:gym',''],[6.5,'on:homeRun','',{v:4.2,then:['gymfloor','stretch',{}]}],...(nap(c)?[[10,warm,'sleep',{put:1}]]:[[10,'gymfloor','pushup',{cyc:[[0,'pushup',12],[0,'stretch',3],[0,'',3]]}],[12,'gymstare','wipe',{cyc:[[0,'',8],[0,'wipe',2],[0,'stretch',3]]}]]),[13.5,'gymfloor','pushup',{item:'',put:1,cyc:[[0,'pushup',10],[0,'droop',4],[0,'stretch',3]]}],[16.6,'on:evenRun','',{v:4.2,then:['gymfloor','droop',{}]}],[19.6,'in:gym','']],['in:gym','']),
 SAV:c=>!c.D.mom.savbeam?[[0,'away','']]:supper(c,'SAV',[[0,'away',''],[9,'sale','straighten',{cyc:[[0,'straighten',2.4],[0,'',7],[0,'point',2.6],[0,'offer',2.6]]}],[12,'benchD','sip',{item:'bag'}],[13,'door','polish',{cyc:[[0,'polish',24,'brush'],[0,'water',9,'can'],[0,'stretch',3]]}],[16,'sale','wipe',{cyc:[[0,'',8],[0,'point',2.6],[0,'shrug',2]]}],[18,'benchD','guitar',{item:'guitar'}],[21.5,'away','']],['away','']),
 GASGUY:c=>c.q<9||!c.gas?[[0,'away','']]:supper(c,'GASGUY',[[0,c=>c.gas,'tired',{put:1,cyc:[[0,'tired',16],[0,'shrug',2],[0,'thumbdown',2.4],[0,'',6]]}]],[c=>c.gas,'tired',{put:1}])};
/* every second supper once the story is over King Bibi comes too, with both his men. Nobody asked him */
export const ROYAL={BIBI:10,GVIR:4,GUARD:9},royal=c=>c.ended&&!c.auri&&c.day%8===0;
/* who sits down to supper, in this order of coming; eight at most */
export function guests(c){if(royal(c))return['ERIN','MARCUS','BAKER','MAMA','RUBY','BIBI','GVIR','GUARD'];const L=[];if(c.ended)L.push('KISS','GASGUY');if(c.n>=3)L.push('MARCUS','DEREK','MAMA','RUBY');L.push('ERIN');const near=['BAKER','ELDER','LAMPER','PIP',...(c.n>=1?['HATS']:[]),...(c.n>=2?['GYM','SAV']:[]),'RANGER'];const s=(c.day*3)%near.length;/* the cook always sits */L.push('BAKER');for(let i=0;i<near.length;i++){const k=near[(i+s)%near.length];if(!L.includes(k))L.push(k)}return L.filter(k=>(k!=='RANGER'||c.rd%3===0)&&(k!=='SAV'||c.D.mom.savbeam)&&(k!=='GASGUY'||c.gas)).slice(0,8)}
export const CHAIRS=[1,6,3,8,2,7,0,9,4,5,10];
/* the ending: who comes, in this order. Where they stand is in life-ending.js */
export const LAST=['ERIN','MARCUS','ELDER','PIP','RANGER','MAMA','RUBY','DEREK','SCOUT','KISS','BAKER'];
