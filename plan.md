# Lumina Forge Website — Implementation Plan

## Product goal and operating constraints

Create a distinctive, premium website for Lumina Forge, a website design and development studio serving ambitious businesses and organisations. The site should make the studio’s craft clear, explain what it builds, and route visitors toward a qualified quote request or consultation. It must not invent clients, testimonials, results, portfolio work, addresses, contact details, timelines, or prices. The supplied flame mark is the primary brand reference: use the original asset, preserve its proportions and appearance, and crop only surrounding empty image space where helpful. No publishing, email delivery, calendar authorization, WhatsApp number, domain purchase, or third-party analytics provider is assumed.

The current `luminaforgeph/lumina-forge` GitHub repository is empty and public. The initialized Webdev workspace starts blank and already has a separate Managed by Manus Git remote. Build in the initialized project directory, save the Webdev checkpoint to its canonical remote, then transfer the finished source to the exact existing GitHub repository without switching to a different newly-created repository. Do not put secrets in source control.

## Design direction

**Movement:** luminous industrial futurism with premium editorial restraint; a digital-forge atmosphere rather than a generic SaaS template.

**Core principles:** (1) clarity before spectacle; (2) visible craft and precision; (3) controlled luminosity, never uncontrolled neon; (4) motion that communicates energy without blocking comprehension or access.

**Color philosophy:** near-black graphite and smoked charcoal provide depth and protect contrast; mint/green is the ownable forge-light accent; electric blue, violet, and pink are used as carefully balanced gradients sampled from the logo, not as competing decorations. Light mode is intentionally designed around warm porcelain/soft mineral surfaces and dark graphite type rather than a simple inversion. Candidate working tokens: graphite `#0B0D14`, raised charcoal `#151823`, porcelain `#F5F4F1`, ink `#141722`, mint `#62F4D1`, electric blue `#668BFF`, violet `#9C7BFF`, and pink `#F47ED8`; adjust only if image sampling reveals a better logo match.

**Layout paradigm:** asymmetrical editorial composition. The homepage opens with a copy-led left column and a large sculptural/particle field to the right, then moves through generous full-width bands, angled/hairline dividers, offset content blocks, and compact category tiles. Inner pages use clear, text-forward hierarchies and intentional negative space; avoid repetitive centered card stacks.

**Signature elements:** (1) the supplied flame mark as a luminous hero centerpiece/brand seal; (2) a restrained orbital/energy-field visual with metallic hairlines and scattered forge particles; (3) small technical labels and fine gradient rules that make the system feel engineered.

**Interaction and animation:** CSS transitions for navigation, cards, and buttons; a lightweight procedural 3D-like canvas field for the hero with pointer response on capable desktop devices; slow, low-amplitude motion only; no animation required to read or operate the site. Respect `prefers-reduced-motion`, avoid continuous work when hidden, reduce visual complexity on mobile/low-power devices, and provide a static CSS-and-supplied-logo fallback. Keep all focus indicators visible and controls keyboard-operable.

**Typography:** system-first sans-serif stack for fast rendering and no external font dependency. Use a bold, tightly tracked display face from the local system stack for short headlines, a neutral highly legible system body face, and restrained letter-spaced micro-labels. Body copy should stay concise and readable; use fluid sizing with accessible minimums.

**Brand essence:** Lumina Forge forges polished, high-performance websites for ambitious businesses and organisations so more of their visitors can become enquiries, bookings, orders, and trust. Personality: bold, exacting, intelligent.

**Brand voice:** confident, specific, premium, and plain-spoken; benefits rather than unsupported promises. Example lines: “Websites forged for the future.” “Turn attention into your next enquiry.” The wordmark is a carefully typeset “LUMINA FORGE” companion to the original symbol; do not alter the mark or create a replacement logo.

## Information architecture and page behavior

Create static, crawlable pages with complete body content in the initial HTML:

