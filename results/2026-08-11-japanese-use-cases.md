# 日本語フォームテンプレートとユースケース検証

- 実行日: 2026-08-11
- OS: macOS 26.5.1 (25F80)
- Node.js: v22.22.3
- ブラウザ: Google Chrome 151.0.7922.109
- flag: `WebMCP,ModelContext,DocumentModelContext`（feature / blink feature）
- 実装種別: `node-automated` / `native`
- 対象 commit: `9e0470729bcfb5506b259f10d69b62767bf4e03e` + 未コミット作業差分
- 入力: 架空データで確認

## 期待結果

- フリガナ・郵便番号・同意の共通テンプレートが正規化・検証できる
- 予約・見積もり・検索の各 Tool が `document.modelContext` に登録される
- Tool 実行は通常UIへ下書きし、`submitted: false` のまま最終操作を行わない
- WebMCP 未対応時も通常UIを利用できる

## 実結果

- `npm run check`: pass（lint + 49/49 tests）
- `draft_appointment`: native pass（登録、下書き反映、未確定）
- `draft_estimate_request`: native pass（登録、下書き反映、未送信）
- `draft_search_filters`: native pass（登録、下書き反映、未実行）
- 静的サーバ allowlist: 新規3サンプルは200、リポジトリroot・`.git`・親パスは拒否

## 判定

`pass`

Chrome CDP の並列起動時に1プロセスだけ一時的なready timeoutが発生したため、予約サンプルのみ直列再実行しpassを確認した。Tool動作のfailではない。
