# FLUTTER ARENA — Release Guide (Android, iOS & Web)

## 1. Android (Google Play Store — AAB)
1. Generate an upload keystore (keep outside git):
   ```bash
   keytool -genkey -v -keystore flutter-arena-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload
   ```
2. Configure `apps/mobile/android/key.properties` and wire `signingConfigs.release` in `build.gradle.kts`.
3. Build signed App Bundle:
   ```bash
   cd apps/mobile
   flutter build appbundle --release --flavor prod --dart-define=FLAVOR=prod --dart-define=API_URL=https://api.flutterarena.dev/api
   ```
4. Upload `build/app/outputs/bundle/prodRelease/app-prod-release.aab` to Google Play Console (Internal Testing -> Production).

## 2. iOS (Apple App Store — IPA, macOS Required)
1. On macOS with Xcode 16+:
   ```bash
   cd apps/mobile
   flutter build ipa --release --flavor prod --dart-define=FLAVOR=prod --dart-define=API_URL=https://api.flutterarena.dev/api
   ```
2. Ensure **Sign in with Apple** capability and **Associated Domains** (`applinks:flutterarena.dev`) are enabled in Apple Developer Portal.
3. Upload `.ipa` via Transporter or `xcrun altool` to App Store Connect.

## 3. Web
```bash
cd apps/mobile
flutter build web --release --dart-define=FLAVOR=prod --dart-define=API_URL=https://api.flutterarena.dev/api
```
Deploy `apps/mobile/build/web` to CDN/static host.
