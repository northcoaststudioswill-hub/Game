/* The buddies who are not built like the others, at Sunkeep. A hole in the road cannot lie on its back in the sun, a statue does not run round the well, and three metres of torn asphalt
   need more room than its middle says. Everything home-crew.js, home-loafing.js and home-crew-ring.js want to know about a body is here, by species.
   room(sp,r) how much ground it takes · pace(sp) how fast it goes · runs(sp) does it chase others · leans(sp) may it lean on somebody in the ring · bask(sp) 'back' 'over' 'flat': how it lies in the sun
   mine(sp) -> {x,z,yaw,act:[clips]} its own place, where nobody else goes and nothing can be built. It is there a good part of the day, and it sleeps there */
const ROOM={TOADHOLE:.85,ABYSMAL:1.38,ZEPPELOAF:1.1,OHFER:.9,DUNKLUMP:1.05,HICCENTAUR:.85,DAMNIT:.9,LILYTIDE:1.2},
 PACE={TOADHOLE:.62,ABYSMAL:.55,HONKOLITH:.72,ZEPPELOAF:.8,DUNKLUMP:.8,MOSSCANO:.85},
 STILL=new Set(['TOADHOLE','ABYSMAL','HONKOLITH','ZEPPELOAF','DUNKLUMP','LILYTIDE']),STIFF=new Set(['TOADHOLE','ABYSMAL','HONKOLITH','ZEPPELOAF','OHFER','BLIMPLE','LILYTIDE','NEIGHSAYER']),
 /* four legs, or a shell: right over, feet on top. Those who would only look broken: as they lie at night */
 OVER=new Set(['BOULDERHOUND','FERNFANG','BLOOMBOAR','CUYAPUP','FERNHOWL','BESSLING','STORMHARE','STATICSTAG','ZIPWIG','VOLTHARE','TIDEBUD','CODPIECE','NEIGHSAYER','SOURPUFF','NICKELKID','HICCENTAUR','OHFER','OOMPAPAW']),
 FLAT=new Set(['TOADHOLE','ABYSMAL','HONKOLITH','ZEPPELOAF','BLIMPLE','DUNKLUMP','DAMNIT','FLAMINGONE','RETCHARD','LILYTIDE','BEACONWISP','PYTHORN','AURICORN','TIDESTAG','CUYAFLARE','BESSIE']);
const MINE={
 /* beside the way in, looking out over the road, arm up: it has been a bridge post for ninety years and sees no reason to stop */
 HONKOLITH:{x:-4.35,z:-4.4,yaw:0,act:['raise','raise','look']},
 /* a pothole goes where the path is */
 TOADHOLE:{x:-23,z:-21.4,yaw:.9,act:['puff','look','puff']},
 ABYSMAL:{x:29.6,z:-21.9,yaw:-1.35,act:['look','puff','peek']},
 /* tied up before the Lantern's west side, where the hall would be */
 ZEPPELOAF:{x:-12.4,z:-53.4,yaw:.7,act:['stretch','hum','look']},
 DUNKLUMP:{x:-13.3,z:-29.2,yaw:1.1,act:['look','puff','stretch']},
 OHFER:{x:-10.6,z:-20.6,yaw:2.4,act:['raise','thump','tilt']}};
export const room=(sp,r)=>ROOM[sp]||r,pace=sp=>PACE[sp]||1,runs=sp=>!STILL.has(sp),leans=sp=>!STIFF.has(sp),bask=sp=>FLAT.has(sp)?'flat':OVER.has(sp)?'over':'back',mine=sp=>MINE[sp]||null;
