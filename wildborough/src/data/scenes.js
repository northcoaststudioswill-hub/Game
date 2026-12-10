// Friendship scenes: when a resident reaches three hearts with a player, "Spend some time with…" appears in their
// conversation. A few lines about who they are, then a keepsake. {p} is the player's name, {q} their partner (or "your partner").
export const SCENES = {
  hollis: { title: 'The Mayor\'s secret', lines: [
    'Can I tell you something, {p}? I never wanted to be mayor. I wanted to run the bakery.',
    'Then Bettina opened hers and, well. You can\'t compete with Bettina.',
    'But I like this job more than I let on. Especially now the valley feels like it\'s waking up.',
    'Here – the key to the town archive cupboard. Mostly old maps. Ilse will be jealous.'], reward: ['money', 150], note: 'Hollis admitted he once wanted to be a baker.' },
  oona: { title: 'Under the bonnet', lines: [
    'Hand me that wrench. No, the other one. Good.',
    'My mother built the first coupe in this valley out of three broken ones. I still have her toolbox.',
    'People think I\'m grumpy. I\'m just listening to engines. They tell you everything if you\'re quiet.',
    'Take these fittings. Good brass is hard to find, and you\'ll use it better than most.'], reward: ['brass', 4], note: 'Oona told me about her mother\'s first coupe.' },
  ilse: { title: 'Margins', lines: [
    'Your aunt wrote in the margins of everything. Recipes, maps, even my lecture notes.',
    'I used to find it infuriating. Now I read the margins first.',
    'She believed the old machines weren\'t built to rule the valley – they were built to listen to it.',
    'This glowstone was on her desk the day she left. I think she\'d want you to have it.'], reward: ['glowstone', 1], note: 'Ilse shared Marguerite\'s margin notes.' },
  teddy: { title: 'Closing time', lines: [
    'Sit, sit. The café\'s closed – this is the good tea.',
    'I hear everything in this town, {p}. Most of it lovely, some of it nonsense.',
    'But nobody\'s had a bad word for you two. That\'s rare. I\'d know.',
    'Take a pot\'s worth home. And come back when you\'ve got gossip of your own.'], reward: ['tea', 3], note: 'Teddy shared the good tea after closing.' },
  fennel: { title: 'The ledger', lines: [
    'Every shop has two ledgers. One for the taxman, one for the heart.',
    'In the second one I write down people who paid me back in ways money can\'t.',
    'You\'re in it now. Page one, actually – it was a short book.',
    'Here. A shell from my first ever sale. Bring me luck by keeping it.'], reward: ['decor_shell', 1], note: 'Fennel wrote me into the ledger of the heart.' },
  pim: { title: 'The long way round', lines: [
    'Want to know a courier secret? I take the long way round. Every day.',
    'Not because it\'s faster. Because the view from the cliff road at sunrise is the best thing in the valley.',
    'Don\'t tell anyone. They\'ll think I\'m slow.',
    'Fuel money for your next drive. Take the cliff road. You\'ll see.'], reward: ['money', 120], note: 'Pim confessed to taking the scenic route.' },
  sable: { title: 'Night watch', lines: [
    'Shh. Look – by the pond. A Mossback calf, first time out of the burrow.',
    'I\'ve watched this family for six years. I\'ve never once touched them.',
    'That\'s the job, {p}. Be there. Don\'t take.',
    'These wraps are my own recipe. For when someone wild needs you.'], reward: ['bandage', 3], note: 'Sable showed me a Mossback calf at night.' },
  bettina: { title: 'Flour on everything', lines: [
    'Roll it thinner. Thinner! There – now you\'re baking.',
    'My gran said bread knows when you\'re in a hurry. So I never am.',
    'You two rush about so. Promise me you\'ll sit down and eat once in a while.',
    'A whole batch, just for you. Don\'t you dare share them with Hollis.'], reward: ['pastry', 5], note: 'Bettina taught me to roll pastry thin.' },
  marlo: { title: 'The lighthouse poem', lines: [
    'I wrote it. The lighthouse poem. Do you want to hear it? You don\'t have to.',
    '"It does not sail. It does not roam. It stands so others can come home."',
    'That\'s… that\'s all of it. It\'s short. Like me.',
    'I pressed a Lanternbloom in my notebook while I wrote it. It\'s yours.'], reward: ['lanternbloom', 1], note: 'Marlo read me the lighthouse poem.' },
  kit: { title: 'It works! (sort of)', lines: [
    'Okay okay okay. Stand back. Further. Little further.',
    '…It didn\'t explode! {p}, it didn\'t explode! That\'s a first!',
    'It doesn\'t DO anything yet. But it hums when you bring glowstone close. Listen!',
    'Take this. You found half the parts anyway.'], reward: ['alloy', 1], note: 'Kit\'s invention hummed and didn\'t explode.' },
  rosalind: { title: 'Slack tide', lines: [
    'Slack tide. The sea stops for a moment, just here, twice a day.',
    'My husband used to say it\'s the ocean taking a breath. I fish these minutes for him.',
    'You\'ve got the patience for it, {p}. Not everyone does.',
    'My best bait. Don\'t waste it on Silverfin.'], reward: ['bait', 6], note: 'Rosalind fished the slack tide with me.' },
  dash: { title: 'The trophy shelf', lines: [
    'See this shelf? Every trophy I\'ve won. And this gap? That\'s the one I lost.',
    'Biggest race of the year. I was winning. Then I stopped to help someone off the road.',
    'Best race I ever lost. Don\'t tell anyone I said that.',
    'Prize money from the next one\'s on me. Go buy something fast.'], reward: ['money', 200], note: 'Dash told me about the race he lost on purpose.' },
  agnes: { title: 'The surveyor\'s case', lines: [
    'Forty years of maps in this case. Every ridge, every stream, every stubborn goat path.',
    'There\'s one ridge I never mapped. Too windy for my legs, even back then.',
    'Perhaps you\'ll fly over it someday with that glider of yours and tell me what\'s there.',
    'A feather from the windiest ridge I ever reached. For luck.'], reward: ['feather', 2], note: 'Agnes showed me her map case.' },
  juno: { title: 'Seeds', lines: [
    'Hold out your hands. No, both. Now – close them.',
    'Those are the first seeds I ever saved, from the first bed I ever planted. I keep a few every year.',
    'Everything in the park came from these, one way or another.',
    'Plant them at Brightwater. Then a little of the park lives with you.'], reward: ['glowmoss', 3], note: 'Juno gave me her oldest seeds.' },
};

