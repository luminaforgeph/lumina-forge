#!/usr/bin/env python3
"""Build the Lumina Forge static website using only the Python standard library."""

from __future__ import annotations

import html
import json
import os
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "src"
PAGES_DIR = SOURCE / "pages"
TEMPLATE_PATH = SOURCE / "templates" / "layout.html"
PUBLIC = ROOT / "public"

NAVIGATION = [
    ("Services", "/services/"),
    ("Process", "/process/"),
    ("Concept gallery", "/concepts/"),
    ("About", "/about/"),
    ("FAQ", "/faq/"),
]


def safe_public_url(value: str, variable: str) -> str:
    """Accept only an absolute HTTPS URL with a hostname and no credentials."""
    value = value.strip()
    if not value:
        return ""
    parts = urlsplit(value)
    if parts.scheme != "https" or not parts.hostname or parts.username or parts.password:
        raise ValueError(f"{variable} must be an absolute HTTPS URL without credentials")
    return value.rstrip("/")


def origin_url(value: str) -> str:
    """Require SITE_URL to be an origin, not an arbitrary path or query string."""
    if not value:
        return ""
    parts = urlsplit(value)
    if parts.path not in ("", "/") or parts.query or parts.fragment:
        raise ValueError("SITE_URL must contain only the public origin, e.g. https://example.com")
    return value.rstrip("/")


def load_pages() -> list[dict[str, str]]:
    pages = json.loads((SOURCE / "content" / "pages.json").read_text(encoding="utf-8"))
    if not isinstance(pages, list) or not pages:
        raise ValueError("src/content/pages.json must contain a non-empty page list")
    seen: set[str] = set()
    for page in pages:
        route = page.get("path", "")
        if not route.startswith("/") or ".." in route or route in seen:
            raise ValueError(f"Invalid or duplicate route: {route!r}")
        if not all(page.get(key) for key in ("source", "title", "description")):
            raise ValueError(f"Page metadata is incomplete for route {route!r}")
        seen.add(route)
        source_path = (PAGES_DIR / page["source"]).resolve()
        if PAGES_DIR.resolve() not in source_path.parents or not source_path.is_file():
            raise ValueError(f"Page source is missing or outside src/pages: {page['source']!r}")
    if "/" not in seen:
        raise ValueError("The route list must include the homepage at /")
    return pages


def render_navigation(current_path: str) -> str:
    links = []
    for label, href in NAVIGATION:
        current = ' aria-current="page"' if current_path == href else ""
        links.append(
            f'<a class="site-nav__link" href="{href}"{current}>{html.escape(label)}</a>'
        )
    return "\n            ".join(links)


def metadata_for(page: dict[str, str], site_url: str, social_image_url: str) -> str:
    title = f"{page['title']} | Lumina Forge"
    description = page["description"]
    tags = [
        f'<title>{html.escape(title)}</title>',
        f'<meta name="description" content="{html.escape(description, quote=True)}">',
        f'<meta name="robots" content="{"index,follow" if site_url else "noindex,follow"}">',
        '<meta property="og:type" content="website">',
        '<meta property="og:site_name" content="Lumina Forge">',
        f'<meta property="og:title" content="{html.escape(title, quote=True)}">',
        f'<meta property="og:description" content="{html.escape(description, quote=True)}">',
        f'<meta name="twitter:title" content="{html.escape(title, quote=True)}">',
        f'<meta name="twitter:description" content="{html.escape(description, quote=True)}">',
    ]
    tags.append(
        f'<meta name="twitter:card" content="{"summary_large_image" if social_image_url else "summary"}">'
    )
    if site_url:
        canonical = site_url + page["path"]
        tags.extend(
            [
                f'<link rel="canonical" href="{html.escape(canonical, quote=True)}">',
                f'<meta property="og:url" content="{html.escape(canonical, quote=True)}">',
            ]
        )
    if social_image_url:
        tags.extend(
            [
                f'<meta property="og:image" content="{html.escape(social_image_url, quote=True)}">',
                f'<meta name="twitter:image" content="{html.escape(social_image_url, quote=True)}">',
            ]
        )
    return "\n    ".join(tags)


