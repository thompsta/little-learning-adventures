# Little Learning Adventures

<img src="icons/icon-192.png" alt="Little Learning Adventures icon" width="96" height="96">

A cheerful, free preschool learning app for children ages 3–4 and their grown-ups. Explore shapes, numbers, letters, colors and patterns with big touch targets, gentle feedback and short sessions.

**[Open the app](https://thompsta.github.io/little-learning-adventures/)** · [iPhone installation walkthrough](docs/INSTALL.md)

## Four ways to play

![Illustrated guide to the four preschool modes: matching three shapes, listening to a color prompt, counting three apples, and continuing a blue-green pattern.](docs/images/gameplay-guide.png)

*Original gameplay illustrations, not device screenshots. Activities and arrangements vary.*

- **🧩 Match It:** Tap a colorful piece, then its outline. Match shapes, uppercase letters, numerals and colors. Dragging is optional; the whole outline card is a drop target. You can disable dragging in parent settings and always use tap-to-match.
- **🔊 Listen & Find:** Hear a prompt and tap the matching animal, everyday object, shape, color, number or letter. No child reading is required; a grown-up can read the visible prompt when speech isn't available.
- **🍎 Count with Me:** Touch each picture once and hear the running count. Already-counted pictures cannot count twice. Higher levels add a numeral choice after counting.
- **🌈 Little Patterns:** Complete short repeating shape and color patterns. Listen to the sequence or look at it, then tap what comes next.

There are no timers, lives, typing requirements or penalties. Each completed activity earns a star. The game celebrates the end of a round without automatically moving the child to a harder level.

## Choose a comfortable level

| Level | Activities | Choices | Counting | Pattern |
| --- | ---: | ---: | --- | --- |
| Little Explorer | 4 | 2 | 1–3 | AB |
| Growing Explorer | 5 | 3 | 1–5, then find the numeral | AB, AAB |
| Big Explorer | 6 | 4 | 1–10, then find the numeral | AB, AAB, ABB, ABC |

The levels are informal practice choices, not developmental assessments. Parent settings also offer a specific matching category (mixed, shapes, numbers, letters or colors), optional dragging, local speech on/off, and four speech speeds from 0.50× to 1.00× (default 0.65×). Choose an available local voice, adjust its pitch (0.80×–1.30×), and preview it at the selected speed. Each mode remembers its own unfinished round. Completed-round counts remain on the device when levels change.

## Install on your iPhone

![Four installation steps: open Safari, tap Share, choose Add to Home Screen and enable Open as Web App if offered.](docs/images/iphone-install-guide.png)

1. Open [Little Learning Adventures](https://thompsta.github.io/little-learning-adventures/) in Safari.
2. Tap Share (in the toolbar or page menu).
3. Select **Add to Home Screen**.
4. Turn on **Open as Web App** if shown, then tap **Add**.
5. Open the new icon online once before playing offline.

[Full installation, updating and troubleshooting guide](docs/INSTALL.md).

## Try a more natural voice (v0.1.1)

1. Open **Parent settings → Touch and listening**.
2. Select a local English voice (or leave **Automatic** selected, which prefers voices labeled Enhanced or Premium when offered).
3. Try **Gentle (0.83×)** or **Normal (1.00×)** speed and pitch **1.00×**, then tap **Try audio** to hear an example.
4. On iPhone, you can try downloading an enhanced English voice in Accessibility → Read & Speak (or Spoken Content) → Voices. Reopen the app and tap **Refresh voice list**.

The web app cannot force Siri's assistant voice or guarantee which downloaded voices Safari exposes. Only voices the browser identifies as local are listed. Your choice, speed and pitch are saved locally; if the selected voice becomes unavailable, the app uses another local English voice until it returns, or shows the written instructions if none are available.

[More voice troubleshooting](docs/INSTALL.md#voice-setup-and-troubleshooting)

## Restart or reset on this device (v0.1.2)

Open the gear icon → **Parent settings → Reset progress**.

| Option | What changes | What stays |
| --- | --- | --- |
| Restart current game | Fresh round for the last played game | Other rounds, completed-round history and all preferences |
| Reset learning progress | All four saved rounds and completed-round history are cleared | Learning level, puzzle category, touch and audio preferences |
| Reset to defaults | All saved rounds, completion history and preferences are reset | Installed app and offline cache |

Each reset asks for confirmation. Restart is disabled until a game has been played; after restarting, tap **Back to play**. After a full progress or defaults reset, **Back to play** opens the home screen. The app only replaces its own local storage record, so no Safari history, other website data or installed apps need to be cleared. Resets cannot be undone.

## Updating

In Parent settings → App information, see the current version and build information. Tap **Check for updates** online; when a new version is downloaded, tap **Update now**. A ready-update notice is also shown at the end of a round or on the home screen. Updates do not automatically reload an active activity; they preserve compatible local progress. Finish current work and tap to apply when ready.

## Privacy and limitations

- No user accounts, ads, analytics, microphones, backend API or third-party runtime dependencies. No child's name or personal details are requested or embedded.
- Settings, independently resumable rounds and up to 100 completed-round records are stored in device-local browser storage. They don't sync between devices; clearing site data may erase them. Hosting-provider network logs may still exist.
- Audio relies on a device-reported **local English** speech synthesis voice; no remote voice fallback or recording. Voice availability, quality, pitch and playback speed depend on the device/browser. The written prompt and parent participation remain available without speech.
- A successful initial online load and completed service-worker cache installation are required for offline play. The real iPhone Home Screen installation, voice playback, touchscreen drag behavior and update lifecycle still require a device check.

## Run locally

Node.js 20+ is sufficient. No dependencies or build step.

```sh
npm test
npm run dev
```

Open http://localhost:4173.

## Publish on GitHub Pages

After merging the initial PR, go to [Settings → Pages](https://github.com/thompsta/little-learning-adventures/settings/pages), choose **Deploy from a branch**, select **main / (root)** and save. Wait for deployment. The [app URL](https://thompsta.github.io/little-learning-adventures/) is the intended permanent URL; it is not live until Pages is enabled and the deployment succeeds.

## Project structure

- `src/engine.js` — original learning activity catalog, deterministic seed-based rounds, validated state and transitions.
- `src/visuals.js` — exact matching silhouette shapes, numerals, letters, color swatches and picture glyphs.
- `src/app.js`, `src/styles.css`, `src/drag.js` — preschool UI, tap and optional pointer drag interactions, parent settings.
- `src/storage.js`, `src/audio.js` — validated local progress and local-only voice.
- `src/updates.js`, `src/release.js`, `sw.js` — update manager and offline cache, consistent with the companion apps.
- `tests/` — automated engine, audio, storage, drag, UI and simulated cache/update lifecycle tests.
- [Roadmap and release checks](docs/ROADMAP.md).

## More learning adventures

- [Pink & Purple Math Blocks](https://github.com/thompsta/pink-purple-math-blocks)
- [Little Reading Adventures](https://github.com/thompsta/little-reading-adventures)
- [Little Spelling Adventures](https://github.com/thompsta/little-spelling-adventures)
