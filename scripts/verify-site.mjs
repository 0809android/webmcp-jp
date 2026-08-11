#!/usr/bin/env node

import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";
import { runSiteVerification } from "../src/testing.js";

function printUsage() {
  process.stderr.write("Usage: node scripts/verify-site.mjs <adapter.mjs> [--json]\n");
}

const args = process.argv.slice(2);
const json = args.includes("--json");
const adapterPath = args.find((arg) => !arg.startsWith("--"));

if (!adapterPath) {
  printUsage();
  process.exitCode = 2;
} else {
  try {
    const url = pathToFileURL(path.resolve(process.cwd(), adapterPath)).href;
    const module = await import(url);
    const result = await runSiteVerification(module.default ?? module.adapter);

    if (json) {
      process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    } else {
      for (const check of result.checks) {
        const detail = check.message ? `: ${check.message}` : "";
        process.stdout.write(`${check.status.toUpperCase()} ${check.name}${detail}\n`);
      }
      process.stdout.write(
        `${result.status.toUpperCase()} ${result.summary.passed}/${result.summary.total} checks (node-automated)\n`,
      );
    }
    if (result.status !== "pass") process.exitCode = 1;
  } catch (error) {
    const message = error instanceof Error ? error.stack ?? error.message : String(error);
    process.stderr.write(`verify-site failed: ${message}\n`);
    process.exitCode = 1;
  }
}
