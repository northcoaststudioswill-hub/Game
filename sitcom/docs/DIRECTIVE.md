# Main directive: optional gameplay systems

Saved 2026-11-28, as given. This is the standing brief for everything around the show. The backup taken before this work is in `backup/2026-11-28-pre-gameplay/`.

Live Sitcom — Optional Gameplay Systems Expansion

## 1. Project Direction

Expand our existing live, procedurally generated sitcom into a more interactive entertainment experience without compromising what we have already built.

The game should remain a living animated sitcom that generates its own dialogue, situations, interactions, comedy and storylines through our existing generation engine.

The player already exists as the couch and can intervene in the show. Preserve this identity and all existing functionality.

The overarching inspiration is the structure of South Park: a recurring, recognizable ensemble cast placed into endlessly different situations, with absurd comedy, recognizable personalities, occasional continuity and the freedom to return to normal between episodes.

Do not turn this into a traditional life simulator, resource management game or mandatory progression experience.

## 2. Preserve the Existing Experience

Before implementing anything, inspect the existing codebase and understand:

* The dialogue and narrative generation engine.
* Existing character personalities and behavioral systems.
* Scene and episode generation.
* Couch intervention mechanics.
* Existing interface and visual presentation.
* Character relationships and continuity systems.
* Save and persistence functionality.

Build upon these systems rather than replacing them.

The sitcom must remain fully functional without any of the new gameplay layers enabled.

## 3. Optional Ways to Play

The player should be able to engage with the sitcom in several ways, freely switching between them without restarting their universe.

Passive Viewing

* Watch the sitcom unfold naturally.
* No objectives, scores, currencies or management requirements.
* Allow the show to continue indefinitely.
* Provide a clean, unobstructed viewing experience.
* No penalties for inactivity.

Interactive Viewing

* Preserve the existing ability to intervene as the couch.
* Allow the player to influence conversations, situations and events.
* No requirement to earn currency or unlock existing intervention abilities.
* The player can intervene whenever they find something interesting.

Prediction and Betting

* Enable optional fictional-currency prediction markets surrounding the sitcom.
* Allow the player to make predictions while watching and interacting.

Network Management

* Enable an optional television network and production management layer.
* Allow the player to monitor the show’s performance and influence its broader creative direction.

These are complementary systems, not mutually exclusive game modes. Each optional system should have an independent toggle.

A player should be able to enable everything, disable everything, or use any combination.

## 4. Character Continuity and Memory

Maintain a permanent core ensemble cast.

Characters should not realistically age out of the show, permanently abandon their established personalities or routinely disappear from the cast.

Use a sitcom-style continuity model rather than a realistic life simulation.

Permanent Character Identity

Preserve each character’s established:

* Personality.
* Speech patterns.
* Comedic tendencies.
* Relationships.
* Beliefs and opinions.
* Recurring behavioral flaws.
* Recognizable character traits.

Selective Memory

Characters can remember significant events, embarrassing moments, rivalries, promises, secrets and previous storylines.

However, not every event needs to become a permanent psychological or behavioral change.

Organize memories into several categories:

* Scene memory: Immediate conversational context.
* Episode memory: Events relevant to the current storyline.
* Recurring memory: Events that can return as jokes or callbacks.
* Canonical memory: Particularly significant developments that deserve lasting recognition.

Allow minor events to fade naturally.

Characters should occasionally reference previous episodes in unexpected and funny ways, but the show should never become so burdened by continuity that it loses its flexibility.

The audience should be able to watch Episode 200 without needing to understand everything that happened in Episodes 1–199.

## 5. Live Prediction and Betting System

Create an optional prediction system that uses entirely fictional, non-purchasable and non-redeemable currency.

The purpose is to reward the player’s understanding of the characters, their personalities and the unfolding situation.

Dynamic Market Generation

Generate prediction opportunities directly from the current state of the sitcom.

Examples:

* Who will start the next argument?
* Will a character admit they were lying?
* Will someone leave the room angry?
* Who will become the target of the next joke?
* Will a character’s ridiculous plan succeed?
* Will someone reveal a secret?
* Will two characters temporarily become enemies?
* Will an earlier joke return before the episode ends?
* Will the current situation escalate or resolve peacefully?
* Will a particular character appear in the next scene?

