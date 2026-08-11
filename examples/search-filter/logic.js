import { registerDraftTool } from "../../src/draft-tool.js";

export const SEARCH_DEFINITION = Object.freeze({
  name: "draft_search_filters",
  title: "検索条件の下書き",
  description: "キーワード・地域・上限料金を通常UIへ下書きする。検索実行、予約、購入は行わない。実行は人が画面で行う。",
  fields: Object.freeze(["keyword", "area", "maxPrice"]),
  inputSchema: Object.freeze({
    type: "object",
    properties: {
      keyword: { type: "string", description: "検索キーワード", maxLength: 100 },
      area: { type: "string", description: "地域", maxLength: 100 },
      maxPrice: { type: "number", description: "上限料金", minimum: 0 },
    },
    additionalProperties: false,
  }),
  normalize(input = {}) {
    const source = input && typeof input === "object" ? input : {};
    return {
      keyword: typeof source.keyword === "string" ? source.keyword.normalize("NFC").trim().slice(0, 100) : "",
      area: typeof source.area === "string" ? source.area.normalize("NFC").trim().slice(0, 100) : "",
      maxPrice: Number.isFinite(Number(source.maxPrice)) && Number(source.maxPrice) >= 0 ? Number(source.maxPrice) : 0,
    };
  },
  note: "検索はまだ実行していません。人が通常UIで条件を確認して検索します。",
});

export function createInitialValues() { return SEARCH_DEFINITION.normalize({}); }
export function registerSampleTool(options) { return registerDraftTool({ ...options, definition: SEARCH_DEFINITION }); }
export function finalize(values, options = {}) {
  if (options.alreadyFinalized) return { ok: false, errors: ["検索済みです。条件を変更して再実行してください。"] };
  const form = SEARCH_DEFINITION.normalize(values);
  if (!form.keyword && !form.area) return { ok: false, errors: ["キーワードか地域を指定してください。"] };
  return { ok: true, executed: true };
}
