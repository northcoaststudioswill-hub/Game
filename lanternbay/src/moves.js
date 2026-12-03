/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — move sets
   Every fighter has their own twenty moves and a taunt. A move is one of the
   techniques below (how it swings, how fast, what it does), given that
   fighter's own name for it. No two fighters share a list.

   Slots, in order:  X  XX  XXX  >X  vX  <X  |  Y  YY  >Y  vY  <Y  |  B  BB  >B  vB  <B
   Then four more:  run + any button | X+Y | Y+B | X+B   (MX below)
   body:1 = done with the body, not the weapon (no weapon reach or speed).
   ===================================================================== */
'use strict';
const T=(t,lv,su,ac,rc,d,rch,arc,push,an,x)=>Object.assign({t,lv,su,ac,rc,d,rch,arc,push,an,lg:6},x);
const AR={
 /* horizontals: wide, they catch a sidestep */
 sl:T('h','H',.2,.07,.27,9,21,2.6,55,'cutR',{ah:.12,ab:-.08}),
 bc:T('h','H',.17,.07,.3,9,21,2.6,60,'cutL',{ah:.1,ab:-.12,lg:7}),
 jb:T('h','H',.13,.06,.2,6,14.5,1.6,35,'jab',{ah:.13,ab:-.02,lg:3,body:1}),
 bh:T('h','H',.17,.07,.26,8,15.5,2.8,60,'backhand',{ah:.11,ab:-.1,lg:5,body:1}),
 sc:T('h','M',.26,.08,.42,15,22,3.2,150,'spin',{ah:.2,ab:-.25,lg:9,eff:'push',spin:1}),
 ds:T('h','M',.36,.14,.5,21,22,6.3,190,'spin',{ab:-.3,lg:11,eff:'push',spin:2,gd:28}),
 wd:T('h','M',.31,.09,.44,18,23,3.5,125,'wide',{ah:.12,ab:-.2,lg:9}),
 lc:T('h','M',.27,.08,.36,15,25,2.4,90,'lungeH',{ah:.14,ab:-.14,lg:16}),
 sh:T('h','M',.24,.12,.4,14,13.5,2.2,205,'shoulder',{ab:-.22,lg:22,eff:'push',body:1}),
 sv:T('h','M',.18,.07,.34,6,14,2,240,'shove',{ab:-.1,lg:8,eff:'push',body:1}),
 tw:T('h','M',.3,.1,.46,17,25,4.4,170,'tail',{ab:-.28,lg:4,eff:'push',spin:-1,body:1}),
 rh:T('h','H',.44,.1,.5,24,23,3.6,235,'spin',{ab:-.2,lg:8,eff:'push',gd:30,spin:1}),
 sw:T('h','L',.33,.08,.44,12,22,2.8,30,'sweep',{ab:-.3,eff:'kd',tc:1}),
 ls:T('h','L',.3,.1,.46,11,21,5,30,'sweep',{ab:-.32,eff:'kd',tc:1,spin:1}),
 sd:T('h','L',.24,.16,.42,10,13,1.8,40,'slide',{ab:-.34,lg:30,eff:'kd',tc:1,body:1}),
 /* verticals: heavier, and a sidestep makes them miss */
 ch:T('v','M',.25,.07,.33,13,22,.85,50,'chop',{ah:.1,ab:-.14}),
 hm:T('v','M',.28,.08,.36,15,14.5,1,45,'hammer',{ah:.1,ab:-.16,body:1}),
 hb:T('v','M',.2,.07,.34,12,13,.9,60,'headbutt',{ab:-.14,lg:9,eff:'stag',stun:.5,body:1}),
 pk:T('v','H',.15,.06,.25,7,27,.55,40,'stab',{ah:.1,ab:-.06,lg:8}),
 uc:T('v','M',.24,.08,.4,16,22,.85,40,'upcut',{ab:-.25,lg:8,eff:'kd'}),
 st:T('v','M',.22,.07,.4,14,28,.6,115,'stab',{ah:.1,ab:-.2,lg:14}),
 pn:T('v','M',.28,.16,.42,15,13.5,1,70,'pounce',{ab:-.3,lg:34,eff:'kd',body:1}),
 la:T('v','M',.3,.08,.52,14,20,.85,20,'rise',{ab:-.4,lg:5,eff:'launch'}),
 lu:T('v','M',.26,.08,.5,15,14,.9,20,'uppercutL',{ab:-.38,lg:8,eff:'launch',body:1}),
 oh:T('v','M',.52,.09,.56,30,23,.85,70,'heavy',{ab:-.1,lg:8,eff:'kd',gd:45}),
 gp:T('v','M',.46,.1,.56,24,21,6.3,60,'slam',{ab:-.14,lg:3,eff:'kd',gd:40,quake:1}),
 bf:T('v','M',.5,.12,.62,28,15,1.5,60,'belly',{ab:-.2,lg:26,eff:'kd',gd:45,body:1,quake:1}),
 /* kicks and other quick things */
 hk:T('k','H',.14,.06,.24,7,15.5,1.5,45,'kickH',{ah:.14,ab:-.04,lg:3,body:1}),
 kn:T('k','M',.13,.06,.25,8,12,1.3,40,'knee',{ah:.12,ab:-.06,lg:5,body:1}),
 bi:T('k','M',.15,.07,.27,9,12.5,1.3,35,'bite',{ah:.12,ab:-.1,lg:6,body:1}),
 sk:T('k','M',.2,.07,.32,10,16.5,1.4,90,'kickM',{ah:.1,ab:-.14,body:1}),
 hi:T('k','M',.2,.08,.32,11,12.5,2.4,150,'hip',{ab:-.16,lg:7,eff:'push',body:1}),
 bt:T('k','M',.25,.08,.36,12,18,1.3,210,'kickM',{ab:-.18,lg:10,eff:'push',body:1}),
 dk:T('k','M',.3,.12,.5,17,15,1.3,240,'dropkick',{ab:-.3,lg:26,eff:'push',body:1}),
 sn:T('k','L',.2,.07,.3,7,16,1.5,25,'kickL',{ah:.06,ab:-.22,lg:2,tc:1,body:1}),
 sm:T('k','L',.22,.07,.32,9,13,1.6,20,'stomp',{ah:.08,ab:-.24,lg:5,body:1}),
 fk:T('k','M',.27,.09,.5,16,15.5,1.4,30,'flip',{ab:-.35,lg:-13,eff:'launch',flip:1,body:1}),
 hp:T('k','H',.21,.09,.44,13,15,1.4,60,'hop',{ab:-.3,lg:14,eff:'kd',body:1}),
 /* run attacks and two-button moves */
 rk:T('k','H',.24,.08,.38,15,17,3.2,130,'roundK',{ab:-.2,lg:8,eff:'push',spin:1,body:1}),
 ax:T('v','M',.34,.08,.44,20,16,1,40,'axeK',{ab:-.16,lg:8,eff:'kd',gd:30,body:1}),
 cw:T('k','M',.3,.14,.44,15,15,1.6,60,'cart',{ab:-.3,lg:28,eff:'kd',flip:1,body:1}),
 dp:T('h','M',.3,.08,.42,16,15,2,280,'palms',{ab:-.2,lg:14,eff:'push',gd:26,body:1}),
 el:T('k','M',.12,.06,.3,9,11.5,1.5,30,'elbow',{ah:.1,ab:-.08,lg:9,eff:'stag',stun:.55,body:1}),
 sj:T('v','H',.3,.14,.44,17,15,1.2,90,'superman',{ab:-.3,lg:40,eff:'kd',body:1}),
 tn:T('h','M',.3,.2,.52,20,16,6.3,170,'tornado',{ab:-.34,lg:16,eff:'push',spin:2,gd:28,body:1}),
 gs:T('v','M',.5,.1,.6,27,24,6.3,50,'groundpound',{ab:-.12,lg:12,eff:'kd',gd:50,quake:1,body:1}),
 dv:T('v','L',.26,.18,.5,15,13,1.4,40,'dive',{ab:-.4,lg:44,eff:'kd',tc:1,body:1}),
 sy:T('v','M',.32,.09,.56,17,22,1,20,'skyward',{ab:-.4,lg:10,eff:'launch'}),
 tr:T('h','H',.36,.16,.5,22,23,6.3,210,'twirl',{ab:-.26,lg:10,eff:'push',spin:3,gd:32}),
 cg:T('h','M',.22,.18,.46,18,13.5,2.2,250,'charge',{ab:-.3,lg:46,eff:'push',body:1}),
 dz:T('v','M',.26,.14,.44,19,27,.7,150,'drill',{ab:-.24,lg:30,spin:2,eff:'push'})};
