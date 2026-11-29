#!/usr/bin/env bash
# Web build + Capacitor sync (required before Gradle bundleRelease).
set -euo pipefail

repo_root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$repo_root"

npm ci
npm run build
# Debug sideload APK stays in public/ for the web site; omit from Play bundles.
rm -f dist/AmericanPong.apk
npx cap sync android

echo "Capacitor Android project synced from dist/"