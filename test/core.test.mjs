import { test } from "node:test";
import assert from "node:assert/strict";
import { gini, hhi, nakamoto, topShare, entropy, analyze, runScenarios, syntheticSnapshot, normalizeSnapshot, entityAnalysis } from "../src/core.mjs";
import { toMarkdown } from "../src/report.mjs";

test("gini: equal distribution is 0, one holder approaches 1", () => {
  assert.equal(gini([10, 10, 10, 10]), 0);
  assert.ok(gini([0, 0, 0, 100]) > 0.7);
});

test("hhi and nakamoto on known values", () => {
  assert.equal(hhi([50, 50]), 0.5);
  assert.equal(nakamoto([60, 20, 20]), 1);
  assert.equal(nakamoto([40, 35, 25]), 2);
  assert.equal(topShare([70, 20, 10], 1), 0.7);
});

test("entropy: uniform is 1, single holder is 0", () => {
  assert.equal(Math.round(entropy([1, 1, 1, 1]) * 1000) / 1000, 1);
  assert.equal(entropy([100, 0, 0]), 0);
});

test("synthetic snapshot is deterministic and analyzable", () => {
  const a = analyze(syntheticSnapshot(42));
  const b = analyze(syntheticSnapshot(42));
  assert.deepEqual(a.health, b.health);
  assert.ok(a.health.score >= 0 && a.health.score <= 100);
  assert.equal(a.counts.neurons, 128);
  assert.equal(a.counts.validators, 16);
});

test("all five scenarios run with severity and deltas", () => {
  const { scenarios } = runScenarios(syntheticSnapshot(7));
  assert.equal(scenarios.length, 5);
  for (const s of scenarios) {
    assert.ok(["low", "medium", "high"].includes(s.severity), s.id);
    assert.ok(Number.isFinite(s.delta.healthScore), s.id);
  }
});

test("sybil split: entity HHI exposes what UID HHI hides", () => {
  const { baseline, scenarios } = runScenarios(syntheticSnapshot(7));
  const sybil = scenarios.find((s) => s.id === "sybil-split");
  // Splitting one miner into 10 UIDs must not reduce true entity concentration.
  assert.ok(sybil.entityCheck.entityIncentiveHhiAfter >= sybil.entityCheck.entityIncentiveHhiBefore - 0.001);
  assert.ok(sybil.entityCheck.uidIncentiveHhiAfter < baseline.entities.uidIncentiveHhi + 0.001);
});

test("normalizeSnapshot maps Taoswap shape", () => {
  const snap = normalizeSnapshot({
    subnet: { id: 1, name: "Apex", tempo: 99, price: 0.005 },
    neurons: [{ uid: 0, stake: 10, incentive: 0.5, is_validator: true, coldkey: "5abc", hotkey: "5def", vtrust: 0.9, last_update_block: 100, updated_at_block: 200 }],
  });
  assert.equal(snap.subnet.netuid, 1);
  assert.equal(snap.subnet.tempo, 99);
  assert.equal(snap.neurons[0].isValidator, true);
});

test("entityAnalysis groups by coldkey", () => {
  const neurons = [
    { uid: 0, stake: 10, incentive: 0.3, coldkey: "5same" },
    { uid: 1, stake: 10, incentive: 0.3, coldkey: "5same" },
    { uid: 2, stake: 10, incentive: 0.4, coldkey: "5other" },
  ];
  const e = entityAnalysis(neurons);
  assert.equal(e.entityCount, 2);
  assert.equal(e.multiUidEntities, 1);
  assert.ok(e.entityIncentiveHhi > e.uidIncentiveHhi);
});

test("markdown report renders baseline and scenarios", () => {
  const md = toMarkdown(runScenarios(syntheticSnapshot(1)));
  assert.match(md, /Health score/);
  assert.match(md, /Stress scenarios/);
  assert.match(md, /Sybil/);
});
