# SmileTalk store apps

The App Store and Google Play versions of SmileTalk. They bundle the same offline web app that lives in the repo root, so there is one app to keep up to date.

- `build-www.mjs` copies the web app into `www/`, drops the service worker, adds `native.js`, and recomputes the CSP script hashes.
- `native.js` runs only inside the store apps: device text-to-speech on Android (its web view has no speech), the share sheet for "Save board file", in-app policy pages, and hides printing.
- `android/`, `ios/` are Capacitor 9 projects. App ID: `io.github.josephsloan27.smiletalk`.
- `assets/` holds the icon and splash sources (`npx capacitor-assets generate`).

## Build
Builds run on GitHub Actions (`.github/workflows/android.yml`, `ios.yml`) on every change to the app.

Local: Node 24+, then `cd native && npm ci && node build-www.mjs && npx cap sync`.

## Secrets (repository settings > Secrets and variables > Actions)
- Android signing: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. Without them the store bundle is unsigned.
- iOS upload: `ASC_KEY_P8`, `ASC_KEY_ID`, `ASC_ISSUER_ID` (App Store Connect API key, Admin), `APPLE_TEAM_ID`. Without them the iOS job only does a simulator build. Run the workflow by hand to send a build to TestFlight.