// Best-friend scenes: at four and a half hearts, after the first scene, each resident shares something bigger.
export const SCENES2 = {
  hollis: { title: 'The speech', lines: [
    'I have to give a speech at the next festival, {p}, and I\'ve written eleven versions. They\'re all about bunting.',
    'Would you listen to the twelfth? It\'s about you two, actually. About how Brightwater has lights in the windows again.',
    '…You\'re making that face. It\'s good, isn\'t it? I knew it was good.',
    'Take the town\'s thanks – officially. I had a certificate printed and everything.'], reward: ['money', 400], note: 'Hollis practised his festival speech on me. It was about us.' },
  oona: { title: 'Mother\'s toolbox', lines: [
    'I said I\'d never open this box for anyone. Then you went and became family. Annoying.',
    'Every tool has her initials scratched in. Look – this one has mine too. She let me use it when I was six.',
    'Don\'t get soppy. Just… take the spare set of fittings. You\'ll put them to good use.'], reward: ['brass', 10], note: 'Oona opened her mother\'s toolbox for me.' },
  ilse: { title: 'The last letter', lines: [
    'There is one more of Marguerite\'s letters, {p}. I kept it back. It is addressed to "whoever comes next".',
    '"Whoever you are – the valley is not a puzzle to be solved. It is a neighbour to be known." Then a drawing of a teapot.',
    'I think she would have liked you both very much. Here, keep it with the others.'], reward: ['glowstone', 2], note: 'Ilse gave me Marguerite\'s last letter: "a neighbour to be known".' },
  teddy: { title: 'Teddy\'s recipe book', lines: [
    'Nobody has seen inside this book. Not Bettina. Not my mother. Not the health inspector.',
    'Page one: "How to make anyone feel at home." Step one, remember their order. Step two, ask about their day and mean it.',
    'There\'s no step three. Take a tin of the good leaves. Don\'t tell a soul about the book.'], reward: ['tea', 8], note: 'Teddy let me read the first page of his secret recipe book.' },
  fennel: { title: 'The first customer', lines: [
    'Twenty-two years of shopkeeping and I\'ve never told anyone who my first customer was.',
    'Marguerite. She bought one seashell, for exactly what I asked, and told me I\'d undercharged myself.',
    'You remind me of her, {p}. Here – from the good drawer. Don\'t haggle, it\'s a gift.'], reward: ['seaglass', 4], note: 'Fennel\'s first ever customer was Marguerite.' },
  pim: { title: 'The secret road', lines: [
    'Every courier has a secret road. Mine goes behind the cliffs, past a waterfall nobody else knows about.',
    'I\'ve never taken anyone. But {q} said you\'d both like it, and {q} is never wrong about these things.',
    'Fuel for a long drive. Go at sunset. You\'ll thank me.'], reward: ['money', 250], note: 'Pim told me about the courier\'s secret road behind the cliffs.' },
  sable: { title: 'The release', lines: [
    'Remember the Mossback calf? She\'s ready to go back to the wild. I want you there when she goes.',
    'Look at her – she keeps turning back to check on us. Go on, girl. The meadow\'s yours.',
    '…Okay. I\'m fine. It\'s the pollen. Have some berries – for the next little one we find.'], reward: ['berries', 8], note: 'Sable and I released the Mossback calf back into the meadow.' },
  bettina: { title: 'The birthday cake', lines: [
    'I\'m practising a cake for the Mayor\'s birthday and I need a taster I trust. That\'s you, {p}.',
    'Too much honey? Not enough? Be honest. Hollis cried at last year\'s and I need to top that.',
    'Perfect. Take the practice batch home – there\'s far too much for one Mayor.'], reward: ['pastry', 10], note: 'Bettina let me taste-test the Mayor\'s secret birthday cake.' },
  marlo: { title: 'The book', lines: [
    'I finished it. The book about the Lanterns. You\'re in it, {p}. So is {q}. I changed your names. Badly.',
    'The last chapter is just the two of you lighting the windows at Brightwater. That\'s how I knew it was finished.',
    'The first copy is yours. Mind the pressed flowers.'], reward: ['lanternbloom', 3], note: 'Marlo finished the book about the Lanterns – we\'re in the last chapter.' },
  kit: { title: 'Patent pending', lines: [
    'I sent the hum-engine plans to the Guild in the city. They wrote back! They said "interesting"!',
    '"Interesting" is good, right? Ilse says it\'s good. I\'m choosing to believe Ilse.',
    'I put your names on the plans as "chief testers". Here are some offcuts. They\'re fancy offcuts.'], reward: ['alloy', 3], note: 'Kit sent the hum-engine to the Guild and named us chief testers.' },
  rosalind: { title: 'The Moonscale', lines: [
    'Thirty years I\'ve fished for the Moonscale. I\'ve seen it twice. Never landed it.',
    'If either of you ever does… don\'t keep it a secret on my account. I\'d just like to see it up close.',
    'Here – my grandfather\'s lucky bait. It never caught a thing, but it\'s lucky all the same.'], reward: ['bait', 12], note: 'Rosalind told me about her thirty-year hunt for the Moonscale.' },
  dash: { title: 'The rematch', lines: [
    'Remember the race I lost on purpose? The other driver came back. She wants a rematch.',
    'This time I\'m not losing. This time I\'m bringing my pit crew. That\'s you two, by the way.',
    'We won. Obviously. Half the purse is yours – pit crews get paid in this team.'], reward: ['money', 350], note: 'I was Dash\'s pit crew for the rematch. We won.' },
  agnes: { title: 'The unfinished map', lines: [
    'Every surveyor leaves one map unfinished. Mine is of this valley. I never could get the ruins right.',
    'You\'ve been everywhere I couldn\'t reach, {p}. Would you finish it for me? Just tell me what you saw.',
    '…There. Done. Forty years. Take the feathers – I won\'t need them for luck any more.'], reward: ['feather', 6], note: 'Agnes finished her map of the valley with my help.' },
  juno: { title: 'The heart of the park', lines: [
    'There\'s a tree at the middle of the park that\'s older than the town. I talk to it. Don\'t laugh.',
    'I planted it a friend every year. This year I want you to choose where the new one goes, {p}.',
    'Right there? Perfect. Now it\'s your tree too. Have some seeds from the old one.'], reward: ['glowmoss', 6], note: 'Juno and I planted a new tree in the heart of the park.' },
};
