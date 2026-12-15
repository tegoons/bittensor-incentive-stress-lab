// Incentive Stress Lab — core analytics. Zero dependencies, runs in Node and browser.
// All functions are pure and deterministic: same snapshot in, same report out.

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

export function normalizeNeuron(n) {
  return {
    uid: num(n.uid),
    stake: num(n.stake),
    incentive: num(n.incentive),
    dividends: num(n.dividends),
    emission: num(n.emission),
    vtrust: num(n.vtrust),
    consensus: num(n.consensus),
    isValidator: Boolean(n.is_validator ?? n.isValidator),
    type: n.type ?? (n.is_validator ? "validator" : "miner"),
    status: n.status ?? "UNKNOWN",
    hotkey: n.hotkey ?? null,
    coldkey: n.coldkey ?? null,
    lastUpdateBlock: num(n.last_update_block ?? n.lastUpdateBlock),
    updatedAtBlock: num(n.updated_at_block ?? n.updatedAtBlock),
  };
}

export function normalizeSnapshot(raw, source = "taoswap") {
  const neurons = (raw.neurons ?? []).map(normalizeNeuron);
  const subnet = raw.subnet ?? {};
  return {
    source,
    fetchedAt: new Date().toISOString(),
    subnet: {
      netuid: num(subnet.id ?? raw.netuid),
      name: subnet.name ?? raw.name ?? `Subnet ${num(subnet.id ?? raw.netuid)}`,
      symbol: subnet.symbol ?? null,
      priceTao: num(subnet.price),
      tempo: num(subnet.tempo) || 360,
      blocksSinceEpoch: num(subnet.blocks_since_epoch),
      emissionValue: num(subnet.emission_value),
    },
    neuronCount: neurons.length,
    neurons,
  };
}

export function shares(values) {
  const total = values.reduce((a, b) => a + Math.max(0, b), 0);
  if (total <= 0) return values.map(() => 0);
  return values.map((v) => Math.max(0, v) / total);
}

export function gini(values) {
  const xs = values.map((v) => Math.max(0, v)).sort((a, b) => a - b);
  const n = xs.length;
  const total = xs.reduce((a, b) => a + b, 0);
  if (n === 0 || total <= 0) return 0;
  let cum = 0;
  xs.forEach((x, i) => { cum += (i + 1) * x; });
  return (2 * cum) / (n * total) - (n + 1) / n;
}

export function hhi(values) {
  return shares(values).reduce((a, s) => a + s * s, 0);
}

export function nakamoto(values, threshold = 0.5) {
  const sorted = shares(values).sort((a, b) => b - a);
  let cum = 0;
  for (let i = 0; i < sorted.length; i++) {
    cum += sorted[i];
    if (cum > threshold) return i + 1;
  }
  return sorted.length;
}

export function topShare(values, k = 10) {
  return shares(values).sort((a, b) => b - a).slice(0, k).reduce((a, b) => a + b, 0);
}

export function entropy(values) {
  const s = shares(values).filter((x) => x > 0);
  if (s.length <= 1) return 0;
  const h = -s.reduce((a, x) => a + x * Math.log(x), 0);
  return h / Math.log(s.length); // normalized 0..1
}

function distribution(values) {
  return {
    total: values.reduce((a, b) => a + Math.max(0, b), 0),
    nonzero: values.filter((v) => v > 0).length,
    gini: round(gini(values)),
    hhi: round(hhi(values)),
    nakamoto50: nakamoto(values),
    top5Share: round(topShare(values, 5)),
    top10Share: round(topShare(values, 10)),
    entropy: round(entropy(values)),
  };
}

export function round(v, digits = 4) {
  const f = 10 ** digits;
  return Math.round(v * f) / f;
}

/** Group neurons by coldkey: catches one entity wearing many UIDs. */
export function entityAnalysis(neurons) {
  const byColdkey = new Map();
  for (const n of neurons) {
    const key = n.coldkey ?? `uid:${n.uid}`;
    const e = byColdkey.get(key) ?? { coldkey: key, uids: [], stake: 0, incentive: 0 };
    e.uids.push(n.uid); e.stake += n.stake; e.incentive += n.incentive;
    byColdkey.set(key, e);
  }
  const entities = [...byColdkey.values()].sort((a, b) => b.incentive - a.incentive);
  const multi = entities.filter((e) => e.uids.length > 1);
  return {
    entityCount: entities.length,
    multiUidEntities: multi.length,
    maxUidsPerEntity: entities.reduce((m, e) => Math.max(m, e.uids.length), 0),
    uidIncentiveHhi: round(hhi(neurons.map((n) => n.incentive))),
    entityIncentiveHhi: round(hhi(entities.map((e) => e.incentive))),
    entityStakeHhi: round(hhi(entities.map((e) => e.stake))),
    topEntities: entities.slice(0, 5).map((e) => ({
      coldkey: e.coldkey ? `${e.coldkey.slice(0, 8)}…${e.coldkey.slice(-6)}` : null,
      uids: e.uids.length, stake: round(e.stake, 2), incentiveShare: round(shares(entities.map((x) => x.incentive))[entities.indexOf(e)]),
    })),
  };
}

