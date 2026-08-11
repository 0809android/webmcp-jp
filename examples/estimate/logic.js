import { normalizeConsent, normalizePostalCode } from "../../src/japanese-template.js";
import { registerDraftTool } from "../../src/draft-tool.js";

export const ESTIMATE_DEFINITION = Object.freeze({
  name: "draft_estimate_request",
  title: "見積もり依頼の下書き",
  description: "要件・希望予算・郵便番号・同意を通常UIへ下書きする。依頼送信や契約は行わない。送信は人が画面で行う。",
  fields: Object.freeze(["requirements", "budget", "postalCode", "consent"]),
  inputSchema: Object.freeze({
    type: "object",
    properties: {
      requirements: { type: "string", description: "要件・希望内容", maxLength: 2000 },
      budget: { type: "string", description: "希望予算", maxLength: 100 },
      postalCode: { type: "string", description: "郵便番号", maxLength: 8 },
      consent: { type: "boolean", description: "個人情報取扱いへの同意状態" },
    },
    additionalProperties: false,
  }),
  normalize(input = {}) {
    const source = input && typeof input === "object" ? input : {};
    return {
      requirements: typeof source.requirements === "string" ? source.requirements.normalize("NFC").trim().slice(0, 2000) : "",
      budget: typeof source.budget === "string" ? source.budget.normalize("NFKC").trim().slice(0, 100) : "",
      postalCode: normalizePostalCode(source.postalCode),
      consent: normalizeConsent(source.consent),
    };
  },
  note: "見積もり依頼は送信していません。人が通常UIで確認して送信します。",
});

export function createInitialValues() { return ESTIMATE_DEFINITION.normalize({}); }
export function registerSampleTool(options) { return registerDraftTool({ ...options, definition: ESTIMATE_DEFINITION }); }
export function finalize(values, options = {}) {
  if (options.alreadyFinalized) return { ok: false, errors: ["この依頼は送信済みです。"] };
  const form = ESTIMATE_DEFINITION.normalize(values);
  const errors = [];
  if (!form.requirements) errors.push("要件を入力してください。");
  if (!/^\d{3}-?\d{4}$/.test(form.postalCode)) errors.push("郵便番号は123-4567の形式で入力してください。");
  if (!form.consent) errors.push("個人情報の取扱いに同意してください。");
  return errors.length ? { ok: false, errors } : { ok: true, submitted: true };
}