def render_page(
    template: str,
    page: dict[str, str],
    content: str,
    site_url: str,
    social_image_url: str,
    is_404: bool = False,
) -> str:
    current_path = "" if is_404 else page["path"]
    page_scripts = []
    if current_path == "/":
        page_scripts.append('<script src="/assets/js/forge-scene.js" defer></script>')
    if current_path == "/contact/":
        page_scripts.append('<script src="/assets/js/contact-form.js" defer></script>')
    metadata = metadata_for(page, "" if is_404 else site_url, "" if is_404 else social_image_url)
    result = template
    result = result.replace("{{head_metadata}}", metadata)
    result = result.replace("{{navigation}}", render_navigation(current_path))
    result = result.replace("{{content}}", content)
    result = result.replace("{{page_scripts}}", "\n    ".join(page_scripts))
    return result


def output_path(route: str) -> Path:
    if route == "/":
        return PUBLIC / "index.html"
    return PUBLIC / route.strip("/") / "index.html"


def main() -> int:
    site_url = origin_url(safe_public_url(os.environ.get("SITE_URL", ""), "SITE_URL"))
    social_image_url = safe_public_url(os.environ.get("SOCIAL_IMAGE_URL", ""), "SOCIAL_IMAGE_URL")
    if social_image_url and not site_url:
        print("Warning: SOCIAL_IMAGE_URL is set but SITE_URL is empty; social image tags remain omitted.", file=sys.stderr)
        social_image_url = ""

    pages = load_pages()
    template = TEMPLATE_PATH.read_text(encoding="utf-8")
    manifest = {"routes": [{"path": page["path"], "title": page["title"]} for page in pages]}
    PUBLIC.mkdir(parents=True, exist_ok=True)

    for page in pages:
        content = (PAGES_DIR / page["source"]).read_text(encoding="utf-8")
        destination = output_path(page["path"])
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(
            render_page(template, page, content, site_url, social_image_url), encoding="utf-8"
        )

    (PUBLIC / "manus-routes.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    if site_url:
        robots = f"User-agent: *\nAllow: /\nSitemap: {site_url}/sitemap.xml\n"
        sitemap_root = ET.Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
        for page in pages:
            loc = ET.SubElement(sitemap_root, "url")
            ET.SubElement(loc, "loc").text = site_url + page["path"]
        ET.indent(sitemap_root, space="  ")
        ET.ElementTree(sitemap_root).write(
            PUBLIC / "sitemap.xml", encoding="utf-8", xml_declaration=True
        )
    else:
        robots = "User-agent: *\nDisallow: /\n"
        stale_sitemap = PUBLIC / "sitemap.xml"
        if stale_sitemap.exists():
            stale_sitemap.unlink()
    (PUBLIC / "robots.txt").write_text(robots, encoding="utf-8")

    not_found_page = {
        "path": "/404/",
        "title": "Page not found",
        "description": "The page you requested could not be found.",
    }
    not_found = '''<main id="main" class="page-main">
  <section class="page-hero page-hero--compact" aria-labelledby="not-found-title">
    <p class="eyebrow">404 / Off the map</p>
    <h1 id="not-found-title">This page isn’t in the forge.</h1>
    <p class="lede">The link may have changed. Head back to the homepage or explore the services.</p>
    <div class="button-row"><a class="button button--primary" href="/">Return home <span aria-hidden="true">↗</span></a><a class="button button--quiet" href="/services/">Explore services</a></div>
  </section>
</main>'''
    (PUBLIC / "404.html").write_text(
        render_page(template, not_found_page, not_found, "", "", is_404=True), encoding="utf-8"
    )
    print(f"Built {len(pages)} public routes under {PUBLIC.relative_to(ROOT)}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