export function analyze(snapshot) {
  const ns = snapshot.neurons;
  const validators = ns.filter((n) => n.isValidator);
  const miners = ns.filter((n) => !n.isValidator);
  const tempo = snapshot.subnet.tempo || 360;
  // Only validators set weights on a tempo cadence, so staleness is a validator signal.
  const stale = validators.filter((n) => n.updatedAtBlock > 0 && n.updatedAtBlock - n.lastUpdateBlock > tempo * 10);
  const stake = distribution(ns.map((n) => n.stake));
  const incentive = distribution(ns.map((n) => n.incentive));
  const emission = distribution(ns.map((n) => n.emission));
  const meanVtrust = validators.length ? validators.reduce((a, n) => a + n.vtrust, 0) / validators.length : 0;
  const lowVtrust = validators.filter((n) => n.vtrust < 0.5).length;
  const participation = ns.length ? incentive.nonzero / ns.length : 0;
  // Benchmark: 32 incentive-earning neurons = full participation marks. Live subnets
  // concentrate incentive in ~10-30 UIDs, so raw share would floor every subnet at ~0.
  const participationScore = Math.min(1, incentive.nonzero / 32);
  const freshness = validators.length ? 1 - stale.length / validators.length : 0;

  // Transparent health score: every component is reported, no black box.
  const components = {
    stakeDecentralization: round(1 - Math.min(1, stake.hhi * 4)),
    incentiveSpread: round(incentive.entropy),
    validatorTrust: round(meanVtrust),
    participation: round(participationScore),
    freshness: round(freshness),
  };
  const healthScore = Math.round(100 * (
    0.25 * components.stakeDecentralization +
    0.25 * components.incentiveSpread +
    0.20 * components.validatorTrust +
    0.15 * components.participation +
    0.15 * components.freshness
  ));

  const warnings = [];
  if (stake.top10Share > 0.8) warnings.push(`Top 10 UIDs hold ${(stake.top10Share * 100).toFixed(1)}% of stake — validator capture risk.`);
  if (incentive.top10Share > 0.5) warnings.push(`Top 10 UIDs take ${(incentive.top10Share * 100).toFixed(1)}% of incentive — miner rewards are concentrated.`);
  if (participation < 0.3) warnings.push(`Only ${(participation * 100).toFixed(1)}% of neurons earn any incentive — long tail may be dead weight or priced out.`);
  if (lowVtrust > 0) warnings.push(`${lowVtrust} validator(s) below 0.5 vtrust — check weight-setting quality.`);
  if (validators.length && stale.length > validators.length * 0.25) warnings.push(`${stale.length}/${validators.length} validators have not set weights in >10 tempos — stale validators still collect dividends.`);

  return {
    subnet: snapshot.subnet,
    fetchedAt: snapshot.fetchedAt,
    source: snapshot.source,
    counts: { neurons: ns.length, validators: validators.length, miners: miners.length, staleValidators: stale.length, lowVtrustValidators: lowVtrust },
    stake, incentive, emission,
    meanValidatorVtrust: round(meanVtrust),
    participation: round(participationScore),
    participationShare: round(participation),
    entities: entityAnalysis(ns),
    health: { score: healthScore, components },
    warnings,
  };
}

function cloneNeurons(ns) { return ns.map((n) => ({ ...n })); }

function renormalizeIncentive(ns) {
  const total = ns.reduce((a, n) => a + Math.max(0, n.incentive), 0);
  if (total > 0) ns.forEach((n) => { n.incentive = Math.max(0, n.incentive) / total; });
  return ns;
}

function scenarioResult(id, title, assumption, before, afterNeurons, snapshot, extra = {}) {
  const after = analyze({ ...snapshot, neurons: afterNeurons });
  const delta = {
    healthScore: after.health.score - before.health.score,
    incentiveTop10Share: round(after.incentive.top10Share - before.incentive.top10Share),
    incentiveGini: round(after.incentive.gini - before.incentive.gini),
    stakeTop10Share: round(after.stake.top10Share - before.stake.top10Share),
    participation: round(after.participation - before.participation),
  };
  const severity = delta.healthScore <= -15 || delta.incentiveTop10Share >= 0.15 ? "high"
    : delta.healthScore <= -6 || delta.incentiveTop10Share >= 0.06 ? "medium" : "low";
  return { id, title, assumption, severity, delta, after: { health: after.health, incentive: after.incentive, stake: after.stake, counts: after.counts }, ...extra };
}

