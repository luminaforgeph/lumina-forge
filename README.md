# Lumina Forge

Premium creative-technology studio website built with Next.js, TypeScript, React Three Fiber and Supabase enquiry capture.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Enquiry forms

The project quote and general contact forms both require a name, message, consent, and at least one contact method. Email and phone/WhatsApp are independently optional; visitors may provide either or both.

Enquiries are stored server-side in Supabase. The API only returns a successful delivery confirmation after both the email and WhatsApp notification providers accept the message. If either provider fails, the UI reports that delivery is incomplete rather than showing the success screen.

## Required environment

Copy `.env.example` to `.env.local`. Set these values in the Vercel project environment for every deployment environment you use:

- `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`: Supabase project URL and server-only service role key.
- `RESEND_API_KEY`: Resend API key with sending permission.
- `RESEND_FROM_EMAIL`: sender address on a domain verified in Resend.
- `WHATSAPP_CLOUD_ACCESS_TOKEN`: Meta WhatsApp Business Cloud API access token.
- `WHATSAPP_CLOUD_PHONE_NUMBER_ID`: the sender phone-number ID from the WhatsApp Business Platform, not the recipient's phone number.
- `WHATSAPP_GRAPH_API_VERSION`: supported Graph API version, for example the current version shown in Meta's API setup.
- `WHATSAPP_TEMPLATE_NAME`: approved utility template name with four body variables in this order: customer name, contact details, enquiry type, enquiry description.
- `WHATSAPP_TEMPLATE_LANGUAGE`: approved template language code, default `en`.
- `WHATSAPP_NOTIFICATION_TO`: destination for studio notifications; defaults to the studio WhatsApp number in `lib/contact.ts`.

The WhatsApp template must be created and approved in WhatsApp Manager before production use. The sender number ID and access token belong to the studio's WhatsApp Business Platform account. Do not put secrets in source code or commit them to GitHub.

Run `supabase/schema.sql` in the Supabase SQL editor. It creates the private enquiries table and makes email and phone nullable for existing installations. Row-level security remains enabled; enquiries are written through the server API only.

Never expose the Supabase service-role key, Resend API key, or WhatsApp access token in client-side variables or browser code.

## Deploy

Import `luminaforgeph/lumina-forge` into Vercel with the Next.js framework preset and repository root as project root. Vercel uses `npm install` and `npm run build`.

## Launch checks

- Apply the Supabase SQL schema/migration.
- Configure and test Resend using a verified sender domain.
- Configure Meta WhatsApp Cloud API and approve the four-variable utility template.
- Add all required secrets to Vercel project environment variables and redeploy.
- Test quote and contact submissions using email only, phone only, and both.
- Confirm both provider responses and verify the received notifications before announcing the form as live.
