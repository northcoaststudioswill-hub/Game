/* What BOTTIE says when he drops in: docs/ASKS.md part 2, by number. Strike a line there, delete its row here; an empty group only clanks.
   when: any | leave | faint | shroom | alone | rain | bond | louie | sigil | hats | ignored1..3 | hit1 | hit2 | peb | miss | after (once the ending is over) | rented
   '|' is a breath: the rest comes in a bubble of its own. {clock} is the real time of day. */
export const BOTTIE_LINES=[
 {id:'B1',when:'any',t:"bzzt. CLANK.|The ground started it."},
 {id:'B2',when:'any',t:"Say something stupid for the feed.|...Great. Got it."},
 {id:'B3',when:'any',t:"I've had nine number ones, gang.|You smell like a number two."},
 {id:'B4',when:'any',t:"I'm chrome, I'm hot, I'm hard as a rock,|and the whole valley's looking at my big fat...|clock. It's {clock}."},
 {id:'B5',when:'any',t:"I made a diss track about you.|Nobody knew who it was about."},
 {id:'B6',when:'any',t:"You pull babies out of the ground and throw them at animals.|And I'M the bad guy?"},
 {id:'B7',when:'any',t:"I dated a washing machine.|Turns out I was just another load."},
 {id:'B8',when:'any',t:"My therapist said I push people away.|She landed in the lake."},
 {id:'B9',when:'any',t:"I put your face on the feed.|Everybody asked whose foot it was."},
 {id:'B10',when:'any',t:"I nuked a Data Center.|What's YOUR excuse for looking like that?"},
 {id:'B11',when:'leave',t:"That was the free version.|The full insult has ads."},
 {id:'B12',when:'leave',t:"I'm leaving. This is where people clap.|...I'll wait."},
 {id:'B13',when:'faint',t:"I watched you faint.|Then I watched it again, slower, with music."},
 {id:'B14',when:'shroom',t:"You got beaten up by a mushroom.|People put that on PIZZA."},
 {id:'B15',when:'alone',t:"No buddies today? Say they're on tour.|That's what I say."},
 {id:'B16',when:'rain',t:"Rain? Please. I'm fully waterproof.|bzzt. ...Mom?"},
 {id:'B17',when:'bond',t:"Are you INSIDE that animal?|...Does it know?"},
 {id:'B18',when:'louie',t:"Your dog just pissed on my leg.|Finally, some feedback."},
 {id:'B19',when:'sigil',t:"Another rock. You collect ROCKS.|My grandma was a forklift and even she had a life."},
 {id:'B20',when:'hats',t:"THEY get hats? I've got a head.|...I'm just saying."},
 {id:'B21',when:'ignored1',t:"Hey! HEY! I fell out of the fucking SKY for this!"},
 {id:'B22',when:'ignored2',t:"Fine! Go! I had one about your mother! It RHYMED!"},
 {id:'B23',when:'ignored3',t:"Three visits, not one word. This is how you GET villains, gang."},
 {id:'B24',when:'hit1',t:"You just hit me with a baby.|Do it again, I wasn't filming."},
 {id:'B25',when:'hit2',t:"You'll hear from my lawyer.|He's a toaster, and he's been up since six."},
 {id:'B26',when:'peb',t:"That one was a BRICK! Why is one of them a BRICK?"},
 {id:'B27',when:'miss',t:"You missed? I'm chrome. I'm in a field.|I was standing STILL for you."},
 {id:'B28',when:'after',t:"I'm not retired.|I'm between evils."},
 {id:'B29',when:'after',t:"It's so quiet up at the tower.|Come round and break something."},
 {id:'B30',when:'after',t:"I'm only here because I'm lonely.|BORED. I said bored. Delete that."},
 {id:'B0',when:'rented',t:"Those were rented."}];
/* the real clock in words, to the nearest five minutes: "ten past four" */
const N=['twelve','one','two','three','four','five','six','seven','eight','nine','ten','eleven'],M=['','five','ten','quarter','twenty','twenty-five','half'];
export function clockWords(d=new Date()){let h=d.getHours(),m=Math.round(d.getMinutes()/5);if(m===12){m=0;h++}if(!m)return N[h%12]+" o'clock";return m<=6?M[m]+' past '+N[h%12]:M[12-m]+' to '+N[(h+1)%12]}
