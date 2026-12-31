/* The Northeast Ohio round, letter e: FLAMINGONE, HAGWASH, SOURPUFF. Names, lines and numbers are first passes (docs/OHIO.md C1) for Will to
   change BEFORE the first build that has them: ids live in saves. Merged at the end of SPECIES in data.js. */
export const MOVES_OHIO_E={
 lookaway:{n:'LOOK AWAY',t:5,p:50,acc:95,crit:1,d:'It was over there a second ago.'},
 gaslightning:{n:'GAS LIGHTNING',t:3,p:55,acc:95,d:'She says excuse me. She does not mean it.'},
 offtheshelf:{n:'OFF THE SHELF',t:5,p:50,acc:95,crit:1,d:'It looks you in the eye while it does it.'}};
export const OHIO_E=[
 {id:'FLAMINGONE',t:[5],hp:36,atk:14,def:9,spd:17,catch:.3,work:{},learn:[[1,'quicknip'],[1,'fortunefang'],[5,'tackle'],[8,'lookaway'],[12,'luckystar'],[14,'warcry'],[17,'headbutt']],d:'It only moves when you are not looking. It has seen your yard. It is on its way.',pal:{g:'#ff6fa8'},temper:'timid',bond:'DASH',h:1.7,fav:'tail'},
 {id:'HAGWASH',t:[2,3],hp:40,atk:17,def:11,spd:12,catch:.25,work:{},learn:[[1,'bubblesnap'],[1,'vinelash'],[6,'sparknip'],[8,'gaslightning'],[11,'tideslam'],[13,'sporepuff'],[16,'voltrush']],d:'Sings like an angel, burps like a trucker. The lightning comes with the burp.',pal:{g:'#3f7a58'},temper:'fierce',bond:'SWIM',h:1.4,fav:'head'},
 {id:'SOURPUFF',t:[5,2],hp:34,atk:13,def:9,spd:19,catch:.3,work:{},learn:[[1,'quicknip'],[1,'fortunefang'],[6,'tackle'],[8,'offtheshelf'],[11,'bubblesnap'],[13,'luckystar'],[16,'shellup']],d:'The cat died. Nobody told the cat. It still knocks things off your shelf.',pal:{g:'#8f98a8'},temper:'timid',bond:'CLIMB',h:1,fav:'chin'}];
