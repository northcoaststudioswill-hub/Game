// OOPS IN ADVANCE: every line of Season 1. Voices and running gags are from the show (sitcom/docs/BIBLE.md);
// the Reedkin, the Keynote and the Feed's crossover come from the game show HOLD THAT NOTE!
'use strict';
Object.assign(COL, { trish: '#d84878', kael: '#c9a040', sav: '#e8b060', feed: '#ff2aa8', reed: '#ff7ad8' });
Object.assign(NAME, { trish: 'TRISH', kael: 'EDRIC SORREL (CLERK)', sav: 'SAV', feed: 'THE FEED', reed: 'A REEDKIN' });

const TIMECARDS = ['ONE WRONG JUMP LATER', 'JUST THEN', 'ONE HOTFIX LATER', 'MOMENTS LATER', 'A SHORT TIME LATER', 'MEANWHILE, AT THE CHECKPOINT',
  'THREE SECONDS AGO', 'ONE INCIDENT REPORT LATER', 'AFTER A WORD FROM OUR SPONSORS', 'PREVIOUSLY, ON EVERYTHING'];
const BOOTH = {
  compost: [[['hal', 'Straight into the compost, folks.'], ['nigel', "That's June's compost. She will file a report."]],
            [['hal', "He's in the compost."], ['nigel', "Organic. I'll give him that."]]],
  premium: [[['hal', 'Into the spilled premium.'], ['nigel', "Vern's going to charge him for that."]],
            [['hal', 'He went in the puddle, Nigel.'], ['nigel', 'Four forty-seven a gallon, and he swam in it.']]],
  sludge: [[['hal', 'Into the sludge.'], ['nigel', "Drain Daddies will bill him for the retrieval. Half up front."]],
           [['hal', "That's the bad pipe, Nigel."], ['nigel', 'They are all the bad pipe, Hal.']]],
  void: [[['hal', 'He fell out of the game.'], ['nigel', "That's a patch issue. That's a 0.47 issue."]],
         [['hal', 'Into the glitch.'], ['nigel', 'Stop messing with the game, Zeke.']]],
  fall: [[['hal', "And he's off the map."], ['nigel', "That's not in the build, Hal."]],
         [['hal', 'Where did he go?'], ['nigel', "Under the level. Nobody's been under the level."]]],
  spawn: [[['hal', 'Taken out by a spawn the size of a shoe.'], ['nigel', 'Absolute schoolboy defending.']],
          [['hal', 'The spawn wins that one.'], ['nigel', "It's mostly hat, Hal. He lost to a hat."]]],
  reed: [[['hal', 'A Reedkin got him.'], ['nigel', "Wrong show, Hal. That's from the game show."]],
         [['hal', 'Silenced.'], ['nigel', 'Walking organ pipe. You could hear it coming. Then you could not hear anything.']]],
  boom: [[['hal', 'Bzzt, and then boom.'], ['nigel', 'You could see it coming. It said bzzt.']]],
  boss: [[['hal', 'Flattened.'], ['nigel', "That's the boss, Hal. That's what they're for."]],
         [['hal', 'The big one wins again.'], ['nigel', "It's a very big one, Hal. Very big."]]],
};
const BEEF_SUBS = ["Woof. (TRANSLATION: 'You're welcome.')", "Woof. (TRANSLATION: 'Done more in ten seconds than Zeke has all year.')",
  "Woof. (TRANSLATION: 'Pate. After this. Pate.')", "Woof. (TRANSLATION: 'Sock's wearing off. Brace yourself.')"];
