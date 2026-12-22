# MdSuite (working name)

Online booking, digital intake forms and patient files for private clinics in Jamaica.

- `src/` source: `core.js`, `patient.js`, `staff.js`, `main.js`, `style.css`, `index.html`, `brand.json`
- `python3 build.py` builds `dist/index.html` (one file, deploy the `dist` folder)
- Backend: Supabase project `isrtkfnbbbektxprhgjx` (separate from Queuely). Only the public anon key is in the app.
- Emails: edge function `send-outbox`, sends through Resend once `RESEND_API_KEY` and `MAIL_FROM` are set as Supabase secrets.
- `tests/` screenshot harness with an in-memory mock backend.

## Inbox (WhatsApp + email)

Server functions (Supabase project isrtkfnbbbektxprhgjx):
- `wa-send`: sends a staff reply to WhatsApp. Needs secret `WHATSAPP_TOKEN` (optional `WA_API_VERSION`, default v23.0).
- `wa-webhook`: Meta webhook URL `https://isrtkfnbbbektxprhgjx.supabase.co/functions/v1/wa-webhook`. Needs secrets `WA_VERIFY_TOKEN` (any long random text you also paste into Meta) and `WA_APP_SECRET` (from the Meta app). Subscribe to `messages` (and `smb_message_echoes` for coexistence).
- `email-inbound`: point the inbound email provider here with header `x-inbound-key` = secret `INBOUND_KEY`.
- To turn a clinic's WhatsApp on after Meta approval, run as service role: `select channel_activate('<clinic id>','<phone number id>','<waba id>');`
- Inbox email addresses switch on when `private.config` key `inbox_domain` is set (for example `mail.mdsuite.app`).
