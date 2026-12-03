/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — move sets
   Every fighter has their own sixteen moves. A move is one of the
   techniques below (how it swings, how fast, what it does), given that
   fighter's own name for it. No two fighters share a list.

   Slots, in order:  X  XX  XXX  >X  vX  <X  |  Y  YY  >Y  vY  <Y  |  B  BB  >B  vB  <B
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
 hp:T('k','H',.21,.09,.44,13,15,1.4,60,'hop',{ab:-.3,lg:14,eff:'kd',body:1})};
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
 scout:['jb bh sc pk ls ds pk uc pn la oh hk sk bt sn fk','JOT|UNDERLINE|FOOTNOTE|OBSERVE|TRACKS|CROSS REFERENCE|SPECIMEN|SAMPLE|CLOSER LOOK|UPDRAFT|CATALOGUED|NOTED|ALSO NOTED|FIELD TEST|UNDERBRUSH|SOMERSAULT'],
 piper:['sl bc wd lc sw ds ch uc pn la oh hk hi dk sm hp','SWISH|SWOOSH|BIG SWING|ALMOST|LOW SWIPE|BUTTERFLY|SCOOP|MISSED|SO CLOSE|UP IT GOES|GOT IT (NO)|HOP|SKIP|JUMP|PUDDLE|CAUGHT NOTHING'],
 thorn:['bh jb tw sh ls ds hm hb pn lu bf bi kn sv sm hp','CLAW|OTHER CLAW|SHELL SPIN|SLOW CHARGE|ROOT TRIP|THE ROOTS REMEMBER|THORN|BEAK|LUMBER|UPROOT|GO HOME, SMALL ONE|SNAP|NUDGE|MOVE, SMALL ONE|HEAVY FOOT|TUMBLE'],
 merv:['jb bh sh tw sd wd hb hm bf lu gp bi hi sv sm dk','PAT|PAT PAT|HUG|BIG TURN|SCOOT OVER|ENORMOUS|BONK|SORRY|WARM SPOT|HELLO UP THERE|SITS DOWN|NIBBLE|SCRATCH|EXCUSE ME|STUBBED|ANCIENT ROLL'],
 dking:['pk bc wd lc sw ds ch uc st la gp hk sk bt sm fk','PRONG|RIPTIDE|WHIRLPOOL|HIGH TIDE|LOW TIDE|MAELSTROM|KNEEL|RISE|TRIDENT|SPOUT|DOWN YOU GO|ROYAL BOOT|ROYAL SHIN|BANISHED|UNDERTOE|THE CROWN STAYS ON'],
 soggy:['sl bc ds sv sd wd ch hb pk lu bf hk hi dk sn hp','BOP|BOP BACK|NOODLE ARMS|DOGGY PADDLE|WADE|LAZY LAP|FLOAT|SINK|POKE|CANNONBALL|REMEMBERED HIS LEGS|SPLISH|SPLOSH|KICKBOARD|PRUNEY TOES|ADULT SWIM'],
 /* Ben Gvir: every name is made only of words from his two lines */
 gvir:['sl bc sc sh sw rh ch hm st la oh kn sk sv sm dk',"HERE|AND HERE|IN CHARGE|LANDLORD|REMEMBER|WE'RE THE LANDLORDS|WE ARE|WE'RE|CHARGE|THAT|THE LANDLORDS HERE|WE|THE|IN|CHARGE HERE|REMEMBER. THAT."],
 todd:['sl bh sc lc sw wd ch uc pk la oh hk sk bt sn hp',"HEY|PLEASE STOP|CROWD CONTROL|MOVE ALONG. PLEASE.|PAPERS|SNACKS. ALL OF IT.|FLASHLIGHT|HIGH BEAM|SIR|MA'AM|UNDER... SOMETHING|BADGE|WHISTLE|I'LL LOOK INTO IT|SHOELACE|NOT SURE"],
 elder:['sl bh sc pk sw rh ch hm pk lu oh kn sk sv sm hp','CANE TAP|TUT|WHEN I WAS YOUR SIZE|LISTEN|HOOK THE ANKLE|ALL DARK|RAP THE KNUCKLES|SIT DOWN|POINT|UP YOU GET|THE LIGHT REMEMBERS|BAD KNEE|GOOD KNEE|RESPECT|MIND YOUR FEET|STILL GOT IT'],
 pappy:['sl bc sh sv sd wd hm hm hb la bf kn hi bt sm dk','SHUFFLE|SCOOTCH|COMING THROUGH|OUT OF MY WAY|TENNIS BALLS|THREE TENTS|EH?|WHAT?|IN MY DAY|GET UP, SONNY|NAP|HIP|OTHER HIP|WHIPPERSNAPPER|BUNION|STILL KICKING'],
 bessie:['bh jb tw sh ls ds hb hm pn lu bf bi hi sv sm dk','FLIPPER|OTHER FLIPPER|TAIL|SURFACES|RIPPLE|A LONG LOOK|NECK|PERISCOPE|LUNGE|BREACH|GOES BACK UNDER|LAKE NIP|BUMP|WAKE|SILT|BARREL ROLL'],
 linda:['sl bc ds sh sw rh hm uc hb la gp hk sk dk sn fk','CLUTCH|TOTE|HANDBAG|GIRLS TRIP|ALIMONY|THRIVING|RECEIPTS|THE HOUSE|READ AT 9:42|NEW ME|KEPT THE BOAT|HEEL|OTHER HEEL|BLOCKED|UNMATCHED|DIVORCED'],
 oracle:['pk bc ds lc sw wd ch hm st la gp kn sk sv sn fk','TICK|TOCK|REVOLUTION|PREMATURE|SANDS|HOW TEDIOUS|SECOND HAND|MINUTE HAND|ON FILE|IN TRIPLICATE|YOUR SIGNATURE|A MOMENT|ANOTHER|TEDIOUS|USELESS STREAK|TURN THE GLASS'],
 mort:['bh sl wd sh ls rh hm uc hb lu oh hk hi dk sm hp',"EARLY|EARLIER|ALREADY HAPPENED|SAW THAT COMING|YESTERDAY|TOLD YOU|WIND UP|ALARM|NOT ONCE|AHEAD OF SCHEDULE|ON THE DOT|A SECOND|EIGHT SECONDS|YOU'LL DUCK|YOU WON'T|DEJA VU"]};
for(const c of CH){const S=MSET[c.id],codes=S[0].split(' '),names=S[1].split('|');c.MV={};c.msig=S[0];
 SLOTS.forEach((sl,i)=>{const a=AR[codes[i]];if(!a||!names[i])throw new Error('bad move set: '+c.id+' '+sl);c.MV[sl]=Object.assign({},a,{nm:names[i],btn:sl[sl.length-1]==='1'||sl[1]>='1'&&sl[1]<='3'?sl[0]:sl[1],nx:NXT[sl],kick:a.body})})}
