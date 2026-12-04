# The original brief (verbatim)

This is the master prompt HOLLOWKIN was built from, exactly as the project owner sent it on
2026-12-04 (05:23 UTC), at the start of the first session. Nothing below the line has been edited.
How the build measures up against it: `DESIGN.md` §14. Every later instruction: `PROMPTS.md`.

---

HOLLOWKIN

Master Game Development Prompt

1. Project vision

Develop an original, fully 3D, third-person alien civilization simulator using Three.js.

The game combines:

* Red Faction’s destructible and deformable environments.
* RimWorld’s autonomous population, job systems, individual personalities and emergent storytelling.
* The interconnected underground architecture of an ant colony.
* The physical exploration and character control of a third-person adventure game.
* Speculative alien biology, evolutionary development and collective consciousness.

This is not an ant simulator, a human colony simulator with alien skins, or a traditional real-time strategy game.

The player exists within a developing alien civilization and can inhabit any member of its population. Every individual continues living, working, developing and interacting when not directly controlled.

The primary gameplay experience must be third-person. Colony management is a complementary perspective, not the default experience.

The central fantasy is physically participating in the construction, survival, discovery and evolution of an entirely unfamiliar civilization.

2. Technical requirements

* Use Three.js for the 3D environment, creatures, lighting, animation and rendering.
* Do not require Unity, Unreal, Godot or another external game engine.
* Build a modular, extensible codebase.
* Support desktop, Xbox-style controllers and mobile touchscreen controls.
* Include configurable graphics settings.
* Support persistent save files.
* Separate simulation logic from rendering and player input.
* Design the architecture for future population growth and larger underground networks.
* Prioritize actual functioning systems over decorative mockups.

Do not treat browser-based development as an excuse for primitive graphics.

The unusual setting and nonhuman characters have been deliberately selected to maximize visual quality within Three.js’s practical limitations.

3. Visual identity and art direction

Create a visually distinctive, polished science-fiction world with organic and biomechanical influences.

The target is a high-quality stylized 3D game, not photorealism.

Use:

* Smooth, sculpted organic geometry.
* Layered creature exoskeletons.
* Translucent membranes.
* Bioluminescent internal organs.
* Rich mineral deposits.
* Wet, reflective cavern surfaces.
* Organic architectural growth.
* Dramatic localized lighting.
* Atmospheric particles and suspended spores.
* Subtle environmental fog.
* Contrasting warm and cool light sources.
* Carefully composed environmental landmarks.
* Selective bloom and contact shadows where performance permits.

The environment should feel ancient, mysterious, beautiful, uncomfortable and alive.

Avoid:

* Minecraft-style block terrain.
* Generic low-poly geometric creatures.
* Humanoid characters.
* Primitive capsule bodies with cylinders attached as legs.
* Excessive neon lighting that obscures environmental detail.
* Randomly scattered decorative objects without environmental logic.
* Flat, empty tunnels with repetitive textures.
* Generic management-game interfaces.

The underground setting should provide controlled sightlines and opportunities to concentrate visual detail around the player.

Establish the visual identity during the initial vertical slice. Do not postpone all meaningful graphical work until later.

4. Design an original alien species

Begin with one coherent alien species that can develop multiple biological specializations.

The species should exist somewhere between an organic organism and a self-organizing biological machine.

It should not closely resemble an existing Earth animal.

Potential anatomical characteristics include:

* Segmented protective shells.
* Four to eight articulated locomotion appendages.
* Specialized sensory organs instead of recognizable human faces.
* Flexible abdominal structures.
* Internal luminous organs.
* Manipulation appendages.
* Expandable storage cavities.
* Biological communication membranes.
* Specialized excavation structures.

Create an anatomy that makes sense for underground movement, material manipulation, communication and construction.

The species should be immediately recognizable through its silhouette.

Develop variations through shared anatomical foundations rather than creating unrelated creatures for every job.

Individuals should differ in:

* Body proportions.
* Shell patterns.
* Coloration.
* Size.
* Age.
* Biological adaptations.
* Injuries.
* Sensory capabilities.
* Movement characteristics.

5. Creature skeletons and animation

Creature quality is a foundational priority.

Develop a reusable, articulated nonhuman skeleton system with meaningful joints and independent appendage control.

Implement:

* Procedural locomotion.
* Inverse-kinematics foot placement.
* Surface-aware body orientation.
* Animation blending.
* Acceleration and deceleration.
* Body weight shifting.
* Turning animations.
* Anticipation and recovery.
* Independent sensory organ movement.
* Breathing or biological pulsation.
* Context-sensitive idle behavior.

