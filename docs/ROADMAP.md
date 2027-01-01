# Roadmap and release checklist

## V1 (0.1.0)

Four short preschool games, 4–6 activity rounds, three parent-controlled levels, matching category selection, large tap targets and optional forgiving card-sized drag drops, local spoken instructions and adjustable speed, no timer or penalties, star celebrations, independent saved rounds, local history, and an installable offline-first PWA with parent-controlled updates.

The main interface uses light blues, mint greens, warm oranges and a sunny yellow accent. Color-recognition puzzles also introduce other colors as the level increases. Illustrations and app icons are original.

## Voice prototype (0.1.1)

Local-only English voice picker, Automatic quality-label preference, refresh after device voice changes, persistent voice and pitch (0.80×–1.30×), and a longer preview. Existing speed controls and saved rounds remain compatible. Evaluate on a real iPhone before extending to companion apps; Siri availability and audible quality are not guaranteed by the Web Speech API.

## Parent reset controls (0.1.2)

Three confirmed, app-specific reset scopes: restart last-played round, clear all learning progress while preserving preferences, and restore defaults. Persist the replacement state before changing live progress; leave browser history, unrelated storage and the offline cache intact. Verify the reset experience on iPhone before porting it to companion apps.

## Verification

Run `npm test`. Test suites cover deterministic generation across every level and category, unique choices and matching targets, pattern correctness, exact counts, valid transitions, wrong and repeated input, level boundaries, local state, audio voice constraints, optional pointer drag simulation, actual app event handlers, complete service-worker precache and update behavior.

### Manual device checklist (not established by automated tests)

- At phone width, test the four home buttons, two/three/four matching pieces, and the ten-object count layout; check touch size and spacing.
- Tap a piece then an outline; drag using a finger and mouse, drop on the edge of a valid card, drag outside a board, and cancel. Ensure no accidental double action or scrolling lock outside drag-enabled pieces.
- Test with keyboard and screen reader: large visible focus, named pieces/targets, live feedback, progress and optional audio.
- Test all three levels, number/letter/color categories and no-audio grown-up mode. Check all four speech rates, voice selection and pitch at 0.80×, 1.00× and 1.30× with local voices. Compare preview and game prompts, reopen to confirm preferences, and check a downloaded voice and offline playback.
- Close and reopen in the middle of each mode; verify formerly counted objects, placed pieces and settings persist.
- Install the app, open once online, relaunch offline. Update from a later build and verify no interruption to an active activity, and that local data survives.
- Try each reset option while offline, cancel first to verify no change, and confirm the expected scope after reopening. Check that voice preferences survive a progress-only reset and default correctly after a full reset.
- Use Parent settings to turn off dragging and speech, then restore them. Check reduced-motion settings.

## Possible later additions

Matching pairs and simple memory puzzles, big/small sorting, recorded or phonetic teaching sounds only if local/offline and suitable, more everyday objects, visual feedback based on observed play, optional parent-controlled mixed activity rounds.

No accounts, ads, cloud sync, recording, telemetry or automatic mastery promotion in V1.
