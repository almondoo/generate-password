# CLAUDE.md

## プロジェクト概要

パスワード生成をはじめとする開発者向けツール集のWebアプリ。Next.js（App Router）をローカルで動かす構成（Dockerは使わない）。

## 技術スタック

- Next.js 16 (App Router) / React 19 / TypeScript 6
- shadcn/ui (New York) + Tailwind CSS v4
- react-hook-form / pnpm
- ESLint v10 + typescript-eslint（flat config）
- vitest + @testing-library/react

## 実行環境

- Node.js は `.node-version` のバージョン（26系）を使う。`package.json` の `engines` も参照。
- pnpm は `package.json` の `packageManager` で固定されたバージョンが自動で使われる。
- コマンドはローカルで実行する。利用可能なコマンドは `package.json` の `scripts` を参照すること。

## 実装後の確認

実装後は必ず以下を順番に実行し、すべてパスすることを確認する。

```bash
pnpm run lint
pnpm run test
pnpm run build
```
