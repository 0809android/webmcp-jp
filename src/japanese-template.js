const DASH_PATTERN = /[‐‑‒–—―ー]/g;
const FIELD_NAMES = Object.freeze(["furigana", "postalCode", "consent"]);

export const JAPANESE_FIELD_SCHEMAS = Object.freeze({
  furigana: Object.freeze({ type: "string", description: "フリガナ（カタカナ）", maxLength: 80 }),
  postalCode: Object.freeze({
    type: "string",
    description: "郵便番号（123-4567 または 1234567）",
    maxLength: 8,
  }),
  consent: Object.freeze({ type: "boolean", description: "案内された内容への同意状態" }),
});

function normalizeText(value, maxLength) {
  if (typeof value !== "string") return "";
  return value.normalize("NFKC").trim().slice(0, maxLength);
}

export function normalizeFurigana(value) {
  if (typeof value !== "string") return "";
  return value
    .split("　")
    .map((part) => part.normalize("NFKC"))
    .join("　")
    .trim()
    .slice(0, 80);
}

export function normalizePostalCode(value) {
  return normalizeText(value, 8).replace(DASH_PATTERN, "-");
}

export function normalizeConsent(value) {
  return value === true || value === "true" || value === "on" || value === 1;
}

export function validateFurigana(value, label = "フリガナ") {
  const normalized = normalizeFurigana(value);
  if (!normalized) return [`${label}を入力してください。`];
  if (!/^[ァ-ヶー\s]+$/u.test(normalized)) return [`${label}はカタカナで入力してください。`];
  return [];
}

export function validatePostalCode(value, label = "郵便番号") {
  const normalized = normalizePostalCode(value);
  if (!normalized) return [`${label}を入力してください。`];
  if (!/^\d{3}-?\d{4}$/.test(normalized)) {
    return [`${label}は123-4567の形式で入力してください。`];
  }
  return [];
}

export function validateConsent(value, label = "案内された内容") {
  return normalizeConsent(value) ? [] : [`${label}に同意してください。`];
}

export function createJapaneseFieldTemplate(fields = FIELD_NAMES) {
  if (!Array.isArray(fields)) throw new TypeError("fields は配列で指定してください。");
  const selected = [...new Set(fields)];
  for (const field of selected) {
    if (!FIELD_NAMES.includes(field)) throw new TypeError(`未対応の日本語フィールドです: ${field}`);
  }

  return Object.freeze({
    fields: Object.freeze(selected),
    schema: Object.freeze({
      type: "object",
      properties: Object.freeze(Object.fromEntries(selected.map((field) => [field, JAPANESE_FIELD_SCHEMAS[field]]))),
      additionalProperties: false,
    }),
    normalize(input = {}) {
      const source = input && typeof input === "object" ? input : {};
      return Object.fromEntries(selected.map((field) => {
        if (field === "furigana") return [field, normalizeFurigana(source[field])];
        if (field === "postalCode") return [field, normalizePostalCode(source[field])];
        return [field, normalizeConsent(source[field])];
      }));
    },
    validate(input = {}) {
      return selected.flatMap((field) => {
        if (field === "furigana") return validateFurigana(input[field]);
        if (field === "postalCode") return validatePostalCode(input[field]);
        return validateConsent(input[field]);
      });
    },
  });
}
