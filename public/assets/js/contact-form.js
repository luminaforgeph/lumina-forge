(() => {
  const form = document.getElementById("quote-form");
  const status = document.getElementById("form-status");
  const validateButton = form?.querySelector("[data-form-validate]");
  if (!form || !status || !validateButton) return;

  let started = false;
  let completed = false;
  const track = (name) => window.luminaTrack?.(name, { path: window.location.pathname });
  const setStatus = (message, state = "") => {
    status.textContent = message;
    if (state) status.dataset.state = state;
    else delete status.dataset.state;
    status.focus({ preventScroll: false });
  };

  form.addEventListener("focusin", () => {
    if (started) return;
    started = true;
    track("quote_form_start");
  }, { once: true });

  form.addEventListener("submit", (event) => event.preventDefault());
  validateButton.addEventListener("click", async () => {
    if (!form.reportValidity()) return;
    track("quote_form_attempt");

    const trap = form.elements.namedItem("website");
    if (trap && trap.value.trim()) {
      setStatus("This enquiry could not be processed. Please try again without using autofill.", "error");
      return;
    }

    const delivery = window.LuminaForgeLeadDelivery;
    if (!delivery || typeof delivery.submit !== "function") {
      setStatus("Your fields are valid, but this enquiry form is not connected to the studio inbox yet. Your details have not been sent or saved. Please do not enter sensitive information; use this form again once the contact route is live.", "pending");
      return;
    }

    const payload = Object.fromEntries(new FormData(form).entries());
    delete payload.website;
    try {
      track("quote_form_submit");
      const result = await delivery.submit(payload);
      if (!result || result.ok !== true) throw new Error("The enquiry service did not confirm delivery.");
      completed = true;
      form.reset();
      track("quote_form_complete");
      setStatus("Your enquiry was sent. The studio will follow up using the contact details you provided.", "pending");
    } catch (error) {
      setStatus("We could not confirm delivery. Your details have not been reported as sent; please try again later.", "error");
    }
  });

  window.addEventListener("pagehide", () => {
    if (started && !completed) track("quote_form_abandon");
  });
})();
