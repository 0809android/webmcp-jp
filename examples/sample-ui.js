export function startSampleUi(config) {
  const form = document.querySelector("form");
  const registrationEl = document.querySelector("[data-registration]");
  registrationEl.dataset.webmcpRegistration = "";
  const statusEl = document.querySelector("[data-status]");
  const previewEl = document.querySelector("[data-preview]");
  let values = config.logic.createInitialValues();
  let finalized = false;
  let registration;

  function read() {
    return Object.fromEntries([...new FormData(form).entries()].map(([key, value]) => [key, value]));
  }
  function write(next) {
    values = { ...values, ...next };
    for (const [key, value] of Object.entries(values)) {
      const control = form.elements.namedItem(key);
      if (control) control.value = String(value);
    }
    previewEl.textContent = JSON.stringify(values, null, 2);
  }
  function show(message) { statusEl.textContent = message; }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    values = { ...values, ...read() };
    const result = config.logic.finalize(values, { alreadyFinalized: finalized });
    if (result.ok) finalized = true;
    show(result.ok ? config.successMessage : result.errors.join(" "));
  });

  window.__webmcpJpSample = {
    executeDraftTool(input) {
      if (!registration?.execute) throw new Error("WebMCP Tool は未登録です。");
      return registration.execute(input);
    },
    isFinalized: () => finalized,
  };

  write(values);
  void config.logic.registerSampleTool({
    modelContext: document.modelContext,
    read: () => values,
    write,
    isFinalized: () => finalized,
    onDraft: () => show(config.draftMessage),
  }).then((result) => {
    registration = result;
    registrationEl.textContent = result.status === "registered"
      ? `WebMCP登録済み: ${result.name}`
      : "WebMCP未対応。通常UIで利用できます。";
    window.addEventListener("pagehide", result.unregister, { once: true });
  }).catch((error) => {
    registrationEl.textContent = `登録失敗。通常UIで利用できます: ${error.message}`;
  });
}