These should be dynamically generated rather than repeatedly selected from a small collection of generic questions.

Prediction Categories

Support multiple prediction durations:

* Immediate conversational predictions.
* Scene-level predictions.
* Episode-level predictions.
* Multi-episode storyline predictions.
* Unusual or highly improbable outcomes.
* Multi-prediction combinations.

Dynamic Odds

Calculate fictional odds using available simulation information, including:

* Character personalities.
* Current relationships.
* Recent events.
* Emotional states.
* Established behavioral tendencies.
* Active storylines.
* Environmental circumstances.

Odds should represent estimated probabilities, not predetermined outcomes.

The prediction system must never secretly dictate what the narrative engine generates.

Outcome Verification

Every prediction must have a clearly defined resolution condition.

Use structured narrative events and simulation state to verify outcomes rather than unreliable keyword matching against dialogue alone.

Predictions should support:

* Won.
* Lost.
* Pending.
* Voided.
* Expired.

Do not offer predictions that the existing engine cannot reliably resolve.

Couch Intervention Rules

Because the player can influence the sitcom, support two distinct prediction categories.

Natural Predictions

Predict what will happen without directly influencing the relevant outcome. Material interference voids the affected prediction and returns its stake.

Manipulation Challenges

Explicitly challenge the player to produce an outcome using their couch abilities. These are rewarded for successful manipulation rather than passive prediction.

Do not disable existing couch functionality simply because a prediction is active.

Fictional Economy

Include:

* Starting currency.
* Prediction history.
* Total winnings and losses.
* Accuracy statistics.
* Biggest successful predictions.
* Optional leaderboards against simulated viewers.
* A free currency reset or replenishment option.

Running out of currency must never prevent the player from watching or interacting with the sitcom.

No real-money transactions, cash-outs or monetized wagering.

## 6. Television Network Management

Introduce an optional meta-game in which the player can oversee the sitcom as if they were managing a fictional television production.

This should exist outside the characters’ immediate reality.

The characters do not necessarily know that they are part of a television show.

Simulated Audience

Create a fictional audience with different entertainment preferences.

Audience groups might include:

* Fans of absurd comedy.
* Fans of offensive or provocative humor.
* Fans of character-driven comedy.
* Fans of chaotic situations.
* Fans of social satire.
* Fans of recurring jokes.
* Fans of emotional storylines.
* Fans of experimental episodes.

Different episodes should appeal to different audience groups.

Audience reactions should reflect what actually happened during the episode, rather than simply generating random ratings.

Show Performance

Track meaningful fictional performance metrics:

* Viewership.
* Audience retention.
* Episode ratings.
* Character popularity.
* Comedic reception.
* Storyline reception.
* Controversy.
* Audience fatigue.
* Returning viewers.
* Cult following.
* Network approval.

These metrics should evolve organically based on the show’s content.

Repeatedly relying on the same joke or storyline may cause audience fatigue. Unexpected combinations of characters or situations may become surprise successes.

Fictional Fan Community

Generate audience reactions to actual events within the show.

Include:

* Fictional social media posts.
* Fan theories.
* Episode reviews.
* Character debates.
* Complaints about storylines.
* Predictions about future episodes.
* Discussions about recurring jokes.
* Requests for particular characters or situations.

Give recurring fictional fans recognizable usernames, personalities and preferences.

The audience itself should become an entertaining secondary simulation.

Network Decisions

Allow the player to make broader creative and production decisions, such as:

* Commissioning a themed episode.
* Introducing a temporary guest character.
* Requesting more screen time for a particular cast member.
* Bringing back an old storyline.
* Introducing a new recurring location.
* Commissioning a holiday special.
* Increasing or decreasing episode length.
* Encouraging a particular comedic direction.
* Commissioning an experimental episode.
* Introducing a temporary rivalry or unusual premise.

These decisions should establish circumstances and creative direction rather than directly writing the characters’ dialogue.

The existing narrative engine remains responsible for how situations unfold.