- `/` — high-impact hero, concise positioning, quote and consultation CTAs, capability/positioning strip, solution categories, value proposition, process preview, sample-solution preview, FAQ preview, and final contact CTA.
- `/services/` — website design and development as the primary offer, then business websites, conversion-focused landing pages, e-commerce, portfolio, booking, SaaS, school/clinic, AI dashboard, and custom projects. Keep claims capability-based.
- `/about/` — studio philosophy: craft, clarity, intelligent design, performance, and future-facing digital experiences. Do not invent a founder biography or company history.
- `/process/` — Discover → Strategise → Design → Build → Test → Launch → Improve, with transparent client inputs and decision points.
- `/concepts/` — eight representative directions for business, landing page, e-commerce, portfolio, booking, SaaS, school/clinic, and AI dashboard sites; label the section and each example clearly as concepts, not client work.
- `/faq/` — process, timelines, pricing/quotes, revisions, hosting, maintenance, domain ownership, and required client inputs; avoid fixed promises where owner policy is unknown.
- `/contact/` — quote form with Name, Email, Phone / WhatsApp number, Business name, Website type needed, Budget range, and Project description; client-side validation, privacy/consent text, and an honest success/unsent state. Show booking and WhatsApp paths visibly, but explicitly mark them as awaiting owner contact details and integration setup. Do not fake a live endpoint or `wa.me` number.
- `/privacy/` — plain-language notice explaining the current front-end-only form behavior, that entries are not sent or stored until a submission service is configured, and that contact/analytics details must be supplied before those functions are activated.

All routes share a responsive header, nav, footer, theme switch, and quote CTA. Use real links between routes, descriptive page titles/descriptions, semantic headings, keyboard states, image alt text, and clear pending status for unfinished integrations.

## Technical approach and project structure

Use a dependency-light static multi-page website (HTML, CSS, and vanilla JavaScript) rather than a client-only application or a server/database scaffold. Hand-authored HTML fragments and page metadata live under `src/`; a Python 3 standard-library build script wraps them in a shared accessible layout and writes complete, crawlable pages and the route manifest into `public/`. This keeps every page meaningful without JavaScript, supports Vercel’s static hosting, minimizes attack surface and bundle cost, and avoids collecting project data before the owner supplies integrations. A built-in static development server is sufficient; do not add a package manager, framework, or third-party runtime dependency solely for marketing pages.

Proposed project structure (generated pages and browser assets live in `public/`, the Vercel output directory and Webdev Preview document root; source remains editable and generated output is committed):

```text
/
├── scripts/build.py           # standard-library static site generator
├── src/
│   ├── content/pages.json      # route titles, descriptions and source fragments
│   ├── pages/*.html            # complete page-body fragments
│   └── templates/layout.html   # shared head, nav, footer and consent UI
├── public/
│   ├── index.html and route folders (generated, crawlable HTML)
│   ├── 404.html, manus-routes.json, robots.txt, sitemap.xml (domain-gated)
│   └── assets/{css,js,images}/
│       ├── css/site.css
│       ├── js/site.js          # theme, nav, reveal behavior, consent and event hooks
│       ├── js/forge-scene.js   # progressive, lightweight hero canvas
│       ├── js/contact-form.js  # validation and honest pending-delivery state
│       └── images/             # untouched supplied logo, close-cropped usage derivative
├── README.md                  # local run, Vercel deployment, integrations, editing
├── plan.md
└── TODO.md
```

Keep content in initial HTML rather than fetching page copy at runtime. The site does not require a server, database, authentication, or persistent user data. Use relative asset and navigation paths. Do not assume or emit a canonical origin, sitemap location, absolute Open Graph URL, or public social-preview URL until the owner supplies the purchased domain. Keep the site’s form delivery, booking calendar, WhatsApp destination, and custom event analytics provider clearly pending until details/authorization exist. Instrument page views and conversion intent through a provider-neutral event adapter; do not transmit visitor or form data to an unconfigured third party.

The inherited Webdev site analytics setting injected Umami/Plausible and has been disabled because no provider or consent policy has been selected. Application code adds no third-party tracker; custom event forwarding remains opt-in and consent-gated. This does not disable separate Manus badge or other platform telemetry, which may remain governed by platform settings.

## Content and integration assumptions to resolve after the first build

Use “Request a Website Quote” and “Book a Free Consultation” as the main CTA labels. Use broad indicative budget bands only as a form classification, not as advertised prices, and mark those choices for owner review. Do not show fabricated social links, business email, phone number, physical location, client work, or consultation availability. Before live lead capture, obtain the preferred form-delivery service/business inbox and its authorization; before the WhatsApp CTA can open a chat, obtain the public number; before booking can be enabled, obtain the calendar/booking method and owner authorization; before final SEO/social metadata, obtain the purchased domain; before custom conversion analytics, choose a provider and confirm consent requirements.
