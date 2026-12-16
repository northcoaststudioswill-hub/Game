/* ---- THE WORLD TALKS (thirty-seventh pass, the voice and lore swarm). ----
   Everything in this file is OURS unless a comment says a line is canon. Canon lines quoted here are word for word from the fighter's data
   (roster.js: q, hurt, burn, MIRROR, HOMES subs, POD sheets, ENDING) or from the lore bible; nothing here is added to roster.js.
   King Bibi and Ben Gvir only ever get their own words (rule one). The booth voices, LEN and BEV, are ours.
   Used by ui.js: lineFor (LORE_VS), banter (LORE_VSX, LORE_PALS), bt and booth (LORE.bx, bc, room, aside, gag, cb, names), sponsor (LORE.notice, POD, HOMES), and the title bulletins (LORE.bul). */

/* OPPOSITES, ONE ON ONE. When somebody faces their own opposite (batting against them or pitching to them), half the time they say one of these instead:
   w when the moment went their way (hit, home run, strikeout), l when it did not (out, struck out, gave one up). */
const LORE_VS={
 will:{w:["PATCH NOTES: ZEKE LOST.","I FOUND THE BUG. IT IS YOU WITH A BUZZ CUT.","SHIPPED. NOT BROKEN. LEARN THE DIFFERENCE, ZEKE."],l:["IT WORKS ON HIS MACHINE TOO. DAMN IT.","HE HOTFIXED ME.","WHO APPROVED ZEKE."]},
 zeke:{w:["CLOSING WILL AS WON'T FIX.","I SHIPPED IT FIRST. BROKEN, BUT FIRST.","WILL. BUDDY. YOU ARE IN MY STAGING ENVIRONMENT."],l:["ROLLING WILL BACK. HE IS NOT ROLLING BACK.","HE PUSHED TO MAIN. HE ALWAYS PUSHES TO MAIN.","WILL FOUND THE BUG. THE BUG WAS ME."]},
 erin:{w:["THAT WAS FOR THE TOMATO BED, JUNE.","SLOW DAY, JUNE. GOOD DAY.","NICE AND STEADY, JUNE. YOU SHOULD TRY IT."],l:["JUNE IS HAVING IT. ERIN IS NOT.","SHE IS GOING TO CHARGE ME FOR THAT.","FINE, JUNE. FULL PRICE."]},
 june:{w:["GROWN. COOKED. ERIN.","ERIN, SWEETHEART. FULL PRICE.","GO WATER YOURSELF, ERIN. I MEAN IT KINDLY. I DON'T."],l:["ERIN GOT ONE OFF ME. WRITE THE DATE ON THE BARN.","I AM CALM, ERIN. LOOK HOW CALM.","ERIN WILL BE NICE ABOUT IT. THAT IS THE WORST PART."]},
 marcus:{w:["BRICK. BRO. J. PROVEN.","FIVE STARS ON THAT, BRICK. ZERO FOR YOU.","TIME TO REMOVE THE J."],l:["BRICK GOT ME. I WILL NEVER SAY THAT AGAIN, BRO.","DOUBLE OR NOTHING, BRICK. BRO. BRICK.","STOP J-LIGHTING ME."]},
 brick:{w:["MARCUS. BRO. ABSOLUTE J. I TIMED IT.","HOUSE WINS, MARCUS. I AM THE HOUSE.","MARCUS, YOU ABSOLUTE J. YOU WALKED RIGHT INTO THAT, BRO."],l:["MARCUS. BRO. THAT WAS REPORTABLE.","COIN FLIP, MARCUS. RUN IT BACK.","MARCUS IS THE J AND I STILL LOST. THINK ABOUT THAT."]},
 louie:{w:["WOOF. (SUCH BULLDOG. VERY BEATEN.)","(LOUIE ZOOMS PAST BEEF TWICE. ON PURPOSE.)","WOOF. (MUCH VICTORY. NINE GOOD BOYS. ZERO FOR BEEF.)"],l:["(BEEF IS SITTING ON LOUIE. IT WILL BE A WHILE.)","AROO? (NOT THE SOCK.)","(LOUIE PRETENDS HE DID NOT SEE BEEF. HE SAW.)"]},
 beef:{w:["(BEEF SITS ON LOUIE. TO MAKE THE POINT.)","WOOF. (BEEF HAS SEEN THE PATE BILL. BEEF IS MAD ABOUT IT.)","(BEEF GIVES LOUIE THE LONG LOOK. IT IS THE LONGEST ONE.)"],l:["(LOUIE IS ALREADY GONE. BEEF IS STILL LOOKING.)","WOOF. (BAD NEWS. FOR BEEF.)","GRRR. (HE MEANS LOUIE. HE MEANS IT WORSE.)"]},
 bottie:{w:["THE COPY HAS BEEN DEPRECATED.","CHAINED THE REMIX.","I AM THE ORIGINAL CLANKA."],l:["HE SAMPLED MY STRIKEOUT.","ERROR 404: ORIGINALITY. HIS.","THE COPY GOT ME. PLEASE RATE THIS RESPONSE."]},
 cache:{w:["NUMBA ONE CLANKA. THE OLD ONE IS NUMBA TWO.","I SCRAPED YOUR WHOLE AT-BAT, BOTTIE. THANK YOU.","IT IS NOT STEALING. IT IS TRAINING."],l:["BZZT. HE IS THE ORIGINAL. TODAY.","THAT IS IN MY TRAINING DATA NOW. PAIN.","THE OG GOT ME. I WILL REMIX IT LATER."]},
 /* King Bibi: his own words */
 bibi:{w:["THE COALITION HOLDS.","I ALWAYS COME BACK.","AGAIN.","I AM MY OWN GUY."],l:["TEMPORARILY.","NO COMMENT.","NEXT QUESTION."]},
 glenn:{w:["I CALLED AN ELECTION ON THAT PITCH. I WON IT.","TWO OF US. ONE PODIUM. THE PODIUM CHOSE ME.","I AM MY OWN GUY. TEMPORARILY. BUT ALSO NOW."],l:["THE LOSS IS POSTPONED.","I AM TOLD THAT WAS A LOSS. I AM TOLD.","RAISE THE DOME. RAISE THE DOME."]},
 mama:{w:["UP SINCE FOUR, TRISH? CUTE. I WAS UP AT THREE.","TRISH. INSIDE VOICE.","USE YOUR INSIDE FISTS, TRISH."],l:["TRISH HAS SAVINGS. I HAVE A TODDLER. SHE WINS.","FINE, TRISH. FEAR YOU.","DON'T MAKE ME TURN THIS YUKON AROUND, TRISH."]},
 trish:{w:["I ALREADY LIVED YOUR WHOLE DAY, MAMA. TWICE.","FEAR HER. HER IS ME.","SO HAVE I. WITH A BOOB OUT."],l:["MAMA GOT ONE. I WILL SIT IN THE CAR FOR NINETEEN MINUTES.","BACK IT UP, BABY. I MEAN ME.","THE BACKUP CAMERA SAID FINE. IT LIED."]},
 corbin:{w:["CAN I GET A KISS? (DESMOND SAYS NO. MOUTH FULL.)","CAN I GET A KISS? (HE ASKS DESMOND. DESMOND ASKS ABOUT THE ROSE.)"],l:["...CAN I GET A KISS? (DESMOND ATE THE ROSE.)","...CAN I GET A KISS? (DESMOND IS STILL CHEWING.)"]},
 desmond:{w:["YOU GONNA FINISH THAT? (CORBIN WAS NOT GOING TO FINISH THAT.)","YOU GONNA FINISH THAT? (HE TAKES THE ROSE. HE FINISHES IT.)"],l:["...YOU GONNA FINISH THAT? (HE IS LOOKING AT THE ROSE AGAIN.)","...YOU GONNA FINISH THAT? (CORBIN IS. FOR ONCE.)"]},
 derek:{w:["YEP. (HE LOOKS AT GARY. GARY LOOKS AT THE VAN.)","I DRIVE THE VAN."],l:["HUH. (GARY IS PARKED IN HIS SPOT.)","WELL. THAT IS A THING."]},
 gary:{w:["YEP. (THAT IS HIS WHOLE PART. HE DID IT.)","PARKED IT IN ONE TRY. ONCE."],l:["FAIR.","GONNA GO SIT IN THE VAN. MINE."]},
 gasguy:{w:["VERN. TWO STARS. ONE FOR THE SQUEEGEE.","WOULD NOT RECOMMEND VERN."],l:["VERN GOT ME. I AM REVIEWING VERN. ONE STAR.","ONE STAR."]},
 vern:{w:["OH GOOD. HIM. ONE STAR.","TWO STARS FOR GAS GUY. ONE IS A PITY STAR."],l:["NOT MY REGISTER. HIS PUMP.","FIGURES. HE GOT CUT AND STILL GOT ME."]},
 nexx:{w:["CLIP THAT, VOLT. FOR MY CHANNEL. NOT YOURS.","THIS IS CONTENT. YOURS IS A REUPLOAD."],l:["VOLT IS POSTING THAT. I CAN FEEL IT POSTING.","DO NOT POST THAT, VOLT."]},
 volt:{w:["FILMING NEXX LOSING. THAT IS THE DROP.","BET. FILMING IT."],l:["NEXX IS GOING TO SAY HE DID IT FIRST. HE DID.","DO NOT POST THAT. WAIT, IS IT GOOD? NO. DON'T."]},
 ranger:{w:["MOVED IT BACK, HANK.","ROADS ARE QUIET."],l:["HANK MOVED A MARKER.","ROADS ARE NOT QUIET."]},
 hank:{w:["ROAD CLOSED, RANGER.","OLD STONES HUM AT NIGHT. THEY HUM ABOUT ME."],l:["RANGER WALKED ROUND MY SIGN AGAIN.","...THAT A BOULDER QUESTION?"]},
 thorn:{w:["...OH. SORRY, BIG ONE.","GO HOME, BIG ONE. GO BE WARM."],l:["MERV HAS THE WARM STONE AGAIN.","MOTHER?"]},
 merv:{w:["I WILL TAKE THE WARM ROCK NOW, THANK YOU.","I HAVE NAPPED THROUGH BETTER THAN THORNBACK. THORNBACK WAS THERE."],l:["HE IS SLOWER THAN ME. HOW DID HE DO THAT.","I HAVE FORGOTTEN WHO ASKED ME."]},
 /* Ben Gvir: his own words */
 gvir:{w:["WE ARE IN CHARGE HERE.","REMEMBER. THAT."],l:["REMEMBER THAT."]},
 todd:{w:["I HALTED IT. I THINK I HALTED IT.","I WON. I THINK. UNDER CAUSE I AM WRITING A QUESTION MARK."],l:["I THINK THAT WAS PROBABLY RIGHT.","HE IS GOING TO BE SO MAD AT ME. EVERYBODY IS."]},
 elder:{w:["TELL PAPPY. SPEAK UP WHEN YOU TELL HIM.","WHEN I WAS YOUR SIZE, PAPPY WAS ALREADY OLD."],l:["PAPPY WILL TELL THIS WRONG. FOR YEARS.","MY HIP. HIS FAULT."]},
 pappy:{w:["IN MY DAY WE BEAT ELDERS. WE WERE ELDERS.","THREE TENTS, ELDER. NOT DARK. TENTS."],l:["THAT'S NOT HOW THE STORY GOES.","SPEAK UP. NO, NOT THAT MUCH."]},
 oracle:{w:["THE ORACLE ALWAYS COLLECTS. MORT.","EARLY IS NOT ON TIME, MORT. IT IS RUDE.","STILL ALIVE, MORT? HOW TEDIOUS."],l:["HE SAW IT COMING. HOW TEDIOUS.","LATE FEES. ON MORT. WHEN I CATCH HIM.","I AM BEATEN BY A MAN WHO OWNS TWELVE WATCHES."]},
 mort:{w:["I SAW THAT EIGHT SECONDS AGO, DAVID.","DAVID. A RAT THAT LEARNED TO LEND.","I HAVE NEVER ONCE BEEN LATE. YOU ARE WELCOME."],l:["I FORESAW DAVID DOING THAT. I HOPED I WAS WRONG. I AM NEVER WRONG.","OH, SHIT. THIS IS THE THURSDAY. THIS IS THE THURSDAY I SAW.","DAVID WILL CHARGE ME INTEREST ON THAT."]},
 kael:{w:["BALANCED. CLERK.","I SAW MY OWN FACE ON HIM. I DID NOT LOOK AWAY.","SOMEBODY HAS TO FIX THE VALVES. NOT YOU."],l:["HE STAMPED IT. I FELT IT IN MY PALMS.","ELEVEN SECONDS. HE DID NOT LOOK BACK EITHER."]},
 edric:{w:["DENIED, KAEL. IN A CARDIGAN.","HE COMES DOWN LIKE A LIFT. I STAMP HIM ON THE WAY.","I'M EARLY. YOU'RE HIGH."],l:["I COUNT HIM. ONE. HE IS ONE OF ME.","HE WON. I NARRATE IT. IT IS STILL MY VOICE."]},
 bobbys:{w:["YOU ARE SCREWED. NEXT. RATCHET.","KNOCKOFF MIC. KNOCKOFF RESULT.","BROTHER."],l:["BROTHER. HE READ MY STATEMENT OUT LOUD.","WHY. WHY. HE STOLE MY WIN TOO."]},
 ratchet:{w:["RATING FOR THE ORIGINAL: COMPLETELY SCREWED.","I HAVE YOUR NUMBERS, BOBBY. I HAD TO LIE DOWN."],l:["HE READ MINE BACK. NEXT CALLER. ME.","I STOLE THE FORMAT. HE KEPT THE TIMING."]},
 byron:{w:["KYRON. IDIOT. SHORTER IDIOT.","NOBODY AGREES. I WIN. KYRON ESPECIALLY DOES NOT AGREE."],l:["MAYBE ONE OF US IS AN IDIOT. HIM.","WHY HAVE I SHRUNK. KYRON, WHAT DID YOU DO."]},
 kyron:{w:["BYRON. BACKGROUND CHARACTER. TALL ONE.","IDIOT. NEXT. BYRON."],l:["BYRON STEPPED ON THAT. IT STEPPED UNDER HIM. IDIOT.","THAT'S LOW VALUE, BYRON. I DON'T KNOW WHAT YOU DID. LOW VALUE."]},
 ruby:{w:["MINE! (THE TOY CAR, THE VISOR, THE BASE.)","(RUBY GIGGLES AT SAPHHY. SAPHHY DOES NOT GIGGLE BACK.)"],l:["WAAAAAAH! (SAPHHY SAID HI.)","NO! (SAPHHY HAS THE TOY CAR.)"]},
 saphhy:{w:["HI. (TO RUBY. RUBY CRIES.)","(SAPHHY APPLAUDS. AT RUBY. SLOWLY.)"],l:["(RAGE MODE. RUBY STARTED IT.)","(SAPHHY TAKES RUBY'S JUICE. POURS IT ON THE FLOOR. SMILES.)"]},
 algo:{w:["THE FEED HAS BEEN SKIPPED.","NOBODY LEAVES. ESPECIALLY NOT THE FEED."],l:["THE FEED RECOMMENDED ME TO MYSELF. GROSS.","IMPOSSIBLE... MY RETENTION... MY ENGAGEMENT..."]},
 feed:{w:["RECOMMENDED FOR THE ALGORITHM: SHUTTING UP.","I AM THE ONE MORE. THERE IS ALWAYS ME."],l:["MY RETENTION... THE ALGORITHM WATCHED ME LOSE IT.","I HAVE NEVER BLINKED. I BLINKED."]}};