const J_CLUES = [
  ['This J pushed patch 0.47 from the car.', 'zeke'], ['This J says it works on his machine.', 'zeke'],
  ['This J recorded my pitch "for the campaign". Bro.', 'zeke'], ['This J has a binder labelled EXPLAINING.', 'zeke'],
  ['This J brought a laptop to date night. Under the table.', 'zeke'], ['This J has picked zero wedding dates. Zero.', 'zeke'],
  ['This J defends the other two Js. Every time.', 'zeke'], ['This J said "shipped it" about a thing that was on fire.', 'zeke'],
  ['This J sells minutes. Ten bucks a minute.', 'mort'], ['This J has never once been late. He told me. Twice.', 'mort'],
  ['This J grows time in a garden. Mondays nobody wants.', 'mort'], ['This J calls everybody "meat".', 'mort'],
  ['This J runs a wheel where three wedges say his name.', 'mort'], ['This J knows when the Dome comes down. Won\'t say.', 'mort'],
  ['This J read my fortune and then kept it.', 'mort'], ['This J has a timeline where he was kind. "We don\'t look at that one."', 'mort'],
  ['This J called the spawns temporary.', 'glenn'], ['This J holds an election every few days.', 'glenn'],
  ['This J drew a map of the Wendy\'s parking lot this morning.', 'glenn'], ['This J left a press conference through the door marked SAFE.', 'glenn'],
  ['This J announced my business idea as his own. Bro.', 'glenn'], ['This J has a coalition of folding chairs.', 'glenn'],
  ['This J\'s hearing has been postponed eleven times.', 'glenn'], ['This J owns a Recount-O-Matic. It only says one name.', 'glenn'],
];
const J_HUFF = { zeke: "I'm not a J. I'm a developer.", mort: 'Four thousand years, and I am being bullied with a consonant.', glenn: 'No comment. Next question.' };
// Sav's light: a secret room in every episode. When somebody is alone, a warm light comes down and he says the place is fried.
const SAV_LINES = [
  n => `This place is fried, man. ${n.deaths} deaths. ${n.jar} in the swear jar. Patch 0.47. Fried.`,
  n => `Hey. It's quiet in here. Out there it's ${n.elections} elections and a Dome. Take a minute. Take a life, actually. Here.`,
  n => `I sell houses. I make music. I'm the only normal guy in town. ${n.deaths} deaths, man. That's not normal.`,
  n => `Fried, man. The whole place. But you found the light. Here, have a spare you.`,
];

