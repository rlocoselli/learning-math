# Android release

**App:** Learning Studio  
**Package:** `fr.audeladedonnees.learningstudio`  
**Web origin:** `https://math.audeladedonnees.fr/`

The native Android project is in `android/`. It uses a WebView limited to the Learning Studio domain, an Android splash screen, offline retry UI and adaptive launcher icon. This approach supports the app's primary-school audience; Trusted Web Activity is not appropriate for children under 13.

## Build and signing

The app targets Android API 36 and has version code 1 (`1.0.0`). Build it with:

```bash
cd android
ANDROID_HOME=/path/to/Android/Sdk ./gradlew :app:bundleRelease
```

The signed bundle is `android/app/build/outputs/bundle/release/app-release.aab`. Release signing reads `android/signing/signing.properties` and `android/signing/upload-key.jks`. These files are excluded from Git. **Back up both files in an owner-controlled secure location before enrolling the key in Play App Signing.** Losing the upload key requires the Play Console key reset process. Never commit or send either file in a public release archive.

## Verify before submission

1. Confirm `https://math.audeladedonnees.fr/`, `/privacy.html` and `/delete-data.html` work from a phone.
2. Install and test the app on a real Android phone or emulator, including splash, offline retry, navigation, sign-in, arithmetic and chess. Sign-in requires working AUDELA OIDC configuration on the server.
3. Check the AAB package, version, signature and permissions. Upload it first to an internal test track.
4. Capture 2–8 actual screenshots from the installed Android app. The graphics in `graphics/` are promotional artwork, not device screenshots.

## Play Console

- Use French (France) as the default language, App / Education / Free.
- Upload `graphics/play-icon-512.png` and `graphics/feature-1024x500.png`.
- Use the copy in `listing.md`. Set privacy URL to `https://math.audeladedonnees.fr/privacy.html`, deletion URL to `https://math.audeladedonnees.fr/delete-data.html`, and support email to `admin@audeladedonnees.fr`.
- Complete Data safety from the running deployment using `data-safety-draft.md`. Declare the child audience and Families information accurately. Confirm account deletion and OIDC behavior before declaring them functional.
- The account holder must review and accept Play Console policy and export-law declarations when creating the app.