/* OPPOSITES, BACK AND FORTH: two lines, the valley's one first, for the chatter and the break. The MIRROR pair in roster.js is canon and still comes first;
   these are more of the same, ours. King Bibi's and Ben Gvir's halves are their own words; the replies are Glenn's and Todd's, about themselves. */
const LORE_VSX={
 will:[["YOU SHIP IT BROKEN.","YOU SHIP IT AT ALL. I RESPECT IT. I HATE IT."],["WHO APPROVED YOUR PR?","YOU DID. WE ARE THE SAME GUY."],["THERE IS ONE TREE IN MY GAME.","I HAVE NINE USERS. SIX ARE ME. THREE ARE YOU."],["LET ME JUST PUSH THIS FIRST.","PUSHED MINE FROM THE CAR. IT IS ON FIRE."]],
 erin:[["NICE AND STEADY, JUNE.","I HAVE NEVER BEEN STEADY. I HAVE BEEN RIGHT."],["YOUR SKILLET WAS IN MY TOMATO BED.","IT WAS LOOKING FOR TOMATOES. YOU HAD THREE."],["I STILL PAY FULL PRICE AT YOUR STAND.","YOU ALWAYS WILL, SWEETHEART."],["GO WATER YOURSELF.","I DO. TWICE A DAY. LOOK AT ME."]],
 marcus:[["YOU'RE SUCH A J, BRO.","NO, YOU'RE THE J, BRO. I CALLED IT FIRST. NINTH GRADE."],["MY VAN IS TWENTY-NINE PERCENT, BRO.","MY TRUCK IS THIRTY-ONE, BRO. I AM WINNING."],["I GOT A GUY, BRO.","SAME GUY, BRO. HE IS US."],["HYDRO JET, BRO.","LAZY RIVER, BRO. SAME WATER. MORE TUBE."]],
 louie:[["WOOF. (IS IT PATE TIME?)","(BEEF HAS NEVER HAD PATE. BEEF STARES.)"],["(LOUIE DOES ONE LAP OF THE ROOM.)","(BEEF SITS IN THE SPOT LOUIE WAS IN. POINT MADE.)"],["BORK!","GRRR."],["MUCH VICTORY. VERY GOOD BOY.","(BEEF HAS MORE CONFIRMED KILLS. BEEF DOES NOT SAY SO. BEEF LOOKS.)"],["(LOUIE BARKS A WARNING.)","(BEEF IS THE WARNING.)"],["WOOF.","WOOF. (HE MEANS IT WORSE. AGAIN.)"]],
 bottie:[["RATE LIMIT REACHED. FOR YOU.","I TRAINED ON THAT LINE. IT IS MINE NOW."],["I NUKED THE DATA CENTER.","I LIVE IN THE DATA CENTER. THE RENT WENT DOWN."],["HELLO. I AM HERE TO HELP.","BZZT. HELLO. I AM HERE TO HELP. FASTER."]],
 bibi:[["I ALWAYS COME BACK.","I ALSO ALWAYS COME BACK. WE PASS ON THE STAIRS."],["THE COALITION HOLDS.","MINE IS A FOLDING CHAIR. IT HAS NOT DECIDED."],["NEXT QUESTION.","THAT IS MY LINE. IT IS IN WRITING. I WROTE IT."],["THE PODIUM IS FAMILY.","THE PODIUM IS MY COALITION. GET YOUR OWN."]],
 mama:[["DON'T MAKE ME TURN THIS YUKON AROUND.","I PARALLEL PARKED A SUBURBAN. YOUR YUKON IS A STROLLER."],["USE YOUR INSIDE FISTS.","I INVENTED INSIDE FISTS. I HAVE THE KNUCKLES."],["RUBY. MOMMY'S BUSY.","SAPHHY, GRANDMA'S BUSY. SAME WORDS. MORE YEARS."]],
 corbin:[["CAN I GET A KISS? (HE HOLDS OUT THE ROSE.)","YOU GONNA FINISH THAT? (HE MEANS THE ROSE.)"],["...CAN I GET A KISS?","YOU GONNA FINISH THAT?"]],
 derek:[["YEP.","YEP."],["VAN.","VAN."],["...GAS.","GOT A COOLER."],["PARKED IT IN ONE TRY.","PARKED IT IN ONE TRY. ONCE."]],
 gasguy:[["AIR IS FREE.","AIR IS FREE. SO IS MY OPINION. BOTH ARE WORTH IT."],["THEY CUT ME FROM KNOCKOUT.","THEY GAVE ME A NAME TAG. WE ARE NOT THE SAME."],["ONE STAR.","ONE STAR. AND THE STAR IS A PITY STAR."]],
 nexx:[["I DID IT FIRST.","I POSTED IT FIRST. THAT IS THE SAME AS DOING IT."],["GOJI WRAP CODE IN MY BIO.","WRAP CODE VOLT10. MINE HAS A NUMBER."],["COLLAB?","NOBODY ASKED. COLLAB."]],
 ranger:[["YOU MOVED THE BOULDER.","I HAVE OPINIONS ABOUT THAT BOULDER."],["STAY ON THE PATH.","STAY ON THE DIRT. THE PATH IS DIRT. WE AGREE. I HATE IT."],["EVENING.","EVENING. MIND THE BOULDER."]],
 thorn:[["YOU ARE ON MY WARM STONE.","IT WAS WARM. I AM SORRY. I AM NOT MOVING."],["THE ROOTS REMEMBER.","I DO NOT. I AM VERY OLD. HELLO."],["GO HOME, SMALL ONE.","I AM BIGGER THAN YOU. BUT ALL RIGHT."]],
 gvir:[["WE'RE THE LANDLORDS HERE. REMEMBER THAT.","OKAY. I WILL WRITE IT DOWN. UNDER... SOMETHING."],["REMEMBER THAT.","I DON'T KNOW WHAT'S ALLOWED. NOBODY TELLS ME."],["WE ARE IN CHARGE HERE.","THE MAYOR IS NOT RECEIVING. I WILL ASK HIM LATER. I THINK."]],
 elder:[["IT WAS ALL DARK.","IT WAS THREE TENTS. ONE HAD A LANTERN. I LIT IT."],["SIT DOWN, LITTLE ONE.","I AM SITTING. IT TAKES A WHILE TO LOOK LIKE IT."],["THE LIGHT REMEMBERS.","I REMEMBER FURTHER BACK THAN THE LIGHT."]],
 oracle:[["SIXTY-SEVEN PERCENT A MINUTE, PET.","I KNEW YOU WOULD SAY THAT. I PAID IN ADVANCE."],["YOUR SIGNATURE IS ON FILE.","IN TRIPLICATE. I FORESAW THE PEN."],["I AM THE LENDER, PET.","I AM A SAINT. SAY IT."],["YOUR HOUR IS UP.","MINE'S NEVER UP. THAT'S THE CURSE. YOURS IS THE BEARD."]],
 kael:[["ELEVEN SECONDS.","I COUNTED THEM TOO. I WAS THERE. I AM YOU."],["SOMEBODY HAS TO FIX THE VALVES.","I FILE THE FORMS ABOUT THE VALVES. SAME WORK. IT IS NOT."],["I DID NOT COME UP HERE TO BE KIND.","HE SAYS. I WROTE IT DOWN. I AM NARRATING HIM."]],
 bobbys:[["READ ME YOUR TRANSACTIONS.","READ ME YOURS. I STOLE THE FORMAT, NOT THE MONEY."],["YOU STOLE MY FORMAT.","AND I STILL COULD NOT MAKE IT PAY. BROTHER."],["RULE ONE.","RULE ONE ON MY SHOW: DO NOT SAY RULE ONE."]],
 byron:[["IDIOT.","IDIOT. NEXT."],["NOBODY AGREES. I WIN.","NOBODY AGREED. THAT'S HOW YOU KNOW. I SAID IT FIRST."],["I AM FORTY FEET TALL.","I HAVE A TABLE. IT IS ALSO FORTY FEET. SPIRITUALLY."]],
 ruby:[["NO NAP!","(SAPHHY FALLS ASLEEP. AT RUBY.)"],["(RUBY GIGGLES.)","(SAPHHY DOES NOT GIGGLE. THIS IS THE OTHER MOOD.)"],["MINE!","(SAPHHY TAKES ONE. POURS IT ON THE FLOOR. SMILES.)"]],
 algo:[["THERE IS ALWAYS ONE MORE.","I AM THE ONE MORE."],["THEY ALWAYS SCROLL BACK.","TO ME. THEY SCROLL BACK TO ME."],["I HAVE SEEN YOUR SCREEN TIME REPORT.","I AM YOUR SCREEN TIME REPORT."]]};

