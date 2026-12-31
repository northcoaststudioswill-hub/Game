/* THE CREW CHAT: what they write, and the page it stands on. docs/phone.md 6. Nobody can answer but Will, and he is always a bit late.
   ROWS id:[who, words, source, {next:[row, game hours later], need:[ids he must have met]}]   '|' in the words = one bubble after the other. {r} the place, {s} a buddy's name.
   The ids are in people's saves: never change one, never use one again for something else.
   SO = See One, Send One (Will's), RB = roster bible, 3D / 2D = already in the games, LORE = Will's words in docs/LORE.md, NEW = ours, he may strike it.
   Which thing in the game sets off which row: CAUSE, read by core/phone-line.js. */
export const ROWS={
 /* the ring, and what he thinks of you */
 back:['MARCUS','bro r u ok','phone.md 8, NEW'],
 miss:['MARCUS','bro|bro|BRO','SO phone.js'],dodge:['MARCUS','dodging me?? J behavior','SO phone.js'],dog:['MARCUS','why did ur dog answer|he looked at me like i owe him money','SO phone.js'],
 mrE:['ERIN','Did you just ROLL away from me.','NEW'],msE:['ERIN','It rang nine seconds. I counted. It is in the file.','NEW, "in the file" RB'],mrM:['MAMA','i saw you roll. i wish i could roll','NEW'],msM:['MAMA','no its fine. i slept while it rang. nine seconds. best nap this year','NEW'],
 mrB:['BIBI','The keeper rolled away from my call. I accept his surrender.','NEW'],msB:['BIBI','You missed my call. It was historic. There were other people.','NEW'],
 /* falling over */
 mush:['MARCUS','saw u get folded by a mushroom. from HERE. thats how big it was','NEW'],fall:['GASGUY','You fell over: {r}. Good height. Two stars.','NEW'],fall2:['ERIN','Are you alive. Yes or no. Do not send a picture.','NEW'],lost:['MARCUS','i would have won that. i was busy','NEW'],
 dies:['ERIN','I saw. Come home.','NEW'],
 /* who came home */
 new1:['ERIN','There is a new one on my doorstep. It has no name and it has eaten the doorstep.','NEW'],loud:['ERIN','I filed it under "loud".','NEW'],warm:['MARCUS','why is there a WARM ROCK in my chair|...never mind. nobody move it','NEW'],
 mail:['ERIN','{s} just fell out of the air by the Lantern. Backside first. Is that you.','NEW',{next:['mail2',.3]}],mail2:['MARCUS','does it tickle. asking for me','NEW'],
 /* what went up */
 saw:['MARCUS','nice sawmill. who did the pipes','NEW',{next:['saw2',.2]}],saw2:['DEREK','it has no pipes','NEW',{next:['saw3',.2]}],saw3:['MARCUS','exactly bro. SUSPICIOUS','NEW'],plot:['MARCUS','we should NAME the crop plot. i vote marcus','NEW'],up1:['MARCUS','that went up fast. i supervised that. from the chair','NEW'],up2:['DEREK','one screw left over. i ate it. i mean i kept it','NEW'],
 /* the big ones */
 stone:['MARCUS','STONE GUY IS LIT. dabs at mine. mine is a chair','NEW'],snake:['MARCUS','bro the snake said hi to me. i said hi back. longest hi of my life','NEW'],snakeday:['ERIN','He just walked past the window. The WHOLE window. For a while.','NEW'],pig:['MAMA','the pig with flowers let ruby ride him. she bit him. he said thank you','NEW'],bibilit:['BIBI','Today I lit a Guardian. The keeper was also present.','NEW'],
 dome:['SAV','Dome is down. Natural light! Prices are UP.','NEW'],dome2:['GASGUY','Sky is back. Bit much. Two stars.','NEW'],big:['SCOUT','it winked at me. from BOTH ends','NEW'],note:['SCOUT','PAGE NINE UPDATE. do not eat lunch','NEW'],
 /* being an animal */
 fish:['MARCUS','u rode a FISH? without ME?','NEW'],inside:['MARCUS','saw u inside the {s} again. is it nice in there','NEW',{next:['bug',.4]}],wipe:['ERIN','Wipe your feet when you come out of an animal.','NEW',{next:['bug',.4]}],bug:['WILL','That was a feature, not a bug.','3D'],
 /* where you are, what time it is */
 hydrate:['SAV','Hydrate.','SO sav.js'],bush:['SAV','Just saw you talk to a bush for a minute. You good? For real?','NEW, end SO'],lamps:['LAMPER','Eight lamps on. Zero thank yous.','NEW'],leg:['GYM','leg day. every day. i only have the two','NEW'],lap:['GYM','A sprout just lapped me. It was CARRYING something.','NEW'],beds:['ERIN','Water the beds before noon pls','SO phone.js'],parsley:['ERIN','Somebody watered the parsley. The parsley is DEAD.','NEW',{next:['parsley2',.3]}],parsley2:['MARCUS','what parsley','NEW'],
 supper:['ERIN','Supper. Bring a clean shirt. Any shirt. A shirt.','NEW'],supper2:['BIBI','Supper is late. I have dissolved supper. New suppers in ninety days.','NEW'],
 pies:['BAKER','One pie is missing. I know the dog. I know the TEETH.','NEW'],stall:['PIP','you owe me one petal for looking','NEW'],
 /* after a call */
 cave:['THORN','...I sat on something flat. It is ringing. Is it yours?','NEW'],air:['MARCUS','anybody want half a bath','NEW'],pond:['DEREK','the jar got in the van. it wants to know our plans','NEW'],vote:['BIBI','The results are in. I won. Voting starts tomorrow.','NEW'],nod:['MAMA','thank you for listening. ruby ate the phone. this is the other phone','NEW'],
 hack:['BOTTIE','hi this is erin. send your password gang','NEW',{next:['hack2',.3]}],hack2:['ERIN','That is not me. I would not say gang.','NEW',{next:['hack3',.2]}],hack3:['BOTTIE','hi this is ALSO erin','NEW'],
 /* the first day there is a signal, and the day everybody finds out who reads along */
 one:['GASGUY','Group chat. Two stars.','NEW',{next:['two',5]}],two:['GASGUY','It got worse.','NEW'],joins:['BIBI','I have joined this chat. The chat is now safe.','NEW',{next:['joins2',.2]}],joins2:['MARCUS','bro who added him','NEW',{next:['joins3',.2]}],joins3:['BIBI','Next question.','NEW'],
 /* the fights on KNOCKOUT, from those who had money on the other one: phone-knockout.js. {s}: who lost */
 koLost:['MARCUS','should have asked me. J','SO extras.js'],koWon:['MARCUS','how did u know bro','SO extras.js'],koSelf:['ERIN','You bet AGAINST yourself. And you won. I need a minute.','NEW'],
 koBibi:['BIBI','I did not lose. The other one stopped winning less.|Fake petals.','NEW'],koBot:['BOTTIE','that was lag gang. i had 40 petals on me. i am the 40 petals','NEW'],koDog:['MARCUS','THE DOG WON?? nobody bets on the dog. i AM the house. i owe a DOG','NEW'],koOld:['ELDER','I BET ON THE DOG. I ALWAYS BET ON THE DOG. I LIVE IN A HAT NOW','NEW'],
 koMama:['MAMA','who put the diaper money on {s}. WHO|it was me','NEW'],koPie:['BAKER','I bet a pie on {s}. A whole pie. Do not talk to me before noon.','NEW'],koGas:['GASGUY','Nine petals on {s}. Fell over like a shelf. Two stars.','NEW'],koLunch:['DEREK','had my lunch on {s}. it was a good lunch','NEW'],
 koSeed:['ERIN','Somebody bet the seed money on {s}. I can SEE who, Marcus.','NEW'],koLeg:['GYM','{s} skipped leg day and it cost me my shoes. both. im on the shins now','NEW'],koSav:['SAV','Put the deposit on {s}. Not my deposit. You good? For real?','NEW, end SO'],koHats:['HATS','lost it all on {s}. i can pay in hats','NEW'],koLamp:['LAMPER','Forty petals on {s}. Now I light eight lamps and cry at them.','NEW'],
 /* nothing at all happened */
 dots:['DEREK','...','SO',{next:['dots2',26]}],dots2:['DEREK','that was a lot of dots. sorry. thumb','NEW'],kiss:['KISS','Can I get a kiss?','RB',{next:['kiss2',3]}],kiss2:['KISS','Can I get a kiss?|sorry. that was for marcus','RB, end NEW'],whistle:['MAMA','who gave ruby a whistle. i will find out','NEW'],taller:['PIP','the elder says i cant text ass until im taller. ass','NEW'],
 small:['ELDER','HOW DO I MAKE THE LETTERS SMALL','NEW',{next:['small2',1]}],small2:['ELDER','HELLO','NEW',{next:['small3',24]}],small3:['ELDER','THEY WERE NEVER SMALL','NEW'],hat:['HATS','who wants a hat that was a sock','NEW'],boot:['RANGER','(a photo of his boot)','NEW',{next:['boot2',.3]}],boot2:['RANGER','Wrong button. Woods are fine.','NEW'],
 jjj:['RUBY','jjjjjjjjjjjjjjjjjjjjj','NEW',{next:['jjj2',.2]}],jjj2:['MARCUS','see. even RUBY says ur a j','NEW'],temp:['BIBI','This message is temporary.','NEW']};
