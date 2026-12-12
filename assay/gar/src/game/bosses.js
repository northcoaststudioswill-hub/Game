// The set pieces after the Ford: day twenty-six to the last day.
//
// Canon: every title, caption, taunt and line of Kael's here is quoted from the old game's fights
// (FF.twins, FF.corin, FF.proctor and FF.voss2d, FF.valley and FF.valley40, FF.keep and FF.keepEnd), and the
// way each of them fights is the old game's pattern for it: the Sisters Vey are a pincer; Voss plants his
// halberd, turns a cut and answers it, and only a kick opens him; Lucan cannot be beaten down, and is ended
// by ELEVEN once he is half spent, when his blade breaks. Nothing here is new in Kael's voice.
//
// OURS (provisional): the numbers, where each is staged in the valley, what the Keep looks like, and the
// looks of the Sisters Vey, Corin Ashby and Voss (see char/assay2.js). The nights between them (the
// Island, the Dais, the Cloak) are in nights.js. Not here yet: the naming at the Lamp and its wrong-name
// branch on the ridge, the Last Night and the Pinning.
export const BOSSES = {
  standard: {
    day: 26, arena: 'meadow', c: [-5.2, 5.9], at: [2.6, 0.9], r: 4.0, gap: 5.2, time: 'dusk', title: 'THE STANDARD', sub: 'The Sisters Vey. Two blades, one mind.', cardDay: 'DAY TWENTY-SIX',
    foe: ['House Teal · two blades', 'The Sisters Vey'], place: ['Day twenty-six', 'The river meadow'],
    foes: [
      { id: 'ansa', name: 'Ansa Vey', hp: 215, poise: 46, speed: 3.9, dmg: 0.8, at: [-2.6, -1.3], ai: { pincer: true, cool: 1.15 } },
      { id: 'oria', name: 'Oria Vey', hp: 215, poise: 42, speed: 4.0, dmg: 0.8, at: [-2.6, 1.5], ai: { pincer: true, cool: 1.15 } },
    ],
    intro: ['THE ASSAY. DAY TWENTY-SIX. THE SISTERS VEY HAVE COME ACROSS THE RIVER FOR TEAL\'S STANDARD.', 'ANSA AND ORIA VEY. THEY MOVE LIKE ONE PERSON WHO HAPPENS TO HAVE FOUR ARMS.', 'I MET THEM ALONE. I DID NOT WANT ANYBODY BEHIND ME WHO COULD BE USED.'],
    taunt: ['HE IS SLOW ON THE LEFT.', 'I HAVE HIM.', 'TOGETHER.', 'NOW.'],
    voice: { at: [[1, 'TAKE A HOUSE\'S STANDARD AND ITS CADETS ARE YOURS. TEAL HAS SENT TWO SISTERS WHO HAVE NEVER LOST A BOUT TO TAKE THEIRS BACK.'], [12, 'THEY DO NOT TALK TO EACH OTHER. THEY DO NOT NEED TO. I HAD THAT ONCE, WITH ONE PERSON.'], [26, 'CREW THREE TURNED A WHEEL THE SAME WAY. FORTY HANDS, ONE COUNT. THESE TWO WOULD HAVE MADE GOOD VALVE TECHS.']],
      hurt: 'ONE CUTS WHILE THE OTHER ONE IS STILL SMILING.', fury: 'I DO NOT HAVE A SECOND PAIR OF HANDS. I HAVE THIS.', half: 'THE YOUNGER ONE LOOKED AT HER SISTER BEFORE SHE LOOKED AT ME. THAT IS THE GAP.' },
    fin: ['TWO FOR ONE', 'THEY FIGHT AS ONE PERSON', 'SO I ONLY COUNT ONCE'], win: 'THE STANDARD IS OURS',
    outro: ['THE YOUNGER ONE PUT HER BLADE DOWN FIRST. THE OLDER ONE DID IT A BREATH LATER, AND NOT FOR ME.', 'TEAL\'S STANDARD STAYED IN OUR CAMP. THIRTY CADETS CAME ACROSS THE RIVER AFTER IT.', 'I HAD AN ARMY NOW. I HAD NOT ASKED WHAT I WOULD OWE IT.'],
    how: 'They come from both sides and cut in turn. Put one of them down and the other is alone.',
  },
  lamp: {
    day: 28, night: true, arena: 'circle', gap: 4.4, time: 'night', title: 'THE LAMP', sub: 'Corin Ashby. It is only arithmetic.', cardDay: 'NIGHT TWENTY-EIGHT',
    foe: ['House Violet · the lamp on the ridge', 'Corin Ashby'], place: ['Night twenty-eight', 'The circle'],
    foes: [{ id: 'corin', name: 'Corin Ashby', hp: 200, poise: 40, speed: 4.3, dmg: 0.85, at: [-2.4, 0.6], ai: { cool: 0.78, quick: 1.15 } }],
    // the Circle's own lines (the bible, v0.50: forty of Violet round the fire, standing; thirty of Teal at the edge of the light)
    intro: ['FORTY OF THEM ROUND THE FIRE. THIRTY TEAL AT THE EDGE OF THE LIGHT, NOT SITTING. EVERYBODY KNOWS WHY I HAVE CALLED THEM.', 'HE ATE AT MY FIRE FOR TWENTY-FIVE DAYS AND COUNTED MY PICKETS WHILE HE CHEWED.', 'THE PEOPLE WHO LOVED ME HELD ME DOWN WHILE THE DOORS CLOSED. THAT WAS LOVE. THIS IS ONLY A DEBT.'],
    taunt: ['IT IS ONLY ARITHMETIC.', 'YOU WOULD HAVE DONE THE SAME.', 'MY FATHER OWES THEM.'],
    voice: { at: [[10, 'MARA HELD ME DOWN. HARL WENT UNDER THE FLOOR. I HAD THOUGHT I WAS DONE BEING SURPRISED BY WHO.'], [20, 'HE IS GOOD. HE IS BETTER THAN THORNE. FEAR IS A BETTER MASTER THAN A FENCING MASTER.']],
      hurt: 'THAT ONE WAS FOR HIS FATHER. I CAN TELL.', fury: 'THREE NIGHTS. THREE RAIDS. OSWIN\'S LEG.', half: 'HE IS CRYING. HE HAS NOT STOPPED CUTTING. I KNOW THAT ONE TOO.' },
    fin: null, win: 'THE LAMP IS OUT',
    outro: ['THEY ONLY LOOKED AT EACH OTHER, THAT NIGHT, A LITTLE LONGER THAN THEY USED TO. I HAD DONE THAT AS WELL, BY BEING RIGHT.', 'SOMEBODY PAID FOR THAT LAMP. A CADET\'S FATHER DOES NOT OWE A DEBT THAT SIZE TO ANOTHER CADET. HE OWES IT TO SOMEBODY WHO CAN WRITE IN THE GRADING BOOK.'],
    how: 'He is quick and frightened. He does not hold a guard for long.',
  },
  assayer: {
    day: 31, night: true, storm: true, arena: 'bank', time: 'night', title: 'THE ASSAYER', sub: 'Halden Voss. Nobody touches an Assayer.', cardDay: 'DAY THIRTY-ONE', dayName: 'Day thirty-one',
    foe: ['Assayer · the grading book', 'Halden Voss', 'Planted'], place: ['Day thirty-one', 'A storm over the valley'],
    foes: [{ id: 'voss', name: 'Assayer Voss', hp: 520, poise: 70, speed: 3.3, dmg: 1.1, scale: 1.1, blade: 1.5, reach: 0.75, at: [-2.8, 0.2], ai: { stance: true, cool: 1.1, long: true } }],
    intro: ['THE ASSAY. DAY THIRTY-ONE. A STORM OVER THE VALLEY.', 'ASSAYER VOSS CAME DOWN FROM THE DAIS TO FINISH HOUSE VIOLET HIMSELF.', 'NOBODY TOUCHES AN ASSAYER. IT IS THE FIRST RULE THEY TEACH YOU.'],
    taunt: ['I GRADE YOU, BOY.', 'YOU WILL BE UNMADE FOR THIS.', 'WHAT ARE YOU?'],
    voice: { at: [[1, 'THE ASSAYERS ARE MEANT TO WATCH. THIS ONE HAS BEEN SELLING OUR POSITIONS TO HOUSE TEAL.'], [14, 'HE FIGHTS LIKE A MAN WHO HAS ONLY EVER HIT PEOPLE WHO WERE NOT ALLOWED TO HIT BACK.'], [30, 'I KNOW THAT KIND OF MAN. I GREW UP UNDER THEIR BOOTS.']],
      hurt: 'A HALBERD. OF COURSE IT IS A HALBERD.', fury: 'ANGER IS FOR EQUALS, SHE TOLD ME. THEN LET US BE EQUALS.', half: 'HE LOOKS AT HIS OWN BLOOD AS IF IT WERE A CLERICAL ERROR.' },
    // at half: On the Ground (FF.voss2d). His boots are cut; the halberd is no longer planted, and it comes in threes
    ground: { card: ['ON THE GROUND', 'Halden Voss. His boots are cut.'], taunt: ['THERE IS NO COLUMN FOR THIS.', 'YOU WILL BE STRUCK FROM EVERY BOOK.', 'I AM AN ASSAYER.'],
      voice: ['HE IS ON THE GROUND WITH THE REST OF US. THE STRAPS ARE CUT. HE DOES NOT KNOW HOW TO STAND IN MUD.', 'THIRTY DAYS HE HOVERED UP THERE AND WROTE. NOW HE HAS TO LOOK UP TO SEE ME.', 'HE SWINGS LIKE BRAND. OF COURSE HE DOES. BRAND WAS TAUGHT BY MEN LIKE THIS.'] },
    fin: ['THE RECKONING', 'THEY CAME DOWN TO COUNT US', 'I AM STILL COUNTING'], win: 'HE BLEEDS',
    outro: ['HE BLEEDS. THE WHOLE VALLEY SEES IT. NOBODY KNEW THEY COULD.', 'I TOOK HIS WHITE CLOAK OFF HIM AND WORE IT BACK TO CAMP.', 'THAT WAS THE NIGHT THEY STOPPED FOLLOWING THE HOUSE AND STARTED FOLLOWING ME.'],
    how: 'His halberd is planted: a cut is turned and answered. A kick opens him.', cloak: true,
  },
  valley: {
    day: 40, arena: 'meadow', time: 'noon', title: 'THE VALLEY', sub: 'House Violet. Hold the valley.', cardDay: 'DAY FORTY', battle: true, boots: true,
    foe: ['Two Houses', 'Cadets', 'Still standing'], place: ['Day forty', 'The valley'],
    intro: ['DAY FORTY. TWO HOUSES HAVE COME FOR THE VALLEY.', 'SEVENTY CADETS BEHIND ME. NOT ONE OF THEM KNOWS WHAT I AM.'],
    voice: { at: [[1, 'A BLADE IS A WRENCH WITH ONE JOB. I KNOW WRENCHES.'], [9, 'THEY WERE RAISED ON TUTORS AND FENCING MASTERS. I WAS RAISED ON TIER SIX.'], [17, 'THE ASSAYERS ON THE DAIS WRITE DOWN EVERY CUT. I GIVE THEM SOMETHING TO WRITE.'], [28, 'THEY THINK THIS IS A GAME THAT TURNS CHILDREN INTO RULERS. FOR ME IT IS A DOOR.']],
      hurt: 'PAIN IS THE BODY KEEPING COUNT. I KNOW ABOUT COUNTING.', fury: 'THERE IT IS. THE THING I KEEP UNDER THE WIRE.', wave: 'MORE. GOOD. I HAVE MORE TOO.' },
    win: 'THE VALLEY HOLDS',
    outro: ['THE GILDING ON ME SHINES. WHAT IS UNDER IT DOES NOT.', 'THEY CHANT A NAME I BOUGHT. NOT THE ONE I WAS BORN WITH.'],
    // twice the canon waves' weight: cadets and lancers, a picket or two, a blade late
    roster: 'cclcclcccllcpcclcclcdcclcpclcc', field: 8, group: 3, allies: 5, pressure: 2, sash: '#a8343a', cloakOn: true,
  },
  keep: {
    day: 50, dayName: 'The last day', arena: 'keep', time: 'noon', title: 'THE KEEP', sub: 'Lucan Aurel. The last day of the Assay.', cardDay: 'THE LAST DAY', keep: true, boots: true,
    foe: ['The High Auditor\'s son · holds the keep', 'Lucan Aurel'], place: ['The last day', 'The keep'],
    foes: [{ id: 'lucan', name: 'Lucan Aurel', hp: 575, poise: 62, speed: 3.8, dmg: 1.05, at: [-3.0, 0], ai: { cool: 0.9 }, breaks: true }],
    intro: ['THE LAST DAY OF THE ASSAY.', '"YOU FIGHT LIKE YOU ARE ANGRY AT SOMEONE, CADET."', 'HE HAS HIS MOTHER\'S SMILE.'],
    taunt: ['YOU ARE ANGRY AT SOMEONE.', 'MOTHER WOULD LIKE YOU.', 'WHAT ARE YOU?', 'WHO WAS SHE?'],
    voice: { at: [[1, 'THE LAST DAY. HER SON HOLDS THE KEEP.'], [8, 'IF I PUT HIM ON HIS KNEES IN FRONT OF HER, SHE WILL HAVE TO PIN THE SUN ON ME HERSELF.'], [17, 'LUCAN AUREL. HER CHIN, HER HANDS, HER WAY OF LOOKING PAST YOU.'], [27, 'SHE IS WATCHING FROM THE DAIS. SHE DOES NOT KNOW MY FACE. SHE MADE IT.'], [39, 'SHE CALLED SEREN LITTLE EMBER. I WONDER WHAT SHE CALLS HIM.']],
      hurt: 'HE DID NOT LIGHT THE FURNACE. I KNOW. I KNOW.', fury: 'BE TOO MUCH FOR THEM, SHE SAID.', half: 'I COULD KILL HIM. THAT IS NOT WHAT I CAME UP HERE FOR.' },
    fin: null, win: 'THE BLADE BREAKS',
    outro: ['THE ELEVENTH COMES DOWN ON HIS BLADE. IT BREAKS A HAND ABOVE THE HILT.', 'HE GOES TO HIS KNEES IN FRONT OF HIS MOTHER. SHE RISES, AND LEANS FORWARD.', 'HIS CIRCLET RINGS ON THE STONE. NOBODY PICKS IT UP.', 'THE SUN IS ROUNDER THAN SHE PAINTED IT. AND NOT HALF AS WARM.', 'ONE CANDLE-HOUR, SEREN. WATCH HOW LONG I BURN.'],
    how: 'He cannot be beaten down. ELEVEN ends it, once he is half spent.', cloakOn: true,
  },
};
// the back half of the season, in order
export const PART2 = ['standard', 'lamp', 'assayer', 'valley', 'keep'];
