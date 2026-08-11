import { normalizeFurigana } from "../../src/japanese-template.js";
import { registerDraftTool } from "../../src/draft-tool.js";

export const APPOINTMENT_DEFINITION = Object.freeze({
  name: "draft_appointment",
  title: "予約候補の下書き",
  description: "予約の候補日時とフリガナを通常UIへ下書きする。予約確定や外部送信は行わない。確定は人が画面で行う。",
  fields: Object.freeze(["preferredDate", "preferredTime", "furigana", "note"]),
  inputSchema: Object.freeze({
    type: "object",
    properties: {
      preferredDate: { type: "string", format: "date", description: "予約候補日" },
      preferredTime: { type: "string", description: "予約候補時刻（HH:MM）" },
      furigana: { type: "string", description: "予約者のフリガナ", maxLength: 80 },
      note: { type: "string", description: "希望・補足", maxLength: 500 },
    },
    additionalProperties: false,
  }),
  normalize(input = {}) {
    const source = input && typeof input === "object" ? input : {};
    return {
      preferredDate: typeof source.preferredDate === "string" ? source.preferredDate.trim().slice(0, 10) : "",
      preferredTime: typeof source.preferredTime === "string" ? source.preferredTime.trim().slice(0, 5) : "",
      furigana: normalizeFurigana(source.furigana),
      note: typeof source.note === "string" ? source.note.normalize("NFC").trim().slice(0, 500) : "",
    };
  },
  note: "予約は確定していません。人が通常UIで内容を確認して確定します。",
});

export function createInitialValues() {
  return APPOINTMENT_DEFINITION.normalize({});
}

export function registerSampleTool(options) {
  return registerDraftTool({ ...options, definition: APPOINTMENT_DEFINITION });
}

export function finalize(values, options = {}) {
  if (options.alreadyFinalized) return { ok: false, errors: ["この予約は確定済みです。"] };
  const form = APPOINTMENT_DEFINITION.normalize(values);
  const errors = [];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.preferredDate)) errors.push("候補日を選択してください。");
  if (!/^\d{2}:\d{2}$/.test(form.preferredTime)) errors.push("候補時刻を選択してください。");
  if (!form.furigana) errors.push("フリガナを入力してください。");
  return errors.length ? { ok: false, errors } : { ok: true, confirmed: true };
}
