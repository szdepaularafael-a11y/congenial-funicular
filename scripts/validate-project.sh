#!/usr/bin/env bash
set -euo pipefail

echo "== NEXUS RETROID X ULTRA — Project Structure Validation =="

REQUIRED_FILES=(
  "settings.gradle.kts"
  "build.gradle.kts"
  "gradle.properties"
  "gradle/wrapper/gradle-wrapper.properties"
  "gradlew"
  "app/build.gradle.kts"
  "app/src/main/AndroidManifest.xml"
  "app/src/main/java/com/nexus/retroid/MainActivity.kt"
  "app/src/main/java/com/nexus/retroid/EmulatorRegistry.kt"
  "app/src/main/java/com/nexus/retroid/VisionEngine.kt"
  "app/src/main/java/com/nexus/retroid/DiagnosticsCollector.kt"
  "core/model/build.gradle.kts"
  "core/model/src/main/java/com/nexus/retroid/core/model/NexusModels.kt"
  "core/preferences/build.gradle.kts"
  "core/preferences/src/main/java/com/nexus/retroid/core/preferences/NexusPreferencesStore.kt"
  ".github/workflows/android-build.yml"
  "scripts/verify-apk.sh"
  "README.md"
  "LICENSE"
)

for f in "${REQUIRED_FILES[@]}"; do
  if [ ! -s "$f" ]; then
    echo "ERROR: Missing or empty required file: $f" >&2
    exit 1
  fi
done

# Ensure no dangerous/untrusted patterns or root-only claims exist in Kotlin bridge
if grep -rnE "Runtime\.getRuntime\(\)\.exec|su -c" app/src core/ >/dev/null 2>&1; then
  echo "ERROR: Forbidden shell execution / root escalation found in Kotlin sources." >&2
  exit 1
fi

echo "PASS: All ${#REQUIRED_FILES[@]} native Android & CI project files verified."