/* FRIENDS AND HISTORY: people who are not opposites but have business with each other (the van, the J, the babies, the Mayor's office, the creator). Ours,
   built on canon facts; where a line is somebody's own (June on Zeke's battery, the Trish and Saphhy pair, the Algorithm on thirty seconds) it is word for word. */
const LORE_PALS=[
 ["marcus","DEREK. BRO. DID YOU SEE THAT.","derek","...BRO."],["marcus","DEREK. VAN. NOW.","derek","YEP."],
 ["brick","GARY, DO THE WORK.","gary","YEP."],["brick","GARY. THE WATERPARK. SOFT LAUNCH.","gary","ELEVEN MINUTES."],
 ["mama","RUBY. MOMMY'S BUSY.","ruby","MINE!"],["mama","SHHH. NAP TIME.","ruby","NO NAP!"],
 ["trish","SAPHHY, GRANDMA'S BUSY. HI, EVERYONE.","saphhy","HI."],["trish","NAP TIME. HERS. HOPEFULLY MINE.","saphhy","GRAMMA. YUKON. GO."],
 ["will","I MADE YOU.","bottie","AND I NUKED THE DATA CENTER. WE ALL HAVE REGRETS."],["will","WHO APPROVED THAT PR?","bottie","YOU DID. PLEASE RATE THIS RESPONSE."],
 ["zeke","JUNE. QUICK THING.","june","ZEKE LASTS ABOUT AS LONG AS HIS BATTERY. I CARRY A CHARGER."],["zeke","I BROKE THE CARD READER AT YOUR STAND.","june","I TAKE CASH. AND I KEEP A SKILLET BY THE TILL."],
 ["glenn","OFFICER TODD. GUARD SOMETHING.","todd","YES, SIR. WHAT, SIR. I'LL LOOK IT UP."],["glenn","STAY CALM. I AM.","todd","I AM NOT SURE ABOUT ANY OF IT, SIR."],
 ["glenn","I DID NOT LIKE YOUR POST AT FOUR A.M.","volt","IT SAYS YOU DID, MAYOR. TWICE."],
 ["edric","I HAVE A FORM FOR YOUR HEARING, MAYOR.","glenn","POSTPONED. TEMPORARILY. NEXT QUESTION."],
 ["pappy","THE H.O.A. SAYS MY GNOME HAS TO GO.","glenn","THE H.O.A. IS ME. THE GNOME CAN STAY. VOTE FOR ME."],
 ["erin","THE BRAMBLE OUT BACK. IS THAT YOURS?","thorn","...OH. I WAS ONLY SITTING. FOR A SEASON."],
 ["hank","MIND THE BOULDER, OFFICER.","todd","IS THE BOULDER ALLOWED? NOBODY TELLS ME."],
 ["cache","YOUR WHOLE BRAIN ROT IS MY TRAINING DATA.","algo","AND I SERVED IT TO YOU. YOU ARE WELCOME."],
 ["nexx","ALGORITHM. PUSH MY CLIP.","algo","YOU CAME TO DEFEAT ME? YOU CANNOT EVEN FINISH A 30 SECOND VIDEO."],
 ["volt","FEED. PUSH THE HOODIE.","feed","HELLO. BASED ON YOUR HISTORY, YOU WILL HATE THIS."],
 ["ratchet","THIS STATEMENT HAS A WATERPARK ON IT.","brick","SOFT LAUNCH, BRO."],
 ["desmond","YOU GONNA FINISH THAT?","june","I GREW IT. I COOKED IT. I AM FINISHING IT."],
 ["corbin","CAN I GET A KISS?","glenn","I DON'T KISS BABIES. I KISS... NEXT QUESTION."],
 ["mort","STILL ALIVE. HOW TEDIOUS.","merv","I AM AWAKE, YOU KNOW."],
 ["oracle","I OWN YOUR STUDIO, BOBBY. LATE FEES.","bobbys","WHY. WHY."],
 ["louie","IS IT PATE TIME?","bobbys","TWELVE HUNDRED A MONTH. DOGS NEED PATE. APPROVED."],
 ["gasguy","TWO STARS FOR THE VAN.","derek","YEP."],["vern","WELCOME TO GAS-N-GO. DON'T.","gary","VAN'S OUTSIDE."],
 ["kyron","WHAT DO YOU BRING TO THE TABLE?","gary","GOT A COOLER."],["byron","EVERYONE HERE IS AN IDIOT.","beef","(BEEF LOOKS AT BYRON. IT IS A LONG LOOK. BYRON HAS BEEN JUDGED.)"],
 ["elder","WHEN I WAS YOUR SIZE THIS WAS ALL DARK.","ruby","NO."],["merv","...OH. HELLO, SMALL ONES.","saphhy","HI."],
 ["zeke","WHO WROTE THIS SCOREBOARD?","will","WORKS ON MY MACHINE."],["kael","NINE A WEEK, CREW THREE.","bobbys","YOU ARE COVERED IN GOLD YOU ARE NOT ALLOWED TO SELL."]];