Create distinct animations for:

* Walking.
* Running.
* Excavating.
* Climbing.
* Gathering.
* Carrying materials.
* Constructing.
* Communicating.
* Feeding.
* Regenerating.
* Fighting.
* Being injured.
* Dying.

Creatures must visibly interact with the physical environment.

Their appendages should contact surfaces correctly. Their bodies should respond to slopes, obstacles and changes in terrain.

Avoid sliding, floating, rigid rotation and synchronized repetitive limb movements.

Eventually support traversal across walls and ceilings, but validate stable ground locomotion and navigation before expanding into unrestricted surface traversal.

6. Third-person gameplay

The player can directly inhabit any living member of the colony.

Implement a polished third-person camera with:

* Smooth following.
* Adjustable distance.
* Collision avoidance.
* Camera rotation.
* Contextual adjustments in narrow tunnels.
* Comfortable movement through enclosed spaces.

Directly controlled creatures should be able to:

* Explore.
* Excavate.
* Gather materials.
* Transport resources.
* Construct structures.
* Interact with other creatures.
* Communicate.
* Defend themselves.
* Investigate discoveries.
* Perform specialized biological abilities.

Switching between creatures should be seamless.

When the player leaves a creature, that creature immediately resumes autonomous simulation.

There is no permanent protagonist.

Every member of the population is a potential playable character.

Death should be permanent for the individual, but gameplay continues through the surviving population.

The player should be capable of spending an entire session in third-person without constantly returning to the management interface.

7. Deformable underground terrain

This is one of the most important systems in the game.

The underground environment must be genuinely excavatable and physically modifiable.

Investigate a chunked volumetric density field, signed-distance field or similar terrain representation with smooth surface extraction through marching cubes, surface nets or another suitable technique.

The internal terrain representation may use voxels, but the visible environment must not look voxel-based.

Implement actual terrain modification, not simply spawning predetermined tunnel pieces.

The player and autonomous creatures should be able to:

* Excavate in arbitrary directions.
* Enlarge chambers.
* Create connecting passages.
* Dig downward and upward.
* Expose buried resources.
* Break into existing natural caverns.
* Remove terrain around structures.
* Seal passages.
* Deposit or grow new material.
* Create ramps and navigable slopes.

Terrain changes must update:

* Visible geometry.
* Collision.
* Resource availability.
* Navigation.
* Environmental connectivity.
* Save data.

Rebuild only affected chunks where possible.

Avoid regenerating the entire world after every excavation action.

Design toward future support for structural instability, flooding, pressure, ventilation and geological events.

Do not implement visually convincing excavation that has no corresponding physical or simulation changes.

8. Colony management perspective

Create a secondary management perspective that allows the player to inspect the underground network from outside.

This should resemble an interactive three-dimensional geological cross-section rather than a flat strategy map.

Include:

* Rotatable underground network visualization.
* Adjustable terrain clipping planes.
* Depth-layer selection.
* Transparent terrain viewing.
* Individual creature selection.
* Job designation.
* Excavation planning.
* Resource overlays.
* Environmental overlays.
* Chamber inspection.
* Population statistics.
* Biological network visualization.

Allow the player to designate tunnels, chambers and construction areas directly within the 3D world.

Autonomous creatures should interpret these designations and physically perform the work.

The player can return to third-person and personally assist with any project.

Both perspectives must operate on the same continuous simulation.

9. Alien needs and civilization systems

Do not copy human survival requirements and simply rename them.

Design needs around the species’ actual fictional biology.

Potential needs include:

Metabolic charge
Energy acquired through minerals, microorganisms or chemical reactions.

Membrane saturation
Maintaining appropriate internal fluid and chemical balance.

Neural coherence
Maintaining connection to the collective consciousness.

Sensory resonance
Experiencing particular vibrations, frequencies or environmental stimuli.

Regenerative stability
Repairing biological damage and maintaining shell integrity.

Genetic integrity
Preventing harmful mutations or uncontrolled biological deterioration.

Cognitive differentiation
Maintaining a healthy balance between individual identity and collective consciousness.

These systems should influence behavior, physical appearance, capabilities and relationships.

Develop unusual resources with actual mechanical properties rather than arbitrary currencies.

Possible resources:

* Conductive mineral deposits.
* Nutrient-bearing fluids.
* Living substrate.
* Structural secretions.
* Memory crystals.
* Resonant compounds.
* Biological catalysts.
* Foreign genetic material.

10. Living architecture

Structures should be grown, secreted, assembled or cultivated rather than built like human houses.

The civilization’s infrastructure should reflect its biology.

