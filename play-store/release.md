# Android release checklist

**App:** Learning Studio  
**Package:** `fr.audeladedonnees.learningstudio`  
**Web origin:** `https://math.audeladedonnees.fr/`

The recommended Android shell is a **Trusted Web Activity (TWA)** generated from the deployed web manifest. It keeps the same mobile web app and AUDELA sign-in flow. The installed app's launch splash uses the Nubi icon and `#188e69` background from the manifest. `graphics/splash-1080x1920.png` is a visual reference for a custom Android splash.

## Before generating the Android project

1. Deploy this repository at the exact HTTPS origin above. Set `AUDELA_OIDC_REDIRECT_URI=https://math.audeladedonnees.fr/auth/callback`, register that callback with AUDELA, and configure the other secrets described in `README.md`.
2. Verify that `/manifest.webmanifest`, `/privacy.html`, `/delete-data.html` and the icon URLs return 200 over HTTPS. The domain responded on 4 December 2026, but these new resources were still 404 before deployment of the current code.
3. Check all four areas on a real Android phone, including offline behavior, sign-in, a full arithmetic round and a two-player chess room.

## Generate the signed Android App Bundle

Use the official Bubblewrap CLI from its npm package after the public manifest works:

```bash
npm install -g @bubblewrap/cli
bubblewrap init --manifest=https://math.audeladedonnees.fr/manifest.webmanifest --directory=android-twa
cd android-twa
bubblewrap build
```

During `init`, confirm the package ID above, app name **Learning Studio**, host **math.audeladedonnees.fr**, start URL `/`, theme/background `#188e69`, and a short splash fade (about 300 ms). Keep the signing keystore and its passwords out of Git and backed up securely. The resulting signed bundle is `android-twa/app-release-bundle.aab`. Inspect the generated Android project's `targetSdkVersion` and ensure it is **36 or higher** for current Google Play submission rules.

## Verify the app–site association

1. Get the **App signing key certificate** SHA-256 from Play Console after Play App Signing is configured. This may differ from the upload key.
2. Run `python3 tools/generate_assetlinks.py AA:BB:...:FF` using that exact fingerprint, redeploy, and verify `https://math.audeladedonnees.fr/.well-known/assetlinks.json` returns JSON with the package ID and fingerprint.
3. Test the signed app on Android. A working association opens the site without a browser URL bar. If the bar remains, check the domain, package name and signing fingerprint.

## Play Console

- Upload `graphics/play-icon-512.png` and `graphics/feature-1024x500.png`.
- Capture and upload **2–8 real phone screenshots**, each with sides between 320 and 3840 px, after the app is installed.
- Use the localized copy in `listing.md`. Set privacy URL to `/privacy.html`, deletion URL to `/delete-data.html`, and support email to `admin@audeladedonnees.fr`.
- Complete Data safety from the live deployment using `data-safety-draft.md`; declare the target audience and Families information accurately. Review account deletion flow with the AUDELA identity provider.
- Test the signed AAB through an internal track before production release. The Play account holder must complete any Play Console identity, content and signing steps.
