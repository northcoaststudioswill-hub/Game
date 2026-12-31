/* PEOPLE: bodies, faces, hands, clothes and how they move. Owner: character artist and animator.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT
     people.makeFigure(spec, id)        a Figure, not yet anywhere. spec is the "spec" of a content/cast file:
                                          { height, build, coat, hat, scarf, mark, stance, tone, ... } The artist may add to it; nobody else reads it
     people.make(castId, layer, at)     the usual way: makes the cast's figure, puts it in a layer ('tonight') at a mark's name or [x,y,z,yaw], keeps it moving
     people.addPose(name, { channel: number })   a still pose from data. content/poses/<name>.json does the same. The channels are in poses.js
     people.get(id), people.all(), people.remove(id), people.clear(layer)
   A Figure is
     f.root           THREE.Group whose origin is on the ground between the feet, facing +z at yaw 0
     f.mover          the Mover that places it (x y z yaw). Set those, or f.place(x, y, z, yaw) to jump
     f.height, f.spec, f.id
     f.pose(name, { over: seconds, hold: seconds, then: name })   'idle' 'walk' 'run' ... People.POSES lists them. An unknown name is an error
     f.speed          metres a second over the ground: feet keep step with it. The owner of the body (player, fight, a routine) sets it
     f.lookAt(target | null)            { x, y, z } or another Figure: eyes first, then head, then chest. null looks ahead
     f.hands(name)    'still' 'work' 'cup' 'pockets' 'open' 'point' 'watch' 'umbrella' 'none'. Still is fear
     f.speak(level 0..1 | null)         the mouth. Talk calls it every step while a line is being said
     f.freeze(on)     stops dead, mid-gesture: that minute. He becomes one still shape, cheap to draw; hang things on him first
     f.silhouette(on) the whole figure flat black. Everybody a player must tell apart has to be recognisable like this
     f.joint(name)    'hips' 'chest' 'head' 'handL' 'handR' 'footL' 'footR': an Object3D to hang something on
     f.dispose()
   Dez (id "dez"): his root has userData.noReflection = true and the layer bit NO_MIRROR. Always. Whatever is hung on him gets it as well (f.hang(joint, object)).
   Also people.overlap(a, b)  0..1, how much of two outlines is shared at the same height. The test holds every "key" person in the cast under 0.86
   Emits: people.step(figure, 'walk' | 'run')    a foot comes down. The sound department listens
   Saves nothing: whoever places a person places them again.
   The bodies: core/ is the skeleton, the poses and Dez; cast/ is everybody else. More of what a figure can be asked is at the top of core/install.js. */
import { install as core } from './core/install.js'; import { overlap } from './outline.js'; import { castFigure, castLoad } from './cast/index.js';
export const install = game => core(game, overlap, { cast: castFigure, load: castLoad });
