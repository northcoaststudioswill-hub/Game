// UNQUIET: Saltwire's songs, as the Static know them. Original lyrics written for the game.
// Torn lyric sheets turn up in Halcyon, two to a district; the Static spray single lines on the walls.

export const SONGS_L = {
  silence: 'Stalking Silence',
  hums: 'Everybody Hums',
  porcelain: 'Porcelain',
  reach: 'Salt Reach'
};

// each page is one verse. d: the district it turns up in
export const PAGES = [
  { id: 'l1', song: 'silence', d: 1, part: 'verse one', lines: [
    "They don't run, they just keep coming,",
    'quiet feet on quiet stone.',
    "Every window's shut, every mouth is sewn,",
    "but I can hear my heartbeat, so I'm not alone."] },
  { id: 'l2', song: 'hums', d: 1, part: 'chorus', lines: [
    'Everybody hums around here,',
    'same note, same street, same year.',
    'Nobody sings and nobody screams;',
    'the Cantors tuned us in our sleep.'] },
  { id: 'l3', song: 'silence', d: 2, part: 'chorus', lines: [
    "Silence has a shadow and it's walking where I walk.",
    'If I stop to catch my breath, the city starts to talk,',
    'and it only knows one word, and the word is hush.',
    "So I'm loud, I'm loud, I'm loud enough."] },
  { id: 'l4', song: 'porcelain', d: 2, part: 'verse one', lines: [
    'They glazed my hands to keep them still,',
    'white to the wrist and cold to the will.',
    "Don't put me somewhere pretty on a shelf;",
    "I'd rather break than be somebody else."] },
  { id: 'l5', song: 'hums', d: 3, part: 'verse two', lines: [
    'I hummed it wrong on purpose once',
    'and felt the whole street turn to look.',
    'A bell rang out for every face,',
    'and every face went back to its place.'] },
  { id: 'l6', song: 'porcelain', d: 3, part: 'chorus', lines: [
    "You can crack me, but you can't keep me.",
    'Every fracture lets the noise back in.',
    "You can ring me, but you can't reach me.",
    "I'm a hairline running through your hymn."] },
  { id: 'l7', song: 'silence', d: 4, part: 'bridge', lines: [
    'The walls have ears and the ears have names,',
    'and the names were people once.',
    "I'll say them out loud on the way to the gate,",
    'every one, every one.'] },
  { id: 'l8', song: 'reach', d: 4, part: 'last verse', lines: [
    'Leave a little room by the fire',
    'for the ones still walking in the dark.',
    'Salt on my boots and wire in my hands,',
    "and the quiet ends where the Saltreach starts."] }
];

// lines the Static sprayed on the walls, by district (5: the gate)
export const TAGS = [null,
  ['STAY LOUD', 'I CAN HEAR MY HEARTBEAT', 'HUM IT WRONG', 'NOT ALONE'],
  ['DASH THE POOLS', "I'M LOUD ENOUGH", 'THE WORD IS HUSH', 'BREAK NOT GLAZE'],
  ['LET IT RING ON THEM', 'EVERY FACE HAS A NAME', 'CRACK ME', 'WRONG NOTE'],
  ['THE EARS HAVE NAMES', 'SAY THEM OUT LOUD', 'HAIRLINE', 'NOISE GETS IN'],
  ['YOU CANT KEEP ME', 'THE QUIET ENDS HERE']
];
