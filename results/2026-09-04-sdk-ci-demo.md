# SDK公開・CI・autoload複数フォーム・静的デモ

- 実行日: 2026-09-04
- OS: macOS 26.5.1 (25F80)
- Node.js: v22.22.3
- ブラウザ / バージョン: なし（node-automated）
- flag / Origin Trial: なし
- 実装種別: node-automated
- 対象 commit: 3b61cf5f14e50ffd228d69d336ffb463db1d49f8
- 判定: pass

## 手順

1. `npm run check`
2. `npm run build:demo`

## 期待結果

- lint と自動テストが通る
- `registerDraftTool` と日本語テンプレート正規化が SDK から使える
- autoload が複数フォーム登録の構造を持つ
- `demo-site/` に GitHub Pages 向け静的ツリーが出力される

## 実結果

- `npm run check`: pass（54/54 tests）
- `npm run build:demo`: pass（`demo-site/` 出力）

## メモ

- 架空データで確認
- GitHub Pages への初回配信は `main` push 後の Actions に依存する
