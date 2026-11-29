/* ================================================================
   MISTAKE BAY - the remote. All the optional systems live in one
   drawer that opens beside the show and never pauses it. With a
   system switched off, its tab, its alerts and its credits lines are
   simply not there.
   ================================================================ */
(function(){
const LE=globalThis.LE,M=LE.Meta,$=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const U=LE.MetaUI={tab:'setup',stake:50,open:false,dirty:false,pend:0},OK='mistakebay.opt',nm=id=>(LE.CAST[id]||{}).name||id,num=n=>Math.round(n).toLocaleString('en-US');
const DUR={book:"BRICK'S BOOK (BOOSTED)",now:'RIGHT NOW',scene:'THIS SCENE',ep:'TONIGHT',multi:'THIS SEASON',long:'LONG SHOT',combo:'COMBO'};
const S=()=>LE.D&&LE.D.S?M.need(LE.D.S):null;
function loadOpt(){try{const j=JSON.parse(localStorage.getItem(OK)||'null');if(j){M.opt.bets=!!j.bets;M.opt.net=!!j.net;M.opt.notify=j.notify!==false;M.opt.auto=!!j.auto}}catch(e){}}
function saveOpt(){try{localStorage.setItem(OK,JSON.stringify(M.opt))}catch(e){}}
function tabs(){const t=[];if(M.opt.bets)t.push(['bets','Predictions']);if(M.opt.net)t.push(['network','Network'],['fans','Fans']);t.push(['guide','Episodes'],['setup','Ways to play']);return t}
function toggles(){return'<div class="seg"><button data-opt="bets" class="'+(M.opt.bets?'on':'')+'" aria-pressed="'+M.opt.bets+'">Predictions</button><button data-opt="net" class="'+(M.opt.net?'on':'')+'" aria-pressed="'+M.opt.net+'">Run the network</button><button data-opt="notify" class="'+(M.opt.notify?'on':'')+'" aria-pressed="'+M.opt.notify+'">Alerts</button><button data-opt="auto" class="'+(M.opt.auto?'on':'')+'" aria-pressed="'+M.opt.auto+'">Keep playing</button></div>'}
function market(m){const b=m.bet,done=m.st!=='open';let h='<div class="mk '+m.st+'"><div class="mkTop"><span class="tag">'+DUR[m.dur]+'</span>'+(done?'<span class="res">'+{won:'WON',lost:'LOST',void:'VOID: the couch interfered',expired:'NO RESULT',closed:'CLOSED'}[m.st]+'</span>':'')+'</div><div class="mkQ">'+esc(m.q)+'</div>';
 if(!done&&!b)h+='<div class="mkO">'+m.opts.map(o=>'<button data-m="'+m.id+'" data-k="'+esc(o.k)+'">'+esc(o.t)+' <b>'+o.odds.toFixed(2)+'x</b></button>').join('')+'</div>';
 else{const ans=m.res&&m.res[0]!=='_'?(m.opts.find(o=>o.k===m.res)||{}).t:'';h+='<div class="mkB">'+(b?'You: <b>'+esc(b.t)+'</b>, '+num(b.stake)+' at '+b.odds.toFixed(2)+'x'+(m.st==='won'?' <b class="up">+'+num(Math.round(b.stake*b.odds)-b.stake)+'</b>':m.st==='lost'?' <b class="dn">-'+num(b.stake)+'</b>':m.st==='void'||m.st==='expired'?' (stake returned)':''):'No bet')+(ans?' · Result: '+esc(ans):'')+'</div>'}
 return h+'</div>'}
function bets(){const s=S();if(!s)return'<p class="dimp">Start a season to open the markets.</p>';const B=s.bank,L=M.live,ms=M.markets(s),opn=ms.filter(m=>m.st==='open'),done=ms.filter(m=>m.st!=='open'&&m.bet).slice(-5).reverse(),acc=B.n?Math.round(100*B.hit/B.n)+'%':'-';
 let h='<div class="bank"><div><small>COUCH COINS</small><b>'+num(B.coin)+'</b></div><div><small>RIGHT</small><b>'+B.hit+' of '+B.n+' ('+acc+')</b></div><div><small>WON / LOST</small><b>+'+num(B.won)+' / -'+num(B.lost)+'</b></div></div>';
 h+='<div class="stk"><span>Stake</span>'+[10,50,250].map(v=>'<button data-stake="'+v+'" class="'+(U.stake===v?'on':'')+'">'+v+'</button>').join('')+'<button data-stake="max" class="'+(U.stake==='max'?'on':'')+'">All in</button>'+(B.coin<1000?'<button data-act="refill">Top up to 1,000 (free)</button>':'')+'</div>';
 if(L&&L.chal){const c=L.chal;h+='<div class="mk chal '+c.st+'"><div class="mkTop"><span class="tag">COUCH CHALLENGE</span><span class="res">'+(c.st==='won'?'DONE +'+c.reward:c.st==='expired'?'MISSED':'pays '+c.reward)+'</span></div><div class="mkQ">'+esc(c.q)+'</div><div class="mkB">Make it happen with the couch buttons. No stake.</div></div>'}
 h+=opn.length?opn.slice().reverse().map(market).join(''):'<p class="dimp">No open markets right now. New ones open as the episode moves.</p>';
 if(done.length)h+='<div class="kicker">SETTLED</div>'+done.map(market).join('');
 if(B.big)h+='<p class="dimp">Biggest hit: +'+num(B.big.pay)+' on "'+esc(B.big.q)+'" ('+esc(B.big.pick)+', episode '+B.big.ep+').</p>';
 h+='<details><summary>The viewers\' league</summary><ol class="lb">'+M.board(s).map(r=>'<li class="'+(r.me?'me':'')+'">'+esc(r.u)+' <b>'+num(r.coin)+'</b></li>').join('')+'</ol></details>';
 h+='<details><summary>History</summary><ul class="hist">'+(B.hist.length?B.hist.map(x=>'<li><span class="'+x.st+'">'+x.st.toUpperCase()+'</span> Ep '+x.ep+': '+esc(x.q)+' <i>'+esc(x.pick)+'</i> '+(x.st==='won'?'+'+num(x.pay-x.stake):x.st==='lost'?'-'+num(x.stake):'returned')+'</li>').join(''):'<li>Nothing yet.</li>')+'</ul></details>';
 return h+'<p class="dimp">Couch coins are pretend. They can\'t be bought, sold or cashed out, and running out never locks anything. If you use a couch button that affects a prediction, that prediction is voided and the stake comes back.</p>'}
function sel(id,opts,val){return'<select id="'+id+'">'+opts.map(o=>'<option value="'+esc(o[0])+'"'+(String(o[0])===String(val)?' selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select>'}
function network(){const s=S();if(!s)return'<p class="dimp">Start a season to get a network.</p>';const N=s.net,o=N.order||{},bar=(v,c)=>'<span class="bar"><i style="width:'+Math.max(2,Math.min(100,v))+'%;background:'+(c||'var(--teal)')+'"></i></span>';
 let h='<div class="kicker">NOW AIRING ON</div><p class="home">'+esc(N.home)+'</p>';
 if(!N.eps)h+='<p class="dimp">No ratings yet. They come in after the first episode you air with the network switched on.</p>';
 h+='<div class="bank"><div><small>VIEWERS</small><b>'+num(N.viewers)+'k</b></div><div><small>LAST RATING</small><b>'+(N.eps?N.rating.toFixed(1):'-')+'</b></div><div><small>BUDGET</small><b>$'+num(N.budget)+'</b></div></div>';
 h+='<dl class="met">'+[['Retention',N.ret],['Network approval',N.approval,N.approval<30?'var(--hot)':''],['Cult following',N.cult,'var(--gold)'],['Controversy',N.contro,'var(--hot)'],['Audience fatigue',N.fatigue,'var(--dim)']].map(r=>'<div><dt>'+r[0]+'</dt><dd>'+bar(r[1],r[2])+'<b>'+r[1]+'</b></dd></div>').join('')+'</dl>';
 const chars=LE.TALKERS.map(id=>[id,nm(id)]),ops={theme:Object.entries(M.PREMS),push:chars,guest:LE.GUEST_IDS.map(id=>[id,nm(id)]),tone:Object.entries(M.TONES).map(e=>[e[0],e[1][0]]),len:[['short','Short'],['long','Long']],home:Object.entries(LE.SETS).filter(e=>e[0]!=='ft'&&e[0]!=='house').map(e=>[e[0],e[1].toLowerCase()]),
  segment:Object.entries(M.SEGN).sort((a,b)=>a[1].localeCompare(b[1])),crossover:LE.GUEST_IDS.filter(id=>LE.CAST[id].world==='the feed'&&LE.CAST[id].bit).map(id=>[id,nm(id)]),rivalry:(()=>{const a=[];for(let i=0;i<chars.length;i++)for(let j=i+1;j<chars.length;j++)a.push([chars[i][0]+'|'+chars[j][0],chars[i][1]+' vs '+chars[j][1]]);return a})(),comeback:s.arch.slice(-12).reverse().map(a=>[a.ep,'Ep '+a.ep+': '+a.title])};
 h+='<div class="kicker">ORDERS FOR THE NEXT EPISODE</div><p class="dimp">You set the circumstances. The town still writes it.</p><div class="orders">'+M.ORDERS.map(d=>{const k=d[0],on=k in o,need=ops[k];if(k==='comeback'&&!s.arch.length||k==='clip'&&s.arch.length<2)return'';if((d[3]||0)>N.tier&&!on)return'<div class="ord lock"><span>'+esc(d[2])+'</span><small>Unlocks on '+esc(M.TIERS[d[3]][1])+'</small><button disabled>$'+d[1]+'</button></div>';
  return'<div class="ord '+(on?'on':'')+'"><span>'+esc(d[2])+'</span>'+(need?sel('ord_'+k,need,o[k]):'<span></span>')+'<button data-order="'+k+'"'+(!on&&N.budget<d[1]?' disabled':'')+'>'+(on?'Cancel':'$'+d[1])+'</button></div>'}).join('')+'</div>';
 h+='<div class="kicker">WHO IS WATCHING</div><dl class="met">'+Object.keys(M.GROUPS).sort((a,b)=>N.groups[b]-N.groups[a]).map(g=>'<div><dt>'+M.GROUPS[g]+'</dt><dd>'+bar(N.groups[g]*250)+'<b>'+Math.round(N.groups[g]*100)+'%'+(N.scores[g]?' · '+N.scores[g].toFixed(1):'')+'</b></dd></div>').join('')+'</dl><p class="dimp">Share of the audience, and what each group scored the last episode out of ten.</p>';
 const pop=Object.keys(N.pop).filter(id=>LE.CAST[id]).sort((a,b)=>N.pop[b]-N.pop[a]).slice(0,6);if(pop.length)h+='<div class="kicker">MOST POPULAR</div><ol class="lb">'+pop.map(id=>'<li>'+esc(nm(id))+' <b>'+Math.round(N.pop[id])+'</b></li>').join('')+'</ol>';
 if(N.awards.length)h+='<div class="kicker">MILESTONES</div><ul class="hist">'+N.awards.slice().reverse().map(a=>'<li>Ep '+a.ep+': '+esc(a.t)+'</li>').join('')+'</ul>';
 return h}
function fans(){const s=S();if(!s||!s.net.feed.length)return'<p class="dimp">Nobody has posted yet. Air an episode.</p>';return'<div class="feed">'+s.net.feed.map(p=>'<div class="post '+p.k+'"><b>'+esc(p.u)+'</b> <small>ep '+p.ep+(p.k!=='post'?' · '+p.k:'')+'</small><p>'+esc(p.t)+'</p></div>').join('')+'</div>'}
function guide(){const s=S();if(!s||!s.arch.length)return'<p class="dimp">The episode guide fills in as episodes air.</p>';const hl=a=>a.star||(a.tags&&a.tags.length),list=s.arch.slice().reverse().filter(a=>!U.hl||hl(a));
 return'<div class="seg gtog"><button data-guide="all" class="'+(U.hl?'':'on')+'">All episodes</button><button data-guide="hl" class="'+(U.hl?'on':'')+'">Highlights ('+s.arch.filter(hl).length+')</button></div>'+(list.length?'':'<p class="dimp">Nothing stands out yet. Give it a few more.</p>')+list.map(a=>'<details class="epi"><summary>'+(a.star?'<span class="star">★</span> ':'')+'<b>Ep '+a.ep+'</b> "'+esc(a.title)+'" <small>share '+a.share.toFixed(1)+(a.aud?' · rated '+a.aud.rating.toFixed(1):'')+'</small>'+(a.tags&&a.tags.length?'<span class="tags">'+a.tags.map(t=>'<i>'+esc(t)+'</i>').join('')+'</span>':'')+'</summary><p>'+esc(a.sum)+'</p>'+
  '<p class="dimp">With '+esc(a.cast.join(', '))+(a.guest?'. Guest: '+esc(a.guest):'')+(a.runner?'. Running joke: '+esc(a.runner):'')+'.</p>'+(a.events.length?'<ul>'+a.events.map(e=>'<li>'+esc(e)+'</li>').join('')+'</ul>':'')+(a.quote?'<blockquote>'+esc(a.quote.who.toUpperCase())+': '+esc(a.quote.text)+'</blockquote>':'')+
  (a.order?'<p class="dimp">Network orders: '+esc(a.order.map(k=>(M.ORDERS.find(o=>o[0]===k)||[0,0,k])[2]).join(', '))+'.</p>':'')+(a.bets?'<p class="dimp">Predictions: '+a.bets.w+' won, '+a.bets.l+' lost, net '+(a.bets.net>=0?'+':'')+num(a.bets.net)+'.</p>':'')+(a.aud?'<p class="dimp">'+num(a.aud.viewers)+'k watched.</p>'+a.aud.posts.map(p=>'<div class="post"><b>'+esc(p.u)+'</b><p>'+esc(p.t)+'</p></div>').join(''):'')+'</details>').join('')+
  (s.archOld.n?'<p class="dimp">'+s.archOld.n+' older episodes are summarized. Best of them: episode '+s.archOld.best.ep+', "'+esc(s.archOld.best.title)+'", share '+s.archOld.best.share.toFixed(1)+'.</p>':'')+
  (s.mem.canon.length?'<div class="kicker">THE TOWN WILL NEVER FORGET</div><ul class="hist">'+s.mem.canon.map(m=>'<li>'+esc(m.np[0].toUpperCase()+m.np.slice(1))+' (ep '+m.ep+')</li>').join('')+'</ul>':'')+
  (s.mem.rec.length?'<div class="kicker">STILL COMES UP</div><p class="dimp">'+esc(s.mem.rec.slice().sort((a,b)=>b.w-a.w).slice(0,8).map(m=>m.np).join('; '))+'. These fade unless somebody brings them up.</p>':'')}
function setup(){return'<p>Everything here is optional. The show is the same show with all of it off, and you can switch any of it on or off in the middle of a season.</p>'+toggles()+
 '<dl class="ways"><dt>Just watch</dt><dd>Leave everything off. Nothing to earn, nothing to manage.</dd><dt>Be the couch</dt><dd>The buttons under the stage always work, whatever is switched on here.</dd><dt>Predictions</dt><dd>Bet pretend coins on what the town does next. Odds come from how these people actually behave.</dd><dt>Run the network</dt><dd>See how each episode landed with eight kinds of viewer, read the fans, and place orders for the next episode.</dd><dt>Keep playing</dt><dd>The next episode starts by itself after the credits, so the show can run all night. Choices nobody answers get made by the algorithm, as always.</dd><dt>Alerts</dt><dd>A small tag on the screen when a new market opens or a bet settles. It never stops the show.</dd></dl>'+
 '<div class="row"><button data-act="clean">Clean view: just the screen</button></div>'}
U.render=function(){const r=$('remote');if(!r||r.hidden)return;const t=tabs();if(!t.some(x=>x[0]===U.tab))U.tab=t[0][0];$('rmTabs').innerHTML=t.map(x=>'<button data-tab="'+x[0]+'" class="'+(x[0]===U.tab?'on':'')+'">'+x[1]+'</button>').join('');
 const b=$('rmBody'),sc=b.scrollTop,was=U.last===U.tab?[...b.querySelectorAll('details')].map(d=>d.open):[];b.innerHTML={bets,network,fans,guide,setup}[U.tab]();b.querySelectorAll('details').forEach((d,i)=>{if(was[i])d.open=true});b.scrollTop=U.last===U.tab?sc:0;U.last=U.tab;U.dirty=false};
U.show=function(tab){if(tab)U.tab=tab;U.open=true;$('remote').hidden=false;document.body.classList.add('rm');U.render()};
U.hide=function(){U.open=false;$('remote').hidden=true;document.body.classList.remove('rm')};
function tick(text,tab){if(!M.opt.notify)return;const t=$('tick');if(!t)return;t.textContent=text;t.dataset.tab=tab||'bets';t.hidden=false;clearTimeout(U.tt);U.tt=setTimeout(()=>{t.hidden=true},4200)}
U.menu=function(){const s=S(),w=$('waysTog');if(w)w.innerHTML=toggles();const g=$('btnGuide');if(g)g.hidden=!(s&&s.arch.length);const n=$('btnNet');if(n)n.hidden=!(M.opt.net&&s)};
U.credits=function(c){const el=$('crMeta');if(!el)return;const m=c.meta,a=m&&m.arch;let h='';if(a){if(m.bets&&a.bets)h+='<p><b>Predictions:</b> '+a.bets.w+' won, '+a.bets.l+' lost, net '+(a.bets.net>=0?'+':'')+num(a.bets.net)+' couch coins.</p>';
  if(m.net&&a.aud)h+='<p><b>The network:</b> rated '+a.aud.rating.toFixed(1)+', '+num(a.aud.viewers)+'k watching.</p>'+a.aud.posts.slice(0,2).map(p=>'<div class="post"><b>'+esc(p.u)+'</b><p>'+esc(p.t)+'</p></div>').join('');
  if(m.bets||m.net)h+='<div class="row"><button data-act="remote">Open the remote</button></div>'}el.innerHTML=h;el.hidden=!h;clearTimeout(U.at);if(M.opt.auto)U.at=setTimeout(()=>{const cr=$('credits');if(M.opt.auto&&cr&&!cr.hidden)$('btnNext').click()},22000)};
function setOpt(k){M.opt[k]=!M.opt[k];saveOpt();if(k==='bets'&&M.opt.bets)U.tab='bets';if(k==='net'&&M.opt.net)U.tab='network';U.menu();U.render();const t=$('tick');if(t&&!M.opt.notify)t.hidden=true}
U.init=function(){loadOpt();
 document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset,s=S();
  if(d.opt){setOpt(d.opt);return}
  if(d.guide){U.hl=d.guide==='hl';U.render();return}
  if(d.tab&&b.parentNode.id==='rmTabs'){U.tab=d.tab;U.render();return}
  if(d.stake){U.stake=d.stake==='max'?'max':+d.stake;U.render();return}
  if(d.m&&s){const st=U.stake==='max'?s.bank.coin:Math.min(U.stake,s.bank.coin),r=M.bet(s,d.m,d.k,st);if(r==='broke')tick('Out of couch coins. Top up for free in the remote.','bets');if(LE.save)LE.save();U.render();return}
  if(d.order&&s){const e=$('ord_'+d.order);M.order(s,d.order,e?e.value:1);if(LE.save)LE.save();U.render();return}
  if(d.act==='refill'&&s){M.refill(s);if(LE.save)LE.save();U.render();return}
  if(d.act==='remote'){U.show();return}
  if(d.act==='clean'){U.hide();U.clean(true);return}});
 const on=(id,f)=>{const e=$(id);if(e)e.onclick=f};
 on('btnRemote',()=>U.open?U.hide():U.show());on('rmClose',U.hide);on('btnGuide',()=>U.show('guide'));on('btnNet',()=>U.show('network'));on('btnClean',()=>U.clean());on('tick',()=>{U.show($('tick').dataset.tab);$('tick').hidden=true});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(U.open)U.hide();else if(document.body.classList.contains('clean'))U.clean(false)}});
 M.onChange=(k,d)=>{if(k==='new'){if(M.opt.bets){U.pend++;clearTimeout(U.nt);U.nt=setTimeout(()=>{tick(U.pend>1?U.pend+' new markets are open':'New market: '+d.q,'bets');U.pend=0},700)}}
  else if(k==='won')tick('Won +'+num(Math.round(d.bet.stake*d.bet.odds)-d.bet.stake)+': '+d.q,'bets');else if(k==='lost')tick('Lost '+num(d.bet.stake)+': '+d.q,'bets');else if(k==='void'&&d.bet)tick('Voided, stake returned: '+d.q,'bets');
  else if(k==='chal')tick('Challenge done, +'+d.reward+': '+d.q,'bets');else if(k==='award'&&M.opt.net)tick('Network: '+d,'network');else if(k==='cancel')tick('The show was cancelled. It is back next week on '+d+'.','network');
  const want=(U.tab==='bets'&&(k!=='ev'||d.t==='scene'||d.t==='end'||d.t==='title'))||(k==='ev'&&d.t==='end')||k==='order'||k==='award'||k==='cancel'||k==='bank';if(U.open&&want&&!U.dirty){U.dirty=true;setTimeout(U.render,k==='ev'?350:60)}};
 U.menu()};
U.clean=function(v){const on=v===undefined?!document.body.classList.contains('clean'):v;document.body.classList.toggle('clean',on);const b=$('btnClean');if(b)b.textContent=on?'Exit clean view':'Clean view';try{if(on&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});else if(!on&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})}catch(e){}};
})();
