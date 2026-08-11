# 日本語フォーム共通テンプレート

`src/japanese-template.js` は、日本向けフォームで繰り返し使うフリガナ、郵便番号、同意チェックの Schema・正規化・検証を提供します。問い合わせ、予約、見積もりなど各用途の業務項目とは分離して使います。

## 提供項目

| 項目 | 正規化 | 検証 |
|---|---|---|
| `furigana` | NFKC、前後空白除去、最大80文字 | カタカナ・長音・空白・中黒のみ |
| `postalCode` | 全角数字を半角化、各種ダッシュを `-` に統一、7桁なら `123-4567` 化 | `123-4567` 形式 |
| `consent` | `true` / `on` / `1` を真偽値化 | 必須時は `true` |

日本語の名字・住所・法人名は文字種を過度に制限しません。必要な業務検証は各フォーム側に置きます。

## 再利用

```js
import { createJapaneseFieldTemplate } from "webmcp-jp";

const template = createJapaneseFieldTemplate(["furigana", "postalCode", "consent"]);
const normalized = template.normalize(input);
const errors = template.validate(normalized, {
  required: ["furigana", "postalCode", "consent"],
});
```

生成される `schema` は Tool の `inputSchema.properties` へ合成できます。未知フィールド名は黙って無視せず `RangeError` にします。

## 安全境界

このテンプレートは入力整形と検証だけを担当し、送信・予約確定・購入・検索実行を行いません。各 Tool は通常UIへ下書きし、不可逆または外部副作用のある最終操作を人に残します。

## サンプル

- `/examples/contact-form/`: 問い合わせ下書き
- `/examples/appointment/`: 予約候補日時の下書き
- `/examples/estimate/`: 見積もり条件の下書き
- `/examples/search-filter/`: 検索条件の下書き

いずれも `document.modelContext` がない場合は通常UIをそのまま利用できます。
