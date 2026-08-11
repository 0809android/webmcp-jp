# 外部サイト向け共通検証基盤

`webmcp-jp/testing` は、サイト固有のフォーム実装へ共通の安全境界テストを掛けるための Node.js モジュールです。サンプルのDOMや項目名をコピーする必要はありません。サイト側が薄い adapter を用意し、フォームの実装を5つの操作へ接続します。

## 検証できること

- `document.modelContext.registerTool` 互換の登録・解除
- Tool結果が `drafted: true` / `submitted: false` を返し、送信回数を増やさないこと
- 日本語入力の NFC 正規化と欠落のない往復
- 人の通常UIからの最初の送信だけが成功し、二重送信が拒否されること
- WebMCP未対応時に `unsupported` となり、通常UIが利用できること

## 検証できないこと

- ブラウザがnative WebMCPを実装していること
- Agentが実際にToolを発見・選択すること
- 本番API、メール、決済など外部送信の成功
- サイト固有のアクセシビリティ、認可、サーバ側の冪等性
- すべてのブラウザや将来の仕様への対応

この基盤の実装種別は `node-automated` です。nativeブラウザ確認の代替ではなく、確認時点のローカルな安全境界テストです。本番の送信を呼ぶ adapter を接続しないでください。

## 1. インストール

パッケージ公開前はGitHub参照、公開後は通常のnpm依存として追加します。Node.js 22.13.0以上が必要です。

```bash
npm install --save-dev github:webmcp-jp/webmcp-jp
```

## 2. adapterを作る

`examples/site-verification-adapter.mjs` を雛形として、サイトのフォーム実装に接続します。

adapterのdefault exportには次を実装します。

| 項目 | 役割 |
|---|---|
| `register({ unsupported })` | `unsupported: false` では仮想modelContextへTool登録、`true` ではAPIなしで登録 |
| `executeDraft(input)` | 登録したToolの下書き実行。最終送信は禁止 |
| `draftInput` | 架空の日本語テストデータ。実在の個人情報は禁止 |
| `readJapaneseValue()` | 下書き後のサイト側状態から日本語項目を1つ読む |
| `expectedJapaneseValue` | 上記項目の期待値（日本語を含む） |
| `readSubmitCount()` | 最終送信副作用の回数。Tool実行直後は増えてはいけない |
| `submit()` | 通常UIの送信ゲートを同期的に模擬し、1回目成功・2回目拒否を返す |
| `isNormalUiUsable()` | WebMCPなしでも通常UIを利用できるか返す |

`register({ unsupported: true })` は、登録済みToolの解除後に呼ばれます。サイトの値・送信回数・通常UI状態を保持し、WebMCPの有無だけを切り替えてください。

## 3. 実行する

このリポジトリ内の雛形を実行する場合:

```bash
npm run verify:site -- examples/site-verification-adapter.mjs
npm run verify:site -- examples/site-verification-adapter.mjs --json
```

外部プロジェクトのadapterをCLIから実行する場合:

```bash
npx webmcp-verify-site ./test/webmcp-adapter.mjs --json
```

パッケージのヘルパーを直接使う専用テストも書けます。

```js
import test from "node:test";
import { runSiteVerification } from "webmcp-jp/testing";
import adapter from "./test/webmcp-adapter.mjs";

test("WebMCPの安全境界", async () => {
  const result = await runSiteVerification(adapter);
  if (result.status !== "pass") throw new Error(JSON.stringify(result.checks));
});
```

## 個別ヘルパー

- `createModelContextHarness()` — `registerTool`、Tool一覧、Abort解除を持つ仮想modelContext
- `normalizeJapaneseText()` — NFC正規化、trim、任意の最大長
- `normalizeJapanesePostalCode()` — 日本語入力で使われるダッシュ類をASCIIハイフンへ統一
- `assertJapaneseRoundTrip()` — 日本語を含む期待値との往復比較
- `assertDraftOnlyBoundary()` — 下書き結果と送信回数不変を確認
- `assertDoubleSubmitPrevention()` — 最初の人操作だけ成功し、2回目を拒否することを確認
- `assertUnsupportedFallback()` — 未対応時の通常UIと非書き込みを確認

すべて `node:assert/strict` を使用し、追加ランタイム依存はありません。型定義は `webmcp-jp/testing` のsubpath exportから解決されます。

## 結果の読み方

CLIは5件すべてが通ると終了コード0と `PASS 5/5 checks (node-automated)` を返します。1件でも違反があれば終了コード1です。

- `tool-registration`: Tool登録経路
- `draft-only-boundary`: Toolと最終送信の分離
- `japanese-round-trip`: 日本語値の往復
- `double-submit-prevention`: 二重送信防止
- `unsupported-normal-ui`: 未対応フォールバック

`pass` はadapterが公開した観測点で期待値どおりだったという意味です。native WebMCP対応、本番外部送信、サイト全体の安全性を証明するものではありません。native確認を行った場合は `docs/verification.md` の必須項目に従い、別の `results/` 記録を残してください。
