#!/usr/bin/env node
import { writeFile, readFile } from "node:fs/promises";
import { runScenarios, syntheticSnapshot, normalizeSnapshot } from "./core.mjs";
import { fetchMetagraph } from "./taoswap.mjs";
import { toMarkdown } from "./report.mjs";

const args = process.argv.slice(2);
const get = (flag) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : null; };
const has = (flag) => args.includes(flag);

if (has("--help") || has("-h")) {
  console.log(`Incentive Stress Lab — stress-test a Bittensor subnet's incentive design on its live metagraph.

Usage:
  node src/cli.mjs --netuid 1                 Live analysis of subnet 1 (Taoswap API, no key needed)
  node src/cli.mjs --netuid 64 --md out.md    Also write a Markdown report
  node src/cli.mjs --netuid 1 --json out.json Also write the full JSON report
  node src/cli.mjs --demo                     Offline synthetic subnet (labeled synthetic)
  node src/cli.mjs --snapshot file.json       Analyze a saved metagraph JSON (Taoswap shape)
  node src/cli.mjs --netuid 64 --save-snapshot sn64.json   Save raw live metagraph for replay

Read-only: no wallet, no keys, no signing, no extrinsics.`);
  process.exit(0);
}

let snapshot, rawSnapshot;
if (has("--demo")) {
  snapshot = syntheticSnapshot();
} else if (get("--snapshot")) {
  snapshot = normalizeSnapshot(JSON.parse(await readFile(get("--snapshot"), "utf8")), `file:${get("--snapshot")}`);
} else {
  const netuid = Number(get("--netuid") ?? 1);
  ({ snapshot, raw: rawSnapshot } = await fetchMetagraph(netuid));
}

const report = runScenarios(snapshot);
const md = toMarkdown(report);
console.log(md);

if (get("--save-snapshot") && rawSnapshot) { await writeFile(get("--save-snapshot"), JSON.stringify(rawSnapshot)); console.error(`Wrote ${get("--save-snapshot")}`); }
if (get("--md")) { await writeFile(get("--md"), md + "\n"); console.error(`\nWrote ${get("--md")}`); }
if (get("--json")) { await writeFile(get("--json"), JSON.stringify(report, null, 2)); console.error(`Wrote ${get("--json")}`); }
