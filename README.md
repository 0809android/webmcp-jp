# webmcp-jp

![webMCP.jp](docs/assets/logo-horizontal.png)

日本語Webアプリ向けの **WebMCP** サンプル・テスト・検証結果・技術文書を公開する非公式OSSです。

> WebMCPは提案中のWeb APIです。仕様とブラウザ実装は変わる可能性があります。W3C正式標準、全主要ブラウザ対応、すべてのAgentが利用できる、といった表現は使いません。

## リポジトリ

| 名前 | 役割 | GitHub |
|---|---|---|
| `webmcp-jp` | このOSS（サンプル・テスト・検証結果・技術文書） | https://github.com/webmcp-jp/webmcp-jp |
| `webmcp-jp-site` | `webmcp.jp` のサイト実装と運用機能 | https://github.com/webmcp-jp/webmcp-jp-site |
| `webmcp.jp` | 公開ドメインとブランド | https://webmcp.jp |

GitHub Organization: [webmcp-jp](https://github.com/webmcp-jp)

## できること

- `document.modelContext` で日本語問い合わせフォームの **下書きTool** を登録する
- 予約・見積もり・検索条件でも **下書き専用Tool** と通常UIを比較できる
- フリガナ・郵便番号・同意の日本語フォーム共通テンプレートを再利用できる
- 通常のフォームUIを残し、WebMCPがなくても利用できる
- Tool実行だけでは最終送信しない（人が画面で確認して送信）
- Tool登録・日本語入出力・送信前確認・通常UIの自動テストを再実行できる
- 自分のサイトをadapterで接続し、同じ安全境界を共通テストで再検証できる
- 実行環境付きの検証結果を `results/` に残せる
- 共通SDKを1 import、または通常フォームに `<script>` 1行で組み込める

## 含めないもの

- `webmcp.jp` サイト本体、CMS、SEO設定
- GTM、Stripe、課金、顧客管理
- SaaS試作、管理画面、ホスト型SDK配信サービス
- 協会・認証制度の運営
- MCP-B への初期依存（必要なら後から任意比較）

サイト実装は別リポジトリ [`webmcp-jp-site`](https://github.com/webmcp-jp/webmcp-jp-site) で扱います。

## 必要環境

- Node.js **22.13.0以上**
- ブラウザ確認は Chrome のネイティブ WebMCP 実装を優先（実験的）

## 5分で試す

```bash
git clone https://github.com/webmcp-jp/webmcp-jp.git
cd webmcp-jp
npm test
npm start
```

ブラウザで `http://127.0.0.1:4173/`（または `http://127.0.0.1:4173/examples/contact-form/`）を開きます。
ローカルサーバは問い合わせサンプル、1行サンプル、SDKソースだけを配信し、リポジトリ root や `.git` は公開しません。

公開している日本語フォームの見本は [webmcp.jp/samples](https://webmcp.jp/samples) にまとめています。問い合わせ・予約・見積もり・検索の下書き例は次です。

| 用途 | 公開ページ |
|---|---|
| 問い合わせ | [webmcp.jp/samples/contact-form](https://webmcp.jp/samples/contact-form) |
| 予約 | [webmcp.jp/samples/appointment](https://webmcp.jp/samples/appointment) |
| 見積もり | [webmcp.jp/samples/estimate](https://webmcp.jp/samples/estimate) |
| 検索条件 | [webmcp.jp/samples/search-filter](https://webmcp.jp/samples/search-filter) |

このリポジトリの GitHub Pages は SDK のソース確認用です。ローカルでは `npm start` または `npm run build:demo` で同じツリーを確認できます。

## 1行で試す

通常のHTMLフォームに `data-webmcp-contact` を付け、次の1行を追加します。このリポジトリのローカルサーバでは `/sdk/` がパッケージソースを配信します。ページ内の対象フォームはすべて登録し、後から差し込まれたフォームも再登録します。

```html
<script type="module" src="/sdk/autoload.js"></script>
```

`/sdk/autoload.js` は同一ディレクトリの共通SDKを読み込み、フォームを自動登録します。実例 `http://127.0.0.1:4173/examples/one-line-sdk/` はビルドツールなしで動きます。本番ではnpmパッケージの `src/` を同一originから配信するか、bundlerで `webmcp-jp/autoload` をブラウザ向けに出力してください。npm/import版は次の1 importから始めます（パッケージはまだnpm registryへ公開していません）。

```js
import { registerContactFormTool } from "webmcp-jp";
import { registerDraftTool } from "webmcp-jp/draft-tool";
```

React / Vue / vanilla JS の最小例は `examples/react-sdk/`、`examples/vue-sdk/`、`examples/vanilla-sdk/` にあります。APIと安全境界は [SDK組み込みガイド](docs/09-sdk-guide.md) を確認してください。

## ユースケース別サンプル

公開見本は [webmcp.jp/samples](https://webmcp.jp/samples) です。このリポジトリでは `npm start` 後に同じ最小構成を確認できます。すべて Tool は通常UIへの下書きだけを行い、予約確定・見積もり送信・検索実行は人が画面で確認します。

| 用途 | URL | Tool |
|---|---|---|
| 問い合わせ | `/examples/contact-form/` | `draft_contact_form` |
| 予約・日程選択 | `/examples/appointment/` | `draft_appointment` |
| 見積もり依頼 | `/examples/estimate/` | `draft_estimate_request` |
| 検索・絞り込み | `/examples/search-filter/` | `draft_search_filters` |

フリガナ・郵便番号・同意チェックは [日本語フォーム共通テンプレート](docs/11-japanese-form-template.md) に切り出し、問い合わせと新規例で同じ正規化を使います。

## 自分のサイトを検証する

`webmcp-jp/testing` は、仮想modelContext、日本語正規化、下書き専用・二重送信防止・未対応時の通常UIを検証するassert群を公開します。サイト固有のフォームを薄いadapterへ接続して実行します。

```bash
npm run verify:site -- examples/site-verification-adapter.mjs
# PASS 5/5 checks (node-automated)
```

これはNode.js上でadapterが公開した安全境界を確認するもので、nativeブラウザ実装や本番外部送信を証明しません。adapter仕様、外部プロジェクトでのimport、結果の解釈は [共通検証基盤ガイド](docs/10-testing-toolkit-guide.md) を参照してください。

1. 氏名・フリガナ・郵便番号・住所・問い合わせ内容・同意を入力する
2. WebMCP対応環境では `draft_contact_form` が登録される
3. Toolやコンソールから下書きを反映しても、**送信は人がボタンを押すまで行われない**

コンソールでの手動下書き例:

```js
await window.__webmcpJpContactForm.executeDraftTool({
  name: "山田 太郎",
  furigana: "ヤマダ タロウ",
  postalCode: "100-0001",
  address: "東京都千代田区1-1",
  message: "資料請求したいです。",
  consent: true,
});
```

## テスト

```bash
npm test
npm run lint
```

| テスト | 内容 |
|---|---|
| Tool登録 | `draft_contact_form` のメタデータと register/unregister |
| 日本語入出力 | 日本語文字列の正規化・往復・部分更新 |
| 送信前確認 | Toolだけでは `submitted` にならない／二重送信防止 |
| 通常UI | HTML構造と、WebMCP APIなしでの検証・送信ゲート |
| SDK | exports/types、登録・日本語下書き・未対応フォールバック・送信済み拒否・各例 |
| 共通検証基盤 | 仮想modelContext、日本語正規化、下書き境界、二重送信防止、外部サイトadapter |
| 静的サーバ | allowlist（サンプルとSDKのみ）、`.git` / 親パス拒否、malformed URL で process 継続 |

## ディレクトリ

```
examples/contact-form/   日本語問い合わせフォームのサンプル
examples/appointment/    予約・日程選択の下書きサンプル
examples/estimate/       見積もり依頼の下書きサンプル
examples/search-filter/  検索・絞り込みの下書きサンプル
examples/*-sdk/          1行・vanilla・React・Vueの最小例
src/                     npm SDK本体・型定義・autoload
src/japanese-template.js 日本語フォーム共通テンプレート
src/testing.*             外部サイト向け共通検証ヘルパー・型
tests/                   再現可能な自動テスト
results/                 環境情報付きの検証結果
docs/                    技術基準と利用手順
scripts/serve.mjs        依存ゼロのローカルサーバ
scripts/verify-site.mjs  外部サイトadapter検証CLI
```

## 文書

- [目的と原則](docs/00-vision-and-principles.md)
- [要件](docs/01-product-requirements.md)
- [技術基準](docs/04-webmcp-technical-baseline.md)
- [名前とライセンス](docs/06-domain-and-brand.md)
- [実行計画](docs/07-roadmap.md)
- [決定事項](docs/08-decisions-and-open-questions.md)
- [一次資料](docs/research/source-register.md)
- [検証の書き方](docs/verification.md)
- [SDK組み込みガイド](docs/09-sdk-guide.md)
- [共通検証基盤ガイド](docs/10-testing-toolkit-guide.md)
- [日本語フォーム共通テンプレート](docs/11-japanese-form-template.md)

## ライセンス

[Apache License 2.0](LICENSE)

## 参加

[CONTRIBUTING.md](CONTRIBUTING.md) を読んでください。

外部の Issue・コメント・PR の投稿代行は自動では行いません。対象・本文・重複確認・証拠を運営者が確認してから実行します。

## Security

[SECURITY.md](SECURITY.md)

## English (short)

Full English README: [README.en.md](./README.en.md)

`webmcp-jp` is an **unofficial** OSS collection of Japanese WebMCP samples, tests, verification notes, and technical docs.

- Uses current `document.modelContext` (not legacy `navigator.modelContext`)
- Provides a local npm package shape with one-import and one-script integrations
- One Japanese contact-form sample; the tool only drafts fields
- Final submit stays human-confirmed in the normal UI
- No site CMS, GTM, Stripe, or SaaS code in this repository
- WebMCP is a **proposed** web API; browser support is experimental and may change

```bash
npm test
npm start
```

Open `http://127.0.0.1:4173/examples/contact-form/`.
