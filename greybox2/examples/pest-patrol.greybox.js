/* A small example game that uses the kits together: health, enemies, the economy, quests, the side panel. The goal-playing
   bot plays it in the tests (node tests/play_game.js examples/pest-patrol.greybox.js). */
window.GREYBOX_GAME = {
 "format": 1, "title": "Pest Patrol",
 "modules": { "health": true, "sidepanel": true },
 "health": { "players": 100, "respawn": 2 },
 "economy": { "currency": "Coins", "start": 0 },
 "things": [
  { "type": "checkpoint", "at": [0, 0, 0], "id": "start" },
  { "type": "box", "at": [0, 0, -8], "size": [10, 2, 1] },
  { "type": "box", "at": [-8, 0, 6], "size": [1, 2, 8] },
  { "type": "enemy", "kind": "biter", "at": [3, 0, -14] },
  { "type": "enemy", "kind": "biter", "at": [-3, 0, -15] },
  { "type": "enemy", "kind": "grunt", "at": [12, 0, -12] },
  { "type": "pickup", "what": "coin", "at": [5, 0, 4], "n": 4 },
  { "type": "pickup", "what": "coin", "at": [-5, 0, 10], "n": 4 },
  { "type": "pickup", "what": "coin", "at": [10, 0, 10], "n": 4 },
  { "type": "pickup", "what": "herb", "at": [-12, 0, 2], "n": 1 },
  { "type": "pickup", "what": "herb", "at": [-12, 0, 12], "n": 1 },
  { "type": "shop", "at": [14, 0, 0], "yaw": -1.5708, "name": "Market", "sells": ["potion", "bat"] },
  { "type": "workbench", "at": [-14, 0, -4], "yaw": 1.5708 }
 ],
 "quests": [
  { "id": "pests", "title": "Pest control", "goals": [ { "defeat": "biter", "n": 2 }, { "collect": "coin", "n": 10 } ], "reward": { "money": 10 } },
  { "id": "kit", "title": "Get kitted out", "after": "pests", "goals": [ { "buy": "potion" }, { "craft": "potion" }, { "reach": [0, 0, 18], "radius": 2.5 } ] }
 ],
 "achievements": [ { "id": "first", "title": "First pest", "when": { "stat": "defeated", "n": 1 } } ],
 "missions": [], "triggers": []
};
