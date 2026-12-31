/* NUMBER TWO, the way: what stands where, in metres. Lanes 0 1 2. 'p' is wherever you are when it pops up (nobody is bored by keeping still), 'n' the lane beside that, 'o' the one that is left.
   [metre, kind, lanes, extra]. Things for the same thumb are at least 13 m apart; a new thing first comes alone; one lane is always free, or it is low, or it is high. */
export const LANE=1.35,T1=206,T2=432,T3=682,PULL=46;
export const KINDS={man:'tall',lady:'tall',reader:'tall',duck:'tall',mama:'tall',derek:'tall',pram:'tall',q:'tall',louie:'low',log:'low',lead:'high',bean:'get',letter:'get',show:'show'};
const Q=(a,b,l)=>{const r=[];for(let s=a,i=0;s<=b;s+=2.1,i++)r.push([s,'q',l,{g:a,i}]);return r};
export const COURSE=[
 /* morning. Beans for everybody: the best thing first */
 [15,'bean','012'],[24,'show','0',{a:'sprout'}],[27,'show','2',{a:'sprout'}],[30,'show','1',{a:'sheet'}],[33,'show','0',{a:'man'}],[36,'show','2',{a:'sprout'}],[38,'show','0',{a:'sprout'}],
 [60,'man','p'],[77,'lady','p'],[93,'duck','pn'],[108,'louie','p'],[123,'log','012'],[138,'reader','pn'],[153,'log','012'],[153,'letter','1',{n:0,y:1.75}],[168,'lady','p'],[181,'man','pn'],
 /* after the first door. Pink */
 [T1+20,'lead','012'],[T1+36,'duck','pn'],[T1+50,'lead','012'],[T1+64,'reader','pn'],[T1+76,'bean','o'],[T1+90,'man','pn'],[T1+97,'lady','o'],[T1+104,'duck','pn'],[T1+118,'pram','p'],
 [T1+126,'letter','3',{n:1,y:.5}],[T1+140,'log','012'],[T1+154,'lead','012'],[T1+168,'mama','p'],
 /* after the second. Mint. There is a line */
 [T2+30,'reader','pn'],[T2+45,'log','012'],[T2+60,'lead','012'],[T2+74,'show','s',{a:'sign'}],...Q(T2+80,T2+98,'p'),...Q(T2+113,T2+130,'p'),[T2+146,'louie','012'],
 [T2+156,'letter','3',{n:2,y:.5}],...Q(T2+171,T2+186,'pn'),[T2+200,'bean','012'],...Q(T2+209,T3-3,'02')];
