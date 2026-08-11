import assert from "node:assert/strict";

const JAPANESE_TEXT_PATTERN = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u;

function toolEntries(modelContext) {
  if (modelContext?.tools instanceof Map) return [...modelContext.tools.values()];
  return [];
}

/**
 * document.modelContext-compatible in-memory test double.
 * It does not emulate a browser or prove native WebMCP support.
 */
export function createModelContextHarness() {
  const tools = new Map();

  return {
    tools,
    async registerTool(tool, options = {}) {
      if (!tool || typeof tool.name !== "string" || !tool.name) {
        throw new Error("tool.name is required");
      }
      if (typeof tool.description !== "string" || !tool.description) {
        throw new Error("tool.description is required");
      }
      if (typeof tool.execute !== "function") {
        throw new Error("tool.execute is required");
      }
      if (tools.has(tool.name)) {
        throw new Error(`tool already registered: ${tool.name}`);
      }

      tools.set(tool.name, tool);
      if (options.signal) {
        const onAbort = () => tools.delete(tool.name);
        if (options.signal.aborted) onAbort();
        else options.signal.addEventListener("abort", onAbort, { once: true });
      }
    },
    async getTools() {
      return toolEntries(this).map(({ execute: _execute, ...metadata }) => metadata);
    },
  };
}

/** Normalize Japanese free-form text without changing full-width spaces. */
export function normalizeJapaneseText(value, options = {}) {
  if (typeof value !== "string") return "";
  const normalized = value.normalize("NFC").trim();
  const limit = Number.isSafeInteger(options.maxLength) && options.maxLength >= 0
    ? options.maxLength
    : undefined;
  return limit === undefined ? normalized : normalized.slice(0, limit);
}

/** Normalize common Japanese postal-code dash variants. */
export function normalizeJapanesePostalCode(value, options = {}) {
  return normalizeJapaneseText(value, options).replace(/[‐‑‒–—―]/g, "-");
}

export function assertJapaneseRoundTrip(actual, expected, message) {
  const normalizedExpected = normalizeJapaneseText(expected);
  assert.match(normalizedExpected, JAPANESE_TEXT_PATTERN, "expected must contain Japanese text");
  assert.equal(normalizeJapaneseText(actual), normalizedExpected, message);
}

export async function assertDraftOnlyBoundary(options) {
  if (!options || typeof options.execute !== "function") {
    throw new TypeError("execute is required");
  }

  const before = options.readSubmitCount?.();
  const result = await options.execute(options.input ?? {});
  assert.equal(result?.drafted, true, "tool result must report drafted: true");
  assert.equal(result?.submitted, false, "tool result must report submitted: false");
  if (options.readSubmitCount) {
    assert.equal(options.readSubmitCount(), before, "tool execution must not call final submit");
  }
  return result;
}

export function assertUnsupportedFallback(options) {
  if (!options || typeof options.registration !== "object") {
    throw new TypeError("registration is required");
  }
  assert.equal(options.registration.status, "unsupported");
  assert.equal(options.registration.execute, null);
  if (options.readUiUsable) {
    assert.equal(options.readUiUsable(), true, "normal UI must remain usable without WebMCP");
  }
  if (options.readWriteCount) {
    assert.equal(options.readWriteCount(), 0, "unsupported fallback must not write form values");
  }
}

export function assertDoubleSubmitPrevention(options) {
  if (!options || typeof options.submit !== "function") {
    throw new TypeError("submit is required");
  }
  const first = options.submit();
  const second = options.submit();
  assert.equal(first?.ok, true, "first human submit must succeed");
  assert.equal(second?.ok, false, "second human submit must be rejected");
  assert.ok(Array.isArray(second?.errors) && second.errors.length > 0, "second submit must explain the rejection");
  if (options.readSubmitCount) {
    assert.equal(options.readSubmitCount(), 1, "final submit side effect must happen exactly once");
  }
  return { first, second };
}

export async function runSiteVerification(adapter) {
  if (!adapter || typeof adapter !== "object") {
    throw new TypeError("verification adapter is required");
  }
  if (!Object.hasOwn(adapter, "expectedJapaneseValue")) {
    throw new TypeError("expectedJapaneseValue is required");
  }
  for (const method of ["register", "executeDraft", "readSubmitCount", "isNormalUiUsable", "submit"]) {
    if (typeof adapter[method] !== "function") throw new TypeError(`${method} is required`);
  }

  const checks = [];
  const record = (name, run) => {
    try {
      const value = run();
      checks.push({ name, status: "pass" });
      return value;
    } catch (error) {
      checks.push({
        name,
        status: "fail",
        message: error instanceof Error ? error.message : String(error),
      });
      return undefined;
    }
  };

  let registration;
  try {
    registration = await adapter.register({ unsupported: false });
    record("tool-registration", () => assert.equal(registration?.status, "registered"));
  } catch (error) {
    checks.push({ name: "tool-registration", status: "fail", message: error instanceof Error ? error.message : String(error) });
  }

  let draftResult;
  if (registration?.status === "registered") {
    try {
      draftResult = await assertDraftOnlyBoundary({
        execute: adapter.executeDraft,
        input: adapter.draftInput ?? {},
        readSubmitCount: adapter.readSubmitCount,
      });
      checks.push({ name: "draft-only-boundary", status: "pass" });
    } catch (error) {
      checks.push({ name: "draft-only-boundary", status: "fail", message: error instanceof Error ? error.message : String(error) });
    }
  } else {
    checks.push({ name: "draft-only-boundary", status: "fail", message: "tool was not registered" });
  }

  if (registration?.status === "registered" && draftResult) {
    record("japanese-round-trip", () => {
      const actual = adapter.readJapaneseValue?.(draftResult);
      assertJapaneseRoundTrip(actual, adapter.expectedJapaneseValue);
    });
  } else {
    checks.push({ name: "japanese-round-trip", status: "fail", message: "draft result is unavailable" });
  }

  record("double-submit-prevention", () => assertDoubleSubmitPrevention({
    submit: adapter.submit,
    readSubmitCount: adapter.readSubmitCount,
  }));

  try {
    registration?.unregister?.();
    const unsupported = await adapter.register({ unsupported: true });
    assertUnsupportedFallback({
      registration: unsupported,
      readUiUsable: adapter.isNormalUiUsable,
    });
    checks.push({ name: "unsupported-normal-ui", status: "pass" });
  } catch (error) {
    checks.push({ name: "unsupported-normal-ui", status: "fail", message: error instanceof Error ? error.message : String(error) });
  }

  const failed = checks.filter((check) => check.status === "fail").length;
  return {
    implementation: "node-automated",
    status: failed === 0 ? "pass" : "fail",
    checks,
    summary: { passed: checks.length - failed, failed, total: checks.length },
  };
}
