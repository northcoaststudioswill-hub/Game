/* `untitled_1`: all of the course in one list, no drawing.
   ground [from,to,top,{to,thin,b,live,hang}]   keys [from,to,top,speed up]   reds [x,y0,y1]   winds [x0,x1,y0,y1]   cables {x,y,to,ty}
   fans [from,to,the blades,how high the wind goes, the cable that feeds it]   saves [x,y]   fixes [from,to,top, crash from, crash to, top at the end]
   What each place is for:
     0 to 24    the slide and the big key: flying past the sun after four seconds, and nobody can miss it
     38 to 52   a window hangs in the way: let go, fall, press, SWOOP. There is a floor under it and a key that brings you back up
     66 to 92   two roads: over the roof, where the wind only blows open wings away, or straight through the red walls, if you are fast
     102 to 126 the first loose end. What you fly is a road. Then the fan has current
     160 to 193 the paint is gone: stones for the careful above, a live cable for the brave below
     206 to 216 the window again, this time over nothing
     230 to 260 the second loose end, longer, with a window in it
     268 to 305 he never did the end. He did do the slide */
const r=(a,b,n)=>Array.from({length:n},(_,i)=>+(a+(b-a)*i/(n-1)).toFixed(2));
export const W={id:'untitled_1',plug:[313,1.5],last:303,low:-13,paint:[158,206],
 ground:[[-13,-1,10],[-1,12,10,{to:3,thin:1,live:1}],[12,14,3],[17,24.5,1.6],[24.5,32,4],[32,38,6],[38,48.2,0],[44,46.1,34,{b:4.7,hang:1}],[52,60,3.2],[60,70,5],
  [66,69.2,7.2,{thin:1}],[70,92,5,{live:1}],[70,78,9.7,{b:8.4}],[82,90,9.7,{b:8.4}],[92,102,5],
  [130,140,5],[143.6,160,10.5],[146.5,151.5,14.4,{thin:1}],
  [165.5,169,10.5,{b:9.2}],[174.5,178,9.7,{b:8.4}],[183,186.4,9.7,{b:8.4}],[161,188,5.6,{to:4.6,thin:1,live:1}],[193,206,8],
  [210,212.2,38,{b:9.2,hang:1}],[215.8,230,5.5],[243,245.2,38,{b:5.4,hang:1}],[260,268,4],[268,301,4,{to:-7,thin:1,live:1}],[301,303,-7]],
 keys:[[14,17,3,23],[48.2,52,0,24],[188,193,4.6,25],[303,306,-7,30]],
 reds:[[70.4,5,8.4],[77.6,5,8.4],[89.6,5,8.4],[171.5,5.2,8.2],[180.5,4.9,7.9],[279,.35,3.6],[286,-2,1.3],[293,-4.3,-1]],
 winds:[[78.2,81.6,9.6,15]],
 cables:[{x:102,y:5,to:130,ty:5},{x:230,y:5.5,to:260,ty:4}],
 fans:[[140,143.6,1.4,14,0]],
 saves:[[-8.5,10],[54,3.2],[94,5],[131.5,5],[147,10.5],[195,8],[218.5,5.5],[262,4]],
 fixes:[[140,143.6,4.8,139,144.6,10.4],[206,215.8,7.8,205,217.6,5.4]],
 route:{GLIDE:[[17,27,'j'],[30.4,33,'j'],[36.6,39.2,'j'],[41,56,'j'],[58.6,61,'j'],[64.6,66.6,'j'],[67.8,72,'j'],[76.6,78.2,'j'],[81,84,'j'],[139,146,'j'],[158.6,166.4,'j'],[167.8,175.6,'j'],[176.8,184,'j'],[185.4,196,'j'],[204.6,218,'j']],
  DASH:[[30.2,32.6,'j'],[37,37.8,'j'],[58.6,60.3,'j'],[68.8,69,'act'],[139,146,'j'],[159.3,159.5,'act'],[205.2,205.4,'act']]},
 crumbsAt:{all:[...r(18,24,5),...r(38.5,46,6),...r(72,88,7),...r(106,126,8),...r(162,190,9),...r(207,215,5),...r(236,256,8),...r(270,300,12)]},
 /* on the shelf over the fan: you see it on the way past */
 extra:[[147.4,14.9],[148.2,14.9],[149,14.9],[149.8,14.9],[150.6,14.9]]};
