# Roadmap and release checklist

## V1 (0.1.0)

Four short preschool games, 4–6 activity rounds, three parent-controlled levels, matching category selection, large tap targets and optional forgiving card-sized drag drops, local spoken instructions and adjustable speed, no timer or penalties, star celebrations, independent saved rounds, local history, and an installable offline-first PWA with parent-controlled updates.

The main interface uses light blues, mint greens, warm oranges and a sunny yellow accent. Color-recognition puzzles also introduce other colors as the level increases. Illustrations and app icons are original.

## Verification

Run `npm test`. Test suites cover deterministic generation across every level and category, unique choices and matching targets, pattern correctness, exact counts, valid transitions, wrong and repeated input, level boundaries, local state, audio voice constraints, optional pointer drag simulation, actual app event handlers, complete service-worker precache and update behavior.

### Manual device checklist (not established by automated tests)

- At phone width, test the four home buttons, two/three/four matching pieces, and the ten-object count layout; check touch size and spacing.
- Tap a piece then an outline; drag using a finger and mouse, drop on the edge of a valid card, drag outside a board, and cancel. Ensure no accidental double action or scrolling lock outside drag-enabled pieces.
- Test with keyboard and screen reader: large visible focus, named pieces/targets, live feedback, progress and optional audio.
- Test all three levels, number/letter/color categories and no-audio grown-up mode. Check all four speech rates with local voices.
- Close and reopen in the middle of each mode; verify formerly counted objects, placed pieces and settings persist.
- Install the app, open once online, relaunch offline. Update from a later build and verify no interruption to an active activity, and that local data survives.
- Use Parent settings to turn off dragging and speech, then restore them. Check reduced-motion settings.

## Possible later additions

Matching pairs and simple memory puzzles, big/small sorting, recorded or phonetic teaching sounds only if local/offline and suitable, more everyday objects, visual feedback based on observed play, optional parent-controlled mixed activity rounds.

No accounts, ads, cloud sync, recording, telemetry or automatic mastery promotion in V1.
