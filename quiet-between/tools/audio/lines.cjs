// Tender's lines from boot to the end of Chapter One. [text exactly as the game shows it, how she says it].
// The direction is an eleven_v3 audio tag or two: it colours the read and is never spoken.
const M = {
  flight: [ // over Meridian: nobody's in danger yet. A woman telling you something true
    ['Meridian. Six hundred thousand people, in six old ships welded end to end.', '[quietly]'], ['They crossed ten light-years to live on the world below her.', '[quietly]'], ['They gave up on it nearly three hundred years ago. It\'s called Harbor.', '[quietly] [dry]'] ],
  open: [
    ['Thank you. I\'ll look after it.', '[dry] [breathless]'], ['I won\'t.', '[deadpan]'], ['Captain Fletcher, of the salvage tug Gannet. That\'s my core on his back.', '[dry]'], ['Noor is nineteen. She doesn\'t like me. She\'s allowed.', '[quietly]'],
    ['Something behind them starts to howl.', '[tense] [quietly]'], ['The wind comes down the hull like a train and takes their crates with it. Then it takes them.', '[breathless]'], ['I only push. The coast does the rest.', '[dry]'], ['He brought a door to a windstorm.', '[amused] [dry]'],
    ['I have a bent bar, two acid pools and a hurricane. I\'ve had worse mornings.', '[dry]'], ['How long, Noor?', '[tense]'], ['It goes round me on both sides. I could reach out and touch it.', '[whispers] [awed]'], ['Over the side. He\'s clipped on. Everybody out here is clipped on. It\'ll hurt his pride and one shoulder.', '[breathless] [dry]'],
    ['Twice my weight, and he\'s planted like a gatepost. I can\'t throw that.', '[tense]'], ['Not by myself.', '[determined]'], ['The sky picks a side. It won\'t last.', '[breathless]'], ['One point one g, a hundred and thirty kilos, and he goes like washing.', '[breathless] [amused]'],
    ['Everybody on this coast has a name for me. That\'s the one that fits.', '[quietly] [sad]'], ['He\'s breathing. I check. I always check.', '[quietly]'], ['It\'s got my heels. It\'s got my heels.', '[panicked] [breathless]'], ['Good.', '[breathless] [relieved]'] ],
  hand: [
    ['Noor puts a hand out for me. It stops a hand\'s width short of mine.', '[breathless] [quietly]'], ['The whole coast is coming down behind me, and she takes one second to think about it.', '[quietly]'], ['She takes my wrist. Not my hand. The way you\'d take cargo.', '[sad] [quietly]'],
    ['Fifty days ago I was the most famous soldier in the sky. There\'s a statue. They got the chin wrong.', '[dry] [tired]'], ['Let me tell you how that went.', '[quietly]'] ],
  look: [
    ['GANNET, stencilled over SURVEY, stencilled over something older. Everything on this coast has belonged to somebody else first. The Concession takes its cut every time it changes hands.', '[dry]'], ['Voyage alloy, still bright under the grit. It crossed ten light-years bolted to a ship, and then lay here for three hundred more, holding up nothing.', '[quietly]'], ['Seven piles of stones, squared off, the way surveyors mark a line. Some crew, some year when they still came down here to try. Nobody\'s touched them since.', '[quietly] [sad]'] ],
  fight: [
    ['Walls are just very patient people who agree with me.', '[dry]'], ['He wanted to go somewhere fast. I just agreed with him.', '[dry]'], ['Momentum is just a promise somebody else has to keep.', '[dry]'], ['They always wind up. I never do.', '[breathless] [dry]'], ['Come here. No, closer. Mind the acid.', '[playful]'], ['Again. Slower this time. No — faster.', '[determined]'],
    ['Up. Up. Ow. Up.', '[in pain] [breathless]'], ['One point one g. Every sprint sends me a bill.', '[breathless]'], ['The wall does most of the work. I just introduce them.', '[dry]'], ['The acid doesn\'t care whose side anyone is on. I find that restful.', '[dry]'], ['Two of them. One throw. I\'ll take it.', '[pleased]'], ['The trick to being shot at is being somewhere else.', '[breathless]'], ['A hatch door makes a fine shield. It makes a finer thing to take off someone.', '[dry]'] ],
  after: [
    ['Hands. Clip. Breath. Still here.', '[exhales] [quietly]'], ['I check my line without thinking. Dad\'s habit. It\'s still holding.', '[quietly]'], ['Breathe. Check the hands. Move.', '[breathless] [determined]'], ['My knuckles are split. Fine. They\'ve been split before.', '[tired] [dry]'], ['Line\'s good. I\'m good. Mostly.', '[breathless]'], ['The air smells of hot metal and somebody else\'s fear. Some of it\'s mine.', '[quietly]'], ['Nobody else gets up. I wait to be sure.', '[quietly]'], ['Nothing. Good. I check my line anyway.', '[quietly]'] ],
  // ---- Chapter One, the Patient Ox. Dry until Quill falls. After that there's nothing funny in her voice until the engine
  ox: [
    ['The Patient Ox. A stolen hauler the size of a district, pointed at six hundred thousand people. That isn\'t a crime. That\'s a bullet with a mortgage.', '[dry]'], ['Then they know what a door\'s for.', '[dry]'], ['She?', '[curious]'], ['Hijackers who say please. I check my line.', '[dry] [quietly]'], ['Stay down. Stay here.', '[firmly] [quietly]'],
    ['Outworkers. Rigger suits, cut-down pry bars, and the look of people who planned this.', '[tense] [dry]'], ['Hands. Clip. Breath. My father checked his line every morning for thirty years. The one morning it mattered, it had been signed off by somebody else.', '[quietly]'], ['Keep cutting. I\'ve got your back.', '[firmly]'], ['The galley door is open. Somebody in there is crying. Not a rigger.', '[quietly]'],
    ['Anyone hurt?', '[quietly]'], ['The cook\'s fine. Go forward to the airlock. My cutter\'s waiting.', '[calm]'], ['Understood.', '[calm]'], ['I file it where I file everything I mean to think about later.', '[dry] [quietly]'], ['The Ox\'s crew file past me, heads down, toward the airlock. One of them touches my sleeve on the way.', '[quietly]'], ['Enough to stop liking them.', '[tired] [quietly]'],
    ['Door\'s a weapon. Write that down, Quill.', '[breathless] [dry]'], ['You\'re doing it properly. Check your line. Then check it again.', '[warmly] [quietly]'], ['Everyone\'s on a line, Quill. Find out what\'s holding you up before you lean on it.', '[warmly] [quietly]'] ],
  quill: [
    ['He\'s nineteen. He falls the way people only fall once.', '[whispers] [shocked]'], ['I go very quiet.', '[whispers]'], ['Then I go to work.', '[cold] [quietly]'], ['Sorry doesn\'t get read at the Roll.', '[cold] [quietly]'], ['Quill is on the floor by the hatch. I don\'t say his name yet. I\'ll say it at the Roll, where it goes.', '[quietly] [sad]'], ['Stay with him.', '[quietly] [sad]'], ['Outside it is.', '[tired]'],
    ['His notebook, in the chest pocket, where they teach you to keep it.', '[quietly] [sad]'], ['First page: FIRST BOARDING. CHECK YOUR LINE. Underlined twice.', '[quietly] [sad]'], ['Second page: DOOR = WEAPON (the Commander).', '[quietly] [sad]'], ['The third page is blank. It\'s always the third page.', '[quietly] [sad]'], ['I put it in my own pocket. His mother should have it. I\'ll take it to her myself.', '[quietly] [determined]'],
    ['Outside. No sound but my own breathing and the suit fan, a little off its bearing.', '[quietly]'], ['Meridian, close enough to read the hull numbers. Harbor underneath us, blue and white and lying about it.', '[quietly]'], ['Later, Idris.', '[quietly] [tired]'], ['The Litter. Three hundred years of lost bolts, all going somewhere slightly slower than me.', '[in pain] [quietly]'],
    ['He goes off the edge of the hull, slowly, the way everything goes out here. His tether catches. He\'ll live. He\'ll be very cold.', '[quietly]'], ['The aft lock. Forty metres of hull behind me and none of it in a hurry.', '[tired] [quietly]'], ['Back inside. The air tastes of hot metal and somebody\'s cigarettes.', '[quietly]'] ],
  engine: [
    ['Six of them, one of me, and an engine the size of a chapel. I love an engine.', '[tense] [dry]'], ['That\'s a lot of mass. Different thing.', '[dry]'], ['Cut the burn.', '[firmly]'], ['Everybody who isn\'t wearing Cordon boots learns to fly. Badly.', '[dry]'], ['And now we light it. All of it.', '[determined]'], ['Gravity comes back like a landlord.', '[breathless] [dry]'], ['Right. Yes. I knew that.', '[hesitates]'], ['I did not know that.', '[deadpan] [quietly]'],
    ['Her own people don\'t listen to her either. I know how that goes.', '[tired] [dry]'], ['Hands off the yoke.', '[firmly]'], ['She\'s twenty-five, maybe. Pilot\'s hands. The calm of somebody who has already paid for this.', '[quietly]'], ['Meridian comes up the window, the whole drum turning once every two minutes, older than anyone\'s grandmother and twice as patched.', '[quietly] [awed]'], ['And between us and it, the Listening. Forty dishes, two hundred years of hearing nothing.', '[quietly] [tense]'],
    ['We take one off at the boom.', '[quietly] [shocked]'], ['Two centuries of listening for anybody out there, and the first thing it hears is us.', '[quietly] [sad]'], ['I\'m not asking.', '[cold]'], ['I don\'t ask. I put her in cuffs, and I check them twice.', '[quietly]'] ],
  oxquiet: [ // the two only a ship can earn
    ['Quiet. The ship ticks around me like it\'s cooling.', '[quietly]'], ['Listen to her. A ship this size is never quiet. She ticks.', '[quietly]'] ],
  // ---- Chapter Two, the Roll
  roll: [
    ['Day one. The Vaults, under the forward cap. The Roll, floor to ceiling, every Tender who ever stood a watch.', '[quietly] [tired]'],
    ['Since the Waking, anyone who dies on duty goes up here too. This morning that\'s Trooper Quill. Nineteen.', '[quietly] [sad]'],
    ['My mother has a voice for the Roll. She has never once used it on me.', '[quietly] [dry]'],
    ['Quill\'s mother puts her hand flat on the new plate. Then his father. Then Ledger. Then me. The steel\'s still warm from the engraver.', '[quietly] [sad]'],
    ['I give his mother the notebook. She opens it to the first page and laughs, once, like it hurt.', '[quietly] [sad]'],
    ['He was doing it properly.', '[softly] [sad]'],
    ['I know all of them.', '[quietly] [firmly]'],
    ['Commander, she calls me, in public. In private she doesn\'t call me anything.', '[quietly] [dry]'] ],
  hall: [
    ['Evening. The Berth Hall. Harbor in the window, gold on the sideboards, and me, the Council\'s favourite ornament.', '[dry]'],
    ['The statue\'s chin is wrong.', '[dry]'],
    ['She means well. She means it the way you mean well toward a chair.', '[dry]'],
    ['I could have been gracious. I was clever instead. It is the one thing I am reliably.', '[dry] [tired]'],
    ['I don\'t want to know what I\'m learning.', '[quietly] [dry]'],
    ['Harbor hangs in the window, blue and white and perfectly still. The rich get the still view. Everyone else gets it in flashes.', '[quietly]'],
    ['Ninety hereditary seats turn to look at me, the way you look at a clever animal.', '[dry] [quietly]'],
    ['Thank you, Berth Lindqvist. I\'ll try to deserve it.', '[politely]'],
    ['I\'m a soldier, Berth Lindqvist. Not a Steward.', '[firmly]'],
    ['Do I get a new statue? The last one got my chin wrong.', '[dry] [amused]'],
    ['The Hall laughs. Tobias laughs warmest of all. It doesn\'t feel like winning.', '[quietly]'],
    ['The hijacker said something. She said to ask what\'s happening under Lowmarket.', '[seriously]'],
    ['I let it go. I will think about that choice for the rest of my life.', '[quietly] [sad]'],
    ['Then why would she risk a life sentence to make me ask?', '[firmly]'],
    ['He handles me beautifully. I let it go anyway. I will think about that for the rest of my life.', '[quietly] [sad]'],
    ['On the feed by the sideboard: Derya Karaca, sentenced to the Drop. Life. Nobody at the reception looks up.', '[quietly]'],
    ['Then forty days of medals pass in a page.', '[tired]'],
    ['A ribbon from the Steward. A plaque from Structure. A child in the Floor Gardens who asks if I\'m the statue.', '[tired] [dry]'],
    ['Of course it does.', '[tired] [dry]'] ],
  // ---- Harbor, day sixty-three: tired, thirteen days in, still counting
  f63: [
    ['Day sixty-three. Thirteen days on Harbor, and I\'ve learned three things.', '[tired] [dry]'], ['The air wants my suit. The acid doesn\'t take sides. And other convicts will take the plate off your back if you let them.', '[dry]'],
    ['Noor hasn\'t said a word to me in thirteen days that wasn\'t about filters.', '[quietly] [dry]'], ['The skiff lifts. The chamber\'s strapped down behind me, empty, the way it\'s been for three hundred years.', '[quietly] [sad]'],
    ['Thirteen days. Before this there were medals. Let\'s go back to the medals.', '[tired] [dry]'] ],
  // ---- any drop on Harbor
  harbor: [
    ['A preservation chamber. Empty. Somebody\'s great-great-grandmother slept in this for two hundred years, and I\'m going to sell it by the kilo.', '[quietly]'], ['One point one g. My arms have opinions about this.', '[strained] [dry]'],
    ['A clean filter. The air in my mouth stops tasting like a battery.', '[exhales] [relieved]'], ['The filter\'s gone. The air tastes like a battery and burns like an argument.', '[coughs] [strained]'],
    ['Into the skiff. My shoulders thank me. My filter thanks me. Sealer would charge me for the thanks.', '[exhales] [dry]'], ['He took it off my back. Off my back. Twenty-one years in the Cordon and I\'ve just been pickpocketed by a man in a borrowed suit.', '[breathless] [indignant]'] ],
  // ---- Medals, day nineteen: at home, famous, bored, and then not
  medals: [
    ['Day nineteen. Twenty-two days to Midwatch, and nobody watching the date but me.', '[dry]'],
    ['I always look grateful.', '[deadpan]'],
    ['I am. It\'s the statue. It\'s about four tonnes.', '[dry]'],
    ['Then make the photograph smaller.', '[firmly] [dry]'],
    ['She writes something else. She always writes something else.', '[dry] [tired]'],
    ['It\'s the one true thing on the plinth.', '[deadpan]'],
    ['The feeds man laughs. Marguerite doesn\'t. I could have been gracious. I was clever again.', '[quietly] [dry]'],
    ['I keep being told that. Nobody says what.', '[dry]'],
    ['Do it with the statue. It\'s better at standing still.', '[dry]'],
    ['Rigger coats over League colours. Four of them, a hundred people with their shopping, and a reservoir on my right I would rather nobody went into.', '[tense] [dry]'],
    ['Into Number Six. Somebody drinks that, eventually. Not my problem today.', '[breathless] [dry]'],
    ['Stay down. Idris, with me.', '[firmly]'],
    ['Why would anyone want numbers. I don\'t ask. I run.', '[breathless]'],
    ['Put it down and nobody goes up that spoke on a stretcher.', '[calm] [firmly]'],
    ['He\'s big, he\'s slow to start and murder once he\'s moving. Watch for him lining up.', '[tense]'],
    ['He throws the case to the quick one, and the quick one runs.', '[tense] [breathless]'],
    ['The runner goes down. The case skids along the paving and stops against a planter.', '[breathless]'],
    ['He goes in the reservoir. All of him.', '[breathless] [dry]'],
    ['The case is on the paving by the lift doors. Grey, Structure grey, a yellow seal band, the Lindqvist mark pressed into it.', '[exhales] [quietly]'],
    ['Heavier than it looks. Most things the Council seals are.', '[dry]'],
    ['Two people arrive at a run, and arrive at the same time, which is never a coincidence on Meridian.', '[dry]'],
    ['I know he does. He told me so, at the window, with Harbor behind him.', '[quietly]'],
    ['Gracious. For once. It is the worst thing I do all year.', '[quietly] [sad]'],
    ['I should hope so. It was his case.', '[dry]'],
    ['Clever. It feels like the right kind of clever. Three days later the Assembly sends it back stamped routine, after Structure asked to brief the Speaker first.', '[dry] [tired]'],
    ['I break the seal. Both of them flinch, which tells me more than the paper does.', '[quietly]'],
    ['Columns of figures. Frame numbers. Strain, in units I don\'t know. One word I do: fatigue, underlined twice by somebody whose hand shook.', '[quietly] [curious]'],
    ['Idris. What\'s fatigue, in a keel?', '[quietly] [curious]'],
    ['I don\'t ask Anand. I hand it to the clerk with the seal broken and my name on the breaking, and I go back for the photograph with the children.', '[quietly] [sad]'],
    ['The lift car the bosun was holding goes back up the spoke empty.', '[quietly]'],
    ['Twenty-two days. I feel every one go by, the way you feel stairs in the dark.', '[quietly] [sad]'] ],
  bark: [
    ['Ow. Noted.', '[in pain] [dry]'], ['That one I felt in a tooth I don\'t have any more.', '[in pain]'], ['Fine. My fault. I was standing where he was hitting.', '[in pain] [dry]'], ['Twenty-one years and I still lead with my face.', '[in pain] [dry]'], ['He hits like a door. I should know. I\'ve been hit by doors.', '[in pain] [dry]'],
    ['I\'ve had worse. I was younger when I had worse.', '[exhausted]'], ['Bleeding is just the body filing a complaint.', '[exhausted] [dry]'], ['Ribs are a suggestion at this point.', '[exhausted]'], ['If I sit down now I won\'t get up. So. Not sitting down.', '[exhausted] [determined]'],
    ['Still here. The paperwork would have been awful.', '[exhales] [dry]'], ['Breathing again. I\'d missed it.', '[exhales]'], ['There. Mostly the right shape again.', '[exhales]'],
    ['Three in a breath. I\'m not proud. I\'m a bit proud.', '[breathless] [pleased]'], ['That\'s the Vaults in me. We don\'t waste a swing.', '[breathless]'], ['It\'s only arithmetic. Mass, hurry, and somebody standing in the wrong place.', '[breathless] [dry]'], ['Ledger will say I was showing off. Ledger will be right.', '[breathless] [amused]'],
    ['Just you, then. You can still walk away. Nobody ever does.', '[tired]'], ['One left. He knows it. I can see him doing the sum.', '[quietly]'], ['Last one. Put the bar down. ...No? No.', '[tired] [sighs]'],
    ['The wall was there the whole time. I checked afterwards.', '[in pain] [dry]'], ['That was the floor. The floor and I have history.', '[in pain] [dry]'], ['Graceful. Somebody tell the posters.', '[in pain] [sarcastic]'], ['Twenty-one years of drills and it still feels like showing off.', '[breathless] [pleased]'], ['Over, not round. Round is for people with time.', '[breathless]'],
    ['Mass times hurry. Dad would have approved of the maths.', '[breathless]'], ['He saw it coming. That\'s different from doing something about it.', '[dry]'], ['Borrowed his momentum. He wasn\'t using it properly.', '[dry]'], ['Everything\'s a lever if you\'re rude enough.', '[dry]'], ['The wall did that. I only made the introductions.', '[dry]'], ['Steel doesn\'t get tired. I let it do the work.', '[dry]'],
    ['Standing still. My mother would say I\'m finally thinking.', '[quietly]'], ['I could stand here all day. That\'s how I know I shouldn\'t.', '[quietly]'], ['This planet has a grudge and all the time in the world.', '[quietly] [dry]'], ['One point one g. Even my thoughts are heavier down here.', '[tired]'], ['Three hundred years, and it still smells like something that doesn\'t want us.', '[quietly]'] ] };
// sounds she makes that aren't words: [what to send, direction]. Kept short; the ones that come out as speech get redone
const EFFORT = { strike: [['Hah!', '[effort] [short]'], ['Hnh!', '[grunts]'], ['Tsah!', '[effort] [short]']], heavy: [['Hhraah!', '[shouts] [effort]'], ['Hyaah!', '[shouts] [effort]']], hurt: [['Ugh!', '[in pain] [short]'], ['Agh!', '[in pain] [gasps]'], ['Nngh!', '[in pain] [grunts]']], move: [['Hup!', '[effort] [short]'], ['Hff!', '[exhales sharply]']] };
module.exports = { M, EFFORT };