Potential structures include:

* Nutrient synthesis organs.
* Regeneration chambers.
* Neural relay nodes.
* Incubation membranes.
* Mineral digestion organs.
* Memory repositories.
* Structural reinforcement growths.
* Fluid circulation networks.
* Environmental filtration organs.
* Sensory amplification chambers.
* Defensive membranes.
* Genetic adaptation chambers.

Buildings should visually develop through stages.

A creature might excavate a chamber, deposit biological substrate and cultivate a structure until it becomes functional.

Some structures should require maintenance, nourishment or connection to other biological systems.

Eventually allow structures to become diseased, mutate, deteriorate or develop unexpected capabilities.

Architecture should integrate into the terrain instead of resembling objects placed on a flat floor.

11. Autonomous population simulation

Every creature must exist as a persistent individual with its own simulation state.

Track:

* Identity.
* Age.
* Biological specialization.
* Health.
* Injuries.
* Needs.
* Traits.
* Skills.
* Relationships.
* Memories.
* Current task.
* Personal preferences.
* Behavioral tendencies.
* Genetic characteristics.
* Connection to the collective.

Implement a utility-based decision system or similarly extensible AI architecture.

Creatures should evaluate:

* Personal needs.
* Available work.
* Environmental threats.
* Colony priorities.
* Nearby resources.
* Individual preferences.
* Social relationships.
* Physical capabilities.

Creatures should not simply wait for player commands.

They should independently seek resources, communicate, perform work, investigate abnormalities, recover from injuries and respond to environmental changes.

Allow individuals to occasionally behave unexpectedly for understandable simulation-driven reasons.

The goal is for players to become attached to particular creatures through their actions and histories rather than scripted character dialogue.

12. Jobs and biological specialization

Create a flexible job system.

Initial specializations:

Excavators
Remove terrain and process geological material.

Carriers
Transport resources using specialized biological storage organs.

Weavers
Construct and maintain biological infrastructure.

Cultivators
Maintain incubation chambers, nutrient systems and living structures.

Sentinels
Protect the population and investigate threats.

Interpreters
Analyze unfamiliar signals, organisms and discoveries.

Do not make these rigid character classes.

Individuals should be capable of learning different jobs, while their physical adaptations influence efficiency.

Implement:

* Job priorities.
* Task reservations.
* Resource reservations.
* Task interruption.
* Emergency reassignment.
* Job progress.
* Failure recovery.
* Pathfinding.
* Autonomous task selection.

Every job should have a visible physical representation in the world.

If a creature is transporting resources, those resources should physically travel with it.

If a creature is constructing a structure, the structure should visibly develop.

13. Collective consciousness

Develop a simulated neural network connecting members of the civilization.

The population should exist along a spectrum between individual consciousness and collective intelligence.

High synchronization may provide:

* Efficient coordination.
* Shared knowledge.
* Faster task assignment.
* Collective learning.
* Reduced interpersonal conflict.

However, it may also introduce:

* Shared psychological disturbances.
* Reduced individual experimentation.
* Dependence on neural infrastructure.
* Cascading failures.
* Collective vulnerability to unknown signals.

Low synchronization may provide:

* Independent discoveries.
* Individual creativity.
* Behavioral diversity.
* Resistance to collective disturbances.

However, it may also produce:

* Disagreements.
* Competing priorities.
* Fragmentation.
* Independent colonies.
* Conflicting interpretations of discoveries.

Represent the network through physical structures, creature proximity, communication range and biological connectivity.

Do not reduce this entire system to a single arbitrary happiness meter.

Allow isolated creatures to experience different information, beliefs and memories from the main colony.

14. Alien social relationships

Avoid directly copying human relationships, marriage, friendships and conventional social hierarchies.

Develop social behavior based on the species’ biology.

Possible relationship types:

* Shared neural resonance.
* Genetic compatibility.
* Memory inheritance.
* Protective attachment.
* Nutrient dependency.
* Cognitive rivalry.
* Synchronized development.
* Mutual sensory stimulation.
* Biological incompatibility.
* Collective rejection.

Creatures should remember significant interactions.

Their relationships should influence job preferences, cooperation, risk-taking and behavior.

A creature might repeatedly seek another individual’s presence because their neural patterns stabilize one another.

Another might avoid a particular individual because it experiences disturbing memories through their connection.

Make the civilization feel socially complex without making it behave like humans in costumes.

15. Reproduction and evolution

Population growth should emerge through alien biological processes.

Develop a coherent reproductive system involving incubation, budding, genetic exchange or another original mechanism.

Offspring should inherit combinations of biological and behavioral characteristics.

