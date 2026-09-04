#!/usr/bin/env node
/**
 * Copy browser-runnable samples into demo-site/ for GitHub Pages.
 * Rewrites local-server paths so the tree works from a project-page base URL.
 */

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputRoot = path.resolve(repoRoot, "demo-site");

const SAMPLE_DIRS = [
  "contact-form",
  "one-line-sdk",
  "appointment",
  "estimate",
  "search-filter",
];

export function rewriteDemoSource(source, relativePath) {
  let next = source.replaceAll("../../src/", "../../sdk/");
  next = next.replace(/(["'`])\/sdk\//g, "$1../../sdk/");
  if (relativePath === "index.html") {
    next = next.replaceAll('href="./examples/', 'href="examples/');
  }
  return next;
}

function copyFile(from, to, relativePath) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  const raw = fs.readFileSync(from);
  if (/\.(html|js|css|mjs)$/.test(from)) {
    fs.writeFileSync(to, rewriteDemoSource(raw.toString("utf8"), relativePath));
    return;
  }
  fs.writeFileSync(to, raw);
}

function copyDir(from, to, prefix = "") {
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const source = path.join(from, entry.name);
    const destination = path.join(to, entry.name);
    const relativePath = path.posix.join(prefix, entry.name);
    if (entry.isDirectory()) {
      copyDir(source, destination, relativePath);
      continue;
    }
    copyFile(source, destination, relativePath);
  }
}

export function buildDemoSite(destination = outputRoot) {
  fs.rmSync(destination, { recursive: true, force: true });
  fs.mkdirSync(path.join(destination, "sdk"), { recursive: true });
  fs.mkdirSync(path.join(destination, "examples"), { recursive: true });

  copyDir(path.join(repoRoot, "src"), path.join(destination, "sdk"));
  for (const directory of SAMPLE_DIRS) {
    copyDir(
      path.join(repoRoot, "examples", directory),
      path.join(destination, "examples", directory),
    );
  }
  copyFile(
    path.join(repoRoot, "examples", "sample-ui.js"),
    path.join(destination, "examples", "sample-ui.js"),
    "examples/sample-ui.js",
  );
  fs.writeFileSync(path.join(destination, "index.html"), landingPage());
  fs.writeFileSync(path.join(destination, ".nojekyll"), "");
  return destination;
}

function landingPage() {
  return `<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>webmcp-jp samples</title>
    <link rel="stylesheet" href="examples/contact-form/styles.css" />
  </head>
  <body>
    <header class="site-header">
      <p class="eyebrow">webmcp-jp</p>
      <h1>日本語 WebMCP サンプル</h1>
      <p class="lede">
        Tool は通常UIへの下書きだけを行い、最終送信・予約確定・見積もり送信・検索実行は人が画面で確認します。
        WebMCP 未対応ブラウザでも通常UIは使えます。
      </p>
    </header>
    <main class="layout">
      <section class="panel">
        <h2>試す</h2>
        <ul>
          <li><a href="examples/contact-form/">問い合わせフォーム</a></li>
          <li><a href="examples/one-line-sdk/">1行 SDK</a></li>
          <li><a href="examples/appointment/">予約・日程</a></li>
          <li><a href="examples/estimate/">見積もり依頼</a></li>
          <li><a href="examples/search-filter/">検索条件</a></li>
        </ul>
      </section>
      <section class="panel">
        <h2>公開見本とソース</h2>
        <p>人が触る見本は <a href="https://webmcp.jp/samples">webmcp.jp/samples</a> です。</p>
        <p>ソースは <a href="https://github.com/webmcp-jp/webmcp-jp">github.com/webmcp-jp/webmcp-jp</a> を見てください。このページの送信はローカル模擬です。</p>
      </section>
    </main>
  </body>
</html>
`;
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const destination = buildDemoSite();
  process.stdout.write(`demo site: ${destination}\n`);
}