/* Bobby Screwdriver's own swings: the same timing, reach and damage as the moves they replace (so his trials and his
   balance do not move), with animations of their own. */
{const B=(c,an,x)=>Object.assign({},AR[c],{an},x||{});Object.assign(AR,{zpk:B('pk','poke'),zbc:B('bc','flick'),zsc:B('sc','ledger',{spin:0}),zst:B('st','readout'),zsw:B('sw','rake'),
 zwd:B('wd','hookS'),zch:B('ch','pick'),zuc:B('uc','jerk'),ztw:B('pk','twist'),zla:B('la','pry'),zoh:B('oh','gavel'),zhk:B('hk','slapL'),zsk:B('sk','teep'),zsv:B('sv','dismiss'),
 zdz:B('dz','corks'),ztr:B('tr','spread',{spin:1})})}
const SLOTS=['x1','x2','x3','fx','dx','bx','y1','y2','fy','dy','by','b1','b2','fb','db','bb'],NXT={x1:'x2',x2:'x3',y1:'y2',b1:'b2'};
/* id: [techniques, names]. Names are theirs: from their own lines where they have them. */
const MSET={
 will:['jb bc ds lc sd rh pk uc st la oh kn sk bt sn hp','SWIPE LEFT|SWIPE RIGHT|PANORAMA|PUSH TO MAIN|SCROLL DOWN|FORCE PUSH|TAP|DOUBLE TAP|EXTEND|HOTFIX|MERGE CONFLICT|CTRL C|CTRL V|DEPLOY|ONE PERCENT|ROLLBACK'],
 zeke:['sl bh sc sh ls wd hm hm st lu oh hk hi dk sm fk',"SPACE BAR|BACKSPACE|TAB TAB TAB|PUSH TO PROD|CTRL Z|ALT F4|CAPS LOCK|ALL CAPS|ENTER|ESCAPE KEY|BLUE SCREEN|BETA|OUT OF BETA|IT'S A FEATURE|KNOWN ISSUE|REBOOT"],
 erin:['sl bc wd lc sw ds ch uc pk la gp hk sk bt sn hp','RAKE|RAKE BACK|TIDY UP|WEEDING|LEAF PILE|SPRING CLEAN|HOE DOWN|TURN THE SOIL|DIBBER|TRANSPLANT|COMPOST|NICE|AND STEADY|OFF MY BEDS|MULCH|NOT HAVING IT'],
 june:['bh sl sc sh sw rh hm uc hb la oh kn sk bt sm dk','SEAR|FLIP IT|STIR FRY|SERVICE!|SCRAPE THE PAN|CAST IRON|TENDERIZE|SUNNY SIDE UP|TASTE THIS|HOT OFF THE PAN|DINNER IS SERVED|PINCH OF SALT|DASH|OUT OF MY KITCHEN|CRUSHED GARLIC|ENDS IT'],
 marcus:['sl bc sh lc ls rh hm lu st la gp kn hi dk sn fk','TIGHTEN|LOOSEN|ALL GAS|NO BRAKES, BRO|P-TRAP|BUILT DIFFERENT|LEFTY LOOSEY|RIGHTY TIGHTY|SNAKE THE LINE|BLOWN GASKET|MAIN SHUTOFF|BRO|BRO!|FIVE STARS|TOE STUB|PARLAY'],
 brick:['pk bc sc lc sd wd ch uc pk lu bf hk sk sv sm hp',"PLUNGE|UNPLUNGE|FULL FLUSH|DRAIN DADDY|SLIP N SLIDE|ALL GAS, BRO|CLOG|UNCLOG|SUCTION|BACKFLOW|BELLY FLOP|BRO|BRO?|FREE ESTIMATE|MIND THE PUDDLE|TUBIN'"],
 louie:['bi jb ds pn sd tw hb lu pn la bf bi hi dk sn fk','NIP|BOOP|TAIL CHASE|FETCH|SCOOT|HELICOPTER TAIL|BORK|AROO|POUNCE|MUCH UP|VERY FLOP|PAW|SHAKE|GOOD BOY KICK|ANKLE NIP|PLAY BOW'],
 beef:['hb bi sh sh sd tw hb hm pn lu bf bi kn sv sm hp','CHOMP|CHEW|BODY CHECK|BAD NEWS|DRAG BUTT|THE LONG WAY ROUND|DROOL|SIT|LAP DOG|UP UP|GOOD BOY|NOM|NOM NOM|MOVE|TOE BITE|TREAT?'],
 bottie:['jb jb ds sh ls rh hm uc pk lu gp kn sk sv sm dk','CLANK|CLANK CLANK|SPIN CYCLE|HELPFUL SHOVE|FLOOR SCAN|RATE LIMIT|MIC CHECK|ONE TWO|PING|UPGRADE|HARD RESET|BEEP|BOOP.EXE|PUNCHING.EXE|TRIP HAZARD|404'],
 cache:['sl bc ds lc sw wd ch hm st la oh hk hi bt sn fk','BAR ONE|BAR TWO|SIXTEEN BARS|NUMBA ONE|LOW END|CLANKA|DROP THE BEAT|BASS DROP|FEATURE VERSE|HYPE|DISS TRACK|AD LIB|SKRRT|TRAINING DATA|SCRAPE|REMIX'],
 bibi:['sl bc sc sv sw rh ch uc pk la oh kn sk bt sm fk','MOTION|VETO|SNAP ELECTION|NO COMMENT|FACT CHECK|THE COALITION HOLDS|DECREE|REDECREE|EXECUTIVE ORDER|I ALWAYS COME BACK|PRESS CONFERENCE|AGAIN|AND AGAIN|MY OWN GUY|FINE PRINT|FILIBUSTER'],
 glenn:['sl bc wd lc ls rh ch uc st la oh hk sk sv sn hp','SNIP|SNIP SNIP|RIBBON CUTTING|GRAND OPENING|RED TAPE|LANDSLIDE|GAVEL|MOTION CARRIES|POINT OF ORDER|RE-ELECTED|FOURTH TERM|HANDSHAKE|KISS THE BABY|PHOTO OP|BUDGET CUT|RECOUNT'],
 mama:['sl bc sc sh sw wd hm uc hb la gp kn sk bt sm hp','WIPES|BURP CLOTH|SWADDLE|STROLLER|PICK THAT UP|UP SINCE 4|BECAUSE I SAID SO|COUNT TO THREE|LOOK AT ME|UPSY DAISY|NAP TIME|INSIDE FISTS|USE YOUR WORDS|TIME OUT|LEGO|NO SLEEP'],
 trish:['bh sl sh lc sd rh hm hm hb lu bf kn hi dk sn fk','BUCKLE UP|CLICK|FIVE POINT HARNESS|SCHOOL RUN|JUICE SPILL|FEAR HER|ONE|TWO. THREE.|EYES ON ME|UP WE GO|BEDTIME|SHIN|OTHER SHIN|CARPOOL|STEPPED ON A TOY|SINCE FOUR'],
 corbin:['jb bh sc lc sw ds pk uc pk la oh hk sk bt sn fk','SMOOCH|PECK|TWIRL|LEAN IN|SWEEP HER OFF|DIP|ROSE|PRICKLE|FOR YOU|SWOON|BOUQUET|WINK|FOOTSIE|TOO FORWARD|TOE TAP|HEAD OVER HEELS'],
 desmond:['jb jb ds sh ls wd pk hm st lu bf bi kn sv sm hp',"FORK|TINE|LAZY SUSAN|CUT THE LINE|UNDER THE TABLE|WHOLE PLATTER|FREE SAMPLE|HELPING|REACH ACROSS|LEFTOVERS|FOOD COMA|BITE|JUST A BITE|MOVE, I'M EATING|CRUMBS|DOGGY BAG"],
 derek:['sl bc sc sh sw rh ch uc st la gp kn sk dk sm fk','LUG NUT|OTHER LUG NUT|THREE POINT TURN|LOAD THE VAN|OIL CHANGE|YEP|JACK|JACK UP|DIPSTICK|HOOD POP|PARKED IT|TIRE KICK|OTHER TIRE|VAN.|CURB|REVERSE'],
 gary:['sl bh sh sv sd wd hm uc hb la bf hk hi bt sn dk','LID|ICE|SIX PACK|HOLD THIS|SPILL|YEP.|CRACK ONE|SHOTGUN|CHEERS|TOSS ME ONE|SIT ON THE COOLER|NAH|YEP|HIS WHOLE PART|STUBBY|TAILGATE'],
 gasguy:['pk bc wd lc sd rh ch lu st la gp kn sk sv sn hp','REGULAR|PREMIUM|FILL IT UP|PAY INSIDE|SPILL ON FOUR|STILL MAD|SQUEEZE|TOP OFF|PRE-PAY|PRICE HIKE|OUT OF ORDER|ONE STAR|NO STARS|NO RESTROOM|CURB STOP|CUT FROM KNOCKOUT'],
 vern:['sl bc ds lc ls wd ch hm pk la oh hk hi bt sm fk','WIPE|STREAK|WHOLE WINDSHIELD|PUMP SEVEN|MOP|UNIMPRESSED|RECEIPT?|NO RECEIPT|KEY IS ON THE BRICK|SLUSHIE|NIGHT SHIFT|MEH|EH|EXACT CHANGE ONLY|WET FLOOR|SINCE FOREVER'],
 nexx:['sl bh sc lc sw ds pk uc st lu oh hk sk dk sn hp','PAN LEFT|PAN RIGHT|B-ROLL|LINK IN BIO|LOW ANGLE|GOING VIRAL|THUMBNAIL|JUMP CUT|ZOOM IN|RATIO|COLLAB|LIKE|SUBSCRIBE|SPONSORED|UNFOLLOW|DROP'],
 volt:['bh sl ds sh ls rh hm uc hb la gp kn sk bt sm fk','GLOW|GLOW UP|RING LIGHT|MERCH TABLE|LOW BATTERY|VIRAL|SELFIE|GOLDEN HOUR|CLOSE UP|TRENDING|CANCELLED|TAG|TAG ME|HOODIE SEASON|CROPPED OUT|REUPLOAD'],
 ranger:['sl bc sc lc sw rh ch uc hb la oh kn sk bt sm dk','BLAZE|BACK BLAZE|CLEAR THE TRAIL|STAY ON THE PATH|ROOT|TIMBER|SPLIT|KINDLING|TRAILHEAD|SWITCHBACK|FELL|TRAIL BOOT|OTHER BOOT|MOVE ALONG|LOOSE STONE|ROADS ARE QUIET'],
 hank:['sl bh wd sh sd rh hm hm st lu gp hk hi sv sn hp','STOP|SLOW|DETOUR|YIELD|LOOSE GRAVEL|ROAD WORK AHEAD|SPEED BUMP|POTHOLE|ONE LANE|BRIDGE OUT|DEAD END|FLAG|FLAGGER|MERGE|SHOULDER|OPINIONS'],
 thorn:['bh jb tw sh ls ds hm hb pn lu bf bi kn sv sm hp','CLAW|OTHER CLAW|SHELL SPIN|SLOW CHARGE|ROOT TRIP|THE ROOTS REMEMBER|THORN|BEAK|LUMBER|UPROOT|GO HOME, SMALL ONE|SNAP|NUDGE|MOVE, SMALL ONE|HEAVY FOOT|TUMBLE'],
 merv:['jb bh sh tw sd wd hb hm bf lu gp bi hi sv sm dk','PAT|PAT PAT|HUG|BIG TURN|SCOOT OVER|ENORMOUS|BONK|SORRY|WARM SPOT|HELLO UP THERE|SITS DOWN|NIBBLE|SCRATCH|EXCUSE ME|STUBBED|ANCIENT ROLL'],
 kael:['sl bc sc lc sw wd hm hb st la oh hk kn bt sn dk','CUT|REVERSE CUT|WIDE CUT|BREACH|BOOT|TURN IT|VALVE HANDS|HEADBUTT|RAM|RISE|LEAPING OVERHEAD|KICK|KNEE|GUARD BREAK|LOW BOOT|DIVE KICK'],
 edric:['sl bc sc sh sw wd ch hm st la oh hk kn sv sn hp','STAMP|RESTAMP|FORTY FORMS A MINUTE|NEXT.|THE FORM|NINE PERMITS|APPROVED|DENIED|THE STAPLER|ONE WILL HAVE TO BE ADDED|THE STAMP COMES DOWN|NINE|TEN|ELEVEN|THIRTEEN BAGS|AYE. AND AYE.'],
 bobbys:['zpk zbc zsc zst zsw zwd zch zuc ztw zla zoh zhk zsk zsv sn hp','LINE ITEM|NEXT LINE|FULL STATEMENT|READ IT OUT|OVERDRAFT|TWENTY-NINE PERCENT|A WANT|NOT A NEED|TIGHTEN UP|INTEREST|YOU ARE SCREWED|RULE ONE|RULE TWO|NEXT.|LATE FEE|BROTHER'],
 ratchet:['sl bh sc lc sd rh hm uc pk lu oh kn sk bt sm dk','CLICK|CLICK CLICK|TORQUE|OTHER CHAIR|BOUNCED|COMPLETELY SCREWED|STATEMENT|BALANCE|ON THE SCREEN|BILLABLE|NEXT CALLER|WRITE THAT DOWN|CHAT|FIRST FREE THING|FEES|I HAD TO LIE DOWN'],
 byron:['bh jb ds sh sw rh hm hb st lu bf kn sk dk sm hp',"IDIOT|IDIOTS|ALL OF YOU|BUILT DIFFERENT|ANTS|HUGE IDIOT|SIT DOWN|I CAN'T|THE MICROPHONE|GROWING BACK|ALL OF THE GRASS|SIZE 338|SIZE 340|THE VAN STEPPED UNDER ME|IDIOT ANTS|RATIO"],
 kyron:['bh sl ds sh ls wd hm hb st lu bf kn hi sv sm dk','IDIOT|HUGE IDIOT|THE TABLE OF LIFE|HIGH VALUE|LOW VALUE|WHAT DO YOU BRING|QUESTION|NEXT|WHICH NUMBER?|WHO COUNTED IT?|NO BATHROOM|HOUR ONE|HOUR TWO|HOUR THREE|BACKGROUND CHARACTER|NO EDITS'],
 ruby:['jb bh tw pn sd ds hm hb pn lu bf bi kn sv sm fk','MINE|ALSO MINE|SPIN|ZOOM|SCOOT|DIZZY|NO|NO!|GIMME|UP|FLOP|BITE|KICK|GO AWAY|STOMP|TUMBLE'],
 saphhy:['bh jb tw pn sd wd hb hm pn lu bf bi kn sv sm fk','HI|HI.|VISOR|CRAWL|SLUSHIE ON THE FLOOR|EYE CONTACT|TOMATO|JUICE EVERYWHERE|REACH|UP|LIES ON BEEF|CHEW|CHEWING IT|TIME-OUT|POURS IT OUT|APPLAUDS'],
 algo:['sl bc ds lc sw rh ch hm st la gp hk hi sv sn fk','LIKE|COMMENT|SUBSCRIBE|FOR YOU|SCROLL|AUTOPLAY|HIT THE BELL|NOTIFICATION|RECOMMENDED|TRENDING UP|THE CLIFF|IMPRESSION|WATCH TIME|SHADOWBANNED|LEFT ON READ|ONE MORE VIDEO'],
 feed:['bc sl sc lc ls rh ch uc pk la gp hk sk bt sn hp','SWIPE|SWIPE UP|REFRESH|BASED ON YOUR HISTORY|DOOMSCROLL|TEST AUDIENCE|THUMBS DOWN|THUMBS UP|POKE|PUSH NOTIFICATION|THREE A.M.|AD|ANOTHER AD|SKIP IN FIVE|THE DRIVEWAY|A TWIST'],
 /* Ben Gvir: every name is made only of words from his two lines */
 gvir:['sl bc sc sh sw rh ch hm st la oh kn sk sv sm dk',"HERE|AND HERE|IN CHARGE|LANDLORD|REMEMBER|WE'RE THE LANDLORDS|WE ARE|WE'RE|CHARGE|THAT|THE LANDLORDS HERE|WE|THE|IN|CHARGE HERE|REMEMBER. THAT."],
 todd:['sl bh sc lc sw wd ch uc pk la oh hk sk bt sn hp',"HEY|PLEASE STOP|CROWD CONTROL|MOVE ALONG. PLEASE.|PAPERS|SNACKS. ALL OF IT.|FLASHLIGHT|HIGH BEAM|SIR|MA'AM|UNDER... SOMETHING|BADGE|WHISTLE|I'LL LOOK INTO IT|SHOELACE|NOT SURE"],
 elder:['sl bh sc pk sw rh ch hm pk lu oh kn sk sv sm hp','CANE TAP|TUT|WHEN I WAS YOUR SIZE|LISTEN|HOOK THE ANKLE|ALL DARK|RAP THE KNUCKLES|SIT DOWN|POINT|UP YOU GET|THE LIGHT REMEMBERS|BAD KNEE|GOOD KNEE|RESPECT|MIND YOUR FEET|STILL GOT IT'],
 pappy:['sl bc sh sv sd wd hm hm hb la bf kn hi bt sm dk','SHUFFLE|SCOOTCH|COMING THROUGH|OUT OF MY WAY|TENNIS BALLS|THREE TENTS|EH?|WHAT?|IN MY DAY|GET UP, SONNY|NAP|HIP|OTHER HIP|WHIPPERSNAPPER|BUNION|STILL KICKING'],
 oracle:['pk bc ds lc sw wd ch hm st la gp kn sk sv sn fk','TICK|TOCK|REVOLUTION|PREMATURE|SANDS|HOW TEDIOUS|SECOND HAND|MINUTE HAND|ON FILE|IN TRIPLICATE|YOUR SIGNATURE|A MOMENT|ANOTHER|TEDIOUS|USELESS STREAK|TURN THE GLASS'],
 vexa:['sl bc sc lc sw wd ch hm st la oh hk kn sv sn hp','A WAVE|ANOTHER|DISMISSED|NEXT|SWEEP THE SAND|TIDY|THE SCEPTER|AS I SAID|A POKE|RISE, THEN|KNEEL|NO|STILL NO|LEAVE|LOWER|OUT OF MY SIGHT'],
 mort:['bh sl wd sh ls rh hm uc hb lu oh hk hi dk sm hp',"EARLY|EARLIER|ALREADY HAPPENED|SAW THAT COMING|YESTERDAY|TOLD YOU|WIND UP|ALARM|NOT ONCE|AHEAD OF SCHEDULE|ON THE DOT|A SECOND|EIGHT SECONDS|YOU'LL DUCK|YOU WON'T|DEJA VU"]};

