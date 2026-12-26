# Email alerts for new guestbook notes and private visit notes

Supabase calls a small function whenever a row is added to `guestbook` or `visitor_notes`, and the function emails you through **Resend** (free: 3,000 emails a month). About 15 minutes, all in your browser.

## 1. Get a Resend API key
1. Sign up at **resend.com** with the email address you want the alerts sent to.
2. **API Keys → Create API key** (permission: *Sending access*). Copy it (starts with `re_`).
   Keep it secret: it goes only into Supabase in step 2, never into the website.

## 2. Add the function in Supabase
1. Supabase → your project → **Edge Functions → Deploy a new function → Via Editor**.
2. Name it **`notify`**, paste the contents of `supabase/functions/notify/index.ts`, and **Deploy**.
3. Open the function's **Details** and turn **off** "Verify JWT" (the webhook signs requests with its own secret instead). Save.
4. **Edge Functions → Secrets → Add new secret**, three times:
   - `EMAIL_RESEND` = the key from step 1 (the name `RESEND_API_KEY` also works)
   - `NOTIFY_TO` = the email you signed up to Resend with
   - `WEBHOOK_SECRET` = any long random text (for example from a password generator). Copy it for step 3.

## 3. Call it when a note arrives
1. **Database → Webhooks → Create a new hook** (enable webhooks first if asked).
2. Name `guestbook-alert`, table **guestbook**, events **Insert**.
3. Type **Supabase Edge Functions**, function **notify**, method POST.
4. **HTTP headers → Add a new header**: `x-webhook-secret` = the same text as `WEBHOOK_SECRET`.
5. Create. Then repeat for table **visitor_notes** (name `visit-note-alert`).

## 4. Test
Sign the guestbook on the site (or send a private note from the mailbox). An email should arrive within a minute.
If not: **Edge Functions → notify → Logs** shows the error (a wrong key or secret is the usual cause).
