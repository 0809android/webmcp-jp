# 外部サイト向け共通検証基盤 Node.js検証

- 実行日: 2026-08-11
- OS: macOS 26.5.1 (Build 25F80)
- Node.js: v22.23.1
- ブラウザ: 対象外（Node.js自動テスト）
- flag / Origin Trial: なし
- 実装種別: `node-automated`
- 対象 commit: `41ab5181af07e57ac620c05e90a4aeee14d40eb3` + この記録を含む未コミット共通検証基盤差分
- 実行コマンド: `npm run verify:site -- examples/site-verification-adapter.mjs --json`

## 入力

`examples/site-verification-adapter.mjs` の架空データを使用した。実在の個人情報、秘密情報、本番送信先は使用していない。

## 期待結果

- 仮想modelContextへ下書きToolを登録できる
- Tool実行は `drafted: true` / `submitted: false` で最終送信回数を増やさない
- 日本語問い合わせ値が欠落なく往復する
- 通常UIの最初の送信だけ成功し、2回目を拒否する
- WebMCP APIなしでは `unsupported` を返し、通常UIは利用可能なまま

## 実結果

- `tool-registration`: `pass`
- `draft-only-boundary`: `pass`
- `japanese-round-trip`: `pass`
- `double-submit-prevention`: `pass`
- `unsupported-normal-ui`: `pass`
- 合計: 5/5 pass、終了コード0
- リポジトリ全体テスト: 38/38 pass（既存30件 + 共通検証8件）
- lint: pass
- `npm pack` のtarballを空の一時プロジェクトへインストールし、公開binと `webmcp-jp/testing` importを使うadapterでも5/5 pass

## 判定

`pass`

これはadapterが公開した観測点をNode.js上で確認した時点の結果である。native WebMCPブラウザ実装、AgentによるTool選択、本番外部送信、すべてのブラウザ対応を証明しない。