/* four more each: [run attack, X+Y, Y+B, X+B] */
const XSL=['rn','c1','c2','c3'];
const MX={
 will:['dz sy tr dp','SPEEDRUN|UPLOAD|SELFIE SPIN|SHIP IT'],zeke:['cg ax tn gs','CRUNCH TIME|PATCH TUESDAY|INFINITE LOOP|EARLY ACCESS'],
 erin:['cw sy tr gs','WHEELBARROW|BEANSTALK|WINDMILL|PLANT IT'],june:['cg el tr gs','ORDER UP|ELBOW GREASE|FLAMBE|SHUT THE HELL UP'],
 marcus:['cg dp tn gs','NO BRAKES|I GOT A GUY|COIN FLIP|WATER FEATURE'],brick:['dv dp tn ax',"SEE ONE, SEND ONE|YOU'RE A J, BRO|J ZOO|A WHOLE J"],
 louie:['sj rk cw gs','ZOOM|SIDE-EYE|ROLL OVER|MUCH VICTORY'],beef:['cg el tn gs',"SECOND FAVORITE SOCK|FEAR AND ARBY'S|BUTT SPIN|PATE?"],
 bottie:['cg dp tn gs','OOPS.EXE|SMILE.EXE|GPU SPIN|ONE-TIME PURCHASE'],cache:['sj rk tr gs','ENTERED THE CHAT|CONTEXT WINDOW|RATE LIMITED|DUMBASS DETECTED'],
 bibi:['cg dp tr ax','MORE PODIUM|RECOUNT|UNOPPOSED|THE PODIUM IS FAMILY'],glenn:['cg dp tr ax','NEXT QUESTION|MAJORITY OF ONE CHAIR|THIRTY-FIVE SECONDS|STAY CALM. I AM.'],
 mama:['cg el tn ax',"SCHOOL PICKUP|MOMMY'S BUSY|LAUNDRY DAY|BEDTIME. NOW."],trish:['cg el rk gs','PICKUP AT THREE|INSIDE FACE|HIP BABY|EAT SOMETHING'],
 corbin:['sj dp tr rk','RUNNING START|BLOW A KISS|SERENADE|SWEPT AWAY'],desmond:['dv el tn gs','BUFFET LINE|ELBOWS OFF THE TABLE|SECONDS|YOU GONNA FINISH THAT?'],
 derek:['cg dp tn gs','...GAS|...BRO|DONUTS|CUPHOLDER QUARTERS'],gary:['cg dp rk gs',"VAN'S OUTSIDE|HUH.|WELL.|GOT A COOLER"],
 gasguy:['dz sy tr gs','DRIVE OFF|GUSHER|FULL SERVICE|PUMP FOUR'],vern:['dz el tr ax',"CLEANUP ON FOUR|DON'T.|SECURITY TAPE|COMPLETELY SCREWED"],
 nexx:['sj rk tr sy','RUN IT BACK|HARD CUT|360|GOING UP'],volt:['sj rk tr gs','RUN UP|RATIOED|SPIN FOR THE GRAM|MIC DROP'],
 ranger:['cg sy tr ax','TRAIL RUN|TREE LINE|CLEAR CUT|WIDOWMAKER'],hank:['cg dp tr gs','RIGHT OF WAY|FLAG DOWN|ROUNDABOUT|STEAMROLLER'],
 thorn:['cg el tn gs','SLOW STAMPEDE|ELDER BARK|SPIN OF AGES|WHO ASKED ME'],merv:['dv dp tn gs','BELLY SLIDE|WARM HUG|SLOW SPIN|JUST WANTS TO BE WARM'],
 gvir:['cg dp tr ax','CHARGE. HERE.|WE ARE HERE|REMEMBER WE ARE|THAT. HERE.'],todd:['cg dp tr sy','FOOT PURSUIT|STAND BACK. PLEASE.|PERIMETER|I THINK'],
 elder:['dz el tr sy','BRISK WALK|ELBOW ROOM|ROUND AND ROUND|RESPECT YOUR ELDERS'],pappy:['cg el tn gs','DOWNHILL|SHARP ELBOWS|DIZZY SPELL|SAT DOWN HARD'],
 oracle:['dz sy tr ax','FAST FORWARD|TIME FLIES|FULL ROTATION|DEADLINE'],vexa:['cg sy tr ax','MAKE WAY|UP YOU GO|A TURN ABOUT THE PIT|GATE NINE'],mort:['sj dp tn ax','FORESAW IT|WENT ANYWAY|FOUR THOUSAND YEARS|THE THURSDAY'],
 /* Kael's four are his finishers from Sootborn, by name */
 kael:['cg sy tn gs','THE CROSSING|IRON SKY|THE RECKONING|BANKED'],edric:['cg el tr gs','THE EXITS. TWO.|LISTEN.|NARRATING|CLERICAL ERROR'],
 bobbys:['zdz el ztr gs','PHILLIPS HEAD|WHY. WHY.|SPREADSHEET|SCREWED LEVEL: TEN'],ratchet:['dz dp tr gs',"NINE MORE TODAY|DON'T TOUCH THE SCREEN|FULL AUDIT|THE DOME BILLED ME"],
 byron:['cg dp tn gs','FORTY FEET|NOBODY AGREES|ROUND 4,000|I STEP ON A LOT OF THINGS'],kyron:['cg dp tn gs','JUST ASKING QUESTIONS|SPLIT THE BILL|UNDEFEATED|DOCTORS'],
 ruby:['cg el tn gs','RUN RUN RUN|NO NAP|ROUND AND ROUND|TEMPER TANTRUM'],saphhy:['cg el tn gs','TOO QUIET|HATES YOUR FACE|THE DREIDEL|ELEVEN SECONDS'],
 algo:['dz dp tr ax','SKIP AD|THE FILTER|ENGAGEMENT|RETENTION'],feed:['dz dp tr ax','IN YOUR POCKET|LOOK AWAY|PRESSURE WASH|LOSING VIEWERS']};
