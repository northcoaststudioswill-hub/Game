'use strict';
/* =====================================================================
   LBA front end: menus, the draft, the scorebug, the buttons, the booth.
   Every line a character says comes straight from the roster (their
   own win, hurt, burn and hello lines, and what opposites say to each
   other). What the booth shouts (STRIKE!, HOME RUN!) is ours.
   ===================================================================== */
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PRESET={PL:{name:'POCKET LANTERN',short:'LANTERN',col:'#30c0a8',ids:['will','erin','marcus','louie','bibi']},MB:{name:'MISTAKE BAY',short:'BAY',col:'#f0705a',ids:['zeke','june','brick','beef','glenn']}};
/* team names and colours for a drafted side. Ours, made of words from the two games. */
const TNAMES=['LANTERNS','SPROUTS','CLANKERS','GOOD BOYS','ALL GAS','THE HEARTH','BUNT CLUB','THE COUCH','THE DOME','NO NAPS','SUNKEEP','LANTERN TOWN','CROOKED HOLLOW','GUTTER LANES','THE PIER','GAS-N-GO'],TCOLS=['#ffb627','#30c0a8','#f0705a','#6aa8ff','#c070ff','#7ae86a','#ff7ab8'];
/* the booth: a straight man and the other one. Ours. {N} who it is about, {W} what they bunt with, {P} the pitcher, {A} where we are */
const BOOTH={
 pa:[['{N} steps in with {W}.','That is not regulation. Nothing here is.'],['Here is {N}.','I have {N} in my bunting league. It is this league.'],['{N} digs in against {P}.','Nobody is swinging. I checked the rules twice.'],['{N} to the plate.','The plate is a household object, but yes.'],['{N}, bunting with {W}.','You bring what you have got.']],
 k:[['Two strikes and {N} is gone.','Two! We could not afford the third one.'],['{P} sits {N} down.','Sit where? There is one chair and I am in it.']],
 whiff:[['Bunted at it and missed.','It is the one thing you are allowed to do.']],
 foul:[['Foul. Here, that is a strike.','Every foul is a strike. Harsh but fair. Mostly harsh.']],
 hr:[['OFF THE WALL! HOME RUN, {N}!','Somebody is paying for that wall.'],['{N} BUNTED IT OUT!','A bunt! A BUNT did that!']],
 grd:[['It rolls to the wall. Ground rule double.','Great hands on that wall.']],
 hold:[['They tag the bag and {N} has to go back.','Held! Like a library book.'],['{N} is held.','You love to see somebody go nowhere.']],
 force:[['Forced out. {N} had nowhere to be.','I know the feeling.']],
 fly:[['Caught in the air. {N} is out.','You should not be able to pop up a bunt. And yet.']],
 safe:[['{N} beats it out!','Wheels! In {A}!'],['Safe.','Close enough that I am calling my lawyer.']],
 walk:[['Ball three. {N} takes first.','Three balls. We are a busy people.']],
 fire:[['{N} IS ON FIRE!','Somebody open a window.']],
 super:[['{N} has the SUPER BUNT lit.','Everybody take one step back. Two if you rent.'],['That is {N} with the hype all the way up.','I have seen this once. We lost a lamp.'],['{N} is glowing.','That is not a figure of speech. Look at the floor.']],
 score:[['That run counts.','Put it on the board. Any board.']],
 side:[['That is the side.','Flip the cushions, we are switching.']],
 ghost:[['A lantern ghost holds the bag for {N}.','Good hustle from the ghost.']],
 opp:[['{N} against {P}. Opposites.','I cannot tell them apart and I will not try.']]};
/* What the valley and the show already know. Every line is a fact from the lore bible, said plainly. */
const BUL=['THE VALLEY WAS PROMISED TO THE SPROUTS AND THE BUDDIES 3,000 YEARS AGO, UNDER THE GREAT LANTERN AT SUNKEEP.','LIL BOTTIE NUKED THE DATA CENTER. THE LANTERN CRACKED AND WENT DARK.','KING BIBI RAISED THE IRON DOME. TEMPORARILY.','SPROUTS CARRY THE LIGHT BACK. “SHOW THEM THE LIGHT.”','MISTAKE BAY IS THE SHOW. EVERYONE ON IT HAS AN OPPOSITE IN THE VALLEY.','EMBER. PEB. DEW. ZIP. LEAF. LUCKY. ALWAYS IN THAT ORDER.','THE RUINS OF THE DATA CENTER ARE ON ZEPHYR PEAK.','THE BRAMBLE IS WHAT GROWS IN THE DARK WHEN NO SPROUT TENDS THE SOIL.','THE VAN’S TOP SPEED IS ELEVEN.','THE CROWN IS BRASS. IT IS BRASS.','CITY HALL IS UNDER THE DOME. SO IS THE GOOSE PROBLEM.',
 'GUTTER LANES: FOUR LANES. THREE WORK. THE GUTTERS WORK FINE.','THE DOG PARK: NO MAYORS. BEEF RUNS IT.','THE H.O.A. TRIBUNAL: THE PEOPLE VERSUS THE MAYOR. POSTPONED.','MORT\'S CELLAR OF GOLD: BY APPOINTMENT.','THE IDIOT DEBATE: DAY 400. NOBODY HAS WON.','THE PODCAST STUDIO: THREE HOURS. NO EDITS. NO BATHROOM.','JUNE\'S FARM STAND: TOMATOES 2 FOR $5.','THE DATA CENTER: IT HUMS. DO NOT PRESS THE BUTTON.','LOUIE: EVOLVED SHIBA. EST. 2018.','THE ORACLE ALWAYS COLLECTS.','GAS-N-GO: AIR IS FREE.','DEREK DRIVES THE VAN. DEREK IS NOT A PLACEHOLDER.','ERIN: “A SLOW DAY IS STILL A GOOD DAY.”','LANTERN TOWN IS ON THE NORTH ROAD. CROOKED HOLLOW IS EAST OF THE MEADOW.','THE SAND REMEMBERS. THE GUILD ALWAYS COLLECTS.']
 /* the ones that are ours (lore.js) go in with them, and the deck is shuffled each time the page opens so the title does not always start the same */
 .concat(typeof LORE!=='undefined'?LORE.bul:[]).map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
/* SUPER BUNT cards. Each is that fighter's own finisher from Pocket Lantern vs Mistake Bay, in miniature: the words are the ones on that finisher's card
   (see the fighter's canon ledger). k is the kind of card, l its lines in order, c: each line replaces the last, s: the stamp, f: words that float past, tint: what the room does. */
const SCARD={
 will:{k:'win',t:'HASBARA',bar:1,l:['INSTALLING NARRATIVE'],s:'PROGRAMMED'},
 erin:{k:'paper',t:"ERIN'S GARDEN",c:1,l:['SPROUTED: 3 / 11','SPROUTED: 7 / 11','SPROUTED: 11 / 11'],s:'HARVEST'},
 marcus:{k:'paper',t:'THE FINAL BET',c:1,l:['LEG 3: WON','LEG 6: WON','LEG 9: WON','LEG 12: WON'],s:'PAID.'},
 louie:{k:'paper',t:'BEST IN SHOW',l:['SIT: 0 / 10','STAY: 0 / 10','GOOD BOY: 0 / 10','HAS PATE: 0 / 10'],f:['SUCH LOOK','VERY STARE','MUCH WRONG','WOW. NO.'],s:'VERY JUDGED'},
 /* the four the ledger has no card for (Will: "super cards, we should do that"). The layout is ours; every word on them is one of their own, as written in the fighter. */
 bibi:{k:'win',t:'WAR CRIMINAL',bar:1,l:['RED LINE','IRON DOME','THE COALITION HOLDS.','I ALWAYS COME BACK.'],s:'TEMPORARILY.'},
 gvir:{k:'paper',t:'THE LANDLORDS',c:1,l:['WE ARE IN CHARGE HERE','REMEMBER THAT'],s:'REMEMBER THAT.'},
 byron:{k:'win',t:"I'M FORTY FEET TALL.",l:['IDIOTS.','RATIO? IDIOT.','NOBODY AGREES. I WIN.'],f:['IDIOT','IDIOT.','IDIOTS, MOSTLY'],s:'FACTUALLY CORRECT'},
 kyron:{k:'paper',t:'STALE & UNFIT',c:1,l:['THREE HOURS.','NO EDITS.','NO BATHROOM.'],f:['IDIOT. NEXT.','LOW VALUE.'],s:'UNDEFEATED'},
 bottie:{k:'win',t:'NUKE THE DATA CENTER',bar:1,l:['THINKING...','USAGE: 100%','RATE LIMIT REACHED. FOR YOU.','PLEASE RATE THIS RESPONSE.']},
 mama:{k:'win',t:'RUBY TEMPER TANTRUM',bar:1,l:['WAAAAH!'],s:'NAP TIME: CANCELLED'},
 corbin:{k:'dark',t:'007',c:1,l:['SHOTS 1 / 3','SHOTS 2 / 3','SHOTS 3 / 3','...WHERE DID HE GO?'],s:'CAN I GET A KISS?',tint:'dk'},
 derek:{k:'win',t:'DEREK PULLS UP',bar:1,s:'TOP SPEED: ELEVEN.'},
 gasguy:{k:'sign',t:'AIR IS FREE',bar:1,s:'TWO STARS.'},
 nexx:{k:'phone',t:'LIVE',l:['LINK IN BIO.','FOUR HUNDRED UNREAD. YOU ARE ONE OF THEM.']},
 ranger:{k:'dark',t:'OLD STONES',l:['YOU ARE HERE'],s:'STAY ON THE PATH.',tint:'dk'},
 thorn:{k:'dark',t:'OLD ROOTS',l:['THE ROOTS REMEMBER.'],s:'GO HOME, SMALL ONE.'},
 elder:{k:'dark',t:'FIRST LIGHT',l:['WHEN I WAS YOUR SIZE THIS WAS ALL DARK.'],s:'THE LIGHT REMEMBERS.',tint:'dk'},
 oracle:{k:'win',t:'YOUR HOUR IS UP',c:1,l:['I','IV','VIII','XI'],s:'HOW TEDIOUS.'},
 kael:{k:'paper',t:'THE GILDING',l:['BONES.','THROAT.','EYES.'],s:'ELEVEN.',tint:'gold'},
 bobbys:{k:'win',t:'THE SCREWDRIVER PODCAST',l:['SIT DOWN. NAME?','SCREWED LEVEL: 10 OUT OF 10'],s:'YOU ARE SCREWED. NEXT.'},
 ruby:{k:'paper',t:'WAAAAAAH!',l:['NO NAP!','MINE!','WAAAAAAH!'],tint:'red'},
 algo:{k:'phone',t:'THERE IS ALWAYS ONE MORE',bar:1,l:['WATCH TIME'],s:'ONE MORE'},
 zeke:{k:'win',t:'PATCH NOTES',l:['FIXED: NOTHING','KNOWN ISSUE',"WON'T FIX",'WORKS FOR ME','CLOSED AS DUPLICATE'],s:'SHIPPED.'},
 june:{k:'paper',t:'COUNTY ZUCCHINI',l:['GROWS IT.','COOKS IT.','ENDS IT.'],s:'FIRST PLACE'},
 brick:{k:'sign',t:'LAZY RIVER',l:["TUBIN', BRO.",'SPLASH'],s:'ALL GAS, BRO.',tint:'blue'},
 gary:{k:'paper',t:'INT. VAN - DAY',l:['GARY drives the van.','GARY: Yep.','GARY backs up the van.'],s:'THAT IS HIS WHOLE PART.'},
 beef:{k:'paper',t:"BEEF'S PATE",l:['IS IT PATE TIME?'],s:'IT IS PATE TIME.'},
 cache:{k:'win',t:'CONFIRM',l:['LIL CACHE WANTS TO: PRESS THE BIG RED BUTTON','YES   ALSO YES','3','2','1'],s:'I PRESSED IT.'},
 glenn:{k:'news',t:'BREAKING: THE GOOSE PROBLEM',l:['LIVE · CITY HALL','APPROVAL: 100%']},
 trish:{k:'dark',t:"DON'T MAKE ME TURN THIS AROUND",l:['FINE'],s:'FINE'},
 vern:{k:'paper',t:'GAS-N-GO',l:['★☆☆☆☆','★★☆☆☆','HM.'],s:'TWO STARS.'},
 desmond:{k:'paper',t:'ALL YOU CAN EAT',l:['NOM','NOM','NOM'],s:'YOU GONNA FINISH THAT?'},
 volt:{k:'phone',t:'FOUR HUNDRED UNREAD',c:1,l:['99+','250','400']},
 hank:{k:'sign',t:'OLD STONES HUM AT NIGHT',l:['FALLING ROCKS','ROCKS STILL FALLING'],s:'TOLD YOU.'},
 merv:{k:'win',t:'HELLO, SMALL ONES',bar:1,l:['JUST WANTED TO BE WARM.'],s:'WARM NOW.'},
 todd:{k:'paper',t:'DOME GUARD',l:['PAPERS (NOT SHOWN)','SNACKS (ON THE GROUND)','BEING UNDER... SOMETHING',"I'LL LOOK IT UP"],s:"MAYOR'S ORDERS, I THINK."},
 pappy:{k:'film',t:'WHEN I WAS YOUR SIZE...',l:['ONE TENT.','TWO TENTS.','THREE TENTS.'],s:'AND A DREAM.',tint:'sepia'},
 mort:{k:'win',t:'REW',l:['ALREADY HAPPENED.'],s:'ON TIME.'},
 edric:{k:'paper',t:'FORM 11',l:['NINE.','TEN.','ELEVEN.'],s:'DENIED.'},
 ratchet:{k:'win',t:'THE RATCHET REPORT',l:['SCREWED'],s:'COMPLETELY SCREWED'},
 saphhy:{k:'dark',t:'RAGE MODE',bar:1,l:['(RAGE MODE.)'],s:'HI.',tint:'red'},
 feed:{k:'news',t:'AD',c:1,l:['SKIP IN 5','SKIP IN 3','SKIP IN 1','A TWIST'],s:'NO SKIP.'}};
