# Lumina Forge

Premium creative-technology studio website built with Next.js, TypeScript, React Three Fiber and Supabase-ready lead capture.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Stack and features

- Next.js App Router + TypeScript
- React Three Fiber / Three.js liquid-ribbon hero sculpture
- Responsive dark-glass design system with system-aware light/dark theme toggle
- Five clearly labelled studio concept previews
- Multi-step quote form and general contact form
- Supabase-backed lead API, private admin sign-in and admin-only enquiry export
- CMS and media-library schema foundations

## Environment

Copy `.env.example` to `.env.local`. Add Supabase URL, anon key and server-side service-role key before enabling enquiry storage. Never expose the service-role key to the browser. The forms deliberately report an honest configuration error if the backend is unavailable.

Run `supabase/schema.sql` in the Supabase SQL editor. Create an Auth user for the studio administrator, then insert a matching row in `public.profiles` with role `admin`. The admin route checks both authentication and the profile role. Configure the private Storage bucket and policies before enabling managed media uploads.

Configure `RESEND_API_KEY` and a verified `RESEND_FROM_EMAIL` to receive new-enquiry email notifications. Supply the public business email, WhatsApp number and production domain through environment variables; these details are not fabricated.

## Deploy

Import `luminaforgeph/lumina-forge` into Vercel with the Next.js framework preset and repository root as project root. Vercel uses `npm install` and `npm run build`.

## Brand assets

The original supplied JPG logo and the existing mark derivative are preserved unchanged at `public/assets/images/`.

## Launch checklist

- Configure Supabase project and secure table policies.
- Add an administrator Auth user and admin profile record.
- Complete CMS editing and Storage bucket provisioning.
- Add Resend credentials and a verified sender domain.
- Supply business email, WhatsApp number and production domain.
- Review privacy notice, data retention and spam protections.
- Run production build and test mobile, desktop, reduced motion and WebGL fallback.

No client names, testimonials, results, business email or phone numbers are invented.
