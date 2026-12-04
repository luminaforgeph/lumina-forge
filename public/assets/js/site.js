(() => {
  const root = document.documentElement;
  const consentKey = "lumina-optional-analytics";
  const getConsent = () => {
    try {
      const value = localStorage.getItem(consentKey);
      return value === "granted" || value === "denied" ? value : null;
    } catch (_) {
      return null;
    }
  };
  const providerAvailable = () => Boolean(
    window.LuminaForgeAnalytics && typeof window.LuminaForgeAnalytics.track === "function"
  );

  function forwardEvent(name, props = {}) {
    const safeProps = { ...props };
    ["name", "email", "phone", "business", "description", "message", "formData"].forEach((key) => {
      delete safeProps[key];
    });
    document.dispatchEvent(new CustomEvent("lumina:analytics", {
      detail: { event: name, properties: safeProps },
    }));
    if (getConsent() !== "granted" || !providerAvailable()) return;
    try {
      window.LuminaForgeAnalytics.track(name, safeProps);
    } catch (error) {
      console.warn("Lumina Forge analytics adapter rejected an event.", error);
    }
  }
  window.luminaTrack = forwardEvent;

  const themeButton = document.querySelector("[data-theme-toggle]");
  function applyTheme(theme, persist = false) {
    const selected = theme === "light" ? "light" : "dark";
    root.dataset.theme = selected;
    if (themeButton) {
      const isLight = selected === "light";
      themeButton.setAttribute("aria-pressed", String(isLight));
      themeButton.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
    }
    if (persist) {
      try { localStorage.setItem("lumina-theme", selected); } catch (_) { /* theme remains for this visit */ }
    }
  }
  if (themeButton) {
    applyTheme(root.dataset.theme || "dark");
    themeButton.addEventListener("click", () => {
      applyTheme(root.dataset.theme === "light" ? "dark" : "light", true);
    });
  }
  const colorPreference = window.matchMedia?.("(prefers-color-scheme: light)");
  if (colorPreference) {
    colorPreference.addEventListener?.("change", (event) => {
      let saved = null;
      try { saved = localStorage.getItem("lumina-theme"); } catch (_) { /* use current theme */ }
      if (saved !== "light" && saved !== "dark") applyTheme(event.matches ? "light" : "dark");
    });
  }

  const menuButton = document.querySelector("[data-menu-toggle]");
  const nav = document.getElementById("primary-nav");
  if (menuButton && nav) {
    root.classList.add("menu-enhanced");
    const mobile = window.matchMedia("(max-width: 820px)");
    const closeMenu = () => {
      nav.classList.remove("is-open");
      nav.inert = mobile.matches;
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
    };
    const syncMenu = () => {
      nav.inert = mobile.matches && !nav.classList.contains("is-open");
      if (!mobile.matches) closeMenu();
    };
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      nav.classList.toggle("is-open", open);
      nav.inert = mobile.matches && !open;
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    });
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a") && mobile.matches) closeMenu();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeMenu();
        menuButton.focus();
      }
    });
    mobile.addEventListener?.("change", syncMenu);
    syncMenu();
  }

  const year = document.querySelector("[data-current-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  const privacyPanel = document.getElementById("privacy-panel");
  const privacyOpen = document.querySelector("[data-privacy-open]");
  const privacyClose = document.querySelector("[data-privacy-close]");
  const status = document.querySelector("[data-privacy-status]");
  const banner = document.querySelector("[data-consent-banner]");
  const setPrivacyStatus = () => {
    if (!status) return;
    if (!providerAvailable()) {
      status.textContent = "No optional analytics provider is connected. No custom visitor events are sent from this build. If a provider is added later, this preference will control whether its event adapter may receive events.";
      return;
    }
    const consent = getConsent();
    status.textContent = consent === "granted"
      ? "Optional analytics are allowed for this browser. You can turn them off at any time. No enquiry-field values are included in analytics events."
      : consent === "denied"
        ? "Optional analytics are off for this browser. You can change this choice at any time."
        : "A provider is configured, but optional analytics remain off until you make a choice.";
  };
  setPrivacyStatus();
  if (providerAvailable() && !getConsent() && banner) banner.hidden = false;
  const openPrivacy = () => {
    if (!privacyPanel) return;
    privacyPanel.hidden = false;
    privacyOpen?.setAttribute("aria-expanded", "true");
    setPrivacyStatus();
    privacyPanel.focus({ preventScroll: false });
  };
  const closePrivacy = () => {
    if (!privacyPanel) return;
    privacyPanel.hidden = true;
    privacyOpen?.setAttribute("aria-expanded", "false");
    privacyOpen?.focus();
  };
  privacyOpen?.addEventListener("click", () => {
    if (privacyPanel?.hidden) openPrivacy();
    else closePrivacy();
  });
  privacyClose?.addEventListener("click", closePrivacy);
  document.querySelectorAll("[data-consent-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      const choice = button.dataset.consentChoice;
      if (choice !== "granted" && choice !== "denied") return;
      try { localStorage.setItem(consentKey, choice); } catch (_) { /* choice applies for this page view only */ }
      if (banner) banner.hidden = true;
      setPrivacyStatus();
      if (choice === "granted") forwardEvent("page_view", { path: window.location.pathname });
    });
  });

  document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-track]");
    if (!target) return;
    forwardEvent(target.dataset.track, {
      path: window.location.pathname,
      target: target.dataset.trackTarget || target.getAttribute("href") || "",
    });
  });

  let referralHost = "";
  try {
    referralHost = document.referrer ? new URL(document.referrer).hostname : "";
  } catch (_) { /* omit malformed referrers */ }
  const sourceCategory = new URLSearchParams(window.location.search).has("utm_source")
    ? "campaign"
    : referralHost
      ? "referral"
      : "direct";
  forwardEvent("page_view", {
    path: window.location.pathname,
    title: document.title,
    source: sourceCategory,
  });

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion && "IntersectionObserver" in window) {
    root.classList.add("reveal-enhanced");
    const observer = new IntersectionObserver((entries, instance) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          instance.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });
    document.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
  }

  root.classList.add("interactive");
})();
