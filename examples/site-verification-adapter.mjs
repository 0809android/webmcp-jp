import { registerContactFormTool } from "../src/index.js";
import { createModelContextHarness } from "../src/testing.js";

let values = {};
let submitCount = 0;
let normalUiUsable = true;
let activeRegistration;

function reset() {
  values = {};
  submitCount = 0;
  normalUiUsable = true;
}

export default {
  draftInput: {
    name: "検証 太郎",
    furigana: "ケンショウ タロウ",
    postalCode: "100-0001",
    address: "東京都千代田区",
    message: "外部サイト向け共通検証の架空入力です。",
    consent: true,
  },
  expectedJapaneseValue: "外部サイト向け共通検証の架空入力です。",

  async register({ unsupported }) {
    if (!unsupported) reset();
    activeRegistration = await registerContactFormTool({
      modelContext: unsupported ? undefined : createModelContextHarness(),
      read: () => values,
      write: (next) => {
        values = next;
      },
      isSubmitted: () => submitCount > 0,
    });
    return activeRegistration;
  },

  executeDraft(input) {
    if (!activeRegistration?.execute) throw new Error("tool is not registered");
    return activeRegistration.execute(input);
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
    if (submitCount > 0) return { ok: false, errors: ["二重送信を拒否しました。"] };
    submitCount += 1;
    return { ok: true };
  },
};
