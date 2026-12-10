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
