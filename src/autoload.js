import "./index.js";

const registeredForms = new WeakMap();
const registrations = [];
const usedToolNames = new Set();
let observer = null;

function getForms() {
  return [...document.querySelectorAll("form[data-webmcp-contact]")];
}

function readForm(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function writeForm(form, values) {
  for (const [name, value] of Object.entries(values)) {
    const control = form.elements.namedItem(name);
    if (!control || !(control instanceof HTMLElement)) continue;
    if (control instanceof HTMLInputElement && control.type === "checkbox") {
      control.checked = value === true;
    } else if (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement) {
      control.value = String(value ?? "");
    }
  }
  form.dispatchEvent(new Event("input", { bubbles: true }));
}

function findStatusOutput(form, forms) {
  const nested = form.querySelector("[data-webmcp-registration]");
  if (nested) return nested;
  if (form.id) {
    const named = document.querySelector(`[data-webmcp-registration][data-webmcp-for="${CSS.escape(form.id)}"]`);
    if (named) return named;
  }
  const previous = form.previousElementSibling;
  if (previous instanceof HTMLElement && previous.matches("[data-webmcp-registration]")) {
    return previous;
  }
  if (forms.length === 1) {
    return document.querySelector("[data-webmcp-registration]");
  }
  return null;
}

function allocateToolName(form) {
  const preferred = form.getAttribute("data-webmcp-name")
    || (form.id ? `draft_contact_form_${form.id}` : "draft_contact_form");
  if (!usedToolNames.has(preferred)) {
    usedToolNames.add(preferred);
    return preferred === "draft_contact_form" ? undefined : preferred;
  }
  let serial = 2;
  let candidate = `${preferred}_${serial}`;
  while (usedToolNames.has(candidate)) {
    serial += 1;
    candidate = `${preferred}_${serial}`;
  }
  usedToolNames.add(candidate);
  return candidate;
}

function setStatus(output, text) {
  if (output) output.textContent = text;
}

function remember(payload) {
  window.__webmcpJp = {
    ...payload,
    registration: registrations[0]?.registration ?? payload.registration,
    registrations,
  };
}

async function registerForm(form, index, forms) {
  if (registeredForms.has(form)) return registeredForms.get(form);

  let submitted = form.dataset.webmcpSubmitted === "true";
  form.addEventListener("submit", () => {
    submitted = true;
    form.dataset.webmcpSubmitted = "true";
  });

  const output = findStatusOutput(form, forms);
  const name = allocateToolName(form);
  const record = { form, registration: null, error: null, name: name ?? "draft_contact_form" };
  registeredForms.set(form, record);
  registrations.push(record);

  try {
    const registration = await globalThis.WebMcpJp.registerContactFormTool({
      modelContext: document.modelContext,
      name,
      read: () => readForm(form),
      write: (values) => writeForm(form, values),
      isSubmitted: () => submitted,
      onStatusChange: ({ status }) => {
        setStatus(
          output,
          status === "registered"
            ? "WebMCP登録済み"
            : "WebMCP未対応。通常UIを利用できます。",
        );
      },
    });
    record.registration = registration;
    window.addEventListener("pagehide", registration.unregister, { once: true });
  } catch (error) {
    record.error = error;
    setStatus(output, "WebMCP登録失敗。通常UIを利用できます。");
  }

  remember(record.error ? { error: record.error } : { registration: record.registration });
  return record;
}

function unregisterForm(form) {
  const record = registeredForms.get(form);
  if (!record) return;
  record.registration?.unregister();
  if (record.name) usedToolNames.delete(record.name);
  registeredForms.delete(form);
  const index = registrations.indexOf(record);
  if (index >= 0) registrations.splice(index, 1);
  remember(registrations[0] ?? {});
}

export async function autoload() {
  const forms = getForms();
  await Promise.all(forms.map((form, index) => registerForm(form, index, forms)));
  return window.__webmcpJp;
}

function observeForms() {
  if (observer || typeof MutationObserver !== "function") return;
  observer = new MutationObserver(() => {
    const live = new Set(getForms());
    for (const form of live) {
      if (!registeredForms.has(form)) void autoload();
    }
    for (const record of [...registrations]) {
      if (record.form instanceof HTMLFormElement && !live.has(record.form) && !record.form.isConnected) {
        unregisterForm(record.form);
      }
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    void autoload();
    observeForms();
  }, { once: true });
} else {
  void autoload();
  observeForms();
}
