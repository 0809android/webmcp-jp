import assert from "node:assert/strict";
import test from "node:test";
import {
  createJapaneseFieldTemplate,
  normalizeConsent,
  normalizeFurigana,
  normalizePostalCode,
  validateConsent,
  validateFurigana,
  validatePostalCode,
} from "../src/japanese-template.js";

test("日本語テンプレート: フリガナ・郵便番号・同意を共通正規化する", () => {
  assert.equal(normalizeFurigana("  ﾔﾏﾀﾞ　ﾊﾅｺ  "), "ヤマダ　ハナコ");
  assert.equal(normalizePostalCode(" １００‐０００１ "), "100-0001");
  assert.equal(normalizeConsent("on"), true);
  assert.equal(normalizeConsent("false"), false);
});

test("日本語テンプレート: 日本の入力事情に合わせて検証する", () => {
  assert.deepEqual(validateFurigana("ヤマダ ハナコ"), []);
  assert.match(validateFurigana("山田花子")[0], /カタカナ/);
  assert.deepEqual(validatePostalCode("100-0001"), []);
  assert.match(validatePostalCode("100-001")[0], /123-4567/);
  assert.deepEqual(validateConsent(true), []);
  assert.match(validateConsent(false)[0], /同意/);
});

test("日本語テンプレート: 外部フォームが選択した共通フィールドだけを再利用できる", () => {
  const template = createJapaneseFieldTemplate(["furigana", "postalCode", "consent"]);
  const values = template.normalize({ furigana: "ﾀﾅｶ", postalCode: "１５０—０００１", consent: 1 });
  assert.deepEqual(values, { furigana: "タナカ", postalCode: "150-0001", consent: true });
  assert.deepEqual(template.validate(values), []);
  assert.deepEqual(Object.keys(template.schema.properties), ["furigana", "postalCode", "consent"]);
});

test("日本語テンプレート: 未知フィールドを拒否する", () => {
  assert.throws(() => createJapaneseFieldTemplate(["email"]), /未対応/);
});
