# DAD Academy | Course Manual Template

This starter reuses the same Arabic/English lesson, practice and team-game interface. Edit the course data, not the HTML engine.

1. Make a copy of `example.json`. Replace the course slug, title and training material. Do not reuse a slug, which identifies the learner's browser-local progress.
2. Fill out the units and lessons. A lesson can have a visual flow or illustrated reveal cards, and each ends with one short poll. Add the unit review and at least one situation plus its example. Learners complete either reflection or one situation.
3. Prepare four games per unit with equivalent right and left boards, followed by the unscored drawing prompt. Board types: `sequence` (order), `match` (connect), `map` (target zones), `sort` and `circles` (grouping). Key entries are zero-based target indices, in card order. The engine runs both teams simultaneously and shows results only after both drawings are submitted. The existing color palette and touch controls are included.
4. Build the manual and its screen challenge together using `build-course.mjs` (below). The builder will not overwrite an existing directory.
5. Verify the individual flow, all team games and language toggle. Add one entry to the `courses` array in `course-manuals/index.html` only after publishing the new course. Keep the Course Manuals landing page as the share link and preserve older direct links.

Use public training examples or fictional scenarios, not identifiable employee details. The example demonstrates the format; it is not a second course in the catalog.

## Standard screen challenge for every new manual

Use the same screen challenge as SYNC, Lead Yourself, and Innovation in Pharma. Customize the content in a copy of a JSON file under `screen-games/`, not in the generated game HTML. Keep the alternating quiz/game flow, support for one full-width player or two/three simultaneous lanes, silent reveal, and final-only scores. Use distinct questions at comparable difficulty; one drawing prompt is shared, with one canvas per player.

1. Fill in four quiz rounds, each with three distinct player variants. The four game rounds are a scene scrubber, timed pause with a visual reveal, a two-goal control board, and an unscored sketch.
2. For a new course, use `node manual-kit/build-course.mjs my-manual.json my-screen-games.json my-course` from the repository root. The standard builder creates both pages together, adds the challenge link, and refuses to overwrite an existing course.
3. For maintenance only, `build-challenge.mjs` rebuilds an activity by itself and `build.mjs` rebuilds the manual. Keep `meta.screenChallenge` set to `"screen-challenge.html"` in manuals with the activity. Publish both pages together when updating both.
4. Verify the course links, language handoff, all player counts, simultaneous board input, no score before everyone finishes, and sizing on mobile.

When `meta.screenChallenge` is present, the main “Interactive activity” button under each unit opens this course’s shared challenge directly at player selection. The course-level challenge card remains a shortcut. The previous unit-specific boards remain accessible with `?legacyActivity=1` (or the relevant unit number). Course-specific newer challenges may reuse the same four-round question and game bank across the unit buttons; the link returns to the originating unit.

## Dar Aldawa colors

The catalog, manuals and screen games share `dad-brand.css`. Use the sampled logo navy `#092F57`, teal `#00A88F` and slate blue `#345B7C`. Use the darker action teal for small white labels on buttons (the bright logo teal is an accent). Keep semantic success/warning colors and drawing inks as needed. Deploy the CSS file with the kit and publish course pages one directory below the site root so the standard link resolves.
