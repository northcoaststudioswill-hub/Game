/* =====================================================================
   BEAUTY PASS, ROUND 2.
   Ducks and reeds at the pond, dragonflies, street signs, benches at the lamps, a cat on the north sidewalk,
   and a drift of petals through the air.
   ===================================================================== */
const CATP=()=>{const t=time*.035,x=-6+Math.sin(t)*14,mv=Math.abs(Math.cos(t))>.22;return{x,z:-4.15,mv,a:Math.cos(t)>0?1.5708:-1.5708}};
on('drawOut',near=>{if(!S)return;
 if(near(POND[0],POND[1])){for(let i=0;i<2;i++){const a=time*(.22+i*.05)+i*3,x=POND[0]+Math.cos(a)*2.1,z=POND[1]+Math.sin(a)*1.7,ang=-a+(i?0:Math.PI);c3Push();c3T(x,.04,z);c3RY(ang);c3Box(-.2,0,-.12,.2,.14,.12,'#f8f8f0','#ffffff');c3Box(.14,.1,-.05,.24,.28,.05,'#f8f8f0','#ffffff');c3Box(.22,.2,-.04,.34,.26,.04,'#f8a020');c3Box(-.26,.06,-.05,-.18,.16,.05,'#e8e8e0');c3Box(-.05,0,-.01,.05,.02,.01,'#a8d8f0',null,.4);c3Pop()}
  for(let i=0;i<14;i++){const a=i/14*6.283+.3,x=POND[0]+Math.cos(a)*3.45,z=POND[1]+Math.sin(a)*3.45,sw=Math.sin(time*1.3+i)*.04;c3Box(x-.02+sw,0,z-.02,x+.02+sw,.9+(i%3)*.15,z+.02,'#3a7a30');c3Box(x-.04+sw,.75+(i%3)*.15,z-.04,x+.04+sw,.95+(i%3)*.15,z+.04,'#7a5030')}
  if(nightF(hour())<.2)for(let i=0;i<3;i++){const a=time*.7+i*2.1,x=POND[0]+Math.cos(a)*1.6+Math.sin(time*2+i)*.4,z=POND[1]+Math.sin(a*1.3)*1.6,y=.6+Math.sin(time*3+i)*.2;c3Box(x-.12,y,z-.01,x+.12,y+.02,z+.01,'#58c8f0');c3Box(x-.02,y-.01,z-.1,x+.02,y+.015,z+.1,'#58c8f0');}}

 for(const [sx,sz] of [[-12,4.5],[26,-4.5]]){if(!near(sx,sz))continue;c3Box(sx-.03,0,sz-.03,sx+.03,2.5,sz+.03,'#c8c8d0');c3Box(sx-.55,2.2,sz-.05,sx+.55,2.5,sz+.05,'#2a6a3a','#58a868');c3Box(sx-.45,2.3,sz-.07,sx+.45,2.34,sz-.05,'#f8f8f8');c3Box(sx-.3,2.4,sz-.07,sx+.3,2.43,sz-.05,'#f8f8f8')}
 for(const [x,z] of LAMPS){if(z<0||!near(x,z))continue;const bx=x+1.5,bz=4.7;c3Box(bx-.5,.22,bz-.18,bx+.5,.28,bz+.18,'#a8683a','#c88848');c3Box(bx-.5,0,bz-.15,bx-.4,.22,bz+.15,'#6a4428');c3Box(bx+.4,0,bz-.15,bx+.5,.22,bz+.15,'#6a4428');c3Box(bx-.5,.28,bz+.15,bx+.5,.55,bz+.19,'#a8683a','#c88848');c3Box(x+.4-.12,0,z+.9-.12,x+.4+.12,.5,z+.9+.12,'#3a6a58','#58a888')}
 if(near(-6,-4)){const c=CATP();c3Push();c3T(c.x,0,c.z);c3RY(c.a);const sw=Math.sin(time*3)*.06;c3Box(-.14,.14,-.22,.14,.3,.2,'#c87830','#f0a860');c3Box(-.11,.24,.2,.11,.44,.36,'#c87830','#f0a860');c3Box(-.08,.42,.26,-.03,.52,.3,'#c87830');c3Box(.03,.42,.26,.08,.52,.3,'#c87830');c3Box(-.04,.3,.36,.04,.34,.37,'#201818');c3Box(-.04,.26,-.4+sw,.04,.32,-.2,'#c87830');
  if(c.mv){const w=Math.sin(time*9)*.4;for(const [dx,dz] of [[-.09,-.15],[.09,-.15],[-.09,.15],[.09,.15]])c3Box(dx-.025,0,dz+w*.3*(dx>0?1:-1)-.03,dx+.025,.16,dz+w*.3*(dx>0?1:-1)+.03,'#a85c20')}else{c3Box(-.12,0,-.2,.12,.14,.2,'#c87830')}c3Pop()}
 if(P&&P.scene==='out'&&nightF(hour())<.3)for(let i=0;i<10;i++){const a=i*2.4,x=P.x+((time*.4+i*1.3)%8)-4,z=P.z+Math.sin(a+time*.3)*5,y=3.2-((time*.5+i*.7)%3.2),sw=Math.sin(time*2+i)*.3;c3Box(x+sw-.03,y,z-.03,x+sw+.03,y+.01,z+.03,i%2?'#f8b0c8':'#fff0f4')}});
on('objsOut',out=>{const c=CATP();out.push({k:'cat',x:c.x,z:c.z+.6,r:1,label:'PET THE CAT'})});
on('use',o=>{if(o.k!=='cat')return false;S.stats.cat=(S.stats.cat||0)+1;SFX.heart();const c=CATP();heartFx(c.x,.5,c.z,2);if(!S.talked.cat){S.talked.cat=1;addHeart(heroErin()?'ERIN':'WILL',0)}say(null,bagPick('cat',["The cat allows it. This is not the same as liking it. ...Okay, it's a little like liking it.","Purring. Loud. A neighbor looks over the fence and says 'she doesn't do that for me.'","The cat headbutts your knee. A tiny tax.","The cat looks at you, looks at Louie in the distance, looks back. Treaty signed.","You pet the cat. The cat petitions for dinner. You have none. The cat leaves in protest."]));return true});
ACH.push(['CAT PERSON','Pet the sidewalk cat 5 times',()=>(S.stats.cat||0)>=5,10]);
Object.assign(NEWS_T,{cat:["A CAT HAS ATTENDED THE STREET","Residents report an orange cat on the north sidewalk. She has no owner. She has a schedule. She has many opinions."]});