Eventually support:

* Genetic inheritance.
* Environmental adaptation.
* Mutation.
* Specialized castes.
* Physical evolution.
* Inherited memories.
* Biological divergence.
* Competing evolutionary branches.

The colony’s environment and decisions should influence what future generations become.

A civilization that lives near radioactive minerals might develop different adaptations from one that inhabits flooded fungal caverns.

Avoid a conventional technology tree as the sole progression system.

Progression should emerge through biological discovery, adaptation, experimentation and environmental interaction.

16. The underground world

Create a subterranean environment that feels like an unexplored planet beneath the planet.

Potential biomes:

* Dense mineral formations.
* Luminous fungal forests.
* Subterranean oceans.
* Fossilized biological structures.
* Geothermal chambers.
* Electrically charged crystal networks.
* Ancient biomechanical ruins.
* Parasitic growth regions.
* Vast empty caverns.
* Environments with unfamiliar gravitational or sensory properties.

The world should contain meaningful geological and biological variation.

Natural caverns should have recognizable shapes, landmarks and environmental logic.

Avoid generating endless identical corridors.

Exploration should be rewarding even when the player is not collecting resources.

Include mysteries that cannot immediately be explained.

17. Emergent storyteller

Implement a storyteller system inspired by RimWorld.

The storyteller must monitor the actual state of the simulation and introduce events based on:

* Population size.
* Available resources.
* Recent discoveries.
* Colony stability.
* Injuries and deaths.
* Environmental conditions.
* Genetic development.
* Collective synchronization.
* Individual relationships.
* Recent periods of hardship or prosperity.

Develop an event framework capable of creating both positive and negative developments.

Potential storyteller personalities:

The Deep
Slow-paced exploration, environmental mysteries and ancient discoveries.

The Hunger
Resource competition, predators and biological survival.

The Signal
Neural abnormalities, mutations and unfamiliar transmissions.

The Architect
Civilization development, internal conflict and unexpected breakthroughs.

The Unknowable
Unpredictable combinations of all event categories.

Example events:

* An excavator discovers an enormous dormant organism.
* A newborn inherits memories from an unknown source.
* A neural relay begins transmitting unfamiliar information.
* A group of creatures disconnects from the collective.
* A living structure develops an unexpected biological function.
* A mineral deposit changes the behavior of nearby individuals.
* An underground ecosystem begins invading the colony.
* A deceased creature’s memories continue appearing within the network.
* A previously hostile organism begins cooperating with the population.

Events should interact with existing systems and create lasting consequences.

Avoid events that are simply text notifications followed by arbitrary resource penalties.

Maintain a persistent colony chronicle documenting significant discoveries, births, deaths, relationships and historical developments.

18. Narrative direction

The civilization begins with little knowledge of itself.

Do not immediately explain:

* Where the species came from.
* Whether it evolved naturally or was engineered.
* Why it possesses collective consciousness.
* What exists on the surface.
* Whether other civilizations exist.
* Whether its memories are trustworthy.

Allow narrative discoveries to emerge through exploration, biological development and interaction with the world.

The atmosphere should combine wonder, existential science fiction, biological mystery and occasional horror.

The civilization itself is the protagonist.

The player is responsible for shaping what it becomes, not completing a predetermined heroic journey.

19. User interface and presentation

Develop a cohesive interface inspired by the species’ sensory and biological systems.

The third-person HUD should remain relatively minimal.

Display relevant information through:

* Biological status indicators.
* Contextual interactions.
* Creature identity.
* Current activity.
* Nearby neural signals.
* Environmental conditions.

The management interface can provide deeper information, including individual histories, job priorities and colony statistics.

Include:

* A polished main menu.
* New civilization setup.
* Save and load.
* Graphics settings.
* Control settings.
* Population overview.
* Individual creature inspection.
* Colony chronicle.
* Storyteller selection.
* Contextual tutorials.

Avoid filling the screen with generic panels and unnecessary permanent HUD elements.

20. Audio direction

Develop an atmospheric alien soundscape.

Use:

* Subterranean echoes.
* Organic clicking and pulsing.
* Mineral resonance.
* Fluid movement.
* Distant geological disturbances.
* Creature-specific communication sounds.
* Biological machinery.
* Excavation sounds appropriate to different materials.

Creatures should not speak conventional human languages.

Communication can be represented through sound, light, vibration, posture and translated contextual information.

Music should be atmospheric, mysterious and occasionally beautiful rather than constantly threatening.

21. Performance architecture

Design for browser-based performance from the beginning.

Use appropriate techniques such as:

