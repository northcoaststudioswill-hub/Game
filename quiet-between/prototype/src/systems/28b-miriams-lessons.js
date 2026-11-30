// ---------------------------------------------------------------- Miriam's lessons (on the tug)
// Lore Bible, the Exile: "Miriam teaches the buried history." Each time Tender comes back from a drop, Miriam has one
// lesson: the history Meridian teaches, and the part it leaves out. Each one opens a page of the Record and moves
// Miriam's trust. They stop at the Landing, where she dies. The Charter's fourth article is kept for the Landing itself.
const LESSONS = [
  { k: 'voyage', title: 'The voyage', lines: () => [
    L('MIRIAM', 'Two hundred and fourteen years, Commander. Six ships, ten thousand sleepers, fourteen hundred awake. What do they teach on the Floor?'),
    L('TENDER', 'That the Preserved crossed the dark and woke to inherit the future.'),
    L('MIRIAM', 'And who kept them alive for two hundred and fourteen years?'), L('TENDER', 'We did. The Tenders.'),
    L('MIRIAM', 'Eight generations. Each with a row of forty faces they turned and fed and washed and never heard speak. They died before arrival, every one. The textbooks give them a paragraph.'),
    'A paragraph. I had a paragraph once. Then a statue. Then a cell.'] },
  { k: 'waking', title: 'The Waking', lines: () => [
    L('MIRIAM', 'The Waking. Year one. The sleepers open their eyes, the Charter names them founders and owners, everyone cheers. You know this one.'),
    L('MIRIAM', 'Here\'s what you don\'t. There were two signings. One before departure. One on Harbor, at the Landing, the year they woke.'),
    L('TENDER', 'Why sign the same thing twice?'), L('MIRIAM', 'Exactly the right question. Hold on to it. The answer is in a building at the bottom of the sea.')] },
  { k: 'deferral', title: 'The Deferral', lines: () => [
    L('MIRIAM', 'Year thirty-one, the Drowning. The sea wall goes, thousands die, the survivors go back up to orbit. And then the Deferral: the vote never to come back down.'),
    L('MIRIAM', 'Who voted, Commander?'), L('TENDER', 'The Berth Council.'),
    L('MIRIAM', 'Ninety seats. The same ninety families who hold them now. They decided the planet was finished, and then they gave themselves the concession to sell what was left on it.'),
    'Lindqvist salvage. The concession that takes a third of every hour I make down there.'] },
  { k: 'terraforming', title: 'The stations', lines: () => [
    L('MIRIAM', 'Seventy years of terraforming. Every station failed, says the Floor. You\'ve stood in one. Did Station Six look failed to you?'),
    L('TENDER', 'It looked switched off.'),
    L('MIRIAM', 'Forty-one years of air chemistry improving, and one line from the Council. You read it. They didn\'t lose the planet. They put it down, like a book they didn\'t like the end of.')] },
  { k: 'stoppage', title: 'The Long Stoppage', lines: () => [
    L('MIRIAM', 'One more, and then the Landing will teach you the rest. Year ninety-six. The Long Stoppage.'),
    L('MIRIAM', 'The Shift stopped. Every fan crew, every rigger, every hand on the Floor. Forty days. And the Council gave them the Assembly and six Speakers to make it stop.'),
    L('TENDER', 'So the Floor won.'), L('MIRIAM', 'The Floor got a seat in the room. The room was still theirs. Remember the difference. You\'re going to need it.'),
    'She says it like someone handing over a tool. Carefully. Grip first.'] },
];
function lessonsGiven() { return (SAVE.lessons || 0); }
function lessonReady() { const drops = Object.values(SAVE.drops || {}).reduce((a, b) => a + b, 0) + (SAVE.runs || 0); return !SAVE.landing && lessonsGiven() < LESSONS.length && lessonsGiven() < drops && (SAVE.lessonAt || -1) !== drops; }
function giveLesson() {
  const i = lessonsGiven(), ls = LESSONS[i]; if (!ls) return; const drops = Object.values(SAVE.drops || {}).reduce((a, b) => a + b, 0) + (SAVE.runs || 0);
  SAVE.lessons = i + 1; SAVE.lessonAt = drops; if (i % 2 === 1) SAVE.loyal.miriam = (SAVE.loyal.miriam || 0) + 1; saveGame();
  G.input = false; flushStale(0);
  say(...ls.lines(), { fn: () => { G.input = true; learn(ls.k); hint(`Miriam's lesson ${i + 1} of ${LESSONS.length}: ${ls.title}`, 4); } });
}
if (TG) USES.push({ id: 'lesson', get x() { return -2.6; }, get z() { return -5.2; }, r: 1.4, label: () => `${KEY.use}: Miriam has a lesson · ${LESSONS[lessonsGiven()].title}`, can: () => lessonReady() && !G.panelOpen, use: giveLesson });
