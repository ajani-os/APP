# Changing the app's name

1. Open `src/brand.json` and change "name" (and the support email or WhatsApp if you have them).
2. Run `python3 build.py`.

That updates the name everywhere: the app screens, the browser tab, the home-screen
name, the app icon letter, the install card, privacy and terms, and the calendar files.
Then re-upload the `dist` folder (or the zip) to Netlify.
