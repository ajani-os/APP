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

## Plans and billing

- Prices and limits live in the `plans` table (Solo J$7,500, Clinic J$15,000, Medical Centre J$30,000 a month; yearly = 10 months).
- New clinics get a 7-day trial of the plan they pick. One free trial per person.
- When a trial or paid period ends (paid plans get 3 extra days), the clinic is locked out of everything except Plan and billing, and online booking stops. Records are kept.
- Clinics pay by bank transfer (or a card link) and tap "I've paid". You confirm it at `#app/admin` (only emails in `private.config` key `admin_emails` can open it). The plan switches on and the clinic is emailed.
- Bank details and an optional card payment link go in `src/brand.json` under `pay`.
