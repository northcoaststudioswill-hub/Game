// The places of HIGH TIDE (Ivo). Checked against the real rock by tools/tide-places.mjs, no browser needed.
// start [x, z, yaw]; low = lowest sea, top = where it ends; buoys [x, z, sea level from which it floats free], in the order one meets them, all of them float at every higher level;
// sky = NEW gongs in the air [x, y, z] in chains about 9 m apart (the gongs of the level itself still hang there); marks [height, name] = what goes under on the way up; box = [x0, x1, z0, z1] of the water.
export const TIDE = {
  mesas: {
    start: [0,120,3.1416], low: 6.5, top: 52, box: [-66, 66, -134, 140],
    buoys: [[0,106,6.5],[-15,104,6.5],[14,100,7],[2,92,6.5],[18,88,6.5],[-26,94,6.5],[-24,84,6.5],[2,75,12.5],[-12,66,12],[9,56,12.5],[-2,56,12],[-14,48,12],[15,46,6.5],[5,42,9],[-17,32,6.5],[18,30,6.5],[33,34,6.5],[-36,34,6.5],[0,18,13.5],[17,10,6.5],[-14,4,6.5],[4,-3,6.5],[6,-13,25.5],[-2,-24,25.5],[-5,-36,24],[4,-46,25.5],[14,-54,25.5],[-12,-52,25.5],[10,-65,26],[-22,-64,26],[22,-62,25],[-10,-82,45.5],[10,-82,45.5],[0,-90,45.5],[-17,-100,45.5],[17,-100,45.5],[18,-114,45.5],[0,-121,45.5]],
    sky: [[8,16.5,58],[14,18.2,50],[16,20,42],[12,21.8,34],[4.5,23.4,27.5],[-3,25,21],[-6,26.8,13],[-3,28.6,5],[2,30.2,-2.5],[16,53,-98],[18,56,-106],[14,59,-113],[6,62,-117.5],[-2.5,64.5,-115]],
    marks: [[11,"shelf"],[12,"middle island"],[15.5,"west island"],[24.5,"garden"],[33,"crest of the dune and garden tower"],[44,"summit"],[52,"mouth of the great bell"]],
  },
};
