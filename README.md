# MdSuite (working name)

Online booking, digital intake forms and patient files for private clinics in Jamaica.

- `src/` source: `core.js`, `patient.js`, `staff.js`, `main.js`, `style.css`, `index.html`, `brand.json`
- `python3 build.py` builds `dist/index.html` (one file, deploy the `dist` folder)
- Backend: Supabase project `isrtkfnbbbektxprhgjx` (separate from Queuely). Only the public anon key is in the app.
- Emails: edge function `send-outbox`, sends through Resend once `RESEND_API_KEY` and `MAIL_FROM` are set as Supabase secrets.
- `tests/` screenshot harness with an in-memory mock backend.
