# Lumina Forge

Premium creative-technology studio website built with Next.js, TypeScript and React Three Fiber.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Enquiry forms and WhatsApp handoff

The general contact and project enquiry forms prepare a complete, clearly formatted WhatsApp message addressed to the Lumina Forge WhatsApp number configured in `lib/contact.ts`.

When a visitor submits a form, WhatsApp opens with the recipient chat and all submitted form details prefilled. The visitor reviews the message and taps **Send** in WhatsApp. The website does not send messages silently or claim that a message has been delivered before the visitor sends it. This uses the standard WhatsApp click-to-chat link and does not require WhatsApp Business Cloud API credentials.

The contact form includes the visitor's name, email, phone and message. The project form includes client details, business name, project type, budget, timeline, full project description and additional information. Email and phone are independently optional, but at least one contact method is required.

## Environment

The WhatsApp destination number is configured in `lib/contact.ts` in international format without the leading plus sign. No Resend credentials or server-side email service are required for these forms.

## Deployment and launch test

- Pushes to the connected GitHub branch trigger the configured Vercel deployment.
- Test both enquiry forms on desktop and mobile.
- Confirm WhatsApp opens the Lumina Forge chat and that every submitted field appears in the prefilled message.
- Tap Send in WhatsApp to complete the test and confirm the message arrives on the business WhatsApp account.
