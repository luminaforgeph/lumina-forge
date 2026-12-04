# Lumina Forge website

A premium, accessible static website for Lumina Forge, a website design and development studio. The repository contains editable page fragments in `src/` and committed, fully crawlable HTML output in `public/`. No application server, database, framework or third-party runtime dependency is required.

## Local development

Requirements: Python 3 and a modern browser. The site builder uses only the Python standard library.

```bash
python3 scripts/build.py
python3 -m http.server 3000 --bind 0.0.0.0 --directory public
```

Open the local server at port 3000. The Webdev Preview uses the project’s configured port. If the command is run from the repository root, the generated `public/manus-routes.json` lists every public page route.

To build domain-aware SEO files after the production domain is selected:

```bash
SITE_URL=https://www.example.com \
SOCIAL_IMAGE_URL=https://www.example.com/assets/images/lumina-forge-social.webp \
python3 scripts/build.py
```

`SITE_URL` must be the HTTPS origin only. With no `SITE_URL`, the build deliberately emits `noindex,follow`, blocks crawlers in `robots.txt`, and omits canonical, absolute Open Graph URLs and the sitemap. `SOCIAL_IMAGE_URL` is optional and must be an absolute HTTPS image URL. Review the public domain, social image and generated metadata before committing a domain-aware build. Neither value is a secret; do not put API keys or credentials in the site bundle.

## Pages and editing

- `src/content/pages.json` defines the eight public routes and unique page titles/descriptions.
- `src/pages/*.html` contains each route’s substantive body copy and semantic HTML.
- `src/templates/layout.html` contains the shared metadata placeholder, navigation, header, footer, theme control and privacy-choice UI.
- `scripts/build.py` assembles source into `public/`, creates `manus-routes.json` and `404.html`, and conditionally writes `sitemap.xml` and crawlable `robots.txt` when `SITE_URL` is set.
- `public/assets/css/site.css` defines both intentional colour themes, responsive layout, visible focus styles and reduced-motion behavior.
- `public/assets/js/site.js`, `forge-scene.js` and `contact-form.js` provide progressive enhancement only; the pages remain readable without JavaScript.

After editing source HTML or metadata, run `python3 scripts/build.py` and commit the updated generated `public/` output together with the source. Avoid editing generated page files by hand because the next build will replace them.

The supplied original flame logo is retained unchanged at `public/assets/images/lumina-forge-logo-original.jpg`; `lumina-forge-mark.jpg` is a margin-trimmed usage derivative that preserves the mark’s proportions and appearance. The hero currently uses self-contained CSS lighting, the supplied mark, and a progressive canvas scene; reduced-motion, small-screen, low-power and no-JavaScript cases retain a static CSS fallback. An optional atmospheric image was requested through generation, but a successful asset result was not confirmed for this handoff, so the shipped styles do not depend on it. If a confirmed and approved background is added later, place a local copy under `public/assets/images/` for Vercel and update the hero styles after review.

## Vercel deployment

Import the existing repository `luminaforgeph/lumina-forge`, select the **Other** framework preset, keep the project root at the repository root, and use `public` as the output directory. `vercel.json` runs `python3 scripts/build.py` as the build command; no install step or package manager is needed. Set `SITE_URL` to the chosen HTTPS production origin and, when available, `SOCIAL_IMAGE_URL` to a publicly accessible social-card image. Run the same build locally and commit the resulting `public/` files so the repository remains usable as a simple static document root too.

The domain is not yet selected. Until it is, route-level canonical and absolute social URLs are intentionally absent and crawlers are blocked. This avoids exposing guessed or internal URLs.

## Forms and contact paths — not live yet

The quote form validates all required fields in the browser, includes a honeypot, and never reports delivery when no inbox adapter is installed. Its current submit message explicitly states that the enquiry was **not sent or stored**. The honeypot is only client-side; robust spam prevention requires a server-side form service or endpoint.

To activate lead delivery, the owner must choose and authorize an inbox/form service, configure server-side spam protection, review the consent/privacy notice, and add a `window.LuminaForgeLeadDelivery.submit(payload)` adapter that resolves `{ ok: true }` only after confirmed delivery. Do not add credentials to client-side JavaScript. Review data retention, error handling and the final success message before enabling it.

The booking card and WhatsApp path are visible but not connected. Before enabling either, the owner must supply the public WhatsApp/phone destination and authorize the preferred booking method/calendar connection. No email address, phone number, calendar endpoint or response-time promise is fabricated.

## Analytics and privacy

The inherited Manus site analytics switch has been turned off for this project pending provider and consent decisions. Application code loads no analytics script and sends no custom visitor data. It dispatches provider-neutral events (`page_view`, CTA intent, quote form start/submit/complete/abandon) locally; forwarding is gated by an explicit optional-analytics preference and requires a future owner-configured `window.LuminaForgeAnalytics.track(event, properties)` adapter. Event properties exclude enquiry-field contents.

The theme choice and optional analytics preference are stored in the visitor’s browser local storage. The quote form does not persist its values. Manus platform or badge telemetry may be controlled separately by platform settings; this README does not claim that every platform-level signal is disabled.

## Owner inputs before launch

- Final logo variants (transparent PNG/SVG if available) and exact brand colour values, if any.
- Public business email, WhatsApp/phone number, social links and location (only if they should appear).
- Preferred booking/calendar method and owner authorization.
- Final production domain; then generate canonical URLs, `og:url`, sitemap and public robots rules.
- Chosen consent-aware analytics provider and audience/jurisdiction review.
- Approved budget bands/currency or a quote-only policy; current budget field is intentionally free text.
- Preferred references and any approved response-time, revision, hosting and maintenance policies.
- Authorized inbox/form service and server-side anti-spam configuration.

No client names, testimonials, case studies, revenue claims or completed-project results are used. The eight entries on the Concept Gallery are speculative directions, clearly labeled as concepts rather than client work.