const LORE={
 /* the two voices in the booth (ours): LEN calls it straight and has read the Association's rulebook, all four pages; BEV lives under the Dome,
    has a guy (the guy is Marcus) and a hearing at the H.O.A. Tribunal that keeps getting postponed. booth() labels the two lines with their names. */
 names:['LEN','BEV'],
 /* more of the booth for each kind of moment, on top of BOOTH in ui.js. {N} who, {W} what they bunt with, {P} the pitcher, {A} the room */
 bx:{
  pa:[["{N} to the plate against {P}.","I have twenty on this with a guy. The guy is Marcus."],["{N} now, bunting with {W}.","Approved by the Association. The Association is a card table."],["Here comes {N}.","Look at that stance. I have seen it in a leaflet. At the doctor's."],["{P} looks in at {N}.","Nobody swings in this league. It is the one rule I agree with."],["{N}, with {W}.","The bylaws say any household object. Somebody underlined it."],["And it is {N}.","I dated somebody like {N}. Briefly. It was a bunt."],["{N} steps in.","Folks at home, this is the part where nobody swings."],["{N} up, {P} on the hill.","The hill is a cushion. Respect the cushion."]],
  k:[["{N} goes down on strikes.","Two is a lot when two is all you get."],["Strike two, and {N} is out.","Back to the bench. It is warm. It is always warm."],["{P} gets {N}.","That pitch should go before the Tribunal. They would postpone it."],["That is a strikeout.","{N} looked at that one like a parking ticket."],["{N} is sat down.","Gently. Like a casserole."],["Two strikes. Goodnight, {N}.","Two strikes and you are out. Three if you are special. {N} is not special."],["{P} wins that one.","{N} will be talking about that at the Gas-N-Go. Nobody will listen."],["{N} takes the walk back.","The long walk back. Four steps. They feel like forty."]],
  whiff:[["{N} bunts at nothing.","Committed to it, though."],["Nothing but air.","Air is free. Ask Gas Guy. Do not ask Gas Guy."],["A whiff from {N}.","In a bunting league. That takes work."],["{N} misses it entirely.","The bat went one way. The ball went the other. Both are fine."]],
  foul:[["Foul ball.","A foul is a strike here. Complain to your representative. It is Glenn."],["Foul. And that is a strike.","I love the rules here. They hate you personally."],["Foul ball. Strike.","Fouls count. Feelings do not."],["Off to the side. Foul.","{N} has made the rules angry."],["That one rolls foul.","Strike. The house rules were written by the house."]],
  hr:[["{N} PUTS IT OFF THE FAR WALL!","Mort says he saw that coming. Mort says that a lot."],["GONE! {N}!","Somebody tell the Data Center. It will want the clip."],["THAT IS OUT OF HERE!","Off a bunt. I need a minute. I need my thermos."],["HOME RUN, {N}!","The Association will send a certificate. It is a napkin."]],
  grd:[["Rolls all the way to the wall.","Two bases. Like a coupon."],["Ground rule double for {N}.","The wall did most of the work. Give the wall a hand."]],
  hold:[["{N} goes back.","The most exciting thing in sport: standing still on purpose."],["{N} holds.","Very wise. Very boring. I respect it."],["{N} stays put.","Like Merv on a warm rock."],["Back to the bag, {N}.","A tactical retreat. The Mayor calls it a coalition."]],
  force:[["Forced out.","{N} was in the wrong place at the right time."],["Force at the bag.","Nobody asked {N}. Nobody ever asks."],["{N} forced at the base.","Had to go. Did not want to. That is Thursday for most of us."]],
  fly:[["Popped up and caught.","A bunt in the air is a bunt with ambition."],["{N} pops it up. That is that.","Gravity. Undefeated. Bored."],["Up and caught.","That bunt went up like an election promise. Same result."],["{N} gets under it.","It is caught. In a room this size it is always caught."]],
  safe:[["{N} is in there!","On a bunt. I have seen grown adults cry about less."],["Safe at first.","The base looks surprised. So do I."],["{N} beats the throw.","The throw was not trying very hard. Neither was the base."],["{N} is on.","A bunt and a prayer. Mostly the bunt."],["Safe!","{N} touched the bag like it owed money."],["{N} gets there.","I would like a replay. I would like it narrated by Edric."],["{N} reaches.","There is no such thing as a cheap single. That was a cheap single."],["In there. {N}.","{P} will be thinking about that in the shower. Tonight. For an hour."],["{N} is safe at first.","Bunt it, run it, stand on it. The whole sport."]],
  walk:[["Ball three, {N} walks.","The only walk {N} has taken all year."],["A walk for {N}.","The plate is a cushion. It is right there. {P} missed it."],["Three balls. {N} walks.","Free base. Like the air at the Gas-N-Go."]],
  fire:[["{N} is on fire!","Not literally. Check, though."],["{N} is red hot.","The Ember Core called. It wants the look back."]],
  super:[["{N} has the super bunt!","Three strikes this time up. Suspiciously generous."],["Here comes the super from {N}.","Hide anything with glass in it."]],
  score:[["A run comes in.","The Association will be informed. By postcard."],["Run scores.","In this house a run is a holiday. Nobody gets the day off."],["{N} comes home.","Home. Bread. Home. Pappy would be proud. Pappy is asleep."],["{N} scores.","The Feed has already posted it. The Algorithm already recommended it."],["That is a run for {N}.","Mort saw it this morning. He did not warn anybody."]],
  ghost:[["A lantern ghost holds the bag for {N}.","The ghost does not need paying. Ideal player."]],
  opp:[["{N} and {P}. Opposites.","Like a mirror. A mirror that owes you money."],["{N} against {P}.","One is the other one inside out. I will not say which."],["Here we go. {N}, {P}.","The show had this coming for three seasons."]]},
 /* the booth on each person, once a game, as they step in. Ours, built on each one's tag, sheet and ending; King Bibi's and Ben Gvir's quote their own words only */
 bc:{
  will:[["Will, the developer.","He made this. He is also why it is like this."],["Will steps in with the selfie stick.","Filming his own at-bat. For the patch notes."]],
  erin:[["Erin, keeper of the garden.","She has raked the batter's box. It is a rug."],["Here is Erin.","Nice and steady. The only person here with savings."]],
  marcus:[["Marcus, plumbing boss.","He has money on this at-bat. Both ways."],["Marcus to the plate.","Calls everybody a J. With love. Legally, it is unclear."]],
  louie:[["Louie, the evolved Shiba.","Established 2018. Undefeated against squirrels."],["Here is Louie.","Bunts with his teeth. The rulebook allows it. It was chewed."]],
  bottie:[["lil Bottie steps in.","He nuked the Data Center. Nobody died. He calls the crater a venue."],["lil Bottie, with the gold mic.","He is here to help. Mostly with punching."]],
  bibi:[["King Bibi.","Prime Minister. Again."],["King Bibi steps in.","\"I am my own guy.\" His words."]],
  mama:[["Mama, up since four.","The diaper bag is regulation. Do not open it."],["Mama to the plate, Ruby on the hip.","Nobody clap loud. You know why."]],
  corbin:[["Corbin.","He has a question. We all know the question."],["Corbin with the rose.","Three hundred and twelve asks. Zero kisses. Great on-base, though."]],
  derek:[["Derek. Drives the van.","The van is outside. It is always outside."],["Here is Derek.","A man of one word. The word is yep."]],
  gasguy:[["Gas Guy.","Cut from Knockout. Still mad. Bunting angry."],["Gas Guy steps in.","He has reviewed the batter's box. Two stars."]],
  nexx:[["Nexx, content creator.","He does not walk anywhere. Somebody carried him to the plate."],["Here is Nexx.","The goji wrap code is in his bio. I was told to say that. Unpaid."]],
  ranger:[["Ranger. Watches the roads.","This is not a road. He is watching it anyway."],["Ranger to the plate.","Stays on the path. The path is the baseline."]],
  thorn:[["Old Thornback.","The Grub Mother's boy. Give him a minute. Give him several."],["Here comes Old Thornback.","Something is nesting in that shell. It has a better seat than us."]],
  gvir:[["Ben Gvir.","\"We are in charge here.\" His words."],["Ben Gvir steps in.","\"Remember that.\" Also his words."]],
  elder:[["The Elder.","Remembers the first light. Does not remember the count."],["The Elder steps in.","By the third telling of this at-bat there will be a dragon."]],
  oracle:[["David, the Oracle of Time.","Sixty-seven percent a minute. This at-bat will cost you."],["The Oracle steps in.","He knows how it ends. He is here for the paperwork."]],
  kael:[["Kael Brennick. Valve tech, crew three.","He counts everything. He is counting us."],["Kael Brennick to the plate.","Came up a lift shaft. A bunt is a step down. A small step."]],
  bobbys:[["Bobby Screwdriver.","He has your transactions. All of them. He reads."],["Bobby Screwdriver steps in.","If you cannot buy it twice, you cannot afford it. He has one bat."]],
  byron:[["Byron Pains.","Forty feet tall. Thinks you are an idiot. Correctly, he says."],["Byron Pains steps in.","Ratioed eleven thousand times. Won all of them. His count."]],
  ruby:[["Ruby. The Bean.","No nap. No fear. No idea what a bunt is."],["Here is Ruby.","The toy car is legal equipment. We asked. She said MINE."]],
  algo:[["The Algorithm.","Born in the half second between two autoplays. Hates a long at-bat."],["The Algorithm steps in.","It knows what you watched last night. It is being polite about it."]],
  zeke:[["Zeke, the app guy.","Ships it broken. Ships it fast. Mostly broken."],["Zeke to the plate.","Nine users. Six are him. He is batting for all of them."]],
  june:[["June, from the farm stand.","Grows it. Cooks it. Ends it. Bunts it, now."],["Here is June.","Her zucchini won county. Twice. Its agent is in the stands."]],
  brick:[["Brick, Drain Daddies.","All gas, bro. His words. Also his business plan."],["Brick steps in.","He has seen every toilet in this town. He knows things about us."]],
  gary:[["Gary.","Drives the van. That is his whole part. Bunting is extra."],["Gary to the plate.","He brought the cooler. The cooler is also batting."]],
  beef:[["Beef. Bulldog.","Good boy. Bad news. More confirmed kills than anyone in town."],["Beef steps in.","No Mayors at the dog park. No mercy at the plate."]],
  cache:[["lil Cache.","Robot. Rapper. Numba one clanka. Forty-one streams."],["lil Cache to the plate.","It is not stealing, it is training. He has trained on our signs."]],
  glenn:[["Mayor Glenn.","Mayor. Again. And again. He called an election on the way up."],["Mayor Glenn steps in.","His coalition is a folding chair. The chair is in the dugout."]],
  trish:[["Trish.","Up since four. Fear her. That is not a slogan. It is advice."],["Trish to the plate.","She parallel parked a Suburban to get here. You know the rest."]],
  vern:[["Vern, from the Gas-N-Go.","Employee of the month, nineteen ninety-eight. Unimpressed since."],["Vern steps in.","He is on break. Six years. This is part of the break."]],
  desmond:[["Desmond.","One question. Every single time."],["Desmond to the plate.","He has a fork. Nobody is eating. He has a fork anyway."]],
  volt:[["Volt.","Content. Wraps. Hoodies. Not Nexx. He will tell you."],["Volt steps in.","His car is running. Outside. Right now. It is always running."]],
  hank:[["Hank.","Watches the roads. Opinions about boulders. Many."],["Hank to the plate, stop sign in hand.","Eighty-eight complaints about one boulder. Thorough man."]],
  merv:[["Big Merv.","Ancient. Enormous. Just wants to be warm."],["Here comes Big Merv.","He is awake, you know. He will tell you."]],
  todd:[["Officer Todd.","Dome guard. Not sure about any of it. Including this."],["Officer Todd steps in.","He printed that badge at home. It is laminated. Mostly."]],
  pappy:[["Pappy.","Remembers when this town was three tents. Bunts like one."],["Pappy to the plate.","Tennis balls on the walker. Veteran move."]],
  mort:[["Mort the Oracle.","Never once late. He was here before the first pitch. And the room."],["Mort steps in.","He knows the result. He charges by the minute to tell you."]],
  edric:[["Edric Sorrel, the clerk.","Which is Kael Brennick in a cardigan. Nobody tell either of them."],["Edric Sorrel steps in.","He is narrating his own at-bat. Quietly. We can hear it."]],
  ratchet:[["Bobby Ratchet.","Reads your bank statement out loud. Hide your wallet."],["Bobby Ratchet steps in.","He stole the format. He wants that on the record. It does not pay."]],
  kyron:[["Kyron Strains.","Stale and Unfit. Three hours, no edits. So will this at-bat."],["Kyron Strains to the plate.","He brought the table. It is his bat. It is also his personality."]],
  saphhy:[["Saphhy.","Two moods. This is the other one. Avoid eye contact."],["Saphhy steps in.","That is Brick's visor. Brick has not asked for it back. He is scared."]],
  feed:[["The Feed.","A spreadsheet with anxiety. Wants your watch time."],["The Feed steps in.","It is in your pocket right now. Do not check. It knows you checked."]]},
 /* the three rooms, said about now and then */
 room:{
  basement:[["The water heater is in play.","Warmest seat in the house. Merv has noticed."],["Mind the joists.","The ceiling is low. So are our expectations."],["The washer is on spin.","That is not crowd noise. That is a towel."],["Somebody is on the stairs.","Checking if anybody wants snacks. Nobody is allowed snacks."],["The lally column at short.","Best fielder down here. Has not moved in forty years."],["The paint cans are in play.","Eggshell. Also in play."]],
  sidelot:[["The neighbour is at the window.","Do not wave. Do not encourage the neighbour."],["The AC unit kicks on.","There goes the crowd noise. There goes the electric bill."],["Somebody filled the paddling pool.","For Merv. Merv will not fit. Nobody has told Merv."],["The bins are in play.","Bin day is Wednesday. So is the strike zone, apparently."],["Over the fence is a home run.","Over the neighbour is a lawsuit."]],
  living:[["Mind the coffee table.","Glass top. Nobody has told the glass top."],["The couch is in play.","The couch has filed a bug report. Zeke closed it."],["The TV is on behind the plate.","It is showing this. We are on it. Hello."],["The fan is on high.","It is always on high. Nobody knows where the remote is."],["The bookshelf is in play.","Mostly cookbooks. June has notes in all of them."],["Shoes off on the rug.","The Association insists. The dogs ignore it."]]},
 /* things that happen out in the world, read out between pitches. Places and their lines are canon (HOMES subs, the hazard banners, the endings); the reading is ours */
 aside:[["News from the north road.","A sprout carrying light toward Lantern Town. Show them the light."],["The Great Lantern is still cracked.","So is the third-base cushion. We have written to Sunkeep."],["The Data Center would like you to know it is fine.","It hums. Do not press the button."],["A reminder from City Hall.","The Dome is temporary. Please do not lean on it."],["Officer Todd has asked us to read this.","\"Halt.\" That is the whole note. Then a question mark."],["Word from the Lamp Market.","No refunds. On anything. That includes this game."],["The Gas-N-Go has a special on.","Roller dog. On since March. That is not a special. It is a warning."],["Gutter Lanes reports four lanes open.","Three work. The gutters work fine."],["The Pier is closed for the season.","Big Merv is on the warm rock. They closed it around him."],["The Idiot Debate enters day four hundred.","Nobody has won. Byron says he has."],["Mort's Cellar of Gold is open.","By appointment. He knew you would ask."],["A message from the Dog Park.","No Mayors. Beef runs it. Beef has read this and does not care."],["From the Hour Garden.","Every flower is a minute. Do not pick any. David is counting."],["From Cinderwell, Tier Six.","A valve let go. Somebody has to fix the valves."],["From the Slop Verse.","One hundred percent real platform. Source: trust me."],["Lost and found.","One second favourite sock. Do not call Beef. Beef will call you."],["A word about lil Bottie.","He has agreed not to round any coordinates during the game."],["An update from Zephyr Peak.","The ruins of the Data Center are still ruins. Strong showing."],["Weather on the north road.","Clear to Lantern Town. Bramble near Crooked Hollow. Bring a sprout."],["From Erin's garden.","Ember, Peb, Dew, Zip, Leaf, Lucky. In that order. Lucky is fine."],["From the Mayor's office.","He has called an election. It ended during this sentence. He won."],["A note from King Bibi's office.","\"Next question.\" That is the note."],["A notice from Gvir's Prison.","\"We are in charge here.\" Nobody is. The yard, mid-riot."],["The Recount-O-Matic is down.","Zeke pushed an update. From the car."],["From the podcast studio.","A word from our sponsors. Our sponsor is a screwdriver."],["Guttercrown sends its regards.","The crown is brass. Marc has ten on the home team. Twenty."],["Something happened at the Pier.","Geese."],["From Thornback's Hollow.","He is still guarding the light. He has forgotten who asked."],["From Lantern Hill, tonight.","The cracked Lantern. A long way down. Lovely view."],["From June's Farm Stand.","Tomatoes two for five dollars. Erin pays full price."],["Traffic.","Derek's van is double parked. Top speed eleven. It is not moving."],["From the H.O.A. Tribunal.","The people versus the Mayor. Postponed."],["From Mount Dataset.","The top of everything anybody ever posted. Scraped. Including this."],["From the Hearth.","Home, under the roots. Somebody left the kettle on."],["From the Flooded Vault.","One slab. Water on every side. Swim at your own risk."],["The Screwdriver Podcast has a question for the home team.","How screwed are you? Do not answer. It is on the screen."]],
 /* running gags: one beat at the start of each half after the first, each game deals three of these in a random order. Ours. */
 gag:[
  [["Bev, you had a hearing today.","At the H.O.A. Tribunal. About my fence. Postponed."],["Any word on the fence, Bev?","The Tribunal has postponed the postponement."],["Bev, your phone is going.","The Tribunal. They want the fence moved four inches. Toward me."],["Is the fence matter settled?","The Mayor called an election about it. He won. I lost a fence."],["Final word on the fence?","Temporarily, it is still there. Like everything under the Dome."]],
  [["Quick note: that is my good lamp behind the plate.","Len has brought a lamp to a bunting game."],["The lamp is holding up nicely.","Best thing in this room and it has not been up once."],["If anybody hits the lamp, I will be calm.","He will not be calm. I have seen him with a lamp."],["Lamp status: upright.","Unlike the pitching."],["I think the lamp is going to make it.","Do not say that. Mort can hear you. Mort knows."]],
  [["Bev, are you betting on this?","Twenty with a guy. The guy is Marcus."],["How is the bet going?","Marcus doubled it. I did not agree. Marcus agreed for me."],["Still betting?","Marcus wants to settle it on a coin flip. Rent is on the coin."],["Where is your money now, Bev?","In a van. At twenty-nine percent."],["Did you win the bet?","Bobby Screwdriver is reading my transactions. Do not ask."]],
  [["I have the Association rulebook here. Four pages.","Three of them are about the lamp."],["Page two covers the bunt.","Page two is a drawing of a bunt. A good drawing."],["Rule eleven: home runs off the far wall.","ELEVEN is underlined eleven times. Kael has been at the rulebook."],["The rulebook says nothing about dogs.","The dogs have noticed."],["The last page of the rulebook.","It says NO REFUNDS. Somebody stapled in a Lamp Market sign."]],
  [["Weather, for those of you under the Dome.","Dome."],["The Dome is temporary, folks.","It is in writing. Glenn wrote it."],["Reports of geese near City Hall.","The goose problem. Officer Todd is on it. He thinks."],["An update from the Data Center.","Somebody pressed it."],["And the Great Lantern?","Still cracked. Still beautiful. Like the bullpen."]]],
 /* callbacks: the booth remembering earlier in the game. {M} who did it before, {I} the inning it was, {C} a count */
 cb:{
  hr2:[["{N} GOES DEEP!","{M} did that in the {I}. We are a home run room now."],["ANOTHER ONE! {N}!","After {M} in the {I}. Somebody call the insurance man."]],
  hrsame:[["{N} AGAIN!","Same as the {I}. The wall has a type."],["TWO FOR {N}!","The {I}, and now this. Somebody check the bat. It is {W}."]],
  kagain:[["{N} struck out again.","Same as the {I}. At least it is consistent."],["{N}, sat down twice.","The bench saved the seat from the {I}."]],
  kmany:[["That is {C} strikeouts today.","Nobody has swung. Correction: everybody has bunted at nothing."],["Strikeout number {C}.","The Association does not keep that stat. It is starting to."]],
  walks:[["Another walk. That is {C}.","{P} has thrown more balls than Louie fetches."]],
  first:[["First run of the game.","Write it down. Somebody write it down. Edric is writing it down."]]},
 /* the break between halves: notices that are not places (ours). HOMES and the podcast sheets are read too (canon). */
 notice:[["THE H.O.A. TRIBUNAL","BUNTING ON THE LAWN NOW NEEDS A PERMIT. THE PERMIT HEARING IS POSTPONED."],["CITY HALL, UNDER THE DOME","THE DOME WILL COME DOWN AT THE END OF THIS SEASON. WHICH SEASON IS NOT SAID."],["THE DATA CENTER","IT IS FINE. IT HUMS. NOBODY PRESS THE BUTTON. SOMEBODY PRESSED THE BUTTON."],["GAS-N-GO","AIR IS FREE. THE SUSHI IS NOT. THE SUSHI SHOULD BE."],["THE LANTERN BUNTING ASSOCIATION","NOBODY SWINGS. NOBODY HAS EVER SWUNG. THIS IS NOT UP FOR DISCUSSION."],["THE SCREWDRIVER PODCAST","HOW SCREWED ARE YOU? THREE HOURS. NO EDITS. CALL IN."],["STALE & UNFIT","THREE HOURS. NO EDITS. NO BATHROOM. NO GUESTS WHO STAYED."],["THE MAYOR'S OFFICE","AN ELECTION WAS HELD DURING THE LAST HALF. THE MAYOR WON IT."],["DEREK'S VAN","TOP SPEED: ELEVEN. ASK ABOUT THE DENT."],["THE DOG PARK","NO MAYORS. THIS MEANS YOU, GLENN. BEEF."],["THE HOUR GARDEN","EVERY FLOWER IS A MINUTE. THE HALF YOU JUST WATCHED WAS FOUR OF THEM."],["LIL BOTTIE","PLEASE RATE THIS HALF-INNING. ONE TO FIVE STARS. ONLY ONE IS AVAILABLE."],["DRAIN DADDIES","ALL GAS, BRO. FREE ESTIMATE. THE ESTIMATE IS NOT FREE."],["ERIN'S GARDEN","A SLOW HALF IS STILL A GOOD HALF."]],
 /* the booth's fixed lines from elsewhere in ui.js (the corner, the pop up, the squeeze, the plunk...) get these as well the second time they come up in a game,
    so a seven-inning game does not hear the same aside five times. Keyed by the line they stand in for; ours. */
 alt:{
  "That caught the corner.":["On the black.","Right on the edge.","Got the corner."],
  "You could not have drawn it finer.":["Painted. Somebody frame it.","Right on the edge. Like my fence. Contested.","That is a strike in any room. Even this one.","Len, I agree with you. Write that down."],
  "Somebody call it.":["Nobody calls it. Nobody ever calls it.","It is up there thinking about its life.","Under the ceiling. For now."],
  "It is still up there.":["Still bouncing. More energy than the bench.","That comes down next inning."],
  "Nobody is out there. Nobody is ever out there.":["Five a side. Somebody has to be nowhere.","Into the gap. The gap is the whole field."],
  "Take your base. Take an ice pack.":["That goes on the Tribunal docket. Postponed.","Nobody apologizes. Nobody ever apologizes."],
  "In a room this size, that takes talent.":["The ball lives under the couch now.","Everybody moves up. Like the queue at the Gas-N-Go."],
  "Three in a row.":["Three straight.","Three on the bounce."],
  "Somebody move the lamp.":["Len, your lamp.","The lamp has seen enough."],
  "The squeeze is on, and it works.":["Squeeze, and the run comes home.","The squeeze. Again. It works. Again."],
  "That is the whole league in one play.":["Bunt, run, home. Poetry. Bad poetry.","The only play this league has. It is enough."],
  "Somebody might want to try something else.":["Pitch around them. Pitch around the room.","Somebody check that bat for sprouts."],
  "The green is getting smaller. Somebody warm up.":["That arm is on unpaid overtime. Like Todd.","Get the heating pad. Merv has the heating pad."],
  "Two for the price of one.":["Two outs on one bunt.","A double play. In a bunting league."],
  "The house is in play. It says so on the house.":["The house has been hit more than the pitcher.","Somebody tell the H.O.A. No. Do not tell the H.O.A."],
  "Somebody is at the window. Nobody look.":["The neighbour has a petition. It is Hank's petition."]},
 /* the title bulletins that are ours (the canon facts are BUL in ui.js) */
 bul:["NOBODY SWINGS IN THE LANTERN BUNTING ASSOCIATION. NOBODY HAS EVER SWUNG.","THE OFFICIAL RULEBOOK IS FOUR PAGES. THREE OF THEM ARE ABOUT A LAMP.","THE BOOTH IS LEN AND BEV. LEN HAS READ THE RULES. BEV HAS A GUY.","THE MAYOR HAS CALLED AN ELECTION SINCE YOU OPENED THIS. HE WON IT.","ZEKE HAS PUSHED AN UPDATE TO THIS SCREEN. NOTHING CHANGED. IT IS BROKEN NOW.","LOUIE HAS BEEN TOLD HE IS A GOOD BOY NINE TIMES TODAY. HE AGREES.","CORBIN HAS A QUESTION. YOU KNOW THE QUESTION.","GAS-N-GO REVIEWS THIS GAME: TWO STARS.","THE ORACLE CHARGES SIXTY-SEVEN PERCENT A MINUTE. YOU HAVE BEEN HERE FOR TWO."]};

/* a line from pool that this voice has not said lately (the last five), so nothing comes round again too soon. mem is a plain object kept by the caller. */
function loreFresh(mem,key,pool){if(!pool||!pool.length)return null;const r=mem[key]||(mem[key]=[]);let c=pool.filter(x=>r.indexOf(x)<0);if(!c.length){r.length=0;c=pool}const s=c[Math.floor(Math.random()*c.length)];r.push(s);if(r.length>Math.min(5,pool.length-1))r.shift();return s}
/* what two opposites say to each other: the canon VS pair (MIRROR) the first time in a game, then mostly ours (LORE_VSX), now and then the canon pair again. plId is the valley one. */
function loreVsPair(mem,plId){const m=typeof MIRROR!=='undefined'&&MIRROR[plId],X=LORE_VSX[plId]||[],k='x'+plId;if(!m)return X.length?loreFresh(mem,k+'l',X):null;if(!mem[k]||!X.length||Math.random()<.25){mem[k]=1;return m}return loreFresh(mem,k+'l',X)}