/* GILDED KAEL. After the Gilding (his super) he fights with a new set for the rest of the match.
   Names are his from Sootborn where Sootborn has them (WIDE CUT and BREACH stay with the valve tech):
   the Accredited words (NOTED, GRANTED, MY TIME, ONE), PLUNGE, ROUNDHOUSE, UP HERE, STRUCK DOWN,
   THE PAIRING, RATION AIR, LITTLE EMBER, BANKED, NINE FLOORS. Each carries the line he narrates when
   it lands (nl). Lines marked * are new for this game; the rest are his, from Sootborn. Every one hits
   in gold. */
const GLD=(k,base,o)=>{AR[k]=Object.assign({},AR[base],{gild:1},o)};
GLD('g1','pk',{nl:'NOTED. THAT IS WHAT THEY SAY UP HERE INSTEAD OF THANKS.'});
GLD('g2','bc',{nl:'GRANTED. ANOTHER WORD THAT COSTS THEM NOTHING.'});
GLD('g3','tn',{nl:'MY TIME. BELOW, WE SAID MY BREATH.'});
GLD('g4','dz',{nl:'THE ASSAY. FOUR YEARS ON, AND I PASSED FOR ONE OF THEM.'});
GLD('g5','ls',{nl:'NINE FLOORS DOWN. I KNOW THE WAY.'});
GLD('g6','rh',{nl:'THEY TALK ABOUT THE WEATHER UP HERE. WE NEVER HAD ANY.'});
GLD('g7','ch',{nl:'ONE. THEY SAY ONE WHERE WE SAY I. ONE LEARNS.'});
GLD('g8','oh',{d:22,nl:'ONE MORE. THERE IS ALWAYS ONE MORE.'});
GLD('g9','sj',{nl:'THEY CAME DOWN IN LIGHT. I WENT UP IN IT.'});
GLD('ga','dv',{nl:'PLUNGE. THE LIFT SHAFT TAUGHT ME THAT ONE.'});
GLD('gb','ax',{d:22,nl:'STRUCK DOWN.'});
GLD('gc','hk',{nl:'GILT ON THE BOOT. SOOT IN THE TREAD.'});
GLD('gd','rk',{nl:'ROUNDHOUSE. MARA USED TO SAY: AIM IT UP, NOT SIDEWAYS.'});
GLD('ge','fk',{nl:'UP HERE.'});
GLD('gf','sn',{nl:'EVERY NIGHT I WASH THE ACCREDITED OFF MY HANDS AND CHECK THAT THE SOOT IS STILL THERE.'});
GLD('gg','bt',{nl:'A BRASS WASHER FROM BANK SEVEN. THREE WEEKS OF LUNCH BREAKS.'});
GLD('gh','cg',{nl:'THE PAIRING. TWO GO IN. ONE COMES OUT A CADET.'});
GLD('gi','sy',{nl:'WE BLED THEIR AIR INTO A FEVER WARD. THAT WAS THE WHOLE CRIME.'});
GLD('gj','tr',{nl:'THEY CALLED HER LITTLE EMBER. THEN THEY LIT THE FURNACE.'});
GLD('gk','gs',{nl:'I DO NOT SPEND IT UP HERE. I BROUGHT IT UP THE LIFT WITH ME, AND I BANK IT.'});
MSET.kaelg=['g1 g2 g3 g4 g5 g6 g7 g8 g9 ga gb gc gd ge gf gg','NOTED|GRANTED|MY TIME|THE ASSAY|NINE FLOORS DOWN|THE WEATHER|ONE|ONE MORE|WENT UP IN IT|PLUNGE|STRUCK DOWN|GILT BOOT|ROUNDHOUSE|HAULED UP|SOOT UNDERNEATH|THE WASHER'];
MX.kaelg=['gh gi gj gk','THE PAIRING|RATION AIR|LITTLE EMBER|BANKED'];
for(const c of CH.concat(BOSS)){const S=MSET[c.id],codes=S[0].split(' '),names=S[1].split('|');c.MV={};c.msig=S[0];
 SLOTS.forEach((sl,i)=>{const a=AR[codes[i]];if(!a||!names[i])throw new Error('bad move set: '+c.id+' '+sl);c.MV[sl]=Object.assign({},a,{nm:names[i],btn:sl[sl.length-1]==='1'||sl[1]>='1'&&sl[1]<='3'?sl[0]:sl[1],nx:NXT[sl],kick:a.body})});
 const X=MX[c.id],xc=X[0].split(' '),xn=X[1].split('|');c.msig+=' '+X[0];
 XSL.forEach((sl,i)=>{const a=AR[xc[i]];if(!a||!xn[i])throw new Error('bad extra move: '+c.id+' '+sl);c.MV[sl]=Object.assign({},a,{nm:xn[i],btn:null,kick:a.body})})}
