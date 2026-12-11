# DAD Academy | Course Manual Template

This starter reuses the same Arabic/English lesson, practice and team-game interface. Edit the course data, not the HTML engine.

1. Make a copy of `example.json`. Replace the course slug, title and training material. Do not reuse a slug, which identifies the learner's browser-local progress.
2. Fill out the units and lessons. A lesson can have a visual flow or illustrated reveal cards, and each ends with one short poll. Add the unit review and at least one situation plus its example. Learners complete either reflection or one situation.
3. Prepare four games per unit with equivalent right and left boards, followed by the unscored drawing prompt. Board types: `sequence` (order), `match` (connect), `map` (target zones), `sort` and `circles` (grouping). Key entries are zero-based target indices, in card order. The engine runs both teams simultaneously and shows results only after both drawings are submitted. The existing color palette and touch controls are included.
4. Run `node manual-kit/build.mjs path/to/content.json new-course-slug/index.html` from the repository root. The builder will not overwrite an existing file.
5. Verify the individual flow, all team games and language toggle. Add one entry to the `courses` array in `course-manuals/index.html` only after publishing the new course. Keep the Course Manuals landing page as the share link and preserve older direct links.

Use public training examples or fictional scenarios, not identifiable employee details. The example demonstrates the format; it is not a second course in the catalog.
