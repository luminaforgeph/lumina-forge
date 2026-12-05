# Lumina Forge

Premium creative-technology studio website built with Next.js, TypeScript and React Three Fiber.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Enquiry forms and Gmail handoff

The project quote and general contact forms collect the visitor's details and prepare a Gmail compose draft addressed to `luminaforge.ph@gmail.com`. The draft includes the form answers (name, contact details, enquiry/project details, budget and timeline where relevant).

When the visitor submits the form, the browser opens Gmail with the recipient, subject and message already filled in. The visitor reviews the draft and presses **Send** in Gmail. The website does not send the email in the background, and it does not claim an enquiry has been delivered until the visitor sends it. The visitor must be signed in to Gmail; if Gmail is unavailable, they can copy the details into their preferred email app and send them to the business address.

Email and phone/WhatsApp are independently optional, but visitors must provide at least one contact method. Consent is required before continuing.

## Environment

No Resend API key, sender address, or server-side email service is required for the enquiry forms. The Gmail recipient is configured in `lib/contact.ts`.

## Deployment and launch test

- Pushes to the connected GitHub branch trigger the configured Vercel deployment.
- Test the general contact form and project quote form on desktop and mobile.
- Confirm each opens Gmail with `luminaforge.ph@gmail.com` in the recipient field.
- Check that every submitted field appears in the draft, then press Send in Gmail to complete the test.
- Confirm the message arrives in the business inbox.
