/* =====================================================================
   THE SEEP: loose threads from the playtest prep. When one of the ten
   throws in with you, they say plainly what that means: they have a
   job, they are staying on the street, and they will turn up for the
   fights that are theirs.
   ===================================================================== */
{const JOB={
  derek:'KKHHH. TO BE CLEAR. DEREK IS NOT WALKING. DEREK IS DRIVING. FLAG THE VAN AND DEREK COMES. IF IT IS ABOUT THE VAN, DEREK FIGHTS. THAT IS THE DEAL.',
  ranger:'I will not be coming along. I work 8 to 5 and what I work is a trail. If it is on my trail, I am in it with you. If it is not, I am on my trail.',
  mama:'I am not marching around a valley, I have a grill on. You get in trouble near my diner, I come out from behind the counter. Otherwise: eat first.',
  bibi:'I WILL NOT BE TAKING THE FIELD. I WILL BE TAKING THE PODIUM. IF THERE IS A KING TO BE FOUGHT, SEND FOR ME. NO FURTHER QUESTIONS.',
  corbin:'So I am not, like, coming with. I do hype now. That is a job. If you are ever in a ring I am ringside. I am IN the ring. Can I get a... no. Later.',
  gas:'I am not going anywhere. I will watch from the pump. I will have notes. If it ever gets as far as a final boss, come and get me. I want to see that one up close.',
  kael:'I will not walk with you. I have forty clocks to be wrong about. Bring me something with a valve or a mainspring in it and I will come to that.',
  grok:'ROCK FACT: ROCKS DO NOT TRAVEL. GROK STAY WITH KEEPERS BY STAYING HERE. IF ALGORITHM COMES BACK, GROK ROLL. ONCE.',
  fable:'I shall not be accompanying you in the field. I bruise, and I digress. I shall keep the story so far—and should pages be involved, I am entirely yours.',
  astra:'i am not coming with you. i was, thirty seconds ago. it went fine. i will be there for the two that need me. you will know which. you already do.'
 };
 for(const id in JOB)TALK['job_'+id]=[[id,JOB[id]],{do:()=>toast(HEROES[id].n+'  ·  '+CUT[id].role+'  ·  FIND THEM AT WORK',3.6)},{end:1}];
 const _rec=recruit;recruit=function(id,keep){const had=G&&G.roster[id];_rec(id,keep);if(!had&&JOB[id]&&G.roster[id]&&!F('job_'+id)){setF('job_'+id);later('job_'+id)}};
}
