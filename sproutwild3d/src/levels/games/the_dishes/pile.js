/* THE DISHES, the pile: what lies on what, from the sink to the light. The same every time: nobody has touched it for four months.
   A ledge is a rim that sticks out: y its height, a the middle of the side where it sticks out (radians, 0 is towards you at the start), w how far it goes to either side, r how far out.
   kind: plate | grease (you slide off) | bowl (turns) | fork (throws you) | pot (somebody lives in it) | spin (a plate that turns on a stick, all of it is rim) | clean (the last one). Nothing here knows three.js. */
export const R0=3.0,LEDGES=[],SPOONS=[];
const D=Math.PI/180;let y=0,a=0;
const add=(kind,dy,turn,w,o={})=>{y+=dy;a+=turn*D;const l={i:LEDGES.length,kind,y:Math.round(y*100)/100,a,w:w*D,r:o.r||3.0,...o};LEDGES.push(l);return l};
add('plate',1.0,0,180,{r:3.5});add('plate',1.8,20,105);add('plate',1.9,48,100);add('plate',1.8,-52,95,{r:3.2});add('plate',2.0,-55,90);
add('fork',1.9,42,17,{r:4.0,up:17.5});
add('plate',2.4,30,88);add('plate',1.9,56,85,{r:2.8});add('grease',1.9,-62,82,{dir:1});add('plate',1.9,-60,80);add('bowl',2.0,40,180,{dir:1,r:3.1});add('plate',2.1,50,80);add('grease',1.8,64,76,{dir:-1});
add('pot',2.0,-30,150,{r:3.3});
/* he throws you this far */
add('plate',11.5,10,170,{r:3.5});
/* and here nobody had any room left. Somebody put the rest on the handle of a plunger, and it turns. Down here the question was WHERE, up here it is WHEN:
   a plate on a stick tips under you and swings up again, and whoever lets go while it swings up is thrown two or three plates higher. What you leave stops turning and falls off */
add('spin',2.5,0,180,{r:3.1});add('spin',2.2,40,180,{r:2.8});add('spin',2.2,-50,180,{r:3.2});add('spin',2.2,30,180,{r:2.7});add('spin',2.2,40,180,{r:3.1});add('spin',2.2,-60,180,{r:2.8});add('spin',2.2,20,180,{r:3.0});
add('bowl',2.4,-20,180,{dir:-1,r:3.0});add('fork',2.0,58,26,{r:3.9,up:17.5});add('clean',2.6,-30,180,{r:2.6});
/* the three teaspoons that are not his: beside the road, never on it */
for(const[i,da,dy]of[[3,-118,1.6],[11,122,1.4],[19,115,1.7]]){const l=LEDGES[i];SPOONS.push({a:l.a+da*D,y:l.y+dy,got:false})}
export const TOP=LEDGES[LEDGES.length-1].y,POT=LEDGES.find(l=>l.kind==='pot').i;
export const diff=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
