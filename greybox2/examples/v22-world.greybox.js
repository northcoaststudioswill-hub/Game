/* Greybox v22's whole world on greybox 2: the training yard, the city east of it, the Shiba and the flying ocelot.
   Start a game from it: python3 new_game.py my-world --from examples/v22-world.greybox.js */
window.GREYBOX_GAME = {
 "format": 1,
 "title": "Greybox World",
 "modules": { "yard": true, "city": true, "dog": true, "mount": true },
 "settings": {},
 "things": [
  { "type": "dog", "at": [2, 0, 3], "name": "Shiba" },
  { "type": "mount", "species": "ocelot", "at": [8, 0, 22], "yaw": -2.4, "name": "Ocelot" }
 ],
 "missions": [],
 "triggers": []
};