/* the two marks, and the bar that carries them across the top of every menu. Ours. */
const LANT='<svg class="lant" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M4 0h4v1H4zM3 1h1v1H3zM8 1h1v1H8zM3 2h6v1H3zM2 3h8v7H2zM3 10h6v1H3zM2 11h8v1H2z"/><path fill="#ffbe3b" d="M4 5h4v3H4z"/><path fill="#fff1d6" d="M5 6h2v1H5z"/></svg>';
const BB='<div class="bb"><span class="plm">'+LANT+'POCKET LANTERN</span><b>LBA</b><span class="mbm">Mistake Bay<i class="air"></i></span></div>';
const FIELDTXT={solo:'<b>JUST THE PITCHER.</b> How two kids play it. The pitcher is the whole defense: field the ball and run it to the base or the runner. Nobody throws.',full:'<b>FULL FIELD.</b> The other four stand on the bases and you throw to them.'};
const UI={V:null,G:null,pic:{},inGame:false,paused:false,slow:0,stop:0,sayQ:[],sayT:0,seen:{},
 opt:{innings:7,diff:1,you:'first',arena:'basement',team:'PL',sound:true,tname:0,tcol:0,field:'solo',replay:'on'},car:{},hist:[],chatT:0,days:{},boothT:0,rec:{w:0,l:0,t:0},

 boot(){
  try{const s=JSON.parse(localStorage.getItem('lba.v1')||'{}');if(s.opt)Object.assign(this.opt,s.opt);if(s.rec)this.rec=s.rec;if(s.car)this.car=s.car;if(Array.isArray(s.hist))this.hist=s.hist}catch(e){}
  SND.on=this.opt.sound;
  const V=this.V=new View($('#gl'));V.fitEl=()=>{const m=$('#menu');return m.classList.contains('hide')?null:(m.querySelector('#tstage')||m.querySelector('#stage'))};const rs=()=>{V.resize(innerWidth,innerHeight,devicePixelRatio);this.layout()};addEventListener('resize',rs);addEventListener('orientationchange',()=>setTimeout(rs,200));rs();
  V.setArena(this.opt.arena);
  let i=0,last=performance.now();const step=()=>{ /* take everyone's picture, a few a frame */
   for(let k=0;k<4&&i<ROSTER.length;k++,i++)this.pic[ROSTER[i].id]=V.portraitOf(ROSTER[i],128);
   {const l=$('#load');l.firstChild.nodeValue='LIGHTING THE LANTERNS '+i+' / '+ROSTER.length;l.style.setProperty('--p',Math.round(i/ROSTER.length*100)+'%')}V.update(.016,null);
   if(i<ROSTER.length)requestAnimationFrame(step);else{this.th={};ARENAS.forEach(a=>this.th[a.id]=V.thumbArena(a.id,320,170));this.title();requestAnimationFrame(t=>this.frame(t))}};
  requestAnimationFrame(step);this.bind();
 },
 save(){try{localStorage.setItem('lba.v1',JSON.stringify({opt:this.opt,rec:this.rec,car:this.car,hist:this.hist}))}catch(e){}},
 /* what each of them has done for you, kept between games */
 carLine(c){const k=this.car[c.id];if(!k)return'';const a=[];if(k.ab)a.push(k.h+' FOR '+k.ab+(k.hr?', '+k.hr+' HR':'')+(k.r?', '+k.r+' R':''));if(k.pg)a.push(k.pg+' ON THE HILL, '+k.pk+' K');return a.length?'<div class="qk"><b>WITH YOU</b> '+k.g+' GAME'+(k.g===1?'':'S')+' · '+a.join(' · ')+'</div>':''},
 layout(){const V=this.V;V.shift=this.inGame&&V.portrait?.11:this.inGame?.04:V.stage?.2:0;const c=$('#ctl');document.documentElement.style.setProperty('--ctlh',(c?c.offsetHeight:200)+'px');const b=$('#bug'),w=$('#who');if(b&&b.offsetHeight){w.style.top=(b.offsetTop+b.offsetHeight+8)+'px';$('#booth').style.top=(b.offsetTop+b.offsetHeight+16+(w.offsetHeight||50))+'px';$('#pause').style.top=($('#hype').offsetTop+$('#hype').offsetHeight+8)+'px'}GXH.layout()},
 img(c){return '<img alt="" src="'+this.pic[c.id]+'">'},

 /* ---------- screens ---------- */
 show(html,clear,keep){const m=$('#menu'),st=m.scrollTop,g0=$('#grid'),gl=g0?g0.scrollLeft:0;m.classList.remove('hide');m.classList.toggle('clear',clear===true);m.classList.toggle('ttl',clear==='title');m.classList.toggle('stage',clear==='stage');this.titleOn=clear==='title';if(clear!=='stage'&&clear!=='title'&&this.V.stage){this.V.setStage(null);this.V.shift=0}$('#scr').innerHTML=html;m.scrollTop=keep?st:0;
  /* thirty-seventh pass (ours): a new screen bounces in, piece by piece. A redraw of the same screen (a tap on a face, a setting) does not. */{const sc=$('#scr'),k=clear+'|'+((html.match(/<h2[^>]*>([^<]*)/)||[])[1]||'');if(!keep&&k!==this.scrK){sc.classList.remove('enter');void sc.offsetWidth;sc.classList.add('enter');clearTimeout(this.scrE);this.scrE=setTimeout(()=>sc.classList.remove('enter'),900)}this.scrK=k}const g=$('#grid');if(g&&keep)g.scrollLeft=gl},
 superCard(c){const d=SCARD[c.id],el=$('#scard'),tn=$('#tint');clearTimeout(this.scT);(this.scTs||[]).forEach(clearTimeout);this.scTs=[];el.className='';tn.className='';if(!d)return;
  el.className=d.k;el.innerHTML='<h5>'+esc(d.t)+'</h5>'+(d.bar?'<div class="bar"><u></u></div>':'')+(d.c?'<p></p>':(d.l||[]).map(x=>'<p>'+esc(x)+'</p>').join(''))+(d.f?'<p class="fl on"><i></i></p>':'')+(d.s?'<div class="stamp">'+esc(d.s)+'</div>':'');
  void el.offsetWidth;el.classList.add('go');if(d.tint)tn.className=d.tint+' go';
  const L=d.l||[],step=Math.min(340,1500/Math.max(1,L.length)),ps=el.querySelectorAll('p:not(.fl)'),at=(ms,fn)=>this.scTs.push(setTimeout(fn,ms));
  L.forEach((x,i)=>at(260+i*step,()=>{const q=d.c?ps[0]:ps[i];if(d.c)q.textContent=x;q.classList.add('on');SND.play('click')}));
  if(d.f){const fi=el.querySelector('.fl i');d.f.forEach((x,i)=>at(200+i*430,()=>fi.textContent=x))}
  const end=Math.max(260+L.length*step+120,d.bar?1350:0,d.f?200+d.f.length*430:0);if(d.s)at(end,()=>{const q=el.querySelector('.stamp');if(q)q.classList.add('on');SND.play('perfect')});
  this.scT=setTimeout(()=>{el.classList.remove('go');tn.className=''},end+1700)},
 sndPill(){return'<button class="pill" data-act="snd">SOUND <b>'+(this.opt.sound?'ON':'OFF')+'</b></button>'},
 title(){DEVMOD={};clearTimeout(this.frW);this.inGame=false;/* the game that just ended is not still going on behind the title */if(this.V.G){this.V.G=null;this.V.snap=true}$('#scard').className='';$('#hud').classList.add('hide');this.V.mode='menu';this.showT=0;this.layout();
  const r=this.rec,played=r.w+r.l+r.t;this.show('<div class="lock"><div class="duo"><span class="cart"><em>'+LANT+'POCKET LANTERN</em><small>THE VALLEY</small></span><i>VS</i><span class="show">Mistake Bay<small><i class="air"></i>THE SHOW</small></span></div>'+GXH.logo()+'<div class="rib">LANTERN BUNTING ASSOCIATION</div></div>'+
   '<div id="tstage"><div id="tname"></div></div>'+
   '<button class="big wide" data-act="setup">PLAY BALL</button><button class="big wide red" data-act="fr:open">FRANCHISE</button><div class="row"><button class="big alt sm" data-act="fr:vip">THE BOOK ON YOU</button><button class="big alt sm" data-act="league">THE LEAGUE</button><button class="big alt sm" data-act="record">YOUR RECORD</button><button class="big alt sm" data-act="controls">CONTROLS</button><button class="big alt sm" data-act="rules">HOUSE RULES</button></div>'+
   '<div class="foot">'+(played?'<span class="rec">'+r.w+' WON · '+r.l+' LOST'+(r.t?' · '+r.t+' TIED':'')+'</span>':'')+this.sndPill()+'</div>'+
   '<div class="tagl" id="bul">FOUR BASES. TWO STRIKES. NOBODY SWINGS. BRING A LANTERN.</div>','title')},
 /* YOUR RECORD: the single games you have played. Won and lost, by room, who has hit and pitched for you, and the last games one by one. Franchise games are kept in the franchise, not here. */
 record(){const r=this.rec,n=r.w+r.l+r.t,H=this.hist,by=id=>ROSTER.find(c=>c.id===id),avg=(h,ab)=>ab?(h/ab).toFixed(3).replace(/^0/,''):'-';
  let sk=0,sw='';for(const g of H){if(!sw)sw=g.w;if(g.w!==sw)break;sk++}
  const rows=Object.keys(this.car).map(id=>({c:by(id),k:this.car[id]})).filter(x=>x.c);
  const bats=rows.filter(x=>x.k.ab>0).sort((a,b)=>b.k.h-a.k.h||b.k.hr-a.k.hr||a.k.ab-b.k.ab).slice(0,12),arms=rows.filter(x=>x.k.pg>0).sort((a,b)=>b.k.pk-a.k.pk||b.k.pg-a.k.pg).slice(0,8);
  const rm=r.rm||{},room=ARENAS.map(a=>{const q=rm[a.id]||[0,0,0];return'<span class="rec" style="background:'+(q[0]+q[1]+q[2]?'var(--amber)':'rgba(255,255,255,.25)')+'">'+esc(a.name)+' '+q[0]+'-'+q[1]+(q[2]?'-'+q[2]:'')+'</span>'}).join('');
  const wc={W:'#7ae86a',L:'#ff6a5a',T:'#ffd76a'},ago=t=>{const d=Math.floor((Date.now()-t)/864e5);return d<1?'TODAY':d===1?'YESTERDAY':d+' DAYS AGO'};
  this.show(BB+'<h2>YOUR RECORD</h2>'+(n?
   '<div class="tagl" style="font-size:clamp(20px,6vw,34px);letter-spacing:.06em">'+r.w+' WON · '+r.l+' LOST'+(r.t?' · '+r.t+' TIED':'')+'</div>'+
   '<div class="tagl">'+(r.w+r.l?'WON '+Math.round(r.w/(r.w+r.l)*100)+'% · ':'')+(sk>1&&sw?({W:'WON',L:'LOST',T:'TIED'})[sw]+' THE LAST '+sk+' · ':'')+(r.rf!==undefined?r.rf+' RUNS FOR, '+r.ra+' AGAINST':'')+'</div>'+
   '<div class="foot">'+room+'</div>'+
   (bats.length?'<table class="line box rc"><tr><th style="text-align:left">THE BATS</th><th>G</th><th>AB</th><th>H</th><th>AVG</th><th>HR</th><th>R</th><th>K</th></tr>'+bats.map(x=>'<tr><td>'+esc(x.c.n)+'</td><td>'+x.k.g+'</td><td>'+x.k.ab+'</td><td>'+x.k.h+'</td><td class="tot">'+avg(x.k.h,x.k.ab)+'</td><td>'+x.k.hr+'</td><td>'+x.k.r+'</td><td>'+(x.k.k===undefined?'-':x.k.k)+'</td></tr>').join('')+'</table>':'')+
   (arms.length?'<table class="line box rc"><tr><th style="text-align:left">THE ARMS</th><th>G</th><th>K</th><th>PITCHES</th><th>HITS</th><th>RUNS</th></tr>'+arms.map(x=>'<tr><td>'+esc(x.c.n)+'</td><td>'+x.k.pg+'</td><td class="tot">'+x.k.pk+'</td><td>'+(x.k.pp===undefined?'-':x.k.pp)+'</td><td>'+(x.k.ph===undefined?'-':x.k.ph)+'</td><td>'+(x.k.pr===undefined?'-':x.k.pr)+'</td></tr>').join('')+'</table>':'')+
   (H.length?'<table class="line box rc"><tr><th style="text-align:left" colspan="4">THE LAST '+(H.length>12?12:H.length)+'</th></tr>'+H.slice(0,12).map(g=>{const a=ARENAS.find(x=>x.id===g.a),c=by(g.st);return'<tr><td style="white-space:nowrap;color:'+wc[g.w]+'">'+g.w+' '+g.s[0]+'-'+g.s[1]+'</td><td style="text-align:left">'+esc(g.me)+' v '+esc(g.op)+(g.p2?' · 2P':'')+(g.wo?' · WALK-OFF':'')+'</td><td style="text-align:left">'+(c?esc(c.n)+' '+g.sl:'')+'</td><td>'+esc(a?a.name:'')+' · '+ago(g.t)+'</td></tr>'}).join('')+'</table>':'<div class="tagl">GAMES FROM NOW ON ARE LISTED HERE ONE BY ONE.</div>')
   :'<div class="tagl">NOTHING YET. PLAY A GAME AND IT GOES IN THE BOOKS.</div>')+
   '<div class="dbar">'+(n?'<button class="big alt sm" data-act="recwipe">'+(this.wipeArm?'SURE? TAP AGAIN':'WIPE THE RECORD')+'</button>':'')+'<span class="grow"></span><button class="big sm" data-act="title">BACK</button></div>',true)},
 /* CONTROLS: every action, with the pad button and the key that does it. From the title and from TIME OUT. */
 controls(back){const P=(...a)=>a.map(x=>'<kbd class="'+x+'">'+x+'</kbd>').join(''),K=(...a)=>a.map(x=>'<kbd class="k">'+x+'</kbd>').join(''),row=(w,p,k)=>'<tr><td>'+w+'</td><td>'+p+'</td><td>'+k+'</td></tr>',dot=k=>'<i style="display:inline-block;width:10px;height:10px;border-radius:50%;border:1.5px solid #000;background:'+EYECOL[k]+';margin-right:4px"></i>';
  this.show(BB+'<h2>CONTROLS</h2><div class="tagl">'+(this.padN?this.padN+' CONTROLLER'+(this.padN>1?'S':'')+' PLUGGED IN':'NO CONTROLLER SEEN. PLUG ONE IN AND PRESS A BUTTON ON IT.')+'</div><div class="pan"><table class="ctl">'+
   '<tr><th>PITCHING</th><th>CONTROLLER</th><th>KEYBOARD</th></tr>'+row('Aim it','LEFT STICK moves the target',K('←','→','↑','↓'))+row('Their first pitch',P('A')+'throws it and starts the windup',K('1'))+row('Their second',P('X'),K('2'))+row('Their third',P('B'),K('3'))+row(dot('sig')+'Their signature',P('Y')+'or'+P('RT')+'when the hype is there',K('4'))+row('Which three',[['heat','heater'],['float','floater'],['hook','hook'],['sink','sinker'],['screw','screwball'],['change','changeup']].map(q=>dot(q[0])+q[1]).join(' &nbsp;')+'<br>every pitcher throws three of these six: the buttons on screen say which','')+row('Let go','any pitch button again, in the green',K('SPACE')+'winds up, again lets go')+
   '<tr><th>HITTING</th><th></th><th></th></tr>'+row('Soft bunt',P('A')+'as the ball reaches the plate',K('A')+'or'+K('Z'))+row('Drag bunt (on the run)',P('X'),K('S')+'or'+K('X'))+row('Power bunt',P('B'),K('D')+'or'+K('C'))+row('Aim it',P('LB','RB')+'or the stick, left and right',K('←','→'))+row('Super (and a third strike)',P('Y')+'when the hype is full',K('Q'))+
   '<tr><th>IN THE FIELD</th><th></th><th></th></tr>'+row('To first',P('B'),K('→'))+row('To second',P('Y'),K('↑'))+row('To third',P('X'),K('←'))+row('Home',P('A'),K('↓'))+row('Tag the runner',P('RT'),K('T'))+
   '<tr><th>ON THE BASES</th><th></th><th></th></tr>'+row('Everybody one more',P('A'),K('SPACE'))+
   '<tr><th>ANY TIME</th><th></th><th></th></tr>'+row('Time out',P('START'),K('ESC')+'or'+K('P'))+row('See the last play again',P('X')+'while the ball is dead',K('R'))+row('Skip a replay or the break',P('A'),'any key')+row('Menus','STICK or D-PAD moves, '+P('A')+'presses, '+P('B')+'goes back','mouse')+
   '</table></div><div class="rules"><p><b>TWO PLAYERS.</b> A controller each. With one controller, player one has the keyboard. The pitcher\'s target is not drawn when two are playing: the stick is the spot itself, and letting go of it is down the middle.</p><p><b>THE HITTER\'S EYE.</b> The ball flashes the pitch\'s colour out of the hand, for longer on ROOKIE than on LEGEND. The colours are the dots above.</p></div><div class="dbar"><button class="big sm" data-act="'+(back||'title')+'">BACK</button></div>',true)},
 rules(back){this.show(BB+'<h2>HOUSE RULES</h2><div class="rules">'+
  '<p><b>THE GAME.</b> Four bases in a small place. The pitcher winds up as big as they like, then pitches. The hitter may <b>only bunt</b>: SOFT, DRAG (on the run, quickest out of the box) or POWER. All three go where you aim them.</p>'+
  '<p><b>THE COUNT.</b> 3 balls is a walk. <b>2 strikes and you are out.</b> A foul is always a strike. Call your SUPER and you get a third.</p><p><b>THE PITCHES.</b> Every pitcher throws three of the six, and their own signature. The ball shows its colour out of the hand. 3 outs a side, 7 innings.</p>'+
  '<p><b>THE TEAMS.</b> A pitcher and 4 hitters, and the pitcher bats fifth. If the hitter due up is still on base, a lantern ghost holds the base for them.</p>'+
  '<p><b>IN THE FIELD.</b> JUST THE PITCHER is how two kids play it: the pitcher is the whole defense, nobody throws, you field the ball and run it to the base or the runner. FULL FIELD puts the other four on the bases and lets you throw.</p>'+
  '<p><b>RUNNERS.</b> Runners go with the hitter. Runner on second, bunt, hitter safe: first and third.</p>'+
  '<p><b>TAG THE BASE.</b> Get the ball to a base before the runner going there. The hitter is <b>out</b>. A runner who had to go is <b>out</b>. A runner who did not have to go is <b>held</b> and goes back: tag third and it stays first and second.</p>'+
  '<p><b>TAG THE RUNNER.</b> Touch a runner with the ball between bases and they are out.</p>'+
  '<p><b>DOUBLES.</b> If the hitter stretches it to second, every runner gets two bases, and now you have to tag the base further on: throw home to keep that run at third.</p>'+
  '<p><b>HOME RUNS.</b> On the fly off the home run wall: the far wall in the Basement, the fence in the Side Lot, any wall of the house in the Living Room.</p>'+
  '<p><b>GROUND RULE DOUBLE.</b> A ball that rolls or bounces into a wall.</p>'+
  '<p><b>HYPE.</b> Good things fill your meter. Pitching, 30 buys your signature pitch. Hitting, a full meter buys a SUPER BUNT.</p>'+
  '<p><b>KEYS.</b> Pitch: 1 to 4 pick, arrows aim, Space winds up and lets go. Hit: left and right aim, A soft, S drag, D power, Q super. Field: arrows throw to that base (right is first, up is second, left is third, down is home), T tags. Run: Space goes for another base.</p></div>'+
  /* BUG FIX (forty-third pass, ours): the only way out of the house rules was a button under the bottom of the screen; it sits in the bar that stays on screen, like every other page */'<div class="dbar"><button class="big sm" data-act="'+(back||'title')+'">BACK</button></div>')},
 setup(keep){const o=this.opt,V=this.V;V.mode='menu';
  const faces=ids=>'<div class="faces">'+ids.map(i=>this.img(CHX[i])).join('')+'</div>',on=k=>o.team===k?' on':'';
  const seg=(k,vals)=>'<div class="seg">'+vals.map(v=>'<button data-set="'+k+':'+v[0]+'" class="'+(String(o[k])===String(v[0])?'on':'')+'">'+v[1]+'</button>').join('')+'</div>';
  const A=ARX[o.arena],side=o.team==='PL'?'POCKET LANTERN':o.team==='MB'?'MISTAKE BAY':TNAMES[o.tname];
  this.show(BB+'<h2>PLAY BALL</h2><h3><b>1</b>YOUR SIDE</h3><div class="teams">'+
   '<button class="tc PL'+on('PL')+'" data-set="team:PL"><div class="hd">POCKET LANTERN<small>THE VALLEY · UNDER THE GREAT LANTERN</small></div><div class="in"><span>Will on the hill. Erin, Marcus, Louie and King Bibi bunting.</span>'+faces(PRESET.PL.ids)+'</div></button>'+
   '<button class="tc MB'+on('MB')+'" data-set="team:MB"><div class="hd">Mistake Bay<small>THE SHOW · ON AIR</small></div><div class="in"><span>Zeke on the hill. June, Brick, Beef and Mayor Glenn bunting.</span>'+faces(PRESET.MB.ids)+'</div></button>'+
   '<button class="tc DRAFT'+on('DRAFT')+'" data-set="team:DRAFT"><div class="in"><div><b>DRAFT YOUR FIVE</b><span>All 42 in one pool, both casts. You and the other side take turns. Pitcher first.</span></div>'+faces(['bottie','june','louie','kyron','ruby'])+'</div></button></div>'+
   (o.team==='DRAFT'?'<div class="opt"><span>TEAM NAME</span><div class="seg"><button data-cyc="tname:-1" aria-label="Previous name">◀</button><button class="on" style="min-width:150px;background:'+TCOLS[o.tcol]+'">'+TNAMES[o.tname]+'</button><button data-cyc="tname:1" aria-label="Next name">▶</button></div><span>COLOUR</span><div class="seg">'+TCOLS.map((c,i)=>'<button data-set="tcol:'+i+'" aria-label="Colour '+(i+1)+'" style="background:'+c+';min-width:34px;'+(o.tcol===i?'outline:3px solid #fff;outline-offset:-5px':'')+'">&nbsp;</button>').join('')+'</div></div>':'')+
   '<h3><b>2</b>THE PLACE</h3><div class="places">'+ARENAS.map(a=>'<button class="plc'+(o.arena===a.id?' on':'')+'" data-set="arena:'+a.id+'"><img alt="" src="'+this.th[a.id]+'"><b>'+a.name+'</b></button>').join('')+'</div>'+
   '<div class="pinfo">'+A.sub+'<br><b>'+A.rules[0]+'</b> '+A.rules.slice(1).join(' ')+'</div>'+
   '<h3><b>3</b>THE RULES</h3><div class="opts"><div class="opt"><span>IN THE FIELD</span>'+seg('field',[['solo','JUST THE PITCHER'],['full','FULL FIELD']])+'</div>'+
   '<div class="opt"><span>INNINGS</span>'+seg('innings',[[3,'3'],[5,'5'],[7,'7']])+'</div><div class="opt"><span>OTHER SIDE</span>'+seg('diff',[[0,'ROOKIE'],[1,'VETERAN'],[2,'LEGEND']])+'</div>'+
   '<div class="opt"><span>YOU BAT</span>'+seg('you',[['first','FIRST'],['last','LAST'],['2p','2 PLAYERS'],['watch','JUST WATCH']])+'</div>'+(o.you==='2p'?'<div class="note">TWO PLAYERS, ONE SCREEN. PLAYER 1 BATS FIRST. A CONTROLLER EACH IS BEST; WITH ONE, PLAYER 1 HAS THE KEYBOARD. THE PITCHER\'S TARGET IS NOT SHOWN: THE STICK IS THE SPOT.</div>':'')+'<div>'+'</div><div class="note">'+FIELDTXT[o.field]+'</div><div class="opt"><span>REPLAYS</span>'+seg('replay',[['on','ON'],['off','OFF']])+'</div></div>'+
   '<div class="dbar"><button class="big alt sm" data-act="title">BACK</button><span class="grow">'+side+'<small>'+A.name+' · '+o.innings+' INNINGS</small></span><button class="big sm" data-act="next">'+(o.team==='DRAFT'?'TO THE DRAFT':'NEXT')+'</button></div>',true,keep)},

 /* ---------- the draft: you and the other side take turns, pitcher first ---------- */
 draftStart(){this.D={mine:[],theirs:[],n:0,order:[0,1,1,0,0,1,1,0,0,1],sel:null,filter:'ALL',msg:''};this.draft()},
 league(){this.D={browse:true,mine:[],theirs:[],n:99,order:[],sel:pick(ROSTER).id,filter:'ALL'};this.draft()},
 draft(){const D=this.D,B=!!D.browse,taken=new Set(D.mine.concat(D.theirs)),p2=this.opt.you==='2p',done=!B&&D.n>=10,p2T=p2&&!B&&!done&&D.order[D.n]===1,mineT=!B&&(D.order[D.n]===0||p2T),V=this.V;
  const need=(a)=>a.length?'HITTER '+a.length+' OF 4':'YOUR PITCHER',c=D.sel?CHX[D.sel]:null,list=ROSTER.filter(r=>D.filter==='ALL'||r.side===D.filter);
  if(c&&(!V.stage||V.stage.id!==c.id)){V.setStage(c);SND.jingle(c)}V.shift=c?.2:0;
  const dots=v=>'<div class="dt">'+Array.from({length:10},(_,i)=>'<b class="'+(i<statN(v)?'on':'')+'"></b>').join('')+'</div>';
  /* whose pick it is, all ten in order */
  const cnt=[0,0],track=B?'':'<div class="track">'+D.order.map((o,i)=>{const id=(o?D.theirs:D.mine)[cnt[o]++];return'<i class="'+(o?'t':'y')+(i===D.n?' now':'')+'">'+(id?this.img(CHX[id]):'<u>'+(cnt[o]===1?'P':'H'+(cnt[o]-1))+'</u>')+'</i>'}).join('')+'</div>';
  let info='';if(c){const sg=sigOf(c),o=CHX[c.opp],pl=c.side==='PL'?c:o,m=MIRROR[pl.id],num=NUM[c.id]!==undefined?NUM[c.id]:c.ix+10;
   info='<div class="mv"><b>BUNTS WITH</b> '+esc(c.wpn)+(c.mv?' &nbsp; <b>SOFT / DRAG / POWER</b> '+esc(c.mv.soft)+' / '+esc(c.mv.aim)+' / '+esc(c.mv.power):'')+' &nbsp; <b>HOT AND COLD</b> <span class="kz mini3">'+this.trkCells(c)+'</span>'+' &nbsp; <b>SIGNATURE PITCH</b> '+esc(sg.n)+' ('+SIGTXT[sg.k]+') &nbsp; <b>SUPER BUNT</b> '+esc(c.su)+' &nbsp; <b>SPECIALS</b> '+esc(c.sp.join(' / '))+' &nbsp; <b>OPPOSITE</b> '+esc(o.n)+' &nbsp; <b>WEARS</b> '+num+(c.homeN?' &nbsp; <b>FROM</b> '+esc(c.homeN):'')+'</div>'+(QUIRK[c.id]?'<div class="qk"><b>'+esc(QUIRK[c.id][1])+'</b> '+esc(QUIRK[c.id][2])+'</div>':'')+'<div class="mv"><b>THROWS</b> '+repOf(c).map(k=>'<i style="display:inline-block;width:9px;height:9px;border-radius:50%;border:1.5px solid #000;background:'+EYECOL[k]+';margin-right:3px"></i>'+esc(pitchName(c,k))+(pitchName(c,k)!==PITCH[k].n?' ('+PITCH[k].n.toLowerCase()+')':'')).join(' &nbsp; ')+'</div>'+(ACE[c.id]?'<div class="qk"><b>ON THE HILL: '+esc(ACE[c.id].perk[1])+'</b> '+esc(ACE[c.id].perk[2])+'</div>':'')+(()=>{const f=formOf(c);return'<div class="mv"><b>WINDS UP</b> '+f.wind+' &nbsp; <b>THE TELL</b> '+f.tell+' &nbsp; <b>AT THE PLATE</b> '+f.stance+' &nbsp; <b>HOLDS IT</b> '+f.grip+' &nbsp; <b>CARRIES IT</b> '+f.carry+' &nbsp; <b>ON THE WAY UP</b> '+f.walk+' &nbsp; <b>AFTER A GOOD ONE</b> '+f.celeb+'</div>'})()+
    this.carLine(c)+(B?'<div class="lore"><b>WHAT THEY SAY</b>'+c.q.map(q=>'<span>“'+esc(q)+'”</span>').join('')+(c.hurt&&c.hurt.length?'<b>WHEN IT GOES WRONG</b>'+c.hurt.map(h=>'<span>“'+esc(h)+'”</span>').join(''):'')+(m?'<b>TO '+esc(o.n)+'</b><span>“'+esc(c===pl?m[0]:m[1])+'”</span>':'')+(typeof ENDING!=='undefined'&&ENDING[c.id]?'<b>HOW THE FIGHTER\'S ARCADE ENDS FOR THEM: '+esc(ENDING[c.id][0])+'</b><span>'+esc(ENDING[c.id][1])+'</span>':'')+'</div>':'')}
  this.show(BB+'<h2>'+(B?'THE LEAGUE':done?'THE DRAFT IS IN':mineT?(p2?'PLAYER '+(p2T?2:1)+': ':'')+'PICK '+need(p2T?D.theirs:D.mine):'THEY ARE ON THE CLOCK')+'</h2>'+track+
   (c?'<div id="stage"><div class="nmc" style="--cc:'+(c.col||'#ffbe3b')+'"><div class="sd '+c.side+'">'+(c.side==='PL'?'POCKET LANTERN':'Mistake Bay')+'</div><div class="nm" style="color:'+(c.side==='PL'?'var(--pl)':'var(--mb)')+'">'+esc(c.n)+'</div><div class="tg">'+esc(c.tag)+'</div><div class="q">“'+esc(c.q[0])+'”</div></div>'+
    '<div class="stc"><div class="st">'+STATS.map(st=>'<span>'+st[1]+'</span>'+dots(c.st[st[0]])).join('')+'</div></div></div>':'<div class="tagl">TAP A FACE TO SEE THEM UP CLOSE</div>')+
   '<div class="pan">'+(D.note?'<div class="tagl">'+esc(D.note)+'</div>':'')+
   '<div class="seg brand">'+[['ALL','ALL 42'],['PL','POCKET LANTERN'],['MB','Mistake Bay']].map(f=>'<button data-filter="'+f[0]+'" class="'+(D.filter===f[0]?'on':'')+'">'+f[1]+'</button>').join('')+'</div>'+
   '<div id="grid">'+list.map(r=>'<button class="pk '+r.side+(D.sel===r.id?' sel':'')+(D.mine.indexOf(r.id)>=0?' mine gone':D.theirs.indexOf(r.id)>=0?' theirs gone':'')+'" data-ch="'+r.id+'" aria-label="'+esc(r.n)+'">'+this.img(r)+'</button>').join('')+'</div><div class="swipe">SWIPE FOR MORE</div><div class="dtl">'+info+
   (B?'<div class="rules"><p><b>THE LEAGUE OFFICE.</b> The valley was promised to the sprouts and the buddies under the Great Lantern at Sunkeep. Then lil Bottie nuked the Data Center, the Lantern cracked and went dark, and King Bibi raised the Dome. Temporarily.</p><p>Mistake Bay is the show. Everybody on it is somebody from the valley turned inside out, which is why they all have an opposite.</p><p>The Lantern Bunting Association is what the two casts do about each other now: four bases in a small room, a ball with a light in it, and whatever they were already holding. Nobody swings. That is the whole league.</p></div>':'')+'</div></div>'+
   '<div class="dbar"><button class="big alt sm" data-act="'+(B?'title':'setup')+'">BACK</button><span class="grow">'+(B||done?'':mineT?'YOUR PICK':'THEIR PICK…')+'</span>'+(B?'<button class="big sm" data-act="places">WHERE THEY ARE FROM</button>':done?'<button class="big sm" data-act="vs">TO THE GAME</button>':'<button class="big sm" data-act="pick" '+(c&&mineT&&!taken.has(c.id)?'':'disabled')+'>DRAFT'+(c&&mineT&&!taken.has(c.id)?' '+esc(c.n.split(' ').pop()):'')+'</button>')+'</div>',c?'stage':false,D.keep);D.keep=false;
  if(!B&&!done&&!mineT&&!D.wait){D.wait=setTimeout(()=>{D.wait=0;this.cpuPick()},1100)}},
 cpuPick(){const D=this.D;if(!D||D.browse||D.n>=10)return;const taken=new Set(D.mine.concat(D.theirs)),pool=ROSTER.filter(r=>!taken.has(r.id));
  const pitcher=!D.theirs.length,val=c=>pitcher?c.st.arm*1.2+c.st.touch:c.st.pop+c.st.touch+c.st.wheels+c.st.glove*.6;
  let ch=null;const last=D.mine[D.mine.length-1],opp=last&&CHX[CHX[last].opp];
  if(opp&&!taken.has(opp.id)&&RND()<.85)ch=opp;else{pool.sort((a,b)=>val(b)-val(a));ch=pool[Math.floor(RND()*Math.min(4,pool.length))]}
  D.theirs.push(ch.id);D.n++;D.msg='';D.note='THEY TAKE '+ch.n+(opp===ch?', '+CHX[last].n+"'S OPPOSITE":'');D.sel=ch.id;SND.play('pick');this.draft()},
 teams(){const o=this.opt;if(o.team==='DRAFT'&&this.D&&this.D.n>=10){const P=id=>CHX[id].n;
   const tn=TNAMES[o.tname],on=TNAMES[(o.tname+3+this.D.theirs[0].length)%TNAMES.length],oc=TCOLS[(o.tcol+2+this.D.theirs[0].length%3)%TCOLS.length];
   return[{name:tn,short:tn.replace('THE ','').slice(0,9),col:TCOLS[o.tcol],ids:this.D.mine},{name:on,short:on.replace('THE ','').slice(0,9),col:oc,ids:this.D.theirs}]}
  const k=o.team==='MB'?'MB':'PL';return[PRESET[k],PRESET[k==='PL'?'MB':'PL']]},
 /* BACKYARD RULE: everybody has good days and bad days */
 rollDays(){const T=this.teams();this.days={};T.forEach(t=>t.ids.forEach(id=>{const r=RND();if(r<.17)this.days[id]=1;else if(r<.34)this.days[id]=-1}))},
 vs(){this.rollDays();const T=this.teams(),A=ARX[this.opt.arena],o=this.opt;
  const side=(t,you)=>{const br=t.name==='POCKET LANTERN'?'PL':t.name==='MISTAKE BAY'?'MB':'';return'<div class="side" style="--tc:'+t.col+'"><h4 class="'+br+'">'+(br==='MB'?'Mistake Bay':esc(t.name))+(you&&o.you!=='watch'?'<em>YOU</em>':'')+'</h4>'+t.ids.map((id,i)=>{const c=CHX[id];const d=this.days[id];return'<div class="pl" style="--cc:'+(c.col||'#ffbe3b')+'">'+this.img(c)+'<div><b>'+(i?'':'<em>P</em>')+esc(c.n)+'</b><span>'+esc(c.tag)+'</span>'+(d?'<i class="'+(d>0?'hot':'cold')+'">'+(d>0?'HOT TODAY':'COLD TODAY')+'</i>':'')+'</div></div>'}).join('')+'</div>'};
  const riv=T[0].ids.filter(id=>T[1].ids.indexOf(CHX[id].opp)>=0).map(id=>CHX[id].n+' / '+CHX[CHX[id].opp].n);
  this.show(BB+'<h2>TONIGHT AT '+A.name+'</h2><div class="tagl">'+A.sub+'</div><div class="vs">'+side(T[0],1)+'<div class="vsx">VS</div>'+side(T[1])+'</div>'+
   (riv.length?'<div class="chips">OPPOSITES ON THE SAME FLOOR'+riv.map(r=>'<i>'+esc(r)+'</i>').join('')+'</div>':'')+
   '<div class="rules">'+A.rules.map(r=>'<p>'+r+'</p>').join('')+'<p>'+FIELDTXT[o.field]+'</p></div>'+
   '<div class="dbar"><button class="big alt sm" data-act="setup">BACK</button><span class="grow">'+o.innings+' INNINGS<small>'+['ROOKIE','VETERAN','LEGEND'][o.diff]+' ON THE OTHER SIDE</small></span><button class="big sm" data-act="play">PLAY BALL</button></div>',true)},
 play(){const o=this.opt,T=this.teams(),you={name:T[0].name,short:T[0].short,col:T[0].col,roster:T[0].ids,human:o.you!=='watch'},cpu={name:T[1].name,short:T[1].short,col:T[1].col,roster:T[1].ids,human:o.you==='2p'};
  if(this.G&&this.G.over)this.rollDays();const G=this.G=new Game({arena:o.arena,innings:+o.innings,diff:+o.diff,days:this.days,fielders:o.field,vip:VIP.book,teams:o.you==='last'?[cpu,you]:[you,cpu]});this.youIx=o.you==='last'?1:0;this.frLive=null;DEVMOD={};this.startGame(G)},
 startGame(G){G.bk=[TRK.blank(),TRK.blank()];G.pbk={};G.blind=G.t[0].human&&G.t[1].human;
  this.V.setGame(G);this.inGame=true;this.paused=false;this.seen={};$('#hud').classList.remove('brk');$('#brk').classList.remove('go');this.sayQ=[];this.finalShown=false;this.mst={};this._rn=null;$('#menu').classList.add('hide');$('#hud').classList.remove('hide');SND.music(false);this.scrK='';
  G.t.forEach((t,i)=>{const e=$('#tm'+i);e.querySelector('b').textContent=t.short;e.querySelector('i').style.background=t.col});
  this.layout();$('#say').classList.remove('go');this.sayT=0;this.mode=null;this.call('PLAY BALL!','wht',G.arena.name);SND.play('charge');this.lastKey='';
  G.ev.forEach(e=>this.on(e));G.ev.length=0},
 final(){SND.ambOff();const G=this.G,w=G.winner,me=this.youIx,watch=!this.frLive&&this.opt.you==='watch';$('#brk').classList.remove('go');$('#hud').classList.add('hide');
  const fr=this.frLive;if(G.bk){G.t.forEach((t,k)=>{if(t.human&&(!G.blind||k===me)&&!(fr&&this.F&&this.F.owner&&!G.blind))TRK.add(VIP.book,G.bk[k])});VIP.save()}if(fr)this.frFinal(G);
  if(!watch&&!fr){if(w<0)this.rec.t++;else if(w===me)this.rec.w++;else this.rec.l++;const T=G.t[me];T.roster.forEach(c=>{const k=this.car[c.id]||(this.car[c.id]={g:0,ab:0,h:0,hr:0,r:0,pg:0,pk:0}),b=T.box[c.id],q=T.pits[c.id];k.g++;k.ab+=b.ab;k.h+=b.h;k.hr+=b.hr;k.r+=b.r;k.k=(k.k||0)+b.k;k.bb=(k.bb||0)+b.bb;if(q){k.pg++;k.pk+=q.k;k.pp=(k.pp||0)+q.p;k.ph=(k.ph||0)+q.h;k.pr=(k.pr||0)+q.r}});
   /* YOUR RECORD (twenty-seventh pass): runs for and against, a line per room, and the game itself goes in the history */
   {const r=this.rec,O=G.t[1-me],rm=r.rm||(r.rm={}),a=rm[G.arena.id]||(rm[G.arena.id]=[0,0,0]);r.rf=(r.rf||0)+T.runs;r.ra=(r.ra||0)+O.runs;a[w<0?2:w===me?0:1]++;
    const top=T.roster.slice(1).map(c=>({c,b:T.box[c.id]})).sort((x,y)=>(y.b.h+y.b.hr*2+y.b.r)-(x.b.h+x.b.hr*2+x.b.r))[0];
    this.hist.unshift({t:Date.now(),a:G.arena.id,me:T.short,op:O.short,s:[T.runs,O.runs],w:w<0?'T':w===me?'W':'L',st:top?top.c.id:'',sl:top?top.b.h+' FOR '+top.b.ab+(top.b.hr?', '+top.b.hr+' HR':''):'',p2:G.blind?1:0,wo:G.walkoff?1:0});if(this.hist.length>40)this.hist.length=40}
   this.save()}
  const n=Math.max(G.t[0].line.length,G.t[1].line.length),hd=Array.from({length:n},(_,i)=>'<th>'+(i+1)+'</th>').join('');
  const row=t=>'<tr><td style="color:'+t.col+'">'+esc(t.short)+'</td>'+Array.from({length:n},(_,i)=>'<td>'+(t.line[i]===undefined?'':t.line[i])+'</td>').join('')+'<td class="tot">'+t.runs+'</td><td>'+t.hits+'</td></tr>';
  const best=t=>t.roster.slice(1).map(c=>({c,b:t.box[c.id]})).sort((a,b)=>(b.b.h+b.b.hr*2+b.b.r)-(a.b.h+a.b.hr*2+a.b.r))[0];
  const boxT=t=>'<table class="line box"><tr><th style="text-align:left;color:'+t.col+'">'+esc(t.name)+'</th><th>AB</th><th>H</th><th>R</th><th>HR</th><th>K</th><th>BB</th></tr>'+(t.order||t.roster.slice(1)).map(c=>{const b=t.box[c.id];return'<tr><td>'+esc(c.n)+(G.fire[c.id]?' <em class="hot">ON FIRE</em>':'')+'</td><td>'+b.ab+'</td><td>'+b.h+'</td><td>'+b.r+'</td><td>'+b.hr+'</td><td>'+b.k+'</td><td>'+b.bb+'</td></tr>'}).join('')+
   t.roster.filter(c=>t.pits[c.id]).sort((a,b)=>(b===t.start)-(a===t.start)).map(c=>{const q=t.pits[c.id];return'<tr><td colspan="7" class="pline">'+(c===t.start?'ON THE HILL':'IN RELIEF')+': '+esc(c.n)+' · '+q.k+' K · '+q.p+' PITCHES · '+q.h+' HITS · '+q.r+' RUNS</td></tr>'}).join('')+'</table>';
  const head=w<0?'A TIE. NOBODY IS HAPPY.':(G.walkoff?'WALK-OFF! ':'')+(watch?G.t[w].name+' WIN':w===me?'YOU WIN!':'YOU LOSE.');
  SND.play(w===me||watch?'win':'lose');
  /* thirty-seventh pass (ours): THE STARS OF THE GAME. The three best days on either side, hitters and arms, each with a line of their own from the canon: what they say if their side won (or tied), what they say when it goes wrong if it lost. The canon arcade ending of the winners' top star closes it. The scoring of who is a star is ours; every quoted line is canon. */
  const stars=[];G.t.forEach((t,ti)=>{const won=w<0||ti===w;t.roster.slice(1).forEach(c=>{const b=t.box[c.id];if(b)stars.push({c,ti,won,sc:b.h+b.hr*2+b.r+b.bb*.3+(won?.5:0)-(b.ab?0:9),ln:b.h+' FOR '+b.ab+(b.hr?' · '+b.hr+' HR':'')+(b.r?' · '+b.r+' R':'')})});
   t.roster.filter(c=>t.pits[c.id]).forEach(c=>{const q=t.pits[c.id];stars.push({c,ti,won,sc:q.k*.9+Math.min(1.5,q.p/12)-q.r*.6-q.h*.2+(won?.8:0),ln:'ON THE HILL · '+q.k+' K · '+q.r+' RUN'+(q.r===1?'':'S')})})});
  const st3=[],sn=new Set();stars.sort((x,y)=>y.sc-x.sc).forEach(x=>{if(st3.length<3&&!sn.has(x.c.id)){sn.add(x.c.id);st3.push(x)}});
  const line=x=>esc(pick(!x.won&&x.c.hurt&&x.c.hurt.length?x.c.hurt:x.c.q)),endc=st3.find(x=>w>=0&&x.ti===w&&typeof ENDING!=='undefined'&&ENDING[x.c.id]),res=w<0?'T':watch||w===me?'W':'L';
  const conf=res==='W'?'<div class="confetti" aria-hidden="true">'+Array.from({length:28},(_,i)=>'<i style="left:'+((i*37)%100)+'%;background:'+['#ffbe3b','#35d8ae','#ff6a5c','#fff1d6','#7ab8ff'][i%5]+';animation-delay:'+((i*53)%90)/100+'s;--dx:'+(((i*29)%60)-30)+'px"></i>').join('')+'</div>':'';
  this.show(BB+conf+'<div class="fin '+res+'"><h2 class="fh">'+head+'</h2><div class="fsc">'+G.t.map((t,i)=>'<div class="ft'+(w===i?' won':'')+'" style="--tc:'+t.col+'"><b>'+esc(t.short)+'</b><span>'+t.runs+'</span></div>').join('<i>FINAL</i>')+'</div></div><table class="line"><tr><th></th>'+hd+'<th>R</th><th>H</th></tr>'+row(G.t[0])+row(G.t[1])+'</table>'+
   '<h3 class="sth">★ STARS OF THE GAME</h3><div class="stars">'+st3.map((x,i)=>'<div class="star s'+(i+1)+(x.won?'':' lost')+'" style="--cc:'+(x.c.col||'#ffbe3b')+'"><em>'+['1ST','2ND','3RD'][i]+' STAR</em>'+this.img(x.c)+'<div class="inf"><b>'+esc(x.c.n)+'</b><small>'+esc(G.t[x.ti].short)+' · '+x.ln+'</small><q>'+line(x)+'</q></div></div>').join('')+'</div>'+
   (endc?'<div class="endc" style="--cc:'+(endc.c.col||'#ffbe3b')+'"><small>HOW IT ENDS FOR '+esc(endc.c.n)+'</small><b>'+esc(ENDING[endc.c.id][0])+'</b><p>'+esc(ENDING[endc.c.id][1])+'</p></div>':'')+
   '<div class="row">'+boxT(G.t[0])+boxT(G.t[1])+'</div>'+
   (fr?'<div class="dbar"><span class="grow">IT IS IN THE BOOKS</span><button class="big sm" data-act="fr:hub">THE FRONT OFFICE</button></div>':'<div class="dbar"><button class="big alt sm" data-act="setup">NEW GAME</button><span class="grow"></span><button class="big sm" data-act="play">PLAY IT AGAIN</button></div>'),true)},
 /* the break between halves: who starred, what they have to say about it, what is next */
 brk(e){const G=this.G,s=e.sum,ord=n=>n+(['TH','ST','ND','RD'][n%10>3||(n>10&&n<14)?0:n%10]),bt=G.t[s.bat],other=1-s.bat;let a,at,b,b2,sad;
  if(s.hero&&(s.r>0||s.h>1)){a=s.hero;at=s.bat;b=s.pitcher;b2=other;sad=s.r>0}else{a=s.pitcher;at=other;b=s.last;b2=s.bat;sad=true}
  const opp=G.t[1-at].roster.find(c=>c.id===a.opp);if(opp){b=opp;b2=1-at}
  Object.assign(G.brk,{a,at,b,bt:b2,sad});
  let la,lb;const pl=a.side==='PL'?a:b,m=b.id===a.opp?(typeof loreVsPair!=='undefined'?loreVsPair(this.vsG===G?this.seenX:(this.vsG=G,this.seenX={}),pl.id):MIRROR[pl.id]):null;
  if(m){la=a===pl?m[0]:m[1];lb=b===pl?m[0]:m[1]}else{const bn=RND()<.75?this.banter(G,a,b):null;if(bn){const fa=bn.find(x=>x[0]===a),fb=bn.find(x=>x[0]===b);la=fa?fa[1]:this.lineFor(a,'hit',b);lb=fb?fb[1]:this.lineFor(b,'out',a)}else{la=this.lineFor(a,sad?'hit':'pk',b)||pick(a.q);lb=this.lineFor(b,sad?'pg':'out',a)||pick(b.hurt||b.q)}}
  const today=(c,ti)=>{if(c===G.t[ti].roster[0]){const p=G.t[ti].pit;return p.k+' K · '+p.p+' PITCHES · '+p.h+' HITS'}const x=G.t[ti].box[c.id];return x.ab?x.h+' FOR '+x.ab+(x.hr?' · '+x.hr+' HR':'')+(x.r?' · '+x.r+' R':''):'NOT UP YET'};
  const n=Math.max(G.t[0].line.length,G.t[1].line.length),row=t=>'<tr><td style="color:'+t.col+'">'+esc(t.short)+'</td>'+Array.from({length:n},(_,i)=>'<td>'+(t.line[i]===undefined?'':t.line[i])+'</td>').join('')+'<td class="tot">'+t.runs+'</td></tr>';
  const nx=G.t[G.half],due=[0,1,2].map(i=>(nx.order||nx.roster.slice(1))[(nx.bat+i)%(nx.order||[0,0,0,0]).length]);/* (forty-second pass) from the order of five: the pitcher bats fifth */
  const qrow=(c,ti,l,r)=>'<div class="bq'+(r?' r wait':'')+'">'+this.img(c)+'<div><b>'+esc(c.n)+' · '+today(c,ti)+(G.fire[c.id]?' · <em class="hot">ON FIRE</em>':'')+'</b><span>“'+esc(l)+'”</span></div></div>';
  $('#brk').innerHTML='<div class="bt">'+(s.bat?'END OF THE ':'MIDDLE OF THE ')+ord(s.inn)+'</div>'+
   '<table class="line"><tr><th></th>'+Array.from({length:n},(_,i)=>'<th>'+(i+1)+'</th>').join('')+'<th>R</th></tr>'+row(G.t[0])+row(G.t[1])+'</table>'+
   '<div class="spn">'+this.sponsor(s,ord)+'</div>'+
   '<div class="bs">'+(s.bat?'BOTTOM ':'TOP ')+s.inn+' · '+esc(bt.short)+': '+s.r+' RUN'+(s.r===1?'':'S')+' · '+s.h+' HIT'+(s.h===1?'':'S')+' · '+s.lob+' LEFT ON · '+s.k+' STRUCK OUT</div>'+
   qrow(a,at,la)+qrow(b,b2,lb,1)+
   (s.cond?'<div class="bc"><b>NEXT HALF: '+esc(s.cond.n)+'.</b> '+esc(s.cond.d)+'</div>':'')+
   '<div class="bd"><i>DUE UP FOR '+esc(nx.short)+'</i>'+due.map(c=>this.img(c)+'<u>'+esc(c.n.split(' ').pop())+'</u>').join('')+'</div><div class="bk">TAP TO PLAY ON</div>';
  $('#brk').classList.add('go');$('#hud').classList.add('brk');/* (ours) nothing left over from the last play sits on the card */['#call','#cut'].forEach(q=>{const x=$(q);if(x)x.classList.remove('go')});this.V.talkId=a.id;this.V.talkT=this.V.t+1.5;clearTimeout(this.bqT);this.bqT=setTimeout(()=>{this.V.talkId=b.id;this.V.talkT=this.V.t+2.2;const e=document.querySelector('#brk .bq.wait');if(e){e.classList.remove('wait');SND.play('click')}},1500);$('#say').classList.remove('go');this.sayQ=[];$('#booth').classList.remove('go')},
 /* THE READ (thirty-first pass). Mistake Bay is the show, and a show has sponsors. Between halves one of the Bay's own places gets its name read out, with the line that is under its name in the fighter. The places and their lines are theirs; reading them out is ours. */
 /* thirty-seventh pass: the read is one of four kinds in turn, so a seven-inning game does not hear the same one twice: a Mistake Bay place and its line (canon, as before),
    a valley place and its line (canon), one transaction off somebody in this game's Screwdriver Podcast sheet (canon, word for word), or a notice of ours (lore.js) */
 sponsor(s,ord){if(typeof HOMES==='undefined')return'';const G=this.G,k=(s.inn-1)*2+s.bat,sd=G.arena.id.length,half=(s.bat?'THE BOTTOM OF THE ':'THE TOP OF THE ')+ord(s.inn),ty=(k+sd)%4,j=Math.floor((k+sd)/4);
  const side=x=>Object.keys(HOMES).filter(q=>HOMES[q].side===x),place=(L,j,w)=>{const h=HOMES[L[j%L.length]];return half+w+'<b>'+esc(h.n)+'</b>. '+esc(h.sub.toUpperCase())};
  if(ty===1&&typeof POD!=='undefined'){const ppl=G.t[0].roster.concat(G.t[1].roster).filter(c=>POD[c.id]&&POD[c.id][0]);if(ppl.length){const c=ppl[(j*7+sd)%ppl.length],it=POD[c.id][0].split(';'),x=it[(j*3+s.inn)%it.length].split('=');return half+' WAS PAID FOR BY <b>'+esc(c.n)+'</b>, ACCORDING TO THE SCREWDRIVER PODCAST. '+esc(x[0])+' '+esc(x[1]||'')+'.'}}
  if(ty===2&&typeof LORE!=='undefined'){const n=LORE.notice[(j*5+sd)%LORE.notice.length];return'A NOTICE FROM <b>'+esc(n[0])+'</b>. '+esc(n[1])}
  if(ty===3){const L=side('PL');if(L.length)return place(L,j*3+sd,' COMES TO YOU FROM THE VALLEY, FROM ')}
  const L=side('MB');if(!L.length)return'';return place(L,j+sd,' WAS BROUGHT TO YOU BY ')},
 /* WHERE THEY ARE FROM: every place in the two casts' worlds, the line under its name, and who in this league calls it home. All of it from the fighter's data, as written. */
 places(){if(typeof HOMES==='undefined')return this.league();const by={};ROSTER.forEach(c=>{(by[c.home]=by[c.home]||[]).push(c)});
  /* the plan of the place as the fighter lays it out: its true proportions, a solid line where there is a wall and a broken one where you can go off */
  const plan=(h,col)=>{const W=92,H=62,E=h.edge||[0,0,0,0],ln=(x1,y1,x2,y2,w)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+(w?'#fff3d6':col)+'" stroke-width="'+(w?5:2.5)+'"'+(w?' stroke-linecap="square"':' stroke-dasharray="5 5" opacity=".8"')+'/>';
   if(h.r){const r=Math.min(H/2-5,26);return'<svg viewBox="0 0 '+W+' '+H+'" class="pln"><circle cx="'+W/2+'" cy="'+H/2+'" r="'+r+'" fill="'+col+'" fill-opacity=".28" stroke="'+col+'" stroke-width="2.5" stroke-dasharray="5 5"/><circle cx="'+W/2+'" cy="'+H/2+'" r="3" fill="#ffbe3b"/></svg>'}
   const k=Math.min((W-12)/(h.hx*2||1),(H-12)/(h.hz*2||1)),w=h.hx*2*k,d=h.hz*2*k,x0=(W-w)/2,y0=(H-d)/2;
   return'<svg viewBox="0 0 '+W+' '+H+'" class="pln"><rect x="'+x0+'" y="'+y0+'" width="'+w+'" height="'+d+'" fill="'+col+'" fill-opacity=".28"/>'+ln(x0,y0,x0+w,y0,E[0])+ln(x0,y0+d,x0+w,y0+d,E[1])+ln(x0,y0,x0,y0+d,E[2])+ln(x0+w,y0,x0+w,y0+d,E[3])+'<circle cx="'+W/2+'" cy="'+H/2+'" r="3" fill="#ffbe3b"/></svg>'};
  const edges=h=>{const E=h.edge||[],n=E.filter(Boolean).length;return h.r?'ROUND · NO WALLS':n===4?'WALLED ALL ROUND':n===0?'OPEN ON EVERY SIDE':n+' WALL'+(n===1?'':'S')+' · '+(4-n)+' OPEN'};
  const card=k=>{const h=HOMES[k],L=by[k]||[],pl=h.side==='PL',col=pl?'#35d8ae':'#ff6a5c';return'<div class="pcd '+(pl?'PL':'MB')+(L.length?'':' mt')+'">'+plan(h,col)+'<div class="pin"><h3>'+esc(h.n)+'</h3><div class="sub">'+esc(h.sub)+'</div><div class="pm"><span>'+edges(h)+'</span>'+(h.out&&h.out!=='RING OUT'?'<em>GO OFF THE EDGE: '+esc(h.out)+'</em>':'')+'</div>'+
    (L.length?'<div class="who">'+L.map(c=>'<button data-act="who:'+c.id+'">'+this.img(c)+'<b>'+esc(c.n)+'</b></button>').join('')+'</div>':'')+'</div></div>'};
  const side=sd=>{const ks=Object.keys(HOMES).filter(k=>(HOMES[k].side==='PL')===(sd==='PL')),full=ks.filter(k=>by[k]).sort((a,b)=>by[b].length-by[a].length),rest=ks.filter(k=>!by[k]);
   return'<div class="pside '+sd+'"><div class="phd">'+(sd==='PL'?'<span class="cart"><em>'+LANT+'POCKET LANTERN</em><small>THE VALLEY</small></span>':'<span class="show">Mistake Bay<small><i class="air"></i>THE SHOW</small></span>')+'<i>'+ks.length+' PLACES · '+full.reduce((a,k)=>a+by[k].length,0)+' IN THE LEAGUE</i></div>'+full.map(card).join('')+(rest.length?'<div class="pal">ALSO ON THE MAP. NOBODY IN THE LEAGUE CALLS THESE HOME.</div>'+rest.map(card).join(''):'')+'</div>'};
  this.show(BB+'<h2>WHERE THEY ARE FROM</h2><div class="tagl">THE VALLEY WAS PROMISED TO THE SPROUTS AND THE BUDDIES 3,000 YEARS AGO, UNDER THE GREAT LANTERN AT SUNKEEP. MISTAKE BAY IS THE SHOW.</div><div class="tagl" style="opacity:.75;font-size:12px">A SOLID LINE IS A WALL. A BROKEN LINE IS AN EDGE YOU CAN GO OFF. TAP A FACE TO READ ABOUT THEM.</div><div class="plc">'+side('PL')+side('MB')+'</div><div class="dbar"><button class="big alt sm" data-act="league">BACK</button><span class="grow"></span></div>',true)},
 /* TIME OUT: the side in the field can send a hitter out to pitch. Their arms, and how tired the one out there is. */
 reliefHtml(){const G=this.G,T=G.def;if(!T.human||(G.phase!=='select'&&G.phase!=='intro'))return'';const P=T.roster[0],pct=c=>Math.round((1-G.arm(c))*100);
  return'<div class="relief"><b>'+esc(P.n)+' HAS THROWN '+(G.pc[P.id]||0)+'. ARM AT '+pct(P)+'%.</b><span>SEND SOMEBODY ELSE OUT. '+esc(P.n.split(' ').pop())+' KEEPS THEIR SPOT IN THE ORDER.</span>'+T.roster.slice(1).map(c=>'<button class="big alt sm" data-act="relief" data-id="'+c.id+'">'+esc(c.n)+' <small>ARM '+statN(c.st.arm)+' · TOUCH '+statN(c.st.touch)+' · '+pct(c)+'% FRESH</small></button>').join('')+'</div>'},
 pause(){if(!this.inGame||this.G.over)return;this.paused=true;const G=this.G;this.show(BB+'<div class="panel"><h2>TIME OUT</h2><div class="tagl">'+esc(G.t[0].short)+' '+G.t[0].runs+' · '+esc(G.t[1].short)+' '+G.t[1].runs+' · '+(G.half?'BOTTOM':'TOP')+' OF '+G.inning+'</div><button class="big" data-act="resume">BACK TO IT</button>'+this.reliefHtml()+'<button class="big alt sm" data-act="prules">HOUSE RULES</button><button class="big alt sm" data-act="pcontrols">CONTROLS</button><button class="big alt sm" data-act="quit">QUIT TO TITLE</button><div class="foot">'+this.sndPill()+'</div></div>',true)},

 /* ---------- buttons ---------- */
 bind(){
  $('#rpm').addEventListener('pointerdown',e=>{e.stopPropagation();this.rpGo()});
  document.addEventListener('pointerdown',e=>{if(this.rp)this.rpEnd();SND.init();if(SND.ctx&&SND.ctx.state==='suspended')SND.ctx.resume();if(!this.inGame&&this.opt.sound)SND.music(true)},{passive:true});
  $('#menu').addEventListener('click',e=>{const b=e.target.closest('button,[data-act]');if(!b||b.disabled)return;SND.play('click');const a=b.dataset.act,s=b.dataset.set;
   if(a&&a.slice(0,3)==='fr:'){this.frAct(a.slice(3),b);return}
   if(b.dataset.cyc){const[k,v]=b.dataset.cyc.split(':');this.opt[k]=(this.opt[k]+ +v+TNAMES.length)%TNAMES.length;this.save();this.setup(true);return}
   if(s){const[k,v]=s.split(':');this.opt[k]=k==='sound'?v==='1':k==='innings'||k==='diff'||k==='tcol'?+v:v;this.save();if(k==='sound'){SND.on=this.opt.sound;SND.music(SND.on);this.title()}else{if(k==='arena')this.V.setArena(v);this.setup(true)}return}
   if(b.dataset.ch){this.D.sel=b.dataset.ch;this.D.keep=true;this.draft();return}
   if(b.dataset.filter){this.D.filter=b.dataset.filter;this.draft();return}
   if(a==='snd'){this.opt.sound=!this.opt.sound;SND.on=this.opt.sound;this.save();SND.music(SND.on&&!this.inGame);if(this.paused)this.pause();else this.title();return}
   if(a==='setup'){if(this.D&&this.D.wait)clearTimeout(this.D.wait);this.inGame=false;$('#hud').classList.add('hide');this.V.G=null;this.setup()}
   else if(a==='title'){this.title()}else if(a==='league')this.league();else if(a==='places')this.places();else if(a.indexOf('who:')===0){this.league();this.D.sel=a.slice(4);this.draft()}else if(a==='record'){this.wipeArm=0;this.record()}else if(a==='recwipe'){if(this.wipeArm){this.rec={w:0,l:0,t:0};this.car={};this.hist=[];this.wipeArm=0;this.save()}else this.wipeArm=1;this.record()}else if(a==='rules')this.rules();else if(a==='prules')this.rules('pauseback');else if(a==='controls')this.controls();else if(a==='pcontrols')this.controls('pauseback');else if(a==='pauseback')this.pause();
   else if(a==='next'){if(this.opt.team==='DRAFT')this.draftStart();else this.vs()}
   else if(a==='pick'){const D=this.D,p2=this.opt.you==='2p';if(D.sel&&(D.order[D.n]===0||p2)&&D.mine.concat(D.theirs).indexOf(D.sel)<0){(D.order[D.n]?D.theirs:D.mine).push(D.sel);D.n++;D.msg='';D.note='';SND.play('draft');this.draft()}}
   else if(a==='vs')this.vs();else if(a==='play')this.play();
   else if(a==='resume'){this.paused=false;$('#menu').classList.add('hide')}
   else if(a==='relief'){const G=this.G;if(G&&G.changePitcher(G.t.indexOf(G.def),b.dataset.id)){this.paused=false;$('#menu').classList.add('hide');this.ptypes()}}
   else if(a==='quit'){SND.ambOff();this.paused=false;this.frLive=null;this.G=null;this.title();SND.music(this.opt.sound)}});
  $('#pause').addEventListener('click',()=>this.pause());
  $('#brk').addEventListener('click',()=>{if(this.G)this.G.skipBreak()});
  const dn=(el,fn)=>el.addEventListener('pointerdown',e=>{e.preventDefault();fn(e)});
  /* pitching */
  const zp=$('#zonepad'),aim=e=>{const r=zp.getBoundingClientRect(),G=this.G;if(!G)return;G.setAim(((e.clientX-r.left)/r.width-.5)*1.24,1.42-((e.clientY-r.top)/r.height)*1.22)};
  let drag=false;zp.addEventListener('pointerdown',e=>{drag=true;zp.setPointerCapture(e.pointerId);aim(e)});zp.addEventListener('pointermove',e=>{if(drag)aim(e)});zp.addEventListener('pointerup',()=>drag=false);zp.addEventListener('pointercancel',()=>drag=false);
  dn($('#ptypes'),e=>{const b=e.target.closest('button');if(b&&this.G&&!b.disabled){this.G.setPitch(b.dataset.p);SND.play('click')}});
  dn($('#throw'),()=>this.throwBtn());
  /* hitting */
  $$('#aimrow [data-aim]').forEach(b=>dn(b,()=>this.aimBy(+b.dataset.aim)));
  $$('[data-bunt]').forEach(b=>dn(b,()=>this.buntBtn(b.dataset.bunt)));
  dn($('#superb'),()=>{if(this.G)this.G.useSuper()});
  dn($('#gob'),()=>this.goBtn());
  /* fielding */
  $$('#fd [data-base]').forEach(b=>dn(b,()=>this.fieldBtn(b.dataset.base)));
  addEventListener('keydown',e=>{const k=e.key.toLowerCase(),G=this.G;if(k==='escape'||k==='p'){if(this.paused){this.paused=false;$('#menu').classList.add('hide')}else this.pause();return}
   if(!this.inGame||this.paused||!G||e.repeat&&k===' ')return;if(this.rp){this.rpEnd();return}if(k==='r'&&G.phase==='dead'){this.rpGo();return}const ph=G.phase;let used=true;const kd=this.kbT(G.def),ko=this.kbT(G.off),both=kd&&ko;
   /* two on one keyboard: the hitter's keys still work while the pitcher is setting up (aim with , and .) */
   if(both&&ph!=='live'&&ph!=='flight'){if(k===',')return this.aimBy(-1);if(k==='.')return this.aimBy(1);if(k==='q')return void G.useSuper()}
   if(kd&&(ph==='select'||ph==='intro'||ph==='windup')){const st=.07;
    if(k==='arrowleft')G.setAim(G.aim.x-st,G.aim.y);else if(k==='arrowright')G.setAim(G.aim.x+st,G.aim.y);else if(k==='arrowup')G.setAim(G.aim.x,G.aim.y+st);else if(k==='arrowdown')G.setAim(G.aim.x,G.aim.y-st);
    else if('1234'.indexOf(k)>=0&&k)G.setPitch(repOf(G.pitcher()).concat('sig')[+k-1]);else if(k===' '||k==='enter')this.throwBtn();else used=false}
   else if(ko&&ph!=='live'){if(k==='arrowleft')this.aimBy(-1);else if(k==='arrowright')this.aimBy(1);else if(k==='a'||k==='z')this.buntBtn('soft');else if(k==='s'||k==='x')this.buntBtn('aim');else if(k==='d'||k==='c')this.buntBtn('power');else if(k==='q'){G.useSuper()}else used=false}
   else if(ph==='live'&&kd){if(k==='arrowright')this.fieldBtn('1');else if(k==='arrowup')this.fieldBtn('2');else if(k==='arrowleft')this.fieldBtn('3');else if(k==='arrowdown')this.fieldBtn('4');else if(k==='t')this.fieldBtn('tag');else used=false}
   else used=false;
   /* the runners' key works beside the fielder's on a shared keyboard */
   if(ph==='live'&&ko&&(!kd||!used)){if(k==='g'||(!kd&&(k===' '||k==='enter'||k==='arrowup'))){this.goBtn();used=true}};
   if(used)e.preventDefault()});
 },
 throwBtn(){const G=this.G;if(!G||!G.def.human)return;if(G.phase==='select'){G.startWindup()}else if(G.phase==='windup')G.release()},
 aimBy(d){const G=this.G;if(!G||!G.off.human||G.phase==='live')return;G.batAim=clamp(G.batAim+d,-2,2);SND.play('click')},
 buntBtn(t){const G=this.G;if(!G||!G.off.human)return;if(G.phase!=='flight')return;const r=G.bunt(t);if(!r)return;
  this.tbar(r)},
 /* THE TIMING BAR (ours, twenty-third pass; Will: "need more hit feedback, timing feedback"). After every bunt: where in the window you were, by how much, what you made of it and how hard it came off. */
 tbar(r){const el=$('#tbar'),ms=Math.round(Math.abs(r.dt)*1000),u=clamp(r.dt/r.ww,-1.25,1.25),gw=clamp(r.pw/r.ww,.04,.5),q=r.q||0;
  const word=r.whiff?(Math.abs(r.dt)>r.ww?(r.dt<0?'TOO EARLY':'TOO LATE'):'NOT A STRIKE: COULD NOT REACH IT'):r.perfect?'PERFECT':q>.8?'SQUARE':q>.6?'SOLID':q>.38?'GOT A PIECE':'WEAK',col=r.whiff?'#ff5a4a':r.perfect?'#7ae86a':q>.6?'#ffd23a':'#ffb060';
  el.innerHTML='<div class="tw" style="color:'+col+'">'+word+(r.perfect?'':' · '+ms+' MS '+(r.dt<0?'EARLY':'LATE'))+'</div><div class="tb"><i class="g" style="left:'+(50-gw*40)+'%;right:'+(50-gw*40)+'%"></i><i class="m" style="left:'+(50+u*40)+'%;background:'+col+'"></i><span class="l">EARLY</span><span class="r">LATE</span></div>'+(r.whiff?'':'<div class="ts">'+Math.round(r.sp*2.237)+' MPH OFF THE '+(this.G.batter.wpn||'BAT').split(' ').pop()+' · '+(r.la<-2?Math.round(-r.la)+'° DOWN':Math.round(Math.max(0,r.la))+'° UP')+(KINDN[r.kind]?' · '+KINDN[r.kind][0].replace('!',''):'')+(r.hz>0?' · HOT ZONE':r.hz<0?' · COLD ZONE':'')+'</div>');
  el.className='';void el.offsetWidth;el.className='go';clearTimeout(this.tbT);this.tbT=setTimeout(()=>el.className='',1700);if(!r.whiff&&q>.6&&!r.perfect)this.stop=Math.max(this.stop,.04)},
 goBtn(){const G=this.G;if(G&&G.off.human&&G.stretch())SND.play('charge')},
 fieldBtn(b){const G=this.G;if(!G||!G.def.human||G.phase!=='live')return;if(b==='tag')G.cmdTag();else G.cmdThrow(+b);SND.play('click');this.slow=0},

 /* ---------- the booth ---------- */
 call(t,cls,sub,long){const c=$('#call'),s=$('#sub');c.className='';void c.offsetWidth;c.textContent=t;c.className=(cls||'')+' go'+(long?' long':'');s.textContent=sub||'';s.className=sub?'go':'';clearTimeout(this.subT);this.subT=setTimeout(()=>s.className='',long?2700:1500)},
 tim(t,col){const e=$('#tim');e.textContent=t;e.style.color=col;e.className='go';clearTimeout(this.timT);this.timT=setTimeout(()=>e.className='',700)},
 say(c,text,first){if(!text)return;const it={c,text};if(first)this.sayQ.unshift(it);else if(this.sayQ.length<3)this.sayQ.push(it)},
 /* WHAT THEY SAY (twenty-fourth pass). For a moment in the game, one of that person's lines: their own from the fighter (roster.js) or one of ours written for the ball game (lines2.js),
    half and half where both exist, and never the same one twice running. kind: up hit hr out k pk pg bench. T is who it is aimed at, for the lines with a name in them. */
 lineFor(c,kind,T){const ours=(typeof L2!=='undefined'&&L2[c.id]&&L2[c.id][kind])||[],man=c.id==='kyron'||c.id==='byron',mem=this.saidL||(this.saidL={});
  /* thirty-seventh pass: facing their own opposite, about half the time they say something to that one in particular (lore.js LORE_VS, ours; King Bibi's and Ben Gvir's are their own words) */
  if(T&&T.id===c.opp&&typeof LORE_VS!=='undefined'&&LORE_VS[c.id]&&Math.random()<.55){const o=LORE_VS[c.id],L=/^(hit|hr|pk)$/.test(kind)?o.w:/^(out|k|pg)$/.test(kind)?o.l:null;if(L&&L.length)return loreFresh(mem,c.id,L).replace(/\{T\}/g,T.n)}
  let canon=kind==='up'?(c.hi||[]):kind==='hit'||kind==='hr'?(c.win||c.q).concat(man&&typeof MIS!=='undefined'?MIS.win:[]):kind==='out'||kind==='k'||kind==='pg'?(c.hurt||[]).concat(man&&typeof MIS!=='undefined'?MIS.lose:[]):kind==='pk'?(c.burn&&T?c.burn:c.q):c.q.concat(c.win||[],c.heck||[],c.dirty||[],c.id==='zeke'&&typeof HBTP!=='undefined'?HBTP:[]);
  const pool=ours.length&&canon.length?(RND()<.5?ours:canon):ours.length?ours:canon;if(!pool.length)return'';
  /* nobody says the same thing twice in a short while: the last few lines each person said are skipped while there is anything else (loreFresh, lore.js) */
  const s=typeof loreFresh!=='undefined'?loreFresh(mem,c.id,pool):pick(pool);return s.replace(/\{T\}/g,T?T.n:'YOU')},
 /* BANTER: two of the people in the room, one line each. All of these exchanges are the fighter's own (the VS lines between opposites, the Screwdriver Podcast sheets,
    Brick's J lines and what gets said back, the manosphere questions and the women's answers); the last kind pairs one person's line about somebody with that somebody's reply. */
 banter(G,A2,B2){const all=G.t[0].roster.concat(G.t[1].roster),has=id=>all.find(c=>c.id===id),opts=[],ok=(x,y)=>!A2||((x===A2&&y===B2)||(x===B2&&y===A2));
  for(const c of all){const o=has(c.opp),pl=c.side==='PL'?c:o;if(o&&c.side==='PL'&&MIRROR[pl.id]&&ok(c,o))opts.push(()=>{/* the canon VS pair the first time, then mostly more of ours (lore.js loreVsPair) */const x=typeof loreVsPair!=='undefined'?loreVsPair(this.vsG===G?this.seenX:(this.vsG=G,this.seenX={}),c.id):MIRROR[c.id];return[[c,x[0]],[o,x[1]]]})}
  /* people with history who are not opposites: the van, the J, the babies, the Mayor's office (lore.js LORE_PALS, ours, with their own lines where they have them) */
  if(typeof LORE_PALS!=='undefined')for(const f of LORE_PALS){const a=has(f[0]),b=has(f[2]);if(a&&b&&ok(a,b))opts.push(()=>[[a,f[1]],[b,f[3]]])}
  const bob=has('bobbys');if(bob&&typeof POD!=='undefined')for(const g of all){const sh=g!==bob&&POD[g.id]&&POD[g.id][1];if(!sh||!ok(bob,g))continue;const ix=[];for(let i=0;i<sh.length-1;i++)if(sh[i].slice(0,2)==='B:'&&sh[i+1].slice(0,2)==='G:')ix.push(i);if(ix.length)opts.push(()=>{const i=pick(ix),gl=sh[i+1].slice(2);return[[bob,sh[i].slice(2)],[g,gl==='*'?pick(g.q):gl]]})}
  const br=has('brick');if(br&&typeof JL!=='undefined')for(const t of all){if(t===br||!ok(br,t))continue;const bk=JL.back[t.id]||(t.id==='marcus'?JL.marcus:null);if(bk)opts.push(()=>RND()<.5?[[br,pick(JL.burn).replace(/\{T\}/g,t.n)],[t,pick(bk)]]:[[t,pick(bk)],[br,'J? '+pick(JL.means)]]);else opts.push(()=>[[br,pick(JL.burn).replace(/\{T\}/g,t.n)],[t,this.lineFor(t,'bench')]])}
  if(typeof MIS!=='undefined')for(const kid of ['kyron','byron']){const k=has(kid);if(!k)continue;for(const t of all)if(MIS.back[t.id]&&ok(k,t))opts.push(()=>[[k,pick(MIS.ask)],[t,pick(MIS.back[t.id])]])}
  for(const c of all)if(c.burn&&c.burn.length)for(const t of all)if(t!==c&&G.tix[t.id]!==G.tix[c.id]&&ok(c,t))opts.push(()=>[[c,this.line(c,c.burn,t)],[t,this.lineFor(t,RND()<.5?'out':'bench')]]);
  if(!opts.length)return null;/* the first four kinds are rarer to be eligible for, so they are not drowned out by the last */const fn=pick(opts.length>6&&RND()<.6?opts.slice(0,Math.max(1,opts.findIndex((f,i)=>i>=opts.length*.4))):opts);return fn()},
 line(c,arr,T){if(!arr||!arr.length)return'';return pick(arr).replace(/\{T\}/g,T?T.n:'YOU')},
 on(e){if(this.G.bk)TRK.feed(this.G,e,k=>this.G.bk[k],id=>this.G.pbk[id]||(this.G.pbk[id]={}));const G=this.G,B=G.batter,P=G.pitcher(),A=G.arena,me=G.t[this.youIx],youOff=G.off===me,watch=!this.frLive&&this.opt.you==='watch';
  switch(e.e){
   case 'newpa':{this.trkNew(G);const w=$('#who');w.querySelector('img').src=this.pic[B.id];w.querySelector('b').textContent=B.n;w.querySelector('span').textContent=B.tag;this.whoTag();SND.jingle(B);{const x=G.off.box[B.id],d=G.days[B.id],num=NUM[B.id]!==undefined?NUM[B.id]:B.ix+10,wu=$('#wu');wu.innerHTML='<b>'+num+'</b><div><i>'+(WALKFN[B.id]||'NOW BUNTING')+(G.fire[B.id]?' · ON FIRE':d>0?' · HOT TODAY':d<0?' · COLD TODAY':'')+'</i><strong>'+esc(B.n)+'</strong><span>'+esc(B.tag)+'</span><em>'+(x.ab||x.bb?x.h+' FOR '+x.ab+(x.hr?' · '+x.hr+' HR':'')+(x.bb?' · '+x.bb+' BB':''):'FIRST TIME UP')+' · '+esc(QUIRK[B.id]?QUIRK[B.id][1]:B.wpn)+'</em></div>';wu.style.borderColor=G.off.col;wu.classList.add('go');clearTimeout(this.wuT);this.wuT=setTimeout(()=>wu.classList.remove('go'),2300)}
    const key=B.id+'|'+P.id;if(B.opp===P.id&&!this.seen[key]){this.seen[key]=1;this.call('OPPOSITES!','wht',B.n+' vs '+P.n);const pl=B.side==='PL'?B:P,m=MIRROR[pl.id];if(m){this.say(pl,m[0]);this.say(CHX[pl.opp],m[1])}SND.play('charge');this.bt('opp',B)}
    else{if(RND()<(WALKF[B.id]?.85:.6))this.say(B,this.lineFor(B,'up',P)||pick(B.q));this.bt('pa',B)}
    if((G.onBase[2]||G.onBase[3])&&G.outs===2)SND.play('charge');this.ptypes();break}
   case 'windup':SND.play('wind');break;
   case 'land':SND.play('thud');break;
   case 'hbp':SND.play('pop');SND.play('out');this.call('PLUNKED!','red',e.ch.n+' TAKES FIRST THE HARD WAY');this.say(e.ch,pick(e.ch.hurt),1);this.booth('That one got '+e.ch.n+'.','Take your base. Take an ice pack.');break;
   case 'wild':SND.play('whiff');this.call('WILD PITCH!','wht','EVERYBODY MOVES UP');this.booth('That one got away.','In a room this size, that takes talent.');break;
   case 'recount':SND.play('charge');this.call('RECOUNT!','wht',e.ch.n+': THE FIRST ONE DOES NOT COUNT');this.say(e.ch,pick(e.ch.q),1);break;
   case 'house':this.tim(QUIRK[e.ch.id][1],'#ffd23a');break;
   case 'foulfree':this.tim(QUIRK[e.ch.id][1]+': NO STRIKE','#ffd23a');break;
   case 'rally':SND.play('charge');this.call('RALLY!','','THREE STRAIGHT FOR '+G.off.short);this.booth('Three in a row.','Somebody move the lamp.');break;
   case 'fire':SND.play('super');this.call('ON FIRE!','red',e.ch.n+(e.pitcher?' HAS STRUCK OUT TWO RUNNING':' HAS REACHED TWICE RUNNING'),1);this.say(e.ch,pick(e.ch.q),1);this.whoTag();this.bt('fire',e.ch);break;
   case 'fireout':this.tim(e.ch.n.split(' ').pop()+' IS PUT OUT','#9fd0ff');break;
   case 'release':/* patch: the walk-up card is gone by the time the pitch is on its way */$('#wu').classList.remove('go');SND.play('throw');if(e.type==='sig')this.call(e.name,'wht','SIGNATURE PITCH');else if(e.painted&&G.def.human)this.tim('PAINTED!','#7ae86a');else if(e.over&&G.def.human)this.tim('OVERCOOKED','#ff5a4a');else if(G.def.human&&!G.blind)this.tim(e.rel<.76?'LET GO EARLY: NOTHING ON IT':e.rel<.84?'A LITTLE EARLY':e.rel<=.93?'IN THE GREEN':'A LITTLE LATE',e.rel>=.84&&e.rel<=.93?'#7ae86a':'#ffd23a');this.flashed=false;break;
   case 'super':{ /* the cut-in: the game holds its breath, the hitter's face slides across, and the super gets named */
    const c=$('#cut');c.querySelector('img').src=this.pic[e.ch.id];c.querySelector('b').textContent=e.ch.su;c.querySelector('span').textContent=e.ch.n+' \u00b7 '+pick(e.ch.q);c.style.setProperty('--cc',e.ch.col);c.className='';void c.offsetWidth;c.className='go';
    this.stop=1.05;SND.play('super');this.bt('super',e.ch);this.tim('THREE STRIKES THIS TIME UP','#ffd23a')}break;
   case 'bunt':/* merge fix: a call left over from the last pitch (STRIKE!, CAUGHT LOOKING) must not sit over the field once the ball is in play */if(!e.whiff){['#call','#sub','#wu'].forEach(q=>{const x=$(q);if(x)x.className=''})}if(!e.whiff&&G.off.human)this.eyeSaw(G);if(e.whiff){SND.play('whiff')}else{this.trkAdd(G,'p');if(KINDN[e.kind]){this.tim(KINDN[e.kind][0],KINDN[e.kind][1]);if(e.kind==='pop'||e.kind==='chop'||e.kind==='bloop')this.booth(KINDN[e.kind][2],KINDN[e.kind][3])}else if(e.hz)this.tim(e.hz>0?'IN THE HOT ZONE':'IN THE COLD ZONE',e.hz>0?'#ff6a5c':'#6aa8ff');{const L=(typeof HITX!=='undefined'&&HITX[B.wk==='pate'?'fangs':B.wk])||null,wd=L?L[e.type==='soft'?0:e.type==='aim'?1:2]||L[0]:(typeof HITW!=='undefined'?pick(HITW):''),pw=$('#pow');if(wd){pw.textContent=wd+'!';pw.style.setProperty('--r',(Math.random()*16-8)+'deg');pw.style.color=G.off.col;pw.className='';void pw.offsetWidth;pw.className=e.perfect?'go big':'go'}}SND.bat(B.wk,e.type,e.q,e.perfect);if(e.perfect){SND.play('perfect');this.stop=.07}if(e.sup){this.V.shake=.45;this.stop=.3;const f=$('#flash');f.className='';void f.offsetWidth;f.className='go';this.superCard(G.batter)}}break;
   case 'strike':if(G.off.human)this.eyeSaw(G);if(e.how==='look')SND.play('zone');if(e.how==='look'&&e.strikes<G.smax()){/* the strike cam, short, on any strike taken looking: where it crossed */this.V.kT=this.V.t+.62;this.V.kF={x:G.F.x,y:G.F.y};this.stop=Math.max(this.stop,.5);{const Z=G.zone,edge=Math.max(Math.abs(G.F.x)/Z.x,Math.abs(G.F.y-(Z.y0+Z.y1)/2)/((Z.y1-Z.y0)/2));if(edge>.82)this.booth('That caught the corner.','You could not have drawn it finer.')}}
    this.trkAdd(G,'s');if(e.strikes<G.smax())this.bt(e.how==='foul'?'foul':e.how==='whiff'?'whiff':'',B);SND.play(e.how==='foul'?'ball':'strike');if(e.strikes<G.smax())this.call(e.how==='foul'?'FOUL!':e.how==='look'?'STRIKE!':'WHIFF!','red',G.balls===2?'TWO AND ONE: PAYOFF PITCH':e.how==='foul'?'A FOUL IS ALWAYS A STRIKE':e.how==='look'?'CAUGHT LOOKING':'BUNTED AT AIR');break;
   case 'ball':if(G.off.human)this.eyeSaw(G);if(G.off.human&&!G.bunted){const Z=G.zone,d=Math.max(Math.abs(G.F.x)-Z.x,Z.y0-G.F.y,G.F.y-Z.y1);if(d<.09)this.tim('GOOD EYE','#7ae86a')}
    this.trkAdd(G,'b');SND.play('ball');if(e.balls<3)this.call('BALL '+e.balls,'grn',e.balls===2&&G.strikes===1?'TWO AND ONE: PAYOFF PITCH':'');break;
   case 'k':{const mk=this.mst||(this.mst={}),n=G.def.pit.k;if((n===5||n===8)&&!mk['k'+P.id+n]){mk['k'+P.id+n]=1;this.booth(P.n+' has struck out '+(n===5?'five':'eight')+'.',n===5?'Nobody has swung. Nobody is allowed to.':'That is most of the people who have come up.')}}this.V.kT=this.V.t+.95;this.V.kF={x:G.F.x,y:G.F.y};this.stop=Math.max(this.stop,.95);this.bt('k',B);SND.play('k');this.call(pick(['SIT DOWN!','TWO STRIKES!','GOT '+B.n.split(' ').pop()+'!']),'red',e.how==='foul'?'FOULED OUT':e.how==='look'?'STRUCK OUT LOOKING':'STRUCK OUT BUNTING',1);
    if(RND()<.55)this.say(P,this.lineFor(P,'pk',B));else this.say(B,this.lineFor(B,'k',P));if(RND()<.3){const w=pick(G.def.roster.slice(1));this.say(w,this.lineFor(w,'bench'))}break;
   case 'walk':this.bt('walk',B);SND.play('walk');this.call('TAKE YOUR BASE','grn','BALL THREE');break;
   case 'foul':break;
   case 'tired':this.tim(e.ch.n.split(' ').pop()+"'S ARM IS GOING",'#ff8a7a');this.booth(e.ch.n+' has thrown '+e.n+'.','The green is getting smaller. Somebody warm up.');break;
   case 'pchange':SND.play('side');this.call('NEW PITCHER','wht',e.ch.n+' FOR '+e.old.n,1);this.say(e.ch,pick(e.ch.q),1);this.ptypes();break;
   case 'resume':this.tim(e.strikes?'STRIKE '+e.strikes+'. BACK IN THE BOX.':'BACK IN THE BOX','#fff3d6');this.ptypes();break;
   case 'deflect':this.rpWant=true;SND.play('pop');this.call('OFF THE PITCHER!','wht',e.f.n+' GETS A GLOVE ON IT. LIVE BALL.');break;
   case 'close':this.rpWant=true;this.tim(e.safe?'BEAT IT BY A STEP':'BANG-BANG PLAY',e.safe?'#7ae86a':'#ff8a7a');/* a close one holds for a moment, so you can see who got there */this.stop=Math.max(this.stop,.22);break;
   case 'muff':this.rpWant=true;SND.play('pop');this.call('DROPPED IT!','grn',e.f.n+' PUTS IT ON THE FLOOR. LIVE BALL.');this.say(e.f,pick(e.f.hurt));break;
   case 'ghost':this.bt('ghost',e.ch);this.call('LANTERN GHOST','wht',e.ch.n+' IS UP. THE GHOST HOLDS '+BASEN[e.b]);break;
   case 'hr':{this.rpWant=true;this.bt('hr',B);if(TROTN[B.id])this.booth(B.n+' takes the trot.',TROTN[B.id]+'.');SND.play('hr');const n=G.runners.filter(r=>r.st!=='out').length;this.call('HOME RUN!','',(e.wall==='over'?'OVER THE FENCE':A.hrText)+(e.d?' · '+Math.round(e.d*3.28)+' FT':'')+(n>1?' · '+n+' RUNS':''),1);this.say(B,this.lineFor(B,'hr',P),1);if(RND()<.6)this.say(P,this.lineFor(P,'pg',B));break}
   case 'grd':this.rpWant=true;this.bt('grd',B);SND.play('grd');this.call('GROUND RULE DOUBLE!','',B.n+' TAKES SECOND');this.say(B,pick(B.q));break;
   case 'flyout':{const ff=G.fld.find(x=>x.ch===e.f);if(ff&&(ff.anim==='leap'||G.live.res.kind==='line'||G.live.res.kind==='bloop'))this.rpWant=true}this.bt('fly',B);SND.play('pop');SND.play('out');this.call('CAUGHT IT!','red',e.f.n+' PUTS '+B.n+' AWAY');if(RND()<.5)this.say(B,this.lineFor(B,'out',e.f));break;
   case 'pickup':SND.play('pop');if(G.def.human&&!watch&&!G.live.cmd){this.slow=.7;this.tim(G.solo?'RUN WHERE?':'THROW WHERE?','#ffd23a')}break;
   case 'catch':SND.play('pop');if(G.def.human&&!watch&&G.phase==='live'&&G.runners.some(r=>r.st==='run'))this.slow=.5;break;
   case 'bobble':this.tim('BOBBLED!','#ff5a4a');break;
   case 'clank':this.tim('OFF '+e.n.toUpperCase()+'!','#fff3d6');SND.play('pop');if(e.house){if(/neighbour/.test(e.n))this.booth('Off the neighbour\'s house.','Somebody is at the window. Nobody look.');else this.booth('Off the house.','The house is in play. It says so on the house.')}break;
   case 'perk':if(e.k==='copy')this.tim('CTRL C, CTRL V','#78e0c8');else if(e.k==='house'){this.tim('TIE GOES TO THE HOUSE','#20a0a8');const l=e.ch.q.find(x=>/TIE GOES/.test(x));if(l)this.say(e.ch,l,1)}else if(e.k==='ask'){const l=e.n>=3?e.ch.q.find(x=>/^\.\.\./.test(x)):e.ch.q[0];if(l)this.say(e.ch,l)}break;
   case 'ceiling':this.tim(A.id==='basement'?'OFF THE JOISTS!':'OFF THE CEILING!','#fff3d6');SND.play('pop');break;
   case 'throw':SND.play('throw');break;
   case 'out':if(e.how==='base'){SND.play('out');this.call('OUT AT '+BASEN[e.b]+'!','red',e.ch.n)}else if(e.how==='force'){this.bt('force',e.ch);SND.play('out');this.call('FORCED AT '+BASEN[e.b]+'!','red',e.ch.n+' HAD TO GO')}else if(e.how==='tag'){SND.play('out');this.call('TAGGED OUT!','red',e.ch.n);if(e.b===4)this.rpWant=true}
    if(e.how!=='k'&&e.how!=='fly'&&RND()<.45)this.say(e.ch,this.lineFor(e.ch,'out'));break;
   case 'hold':this.bt('hold',e.ch);SND.play('hold');this.call('HELD!','wht',e.ch.n+' GOES BACK TO '+BASEN[e.to]);break;
   case 'safe':if(e.bat){this.bt('safe',e.ch);SND.play('safe');this.call('SAFE!','grn',e.ch.n+' AT '+BASEN[e.b])}break;
   case 'score':if(RND()<.5)this.bt('score',e.ch);SND.play('score');this.call(pick(['HE SCORES!','RUN!','THAT IS A RUN!']).replace('HE SCORES!',e.ch.n.split(' ').pop()+' SCORES!'),'',e.ch.ghost?'THE GHOST COUNTS':'');break;
   case 'stretch':this.call('GOING FOR '+['','','TWO','THREE','HOME'][e.to]+'!','wht');break;
   case 'coach':this.tim('THE COACH MADE THE CALL','#fff3d6');break;
   case 'playend':{const bx=G.off.box[B.id],mk=this.mst||(this.mst={});/* things worth saying once */if(bx&&bx.h===3&&!mk['h'+B.id]){mk['h'+B.id]=1;this.booth(B.n+' has three hits.','Somebody might want to try something else.')}else if(bx&&bx.hr===2&&!mk['r'+B.id]){mk['r'+B.id]=1;this.booth('That is two home runs for '+B.n+'.','In a room this size.')}}if(e.safe){if(RND()<.55)this.say(B,this.lineFor(B,'hit',P));else if(RND()<.4)this.say(P,this.lineFor(P,'pg',B))}
    /* what kind of play that was, in the words a bunting league would have for it */
    if(e.outs>=2||(e.sq&&e.runs>0))this.rpWant=true;
    if(e.outs>=2){this.call(e.outs>2?'TRIPLE PLAY!':'DOUBLE PLAY!','red','TWO ON ONE BUNT',1);this.booth('Two for the price of one.','On a bunt. In a '+(A.id==='sidelot'?'side lot':A.id==='basement'?'basement':'living room')+'.')}
    else if(e.sq&&e.runs>0&&e.type!=='power'){this.call('SQUEEZE!','',(e.safe?'AND '+B.n+' IS SAFE':B.n+' GIVES UP THE OUT')+' · THE RUN COMES HOME',1);this.booth('The squeeze is on, and it works.','That is the whole league in one play.')}
    else if(!e.safe&&e.adv&&e.outs===1)this.tim('SACRIFICE: THEY MOVE UP','#fff3d6');break;
   case 'switch':this.bt('side');SND.play('side');/* a super card left up from the last hitter does not sit on top of the break */$('#scard').className='';{const tn=$('#tint');if(tn)tn.className=''}this.brk(e);$('#wu').classList.remove('go');break;
   case 'side':$('#brk').classList.remove('go');$('#hud').classList.remove('brk');if(G.cond){this.call(G.cond.n,'wht',G.cond.d,1);this.booth(G.cond.n+'.',G.cond.d)}
    else if(G.inning>1||G.half){/* which half this is, and where things stand, as it starts */const o=n=>n+(['TH','ST','ND','RD'][n%10>3||(n>10&&n<14)?0:n%10]);this.call((G.half?'BOTTOM':'TOP')+' OF THE '+o(G.inning),'wht',(G.inning>=G.innings?(G.half?'LAST UPS · ':'LAST INNING · '):'')+G.t[0].short+' '+G.t[0].runs+' · '+G.t[1].short+' '+G.t[1].runs)}break;
   case 'final':$('#brk').classList.remove('go');this.call(e.walkoff?'WALK-OFF!':'BALLGAME!','',e.walkoff?B.n+' ENDS IT':'',1);if(e.walkoff)SND.play('hr');break;
  }},
 /* THE TRACKER: where every pitch of this turn at the plate crossed, over the hitter's hot (red) and cold (blue) ninths. The same ninths tint the pad you aim with. */
 trkCells(c){return hotCold(c).map(v=>'<i class="'+(v>0?'h':v<0?'c':'')+'"></i>').join('')},
 trkNew(G){this.trk=[];this.trkP=-1;const B=G.batter,cells=this.trkCells(B);$('#ktrk').innerHTML='<div class="kz">'+cells+'</div>';$('#zonepad .z').innerHTML=cells;
  if(B.mv)$$('[data-bunt]').forEach(b=>{const k=b.dataset.bunt;b.innerHTML=({soft:'SOFT',aim:'DRAG',power:'POWER'})[k]+'<small>'+esc(B.mv[k])+'</small>'})},
 trkAdd(G,k){if(!this.trk)this.trk=[];/* a bunt that turns out foul is one pitch, not two: its mark changes colour */if(this.trkP===G.pitches&&this.trk.length){const l=$('#ktrk').lastElementChild;if(l&&l.tagName==='U'){this.trk[this.trk.length-1]=k;l.className=k;return}}this.trkP=G.pitches;const Z=G.zone,cy=(Z.y0+Z.y1)/2,hy=(Z.y1-Z.y0)/2,F=G.F;this.trk.push(k);const d=document.createElement('u');d.className=k;d.textContent=this.trk.length;d.style.left=clamp(50+F.x/Z.x*30,5,95)+'%';d.style.top=clamp(50-(F.y-cy)/hy*30,5,95)+'%';$('#ktrk').appendChild(d)},
 whoTag(){const G=this.G,B=G.batter,d=G.days[B.id],f=G.fire[B.id];$('#who em').innerHTML=(G.rivals&&G.rivals()?'<i class="hot">OPPOSITES: HYPE COUNTS HALF AGAIN</i> · ':'')+(f?'<i class="hot">ON FIRE</i> · ':d>0?'<i class="hot">HOT TODAY</i> · ':d<0?'<i class="cold">COLD TODAY</i> · ':'')+'BUNTS WITH '+esc(B.wpn)+' · FACING '+esc(G.pitcher().n)+(G.fire[G.pitcher().id]?' <i class="hot">(ON FIRE)</i>':'')},
 /* THE BOOTH (thirty-seventh pass): LEN and BEV, ours. A game's worth of lines that do not come round again too soon, the booth on each person once a game as they
    step in, the room and the world now and then, a running gag a beat at a time (one at the start of each half), and memory: who went deep, who struck out before, the count. */
 bt(k,c){const G=this.G,Lo=typeof LORE!=='undefined'?LORE:null;if(k==='pa'&&this.boothT>.8)return;
  if(this.bmG!==G){this.bmG=G;const gs=Lo?Lo.gag.map((g,i)=>[Math.random(),i]).sort((p,q)=>p[0]-q[0]).slice(0,3).map(x=>x[1]):[];this.bm={used:{},hr:[],k:{},kn:0,wk:0,half:-1,gs,gn:0,once:{}}}
  const m=this.bm,inn=G.inning,o=n=>(n+(['TH','ST','ND','RD'][n%10>3||(n>10&&n<14)?0:n%10])).toLowerCase(),fr=(key,L)=>typeof loreFresh!=='undefined'?loreFresh(m.used,key,L):pick(L);let l=null,M='',I='',C=0;
  if(Lo){
   if(k==='pa'){const h=inn*2+G.half;if(h!==m.half){const first=m.half<0;m.half=h;/* a running gag, one beat a half, from the second half on */if(!first&&m.gs.length){const n=m.gn++,g=Lo.gag[m.gs[n%m.gs.length]],b=Math.floor(n/m.gs.length);if(b<g.length)l=g[b]}}
    if(!l&&c&&Lo.bc[c.id]&&!m.once['bc'+c.id]&&Math.random()<.5){m.once['bc'+c.id]=1;l=pick(Lo.bc[c.id])}
    if(!l&&Math.random()<.24)l=Math.random()<.4&&Lo.room[G.arena.id]?fr('room',Lo.room[G.arena.id]):fr('aside',Lo.aside)}
   else if(k==='hr'&&c){const same=m.hr.filter(x=>x.id===c.id).pop(),prev=m.hr.filter(x=>x.id!==c.id).pop();m.hr.push({id:c.id,n:c.n,inn});if(same){I=o(same.inn);l=pick(Lo.cb.hrsame)}else if(prev&&Math.random()<.7){M=prev.n;I=o(prev.inn);l=pick(Lo.cb.hr2)}}
   else if(k==='k'&&c){m.kn++;const was=m.k[c.id];m.k[c.id]=inn;if(was&&Math.random()<.7){I=o(was);l=pick(Lo.cb.kagain)}else if(m.kn>=4&&m.kn%2===0&&Math.random()<.6){C=m.kn;l=pick(Lo.cb.kmany)}}
   else if(k==='walk'){m.wk++;if(m.wk>=3&&Math.random()<.6){C=m.wk;l=pick(Lo.cb.walks)}}
   else if(k==='score'&&!m.once.run){m.once.run=1;l=pick(Lo.cb.first)}}
  if(!l){const L=(BOOTH[k]||[]).concat(Lo&&Lo.bx[k]||[]);if(!L.length)return;l=fr(k,L)}
  const f=x=>x.replace(/\{N\}/g,c?c.n:'').replace(/\{W\}/g,c?c.wpn:'').replace(/\{A\}/g,G.arena.name).replace(/\{P\}/g,G.pitcher().n).replace(/\{M\}/g,M).replace(/\{I\}/g,I).replace(/\{C\}/g,C);this.booth(f(l[0]),f(l[1]))},
 /* two voices, each line with its speaker's name on it (LEN calls it, BEV has the other line) */
 booth(a,b){/* a fixed line said before in this game is swapped for one of its alternates (LORE.alt) */const Lo=typeof LORE!=='undefined'?LORE:null,G=this.G;if(Lo&&G){if(this.bsG!==G){this.bsG=G;this.bs={}}const sw=x=>{if(!x||!Lo.alt[x])return x;const n=this.bs[x]=(this.bs[x]||0)+1;return n<2?x:loreFresh(this.bs,'@'+x,[x].concat(Lo.alt[x]))};a=sw(a);b=sw(b)}
  const e=$('#booth'),N=Lo?Lo.names:null,nm=i=>N?'<i style="font-style:normal;font-weight:800;font-size:.72em;letter-spacing:.08em;opacity:.62;margin-right:.35em">'+N[i]+'</i>':'';e.innerHTML='<b>'+nm(0)+esc(a)+'</b>'+(b?'<span>'+nm(1)+esc(b)+'</span>':'');e.classList.add('go');this.boothT=3.6},
 /* the pitcher's three and their own. An evolved pitcher's pitches wear their own names, with the plain name underneath. */
 ptypes(){const G=this.G,P=G.pitcher(),sg=sigOf(P),h=G.sigOK(),D={heat:'fast',float:'slow, loopy',hook:'breaks in, late',sink:'falls off late',screw:'breaks away',change:'looks fast. is not.'};
  $('#ptypes').innerHTML=repOf(P).map((k,i)=>[k,pitchName(P,k),pitchName(P,k)!==PITCH[k].n?PITCH[k].n.toLowerCase()+' · '+D[k]:D[k],'AXB'[i]]).concat([['sig',sg.n,h?SIGTXT[sg.k]:'NEEDS '+G.sigCost()+' HYPE','Y']]).map(p=>'<button class="cb'+(p[0]==='sig'?' sg':'')+'" data-p="'+p[0]+'" data-pad="'+p[3]+'" style="border-bottom-color:'+EYECOL[p[0]]+'" '+(p[0]==='sig'&&!h?'disabled':'')+'>'+esc(p[1])+'<small>'+esc(p[2])+'</small></button>').join('');this.ptKey='';this.ekP='';this.fitPt()},
 /* (ours) a long pitch name (MERGE CONFLICT) shrinks to fit its button instead of being cut off. Only runs when the buttons are drawn or shown. */
 fitPt(){$$('#ptypes .cb').forEach(b=>{b.style.fontSize='';if(!b.clientWidth)return;let f=parseFloat(getComputedStyle(b).fontSize),n=0;while(b.scrollWidth>b.clientWidth+1&&f>8&&n++<12){f-=1;b.style.fontSize=f+'px'}})},
 /* the key to the Hitter's Eye, shown while you are hitting, and the name of the one you just saw in its colour */
 /* the key shows what this pitcher throws, and nothing he does not */
 eyeKey(){const P=this.G.pitcher();return'<b>'+esc(P.n.split(' ').pop())+' THROWS</b>'+repOf(P).concat('sig').map(k=>'<span><i style="background:'+EYECOL[k]+'"></i>'+esc(k==='sig'?sigOf(P).n:PITCH[k].n)+'</span>').join('')},
 eyeSaw(G){const e=$('#eyesaw');{const P=G.pitcher(),nm=pitchName(P,G.ptype);/* the gun: how fast it really went, mound to plate. It is a basement. The numbers are what they are. */const mph=G.S&&G.T?' · '+Math.max(1,Math.round(Math.abs(G.S.z)/G.T*2.237))+' MPH':'';/* (gx_hud) the same words, laid out as a radar chip: the name, then the gun */e.innerHTML=GXH.saw(esc(G.ptype==='sig'||nm===PITCH[G.ptype].n?'THE '+nm:nm+' · THE '+PITCH[G.ptype].n),mph.replace(/\D/g,''))}e.style.color=EYECOL[G.ptype]||'#fff';e.className='';void e.offsetWidth;e.className='go';clearTimeout(this.esT);this.esT=setTimeout(()=>e.className='',1500)},

 /* ---------- every frame ---------- */
 hud(){const G=this.G,ph=G.phase,k=[G.t[0].runs,G.t[1].runs,G.inning,G.half,G.outs,G.balls,G.strikes,G.xs||0,G.onBase.map(b=>b?1:0).join(''),Math.round(G.t[0].hype),Math.round(G.t[1].hype)].join(',');
  if(k!==this.lastKey){this.lastKey=k;[0,1].forEach(i=>{const e=$('#tm'+i);/* the scorebug jumps when a run goes up */if(this._rn&&this._rn[i]!==G.t[i].runs){e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}e.querySelector('span').textContent=G.t[i].runs;e.classList.toggle('up',G.half===i);const h=$('#hy'+i),v=G.t[i].hype;h.querySelector('u').style.width=v+'%';h.querySelector('span').textContent=G.t[i].short+(v>=100?' · FULL!':' HYPE');h.classList.toggle('full',v>=100)});
   this._rn=[G.t[0].runs,G.t[1].runs];$('#innA').textContent=G.half?'▼':'▲';$('#innN').textContent=G.inning;const d=(id,n)=>$$(id+' i').forEach((e,i)=>e.classList.toggle('on',i<n));d('#dB',G.balls);$('#dS').classList.toggle('x3',!!G.xs);d('#dS',G.strikes);d('#dO',G.outs);
   [1,2,3].forEach(b=>$('#bug .b'+b).classList.toggle('on',!!G.onBase[b]))}
  const live=ph==='live',pre=ph==='intro'||ph==='select'||ph==='windup',pitchy=pre||ph==='delivery'||ph==='flight'||ph==='call';
  if(live){[1,2,3].forEach(b=>$('#bug .b'+b).classList.toggle('on',G.runners.some(r=>(r.st==='on'||r.st==='run')&&r.from===b)))}
  const dh=G.def.human,oh=G.off.human,mode=dh&&pre?'pp':oh&&pitchy?'bp':live&&dh?'fd':live&&oh?'rp':'';
  if(mode!==this.mode){this.mode=mode;['pp','bp','fd','rp'].forEach(m=>$('#'+m).classList.toggle('hide',m!==mode));$('#pp').classList.toggle('blind',!!G.blind);$('#eyekey').classList.toggle('go',mode==='bp');if(mode==='bp'&&this.ekP!==G.pitcher().id){this.ekP=G.pitcher().id;$('#eyekey').innerHTML=this.eyeKey()}
   const two=!!G.blind,who=two?'PLAYER '+((mode==='pp'||mode==='fd'?G.def:G.off)===G.t[this.youIx]?1:2)+': ':'';
   $('#hint').textContent=this.padN&&mode?who+PADHINT[mode==='fd'&&G.solo?'fds':mode]:mode==='pp'?'PICK A PITCH. DRAG THE TARGET. WIND UP, THEN LET GO IN THE GREEN.':mode==='bp'?'TAP A BUNT AS THE BALL REACHES THE PLATE. LET THE BAD ONES GO.':mode==='fd'?(G.solo?'TAP A BASE TO RUN THE BALL THERE. TAG CHASES THE RUNNER.':'TAP A BASE TO THROW THERE. BEAT THE RUNNER TO IT.'):mode==='rp'?'RUNNERS GO ON THEIR OWN. GO! SENDS EVERYBODY ONE MORE.':'';this.layout();if(mode==='pp')this.fitPt()}
  {const P=G.pitcher(),f=G.arm(P),ak=P.id+Math.round(f*25)+(G.pc[P.id]||0);if(ak!==this.armK){this.armK=ak;const a=$('#armb');a.querySelector('u').style.width=Math.round((1-f)*100)+'%';a.querySelector('u').style.background=f>.66?'#ff5a4a':f>.33?'#ffb030':'#7ae86a';a.querySelector('span').textContent=P.n.split(' ').pop()+"'S ARM · "+(G.pc[P.id]||0);const h=12*(1-.4*f);const sw=$('#throw .sw');sw.style.height=h+'%';sw.style.bottom=(88-h/2)+'%'}}
  if(mode!=='pp')$('#pmt').classList.remove('go');
  if(mode==='pp'){const key=G.ptype+G.sigOK()+ph;if(key!==this.ptKey){this.ptKey=key;$$('#ptypes .cb').forEach(b=>{b.classList.toggle('on',!G.blind&&b.dataset.p===G.ptype);if(b.dataset.p==='sig'){b.disabled=!G.sigOK()}});
    $('#throw b').textContent=ph==='windup'?'LET GO!':'WIND UP';$('#throw .sw').classList.toggle('hide',ph!=='windup')}
   $('#meter').style.height=(ph==='windup'?G.meter*100:0)+'%';
   /* Will: "it'd be cool to see that above their head too." The same meter, over the pitcher, where your eyes already are. */
   {const e=$('#pmt'),V=this.V,pm=V.models[G.t.indexOf(G.def)+':'+G.pitcher().id],on=ph==='windup'&&V.mode==='plate'&&pm&&pm.J;e.classList.toggle('go',!!on);if(on){const v=pm.J.head.getWorldPosition(this._pv||(this._pv=new T3.Vector3()));v.y+=.36*pm.s;v.project(V.cam);const r=V.r.domElement.getBoundingClientRect();e.style.left=(r.left+(v.x*.5+.5)*r.width)+'px';e.style.top=(r.top+(-v.y*.5+.5)*r.height)+'px';e.querySelector('u').style.width=Math.min(100,G.meter*100)+'%';{const h=12*(1-.4*G.arm(G.pitcher())),gi=e.querySelector('i').style;gi.width=h+'%';gi.left=(88-h/2)+'%'}e.classList.toggle('hot',Math.abs(G.meter-.88)<=6*(1-.4*G.arm(G.pitcher()))/100&&G.meter<=.97);e.classList.toggle('over',G.meter>.97)}}{const Z=G.zone,zk=Z.x+'|'+Z.y0;if(zk!==this.zk){this.zk=zk;const zs=$('#zonepad .z').style;zs.left=((-Z.x)/1.24+.5)*100+'%';zs.right=(100-(Z.x/1.24+.5)*100)+'%';zs.top=(1.42-Z.y1)/1.22*100+'%';zs.bottom=(100-(1.42-Z.y0)/1.22*100)+'%'}}const d=$('#zonepad .d');d.style.left=((G.aim.x/1.24+.5)*100)+'%';d.style.top=((1.42-G.aim.y)/1.22*100)+'%'}
  if(mode==='bp'){if(G.batAim!==this.lastAim){this.lastAim=G.batAim;$$('#pips i').forEach((e,i)=>e.classList.toggle('on',i===G.batAim+2))}
   const sup=G.off.hype>=100&&!G.superOn&&ph!=='flight'&&ph!=='call';const sb=$('#superb');if(sup!==this.supOn){this.supOn=sup;sb.classList.toggle('hide',!sup);if(sup)sb.innerHTML='SUPER<small>'+esc(G.batter.su)+'</small>'}}
  if(mode==='fd'){const want=new Set(G.runners.filter(r=>r.st==='run'&&r.target>r.from).map(r=>r.target));$$('#fd [data-base]').forEach(b=>b.classList.toggle('want',want.has(+b.dataset.base)))}
  if(ph==='flight'&&G.sigk==='flash'&&G.u>.4&&!this.flashed&&oh&&QK(G.batter)!=='deaf'){this.flashed=true;const f=$('#flash');/* (gx_hud) no white pop: the glare swells and fades */f.style.transition='opacity .1s';f.style.opacity=.9;setTimeout(()=>{f.style.transition='opacity .5s';f.style.opacity=0},110)}
  if(ph==='final'&&!this.finalShown&&G.pt>2.6){this.finalShown=true;this.final()}
 },
 frame(now){requestAnimationFrame(t=>this.frame(t));let dt=Math.max(0,Math.min(.05,(now-(this.last||now))/1000));this.last=now;const G=this.G;
  if(G&&this.inGame&&!this.paused){if(this.rp)this.rpStep(dt);else{let ts=1;if(this.stop>0){this.stop-=dt;ts=.03}else if(this.slow>0){this.slow-=dt;ts=.25}
   G.update(dt*ts);for(const e of G.ev){this.V.on(e);this.on(e)}G.ev.length=0;/* the view asks for a hit-stop on a big moment (view.js owns how long) */if(this.V.hs>0){this.stop=Math.max(this.stop,this.V.hs);this.V.hs=0}this.rpRec(G);this.hud();
   /* the room: louder the tighter the spot (two strikes, men on, late and close), and each place's own noises */
   {const on=G.onBase.filter(Boolean).length,late=G.inning>=G.innings-1&&Math.abs(G.t[0].runs-G.t[1].runs)<=1?1:0,tn=G.phase==='live'?.8:.12+.18*on+.2*G.strikes+.25*late+(G.phase==='windup'?.2*G.meter:0);SND.amb(G.over?'':G.arena.id,tn,clamp(((G.inning-1)*2+G.half)/Math.max(1,G.innings*2-1),0,1),dt)}}}
  if(this.titleOn&&!this.inGame){this.showT-=dt;if(this.showT<=0){this.showT=6.5;const c=pick(ROSTER);this.V.setStage(c);this.V.duet=true;this.V.shift=0;{const b=$('#bul');if(b){this.bulN=(this.bulN||0)+1;b.textContent=this.bulN%2?BUL[(this.bulN>>1)%BUL.length]:'FOUR BASES. TWO STRIKES. NOBODY SWINGS. BRING A LANTERN.'}}const e=$('#tname');if(e){e.className=c.side;e.innerHTML='<i>'+(c.side==='PL'?'FROM THE VALLEY':'Tonight')+'</i><b>'+esc(c.n)+'</b><span>'+esc(c.tag)+'</span>'}}}
  /* now and then somebody who is only watching says one of their own lines */
  if(G&&this.inGame&&!this.paused&&G.phase==='select'&&!this.sayQ.length&&this.sayT<=0){this.chatT-=dt;if(this.chatT<=0){this.chatT=8+Math.random()*9;const on=new Set(G.runners.map(r=>r.ch.id)),pool=G.off.roster.filter(c=>!on.has(c.id)&&c!==G.batter).concat(G.wall||G.def.roster.slice(1));const bn=RND()<.45?this.banter(G):null;if(bn){this.say(bn[0][0],bn[0][1]);this.say(bn[1][0],bn[1][1])}else if(pool.length){const c=pick(pool);this.say(c,this.lineFor(c,'bench'))}}}
  /* speech cards, one at a time */
  if(this.boothT>0){this.boothT-=dt;if(this.boothT<=0)$('#booth').classList.remove('go')}
  this.sayT-=dt;if(this.sayT<=0){const s=$('#say');if(this.sayQ.length&&this.inGame){const it=this.sayQ.shift();s.querySelector('img').src=this.pic[it.c.id];s.querySelector('b').textContent=it.c.n;s.querySelector('span').textContent=it.text;s.classList.add('go');SND.voice(it.c,it.text.length);this.V.talkId=it.c.id;this.V.talkT=this.V.t+1.2+it.text.length*.03;this.sayT=1.6+it.text.length*.035}else if(s.classList.contains('go')){s.classList.remove('go');this.sayT=.25}}
  this.V.update(this.paused?0:dt,this.inGame?(this.rp?this.rp.G:G):null)},
 /* REPLAYS (ours, twentieth pass). While the ball is in play every frame of where everything is gets kept. After a home run, a double play, a squeeze or a dropped pop up,
    the game holds and shows the last few seconds again, slower, from down the third-base side. A tap, a key or A skips it. */
 rpRec(G){const ph=G.phase;if(ph==='live'){const B=G.ball;(this.rf=this.rf||[]).push({pt:G.pt,time:G.time,holder:G.holder,bat:G.bat,thr:G.thr,ball:{x:B.x,y:B.y,z:B.z,st:B.st,vis:B.vis,vx:B.vx,vy:B.vy,vz:B.vz,grounded:B.grounded},fld:G.fld.map(f=>({x:f.x,z:f.z,face:f.face,anim:f.anim,at:f.at,moving:f.moving,has:f.has,react:f.react})),run:G.runners.map(r=>Object.assign({},r))});if(this.rf.length>420)this.rf.shift()}
  else if(ph==='dead'){if(this.rf&&this.rf.length>40){this.rfLast=this.rf.slice(-210);this.rf=[];$('#rpm').classList.add('go')}if(this.rpWant&&this.opt.replay!=='off'&&G.pt>.8&&this.rfLast&&!G.over){this.rpWant=false;this.rpGo()}}
  else if(ph==='select'||ph==='intro'||ph==='switch'){if(this.rf&&this.rf.length)this.rf=[];if(this.rfLast){this.rfLast=null;$('#rpm').classList.remove('go')}this.rpWant=false}},
 /* watch the last play again: by itself after the big ones, or whenever you ask (the SEE IT AGAIN button, R, or X on a pad) while the ball is dead */
 rpGo(){if(this.rp||!this.rfLast||!this.G||this.G.phase!=='dead')return;SND.play('rewind');this.rp={f:this.rfLast,i:0,G:null};$('#rpb').classList.add('go');$('#hud').classList.add('lbx');$('#rpm').classList.remove('go')},
 rpStep(dt){const R=this.rp,G=this.G;R.i+=dt*60*.5;const s=R.f[Math.min(R.f.length-1,Math.floor(R.i))],P=R.G||(R.G=Object.create(G));
  P.replay=true;P.phase='live';P.result=null;P.pt=s.pt;P.time=s.time;P.ball=s.ball;P.holder=s.holder;P.bat=s.bat;P.thr=s.thr;P.fld=G.fld.map((f,i)=>Object.assign(Object.create(f),s.fld[i]||{}));P.runners=s.run;
  if(R.i>=R.f.length+28)this.rpEnd()},
 rpEnd(){this.rp=null;$('#rpb').classList.remove('go');$('#hud').classList.remove('lbx');this.V.snap=true;if(this.rfLast&&this.G&&this.G.phase==='dead')$('#rpm').classList.add('go')}
};
window.LBA=UI;
if(typeof document!=='undefined')UI.boot();
