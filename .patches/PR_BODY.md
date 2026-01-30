# feat(i18n+login-hero): add TR/EN support, persist language & login hero image

## Summary
Adds bilingual (Turkish / English) UI support, persists user language in localStorage, and displays a hero image on the login screen with a responsive SVG fallback.

## Changes
- i18n: consolidate translations and add missing keys (`or`, `goBack`, `copy`, `readyShort`, `waitingShort`, `waitingForHost`, `noDataYet`, ...)
- Persistence: `storageService.saveLanguage` / `getLanguage`
- UX: login screen now shows hero (`/public/hero-login.png`) with username + login button underneath
- Added placeholder SVG and docs: `public/hero-login.svg`, `docs/LOGIN_IMAGE.md`

## How to test (manual)
1. Start dev server: `npm run dev`
2. Open the app and verify on the **login** screen:
   - Hero image appears (or SVG fallback when PNG absent)
   - `Username` and `LOGIN` button are below the image
   - Language selector (top-right) toggles UI between TR / EN
   - Language choice persists after refresh
3. Put an image at `public/hero-login.png` and confirm it displays.

## Notes
- Repo in the provided workspace had no `.git`; this PR was prepared as a patch and a helper script. If you want, run the included script to create branch/commit/PR locally.

---

(automatically generated)