// ================================================================ TERRAFORMING STATION SIX (Harbor)
// Huge machines, small interiors. Restore the relay, get through the hall's old automation to the processor core
// before Derya's crew does, read the logs for Miriam, and get back to the pad.
const TFS = { powered: false, race: 230, beats: {}, coreLost: false };
// terra: lifted to game/levels/terra.js (loaded on demand)
function tfPower() {
  TFS.powered = true; TFS.powT = G.t; TFS.relayLight.color.set(0x3fd28a); SFX.door(); SFX.rumble(2); shake(.3);
  TFS.doorB.on = false; TFS.doorOpen = true; REC.sfx('hb-power', .9); setTimeout(() => REC.sfx('hb-bigdoor', .8), 900);
  say('The relay takes. Somewhere under my feet, something very large remembers what it was for.', L('NOOR~', 'Power on the hall. Which means power on whatever\'s inside the hall.'));
  objective('Into the processor hall');
}
function tfLogs() {
  TFS.logsRead = true; HBS.hours += 60; HBS.got.push({ name: 'Station logs' }); hint('+60 h · Station logs', 3);
  say(L('MIRIAM~', 'Read them to me. Slowly.'),
    'Station Six ran for forty-one years. Every quarter the same line: air chemistry improving. Then, in the last log, a single order.',
    '"Cease operation. By vote of the Berth Council."',
    L('MIRIAM~', 'There it is. It didn\'t fail. Somebody turned it off.'),
    L('TENDER', 'Why would the Council stop the one thing that could make Harbor live?'),
    L('MIRIAM~', 'Now you\'re asking the right question. Ask it quietly.'));
}
// terra: lifted to game/levels/terra.js (loaded on demand)
// terra: lifted to game/levels/terra.js (loaded on demand)
// terra: lifted to game/levels/terra.js (loaded on demand)

