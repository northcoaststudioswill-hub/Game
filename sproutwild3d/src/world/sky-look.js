/* All the colours of the sky: by hour, by region, by story mood. */
import {THREE} from '../core/kit.js';
const c=s=>new THREE.Color(s);
/* hour, zenith, middle, horizon, sun/moon light, its strength, light from above, light from below, its strength, cloud lit, cloud shade, glow round the sun, glow strength */
const K=[
 [0,   '#0f1c4c','#1d3676','#31549a','#b4ccff',1.3,'#8ca4f4','#5464a0',1.85,'#5a78b8','#26396e','#8fb4ff',.12],
 [4.4, '#152456','#2a4488','#4a6cb0','#b4ccff',1.1,'#8ca2ec','#58669a',1.8,'#6c88c4','#2c4078','#9ab8ff',.14],
 [5.4, '#2c4c9c','#8c86c8','#f0a890','#ffc8a0',.45,'#b0b0e8','#746c8c',1.95,'#ffc0a8','#6c62a0','#ff9860',.75],
 [6.3, '#3f78cc','#9cc0e8','#ffcf96','#ffc27c',1.7,'#c4d0f4','#98886c',1.55,'#fff0d0','#b49cc4','#ffa850',.8],
 [8,   '#2f86e0','#7cc0f4','#d4ecf4','#ffe6b8',2.35,'#cfe4ff','#8c9c60',1.42,'#ffffff','#a8c0e4','#ffe0a0',.35],
 [12,  '#1f78dc','#62b2f4','#c4e6f8','#fff4d8',2.6,'#d4eaff','#94a868',1.36,'#ffffff','#a4c4ec','#fff0c8',.22],
 [16,  '#2a7cd8','#78b8ec','#e4e8dc','#ffe8b4',2.5,'#d0e2fc','#98a060',1.3,'#fffaf0','#a8b8dc','#ffd890',.36],
 [18.2,'#3c70c0','#c8a8b4','#ffc278','#ffb060',2.2,'#c8c4ec','#a08868',1.4,'#ffe2b0','#a884ac','#ff9038',.95],
 [19.3,'#34499c','#a870a8','#ff8c5c','#ff8a58',1.1,'#b0a4e0','#886880',1.7,'#ffa880','#6a4c94','#ff6430',1],
 [20.2,'#1e2e72','#4a4a98','#a8709c','#a0a8f0',.45,'#a8a4ec','#706898',2.35,'#a07cb0','#363a78','#d070a0',.4],
 [21.3,'#12215a','#223c80','#3c5ca4','#b4ccff',1.15,'#8ca4f4','#5464a0',1.85,'#5e7cbc','#28396e','#8fb4ff',.14]]
 .map(r=>({h:r[0],zen:c(r[1]),mid:c(r[2]),hor:c(r[3]),sun:c(r[4]),si:r[5],top:c(r[6]),bot:c(r[7]),hi:r[8],cl:c(r[9]),cs:c(r[10]),glow:c(r[11]),gi:r[12]}));
export const blank=()=>({zen:c(0),mid:c(0),hor:c(0),sun:c(0),si:0,top:c(0),bot:c(0),hi:0,cl:c(0),cs:c(0),glow:c(0),gi:0});
export function atHour(h,o){let i=K.length-1;while(i>0&&K[i].h>h)i--;const a=K[i],b=K[(i+1)%K.length];let s=(b.h+(b.h<=a.h?24:0))-a.h,k=(h-a.h)/s;k=k*k*(3-2*k)*.5+k*.5;
 for(const n of['zen','mid','hor','sun','top','bot','cl','cs','glow'])o[n].copy(a[n]).lerp(b[n],k);for(const n of['si','hi','gi'])o[n]=a[n]+(b[n]-a[n])*k;return o}
/* fog: colour, how much of it, near, far (share of the view distance), mist by the ground; sun and sky: tint, sky colour, its amount; cover: clouds; sat: colour strength */
const R=(fog,fk,near,far,mist,sun,si,top,hi,sky,sk,cover,clear=.2,sat=1)=>({fog:c(fog),fk,near,far,mist,sun:c(sun),si,top:c(top),hi,sky:c(sky),sk,cover,clear,sat});
export const LOOK={
 BASE:  R('#ffe6bc',.28,45,1.15,.1,'#fff6e4',1,'#ffffff',1,'#ffffff',0,.42,.22,1.04),
 MEADOW:R('#d6f0d0',.22,45,1.15,.12,'#fffbe8',1.02,'#ffffff',1,'#ffffff',0,.4,.22,1.05),
 TOWN:  R('#ffdcb4',.3,40,1.05,.14,'#ffeed4',1,'#fff8f0',1,'#ffe8d0',.08,.45,.2,1.03),
 SQUIRE:R('#a4d8b4',.42,26,.9,.24,'#f4ffe0',.94,'#e4ffe8',.98,'#c0e8d8',.12,.45,.15,1.02),
 HOLLOW:R('#93bd8c',.5,18,.78,.34,'#ecffd0',.88,'#dcf4d4',.98,'#b4d8b8',.2,.6,.12,1),
 WASTES:R('#ffc47c',.62,24,.82,.2,'#ffd8a4',1.05,'#ffdcc0',.96,'#ffb878',.36,.34,.18,1.05),
 SHORE: R('#e4f4ee',.5,14,.8,.42,'#fff8ec',.96,'#e8fcff',1.05,'#c8ecf4',.2,.55,.18,1),
 PEAK:  R('#d8ecff',.4,70,1.5,.02,'#f4f8ff',1.08,'#e4f0ff',1.08,'#a8d0ff',.14,.5,.34,1),
 GLOOM: R('#9474d0',.84,14,.62,.3,'#c4b0ff',.62,'#c4b0ff',1.5,'#5a3c9c',.85,.8,.12,.96),
 GLOOM2:R('#d4bcf4',.42,30,.95,.2,'#fff0f4',.96,'#f4e8ff',1.02,'#d0bcf4',.18,.42,.2,1.05)};
