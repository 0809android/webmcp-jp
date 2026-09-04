import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { buildDemoSite, rewriteDemoSource } from "../scripts/build-demo.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("デモビルド: ローカルサーバパスを相対パスへ書き換える", () => {
  assert.equal(
    rewriteDemoSource('import { registerContactFormTool } from "../../src/index.js";', "app.js"),
    'import { registerContactFormTool } from "../../sdk/index.js";',
  );
  assert.equal(
    rewriteDemoSource('<script type="module" src="/sdk/autoload.js"></script>', "index.html"),
    '<script type="module" src="../../sdk/autoload.js"></script>',
  );
});

test("デモビルド: GitHub Pages 向け静的ツリーを出力する", () => {
  const destination = fs.mkdtempSync(path.join(os.tmpdir(), "webmcp-jp-demo-"));
  try {
    buildDemoSite(destination);
    assert.equal(fs.existsSync(path.join(destination, ".nojekyll")), true);
    assert.equal(fs.existsSync(path.join(destination, "index.html")), true);
    assert.equal(fs.existsSync(path.join(destination, "sdk", "autoload.js")), true);
    assert.equal(fs.existsSync(path.join(destination, "examples", "contact-form", "index.html")), true);
    assert.equal(fs.existsSync(path.join(destination, "examples", "one-line-sdk", "index.html")), true);
    const contactApp = fs.readFileSync(path.join(destination, "examples", "contact-form", "app.js"), "utf8");
    const oneLine = fs.readFileSync(path.join(destination, "examples", "one-line-sdk", "index.html"), "utf8");
    const appointment = fs.readFileSync(path.join(destination, "examples", "appointment", "logic.js"), "utf8");
    assert.match(contactApp, /\.\.\/\.\.\/sdk\/index\.js/);
    assert.doesNotMatch(contactApp, /\.\.\/\.\.\/src\//);
    assert.match(oneLine, /\.\.\/\.\.\/sdk\/autoload\.js/);
    assert.doesNotMatch(oneLine, /src="\/sdk\//);
    assert.match(appointment, /\.\.\/\.\.\/sdk\/draft-tool\.js/);
    const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
    assert.equal(pkg.scripts["build:demo"], "node scripts/build-demo.mjs");
  } finally {
    fs.rmSync(destination, { recursive: true, force: true });
  }
});