Production Progression

The network layer can optionally reward successful episodes with:

* Additional production budget.
* New locations and sets.
* New episode formats.
* Special events.
* Temporary guest characters.
* Expanded fictional audience reach.
* Production milestones and awards.

Do not lock existing content behind these systems.

Failure Without Game Over

A poorly received episode should not end the player’s experience.

Low ratings could lead to fictional network complaints, budget pressure, angry fans or comedic production crises.

Even fictional cancellation could become a storyline, followed by a revival, a different network or an independent production.

The sitcom itself must always remain available.

## 7. Episode History and Statistics

Support both optional gameplay systems with an automatically generated episode archive.

Record:

* Episode titles.
* Brief episode summaries.
* Significant events.
* Memorable quotes.
* Recurring jokes.
* Featured characters.
* Prediction outcomes.
* Audience reactions.
* Network performance.

Allow players to browse the history of their particular sitcom universe.

Highlight unusual, memorable or particularly successful episodes.

Use this archive to support callbacks and continuity without forcing every past event into the active generation context.

## 8. Interface and Presentation

The sitcom should always occupy the central visual focus.

Do not transform the primary interface into a management dashboard filled with statistics.

Instead, integrate optional gameplay through interfaces that can be opened and dismissed.

Consider:

* A television remote-style control interface.
* A collapsible live prediction panel.
* A fictional network dashboard.
* An audience reaction feed.
* An episode guide.
* A clean fullscreen viewing mode.
* Optional notifications for interesting prediction opportunities.

The interface should feel like interacting with a television broadcast and its surrounding entertainment ecosystem.

When optional gameplay systems are disabled, remove their interface elements and notifications entirely.

Do not interrupt scenes with mandatory decisions, reward screens or intrusive pop-ups.

## 9. Technical Architecture

Preserve our existing generation engine as the central authority over what happens in the sitcom.

Build the new systems as modular extensions.

Suggested architecture:

* Existing sitcom generation engine.
* Character continuity and memory manager.
* Structured narrative event system.
* Prediction market generator.
* Prediction resolution engine.
* Fictional currency manager.
* Simulated audience engine.
* Network management system.
* Episode archive.
* Optional gameplay settings.

The prediction and audience systems should primarily observe structured narrative events.

Network decisions and couch interventions may provide inputs to the existing narrative engine, but neither should replace its decision-making.

Avoid unnecessary duplicated simulation logic, hardcoded episode scripts or separate generation systems that contradict one another.

Keep memory storage bounded and summarize older events where appropriate.

Maintain compatibility with our existing HTML/JavaScript environment and current deployment method.

## 10. Implementation Priorities

Phase One — Foundation

* Inspect and preserve existing functionality.
* Establish optional gameplay settings.
* Implement structured narrative event tracking where needed.
* Refine selective sitcom-style memory.
* Establish episode history.

Phase Two — Predictions

* Dynamic prediction generation.
* Fictional currency.
* Odds calculation.
* Reliable outcome verification.
* Couch intervention rules.
* Optional prediction interface.

Phase Three — Network Management

* Simulated audiences.
* Episode ratings and reception.
* Character popularity.
* Fictional fan reactions.
* Network decisions.
* Production progression.

Phase Four — Integration and Polish

* Connect the systems without making them dependent on one another.
* Improve interface presentation.
* Test extended passive viewing.
* Test extended interactive viewing.
* Test prediction accuracy and resolution.
* Test continuity across many episodes.
* Verify that every optional system can be disabled without damaging the core sitcom.

Final Design Philosophy

We are not building a management game with a sitcom attached.

We are building an endlessly generated sitcom that happens to have optional game systems surrounding it.

The sitcom should be entertaining even when the player does absolutely nothing.

The player can be a viewer, a mischievous couch, a predictor, a television producer or any combination of those roles.

The permanent cast, their personalities, the comedy and the unpredictability of the generated situations are the heart of the experience.

Protect that above everything else.

Do not rebuild the project from scratch. Integrate these features thoughtfully into what already exists, reuse established systems wherever possible and identify architectural conflicts before making destructive changes.
