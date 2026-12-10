/* Greybox v22's whole world on greybox 2: the training yard, the city east of it, the Shiba, the flying ocelot and the security crew.
   Start a game from it: python3 new_game.py my-world --from examples/v22-world.greybox.js */
window.GREYBOX_GAME = {
 "format": 1,
 "title": "Greybox World",
 "modules": { "yard": true, "city": true, "dog": true, "mount": true },
 "settings": {},
 "things": [
  { "type": "dog", "at": [2, 0, 3], "name": "Shiba" },
  { "type": "mount", "species": "ocelot", "at": [8, 0, 22], "yaw": -2.4, "name": "Ocelot" },
  { "type": "crew", "role": "scout", "at": [50, 0.15, 20], "route": [[50, 3], [80, 3], [80, 39], [50, 39]], "item": "baton" },
  { "type": "crew", "role": "scout", "at": [80, 0.15, -20], "route": [[50, -7], [50, -39], [80, -39], [80, -7]] },
  { "type": "crew", "role": "tech", "at": [90, 0.15, 20], "route": [[90, 3], [120, 3], [120, 39], [90, 39]] },
  { "type": "crew", "role": "tech", "at": [60, 0.15, -10], "route": [[52, -10], [78, -10]] }
 ],
 "missions": [],
 "triggers": []
};
