# American Pong Mobile

The ultimate patriotic paddle experience — a deep mobile build of [American Pong](https://github.com/buhlaustin/AmericanPong), packaged for Android.

## Features

- **4 Game Modes**: Classic, Arcade (power-ups), Survival, and 12-level Campaign
- **5 Difficulty Levels**: Rookie through Legend — Rookie & Easy are tuned to be highly winnable
- **7 Power-Ups**: Big Paddle, Speed Boost, Slow-Mo, Magnet, Shield, Fireball, Ghost Ball
- **Mobile-First Controls**: Touch-drag paddle on the left half of the screen
- **Juice**: Particle effects, screen shake, ball trails, combo system, haptic feedback
- **Progression**: Stats, streaks, achievements, and campaign boss levels
- **Audio**: Procedural sound effects via Web Audio API

## Quick Start (Web)

```bash
npm install
npm run dev
```

## Build APK (local debug)

```bash
npm install
npm run android:build
```

The debug APK is saved to `public/AmericanPong.apk`.

## Google Play (AAB)

Play Store releases use a signed **Android App Bundle** built in GitHub Actions (same pattern as CBBDynasty):

1. Add upload-keystore secrets to the repo (see [`docs/ANDROID_RELEASE_CI.md`](docs/ANDROID_RELEASE_CI.md)).
2. Run **Actions → Android release bundle (AAB)** on `main`.
3. Download **app-release-aab** from the workflow run and upload to Play Console.

Local bundle (debug-signed without secrets):

```bash
npm run android:release
# Output: android/app/build/outputs/bundle/release/*.aab
```

## Android native polish

On device, the Capacitor shell uses **edge-to-edge** layout, **visual viewport** insets, **Web Audio unlock** on first tap, and consolidated splash handoff. See `src/platform/native-shell.ts`.

## Controls

Touch-first — no keyboard required. Landscape by default.

| Gesture | Action |
|---------|--------|
| Touch & drag (left side) | Move your paddle |
| Tap the ball | Serve when the ball is waiting |
| ⏸ button | Pause the match |
| Menu buttons | Navigate modes, difficulty, stats, and results |

## Original

The original single-file Google Apps Script version is preserved in `american-pong-script.js`.

## License

MIT — see [LICENSE](LICENSE).