* Chunked terrain.
* Spatial partitioning.
* Frustum culling.
* Instanced rendering.
* Object pooling.
* Level-of-detail systems.
* Localized lighting.
* Limited shadow-casting lights.
* Simulation update scheduling.
* Distance-based animation complexity.
* Incremental navigation updates.
* Web workers where appropriate.

Nearby creatures should receive detailed animation and interaction updates.

Distant creatures should remain meaningfully simulated without requiring full rendering or expensive per-frame calculations.

Do not sacrifice simulation persistence simply because an individual is outside the camera’s view.

Include a developer performance overlay showing frame rate, terrain chunks, population, active jobs, navigation updates and relevant rendering statistics.

22. Initial vertical slice

Build a small but polished playable experience before expanding into the complete civilization simulator.

The first vertical slice should include:

* One original alien species.
* Six persistent autonomous creatures.
* Three meaningful anatomical variations.
* High-quality articulated creature models.
* A polished third-person controller.
* Creature switching.
* Smooth, deformable 3D terrain.
* Actual terrain collision updates.
* Autonomous navigation through excavated passages.
* Three visually distinct underground environments.
* Excavation, gathering, carrying and construction jobs.
* Four functional living structures.
* Four meaningful biological needs.
* A basic collective consciousness system.
* A functional underground management viewer.
* One storyteller with several simulation-driven events.
* Persistent creature identities and histories.
* Save and load functionality.
* Mobile, keyboard and controller input.

The opening scenario should begin with a small population awakening in a natural cavern with limited resources and an unfamiliar signal originating somewhere beyond the surrounding rock.

The player should be able to establish a functioning settlement, excavate toward the signal, discover something unusual and experience at least one meaningful storyteller event.

Target a compelling 20–40 minute initial gameplay experience with replayable simulation behavior.

23. Development order

Prioritize development in this order:

Phase 1 — Physical foundations

* Creature anatomy and skeleton.
* Third-person movement and camera.
* Smooth terrain rendering.
* Actual excavation.
* Collision updates.
* Navigation through modified terrain.

Phase 2 — Living population

* Autonomous creatures.
* Individual identities.
* Needs.
* Jobs.
* Resource transportation.
* Creature switching.

Phase 3 — Civilization

* Living structures.
* Construction.
* Colony management perspective.
* Resource circulation.
* Collective consciousness.

Phase 4 — Emergence

* Relationships.
* Memories.
* Storyteller.
* Discoveries.
* Persistent consequences.
* Colony chronicle.

Phase 5 — Presentation and validation

* Environmental art direction.
* Animation refinement.
* Audio.
* Menus.
* Mobile optimization.
* Controller support.
* Persistence testing.

Visual quality should receive attention throughout all phases, not exclusively during Phase 5.

24. Acceptance criteria

Before considering the initial build successful, demonstrate that:

1. The player can excavate a completely new passage and physically walk through it.
2. Autonomous creatures can recognize and navigate that new passage.
3. The player can designate a chamber and watch creatures physically excavate it.
4. Resources are transported through the actual tunnel network.
5. Structures visibly develop and perform real simulation functions.
6. Switching creatures preserves the previous creature’s autonomous behavior.
7. Creatures respond independently to biological needs.
8. A storyteller event changes the ongoing simulation in a meaningful way.
9. Saving and loading preserves modified terrain, population state and construction progress.
10. Creature movement looks organic and physically grounded.
11. The game is playable primarily in third-person.
12. The environment has a recognizable, cohesive visual identity.
13. The game runs acceptably on its intended hardware, including a reduced-quality mobile configuration.

25. Final development instructions

Take ownership of the creative and technical implementation.

Make coherent decisions rather than waiting for approval on every minor detail.

Do not attempt to implement every future feature superficially. Build fewer systems with genuine depth and functional connections.

Do not replace difficult technical requirements with visual illusions without explicitly identifying the limitation.

If a particular feature is impractical, document the technical reason and propose an alternative that preserves the intended gameplay.

Do not create a generic colony simulator and then add an alien theme.

The biology, environment, architecture, movement, social behavior, economy and narrative must all reinforce the same unfamiliar civilization.

Begin by establishing the technical architecture and implementing the playable vertical slice.

Maintain documentation covering:

* World and species design.
* Simulation architecture.
* Terrain architecture.
* Creature anatomy and animation.
* Job system.
* Storyteller framework.
* Performance limitations.
* Implemented features.
* Known issues.
* Future development roadmap.

The finished experience should feel like discovering and inhabiting an entirely new form of life.

You are not building a colony for the creatures. You are one of the creatures building a civilization.
