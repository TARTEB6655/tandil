# Android Play release checklist (API 36 + photo picker)

## Build configuration

- `expo-build-properties`: `targetSdkVersion` / `compileSdkVersion` **36** (see `app.config.js`).
- Broad media storage permissions are **blocked** so the merged manifest must not include:
  - `android.permission.READ_MEDIA_IMAGES`
  - `android.permission.READ_MEDIA_VIDEO`
  - `android.permission.READ_EXTERNAL_STORAGE`

After changing native config, create a **new EAS production build** (not an OTA JS-only update).

### Verify merged manifest (optional, local)

```bash
npx expo prebuild --platform android --clean
grep -E "READ_MEDIA|READ_EXTERNAL_STORAGE" android/app/src/main/AndroidManifest.xml
```

Expect no matches (or only `tools:node="remove"` entries if a dependency merges permissions).

## Manual QA — image uploads

| Flow | Role | What to test |
|------|------|----------------|
| Profile photo | Customer | Personal info → change avatar → pick photo → save |
| Vendor product | Vendor | Add/edit product → main image + gallery |
| Vendor signup | Vendor | Trade license / ID image steps |
| Admin catalog | Admin | Add/edit product, category, service, banner images |
| Maintenance photos | Admin | Pick before/after images |
| Job photos | Technician | Job detail → attach maintenance photos |
| Video banner | Admin | Pick video from library (admin video banner screen) |

On **Android 13+**, the system photo picker should open without a permanent “Photos and videos” permission in App settings.

On **iOS**, the photo-library permission prompt should still appear when needed.

## Smoke test (core app)

- Login (customer + vendor)
- Browse services / product detail / add to cart
- Checkout or buy flow (no regression)
- Push notifications / maps (location still granted when prompted at checkout)
- Forgot password flow → return to login