// ---------- the season ----------
const EPISODES = [
  { n: 1, title: "JUNE'S FARM STAND", theme: 'farm', song: 'play', hazard: 'compost', boss: 'hat', bossName: 'THE SUN HAT SWARM',
    start: 'Okay. The farm stand first. How hard can it be.',
    check: ['june', 'Incident report filed. You start here next time. Carry on.'],
    goal: 'Zeke fixes it himself.', did: 'NO.',
    cold: [
      { who: 'narr', night: 1, text: "3:04 A.M. Zeke's garage. Mistake Bay, under the Dome." },
      { who: 'zeke', night: 1, text: 'Patch 0.47. Pushing to main. Shipped it.' },
      { who: 'beef', night: 1, text: "Woof. (TRANSLATION: 'Go to bed.')" },
      { who: 'narr', night: 1, text: 'Across town, at the exact same moment...' },
      { who: 'cache', night: 1, text: 'I pressed one button. ONE. Everybody is so dramatic. Bzzt.' },
      { who: 'narr', night: 1, text: 'The patch and the button met in the middle. By sunrise, the spawns were everywhere.' },
      { who: 'glenn', text: 'The spawns are temporary. Next question.' },
      { who: 'brick', text: 'Bro. Drain Daddies does spawn removal now. Half up front. I supervise.' },
      { who: 'mort', text: "I know exactly how this ends. I'm not telling you, meat." },
      { who: 'zeke', text: "It's not a bug. It works on my machine. I'll fix it myself." },
      { who: 'beef', text: "Woof. (TRANSLATION: 'It does not work on your machine.')" },
      { goal: 'Zeke fixes it himself.' }],
    ending: [
      { who: 'june', text: "That's my hat." },
      { who: 'june', text: 'Incident report. All of you. Especially the hat.' },
      { who: 'zeke', text: 'Fixed. Pushing 0.48.' },
      { who: 'beef', text: "Woof. (TRANSLATION: 'He did not fix it.')" },
      { who: 'narr', text: 'Across town, the Gas-N-Go began to hum. Pump four flickered.' },
      { who: 'vern', text: 'Two stars.' }],
    next: "Woof. (TRANSLATION: 'Next week: the Gas-N-Go. Pump four.')" },

  { n: 2, title: 'THE GAS-N-GO', theme: 'gas', song: 'gas', hazard: 'premium', boss: 'pump', bossName: 'PUMP FOUR',
    start: 'The Gas-N-Go. Vern says pump four is "doing a thing". Pump four is always doing a thing.',
    check: ['vern', 'Receipt printed. You start here next time. Two stars.'],
    goal: 'Zeke pays for gas.', did: 'NO.',
    cold: [
      { who: 'narr', night: 1, text: "3:00 A.M. The Gas-N-Go. Vern's night shift." },
      { who: 'vern', night: 1, text: 'Reviewing the town on the back of a receipt. The Dome: two stars. The farm stand: two stars. Spawns: would not recommend.' },
      { who: 'narr', night: 1, text: 'Pump four turned itself on. Nobody was holding it.' },
      { who: 'vern', night: 1, text: 'Pump four is doing a thing.' },
      { who: 'trish', night: 1, text: "I've been up since four. It is three. I am up since four TOMORROW. Move." },
      { who: 'zeke', night: 1, text: "It's a hardware issue. Pumps aren't software. Probably." },
      { who: 'cache', night: 1, text: 'Pump four is my spawn now. It is not stealing. It is training. Bzzt.' },
      { who: 'beef', night: 1, text: "Woof. (TRANSLATION: 'Air is free. Use the air pumps. They bounce.')" },
      { goal: 'Zeke pays for gas.' }],
    ending: [
      { who: 'vern', text: 'Pump four is fixed. You owe me for pumps one through three.' },
      { who: 'zeke', text: 'Can I pay in exposure? I have a game coming out.' },
      { who: 'vern', text: 'Two stars.' },
      { who: 'trish', text: "Zeke. Pickup is at three. Don't make me turn this Yukon around." },
      { who: 'narr', text: 'Under the town, in the pipes, something began to hum. It was not a song anyone had heard before.' },
      { who: 'brick', text: "Bro. Drain Daddies got a call. It's the pipes. It's ALL the pipes." }],
    next: "Woof. (TRANSLATION: 'Next week: Drain Daddies. Bring a mop.')" },

  { n: 3, title: 'DRAIN DADDIES', theme: 'sewer', song: 'sewer', hazard: 'sludge', boss: 'calliope', bossName: 'THE CALLIOPE',
    start: 'Under the town. Brick is supervising from the van. Gary has the mop.',
    check: ['brick', 'Bro. Checkpoint. I supervised it. Half up front.'],
    goal: 'Zeke unclogs the town.', did: 'TECHNICALLY.',
    cold: [
      { who: 'narr', text: 'Somewhere under the Dome, a television nobody owns was switched on.' },
      { who: 'feed', text: 'Good evening. Don\'t get up. You never do.' },
      { who: 'feed', text: 'Somebody pressed a button. Two towns. Two shows. One zip code.' },
      { who: 'feed', text: 'Then I asked for plumbing, but more.' },
      { who: 'feed', text: 'Meet the Reedkin. Walking organ pipes. They eat sound.' },
      { who: 'brick', text: "Bro. That's not plumbing. That's a band. I don't do bands. Half up front." },
      { who: 'gary', text: '(Gary takes off his cap. Gary picks up the mop.)' },
      { who: 'zeke', text: "Two shows on one channel. That's a merge conflict. I can fix a merge conflict." },
      { who: 'beef', text: "Woof. (TRANSLATION: 'Stomp the pink pipe-mouths on top. Grab a tuning fork. They hate the hum.')" },
      { goal: 'Zeke unclogs the town.' }],
    ending: [
      { who: 'feed', text: "Cancelled? No. Renewed. You're the crossover now." },
      { who: 'brick', text: "Bro. That's the best job we ever did. Gary did it. I supervised. Invoice." },
      { who: 'gary', text: '(Gary says one whole sentence.) "I know what the J stands for. I\'ve always known."' },
      { who: 'brick', text: '...' },
      { who: 'narr', text: 'Gary did not say. Above them, the Mayor called an election. It was for tomorrow. It was always for tomorrow.' },
      { who: 'glenn', text: 'Election day. I always come back.' }],
    next: "Woof. (TRANSLATION: 'Next week: election day. He always comes back.')" },

  { n: 4, title: 'ELECTION DAY', theme: 'hall', song: 'hall', hazard: 'void', boss: 'organ', bossName: 'THE GRAND ORGAN',
    start: 'Town Hall. The polling place. The edge of the Dome. The picture keeps tearing. That might be me.',
    check: ['kael', 'Permit stamped. You may respawn here. I counted. Four hundred and twelve stamps today.'],
    goal: 'Zeke wins the election for Glenn.', did: 'YES. FOR GLENN.',
    cold: [
      { who: 'glenn', text: 'Election day. The fourth one this week. Very busy being safe.' },
      { who: 'kael', text: 'I count the votes. I narrate the counting. I am early. You are... late.' },
      { who: 'zeke', text: "I'm running the campaign. I'm also patching the game. They're the same laptop." },
      { who: 'narr', text: 'Patch 0.47 tore the picture. Bits of the town blinked on and off. The polling place was mostly hole.' },
      { who: 'mort', text: 'He loses. I have seen it. I have seen all of it. Vote, meat.' },
      { who: 'feed', text: 'Previously, on everything: the Calliope. Tonight: the Grand Organ. Somebody gave it a podium.' },
      { who: 'june', text: 'For the record, I have filed an incident report about the entire election.' },
      { who: 'beef', text: "Woof. (TRANSLATION: 'The blinking blocks blink. Wait for them. Unlike him.')" },
      { goal: 'Zeke wins the election for Glenn.' }],
    ending: [
      { who: 'kael', text: 'The count is in. Glenn: all of it. The Grand Organ: one. The Organ voted for itself.' },
      { who: 'glenn', text: 'As planned. Temporarily.' },
      { who: 'zeke', text: 'Pushing 0.48.' },
      { who: 'narr', text: 'And for the first time in the history of Mistake Bay, the patch worked.' },
      { who: 'cache', text: 'Nice. I pressed the button again to celebrate. Bzzt.' },
      { who: 'beef', text: "Woof. (TRANSLATION: 'Season two.')" },
      { who: 'june', text: 'Zeke. We are picking a wedding date. Tonight.' },
      { who: 'zeke', text: 'After the hotfix.' }],
    next: "Woof. (TRANSLATION: 'Nobody learned anything. That's the show.')" },
];

