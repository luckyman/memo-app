# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

React + Vite で作るメモアプリ（`index.html` の `lang` は `ja`、画面の文言は日本語）。「ClaudeCodeで作って学ぶAI駆動アプリ開発入門」の学習用プロジェクト。

## コマンド

```
npm install
npm run dev       # 開発サーバー http://localhost:5173
npm run build     # dist/ に本番ビルドを出力
npm run preview   # ビルド結果をローカルで確認
npm run lint      # oxlint で全体を検査
npx oxlint src/App.jsx   # 1ファイルだけ検査
```

テストの仕組みはまだ入っていない（テストランナーも `test` スクリプトもない）。

## 構成

- React 19 + Vite 8（`@vitejs/plugin-react`）。ソースは TypeScript ではなく JSX（`@types/react` は入っているが、型チェックはしていない）。
- 起動の流れ：`index.html` → `src/main.jsx`（`StrictMode` で描画）→ `src/App.jsx`。
- `App.jsx` だけで、メモの追加（カテゴリー「仕事・個人・アイデア」を選択）と一覧表示（作成日時つき・新しい順）、カテゴリーでの絞り込み、カード内での編集（本文とカテゴリー）と削除を行う。見た目は `src/App.css`（CSS ライブラリは使っていない）。メモは `useState` で持ち、変わるたびにローカルストレージ（キー `memo-app:memos`）へ保存して、ページを開いた時に読み込む。コンポーネント分割はしていない。

## 変更する時の注意

- 保存形式は `{ id, text, category, createdAt }`（`createdAt` は文字列）。`loadMemos` は読めないメモを除外し、直後の保存で上書きするので、除外されたメモは失われる（全体が読めない場合は全件）。形式を変える時は、古いデータの変換を入れる。
- カテゴリーは `App.jsx` の `CATEGORIES` で定義し、色は `App.css` の `.memo-category.<className>` で指定する。追加する時は両方を直す。名前の変更・削除をすると、該当する保存済みメモは先頭のカテゴリーに置き換わる。

## Lint ルール（`.oxlintrc.json`）

- `react/rules-of-hooks`：エラー。
- `react/only-export-components`：警告。コンポーネントのファイルからはコンポーネントだけを export する（定数の export は可）。

## 環境

- Git で管理している（ブランチは `main`）。
- GitHub の公開リポジトリ：https://github.com/luckyman/memo-app


## Claude Code の権限設定（`.claude/settings.json`）

Bash のコマンドについて、次のように設定している。

- 確認なしで実行できる：`npm test`、`npm run *`、`mkdir *`、`touch *`、`cp *`
- 実行前に確認する：`rm *`
- 実行できない：`sudo *`、`rm -rf *`