/** Five deterministic what-if stress tests on a live metagraph snapshot. */
export function runScenarios(snapshot) {
  const before = analyze(snapshot);
  const ns = snapshot.neurons;
  const results = [];

  // 1. Top miners leave: worst-case dropout of the highest-incentive miners.
  {
    const miners = ns.filter((n) => !n.isValidator && n.incentive > 0).sort((a, b) => b.incentive - a.incentive);
    const dropCount = Math.max(1, Math.floor(miners.length * 0.3));
    const dropped = new Set(miners.slice(0, dropCount).map((n) => n.uid));
    const lostShare = round(shares(ns.map((n) => n.incentive)).filter((_, i) => dropped.has(ns[i].uid)).reduce((a, b) => a + b, 0));
    const after = renormalizeIncentive(cloneNeurons(ns).filter((n) => !dropped.has(n.uid)));
    const collapse = after.reduce((a, n) => a + n.incentive, 0) <= 0;
    results.push(scenarioResult("miner-dropout", "Top 30% of earning miners leave",
      "The top 30% of incentive-earning miners deregister; their incentive redistributes proportionally to survivors.",
      before, after, snapshot, { droppedMiners: dropCount, incentiveShareLost: lostShare, incentiveCollapse: collapse }));
  }

  // 2. Weight copying: incentive drifts halfway toward consensus.
  {
    const after = cloneNeurons(ns);
    after.forEach((n) => { n.incentive = 0.5 * n.incentive + 0.5 * n.consensus; });
    renormalizeIncentive(after);
    results.push(scenarioResult("weight-copy", "Validators copy consensus weights",
      "Model: every neuron's incentive moves 50% toward its consensus value, then renormalizes. Copying compresses differentiation between miners.",
      before, after, snapshot));
  }

  // 3. Sybil split: top miner splits into 10 UIDs under one coldkey.
  {
    const top = [...ns].sort((a, b) => b.incentive - a.incentive)[0];
    const after = cloneNeurons(ns).filter((n) => n.uid !== top.uid);
    for (let i = 0; i < 10; i++) {
      after.push({ ...top, uid: 10000 + i, incentive: top.incentive / 10, stake: top.stake / 10, emission: top.emission / 10 });
    }
    const r = scenarioResult("sybil-split", "Top miner splits into 10 Sybil UIDs",
      "Same coldkey, 10 UIDs, incentive split evenly. UID-level metrics improve on paper; coldkey-grouped entity metrics expose that nothing changed.",
      before, after, snapshot);
    r.entityCheck = {
      uidIncentiveHhiAfter: round(hhi(after.map((n) => n.incentive))),
      entityIncentiveHhiAfter: entityAnalysis(after).entityIncentiveHhi,
      entityIncentiveHhiBefore: before.entities.entityIncentiveHhi,
    };
    results.push(r);
  }

  // 4. Whale exit: largest staker leaves.
  {
    const whale = [...ns].sort((a, b) => b.stake - a.stake)[0];
    const whaleShare = round(shares(ns.map((n) => n.stake))[ns.indexOf(whale)]);
    const after = cloneNeurons(ns).filter((n) => n.uid !== whale.uid);
    results.push(scenarioResult("whale-exit", "Largest staker exits",
      "The single largest stake position deregisters; remaining stake concentration is recomputed.",
      before, after, snapshot, { whaleStakeShare: whaleShare, whaleWasValidator: whale.isValidator }));
  }

  // 5. Validator collusion: top validators boost top miners.
  {
    const topMiners = new Set(ns.filter((n) => !n.isValidator).sort((a, b) => b.incentive - a.incentive).slice(0, 5).map((n) => n.uid));
    const after = cloneNeurons(ns);
    after.forEach((n) => { if (topMiners.has(n.uid)) n.incentive *= 2; });
    renormalizeIncentive(after);
    results.push(scenarioResult("validator-collusion", "Top validators collude for top 5 miners",
      "Model: colluding validator weight doubles the top 5 miners' incentive before renormalization — measures how much reward capture a cartel buys.",
      before, after, snapshot));
  }

  return { baseline: before, scenarios: results };
}

export function syntheticSnapshot(seed = 42) {
  // Deterministic offline demo data — clearly labeled synthetic, never passed off as live.
  let s = seed;
  const rand = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const neurons = [];
  for (let uid = 0; uid < 128; uid++) {
    const isValidator = uid < 16;
    const stake = isValidator ? 5000 * Math.pow(rand(), 2) + 100 : 200 * Math.pow(rand(), 3);
    const incentive = isValidator ? 0 : Math.pow(rand(), 2.5);
    neurons.push(normalizeNeuron({
      uid, stake, incentive, dividends: isValidator ? rand() * 0.05 : 0,
      emission: incentive * 10, vtrust: isValidator ? 0.6 + rand() * 0.4 : 0,
      consensus: incentive * (0.8 + rand() * 0.4), is_validator: isValidator,
      type: isValidator ? "validator" : "miner", status: "ACTIVE",
      hotkey: `5SyntheticHotkey${uid}`, coldkey: `5SyntheticColdkey${Math.floor(uid / 3)}`,
      last_update_block: 1000000 - Math.floor(rand() * 2000), updated_at_block: 1000000,
    }));
  }
  const total = neurons.reduce((a, n) => a + n.incentive, 0);
  neurons.forEach((n) => { n.incentive /= total; n.consensus /= total; });
  return {
    source: "synthetic-demo", fetchedAt: new Date().toISOString(),
    subnet: { netuid: 0, name: "Synthetic Demo Subnet", symbol: null, priceTao: 0, tempo: 360, blocksSinceEpoch: 0, emissionValue: 0 },
    neuronCount: neurons.length, neurons,
  };
}
