# Android release AAB — GitHub Actions

**Workflow:** [`.github/workflows/android-bundle-release.yml`](../.github/workflows/android-bundle-release.yml)  
**Stack:** Capacitor 7 + Vite → **`bundleRelease`** → signed **`.aab`** for [Google Play Console](https://play.google.com/console).

## One-time: create an upload keystore

On any machine with Java (`keytool`):

```bash
keytool -genkeypair -v \
  -keystore upload-keystore.jks \
  -alias upload \
  -keyalg RSA -keysize 2048 -validity 10000
```

Store the keystore and passwords somewhere safe (password manager). **Play App Signing:** you upload with this **upload key** once; Google can manage the app signing key in the console.

## One-time: GitHub repository secrets

In **GitHub → Settings → Secrets and variables → Actions** for this repo (e.g. **Novux-Games/AmericanPongMobile** after transfer), add:

| Secret | Value |
|--------|--------|
| `ANDROID_KEYSTORE_BASE64` | Base64 of the keystore file (no newlines) |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Alias (e.g. `upload`) |
| `ANDROID_KEY_PASSWORD` | Key password if different from keystore password (optional) |

**macOS / Linux:**

```bash
base64 -w0 upload-keystore.jks   # Linux
base64 -i upload-keystore.jks    # macOS (paste output as one line)
```

The workflow strips spaces and line breaks from the secret before decoding, but the value must still be valid base64 of the `.jks` / `.keystore` file.

## Run a build

1. **Automatic:** push to **`main`** that touches Android, web (`src/`), or Capacitor config runs this workflow.  
2. **Manual:** **Actions** → **Android release bundle (AAB)** → **Run workflow**,  
   **or** push a tag: `git tag v2.0.0 && git push origin v2.0.0`

Each run:

1. `npm ci` + `vite build` + `cap sync android` (web assets embedded in the AAB)
2. Gradle `:app:bundleRelease` with upload signing when secrets are set
3. **Artifacts** on the Actions run:
   - **app-release-aab** → upload to Play
   - **play-native-debug-symbols** (when present) → **Native debug symbols**

**Play Console** → your app → testing track → **Create new release** → upload the AAB.

## versionCode

`versionCode` is **not** hand-edited in `build.gradle`. CI and Gradle resolve it via `scripts/resolve_app_version_code.sh` as `max(git rev-list --count HEAD, baseline + 1)` (plus retry offset from `GITHUB_RUN_ATTEMPT` when present). After each Play promote, bump `android/play_open_test_baseline_version_code.txt` to the **shipped** code. Run `bash scripts/verify_play_update_version_bump.sh` before a manual upload.

**versionName** is `2.0.0` in Gradle (aligned with `package.json`).

## Local release build (optional)

Requires Node.js, `npm ci`, Android SDK (`scripts/install_android_sdk.sh`), and signing env vars for Play-equivalent output:

```bash
bash scripts/install_android_sdk.sh
bash scripts/cap_sync_for_android.sh
export ANDROID_KEYSTORE_PATH="/path/to/upload-keystore.jks"
export ANDROID_KEYSTORE_PASSWORD="…"
export ANDROID_KEY_ALIAS="upload"
cd android && ./gradlew :app:bundleRelease
```

Without keystore env vars, Gradle falls back to the **debug** keystore so `bundleRelease` still runs for smoke checks.

## Sideload smoke (universal APK)

```bash
bash scripts/build_release_universal_apk.sh
adb install -r android/app/build/outputs/sideload/release/universal.apk
```

PR CI runs **Android release universal APK smoke** (Capacitor sync + bundle + signing checks).

## Related

- Debug APK for testers: `npm run android:build` → `public/AmericanPong.apk`
- CBB reference: same workflow pattern in **Novux-Games/CBBDynasty**