const CREDITS = [
  ['OOPS IN ADVANCE', 'A Mistake Bay platformer'], ['', ''],
  ['ZEKE', 'the app guy. ships it broken'], ['BEEF', 'as himself'], ['JUNE', 'grows it, cooks it, ends it'],
  ['BRICK', 'supervised'], ['GARY', 'did the work'], ['LIL CACHE', 'pressed the button'], ['MAYOR GLENN', 'again'],
  ['VERN', 'two stars'], ['TRISH', 'up since four'], ['MORT', 'never once late'], ['EDRIC SORREL', 'counted everything'],
  ['SAV', 'the only normal guy'], ['HAL & NIGEL', 'in the booth'], ['', ''],
  ['GUEST STARS', 'from HOLD THAT NOTE!'], ['THE FEED', 'asked for plumbing, but more'], ['THE REEDKIN', 'ate the sound'],
  ['THE CALLIOPE', 'and THE GRAND ORGAN'], ['', ''],
  ['NO SPAWNS WERE HARMED.', 'Several were filed.'], ['WEDDING DATES PICKED', '0'], ['', ''], ['THANKS FOR WATCHING.', "Don't get up. You never do."],
];
// the 100% reward: Mort wipes the pool in his garden and shows the timeline where...
const TIMELINE = [
  { who: 'mort', night: 1, text: 'One hundred percent. Fine. Come down to the garden, meat. I will show you a timeline.' },
  { who: 'narr', night: 1, text: 'Mort wiped the still pool like a window.' },
  { who: 'narr', night: 1, text: 'In it: a Zeke who finished the game. Patch 1.0. No hotfix. No spawns. June picked a date. Gary talked.' },
  { who: 'zeke', night: 1, text: "That's beautiful. Which timeline is that?" },
  { who: 'mort', night: 1, text: "Not this one. We don't look at that one. Get out of my garden." },
  { who: 'beef', night: 1, text: "Woof. (TRANSLATION: 'Good game.')" },
];
