D={}
D['hall']=r''' /* 36.6 dressing (placement and looks mine; every thing is City Hall's own: folding chairs, ballots, TEMPORARY boxes, filing, Glenn) */
 L.dress=K=>{const {R,wall,hang,put}=K,ST='#8a929c',OL='#6f7a52',OD='#5a6442',PA='#f2eedc',CD='#c9a878',CDD='#a8865a',GD='#d8b04a',WD='#7a4a28';
  const chair=(g,x,z,r=0)=>{const c=Math.cos(r),s=Math.sin(r),b=(w,h,d,m,lx,ly,lz)=>g(w,h,d,m,x+lx*c+lz*s,ly,z-lx*s+lz*c,r);b(.56,.06,.5,OL,0,.5,0);b(.56,.42,.06,OL,0,.78,-.24);for(const k of[-.24,.24]){b(.05,1.16,.05,ST,k,0,-.24);b(.05,.5,.05,ST,k,0,.2)}},
  chairs=(g,i)=>{for(let k=0;k<3;k++)chair(g,(k-1)*.78,.42,(R()-.5)*.25);if(i%2)g(.34,.03,.44,PA,-.78,.565,.42,.3)},
  stack=(g)=>{for(let k=0;k<4;k++){g(.56,.06,.5,OL,0,.5+k*.13,.4);g(.56,.4,.05,OL,0,.8+k*.13,.15)}for(const k of[-.24,.24]){g(.05,.95,.05,ST,k,0,.18);g(.05,.9,.05,ST,k,0,.62)}},
  cab=(g,i)=>{for(let k=0;k<2;k++){const x=k*.86-.43;g(.8,1.9,.8,OD,x,0,.42);for(let j=0;j<4;j++){const o=i%3===1&&k&&j===1?.3:0;g(.7,.4,.06+o,OL,x,.08+j*.45,.83+o/2);g(.24,.06,.05,PA,x,.32+j*.45,.88+o);g(.24,.05,.07,ST,x,.2+j*.45,.88+o)}}
   for(let j=0;j<4;j++)g(.5+R()*.1,.07,.62,j%2?PA:'#e0d8bc',-.4+R()*.08,1.9+j*.07,.42,R()*.4);if(i%2)g(.62,.44,.52,CD,.43,1.9,.42,.15)},
  box=(g,w,h,d,x,y,z,r)=>{g(w,h,d,CD,x,y,z,r);g(w+.05,.12,d+.05,CDD,x,y+h-.12,z,r);g(.16,h+.01,d+.02,PA,x,y,z,r)},
  boxes=(g,i)=>{box(g,.86,.6,.72,-.46,0,.45,.06);box(g,.8,.56,.72,.45,0,.45,-.1);box(g,.8,.54,.68,-.3+R()*.4,.6,.45,.14);if(i%2)for(let k=0;k<5;k++)g(.36,.03,.46,PA,.6,.57+k*.03,.42,R())},
  booth=(g)=>{g(1.5,1,.7,WD,0,0,.4);g(1.6,.08,.8,GD,0,1,.42);g(.5,.44,.4,'#f4f0e6',0,1.08,.4);g(.52,.12,.42,'#2f4fa8',0,1.2,.4);g(.28,.03,.05,'#22202a',0,1.52,.4);for(let k=0;k<3;k++)g(.2,.02,.28,PA,-.55+k*.1,1.09+k*.02,.4,R())},
  litter=(ri,n,y=0)=>{const r=L.rms[ri];for(let k=0;k<(LITE?n>>1:n);k++){const x=r.x+(R()-.5)*(r.w-3),z=r.z+(R()-.5)*(r.d-3);if(!K.free(x,r.y+y,z,.3,.3,.3))continue;const a=L.add(new THREE.PlaneGeometry(.34,.46),L.mat(PA),[x,r.y+y+.015+k*.0006,z]);a.rotation.set(-Math.PI/2,0,R()*6)}},
  port=(g)=>{g(1.5,1.86,.08,GD,0,-.93,.04);g.at(new THREE.PlaneGeometry(1.26,1.58),PORT,0,0,.09)};
  wall(0,'w',4,[1.7,.95,2],cab,{max:1});wall(0,'n',5.5,[2.4,.75,1.2],chairs,{off:4,max:3});wall(0,'e',4,[1.6,.8,1.1],booth,{max:1});wall(0,'s',5,[1.8,.9,1.2],boxes,{off:1,max:2});litter(0,16);
  wall(1,'n',7,[1.7,.95,2],cab,{max:3});wall(1,'s',7,[2.4,.75,1.2],chairs,{max:4});wall(1,'w',5,[1.8,.9,1.2],boxes,{max:2});wall(1,'e',6,[1,.9,1.4],stack,{max:2});litter(1,24);hang(1,'nsew',9,[1.5,1.9],6.6,port,{off:3});
  wall(3,'nsew',4,[1.8,.9,1.2],boxes,{max:3});hang(3,'ew',7,[1.5,1.9],6.5,port,{off:2});hang(3,'ew',7,[1.5,1.9],13.5,port,{off:4});
  wall(6,'ew',6,[1.8,.9,1.2],boxes,{max:3});hang(6,'ew',6,[1.5,1.9],4.4,port,{off:3});
  wall(7,'e',4.5,[2.4,.75,1.2],chairs,{max:4});wall(7,'w',5,[1.7,.95,2],cab,{max:3});wall(7,'n',6,[1.8,.9,1.2],boxes,{max:3});wall(7,'s',6,[2.4,.75,1.2],chairs,{max:3});litter(7,26);hang(7,'nsew',7,[1.5,1.9],6,port,{off:2})};
'''
D['mort']=r'''/* 36.6 dressing (placement and looks mine; the things are Mort's: jars, clocks at 11:47, sand, contracts in triplicate) */
L.dress=K=>{const {R,wall,hang}=K,W1='#6a4630',W2='#4a2e20',VG='#4fa08c',IV='#efe6d0',SD='#e0c088',JC=['#9ab8b8','#b8a8c8','#8ab0a0','#c8b890'];
 const jar=(g,x,y,z,k=0)=>{const h=.3+R()*.18;g.cyl(.15,h,JC[k%4],x,y,z,.15,8);g.cyl(.16,.07,VG,x,y+h,z,.16,8)},
 shelf=(g,i)=>{for(const x of[-1.05,1.05])g(.12,2.6,.6,W2,x,0,.32);g(2.2,2.6,.06,W2,0,0,.05);for(let j=0;j<4;j++){const y=.1+j*.72;g(2.1,.08,.6,W1,0,y,.32);for(let k=0;k<4;k++)if(R()<.78)jar(g,-.78+k*.52,y+.08,.34,k+i+j)}g(2.4,.14,.7,W1,0,2.6,.35)},
 clock=(g,i)=>{g(1,.5,.62,W1,0,0,.34);g(.74,1.7,.5,W2,0,.5,.32);g(.5,1.3,.04,'#2a1c3a',0,.7,.58);g.cyl(.03,.8,VG,0,1.1,.62,.03,6);g.disc(.16,.05,VG,(i%3-1)*.06,1.05,.63);g(1,1,.62,W1,0,2.2,.34);g(1.16,.12,.74,W2,0,3.2,.36);g(.5,.22,.5,W1,0,3.32,.34);g.disc(.41,.05,VG,0,2.7,.66,16);g.at(new THREE.CircleGeometry(.36,20),FACE47,0,2.7,.7)},
 desk=(g,i)=>{g(1.4,.09,.75,W1,0,.86,.42);g(.2,.86,.6,W2,-.55,0,.42);g(.2,.86,.6,W2,.55,0,.42);for(let j=0;j<3;j++){const n=2+Math.floor(R()*4);for(let k=0;k<n;k++)g(.3,.03,.42,k%3===1?'#f0c8d8':k%3===2?'#f4e6a0':IV,-.45+j*.4,.95+k*.035,.42,(R()-.5)*.3)}g.cyl(.05,.16,'#2a1c3a',.6,.95,.35,.07,8)},
 sand=(g,i)=>{const r=.75+R()*.15;g.at(new THREE.ConeGeometry(r,.62,9),SD,0,.31,r);g.at(new THREE.ConeGeometry(.42,.3,8),SD,.55,.15,.6);g.ring(.2,.05,VG,.1,.5,r,1)},
 small=(g,i)=>{g(1.1,1.1,.1,W1,0,-.55,.05,0,0,Math.PI/4);g.disc(.52,.1,VG,0,0,.12,16);g.at(new THREE.CircleGeometry(.45,22),FACE47,0,0,.18)};
 wall(0,'w',3,[2.4,.75,2.8],shelf,{max:2});wall(0,'s',5,[1.2,.75,3.6],clock,{max:2,off:.6});wall(0,'e',4,[1.5,.85,1.2],desk,{max:1});hang(0,'sw',4.6,[1.6,1.6],4.6,small,{off:1.6,max:5});
 wall(1,'w',5,[1.2,.75,3.6],clock,{max:2});wall(1,'e',5,[2.4,.75,2.8],shelf,{max:2});wall(1,'ns',6,[1.7,1.6,.6],sand,{max:4,solid:false});hang(1,'wens',7,[1.6,1.6],5.6,small,{off:3,max:10});
 wall(2,'wens',4,[1.7,1.6,.6],sand,{max:4,solid:false});hang(2,'wens',5,[1.6,1.6],5.2,small,{off:2,max:6});hang(2,'wens',5,[1.6,1.6],12,small,{off:3.6,max:6});
 wall(3,'ew',7,[1.2,.75,3.6],clock,{max:6,off:1});hang(3,'ew',6,[1.6,1.6],5.6,small,{off:3,max:10});
 wall(4,'ens',3,[2.4,.75,2.8],shelf,{max:2});
 wall(5,'w',5.4,[1.2,.75,3.6],clock,{max:4});wall(5,'e',5,[2.4,.75,2.8],shelf,{max:4});wall(5,'n',5,[1.5,.85,1.2],desk,{max:3});wall(5,'s',6,[1.7,1.6,.6],sand,{max:3,solid:false});hang(5,'wens',6.5,[1.6,1.6],6,small,{off:3})};
'''
D['gas']=r''' /* 36.6 dressing (placement and looks mine; the things are the Gas-N-Go's: cans, oil, tyres, the free air, Vern's receipts) */
 L.dress=K=>{const {R,pick,wall,hang}=K,SL='#5a626c',DK='#22282e',RD='#d83a2a',YL='#ffd23d',CR='#efe6cf',CC=['#d83a2a','#ffd23d','#2f6fdb','#3db35a','#efe6cf','#e8842a'];
  const rack=(g,i)=>{for(const x of[-1.05,1.05])for(const z of[.08,.62])g(.08,2.1,.08,SL,x,0,z);for(let j=0;j<3;j++){const y=.18+j*.66,c=CC[(i+j)%6];g(2.2,.06,.62,SL,0,y,.35);g(2.2,.12,.03,RD,0,y-.05,.67);for(let k=0;k<6;k++){if(R()<.12)continue;const x=-.86+k*.345;if(j===2&&i%2){g(.26,.36,.3,c,x,y+.06,.36);continue}g.cyl(.12,.34,c,x,y+.06,.4,.12,8);g.cyl(.122,.1,CR,x,y+.16,.4,.122,8)}}},
  drum=(g,x,z,c)=>{g.cyl(.42,1.1,c,x,0,z,.42,12);for(const y of[.32,.7])g.cyl(.45,.06,c,x,y,z,.45,12);g.cyl(.38,.03,DK,x,1.1,z,.38,12);g.cyl(.07,.08,SL,x+.18,1.1,z,.07,6)},
  drums=(g,i)=>{drum(g,-.46,.48,pick([RD,'#2f6fdb']));drum(g,.46,.48,pick([YL,RD]));if(i%2)g.disc(.02,.02,DK,0,0,0,3)},
  tyres=(g,i)=>{const n=3+i%2;for(let k=0;k<n;k++){g.ring(.4,.17,DK,(R()-.5)*.1,.17+k*.32,.6,1)}g.ring(.4,.17,DK,.62,.5,.3)},
  air=(g)=>{g(.5,1.4,.4,RD,0,0,.24);g(.36,.3,.05,CR,0,.95,.45);g.ring(.3,.05,DK,0,.55,.48);g.ring(.22,.05,DK,0,.55,.5);g.cyl(.05,.3,SL,0,1.4,.24,.05,6);g.ball(.12,YL,0,1.75,.24)},
  crates=(g,i)=>{for(const[x,y,c]of[[-.5,0,RD],[.5,0,'#2f6fdb'],[-.1,.5,YL]]){g(.9,.44,.7,c,x,y,.42,(R()-.5)*.2);for(let k=0;k<3;k++)g.cyl(.1,.2,pick(CC),x-.28+k*.28,y+.4,.42,.1,7)}},
  slip=(g,i)=>{for(let k=0;k<5;k++){const x=-.62+k*.31,y=(R()-.5)*.24;g(.24,.62+R()*.2,.02,CR,x,y-.3,.03,0,0,(R()-.5)*.16);for(let j=0;j<3;j++)g(.16,.025,.01,SL,x,y-.1+j*.12,.05);g(.06,.06,.02,YL,x-.04,y+.24,.05);g(.06,.06,.02,YL,x+.05,y+.24,.05)}},
  pipes=(ri,Y,c)=>{const r=L.rms[ri];for(const q of[0,.5]){L.pipe(r.x-r.w/2+.35,r.y+Y+q,r.z-r.d/2,r.x-r.w/2+.35,r.y+Y+q,r.z+r.d/2,.14,L.mat(c),{noCol:true,seg:7,flanges:false})}for(let z=-r.d/2+2;z<r.d/2-1;z+=4)L.box(r.x-r.w/2+.3,r.y+Y-.25,r.z+z,.5,1,.14,L.mat(SL),{noCol:true,occ:false})};
  wall(0,'w',3.6,[.7,.55,1.9],air,{max:1,off:4.4});wall(0,'w',4,[2,.85,1.1],crates,{max:1,off:5.6});wall(0,'n',3,[1.9,1,1.2],drums,{max:1,off:6});hang(0,'ews',3.4,[1.7,1],3.2,slip,{off:1.2});
  hang(1,'ew',9,[1.7,1],19.6,slip,{off:3});pipes(1,21.4,RD);
  wall(2,'nsew',5,[1.9,1,1.2],drums,{max:4});wall(2,'ew',6,[1.7,1.15,1.4],tyres,{max:3,off:3});pipes(2,6,'#a04030');pipes(2,16,'#c8a040');
  wall(3,'e',3,[2.3,.75,2.2],rack,{max:2});wall(3,'nw',3,[2,.85,1.1],crates,{max:2});hang(3,'ns',3,[1.7,1],2.9,slip,{max:2});
  wall(4,'e',5,[1.9,1,1.2],drums,{max:4});wall(4,'n',5,[1.7,1.15,1.4],tyres,{max:3});wall(4,'w',5,[2.3,.75,2.2],rack,{max:3});wall(4,'s',5,[1.9,1,1.2],drums,{max:2});hang(4,'nsew',6,[1.7,1],4.2,slip,{off:2});pipes(4,6.6,'#c8a040')};
'''
D['spin']=r'''/* 36.6 dressing (placement and looks mine; the things are Spin City's: washers, dryers, soap, lint, lost socks) */
L.dress=K=>{const {R,pick,wall,hang}=K,WH='#eef2f4',GY='#a8b0b8',DK='#26303a',TL='#3fb0a8',YL='#ffd23d',SC=['#ef4b4b','#2f6fdb','#3db35a','#ffd23d','#c86af0','#f4f0e6'];
 const mach=(g,x,y,c,lid)=>{g(1.1,1.2,.9,WH,x,y,.5);g(1.1,.24,.06,c,x,y+.93,.96);g.disc(.37,.05,GY,x,y+.5,.965,14);g.disc(.28,.05,DK,x,y+.5,.985,14);g.disc(.08,.04,WH,x+.36,y+1.05,1,8);g(.24,.08,.03,YL,x-.28,y+1.02,1)},
 pair=(g,i)=>{mach(g,-.58,0,TL);mach(g,.58,0,'#ff7ad8');if(i%2===0){mach(g,-.58,1.22,TL);mach(g,.58,1.22,'#ff7ad8')}else{for(let k=0;k<3;k++)soap(g,-.8+k*.5,1.2,.45,k)}},
 soap=(g,x,y,z,k)=>{const c=SC[(k*2+1)%5];g(.3,.36,.2,c,x,y,z);g.cyl(.07,.1,WH,x-.05,y+.36,z,.07,7);g(.2,.16,.02,WH,x,y+.1,z+.11)},
 rack=(g,i)=>{for(let j=0;j<3;j++){g(2,.07,.5,GY,0,.5+j*.7,.3);for(let k=0;k<4;k++)if(R()<.8)soap(g,-.72+k*.48,.57+j*.7,.3,k+j+i);}for(const x of[-1,1])g(.08,2.1,.5,GY,x,0,.3)},
 basket=(g,i)=>{for(const x of[-.5,.5]){g.cyl(.42,.55,x<0?TL:YL,x,0,.5,.34,10);for(let k=0;k<3;k++)g.ball(.2,pick(SC),x+(R()-.5)*.4,.58+R()*.08,.5+(R()-.5)*.4,.7)}},
 lint=(g,i)=>{for(let k=0;k<4;k++)g.ball(.3+R()*.3,k%2?'#b8b0bc':'#cfc8d2',(R()-.5)*1.3,.12,.5+(R()-.5)*.5,.5)},
 line=(g,i)=>{g(3.4,.03,.03,WH,0,.4,.22);for(const x of[-1.7,1.7])g(.08,.2,.3,GY,x,.3,.13);for(let k=0;k<7;k++){const x=-1.4+k*.47,c=SC[(k*3+i)%6];if((k+i)%3===1){g(.42,.5,.04,c,x,-.1,.22);g(.7,.16,.05,c,x,.2,.22);continue}g(.15,.44,.09,c,x,-.05,.22);g(.15,.13,.28,c,x,-.14,.31);g(.16,.08,.1,WH,x,.33,.22)}};
 wall(0,'ns',4.6,[2.4,1.05,2.5],pair,{max:4});wall(0,'e',3,[2.2,.6,2.2],rack,{max:1});wall(0,'nse',4,[1.9,.95,.8],basket,{max:3,off:1.5});hang(0,'nsew',5,[3.6,1],4.6,line,{off:1});
 hang(2,'nsew',6,[3.6,1],5.2,line,{off:1});wall(2,'nsew',5,[1.9,.95,.8],basket,{max:2});
 wall(4,'nsew',3,[1.7,1,.4],lint,{max:4,solid:false});
 wall(5,'s',3.6,[2.4,1.05,2.5],pair,{max:2});wall(5,'nw',3,[1.9,.95,.8],basket,{max:2});hang(5,'nsew',5,[3.6,1],4.6,line,{off:.6});
 wall(7,'s',3.4,[2.4,1.05,2.5],pair,{max:2});wall(7,'e',3,[2.2,.6,2.2],rack,{max:2});wall(7,'n',3,[1.9,.95,.8],basket,{max:2});wall(7,'nsew',3,[1.7,1,.4],lint,{max:3,solid:false});hang(7,'nsew',5,[3.6,1],4.3,line,{off:.6})};
'''
D['lanes']=r''' /* 36.6 dressing (placement and looks mine; the things are the Gutter Lanes': pins, balls, rented shoes, lockers, goo) */
 L.dress=K=>{const {R,pick,wall,hang}=K,WH='#f4f0e6',RD='#d8303a',WD='#7a4a28',DK='#2a2036',BC=['#d8303a','#2f6fdb','#3db35a','#7a2ad8','#ff7ad8','#22202a'],LC=['#4a7a8a','#6a4488','#8a4a5a'];
  const pin=(g,x,y,z,k=1,lie=0)=>{if(lie){g.at(CYL(.11*k,.19*k,.8*k,6),WH,x,y+.18*k,z,Math.PI/2,lie);g.at(CYL(.125*k,.125*k,.07*k,6),RD,x+Math.sin(lie)*.2*k,y+.18*k,z+Math.cos(lie)*.2*k,Math.PI/2,lie);return}g.cyl(.12*k,.5*k,WH,x,y,z,.2*k,7);g.cyl(.18*k,.32*k,WH,x,y+.5*k,z,.12*k,7);g.cyl(.135*k,.07*k,RD,x,y+.5*k,z,.135*k,7);g.ball(.16*k,WH,x,y+.84*k,z)},
  rack=(g,i)=>{g(2.3,.14,.8,WD,0,0,.45);for(const x of[-1.1,1.1])g(.12,1.6,.8,WD,x,0,.45);for(let j=0;j<2;j++){g(2.2,.08,.6,WD,0,.5+j*.62,.45);for(let k=0;k<5;k++)if(R()<.86)g.ball(.21,BC[(k+i+j*2)%6],-.84+k*.42,.78+j*.62,.45)}},
  lock=(g,i)=>{for(let k=0;k<4;k++){const x=-.9+k*.6,c=LC[(k+i)%3];for(let j=0;j<2;j++){g(.56,1,.55,c,x,j*1.03,.32);for(let q=0;q<3;q++)g(.3,.03,.02,DK,x,j*1.03+.7+q*.08,.6);g(.05,.14,.05,WH,x+.18,j*1.03+.42,.61)}}for(let k=0;k<2;k++){g(.16,.12,.34,RD,-.4+k*.22,2.06,.35);g(.17,.05,.36,WH,-.4+k*.22,2.05,.35)}},
  pins=(g,i)=>{for(let k=0;k<4;k++)pin(g,-.6+k*.4,0,.3);for(let k=0;k<3;k++)pin(g,-.4+k*.4,0,.68);if(i%2)pin(g,.9,0,.6,1,1.1)},
  heap=(g,i)=>{for(let k=0;k<9;k++)pin(g,(R()-.5)*1.7,k<6?0:.3,.45+R()*.6,1,.3+R()*5);g.ball(.3,pick(BC),.5,.3,1)},
  big=(g,i)=>{g.disc(1.05,.08,'#6a4488',0,0,.05,20);g.disc(.92,.08,i%2?'#ff7ad8':'#3fd0c0',0,0,.08,20);pin(g,-.3,-.62,.2,1.25);pin(g,.3,-.62,.2,1.25);g.ball(.34,'#22202a',0,-.36,.4)},
  pan=(g,i)=>{for(let k=0;k<3;k++)g(.16,2.6,.1,['#ff7ad8','#ffd23d','#3fd0c0'][(k+i)%3],-.3+k*.3,-1.3,.06,0,0,.35)};
  const F={y:0};wall(0,'n',5,[2.4,.9,1.7],rack,{...F,max:2,off:2});wall(0,'n',5,[2.5,.65,2.2],lock,{...F,max:3});wall(0,'w',5,[2.5,.65,2.2],lock,{...F,max:2});wall(0,'e',5,[2.4,.9,1.7],rack,{...F,max:1});wall(0,'ew',5,[1.7,.95,1.1],pins,{...F,max:4,off:3});
  wall(0,'swe',5,[2,1.2,.8],heap,{y:-6,max:7,solid:false});
  hang(0,'we',7,[2.2,2.2],10,big,{off:2});hang(0,'we',7,[1.2,3],10.2,pan,{off:5.4});hang(0,'n',7,[2.2,2.2],10.4,big,{off:1});hang(0,'s',8,[2.2,2.2],6,big,{off:2})};
'''
D['dome']=r'''/* 36.6 dressing (placement and looks mine; the things are the Lucky Dome's: slots, chips, cards, velvet, brass) */
L.dress=K=>{const {R,pick,wall,hang}=K,RD='#9a1c2c',GD='#d8a838',DK='#2a1620',CR='#f4ead0',CC=['#c8202a','#2f5fdb','#2c8a43','#7a2ad8'],GR='#17603a';
 const suit=(g,k,x,y,z,s)=>{const c=k%2?RD:DK;if(k===3){g(.5*s,.5*s,.03,c,x,y-.25*s,z,0,0,Math.PI/4);return}if(k===1){g(.36*s,.36*s,.03,c,x,y-.25*s,z,0,0,Math.PI/4);for(const q of[-1,1])g.disc(.18*s,.03,c,x+q*.13*s,y+.06*s,z,8);return}
   if(k===0){g(.36*s,.36*s,.03,c,x,y-.1*s,z,0,0,Math.PI/4);for(const q of[-1,1])g.disc(.18*s,.03,c,x+q*.13*s,y-.05*s,z,8)}else for(const[a,b]of[[-.17,-.04],[.17,-.04],[0,.2]])g.disc(.17*s,.03,c,x+a*s,y+b*s,z,8);g(.09*s,.36*s,.03,c,x,y-.36*s,z)},
 slot=(g,x,i)=>{g(.86,.7,.75,DK,x,0,.42);g(.9,1,.62,i%2?RD:'#3a2a70',x,.7,.38);g(.94,.08,.8,GD,x,.68,.42);g(.66,.4,.04,CR,x,1.05,.71);for(let k=0;k<3;k++){const q=(k+i)%4;q%2?g(.12,.12,.02,RD,x-.21+k*.21,1.19,.73,0,0,Math.PI/4):g.disc(.08,.02,DK,x-.21+k*.21,1.25,.73,8)}for(const q of[-.11,.11])g(.02,.4,.05,GD,x+q,1.05,.72);g(.94,.34,.5,GD,x,1.7,.36);g(.7,.2,.04,RD,x,1.77,.62);g(.2,.16,.2,GD,x,2.04,.36,Math.PI/4);g.cyl(.03,.5,GD,x+.5,1.05,.45,.03,6);g.ball(.09,RD,x+.5,1.6,.45);g(.5,.06,.2,GD,x,.5,.86)},
 slots=(g,i)=>{for(let k=0;k<3;k++)slot(g,(k-1)*1.08,i+k)},
 chips=(g,i)=>{for(let k=0;k<4;k++){const n=2+Math.floor(R()*4),x=-.6+k*.42,z=.35+(k%2)*.35,c=CC[(k+i)%4];for(let j=0;j<n;j++)g.cyl(.24,.13,j%2?CR:c,x+(R()-.5)*.05,j*.13,z,.24,8)}},
 card=(g,i)=>{g(1.3,1.9,.06,CR,0,-.95,.04,0,0,(i%2?1:-1)*.07);suit(g,i%4,0,0,.09,1.5)},
 cards=(g,i)=>{for(let k=0;k<3;k++){g(.9,1.34,.04,CR,(k-1)*.52,-.67-Math.abs(k-1)*.08,.04+k*.03,0,0,(1-k)*.2);suit(g,(i+k)%4,(k-1)*.52,0,.075+k*.03,.8)}},
 drape=(H)=>(g,i)=>{for(const q of[-1,1])for(let k=0;k<3;k++)g.cyl(.16,H,k%2?'#7a1626':RD,q*(.95+k*.24),-H/2,.1,.18,5);g(3.4,.24,.4,GD,0,H/2,.16);g(3,.5,.2,RD,0,H/2-.45,.2);for(const q of[-1,1]){g(.62,.12,.36,GD,q*1.18,-.3,.14);g(.18,.2,.18,GD,q*1.18,-.6,.3,.78)}},
 rope=(g,i)=>{for(const x of[-1,0,1]){g.cyl(.18,.05,GD,x,0,.3,.2,10);g.cyl(.035,.9,GD,x,.05,.3,.035,6);g.ball(.08,GD,x,1,.3)}for(const x of[-.5,.5])for(const q of[-1,1])g(.5,.06,.06,RD,x+q*.24,.74,.3,0,0,q*.3)};
 wall(0,'n',9,[3.4,.95,2.3],slots,{max:2});wall(0,'s',9,[3.4,.95,2.3],slots,{max:2});wall(0,'ew',5,[1.7,.9,.8],chips,{max:3});wall(0,'ns',9,[2.4,.6,1.1],rope,{max:2,off:3});hang(0,'nsew',10,[3.4,4.6],5.8,drape(4.2),{off:.6});hang(0,'ns',10,[2.2,2],5.8,cards,{off:5});hang(0,'we',4,[1.5,2],5.6,card,{max:4});
 wall(1,'nsew',9,[3.4,.95,2.3],slots,{max:3});wall(1,'nsew',8,[1.7,.9,.8],chips,{max:3,off:4});hang(1,'nsew',11,[3.4,6],7.4,drape(5.4),{off:2});hang(1,'nsew',11,[2.2,2],7.2,cards,{off:7.5});
 wall(2,'nsew',8,[3.4,.95,2.3],slots,{max:2});wall(2,'nsew',7,[1.7,.9,.8],chips,{max:3,off:3});hang(2,'nsew',9,[3.4,4.6],6,drape(4.2),{off:2});hang(2,'nsew',9,[2.2,2],6,cards,{off:6.5})};
'''
T={'hall':"skirt:'',corn:'#e6dac0',cap:'#e6dac0',k:1.45,rib:'#54465e',every:6",
'mort':"skirt:'#6a4630',corn:'#7a5238',cap:'#4fa08c',k:1.7,rib:'#6a4630',every:5",
'gas':"skirt:'#3a444e',corn:'#d83a2a',cap:'#c8bfa8',k:.82,rib:'#46525c',every:6",
'spin':"skirt:'#3f8f98',corn:'#c8d0d8',cap:'#3f8f98',k:1.35,rib:'#525c6a',every:5",
'lanes':"skirt:'#6a4488',corn:'#c84a98',cap:'#d8a838',k:1.6,rib:'#3a2448',every:8",
'dome':"skirt:'#b08428',corn:'#d8a838',cap:'#d8a838',k:2.4,rib:'#7a2430',every:6"}
