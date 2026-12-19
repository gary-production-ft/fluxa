# Fluxa — Release Guide (Android, iOS & Web)

## 1. Android (Google Play Store — AAB)
1. Generate an upload keystore (keep outside git):
   ```bash
   keytool -genkey -v -keystore fluxa-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload
   ```
2. Configure `apps/mobile/android/key.properties` and wire `signingConfigs.release` in `build.gradle.kts` (`minSdk 23+`, R8/ProGuard enabled, `applicationId = "dev.fluxa.app"`).
3. Build signed App Bundle:
   ```bash
   cd apps/mobile
   flutter build appbundle --release --flavor prod --dart-define=FLAVOR=prod --dart-define=API_URL=https://api.fluxa.dev/api
   ```
4. Upload `build/app/outputs/bundle/prodRelease/app-prod-release.aab` to Google Play Console (Internal Testing -> Production).

## 2. iOS (Apple App Store — IPA, macOS Required)
1. On macOS with Xcode 16+ (`iOS 15+`, bundle ID `dev.fluxa.app`):
   ```bash
   cd apps/mobile
   flutter build ipa --release --flavor prod --dart-define=FLAVOR=prod --dart-define=API_URL=https://api.fluxa.dev/api
   ```
2. Ensure **Sign in with Apple** capability and **Associated Domains** (`applinks:fluxa.dev`) are enabled in Apple Developer Portal.
3. Upload `.ipa` via Transporter or `xcrun altool` to App Store Connect.

## 3. Web (Student App & Separate Admin Studio)
```bash
cd apps/mobile
flutter build web --release --dart-define=FLAVOR=prod --dart-define=API_URL=https://api.fluxa.dev/api
flutter build web --release -t lib/admin/main_admin.dart -o build/web-admin
```

## 4. Store Privacy Labels & Data Safety
- **Data Collected (Linked to User):** Name, Email Address, Learning Progress & Mastery Metrics.
- **Not Collected:** Advertising ID, Precise Location, Contacts, Third-Party Tracking.
- **Account Deletion & Export:** Self-serve GDPR export and permanent account deletion available in **Profile -> Privacy & Data Controls** and `DELETE /api/compliance/account`.
