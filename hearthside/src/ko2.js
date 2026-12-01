/* =====================================================================
   KNOCKOUT ON THE STREET: Will vs Erin on the TV in split screen (each
   player on their own controller), the crew reacting live to supers
   (Marcus loses it at HASBARA), and Marcus trash-talking in the chat after
   every match.
   ===================================================================== */
/* ---------- two human players ---------- */
const KO2={l:'left',r:'right'};
function koFkeys(i){if(!ko||ko.mode!=='vs2'||!coop)return null;const v=i===0?VIEWS.p1:VIEWS.p2,h=v.held;return{left:h.left?1:0,right:h.right?1:0,up:h.up?1:0,down:h.down?1:0};}
function koFpressed(i,k){const v=i===0?VIEWS.p1:VIEWS.p2,a=k==='sel'?'pocket':k;return !!(v.held[a]&&!v.prev[a]);}
const tvMenu1=tvMenu;tvMenu=function(){tvMenu1();if(coop&&menu&&menu.k==='choice')menu.opts.unshift({l:'KNOCKOUT: WILL VS ERIN',r:'2P',f:()=>koStart('vs2')});};
/* ---------- the crew reacts ---------- */
const KO_RX={has:{MARCUS:["BRO. HASBARA. HE HIT THE HASBARA.","THE HASBARA, BRO. I'M SCREAMING.","No. NO. Not the Hasbara. ...Yes the Hasbara."],ERIN:["Oh no. Oh no, he's doing the thing.","Will. WILL. Every time with that one."],SAV:["...What is happening. Is that legal?","Hydrate. Both of you. That was a lot."],MAMA:["What is THAT. Turn it off. Turn it up."],RUBY:["AGAIN! AGAIN!"],RANGER:["Huh."]},
 any:{MARCUS:["BROOO.","SEE ONE, SEND ONE.","That's a J move. I love it.","Oh he's COOKED."],ERIN:["Oh, that's mean. Do it again.","Okay, okay, OKAY."],SAV:["That's not real. That's a video game. ...Run it back."],MAMA:["Is somebody winning? Who's winning?"],RUBY:["BIG RED GUY!","AGAIN!"],RANGER:["Hm. Strong."]}};
let koRx=null,koSaw=[0,0],koHas=0;
on('koTick',(m,G,dt)=>{if(koRx){koRx.t-=dt;if(koRx.t<=0)koRx=null}if(G.scr!=='fight'||!G.f)return;
 G.f.forEach((f,i)=>{const sup=f.st==='super'||(G.cine&&G.cine.f===f);if(sup&&!koSaw[i]){koSaw[i]=1;const has=f.c.id==='will'&&!f.lv1;if(has)koHas=1;
   const room=friendsHere().filter(id=>KO_RX.any[id]);if(coop)room.push('ERIN');const who=room.length?pick(room):null;if(!who)return;const pool=(has&&KO_RX.has[who])||KO_RX.any[who];koRx={who,s:pick(pool),t:2.6};if(who==='MARCUS'&&has)emote('MARCUS','!',2)}else if(!sup)koSaw[i]=0});});
on('koDraw',()=>{if(!koRx)return;const s=koRx.who+': '+koRx.s,w=Math.min(W-8,tw(s,1)+12),x=Math.round(W/2-w/2),y=32;r('rgba(6,5,12,.85)',x,y,w,13);r(WHO[koRx.who]||'#fff',x,y,2,13);
 const k=Math.min(1,(w-10)/tw(s,1));g.save();g.translate(x+6,y+1);g.scale(k,1);text(s,0,0,1,'#fff8e0',null);g.restore()});
/* ---------- trash talk after every match ---------- */
let koResSeen=false;
on('koTick',(m,G)=>{if(G.scr==='fight'){koResSeen=false;return}if(G.scr!=='res'||koResSeen||!G.f)return;koResSeen=true;const hum=G.f[0],won=G.win&&G.win===G.f[0];
 const opp=G.f[1]&&G.f[1].c?G.f[1].c.n:'the CPU',mine=hum&&hum.c?hum.c.n:'WILL';
 const L=m.mode==='bet'?null:won?[`ok ${mine.toLowerCase()} won. lucky. rematch. J`,'that was lag bro. i saw it from my house','cool. u beat '+opp.toLowerCase()+'. want a trophy. J']:['LMAOOO','imagine losing to '+opp.toLowerCase()+'. J','i heard the scream from my house bro. u lost. J'];
 if(!L)return;const t=pick(L);later(()=>{chatPost('MARCUS',t);if(koHas)later(()=>chatPost('MARCUS','also did u hit the hasbara?? on who. HOW'),700);koHas=0},600)});
ACH.push(['HASBARA','Land the Hasbara',()=>!!(S.stats.hasbara),15]);
on('koTick',()=>{if(koHas&&!S.stats.hasbara)S.stats.hasbara=1});
