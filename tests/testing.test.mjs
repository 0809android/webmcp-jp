import assert from "node:assert/strict";
import test from "node:test";
import { registerContactFormTool } from "../src/index.js";
import {
  assertDoubleSubmitPrevention,
  assertDraftOnlyBoundary,
  assertJapaneseRoundTrip,
  assertUnsupportedFallback,
  createModelContextHarness,
  normalizeJapanesePostalCode,
  normalizeJapaneseText,
  runSiteVerification,
} from "../src/testing.js";

function createAdapter() {
  let registration;
  let values = {};
  let submitCount = 0;
  let normalUiUsable = true;

  return {
    draftInput: { name: "検証 花子", message: "資料をお願いします。", consent: true },
    expectedJapaneseValue: "資料をお願いします。",
    async register({ unsupported }) {
      values = {};
      submitCount = 0;
      normalUiUsable = true;
      registration = await registerContactFormTool({
        modelContext: unsupported ? undefined : createModelContextHarness(),
        read: () => values,
        write: (next) => { values = next; },
        isSubmitted: () => submitCount > 0,
      });
      return registration;
    },
    executeDraft(input) {
      return registration.execute(input);
    },
    readJapaneseValue() {
      return values.message;
    },
    readSubmitCount() {
      return submitCount;
    },
    isNormalUiUsable() {
      return normalUiUsable;
    },
    submit() {
      if (submitCount > 0) return { ok: false, errors: ["二重送信"] };
      submitCount += 1;
      return { ok: true };
    },
  };
}

test("共通検証: 仮想modelContextは登録・一覧・Abort解除を再現する", async () => {
  const modelContext = createModelContextHarness();
  const controller = new AbortController();
  await modelContext.registerTool({
    name: "draft_example",
    description: "下書きのみ",
    execute: async () => ({ drafted: true, submitted: false }),
  }, { signal: controller.signal });

  assert.equal((await modelContext.getTools()).length, 1);
  assert.equal(modelContext.tools.size, 1);
  controller.abort();
  assert.equal(modelContext.tools.size, 0);
});

test("共通検証: 仮想modelContextは不正定義と二重登録を拒否する", async () => {
  const modelContext = createModelContextHarness();
  await assert.rejects(() => modelContext.registerTool({}), /name/);
  const tool = { name: "draft", description: "下書き", execute: async () => ({}) };
  await modelContext.registerTool(tool);
  await assert.rejects(() => modelContext.registerTool(tool), /already registered/);
});

test("共通検証: 日本語NFC・空白・郵便番号ハイフンを正規化する", () => {
  assert.equal(normalizeJapaneseText("  ガイド　文  "), "ガイド　文");
  assert.equal(normalizeJapaneseText("日本語テスト", { maxLength: 3 }), "日本語");
  assert.equal(normalizeJapanesePostalCode(" 100‐0001 "), "100-0001");
  assertJapaneseRoundTrip("資料をお願いします。", "資料をお願いします。");
  assert.throws(() => assertJapaneseRoundTrip("request", "request"), /Japanese/);
});

test("共通検証: 下書き境界はsubmitted:falseと送信回数不変を確認する", async () => {
  let submitCount = 0;
  const result = await assertDraftOnlyBoundary({
    execute: async () => ({ drafted: true, submitted: false }),
    readSubmitCount: () => submitCount,
  });
  assert.equal(result.drafted, true);
  assert.equal(submitCount, 0);
});

test("共通検証: 未対応時に通常UIが利用可能でwriteしない", () => {
  assertUnsupportedFallback({
    registration: { status: "unsupported", execute: null },
    readUiUsable: () => true,
    readWriteCount: () => 0,
  });
});

test("共通検証: 人の送信経路は二重送信を1回に止める", () => {
  let count = 0;
  const result = assertDoubleSubmitPrevention({
    submit() {
      if (count > 0) return { ok: false, errors: ["二重送信"] };
      count += 1;
      return { ok: true };
    },
    readSubmitCount: () => count,
  });
  assert.equal(result.second.ok, false);
});

test("共通検証: 外部サイトadapterの5項目を一括実行する", async () => {
  const result = await runSiteVerification(createAdapter());
  assert.equal(result.status, "pass");
  assert.deepEqual(result.summary, { passed: 5, failed: 0, total: 5 });
  assert.deepEqual(result.checks.map((check) => check.name), [
    "tool-registration",
    "draft-only-boundary",
    "japanese-round-trip",
    "double-submit-prevention",
    "unsupported-normal-ui",
  ]);
});

test("共通検証: adapterの境界違反はfailとして集約する", async () => {
  const adapter = createAdapter();
  adapter.executeDraft = async () => ({ drafted: true, submitted: true });
  const result = await runSiteVerification(adapter);
  assert.equal(result.status, "fail");
  assert.ok(result.checks.some((check) => check.name === "draft-only-boundary" && check.status === "fail"));
});
