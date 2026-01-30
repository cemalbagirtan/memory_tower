Placing a custom login image

To display a custom hero image on the login screen (as requested), put your image file at:

- `public/hero-login.png`

Notes
- Recommended size: ~1280×720 (the UI crops responsively).
- If `hero-login.png` is missing the app will automatically fall back to `public/hero-login.svg` (a simple placeholder provided in the repo).

Quick test (macOS / Linux):

```bash
# from the folder that contains the image you downloaded from this chat
cp "mind-tower-hero.png" public/hero-login.png
npm run dev
```

If you want, I can add the PNG you uploaded into the repo for you (you'll need to confirm).