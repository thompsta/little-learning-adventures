# Install Little Learning Adventures

**[Open the app](https://thompsta.github.io/little-learning-adventures/)**

![Illustrated four-step Home Screen installation guide.](images/iphone-install-guide.png)

The diagram illustrates the actions, not actual iPhone screenshots; appearance varies by iOS version.

1. Open the app URL in Safari (if using another app's built-in browser, open in Safari instead).
2. Tap Share, the square with the up arrow, in the toolbar or page menu.
3. Select Add to Home Screen. If hidden, look for Edit Actions at the bottom of the share menu.
4. Enable Open as Web App if offered, then tap Add.
5. Open the new icon while online and wait for the app to load.

<img src="../icons/icon-192.png" alt="Little Learning Adventures app icon" width="96" height="96">

Choose one of the four games. Parents can set the level, matching category, audio and optional dragging from the gear button. Try tapping first and then dragging if your child is comfortable. On supported Android browsers, the browser may offer Install or Add to Home screen; exact controls vary.

## Offline and updates

After a successful online launch, close the app, turn on Airplane Mode with Wi-Fi off, reopen, and try a game. Audio requires an available local English voice independently of the cached application. Read the prompts aloud if the voice is unavailable.

When online, use **Parent settings → App information → Check for updates**. Wait for a new version to finish downloading, and tap **Update now** from settings, home or a completed round. Saved progress remains on this device. If an update check fails, keep playing the cached version and retry online. If the new version doesn't appear, close all instances/tabs and reopen while online. Avoid clearing site data simply to update.

## Voice setup and troubleshooting

In Parent settings, turn on **Spoken instructions**. Choose a voice from the local English list, adjust **Audio speed** and **Voice pitch**, and tap **Try audio**. Start at pitch 1.00× with Gentle (0.83×) or Normal (1.00×) for a more conversational sound. Preview each combination before playing.

On iPhone, open Settings → Accessibility → Read & Speak (or Spoken Content) → Voices → English and try downloading an Enhanced or Premium voice if offered. Return to the app (close/reopen if needed) and tap **Refresh voice list**. Settings names and voice options depend on the iOS version. Only voices that Safari reports as local English speech synthesis voices appear; selecting a Siri voice in iOS does not force it to appear in the app.

Automatic prefers explicitly labeled Enhanced or Premium voices when available. If a saved voice is unavailable, another local English voice is used and the saved preference is retained. If no compatible voice is available, audio remains unavailable rather than sending text to an online speech service. Test the voice with Airplane Mode and Wi-Fi off; actual playback, pitch and speed depend on the device.

## Restart or reset without clearing browser history

Open **Parent settings → Reset progress** and choose **Restart current game** to begin a fresh round of the last played game, **Reset learning progress** to clear all rounds and completion history but keep preferences, or **Reset to defaults** to also restore original settings. Confirm the selected action, then tap Back to play. If saving is unavailable, the app reports that the reset failed and keeps its current state. No browser-wide data clearing or app reinstall is needed. Your offline cache and app version stay intact.

## Troubleshooting

- **No Add to Home Screen option:** open the app in Safari, not an embedded browser.
- **Page not found:** GitHub Pages must be configured and the deployment completed.
- **No audio:** turn on spoken instructions and try the audio preview in settings. If no local voice is reported, use the visible prompt with a grown-up.
- **Difficulty dragging:** turn off optional drag in parent settings and use tap-to-match.
- **Missing saved progress:** different browsers or devices may not share local storage. Clearing site data can erase it. No cloud sync.

## Repository owner: publish

1. Review and merge the first app PR into main.
2. Open [Settings → Pages](https://github.com/thompsta/little-learning-adventures/settings/pages).
3. Choose Deploy from a branch, main, /(root), and Save.
4. Wait for GitHub Pages deployment and open the app URL.
5. Test on iPhone Safari and from the Home Screen, including touch, local audio, saved rounds, offline play and future updates.

Future releases publish from the same branch. Bump the package version, release metadata and service-worker cache revision together, and include every runtime asset in the precache list.

References: [Apple iPhone web app guide](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios) · [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