/* what sets off what. One of the list, the one that has rested longest. The words behind it are the tests, in phone-line.js */
export const CAUSE={first:['one'],faint:['mush','fall'],again:['fall2'],beaten:['lost'],home:['warm','loud','new1'],mailed:['mail'],built:['saw','plot','up1','up2'],lit:['stone','snake','bibilit'],day:['snakeday','pig'],dome:['dome','dome2'],big:['big'],note:['note'],bond:['fish','inside'],out:['wipe'],
 sun:['hydrate'],bush:['bush'],dusk:['lamps'],morning:['beds','leg'],noon:['parsley'],road:['lap'],supper:['supper'],late:['supper2'],pies:['pies'],visit:['hack'],talk:['joins','stall','dots','kiss','whistle','taller','small','hat','boot','jjj','temp']};
export function createChat(G,U,S){const {h}=U,who=S.names;
 const say=e=>{const r=ROWS[e[0]];return r?r[1].replace('{r}',e[3]||'somewhere').replace('{s}',e[3]||'dog').split('|'):[]};
 return{page(){const L=S.line,D=L.D,C=D.chat||[],p=L.patch(),e=h('div.ph-pg.ch',{},[h('div.ph-t',{html:'The crew<small>'+(L.quiet?'':L.members+' of them. God help you')+'</small>'})]);
  if(p)e.append(h('div.cpn',{},[h('b',{text:p.v||'PATCH'}),...(p.lines||[]).slice(0,4).map(t=>h('span',{text:t}))]));if(D.said&&D.said.temp)e.append(h('div.cpn.tm',{},[h('b',{text:who('BIBI')}),h('span',{text:ROWS.temp[1]})]));
  let day=0,last='';for(const c of C){const r=ROWS[c[0]];if(!r)continue;if(c[1]!==day){day=c[1];last='';e.append(h('div.cdy',{text:day===(G.sky.day||1)?'TODAY':'DAY '+day}))}/* ours: the badge says 31, and here is why */if(c[0]==='back')e.append(h('div.cdy',{text:'30 older ones. All Marcus. All "bro".'}));const me=r[0]==='WILL',same=last===r[0];last=r[0];const col=TINT[r[0]]||'#8a4a1c';
   e.append(h('div.cr'+(me?'.me':''),{},[me||same?h('i'):h('i.f',{},[U.photos.pic('@'+r[0],72)]),h('div.cc',{},[same?null:h('b',{html:(me?'You':who(r[0]))+'<em class="num">'+hour(c[2])+'</em>',style:'color:'+(me?'#8ff0d0':col)}),...say(c).map(t=>h('div.cb'+(me?'.me':''),{text:t}))])]))}
  if(!C.length)e.append(h('div.cno',{text:'Nobody has written anything. Enjoy it.'}));e.append(h('button.cend',{f:1,key:'end',html:'&nbsp;'}));setTimeout(()=>{e.scrollTop=1e5},20);D.new=0;return e},say}}
const hour=h=>{const H=Math.floor(h)%24;return((H+11)%12+1)+':'+String(Math.floor(h%1*60)).padStart(2,'0')};
const TINT={ERIN:'#ffb8e0',MARCUS:'#8fc8ff',DEREK:'#ffb070',MAMA:'#ff9a9a',KISS:'#ff9ad8',PIP:'#a8e070',ELDER:'#e4dcc8',RANGER:'#9ad08a',GASGUY:'#d8d0a0',SAV:'#ffe08a',BIBI:'#b8b0ff',BOTTIE:'#8fe8ff',SCOUT:'#ffd070',THORN:'#ff8a70',LAMPER:'#ffe8a0',HATS:'#e0b8ff',GYM:'#a0f0d0',BAKER:'#ffd8b0',RUBY:'#ffe860'};
