# Beauty booking app (working name: LineUp)

A booking marketplace for barbers, braiders, hairdressers, locticians, nail, lash and brow techs in Jamaica.
Installable as an app (PWA), with a native store wrapper planned for the App Store and Google Play.

## What it does
- **Clients:** explore by category and area, live wait times, book with length and size pricing, guest booking,
  photo quotes with a locked price, in-app messaging, On-Time Promise credits, bookings, favourites.
- **Pros (pro mode):** today's chair, walk-in line, running-late alerts, start/done with cash or card, credits,
  one-tap rebook, inbox with quote requests, services with options and prep notes, schedule, earnings, verified badge.

## Project layout
- `src/` the app source: `app.js` (all screens and logic), `base.html` + CSS files (design), `brand.json` (name)
- `build.py` builds the app into `dist/` and generates the icons and manifest
- `dist/` the ready-to-host app (upload this folder, or a zip of it, to Netlify)
- `tests/` automated click-through tests (`npm i jsdom@24` then `node tests/run3.js`)

## Changing the name
Edit `src/brand.json`, then run `python3 build.py`. See `NAME-CHANGE.md`.

## Backend
Supabase (Postgres, auth, storage, realtime). The app only contains the public publishable key.
Never commit a secret or service-role key.
