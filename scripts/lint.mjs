#!/usr/bin/env node
/**
 * Syntax-check JavaScript sources without listing every file in package.json.
 */

import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const scanRoots = ["src", "examples", "scripts", "tests"];
const files = [];

function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
      continue;
    }
    if (/\.(js|mjs)$/.test(entry.name)) files.push(fullPath);
  }
}

for (const relative of scanRoots) {
  walk(path.join(repoRoot, relative));
}
files.sort();

let failed = 0;
for (const file of files) {
  const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (result.status !== 0) {
    process.stderr.write(result.stderr || result.stdout || `${file}\n`);
    failed += 1;
  }
}

if (failed > 0) {
  process.stderr.write(`lint failed: ${failed}/${files.length} files\n`);
  process.exit(1);
}
