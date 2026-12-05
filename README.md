# Lumina Forge

Premium creative-technology studio website built with Next.js, TypeScript, React Three Fiber and Supabase enquiry capture.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Enquiry forms and email notifications

The project quote and general contact forms both require a name, message, consent, and at least one contact method. Email and phone/WhatsApp are independently optional; visitors may provide either or both.

Enquiries are stored server-side in Supabase. The shared API then sends an email notification to `luminaforge.ph@gmail.com` through Resend. The success screen is shown only after Resend accepts the email request. If Resend is missing credentials or rejects the request, the form reports that email was not sent. WhatsApp automation is intentionally not part of this email-first phase.

## Required environment

Set these values in Vercel for the production environment (and Preview if you test preview deployments):

- `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`: Supabase project URL and server-only service role key.
- `RESEND_API_KEY`: Resend API key with sending permission.
- `RESEND_FROM_EMAIL`: `onboarding@resend.dev` for initial testing to your verified Resend account email, or an address on a domain verified in Resend for production.

For production sending, add your sending domain in Resend and publish the exact DNS records Resend supplies (typically DKIM and SPF), then wait for Resend to show the domain as verified. Do not invent DNS values or expose secrets in client-side variables or GitHub.

Run `supabase/schema.sql` in the Supabase SQL editor. It creates the enquiries table and makes email and phone nullable for existing installations. Row-level security remains enabled; enquiries are written through the server API only.

Never expose the Supabase service-role key or Resend API key in browser code or commit them to GitHub.

## Deployment and launch test

- Configure the environment variables above in the linked Vercel project.
- Redeploy after changing environment variables.
- Submit a test enquiry using email only, phone only, and both.
- Confirm each message appears in the Resend email logs as accepted/delivered and arrives at `luminaforge.ph@gmail.com`.
- Check spam/junk if an accepted message does not appear in the inbox.
- Add WhatsApp Cloud API notifications in a separate integration phase after email delivery is confirmed.
