import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createModelContextHarness, assertDraftOnlyBoundary } from "../src/testing.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cases = [
  ["appointment", "draft_appointment", { preferredDate: "2026-09-01", preferredTime: "14:00", furigana: "ﾔﾏﾀﾞ" }],
  ["estimate", "draft_estimate_request", { requirements: "日本語サイトの改修", postalCode: "１００‐０００１", consent: true }],
  ["search-filter", "draft_search_filters", { keyword: "会議室", area: "東京", maxPrice: 5000 }],
];

for (const [directory, toolName, draftInput] of cases) {
  test(`ユースケース: ${directory} は下書きのみ・通常UIフォールバック`, async () => {
    const module = await import(`../examples/${directory}/logic.js`);
    const modelContext = createModelContextHarness();
    let values = module.createInitialValues();
    let finalCount = 0;
    const registration = await module.registerSampleTool({
      modelContext,
      read: () => values,
      write: (next) => { values = next; },
      isFinalized: () => finalCount > 0,
    });
    assert.equal(registration.status, "registered");
    assert.ok(modelContext.tools.has(toolName));
    const result = await assertDraftOnlyBoundary({ execute: registration.execute, input: draftInput, readSubmitCount: () => finalCount });
    assert.equal(result.submitted, false);
    assert.equal(finalCount, 0);

    const unsupported = await module.registerSampleTool({ modelContext: undefined, read: () => values, write: () => assert.fail() });
    assert.equal(unsupported.status, "unsupported");
    assert.equal(module.finalize(values, { alreadyFinalized: false }).ok, true);
  });

  test(`ユースケース: ${directory} のページは通常UIと人の最終操作を明記`, () => {
    const html = fs.readFileSync(path.join(root, "examples", directory, "index.html"), "utf8");
    const sharedUi = fs.readFileSync(path.join(root, "examples", "sample-ui.js"), "utf8");
    assert.match(html, /<form/);
    assert.match(html, /人が|通常UI/);
    assert.match(sharedUi, /document\.modelContext/);
    assert.doesNotMatch(sharedUi + html, /navigator\.modelContext/);
  });
}

test("ユースケース: 問い合わせと新規サンプルが日本語テンプレートを参照", () => {
  for (const file of [
    "examples/contact-form/form-logic.js",
    "examples/appointment/logic.js",
    "examples/estimate/logic.js",
  ]) {
    assert.match(fs.readFileSync(path.join(root, file), "utf8"), /japanese-template\.js/);
  }
});