/* the nearer two of the haze's three colours (the third is the horizon): near, middle, how much of them */
const HAZE={BASE:['#e6eda8','#86bede',.75],MEADOW:['#d6f09a','#78bcdc',.8],TOWN:['#ffd894','#b0a8e4',.7],SQUIRE:['#b4dc90','#78b4bc',.72],HOLLOW:['#b4bc68','#62a89c',.76],WASTES:['#b84c28','#e87c94',.92],SHORE:['#f8d8a0','#84d0b8',.74],PEAK:['#dceaff','#94b8f0',.62],GLOOM:['#7c50cc','#68a0d4',.95],GLOOM2:['#e8c4e0','#a0b0e8',.62]};
for(const k in LOOK){const h=HAZE[k];LOOK[k].hn=c(h[0]);LOOK[k].hm=c(h[1]);LOOK[k].hk=h[2]}
/* story moods sit on top of the region: same shape */
export const MOODS={
 dark:    R('#3c3470',.85,8,.45,.4,'#8c88e0',.35,'#8c90e0',.85,'#2c2860',.8,.8,.1,.8),
 guardian:R('#7c5cc0',.55,20,.7,.3,'#ffdcc8',.85,'#d0c0ff',1.02,'#5a4aa0',.5,.75,.14,1.06),
 bottie:  R('#b0483c',.7,16,.6,.3,'#ffb090',.8,'#e0b0c0',1.02,'#6c2c48',.68,.9,.14,1.02),
 memory:  R('#ffdc9c',.7,8,.5,.35,'#ffe0a0',1.05,'#ffe8c4',1.1,'#ffd898',.6,.3,.1,.8),
 hope:    R('#ffeab4',.55,20,.9,.25,'#fff0c4',1.02,'#fff4dc',1.02,'#ffe4b0',.35,.3,.2,1.04)};
for(const k in MOODS){MOODS[k].hn=MOODS[k].fog;MOODS[k].hm=MOODS[k].fog;MOODS[k].hk=.2}
MOODS.lit=MOODS.hope;MOODS.boss=MOODS.guardian;MOODS.gloom=LOOK.GLOOM;
/* falling and floating things. v: drift; f: flutter; s: size; st: stretch; sp: spin; bl: blink; a: brightness; add: 1 glows; box: size of the cloud of them round the camera */
export const FALL={
 rain:  {n:1,  v:[1.5,-21,.6],f:0,  s:.022,st:36,sp:0,bl:0,a:.62,add:.35,c1:'#cfe4ff',c2:'#a8ccf8',box:[20,13,20]},
 snow:  {n:.9, v:[1.4,-1.7,.7],f:.5,s:.085,st:1, sp:0,bl:0,a:.95,add:0,  c1:'#ffffff',c2:'#e4f0ff',box:[18,11,18]},
 embers:{n:.45,v:[2.2,1.5,-.8],f:.7,s:.085,st:1, sp:0,bl:.5,a:1.2,add:.55,c1:'#ff9a20',c2:'#ff4a10',box:[22,10,22]},
 breeze:{n:.14,v:[5.2,-.7,1.6],f:1.1,s:.17, st:.5,sp:1,bl:0,a:1,  add:0,  c1:'#9cd860',c2:'#ffd0dc',box:[26,9,26]},
 mist:  {n:.05,v:[.7,.02,.2],f:.5,s:4.6,st:.45,sp:0,bl:0,a:.13,add:0,  c1:'#f0f8ff',c2:'#dcecf4',box:[60,9,60]},
 pollen:{n:.13,v:[.35,.08,.2],f:.6,s:.06,st:1, sp:0,bl:.4,a:.75,add:.6, c1:'#fff4c0',c2:'#ffffff',box:[24,9,24]},
 fire:  {n:.13,v:[.12,.05,.1],f:1.3,s:.13,st:1, sp:0,bl:1,a:1.5, add:1,  c1:'#d8ff70',c2:'#ffe870',box:[30,6,30]},
 spores:{n:.22,v:[.2,.35,.15],f:.8,s:.09,st:1,sp:0,bl:.8,a:1, add:.9, c1:'#b48cff',c2:'#70d0ff',box:[28,12,28]},
 sparks:{n:.16,v:[1.2,.9,-.4],f:.7,s:.065,st:1, sp:0,bl:.6,a:1.1,add:.6,c1:'#ffa030',c2:'#ff5418',box:[30,12,30]},
 ice:   {n:.16,v:[1.8,-.5,.6],f:.6,s:.07,st:1, sp:0,bl:1,a:1, add:.5, c1:'#ffffff',c2:'#c8e8ff',box:[28,12,28]}};
/* weather that suits each region: name, share */
export const WEATHER={BASE:[['clear',5],['breeze',3],['rain',1.4]],MEADOW:[['clear',4],['breeze',4],['rain',1.6]],TOWN:[['clear',5],['breeze',3],['rain',1.5]],SQUIRE:[['clear',4],['breeze',2],['mist',2],['rain',2]],
 HOLLOW:[['clear',3],['mist',3],['rain',2.5]],WASTES:[['clear',4],['embers',5],['breeze',0]],SHORE:[['clear',3],['mist',3],['breeze',2],['rain',2.5]],PEAK:[['clear',3],['breeze',2],['snow',4]],GLOOM:[['clear',3],['mist',4]],GLOOM2:[['clear',5],['breeze',3],['rain',1]]};
