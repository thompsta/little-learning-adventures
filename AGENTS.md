# Repository guidance

- Preserve the parent-guided preschool routine, 4–6 activities per round, parent-controlled difficulty, encouragement rather than penalty, and large tap targets. Dragging must remain optional and forgiving.
- Use original age-appropriate assets and exact, unambiguous matching, pattern and quantity logic. Add tests for every new activity rule.
- Keep the static PWA dependency-free, offline-first and privacy-conscious. No accounts, tracking, recording, child-identifying data or remote speech fallback.
- Preserve compatible saved settings, progress and history. Do not automatically reload an active game.
- For runtime releases keep package.json, src/release.js and sw.js cache versions consistent; include runtime assets in the precache list.
- Run npm test before proposing changes; distinguish simulated from physical device checks. Maintain the illustrated README and install guide.
